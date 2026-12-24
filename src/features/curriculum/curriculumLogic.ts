// Curriculum platform logic: defensive normalisation of the content data
// files, grading, points-once, cumulative unlocks, completeness, placement,
// strengths/weaknesses, weekly summary, mode separation, and per-child
// localStorage persistence (same pattern as lessons/adventures; the points
// themselves go through the rewards engine in the view).
import type {
  AttemptKind,
  AttemptRecord,
  ClassChild,
  CurriculumLesson,
  CurriculumMode,
  CurriculumQuiz,
  CurriculumState,
  IndexEntry,
  LessonStatus,
  NormalizedIndexEntry,
  NormalizedLesson,
  NormalizedQuestion,
  NormalizedQuiz,
  PlacementResult,
  Question,
  TeacherGuide,
} from './types';

// --- Normalisation -----------------------------------------------------------

const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v));
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(str).filter(Boolean) : typeof v === 'string' && v ? [v] : [];

export function normalizeGrade(v: unknown): string {
  const s = str(v).trim().toLowerCase();
  if (!s) return '1';
  if (s === 'kg1' || s === 'kg2') return s; // Egyptian KG1/KG2 stay distinct
  if (['nursery', 'kg', 'حضانة'].includes(s)) return 'nursery';
  if (['pre', 'prep', 'kindergarten', 'تحضيري', '0'].includes(s)) return 'pre';
  const n = s.match(/\d+/);
  return n ? String(parseInt(n[0], 10)) : s;
}

export function normalizeTerm(v: unknown): string {
  const s = str(v).trim().toLowerCase();
  if (!s) return '1';
  if (s.includes('2') || s.includes('ثاني') || s === 'second') return '2';
  if (s.includes('3') || s.includes('ثالث') || s === 'third') return '3';
  return '1';
}

const SUBJECT_SYNONYMS: Record<string, string> = {
  maths: 'math',
  mathematics: 'math',
  رياضيات: 'math',
  عربي: 'arabic',
  'لغة عربية': 'arabic',
  english_language: 'english',
  sciences: 'science',
  علوم: 'science',
};

export function normalizeSubject(v: unknown): string {
  const s = str(v).trim().toLowerCase();
  return SUBJECT_SYNONYMS[s] ?? (s || 'arabic');
}

export function normalizeStatus(raw: {
  status?: unknown;
  published?: unknown;
  draft?: unknown;
  hasContent?: unknown;
}): LessonStatus {
  const s = str(raw.status).toLowerCase();
  if (s === 'draft' || raw.draft === true) return 'draft';
  // Index vocabulary: complete = full content, index-only/needs-verification = planned.
  if (s === 'complete') return 'published';
  if (
    s === 'planned' || s === 'coming-soon' || s === 'soon' ||
    s === 'index-only' || s === 'needs-verification' || raw.hasContent === false
  ) return 'planned';
  if (raw.published === false) return 'draft';
  return 'published';
}

export function normalizeQuestion(raw: Question, fallbackId: string): NormalizedQuestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const optionsAr = strArr(raw.optionsAr ?? raw.options ?? raw.choicesAr ?? raw.choices);
  const optionsEnRaw = strArr(raw.optionsEn);
  const optionsEn = optionsEnRaw.length === optionsAr.length ? optionsEnRaw : optionsAr;
  const promptAr = str(raw.promptAr ?? raw.questionAr ?? raw.prompt ?? raw.questionEn);
  if (!promptAr || optionsAr.length < 2) return null;
  let correctIndex = typeof raw.correctIndex === 'number' ? raw.correctIndex : -1;
  if (correctIndex < 0) {
    const answer = str(raw.correctAnswer ?? raw.answerAr);
    correctIndex = optionsAr.findIndex((o) => o.trim() === answer.trim());
  }
  if (correctIndex < 0 || correctIndex >= optionsAr.length) correctIndex = 0;
  return {
    id: str(raw.id) || fallbackId,
    promptAr,
    promptEn: str(raw.promptEn ?? raw.questionEn) || promptAr,
    optionsAr,
    optionsEn,
    correctIndex,
    explanationAr: str(raw.explanationAr ?? raw.explanation),
    explanationEn: str(raw.explanationEn ?? raw.explanation) || str(raw.explanationAr),
    skill: str(raw.skill ?? raw.topicAr ?? raw.topic),
  };
}

