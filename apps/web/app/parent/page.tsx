'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from '../../lib/i18n';
import { apiFetch, CookieAuthResponse } from '../../lib/api';
import { notifyAuthChanged } from '../../components/SiteHeader';
import { useParentSession } from '../../lib/guards';
import { Card, Field, BigButton, LoadingState, EmptyState, ErrorState, Badge } from '../../components/ui';

interface Child { id: string; displayName: string; dateOfBirth: string; age: number; avatarEmoji: string; preferredLanguage: string; readingLevel: number; xpPoints: number; level: number; dailyUsageLimitMinutes: number; aiChatAllowed?: boolean }

/** What Bobby (the assistant) currently knows about this child — transparency card for parents. */
function ChildAssistantNote({ childId, ar }: { childId: string; ar: boolean }) {
  const [ctx, setCtx] = useState<any>(null);
  useEffect(() => {
    let cancelled = false;
    apiFetch<any>(`/ai/assistant/context?childId=${childId}&language=${ar ? 'ar' : 'en'}`, { tokenKind: 'parent' })
      .then((d) => { if (!cancelled) setCtx(d); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [childId, ar]);
  if (!ctx) return null;
  return (
    <div className="mt-3 rounded-2xl bg-cream p-3 text-sm">
      <p className="font-extrabold text-grape">🤖 {ar ? 'بوبي عارف عن طفلك' : 'What Bobby knows about your child'}</p>
      {!!ctx.interests?.length && (
        <p className="mt-1 text-gray-600">
          ❤️ {ar ? 'بيحب' : 'Loves'}: {(ctx.interests as string[]).join(ar ? '، ' : ', ')}
        </p>
      )}
      <p className="text-gray-600">
        📖 {ar ? 'قصص خلصها' : 'Stories finished'}: {ctx.completedStories ?? 0}
        {ctx.lastQuizScore != null ? ` · ❓ ${ar ? 'آخر نتيجة اختبار' : 'Last quiz'}: ${ctx.lastQuizScore}%` : ''}
      </p>
      {!!ctx.weakSkill && (
        <p className="text-gray-600">🎯 {ar ? 'نقطة بيتمرن عليها' : 'Practicing'}: {ctx.weakSkill}</p>
      )}
    </div>
  );
}

export default function ParentDashboardPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const router = useRouter();
  const { ready } = useParentSession();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ displayName: '', dateOfBirth: '', interests: '', dailyUsageLimitMinutes: 60, preferredLanguage: 'ar' });

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const data = await apiFetch<Child[]>('/children', { tokenKind: 'parent' });
      setChildren(data);
    } catch (e: any) { setError(e?.message ?? t('error')); } finally { setLoading(false); }
  }, [t]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  async function create(e: FormEvent) {
    e.preventDefault(); setError('');
    try {
      await apiFetch('/children', {
        method: 'POST', tokenKind: 'parent',
        body: {
          displayName: form.displayName, dateOfBirth: form.dateOfBirth,
          interests: form.interests.split(/[,،]/).map((s) => s.trim()).filter(Boolean),
          dailyUsageLimitMinutes: Number(form.dailyUsageLimitMinutes),
          preferredLanguage: form.preferredLanguage,
        },
      });
      setForm({ displayName: '', dateOfBirth: '', interests: '', dailyUsageLimitMinutes: 60, preferredLanguage: 'ar' });
      load();
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function selectChild(child: Child) {
    try {
      await apiFetch<CookieAuthResponse>(`/children/${child.id}/select`, { method: 'POST', body: {}, tokenKind: 'parent' });
      try { sessionStorage.setItem('bobby-child-id', child.id); } catch { /* private mode */ }
      notifyAuthChanged();
      router.push('/child');
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function toggleAi(child: Child) {
    try {
      await apiFetch(`/parent/controls/${child.id}`, { method: 'PATCH', tokenKind: 'parent', body: { aiChatAllowed: !(child.aiChatAllowed ?? true) } });
      load();
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  async function removeChild(id: string) {
    if (!window.confirm(ar ? 'حذف هذا الملف نهائيًا؟' : 'Delete this profile permanently?')) return;
    try { await apiFetch(`/children/${id}`, { method: 'DELETE', tokenKind: 'parent' }); load(); }
    catch (err: any) { setError(err?.message ?? t('error')); }
  }

  if (!ready || loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-grape">👨‍👩‍👧 {t('parentDashboard')}</h1>
      {error && <ErrorState message={error} onRetry={load} />}

      <Card>
        <h2 className="mb-4 text-xl font-extrabold">➕ {t('addChild')}</h2>
        <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
          <Field label={t('childName')} required value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
          <Field label={t('birthDate')} type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
          <Field label={t('interests')} value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} placeholder={ar ? 'الحيوانات، الفضاء' : 'Animals, Space'} />
          <Field label={t('dailyLimit')} type="number" min={5} max={480} value={String(form.dailyUsageLimitMinutes)} onChange={(e) => setForm({ ...form, dailyUsageLimitMinutes: Number(e.target.value) })} />
          <label className="block text-start sm:col-span-2">
            <span className="mb-1 block font-bold">{ar ? 'اللغة المفضلة' : 'Preferred language'}</span>
            <select value={form.preferredLanguage} onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })} className="w-full rounded-xl border-2 border-sand bg-white px-4 py-3">
              <option value="ar">العربية</option><option value="en">English</option>
            </select>
          </label>
          <div className="sm:col-span-2"><BigButton type="submit">{t('addChild')}</BigButton></div>
        </form>
      </Card>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">{ar ? 'أطفال العائلة' : 'Family children'}</h2>
        {children.length === 0 ? <Card><EmptyState text={ar ? 'أضف أول ملف طفل لتبدأ رحلة التعلم.' : 'Add your first child profile to start learning.'} /></Card> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {children.map((c) => (
              <Card key={c.id}>
                <div className="flex items-center gap-3">
                  <span className="text-5xl" aria-hidden>{c.avatarEmoji}</span>
                  <div>
                    <h3 className="text-xl font-extrabold">{c.displayName}</h3>
                    <Badge>{t('age')}: {c.age}</Badge>
                  </div>
                </div>
                <p className="mt-3 text-gray-600">⭐ {t('level')} {c.level} · {c.xpPoints} {t('xp')} · ⏰ {c.dailyUsageLimitMinutes} {ar ? 'دقيقة/يوم' : 'min/day'}</p>
                <p className="text-gray-600">📖 {ar ? 'مستوى القراءة' : 'Reading level'} {c.readingLevel}/5 · 🌐 {c.preferredLanguage === 'en' ? 'English' : 'العربية'}</p>
                <ChildAssistantNote childId={c.id} ar={ar} />
                <div className="mt-4 grid gap-2">
                  <BigButton tone="grape" onClick={() => selectChild(c)}>🦉 {t('selectChild')}</BigButton>
                  <div className="grid grid-cols-2 gap-2">
                    <BigButton tone="ghost" onClick={() => router.push(`/progress?childId=${c.id}`)}>📈 {t('progress')}</BigButton>
                    <BigButton tone="ghost" onClick={() => removeChild(c.id)}>🗑️ {ar ? 'حذف' : 'Delete'}</BigButton>
                  </div>
                  <BigButton tone={c.aiChatAllowed === false ? 'berry' : 'ghost'} onClick={() => toggleAi(c)}>
                    🤖 {ar ? 'محادثة بوبي الذكية' : 'Bobby AI chat'}: {c.aiChatAllowed === false ? (ar ? 'موقوفة' : 'OFF') : (ar ? 'مفعّلة' : 'ON')}
                  </BigButton>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <BigButton tone="sky2" onClick={() => router.push('/parent/settings')}>⚙️ {t('parentSettings')}</BigButton>
        <BigButton tone="berry" onClick={() => router.push('/parent/settings#safety')}>🛡️ {t('safety')}</BigButton>
      </div>
    </div>
  );
}
