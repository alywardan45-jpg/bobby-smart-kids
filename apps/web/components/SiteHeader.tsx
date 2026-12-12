'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from '../lib/i18n';
import { apiFetch, fetchChildMe, fetchParentMe } from '../lib/api';
import Mascot from './Mascot';

export default function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const router = useRouter();
  const [parentName, setParentName] = useState<string | null>(null);
  const [childProfile, setChildProfile] = useState<any>(null);
  const isChild = Boolean(childProfile);
  const [role, setRole] = useState('');
  const isAdmin = ['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'].includes(role);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('bobby-theme');
      if (saved === 'light') { document.documentElement.classList.add('light-mode'); setTheme('light'); }
    } catch { /* ignore */ }
    const refresh = async () => {
      const [parent, child] = await Promise.all([
        fetchParentMe().catch(() => null),
        fetchChildMe().catch(() => null),
      ]);
      setParentName(parent?.displayName ?? null);
      setRole(parent?.role ?? '');
      setChildProfile(child);
    };
    refresh();
    window.addEventListener('bobby-auth-changed', refresh);
    return () => window.removeEventListener('bobby-auth-changed', refresh);
  }, []);

  const logout = async () => {
    if (isChild && childProfile?.id) {
      try { await apiFetch(`/children/${childProfile.id}/switch`, { method: 'POST', body: {}, tokenKind: 'child' }); } catch { /* child session may already be expired */ }
      try { sessionStorage.removeItem('bobby-child-id'); } catch { /* ignore */ }
      setMenuOpen(false);
      window.dispatchEvent(new Event('bobby-auth-changed'));
      router.push('/parent');
      return;
    }
    try { await apiFetch('/auth/logout', { method: 'POST', body: {} }); } catch { /* cookie session may already be expired */ }
    setMenuOpen(false);
    window.dispatchEvent(new Event('bobby-auth-changed'));
    router.push('/');
  };

  const toggleTheme = () => {
    const rootEl = document.documentElement;
    const next = rootEl.classList.contains('light-mode') ? 'dark' : 'light';
    rootEl.classList.toggle('light-mode', next === 'light');
    try { localStorage.setItem('bobby-theme', next); } catch { /* ignore */ }
    setTheme(next);
  };

  const linkCls = 'rounded-full px-3 py-1.5 font-bold hover:bg-cream whitespace-nowrap';
  const closeMenu = () => setMenuOpen(false);
  const navLinks = isChild ? (
    <>
      <Link className={linkCls} href="/child" onClick={closeMenu}>{t('home')}</Link>
      <Link className={linkCls} href="/stories" onClick={closeMenu}>{t('stories')}</Link>
      <Link className={linkCls} href="/books" onClick={closeMenu}>{t('books')}</Link>
      <Link className={linkCls} href="/quizzes" onClick={closeMenu}>{t('quizzes')}</Link>
      <Link className={linkCls} href="/games" onClick={closeMenu}>{t('games')}</Link>
      <Link className={linkCls} href="/chat" onClick={closeMenu}>{t('chat')}</Link>
      <Link className={linkCls} href="/rewards" onClick={closeMenu}>{lang === 'ar' ? 'جوائزي' : 'My rewards'}</Link>
    </>
  ) : isAdmin ? (
    <Link className={linkCls} href="/admin" onClick={closeMenu}>{t('admin')}</Link>
  ) : parentName ? (
    <>
      <Link className={linkCls} href="/parent" onClick={closeMenu}>{t('parentDashboard')}</Link>
      <Link className={linkCls} href="/parent/settings" onClick={closeMenu}>{t('parentSettings')}</Link>
    </>
  ) : null;

  return (
    <header className="sticky top-0 z-40 mb-6 border-b border-sand bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-3 py-2 sm:px-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-grape text-base sm:text-lg" onClick={() => setMenuOpen(false)}>
          <Mascot size={34} /> <span className="whitespace-nowrap">{t('appName')}</span>
        </Link>

        {/* Desktop nav */}
        <nav className="mx-2 hidden flex-wrap items-center gap-1 text-sm md:flex lg:text-base" aria-label="Main">
          {navLinks}
        </nav>

        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <button onClick={toggleTheme} className="rounded-full bg-badge px-2.5 py-1.5 text-base font-bold sm:px-3" aria-label="Toggle light or dark mode" title={theme === 'dark' ? 'وضع نهاري' : 'الوضع الليلي المريح'}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="rounded-full bg-badge px-2.5 py-1.5 text-sm font-bold sm:px-3 sm:text-base" aria-label="Switch language">
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
          {parentName ? (
            <>
              <span className="hidden max-w-[110px] truncate font-bold lg:inline">{isChild ? childProfile?.displayName : parentName}</span>
              <button onClick={logout} className="hidden rounded-full bg-brand px-3 py-1.5 text-sm font-bold text-white sm:block sm:text-base">{isChild ? t('switchChild') : t('logout')}</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="hidden rounded-full bg-cream px-3 py-1.5 text-sm font-bold text-grape border border-sand sm:block sm:text-base">{t('login')}</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="hidden rounded-full bg-brand px-3 py-1.5 text-sm font-bold text-white sm:block sm:text-base">{t('register')}</Link>
            </>
          )}
          <button
            className="rounded-full border border-sand bg-cream px-3 py-1.5 text-lg font-bold md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <nav className="border-t border-sand px-4 py-3 md:hidden" aria-label="Mobile">
          <div className="flex flex-wrap items-center gap-1 text-base">{navLinks}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {parentName ? (
              <>
                <span className="w-full font-bold">{isChild ? childProfile?.displayName : parentName}</span>
                <button onClick={logout} className="rounded-full bg-brand px-4 py-2 font-bold text-white">{isChild ? t('switchChild') : t('logout')}</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-full bg-cream px-4 py-2 font-bold text-grape border border-sand">{t('login')}</Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-full bg-brand px-4 py-2 font-bold text-white">{t('register')}</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

export function notifyAuthChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('bobby-auth-changed'));
}
