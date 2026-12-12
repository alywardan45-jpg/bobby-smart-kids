'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLang } from '../../lib/i18n';
import { apiFetch, CookieAuthResponse } from '../../lib/api';
import { notifyAuthChanged } from '../../components/SiteHeader';
import { Card, Field, BigButton, ErrorState } from '../../components/ui';
import Mascot from '../../components/Mascot';

export default function RegisterPage() {
  const { t, lang } = useLang();
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consentAi, setConsentAi] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await apiFetch<CookieAuthResponse>('/auth/register', { method: 'POST', body: { email, password, displayName, consentAi }, public: true });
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
        <h1 className="mb-4 text-center text-2xl font-extrabold text-grape">{t('register')}</h1>
        {error && <div className="mb-4"><ErrorState message={error} /></div>}
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('name')} required value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" />
          <Field label={t('email')} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" dir="ltr" />
          <Field label={t('password')} type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={consentAi} onChange={(e) => setConsentAi(e.target.checked)} className="mt-1 h-5 w-5 accent-[#FF8A00]" />
            <span>{lang === 'ar' ? 'أوافق على موافقة ولي الأمر لاستخدام بوبي الذكي لطفلي ومعالجة بياناته التعليمية وفق سياسة الخصوصية.' : 'I give parental consent for my child to use Bobby AI chat and for educational data processing per the privacy policy.'}</span>
          </label>
          <BigButton type="submit" disabled={busy}>{busy ? t('loading') : t('createAccount')}</BigButton>
        </form>
        <p className="mt-4 text-center">{t('haveAccount')} <Link className="font-bold text-brand" href="/login">{t('login')}</Link></p>
      </Card>
    </div>
  );
}
