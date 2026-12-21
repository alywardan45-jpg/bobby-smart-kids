/**
 * Bobby Smart Kids — child-safe, story-aware dialogue engine.
 *
 * Deliberately NOT an LLM: every reply is produced locally from templates,
 * keyword matching against the current story, and a small safety screen.
 * No network calls, no Gemini/Google, no personal data leaves the server.
 *
 * Exported for the HTTP layer (server.mjs) and for tests.
 */

const ARABIC_RE = /[\u0600-\u06FF]/;

const STOPWORDS = new Set([
  // Arabic (normalised forms — see normalize())
  'في', 'من', 'الي', 'على', 'عن', 'ان', 'ما', 'لا', 'هو', 'هي', 'كان', 'كانت',
  'مع', 'بعد', 'قبل', 'عند', 'لدى', 'بين', 'غير', 'كل', 'اي', 'هذا', 'هذه',
  'ذلك', 'تلك', 'التي', 'الذي', 'ثم', 'او', 'ام', 'لقد', 'قد', 'لم', 'لن',
  'يا', 'احنا', 'انا', 'انت', 'احد', 'ذات', 'نحو', 'لدي', 'فيه', 'فيها', 'به',
  'بها', 'له', 'لها', 'منه', 'منها', 'عليه', 'عليها', 'جدا', 'ايضا', 'حتى',
  'اذا', 'لو', 'لكن', 'بل', 'كي', 'لان', 'عشان', 'علشان', 'كده', 'كدا', 'اوي',
  'قوي', 'بس', 'يعني', 'طيب', 'خلاص', 'اه', 'ايوه', 'لأ', 'مش', 'مو', 'شنو',
  'ايه', 'ازاي', 'ليه', 'امتى', 'فين', 'مين', 'كام', 'هل', 'عايز', 'عاوز',
  // English
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'then', 'of', 'to', 'in', 'on',
  'at', 'for', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
  'it', 'its', 'he', 'she', 'they', 'we', 'you', 'i', 'my', 'your', 'his',
  'her', 'their', 'our', 'this', 'that', 'these', 'those', 'there', 'here',
  'what', 'who', 'when', 'where', 'why', 'how', 'which', 'did', 'does', 'do',
  'can', 'could', 'will', 'would', 'should', 'very', 'so', 'too', 'just',
  'about', 'into', 'over', 'after', 'before', 'one', 'day', 'once', 'upon',
]);

