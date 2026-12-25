import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { BobbyGuide } from '../bobby-character/BobbyGuide';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import {
  EPISODES,
  loadEpisodeProgress,
  saveEpisodeProgress,
  type BobbyEpisode,
  type EpisodeProgress,
} from './episodesData';

export default function EpisodesView() {
  const { lang, activeChild, setRoute } = useAppStore();
  const ar = lang === 'ar';
  const childId = activeChild?.id ?? 'guest';
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, EpisodeProgress | null>>(() => {
    const map: Record<string, EpisodeProgress | null> = {};
    for (const ep of EPISODES) map[ep.id] = loadEpisodeProgress(childId, ep.id);
    return map;
  });
  const selected = EPISODES.find((e) => e.id === selectedId) ?? null;

  const refreshProgress = (episodeId: string) =>
    setProgressMap((prev) => ({ ...prev, [episodeId]: loadEpisodeProgress(childId, episodeId) }));

  if (selected) {
    return (
      <EpisodePlayer
        episode={selected}
        ar={ar}
        childId={childId}
        onBack={() => {
          refreshProgress(selected.id);
          setSelectedId(null);
        }}
        onRelated={() => setRoute(selected.relatedRoute)}
      />
    );
  }

  return (
    <div dir={ar ? 'rtl' : 'ltr'} className="space-y-5">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-800">
          {ar ? '🎬 حلقات بوبي التعليمية' : "🎬 Bobby's Educational Episodes"}
        </h1>
        <p className="text-sm font-bold text-slate-600">
          {ar
            ? 'كل حلقة حكاية مستقلة حوالي ٥ دقائق. اختار الحلقة اللي تعجبك وشاهدها بحرية، وتقدر توقف وتكمل بعدين.'
            : 'Each episode is a standalone story of about 5 minutes. Pick any episode freely; pause and resume anytime.'}
        </p>
      </header>

      <BobbyGuide moment="greeting" />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EPISODES.map((ep) => {
          const progress = progressMap[ep.id];
          const percent =
            progress && progress.durationSec > 0
              ? Math.min(100, Math.round((progress.positionSec / progress.durationSec) * 100))
              : 0;
          const available = ep.videoUrl.length > 0;
          return (
            <article
              key={ep.id}
              className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm"
            >
              <img
                src={ep.coverImage}
                alt={ar ? ep.titleAr : ep.titleEn}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <div className="space-y-2 p-4">
                <h2 className="text-lg font-extrabold text-slate-800">{ar ? ep.titleAr : ep.titleEn}</h2>
                <p className="text-sm font-semibold text-slate-600">
                  {ar ? ep.descriptionAr : ep.descriptionEn}
                </p>
                <p className="text-xs font-bold text-teal-700">
                  {ar ? ep.ageLabelAr : ep.ageLabelEn} · {ep.durationLabel} · {ar ? ep.topicAr : ep.topicEn}
                </p>
                {progress?.completed ? (
                  <p className="text-xs font-extrabold text-emerald-600">
                    {ar ? '✅ شاهدتها كاملة — أحسنت!' : '✅ Watched fully — well done!'}
                  </p>
                ) : percent > 0 ? (
                  <div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full bg-teal-500" style={{ width: `${percent}%` }} />
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-500">
                      {ar ? `أكملت ${percent}٪ — كمّل من حيث وقفت` : `${percent}% watched — resume where you stopped`}
                    </p>
                  </div>
                ) : null}
                <button
                  type="button"
                  disabled={!available}
                  onClick={() => setSelectedId(ep.id)}
                  className="w-full rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 px-4 py-3 text-base font-extrabold text-white shadow transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300"
                >
                  {available
                    ? percent > 0 && !progress?.completed
                      ? ar
                        ? '▶️ أكمل المشاهدة'
                        : '▶️ Continue watching'
                      : ar
                        ? '▶️ شاهد الحلقة'
                        : '▶️ Watch episode'
                    : ar
                      ? '🔒 قريبًا'
                      : '🔒 Coming soon'}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

function EpisodePlayer({
  episode,
  ar,
  childId,
  onBack,
  onRelated,
}: {
  episode: BobbyEpisode;
  ar: boolean;
  childId: string;
  onBack: () => void;
  onRelated: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [pointsAwarded, setPointsAwarded] = useState(false);
  const savedRef = useRef<EpisodeProgress | null>(loadEpisodeProgress(childId, episode.id));

  const persist = (patch: Partial<EpisodeProgress>) => {
    const video = videoRef.current;
    const prev = savedRef.current;
    const next: EpisodeProgress = {
      positionSec: video ? video.currentTime : (prev?.positionSec ?? 0),
      durationSec: video && Number.isFinite(video.duration) ? video.duration : (prev?.durationSec ?? 0),
      completed: prev?.completed ?? false,
      answeredCorrectly: prev?.answeredCorrectly ?? false,
      updatedAt: new Date().toISOString(),
      ...patch,
    };
    savedRef.current = next;
    saveEpisodeProgress(childId, episode.id, next);
  };

  // Resume from saved position.
  useEffect(() => {
    const video = videoRef.current;
    const saved = savedRef.current;
    if (!video || !saved) return;
    const onMeta = () => {
      if (!saved.completed && saved.positionSec > 3 && saved.positionSec < video.duration - 5) {
        video.currentTime = saved.positionSec;
      }
    };
    video.addEventListener('loadedmetadata', onMeta);
    return () => video.removeEventListener('loadedmetadata', onMeta);
  }, [episode.id]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  const replay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setEnded(false);
    void video.play();
  };

  const chooseAnswer = async (index: number) => {
    setAnswer(index);
    if (index === episode.question.correctIndex) {
      const already = savedRef.current?.answeredCorrectly;
      persist({ answeredCorrectly: true });
      if (!already && childId !== 'guest') {
        try {
          await awardPointsAndCheckAchievements(childId, episode.rewardPoints);
          setPointsAwarded(true);
        } catch {
          /* points are a bonus; never block the child */
        }
      }
    }
  };

  return (
    <div dir={ar ? 'rtl' : 'ltr'} className="mx-auto max-w-3xl space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="rounded-2xl border border-orange-200 bg-white px-4 py-2 text-sm font-extrabold text-orange-700 shadow-sm"
      >
        {ar ? '← كل الحلقات' : '← All episodes'}
      </button>

      <h1 className="text-2xl font-extrabold text-slate-800">{ar ? episode.titleAr : episode.titleEn}</h1>
      <p className="text-sm font-semibold text-slate-600">{ar ? episode.descriptionAr : episode.descriptionEn}</p>

      <div className="overflow-hidden rounded-3xl bg-black shadow-md">
        <video
          ref={videoRef}
          src={episode.videoUrl}
          poster={episode.posterImage}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full"
          onPlay={() => setPlaying(true)}
          onPause={() => {
            setPlaying(false);
            persist({});
          }}
          onTimeUpdate={() => persist({})}
          onEnded={() => {
            setPlaying(false);
            setEnded(true);
            persist({ completed: true, positionSec: 0 });
          }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={togglePlay}
          className="rounded-2xl bg-teal-600 px-5 py-3 text-base font-extrabold text-white shadow"
        >
          {playing ? (ar ? '⏸️ إيقاف' : '⏸️ Pause') : ar ? '▶️ تشغيل / استكمال' : '▶️ Play / Resume'}
        </button>
        <button
          type="button"
          onClick={replay}
          className="rounded-2xl border border-teal-200 bg-white px-5 py-3 text-base font-extrabold text-teal-700 shadow-sm"
        >
          {ar ? '🔁 إعادة المشاهدة' : '🔁 Watch again'}
        </button>
      </div>

      {(ended || savedRef.current?.completed) && (
        <section className="space-y-3 rounded-3xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="text-lg font-extrabold text-amber-900">
            {ar ? '🦉 سؤال بوبي ليك يا بطل' : "🦉 Bobby's question for you"}
          </h2>
          <p className="font-bold text-slate-700">{ar ? episode.question.questionAr : episode.question.questionEn}</p>
          <div className="grid gap-2">
            {(ar ? episode.question.choicesAr : episode.question.choicesEn).map((choice, index) => {
              const isCorrect = index === episode.question.correctIndex;
              const chosen = answer === index;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => void chooseAnswer(index)}
                  className={`rounded-2xl border px-4 py-3 text-start font-extrabold shadow-sm transition ${
                    chosen && isCorrect
                      ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                      : chosen
                        ? 'border-rose-300 bg-rose-50 text-rose-800'
                        : 'border-amber-200 bg-white text-slate-700 hover:border-amber-400'
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
          {answer !== null &&
            (answer === episode.question.correctIndex ? (
              <p className="font-extrabold text-emerald-700">
                {ar ? episode.question.praiseAr : episode.question.praiseEn}
                {pointsAwarded ? (ar ? ` +${episode.rewardPoints} نقطة ⭐` : ` +${episode.rewardPoints} points ⭐`) : ''}
              </p>
            ) : (
              <p className="font-extrabold text-rose-700">
                {ar ? 'محاولة جميلة! فكّر تاني يا بطل 💪' : 'Nice try! Think again, hero 💪'}
              </p>
            ))}
          <button
            type="button"
            onClick={onRelated}
            className="w-full rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 px-4 py-3 text-base font-extrabold text-white shadow"
          >
            {ar ? episode.relatedLabelAr : episode.relatedLabelEn} ←
          </button>
        </section>
      )}
    </div>
  );
}
