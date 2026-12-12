import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { db } from '../../database/db';
import { saveLocalFile } from '../../storage/file-storage';
import { useAppStore } from '../../store/useAppStore';
import type { AgeGroup, Book, Story, UploadedFile } from '../../types/models';

export default function ContentManagerView() {
  const { lang } = useAppStore();
  const ar = lang === 'ar';
  const [stories, setStories] = useState<Story[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [textAr, setTextAr] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('7-9');
  const [bookTitleAr, setBookTitleAr] = useState('');
  const [bookDescAr, setBookDescAr] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    setStories(await db.stories.toArray());
    setBooks(await db.books.toArray());
    setFiles(await db.uploadedFiles.toArray());
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreateStory = async (e: FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim() || !textAr.trim()) return;
    await db.stories.add({
      id: `story_${Date.now()}`,
      titleAr: titleAr.trim(),
      titleEn: titleEn.trim() || titleAr.trim(),
      descriptionAr: textAr.slice(0, 80),
      descriptionEn: textAr.slice(0, 80),
      coverEmoji: '📘',
      ageGroup,
      readingLevel: 'beginner',
      language: 'both',
      category: 'قصص مخصصة',
      tags: ['مخصص'],
      rewardPoints: 25,
      createdAt: Date.now(),
      chapters: [
        {
          id: `ch_${Date.now()}`,
          titleAr: 'الفصل الأول',
          titleEn: 'Chapter 1',
          pages: [{ id: `p_${Date.now()}`, pageNumber: 1, textAr: textAr.trim(), textEn: textAr.trim() }],
        },
      ],
    });
    setTitleAr('');
    setTitleEn('');
    setTextAr('');
    setMsg(ar ? 'تم حفظ القصة محليًا ✅' : 'Story saved locally ✅');
    await load();
  };

  const handleCreateBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!bookTitleAr.trim() || !bookDescAr.trim()) return;
    await db.books.add({
      id: `book_${Date.now()}`,
      titleAr: bookTitleAr.trim(),
      titleEn: bookTitleAr.trim(),
      author: 'محتوى محلي',
      descriptionAr: bookDescAr.trim(),
      descriptionEn: bookDescAr.trim(),
      coverEmoji: '📗',
      ageGroup,
      readingLevel: 'beginner',
      language: 'both',
      category: 'مخصص',
      pagesCount: 1,
      contentAr: [bookDescAr.trim()],
      contentEn: [bookDescAr.trim()],
      createdAt: Date.now(),
    });
    setBookTitleAr('');
    setBookDescAr('');
    setMsg(ar ? 'تم حفظ الكتاب محليًا ✅' : 'Book saved locally ✅');
    await load();
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await saveLocalFile(file);
      setMsg(ar ? `تم حفظ الملف «${file.name}» في IndexedDB ✅` : `File "${file.name}" saved in IndexedDB ✅`);
      await load();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-2xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700">{msg}</div>}

      <form onSubmit={handleCreateStory} className="space-y-3 rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">➕ {ar ? 'إضافة قصة جديدة (IndexedDB)' : 'Add Story (IndexedDB)'}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} placeholder={ar ? 'عنوان القصة بالعربية' : 'Title (Arabic)'} className="rounded-xl border border-slate-200 px-4 py-2 text-sm" required />
          <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder={ar ? 'العنوان بالإنجليزية (اختياري)' : 'Title (English)'} className="rounded-xl border border-slate-200 px-4 py-2 text-sm" />
        </div>
        <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm">
          <option value="4-6">4-6</option>
          <option value="7-9">7-9</option>
          <option value="10-12">10-12</option>
        </select>
        <textarea value={textAr} onChange={(e) => setTextAr(e.target.value)} placeholder={ar ? 'نص القصة...' : 'Story text...'} rows={3} className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm" required />
        <button type="submit" className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-bold text-white">{ar ? 'حفظ القصة' : 'Save Story'}</button>
      </form>

      <form onSubmit={handleCreateBook} className="space-y-3 rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900">📗 {ar ? 'إضافة كتاب تعليمي' : 'Add Educational Book'}</h2>
        <input value={bookTitleAr} onChange={(e) => setBookTitleAr(e.target.value)} placeholder={ar ? 'عنوان الكتاب' : 'Book title'} className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm" required />
        <textarea value={bookDescAr} onChange={(e) => setBookDescAr(e.target.value)} placeholder={ar ? 'وصف ومحتوى الكتاب...' : 'Book description & text...'} rows={2} className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm" required />
        <button type="submit" className="rounded-xl bg-purple-600 px-5 py-2 text-sm font-bold text-white">{ar ? 'حفظ الكتاب' : 'Save Book'}</button>
      </form>

      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="mb-2 font-bold text-slate-900">📁 {ar ? 'إدارة الملفات المحلية (صور / صوتيات)' : 'Local Files (Images / Audio)'}</h3>
        <label className="inline-block cursor-pointer rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white">
          ⬆️ {ar ? 'رفع صورة أو ملف صوتي (حتى 5MB)' : 'Upload Image or Audio (Max 5MB)'}
          <input type="file" accept="image/*,audio/*" onChange={handleFileUpload} className="hidden" />
        </label>
        {files.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {files.map((f) => (
              <div key={f.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                <span>{f.name} ({Math.round(f.size / 1024)} KB)</span>
                <button type="button" onClick={async () => { await db.uploadedFiles.delete(f.id); await load(); }} className="font-bold text-rose-600">
                  {ar ? 'حذف' : 'Delete'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="mb-3 font-bold text-slate-900">{ar ? 'القصص والكتب المحفوظة' : 'Saved Stories & Books'}</h3>
        <div className="space-y-2">
          {stories.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="font-bold text-slate-800">{s.coverEmoji} {ar ? s.titleAr : s.titleEn} {s.archived ? '(مؤرشف)' : ''}</span>
              <div className="flex gap-2">
                <button type="button" onClick={async () => { await db.stories.update(s.id, { archived: !s.archived }); await load(); }} className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                  {s.archived ? (ar ? 'استعادة' : 'Unarchive') : ar ? 'أرشفة' : 'Archive'}
                </button>
                <button type="button" onClick={async () => { await db.stories.delete(s.id); await load(); }} className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
                  {ar ? 'حذف' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
          {books.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-xl bg-purple-50/50 p-3">
              <span className="font-bold text-slate-800">{b.coverEmoji} {ar ? b.titleAr : b.titleEn}</span>
              <button type="button" onClick={async () => { await db.books.delete(b.id); await load(); }} className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
                {ar ? 'حذف' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
