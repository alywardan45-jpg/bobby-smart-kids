import type { Book } from '../../types/models';

const BASE_TIME = 1700002000000;

interface BookSeed {
  id: string;
  titleAr: string;
  titleEn: string;
  author: string;
  descriptionAr: string;
  descriptionEn: string;
  coverEmoji: string;
  category: string;
  contentAr: string[];
  contentEn: string[];
}

const RAW_BOOKS_10_12: BookSeed[] = [
  {
    id: 'book-inventors-10-12',
    titleAr: 'ألغاز الأذكياء والمخترعين',
    titleEn: 'Smart Inventors & Puzzles',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كتاب ممتع عن المخترعين الصغار وكيف نفكر بطريقة علمية.',
    descriptionEn: 'A fun book about young inventors and scientific thinking.',
    coverEmoji: '💡',
    category: 'علوم وذكاء',
    contentAr: [
      'كل اختراع عظيم بدأ بسؤال بسيط: لماذا يحدث هذا وكيف نحسّنه؟',
      'التجربة والملاحظة هما مفتاح الاكتشاف، والمخترع يتعلم من الخطأ.',
      'جرب توماس إديسون مئات المرات قبل نجاح المصباح الكهربائي.',
      'ابدأ بتدوين أفكارك في دفتر خاص وحاول حل مشكلة يومية بسيطة.',
      'الفضول العلمي والعمل الجاد هما سر كل إنجاز عظيم!'
    ],
    contentEn: [
      'Every great invention began with a question: Why, and how can we improve it?',
      'Observation and experiments unlock discovery; mistakes teach us.',
      'Thomas Edison tested hundreds of ideas before perfecting the light bulb.',
      'Keep an idea notebook and try solving a small everyday problem.',
      'Curiosity and persistence power every great achievement!'
    ],
  },
  {
    id: 'book-dinosaurs-10-12',
    titleAr: 'عالم الديناصورات المذهل',
    titleEn: 'The Amazing World of Dinosaurs',
    author: 'مكتبة بوبي',
    descriptionAr: 'اكتشف أسرار الديناصورات العملاقة وكيف عرفنا قصتها من الحفريات.',
    descriptionEn: 'Discover giant dinosaurs and how fossils reveal their history.',
    coverEmoji: '🦕',
    category: 'تاريخ وعلوم',
    contentAr: [
      'عاشت الديناصورات قبل ملايين السنين وتنوعت بين عمالقة وصغار.',
      'البراكيوصورس كان يأكل النباتات بعنقه الطويل الذي يصل للقمم.',
      'التيرانوصور ريكس كان من آكلات اللحوم القوية والسريعة.',
      'يدرس العلماء الحفريات المتحجرة في الصخور لفهم حياتها.',
      'كل حفرية تُكتشف تضيف صفحة جديدة لتاريخ كوكبنا!'
    ],
    contentEn: [
      'Dinosaurs lived millions of years ago in astonishing shapes and sizes.',
      'Brachiosaurus grazed high treetops with its towering neck.',
      'Tyrannosaurus Rex was a powerful predator with sharp teeth.',
      'Scientists study fossils preserved in stone to reconstruct their lives.',
      'Every fossil adds a fresh page to Earth’s ancient history!'
    ],
  },
  {
    id: 'book-coding-10-12',
    titleAr: 'كيف تفكر الحواسيب؟',
    titleEn: 'How Do Computers Think?',
    author: 'أكاديمية بوبي',
    descriptionAr: 'مقدمة مبسطة وممتعة إلى عالم البرمجة والخوارزميات.',
    descriptionEn: 'A fun introduction to coding, logic, and algorithms.',
    coverEmoji: '💻',
    category: 'برمجة ومنطق',
    contentAr: [
      'الحاسوب سريع جداً لكنه ينفذ التعليمات التي نكتبها خطوة بخطوة.',
      'تسمى هذه الخطوات المرتبة "خوارزمية" وتشبه وصفة الطبخ.',
      'تستخدم الحواسيب الأصفار والآحاد (0 و 1) لتمثيل البيانات.',
      'تعلم البرمجة يتيح لك تصميم ألعاب وتطبيقات مفيدة.',
      'فكر بوضوح وقسّم المشكلة الكبيرة إلى خطوات صغيرة!'
    ],
    contentEn: [
      'Computers are super fast, yet they follow exact step-by-step code.',
      'An ordered set of steps is called an algorithm, like a recipe.',
      'Computers represent data using binary zeros and ones (0 and 1).',
      'Coding lets you build your own games and helpful apps.',
      'Break big problems into tiny clear steps to solve them!'
    ],
  },
  {
    id: 'book-10-12-ibn-al-haytham',
    titleAr: 'الحسن بن الهيثم وعلم الضوء',
    titleEn: 'Ibn al-Haytham & Optics',
    author: 'بوبي البومة',
    descriptionAr: 'كيف أسّس العالم العربي علم البصريات والتجربة العلمية؟',
    descriptionEn: 'How the pioneer of optics changed how we understand light.',
    coverEmoji: '🔬',
    category: 'تاريخ وعلوم',
    contentAr: [
      'كان الحسن بن الهيثم عالماً عبقرياً عاش قبل أكثر من ألف عام.',
      'أثبت أننا نرى الأشياء لأن الضوء ينعكس عنها إلى أعيننا.',
      'استخدم الغرفة المظلمة (القمرة) التي مهّدت لاختراع الكاميرا.',
      'آمن بأن التجربة والملاحظة هما أساس إثبات أي فكرة علمية.',
      'يُلقب حتى اليوم بأبي علم البصريات والمنهج العلمي!'
    ],
    contentEn: [
      'Ibn al-Haytham was a brilliant scientist over a thousand years ago.',
      'He proved we see objects because light reflects into our eyes.',
      'His dark pinhole room paved the way for modern cameras.',
      'He championed experiments to test every scientific idea.',
      'Today he is celebrated as a father of optics and science!'
    ],
  },
  {
    id: 'book-10-12-ai-basics',
    titleAr: 'الذكاء الاصطناعي ببساطة',
    titleEn: 'AI Explained Simply',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف تتعلم الآلات من البيانات لتساعدنا في حياتنا اليومية؟',
    descriptionEn: 'How smart software learns patterns from data to help us.',
    coverEmoji: '🤖',
    category: 'برمجة ومنطق',
    contentAr: [
      'الذكاء الاصطناعي برامج حاسوبية تتعرف على الأنماط في البيانات.',
      'تساعدنا هذه البرامج في الترجمة وفهم الصور وتنظيم المهام.',
      'الآلة لا تمتلك مشاعر أو وعياً، بل تعتمد على الرياضيات والتدريب.',
      'الإنسان هو من يوجه هذه الأدوات لتكون آمنة وعادلة ومفيدة.',
      'التفكير النقدي والأخلاق هما أهم مهارة في عصر التكنولوجيا!'
    ],
    contentEn: [
      'AI is software that learns to spot useful patterns in data.',
      'It helps translate languages, recognize images, and organize tasks.',
      'Machines do not feel emotions—they rely on math and training.',
      'Humans guide AI tools to stay safe, fair, and helpful.',
      'Critical thinking and ethics matter most in the tech age!'
    ],
  },
  {
    id: 'book-10-12-black-holes',
    titleAr: 'الثقوب السوداء في الفضاء',
    titleEn: 'Mysteries of Black Holes',
    author: 'بوبي البومة',
    descriptionAr: 'ما هي الثقوب السوداء ولماذا لا يستطيع الضوء الهروب منها؟',
    descriptionEn: 'What makes black holes so powerful that light cannot escape?',
    coverEmoji: '🕳️',
    category: 'فضاء وفيزياء',
    contentAr: [
      'يتكون الثقب الأسود عندما ينهار نجم ضخم جداً تحت جاذبيته.',
      'جاذبيته هائلة لدرجة أن حتى الضوء لا يستطيع الإفلات منه.',
      'يرصد العلماء الثقوب السوداء بمراقبة حركة النجوم والغاز حولها.',
      'في عام 2019 نجح الفلكيون في التقاط أول صورة لظل ثقب أسود.',
      'الكون واسع ومليء بأسرار لم نكتشف إلا القليل منها بعد!'
    ],
    contentEn: [
      'A black hole forms when a massive star collapses inward.',
      'Its gravity is so intense that even light cannot escape.',
      'Astronomers detect them by watching stars orbit nearby.',
      'In 2019 scientists captured the first image of a black hole’s shadow.',
      'The universe still holds countless wonders waiting to be found!'
    ],
  },
  {
    id: 'book-10-12-climate-change',
    titleAr: 'فهم التغير المناخي',
    titleEn: 'Understanding Climate Change',
    author: 'مكتبة بوبي',
    descriptionAr: 'لماذا ترتفع حرارة الأرض وكيف نساهم في حماية المناخ؟',
    descriptionEn: 'Why Earth is warming and how we can help protect it.',
    coverEmoji: '🌡️',
    category: 'بيئة ومناخ',
    contentAr: [
      'تحيط بالأرض غازات تحفظ الدفء اللازم للحياة على الكوكب.',
      'زيادة دخان المصانع والوقود الأحفوري تسبب احتباس حرارة أكثر.',
      'يؤدي ذلك إلى ذوبان الجليد وتغيرات في الطقس والأمطار.',
      'الحل يبدأ بالطاقة النظيفة والتشجير وتقليل النفايات.',
      'وعي الشباب اليوم يصنع مستقبلاً أخضر أكثر أماناً للجميع!'
    ],
    contentEn: [
      'Greenhouse gases wrap Earth like a blanket keeping it warm.',
      'Too much pollution traps extra heat and warms our climate.',
      'This melts ice sheets and shifts rain and weather patterns.',
      'Clean energy, planting trees, and cutting waste help fix it.',
      'Informed young people shape a safer, greener future!'
    ],
  },
  {
    id: 'book-10-12-al-khwarizmi',
    titleAr: 'الخوارزمي وأسرار الجبر',
    titleEn: 'Al-Khwarizmi & Algebra',
    author: 'بوبي البومة',
    descriptionAr: 'تعرف على العالم الذي حمل علم الخوارزميات اسمه!',
    descriptionEn: 'Meet the scholar who gave his name to algorithms and algebra.',
    coverEmoji: '📐',
    category: 'تاريخ وعلوم',
    contentAr: [
      'ألف الخوارزمي كتاباً عظيماً أسّس فيه علم الجبر الحديث.',
      'ساعد على نشر الأرقام الهندية العربية التي نستخدمها اليوم.',
      'كلمة "خوارزمية" في البرمجة مأخوذة مباشرة من اسمه!',
      'أثرت أعماله في علماء العالم لقرون في الرياضيات والفلك.',
      'الرياضيات لغة الكون التي تجمع بين الحضارات والعصور.'
    ],
    contentEn: [
      'Al-Khwarizmi wrote a famous book founding modern algebra.',
      'He helped spread the Hindu-Arabic numerals used worldwide.',
      'The coding word "algorithm" comes directly from his name!',
      'His work guided math and astronomy for many centuries.',
      'Mathematics is a universal language connecting all cultures.'
    ],
  },
  {
    id: 'book-10-12-cyber-safety',
    titleAr: 'الأمان الرقمي والإنترنت الذكي',
    titleEn: 'Smart Cyber Safety',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف تحمي خصوصيتك وكلمات مرورك عند استخدام الإنترنت؟',
    descriptionEn: 'How to protect your privacy and stay smart online.',
    coverEmoji: '🛡️',
    category: 'مهارات الحياة',
    contentAr: [
      'كلمة المرور القوية يجب أن تكون طويلة ومتنوعة ولا تُشارك مع أحد.',
      'لا ترسل معلوماتك الشخصية أو عنوان بيتك للغرباء عبر الإنترنت.',
      'فكر جيداً قبل الضغط على الروابط المجهولة أو الرسائل الغريبة.',
      'تحقق من مصدر الأخبار قبل تصديقها أو مشاركتها مع أصدقائك.',
      'المواطن الرقمي الذكي يوازن بين التكنولوجيا والحياة الواقعية.'
    ],
    contentEn: [
      'Strong passwords are long, unique, and kept strictly private.',
      'Never share personal details or home addresses with strangers.',
      'Pause before clicking unknown links or surprise messages.',
      'Check reliable sources before believing or sharing news.',
      'Smart digital citizens balance screens with real-world life.'
    ],
  },
  {
    id: 'book-10-12-dna-code',
    titleAr: 'الحمض النووي: شفرة الحياة',
    titleEn: 'DNA: The Code of Life',
    author: 'مكتبة بوبي',
    descriptionAr: 'ما هو الشريط اللولبي الذي يحمل صفات الكائنات الحية؟',
    descriptionEn: 'The twisted ladder carrying instructions for living things.',
    coverEmoji: '🧬',
    category: 'علوم وذكاء',
    contentAr: [
      'داخل كل خلية حية يوجد جزيء مدهش يسمى الحمض النووي (DNA).',
      'يبدو شكله مثل سلم حلزوني طويل يضم تعليمات بناء الجسم.',
      'هو المسؤول عن لون العيون والشعر وكثير من الصفات الوراثية.',
      'يتشابه البشر بنسبة كبيرة جداً مما يجعلنا عائلة واحدة.',
      'فهم هذه الشفرة يساعد الأطباء على علاج الكثير من الأمراض.'
    ],
    contentEn: [
      'Inside almost every cell lives an amazing molecule called DNA.',
      'It looks like a twisted ladder packed with body instructions.',
      'It shapes traits like eye color, hair texture, and growth.',
      'All humans share almost all of our DNA like one big family.',
      'Studying DNA helps doctors discover better treatments.'
    ],
  },
  {
    id: 'book-10-12-internet-works',
    titleAr: 'كيف يعمل الإنترنت؟',
    titleEn: 'How the Internet Works',
    author: 'أكاديمية بوبي',
    descriptionAr: 'رحلة رسالة إلكترونية عبر الكابلات البحرية والأقمار الصناعية.',
    descriptionEn: 'Follow a message traveling through undersea cables.',
    coverEmoji: '🌐',
    category: 'برمجة ومنطق',
    contentAr: [
      'الإنترنت شبكة عالمية ضخمة تربط ملايين الحواسيب والهواتف.',
      'تُقسَّم رسالتك إلى حزم صغيرة من البيانات تسافر بسرعة الضوء.',
      'تمر معظم البيانات عبر كابلات ألياف ضوئية عملاقة تحت المحيطات!',
      'عند وصولها، تُجمّع الحزم من جديد لتظهر الصورة أو الرسالة.',
      'إنها من أعظم البنى الهندسية التي ابتكرها الإنسان.'
    ],
    contentEn: [
      'The internet is a huge global web linking billions of devices.',
      'Your message splits into tiny packets racing at light speed.',
      'Most global data travels through fiber cables under the ocean!',
      'At the destination, packets reassemble into your video or text.',
      'It is one of humanity’s greatest engineering creations.'
    ],
  },
  {
    id: 'book-10-12-newton-gravity',
    titleAr: 'نيوتن وقوانين الحركة',
    titleEn: 'Newton & Laws of Motion',
    author: 'بوبي البومة',
    descriptionAr: 'كيف قادت تفاحة ساقطة إلى فهم الجاذبية وحركة الكواكب؟',
    descriptionEn: 'How a falling apple inspired the laws of gravity and motion.',
    coverEmoji: '🍎',
    category: 'فضاء وفيزياء',
    contentAr: [
      'تساءل إسحاق نيوتن: لماذا تسقط التفاحة للأسفل ولا تطير للأعلى؟',
      'اكتشف أن الجاذبية قوة تسحب الأجسام نحو الأرض وتبقي الكواكب في مدارها.',
      'شرح قوانين الحركة التي تفسر حركة السيارات والصواريخ.',
      'القانون الثالث يقول: لكل فعل رد فعل مساوٍ له ومضاد في الاتجاه.',
      'سؤال بسيط في لحظة هدوء قد يغير فهمنا للعالم!'
    ],
    contentEn: [
      'Isaac Newton asked: Why do apples fall down instead of floating up?',
      'He explained gravity pulls objects down and keeps planets orbiting.',
      'His laws of motion explain cars, balls, and flying rockets.',
      'Every action has an equal and opposite reaction.',
      'A single curious question can change how we see the universe!'
    ],
  },
  {
    id: 'book-10-12-robotics',
    titleAr: 'عالم الروبوتات الحديثة',
    titleEn: 'Modern Robotics',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف تُجمع الحساسات والمحركات والبرمجة لصنع روبوت ذكي؟',
    descriptionEn: 'How sensors, motors, and code combine to build robots.',
    coverEmoji: '🦾',
    category: 'برمجة ومنطق',
    contentAr: [
      'يتكون الروبوت من حساسات ترى وتسمع، وعقل برمجي، ومحركات للحركة.',
      'تُستخدم الروبوتات في المصانع واستكشاف المريخ وأعماق البحار.',
      'الروبوتات الطبية تساعد الجراحين على إجراء عمليات دقيقة جداً.',
      'يتعلم الطلاب اليوم بناء روبوتات صغيرة بمسابقات العلوم.',
      'الروبوت أداة ذكية تُضاعف قدرات الإنسان وإبداعه.'
    ],
    contentEn: [
      'Robots combine sensors to perceive, code to decide, and motors to move.',
      'They build cars in factories and explore Mars and deep oceans.',
      'Medical robots assist surgeons with ultra-precise care.',
      'Students worldwide build mini-robots in science competitions.',
      'Robots are smart tools amplifying human creativity.'
    ],
  },
  {
    id: 'book-10-12-financial-literacy',
    titleAr: 'الادخار وإدارة المصروف',
    titleEn: 'Smart Saving & Money Skills',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم الفرق بين الحاجات والرغبات وكيف تخطط لأهدافك.',
    descriptionEn: 'Learn needs vs. wants and how saving reaches big goals.',
    coverEmoji: '💰',
    category: 'مهارات الحياة',
    contentAr: [
      'الحاجات أشياء ضرورية كالطعام والكتب، أما الرغبات فكماليات.',
      'تخصيص جزء صغير من مصروفك للادخار يبني عادة ممتازة.',
      'الادخار الصبور يساعدك على تحقيق أهداف أكبر مثل دراجة أو دورة.',
      'التفكير قبل الشراء يحمينا من التبذير ويزيد من حكمتنا.',
      'إدارة المال مهارة حياة مهمة تبدأ من خطوات صغيرة!'
    ],
    contentEn: [
      'Needs are essentials like food and books; wants are extras.',
      'Saving a small slice of your allowance builds a great habit.',
      'Patient saving helps reach bigger goals like a bike or course.',
      'Pausing before buying protects against wasteful spending.',
      'Smart money habits start early with simple daily choices!'
    ],
  },
  {
    id: 'book-10-12-ancient-inventions',
    titleAr: 'اختراعات غيّرت مجرى التاريخ',
    titleEn: 'Inventions That Changed History',
    author: 'مكتبة بوبي',
    descriptionAr: 'من العجلة والطباعة إلى البوصلة والكهرباء والإنترنت.',
    descriptionEn: 'From the wheel and printing press to electricity and Wi-Fi.',
    coverEmoji: '⚙️',
    category: 'تاريخ وعلوم',
    contentAr: [
      'اختراع العجلة سهّل نقل البضائع والسفر عبر المسافات الطويلة.',
      'المطبعة نشرت الكتب وجعلت المعرفة متاحة للجميع.',
      'البوصلة ساعدت البحارة على استكشاف قارات وبحار جديدة.',
      'الكهرباء أنارت المدن وشغّلت المستشفيات والمدارس والمصانع.',
      'كل جيل يبني فوق اختراعات من سبقه ليجعل الحياة أسهل.'
    ],
    contentEn: [
      'The wheel transformed travel and heavy transport forever.',
      'The printing press spread books and learning to everyone.',
      'The compass opened ocean routes to distant continents.',
      'Electricity lit up cities, hospitals, schools, and homes.',
      'Each generation builds on earlier breakthroughs!'
    ],
  },
  {
    id: 'book-10-12-critical-thinking',
    titleAr: 'كيف نفكر تفكيراً نقدياً؟',
    titleEn: 'Art of Critical Thinking',
    author: 'أكاديمية بوبي',
    descriptionAr: 'مهارات طرح الأسئلة الذكية والتمييز بين الحقيقة والرأي.',
    descriptionEn: 'Ask smart questions and tell facts apart from opinions.',
    coverEmoji: '🧩',
    category: 'علوم وذكاء',
    contentAr: [
      'الحقيقة معلومة يمكن التحقق منها بالدليل والتجربة.',
      'أما الرأي فهو وجهة نظر شخصية قد تختلف من إنسان لآخر.',
      'اسأل دائماً: ما الدليل؟ ومن هو مصدر هذه المعلومة؟',
      'الاستماع لآراء الآخرين باحترام يوسّع مداركنا وأفكارنا.',
      'العقل المتسائل لا ينخدع بسهولة ويجد حلولاً أذكى!'
    ],
    contentEn: [
      'A fact can be checked and proven with solid evidence.',
      'An opinion expresses a personal view that varies by person.',
      'Always ask: What is the proof, and who is the source?',
      'Listening respectfully to others widens our perspective.',
      'A questioning mind solves problems more wisely!'
    ],
  },
  {
    id: 'book-10-12-mars-mission',
    titleAr: 'الرحلة نحو كوكب المريخ',
    titleEn: 'Mission to Mars',
    author: 'بوبي البومة',
    descriptionAr: 'كيف يخطط العلماء لإرسال رواد فضاء إلى الكوكب الأحمر؟',
    descriptionEn: 'How scientists plan future journeys to the Red Planet.',
    coverEmoji: '🚀',
    category: 'فضاء وفيزياء',
    contentAr: [
      'تستغرق الرحلة إلى المريخ عدة أشهر عبر الفضاء السحيق.',
      'تعمل مركبات الاستكشاف مثل بيرسيفيرنس على تحليل صخور المريخ.',
      'أكبر التحديات توفير الهواء والماء والطاقة والحماية من الإشعاع.',
      'تساعدنا دراسة المريخ على فهم تاريخ كوكبنا الأرضي أيضاً.',
      'ربما يكون أحد رواد المريخ الأوائل طالباً يقرأ الآن!'
    ],
    contentEn: [
      'A trip to Mars takes several months across deep space.',
      'Rovers like Perseverance analyze Martian rocks and soil.',
      'Key challenges include air, water, power, and radiation shields.',
      'Studying Mars also reveals clues about Earth’s past.',
      'One of the first Mars explorers could be reading right now!'
    ],
  },
  {
    id: 'book-10-12-electricity-basics',
    titleAr: 'أسرار الدوائر الكهربائية',
    titleEn: 'Secrets of Electric Circuits',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف يتدفق التيار الكهربائي ليضيء المصابيح والأجهزة؟',
    descriptionEn: 'How electrons flow through circuits to light bulbs.',
    coverEmoji: '⚡',
    category: 'فضاء وفيزياء',
    contentAr: [
      'الدائرة الكهربائية مسار مغلق تتدفق عبره الإلكترونات الصغيرة.',
      'نحتاج إلى مصدر طاقة مثل البطارية، وأسلاك موصلة، ومصباح.',
      'المفتاح الكهربائي يتحكم في فتح أو إغلاق المسار بسهولة.',
      'المعادن مثل النحاس موصلة ممتازة، بينما المطاط عازل يحمينا.',
      'لا نعبث أبداً بالمقابس الكهربائية لأن السلامة أولاً!'
    ],
    contentEn: [
      'A circuit is a closed loop where tiny electrons flow.',
      'It needs a power source like a battery, wires, and a load.',
      'A switch opens or closes the path cleanly.',
      'Metals like copper conduct electricity; rubber insulates it.',
      'Always respect electrical safety around home outlets!'
    ],
  },
  {
    id: 'book-10-12-deep-sea-trenches',
    titleAr: 'خندق ماريانا العميق',
    titleEn: 'The Mariana Trench',
    author: 'مكتبة بوبي',
    descriptionAr: 'أعمق نقطة معروفة في محيطات العالم وأسرارها المظلمة.',
    descriptionEn: 'The deepest point in the ocean and its glowing creatures.',
    coverEmoji: '🌊',
    category: 'بيئة ومناخ',
    contentAr: [
      'يقع خندق ماريانا في المحيط الهادئ بعمق يقارب 11 كيلومتراً.',
      'الضغط هناك هائل جداً والظلام تام لأن ضوء الشمس لا يصل.',
      'رغم ذلك تعيش كائنات عجيبة تصنع ضوءاً حيوياً خاصاً بها!',
      'يزور العلماء الأعماق بغواصات متطورة جداً لدراسة الحياة هناك.',
      'لا يزال أكثر من ثمانين بالمئة من قاع المحيط غير مستكشف!'
    ],
    contentEn: [
      'The Mariana Trench plunges nearly 11 kilometers deep.',
      'Pressure is crushing and sunlight never reaches the floor.',
      'Still, eerie creatures thrive there making their own glow!',
      'Special submarines let scientists study this hidden realm.',
      'Most of Earth’s ocean floor remains unexplored!'
    ],
  },
  {
    id: 'book-10-12-ibn-battuta',
    titleAr: 'رحلات ابن بطوطة العجيبة',
    titleEn: 'Travels of Ibn Battuta',
    author: 'مكتبة بوبي',
    descriptionAr: 'قصة أعظم رحالة قطع أكثر من مئة ألف كيلومتر استكشافاً.',
    descriptionEn: 'The epic journey of a medieval explorer across continents.',
    coverEmoji: '🧭',
    category: 'تاريخ وعلوم',
    contentAr: [
      'وُلد ابن بطوطة في طنجة بالمغرب وانطلق في رحلة دامت قرابة 30 عاماً.',
      'زار أفريقيا والشرق الأوسط والهند والصين ومدناً لا تُحصى.',
      'دوّن مشاهداته عن الثقافات والأسواق والعلماء في كتاب مشهور.',
      'واجه عواصف وبحاراً ومغامرات لكنه واصل الشغف بالمعرفة.',
      'السفر والقراءة يفتحان لنا نوافذ على شعوب العالم.'
    ],
    contentEn: [
      'Born in Tangier, Ibn Battuta traveled for nearly thirty years.',
      'He visited Africa, the Middle East, India, China, and beyond.',
      'He recorded customs, markets, and scholars in a famous book.',
      'Despite storms and long roads, curiosity kept him moving.',
      'Travel and reading open windows to cultures worldwide.'
    ],
  },
  {
    id: 'book-10-12-logic-puzzles',
    titleAr: 'ألغاز المنطق والتحدي',
    titleEn: 'Logic Puzzles & Brainteasers',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تمارين ذهنية ذكية لتدريب التركيز والانتباه السريع.',
    descriptionEn: 'Fun brainteasers to sharpen focus and logic.',
    coverEmoji: '🧠',
    category: 'علوم وذكاء',
    contentAr: [
      'الشيء الذي يمشي بلا أرجل ويبكي بلا عيون؟ إنها السحابة!',
      'كلما أخذت منه كبر، وكلما وضعت فيه صغر؟ إنها الحفرة!',
      'في السباق، إذا تجاوزت المتسابق الثاني فما ترتيبك؟ الثاني!',
      'الألغاز تدرب الدماغ على التفكير خارج الصندوق المألوف.',
      'تحدَّ أصدقاءك وعائلتك بلعبة ألغاز أسبوعية ممتعة!'
    ],
    contentEn: [
      'What has hands yet cannot clap? A ticking clock!',
      'What gets wetter the more it dries? A soft towel!',
      'If you pass the person in 2nd place, what place are you? 2nd!',
      'Riddles train your brain to think outside the box.',
      'Challenge friends and family to a weekly puzzle night!'
    ],
  },
  {
    id: 'book-10-12-stars-life',
    titleAr: 'دورة حياة النجوم',
    titleEn: 'Life Cycle of a Star',
    author: 'بوبي البومة',
    descriptionAr: 'كيف تولد النجوم داخل السدم وتلمع لمليارات السنين؟',
    descriptionEn: 'How stars ignite inside nebulae and shine for billions of years.',
    coverEmoji: '⭐',
    category: 'فضاء وفيزياء',
    contentAr: [
      'تولد النجوم داخل سحب عملاقة من الغاز والغبار تسمى السدم.',
      'تسحب الجاذبية الغاز معاً حتى تشتعل الطاقة في مركز النجم.',
      'تعيش النجوم المتوسطة مثل شمسنا قرابة عشرة مليارات سنة.',
      'النجوم الضخمة قد تنفجر في نهاية حياتها بانفجار ساطع يسمى مستعراً أعظم.',
      'الذرات في أجسامنا نفسها صُنعت قديماً داخل النجوم!'
    ],
    contentEn: [
      'Stars are born inside giant clouds of gas called nebulae.',
      'Gravity squeezes the gas until nuclear light ignites inside.',
      'Average stars like our Sun shine for about ten billion years.',
      'Massive stars can end in dazzling supernova explosions.',
      'Even elements inside our bodies were forged in ancient stars!'
    ],
  },
  {
    id: 'book-10-12-public-speaking',
    titleAr: 'فن الإلقاء والتحدث بثقة',
    titleEn: 'Speaking with Confidence',
    author: 'أكاديمية بوبي',
    descriptionAr: 'نصائح عملية لتقديم عرضك المدرسي بهدوء وتميز.',
    descriptionEn: 'Practical tips to ace school presentations calmly.',
    coverEmoji: '🎙️',
    category: 'مهارات الحياة',
    contentAr: [
      'ابدأ تحضيرك بكتابة النقاط الأساسية فقط لا كل الكلمات.',
      'تدرّب بصوت مسموع أمام المرآة أو مع أحد أفراد عائلتك.',
      'وزّع نظرك بلطف على الحضور وتنفس بهدوء قبل البدء.',
      'استخدم أمثلة بسيطة وقصة قصيرة لجذب انتباه المستمعين.',
      'التحدث بثقة مهارة تتطور بالتدريب والممارسة!'
    ],
    contentEn: [
      'Prepare short key bullet points instead of memorizing every word.',
      'Practice speaking aloud in front of a mirror or family.',
      'Look around the audience kindly and take a calm breath.',
      'Use simple examples or a quick story to hold interest.',
      'Confident speaking grows stronger with every practice!'
    ],
  },
  {
    id: 'book-10-12-renewable-future',
    titleAr: 'مستقبل المدن الخضراء',
    titleEn: 'Future Green Cities',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف يصمم المعماريون مدناً ذكية صديقة للبيئة؟',
    descriptionEn: 'How architects design smart, eco-friendly cities.',
    coverEmoji: '🏙️',
    category: 'بيئة ومناخ',
    contentAr: [
      'المدن الخضراء تعتمد على الأشجار فوق الأسطح لتلطيف الجو.',
      'تستخدم الحافلات الكهربائية ومسارات الدراجات لتقليل الزحام.',
      'تجمع مياه الأمطار وتعيد استخدامها لري الحدائق العامة.',
      'تولّد المباني الحديثة جزءاً من كهربائها من الألواح الشمسية.',
      'التصميم الذكي يحقق راحة الإنسان ويحافظ على الطبيعة معاً.'
    ],
    contentEn: [
      'Green cities plant rooftop gardens to cool warm streets.',
      'Electric buses and bike lanes cut traffic and smog.',
      'Rainwater harvesting keeps public parks green and thriving.',
      'Modern roofs generate clean power using solar panels.',
      'Smart design balances human comfort with nature’s health.'
    ],
  },
  {
    id: 'book-10-12-databases-intro',
    titleAr: 'كيف تحفظ التطبيقات بياناتنا؟',
    titleEn: 'How Apps Store Data',
    author: 'أكاديمية بوبي',
    descriptionAr: 'فكرة قواعد البيانات والجداول بشكل مبسط وممتع.',
    descriptionEn: 'A simple look at databases, tables, and saving progress.',
    coverEmoji: '🗄️',
    category: 'برمجة ومنطق',
    contentAr: [
      'عندما تحفظ نتيجتك في لعبة، تُخزن داخل قاعدة بيانات منظمة.',
      'تشبه قاعدة البيانات خزانة ملفات مرتبة في جداول وصفوف.',
      'كل عنصر له رقم تعريف فريد (ID) ليسهل العثور عليه فوراً.',
      'بعض التطبيقات تعمل محلياً على جهازك دون الحاجة للإنترنت!',
      'النظام الجيد للبيانات يجعل التطبيقات سريعة وموثوقة.'
    ],
    contentEn: [
      'When a game saves your high score, it uses a database.',
      'Databases act like tidy filing cabinets with neat tables.',
      'Every record has a unique ID for super fast lookup.',
      'Some apps even save locally right on your own device!',
      'Clean data organization keeps apps quick and reliable.'
    ],
  },
  {
    id: 'book-10-12-sound-light-speed',
    titleAr: 'سباق الضوء والصوت',
    titleEn: 'Light vs. Sound Speed',
    author: 'بوبي البومة',
    descriptionAr: 'لماذا نرى وميض البرق قبل أن نسمع صوت الرعد؟',
    descriptionEn: 'Why do we see lightning before hearing thunder?',
    coverEmoji: '🌩️',
    category: 'فضاء وفيزياء',
    contentAr: [
      'يسافر الضوء بسرعة مذهلة تقارب 300 ألف كيلومتر في الثانية!',
      'بينما يسافر الصوت في الهواء بسرعة أبطأ بكثير.',
      'لذلك نرى البرق في اللحظة نفسها ثم يصلنا صوت الرعد لاحقاً.',
      'يمكنك تقدير بُعد العاصفة بعدّ الثواني بين البرق والرعد.',
      'الفيزياء تشرح لنا كل الظواهر المثيرة حولنا بدقة.'
    ],
    contentEn: [
      'Light zooms at nearly 300,000 kilometers every single second!',
      'Sound travels through air much more slowly than light.',
      'That is why lightning flashes before thunder rumbles.',
      'Counting seconds between flash and boom estimates storm distance.',
      'Physics turns everyday mysteries into clear answers!'
    ],
  },
  {
    id: 'book-10-12-al-jazari',
    titleAr: 'الجزري: مهندس الآلات المدهشة',
    titleEn: 'Al-Jazari: Master Engineer',
    author: 'مكتبة بوبي',
    descriptionAr: 'تعرف على مبتكر الساعات المائية الآلية والأنظمة الميكانيكية.',
    descriptionEn: 'Meet the medieval engineer who built clever water machines.',
    coverEmoji: '🕰️',
    category: 'تاريخ وعلوم',
    contentAr: [
      'عاش الجزري قبل ثمانمئة عام وكان من أبرع المهندسين والمخترعين.',
      'صمّم ساعة الفيل المائية التي كانت تجمع بين العلم والفن.',
      'اخترع مضخات ذكية لرفع الماء لري الحقول بسهولة.',
      'وثّق كل اختراعاته برسوم واضحة في كتاب شهير للهندسة.',
      'إبداعه ألهم المهندسين في تصميم الآلات الحديثة لاحقاً.'
    ],
    contentEn: [
      'Al-Jazari lived 800 years ago as a brilliant inventor.',
      'He built the famous Elephant Clock blending art and science.',
      'He designed clever pumps to lift water for farming fields.',
      'He drew detailed guides explaining every machine clearly.',
      'His ingenuity inspired modern mechanical engineering.'
    ],
  },
  {
    id: 'book-10-12-growth-mindset',
    titleAr: 'عقلية النمو والتطور',
    titleEn: 'The Growth Mindset',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف تحول عبارة "لا أعرف" إلى "لا أعرف بعد"؟',
    descriptionEn: 'Turn "I cannot do it" into "I cannot do it yet!"',
    coverEmoji: '🌱',
    category: 'مهارات الحياة',
    contentAr: [
      'الذكاء ليس ثابتاً، بل ينمو ويتقوى بالممارسة والتحدي.',
      'عندما تواجه مسألة صعبة قل: لم أتقنها بعد، وسأتعلمها.',
      'الناجحون يرحبون بالملاحظات المفيدة لأنها تحسّن مستواهم.',
      'قارن نفسك اليوم بما كنت عليه بالأمس لا بالآخرين.',
      'ثقتك بقدرتك على التعلم هي أعظم قوة تمتلكها!'
    ],
    contentEn: [
      'Abilities are not fixed—they grow stronger through practice.',
      'When stuck on something tough, add the magic word: YET.',
      'Helpful feedback is a map guiding you to improve.',
      'Compare yourself to yesterday rather than anyone else.',
      'Believing you can learn is your greatest superpower!'
    ],
  },
  {
    id: 'book-10-12-immune-system',
    titleAr: 'جيش المناعة داخل جسمك',
    titleEn: 'Your Body’s Immune Army',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف تدافع خلايا الدم البيضاء عنك ضد الجراثيم؟',
    descriptionEn: 'How white blood cells guard you from germs every day.',
    coverEmoji: '🛡️',
    category: 'علوم وذكاء',
    contentAr: [
      'جسمك يمتلك جهازاً ذكياً للدفاع يسمى جهاز المناعة.',
      'تجوب خلايا الدم البيضاء جسمك لترصد أي ميكروبات غريبة.',
      'تتذكر المناعة الجراثيم القديمة لتواجهها بسرعة أكبر لاحقاً.',
      'النوم الكافي والرياضة والخضروات تقوي هذا الجيش الرائع.',
      'جسمك معجزة طبيعية تحميك كل لحظة دون أن تشعر!'
    ],
    contentEn: [
      'Your body runs a smart defense team called the immune system.',
      'White blood cells patrol to spot and clear out germs.',
      'It even remembers past germs to defeat them faster later.',
      'Sleep, exercise, and fresh veggies keep this team strong.',
      'Your body works quietly around the clock to protect you!'
    ],
  },
  {
    id: 'book-10-12-coding-loops',
    titleAr: 'الحلقات والشروط في البرمجة',
    titleEn: 'Loops & Conditionals',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم فكرة (إذا كان / وإلا) والتكرار في تصميم الألعاب.',
    descriptionEn: 'Learn if-else choices and loops used in every video game.',
    coverEmoji: '🔁',
    category: 'برمجة ومنطق',
    contentAr: [
      'الشرط (if/else) يساعد البرنامج على اتخاذ قرار ذكي.',
      'مثلاً: إذا جمع اللاعب 10 نجوم، اعرض رسالة الفوز!',
      'الحلقة (Loop) تنفذ نفس الخطوة عدة مرات دون إعادة الكتابة.',
      'تستخدمها الألعاب لتحريك الشخصيات وحساب النقاط باستمرار.',
      'فهم هذه القواعد البسيطة يجعلك قادراً على برمجة أفكارك!'
    ],
    contentEn: [
      'Conditionals (if/else) let programs make smart choices.',
      'Example: IF player collects 10 stars, THEN show victory!',
      'Loops repeat actions smoothly without rewriting code.',
      'Games use them constantly for movement and scoring.',
      'Mastering these basics lets you code your own ideas!'
    ],
  },
  {
    id: 'book-10-12-ocean-currents',
    titleAr: 'الأنهار الخفية في المحيط',
    titleEn: 'Rivers Inside the Ocean',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف تنقل التيارات البحرية الدفء والغذاء حول الأرض؟',
    descriptionEn: 'How ocean currents move warmth and life worldwide.',
    coverEmoji: '🌀',
    category: 'بيئة ومناخ',
    contentAr: [
      'تتحرك داخل المحيطات تيارات ضخمة تشبه الأنهار الجارية.',
      'تحركها الرياح وتغيرات درجة الحرارة وملوحة الماء.',
      'تنقل المياه الدافئة من خط الاستواء نحو المناطق الباردة.',
      'تؤثر هذه التيارات بشكل كبير في مناخ القارات والمدن الساحلية.',
      'كل جزء من كوكبنا مرتبط بالآخر في توازن بديع!'
    ],
    contentEn: [
      'Giant moving streams flow continuously inside the oceans.',
      'Winds, water temperature, and salt levels push them along.',
      'They carry warm water from the equator toward cooler lands.',
      'Currents play a huge role in shaping coastal climates.',
      'Every part of Earth connects in one delicate balance!'
    ],
  },
  {
    id: 'book-10-12-telescopes',
    titleAr: 'التلسكوبات والنظر للماضي',
    titleEn: 'Telescopes & Looking Back',
    author: 'بوبي البومة',
    descriptionAr: 'كيف ترينا التلسكوبات الفضائية ضوء النجوم من ملايين السنين؟',
    descriptionEn: 'How space telescopes capture ancient starlight.',
    coverEmoji: '🔭',
    category: 'فضاء وفيزياء',
    contentAr: [
      'تجمع التلسكوبات الضوء البعيد وتكبّر الصور لنرى المجرات.',
      'تلسكوب جيمس ويب يسبح في الفضاء بعيداً عن تشويش الغلاف الجوي.',
      'لأن الضوء يأخذ وقتاً طويلاً ليصلنا، فنحن نرى النجوم في ماضيها!',
      'كل صورة جديدة تكشف كواكب وأسراراً لم يرها أحد قبلنا.',
      'الفضاء هو أعظم مختبر علمي يفتح أبوابه للبشرية.'
    ],
    contentEn: [
      'Telescopes gather faint light to magnify distant galaxies.',
      'Space telescopes orbit above air clouds for crystal views.',
      'Because light takes time to travel, we see stars as they were!',
      'Every snapshot reveals newborn stars and alien worlds.',
      'Space is humanity’s grandest science laboratory.'
    ],
  },
  {
    id: 'book-10-12-speed-reading',
    titleAr: 'كيف أقرأ بفهم وسرعة؟',
    titleEn: 'Reading Smart & Fast',
    author: 'أكاديمية بوبي',
    descriptionAr: 'طرق عملية لتذكر الأفكار الأساسية من الكتب والدروس.',
    descriptionEn: 'Smart habits to remember main ideas from any book.',
    coverEmoji: '📖',
    category: 'مهارات الحياة',
    contentAr: [
      'ابدأ بإلقاء نظرة سريعة على العناوين قبل قراءة التفاصيل.',
      'لخّص كل فصل في جملة واحدة أو جملتين بأسلوبك الخاص.',
      'اربط المعلومات الجديدة بأشياء تعرفها مسبقاً لتثبت في ذهنك.',
      'دوّن الكلمات الجديدة واسأل عن معناها لتزداد ثروتك اللغوية.',
      'القارئ الجيد يمتلك مفتاح التعلم مدى الحياة!'
    ],
    contentEn: [
      'Preview chapter headings first to map the big picture.',
      'Summarize each section in one sentence of your own.',
      'Connect new facts to things you already know well.',
      'Jot down new words to expand your vocabulary easily.',
      'Strong reading skills unlock lifelong learning!'
    ],
  },
  {
    id: 'book-10-12-microbes',
    titleAr: 'العالم الخفي للميكروبات',
    titleEn: 'The Hidden World of Microbes',
    author: 'مكتبة بوبي',
    descriptionAr: 'ليست كل الكائنات الدقيقة ضارة؛ الكثير منها يساعدنا!',
    descriptionEn: 'Not all microbes are bad—many help keep us alive!',
    coverEmoji: '🦠',
    category: 'علوم وذكاء',
    contentAr: [
      'توجد كائنات دقيقة لا تُرى بالعين المجردة في كل مكان.',
      'تساعد البكتيريا النافعة في هضم الطعام وصناعة الزبادي والجبن.',
      'تعمل الفطريات الدقيقة على تفكيك الأوراق لإثراء تربة الغابة.',
      'يساعدنا المجهر على رؤية هذا العالم العجيب ودراسته بدقة.',
      'العلم يكشف لنا الجمال حتى في أصغر الكائنات!'
    ],
    contentEn: [
      'Microscopic life lives nearly everywhere around us.',
      'Helpful bacteria help digest food and make tasty yogurt.',
      'Tiny decomposers recycle leaves into rich forest soil.',
      'Microscopes reveal this invisible miniature universe.',
      'Science uncovers wonder even in the tiniest things!'
    ],
  },
  {
    id: 'book-10-12-great-barrier',
    titleAr: 'الحاجز المرجاني العظيم',
    titleEn: 'The Great Barrier Reef',
    author: 'مكتبة بوبي',
    descriptionAr: 'أكبر نظام مرجاني في العالم يمكن رؤيته من الفضاء!',
    descriptionEn: 'The largest reef system on Earth, visible from space!',
    coverEmoji: '🐠',
    category: 'بيئة ومناخ',
    contentAr: [
      'يمتد الحاجز المرجاني العظيم على طول سواحل أستراليا.',
      'يتكون من آلاف الشعاب والجزر التي تعج بالأسماك والسلاحف.',
      'ضخامته تجعل رواد الفضاء يستطيعون مشاهدته من المدار.',
      'يواجه تحديات بسبب ارتفاع حرارة المحيطات والتلوث.',
      'حماية هذا التراث الطبيعي مسؤولية عالمية مشتركة.'
    ],
    contentEn: [
      'The Great Barrier Reef stretches off the coast of Australia.',
      'Thousands of reefs shelter fish, turtles, and rays.',
      'It is so massive that astronauts can see it from space.',
      'Warming seas and pollution threaten its bright colors.',
      'Protecting it matters for ocean life everywhere.'
    ],
  },
  {
    id: 'book-10-12-ancient-greece',
    titleAr: 'الألعاب الأولمبية القديمة',
    titleEn: 'Ancient Olympic Games',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف بدأت المسابقات الرياضية التي تجمع دول العالم اليوم؟',
    descriptionEn: 'How the global sports festival began long ago.',
    coverEmoji: '🏅',
    category: 'تاريخ وعلوم',
    contentAr: [
      'انطلقت الألعاب الأولمبية القديمة قبل قرابة ثلاثة آلاف عام.',
      'شملت سباقات الجري والوثب والرياضات البدنية المتنوعة.',
      'كانت تجمع الناس بروح المنافسة الشريفة والسلام.',
      'تُقام الألعاب الحديثة كل أربع سنوات بمشاركة كل قارات العالم.',
      'الرياضة تعلمنا الصبر واحترام المنافس وروح الفريق.'
    ],
    contentEn: [
      'The ancient Olympics began nearly three thousand years ago.',
      'Athletes competed in running, jumping, and strength tests.',
      'Games celebrated fair competition and peaceful gathering.',
      'Today nations gather every four years to cheer together.',
      'Sports build grit, respect, and joyful teamwork.'
    ],
  },
  {
    id: 'book-10-12-math-fibonacci',
    titleAr: 'أنماط الأرقام في الطبيعة',
    titleEn: 'Number Patterns in Nature',
    author: 'بوبي البومة',
    descriptionAr: 'متتالية فيبوناتشي في بتلات الزهور وقوقعة الحلزون.',
    descriptionEn: 'Fibonacci spirals hiding in flowers and seashells.',
    coverEmoji: '🌻',
    category: 'علوم وذكاء',
    contentAr: [
      'في متتالية فيبوناتشي، كل عدد هو مجموع العددين السابقين له!',
      'تظهر مثل: 1، 1، 2، 3، 5، 8، 13، 21 وهكذا.',
      'نجد هذه الأنماط في ترتيب بذور عباد الشمس وأوراق الأشجار.',
      'كما ترسم القواقع البحرية لوالب جميلة تشبه هذه النسب.',
      'الرياضيات ليست أرقاماً فقط، بل هي فن هندسي في الطبيعة!'
    ],
    contentEn: [
      'In Fibonacci numbers, each term adds the two before it!',
      'It goes: 1, 1, 2, 3, 5, 8, 13, 21, and on forever.',
      'Sunflowers pack seeds using this smart spiral pattern.',
      'Seashells swirl gracefully following similar curves.',
      'Math is hidden art woven all through nature!'
    ],
  },
  {
    id: 'book-10-12-design-thinking',
    titleAr: 'خطوات التفكير التصميمي',
    titleEn: 'Design Thinking Steps',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف يبتكر المصممون حلولاً مبدعة لمشكلات الناس؟',
    descriptionEn: 'How creators design smart solutions for real people.',
    coverEmoji: '🎨',
    category: 'مهارات الحياة',
    contentAr: [
      'الخطوة الأولى: افهم حاجة الناس الذين تصمم لهم الحل.',
      'الخطوة الثانية: حدّد المشكلة بوضوح واقترح أفكاراً كثيرة.',
      'الخطوة الثالثة: اصنع نموذجاً بسيطاً وسريعاً لتجربة الفكرة.',
      'الخطوة الرابعة: اختبر النموذج وطوّره بناءً على الملاحظات.',
      'هذه الطريقة تجعلك مبدعاً في المدرسة والحياة العملية!'
    ],
    contentEn: [
      'Step 1: Listen carefully to understand people’s real needs.',
      'Step 2: Define the problem clearly and brainstorm lots of ideas.',
      'Step 3: Build a quick simple prototype to test your concept.',
      'Step 4: Try it out, gather feedback, and make it better.',
      'Design thinking turns ideas into real working solutions!'
    ],
  },
  {
    id: 'book-10-12-energy-conservation',
    titleAr: 'قانون حفظ الطاقة',
    titleEn: 'Law of Energy Conservation',
    author: 'بوبي البومة',
    descriptionAr: 'الطاقة لا تفنى ولا تُستحدث بل تتحول من شكل لآخر!',
    descriptionEn: 'Energy is never lost—it simply changes form.',
    coverEmoji: '🔋',
    category: 'فضاء وفيزياء',
    contentAr: [
      'الطاقة لها أشكال كثيرة: حركية وحرارية وضوئية وكهربائية.',
      'عندما تركب الدراجة، تتحول طاقة الطعام في جسمك إلى حركة!',
      'في المصباح، تتحول الكهرباء إلى ضوء وقليل من الحرارة.',
      'لا تختفي الطاقة أبداً بل تنتقل من صورة إلى أخرى.',
      'هذا القانون الذهبي أساس مهم لفهم الفيزياء الحديثة.'
    ],
    contentEn: [
      'Energy takes forms like motion, heat, light, and electricity.',
      'When biking, food energy turns into pedal motion!',
      'A bulb transforms electricity into bright light and warmth.',
      'Energy never vanishes—it only transforms into new types.',
      'This golden rule anchors all of modern physics.'
    ],
  },
  {
    id: 'book-10-12-open-source',
    titleAr: 'كيف نبني معاً في العالم الرقمي؟',
    titleEn: 'Collaborating Online',
    author: 'أكاديمية بوبي',
    descriptionAr: 'قصة المشاريع التطوعية والمعرفية التي يشارك فيها الجميع.',
    descriptionEn: 'How people worldwide team up to share free knowledge.',
    coverEmoji: '🤝',
    category: 'برمجة ومنطق',
    contentAr: [
      'كثير من البرامج والموسوعات الحرة يبنيها متطوعون من كل العالم.',
      'يشارك كل شخص بما يجيده: برمجة أو ترجمة أو رسم أو مراجعة.',
      'العمل المفتوح يعزز التعاون ويحقق مشاريع ضخمة تفيد البشرية.',
      'تذكر دائماً احترام حقوق الآخرين والإشارة إلى أصحاب الأعمال.',
      'المعرفة تزداد جمالاً عندما يتشاركها الناس بنية طيبة!'
    ],
    contentEn: [
      'Many free apps and encyclopedias are built by volunteers.',
      'Everyone contributes skills like coding, translating, or drawing.',
      'Open collaboration creates huge tools benefiting everyone.',
      'Always credit creators and respect others’ hard work.',
      'Knowledge shines brightest when shared generously!'
    ],
  },
  {
    id: 'book-10-12-satellites',
    titleAr: 'الأقمار الصناعية حول الأرض',
    titleEn: 'Satellites Orbiting Earth',
    author: 'بوبي البومة',
    descriptionAr: 'كيف تعمل أنظمة تحديد المواقع (GPS) وتوقعات الطقس؟',
    descriptionEn: 'How orbiting satellites power GPS maps and forecasts.',
    coverEmoji: '🛰️',
    category: 'فضاء وفيزياء',
    contentAr: [
      'تدور آلاف الأقمار الصناعية حول كوكبنا في مدارات دقيقة.',
      'ترسل إشارات تساعد الهواتف على تحديد الطرق بدقة (GPS).',
      'تراقب الغيوم والعواصف لتنذر الناس مبكراً بحالة الطقس.',
      'بعضها ينقل بث التلفاز والاتصالات إلى الأماكن البعيدة.',
      'بفضلها أصبح كوكبنا متصلاً ومفهوماً أكثر من أي وقت مضى.'
    ],
    contentEn: [
      'Thousands of satellites orbit silently around our planet.',
      'They beam timing signals powering accurate GPS maps.',
      'Weather satellites track clouds and storms from above.',
      'Others carry calls and broadcasts to remote regions.',
      'Satellites keep our world connected and informed.'
    ],
  },
  {
    id: 'book-10-12-forest-ecosystems',
    titleAr: 'توازن النظام البيئي',
    titleEn: 'Balance of Ecosystems',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف تعتمد النباتات والحيوانات والتربة على بعضها البعض؟',
    descriptionEn: 'How plants, animals, and soil depend on one another.',
    coverEmoji: '🌲',
    category: 'بيئة ومناخ',
    contentAr: [
      'النظام البيئي يضم الكائنات الحية مع الماء والهواء والتربة.',
      'النباتات تنتج الغذاء، وبعض الحيوانات تأكل النباتات لتنمو.',
      'إذا اختفى عنصر واحد، يتأثر توازن الشبكة كلها.',
      'لذلك يسعى العلماء لحماية التنوع الحيوي والأنواع المهددة.',
      'الطبيعة نظام متكامل يستحق منا الاحترام والعناية.'
    ],
    contentEn: [
      'An ecosystem links living species with air, water, and soil.',
      'Plants produce food while animals form connected food webs.',
      'If one species disappears, the whole balance shifts.',
      'Conservationists protect habitats to keep biodiversity strong.',
      'Nature is an intricate web deserving care and respect.'
    ],
  },
  {
    id: 'book-10-12-note-taking',
    titleAr: 'مهارة تدوين الملاحظات الذكية',
    titleEn: 'Smart Note-Taking',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم الخرائط الذهنية لتسهل المذاكرة وتثبيت الأفكار.',
    descriptionEn: 'Use mind maps and short notes to study smarter.',
    coverEmoji: '🗂️',
    category: 'مهارات الحياة',
    contentAr: [
      'بدلاً من نسخ كل جملة، اكتب الكلمات المفتاحية فقط.',
      'استخدم الألوان والأسهم لرسم خريطة ذهنية تربط الأفكار.',
      'قسّم الصفحة إلى قسم للأفكار، وقسم للأسئلة المهمة.',
      'راجع ملاحظاتك سريعاً قبل النوم لتثبت في الذاكرة.',
      'المذاكرة الذكية توفر وقتك وتزيد من تفوقك وراحتك!'
    ],
    contentEn: [
      'Instead of copying whole paragraphs, write crisp keywords.',
      'Draw simple mind maps with arrows connecting ideas.',
      'Leave space for questions you want to ask in class.',
      'Review your notes briefly later to lock them in memory.',
      'Studying smart saves time and boosts confidence!'
    ],
  },
  {
    id: 'book-10-12-cryptography',
    titleAr: 'مقدمة في التشفير والأسرار',
    titleEn: 'Intro to Secret Codes',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعرف على شفرة قيصر وكيف تحمي الرياضيات رسائلنا اليوم.',
    descriptionEn: 'Explore Caesar ciphers and how math guards messages.',
    coverEmoji: '🔐',
    category: 'برمجة ومنطق',
    contentAr: [
      'التشفير فن إخفاء الرسالة بحيث لا يقرأها إلا من يملك المفتاح.',
      'في شفرة قيصر البسيطة، نحرك كل حرف خطوات محددة في الأبجدية.',
      'اليوم تحمي الرياضيات المعقدة رسائلنا ومواقع الإنترنت بأمان.',
      'يمكنك تجربة ابتكار شفرة سرية بسيطة مع أصدقائك!',
      'التشفير يجمع بين متعة الألغاز وقوة علوم الحاسوب.'
    ],
    contentEn: [
      'Cryptography scrambles messages so only key-holders read them.',
      'A Caesar cipher shifts each letter a few steps ahead.',
      'Today advanced math protects emails and banking online.',
      'Try inventing a fun secret alphabet code with friends!',
      'Secret codes blend puzzle fun with computer science.'
    ],
  },
  {
    id: 'book-10-12-earth-layers',
    titleAr: 'طبقات كوكب الأرض الداخلية',
    titleEn: 'Layers Inside Planet Earth',
    author: 'بوبي البومة',
    descriptionAr: 'رحلة خيالية من القشرة الخارجية إلى اللب المعدني الحار.',
    descriptionEn: 'A journey from Earth’s rocky crust to its hot core.',
    coverEmoji: '🌍',
    category: 'تاريخ وعلوم',
    contentAr: [
      'تتكون الأرض من أربع طبقات: القشرة، الوشاح، اللب الخارجي والداخلي.',
      'القشرة هي الطبقة الرقيقة التي نعيش ونبني مدننا فوقها.',
      'تحتها الوشاح المكون من صخور ساخنة جداً تتحرك ببطء.',
      'وفي المركز يوجد اللب الحديدي الحار الذي يصنع مغناطيسية الأرض.',
      'هذا المجال المغناطيسي يحمينا من رياح الفضاء الضارة.'
    ],
    contentEn: [
      'Earth has four layers: crust, mantle, outer core, and inner core.',
      'We live and build cities on the thin rocky outer crust.',
      'Below sits the thick mantle of hot slowly shifting rock.',
      'At the center spins an iron core creating Earth’s magnetism.',
      'That magnetic shield guards us from harsh solar winds.'
    ],
  },
  {
    id: 'book-10-12-scientific-method',
    titleAr: 'خطوات المنهج العلمي',
    titleEn: 'The Scientific Method',
    author: 'بوبي البومة',
    descriptionAr: 'كيف يفكر العلماء خطوة بخطوة لاختبار أي فكرة؟',
    descriptionEn: 'How scientists test questions step by step.',
    coverEmoji: '🧪',
    category: 'علوم وذكاء',
    contentAr: [
      'يبدأ العلم بملاحظة ذكية وسؤال واضح عن شيء حولنا.',
      'نضع فرضية: أي تخمين علمي منطقي للإجابة المحتملة.',
      'نجري تجربة منظمة لاختبار الفرضية وتسجيل النتائج.',
      'نحلل البيانات ونستنتج هل كانت فرضيتنا صحيحة أم تحتاج تعديلاً.',
      'الفضول المنظم يقود دائماً إلى اكتشافات رائعة!'
    ],
    contentEn: [
      'Science starts with a careful observation and clear question.',
      'Next comes a hypothesis—an educated guess to test.',
      'We run a fair experiment and record every result.',
      'We analyze data to see if our guess held true.',
      'Organized curiosity leads to genuine discoveries!'
    ],
  },
  {
    id: 'book-10-12-silk-road',
    titleAr: 'طريق الحرير القديم',
    titleEn: 'The Ancient Silk Road',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف ربطت القوافل التجارية بين الشرق والغرب؟',
    descriptionEn: 'How ancient trade routes linked East and West.',
    coverEmoji: '🐪',
    category: 'تاريخ وعلوم',
    contentAr: [
      'كان طريق الحرير شبكة مسارات تجارية بين الصين والشرق الأوسط وأوروبا.',
      'سافرت القوافل محملة بالحرير والتوابل والورق والكتب.',
      'لم تنتقل البضائع وحدها، بل انتقلت العلوم والأفكار والفنون أيضاً.',
      'بُنيت مدن واستراحات كثيرة على طول هذا الطريق الشهير.',
      'التواصل بين الشعوب يثري الحضارة الإنسانية كلها.'
    ],
    contentEn: [
      'The Silk Road linked China, the Middle East, and Europe.',
      'Caravans carried silk, spices, paper, and prized books.',
      'Ideas, math, art, and inventions traveled right alongside goods.',
      'Thriving towns and inns grew along those desert roads.',
      'Connecting cultures enriches all of human history.'
    ],
  },
  {
    id: 'book-10-12-goal-setting',
    titleAr: 'كيف أحقق أهدافي الكبيرة؟',
    titleEn: 'Reaching Big Goals',
    author: 'أكاديمية بوبي',
    descriptionAr: 'طريقة تقسيم الأحلام الكبيرة إلى خطوات يومية سهلة.',
    descriptionEn: 'Turn big dreams into small achievable daily steps.',
    coverEmoji: '🎯',
    category: 'مهارات الحياة',
    contentAr: [
      'اكتب هدفك بوضوح لتراه أمامك كل يوم.',
      'قسّم الهدف الكبير إلى مهام صغيرة يمكن إنجازها هذا الأسبوع.',
      'احتفل بكل إنجاز صغير حتى تحافظ على حماسك وشغفك.',
      'لا تتوقف عند أول عقبة، بل غيّر طريقتك وحاول مجدداً.',
      'الأحلام الكبيرة تتحقق بالخطوات الصغيرة المستمرة!'
    ],
    contentEn: [
      'Write your goal down clearly so you see it often.',
      'Break big goals into tiny tasks doable this week.',
      'Celebrate small wins to keep your excitement high.',
      'If a roadblock appears, adjust your plan and keep going.',
      'Big dreams come true through steady daily steps!'
    ],
  },
  {
    id: 'book-10-12-volcanic-islands',
    titleAr: 'كيف تولد الجزر البركانية؟',
    titleEn: 'Birth of Volcanic Islands',
    author: 'مكتبة بوبي',
    descriptionAr: 'قصة الجزر التي تظهر من أعماق المحيط وتتحول إلى جنة خضراء.',
    descriptionEn: 'How undersea volcanoes build lush new islands.',
    coverEmoji: '🏝️',
    category: 'بيئة ومناخ',
    contentAr: [
      'تبدأ بعض الجزر كثورات بركانية مخفية في قاع المحيط.',
      'تتراكم طبقات الحمم المبردة عاماً بعد عام حتى تصل لسطح الماء.',
      'مع الوقت تنقل الرياح والطيور البذور إلى الصخور الجديدة.',
      'تتحول الجزيرة تدريجياً إلى مكان أخضر يعج بالنباتات والحيوانات.',
      'جزر هاواي مثال شهير على هذه الظاهرة الطبيعية العجيبة!'
    ],
    contentEn: [
      'Some islands begin as volcanoes erupting on the ocean floor.',
      'Layers of cooled lava pile up until reaching the surface.',
      'Wind and birds gradually bring seeds to the bare rock.',
      'Over time the island blooms into a lush green habitat.',
      'The Hawaiian Islands are a famous example of this!'
    ],
  },
  {
    id: 'book-10-12-future-you',
    titleAr: 'رسالة إلى مستقبلك المشرق',
    titleEn: 'A Note to Future You',
    author: 'بوبي البومة',
    descriptionAr: 'رحلة ختامية ملهمة تحثك على القراءة والاكتشاف دائماً.',
    descriptionEn: 'An inspiring finale encouraging lifelong curiosity.',
    coverEmoji: '🚀',
    category: 'مهارات الحياة',
    contentAr: [
      'كل كتاب فتحته اليوم أضاف لبنة جديدة في بناء عقلك.',
      'حافظ على شغفك بالأسئلة لأن الفضول يقود كل العباقرة.',
      'كن لطيفاً مع نفسك ومع الآخرين في كل مرحلة من حياتك.',
      'لا تخف من التحديات الجديدة؛ فهي التي تصنع الأبطال.',
      'العالم ينتظر أفكارك الجميلة... استمر في القراءة والتعلم!'
    ],
    contentEn: [
      'Every book you open adds strength to your growing mind.',
      'Keep asking curious questions—that sparks brilliance.',
      'Stay kind to yourself and others along the journey.',
      'Welcome new challenges; they shape true heroes.',
      'The world awaits your bright ideas—keep reading!'
    ],
  },
];

export const BOOKS_10_12: Book[] = RAW_BOOKS_10_12.map((b, idx) => ({
  ...b,
  ageGroup: '10-12',
  readingLevel: 'advanced',
  language: 'both',
  pagesCount: b.contentAr.length,
  createdAt: BASE_TIME - idx * 1000,
}));
