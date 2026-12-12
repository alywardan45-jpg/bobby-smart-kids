import { Body, Controller, ForbiddenException, Get, NotFoundException, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min, IsArray } from 'class-validator';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';
import { PrismaService } from '../prisma/prisma.service';

class ConsentDto {
  @IsString() type!: string;
  @IsBoolean() granted!: boolean;
}

class ParentalSettingsDto {
  @IsOptional() @IsInt() @Min(5) @Max(480) dailyScreenTimeMinutes?: number;
  @IsOptional() @IsBoolean() aiChatDefaultAllowed?: boolean;
  @IsOptional() @IsBoolean() weeklyReport?: boolean;
}

class ChildControlsDto {
  @IsOptional() @IsInt() @Min(5) @Max(480) dailyUsageLimitMinutes?: number;
  @IsOptional() @IsBoolean() aiChatAllowed?: boolean;
  @IsOptional() @IsArray() @IsString({ each: true }) blockedCategories?: string[];
}

class FeedbackDto {
  @IsOptional() @IsString() category?: string;
  @IsString() message!: string;
  @IsOptional() @IsString() childId?: string;
}

class UpdateParentDto {
  @IsOptional() @IsString() displayName?: string;
  @IsOptional() @IsString() locale?: string;
  @IsOptional() @IsString() timezone?: string;
}

