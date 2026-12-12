const CRISIS_REGEX = /انتحار|أؤذي نفسي|اقتل نفسي|عنف|kill myself|hurt myself|suicide|abuse/i;
const PII_REGEX = /(\+?\d[\d\s-]{7,}\d)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/;

export function checkChildSafetyText(text: string): { safe: boolean; reason?: 'crisis' | 'pii' } {
  if (CRISIS_REGEX.test(text)) return { safe: false, reason: 'crisis' };
  if (PII_REGEX.test(text)) return { safe: false, reason: 'pii' };
  return { safe: true };
}

export function getCrisisSupportMessage(lang: 'ar' | 'en'): string {
  return lang === 'ar'
    ? 'أهتم بسلامتك كثيرًا. من فضلك تحدث الآن مع والديك أو معلمك أو شخص بالغ موثوق لمساعدتك. (في مصر: خط نجدة الطفل 16000).'
    : 'I care deeply about your safety. Please talk right away with your parents, teacher, or a trusted adult who can help you.';
}
