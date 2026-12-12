import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { ChildrenService } from '../children/children.service';
import { calculateAge } from '../common/util';
import type { AssistantParse } from './assistant-intent';

export interface AssistantCandidates {
  stories: Array<{ id: string; title: string; category: string; coverEmoji: string }>;
  books: Array<{ id: string; title: string; category: string; coverEmoji: string }>;
  quizzes: Array<{ id: string; title: string; topic: string }>;
  games: Array<{ key: string; titleAr: string; titleEn: string }>;
  completedStories: number;
  lastQuizScore: number | null;
  weakSkillAr: string | null;
  weakSkillEn: string | null;
  promptText: string;
}

/**
 * Backend tools the AI layer may use for grounding.
 * Every method is child-scoped (ownership checked) and read-only except
 * `saveLearningResult`, which may only append a whitelisted learning activity.
 * The model never sees SQL or admin APIs — only these typed results.
 */
@Injectable()
export class AiToolsService {
  constructor(private readonly prisma: PrismaService, private readonly children: ChildrenService) {}

  private blockedCategories(child: any): string[] {
    const list = (child?.restrictions as any)?.blockedCategories;
    return Array.isArray(list) ? list.filter((c) => typeof c === 'string') : [];
  }

  async searchStories(user: TokenPayload, childId: string, query: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const age = calculateAge(child.dateOfBirth);
    const blocked = this.blockedCategories(child);
    const stories = await this.prisma.story.findMany({
      where: {
        status: 'PUBLISHED', deletedAt: null, ageMin: { lte: age }, ageMax: { gte: age },
        ...(blocked.length ? { category: { notIn: blocked } } : {}),
        ...(query ? { OR: [{ title: { contains: query, mode: 'insensitive' } }, { category: { contains: query, mode: 'insensitive' } }, { description: { contains: query, mode: 'insensitive' } }] } : {}),
      },
      select: { id: true, title: true, category: true, description: true },
      take: 5,
    });
    return stories;
  }

  async getStory(user: TokenPayload, childId: string, storyId: string) {
    await this.children.assertChildAccess(user, childId);
    return this.prisma.story.findFirst({
      where: { id: storyId, status: 'PUBLISHED', deletedAt: null },
      select: { id: true, title: true, description: true, category: true, moralLesson: true, content: true },
    });
  }

  async searchBooks(user: TokenPayload, childId: string, query: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const age = calculateAge(child.dateOfBirth);
    const blocked = this.blockedCategories(child);
    return this.prisma.book.findMany({
      where: {
        status: 'PUBLISHED', deletedAt: null, ageMin: { lte: age }, ageMax: { gte: age },
        ...(blocked.length ? { category: { notIn: blocked } } : {}),
        ...(query ? { OR: [{ title: { contains: query, mode: 'insensitive' } }, { category: { contains: query, mode: 'insensitive' } }] } : {}),
      },
      select: { id: true, title: true, author: true, category: true, description: true },
      take: 5,
    });
  }

  async getChildLearningLevel(user: TokenPayload, childId: string) {
    const child = await this.children.assertChildAccess(user, childId);
    return {
      age: calculateAge(child.dateOfBirth),
      readingLevel: child.readingLevel,
      learningLevel: child.learningLevel,
      preferredLanguage: child.preferredLanguage,
      interests: child.interests,
    };
  }

  async getLearningProgress(user: TokenPayload, childId: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const [storiesDone, quizzes, games, xp] = await Promise.all([
      this.prisma.readingProgress.count({ where: { childId, completed: true } }),
      this.prisma.quizAttempt.count({ where: { childId } }),
      this.prisma.gameSession.count({ where: { childId, completedAt: { not: null } } }),
      Promise.resolve(child.xpPoints),
    ]);
    return { completedStories: storiesDone, quizAttempts: quizzes, gamesCompleted: games, xpPoints: xp, level: child.level };
  }

  async saveLearningResult(user: TokenPayload, childId: string, type: string, metadata: Record<string, unknown> = {}) {
    await this.children.assertChildAccess(user, childId);
    const allowed = ['AI_CHAT', 'STORY_READ', 'STORY_COMPLETED', 'QUIZ_COMPLETED', 'GAME_COMPLETED', 'BOOK_VIEWED'];
    const safeType = allowed.includes(type) ? type : 'AI_CHAT';
    const created = await this.prisma.learningActivity.create({
      data: { childId, type: safeType, metadata: metadata as any },
    });
    return { saved: true, id: created.id, type: safeType };
  }

  async getAvailableActivities(user: TokenPayload, childId: string) {
    await this.children.assertChildAccess(user, childId);
    const [stories, books, quizzes, games] = await Promise.all([
      this.prisma.story.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
      this.prisma.book.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
      this.prisma.quiz.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
      this.prisma.game.findMany({ select: { key: true, titleAr: true, titleEn: true } }),
    ]);
    return { availableStories: stories, availableBooks: books, availableQuizzes: quizzes, games };
  }

