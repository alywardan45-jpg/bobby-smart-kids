/**
 * Bobby Smart Kids — Egyptian curriculum, Grade 1, Term 1, first unit.
 * Arabic (letters/sounds & first words), Math (numbers to 10, counting,
 * comparing) and English (Connect-style Unit 1: greetings, colours, numbers).
 * All explanations, examples and questions are original content written for
 * this app; no textbook text is copied.
 *
 * Question encoding: every question is graded uniformly by `correctIndex`
 * into `optionsAr` / `optionsEn`. For `fill`, `matching` and `order`
 * questions the options are the candidate completions / matches / orderings,
 * so the UI can grade all types the same way; `type` only changes how the
 * prompt is presented.
 */
import type { CurriculumLesson, CurriculumQuiz } from "./types";

export type { CurriculumLesson, CurriculumQuiz, Question, TeacherGuide } from "./types";

export const GRADE1_LESSONS: CurriculumLesson[] = [
  {
    "id": "eg-g1-t1-ar-u1-l1",
    "grade": "g1",
    "term": 1,
    "subject": "arabic",
    "unitId": "eg-g1-t1-ar-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: حُرُوفِي وَكَلِمَاتِي الْأُولَى",
    "order": 1,
    "titleAr": "حَرْفَا الْمِيمِ وَالْبَاءِ وَأَصْوَاتُهُمَا",
    "titleEn": "The Letters Meem and Baa and Their Sounds",
    "emoji": "🔤",
    "child": {
      "introAr": "أَهْلًا بِكَ يَا بَطَلُ! الْيَوْمَ سَنَتَعَرَّفُ عَلَى صَدِيقَيْنِ جَدِيدَيْنِ مِنَ الْحُرُوفِ: حَرْفِ الْمِيمِ «م» وَحَرْفِ الْبَاءِ «ب»، وَسَنَسْمَعُ صَوْتَ كُلٍّ مِنْهُمَا فِي كَلِمَاتٍ نُحِبُّهَا.",
      "introEn": "Hello, champion! Today we meet two new letter friends: meem (م) and baa (ب), and hear their sounds in words we love.",
      "sections": [
        {
          "headingAr": "صَوْتُ حَرْفِ الْمِيمِ «م»",
          "headingEn": "The sound of meem (م)",
          "bodyAr": "عِنْدَمَا نَقُولُ «م» تُغْلَقُ شَفَتَانَا قَلِيلًا ثُمَّ يَخْرُجُ الصَّوْتُ مِنْ أَنْفِنَا: مْ... مْ. نَسْمَعُ هَذَا الصَّوْتَ فِي بِدَايَةِ كَلِمَةِ «مَوْز» وَكَلِمَةِ «مَامَا».",
          "bodyEn": "When we say the meem sound, our lips close a little and the sound comes through our nose: mmm. We hear it at the start of mawz (banana) and mama.",
          "exampleAr": "مَوْز 🍌 — مَامَا 👩 — مِقَصّ ✂️",
          "exampleEn": "mawz (banana) — mama — miqass (scissors)"
        },
        {
          "headingAr": "صَوْتُ حَرْفِ الْبَاءِ «ب»",
          "headingEn": "The sound of baa (ب)",
          "bodyAr": "حَرْفُ الْبَاءِ «ب» لَهُ نُقْطَةٌ وَاحِدَةٌ تَحْتَهُ، وَصَوْتُهُ يَخْرُجُ مِنْ شَفَتَيْنَا بِقُوَّةٍ صَغِيرَةٍ: بْ... بْ. نَسْمَعُهُ فِي بِدَايَةِ كَلِمَةِ «بَاب» وَكَلِمَةِ «بَطَّة».",
          "bodyEn": "Baa (ب) has one dot under it. Its sound pops from our lips: b, b. We hear it at the start of baab (door) and batta (duck).",
          "exampleAr": "بَاب 🚪 — بَطَّة 🦆 — بَابَا 👨",
          "exampleEn": "baab (door) — batta (duck) — baba (dad)"
        },
        {
          "headingAr": "أَقْرَأُ الْمَقَاطِعَ وَأُمَيِّزُ الصَّوْتَيْنِ",
          "headingEn": "Reading syllables and telling the sounds apart",
          "bodyAr": "إِذَا وَضَعْنَا حَرَكَةً عَلَى الْحَرْفِ صَارَ مَقْطَعًا نَقْرَؤُهُ: مَا، مُو، مِي، وَبَا، بُو، بِي. وَعِنْدَمَا نَجْمَعُ مَقْطَعَيْنِ نَصْنَعُ كَلِمَةً: مَا + مَا = مَامَا، وَبَا + بَا = بَابَا.",
          "bodyEn": "With a vowel mark, a letter becomes a syllable we can read: maa, moo, mee and baa, boo, bee. Two syllables make a word: maa + maa = mama, baa + baa = baba.",
          "exampleAr": "مَا + مَا = مَامَا ❤️ ، بَا + بَا = بَابَا ❤️",
          "exampleEn": "maa + maa = mama, baa + baa = baba"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا صَوْتَ الْمِيمِ «م» فِي مَوْز وَمَامَا، وَصَوْتَ الْبَاءِ «ب» ذِي النُّقْطَةِ الْوَاحِدَةِ تَحْتَهُ فِي بَاب وَبَطَّة، وَقَرَأْنَا مَقَاطِعَ مِثْلَ مَا وَبَا.",
      "summaryEn": "We learned the meem sound in mawz and mama, the baa sound (one dot below) in baab and batta, and read syllables like maa and baa."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يُمَيِّزَ التِّلْمِيذُ صَوْتَ حَرْفِ الْمِيمِ فِي بِدَايَةِ الْكَلِمَاتِ.",
        "أَنْ يُمَيِّزَ التِّلْمِيذُ صَوْتَ حَرْفِ الْبَاءِ وَيَعْرِفَ أَنَّ لَهُ نُقْطَةً وَاحِدَةً تَحْتَهُ.",
        "أَنْ يَقْرَأَ التِّلْمِيذُ مَقَاطِعَ مِثْلَ مَا وَبَا وَيَجْمَعَهَا فِي كَلِمَاتٍ قَصِيرَةٍ."
      ],
      "outcomesAr": [
        "يَنْطِقُ التِّلْمِيذُ صَوْتَيِ الْمِيمِ وَالْبَاءِ نُطْقًا صَحِيحًا.",
        "يُحَدِّدُ التِّلْمِيذُ الْحَرْفَ الْأَوَّلَ فِي كَلِمَاتٍ مَسْمُوعَةٍ مِثْلَ مَوْز وَبَاب."
      ],
      "skillsAr": [
        "الِاسْتِمَاعُ وَالتَّمْيِيزُ الصَّوْتِيُّ",
        "النُّطْقُ الصَّحِيحُ",
        "الْقِرَاءَةُ الْمَقْطَعِيَّةُ"
      ],
      "prerequisitesAr": [
        "مَعْرِفَةُ أَسْمَاءِ بَعْضِ الْأَشْيَاءِ الْمَأْلُوفَةِ مِثْلَ الْمَوْزِ وَالْبَابِ.",
        "الْقُدْرَةُ عَلَى تَرْدِيدِ الْأَصْوَاتِ بَعْدَ الْمُعَلِّمِ."
      ],
      "hookAr": "يُخْرِجُ الْمُعَلِّمُ مَوْزَةً وَصُورَةَ بَابٍ مِنْ صُنْدُوقِ الْمُفَاجَآتِ وَيَسْأَلُ: مَا الصَّوْتُ الَّذِي تَسْمَعُونَهُ فِي أَوَّلِ كُلِّ كَلِمَةٍ؟",
      "teachingStepsAr": [
        "يَنْطِقُ الْمُعَلِّمُ صَوْتَ الْمِيمِ مُطَوَّلًا «مْ...» وَيُقَلِّدُهُ الْأَطْفَالُ مَعَ لَمْسِ الشَّفَتَيْنِ.",
        "يَعْرِضُ الْمُعَلِّمُ بِطَاقَاتِ مَوْز وَمَامَا وَمِقَصّ وَيُبْرِزُ الْحَرْفَ الْأَوَّلَ بِلَوْنٍ مُخْتَلِفٍ.",
        "يُقَدِّمُ حَرْفَ الْبَاءِ مَعَ التَّنْبِيهِ إِلَى النُّقْطَةِ الْوَاحِدَةِ تَحْتَهُ وَأَمْثِلَةِ بَاب وَبَطَّة وَبَابَا.",
        "يَقْرَأُ الْأَطْفَالُ الْمَقَاطِعَ مَا بَا مُو بُو مِي بِي ثُمَّ يَجْمَعُونَ مَامَا وَبَابَا.",
        "لُعْبَةُ رَفْعِ الْبِطَاقَةِ: يَرْفَعُ الطِّفْلُ بِطَاقَةَ م أَوْ ب حَسَبَ صَوْتِ الْكَلِمَةِ الَّتِي يَسْمَعُهَا."
      ],
      "solvedExamplesAr": [
        "مَوْز: أَوَّلُ صَوْتٍ فِيهَا «م» فَهِيَ تَبْدَأُ بِالْمِيمِ.",
        "بَطَّة: أَوَّلُ صَوْتٍ فِيهَا «ب» فَهِيَ تَبْدَأُ بِالْبَاءِ.",
        "مَا + مَا = مَامَا."
      ],
      "dailyLifeAr": [
        "يَبْحَثُ الطِّفْلُ فِي الْمَنْزِلِ عَنْ شَيْءٍ يَبْدَأُ بِالْمِيمِ مِثْلَ مِلْعَقَةٍ.",
        "يُشِيرُ الطِّفْلُ إِلَى بَابِ الْفَصْلِ وَيَقُولُ صَوْتَهُ الْأَوَّلَ.",
        "يُنَادِي الطِّفْلُ مَامَا وَبَابَا وَيُلَاحِظُ الصَّوْتَ الْأَوَّلَ فِي كُلِّ كَلِمَةٍ."
      ],
      "oralQuestionsAr": [
        "مَا صَوْتُ حَرْفِ الْمِيمِ؟",
        "أَيْنَ تَقَعُ نُقْطَةُ حَرْفِ الْبَاءِ؟",
        "مَا الْكَلِمَةُ الَّتِي تَبْدَأُ بِالْبَاءِ: مَوْز أَمْ بَاب؟"
      ],
      "classActivitiesAr": [
        "تَصْنِيفُ بِطَاقَاتِ الصُّوَرِ إِلَى مَجْمُوعَتَيْنِ: تَبْدَأُ بِمِيمٍ أَوْ تَبْدَأُ بِبَاءٍ.",
        "تَشْكِيلُ حَرْفَيِ م وَب بِالصَّلْصَالِ.",
        "الْغِنَاءُ مَعَ التَّصْفِيقِ عِنْدَ سَمَاعِ صَوْتِ الْمِيمِ فِي قَائِمَةِ كَلِمَاتٍ."
      ],
      "commonMistakesAr": [
        "الْخَلْطُ بَيْنَ صَوْتَيِ الْمِيمِ وَالْبَاءِ لِأَنَّ كِلَيْهِمَا يَخْرُجُ مِنَ الشَّفَتَيْنِ.",
        "نِسْيَانُ نُقْطَةِ الْبَاءِ أَوْ وَضْعُهَا فَوْقَ الْحَرْفِ.",
        "قِرَاءَةُ الْمَقْطَعِ حَرْفًا حَرْفًا بَدَلًا مِنْ قِرَاءَتِهِ دَفْعَةً وَاحِدَةً."
      ],
      "remediationAr": [
        "التَّدَرُّبُ عَلَى الْإِحْسَاسِ بِاهْتِزَازِ الْأَنْفِ مَعَ الْمِيمِ وَانْفِجَارِ الصَّوْتِ مَعَ الْبَاءِ.",
        "تَلْوِينُ نُقْطَةِ الْبَاءِ بِلَوْنٍ أَحْمَرَ فِي بِطَاقَاتِ التَّدْرِيبِ.",
        "تَكْرَارُ قِرَاءَةِ الْمَقَاطِعِ بِبِطَاقَاتٍ مُتَحَرِّكَةٍ حَتَّى تَثْبُتَ."
      ],
      "summaryAr": "تَعَرَّفْنَا عَلَى صَوْتَيِ الْمِيمِ وَالْبَاءِ، وَمَيَّزْنَاهُمَا فِي أَوَّلِ الْكَلِمَاتِ، وَقَرَأْنَا مَقَاطِعَ وَجَمَعْنَاهَا فِي مَامَا وَبَابَا.",
      "homeworkAr": "ارْسُمْ شَيْئًا يَبْدَأُ بِالْمِيمِ وَشَيْئًا يَبْدَأُ بِالْبَاءِ، وَقُلْ صَوْتَ كُلٍّ مِنْهُمَا لِأُسْرَتِكَ.",
      "extraExercisesAr": [
        "قُلْ ثَلَاثَ كَلِمَاتٍ تَبْدَأُ بِالْمِيمِ.",
        "قُلْ ثَلَاثَ كَلِمَاتٍ تَبْدَأُ بِالْبَاءِ.",
        "اقْرَأْ: مَا، بَا، مُو، بُو، مِي، بِي."
      ],
      "modelAnswersAr": [
        "مَوْز، مَامَا، مِقَصّ (أَوْ أَيُّ كَلِمَاتٍ صَحِيحَةٍ).",
        "بَاب، بَطَّة، بَابَا (أَوْ أَيُّ كَلِمَاتٍ صَحِيحَةٍ).",
        "مَا، بَا، مُو، بُو، مِي، بِي."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-ar-u1-l1-ex1",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِصَوْتِ الْمِيمِ «م»؟",
        "promptEn": "Which word starts with the meem sound?",
        "optionsAr": [
          "مَوْز",
          "بَاب",
          "تُفَّاح"
        ],
        "optionsEn": [
          "mawz (banana)",
          "baab (door)",
          "tuffaah (apple)"
        ],
        "correctIndex": 0,
        "explanationAr": "كَلِمَةُ مَوْز تَبْدَأُ بِصَوْتِ الْمِيمِ.",
        "explanationEn": "Mawz starts with the meem sound.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-ex2",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِصَوْتِ الْبَاءِ «ب»؟",
        "promptEn": "Which word starts with the baa sound?",
        "optionsAr": [
          "قَمَر",
          "بَطَّة",
          "سَمَك"
        ],
        "optionsEn": [
          "qamar (moon)",
          "batta (duck)",
          "samak (fish)"
        ],
        "correctIndex": 1,
        "explanationAr": "كَلِمَةُ بَطَّة تَبْدَأُ بِصَوْتِ الْبَاءِ.",
        "explanationEn": "Batta starts with the baa sound.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: __َامَا",
        "promptEn": "Complete the word: __aama",
        "optionsAr": [
          "ب",
          "م",
          "ن"
        ],
        "optionsEn": [
          "baa",
          "meem",
          "noon"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ مَامَا وَتَبْدَأُ بِالْمِيمِ.",
        "explanationEn": "The word is mama and starts with meem.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-ex4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «مَوْز» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word mawz starts with the letter...",
        "optionsAr": [
          "ب",
          "أ",
          "م"
        ],
        "optionsEn": [
          "baa",
          "alif",
          "meem"
        ],
        "correctIndex": 2,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي مَوْز هُوَ الْمِيمُ.",
        "explanationEn": "The first sound in mawz is meem.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-ex5",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «بَاب» تَبْدَأُ بِحَرْفِ الْبَاءِ.",
        "promptEn": "The word baab starts with baa.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، بَاب تَبْدَأُ بِالْبَاءِ.",
        "explanationEn": "Yes, baab starts with baa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «مَامَا»:",
        "promptEn": "Order the syllables to make the word mama:",
        "optionsAr": [
          "بَا - بَا",
          "مَا - مَا",
          "مُو - مَا"
        ],
        "optionsEn": [
          "baa - baa",
          "maa - maa",
          "moo - maa"
        ],
        "correctIndex": 1,
        "explanationAr": "مَا + مَا = مَامَا.",
        "explanationEn": "Maa + maa = mama.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-ar-u1-l1-q1",
        "type": "mcq",
        "promptAr": "مَا أَوَّلُ صَوْتٍ فِي كَلِمَةِ «مِقَصّ»؟",
        "promptEn": "What is the first sound in miqass (scissors)?",
        "optionsAr": [
          "ب",
          "م",
          "ت"
        ],
        "optionsEn": [
          "baa",
          "meem",
          "taa"
        ],
        "correctIndex": 1,
        "explanationAr": "مِقَصّ تَبْدَأُ بِصَوْتِ الْمِيمِ.",
        "explanationEn": "Miqass starts with meem.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-q2",
        "type": "mcq",
        "promptAr": "مَا أَوَّلُ صَوْتٍ فِي كَلِمَةِ «بُرْتُقَال»؟",
        "promptEn": "What is the first sound in burtuqaal (orange)?",
        "optionsAr": [
          "ب",
          "م",
          "ن"
        ],
        "optionsEn": [
          "baa",
          "meem",
          "noon"
        ],
        "correctIndex": 0,
        "explanationAr": "بُرْتُقَال تَبْدَأُ بِصَوْتِ الْبَاءِ.",
        "explanationEn": "Burtuqaal starts with baa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-q3",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: __َاب",
        "promptEn": "Complete the word: __aab",
        "optionsAr": [
          "مَ",
          "بَ",
          "تَ"
        ],
        "optionsEn": [
          "ma",
          "ba",
          "ta"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ بَاب وَتَبْدَأُ بِالْبَاءِ.",
        "explanationEn": "The word is baab and starts with baa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-q4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «بِطِّيخ» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word batteekh (watermelon) starts with...",
        "optionsAr": [
          "م",
          "ت",
          "ب"
        ],
        "optionsEn": [
          "meem",
          "taa",
          "baa"
        ],
        "correctIndex": 2,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي بِطِّيخ هُوَ الْبَاءُ.",
        "explanationEn": "The first sound in batteekh is baa.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-q5",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «مَوْز» تَبْدَأُ بِحَرْفِ الْبَاءِ.",
        "promptEn": "The word mawz starts with baa.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "مَوْز تَبْدَأُ بِالْمِيمِ لَا بِالْبَاءِ.",
        "explanationEn": "Mawz starts with meem, not baa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l1-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «بَابَا»:",
        "promptEn": "Order the syllables to make the word baba:",
        "optionsAr": [
          "مَا - بَا",
          "بَا - بَا",
          "بُو - بُو"
        ],
        "optionsEn": [
          "maa - baa",
          "baa - baa",
          "boo - boo"
        ],
        "correctIndex": 1,
        "explanationAr": "بَا + بَا = بَابَا.",
        "explanationEn": "Baa + baa = baba.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-ar-u1-l2",
    "grade": "g1",
    "term": 1,
    "subject": "arabic",
    "unitId": "eg-g1-t1-ar-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: حُرُوفِي وَكَلِمَاتِي الْأُولَى",
    "order": 2,
    "titleAr": "حَرْفَا الْأَلِفِ وَالنُّونِ وَكَلِمَاتِي",
    "titleEn": "The Letters Alif and Noon and My Words",
    "emoji": "🦁",
    "child": {
      "introAr": "سَنُقَابِلُ الْيَوْمَ حَرْفَيْنِ جَدِيدَيْنِ: الْأَلِفَ «أ» الطَّوِيلَةَ، وَالنُّونَ «ن» الَّتِي تُشْبِهُ الطَّبَقَ الصَّغِيرَ وَفَوْقَهَا نُقْطَةٌ. وَسَنَتَعَلَّمُ أَنْ نَقُولَ: أَنَا!",
      "introEn": "Today we meet two new letters: the tall alif (أ) and noon (ن), which looks like a small bowl with a dot above it. We will also learn to say: ana (I)!",
      "sections": [
        {
          "headingAr": "صَوْتُ حَرْفِ الْأَلِفِ «أ»",
          "headingEn": "The sound of alif (أ)",
          "bodyAr": "الْأَلِفُ حَرْفٌ طَوِيلٌ يَقِفُ بِاسْتِقَامَةٍ، وَصَوْتُهُ يَخْرُجُ مِنْ آخِرِ الْحَلْقِ: أَ... أَ. نَسْمَعُهُ فِي بِدَايَةِ كَلِمَةِ «أَسَد» وَكَلِمَةِ «أَرْنَب».",
          "bodyEn": "Alif is a tall, straight letter. Its sound comes from the back of the throat: a, a. We hear it at the start of asad (lion) and arnab (rabbit).",
          "exampleAr": "أَسَد 🦁 — أَرْنَب 🐰 — أُذُن 👂",
          "exampleEn": "asad (lion) — arnab (rabbit) — udhun (ear)"
        },
        {
          "headingAr": "صَوْتُ حَرْفِ النُّونِ «ن»",
          "headingEn": "The sound of noon (ن)",
          "bodyAr": "النُّونُ «ن» تُشْبِهُ طَبَقًا صَغِيرًا وَفَوْقَهَا نُقْطَةٌ وَاحِدَةٌ، وَصَوْتُهَا يَخْرُجُ مِنْ أَنْفِنَا: نْ... نْ. نَسْمَعُهَا فِي بِدَايَةِ كَلِمَةِ «نَجْم» وَكَلِمَةِ «نَحْلَة».",
          "bodyEn": "Noon (ن) looks like a small bowl with one dot above it. Its sound comes through our nose: nnn. We hear it at the start of najm (star) and nahla (bee).",
          "exampleAr": "نَجْم ⭐ — نَحْلَة 🐝 — نَهْر 🏞️",
          "exampleEn": "najm (star) — nahla (bee) — nahr (river)"
        },
        {
          "headingAr": "أَقُولُ: أَنَا، مَامَا، بَابَا",
          "headingEn": "I say: ana, mama, baba",
          "bodyAr": "عِنْدَمَا نَجْمَعُ «أَ» مَعَ «نَا» نَقُولُ «أَنَا»، وَهِيَ كَلِمَةٌ نَقُولُهَا عَنْ أَنْفُسِنَا. وَالْآنَ نَعْرِفُ كَلِمَاتٍ جَمِيلَةً: أَنَا، مَامَا، بَابَا.",
          "bodyEn": "When we put a and naa together we say ana (I), the word we use for ourselves. Now we know lovely words: ana, mama, baba.",
          "exampleAr": "أَ + نَا = أَنَا 🙋",
          "exampleEn": "a + naa = ana (I)"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا صَوْتَ الْأَلِفِ «أ» فِي أَسَد وَأَرْنَب، وَصَوْتَ النُّونِ «ن» ذَاتِ النُّقْطَةِ فَوْقَهَا فِي نَجْم وَنَحْلَة، وَقُلْنَا كَلِمَةَ «أَنَا».",
      "summaryEn": "We learned the alif sound in asad and arnab, the noon sound (dot above) in najm and nahla, and said the word ana (I)."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يُمَيِّزَ التِّلْمِيذُ صَوْتَ حَرْفِ الْأَلِفِ فِي بِدَايَةِ الْكَلِمَاتِ.",
        "أَنْ يُمَيِّزَ التِّلْمِيذُ صَوْتَ حَرْفِ النُّونِ وَيَعْرِفَ أَنَّ نُقْطَتَهَا فَوْقَهَا.",
        "أَنْ يَقْرَأَ التِّلْمِيذُ كَلِمَاتِ أَنَا وَمَامَا وَبَابَا قِرَاءَةً صَحِيحَةً."
      ],
      "outcomesAr": [
        "يَنْطِقُ التِّلْمِيذُ صَوْتَيِ الْأَلِفِ وَالنُّونِ نُطْقًا صَحِيحًا.",
        "يُقَدِّمُ التِّلْمِيذُ نَفْسَهُ بِكَلِمَةِ «أَنَا» مَعَ اسْمِهِ."
      ],
      "skillsAr": [
        "الِاسْتِمَاعُ وَالتَّمْيِيزُ الصَّوْتِيُّ",
        "التَّحَدُّثُ وَتَقْدِيمُ النَّفْسِ",
        "الْقِرَاءَةُ الْمَقْطَعِيَّةُ"
      ],
      "prerequisitesAr": [
        "تَمْيِيزُ صَوْتَيِ الْمِيمِ وَالْبَاءِ مِنَ الدَّرْسِ السَّابِقِ.",
        "مَعْرِفَةُ أَسْمَاءِ الْأَسَدِ وَالْأَرْنَبِ وَالنَّجْمِ."
      ],
      "hookAr": "يَقِفُ الْمُعَلِّمُ وَيَقُولُ: أَنَا الْمُعَلِّمُ، ثُمَّ يَسْأَلُ كُلَّ طِفْلٍ: وَأَنْتَ، مَنْ أَنْتَ؟ فَيُجِيبُ: أَنَا...",
      "teachingStepsAr": [
        "يَنْطِقُ الْمُعَلِّمُ صَوْتَ الْأَلِفِ «أَ» وَيُقَلِّدُهُ الْأَطْفَالُ مَعَ فَتْحِ الْفَمِ.",
        "يَعْرِضُ بِطَاقَاتِ أَسَد وَأَرْنَب وَأُذُن وَيُبْرِزُ الْأَلِفَ فِي أَوَّلِ كُلِّ كَلِمَةٍ.",
        "يُقَدِّمُ النُّونَ بِتَشْبِيهِهَا بِالطَّبَقِ الصَّغِيرِ وَالنُّقْطَةِ فَوْقَهَا، مَعَ أَمْثِلَةِ نَجْم وَنَحْلَة وَنَهْر.",
        "يَجْمَعُ الْأَطْفَالُ أَ + نَا = أَنَا بِبِطَاقَاتِ الْمَقَاطِعِ.",
        "لُعْبَةُ صَيْدِ الْحَرْفِ: يَضَعُ الطِّفْلُ دَائِرَةً حَوْلَ الْأَلِفِ أَوِ النُّونِ فِي صَفٍّ مِنَ الْحُرُوفِ."
      ],
      "solvedExamplesAr": [
        "أَسَد: أَوَّلُ صَوْتٍ فِيهَا «أَ» فَهِيَ تَبْدَأُ بِالْأَلِفِ.",
        "نَجْم: أَوَّلُ صَوْتٍ فِيهَا «نَ» فَهِيَ تَبْدَأُ بِالنُّونِ.",
        "أَ + نَا = أَنَا."
      ],
      "dailyLifeAr": [
        "يُقَدِّمُ الطِّفْلُ نَفْسَهُ لِضَيْفٍ بِقَوْلِهِ: أَنَا...",
        "يَنْظُرُ الطِّفْلُ إِلَى السَّمَاءِ لَيْلًا وَيَقُولُ: نَجْم.",
        "يُلَاحِظُ الطِّفْلُ النَّحْلَةَ فِي الْحَدِيقَةِ وَيَقُولُ صَوْتَهَا الْأَوَّلَ."
      ],
      "oralQuestionsAr": [
        "مَا صَوْتُ حَرْفِ الْأَلِفِ؟",
        "أَيْنَ تَقَعُ نُقْطَةُ حَرْفِ النُّونِ؟",
        "مَا الْكَلِمَةُ الَّتِي تَبْدَأُ بِالنُّونِ: أَسَد أَمْ نَجْم؟"
      ],
      "classActivitiesAr": [
        "تَمْثِيلُ صَوْتِ الْأَسَدِ وَقَفْزَةِ الْأَرْنَبِ عِنْدَ سَمَاعِ كَلِمَتَيْهِمَا.",
        "تَشْكِيلُ النُّونِ بِالصَّلْصَالِ عَلَى شَكْلِ طَبَقٍ وَوَضْعُ نُقْطَةٍ فَوْقَهَا.",
        "دَائِرَةُ التَّعَارُفِ: كُلُّ طِفْلٍ يَقُولُ «أَنَا» وَاسْمَهُ."
      ],
      "commonMistakesAr": [
        "الْخَلْطُ بَيْنَ النُّونِ وَالْبَاءِ لِأَنَّ لِكِلَيْهِمَا نُقْطَةً وَاحِدَةً.",
        "وَضْعُ نُقْطَةِ النُّونِ تَحْتَهَا تَقْلِيدًا لِلْبَاءِ.",
        "نُطْقُ الْأَلِفِ ضَعِيفًا حَتَّى تَخْتَفِيَ مِنْ أَوَّلِ الْكَلِمَةِ."
      ],
      "remediationAr": [
        "مُقَارَنَةُ بِطَاقَتَيِ ب وَن جَنْبًا إِلَى جَنْبٍ مَعَ تَلْوِينِ مَكَانِ النُّقْطَةِ.",
        "التَّدَرُّبُ عَلَى كِتَابَةِ النُّونِ كَطَبَقٍ ثُمَّ وَضْعِ النُّقْطَةِ فَوْقَهُ.",
        "تَرْدِيدُ كَلِمَاتِ الْأَلِفِ بِصَوْتٍ وَاضِحٍ مَعَ فَتْحِ الْفَمِ."
      ],
      "summaryAr": "تَعَرَّفْنَا عَلَى صَوْتَيِ الْأَلِفِ وَالنُّونِ، وَمَيَّزْنَاهُمَا فِي أَوَّلِ الْكَلِمَاتِ، وَقَرَأْنَا كَلِمَةَ «أَنَا».",
      "homeworkAr": "قُلْ لِأُسْرَتِكَ: أَنَا... وَاسْمَكَ، وَارْسُمْ نَجْمًا وَأَسَدًا.",
      "extraExercisesAr": [
        "قُلْ ثَلَاثَ كَلِمَاتٍ تَبْدَأُ بِالْأَلِفِ.",
        "قُلْ ثَلَاثَ كَلِمَاتٍ تَبْدَأُ بِالنُّونِ.",
        "اقْرَأْ: أَنَا، مَامَا، بَابَا."
      ],
      "modelAnswersAr": [
        "أَسَد، أَرْنَب، أُذُن (أَوْ أَيُّ كَلِمَاتٍ صَحِيحَةٍ).",
        "نَجْم، نَحْلَة، نَهْر (أَوْ أَيُّ كَلِمَاتٍ صَحِيحَةٍ).",
        "أَنَا، مَامَا، بَابَا."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-ar-u1-l2-ex1",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِصَوْتِ الْأَلِفِ «أ»؟",
        "promptEn": "Which word starts with the alif sound?",
        "optionsAr": [
          "أَسَد",
          "بَاب",
          "مَوْز"
        ],
        "optionsEn": [
          "asad (lion)",
          "baab (door)",
          "mawz (banana)"
        ],
        "correctIndex": 0,
        "explanationAr": "كَلِمَةُ أَسَد تَبْدَأُ بِصَوْتِ الْأَلِفِ.",
        "explanationEn": "Asad starts with the alif sound.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-ex2",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِصَوْتِ النُّونِ «ن»؟",
        "promptEn": "Which word starts with the noon sound?",
        "optionsAr": [
          "قَمَر",
          "نَجْم",
          "تُفَّاح"
        ],
        "optionsEn": [
          "qamar (moon)",
          "najm (star)",
          "tuffaah (apple)"
        ],
        "correctIndex": 1,
        "explanationAr": "كَلِمَةُ نَجْم تَبْدَأُ بِصَوْتِ النُّونِ.",
        "explanationEn": "Najm starts with the noon sound.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: أَنَـ__",
        "promptEn": "Complete the word: ana__",
        "optionsAr": [
          "ب",
          "م",
          "ا"
        ],
        "optionsEn": [
          "baa",
          "meem",
          "alif"
        ],
        "correctIndex": 2,
        "explanationAr": "الْكَلِمَةُ هِيَ أَنَا وَتَنْتَهِي بِالْأَلِفِ.",
        "explanationEn": "The word is ana and ends with alif.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-ex4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «نَحْلَة» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word nahla (bee) starts with...",
        "optionsAr": [
          "ن",
          "أ",
          "ب"
        ],
        "optionsEn": [
          "noon",
          "alif",
          "baa"
        ],
        "correctIndex": 0,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي نَحْلَة هُوَ النُّونُ.",
        "explanationEn": "The first sound in nahla is noon.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-ex5",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «أَرْنَب» تَبْدَأُ بِحَرْفِ الْأَلِفِ.",
        "promptEn": "The word arnab (rabbit) starts with alif.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، أَرْنَب تَبْدَأُ بِالْأَلِفِ.",
        "explanationEn": "Yes, arnab starts with alif.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «أَنَا»:",
        "promptEn": "Order the syllables to make the word ana (I):",
        "optionsAr": [
          "نَا - أَ",
          "أَ - نَا",
          "مَا - نَا"
        ],
        "optionsEn": [
          "naa - a",
          "a - naa",
          "maa - naa"
        ],
        "correctIndex": 1,
        "explanationAr": "أَ + نَا = أَنَا.",
        "explanationEn": "A + naa = ana.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-ar-u1-l2-q1",
        "type": "mcq",
        "promptAr": "مَا أَوَّلُ صَوْتٍ فِي كَلِمَةِ «أُذُن»؟",
        "promptEn": "What is the first sound in udhun (ear)?",
        "optionsAr": [
          "ن",
          "ب",
          "أ"
        ],
        "optionsEn": [
          "noon",
          "baa",
          "alif"
        ],
        "correctIndex": 2,
        "explanationAr": "أُذُن تَبْدَأُ بِصَوْتِ الْأَلِفِ.",
        "explanationEn": "Udhun starts with alif.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-q2",
        "type": "mcq",
        "promptAr": "مَا أَوَّلُ صَوْتٍ فِي كَلِمَةِ «نَهْر»؟",
        "promptEn": "What is the first sound in nahr (river)?",
        "optionsAr": [
          "ن",
          "م",
          "ب"
        ],
        "optionsEn": [
          "noon",
          "meem",
          "baa"
        ],
        "correctIndex": 0,
        "explanationAr": "نَهْر تَبْدَأُ بِصَوْتِ النُّونِ.",
        "explanationEn": "Nahr starts with noon.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-q3",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: __َجْم",
        "promptEn": "Complete the word: __ajm (star)",
        "optionsAr": [
          "أَ",
          "نَ",
          "مَ"
        ],
        "optionsEn": [
          "a",
          "na",
          "ma"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ نَجْم وَتَبْدَأُ بِالنُّونِ.",
        "explanationEn": "The word is najm and starts with noon.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-q4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «أَرْنَب» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word arnab starts with...",
        "optionsAr": [
          "ب",
          "ن",
          "أ"
        ],
        "optionsEn": [
          "baa",
          "noon",
          "alif"
        ],
        "correctIndex": 2,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي أَرْنَب هُوَ الْأَلِفُ.",
        "explanationEn": "The first sound in arnab is alif.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-q5",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «نَجْم» تَبْدَأُ بِحَرْفِ الْأَلِفِ.",
        "promptEn": "The word najm starts with alif.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "نَجْم تَبْدَأُ بِالنُّونِ لَا بِالْأَلِفِ.",
        "explanationEn": "Najm starts with noon, not alif.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l2-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «أَسَد»:",
        "promptEn": "Order the syllables to make the word asad (lion):",
        "optionsAr": [
          "سَد - أَ",
          "أَ - سَد",
          "نَ - سَد"
        ],
        "optionsEn": [
          "sad - a",
          "a - sad",
          "na - sad"
        ],
        "correctIndex": 1,
        "explanationAr": "أَ + سَد = أَسَد.",
        "explanationEn": "A + sad = asad.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-ar-u1-l3",
    "grade": "g1",
    "term": 1,
    "subject": "arabic",
    "unitId": "eg-g1-t1-ar-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: حُرُوفِي وَكَلِمَاتِي الْأُولَى",
    "order": 3,
    "titleAr": "حَرْفَا التَّاءِ وَالثَّاءِ وَقِرَاءَةُ كَلِمَاتٍ قَصِيرَةٍ",
    "titleEn": "The Letters Taa and Thaa and Reading Short Words",
    "emoji": "🍎",
    "child": {
      "introAr": "الْيَوْمَ سَنَتَعَرَّفُ عَلَى حَرْفَيْنِ يُشْبِهَانِ الطَّبَقَ مِثْلَ النُّونِ: التَّاءِ «ت» وَلَهَا نُقْطَتَانِ فَوْقَهَا، وَالثَّاءِ «ث» وَلَهَا ثَلَاثُ نُقَطٍ فَوْقَهَا. وَسَنَقْرَأُ كَلِمَاتٍ قَصِيرَةً بِأَنْفُسِنَا!",
      "introEn": "Today we meet two letters shaped like a bowl, like noon: taa (ت) with two dots above it, and thaa (ث) with three dots above it. We will read short words by ourselves!",
      "sections": [
        {
          "headingAr": "صَوْتُ حَرْفِ التَّاءِ «ت»",
          "headingEn": "The sound of taa (ت)",
          "bodyAr": "التَّاءُ «ت» لَهَا نُقْطَتَانِ فَوْقَهَا، وَصَوْتُهَا يَخْرُجُ مِنْ طَرَفِ لِسَانِنَا: تْ... تْ. نَسْمَعُهَا فِي بِدَايَةِ كَلِمَةِ «تُفَّاح» وَكَلِمَةِ «تَمْر».",
          "bodyEn": "Taa (ت) has two dots above it. Its sound comes from the tip of our tongue: t, t. We hear it at the start of tuffaah (apple) and tamr (dates).",
          "exampleAr": "تُفَّاح 🍎 — تَمْر 🌴 — تَاج 👑",
          "exampleEn": "tuffaah (apple) — tamr (dates) — taaj (crown)"
        },
        {
          "headingAr": "صَوْتُ حَرْفِ الثَّاءِ «ث»",
          "headingEn": "The sound of thaa (ث)",
          "bodyAr": "الثَّاءُ «ث» لَهَا ثَلَاثُ نُقَطٍ فَوْقَهَا، وَعِنْدَمَا نَنْطِقُهَا يَخْرُجُ طَرَفُ لِسَانِنَا قَلِيلًا بَيْنَ أَسْنَانِنَا: ثْ... ثْ. نَسْمَعُهَا فِي بِدَايَةِ كَلِمَةِ «ثَعْلَب» وَكَلِمَةِ «ثَوْب».",
          "bodyEn": "Thaa (ث) has three dots above it. The tip of our tongue peeks between our teeth: th, th. We hear it at the start of tha'lab (fox) and thawb (clothes).",
          "exampleAr": "ثَعْلَب 🦊 — ثَوْب 👕 — ثُوم 🧄",
          "exampleEn": "tha'lab (fox) — thawb (clothes) — thoom (garlic)"
        },
        {
          "headingAr": "أَقْرَأُ كَلِمَاتٍ قَصِيرَةً",
          "headingEn": "I read short words",
          "bodyAr": "الْآنَ أَعْرِفُ حُرُوفًا كَثِيرَةً: م، ب، أ، ن، ت، ث. أَسْتَطِيعُ أَنْ أَقْرَأَ كَلِمَاتٍ قَصِيرَةً مِثْلَ: بَاب، تِين، ثُوم، نَجْم، مَوْز. أَقْرَأُ كُلَّ مَقْطَعٍ بِهُدُوءٍ ثُمَّ أَقُولُ الْكَلِمَةَ كُلَّهَا.",
          "bodyEn": "Now I know many letters: m, b, a, n, t, th. I can read short words like baab, teen (figs), thoom, najm and mawz. I read each syllable slowly, then say the whole word.",
          "exampleAr": "بَاب 🚪 — تِين 🫐 — ثُوم 🧄",
          "exampleEn": "baab (door) — teen (figs) — thoom (garlic)"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا صَوْتَ التَّاءِ «ت» ذَاتِ النُّقْطَتَيْنِ فِي تُفَّاح وَتَمْر، وَصَوْتَ الثَّاءِ «ث» ذَاتِ الثَّلَاثِ نُقَطٍ فِي ثَعْلَب وَثَوْب، وَقَرَأْنَا كَلِمَاتٍ قَصِيرَةً.",
      "summaryEn": "We learned the taa sound (two dots) in tuffaah and tamr, the thaa sound (three dots) in tha'lab and thawb, and read short words."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يُمَيِّزَ التِّلْمِيذُ صَوْتَ حَرْفِ التَّاءِ وَيَعْرِفَ أَنَّ لَهُ نُقْطَتَيْنِ فَوْقَهُ.",
        "أَنْ يُمَيِّزَ التِّلْمِيذُ صَوْتَ حَرْفِ الثَّاءِ وَيَعْرِفَ أَنَّ لَهُ ثَلَاثَ نُقَطٍ فَوْقَهُ.",
        "أَنْ يَقْرَأَ التِّلْمِيذُ كَلِمَاتٍ قَصِيرَةً مِنَ الْحُرُوفِ الْمَدْرُوسَةِ قِرَاءَةً صَحِيحَةً."
      ],
      "outcomesAr": [
        "يَنْطِقُ التِّلْمِيذُ صَوْتَيِ التَّاءِ وَالثَّاءِ نُطْقًا صَحِيحًا مَعَ إِخْرَاجِ طَرَفِ اللِّسَانِ فِي الثَّاءِ.",
        "يَقْرَأُ التِّلْمِيذُ كَلِمَاتٍ مِثْلَ بَاب وَتِين وَثُوم بِمُفْرَدِهِ."
      ],
      "skillsAr": [
        "الِاسْتِمَاعُ وَالتَّمْيِيزُ الصَّوْتِيُّ",
        "الْقِرَاءَةُ الْمَقْطَعِيَّةُ",
        "التَّمْيِيزُ الْبَصَرِيُّ بَيْنَ الْحُرُوفِ الْمُتَشَابِهَةِ"
      ],
      "prerequisitesAr": [
        "تَمْيِيزُ حُرُوفِ م وَب وَأ وَن مِنَ الدَّرْسَيْنِ السَّابِقَيْنِ.",
        "الْعَدُّ حَتَّى ثَلَاثَةٍ لِعَدِّ نُقَطِ الْحُرُوفِ."
      ],
      "hookAr": "يُخْرِجُ الْمُعَلِّمُ تُفَّاحَةً وَثَوْبًا صَغِيرًا وَيَسْأَلُ: مَا الصَّوْتُ الْأَوَّلُ فِي كُلِّ كَلِمَةٍ؟",
      "teachingStepsAr": [
        "يَنْطِقُ الْمُعَلِّمُ صَوْتَ التَّاءِ «تْ» وَيُقَلِّدُهُ الْأَطْفَالُ، ثُمَّ يَعُدُّونَ نُقْطَتَيِ التَّاءِ.",
        "يَعْرِضُ بِطَاقَاتِ تُفَّاح وَتَمْر وَتَاج وَيُبْرِزُ التَّاءَ فِي أَوَّلِ كُلِّ كَلِمَةٍ.",
        "يُقَدِّمُ الثَّاءَ مَعَ إِخْرَاجِ طَرَفِ اللِّسَانِ بَيْنَ الْأَسْنَانِ وَعَدِّ نُقَطِهَا الثَّلَاثِ، مَعَ أَمْثِلَةِ ثَعْلَب وَثَوْب وَثُوم.",
        "يَقْرَأُ الْأَطْفَالُ كَلِمَاتٍ قَصِيرَةً: بَاب، تِين، ثُوم، نَجْم، مَوْز.",
        "لُعْبَةُ عَدِّ النُّقَطِ: يَرْفَعُ الطِّفْلُ أَصَابِعَهُ بِعَدَدِ نُقَطِ الْحَرْفِ الَّذِي يَعْرِضُهُ الْمُعَلِّمُ."
      ],
      "solvedExamplesAr": [
        "تُفَّاح: أَوَّلُ صَوْتٍ فِيهَا «تُ» فَهِيَ تَبْدَأُ بِالتَّاءِ.",
        "ثَعْلَب: أَوَّلُ صَوْتٍ فِيهَا «ثَ» فَهِيَ تَبْدَأُ بِالثَّاءِ.",
        "تِي + ن = تِين."
      ],
      "dailyLifeAr": [
        "يَعُدُّ الطِّفْلُ نُقَطَ الْحُرُوفِ عَلَى لَافِتَاتِ الشَّارِعِ.",
        "يُلَاحِظُ الطِّفْلُ التَّمْرَ وَالتُّفَّاحَ عِنْدَ الْبَائِعِ وَيَقُولُ صَوْتَيْهِمَا الْأَوَّلَيْنِ.",
        "يَقْرَأُ الطِّفْلُ كَلِمَةً قَصِيرَةً عَلَى عُلْبَةِ طَعَامٍ فِي الْمَنْزِلِ."
      ],
      "oralQuestionsAr": [
        "كَمْ نُقْطَةً فَوْقَ حَرْفِ التَّاءِ؟",
        "كَمْ نُقْطَةً فَوْقَ حَرْفِ الثَّاءِ؟",
        "مَا الْكَلِمَةُ الَّتِي تَبْدَأُ بِالثَّاءِ: تَمْر أَمْ ثَوْب؟"
      ],
      "classActivitiesAr": [
        "تَصْنِيفُ بِطَاقَاتِ الصُّوَرِ إِلَى تَبْدَأُ بِتَاءٍ أَوْ تَبْدَأُ بِثَاءٍ.",
        "رَسْمُ التَّاءِ وَالثَّاءِ بِالْأَصْبَعِ فِي الْهَوَاءِ مَعَ عَدِّ النُّقَطِ.",
        "قِرَاءَةُ كَلِمَاتٍ قَصِيرَةٍ فِي بِطَاقَاتٍ مُلَوَّنَةٍ بِصَوْتٍ عَالٍ."
      ],
      "commonMistakesAr": [
        "الْخَلْطُ بَيْنَ التَّاءِ وَالثَّاءِ لِتَشَابُهِ شَكْلَيْهِمَا.",
        "نُطْقُ الثَّاءِ سِينًا أَوْ تَاءً دُونَ إِخْرَاجِ طَرَفِ اللِّسَانِ.",
        "الْخَلْطُ بَيْنَ عَدَدِ نُقَطِ النُّونِ وَالتَّاءِ وَالثَّاءِ."
      ],
      "remediationAr": [
        "التَّدَرُّبُ أَمَامَ الْمِرْآةِ عَلَى إِخْرَاجِ طَرَفِ اللِّسَانِ فِي صَوْتِ الثَّاءِ.",
        "مُقَارَنَةُ بِطَاقَاتِ ن وَت وَث وَعَدُّ نُقَطِ كُلٍّ مِنْهَا بِاللَّمْسِ.",
        "تَكْرَارُ قِرَاءَةِ الْكَلِمَاتِ الْقَصِيرَةِ بِبِطَاقَاتٍ حَتَّى تَثْبُتَ."
      ],
      "summaryAr": "تَعَرَّفْنَا عَلَى صَوْتَيِ التَّاءِ وَالثَّاءِ وَعَدَدِ نُقَطِ كُلٍّ مِنْهُمَا، وَقَرَأْنَا كَلِمَاتٍ قَصِيرَةً بِالْحُرُوفِ الَّتِي تَعَلَّمْنَاهَا.",
      "homeworkAr": "ارْسُمْ تُفَّاحَةً وَثَعْلَبًا، وَاكْتُبْ أَوْ قُلْ صَوْتَ كُلِّ كَلِمَةٍ الْأَوَّلَ، وَاقْرَأْ كَلِمَتَيْ بَاب وَتِين.",
      "extraExercisesAr": [
        "قُلْ ثَلَاثَ كَلِمَاتٍ تَبْدَأُ بِالتَّاءِ.",
        "قُلْ ثَلَاثَ كَلِمَاتٍ تَبْدَأُ بِالثَّاءِ.",
        "اقْرَأْ: بَاب، تِين، ثُوم، نَجْم، مَوْز."
      ],
      "modelAnswersAr": [
        "تُفَّاح، تَمْر، تَاج (أَوْ أَيُّ كَلِمَاتٍ صَحِيحَةٍ).",
        "ثَعْلَب، ثَوْب، ثُوم (أَوْ أَيُّ كَلِمَاتٍ صَحِيحَةٍ).",
        "بَاب، تِين، ثُوم، نَجْم، مَوْز."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-ar-u1-l3-ex1",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِصَوْتِ التَّاءِ «ت»؟",
        "promptEn": "Which word starts with the taa sound?",
        "optionsAr": [
          "ثَعْلَب",
          "تُفَّاح",
          "مَوْز"
        ],
        "optionsEn": [
          "tha'lab (fox)",
          "tuffaah (apple)",
          "mawz (banana)"
        ],
        "correctIndex": 1,
        "explanationAr": "كَلِمَةُ تُفَّاح تَبْدَأُ بِصَوْتِ التَّاءِ.",
        "explanationEn": "Tuffaah starts with the taa sound.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-ex2",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِصَوْتِ الثَّاءِ «ث»؟",
        "promptEn": "Which word starts with the thaa sound?",
        "optionsAr": [
          "تَمْر",
          "بَاب",
          "ثَوْب"
        ],
        "optionsEn": [
          "tamr (dates)",
          "baab (door)",
          "thawb (clothes)"
        ],
        "correctIndex": 2,
        "explanationAr": "كَلِمَةُ ثَوْب تَبْدَأُ بِصَوْتِ الثَّاءِ.",
        "explanationEn": "Thawb starts with the thaa sound.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: __ُفَّاح",
        "promptEn": "Complete the word: __uffaah (apple)",
        "optionsAr": [
          "ثُ",
          "تُ",
          "بُ"
        ],
        "optionsEn": [
          "thu",
          "tu",
          "bu"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ تُفَّاح وَتَبْدَأُ بِالتَّاءِ.",
        "explanationEn": "The word is tuffaah and starts with taa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-ex4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «ثَعْلَب» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word tha'lab (fox) starts with...",
        "optionsAr": [
          "ت",
          "ث",
          "م"
        ],
        "optionsEn": [
          "taa",
          "thaa",
          "meem"
        ],
        "correctIndex": 1,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي ثَعْلَب هُوَ الثَّاءُ.",
        "explanationEn": "The first sound in tha'lab is thaa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-ex5",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «تَاج» تَبْدَأُ بِحَرْفِ الثَّاءِ.",
        "promptEn": "The word taaj (crown) starts with thaa.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "تَاج تَبْدَأُ بِالتَّاءِ لَا بِالثَّاءِ.",
        "explanationEn": "Taaj starts with taa, not thaa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «تِين»:",
        "promptEn": "Order the syllables to make the word teen (figs):",
        "optionsAr": [
          "ن - تِي",
          "تِي - ن",
          "مَا - ن"
        ],
        "optionsEn": [
          "n - tee",
          "tee - n",
          "maa - n"
        ],
        "correctIndex": 1,
        "explanationAr": "تِي + ن = تِين.",
        "explanationEn": "Tee + n = teen.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-ar-u1-l3-q1",
        "type": "mcq",
        "promptAr": "مَا أَوَّلُ صَوْتٍ فِي كَلِمَةِ «تَمْر»؟",
        "promptEn": "What is the first sound in tamr (dates)?",
        "optionsAr": [
          "ب",
          "ت",
          "ث"
        ],
        "optionsEn": [
          "baa",
          "taa",
          "thaa"
        ],
        "correctIndex": 1,
        "explanationAr": "تَمْر تَبْدَأُ بِصَوْتِ التَّاءِ.",
        "explanationEn": "Tamr starts with taa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-q2",
        "type": "mcq",
        "promptAr": "مَا أَوَّلُ صَوْتٍ فِي كَلِمَةِ «ثُوم»؟",
        "promptEn": "What is the first sound in thoom (garlic)?",
        "optionsAr": [
          "ث",
          "ت",
          "م"
        ],
        "optionsEn": [
          "thaa",
          "taa",
          "meem"
        ],
        "correctIndex": 0,
        "explanationAr": "ثُوم تَبْدَأُ بِصَوْتِ الثَّاءِ.",
        "explanationEn": "Thoom starts with thaa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-q3",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: __َاج",
        "promptEn": "Complete the word: __aaj (crown)",
        "optionsAr": [
          "ثَ",
          "تَ",
          "بَ"
        ],
        "optionsEn": [
          "tha",
          "ta",
          "ba"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ تَاج وَتَبْدَأُ بِالتَّاءِ.",
        "explanationEn": "The word is taaj and starts with taa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-q4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «تِين» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word teen starts with...",
        "optionsAr": [
          "ث",
          "ب",
          "ت"
        ],
        "optionsEn": [
          "thaa",
          "baa",
          "taa"
        ],
        "correctIndex": 2,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي تِين هُوَ التَّاءُ.",
        "explanationEn": "The first sound in teen is taa.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-q5",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «ثَوْب» تَبْدَأُ بِحَرْفِ الثَّاءِ.",
        "promptEn": "The word thawb starts with thaa.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، ثَوْب تَبْدَأُ بِالثَّاءِ.",
        "explanationEn": "Yes, thawb starts with thaa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-l3-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «ثُوم»:",
        "promptEn": "Order the syllables to make the word thoom:",
        "optionsAr": [
          "م - ثُو",
          "ثُو - م",
          "تُو - م"
        ],
        "optionsEn": [
          "m - thoo",
          "thoo - m",
          "too - m"
        ],
        "correctIndex": 1,
        "explanationAr": "ثُو + م = ثُوم.",
        "explanationEn": "Thoo + m = thoom.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-ma-u1-l1",
    "grade": "g1",
    "term": 1,
    "subject": "math",
    "unitId": "eg-g1-t1-ma-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: الْأَعْدَادُ حَتَّى ١٠",
    "order": 1,
    "titleAr": "أَعُدُّ مِنْ ١ إِلَى ٥",
    "titleEn": "I Count from 1 to 5",
    "emoji": "🍎",
    "child": {
      "introAr": "أَهْلًا بِكَ يَا بَطَلُ! الْيَوْمَ سَنَعُدُّ الْأَشْيَاءَ مِنْ حَوْلِنَا: تُفَّاحَةً وَاحِدَةً، ثُمَّ اثْنَتَيْنِ، حَتَّى نَصِلَ إِلَى خَمْسَةٍ. الْعَدُّ يُسَاعِدُنَا أَنْ نَعْرِفَ: كَمْ عَدَدُهَا؟",
      "introEn": "Hello, champion! Today we count things around us: one apple, then two, up to five. Counting helps us answer: how many?",
      "sections": [
        {
          "headingAr": "أَعُدُّ وَأَلْمِسُ كُلَّ شَيْءٍ مَرَّةً وَاحِدَةً",
          "headingEn": "I count and touch each thing once",
          "bodyAr": "عِنْدَمَا نَعُدُّ، نَلْمِسُ كُلَّ شَيْءٍ مَرَّةً وَاحِدَةً وَنَقُولُ عَدَدًا وَاحِدًا: وَاحِد ١، اثْنَانِ ٢، ثَلَاثَة ٣، أَرْبَعَة ٤، خَمْسَة ٥. آخِرُ عَدَدٍ نَقُولُهُ هُوَ عَدَدُ الْأَشْيَاءِ كُلِّهَا.",
          "bodyEn": "When we count, we touch each thing once and say one number: one 1, two 2, three 3, four 4, five 5. The last number we say tells how many there are.",
          "exampleAr": "🍎🍎🍎 = ٣ تُفَّاحَاتٍ",
          "exampleEn": "🍎🍎🍎 = 3 apples"
        },
        {
          "headingAr": "الْعَدَدُ وَاسْمُهُ وَرَمْزُهُ",
          "headingEn": "The number, its name and its symbol",
          "bodyAr": "لِكُلِّ عَدَدٍ اسْمٌ نَقُولُهُ وَرَمْزٌ نَكْتُبُهُ: وَاحِد ١، اثْنَانِ ٢، ثَلَاثَة ٣، أَرْبَعَة ٤، خَمْسَة ٥. وَنَسْتَطِيعُ أَنْ نُمَثِّلَ الْعَدَدَ بِأَصَابِعِ يَدٍ وَاحِدَةٍ.",
          "bodyEn": "Every number has a name we say and a symbol we write: one 1, two 2, three 3, four 4, five 5. We can show each number on the fingers of one hand.",
          "exampleAr": "✋ خَمْسَةُ أَصَابِعَ = ٥",
          "exampleEn": "✋ five fingers = 5"
        },
        {
          "headingAr": "مَا الْعَدَدُ التَّالِي؟",
          "headingEn": "What number comes next?",
          "bodyAr": "الْأَعْدَادُ تَمْشِي بِالتَّرْتِيبِ مِثْلَ الدَّرَجَاتِ: ١ ثُمَّ ٢ ثُمَّ ٣ ثُمَّ ٤ ثُمَّ ٥. إِذَا كُنَّا عِنْدَ ٢ فَالْعَدَدُ التَّالِي هُوَ ٣، وَإِذَا كُنَّا عِنْدَ ٤ فَالتَّالِي هُوَ ٥.",
          "bodyEn": "Numbers walk in order like steps: 1, then 2, then 3, then 4, then 5. After 2 comes 3, and after 4 comes 5.",
          "exampleAr": "١ ، ٢ ، ٣ ، ٤ ، ٥ 🪜",
          "exampleEn": "1, 2, 3, 4, 5"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا أَنْ نَعُدَّ مِنْ ١ إِلَى ٥ بِلَمْسِ كُلِّ شَيْءٍ مَرَّةً وَاحِدَةً، وَعَرَفْنَا أَسْمَاءَ الْأَعْدَادِ وَرُمُوزَهَا وَتَرْتِيبَهَا.",
      "summaryEn": "We learned to count from 1 to 5 by touching each thing once, and we know the number names, symbols and their order."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يَعُدَّ التِّلْمِيذُ الْأَشْيَاءَ مِنْ ١ إِلَى ٥ عَدًّا صَحِيحًا.",
        "أَنْ يُطَابِقَ التِّلْمِيذُ بَيْنَ الْعَدَدِ وَاسْمِهِ وَرَمْزِهِ حَتَّى ٥.",
        "أَنْ يَذْكُرَ التِّلْمِيذُ الْعَدَدَ التَّالِيَ لِأَيِّ عَدَدٍ حَتَّى ٤."
      ],
      "outcomesAr": [
        "يَعُدُّ التِّلْمِيذُ مَجْمُوعَةً حَتَّى ٥ أَشْيَاءَ وَيَقُولُ عَدَدَهَا.",
        "يُرَتِّبُ التِّلْمِيذُ بِطَاقَاتِ الْأَعْدَادِ ١ إِلَى ٥ بِالتَّرْتِيبِ."
      ],
      "skillsAr": [
        "الْعَدُّ وَالتَّنَاظُرُ الْأَحَادِيُّ",
        "رَبْطُ الْعَدَدِ بِالْكَمِّيَّةِ",
        "التَّرْتِيبُ"
      ],
      "prerequisitesAr": [
        "مَعْرِفَةُ أَسْمَاءِ بَعْضِ الْأَشْيَاءِ الْمَأْلُوفَةِ.",
        "الْقُدْرَةُ عَلَى الْإِشَارَةِ إِلَى الْأَشْيَاءِ وَاحِدًا بَعْدَ الْآخَرِ."
      ],
      "hookAr": "يَضَعُ الْمُعَلِّمُ خَمْسَ تُفَّاحَاتٍ فِي سَلَّةٍ وَيَسْأَلُ: كَمْ تُفَّاحَةً مَعِي؟ كَيْفَ نَعْرِفُ؟",
      "teachingStepsAr": [
        "يَعُدُّ الْمُعَلِّمُ التُّفَّاحَاتِ بِصَوْتٍ عَالٍ مَعَ لَمْسِ كُلِّ تُفَّاحَةٍ مَرَّةً وَاحِدَةً.",
        "يُكَرِّرُ الْأَطْفَالُ الْعَدَّ مِنْ ١ إِلَى ٥ مَعَ رَفْعِ أَصَابِعِ يَدٍ وَاحِدَةٍ تَدْرِيجِيًّا.",
        "يُطَابِقُ الْأَطْفَالُ بَيْنَ بِطَاقَاتِ الرُّمُوزِ ١-٥ وَصُوَرِ مَجْمُوعَاتٍ بِالْعَدَدِ نَفْسِهِ.",
        "يَقِفُ خَمْسَةُ أَطْفَالٍ فِي صَفٍّ وَيَحْمِلُ كُلٌّ مِنْهُمْ بِطَاقَةَ عَدَدٍ بِالتَّرْتِيبِ.",
        "لُعْبَةُ مَا التَّالِي؟ يَقُولُ الْمُعَلِّمُ عَدَدًا وَيَقُولُ الْأَطْفَالُ الْعَدَدَ الَّذِي يَلِيهِ."
      ],
      "solvedExamplesAr": [
        "نَعُدُّ النُّجُومَ: ١، ٢، ٣، ٤ فَعَدَدُهَا ٤ نُجُومٍ.",
        "الْعَدَدُ التَّالِي بَعْدَ ٢ هُوَ ٣.",
        "ثَلَاثَةُ أَقْلَامٍ تُمَثَّلُ بِالرَّمْزِ ٣."
      ],
      "dailyLifeAr": [
        "يَعُدُّ الطِّفْلُ أَصَابِعَ يَدِهِ الْوَاحِدَةِ.",
        "يَعُدُّ الطِّفْلُ أَقْلَامَهُ قَبْلَ وَضْعِهَا فِي الْحَقِيبَةِ.",
        "يَعُدُّ الطِّفْلُ حَبَّاتِ الْفَاكِهَةِ عَلَى الطَّبَقِ."
      ],
      "oralQuestionsAr": [
        "كَمْ إِصْبَعًا فِي يَدٍ وَاحِدَةٍ؟",
        "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ٣؟",
        "كَيْفَ نَعْرِفُ عَدَدَ الْأَشْيَاءِ فِي مَجْمُوعَةٍ؟"
      ],
      "classActivitiesAr": [
        "عَدُّ الْمُكَعَّبَاتِ وَوَضْعُهَا فِي عُلَبٍ مُرَقَّمَةٍ مِنْ ١ إِلَى ٥.",
        "تَلْوِينُ عَدَدٍ مِنَ الصُّوَرِ يُسَاوِي الرَّمْزَ الْمَكْتُوبَ.",
        "الْقَفْزُ عَلَى بِسَاطِ الْأَعْدَادِ مِنْ ١ إِلَى ٥ مَعَ قَوْلِ كُلِّ عَدَدٍ."
      ],
      "commonMistakesAr": [
        "عَدُّ الشَّيْءِ نَفْسِهِ مَرَّتَيْنِ أَوْ تَخَطِّي شَيْءٍ دُونَ عَدِّهِ.",
        "قَوْلُ أَسْمَاءِ الْأَعْدَادِ بِسُرْعَةٍ أَكْبَرَ مِنْ سُرْعَةِ الْإِشَارَةِ.",
        "الْخَلْطُ بَيْنَ رَمْزَيِ ٢ وَ٣ عِنْدَ الْقِرَاءَةِ."
      ],
      "remediationAr": [
        "تَحْرِيكُ كُلِّ شَيْءٍ بَعْدَ عَدِّهِ إِلَى جِهَةٍ أُخْرَى حَتَّى لَا يُعَدَّ مَرَّتَيْنِ.",
        "الْعَدُّ بِبُطْءٍ مَعَ التَّصْفِيقِ عِنْدَ كُلِّ عَدَدٍ.",
        "التَّدَرُّبُ عَلَى تَتَبُّعِ شَكْلِ الرَّمْزِ بِالْإِصْبَعِ قَبْلَ قِرَاءَتِهِ."
      ],
      "summaryAr": "عَدَدْنَا مِنْ ١ إِلَى ٥، وَطَابَقْنَا بَيْنَ الْعَدَدِ وَرَمْزِهِ وَالْكَمِّيَّةِ، وَعَرَفْنَا الْعَدَدَ التَّالِيَ.",
      "homeworkAr": "عُدَّ خَمْسَةَ أَشْيَاءَ فِي غُرْفَتِكَ وَقُلْ عَدَدَهَا لِأُسْرَتِكَ، وَارْسُمْ ٤ نُجُومٍ.",
      "extraExercisesAr": [
        "عُدَّ: ●●●● وَاكْتُبِ الْعَدَدَ.",
        "مَا الْعَدَدُ التَّالِي بَعْدَ ٤؟",
        "ارْسُمْ ٢ مِنَ الْقُلُوبِ وَ٣ مِنَ النُّجُومِ."
      ],
      "modelAnswersAr": [
        "٤.",
        "٥.",
        "رَسْمُ قَلْبَيْنِ وَثَلَاثَةِ نُجُومٍ."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-ma-u1-l1-ex1",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ التُّفَّاحَاتِ؟ 🍎🍎🍎",
        "promptEn": "How many apples are there? 🍎🍎🍎",
        "optionsAr": [
          "٢",
          "٣",
          "٤"
        ],
        "optionsEn": [
          "2",
          "3",
          "4"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ: ١، ٢، ٣ فَعَدَدُهَا ٣.",
        "explanationEn": "We count 1, 2, 3, so there are 3.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-ex2",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ النُّجُومِ؟ ⭐⭐⭐⭐⭐",
        "promptEn": "How many stars are there? ⭐⭐⭐⭐⭐",
        "optionsAr": [
          "٤",
          "٣",
          "٥"
        ],
        "optionsEn": [
          "4",
          "3",
          "5"
        ],
        "correctIndex": 2,
        "explanationAr": "نَعُدُّ حَتَّى ٥ فَعَدَدُهَا ٥ نُجُومٍ.",
        "explanationEn": "We count up to 5, so there are 5 stars.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلِ التَّرْتِيبَ: ١ ، ٢ ، __ ، ٤ ، ٥",
        "promptEn": "Complete the order: 1, 2, __, 4, 5",
        "optionsAr": [
          "٣",
          "٥",
          "١"
        ],
        "optionsEn": [
          "3",
          "5",
          "1"
        ],
        "correctIndex": 0,
        "explanationAr": "بَعْدَ ٢ يَأْتِي ٣ ثُمَّ ٤.",
        "explanationEn": "After 2 comes 3, then 4.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-ex4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «أَرْبَعَة» رَمْزُهَا هُوَ...",
        "promptEn": "Match: the word four has the symbol...",
        "optionsAr": [
          "٣",
          "٤",
          "٥"
        ],
        "optionsEn": [
          "3",
          "4",
          "5"
        ],
        "correctIndex": 1,
        "explanationAr": "أَرْبَعَة تُكْتَبُ بِالرَّمْزِ ٤.",
        "explanationEn": "Four is written with the symbol 4.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-ex5",
        "type": "true-false",
        "promptAr": "الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ٣ هُوَ ٤.",
        "promptEn": "The number after 3 is 4.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، التَّرْتِيبُ: ٣ ثُمَّ ٤.",
        "explanationEn": "Yes, the order is 3 then 4.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ٣ ، ١ ، ٢",
        "promptEn": "Order the numbers from smallest to largest: 3, 1, 2",
        "optionsAr": [
          "٢ ، ١ ، ٣",
          "١ ، ٢ ، ٣",
          "٣ ، ٢ ، ١"
        ],
        "optionsEn": [
          "2, 1, 3",
          "1, 2, 3",
          "3, 2, 1"
        ],
        "correctIndex": 1,
        "explanationAr": "التَّرْتِيبُ الصَّحِيحُ: ١ ثُمَّ ٢ ثُمَّ ٣.",
        "explanationEn": "The correct order is 1, then 2, then 3.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-ma-u1-l1-q1",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ الْبَالُونَاتِ؟ 🎈🎈",
        "promptEn": "How many balloons are there? 🎈🎈",
        "optionsAr": [
          "١",
          "٢",
          "٣"
        ],
        "optionsEn": [
          "1",
          "2",
          "3"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ: ١، ٢ فَعَدَدُهَا ٢.",
        "explanationEn": "We count 1, 2, so there are 2.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-q2",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ التَّالِي بَعْدَ ٤؟",
        "promptEn": "What number comes after 4?",
        "optionsAr": [
          "٣",
          "٥",
          "٢"
        ],
        "optionsEn": [
          "3",
          "5",
          "2"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ ٤ يَأْتِي ٥.",
        "explanationEn": "After 4 comes 5.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-q3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: عَدَدُ أَصَابِعِ الْيَدِ الْوَاحِدَةِ هُوَ __",
        "promptEn": "Complete: one hand has __ fingers",
        "optionsAr": [
          "٤",
          "٥",
          "٣"
        ],
        "optionsEn": [
          "4",
          "5",
          "3"
        ],
        "correctIndex": 1,
        "explanationAr": "فِي الْيَدِ الْوَاحِدَةِ ٥ أَصَابِعَ.",
        "explanationEn": "One hand has 5 fingers.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-q4",
        "type": "matching",
        "promptAr": "صِلْ: ●●●● عَدَدُهَا هُوَ...",
        "promptEn": "Match: ●●●● — how many dots?",
        "optionsAr": [
          "٣",
          "٥",
          "٤"
        ],
        "optionsEn": [
          "3",
          "5",
          "4"
        ],
        "correctIndex": 2,
        "explanationAr": "نَعُدُّ النِّقَاطَ: ١، ٢، ٣، ٤.",
        "explanationEn": "We count the dots: 1, 2, 3, 4.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-q5",
        "type": "true-false",
        "promptAr": "الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ١ هُوَ ٣.",
        "promptEn": "The number after 1 is 3.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ ١ يَأْتِي ٢ لَا ٣.",
        "explanationEn": "After 1 comes 2, not 3.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l1-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ٥ ، ٣ ، ٤",
        "promptEn": "Order from smallest to largest: 5, 3, 4",
        "optionsAr": [
          "٣ ، ٤ ، ٥",
          "٥ ، ٤ ، ٣",
          "٤ ، ٣ ، ٥"
        ],
        "optionsEn": [
          "3, 4, 5",
          "5, 4, 3",
          "4, 3, 5"
        ],
        "correctIndex": 0,
        "explanationAr": "التَّرْتِيبُ الصَّحِيحُ: ٣ ثُمَّ ٤ ثُمَّ ٥.",
        "explanationEn": "The correct order is 3, then 4, then 5.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-ma-u1-l2",
    "grade": "g1",
    "term": 1,
    "subject": "math",
    "unitId": "eg-g1-t1-ma-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: الْأَعْدَادُ حَتَّى ١٠",
    "order": 2,
    "titleAr": "أَعُدُّ مِنْ ٦ إِلَى ١٠ وَأَعْرِفُ الصِّفْرَ",
    "titleEn": "I Count from 6 to 10 and Know Zero",
    "emoji": "🎈",
    "child": {
      "introAr": "أَحْسَنْتَ فِي الْعَدِّ حَتَّى ٥! الْيَوْمَ سَنُكْمِلُ الْمَشْيَ عَلَى دَرَجَاتِ الْأَعْدَادِ: ٦، ٧، ٨، ٩، ١٠، وَسَنَتَعَرَّفُ عَلَى عَدَدٍ خَاصٍّ اسْمُهُ الصِّفْرُ ٠.",
      "introEn": "Well done counting to 5! Today we keep climbing the number steps: 6, 7, 8, 9, 10, and we meet a special number called zero, 0.",
      "sections": [
        {
          "headingAr": "أُكْمِلُ الْعَدَّ مِنْ ٦ إِلَى ١٠",
          "headingEn": "I continue counting from 6 to 10",
          "bodyAr": "بَعْدَ ٥ يَأْتِي ٦ سِتَّة، ثُمَّ ٧ سَبْعَة، ثُمَّ ٨ ثَمَانِيَة، ثُمَّ ٩ تِسْعَة، ثُمَّ ١٠ عَشَرَة. عِنْدَمَا نَعُدُّ حَتَّى ١٠ نَسْتَخْدِمُ أَصَابِعَ يَدَيْنَا الِاثْنَتَيْنِ.",
          "bodyEn": "After 5 comes 6 six, then 7 seven, 8 eight, 9 nine, and 10 ten. Counting to 10 uses the fingers of both hands.",
          "exampleAr": "🖐️🖐️ عَشَرَةُ أَصَابِعَ = ١٠",
          "exampleEn": "🖐️🖐️ ten fingers = 10"
        },
        {
          "headingAr": "الصِّفْرُ يَعْنِي لَا شَيْءَ",
          "headingEn": "Zero means nothing",
          "bodyAr": "إِذَا كَانَ الطَّبَقُ فَارِغًا وَلَيْسَ فِيهِ أَيُّ تُفَّاحَةٍ، فَعَدَدُ التُّفَّاحَاتِ هُوَ صِفْرٌ وَرَمْزُهُ ٠. الصِّفْرُ يَأْتِي قَبْلَ الْوَاحِدِ فِي التَّرْتِيبِ.",
          "bodyEn": "If a plate is empty with no apples at all, the number of apples is zero, written 0. Zero comes before one in the order.",
          "exampleAr": "🍽️ طَبَقٌ فَارِغٌ = ٠",
          "exampleEn": "🍽️ an empty plate = 0"
        },
        {
          "headingAr": "الْعَدَدُ السَّابِقُ وَالْعَدَدُ التَّالِي",
          "headingEn": "The number before and the number after",
          "bodyAr": "لِكُلِّ عَدَدٍ جَارَانِ: عَدَدٌ قَبْلَهُ وَعَدَدٌ بَعْدَهُ. الْعَدَدُ ٧ قَبْلَهُ ٦ وَبَعْدَهُ ٨. وَالْعَدَدُ ٩ قَبْلَهُ ٨ وَبَعْدَهُ ١٠.",
          "bodyEn": "Every number has two neighbours: one before it and one after it. Before 7 is 6 and after 7 is 8. Before 9 is 8 and after 9 is 10.",
          "exampleAr": "٦ ، ٧ ، ٨ وَ ٨ ، ٩ ، ١٠",
          "exampleEn": "6, 7, 8 and 8, 9, 10"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا الْعَدَّ مِنْ ٦ إِلَى ١٠، وَعَرَفْنَا أَنَّ الصِّفْرَ ٠ يَعْنِي لَا شَيْءَ، وَأَنَّ لِكُلِّ عَدَدٍ عَدَدًا سَابِقًا وَعَدَدًا تَالِيًا.",
      "summaryEn": "We learned to count from 6 to 10, that zero 0 means nothing, and that every number has a number before it and after it."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يَعُدَّ التِّلْمِيذُ الْأَشْيَاءَ حَتَّى ١٠ عَدًّا صَحِيحًا.",
        "أَنْ يَعْرِفَ التِّلْمِيذُ أَنَّ الصِّفْرَ يَعْنِي عَدَمَ وُجُودِ أَيِّ شَيْءٍ.",
        "أَنْ يَذْكُرَ التِّلْمِيذُ الْعَدَدَ السَّابِقَ وَالتَّالِيَ لِأَعْدَادٍ حَتَّى ١٠."
      ],
      "outcomesAr": [
        "يَعُدُّ التِّلْمِيذُ مَجْمُوعَةً حَتَّى ١٠ أَشْيَاءَ وَيَقُولُ عَدَدَهَا.",
        "يُكْمِلُ التِّلْمِيذُ سِلْسِلَةَ أَعْدَادٍ نَاقِصَةٍ حَتَّى ١٠."
      ],
      "skillsAr": [
        "الْعَدُّ حَتَّى ١٠",
        "مَفْهُومُ الصِّفْرِ",
        "الْعَدَدُ السَّابِقُ وَالتَّالِي"
      ],
      "prerequisitesAr": [
        "الْعَدُّ مِنْ ١ إِلَى ٥ وَمَعْرِفَةُ رُمُوزِهَا.",
        "تَرْتِيبُ الْأَعْدَادِ حَتَّى ٥."
      ],
      "hookAr": "يُظْهِرُ الْمُعَلِّمُ طَبَقًا فَارِغًا وَيَسْأَلُ: كَمْ تُفَّاحَةً فِي الطَّبَقِ؟ ثُمَّ يَضَعُ تُفَّاحَاتٍ وَيَعُدُّهَا مَعَ الْأَطْفَالِ حَتَّى ١٠.",
      "teachingStepsAr": [
        "يَعُدُّ الْأَطْفَالُ أَصَابِعَ يَدَيْنَا الِاثْنَتَيْنِ مِنْ ١ إِلَى ١٠.",
        "يُقَدِّمُ الْمُعَلِّمُ الصِّفْرَ بِطَبَقٍ فَارِغٍ وَصُنْدُوقٍ فَارِغٍ.",
        "يُطَابِقُ الْأَطْفَالُ بَيْنَ بِطَاقَاتِ ٦-١٠ وَمَجْمُوعَاتِ أَشْيَاءَ بِالْعَدَدِ نَفْسِهِ.",
        "يَقِفُ عَشَرَةُ أَطْفَالٍ فِي صَفٍّ حَامِلِينَ بِطَاقَاتِ الْأَعْدَادِ وَيَسْأَلُ الْمُعَلِّمُ عَنْ جِيرَانِ كُلِّ عَدَدٍ.",
        "لُعْبَةُ الْعَدَدِ الْمَفْقُودِ: يُخْفِي الْمُعَلِّمُ بِطَاقَةً مِنْ سِلْسِلَةِ الْأَعْدَادِ وَيُخَمِّنُ الْأَطْفَالُ الْعَدَدَ الْمَفْقُودَ."
      ],
      "solvedExamplesAr": [
        "نَعُدُّ الْبَالُونَاتِ حَتَّى ٧ فَعَدَدُهَا ٧ بَالُونَاتٍ.",
        "طَبَقٌ فَارِغٌ عَدَدُ مَا فِيهِ ٠.",
        "الْعَدَدُ السَّابِقُ لِـ٨ هُوَ ٧ وَالتَّالِي لَهُ هُوَ ٩."
      ],
      "dailyLifeAr": [
        "يَعُدُّ الطِّفْلُ أَصَابِعَ يَدَيْهِ الِاثْنَتَيْنِ.",
        "يَعُدُّ الطِّفْلُ أَفْرَادَ أُسْرَتِهِ وَأَقَارِبِهِ حَتَّى ١٠.",
        "يُلَاحِظُ الطِّفْلُ الصِّفْرَ عِنْدَمَا تَفْرَغُ عُلْبَةُ الْأَقْلَامِ."
      ],
      "oralQuestionsAr": [
        "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ٥؟",
        "مَاذَا يَعْنِي الصِّفْرُ؟",
        "مَا الْعَدَدُ السَّابِقُ لِلْعَدَدِ ١٠؟"
      ],
      "classActivitiesAr": [
        "عَدُّ الْمُكَعَّبَاتِ وَوَضْعُهَا فِي إِطَارِ عَشَرَةٍ.",
        "تَلْوِينُ ٨ نُجُومٍ مِنْ مَجْمُوعَةٍ وَعَدُّهَا.",
        "الْقَفْزُ عَلَى بِسَاطِ الْأَعْدَادِ مِنْ ٠ إِلَى ١٠."
      ],
      "commonMistakesAr": [
        "تَخَطِّي عَدَدٍ فِي السِّلْسِلَةِ مِثْلَ الْقَفْزِ مِنَ ٦ إِلَى ٨.",
        "الِاعْتِقَادُ أَنَّ الصِّفْرَ لَيْسَ عَدَدًا.",
        "الْخَلْطُ بَيْنَ رَمْزَيِ ٦ وَ٩."
      ],
      "remediationAr": [
        "الْعَدُّ مَعَ الْإِشَارَةِ إِلَى كُلِّ عَدَدٍ عَلَى خَطِّ الْأَعْدَادِ.",
        "أَمْثِلَةٌ كَثِيرَةٌ عَلَى الْمَجْمُوعَاتِ الْفَارِغَةِ لِتَثْبِيتِ مَعْنَى الصِّفْرِ.",
        "تَمْيِيزُ ٦ وَ٩ بِرَسْمِ نُقْطَةٍ تَحْتَ الْعَدَدِ وَالتَّدَرُّبِ عَلَى كِتَابَتِهِمَا."
      ],
      "summaryAr": "عَدَدْنَا حَتَّى ١٠، وَعَرَفْنَا مَعْنَى الصِّفْرِ، وَحَدَّدْنَا الْعَدَدَ السَّابِقَ وَالتَّالِيَ لِكُلِّ عَدَدٍ.",
      "homeworkAr": "عُدَّ عَشَرَةَ أَشْيَاءَ فِي مَنْزِلِكَ، وَارْسُمْ طَبَقًا فَارِغًا وَاكْتُبْ تَحْتَهُ ٠.",
      "extraExercisesAr": [
        "عُدَّ: ●●●●●●● وَاكْتُبِ الْعَدَدَ.",
        "أَكْمِلْ: ٦ ، ٧ ، __ ، ٩ ، ١٠.",
        "مَا الْعَدَدُ السَّابِقُ لِلْعَدَدِ ٨؟"
      ],
      "modelAnswersAr": [
        "٧.",
        "٨.",
        "٧."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-ma-u1-l2-ex1",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ الْبَالُونَاتِ؟ 🎈🎈🎈🎈🎈🎈",
        "promptEn": "How many balloons are there? 🎈🎈🎈🎈🎈🎈",
        "optionsAr": [
          "٥",
          "٦",
          "٧"
        ],
        "optionsEn": [
          "5",
          "6",
          "7"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ حَتَّى ٦ فَعَدَدُهَا ٦ بَالُونَاتٍ.",
        "explanationEn": "We count up to 6, so there are 6 balloons.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-ex2",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ٨؟",
        "promptEn": "What number comes after 8?",
        "optionsAr": [
          "٧",
          "٩",
          "١٠"
        ],
        "optionsEn": [
          "7",
          "9",
          "10"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ ٨ يَأْتِي ٩.",
        "explanationEn": "After 8 comes 9.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلِ التَّرْتِيبَ: ٦ ، ٧ ، __ ، ٩ ، ١٠",
        "promptEn": "Complete the order: 6, 7, __, 9, 10",
        "optionsAr": [
          "٨",
          "٥",
          "١٠"
        ],
        "optionsEn": [
          "8",
          "5",
          "10"
        ],
        "correctIndex": 0,
        "explanationAr": "بَيْنَ ٧ وَ٩ يَأْتِي ٨.",
        "explanationEn": "Between 7 and 9 comes 8.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-ex4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «عَشَرَة» رَمْزُهَا هُوَ...",
        "promptEn": "Match: the word ten has the symbol...",
        "optionsAr": [
          "٩",
          "١٠",
          "٨"
        ],
        "optionsEn": [
          "9",
          "10",
          "8"
        ],
        "correctIndex": 1,
        "explanationAr": "عَشَرَة تُكْتَبُ بِالرَّمْزِ ١٠.",
        "explanationEn": "Ten is written with the symbol 10.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-ex5",
        "type": "true-false",
        "promptAr": "الصِّفْرُ يَعْنِي أَنَّهُ لَا يُوجَدُ أَيُّ شَيْءٍ.",
        "promptEn": "Zero means there is nothing at all.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، الصِّفْرُ يَعْنِي لَا شَيْءَ.",
        "explanationEn": "Yes, zero means nothing.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ٨ ، ٦ ، ٧",
        "promptEn": "Order from smallest to largest: 8, 6, 7",
        "optionsAr": [
          "٧ ، ٦ ، ٨",
          "٦ ، ٧ ، ٨",
          "٨ ، ٧ ، ٦"
        ],
        "optionsEn": [
          "7, 6, 8",
          "6, 7, 8",
          "8, 7, 6"
        ],
        "correctIndex": 1,
        "explanationAr": "التَّرْتِيبُ الصَّحِيحُ: ٦ ثُمَّ ٧ ثُمَّ ٨.",
        "explanationEn": "The correct order is 6, then 7, then 8.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-ma-u1-l2-q1",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ النُّجُومِ؟ ⭐⭐⭐⭐⭐⭐⭐⭐",
        "promptEn": "How many stars are there? ⭐⭐⭐⭐⭐⭐⭐⭐",
        "optionsAr": [
          "٧",
          "٨",
          "٩"
        ],
        "optionsEn": [
          "7",
          "8",
          "9"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ حَتَّى ٨ فَعَدَدُهَا ٨ نُجُومٍ.",
        "explanationEn": "We count up to 8, so there are 8 stars.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-q2",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ السَّابِقُ لِلْعَدَدِ ١٠؟",
        "promptEn": "What number comes before 10?",
        "optionsAr": [
          "٨",
          "٩",
          "٦"
        ],
        "optionsEn": [
          "8",
          "9",
          "6"
        ],
        "correctIndex": 1,
        "explanationAr": "قَبْلَ ١٠ يَأْتِي ٩.",
        "explanationEn": "Before 10 comes 9.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-q3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: عَدَدُ التُّفَّاحَاتِ فِي طَبَقٍ فَارِغٍ هُوَ __",
        "promptEn": "Complete: an empty plate has __ apples",
        "optionsAr": [
          "١",
          "٠",
          "٢"
        ],
        "optionsEn": [
          "1",
          "0",
          "2"
        ],
        "correctIndex": 1,
        "explanationAr": "الطَّبَقُ الْفَارِغُ عَدَدُ مَا فِيهِ صِفْرٌ.",
        "explanationEn": "An empty plate has zero apples.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-q4",
        "type": "matching",
        "promptAr": "صِلْ: ●●●●●●●●● عَدَدُهَا هُوَ...",
        "promptEn": "Match: ●●●●●●●●● — how many dots?",
        "optionsAr": [
          "٨",
          "١٠",
          "٩"
        ],
        "optionsEn": [
          "8",
          "10",
          "9"
        ],
        "correctIndex": 2,
        "explanationAr": "نَعُدُّ النِّقَاطَ حَتَّى ٩.",
        "explanationEn": "We count the dots up to 9.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-q5",
        "type": "true-false",
        "promptAr": "الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ٦ هُوَ ٨.",
        "promptEn": "The number after 6 is 8.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ ٦ يَأْتِي ٧ لَا ٨.",
        "explanationEn": "After 6 comes 7, not 8.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l2-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ١٠ ، ٩ ، ٨",
        "promptEn": "Order from smallest to largest: 10, 9, 8",
        "optionsAr": [
          "٨ ، ٩ ، ١٠",
          "١٠ ، ٩ ، ٨",
          "٩ ، ٨ ، ١٠"
        ],
        "optionsEn": [
          "8, 9, 10",
          "10, 9, 8",
          "9, 8, 10"
        ],
        "correctIndex": 0,
        "explanationAr": "التَّرْتِيبُ الصَّحِيحُ: ٨ ثُمَّ ٩ ثُمَّ ١٠.",
        "explanationEn": "The correct order is 8, then 9, then 10.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-ma-u1-l3",
    "grade": "g1",
    "term": 1,
    "subject": "math",
    "unitId": "eg-g1-t1-ma-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: الْأَعْدَادُ حَتَّى ١٠",
    "order": 3,
    "titleAr": "أُقَارِنُ الْأَعْدَادَ: أَكْبَرُ وَأَصْغَرُ وَيُسَاوِي",
    "titleEn": "Comparing Numbers: Greater, Smaller and Equal",
    "emoji": "⚖️",
    "child": {
      "introAr": "الْيَوْمَ سَنَلْعَبُ لُعْبَةَ الْمُقَارَنَةِ! سَنَعْرِفُ أَيُّ مَجْمُوعَةٍ فِيهَا أَشْيَاءُ أَكْثَرُ، وَأَيُّهَا فِيهَا أَقَلُّ، وَمَتَى تَكُونُ الْمَجْمُوعَتَانِ مُتَسَاوِيَتَيْنِ.",
      "introEn": "Today we play the comparing game! We will find which group has more things, which has fewer, and when two groups are equal.",
      "sections": [
        {
          "headingAr": "أَكْثَرُ وَأَقَلُّ",
          "headingEn": "More and fewer",
          "bodyAr": "إِذَا عَدَدْنَا مَجْمُوعَتَيْنِ، فَالْمَجْمُوعَةُ الَّتِي عَدَدُهَا أَكْبَرُ فِيهَا أَشْيَاءُ أَكْثَرُ. سَبْعُ تُفَّاحَاتٍ أَكْثَرُ مِنْ خَمْسِ تُفَّاحَاتٍ، لِأَنَّ ٧ أَكْبَرُ مِنْ ٥.",
          "bodyEn": "When we count two groups, the group with the bigger number has more things. Seven apples are more than five apples, because 7 is greater than 5.",
          "exampleAr": "🍎🍎🍎🍎🍎🍎🍎 أَكْثَرُ مِنْ 🍎🍎🍎🍎🍎",
          "exampleEn": "7 apples are more than 5 apples"
        },
        {
          "headingAr": "عَلَامَاتُ الْمُقَارَنَةِ: > وَ < وَ =",
          "headingEn": "Comparing signs: >, < and =",
          "bodyAr": "نَسْتَخْدِمُ عَلَامَةَ «>» لِنَقُولَ أَكْبَرُ مِنْ، وَعَلَامَةَ «<» لِنَقُولَ أَصْغَرُ مِنْ، وَعَلَامَةَ «=» لِنَقُولَ يُسَاوِي. فَتْحَةُ الْعَلَامَةِ تَتَّجِهُ دَائِمًا نَحْوَ الْعَدَدِ الْأَكْبَرِ مِثْلَ فَمِ التِّمْسَاحِ الْجَائِعِ.",
          "bodyEn": "We use > to say greater than, < to say smaller than, and = to say equal. The open side always faces the bigger number, like a hungry crocodile's mouth.",
          "exampleAr": "٧ > ٥ ، ٣ < ٦ ، ٤ = ٤",
          "exampleEn": "7 > 5, 3 < 6, 4 = 4"
        },
        {
          "headingAr": "أُرَتِّبُ الْأَعْدَادَ",
          "headingEn": "I order numbers",
          "bodyAr": "نَسْتَطِيعُ أَنْ نُرَتِّبَ الْأَعْدَادَ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ٢، ٥، ٨. أَوْ مِنَ الْأَكْبَرِ إِلَى الْأَصْغَرِ: ٨، ٥، ٢. خَطُّ الْأَعْدَادِ يُسَاعِدُنَا: الْعَدَدُ الَّذِي عَلَى الْيَمِينِ أَكْبَرُ.",
          "bodyEn": "We can order numbers from smallest to largest: 2, 5, 8. Or from largest to smallest: 8, 5, 2. The number line helps us: the number further right is bigger.",
          "exampleAr": "٢ ، ٥ ، ٨ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ",
          "exampleEn": "2, 5, 8 from smallest to largest"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا أَنْ نُقَارِنَ الْأَعْدَادَ حَتَّى ١٠ بِاسْتِخْدَامِ أَكْبَرُ مِنْ > وَأَصْغَرُ مِنْ < وَيُسَاوِي =، وَأَنْ نُرَتِّبَهَا مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ وَالْعَكْسِ.",
      "summaryEn": "We learned to compare numbers up to 10 using greater than >, smaller than < and equal =, and to order them from smallest to largest and back."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يُقَارِنَ التِّلْمِيذُ بَيْنَ مَجْمُوعَتَيْنِ حَتَّى ١٠ أَشْيَاءَ بِاسْتِخْدَامِ أَكْثَرُ وَأَقَلُّ وَيُسَاوِي.",
        "أَنْ يَسْتَخْدِمَ التِّلْمِيذُ عَلَامَاتِ > وَ< وَ= اسْتِخْدَامًا صَحِيحًا.",
        "أَنْ يُرَتِّبَ التِّلْمِيذُ ثَلَاثَةَ أَعْدَادٍ حَتَّى ١٠ تَصَاعُدِيًّا وَتَنَازُلِيًّا."
      ],
      "outcomesAr": [
        "يَخْتَارُ التِّلْمِيذُ الْعَلَامَةَ الصَّحِيحَةَ بَيْنَ عَدَدَيْنِ حَتَّى ١٠.",
        "يُحَدِّدُ التِّلْمِيذُ الْعَدَدَ الْأَكْبَرَ وَالْأَصْغَرَ فِي مَجْمُوعَةِ أَعْدَادٍ."
      ],
      "skillsAr": [
        "الْمُقَارَنَةُ بَيْنَ الْكَمِّيَّاتِ",
        "اسْتِخْدَامُ الرُّمُوزِ الرِّيَاضِيَّةِ",
        "التَّرْتِيبُ التَّصَاعُدِيُّ وَالتَّنَازُلِيُّ"
      ],
      "prerequisitesAr": [
        "الْعَدُّ حَتَّى ١٠ وَمَعْرِفَةُ تَرْتِيبِ الْأَعْدَادِ.",
        "مَفْهُومُ الصِّفْرِ."
      ],
      "hookAr": "يَضَعُ الْمُعَلِّمُ سَلَّتَيْنِ فِيهِمَا تُفَّاحَاتٌ بِعَدَدَيْنِ مُخْتَلِفَيْنِ وَيَسْأَلُ: أَيُّ سَلَّةٍ فِيهَا تُفَّاحَاتٌ أَكْثَرُ؟ كَيْفَ عَرَفْتُمْ؟",
      "teachingStepsAr": [
        "يَعُدُّ الْأَطْفَالُ أَشْيَاءَ مَجْمُوعَتَيْنِ وَيُقَارِنُونَ بَيْنَ الْعَدَدَيْنِ بِكَلِمَتَيْ أَكْثَرُ وَأَقَلُّ.",
        "يُقَدِّمُ الْمُعَلِّمُ عَلَامَتَيِ > وَ< بِقِصَّةِ فَمِ التِّمْسَاحِ الَّذِي يَفْتَحُ فَمَهُ نَحْوَ الْعَدَدِ الْأَكْبَرِ.",
        "يُقَدِّمُ عَلَامَةَ = بِمَجْمُوعَتَيْنِ مُتَسَاوِيَتَيْنِ فِي الْعَدَدِ.",
        "يُرَتِّبُ الْأَطْفَالُ بِطَاقَاتِ أَعْدَادٍ عَلَى خَطِّ الْأَعْدَادِ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ ثُمَّ بِالْعَكْسِ.",
        "لُعْبَةُ الْبِطَاقَةِ الْأَكْبَرِ: يَرْفَعُ طِفْلَانِ بِطَاقَتَيْ عَدَدٍ وَيُحَدِّدُ الْفَصْلُ الْعَلَامَةَ الصَّحِيحَةَ بَيْنَهُمَا."
      ],
      "solvedExamplesAr": [
        "٧ تُفَّاحَاتٍ أَكْثَرُ مِنْ ٥ تُفَّاحَاتٍ، وَنَكْتُبُ ٧ > ٥.",
        "٣ أَصْغَرُ مِنْ ٦، وَنَكْتُبُ ٣ < ٦.",
        "٤ تُفَّاحَاتٍ تُسَاوِي ٤ تُفَّاحَاتٍ، وَنَكْتُبُ ٤ = ٤."
      ],
      "dailyLifeAr": [
        "يُقَارِنُ الطِّفْلُ بَيْنَ عَدَدِ أَقْلَامِهِ وَعَدَدِ أَقْلَامِ صَدِيقِهِ.",
        "يُقَارِنُ الطِّفْلُ بَيْنَ عَدَدِ حَبَّاتِ الْفَاكِهَةِ فِي طَبَقَيْنِ عَلَى الْمَائِدَةِ.",
        "يُحَدِّدُ الطِّفْلُ أَيُّ صَفٍّ مِنَ الْأَطْفَالِ أَطْوَلُ بِعَدِّ أَفْرَادِهِ."
      ],
      "oralQuestionsAr": [
        "أَيُّهُمَا أَكْبَرُ: ٦ أَمْ ٩؟",
        "مَاذَا تَعْنِي عَلَامَةُ =؟",
        "نَحْوَ أَيِّ عَدَدٍ تَتَّجِهُ فَتْحَةُ عَلَامَةِ >؟"
      ],
      "classActivitiesAr": [
        "بِنَاءُ بُرْجَيْنِ مِنَ الْمُكَعَّبَاتِ وَمُقَارَنَةُ عَدَدِ مُكَعَّبَاتِ كُلٍّ مِنْهُمَا.",
        "وَضْعُ عَلَامَةِ الْمُقَارَنَةِ الصَّحِيحَةِ بَيْنَ بِطَاقَتَيْ عَدَدٍ.",
        "تَرْتِيبُ ثَلَاثِ بِطَاقَاتِ أَعْدَادٍ تَصَاعُدِيًّا ثُمَّ تَنَازُلِيًّا."
      ],
      "commonMistakesAr": [
        "عَكْسُ اتِّجَاهِ عَلَامَتَيِ > وَ<.",
        "الِاعْتِقَادُ أَنَّ الْمَجْمُوعَةَ الْمُنْتَشِرَةَ أَكْثَرُ عَدَدًا دَائِمًا.",
        "الْمُقَارَنَةُ دُونَ عَدِّ الْأَشْيَاءِ أَوَّلًا."
      ],
      "remediationAr": [
        "تَذَكُّرُ قِصَّةِ التِّمْسَاحِ: الْفَمُ الْمَفْتُوحُ نَحْوَ الْعَدَدِ الْأَكْبَرِ.",
        "عَدُّ أَشْيَاءِ كُلِّ مَجْمُوعَةٍ وَكِتَابَةُ الْعَدَدِ قَبْلَ الْمُقَارَنَةِ.",
        "الِاسْتِعَانَةُ بِخَطِّ الْأَعْدَادِ لِتَحْدِيدِ الْأَكْبَرِ وَالْأَصْغَرِ."
      ],
      "summaryAr": "قَارَنَّا بَيْنَ الْأَعْدَادِ بِعَلَامَاتِ > وَ< وَ=، وَرَتَّبْنَاهَا مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ وَمِنَ الْأَكْبَرِ إِلَى الْأَصْغَرِ.",
      "homeworkAr": "ارْسُمْ مَجْمُوعَتَيْنِ مِنَ النُّجُومِ، وَعُدَّ كُلَّ مَجْمُوعَةٍ، وَضَعِ الْعَلَامَةَ الصَّحِيحَةَ بَيْنَ الْعَدَدَيْنِ.",
      "extraExercisesAr": [
        "ضَعِ الْعَلَامَةَ الصَّحِيحَةَ: ٨ __ ٦.",
        "ضَعِ الْعَلَامَةَ الصَّحِيحَةَ: ٤ __ ٩.",
        "رَتِّبْ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ٧ ، ٢ ، ٥."
      ],
      "modelAnswersAr": [
        "٨ > ٦.",
        "٤ < ٩.",
        "٢ ، ٥ ، ٧."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-ma-u1-l3-ex1",
        "type": "mcq",
        "promptAr": "أَيُّ مَجْمُوعَةٍ فِيهَا تُفَّاحَاتٌ أَكْثَرُ؟",
        "promptEn": "Which group has more apples?",
        "optionsAr": [
          "🍎🍎🍎🍎🍎",
          "🍎🍎🍎",
          "🍎🍎🍎🍎"
        ],
        "optionsEn": [
          "5 apples",
          "3 apples",
          "4 apples"
        ],
        "correctIndex": 0,
        "explanationAr": "الْمَجْمُوعَةُ الْأُولَى فِيهَا ٥ تُفَّاحَاتٍ وَهِيَ الْأَكْثَرُ.",
        "explanationEn": "The first group has 5 apples, the most.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-ex2",
        "type": "mcq",
        "promptAr": "أَيُّ عَدَدٍ هُوَ الْأَكْبَرُ؟",
        "promptEn": "Which number is the largest?",
        "optionsAr": [
          "٦",
          "٩",
          "٤"
        ],
        "optionsEn": [
          "6",
          "9",
          "4"
        ],
        "correctIndex": 1,
        "explanationAr": "الْعَدَدُ ٩ أَكْبَرُ مِنْ ٦ وَ٤.",
        "explanationEn": "9 is greater than 6 and 4.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلْ بِالْعَلَامَةِ الصَّحِيحَةِ: ٧ __ ٥",
        "promptEn": "Complete with the correct sign: 7 __ 5",
        "optionsAr": [
          ">",
          "<",
          "="
        ],
        "optionsEn": [
          ">",
          "<",
          "="
        ],
        "correctIndex": 0,
        "explanationAr": "٧ أَكْبَرُ مِنْ ٥ فَنَسْتَخْدِمُ عَلَامَةَ >.",
        "explanationEn": "7 is greater than 5, so we use >.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-ex4",
        "type": "matching",
        "promptAr": "صِلْ: ٣ __ ٦ الْعَلَامَةُ الصَّحِيحَةُ هِيَ...",
        "promptEn": "Match: 3 __ 6, the correct sign is...",
        "optionsAr": [
          ">",
          "=",
          "<"
        ],
        "optionsEn": [
          ">",
          "=",
          "<"
        ],
        "correctIndex": 2,
        "explanationAr": "٣ أَصْغَرُ مِنْ ٦ فَنَسْتَخْدِمُ عَلَامَةَ <.",
        "explanationEn": "3 is smaller than 6, so we use <.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-ex5",
        "type": "true-false",
        "promptAr": "الْعَدَدُ ٨ أَكْبَرُ مِنَ الْعَدَدِ ٦.",
        "promptEn": "8 is greater than 6.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، ٨ تَأْتِي بَعْدَ ٦ فِي التَّرْتِيبِ فَهِيَ أَكْبَرُ.",
        "explanationEn": "Yes, 8 comes after 6, so it is greater.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ٥ ، ٢ ، ٨",
        "promptEn": "Order from smallest to largest: 5, 2, 8",
        "optionsAr": [
          "٢ ، ٥ ، ٨",
          "٨ ، ٥ ، ٢",
          "٥ ، ٢ ، ٨"
        ],
        "optionsEn": [
          "2, 5, 8",
          "8, 5, 2",
          "5, 2, 8"
        ],
        "correctIndex": 0,
        "explanationAr": "التَّرْتِيبُ مِنَ الْأَصْغَرِ: ٢ ثُمَّ ٥ ثُمَّ ٨.",
        "explanationEn": "From smallest: 2, then 5, then 8.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-ma-u1-l3-q1",
        "type": "mcq",
        "promptAr": "أَيُّ عَدَدٍ هُوَ الْأَصْغَرُ؟",
        "promptEn": "Which number is the smallest?",
        "optionsAr": [
          "٧",
          "٣",
          "١٠"
        ],
        "optionsEn": [
          "7",
          "3",
          "10"
        ],
        "correctIndex": 1,
        "explanationAr": "الْعَدَدُ ٣ أَصْغَرُ مِنْ ٧ وَ١٠.",
        "explanationEn": "3 is smaller than 7 and 10.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-q2",
        "type": "mcq",
        "promptAr": "أَيُّ مَجْمُوعَةٍ فِيهَا نُجُومٌ أَقَلُّ؟",
        "promptEn": "Which group has fewer stars?",
        "optionsAr": [
          "⭐⭐⭐⭐⭐⭐",
          "⭐⭐⭐⭐",
          "⭐⭐"
        ],
        "optionsEn": [
          "6 stars",
          "4 stars",
          "2 stars"
        ],
        "correctIndex": 2,
        "explanationAr": "الْمَجْمُوعَةُ الْأَخِيرَةُ فِيهَا نَجْمَانِ فَقَطْ وَهِيَ الْأَقَلُّ.",
        "explanationEn": "The last group has only 2 stars, the fewest.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-q3",
        "type": "fill",
        "promptAr": "أَكْمِلْ بِالْعَلَامَةِ الصَّحِيحَةِ: ٤ __ ٤",
        "promptEn": "Complete with the correct sign: 4 __ 4",
        "optionsAr": [
          ">",
          "<",
          "="
        ],
        "optionsEn": [
          ">",
          "<",
          "="
        ],
        "correctIndex": 2,
        "explanationAr": "٤ تُسَاوِي ٤ فَنَسْتَخْدِمُ عَلَامَةَ =.",
        "explanationEn": "4 equals 4, so we use =.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-q4",
        "type": "matching",
        "promptAr": "صِلْ: ٩ __ ٢ الْعَلَامَةُ الصَّحِيحَةُ هِيَ...",
        "promptEn": "Match: 9 __ 2, the correct sign is...",
        "optionsAr": [
          "<",
          ">",
          "="
        ],
        "optionsEn": [
          "<",
          ">",
          "="
        ],
        "correctIndex": 1,
        "explanationAr": "٩ أَكْبَرُ مِنْ ٢ فَنَسْتَخْدِمُ عَلَامَةَ >.",
        "explanationEn": "9 is greater than 2, so we use >.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-q5",
        "type": "true-false",
        "promptAr": "الْعَدَدُ ٥ أَصْغَرُ مِنَ الْعَدَدِ ٣.",
        "promptEn": "5 is smaller than 3.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "٥ أَكْبَرُ مِنْ ٣ لَا أَصْغَرُ.",
        "explanationEn": "5 is greater than 3, not smaller.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-l3-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَكْبَرِ إِلَى الْأَصْغَرِ: ٦ ، ١٠ ، ٤",
        "promptEn": "Order from largest to smallest: 6, 10, 4",
        "optionsAr": [
          "٤ ، ٦ ، ١٠",
          "١٠ ، ٦ ، ٤",
          "٦ ، ١٠ ، ٤"
        ],
        "optionsEn": [
          "4, 6, 10",
          "10, 6, 4",
          "6, 10, 4"
        ],
        "correctIndex": 1,
        "explanationAr": "التَّرْتِيبُ مِنَ الْأَكْبَرِ: ١٠ ثُمَّ ٦ ثُمَّ ٤.",
        "explanationEn": "From largest: 10, then 6, then 4.",
        "difficulty": "hard"
      }
    ]
  },
  {
    "id": "eg-g1-t1-en-u1-l1",
    "grade": "g1",
    "term": 1,
    "subject": "english",
    "unitId": "eg-g1-t1-en-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: مَرْحَبًا بِالْإِنْجِلِيزِيَّةِ",
    "order": 1,
    "titleAr": "التَّحِيَّةُ وَاسْمِي بِالْإِنْجِلِيزِيَّةِ",
    "titleEn": "Hello! Greetings and My Name",
    "emoji": "👋",
    "child": {
      "introAr": "هَيَّا نَتَعَلَّمِ الْإِنْجِلِيزِيَّةَ! الْيَوْمَ سَنَقُولُ «Hello» لِنُحَيِّيَ أَصْدِقَاءَنَا، وَسَنَتَعَلَّمُ أَنْ نَسْأَلَ عَنِ الِاسْمِ وَنُجِيبَ عَنْهُ.",
      "introEn": "Let's learn English! Today we say Hello to greet our friends, and we learn to ask and answer: What's your name?",
      "sections": [
        {
          "headingAr": "أَقُولُ: Hello!",
          "headingEn": "I say: Hello!",
          "bodyAr": "عِنْدَمَا نُقَابِلُ صَدِيقًا نَبْتَسِمُ وَنُلَوِّحُ بِيَدِنَا وَنَقُولُ: Hello! وَفِي الصَّبَاحِ نَقُولُ: Good morning! وَعِنْدَمَا نُغَادِرُ نَقُولُ: Goodbye!",
          "bodyEn": "When we meet a friend, we smile, wave and say: Hello! In the morning we say: Good morning! When we leave, we say: Goodbye!",
          "exampleAr": "Hello! 👋 — Good morning! ☀️ — Goodbye! 👋",
          "exampleEn": "Hello! — Good morning! — Goodbye!"
        },
        {
          "headingAr": "مَا اسْمُكَ؟",
          "headingEn": "What's your name?",
          "bodyAr": "لِنَسْأَلَ صَدِيقًا عَنْ اسْمِهِ نَقُولُ: What's your name? وَنُجِيبُ عَنْ أَنْفُسِنَا: I'm... ثُمَّ نَقُولُ اسْمَنَا. مَثَلًا: I'm Sara.",
          "bodyEn": "To ask a friend's name we say: What's your name? We answer about ourselves: I'm... then our name. For example: I'm Sara.",
          "exampleAr": "What's your name? — I'm Omar. 🙋",
          "exampleEn": "What's your name? — I'm Omar."
        },
        {
          "headingAr": "كَلِمَاتٌ لَطِيفَةٌ",
          "headingEn": "Kind words",
          "bodyAr": "الْكَلِمَاتُ اللَّطِيفَةُ تَجْعَلُ الْجَمِيعَ سُعَدَاءَ: نَقُولُ Thank you عِنْدَمَا يُسَاعِدُنَا أَحَدٌ، وَنَقُولُ Please عِنْدَمَا نَطْلُبُ شَيْئًا بِأَدَبٍ.",
          "bodyEn": "Kind words make everyone happy: we say Thank you when someone helps us, and Please when we ask for something politely.",
          "exampleAr": "Thank you! 🙏 — Please! 🌸",
          "exampleEn": "Thank you! — Please!"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا أَنْ نَقُولَ Hello وَGood morning وَGoodbye، وَأَنْ نَسْأَلَ What's your name? وَنُجِيبَ I'm...، وَأَنْ نَقُولَ Thank you وَPlease.",
      "summaryEn": "We learned to say Hello, Good morning and Goodbye, to ask What's your name? and answer I'm..., and to say Thank you and Please."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يُحَيِّيَ التِّلْمِيذُ الْآخَرِينَ بِالْإِنْجِلِيزِيَّةِ بِاسْتِخْدَامِ Hello وَGood morning.",
        "أَنْ يَسْأَلَ التِّلْمِيذُ عَنْ الِاسْمِ بِـWhat's your name? وَيُجِيبَ بِـI'm...",
        "أَنْ يَسْتَخْدِمَ التِّلْمِيذُ كَلِمَتَيِ Thank you وَPlease فِي الْمَوَاقِفِ الْمُنَاسِبَةِ."
      ],
      "outcomesAr": [
        "يُقَدِّمُ التِّلْمِيذُ نَفْسَهُ بِالْإِنْجِلِيزِيَّةِ بِجُمْلَةٍ قَصِيرَةٍ.",
        "يُمَيِّزُ التِّلْمِيذُ بَيْنَ تَحِيَّةِ الصَّبَاحِ وَكَلِمَةِ الْوَدَاعِ."
      ],
      "skillsAr": [
        "الِاسْتِمَاعُ وَالتَّحَدُّثُ بِالْإِنْجِلِيزِيَّةِ",
        "التَّوَاصُلُ الِاجْتِمَاعِيُّ",
        "النُّطْقُ الصَّحِيحُ"
      ],
      "prerequisitesAr": [
        "مَعْرِفَةُ التَّحِيَّةِ بِالْعَرَبِيَّةِ وَتَقْدِيمِ النَّفْسِ بِهَا.",
        "الْقُدْرَةُ عَلَى تَرْدِيدِ كَلِمَاتٍ قَصِيرَةٍ بَعْدَ الْمُعَلِّمِ."
      ],
      "hookAr": "يَدْخُلُ الْمُعَلِّمُ الْفَصْلَ مُلَوِّحًا بِيَدِهِ وَيَقُولُ بِابْتِسَامَةٍ: Hello! Good morning! ثُمَّ يَسْأَلُ الْأَطْفَالَ أَنْ يُرَدِّدُوا مَعَهُ.",
      "teachingStepsAr": [
        "يُرَدِّدُ الْأَطْفَالُ Hello وَGood morning مَعَ التَّلْوِيحِ بِالْيَدِ.",
        "يَسْأَلُ الْمُعَلِّمُ كُلَّ طِفْلٍ: What's your name? وَيُسَاعِدُهُ عَلَى الْإِجَابَةِ: I'm...",
        "يَتَدَرَّبُ الْأَطْفَالُ فِي أَزْوَاجٍ عَلَى السُّؤَالِ عَنِ الِاسْمِ وَالْإِجَابَةِ عَنْهُ.",
        "يُمَثِّلُ الْمُعَلِّمُ مَوَاقِفَ لِاسْتِخْدَامِ Thank you وَPlease وَGoodbye.",
        "لُعْبَةُ الْكُرَةِ: يَرْمِي الطِّفْلُ الْكُرَةَ لِزَمِيلِهِ وَيَسْأَلُهُ عَنْ اسْمِهِ بِالْإِنْجِلِيزِيَّةِ."
      ],
      "solvedExamplesAr": [
        "Hello! I'm Sara. (مَرْحَبًا! أَنَا سَارَةُ.)",
        "What's your name? — I'm Omar.",
        "Thank you! (شُكْرًا لَكَ!)"
      ],
      "dailyLifeAr": [
        "يُحَيِّي الطِّفْلُ أُسْرَتَهُ فِي الصَّبَاحِ بِـGood morning.",
        "يُقَدِّمُ الطِّفْلُ نَفْسَهُ لِضَيْفٍ بِالْإِنْجِلِيزِيَّةِ.",
        "يَقُولُ الطِّفْلُ Thank you عِنْدَمَا يَتَلَقَّى شَيْئًا."
      ],
      "oralQuestionsAr": [
        "كَيْفَ نَقُولُ «مَرْحَبًا» بِالْإِنْجِلِيزِيَّةِ؟",
        "كَيْفَ نَسْأَلُ عَنْ الِاسْمِ بِالْإِنْجِلِيزِيَّةِ؟",
        "مَاذَا نَقُولُ عِنْدَمَا نُغَادِرُ؟"
      ],
      "classActivitiesAr": [
        "تَمْثِيلُ حِوَارِ تَعَارُفٍ بَيْنَ طِفْلَيْنِ.",
        "غِنَاءُ أُغْنِيَةِ تَحِيَّةٍ قَصِيرَةٍ مَعَ الْحَرَكَاتِ.",
        "تَلْوِينُ بِطَاقَةِ اسْمٍ وَتَقْدِيمُ النَّفْسِ بِهَا."
      ],
      "commonMistakesAr": [
        "الْخَلْطُ بَيْنَ Good morning وَGoodbye.",
        "نُطْقُ What's your name? بِصُعُوبَةٍ أَوْ حَذْفُ جُزْءٍ مِنْهَا.",
        "الْإِجَابَةُ بِالِاسْمِ فَقَطْ دُونَ I'm."
      ],
      "remediationAr": [
        "رَبْطُ Good morning بِصُورَةِ الشَّمْسِ وَGoodbye بِصُورَةِ التَّلْوِيحِ لِلْوَدَاعِ.",
        "تَرْدِيدُ السُّؤَالِ بِإِيقَاعٍ وَتَصْفِيقٍ حَتَّى يَثْبُتَ.",
        "التَّدَرُّبُ عَلَى جُمْلَةِ I'm... مَعَ الِاسْمِ فِي لُعْبَةِ الْكُرَةِ."
      ],
      "summaryAr": "تَعَلَّمْنَا التَّحِيَّةَ بِالْإِنْجِلِيزِيَّةِ، وَالسُّؤَالَ عَنِ الِاسْمِ وَالْإِجَابَةَ عَنْهُ، وَكَلِمَاتٍ لَطِيفَةً مِثْلَ Thank you.",
      "homeworkAr": "حَيِّ أُسْرَتَكَ بِـGood morning فِي الصَّبَاحِ، وَقَدِّمْ نَفْسَكَ بِـI'm... مَعَ اسْمِكَ.",
      "extraExercisesAr": [
        "قُلْ «مَرْحَبًا» وَ«صَبَاحُ الْخَيْرِ» بِالْإِنْجِلِيزِيَّةِ.",
        "اسْأَلْ أَحَدَ أَفْرَادِ أُسْرَتِكَ: What's your name?",
        "مَاذَا تَقُولُ عِنْدَمَا يُسَاعِدُكَ أَحَدٌ؟"
      ],
      "modelAnswersAr": [
        "Hello! Good morning!",
        "What's your name?",
        "Thank you!"
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-en-u1-l1-ex1",
        "type": "mcq",
        "promptAr": "كَيْفَ نَقُولُ «مَرْحَبًا» بِالْإِنْجِلِيزِيَّةِ؟",
        "promptEn": "How do we say hello in English?",
        "optionsAr": [
          "مَرْحَبًا",
          "إِلَى اللِّقَاءِ",
          "شُكْرًا"
        ],
        "optionsEn": [
          "Hello",
          "Goodbye",
          "Thank you"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ Hello لِلتَّحِيَّةِ.",
        "explanationEn": "We say Hello to greet someone.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-ex2",
        "type": "mcq",
        "promptAr": "مَاذَا نَقُولُ فِي الصَّبَاحِ؟",
        "promptEn": "What do we say in the morning?",
        "optionsAr": [
          "إِلَى اللِّقَاءِ",
          "صَبَاحُ الْخَيْرِ",
          "مِنْ فَضْلِكَ"
        ],
        "optionsEn": [
          "Goodbye",
          "Good morning",
          "Please"
        ],
        "correctIndex": 1,
        "explanationAr": "فِي الصَّبَاحِ نَقُولُ Good morning.",
        "explanationEn": "In the morning we say Good morning.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: What's your ____?",
        "promptEn": "Complete: What's your ____?",
        "optionsAr": [
          "اسْمُكَ",
          "لَوْنُكَ",
          "كِتَابُكَ"
        ],
        "optionsEn": [
          "name",
          "colour",
          "book"
        ],
        "correctIndex": 0,
        "explanationAr": "نَسْأَلُ عَنِ الِاسْمِ: What's your name?",
        "explanationEn": "We ask about the name: What's your name?",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-ex4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «شُكْرًا» بِالْإِنْجِلِيزِيَّةِ هِيَ...",
        "promptEn": "Match: thank you in English is...",
        "optionsAr": [
          "مَرْحَبًا",
          "شُكْرًا لَكَ",
          "إِلَى اللِّقَاءِ"
        ],
        "optionsEn": [
          "Hello",
          "Thank you",
          "Goodbye"
        ],
        "correctIndex": 1,
        "explanationAr": "نَقُولُ Thank you عِنْدَمَا يُسَاعِدُنَا أَحَدٌ.",
        "explanationEn": "We say Thank you when someone helps us.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-ex5",
        "type": "true-false",
        "promptAr": "نَقُولُ Goodbye عِنْدَمَا نُقَابِلُ صَدِيقًا فِي الصَّبَاحِ.",
        "promptEn": "We say Goodbye when we meet a friend in the morning.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "فِي الصَّبَاحِ نَقُولُ Good morning، وَGoodbye عِنْدَ الْمُغَادَرَةِ.",
        "explanationEn": "In the morning we say Good morning; Goodbye is for leaving.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْكَلِمَاتِ لِتَكْوِينِ جُمْلَةٍ: Sara / I'm",
        "promptEn": "Order the words to make a sentence: Sara / I'm",
        "optionsAr": [
          "أَنَا سَارَةُ",
          "سَارَةُ أَنَا"
        ],
        "optionsEn": [
          "I'm Sara",
          "Sara I'm"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ I'm ثُمَّ الِاسْمَ: I'm Sara.",
        "explanationEn": "We say I'm then the name: I'm Sara.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-en-u1-l1-q1",
        "type": "mcq",
        "promptAr": "مَاذَا نَقُولُ عِنْدَمَا نُغَادِرُ الْمَكَانَ؟",
        "promptEn": "What do we say when we leave?",
        "optionsAr": [
          "مَرْحَبًا",
          "إِلَى اللِّقَاءِ",
          "صَبَاحُ الْخَيْرِ"
        ],
        "optionsEn": [
          "Hello",
          "Goodbye",
          "Good morning"
        ],
        "correctIndex": 1,
        "explanationAr": "عِنْدَ الْمُغَادَرَةِ نَقُولُ Goodbye.",
        "explanationEn": "When we leave we say Goodbye.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-q2",
        "type": "mcq",
        "promptAr": "كَيْفَ نَسْأَلُ صَدِيقًا عَنْ اسْمِهِ؟",
        "promptEn": "How do we ask a friend's name?",
        "optionsAr": [
          "مَا اسْمُكَ؟",
          "صَبَاحُ الْخَيْرِ",
          "شُكْرًا لَكَ"
        ],
        "optionsEn": [
          "What's your name?",
          "Good morning",
          "Thank you"
        ],
        "correctIndex": 0,
        "explanationAr": "نَسْأَلُ: What's your name?",
        "explanationEn": "We ask: What's your name?",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-q3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: ____ Omar. (أَنَا عُمَرُ)",
        "promptEn": "Complete: ____ Omar.",
        "optionsAr": [
          "أَنَا",
          "مَرْحَبًا",
          "شُكْرًا"
        ],
        "optionsEn": [
          "I'm",
          "Hello",
          "Thank you"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ I'm Omar لِنُقَدِّمَ أَنْفُسَنَا.",
        "explanationEn": "We say I'm Omar to introduce ourselves.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-q4",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «مِنْ فَضْلِكَ» بِالْإِنْجِلِيزِيَّةِ هِيَ...",
        "promptEn": "Match: please in English is...",
        "optionsAr": [
          "إِلَى اللِّقَاءِ",
          "مَرْحَبًا",
          "مِنْ فَضْلِكَ"
        ],
        "optionsEn": [
          "Goodbye",
          "Hello",
          "Please"
        ],
        "correctIndex": 2,
        "explanationAr": "نَقُولُ Please عِنْدَمَا نَطْلُبُ شَيْئًا بِأَدَبٍ.",
        "explanationEn": "We say Please when we ask politely.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-q5",
        "type": "true-false",
        "promptAr": "نَقُولُ Thank you عِنْدَمَا يُسَاعِدُنَا أَحَدٌ.",
        "promptEn": "We say Thank you when someone helps us.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، Thank you كَلِمَةٌ لَطِيفَةٌ لِلشُّكْرِ.",
        "explanationEn": "Yes, Thank you is a kind word for thanks.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l1-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْكَلِمَاتِ: morning / Good",
        "promptEn": "Order the words: morning / Good",
        "optionsAr": [
          "صَبَاحُ الْخَيْرِ",
          "الْخَيْرِ صَبَاحُ"
        ],
        "optionsEn": [
          "Good morning",
          "Morning good"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ Good morning فِي الصَّبَاحِ.",
        "explanationEn": "We say Good morning in the morning.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-en-u1-l2",
    "grade": "g1",
    "term": 1,
    "subject": "english",
    "unitId": "eg-g1-t1-en-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: مَرْحَبًا بِالْإِنْجِلِيزِيَّةِ",
    "order": 2,
    "titleAr": "الْأَلْوَانُ مِنْ حَوْلِي",
    "titleEn": "Colours Around Me",
    "emoji": "🎨",
    "child": {
      "introAr": "الْعَالَمُ مَلِيءٌ بِالْأَلْوَانِ الْجَمِيلَةِ! الْيَوْمَ سَنَتَعَلَّمُ أَسْمَاءَ الْأَلْوَانِ بِالْإِنْجِلِيزِيَّةِ: الْأَحْمَرَ وَالْأَزْرَقَ وَالْأَصْفَرَ وَغَيْرَهَا، وَسَنَقُولُ لَوْنَنَا الْمُفَضَّلَ.",
      "introEn": "The world is full of beautiful colours! Today we learn colour names in English: red, blue, yellow and more, and we say our favourite colour.",
      "sections": [
        {
          "headingAr": "أَلْوَانٌ أَسَاسِيَّةٌ",
          "headingEn": "Basic colours",
          "bodyAr": "التُّفَّاحَةُ حَمْرَاءُ: red، وَالسَّمَاءُ زَرْقَاءُ: blue، وَالشَّمْسُ صَفْرَاءُ: yellow، وَالْعُشْبُ أَخْضَرُ: green. هَذِهِ أَلْوَانٌ نَرَاهَا كُلَّ يَوْمٍ.",
          "bodyEn": "An apple is red, the sky is blue, the sun is yellow, and grass is green. These are colours we see every day.",
          "exampleAr": "red 🍎 — blue 🌤️ — yellow ☀️ — green 🌿",
          "exampleEn": "red — blue — yellow — green"
        },
        {
          "headingAr": "أَلْوَانٌ أُخْرَى جَمِيلَةٌ",
          "headingEn": "More lovely colours",
          "bodyAr": "الْبُرْتُقَالُ بُرْتُقَالِيٌّ: orange، وَالْوَرْدَةُ وَرْدِيَّةٌ: pink، وَالْعِنَبُ بَنَفْسَجِيٌّ: purple، وَاللَّيْلُ أَسْوَدُ: black، وَالسَّحَابُ أَبْيَضُ: white.",
          "bodyEn": "An orange is orange, a rose is pink, grapes are purple, the night is black, and clouds are white.",
          "exampleAr": "orange 🍊 — pink 🌸 — purple 🍇 — black 🌑 — white ☁️",
          "exampleEn": "orange — pink — purple — black — white"
        },
        {
          "headingAr": "مَا لَوْنُكَ الْمُفَضَّلُ؟",
          "headingEn": "What's your favourite colour?",
          "bodyAr": "لِنَسْأَلَ عَنْ اللَّوْنِ الْمُفَضَّلِ نَقُولُ: What's your favourite colour? وَنُجِيبُ: My favourite colour is... ثُمَّ اسْمَ اللَّوْنِ. وَنَسْأَلُ عَنْ لَوْنِ شَيْءٍ بِقَوْلِنَا: What colour is it?",
          "bodyEn": "To ask about a favourite colour we say: What's your favourite colour? We answer: My favourite colour is... then the colour. To ask the colour of a thing we say: What colour is it?",
          "exampleAr": "What colour is it? — It's red. 🍎",
          "exampleEn": "What colour is it? — It's red."
        }
      ],
      "summaryAr": "تَعَلَّمْنَا أَسْمَاءَ الْأَلْوَانِ بِالْإِنْجِلِيزِيَّةِ: red وَblue وَyellow وَgreen وَorange وَpink وَpurple وَblack وَwhite، وَأَنْ نَسْأَلَ عَنْ اللَّوْنِ الْمُفَضَّلِ.",
      "summaryEn": "We learned colour names in English: red, blue, yellow, green, orange, pink, purple, black and white, and how to ask about a favourite colour."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يُسَمِّيَ التِّلْمِيذُ تِسْعَةَ أَلْوَانٍ بِالْإِنْجِلِيزِيَّةِ تَسْمِيَةً صَحِيحَةً.",
        "أَنْ يُجِيبَ التِّلْمِيذُ عَنْ سُؤَالِ What colour is it? بِاسْمِ اللَّوْنِ.",
        "أَنْ يَقُولَ التِّلْمِيذُ لَوْنَهُ الْمُفَضَّلَ بِجُمْلَةِ My favourite colour is..."
      ],
      "outcomesAr": [
        "يُحَدِّدُ التِّلْمِيذُ لَوْنَ شَيْءٍ مَأْلُوفٍ بِالْإِنْجِلِيزِيَّةِ.",
        "يُطَابِقُ التِّلْمِيذُ بَيْنَ بِطَاقَةِ اللَّوْنِ وَاسْمِهِ الْإِنْجِلِيزِيِّ."
      ],
      "skillsAr": [
        "الِاسْتِمَاعُ وَالتَّحَدُّثُ بِالْإِنْجِلِيزِيَّةِ",
        "الْمُلَاحَظَةُ وَالتَّصْنِيفُ بِحَسَبِ اللَّوْنِ",
        "النُّطْقُ الصَّحِيحُ"
      ],
      "prerequisitesAr": [
        "مَعْرِفَةُ أَسْمَاءِ الْأَلْوَانِ بِالْعَرَبِيَّةِ.",
        "تَمْيِيزُ الْأَلْوَانِ بَصَرِيًّا."
      ],
      "hookAr": "يُخْرِجُ الْمُعَلِّمُ قَوْسَ قُزَحٍ وَرَقِيًّا وَيَسْأَلُ: مَا هَذِهِ الْأَلْوَانُ؟ هَلْ تَعْرِفُونَ أَسْمَاءَهَا بِالْإِنْجِلِيزِيَّةِ؟",
      "teachingStepsAr": [
        "يَعْرِضُ الْمُعَلِّمُ بِطَاقَاتِ red وَblue وَyellow وَgreen مَعَ صُوَرِ تُفَّاحَةٍ وَسَمَاءٍ وَشَمْسٍ وَعُشْبٍ وَيُرَدِّدُهَا الْأَطْفَالُ.",
        "يُقَدِّمُ orange وَpink وَpurple وَblack وَwhite بِالطَّرِيقَةِ نَفْسِهَا.",
        "يَسْأَلُ الْمُعَلِّمُ عَنْ أَشْيَاءَ فِي الْفَصْلِ: What colour is it? وَيُجِيبُ الْأَطْفَالُ بِاسْمِ اللَّوْنِ.",
        "يَقُولُ كُلُّ طِفْلٍ لَوْنَهُ الْمُفَضَّلَ بِجُمْلَةِ My favourite colour is...",
        "لُعْبَةُ صَيْدِ اللَّوْنِ: يَقُولُ الْمُعَلِّمُ لَوْنًا بِالْإِنْجِلِيزِيَّةِ وَيَلْمِسُ الْأَطْفَالُ شَيْئًا بِهَذَا اللَّوْنِ فِي الْفَصْلِ."
      ],
      "solvedExamplesAr": [
        "The apple is red. (التُّفَّاحَةُ حَمْرَاءُ.)",
        "What colour is it? — It's blue.",
        "My favourite colour is green."
      ],
      "dailyLifeAr": [
        "يُسَمِّي الطِّفْلُ أَلْوَانَ مَلَابِسِهِ بِالْإِنْجِلِيزِيَّةِ.",
        "يُلَاحِظُ الطِّفْلُ أَلْوَانَ الْفَاكِهَةِ عِنْدَ الْبَائِعِ وَيُسَمِّيهَا.",
        "يَخْتَارُ الطِّفْلُ قَلَمَهُ الْمُفَضَّلَ وَيَقُولُ لَوْنَهُ."
      ],
      "oralQuestionsAr": [
        "مَا لَوْنُ الشَّمْسِ بِالْإِنْجِلِيزِيَّةِ؟",
        "كَيْفَ نَسْأَلُ عَنْ لَوْنِ شَيْءٍ؟",
        "مَا لَوْنُكَ الْمُفَضَّلُ؟"
      ],
      "classActivitiesAr": [
        "تَلْوِينُ قَوْسِ قُزَحٍ وَتَسْمِيَةُ كُلِّ لَوْنٍ.",
        "تَصْنِيفُ الْمُكَعَّبَاتِ بِحَسَبِ اللَّوْنِ وَعَدُّهَا.",
        "لُعْبَةُ الْبِطَاقَاتِ: مُطَابَقَةُ بِطَاقَةِ اللَّوْنِ مَعَ بِطَاقَةِ اسْمِهِ."
      ],
      "commonMistakesAr": [
        "الْخَلْطُ بَيْنَ red وَgreen عِنْدَ النُّطْقِ السَّرِيعِ.",
        "نُطْقُ yellow وَpurple بِصُعُوبَةٍ.",
        "الْإِجَابَةُ بِاسْمِ اللَّوْنِ بِالْعَرَبِيَّةِ بَدَلًا مِنَ الْإِنْجِلِيزِيَّةِ."
      ],
      "remediationAr": [
        "رَبْطُ كُلِّ لَوْنٍ بِشَيْءٍ مَأْلُوفٍ مِثْلَ التُّفَّاحَةِ الْحَمْرَاءِ.",
        "تَرْدِيدُ الْأَلْوَانِ الصَّعْبَةِ بِإِيقَاعٍ بَطِيءٍ ثُمَّ أَسْرَعَ.",
        "تَشْجِيعُ الْإِجَابَةِ بِالْإِنْجِلِيزِيَّةِ مَعَ قَبُولِ الْمُحَاوَلَةِ الْأُولَى."
      ],
      "summaryAr": "تَعَلَّمْنَا أَسْمَاءَ تِسْعَةِ أَلْوَانٍ بِالْإِنْجِلِيزِيَّةِ، وَسَأَلْنَا عَنْ لَوْنِ الْأَشْيَاءِ وَعَنِ اللَّوْنِ الْمُفَضَّلِ.",
      "homeworkAr": "ارْسُمْ شَيْئًا بِلَوْنِكَ الْمُفَضَّلِ وَقُلْ لِأُسْرَتِكَ: My favourite colour is... مَعَ اسْمِ اللَّوْنِ.",
      "extraExercisesAr": [
        "سَمِّ أَلْوَانَ: تُفَّاحَةٍ، سَمَاءٍ، شَمْسٍ بِالْإِنْجِلِيزِيَّةِ.",
        "مَا لَوْنُ الْعُشْبِ بِالْإِنْجِلِيزِيَّةِ؟",
        "قُلْ لَوْنَكَ الْمُفَضَّلَ بِجُمْلَةٍ كَامِلَةٍ."
      ],
      "modelAnswersAr": [
        "red, blue, yellow.",
        "green.",
        "My favourite colour is... (مَعَ اسْمِ اللَّوْنِ)."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-en-u1-l2-ex1",
        "type": "mcq",
        "promptAr": "مَا لَوْنُ التُّفَّاحَةِ بِالْإِنْجِلِيزِيَّةِ؟ 🍎",
        "promptEn": "What colour is the apple? 🍎",
        "optionsAr": [
          "أَحْمَرُ",
          "أَزْرَقُ",
          "أَخْضَرُ"
        ],
        "optionsEn": [
          "red",
          "blue",
          "green"
        ],
        "correctIndex": 0,
        "explanationAr": "التُّفَّاحَةُ حَمْرَاءُ: red.",
        "explanationEn": "The apple is red.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-ex2",
        "type": "mcq",
        "promptAr": "مَا لَوْنُ السَّمَاءِ بِالْإِنْجِلِيزِيَّةِ؟ 🌤️",
        "promptEn": "What colour is the sky? 🌤️",
        "optionsAr": [
          "أَصْفَرُ",
          "أَزْرَقُ",
          "وَرْدِيٌّ"
        ],
        "optionsEn": [
          "yellow",
          "blue",
          "pink"
        ],
        "correctIndex": 1,
        "explanationAr": "السَّمَاءُ زَرْقَاءُ: blue.",
        "explanationEn": "The sky is blue.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: The sun is ____. ☀️",
        "promptEn": "Complete: The sun is ____. ☀️",
        "optionsAr": [
          "أَصْفَرُ",
          "أَسْوَدُ",
          "بَنَفْسَجِيٌّ"
        ],
        "optionsEn": [
          "yellow",
          "black",
          "purple"
        ],
        "correctIndex": 0,
        "explanationAr": "الشَّمْسُ صَفْرَاءُ: yellow.",
        "explanationEn": "The sun is yellow.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-ex4",
        "type": "matching",
        "promptAr": "صِلْ: اللَّوْنُ الْأَخْضَرُ بِالْإِنْجِلِيزِيَّةِ هُوَ...",
        "promptEn": "Match: green in English is...",
        "optionsAr": [
          "أَحْمَرُ",
          "أَخْضَرُ",
          "أَبْيَضُ"
        ],
        "optionsEn": [
          "red",
          "green",
          "white"
        ],
        "correctIndex": 1,
        "explanationAr": "الْأَخْضَرُ بِالْإِنْجِلِيزِيَّةِ green.",
        "explanationEn": "Green is the English word for أخضر.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-ex5",
        "type": "true-false",
        "promptAr": "لَوْنُ الْبُرْتُقَالِ بِالْإِنْجِلِيزِيَّةِ هُوَ orange.",
        "promptEn": "An orange is orange in English.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، الْبُرْتُقَالُ بُرْتُقَالِيٌّ: orange.",
        "explanationEn": "Yes, an orange is orange.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْكَلِمَاتِ: red / is / It",
        "promptEn": "Order the words: red / is / It",
        "optionsAr": [
          "إِنَّهُ أَحْمَرُ",
          "أَحْمَرُ إِنَّهُ"
        ],
        "optionsEn": [
          "It is red",
          "Red is it"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ: It is red.",
        "explanationEn": "We say: It is red.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-en-u1-l2-q1",
        "type": "mcq",
        "promptAr": "مَا لَوْنُ الْعُشْبِ بِالْإِنْجِلِيزِيَّةِ؟ 🌿",
        "promptEn": "What colour is grass? 🌿",
        "optionsAr": [
          "وَرْدِيٌّ",
          "أَخْضَرُ",
          "أَزْرَقُ"
        ],
        "optionsEn": [
          "pink",
          "green",
          "blue"
        ],
        "correctIndex": 1,
        "explanationAr": "الْعُشْبُ أَخْضَرُ: green.",
        "explanationEn": "Grass is green.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-q2",
        "type": "mcq",
        "promptAr": "مَا لَوْنُ السَّحَابِ بِالْإِنْجِلِيزِيَّةِ؟ ☁️",
        "promptEn": "What colour are clouds? ☁️",
        "optionsAr": [
          "أَبْيَضُ",
          "أَسْوَدُ",
          "أَحْمَرُ"
        ],
        "optionsEn": [
          "white",
          "black",
          "red"
        ],
        "correctIndex": 0,
        "explanationAr": "السَّحَابُ أَبْيَضُ: white.",
        "explanationEn": "Clouds are white.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-q3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: The rose is ____. 🌸",
        "promptEn": "Complete: The rose is ____. 🌸",
        "optionsAr": [
          "أَزْرَقُ",
          "وَرْدِيٌّ",
          "أَخْضَرُ"
        ],
        "optionsEn": [
          "blue",
          "pink",
          "green"
        ],
        "correctIndex": 1,
        "explanationAr": "الْوَرْدَةُ وَرْدِيَّةٌ: pink.",
        "explanationEn": "The rose is pink.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-q4",
        "type": "matching",
        "promptAr": "صِلْ: اللَّوْنُ الْبَنَفْسَجِيُّ بِالْإِنْجِلِيزِيَّةِ هُوَ...",
        "promptEn": "Match: purple in English is...",
        "optionsAr": [
          "أَصْفَرُ",
          "أَسْوَدُ",
          "بَنَفْسَجِيٌّ"
        ],
        "optionsEn": [
          "yellow",
          "black",
          "purple"
        ],
        "correctIndex": 2,
        "explanationAr": "الْبَنَفْسَجِيُّ بِالْإِنْجِلِيزِيَّةِ purple.",
        "explanationEn": "Purple is the English word for بنفسجي.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-q5",
        "type": "true-false",
        "promptAr": "لَوْنُ اللَّيْلِ بِالْإِنْجِلِيزِيَّةِ هُوَ white.",
        "promptEn": "The night is white in English.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "اللَّيْلُ أَسْوَدُ: black، لَا أَبْيَضُ.",
        "explanationEn": "The night is black, not white.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l2-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْكَلِمَاتِ: colour / favourite / My / is / blue",
        "promptEn": "Order the words: colour / favourite / My / is / blue",
        "optionsAr": [
          "لَوْنِي الْمُفَضَّلُ هُوَ الْأَزْرَقُ",
          "الْأَزْرَقُ لَوْنِي هُوَ الْمُفَضَّلُ"
        ],
        "optionsEn": [
          "My favourite colour is blue",
          "Blue is my colour favourite"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ: My favourite colour is blue.",
        "explanationEn": "We say: My favourite colour is blue.",
        "difficulty": "hard"
      }
    ]
  },
  {
    "id": "eg-g1-t1-en-u1-l3",
    "grade": "g1",
    "term": 1,
    "subject": "english",
    "unitId": "eg-g1-t1-en-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: مَرْحَبًا بِالْإِنْجِلِيزِيَّةِ",
    "order": 3,
    "titleAr": "الْأَعْدَادُ مِنْ ١ إِلَى ١٠ بِالْإِنْجِلِيزِيَّةِ",
    "titleEn": "Numbers 1 to 10 in English",
    "emoji": "🔢",
    "child": {
      "introAr": "هَيَّا نَعُدَّ بِالْإِنْجِلِيزِيَّةِ! الْيَوْمَ سَنَتَعَلَّمُ أَسْمَاءَ الْأَعْدَادِ مِنْ وَاحِدٍ إِلَى عَشَرَةٍ بِالْإِنْجِلِيزِيَّةِ، وَسَنَسْأَلُ: How many? لِنَعْرِفَ عَدَدَ الْأَشْيَاءِ.",
      "introEn": "Let's count in English! Today we learn the number names from one to ten in English, and we ask: How many? to find how many things there are.",
      "sections": [
        {
          "headingAr": "أَعُدُّ مِنْ one إِلَى five",
          "headingEn": "I count from one to five",
          "bodyAr": "نَبْدَأُ: one وَاحِد، two اثْنَانِ، three ثَلَاثَة، four أَرْبَعَة، five خَمْسَة. نَعُدُّ عَلَى أَصَابِعِ يَدٍ وَاحِدَةٍ وَنَقُولُ اسْمَ كُلِّ عَدَدٍ بِالْإِنْجِلِيزِيَّةِ.",
          "bodyEn": "We start: one, two, three, four, five. We count on the fingers of one hand and say each number name in English.",
          "exampleAr": "one ١ — two ٢ — three ٣ — four ٤ — five ٥",
          "exampleEn": "one 1 — two 2 — three 3 — four 4 — five 5"
        },
        {
          "headingAr": "أُكْمِلُ مِنْ six إِلَى ten",
          "headingEn": "I continue from six to ten",
          "bodyAr": "ثُمَّ نُكْمِلُ: six سِتَّة، seven سَبْعَة، eight ثَمَانِيَة، nine تِسْعَة، ten عَشَرَة. الْآنَ نَعُدُّ عَلَى أَصَابِعِ يَدَيْنَا الِاثْنَتَيْنِ بِالْإِنْجِلِيزِيَّةِ!",
          "bodyEn": "Then we continue: six, seven, eight, nine, ten. Now we can count on both hands in English!",
          "exampleAr": "six ٦ — seven ٧ — eight ٨ — nine ٩ — ten ١٠",
          "exampleEn": "six 6 — seven 7 — eight 8 — nine 9 — ten 10"
        },
        {
          "headingAr": "كَمْ عَدَدُهَا؟ How many?",
          "headingEn": "How many?",
          "bodyAr": "لِنَسْأَلَ عَنْ عَدَدِ الْأَشْيَاءِ نَقُولُ: How many? ثُمَّ نَعُدُّ وَنُجِيبُ بِالْعَدَدِ بِالْإِنْجِلِيزِيَّةِ. مَثَلًا إِذَا كَانَتْ ثَلَاثَ تُفَّاحَاتٍ نَقُولُ: three.",
          "bodyEn": "To ask how many things there are we say: How many? Then we count and answer with the number in English. For three apples we say: three.",
          "exampleAr": "How many apples? 🍎🍎🍎 — Three!",
          "exampleEn": "How many apples? 🍎🍎🍎 — Three!"
        }
      ],
      "summaryAr": "تَعَلَّمْنَا أَسْمَاءَ الْأَعْدَادِ بِالْإِنْجِلِيزِيَّةِ مِنْ one إِلَى ten، وَأَنْ نَسْأَلَ How many? وَنُجِيبَ بِالْعَدَدِ.",
      "summaryEn": "We learned the English number names from one to ten, and how to ask How many? and answer with the number."
    },
    "teacherGuide": {
      "objectivesAr": [
        "أَنْ يَعُدَّ التِّلْمِيذُ مِنْ one إِلَى ten بِالْإِنْجِلِيزِيَّةِ عَدًّا صَحِيحًا.",
        "أَنْ يُطَابِقَ التِّلْمِيذُ بَيْنَ رَمْزِ الْعَدَدِ وَاسْمِهِ الْإِنْجِلِيزِيِّ حَتَّى ١٠.",
        "أَنْ يُجِيبَ التِّلْمِيذُ عَنْ سُؤَالِ How many? بِعَدِّ الْأَشْيَاءِ بِالْإِنْجِلِيزِيَّةِ."
      ],
      "outcomesAr": [
        "يَعُدُّ التِّلْمِيذُ مَجْمُوعَةً حَتَّى ١٠ أَشْيَاءَ بِالْإِنْجِلِيزِيَّةِ.",
        "يَذْكُرُ التِّلْمِيذُ الْعَدَدَ التَّالِيَ بِالْإِنْجِلِيزِيَّةِ."
      ],
      "skillsAr": [
        "الِاسْتِمَاعُ وَالتَّحَدُّثُ بِالْإِنْجِلِيزِيَّةِ",
        "الْعَدُّ وَرَبْطُ الْعَدَدِ بِالْكَمِّيَّةِ",
        "النُّطْقُ الصَّحِيحُ"
      ],
      "prerequisitesAr": [
        "الْعَدُّ حَتَّى ١٠ بِالْعَرَبِيَّةِ وَمَعْرِفَةُ رُمُوزِ الْأَعْدَادِ.",
        "مَعْرِفَةُ أَسْمَاءِ بَعْضِ الْأَشْيَاءِ الْمَأْلُوفَةِ."
      ],
      "hookAr": "يَرْفَعُ الْمُعَلِّمُ أَصَابِعَهُ وَاحِدًا بَعْدَ الْآخَرِ وَيَعُدُّ بِالْإِنْجِلِيزِيَّةِ، وَيَسْأَلُ الْأَطْفَالَ: هَلْ تَسْتَطِيعُونَ الْعَدَّ مَعِي؟",
      "teachingStepsAr": [
        "يَعُدُّ الْأَطْفَالُ مَعَ الْمُعَلِّمِ مِنْ one إِلَى five عَلَى أَصَابِعِ يَدٍ وَاحِدَةٍ.",
        "يُكْمِلُ الْعَدَّ مِنْ six إِلَى ten عَلَى أَصَابِعِ الْيَدَيْنِ.",
        "يُطَابِقُ الْأَطْفَالُ بَيْنَ بِطَاقَاتِ الرُّمُوزِ ١-١٠ وَبِطَاقَاتِ الْأَسْمَاءِ الْإِنْجِلِيزِيَّةِ.",
        "يَسْأَلُ الْمُعَلِّمُ عَنْ مَجْمُوعَاتِ أَشْيَاءَ: How many? وَيَعُدُّهَا الْأَطْفَالُ بِالْإِنْجِلِيزِيَّةِ.",
        "لُعْبَةُ الْعَدَدِ الْمَفْقُودِ: يَقُولُ الْمُعَلِّمُ سِلْسِلَةَ أَعْدَادٍ بِالْإِنْجِلِيزِيَّةِ وَيَتَخَطَّى عَدَدًا وَيُخَمِّنُهُ الْأَطْفَالُ."
      ],
      "solvedExamplesAr": [
        "one, two, three — عَدَدُ التُّفَّاحَاتِ three.",
        "How many stars? — Five.",
        "بَعْدَ seven يَأْتِي eight."
      ],
      "dailyLifeAr": [
        "يَعُدُّ الطِّفْلُ أَصَابِعَهُ بِالْإِنْجِلِيزِيَّةِ.",
        "يَعُدُّ الطِّفْلُ أَقْلَامَهُ بِالْإِنْجِلِيزِيَّةِ قَبْلَ الْمَدْرَسَةِ.",
        "يَعُدُّ الطِّفْلُ دَرَجَاتِ السُّلَّمِ بِالْإِنْجِلِيزِيَّةِ حَتَّى عَشَرَةٍ."
      ],
      "oralQuestionsAr": [
        "كَيْفَ نَقُولُ «خَمْسَة» بِالْإِنْجِلِيزِيَّةِ؟",
        "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ seven؟",
        "كَيْفَ نَسْأَلُ عَنْ عَدَدِ الْأَشْيَاءِ بِالْإِنْجِلِيزِيَّةِ؟"
      ],
      "classActivitiesAr": [
        "عَدُّ الْمُكَعَّبَاتِ بِالْإِنْجِلِيزِيَّةِ وَوَضْعُهَا فِي صَفٍّ.",
        "تَلْوِينُ عَدَدٍ مِنَ الصُّوَرِ يُسَاوِي الِاسْمَ الْإِنْجِلِيزِيَّ الْمَكْتُوبَ.",
        "غِنَاءُ أُغْنِيَةِ الْأَعْدَادِ مَعَ التَّصْفِيقِ."
      ],
      "commonMistakesAr": [
        "الْخَلْطُ بَيْنَ three وَtree عِنْدَ النُّطْقِ.",
        "نُطْقُ eight وَnine بِصُعُوبَةٍ.",
        "تَخَطِّي عَدَدٍ فِي السِّلْسِلَةِ الْإِنْجِلِيزِيَّةِ."
      ],
      "remediationAr": [
        "التَّدَرُّبُ عَلَى صَوْتِ th فِي three بِإِخْرَاجِ طَرَفِ اللِّسَانِ.",
        "تَرْدِيدُ الْأَعْدَادِ الصَّعْبَةِ بِإِيقَاعٍ بَطِيءٍ مَعَ الْإِشَارَةِ إِلَى الْأَصَابِعِ.",
        "الْعَدُّ مَعَ لَمْسِ كُلِّ شَيْءٍ مَرَّةً وَاحِدَةً."
      ],
      "summaryAr": "عَدَدْنَا بِالْإِنْجِلِيزِيَّةِ مِنْ one إِلَى ten، وَطَابَقْنَا بَيْنَ الْعَدَدِ وَاسْمِهِ، وَأَجَبْنَا عَنْ سُؤَالِ How many?",
      "homeworkAr": "عُدَّ عَشَرَةَ أَشْيَاءَ فِي مَنْزِلِكَ بِالْإِنْجِلِيزِيَّةِ أَمَامَ أُسْرَتِكَ.",
      "extraExercisesAr": [
        "قُلِ الْأَعْدَادَ مِنْ one إِلَى five.",
        "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ nine؟",
        "How many? ⭐⭐⭐⭐⭐⭐"
      ],
      "modelAnswersAr": [
        "one, two, three, four, five.",
        "ten.",
        "six."
      ]
    },
    "exercises": [
      {
        "id": "eg-g1-t1-en-u1-l3-ex1",
        "type": "mcq",
        "promptAr": "كَيْفَ نَقُولُ «وَاحِد» بِالْإِنْجِلِيزِيَّةِ؟",
        "promptEn": "How do we say one in English?",
        "optionsAr": [
          "وَاحِد",
          "اثْنَانِ",
          "ثَلَاثَة"
        ],
        "optionsEn": [
          "one",
          "two",
          "three"
        ],
        "correctIndex": 0,
        "explanationAr": "وَاحِد بِالْإِنْجِلِيزِيَّةِ one.",
        "explanationEn": "One is the English word for واحد.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-ex2",
        "type": "mcq",
        "promptAr": "How many apples? 🍎🍎🍎🍎",
        "promptEn": "How many apples? 🍎🍎🍎🍎",
        "optionsAr": [
          "ثَلَاثَة",
          "أَرْبَعَة",
          "خَمْسَة"
        ],
        "optionsEn": [
          "three",
          "four",
          "five"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ أَرْبَعَ تُفَّاحَاتٍ: four.",
        "explanationEn": "We count four apples: four.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-ex3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: one, two, ____, four, five",
        "promptEn": "Complete: one, two, ____, four, five",
        "optionsAr": [
          "ثَلَاثَة",
          "سِتَّة",
          "عَشَرَة"
        ],
        "optionsEn": [
          "three",
          "six",
          "ten"
        ],
        "correctIndex": 0,
        "explanationAr": "بَعْدَ two يَأْتِي three.",
        "explanationEn": "After two comes three.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-ex4",
        "type": "matching",
        "promptAr": "صِلْ: الْعَدَدُ ٥ بِالْإِنْجِلِيزِيَّةِ هُوَ...",
        "promptEn": "Match: the number 5 in English is...",
        "optionsAr": [
          "أَرْبَعَة",
          "خَمْسَة",
          "سِتَّة"
        ],
        "optionsEn": [
          "four",
          "five",
          "six"
        ],
        "correctIndex": 1,
        "explanationAr": "خَمْسَة بِالْإِنْجِلِيزِيَّةِ five.",
        "explanationEn": "Five is the English word for خمسة.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-ex5",
        "type": "true-false",
        "promptAr": "الْعَدَدُ الَّذِي يَأْتِي بَعْدَ nine هُوَ ten.",
        "promptEn": "The number after nine is ten.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، بَعْدَ nine يَأْتِي ten.",
        "explanationEn": "Yes, after nine comes ten.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-ex6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ: three, one, two",
        "promptEn": "Order the numbers: three, one, two",
        "optionsAr": [
          "وَاحِد، اثْنَانِ، ثَلَاثَة",
          "ثَلَاثَة، اثْنَانِ، وَاحِد"
        ],
        "optionsEn": [
          "one, two, three",
          "three, two, one"
        ],
        "correctIndex": 0,
        "explanationAr": "التَّرْتِيبُ: one ثُمَّ two ثُمَّ three.",
        "explanationEn": "The order is one, then two, then three.",
        "difficulty": "medium"
      }
    ],
    "quiz": [
      {
        "id": "eg-g1-t1-en-u1-l3-q1",
        "type": "mcq",
        "promptAr": "كَيْفَ نَقُولُ «عَشَرَة» بِالْإِنْجِلِيزِيَّةِ؟",
        "promptEn": "How do we say ten in English?",
        "optionsAr": [
          "تِسْعَة",
          "عَشَرَة",
          "سَبْعَة"
        ],
        "optionsEn": [
          "nine",
          "ten",
          "seven"
        ],
        "correctIndex": 1,
        "explanationAr": "عَشَرَة بِالْإِنْجِلِيزِيَّةِ ten.",
        "explanationEn": "Ten is the English word for عشرة.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-q2",
        "type": "mcq",
        "promptAr": "How many stars? ⭐⭐⭐⭐⭐⭐⭐",
        "promptEn": "How many stars? ⭐⭐⭐⭐⭐⭐⭐",
        "optionsAr": [
          "سِتَّة",
          "سَبْعَة",
          "ثَمَانِيَة"
        ],
        "optionsEn": [
          "six",
          "seven",
          "eight"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ سَبْعَةَ نُجُومٍ: seven.",
        "explanationEn": "We count seven stars: seven.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-q3",
        "type": "fill",
        "promptAr": "أَكْمِلْ: six, seven, ____, nine, ten",
        "promptEn": "Complete: six, seven, ____, nine, ten",
        "optionsAr": [
          "ثَمَانِيَة",
          "خَمْسَة",
          "وَاحِد"
        ],
        "optionsEn": [
          "eight",
          "five",
          "one"
        ],
        "correctIndex": 0,
        "explanationAr": "بَعْدَ seven يَأْتِي eight.",
        "explanationEn": "After seven comes eight.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-q4",
        "type": "matching",
        "promptAr": "صِلْ: الْعَدَدُ ٩ بِالْإِنْجِلِيزِيَّةِ هُوَ...",
        "promptEn": "Match: the number 9 in English is...",
        "optionsAr": [
          "ثَمَانِيَة",
          "عَشَرَة",
          "تِسْعَة"
        ],
        "optionsEn": [
          "eight",
          "ten",
          "nine"
        ],
        "correctIndex": 2,
        "explanationAr": "تِسْعَة بِالْإِنْجِلِيزِيَّةِ nine.",
        "explanationEn": "Nine is the English word for تسعة.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-q5",
        "type": "true-false",
        "promptAr": "الْعَدَدُ الَّذِي يَأْتِي بَعْدَ five هُوَ seven.",
        "promptEn": "The number after five is seven.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ five يَأْتِي six لَا seven.",
        "explanationEn": "After five comes six, not seven.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-l3-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ: eight, six, seven",
        "promptEn": "Order the numbers: eight, six, seven",
        "optionsAr": [
          "سِتَّة، سَبْعَة، ثَمَانِيَة",
          "ثَمَانِيَة، سَبْعَة، سِتَّة"
        ],
        "optionsEn": [
          "six, seven, eight",
          "eight, seven, six"
        ],
        "correctIndex": 0,
        "explanationAr": "التَّرْتِيبُ: six ثُمَّ seven ثُمَّ eight.",
        "explanationEn": "The order is six, then seven, then eight.",
        "difficulty": "medium"
      }
    ]
  }
];

export const CUMULATIVE_QUIZZES: CurriculumQuiz[] = [
  {
    "id": "eg-g1-t1-ar-u1-cumulative-after-l3",
    "grade": "g1",
    "term": 1,
    "subject": "arabic",
    "unitId": "eg-g1-t1-ar-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: حُرُوفِي وَكَلِمَاتِي الْأُولَى",
    "afterLessonId": "eg-g1-t1-ar-u1-l3",
    "afterLessonIds": [
      "eg-g1-t1-ar-u1-l3"
    ],
    "lessonIds": [
      "eg-g1-t1-ar-u1-l1",
      "eg-g1-t1-ar-u1-l2",
      "eg-g1-t1-ar-u1-l3"
    ],
    "titleAr": "اِخْتِبَارٌ تَرَاكُمِيٌّ بَعْدَ الدَّرْسِ الثَّالِثِ",
    "titleEn": "Cumulative Quiz after Lesson 3",
    "questions": [
      {
        "id": "eg-g1-t1-ar-u1-cum-q1",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِصَوْتٍ مُخْتَلِفٍ عَنِ الْكَلِمَتَيْنِ الْأُخْرَيَيْنِ؟",
        "promptEn": "Which word starts with a different sound from the other two?",
        "optionsAr": [
          "مَامَا",
          "مَوْز",
          "بَاب"
        ],
        "optionsEn": [
          "mama",
          "mawz (banana)",
          "baab (door)"
        ],
        "correctIndex": 2,
        "explanationAr": "مَامَا وَمَوْز تَبْدَآنِ بِالْمِيمِ، أَمَّا بَاب فَتَبْدَأُ بِالْبَاءِ.",
        "explanationEn": "Mama and mawz start with meem; baab starts with baa.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q2",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: __َحْلَة",
        "promptEn": "Complete the word: __ahla (bee)",
        "optionsAr": [
          "بَ",
          "نَ",
          "تَ"
        ],
        "optionsEn": [
          "ba",
          "na",
          "ta"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ نَحْلَة وَتَبْدَأُ بِالنُّونِ.",
        "explanationEn": "The word is nahla and starts with noon.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q3",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «ثُوم» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word thoom (garlic) starts with...",
        "optionsAr": [
          "ت",
          "م",
          "ث"
        ],
        "optionsEn": [
          "taa",
          "meem",
          "thaa"
        ],
        "correctIndex": 2,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي ثُوم هُوَ الثَّاءُ.",
        "explanationEn": "The first sound in thoom is thaa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q4",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «تِين» تَبْدَأُ بِحَرْفِ التَّاءِ.",
        "promptEn": "The word teen (figs) starts with taa.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، تِين تَبْدَأُ بِالتَّاءِ.",
        "explanationEn": "Yes, teen starts with taa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q5",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «نَجْم»:",
        "promptEn": "Order the syllables to make the word najm (star):",
        "optionsAr": [
          "جْم - نَ",
          "نَ - جْم",
          "مَ - جْم"
        ],
        "optionsEn": [
          "jm - na",
          "na - jm",
          "ma - jm"
        ],
        "correctIndex": 1,
        "explanationAr": "نَ + جْم = نَجْم.",
        "explanationEn": "Na + jm = najm.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q6",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِحَرْفِ الْبَاءِ؟",
        "promptEn": "Which word starts with baa?",
        "optionsAr": [
          "أَسَد",
          "بَطَّة",
          "نَجْم"
        ],
        "optionsEn": [
          "asad (lion)",
          "batta (duck)",
          "najm (star)"
        ],
        "correctIndex": 1,
        "explanationAr": "بَطَّة تَبْدَأُ بِالْبَاءِ.",
        "explanationEn": "Batta starts with baa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q7",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: بَا__",
        "promptEn": "Complete the word: baa__ (door)",
        "optionsAr": [
          "ن",
          "ب",
          "م"
        ],
        "optionsEn": [
          "noon",
          "baa",
          "meem"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ بَاب وَتَنْتَهِي بِالْبَاءِ.",
        "explanationEn": "The word is baab and ends with baa.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q8",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِحَرْفِ الْأَلِفِ؟",
        "promptEn": "Which word starts with alif?",
        "optionsAr": [
          "تَمْر",
          "أَرْنَب",
          "مَوْز"
        ],
        "optionsEn": [
          "tamr (dates)",
          "arnab (rabbit)",
          "mawz (banana)"
        ],
        "correctIndex": 1,
        "explanationAr": "أَرْنَب تَبْدَأُ بِالْأَلِفِ.",
        "explanationEn": "Arnab starts with alif.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q9",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «مَامَا» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word mama starts with...",
        "optionsAr": [
          "ب",
          "م",
          "ن"
        ],
        "optionsEn": [
          "baa",
          "meem",
          "noon"
        ],
        "correctIndex": 1,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي مَامَا هُوَ الْمِيمُ.",
        "explanationEn": "The first sound in mama is meem.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q10",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «مَوْز» تَبْدَأُ بِحَرْفِ النُّونِ.",
        "promptEn": "The word mawz starts with noon.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "مَوْز تَبْدَأُ بِالْمِيمِ لَا بِالنُّونِ.",
        "explanationEn": "Mawz starts with meem, not noon.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q11",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «تَاج»:",
        "promptEn": "Order the syllables to make the word taaj (crown):",
        "optionsAr": [
          "ج - تَا",
          "تَا - ج",
          "ثَا - ج"
        ],
        "optionsEn": [
          "j - taa",
          "taa - j",
          "thaa - j"
        ],
        "correctIndex": 1,
        "explanationAr": "تَا + ج = تَاج.",
        "explanationEn": "Taa + j = taaj.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-cum-q12",
        "type": "mcq",
        "promptAr": "كَمْ نُقْطَةً فَوْقَ حَرْفِ الثَّاءِ «ث»؟",
        "promptEn": "How many dots are above thaa (ث)?",
        "optionsAr": [
          "نُقْطَتَانِ",
          "ثَلَاثُ نُقَطٍ",
          "نُقْطَةٌ وَاحِدَةٌ"
        ],
        "optionsEn": [
          "two dots",
          "three dots",
          "one dot"
        ],
        "correctIndex": 1,
        "explanationAr": "الثَّاءُ لَهَا ثَلَاثُ نُقَطٍ فَوْقَهَا.",
        "explanationEn": "Thaa has three dots above it.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-ma-u1-cumulative-after-l3",
    "grade": "g1",
    "term": 1,
    "subject": "math",
    "unitId": "eg-g1-t1-ma-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: الْأَعْدَادُ حَتَّى ١٠",
    "afterLessonId": "eg-g1-t1-ma-u1-l3",
    "afterLessonIds": [
      "eg-g1-t1-ma-u1-l3"
    ],
    "lessonIds": [
      "eg-g1-t1-ma-u1-l1",
      "eg-g1-t1-ma-u1-l2",
      "eg-g1-t1-ma-u1-l3"
    ],
    "titleAr": "اِخْتِبَارٌ تَرَاكُمِيٌّ بَعْدَ الدَّرْسِ الثَّالِثِ",
    "titleEn": "Cumulative Quiz after Lesson 3",
    "questions": [
      {
        "id": "eg-g1-t1-ma-u1-cum-q1",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ الْبَالُونَاتِ؟ 🎈🎈🎈🎈🎈🎈🎈",
        "promptEn": "How many balloons are there? 🎈🎈🎈🎈🎈🎈🎈",
        "optionsAr": [
          "٦",
          "٧",
          "٨"
        ],
        "optionsEn": [
          "6",
          "7",
          "8"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ حَتَّى ٧ فَعَدَدُهَا ٧ بَالُونَاتٍ.",
        "explanationEn": "We count up to 7, so there are 7 balloons.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q2",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ٩؟",
        "promptEn": "What number comes after 9?",
        "optionsAr": [
          "٨",
          "١٠",
          "٧"
        ],
        "optionsEn": [
          "8",
          "10",
          "7"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ ٩ يَأْتِي ١٠.",
        "explanationEn": "After 9 comes 10.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q3",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ السَّابِقُ لِلْعَدَدِ ٦؟",
        "promptEn": "What number comes before 6?",
        "optionsAr": [
          "٧",
          "٤",
          "٥"
        ],
        "optionsEn": [
          "7",
          "4",
          "5"
        ],
        "correctIndex": 2,
        "explanationAr": "قَبْلَ ٦ يَأْتِي ٥.",
        "explanationEn": "Before 6 comes 5.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q4",
        "type": "fill",
        "promptAr": "أَكْمِلِ التَّرْتِيبَ: ٣ ، ٤ ، __ ، ٦",
        "promptEn": "Complete the order: 3, 4, __, 6",
        "optionsAr": [
          "٧",
          "٥",
          "٢"
        ],
        "optionsEn": [
          "7",
          "5",
          "2"
        ],
        "correctIndex": 1,
        "explanationAr": "بَيْنَ ٤ وَ٦ يَأْتِي ٥.",
        "explanationEn": "Between 4 and 6 comes 5.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q5",
        "type": "fill",
        "promptAr": "أَكْمِلْ بِالْعَلَامَةِ الصَّحِيحَةِ: ٨ __ ٨",
        "promptEn": "Complete with the correct sign: 8 __ 8",
        "optionsAr": [
          ">",
          "<",
          "="
        ],
        "optionsEn": [
          ">",
          "<",
          "="
        ],
        "correctIndex": 2,
        "explanationAr": "٨ تُسَاوِي ٨ فَنَسْتَخْدِمُ عَلَامَةَ =.",
        "explanationEn": "8 equals 8, so we use =.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q6",
        "type": "mcq",
        "promptAr": "أَيُّ عَدَدٍ هُوَ الْأَكْبَرُ؟",
        "promptEn": "Which number is the largest?",
        "optionsAr": [
          "٤",
          "٩",
          "٦"
        ],
        "optionsEn": [
          "4",
          "9",
          "6"
        ],
        "correctIndex": 1,
        "explanationAr": "الْعَدَدُ ٩ أَكْبَرُ مِنْ ٤ وَ٦.",
        "explanationEn": "9 is greater than 4 and 6.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q7",
        "type": "mcq",
        "promptAr": "أَيُّ عَدَدٍ هُوَ الْأَصْغَرُ؟",
        "promptEn": "Which number is the smallest?",
        "optionsAr": [
          "١٠",
          "٧",
          "٨"
        ],
        "optionsEn": [
          "10",
          "7",
          "8"
        ],
        "correctIndex": 1,
        "explanationAr": "الْعَدَدُ ٧ أَصْغَرُ مِنْ ٨ وَ١٠.",
        "explanationEn": "7 is smaller than 8 and 10.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q8",
        "type": "true-false",
        "promptAr": "الصِّفْرُ يَعْنِي أَنَّهُ لَا يُوجَدُ أَيُّ شَيْءٍ.",
        "promptEn": "Zero means there is nothing at all.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، الصِّفْرُ يَعْنِي لَا شَيْءَ.",
        "explanationEn": "Yes, zero means nothing.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q9",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَكْبَرِ إِلَى الْأَصْغَرِ: ٣ ، ٩ ، ٥",
        "promptEn": "Order from largest to smallest: 3, 9, 5",
        "optionsAr": [
          "٣ ، ٥ ، ٩",
          "٩ ، ٥ ، ٣",
          "٥ ، ٩ ، ٣"
        ],
        "optionsEn": [
          "3, 5, 9",
          "9, 5, 3",
          "5, 9, 3"
        ],
        "correctIndex": 1,
        "explanationAr": "التَّرْتِيبُ مِنَ الْأَكْبَرِ: ٩ ثُمَّ ٥ ثُمَّ ٣.",
        "explanationEn": "From largest: 9, then 5, then 3.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q10",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «ثَمَانِيَة» رَمْزُهَا هُوَ...",
        "promptEn": "Match: the word eight has the symbol...",
        "optionsAr": [
          "٧",
          "٨",
          "٩"
        ],
        "optionsEn": [
          "7",
          "8",
          "9"
        ],
        "correctIndex": 1,
        "explanationAr": "ثَمَانِيَة تُكْتَبُ بِالرَّمْزِ ٨.",
        "explanationEn": "Eight is written with the symbol 8.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q11",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ النِّقَاطِ؟ ●●●●●●●●●●",
        "promptEn": "How many dots are there? ●●●●●●●●●●",
        "optionsAr": [
          "٩",
          "٨",
          "١٠"
        ],
        "optionsEn": [
          "9",
          "8",
          "10"
        ],
        "correctIndex": 2,
        "explanationAr": "نَعُدُّ النِّقَاطَ حَتَّى ١٠.",
        "explanationEn": "We count the dots up to 10.",
        "difficulty": "hard"
      },
      {
        "id": "eg-g1-t1-ma-u1-cum-q12",
        "type": "fill",
        "promptAr": "أَكْمِلِ التَّرْتِيبَ: __ ، ٧ ، ٨",
        "promptEn": "Complete the order: __, 7, 8",
        "optionsAr": [
          "٥",
          "٦",
          "٩"
        ],
        "optionsEn": [
          "5",
          "6",
          "9"
        ],
        "correctIndex": 1,
        "explanationAr": "قَبْلَ ٧ يَأْتِي ٦.",
        "explanationEn": "Before 7 comes 6.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "eg-g1-t1-en-u1-cumulative-after-l3",
    "grade": "g1",
    "term": 1,
    "subject": "english",
    "unitId": "eg-g1-t1-en-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: مَرْحَبًا بِالْإِنْجِلِيزِيَّةِ",
    "afterLessonId": "eg-g1-t1-en-u1-l3",
    "afterLessonIds": [
      "eg-g1-t1-en-u1-l3"
    ],
    "lessonIds": [
      "eg-g1-t1-en-u1-l1",
      "eg-g1-t1-en-u1-l2",
      "eg-g1-t1-en-u1-l3"
    ],
    "titleAr": "اِخْتِبَارٌ تَرَاكُمِيٌّ بَعْدَ الدَّرْسِ الثَّالِثِ",
    "titleEn": "Cumulative Quiz after Lesson 3",
    "questions": [
      {
        "id": "eg-g1-t1-en-u1-cum-q1",
        "type": "mcq",
        "promptAr": "مَاذَا نَقُولُ لِأَصْدِقَائِنَا فِي الصَّبَاحِ؟",
        "promptEn": "What do we say to our friends in the morning?",
        "optionsAr": [
          "إِلَى اللِّقَاءِ",
          "صَبَاحُ الْخَيْرِ",
          "شُكْرًا لَكَ"
        ],
        "optionsEn": [
          "Goodbye",
          "Good morning",
          "Thank you"
        ],
        "correctIndex": 1,
        "explanationAr": "فِي الصَّبَاحِ نَقُولُ Good morning.",
        "explanationEn": "In the morning we say Good morning.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q2",
        "type": "fill",
        "promptAr": "أَكْمِلْ: I'm ____. (أَنَا سَارَةُ)",
        "promptEn": "Complete: I'm ____.",
        "optionsAr": [
          "سَارَةُ",
          "مَرْحَبًا",
          "مِنْ فَضْلِكَ"
        ],
        "optionsEn": [
          "Sara",
          "Hello",
          "Please"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ I'm Sara لِنُقَدِّمَ أَنْفُسَنَا.",
        "explanationEn": "We say I'm Sara to introduce ourselves.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q3",
        "type": "matching",
        "promptAr": "صِلْ: اللَّوْنُ الْأَزْرَقُ بِالْإِنْجِلِيزِيَّةِ هُوَ...",
        "promptEn": "Match: blue in English is...",
        "optionsAr": [
          "أَحْمَرُ",
          "أَزْرَقُ",
          "أَخْضَرُ"
        ],
        "optionsEn": [
          "red",
          "blue",
          "green"
        ],
        "correctIndex": 1,
        "explanationAr": "الْأَزْرَقُ بِالْإِنْجِلِيزِيَّةِ blue.",
        "explanationEn": "Blue is the English word for أزرق.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q4",
        "type": "mcq",
        "promptAr": "How many balloons? 🎈🎈🎈🎈🎈🎈",
        "promptEn": "How many balloons? 🎈🎈🎈🎈🎈🎈",
        "optionsAr": [
          "خَمْسَة",
          "سِتَّة",
          "سَبْعَة"
        ],
        "optionsEn": [
          "five",
          "six",
          "seven"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ سِتَّةَ بَالُونَاتٍ: six.",
        "explanationEn": "We count six balloons: six.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q5",
        "type": "true-false",
        "promptAr": "كَلِمَةُ Thank you تَعْنِي «شُكْرًا لَكَ».",
        "promptEn": "Thank you means شكرًا لك.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، Thank you تَعْنِي شُكْرًا لَكَ.",
        "explanationEn": "Yes, Thank you means شكرًا لك.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْكَلِمَاتِ: pink / is / colour / favourite / My",
        "promptEn": "Order the words: pink / is / colour / favourite / My",
        "optionsAr": [
          "لَوْنِي الْمُفَضَّلُ هُوَ الْوَرْدِيُّ",
          "الْوَرْدِيُّ هُوَ لَوْنِي الْمُفَضَّلُ"
        ],
        "optionsEn": [
          "My favourite colour is pink",
          "Pink is my favourite colour"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ: My favourite colour is pink.",
        "explanationEn": "We say: My favourite colour is pink.",
        "difficulty": "hard"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q7",
        "type": "mcq",
        "promptAr": "مَا لَوْنُ الْعُشْبِ بِالْإِنْجِلِيزِيَّةِ؟ 🌿",
        "promptEn": "What colour is grass? 🌿",
        "optionsAr": [
          "أَحْمَرُ",
          "أَخْضَرُ",
          "أَصْفَرُ"
        ],
        "optionsEn": [
          "red",
          "green",
          "yellow"
        ],
        "correctIndex": 1,
        "explanationAr": "الْعُشْبُ أَخْضَرُ: green.",
        "explanationEn": "Grass is green.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q8",
        "type": "fill",
        "promptAr": "أَكْمِلْ: one, two, ____, four",
        "promptEn": "Complete: one, two, ____, four",
        "optionsAr": [
          "اثْنَانِ",
          "ثَلَاثَة",
          "خَمْسَة"
        ],
        "optionsEn": [
          "two",
          "three",
          "five"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ two يَأْتِي three.",
        "explanationEn": "After two comes three.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q9",
        "type": "matching",
        "promptAr": "صِلْ: الْعَدَدُ ١٠ بِالْإِنْجِلِيزِيَّةِ هُوَ...",
        "promptEn": "Match: the number 10 in English is...",
        "optionsAr": [
          "تِسْعَة",
          "عَشَرَة",
          "ثَمَانِيَة"
        ],
        "optionsEn": [
          "nine",
          "ten",
          "eight"
        ],
        "correctIndex": 1,
        "explanationAr": "عَشَرَة بِالْإِنْجِلِيزِيَّةِ ten.",
        "explanationEn": "Ten is the English word for عشرة.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q10",
        "type": "mcq",
        "promptAr": "مَاذَا تَعْنِي جُمْلَةُ What's your name?",
        "promptEn": "What does What's your name? mean?",
        "optionsAr": [
          "مَا اسْمُكَ؟",
          "مَا لَوْنُكَ الْمُفَضَّلُ؟",
          "صَبَاحُ الْخَيْرِ"
        ],
        "optionsEn": [
          "What's your name?",
          "What's your favourite colour?",
          "Good morning"
        ],
        "correctIndex": 0,
        "explanationAr": "What's your name? تَعْنِي: مَا اسْمُكَ؟",
        "explanationEn": "What's your name? asks about the name.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q11",
        "type": "true-false",
        "promptAr": "لَوْنُ اللَّيْلِ بِالْإِنْجِلِيزِيَّةِ هُوَ white.",
        "promptEn": "The night is white in English.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "اللَّيْلُ أَسْوَدُ: black.",
        "explanationEn": "The night is black.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-cum-q12",
        "type": "order",
        "promptAr": "رَتِّبِ الْكَلِمَاتِ: name / your / What's",
        "promptEn": "Order the words: name / your / What's",
        "optionsAr": [
          "مَا اسْمُكَ؟",
          "اسْمُكَ مَا؟"
        ],
        "optionsEn": [
          "What's your name?",
          "Name your what's?"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ: What's your name?",
        "explanationEn": "We say: What's your name?",
        "difficulty": "medium"
      }
    ]
  }
];

export const UNIT_QUIZZES: CurriculumQuiz[] = [
  {
    "id": "eg-g1-t1-ar-u1-unit-quiz",
    "grade": "g1",
    "term": 1,
    "subject": "arabic",
    "unitId": "eg-g1-t1-ar-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: حُرُوفِي وَكَلِمَاتِي الْأُولَى",
    "lessonIds": [
      "eg-g1-t1-ar-u1-l1",
      "eg-g1-t1-ar-u1-l2",
      "eg-g1-t1-ar-u1-l3"
    ],
    "titleAr": "اِخْتِبَارُ الْوَحْدَةِ الْأُولَى",
    "titleEn": "Unit 1 Quiz",
    "questions": [
      {
        "id": "eg-g1-t1-ar-u1-unit-q1",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِحَرْفِ النُّونِ؟",
        "promptEn": "Which word starts with noon?",
        "optionsAr": [
          "بَاب",
          "نَهْر",
          "تُفَّاح"
        ],
        "optionsEn": [
          "baab (door)",
          "nahr (river)",
          "tuffaah (apple)"
        ],
        "correctIndex": 1,
        "explanationAr": "نَهْر تَبْدَأُ بِالنُّونِ.",
        "explanationEn": "Nahr starts with noon.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q2",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: أَ__َد",
        "promptEn": "Complete the word: a__ad (lion)",
        "optionsAr": [
          "س",
          "ن",
          "ب"
        ],
        "optionsEn": [
          "seen",
          "noon",
          "baa"
        ],
        "correctIndex": 0,
        "explanationAr": "الْكَلِمَةُ هِيَ أَسَد.",
        "explanationEn": "The word is asad.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q3",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «بَطَّة» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word batta (duck) starts with...",
        "optionsAr": [
          "م",
          "ن",
          "ب"
        ],
        "optionsEn": [
          "meem",
          "noon",
          "baa"
        ],
        "correctIndex": 2,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي بَطَّة هُوَ الْبَاءُ.",
        "explanationEn": "The first sound in batta is baa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q4",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «أُذُن» تَبْدَأُ بِحَرْفِ الْأَلِفِ.",
        "promptEn": "The word udhun (ear) starts with alif.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، أُذُن تَبْدَأُ بِالْأَلِفِ.",
        "explanationEn": "Yes, udhun starts with alif.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q5",
        "type": "order",
        "promptAr": "رَتِّبِ الْمَقْطَعَيْنِ لِتَكْوِينِ كَلِمَةِ «أَنَا»:",
        "promptEn": "Order the syllables to make the word ana (I):",
        "optionsAr": [
          "نَا - أَ",
          "أَ - نَا",
          "مَا - نَا"
        ],
        "optionsEn": [
          "naa - a",
          "a - naa",
          "maa - naa"
        ],
        "correctIndex": 1,
        "explanationAr": "أَ + نَا = أَنَا.",
        "explanationEn": "A + naa = ana.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q6",
        "type": "mcq",
        "promptAr": "أَيُّ كَلِمَةٍ تَبْدَأُ بِحَرْفِ التَّاءِ؟",
        "promptEn": "Which word starts with taa?",
        "optionsAr": [
          "ثَوْب",
          "تَمْر",
          "مَوْز"
        ],
        "optionsEn": [
          "thawb (clothes)",
          "tamr (dates)",
          "mawz (banana)"
        ],
        "correctIndex": 1,
        "explanationAr": "تَمْر تَبْدَأُ بِالتَّاءِ.",
        "explanationEn": "Tamr starts with taa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q7",
        "type": "fill",
        "promptAr": "أَكْمِلِ الْكَلِمَةَ: __ُوم",
        "promptEn": "Complete the word: __oom (garlic)",
        "optionsAr": [
          "ت",
          "ث",
          "م"
        ],
        "optionsEn": [
          "taa",
          "thaa",
          "meem"
        ],
        "correctIndex": 1,
        "explanationAr": "الْكَلِمَةُ هِيَ ثُوم وَتَبْدَأُ بِالثَّاءِ.",
        "explanationEn": "The word is thoom and starts with thaa.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q8",
        "type": "mcq",
        "promptAr": "كَمْ نُقْطَةً فَوْقَ حَرْفِ التَّاءِ «ت»؟",
        "promptEn": "How many dots are above taa (ت)?",
        "optionsAr": [
          "نُقْطَةٌ وَاحِدَةٌ",
          "نُقْطَتَانِ",
          "ثَلَاثُ نُقَطٍ"
        ],
        "optionsEn": [
          "one dot",
          "two dots",
          "three dots"
        ],
        "correctIndex": 1,
        "explanationAr": "التَّاءُ لَهَا نُقْطَتَانِ فَوْقَهَا.",
        "explanationEn": "Taa has two dots above it.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q9",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «نَجْم» تَبْدَأُ بِحَرْفِ...",
        "promptEn": "Match: the word najm (star) starts with...",
        "optionsAr": [
          "أ",
          "ن",
          "ب"
        ],
        "optionsEn": [
          "alif",
          "noon",
          "baa"
        ],
        "correctIndex": 1,
        "explanationAr": "أَوَّلُ صَوْتٍ فِي نَجْم هُوَ النُّونُ.",
        "explanationEn": "The first sound in najm is noon.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ar-u1-unit-q10",
        "type": "true-false",
        "promptAr": "كَلِمَةُ «بَاب» تَبْدَأُ بِحَرْفِ الْمِيمِ.",
        "promptEn": "The word baab starts with meem.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "بَاب تَبْدَأُ بِالْبَاءِ لَا بِالْمِيمِ.",
        "explanationEn": "Baab starts with baa, not meem.",
        "difficulty": "easy"
      }
    ]
  },
  {
    "id": "eg-g1-t1-ma-u1-unit-quiz",
    "grade": "g1",
    "term": 1,
    "subject": "math",
    "unitId": "eg-g1-t1-ma-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: الْأَعْدَادُ حَتَّى ١٠",
    "lessonIds": [
      "eg-g1-t1-ma-u1-l1",
      "eg-g1-t1-ma-u1-l2",
      "eg-g1-t1-ma-u1-l3"
    ],
    "titleAr": "اِخْتِبَارُ الْوَحْدَةِ الْأُولَى",
    "titleEn": "Unit 1 Quiz",
    "questions": [
      {
        "id": "eg-g1-t1-ma-u1-unit-q1",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ التُّفَّاحَاتِ؟ 🍎🍎🍎🍎🍎🍎",
        "promptEn": "How many apples are there? 🍎🍎🍎🍎🍎🍎",
        "optionsAr": [
          "٥",
          "٦",
          "٧"
        ],
        "optionsEn": [
          "5",
          "6",
          "7"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ حَتَّى ٦ فَعَدَدُهَا ٦ تُفَّاحَاتٍ.",
        "explanationEn": "We count up to 6, so there are 6 apples.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q2",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ ٥؟",
        "promptEn": "What number comes after 5?",
        "optionsAr": [
          "٤",
          "٦",
          "٧"
        ],
        "optionsEn": [
          "4",
          "6",
          "7"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ ٥ يَأْتِي ٦.",
        "explanationEn": "After 5 comes 6.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q3",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ السَّابِقُ لِلْعَدَدِ ١٠؟",
        "promptEn": "What number comes before 10?",
        "optionsAr": [
          "٨",
          "٩",
          "٦"
        ],
        "optionsEn": [
          "8",
          "9",
          "6"
        ],
        "correctIndex": 1,
        "explanationAr": "قَبْلَ ١٠ يَأْتِي ٩.",
        "explanationEn": "Before 10 comes 9.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q4",
        "type": "fill",
        "promptAr": "أَكْمِلْ بِالْعَلَامَةِ الصَّحِيحَةِ: ٢ __ ٩",
        "promptEn": "Complete with the correct sign: 2 __ 9",
        "optionsAr": [
          ">",
          "<",
          "="
        ],
        "optionsEn": [
          ">",
          "<",
          "="
        ],
        "correctIndex": 1,
        "explanationAr": "٢ أَصْغَرُ مِنْ ٩ فَنَسْتَخْدِمُ عَلَامَةَ <.",
        "explanationEn": "2 is smaller than 9, so we use <.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q5",
        "type": "fill",
        "promptAr": "أَكْمِلْ بِالْعَلَامَةِ الصَّحِيحَةِ: ١٠ __ ٣",
        "promptEn": "Complete with the correct sign: 10 __ 3",
        "optionsAr": [
          ">",
          "<",
          "="
        ],
        "optionsEn": [
          ">",
          "<",
          "="
        ],
        "correctIndex": 0,
        "explanationAr": "١٠ أَكْبَرُ مِنْ ٣ فَنَسْتَخْدِمُ عَلَامَةَ >.",
        "explanationEn": "10 is greater than 3, so we use >.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q6",
        "type": "order",
        "promptAr": "رَتِّبِ الْأَعْدَادَ مِنَ الْأَصْغَرِ إِلَى الْأَكْبَرِ: ٧ ، ٤ ، ٩",
        "promptEn": "Order from smallest to largest: 7, 4, 9",
        "optionsAr": [
          "٤ ، ٧ ، ٩",
          "٩ ، ٧ ، ٤",
          "٧ ، ٤ ، ٩"
        ],
        "optionsEn": [
          "4, 7, 9",
          "9, 7, 4",
          "7, 4, 9"
        ],
        "correctIndex": 0,
        "explanationAr": "التَّرْتِيبُ مِنَ الْأَصْغَرِ: ٤ ثُمَّ ٧ ثُمَّ ٩.",
        "explanationEn": "From smallest: 4, then 7, then 9.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q7",
        "type": "true-false",
        "promptAr": "الْعَدَدُ ٦ أَكْبَرُ مِنَ الْعَدَدِ ٨.",
        "promptEn": "6 is greater than 8.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 1,
        "explanationAr": "٦ أَصْغَرُ مِنْ ٨.",
        "explanationEn": "6 is smaller than 8.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q8",
        "type": "matching",
        "promptAr": "صِلْ: كَلِمَةُ «سِتَّة» رَمْزُهَا هُوَ...",
        "promptEn": "Match: the word six has the symbol...",
        "optionsAr": [
          "٥",
          "٦",
          "٧"
        ],
        "optionsEn": [
          "5",
          "6",
          "7"
        ],
        "correctIndex": 1,
        "explanationAr": "سِتَّة تُكْتَبُ بِالرَّمْزِ ٦.",
        "explanationEn": "Six is written with the symbol 6.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q9",
        "type": "fill",
        "promptAr": "أَكْمِلِ التَّرْتِيبَ: ٠ ، ١ ، __ ، ٣",
        "promptEn": "Complete the order: 0, 1, __, 3",
        "optionsAr": [
          "٤",
          "٢",
          "٥"
        ],
        "optionsEn": [
          "4",
          "2",
          "5"
        ],
        "correctIndex": 1,
        "explanationAr": "بَيْنَ ١ وَ٣ يَأْتِي ٢.",
        "explanationEn": "Between 1 and 3 comes 2.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-ma-u1-unit-q10",
        "type": "mcq",
        "promptAr": "كَمْ عَدَدُ النُّجُومِ؟ ⭐⭐⭐⭐⭐⭐⭐⭐",
        "promptEn": "How many stars are there? ⭐⭐⭐⭐⭐⭐⭐⭐",
        "optionsAr": [
          "٧",
          "٨",
          "٩"
        ],
        "optionsEn": [
          "7",
          "8",
          "9"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ حَتَّى ٨ فَعَدَدُهَا ٨ نُجُومٍ.",
        "explanationEn": "We count up to 8, so there are 8 stars.",
        "difficulty": "easy"
      }
    ]
  },
  {
    "id": "eg-g1-t1-en-u1-unit-quiz",
    "grade": "g1",
    "term": 1,
    "subject": "english",
    "unitId": "eg-g1-t1-en-u1",
    "unitTitleAr": "الْوَحْدَةُ الْأُولَى: مَرْحَبًا بِالْإِنْجِلِيزِيَّةِ",
    "lessonIds": [
      "eg-g1-t1-en-u1-l1",
      "eg-g1-t1-en-u1-l2",
      "eg-g1-t1-en-u1-l3"
    ],
    "titleAr": "اِخْتِبَارُ الْوَحْدَةِ الْأُولَى",
    "titleEn": "Unit 1 Quiz",
    "questions": [
      {
        "id": "eg-g1-t1-en-u1-unit-q1",
        "type": "mcq",
        "promptAr": "مَاذَا تَعْنِي كَلِمَةُ Hello؟",
        "promptEn": "What does Hello mean?",
        "optionsAr": [
          "مَرْحَبًا",
          "إِلَى اللِّقَاءِ",
          "شُكْرًا"
        ],
        "optionsEn": [
          "Hello",
          "Goodbye",
          "Thank you"
        ],
        "correctIndex": 0,
        "explanationAr": "Hello تَعْنِي مَرْحَبًا.",
        "explanationEn": "Hello is a greeting.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q2",
        "type": "mcq",
        "promptAr": "مَا لَوْنُ الشَّمْسِ بِالْإِنْجِلِيزِيَّةِ؟ ☀️",
        "promptEn": "What colour is the sun? ☀️",
        "optionsAr": [
          "أَزْرَقُ",
          "أَصْفَرُ",
          "أَخْضَرُ"
        ],
        "optionsEn": [
          "blue",
          "yellow",
          "green"
        ],
        "correctIndex": 1,
        "explanationAr": "الشَّمْسُ صَفْرَاءُ: yellow.",
        "explanationEn": "The sun is yellow.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q3",
        "type": "mcq",
        "promptAr": "How many apples? 🍎🍎",
        "promptEn": "How many apples? 🍎🍎",
        "optionsAr": [
          "وَاحِد",
          "اثْنَانِ",
          "ثَلَاثَة"
        ],
        "optionsEn": [
          "one",
          "two",
          "three"
        ],
        "correctIndex": 1,
        "explanationAr": "نَعُدُّ تُفَّاحَتَيْنِ: two.",
        "explanationEn": "We count two apples: two.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q4",
        "type": "fill",
        "promptAr": "أَكْمِلْ: Good ____. (صَبَاحُ الْخَيْرِ)",
        "promptEn": "Complete: Good ____.",
        "optionsAr": [
          "صَبَاحُ",
          "اسْمُ",
          "مِنْ فَضْلِكَ"
        ],
        "optionsEn": [
          "morning",
          "name",
          "please"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ Good morning فِي الصَّبَاحِ.",
        "explanationEn": "We say Good morning in the morning.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q5",
        "type": "matching",
        "promptAr": "صِلْ: اللَّوْنُ الْأَحْمَرُ بِالْإِنْجِلِيزِيَّةِ هُوَ...",
        "promptEn": "Match: red in English is...",
        "optionsAr": [
          "أَحْمَرُ",
          "أَزْرَقُ",
          "أَبْيَضُ"
        ],
        "optionsEn": [
          "red",
          "blue",
          "white"
        ],
        "correctIndex": 0,
        "explanationAr": "الْأَحْمَرُ بِالْإِنْجِلِيزِيَّةِ red.",
        "explanationEn": "Red is the English word for أحمر.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q6",
        "type": "true-false",
        "promptAr": "كَلِمَةُ Please تَعْنِي «مِنْ فَضْلِكَ».",
        "promptEn": "Please means من فضلك.",
        "optionsAr": [
          "صَحّ",
          "خَطَأ"
        ],
        "optionsEn": [
          "True",
          "False"
        ],
        "correctIndex": 0,
        "explanationAr": "نَعَمْ، Please تَعْنِي مِنْ فَضْلِكَ.",
        "explanationEn": "Yes, Please is a polite word.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q7",
        "type": "mcq",
        "promptAr": "مَا الْعَدَدُ الَّذِي يَأْتِي بَعْدَ seven؟",
        "promptEn": "What number comes after seven?",
        "optionsAr": [
          "سِتَّة",
          "ثَمَانِيَة",
          "تِسْعَة"
        ],
        "optionsEn": [
          "six",
          "eight",
          "nine"
        ],
        "correctIndex": 1,
        "explanationAr": "بَعْدَ seven يَأْتِي eight.",
        "explanationEn": "After seven comes eight.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q8",
        "type": "mcq",
        "promptAr": "مَا لَوْنُ الْوَرْدَةِ بِالْإِنْجِلِيزِيَّةِ؟ 🌸",
        "promptEn": "What colour is the rose? 🌸",
        "optionsAr": [
          "وَرْدِيٌّ",
          "أَسْوَدُ",
          "أَزْرَقُ"
        ],
        "optionsEn": [
          "pink",
          "black",
          "blue"
        ],
        "correctIndex": 0,
        "explanationAr": "الْوَرْدَةُ وَرْدِيَّةٌ: pink.",
        "explanationEn": "The rose is pink.",
        "difficulty": "easy"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q9",
        "type": "fill",
        "promptAr": "أَكْمِلْ: My favourite colour is ____. (الْأَخْضَرُ)",
        "promptEn": "Complete: My favourite colour is ____.",
        "optionsAr": [
          "أَخْضَرُ",
          "مَرْحَبًا",
          "عَشَرَة"
        ],
        "optionsEn": [
          "green",
          "hello",
          "ten"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ: My favourite colour is green.",
        "explanationEn": "We say: My favourite colour is green.",
        "difficulty": "medium"
      },
      {
        "id": "eg-g1-t1-en-u1-unit-q10",
        "type": "order",
        "promptAr": "رَتِّبِ الْكَلِمَاتِ: Omar / I'm",
        "promptEn": "Order the words: Omar / I'm",
        "optionsAr": [
          "أَنَا عُمَرُ",
          "عُمَرُ أَنَا"
        ],
        "optionsEn": [
          "I'm Omar",
          "Omar I'm"
        ],
        "correctIndex": 0,
        "explanationAr": "نَقُولُ I'm ثُمَّ الِاسْمَ: I'm Omar.",
        "explanationEn": "We say I'm then the name: I'm Omar.",
        "difficulty": "medium"
      }
    ]
  }
];

