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
    contentVersion: 4,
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
            textAr: 'في غابة خضراء، كان الأسد الكبير نائمًا تحت شجرة: زززز… في هذا الوقت مرّ فأر صغير: سك سك سك… وتسّلق ظهر الأسد يلعب، ودغدغ أنفه بذيله.',
            textEn: 'In a green forest, the big lion was sleeping under a tree: zzz… Meanwhile a little mouse: scurry, scurry… climbed on the lion’s back playing and tickled his nose with his tail.',
          },
          {
            id: 'p-1b',
            pageNumber: 2,
            illustrationEmoji: '😤🐾',
            textAr: 'عطس الأسد: هاتشووو! فتح عينيه الكبيرتين وضرب الأرض بمخالبه: من جرؤ أن يوقظني؟! أمسك بالفأر الصغير ونظر إليه من فوق، فارتجفت شوارب الفأر من الخوف.',
            textEn: 'The lion sneezed: Achoo! He opened his big eyes and hit the ground with his claws: Who dared wake me?! He caught the little mouse and looked down at him; the mouse’s whiskers trembled with fear.',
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
            pageNumber: 3,
            illustrationEmoji: '🐭🙏',
            audioUrl: './assets/audio/lion-part2.wav',
            textAr: 'قال الفأر بصوت صغير لكنه صادق: أرجوك يا ملك الغابة، اتركني! أنا صغير، لكني أستطيع أن أساعدك يومًا ما. ضحك الأسد من قلبه: أنت؟ تساعدني؟ ها ها ها!',
            textEn: 'The mouse said in a small but honest voice: Please, king of the forest, let me go! I am small, but one day I can help you. The lion laughed: You? Help me? Ha ha ha!',
          },
          {
            id: 'p-2b',
            pageNumber: 4,
            illustrationEmoji: '🐾🐭',
            textAr: 'رفع الأسد كفه وترك الفأر يذهب وقال: اذهب يا صغيري، فقلبك كبير. شكره الفأر: شكرًا! سأحفظ وعدي. وركض إلى بيته: سك سك سك…',
            textEn: 'The lion lifted his paw and let the mouse go: Go, little one, your heart is big. The mouse thanked him: Thank you! I will keep my promise. And he scurried home.',
          },
          {
            id: 'p-2c',
            pageNumber: 5,
            illustrationEmoji: '🤔🐭',
            textAr: 'وفي طريق العودة، فكر الفأر: كيف أساعد أسدًا كبيرًا وأنا صغير؟ ثم تذكر: الوعد وعد! واستمر في الركض: سك سك سك…',
            textEn: 'On the way home, the mouse thought: How can I help a big lion when I am so small? Then he remembered: A promise is a promise! And he kept running.',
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
            pageNumber: 6,
            illustrationEmoji: '🕸️🦁',
            audioUrl: './assets/audio/lion-part3.wav',
            textAr: 'بعد أيام، وقع الأسد في شبكة الصياد: ررر… حاول أن يقطع الحبال بمخالبه فلم يقدر. زأر: أأأأرغ! سمع الفأر الصوت من بعيد وقال: صديقي في خطر!',
            textEn: 'Days later, the lion fell into a hunter’s net: rrrip… He tried to cut the ropes with his claws but could not. He roared: Grrr! The mouse heard from far away: My friend is in danger!',
          },
          {
            id: 'p-3b',
            pageNumber: 7,
            illustrationEmoji: '🐭✂️🦁',
            textAr: 'جاء الفأر مسرعًا ودخل بين الحبال: قضم… قضم… قضم… حتى سقطت الشبكة! خرج الأسد حرًا وقال: أنت أنقذتني! كنت كبيرًا، لكنك كنت أشجع! صارا صديقين.',
            textEn: 'The mouse ran over and slipped between the ropes: nibble… nibble… nibble… until the net fell! The lion walked out free: You saved me! I was big, but you were brave! They became friends.',
          },
          {
            id: 'p-3c',
            pageNumber: 8,
            illustrationEmoji: '🦁🐭🌳',
            textAr: 'صفق العصفور ورقصت الفراشة، وقالت الحيوانات: الصغير أنقذ الكبير! حمل الأسد الفأر على ظهره وتنزها في الغابة: خطوة… خطوة…',
            textEn: 'The bird clapped and the butterfly danced, and the animals said: The small one saved the big one! The lion carried the mouse on his back and they strolled through the forest: step… step…',
          },
        ],
      },
      {
        id: 'ch-4',
        titleAr: 'الجزء الرابع: الدرس المستفاد',
        titleEn: 'Part 4: The Lesson',
        pages: [
          {
            id: 'p-1-lesson',
            pageNumber: 9,
            illustrationEmoji: '🧠💛',
            textAr: 'الدرس المستفاد: لا تستصغر أحدًا مهما كان صغيرًا. قد يأتي العون من أصغر الأصدقاء، والوعد الطيب يُحفظ. جرّب أنت: هل ساعدت اليوم شخصًا صغيرًا أو كبيرًا؟',
            textEn: 'The lesson: Never underestimate anyone, however small. Help may come from the smallest friend, and a kind promise is kept. Try it yourself: did you help someone today, small or big?',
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
    contentVersion: 4,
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
            textAr: 'ارتدى بوبي خوذته الفضائية اللامعة: تك تك… ربط الحزام ونظر إلى لوحة الأزرار: أحمر، أزرق، أصفر! ضغط زر الانطلاق: بييب! ارتفع الصاروخ: فووووش! نحو السماء الزرقاء، متجهًا إلى القمر.',
            textEn: 'Bobby put on his shiny space helmet: click click… He fastened his belt and looked at the button panel: red, blue, yellow! He pressed launch: beep! The rocket rose: whoosh! into the blue sky, heading for the Moon.',
          },
          {
            id: 'p-space-2',
            pageNumber: 2,
            illustrationEmoji: '🌕✨',
            textAr: 'عندما وصل بوبي إلى القمر، اكتشف أن الجاذبية ضعيفة جدًا، فقفز: بويب! بويب! كأنه يطير! ونظر إلى الأرض من فوق، وتعلم أن القمر يعكس ضوء الشمس ولا يصنع ضوءه بنفسه.',
            textEn: 'When Bobby reached the Moon, he discovered gravity is very weak, so he bounced: boing! boing! like flying! He looked at Earth from above and learned that the Moon reflects sunlight and does not make its own light.',
          },
          {
            id: 'p-space-2b',
            pageNumber: 3,
            illustrationEmoji: '🌑🪨',
            textAr: 'قفز بوبي هنا وهناك: بويب! بويب! والتقط حجرًا قمريًا صغيرًا ووضعه في حقيبته وقال: سآخذه للمدرسة!',
            textEn: 'Bobby bounced here and there: boing! boing! He picked up a small moon rock, put it in his bag and said: I will take it to school!',
          },
          {
            id: 'p-space-2c',
            pageNumber: 4,
            illustrationEmoji: '🕳️🌕',
            textAr: 'ثم رأى فوهة كبيرة على القمر: أوووه! حفرٌ كبيرة كالأحواض. نزل فيها بلطف: سقوط ناعم! لأن الجاذبية ضعيفة.',
            textEn: 'Then he saw a big crater on the Moon: oooh! Holes as big as pools. He floated down gently: a soft fall! Because gravity is weak.',
          },
          {
            id: 'p-space-2d',
            pageNumber: 5,
            illustrationEmoji: '🌍💙',
            textAr: 'نظر إلى الأرض من فوق: كرة زرقاء وخضراء تسبح في السواد. قال: يا لها من هدية! يجب أن نحافظ عليها.',
            textEn: 'He looked at Earth from above: a blue and green ball floating in the dark. He said: What a gift! We must take care of it.',
          },
          {
            id: 'p-space-2e',
            pageNumber: 6,
            illustrationEmoji: '🧑‍🚀✅',
            textAr: 'تأكد أن خوذته ثابتة: تك تك… وتنفس: ششش… ثم ابتسم: كل شيء بخير!',
            textEn: 'He checked that his helmet was tight: click click… and breathed: shhh… then smiled: All good!',
          },
        ],
      },
      {
        id: 'ch-space-2',
        titleAr: 'العودة إلى الأرض',
        titleEn: 'Back to Earth',
        pages: [
          {
            id: 'p-space-3',
            pageNumber: 7,
            illustrationEmoji: '🌍🛬',
            textAr: 'انتهى وقت الرحلة، فارتدى بوبي خوذته مرة أخرى: بييب! وعاد الصاروخ إلى الأرض: فووووش! وهبط بهدوء: بوم… نظر بوبي إلى السماء وقال: يا لها من رحلة! العلم يفتح لنا أبواب السماء.',
            textEn: 'The trip was over, so Bobby put his helmet back on: beep! The rocket flew home: whoosh! and landed softly: bump… Bobby looked up at the sky: What a trip! Science opens the doors of the sky for us.',
          },
          {
            id: 'p-space-4',
            pageNumber: 8,
            illustrationEmoji: '🏠🛏️',
            textAr: 'عاد إلى بيته وهو يحكي لأمه: أمي! رأيت القمر! وهذه صخرة صغيرة! قالت أمه: وأنت صغير رأيت كبيرًا! ضحك بوبي ونام: ززز…',
            textEn: 'He went home and told his mother: Mom! I saw the Moon! And this is a little rock! His mother said: You are small, but you saw something big! Bobby laughed and fell asleep: zzz…',
          },
        ],
      },
      {
        id: 'ch-space-3',
        titleAr: 'الجزء الثالث: الدرس المستفاد',
        titleEn: 'Part 3: The Lesson',
        pages: [
          {
            id: 'p-space-lesson',
            pageNumber: 9,
            illustrationEmoji: '🧠🔭',
            textAr: 'الدرس المستفاد: السؤال والاستكشاف يجعلاننا نتعلم. القمر لا يضيء بنفسه، بل يعكس نور الشمس — وهكذا نكتشف أسرار الكون بسؤال بسيط: لماذا؟ جرّب أنت: ما سؤالك عن السماء الذي تريد أن تعرفه؟',
            textEn: 'The lesson: Asking questions and exploring help us learn. The Moon does not shine by itself; it reflects the Sun’s light — that is how we discover the secrets of the universe with one simple question: why? Try it yourself: what question about the sky would you like to answer?',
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
    quizId: 'quiz-honest-woodcutter',
    rewardPoints: 45,
    contentVersion: 4,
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
            textAr: 'سقط فأس الحطاب الفقير في النهر العميق: بلوب! حزن كثيرًا وجلس على الشاطئ: يا فأسى الوحيد… كيف سأجمع الحطب لأولادي؟ بكى، فسمع صوتًا من الماء: صباح الخير يا طيّب. ظهر ملاك النهر!',
            textEn: 'The poor woodcutter’s axe fell into the deep river: plop! He was very sad and sat by the shore: My only axe… how will I gather wood for my children? He cried, then heard a voice from the water: Good morning, kind man. The river spirit appeared!',
          },
          {
            id: 'p-wood-2',
            pageNumber: 2,
            illustrationEmoji: '✨🪓',
            textAr: 'غاص الملاك وأخرج فأسًا من ذهب تلمع كالشمس: هل هذه فأسك؟ نظر الحطاب إليها وقال بصدق: لا، هذه ليست فأسى، فأسي من حديد. أغلق الملاك عينيه وعاد إلى الماء.',
            textEn: 'The spirit dived and brought up a golden axe shining like the sun: Is this your axe? The woodcutter looked and said honestly: No, that is not mine; my axe is iron. The spirit closed his eyes and went back into the water.',
          },
          {
            id: 'p-wood-2b',
            pageNumber: 3,
            illustrationEmoji: '🧔✨',
            textAr: 'فكر الملاك: رجل صادق حقًا! ابتسم ابتسامة خفيفة وعاد إلى الماء: ششش…',
            textEn: 'The spirit thought: A truly honest man! He smiled a little and went back into the water: splash…',
          },
        ],
      },
      {
        id: 'ch-wood-2',
        titleAr: 'الاختبار',
        titleEn: 'The Test',
        pages: [
          {
            id: 'p-wood-3',
            pageNumber: 4,
            illustrationEmoji: '🥈🪓',
            textAr: 'غاص مرة أخرى فأخرج فأسًا من فضة، بيضاء كالقمر: وهل هذه فأسك؟ هز الحطاب رأسه: لا، ليست لي. أنا رجل فقير، وفأسي بسيطة من حديد.',
            textEn: 'He dived again and brought up a silver axe, white as the moon: And is this your axe? The woodcutter shook his head: No, it is not mine. I am a poor man, and my axe is simple iron.',
          },
          {
            id: 'p-wood-3b',
            pageNumber: 5,
            illustrationEmoji: '👨‍👧‍👦💭',
            textAr: 'فكر الحطاب في أولاده: لو أخذت الفضة لأنقذتهم من الجوع، لكن الأمانة أغلى من كل شيء. لن آخذ إلا فأسي.',
            textEn: 'The woodcutter thought of his children: If I took the silver, I could save them from hunger. But honesty is worth more than everything. I will take only my axe.',
          },
        ],
      },
      {
        id: 'ch-wood-3',
        titleAr: 'المكافأة',
        titleEn: 'The Reward',
        pages: [
          {
            id: 'p-wood-4',
            pageNumber: 6,
            illustrationEmoji: '🪓🎁',
            textAr: 'غاص الملاك ثالثة وأخرج الفأس الحديدية القديمة: هذه؟ فقفز الحطاب فرحًا: نعم! نعم! هذه فأسي! ابتسم الملاك: لأنك صدقت، خذ الذهب والفضة أيضًا. عاد الحطاب إلى بيته يحمل ثلاثة أفؤس.',
            textEn: 'The spirit dived a third time and brought up the old iron axe: This one? The woodcutter jumped with joy: Yes! Yes! That is my axe! The spirit smiled: Because you were honest, take the gold and silver ones too. The woodcutter went home with three axes.',
          },
          {
            id: 'p-wood-4b',
            pageNumber: 7,
            illustrationEmoji: '🏠🎁',
            textAr: 'عاد إلى بيته يحمل ثلاثة أفؤس، وقال لأولاده: الحقيقة أحلى من الذهب! ثم وزع على جيرانه المحتاجين: خذوا ما يعينكم.',
            textEn: 'He went home with three axes and told his children: The truth is sweeter than gold! Then he shared with his needy neighbors: Take what helps you.',
          },
          {
            id: 'p-wood-4c',
            pageNumber: 8,
            illustrationEmoji: '🌟🤝',
            textAr: 'ومن يومها صار الحطاب مشهورًا بالصدق، يأتي الناس إليه ويقولون: هذا الذي صدق فكسب. وابتسم هو: الصدق يكسب دائمًا.',
            textEn: 'From that day the woodcutter was known for honesty. People came and said: This is the man who told the truth and won. He smiled: Honesty always wins.',
          },
        ],
      },
      {
        id: 'ch-wood-4',
        titleAr: 'الدرس المستفاد',
        titleEn: 'The Lesson',
        pages: [
          {
            id: 'p-wood-lesson',
            pageNumber: 9,
            illustrationEmoji: '🧠💎',
            textAr: 'الدرس المستفاد: الصدق كنز لا يصدأ. من يصدق ولو كان محتاجًا يكسب ثقة الناس وعونهم. جرّب أنت: ما الفرق بين «أريد» و«أستحق»؟',
            textEn: 'The lesson: Honesty is a treasure that never rusts. Whoever tells the truth, even when in need, earns people’s trust and help. Try it yourself: what is the difference between “I want” and “I deserve”?',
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
    quizId: 'quiz-ant-dove',
    rewardPoints: 30,
    contentVersion: 4,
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
            textAr: 'ذهبت نملة صغيرة إلى النهر لتشرب: رشش… لكن الأرض كانت زلقة! انزلقت قدماها الصغيرتان: وييييي! وسقطت في الماء الجاري! أخذت تحرك يديها وتصرخ: النجدة! النجدة!',
            textEn: 'A little ant went to the river to drink: splash… but the ground was slippery! Her tiny feet slid: wheee! and she fell into the flowing water! She waved her little arms and cried: Help! Help!',
          },
          {
            id: 'p-ad-1b',
            pageNumber: 2,
            illustrationEmoji: '💦😰',
            textAr: 'حملها الماء بعيدًا: سوووش… سريعًا! والنملة تشرب قليلًا من الماء وتكح: كح كح! حاولت أن تمسك بعود صغير مرّ بجانبها، لكن العود انزلق: أووووه!',
            textEn: 'The water carried her away: swoosh… fast! The ant swallowed a little water and coughed: cough cough! She tried to grab a little stick floating by, but it slipped away: oooh!',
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
            pageNumber: 3,
            illustrationEmoji: '🕊️🍃',
            textAr: 'رأت حمامة بيضاء على الشجرة ما حدث، فقالت: مسكينة! فقطعت ورقة شجر كبيرة بمنقارها: تك تك، وألقتها فوق النملة. هبطت الورقة مثل سفينة صغيرة، فتسلقتها النملة ووصلت إلى الشاطئ سالمة: شكرًا يا حمامة، لن أنسى معروفك أبدًا!',
            textEn: 'A white dove on the tree saw what happened: Poor thing! She cut a big leaf with her beak: snip snip, and dropped it over the ant. The leaf landed like a little boat; the ant climbed on and reached the shore safely: Thank you, dove! I will never forget your kindness!',
          },
          {
            id: 'p-ad-2b',
            pageNumber: 4,
            illustrationEmoji: '🕊️😊',
            textAr: 'ابتسمت الحمامة: لا شكر على واجب يا صغيرتي. ردّت النملة بجدية: في يوم من الأيام سأرد لك الجميل، وعد! ضحكت الحمامة بلطف وطارت: فلوف فلوف… لكن النملة كانت تعني كل كلمة.',
            textEn: 'The dove smiled: You are welcome, little one. The ant answered seriously: One day I will return the favor, I promise! The dove laughed kindly and flew away: flap flap… but the ant meant every word.',
          },
          {
            id: 'p-ad-2c',
            pageNumber: 5,
            illustrationEmoji: '🐜🪢',
            textAr: 'ظلت النملة تتذكر الورقة وقالت: سأرد الجميل يومًا. كل يوم كانت تتدرب: كيف أساعد حمامة كبيرة؟ أمسك الحبل… لا… أقرص… نعم!',
            textEn: 'The ant kept remembering the leaf and said: One day I will return the favor. Every day she practiced: How can I help a big dove? Grab the rope… no… bite… yes!',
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
            pageNumber: 6,
            illustrationEmoji: '🏹🕊️🐜',
            textAr: 'بعد أيام، اقترب صياد بشبكة: خطوة… خطوة… ليصطاد الحمامة. رأته النملة فصرخت: انتبهي! وعضّت قدم الصياد بقوة: قرص! صرخ: آي! وأفلت الشبكة: طاخ! وطارت الحمامة بعيدًا.',
            textEn: 'Days later, a hunter crept closer with a net: step… step… to catch the dove. The ant saw him and shouted: Watch out! and bit his foot hard: chomp! He yelled: Ouch! and dropped the net: whack! The dove flew away.',
          },
          {
            id: 'p-ad-3b',
            pageNumber: 7,
            illustrationEmoji: '🕊️🐜💛',
            textAr: 'قالت الحمامة من فوق وهي ترفرف: لقد أنقذتني! قالت النملة: أنت أنقذتني أولًا. المعروف يرد المعروف.',
            textEn: 'The dove called from above, flapping: You saved me! The ant said: You saved me first. Kindness returns kindness.',
          },
          {
            id: 'p-ad-3c',
            pageNumber: 8,
            illustrationEmoji: '🕊️🐜💞',
            textAr: 'وحلّقت الحمامة حول النملة: شكرًا يا صديقتي الصغيرة. قالت النملة: الصداقة أجمل من أي شبكة! وضحكتا معًا: هه هه!',
            textEn: 'The dove circled around the ant: Thank you, my little friend. The ant said: Friendship is nicer than any net! And they laughed together: hee hee!',
          },
        ],
      },
      {
        id: 'ch-ad-4',
        titleAr: 'الجزء الرابع: الدرس المستفاد',
        titleEn: 'Part 4: The Lesson',
        pages: [
          {
            id: 'p-ad-lesson',
            pageNumber: 9,
            illustrationEmoji: '🧠🤝',
            textAr: 'الدرس المستفاد: المعروف لا يضيع أبدًا. مساعدة صغيرة قد تنقذ حياة، وقد تعود إليك في أحوج لحظة. جرّب أنت: ما المعروف الذي يمكنك تقديمه اليوم لأحد؟',
            textEn: 'The lesson: A good deed is never lost. A small help can save a life, and it may come back to you when you need it most. Try it yourself: what kind act can you do for someone today?',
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
    contentVersion: 4,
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
            textAr: 'في صباح ضبابي، وجد بوبي البومة رسالة قديمة تحت جناحه: ورق أصفر وحروف ذهبية باهتة. قرأ: «لمن يقرأ عشر قصص ويحفظ معانيها، يُكشف له مكان كنز الكلمات السري». فتح بوبي خريطته الملحوبة: خَشخش! وقال: كنز! أين؟ هيا نبدأ!',
            textEn: 'On a foggy morning, Bobby the Owl found an old letter under his wing: yellow paper and faded golden letters. It read: “To whoever reads ten stories and keeps their meanings, the Secret Word Treasure will be revealed.” Bobby unrolled his crumpled map: rustle! He said: A treasure! Where? Let’s go!',
          },
          {
            id: 'p-bt-1b',
            pageNumber: 2,
            illustrationEmoji: '🗺️🦉',
            textAr: 'كانت الخريطة تظهر شجرة كبيرة، ونهرًا، وجسرًا قديمًا. وضع بوبي قبعة المستكشف: توك… توك… وحمل حقيبته الصغيرة: الكلمات! وقال: من يريد أن يأتي معي؟ رفع يده الصغيرة: أنا! (أي أنت يا صديقي!)',
            textEn: 'The map showed a big tree, a river, and an old bridge. Bobby put on his explorer hat: tap… tap… and packed his little bag: Words! He said: Who wants to come with me? He raised his little wing: Me! (That means you, my friend!)',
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
            pageNumber: 3,
            illustrationEmoji: '🌉🔑',
            textAr: 'عند جسر خشبي قديم، ظهرت حجارة مكتوب عليها: صَدق… أمانة… صبر. قال صوت خفي: «اصعد فقط على أحجار المعاني الطيبة». تذكر بوبي قصصه، فمشى بثقة: الصدق… الأمانة… الصبر… حتى عبر الجسر كله.',
            textEn: 'At an old wooden bridge, stones read: Honesty… Trust… Patience. A hidden voice said: “Step only on the stones of good meanings.” Bobby remembered his stories and walked with confidence: Honesty… Trust… Patience… until he crossed the whole bridge.',
          },
          {
            id: 'p-bt-2b',
            pageNumber: 4,
            illustrationEmoji: '🌬️🪨',
            textAr: 'في المنتصف هزّت الرياح الجسر: كرك… كرك… وظهر حجر مكتوب عليه «كذب». تراجع بوبي خطوة: لا! هذه ليست من معاني! وتجاوزها بحذر. تنفس الصعداء: فوووه… عبرت!',
            textEn: 'In the middle, the wind shook the bridge: creak… creak… and a stone appeared reading “Lie.” Bobby stepped back: No! That is not one of my meanings! He passed it carefully. He sighed: Phew… I made it!',
          },
          {
            id: 'p-bt-2c',
            pageNumber: 5,
            illustrationEmoji: '🗣️✨',
            textAr: 'قال الصوت الخفي: أحسنت يا بوبي! من يعرف معاني الكلمات يمشي بأمان. رفع بوبي رأسه: أوه! أرى الصندوق الذهبي يلمع هناك!',
            textEn: 'The hidden voice said: Well done, Bobby! Whoever knows the meaning of words walks safely. Bobby looked up: Oh! I can see the golden chest shining over there!',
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
            pageNumber: 6,
            illustrationEmoji: '💎📚✨',
            textAr: 'في آخر الطريق، فتح بوبي صندوقًا ذهبيًا كبيرًا: كريك… فوجد بداخله كتابًا يلمع كالشمس! كُتب على غلافه: «كل من يقرأه يصبح أذكى». ضحك بوبي وسعده عظيم، لأنه عرف أن الكنز الحقيقي هو الكلمات التي في رأسه.',
            textEn: 'At the end of the path, Bobby opened a big golden chest: creak… inside was a book shining like the sun! Its cover read: “Whoever reads it grows wiser.” Bobby laughed with joy, because he knew the real treasure was the words in his head.',
          },
          {
            id: 'p-bt-3b',
            pageNumber: 7,
            illustrationEmoji: '📖🦉🌟',
            textAr: 'أغلق الصندوق، وحضن الكتاب، وقال: الكلمات التي تعلمتها من القصص هي الكنز. كل قصة قرأتها أضافت إليّ نورًا. وأنت؟ كم قصة قرأت اليوم؟',
            textEn: 'He closed the chest, hugged the book and said: The words I learned from stories are the treasure. Every story I read added light to me. And you? How many stories did you read today?',
          },
          {
            id: 'p-bt-3c',
            pageNumber: 8,
            illustrationEmoji: '🏠📖🦉',
            textAr: 'عاد بوبي إلى بيته يحمل الكتاب، وقرأ لأصدقائه: البومة والعصفور والأرنب. قال العصفور: كم قصة قرأت؟ ضحك بوبي: كل يوم قصة!',
            textEn: 'Bobby went home with the book and read to his friends: the owl, the bird and the rabbit. The bird asked: How many stories did you read? Bobby laughed: One story every day!',
          },
        ],
      },
      {
        id: 'ch-bt-4',
        titleAr: 'الجزء الرابع: الدرس المستفاد',
        titleEn: 'Part 4: The Lesson',
        pages: [
          {
            id: 'p-bt-lesson',
            pageNumber: 9,
            illustrationEmoji: '🧠🗝️',
            textAr: 'الدرس المستفاد: الكنز الحقيقي هو المعرفة التي تجمعها من كل قصة. الصدق والأمانة والصبر هي حجارة الطريق. جرّب أنت: اكتب في دفترك أغلى كلمة تعلمتها من قصة.',
            textEn: 'The lesson: The real treasure is the knowledge you gather from every story. Honesty, trust and patience are the stones of the path. Try it yourself: write in your notebook the most precious word you learned from a story.',
          },
        ],
      },
    ],
  },
];

