import type { Metadata, Viewport } from 'next';
import { ReactNode } from 'react';
import { LangProvider } from '../lib/i18n';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import BobbyCompanion from '../components/BobbyCompanion';
import BobbyAssistant from '../components/BobbyAssistant';
import PwaManager from '../components/PwaManager';
import './globals.css';

export const metadata: Metadata = {
  title: 'بوبي — مكتبة الأطفال الذكية | Bobby Smart Kids',
  description: 'منصة تعليمية آمنة للأطفال: قصص وكتب وألعاب واختبارات ومساعد صوتي ذكي مع بوبي البومة، بإشراف الأهل.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'بوبي | Bobby',
  },
  icons: {
    icon: '/icons/icon-192.svg',
    apple: '/icons/icon-192.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#FF7A59',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>
        <LangProvider>
          <div id="top" className="site-shell">
            <SiteHeader />
            <BobbyCompanion />
            <BobbyAssistant />
            <PwaManager />
            <main className="site-main mx-auto w-full max-w-6xl px-3 pb-16 sm:px-4">{children}</main>
            <SiteFooter />
          </div>
        </LangProvider>
      </body>
    </html>
  );
}
