import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../common/security';
import { ChildrenService } from '../children/children.service';
import { RewardsService } from '../rewards/rewards.service';
import { calculateAge } from '../common/util';


const SHAPES = [
  { emoji: '🔺', ar: 'مثلث', en: 'Triangle' },
  { emoji: '⭕', ar: 'دائرة', en: 'Circle' },
  { emoji: '🟦', ar: 'مربع', en: 'Square' },
  { emoji: '⭐', ar: 'نجمة', en: 'Star' },
  { emoji: '❤️', ar: 'قلب', en: 'Heart' },
  { emoji: '🔶', ar: 'معين', en: 'Diamond' },
];
const ANIMALS = [
  { emoji: '🦁', ar: 'أسد', en: 'Lion' },
  { emoji: '🐢', ar: 'سلحفاة', en: 'Turtle' },
  { emoji: '🐰', ar: 'أرنب', en: 'Rabbit' },
  { emoji: '🦉', ar: 'بومة', en: 'Owl' },
  { emoji: '🐘', ar: 'فيل', en: 'Elephant' },
  { emoji: '🦒', ar: 'زرافة', en: 'Giraffe' },
  { emoji: '🐠', ar: 'سمكة', en: 'Fish' },
  { emoji: '🦋', ar: 'فراشة', en: 'Butterfly' },
];
const VOCAB = [
  { word: { ar: 'كتاب', en: 'Book' }, meaningAr: 'شيء نقرأه', meaningEn: 'Something we read' },
  { word: { ar: 'شجرة', en: 'Tree' }, meaningAr: 'نبات كبير له أغصان', meaningEn: 'A big plant with branches' },
  { word: { ar: 'قمر', en: 'Moon' }, meaningAr: 'يضيء السماء في الليل', meaningEn: 'It lights the night sky' },
  { word: { ar: 'طائرة', en: 'Plane' }, meaningAr: 'تطير في السماء وتنقل الناس', meaningEn: 'It flies and carries people' },
  { word: { ar: 'جسر', en: 'Bridge' }, meaningAr: 'نعبر به فوق النهر', meaningEn: 'We cross a river on it' },
  { word: { ar: 'مصباح', en: 'Lamp' }, meaningAr: 'يعطينا الضوء', meaningEn: 'It gives us light' },
];
const ARABIC_LETTERS = ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ر', 'س', 'ش', 'ص', 'ع', 'م', 'ن', 'هـ', 'و', 'ي'];
const READING_BANK: Array<{ matchTitleIncludes: string; ar: { q: string; options: string[]; correct: number }; en: { q: string; options: string[]; correct: number } }> = [
  { matchTitleIncludes: 'الأسد', ar: { q: 'من ساعد الأسد من الشبكة؟', options: ['الفأر الصغير', 'الفيل الكبير', 'الأرنب السريع'], correct: 0 }, en: { q: 'Who helped the lion?', options: ['The tiny mouse', 'The big elephant', 'The fast rabbit'], correct: 0 } },
  { matchTitleIncludes: 'الأرنب', ar: { q: 'لماذا فازت السلحفاة بالسباق؟', options: ['لأنها أسرع', 'لأنها مشت بصبر وثبات', 'لأن الأرنب اختفى'], correct: 1 }, en: { q: 'Why did the turtle win?', options: ['It was fastest', 'It kept walking patiently', 'The rabbit disappeared'], correct: 1 } },
  { matchTitleIncludes: 'بومة', ar: { q: 'أين وجدت بوبي الكتاب أخيرًا؟', options: ['في الغابة', 'بجانب النافذة', 'في البحر'], correct: 1 }, en: { q: 'Where did Bobby find the book?', options: ['In the forest', 'By the window', 'In the sea'], correct: 1 } },
];

