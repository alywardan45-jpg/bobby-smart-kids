import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { ChildrenService } from '../children/children.service';
import { RewardsService } from '../rewards/rewards.service';
import { calculateAge, paged, pagination } from '../common/util';

@Injectable()
export class QuizzesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
    private readonly rewards: RewardsService,
  ) {}

  async list(user: TokenPayload, q: { page?: number; limit?: number; language?: string; topic?: string; age?: number; childId?: string }) {
    const { skip, limit, page } = pagination(q);
    const where: any = { status: 'PUBLISHED', deletedAt: null };
    if (q.language) where.language = q.language;
    if (q.topic) where.topic = q.topic;
    let age = q.age;
    const childId = (user as any).childId ?? q.childId;
    if (childId) {
      // Child context is authoritative; a caller-supplied ?age= cannot widen it.
      const child = await this.children.assertChildAccess(user, childId);
      age = calculateAge(child.dateOfBirth);
    }
    if (age !== undefined) { where.ageMin = { lte: age }; where.ageMax = { gte: age }; }
    const [total, items] = await Promise.all([
      this.prisma.quiz.count({ where }),
      this.prisma.quiz.findMany({ where, include: { questions: { select: { id: true } } }, orderBy: { createdAt: 'asc' }, skip, take: limit }),
    ]);
    return paged(items.map((quiz) => ({ ...quiz, questions: undefined, questionCount: quiz.questions.length })), total, page, limit);
  }

  async getPlayable(user: TokenPayload, id: string, childId?: string) {
    const quiz = await this.prisma.quiz.findFirst({ where: { id, status: 'PUBLISHED', deletedAt: null }, include: { questions: { orderBy: { order: 'asc' } } } });
    if (!quiz) throw new NotFoundException('Quiz not found');
    const effectiveChildId = childId ?? (user as any).childId;
    if (effectiveChildId) {
      const child = await this.children.assertChildAccess(user, effectiveChildId);
      const age = calculateAge(child.dateOfBirth);
      if (age < quiz.ageMin || age > quiz.ageMax) {
        throw new ForbiddenException('This quiz is not available for this child age');
      }
    }
    // Never send correctIndex/acceptedAnswers to the client.
    return {
      id: quiz.id, title: quiz.title, topic: quiz.topic, language: quiz.language, difficulty: quiz.difficulty,
      ageMin: quiz.ageMin, ageMax: quiz.ageMax,
      questions: quiz.questions.map((qq) => ({
        id: qq.id, text: qq.text, type: qq.type, mediaUrl: qq.mediaUrl, mediaEmoji: qq.mediaEmoji, options: qq.options,
      })),
    };
  }

  /** Server-authoritative scoring: the client submits only selected indexes. */
  private normalize(value: string): string {
    return value.trim().toLowerCase()
      .replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/\s+/g, ' ');
  }

  private isCorrectAnswer(question: any, selectedIndex?: number, selectedText?: string): boolean {
    const type = question.type ?? 'SINGLE_CHOICE';
    if (type === 'FILL_BLANK') {
      if (selectedText !== undefined && selectedText !== '') {
        const accepted: string[] = Array.isArray(question.acceptedAnswers) ? (question.acceptedAnswers as string[]) : [];
        const norm = this.normalize(selectedText);
        return accepted.some((a) => this.normalize(String(a)) === norm);
      }
      return selectedIndex === question.correctIndex;
    }
    if (type === 'DRAG_DROP') {
      const correctOrder: string[] = Array.isArray(question.acceptedAnswers) ? (question.acceptedAnswers as string[]) : [];
      if (selectedText) {
        try {
          const given = JSON.parse(selectedText) as string[];
          return Array.isArray(given) && given.length === correctOrder.length && given.every((v, i) => String(v) === String(correctOrder[i]));
        } catch { return false; }
      }
      return false;
    }
    // SINGLE_CHOICE | TRUE_FALSE | IMAGE_CHOICE | AUDIO_CHOICE
    return selectedIndex === question.correctIndex;
  }

  async submit(user: TokenPayload, quizId: string, dto: { childId: string; answers: { questionId: string; selectedIndex?: number; selectedText?: string }[]; timeSeconds?: number }) {
    const child = await this.children.assertChildAccess(user, dto.childId);
    await this.children.assertWithinDailyLimit(dto.childId);
    const quiz = await this.prisma.quiz.findFirst({ where: { id: quizId, status: 'PUBLISHED', deletedAt: null }, include: { questions: true } });
    if (!quiz) throw new NotFoundException('Quiz not found');
    const age = calculateAge(child.dateOfBirth);
    if (age < quiz.ageMin || age > quiz.ageMax) {
      throw new ForbiddenException('This quiz is not available for this child age');
    }
    if (!Array.isArray(dto.answers) || dto.answers.length === 0) throw new BadRequestException('answers are required');

    // Duplicate questionIds in one submission are rejected (anti-farming/clarity).
    const seen = new Set<string>();
    for (const a of dto.answers) {
      if (seen.has(a.questionId)) throw new BadRequestException(`Duplicate answer for question ${a.questionId}`);
      seen.add(a.questionId);
    }

    const byId = new Map(quiz.questions.map((qq) => [qq.id, qq]));
    let correct = 0;
    const answerRows = dto.answers.map((a) => {
      const question = byId.get(a.questionId);
      if (!question) throw new BadRequestException(`Unknown questionId ${a.questionId}`);
      const options = question.options as string[];
      const type = question.type ?? 'SINGLE_CHOICE';
      if (!['FILL_BLANK', 'DRAG_DROP'].includes(type)) {
        if (a.selectedIndex === undefined || !Number.isInteger(a.selectedIndex) || a.selectedIndex < 0 || a.selectedIndex >= options.length) {
          throw new BadRequestException('selectedIndex out of range');
        }
      }
      const isCorrect = this.isCorrectAnswer(question, a.selectedIndex, a.selectedText);
      if (isCorrect) correct++;
      return { questionId: a.questionId, selectedIndex: a.selectedIndex ?? 0, selectedText: a.selectedText, isCorrect };
    });

    const total = quiz.questions.length;
    const score = total === 0 ? 0 : Math.round((correct / total) * 100);

    const attempt = await this.prisma.$transaction(async (tx) => {
      const created = await tx.quizAttempt.create({
        data: {
          childId: dto.childId, quizId, score, correctCount: correct, totalCount: total,
          timeSeconds: Math.max(0, dto.timeSeconds ?? 0),
          answers: { create: answerRows },
        },
        include: { answers: true },
      });
      await tx.learningActivity.create({
        data: { childId: dto.childId, type: 'QUIZ_COMPLETED', durationSeconds: Math.max(0, dto.timeSeconds ?? 0), metadata: { quizId, score } },
      });
      return created;
    });

    await this.rewards.recordSkillAttempt(dto.childId, quiz.topic, correct, total);
    // XP is first-attempt-per-quiz only. Retakes still record practice/skill data
    // but recurring perfect-score farming cannot mint unlimited XP for one quiz.
    const priorAttempts = await this.prisma.quizAttempt.count({ where: { childId: dto.childId, quizId, id: { not: attempt.id } } });
    const xp = priorAttempts > 0 || score <= 0 ? 0 : 10 + Math.round(score / 10); // 0 XP at zero score or on retakes; otherwise 10..20 on first attempt
    const reward = xp > 0
      ? await this.rewards.awardXp(dto.childId, xp, 'quiz.completed', 'QUIZ', quizId, { quizAttemptId: attempt.id })
      : { awarded: false } as any;
    await this.rewards.checkAchievements(dto.childId);

    return {
      attemptId: attempt.id, score, correctCount: correct, totalCount: total, xpEarned: reward.awarded ? xp : 0,
      results: answerRows.map((r) => {
        const qq = byId.get(r.questionId)!;
        return {
          questionId: r.questionId, isCorrect: r.isCorrect, correctIndex: qq.correctIndex,
          acceptedAnswers: ['FILL_BLANK', 'DRAG_DROP'].includes(qq.type ?? '') ? qq.acceptedAnswers : undefined,
          explanation: qq.explanation,
        };
      }),
    };
  }

  async history(user: TokenPayload, childId: string) {
    await this.children.assertChildAccess(user, childId);
    return this.prisma.quizAttempt.findMany({ where: { childId }, include: { quiz: true }, orderBy: { completedAt: 'desc' }, take: 50 });
  }
}
