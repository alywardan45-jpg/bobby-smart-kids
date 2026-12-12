import { MockAiProvider } from './ai.provider';

describe('MockAiProvider (explicit dev provider)', () => {
  const provider = new MockAiProvider();

  it('is always flagged as mock', () => {
    expect(provider.isMock).toBe(true);
  });

  it('returns schema-valid quiz JSON', async () => {
    const res = await provider.chat(
      [{ role: 'system', content: 'quiz for a child' }, { role: 'user', content: 'generate a quiz' }],
      { json: true },
    );
    const parsed = JSON.parse(res.content);
    expect(Array.isArray(parsed.questions)).toBe(true);
    for (const q of parsed.questions) {
      expect(typeof q.text).toBe('string');
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
    }
  });

  it('mock understands a dialect story request with a topic', async () => {
    const res = await provider.chat(
      [{ role: 'system', content: 'story' }, { role: 'user', content: 'احكيلي قصة عن الديناصورات' }],
      { json: true },
    );
    const parsed = JSON.parse(res.content);
    expect(parsed.title).toContain('ديناصور');
    expect(parsed.parts.join(' ')).toContain('ديناصور');
  });

  it('mock solves a typed math expression instead of guessing', async () => {
    const res = await provider.chat(
      [{ role: 'system', content: 'math' }, { role: 'user', content: 'ما ناتج ٧ في ٦؟' }],
    );
    expect(res.content).toContain('42');
  });

  it('mock explains a known kids word', async () => {
    const res = await provider.chat(
      [{ role: 'system', content: 'explain' }, { role: 'user', content: 'معنى كلمة بركان؟' }],
    );
    expect(res.content).toContain('حمم');
  });

  it('returns schema-valid story JSON', async () => {
    const res = await provider.chat(
      [{ role: 'system', content: 'story' }, { role: 'user', content: 'write a story' }],
      { json: true },
    );
    const parsed = JSON.parse(res.content);
    expect(typeof parsed.title).toBe('string');
    expect(Array.isArray(parsed.parts)).toBe(true);
    expect(parsed.parts.length).toBeGreaterThan(0);
  });
});
