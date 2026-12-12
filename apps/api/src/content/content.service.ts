import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { ChildrenService } from '../children/children.service';
import { RewardsService } from '../rewards/rewards.service';
import { calculateAge, paged, pagination } from '../common/util';
import { ContentQueryDto } from './content.dto';

@Injectable()
export class ContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
    private readonly rewards: RewardsService,
  ) {}

  private async blockedCategories(user: TokenPayload, childId?: string): Promise<string[]> {
    const id = (user as any).childId ?? childId;
    if (!id) return [];
    try {
      const child: any = await this.prisma.childProfile.findUnique({ where: { id }, select: { restrictions: true } });
      const list = (child?.restrictions as any)?.blockedCategories;
      return Array.isArray(list) ? list.filter((c) => typeof c === 'string') : [];
    } catch { return []; }
  }

  /** Resolve the authoritative child (when a child context exists) once per request. */
  private async resolveChild(user: TokenPayload, q: ContentQueryDto) {
    const childId = (user as any).childId ?? q.childId;
    if (!childId) return null;
    return this.children.assertChildAccess(user, childId);
  }

  private async resolveAge(user: TokenPayload, q: ContentQueryDto, child?: any): Promise<number | undefined> {
    // A caller-supplied ?age= may only EXPAND access for staff/parent browsing.
    // For an actual child session/profile it must never widen the age band beyond
    // the child's real age.
    const childId = (user as any).childId ?? q.childId;
    if (childId) {
      const resolved = child ?? await this.children.assertChildAccess(user, childId);
      return calculateAge(resolved.dateOfBirth);
    }
    return q.age;
  }

  private blockedFromChild(child: any): string[] {
    const list = (child?.restrictions as any)?.blockedCategories;
    return Array.isArray(list) ? list.filter((c) => typeof c === 'string') : [];
  }

  private assertContentAllowedForChild(child: any, item: { ageMin: number; ageMax: number; category: string }) {
    if (!child) return;
    const age = calculateAge(child.dateOfBirth);
    if (age < item.ageMin || age > item.ageMax) {
      throw new ForbiddenException('This content is not available for this child age');
    }
    if (this.blockedFromChild(child).includes(item.category)) {
      throw new ForbiddenException('This content category is blocked by parental controls');
    }
  }

  async listStories(user: TokenPayload, q: ContentQueryDto) {
    const child = await this.resolveChild(user, q);
    const age = await this.resolveAge(user, q, child);
    const { skip, limit, page } = pagination(q);
    const where: any = { status: 'PUBLISHED', deletedAt: null };
    if (q.language) where.language = q.language;
    if (age !== undefined) { where.ageMin = { lte: age }; where.ageMax = { gte: age }; }
    const blocked = this.blockedFromChild(child);
    if (q.category && blocked.includes(q.category)) return paged([], 0, page, limit);
    if (q.category) where.category = q.category;
    else if (blocked.length) where.category = { notIn: blocked };
    if (q.q) where.OR = [{ title: { contains: q.q, mode: 'insensitive' } }, { description: { contains: q.q, mode: 'insensitive' } }];
    const [total, items] = await Promise.all([
      this.prisma.story.count({ where }),
      this.prisma.story.findMany({ where, orderBy: { createdAt: 'asc' }, skip, take: limit }),
    ]);
    return paged(items.map(({ content: _c, ...rest }) => rest), total, page, limit);
  }

  async getStory(user: TokenPayload, id: string, childId?: string) {
    const story = await this.prisma.story.findFirst({
      where: { id, status: 'PUBLISHED', deletedAt: null },
      include: { chapters: { orderBy: { order: 'asc' }, include: { pages: { orderBy: { order: 'asc' } } } } },
    });
    if (!story) throw new NotFoundException('Story not found');
    let progress: unknown = null;
    const effectiveChildId = childId ?? (user as any).childId;
    if (effectiveChildId) {
      const child = await this.children.assertChildAccess(user, effectiveChildId);
      this.assertContentAllowedForChild(child, story);
      progress = await this.prisma.readingProgress.findUnique({ where: { childId_storyId: { childId: effectiveChildId, storyId: id } } });
    }
    return { ...story, progress };
  }

  async listBooks(user: TokenPayload, q: ContentQueryDto) {
    const child = await this.resolveChild(user, q);
    const age = await this.resolveAge(user, q, child);
    const { skip, limit, page } = pagination(q);
    const where: any = { status: 'PUBLISHED', deletedAt: null };
    if (q.language) where.language = q.language;
    if (age !== undefined) { where.ageMin = { lte: age }; where.ageMax = { gte: age }; }
    const blocked = this.blockedFromChild(child);
    if (q.category && blocked.includes(q.category)) return paged([], 0, page, limit);
    if (q.category) where.category = q.category;
    else if (blocked.length) where.category = { notIn: blocked };
    if (q.q) where.OR = [{ title: { contains: q.q, mode: 'insensitive' } }, { author: { contains: q.q, mode: 'insensitive' } }, { description: { contains: q.q, mode: 'insensitive' } }];
    const [total, items] = await Promise.all([
      this.prisma.book.count({ where }),
      this.prisma.book.findMany({
        where, orderBy: [{ title: 'asc' }, { id: 'asc' }], skip, take: limit,
        select: {
          id: true, title: true, author: true, description: true, coverEmoji: true, coverUrl: true,
          category: true, ageMin: true, ageMax: true, readingLevel: true, language: true,
          isbn13: true, publicationYear: true, subjects: true, sourceName: true, sourceUrl: true, license: true,
          status: true, createdAt: true, updatedAt: true,
        },
      }),
    ]);
    return paged(items, total, page, limit);
  }

  async getBook(user: TokenPayload, id: string, childId?: string) {
    const book = await this.prisma.book.findFirst({ where: { id, status: 'PUBLISHED', deletedAt: null } });
    if (!book) throw new NotFoundException('Book not found');
    let progress: unknown = null;
    const effectiveChildId = childId ?? (user as any).childId;
    if (effectiveChildId) {
      const child = await this.children.assertChildAccess(user, effectiveChildId);
      this.assertContentAllowedForChild(child, book);
      progress = await this.prisma.readingProgress.findUnique({ where: { childId_bookId: { childId: effectiveChildId, bookId: id } } });
    }
    return { ...book, progress };
  }

  async toggleFavorite(user: TokenPayload, childId: string, storyId?: string, bookId?: string) {
    if (!storyId && !bookId) throw new BadRequestException('storyId or bookId is required');
    const child = await this.children.assertChildAccess(user, childId);
    const target: any = storyId
      ? await this.prisma.story.findFirst({ where: { id: storyId, status: 'PUBLISHED', deletedAt: null }, select: { ageMin: true, ageMax: true, category: true } })
      : await this.prisma.book.findFirst({ where: { id: bookId, status: 'PUBLISHED', deletedAt: null }, select: { ageMin: true, ageMax: true, category: true } });
    if (!target) throw new NotFoundException('Content not found');
    this.assertContentAllowedForChild(child, target);
    const where = storyId ? { childId_storyId: { childId, storyId } } : { childId_bookId: { childId, bookId: bookId! } };
    const existing: any = await (this.prisma.favorite as any).findUnique({ where });
    if (existing) {
      await this.prisma.favorite.delete({ where: { id: existing.id } });
      return { favorited: false };
    }
    const created = await this.prisma.favorite.create({ data: { childId, storyId, bookId } });
    return { favorited: true, favorite: created };
  }

  async listFavorites(user: TokenPayload, childId: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const age = calculateAge(child.dateOfBirth);
    const blocked = this.blockedFromChild(child);
    const rows = await this.prisma.favorite.findMany({
      where: { childId }, orderBy: { createdAt: 'desc' },
      select: {
        id: true, childId: true, storyId: true, bookId: true, createdAt: true,
        story: { select: { id: true, title: true, coverEmoji: true, ageMin: true, ageMax: true, category: true, status: true, deletedAt: true } },
        book: { select: { id: true, title: true, coverEmoji: true, ageMin: true, ageMax: true, category: true, status: true, deletedAt: true } },
      },
    });
    return rows.filter((r) => {
      const item: any = r.story ?? r.book;
      if (!item || item.deletedAt || item.status !== 'PUBLISHED') return false;
      if (blocked.includes(item.category)) return false;
      return age >= item.ageMin && age <= item.ageMax;
    });
  }

  async saveReadingProgress(user: TokenPayload, dto: { childId: string; storyId?: string; bookId?: string; progressPercent: number; currentPartIndex?: number }) {
    if (!dto.storyId && !dto.bookId) throw new BadRequestException('storyId or bookId is required');
    const child = await this.children.assertChildAccess(user, dto.childId);
    const target: any = dto.storyId
      ? await this.prisma.story.findFirst({ where: { id: dto.storyId, status: 'PUBLISHED', deletedAt: null }, select: { ageMin: true, ageMax: true, category: true, content: true } })
      : await this.prisma.book.findFirst({ where: { id: dto.bookId, status: 'PUBLISHED', deletedAt: null }, select: { ageMin: true, ageMax: true, category: true, content: true } });
    if (!target) throw new NotFoundException('Content not found');
    this.assertContentAllowedForChild(child, target);
    const parts: any[] = Array.isArray(target.content) ? target.content : [];
    if (dto.bookId && parts.length === 0) {
      throw new BadRequestException('This book has no in-app reading content');
    }
    const existing = dto.storyId
      ? await this.prisma.readingProgress.findUnique({ where: { childId_storyId: { childId: dto.childId, storyId: dto.storyId } } })
      : await this.prisma.readingProgress.findUnique({ where: { childId_bookId: { childId: dto.childId, bookId: dto.bookId! } } });
    // Server-side sequential-progress sanity: reject implausible jumps/regressions
    // instead of trusting progressPercent blindly for rewards.
    const maxPart = Math.max(0, parts.length - 1);
    const partIndex = Math.min(dto.currentPartIndex ?? 0, maxPart);
    if (dto.progressPercent >= 100 && parts.length > 0 && partIndex < maxPart) {
      throw new BadRequestException('Reading progress is inconsistent: completion requires reaching the final part');
    }
    if (dto.bookId && existing && !existing.completed && partIndex > existing.currentPartIndex + 1) {
      throw new BadRequestException('Book progress cannot skip unread sections');
    }
    if (existing && !existing.completed && dto.progressPercent < existing.progressPercent - 5) {
      throw new BadRequestException('Reading progress cannot regress substantially without restarting');
    }
    const newlyCompleted = dto.progressPercent >= 100;
    const completed = Boolean(existing?.completed) || newlyCompleted;
    const data = {
      progressPercent: existing?.completed ? Math.max(existing.progressPercent, dto.progressPercent) : dto.progressPercent,
      currentPartIndex: partIndex,
      completed,
      completedAt: existing?.completedAt ?? (completed ? new Date() : undefined),
    };
    const progress = dto.storyId
      ? await this.prisma.readingProgress.upsert({ where: { childId_storyId: { childId: dto.childId, storyId: dto.storyId } }, create: { childId: dto.childId, storyId: dto.storyId, ...data }, update: data })
      : await this.prisma.readingProgress.upsert({ where: { childId_bookId: { childId: dto.childId, bookId: dto.bookId! } }, create: { childId: dto.childId, bookId: dto.bookId, ...data }, update: data });

    const activityType = dto.bookId
      ? (completed ? 'BOOK_COMPLETED' : 'BOOK_READ')
      : (completed ? 'STORY_COMPLETED' : 'STORY_READ');
    await this.prisma.learningActivity.create({
      data: { childId: dto.childId, type: activityType, durationSeconds: completed ? 60 : 15, metadata: { storyId: dto.storyId, bookId: dto.bookId, progressPercent: dto.progressPercent, serverCreditedSeconds: completed ? 60 : 15 } },
    });

    let reward: unknown = null;
    if (completed) {
      const contentId = dto.storyId ?? dto.bookId!;
      const rewardKey = dto.storyId ? 'story.completed' : 'book.completed';
      reward = await this.rewards.awardXp(dto.childId, 15, rewardKey, 'READING', contentId);
      if (dto.storyId) await this.rewards.checkAchievements(dto.childId);
    }
    return { progress, reward };
  }

  async readingHistory(user: TokenPayload, childId: string) {
    await this.children.assertChildAccess(user, childId);
    return this.prisma.readingProgress.findMany({
      where: { childId }, orderBy: { updatedAt: 'desc' }, take: 50,
      select: {
        id: true, childId: true, storyId: true, bookId: true, progressPercent: true,
        currentPartIndex: true, completed: true, completedAt: true, updatedAt: true, createdAt: true,
        story: { select: { id: true, title: true, coverEmoji: true, language: true, category: true } },
        book: { select: { id: true, title: true, author: true, coverEmoji: true, language: true, category: true } },
      },
    });
  }
}
