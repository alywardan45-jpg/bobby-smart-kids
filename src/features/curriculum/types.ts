// Curriculum platform (المناهج الدراسية) — Phase 1 types.
//
// Content data lives in curriculumIndex.ts / grade1Content.ts (authored
// separately) and is normalised defensively in curriculumLogic.ts, so these
// types are deliberately generous: almost everything is optional and several
// field spellings are accepted (grade as 1 or '1', quiz as an array or as
// { questions }, promptAr or questionAr, correctIndex or correctAnswer...).
// The UI only ever consumes the Normalized* shapes at the bottom.

/** 'nursery'/'pre' = الحضانة/التحضيري, '1'..'6' = سنوات الابتدائي. */
export type Grade = 'nursery' | 'pre' | '1' | '2' | '3' | '4' | '5' | '6' | (string & {});

/** School term within a grade: '1' | '2' (الفصل الأول / الثاني). */
export type Term = '1' | '2' | (string & {});

export type Subject =
  | 'arabic'
  | 'math'
  | 'english'
  | 'science'
  | 'social'
  | 'religion'
  | 'art'
  | (string & {});

export type CurriculumMode = 'child' | 'teacher' | 'parent' | 'admin';
export type LessonStatus = 'published' | 'draft' | 'planned';
export type AttemptKind =
  | 'lesson-quiz'
  | 'exercises'
  | 'cumulative'
  | 'unit'
  | 'placement'
  | 'nursery';

export interface CurriculumSection {
  headingAr?: string;
  headingEn?: string;
  titleAr?: string;
  titleEn?: string;
  bodyAr?: string;
  bodyEn?: string;
  textAr?: string;
  textEn?: string;
  exampleAr?: string;
  exampleEn?: string;
  emoji?: string;
  image?: string;
  [key: string]: unknown;
}

export interface Question {
  id?: string;
  promptAr?: string;
  promptEn?: string;
  questionAr?: string;
  questionEn?: string;
  prompt?: string;
  optionsAr?: string[];
  optionsEn?: string[];
  options?: string[];
  choicesAr?: string[];
  choices?: string[];
  /** Index into optionsAr/options. */
  correctIndex?: number;
  /** Alternative answer key: the correct option text itself. */
  correctAnswer?: string;
  answerAr?: string;
  explanationAr?: string;
  explanationEn?: string;
  explanation?: string;
  /** Skill/topic tag used for strengths & weaknesses. */
  skill?: string;
  topicAr?: string;
  topic?: string;
  emoji?: string;
  [key: string]: unknown;
}

/** Child-facing lesson body (explanation first). */
export interface LessonChildContent {
  introAr?: string;
  introEn?: string;
  bobbyIntroAr?: string;
  bobbyIntroEn?: string;
  sections?: CurriculumSection[];
  keywordsAr?: string[];
  keywords?: string[];
  summaryAr?: string;
  summaryEn?: string;
  [key: string]: unknown;
}

/** Teacher-only guide. Never rendered in child mode. */
export interface TeacherGuide {
  objectivesAr?: string[];
  objectives?: string[];
  stepsAr?: string[];
  steps?: string[];
  activitiesAr?: string[];
  activities?: string[];
  commonMistakesAr?: string[];
  commonMistakes?: string[];
  differentiationAr?: string;
  differentiation?: string;
  assessmentAr?: string;
  assessment?: string;
  notesAr?: string;
  notes?: string;
  /** Model answers, free-form (per-question answers also derive from quiz). */
  modelAnswersAr?: string[];
  modelAnswers?: string[];
  // Richer guide fields used by grade1Content.ts (rendered generically).
  hookAr?: string;
  prerequisitesAr?: string[];
  outcomesAr?: string[];
  skillsAr?: string[];
  teachingStepsAr?: string[];
  oralQuestionsAr?: string[];
  solvedExamplesAr?: string[];
  classActivitiesAr?: string[];
  extraExercisesAr?: string[];
  homeworkAr?: string;
  remediationAr?: string | string[];
  dailyLifeAr?: string | string[];
  summaryAr?: string;
  [key: string]: unknown;
}

