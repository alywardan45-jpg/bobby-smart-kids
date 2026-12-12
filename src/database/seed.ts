import { db } from './db';
import type { Book, ChildProfile, ParentSettings, Quiz, Story } from '../types/models';

const todayStr = () => new Date().toISOString().slice(0, 10);

export const INITIAL_CHILD: ChildProfile = {
  id: 'child-default',
  name: 'آدم',
  avatar: '🦉',
  ageGroup: '7-9',
  readingLevel: 'intermediate',
  preferredLang: 'ar',
  interests: ['الحيوانات', 'الفضاء', 'الألغاز'],
  points: 50,
  level: 1,
  streakDays: 1,
  lastActiveDate: todayStr(),
  dailyGoalMinutes: 20,
  createdAt: Date.now(),
};

export const INITIAL_PARENT_SETTINGS: ParentSettings = {
  id: 'default',
  pinHash: '',
  pinFailedAttempts: 0,
  pinLockedUntil: 0,
  dailyScreenTimeMinutes: 60,
  geminiVoiceEnabled: true,
  geminiConsentGiven: false,
  geminiModel: 'gemini-3.8-live',
  geminiMaxSessionMinutes: 10,
  functionCallingEnabled: false,
  helplineNumber: '16000',
  updatedAt: Date.now(),
};

