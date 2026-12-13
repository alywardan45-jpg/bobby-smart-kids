import { db } from '../../database/db';
import { checkChildSafetyText, getCrisisSupportMessage } from './safety';

export const DEFAULT_TOKEN_BROKER_URL =
  typeof window !== 'undefined' && window.location.protocol.startsWith('http')
    ? window.location.origin
    : 'http://127.0.0.1:4001';

export type VoiceStatus =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'interrupted'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

export interface GeminiLiveCallbacks {
  onStatus: (status: VoiceStatus) => void;
  onTranscript: (role: 'user' | 'bobby', text: string) => void;
  onError: (message: string) => void;
  onRemainingSeconds?: (seconds: number) => void;
  onUsage?: (tokens: number) => void;
}

export interface GeminiLiveConfig {
  ephemeralToken?: string;
  apiKey?: string;
  model: string;
  lang: 'ar' | 'en';
  /** Prebuilt HD voice name (e.g. Aoede, Kore, Puck, Zephyr). */
  voiceName?: string;
  /** BCP-47 locale for voice conditioning (e.g. ar-EG, en-US). Without it,
   * prebuilt voices default to en-US conditioning — Arabic sounds muffled/raspy. */
  languageCode?: string;
  ageGroup: string;
  readingLevel?: string;
  currentStoryTitle?: string;
  maxSessionMinutes: number;
  functionCallingEnabled?: boolean;
  helplineNumber?: string;
  childId: string;
}

export interface WsLike {
  readyState: number;
  send: (data: string) => void;
  close: () => void;
  onopen: ((ev?: unknown) => void) | null;
  onmessage: ((ev: { data: unknown }) => void) | null;
  onerror: ((ev?: unknown) => void) | null;
  onclose: ((ev?: { code?: number; reason?: string }) => void) | null;
}

export type WebSocketFactory = (url: string) => WsLike;

export function buildMinimizedSystemPrompt(config: Pick<GeminiLiveConfig, 'lang' | 'ageGroup' | 'readingLevel' | 'currentStoryTitle'>): string {
  const base =
    config.lang === 'ar'
      ? `أنت بوبي البومة، صديق ومعلم ذكي للأطفال. تحدث بلطف وبساطة وباختصار، وشجع الطفل على القراءة. لا تطلب أي معلومات شخصية ولا تقدم نصائح طبية أو نفسية.`
      : `You are Bobby the Owl, a kind, concise educational companion for children. Encourage reading. Never ask for personal information or provide medical/psychological diagnoses.`;

  const ctxParts = [`AgeGroup=${config.ageGroup}`];
  if (config.readingLevel) ctxParts.push(`ReadingLevel=${config.readingLevel}`);
  if (config.currentStoryTitle) ctxParts.push(`CurrentStory=${config.currentStoryTitle}`);
  return `${base}\nContext: ${ctxParts.join(', ')}`;
}

export async function executeReadOnlyTool(name: string, args: Record<string, unknown>, childId: string): Promise<unknown> {
  if (name === 'searchLocalStories') {
    const q = String(args.query ?? '').toLowerCase();
    const stories = await db.stories.toArray();
    return stories
      .filter((s) => !s.archived && (!q || s.titleAr.toLowerCase().includes(q) || s.titleEn.toLowerCase().includes(q)))
      .slice(0, 3)
      .map((s) => ({ id: s.id, titleAr: s.titleAr, titleEn: s.titleEn, ageGroup: s.ageGroup }));
  }
  if (name === 'recommendLocalBooks') {
    const books = await db.books.toArray();
    return books.slice(0, 3).map((b) => ({ id: b.id, titleAr: b.titleAr, titleEn: b.titleEn, ageGroup: b.ageGroup }));
  }
  if (name === 'getLearningProgress') {
    const child = await db.children.get(childId);
    return child ? { level: child.level, points: child.points, streakDays: child.streakDays } : null;
  }
  return { error: 'Tool not allowed' };
}

