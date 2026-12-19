import type { Lang } from '../types/models';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Arabic-Indic digits for Arabic UI, plain digits for English. */
export const localizeDigits = (value: number | string, lang: Lang): string =>
  lang === 'ar' ? String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]) : String(value);
