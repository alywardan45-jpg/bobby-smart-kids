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
  geminiModel: 'gemini-4-live',
  geminiVoice: 'Aoede',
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



  {
    id: 'story-ant-dove',
    titleAr: 'النملة والحمامة',
    titleEn: 'The Ant and the Dove',
    descriptionAr: 'قصة عن معروف صغير يرد بمكافأة كبيرة، وأن الطيبات تعود لصاحبها.',
    descriptionEn: 'A small kindness returns as a big favor — goodness finds its way back.',
    coverEmoji: '🕊️',
    ageGroup: '7-9',
    readingLevel: 'intermediate',
    language: 'both',
    category: 'القيم والأخلاق',
    tags: ['التعاون', 'الوفاء', 'الحيوانات'],
    rewardPoints: 30,
    createdAt: Date.now() - 60000,
    chapters: [
      {
        id: 'ch-ad-1',
        titleAr: 'الجزء الأول: النملة في الخطر',
        titleEn: 'Part 1: The Ant in Danger',
        pages: [
          {
            id: 'p-ad-1',
            pageNumber: 1,
            illustrationEmoji: '🐜🌊',
            textAr: 'ذهبت نملة صغيرة لتشرب من النهر، فانزلقت قدمها وسقطت في الماء الجاري! صرخت النملة خائفة وهي تحاول الإمساك بعيدان صغير.',
            textEn: 'A little ant went to drink from the river, but slipped and fell into the flowing water! She cried out in fear, grabbing at a tiny straw.',
          },
        ],
      },
      {
        id: 'ch-ad-2',
        titleAr: 'الجزء الثاني: ورقة تنقذ حياة',
        titleEn: 'Part 2: A Life-Saving Leaf',
        pages: [
          {
            id: 'p-ad-2',
            pageNumber: 2,
            illustrationEmoji: '🕊️🍃',
            textAr: 'رأت حمامة على الشجرة ما حدث، فقطعت ورقة شجر كبيرة وألقتها فوق النملة، فتسلقها النملة ووصلت إلى الشاطئ سالمة. قالت النملة: شكرًا يا حمامة، سأنسى معروفك أبدًا.',
            textEn: 'A dove on the tree saw what happened. She plucked a large leaf and dropped it over the ant, who climbed on and reached the shore safely. "Thank you, dove! I will never forget your kindness," said the ant.',
          },
        ],
      },
      {
        id: 'ch-ad-3',
        titleAr: 'الجزء الثالث: الوفاء يرد الجميل',
        titleEn: 'Part 3: Kindness Returns',
        pages: [
          {
            id: 'p-ad-3',
            pageNumber: 3,
            illustrationEmoji: '🏹🕊️🐜💪',
            textAr: 'بعد أيام، اقترب صياد خبيث ليصطاد الحمامة بشبكة. عضّته النملة في قدمه بقوة، فصرخ الصياد وأفلت الشبكة، وطارَت الحمامة بعيدًا. والعبرة: المعروف لا يضيع أبدًا.',
            textEn: 'Days later, a sneaky hunter crept up to catch the dove with a net. The ant bit his foot hard; he yelled and dropped the net, and the dove flew away. Moral: A good deed is never lost.',
          },
        ],
      },
    ],
  },

