import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { BookDto, SettingDto, StoryDto, UpdateBookDto, UpdateStoryDto, UpdateUserStatusDto } from './admin.dto';
import { PaginationDto } from '../common/dto';
import { Roles, TokenPayload } from '../common/security';
import { MetricsService } from '../common/metrics.service';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService, private readonly metrics: MetricsService, private readonly prisma: PrismaService) {}

  @Roles('ADMIN', 'SUPER_ADMIN') @Get('dashboard')
  dashboard() { return this.admin.metricsDashboard(); }

  @Roles('ADMIN', 'SUPER_ADMIN') @Get('metrics')
  metricsSnapshot() { return this.metrics.snapshot(); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'MODERATOR') @Get('feedback')
  feedback(@Query() q: PaginationDto) {
    return this.prisma.feedback.findMany({
      orderBy: { createdAt: 'desc' }, take: q.limit ?? 50, skip: ((q.page ?? 1) - 1) * (q.limit ?? 50),
      include: { user: { select: { id: true, email: true, displayName: true } } },
    });
  }

  @Roles('ADMIN', 'SUPER_ADMIN') @Get('users')
  users(@Query() q: PaginationDto) { return this.admin.listUsers(q); }

  @Roles('ADMIN', 'SUPER_ADMIN') @Patch('users/:id/status')
  setStatus(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateUserStatusDto) {
    return this.admin.setUserStatus(req.user as TokenPayload, id, dto.status);
  }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR') @Get('stories')
  stories(@Query() q: PaginationDto) { return this.admin.listStories(q); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER') @Post('stories')
  createStory(@Req() req: any, @Body() dto: StoryDto) { return this.admin.createStory(req.user as TokenPayload, dto); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER') @Patch('stories/:id')
  updateStory(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateStoryDto) {
    return this.admin.updateStory(req.user as TokenPayload, id, dto);
  }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER') @Delete('stories/:id')
  deleteStory(@Req() req: any, @Param('id') id: string) { return this.admin.deleteStory(req.user as TokenPayload, id); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR') @Get('books')
  books(@Query() q: PaginationDto) { return this.admin.listBooks(q); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER') @Post('books')
  createBook(@Req() req: any, @Body() dto: BookDto) { return this.admin.createBook(req.user as TokenPayload, dto); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER') @Patch('books/:id')
  updateBook(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateBookDto) {
    return this.admin.updateBook(req.user as TokenPayload, id, dto);
  }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER') @Delete('books/:id')
  deleteBook(@Req() req: any, @Param('id') id: string) { return this.admin.deleteBook(req.user as TokenPayload, id); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'MODERATOR') @Get('moderation')
  moderation(@Query() q: PaginationDto) { return this.admin.listModeration(q); }

  @Roles('ADMIN', 'SUPER_ADMIN') @Get('ai-usage')
  aiUsage(@Query() q: PaginationDto) { return this.admin.aiUsage(q); }

  @Roles('ADMIN', 'SUPER_ADMIN') @Get('audit-logs')
  audit(@Query() q: PaginationDto) { return this.admin.listAudit(q); }

  @Roles('ADMIN', 'SUPER_ADMIN') @Get('settings')
  settings() { return this.admin.listSettings(); }

  @Roles('ADMIN', 'SUPER_ADMIN') @Post('settings')
  upsertSetting(@Req() req: any, @Body() dto: SettingDto) {
    return this.admin.upsertSetting(req.user as TokenPayload, dto.key, dto.value);
  }
}
