import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { levelForXp } from '../common/util';

/**
 * Server-authoritative rewards. XP is only ever granted here, inside a transaction,
 * and (sourceType, sourceId) uniqueness prevents duplicate claims.
 */
@Injectable()
export class RewardsService {
  constructor(private readonly prisma: PrismaService) {}

  async awardXp(childId: string, amount: number, reason: string, sourceType: string, sourceId?: string | null, links?: { quizAttemptId?: string; gameSessionId?: string }) {
    if (amount <= 0) return { awarded: false, xpPoints: 0, level: 1 };
    try {
      return await this.prisma.$transaction(async (tx) => {
        const reward = await tx.reward.create({
          data: {
            childId, xpAmount: amount, reason, sourceType, sourceId: sourceId ?? undefined,
            quizAttemptId: links?.quizAttemptId, gameSessionId: links?.gameSessionId,
          },
        });
        const child = await tx.childProfile.update({
          where: { id: childId },
          data: { xpPoints: { increment: amount } },
        });
        const level = levelForXp(child.xpPoints);
        if (level !== child.level) {
          await tx.childProfile.update({ where: { id: childId }, data: { level } });
        }
        return { awarded: true, xpPoints: child.xpPoints, level, rewardId: reward.id };
      });
    } catch (e: any) {
      // Unique constraint on (childId, sourceType, sourceId) => already awarded.
      if (e?.code === 'P2002') {
        const child = await this.prisma.childProfile.findUnique({ where: { id: childId }, select: { xpPoints: true, level: true } });
        return { awarded: false, xpPoints: child?.xpPoints ?? 0, level: child?.level ?? 1 };
      }
      throw e;
    }
  }

  async checkAchievements(childId: string): Promise<string[]> {
    const newly: string[] = [];
    const [completedStories, quizCount, perfectQuizzes, gameCount] = await Promise.all([
      this.prisma.readingProgress.count({ where: { childId, completed: true, storyId: { not: null } } }),
      this.prisma.quizAttempt.count({ where: { childId } }),
      this.prisma.quizAttempt.count({ where: { childId, score: 100 } }),
      this.prisma.gameSession.count({ where: { childId, completedAt: { not: null } } }),
    ]);
    const earnedKeys: string[] = [];
    if (completedStories >= 1) earnedKeys.push('first-story');
    if (completedStories >= 3) earnedKeys.push('story-lover');
    if (quizCount >= 1) earnedKeys.push('quiz-player');
    if (perfectQuizzes >= 1) earnedKeys.push('perfect-quiz');
    if (gameCount >= 1) earnedKeys.push('game-player');

    for (const key of earnedKeys) {
      const achievement = await this.prisma.achievement.findUnique({ where: { key } });
      if (!achievement) continue;
      try {
        await this.prisma.childAchievement.create({ data: { childId, achievementId: achievement.id } });
        newly.push(key);
        await this.awardXp(childId, achievement.xpReward, `achievement:${key}`, 'ACHIEVEMENT', key);
        const child = await this.prisma.childProfile.findUnique({ where: { id: childId }, select: { parentUserId: true } });
        if (child) {
          await this.prisma.notification.create({
            data: {
              userId: child.parentUserId, type: 'ACHIEVEMENT',
              title: achievement.titleAr,
              body: achievement.descriptionAr,
            },
          }).catch(() => undefined);
        }
      } catch (e: any) {
        if (e?.code !== 'P2002') throw e;
      }
    }
    return newly;
  }

  skillKeyForTopic(topic: string): string {
    const t = topic.toLowerCase();
    if (t.includes('رياضيات') || t.includes('math')) return 'math';
    if (t.includes('علوم') || t.includes('science')) return 'science';
    if (t.includes('مفردات') || t.includes('vocab')) return 'vocabulary';
    return 'reading';
  }

  async recordSkillAttempt(childId: string, topic: string, correct: number, total: number) {
    const skill = await this.prisma.skill.findUnique({ where: { key: this.skillKeyForTopic(topic) } });
    if (!skill || total <= 0) return;
    const existing = await this.prisma.childSkillProgress.findUnique({
      where: { childId_skillId: { childId, skillId: skill.id } },
    });
    const attempts = (existing?.attempts ?? 0) + total;
    const correctAnswers = (existing?.correctAnswers ?? 0) + correct;
    const scorePercent = Math.round((correctAnswers / Math.max(1, attempts)) * 100);
    await this.prisma.childSkillProgress.upsert({
      where: { childId_skillId: { childId, skillId: skill.id } },
      update: { attempts, correctAnswers, scorePercent },
      create: { childId, skillId: skill.id, attempts, correctAnswers, scorePercent },
    });
  }

  async dailyStreak(childId: string) {
    const since = new Date(Date.now() - 60 * 86_400_000);
    const rows = await this.prisma.learningActivity.findMany({
      where: { childId, createdAt: { gte: since } }, select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 500,
    });
    const days = new Set(rows.map((r) => r.createdAt.toDateString()));
    let current = 0;
    const cursor = new Date();
    if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
    while (days.has(cursor.toDateString())) {
      current++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { currentStreakDays: current, activeDaysLast60: days.size };
  }

  async balance(childId: string) {
    const [child, achievements, recent] = await Promise.all([
      this.prisma.childProfile.findUnique({ where: { id: childId } }),
      this.prisma.childAchievement.findMany({ where: { childId }, include: { achievement: true }, orderBy: { awardedAt: 'desc' } }),
      this.prisma.reward.findMany({ where: { childId }, orderBy: { createdAt: 'desc' }, take: 20 }),
    ]);
    const all = await this.prisma.achievement.findMany();
    const earnedKeys = new Set(achievements.map((a) => a.achievement.key));
    const [streak, skillRows] = await Promise.all([
      this.dailyStreak(childId),
      this.prisma.childSkillProgress.findMany({ where: { childId }, include: { skill: true } }),
    ]);
    return {
      xpPoints: child?.xpPoints ?? 0,
      level: child?.level ?? 1,
      dailyStreak: streak,
      skills: skillRows.map((r) => ({ key: r.skill.key, titleAr: r.skill.titleAr, titleEn: r.skill.titleEn, scorePercent: r.scorePercent, attempts: r.attempts })),
      nextLevelAtXp: (child?.level ?? 1) * 100,
      achievements: all.map((a) => ({ ...a, earned: earnedKeys.has(a.key), awardedAt: achievements.find((x) => x.achievementId === a.id)?.awardedAt ?? null })),
      recentRewards: recent,
    };
  }
}
