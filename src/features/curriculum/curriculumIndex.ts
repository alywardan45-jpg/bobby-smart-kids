/**
 * Egyptian curriculum index — Phase 1 (research only).
 * Edition anchor: 2025/2026 developed Arabic/English (KG–G6) and G1 math;
 * other math entries 2024/2025–2025/2026 where noted in docs/EGYPTIAN_CURRICULUM_SOURCES.md.
 * IMPORTANT: lesson titles are only listed where a student-book-based index was
 * retrieved. Placeholder lessons titled «يحتاج تحقق من الكتاب الرسمي» are NOT
 * official titles and must be replaced after checking the official book at
 * studentbooks.moe.gov.eg before building content for them.
 * `complete` = full content exists. Grade 1 (both terms, all subjects) is complete in Phase 2;
 * its index lessons are our merged lessons aligned to the official units/chapters.
 * TODO: when ./types.ts lands, replace the local types below with:
 *   import type { IndexEntry } from "./types";
 */
export type CurriculumGrade = "kg1" | "kg2" | "g1" | "g2" | "g3" | "g4" | "g5" | "g6";
export type CurriculumSubject = "arabic" | "math" | "english";
export type LessonStatus = "complete" | "index-only" | "needs-verification";
export interface IndexLesson { id: string; titleAr: string; titleEn: string; status: LessonStatus }
export interface IndexUnit { id: string; titleAr: string; titleEn: string; lessons: IndexLesson[] }
export interface IndexSource { name: string; url: string; year: string; verified: boolean }
export interface IndexEntry {
  grade: CurriculumGrade; term: 1 | 2; subject: CurriculumSubject;
  units: IndexUnit[]; source: IndexSource;
}

