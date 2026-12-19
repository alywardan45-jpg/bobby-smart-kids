import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BottomSheet, Button, ChildAvatar, CHILD_AVATARS, MathChallenge } from '../../components/ui';
import { deleteChildCompletely } from '../../database/children';
import { db } from '../../database/db';
import { computeLearningSummary, type LearningSummary } from '../../engines/learning';
import { exportBackupJson, exportBackupZip, restoreBackupJson } from '../../storage/backup';
import { getStorageUsage } from '../../storage/file-storage';
import { useAppStore } from '../../store/useAppStore';
import type { AgeGroup, ChildProfile } from '../../types/models';
import { localizeDigits } from '../../utils/digits';
import { localDayKey } from '../../utils/localDate';
import { buildWeeklyReport, type WeeklyReport } from './weeklyReport';

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-3 rounded-xl px-3 text-sm font-semibold"
      style={{
        minHeight: 'var(--tap-min)',
        backgroundColor: 'var(--surface-2)',
        border: '1px solid var(--line)',
        color: 'var(--ink)',
      }}
    >
      <span className="text-start">{label}</span>
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          width: '44px',
          height: '26px',
          padding: '3px',
          borderRadius: 'var(--radius-pill)',
          backgroundColor: checked ? 'var(--teal-700)' : 'var(--line)',
        }}
      >
        <span
          style={{
            width: '20px',
            height: '20px',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: 'var(--white)',
          }}
        />
      </span>
    </button>
  );
}

