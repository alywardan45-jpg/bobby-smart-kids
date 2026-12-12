// Language/runtime: TypeScript (NestJS).
// Bobby Assistant Service — فصل كامل لمنطق "المساعد الذكي" عن طبقة الشات/التخزين في AiService.
// Owns: intent handling, age-banded prompting, child memory, actions/suggestions, local replies.
// Does NOT own: quota, persistence of chat turns, provider calls — those stay in AiService.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChildrenService } from '../children/children.service';
import { AiToolsService, AssistantCandidates } from './ai-tools.service';
import { TokenPayload } from '../common/security';
import { calculateAge } from '../common/util';
import {
  AssistantParse, Emotion, ageBand, extractMemories, isSubjectTag, kidJoke, lookupKidWord,
  normalizeKidsText, parseAssistantIntent, practiceProblem,
} from './assistant-intent';

export interface AssistantAction {
  type: 'OPEN_STORY' | 'OPEN_BOOK' | 'OPEN_QUIZ' | 'PLAY_GAME' | 'PROMPT' | 'GENERATE_STORY';
  labelAr: string;
  labelEn: string;
  storyId?: string;
  bookId?: string;
  quizId?: string;
  gameKey?: string;
  prompt?: string;
}

const BAND_LINES: Record<string, string> = {
  tiny: 'Age 2-4: at most 2 very short sentences, the simplest words, one playful idea at a time, no long explanations.',
  young: 'Age 5-7: 2-3 short sentences, familiar everyday examples, ask only one question at a time.',
  middle: 'Age 8-10: 3-4 sentences, step-by-step hints, simple examples the child can touch in real life.',
  older: 'Age 11-14: clear explanations with examples, you may add a tiny follow-up challenge question.',
};

const INTENT_GUIDANCE: Partial<Record<string, string>> = {
  story: 'The child wants a story: tell a tiny original story NOW (beginning, middle, end, gentle moral). Do not ask questions first.',
  game: 'The child wants to play: warmly invite them and mention the play button the app shows. Never claim a game already started by itself.',
  quiz: 'You are the quiz host: ask exactly ONE question, wait for the answer, then give kind feedback.',
  book: 'Recommend only book titles from the library context below — never invent a book.',
  recommend: 'Recommend only real library titles from the context below, with one short reason each.',
  math_solve: 'Show the working in tiny steps, then the answer, then invite one practice question.',
  math_practice: 'Give ONE problem and a hint. Do NOT reveal the answer yet.',
  word_meaning: 'Explain the word in one simple sentence with a tiny everyday example.',
  feeling: 'Respond with empathy first (never dismiss the feeling), then gently offer a story or a calm game.',
  explain: 'Explain step by step with a tiny example. Hint before the final answer.',
  help: 'Be patient: break the hard part into the smallest step and ask what exactly is confusing.',
};

const GAME_LABELS: Record<string, { ar: string; en: string }> = {
  'memory-match': { ar: 'لعبة الذاكرة', en: 'Memory game' },
  'word-builder': { ar: 'بنّاء الكلمات', en: 'Word builder' },
  'math-challenge': { ar: 'تحدي الرياضيات', en: 'Math challenge' },
  'alphabet-game': { ar: 'لعبة الحروف', en: 'Alphabet game' },
  'shape-recognition': { ar: 'لعبة الأشكال', en: 'Shapes game' },
  'animal-recognition': { ar: 'لعبة الحيوانات', en: 'Animals game' },
  'vocabulary-builder': { ar: 'بناء المفردات', en: 'Vocabulary builder' },
  'word-matching': { ar: 'مطابقة الكلمات', en: 'Word matching' },
  'spelling-game': { ar: 'لعبة الإملاء', en: 'Spelling game' },
  'puzzle-game': { ar: 'لعبة الترتيب', en: 'Puzzle game' },
  'reading-challenge': { ar: 'تحدي القراءة', en: 'Reading challenge' },
};

