import { BadGatewayException, ForbiddenException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { ChildrenService } from '../children/children.service';
import { ModerationService } from '../moderation/moderation.service';
import { AiProvider, createAiProvider } from './ai.provider';
import { calculateAge } from '../common/util';
import { AiToolsService } from './ai-tools.service';
import { agentPrompt } from './ai-agents';
import { MetricsService } from '../common/metrics.service';
import { AssistantService, AssistantAction } from './assistant.service';
import { AssistantParse, parseAssistantIntent } from './assistant-intent';

export { AssistantAction } from './assistant.service';

@Injectable()
export class AiService {
  private readonly provider: AiProvider;

  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
    private readonly moderation: ModerationService,
    private readonly tools: AiToolsService,
    private readonly metrics: MetricsService,
    private readonly assistant: AssistantService,
  ) {
    this.provider = createAiProvider();
  }

  providerInfo() {
    return { name: this.provider.name, model: this.provider.model, isMock: this.provider.isMock };
  }

  private readonly quotaLocks = new Map<string, Promise<unknown>>();

  /**
   * Serialize quota check + usage reservation per child inside this process.
   * The reservation row is written BEFORE the provider call and updated with
   * final token counts afterwards, so parallel requests cannot slip past the
   * daily cap within the provider-call window. (Multi-instance deployments
   * should additionally enforce this with a DB/Redis atomic counter.)
   */
  private async withQuota<T>(childId: string, fn: (reserve: () => Promise<string>) => Promise<T>): Promise<T> {
    const previous = this.quotaLocks.get(childId) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve) => { release = resolve; });
    this.quotaLocks.set(childId, previous.then(() => current));
    await previous.catch(() => undefined);
    try {
      const limit = Number(process.env.AI_DAILY_MESSAGE_LIMIT_PER_CHILD ?? 50);
      const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
      const reserve = async (): Promise<string> => {
        const used = await this.prisma.aIUsage.count({ where: { childId, createdAt: { gte: startOfDay } } });
        if (used >= limit) {
          throw new HttpException('Daily Bobby chat limit reached for this child. Please come back tomorrow!', 429);
        }
        const row = await this.prisma.aIUsage.create({
          data: { childId, provider: this.provider.name, model: this.provider.model, isMock: this.provider.isMock, tokensIn: 0, tokensOut: 0, capability: 'reserved' },
        });
        return row.id;
      };
      return await fn(reserve);
    } finally {
      release();
      if (this.quotaLocks.get(childId) === current) this.quotaLocks.delete(childId);
    }
  }

  private async enforceQuota(childId: string) {
    const limit = Number(process.env.AI_DAILY_MESSAGE_LIMIT_PER_CHILD ?? 50);
    const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
    const used = await this.prisma.aIUsage.count({ where: { childId, createdAt: { gte: startOfDay } } });
    if (used >= limit) {
      throw new HttpException('Daily Bobby chat limit reached for this child. Please come back tomorrow!', 429);
    }
  }

  private async call(messages: { role: 'system' | 'user' | 'assistant'; content: string }[], opts?: { json?: boolean; maxTokens?: number }) {
    try {
      return await this.provider.chat(messages, opts);
    } catch (e: any) {
      // Never forward upstream provider bodies/messages to child-facing clients.
      // eslint-disable-next-line no-console
      console.error(JSON.stringify({ level: 'error', ts: new Date().toISOString(), source: 'ai-provider', message: String(e?.message ?? 'unknown').slice(0, 300) }));
      throw new BadGatewayException('Bobby is unavailable right now. Please try again in a moment.');
    }
  }

  async chat(user: TokenPayload, dto: { childId: string; conversationId?: string; message: string; language?: string; mode?: string }) {
    const child = await this.children.assertChildAccess(user, dto.childId);
    if (!child.aiChatAllowed) throw new ForbiddenException('AI chat is disabled for this child by a parent setting');
    await this.children.assertWithinDailyLimit(child.id);
    const language = dto.language ?? child.preferredLanguage ?? 'ar';
    const verdict = this.moderation.checkInput(dto.message, language);
    await this.moderation.logEvent(child.id, user.sub, dto.message, verdict);

    const conversation = dto.conversationId
      ? await this.prisma.aIConversation.findFirst({ where: { id: dto.conversationId, childId: child.id } })
      : await this.prisma.aIConversation.create({ data: { childId: child.id, language } });
    if (!conversation) throw new NotFoundException('Conversation not found');

    if (verdict.action !== 'ALLOWED' && verdict.safeReply) {
      await this.prisma.aIMessage.createMany({
        data: [
          { conversationId: conversation.id, role: 'USER', content: '[message withheld for safety]' },
          { conversationId: conversation.id, role: 'ASSISTANT', content: verdict.safeReply, isMock: this.provider.isMock },
        ],
      });
      return { conversationId: conversation.id, reply: verdict.safeReply, isMock: this.provider.isMock, provider: this.provider.name, model: this.provider.model, moderated: true, category: verdict.category, intent: 'general' satisfies AssistantParse['intent'], actions: [] as AssistantAction[], suggestions: this.assistant.buildSuggestions(child, parseAssistantIntent(''), language), remembered: { likes: [], dislikes: [] } };
    }

    const turn = await this.assistant.prepareTurn(child, dto.message, language);
    const { parsed, remembered, candidates, actions, suggestions } = turn;

    return this.withQuota(child.id, async (reserve) => {
      const usageId = await reserve();
      try {
        const historyDesc = await this.prisma.aIMessage.findMany({ where: { conversationId: conversation.id }, orderBy: { createdAt: 'desc' }, take: 20 });
        const history = historyDesc.reverse().filter((m) => !(m.role === 'USER' && this.moderation.checkInput(m.content, language).action !== 'ALLOWED')).slice(-10);
        const historyForLocal = [...await this.assistant.recentChildHistory(child.id), ...history.map((m) => ({ role: m.role === 'USER' ? 'user' : 'assistant', content: m.content }))];
        const local = this.assistant.localReply(child, parsed, language, dto.message, historyForLocal);
        if (local) {
          const checkedLocal = this.moderation.checkOutput(local, language);
          if (!checkedLocal) {
            await this.prisma.$transaction(async (tx) => {
              await tx.aIMessage.createMany({
                data: [
                  { conversationId: conversation.id, role: 'USER', content: dto.message },
                  { conversationId: conversation.id, role: 'ASSISTANT', content: local, isMock: this.provider.isMock },
                ],
              });
              await tx.aIUsage.update({ where: { id: usageId }, data: { conversationId: conversation.id, tokensIn: Math.ceil(dto.message.length / 4), tokensOut: Math.ceil(local.length / 4), capability: 'assistant' } });
              await tx.learningActivity.create({ data: { childId: child.id, type: 'AI_CHAT', durationSeconds: 30, metadata: { conversationId: conversation.id, intent: parsed.intent, assistant: true } } });
            });
            return { conversationId: conversation.id, reply: local, isMock: this.provider.isMock, provider: this.provider.name, model: this.provider.model, moderated: false, intent: parsed.intent, emotion: parsed.emotion, actions, suggestions, remembered };
          }
        }
        const grounding = candidates.promptText;
        const messages = [
          { role: 'system' as const, content: `${agentPrompt(dto.mode)}\n${this.assistant.systemPromptFor(child, language, parsed)}${grounding ? `\nLibrary context (use only these real catalog titles when recommending): ${grounding}` : ''}` },
          ...history.map((m) => ({ role: (m.role === 'USER' ? 'user' : 'assistant') as 'user' | 'assistant', content: m.content })),
          { role: 'user' as const, content: dto.message },
        ];
        this.metrics.recordAiCall();
        const result = await this.call(messages);

        let reply = result.content.trim();
        const replaced = this.moderation.checkOutput(reply, language);
        if (replaced) {
          await this.moderation.logEvent(child.id, user.sub, reply, { action: 'BLOCKED', category: 'INAPPROPRIATE', severity: 'medium' });
          reply = replaced;
        }

        await this.prisma.$transaction(async (tx) => {
          await tx.aIMessage.createMany({
            data: [
              { conversationId: conversation.id, role: 'USER', content: dto.message },
              { conversationId: conversation.id, role: 'ASSISTANT', content: reply, isMock: this.provider.isMock },
            ],
          });
          await tx.aIUsage.update({
            where: { id: usageId },
            data: {
              conversationId: conversation.id, tokensIn: result.tokensIn, tokensOut: result.tokensOut, capability: 'chat',
            },
          });
          await tx.learningActivity.create({ data: { childId: child.id, type: 'AI_CHAT', durationSeconds: 30, metadata: { conversationId: conversation.id, serverCreditedSeconds: 30 } } });
        });

        return { conversationId: conversation.id, reply, isMock: this.provider.isMock, provider: this.provider.name, model: this.provider.model, moderated: Boolean(replaced), intent: parsed.intent, emotion: parsed.emotion, actions, suggestions, remembered };
      } catch (e) {
        await this.prisma.aIUsage.delete({ where: { id: usageId } }).catch(() => undefined);
        throw e;
      }
    });
  }

  /**
   * Streaming chat (SSE): emits `data: {"delta": "..."}` events, then a final
   * `data: {"done": true, ...}` event. Persistence happens once, at completion.
   */
  async streamChat(user: TokenPayload, dto: { childId: string; conversationId?: string; message: string; language?: string; mode?: string }, emit: (event: Record<string, unknown>) => void): Promise<void> {
    const child = await this.children.assertChildAccess(user, dto.childId);
    if (!child.aiChatAllowed) throw new ForbiddenException('AI chat is disabled for this child by a parent setting');
    await this.children.assertWithinDailyLimit(child.id);
    const language = dto.language ?? child.preferredLanguage ?? 'ar';
    const verdict = this.moderation.checkInput(dto.message, language);
    await this.moderation.logEvent(child.id, user.sub, dto.message, verdict);

    const conversation = dto.conversationId
      ? await this.prisma.aIConversation.findFirst({ where: { id: dto.conversationId, childId: child.id } })
      : await this.prisma.aIConversation.create({ data: { childId: child.id, language } });
    if (!conversation) throw new NotFoundException('Conversation not found');

    if (verdict.action !== 'ALLOWED' && verdict.safeReply) {
      emit({ delta: verdict.safeReply });
      await this.prisma.aIMessage.createMany({
        data: [
          { conversationId: conversation.id, role: 'USER', content: '[message withheld for safety]' },
          { conversationId: conversation.id, role: 'ASSISTANT', content: verdict.safeReply, isMock: this.provider.isMock },
        ],
      });
      emit({ done: true, conversationId: conversation.id, isMock: this.provider.isMock, moderated: true, intent: 'general', actions: [], suggestions: this.assistant.buildSuggestions(child, parseAssistantIntent(''), language), remembered: { likes: [], dislikes: [] } });
      return;
    }

    const turn = await this.assistant.prepareTurn(child, dto.message, language);
    const { parsed, remembered, candidates, actions, suggestions } = turn;

    await this.withQuota(child.id, async (reserve) => {
      const usageId = await reserve();
      try {
        const historyDesc = await this.prisma.aIMessage.findMany({ where: { conversationId: conversation.id }, orderBy: { createdAt: 'desc' }, take: 20 });
        const history = historyDesc.reverse().filter((m) => !(m.role === 'USER' && this.moderation.checkInput(m.content, language).action !== 'ALLOWED')).slice(-10);
        const historyForLocal = [...await this.assistant.recentChildHistory(child.id), ...history.map((m) => ({ role: m.role === 'USER' ? 'user' : 'assistant', content: m.content }))];
        const local = this.assistant.localReply(child, parsed, language, dto.message, historyForLocal);
        const grounding = candidates.promptText;
        const messages = [
          { role: 'system' as const, content: `${agentPrompt(dto.mode)}\n${this.assistant.systemPromptFor(child, language, parsed)}${grounding ? `\nLibrary context: ${grounding}` : ''}` },
          ...history.map((m) => ({ role: (m.role === 'USER' ? 'user' : 'assistant') as 'user' | 'assistant', content: m.content })),
          { role: 'user' as const, content: dto.message },
        ];

        this.metrics.recordAiCall();
        // Safe streaming: never emit raw provider chunks directly. Buffer to a
        // sentence boundary (or a short safe prefix), moderate that unit, and
        // only then emit. This keeps the UX streaming while ensuring flagged
        // text cannot reach the child before moderation.
        let reply = '';
        let moderatedReply = '';
        let buffer = '';
        let blocked = false;
        const flush = (force = false) => {
          if (blocked) return;
          let cut = -1;
          if (force) {
            cut = buffer.length;
          } else {
            const candidates = [buffer.lastIndexOf('. '), buffer.lastIndexOf('! '), buffer.lastIndexOf('? '), buffer.lastIndexOf('، '), buffer.lastIndexOf('\n')];
            cut = Math.max(...candidates);
            if (cut >= 0) cut += 1;
            if (cut < 0 && buffer.length >= 160) cut = 160;
          }
          if (cut <= 0) return;
          const unit = buffer.slice(0, cut);
          buffer = buffer.slice(cut);
          const replacement = this.moderation.checkOutput(moderatedReply + unit, language);
          if (replacement) {
            blocked = true;
            return;
          }
          moderatedReply += unit;
          emit({ delta: unit });
        };
        try {
          if (local) {
            reply = local;
            buffer += local;
          } else if (this.provider.streamChat) {
            for await (const chunk of this.provider.streamChat(messages)) {
              reply += chunk;
              buffer += chunk;
              flush(false);
              if (blocked) break;
            }
          } else {
            const result = await this.call(messages);
            reply = result.content;
            buffer += reply;
          }
          if (!blocked) flush(true);
        } catch (e: any) {
          // Generic client-facing error; details stay in server logs only.
          // eslint-disable-next-line no-console
          console.error(JSON.stringify({ level: 'error', ts: new Date().toISOString(), source: 'ai-stream', message: String(e?.message ?? 'unknown').slice(0, 300) }));
          emit({ error: 'Bobby is unavailable right now. Please try again in a moment.' });
          await this.prisma.aIUsage.delete({ where: { id: usageId } }).catch(() => undefined);
          return;
        }

        let finalReply = moderatedReply;
        let wasModerated = blocked;
        if (blocked) {
          await this.moderation.logEvent(child.id, user.sub, reply, { action: 'BLOCKED', category: 'INAPPROPRIATE', severity: 'medium' });
          const safe = this.moderation.checkOutput(reply, language) ?? finalReply;
          if (!finalReply) {
            emit({ delta: safe });
            finalReply = safe;
          } else {
            emit({ delta: `\n\n${safe}` });
            finalReply = `${finalReply}\n\n${safe}`;
          }
        } else {
          const replaced = this.moderation.checkOutput(reply, language);
          if (replaced) {
            wasModerated = true;
            await this.moderation.logEvent(child.id, user.sub, reply, { action: 'BLOCKED', category: 'INAPPROPRIATE', severity: 'medium' });
            if (!finalReply) {
              emit({ delta: replaced });
              finalReply = replaced;
            } else {
              emit({ delta: `\n\n${replaced}` });
              finalReply = `${finalReply}\n\n${replaced}`;
            }
          }
        }

        const tokensIn = Math.max(1, Math.ceil(messages.map((m) => m.content).join(' ').length / 4));
        const tokensOut = Math.max(1, Math.ceil(finalReply.length / 4));
        await this.prisma.$transaction(async (tx) => {
          await tx.aIMessage.createMany({
            data: [
              { conversationId: conversation.id, role: 'USER', content: dto.message },
              { conversationId: conversation.id, role: 'ASSISTANT', content: finalReply, isMock: this.provider.isMock },
            ],
          });
          await tx.aIUsage.update({
            where: { id: usageId },
            data: { conversationId: conversation.id, tokensIn, tokensOut, capability: 'chat-stream' },
          });
          await tx.learningActivity.create({ data: { childId: child.id, type: 'AI_CHAT', durationSeconds: 30, metadata: { conversationId: conversation.id, streamed: true, serverCreditedSeconds: 30 } } });
        });
        emit({ done: true, conversationId: conversation.id, isMock: this.provider.isMock, moderated: wasModerated, intent: parsed.intent, emotion: parsed.emotion, actions, suggestions, remembered });
      } catch (e) {
        await this.prisma.aIUsage.delete({ where: { id: usageId } }).catch(() => undefined);
        throw e;
      }
    });
  }

  async listConversations(user: TokenPayload, childId: string) {
    await this.children.assertChildAccess(user, childId);
    return this.prisma.aIConversation.findMany({ where: { childId }, include: { messages: { orderBy: { createdAt: 'asc' } } }, orderBy: { updatedAt: 'desc' }, take: 20 });
  }

  async generateStory(user: TokenPayload, dto: { childId: string; topic?: string; parts?: number; language?: string }) {
    const child = await this.children.assertChildAccess(user, dto.childId);
    if (!child.aiChatAllowed) throw new ForbiddenException('AI features are disabled for this child by a parent setting');
    await this.children.assertWithinDailyLimit(child.id);
    const language = dto.language ?? child.preferredLanguage ?? 'ar';
    await this.enforceQuota(child.id);
    const parts = Math.min(5, Math.max(2, dto.parts ?? 3));
    const topicHint = dto.topic ? `Topic: ${dto.topic}. ` : '';
    const prompt = `${topicHint}Write a short original children's story in ${parts} parts. Respond with JSON only: {"title": string, "moral": string, "parts": string[]}.`;
    const result = await this.call(
      [{ role: 'system', content: this.assistant.systemPromptFor(child, language) }, { role: 'user', content: prompt }],
      { json: true },
    );
    let parsed: any;
    const cleanedStoryJson = result.content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    try { parsed = JSON.parse(cleanedStoryJson); } catch { throw new BadGatewayException('AI returned malformed story JSON'); }
    if (typeof parsed.title !== 'string' || !Array.isArray(parsed.parts) || parsed.parts.some((p: unknown) => typeof p !== 'string')) {
      throw new BadGatewayException('AI story failed schema validation');
    }
    for (const part of parsed.parts) {
      const replacement = this.moderation.checkOutput(String(part), language);
      if (replacement) {
        await this.moderation.logEvent(child.id, user.sub, String(part), { action: 'BLOCKED', category: 'INAPPROPRIATE', severity: 'medium' });
        throw new BadGatewayException('Generated story did not pass safety checks. Please try again.');
      }
    }
    const age = calculateAge(child.dateOfBirth);
    const story = await this.prisma.story.create({
      data: {
        title: parsed.title, description: (dto.topic ?? parsed.title).slice(0, 200),
        coverEmoji: '✨', language, ageMin: Math.max(2, age - 1), ageMax: age + 2,
        readingLevel: child.readingLevel, category: 'AI قصة مولّدة'.slice(0, 40),
        content: parsed.parts.map((text: string, i: number) => ({ heading: language === 'en' ? `Part ${i + 1}` : `الجزء ${i + 1}`, text })),
        moralLesson: typeof parsed.moral === 'string' ? parsed.moral : '',
        estimatedMinutes: 5, status: 'DRAFT',
      },
    });
    await this.prisma.aIUsage.create({
      data: { childId: child.id, provider: this.provider.name, model: this.provider.model, isMock: this.provider.isMock, tokensIn: result.tokensIn, tokensOut: result.tokensOut, capability: 'story' },
    });
    return { storyId: story.id, title: story.title, moralLesson: story.moralLesson, parts: parsed.parts, isMock: this.provider.isMock, status: story.status };
  }

  async recommendBooks(user: TokenPayload, childId: string, language?: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const age = calculateAge(child.dateOfBirth);
    const lang = language ?? child.preferredLanguage ?? 'ar';
    const restrictions: any = (child as any).restrictions ?? {};
    const blockedCategories: string[] = Array.isArray(restrictions.blockedCategories) ? restrictions.blockedCategories : [];
    const books = await this.prisma.book.findMany({
      where: { status: 'PUBLISHED', deletedAt: null, language: lang, ageMin: { lte: age }, ageMax: { gte: age }, ...(blockedCategories.length ? { category: { notIn: blockedCategories } } : {}) },
      orderBy: { readingLevel: 'asc' },
      take: 10,
      select: { id: true, title: true, author: true, category: true, description: true, coverEmoji: true, readingLevel: true },
    });
    const ranked = books
      .map((b) => ({
        book: b,
        score: (child.interests.some((i) => b.category.includes(i) || b.title.includes(i)) ? 2 : 0) + (Math.abs(b.readingLevel - child.readingLevel) === 0 ? 2 : 1),
      }))
      .sort((x, y) => y.score - x.score)
      .slice(0, 3);
    const suggestions = ranked.map(({ book }) => {
      const reasonAr = `يناسب عمرك (${age} سنوات) ومستواك في القراءة، وهو عن «${book.category}».`;
      const reasonEn = `Fits your age (${age}) and reading level, about “${book.category}”.`;
      return { id: book.id, title: book.title, author: book.author, category: book.category, coverEmoji: book.coverEmoji, description: book.description, reason: lang === 'en' ? reasonEn : reasonAr };
    });
    return { suggestions, isMock: this.provider.isMock, provider: this.provider.name };
  }

  async generateQuiz(user: TokenPayload, dto: { childId: string; topic: string; count?: number; language?: string; difficulty?: number }) {
    const child = await this.children.assertChildAccess(user, dto.childId);
    if (!child.aiChatAllowed) throw new ForbiddenException('AI features are disabled for this child by a parent setting');
    await this.children.assertWithinDailyLimit(child.id);
    const language = dto.language ?? child.preferredLanguage ?? 'ar';
    await this.enforceQuota(child.id);
    const count = Math.min(10, Math.max(1, dto.count ?? 3));
    const age = calculateAge(child.dateOfBirth);
    const prompt = `Create ${count} multiple-choice questions about "${dto.topic}" for a ${age}-year-old child. Respond with JSON only: {"questions":[{"text":string,"options":string[],"correctIndex":number,"explanation":string}]}. Each question needs 3 options.`;
    const result = await this.call(
      [{ role: 'system', content: this.assistant.systemPromptFor(child, language) }, { role: 'user', content: prompt }],
      { json: true },
    );
    let parsed: any;
    const cleanedQuizJson = result.content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    try { parsed = JSON.parse(cleanedQuizJson); } catch { throw new BadGatewayException('AI returned malformed quiz JSON'); }
    const questions = parsed?.questions;
    if (!Array.isArray(questions) || questions.length === 0) throw new BadGatewayException('AI quiz failed schema validation');
    for (const q of questions) {
      const unique = new Set(q?.options ?? []);
      if (typeof q?.text !== 'string' || !Array.isArray(q.options) || q.options.length < 2 || unique.size !== q.options.length
        || !Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        throw new BadGatewayException('AI quiz question failed schema validation');
      }
    }
    // Output-moderate every generated question before persistence. Flagged
    // content is rejected wholesale rather than published to children.
    for (const q of questions) {
      const joined = `${q.text} ${(q.options ?? []).join(' ')} ${q.explanation ?? ''}`;
      const replacement = this.moderation.checkOutput(joined, language);
      if (replacement) {
        await this.moderation.logEvent(child.id, user.sub, joined, { action: 'BLOCKED', category: 'INAPPROPRIATE', severity: 'medium' });
        throw new BadGatewayException('Generated questions did not pass safety checks. Please try a different topic.');
      }
    }
    const quiz = await this.prisma.quiz.create({
      data: {
        title: language === 'en' ? `Quiz: ${dto.topic}` : `اختبار: ${dto.topic}`,
        topic: dto.topic, language, ageMin: Math.max(2, age - 1), ageMax: age + 2,
        // Generated quizzes stay DRAFT until a human/staff review publishes them,
        // matching generated stories. This prevents unreviewed model output from
        // becoming playable learning content.
        difficulty: Math.min(3, Math.max(1, dto.difficulty ?? child.learningLevel)), status: 'DRAFT',
        questions: { create: questions.map((q: any, i: number) => ({ text: q.text, options: q.options, correctIndex: q.correctIndex, explanation: typeof q.explanation === 'string' ? q.explanation : '', order: i })) },
      },
    });
    await this.prisma.aIUsage.create({
      data: { childId: child.id, provider: this.provider.name, model: this.provider.model, isMock: this.provider.isMock, tokensIn: result.tokensIn, tokensOut: result.tokensOut, capability: 'quiz' },
    });
    return { quizId: quiz.id, title: quiz.title, questionCount: questions.length, isMock: this.provider.isMock };
  }
}
