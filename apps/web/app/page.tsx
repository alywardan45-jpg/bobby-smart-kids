'use client';

import Link from 'next/link';
import Mascot from '../components/Mascot';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';
import { Card, Badge } from '../components/ui';
import { useLang } from '../lib/i18n';

export default function LandingPage() {
  const { t, lang } = useLang();
  const ar = lang === 'ar';
  const features = [
    { emoji: '📖', title: ar ? 'قصص تفاعلية' : 'Interactive stories', text: ar ? 'استمع واقرأ حكايات مناسبة لعمرك مع حفظ تقدمك.' : 'Listen and read age-appropriate tales, progress saved.' },
    { emoji: '💬', title: ar ? 'تحدث مع بوبي' : 'Talk to Bobby', text: ar ? 'اسأل بوبي أي سؤال تعليمي وسيجيب بلغة مناسبة لعمرك.' : 'Ask Bobby any learning question in age-appropriate language.' },
    { emoji: '🎮', title: ar ? 'ألعاب تعليمية' : 'Educational games', text: ar ? 'الذاكرة والكلمات والرياضيات — لعب يعلّم.' : 'Memory, words and math — play that teaches.' },
    { emoji: '🏅', title: ar ? 'جوائز وتقدّم' : 'Rewards & progress', text: ar ? 'نقاط خبرة وشارات، والأهل يتابعون كل شيء.' : 'XP and badges, with full parent visibility.' },
  ];
  return (
    <div className="space-y-6">
      <section className="text-center">
        <div className="flex justify-center"><Mascot size={150} /></div>
        <h1 className="mt-2 text-3xl font-extrabold text-grape sm:text-4xl">{ar ? 'مكتبة الأطفال الذكية — بوبي' : 'Bobby Smart Kids Library'}</h1>
        <div className="mt-3"><Badge>{t('welcome')}</Badge></div>
        <p className="mx-auto mt-3 max-w-xl text-lg">{t('tagline')}</p>
        <div className="mx-auto mt-5 flex max-w-md flex-col gap-3">
          <Link href="/register" className="rounded-2xl bg-brand px-6 py-4 text-lg font-bold text-white hover:bg-brand-dark">{t('register')}</Link>
          <Link href="/login" className="rounded-2xl border-2 border-grape bg-white px-6 py-4 text-lg font-bold text-grape">{t('login')}</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={i * 90}>
          <TiltCard>
          <Card>
            <div className="text-4xl" aria-hidden>{f.emoji}</div>
            <h2 className="mt-2 text-xl font-extrabold">{f.title}</h2>
            <p className="mt-1 text-gray-600">{f.text}</p>
          </Card>
          </TiltCard>
          </Reveal>
        ))}
      </section>

      <Card className="!bg-grape text-white text-center">
        <h2 className="text-2xl font-extrabold">{ar ? 'لماذا يثق الأهل ببوبي؟' : 'Why do parents trust Bobby?'}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-lg leading-relaxed">
          {ar
            ? 'بوبي صديق تعليمي للأطفال من عمر سنتين إلى ١٤ سنة، يعمل بإشراف الأهل بالكامل: لا تواصل مع غرباء، لا معلومات شخصية، محتوى مُراجَع، ووقت استخدام يتحكم به الأهل.'
            : 'Bobby is a learning companion for ages 2–14, fully parent-supervised: no stranger contact, no personal data, reviewed content, and parent-controlled screen time.'}
        </p>
      </Card>

      <Card>
        <h2 className="text-center text-2xl font-extrabold text-grape">{ar ? 'من هو بوبي؟ 🦉' : 'Who is Bobby? 🦉'}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-lg leading-relaxed">
          {ar
            ? 'بوبي بومة حكيمة تحب الكتب والقصص. يساعد الأطفال على القراءة، ويحكي الحكايات، ويلعب معهم، ويجيب عن أسئلتهم بلغة بسيطة ومناسبة لأعمارهم — ودائمًا بمساعدة الأهل.'
            : 'Bobby is a wise owl who loves books and stories. He helps children read, tells tales, plays with them, and answers their questions in simple, age-appropriate language — always with parents in the loop.'}
        </p>
      </Card>
    </div>
  );
}
