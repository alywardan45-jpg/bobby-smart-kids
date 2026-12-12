import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { calculateAge } from '../common/util';
import { CreateChildDto, UpdateChildDto } from './children.dto';

export function withAge<T extends { dateOfBirth: Date }>(child: T) {
  return { ...child, age: calculateAge(child.dateOfBirth) };
}

@Injectable()
export class ChildrenService {
  constructor(private readonly prisma: PrismaService) {}

  private validateDob(dob: Date) {
    const age = calculateAge(dob);
    if (Number.isNaN(dob.getTime()) || dob > new Date()) throw new BadRequestException('dateOfBirth must be a valid past date');
    if (age < 2 || age > 14) throw new BadRequestException('Child profiles are supported for ages 2–14 in this MVP');
  }

  async assertParentOwnsChild(parentUserId: string, childId: string) {
    const child = await this.prisma.childProfile.findFirst({ where: { id: childId, parentUserId, deletedAt: null } });
    if (!child) throw new NotFoundException('Child profile not found');
    return child;
  }

  /** Child-scoped token may only touch its own child; parent token only children they own. */
  async assertChildAccess(user: TokenPayload, childId: string) {
    if (user.role === 'CHILD') {
      if (user.childId !== childId) throw new ForbiddenException('Child token cannot access another child');
      const child = await this.prisma.childProfile.findFirst({ where: { id: childId, deletedAt: null } });
      if (!child) throw new NotFoundException('Child profile not found');
      return child;
    }
    if (user.role === 'PARENT') return this.assertParentOwnsChild(user.sub, childId);
    throw new ForbiddenException('Admins do not access child learning endpoints');
  }

  async create(parentUserId: string, dto: CreateChildDto) {
    const dob = new Date(dto.dateOfBirth);
    this.validateDob(dob);
    const child = await this.prisma.$transaction(async (tx) => {
      // Honour the parent's existing safety defaults when creating a sibling:
      // if the parent disabled AI (or set a screen-time default), new children
      // inherit it instead of silently re-enabling AI with a fabricated consent.
      const settings = await tx.parentalSettings.findUnique({ where: { userId: parentUserId } });
      const aiAllowed = settings?.aiChatDefaultAllowed ?? true;
      const created = await tx.childProfile.create({
        data: {
          parentUserId,
          displayName: dto.displayName,
          dateOfBirth: dob,
          preferredLanguage: dto.preferredLanguage ?? 'ar',
          avatarEmoji: dto.avatarEmoji ?? '🦉',
          readingLevel: dto.readingLevel ?? 1,
          learningLevel: dto.learningLevel ?? 1,
          interests: dto.interests ?? [],
          favoriteSubjects: dto.favoriteSubjects ?? [],
          dailyUsageLimitMinutes: dto.dailyUsageLimitMinutes ?? settings?.dailyScreenTimeMinutes ?? 60,
          aiChatAllowed: aiAllowed,
        },
      });
      await tx.consentRecord.create({
        data: { userId: parentUserId, childId: created.id, type: 'PARENTAL_CONSENT_AI', granted: aiAllowed, grantedAt: aiAllowed ? new Date() : null },
      });
      return created;
    });
    return withAge(child);
  }

  /** Enforces the parent-set daily screen-time limit using today's logged learning seconds. */
  async assertWithinDailyLimit(childId: string) {
    const child = await this.prisma.childProfile.findFirst({ where: { id: childId, deletedAt: null } });
    if (!child) throw new NotFoundException('Child profile not found');
    if (child.status !== 'ACTIVE') throw new ForbiddenException('Child profile is paused');
    const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
    const agg = await this.prisma.learningActivity.aggregate({
      where: { childId, createdAt: { gte: startOfDay } }, _sum: { durationSeconds: true },
    });
    const usedSeconds = agg._sum.durationSeconds ?? 0;
    if (usedSeconds >= child.dailyUsageLimitMinutes * 60) {
      throw new ForbiddenException('Daily learning time limit reached for today. Come back tomorrow!');
    }
    return child;
  }

  async listForParent(parentUserId: string) {
    const children = await this.prisma.childProfile.findMany({ where: { parentUserId, deletedAt: null }, orderBy: { createdAt: 'asc' } });
    return children.map(withAge);
  }

  async getForParent(parentUserId: string, childId: string) {
    return withAge(await this.assertParentOwnsChild(parentUserId, childId));
  }

  /** Child-scoped read of own profile (used by web child session bootstrap). */
  async getForChildAccess(user: TokenPayload, childId: string) {
    return withAge(await this.assertChildAccess(user, childId));
  }

  async update(parentUserId: string, childId: string, dto: UpdateChildDto) {
    await this.assertParentOwnsChild(parentUserId, childId);
    if (dto.dateOfBirth) this.validateDob(new Date(dto.dateOfBirth));
    const updated = await this.prisma.childProfile.update({
      where: { id: childId },
      data: { ...dto, dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined },
    });
    return withAge(updated);
  }

  async remove(parentUserId: string, childId: string) {
    await this.assertParentOwnsChild(parentUserId, childId);
    await this.prisma.childProfile.update({ where: { id: childId }, data: { deletedAt: new Date(), status: 'PENDING_DELETION' } });
    return { deleted: true, childId };
  }
}
