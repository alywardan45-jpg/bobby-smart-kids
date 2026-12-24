// Bobby the owl — one consistent teacher-friend across the whole platform.
// Lines adapt to the child's age band (spec: 4-5, 5-6, 6-8, 8-10, 10-12).
// The profile only stores ageGroup (4-6 / 7-9 / 10-12), so bands map from it;
// pass an exact age when available for the finer bands.
import type { AgeGroup, Lang } from '../../types/models';

export type AgeBand = '4-5' | '5-6' | '6-8' | '8-10' | '10-12';

export const AGE_BANDS: { id: AgeBand; labelAr: string; labelEn: string; focusAr: string; focusEn: string }[] = [
  { id: '4-5', labelAr: '٤–٥ سنوات', labelEn: 'Ages 4–5', focusAr: 'صور ملونة وأصوات وألعاب وأنشطة بسيطة', focusEn: 'Colourful pictures, sounds, games and simple activities' },
  { id: '5-6', labelAr: '٥–٦ سنوات', labelEn: 'Ages 5–6', focusAr: 'الحروف والأرقام والقراءة الأولية والألوان والأشكال والقصص القصيرة', focusEn: 'Letters, numbers, early reading, colours, shapes and short stories' },
  { id: '6-8', labelAr: '٦–٨ سنوات', labelEn: 'Ages 6–8', focusAr: 'القراءة والكتابة والعمليات الحسابية والمفردات الإنجليزية', focusEn: 'Reading, writing, arithmetic and English vocabulary' },
  { id: '8-10', labelAr: '٨–١٠ سنوات', labelEn: 'Ages 8–10', focusAr: 'دروس مفصلة وتدريبات ومسائل وقصص تعليمية', focusEn: 'Detailed lessons, exercises, problems and educational stories' },
  { id: '10-12', labelAr: '١٠–١٢ سنة', labelEn: 'Ages 10–12', focusAr: 'مناهج متقدمة وتفكير وتحليل وفهم واستيعاب واختبارات متنوعة', focusEn: 'Advanced curriculum, thinking, analysis, comprehension and varied tests' },
];

export function ageBandFor(ageGroup: AgeGroup | undefined, exactAge?: number): AgeBand {
  if (exactAge !== undefined) {
    if (exactAge < 5) return '4-5';
    if (exactAge < 6) return '5-6';
    if (exactAge < 8) return '6-8';
    if (exactAge < 10) return '8-10';
    return '10-12';
  }
  if (ageGroup === '10-12') return '10-12';
  if (ageGroup === '7-9') return '8-10';
  return '5-6';
}

export type BobbyMoment =
  | 'greeting'
  | 'lessonIntro'
  | 'correct'
  | 'wrong'
  | 'celebrate'
  | 'tip'
  | 'adventure'
  | 'story';

