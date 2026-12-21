import { useEffect, useRef, useState } from 'react';
import { db } from '../../database/db';
import {
  askAssistant,
  fetchVoiceHealth,
  speakLine,
  transcribeAudio,
  voiceErrorMessage,
  type StoryContext,
} from '../../integrations/elevenlabs/client';
import { useAppStore } from '../../store/useAppStore';
import type { Lang, Story } from '../../types/models';

type Status = 'idle' | 'recording' | 'thinking' | 'speaking' | 'error';
interface Turn {
  role: 'user' | 'bobby';
  text: string;
}

/**
 * Interactive voice assistant for kids.
 * Voice in: microphone -> backend -> ElevenLabs speech-to-text.
 * Brain: backend story-aware dialogue engine (child-safe, no LLM key needed).
 * Voice out: ElevenLabs text-to-speech — the SAME voice that reads stories,
 * in Arabic or English depending on the child's chosen language.
 * The ElevenLabs API key lives only on the backend (server/.env).
 */
export default function VoiceAssistantView() {
  const { lang, setLang, activeChild, parentSettings, selectedStoryId, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const [assistantLang, setAssistantLang] = useState<Lang>(lang);
  const aAr = assistantLang === 'ar';
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [stories, setStories] = useState<Story[]>([]);
  const [storyId, setStoryId] = useState<string>('');
  const [health, setHealth] = useState<'checking' | 'ready' | 'unconfigured' | 'down'>('checking');
  const [confirmed, setConfirmed] = useState(false);
  const [isOnline, setIsOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopSpeakRef = useRef<(() => void) | null>(null);
  const sessionStartRef = useRef<number | null>(null);
  const turnsRef = useRef<Turn[]>([]);
  turnsRef.current = turns;

  const consentOk = parentSettings?.voiceAssistantEnabled !== false && Boolean(parentSettings?.voiceConsentGiven);
  const maxMinutes = parentSettings?.voiceMaxSessionMinutes ?? 10;
  const micSupported = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined';

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchVoiceHealth()
      .then((h) => {
        if (!cancelled) setHealth(h.configured ? 'ready' : 'unconfigured');
      })
      .catch(() => {
        if (!cancelled) setHealth('down');
      });
    db.stories.toArray().then((list) => {
      const visible = list.filter((s) => !s.archived);
      setStories(visible);
      setStoryId((prev) => prev || (selectedStoryId && visible.some((s) => s.id === selectedStoryId) ? selectedStoryId : visible[0]?.id ?? ''));
    }).catch(() => undefined);
    return () => {
      cancelled = true;
      stopSpeakRef.current?.();
      recorderRef.current?.stream.getTracks().forEach((tr) => tr.stop());
    };
  }, [selectedStoryId]);

  // Session time budget (parent setting).
  useEffect(() => {
    if (sessionStartRef.current === null) return;
    const timer = window.setInterval(() => {
      if (sessionStartRef.current === null) return;
      const left = maxMinutes * 60 - Math.floor((Date.now() - sessionStartRef.current) / 1000);
      setRemainingSec(Math.max(0, left));
      if (left <= 0) {
        stopSpeakRef.current?.();
        setStatus('idle');
        setError(aAr ? 'انتهى وقت الجلسة الصوتية اليوم. أحسنت يا بطل! 🌟' : 'Voice session time is over for now. Great job, hero! 🌟');
        sessionStartRef.current = null;
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [maxMinutes, aAr, turns.length]);

  const storyContext = (): StoryContext | undefined => {
    const story = stories.find((s) => s.id === storyId);
    if (!story) return undefined;
    return {
      title: aAr ? story.titleAr : story.titleEn,
      description: aAr ? story.descriptionAr : story.descriptionEn,
      pages: story.chapters.flatMap((ch) => ch.pages.map((pg) => (aAr ? pg.textAr : pg.textEn))).slice(0, 12),
    };
  };

  const persistTurn = (turn: Turn) => {
    if (!activeChild) return;
    void db.voiceTranscripts
      .add({
        id: `vt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        childId: activeChild.id,
        role: turn.role,
        text: turn.text,
        createdAt: Date.now(),
      })
      .catch(() => undefined);
  };

  const speakReply = async (text: string) => {
    setStatus('speaking');
    const line = speakLine(text, assistantLang, {
      onError: (err) => setError(voiceErrorMessage(assistantLang, err)),
    });
    stopSpeakRef.current = line.stop;
    await line.done;
    setStatus((s) => (s === 'speaking' ? 'idle' : s));
  };

  const sendMessage = async (message: string) => {
    const text = message.trim();
    if (!text) return;
    if (sessionStartRef.current === null) sessionStartRef.current = Date.now();
    setError('');
    const userTurn: Turn = { role: 'user', text };
    setTurns((prev) => [...prev, userTurn]);
    persistTurn(userTurn);
    setStatus('thinking');
    try {
      const res = await askAssistant({
        message: text,
        lang: assistantLang,
        storyContext: storyContext(),
        history: turnsRef.current.slice(-8),
      });
      const reply: Turn = { role: 'bobby', text: res.reply };
      setTurns((prev) => [...prev, reply]);
      persistTurn(reply);
      await speakReply(res.reply);
    } catch (err) {
      setStatus('error');
      setError(voiceErrorMessage(assistantLang, err));
    }
  };

  const startRecording = async () => {
    setError('');
    stopSpeakRef.current?.();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 1000) {
          setStatus('idle');
          setError(aAr ? 'لم أسمعك جيدًا. اضغط الميكروفون وتكلم بصوت واضح.' : 'I could not hear you. Press the microphone and speak clearly.');
          return;
        }
        setStatus('thinking');
        try {
          const transcript = await transcribeAudio(blob, assistantLang);
          if (!transcript) {
            setStatus('idle');
            setError(aAr ? 'لم أفهم الكلام. حاول مرة أخرى أو اكتب رسالتك.' : 'I did not catch that. Try again or type your message.');
            return;
          }
          await sendMessage(transcript);
        } catch (err) {
          setStatus('error');
          setError(voiceErrorMessage(assistantLang, err));
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setStatus('recording');
    } catch {
      setStatus('error');
      setError(
        aAr
          ? 'تعذر تشغيل الميكروفون. اسمح للمتصفح باستخدام الميكروفون، أو اكتب رسالتك في المربع بالأسفل.'
          : 'Could not start the microphone. Allow microphone access, or type your message below.',
      );
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
  };

  const switchLang = (next: Lang) => {
    stopSpeakRef.current?.();
    setAssistantLang(next);
    setLang(next);
    setStatus('idle');
  };

  const canTalk = isOnline && confirmed && consentOk && health === 'ready';
  const statusLabel: Record<Status, string> = aAr
    ? { idle: 'جاهز', recording: 'بوبي يسمعك 🎧', thinking: 'بوبي يفكر…', speaking: 'بوبي يتحدث 🔊', error: 'حدثت مشكلة' }
    : { idle: 'Ready', recording: 'Bobby is listening 🎧', thinking: 'Bobby is thinking…', speaking: 'Bobby is speaking 🔊', error: 'Something went wrong' };

  return (
    <div className="mx-auto max-w-2xl space-y-4 rounded-3xl bg-white p-6 shadow-md animate-fade-up">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🎙️</span>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{ar ? 'مساعد بوبي الصوتي' : 'Bobby Voice Assistant'}</h2>
            <p className="text-xs text-slate-500">
              {ar ? 'تحدث مع بوبي بصوتك عن القصص وتعلّم معًا!' : 'Talk to Bobby about stories and learn together!'}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {isOnline ? (ar ? 'متصل بالإنترنت' : 'Online') : ar ? 'غير متاح (أوفلاين)' : 'Unavailable (Offline)'}
        </span>
      </div>

      <div
        className={`flex items-center justify-between rounded-2xl p-3 text-xs font-bold ${
          health === 'ready' ? 'bg-emerald-50 text-emerald-800' : health === 'checking' ? 'bg-slate-50 text-slate-600' : 'bg-rose-50 text-rose-700'
        }`}
        role="status"
      >
        <span>
          {health === 'ready' && (ar ? '🟢 خدمة صوت بوبي جاهزة' : '🟢 Bobby voice service is ready')}
          {health === 'checking' && (ar ? '⏳ جاري التحقق من خدمة الصوت…' : '⏳ Checking the voice service…')}
          {health === 'unconfigured' &&
            (ar
              ? '🔴 خدمة الصوت غير مُعدّة بعد — اطلب من ولي الأمر إضافة مفتاح ElevenLabs على الخادم'
              : '🔴 Voice service not configured yet — ask a parent to add the ElevenLabs key on the server')}
          {health === 'down' &&
            (ar ? '🔴 خادم الصوت غير متصل — اطلب من ولي الأمر تشغيله' : '🔴 Voice server is down — ask a parent to start it')}
        </span>
        {(health === 'down' || health === 'unconfigured') && (
          <button type="button" onClick={() => setRoute('parent')} className="rounded-lg bg-purple-600 px-3 py-1 text-white">
            {ar ? 'لوحة ولي الأمر' : 'Parent Dashboard'}
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        {ar
          ? '⚠️ إفصاح الخصوصية: يتم إرسال تسجيلك الصوتي عبر خادم بوبي الآمن لتحويله إلى نص والرد عليك بصوت بوبي. لا يتم حفظ أي مفاتيح على الجهاز، ولا تشارك معلوماتك الشخصية أبدًا.'
          : '⚠️ Privacy Notice: Your voice recording is sent through Bobby’s secure server to transcribe it and reply in Bobby’s voice. No keys are stored on this device, and never share personal information.'}
      </div>

      {!consentOk && (
        <div className="flex items-center justify-between rounded-2xl bg-purple-50 p-3 text-xs font-bold text-purple-800">
          <span>{ar ? 'يتطلب تفعيل موافقة ولي الأمر أولاً.' : 'Requires parental consent first.'}</span>
          <button type="button" onClick={() => setRoute('parent')} className="rounded-lg bg-purple-600 px-3 py-1 text-white">
            {ar ? 'لوحة ولي الأمر' : 'Parent Dashboard'}
          </button>
        </div>
      )}

      {/* language + story context */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex overflow-hidden rounded-2xl ring-1 ring-purple-200" role="group" aria-label={ar ? 'لغة المساعد' : 'Assistant language'}>
          <button
            type="button"
            aria-pressed={assistantLang === 'ar'}
            onClick={() => switchLang('ar')}
            className={`px-4 py-2 text-sm font-extrabold ${assistantLang === 'ar' ? 'bg-purple-600 text-white' : 'bg-white text-purple-700'}`}
          >
            عربي 🇪🇬
          </button>
          <button
            type="button"
            aria-pressed={assistantLang === 'en'}
            onClick={() => switchLang('en')}
            className={`px-4 py-2 text-sm font-extrabold ${assistantLang === 'en' ? 'bg-purple-600 text-white' : 'bg-white text-purple-700'}`}
          >
            English 🇬🇧
          </button>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
          {ar ? 'القصة:' : 'Story:'}
          <select
            value={storyId}
            onChange={(e) => setStoryId(e.target.value)}
            className="max-w-[220px] rounded-xl border border-slate-200 px-2 py-2 text-sm font-bold"
            aria-label={ar ? 'اختر قصة للحديث عنها' : 'Choose a story to talk about'}
          >
            {stories.map((s) => (
              <option key={s.id} value={s.id}>
                {s.coverEmoji} {aAr ? s.titleAr : s.titleEn}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        <span>{ar ? 'أوافق على بدء الجلسة الصوتية' : 'I confirm starting the voice session'}</span>
      </label>

      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-b from-purple-50 to-pink-50 p-8">
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full text-5xl shadow-lg transition ${
            status === 'recording' ? 'animate-pulse bg-emerald-500 text-white' : status === 'speaking' ? 'animate-bounce bg-purple-600 text-white' : 'bg-white'
          }`}
        >
          🦉
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-700">
          <span className="rounded-full bg-white px-3 py-1 shadow-sm" role="status">{statusLabel[status]}</span>
          {remainingSec !== null && (
            <span className="rounded-full bg-white px-2.5 py-0.5">
              ⏱️ {Math.floor(remainingSec / 60)}:{String(remainingSec % 60).padStart(2, '0')}
            </span>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {status === 'recording' ? (
            <button type="button" onClick={stopRecording} className="rounded-2xl bg-rose-600 px-6 py-3 font-bold text-white shadow hover:bg-rose-700">
              ⏹️ {aAr ? 'انتهيت من الكلام' : 'I finished talking'}
            </button>
          ) : (
            <button
              type="button"
              disabled={!canTalk || !micSupported || status === 'thinking'}
              onClick={() => void startRecording()}
              className="rounded-2xl bg-pink-500 px-6 py-3 font-bold text-white shadow hover:bg-pink-600 disabled:opacity-40"
            >
              🎙️ {aAr ? 'اضغط وتكلم' : 'Press and talk'}
            </button>
          )}
          {status === 'speaking' && (
            <button
              type="button"
              onClick={() => {
                stopSpeakRef.current?.();
                setStatus('idle');
              }}
              className="rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white"
            >
              ✋ {aAr ? 'إيقاف الصوت' : 'Stop voice'}
            </button>
          )}
          <button
            type="button"
            disabled={!canTalk || status === 'thinking' || status === 'recording'}
            onClick={() => void sendMessage(aAr ? 'اسألني سؤالًا عن القصة' : 'Ask me a question about the story')}
            className="rounded-2xl bg-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-purple-700 disabled:opacity-40"
          >
            ❓ {aAr ? 'اسألني عن القصة' : 'Ask me about the story'}
          </button>
          <button
            type="button"
            disabled={!canTalk || status === 'thinking' || status === 'recording'}
            onClick={() => void sendMessage(aAr ? 'أهلًا يا بوبي!' : 'Hello Bobby!')}
            className="rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-purple-700 shadow-sm ring-1 ring-purple-200 disabled:opacity-40"
          >
            👋 {aAr ? 'قل مرحبًا' : 'Say hello'}
          </button>
        </div>
        {!micSupported && (
          <p className="text-xs font-bold text-amber-800">
            {aAr ? 'الميكروفون غير متاح على هذا الجهاز — يمكنك الكتابة لبوبي بالأسفل وسيرد عليك بصوته.' : 'No microphone on this device — type to Bobby below and he will reply out loud.'}
          </p>
        )}
      </div>

      {turns.length > 0 && (
        <div className="max-h-64 space-y-2 overflow-y-auto rounded-2xl bg-slate-50 p-4 text-sm" aria-live="polite">
          {turns.map((t, i) => (
            <div key={i} className={`flex ${t.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 font-medium ${
                  t.role === 'bobby' ? 'bg-purple-600 text-white' : 'bg-white text-slate-800 ring-1 ring-slate-200'
                }`}
              >
                <span className="font-bold">{t.role === 'bobby' ? (aAr ? '🦉 بوبي: ' : '🦉 Bobby: ') : aAr ? '👤 أنت: ' : '👤 You: '}</span>
                {t.text}
              </div>
            </div>
          ))}
        </div>
      )}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const text = draft;
          setDraft('');
          void sendMessage(text);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={aAr ? 'اكتب رسالتك لبوبي هنا…' : 'Type your message to Bobby…'}
          aria-label={aAr ? 'اكتب رسالتك لبوبي' : 'Type your message to Bobby'}
          className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold"
          maxLength={500}
        />
        <button
          type="submit"
          disabled={!canTalk || !draft.trim() || status === 'thinking'}
          className="rounded-2xl bg-purple-600 px-5 py-3 text-sm font-extrabold text-white shadow disabled:opacity-40"
        >
          {aAr ? 'إرسال' : 'Send'}
        </button>
      </form>
    </div>
  );
}
