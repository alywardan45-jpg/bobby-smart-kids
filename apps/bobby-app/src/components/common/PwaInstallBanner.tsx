import { useEffect, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PwaInstallBanner() {
  const { lang } = useAppStore();
  const ar = lang === 'ar';
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Register Service Worker only in http/https contexts (never fail on file://)
    if (
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    }

    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    const ua = navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua) && !/CriOS|FxiOS/i.test(ua);
    if (isIos) setIosHint(true);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  if (dismissed || (!promptEvent && !iosHint)) return null;

  return (
    <div
      role="region"
      aria-label={ar ? 'تثبيت التطبيق' : 'Install App'}
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-orange-200 bg-white/95 p-3 shadow-xl backdrop-blur"
    >
      <img src="./assets/icons/icon-192.png" alt="Bobby" className="h-11 w-11 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-extrabold text-slate-900">
          {ar ? 'ثبّت تطبيق بوبي على هاتفك 📲' : 'Install Bobby App on Your Phone 📲'}
        </div>
        <p className="text-xs text-slate-600">
          {promptEvent
            ? ar
              ? 'يعمل كتطبيق مستقل وبدون إنترنت'
              : 'Works as a standalone offline app'
            : ar
              ? 'اضغط مشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية»'
              : 'Tap Share ⬆️ then "Add to Home Screen"'}
        </p>
      </div>
      {promptEvent && (
        <button
          type="button"
          onClick={async () => {
            await promptEvent.prompt();
            const res = await promptEvent.userChoice;
            if (res.outcome === 'accepted') setPromptEvent(null);
          }}
          className="shrink-0 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white shadow hover:bg-orange-600"
        >
          {ar ? 'تثبيت' : 'Install'}
        </button>
      )}
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={ar ? 'إغلاق' : 'Close'}
        className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
      >
        ✕
      </button>
    </div>
  );
}