{
    id: 'story-bobby-treasure',
    titleAr: 'بوبي وكنز الكلمات السري',
    titleEn: 'Bobby and the Secret Word Treasure',
    descriptionAr: 'القصة الغامضة! مغامرة بوبي الكبرى للبحث عن كنز قديم مفاتيحه هي الكلمات.',
    descriptionEn: 'The mystery story! Bobby’s grandest adventure hunting a treasure whose keys are words.',
    coverEmoji: '🗝️',
    ageGroup: '10-12',
    readingLevel: 'advanced',
    language: 'both',
    category: 'المغامرات السرية',
    tags: ['مغامرة', 'ألغاز', 'بوبي'],
    quizId: 'quiz-bobby-treasure',
    rewardPoints: 60,
    createdAt: Date.now() - 10000,
    chapters: [
      {
        id: 'ch-bt-1',
        titleAr: 'الجزء الأول: الرسالة الغامضة',
        titleEn: 'Part 1: The Mysterious Letter',
        pages: [
          {
            id: 'p-bt-1',
            pageNumber: 1,
            illustrationEmoji: '🦉✉️',
            textAr: 'في صباح ضبابي، وجد بوبي البومة رسالة قديمة تحت جناحه مكتوبًا فيها: "لمن يقرأ عشر قصص ويحفظ معانيها، يكشف له مكان كنز الكلمات السري". فما كان بوبي إلا يفتح خريطته الملحوبة!',
            textEn: 'On a foggy morning, Bobby the Owl found an old letter under his wing: "To whoever reads stories and keeps their meanings, the Secret Word Treasure will reveal itself." Bobby unrolled his crumpled map at once!',
          },
        ],
      },
      {
        id: 'ch-bt-2',
        titleAr: 'الجزء الثاني: الجسر المفتاح',
        titleEn: 'Part 2: The Key Bridge',
        pages: [
          {
            id: 'p-bt-2',
            pageNumber: 2,
            illustrationEmoji: '🌉🔑',
            textAr: 'عند جسر من خشب قديم، ظهرت حجارة مكتوبًا عليها كلمات: صَدق… أمانة… صبر. قال صوت خفي: "اصعد فقط على أحجار المعاني الطيبة". تذكر بوبي قصصه كلها، فمشى بثقة على الصدق ثم الأمانة ثم الصبر حتى عبر الجسر كله.',
            textEn: 'At a bridge of old wood, stones read: Honesty… Trust… Patience. A hidden voice said: "Step only on the stones of good meanings." Bobby remembered all his stories and crossed, stone by stone.',
          },
        ],
      },
      {
        id: 'ch-bt-3',
        titleAr: 'الجزء الثالث: الكنز الحقيقي',
        titleEn: 'Part 3: The Real Treasure',
        pages: [
          {
            id: 'p-bt-3',
            pageNumber: 3,
            illustrationEmoji: '💎📚✨',
            textAr: 'في آخر الطريق، فتح بوبي صندوقًا ذهبيًا كبيرًا… فوجد بداخله كتابًا يلمع كالشمس! كُتب على غلافه: "كل من تقرأه يصبح أذكى". ضحك بوبي وسعده عظيم، لأنه عرف أن الكنز الحقيقي هو الكلمات التي في رأسه.',
            textEn: 'At the path’s end, Bobby opened a great golden chest… and found a book shining like the sun! Its cover read: "Whoever reads it grows wiser." Bobby laughed — the real treasure was the words already in his head.',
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
  {
    id: 'quiz-tortoise-hare',
    titleAr: 'اختبار الأرنب والسلحفاة',
    titleEn: 'The Tortoise and the Hare Quiz',
    storyId: 'story-tortoise-hare',
    ageGroup: '4-6',
    difficulty: 'easy',
    rewardPoints: 25,
    createdAt: Date.now() - 90000,
    questions: [
      {
        id: 'q-th-1',
        type: 'mcq',
        promptAr: 'من وصل إلى الشجرة الكبيرة أولًا في السباق؟',
        promptEn: 'Who reached the big tree first in the race?',
        optionsAr: ['🐢 السلحفاة الثابتة', '🐇 الأرنب السريع', '🦊 الثعلب الذكي'],
        optionsEn: ['🐢 The steady tortoise', '🐇 The fast rabbit', '🦊 The clever fox'],
        correctAnswer: '🐢 السلحفاة الثابتة',
        explanationAr: 'أحسنت! السلحفاة وصلت أولًا لأنها لم تتوقف، بينما نام الأرنب.',
        explanationEn: 'Great job! The tortoise arrived first because she never stopped, while the rabbit slept.',
        skill: 'reading-comprehension',
      },
      {
        id: 'q-th-2',
        type: 'true_false',
        promptAr: 'العبرة من القصة: الثبات والاجتهاد أقوى من الغرور.',
        promptEn: 'The moral: steady effort beats arrogance.',
        optionsAr: ['صح', 'خطأ'],
        optionsEn: ['True', 'False'],
        correctAnswer: 'صح',
        explanationAr: 'صحيح! بلا تركيز، تفقد السرعة قيمتها.',
        explanationEn: 'Correct! Without focus, speed alone does not win.',
        skill: 'values',
      },
    ],
  },
  {
    id: 'quiz-crow-pitcher',
    titleAr: 'اختبار الغراب الذكي',
    titleEn: 'The Clever Crow Quiz',
    storyId: 'story-crow-pitcher',
    ageGroup: '7-9',
    difficulty: 'medium',
    rewardPoints: 30,
    createdAt: Date.now() - 70000,
    questions: [
      {
        id: 'q-cp-1',
        type: 'mcq',
        promptAr: 'كيف رفع الغراب مستوى الماء في الجرة؟',
        promptEn: 'How did the crow raise the water level in the jar?',
        optionsAr: ['🪨 رمى حصى صغيرة داخلها', '💨 نفخ فيها بكل قوته', '🍞 ألقى فيها قطعة خبز'],
        optionsEn: ['🪨 He dropped small pebbles in', '💨 He blew into it hard', '🍞 He dropped bread inside'],
        correctAnswer: '🪨 رمى حصى صغيرة داخلها',
        explanationAr: 'ممتاز! الحصى تزيح الماء فيرتفع تدريجيًا حتى يقترب من الفم.',
        explanationEn: 'Excellent! Pebbles displace the water, so it rises bit by bit.',
        skill: 'science',
      },
      {
        id: 'q-cp-2',
        type: 'true_false',
        promptAr: 'الذكاء والصبر قد يحلان مشكلة تعجز عنها القوة.',
        promptEn: 'Cleverness and patience can solve what strength cannot.',
        optionsAr: ['صح', 'خطأ'],
        optionsEn: ['True', 'False'],
        correctAnswer: 'صح',
        explanationAr: 'صحيح! فكرة بسيطة أنقذت حياة الغراب.',
        explanationEn: 'Correct! One simple idea saved the crow.',
        skill: 'critical-thinking',
      },
    ],
  },
  {
    id: 'quiz-boy-wolf',
    titleAr: 'اختبار الراعي الصغير',
    titleEn: 'The Shepherd Boy Quiz',
    storyId: 'story-boy-wolf',
    ageGroup: '7-9',
    difficulty: 'medium',
    rewardPoints: 30,
    createdAt: Date.now() - 50000,
    questions: [
      {
        id: 'q-bw-1',
        type: 'mcq',
        promptAr: 'لماذا لم يأتي أهل القرية لمساعدة الصبي عندما جاء الذئب الحقيقي؟',
        promptEn: 'Why did the villagers not help when the real wolf came?',
        optionsAr: ['😡 لأنه كذب عليهم من قبل', '😴 لأنهم كانوا نائمين', '🌧️ لأن الجو كان ممطرًا'],
        optionsEn: ['😡 Because he had lied before', '😴 Because they were asleep', '🌧️ Because it was raining'],
        correctAnswer: '😡 لأنه كذب عليهم من قبل',
        explanationAr: 'أحسنت! فقد الكذب ثقة الناس به حتى حين قال الحقيقة.',
        explanationEn: 'Great job! Lying made people stop trusting him, even when he told the truth.',
        skill: 'values',
      },
      {
        id: 'q-bw-2',
        type: 'true_false',
        promptAr: 'الصدق أساس ثقة الناس بنا.',
        promptEn: 'Honesty is the foundation of people\'s trust.',
        optionsAr: ['صح', 'خطأ'],
        optionsEn: ['True', 'False'],
        correctAnswer: 'صح',
        explanationAr: 'صحيح! من صادق مع الناس صدق الله معه.',
        explanationEn: 'Correct! Honest people earn lasting trust.',
        skill: 'values',
      },
    ],
  },
{
    id: 'quiz-bobby-treasure',
    titleAr: 'اختبار كنز الكلمات السري',
    titleEn: 'The Secret Word Treasure Quiz',
    storyId: 'story-bobby-treasure',
    ageGroup: '10-12',
    difficulty: 'hard',
    rewardPoints: 40,
    createdAt: Date.now() - 10000,
    questions: [
      {
        id: 'q-bt-1',
        type: 'mcq',
        promptAr: 'على أي أحجار مشى بوبي ليعبر الجسر؟',
        promptEn: 'Which stones did Bobby step on to cross the bridge?',
        optionsAr: ['💎 أحجار المعاني الطيبة', '🏔️ أحجار الجبل العالية', '🪙 أحجار من ذهب خالص'],
        optionsEn: ['💎 Stones of good meanings', '🏔️ Stones of the tall mountain', '🪙 Stones of pure gold'],
        correctAnswer: '💎 أحجار المعاني الطيبة',
        explanationAr: 'أحسنت! الصدق والأمانة والصبر هي مفاتيح الطريق الصحيح.',
        explanationEn: 'Great job! Honesty, trust, and patience are the keys to the right path.',
        skill: 'values',
      },
      {
        id: 'q-bt-2',
        type: 'mcq',
        promptAr: 'ما هو الكنز الحقيقي الذي وجده بوبي في الصندوق؟',
        promptEn: 'What was the real treasure Bobby found in the chest?',
        optionsAr: ['📚 الكلمات التي تُقوّي عقله', '🍫 قطع شوكولاتة لذيذة', '💰 أكياس مليئة بالذهب'],
        optionsEn: ['📚 Words that make your mind stronger', '🍫 Delicious chocolate bars', '💰 Bags full of gold'],
        correctAnswer: '📚 الكلمات التي تُقوّي عقله',
        explanationAr: 'ممتاز! المعرفة هي الكنز الذي لا ينفد أبدًا.',
        explanationEn: 'Excellent! Knowledge is the treasure that never runs out.',
        skill: 'reading-comprehension',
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
  } else if (settings.geminiModel === 'gemini-3.8-live') {
    // One-time voice-quality upgrade: move untouched installs to gemini-4-live
    // (clearer native audio, 3x faster first-audio). Users with a custom model keep theirs.
    await db.parentSettings.update('default', {
      geminiModel: 'gemini-4-live',
      geminiVoice: settings.geminiVoice ?? 'Aoede',
      updatedAt: Date.now(),
    });
  }
  const storyCount = await db.stories.count();
  if (storyCount === 0) {
    await db.stories.bulkAdd(INITIAL_STORIES);
  } else {
    // Upgrade path: add stories that do not exist yet (existing user data preserved,
    // stories the user archived/deleted stay untouched).
    for (const s of INITIAL_STORIES) {
      const existing = await db.stories.get(s.id);
      if (!existing) {
        await db.stories.add(s);
      } else if (!existing.coverImage && s.coverImage) {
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
  } else {
    // Upgrade path for quizzes added in later releases.
    for (const q of INITIAL_QUIZZES) {
      const existing = await db.quizzes.get(q.id);
      if (!existing) {
        await db.quizzes.add(q);
      }
    }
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
