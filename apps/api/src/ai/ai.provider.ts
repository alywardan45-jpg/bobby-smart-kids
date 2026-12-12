import { parseAssistantIntent, lookupKidWord, kidJoke } from './assistant-intent';

export interface AiMessage { role: 'system' | 'user' | 'assistant'; content: string }
export interface AiResult { content: string; tokensIn: number; tokensOut: number }

export interface AiProvider {
  readonly name: string;
  readonly model: string;
  readonly isMock: boolean;
  chat(messages: AiMessage[], opts?: { json?: boolean; maxTokens?: number }): Promise<AiResult>;
  streamChat?(messages: AiMessage[], opts?: { maxTokens?: number }): AsyncGenerator<string>;
}

async function* yieldWords(text: string): AsyncGenerator<string> {
  for (const word of text.split(/(\s+)/)) {
    if (word) yield word;
  }
}

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

/**
 * Clearly-labelled development provider. Used ONLY when AI_PROVIDER=mock or no
 * OPENAI_API_KEY is configured. Every response carries isMock=true through the
 * service layer, is stored flagged in the DB, and is surfaced to the UI.
 */
export class MockAiProvider implements AiProvider {
  readonly name = 'mock-dev';
  readonly model = 'mock-dev-v1';
  readonly isMock = true;

  async *streamChat(messages: AiMessage[]): AsyncGenerator<string> {
    const full = await this.chat(messages);
    yield* yieldWords(full.content);
  }

  async chat(messages: AiMessage[], opts?: { json?: boolean }): Promise<AiResult> {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
    const system = messages.find((m) => m.role === 'system')?.content ?? '';
    const english = /[A-Za-z]{4,}/.test(lastUser) && !/[؀-ۿ]/.test(lastUser);
    const parsed = parseAssistantIntent(lastUser);
    let content: string;

    if (opts?.json) {
      content = this.mockJson(lastUser, system, english, parsed.topic);
    } else if (parsed.intent === 'math_solve' && parsed.math) {
      const { a, op, b, result } = parsed.math;
      content = english
        ? `Let's work it out together! ${a} ${op} ${b} = ${result}. You did the thinking — great job!`
        : `يلا نحسبها معًا خطوة بخطوة: ${a} ${op} ${b} = ${result}. أحسنت يا بطل! 🎉`;
    } else if (parsed.intent === 'joke') {
      content = kidJoke(!english);
    } else if (parsed.word && lookupKidWord(parsed.word)) {
      const def = lookupKidWord(parsed.word)!;
      content = english ? def.en : def.ar;
    } else if (parsed.intent === 'feeling') {
      content = english
        ? 'I hear you, and it is okay to feel that way. I am here with you. Shall we read a short story together or play a calm game?'
        : 'أنا سامعك، ومن الطبيعي نشعر كده أحيانًا. أنا معاك يا بطل 💛 تحب نقرأ قصة قصيرة معًا ولا نلعب لعبة هادية؟';
    } else if (/اختار|اسألني|اسالني|اختبرني|quiz/i.test(lastUser)) {
      const topic = parsed.topic ?? (english ? 'animals' : 'الحيوانات');
      const a = 2 + Math.floor(Math.random() * 6);
      content = english
        ? `Quiz time! Here is your question about ${topic}: a little owl flies at night. What sound does it make — hoot, meow, or bark?`
        : `وقت الاختبار! سؤالك عن ${topic}: بومة صغيرة تطير في الليل، ما الصوت الذي تصدره — «هوهو» أم «مياو» أم «هاو»؟`;
      void a;
    } else if (/(قصة|story|حكاية)/i.test(lastUser)) {
      const t = parsed.topic;
      content = english
        ? `Of course! Here is a tiny story${t ? ` about ${t}` : ''}: A little hero loved reading. One night ${t ? `it dreamed about ${t}` : 'he found a lost star'} shining under his tree. He read it a story so it would not feel alone. Moral: kindness makes everyone feel at home.`
        : `حاضر يا بطل! إليك قصة قصيرة${t ? ` عن ${t}` : ''}: كان بطل صغير يحب القراءة، وفي ليلة مظلمة ${t ? `حلم بـ${t} جميل` : 'وجد نجمة صغيرة ضائعة تحت شجرته'}. قرأت لها البومة حكاية جميلة حتى لا تشعر بالوحدة. العبرة: اللطف يجعل الجميع يشعرون بالأمان.`;
    } else if (/(كتاب|book)/i.test(lastUser)) {
      const t = parsed.topic;
      content = english
        ? `Great question! ${t ? `For ${t}, I would pick a colorful book from Bobby's library.` : 'Tell me what you love — animals, space, or numbers — and I will suggest a book from Bobby’s library for you.'}`
        : `سؤال رائع! ${t ? `للموضوع «${t}» سأرشح لك كتابًا ملونًا من مكتبة بوبي يناسب عمرك.` : 'أخبرني عمرك وما الذي تحبه — الحيوانات أم الفضاء أم الرياضيات — وسأرشح لك كتابًا من مكتبة بوبي يناسبك.'}`;
    } else if (/(سلام|مرحبا|أهلا|hello|hi\b)/i.test(lastUser)) {
      content = english ? 'Hello, hero! I am Bobby the owl. What shall we learn today — a story, a question, or a game?' : 'أهلًا بك يا بطل! أنا بوبي البومة. ماذا نتعلم اليوم — قصة أم سؤال أم لعبة؟';
    } else if (/(رياضيات|math|حساب)/i.test(lastUser)) {
      const a = 3 + Math.floor(Math.random() * 5);
      const b = 2 + Math.floor(Math.random() * 5);
      content = english
        ? `Let’s think together: what is ${a} + ${b}? Try counting on your fingers, step by step.`
        : `لنفكّر معًا: ما ناتج ${a} + ${b}؟ جرّب أن تعدّ على أصابعك خطوة بخطوة.`;
    } else {
      content = english
        ? 'Great question! Let me explain simply: things become easier when we break them into small steps. Can you tell me more about what you mean, so I can give you a helpful example?'
        : 'سؤال جميل! دعني أبسّطه لك: الأشياء تصبح أسهل عندما نقسّمها إلى خطوات صغيرة. هل يمكنك أن تخبرني أكثر عمّا تقصده لأعطيك مثالًا مفيدًا؟';
    }
    const all = messages.map((m) => m.content).join('\n');
    return { content, tokensIn: estimateTokens(all), tokensOut: estimateTokens(content) };
  }

