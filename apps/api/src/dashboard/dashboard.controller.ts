import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { DashboardService } from './dashboard.service';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';
import { PrismaService } from '../prisma/prisma.service';
import { ChildrenService } from '../children/children.service';
import { calculateAge } from '../common/util';
import { RewardsService } from '../rewards/rewards.service';

class ActivityDto {
  @IsString() childId!: string;
  @IsString() type!: string;
  @IsOptional() @IsInt() @Min(0) @Max(86400) durationSeconds?: number;
}

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller()
export class DashboardController {
  constructor(
    private readonly dashboard: DashboardService,
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
    private readonly rewards: RewardsService,
  ) {}

  @Roles('PARENT', 'CHILD') @Get('dashboard/parent/:childId')
  parent(@Req() req: any, @Param('childId') childId: string) {
    return this.dashboard.parentOverview(req.user as TokenPayload, childId);
  }

  @Roles('ADMIN', 'SUPER_ADMIN') @Get('rewards/leaderboard')
  async leaderboard() {
    const top = await this.prisma.childProfile.findMany({
      where: { deletedAt: null }, orderBy: { xpPoints: 'desc' }, take: 20,
      select: { displayName: true, xpPoints: true, level: true },
    });
    // Privacy: first names only (no ids/emails) — suitable for a family celebration board.
    return top.map((c, i) => ({ rank: i + 1, name: c.displayName.split(' ')[0], xpPoints: c.xpPoints, level: c.level }));
  }

  @Roles('PARENT', 'CHILD') @Get('rewards/:childId')
  rewardsBalance(@Req() req: any, @Param('childId') childId: string) {
    return this.children.assertChildAccess(req.user as TokenPayload, childId).then(() => this.rewards.balance(childId));
  }

  @Roles('PARENT', 'CHILD') @Get('learning/progress/:childId')
  progress(@Req() req: any, @Param('childId') childId: string) {
    return this.dashboard.parentOverview(req.user as TokenPayload, childId);
  }

  @Roles('PARENT', 'CHILD') @Throttle('learning-activity', 120, 60) @Post('learning/activity')
  async logActivity(@Req() req: any, @Body() dto: ActivityDto) {
    const child = await this.children.assertChildAccess(req.user as TokenPayload, dto.childId);
    // Client-reported activity is untrusted telemetry: whitelist types and cap
    // duration so it cannot forge completions or burn the daily limit with one call.
    const allowedTypes = new Set(['APP_OPENED', 'STORY_VIEWED', 'BOOK_VIEWED', 'LESSON_VIEWED', 'AI_CHAT_VIEWED']);
    const safeType = allowedTypes.has(dto.type) ? dto.type : 'APP_OPENED';
    const cappedSeconds = Math.max(0, Math.min(dto.durationSeconds ?? 0, 600));
    const created = await this.prisma.learningActivity.create({
      data: { childId: dto.childId, type: safeType, durationSeconds: cappedSeconds, metadata: { age: calculateAge(child.dateOfBirth), clientReported: true } },
    });
    return { logged: true, id: created.id, type: safeType, durationSeconds: cappedSeconds };
  }

}
