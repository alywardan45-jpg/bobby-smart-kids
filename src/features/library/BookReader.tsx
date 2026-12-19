import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BobbyMascot, Button, ConfettiBurst, HeartIcon, IconButton, PageDots, ReaderControls, Toast } from '../../components/ui';
import { db } from '../../database/db';
import { awardPointsAndCheckAchievements } from '../../engines/rewards';
import { useAppStore } from '../../store/useAppStore';
import type { Book, ReadingProgress } from '../../types/models';
import { localizeDigits } from '../../utils/digits';
import { playClickSound, playPageTurnSound, playSuccessChime } from '../../utils/sound';
import { ReaderSettingsSheet } from './components/ReaderSettingsSheet';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface BookReaderProps {
  book: Book;
  initialProgress?: ReadingProgress;
  onClose: () => void;
  onProgressUpdated: (progress: ReadingProgress) => void;
  onOpenNextBook?: () => void;
}

export default function BookReader({
  book,
  initialProgress,
  onClose,
  onProgressUpdated,
  onOpenNextBook,
}: BookReaderProps) {
  const {
    lang,
    activeChild,
    readerMode,
    fontScale,
    soundMuted,
    autoRead,
    wordMode,
    speechPrefs,
    setReaderMode,
    setFontScale,
    setSoundMuted,
    setAutoRead,
    setWordMode,
    setSpeechRate,
    setSpeechVoice,
    refreshChild,
  } = useAppStore();

  const ar = lang === 'ar';
  const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const pages = ar ? book.contentAr : book.contentEn;
  const totalPages = Math.max(1, pages.length);

  const [pageIndex, setPageIndex] = useState(() => {
    const saved = initialProgress?.currentPageIndex ?? 0;
    return Math.min(Math.max(0, saved), totalPages - 1);
  });
  const [favorite, setFavorite] = useState(initialProgress?.favorite ?? false);
  const [completed, setCompleted] = useState(initialProgress?.completed ?? false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [showCompletionOverlay, setShowCompletionOverlay] = useState(false);
  const [earnedStarsNow, setEarnedStarsNow] = useState(false);
  const [resumeToast, setResumeToast] = useState(
    Boolean(initialProgress && !initialProgress.completed && initialProgress.currentPageIndex > 0)
  );
  const [turn, setTurn] = useState<{ dir: 'next' | 'prev'; nonce: number } | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [sentenceHighlight, setSentenceHighlight] = useState(false);
  const [starCount, setStarCount] = useState(0);
  const completionTitleId = useId();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const starSourceRef = useRef<HTMLSpanElement | null>(null);

  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const boundarySeen = useRef(false);
  const boundaryTimer = useRef<number | null>(null);
  const prevPageIndex = useRef(pageIndex);
  const isSpeakingRef = useRef(isSpeaking);
  isSpeakingRef.current = isSpeaking;

  const speechPref = speechPrefs[lang];
  const speechRate = speechPref.rate;
  const savedVoiceURI = speechPref.voiceURI;

  const currentText = pages[pageIndex] ?? '';
  const words = useMemo(() => currentText.split(/(\s+)/), [currentText]);
  const isLastPage = pageIndex === totalPages - 1;

  // ---- Tap a word to hear it + mini dictionary ----
  const [focusWord, setFocusWord] = useState(0);
  const [dictEntry, setDictEntry] = useState<{ word: string; meaning: string } | null>(null);
  const dictCache = useRef<{ lang: 'ar' | 'en'; data: Record<string, string> } | null>(null);
  const longPressTimer = useRef<number | null>(null);
  const longPressFired = useRef(false);
  const paragraphRef = useRef<HTMLParagraphElement | null>(null);

  // Roving focus starts on the first real word of each page.
  useEffect(() => {
    setFocusWord(Math.max(0, words.findIndex((word) => word.trim())));
  }, [pageIndex, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const speakWord = (word: string) => {
    if (!speechAvailable || !word.trim()) return;
    // Tapping a word stops the page narration; it never resumes by itself.
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = ar ? 'ar-SA' : 'en-US';
    utterance.rate = speechRate;
    const selectedVoice = savedVoiceURI
      ? voices.find((voice) => voice.voiceURI === savedVoiceURI)
      : undefined;
    if (selectedVoice) utterance.voice = selectedVoice;
    window.speechSynthesis.speak(utterance);
  };

  const openDictionary = async (rawWord: string) => {
    const clean = rawWord.replace(/[^\p{L}\p{N}]/gu, '');
    if (!clean) return;
    const langKey: 'ar' | 'en' = ar ? 'ar' : 'en';
    if (!dictCache.current || dictCache.current.lang !== langKey) {
      let data: Record<string, string> = {};
      try {
        const res = await fetch(`./content/dictionary.${langKey}.json`);
        if (res.ok) data = (await res.json()) as Record<string, string>;
      } catch {
        /* offline without a cached dictionary: keep it empty */
      }
      dictCache.current = { lang: langKey, data };
    }
    const meaning = dictCache.current.data[clean];
    setDictEntry({
      word: clean,
      meaning: meaning ?? (ar ? 'مفيش معنى مبسّط للكلمة دي لسه.' : 'No simple meaning for this word yet.'),
    });
  };

  const cancelLongPress = () => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const startLongPress = (word: string) => {
    longPressFired.current = false;
    cancelLongPress();
    longPressTimer.current = window.setTimeout(() => {
      longPressFired.current = true;
      void openDictionary(word);
    }, 500);
  };

  const handleWordClick = (word: string) => {
    if (longPressFired.current) {
      // The long press already opened the dictionary: do not also speak.
      longPressFired.current = false;
      return;
    }
    speakWord(word);
  };

  const handleWordKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      speakWord(words[index]);
      return;
    }
    const forward = ar ? 'ArrowLeft' : 'ArrowRight';
    const backward = ar ? 'ArrowRight' : 'ArrowLeft';
    if (event.key !== forward && event.key !== backward) return;
    event.preventDefault();
    const step = event.key === forward ? 1 : -1;
    let next = index + step;
    while (next > 0 && next < words.length && !words[next].trim()) next += step;
    next = Math.max(0, Math.min(words.length - 1, next));
    setFocusWord(next);
    window.requestAnimationFrame(() => {
      paragraphRef.current?.querySelector<HTMLElement>(`[data-i="${next}"]`)?.focus();
    });
  };

  const clearBoundaryTimer = () => {
    if (boundaryTimer.current !== null) {
      window.clearTimeout(boundaryTimer.current);
      boundaryTimer.current = null;
    }
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    clearBoundaryTimer();
    boundarySeen.current = false;
    setSentenceHighlight(false);
    setIsSpeaking(false);
    setActiveWordIndex(null);
  };

  // Apply age palette while reading this book & clean up speech on unmount
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.age = book.ageGroup;
    }
    return () => {
      stopSpeech();
    };
  }, [book.ageGroup]);

  // Voices arrive asynchronously in most browsers
  useEffect(() => {
    if (!speechAvailable) return;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices());
    load();
    synth.onvoiceschanged = load;
    return () => {
      synth.onvoiceschanged = null;
    };
  }, [speechAvailable]);

  // Auto-read: after the page-turn animation, start the new page (never the last).
  // A second turn cancels the pending timer through the effect cleanup.
  useEffect(() => {
    const changed = prevPageIndex.current !== pageIndex;
    prevPageIndex.current = pageIndex;
    if (!changed || !autoRead || isLastPage || !speechAvailable || !currentText) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reduced
      ? 200
      : window.matchMedia('(min-width: 768px)').matches
        ? 400
        : 250;
    const timer = window.setTimeout(() => {
      if (isSpeakingRef.current) return;
      toggleSpeak();
    }, delay);
    return () => window.clearTimeout(timer);
    // Only page turns should trigger this; toggleSpeak is intentionally excluded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIndex]);

  // Star count-up (600ms). Reduced motion jumps straight to the final number.
  useEffect(() => {
    if (!showCompletionOverlay) return;
    if (!earnedStarsNow) {
      setStarCount(0);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStarCount(15);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 600);
      setStarCount(Math.round(15 * progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [showCompletionOverlay, earnedStarsNow]);

  // Flying star (FLIP): measure the real element positions at animation time,
  // so the header counter is hit correctly on mobile and desktop alike.
  useEffect(() => {
    if (!showCompletionOverlay || !earnedStarsNow) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => {
      const source = starSourceRef.current;
      // The app header is unmounted in full-screen reading, so the overlay
      // carries its own counter chip as a fallback target.
      const target =
        document.getElementById('bobby-star-counter') ??
        document.getElementById('completion-star-target');
      if (!source || !target) return; // counter not rendered: skip silently
      const from = source.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (from.width === 0 || to.width === 0) return;
      const ghost = document.createElement('span');
      ghost.textContent = '⭐';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.style.cssText = `position:fixed;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;display:flex;align-items:center;justify-content:center;font-size:${Math.min(from.width, 40)}px;pointer-events:none;z-index:70;`;
      document.body.appendChild(ghost);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const flight = ghost.animate(
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.45)`, opacity: 0.85 },
        ],
        { duration: 750, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' },
      );
      flight.onfinish = () => {
        ghost.remove();
        target.classList.add('star-received');
        window.setTimeout(() => target.classList.remove('star-received'), 650);
      };
    }, 250);
    return () => window.clearTimeout(timer);
  }, [showCompletionOverlay, earnedStarsNow]);

  // Completion dialog: initial focus, focus trap, Escape returns to the library.
  useEffect(() => {
    if (!showCompletionOverlay) return;
    const node = overlayRef.current;
    const restore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusable = () =>
      node ? Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)) : [];
    (document.getElementById('completion-primary-action') ?? getFocusable()[0])?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      restore?.focus();
    };
  }, [showCompletionOverlay, onClose]);

  const saveProgress = async (nextPage: number, nextFav: boolean, nextCompleted: boolean) => {
    if (!activeChild) return;
    const id = `${activeChild.id}_book_${book.id}`;
    const record: ReadingProgress = {
      id,
      childId: activeChild.id,
      itemType: 'book',
      itemId: book.id,
      currentChapterIndex: 0,
      currentPageIndex: nextPage,
      completed: nextCompleted,
      favorite: nextFav,
      lastReadAt: Date.now(),
    };
    await db.readingProgress.put(record);
    onProgressUpdated(record);
  };

  const goToPage = (next: number) => {
    const clamped = Math.min(Math.max(0, next), totalPages - 1);
    if (clamped === pageIndex) return;
    stopSpeech();
    playPageTurnSound();
    setTurn((t) => ({
      dir: clamped > pageIndex ? 'next' : 'prev',
      nonce: (t?.nonce ?? 0) + 1,
    }));
    setPageIndex(clamped);
    void saveProgress(clamped, favorite, completed);
  };

  // Keyboard navigation (RTL aware)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (settingsOpen || showCompletionOverlay) return;
      if (e.key === 'Escape') {
        stopSpeech();
        onClose();
      } else if (e.key === 'ArrowRight') {
        goToPage(ar ? pageIndex - 1 : pageIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        goToPage(ar ? pageIndex + 1 : pageIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ar, pageIndex, settingsOpen, showCompletionOverlay]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current) return;
    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;
    pointerStart.current = null;
    // Horizontal intent only, so vertical text scrolling never turns the page.
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
    // Swipe left advances in LTR; swipe right advances in RTL.
    const forward = ar ? dx > 0 : dx < 0;
    goToPage(forward ? pageIndex + 1 : pageIndex - 1);
  };

  const toggleFavorite = () => {
    playClickSound();
    const nextFav = !favorite;
    setFavorite(nextFav);
    void saveProgress(pageIndex, nextFav, completed);
  };

  const toggleSpeak = () => {
    if (!speechAvailable) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    if (!currentText) return;
    window.speechSynthesis.cancel();
    clearBoundaryTimer();
    boundarySeen.current = false;
    setSentenceHighlight(false);
    const utterance = new SpeechSynthesisUtterance(currentText);
    utterance.lang = ar ? 'ar-SA' : 'en-US';
    utterance.rate = speechRate;
    const selectedVoice = savedVoiceURI
      ? voices.find((v) => v.voiceURI === savedVoiceURI)
      : undefined;
    if (selectedVoice) utterance.voice = selectedVoice;

    // Map character index to word index for live word highlighting
    utterance.onboundary = (event) => {
      boundarySeen.current = true;
      setSentenceHighlight(false);
      clearBoundaryTimer();
      if (event.name !== 'word') return;
      let cursor = 0;
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        if (event.charIndex >= cursor && event.charIndex < cursor + w.length) {
          if (w.trim().length > 0) setActiveWordIndex(i);
          break;
        }
        cursor += w.length;
      }
    };
    const resetHighlight = () => {
      clearBoundaryTimer();
      boundarySeen.current = false;
      setSentenceHighlight(false);
      setIsSpeaking(false);
      setActiveWordIndex(null);
    };
    utterance.onend = resetHighlight;
    utterance.onerror = resetHighlight;
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);

    // Fallback when the engine never emits boundary events: highlight the
    // whole page text instead of a single word.
    boundaryTimer.current = window.setTimeout(() => {
      if (!boundarySeen.current) setSentenceHighlight(true);
    }, 900);
  };

  const handleFinishBook = async () => {
    stopSpeech();
    playSuccessChime();
    const wasAlreadyCompleted = completed;
    if (!wasAlreadyCompleted && activeChild) {
      await awardPointsAndCheckAchievements(activeChild.id, 15, 'first_story');
      await refreshChild();
      setEarnedStarsNow(true);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(10);
      }
    } else {
      setEarnedStarsNow(false);
    }
    setCompleted(true);
    setShowCompletionOverlay(true);
    await saveProgress(pageIndex, favorite, true);
  };

  const title = ar ? book.titleAr : book.titleEn;

  return (
    <div
      data-age={book.ageGroup}
      className="fixed inset-0 z-40 flex flex-col overflow-hidden"
      style={{
        height: '100dvh',
        backgroundColor: 'var(--shelf-50)',
        color: 'var(--r-ink)',
      }}
    >
      {/* Top Reader Bar (56px) */}
      <header
        className="bobby-glass z-20 flex shrink-0 items-center justify-between gap-2"
        style={{
          height: '56px',
          paddingInline: 'var(--space-3)',
          backgroundColor: 'var(--surface)',
          borderBlockEnd: '1px solid var(--line)',
        }}
      >
        <IconButton
          label={ar ? 'رجوع للمكتبة' : 'Back to library'}
          onClick={() => {
            stopSpeech();
            onClose();
          }}
        >
          <span className="icon-dir inline-block text-lg">←</span>
        </IconButton>

        <h1
          tabIndex={-1}
          className="flex-1 truncate text-center"
          style={{
            fontSize: 'var(--fs-sm)',
            fontWeight: 800,
            color: 'var(--ink)',
          }}
        >
          {title}
        </h1>

        <div className="flex items-center gap-1.5">
          <IconButton
            label={
              ar
                ? favorite
                  ? 'إزالة من المفضلة'
                  : 'أضف للمفضلة'
                : favorite
                  ? 'Remove from favorites'
                  : 'Add to favorites'
            }
            active={favorite}
            onClick={toggleFavorite}
            style={{ borderColor: favorite ? 'var(--heart-700)' : undefined }}
          >
            <HeartIcon filled={favorite} />
          </IconButton>
          <IconButton
            label={ar ? 'إعدادات القراءة' : 'Reading settings'}
            active={settingsOpen}
            onClick={() => setSettingsOpen(true)}
          >
            ⚙️
          </IconButton>
        </div>
      </header>

      {/* Main Reading Stage (Mobile vertical / Tablet+ Desktop spread) */}
      <main
        className="flex flex-1 flex-col items-center justify-center overflow-y-auto md:p-6"
        style={{
          paddingBlockEnd: 'calc(104px + env(safe-area-inset-bottom))',
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div
          key={`${pageIndex}-${turn?.nonce ?? 'initial'}`}
          className={`book-page-spread flex w-full max-w-5xl flex-1 flex-col overflow-hidden md:flex-initial md:flex-row ${
            turn ? `reader-turn reader-turn-${turn.dir}` : ''
          }`}
          style={{
            minHeight: 'min(70vh, 620px)',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--r-bg)',
            border: '1px solid var(--line)',
          }}
        >
          {/* Scene Illustration Page */}
          <div
            className="relative flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden md:aspect-auto md:w-1/2"
            style={{
              background: 'linear-gradient(155deg, var(--shelf-100), var(--shelf-300))',
              margin: '0',
            }}
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 400 300"
              preserveAspectRatio="xMidYMid slice"
              style={{ opacity: 0.45 }}
            >
              <circle cx="320" cy="60" r="28" fill="var(--sun)" />
              <circle cx="80" cy="90" r="4" fill="var(--white)" />
              <circle cx="140" cy="50" r="3" fill="var(--white)" />
              <circle cx="260" cy="240" r="5" fill="var(--white)" />
              <path
                d="M20 260 Q110 210 210 250 T400 245 L400 300 L0 300 Z"
                fill="var(--surface)"
                opacity="0.35"
              />
            </svg>

            <div className="relative z-10 flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="animate-float"
                style={{ fontSize: 'clamp(4.5rem, 11vw, 7rem)', lineHeight: 1 }}
              >
                {book.coverEmoji}
              </span>
              <span
                style={{
                  fontSize: 'var(--fs-xs)',
                  fontWeight: 800,
                  // --shelf-700 follows the age palette (mint-700 is only 4.44:1
                  // on white): ink keeps AA at every shelf.
                  color: 'var(--ink)',
                  backgroundColor: 'var(--surface)',
                  padding: 'var(--space-1) var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {ar ? `صفحة ${pageIndex + 1} من ${totalPages}` : `Page ${pageIndex + 1} of ${totalPages}`}
              </span>
            </div>
          </div>

          {/* Center Spine Seam (Desktop/Tablet spread only) */}
          <div aria-hidden="true" className="book-spread-spine hidden w-6 shrink-0 md:block" />

          {/* Text Page */}
          <div
            className="flex flex-1 flex-col justify-center overflow-y-auto"
            style={{
              backgroundColor: 'var(--r-bg)',
              color: 'var(--r-ink)',
              padding: 'var(--space-5)',
            }}
          >
            <p
              ref={paragraphRef}
              className={`reader-text mx-auto w-full ${sentenceHighlight ? 'is-reading-sentence' : ''}`}
              lang={ar ? 'ar' : 'en'}
              dir={ar ? 'rtl' : 'ltr'}
            >
              {words.map((token, idx) => {
                // Whitespace stays as a plain string: no extra inline boxes
                // between words, so Arabic letter joining is untouched.
                if (!token.trim()) return token;
                const isActive = isSpeaking && activeWordIndex === idx;
                if (!speechAvailable) {
                  return (
                    <span key={idx} data-i={idx} className={isActive ? 'is-reading' : undefined}>
                      {token}
                    </span>
                  );
                }
                return (
                  <span
                    key={idx}
                    data-i={idx}
                    className={`word-tap ${isActive ? 'is-reading' : ''}`}
                    role={wordMode ? 'button' : undefined}
                    tabIndex={wordMode ? (idx === focusWord ? 0 : -1) : undefined}
                    aria-label={
                      wordMode ? (ar ? `انطق كلمة ${token}` : `Say the word ${token}`) : undefined
                    }
                    onClick={() => handleWordClick(token)}
                    onPointerDown={() => startLongPress(token)}
                    onPointerUp={cancelLongPress}
                    onPointerLeave={cancelLongPress}
                    onPointerCancel={cancelLongPress}
                    onKeyDown={wordMode ? (event) => handleWordKeyDown(event, idx) : undefined}
                    onFocus={wordMode ? () => setFocusWord(idx) : undefined}
                  >
                    {token}
                  </span>
                );
              })}
            </p>
          </div>
        </div>
      </main>

      {/* Non-blocking Resume Toast */}
      <Toast
        open={resumeToast}
        onClose={() => setResumeToast(false)}
        bottomOffset="calc(104px + env(safe-area-inset-bottom))"
        message={ar ? `كملت من صفحة ${pageIndex + 1}` : `Resumed from page ${pageIndex + 1}`}
      />

      {/* Mini dictionary (long press on a word) */}
      {dictEntry && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={ar ? `معنى كلمة ${dictEntry.word}` : `Meaning of ${dictEntry.word}`}
          className="bobby-glass fixed inset-x-4 z-50 mx-auto flex max-w-md flex-col gap-2"
          style={{
            insetBlockEnd: 'calc(104px + env(safe-area-inset-bottom))',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--ink)',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--line)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <p style={{ fontWeight: 800, fontSize: 'var(--fs-md)' }}>💡 {dictEntry.word}</p>
            <button
              type="button"
              aria-label={ar ? 'إغلاق المعنى' : 'Close meaning'}
              onClick={() => setDictEntry(null)}
              style={{
                minWidth: 'var(--tap-min)',
                minHeight: 'var(--tap-min)',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--surface-2)',
                fontWeight: 800,
              }}
            >
              ✕
            </button>
          </div>
          <p style={{ fontSize: 'var(--fs-sm)', fontWeight: 700 }}>{dictEntry.meaning}</p>
          <button
            type="button"
            onClick={() => speakWord(dictEntry.word)}
            style={{
              minHeight: 'var(--tap-min)',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--teal-700)',
              color: 'var(--white)',
              fontWeight: 800,
              fontSize: 'var(--fs-sm)',
            }}
          >
            🔊 {ar ? 'اسمعها' : 'Hear it'}
          </button>
        </div>
      )}

      {/* Fixed Bottom Controls (bobby-glass) */}
      <footer
        className="bobby-glass fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2"
        style={{
          paddingBlockStart: 'var(--space-2)',
          paddingBlockEnd: 'calc(var(--space-3) + env(safe-area-inset-bottom))',
          paddingInline: 'var(--space-4)',
          borderStartStartRadius: '24px',
          borderStartEndRadius: '24px',
        }}
      >
        {/* Page Dots */}
        <PageDots
          total={totalPages}
          index={pageIndex}
          label={ar ? 'صفحات الكتاب' : 'Book pages'}
          lang={lang}
        />

        <ReaderControls
          lang={lang}
          speechState={!speechAvailable ? 'unavailable' : isSpeaking ? 'speaking' : 'idle'}
          isLastPage={isLastPage}
          completed={completed}
          prevDisabled={pageIndex === 0}
          nextDisabled={isLastPage}
          onPrev={() => goToPage(pageIndex - 1)}
          onNext={() => goToPage(pageIndex + 1)}
          onToggleSpeak={toggleSpeak}
          onFinish={() => void handleFinishBook()}
        />
      </footer>

      {/* Reading Settings Sheet / Popover */}
      <ReaderSettingsSheet
        open={settingsOpen}
        lang={lang}
        readerMode={readerMode}
        fontScale={fontScale}
        speechRate={speechRate}
        soundMuted={soundMuted}
        autoRead={autoRead}
        wordMode={wordMode}
        voices={voices}
        selectedVoiceUri={
          voices.some((v) => v.voiceURI === savedVoiceURI) ? savedVoiceURI : null
        }
        onClose={() => setSettingsOpen(false)}
        onChangeMode={setReaderMode}
        onChangeFontScale={setFontScale}
        onChangeRate={(rate) => setSpeechRate(lang, rate)}
        onToggleMute={() => setSoundMuted(!soundMuted)}
        onToggleAutoRead={() => setAutoRead(!autoRead)}
        onToggleWordMode={() => setWordMode(!wordMode)}
        onSelectVoice={(voiceURI) => setSpeechVoice(lang, voiceURI)}
      />

      {/* Completion Celebration Overlay */}
      {showCompletionOverlay && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={completionTitleId}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--shelf-50) 94%, transparent)',
            backdropFilter: 'blur(10px)',
          }}
        >
          {/* Screen-reader announcement */}
          <p role="status" aria-live="polite" className="sr-only">
            {earnedStarsNow
              ? ar
                ? 'كسبت ١٥ نجمة'
                : 'You earned 15 stars'
              : ar
                ? 'أحسنت! قريته قبل كده'
                : 'Great job! You already read this book'}
          </p>

          {earnedStarsNow && <ConfettiBurst />}

          {/* Star target: the header counter when mounted, this chip otherwise */}
          <div
            id="completion-star-target"
            aria-hidden="true"
            className="bobby-glass"
            style={{
              position: 'absolute',
              insetBlockStart: 'var(--space-4)',
              insetInlineEnd: 'var(--space-4)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-1)',
              padding: 'var(--space-2) var(--space-3)',
              borderRadius: 'var(--radius-pill)',
              color: 'var(--ink)',
              fontWeight: 800,
              fontSize: 'var(--fs-sm)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span>⭐</span>
            <span>{activeChild?.points ?? 0}</span>
          </div>

          <BobbyMascot mood="celebrating" size={160} />

          <h2
            id={completionTitleId}
            className="animate-pop"
            style={{
              marginBlockStart: 'var(--space-4)',
              fontSize: 'var(--fs-xl)',
              fontWeight: 800,
              color: 'var(--ink)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {earnedStarsNow ? (
              <>
                <span
                  ref={starSourceRef}
                  aria-hidden="true"
                  style={{ display: 'inline-block' }}
                >
                  ⭐
                </span>{' '}
                {ar
                  ? `+${localizeDigits(starCount, 'ar')} نجمة`
                  : `+${starCount} stars`}
              </>
            ) : ar ? (
              'أحسنت! قريته قبل كده 👏'
            ) : (
              'Awesome! Read again 👏'
            )}
          </h2>

          <p
            style={{
              marginBlockStart: 'var(--space-2)',
              fontSize: 'var(--fs-md)',
              color: 'var(--ink-muted)',
              fontWeight: 600,
            }}
          >
            {earnedStarsNow
              ? ar
                ? `رائع! أنهيت "${book.titleAr}"`
                : `You finished "${book.titleEn}"`
              : ar
                ? 'ممتاز إنك بتراجع الكتب اللي بتحبها!'
                : 'Great job revisiting a favorite book!'}
          </p>

          {!onOpenNextBook && (
            <p
              style={{
                marginBlockStart: 'var(--space-3)',
                fontSize: 'var(--fs-sm)',
                fontWeight: 800,
                color: 'var(--shelf-700)',
                backgroundColor: 'var(--shelf-100)',
                padding: 'var(--space-2) var(--space-4)',
                borderRadius: 'var(--radius-pill)',
              }}
            >
              {ar
                ? 'خلّصت كل كتب الفئة دي! 🎉 جاهز لفئة جديدة؟'
                : 'You finished every book in this category! 🎉 Ready for a new shelf?'}
            </p>
          )}

          <div
            className="flex flex-wrap items-center justify-center gap-3"
            style={{ marginBlockStart: 'var(--space-5)' }}
          >
            {onOpenNextBook && (
              <Button
                id="completion-primary-action"
                variant="primary"
                size="lg"
                onClick={onOpenNextBook}
              >
                {ar ? 'الكتاب اللي بعده 📖' : 'Next Book 📖'}
              </Button>
            )}
            <Button
              id={onOpenNextBook ? undefined : 'completion-primary-action'}
              variant="secondary"
              size="lg"
              onClick={onClose}
            >
              {ar ? 'رجوع للمكتبة' : 'Back to Library'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