export const CURRICULUM_INDEX: IndexEntry[] = [
  {
    "grade": "kg1",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-kg1-t1-ar-u1",
        "titleAr": "المحور الأول: من أكون؟",
        "titleEn": "Theme 1: Who Am I?",
        "lessons": [
          {
            "id": "eg-kg1-t1-ar-l1",
            "titleAr": "أنا مميز: حرف الألف",
            "titleEn": "I Am Special: Letter Alif",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l2",
            "titleAr": "حرف الميم",
            "titleEn": "Letter Meem",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l3",
            "titleAr": "مشاعري وأصدقائي",
            "titleEn": "My Feelings and Friends",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l4",
            "titleAr": "أسرتي: حرف الباء",
            "titleEn": "My Family: Letter Baa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l5",
            "titleAr": "حرف الفاء",
            "titleEn": "Letter Faa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l6",
            "titleAr": "أفراد أسرتي",
            "titleEn": "My Family Members",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-ar-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg1-t1-ar-l7",
            "titleAr": "عالمي الصغير: حرف النون",
            "titleEn": "My Small World: Letter Noon",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l8",
            "titleAr": "حرف اللام",
            "titleEn": "Letter Laam",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l9",
            "titleAr": "حرف الحاء",
            "titleEn": "Letter Haa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l10",
            "titleAr": "عالمي الكبير: حرف الراء",
            "titleEn": "My Big World: Letter Raa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l11",
            "titleAr": "حرف التاء",
            "titleEn": "Letter Taa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ar-l12",
            "titleAr": "حرف السين",
            "titleEn": "Letter Seen",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "تواصل — رياض الأطفال (تعليم 2.0) + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg1",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-kg1-t2-ar-u1",
        "titleAr": "المحور الثالث: كيف يعمل العالم؟",
        "titleEn": "Theme 3: How the World Works",
        "lessons": [
          {
            "id": "eg-kg1-t2-ar-l1",
            "titleAr": "الطبيعة: حرف الجيم",
            "titleEn": "Nature: Letter Jeem",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l2",
            "titleAr": "حرف الزاي",
            "titleEn": "Letter Zay",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l3",
            "titleAr": "حرف الدال",
            "titleEn": "Letter Daal",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l4",
            "titleAr": "حرف القاف",
            "titleEn": "Letter Qaaf",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l5",
            "titleAr": "حرف الطاء",
            "titleEn": "Letter Ṭaa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l6",
            "titleAr": "حرف الشين",
            "titleEn": "Letter Sheen",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-ar-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg1-t2-ar-l7",
            "titleAr": "أعبر: حرف الذال",
            "titleEn": "I Express Myself: Letter Thaal",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l8",
            "titleAr": "حرف العين",
            "titleEn": "Letter Ain",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l9",
            "titleAr": "حرف الخاء",
            "titleEn": "Letter Khaa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l10",
            "titleAr": "حرفا الصاد والضاد",
            "titleEn": "Letters Saad and Daad",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l11",
            "titleAr": "حرفا الكاف والثاء",
            "titleEn": "Letters Kaaf and Thaa",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ar-l12",
            "titleAr": "حروف ي هـ غ ظ و",
            "titleEn": "Letters Yaa, Haa, Ghain, Zaa and Waaw",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "تواصل — رياض الأطفال (تعليم 2.0) + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg1",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-kg1-t1-ma-u1",
        "titleAr": "المحور الأول: من أكون؟",
        "titleEn": "Theme 1: Who Am I?",
        "lessons": [
          {
            "id": "eg-kg1-t1-ma-l1",
            "titleAr": "الأعداد 1 و2",
            "titleEn": "Numbers 1 and 2",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l2",
            "titleAr": "العدد 3",
            "titleEn": "Number 3",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l3",
            "titleAr": "دائرة ومثلث",
            "titleEn": "Circle and Triangle",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l4",
            "titleAr": "العدد 4 والمربع",
            "titleEn": "Number 4 and the Square",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l5",
            "titleAr": "العدد 5",
            "titleEn": "Number 5",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l6",
            "titleAr": "الألوان",
            "titleEn": "Colors",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-ma-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg1-t1-ma-l7",
            "titleAr": "أكبر وأصغر",
            "titleEn": "Bigger and Smaller",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l8",
            "titleAr": "أطول وأقصر",
            "titleEn": "Longer and Shorter",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l9",
            "titleAr": "فرز حسب اللون",
            "titleEn": "Sorting by Color",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l10",
            "titleAr": "فرز حسب الشكل",
            "titleEn": "Sorting by Shape",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l11",
            "titleAr": "أنماط جميلة",
            "titleEn": "Beautiful Patterns",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-ma-l12",
            "titleAr": "أعدّ من 1 إلى 5 مراجعة",
            "titleEn": "Counting 1 to 5 Review",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "اكتشف — كراس الرياضيات رياض الأطفال (تعليم 2.0)",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg1",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-kg1-t2-ma-u1",
        "titleAr": "المحور الثالث: كيف يعمل العالم؟",
        "titleEn": "Theme 3: How the World Works",
        "lessons": [
          {
            "id": "eg-kg1-t2-ma-l1",
            "titleAr": "العدد 6",
            "titleEn": "Number 6",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l2",
            "titleAr": "العدد 7",
            "titleEn": "Number 7",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l3",
            "titleAr": "العدد 8",
            "titleEn": "Number 8",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l4",
            "titleAr": "العدد 9",
            "titleEn": "Number 9",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l5",
            "titleAr": "العدد 10",
            "titleEn": "Number 10",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l6",
            "titleAr": "الصفر",
            "titleEn": "Zero",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-ma-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg1-t2-ma-l7",
            "titleAr": "قبل وبعد",
            "titleEn": "Before and After",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l8",
            "titleAr": "أكثر وأقل",
            "titleEn": "More and Less",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l9",
            "titleAr": "جمع بالصور حتى 5",
            "titleEn": "Adding with Pictures up to 5",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l10",
            "titleAr": "طرح بالصور",
            "titleEn": "Subtracting with Pictures",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l11",
            "titleAr": "الميزان: ثقيل وخفيف",
            "titleEn": "The Scale: Heavy and Light",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-ma-l12",
            "titleAr": "أيام الأسبوع",
            "titleEn": "Days of the Week",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "اكتشف — كراس الرياضيات رياض الأطفال (تعليم 2.0)",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg1",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-kg1-t1-en-u1",
        "titleAr": "هذا أنا!",
        "titleEn": "It's me!",
        "lessons": [
          {
            "id": "eg-kg1-t1-en-l1",
            "titleAr": "مرحبًا! أنا اسمي...",
            "titleEn": "Hello! My name is...",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l2",
            "titleAr": "مشاعري",
            "titleEn": "My feelings",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l3",
            "titleAr": "الألوان",
            "titleEn": "Colors",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-en-u2",
        "titleAr": "جسمي",
        "titleEn": "My body",
        "lessons": [
          {
            "id": "eg-kg1-t1-en-l4",
            "titleAr": "وجهي",
            "titleEn": "My face",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l5",
            "titleAr": "جسمي",
            "titleEn": "My body",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l6",
            "titleAr": "حواسي",
            "titleEn": "My senses",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-en-u3",
        "titleAr": "فصلي",
        "titleEn": "My class",
        "lessons": [
          {
            "id": "eg-kg1-t1-en-l7",
            "titleAr": "أدوات المدرسة",
            "titleEn": "School things",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l8",
            "titleAr": "في فصلي",
            "titleEn": "In my class",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l9",
            "titleAr": "الأرقام 1-5",
            "titleEn": "Numbers 1-5",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-en-u4",
        "titleAr": "عائلتي",
        "titleEn": "My family",
        "lessons": [
          {
            "id": "eg-kg1-t1-en-l10",
            "titleAr": "عائلتي",
            "titleEn": "My family",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l11",
            "titleAr": "طعام نزهة العائلة",
            "titleEn": "Family picnic food",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t1-en-l12",
            "titleAr": "أحب عائلتي (مراجعة)",
            "titleEn": "I love my family",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "Connect KG (تعليم 2.0) — عناوين الوحدات موثقة؛ كتب الإنجليزية المطوّرة 2025/2026 تحتاج تحققًا من عناوينها",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg1",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-kg1-t2-en-u1",
        "titleAr": "طعامي",
        "titleEn": "My food",
        "lessons": [
          {
            "id": "eg-kg1-t2-en-l1",
            "titleAr": "طعام لذيذ",
            "titleEn": "Yummy food",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l2",
            "titleAr": "الفواكه",
            "titleEn": "Fruits",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l3",
            "titleAr": "الخضروات",
            "titleEn": "Vegetables",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-en-u2",
        "titleAr": "هيا نزور حديقة الحيوان",
        "titleEn": "Let's visit the zoo",
        "lessons": [
          {
            "id": "eg-kg1-t2-en-l4",
            "titleAr": "حيوانات حديقة الحيوان",
            "titleEn": "Zoo animals",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l5",
            "titleAr": "حيوانات المزرعة",
            "titleEn": "Farm animals",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l6",
            "titleAr": "أصوات الحيوانات",
            "titleEn": "Animal sounds",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-en-u3",
        "titleAr": "هيا نتسوق",
        "titleEn": "Let's go shopping",
        "lessons": [
          {
            "id": "eg-kg1-t2-en-l7",
            "titleAr": "في المتجر",
            "titleEn": "At the shop",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l8",
            "titleAr": "الملابس",
            "titleEn": "Clothes",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l9",
            "titleAr": "الأرقام 6-10",
            "titleEn": "Numbers 6-10",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-en-u4",
        "titleAr": "ألعابي",
        "titleEn": "My toys",
        "lessons": [
          {
            "id": "eg-kg1-t2-en-l10",
            "titleAr": "ألعابي",
            "titleEn": "My toys",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l11",
            "titleAr": "العب معي",
            "titleEn": "Play with me",
            "status": "complete"
          },
          {
            "id": "eg-kg1-t2-en-l12",
            "titleAr": "لعبتي المفضلة (مراجعة)",
            "titleEn": "My favorite toy",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "Connect KG (تعليم 2.0) — عناوين الوحدات موثقة؛ كتب الإنجليزية المطوّرة 2025/2026 تحتاج تحققًا من عناوينها",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg2",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-kg2-t1-ar-u1",
        "titleAr": "المحور الأول: من أكون؟",
        "titleEn": "Theme 1: Who Am I?",
        "lessons": [
          {
            "id": "eg-kg2-t1-ar-l1",
            "titleAr": "أنا مميز: حرفا أ وم بالحركات",
            "titleEn": "I Am Special: أ and م with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l2",
            "titleAr": "كلمات شائعة: أنا وهو وهي وفي",
            "titleEn": "Common Words: أنا, هو, هي and في",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l3",
            "titleAr": "حروف اسمي وأصدقائي",
            "titleEn": "The Letters of My Name and My Friends",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l4",
            "titleAr": "أسرتي: حرفا ب وف بالحركات",
            "titleEn": "My Family: ب and ف with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l5",
            "titleAr": "المد بالألف",
            "titleEn": "Long Vowel: المد بالألف",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l6",
            "titleAr": "كلمات شائعة: أبي وأمي وأخي وأختي",
            "titleEn": "Common Words: My Dad, Mum, Brother and Sister",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-ar-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg2-t1-ar-l7",
            "titleAr": "عالمي الصغير: حروف ن ول وح بالحركات",
            "titleEn": "My Little World: ن, ل and ح with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l8",
            "titleAr": "المد بالواو",
            "titleEn": "Long Vowel: المد بالواو",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l9",
            "titleAr": "تحليل كلمة من ثلاثة حروف",
            "titleEn": "Breaking a Three-Letter Word Apart",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l10",
            "titleAr": "عالمي الكبير: حروف ر وت وس بالحركات",
            "titleEn": "My Big World: ر, ت and س with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l11",
            "titleAr": "المد بالياء",
            "titleEn": "Long Vowel: المد بالياء",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ar-l12",
            "titleAr": "جملة قصيرة: أنا أحب",
            "titleEn": "A Short Sentence: أنا أحب",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "تواصل — رياض الأطفال (تعليم 2.0) + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg2",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-kg2-t2-ar-u1",
        "titleAr": "المحور الثالث: كيف يعمل العالم؟",
        "titleEn": "Theme 3: How the World Works",
        "lessons": [
          {
            "id": "eg-kg2-t2-ar-l1",
            "titleAr": "الطبيعة: حروف ج وز ود بالحركات",
            "titleEn": "Nature: ج, ز and د with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l2",
            "titleAr": "حروف ق وط وش بالحركات",
            "titleEn": "Letters ق, ط and ش with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l3",
            "titleAr": "التاء المربوطة والتاء المفتوحة",
            "titleEn": "Tied Ta and Open Ta: ة and ت",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l4",
            "titleAr": "حروف ذ وع وخ بالحركات",
            "titleEn": "Letters ذ, ع and خ with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l5",
            "titleAr": "حروف ص وض وك وث بالحركات",
            "titleEn": "Letters ص, ض, ك and ث with Short Vowels",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l6",
            "titleAr": "حروف ي وهـ وغ وظ وو بالحركات",
            "titleEn": "Letters ي, هـ, غ, ظ and و with Short Vowels",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-ar-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg2-t2-ar-l7",
            "titleAr": "أعبر: مشاعري في جملة",
            "titleEn": "I Express: My Feelings in a Sentence",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l8",
            "titleAr": "التنوين ببساطة",
            "titleEn": "Tanween Made Simple",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l9",
            "titleAr": "كلمات شائعة: هذا وهذه وهنا وهناك",
            "titleEn": "Common Words: هذا, هذه, هنا and هناك",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l10",
            "titleAr": "التفاعل: أقرأ كلمات",
            "titleEn": "Interaction: I Read Words",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l11",
            "titleAr": "أقرأ جملة قصيرة",
            "titleEn": "I Read a Short Sentence",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ar-l12",
            "titleAr": "قصتي الصغيرة مع بوبي",
            "titleEn": "My Little Story with Bobby",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "تواصل — رياض الأطفال (تعليم 2.0) + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg2",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-kg2-t1-ma-u1",
        "titleAr": "المحور الأول: من أكون؟",
        "titleEn": "Theme 1: Who Am I?",
        "lessons": [
          {
            "id": "eg-kg2-t1-ma-l1",
            "titleAr": "مراجعة الأعداد 1-10",
            "titleEn": "Reviewing Numbers 1-10",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l2",
            "titleAr": "الأعداد 11-15",
            "titleEn": "Numbers 11-15",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l3",
            "titleAr": "الأعداد 16-20",
            "titleEn": "Numbers 16-20",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l4",
            "titleAr": "الأشكال وأضلاعها",
            "titleEn": "Shapes and Their Sides",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l5",
            "titleAr": "مقارنة الأعداد: أكبر وأصغر",
            "titleEn": "Comparing Numbers: Bigger and Smaller",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l6",
            "titleAr": "ترتيب الأعداد",
            "titleEn": "Ordering Numbers",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-ma-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg2-t1-ma-l7",
            "titleAr": "أنماط أصعب",
            "titleEn": "Harder Patterns",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l8",
            "titleAr": "رسم بياني بالصور",
            "titleEn": "Picture Graph",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l9",
            "titleAr": "جمع حتى 10",
            "titleEn": "Adding Up to 10",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l10",
            "titleAr": "طرح حتى 10",
            "titleEn": "Subtracting Up to 10",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l11",
            "titleAr": "آحاد وعشرات ببساطة",
            "titleEn": "Ones and Tens Made Simple",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-ma-l12",
            "titleAr": "النقود والشراء",
            "titleEn": "Money and Shopping",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "اكتشف — كراس الرياضيات رياض الأطفال (تعليم 2.0)",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg2",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-kg2-t2-ma-u1",
        "titleAr": "المحور الثالث: كيف يعمل العالم؟",
        "titleEn": "Theme 3: How Does the World Work?",
        "lessons": [
          {
            "id": "eg-kg2-t2-ma-l1",
            "titleAr": "جمع بتكوين 10",
            "titleEn": "Adding by Making 10",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l2",
            "titleAr": "طرح من 10",
            "titleEn": "Subtracting from 10",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l3",
            "titleAr": "رموز أكبر وأصغر ويساوي",
            "titleEn": "Greater Than, Less Than, and Equals Signs",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l4",
            "titleAr": "قياس الطول",
            "titleEn": "Measuring Length",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l5",
            "titleAr": "قياس الوزن بالميزان",
            "titleEn": "Measuring Weight with a Balance",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l6",
            "titleAr": "الساعة والوقت",
            "titleEn": "The Clock and Time",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-ma-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg2-t2-ma-l7",
            "titleAr": "أيام الأسبوع والشهور",
            "titleEn": "Days of the Week and Months",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l8",
            "titleAr": "أشكال ثلاثية الأبعاد",
            "titleEn": "3D Shapes",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l9",
            "titleAr": "تصنيف وفرز متقدم",
            "titleEn": "Advanced Sorting and Classifying",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l10",
            "titleAr": "مسائل قصصية: جمع",
            "titleEn": "Story Problems: Adding",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l11",
            "titleAr": "مسائل قصصية: طرح",
            "titleEn": "Story Problems: Subtracting",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-ma-l12",
            "titleAr": "مراجعة بوبي الكبيرة",
            "titleEn": "Bobby's Big Review",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "اكتشف — كراس الرياضيات رياض الأطفال (تعليم 2.0)",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg2",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-kg2-t1-en-u1",
        "titleAr": "هيا نقفز ونلعب!",
        "titleEn": "Hop, Skip, Jump!",
        "lessons": [
          {
            "id": "eg-kg2-t1-en-l1",
            "titleAr": "أفعال الحركة",
            "titleEn": "Action verbs",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l2",
            "titleAr": "أنا أستطيع!",
            "titleEn": "I can!",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l3",
            "titleAr": "الأعداد 1-10 مع الحركة",
            "titleEn": "Numbers 1-10: count and move",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-en-u2",
        "titleAr": "أنا أعزف الموسيقى!",
        "titleEn": "I play music!",
        "lessons": [
          {
            "id": "eg-kg2-t1-en-l4",
            "titleAr": "الآلات الموسيقية",
            "titleEn": "Instruments",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l5",
            "titleAr": "أنا أعزف الموسيقى",
            "titleEn": "I play music",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l6",
            "titleAr": "أصوات عالية وهادئة",
            "titleEn": "Loud and quiet sounds",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-en-u3",
        "titleAr": "بيتي",
        "titleEn": "My home",
        "lessons": [
          {
            "id": "eg-kg2-t1-en-l7",
            "titleAr": "غرف البيت",
            "titleEn": "Rooms in my home",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l8",
            "titleAr": "أثاث البيت",
            "titleEn": "Furniture",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l9",
            "titleAr": "أين هو؟",
            "titleEn": "Where is it?",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-en-u4",
        "titleAr": "يومي",
        "titleEn": "My day",
        "lessons": [
          {
            "id": "eg-kg2-t1-en-l10",
            "titleAr": "روتيني في الصباح",
            "titleEn": "My morning routine",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l11",
            "titleAr": "روتيني في المساء",
            "titleEn": "My evening routine",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t1-en-l12",
            "titleAr": "أيام الأسبوع",
            "titleEn": "Days of the week",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "Connect KG (تعليم 2.0) — عناوين الوحدات موثقة؛ كتب الإنجليزية المطوّرة 2025/2026 تحتاج تحققًا من عناوينها",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "kg2",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-kg2-t2-en-u1",
        "titleAr": "حفلتي",
        "titleEn": "My party",
        "lessons": [
          {
            "id": "eg-kg2-t2-en-l1",
            "titleAr": "طعام الحفلة",
            "titleEn": "Party food",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l2",
            "titleAr": "هل يمكنني...؟ من فضلك، شكرًا",
            "titleEn": "Can I have...? Please and thank you",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l3",
            "titleAr": "الأعداد 11-20",
            "titleEn": "Numbers 11-20",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-en-u2",
        "titleAr": "مزرعتي",
        "titleEn": "My farm",
        "lessons": [
          {
            "id": "eg-kg2-t2-en-l4",
            "titleAr": "حيوانات المزرعة",
            "titleEn": "Farm animals",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l5",
            "titleAr": "صغار الحيوانات",
            "titleEn": "Baby animals",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l6",
            "titleAr": "يوجد... في المزرعة",
            "titleEn": "There is a... on the farm",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-en-u3",
        "titleAr": "وظائف عائلتي",
        "titleEn": "My family's jobs",
        "lessons": [
          {
            "id": "eg-kg2-t2-en-l7",
            "titleAr": "الوظائف",
            "titleEn": "Jobs",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l8",
            "titleAr": "هو / هي",
            "titleEn": "He is / She is",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l9",
            "titleAr": "عندما أكبر",
            "titleEn": "When I grow up",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-en-u4",
        "titleAr": "ألعابي الصيفية",
        "titleEn": "My summer games",
        "lessons": [
          {
            "id": "eg-kg2-t2-en-l10",
            "titleAr": "ألعاب الصيف",
            "titleEn": "Summer games",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l11",
            "titleAr": "على الشاطئ",
            "titleEn": "At the beach",
            "status": "complete"
          },
          {
            "id": "eg-kg2-t2-en-l12",
            "titleAr": "صيفي: مراجعة",
            "titleEn": "My summer: review",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "Connect KG (تعليم 2.0) — عناوين الوحدات موثقة؛ كتب الإنجليزية المطوّرة 2025/2026 تحتاج تحققًا من عناوينها",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g1",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g1-t1-ar-u1",
        "titleAr": "الوحدة الأولى: أسرتي",
        "titleEn": "Unit 1: My Family",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u1-l1",
            "titleAr": "حرفا الميم والباء وأصواتهما",
            "titleEn": "The Letters Meem and Baa and Their Sounds",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u1-l2",
            "titleAr": "حرفا الألف والنون وكلماتي",
            "titleEn": "The Letters Alif and Noon and My Words",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u1-l3",
            "titleAr": "حرفا التاء والثاء وقراءة كلمات قصيرة",
            "titleEn": "The Letters Taa and Thaa and Reading Short Words",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u1-l4",
            "titleAr": "حرفا الحاء والجيم مع أسرتي",
            "titleEn": "The Letters Haa and Jeem with My Family",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u1-l5",
            "titleAr": "حرفا الدال والخاء على مائدة أسرتي",
            "titleEn": "The Letters Daal and Khaa at My Family Table",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ar-u2",
        "titleAr": "الوحدة الثانية: حيواناتي",
        "titleEn": "Unit 2: My Animals",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u2-l1",
            "titleAr": "حرفا اللام والسين مع حيواناتي",
            "titleEn": "The Letters Laam and Seen with My Animals",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u2-l2",
            "titleAr": "حرفا النون والراء مع حيواناتي",
            "titleEn": "The Letters Noon and Raa with My Animals",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u2-l3",
            "titleAr": "حروف الفاء والكاف والقاف مع حيواناتي",
            "titleEn": "The Letters Faa, Kaaf and Qaaf with My Animals",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ar-u3",
        "titleAr": "الوحدة الثالثة: أجزاء جسمي",
        "titleEn": "Unit 3: Parts of My Body",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u3-l1",
            "titleAr": "حرفا الياء والعين مع جسمي",
            "titleEn": "The Letters Yaa and Ayn with My Body",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u3-l2",
            "titleAr": "حرفا الشين والواو مع جسمي",
            "titleEn": "The Letters Sheen and Waaw with My Body",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u3-l3",
            "titleAr": "حروف الهاء والذال والظاء مع جسمي",
            "titleEn": "The Letters Haa, Dhaal and Zhaa with My Body",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ar-u4",
        "titleAr": "الوحدة الرابعة: مدرستي",
        "titleEn": "Unit 4: My School",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u4-l1",
            "titleAr": "حرفا الزاي والطاء في مدرستي",
            "titleEn": "The Letters Zaay and Taa at My School",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u4-l2",
            "titleAr": "حرفا الصاد والضاد في مدرستي",
            "titleEn": "The Letters Saad and Daad at My School",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u4-l3",
            "titleAr": "حرفا الثاء والغين وقراءة كلمات المدرسة",
            "titleEn": "The Letters Thaa and Ghayn and Reading School Words",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u4-l4",
            "titleAr": "مراجعة الحروف الثمانية والعشرين وقراءة كلمات وجمل قصيرة",
            "titleEn": "Reviewing the 28 Letters and Reading Short Words and Sentences",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة — توزيع الحروف مصحح: أسرتي أ ب م ح ج د خ ت / حيواناتي ل س ن ر ف ك ق / أجزاء جسمي ي ع ش و ه ذ ظ / مدرستي ز ط ص ض ث غ",
      "url": "talkhes-eg.com/arabic-grade-1-review/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g1",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g1-t2-ar-u1",
        "titleAr": "الوحدة الأولى: ماذا أرى؟",
        "titleEn": "Unit 1: What Do I See?",
        "lessons": [
          {
            "id": "eg-g1-t2-ar-u1-l1",
            "titleAr": "نافذتي الصغيرة وأحب مصر",
            "titleEn": "My Little Window and I Love Egypt",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ar-u1-l2",
            "titleAr": "من لون الشوارع؟",
            "titleEn": "Who Coloured the Streets?",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ar-u1-l3",
            "titleAr": "التاء المربوطة والتاء المفتوحة",
            "titleEn": "Taa Marbuta and Taa Maftuha",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ar-u2",
        "titleAr": "الوحدة الثانية: أخلاقنا الجميلة",
        "titleEn": "Unit 2: Our Beautiful Manners",
        "lessons": [
          {
            "id": "eg-g1-t2-ar-u2-l1",
            "titleAr": "من يلعب معي؟",
            "titleEn": "Who Will Play with Me?",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ar-u2-l2",
            "titleAr": "وجدت لعبة",
            "titleEn": "I Found a Toy",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ar-u2-l3",
            "titleAr": "الجار الطيب",
            "titleEn": "The Kind Neighbour",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ar-u3",
        "titleAr": "الوحدة الثالثة: في السوق",
        "titleEn": "Unit 3: At the Market",
        "lessons": [
          {
            "id": "eg-g1-t2-ar-u3-l1",
            "titleAr": "قبل أن أشتري",
            "titleEn": "Before I Buy",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ar-u3-l2",
            "titleAr": "في محل العم سعيد",
            "titleEn": "At Uncle Said's Shop",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ar-u3-l3",
            "titleAr": "التنوين",
            "titleEn": "Tanween (Nunation)",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "كتاب الوزارة لغة عربية أولى ابتدائي ترم ثانٍ 2026 (فهرس الوحدات والدروس) + المكتبة الإلكترونية للوزارة",
      "url": "shbabbek.com/show/262658",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g2",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g2-t1-ar-u1",
        "titleAr": "المعاملة الطيبة",
        "titleEn": "Kind Treatment",
        "lessons": [
          {
            "id": "eg-g2-t1-ar-u1-l1",
            "titleAr": "يوم جميل (استماع)",
            "titleEn": "A Beautiful Day (listening)",
            "status": "index-only"
          },
          {
            "id": "eg-g2-t1-ar-u1-l2",
            "titleAr": "كلماتي الجميلة",
            "titleEn": "My Beautiful Words",
            "status": "index-only"
          },
          {
            "id": "eg-g2-t1-ar-u1-l3",
            "titleAr": "أحب أن ألعب مع أصدقائي",
            "titleEn": "I Love Playing with My Friends",
            "status": "index-only"
          },
          {
            "id": "eg-g2-t1-ar-u1-l4",
            "titleAr": "مع الطيور (نص شعري)",
            "titleEn": "With the Birds (poem)",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g2-t1-ar-u2",
        "titleAr": "عادات صحية",
        "titleEn": "Healthy Habits",
        "lessons": [
          {
            "id": "eg-g2-t1-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-ar-u3",
        "titleAr": "الرياضة والتكنولوجيا",
        "titleEn": "Sports and Technology",
        "lessons": [
          {
            "id": "eg-g2-t1-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "talkhes-eg.com/summary/arabic-grade-2-term-1/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g2",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g2-t2-ar-u1",
        "titleAr": "أحب من حولي",
        "titleEn": "I Love Those Around Me",
        "lessons": [
          {
            "id": "eg-g2-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t2-ar-u2",
        "titleAr": "في مدرستي",
        "titleEn": "At My School",
        "lessons": [
          {
            "id": "eg-g2-t2-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t2-ar-u3",
        "titleAr": "أماكن جميلة",
        "titleEn": "Beautiful Places",
        "lessons": [
          {
            "id": "eg-g2-t2-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g3",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g3-t1-ar-u1",
        "titleAr": "العمل والأمل",
        "titleEn": "Work and Hope",
        "lessons": [
          {
            "id": "eg-g3-t1-ar-u1-l1",
            "titleAr": "ازرع نبتة (استماع)",
            "titleEn": "Plant a Seed (listening)",
            "status": "index-only"
          },
          {
            "id": "eg-g3-t1-ar-u1-l2",
            "titleAr": "من فضلك.. كرر المحاولة",
            "titleEn": "Please.. Try Again",
            "status": "index-only"
          },
          {
            "id": "eg-g3-t1-ar-u1-l3",
            "titleAr": "البطل الخفي",
            "titleEn": "The Hidden Hero",
            "status": "index-only"
          },
          {
            "id": "eg-g3-t1-ar-u1-l4",
            "titleAr": "أسرار النجاح (نشيد)",
            "titleEn": "Secrets of Success (song)",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g3-t1-ar-u2",
        "titleAr": "صفاتي الجميلة",
        "titleEn": "My Beautiful Traits",
        "lessons": [
          {
            "id": "eg-g3-t1-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g3-t1-ar-u3",
        "titleAr": "أحب بلدي",
        "titleEn": "I Love My Country",
        "lessons": [
          {
            "id": "eg-g3-t1-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "talkhes-eg.com/summary/arabic-grade-3-term-1/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g3",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g3-t2-ar-u1",
        "titleAr": "قصص من بلدي",
        "titleEn": "Stories from My Country",
        "lessons": [
          {
            "id": "eg-g3-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g3-t2-ar-u2",
        "titleAr": "أخلاق جميلة",
        "titleEn": "Beautiful Morals",
        "lessons": [
          {
            "id": "eg-g3-t2-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g3-t2-ar-u3",
        "titleAr": "كل منا له دور",
        "titleEn": "We All Have a Role",
        "lessons": [
          {
            "id": "eg-g3-t2-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g4",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g4-t1-ar-u1",
        "titleAr": "أنا وحلمي",
        "titleEn": "Me and My Dream",
        "lessons": [
          {
            "id": "eg-g4-t1-ar-u1-l1",
            "titleAr": "كل منا له حلم (استماع)",
            "titleEn": "Each of Us Has a Dream",
            "status": "index-only"
          },
          {
            "id": "eg-g4-t1-ar-u1-l2",
            "titleAr": "صندوق الأحلام",
            "titleEn": "The Dream Box",
            "status": "index-only"
          },
          {
            "id": "eg-g4-t1-ar-u1-l3",
            "titleAr": "من أنا؟",
            "titleEn": "Who Am I?",
            "status": "index-only"
          },
          {
            "id": "eg-g4-t1-ar-u1-l4",
            "titleAr": "اسلمي يا مصر (نص شعري)",
            "titleEn": "Be Safe, Egypt (poem)",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ar-u2",
        "titleAr": "أخلاقي.. حياتي",
        "titleEn": "My Morals.. My Life",
        "lessons": [
          {
            "id": "eg-g4-t1-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ar-u3",
        "titleAr": "رسالة من أطفال مصر",
        "titleEn": "A Message from Egypt's Children",
        "lessons": [
          {
            "id": "eg-g4-t1-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "talkhes-eg.com/summary/arabic-grade-4-term-1/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g4",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g4-t2-ar-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي (أخلاقي تجعلني عالميًا؟)",
        "titleEn": "Needs verification (My Morals Make Me Global?)",
        "lessons": [
          {
            "id": "eg-g4-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t2-ar-u2",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي (أحلم وأخطط؟)",
        "titleEn": "Needs verification (I Dream and Plan?)",
        "lessons": [
          {
            "id": "eg-g4-t2-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t2-ar-u3",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي (نعيش في سلام؟)",
        "titleEn": "Needs verification (We Live in Peace?)",
        "lessons": [
          {
            "id": "eg-g4-t2-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g5",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g5-t1-ar-u1",
        "titleAr": "نيلنا أمانة",
        "titleEn": "Our Nile Is a Trust",
        "lessons": [
          {
            "id": "eg-g5-t1-ar-u1-l1",
            "titleAr": "سر الحياة (استماع)",
            "titleEn": "The Secret of Life",
            "status": "index-only"
          },
          {
            "id": "eg-g5-t1-ar-u1-l2",
            "titleAr": "لم ألوث ماء النهر",
            "titleEn": "I Did Not Pollute the River",
            "status": "index-only"
          },
          {
            "id": "eg-g5-t1-ar-u1-l3",
            "titleAr": "بطل يبني المستقبل",
            "titleEn": "A Hero Building the Future",
            "status": "index-only"
          },
          {
            "id": "eg-g5-t1-ar-u1-l4",
            "titleAr": "حكاية عطاء (نص شعري)",
            "titleEn": "A Tale of Giving",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g5-t1-ar-u2",
        "titleAr": "فن التواصل",
        "titleEn": "The Art of Communication",
        "lessons": [
          {
            "id": "eg-g5-t1-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g5-t1-ar-u3",
        "titleAr": "جمال الاختلاف",
        "titleEn": "The Beauty of Difference",
        "lessons": [
          {
            "id": "eg-g5-t1-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "talkhes-eg.com/summary/arabic-grade-5-term-1/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g5",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g5-t2-ar-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g5-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g6",
    "term": 1,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g6-t1-ar-u1",
        "titleAr": "أطور ذاتي",
        "titleEn": "I Develop Myself",
        "lessons": [
          {
            "id": "eg-g6-t1-ar-u1-l1",
            "titleAr": "سمر تطور نفسها (استماع)",
            "titleEn": "Samar Develops Herself",
            "status": "index-only"
          },
          {
            "id": "eg-g6-t1-ar-u1-l2",
            "titleAr": "كنز لا يقدر بثمن",
            "titleEn": "A Priceless Treasure",
            "status": "index-only"
          },
          {
            "id": "eg-g6-t1-ar-u1-l3",
            "titleAr": "التعبير عن الذات والتعاطف",
            "titleEn": "Self-Expression and Empathy",
            "status": "index-only"
          },
          {
            "id": "eg-g6-t1-ar-u1-l4",
            "titleAr": "إلى الشباب (نص شعري)",
            "titleEn": "To the Youth",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ar-u2",
        "titleAr": "أنا مسئول",
        "titleEn": "I Am Responsible",
        "lessons": [
          {
            "id": "eg-g6-t1-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ar-u3",
        "titleAr": "العلم والخيال والمستقبل",
        "titleEn": "Science, Imagination and the Future",
        "lessons": [
          {
            "id": "eg-g6-t1-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "talkhes-eg.com/summary/arabic-grade-6-term-1/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g6",
    "term": 2,
    "subject": "arabic",
    "units": [
      {
        "id": "eg-g6-t2-ar-u1",
        "titleAr": "أنا ومصر – قصة حضارة وهوية",
        "titleEn": "Me and Egypt: Civilization and Identity",
        "lessons": [
          {
            "id": "eg-g6-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t2-ar-u2",
        "titleAr": "قيم تبني الإنسان",
        "titleEn": "Values That Build the Human",
        "lessons": [
          {
            "id": "eg-g6-t2-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t2-ar-u3",
        "titleAr": "العلم يصنع المستقبل",
        "titleEn": "Science Makes the Future",
        "lessons": [
          {
            "id": "eg-g6-t2-ar-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
      "url": "www.youtube.com/watch?v=tqvp-2mY1L0",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g1",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-g1-t1-ma-u1",
        "titleAr": "الوحدة الأولى: الأعداد حتى ١٠",
        "titleEn": "الوحدة الأولى: الأعداد حتى ١٠",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u1-l1",
            "titleAr": "أعد من ١ إلى ٥",
            "titleEn": "I Count from 1 to 5",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u1-l2",
            "titleAr": "أعد من ٦ إلى ١٠ وأعرف الصفر",
            "titleEn": "I Count from 6 to 10 and Know Zero",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u1-l3",
            "titleAr": "أقارن الأعداد: أكبر وأصغر ويساوي",
            "titleEn": "Comparing Numbers: Greater, Smaller and Equal",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u1-l4",
            "titleAr": "مكونات ٥ و١٠ والترتيب وواحد أكثر أو أقل",
            "titleEn": "Making 5 and 10, Ordering, One More or One Less",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u2",
        "titleAr": "الوحدة الثانية: ما هو الموقع؟",
        "titleEn": "Unit 2: What Is Position?",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u2-l1",
            "titleAr": "الموقع: فوق وتحت وأمام وخلف ويمين ويسار",
            "titleEn": "Position: Above, Below, In Front, Behind, Right and Left",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u3",
        "titleAr": "الوحدة الثالثة: الجمع",
        "titleEn": "Unit 3: Addition",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u3-l1",
            "titleAr": "الجمع حتى ١٠",
            "titleEn": "Addition to 10",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u3-l2",
            "titleAr": "مسائل الجمع والجمع مع الصفر",
            "titleEn": "Addition Word Problems and Adding Zero",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u4",
        "titleAr": "الوحدة الرابعة: الطرح",
        "titleEn": "Unit 4: Subtraction",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u4-l1",
            "titleAr": "الطرح حتى ١٠",
            "titleEn": "Subtraction to 10",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u4-l2",
            "titleAr": "مسائل الطرح والطرح مع الصفر والجمع والطرح معا",
            "titleEn": "Subtraction Problems, Subtracting Zero, Adding and Subtracting Together",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u5",
        "titleAr": "الوحدة الخامسة: مقارنة الأطوال",
        "titleEn": "Unit 5: Comparing Lengths",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u5-l1",
            "titleAr": "مقارنة الأطوال والقياس بوحدات غير قياسية",
            "titleEn": "Comparing Lengths and Measuring with Non-Standard Units",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u6",
        "titleAr": "الوحدة السادسة: تمثيل البيانات",
        "titleEn": "Unit 6: Representing Data",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u6-l1",
            "titleAr": "تمثيل البيانات بالصور",
            "titleEn": "Representing Data with Pictures",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u7",
        "titleAr": "الوحدة السابعة: الأعداد الأكبر من ١٠",
        "titleEn": "Unit 7: Numbers Greater than 10",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u7-l1",
            "titleAr": "الأعداد حتى ٢٠: عشرة وعدد",
            "titleEn": "Numbers to 20: Ten and Some More",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u7-l2",
            "titleAr": "خط الأعداد والمقارنة والترتيب حتى ٢٠",
            "titleEn": "The Number Line, Comparing and Ordering to 20",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u8",
        "titleAr": "الوحدة الثامنة: قراءة الساعة",
        "titleEn": "Unit 8: Telling the Time",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u8-l1",
            "titleAr": "قراءة الساعة: تماما ونصف",
            "titleEn": "Telling the Time: O'clock and Half Past",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u9",
        "titleAr": "الوحدة التاسعة: العمليات التي تتضمن ٣ أعداد",
        "titleEn": "Unit 9: Operations with 3 Numbers",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u9-l1",
            "titleAr": "جمع وطرح ثلاثة أعداد",
            "titleEn": "Adding and Subtracting Three Numbers",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس مبني على كتاب الطالب (تلخيص) + إعلان الوزارة عن رياضيات أولى المطورة بالتعاون الياباني",
      "url": "talkhes-eg.com/summary/math-grade-1-term-1/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g1",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-g1-t2-ma-u1",
        "titleAr": "الوحدة الأولى: أشكال مختلفة",
        "titleEn": "Unit 1: Different Shapes",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u1-l1",
            "titleAr": "المجسمات من حولنا",
            "titleEn": "Solid Shapes Around Us",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ma-u1-l2",
            "titleAr": "أوجه المجسمات والأشكال المستوية",
            "titleEn": "Faces of Solids and Flat Shapes",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ma-u2",
        "titleAr": "الوحدة الثانية: كيف نقارن؟",
        "titleEn": "Unit 2: How Do We Compare?",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u2-l1",
            "titleAr": "مقارنة السعة: أيهما أكثر؟",
            "titleEn": "Comparing Capacity: Which Holds More?",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ma-u2-l2",
            "titleAr": "مقارنة المساحة بالتغطية",
            "titleEn": "Comparing Area by Covering",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ma-u3",
        "titleAr": "الوحدة الثالثة: الجمع بتكوين ١٠",
        "titleEn": "Unit 3: Adding by Making 10",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u3-l1",
            "titleAr": "تكوين عشرة للجمع",
            "titleEn": "Making Ten to Add",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ma-u3-l2",
            "titleAr": "مسائل جمع بتكوين عشرة حتى ١٩",
            "titleEn": "Addition Word Problems by Making Ten up to 19",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ma-u4",
        "titleAr": "الوحدة الرابعة: الطرح باستخدام ١٠",
        "titleEn": "Unit 4: Subtracting Using 10",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u4-l1",
            "titleAr": "الطرح عبر العشرة",
            "titleEn": "Subtracting Across Ten",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ma-u4-l2",
            "titleAr": "مسائل طرح باستخدام عشرة",
            "titleEn": "Subtraction Word Problems Using Ten",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ma-u5",
        "titleAr": "الوحدة الخامسة: الآحاد والعشرات والمئات",
        "titleEn": "Unit 5: Ones, Tens and Hundreds",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u5-l1",
            "titleAr": "الآحاد والعشرات حتى ١٠٠",
            "titleEn": "Ones and Tens up to 100",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ma-u5-l2",
            "titleAr": "مقارنة الأعداد حتى ١٠٠ وترتيبها",
            "titleEn": "Comparing and Ordering Numbers up to 100",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ma-u6",
        "titleAr": "الوحدة السادسة: تكوين أشكال",
        "titleEn": "Unit 6: Making Shapes",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u6-l1",
            "titleAr": "تركيب أشكال من قطع",
            "titleEn": "Building Shapes from Pieces",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ma-u6-l2",
            "titleAr": "أنماط وتكرار أشكال وأعداد",
            "titleEn": "Patterns: Repeating Shapes and Numbers",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ma-u7",
        "titleAr": "الوحدة السابعة: ما الوقت؟",
        "titleEn": "Unit 7: What Time Is It?",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u7-l1",
            "titleAr": "قراءة الساعة تماما ونصفا",
            "titleEn": "Reading the Clock: O'Clock and Half Past",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-ma-u7-l2",
            "titleAr": "ترتيب أحداث اليوم والوقت",
            "titleEn": "Ordering the Events of the Day and Time",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ma-u8",
        "titleAr": "الوحدة الثامنة: الجمع والطرح",
        "titleEn": "Unit 8: Addition and Subtraction",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u8-l1",
            "titleAr": "مسائل مختلطة: جمع وطرح حتى ٢٠ ومراجعة",
            "titleEn": "Mixed Problems: Addition and Subtraction up to 20 and Review",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "محتويات كتاب الرياضيات أولى ابتدائي الفصل الثاني (فصول ١٠-١٧) + المكتبة الإلكترونية للوزارة",
      "url": "www.elriydyaty.com/2026/01/pdf_14.html",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g2",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-g2-t1-ma-u1",
        "titleAr": "القيمة المكانية",
        "titleEn": "Place Value",
        "lessons": [
          {
            "id": "eg-g2-t1-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-ma-u2",
        "titleAr": "عمليات الجمع والطرح",
        "titleEn": "Addition and Subtraction Operations",
        "lessons": [
          {
            "id": "eg-g2-t1-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-ma-u3",
        "titleAr": "الأعداد حتى ١٠٠٠",
        "titleEn": "Numbers up to 1000",
        "lessons": [
          {
            "id": "eg-g2-t1-ma-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-ma-u4",
        "titleAr": "الجمع والطرح حتى ١٠٠٠",
        "titleEn": "Addition/Subtraction up to 1000",
        "lessons": [
          {
            "id": "eg-g2-t1-ma-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-ma-u5",
        "titleAr": "الهندسة",
        "titleEn": "Geometry",
        "lessons": [
          {
            "id": "eg-g2-t1-ma-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-ma-u6",
        "titleAr": "القياس",
        "titleEn": "Measurement",
        "lessons": [
          {
            "id": "eg-g2-t1-ma-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "shbabbek.com/show/254787",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g2",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-g2-t2-ma-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g2-t2-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g3",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-g3-t1-ma-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g3-t1-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g3",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-g3-t2-ma-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g3-t2-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g4",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-g4-t1-ma-u1",
        "titleAr": "القيمة المكانية",
        "titleEn": "Place Value",
        "lessons": [
          {
            "id": "eg-g4-t1-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ma-u2",
        "titleAr": "استراتيجيات عمليتي الجمع والطرح",
        "titleEn": "Addition/Subtraction Strategies",
        "lessons": [
          {
            "id": "eg-g4-t1-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ma-u3",
        "titleAr": "مفاهيم القياس",
        "titleEn": "Measurement Concepts",
        "lessons": [
          {
            "id": "eg-g4-t1-ma-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ma-u4",
        "titleAr": "المساحة والمحيط",
        "titleEn": "Area and Perimeter",
        "lessons": [
          {
            "id": "eg-g4-t1-ma-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ma-u5",
        "titleAr": "الضرب كعلاقة",
        "titleEn": "Multiplication as a Relationship",
        "lessons": [
          {
            "id": "eg-g4-t1-ma-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ma-u6",
        "titleAr": "استيعاب العوامل والمضاعفات",
        "titleEn": "Factors and Multiples",
        "lessons": [
          {
            "id": "eg-g4-t1-ma-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-ma-u7",
        "titleAr": "الحساب والعلاقات (الضرب والقسمة)",
        "titleEn": "Computation and Relationships",
        "lessons": [
          {
            "id": "eg-g4-t1-ma-u7-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "www.elriydyaty.com/2024/08/samir-malz-ryda4-t1.html",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g4",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-g4-t2-ma-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g4-t2-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g5",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-g5-t1-ma-u1",
        "titleAr": "القيمة المكانية للأعداد العشرية وحسابها",
        "titleEn": "Decimal Place Value and Computation",
        "lessons": [
          {
            "id": "eg-g5-t1-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g5-t1-ma-u2",
        "titleAr": "العلاقات بين الأعداد",
        "titleEn": "Relationships Between Numbers",
        "lessons": [
          {
            "id": "eg-g5-t1-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g5-t1-ma-u3",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification",
        "lessons": [
          {
            "id": "eg-g5-t1-ma-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g5-t1-ma-u4",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification",
        "lessons": [
          {
            "id": "eg-g5-t1-ma-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "www.youtube.com/watch?v=x-nyYAyxEts",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g5",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-g5-t2-ma-u1",
        "titleAr": "جمع وطرح الكسور",
        "titleEn": "Adding/Subtracting Fractions",
        "lessons": [
          {
            "id": "eg-g5-t2-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g5-t2-ma-u2",
        "titleAr": "الهندسة ثنائية الأبعاد",
        "titleEn": "2D Geometry",
        "lessons": [
          {
            "id": "eg-g5-t2-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g5-t2-ma-u3",
        "titleAr": "الحجم",
        "titleEn": "Volume",
        "lessons": [
          {
            "id": "eg-g5-t2-ma-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g5-t2-ma-u4",
        "titleAr": "القطاعات الدائرية",
        "titleEn": "Circle Graphs",
        "lessons": [
          {
            "id": "eg-g5-t2-ma-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g6",
    "term": 1,
    "subject": "math",
    "units": [
      {
        "id": "eg-g6-t1-ma-u1",
        "titleAr": "قابلية القسمة والعوامل",
        "titleEn": "Divisibility and Factors",
        "lessons": [
          {
            "id": "eg-g6-t1-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ma-u2",
        "titleAr": "الأعداد النسبية",
        "titleEn": "Rational Numbers",
        "lessons": [
          {
            "id": "eg-g6-t1-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ma-u3",
        "titleAr": "الكميات الجبرية",
        "titleEn": "Algebraic Quantities",
        "lessons": [
          {
            "id": "eg-g6-t1-ma-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ma-u4",
        "titleAr": "المعادلات والمتباينات",
        "titleEn": "Equations and Inequalities",
        "lessons": [
          {
            "id": "eg-g6-t1-ma-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ma-u5",
        "titleAr": "المتغيرات التابعة والمستقلة",
        "titleEn": "Dependent/Independent Variables",
        "lessons": [
          {
            "id": "eg-g6-t1-ma-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ma-u6",
        "titleAr": "توزيع البيانات",
        "titleEn": "Data Distribution",
        "lessons": [
          {
            "id": "eg-g6-t1-ma-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-ma-u7",
        "titleAr": "مقاييس النزعة المركزية",
        "titleEn": "Measures of Central Tendency",
        "lessons": [
          {
            "id": "eg-g6-t1-ma-u7-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g6",
    "term": 2,
    "subject": "math",
    "units": [
      {
        "id": "eg-g6-t2-ma-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g6-t2-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "مصدر ثانوي لفهرس الكتاب + المكتبة الإلكترونية للوزارة",
      "url": "studentbooks.moe.gov.eg",
      "year": "2024/2025–2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g1",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-g1-t1-en-u1",
        "titleAr": "الوحدة الأولى: مرحبًا بي في مدرستي",
        "titleEn": "Unit 1: Welcome to My School",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u1-l1",
            "titleAr": "التحية واسمي بالإنجليزية",
            "titleEn": "Hello! Greetings and My Name",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u1-l2",
            "titleAr": "الألوان من حولي",
            "titleEn": "Colours Around Me",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u1-l3",
            "titleAr": "الأعداد من ١ إلى ١٠ بالإنجليزية",
            "titleEn": "Numbers 1 to 10 in English",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u1-l4",
            "titleAr": "حول فصلي الدراسي",
            "titleEn": "Around My Classroom",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u2",
        "titleAr": "الوحدة الثانية: حديقة الألوان والأشكال",
        "titleEn": "The Garden of Colors and Shapes",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u2-l1",
            "titleAr": "في الحديقة",
            "titleEn": "In the Garden",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u2-l2",
            "titleAr": "الأشكال والألوان",
            "titleEn": "Shapes and Colors",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u3",
        "titleAr": "الوحدة الثالثة: أحب عائلتي",
        "titleEn": "I Love My Family",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u3-l1",
            "titleAr": "من في عائلتي؟",
            "titleEn": "Who's in My Family?",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u3-l2",
            "titleAr": "كم العدد؟ الأعداد في عائلتي",
            "titleEn": "How Many? Numbers in My Family",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u4",
        "titleAr": "الوحدة الرابعة: جسمي وحواسي",
        "titleEn": "My Body and My Senses",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u4-l1",
            "titleAr": "جسمي",
            "titleEn": "My Body",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u4-l2",
            "titleAr": "حواسي الخمس",
            "titleEn": "My Senses: I Can See, Hear, Smell, Taste, Touch",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u5",
        "titleAr": "الوحدة الخامسة: في المزرعة",
        "titleEn": "On the Farm",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u5-l1",
            "titleAr": "حيوانات المزرعة",
            "titleEn": "Farm Animals",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u5-l2",
            "titleAr": "في المزرعة: طعام وفاكهة",
            "titleEn": "On the Farm: Food and Fruits",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u6",
        "titleAr": "الوحدة السادسة: الحيوانات من حولي",
        "titleEn": "Animals Around Me",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u6-l1",
            "titleAr": "حيوانات برية",
            "titleEn": "Wild Animals",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u6-l2",
            "titleAr": "حيواناتي الأليفة وأين هي؟",
            "titleEn": "Pets and Where Are They?",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u6-l3",
            "titleAr": "مراجعة الأصوات والكلمات",
            "titleEn": "Phonics and Vocabulary Review",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary 1 Term 1 scope and sequence 2025/2026 (6 units) + MOE e-library",
      "url": "fliphtml5.com/Elh-eng/pejw/",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g1",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-g1-t2-en-u1",
        "titleAr": "الوحدة الأولى: أسبوعي",
        "titleEn": "Unit 1: My Week",
        "lessons": [
          {
            "id": "eg-g1-t2-en-u1-l1",
            "titleAr": "أيام الأسبوع",
            "titleEn": "Days of the Week",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-en-u1-l2",
            "titleAr": "يومي ووجباتي",
            "titleEn": "My Day and Meals",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-en-u2",
        "titleAr": "الوحدة الثانية: المشاعر",
        "titleEn": "Unit 2: Feelings — How Do You Feel?",
        "lessons": [
          {
            "id": "eg-g1-t2-en-u2-l1",
            "titleAr": "المشاعر",
            "titleEn": "Feelings",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-en-u2-l2",
            "titleAr": "كيف تشعر؟",
            "titleEn": "How Do You Feel?",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-en-u3",
        "titleAr": "الوحدة الثالثة: الفصول",
        "titleEn": "Unit 3: Seasons",
        "lessons": [
          {
            "id": "eg-g1-t2-en-u3-l1",
            "titleAr": "الفصول الأربعة",
            "titleEn": "The Four Seasons",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-en-u3-l2",
            "titleAr": "كيف حال الطقس؟",
            "titleEn": "What's the Weather Like?",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-en-u4",
        "titleAr": "الوحدة الرابعة: بيتي",
        "titleEn": "Unit 4: My House",
        "lessons": [
          {
            "id": "eg-g1-t2-en-u4-l1",
            "titleAr": "غرف بيتي",
            "titleEn": "Rooms in My House",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-en-u4-l2",
            "titleAr": "في بيتي",
            "titleEn": "In My House",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-en-u5",
        "titleAr": "الوحدة الخامسة: الحي الذي أعيش فيه",
        "titleEn": "Unit 5: Neighborhood",
        "lessons": [
          {
            "id": "eg-g1-t2-en-u5-l1",
            "titleAr": "أماكن قريبة مني",
            "titleEn": "Places Near Me",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-en-u5-l2",
            "titleAr": "ماذا ترى؟",
            "titleEn": "What Do You See?",
            "status": "complete"
          }
        ]
      },
      {
        "id": "eg-g1-t2-en-u6",
        "titleAr": "الوحدة السادسة: قصة — المشاركة والصداقة",
        "titleEn": "Unit 6: Story — Sharing and Friendship",
        "lessons": [
          {
            "id": "eg-g1-t2-en-u6-l1",
            "titleAr": "قصة عن المشاركة",
            "titleEn": "A Sharing Story",
            "status": "complete"
          },
          {
            "id": "eg-g1-t2-en-u6-l2",
            "titleAr": "أسئلة القصة وإعادة حكيها",
            "titleEn": "Story Questions and Retelling",
            "status": "complete"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary 1 Term 2 units (My Week/Feelings/Seasons/My House/Neighborhood/Story) + MOE e-library",
      "url": "shbabbek.com/show/265857",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g2",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-g2-t1-en-u1",
        "titleAr": "في الفصل",
        "titleEn": "In the Classroom",
        "lessons": [
          {
            "id": "eg-g2-t1-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-en-u2",
        "titleAr": "الألوان والأشكال والأرقام",
        "titleEn": "Colors, Shapes and Numbers",
        "lessons": [
          {
            "id": "eg-g2-t1-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-en-u3",
        "titleAr": "أنشطة الفصل وروتينه",
        "titleEn": "Classroom Actions and Routines",
        "lessons": [
          {
            "id": "eg-g2-t1-en-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-en-u4",
        "titleAr": "عائلتي وحياتي في البيت",
        "titleEn": "My Family and Life at Home",
        "lessons": [
          {
            "id": "eg-g2-t1-en-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-en-u5",
        "titleAr": "داخل بيتي",
        "titleEn": "Inside My Home",
        "lessons": [
          {
            "id": "eg-g2-t1-en-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g2-t1-en-u6",
        "titleAr": "بيتي",
        "titleEn": "My Home",
        "lessons": [
          {
            "id": "eg-g2-t1-en-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "englishwithsoma.com/curricula-egypt-g2-t1",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g2",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-g2-t2-en-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g2-t2-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g3",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-g3-t1-en-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g3-t1-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g3",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-g3-t2-en-u1",
        "titleAr": "السلامة",
        "titleEn": "Safety",
        "lessons": [
          {
            "id": "eg-g3-t2-en-u1-l1",
            "titleAr": "السلامة في المنزل",
            "titleEn": "Safety at Home",
            "status": "index-only"
          },
          {
            "id": "eg-g3-t2-en-u1-l2",
            "titleAr": "السلامة في الشارع",
            "titleEn": "Safety in the Street",
            "status": "index-only"
          },
          {
            "id": "eg-g3-t2-en-u1-l3",
            "titleAr": "البقاء آمنًا في كل مكان",
            "titleEn": "Staying Safe Everywhere",
            "status": "index-only"
          },
          {
            "id": "eg-g3-t2-en-u1-l4",
            "titleAr": "دليل السلامة الخاص بي",
            "titleEn": "My Safety Guide",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g3-t2-en-u2",
        "titleAr": "الطعام والصحة",
        "titleEn": "Food and Health",
        "lessons": [
          {
            "id": "eg-g3-t2-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g3-t2-en-u3",
        "titleAr": "الأبطال",
        "titleEn": "Heroes",
        "lessons": [
          {
            "id": "eg-g3-t2-en-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g3-t2-en-u4",
        "titleAr": "التكنولوجيا",
        "titleEn": "Technology",
        "lessons": [
          {
            "id": "eg-g3-t2-en-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g3-t2-en-u5",
        "titleAr": "الحيوانات",
        "titleEn": "Animals",
        "lessons": [
          {
            "id": "eg-g3-t2-en-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g3-t2-en-u6",
        "titleAr": "الاختيار الصادق",
        "titleEn": "Honest Choice",
        "lessons": [
          {
            "id": "eg-g3-t2-en-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g4",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-g4-t1-en-u1",
        "titleAr": "الحواس الخمس",
        "titleEn": "The Five Senses",
        "lessons": [
          {
            "id": "eg-g4-t1-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-en-u2",
        "titleAr": "مجتمعي",
        "titleEn": "My Community",
        "lessons": [
          {
            "id": "eg-g4-t1-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-en-u3",
        "titleAr": "الحيوانات في عالمنا",
        "titleEn": "Animals in Our World",
        "lessons": [
          {
            "id": "eg-g4-t1-en-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-en-u4",
        "titleAr": "مصر وطني",
        "titleEn": "Egypt – My Homeland",
        "lessons": [
          {
            "id": "eg-g4-t1-en-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-en-u5",
        "titleAr": "يوم في العمل",
        "titleEn": "A Day at Work",
        "lessons": [
          {
            "id": "eg-g4-t1-en-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t1-en-u6",
        "titleAr": "الفساتين المئة",
        "titleEn": "The Hundred Dresses",
        "lessons": [
          {
            "id": "eg-g4-t1-en-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g4",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-g4-t2-en-u1",
        "titleAr": "هنا أعيش",
        "titleEn": "This Is Where I Live",
        "lessons": [
          {
            "id": "eg-g4-t2-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t2-en-u2",
        "titleAr": "عالمنا مسؤوليتنا",
        "titleEn": "Our World, Our Responsibility",
        "lessons": [
          {
            "id": "eg-g4-t2-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t2-en-u3",
        "titleAr": "ماذا في الطرد؟",
        "titleEn": "What's in the Package?",
        "lessons": [
          {
            "id": "eg-g4-t2-en-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t2-en-u4",
        "titleAr": "هيا نحتفل",
        "titleEn": "Let's Celebrate",
        "lessons": [
          {
            "id": "eg-g4-t2-en-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t2-en-u5",
        "titleAr": "استكشاف عجائب مصر",
        "titleEn": "Exploring Wonders in Egypt",
        "lessons": [
          {
            "id": "eg-g4-t2-en-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g4-t2-en-u6",
        "titleAr": "وقت القصة: الطائرة الورقية المفقودة",
        "titleEn": "Story Time – The Lost Kite",
        "lessons": [
          {
            "id": "eg-g4-t2-en-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g5",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-g5-t1-en-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g5-t1-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g5",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-g5-t2-en-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g5-t2-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g6",
    "term": 1,
    "subject": "english",
    "units": [
      {
        "id": "eg-g6-t1-en-u1",
        "titleAr": "أنماط الحياة في مصر",
        "titleEn": "Lifestyles in Egypt",
        "lessons": [
          {
            "id": "eg-g6-t1-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-en-u2",
        "titleAr": "طبيعتنا",
        "titleEn": "Our Nature",
        "lessons": [
          {
            "id": "eg-g6-t1-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-en-u3",
        "titleAr": "بناة المجتمع",
        "titleEn": "Community Builders",
        "lessons": [
          {
            "id": "eg-g6-t1-en-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-en-u4",
        "titleAr": "الموارد من حولنا",
        "titleEn": "Resources Around Us",
        "lessons": [
          {
            "id": "eg-g6-t1-en-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-en-u5",
        "titleAr": "صُنع في مصر",
        "titleEn": "Made in Egypt",
        "lessons": [
          {
            "id": "eg-g6-t1-en-u5-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g6-t1-en-u6",
        "titleAr": "الحديقة السرية",
        "titleEn": "The Secret Garden",
        "lessons": [
          {
            "id": "eg-g6-t1-en-u6-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "www.scribd.com/document/895216757/undefined",
      "year": "2025/2026",
      "verified": false
    }
  },
  {
    "grade": "g6",
    "term": 2,
    "subject": "english",
    "units": [
      {
        "id": "eg-g6-t2-en-u1",
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g6-t2-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
      "url": "studentbooks.moe.gov.eg",
      "year": "2025/2026",
      "verified": false
    }
  }
];
