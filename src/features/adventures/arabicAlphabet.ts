// الحروف الأبجدية العربية كاملة (28 حرفاً) — full Arabic alphabet data
// for Bobby's Land of Letters adventure and the preparatory Arabic lesson.
// Every letter: name, fatha sound, an example word that starts with it,
// and a matching emoji (audited one by one).

export interface AlphabetLetter {
  /** The letter itself, e.g. 'ب'. */
  letter: string;
  /** Letter name in Arabic, e.g. 'الباء'. */
  nameAr: string;
  /** Letter name transliterated, e.g. 'Baa'. */
  nameEn: string;
  /** Letter with fatha, e.g. 'بَ'. */
  soundAr: string;
  /** Example word with harakat, starts with the letter, e.g. 'بَطّة'. */
  wordAr: string;
  /** Example word without harakat, for typing/STT matching. */
  wordPlainAr: string;
  /** Meaning of the example word in English. */
  meaningEn: string;
  emoji: string;
}

export const ARABIC_ALPHABET: AlphabetLetter[] = [
  { letter: 'أ', nameAr: 'الألف', nameEn: 'Alif', soundAr: 'أَ', wordAr: 'أَسَد', wordPlainAr: 'أسد', meaningEn: 'lion', emoji: '🦁' },
  { letter: 'ب', nameAr: 'الباء', nameEn: 'Baa', soundAr: 'بَ', wordAr: 'بَطّة', wordPlainAr: 'بطة', meaningEn: 'duck', emoji: '🦆' },
  { letter: 'ت', nameAr: 'التاء', nameEn: 'Taa', soundAr: 'تَ', wordAr: 'تُفّاح', wordPlainAr: 'تفاح', meaningEn: 'apple', emoji: '🍏' },
  { letter: 'ث', nameAr: 'الثاء', nameEn: 'Thaa', soundAr: 'ثَ', wordAr: 'ثَعْلَب', wordPlainAr: 'ثعلب', meaningEn: 'fox', emoji: '🦊' },
  { letter: 'ج', nameAr: 'الجيم', nameEn: 'Jeem', soundAr: 'جَ', wordAr: 'جَمَل', wordPlainAr: 'جمل', meaningEn: 'camel', emoji: '🐪' },
  { letter: 'ح', nameAr: 'الحاء', nameEn: 'Haa', soundAr: 'حَ', wordAr: 'حِصان', wordPlainAr: 'حصان', meaningEn: 'horse', emoji: '🐴' },
  { letter: 'خ', nameAr: 'الخاء', nameEn: 'Khaa', soundAr: 'خَ', wordAr: 'خُبْز', wordPlainAr: 'خبز', meaningEn: 'bread', emoji: '🍞' },
  { letter: 'د', nameAr: 'الدال', nameEn: 'Dal', soundAr: 'دَ', wordAr: 'دَجاجَة', wordPlainAr: 'دجاجة', meaningEn: 'hen', emoji: '🐔' },
  { letter: 'ذ', nameAr: 'الذال', nameEn: 'Thal', soundAr: 'ذَ', wordAr: 'ذِئْب', wordPlainAr: 'ذئب', meaningEn: 'wolf', emoji: '🐺' },
  { letter: 'ر', nameAr: 'الراء', nameEn: 'Raa', soundAr: 'رَ', wordAr: 'ريشَة', wordPlainAr: 'ريشة', meaningEn: 'feather', emoji: '🪶' },
  { letter: 'ز', nameAr: 'الزاي', nameEn: 'Zay', soundAr: 'زَ', wordAr: 'زَرافَة', wordPlainAr: 'زرافة', meaningEn: 'giraffe', emoji: '🦒' },
  { letter: 'س', nameAr: 'السين', nameEn: 'Seen', soundAr: 'سَ', wordAr: 'سَمَكَة', wordPlainAr: 'سمكة', meaningEn: 'fish', emoji: '🐟' },
  { letter: 'ش', nameAr: 'الشين', nameEn: 'Sheen', soundAr: 'شَ', wordAr: 'شَمْس', wordPlainAr: 'شمس', meaningEn: 'sun', emoji: '☀️' },
  { letter: 'ص', nameAr: 'الصاد', nameEn: 'Saad', soundAr: 'صَ', wordAr: 'صُنْدوق', wordPlainAr: 'صندوق', meaningEn: 'box', emoji: '📦' },
  { letter: 'ض', nameAr: 'الضاد', nameEn: 'Daad', soundAr: 'ضَ', wordAr: 'ضِفْدَع', wordPlainAr: 'ضفدع', meaningEn: 'frog', emoji: '🐸' },
  { letter: 'ط', nameAr: 'الطاء', nameEn: 'Taa (heavy)', soundAr: 'طَ', wordAr: 'طائِرَة', wordPlainAr: 'طائرة', meaningEn: 'airplane', emoji: '✈️' },
  { letter: 'ظ', nameAr: 'الظاء', nameEn: 'Zaa (heavy)', soundAr: 'ظَ', wordAr: 'ظَبْي', wordPlainAr: 'ظبي', meaningEn: 'gazelle', emoji: '🦌' },
  { letter: 'ع', nameAr: 'العين', nameEn: 'Ayn', soundAr: 'عَ', wordAr: 'عِنَب', wordPlainAr: 'عنب', meaningEn: 'grapes', emoji: '🍇' },
  { letter: 'غ', nameAr: 'الغين', nameEn: 'Ghayn', soundAr: 'غَ', wordAr: 'غَيْمَة', wordPlainAr: 'غيمة', meaningEn: 'cloud', emoji: '☁️' },
  { letter: 'ف', nameAr: 'الفاء', nameEn: 'Faa', soundAr: 'فَ', wordAr: 'فَراشَة', wordPlainAr: 'فراشة', meaningEn: 'butterfly', emoji: '🦋' },
  { letter: 'ق', nameAr: 'القاف', nameEn: 'Qaf', soundAr: 'قَ', wordAr: 'قَمَر', wordPlainAr: 'قمر', meaningEn: 'moon', emoji: '🌙' },
  { letter: 'ك', nameAr: 'الكاف', nameEn: 'Kaf', soundAr: 'كَ', wordAr: 'كِتاب', wordPlainAr: 'كتاب', meaningEn: 'book', emoji: '📖' },
  { letter: 'ل', nameAr: 'اللام', nameEn: 'Lam', soundAr: 'لَ', wordAr: 'لَيْمون', wordPlainAr: 'ليمون', meaningEn: 'lemon', emoji: '🍋' },
  { letter: 'م', nameAr: 'الميم', nameEn: 'Meem', soundAr: 'مَ', wordAr: 'مَوْز', wordPlainAr: 'موز', meaningEn: 'banana', emoji: '🍌' },
  { letter: 'ن', nameAr: 'النون', nameEn: 'Noon', soundAr: 'نَ', wordAr: 'نَجْمَة', wordPlainAr: 'نجمة', meaningEn: 'star', emoji: '⭐' },
  { letter: 'هـ', nameAr: 'الهاء', nameEn: 'Haa (soft)', soundAr: 'هَ', wordAr: 'هَدِيَّة', wordPlainAr: 'هدية', meaningEn: 'gift', emoji: '🎁' },
  { letter: 'و', nameAr: 'الواو', nameEn: 'Waw', soundAr: 'وَ', wordAr: 'وَرْدَة', wordPlainAr: 'وردة', meaningEn: 'rose', emoji: '🌹' },
  { letter: 'ي', nameAr: 'الياء', nameEn: 'Yaa', soundAr: 'يَ', wordAr: 'يَد', wordPlainAr: 'يد', meaningEn: 'hand', emoji: '✋' },
];

/** Four groups of 7 letters, in alphabet order. */
export const ALPHABET_GROUPS: AlphabetLetter[][] = [0, 1, 2, 3].map((g) =>
  ARABIC_ALPHABET.slice(g * 7, g * 7 + 7),
);

/** What Bobby says when a letter card is tapped: name + sound + word. */
export function letterSayAr(l: AlphabetLetter): string {
  return `حرف ${l.nameAr}. ${l.soundAr}. ${l.wordAr}`;
}

export function letterSayEn(l: AlphabetLetter): string {
  return `${l.nameEn}. ${l.wordPlainAr}, ${l.meaningEn}`;
}

/**
 * Normalise Arabic text for pronunciation/typing checks: strip harakat and
 * tatweel, unify alef forms, ة/ه and ى/ي, drop punctuation and spaces.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\u0621-\u064A]/g, '');
}

/** True when a transcript/typed answer contains the target Arabic word. */
export function arabicAnswerMatches(answer: string, targetPlainAr: string): boolean {
  const a = normalizeArabic(answer);
  const t = normalizeArabic(targetPlainAr);
  return t.length > 0 && a.includes(t);
}
