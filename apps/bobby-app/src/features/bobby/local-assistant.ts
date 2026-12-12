import { db } from '../../database/db';
import type { Lang } from '../../types/models';

export interface LocalAssistantReply {
  text: string;
  suggestedRoute?: 'library' | 'stories' | 'quizzes' | 'games';
}

const UNSAFE_PATTERNS = [
  /انتحار|أؤذي نفسي|اقتل نفسي|kill myself|hurt myself|suicide/i,
  /عنوان بيت|رقم هاتف|كلمة المرور|password|phone number|home address/i,
];

export async function askBobbyLocal(input: string, lang: Lang): Promise<LocalAssistantReply> {
  const q = input.trim();
  const ar = lang === 'ar';

  if (!q) {
    return {
      text: ar
        ? 'أهلاً يا بطل! 🦉 اسألني عن قصة، أو كتاب، أو مسألة حسابية بسيطة، أو لعبة!'
        : 'Hello hero! 🦉 Ask me about a story, a book, a simple math problem, or a game!',
    };
  }

  // Safety check
  if (UNSAFE_PATTERNS[0].test(q)) {
    return {
      text: ar
        ? 'أنا هنا لأهتم بك، لكن هذا الموضوع مهم جدًا. من فضلك تحدث فورًا مع والديك أو شخص بالغ موثوق لكي يساعدك.'
        : 'I care about you, and this is very important. Please talk to your parents or a trusted adult right away so they can help you.',
    };
  }
  if (UNSAFE_PATTERNS[1].test(q)) {
    return {
      text: ar
        ? 'تذكر يا بطل: لا نشارك معلوماتنا الشخصية مثل العنوان أو رقم الهاتف أو كلمات المرور أبدًا! 🛡️'
        : 'Remember hero: we never share personal info like addresses, phone numbers, or passwords! 🛡️',
    };
  }

  // Basic math evaluator (safe, digits + +-*/ only)
  const mathMatch = q.match(/^(\d+)\s*([+\-*/×÷])\s*(\d+)$/);
  if (mathMatch) {
    const a = Number(mathMatch[1]);
    const op = mathMatch[2];
    const b = Number(mathMatch[3]);
    let res: number | null = null;
    if (op === '+') res = a + b;
    else if (op === '-') res = a - b;
    else if (op === '*' || op === '×') res = a * b;
    else if ((op === '/' || op === '÷') && b !== 0) res = Math.round((a / b) * 100) / 100;

    if (res !== null) {
      return {
        text: ar ? `الإجابة هي: ${res} 🧮✨ أحسنت في التفكير!` : `The answer is: ${res} 🧮✨ Great thinking!`,
      };
    }
  }

  // Search local stories
  if (/قصة|قصص|احكي|story|stories/i.test(q)) {
    const stories = await db.stories.toArray();
    const first = stories[0];
    if (first) {
      return {
        text: ar
          ? `لدي قصة رائعة لك في المكتبة المحلية: «${first.titleAr}» ${first.coverEmoji}. يمكنك فتحها والاستماع إليها الآن!`
          : `I have a great story in our local library: "${first.titleEn}" ${first.coverEmoji}. You can open and listen to it now!`,
        suggestedRoute: 'stories',
      };
    }
  }

  // Search local books
  if (/كتاب|كتب|رشح|book|books/i.test(q)) {
    const books = await db.books.toArray();
    const list = books
      .slice(0, 2)
      .map((b) => (ar ? `• ${b.titleAr} (${b.ageGroup} سنوات)` : `• ${b.titleEn} (Ages ${b.ageGroup})`))
      .join('\n');
    return {
      text: ar ? `إليك ترشيحات من مكتبتنا المحلية:\n${list}` : `Here are books from our local library:\n${list}`,
      suggestedRoute: 'library',
    };
  }

  // Games or quizzes
  if (/لعب|لعبة|game|play/i.test(q)) {
    return {
      text: ar
        ? 'هيا نلعب! لدينا ألعاب الذاكرة، وتحدي الرياضيات، ومطابقة الكلمات في قسم الألعاب 🎮'
        : 'Let’s play! We have Memory Cards, Math Challenge, and Word Matching in the Games section 🎮',
      suggestedRoute: 'games',
    };
  }

  if (/سؤال|اختبار|quiz/i.test(q)) {
    return {
      text: ar
        ? 'هل أنت مستعد للتحدي؟ جرّب الاختبارات في قسم الاختبارات واكسب نقاطًا جديدة 🏆'
        : 'Ready for a challenge? Try the Quizzes section and earn new points 🏆',
      suggestedRoute: 'quizzes',
    };
  }

  if (/سلام|اهلا|أهلا|مرحبا|hello|hi/i.test(q)) {
    return {
      text: ar
        ? 'أهلاً بك يا صديقي! 🦉 أنا بوبي البومة (المساعد المحلي بدون إنترنت). اكتب: «قصة» أو «كتاب» أو «لعبة» أو مسألة حسابية مثل «5 + 3»!'
        : 'Hello my friend! 🦉 I am Bobby the Owl (your offline local assistant). Type "story", "book", "game", or a math problem like "5 + 3"!',
    };
  }

  return {
    text: ar
      ? 'أنا مساعد بوبي المحلي (أعمل بدون إنترنت). يمكنك سؤالي عن: القصص، الكتب، الألعاب، الاختبارات، أو مسائل الحساب البسيطة!'
      : 'I am Bobby Local Assistant (working offline). You can ask me about stories, books, games, quizzes, or simple math!',
  };
}