export const INITIAL_STORIES: Story[] = [
  {
    id: 'story-lion-mouse',
    titleAr: 'الأسد والفأر',
    titleEn: 'The Lion and the Mouse',
    descriptionAr: 'قصة كلاسيكية ممتعة عن اللطف والتعاون وأن لكل مخلوق قيمة، مهما كان صغيرًا.',
    descriptionEn: 'A classic tale about kindness, teamwork, and how even the smallest friend can help.',
    coverEmoji: '🦁',
    coverImage: './assets/illustrations/lion-and-mouse.jpg',
    ageGroup: '4-6',
    readingLevel: 'beginner',
    language: 'both',
    category: 'قصص الحيوانات',
    tags: ['الحيوانات', 'الأخلاق', 'التعاون'],
    quizId: 'quiz-lion-mouse',
    rewardPoints: 30,
    createdAt: Date.now() - 300000,
    chapters: [
      {
        id: 'ch-1',
        titleAr: 'الجزء الأول: الأسد النائم',
        titleEn: 'Part 1: The Sleeping Lion',
        pages: [
          {
            id: 'p-1',
            pageNumber: 1,
            illustrationEmoji: '🦁🌳',
            audioUrl: './assets/audio/lion-part1.wav',
            textAr: 'في قديم الزمان، كان يعيش أسد قوي في الغابة. وفي يوم من الأيام، كان الأسد نائمًا تحت شجرة كبيرة. فجاء فأر صغير، وأخذ يلعب فوق ظهره، فاستيقظ الأسد غاضبًا.',
            textEn: 'Once upon a time, a strong lion lived in the forest. One day, while he was sleeping under a big tree, a little mouse began playing on his back, and the lion woke up angry.',
          },
        ],
      },
      {
        id: 'ch-2',
        titleAr: 'الجزء الثاني: وعد الفأر',
        titleEn: 'Part 2: The Mouse’s Promise',
        pages: [
          {
            id: 'p-2',
            pageNumber: 2,
            illustrationEmoji: '🐭🙏',
            audioUrl: './assets/audio/lion-part2.wav',
            textAr: 'أمسك الأسد بالفأر، وأراد أن يأكله. فقال له الفأر: أرجوك، اتركني، وسوف أساعدك يومًا ما. فضحك الأسد، ثم تركه يذهب.',
            textEn: 'The lion caught the mouse. The mouse begged: "Please let me go, and one day I will help you!" The lion laughed, and let the little mouse go.',
          },
        ],
      },
      {
        id: 'ch-3',
        titleAr: 'الجزء الثالث: الصداقة والإنقاذ',
        titleEn: 'Part 3: The Rescue',
        pages: [
          {
            id: 'p-3',
            pageNumber: 3,
            illustrationEmoji: '🕸️🐭🦁',
            audioUrl: './assets/audio/lion-part3.wav',
            textAr: 'بعد أيام قليلة، وقع الأسد في شبكة الصياد، ولم يستطع الخروج. فسمع الفأر صوته، فجاء مسرعًا، وقطع الشبكة بأسنانه، وأنقذ الأسد. والعبرة: لا تستهِن بأحد، فلكل مخلوق قيمة.',
            textEn: 'A few days later, the lion fell into a hunter’s net and could not escape. The mouse heard him, ran quickly, chewed through the ropes, and saved the lion. Moral: Never underestimate anyone!',
          },
        ],
      },
    ],
  },
  {
    id: 'story-bobby-space',
    titleAr: 'بوبي في رحلة إلى القمر',
    titleEn: 'Bobby’s Trip to the Moon',
    descriptionAr: 'مغامرة علمية شيقة مع بوبي البومة لاستكشاف الكواكب والنجوم.',
    descriptionEn: 'An exciting science adventure with Bobby the Owl exploring planets and stars.',
    coverEmoji: '🚀',
    coverImage: './assets/illustrations/bobby-moon-trip.jpg',
    ageGroup: '7-9',
    readingLevel: 'intermediate',
    language: 'both',
    category: 'العلوم والفضاء',
    tags: ['الفضاء', 'العلوم', 'بوبي'],
    quizId: 'quiz-space',
    rewardPoints: 40,
    createdAt: Date.now() - 200000,
    chapters: [
      {
        id: 'ch-space-1',
        titleAr: 'الاستعداد للانطلاق',
        titleEn: 'Ready for Launch',
        pages: [
          {
            id: 'p-space-1',
            pageNumber: 1,
            illustrationEmoji: '🦉🚀',
            textAr: 'ارتدى بوبي خوذته الفضائية اللامعة، وضغط على زر الانطلاق. ارتفع الصاروخ نحو السماء الزرقاء متجهًا إلى القمر.',
            textEn: 'Bobby put on his shiny space helmet and pressed the launch button. The rocket zoomed up into the sky toward the Moon.',
          },
          {
            id: 'p-space-2',
            pageNumber: 2,
            illustrationEmoji: '🌕✨',
            textAr: 'عندما وصل بوبي إلى القمر، اكتشف أن الجاذبية ضعيفة جدًا، فأصبح يقفز بخفة وكأنه يطير! وتعلم أن القمر يعكس ضوء الشمس.',
            textEn: 'When Bobby landed on the Moon, he discovered gravity is very weak, so he bounced like he was flying! He learned that the Moon reflects sunlight.',
          },
        ],
      },
    ],
  },
  {
    id: 'story-honest-woodcutter',
    titleAr: 'الحطاب الأمين',
    titleEn: 'The Honest Woodcutter',
    descriptionAr: 'قصة جميلة عن الصدق والأمانة وكيف يكافأ الإنسان الصادق.',
    descriptionEn: 'A heartwarming story about honesty and how truthfulness is always rewarded.',
    coverEmoji: '🪓',
    coverImage: './assets/illustrations/honest-woodcutter.jpg',
    ageGroup: '10-12',
    readingLevel: 'advanced',
    language: 'both',
    category: 'القيم والأخلاق',
    tags: ['الصدق', 'الأمانة'],
    rewardPoints: 45,
    createdAt: Date.now() - 100000,
    chapters: [
      {
        id: 'ch-wood-1',
        titleAr: 'الفأس المفقود',
        titleEn: 'The Lost Axe',
        pages: [
          {
            id: 'p-wood-1',
            pageNumber: 1,
            illustrationEmoji: '🌲🌊',
            textAr: 'سقط فأس الحطاب الفقير في النهر العميق فحزن كثيرًا. وعندما سُئل عن فأسه، رفض أن يأخذ فأسًا من ذهب أو فضة وقال بصدق: فأسي من حديد فقط. فكوفئ على أمانته.',
            textEn: 'A poor woodcutter dropped his iron axe into a deep river. When offered a golden and silver axe, he honestly refused and asked only for his iron axe. His honesty was rewarded.',
          },
        ],
      },
    ],
  },
];

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'book-animals-4-6',
    titleAr: 'أصوات الحيوانات السعيدة',
    titleEn: 'Happy Animal Sounds',
    author: 'مكتبة بوبي',
    descriptionAr: 'كتاب مصور للأطفال الصغار للتعرف على الحيوانات وأصواتها.',
    descriptionEn: 'A picture book for young kids to learn about animals and their sounds.',
    coverEmoji: '🐾',
    ageGroup: '4-6',
    readingLevel: 'beginner',
    language: 'both',
    category: 'حيوانات',
    pagesCount: 2,
    contentAr: ['الأسد يزأر في الغابة: زئير قوي!', 'العصفور يغرد فوق الشجرة: زقزقة جميلة!'],
    contentEn: ['The lion roars in the forest!', 'The little bird chirps in the tree!'],
    createdAt: Date.now() - 250000,
  },
  {
    id: 'book-space-7-9',
    titleAr: 'مغامرات الفضاء والكواكب',
    titleEn: 'Adventures in Space',
    author: 'بوبي البومة',
    descriptionAr: 'دليل مبسط عن الشمس والقمر والكواكب الثمانية.',
    descriptionEn: 'An easy guide to the Sun, Moon, and the eight planets.',
    coverEmoji: '🪐',
    ageGroup: '7-9',
    readingLevel: 'intermediate',
    language: 'both',
    category: 'علوم',
    pagesCount: 2,
    contentAr: ['الشمس نجم مضيء يمنحنا الدفء والضوء.', 'الأرض هي الكوكب الثالث من حيث البعد عن الشمس.'],
    contentEn: ['The Sun is a bright star that gives us warmth and light.', 'Earth is the third planet from the Sun.'],
    createdAt: Date.now() - 150000,
  },
  {
    id: 'book-inventors-10-12',
    titleAr: 'ألغاز الأذكياء والمخترعين',
    titleEn: 'Smart Inventors & Puzzles',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كتاب ممتع عن المخترعين الصغار وكيف نفكر بطريقة علمية.',
    descriptionEn: 'A fun book about young inventors and scientific thinking.',
    coverEmoji: '💡',
    ageGroup: '10-12',
    readingLevel: 'advanced',
    language: 'both',
    category: 'علوم وذكاء',
    pagesCount: 2,
    contentAr: ['كل اختراع عظيم بدأ بسؤال بسيط: لماذا؟', 'التجربة والملاحظة هما مفتاح الاكتشاف.'],
    contentEn: ['Every great invention started with a simple question: Why?', 'Observation and experiments are the keys to discovery.'],
    createdAt: Date.now() - 50000,
  },
];

