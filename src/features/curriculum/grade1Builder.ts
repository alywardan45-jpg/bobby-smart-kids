/**
 * Compact authoring helpers for Grade 1 curriculum content (Phase 2).
 * Content files declare a LessonSpec per lesson; buildLesson expands it to
 * the full CurriculumLesson shape (child explanation-first body, complete
 * 16-field Teacher Guide, 6 exercises, 6-question quiz) used by Phase 1.
 * All text is original; unit/lesson titles follow the official Egyptian
 * curriculum structure documented in docs/EGYPTIAN_CURRICULUM_SOURCES.md.
 */
import type { CurriculumLesson, CurriculumQuiz, Question } from "./types";

/** [type, promptAr, promptEn, optionsAr, optionsEn, correctIndex, explanationAr, explanationEn, difficulty] */
export type QSpec = [
  string, string, string, string[], string[], number, string, string, string,
];

/** [headingAr, headingEn, bodyAr, bodyEn, exampleAr, exampleEn] */
export type SectionSpec = [string, string, string, string, string, string];

export interface LessonSpec {
  id: string;
  /** Grade key ('g1' default, 'kg1', 'kg2', ...). */
  grade?: string;
  term: 1 | 2;
  subject: "arabic" | "math" | "english";
  unitId: string;
  unitTitleAr: string;
  unitTitleEn: string;
  /** Sequential order within subject+term (drives cumulative grouping). */
  order: number;
  titleAr: string;
  titleEn: string;
  emoji: string;
  introAr: string;
  introEn: string;
  sections: SectionSpec[];
  summaryAr: string;
  summaryEn: string;
  keywordsAr: string[];
  objectivesAr: string[];
  outcomesAr: string[];
  skillsAr: string[];
  prerequisitesAr: string[];
  hookAr: string;
  teachingStepsAr: string[];
  solvedExamplesAr: string[];
  dailyLifeAr: string[];
  oralQuestionsAr: string[];
  classActivitiesAr: string[];
  commonMistakesAr: string[];
  remediationAr: string[];
  homeworkAr: string;
  extraExercisesAr: string[];
  modelAnswersAr: string[];
  exercises: QSpec[];
  quiz: QSpec[];
}

const buildQuestion = (lessonId: string, kind: "ex" | "q", q: QSpec, i: number): Question => ({
  id: `${lessonId}-${kind}${i + 1}`,
  type: q[0],
  promptAr: q[1],
  promptEn: q[2],
  optionsAr: q[3],
  optionsEn: q[4],
  correctIndex: q[5],
  explanationAr: q[6],
  explanationEn: q[7],
  difficulty: q[8],
});

export function buildLesson(spec: LessonSpec): CurriculumLesson {
  return {
    id: spec.id,
    grade: spec.grade ?? "g1",
    term: spec.term,
    subject: spec.subject,
    unitId: spec.unitId,
    unitTitleAr: spec.unitTitleAr,
    unitTitleEn: spec.unitTitleEn,
    order: spec.order,
    titleAr: spec.titleAr,
    titleEn: spec.titleEn,
    emoji: spec.emoji,
    objectiveAr: spec.objectivesAr[0] ?? "",
    child: {
      introAr: spec.introAr,
      introEn: spec.introEn,
      sections: spec.sections.map((s) => ({
        headingAr: s[0],
        headingEn: s[1],
        bodyAr: s[2],
        bodyEn: s[3],
        exampleAr: s[4],
        exampleEn: s[5],
      })),
      keywordsAr: spec.keywordsAr,
      summaryAr: spec.summaryAr,
      summaryEn: spec.summaryEn,
    },
    teacherGuide: {
      objectivesAr: spec.objectivesAr,
      outcomesAr: spec.outcomesAr,
      skillsAr: spec.skillsAr,
      prerequisitesAr: spec.prerequisitesAr,
      hookAr: spec.hookAr,
      teachingStepsAr: spec.teachingStepsAr,
      solvedExamplesAr: spec.solvedExamplesAr,
      dailyLifeAr: spec.dailyLifeAr,
      oralQuestionsAr: spec.oralQuestionsAr,
      classActivitiesAr: spec.classActivitiesAr,
      commonMistakesAr: spec.commonMistakesAr,
      remediationAr: spec.remediationAr,
      summaryAr: spec.summaryAr,
      homeworkAr: spec.homeworkAr,
      extraExercisesAr: spec.extraExercisesAr,
      modelAnswersAr: spec.modelAnswersAr,
    },
    exercises: spec.exercises.map((q, i) => buildQuestion(spec.id, "ex", q, i)),
    quiz: spec.quiz.map((q, i) => buildQuestion(spec.id, "q", q, i)),
    rewardPoints: 20,
    status: "published",
  };
}

