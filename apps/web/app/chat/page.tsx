'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLang } from '../../lib/i18n';
import { apiFetch, apiStreamFetch, speak } from '../../lib/api';
import { useChildSession } from '../../lib/guards';
import { Card, BigButton, LoadingState, ErrorState } from '../../components/ui';
import Mascot from '../../components/Mascot';

interface AssistantAction {
  type: string;
  labelAr: string;
  labelEn: string;
  storyId?: string;
  bookId?: string;
  quizId?: string;
  gameKey?: string;
  prompt?: string;
}

interface Msg {
  role: 'user' | 'bobby';
  text: string;
  isMock?: boolean;
  intent?: string;
  actions?: AssistantAction[];
  suggestions?: string[];
  remembered?: { likes: string[]; dislikes: string[] };
}

const INTENT_LABELS: Record<string, { ar: string; en: string }> = {
  greeting: { ar: 'سلّم عليّ 👋', en: 'Saying hello 👋' },
  feeling: { ar: 'حاسس بيك 💛', en: 'I feel you 💛' },
  story: { ar: 'عايز قصة 📖', en: 'Story time 📖' },
  book: { ar: 'عايز كتاب 📚', en: 'Book time 📚' },
  recommend: { ar: 'بيرشح لك 📚', en: 'Recommending 📚' },
  quiz: { ar: 'وقت الاختبار ❓', en: 'Quiz time ❓' },
  game: { ar: 'وقت اللعب 🎮', en: 'Play time 🎮' },
  math_solve: { ar: 'بنحسبها معًا ➕', en: 'Solving together ➕' },
  math_practice: { ar: 'تمرين رياضيات 💪', en: 'Math practice 💪' },
  explain: { ar: 'بيشرح لك 💡', en: 'Explaining 💡' },
  word_meaning: { ar: 'معنى الكلمة 📝', en: 'Word meaning 📝' },
  joke: { ar: 'نكتة 😂', en: 'Joke time 😂' },
  help: { ar: 'معاك خطوة بخطوة 💛', en: 'Step by step 💛' },
};

