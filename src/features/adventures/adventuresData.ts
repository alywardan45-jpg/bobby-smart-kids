// مغامرات بوبي — learning adventures with locked stage progression.
// Stages reuse real lessons (questions pulled from lessonsData) or carry
// their own original activities. All content is original to Bobby Smart Kids.
import type { AgeBand } from '../bobby-character/bobbyLines';
import { ALL_LESSONS } from '../lessons/lessonsData';
import type { LessonQuestion } from '../lessons/types';
import { ALPHABET_GROUPS, ARABIC_ALPHABET, letterSayAr, letterSayEn, type AlphabetLetter } from './arabicAlphabet';

export interface TapCard {
  emoji: string;
  labelAr: string;
  labelEn: string;
  /** What Bobby pronounces when tapped. */
  sayAr: string;
  sayEn: string;
  factAr?: string;
  factEn?: string;
}

export interface AdventureStage {
  id: string;
  titleAr: string;
  titleEn: string;
  emoji: string;
  /** Bobby's spoken introduction to the stage. */
  introAr: string;
  introEn: string;
  image?: string;
  /** Story/explanation paragraphs. */
  bodyAr?: string[];
  bodyEn?: string[];
  /** Tap-to-hear cards (letters, numbers, animals, English words...). */
  cards?: TapCard[];
  /** Reuse an existing lesson's practice questions. */
  lessonId?: string;
  /** Own questions when not reusing a lesson. */
  questions?: LessonQuestion[];
  /** Pronunciation activity: say the target word into the mic.
   *  `lang` defaults to 'en'; Arabic items are spoken/transcribed in Arabic
   *  and matched after Arabic normalisation (harakat-insensitive). */
  pronounce?: { word: string; emoji: string; hintAr: string; lang?: 'ar' | 'en'; say?: string }[];
  rewardPoints: number;
}

export interface Adventure {
  id: string;
  titleAr: string;
  titleEn: string;
  emoji: string;
  cover: string;
  descriptionAr: string;
  descriptionEn: string;
  ageBands: AgeBand[];
  medalAr: string;
  medalEn: string;
  stages: AdventureStage[];
}

const q = (
  id: string,
  promptAr: string,
  promptEn: string,
  optionsAr: string[],
  optionsEn: string[],
  correctIndex: number,
  explanationAr: string,
  explanationEn: string,
): LessonQuestion => ({ id, promptAr, promptEn, optionsAr, optionsEn, correctIndex, explanationAr, explanationEn });


// --- Arabic alphabet helpers (all 28 letters, 4 groups of 7) ---
const letterCard = (l: AlphabetLetter): TapCard => ({
  emoji: l.emoji,
  labelAr: `${l.letter} — ${l.wordPlainAr}`,
  labelEn: `${l.nameEn} — ${l.wordPlainAr} (${l.meaningEn})`,
  sayAr: letterSayAr(l),
  sayEn: letterSayEn(l),
  factAr: `حرف ${l.nameAr} · ${l.soundAr}`,
  factEn: l.soundAr,
});

const letterPronounce = (l: AlphabetLetter) => ({
  word: l.wordPlainAr,
  emoji: l.emoji,
  hintAr: `اسمع بوبي يقول «حرف ${l.nameAr}… ${l.wordAr}» ثم كرّر الكلمة بنفسك`,
  lang: 'ar' as const,
  say: letterSayAr(l),
});

/** «بأي حرف تبدأ كلمة…؟» question for one letter, distractors from its group. */
const letterQuestion = (stageId: string, n: number, target: AlphabetLetter, group: AlphabetLetter[]) => {
  const others = group.filter((l) => l.letter !== target.letter);
  const picks = [others[(n * 2) % others.length], others[(n * 2 + 3) % others.length]];
  const options = [target, ...picks];
  // Rotate so the correct answer is not always first.
  const rot = n % 3;
  const rotated = [...options.slice(rot), ...options.slice(0, rot)];
  return q(
    `${stageId}-q${n + 1}`,
    `بأي حرف تبدأ كلمة «${target.wordPlainAr}» ${target.emoji}؟`,
    `Which letter starts the word "${target.wordPlainAr}" (${target.meaningEn})?`,
    rotated.map((l) => l.letter),
    rotated.map((l) => l.nameEn),
    rotated.indexOf(target),
    `«${target.wordPlainAr}» تبدأ بحرف ${target.nameAr} «${target.letter}».`,
    `"${target.wordPlainAr}" starts with ${target.nameEn}.`,
  );
};

const letterGroupStage = (
  id: string,
  groupIndex: number,
  titleAr: string,
  titleEn: string,
  emoji: string,
  introAr: string,
  introEn: string,
  pronounceIdx: number[],
  questionIdx: number[],
  rewardPoints: number,
): AdventureStage => {
  const group = ALPHABET_GROUPS[groupIndex];
  return {
    id, titleAr, titleEn, emoji, introAr, introEn,
    bodyAr: [
      `هيا نتعلم سبعة حروف جديدة: ${group.map((l) => l.letter).join('، ')}. اضغط على كل حرف لتسمع اسمه وصوته وكلمة تبدأ به، ثم كرّر النطق مع بوبي بالميكروفون!`,
    ],
    bodyEn: [
      `Let us learn seven new letters: ${group.map((l) => l.nameEn).join(', ')}. Tap each letter to hear its name, sound and a word, then repeat it with Bobby!`,
    ],
    cards: group.map(letterCard),
    pronounce: pronounceIdx.map((i) => letterPronounce(group[i])),
    questions: questionIdx.map((qi, n) => letterQuestion(id, n, group[qi], group)),
    rewardPoints,
  };
};

