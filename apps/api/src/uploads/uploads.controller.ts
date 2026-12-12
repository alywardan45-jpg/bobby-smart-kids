import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UploadsService } from './uploads.service';
import { PresignDto } from './uploads.dto';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';

@ApiTags('uploads')
@ApiBearerAuth()
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER') @Throttle('uploads-presign', 60, 3600) @Post('presign')
  presign(@Req() req: any, @Body() dto: PresignDto) {
    return this.uploads.presign(req.user as TokenPayload, dto);
  }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR') @Get()
  list() { return this.uploads.list(); }

  @Roles('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR', 'PARENT') @Get('download-url')
  download(@Req() req: any, @Query('key') key: string) { return this.uploads.presignDownload(key, req.user as TokenPayload); }
}
