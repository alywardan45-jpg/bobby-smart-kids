import { useEffect, useMemo, useRef, useState } from 'react';
import { db } from '../../database/db';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import { BobbyGuide } from '../bobby-character/BobbyGuide';
import {
  MYSTERY_STORY_ID,
  MYSTERY_UNLOCK_COUNT,
  countCompletedStories,
  getFunFactForStory,
  isMysteryUnlocked,
} from '../../engines/teasers';
import { Toast } from '../../components/ui';
import { Narrator, type NarratorState } from '../../utils/narrator';
import { useAppStore } from '../../store/useAppStore';
import { localizeDigits } from '../../utils/digits';
import { playClickSound, playPageTurnSound, playSuccessChime } from '../../utils/sound';
import type { Story } from '../../types/models';
import { OWNER_VOICE_STORIES_AR, ownerVoiceAudioUrl } from './storyAudioManifest';

interface FlatPage {
  chIdx: number;
  pgIdx: number;
  text: string;
  audioUrl?: string;
}

interface WordToken {
  text: string;
  start: number;
  end: number;
}

function tokenize(text: string): WordToken[] {
  const out: WordToken[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    out.push({ text: m[0], start: m.index, end: m.index + m[0].length });
  }
  return out;
}

export default function StoriesView() {
  const { lang, setLang, activeChild, selectedStoryId, refreshChild, openQuiz } = useAppStore();
  const ar = lang === 'ar';
  const [stories, setStories] = useState<Story[]>([]);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [fontSize, setFontSize] = useState(19);
  const [lineHeight, setLineHeight] = useState(1.9);
  const [favorite, setFavorite] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(0.9);
  const [completedMsg, setCompletedMsg] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [narrState, setNarrState] = useState<NarratorState>('idle');
  const [voiceError, setVoiceError] = useState('');
  const [activeChar, setActiveChar] = useState(-1);
  const [mysteryUnlocked, setMysteryUnlocked] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [funFact, setFunFact] = useState<{ ar: string; en: string } | null>(null);
  const [resumeToast, setResumeToast] = useState('');
  const ttsSupported = useMemo(() => Narrator.isSupported(), []);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const narratorRef = useRef<Narrator | null>(null);
  const lastModeRef = useRef<'page' | 'all'>('page');
  const completedRef = useRef(false);

  // ---- load stories & restore progress ----
  useEffect(() => {
    db.stories.toArray().then(async (list) => {
      let done = 0;
      let unlocked = false;
      if (activeChild) {
        done = await countCompletedStories(activeChild.id);
        unlocked = await isMysteryUnlocked(activeChild.id);
      }
      setCompletedCount(done);
      setMysteryUnlocked(unlocked);
      // the mystery story stays hidden behind its teaser card until earned
      const visible = list.filter((s) => !s.archived && (s.id !== MYSTERY_STORY_ID || unlocked));
      setStories(visible);
      const requested = selectedStoryId && visible.some((s) => s.id === selectedStoryId) ? selectedStoryId : visible[0]?.id;
      const found = requested ? visible.find((s) => s.id === requested) : undefined;
      if (found) {
        setActiveStory(found);
        setChapterIdx(0);
        setPageIdx(0);
        completedRef.current = false;
        setCompletedMsg('');
        setCelebrate(false);
        setFunFact(null);
        setResumeToast('');
        if (activeChild) {
          const prog = await db.readingProgress.get(`${activeChild.id}_story_${found.id}`);
          if (prog) {
            // Clamp saved indexes: story content can be enriched between releases.
            const safeChapter = Math.min(prog.currentChapterIndex, Math.max(0, found.chapters.length - 1));
            const chapterPages = found.chapters[safeChapter]?.pages.length ?? 1;
            const safePage = Math.min(prog.currentPageIndex, Math.max(0, chapterPages - 1));
            setChapterIdx(safeChapter);
            setPageIdx(safePage);
            setFavorite(prog.favorite);
            completedRef.current = prog.completed;
            if (!prog.completed && safePage > 0) {
              setResumeToast(
                ar
                  ? `كملنا من صفحة ${localizeDigits(safePage + 1, lang)}`
                  : `Resumed from page ${safePage + 1}`,
              );
            }
          }
        }
      }
    });
  }, [selectedStoryId, activeChild]);

  const currentChapter = activeStory?.chapters[chapterIdx];
  const currentPage = currentChapter?.pages[pageIdx];

  const flatPages: FlatPage[] = useMemo(() => {
    if (!activeStory) return [];
    const out: FlatPage[] = [];
    activeStory.chapters.forEach((ch, ci) => {
      ch.pages.forEach((pg, pi) => {
        out.push({ chIdx: ci, pgIdx: pi, text: ar ? pg.textAr : pg.textEn, audioUrl: ar && OWNER_VOICE_STORIES_AR.has(activeStory.id) ? ownerVoiceAudioUrl(activeStory.id, pg.pageNumber) : undefined });
      });
    });
    return out;
  }, [activeStory, ar]);

  const currentFlatIdx = useMemo(() => {
    return Math.max(
      0,
      flatPages.findIndex((p) => p.chIdx === chapterIdx && p.pgIdx === pageIdx),
    );
  }, [flatPages, chapterIdx, pageIdx]);

  const words = useMemo(() => tokenize(currentPage ? (ar ? currentPage.textAr : currentPage.textEn) : ''), [currentPage, ar]);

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

  // ---- attached-audio fallback (only if the device cannot play web audio) ----
  const stopAudioEl = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const stopNarration = () => {
    narratorRef.current?.stop();
    stopAudioEl();
    setActiveChar(-1);
  };

  // full stop on unmount — never leave TTS running in the background
  useEffect(() => {
    return () => {
      narratorRef.current?.stop();
      stopAudioEl();
    };
  }, []);

  useEffect(() => {
    narratorRef.current?.setRate(speed);
  }, [speed]);

  useEffect(() => {
    narratorRef.current?.setVolume(volume);
  }, [volume]);

  // keep narration volume in sync with the wav fallback too
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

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
    setCelebrate(true);
    setFunFact(getFunFactForStory(activeStory.id));
    const newDone = await countCompletedStories(activeChild.id);
    setCompletedCount(newDone);
    if (!mysteryUnlocked && newDone >= MYSTERY_UNLOCK_COUNT) {
      setMysteryUnlocked(true);
      db.stories.get(MYSTERY_STORY_ID).then((ms) => {
        if (ms) setStories((prev) => [...prev, ms]);
      });
    }
    setCompletedMsg(
      ar ? `أحسنت! حصلت على ${activeStory.rewardPoints} نقطة 🎉` : `Great job! You earned ${activeStory.rewardPoints} points 🎉`,
    );
    setTimeout(() => setCelebrate(false), 2600);
  };

  // keep latest completion handler available to narrator callbacks without stale closures
  const completeRef = useRef(handleCompleteStory);
  completeRef.current = handleCompleteStory;

  // fresh read-model for narrator callbacks (avoids stale closure over flatPages/activeStory)
  const liveRef = useRef({ flatPages, activeStory });
  liveRef.current = { flatPages, activeStory };

  const ensureNarrator = () => {
    if (!narratorRef.current) {
      narratorRef.current = new Narrator({
        onPageChange: (flatIdx) => {
          const { flatPages: pages, activeStory: story } = liveRef.current;
          const target = pages[flatIdx];
          if (target && story) {
            setChapterIdx(target.chIdx);
            setPageIdx(target.pgIdx);
            setActiveChar(-1);
            void savePosition(story, target.chIdx, target.pgIdx);
          }
        },
        onWord: (_pageIdx, charStart) => setActiveChar(charStart),
        onState: (s) => setNarrState(s),
        onError: (message) => setVoiceError(message),
        onFinish: () => {
          setActiveChar(-1);
          if (lastModeRef.current === 'all' && !completedRef.current) {
            completedRef.current = true;
            void completeRef.current();
          }
        },
      });
    }
    return narratorRef.current;
  };

  const playPage = () => {
    if (!currentPage) return;
    setVoiceError('');
    playClickSound();
    if (!ttsSupported) {
      // legacy wav fallback only
      stopAudioEl();
      if (currentPage.audioUrl && audioRef.current) {
        audioRef.current.src = currentPage.audioUrl;
        audioRef.current.play().catch(() => undefined);
      }
      return;
    }
    const narrator = ensureNarrator();
    narrator.setRate(speed);
    narrator.setVolume(volume);
    narrator.setLang(ar ? 'ar' : 'en');
    lastModeRef.current = 'page';
    narrator.play(flatPages, currentFlatIdx, 'page');
  };

  const playWholeStory = () => {
    if (!activeStory || flatPages.length === 0) return;
    setVoiceError('');
    playClickSound();
    if (!ttsSupported) {
      playPage();
      return;
    }
    const narrator = ensureNarrator();
    narrator.setRate(speed);
    narrator.setVolume(volume);
    narrator.setLang(ar ? 'ar' : 'en');
    lastModeRef.current = 'all';
    narrator.play(flatPages, currentFlatIdx, 'all');
  };

  const togglePause = () => {
    const narrator = narratorRef.current;
    if (!narrator) return;
    narrator.togglePause();
  };

  const replayNarration = () => {
    setVoiceError('');
    const narrator = ensureNarrator();
    narrator.setRate(speed);
    narrator.setVolume(volume);
    narrator.setLang(ar ? 'ar' : 'en');
    if (narrState === 'idle' || narrState === 'error') {
      lastModeRef.current = 'page';
      narrator.play(flatPages, currentFlatIdx, 'page');
    } else {
      narrator.replay();
    }
  };

  const toggleNarrationLang = () => {
    const next = ar ? 'en' : 'ar';
    stopNarration();
    setLang(next);
    setVoiceError('');
    // Re-read the current page in the newly chosen language, same voice.
    window.setTimeout(() => {
      const story = liveRef.current.activeStory;
      if (!story) return;
      const pages: FlatPage[] = [];
      story.chapters.forEach((ch, ci) => ch.pages.forEach((pg, pi) =>
        pages.push({ chIdx: ci, pgIdx: pi, text: next === 'ar' ? pg.textAr : pg.textEn, audioUrl: next === 'ar' && OWNER_VOICE_STORIES_AR.has(story.id) ? ownerVoiceAudioUrl(story.id, pg.pageNumber) : undefined })));
      const idx = Math.max(0, pages.findIndex((pg) => pg.chIdx === chapterIdx && pg.pgIdx === pageIdx));
      const narrator = ensureNarrator();
      narrator.setRate(speed);
      narrator.setVolume(volume);
      narrator.setLang(next);
      lastModeRef.current = 'page';
      narrator.play(pages, idx, 'page');
    }, 60);
  };

  const goToPage = (nextCh: number, nextPg: number) => {
    if (!activeStory) return;
    stopNarration();
    playPageTurnSound();
    setChapterIdx(nextCh);
    setPageIdx(nextPg);
    void savePosition(activeStory, nextCh, nextPg);
  };

  const goPrev = () => {
    if (!currentChapter) return;
    if (pageIdx > 0) goToPage(chapterIdx, pageIdx - 1);
    else if (chapterIdx > 0) goToPage(chapterIdx - 1, 0);
  };

  const goNext = () => {
    if (!currentChapter || !activeStory) return;
    if (pageIdx < currentChapter.pages.length - 1) goToPage(chapterIdx, pageIdx + 1);
    else if (chapterIdx < activeStory.chapters.length - 1) goToPage(chapterIdx + 1, 0);
  };

  const toggleFavorite = async () => {
    if (!activeStory) return;
    const next = !favorite;
    setFavorite(next);
    await savePosition(activeStory, chapterIdx, pageIdx, next);
  };

  const activeWordIdx = activeChar >= 0 ? words.findIndex((w) => activeChar >= w.start && activeChar < w.end) : -1;
  const totalPageCount = flatPages.length || 1;

  return (
    <div className="story-reader space-y-6">
      <audio ref={audioRef} className="hidden" />
      <Toast open={Boolean(resumeToast)} onClose={() => setResumeToast('')} message={resumeToast} />

      {/* story picker */}
      <div className="flex flex-wrap gap-2">
        {stories.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              playClickSound();
              stopNarration();
              setActiveStory(s);
              setChapterIdx(0);
              setPageIdx(0);
              setCompletedMsg('');
              setCelebrate(false);
              setFavorite(false);
              setFunFact(null);
              completedRef.current = false;
            }}
            className={`relative rounded-2xl px-4 py-2 text-sm font-bold transition ${
              activeStory?.id === s.id ? 'bg-orange-700 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-orange-50'
            }`}
          >
            {s.coverEmoji} {ar ? s.titleAr : s.titleEn}
            {Date.now() - s.createdAt < 3 * 86_400_000 && (
              <span className="absolute -top-2 -start-2 rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white shadow">
                {ar ? 'جديد!' : 'NEW'}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* mystery story teaser — the locked-card hook */}
      {!mysteryUnlocked && (
        <div className="relative overflow-hidden rounded-3xl border-2 border-dashed border-purple-300 bg-gradient-to-l from-purple-50 via-white to-amber-50 p-5 shadow-sm">
          <div className="pointer-events-none absolute -right-6 -top-6 text-8xl opacity-10 blur-[1px]">🗝️</div>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-4xl shadow-inner">🔒</div>
              <div>
                <h3 className="text-lg font-black text-purple-900">
                  {ar ? 'قصة سرية مقفولة!' : 'A Secret Locked Story!'}
                </h3>
                <p className="text-sm font-semibold text-purple-700">
                  {ar
                    ? `فيها كنز بوبي الحقيقي… بتتفتح لما تكمل ${MYSTERY_UNLOCK_COUNT} قصص. كملت ${Math.min(completedCount, MYSTERY_UNLOCK_COUNT)} لحد الآن!`
                    : `It holds Bobby’s real treasure… unlocks after ${MYSTERY_UNLOCK_COUNT} stories. You finished ${Math.min(completedCount, MYSTERY_UNLOCK_COUNT)} so far!`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {Array.from({ length: MYSTERY_UNLOCK_COUNT }).map((_, i) => (
                <span key={i} className={`text-2xl transition ${i < completedCount ? 'animate-pop' : 'grayscale opacity-30'}`}>
                  📖
                </span>
              ))}
            </div>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-purple-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-400 transition-all duration-700"
              style={{ width: `${Math.min(100, (completedCount / MYSTERY_UNLOCK_COUNT) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {activeStory && currentChapter && currentPage && (
        <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-md animate-fade-up">
          {/* cover hero */}
          <div className="relative h-52 w-full overflow-hidden sm:h-64">
            {activeStory.coverImage ? (
              <img src={activeStory.coverImage} alt={ar ? activeStory.titleAr : activeStory.titleEn} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 to-sky-100 text-7xl">
                {activeStory.coverEmoji}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-0 w-full p-5 text-white">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="rounded-full bg-white/25 px-2.5 py-0.5 backdrop-blur">{activeStory.category}</span>
                <span className="rounded-full bg-white/25 px-2.5 py-0.5 backdrop-blur">👶 {activeStory.ageGroup}</span>
                {activeStory.tags.slice(0, 2).map((t) => (
                  <span key={t} className="rounded-full bg-white/25 px-2.5 py-0.5 backdrop-blur">
                    #{t}
                  </span>
                ))}
              </div>
              <h2 className="mt-1 text-2xl font-black drop-shadow sm:text-3xl">
                {activeStory.coverEmoji} {ar ? activeStory.titleAr : activeStory.titleEn}
              </h2>
            </div>
          </div>

          {/* reading progress */}
          <div className="h-1.5 w-full bg-orange-50">
            <div
              className="h-full rounded-e-full bg-gradient-to-r from-orange-400 to-amber-400 transition-all duration-500"
              style={{ width: `${((currentFlatIdx + 1) / totalPageCount) * 100}%` }}
            />
          </div>

          <div className="p-5 sm:p-6">
            <BobbyGuide moment="story" size={64} className="mb-4" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-purple-600">
                  {ar ? currentChapter.titleAr : currentChapter.titleEn} ({chapterIdx + 1}/{activeStory.chapters.length})
                </p>
                <p className="text-xs text-slate-500">
                  {ar ? `صفحة ${currentFlatIdx + 1} من ${totalPageCount}` : `Page ${currentFlatIdx + 1} of ${totalPageCount}`}
                  {narrState === 'playing' && (ar ? ' — جاري السرد 🔊' : ' — narrating 🔊')}
                  {narrState === 'paused' && (ar ? ' — متوقف مؤقتًا ⏸' : ' — paused ⏸')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFavorite}
                  className={`rounded-xl px-3 py-1.5 text-sm font-bold transition hover:scale-105 ${favorite ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-600'}`}
                >
                  {favorite ? '❤️' : '🤍'}
                </button>
                <button type="button" onClick={() => setFontSize((f) => Math.max(14, f - 2))} className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">
                  A-
                </button>
                <button type="button" onClick={() => setFontSize((f) => Math.min(28, f + 2))} className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => setLineHeight((lh) => (lh === 1.9 ? 2.3 : 1.9))}
                  className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700"
                >
                  ↕️
                </button>
              </div>
            </div>

            {/* story text with karaoke highlight */}
            <div className="relative my-5 overflow-hidden rounded-2xl bg-gradient-to-b from-amber-50/80 to-orange-50/60 p-6 text-center shadow-inner sm:p-8">
              {currentPage.illustrationImage ? (
                <img
                  key={`${chapterIdx}-${pageIdx}`}
                  src={currentPage.illustrationImage}
                  alt={ar ? currentChapter.titleAr : currentChapter.titleEn}
                  loading="lazy"
                  className="mx-auto mb-5 aspect-[4/3] w-full max-w-xl rounded-2xl object-cover shadow-md animate-pop"
                />
              ) : (
                currentPage.illustrationEmoji && (
                  <div key={`${chapterIdx}-${pageIdx}`} className="mb-4 text-6xl animate-pop drop-shadow">
                    {currentPage.illustrationEmoji}
                  </div>
                )
              )}
              <p dir={ar ? 'rtl' : 'ltr'} style={{ fontSize, lineHeight }} className="text-slate-800">
                {words.map((w, i) => (
                  <span
                    key={`${w.start}`}
                    className={`transition-colors duration-150 ${
                      i === activeWordIdx ? 'rounded-lg bg-amber-300/90 px-1 text-slate-900' : ''
                    }`}
                  >
                    {w.text}{' '}
                  </span>
                ))}
              </p>
            </div>

            {/* narration controls */}
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-slate-50 p-3">
              <button
                type="button"
                onClick={playWholeStory}
                disabled={narrState === 'playing' || narrState === 'paused' || narrState === 'loading'}
                className="rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 px-5 py-2.5 text-sm font-extrabold text-white shadow transition hover:scale-105 disabled:opacity-40"
              >
                📖 {ar ? 'اقرأ لي القصة' : 'Read Whole Story'}
              </button>
              <button
                type="button"
                onClick={playPage}
                disabled={narrState === 'playing' || narrState === 'paused' || narrState === 'loading'}
                className="rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-purple-700 shadow-sm ring-1 ring-purple-200 transition hover:bg-purple-50 disabled:opacity-40"
              >
                🔊 {ar ? 'هذه الصفحة' : 'This Page'}
              </button>
              {narrState === 'playing' && (
                <button type="button" onClick={togglePause} className="rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow">
                  ⏸ {ar ? 'إيقاف مؤقت' : 'Pause'}
                </button>
              )}
              {narrState === 'paused' && (
                <button type="button" onClick={togglePause} className="rounded-2xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow">
                  ▶️ {ar ? 'استكمال' : 'Resume'}
                </button>
              )}
              {(narrState === 'playing' || narrState === 'paused' || narrState === 'loading') && (
                <button type="button" onClick={stopNarration} className="rounded-2xl bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700">
                  ⏹️ {ar ? 'توقف' : 'Stop'}
                </button>
              )}
              {narrState === 'loading' && (
                <span className="text-sm font-bold text-purple-700" role="status">⏳ {ar ? 'جاري تجهيز الصوت…' : 'Preparing audio…'}</span>
              )}
              <button type="button" onClick={replayNarration} aria-label={ar ? 'إعادة القراءة من البداية' : 'Replay from the start'}
                className="rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-purple-700 shadow-sm ring-1 ring-purple-200 transition hover:bg-purple-50">
                ↻ {ar ? 'إعادة' : 'Replay'}
              </button>
              <button type="button" onClick={toggleNarrationLang} aria-label={ar ? 'القراءة بالإنجليزية' : 'Read in Arabic'}
                className="rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-purple-700 shadow-sm ring-1 ring-purple-200 transition hover:bg-purple-50">
                {ar ? 'EN 🇬🇧' : 'عربي 🇪🇬'}
              </button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="rounded-xl bg-white px-2 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-200"
                aria-label={ar ? 'السرعة' : 'Speed'}
              >
                <option value={0.75}>🐢 0.75x</option>
                <option value={1}>🙂 1x</option>
                <option value={1.25}>🐇 1.25x</option>
                <option value={1.5}>🚀 1.5x</option>
              </select>
              <div className="flex items-center gap-1.5" title={ar ? 'مستوى الصوت' : 'Volume'}>
                <span className="text-sm">{volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-20"
                  aria-label={ar ? 'مستوى الصوت' : 'Volume'}
                />
              </div>
            </div>

            {voiceError && (
              <div role="alert" className="mb-4 rounded-2xl bg-amber-50 p-3 text-center text-sm font-bold text-amber-800 ring-1 ring-amber-200">
                {voiceError}{' '}
                <button type="button" onClick={replayNarration} className="underline">
                  {ar ? 'حاول مرة أخرى' : 'Try again'}
                </button>
              </div>
            )}

            {!ttsSupported && (
              <div className="mb-4 rounded-2xl bg-amber-50 p-3 text-center text-xs font-bold text-amber-800">
                {ar
                  ? 'جهازك لا يدعم تشغيل الصوت — سيتم تشغيل المقاطع الصوتية المرفقة بدلًا منه.'
                  : 'Your device cannot play web audio — attached audio clips will play instead.'}
              </div>
            )}

            {celebrate && (
              <div className="pointer-events-none fixed inset-x-0 top-1/3 z-40 flex justify-center gap-3 text-4xl">
                <span className="animate-float">🎉</span>
                <span className="animate-float-delayed">⭐</span>
                <span className="animate-float">🎊</span>
              </div>
            )}

            {completedMsg && (
              <div className="mb-4 rounded-2xl bg-emerald-50 p-3 text-center font-bold text-emerald-700">{completedMsg}</div>
            )}

            {funFact && (
              <div className="mb-4 rounded-2xl border border-sky-100 bg-sky-50 p-4 text-center">
                <p className="text-sm font-extrabold text-sky-800">💡 {ar ? funFact.ar : funFact.en}</p>
                <p className="mt-1 text-[11px] font-semibold text-sky-600">{ar ? 'شاركها مع أصدقائك غدًا!' : 'Share it with your friends tomorrow!'}</p>
              </div>
            )}

            {/* navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={chapterIdx === 0 && pageIdx === 0}
                  onClick={goPrev}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-40"
                >
                  {ar ? '← السابق' : '← Previous'}
                </button>
                <button
                  type="button"
                  disabled={chapterIdx === activeStory.chapters.length - 1 && pageIdx === currentChapter.pages.length - 1}
                  onClick={goNext}
                  className="rounded-xl bg-orange-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-orange-800 disabled:opacity-40"
                >
                  {ar ? 'التالي →' : 'Next →'}
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCompleteStory}
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  ✅ {ar ? 'أنهيت القصة' : 'Complete Story'}
                </button>
                {activeStory.quizId && currentFlatIdx === totalPageCount - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      stopNarration();
                      openQuiz(activeStory.quizId!);
                    }}
                    className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-purple-700"
                  >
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