export async function fetchEphemeralToken(brokerUrl: string): Promise<{ token: string; model?: string }> {
  const res = await fetch(`${brokerUrl.replace(/\/$/, '')}/api/gemini-ephemeral-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`تعذر الحصول على رمز مؤقت من الخادم (${res.status})`);
  }
  const data = (await res.json()) as { token?: string; model?: string };
  if (!data.token) throw new Error('استجابة غير صالحة من وسيط الرموز');
  return { token: data.token, model: data.model };
}

export class GeminiLiveClient {
  private ws: WsLike | null = null;
  private mediaStream: MediaStream | null = null;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private nextPlayTime = 0;
  private activeSources: AudioBufferSourceNode[] = [];
  private callbacks: GeminiLiveCallbacks;
  private wsFactory: WebSocketFactory;
  private reconnectAttempts = 0;
  private readonly maxReconnects = 3;
  private manualClose = false;
  private sessionTimer: ReturnType<typeof setInterval> | null = null;
  private lastConfig: GeminiLiveConfig | null = null;
  private muted = false;

  constructor(callbacks: GeminiLiveCallbacks, wsFactory?: WebSocketFactory) {
    this.callbacks = callbacks;
    this.wsFactory = wsFactory ?? ((url: string) => new WebSocket(url) as unknown as WsLike);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  async connect(config: GeminiLiveConfig, skipMic = false): Promise<void> {
    this.manualClose = false;
    this.lastConfig = config;

    if (!config.ephemeralToken && !config.apiKey?.trim()) {
      this.callbacks.onError('تعذر الاتصال بخادم بوبي الآمن. اطلب من ولي الأمر تشغيل الخادم أو إضافة المفتاح من لوحة ولي الأمر.');
      this.callbacks.onStatus('error');
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.callbacks.onError('المساعد الصوتي يتطلب اتصالاً بالإنترنت');
      this.callbacks.onStatus('error');
      return;
    }

    this.callbacks.onStatus(this.reconnectAttempts > 0 ? 'reconnecting' : 'connecting');

    if (!skipMic && typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, sampleRate: 16000, echoCancellation: true, noiseSuppression: true },
        });
      } catch {
        this.callbacks.onError('تعذر الوصول إلى الميكروفون. تأكد من منح الإذن.');
        this.callbacks.onStatus('error');
        return;
      }
    }

    const modelPath = config.model.startsWith('models/') ? config.model : `models/${config.model}`;
    const url = config.ephemeralToken
      ? `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(config.ephemeralToken)}`
      : `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(config.apiKey!.trim())}`;

    this.ws = this.wsFactory(url);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      const tools = config.functionCallingEnabled
        ? [
            {
              functionDeclarations: [
                { name: 'searchLocalStories', description: 'Search local stories by title', parameters: { type: 'OBJECT', properties: { query: { type: 'STRING' } } } },
                { name: 'recommendLocalBooks', description: 'Recommend local books', parameters: { type: 'OBJECT', properties: {} } },
                { name: 'getLearningProgress', description: 'Get child level and points', parameters: { type: 'OBJECT', properties: {} } },
              ],
            },
          ]
        : undefined;

      const setupPayload = {
        setup: {
          model: modelPath,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: config.voiceName || 'Aoede' } },
              // Explicit locale conditioning — without it voices speak Arabic with en-US
              // mouth shape, which reads as hoarse/muffled to the listener.
              ...(config.languageCode ? { languageCode: config.languageCode } : {}),
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: { parts: [{ text: buildMinimizedSystemPrompt(config) }] },
          ...(tools ? { tools } : {}),
        },
      };
      this.ws?.send(JSON.stringify(setupPayload));
      if (!skipMic) this.startMicStreaming();
      this.startSessionLimitTimer(config.maxSessionMinutes);
      this.callbacks.onStatus('listening');
    };

    this.ws.onmessage = async (event) => {
      try {
        const raw = typeof event.data === 'string' ? event.data : await (event.data as Blob).text();
        const msg = JSON.parse(raw);

        if (msg.usageMetadata?.totalTokenCount) {
          this.callbacks.onUsage?.(msg.usageMetadata.totalTokenCount);
        }

        if (msg.toolCall?.functionCalls && config.functionCallingEnabled) {
          for (const fc of msg.toolCall.functionCalls) {
            const result = await executeReadOnlyTool(fc.name, fc.args ?? {}, config.childId);
            this.ws?.send(
              JSON.stringify({
                toolResponse: {
                  functionResponses: [{ id: fc.id, name: fc.name, response: { output: result } }],
                },
              }),
            );
          }
          return;
        }

        if (msg.serverContent?.interrupted) {
          this.stopPlayback();
          this.callbacks.onStatus('interrupted');
          setTimeout(() => {
            if (!this.manualClose) this.callbacks.onStatus('listening');
          }, 150);
          return;
        }

        const inText = msg.serverContent?.inputTranscription?.text;
        if (inText) {
          const check = checkChildSafetyText(inText);
          if (!check.safe && check.layer === 'crisis') {
            this.handleTranscriptSave(config.childId, 'bobby', getCrisisSupportMessage(config.lang, config.helplineNumber));
          } else {
            this.handleTranscriptSave(config.childId, 'user', inText);
          }
        }

        const outText = msg.serverContent?.outputTranscription?.text;
        if (outText) {
          const check = checkChildSafetyText(outText);
          const safeOut = !check.safe && check.layer === 'crisis'
            ? getCrisisSupportMessage(config.lang, config.helplineNumber)
            : outText;
          this.handleTranscriptSave(config.childId, 'bobby', safeOut);
        }

        const parts = msg.serverContent?.modelTurn?.parts;
        if (Array.isArray(parts)) {
          this.callbacks.onStatus('processing');
          for (const part of parts) {
            if (part.text) {
              const check = checkChildSafetyText(part.text);
              const safeText = !check.safe && check.layer === 'crisis'
                ? getCrisisSupportMessage(config.lang, config.helplineNumber)
                : part.text;
              this.handleTranscriptSave(config.childId, 'bobby', safeText);
            }
            if (part.inlineData?.data && part.inlineData?.mimeType?.startsWith('audio/pcm')) {
              this.callbacks.onStatus('speaking');
              this.enqueuePcm(part.inlineData.mimeType, part.inlineData.data);
            }
          }
        }

        if (msg.serverContent?.turnComplete) {
          this.callbacks.onStatus('listening');
        }
      } catch {
        // ignore malformed frames
      }
    };

    this.ws.onerror = () => {
      this.callbacks.onError('حدث خطأ في الاتصال بـ Gemini Live API.');
      this.callbacks.onStatus('error');
    };

    this.ws.onclose = () => {
      this.cleanupAudio();
      this.clearSessionTimer();
      if (!this.manualClose && this.reconnectAttempts < this.maxReconnects && this.lastConfig) {
        this.reconnectAttempts += 1;
        const backoffMs = 1000 * Math.pow(2, this.reconnectAttempts - 1);
        this.callbacks.onStatus('reconnecting');
        setTimeout(() => {
          if (!this.manualClose && this.lastConfig) {
            void this.connect(this.lastConfig, skipMic);
          }
        }, backoffMs);
      } else {
        this.callbacks.onStatus('disconnected');
      }
    };
  }

  private handleTranscriptSave(childId: string, role: 'user' | 'bobby', text: string): void {
    this.callbacks.onTranscript(role, text);
    db.geminiTranscripts
      .add({
        id: `gt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        childId,
        role,
        text,
        createdAt: Date.now(),
      })
      .catch(() => undefined);
  }

  private startSessionLimitTimer(maxMinutes: number): void {
    this.clearSessionTimer();
    let remaining = Math.max(1, maxMinutes) * 60;
    this.callbacks.onRemainingSeconds?.(remaining);
    this.sessionTimer = setInterval(() => {
      remaining -= 1;
      this.callbacks.onRemainingSeconds?.(remaining);
      if (remaining <= 0) {
        this.callbacks.onError('انتهت المدة القصوى للجلسة الصوتية المسموحة من ولي الأمر.');
        this.disconnect();
      }
    }, 1000);
  }

  private clearSessionTimer(): void {
    if (this.sessionTimer) {
      clearInterval(this.sessionTimer);
      this.sessionTimer = null;
    }
  }

  interrupt(): void {
    this.stopPlayback();
    this.callbacks.onStatus('interrupted');
  }

  private startMicStreaming(): void {
    if (!this.mediaStream) return;
    this.inputCtx = new AudioContext({ sampleRate: 16000 });
    const source = this.inputCtx.createMediaStreamSource(this.mediaStream);
    this.processor = this.inputCtx.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      if (this.muted || !this.ws || this.ws.readyState !== 1) return;
      const float32 = e.inputBuffer.getChannelData(0);
      const pcm16 = new Int16Array(float32.length);
      for (let i = 0; i < float32.length; i++) {
        const s = Math.max(-1, Math.min(1, float32[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      const bytes = new Uint8Array(pcm16.buffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
      this.ws.send(
        JSON.stringify({
          realtimeInput: { mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: btoa(binary) }] },
        }),
      );
    };

    source.connect(this.processor);
    this.processor.connect(this.inputCtx.destination);
  }

  private enqueuePcm(mimeType: string, base64: string): void {
    // Trust the stream's declared rate instead of assuming 24 kHz — playing a
    // 16 kHz stream at 24 kHz is exactly the "chipmunk/raspy" failure mode.
    const rateMatch = /rate=(\d+)/.exec(mimeType);
    const rate = rateMatch ? Number(rateMatch[1]) : 24000;
    if (!this.outputCtx || this.outputCtx.sampleRate !== rate) {
      if (this.outputCtx) {
        try {
          this.outputCtx.close().catch(() => undefined);
        } catch {
          // ignore
        }
      }
      this.outputCtx = new AudioContext({ sampleRate: rate });
      this.nextPlayTime = this.outputCtx.currentTime;
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const pcm16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 0x8000;

    // De-click: 5 ms fade in/out at every chunk boundary removes the tiny
    // discontinuities that make streamed speech sound crackly/hoarse.
    const fadeLen = Math.min(Math.floor(rate * 0.005), Math.floor(float32.length / 2) || 0);
    if (fadeLen > 0) {
      for (let i = 0; i < fadeLen; i++) {
        const g = i / fadeLen;
        float32[i] *= g;
        float32[float32.length - 1 - i] *= g;
      }
    }

    const buffer = this.outputCtx.createBuffer(1, float32.length, rate);
    buffer.getChannelData(0).set(float32);
    const src = this.outputCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.outputCtx.destination);
    const startAt = Math.max(this.outputCtx.currentTime, this.nextPlayTime);
    src.start(startAt);
    this.nextPlayTime = startAt + buffer.duration;
    this.activeSources.push(src);
    src.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== src);
    };
  }

  private stopPlayback(): void {
    for (const s of this.activeSources) {
      try {
        s.stop();
      } catch {
        // ignore
      }
    }
    this.activeSources = [];
    if (this.outputCtx) this.nextPlayTime = this.outputCtx.currentTime;
  }

  private cleanupAudio(): void {
    this.stopPlayback();
    this.processor?.disconnect();
    this.processor = null;
    this.mediaStream?.getTracks().forEach((t) => t.stop());
    this.mediaStream = null;
    this.inputCtx?.close().catch(() => undefined);
    this.inputCtx = null;
    this.outputCtx?.close().catch(() => undefined);
    this.outputCtx = null;
  }

  disconnect(): void {
    this.manualClose = true;
    this.clearSessionTimer();
    this.cleanupAudio();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.callbacks.onStatus('disconnected');
  }
}
