import type { Book } from '../../types/models';

const BASE_TIME = 1700001000000;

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

const RAW_BOOKS_7_9: BookSeed[] = [
  {
    id: 'book-space-7-9',
    titleAr: 'مغامرات الفضاء والكواكب',
    titleEn: 'Adventures in Space',
    author: 'بوبي البومة',
    descriptionAr: 'دليل مبسط وممتع عن الشمس والقمر والكواكب الثمانية.',
    descriptionEn: 'An easy and fun guide to the Sun, Moon, and eight planets.',
    coverEmoji: '🪐',
    category: 'علوم',
    contentAr: [
      'الشمس نجم عملاق ومضيء في مركز مجموعتنا الشمسية وتمنحنا الدفء والضوء.',
      'الأرض هي الكوكب الثالث من الشمس وهي الكوكب الوحيد المعروف بوجود الحياة.',
      'المريخ يُعرف بالكوكب الأحمر لأن تربته غنية بالحديد وتزوره مركبات ذكية.',
      'زحل يشتهر بحلقاته المدهشة المصنوعة من الجليد والصخور الصغيرة.',
      'رواد الفضاء يرتدون بدلات خاصة ويحلمون دائماً باكتشاف عوالم جديدة!'
    ],
    contentEn: [
      'The Sun is a giant shining star at the center of our solar system.',
      'Earth is the third planet from the Sun and the only one known with life.',
      'Mars is called the Red Planet because its soil is rich in iron.',
      'Saturn is famous for its dazzling rings of ice and rocky pieces.',
      'Astronauts wear special suits and dream of discovering new worlds!'
    ],
  },
  {
    id: 'book-ocean-7-9',
    titleAr: 'أسرار أعماق البحار',
    titleEn: 'Secrets of the Deep Ocean',
    author: 'مكتبة بوبي',
    descriptionAr: 'رحلة تحت الماء للتعرف على الدلافين والشعاب المرجانية والحيتان.',
    descriptionEn: 'An underwater journey to meet dolphins, coral reefs, and whales.',
    coverEmoji: '🐳',
    category: 'طبيعة وبحار',
    contentAr: [
      'تغطي المحيطات أكثر من سبعين بالمئة من سطح الأرض وهي مليئة بالحياة.',
      'الدلافين كائنات ذكية تتواصل بالصفير وتحب اللعب مع الأمواج.',
      'الشعاب المرجانية تشبه حدائق ملونة توفر مأوى لآلاف الأسماك.',
      'الحوت الأزرق هو أكبر حيوان عاش على الأرض ويتغذى على كائنات دقيقة.',
      'حماية البحار من التلوث واجب علينا جميعاً لنحفظ هذه الكنوز.'
    ],
    contentEn: [
      'Oceans cover more than seventy percent of Earth and teem with life.',
      'Dolphins are smart animals that talk with whistles and ride waves.',
      'Coral reefs look like colorful gardens sheltering thousands of fish.',
      'The blue whale is the largest animal ever to live on Earth.',
      'Keeping oceans free from pollution protects these amazing treasures.'
    ],
  },
  {
    id: 'book-manners-7-9',
    titleAr: 'أخلاقي الجميلة في المدرسة والبيت',
    titleEn: 'Good Manners at School & Home',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف نكون أصدقاء لطفاء ومتعاونين في كل مكان.',
    descriptionEn: 'How to be kind, respectful, and helpful everywhere we go.',
    coverEmoji: '🤝',
    category: 'قيم وأخلاق',
    contentAr: [
      'الكلمات الطيبة مثل "من فضلك" و"شكراً" تفتح قلوب الجميع.',
      'في المدرسة نستمع لمعلمينا ونرفع أيدينا ونشارك أصدقاءنا.',
      'في البيت نرتب ألعابنا ونساعد والدينا بكل محبة.',
      'عندما نخطئ نتحلى بالشجاعة ونعتذر ونحاول إصلاح الخطأ.',
      'الاحترام والتعاون يجعلان عالمنا مكاناً أجمل للجميع.'
    ],
    contentEn: [
      'Kind words like "Please" and "Thank you" brighten everyone’s day.',
      'At school we listen to teachers, raise hands, and share.',
      'At home we tidy up toys and gladly help our parents.',
      'When we make mistakes, we bravely apologize and try to fix them.',
      'Respect and teamwork make the world a much kinder place!'
    ],
  },
  {
    id: 'book-7-9-human-heart',
    titleAr: 'القلب: مضخة الحياة العجيبة',
    titleEn: 'The Amazing Human Heart',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعرف على كيف يعمل قلبك ليضخ الدم والطاقة في جسمك.',
    descriptionEn: 'Learn how your heart pumps blood and energy all day.',
    coverEmoji: '❤️',
    category: 'جسم الإنسان',
    contentAr: [
      'قلبك عضلة قوية حجمها تقريباً مثل قبضة يدك المغلقة.',
      'يعمل القلب ليلاً ونهاراً دون توقف ليضخ الدم إلى كل خلية.',
      'عندما تجري أو تلعب الرياضة، ينبض قلبك أسرع ليعطيك طاقة أكبر.',
      'الأكل الصحي واللعب في الهواء الطلق يحافظان على قوة القلب.',
      'يمكنك سماع نبضات قلبك بوضع يدك بلطف على صدرك!'
    ],
    contentEn: [
      'Your heart is a strong muscle about the size of your fist.',
      'It works day and night without stopping to pump blood everywhere.',
      'When you run or play sports, it beats faster for extra energy.',
      'Healthy food and outdoor play keep your heart super strong.',
      'Place your hand gently on your chest to feel its steady beat!'
    ],
  },
  {
    id: 'book-7-9-amazon-rainforest',
    titleAr: 'غابات الأمازون المطيرة',
    titleEn: 'The Amazon Rainforest',
    author: 'مكتبة بوبي',
    descriptionAr: 'استكشف أكبر غابة في العالم وما تعيش فيها من حيوانات نادرة.',
    descriptionEn: 'Explore the largest rainforest and its amazing creatures.',
    coverEmoji: '🌴',
    category: 'طبيعة وبحار',
    contentAr: [
      'تُسمى غابات الأمازون رئة الأرض لأن أشجارها تنتج الكثير من الأكسجين.',
      'تمطر السماء فيها كثيراً مما يجعل الأشجار عالية وخضراء طوال العام.',
      'تعيش فيها الببغاوات الملونة والقرود والضفادع الصغيرة المدهشة.',
      'يجري عبرها نهر الأمازون العظيم الذي يغذي النباتات والحيوانات.',
      'الحفاظ على الغابات يساعد على بقاء هواء كوكبنا نقياً.'
    ],
    contentEn: [
      'The Amazon is called Earth’s lungs because its trees make oxygen.',
      'Frequent rain keeps its towering trees green all year round.',
      'Colorful parrots, playful monkeys, and tiny frogs live there.',
      'The mighty Amazon River winds through it, giving life to all.',
      'Protecting rainforests keeps the air on our planet fresh.'
    ],
  },
  {
    id: 'book-7-9-volcanoes',
    titleAr: 'كيف تثور البراكين؟',
    titleEn: 'How Do Volcanoes Work?',
    author: 'بوبي البومة',
    descriptionAr: 'حقائق علمية مشوقة عن الصخور المنصهرة في باطن الأرض.',
    descriptionEn: 'Exciting science facts about hot melted rock deep inside Earth.',
    coverEmoji: '🌋',
    category: 'علوم',
    contentAr: [
      'في أعماق الأرض، الحرارة شديدة جداً فتذوب الصخور وتسمى صهارة.',
      'عندما تجد الصهارة شقاً في الجبل، ترتفع إلى الأعلى بقوة.',
      'عند خروجها من فوهة البركان، تُسمى الحمم البركانية الحمراء.',
      'بعد أن تبرد الحمم، تتحول إلى صخور سوداء وتربة خصبة للزراعة.',
      'يدرس العلماء البراكين لحماية المدن القريبة منها.'
    ],
    contentEn: [
      'Deep underground, intense heat melts rock into liquid magma.',
      'When magma finds a crack, pressure pushes it upward.',
      'Once it flows out of the volcano, it is called glowing lava.',
      'As lava cools, it turns into hard rock and rich soil for plants.',
      'Scientists watch volcanoes closely to keep nearby towns safe.'
    ],
  },
  {
    id: 'book-7-9-desert-camel',
    titleAr: 'سفينة الصحراء المذهلة',
    titleEn: 'The Amazing Desert Camel',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف يتحمل الجمل الحر والعطش في الصحراء الواسعة؟',
    descriptionEn: 'How does the camel survive heat and long desert journeys?',
    coverEmoji: '🐪',
    category: 'حيوانات مذهلة',
    contentAr: [
      'يُلقّب الجمل بسفينة الصحراء لأنه يسافر مسافات طويلة فوق الرمال.',
      'سنامه يخزن الدهون ليمنحه الطاقة عندما يقل الطعام.',
      'أقدامه العريضة تساعده على المشي دون أن يغوص في الرمل الناعم.',
      'رموشه الطويلة تحمي عينيه من الغبار والرياح الصحراوية.',
      'الجمل مثال رائع على قدرة الحيوانات على التكيف مع بيئتها.'
    ],
    contentEn: [
      'Camels are called ships of the desert for their long sand treks.',
      'Their humps store fat for energy when food is hard to find.',
      'Wide soft feet keep them from sinking into loose sand.',
      'Long eyelashes protect their eyes from blowing desert dust.',
      'Camels show how cleverly animals adapt to their homes.'
    ],
  },
  {
    id: 'book-7-9-solar-eclipse',
    titleAr: 'كسوف الشمس وخسوف القمر',
    titleEn: 'Solar & Lunar Eclipses',
    author: 'بوبي البومة',
    descriptionAr: 'ظاهرة فلكية رائعة تحدث عندما تصطف الأرض والشمس والقمر.',
    descriptionEn: 'Awesome sky events when Sun, Earth, and Moon line up.',
    coverEmoji: '🌑',
    category: 'علوم',
    contentAr: [
      'يدور القمر حول الأرض، وتدور الأرض حول الشمس باستمرار.',
      'يحدث كسوف الشمس عندما يمر القمر بين الأرض والشمس.',
      'يحدث خسوف القمر عندما تقف الأرض بين الشمس والقمر.',
      'لا ننظر أبداً للشمس مباشرة بالعين دون نظارات حماية خاصة.',
      'الفضاء مليء بالظواهر المدهشة التي تثير فضولنا للتعلم!'
    ],
    contentEn: [
      'The Moon orbits Earth while Earth orbits around the Sun.',
      'A solar eclipse happens when the Moon moves in front of the Sun.',
      'A lunar eclipse happens when Earth blocks sunlight from the Moon.',
      'We never look directly at the Sun without special eclipse glasses.',
      'Space is full of dazzling events that spark curiosity!'
    ],
  },
  {
    id: 'book-7-9-honey-story',
    titleAr: 'كيف يُصنع العسل في الخلية؟',
    titleEn: 'How Honey Is Made',
    author: 'مكتبة بوبي',
    descriptionAr: 'العمل الجماعي العجيب داخل خلية النحل السداسية.',
    descriptionEn: 'The amazing teamwork inside a hexagonal beehive.',
    coverEmoji: '🍯',
    category: 'حيوانات مذهلة',
    contentAr: [
      'يبني النحل خلاياه على شكل غرف سداسية متقنة لا تضيع مساحة.',
      'تجمع النحلات العاملات الرحيق من آلاف الأزهار يومياً.',
      'داخل الخلية، تحول النحلات الرحيق إلى عسل وتهويه بأجنحتها.',
      'عندما يصبح العسل جاهزاً، تغلق الخلية بطبقة رقيقة من الشمع.',
      'النظام والتعاون في خلية النحل درس عظيم لنا جميعاً.'
    ],
    contentEn: [
      'Bees build neat six-sided honeycomb rooms that save space.',
      'Worker bees gather sweet nectar from thousands of flowers daily.',
      'Inside the hive, they fan the nectar with wings until it thickens.',
      'Once ready, bees seal each cell with a thin wax lid.',
      'A beehive is a wonderful lesson in teamwork and order.'
    ],
  },
  {
    id: 'book-7-9-multiplication-magic',
    titleAr: 'سحر جدول الضرب',
    titleEn: 'The Magic of Multiplication',
    author: 'أكاديمية بوبي',
    descriptionAr: 'طريقة ذكية وممتعة لفهم الضرب كجمع متكرر.',
    descriptionEn: 'A clever way to see multiplication as fast repeated adding.',
    coverEmoji: '✖️',
    category: 'رياضيات ممتعة',
    contentAr: [
      'الضرب هو طريقة سريعة للجمع! فمثلاً 3 × 4 تعني 4 + 4 + 4.',
      'كل عدد تضربه في صفر يساوي صفراً دائماً.',
      'وكل عدد تضربه في واحد يبقى كما هو دون تغيير.',
      'في جدول العشرة، نضيف صفراً فقط بجانب العدد بسهولة!',
      'التدريب اليومي بالألعاب يجعل الرياضيات سهلة وممتعة.'
    ],
    contentEn: [
      'Multiplication is speedy adding! 3 × 4 means 4 + 4 + 4.',
      'Any number multiplied by zero always equals zero.',
      'Any number multiplied by one stays exactly the same.',
      'To multiply by ten, just pop a zero onto the end!',
      'Playing with numbers every day makes math super easy.'
    ],
  },
  {
    id: 'book-7-9-pyramids',
    titleAr: 'أهرامات مصر العظيمة',
    titleEn: 'The Great Pyramids of Egypt',
    author: 'بوبي البومة',
    descriptionAr: 'رحلة تاريخية شيقة إلى حضارة المصريين القدماء.',
    descriptionEn: 'A thrilling trip back in time to ancient Egypt.',
    coverEmoji: '🏛️',
    category: 'تاريخ بسيط',
    contentAr: [
      'بُنيت الأهرامات منذ أكثر من أربعة آلاف عام على ضفاف النيل.',
      'الهرم الأكبر هو هرم خوفو وهو من أروع عجائب العالم القديم.',
      'استخدم المصريون القدماء الحجارة الضخمة بهندسة مذهلة.',
      'بجانب الأهرامات يقف أبو الهول الشامخ بوجهه الهادئ.',
      'يزور الناس من كل العالم مصر ليشاهدوا هذه الحضارة العريقة.'
    ],
    contentEn: [
      'The pyramids were built over 4,000 years ago near the Nile.',
      'The Great Pyramid of Khufu is a wonder of the ancient world.',
      'Ancient builders stacked giant stones with amazing skill.',
      'Nearby sits the mighty Sphinx watching over the desert.',
      'Visitors from around the globe come to admire ancient Egypt.'
    ],
  },
  {
    id: 'book-7-9-brain-power',
    titleAr: 'عقلي الذكي وكيف يتعلم',
    titleEn: 'My Smart Brain',
    author: 'أكاديمية بوبي',
    descriptionAr: 'ماذا يحدث داخل دماغك عندما تقرأ وتفكر وتحلم؟',
    descriptionEn: 'What happens inside your brain when you read and dream?',
    coverEmoji: '🧠',
    category: 'جسم الإنسان',
    contentAr: [
      'الدماغ هو القائد الذكي الذي يتحكم في التفكير والحركة والمشاعر.',
      'كل مرة تتعلم فيها مهارة جديدة، يبني دماغك روابط أقوى.',
      'الأخطاء تساعد الدماغ على النمو لأنها تدربنا على الحل الصحيح.',
      'النوم الجيد بالليل يرتب ذكرياتنا ويجهز عقلنا ليوم جديد.',
      'القراءة والألغاز أفضل رياضة لتقوية الذكاء!'
    ],
    contentEn: [
      'Your brain is the command center for thinking, moving, and feeling.',
      'Each time you practice something new, brain pathways grow stronger.',
      'Mistakes help your brain learn and find smarter solutions.',
      'Good sleep at night organizes memories for the next day.',
      'Reading and puzzles are the best workout for your mind!'
    ],
  },
  {
    id: 'book-7-9-water-cycle',
    titleAr: 'دورة الماء في الطبيعة',
    titleEn: 'The Water Cycle',
    author: 'بوبي البومة',
    descriptionAr: 'كيف تصعد قطرات الماء إلى السماء وتعود إلينا مطراً؟',
    descriptionEn: 'How water climbs to the clouds and falls back as rain.',
    coverEmoji: '🌦️',
    category: 'علوم',
    contentAr: [
      'تسخّن الشمس ماء البحار والأنهار فيتحول إلى بخار خفيف يصعد.',
      'في السماء الباردة، يتجمع البخار ويكوّن الغيوم البيضاء.',
      'عندما تثقل الغيوم، يسقط الماء إلينا على شكل مطر لطيف.',
      'يجري المطر عائداً إلى الأنهار والبحار لتبدأ الرحلة من جديد.',
      'بفضل دورة الماء، يبقى كوكبنا مليئاً بالحياة والخضرة!'
    ],
    contentEn: [
      'Sunlight warms ocean water, turning it into light rising vapor.',
      'High in the cool sky, vapor collects into puffy clouds.',
      'When clouds grow heavy, water falls back down as rain.',
      'Rain flows into rivers and seas, starting the loop again.',
      'The water cycle keeps our whole planet fresh and green!'
    ],
  },
  {
    id: 'book-7-9-honesty-treasure',
    titleAr: 'الصدق كنز لا يفنى',
    titleEn: 'Honesty Is a True Treasure',
    author: 'أكاديمية بوبي',
    descriptionAr: 'قصة عن طفل اختار قول الحقيقة فكسب ثقة الجميع.',
    descriptionEn: 'A story about choosing the truth and earning everyone’s trust.',
    coverEmoji: '💎',
    category: 'قيم وأخلاق',
    contentAr: [
      'كسر عمر أصيص الزهور في الحديقة دون قصد أثناء اللعب بالكرة.',
      'شعر بالتردد قليلاً، ثم تذكر أن الصدق هو الطريق الأفضل.',
      'ذهب إلى أمه وقال بوضوح: أنا آسف، لقد كسرت الأصيص دون قصد.',
      'ابتسمت الأم وقدّرت شجاعته وساعدته على زراعة الزهرة من جديد.',
      'قول الحقيقة يجعلنا ننام براحة ويكسبنا احترام الجميع.'
    ],
    contentEn: [
      'Omar accidentally broke a flower pot while kicking his ball.',
      'He felt nervous, then remembered honesty is always best.',
      'He told his mom clearly: I am sorry, it was an accident.',
      'Mom smiled, praised his courage, and replanted the flower with him.',
      'Telling the truth brings peace of mind and lasting trust.'
    ],
  },
  {
    id: 'book-7-9-antarctica',
    titleAr: 'رحلة إلى القارة المتجمدة',
    titleEn: 'Journey to Antarctica',
    author: 'مكتبة بوبي',
    descriptionAr: 'استكشف أبرد مكان على وجه الأرض ومن يعيش فيه.',
    descriptionEn: 'Explore the coldest place on Earth and its wildlife.',
    coverEmoji: '🧊',
    category: 'جغرافيا',
    contentAr: [
      'أنتاركتيكا قارة تغطيها الثلوج والجليد السميك طوال السنة.',
      'تعيش فيها البطاريق والفقمات والحيتان القريبة من السواحل.',
      'يسافر العلماء إلى هناك لإجراء أبحاث عن المناخ والطبيعة.',
      'رغم البرد الشديد، تتألق السماء بألوان طبيعية مدهشة.',
      'الثلوج هناك تساعد في الحفاظ على برودة وتوازن كوكب الأرض.'
    ],
    contentEn: [
      'Antarctica is a continent covered in thick ice all year long.',
      'Penguins, seals, and whales thrive along its icy shores.',
      'Scientists visit research stations to study Earth’s climate.',
      'Even in the deep freeze, the skies glow with magic colors.',
      'Its giant ice sheets help keep our planet cool and balanced.'
    ],
  },
  {
    id: 'book-7-9-recycling-heroes',
    titleAr: 'أبطال إعادة التدوير',
    titleEn: 'Recycling Heroes',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف نحوّل الورق والبلاستيك القديم إلى أشياء جديدة ومفيدة؟',
    descriptionEn: 'How old paper and plastic become brand new useful things.',
    coverEmoji: '♻️',
    category: 'طبيعة وبحار',
    contentAr: [
      'بدلاً من رمي كل شيء في سلة واحدة، نفرز الورق والزجاج والبلاستيك.',
      'الورق القديم يعود إلى المصانع ليصبح دفاتر وكتباً جديدة.',
      'الزجاجات البلاستيكية يمكن تحويلها إلى حقائب أو ألعاب.',
      'إعادة الاستخدام توفر الموارد وتحمي البحار من النفايات.',
      'خطوة صغيرة منك كل يوم تصنع فرقاً كبيراً لكوكبنا!'
    ],
    contentEn: [
      'Instead of tossing everything together, we sort paper, glass, and plastic.',
      'Old paper goes back to factories to become fresh notebooks.',
      'Plastic bottles can be remade into sturdy bags or toys.',
      'Reusing things saves resources and keeps our oceans clean.',
      'One small habit each day makes a huge difference for Earth!'
    ],
  },
  {
    id: 'book-7-9-wind-energy',
    titleAr: 'طاقة الشمس والرياح',
    titleEn: 'Sun & Wind Energy',
    author: 'بوبي البومة',
    descriptionAr: 'مصادر الطاقة النظيفة التي لا تلوث الهواء أبداً.',
    descriptionEn: 'Clean energy from sunshine and wind that protects our air.',
    coverEmoji: '🌬️',
    category: 'علوم',
    contentAr: [
      'الألواح الشمسية تلتقط ضوء الشمس وتحوّله إلى كهرباء نظيفة.',
      'توربينات الرياح تدور عندما تهب النسائم القوية فوق التلال.',
      'هذه الطاقة لا تنفد ولا تخرج دخاناً يلوث السماء.',
      'تستخدمها الكثير من المدن والمدارس لتشغيل الأضواء والأجهزة.',
      'مستقبل كوكبنا يصبح أكثر إشراقاً بالطاقة النظيفة!'
    ],
    contentEn: [
      'Solar panels catch bright sunlight and turn it into electricity.',
      'Tall wind turbines spin smoothly when breezes sweep the hills.',
      'This clean energy never runs out and creates zero smoke.',
      'Many schools and cities use it to power lights and homes.',
      'Our planet’s future shines brighter with clean energy!'
    ],
  },
  {
    id: 'book-7-9-great-wall',
    titleAr: 'سور الصين العظيم',
    titleEn: 'The Great Wall of China',
    author: 'مكتبة بوبي',
    descriptionAr: 'قصة أطول بناء شيده الإنسان فوق الجبال والوديان.',
    descriptionEn: 'The story of the longest wall stretching across mountains.',
    coverEmoji: '🧱',
    category: 'تاريخ بسيط',
    contentAr: [
      'يمتد سور الصين العظيم آلاف الكيلومترات فوق الجبال الشاهقة.',
      'بُني منذ مئات السنين لحماية المدن والقرى والطرق التجارية.',
      'تتخلله أبراج مراقبة عالية يمكن منها رؤية المناظر البعيدة.',
      'كان العمال ينقلون الحجارة بصبر وعزيمة رغم صعوبة الطريق.',
      'اليوم يُعد من أشهر المعالم التي يزورها الناس من كل مكان.'
    ],
    contentEn: [
      'The Great Wall stretches thousands of miles over steep peaks.',
      'It was built long ago to protect towns and trade roads.',
      'Tall watchtowers stand along the path with sweeping views.',
      'Builders carried heavy stones with grit across rugged hills.',
      'Today it is one of the most famous landmarks on Earth.'
    ],
  },
  {
    id: 'book-7-9-time-management',
    titleAr: 'كيف أنظم وقتي بنجاح؟',
    titleEn: 'How to Organize My Time',
    author: 'أكاديمية بوبي',
    descriptionAr: 'خطوات بسيطة للجمع بين الدراسة واللعب والهوايات والراحة.',
    descriptionEn: 'Simple steps to balance study, play, hobbies, and rest.',
    coverEmoji: '⏰',
    category: 'قيم وأخلاق',
    contentAr: [
      'ابدأ يومك بقائمة صغيرة لأهم ثلاثة أشياء تريد إنجازها.',
      'أنهِ واجباتك المدرسية أولاً حتى تلعب بعد ذلك براحة تامة.',
      'خذ استراحة قصيرة كل نصف ساعة لتحرك جسمك وتشرب الماء.',
      'خصص وقتاً لقراءة كتاب أو ممارسة هوايتك المفضلة كل يوم.',
      'الوقت مثل الكنز: إذا نظمناه استمتعنا بكل دقيقة فيه!'
    ],
    contentEn: [
      'Start each day with a short list of three key goals.',
      'Finish homework first so playtime feels totally relaxing.',
      'Take brief breaks to stretch your body and sip water.',
      'Save time each day for reading or your favorite hobby.',
      'Time is a treasure—organizing it lets us enjoy every minute!'
    ],
  },
  {
    id: 'book-7-9-compass-map',
    titleAr: 'البوصلة وقراءة الخرائط',
    titleEn: 'Compass & Reading Maps',
    author: 'بوبي البومة',
    descriptionAr: 'تعرف على الاتجاهات الأربعة: الشمال والجنوب والشرق والغرب.',
    descriptionEn: 'Learn the four directions: North, South, East, and West.',
    coverEmoji: '🧭',
    category: 'جغرافيا',
    contentAr: [
      'إبرة البوصلة تشير دائماً نحو الشمال بفضل مغناطيسية الأرض.',
      'تشرق الشمس من الشرق وتغرب في جهة الغرب كل يوم.',
      'الخرائط ترسم لنا المدن والأنهار والجبال بألوان ورموز واضحة.',
      'مفتاح الخريطة يشرح لنا معنى كل رمز صغير عليها.',
      'قراءة الخرائط مهارة ممتعة تجعل منك مستكشفاً ذكياً!'
    ],
    contentEn: [
      'A compass needle always points North thanks to Earth’s magnetism.',
      'The sun rises in the East and sets in the West every day.',
      'Maps show cities, rivers, and mountains with clear symbols.',
      'A map key explains what every tiny icon represents.',
      'Reading maps turns you into a clever little explorer!'
    ],
  },
  {
    id: 'book-7-9-five-continents',
    titleAr: 'جولة حول قارات العالم',
    titleEn: 'Tour of the Continents',
    author: 'مكتبة بوبي',
    descriptionAr: 'تعرف على القارات السبع وما يميز كل قارة عن الأخرى.',
    descriptionEn: 'Discover the seven continents and what makes each special.',
    coverEmoji: '🗺️',
    category: 'جغرافيا',
    contentAr: [
      'آسيا هي أكبر قارات العالم وتضم جبل إيفرست الأعلى.',
      'أفريقيا مشهورة بنهر النيل والغابات والسافانا الرائعة.',
      'أوروبا وأمريكا الشمالية والجنوبية تضم مدناً وجبالاً متنوعة.',
      'أستراليا قارة جميلة تشتهر بحيوان الكنغر والكوالا اللطيف.',
      'وأنتاركتيكا القارة الجليدية البيضاء في أقصى الجنوب!'
    ],
    contentEn: [
      'Asia is the largest continent and home to Mount Everest.',
      'Africa is famous for the Nile River and wild savannas.',
      'Europe and the Americas hold diverse cities and mountains.',
      'Australia is known for hopping kangaroos and cuddly koalas.',
      'And Antarctica sits icy and white at the bottom of the globe!'
    ],
  },
  {
    id: 'book-7-9-plants-food',
    titleAr: 'كيف يصنع النبات طعامه؟',
    titleEn: 'How Plants Make Food',
    author: 'بوبي البومة',
    descriptionAr: 'سر البناء الضوئي الذي تحول فيه الأوراق الضوء إلى غذاء.',
    descriptionEn: 'The secret of photosynthesis inside green leaves.',
    coverEmoji: '🌿',
    category: 'علوم',
    contentAr: [
      'النبات لا يذهب إلى المتجر، بل يطبخ طعامه بنفسه!',
      'تمتص الجذور الماء من التربة، وتستقبل الأوراق ضوء الشمس.',
      'تأخذ الأوراق غاز ثاني أكسيد الكربون من الهواء المحيط.',
      'تخلط كل ذلك لتصنع غذاءها وتطلق لنا الأكسجين النقي.',
      'هذه العملية العجيبة تسمى البناء الضوئي وهي سر حياة النبات.'
    ],
    contentEn: [
      'Plants do not go shopping—they cook their own food!',
      'Roots drink water while green leaves catch bright sunlight.',
      'Leaves also breathe in carbon dioxide from the air.',
      'Together they make plant food and release fresh oxygen for us.',
      'This amazing process is called photosynthesis!'
    ],
  },
  {
    id: 'book-7-9-owl-night',
    titleAr: 'أسرار الطيور الليلية',
    titleEn: 'Secrets of Night Birds',
    author: 'مكتبة بوبي',
    descriptionAr: 'لماذا ترى البومة جيداً في الظلام وتطير بلا صوت؟',
    descriptionEn: 'Why can owls see in the dark and fly silently?',
    coverEmoji: '🦉',
    category: 'حيوانات مذهلة',
    contentAr: [
      'للبومة عينان كبيرتان جداً تساعدانها على جمع أقل قدر من الضوء.',
      'تستطيع تدوير رأسها بشكل واسع لترى ما حولها بسهولة.',
      'ريشها ناعم جداً ومميز مما يجعل طيرانها هادئاً بلا صوت.',
      'تساعد الطبيعة لأنها تحافظ على توازن الحياة في الغابة.',
      'هل تعجبك البومة الذكية؟ إنها رمز الحكمة والمعرفة!'
    ],
    contentEn: [
      'Owls have big eyes designed to gather even tiny bits of light.',
      'They can turn their heads very far to look all around.',
      'Special soft feathers make their flight whisper-quiet.',
      'They help keep forest wildlife balanced every night.',
      'No wonder the wise owl is a symbol of learning!'
    ],
  },
  {
    id: 'book-7-9-bones-muscles',
    titleAr: 'عظامي وعضلاتي القوية',
    titleEn: 'Strong Bones & Muscles',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف يعمل الهيكل العظمي والعضلات لنجري ونقفز؟',
    descriptionEn: 'How your skeleton and muscles team up so you can jump.',
    coverEmoji: '🦴',
    category: 'جسم الإنسان',
    contentAr: [
      'يحتوي جسم الإنسان البالغ على أكثر من مئتي عظمة قوية.',
      'العظام تحمي الأعضاء المهمة مثل القلب والدماغ والرئتين.',
      'العضلات تشبه الأحزمة القوية التي تحرك العظام عندما نلعب.',
      'الحليب والرياضة والشمس الصباحية تجعل عظامنا صلبة وصحية.',
      'ابتسامتك وحدها تحرك عدة عضلات في وجهك معاً!'
    ],
    contentEn: [
      'An adult human body has over two hundred sturdy bones.',
      'Bones protect vital organs like your heart, lungs, and brain.',
      'Muscles work like strong bands that pull bones to move you.',
      'Milk, exercise, and morning sun keep your skeleton healthy.',
      'Even a happy smile uses several muscles in your face!'
    ],
  },
  {
    id: 'book-7-9-ant-city',
    titleAr: 'مدينة النمل تحت الأرض',
    titleEn: 'The Underground Ant City',
    author: 'مكتبة بوبي',
    descriptionAr: 'اكتشف الأنفاق المنظمة والعمل الجماعي في مملكة النمل.',
    descriptionEn: 'Peek inside the neat tunnels of an ant colony.',
    coverEmoji: '🐜',
    category: 'حيوانات مذهلة',
    contentAr: [
      'تبني النملات أنفاقاً وغرفاً دقيقة تحت سطح الأرض.',
      'تستطيع النملة الصغيرة حمل طعام أثقل من وزنها عدة مرات!',
      'تتواصل النملات مع بعضها بقرون الاستشعار لترشد صديقاتها.',
      'لكل نملة دور واضح: جمع الطعام أو الحراسة أو بناء الأنفاق.',
      'يعلمنا النمل أن العمل الجماعي يحقق نتائج مدهشة.'
    ],
    contentEn: [
      'Ants dig tidy tunnels and rooms deep beneath the soil.',
      'A tiny ant can lift food many times heavier than itself!',
      'Ants touch antennae to share directions with their friends.',
      'Every ant has a job: gathering, guarding, or building.',
      'Ants show us how teamwork gets amazing things done.'
    ],
  },
  {
    id: 'book-7-9-drawing-joy',
    titleAr: 'متعة الرسم والألوان المائية',
    titleEn: 'The Joy of Drawing',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف تمزج الألوان الأساسية لصنع لوحة فنية رائعة؟',
    descriptionEn: 'How to mix primary colors to paint a masterpiece.',
    coverEmoji: '🖌️',
    category: 'فنون وإبداع',
    contentAr: [
      'الألوان الأساسية هي الأحمر والأزرق والأصفر.',
      'إذا مزجنا الأحمر والأصفر نحصل على اللون البرتقالي الدافئ.',
      'إذا مزجنا الأزرق والأصفر نحصل على الأخضر الجميل.',
      'وإذا مزجنا الأحمر والأزرق نحصل على البنفسجي المميز.',
      'الرسم يطلق خيالنا ويحكي قصصاً جميلة بلا كلمات!'
    ],
    contentEn: [
      'The three primary colors are red, blue, and yellow.',
      'Mix red and yellow together to make sunny orange.',
      'Mix blue and yellow together to make fresh green.',
      'Mix red and blue together to make royal purple.',
      'Painting sets imagination free without needing words!'
    ],
  },
  {
    id: 'book-7-9-teamwork-game',
    titleAr: 'قوة الفريق الواحد',
    titleEn: 'The Power of Teamwork',
    author: 'أكاديمية بوبي',
    descriptionAr: 'مباراة كرة قدم تعلم الأصدقاء أن التعاون سر الفوز.',
    descriptionEn: 'A soccer match teaches friends that teamwork wins.',
    coverEmoji: '⚽',
    category: 'قيم وأخلاق',
    contentAr: [
      'أراد طارق أن يسجل كل الأهداف بمفرده في المباراة.',
      'لكن الفريق الآخر استطاع أخذ الكرة لأنهم كانوا يتعاونون.',
      'قال له المدرب: التمرير للصديق يجعل الفريق كله أقوى!',
      'في الشوط الثاني، مرر طارق الكرة وسجل الأصدقاء هدفاً رائعاً.',
      'الفوز الحقيقي هو الفرح الذي نتشاركه مع فريقنا.'
    ],
    contentEn: [
      'Tarek tried to score every goal all by himself.',
      'The other team kept winning by passing together.',
      'Coach said: Passing to a teammate makes everyone stronger!',
      'Next half, Tarek passed and his friend scored a great goal.',
      'Real victory is the joy we share with our whole team.'
    ],
  },
  {
    id: 'book-7-9-fractions-pizza',
    titleAr: 'الكسور مع البيتزا اللذيذة',
    titleEn: 'Fractions with Pizza',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم النصف والربع والثلث بطريقة شهية وبسيطة.',
    descriptionEn: 'Learn halves, thirds, and quarters with pizza slices.',
    coverEmoji: '🍕',
    category: 'رياضيات ممتعة',
    contentAr: [
      'إذا قسمنا البيتزا إلى جزأين متساويين، فكل جزء يسمى نصفاً (1/2).',
      'وإذا قسمناها إلى أربعة أجزاء متساوية، فكل جزء هو ربع (1/4).',
      'ثلاثة أجزاء متساوية تعني أن كل صديق يأخذ ثلثاً (1/3).',
      'الكسور تساعدنا في الطبخ وتقسيم الفواكه والألعاب بعدل.',
      'الرياضيات موجودة في كل لحظة ممتعة حولنا!'
    ],
    contentEn: [
      'Slice a pizza into 2 equal pieces and each is a half (1/2).',
      'Slice it into 4 equal pieces and each is a quarter (1/4).',
      'Slice it into 3 equal pieces and each friend gets a third (1/3).',
      'Fractions help us bake, share fruit, and play fairly.',
      'Math is hiding in every fun moment around us!'
    ],
  },
  {
    id: 'book-7-9-butterfly-migration',
    titleAr: 'رحلة الفراشة الملكية',
    titleEn: 'The Monarch’s Long Journey',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف تسافر فراشة صغيرة آلاف الكيلومترات بحثاً عن الدفء؟',
    descriptionEn: 'How a tiny butterfly flies thousands of miles to stay warm.',
    coverEmoji: '🦋',
    category: 'حيوانات مذهلة',
    contentAr: [
      'عندما يقترب البرد، تستعد الفراشات الملكية لرحلة طويلة جداً.',
      'تطير بآلافها نحو الجنوب حيث الدفء والشمس والزهور.',
      'تستعمل الشمس كدليل يساعدها على معرفة طريقها بدقة.',
      'تستريح فوق الأشجار في المساء ثم تكمل رحلتها في الصباح.',
      'إنها من أعجب الرحلات في عالم الطبيعة الواسع!'
    ],
    contentEn: [
      'When winter approaches, monarch butterflies pack for a long trip.',
      'Thousands fly south together toward warm sunny flowers.',
      'They use the sun’s position to steer along the right path.',
      'At night they rest in trees, then soar again at dawn.',
      'It is one of the greatest journeys in all of nature!'
    ],
  },
  {
    id: 'book-7-9-ancient-library',
    titleAr: 'مكتبة الإسكندرية القديمة',
    titleEn: 'The Library of Alexandria',
    author: 'بوبي البومة',
    descriptionAr: 'تعرف على أشهر مكتبة جمع فيها العلماء كتب العالم القديم.',
    descriptionEn: 'Meet the famous ancient library where scholars gathered books.',
    coverEmoji: '📜',
    category: 'تاريخ بسيط',
    contentAr: [
      'كانت مكتبة الإسكندرية القديمة أكبر مركز للعلم والكتب في زمانها.',
      'احتوت على مئات الآلاف من اللفائف المليئة بالمعرفة والقصص.',
      'سافر إليها العلماء من كل بلد ليدرسوا الفلك والطب والرياضيات.',
      'اليوم تقف مكتبة الإسكندرية الجديدة رمزاً للثقافة والكتاب.',
      'كل كتاب تقرؤه يضيف نوراً جديداً إلى عقلك!'
    ],
    contentEn: [
      'Ancient Alexandria held the greatest library of its time.',
      'It stored huge collections of scrolls on science and stories.',
      'Scholars traveled from far away to study stars and math.',
      'Today the modern library still celebrates books and learning.',
      'Every book you read adds new light to your mind!'
    ],
  },
  {
    id: 'book-7-9-magnets',
    titleAr: 'لغز المغناطيس العجيب',
    titleEn: 'The Mystery of Magnets',
    author: 'بوبي البومة',
    descriptionAr: 'لماذا يجذب المغناطيس الحديد ولا يجذب الخشب أو الورق؟',
    descriptionEn: 'Why do magnets pull iron but not wood or paper?',
    coverEmoji: '🧲',
    category: 'علوم',
    contentAr: [
      'للمغناطيس قطبان: قطب شمالي وقطب جنوبي.',
      'الأقطاب المتشابهة تتنافر، أما الأقطاب المختلفة فتتجاذب!',
      'يجذب المغناطيس المعادن مثل الحديد والفولاذ بقوة خفية.',
      'نستخدم المغناطيس في البوصلة والسماعات وأبواب الثلاجة.',
      'التجارب البسيطة بالمنزل تجعلك عالماً صغيراً!'
    ],
    contentEn: [
      'Every magnet has two poles: a North pole and a South pole.',
      'Matching poles push apart, while opposite poles pull together!',
      'Magnets pull metals like iron using an invisible force.',
      'We find magnets in compasses, speakers, and fridge doors.',
      'Simple experiments at home turn you into a young scientist!'
    ],
  },
  {
    id: 'book-7-9-healthy-sleep',
    titleAr: 'لماذا نحتاج للنوم الكافي؟',
    titleEn: 'Why Good Sleep Matters',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف يشحن النوم أجسامنا وعقولنا كل ليلة؟',
    descriptionEn: 'How sleep recharges your body and brain every night.',
    coverEmoji: '😴',
    category: 'جسم الإنسان',
    contentAr: [
      'النوم مثل شاحن الهاتف، يعيد الطاقة لجسمك وعقلك.',
      'أثناء النوم، ينمو جسمك وتتعافى عضلاتك من اللعب.',
      'الأطفال الذين ينامون جيداً يكون تركيزهم في المدرسة ممتازاً.',
      'القراءة الهادئة قبل النوم تساعدنا على نوم عميق وسعيد.',
      'اجعل وقت نومك منتظماً لتستيقظ كل صباح بنشاط!'
    ],
    contentEn: [
      'Sleep works like a battery charger for your whole body.',
      'While you dream, your body grows and rests your muscles.',
      'Kids who sleep well focus better and smile more at school.',
      'Reading a calm book before bed helps you drift off fast.',
      'Keep a steady bedtime so mornings feel bright and fresh!'
    ],
  },
  {
    id: 'book-7-9-sound-waves',
    titleAr: 'كيف ينتقل الصوت في الهواء؟',
    titleEn: 'How Sound Travels',
    author: 'بوبي البومة',
    descriptionAr: 'اكتشف الاهتزازات التي تصنع الأصوات الجميلة حولنا.',
    descriptionEn: 'Discover the tiny vibrations that make every sound.',
    coverEmoji: '🔊',
    category: 'علوم',
    contentAr: [
      'كل صوت نسمعه يبدأ باهتزاز صغير جداً في الهواء.',
      'عندما نقرع الطبلة، تهتز سطحها وترسل موجات إلى آذاننا.',
      'الأصوات العالية تهتز بسرعة، والمنخفضة تهتز ببطء.',
      'ينتقل الصوت في الهواء والماء وحتى عبر الأجسام الصلبة.',
      'لكن في الفضاء الخارجي لا يوجد هواء لذلك هو صامت تماماً!'
    ],
    contentEn: [
      'Every sound starts as a tiny vibrating wiggle in the air.',
      'When you tap a drum, its top vibrates and sends sound waves.',
      'High sounds vibrate quickly, while low sounds vibrate slowly.',
      'Sound travels through air, water, and even solid walls.',
      'Out in space there is no air, so space is totally silent!'
    ],
  },
  {
    id: 'book-7-9-courage-speaking',
    titleAr: 'شجاعة التعبير عن الرأي',
    titleEn: 'Courage to Speak Up',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف تشارك أفكارك في الصف بثقة وأدب؟',
    descriptionEn: 'How to share your ideas in class with confidence.',
    coverEmoji: '🎤',
    category: 'قيم وأخلاق',
    contentAr: [
      'كانت سلمى تخجل من رفع يدها رغم أنها تعرف الإجابة.',
      'أخذت نفساً عميقاً وذكرت نفسها أن صوتها مهم ومفيد.',
      'رفعت يدها وأجابت بصوت واضح، فصفّق لها الصف بسعادة.',
      'الثقة بالنفس تنمو مع كل محاولة صغيرة نقوم بها.',
      'أفكارك رائعة وتستحق أن يسمعها الآخرون!'
    ],
    contentEn: [
      'Salma felt shy raising her hand even when she knew the answer.',
      'She took a calm breath and reminded herself her voice matters.',
      'She spoke clearly and the whole class cheered with smiles.',
      'Confidence grows stronger every single time we try.',
      'Your ideas are wonderful and deserve to be heard!'
    ],
  },
  {
    id: 'book-7-9-seahorse-dad',
    titleAr: 'فرس البحر المدهش',
    titleEn: 'The Amazing Seahorse',
    author: 'مكتبة بوبي',
    descriptionAr: 'تعرف على هذا الكائن البحري اللطيف الذي يتمسك بالأعشاب.',
    descriptionEn: 'Meet the tiny fish that holds onto seaweed with its tail.',
    coverEmoji: '🐴',
    category: 'حيوانات مذهلة',
    contentAr: [
      'رغم اسمه، فإن فرس البحر سمكة صغيرة جميلة جداً.',
      'يستخدم ذيله الملتف للتمسك بالأعشاب حتى لا تجرفه الأمواج.',
      'يتغير لونه أحياناً ليختبئ بأمان بين الشعاب المرجانية.',
      'الأمر العجيب أن الأب هو من يحمل الصغار حتى يخرجوا للبحر!',
      'المحيط مليء بالكائنات العجيبة التي تدهشنا كل يوم.'
    ],
    contentEn: [
      'Even with its name, a seahorse is actually a tiny fish!',
      'Its curly tail grips seaweed so strong currents do not pull it.',
      'It can blend its colors to hide safely near coral reefs.',
      'Amazingly, the seahorse dad carries the babies in a pouch!',
      'The ocean is full of surprising creatures every single day.'
    ],
  },
  {
    id: 'book-7-9-origami-art',
    titleAr: 'فن طي الورق (الأوريغامي)',
    titleEn: 'The Art of Origami',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف تحول ورقة مربعة بسيطة إلى طائر أو قارب جميل؟',
    descriptionEn: 'Turn a simple square sheet into a boat or crane.',
    coverEmoji: '📄',
    category: 'فنون وإبداع',
    contentAr: [
      'الأوريغامي فن ياباني قديم لصنع أشكال رائعة بطي الورق فقط.',
      'لا نحتاج إلى مقص أو غراء، بل إلى ورقة وصبر ودقة.',
      'يمكننا صنع قارب ورقي أو ضفدع قافز أو نجمة ملونة.',
      'طي الورق يقوي التركيز وينمي مهارات اليد والخيال.',
      'جرب صنع قارب ورقي اليوم وزينه بألوانك المفضلة!'
    ],
    contentEn: [
      'Origami is a Japanese art of folding paper into shapes.',
      'No scissors or glue needed—just paper, patience, and focus.',
      'You can fold a tiny boat, a hopping frog, or a star.',
      'Paper folding builds concentration and creative hand skills.',
      'Try folding a paper boat today and decorate it brightly!'
    ],
  },
  {
    id: 'book-7-9-stars-constellations',
    titleAr: 'أشكال النجوم في السماء',
    titleEn: 'Pictures in the Stars',
    author: 'بوبي البومة',
    descriptionAr: 'تعرف على الكوكبات النجمية التي كان البحارة يهتدون بها.',
    descriptionEn: 'Discover the star patterns sailors used to find their way.',
    coverEmoji: '✨',
    category: 'علوم',
    contentAr: [
      'في الليالي الصافية، نرى آلاف النجوم تلمع كالألماس.',
      'تخيل القدماء أن النجوم ترسم أشكالاً كالدب الأكبر والجبار.',
      'تساعدنا مجموعة الدب الأكبر على إيجاد النجم القطبي في الشمال.',
      'كان المسافرون والبحارة يستخدمون النجوم كخريطة سماوية.',
      'رفع النظر للسماء ليلاً يفتح باب الخيال والعلم معاً!'
    ],
    contentEn: [
      'On clear nights, thousands of stars sparkle like diamonds.',
      'Long ago, people connected stars into shapes like the Big Dipper.',
      'The Big Dipper helps point us toward the North Star.',
      'Sailors and travelers used star patterns as a sky map.',
      'Stargazing mixes wonder, storytelling, and science!'
    ],
  },
  {
    id: 'book-7-9-coral-gardens',
    titleAr: 'حدائق المرجان الملونة',
    titleEn: 'Colorful Coral Gardens',
    author: 'مكتبة بوبي',
    descriptionAr: 'هل تعلم أن الشعاب المرجانية كائنات حية وليست صخوراً؟',
    descriptionEn: 'Did you know coral reefs are living animals, not rocks?',
    coverEmoji: '🪸',
    category: 'طبيعة وبحار',
    contentAr: [
      'تبدو الشعاب المرجانية مثل صخور ملونة لكنها مستعمرات كائنات حية.',
      'تحتاج إلى ماء دافئ ونظيف وضوء شمس لتنمو وتزدهر.',
      'توفر الطعام والبيت لربع الكائنات البحرية تقريباً.',
      'الأسماك المهرجة والسلاحف البحرية تحب السباحة حولها.',
      'علينا حماية الشعاب المرجانية لتبقى البحار زاهية بالحياة.'
    ],
    contentEn: [
      'Corals look like colorful rocks, yet they are living creatures!',
      'They need warm, clear water and sunlight to grow well.',
      'Reefs shelter and feed nearly a quarter of all ocean life.',
      'Clownfish and sea turtles love gliding between the corals.',
      'Protecting reefs keeps our oceans bright and healthy.'
    ],
  },
  {
    id: 'book-7-9-clock-history',
    titleAr: 'كيف قاس الناس الوقت قديماً؟',
    titleEn: 'How People Told Time',
    author: 'بوبي البومة',
    descriptionAr: 'من الساعة الشمسية والرملية إلى الساعات الذكية اليوم.',
    descriptionEn: 'From sundials and hourglasses to modern clocks.',
    coverEmoji: '⌛',
    category: 'تاريخ بسيط',
    contentAr: [
      'قبل اختراع الساعات، اعتمد الناس على ظل الشمس لمعرفة الوقت.',
      'اخترعوا الساعة الرملية التي ينزل فيها الرمل بدقة وهدوء.',
      'ثم ظهرت الساعات المائية والساعات الميكانيكية ذات التروس.',
      'واليوم نعرف الوقت من ساعات اليد والهواتف بدقة الثانية.',
      'معرفة الوقت تساعدنا على التنظيم وإنجاز كل أحلامنا!'
    ],
    contentEn: [
      'Long ago, people watched moving shadows to tell the time.',
      'Then came hourglasses measuring minutes with falling sand.',
      'Later, inventors built clever water clocks and ticking gears.',
      'Today our wristwatches count every single second accurately.',
      'Telling time helps us plan fun days and reach goals!'
    ],
  },
  {
    id: 'book-7-9-eagle-eyes',
    titleAr: 'النسر وصقر السماء',
    titleEn: 'The Eagle’s Sharp Eyes',
    author: 'مكتبة بوبي',
    descriptionAr: 'تعرف على أقوى الطيور الجارحة وبصرها الحاد المدهش.',
    descriptionEn: 'Meet the soaring eagle and its super sharp eyesight.',
    coverEmoji: '🦅',
    category: 'حيوانات مذهلة',
    contentAr: [
      'يُلقب النسر بملك الطيور لقوته وقدرته على التحليق عالياً.',
      'يستطيع النسر رؤية هدف صغير جداً من ارتفاع كبير في السماء.',
      'يبني عشه الكبير فوق قمم الجبال العالية بأمان.',
      'يتعلم صغاره الشجاعة والطيران تدريجياً حتى يعتمدوا على أنفسهم.',
      'النسر يرمز دائماً إلى الهمة العالية والثقة بالنفس!'
    ],
    contentEn: [
      'The eagle is known for its strength and soaring flight.',
      'From high in the sky, eagles spot tiny details far below.',
      'They build sturdy nests high on safe mountain cliffs.',
      'Young eagles practice bravely until they soar on their own.',
      'Eagles remind us to aim high and stay confident!'
    ],
  },
  {
    id: 'book-7-9-paper-story',
    titleAr: 'كيف يُصنع الورق الذي نقرأ عليه؟',
    titleEn: 'How Paper Is Made',
    author: 'بوبي البومة',
    descriptionAr: 'من لحاء الشجر والألياف إلى صفحات الكتب البيضاء.',
    descriptionEn: 'From plant fibers to the crisp pages of our books.',
    coverEmoji: '📚',
    category: 'علوم',
    contentAr: [
      'قديماً كتب الناس على الطين والجلد وورق البردي المصري.',
      'صُنع الورق الحديث من ألياف الخشب الممزوجة بالماء.',
      'تُضغط الألياف وتُجفف لتصبح صفحات ناعمة ومرنة.',
      'عندما نعيد تدوير الورق نحمي الكثير من الأشجار الخضراء.',
      'الكتاب الذي في يدك نتيجة اختراع عظيم غيّر العالم!'
    ],
    contentEn: [
      'Long ago, people wrote on clay tablets and papyrus scrolls.',
      'Modern paper comes from tiny wood fibers mixed with water.',
      'Machines press and dry the fibers into smooth flat sheets.',
      'Recycling paper helps save lots of tall green trees.',
      'Every book you hold is a wonderful invention!'
    ],
  },
  {
    id: 'book-7-9-geometry-town',
    titleAr: 'مدينة الأشكال الهندسية',
    titleEn: 'Geometry Town',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعرف على المكعب والكرة والأسطوانة في المباني والألعاب.',
    descriptionEn: 'Spot cubes, spheres, and cylinders in real buildings.',
    coverEmoji: '🧊',
    category: 'رياضيات ممتعة',
    contentAr: [
      'المكعب له ستة أوجه مربعة متساوية مثل النرد وعلب الهدايا.',
      'الكرة مستديرة من كل الجهات وتتدحرج بسهولة في الملعب.',
      'الأسطوانة تشبه العلبة الدائرية أو جذع الشجرة المستقيم.',
      'المخروط يشبه قبعة الحفلة أو قمع الآيس كريم اللذيذ!',
      'المهندسون يستخدمون هذه الأشكال لبناء البيوت والجسور.'
    ],
    contentEn: [
      'A cube has six equal square faces like a gift box.',
      'A sphere is perfectly round and rolls smoothly everywhere.',
      'A cylinder looks like a soup can or a straight tree trunk.',
      'A cone looks just like a party hat or an ice cream cone!',
      'Engineers use these shapes to design safe homes and bridges.'
    ],
  },
  {
    id: 'book-7-9-kindness-chain',
    titleAr: 'سلسلة الخير الصغيرة',
    titleEn: 'The Chain of Kindness',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف تنتشر الابتسامة من شخص لآخر في المدرسة؟',
    descriptionEn: 'How one tiny kind act spreads smiles across school.',
    coverEmoji: '🌟',
    category: 'قيم وأخلاق',
    contentAr: [
      'أعطى رامي قلم رصاص لصديقه الذي نسي مقلمته.',
      'فرح الصديق وساعد زميله الآخر في ترتيب دفاتره.',
      'ذلك الزميل شارك تفاحته مع صديق جديد في الساحة.',
      'في نهاية اليوم، ابتسم الصف كله بفضل خطوة صغيرة واحدة!',
      'الخير مثل كرة الثلج اللطيفة: يكبر كلما مررناه للآخرين.'
    ],
    contentEn: [
      'Rami lent a spare pencil to a friend who forgot his.',
      'His friend felt glad and helped another classmate tidy up.',
      'That classmate shared an apple with a new student outside.',
      'By day’s end, the whole class was smiling from one small act!',
      'Kindness grows bigger every time we pass it along.'
    ],
  },
  {
    id: 'book-7-9-lungs-breathing',
    titleAr: 'رئتاي والهواء النقي',
    titleEn: 'My Lungs & Fresh Air',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف نتنفس الأكسجين كل ثانية ليمنحنا الحياة والنشاط؟',
    descriptionEn: 'How breathing fills your body with fresh oxygen.',
    coverEmoji: '🫁',
    category: 'جسم الإنسان',
    contentAr: [
      'لديك رئتان إسفنجيتان داخل صدرك محميتان بالأضلاع.',
      'عندما تأخذ شهيقاً، تمتلئ الرئتان بالأكسجين النقي.',
      'وعند الزفير، يخرج غاز ثاني أكسيد الكربون خارج الجسم.',
      'النباتات والأشجار تساعدنا بتنظيف الهواء الذي نتنفسه.',
      'التنفس العميق والبطيء يساعدنا على الهدوء عند التوتر.'
    ],
    contentEn: [
      'Two spongy lungs sit safely inside your chest ribs.',
      'When you breathe in, they fill with fresh oxygen.',
      'When you breathe out, they release carbon dioxide.',
      'Trees and plants keep the air we breathe clean and fresh.',
      'Taking slow deep breaths helps calm your mind fast.'
    ],
  },
  {
    id: 'book-7-9-chameleon',
    titleAr: 'الحرباء متغيرة الألوان',
    titleEn: 'The Color-Changing Chameleon',
    author: 'مكتبة بوبي',
    descriptionAr: 'لماذا تغير الحرباء لون جلدها وتحرك كل عين وحدها؟',
    descriptionEn: 'How chameleons shift colors and move eyes separately.',
    coverEmoji: '🦎',
    category: 'حيوانات مذهلة',
    contentAr: [
      'تشتهر الحرباء بقدرتها المدهشة على تغيير لونها حسب مزاجها والجو.',
      'تستطيع تحريك كل عين في اتجاه مختلف لترى ما حولها بدقة.',
      'لسانها طويل جداً وسريع لتلتقط الحشرات الصغيرة بسهولة.',
      'تستخدم ذيلها للتمسك بفروع الأشجار أثناء التسلق.',
      'إنها من أكثر الزواحف غرابة وروعة في الطبيعة!'
    ],
    contentEn: [
      'Chameleons are famous for shifting colors with mood and light.',
      'Each eye can look a different direction at the same time!',
      'A super long, speedy tongue catches tiny insects easily.',
      'Its curled tail holds tight to branches while climbing.',
      'What a fascinating creature in the natural world!'
    ],
  },
  {
    id: 'book-7-9-bridge-building',
    titleAr: 'كيف تُبنى الجسور القوية؟',
    titleEn: 'How Strong Bridges Stand',
    author: 'بوبي البومة',
    descriptionAr: 'السر الهندسي وراء الجسور التي تحمل السيارات والقطارات.',
    descriptionEn: 'The engineering secret keeping bridges strong.',
    coverEmoji: '🌉',
    category: 'علوم',
    contentAr: [
      'الجسور تربط بين ضفتي النهر وتسهل السفر والتنقل.',
      'الأقواس والمثلثات في الجسور توزع الوزن الثقيل بأمان.',
      'يستخدم المهندسون الفولاذ والخرسانة لبناء جسور عملاقة.',
      'قبل البناء، يرسمون المخططات ويختبرون كل تفصيلة بدقة.',
      'يمكنك تجربة بناء جسر صغير من الورق أو المكعبات اليوم!'
    ],
    contentEn: [
      'Bridges connect lands across rivers and busy roads.',
      'Arches and triangle shapes spread heavy weight safely.',
      'Engineers build sturdy bridges using steel and concrete.',
      'First they draw careful plans and test strength models.',
      'Try building a tiny bridge from folded paper or blocks!'
    ],
  },
  {
    id: 'book-7-9-gratitude-journal',
    titleAr: 'دفتر الامتنان والشكر',
    titleEn: 'My Gratitude Journal',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف يجعلنا تذكر النعم الصغيرة أكثر سعادة كل يوم؟',
    descriptionEn: 'How noticing small blessings makes every day brighter.',
    coverEmoji: '📓',
    category: 'قيم وأخلاق',
    contentAr: [
      'قبل النوم، اكتب ثلاثة أشياء جميلة حدثت معك اليوم.',
      'ربما تكون ضحكة صديق أو وجبة لذيذة أو قراءة كتاب رائع.',
      'تذكر النعم يجعل قلوبنا ممتلئة بالرضا والسعادة.',
      'شارك شكرك مع عائلتك ومعلميك بالكلمات الطيبة.',
      'القلب الممتن يرى الجمال في كل مكان!'
    ],
    contentEn: [
      'Before sleep, write down three happy things from today.',
      'Maybe a friend’s laugh, a warm meal, or a great book.',
      'Noticing blessings fills our hearts with calm joy.',
      'Share thank-you words with family and teachers often.',
      'A grateful heart discovers beauty everywhere!'
    ],
  },
  {
    id: 'book-7-9-octopuses',
    titleAr: 'ذكاء الأخطبوط المدهش',
    titleEn: 'The Clever Octopus',
    author: 'مكتبة بوبي',
    descriptionAr: 'هل تعلم أن للأخطبوط ثلاثة قلوب وثماني أذرع ذكية؟',
    descriptionEn: 'Did you know an octopus has three hearts and eight smart arms?',
    coverEmoji: '🐙',
    category: 'حيوانات مذهلة',
    contentAr: [
      'يمتلك الأخطبوط ثلاثة قلوب تضخ دماً لونه أزرق!',
      'أذرعه الثمانية تساعده على الإمساك بالأشياء وحل الألغاز.',
      'يستطيع الاختباء بتغيير لونه وشكل جلده بين الصخور.',
      'يُعد من أذكى الكائنات البحرية ويجيد الهروب من المخاطر.',
      'كم هو مدهش عالم البحار المليء بالأسرار!'
    ],
    contentEn: [
      'An octopus has three hearts that pump pale blue blood!',
      'Its eight clever arms grip objects and solve little puzzles.',
      'It hides easily by changing its color and skin texture.',
      'Scientists consider it one of the smartest sea animals.',
      'The ocean world never stops amazing us!'
    ],
  },
  {
    id: 'book-7-9-calendar-months',
    titleAr: 'شهور السنة والأعياد',
    titleEn: 'Months of the Year',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعرف على الأشهر الاثني عشر وكيف تتغير السنة.',
    descriptionEn: 'Learn about the twelve months that make a full year.',
    coverEmoji: '📅',
    category: 'رياضيات ممتعة',
    contentAr: [
      'تتكون السنة من اثني عشر شهراً وأربعة فصول جميلة.',
      'في بعض الأشهر ثلاثون يوماً وفي أخرى واحد وثلاثون يوماً.',
      'شهر فبراير هو الأقصر بين جميع شهور السنة.',
      'يساعدنا التقويم على تذكر أعياد الميلاد والرحلات والإجازات.',
      'كل شهر جديد فرصة جميلة لتعلم شيء مميز!'
    ],
    contentEn: [
      'A full year has twelve months and four wonderful seasons.',
      'Some months have thirty days and others have thirty-one.',
      'February is the shortest month of the entire year.',
      'Calendars help us remember birthdays, trips, and holidays.',
      'Every new month brings a chance to learn something fun!'
    ],
  },
  {
    id: 'book-7-9-rainbow-science',
    titleAr: 'كيف يتكون قوس قزح؟',
    titleEn: 'Science of Rainbows',
    author: 'بوبي البومة',
    descriptionAr: 'الضوء الأبيض يحمل بداخله سبعة ألوان رائعة!',
    descriptionEn: 'White sunlight secretly hides seven sparkling colors!',
    coverEmoji: '🌈',
    category: 'علوم',
    contentAr: [
      'ضوء الشمس يبدو أبيض لكنه مكون من ألوان الطيف السبعة.',
      'عندما يمر الضوء عبر قطرات المطر، ينقسم إلى ألوانه الجميلة.',
      'تظهر الألوان بالترتيب: أحمر، برتقالي، أصفر، أخضر، أزرق، نيلي، بنفسجي.',
      'يحتاج ظهور قوس قزح لوجود الشمس خلفك والمطر أمامك.',
      'الطبيعة تعلمنا أروع دروس العلوم بطريقة ساحرة!'
    ],
    contentEn: [
      'Sunlight looks white, yet it holds seven bright colors inside.',
      'When sunlight passes through raindrops, it splits into colors.',
      'They appear in order: red, orange, yellow, green, blue, indigo, violet.',
      'You see a rainbow when the sun is behind you and rain ahead.',
      'Nature teaches the coolest science lessons!'
    ],
  },
];

export const BOOKS_7_9: Book[] = RAW_BOOKS_7_9.map((b, idx) => ({
  ...b,
  ageGroup: '7-9',
  readingLevel: 'intermediate',
  language: 'both',
  pagesCount: b.contentAr.length,
  createdAt: BASE_TIME - idx * 1000,
}));
