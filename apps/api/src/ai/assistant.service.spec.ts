import { AssistantService } from './assistant.service';
import { AssistantCandidates } from './ai-tools.service';
import { parseAssistantIntent } from './assistant-intent';

const child = {
  id: 'child-1',
  displayName: 'ليان أحمد',
  dateOfBirth: new Date('2018-01-01'),
  readingLevel: 2,
  interests: ['الحيوانات', 'الفضاء'],
  favoriteSubjects: ['العلوم'],
};

const candidates: AssistantCandidates = {
  stories: [{ id: 'story-1', title: 'الأسد والفأر', category: 'حيوانات', coverEmoji: '🦁' }],
  books: [{ id: 'book-1', title: 'عالم الحيوانات', category: 'علوم', coverEmoji: '📘' }],
  quizzes: [{ id: 'quiz-1', title: 'اختبار الحيوانات', topic: 'حيوانات' }],
  games: [
    { key: 'math-challenge', titleAr: 'تحدي الرياضيات', titleEn: 'Math challenge' },
    { key: 'memory-match', titleAr: 'لعبة الذاكرة', titleEn: 'Memory game' },
  ],
  completedStories: 3,
  lastQuizScore: 80,
  weakSkillAr: 'الجمع',
  weakSkillEn: 'addition',
  promptText: 'stories: الأسد والفأر',
};

function build() {
  const prisma = { childProfile: { update: jest.fn().mockResolvedValue({}) }, aIMessage: { findMany: jest.fn().mockResolvedValue([]) } };
  const children = { assertChildAccess: jest.fn().mockResolvedValue({ ...child }) };
  const tools = { assistantCandidates: jest.fn().mockResolvedValue(candidates) };
  const svc = new AssistantService(prisma as any, children as any, tools as any);
  return { svc, prisma, children, tools };
}

