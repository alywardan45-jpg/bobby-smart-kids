import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { db } from '../../database/db';
import { computeLearningSummary, type LearningSummary } from '../../engines/learning';
import { hashPin, isValidPinFormat, verifyPin } from '../../security/pin';
import { exportBackupJson, exportBackupZip, restoreBackupJson } from '../../storage/backup';
import { getStorageUsage } from '../../storage/file-storage';
import { useAppStore } from '../../store/useAppStore';
import type { AgeGroup, ChildProfile } from '../../types/models';

export default function ParentDashboardView() {
  const { lang, activeChild, parentSettings, setActiveChild, setRoute, init, tokenBrokerUrl, setTokenBrokerUrl, geminiApiKey, setGeminiApiKey } = useAppStore();
  const ar = lang === 'ar';
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [summary, setSummary] = useState<LearningSummary | null>(null);
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [storageMb, setStorageMb] = useState('0');
  const [keyDraft, setKeyDraft] = useState(geminiApiKey);

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState<AgeGroup>('7-9');

  const [geminiEnabled, setGeminiEnabled] = useState(parentSettings?.geminiVoiceEnabled ?? true);
  const [geminiConsent, setGeminiConsent] = useState(parentSettings?.geminiConsentGiven ?? false);
  const [geminiModel, setGeminiModel] = useState(parentSettings?.geminiModel ?? 'gemini-4-live');
  const [geminiVoice, setGeminiVoice] = useState(parentSettings?.geminiVoice ?? 'Aoede');
  const [maxSessionMin, setMaxSessionMin] = useState(parentSettings?.geminiMaxSessionMinutes ?? 10);
  const [screenLimit, setScreenLimit] = useState(parentSettings?.dailyScreenTimeMinutes ?? 60);
  const [fcEnabled, setFcEnabled] = useState(parentSettings?.functionCallingEnabled ?? false);
  const [helpline, setHelpline] = useState(parentSettings?.helplineNumber ?? '16000');

  const needsSetup = !parentSettings?.pinHash;

  const loadData = async () => {
    const kids = await db.children.toArray();
    setChildren(kids);
    if (activeChild) {
      setSummary(await computeLearningSummary(activeChild));
    }
    const usage = await getStorageUsage();
    setStorageMb((usage.usedBytes / (1024 * 1024)).toFixed(2));
  };

  useEffect(() => {
    if (unlocked) void loadData();
  }, [unlocked, activeChild]);

  const handleSetupPin = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidPinFormat(pin)) {
      setStatusMsg(ar ? 'يجب أن يكون الرمز من 4 إلى 6 أرقام' : 'PIN must be 4-6 digits');
      return;
    }
    if (pin !== confirmPin) {
      setStatusMsg(ar ? 'الرمزان غير متطابقين' : 'PINs do not match');
      return;
    }
    const hashed = await hashPin(pin);
    await db.parentSettings.update('default', {
      pinHash: hashed,
      pinFailedAttempts: 0,
      pinLockedUntil: 0,
      updatedAt: Date.now(),
    });
    await init();
    setPin('');
    setConfirmPin('');
    setStatusMsg('');
    setUnlocked(true);
  };

  const handleVerifyPin = async (e: FormEvent) => {
    e.preventDefault();
    if (!parentSettings) return;
    if (parentSettings.pinLockedUntil > Date.now()) {
      const mins = Math.ceil((parentSettings.pinLockedUntil - Date.now()) / 60000);
      setStatusMsg(ar ? `تم قفل الدخول مؤقتًا لمدة ${mins} دقيقة` : `Temporarily locked for ${mins} min`);
      return;
    }
    const ok = await verifyPin(pin, parentSettings.pinHash);
    if (ok) {
      await db.parentSettings.update('default', { pinFailedAttempts: 0, pinLockedUntil: 0 });
      await init();
      setStatusMsg('');
      setUnlocked(true);
    } else {
      const nextFails = (parentSettings.pinFailedAttempts ?? 0) + 1;
      const lockedUntil = nextFails >= 5 ? Date.now() + 5 * 60_000 : 0;
      await db.parentSettings.update('default', {
        pinFailedAttempts: nextFails >= 5 ? 0 : nextFails,
        pinLockedUntil: lockedUntil,
      });
      await init();
      setStatusMsg(
        lockedUntil > 0
          ? ar
            ? '5 محاولات خاطئة — تم القفل لمدة 5 دقائق'
            : '5 wrong attempts — locked for 5 minutes'
          : ar
            ? `رمز غير صحيح (${nextFails}/5)`
            : `Incorrect PIN (${nextFails}/5)`,
      );
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-6 text-center shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-900">
          🔒 {needsSetup ? (ar ? 'إنشاء رمز PIN لولي الأمر' : 'Create Parent PIN') : ar ? 'لوحة ولي الأمر' : 'Parent Dashboard'}
        </h2>
        <p className="mt-2 text-xs text-slate-500">
          {ar
            ? 'تنبيه: رمز PIN هو حاجز استخدام محلي لمنع وصول الأطفال العرضي، وليس حماية تشفيرية ضد شخص يملك الجهاز.'
            : 'Note: Parent PIN is a local accidental-access barrier, not cryptographic security against device owners.'}
        </p>

        {needsSetup ? (
          <form onSubmit={handleSetupPin} className="mt-4 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder={ar ? 'أدخل رمزًا جديدًا (4-6 أرقام)' : 'New PIN (4-6 digits)'}
              className="w-full rounded-xl border border-slate-200 px-4 py-2 text-center"
              required
            />
            <input
              type="password"
              inputMode="numeric"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              placeholder={ar ? 'تأكيد الرمز' : 'Confirm PIN'}
              className="w-full rounded-xl border border-slate-200 px-4 py-2 text-center"
              required
            />
            <button type="submit" className="w-full rounded-xl bg-slate-900 py-2.5 font-bold text-white">
              {ar ? 'حفظ الرمز والدخول' : 'Save PIN & Enter'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyPin} className="mt-4 flex gap-2">
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="PIN"
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-center"
              required
            />
            <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2 font-bold text-white">
              {ar ? 'دخول' : 'Unlock'}
            </button>
          </form>
        )}
        {statusMsg && <p className="mt-3 text-xs font-bold text-rose-600">{statusMsg}</p>}

        {!needsSetup && !showForgot && (
          <button type="button" onClick={() => { setShowForgot(true); setConfirmWipe(false); }} className="mt-4 text-xs font-bold text-slate-400 underline hover:text-slate-600">
            {ar ? 'نسيت رمز PIN؟' : 'Forgot PIN?'}
          </button>
        )}

        {showForgot && (
          <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-start">
            <p className="text-xs font-bold text-rose-800">
              {ar
                ? '⚠️ إعادة تعيين الرمز تمسح كل بيانات التطبيق نهائيًا (ملفات الأطفال، التقدم، النقاط، المحادثات) وترجّعه لحالته الأولى — وحماية لكي لا يستطيع الطفل تصفير الرمز بنفسه. بعد المسح ستنشئ رمزًا جديدًا.'
                : '⚠️ Resetting the PIN permanently wipes ALL app data (child profiles, progress, points, chats) and restores factory state — so a child cannot reset it themselves. You will create a new PIN afterwards.'}
            </p>
            <div className="mt-3 flex justify-center gap-2">
              <button type="button" onClick={() => { setShowForgot(false); setConfirmWipe(false); }} className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                {ar ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={wiping}
                onClick={async () => {
                  if (!confirmWipe) {
                    setConfirmWipe(true);
                    return;
                  }
                  setWiping(true);
                  try {
                    await db.delete();
                    location.reload();
                  } catch {
                    setWiping(false);
                    setStatusMsg(ar ? 'تعذر المسح — أعد المحاولة' : 'Wipe failed — try again');
                  }
                }}
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white ${confirmWipe ? 'bg-rose-600' : 'bg-rose-300'} disabled:opacity-50`}
              >
                {wiping ? (ar ? 'جاري المسح…' : 'Wiping…') : confirmWipe ? (ar ? 'متأكد — امسح كل شيء' : 'Sure — wipe everything') : (ar ? 'مسح البيانات وإعادة التعيين' : 'Wipe data & reset PIN')}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const handleAddChild = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const child: ChildProfile = {
      id: `child_${Date.now()}`,
      name: newName.trim(),
      avatar: '🦉',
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
    setStatusMsg(ar ? 'تم حفظ إعدادات ولي الأمر بنجاح ✅' : 'Parental settings saved ✅');
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">👨‍👩‍👧 {ar ? 'لوحة تحكم ولي الأمر' : 'Parent Dashboard'}</h2>
          <p className="text-xs text-slate-500">
            {ar ? `المساحة المستخدمة محليًا: ${storageMb} MB (IndexedDB)` : `Local storage used: ${storageMb} MB (IndexedDB)`}
          </p>
        </div>
        <button type="button" onClick={() => setRoute('content')} className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-bold text-white">
          📝 {ar ? 'إدارة المحتوى المحلي' : 'Manage Local Content'}
        </button>
      </div>

      {/* Child Profiles */}
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="mb-3 font-extrabold text-slate-900">👶 {ar ? 'ملفات الأطفال' : 'Child Profiles'}</h3>
        <div className="mb-4 flex flex-wrap gap-2">
          {children.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveChild(c)}
              className={`rounded-2xl px-4 py-2 text-sm font-bold ${
                activeChild?.id === c.id ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {c.avatar} {c.name} ({c.ageGroup})
            </button>
          ))}
        </div>
        <form onSubmit={handleAddChild} className="flex flex-wrap gap-2">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={ar ? 'اسم طفل جديد...' : 'New child name...'} className="rounded-xl border border-slate-200 px-4 py-2 text-sm" />
          <select value={newAge} onChange={(e) => setNewAge(e.target.value as AgeGroup)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value="4-6">4-6</option>
            <option value="7-9">7-9</option>
            <option value="10-12">10-12</option>
          </select>
          <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">
            ➕ {ar ? 'إضافة طفل' : 'Add Child'}
          </button>
        </form>
      </div>

      {/* Reports */}
      {summary && (
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-extrabold text-slate-900">📊 {ar ? 'تقارير التقدم والمهارات (IndexedDB)' : 'Progress & Skills Report'}</h3>
          <div className="mb-4 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-amber-50 p-3">
              <div className="text-xs text-slate-600">{ar ? 'النقاط' : 'Points'}</div>
              <div className="text-xl font-black text-amber-600">{activeChild?.points ?? 0} ⭐</div>
            </div>
            <div className="rounded-2xl bg-orange-50 p-3">
              <div className="text-xs text-slate-600">{ar ? 'القصص المكتملة' : 'Stories Completed'}</div>
              <div className="text-xl font-black text-orange-600">{summary.completedStories}</div>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-3">
              <div className="text-xs text-slate-600">{ar ? 'متوسط الاختبارات' : 'Avg Quiz Score'}</div>
              <div className="text-xl font-black text-emerald-600">{summary.averageQuizScore}%</div>
            </div>
            <div className="rounded-2xl bg-sky-50 p-3">
              <div className="text-xs text-slate-600">{ar ? 'الألعاب المكتملة' : 'Games Played'}</div>
              <div className="text-xl font-black text-sky-600">{summary.gamesPlayed}</div>
            </div>
          </div>
          <div className="space-y-3">
            {summary.skills.map((s) => (
              <div key={s.labelEn}>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span>{ar ? s.labelAr : s.labelEn}</span>
                  <span>{s.percent}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-purple-600" style={{ width: `${s.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Parental Controls */}
      <div className="space-y-3 rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="font-extrabold text-slate-900">🛡️ {ar ? 'الرقابة الأسرية وإعدادات المساعد الصوتي' : 'Parental Controls & Voice Assistant Settings'}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={geminiEnabled} onChange={(e) => setGeminiEnabled(e.target.checked)} />
            <span>{ar ? 'تفعيل المساعد الصوتي' : 'Enable Voice Assistant'}</span>
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={geminiConsent} onChange={(e) => setGeminiConsent(e.target.checked)} />
            <span>{ar ? 'موافقة ولي الأمر على إرسال الصوت للخدمة السحابية' : 'Parental consent to send audio to the cloud service'}</span>
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={fcEnabled} onChange={(e) => setFcEnabled(e.target.checked)} />
            <span>{ar ? 'السماح بقراءة الكتب/القصص عبر Function Calling' : 'Allow read-only Function Calling'}</span>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-slate-600">{ar ? 'الموديل الصوتي' : 'Voice model ID'}</label>
            <input value={geminiModel} onChange={(e) => setGeminiModel(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" spellCheck={false} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">{ar ? 'اسم الصوت (HD)' : 'HD voice name'}</label>
            <select value={geminiVoice} onChange={(e) => setGeminiVoice(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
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
            <label className="block text-xs font-bold text-slate-600">{ar ? 'عنوان خادم بوبي الآمن' : 'Bobby secure server URL'}</label>
            <input
              value={tokenBrokerUrl}
              onChange={(e) => setTokenBrokerUrl(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              spellCheck={false}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">{ar ? 'مدة الجلسة (دقيقة)' : 'Voice Max (min)'}</label>
            <input type="number" min={1} max={60} value={maxSessionMin} onChange={(e) => setMaxSessionMin(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">{ar ? 'وقت الشاشة اليومي (د)' : 'Screen Time (min)'}</label>
            <input type="number" min={5} max={300} value={screenLimit} onChange={(e) => setScreenLimit(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">{ar ? 'رقم نجدة الطفل' : 'Child Helpline'}</label>
            <input value={helpline} onChange={(e) => setHelpline(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
        </div>

        {/* Optional fallback key — visible to parents only, held in memory, never written to disk */}
        <div className="rounded-2xl bg-slate-50 p-3">
          <label className="block text-xs font-bold text-slate-600">
            {ar ? 'مفتاح بديل (اختياري — يُستخدم فقط إذا تعذر الوصول إلى الخادم)' : 'Fallback key (optional — used only if the server is unreachable)'}
          </label>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {ar
              ? 'يُحفظ في ذاكرة المتصفح المؤقتة فقط ولا يُكتب على القرص ولا يُرسل لأي جهة غير الخدمة نفسها، ويُمسح تلقائيًا عند إغلاق الصفحة. الطريقة الأكثر أمانًا هي وضعه في متغير GEMINI_API_KEY على الخادم.'
              : 'Held in browser memory only — never written to disk, never sent anywhere except the service itself, and wiped when the page closes. The most secure option is setting GEMINI_API_KEY on the server.'}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder={ar ? 'مفتاح اختياري…' : 'Optional key…'}
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => {
                setGeminiApiKey(keyDraft.trim());
                setStatusMsg(keyDraft.trim() ? (ar ? 'تم تخزين المفتاح البديل في الذاكرة ✅' : 'Fallback key held in memory ✅') : ar ? 'تم مسح المفتاح 🧹' : 'Key cleared 🧹');
              }}
              className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white"
            >
              {ar ? 'تطبيق' : 'Apply'}
            </button>
            <button
              type="button"
              onClick={() => {
                setKeyDraft('');
                setGeminiApiKey('');
                setStatusMsg(ar ? 'تم مسح المفتاح من الذاكرة 🧹' : 'Key cleared from memory 🧹');
              }}
              className="rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600"
            >
              {ar ? 'مسح' : 'Clear'}
            </button>
          </div>
        </div>

        <button type="button" onClick={handleSaveSettings} className="rounded-xl bg-purple-600 px-5 py-2 text-sm font-bold text-white">
          {ar ? 'حفظ الإعدادات' : 'Save Settings'}
        </button>
      </div>

      {/* Backup & Restore */}
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">💾 {ar ? 'النسخ الاحتياطي والاستعادة' : 'Backup & Restore'}</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={async () => {
              const json = await exportBackupJson(false);
              downloadBlob(new Blob([json], { type: 'application/json' }), `bobby-backup-${Date.now()}.json`);
              setStatusMsg(ar ? 'تم تصدير JSON بنجاح ✅' : 'JSON exported ✅');
            }}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white"
          >
            ⬇️ {ar ? 'تصدير JSON' : 'Export JSON'}
          </button>
          <button
            type="button"
            onClick={async () => {
              const zip = await exportBackupZip(false);
              downloadBlob(zip, `bobby-backup-${Date.now()}.zip`);
              setStatusMsg(ar ? 'تم تصدير ZIP بنجاح ✅' : 'ZIP exported ✅');
            }}
            className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white"
          >
            📦 {ar ? 'تصدير ZIP' : 'Export ZIP'}
          </button>
          <label className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">
            ⬆️ {ar ? 'استعادة JSON (دمج)' : 'Restore JSON (Merge)'}
            <input
              type="file"
              accept=".json"
              onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const res = await restoreBackupJson(await file.text(), 'merge');
                  await loadData();
                  setStatusMsg(ar ? `تمت استعادة ${res.importedRecords} سجل ✅` : `Restored ${res.importedRecords} records ✅`);
                } catch (err: unknown) {
                  setStatusMsg(err instanceof Error ? err.message : 'Restore failed');
                }
              }}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={async () => {
              await db.messages.clear();
              await db.geminiTranscripts.clear();
              setStatusMsg(ar ? 'تم مسح سجل المحادثات 🧹' : 'Chat history cleared 🧹');
            }}
            className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-600"
          >
            🧹 {ar ? 'مسح سجل المحادثات' : 'Clear Chat History'}
          </button>
        </div>
        {statusMsg && <p className="mt-3 text-sm font-bold text-emerald-700">{statusMsg}</p>}
      </div>
    </div>
  );
}