  private mockJson(userText: string, system: string, english: boolean, topic?: string): string {
    const lower = `${system} ${userText}`.toLowerCase();
    if (/(quiz|اختبار|أسئلة|questions)/.test(lower)) {
      const a = 2 + Math.floor(Math.random() * 6);
      const b = 2 + Math.floor(Math.random() * 6);
      const t = topic ?? (english ? 'animals' : 'الحيوانات');
      const payload = english
        ? { questions: [
            { text: `What is ${a} + ${b}?`, options: [String(a + b - 1), String(a + b), String(a + b + 1)], correctIndex: 1, explanation: `${a} plus ${b} equals ${a + b}.` },
            { text: `Which statement about ${t} is true?`, options: ['Owl hoots at night', 'Fish fly in the sky', 'Horses swim in the sea'], correctIndex: 0, explanation: 'The owl hoots at night.' },
          ] }
        : { questions: [
            { text: `ما ناتج ${a} + ${b}؟`, options: [String(a + b - 1), String(a + b), String(a + b + 1)], correctIndex: 1, explanation: `${a} زائد ${b} يساوي ${a + b}.` },
            { text: `أي عبارة صحيحة عن ${t}؟`, options: ['البومة تصدر صوت الهوهو في الليل', 'السمكة تطير في السماء', 'الحصان يسبح في البحر'], correctIndex: 0, explanation: 'البومة تصدر صوت الهوهو في الليل.' },
          ] };
      return JSON.stringify(payload);
    }
    // Story generation shape — honors the child's requested topic when present.
    const t = topic ?? (english ? 'a lost star' : 'نجمة ضائعة');
    const payload = english
      ? { title: `Bobby and ${t}`, moral: 'Kindness helps everyone feel safe.', parts: [
          `Bobby the owl dreamed about ${t} under his tree.`,
          `He read about ${t} in his favorite book until the dream felt warm and safe.`,
          `Bobby smiled and said: thank you, ${t}!`,
        ] }
      : { title: `بوبي و${t}`, moral: 'اللطف يجعل الجميع يشعرون بالأمان.', parts: [
          `حلمت البومة بوبي بـ${t} تحت شجرتها.`,
          `قرأت بوبي عن ${t} في كتابها المفضل حتى صار الحلم دافئًا وآمنًا.`,
          `ابتسمت بوبي وقالت: شكرًا يا ${t}!`,
        ] };
    return JSON.stringify(payload);
  }
}