const normalizeQuestions = (raw: unknown, prefix: string): NormalizedQuestion[] =>
  (Array.isArray(raw) ? raw : [])
    .map((q, i) => normalizeQuestion(q as Question, `${prefix}-q${i + 1}`))
    .filter((q): q is NormalizedQuestion => q !== null);

const quizQuestionsOf = (quiz: CurriculumLesson['quiz'], prefix: string): NormalizedQuestion[] => {
  if (Array.isArray(quiz)) return normalizeQuestions(quiz, prefix);
  if (quiz && typeof quiz === 'object') return normalizeQuestions(quiz.questions, prefix);
  return [];
};

export function normalizeLesson(raw: CurriculumLesson, index = 0): NormalizedLesson | null {
  if (!raw || typeof raw !== 'object' || !str(raw.id)) return null;
  const child = raw.child && typeof raw.child === 'object' ? raw.child : {};
  const sectionsRaw = child.sections ?? raw.sections ?? [];
  const teacherGuide: TeacherGuide | null =
    raw.teacherGuide && typeof raw.teacherGuide === 'object'
      ? raw.teacherGuide
      : typeof raw.teacherGuide === 'string' && raw.teacherGuide
        ? { notesAr: raw.teacherGuide }
        : null;
  const titleAr = str(raw.titleAr ?? raw.title) || 'درس';
  return {
    id: str(raw.id),
    grade: normalizeGrade(raw.grade),
    subject: normalizeSubject(raw.subject),
    term: normalizeTerm(raw.term),
    unit: str(raw.unitId ?? raw.unit) || 'unit-1',
    unitTitleAr: str(raw.unitTitleAr ?? raw.unit) || 'الوحدة الأولى',
    unitTitleEn: str(raw.unitTitleEn ?? raw.unitTitleAr ?? raw.unit) || 'Unit 1',
    order: typeof raw.order === 'number' ? raw.order : index + 1,
    titleAr,
    titleEn: str(raw.titleEn) || titleAr,
    emoji: str(raw.emoji) || '📘',
    objectiveAr: str(raw.objectiveAr) || strArr(raw.objectivesAr)[0] || '',
    objectiveEn: str(raw.objectiveEn) || str(raw.objectiveAr),
    introAr: str(child.introAr ?? child.bobbyIntroAr ?? raw.introAr),
    introEn: str(child.introEn ?? child.bobbyIntroEn ?? raw.introEn) || str(child.introAr ?? raw.introAr),
    sections: (Array.isArray(sectionsRaw) ? sectionsRaw : []).map((s) => ({
      headingAr: str(s.headingAr ?? s.titleAr),
      headingEn: str(s.headingEn ?? s.titleEn) || str(s.headingAr ?? s.titleAr),
      bodyAr: str(s.bodyAr ?? s.textAr),
      bodyEn: str(s.bodyEn ?? s.textEn) || str(s.bodyAr ?? s.textAr),
      exampleAr: str(s.exampleAr),
      exampleEn: str(s.exampleEn) || str(s.exampleAr),
    })),
    keywordsAr: strArr(child.keywordsAr ?? child.keywords),
    summaryAr: str(child.summaryAr),
    teacherGuide,
    exercises: normalizeQuestions(raw.exercises ?? raw.practice, `${raw.id}-ex`),
    quiz: quizQuestionsOf(raw.quiz, `${raw.id}-quiz`).length
      ? quizQuestionsOf(raw.quiz, `${raw.id}-quiz`)
      : normalizeQuestions(raw.questions, `${raw.id}-quiz`),
    rewardPoints: typeof raw.rewardPoints === 'number' && raw.rewardPoints > 0 ? raw.rewardPoints : 20,
    status: normalizeStatus(raw),
    raw,
  };
}

export const normalizeLessons = (raw: unknown): NormalizedLesson[] =>
  (Array.isArray(raw) ? raw : [])
    .map((l, i) => normalizeLesson(l as CurriculumLesson, i))
    .filter((l): l is NormalizedLesson => l !== null)
    .sort((a, b) => a.order - b.order);

