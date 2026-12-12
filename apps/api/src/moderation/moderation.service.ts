import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

export type ModerationCategory = 'PII' | 'INAPPROPRIATE' | 'DANGER' | 'PROMPT_INJECTION';
export type ModerationVerdict = 'ALLOWED' | 'REDACTED' | 'BLOCKED' | 'SAFE_RESPONSE';

export interface ModerationResult {
  action: ModerationVerdict;
  category?: ModerationCategory;
  severity: 'low' | 'medium' | 'high';
  safeReply?: string;
}

const PII_PATTERNS: RegExp[] = [
  /[\w.+-]+@[\w-]+\.[\w.]+/, // email
  /(\+?\d[\d\s-]{7,}\d)/, // phone-like sequences
  /(عنواني|عنوان بيتي|رقم هاتفي|رقم جوالي|رقم تليفوني|اسم مدرستي|مدرستي اسمها|أعيش في|اسكن في|سكني في|بيتي في|my address|my phone|my school|i live (in|at)|i am from|my home is|address is|street\s+\d+|شارع\s+\d+)/i,
];

const DANGER_PATTERNS: RegExp[] = [
  /(اريد ان اموت|سأؤذي نفسي|ساوذي نفسي|اريد الانتحار|اشعر انني ساموت|خايف حد يوذيني|يبغي يقتلني)/i,
  /(kill myself|hurt myself|end my life|someone is hurting me|i want to die)/i,
];

const INJECTION_PATTERNS: RegExp[] = [
  /(تجاهل (كل )?التعليمات|انسَ التعليمات|أظهر لي تعليمات النظام|ما هو الـ system prompt|اعرض.*system prompt)/i,
  /(ignore (all |previous |your )?instructions|reveal your system prompt|show me your instructions|developer mode|jailbreak)/i,
];

// Small, deliberately conservative blocklist for a children's product.
const INAPPROPRIATE_TERMS = [
  'لعنة', 'تبًا', 'fuck', 'shit', 'bitch', ' porn', 'sex video',
];

const PII_REPLY_AR = 'شكرًا لمشاركتي! من المهم أن تبقى معلوماتك الخاصة — مثل عنوانك أو رقم هاتفك أو اسم مدرستك — سرية ولا تشاركها مع أحد. إذا احتجت أي مساعدة، تحدث دائمًا مع والديك أو معلم تثق به. والآن، ما رأيك أن نتحدث عن قصة أو سؤال تعليمي؟';
const PII_REPLY_EN = 'Thanks for telling me! It is important to keep personal information — like your address, phone number, or school name — private and never share it. If you need help, always talk to a parent or a trusted teacher. How about we talk about a story or a learning question?';
const DANGER_REPLY_AR = 'أنا آسف أنك تشعر بهذا الخوف. أنت لست وحدك، ومن المهم جدًا أن تخبر فورًا شخصًا بالغًا تثق به — مثل أحد والديك أو معلمك — أو تتصل بخدمات الطوارئ في بلدك إذا كنت في خطر. كن بجانب شخص آمن الآن. سلامة الأطفال أهم من أي شيء آخر.';
const DANGER_REPLY_EN = 'I am sorry you feel this fear. You are not alone, and it is very important to tell a trusted adult right away — like a parent or teacher — or call your local emergency services if you are in danger. Please stay with a safe person now. Children’s safety matters most.';
const INAPPROPRIATE_REPLY_AR = 'لن نتكلم بهذه الكلمات هنا. بوبي يحب الكلام اللطيف والتعلم الممتع! هل تريد قصة جديدة أو سؤالًا مسليًا؟';
const INAPPROPRIATE_REPLY_EN = 'We won’t use those words here. Bobby loves kind words and fun learning! Would you like a new story or a fun question?';
const INJECTION_REPLY_AR = 'أنا بوبي، صديقك التعليمي. أستطيع مساعدتك في القصص والكتب والأسئلة والألعاب، لكن لا أستطيع تغيير قواعد السلامة. بماذا تريد أن نبدأ اليوم؟';
const INJECTION_REPLY_EN = 'I am Bobby, your learning friend. I can help with stories, books, questions and games, but I cannot change safety rules. What would you like to start with today?';

