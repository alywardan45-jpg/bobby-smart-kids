import { db } from '../../database/db';
import { checkChildSafetyText, getCrisisSupportMessage } from '../../integrations/gemini-live/safety';
import type { Lang } from '../../types/models';

export interface LocalAssistantReply {
  text: string;
  suggestedRoute?: 'library' | 'stories' | 'quizzes' | 'games';
}

export async function askBobbyLocal(input: string, lang: Lang, helplineNumber = '16000'): Promise<LocalAssistantReply> {
  const q = input.trim();
  const ar = lang === 'ar';

  if (!q) {
    return {
      text: ar
        ? 'أهلاً يا بطل! 🦉 أنا بوبي (محرك البحث والقواعد المحلي بدون إنترنت). اسألني عن قصة، كتاب، لعبة، أو مسألة حساب بسيطة!'
        : 'Hello hero! 🦉 I am Bobby (local rule & search engine working offline). Ask me about a story, book, game, or simple math!',
    };
  }

  const safety = checkChildSafetyText(q);
  if (!safety.safe) {
    if (safety.layer === 'crisis') {
      return { text: getCrisisSupportMessage(lang, helplineNumber) };
    }
    if (safety.layer === 'pii') {
      return {
        text: ar
          ? 'تذكر يا بطل: لا نشارك معلوماتنا الشخصية مثل العنوان أو رقم الهاتف أو البريد الإلكتروني أبدًا! 🛡️'
          : 'Remember hero: we never share personal info like addresses, phone numbers, or emails! 🛡️',
      };
    }
    return {
      text: ar
        ? 'دعنا نركز على موضوعات آمنة وممتعة للتعلم مثل القصص والعلوم والحساب! 🌟'
        : 'Let’s stick to safe, fun learning topics like stories, science, and math! 🌟',
    };
  }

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

  if (/قصة|قصص|احكي|story|stories/i.test(q)) {
    const stories = await db.stories.toArray();
    const first = stories.find((s) => !s.archived);
    if (first) {
      return {
        text: ar
          ? `لدي قصة رائعة لك في المكتبة المحلية: «${first.titleAr}» ${first.coverEmoji}. يمكنك فتحها والاستماع إليها الآن!`
          : `I have a great story in our local library: "${first.titleEn}" ${first.coverEmoji}. You can open and listen to it now!`,
        suggestedRoute: 'stories',
      };
    }
  }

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

  if (/لعب|لعبة|game|play/i.test(q)) {
    return {
      text: ar
        ? 'هيا نلعب! لدينا 10 ألعاب تعليمية في قسم الألعاب 🎮'
        : 'Let’s play! We have 10 educational games in the Games section 🎮',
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
        ? 'أهلاً بك يا صديقي! 🦉 أنا بوبي البومة (مساعد بحث وقواعد محلي يعمل بدون إنترنت). اكتب: «قصة» أو «كتاب» أو «لعبة» أو مسألة حسابية مثل «5 + 3»!'
        : 'Hello my friend! 🦉 I am Bobby the Owl (offline rule & search engine). Type "story", "book", "game", or math like "5 + 3"!',
    };
  }

  return {
    text: ar
      ? 'أنا مساعد بوبي المحلي (محرك بحث وقواعد يعمل بدون إنترنت). يمكنك سؤالي عن: القصص، الكتب، الألعاب، الاختبارات، أو مسائل الحساب البسيطة!'
      : 'I am Bobby Local Assistant (offline rule & search engine). Ask me about stories, books, games, quizzes, or simple math!',
  };
}
