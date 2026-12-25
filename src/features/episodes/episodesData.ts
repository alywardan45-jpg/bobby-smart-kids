// «حلقات بوبي التعليمية» — independent episodes library.
// Each episode is a standalone ~5-minute video with its own topic, cover,
// description, intro/outro and an interactive end question. Children pick
// any episode freely; no watch order is required.
//
// Hosting: episode videos ship as static files under public/assets/episodes/
// (720p, kept under ~25MB each so the repo stays light). When the library
// grows, videoUrl can point to an external host (e.g. unlisted YouTube
// embed) without changing this data shape — that needs the owner's channel.

export interface EpisodeQuestion {
  questionAr: string;
  questionEn: string;
  choicesAr: string[];
  choicesEn: string[];
  correctIndex: number;
  praiseAr: string;
  praiseEn: string;
}

export interface BobbyEpisode {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  ageLabelAr: string;
  ageLabelEn: string;
  durationLabel: string;
  coverImage: string;
  /** Static path (relative, works on Vercel + GitHub Pages) or external URL. Empty = coming soon. */
  videoUrl: string;
  posterImage: string;
  topicAr: string;
  topicEn: string;
  relatedRoute: 'stories' | 'adventures' | 'curriculum' | 'library';
  relatedLabelAr: string;
  relatedLabelEn: string;
  rewardPoints: number;
  question: EpisodeQuestion;
}

