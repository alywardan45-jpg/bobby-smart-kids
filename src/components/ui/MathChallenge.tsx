import { useState } from 'react';
import { BottomSheet, Button } from '../../components/ui';
import type { Lang } from '../../types/models';
import { localizeDigits } from '../../utils/digits';

interface MathChallengeProps {
  open: boolean;
  lang: Lang;
  title: string;
  onSolved: () => void;
  onCancel: () => void;
}

interface Question {
  a: number;
  b: number;
  answer: number;
  text: (lang: Lang) => string;
}

const makeQuestion = (): Question => {
  const a = 3 + Math.floor(Math.random() * 8);
  const b = 2 + Math.floor(Math.random() * 7);
  const plus = Math.random() > 0.35;
  return {
    a,
    b,
    answer: plus ? a + b : a * b,
    text: (lang) =>
      plus
        ? `${localizeDigits(a, lang)} + ${localizeDigits(b, lang)} = ؟`
        : `${localizeDigits(a, lang)} × ${localizeDigits(b, lang)} = ؟`,
  };
};

const normalizeDigits = (value: string): string =>
  value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/**
 * Simple parent gate for destructive actions: a fresh arithmetic question every
 * time it opens. Digits are localized per language and both numeral systems are
 * accepted on input.
 */
export function MathChallenge({ open, lang, title, onSolved, onCancel }: MathChallengeProps) {
  const ar = lang === 'ar';
  const [question, setQuestion] = useState<Question>(makeQuestion);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);

  // Regenerate the question on every open (render-time state sync, no effect).
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuestion(makeQuestion());
      setValue('');
      setError(false);
    }
  }

  const submit = () => {
    if (Number(normalizeDigits(value)) === question.answer) {
      onSolved();
    } else {
      setError(true);
      setQuestion(makeQuestion());
      setValue('');
    }
  };

  return (
    <BottomSheet open={open} onClose={onCancel} title={title} closeLabel={ar ? 'إلغاء' : 'Cancel'}>
      <p style={{ fontWeight: 800, fontSize: 'var(--fs-md)', color: 'var(--ink)' }}>
        {ar ? 'حل السؤال عشان تأكد إنك ولي الأمر:' : 'Solve this to confirm you are the parent:'}
      </p>
      <p
        aria-live="polite"
        style={{
          fontSize: 'var(--fs-xl)',
          fontWeight: 800,
          color: 'var(--shelf-700)',
          marginBlock: 'var(--space-3)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {question.text(lang)}
      </p>
      <label style={{ display: 'block', fontSize: 'var(--fs-xs)', fontWeight: 800, color: 'var(--ink-muted)' }}>
        {ar ? 'الإجابة' : 'Answer'}
        <input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') submit();
          }}
          inputMode="numeric"
          autoFocus
          style={{
            display: 'block',
            width: '100%',
            minHeight: 'var(--tap-min)',
            marginBlockStart: 'var(--space-1)',
            borderRadius: 'var(--radius-sm)',
            border: `2px solid ${error ? 'var(--heart-700)' : 'var(--line)'}`,
            backgroundColor: 'var(--surface-2)',
            color: 'var(--ink)',
            paddingInline: 'var(--space-3)',
            fontSize: 'var(--fs-md)',
            fontWeight: 800,
            textAlign: 'center',
          }}
        />
      </label>
      {error && (
        <p role="alert" style={{ marginBlockStart: 'var(--space-2)', color: 'var(--heart-700)', fontWeight: 800, fontSize: 'var(--fs-sm)' }}>
          {ar ? 'الإجابة مش صح، جرّب السؤال الجديد.' : 'Wrong answer, try the new question.'}
        </p>
      )}
      <div className="flex gap-2" style={{ marginBlockStart: 'var(--space-4)' }}>
        <Button variant="primary" className="flex-1" onClick={submit}>
          {ar ? 'تأكيد' : 'Confirm'}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          {ar ? 'إلغاء' : 'Cancel'}
        </Button>
      </div>
    </BottomSheet>
  );
}
