'use client';

import { useEffect, useState } from 'react';
import { useLang } from '../lib/i18n';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'bobby_pwa_install_dismissed';

export default function PwaManager() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }

    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    if (isStandalone) return;

    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {
      // ignore storage errors
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  if (!showBanner) return null;

  return (
    <div
      role="region"
      aria-label={ar ? 'تثبيت التطبيق' : 'Install App'}
      className="fixed bottom-4 left-4 z-40 flex max-w-xs items-center gap-3 rounded-2xl border border-orange-200 bg-white/95 p-3 shadow-lg backdrop-blur"
    >
      <img src="/icons/icon-192.svg" alt="" className="h-10 w-10 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-slate-900">
          {ar ? 'ثبّت تطبيق بوبي' : 'Install Bobby App'}
        </p>
        <p className="text-xs text-slate-600">
          {ar ? 'افتحه مباشرة كتطبيق بدون متصفح' : 'Launch directly like a native app'}
        </p>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="shrink-0 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600"
      >
        {ar ? 'تثبيت' : 'Install'}
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label={ar ? 'إغلاق' : 'Dismiss'}
        className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        ✕
      </button>
    </div>
  );
}