const IMG = './assets/illustrations/adventures';

export const ADVENTURES: Adventure[] = [
  {
    id: 'letters',
    titleAr: 'مغامرة بوبي في عالم الحروف',
    titleEn: "Bobby's Adventure in the Land of Letters",
    emoji: '🔤',
    cover: `${IMG}/letters.jpg`,
    descriptionAr: 'تعرّف على الحروف الأبجدية العربية الثمانية والعشرين كلها وانطقها مع بوبي، حرفاً بعد حرف!',
    descriptionEn: 'Learn and pronounce all 28 Arabic alphabet letters with Bobby, one by one!',
    ageBands: ['4-5', '5-6', '6-8'],
    medalAr: 'ميدالية بطل الحروف',
    medalEn: 'Letter Hero Medal',
    stages: [
      letterGroupStage(
        'letters-1', 0, 'الحروف من أ إلى خ', 'Letters Alif to Khaa', '🌱',
        'أهلاً بك في عالم الحروف! سنتعلم الحروف الأبجدية كلها، سبعة حروف في كل مرحلة. اضغط على كل حرف لتسمع صوته معي، ثم انطقه بنفسك!',
        'Welcome to the Land of Letters! We will learn the whole Arabic alphabet, seven letters per stage. Tap each letter to hear it, then say it yourself!',
        [0, 1, 4], [1, 2, 5], 20,
      ),
      {
        id: 'letters-2', titleAr: 'الحروف والأصوات', titleEn: 'Letters & Sounds', emoji: '🎵',
        introAr: 'الآن درس كامل عن الحروف والأصوات من دروسنا التعليمية!',
        introEn: 'Now a full lesson about letters and sounds from our lessons!',
        lessonId: 'ar-pre-1', rewardPoints: 25,
      },
      {
        id: 'letters-3', titleAr: 'كلماتي الأولى', titleEn: 'My First Words', emoji: '📖',
        introAr: 'أحسنت! هيا نقرأ كلماتنا الأولى معاً.',
        introEn: 'Well done! Let us read our first words together.',
        lessonId: 'ar-pre-2', rewardPoints: 25,
      },
      letterGroupStage(
        'letters-5', 1, 'الحروف من د إلى ص', 'Letters Dal to Saad', '🐔',
        'سبعة حروف جديدة تنتظرك: من الدال إلى الصاد. اسمع كل حرف وانطقه معي!',
        'Seven new letters await you: Dal to Saad. Hear each letter and say it with me!',
        [0, 4, 5], [0, 3, 6], 25,
      ),
      letterGroupStage(
        'letters-6', 2, 'الحروف من ض إلى ق', 'Letters Daad to Qaf', '🐸',
        'واصل يا بطل! حروفنا الآن من الضاد إلى القاف، فيها الضفدع والفراشة والقمر.',
        'Keep going, hero! Now Daad to Qaf, with the frog, butterfly and moon.',
        [0, 5, 6], [1, 3, 5], 25,
      ),
      letterGroupStage(
        'letters-7', 3, 'الحروف من ك إلى ي', 'Letters Kaf to Yaa', '📖',
        'المجموعة الأخيرة من الحروف: من الكاف إلى الياء. بعدها تكون عرفت الحروف الأبجدية كلها!',
        'The last group of letters: Kaf to Yaa. After this you will know the whole alphabet!',
        [0, 4, 6], [2, 4, 6], 25,
      ),
      {
        id: 'letters-8', titleAr: 'لوحة الحروف كلها', titleEn: 'The Whole Alphabet Board', emoji: '🗂️',
        introAr: 'هذه لوحة الحروف الأبجدية الثمانية والعشرين كلها! اضغط على أي حرف لتسمعه، وكرّر النطق مع بوبي.',
        introEn: 'This is the board of all 28 Arabic letters! Tap any letter to hear it, and repeat with Bobby.',
        bodyAr: ['راجع الحروف كلها من الألف إلى الياء، واضغط على الحروف التي تريد سماعها مرة أخرى قبل تحدي الحروف الأخير.'],
        bodyEn: ['Review all the letters from Alif to Yaa, and tap the ones you want to hear again before the final challenge.'],
        cards: ARABIC_ALPHABET.map(letterCard),
        pronounce: [ARABIC_ALPHABET[0], ARABIC_ALPHABET[12], ARABIC_ALPHABET[19], ARABIC_ALPHABET[27]].map(letterPronounce),
        questions: [
          letterQuestion('letters-8', 0, ARABIC_ALPHABET[4], ALPHABET_GROUPS[0]),
          letterQuestion('letters-8', 1, ARABIC_ALPHABET[10], ALPHABET_GROUPS[1]),
          letterQuestion('letters-8', 2, ARABIC_ALPHABET[17], ALPHABET_GROUPS[2]),
          letterQuestion('letters-8', 3, ARABIC_ALPHABET[25], ALPHABET_GROUPS[3]),
        ],
        rewardPoints: 30,
      },
      {
        id: 'letters-4', titleAr: 'تحدي الحروف', titleEn: 'Letter Challenge', emoji: '🏆',
        introAr: 'المرحلة الأخيرة! أجب عن الأسئلة لتنال ميدالية بطل الحروف.',
        introEn: 'Final stage! Answer the questions to earn the Letter Hero medal.',
        questions: [
          q('letters-4-q1', 'أي كلمة تبدأ بحرف الثاء؟', 'Which word starts with Thaa?', ['ثعلب', 'أسد', 'بطة'], ['Fox (thalab)', 'Lion (asad)', 'Duck (batta)'], 0, 'ثعلب تبدأ بالثاء.', 'Thalab starts with Thaa.'),
          q('letters-4-q2', 'ما الحرف الذي يأتي بعد الباء؟', 'Which letter comes after Baa?', ['أ', 'ت', 'ث'], ['Alif', 'Taa', 'Thaa'], 1, 'بعد الباء تأتي التاء.', 'Taa comes after Baa.'),
          letterQuestion('letters-4', 2, ARABIC_ALPHABET[12], ALPHABET_GROUPS[1]),
          letterQuestion('letters-4', 3, ARABIC_ALPHABET[19], ALPHABET_GROUPS[2]),
          letterQuestion('letters-4', 4, ARABIC_ALPHABET[24], ALPHABET_GROUPS[3]),
          q('letters-4-q6', 'كم عدد حروف الأبجدية العربية؟', 'How many letters are in the Arabic alphabet?', ['26', '28', '30'], ['26', '28', '30'], 1, 'الحروف الأبجدية العربية 28 حرفاً، من الألف إلى الياء.', 'The Arabic alphabet has 28 letters, from Alif to Yaa.'),
        ],
        rewardPoints: 40,
      },
    ],
  },
  {
    id: 'numbers',
    titleAr: 'مغامرة بوبي في مملكة الأرقام',
    titleEn: "Bobby's Adventure in the Number Kingdom",
    emoji: '👑',
    cover: `${IMG}/numbers.jpg`,
    descriptionAr: 'عدّ مع بوبي من 1 إلى 10 واكتشف الأشكال والألوان في مملكة الأرقام!',
    descriptionEn: 'Count with Bobby from 1 to 10 and discover shapes and colours!',
    ageBands: ['4-5', '5-6'],
    medalAr: 'ميدالية ملك الأرقام',
    medalEn: 'Number King Medal',
    stages: [
      {
        id: 'numbers-1', titleAr: 'عدّ مع بوبي', titleEn: 'Count with Bobby', emoji: '⭐',
        introAr: 'اضغط على كل رقم واسمعه، وعدّ النجوم معي!',
        introEn: 'Tap each number, hear it, and count the stars with me!',
        cards: [1, 2, 3, 4, 5].map((n) => ({
          emoji: '⭐'.repeat(n), labelAr: `${n}`, labelEn: `${n}`,
          sayAr: `${['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة'][n - 1]}`,
          sayEn: ['One', 'Two', 'Three', 'Four', 'Five'][n - 1],
        })),
        questions: [
          q('numbers-1-q1', 'كم نجمة هنا؟ ⭐⭐⭐', 'How many stars? ⭐⭐⭐', ['2', '3', '4'], ['2', '3', '4'], 1, 'ثلاث نجوم.', 'Three stars.'),
          q('numbers-1-q2', 'ما الرقم الذي يأتي بعد 4؟', 'What comes after 4?', ['3', '5', '6'], ['3', '5', '6'], 1, 'بعد 4 يأتي 5.', '5 comes after 4.'),
        ],
        rewardPoints: 20,
      },
      {
        id: 'numbers-2', titleAr: 'الأعداد من 1 إلى 10', titleEn: 'Numbers 1 to 10', emoji: '🔢',
        introAr: 'درس الأعداد والعدّ من دروس الرياضيات!',
        introEn: 'The numbers and counting lesson from mathematics!',
        lessonId: 'math-pre-1', rewardPoints: 25,
      },
      {
        id: 'numbers-3', titleAr: 'الأشكال والألوان', titleEn: 'Shapes & Colours', emoji: '🔺',
        introAr: 'هيا نكتشف الأشكال الهندسية والألوان الجميلة!',
        introEn: 'Let us discover geometric shapes and beautiful colours!',
        lessonId: 'math-pre-2', rewardPoints: 25,
      },
      {
        id: 'numbers-4', titleAr: 'تاج مملكة الأرقام', titleEn: 'Crown of the Number Kingdom', emoji: '👑',
        introAr: 'أجب عن الأسئلة الأخيرة لتنال تاج مملكة الأرقام!',
        introEn: 'Answer the final questions to earn the Number Kingdom crown!',
        questions: [
          q('numbers-4-q1', 'كم أصبعاً في اليد الواحدة؟', 'How many fingers on one hand?', ['4', '5', '6'], ['4', '5', '6'], 1, 'خمسة أصابع.', 'Five fingers.'),
          q('numbers-4-q2', 'أي رقم أكبر؟', 'Which number is bigger?', ['7', '9', '5'], ['7', '9', '5'], 1, '9 هو الأكبر.', '9 is the biggest.'),
          q('numbers-4-q3', 'كم ضلعاً للمثلث؟', 'How many sides does a triangle have?', ['3', '4', '5'], ['3', '4', '5'], 0, 'للمثلث 3 أضلاع.', 'A triangle has 3 sides.'),
        ],
        rewardPoints: 30,
      },
    ],
  },
  {
    id: 'seasons',
    titleAr: 'رحلة بوبي في الفصول الأربعة',
    titleEn: "Bobby's Journey Through the Four Seasons",
    emoji: '🍂',
    cover: `${IMG}/seasons.jpg`,
    descriptionAr: 'رحلة قصصية مع بوبي عبر الربيع والصيف والخريف والشتاء، مع اختبار في النهاية!',
    descriptionEn: 'A story journey with Bobby through spring, summer, autumn and winter, with a final quiz!',
    ageBands: ['4-5', '5-6', '6-8', '8-10'],
    medalAr: 'ميدالية مستكشف الفصول',
    medalEn: 'Seasons Explorer Medal',
    stages: [
      {
        id: 'seasons-spring', titleAr: 'فصل الربيع', titleEn: 'Spring', emoji: '🌸', image: `${IMG}/season-spring.jpg`,
        introAr: 'بدأت رحلتنا! انظر، الزهور تتفتح والفراشات تطير. هذا هو الربيع!',
        introEn: 'Our journey begins! Look, flowers bloom and butterflies fly. This is spring!',
        bodyAr: [
          'في فصل الربيع يصبح الطقس معتدلاً ولطيفاً، لا حاراً ولا بارداً.',
          'تتفتح الزهور الملونة، وتخضرّ أوراق الأشجار، وتغرد العصافير في الصباح.',
          'يلبس بوبي ملابس خفيفة ويلعب في الحديقة بين الأزهار والفراشات.',
        ],
        bodyEn: [
          'In spring the weather becomes mild and gentle, neither hot nor cold.',
          'Colourful flowers bloom, tree leaves turn green, and birds sing in the morning.',
          'Bobby wears light clothes and plays in the garden among flowers and butterflies.',
        ],
        questions: [
          q('seasons-spring-q1', 'ماذا يحدث للزهور في الربيع؟', 'What happens to flowers in spring?', ['تتفتح', 'تتساقط', 'تتجمد'], ['They bloom', 'They fall', 'They freeze'], 0, 'في الربيع تتفتح الزهور.', 'In spring, flowers bloom.'),
          q('seasons-spring-q2', 'كيف يكون طقس الربيع؟', 'How is spring weather?', ['حار جداً', 'معتدل ولطيف', 'بارد جداً'], ['Very hot', 'Mild and gentle', 'Very cold'], 1, 'طقس الربيع معتدل.', 'Spring weather is mild.'),
        ],
        rewardPoints: 25,
      },
      {
        id: 'seasons-summer', titleAr: 'فصل الصيف', titleEn: 'Summer', emoji: '☀️', image: `${IMG}/season-summer.jpg`,
        introAr: 'الشمس مشرقة والبحر ينادينا! هيا إلى الشاطئ مع بوبي.',
        introEn: 'The sun is shining and the sea is calling! To the beach with Bobby.',
        bodyAr: [
          'في فصل الصيف تكون الشمس قوية والطقس حاراً، والأيام طويلة ومشمسة.',
          'نذهب إلى البحر لنسبح ونلعب بالرمل، ونأكل المثلجات اللذيذة.',
          'يلبس بوبي قبعة ونظارة شمسية وملابس صيفية خفيفة، ويشرب الماء كثيراً.',
        ],
        bodyEn: [
          'In summer the sun is strong, the weather is hot, and days are long and sunny.',
          'We go to the sea to swim and play in the sand, and eat yummy ice cream.',
          'Bobby wears a hat, sunglasses and light summer clothes, and drinks lots of water.',
        ],
        questions: [
          q('seasons-summer-q1', 'أين نسبح في الصيف؟', 'Where do we swim in summer?', ['في البحر', 'في الثلج', 'في الغابة'], ['In the sea', 'In the snow', 'In the forest'], 0, 'نسبح في البحر صيفاً.', 'We swim in the sea in summer.'),
          q('seasons-summer-q2', 'ماذا يلبس بوبي في الصيف؟', 'What does Bobby wear in summer?', ['معطفاً ثقيلاً', 'قبعة ونظارة شمسية', 'وشاحاً صوفياً'], ['A heavy coat', 'A hat and sunglasses', 'A wool scarf'], 1, 'في الصيف نلبس ملابس خفيفة وقبعة.', 'In summer we wear light clothes and a hat.'),
        ],
        rewardPoints: 25,
      },
      {
        id: 'seasons-autumn', titleAr: 'فصل الخريف', titleEn: 'Autumn', emoji: '🍁', image: `${IMG}/season-autumn.jpg`,
        introAr: 'الأوراق تتساقط كالمطر الذهبي! هذا هو الخريف يا صديقي.',
        introEn: 'Leaves fall like golden rain! This is autumn, my friend.',
        bodyAr: [
          'في فصل الخريف يتغير الطقس ويصبح أبرد قليلاً، وتبدأ الغيوم في الظهور.',
          'تتلون أوراق الأشجار بالأصفر والبرتقالي ثم تتساقط على الأرض.',
          'يجمع بوبي الأوراق المتساقطة ويلعب بها، ويلبس ملابس أدفأ قليلاً.',
        ],
        bodyEn: [
          'In autumn the weather changes and gets a little cooler, and clouds appear.',
          'Tree leaves turn yellow and orange, then fall to the ground.',
          'Bobby collects the fallen leaves and plays with them, wearing slightly warmer clothes.',
        ],
        questions: [
          q('seasons-autumn-q1', 'ماذا يحدث لأوراق الأشجار في الخريف؟', 'What happens to tree leaves in autumn?', ['تخضرّ', 'تتساقط', 'تزهر'], ['Turn green', 'Fall down', 'Blossom'], 1, 'في الخريف تتساقط الأوراق.', 'In autumn, leaves fall.'),
          q('seasons-autumn-q2', 'ما ألوان أوراق الخريف؟', 'What colours are autumn leaves?', ['أصفر وبرتقالي', 'أزرق وبنفسجي', 'أبيض وأسود'], ['Yellow and orange', 'Blue and purple', 'White and black'], 0, 'أوراق الخريف صفراء وبرتقالية.', 'Autumn leaves are yellow and orange.'),
        ],
        rewardPoints: 25,
      },
      {
        id: 'seasons-winter', titleAr: 'فصل الشتاء', titleEn: 'Winter', emoji: '❄️', image: `${IMG}/season-winter.jpg`,
        introAr: 'المطر ينزل والجو بارد! البس معطفك وتعالَ مع بوبي.',
        introEn: 'Rain is falling and it is cold! Put on your coat and come with Bobby.',
        bodyAr: [
          'في فصل الشتاء يكون الطقس بارداً، وينزل المطر، وأحياناً يتساقط الثلج الأبيض.',
          'نلبس المعطف الثقيل والوشاح والقفازات لنشعر بالدفء.',
          'يحب بوبي شرب الشوكولاتة الساخنة والجلوس قرب النافذة وهو يشاهد المطر.',
        ],
        bodyEn: [
          'In winter the weather is cold, rain falls, and sometimes white snow falls too.',
          'We wear a heavy coat, scarf and gloves to feel warm.',
          'Bobby loves drinking hot chocolate and watching the rain by the window.',
        ],
        questions: [
          q('seasons-winter-q1', 'ماذا ينزل من السماء في الشتاء؟', 'What falls from the sky in winter?', ['المطر والثلج', 'الزهور', 'الأوراق فقط'], ['Rain and snow', 'Flowers', 'Only leaves'], 0, 'في الشتاء ينزل المطر والثلج.', 'In winter, rain and snow fall.'),
          q('seasons-winter-q2', 'ماذا نلبس في الشتاء؟', 'What do we wear in winter?', ['ملابس سباحة', 'معطفاً ووشاحاً', 'قبعة شمس'], ['Swimsuit', 'Coat and scarf', 'Sun hat'], 1, 'في الشتاء نلبس ملابس دافئة.', 'In winter we wear warm clothes.'),
        ],
        rewardPoints: 25,
      },
      {
        id: 'seasons-quiz', titleAr: 'اختبار الفصول الأربعة', titleEn: 'Four Seasons Quiz', emoji: '🏆',
        introAr: 'أكملت الرحلة! الآن اختبار الفصول الأربعة، وأنا واثق أنك ستتفوق!',
        introEn: 'You finished the journey! Now the four seasons quiz — I know you will shine!',
        questions: [
          q('seasons-quiz-q1', 'في أي فصل تتفتح الزهور؟', 'In which season do flowers bloom?', ['الربيع', 'الشتاء', 'الخريف'], ['Spring', 'Winter', 'Autumn'], 0, 'الزهور تتفتح في الربيع.', 'Flowers bloom in spring.'),
          q('seasons-quiz-q2', 'في أي فصل نذهب إلى البحر؟', 'In which season do we go to the sea?', ['الشتاء', 'الصيف', 'الربيع'], ['Winter', 'Summer', 'Spring'], 1, 'نذهب إلى البحر في الصيف.', 'We go to the sea in summer.'),
          q('seasons-quiz-q3', 'في أي فصل تتساقط أوراق الأشجار؟', 'In which season do leaves fall?', ['الصيف', 'الربيع', 'الخريف'], ['Summer', 'Spring', 'Autumn'], 2, 'الأوراق تتساقط في الخريف.', 'Leaves fall in autumn.'),
          q('seasons-quiz-q4', 'في أي فصل ينزل المطر والثلج؟', 'In which season do rain and snow fall?', ['الشتاء', 'الصيف', 'الربيع'], ['Winter', 'Summer', 'Spring'], 0, 'المطر والثلج في الشتاء.', 'Rain and snow fall in winter.'),
          q('seasons-quiz-q5', 'متى نلبس المعطف والوشاح؟', 'When do we wear a coat and scarf?', ['في الصيف', 'في الشتاء', 'في الربيع'], ['In summer', 'In winter', 'In spring'], 1, 'نلبس المعطف في الشتاء.', 'We wear a coat in winter.'),
          q('seasons-quiz-q6', 'كم عدد فصول السنة؟', 'How many seasons are there in a year?', ['ثلاثة', 'أربعة', 'خمسة'], ['Three', 'Four', 'Five'], 1, 'للسنة أربعة فصول.', 'A year has four seasons.'),
        ],
        rewardPoints: 40,
      },
    ],
  },
  {
    id: 'animals',
    titleAr: 'مغامرة بوبي في عالم الحيوانات',
    titleEn: "Bobby's Adventure in the Animal World",
    emoji: '🦁',
    cover: `${IMG}/animals.jpg`,
    descriptionAr: 'قابل الأسد والأرنب والسلحفاة والعصفور، وتعرّف على أصواتهم وأماكن عيشهم!',
    descriptionEn: 'Meet the lion, rabbit, turtle and bird — learn their sounds and homes!',
    ageBands: ['4-5', '5-6', '6-8'],
    medalAr: 'ميدالية صديق الحيوانات',
    medalEn: 'Animal Friend Medal',
    stages: [
      {
        id: 'animals-1', titleAr: 'أصدقاء الغابة', titleEn: 'Forest Friends', emoji: '🌳',
        introAr: 'اضغط على كل حيوان لتسمع اسمه وحقيقة ممتعة عنه!',
        introEn: 'Tap each animal to hear its name and a fun fact!',
        cards: [
          { emoji: '🦁', labelAr: 'الأسد', labelEn: 'Lion', sayAr: 'الأسد، ملك الغابة، صوته زئير قوي', sayEn: 'Lion, king of the jungle, roars loudly', factAr: 'صوته يسمى الزئير', factEn: 'Its sound is a roar' },
          { emoji: '🐰', labelAr: 'الأرنب', labelEn: 'Rabbit', sayAr: 'الأرنب، يحب الجزر ويقفز بسرعة', sayEn: 'Rabbit loves carrots and hops fast', factAr: 'يحب أكل الجزر', factEn: 'Loves eating carrots' },
          { emoji: '🐢', labelAr: 'السلحفاة', labelEn: 'Turtle', sayAr: 'السلحفاة، تمشي ببطء وتحمل بيتها على ظهرها', sayEn: 'Turtle walks slowly and carries its home on its back', factAr: 'بيتها على ظهرها', factEn: 'Carries its home' },
          { emoji: '🐦', labelAr: 'العصفور', labelEn: 'Bird', sayAr: 'العصفور، يطير ويغرد في الصباح', sayEn: 'Bird flies and sings in the morning', factAr: 'يغرد في الصباح', factEn: 'Sings in the morning' },
        ],
        questions: [
          q('animals-1-q1', 'من هو ملك الغابة؟', 'Who is the king of the jungle?', ['الأرنب', 'الأسد', 'العصفور'], ['Rabbit', 'Lion', 'Bird'], 1, 'الأسد ملك الغابة.', 'The lion is king of the jungle.'),
          q('animals-1-q2', 'من يحب أكل الجزر؟', 'Who loves eating carrots?', ['السلحفاة', 'الأسد', 'الأرنب'], ['Turtle', 'Lion', 'Rabbit'], 2, 'الأرنب يحب الجزر.', 'The rabbit loves carrots.'),
        ],
        rewardPoints: 20,
      },
      {
        id: 'animals-2', titleAr: 'أصوات الحيوانات', titleEn: 'Animal Sounds', emoji: '🔊',
        introAr: 'استمع جيداً... من صاحب هذا الصوت؟',
        introEn: 'Listen carefully... whose sound is this?',
        cards: [
          { emoji: '🐱', labelAr: 'القطة — مواء', labelEn: 'Cat — meow', sayAr: 'القطة تقول مياو', sayEn: 'The cat says meow' },
          { emoji: '🐶', labelAr: 'الكلب — نباح', labelEn: 'Dog — bark', sayAr: 'الكلب ينبح هو هو', sayEn: 'The dog barks woof woof' },
          { emoji: '🐄', labelAr: 'البقرة — خوار', labelEn: 'Cow — moo', sayAr: 'البقرة تقول موو', sayEn: 'The cow says moo' },
          { emoji: '🦆', labelAr: 'البطة — بطبطة', labelEn: 'Duck — quack', sayAr: 'البطة تقول كواك كواك', sayEn: 'The duck says quack quack' },
        ],
        questions: [
          q('animals-2-q1', 'من يقول «مياو»؟', 'Who says "meow"?', ['الكلب', 'القطة', 'البقرة'], ['Dog', 'Cat', 'Cow'], 1, 'القطة تموء.', 'The cat meows.'),
          q('animals-2-q2', 'من يقول «كواك كواك»؟', 'Who says "quack quack"?', ['البطة', 'القطة', 'الكلب'], ['Duck', 'Cat', 'Dog'], 0, 'البطة تبطبط.', 'The duck quacks.'),
        ],
        rewardPoints: 20,
      },
      {
        id: 'animals-3', titleAr: 'تحدي عالم الحيوانات', titleEn: 'Animal World Challenge', emoji: '🏆',
        introAr: 'المرحلة الأخيرة لنيل ميدالية صديق الحيوانات!',
        introEn: 'Final stage for the Animal Friend medal!',
        questions: [
          q('animals-3-q1', 'أي حيوان يطير؟', 'Which animal flies?', ['السلحفاة', 'العصفور', 'الأسد'], ['Turtle', 'Bird', 'Lion'], 1, 'العصفور يطير بجناحيه.', 'The bird flies with its wings.'),
          q('animals-3-q2', 'أي حيوان يمشي ببطء ويحمل بيته؟', 'Which animal walks slowly and carries its home?', ['الأرنب', 'القطة', 'السلحفاة'], ['Rabbit', 'Cat', 'Turtle'], 2, 'السلحفاة تحمل بيتها على ظهرها.', 'The turtle carries its home.'),
          q('animals-3-q3', 'أين يعيش الأسد؟', 'Where does the lion live?', ['في البحر', 'في الغابة', 'في البيت'], ['In the sea', 'In the jungle', 'At home'], 1, 'الأسد يعيش في الغابة.', 'The lion lives in the jungle.'),
        ],
        rewardPoints: 30,
      },
    ],
  },
  {
    id: 'math',
    titleAr: 'رحلة بوبي في عالم الرياضيات',
    titleEn: "Bobby's Journey in the World of Mathematics",
    emoji: '🧮',
    cover: `${IMG}/math.jpg`,
    descriptionAr: 'من الجمع والطرح إلى الضرب والقسمة، رحلة حسابية ممتعة مع بوبي!',
    descriptionEn: 'From addition and subtraction to multiplication and division with Bobby!',
    ageBands: ['6-8', '8-10', '10-12'],
    medalAr: 'ميدالية بطل الرياضيات',
    medalEn: 'Maths Champion Medal',
    stages: [
      { id: 'math-1', titleAr: 'الجمع حتى 20', titleEn: 'Addition to 20', emoji: '➕', introAr: 'هيا نجمع الأعداد معاً يا بطل الرياضيات!', introEn: 'Let us add numbers together, maths champion!', lessonId: 'math-1-1', rewardPoints: 25 },
      { id: 'math-2', titleAr: 'الطرح حتى 20', titleEn: 'Subtraction to 20', emoji: '➖', introAr: 'أحسنت! الآن نتعلم الطرح خطوة خطوة.', introEn: 'Well done! Now subtraction, step by step.', lessonId: 'math-1-2', rewardPoints: 25 },
      { id: 'math-3', titleAr: 'جدول الضرب', titleEn: 'Multiplication', emoji: '✖️', introAr: 'الضرب هو جمع سريع! ركّز معي وستتقنه.', introEn: 'Multiplication is fast addition! Focus with me.', lessonId: 'math-3-1', rewardPoints: 30 },
      { id: 'math-4', titleAr: 'القسمة البسيطة', titleEn: 'Simple Division', emoji: '➗', introAr: 'المرحلة الأخيرة: نقسم بالتساوي مثل تقاسم الحلوى مع الأصدقاء!', introEn: 'Final stage: sharing equally, like sharing sweets with friends!', lessonId: 'math-3-2', rewardPoints: 35 },
    ],
  },
  {
    id: 'english',
    titleAr: 'مغامرة بوبي لتعلم اللغة الإنجليزية',
    titleEn: "Bobby's English Learning Adventure",
    emoji: '🇬🇧',
    cover: `${IMG}/english.jpg`,
    descriptionAr: 'حروف وكلمات إنجليزية، اسمعها وانطقها بنفسك مع بوبي!',
    descriptionEn: 'English letters and words — hear them and say them yourself with Bobby!',
    ageBands: ['5-6', '6-8', '8-10'],
    medalAr: 'ميدالية نجم الإنجليزية',
    medalEn: 'English Star Medal',
    stages: [
      {
        id: 'english-1', titleAr: 'حروف ABC', titleEn: 'ABC Letters', emoji: '🔡',
        introAr: 'اضغط على كل حرف لتسمع نطقه بالإنجليزية!',
        introEn: 'Tap each letter to hear it in English!',
        cards: [
          { emoji: '🍎', labelAr: 'A — Apple تفاحة', labelEn: 'A — Apple', sayAr: 'A, Apple', sayEn: 'A, Apple' },
          { emoji: '🐝', labelAr: 'B — Bee نحلة', labelEn: 'B — Bee', sayAr: 'B, Bee', sayEn: 'B, Bee' },
          { emoji: '🐱', labelAr: 'C — Cat قطة', labelEn: 'C — Cat', sayAr: 'C, Cat', sayEn: 'C, Cat' },
          { emoji: '🐶', labelAr: 'D — Dog كلب', labelEn: 'D — Dog', sayAr: 'D, Dog', sayEn: 'D, Dog' },
        ],
        questions: [
          q('english-1-q1', 'ما معنى Apple؟', 'What does "Apple" mean?', ['تفاحة', 'قطة', 'كلب'], ['Apple', 'Cat', 'Dog'], 0, 'Apple تعني تفاحة.', 'Apple means تفاحة.'),
          q('english-1-q2', 'بأي حرف تبدأ Cat؟', 'Which letter starts "Cat"?', ['A', 'B', 'C'], ['A', 'B', 'C'], 2, 'Cat تبدأ بحرف C.', 'Cat starts with C.'),
        ],
        rewardPoints: 20,
      },
      {
        id: 'english-2', titleAr: 'كلماتي الإنجليزية', titleEn: 'My English Words', emoji: '💬',
        introAr: 'كلمات جديدة: الألوان والحيوانات بالإنجليزية!',
        introEn: 'New words: colours and animals in English!',
        cards: [
          { emoji: '🔴', labelAr: 'Red — أحمر', labelEn: 'Red', sayAr: 'Red', sayEn: 'Red' },
          { emoji: '🔵', labelAr: 'Blue — أزرق', labelEn: 'Blue', sayAr: 'Blue', sayEn: 'Blue' },
          { emoji: '🦁', labelAr: 'Lion — أسد', labelEn: 'Lion', sayAr: 'Lion', sayEn: 'Lion' },
          { emoji: '🐰', labelAr: 'Rabbit — أرنب', labelEn: 'Rabbit', sayAr: 'Rabbit', sayEn: 'Rabbit' },
        ],
        questions: [
          q('english-2-q1', 'ما معنى Blue؟', 'What does "Blue" mean?', ['أحمر', 'أزرق', 'أخضر'], ['Red', 'Blue', 'Green'], 1, 'Blue تعني أزرق.', 'Blue means أزرق.'),
          q('english-2-q2', 'كيف نقول «أسد» بالإنجليزية؟', 'How do we say أسد in English?', ['Rabbit', 'Lion', 'Cat'], ['Rabbit', 'Lion', 'Cat'], 1, 'أسد بالإنجليزية Lion.', 'أسد is Lion.'),
        ],
        rewardPoints: 20,
      },
      {
        id: 'english-3', titleAr: 'انطق مع بوبي 🎙️', titleEn: 'Speak with Bobby 🎙️', emoji: '🎙️',
        introAr: 'دورك الآن! اضغط الميكروفون وانطق الكلمة بالإنجليزية، وسأستمع إليك!',
        introEn: 'Your turn! Tap the microphone and say the word in English — I will listen!',
        pronounce: [
          { word: 'apple', emoji: '🍎', hintAr: 'تفاحة' },
          { word: 'cat', emoji: '🐱', hintAr: 'قطة' },
          { word: 'lion', emoji: '🦁', hintAr: 'أسد' },
        ],
        questions: [
          q('english-3-q1', 'أي كلمة تعني «قطة»؟', 'Which word means قطة?', ['Apple', 'Cat', 'Lion'], ['Apple', 'Cat', 'Lion'], 1, 'Cat تعني قطة.', 'Cat means قطة.'),
        ],
        rewardPoints: 30,
      },
      {
        id: 'english-4', titleAr: 'تحدي نجم الإنجليزية', titleEn: 'English Star Challenge', emoji: '🏆',
        introAr: 'المرحلة الأخيرة لنيل ميدالية نجم الإنجليزية!',
        introEn: 'Final stage for the English Star medal!',
        questions: [
          q('english-4-q1', 'ما معنى Dog؟', 'What does "Dog" mean?', ['كلب', 'نحلة', 'أرنب'], ['Dog', 'Bee', 'Rabbit'], 0, 'Dog تعني كلب.', 'Dog means كلب.'),
          q('english-4-q2', 'كيف نقول «أحمر» بالإنجليزية؟', 'How do we say أحمر in English?', ['Blue', 'Red', 'Green'], ['Blue', 'Red', 'Green'], 1, 'أحمر بالإنجليزية Red.', 'أحمر is Red.'),
          q('english-4-q3', 'بأي حرف تبدأ Bee؟', 'Which letter starts "Bee"?', ['A', 'C', 'B'], ['A', 'C', 'B'], 2, 'Bee تبدأ بحرف B.', 'Bee starts with B.'),
        ],
        rewardPoints: 30,
      },
    ],
  },
];

export function stageQuestions(stage: AdventureStage): LessonQuestion[] {
  if (stage.questions) return stage.questions;
  if (stage.lessonId) return ALL_LESSONS.find((l) => l.id === stage.lessonId)?.questions ?? [];
  return [];
}

export function adventureById(id: string): Adventure | undefined {
  return ADVENTURES.find((a) => a.id === id);
}
