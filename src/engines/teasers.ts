// Curiosity & engagement hooks ("تشويق") — daily Bobby teasers, the locked
// mystery story, and post-story fun facts. All deterministic and offline.

import { db } from '../database/db';

export interface Teaser {
  id: string;
  icon: string;
  textAr: string;
  textEn: string;
  route: 'stories' | 'games' | 'quizzes' | 'library' | 'voice';
}

const TEASERS: Teaser[] = [
  {
    id: 't-lion-secret',
    icon: '🦁',
    textAr: 'تعرف ليه الفأر الصغير أنقذ الأسد الكبير؟ القصة فيها مفاجأة مستنياك!',
    textEn: 'Do you know how the tiny mouse saved the big lion? A surprise is waiting in the story!',
    route: 'stories',
  },
  {
    id: 't-turtle-race',
    icon: '🐢',
    textAr: 'سلحفاة بطيئة كسبت سباقًا ضد أرنب سريع! طب اكتشف كيف؟',
    textEn: 'A slow turtle beat a fast rabbit in a race! Find out how!',
    route: 'stories',
  },
  {
    id: 't-crow-smart',
    icon: '🐦‍⬛',
    textAr: 'غراب كان عطشان جدًا… ولفكرته الذكية شرب واستراح! تعرف عمل إيه؟',
    textEn: 'A very thirsty crow had one clever idea that saved the day. Can you guess it?',
    route: 'stories',
  },
  {
    id: 't-mystery',
    icon: '🔒',
    textAr: 'في قصة سرية مقفولة في مكتبتك… بتتفتح لما تكمل 3 قصص فقط!',
    textEn: 'A SECRET story is locked in your library… it opens after only 3 stories!',
    route: 'stories',
  },
  {
    id: 't-games',
    icon: '🎮',
    textAr: 'في 10 ألعاب مخبأة في التطبيق… هل جرّبتها كلها ولا فيه واحدة نسيتها؟',
    textEn: 'There are 10 games hiding in the app… did you try them all?',
    route: 'games',
  },
  {
    id: 't-quiz-points',
    icon: '⭐',
    textAr: 'كل اختبار بتجاوبه صح = نجوم أكتر في حسابك! جرب اختبار جديد النهاردة؟',
    textEn: 'Every correct answer = more stars in your account! Try a fresh quiz today?',
    route: 'quizzes',
  },
  {
    id: 't-moon',
    icon: '🌙',
    textAr: 'القمر مش بيصنع ضوءه… فمين بيوريه الضوء؟ بوبي عارف الإجابة!',
    textEn: 'The Moon does not make its own light… so who lights it up? Bobby knows!',
    route: 'stories',
  },
  {
    id: 't-library',
    icon: '📚',
    textAr: 'كتاب عن الفضاء وكتاب عن المخترعين… مين فيهم هيبقى كتابك المفضل؟',
    textEn: 'A space book and an inventors book… which one will be your favorite?',
    route: 'library',
  },
  {
    id: 't-voice',
    icon: '🎙️',
    textAr: 'بوبي البومة بيتكلم! اضغط الزر الأخضر وقوله: "احكيلي قصة"!',
    textEn: 'Bobby the Owl can TALK! Press the green button and say: "Tell me a story!"',
    route: 'voice',
  },
  {
    id: 't-wolf',
    icon: '🐺',
    textAr: 'ولد صغير كذب مرة… واحدة بس! وفعلة ماتصدقوش تاني. اسمع الحكاية كاملة!',
    textEn: 'A boy lied just once… and no one believed him again! Hear the whole story!',
    route: 'stories',
  },
];

export function getDailyTeaser(): Teaser {
  const dayIndex = Math.floor(Date.now() / 86_400_000);
  return TEASERS[dayIndex % TEASERS.length];
}

// ---- Mystery story unlock ----

export const MYSTERY_STORY_ID = 'story-bobby-treasure';
export const MYSTERY_UNLOCK_COUNT = 3;

export async function countCompletedStories(childId: string): Promise<number> {
  const prog = await db.readingProgress.where('childId').equals(childId).toArray();
  return prog.filter((p) => p.itemType === 'story' && p.completed).length;
}

export async function isMysteryUnlocked(childId: string): Promise<boolean> {
  return (await countCompletedStories(childId)) >= MYSTERY_UNLOCK_COUNT;
}

// ---- Fun facts after finishing a story ----

export interface FunFact {
  ar: string;
  en: string;
}

const FUN_FACTS: Record<string, FunFact> = {
  'story-lion-mouse': {
    ar: 'هل تعلم؟ زئير الأسد يُسمع من مسافة 8 كيلومترات في الغابة!',
    en: 'Did you know? A lion’s roar can be heard 8 kilometers away!',
  },
  'story-bobby-space': {
    ar: 'هل تعلم؟ على القمر وزنك أقل 6 مرات — تقدر تقفز مثل لاعب كرة سلة!',
    en: 'Did you know? On the Moon you weigh 6 times less — you could jump like a basketball star!',
  },
  'story-honest-woodcutter': {
    ar: 'هل تعلم؟ الفأس من أقدم أدوات الإنسان — عمرها أكثر من مليون سنة!',
    en: 'Did you know? The axe is one of the oldest human tools — over a million years old!',
  },
  'story-tortoise-hare': {
    ar: 'هل تعلم؟ بعض السلاحف تعيش أكثر من 150 سنة — أكتر من أجدادك وأجدادهم!',
    en: 'Did you know? Some turtles live over 150 years — older than your great-grandparents!',
  },
  'story-fox-grapes': {
    ar: 'هل تعلم؟ الثعالب تسمع الفأر يتحرك تحت الثلج من مسافة بعيدة!',
    en: 'Did you know? Foxes can hear mice moving under the snow from far away!',
  },
  'story-crow-pitcher': {
    ar: 'هل تعلم؟ الغراب من أذكى الطيور — يصنع أدوات ويحل الألغاز زي الأطفال الأذكياء!',
    en: 'Did you know? Crows are among the smartest birds — they make tools and solve puzzles!',
  },
  'story-ant-dove': {
    ar: 'هل تعلم؟ النملة ترفع أوزانًا أكبر من 50 ضعف وزنها — أنت لو فعلتها ترفع سيارة!',
    en: 'Did you know? An ant can lift 50 times its own weight — like you lifting a car!',
  },
  'story-boy-wolf': {
    ar: 'هل تعلم؟ الرعاة لحد النهاردة بياخدوا كلاب تحرس الخراف معاهم في الجبل!',
    en: 'Did you know? Shepherds still bring guard dogs to watch the sheep in the mountains!',
  },
  'story-ant-grasshopper': {
    ar: 'هل تعلم؟ في المستودع الواحد ممكن يعيش مليون نملة وكلهم بيشتغلوا كفريق واحد!',
    en: 'Did you know? One anthill can host a million ants all working as one team!',
  },
  'story-bobby-star': {
    ar: 'هل تعلم؟ النجم اللي بتشوفه ضوءه ممكن يكون سافر ملايين السنين عشان يوصلك!',
    en: 'Did you know? Starlight you see tonight may have traveled millions of years to reach you!',
  },
  'story-bobby-treasure': {
    ar: 'هل تعلم؟ الكنز الحقيقي اللي معاك دايمًا هو عقلك — كل يوم بتقري بيتقوى أكتر!',
    en: 'Did you know? Your real treasure is your mind — it grows stronger every time you read!',
  },
};

export function getFunFactForStory(storyId: string): FunFact | null {
  return FUN_FACTS[storyId] ?? null;
}
