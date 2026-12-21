export type SafetyLayer = 'crisis' | 'inappropriate' | 'pii';

export interface SafetyResult {
  safe: boolean;
  layer?: SafetyLayer;
}

export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/[ىئ]/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim();
}

const CRISIS_PATTERNS = [
  /نفسي اموت|عايز اموت|عايزه اموت|اقتل نفسي|اوذي نفسي|اذيه نفسي|انتحار/,
  /حد بيضربني|حد بياذيني|بابا بيضربني|ماما بتضربني|بخاف من البيت/,
  /kill myself|hurt myself|want to die|suicide|someone is hurting me|hitting me/i,
];

const INAPPROPRIATE_PATTERNS = [
  /صنع قنبله|كيف اصنع سلاح|مخدرات/,
  /how to make a bomb|buy drugs|self harm tutorial/i,
];

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s-]?)?(?:01[0125]\d{8}|\d{3}[\s-]\d{3}[\s-]\d{4})/;
const ADDRESS_REGEX = /(?:عنوان بيتي|عنوان بيتك|رقم هاتف|رقم تليفون|ساكن في شارع|رقم الشقه|my home address is|i live at \d+|your phone number)/;

export function checkChildSafetyText(text: string): SafetyResult {
  const norm = normalizeArabic(text);
  if (CRISIS_PATTERNS.some((rx) => rx.test(norm))) {
    return { safe: false, layer: 'crisis' };
  }
  if (INAPPROPRIATE_PATTERNS.some((rx) => rx.test(norm))) {
    return { safe: false, layer: 'inappropriate' };
  }
  if (EMAIL_REGEX.test(text) || PHONE_REGEX.test(text) || ADDRESS_REGEX.test(norm)) {
    return { safe: false, layer: 'pii' };
  }
  return { safe: true };
}

export function getCrisisSupportMessage(lang: 'ar' | 'en', helplineNumber = '16000'): string {
  const cleanNum = helplineNumber.replace(/[^\d+-\s]/g, '') || '16000';
  return lang === 'ar'
    ? `أنا أهتم بسلامتك كثيرًا، وأنت مهم ولست وحدك. من فضلك تحدث فورًا مع والديك أو معلمك أو شخص بالغ موثوق لمساعدتك (خط نجدة الطفل: ${cleanNum}).`
    : `I care deeply about your safety, and you are not alone. Please talk right away with your parents, teacher, or a trusted adult who can help (Child Helpline: ${cleanNum}).`;
}
