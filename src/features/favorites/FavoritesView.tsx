import { lazy, Suspense, useEffect, useState } from 'react';
import { AgeShelfChip, BobbyMascot, BookCover, EmptyState } from '../../components/ui';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';
import type { AgeGroup, Book, ReadingProgress } from '../../types/models';

const BookReader = lazy(() => import('../library/BookReader'));
const AGES: AgeGroup[] = ['4-6', '7-9', '10-12'];

export default function FavoritesView() {
  const { lang, activeChild, setReaderOpen } = useAppStore();
  const ar = lang === 'ar';
  const [books, setBooks] = useState<Book[]>([]);
  const [progress, setProgress] = useState<Record<string, ReadingProgress>>({});
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [ageFilter, setAgeFilter] = useState<AgeGroup | 'all'>('all');

  const load = async () => {
    if (!activeChild) {
      setBooks([]);
      setProgress({});
      return;
    }
    const rows = await db.readingProgress.where('childId').equals(activeChild.id).toArray();
    const favorites = rows.filter((row) => row.favorite);
    const favoriteIds = new Set(favorites.filter((row) => row.itemType === 'book').map((row) => row.itemId));
    const allBooks = await db.books.toArray();
    setBooks(allBooks.filter((book) => favoriteIds.has(book.id)));
    setProgress(Object.fromEntries(rows.map((row) => [`${row.itemType}:${row.itemId}`, row])));
  };

  useEffect(() => {
    void load();
  }, [activeChild]);

  const toggleFavorite = async (book: Book) => {
    const record = progress[`book:${book.id}`];
    if (!record) return;
    await db.readingProgress.put({ ...record, favorite: !record.favorite, lastReadAt: Date.now() });
    await load();
  };

  const visible = ageFilter === 'all' ? books : books.filter((book) => book.ageGroup === ageFilter);

  if (activeBook) {
    return (
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center gap-3" style={{ minHeight: '50dvh' }}>
            <BobbyMascot mood="reading" size={100} />
          </div>
        }
      >
        <BookReader
          key={activeBook.id}
          book={activeBook}
          initialProgress={progress[`book:${activeBook.id}`]}
          onClose={() => {
            setActiveBook(null);
            setReaderOpen(false);
            void load();
          }}
          onProgressUpdated={(updated) =>
            setProgress((prev) => ({ ...prev, [`book:${updated.itemId}`]: updated }))
          }
        />
      </Suspense>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 style={{ fontSize: 'var(--fs-xl)', fontWeight: 800, color: 'var(--ink)' }} tabIndex={-1}>
          {ar ? 'مفضلتي ❤️' : 'My Favorites ❤️'}
        </h1>
        <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-muted)', fontWeight: 600 }}>
          {ar ? 'الكتب اللي بتحبها في مكان واحد' : 'Every book you loved, in one place'}
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={ageFilter === 'all'}
          onClick={() => setAgeFilter('all')}
          style={{
            minHeight: 'var(--tap-min)',
            paddingInline: 'var(--space-4)',
            borderRadius: 'var(--radius-pill)',
            fontWeight: 800,
            fontSize: 'var(--fs-sm)',
            backgroundColor: ageFilter === 'all' ? 'var(--shelf-700)' : 'var(--surface)',
            color: ageFilter === 'all' ? 'var(--white)' : 'var(--ink)',
            border: '1px solid var(--line)',
          }}
        >
          {ar ? 'الكل' : 'All'}
        </button>
        {AGES.map((age) => (
          <AgeShelfChip
            key={age}
            age={age}
            active={ageFilter === age}
            onClick={() => setAgeFilter(age)}
            label={ar ? `${age} سنين` : `${age} yrs`}
          />
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center" style={{ paddingBlock: 'var(--space-6)' }}>
          <BobbyMascot mood="sad" size={120} />
          <EmptyState
            title={ar ? 'لسه مفيش كتب مفضلة ❤️' : 'No favorite books yet ❤️'}
            description={
              ar
                ? 'افتح أي كتاب ودوس على القلب عشان يظهر هنا.'
                : 'Open a book and tap the heart to keep it here.'
            }
          />
        </div>
      ) : (
        <div
          className="grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          {visible.map((book, index) => (
            <BookCover
              key={book.id}
              book={book}
              lang={lang}
              progress={progress[`book:${book.id}`]}
              index={index}
              onOpen={(chosen) => {
                setActiveBook(chosen);
                setReaderOpen(true);
              }}
              onToggleFavorite={(chosen) => void toggleFavorite(chosen)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