export const EPISODES: BobbyEpisode[] = [
  {
    id: 'episode-1-moon-garden',
    titleAr: 'بوبي وسر حديقة القمر 🌙',
    titleEn: "Bobby and the Secret of the Moon Garden 🌙",
    descriptionAr:
      'في أول حلقة من حلقات بوبي، بنسافر مع بوبي وفلفل الثعلب لحديقة القمر عند الأميرة ليان، ونتعلم إن نور المعرفة بيكبر لما نشاركه مع أصحابنا.',
    descriptionEn:
      "In Bobby's first episode we travel with Bobby and Filfil the fox to Princess Layan's Moon Garden, and learn that the light of knowledge grows when we share it.",
    ageLabelAr: 'من 4 إلى 9 سنوات',
    ageLabelEn: 'Ages 4–9',
    durationLabel: '٥ دقائق',
    coverImage: './assets/illustrations/story-moon-garden/cover.jpg',
    videoUrl: './assets/episodes/episode-1-moon-garden.mp4',
    posterImage: './assets/episodes/episode-1-poster.jpg',
    topicAr: 'المشاركة وحب القراءة',
    topicEn: 'Sharing & loving reading',
    relatedRoute: 'stories',
    relatedLabelAr: 'اقرأ قصة الأميرة ليان وحديقة القمر',
    relatedLabelEn: 'Read Princess Layan and the Moon Garden',
    rewardPoints: 20,
    question: {
      questionAr: 'لو عندك بذرة قمر صغيرة، هتعمل بيها إيه؟',
      questionEn: 'If you had a little moon seed, what would you do with it?',
      choicesAr: ['أزرعها وأشارك نورها مع أصحابي', 'أخبيها لوحدي', 'أرميها بعيد'],
      choicesEn: ['Plant it and share its light with my friends', 'Hide it just for me', 'Throw it away'],
      correctIndex: 0,
      praiseAr: 'ممتاز يا بطل! 🌟 نور المعرفة بيكبر لما نشاركه.',
      praiseEn: 'Excellent, hero! 🌟 The light of knowledge grows when we share it.',
    },
  },
  {
    id: 'episode-2-letters',
    titleAr: 'بوبي في عالم الحروف 🔤',
    titleEn: "Bobby in the World of Letters 🔤",
    descriptionAr: 'رحلة مرحة مع بوبي لنتعرف على الحروف العربية وأصواتها وكلماتها الأولى.',
    descriptionEn: 'A fun trip with Bobby to meet the Arabic letters, their sounds and first words.',
    ageLabelAr: 'من 4 إلى 7 سنوات',
    ageLabelEn: 'Ages 4–7',
    durationLabel: 'قريبًا',
    coverImage: './assets/illustrations/adventures/letters.jpg',
    videoUrl: '',
    posterImage: './assets/illustrations/adventures/letters.jpg',
    topicAr: 'الحروف العربية',
    topicEn: 'Arabic letters',
    relatedRoute: 'adventures',
    relatedLabelAr: 'العب مغامرة بوبي في عالم الحروف',
    relatedLabelEn: "Play Bobby's Letters Adventure",
    rewardPoints: 20,
    question: {
      questionAr: 'كلمة «بطة» بتبدأ بحرف إيه؟',
      questionEn: 'Which letter does the word بطة (duck) start with?',
      choicesAr: ['حرف الباء', 'حرف الميم', 'حرف السين'],
      choicesEn: ['Letter Baa', 'Letter Meem', 'Letter Seen'],
      correctIndex: 0,
      praiseAr: 'أحسنت! 🦆 بَ… بطة!',
      praiseEn: 'Well done! 🦆 B… duck!',
    },
  },
  {
    id: 'episode-3-seasons',
    titleAr: 'بوبي والفصول الأربعة 🍂',
    titleEn: 'Bobby and the Four Seasons 🍂',
    descriptionAr: 'بنلف مع بوبي على الربيع والصيف والخريف والشتاء ونتعرف على علامات كل فصل.',
    descriptionEn: 'We tour spring, summer, autumn and winter with Bobby and learn each season’s signs.',
    ageLabelAr: 'من 4 إلى 9 سنوات',
    ageLabelEn: 'Ages 4–9',
    durationLabel: 'قريبًا',
    coverImage: './assets/illustrations/adventures/seasons.jpg',
    videoUrl: '',
    posterImage: './assets/illustrations/adventures/seasons.jpg',
    topicAr: 'الفصول الأربعة',
    topicEn: 'The four seasons',
    relatedRoute: 'adventures',
    relatedLabelAr: 'العب رحلة بوبي في الفصول الأربعة',
    relatedLabelEn: "Play Bobby's Four Seasons trip",
    rewardPoints: 20,
    question: {
      questionAr: 'في أنهي فصل بيقع ورق الشجر؟',
      questionEn: 'In which season do leaves fall?',
      choicesAr: ['الخريف', 'الصيف', 'الربيع'],
      choicesEn: ['Autumn', 'Summer', 'Spring'],
      correctIndex: 0,
      praiseAr: 'رائع! 🍂 الخريف هو فصل ورق الشجر.',
      praiseEn: 'Great! 🍂 Autumn is the season of falling leaves.',
    },
  },
];

export const episodeProgressKey = (childId: string, episodeId: string) =>
  `bobby.episodeProgress.${childId}.${episodeId}`;

export interface EpisodeProgress {
  positionSec: number;
  durationSec: number;
  completed: boolean;
  answeredCorrectly: boolean;
  updatedAt: string;
}

export function loadEpisodeProgress(childId: string, episodeId: string): EpisodeProgress | null {
  try {
    const raw = localStorage.getItem(episodeProgressKey(childId, episodeId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EpisodeProgress>;
    return {
      positionSec: Number(parsed.positionSec) || 0,
      durationSec: Number(parsed.durationSec) || 0,
      completed: Boolean(parsed.completed),
      answeredCorrectly: Boolean(parsed.answeredCorrectly),
      updatedAt: String(parsed.updatedAt ?? ''),
    };
  } catch {
    return null;
  }
}

export function saveEpisodeProgress(childId: string, episodeId: string, progress: EpisodeProgress): void {
  try {
    localStorage.setItem(episodeProgressKey(childId, episodeId), JSON.stringify(progress));
  } catch {
    /* private mode */
  }
}
