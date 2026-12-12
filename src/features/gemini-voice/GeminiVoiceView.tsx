import { useEffect, useRef, useState } from 'react';
import { fetchEphemeralToken, GeminiLiveClient, type VoiceStatus } from '../../integrations/gemini-live/client';
import { useAppStore } from '../../store/useAppStore';

export default function GeminiVoiceView() {
  const { lang, activeChild, parentSettings, geminiApiKey, tokenBrokerUrl, setGeminiApiKey, setTokenBrokerUrl, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState('');
  const [transcript, setTranscript] = useState<{ role: 'user' | 'bobby'; text: string }[]>([]);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [confirmed, setConfirmed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);
  const [usageTokens, setUsageTokens] = useState<number | null>(null);
  const [authMode, setAuthMode] = useState<'broker' | 'byok'>('broker');
  const clientRef = useRef<GeminiLiveClient | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onPageHide = () => {
      setGeminiApiKey('');
      clientRef.current?.disconnect();
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('pagehide', onPageHide);
      clientRef.current?.disconnect();
    };
  }, [setGeminiApiKey]);

  const consentOk = parentSettings?.geminiVoiceEnabled !== false && Boolean(parentSettings?.geminiConsentGiven);

  const handleStart = async () => {
    setError('');
    if (!consentOk) {
      setError(ar ? 'يجب تفعيل موافقة ولي الأمر من لوحة ولي الأمر أولاً.' : 'Parental consent must be enabled in Parent Dashboard first.');
      return;
    }

    let ephemeralToken: string | undefined;
    let model = parentSettings?.geminiModel ?? 'gemini-3.8-live';

    if (authMode === 'broker') {
      try {
        setStatus('connecting');
        const tok = await fetchEphemeralToken(tokenBrokerUrl);
        ephemeralToken = tok.token;
        if (tok.model) model = tok.model;
      } catch (err: unknown) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'تعذر الاتصال بخادم الرموز الخلفي');
        return;
      }
    }

    const client = new GeminiLiveClient({
      onStatus: setStatus,
      onTranscript: (role, text) => setTranscript((t) => [...t, { role, text }]),
      onError: setError,
      onRemainingSeconds: setRemainingSec,
      onUsage: setUsageTokens,
    });
    clientRef.current = client;
    await client.connect({
      ephemeralToken,
      apiKey: authMode === 'byok' ? geminiApiKey : undefined,
      model,
      lang,
      ageGroup: activeChild?.ageGroup ?? '7-9',
      readingLevel: activeChild?.readingLevel,
      maxSessionMinutes: parentSettings?.geminiMaxSessionMinutes ?? 10,
      functionCallingEnabled: parentSettings?.functionCallingEnabled ?? false,
      helplineNumber: parentSettings?.helplineNumber ?? '16000',
      childId: activeChild?.id ?? 'child-default',
    });
  };

  const handleStop = () => {
    clientRef.current?.disconnect();
    clientRef.current = null;
    setRemainingSec(null);
    if (authMode === 'byok') setGeminiApiKey('');
    setStatus('idle');
  };

  const canStart =
    isOnline &&
    confirmed &&
    consentOk &&
    (authMode === 'broker' ? Boolean(tokenBrokerUrl.trim()) : Boolean(geminiApiKey.trim()));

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
              {ar ? `الموديل: ${parentSettings?.geminiModel ?? 'gemini-3.8-live'} — يتطلب إنترنت` : `Model: ${parentSettings?.geminiModel ?? 'gemini-3.8-live'} — Online only`}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {isOnline ? (ar ? 'متصل بالإنترنت' : 'Online') : ar ? 'غير متاح (أوفلاين)' : 'Unavailable (Offline)'}
        </span>
      </div>

      {/* Mode Switcher: Backend Ephemeral Token vs Manual BYOK */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setAuthMode('broker')}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold ${authMode === 'broker' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-700'}`}
        >
          🔐 {ar ? 'خادم الرموز الخلفي (آمن)' : 'Backend Ephemeral Token (Secure)'}
        </button>
        <button
          type="button"
          onClick={() => setAuthMode('byok')}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold ${authMode === 'byok' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-700'}`}
        >
          🔑 {ar ? 'مفتاح يدوي (BYOK)' : 'Manual Key (BYOK)'}
        </button>
      </div>

      {authMode === 'broker' ? (
        <div>
          <label className="block text-xs font-bold text-slate-600">{ar ? 'رابط وسيط الرموز المؤقتة (Token Broker)' : 'Token Broker URL'}</label>
          <input value={tokenBrokerUrl} onChange={(e) => setTokenBrokerUrl(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <input type="password" value={geminiApiKey} onChange={(e) => setGeminiApiKey(e.target.value)} placeholder={ar ? 'أدخل Gemini API Key هنا...' : 'Enter Gemini API Key...'} className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm" />
          {geminiApiKey && (
            <button type="button" onClick={() => setGeminiApiKey('')} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
              {ar ? 'مسح المفتاح' : 'Clear Key'}
            </button>
          )}
        </div>
      )}

      <div className="rounded-2xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        {ar
          ? '⚠️ إفصاح الخصوصية: يتم إرسال الصوت والسياق التعليمي غير الشخصي (العمر واللغة فقط) إلى Google Gemini عبر الإنترنت. الخدمة مدفوعة وتخضع لحدود الجلسة.'
          : '⚠️ Privacy Notice: Audio and minimal non-personal educational context (age & language only) are sent to Google Gemini online. Usage limits apply.'}
      </div>

      {!consentOk && (
        <div className="flex items-center justify-between rounded-2xl bg-purple-50 p-3 text-xs font-bold text-purple-800">
          <span>{ar ? 'يتطلب تفعيل موافقة ولي الأمر أولاً.' : 'Requires parental consent first.'}</span>
          <button type="button" onClick={() => setRoute('parent')} className="rounded-lg bg-purple-600 px-3 py-1 text-white">
            {ar ? 'لوحة ولي الأمر' : 'Parent Dashboard'}
          </button>
        </div>
      )}

      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        <span>{ar ? 'أوافق على بدء الجلسة الصوتية وإرسال الصوت لـ Google Gemini' : 'I confirm starting the online Gemini voice session'}</span>
      </label>

      {error && <div className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</div>}

      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-b from-purple-50 to-pink-50 p-8">
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full text-5xl shadow-lg transition ${
            status === 'listening' ? 'animate-pulse bg-emerald-500 text-white' : status === 'speaking' ? 'animate-bounce bg-purple-600 text-white' : 'bg-white'
          }`}
        >
          🦉
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700">
          <span>{ar ? `الحالة: ${status}` : `Status: ${status}`}</span>
          {remainingSec !== null && (
            <span className="rounded-full bg-white px-2.5 py-0.5">
              ⏱️ {Math.floor(remainingSec / 60)}:{String(remainingSec % 60).padStart(2, '0')}
            </span>
          )}
          {usageTokens !== null && <span className="rounded-full bg-white px-2.5 py-0.5">Tokens: {usageTokens}</span>}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {status === 'idle' || status === 'disconnected' || status === 'error' ? (
            <button type="button" disabled={!canStart} onClick={handleStart} className="rounded-2xl bg-pink-500 px-6 py-3 font-bold text-white shadow hover:bg-pink-600 disabled:opacity-40">
              🎙️ {ar ? 'ابدأ المحادثة الصوتية' : 'Start Voice Chat'}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  clientRef.current?.setMuted(next);
                }}
                className="rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white"
              >
                {muted ? (ar ? '🔊 إلغاء الكتم' : 'Unmute') : ar ? '🔇 كتم' : 'Mute'}
              </button>
              <button type="button" onClick={() => clientRef.current?.interrupt()} className="rounded-2xl bg-purple-600 px-4 py-2.5 text-sm font-bold text-white">
                ✋ {ar ? 'مقاطعة' : 'Interrupt'}
              </button>
              <button type="button" onClick={handleStop} className="rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white">
                ⏹️ {ar ? 'إنهاء' : 'End'}
              </button>
            </>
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
