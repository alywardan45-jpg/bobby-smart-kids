'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLang } from '../../../lib/i18n';
import { apiFetch, CookieAuthResponse } from '../../../lib/api';
import { notifyAuthChanged } from '../../../components/SiteHeader';
import { Card, Field, BigButton, ErrorState } from '../../../components/ui';
import Mascot from '../../../components/Mascot';

const STAFF_ROLES = ['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'];

export default function AdminLoginPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const session = await apiFetch<CookieAuthResponse>('/auth/login', {
        method: 'POST',
        body: { email, password },
        public: true,
      });
      if (!STAFF_ROLES.includes(session.user.role)) {
        await apiFetch('/auth/logout', { method: 'POST', body: {} }).catch(() => undefined);
        setError(ar ? 'هذه البوابة مخصصة لحسابات الإدارة والموظفين فقط.' : 'This portal is only for administrator and staff accounts.');
        return;
      }
      try { sessionStorage.removeItem('bobby-child-id'); } catch { /* ignore */ }
      notifyAuthChanged();
      router.replace('/admin');
    } catch (err: any) {
      setError(err?.message ?? (ar ? 'تعذر تسجيل الدخول.' : 'Unable to sign in.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="flex justify-center"><Mascot size={96} /></div>
      <Card>
        <p className="mb-2 text-center text-sm font-bold uppercase tracking-wide text-gray-500">{ar ? 'بوابة منفصلة للموظفين' : 'Separate staff portal'}</p>
        <h1 className="mb-4 text-center text-2xl font-extrabold text-grape">🛠️ {ar ? 'دخول الإدارة' : 'Administrator sign in'}</h1>
        {error && <div className="mb-4"><ErrorState message={error} /></div>}
        <form onSubmit={submit} className="space-y-4">
          <Field label={ar ? 'البريد الإلكتروني للعمل' : 'Work email'} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" dir="ltr" />
          <Field label={ar ? 'كلمة المرور' : 'Password'} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          <BigButton type="submit" tone="grape" disabled={busy}>{busy ? (ar ? 'جارٍ التحقق…' : 'Checking…') : (ar ? 'دخول الإدارة' : 'Sign in to admin')}</BigButton>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">{ar ? 'هذه البوابة لا تمنح صلاحية لمجرد الوصول إليها؛ يتحقق الخادم من دور الحساب.' : 'Opening this page grants no privileges; the server verifies the account role.'}</p>
      </Card>
      <p className="mt-4 text-center"><Link className="font-bold text-grape underline" href="/login">{ar ? 'العودة إلى دخول الوالدين' : 'Go to parent sign in'}</Link></p>
    </div>
  );
}