export default function ParentDashboardView() {
  const { lang, activeChild, parentSettings, setActiveChild, setRoute, init, tokenBrokerUrl, setTokenBrokerUrl, geminiApiKey, setGeminiApiKey, appTheme, setAppTheme } = useAppStore();
  const ar = lang === 'ar';
  const [unlocked, setUnlocked] = useState(false);
  const [gateOpen, setGateOpen] = useState(true);
  const [summary, setSummary] = useState<LearningSummary | null>(null);
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusIsError, setStatusIsError] = useState(false);
  const [storageMb, setStorageMb] = useState('0');
  const [weekly, setWeekly] = useState<WeeklyReport | null>(null);
  const [keyDraft, setKeyDraft] = useState(geminiApiKey);

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState<AgeGroup>('7-9');
  const [newAvatar, setNewAvatar] = useState<string>('owl');
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editGoal, setEditGoal] = useState(20);
  const [confirmDeleteChild, setConfirmDeleteChild] = useState<ChildProfile | null>(null);
  const [pendingAction, setPendingAction] = useState<
    { type: 'delete-child'; childId: string } | { type: 'import-backup'; json: string } | null
  >(null);

  const [geminiEnabled, setGeminiEnabled] = useState(parentSettings?.geminiVoiceEnabled ?? true);
  const [geminiConsent, setGeminiConsent] = useState(parentSettings?.geminiConsentGiven ?? false);
  const [geminiModel, setGeminiModel] = useState(parentSettings?.geminiModel ?? 'gemini-4-live');
  const [geminiVoice, setGeminiVoice] = useState(parentSettings?.geminiVoice ?? 'Aoede');
  const [maxSessionMin, setMaxSessionMin] = useState(parentSettings?.geminiMaxSessionMinutes ?? 10);
  const [screenLimit, setScreenLimit] = useState(parentSettings?.dailyScreenTimeMinutes ?? 60);
  const [fcEnabled, setFcEnabled] = useState(parentSettings?.functionCallingEnabled ?? false);
  const [helpline, setHelpline] = useState(parentSettings?.helplineNumber ?? '16000');

  const notify = (msg: string, isError = false) => {
    setStatusMsg(msg);
    setStatusIsError(isError);
  };

  const loadData = async () => {
    const kids = await db.children.toArray();
    setChildren(kids);
    if (activeChild) {
      setSummary(await computeLearningSummary(activeChild));
      const [sessions, attempts, progress, books, stories] = await Promise.all([
        db.learningSessions.where('childId').equals(activeChild.id).toArray(),
        db.quizAttempts.where('childId').equals(activeChild.id).toArray(),
        db.readingProgress.where('childId').equals(activeChild.id).toArray(),
        db.books.toArray(),
        db.stories.toArray(),
      ]);
      setWeekly(
        buildWeeklyReport({ sessions, attempts, progress, books, stories }, lang === 'ar' ? 'ar' : 'en'),
      );
    }
    const usage = await getStorageUsage();
    setStorageMb((usage.usedBytes / (1024 * 1024)).toFixed(2));
  };

  useEffect(() => {
    if (unlocked) void loadData();
  }, [unlocked, activeChild, lang]);

  if (!unlocked) {
    return (
      <>
        <div className="mx-auto max-w-md rounded-3xl bg-[var(--surface)] p-6 text-center shadow-sm">
          <h2 className="text-xl font-extrabold text-[var(--ink)]">
            🔒 {ar ? 'بوابة الأهل' : 'Parent Gate'}
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            {ar
              ? 'جاوب على سؤال حسابي بسيط عشان تدخل لوحة الأهل. السؤال بيتغير كل مرة والأرقام بلغتك.'
              : 'Solve a simple arithmetic question to open the parent dashboard. It changes every time.'}
          </p>
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            style={{ marginBlockStart: 'var(--space-4)' }}
            onClick={() => setGateOpen(true)}
          >
            {ar ? 'فتح بوابة الأهل' : 'Open parent gate'}
          </Button>
          <p className="mt-3 text-xs text-[var(--ink-muted)]">
            {ar
              ? 'ملاحظة: دي بوابة استخدام للأطفال، مش حماية تشفيرية ضد شخص يملك الجهاز.'
              : 'Note: this is a child-usage barrier, not cryptographic protection against the device owner.'}
          </p>
        </div>
        <MathChallenge
          open={gateOpen}
          lang={lang}
          title={ar ? 'بوابة الأهل' : 'Parent Gate'}
          onSolved={() => {
            setGateOpen(false);
            setUnlocked(true);
          }}
          onCancel={() => setGateOpen(false)}
        />
      </>
    );
  }

  const handleAddChild = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const child: ChildProfile = {
      id: `child_${Date.now()}`,
      name: newName.trim(),
      avatar: newAvatar,
      ageGroup: newAge,
      readingLevel: newAge === '4-6' ? 'beginner' : newAge === '7-9' ? 'intermediate' : 'advanced',
      preferredLang: lang,
      interests: ['القصص'],
      points: 0,
      level: 1,
      streakDays: 1,
      lastActiveDate: new Date().toISOString().slice(0, 10),
      dailyGoalMinutes: 20,
      createdAt: Date.now(),
    };
    await db.children.add(child);
    setNewName('');
    setActiveChild(child);
    await loadData();
  };

  const saveChildName = async (child: ChildProfile) => {
    const clean = editName.trim().slice(0, 20);
    if (clean) await db.children.update(child.id, { name: clean });
    await db.children.update(child.id, { dailyGoalMinutes: editGoal });
    setEditingChildId(null);
    setEditName('');
    await loadData();
    await init();
  };

  const runPendingAction = async () => {
    const action = pendingAction;
    setPendingAction(null);
    if (!action) return;
    if (action.type === 'delete-child') {
      try {
        await deleteChildCompletely(action.childId);
        if (activeChild?.id === action.childId) {
          const remaining = await db.children.toArray();
          if (remaining[0]) setActiveChild(remaining[0]);
        }
        await init();
        await loadData();
        notify(ar ? 'تم مسح بيانات الطفل ✅' : 'Child data deleted ✅');
      } catch (err: unknown) {
        notify(err instanceof Error ? err.message : 'Delete failed', true);
      }
      return;
    }
    try {
      const res = await restoreBackupJson(action.json, 'merge');
      await loadData();
      notify(ar ? `تمت استعادة ${res.importedRecords} سجل ✅` : `Restored ${res.importedRecords} records ✅`);
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Restore failed', true);
    }
  };

  const handleSaveSettings = async () => {
    if (!parentSettings) return;
    await db.parentSettings.put({
      ...parentSettings,
      dailyScreenTimeMinutes: Math.max(5, screenLimit),
      geminiVoiceEnabled: geminiEnabled,
      geminiConsentGiven: geminiConsent,
      geminiModel: geminiModel.trim() || 'gemini-4-live',
      geminiVoice: geminiVoice.trim() || 'Aoede',
      geminiMaxSessionMinutes: Math.max(1, maxSessionMin),
      functionCallingEnabled: fcEnabled,
      helplineNumber: helpline.trim() || '16000',
      updatedAt: Date.now(),
    });
    await init();
    notify(ar ? 'تم حفظ إعدادات ولي الأمر بنجاح ✅' : 'Parental settings saved ✅');
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportWeeklyJson = () => {
    if (!weekly) return;
    const payload = {
      child: activeChild?.name ?? '',
      generatedAt: new Date().toISOString(),
      report: weekly,
    };
    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      `weekly-report-${localDayKey()}.json`,
    );
    notify(ar ? 'تم تصدير التقرير الأسبوعي.' : 'Weekly report exported.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--ink)]">👨‍👩‍👧 {ar ? 'لوحة تحكم ولي الأمر' : 'Parent Dashboard'}</h2>
          <p className="text-xs text-[var(--ink-muted)]">
            {ar ? `المساحة المستخدمة محليًا: ${storageMb} MB (IndexedDB)` : `Local storage used: ${storageMb} MB (IndexedDB)`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRoute('content')}
          className="rounded-xl bg-[var(--teal-700)] px-4 py-2 text-sm font-bold text-white"
          style={{ minHeight: 'var(--tap-min)' }}
        >
          📝 {ar ? 'إدارة المحتوى المحلي' : 'Manage Local Content'}
        </button>
      </div>

      {statusMsg && (
        <p
          role={statusIsError ? 'alert' : 'status'}
          className="rounded-2xl px-4 py-3 text-sm font-bold"
          style={{
            backgroundColor: 'var(--surface-2)',
            border: `1px solid ${statusIsError ? 'var(--heart-700)' : 'var(--line)'}`,
            color: statusIsError ? 'var(--heart-700)' : 'var(--teal-700)',
          }}
        >
          {statusMsg}
        </p>
      )}

      {/* Child Profiles */}
      <div className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
        <h3 className="mb-3 font-extrabold text-[var(--ink)]">👶 {ar ? 'ملفات الأطفال' : 'Child Profiles'}</h3>
        <ul className="mb-4 flex flex-col gap-2" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {children.map((c) => {
            const active = activeChild?.id === c.id;
            const editing = editingChildId === c.id;
            return (
              <li
                key={c.id}
                className="flex flex-wrap items-center gap-2 rounded-2xl p-2"
                style={{ backgroundColor: active ? 'var(--shelf-100)' : 'var(--surface-2)' }}
              >
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveChild(c)}
                  className="inline-flex items-center gap-2 font-bold"
                  style={{
                    minHeight: 'var(--tap-min)',
                    paddingInline: 'var(--space-2)',
                    borderRadius: 'var(--radius-pill)',
                    color: active ? 'var(--shelf-700)' : 'var(--ink)',
                  }}
                >
                  <ChildAvatar avatar={c.avatar} size={28} />
                  <span>{c.name}</span>
                  <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-muted)' }}>({c.ageGroup})</span>
                  {active && <span aria-hidden="true">✓</span>}
                </button>

                {editing ? (
                  <span className="flex items-center gap-1">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      maxLength={20}
                      aria-label={ar ? 'اسم الطفل' : 'Child name'}
                      className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
                      style={{ minHeight: 'var(--tap-min)' }}
                    />
                    <select
                      value={editGoal}
                      onChange={(e) => setEditGoal(Number(e.target.value))}
                      aria-label={ar ? 'هدف القراءة اليومي بالدقائق' : 'Daily reading goal in minutes'}
                      className="rounded-xl border border-[var(--line)] px-2 py-2 text-sm"
                      style={{ minHeight: 'var(--tap-min)' }}
                    >
                      {[5, 10, 15, 20].map((minutes) => (
                        <option key={minutes} value={minutes}>
                          🎯 {minutes} {ar ? 'دقيقة' : 'min'}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => void saveChildName(c)}
                      className="rounded-xl bg-[var(--teal-700)] px-3 py-2 text-sm font-bold text-white"
                      style={{ minHeight: 'var(--tap-min)' }}
                    >
                      {ar ? 'حفظ' : 'Save'}
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-label={ar ? `تعديل اسم ${c.name}` : `Edit ${c.name}`}
                    onClick={() => {
                      setEditingChildId(c.id);
                      setEditName(c.name);
                      setEditGoal(c.dailyGoalMinutes ?? 20);
                    }}
                    className="rounded-xl bg-[var(--surface)] px-3 py-2 text-sm"
                    style={{ minHeight: 'var(--tap-min)', minWidth: 'var(--tap-min)' }}
                  >
                    ✏️
                  </button>
                )}

                <button
                  type="button"
                  aria-label={ar ? `حذف ${c.name}` : `Delete ${c.name}`}
                  disabled={children.length <= 1}
                  onClick={() => setConfirmDeleteChild(c)}
                  className="rounded-xl bg-[var(--surface)] px-3 py-2 text-sm disabled:opacity-40"
                  style={{ minHeight: 'var(--tap-min)', minWidth: 'var(--tap-min)' }}
                >
                  🗑️
                </button>
              </li>
            );
          })}
        </ul>
        {children.length <= 1 && (
          <p className="mb-3 text-xs font-bold text-[var(--ink-muted)]">
            {ar ? 'مينفعش تمسح آخر طفل متبقي.' : 'The last remaining child cannot be deleted.'}
          </p>
        )}

        <form onSubmit={handleAddChild} className="flex flex-wrap items-center gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            aria-label={ar ? 'اسم طفل جديد' : 'New child name'}
            placeholder={ar ? 'اسم طفل جديد...' : 'New child name...'}
            maxLength={20}
            className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm"
            style={{ minHeight: 'var(--tap-min)' }}
          />
          <select
            value={newAge}
            onChange={(e) => setNewAge(e.target.value as AgeGroup)}
            aria-label={ar ? 'الفئة العمرية' : 'Age group'}
            className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
            style={{ minHeight: 'var(--tap-min)' }}
          >
            <option value="4-6">4-6</option>
            <option value="7-9">7-9</option>
            <option value="10-12">10-12</option>
          </select>
          <span role="group" aria-label={ar ? 'شكل الأفاتار' : 'Avatar'} className="flex gap-1">
            {CHILD_AVATARS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={newAvatar === id}
                aria-label={id}
                onClick={() => setNewAvatar(id)}
                className="inline-flex items-center justify-center"
                style={{
                  width: 'var(--tap-min)',
                  height: 'var(--tap-min)',
                  borderRadius: 'var(--radius-pill)',
                  border: `2px solid ${newAvatar === id ? 'var(--shelf-700)' : 'var(--line)'}`,
                  backgroundColor: newAvatar === id ? 'var(--shelf-100)' : 'var(--surface)',
                }}
              >
                <ChildAvatar avatar={id} size={28} />
              </button>
            ))}
          </span>
          <button
            type="submit"
            className="rounded-xl bg-[var(--teal-700)] px-4 py-2 text-sm font-bold text-white"
            style={{ minHeight: 'var(--tap-min)' }}
          >
            ➕ {ar ? 'إضافة طفل' : 'Add Child'}
          </button>
        </form>
      </div>

      {/* Appearance */}
      <div className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
        <h3 className="mb-3 font-extrabold text-[var(--ink)]">🎨 {ar ? 'المظهر' : 'Appearance'}</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label={ar ? 'وضع الألوان' : 'Color mode'}>
          {([
            ['light', '☀️', ar ? 'فاتح' : 'Light'],
            ['night', '🌙', ar ? 'ليلي' : 'Night'],
          ] as const).map(([mode, icon, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={appTheme === mode}
              onClick={() => setAppTheme(mode)}
              className="rounded-xl px-4 py-2 text-sm font-bold"
              style={{
                minHeight: 'var(--tap-min)',
                backgroundColor: appTheme === mode ? 'var(--shelf-700)' : 'var(--surface-2)',
                color: appTheme === mode ? 'var(--white)' : 'var(--ink)',
                border: '1px solid var(--line)',
              }}
            >
              {icon} {label}
            </button>
          ))}
        </div>
      </div>

      {/* Reports */}
      {summary && (
        <div className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
          <h3 className="mb-4 font-extrabold text-[var(--ink)]">📊 {ar ? 'تقارير التقدم والمهارات (IndexedDB)' : 'Progress & Skills Report'}</h3>
          <div className="mb-4 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="text-xs text-[var(--ink-muted)]">{ar ? 'النقاط' : 'Points'}</div>
              <div className="text-xl font-black" style={{ color: 'var(--shelf-700)' }}>{activeChild?.points ?? 0} ⭐</div>
            </div>
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="text-xs text-[var(--ink-muted)]">{ar ? 'القصص المكتملة' : 'Stories Completed'}</div>
              <div className="text-xl font-black" style={{ color: 'var(--lav-700)' }}>{summary.completedStories}</div>
            </div>
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="text-xs text-[var(--ink-muted)]">{ar ? 'متوسط الاختبارات' : 'Avg Quiz Score'}</div>
              <div className="text-xl font-black" style={{ color: 'var(--mint-700)' }}>{summary.averageQuizScore}%</div>
            </div>
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="text-xs text-[var(--ink-muted)]">{ar ? 'الألعاب المكتملة' : 'Games Played'}</div>
              <div className="text-xl font-black" style={{ color: 'var(--teal-700)' }}>{summary.gamesPlayed}</div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <svg
              role="img"
              aria-label={
                ar
                  ? `مهارات ${activeChild?.name ?? ''}: ${summary.skills.map((s) => `${s.labelAr} ${s.percent}%`).join('، ')}`
                  : `${activeChild?.name ?? ''} skills: ${summary.skills.map((s) => `${s.labelEn} ${s.percent}%`).join(', ')}`
              }
              viewBox="0 0 520 168"
              style={{ width: '100%', height: 'auto', minWidth: '280px', display: 'block', direction: 'ltr' }}
            >
              {summary.skills.map((s, index) => {
                const clamped = Math.min(100, Math.max(0, s.percent));
                const y = 8 + index * 54;
                const barWidth = Math.round((clamped / 100) * 504);
                const barColor = ['var(--shelf-700)', 'var(--lav-700)', 'var(--mint-700)'][index % 3];
                return (
                  <g key={s.labelEn}>
                    <text
                      x={8}
                      y={y + 14}
                      textAnchor="start"
                      style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', fontWeight: 700, fill: 'var(--ink)' }}
                    >
                      {ar ? s.labelAr : s.labelEn}
                    </text>
                    <text
                      x={512}
                      y={y + 14}
                      textAnchor="end"
                      style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', fontWeight: 800, fill: 'var(--ink)' }}
                    >
                      {clamped}%
                    </text>
                    <rect x={8} y={y + 24} width={504} height={18} rx={9} fill="var(--surface-2)" stroke="var(--line)" />
                    <rect x={8} y={y + 24} width={barWidth} height={18} rx={9} fill={barColor} />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* Weekly report (last 7 local days vs the 7 before) */}
      {weekly && (
        <div className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-extrabold text-[var(--ink)]">
              📅 {ar ? 'التقرير الأسبوعي' : 'Weekly report'}
              {activeChild ? ` — ${activeChild.name}` : ''}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportWeeklyJson}
                style={{
                  minHeight: 'var(--tap-min)',
                  paddingInline: 'var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--ink)',
                  fontWeight: 800,
                  fontSize: 'var(--fs-xs)',
                }}
              >
                ⬇️ JSON
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{
                  minHeight: 'var(--tap-min)',
                  paddingInline: 'var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--shelf-700)',
                  color: 'var(--white)',
                  fontWeight: 800,
                  fontSize: 'var(--fs-xs)',
                }}
              >
                🖨️ {ar ? 'اطبع' : 'Print'}
              </button>
            </div>
          </div>

          <svg
            role="img"
            aria-label={
              ar
                ? `دقائق التعلم في آخر ٧ أيام: ${weekly.days.map((d) => `${d.label} ${localizeDigits(d.minutes, lang)}`).join('، ')}`
                : `Learning minutes over the last 7 days: ${weekly.days.map((d) => `${d.label} ${d.minutes}`).join(', ')}`
            }
            viewBox="0 0 520 140"
            style={{ width: '100%', height: 'auto', minWidth: '280px', display: 'block', direction: 'ltr' }}
          >
            {weekly.days.map((day, index) => {
              const maxMinutes = Math.max(1, ...weekly.days.map((d) => d.minutes));
              const barHeight = Math.round((day.minutes / maxMinutes) * 80);
              const x = 12 + index * 72;
              return (
                <g key={day.key}>
                  <rect x={x} y={100 - barHeight} width={48} height={Math.max(2, barHeight)} rx={8} fill="var(--teal-700)" />
                  <text x={x + 24} y={92 - barHeight} textAnchor="middle" style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', fontWeight: 800, fill: 'var(--ink)' }}>
                    {localizeDigits(day.minutes, lang)}
                  </text>
                  <text x={x + 24} y={122} textAnchor="middle" style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', fontWeight: 700, fill: 'var(--ink-muted)' }}>
                    {day.label}
                  </text>
                </g>
              );
            })}
            <line x1={8} y1={100} x2={512} y2={100} stroke="var(--line)" />
          </svg>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="text-xs text-[var(--ink-muted)]">{ar ? 'دقائق هذا الأسبوع' : 'Minutes this week'}</div>
              <div className="text-xl font-black" style={{ color: 'var(--teal-700)' }}>
                {localizeDigits(weekly.totalMinutes, lang)}{' '}
                <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-muted)', fontWeight: 700 }}>
                  {weekly.minutesDelta === 0
                    ? ar ? '= نفس الأسبوع الماضي' : '= same as last week'
                    : weekly.minutesDelta > 0
                      ? ar ? `↑ +${localizeDigits(weekly.minutesDelta, lang)} عن الأسبوع الماضي` : `↑ +${weekly.minutesDelta} vs last week`
                      : ar ? `↓ ${localizeDigits(weekly.minutesDelta, lang)} عن الأسبوع الماضي` : `↓ ${weekly.minutesDelta} vs last week`}
                </span>
              </div>
            </div>
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="text-xs text-[var(--ink-muted)]">{ar ? 'متوسط الاختبارات' : 'Avg quiz score'}</div>
              <div className="text-xl font-black" style={{ color: 'var(--mint-700)' }}>
                {weekly.averageQuizScore === null ? '—' : `${localizeDigits(weekly.averageQuizScore, lang)}%`}
              </div>
            </div>
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="text-xs text-[var(--ink-muted)]">{ar ? 'مكتمل هذا الأسبوع' : 'Completed this week'}</div>
              <div className="text-xl font-black" style={{ color: 'var(--lav-700)' }}>
                {localizeDigits(weekly.completedThisWeek, lang)}
                <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--ink-muted)', fontWeight: 700 }}>
                  {' '}
                  ({ar ? 'الأسبوع الماضي' : 'last week'} {localizeDigits(weekly.completedPreviousWeek, lang)})
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 text-xs font-extrabold text-[var(--ink-muted)]">
              {ar ? 'أكثر ما قرأته هذا الأسبوع' : 'Most read this week'}
            </div>
            {weekly.topItems.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
                {ar ? 'لسه مفيش قراءة هذا الأسبوع — ابدأ قصة وارجع هنا.' : 'No reading yet this week — start a story and come back.'}
              </p>
            ) : (
              <ul className="space-y-2">
                {weekly.topItems.map((item) => (
                  <li key={`${item.itemType}-${item.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-bold" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--ink)' }}>
                    <span className="truncate">{item.completed ? '✅' : '📖'} {item.title}</span>
                    <span style={{ color: 'var(--ink-muted)', fontSize: 'var(--fs-xs)' }}>
                      {item.completed
                        ? ar ? 'مكتملة' : 'completed'
                        : ar ? `صفحة ${localizeDigits(item.page, lang)} من ${localizeDigits(item.total, lang)}` : `page ${item.page} of ${item.total}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Parental Controls */}
      <div className="space-y-3 rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
        <h3 className="font-extrabold text-[var(--ink)]">🛡️ {ar ? 'الرقابة الأسرية وإعدادات المساعد الصوتي' : 'Parental Controls & Voice Assistant Settings'}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleSwitch
            checked={geminiEnabled}
            onChange={setGeminiEnabled}
            label={ar ? 'تفعيل المساعد الصوتي' : 'Enable Voice Assistant'}
          />
          <ToggleSwitch
            checked={geminiConsent}
            onChange={setGeminiConsent}
            label={ar ? 'موافقة ولي الأمر على إرسال الصوت للخدمة السحابية' : 'Parental consent to send audio to the cloud service'}
          />
          <ToggleSwitch
            checked={fcEnabled}
            onChange={setFcEnabled}
            label={ar ? 'السماح بقراءة الكتب/القصص عبر Function Calling' : 'Allow read-only Function Calling'}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">{ar ? 'الموديل الصوتي' : 'Voice model ID'}</label>
            <input
              value={geminiModel}
              onChange={(e) => setGeminiModel(e.target.value)}
              aria-label={ar ? 'الموديل الصوتي' : 'Voice model ID'}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              style={{ minHeight: 'var(--tap-min)' }}
              spellCheck={false}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">{ar ? 'اسم الصوت (HD)' : 'HD voice name'}</label>
            <select
              value={geminiVoice}
              onChange={(e) => setGeminiVoice(e.target.value)}
              aria-label={ar ? 'اسم الصوت (HD)' : 'HD voice name'}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              style={{ minHeight: 'var(--tap-min)' }}
            >
              <option value="Aoede">Aoede (هادئ)</option>
              <option value="Kore">Kore (واضح/حازم)</option>
              <option value="Puck">Puck (حيوي)</option>
              <option value="Zephyr">Zephyr (ناعم)</option>
              <option value="Charon">Charon (إخباري)</option>
              <option value="Fenrir">Fenrir (متوسط)</option>
              <option value="Orus">Orus (واضح)</option>
              <option value="Leda">Leda (شبابي)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">{ar ? 'عنوان خادم بوبي الآمن' : 'Bobby secure server URL'}</label>
            <input
              value={tokenBrokerUrl}
              onChange={(e) => setTokenBrokerUrl(e.target.value)}
              aria-label={ar ? 'عنوان خادم بوبي الآمن' : 'Bobby secure server URL'}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              style={{ minHeight: 'var(--tap-min)' }}
              spellCheck={false}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">{ar ? 'مدة الجلسة (دقيقة)' : 'Voice Max (min)'}</label>
            <input
              type="number"
              min={1}
              max={60}
              value={maxSessionMin}
              onChange={(e) => setMaxSessionMin(Number(e.target.value))}
              aria-label={ar ? 'مدة الجلسة (دقيقة)' : 'Voice Max (min)'}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              style={{ minHeight: 'var(--tap-min)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">{ar ? 'وقت الشاشة اليومي (د)' : 'Screen Time (min)'}</label>
            <input
              type="number"
              min={5}
              max={300}
              value={screenLimit}
              onChange={(e) => setScreenLimit(Number(e.target.value))}
              aria-label={ar ? 'وقت الشاشة اليومي (د)' : 'Screen Time (min)'}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              style={{ minHeight: 'var(--tap-min)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">{ar ? 'رقم نجدة الطفل' : 'Child Helpline'}</label>
            <input
              value={helpline}
              onChange={(e) => setHelpline(e.target.value)}
              aria-label={ar ? 'رقم نجدة الطفل' : 'Child Helpline'}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              style={{ minHeight: 'var(--tap-min)' }}
            />
          </div>
        </div>

        {/* Optional fallback key — visible to parents only, held in memory, never written to disk */}
        <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
          <label className="block text-xs font-bold text-[var(--ink-muted)]">
            {ar ? 'مفتاح بديل (اختياري — يُستخدم فقط إذا تعذر الوصول إلى الخادم)' : 'Fallback key (optional — used only if the server is unreachable)'}
          </label>
          <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
            {ar
              ? 'يُحفظ في ذاكرة المتصفح المؤقتة فقط ولا يُكتب على القرص ولا يُرسل لأي جهة غير الخدمة نفسها، ويُمسح تلقائيًا عند إغلاق الصفحة. الطريقة الأكثر أمانًا هي وضعه في متغير GEMINI_API_KEY على الخادم.'
              : 'Held in browser memory only — never written to disk, never sent anywhere except the service itself, and wiped when the page closes. The most secure option is setting GEMINI_API_KEY on the server.'}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              aria-label={ar ? 'مفتاح بديل اختياري' : 'Optional fallback key'}
              placeholder={ar ? 'مفتاح اختياري…' : 'Optional key…'}
              className="flex-1 rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              style={{ minHeight: 'var(--tap-min)' }}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => {
                setGeminiApiKey(keyDraft.trim());
                notify(keyDraft.trim() ? (ar ? 'تم تخزين المفتاح البديل في الذاكرة ✅' : 'Fallback key held in memory ✅') : ar ? 'تم مسح المفتاح 🧹' : 'Key cleared 🧹');
              }}
              className="rounded-xl bg-[var(--teal-700)] px-4 py-2 text-xs font-bold text-white"
              style={{ minHeight: 'var(--tap-min)' }}
            >
              {ar ? 'تطبيق' : 'Apply'}
            </button>
            <button
              type="button"
              onClick={() => {
                setKeyDraft('');
                setGeminiApiKey('');
                notify(ar ? 'تم مسح المفتاح من الذاكرة 🧹' : 'Key cleared from memory 🧹');
              }}
              className="rounded-xl bg-[var(--surface-2)] px-4 py-2 text-xs font-bold text-[var(--heart-700)]"
              style={{ minHeight: 'var(--tap-min)' }}
            >
              {ar ? 'مسح' : 'Clear'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveSettings}
          className="rounded-xl bg-[var(--teal-700)] px-5 py-2 text-sm font-bold text-white"
          style={{ minHeight: 'var(--tap-min)' }}
        >
          {ar ? 'حفظ الإعدادات' : 'Save Settings'}
        </button>
      </div>

      {/* Backup & Restore */}
      <div className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
        <h3 className="font-bold text-[var(--ink)]">💾 {ar ? 'النسخ الاحتياطي والاستعادة' : 'Backup & Restore'}</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={async () => {
              const json = await exportBackupJson(false);
              downloadBlob(new Blob([json], { type: 'application/json' }), `bobby-backup-${Date.now()}.json`);
              notify(ar ? 'تم تصدير JSON بنجاح ✅' : 'JSON exported ✅');
            }}
            className="rounded-xl bg-[var(--teal-700)] px-4 py-2 text-sm font-bold text-white"
            style={{ minHeight: 'var(--tap-min)' }}
          >
            ⬇️ {ar ? 'تصدير JSON' : 'Export JSON'}
          </button>
          <button
            type="button"
            onClick={async () => {
              const zip = await exportBackupZip(false);
              downloadBlob(zip, `bobby-backup-${Date.now()}.zip`);
              notify(ar ? 'تم تصدير ZIP بنجاح ✅' : 'ZIP exported ✅');
            }}
            className="rounded-xl bg-[var(--lav-700)] px-4 py-2 text-sm font-bold text-white"
            style={{ minHeight: 'var(--tap-min)' }}
          >
            📦 {ar ? 'تصدير ZIP' : 'Export ZIP'}
          </button>
          <label
            className="inline-flex cursor-pointer items-center rounded-xl bg-[var(--mint-700)] px-4 py-2 text-sm font-bold text-white"
            style={{ minHeight: 'var(--tap-min)' }}
          >
            ⬆️ {ar ? 'استعادة JSON (دمج)' : 'Restore JSON (Merge)'}
            <input
              type="file"
              accept=".json"
              onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                setPendingAction({ type: 'import-backup', json: await file.text() });
              }}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={async () => {
              await db.messages.clear();
              await db.geminiTranscripts.clear();
              notify(ar ? 'تم مسح سجل المحادثات 🧹' : 'Chat history cleared 🧹');
            }}
            className="rounded-xl bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--heart-700)]"
            style={{ minHeight: 'var(--tap-min)' }}
          >
            🧹 {ar ? 'مسح سجل المحادثات' : 'Clear Chat History'}
          </button>
        </div>
      </div>

      {/* Explicit delete confirmation */}
      <BottomSheet
        open={Boolean(confirmDeleteChild)}
        onClose={() => setConfirmDeleteChild(null)}
        title={ar ? 'تأكيد الحذف' : 'Confirm deletion'}
        closeLabel={ar ? 'إلغاء' : 'Cancel'}
      >
        <p style={{ fontWeight: 800, fontSize: 'var(--fs-md)', color: 'var(--ink)' }}>
          {ar
            ? `هيتمسح تقدم ${confirmDeleteChild?.name ?? ''} ونجومه وكل بياناته. مفيش رجوع.`
            : `${confirmDeleteChild?.name ?? ''}'s progress, stars and data will be deleted. This cannot be undone.`}
        </p>
        <div className="flex gap-2" style={{ marginBlockStart: 'var(--space-4)' }}>
          <Button
            variant="primary"
            className="flex-1"
            style={{ backgroundColor: 'var(--heart-700)' }}
            onClick={() => {
              const child = confirmDeleteChild;
              setConfirmDeleteChild(null);
              if (child) setPendingAction({ type: 'delete-child', childId: child.id });
            }}
          >
            {ar ? `امسح بيانات ${confirmDeleteChild?.name ?? ''}` : 'Delete child data'}
          </Button>
          <Button variant="secondary" onClick={() => setConfirmDeleteChild(null)}>
            {ar ? 'إلغاء' : 'Cancel'}
          </Button>
        </div>
      </BottomSheet>

      {/* Parent math gate for destructive actions */}
      <MathChallenge
        open={pendingAction !== null}
        lang={lang}
        title={
          pendingAction?.type === 'delete-child'
            ? ar ? 'تأكيد حذف ملف الطفل' : 'Confirm child deletion'
            : ar ? 'تأكيد استعادة النسخة' : 'Confirm restore'
        }
        onSolved={() => void runPendingAction()}
        onCancel={() => setPendingAction(null)}
      />

      {/* Print-only weekly report (same print pattern as the certificate) */}
      {weekly &&
        createPortal(
          <section className="report-print" aria-hidden="true">
            <div className="certificate-frame">
              <p className="certificate-kicker">{ar ? 'أكاديمية بوبي للتعلم' : 'Bobby Learning Academy'}</p>
              <h2 className="certificate-title">{ar ? 'التقرير الأسبوعي' : 'Weekly Report'}</h2>
              <p className="certificate-name">{activeChild?.name ?? ''}</p>
              <p className="certificate-line">
                {ar
                  ? `${localizeDigits(weekly.totalMinutes, lang)} دقيقة تعلّم · متوسط الاختبارات ${weekly.averageQuizScore === null ? '—' : `${localizeDigits(weekly.averageQuizScore, lang)}%`} · ${localizeDigits(weekly.completedThisWeek, lang)} عنصر مكتمل`
                  : `${weekly.totalMinutes} learning minutes · quiz average ${weekly.averageQuizScore === null ? '—' : `${weekly.averageQuizScore}%`} · ${weekly.completedThisWeek} completed`}
              </p>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>{ar ? 'اليوم' : 'Day'}</th>
                    <th>{ar ? 'الدقائق' : 'Minutes'}</th>
                  </tr>
                </thead>
                <tbody>
                  {weekly.days.map((day) => (
                    <tr key={day.key}>
                      <td>{day.label}</td>
                      <td>{localizeDigits(day.minutes, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {weekly.topItems.length > 0 && (
                <ul className="certificate-list">
                  {weekly.topItems.map((item) => (
                    <li key={`print-${item.itemType}-${item.id}`}>{item.title}</li>
                  ))}
                </ul>
              )}
              <p className="certificate-date">
                {new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-US', { dateStyle: 'long' }).format(new Date())}
              </p>
              <p className="certificate-owl" aria-hidden="true">🦉</p>
            </div>
          </section>,
          document.body,
        )}
    </div>
  );
}
