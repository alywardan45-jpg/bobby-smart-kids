/**
 * Shared helpers for the Playwright E2E scripts.
 */

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Convert Arabic-Indic digits to ASCII digits. */
export const normalizeDigits = (value) =>
  value.replace(/[٠-٩]/g, (digit) => String(AR_DIGITS.indexOf(digit)));

/**
 * Parse a MathChallenge question such as "٧ + ٣ = ؟" or "8 × 4 = ?"
 * and compute the expected answer.
 */
export function parseMathQuestion(text) {
  const match = /([0-9٠-٩]+)\s*([+×])\s*([0-9٠-٩]+)/.exec(text);
  if (!match) return null;
  const a = Number(normalizeDigits(match[1]));
  const b = Number(normalizeDigits(match[3]));
  const op = match[2];
  return {
    a,
    b,
    op,
    answer: op === '+' ? a + b : a * b,
    raw: match[0],
  };
}

/** Read the question inside a MathChallenge dialog and return its parsed value. */
export async function readMathQuestion(dialog) {
  await dialog.waitFor({ timeout: 15000 });
  const text = (await dialog.textContent()) ?? '';
  const parsed = parseMathQuestion(text);
  if (!parsed) throw new Error(`Could not parse math question from dialog: ${text}`);
  return parsed;
}

/**
 * Solve the open MathChallenge dialog (uses ASCII digits; the component accepts
 * both numeral systems). Waits for the dialog to close.
 */
export async function solveMathChallenge(page, dialog, { arabicDigits = false } = {}) {
  const question = await readMathQuestion(dialog);
  const answerText = arabicDigits
    ? String(question.answer).replace(/[0-9]/g, (digit) => AR_DIGITS[Number(digit)])
    : String(question.answer);
  await dialog.locator('input').fill(answerText);
  await dialog.getByRole('button', { name: /^(تأكيد|Confirm)$/ }).click();
  await dialog.waitFor({ state: 'detached', timeout: 10000 }).catch(() => undefined);
  return question;
}

/** Type a wrong answer and return the fresh question shown afterwards. */
export async function submitWrongMathAnswer(dialog) {
  await dialog.waitFor({ timeout: 15000 });
  await dialog.locator('input').fill('999');
  await dialog.getByRole('button', { name: /^(تأكيد|Confirm)$/ }).click();
  await dialog.getByRole('alert').waitFor({ timeout: 5000 });
  return readMathQuestion(dialog);
}
