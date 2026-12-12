'use client';

import Link from 'next/link';
import { useLang } from '../../lib/i18n';
import { useChildSession } from '../../lib/guards';
import { Card, Badge, LoadingState } from '../../components/ui';
import Mascot from '../../components/Mascot';
import { apiFetch } from '../../lib/api';
import { notifyAuthChanged } from '../../components/SiteHeader';
import { useRouter } from 'next/navigation';

export default function ChildHomePage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const { ready, childProfile } = useChildSession();
  const router = useRouter();

  if (!ready) return <LoadingState />;

  const tiles = [
    { href: '/stories', emoji: '📖', title: t('stories'), tone: 'bg-brand' },
    { href: '/books', emoji: '📚', title: t('books'), tone: 'bg-grape' },
    { href: '/chat', emoji: '💬', title: t('chat'), tone: 'bg-berry' },
    { href: '/quizzes', emoji: '❓', title: t('quizzes'), tone: 'bg-leaf' },
    { href: '/games', emoji: '🎮', title: t('games'), tone: 'bg-sky2' },
    { href: '/rewards', emoji: '🏅', title: t('rewards'), tone: 'bg-brand' },
  ];

  async function switchChild() {
    if (childProfile?.id) {
      try { sessionStorage.removeItem('bobby-child-id'); } catch { /* ignore */ }
      try { await apiFetch(`/children/${childProfile.id}/switch`, { method: 'POST', body: {}, tokenKind: 'child' }); } catch { /* cookie clears on server regardless */ }
    }
    notifyAuthChanged();
    router.push('/parent');
  }

  return (
    <div className="space-y-6">
      <section className="text-center">
        <div className="flex justify-center"><Mascot size={120} /></div>
        <h1 className="mt-2 text-3xl font-extrabold text-grape">
          {ar ? `أهلًا يا ${childProfile?.displayName}! ماذا تريد أن تفعل اليوم؟` : `Hello ${childProfile?.displayName}! What do you want to do today?`}
        </h1>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <Badge>⭐ {t('level')} {childProfile?.level ?? 1}</Badge>
          <Badge>✨ {childProfile?.xpPoints ?? 0} {t('xp')}</Badge>
          <button onClick={switchChild} className="rounded-full bg-white border-2 border-sand px-4 py-1.5 font-bold hover:bg-cream">🔁 {t('switchChild')}</button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile) => (
          <Link key={tile.href} href={tile.href} className={`rounded-3xl ${tile.tone} p-6 text-white shadow-md transition hover:-translate-y-0.5`}>
            <div className="text-5xl" aria-hidden>{tile.emoji}</div>
            <div className="mt-2 text-2xl font-extrabold">{tile.title}</div>
          </Link>
        ))}
      </section>

      <Card className="text-center">
        <p className="text-lg">
          {ar
            ? `🤖 مساعدك الذكي بوبي عارف إنك بتحب ${childProfile?.interests?.length ? childProfile.interests.slice(0, 2).join(' و') : 'القصص'} — قوله «احكيلي قصة» أو «العب معايا» وهيعملها لك!`
            : `🤖 Your smart assistant Bobby knows you love ${childProfile?.interests?.length ? childProfile.interests.slice(0, 2).join(' and ') : 'stories'} — say “tell me a story” or “play with me” and he’ll do it!`}
        </p>
        <p className="mt-2 text-base text-gray-600">
          {ar ? '💡 تلميح لبوبي: اقرأ قصة قصيرة كل يوم، واجمع النقاط والشارات!' : '💡 Bobby tip: read a short story every day and collect points and badges!'}
        </p>
      </Card>
    </div>
  );
}
