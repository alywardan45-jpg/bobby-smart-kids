import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { QuizQueryDto, SubmitQuizDto } from './quizzes.dto';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';

@ApiTags('quizzes')
@ApiBearerAuth()
@Controller('quizzes')
@Roles('PARENT', 'CHILD')
export class QuizzesController {
  constructor(private readonly quizzes: QuizzesService) {}

  @Get()
  list(@Req() req: any, @Query() q: QuizQueryDto) {
    return this.quizzes.list(req.user as TokenPayload, q);
  }

  @Get(':id')
  get(@Req() req: any, @Param('id') id: string, @Query('childId') childId?: string) {
    return this.quizzes.getPlayable(req.user as TokenPayload, id, childId);
  }

  @Throttle('quiz-submit', 60, 60) @Post(':id/submit')
  submit(@Req() req: any, @Param('id') id: string, @Body() dto: SubmitQuizDto) {
    return this.quizzes.submit(req.user as TokenPayload, id, dto);
  }

  @Get('history/:childId')
  history(@Req() req: any, @Param('childId') childId: string) {
    return this.quizzes.history(req.user as TokenPayload, childId);
  }
}
