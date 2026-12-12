'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Mascot from './Mascot';
import { useLang } from '../lib/i18n';
import { apiFetch, apiStreamFetch, fetchChildMe, speak } from '../lib/api';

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

/**
 * Floating Bobby assistant (Gemini-backed via the API) available on every
 * child page. Self-gates: renders only with an active child session, and
 * hides itself on the full /chat page (where the same assistant lives inline).
 */
export default function BobbyAssistant() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const pathname = usePathname();
  const [childId, setChildId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [starters, setStarters] = useState<string[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const greeting: Msg = {
    role: 'bobby',
    text: ar ? 'أهلًا يا بطل! 🦉 أنا بوبي، مساعدك الذكي. قولي «احكيلي قصة» أو «العب معايا» أو «أنا زهقان» وهعملها لك!' : 'Hello, hero! 🦉 I am Bobby, your smart assistant. Say “tell me a story”, “play with me”, or “I’m bored” and I’ll do it for you!',
  };

  // Session gate: only children who picked a profile get the floating assistant.
  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      const me = await fetchChildMe().catch(() => null);
      if (!cancelled) setChildId(me?.id ?? null);
    };
    refresh();
    window.addEventListener('bobby-auth-changed', refresh);
    return () => { cancelled = true; window.removeEventListener('bobby-auth-changed', refresh); };
  }, [pathname]);

  useEffect(() => { setVoiceSupported(typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)); }, []);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, busy, open]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // First open: restore the latest conversation + personalized starters.
  const loadedRef = useRef(false);
  useEffect(() => {
    if (!open || !childId || loadedRef.current) return;
    loadedRef.current = true;
    (async () => {
      try {
        const convs = await apiFetch<any[]>(`/ai/conversations?childId=${childId}`, { tokenKind: 'child' });
        const latest = Array.isArray(convs) && convs.length ? convs[0] : null;
        if (latest?.messages?.length) {
          setConversationId(latest.id);
          const restored: Msg[] = latest.messages
            .filter((m: any) => !(m.role === 'USER' && m.content === '[message withheld for safety]'))
            .map((m: any) => ({ role: m.role === 'USER' ? 'user' as const : 'bobby' as const, text: m.content, isMock: Boolean(m.isMock) }));
          setMessages(restored.length ? restored : [greeting]);
        } else {
          setMessages([greeting]);
        }
      } catch { setMessages([greeting]); }
      try {
        const s = await apiFetch<{ suggestions?: string[] }>(`/ai/assistant/suggestions?childId=${childId}&language=${lang}`, { tokenKind: 'child' });
        if (s.suggestions?.length) setStarters(s.suggestions);
      } catch { /* fallback chips below */ }
    })();
  }, [open, childId, lang, greeting]);

  const sendMessage = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    if (!text || !childId || busy) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }, { role: 'bobby', text: '' }]);
    setBusy(true);
    const patchLast = (patch: Partial<Msg>) =>
      setMessages((m) => { const copy = [...m]; copy[copy.length - 1] = { ...copy[copy.length - 1], ...patch }; return copy; });
    const appendDelta = (delta: string) =>
      setMessages((m) => { const copy = [...m]; copy[copy.length - 1] = { ...copy[copy.length - 1], text: copy[copy.length - 1].text + delta }; return copy; });
    try {
      const res = await apiStreamFetch('/ai/chat/stream', { childId, conversationId, message: text, language: lang }, 'child');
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
            if (data.error) throw new Error('unavailable');
          } catch (parseErr: any) {
            if (parseErr instanceof SyntaxError) continue;
            throw parseErr;
          }
        }
      }
    } catch {
      setMessages((m) => {
        const copy = [...m];
        if (!copy[copy.length - 1]?.text) copy[copy.length - 1] = { role: 'bobby', text: ar ? 'أنا آسف، حدث خطأ. جرّب مرة أخرى بعد لحظة.' : 'Sorry, something went wrong. Please try again in a moment.' };
        return copy;
      });
    } finally { setBusy(false); }
  }, [childId, busy, conversationId, lang, ar]);

  function toggleVoice() {
    if (!voiceSupported) return;
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = ar ? 'ar-EG' : 'en-US';
    rec.interimResults = false;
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

  function actionHref(a: AssistantAction): string | null {
    if (a.type === 'OPEN_STORY' && a.storyId) return `/stories/${a.storyId}`;
    if (a.type === 'OPEN_BOOK' && a.bookId) return `/books/${a.bookId}`;
    if (a.type === 'OPEN_QUIZ' && a.quizId) return `/quizzes/${a.quizId}`;
    if (a.type === 'PLAY_GAME' && a.gameKey) return `/games/${a.gameKey}`;
    return null;
  }

  if (!childId) return null;
  if (pathname?.startsWith('/chat')) return null;

  const fallbackStarters = ar
    ? ['احكيلي قصة عن الحيوانات', 'العب معايا', 'اسألني سؤال', 'أنا زهقان']
    : ['Tell me a story about animals', 'Play with me', 'Ask me a question', "I'm bored"];

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={ar ? 'كلم بوبي الذكي' : 'Talk to smart Bobby'}
          className="fixed bottom-4 end-4 z-[60] flex items-center gap-2 rounded-full bg-grape py-2 pe-4 ps-2 text-white shadow-lg transition hover:scale-105 sm:bottom-6 sm:end-6"
        >
          <Mascot size={40} />
          <span className="text-sm font-extrabold">{ar ? 'بوبي الذكي 🦉' : 'Smart Bobby 🦉'}</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label={ar ? 'مساعد بوبي الذكي' : 'Bobby smart assistant'}
          className="fixed inset-x-3 bottom-3 z-[60] flex max-h-[85svh] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:inset-x-auto sm:end-6 sm:bottom-6 sm:w-[24rem] dark:bg-[#241b2a]"
        >
          <header className="flex items-center gap-2 border-b border-sand bg-[#F5F3FF] px-4 py-3 dark:bg-[#2a2130]">
            <Mascot size={36} />
            <div className="flex-1 min-w-0">
              <p className="truncate font-extrabold text-grape">{ar ? 'بوبي الذكي 🦉' : 'Smart Bobby 🦉'}</p>
              <p className="truncate text-xs text-gray-500">{ar ? 'اسألني أي حاجة وهعملها لك' : 'Ask me anything — I’ll do it for you'}</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={ar ? 'إغلاق' : 'Close'} className="rounded-full bg-white border-2 border-sand px-2.5 py-1 text-sm font-bold dark:bg-transparent">✕</button>
          </header>

          <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i}>
                <div className={m.role === 'user' ? 'text-start' : 'text-end'}>
                  <span className={`inline-block max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${m.role === 'user' ? 'bg-brand text-white' : 'bg-cream shadow-sm'}`}>
                    {m.text}
                    {m.isMock && <span className="mt-1 block text-[11px] opacity-80">({ar ? 'وضع تجريبي' : 'Developer mode'})</span>}
                  </span>
                </div>
                {m.role === 'bobby' && m.remembered && (m.remembered.likes.length > 0 || m.remembered.dislikes.length > 0) && (
                  <p className="mt-1 text-end text-[11px] text-gray-500">
                    💾 {ar ? 'هفتكر ده:' : 'I’ll remember:'} {[...m.remembered.likes.map((x) => `❤️ ${x}`), ...m.remembered.dislikes.map((x) => `🚫 ${x}`)].join(' · ')}
                  </p>
                )}
                {m.role === 'bobby' && !!m.text && (
                  <div className="mt-1 flex justify-end">
                    <button type="button" onClick={() => speak(m.text, ar ? 'ar' : 'en')} aria-label={ar ? 'اسمع بوبي' : 'Listen to Bobby'} className="rounded-full bg-white border border-sand px-2.5 py-0.5 text-[11px] font-bold dark:bg-transparent">🔊 {ar ? 'اسمع' : 'Listen'}</button>
                  </div>
                )}
                {m.role === 'bobby' && m.actions && m.actions.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap justify-end gap-1.5">
                    {m.actions.map((a, ai) => {
                      const href = actionHref(a);
                      const label = ar ? a.labelAr : a.labelEn;
                      const cls = 'rounded-full bg-grape px-3 py-1 text-xs font-bold text-white shadow-sm hover:opacity-90';
                      return href
                        ? <Link key={ai} href={href} className={cls} onClick={() => setOpen(false)}>{label}</Link>
                        : <button key={ai} type="button" className={cls} disabled={busy} onClick={() => a.prompt && void sendMessage(a.prompt)}>{label}</button>;
                    })}
                  </div>
                )}
                {m.role === 'bobby' && i === messages.length - 1 && m.suggestions && m.suggestions.length > 0 && !busy && (
                  <div className="mt-1.5 flex flex-wrap justify-end gap-1.5">
                    {m.suggestions.map((s) => (
                      <button key={s} type="button" onClick={() => void sendMessage(s)} className="rounded-full bg-white border-2 border-sand px-2.5 py-1 text-xs font-bold dark:bg-transparent">{s}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="font-bold text-grape text-sm">🦉 {ar ? 'بوبي يكتب…' : 'Bobby is typing…'}</p>}
          </div>

          <div className="flex flex-wrap gap-1.5 px-3 pb-1">
            {(starters.length ? starters : fallbackStarters).slice(0, 4).map((s) => (
              <button key={s} type="button" disabled={busy} onClick={() => void sendMessage(s)} className="rounded-full bg-cream border border-sand px-2.5 py-1 text-xs font-bold disabled:opacity-50">{s}</button>
            ))}
          </div>

          <form
            onSubmit={(e: FormEvent) => { e.preventDefault(); void sendMessage(input); }}
            className="flex items-center gap-2 border-t border-sand px-3 py-3"
          >
            {voiceSupported && (
              <button type="button" onClick={toggleVoice} aria-pressed={listening} aria-label={ar ? 'اتكلم بالمايك' : 'Talk by mic'} className={`rounded-xl px-3 py-2 text-lg ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-cream border border-sand'}`}>{listening ? '🔴' : '🎤'}</button>
            )}
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={ar ? 'قول لبوبي أي حاجة…' : 'Tell Bobby anything…'}
              className="min-w-0 flex-1 rounded-xl border-2 border-sand bg-white px-3 py-2 text-sm dark:bg-transparent"
              aria-label={ar ? 'رسالتك لبوبي' : 'Your message to Bobby'}
              maxLength={1000}
            />
            <button type="submit" disabled={busy || !input.trim()} className="shrink-0 rounded-xl bg-grape px-4 py-2 text-sm font-bold text-white disabled:opacity-50">📩</button>
          </form>
          {listening && <p className="pb-2 text-center text-xs font-bold text-red-500" role="status">🎤 {ar ? 'بسمعك…' : 'Listening…'}</p>}
        </section>
      )}
    </>
  );
}
