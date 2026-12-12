export type VoiceStatus =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'disconnected'
  | 'error';

export interface GeminiLiveCallbacks {
  onStatus: (status: VoiceStatus) => void;
  onTranscript: (role: 'user' | 'bobby', text: string) => void;
  onError: (message: string) => void;
}

export interface GeminiLiveConfig {
  apiKey: string;
  model: string;
  lang: 'ar' | 'en';
  ageGroup: string;
}

const SYSTEM_INSTRUCTION_AR = `أنت بوبي البومة، صديق ومعلم ذكي للأطفال.
- تحدث بلطف وبساطة ومرح، وباختصار مناسب للأطفال.
- شجع الطفل على القراءة والتعلم.
- لا تطلب أي معلومات شخصية (الاسم الكامل، العنوان، الهاتف).
- لا تقدم أي محتوى غير مناسب للأطفال أو نصائح طبية/نفسية.`;

const SYSTEM_INSTRUCTION_EN = `You are Bobby the Owl, a friendly, patient educational companion for children.
- Speak kindly, simply, and concisely.
- Encourage reading and curiosity.
- Never ask for personal information (full name, address, phone).
- Never provide unsafe content or medical/psychological diagnoses.`;

export class GeminiLiveClient {
  private ws: WebSocket | null = null;
  private mediaStream: MediaStream | null = null;
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private nextPlayTime = 0;
  private activeSources: AudioBufferSourceNode[] = [];
  private callbacks: GeminiLiveCallbacks;

  constructor(callbacks: GeminiLiveCallbacks) {
    this.callbacks = callbacks;
  }

  async connect(config: GeminiLiveConfig): Promise<void> {
    if (!config.apiKey.trim()) {
      this.callbacks.onError('يرجى إدخال مفتاح Gemini API أولاً');
      this.callbacks.onStatus('error');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.onLine) {
      this.callbacks.onError('المساعد الصوتي يتطلب اتصالاً بالإنترنت');
      this.callbacks.onStatus('error');
      return;
    }

    this.callbacks.onStatus('connecting');

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
    } catch {
      this.callbacks.onError('تعذر الوصول إلى الميكروفون. تأكد من منح الإذن.');
      this.callbacks.onStatus('error');
      return;
    }

    const modelPath = config.model.startsWith('models/') ? config.model : `models/${config.model}`;
    const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      const setupPayload = {
        setup: {
          model: modelPath,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: 'Aoede',
                },
              },
            },
          },
          systemInstruction: {
            parts: [
              {
                text: `${config.lang === 'ar' ? SYSTEM_INSTRUCTION_AR : SYSTEM_INSTRUCTION_EN}\nAge group: ${config.ageGroup}.`,
              },
            ],
          },
        },
      };
      this.ws?.send(JSON.stringify(setupPayload));
      this.startMicStreaming();
      this.callbacks.onStatus('listening');
    };

    this.ws.onmessage = async (event) => {
      try {
        const raw = typeof event.data === 'string' ? event.data : await (event.data as Blob).text();
        const msg = JSON.parse(raw);

        if (msg.serverContent?.interrupted) {
          this.stopPlayback();
          this.callbacks.onStatus('listening');
          return;
        }

        const parts = msg.serverContent?.modelTurn?.parts;
        if (Array.isArray(parts)) {
          for (const part of parts) {
            if (part.text) {
              this.callbacks.onTranscript('bobby', part.text);
            }
            if (part.inlineData?.data && part.inlineData?.mimeType?.startsWith('audio/pcm')) {
              this.callbacks.onStatus('speaking');
              this.enqueuePcm24k(part.inlineData.data);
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
      this.callbacks.onError('حدث خطأ في الاتصال بـ Gemini Live API. تحقق من المفتاح والإنترنت.');
      this.callbacks.onStatus('error');
      this.disconnect();
    };

    this.ws.onclose = () => {
      this.cleanupAudio();
      this.callbacks.onStatus('disconnected');
    };
  }

  private startMicStreaming(): void {
    if (!this.mediaStream) return;
    this.inputCtx = new AudioContext({ sampleRate: 16000 });
    const source = this.inputCtx.createMediaStreamSource(this.mediaStream);
    this.processor = this.inputCtx.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      const float32 = e.inputBuffer.getChannelData(0);
      const pcm16 = new Int16Array(float32.length);
      for (let i = 0; i < float32.length; i++) {
        const s = Math.max(-1, Math.min(1, float32[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      const bytes = new Uint8Array(pcm16.buffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);
      this.ws.send(
        JSON.stringify({
          realtimeInput: {
            mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: base64 }],
          },
        }),
      );
    };

    source.connect(this.processor);
    this.processor.connect(this.inputCtx.destination);
  }

  private enqueuePcm24k(base64: string): void {
    if (!this.outputCtx) {
      this.outputCtx = new AudioContext({ sampleRate: 24000 });
      this.nextPlayTime = this.outputCtx.currentTime;
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    const pcm16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 0x8000;

    const buffer = this.outputCtx.createBuffer(1, float32.length, 24000);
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
    if (this.outputCtx) {
      this.nextPlayTime = this.outputCtx.currentTime;
    }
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
    this.cleanupAudio();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }
}