/** Lower-case, strip Arabic diacritics/tatweel, unify letter variants. */
export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // harakat + tatweel
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text) {
  return normalize(text)
    .split(' ')
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function detectLang(message, lang) {
  if (lang === 'ar' || lang === 'en') return lang;
  return ARABIC_RE.test(String(message ?? '')) ? 'ar' : 'en';
}

function sanitizeContext(storyContext) {
  if (!storyContext || typeof storyContext !== 'object') return null;
  const title = typeof storyContext.title === 'string' ? storyContext.title.trim().slice(0, 200) : '';
  const description =
    typeof storyContext.description === 'string' ? storyContext.description.trim().slice(0, 2000) : '';
  const pages = Array.isArray(storyContext.pages)
    ? storyContext.pages
        .filter((p) => typeof p === 'string')
        .slice(0, 50)
        .map((p) => p.trim().slice(0, 2000))
        .filter(Boolean)
    : [];
  if (!title && !description && pages.length === 0) return null;
  return { title, description, pages };
}

function storyCorpus(ctx) {
  if (!ctx) return '';
  return [ctx.title, ctx.description, ...ctx.pages].join('\n');
}

/** Most frequent meaningful keywords in the story, best first. */
export function storyKeywords(ctx, limit = 8) {
  const counts = new Map();
  for (const word of tokenize(storyCorpus(ctx))) {
    // Skip very short Arabic fragments and pure numbers.
    if (/^\d+$/.test(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  const titleWords = new Set(tokenize(ctx?.title ?? ''));
  return [...counts.entries()]
    .sort((a, b) => {
      const scoreA = a[1] + (titleWords.has(a[0]) ? 2 : 0);
      const scoreB = b[1] + (titleWords.has(b[0]) ? 2 : 0);
      return scoreB - scoreA || b[0].length - a[0].length;
    })
    .slice(0, limit)
    .map(([word]) => word);
}

/**
 * Best-effort character name: a capitalised English word that recurs, or an
 * Arabic word following common introduction patterns. Returns '' if unsure.
 */
export function extractCharacter(ctx) {
  if (!ctx) return '';
  const text = storyCorpus(ctx);
  const arMatch = text.match(
    /(?:اسمه|اسمها|يدعى|تدعى|البطل|البطلة|صديقنا|صديقتنا)\s+([\u0600-\u06FF]{2,20})/,
  );
  if (arMatch) return arMatch[1];
  const counts = new Map();
  for (const match of text.matchAll(/\b([A-Z][a-z]{2,20})\b/g)) {
    const name = match[1];
    if (['The', 'Once', 'One', 'But', 'And', 'Then', 'When', 'Bobby'].includes(name)) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return best && best[1] >= 2 ? best[0] : '';
}

const MORAL_THEMES = [
  {
    keys: ['صداقه', 'صديق', 'اصدقاء', 'friend', 'friends', 'friendship'],
    ar: 'الصداقة الحقيقية، وإننا نساعد أصحابنا ونقف جنبهم',
    en: 'true friendship, and helping our friends',
  },
  {
    keys: ['شجاعه', 'شجاع', 'خوف', 'brave', 'courage', 'afraid', 'scared'],
    ar: 'الشجاعة، وإننا نقدر نواجه خوفنا خطوة خطوة',
    en: 'courage, and facing our fears step by step',
  },
  {
    keys: ['صدق', 'كذب', 'امانه', 'honest', 'truth', 'lie', 'lying'],
    ar: 'الصدق والأمانة، وإننا نقول الحقيقة دايمًا',
    en: 'honesty, and always telling the truth',
  },
  {
    keys: ['مساعده', 'يساعد', 'ساعد', 'عطاء', 'help', 'helping', 'kind', 'kindness', 'sharing', 'شارك', 'مشاركه'],
    ar: 'مساعدة الآخرين والمشاركة، وإن الخير بيرجع لصاحبه',
    en: 'helping others and sharing, because kindness comes back to us',
  },
  {
    keys: ['صبر', 'محاوله', 'حاول', 'استسلم', 'patience', 'try', 'tried', 'give up', 'practice', 'تدريب', 'تمرين'],
    ar: 'الصبر والمحاولة مرة بعد مرة من غير ما نستسلم',
    en: 'patience, and trying again without giving up',
  },
  {
    keys: ['طبيعه', 'شجره', 'حيوان', 'بحر', 'نهر', 'nature', 'tree', 'animal', 'sea', 'river', 'forest', 'غابه'],
    ar: 'حب الطبيعة والمحافظة على الحيوانات والأشجار حوالينا',
    en: 'loving nature and protecting the animals and trees around us',
  },
  {
    keys: ['عائله', 'ماما', 'بابا', 'family', 'mother', 'father', 'mom', 'dad'],
    ar: 'حب العائلة، وإننا نسمع كلام ماما وبابا ونحافظ على بعض',
    en: 'family love, and looking after each other',
  },
];

function storyMoral(ctx, lang) {
  const corpus = normalize(storyCorpus(ctx));
  for (const theme of MORAL_THEMES) {
    if (theme.keys.some((k) => corpus.includes(normalize(k)))) {
      return lang === 'ar' ? theme.ar : theme.en;
    }
  }
  return lang === 'ar'
    ? 'إننا نكون طيبين، ونحاول دايمًا، ونتعلم من كل مغامرة'
    : 'being kind, always trying our best, and learning from every adventure';
}

/** Generate one story question, rotating templates by `seed`. */
export function generateStoryQuestion(ctx, lang, seed = 0) {
  const title = ctx?.title || (lang === 'ar' ? 'قصتنا' : 'our story');
  const character = extractCharacter(ctx);
  const keywords = storyKeywords(ctx);
  const keyword = keywords.find((k) => k !== normalize(character)) ?? '';

  const arTemplates = [
    character
      ? `إيه أكتر حاجة عملها ${character} وعجبتك في قصة «${title}»؟`
      : `مين البطل في قصة «${title}»؟ وإيه أكتر حاجة عجبتك فيه؟`,
    `إيه اللي حصل في أول قصة «${title}»؟`,
    keyword
      ? `تفتكر إيه دور «${keyword}» في القصة؟`
      : `إيه أكتر موقف عجبك في قصة «${title}»؟`,
    `تفتكر إيه الدرس اللي اتعلمناه من قصة «${title}»؟`,
    character
      ? `لو قابلت ${character}، هتقوله إيه؟`
      : `لو كنت مكان بطل القصة، كنت هتعمل إيه؟`,
    `إيه اللي حصل في آخر القصة؟ وكنت متوقع النهاية دي؟`,
  ];
  const enTemplates = [
    character
      ? `What did ${character} do in "${title}" that you liked the most?`
      : `Who is the hero of "${title}", and what do you like about them?`,
    `What happened at the beginning of "${title}"?`,
    keyword
      ? `What role did "${keyword}" play in the story?`
      : `What was your favourite moment in "${title}"?`,
    `What lesson do you think we learned from "${title}"?`,
    character
      ? `If you met ${character}, what would you say to them?`
      : `If you were the hero of the story, what would you do?`,
    `What happened at the end of the story? Did you expect that ending?`,
  ];
  const templates = lang === 'ar' ? arTemplates : enTemplates;
  return templates[Math.abs(seed) % templates.length];
}

/** Score a child's answer by keyword overlap with the story text. */
export function evaluateAnswer(answer, ctx) {
  const answerTokens = [...new Set(tokenize(answer))];
  const corpusTokens = new Set(tokenize(storyCorpus(ctx)));
  const matched = answerTokens.filter((t) => corpusTokens.has(t));
  const ratio = answerTokens.length ? matched.length / answerTokens.length : 0;
  return { matched, ratio, answerTokens };
}

// ---------------------------------------------------------------- safety ---

const SELF_HARM_PATTERNS = [
  /اموت نفسي/, /انتحر/, /اؤذي نفسي/, /أؤذي نفسي/, /عايز اموت/, /عاوز اموت/,
  /اريد ان اموت/, /مش عايز اعيش/, /مش عاوز اعيش/, /اكره نفسي/, /اضرب نفسي/,
  /kill myself/, /hurt myself/, /want to die/, /wanna die/, /suicide/,
  /self.?harm/, /hate myself/, /end my life/,
];

const HURT_BY_OTHERS_PATTERNS = [
  /بيضربني/, /يضربني/, /بيخوفني/, /حد اذاني/, /حد بياذيني/, /لمسني/,
  /hits me/, /hurts me/, /scares me/, /touched me/, /someone is hurting/,
];

const PERSONAL_INFO_PATTERNS = [
  /رقم تليفون/, /رقم هاتف/, /رقم موبايل/, /عنواني/, /عنوانك/, /ساكن فين/,
  /فين ساكن/, /كلمه السر/, /كلمة السر/, /الباسورد/, /اسم مدرستي/, /اسم مدرستك/,
  /عندي كام سنه/, /عمرك كام/, /صورتي/, /ابعت صورتك/,
  /phone number/, /your address/, /my address/, /where do you live/,
  /where i live/, /password/, /my school/, /your school/, /send.*photo/,
  /how old are you/,
];

const PROFANITY_PATTERNS = [
  /غبي/, /احمق/, /اخرس/, /اكرهك/, /حيوان انت/,
  /\bstupid\b/, /\bidiot\b/, /shut up/, /hate you/, /\bdumb\b/,
];

function safetyReply(normalized, lang) {
  if (SELF_HARM_PATTERNS.some((re) => re.test(normalized))) {
    return {
      intent: 'safety-self-harm',
      reply:
        lang === 'ar'
          ? 'أنا سامعك ومهتم بيك جدًا يا بطل، وحياتك غالية أوي. لو حاسس إنك ممكن تأذي نفسك، لازم تقول فورًا لشخص كبير تثق فيه زي ماما أو بابا أو المعلم، وتفضل جنبه. إنت مش لوحدك، وفي ناس كتير بتحبك وعايزة تساعدك. هل في شخص كبير جنبك دلوقتي تقدر تكلمه؟'
          : 'I hear you, and I care about you very much. Your life is precious. If you feel like you might hurt yourself, please tell a trusted adult right away — like your mum, dad, or teacher — and stay close to them. You are not alone, and many people love you and want to help. Is there a trusted adult near you right now?',
    };
  }
  if (HURT_BY_OTHERS_PATTERNS.some((re) => re.test(normalized))) {
    return {
      intent: 'safety-help',
      reply:
        lang === 'ar'
          ? 'أنا آسف إن ده بيحصل، وإنت مش غلطان أبدًا. لازم تحكي لشخص كبير تثق فيه زي ماما أو بابا أو المعلم في أقرب وقت، عشان يقدر يحميك ويساعدك. سلامتك هي أهم حاجة.'
          : 'I am sorry this is happening, and it is never your fault. Please tell a trusted adult — like your mum, dad, or teacher — as soon as you can, so they can protect and help you. Your safety matters most.',
    };
  }
  if (PERSONAL_INFO_PATTERNS.some((re) => re.test(normalized))) {
    return {
      intent: 'safety-personal-info',
      reply:
        lang === 'ar'
          ? 'دي معلومات شخصية، واحنا ما بنشاركش معلوماتنا الشخصية على الإنترنت أبدًا، حتى مع الأصدقاء. لو حد طلبها منك، قول لشخص كبير تثق فيه. تحب نكمل لعبنا مع القصة؟'
          : 'That is personal information, and we never share our personal information online, even with friends. If anyone asks you for it, tell a trusted adult. Shall we get back to our story?',
    };
  }
  if (PROFANITY_PATTERNS.some((re) => re.test(normalized))) {
    return {
      intent: 'safety-language',
      reply:
        lang === 'ar'
          ? 'أنا بحب نتكلم بكلام لطيف يا بطل، عشان الكلام الحلو بيخلي الكل مبسوط. تحب تقولي كنت عايز إيه بالراحة؟ أنا سامعك.'
          : 'I like it when we use kind words, champ — kind words make everyone happy. Can you tell me what you wanted, gently? I am listening.',
    };
  }
  return null;
}

// ------------------------------------------------------------------ math ---

function tryMath(rawMessage, normalized, lang) {
  const text = normalized
    .replace(/\bplus\b/g, '+')
    .replace(/\bminus\b/g, '-')
    .replace(/\btimes\b/g, '*')
    .replace(/\bdivided by\b/g, '/')
    .replace(/زائد/g, '+')
    .replace(/ناقص/g, '-')
    .replace(/مضروب في/g, '*')
    .replace(/مقسوم على/g, '/');
  // Operators were stripped by normalize(); fall back to the raw message.
  const raw = String(rawMessage ?? '')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[×xX]/g, '*')
    .replace(/÷/g, '/');
  const match =
    raw.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/) ??
    text.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/);
  if (!match) return null;
  const a = Number(match[1]);
  const op = match[2];
  const b = Number(match[3]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  if (op === '/' && b === 0) {
    return {
      intent: 'math',
      reply:
        lang === 'ar'
          ? 'سؤال ذكي! بس القسمة على صفر مش ممكنة في الحساب. جرب تقسم على رقم تاني؟'
          : 'Clever question! But dividing by zero is not possible in maths. Want to try dividing by another number?',
    };
  }
  const result = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
  const shown = Number.isInteger(result) ? String(result) : String(Math.round(result * 100) / 100);
  const symbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[op];
  return {
    intent: 'math',
    reply:
      lang === 'ar'
        ? `برافو عليك إنك بتحب الحساب! ${a} ${symbol} ${b} = ${shown}. تحب سؤال حساب تاني ولا نرجع للقصة؟`
        : `Great job loving maths! ${a} ${symbol} ${b} = ${shown}. Want another maths question, or shall we go back to the story?`,
  };
}

// --------------------------------------------------------------- intents ---

// Note: JS \b is ASCII-only, so Arabic alternatives need a lookahead instead.
const GREETING_RE = /^(مرحبا|اهلا|هلا|السلام عليكم|سلام|ازيك|ازيكم|صباح الخير|مساء الخير|هاي|hello|hi|hey|good morning|good evening)(?=\s|$)/;
const THANKS_RE = /شكرا|متشكر|thank/;
const BYE_RE = /مع السلامه|باي|الى اللقاء|goodbye|bye/;
const QUIZ_RE = /اسالني|سؤال|اختبرني|امتحني|quiz|ask me|question for me|test me/;
const STORY_ABOUT_RE = /القصة عن|القصه عن|بتحكي عن|احكيلي عن القصة|احكي لي عن القصة|what is the story about|story about|tell me about the story|summary|ملخص/;
const HERO_RE = /مين البطل|من البطل|بطل القصة|who is the hero|main character|who is the main/;
const MORAL_RE = /الدرس|اتعلمنا|نتعلم ايه|المغزى|العبرة|moral|lesson|what did we learn|what do we learn/;
const SUGGEST_RE = /اقرا ايه|اقرأ ايه|قصة جديدة|قصه جديده|ترشح|اقترح|recommend|suggest|new story|what should i read|read next/;
const FEELING_RE = /زعلان|حزين|تعبان|مش قادر|صعب عليا|خايف|قلقان|ملل|زهقان|sad|tired|too hard|i can t|i cant|scared|worried|bored|give up/;
const WHO_ARE_YOU_RE = /انت مين|مين انت|اسمك ايه|who are you|your name/;

function pendingQuestion(history) {
  if (!Array.isArray(history)) return '';
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const turn = history[i];
    if (!turn || typeof turn.text !== 'string') continue;
    if (turn.role === 'assistant' || turn.role === 'bobby') {
      return /[?؟]\s*$/.test(turn.text.trim()) || /[?؟]/.test(turn.text) ? turn.text : '';
    }
    if (turn.role === 'user' || turn.role === 'child') return '';
  }
  return '';
}

/**
 * Main entry point.
 * @param {{message:string, lang?:'ar'|'en', storyContext?:object, history?:Array}} input
 * @returns {{reply:string, intent:string, question?:string}}
 */
export function createAssistantReply(input = {}) {
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const lang = detectLang(message, input.lang);
  const ctx = sanitizeContext(input.storyContext);
  const history = Array.isArray(input.history) ? input.history.slice(-20) : [];
  const normalized = normalize(message);
  const ar = lang === 'ar';
  const title = ctx?.title;

  if (!message) {
    return {
      intent: 'empty',
      reply: ar
        ? 'أنا سامعك يا بطل! قولي تحب نتكلم عن إيه؟'
        : 'I am listening, champ! What would you like to talk about?',
    };
  }

  const safety = safetyReply(normalized, lang);
  if (safety) return safety;

  if (WHO_ARE_YOU_RE.test(normalized)) {
    return {
      intent: 'identity',
      reply: ar
        ? 'أنا بوبي! صديقك في عالم القصص. بحب أقرأ معاك، وأسألك أسئلة ممتعة، ونتعلم حاجات جديدة مع بعض.'
        : 'I am Bobby, your friend in the world of stories! I love reading with you, asking fun questions, and learning new things together.',
    };
  }

  if (GREETING_RE.test(normalized) && normalized.split(' ').length <= 6) {
    const question = ctx ? generateStoryQuestion(ctx, lang, history.length) : undefined;
    return {
      intent: 'greeting',
      reply: ar
        ? `أهلاً يا بطل! أنا بوبي، مبسوط جدًا إني بكلمك.${title ? ` إحنا بنقرأ قصة «${title}».` : ''} ${question ?? 'تحب أقرأ معاك قصة، ولا أسألك سؤال ممتع؟'}`
        : `Hello, champ! I am Bobby, and I am so happy to talk with you.${title ? ` We are reading "${title}".` : ''} ${question ?? 'Would you like to read a story with me, or shall I ask you a fun question?'}`,
      ...(question ? { question } : {}),
    };
  }

  const math = tryMath(message, normalized, lang);
  if (math) return math;

  if (QUIZ_RE.test(normalized)) {
    if (!ctx) {
      return {
        intent: 'story-question',
        reply: ar
          ? 'بحب الأسئلة! اختار قصة الأول، وبعدين هسألك عنها أسئلة ممتعة. إيه أكتر نوع قصص بتحبه: حيوانات، مغامرات، ولا فضاء؟'
          : 'I love questions! Pick a story first, then I will ask you fun questions about it. What kind of stories do you like most: animals, adventures, or space?',
        question: ar
          ? 'إيه أكتر نوع قصص بتحبه: حيوانات، مغامرات، ولا فضاء؟'
          : 'What kind of stories do you like most: animals, adventures, or space?',
      };
    }
    const question = generateStoryQuestion(ctx, lang, history.length + 1);
    return {
      intent: 'story-question',
      reply: ar ? `يلا بينا يا بطل! ${question}` : `Let's go, champ! ${question}`,
      question,
    };
  }

  if (STORY_ABOUT_RE.test(normalized)) {
    if (!ctx) {
      return {
        intent: 'story-info',
        reply: ar
          ? 'لسه ما اخترناش قصة. اختار قصة من المكتبة، وأنا أحكيلك عنها ونتكلم فيها مع بعض!'
          : 'We have not picked a story yet. Choose one from the library and I will tell you all about it!',
      };
    }
    const summary = (ctx.description || ctx.pages[0] || '').slice(0, 280);
    return {
      intent: 'story-info',
      reply: ar
        ? `قصة «${title || 'قصتنا'}» ${summary ? `بتحكي عن: ${summary}` : 'مغامرة ممتعة مليانة مفاجآت!'} تحب أكملك ولا أسألك سؤال عنها؟`
        : `"${title || 'Our story'}" ${summary ? `is about: ${summary}` : 'is a fun adventure full of surprises!'} Shall I keep going, or ask you a question about it?`,
    };
  }

  if (HERO_RE.test(normalized)) {
    const character = extractCharacter(ctx);
    return {
      intent: 'story-info',
      reply: ar
        ? character
          ? `بطل قصتنا هو ${character}! تفتكر إيه أكتر صفة حلوة فيه؟`
          : `بطل قصة «${title || 'قصتنا'}» شجاع وطيب، وبيتعلم حاجة جديدة في كل مغامرة. تفتكر إيه أكتر صفة حلوة فيه؟`
        : character
          ? `The hero of our story is ${character}! What do you think is their best quality?`
          : `The hero of "${title || 'our story'}" is brave and kind, and learns something new in every adventure. What do you think is their best quality?`,
    };
  }

  if (MORAL_RE.test(normalized)) {
    return {
      intent: 'story-info',
      reply: ar
        ? `الدرس الحلو من القصة هو ${storyMoral(ctx, lang)}. برافو إنك بتفكر في اللي اتعلمناه يا بطل!`
        : `The lovely lesson of the story is ${storyMoral(ctx, lang)}. Well done for thinking about what we learned, champ!`,
    };
  }

  if (SUGGEST_RE.test(normalized)) {
    return {
      intent: 'reading-suggestion',
      reply: ar
        ? `عندي فكرة حلوة! ${title ? `ممكن نعيد قراءة «${title}» وندور على تفاصيل جديدة، أو ` : ''}تختار قصة عن الحيوانات أو المغامرات أو الفضاء من المكتبة. تحب أنهي نوع أكتر؟`
        : `I have a great idea! ${title ? `We could re-read "${title}" and look for new details, or ` : ''}you could pick a story about animals, adventures, or space from the library. Which kind do you like most?`,
      question: ar ? 'تحب أنهي نوع قصص أكتر؟' : 'Which kind of story do you like most?',
    };
  }

  if (THANKS_RE.test(normalized)) {
    return {
      intent: 'thanks',
      reply: ar
        ? 'العفو يا بطل! أنا دايمًا مبسوط لما بنتعلم ونلعب مع بعض. تحب نكمل القصة؟'
        : 'You are welcome, champ! I always love learning and playing with you. Shall we continue the story?',
    };
  }

  if (BYE_RE.test(normalized)) {
    return {
      intent: 'goodbye',
      reply: ar
        ? 'مع السلامة يا بطل! هستناك نكمل مغامراتنا في القصص قريب.'
        : 'Goodbye, champ! I will be waiting to continue our story adventures soon.',
    };
  }

  if (FEELING_RE.test(normalized)) {
    return {
      intent: 'encouragement',
      reply: ar
        ? 'أنا جنبك يا بطل، وكلنا بنحس كده أحيانًا. خد نفس عميق، وخلينا ناخد خطوة صغيرة واحدة بس. إنت شاطر وتقدر! تحب نقرأ صفحة من القصة مع بعض؟'
        : 'I am right here with you, champ — everyone feels like that sometimes. Take a deep breath, and let us take just one small step. You are clever and you can do it! Shall we read a page of the story together?',
    };
  }

  // Answering Bobby's last question: evaluate against the story text.
  const asked = pendingQuestion(history);
  if (asked) {
    const { matched, ratio } = ctx ? evaluateAnswer(message, ctx) : { matched: [], ratio: 0 };
    const followUp = ctx ? generateStoryQuestion(ctx, lang, history.length + 2) : undefined;
    let praise;
    if (!ctx) {
      praise = ar
        ? 'برافو عليك يا بطل! إجابة جميلة، وبحب إنك بتفكر وبتجاوب.'
        : 'Well done, champ! Lovely answer — I love how you think and answer.';
    } else if (matched.length >= 2 || ratio >= 0.3) {
      praise = ar
        ? `رائع يا بطل! إجابتك صح وجميلة، ولاحظت كلامك عن «${matched.slice(0, 3).join('» و«')}» من القصة. إنت قارئ شاطر جدًا!`
        : `Wonderful, champ! Your answer is right and lovely — I noticed you mentioned "${matched.slice(0, 3).join('", "')}" from the story. You are a super reader!`;
    } else if (matched.length === 1) {
      praise = ar
        ? `محاولة حلوة يا بطل! وكلامك عن «${matched[0]}» من القصة فعلًا. كمّل كده، إنت قربت جدًا!`
        : `Nice try, champ! And "${matched[0]}" really is from the story. Keep going, you are very close!`;
    } else {
      const hint = storyKeywords(ctx)[0];
      praise = ar
        ? `محاولة جميلة يا بطل، والغلط عادي وإحنا بنتعلم! ${hint ? `افتكر «${hint}» في القصة، ` : ''}وبص على الصفحات تاني وهتلاقي الإجابة. أنا واثق فيك!`
        : `Lovely try, champ — mistakes are fine while we learn! ${hint ? `Remember "${hint}" in the story, ` : ''}and look at the pages again to find the answer. I believe in you!`;
    }
    return {
      intent: 'answer-evaluation',
      reply: followUp ? `${praise} ${followUp}` : praise,
      ...(followUp ? { question: followUp } : {}),
    };
  }

  // Fallback: acknowledge, tie back to the story, offer choices.
  const keyword = ctx ? storyKeywords(ctx)[0] : '';
  const question = ctx ? generateStoryQuestion(ctx, lang, history.length + 3) : undefined;
  return {
    intent: 'fallback',
    reply: ar
      ? `كلام جميل يا بطل! ${title ? `إحنا بنتكلم عن قصة «${title}»${keyword ? `، وفيها «${keyword}»` : ''}. ` : ''}${question ?? 'تحب أقرأ معاك قصة، ولا أسألك سؤال، ولا نحل مسألة حساب؟'}`
      : `Lovely words, champ! ${title ? `We are talking about "${title}"${keyword ? `, which has "${keyword}" in it` : ''}. ` : ''}${question ?? 'Would you like to read a story with me, answer a question, or solve a maths problem?'}`,
    ...(question ? { question } : {}),
  };
}

export default createAssistantReply;
