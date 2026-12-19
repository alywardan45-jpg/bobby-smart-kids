import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  AgeShelfChip,
  BobbyMascot,
  BookCover,
  Button,
  CategoryChip,
  EmptyState,
  SkeletonGrid,
  StatCard,
} from '../../components/ui';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';
import type { AgeGroup, Book, ReadingProgress, Story } from '../../types/models';
import { localizeDigits } from '../../utils/digits';
import { playClickSound } from '../../utils/sound';
import { LibraryHero } from './components/LibraryHero';
import { progressKey, storyBadge } from './progressKey';

// Reader is a full-screen experience: load it on demand, not with the library.
const BookReader = lazy(() => import('./BookReader'));

const PAGE_SIZE = 24;

export default function LibraryView() {
  const { lang, openStory, activeChild, setReaderOpen } = useAppStore();
  const ar = lang === 'ar';

  const [stories, setStories] = useState<Story[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, ReadingProgress>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [ageFilter, setAgeFilter] = useState<AgeGroup | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const fetchLibrary = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [st, bk] = await Promise.all([db.stories.toArray(), db.books.toArray()]);
      setStories(st);
      setBooks(bk);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchLibrary();
  }, []);

  useEffect(() => {
    if (!activeChild) return;
    db.readingProgress
      .where('childId')
      .equals(activeChild.id)
      .toArray()
      .then((rows) => {
        const map: Record<string, ReadingProgress> = {};
        for (const r of rows) {
          // Books and stories share the table: key by type so ids never collide.
          map[progressKey(r.itemType, r.itemId)] = r;
        }
        setProgressMap(map);
      });
  }, [activeChild]);

  // Debounce search by 250ms
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim().toLowerCase());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, ageFilter, categoryFilter, favoritesOnly]);

  // Sync readerOpen state with AppShell (hides BottomNav/TopBar during reading)
  useEffect(() => {
    setReaderOpen(Boolean(activeBook));
    return () => setReaderOpen(false);
  }, [activeBook, setReaderOpen]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      if (ageFilter !== 'all' && b.ageGroup !== ageFilter) return;
      if (b.category) set.add(b.category);
    });
    return ['all', ...Array.from(set)];
  }, [books, ageFilter]);

  const filteredBooks = useMemo(
    () =>
      books.filter((b) => {
        if (ageFilter !== 'all' && b.ageGroup !== ageFilter) return false;
        if (categoryFilter !== 'all' && b.category !== categoryFilter) return false;
        if (favoritesOnly && !progressMap[progressKey('book', b.id)]?.favorite) return false;
        if (search) {
          const hitAr = b.titleAr.toLowerCase().includes(search);
          const hitEn = b.titleEn.toLowerCase().includes(search);
          const hitCat = b.category.toLowerCase().includes(search);
          if (!hitAr && !hitEn && !hitCat) return false;
        }
        return true;
      }),
    [books, search, ageFilter, categoryFilter, favoritesOnly, progressMap]
  );

  const visibleBooks = filteredBooks.slice(0, visibleCount);
  const completedCount = useMemo(
    () => Object.values(progressMap).filter((p) => p.itemType === 'book' && p.completed).length,
    [progressMap]
  );

  const resumeBook = useMemo(() => {
    const inProgress = Object.values(progressMap)
      .filter((p) => p.itemType === 'book' && !p.completed && p.currentPageIndex > 0)
      .sort((a, b) => b.lastReadAt - a.lastReadAt)[0];
    if (!inProgress) return null;
    return books.find((b) => b.id === inProgress.itemId) ?? null;
  }, [progressMap, books]);

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    ageFilter !== 'all' ||
    categoryFilter !== 'all' ||
    favoritesOnly;

  const clearFilters = () => {
    playClickSound();
    setSearchInput('');
    setSearch('');
    setAgeFilter('all');
    setCategoryFilter('all');
    setFavoritesOnly(false);
  };

  const handleToggleFavorite = async (book: Book) => {
    if (!activeChild) return;
    playClickSound();
    const id = `${activeChild.id}_book_${book.id}`;
    const existing = progressMap[progressKey('book', book.id)];
    const nextFav = !(existing?.favorite ?? false);
    const updated: ReadingProgress = {
      id,
      childId: activeChild.id,
      itemType: 'book',
      itemId: book.id,
      currentChapterIndex: existing?.currentChapterIndex ?? 0,
      currentPageIndex: existing?.currentPageIndex ?? 0,
      completed: existing?.completed ?? false,
      favorite: nextFav,
      lastReadAt: Date.now(),
    };
    await db.readingProgress.put(updated);
    setProgressMap((prev) => ({ ...prev, [progressKey('book', book.id)]: updated }));
  };

  const handleOpenBook = (book: Book) => {
    playClickSound();
    setActiveBook(book);
  };

  const handleHeroCta = () => {
    if (resumeBook) {
      handleOpenBook(resumeBook);
    } else if (filteredBooks.length > 0) {
      handleOpenBook(filteredBooks[0]);
    } else if (books.length > 0) {
      handleOpenBook(books[0]);
    }
  };

  if (activeBook) {
    const nextUnread =
      books.find(
        (b) =>
          b.id !== activeBook.id &&
          b.ageGroup === activeBook.ageGroup &&
          b.category === activeBook.category &&
          !progressMap[progressKey('book', b.id)]?.completed
      ) ?? null;

    return (
      <Suspense
        fallback={
          <div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-3"
            style={{ backgroundColor: 'var(--shelf-50)', color: 'var(--ink)' }}
            role="status"
            aria-live="polite"
          >
            <BobbyMascot mood="reading" size={120} />
            <p style={{ fontWeight: 800, fontSize: 'var(--fs-sm)' }}>
              {ar ? 'بجهّز الكتاب...' : 'Opening the book...'}
            </p>
          </div>
        }
      >
        <BookReader
          key={activeBook.id}
          book={activeBook}
          initialProgress={progressMap[progressKey('book', activeBook.id)]}
          onClose={() => setActiveBook(null)}
          onProgressUpdated={(prog) =>
            setProgressMap((prev) => ({ ...prev, [progressKey('book', prog.itemId)]: prog }))
          }
          onOpenNextBook={nextUnread ? () => setActiveBook(nextUnread) : undefined}
        />
      </Suspense>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <LibraryHero
        lang={lang}
        childName={activeChild?.name ?? (ar ? 'بطل' : 'Friend')}
        resumeBook={resumeBook}
        resumeProgress={resumeBook ? progressMap[progressKey('book', resumeBook.id)] : undefined}
        onCtaClick={handleHeroCta}
      />

      {/* Stats Bar (3 compact cards) */}
      <section
        aria-label={ar ? 'إحصائيات القراءة' : 'Reading stats'}
        className="grid grid-cols-3 gap-3 sm:gap-4"
      >
        <StatCard
          icon="📚"
          value={completedCount}
          label={ar ? 'كتب مقروءة' : 'Books Read'}
          accentVar="--mint-100"
        />
        <StatCard
          icon="⭐"
          value={activeChild?.points ?? 0}
          label={ar ? 'نجوم' : 'Stars'}
          accentVar="--peach-100"
        />
        <StatCard
          icon="🔥"
          value={activeChild?.streakDays ?? 0}
          label={ar ? 'أيام متتالية' : 'Day Streak'}
          accentVar="--lav-100"
        />
      </section>

      {/* Search & Filters */}
      <section
        aria-label={ar ? 'البحث والتصفية' : 'Search and filters'}
        className="space-y-4"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-4)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {/* Search Input */}
        <div role="search" className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-4 flex items-center"
            style={{ color: 'var(--ink-muted)', fontSize: '1.05rem' }}
          >
            🔍
          </span>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={ar ? 'دوّر على قصة…' : 'Search for a book…'}
            aria-label={ar ? 'بحث في الكتب' : 'Search books'}
            className="w-full"
            style={{
              height: '52px',
              paddingInlineStart: '44px',
              paddingInlineEnd: searchInput ? '48px' : '18px',
              borderRadius: 'var(--radius-pill)',
              border: '2px solid var(--line)',
              backgroundColor: 'var(--surface-2)',
              color: 'var(--ink)',
              fontSize: 'var(--fs-sm)',
              fontWeight: 600,
            }}
          />
          {searchInput && (
            <button
              type="button"
              aria-label={ar ? 'مسح البحث' : 'Clear search'}
              onClick={() => setSearchInput('')}
              className="absolute end-1 flex items-center justify-center"
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-pill)',
                color: 'var(--ink-muted)',
                fontWeight: 800,
              }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Age Shelves */}
        <div className="nav-scroll flex items-center gap-2 overflow-x-auto pb-1">
          <AgeShelfChip
            age="all"
            label={ar ? 'الكل' : 'All'}
            active={ageFilter === 'all'}
            onClick={() => {
              setAgeFilter('all');
              setCategoryFilter('all');
            }}
          />
          <AgeShelfChip
            age="4-6"
            label={ar ? '٤-٦ سنين' : '4-6 yrs'}
            active={ageFilter === '4-6'}
            onClick={() => {
              setAgeFilter('4-6');
              setCategoryFilter('all');
            }}
          />
          <AgeShelfChip
            age="7-9"
            label={ar ? '٧-٩ سنين' : '7-9 yrs'}
            active={ageFilter === '7-9'}
            onClick={() => {
              setAgeFilter('7-9');
              setCategoryFilter('all');
            }}
          />
          <AgeShelfChip
            age="10-12"
            label={ar ? '١٠-١٢ سنة' : '10-12 yrs'}
            active={ageFilter === '10-12'}
            onClick={() => {
              setAgeFilter('10-12');
              setCategoryFilter('all');
            }}
          />
          <button
            type="button"
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly((v) => !v)}
            className="inline-flex shrink-0 items-center gap-2 font-extrabold"
            style={{
              minHeight: '56px',
              paddingInline: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: favoritesOnly ? 'var(--heart)' : 'var(--surface-2)',
              color: 'var(--ink)',
              border: `2px solid ${favoritesOnly ? 'var(--heart)' : 'var(--line)'}`,
              fontSize: 'var(--fs-sm)',
            }}
          >
            <span aria-hidden="true">❤️</span>
            <span>{ar ? 'المفضلة' : 'Favorites'}</span>
          </button>
        </div>

        {/* Category Chips (horizontal snap scroll) */}
        {categories.length > 1 && (
          <div
            className="nav-scroll flex items-center gap-2 overflow-x-auto pb-1"
            style={{ scrollSnapType: 'x proximity' }}
          >
            {categories.map((cat) => (
              <CategoryChip
                key={cat}
                label={cat === 'all' ? (ar ? 'كل التصنيفات' : 'All Topics') : cat}
                active={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
              />
            ))}
          </div>
        )}

        {/* Counter & Clear Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            aria-live="polite"
            style={{ fontSize: 'var(--fs-xs)', fontWeight: 800, color: 'var(--ink-muted)' }}
          >
            {ar
              ? `${filteredBooks.length} كتاب`
              : `${filteredBooks.length} books`}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              style={{
                minHeight: '36px',
                paddingInline: 'var(--space-3)',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--surface-2)',
                color: 'var(--shelf-700)',
                fontSize: 'var(--fs-xs)',
                fontWeight: 800,
              }}
            >
              {ar ? 'مسح الفلاتر ✕' : 'Clear filters ✕'}
            </button>
          )}
        </div>
      </section>

      {/* Illustrated Stories Shelf */}
      {stories.length > 0 && !search && !favoritesOnly && categoryFilter === 'all' && (
        <section>
          <h2
            style={{
              fontSize: 'var(--fs-lg)',
              fontWeight: 800,
              color: 'var(--ink)',
              marginBlockEnd: 'var(--space-3)',
            }}
          >
            📖 {ar ? 'القصص المصورة' : 'Illustrated Stories'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stories
              .filter((s) => ageFilter === 'all' || s.ageGroup === ageFilter)
              .map((s) => {
                const totalPages = Math.max(
                  1,
                  s.chapters.reduce((sum, chapter) => sum + chapter.pages.length, 0),
                );
                const badge = storyBadge(progressMap[progressKey('story', s.id)], totalPages);
                const title = ar ? s.titleAr : s.titleEn;
                const statusLabel =
                  badge.state === 'completed'
                    ? ar
                      ? 'مكتملة'
                      : 'completed'
                    : badge.state === 'reading'
                      ? ar
                        ? `وصلت لصفحة ${localizeDigits(badge.pageNumber, lang)} من ${localizeDigits(totalPages, lang)}`
                        : `reached page ${badge.pageNumber} of ${totalPages}`
                      : ar
                        ? 'جديدة'
                        : 'new';
                return (
                  <button
                    key={s.id}
                    type="button"
                    data-age={s.ageGroup}
                    aria-label={`${title}، ${statusLabel}`}
                    onClick={() => {
                      playClickSound();
                      openStory(s.id);
                    }}
                    className="group overflow-hidden text-start"
                    style={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--line)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    {s.coverImage ? (
                      <div className="h-36 w-full overflow-hidden" style={{ backgroundColor: 'var(--shelf-50)' }}>
                        <img
                          src={s.coverImage}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div
                        className="flex h-36 w-full items-center justify-center text-5xl"
                        style={{ backgroundColor: 'var(--shelf-100)' }}
                      >
                        {s.coverEmoji}
                      </div>
                    )}
                    <div style={{ padding: 'var(--space-4)' }}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 style={{ fontWeight: 800, fontSize: 'var(--fs-sm)', color: 'var(--ink)' }}>
                          {title}
                        </h3>
                        {badge.state === 'completed' && (
                          <span
                            className="inline-flex shrink-0 items-center gap-1"
                            style={{
                              padding: '2px var(--space-2)',
                              borderRadius: 'var(--radius-pill)',
                              backgroundColor: 'var(--mint-700)',
                              color: 'var(--white)',
                              fontSize: 'var(--fs-xs)',
                              fontWeight: 800,
                            }}
                          >
                            ✓ {ar ? 'مكتملة' : 'Done'}
                          </span>
                        )}
                      </div>
                      <p
                        className="line-clamp-2"
                        style={{
                          marginBlockStart: 'var(--space-1)',
                          fontSize: 'var(--fs-xs)',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {ar ? s.descriptionAr : s.descriptionEn}
                      </p>
                      {badge.state === 'reading' && (
                        <div style={{ marginBlockStart: 'var(--space-2)' }}>
                          <div
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={badge.percent}
                            aria-label={ar ? 'تقدّم القصة' : 'Story progress'}
                            style={{
                              height: '6px',
                              borderRadius: 'var(--radius-pill)',
                              backgroundColor: 'var(--shelf-100)',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${badge.percent}%`,
                                height: '100%',
                                borderRadius: 'var(--radius-pill)',
                                backgroundColor: 'var(--shelf-700)',
                              }}
                            />
                          </div>
                          <p
                            style={{
                              marginBlockStart: '4px',
                              fontSize: 'var(--fs-xs)',
                              fontWeight: 800,
                              color: 'var(--shelf-700)',
                            }}
                          >
                            {ar
                              ? `كمّل من صفحة ${localizeDigits(badge.pageNumber, lang)}`
                              : `Continue from page ${badge.pageNumber}`}
                          </p>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
          </div>
        </section>
      )}

      {/* Books Grid */}
      <section>
        <div
          className="flex flex-wrap items-center justify-between gap-2"
          style={{ marginBlockEnd: 'var(--space-3)' }}
        >
          <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 800, color: 'var(--ink)' }}>
            📚 {ar ? 'رفوف الكتب' : 'Book Shelves'}
          </h2>
          <span
            style={{
              padding: 'var(--space-1) var(--space-3)',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--shelf-100)',
              color: 'var(--shelf-700)',
              fontSize: 'var(--fs-xs)',
              fontWeight: 800,
            }}
          >
            {ar
              ? `(${visibleBooks.length} من ${filteredBooks.length})`
              : `(${visibleBooks.length} of ${filteredBooks.length})`}
          </span>
        </div>

        {loading ? (
          <SkeletonGrid count={8} />
        ) : loadError ? (
          <div
            className="flex flex-col items-center justify-center text-center"
            style={{
              padding: 'var(--space-6)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--line)',
            }}
          >
            <BobbyMascot mood="sad" size={110} />
            <p
              style={{
                marginBlockStart: 'var(--space-3)',
                fontWeight: 800,
                fontSize: 'var(--fs-md)',
              }}
            >
              {ar ? 'حصلت مشكلة صغيرة' : 'Something went wrong'}
            </p>
            <div style={{ marginBlockStart: 'var(--space-3)' }}>
              <Button onClick={() => void fetchLibrary()}>
                {ar ? 'جرّب تاني' : 'Try Again'}
              </Button>
            </div>
          </div>
        ) : filteredBooks.length === 0 ? (
          <EmptyState
            title={ar ? 'ملقيناش قصة بالاسم دا 🔍' : 'No matching book found 🔍'}
            description={
              ar
                ? 'جرّب كلمة تانية أو امسح الفلاتر'
                : 'Try another keyword or clear your filters'
            }
            actionLabel={ar ? 'مسح الفلاتر' : 'Clear Filters'}
            onAction={clearFilters}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
              {visibleBooks.map((book, idx) => (
                <BookCover
                  key={book.id}
                  book={book}
                  lang={lang}
                  progress={progressMap[progressKey('book', book.id)]}
                  index={idx % PAGE_SIZE}
                  onOpen={handleOpenBook}
                  onToggleFavorite={(b) => void handleToggleFavorite(b)}
                />
              ))}
            </div>

            {visibleCount < filteredBooks.length && (
              <div
                className="flex justify-center"
                style={{ marginBlockStart: 'var(--space-6)' }}
              >
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  {ar
                    ? `وريني كمان (${visibleBooks.length} من ${filteredBooks.length})`
                    : `Show More (${visibleBooks.length} of ${filteredBooks.length})`}
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
