/**
 * Compact authoring helpers for KG1/KG2 Egyptian kindergarten content.
 * Framework: four themes (من أكون؟ / العالم من حولي / كيف يعمل العالم؟ /
 * التواصل); Arabic = تواصل, Math = كراس الرياضيات inside اكتشف,
 * English = Connect (Education 2.0) unit titles — see
 * docs/EGYPTIAN_CURRICULUM_SOURCES.md for sources and verification notes.
 * A KgLessonSpec declares picture-word items; buildKgLesson expands it to
 * the full lesson shape (Bobby explanation-first, play-based Teacher Guide,
 * 6 playful exercises, 6-question pictured quiz). All text is original.
 */
import type { CurriculumLesson } from "./types";
import { buildLesson, type LessonSpec, type QSpec } from "./grade1Builder";

/** [emoji, Arabic word, English word] — picture card, tap-to-hear keyword. */
export type KgItem = [string, string, string];

export interface KgLessonSpec {
  id: string;
  grade: "kg1" | "kg2";
  term: 1 | 2;
  subject: "arabic" | "math" | "english";
  unitId: string;
  unitTitleAr: string;
  unitTitleEn: string;
  order: number;
  titleAr: string;
  titleEn: string;
  emoji: string;
  /** Short Bobby greeting (1-2 simple sentences). */
  introAr: string;
  introEn: string;
  /** Main concept in one simple sentence. */
  focusAr: string;
  focusEn: string;
  /** 4-6 picture-word items taught in this lesson. */
  items: KgItem[];
  /** Play activity (child section + teacher guide). */
  playAr: string;
  playEn: string;
  /** Optional chant/song line; defaults to repeating the items. */
  chantAr?: string;
  chantEn?: string;
}

const rot = <T,>(arr: T[], by: number): T[] =>
  arr.map((_, i) => arr[(i + by) % arr.length]);

/** Build a 3-option question with the correct answer rotated by `seed`. */
function q(
  type: string,
  promptAr: string,
  promptEn: string,
  correct: [string, string],
  wrong: [string, string][],
  seed: number,
  whyAr: string,
  whyEn: string,
): QSpec {
  const opts = rot([correct, wrong[0], wrong[1]], seed % 3);
  return [
    type,
    promptAr,
    promptEn,
    opts.map((o) => o[0]),
    opts.map((o) => o[1]),
    opts.indexOf(correct),
    whyAr,
    whyEn,
    "easy",
  ];
}

const label = (it: KgItem): [string, string] => [`${it[0]} ${it[1]}`, `${it[0]} ${it[2]}`];
const pic = (it: KgItem): [string, string] => [it[0], it[0]];

