'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from '../../lib/i18n';
import { apiFetch, fetchParentMe } from '../../lib/api';
import { Card, Field, BigButton, LoadingState, ErrorState, Badge, EmptyState } from '../../components/ui';

export default function AdminPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const router = useRouter();
  const [role, setRole] = useState<string>('');
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [moderation, setModeration] = useState<any[]>([]);
  const [audit, setAudit] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [storyForm, setStoryForm] = useState({ title: '', description: '', category: 'عام', language: 'ar', contentText: '', coverUrl: '' });

  const load = useCallback(async (staffRole: string) => {
    setError('');
    const isFullAdmin = staffRole === 'ADMIN' || staffRole === 'SUPER_ADMIN';
    const canSeeModeration = isFullAdmin || staffRole === 'MODERATOR';
    try {
      const [ov, us, mo, au, st] = await Promise.all([
        isFullAdmin ? apiFetch('/admin/dashboard', { tokenKind: 'parent' }) : Promise.resolve(null),
        isFullAdmin ? apiFetch<any>('/admin/users?limit=50', { tokenKind: 'parent' }) : Promise.resolve({ items: [] }),
        canSeeModeration ? apiFetch<any>('/admin/moderation?limit=20', { tokenKind: 'parent' }) : Promise.resolve({ items: [] }),
        isFullAdmin ? apiFetch<any>('/admin/audit-logs?limit=20', { tokenKind: 'parent' }) : Promise.resolve({ items: [] }),
        apiFetch<any>('/admin/stories?limit=50', { tokenKind: 'parent' }),
      ]);
      setOverview(ov); setUsers(us.items ?? []); setModeration(mo.items ?? []); setAudit(au.items ?? []); setStories(st.items ?? []);
      setLoaded(true);
    } catch (e: any) {
      if (e?.status === 403 || e?.status === 401) { router.replace('/admin/login'); return; }
      setError(e?.message ?? t('error'));
    }
  }, [router, t]);

  useEffect(() => {
    (async () => {
      const me = await fetchParentMe().catch(() => null);
      const staffRoles = ['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'];
      if (!me || !staffRoles.includes(me.role)) { router.replace('/admin/login'); return; }
      setRole(me.role);
      load(me.role);
    })();
  }, [load, router]);

  async function setUserStatus(id: string, status: string) {
    try {
      await apiFetch(`/admin/users/${id}/status`, { method: 'PATCH', tokenKind: 'parent', body: { status } });
      setMsg(ar ? 'تم تحديث حالة المستخدم ✅' : 'User status updated ✅');
      load(role);
    } catch (e: any) { setError(e?.message ?? t('error')); }
  }

  async function uploadCover(file: File) {
    try {
      const presign = await apiFetch<{ uploadUrl: string; key: string }>('/uploads/presign', {
        method: 'POST', tokenKind: 'parent',
        body: { fileName: file.name, mimeType: file.type || 'image/png', sizeBytes: file.size, purpose: 'story-cover' },
      });
      const put = await fetch(presign.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type || 'image/png' }, body: file });
      if (!put.ok) throw new Error(`Upload failed (${put.status}) — is object storage configured?`);
      setStoryForm((prev) => ({ ...prev, coverUrl: presign.key }));
      setMsg(ar ? 'تم رفع الغلاف بنجاح ✅' : 'Cover uploaded ✅');
      return presign.key;
    } catch (err: any) {
      setError(err?.message ?? t('error'));
      return null;
    }
  }

  async function createStory(e: FormEvent) {
    e.preventDefault();
    try {
      const parts = storyForm.contentText.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
      await apiFetch('/admin/stories', {
        method: 'POST', tokenKind: 'parent',
        body: {
          title: storyForm.title, description: storyForm.description, category: storyForm.category, language: storyForm.language,
          ...(storyForm.coverUrl ? { coverUrl: storyForm.coverUrl } : {}),
          status: 'PUBLISHED', ageMin: 4, ageMax: 9,
          content: parts.map((text, i) => ({ heading: ar ? `الجزء ${i + 1}` : `Part ${i + 1}`, text })),
        },
      });
      setMsg(ar ? 'تم نشر القصة ✅' : 'Story published ✅');
      setStoryForm({ title: '', description: '', category: 'عام', language: 'ar', contentText: '', coverUrl: '' });
      load(role);
    } catch (err: any) { setError(err?.message ?? t('error')); }
  }

  if (!loaded) {
    if (error) return <ErrorState message={error} onRetry={() => load(role)} />;
    return <LoadingState />;
  }

  const isFullAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';
  const canCreateStories = isFullAdmin || role === 'CONTENT_MANAGER';
  const canSeeModeration = isFullAdmin || role === 'MODERATOR';
  const totals = overview?.totals ?? {};

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-grape">🛠️ {ar ? 'لوحة إدارة بوبي' : 'Bobby Admin'}</h1>
      {msg && <p className="rounded-xl bg-green-50 border border-green-200 p-3 font-bold text-green-700" role="status">{msg}</p>}
      {error && <ErrorState message={error} onRetry={() => load(role)} />}

      {isFullAdmin && overview && (
        <>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ['👨‍👩‍👧', ar ? 'الأهل' : 'Parents', totals.parents ?? 0],
              ['🧒', ar ? 'الأطفال' : 'Children', totals.children ?? 0],
              ['📖', ar ? 'القصص' : 'Stories', totals.stories ?? 0],
              ['📚', ar ? 'الكتب' : 'Books', totals.books ?? 0],
              ['❓', ar ? 'الاختبارات' : 'Quizzes', totals.quizzes ?? 0],
              ['🛡️', ar ? 'أحداث إشراف (٧ أيام)' : 'Moderation (7d)', overview.moderationEventsLast7Days ?? 0],
            ].map(([emoji, label, value]) => (
              <Card key={String(label)} className="text-center">
                <div className="text-4xl" aria-hidden>{emoji}</div>
                <p className="text-2xl font-extrabold">{String(value)}</p><p className="text-sm text-gray-600">{String(label)}</p>
              </Card>
            ))}
          </div>

          <Card>
            <h2 className="text-xl font-extrabold">🤖 {ar ? 'استخدام الذكاء الاصطناعي (٧ أيام)' : 'AI usage (last 7 days)'}</h2>
            {(overview.aiUsageLast7Days ?? []).length === 0 ? <p className="mt-2 text-gray-500">{ar ? 'لا استخدام بعد.' : 'No usage yet.'}</p> : (
              <ul className="mt-3 space-y-2">
                {overview.aiUsageLast7Days.map((u: any, i: number) => (
                  <li key={i} className="flex flex-wrap justify-between rounded-xl bg-cream px-4 py-2 font-bold">
                    <span>{u.isMock ? (ar ? 'نموذجي (تجريبي)' : 'Mock (dev)') : (ar ? 'مباشر' : 'Live')}</span>
                    <span>{u.requests} {ar ? 'طلب' : 'requests'} · in {u.tokensIn} / out {u.tokensOut}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}

      {canCreateStories && (
      <Card>
        <h2 className="mb-4 text-xl font-extrabold">📝 {ar ? 'إضافة قصة جديدة' : 'Add a new story'}</h2>
        <form onSubmit={createStory} className="grid gap-4 sm:grid-cols-2">
          <Field label={ar ? 'عنوان القصة' : 'Story title'} required value={storyForm.title} onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })} />
          <Field label={ar ? 'التصنيف' : 'Category'} value={storyForm.category} onChange={(e) => setStoryForm({ ...storyForm, category: e.target.value })} />
          <div className="sm:col-span-2"><Field label={ar ? 'الوصف' : 'Description'} value={storyForm.description} onChange={(e) => setStoryForm({ ...storyForm, description: e.target.value })} /></div>
          <label className="block font-bold sm:col-span-2">
            {ar ? 'نص القصة (افصل الأجزاء بسطر فارغ)' : 'Story text (separate parts with a blank line)'}
            <textarea required value={storyForm.contentText} onChange={(e) => setStoryForm({ ...storyForm, contentText: e.target.value })} rows={5} className="mt-1 w-full rounded-xl border-2 border-sand bg-white px-4 py-3 font-normal" />
          </label>
          <div className="sm:col-span-2">
            <label className="mb-2 block font-bold text-sm">{ar ? 'غلاف القصة (رفع اختياري إلى التخزين)' : 'Story cover (optional storage upload)'}
              <input type="file" accept="image/*" className="mt-1 block w-full rounded-xl border-2 border-dashed border-sand bg-cream px-3 py-2 font-normal"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadCover(f); }} />
            </label>
            <BigButton type="submit" tone="leaf">{ar ? 'نشر القصة' : 'Publish story'}</BigButton>
          </div>
        </form>
        {stories.length > 0 && <p className="mt-3 text-sm text-gray-500">{stories.length} {ar ? 'قصة في النظام' : 'stories in system'}</p>}
      </Card>
      )}

      {isFullAdmin && (
      <Card>
        <h2 className="mb-3 text-xl font-extrabold">👥 {ar ? 'المستخدمون' : 'Users'}</h2>
        {users.length === 0 ? <EmptyState /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-start">
              <thead><tr className="border-b border-sand text-gray-500"><th className="py-2 pe-3">{t('name')}</th><th className="py-2 pe-3">{t('email')}</th><th className="py-2 pe-3">{ar ? 'الدور' : 'Role'}</th><th className="py-2 pe-3">{ar ? 'الحالة' : 'Status'}</th><th className="py-2" /></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-cream">
                    <td className="py-2 pe-3 font-bold">{u.displayName}</td>
                    <td className="py-2 pe-3" dir="ltr">{u.email}</td>
                    <td className="py-2 pe-3">{u.role}</td>
                    <td className="py-2 pe-3"><Badge>{u.status}</Badge></td>
                    <td className="py-2">
                      {u.role === 'PARENT' && (u.status === 'ACTIVE'
                        ? <button onClick={() => setUserStatus(u.id, 'DISABLED')} className="rounded-full bg-red-50 border border-red-200 px-3 py-1 font-bold text-red-600">{ar ? 'تعطيل' : 'Disable'}</button>
                        : <button onClick={() => setUserStatus(u.id, 'ACTIVE')} className="rounded-full bg-green-50 border border-green-200 px-3 py-1 font-bold text-green-700">{ar ? 'تفعيل' : 'Enable'}</button>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {canSeeModeration && (
        <Card>
          <h2 className="mb-3 text-xl font-extrabold">🛡️ {ar ? 'سجل الإشراف' : 'Moderation log'}</h2>
          {moderation.length === 0 ? <EmptyState text={ar ? 'لا أحداث إشراف مسجلة.' : 'No moderation events recorded.'} /> : (
            <ul className="space-y-2">
              {moderation.map((m) => (
                <li key={m.id} className="rounded-xl bg-cream px-4 py-2 font-bold">
                  {m.category} · {m.action} · {m.severity}
                  <span className="block text-xs font-normal text-gray-500">{new Date(m.createdAt).toLocaleString(ar ? 'ar-EG' : 'en-US')}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        )}
        {isFullAdmin && (
        <Card>
          <h2 className="mb-3 text-xl font-extrabold">📋 {ar ? 'سجل التدقيق' : 'Audit log'}</h2>
          {audit.length === 0 ? <EmptyState text={ar ? 'لا إجراءات مدققة بعد.' : 'No audited actions yet.'} /> : (
            <ul className="space-y-2">
              {audit.map((a) => (
                <li key={a.id} className="rounded-xl bg-cream px-4 py-2 font-bold">
                  {a.action} · {a.entity}
                  <span className="block text-xs font-normal text-gray-500">{new Date(a.createdAt).toLocaleString(ar ? 'ar-EG' : 'en-US')}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        )}
      </div>
    </div>
  );
}
