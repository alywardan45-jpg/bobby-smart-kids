// Language/runtime: TypeScript (NestJS) — pure, dependency-free intent + memory parser for Bobby.
// فهم الطفل: Arabic (MSA + Egyptian/Gulf dialect cues) and English kids' phrasing.
// Everything here is deterministic and unit-testable; no model call required.

export type AssistantIntent =
  | 'greeting' | 'feeling' | 'story' | 'book' | 'recommend' | 'quiz' | 'game'
  | 'math_solve' | 'math_practice' | 'explain' | 'word_meaning' | 'joke' | 'help' | 'general';

export type Emotion = 'happy' | 'sad' | 'bored' | 'scared' | 'tired' | 'angry';

export interface MathExpression { a: number; op: '+' | '-' | '*' | '/'; b: number; result: number }

export interface AssistantParse {
  intent: AssistantIntent;
  topic?: string;
  gameKey?: string;
  word?: string;
  emotion?: Emotion;
  math?: MathExpression;
  dialect: boolean;
}

export interface ExtractedMemories { likes: string[]; dislikes: string[] }

const AR_DIGITS: Record<string, string> = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
const WORD_NUMBERS: Record<string, number> = {
  صفر: 0, واحد: 1, اثنان: 2, اثنين: 2, ثلاثه: 3, ثلاث: 3, اربعه: 4, اربع: 4, خمسه: 5, خمس: 5,
  سته: 6, ست: 6, سبعه: 7, سبع: 7, ثمانيه: 8, ثمان: 8, تسعه: 9, تسع: 9, عشره: 10, عشر: 10,
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

export function normalizeKidsText(raw: string): string {
  let text = (raw ?? '').toLowerCase();
  text = text.replace(/[٠-٩]/g, (c) => AR_DIGITS[c] ?? c);
  text = text.normalize('NFKD').replace(/[ً-ٰٟ]/g, '').replace(/ـ/g, '');
  text = text.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ئ/g, 'ي').replace(/ؤ/g, 'و');
  text = text.replace(/×|✕|x(?=\s*\d)|·/g, '*').replace(/÷/g, '/');
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

function wordNumbersToDigits(text: string): string {
  let out = ` ${text} `;
  for (const [word, n] of Object.entries(WORD_NUMBERS)) {
    out = out.replace(new RegExp(`(^|[\\s؟?.,!])${word}([\\s؟?.,!]|$)|(\\d)([+\\-*/])(\\s*)${word}\\b`, 'g'), (_m, p1, p2, d1, d2) => {
      if (d1) return `${d1}${d2}${n}`;
      return `${p1}${n}${p2}`;
    });
  }
  return out.replace(/\s+/g, ' ').trim();
}

// NOTE: JS \b does not work around Arabic letters — use space-delimited matches.
const OP_WORDS: Array<[RegExp, MathExpression['op']]> = [
  [/(?:^|\s)زايد(?:\s|$)|(?:^|\s)plus(?:\s|$)/g, '+'],
  [/(?:^|\s)ناقص(?:\s|$)|(?:^|\s)minus(?:\s|$)/g, '-'],
  [/(?:^|\s)في(?:\s|$)|(?:^|\s)ضرب(?:\s|$)|(?:^|\s)times(?:\s|$)|(?:^|\s)multiplied by(?:\s|$)/g, '*'],
  [/(?:^|\s)علي(?:\s|$)|(?:^|\s)\u0642\u0633\u0645\u0647(?:\s|$)|(?:^|\s)divided by(?:\s|$)/g, '/'],
];

/** Parse a single binary arithmetic expression like "3 + 5", "ما ناتج ٧ في ٦", "12 divided by 3". Safe: no eval. */
export function parseMathExpression(raw: string): MathExpression | undefined {
  let text = normalizeKidsText(raw);
  text = wordNumbersToDigits(text);
  for (const [re, op] of OP_WORDS) text = text.replace(re, ` ${op} `);
  const m = text.match(/(\d+(?:\.\d+)?)\s*([+\-*/])\s*(\d+(?:\.\d+)?)/);
  if (!m) return undefined;
  const a = Number(m[1]); const b = Number(m[3]); const op = m[2] as MathExpression['op'];
  if (!Number.isFinite(a) || !Number.isFinite(b)) return undefined;
  if (op === '/' && b === 0) return undefined;
  let result = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
  result = Math.round(result * 100) / 100;
  return { a, op, b, result };
}

/** Age-banded practice problem (hint-first tutoring never reveals the answer immediately). */
export function practiceProblem(age: number): MathExpression & { hintAr: string; hintEn: string } {
  const rnd = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
  let expr: Omit<MathExpression, 'result'>;
  if (age <= 4) expr = { a: rnd(1, 5), op: '+', b: rnd(1, 4) };
  else if (age <= 7) expr = Math.random() < 0.5 ? { a: rnd(2, 10), op: '+', b: rnd(2, 10) } : { a: rnd(5, 12), op: '-', b: rnd(1, 4) };
  else if (age <= 10) expr = Math.random() < 0.5 ? { a: rnd(2, 9), op: '*', b: rnd(2, 6) } : { a: rnd(11, 60), op: '+', b: rnd(5, 40) };
  else if (Math.random() < 0.5) expr = { a: rnd(12, 99), op: '*', b: rnd(3, 9) };
  else { const b = rnd(2, 9); expr = { a: b * rnd(2, 9), op: '/', b }; }
  if (expr.op === '-') expr = { ...expr, a: Math.max(expr.a, expr.b + 1) };
  const result = expr.op === '+' ? expr.a + expr.b : expr.op === '-' ? expr.a - expr.b : expr.op === '*' ? expr.a * expr.b : expr.a / expr.b;
  const hints: Record<MathExpression['op'], { hintAr: string; hintEn: string }> = {
    '+': { hintAr: 'جرّب أن تعدّ على أصابعك خطوة بخطوة 🖐️', hintEn: 'Try counting on your fingers step by step 🖐️' },
    '-': { hintAr: 'تخيّل عندك الأشياء دي كلها، وشيل منها شوية… كم باقي؟', hintEn: 'Imagine you have all of them, then take some away… how many are left?' },
    '*': { hintAr: 'الضرب هو الجمع بسرعة! اجمع نفس الرقم كذا مرة.', hintEn: 'Multiplication is fast adding! Add the same number several times.' },
    '/': { hintAr: 'فكّر: كم مرة أقدر آخد الرقم الصغير من الكبير؟', hintEn: 'Think: how many times can the small number fit into the big one?' },
  };
  return { ...expr, result: Math.round(result * 100) / 100, ...hints[expr.op] };
}

export const GAME_PATTERNS: Array<[RegExp, string]> = [
  [/(ذاكره|memory)/i, 'memory-match'],
  [/(ابني كلمه|بناء الكلمات|ركب كلمات|ركّب|word builder|build.*word)/i, 'word-builder'],
  [/(تحدي الرياضيات|لعبه الحساب|math challenge)/i, 'math-challenge'],
  [/(لعبه الحروف|alphabet)/i, 'alphabet-game'],
  [/(اشكال|shapes)/i, 'shape-recognition'],
  [/(املاء|إملاء|spelling)/i, 'spelling-game'],
  [/(بازل|ترتيب الصور|puzzle)/i, 'puzzle-game'],
  [/(مفردات|vocabulary)/i, 'vocabulary-builder'],
  [/(مطابقه الكلمات|word matching)/i, 'word-matching'],
  [/(تحدي القراءه|تحدي القراءة|reading challenge)/i, 'reading-challenge'],
  [/(لعبه الحيوانات|animal game)/i, 'animal-recognition'],
];

export function gameKeyFor(text: string): string | undefined {
  const n = normalizeKidsText(text);
  for (const [re, key] of GAME_PATTERNS) if (re.test(n)) return key;
  return undefined;
}

/** Canonical kid topics (tag stored in the child profile; also used for catalog matching). */
export const KNOWN_TOPICS: Array<{ patterns: RegExp; ar: string; en: string; subject?: boolean }> = [
  { patterns: /(ديناصور|dinosaurs?)/i, ar: 'الديناصورات', en: 'dinosaurs' },
  { patterns: /(فضاء|space|astronaut|كوكب|planet)/i, ar: 'الفضاء', en: 'space' },
  { patterns: /(حيوان|animals?)/i, ar: 'الحيوانات', en: 'animals' },
  { patterns: /(رياضيات|حساب|ماث|math)/i, ar: 'الرياضيات', en: 'math', subject: true },
  { patterns: /(علوم|science)/i, ar: 'العلوم', en: 'science', subject: true },
  { patterns: /(قصص|حكايات|stories|tales)/i, ar: 'القصص', en: 'stories' },
  { patterns: /(رسم|تلوين|drawing|coloring)/i, ar: 'الرسم', en: 'drawing' },
  { patterns: /(موسيقي|موسيقى|music|اغاني|أغاني)/i, ar: 'الموسيقى', en: 'music' },
  { patterns: /(كره|كرة|football|soccer)/i, ar: 'كرة القدم', en: 'football' },
  { patterns: /(سيارات|cars?)/i, ar: 'السيارات', en: 'cars' },
  { patterns: /(طيور|birds?)/i, ar: 'الطيور', en: 'birds' },
  { patterns: /(بحر|محيط|ocean|sea)/i, ar: 'البحر', en: 'ocean' },
  { patterns: /(طبيعه|طبيعة|nature)/i, ar: 'الطبيعة', en: 'nature' },
  { patterns: /(ارقام|أرقام|numbers?)/i, ar: 'الأرقام', en: 'numbers', subject: true },
  { patterns: /(حروف|letters?|abc)/i, ar: 'الحروف', en: 'letters', subject: true },
  { patterns: /(مغامرات|adventure)/i, ar: 'المغامرات', en: 'adventure' },
  { patterns: /(خيال|سحر|magic)/i, ar: 'الخيال', en: 'magic' },
  { patterns: /(قطط|cats?)/i, ar: 'القطط', en: 'cats' },
  { patterns: /(كلاب|dogs?)/i, ar: 'الكلاب', en: 'dogs' },
];

const EMOTION_PATTERNS: Array<[RegExp, Emotion]> = [
  [/(زهقان|زهقت|ملل|طفشان| bored|i'?m bored)/i, 'bored'],
  [/(زعلان|حزين|متضايق|عيط|بكيت| sad|i'?m sad)/i, 'sad'],
  [/(خايف|خائفه|خايفه|مرعوب|بترعش| scared|afraid)/i, 'scared'],
  [/(تعبان|مرهق|عايز انام|نعسان| tired|sleepy)/i, 'tired'],
  [/(غضبان|متنرفز|متعصب|angry|mad at)/i, 'angry'],
  [/(مبسوط|فرحان|سعيد|happy|i'?m happy)/i, 'happy'],
];

const DIALECT_RE = /(عايز|عاوز|بدي|بحب|مبحبش|ازاي|ليه|kده|كده|دلوقتي|اووي|قوي|عشان|علشان|اشرحلي|احكيلي|علمني|where|wanna|gonna)/i;

export function parseAssistantIntent(raw: string): AssistantParse {
  const text = normalizeKidsText(raw);
  const dialect = DIALECT_RE.test(raw) || DIALECT_RE.test(text);
  const math = parseMathExpression(raw);
  const hasMathVerb = /(احسب|ناتج|كام|يساوي|حل|solve|calculate|what is|equals)/i.test(text);
  const wordMatch = text.match(/(?:معني|معناها|ما معني|يعني ايه|تعني|meaning(?: of)?)\s+(?:كلمه\s+)?([a-z؀-ۿ]{2,24})/i)
    ?? text.match(/what does\s+([a-z]{2,24})\s+mean/i);
  const topic = extractTopic(raw);
  const emotionEntry = EMOTION_PATTERNS.find(([re]) => re.test(text) || re.test(raw));

  const mathContext = /(حساب|رياضيات|ماث|math|arithmetic|جمع|طرح|ضرب|قسمه)/i.test(text);
  let intent: AssistantIntent = 'general';
  if (math && (hasMathVerb || /^\s*\d+\s*[+\-*/]/.test(text) || text.length <= 24)) intent = 'math_solve';
  else if (wordMatch) intent = 'word_meaning';
  else if (/(نكته|نكتة|اضحكني|ضحكني|joke|make me laugh)/i.test(text)) intent = 'joke';
  else if (/(العب|العبني|نلعب|لعبه معايا|لعبة معايا|play with me|let'?s play|\bplay\b.*\b(game|challenge)\b)/i.test(text)) intent = 'game';
  else if (mathContext && /(سوال|سؤال|مسأله|مسألة|مساله|مسالة|تمرين|question|problem|اختبرني|امتحني)/i.test(text)) intent = 'math_practice';
  else if (/(اختار|اختبرني|اسالني|اسألني|امتحني|quiz me|test me|ask me a question)/i.test(text) || (/(سوال|سؤال|question)/i.test(text) && /(عايز|عاوز|بدي|اريد|want|give me)/i.test(text))) intent = 'quiz';
  else if (/(علمني (الرياضيات|الحساب|الماث)|تمرين رياضيات|اتدرب علي الحساب|practice math|teach me math|math practice)/i.test(text)) intent = 'math_practice';
  else if (/(احكي|احك لي|قل لي قصه|قولي قصه|قصه جديده|حكايه|story|tell me a)/i.test(text)) intent = 'story';
  else if (/(رشح|رشّح|ترشح|اقترح|recommend|suggest a book)/i.test(text)) intent = 'recommend';
  else if (/(كتاب|كتب|book)/i.test(text)) intent = 'book';
  else if (emotionEntry && /(انا|أنا|اشعر|حاسس|حاسه|انا حاسس|feel|i'?m|i am)/i.test(` ${text} `)) intent = 'feeling';
  else if (/(اشرح|فهمني|علمني|explain|teach me|how does|how do|why is|ليه|ازاي)/i.test(text)) intent = 'explain';
  else if (/(ساعدني|مش فاهم|مش عارف|مش فاهمه|help me|i don'?t understand|i don'?t know)/i.test(text)) intent = 'help';
  else if (/(مرحبا|سلام عليكم|اهلا|أهلا|صباح الخير|مساء الخير|hello|hi\b|hey bobby)/i.test(text)) intent = 'greeting';
  else if (/(لعبه|لعبة|game)/i.test(text)) intent = 'game';

  return {
    intent, topic,
    gameKey: intent === 'game' ? gameKeyFor(raw) ?? gameKeyFor(topic ?? '') : undefined,
    word: intent === 'word_meaning' ? wordMatch?.[1]?.trim().replace(/[؟?.!,]+$/, '') : undefined,
    emotion: intent === 'feeling' ? emotionEntry?.[1] : undefined,
    math: intent === 'math_solve' ? math : undefined,
    dialect,
  };
}

export function extractTopic(raw: string): string | undefined {
  const text = (raw ?? '').trim().replace(/[؟?.!]+$/, '');
  const about = text.match(/(?:عن|حول|about)\s+(?:الـ|ال|a |an |the )?(.{2,40})$/i);
  if (about) {
    const t = about[1].trim();
    const known = KNOWN_TOPICS.find((k) => k.patterns.test(t));
    if (known) return /[؀-ۿ]/.test(t) ? known.ar : known.en;
    if (t.length >= 2 && t.length <= 40) return t;
  }
  const known = KNOWN_TOPICS.find((k) => k.patterns.test(text));
  return known ? (/[؀-ۿ]/.test(text) ? known.ar : known.en) : undefined;
}

function cleanTag(tag: string): string | null {
  const t = tag.trim().replace(/[؟?.!،,]+$/, '').slice(0, 30);
  if (t.length < 2 || /\d{5,}|@/.test(t)) return null; // never memorize PII-like strings
  return t;
}

/** Durable kid facts stated in chat: "أنا بحب الديناصورات", "مبحبش الرياضيات", "I love space". */
export function extractMemories(raw: string): ExtractedMemories {
  const likes: string[] = []; const dislikes: string[] = [];
  const likeRe = /(?:انا\s+)?(?:بحب|احب|أحب|اعشق|بموت في|نفسي اتعلم|عايز اتعلم)\s+([^.!؟?]{2,40})/gi;
  const dislikeRe = /(?:انا\s+)?(?:مبحبش|مش بحب|ما بحب|بكره|مش عايز|مش عاوز)\s+([^.!؟?]{2,40})/gi;
  const enLikeRe = /(?:i\s+)?(?:love|like|really like|favorite is)\s+([^.!?]{2,40})/gi;
  const enDislikeRe = /(?:i\s+)?(?:don't like|dont like|hate)\s+([^.!?]{2,40})/gi;
  const collect = (text: string, out: string[]) => {
    const known = KNOWN_TOPICS.filter((k) => k.patterns.test(text));
    if (known.length) { for (const k of known) out.push(/[؀-ۿ]/.test(text) ? k.ar : k.en); return; }
    const clean = cleanTag(text);
    if (clean && !/\b(اقرا|العب|اكل|اشرب|انام)\b/.test(clean)) out.push(clean);
  };
  let m: RegExpExecArray | null;
  while ((m = likeRe.exec(raw)) !== null) collect(m[1], likes);
  while ((m = dislikeRe.exec(raw)) !== null) collect(m[1], dislikes);
  while ((m = enLikeRe.exec(raw)) !== null) collect(m[1], likes);
  while ((m = enDislikeRe.exec(raw)) !== null) collect(m[1], dislikes);
  return { likes: [...new Set(likes)].filter(Boolean), dislikes: [...new Set(dislikes)].filter(Boolean) };
}

export function isSubjectTag(tag: string): boolean {
  return KNOWN_TOPICS.some((k) => k.subject && (k.ar === tag || k.en === tag));
}

// --- Tiny kids' dictionary (word_meaning fast-path when the word is known) ---
const KID_WORDS: Record<string, { ar: string; en: string }> = {
  فضاء: { ar: 'الفضاء هو المكان الواسع برّه الأرض، وفيه النجوم والكواكب والقمر.', en: 'Space is the huge area outside Earth, with stars, planets and the moon.' },
  ديناصور: { ar: 'الديناصور حيوان ضخم كان يعيش على الأرض زمان قوي، وبعضه كان يأكل النبات وبعضه يأكل اللحوم.', en: 'A dinosaur was a huge animal that lived on Earth long ago.' },
  بركان: { ar: 'البركان جبل تطلع منه حمم نارية ساخنة من باطن الأرض.', en: 'A volcano is a mountain that erupts with hot lava from inside Earth.' },
  كوكب: { ar: 'الكوكب جسم كبير يدور حول الشمس، والأرض هي كوكبنا.', en: 'A planet is a big body that goes around the Sun — Earth is our planet.' },
  مجره: { ar: 'المجرة مجموعة ضخمة من النجوم والكواكب، ومجرتنا اسمها درب التبانة.', en: 'A galaxy is a huge group of stars and planets. Ours is the Milky Way.' },
  جاذبيه: { ar: 'الجاذبية هي القوة التي تشدنا للأرض فلا نطير في الهواء.', en: 'Gravity is the force that pulls us to Earth so we do not float away.' },
  بومه: { ar: 'البومة طائر ذكي يرى في الظلام ويصدر صوت «هوهو» في الليل.', en: 'An owl is a smart bird that sees in the dark and hoots at night.' },
  نجمة: { ar: 'النجمة كرة غازية مضيئة بعيدة في السماء، مثل الشمس.', en: 'A star is a bright ball of gas far away in the sky, like the Sun.' },
  نجمه: { ar: 'النجمة كرة غازية مضيئة بعيدة في السماء، مثل الشمس.', en: 'A star is a bright ball of gas far away in the sky, like the Sun.' },
  قمر: { ar: 'القمر هو رفيق الأرض في الفضاء، ويغيّر شكله كل ليلة تقريبًا.', en: 'The Moon is Earth’s companion in space and changes shape almost every night.' },
  شمس: { ar: 'الشمس نجم قريب منا يعطينا الضوء والحرارة.', en: 'The Sun is a nearby star that gives us light and heat.' },
  مطر: { ar: 'المطر قطرات ماء تسقط من السحاب على الأرض.', en: 'Rain is water drops falling from clouds to the ground.' },
  ثلج: { ar: 'الثلج ماء متجمد أبيض ينزل من السماء في الأماكن الباردة.', en: 'Snow is white frozen water that falls in cold places.' },
  زلزال: { ar: 'الزلزال اهتزاز الأرض بسبب حركة الصخور تحتها.', en: 'An earthquake is the ground shaking because rocks move underneath.' },
  فراشه: { ar: 'الفراشة حشرة جميلة بأجنحة ملونة، تبدأ حياتها كدودة صغيرة.', en: 'A butterfly is a beautiful insect with color wings; it starts life as a tiny caterpillar.' },
  نحله: { ar: 'النحلة حشرة تعمل بجد وتصنع العسل وتساعد الزهور.', en: 'A bee is a hard-working insect that makes honey and helps flowers.' },
  شجاع: { ar: 'الشجاع هو الذي لا يخاف أن يحاول ويفعل الصح حتى لو كان خائفًا قليلًا.', en: 'Brave means trying and doing right even if you feel a little scared.' },
  فضول: { ar: 'الفضول هو حبك أن تسأل وتعرف أشياء جديدة.', en: 'Curiosity is loving to ask and learn new things.' },
  ذكي: { ar: 'الذكي هو الذي يحب التفكير والتعلم ويحل المشكلات.', en: 'Smart means loving to think, learn and solve problems.' },
  صديق: { ar: 'الصديق من تحب قضاء الوقت معه وتساعدانه بعضكما بعضًا.', en: 'A friend is someone you love spending time with and helping each other.' },
  space: { ar: 'الفضاء هو المكان الواسع برّه الأرض.', en: 'Space is the huge area outside Earth, with stars and planets.' },
  dinosaur: { ar: 'الديناصور حيوان ضخم عاش على الأرض زمانًا.', en: 'A dinosaur was a huge animal that lived long ago.' },
  volcano: { ar: 'البركان جبل تخرج منه الحمم.', en: 'A volcano is a mountain that erupts with hot lava.' },
  planet: { ar: 'الكوكب يدور حول الشمس، والأرض كوكبنا.', en: 'A planet goes around the Sun — Earth is our planet.' },
  ocean: { ar: 'المحيط بحر كبير جدًا يغطي معظم الأرض.', en: 'The ocean is a very big sea covering most of Earth.' },
  brave: { ar: 'الشجاع يحاول ولا يستسلم.', en: 'Brave means you try and do not give up.' },
  owl: { ar: 'البومة طائر ليلي ذكي.', en: 'An owl is a smart night bird.' },
  gravity: { ar: 'الجاذبية تشدنا إلى الأرض.', en: 'Gravity pulls us down to Earth.' },
  curious: { ar: 'الفضولي يحب أن يسأل ويعرف.', en: 'Curious means you love to ask and learn.' },
};

export function lookupKidWord(rawWord: string): { ar: string; en: string } | undefined {
  return KID_WORDS[rawWord.trim().toLowerCase()] ?? KID_WORDS[normalizeKidsText(rawWord)];
}

const JOKES = {
  ar: [
    'مرة فار سأل قطة: أنتِ بتخافي من إيه؟ قالت له: من الفار اللي جوّه دماغي! 😂',
    'ليه البومة ذكية؟ عشان بتذاكر طول الليل! 🦉😂',
    'مرة نجمة قالت لنجمة: أنا منوّرة النهاردة أوي! ✨😂',
    'إيه الفرق بين الشجرة والكلب؟ الشجرة عندها فروع والكلب عنده أربع رجلين! 🌳😂',
  ],
  en: [
    'Why did the owl bring a book to the moon? To read under the starlight! 🦉😂',
    'What do you call a dinosaur with glasses? A dino-sore loser… just kidding, a very smart one! 🦕😂',
    'Why are stars so good at school? Because they always shine! ⭐😂',
  ],
};

export function kidJoke(ar: boolean): string {
  const bank = ar ? JOKES.ar : JOKES.en;
  return bank[Math.floor(Math.random() * bank.length)];
}

export function ageBand(age: number): 'tiny' | 'young' | 'middle' | 'older' {
  if (age <= 4) return 'tiny';
  if (age <= 7) return 'young';
  if (age <= 10) return 'middle';
  return 'older';
}
