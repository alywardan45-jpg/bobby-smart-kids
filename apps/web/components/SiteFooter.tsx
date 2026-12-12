'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLang } from '../lib/i18n';
import Mascot from './Mascot';

type FooterLink = { href: string; label: string; icon: string };

export default function SiteFooter() {
  const { lang, t } = useLang();
  const pathname = usePathname();
  const year = new Date().getFullYear();

  const exploreLinks: FooterLink[] = [
    { href: '/stories', label: t('stories'), icon: '📚' },
    { href: '/books', label: t('books'), icon: '📖' },
    { href: '/games', label: t('games'), icon: '🎮' },
    { href: '/quizzes', label: t('quizzes'), icon: '🧩' },
    { href: '/chat', label: t('chat'), icon: '💬' },

  ];
  const familyLinks: FooterLink[] = [
    { href: '/login', label: t('login'), icon: '🔑' },
    { href: '/register', label: t('register'), icon: '✨' },
  ];

  const renderLink = ({ href, label, icon }: FooterLink) => {
    const current = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        aria-current={current ? 'page' : undefined}
        className={`bobby-footer-link group flex w-fit items-center gap-2 rounded-lg py-1.5 text-sm transition-colors ${current ? 'is-current' : ''}`}
      >
        <span aria-hidden="true" className="text-base transition-transform group-hover:scale-110">{icon}</span>
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <footer className="bobby-footer mt-auto" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="bobby-footer-glow" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 pb-6 pt-10 sm:px-6 md:grid-cols-[1.25fr_.8fr_.9fr] md:gap-12 md:pt-14">
        <section className="max-w-md">
          <Link href="/" className="group mb-4 inline-flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300" aria-label={t('appName')}>
            <span className="bobby-footer-mascot flex h-14 w-14 items-center justify-center rounded-2xl transition-transform group-hover:-rotate-3 group-hover:scale-105">
              <Mascot size={48} />
            </span>
            <span>
              <strong className="block text-lg font-extrabold tracking-tight">{t('appName')}</strong>
              <span className="bobby-footer-kicker mt-0.5 block text-xs font-bold tracking-wider">{lang === 'ar' ? 'نتعلّم ونمرح معًا' : 'LEARN · PLAY · GROW'}</span>
            </span>
          </Link>
          <p className="bobby-footer-muted max-w-sm text-sm leading-7">{t('footerIntro')}</p>
          <Link href="/register" className="bobby-footer-cta mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
            <span aria-hidden="true">🪄</span>{t('footerStart')}<span aria-hidden="true">{lang === 'ar' ? '←' : '→'}</span>
          </Link>
        </section>

        <nav aria-label={lang === 'ar' ? 'استكشف بوبي' : 'Explore Bobby'}>
          <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider">{t('footerExplore')}</h2>
          <div className="grid grid-cols-2 gap-x-3 md:grid-cols-1">{exploreLinks.map(renderLink)}</div>
        </nav>

        <nav aria-label={lang === 'ar' ? 'مساحة الأهل' : 'For parents'}>
          <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider">{t('footerFamily')}</h2>
          <div className="grid gap-0.5">{familyLinks.map(renderLink)}</div>
          <p className="bobby-footer-note mt-4 max-w-xs text-xs leading-6">{t('footerSafetyNote')}</p>
        </nav>
      </div>

      <div className="bobby-footer-bottom">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-4 text-center text-xs sm:px-6 md:flex-row md:text-start">
          <p>© {year} {t('appName')} · {t('footerRights')}</p>
          <Link href="#top" className="bobby-footer-top inline-flex items-center gap-2 rounded-full px-3 py-2 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
            {t('footerTop')} <span aria-hidden="true">↑</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