export class OpenAiCompatibleProvider implements AiProvider {
  readonly name = 'openai-compatible';
  readonly isMock = false;
  readonly model: string;
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly maxTokens: number;
  private readonly timeoutMs: number;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY ?? '';
    this.baseUrl = (process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '');
    this.model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';
    this.maxTokens = Number(process.env.AI_MAX_TOKENS ?? 500);
    this.timeoutMs = Number(process.env.AI_TIMEOUT_MS ?? 20000);
  }

  async *streamChat(messages: AiMessage[], opts?: { maxTokens?: number }): AsyncGenerator<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({ model: this.model, messages, max_tokens: opts?.maxTokens ?? this.maxTokens, temperature: 0.7, stream: true }),
      });
      if (!res.ok || !res.body) throw new Error(`AI provider responded ${res.status}`);
      const reader = (res.body as any).getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') return;
          try {
            const json = JSON.parse(payload);
            const delta: string = json?.choices?.[0]?.delta?.content ?? '';
            if (delta) yield delta;
          } catch { /* partial JSON chunks are skipped */ }
        }
      }
    } finally {
      clearTimeout(timer);
    }
  }

  async chat(messages: AiMessage[], opts?: { json?: boolean; maxTokens?: number }): Promise<AiResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({
          model: this.model,
          messages,
          max_tokens: opts?.maxTokens ?? this.maxTokens,
          temperature: 0.7,
          ...(opts?.json ? { response_format: { type: 'json_object' } } : {}),
        }),
      });
      if (!res.ok) {
        // Read and discard the body server-side: never interpolate upstream
        // error payloads into exceptions that could reach child-facing clients.
        await res.text().catch(() => '');
        throw new Error(`AI provider responded ${res.status}`);
      }
      const data: any = await res.json();
      const content: string = data?.choices?.[0]?.message?.content ?? '';
      if (!content.trim()) throw new Error('AI provider returned empty content');
      return {
        content,
        tokensIn: data?.usage?.prompt_tokens ?? estimateTokens(messages.map((m) => m.content).join(' ')),
        tokensOut: data?.usage?.completion_tokens ?? estimateTokens(content),
      };
    } finally {
      clearTimeout(timer);
    }
  }
}


/**
 * Google Gemini (AI Studio) provider — OpenAI-compatible *shape* is NOT used;
 * this talks the native Gemini `:generateContent` / `:streamGenerateContent`
 * REST API with the key sent ONLY as the `x-goog-api-key` header (server-side).
 * System instructions are passed via `systemInstruction` (Gemini-native),
 * contents keep user/model roles, and JSON mode maps to `responseMimeType`.
 */
export class GeminiProvider implements AiProvider {
  readonly name = 'gemini';
  readonly isMock = false;
  readonly model: string;
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly maxTokens: number;
  private readonly timeoutMs: number;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY ?? '';
    this.baseUrl = (process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta').replace(/\/$/, '');
    this.model = (process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite').replace(/^models\//, '');
    this.maxTokens = Number(process.env.AI_MAX_TOKENS ?? 500);
    this.timeoutMs = Number(process.env.AI_TIMEOUT_MS ?? 20000);
  }

  private toContents(messages: AiMessage[]) {
    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
    let systemText = '';
    for (const m of messages) {
      if (m.role === 'system') { systemText += (systemText ? '\n' : '') + m.content; continue; }
      contents.push({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] });
    }
    if (contents.length === 0) contents.push({ role: 'user', parts: [{ text: 'مرحبا' }] });
    return { systemText, contents };
  }

