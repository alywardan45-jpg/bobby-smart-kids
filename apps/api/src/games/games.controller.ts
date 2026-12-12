import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { GamesService } from './games.service';
import { CompleteGameDto, StartGameDto } from './games.dto';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';

@ApiTags('games')
@ApiBearerAuth()
@Controller('games')
@Roles('PARENT', 'CHILD')
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @Get()
  list() { return this.games.list(); }

  @Throttle('games-start', 60, 60) @Post('sessions')
  start(@Req() req: any, @Body() dto: StartGameDto) { return this.games.start(req.user as TokenPayload, dto); }

  @Throttle('games-complete', 120, 60) @Post('sessions/:id/complete')
  complete(@Req() req: any, @Param('id') id: string, @Body() dto: CompleteGameDto) {
    return this.games.complete(req.user as TokenPayload, id, dto);
  }

  @Get('history/:childId')
  history(@Req() req: any, @Param('childId') childId: string) { return this.games.history(req.user as TokenPayload, childId); }
}
