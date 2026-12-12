'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLang } from '../../lib/i18n';
import { apiFetch, CookieAuthResponse } from '../../lib/api';
import { notifyAuthChanged } from '../../components/SiteHeader';
import { Card, Field, BigButton, ErrorState } from '../../components/ui';
import Mascot from '../../components/Mascot';

export default function LoginPage() {
  const { t, lang } = useLang();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const tokens = await apiFetch<CookieAuthResponse>('/auth/login', { method: 'POST', body: { email, password }, public: true });
      const staffRoles = ['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'];
      if (staffRoles.includes(tokens.user.role)) {
        await apiFetch('/auth/logout', { method: 'POST', body: {} }).catch(() => undefined);
        setError(lang === 'en' ? 'Staff accounts must use the separate admin portal.' : 'حسابات الموظفين تستخدم بوابة الإدارة المنفصلة.');
        return;
      }
      if (tokens.user.role !== 'PARENT') {
        await apiFetch('/auth/logout', { method: 'POST', body: {} }).catch(() => undefined);
        setError(lang === 'en' ? 'This account cannot use the parent portal.' : 'هذا الحساب غير مخصص لبوابة الوالدين.');
        return;
      }
      try { sessionStorage.removeItem('bobby-child-id'); } catch { /* ignore */ }
      notifyAuthChanged();
      router.push('/parent');
    } catch (err: any) {
      setError(err?.message ?? t('error'));
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="flex justify-center"><Mascot size={96} /></div>
      <Card>
        <h1 className="mb-4 text-center text-2xl font-extrabold text-grape">{t('login')}</h1>
        {error && <div className="mb-4"><ErrorState message={error} /></div>}
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('email')} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" dir="ltr" />
          <Field label={t('password')} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          <BigButton type="submit" tone="grape" disabled={busy}>{busy ? t('loading') : t('login')}</BigButton>
        </form>
        <p className="mt-4 text-center">{t('noAccount')} <Link className="font-bold text-brand" href="/register">{t('register')}</Link></p>
        <p className="mt-4 border-t border-sand pt-4 text-center text-sm text-gray-600">
          {lang === 'en' ? 'Staff and administrators sign in through the' : 'دخول الموظفين والإدارة من'}{' '}
          <Link className="font-bold text-grape underline" href="/admin/login">{lang === 'en' ? 'separate admin portal' : 'بوابة الإدارة المنفصلة'}</Link>.
        </p>
      </Card>
      {process.env.NEXT_PUBLIC_SHOW_DEMO_HINTS === 'true' && (
        <p className="mt-4 text-center text-sm text-gray-500">
          {t('demoAccounts')}: <span dir="ltr">parent@bobby.local / Parent123!</span> · <span dir="ltr">admin@bobby.local / Admin123!</span>
        </p>
      )}
    </div>
  );
}