function questions(spec: KgLessonSpec, kind: "ex" | "quiz"): QSpec[] {
  const items = spec.items;
  const n = items.length;
  const at = (i: number) => items[((i % n) + n) % n];
  const base = spec.order * 2 + (kind === "quiz" ? 1 : 0);
  const a = at(base);
  const b = at(base + 1);
  const c = at(base + 2);
  const d = at(base + 3);
  const firstAr = (w: string) => w.replace(/[ً-ٰٟ]/g, "").charAt(0);
  const firstEn = (w: string) => w.charAt(0).toUpperCase();

  const soundQ =
    spec.subject === "english"
      ? q(
          "sound",
          `بأي صوت تبدأ كلمة ${b[2]}؟`,
          `What sound does "${b[2]}" start with?`,
          [firstEn(b[2]), firstEn(b[2])],
          [
            [firstEn(c[2]) === firstEn(b[2]) ? "Z" : firstEn(c[2]), firstEn(c[2]) === firstEn(b[2]) ? "Z" : firstEn(c[2])],
            [firstEn(d[2]) === firstEn(b[2]) || firstEn(d[2]) === firstEn(c[2]) ? "Q" : firstEn(d[2]), firstEn(d[2]) === firstEn(b[2]) || firstEn(d[2]) === firstEn(c[2]) ? "Q" : firstEn(d[2])],
          ],
          base + 1,
          `كلمة ${b[2]} تبدأ بصوت ${firstEn(b[2])} 🎵`,
          `"${b[2]}" starts with the ${firstEn(b[2])} sound 🎵`,
        )
      : spec.subject === "arabic"
        ? q(
            "sound",
            `بأي صوت تبدأ كلمة «${b[1]}»؟`,
            `What sound does "${b[1]}" start with?`,
            [firstAr(b[1]), firstAr(b[1])],
            [
              [firstAr(c[1]) === firstAr(b[1]) ? "ز" : firstAr(c[1]), firstAr(c[1]) === firstAr(b[1]) ? "ز" : firstAr(c[1])],
              [firstAr(d[1]) === firstAr(b[1]) || firstAr(d[1]) === firstAr(c[1]) ? "ق" : firstAr(d[1]), firstAr(d[1]) === firstAr(b[1]) || firstAr(d[1]) === firstAr(c[1]) ? "ق" : firstAr(d[1])],
            ],
            base + 1,
            `كلمة «${b[1]}» تبدأ بصوت «${firstAr(b[1])}» 🎵`,
            `"${b[1]}" starts with the "${firstAr(b[1])}" sound 🎵`,
          )
        : q(
            "count",
            `عدّ مع بوبي: ${b[0]} ${b[0]} ${b[0]} كم العدد؟`,
            `Count with Bobby: ${b[0]} ${b[0]} ${b[0]} How many?`,
            ["3", "3"],
            [
              ["2", "2"],
              ["5", "5"],
            ],
            base + 1,
            "واحد، اثنان، ثلاثة! العدد 3 🎉",
            "One, two, three! The number is 3 🎉",
          );

  const countN = (base % 4) + 2; // 2..5
  return [
    q(
      "point",
      `أين ${a[1]}؟ ${a[0]}`,
      `Where is the ${a[2]}? ${a[0]}`,
      label(a),
      [label(b), label(c)],
      base,
      `أحسنت! هذا ${a[0]} ${a[1]}`,
      `Well done! This is the ${a[0]} ${a[2]}`,
    ),
    soundQ,
    q(
      "match",
      `اختر صورة «${c[1]}»`,
      `Choose the picture of "${c[2]}"`,
      pic(c),
      [pic(a), pic(d)],
      base + 2,
      `صح! ${c[0]} هي صورة ${c[1]}`,
      `Correct! ${c[0]} is the ${c[2]}`,
    ),
    q(
      "odd-one",
      `أي صورة مختلفة؟ ${a[0]} ${a[0]} ${d[0]} ${a[0]}`,
      `Which picture is different? ${a[0]} ${a[0]} ${d[0]} ${a[0]}`,
      label(d),
      [label(a), label(b)],
      base + 3,
      `برافو! ${d[0]} ${d[1]} مختلف عن الباقي`,
      `Bravo! The ${d[0]} ${d[2]} is different`,
    ),
    q(
      "count",
      `كم عدد ${b[0]}؟ ${Array.from({ length: countN }, () => b[0]).join(" ")}`,
      `How many ${b[0]}? ${Array.from({ length: countN }, () => b[0]).join(" ")}`,
      [String(countN), String(countN)],
      [
        [String(countN + 1), String(countN + 1)],
        [String(Math.max(1, countN - 1)), String(Math.max(1, countN - 1))],
      ],
      base + 4,
      `عددناها معًا: العدد ${countN} 🌟`,
      `We counted together: ${countN} 🌟`,
    ),
    q(
      "listen",
      `اسمع واختر: ${d[1]} 🔊`,
      `Listen and choose: ${d[2]} 🔊`,
      label(d),
      [label(c), label(a)],
      base + 5,
      `ممتاز! سمعت واخترت ${d[0]} ${d[1]}`,
      `Excellent! You heard and chose the ${d[0]} ${d[2]}`,
    ),
  ];
}

