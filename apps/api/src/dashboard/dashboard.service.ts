import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { ChildrenService } from '../children/children.service';
import { RewardsService } from '../rewards/rewards.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
    private readonly rewards: RewardsService,
  ) {}

  async parentOverview(user: TokenPayload, childId: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const since7d = new Date(Date.now() - 7 * 86_400_000);
    const [completedStories, quizAttempts, gameSessions, activities7d, attempts] = await Promise.all([
      this.prisma.readingProgress.count({ where: { childId, completed: true, storyId: { not: null } } }),
      this.prisma.quizAttempt.count({ where: { childId } }),
      this.prisma.gameSession.count({ where: { childId, completedAt: { not: null } } }),
      this.prisma.learningActivity.groupBy({ by: ['type'], where: { childId, createdAt: { gte: since7d } }, _count: { _all: true }, _sum: { durationSeconds: true } }),
      this.prisma.quizAttempt.findMany({ where: { childId }, include: { quiz: true }, orderBy: { completedAt: 'desc' }, take: 20 }),
    ]);
    const totalByTopic = new Map<string, { attempts: number; scoreSum: number }>();
    for (const a of attempts) {
      const cur = totalByTopic.get(a.quiz.topic) ?? { attempts: 0, scoreSum: 0 };
      cur.attempts++; cur.scoreSum += a.score;
      totalByTopic.set(a.quiz.topic, cur);
    }
    const topicStats = [...totalByTopic.entries()].map(([topic, v]) => ({ topic, attempts: v.attempts, averageScore: Math.round(v.scoreSum / Math.max(1, v.attempts)) }))
      .sort((a, b) => b.averageScore - a.averageScore);
    const readingHistory = await this.prisma.readingProgress.findMany({
      where: { childId }, orderBy: { updatedAt: 'desc' }, take: 10,
      select: {
        id: true, childId: true, storyId: true, bookId: true, progressPercent: true,
        currentPartIndex: true, completed: true, completedAt: true, updatedAt: true, createdAt: true,
        story: { select: { id: true, title: true, coverEmoji: true, language: true, category: true } },
        book: { select: { id: true, title: true, author: true, coverEmoji: true, language: true, category: true } },
      },
    });
    const balance = await this.rewards.balance(childId);
    return {
      child,
      xpPoints: child.xpPoints,
      level: child.level,
      completedStories,
      quizAttempts,
      gameSessionsCompleted: gameSessions,
      activityLast7Days: activities7d.map((a) => ({ type: a.type, count: a._count._all, seconds: a._sum.durationSeconds ?? 0 })),
      recentQuizAttempts: attempts.slice(0, 5),
      topicStats,
      strengths: topicStats.slice(0, 2).map((t) => t.topic),
      improvementAreas: topicStats.slice(-2).filter((t) => t.averageScore < 70).map((t) => t.topic),
      readingHistory,
      rewards: balance,
    };
  }

  async adminOverview() {
    const since7d = new Date(Date.now() - 7 * 86_400_000);
    const [users, parents, children, stories, books, quizzes, aiUsage7d, moderation7d, recentAudit] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { role: 'PARENT', deletedAt: null } }),
      this.prisma.childProfile.count({ where: { deletedAt: null } }),
      this.prisma.story.count({ where: { deletedAt: null } }),
      this.prisma.book.count({ where: { deletedAt: null } }),
      this.prisma.quiz.count({ where: { deletedAt: null } }),
      this.prisma.aIUsage.groupBy({ by: ['isMock'], where: { createdAt: { gte: since7d } }, _count: { _all: true }, _sum: { tokensIn: true, tokensOut: true } }),
      this.prisma.moderationEvent.count({ where: { createdAt: { gte: since7d } } }),
      this.prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
    ]);
    return {
      totals: { users, parents, children, stories, books, quizzes },
      aiUsageLast7Days: aiUsage7d.map((u) => ({ isMock: u.isMock, requests: u._count._all, tokensIn: u._sum.tokensIn ?? 0, tokensOut: u._sum.tokensOut ?? 0 })),
      moderationEventsLast7Days: moderation7d,
      recentAudit,
    };
  }
}