export interface CurriculumQuiz {
  id?: string;
  titleAr?: string;
  titleEn?: string;
  grade?: Grade | number;
  subject?: Subject;
  term?: Term | number;
  unit?: string;
  unitId?: string;
  unitTitleAr?: string;
  /** Lessons this quiz covers / unlocks after (cumulative & unit quizzes). */
  lessonIds?: string[];
  afterLessonIds?: string[];
  coversLessonIds?: string[];
  questions?: Question[];
  rewardPoints?: number;
  [key: string]: unknown;
}

export interface CurriculumLesson {
  id: string;
  grade?: Grade | number;
  subject?: Subject;
  term?: Term | number;
  unit?: string;
  unitId?: string;
  unitTitleAr?: string;
  unitTitleEn?: string;
  order?: number;
  titleAr?: string;
  titleEn?: string;
  title?: string;
  emoji?: string;
  objectiveAr?: string;
  objectiveEn?: string;
  objectivesAr?: string[];
  child?: LessonChildContent;
  /** Flat alternative to child.sections. */
  sections?: CurriculumSection[];
  introAr?: string;
  introEn?: string;
  teacherGuide?: TeacherGuide | string;
  exercises?: Question[];
  practice?: Question[];
  quiz?: Question[] | CurriculumQuiz;
  questions?: Question[];
  rewardPoints?: number;
  status?: LessonStatus | string;
  published?: boolean;
  draft?: boolean;
  [key: string]: unknown;
}

/** One row of the curriculum index (the full map, content or not). */
export interface IndexEntry {
  id?: string;
  lessonId?: string;
  grade?: Grade | number;
  subject?: Subject;
  term?: Term | number;
  unit?: string;
  unitId?: string;
  unitTitleAr?: string;
  unitTitleEn?: string;
  order?: number;
  titleAr?: string;
  titleEn?: string;
  title?: string;
  emoji?: string;
  status?: LessonStatus | string;
  hasContent?: boolean;
  published?: boolean;
  [key: string]: unknown;
}

// --- Normalised shapes the UI consumes --------------------------------------

export interface NormalizedQuestion {
  id: string;
  promptAr: string;
  promptEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationAr: string;
  explanationEn: string;
  skill: string;
}

export interface NormalizedSection {
  headingAr: string;
  headingEn: string;
  bodyAr: string;
  bodyEn: string;
  exampleAr: string;
  exampleEn: string;
}

export interface NormalizedLesson {
  id: string;
  grade: string;
  subject: string;
  term: string;
  unit: string;
  unitTitleAr: string;
  unitTitleEn: string;
  order: number;
  titleAr: string;
  titleEn: string;
  emoji: string;
  objectiveAr: string;
  objectiveEn: string;
  introAr: string;
  introEn: string;
  sections: NormalizedSection[];
  keywordsAr: string[];
  summaryAr: string;
  teacherGuide: TeacherGuide | null;
  exercises: NormalizedQuestion[];
  quiz: NormalizedQuestion[];
  rewardPoints: number;
  status: LessonStatus;
  raw: CurriculumLesson;
}

export interface NormalizedIndexEntry {
  id: string;
  lessonId: string;
  grade: string;
  subject: string;
  term: string;
  unit: string;
  unitTitleAr: string;
  unitTitleEn: string;
  order: number;
  titleAr: string;
  titleEn: string;
  emoji: string;
  status: LessonStatus;
  hasContent: boolean;
}

export interface NormalizedQuiz {
  id: string;
  titleAr: string;
  titleEn: string;
  grade: string;
  subject: string;
  term: string;
  unit: string;
  lessonIds: string[];
  questions: NormalizedQuestion[];
  rewardPoints: number;
}

// --- Progress / attempts -----------------------------------------------------

export interface AttemptRecord {
  id: string;
  childId: string;
  kind: AttemptKind;
  /** Lesson id, quiz id, placement subject key or nursery topic id. */
  refId: string;
  titleAr: string;
  grade: string;
  subject: string;
  term: string;
  unit: string;
  score: number; // 0-100
  correctCount: number;
  totalQuestions: number;
  pointsAwarded: number;
  /** Per-skill correct/total for strengths & weaknesses. */
  skills?: Record<string, { correct: number; total: number }>;
  completedAt: number; // epoch ms
  date: string; // YYYY-MM-DD (local)
}