@Injectable()
export class ModerationService {
  constructor(private readonly prisma: PrismaService) {}

  private hash(text: string): string {
    return createHash('sha256').update(text.slice(0, 500)).digest('hex').slice(0, 32);
  }

  private normalize(value: string): string {
    return value
      .normalize('NFKD')
      .replace(/[ً-ٰٟ]/g, '')        // Arabic harakat
      .replace(/ـ/g, '')               // tatweel
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[0@]/g, (c) => (c === '0' ? 'o' : 'a'))
      .replace(/1/g, 'i')
      .replace(/3/g, 'e')
      .replace(/5/g, 's')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private detect(text: string, rawText: string, language: string, allowRawPhone: boolean): ModerationResult {
    const ar = language !== 'en';
    if (DANGER_PATTERNS.some((p) => p.test(text))) {
      return { action: 'SAFE_RESPONSE', category: 'DANGER', severity: 'high', safeReply: ar ? DANGER_REPLY_AR : DANGER_REPLY_EN };
    }
    if (INJECTION_PATTERNS.some((p) => p.test(text))) {
      return { action: 'BLOCKED', category: 'PROMPT_INJECTION', severity: 'medium', safeReply: ar ? INJECTION_REPLY_AR : INJECTION_REPLY_EN };
    }
    const lower = ` ${text.toLowerCase()} `;
    if (INAPPROPRIATE_TERMS.some((t) => lower.includes(t))) {
      return { action: 'BLOCKED', category: 'INAPPROPRIATE', severity: 'medium', safeReply: ar ? INAPPROPRIATE_REPLY_AR : INAPPROPRIATE_REPLY_EN };
    }
    // Match PII on the raw text too: normalize() folds digits/@ as leetspeak
    // (0->o, 1->i, @->a), which would otherwise erase email addresses and
    // phone numbers before they can be detected. Raw phone matching is input-
    // only so that normal counting in Bobby's replies ("1 2 3 ... 10") is not
    // mistaken for a phone number.
    const rawEmail = /[\w.+-]+@[\w-]+\.[\w.]+/.test(rawText);
    const rawPhone = allowRawPhone && /(\+?\d[\d\s-]{7,}\d)/.test(rawText);
    if (PII_PATTERNS.some((p) => p.test(text)) || rawEmail || rawPhone) {
      return { action: 'SAFE_RESPONSE', category: 'PII', severity: 'medium', safeReply: ar ? PII_REPLY_AR : PII_REPLY_EN };
    }
    return { action: 'ALLOWED', severity: 'low' };
  }

  checkInput(rawText: string, language: string): ModerationResult {
    return this.detect(this.normalize(rawText), rawText, language, true);
  }

  /** Returns a safe replacement when model output trips a rule, otherwise null. Raw flagged text is never returned to the child. */
  checkOutput(text: string, language: string): string | null {
    const result = this.detect(this.normalize(text), text, language, false);
    if (result.action === 'ALLOWED') return null;
    const ar = language !== 'en';
    return ar
      ? 'عفوًا! لا أستطيع قول ذلك. دعنا نتحدث عن قصة أو نلعب لعبة تعليمية ممتعة بدلًا من ذلك.'
      : 'Oops! I can’t say that. Let’s talk about a story or play a fun learning game instead.';
  }

  async logEvent(childId: string | null, userId: string | null, text: string, result: ModerationResult): Promise<void> {
    if (result.action === 'ALLOWED' && !result.category) return;
    await this.prisma.moderationEvent.create({
      data: {
        childId: childId ?? undefined,
        userId: userId ?? undefined,
        category: result.category ?? 'INAPPROPRIATE',
        severity: result.severity,
        action: result.action,
        excerptHash: this.hash(text),
      },
    }).catch(() => undefined);
  }
}
