import { Body, Controller, Get, HttpException, Post, Query, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { AssistantService } from './assistant.service';
import { ChatDto, GenerateQuizDto, GenerateStoryDto } from './ai.dto';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
@Roles('PARENT', 'CHILD')
export class AiController {
  constructor(private readonly ai: AiService, private readonly assistant: AssistantService) {}

  @Get('provider')
  provider() { return { ...this.ai.providerInfo(), note: this.ai.providerInfo().isMock ? 'Development mock provider — set AI_PROVIDER=gemini (GEMINI_API_KEY) or AI_PROVIDER=openai (OPENAI_API_KEY) for live AI.' : 'Live AI provider configured.' }; }

  @Throttle('ai-chat', 30, 60) @Post('chat')
  chat(@Req() req: any, @Body() dto: ChatDto) { return this.ai.chat(req.user as TokenPayload, dto); }

  @Throttle('ai-chat-stream', 30, 60) @Post('chat/stream')
  async chatStream(@Req() req: any, @Body() dto: ChatDto, @Res() res: any) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    const emit = (event: Record<string, unknown>) => res.write(`data: ${JSON.stringify(event)}\n\n`);
    try {
      await this.ai.streamChat(req.user as TokenPayload, dto, emit);
    } catch (e: any) {
      // Never forward raw internal/provider error text to the client.
      const message = e instanceof HttpException
        ? e.message
        : 'Bobby is unavailable right now. Please try again in a moment.';
      emit({ error: message });
    } finally {
      res.end();
    }
  }

  @Get('assistant/suggestions')
  assistantSuggestions(@Req() req: any, @Query('childId') childId: string, @Query('language') language?: string) {
    return this.assistant.startersFor(req.user as TokenPayload, childId, language);
  }

  @Get('assistant/context')
  assistantContext(@Req() req: any, @Query('childId') childId: string, @Query('language') language?: string) {
    return this.assistant.contextFor(req.user as TokenPayload, childId, language);
  }

  @Get('conversations')
  conversations(@Req() req: any, @Query('childId') childId: string) {
    return this.ai.listConversations(req.user as TokenPayload, childId);
  }

  @Throttle('ai-generate', 10, 60) @Post('stories/generate')
  story(@Req() req: any, @Body() dto: GenerateStoryDto) { return this.ai.generateStory(req.user as TokenPayload, dto); }

  @Get('recommendations')
  recommend(@Req() req: any, @Query('childId') childId: string, @Query('language') language?: string) {
    return this.ai.recommendBooks(req.user as TokenPayload, childId, language);
  }

  @Throttle('ai-generate', 10, 60) @Post('quizzes/generate')
  quiz(@Req() req: any, @Body() dto: GenerateQuizDto) { return this.ai.generateQuiz(req.user as TokenPayload, dto); }
}