const LINES: Record<BobbyMoment, Record<'young' | 'mid' | 'old', { ar: string[]; en: string[] }>> = {
  greeting: {
    young: {
      ar: ['أهلاً يا صديقي الصغير! أنا بوبي 🦉 هيا نلعب ونتعلم معاً!', 'مرحباً! بوبي جاهز لقصة جديدة وصور جميلة!'],
      en: ['Hello little friend! I am Bobby 🦉 Let us play and learn together!', 'Hi! Bobby is ready for a new story and pretty pictures!'],
    },
    mid: {
      ar: ['أهلاً يا بطل! أنا بوبي، معلمك وصديقك. ماذا سنتعلم اليوم؟', 'مرحباً بك! كل يوم خطوة جديدة مع بوبي.'],
      en: ['Hello champion! I am Bobby, your teacher and friend. What shall we learn today?', 'Welcome! Every day is a new step with Bobby.'],
    },
    old: {
      ar: ['أهلاً بك يا بطل! أنا بوبي، رفيقك في التفكير والاكتشاف. جاهز لتحدٍّ جديد؟'],
      en: ['Welcome, champion! I am Bobby, your partner in thinking and discovery. Ready for a new challenge?'],
    },
  },
  lessonIntro: {
    young: { ar: ['انظر إلى الصور واسمع صوتي، سنتعلم شيئاً جميلاً!'], en: ['Look at the pictures and listen to my voice — we will learn something lovely!'] },
    mid: { ar: ['ركّز معي يا بطل، سأشرح لك الدرس خطوة خطوة.'], en: ['Focus with me, champion — I will explain the lesson step by step.'] },
    old: { ar: ['لنحلّل الدرس معاً: افهم الفكرة أولاً، ثم طبّقها في التدريبات.'], en: ['Let us analyse the lesson together: understand the idea first, then apply it.'] },
  },
  correct: {
    young: { ar: ['رائع! إجابة صحيحة! 🎉', 'أحسنت يا صديقي!'], en: ['Wonderful! Correct answer! 🎉', 'Well done, my friend!'] },
    mid: { ar: ['ممتاز! إجابتك صحيحة يا بطل! ⭐', 'أحسنت! أنت تتقدم بسرعة!'], en: ['Excellent! That is correct, champion! ⭐', 'Well done! You are progressing fast!'] },
    old: { ar: ['إجابة دقيقة! تفكيرك يزداد قوة. ⭐'], en: ['Precise answer! Your thinking keeps getting stronger. ⭐'] },
  },
  wrong: {
    young: { ar: ['لا بأس يا صديقي، حاول مرة أخرى، أنا معك! 💛'], en: ['It is okay, my friend — try again, I am with you! 💛'] },
    mid: { ar: ['قريب! ركّز في الشرح وحاول مرة أخرى، أنت تستطيع! 💪'], en: ['Close! Look at the explanation and try again — you can do it! 💪'] },
    old: { ar: ['ليست الإجابة الدقيقة، لكن الخطأ خطوة نحو الفهم. راجع التعليل وحاول مجدداً.'], en: ['Not quite — but a mistake is a step toward understanding. Review the reasoning and retry.'] },
  },
  celebrate: {
    young: { ar: ['ممتاز! لقد أجبت عن جميع الأسئلة! 🎉', 'رائع! تعلمت شيئاً جديداً اليوم!'], en: ['Excellent! You answered all the questions! 🎉', 'Wonderful! You learned something new today!'] },
    mid: {
      ar: ['ممتاز! لقد أجبت عن جميع الأسئلة!', 'أحسنت! أنت بطل الرياضيات!', 'رائع! تعلمت حرفاً جديداً!', 'استمر يا صديقي، أنت تتقدم كل يوم!'],
      en: ['Excellent! You answered all the questions!', 'Well done! You are a maths champion!', 'Wonderful! You learned a new letter!', 'Keep going, my friend — you progress every day!'],
    },
    old: {
      ar: ['إنجاز يستحق الفخر! استمر يا صديقي، أنت تتقدم كل يوم!', 'ممتاز! مستوى جديد من الفهم والتحليل!'],
      en: ['An achievement to be proud of! Keep going — you progress every day!', 'Excellent! A new level of understanding and analysis!'],
    },
  },
  tip: {
    young: { ar: ['نصيحة بوبي: اسمع الكلمة وردّدها بصوت عالٍ! 🔊'], en: ["Bobby's tip: listen to the word and say it out loud! 🔊"] },
    mid: { ar: ['نصيحة بوبي: اقرأ السؤال ببطء قبل أن تجيب.'], en: ["Bobby's tip: read the question slowly before answering."] },
    old: { ar: ['نصيحة بوبي: لخّص ما تعلمته بكلماتك الخاصة لتثبيته في ذهنك.'], en: ["Bobby's tip: summarise what you learned in your own words to remember it."] },
  },
  adventure: {
    young: { ar: ['هيا نبدأ المغامرة! أكمل كل مرحلة لتفتح التي بعدها! 🗺️'], en: ['Let the adventure begin! Finish each stage to unlock the next! 🗺️'] },
    mid: { ar: ['مغامرة جديدة بانتظارك! اجمع النجوم وافتح المراحل واحدة تلو الأخرى.'], en: ['A new adventure awaits! Collect stars and unlock stages one by one.'] },
    old: { ar: ['خطّط طريقك في المغامرة: كل مرحلة تبني مهارة للمرحلة التالية.'], en: ['Plan your route: each stage builds a skill for the next.'] },
  },
  story: {
    young: { ar: ['اسمع القصة معي وانظر إلى الصور الجميلة! 📖'], en: ['Listen to the story with me and look at the lovely pictures! 📖'] },
    mid: { ar: ['اقرأ القصة ثم فكّر: ماذا تعلمت من البطل؟'], en: ['Read the story, then think: what did you learn from the hero?'] },
    old: { ar: ['حلّل أحداث القصة وشخصياتها، ثم اختبر فهمك في الاختبار.'], en: ['Analyse the events and characters, then test your comprehension in the quiz.'] },
  },
};

function tier(band: AgeBand): 'young' | 'mid' | 'old' {
  if (band === '4-5' || band === '5-6') return 'young';
  if (band === '10-12') return 'old';
  return 'mid';
}

/** Deterministic rotating line (seed varies per day / score / id). */
export function bobbyLine(moment: BobbyMoment, band: AgeBand, lang: Lang, seed = 0): string {
  const options = LINES[moment][tier(band)][lang];
  return options[Math.abs(seed) % options.length];
}

export function daySeed(): number {
  return Math.floor(Date.now() / 86_400_000);
}
