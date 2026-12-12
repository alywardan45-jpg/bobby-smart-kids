import { useEffect, useRef, useState } from 'react';
import { db } from '../../database/db';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound, playSuccessChime } from '../../utils/sound';
import type { Story } from '../../types/models';

export default function StoriesView() {
  const { lang, activeChild, selectedStoryId, refreshChild, openQuiz } = useAppStore();
  const ar = lang === 'ar';
  const [stories, setStories] = useState<Story[]>([]);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [fontSize, setFontSize] = useState(19);
  const [lineHeight, setLineHeight] = useState(1.8);
  const [favorite, setFavorite] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(0.8);
  const [completedMsg, setCompletedMsg] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    db.stories.toArray().then(async (list) => {
      const visible = list.filter((s) => !s.archived);
      setStories(visible);
      const found = selectedStoryId ? visible.find((s) => s.id === selectedStoryId) : visible[0];
      if (found) {
        setActiveStory(found);
        if (activeChild) {
          const prog = await db.readingProgress.get(`${activeChild.id}_story_${found.id}`);
          if (prog) {
            setChapterIdx(Math.min(prog.currentChapterIndex, Math.max(0, found.chapters.length - 1)));
            setPageIdx(prog.currentPageIndex);
            setFavorite(prog.favorite);
          }
        }
      }
    });
  }, [selectedStoryId, activeChild]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => () => stopAudio(), []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.volume = volume;
    }
  }, [speed, volume]);

  const savePosition = async (story: Story, ch: number, pg: number, fav = favorite) => {
    if (!activeChild) return;
    const progId = `${activeChild.id}_story_${story.id}`;
    const existing = await db.readingProgress.get(progId);
    await db.readingProgress.put({
      id: progId,
      childId: activeChild.id,
      itemType: 'story',
      itemId: story.id,
      currentChapterIndex: ch,
      currentPageIndex: pg,
      completed: existing?.completed ?? false,
      favorite: fav,
      lastReadAt: Date.now(),
    });
  };

  const currentChapter = activeStory?.chapters[chapterIdx];
  const currentPage = currentChapter?.pages[pageIdx];

  const playAudio = () => {
    if (!currentPage) return;
    stopAudio();
    if (currentPage.audioUrl && audioRef.current) {
      audioRef.current.src = currentPage.audioUrl;
      audioRef.current.playbackRate = speed;
      audioRef.current.volume = volume;
      audioRef.current.play().catch(() => undefined);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const text = ar ? currentPage.textAr : currentPage.textEn;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = ar ? 'ar-SA' : 'en-US';
      utter.rate = speed;
      utter.volume = volume;
      window.speechSynthesis.speak(utter);
    }
  };

  const toggleFavorite = async () => {
    if (!activeStory) return;
    const next = !favorite;
    setFavorite(next);
    await savePosition(activeStory, chapterIdx, pageIdx, next);
  };

  const handleCompleteStory = async () => {
    if (!activeStory || !activeChild) return;
    const progId = `${activeChild.id}_story_${activeStory.id}`;
    const existing = await db.readingProgress.get(progId);
    await db.readingProgress.put({
      id: progId,
      childId: activeChild.id,
      itemType: 'story',
      itemId: activeStory.id,
      currentChapterIndex: chapterIdx,
      currentPageIndex: pageIdx,
      completed: true,
      favorite,
      lastReadAt: Date.now(),
    });
    if (!existing?.completed) {
      await awardPointsAndCheckAchievements(activeChild.id, activeStory.rewardPoints, 'first_story');
      await refreshChild();
    }
    playSuccessChime();
    setCompletedMsg(ar ? `أحسنت! حصلت على ${activeStory.rewardPoints} نقطة 🎉` : `Great job! You earned ${activeStory.rewardPoints} points 🎉`);
  };

  return (
    <div className="space-y-6">
      <audio ref={audioRef} className="hidden" />
      <div className="flex flex-wrap gap-2">
        {stories.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              playClickSound();
              stopAudio();
              setActiveStory(s);
              setChapterIdx(0);
              setPageIdx(0);
              setCompletedMsg('');
            }}
            className={`rounded-2xl px-4 py-2 text-sm font-bold transition ${
              activeStory?.id === s.id ? 'bg-orange-500 text-white shadow' : 'bg-white text-slate-700 hover:bg-orange-50'
            }`}
          >
            {s.coverEmoji} {ar ? s.titleAr : s.titleEn}
          </button>
        ))}
      </div>

      {activeStory && currentChapter && currentPage && (
        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
          {activeStory.coverImage && (
            <div className="h-52 w-full overflow-hidden bg-amber-50 sm:h-64">
              <img
                src={activeStory.coverImage}
                alt={ar ? activeStory.titleAr : activeStory.titleEn}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {activeStory.coverEmoji} {ar ? activeStory.titleAr : activeStory.titleEn}
                </h2>
                <p className="text-sm font-semibold text-purple-600">
                  {ar ? currentChapter.titleAr : currentChapter.titleEn} ({chapterIdx + 1}/{activeStory.chapters.length})
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFavorite}
                  className={`rounded-xl px-3 py-1.5 text-sm font-bold ${favorite ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-600'}`}
                >
                  {favorite ? '❤️' : '🤍'}
                </button>
                <button type="button" onClick={() => setFontSize((f) => Math.max(14, f - 2))} className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold">
                  A-
                </button>
                <button type="button" onClick={() => setFontSize((f) => Math.min(28, f + 2))} className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold">
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => setLineHeight((lh) => (lh === 1.8 ? 2.2 : 1.8))}
                  className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold"
                >
                  ↕️
                </button>
                <select
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="rounded-xl bg-slate-100 px-2 py-1.5 text-xs font-bold"
                  aria-label="Speed"
                >
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1x</option>
                  <option value={1.25}>1.25x</option>
                </select>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-16"
                  aria-label="Volume"
                />
                <button
                  type="button"
                  onClick={playAudio}
                  className="rounded-xl bg-purple-600 px-4 py-1.5 text-sm font-bold text-white shadow-sm hover:bg-purple-700"
                >
                  🔊 {ar ? 'استمع' : 'Listen'}
                </button>
                <button
                  type="button"
                  onClick={stopAudio}
                  className="rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                >
                  ⏹️
                </button>
              </div>
            </div>

            <div className="my-6 rounded-2xl bg-amber-50/70 p-6 text-center">
              {currentPage.illustrationEmoji && <div className="mb-4 text-5xl">{currentPage.illustrationEmoji}</div>}
              <p style={{ fontSize, lineHeight }} className="text-slate-800">
                {ar ? currentPage.textAr : currentPage.textEn}
              </p>
            </div>

            {completedMsg && (
              <div className="mb-4 rounded-2xl bg-emerald-50 p-3 text-center font-bold text-emerald-700">
                {completedMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={chapterIdx === 0 && pageIdx === 0}
                  onClick={() => {
                    playClickSound();
                    stopAudio();
                    let nextCh = chapterIdx;
                    let nextPg = pageIdx;
                    if (pageIdx > 0) nextPg = pageIdx - 1;
                    else if (chapterIdx > 0) {
                      nextCh = chapterIdx - 1;
                      nextPg = 0;
                    }
                    setChapterIdx(nextCh);
                    setPageIdx(nextPg);
                    void savePosition(activeStory, nextCh, nextPg);
                  }}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold disabled:opacity-40"
                >
                  {ar ? 'السابق' : 'Previous'}
                </button>
                <button
                  type="button"
                  disabled={chapterIdx === activeStory.chapters.length - 1 && pageIdx === currentChapter.pages.length - 1}
                  onClick={() => {
                    playClickSound();
                    stopAudio();
                    let nextCh = chapterIdx;
                    let nextPg = pageIdx;
                    if (pageIdx < currentChapter.pages.length - 1) nextPg = pageIdx + 1;
                    else if (chapterIdx < activeStory.chapters.length - 1) {
                      nextCh = chapterIdx + 1;
                      nextPg = 0;
                    }
                    setChapterIdx(nextCh);
                    setPageIdx(nextPg);
                    void savePosition(activeStory, nextCh, nextPg);
                  }}
                  className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
                >
                  {ar ? 'التالي' : 'Next'}
                </button>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={handleCompleteStory} className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-white">
                  ✅ {ar ? 'أنهيت القصة' : 'Complete Story'}
                </button>
                {activeStory.quizId && (
                  <button type="button" onClick={() => openQuiz(activeStory.quizId!)} className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-bold text-white">
                    ❓ {ar ? 'اختبار القصة' : 'Story Quiz'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
