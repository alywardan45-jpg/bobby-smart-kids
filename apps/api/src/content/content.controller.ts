import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ContentService } from './content.service';
import { ContentQueryDto, FavoriteDto, ReadingProgressDto } from './content.dto';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';

@ApiTags('content')
@ApiBearerAuth()
@Controller()
@Roles('PARENT', 'CHILD', 'ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('stories')
  stories(@Req() req: any, @Query() q: ContentQueryDto) { return this.content.listStories(req.user as TokenPayload, q); }

  @Get('stories/:id')
  story(@Req() req: any, @Param('id') id: string, @Query('childId') childId?: string) {
    return this.content.getStory(req.user as TokenPayload, id, childId);
  }

  @Get('books')
  books(@Req() req: any, @Query() q: ContentQueryDto) { return this.content.listBooks(req.user as TokenPayload, q); }

  @Get('books/:id')
  book(@Req() req: any, @Param('id') id: string, @Query('childId') childId?: string) {
    return this.content.getBook(req.user as TokenPayload, id, childId);
  }

  @Throttle('content-favorite', 120, 60) @Post('favorites')
  favorite(@Req() req: any, @Body() dto: FavoriteDto) {
    return this.content.toggleFavorite(req.user as TokenPayload, dto.childId, dto.storyId, dto.bookId);
  }

  @Get('favorites/:childId')
  favorites(@Req() req: any, @Param('childId') childId: string) {
    return this.content.listFavorites(req.user as TokenPayload, childId);
  }

  @Throttle('reading-progress', 120, 60) @Post('reading/progress')
  progress(@Req() req: any, @Body() dto: ReadingProgressDto) {
    return this.content.saveReadingProgress(req.user as TokenPayload, dto);
  }

  @Get('reading/history/:childId')
  history(@Req() req: any, @Param('childId') childId: string) {
    return this.content.readingHistory(req.user as TokenPayload, childId);
  }
}