export default function ChatPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready, childId } = useChildSession();
  const greeting = ar ? 'أهلًا بك يا بطل! 🦉 اسألني عن قصة أو كتاب أو أي سؤال تعليمي — أو اضغط ميكروفون وتكلّم معايا.' : 'Hello, hero! 🦉 Ask me about a story, a book, or any learning question — or tap the mic and talk to me.';
  const [messages, setMessages] = useState<Msg[]>([{ role: 'bobby', text: greeting }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [mode, setMode] = useState('auto');
  const [starters, setStarters] = useState<string[]>([]);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const MODES = [
    { key: 'auto', ar: '🤖 بوبي يفهم لوحده', en: '🤖 Bobby understands' },
    { key: 'companion', ar: 'صديق بوبي', en: 'Bobby friend' },
    { key: 'storyteller', ar: 'راوي القصص', en: 'Storyteller' },
    { key: 'reading-teacher', ar: 'معلم القراءة', en: 'Reading teacher' },
    { key: 'learning-assistant', ar: 'مساعد التعلم', en: 'Learning assistant' },
    { key: 'quiz-master', ar: 'مقدم الاختبارات', en: 'Quiz master' },
  ];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);
  useEffect(() => { setVoiceSupported(typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)); }, []);

  // Bobby remembers: restore the latest conversation so the chat continues where it stopped.
  useEffect(() => {
    if (!ready || !childId) return;
    let cancelled = false;
    (async () => {
      try {
        const convs = await apiFetch<any[]>(`/ai/conversations?childId=${childId}`, { tokenKind: 'child' });
        const latest = Array.isArray(convs) && convs.length ? convs[0] : null;
        if (!cancelled && latest?.messages?.length) {
          setConversationId(latest.id);
          const restored: Msg[] = latest.messages
            .filter((m: any) => !(m.role === 'USER' && m.content === '[message withheld for safety]'))
            .map((m: any) => ({ role: m.role === 'USER' ? 'user' as const : 'bobby' as const, text: m.content, isMock: Boolean(m.isMock) }));
          if (restored.length) setMessages(restored);
        }
      } catch { /* fresh chat is fine */ }
      try {
        const s = await apiFetch<{ suggestions?: string[] }>(`/ai/assistant/suggestions?childId=${childId}&language=${lang}`, { tokenKind: 'child' });
        if (!cancelled && s.suggestions?.length) setStarters(s.suggestions);
      } catch { /* fallback chips below */ }
    })();
    return () => { cancelled = true; };
  }, [ready, childId, lang]);

  useEffect(() => {
    setMessages((prev) => prev.length <= 1
      ? [{ role: 'bobby', text: greeting }]
      : prev);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ar]);

  const fallbackStarters = ar
    ? ['احكيلي قصة عن الحيوانات', 'علمني الرياضيات', 'العب معايا لعبة الذاكرة', 'اسألني سؤال', 'احكيلي نكتة', 'أنا زهقان']
    : ['Tell me a story about animals', 'Teach me math', 'Play the memory game with me', 'Ask me a question', 'Tell me a joke', "I'm bored"];

  const sendMessage = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    if (!text || !childId || busy) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }, { role: 'bobby', text: '' }]);
    setBusy(true); setError('');
    const patchLast = (patch: Partial<Msg>) =>
      setMessages((m) => { const copy = [...m]; copy[copy.length - 1] = { ...copy[copy.length - 1], ...patch }; return copy; });
    const appendDelta = (delta: string) =>
      setMessages((m) => { const copy = [...m]; copy[copy.length - 1] = { ...copy[copy.length - 1], text: copy[copy.length - 1].text + delta }; return copy; });
    try {
      const res = await apiStreamFetch('/ai/chat/stream', { childId, conversationId, message: text, language: lang, ...(mode !== 'auto' ? { mode } : {}) }, 'child');
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';
        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const data = JSON.parse(line.slice(5).trim());
            if (data.delta) appendDelta(data.delta);
            if (data.done) {
              setConversationId(data.conversationId);
              patchLast({
                isMock: Boolean(data.isMock),
                intent: data.intent,
                actions: Array.isArray(data.actions) ? data.actions : undefined,
                suggestions: Array.isArray(data.suggestions) ? data.suggestions : undefined,
                remembered: data.remembered?.likes?.length || data.remembered?.dislikes?.length ? data.remembered : undefined,
              });
            }
            if (data.error) throw new Error(data.error);
          } catch (parseErr: any) {
            if (parseErr instanceof SyntaxError) continue;
            throw parseErr;
          }
        }
      }
    } catch (err: any) {
      setError(err?.message ?? t('error'));
      setMessages((m) => {
        const copy = [...m];
        if (!copy[copy.length - 1]?.text) copy[copy.length - 1] = { role: 'bobby', text: ar ? 'أنا آسف، حدث خطأ. جرّب مرة أخرى بعد لحظة.' : 'Sorry, something went wrong. Please try again in a moment.' };
        return copy;
      });
    } finally { setBusy(false); }
  }, [childId, busy, conversationId, lang, mode, ar, t]);

  async function send(e: FormEvent) {
    e.preventDefault();
    await sendMessage(input);
  }

  function toggleVoice() {
    if (!voiceSupported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = ar ? 'ar-EG' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript ?? '';
      setListening(false);
      if (transcript.trim()) void sendMessage(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    try { rec.start(); setListening(true); } catch { setListening(false); }
  }

  function newChat() {
    setConversationId(undefined);
    setMessages([{ role: 'bobby', text: greeting }]);
    setError('');
  }

  function actionHref(a: AssistantAction): string | null {
    if (a.type === 'OPEN_STORY' && a.storyId) return `/stories/${a.storyId}`;
    if (a.type === 'OPEN_BOOK' && a.bookId) return `/books/${a.bookId}`;
    if (a.type === 'OPEN_QUIZ' && a.quizId) return `/quizzes/${a.quizId}`;
    if (a.type === 'PLAY_GAME' && a.gameKey) return `/games/${a.gameKey}`;
    return null;
  }

  if (!ready) return <LoadingState />;

  const lastIndex = messages.length - 1;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-center text-3xl font-extrabold text-grape">💬 {ar ? 'مساعد بوبي الذكي' : 'Bobby Smart Assistant'}</h1>
      <Card className="!bg-[#F5F3FF]">
        <div className="flex items-center gap-3 border-b border-sand pb-3">
          <Mascot size={52} />
          <div className="flex-1">
            <p className="font-extrabold text-grape">{ar ? 'بوبي البومة 🦉' : 'Bobby the Owl 🦉'}</p>
            <p className="text-sm text-gray-500">{ar ? 'بيفهمك وبيعملك الحاجة: قصة، لعبة، سؤال، شرح — جرب تقوله «أنا زهقان» أو «العب معايا»' : 'Understands you and does it: story, game, question, explanation — try “I’m bored” or “play with me”'}</p>
          </div>
          <button type="button" onClick={newChat} className="rounded-full bg-white border-2 border-sand px-3 py-1.5 text-sm font-bold hover:bg-cream" title={ar ? 'محادثة جديدة' : 'New chat'}>↺ {ar ? 'جديدة' : 'New'}</button>
        </div>

        <div className="max-h-[50vh] space-y-3 overflow-y-auto py-4" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i}>
              <div className={m.role === 'user' ? 'text-start' : 'text-end'}>
                <span className={`inline-block max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed ${m.role === 'user' ? 'bg-brand text-white' : 'bg-white shadow-sm'}`}>
                  <b>{m.role === 'user' ? (ar ? 'أنت' : 'You') : (ar ? 'بوبي' : 'Bobby')}: </b>
                  {m.text}
                  {m.isMock && <span className="mt-1 block text-xs opacity-80">({ar ? 'وضع تجريبي للمطورين — رد نموذجي مُعلَّم بوضوح' : 'Developer mode — clearly labelled sample reply'})</span>}
                </span>
              </div>
              {m.role === 'bobby' && m.intent && INTENT_LABELS[m.intent] && (
                <p className="mt-1 text-end text-xs font-bold text-grape">{ar ? INTENT_LABELS[m.intent].ar : INTENT_LABELS[m.intent].en}</p>
              )}
              {m.role === 'bobby' && m.remembered && (m.remembered.likes.length > 0 || m.remembered.dislikes.length > 0) && (
                <p className="mt-1 text-end text-xs text-gray-500">
                  💾 {ar ? 'هفتكر ده:' : 'I’ll remember that:'}{' '}
                  {[...m.remembered.likes.map((x) => `❤️ ${x}`), ...m.remembered.dislikes.map((x) => `🚫 ${x}`)].join(' · ')}
                </p>
              )}
              {m.role === 'bobby' && !!m.text && (
                <div className="mt-1 flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={() => speak(m.text, ar ? 'ar' : 'en')} className="rounded-full bg-white border-2 border-sand px-3 py-1 text-xs font-bold hover:bg-cream" aria-label={ar ? 'اسمع بوبي' : 'Listen to Bobby'}>🔊 {ar ? 'اسمع بوبي' : 'Listen'}</button>
                </div>
              )}
              {m.role === 'bobby' && m.actions && m.actions.length > 0 && (
                <div className="mt-2 flex flex-wrap justify-end gap-2">
                  {m.actions.map((a, ai) => {
                    const href = actionHref(a);
                    const label = ar ? a.labelAr : a.labelEn;
                    const cls = 'rounded-full bg-grape px-3 py-1.5 text-sm font-bold text-white shadow-sm hover:opacity-90';
                    return href
                      ? <Link key={ai} href={href} className={cls}>{label}</Link>
                      : <button key={ai} type="button" className={cls} disabled={busy} onClick={() => a.prompt && void sendMessage(a.prompt)}>{label}</button>;
                  })}
                </div>
              )}
              {m.role === 'bobby' && i === lastIndex && m.suggestions && m.suggestions.length > 0 && !busy && (
                <div className="mt-2 flex flex-wrap justify-end gap-2">
                  {m.suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => void sendMessage(s)} className="rounded-full bg-white border-2 border-sand px-3 py-1.5 text-sm font-bold hover:bg-cream">{s}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {busy && <p className="font-bold text-grape">🦉 {ar ? 'بوبي يكتب…' : 'Bobby is typing…'}</p>}
          <div ref={bottomRef} />
        </div>

        {error && <div role="alert" className="mb-3"><ErrorState message={error} /></div>}

        <div className="flex flex-wrap gap-2 pt-1" aria-label={ar ? 'جرّب تقول لبوبي' : 'Try asking Bobby'}>
          {(starters.length ? starters : fallbackStarters).map((s) => (
            <button key={s} type="button" disabled={busy} onClick={() => void sendMessage(s)} className="rounded-full bg-cream border-2 border-sand px-3 py-1.5 text-sm font-bold hover:bg-white disabled:opacity-50">{s}</button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-3" role="radiogroup" aria-label={ar ? 'وضع بوبي' : 'Bobby mode'}>
          {MODES.map((md) => (
            <button key={md.key} type="button" role="radio" aria-checked={mode === md.key} onClick={() => setMode(md.key)}
              className={`rounded-full px-3 py-1.5 text-sm font-bold ${mode === md.key ? 'bg-grape text-white' : 'bg-white border-2 border-sand'}`}>
              {ar ? md.ar : md.en}
            </button>
          ))}
        </div>

        <form onSubmit={send} className="flex flex-col gap-3 pt-3 sm:flex-row">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={ar ? 'قول لبوبي أي حاجة… قصة؟ لعبة؟ سؤال؟' : 'Tell Bobby anything… story? game? question?'} className="flex-1 rounded-xl border-2 border-sand bg-white px-4 py-3 text-base" aria-label={t('typeMessage')} maxLength={1000} />
          {voiceSupported && (
            <button type="button" onClick={toggleVoice} aria-pressed={listening} aria-label={ar ? 'اتكلم مع بوبي بالمايك' : 'Talk to Bobby by mic'}
              className={`rounded-xl px-4 py-3 text-xl font-bold shadow-sm ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-white border-2 border-sand'}`}>
              {listening ? '🔴' : '🎤'}
            </button>
          )}
          <div className="sm:w-48"><BigButton type="submit" tone="grape" disabled={busy || !input.trim()}>{t('send')} 📩</BigButton></div>
        </form>
        {listening && <p className="mt-2 text-center font-bold text-red-500" role="status">🎤 {ar ? 'بسمعك… اتكلم دلوقتي' : 'Listening… speak now'}</p>}
        <p className="mt-3 text-center text-sm text-gray-500">
          {ar ? 'تذكّر: لا تشارك عنوانك أو رقم هاتفك أو اسم مدرستك مع أحد أبدًا.' : 'Remember: never share your address, phone number, or school name with anyone.'}
        </p>
      </Card>
    </div>
  );
}