export function normalizeIndexEntry(raw: IndexEntry, index = 0): NormalizedIndexEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const lessonId = str(raw.lessonId ?? raw.id);
  const titleAr = str(raw.titleAr ?? raw.title);
  if (!lessonId && !titleAr) return null;
  return {
    id: lessonId || `index-${index}`,
    lessonId,
    grade: normalizeGrade(raw.grade),
    subject: normalizeSubject(raw.subject),
    term: normalizeTerm(raw.term),
    unit: str(raw.unitId ?? raw.unit) || 'unit-1',
    unitTitleAr: str(raw.unitTitleAr ?? raw.unit) || 'الوحدة الأولى',
    unitTitleEn: str(raw.unitTitleEn ?? raw.unitTitleAr ?? raw.unit) || 'Unit 1',
    order: typeof raw.order === 'number' ? raw.order : index + 1,
    titleAr: titleAr || lessonId,
    titleEn: str(raw.titleEn) || titleAr || lessonId,
    emoji: str(raw.emoji) || '📘',
    status: normalizeStatus(raw),
    hasContent: raw.hasContent === true || str(raw.status).toLowerCase() === 'complete',
  };
}

/**
 * Accepts both index shapes: a flat list of lesson entries, and the nested
 * Egyptian index (grade/term/subject → units[] → lessons[]) actually shipped
 * in curriculumIndex.ts, which is flattened here.
 */
export function normalizeIndex(raw: unknown): NormalizedIndexEntry[] {
  const out: NormalizedIndexEntry[] = [];
  let order = 0;
  for (const entry of Array.isArray(raw) ? raw : []) {
    const e = entry as IndexEntry & { units?: unknown };
    if (e && Array.isArray(e.units)) {
      for (const unitRaw of e.units) {
        const unit = unitRaw as {
          id?: string; titleAr?: string; titleEn?: string; lessons?: unknown;
        };
        for (const lessonRaw of Array.isArray(unit.lessons) ? unit.lessons : []) {
          const lesson = lessonRaw as IndexEntry;
          const normalized = normalizeIndexEntry(
            {
              ...lesson,
              grade: e.grade,
              subject: e.subject,
              term: e.term,
              unit: unit.id,
              unitTitleAr: unit.titleAr,
              unitTitleEn: unit.titleEn,
              order: order + 1,
            },
            order,
          );
          order += 1;
          if (normalized) out.push(normalized);
        }
      }
    } else {
      const normalized = normalizeIndexEntry(e, order);
      order += 1;
      if (normalized) out.push(normalized);
    }
  }
  return out;
}

export function normalizeQuiz(raw: CurriculumQuiz, index = 0): NormalizedQuiz | null {
  if (!raw || typeof raw !== 'object') return null;
  const questions = normalizeQuestions(raw.questions, `${str(raw.id) || `quiz-${index}`}-q`);
  if (questions.length === 0) return null;
  return {
    id: str(raw.id) || `quiz-${index + 1}`,
    titleAr: str(raw.titleAr) || 'اختبار',
    titleEn: str(raw.titleEn) || str(raw.titleAr) || 'Quiz',
    grade: normalizeGrade(raw.grade),
    subject: normalizeSubject(raw.subject),
    term: normalizeTerm(raw.term),
    unit: str(raw.unitId ?? raw.unit),
    lessonIds: strArr(raw.lessonIds ?? raw.afterLessonIds ?? raw.coversLessonIds),
    questions,
    rewardPoints: typeof raw.rewardPoints === 'number' && raw.rewardPoints > 0 ? raw.rewardPoints : 30,
  };
}

export const normalizeQuizzes = (raw: unknown): NormalizedQuiz[] =>
  (Array.isArray(raw) ? raw : [])
    .map((q, i) => normalizeQuiz(q as CurriculumQuiz, i))
    .filter((q): q is NormalizedQuiz => q !== null);

// --- Grading & points-once ---------------------------------------------------

export interface GradeResult {
  correctCount: number;
  totalQuestions: number;
  score: number; // 0-100
  skills: Record<string, { correct: number; total: number }>;
}