  /**
   * Rich (but PII-free) assistant context: real catalog candidates matched to the
   * child's age/level/language/interests/topic, plus learning progress signals.
   * Titles are the ONLY catalog facts the model may use — it never invents books.
   */
  async assistantCandidates(child: any, parsed: AssistantParse): Promise<AssistantCandidates> {
    const age = calculateAge(child.dateOfBirth);
    const lang: string = child.preferredLanguage ?? 'ar';
    const blocked = this.blockedCategories(child);
    const topic = parsed.topic ?? '';
    const topicWords = topic.split(/\s+/).filter((w) => w.length >= 3);
    const interestHit = (s: string) => (child.interests ?? []).some((i: string) => i && (s.includes(i) || i.includes(s)));
    const topicHit = (s: string) => topicWords.some((w) => s.includes(w));

    const [stories, books, quizzes, games, completedStories, lastAttempt, weak] = await Promise.all([
      this.prisma.story.findMany({
        where: { status: 'PUBLISHED', deletedAt: null, language: lang, ageMin: { lte: age }, ageMax: { gte: age }, ...(blocked.length ? { category: { notIn: blocked } } : {}) },
        select: { id: true, title: true, category: true, coverEmoji: true, readingLevel: true },
        orderBy: { readingLevel: 'asc' }, take: 12,
      }),
      this.prisma.book.findMany({
        where: { status: 'PUBLISHED', deletedAt: null, language: lang, ageMin: { lte: age }, ageMax: { gte: age }, ...(blocked.length ? { category: { notIn: blocked } } : {}) },
        select: { id: true, title: true, category: true, coverEmoji: true, readingLevel: true },
        orderBy: { readingLevel: 'asc' }, take: 12,
      }),
      this.prisma.quiz.findMany({
        where: { status: 'PUBLISHED', deletedAt: null, language: lang, ageMin: { lte: age }, ageMax: { gte: age } },
        select: { id: true, title: true, topic: true }, take: 8,
      }),
      this.prisma.game.findMany({ select: { key: true, titleAr: true, titleEn: true } }),
      this.prisma.readingProgress.count({ where: { childId: child.id, completed: true } }),
      this.prisma.quizAttempt.findFirst({ where: { childId: child.id }, orderBy: { completedAt: 'desc' }, select: { score: true } }),
      this.prisma.childSkillProgress.findFirst({
        where: { childId: child.id, attempts: { gt: 0 } }, orderBy: { scorePercent: 'asc' },
        include: { skill: { select: { titleAr: true, titleEn: true } } },
      }),
    ]);

    const rank = <T extends { title: string; category?: string }>(items: T[]) =>
      items
        .map((it) => ({ it, score: (topicHit(`${it.title} ${it.category ?? ''}`) ? 3 : 0) + (interestHit(`${it.title} ${it.category ?? ''}`) ? 2 : 0) + ('readingLevel' in it && Math.abs((it as any).readingLevel - child.readingLevel) === 0 ? 1 : 0) }))
        .sort((x, y) => y.score - x.score)
        .slice(0, 3)
        .map((x) => x.it);

    const pickedStories = rank(stories).map(({ id, title, category, coverEmoji }) => ({ id, title, category, coverEmoji }));
    const pickedBooks = rank(books).map(({ id, title, category, coverEmoji }) => ({ id, title, category, coverEmoji }));
    const pickedQuizzes = quizzes
      .map((q) => ({ q, score: topicHit(`${q.title} ${q.topic}`) ? 3 : interestHit(`${q.title} ${q.topic}`) ? 2 : 0 }))
      .sort((x, y) => y.score - x.score)
      .slice(0, 3)
      .flatMap((x) => (x.score > 0 ? [x.q] : []))
      .map(({ id, title, topic: t }) => ({ id, title, topic: t }));

    const lines: string[] = [];
    if (pickedStories.length) lines.push(`Stories really in Bobby's library for this child (mention only these titles): ${pickedStories.map((s) => s.title).join('، ')}`);
    if (pickedBooks.length) lines.push(`Books really in Bobby's library for this child: ${pickedBooks.map((b) => b.title).join('، ')}`);
    if (pickedQuizzes.length) lines.push(`Quizzes available for this child: ${pickedQuizzes.map((q) => q.title).join('، ')}`);
    if (games.length) lines.push(`Games available: ${games.map((g) => `${g.key} (${g.titleAr})`).join('، ')}`);
    lines.push(`Learning progress: completed ${completedStories} stories; last quiz score ${lastAttempt?.score ?? 'none yet'}%.`);
    if (weak?.skill) lines.push(`Skill to practice gently (weakest so far): ${weak.skill.titleAr} / ${weak.skill.titleEn}.`);

    return {
      stories: pickedStories, books: pickedBooks, quizzes: pickedQuizzes, games,
      completedStories, lastQuizScore: lastAttempt?.score ?? null,
      weakSkillAr: weak?.skill?.titleAr ?? null, weakSkillEn: weak?.skill?.titleEn ?? null,
      promptText: lines.join('\n'),
    };
  }

  /** Minimal library grounding context for prompts: titles/categories only, no child PII. */
  async groundingContext(user: TokenPayload, childId: string, message: string): Promise<string> {
    try {
      const words = message.split(/\s+/).filter((w) => w.length >= 3).slice(0, 3);
      const [stories, books] = await Promise.all([
        this.searchStories(user, childId, words[0] ?? ''),
        this.searchBooks(user, childId, words[0] ?? ''),
      ]);
      const parts: string[] = [];
      if (stories.length) parts.push(`Stories in Bobby's library that may fit: ${stories.map((s) => s.title).join(', ')}`);
      if (books.length) parts.push(`Books in Bobby's library that may fit: ${books.map((b) => b.title).join(', ')}`);
      return parts.join('\n');
    } catch {
      return '';
    }
  }
}
