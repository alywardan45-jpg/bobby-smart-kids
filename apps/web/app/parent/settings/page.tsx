'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useLang } from '../../../lib/i18n';
import { apiFetch } from '../../../lib/api';
import { notifyAuthChanged } from '../../../components/SiteHeader';
import { useParentSession } from '../../../lib/guards';
import { Card, Field, BigButton, LoadingState, ErrorState } from '../../../components/ui';

export default function ParentSettingsPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready } = useParentSession();
  const [me, setMe] = useState<any>(null);
  const [displayName, setDisplayName] = useState('');
  const [locale, setLocale] = useState<'ar' | 'en'>('ar');
  const [timezone, setTimezone] = useState('Africa/Cairo');
  const [dailyMinutes, setDailyMinutes] = useState(60);
  const [weeklyReport, setWeeklyReport] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready) return;
    apiFetch<any>('/parents/me', { tokenKind: 'parent' })
      .then((u) => { setMe(u); setDisplayName(u.displayName ?? ''); setLocale(u.parentProfile?.locale ?? 'ar'); setTimezone(u.parentProfile?.timezone ?? 'Africa/Cairo'); })
      .then(() => apiFetch<any>('/parent/settings', { tokenKind: 'parent' }).then((ps) => { setDailyMinutes(ps.dailyScreenTimeMinutes ?? 60); setWeeklyReport(ps.weeklyReport ?? true); }).catch(() => undefined))
      .then(() => apiFetch<any[]>('/auth/sessions', { tokenKind: 'parent' }).then(setSessions).catch(() => setSessions([])))
      .catch((e) => setError(e?.message ?? t('error')));
  }, [ready, t]);

  async function save(e: FormEvent) {
    e.preventDefault(); setMsg(''); setError('');
    try {
      const updated = await apiFetch<any>('/parents/me', { method: 'PATCH', tokenKind: 'parent', body: { displayName, locale, timezone } });
      setMe(updated);
      setMsg(ar ? 'تم حفظ الإعدادات بنجاح ✅' : 'Settings saved ✅');
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function saveParental(e: FormEvent) {
    e.preventDefault(); setMsg(''); setError('');
    try {
      await apiFetch('/parent/settings', { method: 'PATCH', tokenKind: 'parent', body: { dailyScreenTimeMinutes: Number(dailyMinutes), weeklyReport } });
      setMsg(ar ? 'تم حفظ إعدادات السلامة ✅' : 'Safety settings saved ✅');
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function exportData() {
    try {
      const data = await apiFetch<any>('/parents/me/export', { tokenKind: 'parent' });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'bobby-family-export.json'; a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function revokeSession(id: string) {
    try {
      await apiFetch(`/auth/sessions/${id}`, { method: 'DELETE', tokenKind: 'parent' });
      setSessions((s) => s.filter((x) => x.id !== id));
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function revokeAiConsent() {
    if (!window.confirm(ar ? 'إيقاف محادثة الذكاء الاصطناعي لكل الأطفال؟' : 'Disable AI chat for all children?')) return;
    try {
      await apiFetch('/parents/me/consent', { method: 'POST', tokenKind: 'parent', body: { type: 'PARENTAL_CONSENT_AI', granted: false } });
      setMsg(ar ? 'تم إلغاء موافقة الذكاء الاصطناعي ⛔' : 'AI consent revoked ⛔');
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function requestDeletion() {
    if (!window.confirm(ar ? 'طلب حذف بيانات العائلة نهائيًا؟ سيتم إلغاء جلستك.' : 'Request permanent family data deletion? Your session will end.')) return;
    try {
      await apiFetch('/parents/me/request-deletion', { method: 'POST', body: {}, tokenKind: 'parent' });
      try { await apiFetch('/auth/logout', { method: 'POST', body: {} }); } catch { /* already revoked */ }
      if (typeof window !== 'undefined') {
        try { sessionStorage.removeItem('bobby-child-id'); } catch { /* ignore */ }
        localStorage.removeItem('bobby-parent-tokens');
        localStorage.removeItem('bobby-child-tokens');
        localStorage.removeItem('bobby-child-profile');
      }
      notifyAuthChanged();
      window.location.href = '/';
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  if (!ready || !me) return <LoadingState />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-extrabold text-grape">⚙️ {t('parentSettings')}</h1>
      {error && <ErrorState message={error} />}
      {msg && <p className="rounded-xl bg-green-50 border border-green-200 p-3 font-bold text-green-700" role="status">{msg}</p>}
      <Card>
        <form onSubmit={save} className="space-y-4">
          <Field label={t('name')} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <Field label={t('email')} value={me.email} disabled dir="ltr" />
          <label className="block text-start">
            <span className="mb-1 block font-bold">{ar ? 'لغة الواجهة' : 'Interface language'}</span>
            <select value={locale} onChange={(e) => setLocale(e.target.value as 'ar' | 'en')} className="w-full rounded-xl border-2 border-sand bg-white px-4 py-3">
              <option value="ar">العربية (RTL)</option><option value="en">English (LTR)</option>
            </select>
          </label>
          <Field label={ar ? 'المنطقة الزمنية' : 'Timezone'} value={timezone} onChange={(e) => setTimezone(e.target.value)} dir="ltr" />
          <BigButton type="submit" tone="leaf">{ar ? 'حفظ الإعدادات' : 'Save settings'}</BigButton>
        </form>
      </Card>

      <Card>
        <h2 id="safety" className="text-xl font-extrabold">🛡️ {t('safety')}</h2>
        <ul className="mt-3 list-disc space-y-2 ps-6 leading-relaxed">
          <li>{ar ? 'بوبي لا يطلب أبدًا العنوان أو رقم الهاتف أو اسم المدرسة، ولا يكرر المعلومات الشخصية إن كتبها الطفل.' : 'Bobby never asks for address, phone or school, and never repeats personal info a child types.'}</li>
          <li>{ar ? 'لا توجد محادثات عامة أو تواصل مع غرباء في هذا التطبيق.' : 'There is no public chat or stranger contact in this app.'}</li>
          <li>{ar ? 'كل محادثة مع بوبي مُراجَعة آليًا للإجابات غير المناسبة، وتُسجَّل أحداث الإشراف (دون تخزين النص الخام).' : 'Every Bobby chat is auto-moderated for unsafe output; moderation events are logged without storing raw text.'}</li>
          <li>{ar ? 'يمكنك تحديد وقت الاستخدام اليومي لكل طفل من لوحة الأهل.' : 'You control each child’s daily usage limit from the parent dashboard.'}</li>
        </ul>
      </Card>

      <Card>
        <h2 className="text-xl font-extrabold">🛡️ {ar ? 'إعدادات وقت الشاشة والتقارير' : 'Screen time & reports'}</h2>
        <form onSubmit={saveParental} className="mt-3 space-y-4">
          <Field label={ar ? 'الحد اليومي العام (دقائق)' : 'Default daily limit (minutes)'} type="number" min={5} max={480} value={String(dailyMinutes)} onChange={(e) => setDailyMinutes(Number(e.target.value))} />
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" checked={weeklyReport} onChange={(e) => setWeeklyReport(e.target.checked)} className="h-5 w-5 accent-[#FF8A00]" />
            {ar ? 'تقرير أسبوعي عن تقدم الأطفال' : 'Weekly progress report'}
          </label>
          <BigButton type="submit" tone="grape">{ar ? 'حفظ إعدادات السلامة' : 'Save safety settings'}</BigButton>
        </form>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <BigButton tone="ghost" onClick={exportData}>⬇️ {ar ? 'تصدير بيانات العائلة' : 'Export family data'}</BigButton>
          <BigButton tone="berry" onClick={revokeAiConsent}>🤖 {ar ? 'إلغاء موافقة الذكاء الاصطناعي' : 'Revoke AI consent'}</BigButton>
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-extrabold">📱 {ar ? 'الجلسات والأجهزة' : 'Sessions & devices'}</h2>
        {sessions.length === 0 ? <p className="mt-2 text-gray-500">{ar ? 'لا جلسات نشطة مسجلة.' : 'No active sessions listed.'}</p> : (
          <ul className="mt-3 space-y-2">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-4 py-2 font-bold">
                <span className="max-w-[60%] truncate" dir="ltr">{s.userAgent}</span>
                <button onClick={() => revokeSession(s.id)} className="rounded-full bg-white border border-red-200 px-3 py-1 text-sm text-red-600">{ar ? 'إنهاء الجلسة' : 'Revoke'}</button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="!border-2 !border-red-200">
        <h2 className="text-xl font-extrabold text-red-700">{ar ? 'حذف بيانات العائلة' : 'Delete family data'}</h2>
        <p className="mt-2 text-gray-600">{ar ? 'الحذف فوري ونهائي: يبطل كل الجلسات، يمسح ملفات الأطفال، ويحرّر بريدك لتسجيل حساب جديد بنفس البريد.' : 'Deletion is immediate and permanent: all sessions are revoked, child profiles are removed, and your email is freed for a fresh account.'}</p>
        <div className="mt-4"><BigButton tone="berry" onClick={requestDeletion}>{ar ? 'طلب حذف بياناتي' : 'Request my data deletion'}</BigButton></div>
      </Card>
    </div>
  );
}