export function gradeAttempt(
  questions: NormalizedQuestion[],
  answers: Record<string, number>,
): GradeResult {
  const skills: GradeResult['skills'] = {};
  let correctCount = 0;
  for (const q of questions) {
    const ok = answers[q.id] === q.correctIndex;
    if (ok) correctCount += 1;
    if (q.skill) {
      const row = (skills[q.skill] ??= { correct: 0, total: 0 });
      row.total += 1;
      if (ok) row.correct += 1;
    }
  }
  const totalQuestions = questions.length;
  return {
    correctCount,
    totalQuestions,
    score: totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0,
    skills,
  };
}

/**
 * Points are awarded once per (kind, refId): a repeat attempt — or a first
 * attempt that already earned points — earns 0. A 0-score first attempt
 * earns 0 but does not block a later earning attempt (same rule as quizzes).
 */
export function pointsOnce(
  priorAttempts: AttemptRecord[],
  kind: AttemptKind,
  refId: string,
  score: number,
  rewardPoints: number,
): number {
  if (score <= 0 || rewardPoints <= 0) return 0;
  const alreadyEarned = priorAttempts.some(
    (a) => a.kind === kind && a.refId === refId && a.pointsAwarded > 0,
  );
  return alreadyEarned ? 0 : Math.round((score / 100) * rewardPoints);
}