export const INITIAL_QUIZZES: Quiz[] = [
  {
    id: 'quiz-lion-mouse',
    titleAr: 'اختبار قصة الأسد والفأر',
    titleEn: 'The Lion and the Mouse Quiz',
    storyId: 'story-lion-mouse',
    ageGroup: '4-6',
    difficulty: 'easy',
    rewardPoints: 25,
    createdAt: Date.now() - 200000,
    questions: [
      {
        id: 'q-lm-1',
        type: 'mcq',
        promptAr: 'من الذي ساعد الأسد عندما وقع في شبكة الصياد؟',
        promptEn: 'Who helped the lion when he fell into the hunter’s net?',
        optionsAr: ['🐭 الفأر الصغير', '🐘 الفيل الكبير', '🦊 الثعلب المكار'],
        optionsEn: ['🐭 The little mouse', '🐘 The big elephant', '🦊 The sly fox'],
        correctAnswer: '🐭 الفأر الصغير',
        explanationAr: 'أحسنت! الفأر الصغير قطع الشبكة بأسنانه وأنقذ الأسد.',
        explanationEn: 'Great job! The little mouse chewed the net and saved the lion.',
        skill: 'reading-comprehension',
      },
      {
        id: 'q-lm-2',
        type: 'true_false',
        promptAr: 'العبرة من القصة هي ألا نستهين بأحد مهما كان صغيرًا.',
        promptEn: 'The moral of the story is never to underestimate anyone.',
        optionsAr: ['صح', 'خطأ'],
        optionsEn: ['True', 'False'],
        correctAnswer: 'صح',
        explanationAr: 'صحيح! لكل مخلوق قيمة وقدرة على المساعدة.',
        explanationEn: 'Correct! Everyone has value and can help.',
        skill: 'values',
      },
    ],
  },
  {
    id: 'quiz-space',
    titleAr: 'اختبار الفضاء مع بوبي',
    titleEn: 'Space Quiz with Bobby',
    storyId: 'story-bobby-space',
    ageGroup: '7-9',
    difficulty: 'medium',
    rewardPoints: 35,
    createdAt: Date.now() - 100000,
    questions: [
      {
        id: 'q-sp-1',
        type: 'mcq',
        promptAr: 'من أين يحصل القمر على ضوئه؟',
        promptEn: 'Where does the Moon get its light from?',
        optionsAr: ['يعكس ضوء الشمس', 'يصنع الضوء بنفسه', 'من النجوم البعيدة'],
        optionsEn: ['It reflects sunlight', 'It makes its own light', 'From distant stars'],
        correctAnswer: 'يعكس ضوء الشمس',
        explanationAr: 'ممتاز! القمر جسم معتم يعكس ضوء الشمس.',
        explanationEn: 'Excellent! The Moon reflects light from the Sun.',
        skill: 'science',
      },
    ],
  },
];

export async function ensureSeeded(): Promise<void> {
  const childCount = await db.children.count();
  if (childCount === 0) {
    await db.children.add(INITIAL_CHILD);
  }
  const settings = await db.parentSettings.get('default');
  if (!settings) {
    await db.parentSettings.add(INITIAL_PARENT_SETTINGS);
  }
  const storyCount = await db.stories.count();
  if (storyCount === 0) {
    await db.stories.bulkAdd(INITIAL_STORIES);
  } else {
    for (const s of INITIAL_STORIES) {
      const existing = await db.stories.get(s.id);
      if (existing && !existing.coverImage && s.coverImage) {
        await db.stories.update(s.id, { coverImage: s.coverImage });
      }
    }
  }
  await syncRemoteStories();
  const bookCount = await db.books.count();
  if (bookCount === 0) {
    await db.books.bulkAdd(INITIAL_BOOKS);
  }
  const quizCount = await db.quizzes.count();
  if (quizCount === 0) {
    await db.quizzes.bulkAdd(INITIAL_QUIZZES);
  }
}

// Dynamic content: stories listed in ./content/stories.json are merged into the library
// (new ids only, so edits/archives made by the parent are never overwritten).
export async function syncRemoteStories(): Promise<void> {
  try {
    const res = await fetch('./content/stories.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const list = (await res.json()) as Story[];
    if (!Array.isArray(list)) return;
    for (const st of list) {
      if (!st?.id || !Array.isArray(st.chapters)) continue;
      const existing = await db.stories.get(st.id);
      if (!existing) await db.stories.add(st);
    }
  } catch {
    /* offline or missing file: keep local library */
  }
}
