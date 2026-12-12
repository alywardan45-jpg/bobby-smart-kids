import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const KNOWN_DEFAULT_PASSWORDS = new Set(['Admin123!', 'Parent123!', 'Content123!', 'Mod12345!', 'Super123!']);

function seedPassword(envName: string, devDefault: string): string {
  const value = process.env[envName] ?? devDefault;
  if (process.env.NODE_ENV === 'production' && KNOWN_DEFAULT_PASSWORDS.has(value)) {
    throw new Error(`Refusing to seed production with the known default password for ${envName}. Set a strong unique value first.`);
  }
  return value;
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@bobby.local';
  const adminPassword = seedPassword('SEED_ADMIN_PASSWORD', 'Admin123!');
  const parentEmail = process.env.SEED_PARENT_EMAIL ?? 'parent@bobby.local';
  const parentPassword = seedPassword('SEED_PARENT_PASSWORD', 'Parent123!');
  const parentName = process.env.SEED_PARENT_NAME ?? 'Demo Parent';

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 12),
      displayName: 'Bobby Admin',
      role: 'ADMIN',
    },
  });

  const parent = await prisma.user.upsert({
    where: { email: parentEmail },
    update: {},
    create: {
      email: parentEmail,
      passwordHash: await bcrypt.hash(parentPassword, 12),
      displayName: parentName,
      role: 'PARENT',
      parentProfile: { create: { locale: 'ar', timezone: 'Africa/Cairo' } },
    },
  });

  const child = await prisma.childProfile.upsert({
    where: { id: '00000000-0000-4000-8000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      parentUserId: parent.id,
      displayName: 'ليان',
      dateOfBirth: new Date('2018-05-10'),
      preferredLanguage: 'ar',
      avatarEmoji: '🦉',
      readingLevel: 2,
      learningLevel: 2,
      interests: ['الحيوانات', 'الفضاء', 'القصص'],
      favoriteSubjects: ['القراءة', 'العلوم'],
      dailyUsageLimitMinutes: 60,
    },
  });

  for (const type of ['PARENTAL_CONSENT_AI', 'DATA_PROCESSING']) {
    const existing = await prisma.consentRecord.count({ where: { userId: parent.id, childId: child.id, type } });
    if (existing === 0) {
      await prisma.consentRecord.create({
        data: { userId: parent.id, childId: child.id, type, granted: true, grantedAt: new Date() },
      });
    }
  }

  const stories = [
    {
      title: 'الأسد والفأر الصغير',
      description: 'حكاية جميلة عن الصداقة والامتنان: حتى أصغر الأصدقاء يمكنهم مساعدتنا في أوقات الشدة.',
      coverEmoji: '🦁',
      language: 'ar', ageMin: 4, ageMax: 8, readingLevel: 1, category: 'حكايات',
      moralLesson: 'لا تستهِن بأحد، فلكل مخلوق قيمة، وحتى الأفعال الصغيرة قد تنقذ من نحب.',
      estimatedMinutes: 5,
      content: [
        { heading: 'الجزء الأول', text: 'في غابة خضراء واسعة، كان يعيش أسدٌ قويٌّ يحب النوم تحت الشجرة الكبيرة. وفي يوم من الأيام، جاء فأرٌ صغيرٌ يلعب ويرقص فوق ظهر الأسد، فاستيقظ الأسد غاضبًا وأمسك بالفأر.' },
        { heading: 'الجزء الثاني', text: 'قال الفأر بصوت صغير وخائف: أرجوك يا سيدي الأسد، اتركني وسأردّ لك الجميل يومًا ما. ضحك الأسد وقال: أنت صغير جدًا، كيف ستساعدني؟ لكنه تركه يذهب بلطف.' },
        { heading: 'الجزء الثالث', text: 'بعد أيام، وقع الأسد في شبكة صياد ولم يستطع الفكاك منها. سمع الفأر صوت صديقه، فجاء مسرعًا وقرض الشبكة بأسنانه الصغيرة حتى تحرّر الأسد. فرح الأسد وقال: شكرًا يا صديقي الصغير، لقد تعلمت ألا أستهين بأحد بعد اليوم.' },
      ],
    },
    {
      title: 'الأرنب النشيط والسلحفاة الحكيمة',
      description: 'من يصل أولًا؟ حكاية عن الصبر والمثابرة في مواجهة السرعة والثقة الزائدة.',
      coverEmoji: '🐢',
      language: 'ar', ageMin: 4, ageMax: 8, readingLevel: 1, category: 'حكايات',
      moralLesson: 'الصبر والمثابرة يصنعان النجاح، والسرعة وحدها لا تكفي.',
      estimatedMinutes: 5,
      content: [
        { heading: 'الجزء الأول', text: 'كان الأرنب سريعًا جدًا ويفتخر بسرعته أمام كل الحيوانات: أنا أسرع من الريح! أما السلحفاة فكانت تمشي بهدوء وتقول: سأصل بخطوات ثابتة.' },
        { heading: 'الجزء الثاني', text: 'اتفقا على سباق حتى الشجرة الكبيرة. انطلق الأرنب بسرعة كبيرة حتى ابتعد كثيرًا، ثم قال في نفسه: السلحفاة بعيدة، سأرتاح قليلًا تحت الشجرة، فنام.' },
        { heading: 'الجزء الثالث', text: 'مشَت السلحفاة خطوة بخطوة دون توقف، حتى تجاوزت الأرنب النائم ووصلت إلى الشجرة الكبيرة أولًا. استيقظ الأرنب مسرعًا لكن الوقت فات. تعلم الأرنب أن الاعتماد على الصبر أهم من السرعة.' },
      ],
    },
    {
      title: 'بوبي والكتاب المفقود',
      description: 'قصة أصلية عن البومة بوبي التي تحب القراءة، وتتعلم أن طلب المساعدة شجاعة وليست ضعفًا.',
      coverEmoji: '🦉',
      language: 'ar', ageMin: 5, ageMax: 9, readingLevel: 2, category: 'مغامرات',
      moralLesson: 'عندما نواجه مشكلة، فإن سؤال الأصدقاء وطلب المساعدة يجعلنا أقوى.',
      estimatedMinutes: 6,
      content: [
        { heading: 'الجزء الأول', text: 'كانت البومة بوبي تحب قراءة كتب الحكايات قبل النوم. في إحدى الليالي بحثت عن كتابها المفضل فلم تجده! قلّبت الأرفف كلها وهو غير موجود.' },
        { heading: 'الجزء الثاني', text: 'تردّدت بوبي في طلب المساعدة، لكنّها تذكّرت كلمات والدتها: الشاطر من يسأل عندما يحتاج. فذهبت إلى صديقتها السلحفاة وسألتها بلطف.' },
        { heading: 'الجزء الثالث', text: 'قالت السلحفاة: رأيت كتابك أمس بجانب النافذة! ذهبت بوبي إلى النافذة فوجدت الكتاب مع نجمة صغيرة ورسالة: كتاب جميل يستحق القراءة. قرأت بوبي الحكاية تلك الليلة وهي سعيدة، وتعلمت أن المساعدة تجعل الغامض واضحًا.' },
      ],
    },
    {
      title: 'النجمة الصغيرة الشجاعة',
      description: 'نجمة صغيرة تخاف من الظلام، فتكتشف أن نورها يضيء الطريق للآخرين.',
      coverEmoji: '⭐',
      language: 'ar', ageMin: 4, ageMax: 7, readingLevel: 1, category: 'خيال',
      moralLesson: 'الشجاعة تعني أن نفعل الخير حتى عندما نشعر بالخوف.',
      estimatedMinutes: 4,
      content: [
        { heading: 'الجزء الأول', text: 'كانت هناك نجمة صغيرة في السماء تخاف من الليل المظلم، وتتمنى أن تصبح مثل النجوم الكبيرة اللامعة.' },
        { heading: 'الجزء الثاني', text: 'في ليلة غائمة ضاعت سفينة صغيرة في البحر، فطلبت النجوم الكبيرة من النجمة الصغيرة أن تضيء قليلًا، ففعلت رغم خوفها.' },
        { heading: 'الجزء الثالث', text: 'رأى البحارة نورها الصغير فوجدوا طريقهم إلى الميناء بأمان. ابتسمت النجمة وقالت: نوري الصغير كان كافيًا لمساعدة الآخرين، وأنا فخورة بنفسي.' },
      ],
    },
    {
      title: 'Bobby and the Brave Mouse',
      description: 'An original short story about a tiny mouse who helps a lost owl find the way home.',
      coverEmoji: '🐭',
      language: 'en', ageMin: 4, ageMax: 8, readingLevel: 1, category: 'Adventure',
      moralLesson: 'Being brave means helping others even when you feel small.',
      estimatedMinutes: 5,
      content: [
        { heading: 'Part One', text: 'One dark night, Bobby the owl lost his way in the forest. He flew in circles and could not find his tree.' },
        { heading: 'Part Two', text: 'A tiny mouse looked up and said, "I know these paths! Follow me." The mouse led Bobby past the river and the tall stones.' },
        { heading: 'Part Three', text: 'Soon Bobby saw his tree and his home. "Thank you, little mouse," he hooted. "You were very brave!"' },
      ],
    },
    {
      title: 'The Seed That Grew',
      description: 'A gentle science story: a small seed learns what sun and water do, and grows into a flower.',
      coverEmoji: '🌱',
      language: 'en', ageMin: 5, ageMax: 9, readingLevel: 2, category: 'Science',
      moralLesson: 'Small steps every day help us grow, just like a seed needs water and light.',
      estimatedMinutes: 5,
      content: [
        { heading: 'Part One', text: 'A little seed lay in dark soil. "It is quiet here," she whispered. "I wonder what is above me."' },
        { heading: 'Part Two', text: 'Rain came, soft and cool. The seed drank the water, stretched, and pushed up toward the sunshine.' },
        { heading: 'Part Three', text: 'Open came two green leaves, then a bud, then a bright yellow flower. The seed had grown — because she kept trying a little every day.' },
      ],
    },
  ];
  for (const s of stories) {
    const existing = await prisma.story.findFirst({ where: { title: s.title, deletedAt: null } });
    if (!existing) await prisma.story.create({ data: { ...s, status: 'PUBLISHED' } });
  }

  const books = [
    {
      title: 'الأرنب الشجاع', author: 'فريق بوبي التعليمي', description: 'قصة أصلية مصوّرة عن أرنب صغير يتعلم الشجاعة وطلب المساعدة.',
      coverEmoji: '🐰', category: 'قصص مصورة', ageMin: 4, ageMax: 6, readingLevel: 1, language: 'ar',
      content: [
        { heading: 'صباح في الغابة', text: 'استيقظ رومي الأرنب مع شروق الشمس. سمع عصفورًا صغيرًا ينادي من خلف الشجيرات. كان الطريق إلى هناك ضيقًا ومظلمًا، فتردد رومي قليلًا. أخذ نفسًا هادئًا، ومشى خطوة خطوة وهو ينادي أصدقاءه.' },
        { heading: 'الجسر الصغير', text: 'وجد رومي العصفور قرب جدول ماء. كان غصن طويل قد سقط فوق الطريق. لم يحاول رومي رفعه وحده؛ نادى السلحفاة والقنفذ. دفع الأصدقاء الغصن معًا حتى صار الطريق مفتوحًا.' },
        { heading: 'شجاعة الأصدقاء', text: 'عاد العصفور إلى عشه بأمان، وشكر رومي وأصدقاءه. ابتسم رومي وقال: كنت خائفًا، لكنني طلبت المساعدة. عرف أن الشجاعة ليست ألا نخاف أبدًا، بل أن نتصرف بهدوء ونطلب العون عندما نحتاجه.' },
      ],
    },
    {
      title: 'مغامرات بوبي في الفضاء', author: 'فريق بوبي التعليمي', description: 'رحلة أصلية ممتعة لاكتشاف الشمس والكواكب والقمر بلغة بسيطة.',
      coverEmoji: '🚀', category: 'علوم', ageMin: 7, ageMax: 9, readingLevel: 2, language: 'ar',
      content: [
        { heading: 'انطلاق المركبة', text: 'ارتدت بوبي خوذة رائد الفضاء وربطت حزامها. انطلقت المركبة بهدوء نحو الفضاء. من النافذة رأت الأرض زرقاء وجميلة، وتذكرت أن الهواء والماء يجعلان كوكبنا مكانًا مناسبًا للحياة.' },
        { heading: 'الكواكب تدور', text: 'شاهدت بوبي الشمس تضيء الفضاء. تدور الكواكب حول الشمس، ولكل كوكب حجمه وخصائصه. بعض الكواكب صخرية قريبة من الشمس، وبعضها أكبر وبعيدة عنها. سجّلت بوبي ملاحظاتها في دفتر الرحلة.' },
        { heading: 'القمر والعودة', text: 'مرّت المركبة قرب القمر. لا يصنع القمر ضوءه بنفسه؛ نراه مضيئًا لأنه يعكس ضوء الشمس. التقطت بوبي صورة للسماء، ثم عادت إلى الأرض وهي تحمل أسئلة جديدة تريد البحث عن إجاباتها.' },
      ],
    },
    {
      title: 'حكايات كليلة ودمنة للأطفال', author: 'إعداد تربوي مبسّط', description: 'حكايات كلاسيكية بصياغة أصلية مبسطة للأطفال وأسئلة للتفكير.',
      coverEmoji: '🦁', category: 'حكايات', ageMin: 9, ageMax: 12, readingLevel: 3, language: 'ar',
      content: [
        { heading: 'الأسد والرفيق الصغير', text: 'في غابة بعيدة، أعلن الأسد أنه يريد اختيار مستشار يساعده على فهم مشكلات الحيوانات. تقدّم طائر صغير وقال: أستطيع أن أرى الطريق من الأعلى، لكنني أحتاج أن أسمع آراء من يعيشون على الأرض.' },
        { heading: 'قبل الحكم', text: 'جاء حيوانان يشتكي كل منهما من الآخر. لم يتسرع الأسد في اختيار المخطئ. استمع إلى كليهما، ثم طلب من الطائر أن يصف ما رآه، ومن السلحفاة أن تشرح أثر المشكلة على النهر.' },
        { heading: 'حكمة الغابة', text: 'اكتشف الأصدقاء أن المشكلة بدأت من حاجز صغير منع الماء عن النباتات. أزالوه معًا، فعاد الماء إلى مجراه. قال الأسد: الرأي الواحد لا يكفي دائمًا؛ الاستماع إلى أكثر من صوت يساعدنا على رؤية الصورة كاملة.' },
      ],
    },
    {
      title: 'أرقامي الأولى', author: 'فريق بوبي التعليمي', description: 'كتاب قراءة وأنشطة للعدّ والجمع البسيط بأمثلة مألوفة للأطفال.',
      coverEmoji: '🔢', category: 'رياضيات', ageMin: 4, ageMax: 7, readingLevel: 1, language: 'ar',
      content: [
        { heading: 'نعدّ من واحد إلى خمسة', text: 'لدى ليلى تفاحة واحدة: ١. أضافت إليها تفاحة ثانية: ٢. ثم رأت ثلاث زهرات: ٣، وأربع فراشات: ٤، وخمس نجوم في صورة: ٥. استخدم أصابعك وعدّ الأشياء حولك.' },
        { heading: 'نجمع أشياءنا', text: 'وضعت ليلى مكعبين أحمرين ومكعبًا أزرق. اثنان مع واحد يساوي ثلاثة: ٢ + ١ = ٣. جرّب أن تجمع ثلاث حبات فاصولياء مع حبتين. كم حبة أصبحت لديك؟' },
        { heading: 'نطرح بهدوء', text: 'كان على الطاولة خمس حبات عنب. أكل سامي حبة واحدة، فبقيت أربع: ٥ − ١ = ٤. ابدأ بالعدد الأكبر، ثم أنقص ما أُخذ. التمرين: إذا كان لديك أربع مكعبات وأعدت واحدًا إلى الصندوق، فكم بقي؟' },
      ],
    },
    {
      title: 'عالم الحيوانات المذهل', author: 'فريق بوبي التعليمي', description: 'كتاب أصلي يعرّف الأطفال ببيئات الحيوانات وطرق تكيفها.',
      coverEmoji: '🦒', category: 'علوم', ageMin: 6, ageMax: 10, readingLevel: 2, language: 'ar',
      content: [
        { heading: 'حياة في الصحراء', text: 'تعيش حيوانات كثيرة في الصحراء حيث الماء قليل والنهار حار. للجمل سنام يخزن الدهون، وتساعده أقدامه العريضة على المشي فوق الرمل. تبحث حيوانات أخرى عن الظل، وتنشط في أوقات أبرد من اليوم.' },
        { heading: 'الغابة موطن متنوع', text: 'في الغابة نباتات كثيرة وأماكن مختلفة للعيش. تتسلق بعض القرود الأشجار بحثًا عن الثمار، وتطير الطيور بين الأغصان، وتعيش حشرات صغيرة تحت الأوراق. لكل حيوان حاجات تساعده على اختيار مكانه وطعامه.' },
        { heading: 'البحر الأزرق', text: 'تسبح الأسماك باستخدام زعانفها، وتتنفس أنواع كثيرة منها الأكسجين المذاب في الماء بالخياشيم. أما الدلافين فهي ثدييات تتنفس الهواء من السطح. تختلف الكائنات البحرية، لكنها جميعًا تحتاج إلى بيئة نظيفة.' },
      ],
    },
    {
      title: 'Bobby Counts to Ten', author: 'Bobby Education Team', description: 'An original counting reader with familiar objects and simple sums.',
      coverEmoji: '🦉', category: 'Math', ageMin: 4, ageMax: 6, readingLevel: 1, language: 'en',
      content: [
        { heading: 'One to Five', text: 'Bobby sees one bright sun. Then Bobby finds two blue socks, three little birds, four green leaves, and five round buttons. Point to each thing and count aloud: one, two, three, four, five!' },
        { heading: 'Six to Ten', text: 'At the garden, Bobby counts six flowers, seven stones, eight tiny clouds in a picture, nine toy blocks, and ten friendly smiles. Counting slowly helps Bobby make sure every object is counted once.' },
        { heading: 'A Small Addition', text: 'Bobby has three apples. A friend brings two more. Count them together: one, two, three, four, five. Three plus two equals five: 3 + 2 = 5. What can you count and add today?' },
      ],
    },
  ];
  for (const b of books) {
    const existing = await prisma.book.findFirst({ where: { title: b.title, deletedAt: null } });
    if (!existing) {
      await prisma.book.create({ data: { ...b, sourceName: 'Bobby Smart Kids', license: 'Original content by Bobby Smart Kids', status: 'PUBLISHED' } });
    } else if (!existing.content) {
      await prisma.book.update({ where: { id: existing.id }, data: { content: b.content, sourceName: 'Bobby Smart Kids', license: 'Original content by Bobby Smart Kids' } });
    }
  }

  const quizzesData = [
    {
      title: 'مغامرة الأسد والفأر', topic: 'قصص وفهم المقروء', language: 'ar', ageMin: 4, ageMax: 8, difficulty: 1,
      questions: [
        { text: 'من الذي ساعد الأسد عندما وقع في الشبكة؟', options: ['الفأر الصغير', 'الفيل الكبير', 'الأرنب السريع'], correctIndex: 0, explanation: 'الفأر الصغير جاء مسرعًا وقرض الشبكة بأسنانه.' },
        { text: 'ماذا طلب الفأر من الأسد في البداية؟', options: ['أن يطعمه', 'أن يتركه يذهب ووعد أن يساعده يومًا ما', 'أن يلعب معه'], correctIndex: 1, explanation: 'قال الفأر: اتركني وسأساعدك يومًا ما.' },
        { text: 'ما الدرس من القصة؟', options: ['الأقوى دائمًا ينتصر', 'لا نستهين بأحد فلكل مخلوق قيمة', 'السرعة أهم شيء'], correctIndex: 1, explanation: 'حتى الأصدقاء الصغار يمكنهم تقديم مساعدة كبيرة.' },
      ],
    },
    {
      title: 'أرقامي الصغيرة', topic: 'رياضيات', language: 'ar', ageMin: 4, ageMax: 7, difficulty: 1,
      questions: [
        { text: 'ما ناتج 2 + 3 ؟', options: ['4', '5', '6'], correctIndex: 1, explanation: 'اثنان وثلاثة يساويان خمسة.' },
        { text: 'ما ناتج 5 - 2 ؟', options: ['3', '2', '4'], correctIndex: 0, explanation: 'خمسة ناقص اثنين يساوي ثلاثة.' },
        { text: 'أيّ عدد أكبر؟', options: ['7', '9', '8'], correctIndex: 1, explanation: 'تسعة أكبر من سبعة وثمانية.' },
      ],
    },
    {
      title: 'أصدقاء الحيوانات', topic: 'علوم وحيوانات', language: 'ar', ageMin: 5, ageMax: 9, difficulty: 2,
      questions: [
        { text: 'ما الحيوان الذي يطير وينام في الأشجار ويحب القراءة في قصصنا؟', options: ['البومة', 'السلحفاة', 'السمكة'], correctIndex: 0, explanation: 'بوبي البومة تحب الكتب والحكايات.' },
        { text: 'ماذا تأكل الأرانب غالبًا؟', options: ['اللحوم', 'الجزر والخضروات', 'الحلوى'], correctIndex: 1, explanation: 'الأرانب تحب الجزر والخضروات الطازجة.' },
        { text: 'أيّ حيوان يعيش في البحر؟', options: ['الدب', 'البطريق', 'الأسد'], correctIndex: 1, explanation: 'البطريق يعيش قرب البحر ويسبح فيه.' },
      ],
    },
  ];
  for (const q of quizzesData) {
    const existing = await prisma.quiz.findFirst({ where: { title: q.title, deletedAt: null }, include: { questions: true } });
    if (!existing) {
      await prisma.quiz.create({
        data: {
          title: q.title, topic: q.topic, language: q.language, ageMin: q.ageMin, ageMax: q.ageMax,
          difficulty: q.difficulty, status: 'PUBLISHED',
          questions: { create: q.questions.map((qq, i) => ({ text: qq.text, options: qq.options, correctIndex: qq.correctIndex, explanation: qq.explanation, order: i })) },
        },
      });
    }
  }

  const games = [
    { key: 'memory-match', titleAr: 'لعبة الذاكرة', titleEn: 'Memory Match', descriptionAr: 'طابِق البطاقات المتطابقة وتدرّب ذاكرتك.', descriptionEn: 'Match identical cards and train your memory.' },
    { key: 'word-builder', titleAr: 'بنّاء الكلمات', titleEn: 'Word Builder', descriptionAr: 'رتّب الحروف الحروف لتكوّن الكلمة الصحيحة.', descriptionEn: 'Arrange the letters to build the correct word.' },
    { key: 'math-challenge', titleAr: 'تحدي الرياضيات', titleEn: 'Math Challenge', descriptionAr: 'حلّ مسائل جمع وطرح مناسبة لعمرك بأسرع ما تستطيع.', descriptionEn: 'Solve age-appropriate addition and subtraction questions.' },
    { key: 'alphabet-game', titleAr: 'لعبة الحروف', titleEn: 'Alphabet Game', descriptionAr: 'تعرّف على الحروف العربية والإنجليزية.', descriptionEn: 'Learn Arabic and English letters.' },
    { key: 'shape-recognition', titleAr: 'تعرّف على الأشكال', titleEn: 'Shape Recognition', descriptionAr: 'ما هذا الشكل؟ اختر الإجابة الصحيحة.', descriptionEn: 'What shape is this? Pick the right answer.' },
    { key: 'animal-recognition', titleAr: 'تعرّف على الحيوانات', titleEn: 'Animal Recognition', descriptionAr: 'من هذا الحيوان؟ تعلّم أسماء الحيوانات.', descriptionEn: 'Who is this animal? Learn animal names.' },
    { key: 'vocabulary-builder', titleAr: 'بناء المفردات', titleEn: 'Vocabulary Builder', descriptionAr: 'طابِق الكلمة بمعناها الصحيح.', descriptionEn: 'Match each word with its meaning.' },
    { key: 'word-matching', titleAr: 'مطابقة الكلمات', titleEn: 'Word Matching', descriptionAr: 'صِل كل حيوان باسمه الصحيح.', descriptionEn: 'Match each animal with its name.' },
    { key: 'spelling-game', titleAr: 'لعبة الإملاء', titleEn: 'Spelling Game', descriptionAr: 'اكتب الكلمة الصحيحة حرفًا حرفًا.', descriptionEn: 'Type the correct word letter by letter.' },
    { key: 'puzzle-game', titleAr: 'لعبة الترتيب', titleEn: 'Puzzle Game', descriptionAr: 'رتّب الصور بترتيبها الصحيح.', descriptionEn: 'Arrange the pictures in the right order.' },
    { key: 'reading-challenge', titleAr: 'تحدي القراءة والفهم', titleEn: 'Reading Challenge', descriptionAr: 'اقرأ النص وأجب عن سؤال الفهم.', descriptionEn: 'Read the passage and answer the comprehension question.' },
  ];
  for (const g of games) {
    await prisma.game.upsert({ where: { key: g.key }, update: {}, create: g });
  }

  const achievements = [
    { key: 'first-story', titleAr: 'أول قصة', titleEn: 'First Story', descriptionAr: 'أتممت قصتك الأولى', descriptionEn: 'Finished your first story', iconEmoji: '📖', xpReward: 10 },
    { key: 'story-lover', titleAr: 'عاشق القصص', titleEn: 'Story Lover', descriptionAr: 'أتممت 3 قصص', descriptionEn: 'Finished 3 stories', iconEmoji: '📚', xpReward: 20 },
    { key: 'quiz-player', titleAr: 'لاعب الاختبارات', titleEn: 'Quiz Player', descriptionAr: 'أكملت اختبارك الأول', descriptionEn: 'Completed your first quiz', iconEmoji: '❓', xpReward: 10 },
    { key: 'perfect-quiz', titleAr: 'نجمة الاختبار', titleEn: 'Quiz Star', descriptionAr: 'حصلت على علامة كاملة في اختبار', descriptionEn: 'Scored 100% on a quiz', iconEmoji: '⭐', xpReward: 25 },
    { key: 'game-player', titleAr: 'بطل الألعاب', titleEn: 'Game Hero', descriptionAr: 'أكملت لعبة تعليمية', descriptionEn: 'Completed an educational game', iconEmoji: '🎮', xpReward: 10 },
  ];
  for (const a of achievements) {
    await prisma.achievement.upsert({ where: { key: a.key }, update: {}, create: a });
  }

  await prisma.systemSetting.upsert({
    where: { key: 'ai.dailyMessageLimitPerChild' },
    update: {}, create: { key: 'ai.dailyMessageLimitPerChild', value: 50 },
  });

  // --- Phase 2 (Master Prompt) additions ---
  await prisma.family.upsert({
    where: { ownerId: parent.id },
    update: {},
    create: { ownerId: parent.id, name: 'عائلة ليان' },
  });
  await prisma.parentalSettings.upsert({
    where: { userId: parent.id },
    update: {},
    create: { userId: parent.id, dailyScreenTimeMinutes: 60, aiChatDefaultAllowed: true, weeklyReport: true },
  });

  const staff: Array<{ email: string; password: string; displayName: string; role: 'CONTENT_MANAGER' | 'MODERATOR' | 'SUPER_ADMIN' }> = [
    { email: process.env.SEED_CONTENT_EMAIL ?? 'content@bobby.local', password: seedPassword('SEED_CONTENT_PASSWORD', 'Content123!'), displayName: 'Content Manager', role: 'CONTENT_MANAGER' },
    { email: process.env.SEED_MODERATOR_EMAIL ?? 'moderator@bobby.local', password: seedPassword('SEED_MODERATOR_PASSWORD', 'Mod12345!'), displayName: 'Moderator', role: 'MODERATOR' },
    { email: process.env.SEED_SUPERADMIN_EMAIL ?? 'super@bobby.local', password: seedPassword('SEED_SUPERADMIN_PASSWORD', 'Super123!'), displayName: 'Super Admin', role: 'SUPER_ADMIN' },
  ];
  for (const u of staff) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { email: u.email, passwordHash: await argon2.hash(u.password, { type: argon2.argon2id }), displayName: u.displayName, role: u.role },
    });
  }

  // Story chapters/pages derived from each story's content parts.
  const allStories = await prisma.story.findMany({ where: { deletedAt: null } });
  for (const story of allStories) {
    const existingChunks = await prisma.storyChapter.count({ where: { storyId: story.id } });
    if (existingChunks > 0) continue;
    const parts = Array.isArray(story.content) ? (story.content as Array<{ heading: string; text: string }>) : [];
    for (let i = 0; i < parts.length; i++) {
      await prisma.storyChapter.create({
        data: {
          storyId: story.id, title: parts[i].heading, order: i,
          pages: { create: { text: parts[i].text, imageEmoji: story.coverEmoji, order: 0 } },
        },
      });
    }
  }

  const skills = [
    { key: 'reading', titleAr: 'القراءة', titleEn: 'Reading' },
    { key: 'math', titleAr: 'الرياضيات', titleEn: 'Math' },
    { key: 'vocabulary', titleAr: 'المفردات', titleEn: 'Vocabulary' },
    { key: 'science', titleAr: 'العلوم', titleEn: 'Science' },
  ];
  for (const sk of skills) {
    await prisma.skill.upsert({ where: { key: sk.key }, update: {}, create: sk });
  }

  const existingPath = await prisma.learningPath.findFirst({ where: { titleAr: 'رحلة القراءة الأولى' } });
  if (!existingPath) {
    const lionStory = await prisma.story.findFirst({ where: { title: 'الأسد والفأر الصغير' } });
    const mathQuiz = await prisma.quiz.findFirst({ where: { title: 'أرقامي الصغيرة' } });
    const lessons: Array<{ kind: string; refId: string; titleAr: string; order: number }> = [];
    if (lionStory) lessons.push({ kind: 'STORY', refId: lionStory.id, titleAr: 'قصة الأسد والفأر الصغير', order: 0 });
    if (mathQuiz) lessons.push({ kind: 'QUIZ', refId: mathQuiz.id, titleAr: 'اختبار أرقامي الصغيرة', order: 1 });
    await prisma.learningPath.create({
      data: { titleAr: 'رحلة القراءة الأولى', titleEn: 'First Reading Journey', ageMin: 4, ageMax: 9, lessons: { create: lessons } },
    });
  }

  // New-type example questions: true/false + fill-in-the-blank quiz.
  const existingTf = await prisma.quiz.findFirst({ where: { title: 'صح أم خطأ؟ أكمل الفراغ' } });
  if (!existingTf) {
    await prisma.quiz.create({
      data: {
        title: 'صح أم خطأ؟ أكمل الفراغ', topic: 'قصص وفهم المقروء', language: 'ar', ageMin: 5, ageMax: 10, difficulty: 1, status: 'PUBLISHED',
        questions: { create: [
          { text: 'ساعد الفأر الصغير الأسد عندما وقع في الشبكة.', type: 'TRUE_FALSE', options: ['صح', 'خطأ'], correctIndex: 0, explanation: 'نعم، قرض الفأر الشبكة بأسنانه وأنقذ الأسد.', order: 0 },
          { text: 'البومة بوبي تحب قراءة …', type: 'FILL_BLANK', options: ['الكتب', 'السيارات', 'الحلوى'], correctIndex: 0, acceptedAnswers: ['الكتب', 'كتاب', 'القصص'], explanation: 'بوبي تحب الكتب والقصص.', order: 1 },
        ] },
      },
    });
  }

  const existingDrag = await prisma.quiz.findFirst({ where: { title: 'رتّب الجملة' } });
  if (!existingDrag) {
    await prisma.quiz.create({
      data: {
        title: 'رتّب الجملة', topic: 'اللغة والمفردات', language: 'ar', ageMin: 5, ageMax: 10, difficulty: 2, status: 'PUBLISHED',
        questions: { create: [
          { text: 'رتّب الكلمات لتكوّن جملة صحيحة:', type: 'DRAG_DROP', options: ['الأسد', 'في', 'الغابة', 'يعيش'], correctIndex: 0, acceptedAnswers: ['الأسد', 'يعيش', 'في', 'الغابة'], explanation: 'الجملة الصحيحة: الأسد يعيش في الغابة.', order: 0 },
        ] },
      },
    });
  }

  console.log(`Seed complete. Admin: ${adminEmail} | Demo parent: ${parentEmail} | Demo child id: ${child.id}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
