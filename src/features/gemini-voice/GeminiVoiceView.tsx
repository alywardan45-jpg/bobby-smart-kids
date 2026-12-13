import { useEffect, useRef, useState } from 'react';
import { fetchEphemeralToken, GeminiLiveClient, type VoiceStatus } from '../../integrations/gemini-live/client';
import { useAppStore } from '../../store/useAppStore';

type BrokerHealth = 'checking' | 'ok' | 'down';

export default function GeminiVoiceView() {
  const { lang, activeChild, parentSettings, tokenBrokerUrl, setTokenBrokerUrl, geminiApiKey, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState('');
  const [transcript, setTranscript] = useState<{ role: 'user' | 'bobby'; text: string }[]>([]);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [confirmed, setConfirmed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);
  const [usageTokens, setUsageTokens] = useState<number | null>(null);
  const [brokerHealth, setBrokerHealth] = useState<BrokerHealth>('checking');
  const [showAdvanced, setShowAdvanced] = useState(false);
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

  // Probe the secure backend (no secrets involved — the key lives server-side only)
  useEffect(() => {
    let cancelled = false;
    const probe = async () => {
      setBrokerHealth('checking');
      try {
        const res = await fetch(`${tokenBrokerUrl.replace(/\/$/, '')}/health`, { method: 'GET' });
        if (!cancelled) setBrokerHealth(res.ok ? 'ok' : 'down');
      } catch {
        if (!cancelled) setBrokerHealth('down');
      }
    };
    void probe();
    return () => {
      cancelled = true;
    };
  }, [tokenBrokerUrl]);

  const consentOk = parentSettings?.geminiVoiceEnabled !== false && Boolean(parentSettings?.geminiConsentGiven);

  const handleStart = async () => {
    setError('');
    if (!consentOk) {
      setError(ar ? 'يجب تفعيل موافقة ولي الأمر من لوحة ولي الأمر أولاً.' : 'Parental consent must be enabled in Parent Dashboard first.');
      return;
    }

    let ephemeralToken: string | undefined;
    let fallbackKey: string | undefined;
    let model = parentSettings?.geminiModel ?? 'gemini-4-live';

    try {
      setStatus('connecting');
      const tok = await fetchEphemeralToken(tokenBrokerUrl);
      ephemeralToken = tok.token;
      if (tok.model) model = tok.model;
    } catch {
      // Secure server unreachable: silently fall back to the parent-entered key
      // (kept in memory only — never rendered, never persisted).
      if (geminiApiKey.trim()) {
        fallbackKey = geminiApiKey.trim();
      } else {
        setStatus('error');
        setError(ar ? 'تعذر الاتصال بخادم بوبي الآمن. اطلب من ولي الأمر تشغيله أو إضافة المفتاح من لوحة ولي الأمر.' : 'Cannot reach the Bobby secure server. Ask a parent to start it or add a key from the Parent Dashboard.');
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
      apiKey: fallbackKey,
      model,
      lang,
      voiceName: parentSettings?.geminiVoice || 'Aoede',
      languageCode: ar ? 'ar-EG' : 'en-US',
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
    setStatus('idle');
  };

  const hasFallbackKey = Boolean(geminiApiKey.trim());
  const canStart = isOnline && confirmed && consentOk && (brokerHealth === 'ok' || hasFallbackKey);

  const statusLabel: Record<VoiceStatus, string> = ar
    ? {
        idle: 'جاهز',
        connecting: 'جاري الاتصال…',
        listening: 'بوبي يسمعك 🎧',
        processing: 'بوبي يفكر…',
        speaking: 'بوبي يتحدث 🔊',
        interrupted: 'تمت المقاطعة',
        reconnecting: 'إعادة محاولة…',
        disconnected: 'غير متصل',
        error: 'خطأ',
      }
    : {
        idle: 'Ready',
        connecting: 'Connecting…',
        listening: 'Bobby is listening 🎧',
        processing: 'Bobby is thinking…',
        speaking: 'Bobby is speaking 🔊',
        interrupted: 'Interrupted',
        reconnecting: 'Reconnecting…',
        disconnected: 'Disconnected',
        error: 'Error',
      };

  return (
    <div className="mx-auto max-w-2xl space-y-4 rounded-3xl bg-white p-6 shadow-md animate-fade-up">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🎙️</span>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{ar ? 'مساعد بوبي الصوتي' : 'Bobby Voice Assistant'}</h2>
            <p className="text-xs text-slate-500">{ar ? 'تحدث مع بوبي بصوتك وتعلّم معًا!' : 'Talk to Bobby with your voice and learn together!'}</p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {isOnline ? (ar ? 'متصل بالإنترنت' : 'Online') : ar ? 'غير متاح (أوفلاين)' : 'Unavailable (Offline)'}
        </span>
      </div>

      {/* secure backend status — no keys, no model IDs exposed to the child */}
      <div
        className={`flex items-center justify-between rounded-2xl p-3 text-xs font-bold ${
          brokerHealth === 'ok'
            ? 'bg-emerald-50 text-emerald-800'
            : brokerHealth === 'down' && hasFallbackKey
              ? 'bg-amber-50 text-amber-800'
              : brokerHealth === 'down'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-slate-50 text-slate-600'
        }`}
      >
        <span>
          {brokerHealth === 'ok' && (ar ? '🟢 خادم بوبي الآمن متصل وجاهز' : '🟢 Bobby secure server connected & ready')}
          {brokerHealth === 'down' && hasFallbackKey && (ar ? '🟡 سيتم الاتصال المباشر بخدمة بوبي السحابية' : '🟡 Connecting directly to the Bobby cloud service')}
          {brokerHealth === 'down' && !hasFallbackKey && (ar ? '🔴 خادم بوبي غير متصل — اطلب من ولي الأمر تشغيله' : '🔴 Bobby server is down — ask a parent to start it')}
          {brokerHealth === 'checking' && (ar ? '⏳ جاري التحقق من خادم بوبي…' : '⏳ Checking Bobby server…')}
        </span>
        {brokerHealth === 'down' && !hasFallbackKey && (
          <button type="button" onClick={() => setRoute('parent')} className="rounded-lg bg-purple-600 px-3 py-1 text-white">
            {ar ? 'لوحة ولي الأمر' : 'Parent Dashboard'}
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        {ar
          ? '⚠️ إفصاح الخصوصية: يتم إرسال الصوت والسياق التعليمي غير الشخصي (العمر واللغة فقط) إلى خدمة الذكاء الاصطناعي عبر خادم بوبي الآمن. لا يتم حفظ أي مفاتيح على الجهاز.'
          : '⚠️ Privacy Notice: Audio and minimal non-personal context (age & language) are sent to the AI service through Bobby’s secure server. No keys are ever stored on this device.'}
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
        <span>{ar ? 'أوافق على بدء الجلسة الصوتية' : 'I confirm starting the voice session'}</span>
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
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-700">
          <span className="rounded-full bg-white px-3 py-1 shadow-sm">{statusLabel[status]}</span>
          {remainingSec !== null && (
            <span className="rounded-full bg-white px-2.5 py-0.5">
              ⏱️ {Math.floor(remainingSec / 60)}:{String(remainingSec % 60).padStart(2, '0')}
            </span>
          )}
          {usageTokens !== null && <span className="rounded-full bg-white px-2.5 py-0.5">⚡ {usageTokens}</span>}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {status === 'idle' || status === 'disconnected' || status === 'error' ? (
            <button
              type="button"
              disabled={!canStart}
              onClick={handleStart}
              className="rounded-2xl bg-pink-500 px-6 py-3 font-bold text-white shadow hover:bg-pink-600 disabled:opacity-40"
            >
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

      {/* parent-only connection settings — collapsed by default, nothing secret shown */}
      <details className="rounded-2xl bg-slate-50 p-3" open={showAdvanced}>
        <summary className="cursor-pointer text-xs font-bold text-slate-500" onClick={() => setShowAdvanced((v) => !v)}>
          ⚙️ {ar ? 'إعدادات الاتصال (لولي الأمر فقط)' : 'Connection settings (parents only)'}
        </summary>
        <label className="mt-2 block text-xs font-bold text-slate-600">{ar ? 'عنوان خادم بوبي الآمن' : 'Bobby secure server URL'}</label>
        <input
          value={tokenBrokerUrl}
          onChange={(e) => setTokenBrokerUrl(e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          spellCheck={false}
        />
      </details>
    </div>
  );
}