/** Parent account settings + notifications. */
@ApiTags('parents')
@ApiBearerAuth()
@Controller()
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Roles('PARENT') @Get('parents/me')
  async me(@Req() req: any) {
    const userId = (req.user as TokenPayload).sub;
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { parentProfile: true } });
    const { passwordHash: _omit, ...safe } = user;
    return safe;
  }

  @Roles('PARENT') @Patch('parents/me')
  async updateMe(@Req() req: any, @Body() dto: UpdateParentDto) {
    const userId = (req.user as TokenPayload).sub;
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        displayName: dto.displayName,
        parentProfile: dto.locale || dto.timezone
          ? {
              upsert: {
                update: { locale: dto.locale, timezone: dto.timezone },
                create: { locale: dto.locale ?? 'ar', timezone: dto.timezone ?? 'Africa/Cairo' },
              },
            }
          : undefined,
      },
      include: { parentProfile: true },
    });
    const { passwordHash: _omit, ...safe } = user;
    return safe;
  }

  @Roles('PARENT') @Post('parents/me/request-deletion')
  async requestDeletion(@Req() req: any) {
    const userId = (req.user as TokenPayload).sub;
    // Immediate, irreversible soft-delete: the account can no longer log in,
    // all sessions are revoked, children are soft-deleted, and the email is
    // anonymised so the same address can register again as a fresh account.
    // (Audit rows keep only action/entity metadata — no PII is retained.)
    await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      await tx.childProfile.updateMany({
        where: { parentUserId: userId, deletedAt: null },
        data: { deletedAt: new Date(), status: 'PENDING_DELETION' },
      });
      await tx.user.update({
        where: { id: userId },
        data: {
          status: 'PENDING_DELETION',
          deletedAt: new Date(),
          email: `deleted-${userId}@deleted.bobby.local`,
          displayName: 'Deleted user',
          passwordHash: 'deleted-account-locked',
        },
      });
      await tx.refreshToken.updateMany({ where: { userId }, data: { revokedAt: new Date() } });
      await tx.deviceToken.deleteMany({ where: { userId } });
      await tx.auditLog.create({ data: { actorId: userId, action: 'ACCOUNT_DELETED', entity: 'User', entityId: userId, metadata: { previousEmailDomain: user.email.split('@')[1] ?? '' } } });
    });
    return { requested: true, deleted: true, message: 'تم حذف الحساب وبيانات العائلة نهائيًا. يمكنك التسجيل من جديد بنفس البريد كحساب جديد.' };
  }

  @Roles('PARENT') @Get('parents/me/export')
  async exportData(@Req() req: any) {
    const userId = (req.user as TokenPayload).sub;
    const [user, children, consents, notifications] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, email: true, displayName: true, role: true, createdAt: true, parentProfile: true } }),
      this.prisma.childProfile.findMany({ where: { parentUserId: userId, deletedAt: null } }),
      this.prisma.consentRecord.findMany({ where: { userId } }),
      this.prisma.notification.findMany({ where: { userId }, take: 100 }),
    ]);
    return { exportedAt: new Date().toISOString(), user, children, consents, notifications };
  }

  @Roles('PARENT') @Post('parents/me/consent')
  async setConsent(@Req() req: any, @Body() dto: ConsentDto) {
    const userId = (req.user as TokenPayload).sub;
    const record = await this.prisma.consentRecord.create({
      data: { userId, type: dto.type, granted: dto.granted, grantedAt: dto.granted ? new Date() : null },
    });
    if (dto.type === 'PARENTAL_CONSENT_AI') {
      await this.prisma.childProfile.updateMany({
        where: { parentUserId: userId, deletedAt: null }, data: { aiChatAllowed: dto.granted },
      });
    }
    return record;
  }

  @Roles('PARENT') @Get('parent/settings')
  async getParentalSettings(@Req() req: any) {
    const userId = (req.user as TokenPayload).sub;
    return this.prisma.parentalSettings.upsert({
      where: { userId }, update: {}, create: { userId },
    });
  }

  @Roles('PARENT') @Patch('parent/settings')
  async updateParentalSettings(@Req() req: any, @Body() dto: ParentalSettingsDto) {
    const userId = (req.user as TokenPayload).sub;
    return this.prisma.parentalSettings.upsert({
      where: { userId }, update: dto, create: { userId, ...dto },
    });
  }

  @Roles('PARENT') @Patch('parent/controls/:childId')
  async updateChildControls(@Req() req: any, @Param('childId') childId: string, @Body() dto: ChildControlsDto) {
    const userId = (req.user as TokenPayload).sub;
    const child = await this.prisma.childProfile.findFirst({ where: { id: childId, parentUserId: userId, deletedAt: null } });
    if (!child) throw new NotFoundException('Child not found');
    const restrictions = { ...((child.restrictions as any) ?? {}), blockedCategories: dto.blockedCategories ?? (child.restrictions as any)?.blockedCategories ?? [] };
    return this.prisma.childProfile.update({
      where: { id: childId },
      data: {
        dailyUsageLimitMinutes: dto.dailyUsageLimitMinutes,
        aiChatAllowed: dto.aiChatAllowed,
        restrictions,
      },
    });
  }

  @Roles('PARENT', 'CHILD') @Throttle('feedback', 20, 3600) @Post('feedback')
  async createFeedback(@Req() req: any, @Body() dto: FeedbackDto) {
    const user = req.user as TokenPayload;
    const userId = user.sub;
    let childId: string | undefined;
    if (dto.childId) {
      if (user.role === 'CHILD') {
        if (user.childId !== dto.childId) throw new ForbiddenException('Child token cannot attribute feedback to another child');
        childId = dto.childId;
      } else if (user.role === 'PARENT') {
        const owned = await this.prisma.childProfile.findFirst({ where: { id: dto.childId, parentUserId: userId, deletedAt: null }, select: { id: true } });
        if (!owned) throw new NotFoundException('Child profile not found');
        childId = dto.childId;
      }
    }
    return this.prisma.feedback.create({
      data: { userId, childId, category: dto.category ?? 'GENERAL', message: dto.message.slice(0, 2000) },
    });
  }

  @Roles('PARENT') @Get('notifications')
  listNotifications(@Req() req: any) {
    return this.prisma.notification.findMany({
      where: { userId: (req.user as TokenPayload).sub },
      orderBy: { createdAt: 'desc' }, take: 50,
    });
  }

  @Roles('PARENT') @Post('notifications/:id/read')
  markRead(@Req() req: any, @Param('id') id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId: (req.user as TokenPayload).sub }, data: { isRead: true },
    }).then(() => ({ read: true }));
  }
}
