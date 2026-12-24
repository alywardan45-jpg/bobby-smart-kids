/**
 * Egyptian curriculum index — Phase 1 (research only).
 * Edition anchor: 2025/2026 developed Arabic/English (KG–G6) and G1 math;
 * other math entries 2024/2025–2025/2026 where noted in docs/EGYPTIAN_CURRICULUM_SOURCES.md.
 * IMPORTANT: lesson titles are only listed where a student-book-based index was
 * retrieved. Placeholder lessons titled «يحتاج تحقق من الكتاب الرسمي» are NOT
 * official titles and must be replaced after checking the official book at
 * studentbooks.moe.gov.eg before building content for them.
 * `complete` = Grade 1 Term 1 first-unit lessons slated for full content in Phase 1.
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
            "id": "eg-kg1-t1-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-ar-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg1-t1-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
            "id": "eg-kg1-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-ar-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg1-t2-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
            "id": "eg-kg1-t1-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-ma-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg1-t1-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
            "id": "eg-kg1-t2-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-ma-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg1-t2-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
        "titleAr": "المحور الأول: من أكون؟",
        "titleEn": "Theme 1: Who Am I?",
        "lessons": [
          {
            "id": "eg-kg1-t1-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg1-t1-en-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg1-t1-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
        "titleAr": "المحور الثالث: كيف يعمل العالم؟",
        "titleEn": "Theme 3: How the World Works",
        "lessons": [
          {
            "id": "eg-kg1-t2-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg1-t2-en-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg1-t2-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
            "id": "eg-kg2-t1-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-ar-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg2-t1-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
            "id": "eg-kg2-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-ar-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg2-t2-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
            "id": "eg-kg2-t1-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-ma-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg2-t1-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
        "titleEn": "Theme 3: How the World Works",
        "lessons": [
          {
            "id": "eg-kg2-t2-ma-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-ma-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg2-t2-ma-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
        "titleAr": "المحور الأول: من أكون؟",
        "titleEn": "Theme 1: Who Am I?",
        "lessons": [
          {
            "id": "eg-kg2-t1-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg2-t1-en-u2",
        "titleAr": "المحور الثاني: العالم من حولي",
        "titleEn": "Theme 2: The World Around Me",
        "lessons": [
          {
            "id": "eg-kg2-t1-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
        "titleAr": "المحور الثالث: كيف يعمل العالم؟",
        "titleEn": "Theme 3: How the World Works",
        "lessons": [
          {
            "id": "eg-kg2-t2-en-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-kg2-t2-en-u2",
        "titleAr": "المحور الرابع: التواصل",
        "titleEn": "Theme 4: Communication",
        "lessons": [
          {
            "id": "eg-kg2-t2-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "المكتبة الإلكترونية للوزارة 2025-2026 + دليل منهج رياض الأطفال (اكتشف/تواصل/Connect Plus)",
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
        "titleAr": "أسرتي",
        "titleEn": "My Family",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u1-l1",
            "titleAr": "حرف الألف (أ)",
            "titleEn": "Letter Alif",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u1-l2",
            "titleAr": "حرف الباء (ب)",
            "titleEn": "Letter Ba",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u1-l3",
            "titleAr": "حرف الميم (م)",
            "titleEn": "Letter Meem",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ar-u1-l4",
            "titleAr": "حرف الراء (ر)",
            "titleEn": "Letter Ra",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u1-l5",
            "titleAr": "حرف الحاء (ح)",
            "titleEn": "Letter Ha",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u1-l6",
            "titleAr": "حرف الفاء (ف)",
            "titleEn": "Letter Fa",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u1-l7",
            "titleAr": "حرف القاف (ق)",
            "titleEn": "Letter Qaf",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u1-l8",
            "titleAr": "حرف التاء (ت)",
            "titleEn": "Letter Ta",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ar-u2",
        "titleAr": "حيواناتي",
        "titleEn": "My Animals",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u2-l1",
            "titleAr": "حرف اللام (ل)",
            "titleEn": "Letter Lam",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u2-l2",
            "titleAr": "حرف السين (س)",
            "titleEn": "Letter Seen",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u2-l3",
            "titleAr": "حرف النون (ن)",
            "titleEn": "Letter Noon",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u2-l4",
            "titleAr": "حرف الخاء (خ)",
            "titleEn": "Letter Kha",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u2-l5",
            "titleAr": "حرف الكاف (ك)",
            "titleEn": "Letter Kaf",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u2-l6",
            "titleAr": "حرف الجيم (ج)",
            "titleEn": "Letter Jeem",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u2-l7",
            "titleAr": "حرف الزاي (ز)",
            "titleEn": "Letter Zay",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ar-u3",
        "titleAr": "أجزاء جسمي",
        "titleEn": "Parts of My Body",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u3-l1",
            "titleAr": "حرف الياء (ي)",
            "titleEn": "Letter Ya",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u3-l2",
            "titleAr": "حرف العين (ع)",
            "titleEn": "Letter Ain",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u3-l3",
            "titleAr": "حرف الشين (ش)",
            "titleEn": "Letter Sheen",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u3-l4",
            "titleAr": "حرف الواو (و)",
            "titleEn": "Letter Waw",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u3-l5",
            "titleAr": "حرف الغين (غ)",
            "titleEn": "Letter Ghain",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u3-l6",
            "titleAr": "حرف الدال (د)",
            "titleEn": "Letter Dal",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u3-l7",
            "titleAr": "حرف الهاء (هـ)",
            "titleEn": "Letter Ha (h)",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ar-u4",
        "titleAr": "مدرستي",
        "titleEn": "My School",
        "lessons": [
          {
            "id": "eg-g1-t1-ar-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification (source duplicates Zay; likely another letter)",
            "status": "needs-verification"
          },
          {
            "id": "eg-g1-t1-ar-u4-l2",
            "titleAr": "حرف الطاء (ط)",
            "titleEn": "Letter Ta (t)",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u4-l3",
            "titleAr": "حرف الصاد (ص)",
            "titleEn": "Letter Sad",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u4-l4",
            "titleAr": "حرف الثاء (ث)",
            "titleEn": "Letter Tha",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u4-l5",
            "titleAr": "حرف الضاد (ض)",
            "titleEn": "Letter Dad",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ar-u4-l6",
            "titleAr": "حرف الذال (ذ)",
            "titleEn": "Letter Dhal",
            "status": "index-only"
          }
        ]
      }
    ],
    "source": {
      "name": "فهرس/ملخص مبني على كتاب الطالب (تلخيص) + المكتبة الإلكترونية للوزارة",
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
        "titleAr": "ماذا أرى؟",
        "titleEn": "What Do I See?",
        "lessons": [
          {
            "id": "eg-g1-t2-ar-u1-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ar-u2",
        "titleAr": "أخلاق جميلة",
        "titleEn": "Beautiful Morals",
        "lessons": [
          {
            "id": "eg-g1-t2-ar-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g1-t2-ar-u3",
        "titleAr": "في السوق",
        "titleEn": "At the Market",
        "lessons": [
          {
            "id": "eg-g1-t2-ar-u3-l1",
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
        "titleAr": "الأعداد حتى ١٠",
        "titleEn": "Numbers up to 10",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u1-l1",
            "titleAr": "الأعداد من ١ إلى ٥",
            "titleEn": "Numbers 1 to 5",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u1-l2",
            "titleAr": "ما مكونات العدد ٥؟",
            "titleEn": "What Makes 5?",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u1-l3",
            "titleAr": "الأعداد من ٦ إلى ١٠",
            "titleEn": "Numbers 6 to 10",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-ma-u1-l4",
            "titleAr": "ما مكونات العدد ١٠؟",
            "titleEn": "What Makes 10?",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u1-l5",
            "titleAr": "المقارنة بين الأعداد حتى ١٠",
            "titleEn": "Comparing Numbers up to 10",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u1-l6",
            "titleAr": "ترتيب الأعداد حتى ١٠",
            "titleEn": "Ordering Numbers up to 10",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u1-l7",
            "titleAr": "واحد أكثر أو واحد أقل",
            "titleEn": "One More or One Less",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u2",
        "titleAr": "ما هو الموقع؟",
        "titleEn": "What Is the Position?",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u2-l1",
            "titleAr": "حدد الموقع",
            "titleEn": "Identify the Position",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u2-l2",
            "titleAr": "أين هو؟",
            "titleEn": "Where Is It?",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u3",
        "titleAr": "الجمع",
        "titleEn": "Addition",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u3-l1",
            "titleAr": "الجمع (الجزء الأول)",
            "titleEn": "Addition Part 1",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u3-l2",
            "titleAr": "الجمع (الجزء الثاني)",
            "titleEn": "Addition Part 2",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u3-l3",
            "titleAr": "الجمع مع العدد صفر",
            "titleEn": "Adding Zero",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u3-l4",
            "titleAr": "مسائل الجمع",
            "titleEn": "Addition Problems",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u4",
        "titleAr": "الطرح",
        "titleEn": "Subtraction",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u4-l1",
            "titleAr": "الطرح (الجزء الأول)",
            "titleEn": "Subtraction Part 1",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u4-l2",
            "titleAr": "الطرح (الجزء الثاني)",
            "titleEn": "Subtraction Part 2",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u4-l3",
            "titleAr": "الطرح مع العدد صفر",
            "titleEn": "Subtracting Zero",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u4-l4",
            "titleAr": "مسائل الطرح",
            "titleEn": "Subtraction Problems",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u4-l5",
            "titleAr": "الجمع والطرح معًا",
            "titleEn": "Addition and Subtraction Together",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u5",
        "titleAr": "مقارنة الأطوال",
        "titleEn": "Comparing Lengths",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u5-l1",
            "titleAr": "أيهما أطول؟",
            "titleEn": "Which Is Longer?",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u5-l2",
            "titleAr": "كيف يمكننا القياس؟",
            "titleEn": "How Can We Measure?",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u5-l3",
            "titleAr": "هيا نقارن الأطوال",
            "titleEn": "Let's Compare Lengths",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u6",
        "titleAr": "تمثيل البيانات",
        "titleEn": "Representing Data",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u6-l1",
            "titleAr": "تمثيل البيانات بالصور",
            "titleEn": "Pictographs",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u6-l2",
            "titleAr": "ما نتعلمه من النتائج",
            "titleEn": "What We Learn from Results",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u6-l3",
            "titleAr": "هيا نقارن النتائج",
            "titleEn": "Let's Compare Results",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u7",
        "titleAr": "الأعداد الأكبر من ١٠",
        "titleEn": "Numbers Greater than 10",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u7-l1",
            "titleAr": "الأعداد حتى ٢٠",
            "titleEn": "Numbers up to 20",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u7-l2",
            "titleAr": "عشرة وعدد ما",
            "titleEn": "Ten and Some More",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u7-l3",
            "titleAr": "خط الأعداد",
            "titleEn": "The Number Line",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u7-l4",
            "titleAr": "المقارنة بين الأعداد حتى ٢٠",
            "titleEn": "Comparing up to 20",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u7-l5",
            "titleAr": "ترتيب الأعداد حتى ٢٠",
            "titleEn": "Ordering up to 20",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u7-l6",
            "titleAr": "واحد أكثر أو واحد أقل",
            "titleEn": "One More or One Less",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u8",
        "titleAr": "قراءة الساعة",
        "titleEn": "Reading the Clock",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u8-l1",
            "titleAr": "قراءة الوقت على الساعة",
            "titleEn": "Telling Time",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-ma-u9",
        "titleAr": "العمليات التي تتضمن ٣ أعداد",
        "titleEn": "Operations with 3 Numbers",
        "lessons": [
          {
            "id": "eg-g1-t1-ma-u9-l1",
            "titleAr": "جمع ثلاثة أعداد",
            "titleEn": "Adding Three Numbers",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u9-l2",
            "titleAr": "طرح ثلاثة أعداد",
            "titleEn": "Subtracting Three Numbers",
            "status": "index-only"
          },
          {
            "id": "eg-g1-t1-ma-u9-l3",
            "titleAr": "جمع وطرح معًا",
            "titleEn": "Adding and Subtracting Together",
            "status": "index-only"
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
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g1-t2-ma-u1-l1",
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
        "titleAr": "مرحبًا بي في مدرستي",
        "titleEn": "Welcome to My School",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u1-l1",
            "titleAr": "التحيات",
            "titleEn": "Greetings",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u1-l2",
            "titleAr": "صوتيات حرف Tt",
            "titleEn": "Phonics: Letter Tt",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u1-l3",
            "titleAr": "حول فصلي",
            "titleEn": "Around My Classroom",
            "status": "complete"
          },
          {
            "id": "eg-g1-t1-en-u1-l4",
            "titleAr": "صوتيات حرف Ii",
            "titleEn": "Phonics: Letter Ii",
            "status": "index-only"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u2",
        "titleAr": "حديقة الألوان والأشكال",
        "titleEn": "The Garden of Colors and Shapes",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u2-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u3",
        "titleAr": "أحب عائلتي",
        "titleEn": "I Love My Family",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u3-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      },
      {
        "id": "eg-g1-t1-en-u4",
        "titleAr": "جسمي وحواسي",
        "titleEn": "My Body and My Senses",
        "lessons": [
          {
            "id": "eg-g1-t1-en-u4-l1",
            "titleAr": "يحتاج تحقق من الكتاب الرسمي",
            "titleEn": "Needs verification from the official textbook",
            "status": "needs-verification"
          }
        ]
      }
    ],
    "source": {
      "name": "English Primary (developed 2025/2026) scope-and-sequence summary + MOE e-library",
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
        "titleAr": "يحتاج تحقق من الكتاب الرسمي",
        "titleEn": "Needs verification from the official textbook",
        "lessons": [
          {
            "id": "eg-g1-t2-en-u1-l1",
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
