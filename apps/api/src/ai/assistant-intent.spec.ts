import {
  extractMemories, lookupKidWord, parseAssistantIntent, parseMathExpression, practiceProblem,
} from './assistant-intent';

describe('Bobby assistant intent parser (Arabic dialect + English)', () => {
  it('understands dialect story requests with a topic', () => {
    const p = parseAssistantIntent('احكيلي قصة عن الديناصورات');
    expect(p.intent).toBe('story');
    expect(p.topic).toBe('الديناصورات');
    expect(p.dialect).toBe(true);
  });

  it('routes game requests to the right game key', () => {
    expect(parseAssistantIntent('يلا نلعب لعبة الذاكرة').gameKey).toBe('memory-match');
    expect(parseAssistantIntent('العبني لعبة الحروف').gameKey).toBe('alphabet-game');
    expect(parseAssistantIntent('عايز ألعب').intent).toBe('game');
    expect(parseAssistantIntent('play a math challenge with me').intent).toBe('game');
  });

  it('detects feelings and emotions in dialect', () => {
    expect(parseAssistantIntent('أنا زهقان').intent).toBe('feeling');
    expect(parseAssistantIntent('أنا زهقان').emotion).toBe('bored');
    expect(parseAssistantIntent('أنا خايف النهاردة').emotion).toBe('scared');
    expect(parseAssistantIntent("I'm sad today").emotion).toBe('sad');
  });

  it('parses math expressions in digits, Arabic-Indic numerals and words', () => {
    expect(parseMathExpression('ما ناتج 3 + 5؟')?.result).toBe(8);
    expect(parseMathExpression('ما ناتج ٧ في ٦')?.result).toBe(42);
    expect(parseMathExpression('12 divided by 3')?.result).toBe(4);
    expect(parseMathExpression('خمسه زائد ثلاثه')?.result).toBe(8);
    expect(parseAssistantIntent('ما ناتج 3+5؟').intent).toBe('math_solve');
    expect(parseAssistantIntent('علمني الرياضيات').intent).toBe('math_practice');
  });

  it('extracts word-meaning and quiz intents', () => {
    const w = parseAssistantIntent('معنى كلمة بركان؟');
    expect(w.intent).toBe('word_meaning');
    expect(w.word).toBe('بركان');
    expect(lookupKidWord('بركان')?.ar).toContain('حمم');
    expect(parseAssistantIntent('اختبرني في الحيوانات').intent).toBe('quiz');
    expect(parseAssistantIntent('احكيلي نكتة').intent).toBe('joke');
  });

  it('routes math question requests to practice, not generic quiz', () => {
    expect(parseAssistantIntent('اسألني سؤال في الحساب').intent).toBe('math_practice');
    expect(parseAssistantIntent('اختبرني في الرياضيات').intent).toBe('math_practice');
    expect(parseAssistantIntent('اديني مسألة في الجمع').intent).toBe('math_practice');
    expect(parseAssistantIntent('اسألني سؤال').intent).toBe('quiz');
    expect(parseAssistantIntent('اختبرني').intent).toBe('quiz');
  });

  it('practice problems stay age-banded and never negative', () => {    for (let i = 0; i < 50; i++) {
      const p = practiceProblem(6);
      expect(p.result).toBeGreaterThanOrEqual(0);
      const expected = p.op === '+' ? p.a + p.b : p.a - p.b;
      expect(p.result).toBe(expected);
    }
  });

  it('extracts durable likes and dislikes, never PII-like strings', () => {
    expect(extractMemories('أنا بحب الديناصورات والفضاء').likes).toEqual(expect.arrayContaining(['الديناصورات', 'الفضاء']));
    expect(extractMemories('مبحبش الرياضيات').dislikes).toContain('الرياضيات');
    expect(extractMemories('I love space').likes).toContain('space');
    expect(extractMemories('رقم هاتفي 01234567890').likes).toHaveLength(0);
    expect(extractMemories('مرحبا يا بوبي، أحب قصص الحيوانات').likes).toEqual(expect.arrayContaining(['القصص', 'الحيوانات']));
  });
});
