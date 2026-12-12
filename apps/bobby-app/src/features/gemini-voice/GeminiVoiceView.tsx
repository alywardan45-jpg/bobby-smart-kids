import { useEffect, useRef, useState } from 'react';
import { GeminiLiveClient, type VoiceStatus } from '../../integrations/gemini-live/client';
import { checkChildSafetyText, getCrisisSupportMessage } from '../../integrations/gemini-live/safety';
import { useAppStore } from '../../store/useAppStore';

export default function GeminiVoiceView() {
  const { lang, activeChild, parentSettings, geminiApiKey, setGeminiApiKey, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState('');
  const [transcript, setTranscript] = useState<{ role: 'user' | 'bobby'; text: string }[]>([]);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [confirmed, setConfirmed] = useState(false);
  const clientRef = useRef<GeminiLiveClient | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      clientRef.current?.disconnect();
    };
  }, []);

  const consentOk = parentSettings?.geminiVoiceEnabled !== false && Boolean(parentSettings?.geminiConsentGiven);

  const handleStart = async () => {
    setError('');
    if (!consentOk) {
      setError(ar ? 'يجب تفعيل موافقة ولي الأمر من لوحة ولي الأمر أولاً.' : 'Parental consent must be enabled in Parent Dashboard first.');
      return;
    }
    const client = new GeminiLiveClient({
      onStatus: setStatus,
      onTranscript: (role, text) => {
        const check = checkChildSafetyText(text);
        if (!check.safe && check.reason === 'crisis') {
          setTranscript((t) => [...t, { role: 'bobby', text: getCrisisSupportMessage(lang) }]);
          return;
        }
        setTranscript((t) => [...t, { role, text }]);
      },
      onError: setError,
    });
    clientRef.current = client;
    await client.connect({
      apiKey: geminiApiKey,
      model: parentSettings?.geminiModel ?? 'gemini-3.8-live',
      lang,
      ageGroup: activeChild?.ageGroup ?? '7-9',
    });
  };

  const handleStop = () => {
    clientRef.current?.disconnect();
    clientRef.current = null;
    setStatus('idle');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🎙️</span>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {ar ? 'مساعد بوبي الصوتي (Gemini Live)' : 'Bobby Voice Assistant (Gemini Live)'}
            </h2>
            <p className="text-xs text-slate-500">
              {ar
                ? `الموديل: ${parentSettings?.geminiModel ?? 'gemini-3.8-live'} — يتطلب إنترنت ومفتاح BYOK`
                : `Model: ${parentSettings?.geminiModel ?? 'gemini-3.8-live'} — Requires internet & BYOK key`}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {isOnline ? (ar ? 'متصل بالإنترنت' : 'Online') : ar ? 'غير متاح (أوفلاين)' : 'Unavailable (Offline)'}
        </span>
      </div>

      {/* Privacy & BYOK Warning */}
      <div className="rounded-2xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        {ar
          ? '⚠️ إفصاح الخصوصية والأمان (BYOK): يتم إرسال الصوت والسياق التعليمي غير الشخصي إلى Google Gemini عبر الإنترنت. يُحفظ المفتاح في الذاكرة فقط أثناء الجلسة ويمكن استخراجه من أدوات المطور أثناء استخدام المتصفح.'
          : '⚠️ Privacy & BYOK Security Notice: Audio and minimal non-personal educational context are sent to Google Gemini online. Your API key stays in memory only and can be inspected in browser DevTools during use.'}
      </div>

      {!consentOk && (
        <div className="flex items-center justify-between rounded-2xl bg-purple-50 p-3 text-xs font-bold text-purple-800">
          <span>{ar ? 'يتطلب تفعيل موافقة ولي الأمر أولاً.' : 'Requires parental consent first.'}</span>
          <button type="button" onClick={() => setRoute('parent')} className="rounded-lg bg-purple-600 px-3 py-1 text-white">
            {ar ? 'لوحة ولي الأمر' : 'Parent Dashboard'}
          </button>
        </div>
      )}

      {/* BYOK Key Input */}
      <div className="flex flex-wrap gap-2">
        <input
          type="password"
          value={geminiApiKey}
          onChange={(e) => setGeminiApiKey(e.target.value)}
          placeholder={ar ? 'أدخل Gemini API Key هنا...' : 'Enter Gemini API Key here...'}
          className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm"
        />
        {geminiApiKey && (
          <button type="button" onClick={() => setGeminiApiKey('')} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
            {ar ? 'مسح المفتاح' : 'Clear Key'}
          </button>
        )}
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        <span>{ar ? 'أوافق على بدء الجلسة الصوتية وإرسال الصوت لـ Google Gemini' : 'I confirm starting the online Gemini voice session'}</span>
      </label>

      {error && <div className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</div>}

      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-b from-purple-50 to-pink-50 p-8">
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full text-5xl shadow-lg transition ${
            status === 'listening'
              ? 'animate-pulse bg-emerald-500 text-white'
              : status === 'speaking'
                ? 'animate-bounce bg-purple-600 text-white'
                : 'bg-white'
          }`}
        >
          🦉
        </div>
        <div className="text-sm font-bold text-slate-700">{ar ? `الحالة: ${status}` : `Status: ${status}`}</div>
        <div className="flex gap-3">
          {status === 'idle' || status === 'disconnected' || status === 'error' ? (
            <button
              type="button"
              disabled={!isOnline || !geminiApiKey.trim() || !confirmed || !consentOk}
              onClick={handleStart}
              className="rounded-2xl bg-pink-500 px-6 py-3 font-bold text-white shadow hover:bg-pink-600 disabled:opacity-40"
            >
              🎙️ {ar ? 'ابدأ المحادثة الصوتية' : 'Start Voice Chat'}
            </button>
          ) : (
            <button type="button" onClick={handleStop} className="rounded-2xl bg-rose-600 px-6 py-3 font-bold text-white shadow hover:bg-rose-700">
              ⏹️ {ar ? 'إنهاء المحادثة' : 'End Conversation'}
            </button>
          )}
        </div>
      </div>

      {transcript.length > 0 && (
        <div className="max-h-48 space-y-2 overflow-y-auto rounded-2xl bg-slate-50 p-4 text-sm">
          {transcript.map((t, i) => (
            <div key={i} className="font-medium text-slate-800">
              <span className="font-bold text-purple-600">{t.role === 'bobby' ? '🦉 بوبي: ' : '👤 أنت: '}</span>
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
