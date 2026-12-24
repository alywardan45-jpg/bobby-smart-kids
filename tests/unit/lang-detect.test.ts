import { describe, expect, it } from 'vitest';
import { detectTextLang } from '../../src/utils/langDetect';

describe('detectTextLang (narration language follows the text)', () => {
  it('Arabic text is Arabic even when the UI is English', () => {
    expect(detectTextLang('الحروف مثل الأصدقاء، لكل واحد منها صوت خاص به.', 'en')).toBe('ar');
    expect(detectTextLang('بَطّة', 'en')).toBe('ar');
  });

  it('English text is English even when the UI is Arabic', () => {
    expect(detectTextLang('The little bunny hops to school.', 'ar')).toBe('en');
    expect(detectTextLang('cat', 'ar')).toBe('en');
  });

  it('Arabic body under an English heading stays Arabic', () => {
    expect(
      detectTextLang('Every letter has a sound. الحروف مثل الأصدقاء ولكل حرف صوت جميل نسمعه عندما نقرأ الكلمات.', 'en'),
    ).toBe('ar');
    expect(detectTextLang('مثال: cat', 'en')).toBe('ar');
  });

  it('a lone Arabic word inside an English sentence stays English', () => {
    expect(detectTextLang('The Arabic word for cat is written with three letters in this lesson today.', 'ar')).toBe('en');
  });

  it('numbers/punctuation only fall back to the UI language', () => {
    expect(detectTextLang('3 + 4 = 7', 'ar')).toBe('ar');
    expect(detectTextLang('3 + 4 = 7', 'en')).toBe('en');
    expect(detectTextLang('', 'en')).toBe('en');
  });
});
