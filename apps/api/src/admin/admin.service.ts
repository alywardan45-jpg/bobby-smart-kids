import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { paged, pagination } from '../common/util';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  private async audit(actorId: string, action: string, entity: string, entityId?: string, metadata: any = {}) {
    await this.prisma.auditLog.create({ data: { actorId, action, entity, entityId, metadata } });
  }

async metricsDashboard() {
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

  async listUsers(q: { page?: number; limit?: number }) {
    const { skip, limit, page } = pagination(q);
    const [total, items] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.findMany({
        where: { deletedAt: null }, orderBy: { createdAt: 'desc' }, skip, take: limit,
        select: { id: true, email: true, displayName: true, role: true, status: true, lastLoginAt: true, createdAt: true, _count: { select: { children: true } } },
      }),
    ]);
    return paged(items, total, page, limit);
  }

  async setUserStatus(actor: TokenPayload, userId: string, status: 'ACTIVE' | 'DISABLED') {
    const user = await this.prisma.user.findFirst({ where: { id: userId, deletedAt: null } });
    if (!user) throw new NotFoundException('User not found');
    const staffRank: Record<string, number> = { SUPER_ADMIN: 4, ADMIN: 3, CONTENT_MANAGER: 2, MODERATOR: 1, PARENT: 0 };
    const actorRank = staffRank[actor.role] ?? 0;
    const targetRank = staffRank[user.role] ?? 0;
    if (status === 'DISABLED' && targetRank >= actorRank && targetRank > 0) {
      throw new ForbiddenException('An administrator cannot disable an account of equal or higher staff rank');
    }
    if ((user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && status === 'DISABLED') {
      throw new ForbiddenException('Staff administrator accounts cannot be disabled here');
    }
    const updated = await this.prisma.user.update({
      where: { id: userId }, data: { status },
      select: { id: true, email: true, role: true, status: true },
    });
    if (status === 'DISABLED') {
      await this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    }
    await this.audit(actor.sub, 'USER_STATUS_CHANGED', 'User', userId, { status });
    return updated;
  }

  async listStories(q: any) {
    const { skip, limit, page } = pagination(q);
    const [total, items] = await Promise.all([
      this.prisma.story.count({ where: { deletedAt: null } }),
      this.prisma.story.findMany({ where: { deletedAt: null }, orderBy: { updatedAt: 'desc' }, skip, take: limit }),
    ]);
    return paged(items, total, page, limit);
  }

  async createStory(actor: TokenPayload, dto: any) {
    const content: Array<{ heading: string; text: string }> = Array.isArray(dto.content) ? dto.content : [];
    const created = await this.prisma.$transaction(async (tx) => {
      const story = await tx.story.create({
        data: {
          title: dto.title, description: dto.description ?? '', coverEmoji: dto.coverEmoji ?? '📖',
          coverUrl: dto.coverUrl ?? null,
          language: dto.language ?? 'ar', ageMin: dto.ageMin ?? 4, ageMax: dto.ageMax ?? 9,
          readingLevel: dto.readingLevel ?? 1, category: dto.category ?? 'عام',
          content: dto.content ?? [], moralLesson: dto.moralLesson ?? '',
          estimatedMinutes: dto.estimatedMinutes ?? 5, status: dto.status ?? 'DRAFT',
        },
      });
      for (let i = 0; i < content.length; i++) {
        await tx.storyChapter.create({
          data: {
            storyId: story.id, title: content[i].heading ?? `Part ${i + 1}`, order: i,
            pages: { create: { text: content[i].text ?? '', imageEmoji: story.coverEmoji, order: 0 } },
          },
        });
      }
      return story;
    });
    await this.audit(actor.sub, 'STORY_CREATED', 'Story', created.id);
    return created;
  }

  async updateStory(actor: TokenPayload, id: string, dto: any) {
    const existing = await this.prisma.story.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Story not found');
    const updated = await this.prisma.story.update({ where: { id }, data: dto });
    await this.audit(actor.sub, 'STORY_UPDATED', 'Story', id);
    return updated;
  }

  async deleteStory(actor: TokenPayload, id: string) {
    await this.updateStory(actor, id, { deletedAt: new Date(), status: 'ARCHIVED' });
    return { deleted: true };
  }

  async listBooks(q: any) {
    const { skip, limit, page } = pagination(q);
    const [total, items] = await Promise.all([
      this.prisma.book.count({ where: { deletedAt: null } }),
      this.prisma.book.findMany({
        where: { deletedAt: null }, orderBy: { updatedAt: 'desc' }, skip, take: limit,
        select: {
          id: true, title: true, author: true, description: true, coverEmoji: true, coverUrl: true,
          category: true, ageMin: true, ageMax: true, readingLevel: true, language: true,
          isbn13: true, publicationYear: true, subjects: true, sourceName: true, sourceId: true,
          sourceUrl: true, license: true, status: true, createdAt: true, updatedAt: true,
        },
      }),
    ]);
    return paged(items, total, page, limit);
  }

  async createBook(actor: TokenPayload, dto: any) {
    const created = await this.prisma.book.create({
      data: {
        title: dto.title, author: dto.author ?? 'فريق بوبي التعليمي', description: dto.description ?? '',
        coverEmoji: dto.coverEmoji ?? '📚', coverUrl: dto.coverUrl ?? null, category: dto.category ?? 'عام',
        ageMin: dto.ageMin ?? 4, ageMax: dto.ageMax ?? 9, readingLevel: dto.readingLevel ?? 1,
        language: dto.language ?? 'ar', isbn13: dto.isbn13 ?? null, publicationYear: dto.publicationYear ?? null,
        subjects: dto.subjects ?? [], sourceName: dto.sourceName ?? 'Bobby Smart Kids', sourceId: dto.sourceId ?? null,
        sourceUrl: dto.sourceUrl ?? null, license: dto.license ?? null, content: dto.content ?? undefined,
        status: dto.status ?? 'DRAFT',
      },
    });
    await this.audit(actor.sub, 'BOOK_CREATED', 'Book', created.id);
    return created;
  }

  async updateBook(actor: TokenPayload, id: string, dto: any) {
    const existing = await this.prisma.book.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
    if (!existing) throw new NotFoundException('Book not found');
    const updated = await this.prisma.book.update({ where: { id }, data: dto });
    await this.audit(actor.sub, 'BOOK_UPDATED', 'Book', id);
    return updated;
  }

  async deleteBook(actor: TokenPayload, id: string) {
    await this.updateBook(actor, id, { deletedAt: new Date(), status: 'ARCHIVED' });
    return { deleted: true };
  }

  listModeration(q: any) {
    const { skip, limit, page } = pagination(q);
    return Promise.all([
      this.prisma.moderationEvent.count(),
      this.prisma.moderationEvent.findMany({ orderBy: { createdAt: 'desc' }, skip, take: limit, include: { child: { select: { id: true, displayName: true } } } }),
    ]).then(([total, items]) => paged(items, total, page, limit));
  }

  async aiUsage(q: any) {
    const { skip, limit, page } = pagination(q);
    const [total, items, grouped] = await Promise.all([
      this.prisma.aIUsage.count(),
      this.prisma.aIUsage.findMany({ orderBy: { createdAt: 'desc' }, skip, take: limit }),
      this.prisma.aIUsage.groupBy({ by: ['provider', 'model', 'isMock'], _count: { _all: true }, _sum: { tokensIn: true, tokensOut: true } }),
    ]);
    return { ...paged(items, total, page, limit), grouped };
  }

  listAudit(q: any) {
    const { skip, limit, page } = pagination(q);
    return Promise.all([
      this.prisma.auditLog.count(),
      this.prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, skip, take: limit }),
    ]).then(([total, items]) => paged(items, total, page, limit));
  }

  listSettings() { return this.prisma.systemSetting.findMany({ orderBy: { key: 'asc' } }); }

  async upsertSetting(actor: TokenPayload, key: string, value: unknown) {
    const setting = await this.prisma.systemSetting.upsert({ where: { key }, update: { value: value as any }, create: { key, value: value as any } });
    await this.audit(actor.sub, 'SETTING_UPDATED', 'SystemSetting', setting.id, { key });
    return setting;
  }
}
