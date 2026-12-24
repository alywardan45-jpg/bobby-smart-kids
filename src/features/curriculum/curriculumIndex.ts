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