export const localDateKey = (ts: number): string => {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export interface RecordAttemptInput {
  childId: string;
  kind: AttemptKind;
  refId: string;
  titleAr: string;
  grade: string;
  subject: string;
  term: string;
  unit: string;
  questions: NormalizedQuestion[];
  answers: Record<string, number>;
  rewardPoints: number;
  now?: number;
}

/** Pure: grade + append attempt + mark lesson complete, applying points-once. */
export function recordAttempt(
  state: CurriculumState,
  input: RecordAttemptInput,
): { state: CurriculumState; attempt: AttemptRecord; points: number } {
  const now = input.now ?? Date.now();
  const graded = gradeAttempt(input.questions, input.answers);
  const points = pointsOnce(state.attempts, input.kind, input.refId, graded.score, input.rewardPoints);
  const attempt: AttemptRecord = {
    id: `curr_${now}_${Math.random().toString(36).slice(2, 7)}`,
    childId: input.childId,
    kind: input.kind,
    refId: input.refId,
    titleAr: input.titleAr,
    grade: input.grade,
    subject: input.subject,
    term: input.term,
    unit: input.unit,
    score: graded.score,
    correctCount: graded.correctCount,
    totalQuestions: graded.totalQuestions,
    pointsAwarded: points,
    skills: graded.skills,
    completedAt: now,
    date: localDateKey(now),
  };
  const completedLessons = { ...state.completedLessons };
  if (input.kind === 'lesson-quiz') {
    const prev = completedLessons[input.refId];
    completedLessons[input.refId] = {
      lessonId: input.refId,
      bestScore: Math.max(prev?.bestScore ?? 0, graded.score),
      pointsAwarded: (prev?.pointsAwarded ?? 0) + points,
      completedAt: now,
      date: attempt.date,
    };
  }
  return {
    state: { ...state, attempts: [...state.attempts, attempt], completedLessons },
    attempt,
    points,
  };
}

// --- Cumulative / unit unlocks ------------------------------------------------

/** A cumulative quiz unlocks once `threshold` of its lessons are completed. */
export function isCumulativeUnlocked(
  lessonIds: string[],
  completedLessonIds: Iterable<string>,
  threshold = 3,
): boolean {
  const done = new Set(completedLessonIds);
  const covered = lessonIds.filter((id) => done.has(id)).length;
  return covered >= Math.min(threshold, lessonIds.length) && covered > 0;
}

/** Groups of 3 consecutive lessons (per grade/subject/term) for cumulative quizzes. */
export function cumulativeGroups(lessons: NormalizedLesson[], size = 3): NormalizedLesson[][] {
  const groups: NormalizedLesson[][] = [];
  for (let i = 0; i + size <= lessons.length; i += size) groups.push(lessons.slice(i, i + size));
  return groups;
}

/** Synthesise a quiz from lessons' own quiz questions when no data quiz exists. */
export function synthesizeQuiz(
  id: string,
  titleAr: string,
  titleEn: string,
  lessons: NormalizedLesson[],
  maxQuestions = 8,
): NormalizedQuiz | null {
  const pool = lessons.flatMap((l) => l.quiz.length ? l.quiz : l.exercises);
  if (pool.length === 0 || lessons.length === 0) return null;
  // Round-robin across lessons so every covered lesson is represented.
  const picked: NormalizedQuestion[] = [];
  const perLesson = lessons.map((l) => [...(l.quiz.length ? l.quiz : l.exercises)]);
  let round = 0;
  while (picked.length < Math.min(maxQuestions, pool.length)) {
    let progressed = false;
    for (const qs of perLesson) {
      if (qs[round] && picked.length < maxQuestions) {
        picked.push({ ...qs[round], id: `${id}-${qs[round].id}` });
        progressed = true;
      }
    }
    if (!progressed) break;
    round += 1;
  }
  const first = lessons[0];
  return {
    id,
    titleAr,
    titleEn,
    grade: first.grade,
    subject: first.subject,
    term: first.term,
    unit: first.unit,
    lessonIds: lessons.map((l) => l.id),
    questions: picked,
    rewardPoints: 30,
  };
}

// --- Completion & completeness -------------------------------------------------

export const completionPercent = (completed: number, total: number): number =>
  total <= 0 ? 0 : Math.round((Math.min(completed, total) / total) * 100);

export interface CompletenessRow {
  grade: string;
  subject: string;
  term: string;
  /** Lessons promised by the index (or by content when no index exists). */
  total: number;
  /** Lessons that actually have content. */
  withContent: number;
  published: number;
  percent: number;
}

/**
 * Content completeness per grade/subject/term: index entries vs. lessons
 * that really exist. Without an index, content itself is the denominator.
 */
export function completeness(
  index: NormalizedIndexEntry[],
  lessons: NormalizedLesson[],
): { rows: CompletenessRow[]; overallPercent: number } {
  const lessonById = new Map(lessons.map((l) => [l.id, l]));
  const buckets = new Map<string, CompletenessRow>();
  const bucket = (grade: string, subject: string, term: string): CompletenessRow => {
    const key = `${grade}|${subject}|${term}`;
    let row = buckets.get(key);
    if (!row) {
      row = { grade, subject, term, total: 0, withContent: 0, published: 0, percent: 0 };
      buckets.set(key, row);
    }
    return row;
  };
  if (index.length > 0) {
    for (const entry of index) {
      const row = bucket(entry.grade, entry.subject, entry.term);
      row.total += 1;
      const lesson = lessonById.get(entry.lessonId);
      // Real content wins; only trust the index's own claim when no content
      // file has landed at all.
      if (lesson || (entry.hasContent && lessons.length === 0)) row.withContent += 1;
      if (lesson && lesson.status === 'published') row.published += 1;
    }
    // Content not present in the index still counts.
    const indexed = new Set(index.map((e) => e.lessonId));
    for (const lesson of lessons) {
      if (indexed.has(lesson.id)) continue;
      const row = bucket(lesson.grade, lesson.subject, lesson.term);
      row.total += 1;
      row.withContent += 1;
      if (lesson.status === 'published') row.published += 1;
    }
  } else {
    for (const lesson of lessons) {
      const row = bucket(lesson.grade, lesson.subject, lesson.term);
      row.total += 1;
      row.withContent += 1;
      if (lesson.status === 'published') row.published += 1;
    }
  }
  const rows = [...buckets.values()]
    .map((r) => ({ ...r, percent: completionPercent(r.withContent, r.total) }))
    .sort((a, b) => a.grade.localeCompare(b.grade) || a.subject.localeCompare(b.subject) || a.term.localeCompare(b.term));
  const total = rows.reduce((s, r) => s + r.total, 0);
  const withContent = rows.reduce((s, r) => s + r.withContent, 0);
  return { rows, overallPercent: completionPercent(withContent, total) };
}

// --- Placement -----------------------------------------------------------------

export function placementRecommendation(
  subject: string,
  score: number,
  lessons: NormalizedLesson[],
): PlacementResult {
  const subjectLessons = lessons.filter((l) => l.subject === subject);
  const level: PlacementResult['level'] = score >= 80 ? 'advanced' : score >= 50 ? 'middle' : 'start';
  const startLesson =
    level === 'start'
      ? subjectLessons[0]
      : level === 'middle'
        ? subjectLessons[Math.min(2, Math.max(0, subjectLessons.length - 1))]
        : subjectLessons[Math.min(5, Math.max(0, subjectLessons.length - 1))];
  const whereAr = startLesson ? `ابدأ من درس «${startLesson.titleAr}»` : 'ابدأ من أول درس';
  const whereEn = startLesson ? `Start from "${startLesson.titleEn}"` : 'Start from the first lesson';
  return {
    subject,
    score,
    level,
    recommendationAr:
      level === 'advanced'
        ? `ممتاز! أساسك قوي — ${whereAr} وتحدَّ نفسك بالاختبارات التراكمية.`
        : level === 'middle'
          ? `بداية طيبة! ${whereAr} وراجع الدروس الأولى عند الحاجة.`
          : `أهلاً بك! ${whereAr} وخذ وقتك مع شرح بوبي خطوة بخطوة.`,
    recommendationEn:
      level === 'advanced'
        ? `Excellent! Strong basics — ${whereEn} and challenge yourself with cumulative quizzes.`
        : level === 'middle'
          ? `Good start! ${whereEn} and revisit the first lessons when needed.`
          : `Welcome! ${whereEn} and take your time with Bobby's explanation.`,
    startLessonId: startLesson?.id,
    completedAt: Date.now(),
  };
}

/** 6–8 placement questions: first quiz question of each early grade-1 lesson. */
export function placementQuestions(
  subject: string,
  lessons: NormalizedLesson[],
  fallback: NormalizedQuestion[],
): NormalizedQuestion[] {
  const fromLessons = lessons
    .filter((l) => l.subject === subject && (l.grade === '1' || l.grade === 'pre'))
    .map((l) => (l.quiz[0] ?? l.exercises[0]) as NormalizedQuestion | undefined)
    .filter((q): q is NormalizedQuestion => Boolean(q))
    .slice(0, 8);
  if (fromLessons.length >= 6) return fromLessons;
  const seen = new Set(fromLessons.map((q) => q.promptAr));
  return [...fromLessons, ...fallback.filter((q) => !seen.has(q.promptAr))].slice(0, 8);
}

// --- Strengths / weaknesses & weekly summary -----------------------------------

export interface SkillStat {
  key: string;
  correct: number;
  total: number;
  percent: number;
}

export function strengthsWeaknesses(attempts: AttemptRecord[]): {
  strengths: SkillStat[];
  weaknesses: SkillStat[];
  bySubject: SkillStat[];
} {
  const skills = new Map<string, { correct: number; total: number }>();
  const subjects = new Map<string, { correct: number; total: number }>();
  for (const a of attempts) {
    const s = subjects.get(a.subject) ?? { correct: 0, total: 0 };
    s.correct += a.correctCount;
    s.total += a.totalQuestions;
    subjects.set(a.subject, s);
    for (const [key, v] of Object.entries(a.skills ?? {})) {
      const row = skills.get(key) ?? { correct: 0, total: 0 };
      row.correct += v.correct;
      row.total += v.total;
      skills.set(key, row);
    }
  }
  const toStats = (m: Map<string, { correct: number; total: number }>): SkillStat[] =>
    [...m.entries()]
      .filter(([, v]) => v.total > 0)
      .map(([key, v]) => ({ key, ...v, percent: Math.round((v.correct / v.total) * 100) }))
      .sort((a, b) => b.percent - a.percent);
  const skillStats = toStats(skills);
  return {
    strengths: skillStats.filter((s) => s.percent >= 70),
    weaknesses: skillStats.filter((s) => s.percent < 50).sort((a, b) => a.percent - b.percent),
    bySubject: toStats(subjects),
  };
}

export interface WeeklySummary {
  attempts: number;
  lessonsCompleted: number;
  averageScore: number | null;
  pointsEarned: number;
  activeDays: number;
}

export function weeklySummary(attempts: AttemptRecord[], now = Date.now()): WeeklySummary {
  const since = now - 7 * 24 * 60 * 60 * 1000;
  const recent = attempts.filter((a) => a.completedAt >= since);
  return {
    attempts: recent.length,
    lessonsCompleted: recent.filter((a) => a.kind === 'lesson-quiz').length,
    averageScore: recent.length
      ? Math.round(recent.reduce((s, a) => s + a.score, 0) / recent.length)
      : null,
    pointsEarned: recent.reduce((s, a) => s + a.pointsAwarded, 0),
    activeDays: new Set(recent.map((a) => a.date)).size,
  };
}

// --- Mode separation -------------------------------------------------------------

/** Model answers: teacher/admin always; child/parent only after submission. */
export function canSeeModelAnswers(mode: CurriculumMode, submitted: boolean): boolean {
  if (mode === 'teacher' || mode === 'admin') return true;
  return submitted;
}

export function canSeeTeacherGuide(mode: CurriculumMode): boolean {
  return mode === 'teacher' || mode === 'admin';
}

/** Draft lessons are hidden from child (and parent) mode. */
export function isVisibleInMode(
  lesson: NormalizedLesson,
  mode: CurriculumMode,
  draftOverrides: Record<string, LessonStatus> = {},
): boolean {
  const status = draftOverrides[lesson.id] ?? lesson.status;
  if (mode === 'teacher' || mode === 'admin') return true;
  return status === 'published';
}

export const effectiveStatus = (
  lesson: NormalizedLesson,
  draftOverrides: Record<string, LessonStatus> = {},
): LessonStatus => draftOverrides[lesson.id] ?? lesson.status;

// --- CSV export ------------------------------------------------------------------

const csvCell = (v: string | number): string => `"${String(v).replace(/"/g, '""')}"`;

export function attemptsToCsv(rows: { childName: string; attempt: AttemptRecord }[]): string {
  const header = ['child', 'date', 'kind', 'title', 'grade', 'subject', 'term', 'unit', 'score', 'correct', 'total', 'points'];
  const lines = rows.map(({ childName, attempt: a }) =>
    [childName, a.date, a.kind, a.titleAr, a.grade, a.subject, a.term, a.unit, a.score, a.correctCount, a.totalQuestions, a.pointsAwarded]
      .map(csvCell)
      .join(','),
  );
  return [header.join(','), ...lines].join('\n');
}

// --- Storage (localStorage, per child) --------------------------------------------

export const emptyCurriculumState = (): CurriculumState => ({
  attempts: [],
  completedLessons: {},
  placements: {},
  nurseryDone: {},
});

const stateKey = (childId: string) => `bobby.curriculum.${childId}`;
const CLASS_KEY = 'bobby.curriculum.classList';
const DRAFT_KEY = 'bobby.curriculum.draftOverrides';
const TEACHER_PIN_KEY = 'bobby.curriculum.teacherPinHash';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: state stays in memory for this session */
  }
}

