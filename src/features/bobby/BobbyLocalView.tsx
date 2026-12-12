import { FormEvent, useEffect, useState } from 'react';
import { db } from '../../database/db';
import { askBobbyLocal } from './local-assistant';
import { useAppStore } from '../../store/useAppStore';
import type { LocalMessage } from '../../types/models';

export default function BobbyLocalView() {
  const { lang, activeChild, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState('');
  const convId = `local_${activeChild?.id ?? 'default'}`;

  useEffect(() => {
    db.messages.where('conversationId').equals(convId).sortBy('createdAt').then((list) => {
      if (list.length > 0) setMessages(list);
      else {
        setMessages([
          {
            id: 'welcome',
            conversationId: convId,
            role: 'bobby',
            text: ar
              ? 'أهلاً بك يا بطل! 🦉 أنا بوبي (المساعد المحلي بدون إنترنت). اكتب: قصة، كتاب، لعبة، أو مسألة حساب مثل 5 + 3!'
              : 'Hello hero! 🦉 I am Bobby (Offline Local Assistant). Type: story, book, game, or math like 5 + 3!',
            createdAt: Date.now(),
          },
        ]);
      }
    });
  }, [convId, ar]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput('');

    const userMsg: LocalMessage = {
      id: `m_${Date.now()}_u`,
      conversationId: convId,
      role: 'user',
      text,
      createdAt: Date.now(),
    };
    await db.messages.add(userMsg);
    setMessages((m) => [...m, userMsg]);

    const reply = await askBobbyLocal(text, lang);
    const bobbyMsg: LocalMessage = {
      id: `m_${Date.now()}_b`,
      conversationId: convId,
      role: 'bobby',
      text: reply.text,
      createdAt: Date.now() + 1,
    };
    await db.messages.add(bobbyMsg);
    setMessages((m) => [...m, bobbyMsg]);
    if (reply.suggestedRoute) {
      // keep user in chat; they can navigate anytime
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🦉</span>
          <div>
            <h2 className="font-extrabold text-slate-900">
              {ar ? 'مساعد بوبي المحلي' : 'Bobby Local Assistant'}
            </h2>
            <p className="text-xs text-emerald-600 font-semibold">
              {ar ? '● يعمل بدون إنترنت 100% (Offline)' : '● 100% Offline Local Engine'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setRoute('voice')}
          className="rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-bold text-pink-600"
        >
          🎙️ {ar ? 'المساعد الصوتي (Gemini)' : 'Voice (Gemini)'}
        </button>
      </div>

      <div className="mb-4 max-h-80 space-y-2 overflow-y-auto rounded-2xl bg-slate-50 p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm ${
              m.role === 'user'
                ? 'ms-auto bg-purple-600 text-white'
                : 'me-auto bg-white text-slate-800 shadow-sm'
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={ar ? 'اكتب رسالتك لبوبي...' : 'Type your message to Bobby...'}
          className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-purple-400"
        />
        <button type="submit" className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-bold text-white">
          {ar ? 'إرسال' : 'Send'}
        </button>
      </form>
    </div>
  );
}
