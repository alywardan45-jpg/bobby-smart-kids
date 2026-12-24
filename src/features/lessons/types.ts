// Educational lessons (الدروس التعليمية) — Arabic & Mathematics,
// kindergarten (تحضيري) through 6th primary, aligned to the Tunisian
// curriculum sequence. All lesson text is original content written for
// Bobby Smart Kids; only the topic order follows the curriculum.

export type LessonSubject = 'arabic' | 'math';

/** 'pre' = السنة التحضيرية (kindergarten), '1'..'6' = سنوات الابتدائي. */
export type LessonGrade = 'pre' | '1' | '2' | '3' | '4' | '5' | '6';

export interface LessonSection {
  headingAr: string;
  headingEn?: string;
  bodyAr: string;
  bodyEn?: string;
  /** Worked example, shown in a highlighted box. */
  exampleAr?: string;
  exampleEn?: string;
}

export interface LessonQuestion {
  id: string;
  promptAr: string;
  promptEn?: string;
  optionsAr: string[];
  optionsEn?: string[];
  /** Index into optionsAr / optionsEn. */
  correctIndex: number;
  explanationAr: string;
  explanationEn?: string;
}

export interface Lesson {
  id: string;
  subject: LessonSubject;
  grade: LessonGrade;
  titleAr: string;
  titleEn: string;
  emoji: string;
  /** One-line goal shown on the lesson card. */
  objectiveAr: string;
  objectiveEn: string;
  sections: LessonSection[];
  /** Show the full 28-letter Arabic alphabet tap-to-hear chart in the
   *  explanation step (preparatory letters lesson). */
  alphabetChart?: boolean;
  questions: LessonQuestion[];
  rewardPoints: number;
}

export const LESSON_GRADES: { id: LessonGrade; labelAr: string; labelEn: string; emoji: string }[] = [
  { id: 'pre', labelAr: 'السنة التحضيرية', labelEn: 'Kindergarten', emoji: '🧸' },
  { id: '1', labelAr: 'السنة الأولى', labelEn: 'Grade 1', emoji: '🌱' },
  { id: '2', labelAr: 'السنة الثانية', labelEn: 'Grade 2', emoji: '🌿' },
  { id: '3', labelAr: 'السنة الثالثة', labelEn: 'Grade 3', emoji: '🌳' },
  { id: '4', labelAr: 'السنة الرابعة', labelEn: 'Grade 4', emoji: '🚀' },
  { id: '5', labelAr: 'السنة الخامسة', labelEn: 'Grade 5', emoji: '🌟' },
  { id: '6', labelAr: 'السنة السادسة', labelEn: 'Grade 6', emoji: '🏆' },
];

export const LESSON_SUBJECTS: { id: LessonSubject; labelAr: string; labelEn: string; emoji: string }[] = [
  { id: 'arabic', labelAr: 'اللغة العربية', labelEn: 'Arabic', emoji: '✍️' },
  { id: 'math', labelAr: 'الرياضيات', labelEn: 'Mathematics', emoji: '🔢' },
];