export function buildKgLesson(spec: KgLessonSpec): CurriculumLesson {
  const wordsAr = spec.items.map((i) => `${i[0]} ${i[1]}`).join("، ");
  const wordsEn = spec.items.map((i) => `${i[0]} ${i[2]}`).join(", ");
  const chantAr = spec.chantAr ?? `ردّد مع بوبي: ${spec.items.map((i) => i[1]).join("، ")}! 🎵`;
  const chantEn = spec.chantEn ?? `Repeat with Bobby: ${spec.items.map((i) => i[2]).join(", ")}! 🎵`;
  const lesson: LessonSpec = {
    id: spec.id,
    grade: spec.grade,
    term: spec.term,
    subject: spec.subject,
    unitId: spec.unitId,
    unitTitleAr: spec.unitTitleAr,
    unitTitleEn: spec.unitTitleEn,
    order: spec.order,
    titleAr: spec.titleAr,
    titleEn: spec.titleEn,
    emoji: spec.emoji,
    introAr: spec.introAr,
    introEn: spec.introEn,
    sections: [
      [
        "👀 هيا نتعرف",
        "👀 Let's meet",
        `${spec.focusAr} انظر واسمع: ${wordsAr}. دوس على الكلمات تحت عشان تسمع نطقها 🔊`,
        `${spec.focusEn} Look and listen: ${wordsEn}. Tap the words below to hear them 🔊`,
        `بوبي يقول: ${spec.items[0][0]} ${spec.items[0][1]}! قلها أنت كمان 🦉`,
        `Bobby says: ${spec.items[0][0]} ${spec.items[0][2]}! Say it too 🦉`,
      ],
      [
        "🎲 العب مع بوبي",
        "🎲 Play with Bobby",
        spec.playAr,
        spec.playEn,
        `مثال: بوبي يشاور على ${spec.items[1][0]} ويقول «${spec.items[1][1]}». دورك تشاور وتقول!`,
        `Example: Bobby points at ${spec.items[1][0]} and says "${spec.items[1][2]}". Your turn to point and say!`,
      ],
      [
        "🎵 غنّي وردّد",
        "🎵 Sing and repeat",
        chantAr,
        chantEn,
        `صفّق مع كل كلمة: ${spec.items.map((i) => `👏 ${i[1]}`).join(" ")}`,
        `Clap with every word: ${spec.items.map((i) => `👏 ${i[2]}`).join(" ")}`,
      ],
    ],
    summaryAr: `اليوم تعلمنا: ${wordsAr}. برافو يا بطل! 🌟`,
    summaryEn: `Today we learned: ${wordsEn}. Bravo, champion! 🌟`,
    keywordsAr:
      spec.subject === "english"
        ? spec.items.map((i) => i[2])
        : spec.items.map((i) => i[1]),
    objectivesAr: [
      `يتعرف الطفل على: ${spec.items.map((i) => i[1]).join("، ")} بالصورة والصوت`,
      spec.focusAr,
      "يشارك في نشاط لعب جماعي ويردد الكلمات مع بوبي",
    ],
    outcomesAr: [
      "يشير الطفل إلى الصورة الصحيحة عند سماع الكلمة",
      "ينطق الكلمات الجديدة نطقًا واضحًا تقريبيًا",
      "يعدّ الأشياء حتى 5 في أنشطة الدرس المصورة",
    ],
    skillsAr: ["الاستماع والانتباه", "التمييز البصري", "النطق والترديد", "العدّ والملاحظة", "المشاركة الاجتماعية"],
    prerequisitesAr: ["لا متطلبات سابقة؛ يبدأ من خبرة الطفل اليومية وصوره المألوفة"],
    hookAr: `ابدأ بسؤال مشوّق: «مين شاف ${spec.items[0][0]} قبل كده؟» واترك الأطفال يخمنوا قبل عرض الصور.`,
    teachingStepsAr: [
      `التهيئة (5 دقائق): اعرض ${spec.items[0][0]} واسأل الأطفال عما يرونه، واربطه بخبرتهم اليومية.`,
      `العرض (10 دقائق): قدّم الكلمات واحدة واحدة بالصورة والصوت: ${wordsAr}، والأطفال يرددون ويشيرون.`,
      `اللعب (10 دقائق): ${spec.playAr}`,
      "التطبيق (5 دقائق): افتح تدريبات الدرس على المنصة ودع الأطفال يختارون الصور بأنفسهم.",
      `الختام (5 دقائق): ${chantAr} ثم اسأل كل طفل عن كلمته المفضلة اليوم.`,
    ],
    solvedExamplesAr: [
      `مثال محلول: بوبي يسأل «أين ${spec.items[0][1]}؟» فيشير الطفل إلى ${spec.items[0][0]} ويردد «${spec.items[0][1]}».`,
      `مثال عدّ: نعدّ ${spec.items[1][0]} ${spec.items[1][0]} ${spec.items[1][0]} معًا: واحد، اثنان، ثلاثة.`,
    ],
    dailyLifeAr: [
      `ابحثوا في الفصل أو البيت عن شيء يشبه ${spec.items[0][0]} ${spec.items[0][1]} وسمّوه معًا.`,
      "اربط كلمات الدرس بمواقف اليوم: وقت الأكل، اللعب في الحديقة، أو طريق العودة للبيت.",
    ],
    oralQuestionsAr: [
      `ما هذا؟ (مع الإشارة إلى ${spec.items[2][0]})`,
      `أين ${spec.items[3][1]}؟`,
      "ما كلمتك المفضلة اليوم؟ لماذا؟",
    ],
    classActivitiesAr: [
      spec.playAr,
      "لعبة الصورة المخفية: اخفِ بطاقة واحدة واسأل الأطفال ما الذي اختفى.",
      "تلوين ورسم: يرسم كل طفل صورته المفضلة من كلمات الدرس ويسميها لزملائه.",
    ],
    commonMistakesAr: [
      "الخلط بين الكلمات المتشابهة في الصوت أو الصورة؛ عالجه بالمقارنة جنبًا إلى جنب والترديد البطيء.",
      "العدّ بتخطي عنصر أو عدّ العنصر مرتين؛ درّب الطفل على لمس كل صورة أثناء العدّ.",
      "الخجل من النطق أمام المجموعة؛ ابدأ بالترديد الجماعي ثم الثنائي ثم الفردي.",
    ],
    remediationAr: [
      "قلّل الكلمات إلى كلمتين فقط في الجلسة الواحدة مع تكرار اللعب بهما بأشكال مختلفة.",
      "استخدم مجسمات حقيقية أو صورًا كبيرة، ودع الطفل يمسكها ويسميها قبل الانتقال للشاشة.",
      "أعد الدرس في ركن هادئ بمجموعة صغيرة، وكافئ كل محاولة نطق بالتشجيع الفوري.",
    ],
    homeworkAr: `في البيت: ابحث مع أسرتك عن ${spec.items[0][0]} أو صورة تشبهه، وقل اسمه «${spec.items[0][1]}» ثلاث مرات، وارسَمه في كراستك.`,
    extraExercisesAr: [
      "بطاقات مطابقة: صِل كل صورة بالصورة التي تشبهها.",
      `لعبة الذاكرة: اعرض ${wordsAr} ثم اخفِ واحدة وخمنها.`,
      "فرز وتصنيف: اجمع الصور المتشابهة في مجموعات وعدّ كل مجموعة.",
    ],
    modelAnswersAr: [
      `كلمات الدرس: ${wordsAr}`,
      "إجابات التدريبات والاختبار تظهر للمعلم بعد تسليم الطفل، مع تفسير لكل سؤال.",
    ],
    exercises: questions(spec, "ex"),
    quiz: questions(spec, "quiz"),
  };
  return buildLesson(lesson);
}
