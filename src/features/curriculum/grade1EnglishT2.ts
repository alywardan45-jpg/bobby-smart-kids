/**
 * Grade 1 English, Term 2 (Egyptian developed English curriculum 2025/2026).
 * 12 original lessons across 6 units (My Week, Feelings, Seasons, My House,
 * Neighborhood, and an original sharing-and-friendship story written for
 * Bobby Smart Kids; no textbook text is copied).
 */
import { buildLesson, type LessonSpec } from "./grade1Builder";
import type { CurriculumLesson } from "./types";

const SPECS: LessonSpec[] = [
  {
    "id": "eg-g1-t2-en-u1-l1",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u1",
    "unitTitleAr": "الوحدة الأولى: أسبوعي",
    "unitTitleEn": "Unit 1: My Week",
    "order": 1,
    "titleAr": "أيام الأسبوع",
    "titleEn": "Days of the Week",
    "emoji": "📅",
    "introAr": "أنا بوبي! هيا نتعلم أيام الأسبوع بالإنجليزية ونقول ما اليوم اليوم.",
    "introEn": "I'm Bobby! Let's learn the days of the week in English and say what day it is today.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "في الأسبوع سبعة أيام. نبدأ بالسبت وننتهي بالجمعة، وكل يوم جديد فرصة للعب والتعلم. Saturday = السبت 📅، Sunday = الأحد 🎒، Monday = الاثنين 📚، Tuesday = الثلاثاء ✏️، Wednesday = الأربعاء 🎨، Thursday = الخميس ⚽، Friday = الجمعة 🌙، today = اليوم ☀️.",
        "There are seven days in a week. We start with Saturday and finish with Friday, and every new day is a chance to play and learn. Saturday 📅, Sunday 🎒, Monday 📚, Tuesday ✏️, Wednesday 🎨, Thursday ⚽, Friday 🌙, today ☀️.",
        "📅 Saturday — 🎒 Sunday — 📚 Monday",
        "📅 Saturday — 🎒 Sunday — 📚 Monday"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نسأل عن اليوم: What day is it today? ونجيب: It's Monday. أو نقول: Today is Friday. لاحظ أن أسماء الأيام تبدأ دائمًا بحرف كبير.",
        "We ask about the day: What day is it today? We answer: It's Monday. Or we say: Today is Friday. Notice that day names always start with a capital letter.",
        "What day is it today? — It's Sunday. 🎒",
        "What day is it today? — It's Sunday."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "حرف Ww يصدر صوت «و». نسمعه في watch (ساعة يد ⌚) وwater (ماء 💧) وweek (أسبوع 📅). قل مع بوبي: Ww — watch, water!",
        "The letter Ww makes the /w/ sound. We hear it in watch ⌚, water 💧 and week 📅. Say with Bobby: Ww — watch, water!",
        "Ww: watch ⌚ — water 💧 — week 📅",
        "Ww: watch — water — week"
      ]
    ],
    "summaryAr": "تعلمنا أيام الأسبوع السبعة من Saturday إلى Friday، وسؤال What day is it today? وحرف Ww.",
    "summaryEn": "We learned the seven days from Saturday to Friday, the question What day is it today?, and the letter Ww.",
    "keywordsAr": [
      "أيام الأسبوع",
      "Saturday",
      "Friday",
      "today",
      "What day is it today?",
      "حرف Ww"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: Saturday وSunday وMonday وTuesday.",
      "أن يستخدم التلميذ نمط الجملة: What day is it today? — It's Monday.",
      "أن يجيب التلميذ عن سؤال: What day is it today? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «أيام الأسبوع» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يعرض المعلم تقويمًا كبيرًا ويشير إلى اليوم الحالي ويسأل بالإنجليزية: What day is it today? ثم يردد الأطفال أسماء الأيام مع التصفيق.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: Saturday وSunday وMonday وTuesday، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: What day is it today? — It's Monday. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "لعبة ترتيب بطاقات الأيام على السبورة من Saturday إلى Friday في سباق بين فريقين."
    ],
    "solvedExamplesAr": [
      "What day is it today? — It's Saturday. (ما اليوم اليوم؟ — إنه السبت.)",
      "Today is Friday. (اليوم هو الجمعة.)",
      "Ww: watch ⌚, water 💧 (حرف Ww في ساعة يد وماء)"
    ],
    "dailyLifeAr": [
      "يقول الطفل اسم اليوم بالإنجليزية عند الاستيقاظ.",
      "يشير الطفل إلى اليوم في تقويم البيت ويقوله بالإنجليزية.",
      "يخبر الطفل أسرته بيوم الإجازة: Today is Friday."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «أيام الأسبوع» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: What day is it today?",
      "قل جملة كاملة من الدرس مثل: What day is it today? — It's Monday."
    ],
    "classActivitiesAr": [
      "لعبة ترتيب بطاقات الأيام على السبورة من Saturday إلى Friday في سباق بين فريقين.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين Tuesday وThursday لتشابه بدايتهما.",
      "نسيان الحرف الكبير في بداية أسماء الأيام.",
      "نطق Wednesday بحروفها كلها بدل نطقها المختصر الشائع."
    ],
    "remediationAr": [
      "ربط Tuesday بصورة قلم وThursday بصورة كرة وترديدهما متقابلين.",
      "تلوين الحرف الأول من كل يوم بلون مختلف في البطاقات.",
      "ترديد Wednesday بإيقاع قصير: Wed-nes-day مع التصفيق."
    ],
    "homeworkAr": "قل لأسرتك كل صباح: Today is... مع اسم اليوم بالإنجليزية، ولوّن بطاقة حرف Ww وكلمتي watch وwater.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «أيام الأسبوع» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: What day is it today?",
      "أكمل الجملة من الدرس وقلها كاملة: What day is it today? — It's Monday."
    ],
    "modelAnswersAr": [
      "Saturday — Sunday — Monday",
      "What day is it today? — It's Saturday. (ما اليوم اليوم؟ — إنه السبت.)",
      "What day is it today? — It's Monday."
    ],
    "exercises": [
      [
        "matching",
        "صل: 📅 «السبت» بالإنجليزية هي...",
        "Match: 📅 in English is...",
        [
          "الأحد",
          "السبت",
          "الاثنين"
        ],
        [
          "Sunday",
          "Saturday",
          "Monday"
        ],
        1,
        "كلمة Saturday تعني السبت.",
        "Saturday means السبت.",
        "easy"
      ],
      [
        "fill",
        "أكمل: Today is ____. (اليوم هو الجمعة)",
        "Complete: Today is ____. (Friday)",
        [
          "الجمعة",
          "السبت",
          "الأحد"
        ],
        [
          "Friday",
          "Saturday",
          "Sunday"
        ],
        0,
        "Friday تعني الجمعة.",
        "Friday means الجمعة.",
        "easy"
      ],
      [
        "mcq",
        "ما اليوم الذي يأتي بعد Saturday؟",
        "Which day comes after Saturday?",
        [
          "الجمعة",
          "الخميس",
          "الأحد"
        ],
        [
          "Friday",
          "Thursday",
          "Sunday"
        ],
        2,
        "بعد السبت يأتي الأحد Sunday.",
        "Sunday comes after Saturday.",
        "medium"
      ],
      [
        "true-false",
        "يوم Friday هو آخر أيام الأسبوع في ترتيبنا.",
        "Friday is the last day in our week order.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "نبدأ بالسبت وننتهي بالجمعة.",
        "We start with Saturday and finish with Friday.",
        "easy"
      ],
      [
        "order",
        "رتّب الأيام: Monday ، Saturday ، Sunday",
        "Order the days: Monday, Saturday, Sunday",
        [
          "الأحد، السبت، الاثنين",
          "السبت، الأحد، الاثنين",
          "الاثنين، الأحد، السبت"
        ],
        [
          "Sunday, Saturday, Monday",
          "Saturday, Sunday, Monday",
          "Monday, Sunday, Saturday"
        ],
        1,
        "الترتيب الصحيح: Saturday ثم Sunday ثم Monday.",
        "The correct order is Saturday, Sunday, Monday.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بحرف Ww؟",
        "Which word starts with Ww?",
        [
          "ماء",
          "يوم",
          "جمعة"
        ],
        [
          "water",
          "day",
          "Friday"
        ],
        0,
        "كلمة water تبدأ بحرف Ww.",
        "The word water starts with Ww.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة Monday؟ 📚",
        "What does Monday mean? 📚",
        [
          "السبت",
          "الأحد",
          "الاثنين"
        ],
        [
          "Saturday",
          "Sunday",
          "Monday"
        ],
        2,
        "كلمة Monday تعني الاثنين.",
        "Monday means الاثنين.",
        "easy"
      ],
      [
        "fill",
        "أكمل: What ____ is it today?",
        "Complete: What ____ is it today?",
        [
          "ماء",
          "يوم",
          "ساعة"
        ],
        [
          "water",
          "day",
          "watch"
        ],
        1,
        "نسأل عن اليوم بكلمة day.",
        "We ask about the day with the word day.",
        "medium"
      ],
      [
        "mcq",
        "كم عدد أيام الأسبوع؟",
        "How many days are in a week?",
        [
          "سبعة",
          "خمسة",
          "عشرة"
        ],
        [
          "Seven",
          "Five",
          "Ten"
        ],
        0,
        "في الأسبوع سبعة أيام.",
        "There are seven days in a week.",
        "medium"
      ],
      [
        "true-false",
        "يوم Monday يأتي قبل Sunday.",
        "Monday comes before Sunday.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "الترتيب: Saturday ثم Sunday ثم Monday.",
        "The order is Saturday, then Sunday, then Monday.",
        "easy"
      ],
      [
        "matching",
        "صل: 🎨 «الأربعاء» بالإنجليزية هي...",
        "Match: 🎨 in English is...",
        [
          "السبت",
          "الأربعاء",
          "الأحد"
        ],
        [
          "Saturday",
          "Wednesday",
          "Sunday"
        ],
        1,
        "كلمة Wednesday تعني الأربعاء.",
        "Wednesday means الأربعاء.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «اليوم»؟ ☀️",
        "Which English word means اليوم? ☀️",
        [
          "السبت",
          "الأحد",
          "اليوم"
        ],
        [
          "Saturday",
          "Sunday",
          "today"
        ],
        2,
        "كلمة today تعني اليوم.",
        "today means اليوم.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u1-l2",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u1",
    "unitTitleAr": "الوحدة الأولى: أسبوعي",
    "unitTitleEn": "Unit 1: My Week",
    "order": 2,
    "titleAr": "يومي ووجباتي",
    "titleEn": "My Day and Meals",
    "emoji": "🍳",
    "introAr": "أنا بوبي! هيا نتكلم عن يومنا: نستيقظ ونأكل ونلعب ثم ننام.",
    "introEn": "I'm Bobby! Let's talk about our day: we get up, eat, play and then sleep.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "نأكل ثلاث وجبات في اليوم: الفطور في الصباح، والغداء في منتصف اليوم، والعشاء في المساء. breakfast = الفطور 🍳، lunch = الغداء 🍲، dinner = العشاء 🍽️، get up = أستيقظ 🌅، eat = آكل 🍎، play = ألعب ⚽، sleep = أنام 😴، morning = الصباح ☀️، night = الليل 🌙.",
        "We eat three meals a day: breakfast in the morning, lunch in the middle of the day, and dinner in the evening. breakfast 🍳, lunch 🍲, dinner 🍽️, get up 🌅, eat 🍎, play ⚽, sleep 😴, morning ☀️, night 🌙.",
        "🍳 breakfast — 🍲 lunch — 🍽️ dinner",
        "🍳 breakfast — 🍲 lunch — 🍽️ dinner"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نتكلم عن يومنا بجمل قصيرة تبدأ بـ I: أقول I get up في الصباح، وI eat breakfast، وI play مع أصدقائي، وI sleep في الليل.",
        "We talk about our day with short sentences starting with I: I get up in the morning, I eat breakfast, I play with my friends, and I sleep at night.",
        "I get up 🌅 — I eat breakfast 🍳 — I play ⚽ — I sleep 😴",
        "I get up — I eat breakfast — I play — I sleep"
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "هيا نتكلم! مثّل كل فعل بجسمك وقل الجملة: I get up! I eat! I play! I sleep! الحركة تساعدنا على تذكر الكلمات.",
        "Let's speak! Act out each verb with your body and say the sentence: I get up! I eat! I play! I sleep! Moving helps us remember the words.",
        "قل ومثّل: I play! ⚽",
        "Say and act: I play!"
      ]
    ],
    "summaryAr": "تعلمنا وجبات اليوم breakfast وlunch وdinner، وأفعال يومنا: get up وeat وplay وsleep.",
    "summaryEn": "We learned the meals breakfast, lunch and dinner, and our daily verbs: get up, eat, play and sleep.",
    "keywordsAr": [
      "breakfast",
      "lunch",
      "dinner",
      "get up",
      "eat",
      "play",
      "sleep",
      "يومي"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: breakfast وlunch وdinner وget up.",
      "أن يستخدم التلميذ نمط الجملة: I get up. I eat breakfast. I play. I sleep.",
      "أن يجيب التلميذ عن سؤال: What do you eat in the morning? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «يومي ووجباتي» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يمثل المعلم الاستيقاظ والتثاؤب ويقول: I get up! ثم يمثل الأكل ويسأل الأطفال ماذا يأكلون في الصباح.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: breakfast وlunch وdinner وget up، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: I get up. I eat breakfast. I play. I sleep. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "لعبة التمثيل الصامت: يمثل طفل فعلًا من أفعال اليوم ويخمن زملاؤه الجملة بالإنجليزية."
    ],
    "solvedExamplesAr": [
      "I eat breakfast in the morning. (آكل الفطور في الصباح.)",
      "I play with my friends. (ألعب مع أصدقائي.)",
      "I sleep at night. (أنام في الليل.)"
    ],
    "dailyLifeAr": [
      "يقول الطفل I eat breakfast وهو يتناول فطوره.",
      "يخبر الطفل أسرته بما يفعله: I play!",
      "يقول الطفل I sleep قبل الذهاب إلى النوم."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «يومي ووجباتي» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: What do you eat in the morning?",
      "قل جملة كاملة من الدرس مثل: I get up. I eat breakfast. I play. I sleep."
    ],
    "classActivitiesAr": [
      "لعبة التمثيل الصامت: يمثل طفل فعلًا من أفعال اليوم ويخمن زملاؤه الجملة بالإنجليزية.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين lunch وdinner.",
      "قول I sleep في الصباح بدل I get up.",
      "نسيان كلمة I في بداية الجملة."
    ],
    "remediationAr": [
      "ربط كل وجبة بصورة شمس في موضعها: صباح ومنتصف يوم ومساء.",
      "تمثيل الأفعال الأربعة بالحركات مع الترديد الجماعي.",
      "بطاقة جملة تبدأ بـ I كبيرة يضعها الطفل قبل كل فعل."
    ],
    "homeworkAr": "ارسم وجباتك الثلاث واكتب تحت كل رسمة breakfast أو lunch أو dinner، وقل جمل يومك لأسرتك.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «يومي ووجباتي» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: What do you eat in the morning?",
      "أكمل الجملة من الدرس وقلها كاملة: I get up. I eat breakfast. I play. I sleep."
    ],
    "modelAnswersAr": [
      "breakfast — lunch — dinner",
      "I eat breakfast in the morning. (آكل الفطور في الصباح.)",
      "I get up. I eat breakfast. I play. I sleep."
    ],
    "exercises": [
      [
        "matching",
        "صل: 🍳 «الفطور» بالإنجليزية هي...",
        "Match: 🍳 in English is...",
        [
          "الغداء",
          "الفطور",
          "العشاء"
        ],
        [
          "lunch",
          "breakfast",
          "dinner"
        ],
        1,
        "كلمة breakfast تعني الفطور.",
        "breakfast means الفطور.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I eat ____ in the morning.",
        "Complete: I eat ____ in the morning.",
        [
          "الفطور",
          "العشاء",
          "الغداء"
        ],
        [
          "breakfast",
          "dinner",
          "lunch"
        ],
        0,
        "نأكل الفطور breakfast في الصباح.",
        "We eat breakfast in the morning.",
        "easy"
      ],
      [
        "mcq",
        "متى نأكل lunch؟",
        "When do we eat lunch?",
        [
          "في الليل",
          "قبل النوم مباشرة",
          "في منتصف اليوم"
        ],
        [
          "At night",
          "Just before sleep",
          "In the middle of the day"
        ],
        2,
        "الغداء lunch في منتصف اليوم.",
        "Lunch is in the middle of the day.",
        "medium"
      ],
      [
        "true-false",
        "نأكل breakfast في الصباح.",
        "We eat breakfast in the morning.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "الفطور هو وجبة الصباح.",
        "Breakfast is the morning meal.",
        "easy"
      ],
      [
        "order",
        "رتّب يومك: play ، get up ، eat breakfast",
        "Order your day: play, get up, eat breakfast",
        [
          "ألعب، أستيقظ، آكل الفطور",
          "أستيقظ، آكل الفطور، ألعب",
          "آكل الفطور، ألعب، أستيقظ"
        ],
        [
          "play, get up, eat breakfast",
          "get up, eat breakfast, play",
          "eat breakfast, play, get up"
        ],
        1,
        "نستيقظ أولًا ثم نأكل الفطور ثم نلعب.",
        "We get up first, then eat breakfast, then play.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت b؟",
        "Which word starts with the b sound?",
        [
          "الفطور",
          "أنام",
          "ألعب"
        ],
        [
          "breakfast",
          "sleep",
          "play"
        ],
        0,
        "كلمة breakfast تبدأ بصوت b.",
        "Breakfast starts with the b sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة dinner؟ 🍽️",
        "What does dinner mean? 🍽️",
        [
          "الفطور",
          "الغداء",
          "العشاء"
        ],
        [
          "breakfast",
          "lunch",
          "dinner"
        ],
        2,
        "كلمة dinner تعني العشاء.",
        "dinner means العشاء.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I ____ at night. 😴",
        "Complete: I ____ at night. 😴",
        [
          "ألعب",
          "أنام",
          "آكل"
        ],
        [
          "play",
          "sleep",
          "eat"
        ],
        1,
        "ننام sleep في الليل.",
        "We sleep at night.",
        "medium"
      ],
      [
        "mcq",
        "ماذا تفعل في الصباح أولًا؟",
        "What do you do first in the morning?",
        [
          "أستيقظ",
          "أنام",
          "آكل العشاء"
        ],
        [
          "I get up",
          "I sleep",
          "I eat dinner"
        ],
        0,
        "أول شيء في الصباح: I get up.",
        "First in the morning: I get up.",
        "medium"
      ],
      [
        "true-false",
        "نأكل dinner عند الاستيقاظ في الصباح.",
        "We eat dinner when we get up in the morning.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "العشاء dinner وجبة المساء، والفطور وجبة الصباح.",
        "Dinner is the evening meal; breakfast is the morning meal.",
        "easy"
      ],
      [
        "matching",
        "صل: 🍎 «آكل» بالإنجليزية هي...",
        "Match: 🍎 in English is...",
        [
          "الفطور",
          "آكل",
          "الغداء"
        ],
        [
          "breakfast",
          "eat",
          "lunch"
        ],
        1,
        "كلمة eat تعني آكل.",
        "eat means آكل.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «الليل»؟ 🌙",
        "Which English word means الليل? 🌙",
        [
          "الفطور",
          "الغداء",
          "الليل"
        ],
        [
          "breakfast",
          "lunch",
          "night"
        ],
        2,
        "كلمة night تعني الليل.",
        "night means الليل.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u2-l1",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u2",
    "unitTitleAr": "الوحدة الثانية: المشاعر",
    "unitTitleEn": "Unit 2: Feelings — How Do You Feel?",
    "order": 3,
    "titleAr": "المشاعر",
    "titleEn": "Feelings",
    "emoji": "😊",
    "introAr": "أنا بوبي! اليوم نتعلم كيف نقول مشاعرنا بالإنجليزية ونرسمها على وجوهنا.",
    "introEn": "I'm Bobby! Today we learn to say our feelings in English and show them on our faces.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "مشاعرنا تتغير خلال اليوم، وكل شعور له وجه وكلمة. كل المشاعر طبيعية، والمهم أن نعبر عنها بالكلمات. happy = سعيد 😊، sad = حزين 😢، angry = غاضب 😠، tired = متعب 😴، scared = خائف 😨، surprised = متفاجئ 😲.",
        "Our feelings change during the day, and every feeling has a face and a word. All feelings are normal; what matters is saying them with words. happy 😊, sad 😢, angry 😠, tired 😴, scared 😨, surprised 😲.",
        "😊 happy — 😢 sad — 😠 angry",
        "😊 happy — 😢 sad — 😠 angry"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نقول شعورنا بجملة قصيرة: I am happy. وإذا كنت متعبًا قل: I am tired. جرّب أن تقول شعورك الآن!",
        "We say our feeling with a short sentence: I am happy. If you are tired, say: I am tired. Try saying your feeling now!",
        "I am happy 😊 — I am tired 😴",
        "I am happy — I am tired"
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "هيا نتكلم بوجوهنا! اعرض وجهًا سعيدًا وقل I am happy، ثم وجهًا متفاجئًا وقل I am surprised. كلمة happy تبدأ بصوت h.",
        "Let's speak with our faces! Show a happy face and say I am happy, then a surprised face and say I am surprised. Happy starts with the h sound.",
        "😲 I am surprised!",
        "I am surprised!"
      ]
    ],
    "summaryAr": "تعلمنا كلمات المشاعر: happy وsad وangry وtired وscared وsurprised، وجملة I am...",
    "summaryEn": "We learned the feeling words happy, sad, angry, tired, scared and surprised, and the sentence I am...",
    "keywordsAr": [
      "happy",
      "sad",
      "angry",
      "tired",
      "scared",
      "surprised",
      "I am",
      "المشاعر"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: happy وsad وangry وtired.",
      "أن يستخدم التلميذ نمط الجملة: I am happy. / I am tired.",
      "أن يجيب التلميذ عن سؤال: How are you today? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «المشاعر» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يعرض المعلم وجوهًا مرسومة بمشاعر مختلفة ويقلدها بوجهه، ويخمن الأطفال الشعور قبل سماع الكلمة الإنجليزية.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: happy وsad وangry وtired، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: I am happy. / I am tired. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "لعبة المرآة: يرسم طفل شعورًا بوجهه ويقول زميله الجملة I am... بالإنجليزية."
    ],
    "solvedExamplesAr": [
      "I am happy. 😊 (أنا سعيد.)",
      "I am sad. 😢 (أنا حزين.)",
      "I am surprised! 😲 (أنا متفاجئ!)"
    ],
    "dailyLifeAr": [
      "يقول الطفل I am happy عندما يلعب مع أسرته.",
      "يعبر الطفل عن تعبه بكلمة tired بدل البكاء.",
      "يصف الطفل شعور شخصية في قصة قبل النوم."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «المشاعر» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: How are you today?",
      "قل جملة كاملة من الدرس مثل: I am happy. / I am tired."
    ],
    "classActivitiesAr": [
      "لعبة المرآة: يرسم طفل شعورًا بوجهه ويقول زميله الجملة I am... بالإنجليزية.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين scared وsurprised.",
      "قول I happy دون am.",
      "نطق angry بصعوبة وحذف آخرها."
    ],
    "remediationAr": [
      "مقارنة وجهي الخوف والمفاجأة جنبًا إلى جنب مع التمثيل.",
      "ترديد I am كوحدة واحدة قبل كل شعور مع إشارة لليد.",
      "تقطيع angry إلى مقطعين: an-gry مع التصفيق."
    ],
    "homeworkAr": "ارسم ثلاثة وجوه بمشاعر مختلفة واكتب تحت كل وجه كلمته بالإنجليزية، وقل لأسرتك: I am happy.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «المشاعر» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: How are you today?",
      "أكمل الجملة من الدرس وقلها كاملة: I am happy. / I am tired."
    ],
    "modelAnswersAr": [
      "happy — sad — angry",
      "I am happy. 😊 (أنا سعيد.)",
      "I am happy. / I am tired."
    ],
    "exercises": [
      [
        "matching",
        "صل: 😊 «سعيد» بالإنجليزية هي...",
        "Match: 😊 in English is...",
        [
          "حزين",
          "سعيد",
          "غاضب"
        ],
        [
          "sad",
          "happy",
          "angry"
        ],
        1,
        "كلمة happy تعني سعيد.",
        "happy means سعيد.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I am ____. 😊",
        "Complete: I am ____. 😊",
        [
          "سعيد",
          "حزين",
          "غاضب"
        ],
        [
          "happy",
          "sad",
          "angry"
        ],
        0,
        "الوجه المبتسم يعني happy.",
        "The smiling face means happy.",
        "easy"
      ],
      [
        "mcq",
        "صديقك يبكي 😢. كيف يشعر؟",
        "Your friend is crying 😢. How does he feel?",
        [
          "سعيد",
          "غاضب",
          "حزين"
        ],
        [
          "Happy",
          "Angry",
          "Sad"
        ],
        2,
        "البكاء علامة الحزن sad.",
        "Crying is a sign of feeling sad.",
        "medium"
      ],
      [
        "true-false",
        "الوجه 😠 يعني angry.",
        "The face 😠 means angry.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "هذا وجه الغضب angry.",
        "This is the angry face.",
        "easy"
      ],
      [
        "order",
        "رتّب الكلمات حسب الوجوه: 😊 ثم 😢 ثم 😠",
        "Order the words by the faces: 😊 then 😢 then 😠",
        [
          "حزين، سعيد، غاضب",
          "سعيد، حزين، غاضب",
          "غاضب، حزين، سعيد"
        ],
        [
          "sad, happy, angry",
          "happy, sad, angry",
          "angry, sad, happy"
        ],
        1,
        "الوجوه بالترتيب: happy ثم sad ثم angry.",
        "The faces in order are happy, sad, angry.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت h؟",
        "Which word starts with the h sound?",
        [
          "سعيد",
          "حزين",
          "متعب"
        ],
        [
          "happy",
          "sad",
          "tired"
        ],
        0,
        "كلمة happy تبدأ بصوت h.",
        "Happy starts with the h sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة angry؟ 😠",
        "What does angry mean? 😠",
        [
          "سعيد",
          "حزين",
          "غاضب"
        ],
        [
          "happy",
          "sad",
          "angry"
        ],
        2,
        "كلمة angry تعني غاضب.",
        "angry means غاضب.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I am ____. 😴",
        "Complete: I am ____. 😴",
        [
          "سعيد",
          "متعب",
          "متفاجئ"
        ],
        [
          "happy",
          "tired",
          "surprised"
        ],
        1,
        "وجه النوم يعني tired أي متعب.",
        "The sleepy face means tired.",
        "medium"
      ],
      [
        "mcq",
        "سمعت صوتًا عاليًا فجأة 😨. كيف تشعر؟",
        "You hear a loud sound suddenly 😨. How do you feel?",
        [
          "خائف",
          "متعب",
          "سعيد"
        ],
        [
          "Scared",
          "Tired",
          "Happy"
        ],
        0,
        "الصوت المفاجئ المخيف يجعلنا scared.",
        "A sudden scary sound makes us scared.",
        "medium"
      ],
      [
        "true-false",
        "الوجه 😊 يعني sad.",
        "The face 😊 means sad.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "الوجه المبتسم يعني happy لا sad.",
        "The smiling face means happy, not sad.",
        "easy"
      ],
      [
        "matching",
        "صل: 😨 «خائف» بالإنجليزية هي...",
        "Match: 😨 in English is...",
        [
          "سعيد",
          "خائف",
          "حزين"
        ],
        [
          "happy",
          "scared",
          "sad"
        ],
        1,
        "كلمة scared تعني خائف.",
        "scared means خائف.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «متفاجئ»؟ 😲",
        "Which English word means متفاجئ? 😲",
        [
          "سعيد",
          "حزين",
          "متفاجئ"
        ],
        [
          "happy",
          "sad",
          "surprised"
        ],
        2,
        "كلمة surprised تعني متفاجئ.",
        "surprised means متفاجئ.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u2-l2",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u2",
    "unitTitleAr": "الوحدة الثانية: المشاعر",
    "unitTitleEn": "Unit 2: Feelings — How Do You Feel?",
    "order": 4,
    "titleAr": "كيف تشعر؟",
    "titleEn": "How Do You Feel?",
    "emoji": "💬",
    "introAr": "أنا بوبي! هيا نسأل أصدقاءنا عن مشاعرهم ونتعلم كلمات he وshe وwe وthey.",
    "introEn": "I'm Bobby! Let's ask our friends how they feel and learn the words he, she, we and they.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "نستخدم he للولد، وshe للبنت، وit للشيء أو الحيوان، وwe عندما نتكلم عن أنفسنا مع غيرنا، وthey عن مجموعة أخرى. he = هو 👦، she = هي 👧، it = هو/هي لغير العاقل 🧸، we = نحن 👧👦، they = هم 👨‍👩‍👧‍👦، box = صندوق 📦، six = ستة 6️⃣، mix = يخلط 🥣.",
        "We use he for a boy, she for a girl, it for a thing or animal, we for ourselves with others, and they for another group. he 👦, she 👧, it 🧸, we 👧👦, they 👨‍👩‍👧‍👦, box 📦, six 6️⃣, mix 🥣.",
        "👦 he — 👧 she — 🧸 it",
        "👦 he — 👧 she — 🧸 it"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نسأل: How do you feel? ونجيب: I feel happy. ونصف غيرنا: He is tired. She is happy. We are friends. They are happy.",
        "We ask: How do you feel? We answer: I feel happy. We describe others: He is tired. She is happy. We are friends. They are happy.",
        "How do you feel? — I feel happy. 😊",
        "How do you feel? — I feel happy."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "حرف Xx نسمعه في آخر كلمات مثل box 📦 وsix 6️⃣ وmix 🥣، وصوته «كس». قل مع بوبي: box, six, mix!",
        "We hear the letter Xx at the end of words like box 📦, six 6️⃣ and mix 🥣. It sounds like /ks/. Say with Bobby: box, six, mix!",
        "Xx: box 📦 — six 6️⃣ — mix 🥣",
        "Xx: box — six — mix"
      ]
    ],
    "summaryAr": "تعلمنا سؤال How do you feel? والضمائر he وshe وit وwe وthey، وحرف Xx في box وsix وmix.",
    "summaryEn": "We learned How do you feel?, the pronouns he, she, it, we and they, and the letter Xx in box, six and mix.",
    "keywordsAr": [
      "How do you feel?",
      "he",
      "she",
      "it",
      "we",
      "they",
      "حرف Xx",
      "box"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: he وshe وit وwe.",
      "أن يستخدم التلميذ نمط الجملة: How do you feel? — I feel happy. He is tired.",
      "أن يجيب التلميذ عن سؤال: How do you feel? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «كيف تشعر؟» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يسأل المعلم دمية بوبي: How do you feel? ويجيب بصوت الدمية I feel happy، ثم يسأل الأطفال واحدًا واحدًا.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: he وshe وit وwe، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: How do you feel? — I feel happy. He is tired. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "سلسلة الأسئلة: يسأل كل طفل زميله How do you feel? ويجيب الزميل ثم يسأل غيره."
    ],
    "solvedExamplesAr": [
      "How do you feel? — I feel happy. (كيف تشعر؟ — أشعر بالسعادة.)",
      "She is happy. 👧 (هي سعيدة.)",
      "They are friends. (هم أصدقاء.)"
    ],
    "dailyLifeAr": [
      "يسأل الطفل أخاه How do you feel? في البيت.",
      "يصف الطفل أفراد أسرته بـhe وshe.",
      "يعد الطفل ستة أشياء ويقول six."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «كيف تشعر؟» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: How do you feel?",
      "قل جملة كاملة من الدرس مثل: How do you feel? — I feel happy. He is tired."
    ],
    "classActivitiesAr": [
      "سلسلة الأسئلة: يسأل كل طفل زميله How do you feel? ويجيب الزميل ثم يسأل غيره.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين he وshe.",
      "قول They is بدل They are.",
      "نطق box دون صوت x في آخرها."
    ],
    "remediationAr": [
      "بطاقات ولد وبنت يرفعها الطفل عند سماع he أو she.",
      "ترديد They are وWe are كوحدتين مع إشارة للمجموعة.",
      "المبالغة في صوت «كس» آخر box وsix وmix مع الترديد."
    ],
    "homeworkAr": "اسأل فردين من أسرتك: How do you feel? واكتب إجابتيهما، ولوّن كلمات box وsix وmix.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «كيف تشعر؟» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: How do you feel?",
      "أكمل الجملة من الدرس وقلها كاملة: How do you feel? — I feel happy. He is tired."
    ],
    "modelAnswersAr": [
      "he — she — it",
      "How do you feel? — I feel happy. (كيف تشعر؟ — أشعر بالسعادة.)",
      "How do you feel? — I feel happy. He is tired."
    ],
    "exercises": [
      [
        "matching",
        "صل: 👦 «هو» بالإنجليزية هي...",
        "Match: 👦 in English is...",
        [
          "هي",
          "هو",
          "هو/هي لغير العاقل"
        ],
        [
          "she",
          "he",
          "it"
        ],
        1,
        "كلمة he تعني هو.",
        "he means هو.",
        "easy"
      ],
      [
        "fill",
        "أكمل: ____ is happy. 👧",
        "Complete: ____ is happy. 👧",
        [
          "هي",
          "هو",
          "هم"
        ],
        [
          "She",
          "He",
          "They"
        ],
        0,
        "للبنت نستخدم She.",
        "For a girl we use She.",
        "easy"
      ],
      [
        "mcq",
        "كيف يشعر الولد؟ 👦😴",
        "How does the boy feel? 👦😴",
        [
          "هي سعيدة",
          "هم غاضبون",
          "هو متعب"
        ],
        [
          "She feels happy",
          "They feel angry",
          "He feels tired"
        ],
        2,
        "الولد متعب: He feels tired.",
        "The boy is tired: He feels tired.",
        "medium"
      ],
      [
        "true-false",
        "نستخدم he للولد.",
        "We use he for a boy.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "كلمة he تعني هو وتستخدم للولد.",
        "He is used for a boy.",
        "easy"
      ],
      [
        "order",
        "رتّب الكلمات لتكوين جملة: happy / is / He",
        "Order the words to make a sentence: happy / is / He",
        [
          "سعيد هو يكون",
          "هو سعيد",
          "يكون سعيد هو"
        ],
        [
          "Happy He is",
          "He is happy",
          "Is happy He"
        ],
        1,
        "الجملة الصحيحة: He is happy.",
        "The correct sentence is He is happy.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تنتهي بحرف Xx؟ 📦",
        "Which word ends with Xx? 📦",
        [
          "صندوق",
          "هي",
          "نحن"
        ],
        [
          "box",
          "she",
          "we"
        ],
        0,
        "كلمة box تنتهي بحرف x.",
        "Box ends with the letter x.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة it؟ 🧸",
        "What does it mean? 🧸",
        [
          "هو",
          "هي",
          "هو/هي لغير العاقل"
        ],
        [
          "he",
          "she",
          "it"
        ],
        2,
        "كلمة it تعني هو/هي لغير العاقل.",
        "it means هو/هي لغير العاقل.",
        "easy"
      ],
      [
        "fill",
        "أكمل: ____ are friends. 👨‍👩‍👧‍👦",
        "Complete: ____ are friends. 👨‍👩‍👧‍👦",
        [
          "هو",
          "هم",
          "هي"
        ],
        [
          "He",
          "They",
          "She"
        ],
        1,
        "للمجموعة نستخدم They مع are.",
        "For a group we use They with are.",
        "medium"
      ],
      [
        "mcq",
        "ماذا تقول عندما يسألك صديقك: How do you feel? وأنت سعيد؟",
        "What do you say when your friend asks How do you feel? and you are happy?",
        [
          "أشعر بالسعادة",
          "أنا صندوق",
          "ستة"
        ],
        [
          "I feel happy",
          "I am a box",
          "Six"
        ],
        0,
        "نجيب: I feel happy.",
        "We answer: I feel happy.",
        "medium"
      ],
      [
        "true-false",
        "نستخدم she للولد.",
        "We use she for a boy.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "كلمة she للبنت، وhe للولد.",
        "She is for a girl; he is for a boy.",
        "easy"
      ],
      [
        "matching",
        "صل: 👨‍👩‍👧‍👦 «هم» بالإنجليزية هي...",
        "Match: 👨‍👩‍👧‍👦 in English is...",
        [
          "هو",
          "هم",
          "هي"
        ],
        [
          "he",
          "they",
          "she"
        ],
        1,
        "كلمة they تعني هم.",
        "they means هم.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «يخلط»؟ 🥣",
        "Which English word means يخلط? 🥣",
        [
          "هو",
          "هي",
          "يخلط"
        ],
        [
          "he",
          "she",
          "mix"
        ],
        2,
        "كلمة mix تعني يخلط.",
        "mix means يخلط.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u3-l1",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u3",
    "unitTitleAr": "الوحدة الثالثة: الفصول",
    "unitTitleEn": "Unit 3: Seasons",
    "order": 5,
    "titleAr": "الفصول الأربعة",
    "titleEn": "The Four Seasons",
    "emoji": "🌸",
    "introAr": "أنا بوبي! هيا نسافر عبر السنة ونتعرف على الفصول الأربعة وشهورها.",
    "introEn": "I'm Bobby! Let's travel through the year and meet the four seasons and their months.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "في السنة أربعة فصول واثنا عشر شهرًا. الربيع فيه أزهار، والصيف حار، والخريف تتساقط فيه الأوراق، والشتاء بارد. spring = الربيع 🌸، summer = الصيف ☀️، autumn = الخريف 🍂، winter = الشتاء ❄️، month = شهر 🗓️، year = سنة 📆.",
        "There are four seasons and twelve months in a year. Spring has flowers, summer is hot, leaves fall in autumn, and winter is cold. spring 🌸, summer ☀️, autumn 🍂, winter ❄️, month 🗓️, year 📆.",
        "🌸 spring — ☀️ summer — 🍂 autumn",
        "🌸 spring — ☀️ summer — 🍂 autumn"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نقول: In spring, flowers grow. وفي الصيف: In summer, it is hot. من الشهور: January في الشتاء، وApril في الربيع، وJuly في الصيف، وOctober في الخريف.",
        "We say: In spring, flowers grow. In summer, it is hot. Some months: January is in winter, April in spring, July in summer, and October in autumn.",
        "🌸 spring — ☀️ summer — 🍂 autumn — ❄️ winter",
        "spring — summer — autumn — winter"
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "صوت s نسمعه في spring وsummer وsun. قل مع بوبي: spring, summer, sun! ثم قل اسم فصلك المفضل: I like spring.",
        "We hear the s sound in spring, summer and sun. Say with Bobby: spring, summer, sun! Then say your favourite season: I like spring.",
        "I like summer. ☀️",
        "I like summer."
      ]
    ],
    "summaryAr": "تعلمنا الفصول الأربعة spring وsummer وautumn وwinter، وأن السنة فيها اثنا عشر شهرًا.",
    "summaryEn": "We learned the four seasons spring, summer, autumn and winter, and that a year has twelve months.",
    "keywordsAr": [
      "spring",
      "summer",
      "autumn",
      "winter",
      "month",
      "year",
      "الفصول"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: spring وsummer وautumn وwinter.",
      "أن يستخدم التلميذ نمط الجملة: In spring, flowers grow. I like summer.",
      "أن يجيب التلميذ عن سؤال: Which season do you like? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «الفصول الأربعة» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يعرض المعلم أربع صور لشجرة في الفصول المختلفة ويسأل الأطفال عن الفرق بينها قبل تسمية كل فصل.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: spring وsummer وautumn وwinter، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: In spring, flowers grow. I like summer. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "يرسم كل طفل شجرة في فصله المفضل ويعرضها قائلًا: I like spring."
    ],
    "solvedExamplesAr": [
      "In spring, flowers grow. 🌸 (في الربيع تنمو الأزهار.)",
      "In winter, it is cold. ❄️ (في الشتاء يكون الجو باردًا.)",
      "I like summer. ☀️ (أحب الصيف.)"
    ],
    "dailyLifeAr": [
      "يصف الطفل فصل اليوم الحالي بالإنجليزية.",
      "يربط الطفل شهر ميلاده بفصله.",
      "يختار الطفل ملابسه حسب الفصل ويقول اسمه."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «الفصول الأربعة» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: Which season do you like?",
      "قل جملة كاملة من الدرس مثل: In spring, flowers grow. I like summer."
    ],
    "classActivitiesAr": [
      "يرسم كل طفل شجرة في فصله المفضل ويعرضها قائلًا: I like spring.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين spring وsummer لبدايتهما بحرف s.",
      "نطق autumn بصعوبة.",
      "الخلط بين month وyear."
    ],
    "remediationAr": [
      "ربط spring بالأزهار وsummer بالشمس في بطاقتين متقابلتين.",
      "تقطيع autumn إلى مقطعين: au-tumn مع التصفيق.",
      "تقويم سنة كاملة يعد فيه الطفل الشهور الاثني عشر."
    ],
    "homeworkAr": "ارسم الفصول الأربعة في أربع خانات واكتب اسم كل فصل بالإنجليزية تحت رسمته.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «الفصول الأربعة» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: Which season do you like?",
      "أكمل الجملة من الدرس وقلها كاملة: In spring, flowers grow. I like summer."
    ],
    "modelAnswersAr": [
      "spring — summer — autumn",
      "In spring, flowers grow. 🌸 (في الربيع تنمو الأزهار.)",
      "In spring, flowers grow. I like summer."
    ],
    "exercises": [
      [
        "matching",
        "صل: 🌸 «الربيع» بالإنجليزية هي...",
        "Match: 🌸 in English is...",
        [
          "الصيف",
          "الربيع",
          "الخريف"
        ],
        [
          "summer",
          "spring",
          "autumn"
        ],
        1,
        "كلمة spring تعني الربيع.",
        "spring means الربيع.",
        "easy"
      ],
      [
        "fill",
        "أكمل: Flowers grow in ____. 🌸",
        "Complete: Flowers grow in ____. 🌸",
        [
          "الربيع",
          "الشتاء",
          "الخريف"
        ],
        [
          "spring",
          "winter",
          "autumn"
        ],
        0,
        "تنمو الأزهار في الربيع spring.",
        "Flowers grow in spring.",
        "easy"
      ],
      [
        "mcq",
        "أي فصل يكون باردًا؟ ❄️",
        "Which season is cold? ❄️",
        [
          "الصيف",
          "الربيع",
          "الشتاء"
        ],
        [
          "Summer",
          "Spring",
          "Winter"
        ],
        2,
        "الشتاء winter هو الفصل البارد.",
        "Winter is the cold season.",
        "medium"
      ],
      [
        "true-false",
        "تتساقط الأوراق في الخريف autumn.",
        "Leaves fall in autumn.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "الخريف فصل تساقط الأوراق.",
        "Autumn is when leaves fall.",
        "easy"
      ],
      [
        "order",
        "رتّب الفصول: autumn ، spring ، summer",
        "Order the seasons: autumn, spring, summer",
        [
          "الصيف، الربيع، الخريف",
          "الربيع، الصيف، الخريف",
          "الخريف، الصيف، الربيع"
        ],
        [
          "summer, spring, autumn",
          "spring, summer, autumn",
          "autumn, summer, spring"
        ],
        1,
        "الترتيب: spring ثم summer ثم autumn.",
        "The order is spring, summer, autumn.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت s؟",
        "Which word starts with the s sound?",
        [
          "الصيف",
          "الشتاء",
          "شهر"
        ],
        [
          "summer",
          "winter",
          "month"
        ],
        0,
        "كلمة summer تبدأ بصوت s.",
        "Summer starts with the s sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة autumn؟ 🍂",
        "What does autumn mean? 🍂",
        [
          "الربيع",
          "الصيف",
          "الخريف"
        ],
        [
          "spring",
          "summer",
          "autumn"
        ],
        2,
        "كلمة autumn تعني الخريف.",
        "autumn means الخريف.",
        "easy"
      ],
      [
        "fill",
        "أكمل: It is hot in ____. ☀️",
        "Complete: It is hot in ____. ☀️",
        [
          "الشتاء",
          "الصيف",
          "الربيع"
        ],
        [
          "winter",
          "summer",
          "spring"
        ],
        1,
        "الجو حار في الصيف summer.",
        "It is hot in summer.",
        "medium"
      ],
      [
        "mcq",
        "كم عدد شهور السنة؟",
        "How many months are in a year?",
        [
          "اثنا عشر",
          "أربعة",
          "سبعة"
        ],
        [
          "Twelve",
          "Four",
          "Seven"
        ],
        0,
        "في السنة اثنا عشر شهرًا.",
        "There are twelve months in a year.",
        "medium"
      ],
      [
        "true-false",
        "شهر July يكون في الشتاء.",
        "July is in winter.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "شهر July في الصيف.",
        "July is in summer.",
        "easy"
      ],
      [
        "matching",
        "صل: 🗓️ «شهر» بالإنجليزية هي...",
        "Match: 🗓️ in English is...",
        [
          "الربيع",
          "شهر",
          "الصيف"
        ],
        [
          "spring",
          "month",
          "summer"
        ],
        1,
        "كلمة month تعني شهر.",
        "month means شهر.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «سنة»؟ 📆",
        "Which English word means سنة? 📆",
        [
          "الربيع",
          "الصيف",
          "سنة"
        ],
        [
          "spring",
          "summer",
          "year"
        ],
        2,
        "كلمة year تعني سنة.",
        "year means سنة.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u3-l2",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u3",
    "unitTitleAr": "الوحدة الثالثة: الفصول",
    "unitTitleEn": "Unit 3: Seasons",
    "order": 6,
    "titleAr": "كيف حال الطقس؟",
    "titleEn": "What's the Weather Like?",
    "emoji": "🌦️",
    "introAr": "أنا بوبي! انظر من النافذة معي، هيا نصف طقس اليوم بالإنجليزية.",
    "introEn": "I'm Bobby! Look out of the window with me; let's describe today's weather in English.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "الطقس يتغير كل يوم: قد يكون مشمسًا أو ممطرًا أو غائمًا، وقد نشعر بالحر أو البرد أو الرياح. sunny = مشمس ☀️، rainy = ممطر 🌧️، cold = بارد 🥶، hot = حار 🥵، windy = به رياح 🌬️، cloudy = غائم ☁️، weather = الطقس 🌦️.",
        "The weather changes every day: it can be sunny, rainy or cloudy, and we can feel hot, cold, or the wind. sunny ☀️, rainy 🌧️, cold 🥶, hot 🥵, windy 🌬️, cloudy ☁️, weather 🌦️.",
        "☀️ sunny — 🌧️ rainy — 🥶 cold",
        "☀️ sunny — 🌧️ rainy — 🥶 cold"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نسأل عن الطقس: What's the weather like? ونجيب: It's sunny. أو It's rainy. وعندما يكون الجو باردًا نلبس معطفًا: I wear a coat when it is cold.",
        "We ask about the weather: What's the weather like? We answer: It's sunny. Or It's rainy. When it is cold, we wear a coat: I wear a coat when it is cold.",
        "What's the weather like? — It's sunny. ☀️",
        "What's the weather like? — It's sunny."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "صوت w نسمعه في weather وwindy وwarm (دافئ). قل مع بوبي: weather, windy, warm! ثم صف طقس اليوم بجملة كاملة.",
        "We hear the w sound in weather, windy and warm. Say with Bobby: weather, windy, warm! Then describe today's weather in a full sentence.",
        "🌬️ It's windy today.",
        "It's windy today."
      ]
    ],
    "summaryAr": "تعلمنا كلمات الطقس sunny وrainy وcold وhot وwindy وcloudy، وسؤال What's the weather like?",
    "summaryEn": "We learned the weather words sunny, rainy, cold, hot, windy and cloudy, and the question What's the weather like?",
    "keywordsAr": [
      "sunny",
      "rainy",
      "cold",
      "hot",
      "windy",
      "cloudy",
      "What's the weather like?"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: sunny وrainy وcold وhot.",
      "أن يستخدم التلميذ نمط الجملة: What's the weather like? — It's sunny.",
      "أن يجيب التلميذ عن سؤال: What's the weather like today? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «كيف حال الطقس؟» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يفتح المعلم النافذة أو يعرض صورة سماء اليوم ويسأل: What's the weather like? ويشجع الأطفال على التخمين بالإنجليزية.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: sunny وrainy وcold وhot، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: What's the weather like? — It's sunny. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "نشرة طقس مصغرة: يقف طفل أمام الفصل ويصف طقس اليوم بجملة إنجليزية مع رسم على السبورة."
    ],
    "solvedExamplesAr": [
      "It's sunny today. ☀️ (الجو مشمس اليوم.)",
      "It's rainy. 🌧️ (الجو ممطر.)",
      "I wear a coat when it is cold. 🧥 (ألبس معطفًا عندما يكون الجو باردًا.)"
    ],
    "dailyLifeAr": [
      "يصف الطفل طقس اليوم لأسرته في الصباح.",
      "يختار الطفل ملابسه حسب الطقس ويقول السبب بالإنجليزية.",
      "يلاحظ الطفل الغيوم ويقول It's cloudy."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «كيف حال الطقس؟» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: What's the weather like today?",
      "قل جملة كاملة من الدرس مثل: What's the weather like? — It's sunny."
    ],
    "classActivitiesAr": [
      "نشرة طقس مصغرة: يقف طفل أمام الفصل ويصف طقس اليوم بجملة إنجليزية مع رسم على السبورة.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين cold وcloudy.",
      "نسيان It's في بداية جملة الطقس.",
      "نطق weather بصعوبة."
    ],
    "remediationAr": [
      "بطاقة برد مع وجه يرتجف وبطاقة غيوم مع سحابة للمقارنة.",
      "ترديد It's كبداية ثابتة قبل كل كلمة طقس.",
      "تقطيع weather إلى مقطعين: wea-ther مع الترديد."
    ],
    "homeworkAr": "ارسم طقس اليوم واكتب تحته جملة It's... واعرضها على أسرتك.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «كيف حال الطقس؟» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: What's the weather like today?",
      "أكمل الجملة من الدرس وقلها كاملة: What's the weather like? — It's sunny."
    ],
    "modelAnswersAr": [
      "sunny — rainy — cold",
      "It's sunny today. ☀️ (الجو مشمس اليوم.)",
      "What's the weather like? — It's sunny."
    ],
    "exercises": [
      [
        "matching",
        "صل: ☀️ «مشمس» بالإنجليزية هي...",
        "Match: ☀️ in English is...",
        [
          "ممطر",
          "مشمس",
          "بارد"
        ],
        [
          "rainy",
          "sunny",
          "cold"
        ],
        1,
        "كلمة sunny تعني مشمس.",
        "sunny means مشمس.",
        "easy"
      ],
      [
        "fill",
        "أكمل: It's ____. ☀️",
        "Complete: It's ____. ☀️",
        [
          "مشمس",
          "ممطر",
          "غائم"
        ],
        [
          "sunny",
          "rainy",
          "cloudy"
        ],
        0,
        "الشمس تعني sunny أي مشمس.",
        "The sun means sunny.",
        "easy"
      ],
      [
        "mcq",
        "الرياح قوية والأشجار تتحرك 🌬️. كيف الطقس؟",
        "The wind is strong and the trees move 🌬️. What's the weather like?",
        [
          "مشمس",
          "بارد",
          "به رياح"
        ],
        [
          "It's sunny",
          "It's cold",
          "It's windy"
        ],
        2,
        "الرياح القوية تعني windy.",
        "Strong wind means windy.",
        "medium"
      ],
      [
        "true-false",
        "في اليوم الممطر rainy يسقط المطر.",
        "On a rainy day, rain falls.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "كلمة rainy تعني ممطر.",
        "Rainy means rain is falling.",
        "easy"
      ],
      [
        "order",
        "رتّب الكلمات حسب الصور: ☀️ ثم 🌧️ ثم ☁️",
        "Order the words by the pictures: ☀️ then 🌧️ then ☁️",
        [
          "ممطر، مشمس، غائم",
          "مشمس، ممطر، غائم",
          "غائم، ممطر، مشمس"
        ],
        [
          "rainy, sunny, cloudy",
          "sunny, rainy, cloudy",
          "cloudy, rainy, sunny"
        ],
        1,
        "الصور بالترتيب: sunny ثم rainy ثم cloudy.",
        "The pictures in order are sunny, rainy, cloudy.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت w؟",
        "Which word starts with the w sound?",
        [
          "به رياح",
          "حار",
          "بارد"
        ],
        [
          "windy",
          "hot",
          "cold"
        ],
        0,
        "كلمة windy تبدأ بصوت w.",
        "Windy starts with the w sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة cold؟ 🥶",
        "What does cold mean? 🥶",
        [
          "مشمس",
          "ممطر",
          "بارد"
        ],
        [
          "sunny",
          "rainy",
          "cold"
        ],
        2,
        "كلمة cold تعني بارد.",
        "cold means بارد.",
        "easy"
      ],
      [
        "fill",
        "أكمل: It's ____. 🌧️",
        "Complete: It's ____. 🌧️",
        [
          "حار",
          "ممطر",
          "مشمس"
        ],
        [
          "hot",
          "rainy",
          "sunny"
        ],
        1,
        "المطر يعني rainy أي ممطر.",
        "Rain means rainy.",
        "medium"
      ],
      [
        "mcq",
        "ماذا تلبس عندما يكون الجو باردًا؟",
        "What do you wear when it is cold?",
        [
          "معطفًا",
          "قبعة شمس",
          "نظارة شمس"
        ],
        [
          "A coat",
          "A sun hat",
          "Sunglasses"
        ],
        0,
        "نلبس معطفًا coat في البرد.",
        "We wear a coat in the cold.",
        "medium"
      ],
      [
        "true-false",
        "كلمة sunny تعني أن الثلج يسقط.",
        "Sunny means snow is falling.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "كلمة sunny تعني مشمس.",
        "Sunny means the sun is shining.",
        "easy"
      ],
      [
        "matching",
        "صل: 🌬️ «به رياح» بالإنجليزية هي...",
        "Match: 🌬️ in English is...",
        [
          "مشمس",
          "به رياح",
          "ممطر"
        ],
        [
          "sunny",
          "windy",
          "rainy"
        ],
        1,
        "كلمة windy تعني به رياح.",
        "windy means به رياح.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «الطقس»؟ 🌦️",
        "Which English word means الطقس? 🌦️",
        [
          "مشمس",
          "ممطر",
          "الطقس"
        ],
        [
          "sunny",
          "rainy",
          "weather"
        ],
        2,
        "كلمة weather تعني الطقس.",
        "weather means الطقس.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u4-l1",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u4",
    "unitTitleAr": "الوحدة الرابعة: بيتي",
    "unitTitleEn": "Unit 4: My House",
    "order": 7,
    "titleAr": "غرف بيتي",
    "titleEn": "Rooms in My House",
    "emoji": "🏠",
    "introAr": "أنا بوبي! تعال معي في جولة داخل البيت لنتعرف على غرفه بالإنجليزية.",
    "introEn": "I'm Bobby! Come with me on a tour of the house to learn its rooms in English.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "في البيت غرف مختلفة: ننام في غرفة النوم، ونطبخ في المطبخ، ونغتسل في الحمام، ونجلس معًا في غرفة المعيشة. bedroom = غرفة النوم 🛏️، kitchen = المطبخ 🍳، bathroom = الحمام 🛁، living room = غرفة المعيشة 🛋️، house = بيت 🏠، room = غرفة 🚪.",
        "A house has different rooms: we sleep in the bedroom, cook in the kitchen, wash in the bathroom, and sit together in the living room. bedroom 🛏️, kitchen 🍳, bathroom 🛁, living room 🛋️, house 🏠, room 🚪.",
        "🛏️ bedroom — 🍳 kitchen — 🛁 bathroom",
        "🛏️ bedroom — 🍳 kitchen — 🛁 bathroom"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نقول أين نفعل الأشياء: I sleep in the bedroom. وأمي تطبخ: Mum cooks in the kitchen. ونغتسل: I wash in the bathroom.",
        "We say where we do things: I sleep in the bedroom. Mum cooks in the kitchen. I wash in the bathroom.",
        "I sleep in the bedroom. 🛏️",
        "I sleep in the bedroom."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "صوت b نسمعه في bedroom وbathroom وbed. قل مع بوبي: bedroom, bathroom, bed! ثم قل غرفتك المفضلة: I like the living room.",
        "We hear the b sound in bedroom, bathroom and bed. Say with Bobby: bedroom, bathroom, bed! Then say your favourite room: I like the living room.",
        "I like the living room. 🛋️",
        "I like the living room."
      ]
    ],
    "summaryAr": "تعلمنا غرف البيت: bedroom وkitchen وbathroom وliving room، وجملة I sleep in the bedroom.",
    "summaryEn": "We learned the rooms bedroom, kitchen, bathroom and living room, and the sentence I sleep in the bedroom.",
    "keywordsAr": [
      "bedroom",
      "kitchen",
      "bathroom",
      "living room",
      "house",
      "غرف البيت"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: bedroom وkitchen وbathroom وliving room.",
      "أن يستخدم التلميذ نمط الجملة: I sleep in the bedroom. Mum cooks in the kitchen.",
      "أن يجيب التلميذ عن سؤال: Where do you sleep? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «غرف بيتي» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يعرض المعلم صورة بيت مفتوح الغرف ويشير إلى كل غرفة ويسأل الأطفال ماذا نفعل فيها قبل تسميتها بالإنجليزية.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: bedroom وkitchen وbathroom وliving room، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: I sleep in the bedroom. Mum cooks in the kitchen. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "لعبة أين أنا؟ يمثل طفل فعلًا كالنوم أو الطبخ ويخمن زملاؤه الغرفة بالإنجليزية."
    ],
    "solvedExamplesAr": [
      "I sleep in the bedroom. 🛏️ (أنام في غرفة النوم.)",
      "Mum cooks in the kitchen. 🍳 (أمي تطبخ في المطبخ.)",
      "We sit in the living room. 🛋️ (نجلس في غرفة المعيشة.)"
    ],
    "dailyLifeAr": [
      "يقول الطفل اسم الغرفة التي يدخلها بالإنجليزية.",
      "يصف الطفل بيته لصديق بجمل قصيرة.",
      "يساعد الطفل في المطبخ ويقول kitchen."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «غرف بيتي» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: Where do you sleep?",
      "قل جملة كاملة من الدرس مثل: I sleep in the bedroom. Mum cooks in the kitchen."
    ],
    "classActivitiesAr": [
      "لعبة أين أنا؟ يمثل طفل فعلًا كالنوم أو الطبخ ويخمن زملاؤه الغرفة بالإنجليزية.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين bedroom وbathroom لبدايتهما بصوت b.",
      "نسيان كلمة room في living room.",
      "قول in kitchen دون the."
    ],
    "remediationAr": [
      "بطاقة سرير لغرفة النوم وبطاقة حوض للحمام مع الترديد المتقابل.",
      "ترديد living room كوحدة واحدة مع إشارة للأريكة.",
      "تدريب جملة I sleep in the bedroom كاملة بالإيقاع."
    ],
    "homeworkAr": "ارسم بيتك واكتب اسم كل غرفة بالإنجليزية، وقل لأسرتك جملة عن كل غرفة.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «غرف بيتي» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: Where do you sleep?",
      "أكمل الجملة من الدرس وقلها كاملة: I sleep in the bedroom. Mum cooks in the kitchen."
    ],
    "modelAnswersAr": [
      "bedroom — kitchen — bathroom",
      "I sleep in the bedroom. 🛏️ (أنام في غرفة النوم.)",
      "I sleep in the bedroom. Mum cooks in the kitchen."
    ],
    "exercises": [
      [
        "matching",
        "صل: 🛏️ «غرفة النوم» بالإنجليزية هي...",
        "Match: 🛏️ in English is...",
        [
          "المطبخ",
          "غرفة النوم",
          "الحمام"
        ],
        [
          "kitchen",
          "bedroom",
          "bathroom"
        ],
        1,
        "كلمة bedroom تعني غرفة النوم.",
        "bedroom means غرفة النوم.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I sleep in the ____. 🛏️",
        "Complete: I sleep in the ____. 🛏️",
        [
          "غرفة النوم",
          "المطبخ",
          "الحمام"
        ],
        [
          "bedroom",
          "kitchen",
          "bathroom"
        ],
        0,
        "ننام في غرفة النوم bedroom.",
        "We sleep in the bedroom.",
        "easy"
      ],
      [
        "mcq",
        "أين تغتسل؟ 🛁",
        "Where do you wash? 🛁",
        [
          "في المطبخ",
          "في غرفة النوم",
          "في الحمام"
        ],
        [
          "In the kitchen",
          "In the bedroom",
          "In the bathroom"
        ],
        2,
        "نغتسل في الحمام bathroom.",
        "We wash in the bathroom.",
        "medium"
      ],
      [
        "true-false",
        "نطبخ الطعام في المطبخ kitchen.",
        "We cook food in the kitchen.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "المطبخ مكان الطبخ.",
        "The kitchen is for cooking.",
        "easy"
      ],
      [
        "order",
        "رتّب الغرف حسب الصور: 🛏️ ثم 🍳 ثم 🛁",
        "Order the rooms by the pictures: 🛏️ then 🍳 then 🛁",
        [
          "المطبخ، غرفة النوم، الحمام",
          "غرفة النوم، المطبخ، الحمام",
          "الحمام، المطبخ، غرفة النوم"
        ],
        [
          "kitchen, bedroom, bathroom",
          "bedroom, kitchen, bathroom",
          "bathroom, kitchen, bedroom"
        ],
        1,
        "الصور بالترتيب: bedroom ثم kitchen ثم bathroom.",
        "The pictures in order are bedroom, kitchen, bathroom.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت b؟",
        "Which word starts with the b sound?",
        [
          "الحمام",
          "المطبخ",
          "بيت"
        ],
        [
          "bathroom",
          "kitchen",
          "house"
        ],
        0,
        "كلمة bathroom تبدأ بصوت b.",
        "Bathroom starts with the b sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة bathroom؟ 🛁",
        "What does bathroom mean? 🛁",
        [
          "غرفة النوم",
          "المطبخ",
          "الحمام"
        ],
        [
          "bedroom",
          "kitchen",
          "bathroom"
        ],
        2,
        "كلمة bathroom تعني الحمام.",
        "bathroom means الحمام.",
        "easy"
      ],
      [
        "fill",
        "أكمل: Mum cooks in the ____. 🍳",
        "Complete: Mum cooks in the ____. 🍳",
        [
          "غرفة المعيشة",
          "المطبخ",
          "غرفة النوم"
        ],
        [
          "living room",
          "kitchen",
          "bedroom"
        ],
        1,
        "نطبخ في المطبخ kitchen.",
        "We cook in the kitchen.",
        "medium"
      ],
      [
        "mcq",
        "أين تجلس الأسرة معًا؟ 🛋️",
        "Where does the family sit together? 🛋️",
        [
          "في غرفة المعيشة",
          "في الحمام",
          "في المطبخ"
        ],
        [
          "In the living room",
          "In the bathroom",
          "In the kitchen"
        ],
        0,
        "تجلس الأسرة في غرفة المعيشة living room.",
        "The family sits in the living room.",
        "medium"
      ],
      [
        "true-false",
        "ننام في الحمام bathroom.",
        "We sleep in the bathroom.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "ننام في غرفة النوم bedroom.",
        "We sleep in the bedroom.",
        "easy"
      ],
      [
        "matching",
        "صل: 🏠 «بيت» بالإنجليزية هي...",
        "Match: 🏠 in English is...",
        [
          "غرفة النوم",
          "بيت",
          "المطبخ"
        ],
        [
          "bedroom",
          "house",
          "kitchen"
        ],
        1,
        "كلمة house تعني بيت.",
        "house means بيت.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «غرفة»؟ 🚪",
        "Which English word means غرفة? 🚪",
        [
          "غرفة النوم",
          "المطبخ",
          "غرفة"
        ],
        [
          "bedroom",
          "kitchen",
          "room"
        ],
        2,
        "كلمة room تعني غرفة.",
        "room means غرفة.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u4-l2",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u4",
    "unitTitleAr": "الوحدة الرابعة: بيتي",
    "unitTitleEn": "Unit 4: My House",
    "order": 8,
    "titleAr": "في بيتي",
    "titleEn": "In My House",
    "emoji": "🪑",
    "introAr": "أنا بوبي! هيا نتعرف على أشياء البيت وما نفعله كل يوم في البيت.",
    "introEn": "I'm Bobby! Let's learn the things in our house and what we do at home every day.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "في البيت أشياء نستخدمها كل يوم: ننام على السرير، ونجلس على الكرسي، ونأكل على الطاولة، ونفتح الباب والنافذة. bed = سرير 🛏️، table = طاولة 🍽️، chair = كرسي 🪑، door = باب 🚪، window = نافذة 🪟، brush my teeth = أغسل أسناني 🪥، watch TV = أشاهد التلفاز 📺، teeth = أسنان 🦷.",
        "At home we use things every day: we sleep on the bed, sit on the chair, eat at the table, and open the door and the window. bed 🛏️, table 🍽️, chair 🪑, door 🚪, window 🪟, brush my teeth 🪥, watch TV 📺, teeth 🦷.",
        "🛏️ bed — 🍽️ table — 🪑 chair",
        "🛏️ bed — 🍽️ table — 🪑 chair"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نتكلم عن أفعالنا في البيت: I brush my teeth في الحمام، وI watch TV في غرفة المعيشة، والكتاب على الطاولة: The book is on the table.",
        "We talk about what we do at home: I brush my teeth in the bathroom, I watch TV in the living room, and the book is on the table.",
        "I brush my teeth. 🪥 — I watch TV. 📺",
        "I brush my teeth. — I watch TV."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "صوت t نسمعه في table وteeth وTV، وصوت d في door. قل مع بوبي: table, teeth, door! ثم مثّل غسل أسنانك وقل الجملة.",
        "We hear the t sound in table, teeth and TV, and the d sound in door. Say with Bobby: table, teeth, door! Then act out brushing your teeth and say the sentence.",
        "t: table — teeth | d: door 🚪",
        "t: table, teeth; d: door"
      ]
    ],
    "summaryAr": "تعلمنا أشياء البيت bed وtable وchair وdoor وwindow، وأفعال brush my teeth وwatch TV.",
    "summaryEn": "We learned bed, table, chair, door and window, and the actions brush my teeth and watch TV.",
    "keywordsAr": [
      "bed",
      "table",
      "chair",
      "door",
      "window",
      "brush my teeth",
      "watch TV"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: bed وtable وchair وdoor.",
      "أن يستخدم التلميذ نمط الجملة: I brush my teeth. I watch TV.",
      "أن يجيب التلميذ عن سؤال: What do you do in the bathroom? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «في بيتي» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يحمل المعلم فرشاة أسنان ويمثل غسل أسنانه ويقول I brush my teeth، ثم يشير إلى أشياء الفصل ويسميها.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: bed وtable وchair وdoor، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: I brush my teeth. I watch TV. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "جولة في الفصل: يشير الأطفال إلى الباب والنافذة والطاولة والكرسي ويقولون أسماءها بالإنجليزية."
    ],
    "solvedExamplesAr": [
      "I brush my teeth. 🪥 (أغسل أسناني.)",
      "I watch TV in the living room. 📺 (أشاهد التلفاز في غرفة المعيشة.)",
      "The book is on the table. (الكتاب على الطاولة.)"
    ],
    "dailyLifeAr": [
      "يقول الطفل I brush my teeth عند غسل أسنانه صباحًا ومساءً.",
      "يسمي الطفل أشياء غرفته بالإنجليزية.",
      "يطلب الطفل فتح النافذة ويقول window."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «في بيتي» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: What do you do in the bathroom?",
      "قل جملة كاملة من الدرس مثل: I brush my teeth. I watch TV."
    ],
    "classActivitiesAr": [
      "جولة في الفصل: يشير الأطفال إلى الباب والنافذة والطاولة والكرسي ويقولون أسماءها بالإنجليزية.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين chair وtable.",
      "قول brush teeth دون my.",
      "نطق window بصعوبة."
    ],
    "remediationAr": [
      "الجلوس على كرسي عند قول chair ووضع كتاب على طاولة عند قول table.",
      "ترديد brush my teeth كوحدة واحدة مع التمثيل.",
      "تقطيع window إلى مقطعين: win-dow."
    ],
    "homeworkAr": "اغسل أسنانك وقل I brush my teeth، وارسم غرفتك واكتب أسماء ثلاثة أشياء فيها بالإنجليزية.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «في بيتي» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: What do you do in the bathroom?",
      "أكمل الجملة من الدرس وقلها كاملة: I brush my teeth. I watch TV."
    ],
    "modelAnswersAr": [
      "bed — table — chair",
      "I brush my teeth. 🪥 (أغسل أسناني.)",
      "I brush my teeth. I watch TV."
    ],
    "exercises": [
      [
        "matching",
        "صل: 🛏️ «سرير» بالإنجليزية هي...",
        "Match: 🛏️ in English is...",
        [
          "طاولة",
          "سرير",
          "كرسي"
        ],
        [
          "table",
          "bed",
          "chair"
        ],
        1,
        "كلمة bed تعني سرير.",
        "bed means سرير.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I sit on a ____. 🪑",
        "Complete: I sit on a ____. 🪑",
        [
          "كرسي",
          "باب",
          "نافذة"
        ],
        [
          "chair",
          "door",
          "window"
        ],
        0,
        "نجلس على الكرسي chair.",
        "We sit on a chair.",
        "easy"
      ],
      [
        "mcq",
        "ماذا تفعل في الصباح في الحمام؟",
        "What do you do in the bathroom in the morning?",
        [
          "أشاهد التلفاز",
          "أنام",
          "أغسل أسناني"
        ],
        [
          "I watch TV",
          "I sleep",
          "I brush my teeth"
        ],
        2,
        "في الحمام نغسل أسناننا.",
        "In the bathroom we brush our teeth.",
        "medium"
      ],
      [
        "true-false",
        "النافذة window تدخل الضوء إلى الغرفة.",
        "A window lets light into the room.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "النافذة تدخل الضوء والهواء.",
        "A window lets in light and air.",
        "easy"
      ],
      [
        "order",
        "رتّب صباحك: eat breakfast ، brush my teeth ، get up",
        "Order your morning: eat breakfast, brush my teeth, get up",
        [
          "آكل الفطور، أستيقظ، أغسل أسناني",
          "أستيقظ، أغسل أسناني، آكل الفطور",
          "أغسل أسناني، آكل الفطور، أستيقظ"
        ],
        [
          "eat breakfast, get up, brush my teeth",
          "get up, brush my teeth, eat breakfast",
          "brush my teeth, eat breakfast, get up"
        ],
        1,
        "نستيقظ ثم نغسل أسناننا ثم نأكل الفطور.",
        "We get up, brush our teeth, then eat breakfast.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت d؟",
        "Which word starts with the d sound?",
        [
          "باب",
          "طاولة",
          "كرسي"
        ],
        [
          "door",
          "table",
          "chair"
        ],
        0,
        "كلمة door تبدأ بصوت d.",
        "Door starts with the d sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة chair؟ 🪑",
        "What does chair mean? 🪑",
        [
          "سرير",
          "طاولة",
          "كرسي"
        ],
        [
          "bed",
          "table",
          "chair"
        ],
        2,
        "كلمة chair تعني كرسي.",
        "chair means كرسي.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I brush my ____. 🦷",
        "Complete: I brush my ____. 🦷",
        [
          "سريري",
          "أسناني",
          "كرسيي"
        ],
        [
          "bed",
          "teeth",
          "chair"
        ],
        1,
        "نغسل أسناننا teeth بالفرشاة.",
        "We brush our teeth.",
        "medium"
      ],
      [
        "mcq",
        "أين تشاهد التلفاز؟ 📺",
        "Where do you watch TV? 📺",
        [
          "في غرفة المعيشة",
          "في الحمام",
          "في المطبخ"
        ],
        [
          "In the living room",
          "In the bathroom",
          "In the kitchen"
        ],
        0,
        "نشاهد التلفاز في غرفة المعيشة.",
        "We watch TV in the living room.",
        "medium"
      ],
      [
        "true-false",
        "ننام على الباب door.",
        "We sleep on a door.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "ننام على السرير bed.",
        "We sleep on a bed.",
        "easy"
      ],
      [
        "matching",
        "صل: 🪟 «نافذة» بالإنجليزية هي...",
        "Match: 🪟 in English is...",
        [
          "سرير",
          "نافذة",
          "طاولة"
        ],
        [
          "bed",
          "window",
          "table"
        ],
        1,
        "كلمة window تعني نافذة.",
        "window means نافذة.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «أسنان»؟ 🦷",
        "Which English word means أسنان? 🦷",
        [
          "سرير",
          "طاولة",
          "أسنان"
        ],
        [
          "bed",
          "table",
          "teeth"
        ],
        2,
        "كلمة teeth تعني أسنان.",
        "teeth means أسنان.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u5-l1",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u5",
    "unitTitleAr": "الوحدة الخامسة: الحي الذي أعيش فيه",
    "unitTitleEn": "Unit 5: Neighborhood",
    "order": 9,
    "titleAr": "أماكن قريبة مني",
    "titleEn": "Places Near Me",
    "emoji": "🏫",
    "introAr": "أنا بوبي! هيا نمشي في حينا ونتعرف على الأماكن القريبة من بيوتنا.",
    "introEn": "I'm Bobby! Let's walk in our neighborhood and learn the places near our homes.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "حول بيوتنا أماكن مهمة: نتعلم في المدرسة، ونلعب في الحديقة، ونتعالج في المستشفى، ونشتري من المتجر، ونصلي في المسجد أو الكنيسة. school = مدرسة 🏫، park = حديقة 🌳، hospital = مستشفى 🏥، shop = متجر 🏪، mosque = مسجد 🕌، church = كنيسة ⛪، street = شارع 🛣️.",
        "There are important places near our homes: we learn at school, play in the park, get help at the hospital, buy things at the shop, and pray in the mosque or the church. school 🏫, park 🌳, hospital 🏥, shop 🏪, mosque 🕌, church ⛪, street 🛣️.",
        "🏫 school — 🌳 park — 🏥 hospital",
        "🏫 school — 🌳 park — 🏥 hospital"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نقول أين نذهب: I go to school. وألعب في الحديقة: I play in the park. والطبيب يعمل في المستشفى: The doctor works in the hospital.",
        "We say where we go: I go to school. I play in the park. The doctor works in the hospital.",
        "I go to school. 🏫 — I play in the park. 🌳",
        "I go to school. — I play in the park."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "صوت s نسمعه في school وshop وstreet. قل مع بوبي: school, shop, street! ثم قل مكانك المفضل: I like the park.",
        "We hear the s sound in school, shop and street. Say with Bobby: school, shop, street! Then say your favourite place: I like the park.",
        "s: school 🏫 — shop 🏪 — street 🛣️",
        "s: school, shop, street"
      ]
    ],
    "summaryAr": "تعلمنا أماكن الحي: school وpark وhospital وshop وmosque وchurch وstreet.",
    "summaryEn": "We learned the neighborhood places school, park, hospital, shop, mosque, church and street.",
    "keywordsAr": [
      "school",
      "park",
      "hospital",
      "shop",
      "mosque",
      "church",
      "street",
      "الحي"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: school وpark وhospital وshop.",
      "أن يستخدم التلميذ نمط الجملة: I go to school. I play in the park.",
      "أن يجيب التلميذ عن سؤال: Where do you learn? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «أماكن قريبة مني» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يعرض المعلم خريطة بسيطة لحي مرسوم ويسأل الأطفال عن الأماكن التي يعرفونها قرب بيوتهم.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: school وpark وhospital وshop، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: I go to school. I play in the park. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "يبني الأطفال حيًا من المكعبات أو الرسوم ويسمون كل مكان بالإنجليزية عند وضعه."
    ],
    "solvedExamplesAr": [
      "I go to school. 🏫 (أذهب إلى المدرسة.)",
      "I play in the park. 🌳 (ألعب في الحديقة.)",
      "The doctor works in the hospital. 🏥 (الطبيب يعمل في المستشفى.)"
    ],
    "dailyLifeAr": [
      "يسمي الطفل الأماكن التي يمر بها في طريقه إلى المدرسة.",
      "يقول الطفل I go to school عند الخروج صباحًا.",
      "يصف الطفل حيه لزائر بجمل قصيرة."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «أماكن قريبة مني» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: Where do you learn?",
      "قل جملة كاملة من الدرس مثل: I go to school. I play in the park."
    ],
    "classActivitiesAr": [
      "يبني الأطفال حيًا من المكعبات أو الرسوم ويسمون كل مكان بالإنجليزية عند وضعه.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين school وshop لبدايتهما بصوت s.",
      "نطق hospital الطويلة بصعوبة.",
      "الخلط بين mosque وchurch."
    ],
    "remediationAr": [
      "بطاقة كتاب للمدرسة وبطاقة سلة للمتجر مع الترديد المتقابل.",
      "تقطيع hospital إلى مقاطع: hos-pi-tal مع التصفيق.",
      "صور واضحة للمسجد والكنيسة مع ترديد الاسمين بهدوء واحترام."
    ],
    "homeworkAr": "ارسم ثلاثة أماكن قريبة من بيتك واكتب أسماءها بالإنجليزية، وقل جملة عن كل مكان.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «أماكن قريبة مني» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: Where do you learn?",
      "أكمل الجملة من الدرس وقلها كاملة: I go to school. I play in the park."
    ],
    "modelAnswersAr": [
      "school — park — hospital",
      "I go to school. 🏫 (أذهب إلى المدرسة.)",
      "I go to school. I play in the park."
    ],
    "exercises": [
      [
        "matching",
        "صل: 🏫 «مدرسة» بالإنجليزية هي...",
        "Match: 🏫 in English is...",
        [
          "حديقة",
          "مدرسة",
          "مستشفى"
        ],
        [
          "park",
          "school",
          "hospital"
        ],
        1,
        "كلمة school تعني مدرسة.",
        "school means مدرسة.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I learn at ____. 🏫",
        "Complete: I learn at ____. 🏫",
        [
          "المدرسة",
          "الحديقة",
          "المتجر"
        ],
        [
          "school",
          "park",
          "shop"
        ],
        0,
        "نتعلم في المدرسة school.",
        "We learn at school.",
        "easy"
      ],
      [
        "mcq",
        "أين نشتري الخبز؟ 🏪",
        "Where do we buy bread? 🏪",
        [
          "من المستشفى",
          "من المدرسة",
          "من المتجر"
        ],
        [
          "At the hospital",
          "At school",
          "At the shop"
        ],
        2,
        "نشتري الخبز من المتجر shop.",
        "We buy bread at the shop.",
        "medium"
      ],
      [
        "true-false",
        "المسجد والكنيسة مكانان للصلاة.",
        "A mosque and a church are places of prayer.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "المسجد mosque والكنيسة church مكانان للعبادة.",
        "A mosque and a church are places of worship.",
        "easy"
      ],
      [
        "order",
        "رتّب الأماكن حسب الصور: 🏫 ثم 🌳 ثم 🏥",
        "Order the places by the pictures: 🏫 then 🌳 then 🏥",
        [
          "حديقة، مدرسة، مستشفى",
          "مدرسة، حديقة، مستشفى",
          "مستشفى، حديقة، مدرسة"
        ],
        [
          "park, school, hospital",
          "school, park, hospital",
          "hospital, park, school"
        ],
        1,
        "الصور بالترتيب: school ثم park ثم hospital.",
        "The pictures in order are school, park, hospital.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت s؟",
        "Which word starts with the s sound?",
        [
          "متجر",
          "حديقة",
          "مسجد"
        ],
        [
          "shop",
          "park",
          "mosque"
        ],
        0,
        "كلمة shop تبدأ بصوت s.",
        "Shop starts with the s sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة hospital؟ 🏥",
        "What does hospital mean? 🏥",
        [
          "مدرسة",
          "حديقة",
          "مستشفى"
        ],
        [
          "school",
          "park",
          "hospital"
        ],
        2,
        "كلمة hospital تعني مستشفى.",
        "hospital means مستشفى.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I play in the ____. 🌳",
        "Complete: I play in the ____. 🌳",
        [
          "المستشفى",
          "الحديقة",
          "الشارع"
        ],
        [
          "hospital",
          "park",
          "street"
        ],
        1,
        "نلعب في الحديقة park.",
        "We play in the park.",
        "medium"
      ],
      [
        "mcq",
        "أين يعمل الطبيب؟ 🏥",
        "Where does the doctor work? 🏥",
        [
          "في المستشفى",
          "في الحديقة",
          "في المتجر"
        ],
        [
          "In the hospital",
          "In the park",
          "In the shop"
        ],
        0,
        "يعمل الطبيب في المستشفى hospital.",
        "The doctor works in the hospital.",
        "medium"
      ],
      [
        "true-false",
        "المستشفى مكان لشراء الخبز.",
        "A hospital is a place to buy bread.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "المستشفى للعلاج، ونشتري الخبز من المتجر.",
        "A hospital is for treatment; we buy bread at the shop.",
        "easy"
      ],
      [
        "matching",
        "صل: 🕌 «مسجد» بالإنجليزية هي...",
        "Match: 🕌 in English is...",
        [
          "مدرسة",
          "مسجد",
          "حديقة"
        ],
        [
          "school",
          "mosque",
          "park"
        ],
        1,
        "كلمة mosque تعني مسجد.",
        "mosque means مسجد.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «شارع»؟ 🛣️",
        "Which English word means شارع? 🛣️",
        [
          "مدرسة",
          "حديقة",
          "شارع"
        ],
        [
          "school",
          "park",
          "street"
        ],
        2,
        "كلمة street تعني شارع.",
        "street means شارع.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u5-l2",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u5",
    "unitTitleAr": "الوحدة الخامسة: الحي الذي أعيش فيه",
    "unitTitleEn": "Unit 5: Neighborhood",
    "order": 10,
    "titleAr": "ماذا ترى؟",
    "titleEn": "What Do You See?",
    "emoji": "👀",
    "introAr": "أنا بوبي! افتح عينيك جيدًا، هيا نقول ما نراه ومن يساعدنا في حينا.",
    "introEn": "I'm Bobby! Open your eyes wide; let's say what we see and who helps us in our neighborhood.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "في حينا أناس يساعدوننا: الطبيب يعالج المرضى، والمعلم يعلمنا، والخباز يصنع الخبز، وضابط الشرطة يحفظ الأمان. see = أرى 👀، go = أذهب 🚶، doctor = طبيب 👨‍⚕️، teacher = معلم 👩‍🏫، baker = خباز 👨‍🍳، police officer = ضابط شرطة 👮، tree = شجرة 🌳، car = سيارة 🚗.",
        "In our neighborhood people help us: the doctor helps sick people, the teacher helps us learn, the baker makes bread, and the police officer keeps us safe. see 👀, go 🚶, doctor 👨‍⚕️, teacher 👩‍🏫, baker 👨‍🍳, police officer 👮, tree 🌳, car 🚗.",
        "👀 see — 🚶 go — 👨‍⚕️ doctor",
        "👀 see — 🚶 go — 👨‍⚕️ doctor"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نقول أين نذهب: I go to the park. ونقول ما نراه: I can see a tree. ونسأل: What can you see?",
        "We say where we go: I go to the park. We say what we see: I can see a tree. We ask: What can you see?",
        "What can you see? — I can see a car. 🚗",
        "What can you see? — I can see a car."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "صوت c نسمعه في car وcan. قل مع بوبي: car, can! ثم انظر حولك وقل جملة كاملة: I can see a...",
        "We hear the c sound in car and can. Say with Bobby: car, can! Then look around and say a full sentence: I can see a...",
        "I can see a tree. 🌳",
        "I can see a tree."
      ]
    ],
    "summaryAr": "تعلمنا جملتي I go to... وI can see a...، ومن يساعدنا في الحي: doctor وteacher وbaker وpolice officer.",
    "summaryEn": "We learned I go to... and I can see a..., and our community helpers: doctor, teacher, baker and police officer.",
    "keywordsAr": [
      "I can see",
      "I go to",
      "doctor",
      "teacher",
      "baker",
      "police officer"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: see وgo وdoctor وteacher.",
      "أن يستخدم التلميذ نمط الجملة: I go to the park. I can see a tree.",
      "أن يجيب التلميذ عن سؤال: What can you see? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «ماذا ترى؟» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "ينظر المعلم من نافذة الفصل ويقول I can see a tree، ثم يدعو الأطفال ليقولوا ما يرونه.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: see وgo وdoctor وteacher، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: I go to the park. I can see a tree. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "لعبة أرى بعيني: يصف طفل شيئًا يراه في الفصل بجملة I can see a... ويخمن زملاؤه."
    ],
    "solvedExamplesAr": [
      "I can see a tree. 🌳 (أستطيع أن أرى شجرة.)",
      "I go to school. 🏫 (أذهب إلى المدرسة.)",
      "The teacher helps us learn. 👩‍🏫 (المعلم يساعدنا على التعلم.)"
    ],
    "dailyLifeAr": [
      "يقول الطفل ما يراه في طريقه: I can see a car.",
      "يحيي الطفل من يساعدون الحي ويشكرهم.",
      "يقول الطفل أين يذهب: I go to the park."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «ماذا ترى؟» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: What can you see?",
      "قل جملة كاملة من الدرس مثل: I go to the park. I can see a tree."
    ],
    "classActivitiesAr": [
      "لعبة أرى بعيني: يصف طفل شيئًا يراه في الفصل بجملة I can see a... ويخمن زملاؤه.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "نسيان can في جملة I can see.",
      "الخلط بين doctor وteacher.",
      "قول I go school دون to."
    ],
    "remediationAr": [
      "ترديد I can see كوحدة واحدة مع إشارة للعينين.",
      "بطاقات مهن مع أدواتها: سماعة للطبيب وكتاب للمعلم.",
      "تدريب I go to... مع بطاقات أماكن مختلفة."
    ],
    "homeworkAr": "قف مع أسرتك عند النافذة وقل ثلاث جمل تبدأ بـ I can see a... بالإنجليزية.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «ماذا ترى؟» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: What can you see?",
      "أكمل الجملة من الدرس وقلها كاملة: I go to the park. I can see a tree."
    ],
    "modelAnswersAr": [
      "see — go — doctor",
      "I can see a tree. 🌳 (أستطيع أن أرى شجرة.)",
      "I go to the park. I can see a tree."
    ],
    "exercises": [
      [
        "matching",
        "صل: 👀 «أرى» بالإنجليزية هي...",
        "Match: 👀 in English is...",
        [
          "أذهب",
          "أرى",
          "طبيب"
        ],
        [
          "go",
          "see",
          "doctor"
        ],
        1,
        "كلمة see تعني أرى.",
        "see means أرى.",
        "easy"
      ],
      [
        "fill",
        "أكمل: I can see a ____. 🌳",
        "Complete: I can see a ____. 🌳",
        [
          "شجرة",
          "سيارة",
          "طبيب"
        ],
        [
          "tree",
          "car",
          "doctor"
        ],
        0,
        "الصورة شجرة tree.",
        "The picture is a tree.",
        "easy"
      ],
      [
        "mcq",
        "ماذا ترى في الشارع؟ 🚗",
        "What can you see in the street? 🚗",
        [
          "أرى سريرًا",
          "أذهب إلى النوم",
          "أرى سيارة"
        ],
        [
          "I can see a bed",
          "I go to sleep",
          "I can see a car"
        ],
        2,
        "في الشارع نرى سيارة: I can see a car.",
        "In the street we see a car.",
        "medium"
      ],
      [
        "true-false",
        "المعلم teacher يساعدنا على التعلم.",
        "The teacher helps us learn.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "المعلم يعلمنا في المدرسة.",
        "The teacher teaches us at school.",
        "easy"
      ],
      [
        "order",
        "رتّب الكلمات لتكوين جملة: see / can / I / a tree",
        "Order the words to make a sentence: see / can / I / a tree",
        [
          "أرى أستطيع شجرة أنا",
          "أستطيع أن أرى شجرة",
          "شجرة أرى أنا أستطيع"
        ],
        [
          "See can I a tree",
          "I can see a tree",
          "A tree see I can"
        ],
        1,
        "الجملة الصحيحة: I can see a tree.",
        "The correct sentence is I can see a tree.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت c؟",
        "Which word starts with the c sound?",
        [
          "سيارة",
          "شجرة",
          "طبيب"
        ],
        [
          "car",
          "tree",
          "doctor"
        ],
        0,
        "كلمة car تبدأ بصوت c.",
        "Car starts with the c sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة doctor؟ 👨‍⚕️",
        "What does doctor mean? 👨‍⚕️",
        [
          "أرى",
          "أذهب",
          "طبيب"
        ],
        [
          "see",
          "go",
          "doctor"
        ],
        2,
        "كلمة doctor تعني طبيب.",
        "doctor means طبيب.",
        "easy"
      ],
      [
        "fill",
        "أكمل: The ____ helps sick people. 👨‍⚕️",
        "Complete: The ____ helps sick people. 👨‍⚕️",
        [
          "خباز",
          "طبيب",
          "معلم"
        ],
        [
          "baker",
          "doctor",
          "teacher"
        ],
        1,
        "الطبيب doctor يساعد المرضى.",
        "The doctor helps sick people.",
        "medium"
      ],
      [
        "mcq",
        "من يصنع الخبز؟ 👨‍🍳",
        "Who makes bread? 👨‍🍳",
        [
          "الخباز",
          "الطبيب",
          "ضابط الشرطة"
        ],
        [
          "The baker",
          "The doctor",
          "The police officer"
        ],
        0,
        "الخباز baker يصنع الخبز.",
        "The baker makes bread.",
        "medium"
      ],
      [
        "true-false",
        "الخباز baker يعمل في المستشفى.",
        "The baker works in the hospital.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "الخباز يصنع الخبز، والطبيب يعمل في المستشفى.",
        "The baker makes bread; the doctor works in the hospital.",
        "easy"
      ],
      [
        "matching",
        "صل: 👨‍🍳 «خباز» بالإنجليزية هي...",
        "Match: 👨‍🍳 in English is...",
        [
          "أرى",
          "خباز",
          "أذهب"
        ],
        [
          "see",
          "baker",
          "go"
        ],
        1,
        "كلمة baker تعني خباز.",
        "baker means خباز.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «سيارة»؟ 🚗",
        "Which English word means سيارة? 🚗",
        [
          "أرى",
          "أذهب",
          "سيارة"
        ],
        [
          "see",
          "go",
          "car"
        ],
        2,
        "كلمة car تعني سيارة.",
        "car means سيارة.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u6-l1",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u6",
    "unitTitleAr": "الوحدة السادسة: قصة — المشاركة والصداقة",
    "unitTitleEn": "Unit 6: Story — Sharing and Friendship",
    "order": 11,
    "titleAr": "قصة عن المشاركة",
    "titleEn": "A Sharing Story",
    "emoji": "🍎",
    "introAr": "أنا بوبي! اجلس واستمع، سأحكي لك قصة قصيرة أصلية عن صديقين وتفاحة حمراء.",
    "introEn": "I'm Bobby! Sit down and listen; I will tell you a short original story about two friends and a red apple.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "قبل القصة نتعرف على كلماتها: صديق وتفاحة ووجبة خفيفة، ونعرف معنى جائع ولطيف ويشارك. friend = صديق 🧑‍🤝‍🧑، share = يشارك 🤲، hungry = جائع 😋، apple = تفاحة 🍎، snack = وجبة خفيفة 🥪، kind = لطيف 💛، happy = سعيد 😊.",
        "Before the story, let's meet its words: friend, apple and snack, and learn hungry, kind and share. friend 🧑‍🤝‍🧑, share 🤲, hungry 😋, apple 🍎, snack 🥪, kind 💛, happy 😊.",
        "🧑‍🤝‍🧑 friend — 🤲 share — 😋 hungry",
        "🧑‍🤝‍🧑 friend — 🤲 share — 😋 hungry"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "القصة: نور معها تفاحة حمراء كبيرة. صديقها آدم جائع، فقد نسي وجبته الخفيفة. تقسم نور التفاحة نصفين وتشارك آدم. يأكلان معًا ويبتسمان. يقول آدم: Thank you, my friend! وتقول نور: You are welcome!",
        "The story: Nour has a big red apple. Her friend Adam is hungry; he forgot his snack. Nour cuts the apple in two and shares it with Adam. They eat together and smile. Adam says: Thank you, my friend! Nour says: You are welcome!",
        "Nour shares her apple. 🍎🤲 — Thank you, my friend!",
        "Nour shares her apple. — Thank you, my friend!"
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "صوت s نسمعه في share وsnack. قل مع بوبي: share, snack! ثم مثّل تقديم نصف تفاحة لصديقك وقل: This is for you!",
        "We hear the s sound in share and snack. Say with Bobby: share, snack! Then act out giving half an apple to your friend and say: This is for you!",
        "This is for you! 🍎",
        "This is for you!"
      ]
    ],
    "summaryAr": "قرأنا قصة أصلية عن نور التي شاركت تفاحتها مع صديقها الجائع آدم، فشعرا بالسعادة معًا.",
    "summaryEn": "We read an original story about Nour, who shared her apple with her hungry friend Adam, and they felt happy together.",
    "keywordsAr": [
      "friend",
      "share",
      "hungry",
      "apple",
      "snack",
      "kind",
      "قصة المشاركة"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: friend وshare وhungry وapple.",
      "أن يستخدم التلميذ نمط الجملة: Nour shares her apple. Thank you, my friend!",
      "أن يجيب التلميذ عن سؤال: Who shares the apple? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «قصة عن المشاركة» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يحمل المعلم تفاحة حقيقية أو مرسومة ويسأل الأطفال: ماذا تفعل لو كان صديقك جائعًا وليس معه طعام؟",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: friend وshare وhungry وapple، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: Nour shares her apple. Thank you, my friend! ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "تمثيل القصة في أزواج: طفل يقدم نصف تفاحة مرسومة ويقول This is for you، ويرد زميله Thank you."
    ],
    "solvedExamplesAr": [
      "Adam is hungry. 😋 (آدم جائع.)",
      "Nour shares her apple. 🍎 (نور تشارك تفاحتها.)",
      "Thank you, my friend! (شكرًا لك يا صديقي!)"
    ],
    "dailyLifeAr": [
      "يشارك الطفل وجبته الخفيفة مع صديق أو أخ.",
      "يقول الطفل Thank you عندما يشاركه أحد شيئًا.",
      "يلاحظ الطفل صديقًا يحتاج مساعدة ويعرض المشاركة."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «قصة عن المشاركة» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: Who shares the apple?",
      "قل جملة كاملة من الدرس مثل: Nour shares her apple. Thank you, my friend!"
    ],
    "classActivitiesAr": [
      "تمثيل القصة في أزواج: طفل يقدم نصف تفاحة مرسومة ويقول This is for you، ويرد زميله Thank you.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين hungry وangry لتشابه صوتيهما.",
      "نسيان ترتيب أحداث القصة.",
      "قول share دون ذكر ما نشاركه."
    ],
    "remediationAr": [
      "بطاقة بطن جائع لكلمة hungry ووجه غاضب لكلمة angry للمقارنة.",
      "بطاقات صور لأحداث القصة يرتبها الطفل أثناء الحكي.",
      "تدريب جملة Nour shares her apple كاملة مع التمثيل."
    ],
    "homeworkAr": "احكِ قصة نور وآدم لأسرتك بكلماتك، وشارك وجبة خفيفة مع أحد أفراد أسرتك.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «قصة عن المشاركة» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: Who shares the apple?",
      "أكمل الجملة من الدرس وقلها كاملة: Nour shares her apple. Thank you, my friend!"
    ],
    "modelAnswersAr": [
      "friend — share — hungry",
      "Adam is hungry. 😋 (آدم جائع.)",
      "Nour shares her apple. Thank you, my friend!"
    ],
    "exercises": [
      [
        "matching",
        "صل: 🧑‍🤝‍🧑 «صديق» بالإنجليزية هي...",
        "Match: 🧑‍🤝‍🧑 in English is...",
        [
          "يشارك",
          "صديق",
          "جائع"
        ],
        [
          "share",
          "friend",
          "hungry"
        ],
        1,
        "كلمة friend تعني صديق.",
        "friend means صديق.",
        "easy"
      ],
      [
        "fill",
        "أكمل: Nour shares her ____. 🍎",
        "Complete: Nour shares her ____. 🍎",
        [
          "تفاحة",
          "كرسي",
          "كتاب"
        ],
        [
          "apple",
          "chair",
          "book"
        ],
        0,
        "نور تشارك تفاحتها apple.",
        "Nour shares her apple.",
        "easy"
      ],
      [
        "mcq",
        "من شارك التفاحة في القصة؟",
        "Who shares the apple in the story?",
        [
          "آدم",
          "بوبي",
          "نور"
        ],
        [
          "Adam",
          "Bobby",
          "Nour"
        ],
        2,
        "نور هي التي شاركت تفاحتها.",
        "Nour shared her apple.",
        "medium"
      ],
      [
        "true-false",
        "نور قسمت التفاحة وشاركت آدم.",
        "Nour cut the apple and shared it with Adam.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "هذا ما حدث في القصة.",
        "That is what happened in the story.",
        "easy"
      ],
      [
        "order",
        "رتّب أحداث القصة: يبتسمان معًا ، آدم جائع ، نور تشارك التفاحة",
        "Order the story events: they smile together, Adam is hungry, Nour shares the apple",
        [
          "نور تشارك التفاحة، يبتسمان معًا، آدم جائع",
          "آدم جائع، نور تشارك التفاحة، يبتسمان معًا",
          "يبتسمان معًا، آدم جائع، نور تشارك التفاحة"
        ],
        [
          "Nour shares the apple, they smile together, Adam is hungry",
          "Adam is hungry, Nour shares the apple, they smile together",
          "They smile together, Adam is hungry, Nour shares the apple"
        ],
        1,
        "الأحداث بالترتيب: جوع آدم ثم المشاركة ثم الابتسام.",
        "The events in order: Adam is hungry, then sharing, then smiling.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت s؟",
        "Which word starts with the s sound?",
        [
          "وجبة خفيفة",
          "تفاحة",
          "صديق"
        ],
        [
          "snack",
          "apple",
          "friend"
        ],
        0,
        "كلمة snack تبدأ بصوت s.",
        "Snack starts with the s sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة hungry؟ 😋",
        "What does hungry mean? 😋",
        [
          "صديق",
          "يشارك",
          "جائع"
        ],
        [
          "friend",
          "share",
          "hungry"
        ],
        2,
        "كلمة hungry تعني جائع.",
        "hungry means جائع.",
        "easy"
      ],
      [
        "fill",
        "أكمل: Adam is ____. 😋",
        "Complete: Adam is ____. 😋",
        [
          "غاضب",
          "جائع",
          "نائم"
        ],
        [
          "angry",
          "hungry",
          "asleep"
        ],
        1,
        "آدم جائع hungry لأنه نسي وجبته.",
        "Adam is hungry because he forgot his snack.",
        "medium"
      ],
      [
        "mcq",
        "كيف شعر الصديقان في نهاية القصة؟",
        "How did the two friends feel at the end of the story?",
        [
          "سعيدين",
          "حزينين",
          "غاضبين"
        ],
        [
          "Happy",
          "Sad",
          "Angry"
        ],
        0,
        "في النهاية كانا سعيدين معًا.",
        "At the end they were happy together.",
        "medium"
      ],
      [
        "true-false",
        "أكل آدم وحده وكانت نور غاضبة.",
        "Adam ate alone and Nour was angry.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "أكلا معًا وكانا سعيدين.",
        "They ate together and were happy.",
        "easy"
      ],
      [
        "matching",
        "صل: 🥪 «وجبة خفيفة» بالإنجليزية هي...",
        "Match: 🥪 in English is...",
        [
          "صديق",
          "وجبة خفيفة",
          "يشارك"
        ],
        [
          "friend",
          "snack",
          "share"
        ],
        1,
        "كلمة snack تعني وجبة خفيفة.",
        "snack means وجبة خفيفة.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «سعيد»؟ 😊",
        "Which English word means سعيد? 😊",
        [
          "صديق",
          "يشارك",
          "سعيد"
        ],
        [
          "friend",
          "share",
          "happy"
        ],
        2,
        "كلمة happy تعني سعيد.",
        "happy means سعيد.",
        "hard"
      ]
    ]
  },
  {
    "id": "eg-g1-t2-en-u6-l2",
    "term": 2,
    "subject": "english",
    "unitId": "eg-g1-t2-en-u6",
    "unitTitleAr": "الوحدة السادسة: قصة — المشاركة والصداقة",
    "unitTitleEn": "Unit 6: Story — Sharing and Friendship",
    "order": 12,
    "titleAr": "أسئلة القصة وإعادة حكيها",
    "titleEn": "Story Questions and Retelling",
    "emoji": "💛",
    "introAr": "أنا بوبي! هل تذكر قصة نور وآدم؟ هيا نعيد حكيها بالترتيب ونتعلم قيمة المشاركة واللطف.",
    "introEn": "I'm Bobby! Do you remember the story of Nour and Adam? Let's retell it in order and learn about sharing and kindness.",
    "sections": [
      [
        "كلمات جديدة",
        "New words",
        "عندما نحكي قصة نرتب الأحداث بكلمات: أولًا ثم أخيرًا، حتى يفهم المستمع ما حدث. first = أولًا 1️⃣، then = ثم 2️⃣، finally = أخيرًا 🏁، share = يشارك 🤲، kind = لطيف 💛، friend = صديق 🧑‍🤝‍🧑، together = معًا 👫.",
        "When we tell a story, we order the events with the words first, then and finally, so the listener understands what happened. first 1️⃣, then 2️⃣, finally 🏁, share 🤲, kind 💛, friend 🧑‍🤝‍🧑, together 👫.",
        "1️⃣ first — 2️⃣ then — 🏁 finally",
        "1️⃣ first — 2️⃣ then — 🏁 finally"
      ],
      [
        "جمل نتكلم بها",
        "Sentences we say",
        "نعيد حكي القصة: First, Adam is hungry. Then, Nour shares her apple. Finally, they are happy together. المشاركة لطف يجعل الأصدقاء سعداء.",
        "We retell the story: First, Adam is hungry. Then, Nour shares her apple. Finally, they are happy together. Sharing is kindness that makes friends happy.",
        "First... Then... Finally, they are happy together. 👫",
        "First... Then... Finally, they are happy together."
      ],
      [
        "صوت وكلام",
        "Sounds and speaking",
        "هيا نتكلم! احكِ القصة لصديقك مستخدمًا first وthen وfinally، وارفع إصبعًا عند كل حدث. صوت f نسمعه في first وfriend وfinally.",
        "Let's speak! Retell the story to your friend using first, then and finally, raising one finger for each event. We hear the f sound in first, friend and finally.",
        "f: first 1️⃣ — friend 🧑‍🤝‍🧑 — finally 🏁",
        "f: first, friend, finally"
      ]
    ],
    "summaryAr": "أعدنا حكي قصة المشاركة بكلمات first وthen وfinally، وتعلمنا أن المشاركة واللطف يجعلان الأصدقاء سعداء.",
    "summaryEn": "We retold the sharing story with first, then and finally, and learned that sharing and kindness make friends happy.",
    "keywordsAr": [
      "first",
      "then",
      "finally",
      "share",
      "kind",
      "together",
      "إعادة الحكي"
    ],
    "objectivesAr": [
      "أن يتعرف التلميذ على كلمات الدرس وينطقها: first وthen وfinally وshare.",
      "أن يستخدم التلميذ نمط الجملة: First, Adam is hungry. Then, Nour shares. Finally, they are happy.",
      "أن يجيب التلميذ عن سؤال: What happens first in the story? بجملة قصيرة."
    ],
    "outcomesAr": [
      "يسمي التلميذ كلمات «أسئلة القصة وإعادة حكيها» بالإنجليزية عند رؤية صورها.",
      "يتحدث التلميذ بجملة إنجليزية قصيرة صحيحة عن موضوع الدرس."
    ],
    "skillsAr": [
      "الاستماع والتحدث بالإنجليزية",
      "اكتساب مفردات جديدة",
      "النطق الصحيح والثقة في الكلام"
    ],
    "prerequisitesAr": [
      "القدرة على ترديد كلمات وجمل قصيرة بعد المعلم.",
      "معرفة معنى موضوع الدرس بالعربية من الحياة اليومية."
    ],
    "hookAr": "يعرض المعلم ثلاث صور من القصة بترتيب خاطئ ويطلب من الأطفال ترتيبها قبل إعادة الحكي.",
    "teachingStepsAr": [
      "يبدأ المعلم بالتهيئة ويشجع الأطفال على التخمين والمشاركة.",
      "يقدم كلمات الدرس بالصور والحركات: first وthen وfinally وshare، ويرددها الأطفال جماعيًا ثم فرديًا.",
      "يقدم نمط الجملة على السبورة مع مثال: First, Adam is hungry. Then, Nour shares. Finally, they are happy. ويتدرب الأطفال في أزواج.",
      "نشاط صوتي وتحدث: يردد الأطفال كلمات قسم «صوت وكلام» مع الحركات والإيقاع.",
      "سلسلة الحكي: يقول كل طفل حدثًا واحدًا من القصة مستخدمًا first أو then أو finally حتى تكتمل القصة."
    ],
    "solvedExamplesAr": [
      "First, Adam is hungry. (أولًا، آدم جائع.)",
      "Then, Nour shares her apple. 🍎 (ثم تشارك نور تفاحتها.)",
      "Finally, they are happy together. 👫 (أخيرًا، هما سعيدان معًا.)"
    ],
    "dailyLifeAr": [
      "يحكي الطفل يومه لأسرته بكلمات first وthen وfinally.",
      "يشارك الطفل ألعابه مع أصدقائه بلطف.",
      "يشكر الطفل من يشاركه ويقول Thank you."
    ],
    "oralQuestionsAr": [
      "كيف نقول كلمات درس «أسئلة القصة وإعادة حكيها» بالإنجليزية؟ اذكر ثلاثًا منها.",
      "أجب بالإنجليزية: What happens first in the story?",
      "قل جملة كاملة من الدرس مثل: First, Adam is hungry. Then, Nour shares. Finally, they are happy."
    ],
    "classActivitiesAr": [
      "سلسلة الحكي: يقول كل طفل حدثًا واحدًا من القصة مستخدمًا first أو then أو finally حتى تكتمل القصة.",
      "لعبة البطاقات: يرفع المعلم صورة ويسميها الأطفال بالإنجليزية بسرعة.",
      "ترديد جماعي بإيقاع وتصفيق لكلمات الدرس وجملته الأساسية."
    ],
    "commonMistakesAr": [
      "الخلط بين then وfinally.",
      "حكي الأحداث دون ترتيب.",
      "نسيان قيمة القصة والتركيز على التفاحة فقط."
    ],
    "remediationAr": [
      "ثلاث بطاقات مرقمة 1 و2 و3 يضعها الطفل تحت كل حدث.",
      "صور الأحداث مرتبة على خط زمني أثناء الحكي.",
      "سؤال ختامي ثابت: ماذا تعلمنا من القصة؟ مع إجابة جماعية."
    ],
    "homeworkAr": "احكِ القصة لأسرتك مستخدمًا first وthen وfinally، وارسم الحدث الأخير.",
    "extraExercisesAr": [
      "قل ثلاث كلمات من درس «أسئلة القصة وإعادة حكيها» بالإنجليزية وارسم واحدة منها.",
      "أجب شفهيًا: What happens first in the story?",
      "أكمل الجملة من الدرس وقلها كاملة: First, Adam is hungry. Then, Nour shares. Finally, they are happy."
    ],
    "modelAnswersAr": [
      "first — then — finally",
      "First, Adam is hungry. (أولًا، آدم جائع.)",
      "First, Adam is hungry. Then, Nour shares. Finally, they are happy."
    ],
    "exercises": [
      [
        "matching",
        "صل: 1️⃣ «أولًا» بالإنجليزية هي...",
        "Match: 1️⃣ in English is...",
        [
          "ثم",
          "أولًا",
          "أخيرًا"
        ],
        [
          "then",
          "first",
          "finally"
        ],
        1,
        "كلمة first تعني أولًا.",
        "first means أولًا.",
        "easy"
      ],
      [
        "fill",
        "أكمل: First Adam is hungry. ____, Nour shares her apple.",
        "Complete: First Adam is hungry. ____, Nour shares her apple.",
        [
          "ثم",
          "أخيرًا",
          "أبدًا"
        ],
        [
          "Then",
          "Finally",
          "Never"
        ],
        0,
        "بعد first نستخدم then للحدث الثاني.",
        "After first, we use then for the second event.",
        "easy"
      ],
      [
        "mcq",
        "ماذا حدث أولًا في القصة؟",
        "What happened first in the story?",
        [
          "ابتسما معًا",
          "شاركت نور التفاحة",
          "كان آدم جائعًا"
        ],
        [
          "They smiled together",
          "Nour shared the apple",
          "Adam was hungry"
        ],
        2,
        "أول حدث: كان آدم جائعًا.",
        "First, Adam was hungry.",
        "medium"
      ],
      [
        "true-false",
        "المشاركة تجعل الأصدقاء سعداء.",
        "Sharing makes friends happy.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        0,
        "هذا درس القصة.",
        "That is the lesson of the story.",
        "easy"
      ],
      [
        "order",
        "رتّب كلمات الترتيب: finally ، first ، then",
        "Order the sequence words: finally, first, then",
        [
          "ثم، أولًا، أخيرًا",
          "أولًا، ثم، أخيرًا",
          "أخيرًا، ثم، أولًا"
        ],
        [
          "then, first, finally",
          "first, then, finally",
          "finally, then, first"
        ],
        1,
        "الترتيب: first ثم then ثم finally.",
        "The order is first, then, finally.",
        "hard"
      ],
      [
        "mcq",
        "أي كلمة تبدأ بصوت f؟",
        "Which word starts with the f sound?",
        [
          "صديق",
          "يشارك",
          "معًا"
        ],
        [
          "friend",
          "share",
          "together"
        ],
        0,
        "كلمة friend تبدأ بصوت f.",
        "Friend starts with the f sound.",
        "medium"
      ]
    ],
    "quiz": [
      [
        "mcq",
        "ما معنى كلمة finally؟ 🏁",
        "What does finally mean? 🏁",
        [
          "أولًا",
          "ثم",
          "أخيرًا"
        ],
        [
          "first",
          "then",
          "finally"
        ],
        2,
        "كلمة finally تعني أخيرًا.",
        "finally means أخيرًا.",
        "easy"
      ],
      [
        "fill",
        "أكمل: Sharing is ____. 💛",
        "Complete: Sharing is ____. 💛",
        [
          "غضب",
          "لطف",
          "حزن"
        ],
        [
          "angry",
          "kind",
          "sad"
        ],
        1,
        "المشاركة لطف kind.",
        "Sharing is kind.",
        "medium"
      ],
      [
        "mcq",
        "ماذا حدث أخيرًا في القصة؟",
        "What happened finally in the story?",
        [
          "كانا سعيدين معًا",
          "نسي آدم وجبته",
          "بكى آدم"
        ],
        [
          "They were happy together",
          "Adam forgot his snack",
          "Adam cried"
        ],
        0,
        "أخيرًا كانا سعيدين معًا.",
        "Finally, they were happy together.",
        "medium"
      ],
      [
        "true-false",
        "الصديق اللطيف لا يساعد أصدقاءه أبدًا.",
        "A kind friend never helps his friends.",
        [
          "صح",
          "خطأ"
        ],
        [
          "True",
          "False"
        ],
        1,
        "الصديق اللطيف يساعد ويشارك.",
        "A kind friend helps and shares.",
        "easy"
      ],
      [
        "matching",
        "صل: 💛 «لطيف» بالإنجليزية هي...",
        "Match: 💛 in English is...",
        [
          "أولًا",
          "لطيف",
          "ثم"
        ],
        [
          "first",
          "kind",
          "then"
        ],
        1,
        "كلمة kind تعني لطيف.",
        "kind means لطيف.",
        "easy"
      ],
      [
        "mcq",
        "أي كلمة إنجليزية تعني «معًا»؟ 👫",
        "Which English word means معًا? 👫",
        [
          "أولًا",
          "ثم",
          "معًا"
        ],
        [
          "first",
          "then",
          "together"
        ],
        2,
        "كلمة together تعني معًا.",
        "together means معًا.",
        "hard"
      ]
    ]
  }
];

export const GRADE1_ENGLISH_T2_LESSONS: CurriculumLesson[] = SPECS.map(buildLesson);