export function loadCurriculumState(childId: string | undefined): CurriculumState {
  if (!childId) return emptyCurriculumState();
  const parsed = readJson<Partial<CurriculumState>>(stateKey(childId), {});
  return {
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    completedLessons: parsed.completedLessons ?? {},
    placements: parsed.placements ?? {},
    nurseryDone: parsed.nurseryDone ?? {},
  };
}

export function saveCurriculumState(childId: string, state: CurriculumState): CurriculumState {
  writeJson(stateKey(childId), state);
  return state;
}

export const loadClassList = (): ClassChild[] => {
  const list = readJson<ClassChild[]>(CLASS_KEY, []);
  return Array.isArray(list) ? list : [];
};
export const saveClassList = (list: ClassChild[]): ClassChild[] => {
  writeJson(CLASS_KEY, list);
  return list;
};

export const loadDraftOverrides = (): Record<string, LessonStatus> =>
  readJson<Record<string, LessonStatus>>(DRAFT_KEY, {});
export const saveDraftOverrides = (
  overrides: Record<string, LessonStatus>,
): Record<string, LessonStatus> => {
  writeJson(DRAFT_KEY, overrides);
  return overrides;
};

/** Teacher PIN hash (PBKDF2 via security/pin), set by the teacher first time. */
export const loadTeacherPinHash = (): string => {
  try {
    return localStorage.getItem(TEACHER_PIN_KEY) ?? '';
  } catch {
    return '';
  }
};
export const saveTeacherPinHash = (hash: string): void => {
  try {
    localStorage.setItem(TEACHER_PIN_KEY, hash);
  } catch {
    /* private mode */
  }
};
