import 'fake-indexeddb/auto';
import { describe, expect, it, vi } from 'vitest';
import { GeminiLiveClient, type VoiceStatus, type WsLike } from '../../src/integrations/gemini-live/client';

describe('GeminiLiveClient Mock Transport', () => {
  it('sends minimized context without PII and handles interruption and disconnect', async () => {
    const sentPayloads: string[] = [];
    const statuses: VoiceStatus[] = [];
    const transcripts: { role: string; text: string }[] = [];

    let mockWs!: WsLike;
    const factory = (url: string): WsLike => {
      expect(url).toContain('BidiGenerateContentConstrained?access_token=auth_tokens%2Fmock-123');
      mockWs = {
        readyState: 1,
        send: (d) => sentPayloads.push(d),
        close: () => {
          mockWs.readyState = 3;
          mockWs.onclose?.();
        },
        onopen: null,
        onmessage: null,
        onerror: null,
        onclose: null,
      };
      return mockWs;
    };

    Object.defineProperty(globalThis.navigator, 'onLine', { value: true, configurable: true });

    const client = new GeminiLiveClient(
      {
        onStatus: (s) => statuses.push(s),
        onTranscript: (r, t) => transcripts.push({ role: r, text: t }),
        onError: vi.fn(),
      },
      factory,
    );

    await client.connect(
      {
        ephemeralToken: 'auth_tokens/mock-123',
        model: 'gemini-3.8-live',
        lang: 'ar',
        ageGroup: '7-9',
        readingLevel: 'intermediate',
        maxSessionMinutes: 5,
        childId: 'child-default',
      },
      true,
    );

    mockWs.onopen?.();
    expect(statuses).toContain('listening');
    expect(sentPayloads.length).toBe(1);
    const setup = JSON.parse(sentPayloads[0]);
    expect(setup.setup.model).toBe('models/gemini-3.8-live');
    expect(setup.setup.systemInstruction.parts[0].text).toContain('AgeGroup=7-9');
    expect(setup.setup.systemInstruction.parts[0].text).not.toContain('آدم');

    mockWs.onmessage?.({
      data: JSON.stringify({ serverContent: { outputTranscription: { text: 'أهلاً بك!' } } }),
    });
    expect(transcripts[0]?.text).toBe('أهلاً بك!');

    mockWs.onmessage?.({ data: JSON.stringify({ serverContent: { interrupted: true } }) });
    expect(statuses).toContain('interrupted');

    client.disconnect();
    expect(statuses[statuses.length - 1]).toBe('disconnected');
  });
});
