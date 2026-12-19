import { useState } from 'react';
import { BobbyMascot, Button, ChildAvatar, CHILD_AVATARS } from '../../components/ui';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';

/** First-run onboarding. Skipped automatically for families with existing data. */
export default function WelcomeView() {
  const { lang, setLang, activeChild, setShowWelcome, setRoute, init } = useAppStore();
  const ar = lang === 'ar';
  const [name, setName] = useState(activeChild?.name ?? '');
  const [avatar, setAvatar] = useState(activeChild?.avatar ?? 'owl');
  const [busy, setBusy] = useState(false);

  const start = async () => {
    if (!activeChild || busy) return;
    setBusy(true);
    const clean = name.trim().slice(0, 20) || (ar ? 'بطل' : 'Hero');
    await db.children.update(activeChild.id, {
      name: clean,
      avatar,
      preferredLang: lang,
    });
    await db.meta.put({ key: 'welcomeSeen', value: '1' });
    await init();
    setShowWelcome(false);
    setRoute('library');
  };

  return (
    <main
      className="flex min-h-dvh items-center justify-center p-4"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div
        className="bobby-glass w-full"
        style={{
          maxWidth: '520px',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-6)',
          textAlign: 'center',
          backgroundColor: 'var(--surface)',
        }}
      >
        <BobbyMascot mood="happy" size={120} className="mx-auto" />
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 800, color: 'var(--ink)' }}>
          {ar ? 'أهلاً! أنا بوبي 🦉' : "Hi! I'm Bobby 🦉"}
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-muted)', fontWeight: 600 }}>
          {ar ? 'قوللي اسمك واختار شكلك عشان نبدأ المغامرة.' : 'Tell me your name and pick a look to start.'}
        </p>

        <label
          style={{
            display: 'block',
            textAlign: 'start',
            marginBlockStart: 'var(--space-5)',
            fontWeight: 800,
            fontSize: 'var(--fs-sm)',
          }}
        >
          {ar ? 'اسمك إيه؟' : 'What is your name?'}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={20}
            autoFocus
            placeholder={ar ? 'اكتب اسمك هنا' : 'Type your name'}
            style={{
              display: 'block',
              width: '100%',
              minHeight: 'var(--tap-min)',
              marginBlockStart: 'var(--space-2)',
              borderRadius: 'var(--radius-md)',
              border: '2px solid var(--line)',
              backgroundColor: 'var(--surface-2)',
              color: 'var(--ink)',
              paddingInline: 'var(--space-4)',
              fontSize: 'var(--fs-md)',
              fontWeight: 700,
            }}
          />
        </label>

        <fieldset style={{ marginBlockStart: 'var(--space-4)', border: 0, padding: 0 }}>
          <legend style={{ textAlign: 'start', fontWeight: 800, fontSize: 'var(--fs-sm)', marginBlockEnd: 'var(--space-2)' }}>
            {ar ? 'اختار الأفاتار' : 'Pick an avatar'}
          </legend>
          <div className="flex flex-wrap justify-center" style={{ gap: 'var(--space-2)' }}>
            {CHILD_AVATARS.map((id) => {
              const active = avatar === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  aria-label={id}
                  onClick={() => setAvatar(id)}
                  style={{
                    width: 'var(--tap-min)',
                    height: 'var(--tap-min)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 'var(--radius-pill)',
                    border: `3px solid ${active ? 'var(--shelf-700)' : 'var(--line)'}`,
                    backgroundColor: active ? 'var(--shelf-100)' : 'var(--surface)',
                  }}
                >
                  <ChildAvatar avatar={id} size={36} />
                </button>
              );
            })}
          </div>
        </fieldset>

        <div
          role="group"
          aria-label={ar ? 'اختيار اللغة' : 'Language'}
          className="inline-flex items-center"
          style={{
            marginBlockStart: 'var(--space-4)',
            padding: '3px',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: 'var(--surface-2)',
            border: '1px solid var(--line)',
          }}
        >
          {(['ar', 'en'] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => setLang(code)}
              style={{
                minHeight: 'var(--tap-min)',
                minWidth: '64px',
                borderRadius: 'var(--radius-pill)',
                fontWeight: 800,
                backgroundColor: lang === code ? 'var(--shelf-700)' : 'transparent',
                color: lang === code ? 'var(--white)' : 'var(--ink)',
              }}
            >
              {code === 'ar' ? 'عربي' : 'English'}
            </button>
          ))}
        </div>

        <Button
          variant="primary"
          size="lg"
          className="w-full"
          style={{ marginBlockStart: 'var(--space-5)' }}
          onClick={() => void start()}
          disabled={busy || !activeChild}
        >
          {ar ? 'يلا نبدأ! 🚀' : "Let's go! 🚀"}
        </Button>
      </div>
    </main>
  );
}