/**
 * Bump when the book catalogue files change. Stored in db.meta so an installed
 * app can skip loading the three catalogue chunks entirely.
 */
export const SEED_VERSION = 1;

/**
 * sha256 (first 16 hex chars) of the canonical book catalogue JSON.
 * Checked by tests/integration/seed-version-hash.test.ts: if the catalogue
 * changes without bumping SEED_VERSION, that test fails with instructions.
 * Nothing is hashed at runtime.
 */
export const SEED_VERSION_HASH = 'eef2aea3fe6b6401';

/**
 * Load the 150-book catalogue on demand so the three age-group files stay out
 * of the initial bundle (one dynamic chunk per shelf).
 */
export const loadInitialBooks = async (): Promise<Book[]> => {
  const [shelf46, shelf79, shelf1012] = await Promise.all([
    import('./books/books-4-6'),
    import('./books/books-7-9'),
    import('./books/books-10-12'),
  ]);
  return [...shelf46.BOOKS_4_6, ...shelf79.BOOKS_7_9, ...shelf1012.BOOKS_10_12];
};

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
      } else if (!existing.archived && (existing.contentVersion ?? 0) < (s.contentVersion ?? 0)) {
        // Text refresh: replaces the story content in place. Reading progress stores
        // chapter/page indexes only, and enriched stories keep every existing page
        // in its position, so progress and favorites stay valid.
        await db.stories.put({ ...s, archived: existing.archived });
      } else if (!existing.coverImage && s.coverImage) {
        await db.stories.update(s.id, { coverImage: s.coverImage });
      }
    }
  }
  await syncRemoteStories();
  await syncRemoteQuizzes();
  const seedMeta = await db.meta.get('seedVersion');
  if (seedMeta?.value !== String(SEED_VERSION)) {
    const initialBooks = await loadInitialBooks();
    const existingBooks = await db.books.toArray();
    if (existingBooks.length === 0) {
      await db.books.bulkAdd(initialBooks);
    } else {
      // Upgrade path: insert newly added books and expand short starter books.
      const existingById = new Map(existingBooks.map((b) => [b.id, b]));
      const toUpsert: Book[] = [];
      for (const book of initialBooks) {
        const existing = existingById.get(book.id);
        if (!existing || existing.pagesCount < book.pagesCount) {
          toUpsert.push(book);
        }
      }
      if (toUpsert.length > 0) {
        await db.books.bulkPut(toUpsert);
      }
    }
    await db.meta.put({ key: 'seedVersion', value: String(SEED_VERSION) });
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
      if (!existing) {
        await db.stories.add(st);
      } else if (!existing.archived && (existing.contentVersion ?? 0) < (st.contentVersion ?? 0)) {
        // Enriched text for an existing story: refresh content, keep archive state.
        // Existing pages keep their chapter/page positions, so progress stays valid.
        await db.stories.put({ ...st, archived: existing.archived });
      }
    }
  } catch {
    /* offline or missing file: keep local library */
  }
}

// Dynamic quizzes: ./content/quizzes.json is upserted by quiz id, and only when its
// contentVersion is newer. quizAttempts live in another table and are never touched,
// so a child's history survives every content update.
export async function syncRemoteQuizzes(): Promise<void> {
  try {
    const res = await fetch('./content/quizzes.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const list = (await res.json()) as Quiz[];
    if (!Array.isArray(list)) return;
    for (const quiz of list) {
      if (!quiz?.id || !Array.isArray(quiz.questions)) continue;
      const existing = await db.quizzes.get(quiz.id);
      if (!existing || (existing.contentVersion ?? 0) < (quiz.contentVersion ?? 0)) {
        await db.quizzes.put(quiz);
      }
    }
  } catch {
    /* offline or missing file: keep local quizzes */
  }
}