  private extractText(data: any): string {
    const parts = data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return '';
    return parts.map((part: any) => (typeof part?.text === 'string' ? part.text : '')).join('');
  }

  async chat(messages: AiMessage[], opts?: { json?: boolean; maxTokens?: number }): Promise<AiResult> {
    const { systemText, contents } = this.toContents(messages);
    const payload = {
      ...(systemText ? { systemInstruction: { parts: [{ text: systemText }] } } : {}),
      contents,
      generationConfig: {
        maxOutputTokens: opts?.maxTokens ?? this.maxTokens,
        temperature: 0.7,
        ...(opts?.json ? { responseMimeType: 'application/json' } : {}),
      },
    };
    let lastStatus = 0;
    // Bounded retry: Gemini sometimes returns transient 503/429 under load.
    // Exactly one retry after a short backoff; never a retry loop (cost safety).
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const res = await fetch(`${this.baseUrl}/models/${this.model}:generateContent`, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          lastStatus = res.status;
          await res.text().catch(() => '');
          if ((res.status === 503 || res.status === 429) && attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 1200));
            continue;
          }
          throw new Error(`Gemini provider responded ${res.status}`);
        }
        const data: any = await res.json();
        const content = this.extractText(data).trim();
        if (!content) throw new Error('Gemini provider returned empty content');
        return {
          content,
          tokensIn: data?.usageMetadata?.promptTokenCount ?? estimateTokens(messages.map((m) => m.content).join(' ')),
          tokensOut: data?.usageMetadata?.candidatesTokenCount ?? estimateTokens(content),
        };
      } finally {
        clearTimeout(timer);
      }
    }
    throw new Error(`Gemini provider responded ${lastStatus}`);
  }

  async *streamChat(messages: AiMessage[], opts?: { maxTokens?: number }): AsyncGenerator<string> {
    const { systemText, contents } = this.toContents(messages);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const url = `${this.baseUrl}/models/${this.model}:streamGenerateContent?alt=sse`;
      const res = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
        body: JSON.stringify({
          ...(systemText ? { systemInstruction: { parts: [{ text: systemText }] } } : {}),
          contents,
          generationConfig: { maxOutputTokens: opts?.maxTokens ?? this.maxTokens, temperature: 0.7 },
        }),
      });
      if (!res.ok || !res.body) throw new Error(`Gemini provider responded ${res.status}`);
      const reader = (res.body as any).getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      const handleLine = (line: string): string | null => {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) return null;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === '[DONE]') return null;
        try { return this.extractText(JSON.parse(payload)) || null; } catch { return null; }
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const delta = handleLine(line);
          if (delta) yield delta;
        }
      }
      if (buffer.trim()) {
        const delta = handleLine(buffer);
        if (delta) yield delta;
      }
    } finally {
      clearTimeout(timer);
    }
  }
}

export function createAiProvider(): AiProvider {
  const configured = (process.env.AI_PROVIDER ?? 'mock').toLowerCase();
  if (configured === 'gemini') {
    if (process.env.GEMINI_API_KEY) return new GeminiProvider();
    // eslint-disable-next-line no-console
    console.warn('[ai] AI_PROVIDER=gemini but GEMINI_API_KEY is missing — falling back to labelled mock-dev provider.');
    return new MockAiProvider();
  }
  if (configured === 'openai' && process.env.OPENAI_API_KEY) {
    return new OpenAiCompatibleProvider();
  }
  if (configured === 'openai' && !process.env.OPENAI_API_KEY) {
    // eslint-disable-next-line no-console
    console.warn('[ai] AI_PROVIDER=openai but OPENAI_API_KEY is missing — falling back to labelled mock-dev provider.');
  }
  return new MockAiProvider();
}