const pickRoundRobin = (lessons: CurriculumLesson[], count: number, from: "quiz" | "exercises" | "both"): Question[] => {
  const pools = lessons.map((l) =>
    from === "both"
      ? [...((l.quiz as Question[] | undefined) ?? []), ...((l.exercises as Question[] | undefined) ?? [])]
      : [...((l[from] as Question[] | undefined) ?? [])],
  );
  const picked: Question[] = [];
  let round = 0;
  while (picked.length < count && pools.some((p) => p[round])) {
    for (const pool of pools) {
      if (picked.length >= count) break;
      if (pool[round]) picked.push(pool[round]);
    }
    round += 1;
  }
  return picked;
};

/**
 * Cumulative quiz (12 questions) after every 3 lessons of a subject+term.
 * Questions are drawn round-robin from the covered lessons' exercises so
 * every lesson is represented and the quiz differs from the lesson quizzes.
 * `groups` must be consecutive triples in lesson order.
 */
export function buildCumulativeQuizzes(
  subject: LessonSpec["subject"],
  term: 1 | 2,
  groups: CurriculumLesson[][],
  offset = 0,
  grade = "g1",
): CurriculumQuiz[] {
  return groups.map((group, gi) => {
    const i = gi + offset;
    const questions = pickRoundRobin(group, 12, "exercises").map((q, qi) => ({
      ...q,
      id: `eg-${grade}-t${term}-${subject.slice(0, 2)}-cum${i + 1}-q${qi + 1}`,
    }));
    return {
      id: `eg-${grade}-t${term}-${subject.slice(0, 2)}-cumulative-${i + 1}`,
      grade,
      term,
      subject,
      unitId: group[0]?.unitId as string,
      unitTitleAr: group[0]?.unitTitleAr as string,
      lessonIds: group.map((l) => l.id),
      afterLessonIds: [group[group.length - 1]?.id as string],
      titleAr: `اختبار تراكمي ${i + 1}`,
      titleEn: `Cumulative Quiz ${i + 1}`,
      questions,
      rewardPoints: 30,
    };
  });
}

/** Unit quiz (10 questions) drawn round-robin from the unit lessons' quizzes. */
export function buildUnitQuiz(
  unitId: string,
  unitTitleAr: string,
  unitTitleEn: string,
  term: 1 | 2,
  subject: LessonSpec["subject"],
  lessons: CurriculumLesson[],
  grade = "g1",
): CurriculumQuiz {
  const questions = pickRoundRobin(lessons, 10, "both").map((q, qi) => ({
    ...q,
    id: `${unitId}-unit-q${qi + 1}`,
  }));
  return {
    id: `${unitId}-unit-quiz`,
    grade,
    term,
    subject,
    unitId,
    unitTitleAr,
    lessonIds: lessons.map((l) => l.id),
    titleAr: `اختبار وحدة: ${unitTitleAr}`,
    titleEn: `Unit Quiz: ${unitTitleEn}`,
    questions,
    rewardPoints: 30,
  };
}