const WORD_BANK: { ar: string[]; en: string[] } = {
  // Short, child-friendly words (stored server-side only until the session completes).
  ar: ['أسد', 'أرنب', 'سمكة', 'طائرة', 'كتاب', 'شجرة', 'نجمة', 'قمر'],
  en: ['LION', 'RABBIT', 'FISH', 'PLANE', 'BOOK', 'TREE', 'STAR', 'MOON'],
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

@Injectable()
export class GamesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
    private readonly rewards: RewardsService,
  ) {}

  list() {
    return this.prisma.game.findMany({ orderBy: { createdAt: 'asc' } });
  }

  async start(user: TokenPayload, dto: { childId: string; gameKey: string; difficulty?: number }) {
    const child = await this.children.assertChildAccess(user, dto.childId);
    await this.children.assertWithinDailyLimit(dto.childId);
    const game = await this.prisma.game.findUnique({ where: { key: dto.gameKey } });
    if (!game) throw new NotFoundException('Game not found');
    const difficulty = Math.min(3, Math.max(1, dto.difficulty ?? 1));
    const age = calculateAge(child.dateOfBirth);
    const lang = child.preferredLanguage === 'en' ? 'en' : 'ar';

    let challenge: any = {};
    let publicChallenge: any = {};

    if (dto.gameKey === 'math-challenge') {
      const max = difficulty === 1 ? 10 : difficulty === 2 ? 20 : 50;
      const count = 5;
      const questions = Array.from({ length: count }, () => {
        let a = 1 + Math.floor(Math.random() * max);
        let b = 1 + Math.floor(Math.random() * max);
        const op = Math.random() < 0.5 ? '+' : '-';
        if (op === '-' && b > a) [a, b] = [b, a];
        return { a, op, b, answer: op === '+' ? a + b : a - b };
      });
      challenge = { questions };
      publicChallenge = { questions: questions.map((q, i) => ({ id: i, a: q.a, op: q.op, b: q.b })) };
    } else if (dto.gameKey === 'word-builder') {
      const bank = WORD_BANK[lang];
      const word = bank[Math.floor(Math.random() * bank.length)];
      const letters = shuffle(word.split(''));
      challenge = { word, lettersSolution: letters.join('') };
      publicChallenge = { letters, wordLength: word.length, language: lang };
    } else if (dto.gameKey === 'memory-match') {
      const emojis = ['🦉', '🦁', '🐢', '🚀', '⭐', '📚', '🦒', '🐰'];
      const pairs = difficulty === 1 ? 4 : difficulty === 2 ? 6 : 8;
      const chosen = emojis.slice(0, pairs);
      const deck = shuffle([...chosen, ...chosen].map((emoji, i) => ({ cardId: i, emoji })));
      challenge = { pairs, checksumEmojis: chosen, deckEmojis: deck.map((c) => c.emoji) };
      publicChallenge = { deck, pairs };
    } else if (['alphabet-game', 'shape-recognition', 'animal-recognition', 'vocabulary-builder'].includes(dto.gameKey)) {
      const count = 5;
      const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
      const shuffledCopy = <T,>(arr: T[]) => shuffle([...arr]);
      const questions: any[] = [];
      const correctIndices: number[] = [];
      for (let i = 0; i < count; i++) {
        let promptEmoji = '';
        let promptText = '';
        let correctLabel = '';
        let allLabels: string[] = [];
        if (dto.gameKey === 'shape-recognition') {
          const item = pick(SHAPES);
          promptEmoji = item.emoji;
          correctLabel = lang === 'en' ? item.en : item.ar;
          allLabels = SHAPES.map((x) => (lang === 'en' ? x.en : x.ar));
        } else if (dto.gameKey === 'animal-recognition') {
          const item = pick(ANIMALS);
          promptEmoji = item.emoji;
          correctLabel = lang === 'en' ? item.en : item.ar;
          allLabels = ANIMALS.map((x) => (lang === 'en' ? x.en : x.ar));
        } else if (dto.gameKey === 'alphabet-game') {
          const letters = lang === 'en' ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] : ARABIC_LETTERS;
          const idx = Math.floor(Math.random() * letters.length);
          promptText = letters[idx];
          correctLabel = lang === 'en' ? letters[idx] : letters[idx];
          allLabels = letters;
          promptEmoji = '🔤';
        } else {
          const item = pick(VOCAB);
          promptText = lang === 'en' ? item.word.en : item.word.ar;
          correctLabel = lang === 'en' ? item.meaningEn : item.meaningAr;
          allLabels = VOCAB.map((x) => (lang === 'en' ? x.meaningEn : x.meaningAr));
          promptEmoji = '📖';
        }
        const distractors = shuffledCopy(allLabels.filter((l) => l !== correctLabel)).slice(0, 2);
        const options = shuffle([correctLabel, ...distractors]);
        correctIndices.push(options.indexOf(correctLabel));
        questions.push({ id: i, promptEmoji, promptText, options });
      }
      challenge = { questions, correctIndices };
      publicChallenge = { questions };
    } else if (dto.gameKey === 'reading-challenge') {
      const story = await this.prisma.story.findFirst({
        where: { status: 'PUBLISHED', deletedAt: null, language: lang, ageMin: { lte: age }, ageMax: { gte: age } },
        orderBy: { createdAt: 'asc' },
      });
      const parts: any[] = story && Array.isArray(story.content) ? (story.content as any[]) : [];
      const passage = parts[0]?.text ?? (lang === 'en' ? 'Bobby the owl loves reading stories before bed.' : 'تحب البومة بوبي قراءة القصص قبل النوم.');
      const bankHit = READING_BANK.find((b) => story?.title.includes(b.matchTitleIncludes));
      const qa = lang === 'en' ? (bankHit?.en ?? { q: 'What is this passage about?', options: ['An owl who loves reading', 'A fish in the sea', 'A car race'], correct: 0 }) : (bankHit?.ar ?? { q: 'عمّ يتحدث هذا النص؟', options: ['بومة تحب القراءة', 'سمكة في البحر', 'سباق سيارات'], correct: 0 });
      const options = shuffle(qa.options.map((label, i) => ({ label, isCorrect: i === qa.correct })));
      const questions = [{ id: 0, passage, promptText: qa.q, options: options.map((o) => o.label) }];
      challenge = { questions, correctIndices: [options.findIndex((o) => o.isCorrect)] };
      publicChallenge = { questions };
    } else if (dto.gameKey === 'word-matching') {
      const chosen = shuffle([...ANIMALS]).slice(0, 4);
      const names = shuffle(chosen.map((a) => (lang === 'en' ? a.en : a.ar)));
      challenge = {
        pairs: chosen.map((a) => ({ emoji: a.emoji })),
        names,
        correctNameIdx: chosen.map((a) => names.indexOf(lang === 'en' ? a.en : a.ar)),
      };
      publicChallenge = { pairs: challenge.pairs, names };
    } else if (dto.gameKey === 'puzzle-game') {
      const correctOrder = ['🌅', '☀️', '🌸', '🍎', '🌧️'];
      const shuffledItems = shuffle(correctOrder.map((emoji, i) => ({ id: `item-${i}`, emoji })));
      challenge = { correctOrder };
      publicChallenge = { items: shuffledItems, total: correctOrder.length };
    } else if (dto.gameKey === 'spelling-game') {
      const bank = WORD_BANK[lang];
      const word = bank[Math.floor(Math.random() * bank.length)];
      challenge = { word };
      publicChallenge = { wordLength: word.length, language: lang, hintEmoji: '✍️' };
    } else {
      throw new BadRequestException('Unknown gameKey');
    }

    const session = await this.prisma.gameSession.create({
      data: { childId: dto.childId, gameId: game.id, difficulty, challenge },
    });
    await this.prisma.learningActivity.create({ data: { childId: dto.childId, type: 'GAME_STARTED', metadata: { gameKey: dto.gameKey } } });
    return { sessionId: session.id, gameKey: dto.gameKey, difficulty, age, challenge: publicChallenge };
  }

  async complete(user: TokenPayload, sessionId: string, dto: { childId: string; durationSeconds?: number; moves?: number; answers?: number[]; formedWord?: string; pairsFound?: number; matchedPairs?: number[]; selectedOrder?: string[]; flips?: number[] }) {
    await this.children.assertChildAccess(user, dto.childId);
    const session = await this.prisma.gameSession.findFirst({ where: { id: sessionId, childId: dto.childId } });
    if (!session) throw new NotFoundException('Game session not found');
    if (session.completedAt) throw new BadRequestException('Session already completed');
    const game = await this.prisma.game.findUnique({ where: { id: session.gameId } });
    if (!game) throw new NotFoundException('Game not found');
    const challenge: any = session.challenge ?? {};
    const duration = Math.max(0, Math.min(3600, dto.durationSeconds ?? 0));

    let score = 0;
    let correct = false;
    let result: any = {};

    if (game.key === 'math-challenge') {
      const questions: any[] = challenge.questions ?? [];
      if (!Array.isArray(dto.answers) || dto.answers.length !== questions.length) {
        throw new BadRequestException('answers must cover every question');
      }
      const correctCount = questions.filter((q, i) => dto.answers![i] === q.answer).length;
      correct = correctCount === questions.length;
      score = Math.round((correctCount / Math.max(1, questions.length)) * 100);
      result = { correctCount, total: questions.length };
    } else if (game.key === 'word-builder') {
      const expected = String(challenge.word ?? '');
      const formed = (dto.formedWord ?? '').trim();
      correct = expected.length > 0 && formed === expected;
      score = correct ? 100 : 0;
      result = { expectedWord: expected, formedWord: formed };
    } else if (game.key === 'memory-match') {
      const pairs = Number(challenge.pairs ?? 0);
      const found = dto.pairsFound ?? 0;
      const moves = dto.moves ?? 0;
      // Server validates the submitted flip sequence against the dealt deck
      // instead of trusting claimed pairsFound/moves counts.
      const deckEmojis: string[] = Array.isArray(challenge.deckEmojis) ? challenge.deckEmojis : [];
      const flips = (dto as any).flips as number[] | undefined;
      let validatedFound = 0;
      let validatedMoves = 0;
      if (Array.isArray(flips)) {
        if (deckEmojis.length === 0) throw new BadRequestException('Invalid memory-match session');
        if (flips.length % 2 !== 0) throw new BadRequestException('Flip sequence must contain complete turns');
        const matchedIdx = new Set<number>();
        for (let i = 0; i < flips.length; i += 2) {
          const a = flips[i]; const b = flips[i + 1];
          if (!Number.isInteger(a) || !Number.isInteger(b) || a === b || a < 0 || b < 0 || a >= deckEmojis.length || b >= deckEmojis.length) {
            throw new BadRequestException('Flip sequence references invalid cards');
          }
          if (matchedIdx.has(a) || matchedIdx.has(b)) throw new BadRequestException('Flip sequence reuses matched cards');
          validatedMoves++;
          if (deckEmojis[a] === deckEmojis[b]) {
            matchedIdx.add(a); matchedIdx.add(b);
            validatedFound++;
          }
        }
        if (validatedFound !== found || validatedMoves !== moves) {
          throw new BadRequestException('Claimed memory-match result does not match validated flips');
        }
      } else {
        // Backward-compatible path for existing clients that only send counts:
        // require a transcript for full completion credit. Partial claims are
        // capped so counts alone cannot mint a perfect score.
        if (pairs === 0 || found > pairs || moves < found) throw new BadRequestException('Invalid memory-match result');
        if (found === pairs) throw new BadRequestException('Memory-match completion requires a validated flip sequence');
      }
      if (pairs === 0 || found > pairs || moves < found) throw new BadRequestException('Invalid memory-match result');
      correct = found === pairs;
      score = correct ? Math.max(30, 100 - Math.max(0, moves - pairs) * 3) : Math.round((found / pairs) * 60);
      result = { pairsFound: found, pairs, moves };
    } else if (['alphabet-game', 'shape-recognition', 'animal-recognition', 'vocabulary-builder', 'reading-challenge'].includes(game.key)) {
      const correctIndices: number[] = challenge.correctIndices ?? [];
      if (!Array.isArray(dto.answers) || dto.answers.length !== correctIndices.length) {
        throw new BadRequestException('answers must cover every question');
      }
      const correctCount = correctIndices.filter((c, i) => dto.answers![i] === c).length;
      correct = correctCount === correctIndices.length;
      score = Math.round((correctCount / Math.max(1, correctIndices.length)) * 100);
      result = { correctCount, total: correctIndices.length };
    } else if (game.key === 'word-matching') {
      const correctNameIdx: number[] = challenge.correctNameIdx ?? [];
      if (!Array.isArray(dto.matchedPairs) || dto.matchedPairs.length !== correctNameIdx.length) {
        throw new BadRequestException('matchedPairs must cover every pair');
      }
      const correctCount = correctNameIdx.filter((c, i) => dto.matchedPairs![i] === c).length;
      correct = correctCount === correctNameIdx.length;
      score = Math.round((correctCount / Math.max(1, correctNameIdx.length)) * 100);
      result = { correctCount, total: correctNameIdx.length };
    } else if (game.key === 'puzzle-game') {
      const correctOrder: string[] = challenge.correctOrder ?? [];
      if (!Array.isArray(dto.selectedOrder) || dto.selectedOrder.length !== correctOrder.length) {
        throw new BadRequestException('selectedOrder must cover every piece');
      }
      const emojiById: Record<string, string> = { 'item-0': '🌅', 'item-1': '☀️', 'item-2': '🌸', 'item-3': '🍎', 'item-4': '🌧️' };
      const given = dto.selectedOrder.map((id) => emojiById[id] ?? id);
      const correctCount = correctOrder.filter((e, i) => given[i] === e).length;
      correct = correctCount === correctOrder.length;
      score = Math.round((correctCount / Math.max(1, correctOrder.length)) * 100);
      result = { correctCount, total: correctOrder.length };
    } else if (game.key === 'spelling-game') {
      const expected = String(challenge.word ?? '');
      const formed = (dto.formedWord ?? '').trim();
      const norm = (v: string) => v.trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
      correct = expected.length > 0 && norm(formed) === norm(expected);
      score = correct ? 100 : 0;
      result = { expectedWord: expected, formedWord: formed };
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const upd = await tx.gameSession.update({
        where: { id: sessionId },
        data: { score, moves: dto.moves, durationSeconds: duration, result, completedAt: new Date() },
      });
      await tx.learningActivity.create({
        data: { childId: dto.childId, type: 'GAME_COMPLETED', durationSeconds: duration, metadata: { gameKey: game.key, score } },
      });
      return upd;
    });

    const xp = score <= 0 ? 0 : 5 + Math.round(score / 5); // 0 XP for a zero result; otherwise 5..25, server-computed
    const reward = await this.rewards.awardXp(dto.childId, xp, `game.${game.key}.completed`, 'GAME', sessionId, { gameSessionId: sessionId });
    await this.rewards.checkAchievements(dto.childId);

    return { sessionId, gameKey: game.key, score, correct, xpEarned: reward.awarded ? xp : 0, result };
  }

  async history(user: TokenPayload, childId: string) {
    await this.children.assertChildAccess(user, childId);
    return this.prisma.gameSession.findMany({
      where: { childId, completedAt: { not: null } },
      include: { game: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