export interface CompletedLesson {
  lessonId: string;
  bestScore: number;
  pointsAwarded: number;
  completedAt: number;
  date: string;
}

export interface PlacementResult {
  subject: string;
  score: number;
  level: 'start' | 'middle' | 'advanced';
  recommendationAr: string;
  recommendationEn: string;
  startLessonId?: string;
  completedAt: number;
}

export interface CurriculumState {
  attempts: AttemptRecord[];
  completedLessons: Record<string, CompletedLesson>;
  placements: Record<string, PlacementResult>;
  /** Nursery topic ids the child has explored (points awarded once each). */
  nurseryDone: Record<string, { pointsAwarded: number; completedAt: number }>;
}

export interface ClassChild {
  id: string;
  name: string;
  grade: string;
  addedAt: number;
}

export const GRADE_LABELS: Record<string, { labelAr: string; labelEn: string; emoji: string }> = {
  nursery: { labelAr: 'الحضانة', labelEn: 'Nursery', emoji: '🧸' },
  kg1: { labelAr: 'رياض أطفال ١ (KG1)', labelEn: 'KG1', emoji: '🧸' },
  kg2: { labelAr: 'رياض أطفال ٢ (KG2)', labelEn: 'KG2', emoji: '🎨' },
  pre: { labelAr: 'السنة التحضيرية', labelEn: 'Kindergarten', emoji: '🎨' },
  '1': { labelAr: 'السنة الأولى', labelEn: 'Grade 1', emoji: '🌱' },
  '2': { labelAr: 'السنة الثانية', labelEn: 'Grade 2', emoji: '🌿' },
  '3': { labelAr: 'السنة الثالثة', labelEn: 'Grade 3', emoji: '🌳' },
  '4': { labelAr: 'السنة الرابعة', labelEn: 'Grade 4', emoji: '🚀' },
  '5': { labelAr: 'السنة الخامسة', labelEn: 'Grade 5', emoji: '🌟' },
  '6': { labelAr: 'السنة السادسة', labelEn: 'Grade 6', emoji: '🏆' },
};

export const SUBJECT_LABELS: Record<string, { labelAr: string; labelEn: string; emoji: string }> = {
  arabic: { labelAr: 'اللغة العربية', labelEn: 'Arabic', emoji: '✍️' },
  math: { labelAr: 'الرياضيات', labelEn: 'Mathematics', emoji: '🔢' },
  english: { labelAr: 'اللغة الإنجليزية', labelEn: 'English', emoji: '🇬🇧' },
  science: { labelAr: 'العلوم', labelEn: 'Science', emoji: '🔬' },
  social: { labelAr: 'الدراسات الاجتماعية', labelEn: 'Social Studies', emoji: '🌍' },
  religion: { labelAr: 'التربية الدينية', labelEn: 'Religion', emoji: '🕌' },
  art: { labelAr: 'التربية الفنية', labelEn: 'Art', emoji: '🎨' },
  nursery: { labelAr: 'أنشطة الحضانة', labelEn: 'Nursery activities', emoji: '🧸' },
};

export const TERM_LABELS: Record<string, { labelAr: string; labelEn: string }> = {
  '1': { labelAr: 'الفصل الأول', labelEn: 'Term 1' },
  '2': { labelAr: 'الفصل الثاني', labelEn: 'Term 2' },
  '3': { labelAr: 'الفصل الثالث', labelEn: 'Term 3' },
};

export const gradeLabel = (grade: string, ar: boolean): string =>
  GRADE_LABELS[grade] ? (ar ? GRADE_LABELS[grade].labelAr : GRADE_LABELS[grade].labelEn) : grade;
export const subjectLabel = (subject: string, ar: boolean): string =>
  SUBJECT_LABELS[subject]
    ? (ar ? SUBJECT_LABELS[subject].labelAr : SUBJECT_LABELS[subject].labelEn)
    : subject;
export const termLabel = (term: string, ar: boolean): string =>
  TERM_LABELS[term] ? (ar ? TERM_LABELS[term].labelAr : TERM_LABELS[term].labelEn) : term;