describe('AssistantService (separated assistant brain)', () => {
  it('builds an age-banded, dialect-aware system prompt with intent guidance', () => {
    const { svc } = build();
    const parsed = { ...parseAssistantIntent('احكيلي قصة باللهجة المصرية'), dialect: true };
    const prompt = svc.systemPromptFor(child as any, 'ar', parsed as any);
    expect(prompt).toContain('8 years old');
    expect(prompt).toContain('Age 8-10');
    expect(prompt).toContain('spoken dialect');
    expect(prompt).toContain('tiny original story');
    expect(prompt).toContain('Never ask for personal information');
    const en = svc.systemPromptFor(child as any, 'en');
    expect(en).toContain('English');
  });

  it('grounds actions in the real catalog and caps them at four', () => {
    const { svc } = build();
    const story = svc.buildActions(child as any, parseAssistantIntent('احكيلي قصة'), candidates, 'ar');
    expect(story.some((a) => a.type === 'OPEN_STORY' && a.storyId === 'story-1')).toBe(true);
    expect(story.some((a) => a.type === 'GENERATE_STORY')).toBe(true);

    const quiz = svc.buildActions(child as any, parseAssistantIntent('اختبرني'), candidates, 'ar');
    expect(quiz.some((a) => a.type === 'OPEN_QUIZ' && a.quizId === 'quiz-1')).toBe(true);

    const game = svc.buildActions(child as any, parseAssistantIntent('العب معايا'), candidates, 'ar');
    expect(game.some((a) => a.type === 'PLAY_GAME' && a.gameKey)).toBe(true);
    expect(story.length).toBeLessThanOrEqual(4);
  });

  it('returns localized next-step suggestions per intent', () => {
    const { svc } = build();
    const ar = svc.buildSuggestions(child as any, parseAssistantIntent('أنا زهقان'), 'ar');
    expect(ar).toContain('احكيلي قصة مفرحة');
    const en = svc.buildSuggestions(child as any, parseAssistantIntent('I am bored'), 'en');
    expect(en).toContain('Tell me a happy story');
    const fallback = svc.buildSuggestions(child as any, parseAssistantIntent('مرحبا'), 'ar');
    expect(fallback[0]).toContain('الحيوانات');
  });

  it('solves math locally with steps and no provider call', () => {
    const { svc } = build();
    const parsed = parseAssistantIntent('كام ٧ × ٦؟');
    expect(parsed.intent).toBe('math_solve');
    const reply = svc.localReply(child as any, parsed, 'ar', 'كام ٧ × ٦؟', []);
    expect(reply).toContain('42');
  });

  it('gives one practice problem with a hint (never the answer)', () => {
    const { svc } = build();
    const reply = svc.localReply(child as any, parseAssistantIntent('اسألني سؤال في الحساب'), 'ar', 'اسألني سؤال في الحساب', []);
    expect(reply).toContain('تلميح');
    expect(reply).toContain('ما ناتج');
  });

  it('checks the child answer against the last practice problem', () => {
    const { svc } = build();
    const history = [{ role: 'assistant', content: 'يلا نتمرن! ما ناتج 5 + 5؟ 💡 تلميح: عد على أصابعك.' }];
    const right = svc.localReply(child as any, parseAssistantIntent('10'), 'ar', '10', history);
    expect(right).toContain('إجابة صحيحة');
    const wrong = svc.localReply(child as any, parseAssistantIntent('3'), 'ar', '3', history);
    expect(wrong).toContain('جرّب مرة تانية');
    expect(parseAssistantIntent('10').intent).toBe('general');
  });

  it('replies locally for feelings, jokes, greetings, and known words', () => {
    const { svc } = build();
    expect(svc.localReply(child as any, parseAssistantIntent('أنا زهقان'), 'ar', 'أنا زهقان', [])).toContain('زهق');
    expect(svc.localReply(child as any, parseAssistantIntent('أنا حزين'), 'ar', 'أنا حزين', [])).toBeTruthy();
    expect(svc.localReply(child as any, parseAssistantIntent('احكيلي نكتة'), 'ar', 'احكيلي نكتة', [])).toBeTruthy();
    const greet = svc.localReply(child as any, parseAssistantIntent('مرحبا يا بوبي'), 'ar', 'مرحبا يا بوبي', []);
    expect(greet).toContain('ليان');
    expect(greet).toContain('الحيوانات');
  });

  it('falls through to the provider for open-ended messages', () => {
    const { svc } = build();
    expect(svc.localReply(child as any, parseAssistantIntent('ليه السماء زرقاء؟'), 'ar', 'ليه السماء زرقاء؟', [])).toBeNull();
    expect(svc.localReply(child as any, parseAssistantIntent('كلمة غير معروفة'), 'ar', 'كلمة غير معروفة', [])).toBeNull();
  });

  it('persists new likes once, dedupes, and removes disliked interests', async () => {
    const { svc, prisma } = build();
    const c: any = { ...child, interests: ['الحيوانات'] };
    const first = await svc.applyMemories(c, 'أنا بحب الروبوتات');
    expect(first.likes).toEqual(['الروبوتات']);
    expect(c.interests).toContain('الروبوتات');
    expect(prisma.childProfile.update).toHaveBeenCalledTimes(1);

    const again = await svc.applyMemories(c, 'أنا بحب الروبوتات');
    expect(again.likes).toEqual([]);
    expect(prisma.childProfile.update).toHaveBeenCalledTimes(1);

    const removed = await svc.applyMemories(c, 'مبحبش الحيوانات');
    expect(removed.dislikes).toEqual(['الحيوانات']);
    expect(c.interests).not.toContain('الحيوانات');
  });

  it('exposes child-scoped context and personalized starters', async () => {
    const { svc, children } = build();
    const ctx = await svc.contextFor({ sub: 'u1' } as any, 'child-1', 'ar');
    expect(ctx.age).toBe(8);
    expect(ctx.interests).toEqual(child.interests);
    expect(ctx.completedStories).toBe(3);
    expect(ctx.lastQuizScore).toBe(80);
    expect(ctx.weakSkill).toBe('الجمع');

    const starters = await svc.startersFor({ sub: 'u1' } as any, 'child-1', 'ar');
    expect(starters.suggestions[0]).toBe('علمني الجمع');
    expect(starters.suggestions.length).toBeLessThanOrEqual(5);
    expect(children.assertChildAccess).toHaveBeenCalledWith({ sub: 'u1' }, 'child-1');
  });

  it('reads recent assistant turns for practice continuity', async () => {
    const { svc, prisma } = build();
    prisma.aIMessage.findMany.mockResolvedValueOnce([{ content: 'ما ناتج 2 + 3؟' }] as any);
    const history = await svc.recentChildHistory('child-1');
    expect(history).toEqual([{ role: 'assistant', content: 'ما ناتج 2 + 3؟' }]);
  });
});