@Injectable()
export class AssistantService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
    private readonly tools: AiToolsService,
  ) {}

  /** Intent + age-aware system prompt. Pure function of (child, language, parsed). */
  systemPromptFor(child: any, language: string, parsed?: AssistantParse): string {
    const age = calculateAge(child.dateOfBirth);
    const langName = language === 'en' ? 'English' : 'Arabic (Modern Standard Arabic, simple words)';
    const lines = [
      'You are Bobby, a friendly owl learning companion for children. You are an AI assistant, not a human.',
      `The child is ${age} years old. Reading level ${child.readingLevel} of 5. Interests: ${(child.interests ?? []).join(', ') || 'stories'}. Favorite subjects: ${(child.favoriteSubjects ?? []).join(', ') || 'reading'}.`,
      `Reply in ${langName}. Keep answers short, warm, encouraging, and age-appropriate.`,
      BAND_LINES[ageBand(age)],
      'Explain with simple examples. Give hints before answers when it is a learning question.',
      'Never ask for personal information (address, phone, school, passwords). Never encourage keeping secrets from parents.',
      'Never provide medical, legal, or dangerous instructions. If the child is in danger, tell them to contact a trusted adult or emergency services.',
      'Do not claim to be human.',
    ];
    if (parsed?.dialect && language !== 'en') lines.push('The child wrote in friendly spoken dialect: reply in simple warm Arabic close to their own words, easy for a child to understand.');
    const guidance = parsed ? INTENT_GUIDANCE[parsed.intent] : undefined;
    if (guidance) lines.push(`This turn: ${guidance}`);
    return lines.join('\n');
  }

  /** Durable kid facts → profile interests/subjects. PII-like strings are never memorized. */
  async applyMemories(child: any, message: string): Promise<{ likes: string[]; dislikes: string[] }> {
    const mem = extractMemories(message);
    if (!mem.likes.length && !mem.dislikes.length) return { likes: [], dislikes: [] };
    let interests: string[] = [...(child.interests ?? [])];
    let subjects: string[] = [...(child.favoriteSubjects ?? [])];
    const newLikes = mem.likes.filter((t) => !interests.includes(t));
    for (const t of newLikes) { interests.push(t); if (isSubjectTag(t) && !subjects.includes(t)) subjects.push(t); }
    const removed = mem.dislikes.filter((t) => interests.includes(t) || subjects.includes(t));
    interests = interests.filter((t) => !mem.dislikes.includes(t)).slice(0, 12);
    subjects = subjects.filter((t) => !mem.dislikes.includes(t)).slice(0, 12);
    if (newLikes.length || removed.length) {
      await this.prisma.childProfile.update({ where: { id: child.id }, data: { interests, favoriteSubjects: subjects } }).catch(() => undefined);
      child.interests = interests; child.favoriteSubjects = subjects;
    }
    return { likes: newLikes, dislikes: removed };
  }

  private pickGameKey(child: any, parsed: AssistantParse, candidates: AssistantCandidates): string {
    const available = new Set(candidates.games.map((g) => g.key));
    const want = parsed.gameKey
      ?? ((child.interests ?? []).some((i: string) => /رياضيات|الأرقام|math|numbers/.test(i)) ? 'math-challenge'
        : (child.interests ?? []).some((i: string) => /حيوانات|animals/.test(i)) ? 'animal-recognition'
        : (child.interests ?? []).some((i: string) => /قصص|stories|قراءة/.test(i)) ? 'reading-challenge'
        : 'memory-match');
    if (available.has(want)) return want;
    return candidates.games[0]?.key ?? want;
  }

  /** Real, catalog-grounded actions for the current turn. */
  buildActions(child: any, parsed: AssistantParse, c: AssistantCandidates, language: string): AssistantAction[] {
    const ar = language !== 'en';
    const actions: AssistantAction[] = [];
    const playGame = (key: string, suffixAr = '', suffixEn = '') => {
      const label = GAME_LABELS[key] ?? { ar: 'لعبة', en: 'Game' };
      actions.push({ type: 'PLAY_GAME', gameKey: key, labelAr: `${label.ar}${suffixAr}`, labelEn: `${label.en}${suffixEn}` });
    };
    const storyPrompt = parsed.topic ?? (child.interests?.[0] as string | undefined);
    switch (parsed.intent) {
      case 'story':
        for (const s of c.stories) actions.push({ type: 'OPEN_STORY', storyId: s.id, labelAr: `📖 اقرأ: ${s.title}`, labelEn: `📖 Read: ${s.title}` });
        actions.push({ type: 'GENERATE_STORY', prompt: ar ? `احكيلي قصة${storyPrompt ? ` عن ${storyPrompt}` : ''}` : `Tell me a story${storyPrompt ? ` about ${storyPrompt}` : ''}`, labelAr: '✨ احكيلي قصة جديدة', labelEn: '✨ Tell me a new story' });
        break;
      case 'book':
      case 'recommend':
        for (const b of c.books) actions.push({ type: 'OPEN_BOOK', bookId: b.id, labelAr: `📚 ${b.title}`, labelEn: `📚 ${b.title}` });
        if (storyPrompt) actions.push({ type: 'PROMPT', prompt: ar ? `احكيلي قصة عن ${storyPrompt}` : `Tell me a story about ${storyPrompt}`, labelAr: '📖 اسمع قصة الأول', labelEn: '📖 Hear a story first' });
        break;
      case 'quiz':
        for (const q of c.quizzes) actions.push({ type: 'OPEN_QUIZ', quizId: q.id, labelAr: `❓ ${q.title}`, labelEn: `❓ ${q.title}` });
        actions.push({ type: 'PROMPT', prompt: ar ? `اسألني سؤال في ${parsed.topic ?? 'الحيوانات'}` : `Ask me a question about ${parsed.topic ?? 'animals'}`, labelAr: '🎤 اسألني هنا', labelEn: '🎤 Ask me here' });
        break;
      case 'game':
        playGame(this.pickGameKey(child, parsed, c));
        break;
      case 'feeling':
        if (c.stories[0]) actions.push({ type: 'OPEN_STORY', storyId: c.stories[0].id, labelAr: `📖 ${c.stories[0].title}`, labelEn: `📖 ${c.stories[0].title}` });
        playGame('memory-match', ar ? ' هادية' : '', ar ? '' : ' (calm)');
        break;
      case 'math_solve':
      case 'math_practice':
        playGame('math-challenge');
        actions.push({ type: 'PROMPT', prompt: ar ? 'اديني مسألة رياضيات تانية' : 'Give me another math problem', labelAr: '➕ مسألة تانية', labelEn: '➕ Another problem' });
        break;
      case 'word_meaning':
        if (parsed.word) actions.push({ type: 'PROMPT', prompt: ar ? `احكيلي قصة عن ${parsed.word}` : `Tell me a story about ${parsed.word}`, labelAr: `📖 قصة عن «${parsed.word}»`, labelEn: `📖 Story about “${parsed.word}”` });
        break;
      default:
        if (c.stories[0]) actions.push({ type: 'OPEN_STORY', storyId: c.stories[0].id, labelAr: `📖 ${c.stories[0].title}`, labelEn: `📖 ${c.stories[0].title}` });
        if (c.books[0]) actions.push({ type: 'OPEN_BOOK', bookId: c.books[0].id, labelAr: `📚 ${c.books[0].title}`, labelEn: `📚 ${c.books[0].title}` });
    }
    return actions.slice(0, 4);
  }

  /** Next-step chips per intent. */
  buildSuggestions(child: any, parsed: AssistantParse, language: string): string[] {
    const ar = language !== 'en';
    const interest = (child.interests?.[0] as string | undefined) ?? (ar ? 'الحيوانات' : 'animals');
    const byIntent: Record<string, [string[], string[]]> = {
      story: [['اسألني سؤال عن القصة', 'احكي قصة تانية', 'العب لعبة بعد القصة'], ['Ask me about the story', 'Tell another story', 'Play a game next']],
      game: [['لعبة تانية', 'اسألني سؤال', 'احكيلي قصة'], ['Another game', 'Ask me a question', 'Tell me a story']],
      quiz: [['سؤال تاني', 'غيّر الموضوع', 'احكيلي قصة'], ['Another question', 'Change the topic', 'Tell me a story']],
      feeling: [['احكيلي قصة مفرحة', 'العب معايا لعبة هادية', 'احكيلي نكتة'], ['Tell me a happy story', 'Play a calm game with me', 'Tell me a joke']],
      math_solve: [['اديني مسألة تانية', 'لعبة الرياضيات', 'احكيلي قصة'], ['Another problem please', 'Math game', 'Tell me a story']],
      math_practice: [['مسألة تانية', 'اديني تلميح', 'لعبة الرياضيات'], ['Another problem', 'Give me a hint', 'Math game']],
      word_meaning: [['احكيلي قصة عن الكلمة دي', 'اسألني سؤال', 'كلمة جديدة'], ['Tell me a story about this word', 'Ask me a question', 'New word']],
      joke: [['نكتة تانية', 'احكيلي قصة', 'العب معايا'], ['Another joke', 'Tell me a story', 'Play with me']],
    };
    const pair = byIntent[parsed.intent];
    if (pair) return ar ? pair[0] : pair[1];
    return ar
      ? [`احكيلي قصة عن ${interest}`, 'اسألني سؤال', 'العب معايا', 'علمني حاجة جديدة']
      : [`Tell me a story about ${interest}`, 'Ask me a question', 'Play with me', 'Teach me something new'];
  }

  private practiceText(p: ReturnType<typeof practiceProblem>, language: string): string {
    const sym = p.op === '*' ? '×' : p.op === '/' ? '÷' : p.op;
    return language === 'en'
      ? `Let's practice! What is ${p.a} ${sym} ${p.b}? 💡 Hint: ${p.hintEn}`
      : `يلا نتمرن! ما ناتج ${p.a} ${sym} ${p.b}؟ 💡 تلميح: ${p.hintAr}`;
  }

  /** Deterministic, provider-free replies. Returns null → caller falls through to the model. */
  localReply(child: any, parsed: AssistantParse, language: string, rawMessage: string, history: Array<{ role: string; content: string }>): string | null {
    const ar = language !== 'en';
    const sym = (op: string) => (op === '*' ? '×' : op === '/' ? '÷' : op);
    if ((parsed.intent === 'general' || parsed.intent === 'help') && /^\s*(الاجابه|الإجابة|answer)?\s*[0-9٠-٩.]+\s*[؟?.!]*\s*$/i.test(rawMessage.trim())) {
      const nums = normalizeKidsText(rawMessage).match(/\d+(?:\.\d+)?/);
      const given = nums ? Number(nums[0]) : NaN;
      const lastPractice = [...history].reverse().find((m) => m.role === 'assistant' && /(ما ناتج|What is)\s*\d+\s*[+\-×÷*/]/.test(m.content));
      const pm = lastPractice?.content.match(/(?:ما ناتج|What is)\s*(\d+(?:\.\d+)?)\s*([+\-×÷*/])\s*(\d+(?:\.\d+)?)/);
      if (pm && Number.isFinite(given)) {
        const a = Number(pm[1]); const op = pm[2]; const b = Number(pm[3]);
        const answer = op === '+' ? a + b : op === '-' ? a - b : op === '×' || op === '*' ? a * b : a / b;
        if (Math.abs(given - answer) < 0.001) {
          return ar ? `🎉 إجابة صحيحة! أنت بطل الرياضيات!\n${this.practiceText(practiceProblem(calculateAge(child.dateOfBirth)), language)}` : `🎉 Correct! You are a math hero!\n${this.practiceText(practiceProblem(calculateAge(child.dateOfBirth)), language)}`;
        }
        return ar ? `محاولة شجاعة! 💪 جرّب مرة تانية: ما ناتج ${a} ${sym(op)} ${b}؟` : `Brave try! 💪 Try again: what is ${a} ${sym(op)} ${b}?`;
      }
    }
    switch (parsed.intent) {
      case 'math_solve': {
        const m = parsed.math!;
        return ar ? `يلا نحسبها معًا خطوة بخطوة: ${m.a} ${sym(m.op)} ${m.b} = ${m.result} 🎉 أحسنت! تحب أجيب لك مسألة تانية تتمرن عليها؟` : `Let's work it out step by step: ${m.a} ${sym(m.op)} ${m.b} = ${m.result} 🎉 Great job! Want another problem to practice?`;
      }
      case 'math_practice':
        return this.practiceText(practiceProblem(calculateAge(child.dateOfBirth)), language);
      case 'word_meaning': {
        const def = parsed.word ? lookupKidWord(parsed.word) : undefined;
        if (!def) return null;
        return ar ? `${def.ar}\nمثال: النهاردة هنلعب ونتعلم كلمة جديدة! تحب أحكيلك قصة فيها الكلمة دي؟` : `${def.en}\nExample: today we will play and learn the word “${parsed.word}”! Want a story with this word?`;
      }
      case 'joke':
        return kidJoke(ar);
      case 'feeling': {
        const e: Emotion = parsed.emotion ?? 'sad';
        const replies: Record<Emotion, [string, string]> = {
          bored: ['زهقت؟ فهمتك يا بطل 😊 يلا نملأ الوقت بحاجة حلوة: قصة قصيرة ولا لعبة سريعة؟', 'Bored? I get it 😊 Let’s fill the time with something fun: a short story or a quick game?'],
          sad: ['أنا سامعك، ومن الطبيعي نزعل أحيانًا 💛 أنا معاك. تحب نقرأ قصة دافئة معًا ولا نلعب لعبة هادية؟', 'I hear you — it is normal to feel sad sometimes 💛 I am here with you. Shall we read a warm story together or play a calm game?'],
          scared: ['أنا جنبك يا بطل، أنت مش لوحدك 🦉 خد نفس عميق معايا: شهيق ببطء… وزفير ببطء. ولو الخوف كبر، كلم حد كبير تثق فيه فورًا.', 'I am right beside you, hero — you are not alone 🦉 Take a slow breath with me: breathe in… and out slowly. If the fear grows, tell a trusted grown-up right away.'],
          tired: ['تعبان؟ جسمك بيقولك ارتاح شوية 😴 تحب أسمعك قصة هادية قبل الراحة؟', 'Tired? Your body is asking for a little rest 😴 Shall I tell you a calm story before rest?'],
          angry: ['حاسس إنك متضايق؟ ده طبيعي 💛 جرّب تعدّ لحد عشرة ببطء قبل ما تتكلم. أنا معاك خطوة بخطوة.', 'Feeling upset? That is okay 💛 Try counting slowly to ten before you speak. I am with you step by step.'],
          happy: ['مبسوط؟ أنا مبسوط عشانك يا بطل! 🎉 تحب نحتفل بلعبة ولا تحكيلي قصة؟', 'Happy? I am happy for you, hero! 🎉 Shall we celebrate with a game, or will you tell me a story?'],
        };
        return ar ? replies[e][0] : replies[e][1];
      }
      case 'greeting': {
        const first = String(child.displayName ?? '').trim().split(/\s+/)[0] ?? '';
        const fav = (child.interests ?? [])[0] as string | undefined;
        return ar
          ? `أهلًا يا ${first || 'بطل'}! 🦉 أنا بوبي، صديقك الذكي.${fav ? ` عارف إنك بتحب ${fav}!` : ''} ماذا نفعل اليوم — نحكي قصة، نلعب لعبة، ولا تتعلم حاجة جديدة؟`
          : `Hello${first ? `, ${first}` : ''}! 🦉 I am Bobby, your smart friend.${fav ? ` I know you love ${fav}!` : ''} What shall we do today — hear a story, play a game, or learn something new?`;
      }
      case 'help':
        return ar ? 'أنا معاك خطوة بخطوة يا بطل 💛 قولي إيه الجزء الصعب بالظبط، وهنقسمه لخطوات صغيرة سهلة.' : 'I am with you step by step, hero 💛 Tell me exactly which part is hard, and we will break it into tiny easy steps.';
      default:
        return null;
    }
  }

  /** Recent assistant messages across ALL of the child's conversations (practice-answer check survives new chats). */
  async recentChildHistory(childId: string): Promise<Array<{ role: string; content: string }>> {
    const rows = await this.prisma.aIMessage.findMany({
      where: { conversation: { childId }, role: 'ASSISTANT' },
      orderBy: { createdAt: 'desc' }, take: 6, select: { content: true },
    }).catch(() => [] as Array<{ content: string }>);
    return rows.reverse().map((m) => ({ role: 'assistant', content: m.content }));
  }

  /** One call the chat pipeline makes per turn: everything derived from (child, message). */
  async prepareTurn(child: any, message: string, language: string): Promise<{
    parsed: AssistantParse;
    remembered: { likes: string[]; dislikes: string[] };
    candidates: AssistantCandidates;
    actions: AssistantAction[];
    suggestions: string[];
  }> {
    const parsed = parseAssistantIntent(message);
    const remembered = await this.applyMemories(child, message);
    const candidates = await this.tools.assistantCandidates(child, parsed);
    return {
      parsed, remembered, candidates,
      actions: this.buildActions(child, parsed, candidates, language),
      suggestions: this.buildSuggestions(child, parsed, language),
    };
  }

  /** What Bobby knows (transparency), child-scoped. */
  async contextFor(user: TokenPayload, childId: string, language?: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const lang = language ?? child.preferredLanguage ?? 'ar';
    const c = await this.tools.assistantCandidates(child, parseAssistantIntent(''));
    return {
      age: calculateAge(child.dateOfBirth),
      readingLevel: child.readingLevel,
      learningLevel: child.learningLevel,
      level: child.level,
      xpPoints: child.xpPoints,
      interests: child.interests ?? [],
      favoriteSubjects: child.favoriteSubjects ?? [],
      completedStories: c.completedStories,
      lastQuizScore: c.lastQuizScore,
      weakSkill: lang === 'en' ? c.weakSkillEn : c.weakSkillAr,
      language: lang,
    };
  }

  /** Personalized starter chips. */
  async startersFor(user: TokenPayload, childId: string, language?: string) {
    const child = await this.children.assertChildAccess(user, childId);
    const lang = language ?? child.preferredLanguage ?? 'ar';
    const c = await this.tools.assistantCandidates(child, parseAssistantIntent(''));
    const parsed = parseAssistantIntent('');
    const suggestions = this.buildSuggestions(child, parsed, lang);
    if (c.weakSkillAr && lang !== 'en') suggestions.unshift(`علمني ${c.weakSkillAr}`);
    if (c.weakSkillEn && lang === 'en') suggestions.unshift(`Teach me ${c.weakSkillEn}`);
    return { suggestions: [...new Set(suggestions)].slice(0, 5), language: lang };
  }
}
