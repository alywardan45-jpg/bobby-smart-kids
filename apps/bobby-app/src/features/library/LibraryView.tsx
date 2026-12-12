import { useEffect, useState } from 'react';
import { db } from '../../database/db';
import { useAppStore } from '../../store/useAppStore';
import { playClickSound } from '../../utils/sound';
import type { AgeGroup, Book, Story } from '../../types/models';

export default function LibraryView() {
  const { lang, openStory } = useAppStore();
  const ar = lang === 'ar';
  const [stories, setStories] = useState<Story[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [ageFilter, setAgeFilter] = useState<AgeGroup | 'all'>('all');
  const [activeBook, setActiveBook] = useState<Book | null>(null);

  useEffect(() => {
    db.stories.toArray().then(setStories);
    db.books.toArray().then(setBooks);
  }, []);

  const matchFilter = (item: { titleAr: string; titleEn: string; ageGroup: AgeGroup }) => {
    const matchesAge = ageFilter === 'all' || item.ageGroup === ageFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || item.titleAr.toLowerCase().includes(q) || item.titleEn.toLowerCase().includes(q);
    return matchesAge && matchesSearch;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={ar ? 'ابحث عن قصة أو كتاب...' : 'Search stories or books...'}
          className="min-w-[200px] flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-orange-400"
        />
        <div className="flex gap-1.5">
          {(['all', '4-6', '7-9', '10-12'] as const).map((age) => (
            <button
              key={age}
              type="button"
              onClick={() => setAgeFilter(age)}
              className={`rounded-xl px-3 py-2 text-xs font-bold ${
                ageFilter === age ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {age === 'all' ? (ar ? 'كل الأعمار' : 'All Ages') : age}
            </button>
          ))}
        </div>
      </div>

      {activeBook && (
        <div className="rounded-3xl border-2 border-purple-200 bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-extrabold text-purple-700">
              {activeBook.coverEmoji} {ar ? activeBook.titleAr : activeBook.titleEn}
            </h3>
            <button
              type="button"
              onClick={() => setActiveBook(null)}
              className="rounded-xl bg-slate-100 px-3 py-1 text-sm font-bold"
            >
              ✕
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {(ar ? activeBook.contentAr : activeBook.contentEn).map((p, i) => (
              <p key={i} className="rounded-xl bg-purple-50 p-4 text-slate-800">
                {p}
              </p>
            ))}
          </div>
        </div>
      )}

      <section>
        <h3 className="mb-3 text-lg font-extrabold text-slate-800">📖 {ar ? 'القصص المصورة' : 'Illustrated Stories'}</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {stories.filter(matchFilter).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                playClickSound();
                openStory(s.id);
              }}
              className="group overflow-hidden rounded-3xl border border-orange-100 bg-white text-start shadow-sm transition hover:border-orange-300 hover:shadow-md"
            >
              {s.coverImage ? (
                <div className="h-36 w-full overflow-hidden bg-amber-50">
                  <img
                    src={s.coverImage}
                    alt={ar ? s.titleAr : s.titleEn}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="flex h-36 w-full items-center justify-center bg-amber-50 text-5xl">{s.coverEmoji}</div>
              )}
              <div className="p-4">
                <h4 className="font-bold text-slate-900">{ar ? s.titleAr : s.titleEn}</h4>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{ar ? s.descriptionAr : s.descriptionEn}</p>
                <span className="mt-2 inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-600">
                  {s.ageGroup}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-lg font-extrabold text-slate-800">📚 {ar ? 'الكتب التعليمية' : 'Educational Books'}</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {books.filter(matchFilter).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                playClickSound();
                setActiveBook(b);
              }}
              className="flex flex-col items-start rounded-3xl border border-purple-100 bg-white p-4 text-start shadow-sm hover:border-purple-300"
            >
              <span className="text-4xl">{b.coverEmoji}</span>
              <h4 className="mt-2 font-bold text-slate-900">{ar ? b.titleAr : b.titleEn}</h4>
              <p className="mt-1 text-xs text-slate-600">{ar ? b.descriptionAr : b.descriptionEn}</p>
              <span className="mt-2 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-600">
                {b.ageGroup}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
