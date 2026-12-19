import type { Book } from '../../types/models';

const BASE_TIME = 1700000000000;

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

const RAW_BOOKS_4_6: BookSeed[] = [
  {
    id: 'book-animals-4-6',
    titleAr: 'أصوات الحيوانات السعيدة',
    titleEn: 'Happy Animal Sounds',
    author: 'مكتبة بوبي',
    descriptionAr: 'كتاب مصور للأطفال الصغار للتعرف على الحيوانات وأصواتها.',
    descriptionEn: 'A picture book for young kids to learn about animals and their sounds.',
    coverEmoji: '🐾',
    category: 'حيوانات',
    contentAr: [
      'في الصباح الباكر، استيقظت الغابة على صوت الأسد الشجاع وهو يزأر بلطف: زئير قوي!',
      'فوق الأغصان الخضراء، وقف العصفور الصغير يغرد: زقزقة، زقزقة! ما أجمل صوت الطبيعة!',
      'عند البحيرة الهادئة، قفزت الضفدعة الخضراء وهي تغني: نقيق، نقيق!',
      'في المزرعة الدافئة، صاحت البقرة الطيبة: مووو! وقدمت لنا الحليب اللذيذ.',
      'وفي المساء، نامت جميع الحيوانات بسلام وتمنت لكم أحلاماً سعيدة يا أصدقاء!'
    ],
    contentEn: [
      'Early in the morning, the forest woke up to the brave lion roaring gently: Roar!',
      'High on the green branches, the little bird sang: Chirp, chirp! What a lovely sound!',
      'By the calm pond, the green frog hopped and sang: Ribbit, ribbit!',
      'On the warm farm, the kind cow called out: Mooo! And gave us fresh milk.',
      'In the evening, all the animals fell asleep peacefully, wishing you sweet dreams!'
    ],
  },
  {
    id: 'book-colors-4-6',
    titleAr: 'رحلة الألوان السعيدة',
    titleEn: 'The Happy Colors Journey',
    author: 'مكتبة بوبي',
    descriptionAr: 'هيا نكتشف الألوان الجميلة من حولنا في السماء والحديقة والبحر.',
    descriptionEn: 'Discover the beautiful colors around us in the sky, garden, and sea.',
    coverEmoji: '🎨',
    category: 'ألوان وطبيعة',
    contentAr: [
      'الأحمر لون التفاح اللذيذ والفراولة الحلوة، ويملأ قلوبنا بالنشاط والبهجة.',
      'الأصفر لون الشمس المشرقة التي تمنحنا الدفء، ولون الموز اللذيذ.',
      'الأزرق لون السماء الصافية والبحر الواسع الذي تسبح فيه الأسماك.',
      'الأخضر لون أوراق الأشجار والعشب الناعم الذي نلعب فوقه.',
      'وعندما تجتمع الألوان معاً بعد المطر، ترسم لنا قوس قزح رائعاً!'
    ],
    contentEn: [
      'Red is the color of tasty apples and sweet strawberries, full of energy and joy.',
      'Yellow is the color of the bright sun that keeps us warm, and sweet bananas.',
      'Blue is the color of the clear sky and the wide ocean where fish swim.',
      'Green is the color of tree leaves and the soft grass we play on.',
      'When all the colors meet after the rain, they paint a wonderful rainbow!'
    ],
  },
  {
    id: 'book-bedtime-4-6',
    titleAr: 'حكايات قبل النوم: القمر النعسان',
    titleEn: 'Bedtime: The Sleepy Moon',
    author: 'بوبي البومة',
    descriptionAr: 'قصة هادئة ومريحة تساعد الأطفال على النوم السعيد.',
    descriptionEn: 'A calm and cozy bedtime story to help little ones drift into sleep.',
    coverEmoji: '🌙',
    category: 'ما قبل النوم',
    contentAr: [
      'حلّ المساء وارتدت السماء عباءتها الداكنة المرصعة بالنجوم اللامعة.',
      'أطلّ القمر الفضي من نافذة الغرفة ليطمئن على جميع الأطفال.',
      'أغمضت الزهور بتلاتها، وعادت الطيور إلى أعشاشها الدافئة.',
      'همس النسيم اللطيف: حان وقت الراحة، غداً يوم جديد مليء باللعب.',
      'تصبحون على خير يا أبطال، أحلام سعيدة تحت ضوء القمر الجميل.'
    ],
    contentEn: [
      'Evening arrived and the sky put on its blanket dotted with twinkling stars.',
      'The silver moon peeked through the window to check on all the kids.',
      'Flowers closed their petals, and birds returned to their warm nests.',
      'The gentle breeze whispered: Time to rest; tomorrow is a new day.',
      'Goodnight, little heroes! Sweet dreams under the gentle moon.'
    ],
  },
  {
    id: 'book-4-6-numbers-garden',
    titleAr: 'حديقة الأرقام المرحة',
    titleEn: 'The Fun Numbers Garden',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم العد من واحد إلى خمسة مع أزهار وفراشات الحديقة.',
    descriptionEn: 'Learn to count from one to five with garden flowers and butterflies.',
    coverEmoji: '🔢',
    category: 'أرقام وحروف',
    contentAr: [
      'واحد: شمس واحدة مشرقة تضحك لنا في الصباح.',
      'اثنان: فراشتان ملونتان ترقصان فوق الزهور.',
      'ثلاثة: ثلاث تفاحات حمراء لذيذة على الشجرة.',
      'أربعة: أربع نحلات نشيطات يصنعن العسل الحلو.',
      'خمسة: خمسة عصافير صغيرة تغني معاً بفرح!'
    ],
    contentEn: [
      'One: one bright sun smiling down at us in the morning.',
      'Two: two colorful butterflies dancing over the flowers.',
      'Three: three juicy red apples hanging on the tree.',
      'Four: four busy bees making sweet golden honey.',
      'Five: five little birds singing happily together!'
    ],
  },
  {
    id: 'book-4-6-kind-elephant',
    titleAr: 'الفيل الصغير اللطيف',
    titleEn: 'The Kind Little Elephant',
    author: 'مكتبة بوبي',
    descriptionAr: 'قصة عن فيل صغير يحب مساعدة أصدقائه في الغابة.',
    descriptionEn: 'A story about a little elephant who loves helping forest friends.',
    coverEmoji: '🐘',
    category: 'مشاعر وأخلاق',
    contentAr: [
      'كان فلفول فيلاً صغيراً له خرطوم طويل وقلب كبير جداً.',
      'رأى فلفول زهرة عطشانة فأسقاها بالماء البارد من النهر.',
      'وساعد السلحفاة الصغيرة على عبور الحصى بسلام.',
      'قالت له جميع الحيوانات: شكراً لك يا فلفول، أنت صديق رائع!',
      'شعر فلفول بسعادة كبيرة لأن اللطف يجعل الجميع يبتسمون.'
    ],
    contentEn: [
      'Felfoul was a little elephant with a long trunk and a very big heart.',
      'He saw a thirsty flower and gave it cool water from the river.',
      'He helped the little turtle cross the pebbles safely.',
      'All the animals said: Thank you, Felfoul, you are a wonderful friend!',
      'Felfoul felt so happy because kindness makes everyone smile.'
    ],
  },
  {
    id: 'book-4-6-brave-bunny',
    titleAr: 'الأرنب الشجاع والجزرة',
    titleEn: 'The Brave Bunny and the Carrot',
    author: 'بوبي البومة',
    descriptionAr: 'أرنب صغير يتعلم الشجاعة ومشاركة الطعام مع أصدقائه.',
    descriptionEn: 'A little bunny learns bravery and sharing food with friends.',
    coverEmoji: '🐰',
    category: 'حيوانات',
    contentAr: [
      'خرج الأرنب أرنوب للبحث عن جزرة برتقالية لذيذة في الحقل.',
      'سمع صوت الرياح بين الأعشاب، فأخذ نفساً عميقاً وقال: أنا شجاع!',
      'وجد أرنوب جزرة كبيرة وجميلة جداً في طرف الحديقة.',
      'في طريق العودة، رأى صديقته القنفذة جائعة، فقسم الجزرة نصفين.',
      'أكل الصديقان معاً وضحكا كثيراً؛ فالمشاركة تجعل الطعام ألذ!'
    ],
    contentEn: [
      'Arnoub the bunny went looking for a yummy orange carrot in the field.',
      'He heard the wind in the grass, took a deep breath, and said: I am brave!',
      'He found a big, lovely carrot at the edge of the garden.',
      'On his way home, he saw his hedgehog friend hungry and shared half.',
      'They ate together and laughed; sharing makes everything taste better!'
    ],
  },
  {
    id: 'book-4-6-shapes-world',
    titleAr: 'عالم الأشكال من حولنا',
    titleEn: 'Shapes All Around Us',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعرف على الدائرة والمربع والمثلث والنجمة في الأشياء اليومية.',
    descriptionEn: 'Meet the circle, square, triangle, and star in everyday things.',
    coverEmoji: '🔺',
    category: 'أرقام وحروف',
    contentAr: [
      'الدائرة مستديرة مثل الكرة والشمس وعجلة الدراجة.',
      'المربع له أربعة أضلاع متساوية مثل النافذة وعلبة الهدايا.',
      'المثلث له ثلاثة أضلاع مثل قطعة الجبن وسقف البيت الصغير.',
      'المستطيل طويل وجميل مثل الكتاب الذي نقرؤه الآن والباب.',
      'النجمة تلمع في السماء ليلاً وتزين دفاتر المتفوقين!'
    ],
    contentEn: [
      'A circle is round like a ball, the sun, and a bicycle wheel.',
      'A square has four equal sides like a window and a gift box.',
      'A triangle has three sides like a slice of cheese and a tiny roof.',
      'A rectangle is long and neat like the book we are reading and a door.',
      'A star twinkles in the night sky and shines on proud learners!'
    ],
  },
  {
    id: 'book-4-6-healthy-fruits',
    titleAr: 'سلة الفواكه اللذيذة',
    titleEn: 'The Yummy Fruit Basket',
    author: 'مكتبة بوبي',
    descriptionAr: 'هيا نتعرف على الفواكه الملونة التي تعطينا القوة والصحة.',
    descriptionEn: 'Meet the colorful fruits that keep us strong and healthy.',
    coverEmoji: '🍓',
    category: 'طعام صحي',
    contentAr: [
      'التفاح الأحمر المقرمش يعطينا طاقة للعب والجري طوال اليوم.',
      'الموز الأصفر الناعم يحب أن يكون معنا في المدرسة والرحلات.',
      'البرتقال العصيري مليء بالفيتامينات التي تحمينا من البرد.',
      'الفراولة الحلوة تشبه القلوب الصغيرة وتزين الكعك واللبن.',
      'أكل الفواكه كل يوم يجعلنا أصحاء وسعداء وأقوياء!'
    ],
    contentEn: [
      'Crunchy red apples give us energy to run and play all day.',
      'Soft yellow bananas love coming with us to school and picnics.',
      'Juicy oranges are packed with vitamins that keep colds away.',
      'Sweet strawberries look like tiny hearts on yogurt and cakes.',
      'Eating fruit every day keeps us healthy, happy, and strong!'
    ],
  },
  {
    id: 'book-4-6-brush-teeth',
    titleAr: 'أبطال الأسنان النظيفة',
    titleEn: 'Clean Teeth Heroes',
    author: 'أكاديمية بوبي',
    descriptionAr: 'رحلة ممتعة لتعلم تنظيف الأسنان كل صباح ومساء.',
    descriptionEn: 'A fun journey to learn brushing teeth every morning and night.',
    coverEmoji: '🪥',
    category: 'عادات يومية',
    contentAr: [
      'في الصباح وبعد الاستيقاظ، نمسك بالفرشاة الصغيرة والمعجون.',
      'نحرك الفرشاة بلطف فوق وتحت، يميناً ويساراً مثل القطار.',
      'تضحك الأسنان اللامعة وتقول: يا سلام! نحن نظيفات كاللؤلؤ!',
      'لا ننسى شرب الماء بعد الحلوى وتنظيف الأسنان قبل النوم.',
      'ابتسامتك الجميلة هي أجمل هدية تقدمها للعالم كل يوم!'
    ],
    contentEn: [
      'In the morning when we wake up, we grab our toothbrush and paste.',
      'We brush gently up and down, side to side like a little train.',
      'The shiny teeth laugh: Hooray! We are as clean as pearls!',
      'We drink water after sweets and brush again before bedtime.',
      'Your bright smile is the best gift you share with the world!'
    ],
  },
  {
    id: 'book-4-6-rainy-day',
    titleAr: 'يوم المطر السعيد',
    titleEn: 'A Happy Rainy Day',
    author: 'مكتبة بوبي',
    descriptionAr: 'ماذا نفعل عندما تمطر السماء وتظهر قطرات الماء على النافذة؟',
    descriptionEn: 'What fun things happen when it rains outside?',
    coverEmoji: '🌧️',
    category: 'ألوان وطبيعة',
    contentAr: [
      'سمعنا صوت قطرات المطر اللطيفة تطرق الزجاج: تك، تك، تك!',
      'ارتدينا المعطف الأصفر والمظلة الملونة وحذاء المطر الجميل.',
      'الأشجار والزهور فرحت جداً وشربت الماء العذب من الغيوم.',
      'عدنا إلى البيت وشربنا مشروباً دافئاً وقرأنا كتاباً ممتعاً.',
      'بعد أن توقف المطر، أشرقت الشمس ورسمت قوس قزح في السماء!'
    ],
    contentEn: [
      'We heard soft raindrops tapping on the glass: tip, tap, tip!',
      'We put on our yellow coat, colorful umbrella, and rain boots.',
      'The trees and flowers cheered and drank fresh water from the clouds.',
      'Inside, we sipped a warm drink and read a cozy storybook.',
      'After the rain stopped, the sun painted a rainbow in the sky!'
    ],
  },
  {
    id: 'book-4-6-four-seasons',
    titleAr: 'فصول السنة الأربعة',
    titleEn: 'The Four Seasons',
    author: 'بوبي البومة',
    descriptionAr: 'جولة سريعة وجميلة بين الربيع والصيف والخريف والشتاء.',
    descriptionEn: 'A sweet tour through spring, summer, autumn, and winter.',
    coverEmoji: '🍂',
    category: 'ألوان وطبيعة',
    contentAr: [
      'في الربيع تتفتح الزهور الملونة وتعود الفراشات للرقص في الحدائق.',
      'في الصيف تشرق الشمس الدافئة ونلعب على الشاطئ ونأكل البطيخ.',
      'في الخريف تتلون أوراق الشجر بالذهبي والبرتقالي وتطير مع الهواء.',
      'في الشتاء يبرد الجو ونلبس الملابس الصوفية الدافئة ونحب المطر.',
      'كل فصل له جماله الخاص ويجلب لنا ذكريات رائعة!'
    ],
    contentEn: [
      'In spring, colorful flowers bloom and butterflies dance in gardens.',
      'In summer, the warm sun shines, we visit the beach and eat watermelon.',
      'In autumn, leaves turn gold and orange and float in the breeze.',
      'In winter, it gets chilly, we wear cozy sweaters and love the rain.',
      'Every season has its own beauty and brings wonderful memories!'
    ],
  },
  {
    id: 'book-4-6-busy-bee',
    titleAr: 'النحلة الصغيرة النشيطة',
    titleEn: 'The Busy Little Bee',
    author: 'مكتبة بوبي',
    descriptionAr: 'تعرف على كيف تطير النحلة وتجمع الرحيق لتصنع العسل اللذيذ.',
    descriptionEn: 'Learn how a little bee gathers nectar to make sweet honey.',
    coverEmoji: '🐝',
    category: 'حيوانات',
    contentAr: [
      'تستيقظ النحلة زوزو مبكراً وتطير بصوت مرح: بززز، بززز!',
      'تزور الزهور الملونة وتجمع الرحيق الحلو بكل نشاط.',
      'تعود إلى الخلية وتتعاون مع أخواتها النحلات بترتيب جميل.',
      'تصنع النحلات العسل الذهبي الذي يعطينا صحة وطاقة.',
      'شكراً لك أيتها النحلة الصغيرة على تعبك وجمال عملك!'
    ],
    contentEn: [
      'Zuzu the bee wakes up early and flies with a cheerful buzz!',
      'She visits bright flowers and gathers sweet nectar happily.',
      'She returns to the hive and works neatly with her bee sisters.',
      'Together they make golden honey that gives us energy.',
      'Thank you, little bee, for all your wonderful hard work!'
    ],
  },
  {
    id: 'book-4-6-magic-words',
    titleAr: 'الكلمات السحرية الثلاث',
    titleEn: 'The Three Magic Words',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم متى نقول من فضلك وشكراً وآسف في يومنا.',
    descriptionEn: 'Learn when to say please, thank you, and sorry every day.',
    coverEmoji: '✨',
    category: 'مشاعر وأخلاق',
    contentAr: [
      'عندما نطلب شيئاً من أحد، نقول الكلمة الأولى: من فضلك!',
      'وعندما يساعدنا صديق أو يعطينا هدية، نقول: شكراً لك!',
      'وإذا أخطأنا دون قصد، نبتسم بلطف ونقول: أنا آسف!',
      'هذه الكلمات الصغيرة مثل السحر، تجعل القلوب كلها سعيدة.',
      'هيا نجرب استخدام الكلمات السحرية اليوم مع عائلتنا وأصدقائنا!'
    ],
    contentEn: [
      'When we ask for something, we say the first magic word: Please!',
      'When someone helps us or gives a gift, we say: Thank you!',
      'When we make a mistake by accident, we kindly say: I am sorry!',
      'These tiny words work like magic and make every heart glad.',
      'Let us try using our magic words today with family and friends!'
    ],
  },
  {
    id: 'book-4-6-little-duck',
    titleAr: 'البطة الصفراء في البحيرة',
    titleEn: 'The Little Yellow Duck',
    author: 'مكتبة بوبي',
    descriptionAr: 'بطة صفراء لطيفة تتعلم السباحة مع إخوتها في الماء.',
    descriptionEn: 'A cute yellow duckling learns to swim with its siblings.',
    coverEmoji: '🦆',
    category: 'حيوانات',
    contentAr: [
      'مشت البطة الصفراء خلف أمها بخطوات صغيرة: كواك، كواك!',
      'وصلت إلى البحيرة الزرقاء اللامعة، ولمست الماء بقدمها.',
      'قفزت البطة الصغيرة وبدأت تسبح بسعادة فوق الماء.',
      'تناثرت القطرات الفضية وضحكت البطات معاً تحت الشمس.',
      'قالت الأم بفخر: أحسنت يا صغيرتي، أنت سباحة ماهرة!'
    ],
    contentEn: [
      'The little yellow duck walked behind Mom: Quack, quack!',
      'She reached the sparkling blue pond and dipped her tiny foot.',
      'She hopped in and began swimming happily across the water.',
      'Silver splashes danced around as the ducklings laughed together.',
      'Mom said proudly: Well done, sweetie, you are a great swimmer!'
    ],
  },
  {
    id: 'book-4-6-teddy-bear',
    titleAr: 'مغامرة الدبدوب الصغير',
    titleEn: 'Little Teddy’s Adventure',
    author: 'بوبي البومة',
    descriptionAr: 'أين اختبأ الدبدوب قبل وقت النوم؟ هيا نبحث عنه معاً!',
    descriptionEn: 'Where did Teddy hide before bedtime? Let us look together!',
    coverEmoji: '🧸',
    category: 'ما قبل النوم',
    contentAr: [
      'قبل النوم، بحث سامي عن دبدوبه البني الناعم في الغرفة.',
      'نظر تحت السرير فوجد حذاءه الصغير، لكن أين الدبدوب؟',
      'نظر بجانب الألعاب فوجد الكرة والمكعبات الملونة.',
      'وأخيراً رفع الوسادة الكبيرة، فوجد الدبدوب يبتسم له!',
      'عانق سامي دبدوبه بحب ونام الاثنان في سلام وسعادة.'
    ],
    contentEn: [
      'Before bed, Sami looked around his room for his soft brown teddy.',
      'Under the bed he found his shoes—where was Teddy?',
      'By the toy box he saw his ball and colorful blocks.',
      'Finally he lifted his big pillow, and there was Teddy smiling!',
      'Sami gave Teddy a warm hug and both drifted off to sleep.'
    ],
  },
  {
    id: 'book-4-6-vehicles-fun',
    titleAr: 'السيارات والقطار السريع',
    titleEn: 'Cars and the Fast Train',
    author: 'مكتبة بوبي',
    descriptionAr: 'تعرف على السيارة والحافلة والقطار والطائرة وأصواتها.',
    descriptionEn: 'Meet the car, bus, train, and airplane and their sounds.',
    coverEmoji: '🚂',
    category: 'مركبات وعالم',
    contentAr: [
      'السيارة الحمراء تسير على الطريق بصوت: بيب، بيب!',
      'الحافلة الصفراء الكبيرة تأخذ الأطفال إلى المدرسة بابتسامة.',
      'القطار الطويل يمشي على السكة: تشو، تشو! نحو الجبال.',
      'الطائرة البيضاء تحلق عالياً بين الغيوم كالطائر الكبير.',
      'والسفينة الجميلة تبحر في البحر الأزرق إلى مدن بعيدة!'
    ],
    contentEn: [
      'The red car drives along the road: Beep, beep!',
      'The big yellow bus takes happy kids safely to school.',
      'The long train chugs along the tracks: Choo, choo! to the hills.',
      'The white airplane soars high in the clouds like a giant bird.',
      'And the pretty ship sails across the blue sea to faraway towns!'
    ],
  },
  {
    id: 'book-4-6-my-family',
    titleAr: 'عائلتي الجميلة',
    titleEn: 'My Loving Family',
    author: 'أكاديمية بوبي',
    descriptionAr: 'قصة دافئة عن حب الأم والأب والإخوة والأجداد.',
    descriptionEn: 'A warm story about the love of mom, dad, siblings, and grandparents.',
    coverEmoji: '👨‍👩‍👧‍👦',
    category: 'عائلة وأصدقاء',
    contentAr: [
      'أمي تمنحني حضناً دافئاً كل صباح وتساعدني لأكبر سعيداً.',
      'أبي يلعب معي ويحكي لي حكايات جميلة تضحكني دائماً.',
      'إخوتي وأخواتي يشاركونني اللعب والأحلام في بيتنا الجميل.',
      'جدي وجدتي يملآن بيتنا بالقصص القديمة والحنان الكبير.',
      'أنا أحب عائلتي لأنها أغلى كنز في حياتي كلها!'
    ],
    contentEn: [
      'Mom gives me a warm hug every morning and helps me grow happy.',
      'Dad plays with me and tells funny stories that make me laugh.',
      'My brothers and sisters share games and dreams at home.',
      'Grandpa and Grandma fill our house with stories and gentle love.',
      'I love my family because they are the greatest treasure of all!'
    ],
  },
  {
    id: 'book-4-6-sleepy-cat',
    titleAr: 'القطة الصغيرة النعسانة',
    titleEn: 'The Sleepy Little Kitten',
    author: 'بوبي البومة',
    descriptionAr: 'قطة صغيرة تبحث عن أدفأ مكان لتأخذ قيلولتها.',
    descriptionEn: 'A tiny kitten looks for the coziest spot for a nap.',
    coverEmoji: '🐱',
    category: 'ما قبل النوم',
    contentAr: [
      'تثاءبت القطة ميمي بصوت ناعم: مياو... أريد أن أنام قليلاً.',
      'جربت الكرسي الخشبي لكنه كان قاسياً قليلاً على ظهرها.',
      'جربت السلة الصغيرة لكنها كانت ضيقة على ذيلها الناعم.',
      'وأخيراً وجدت بطانية صوفية دافئة بجانب النافذة المشمسة.',
      'تمددت ميمي وبدأت تخرخر بسعادة ونامت نومها العميق.'
    ],
    contentEn: [
      'Mimi the kitten yawned softly: Meow... time for a little nap.',
      'She tried the wooden chair, but it was a bit too hard.',
      'She tried the tiny basket, but it was too snug for her tail.',
      'At last she found a soft wool blanket by the sunny window.',
      'Mimi curled up, purred happily, and fell fast asleep.'
    ],
  },
  {
    id: 'book-4-6-butterfly-dance',
    titleAr: 'رقصة الفراشة الملونة',
    titleEn: 'The Colorful Butterfly Dance',
    author: 'مكتبة بوبي',
    descriptionAr: 'كيف تحولت اليرقة الصغيرة إلى فراشة جميلة تطير في الحديقة؟',
    descriptionEn: 'How did a tiny caterpillar become a pretty butterfly?',
    coverEmoji: '🦋',
    category: 'ألوان وطبيعة',
    contentAr: [
      'كانت هناك يرقة صغيرة خضراء تأكل أوراق الشجر وتضحك.',
      'صنعت لنفسها بيتاً صغيراً دافئاً ونامت بداخله بهدوء.',
      'وبعد أيام، فتحت البيت وخرجت بجناحين ملونين رائعين!',
      'طارت الفراشة الجديدة بين الزهور الحمراء والصفراء.',
      'كل بداية صغيرة يمكن أن تصبح شيئاً جميلاً جداً!'
    ],
    contentEn: [
      'There was a tiny green caterpillar who munched leaves and smiled.',
      'She built a cozy little cocoon and slept quietly inside.',
      'After some days, it opened and out came bright colorful wings!',
      'The new butterfly danced between red and yellow flowers.',
      'Every small beginning can grow into something wonderful!'
    ],
  },
  {
    id: 'book-4-6-tidy-room',
    titleAr: 'غرفتي المرتبة الجميلة',
    titleEn: 'My Neat and Tidy Room',
    author: 'أكاديمية بوبي',
    descriptionAr: 'لنجعل ترتيب الألعاب لعبة ممتعة وسريعة كل يوم!',
    descriptionEn: 'Let us turn tidying up toys into a fun daily game!',
    coverEmoji: '🧹',
    category: 'عادات يومية',
    contentAr: [
      'بعد أن انتهينا من اللعب، امتلأت الأرض بالمكعبات والسيارات.',
      'قلنا: هيا نلعب لعبة الترتيب السريع مع أغنية مرحة!',
      'المكعبات تعود إلى الصندوق الأزرق، والكتب إلى الرف الجميل.',
      'الوسادة فوق السرير، والألوان داخل العلبة المرتبة.',
      'الآن أصبحت الغرفة نظيفة وواسعة ومستعدة لمغامرة جديدة!'
    ],
    contentEn: [
      'After playtime, the floor was full of blocks and toy cars.',
      'We said: Let us play the fast tidy-up game with a happy song!',
      'Blocks go back in the blue bin, and books onto the neat shelf.',
      'Pillows on the bed, and crayons safely inside their box.',
      'Now the room is clean, cozy, and ready for the next adventure!'
    ],
  },
  {
    id: 'book-4-6-happy-feelings',
    titleAr: 'مشاعري الجميلة',
    titleEn: 'My Happy Feelings',
    author: 'أكاديمية بوبي',
    descriptionAr: 'نتعرف على الفرح والحزن والغضب وكيف نعبر عنها بلطف.',
    descriptionEn: 'Learn about feeling happy, sad, or mad and sharing feelings kindly.',
    coverEmoji: '😊',
    category: 'مشاعر وأخلاق',
    contentAr: [
      'عندما أفرح، أبتسم ابتسامة واسعة وأحب أن أضحك مع أصدقائي.',
      'عندما أحزن، يمكنني أن أخبر أمي أو أبي لأحصل على حضن دافئ.',
      'عندما أغضب، أعد إلى ثلاثة وأتنفس بعمق حتى أهدأ.',
      'وعندما أتعجب، تلمع عيناي وأسأل: يا ترى كيف حدث هذا؟',
      'كل مشاعرنا مهمة، والكلام اللطيف يساعدنا دائماً!'
    ],
    contentEn: [
      'When I feel happy, I smile wide and laugh with my friends.',
      'When I feel sad, I can tell Mom or Dad and get a warm hug.',
      'When I feel mad, I count to three and breathe slowly to calm down.',
      'When I feel surprised, my eyes sparkle and I ask: How did that happen?',
      'All our feelings matter, and kind words always help!'
    ],
  },
  {
    id: 'book-4-6-little-fish',
    titleAr: 'السمكة الذهبية في البحر',
    titleEn: 'The Little Goldfish',
    author: 'مكتبة بوبي',
    descriptionAr: 'سباحة ممتعة مع سمكة صغيرة تكتشف أصدقاء البحر.',
    descriptionEn: 'A fun swim with a tiny fish meeting ocean friends.',
    coverEmoji: '🐠',
    category: 'حيوانات',
    contentAr: [
      'تسبح السمكة الذهبية بين الأمواج الهادئة وهي تلمع كالشمس.',
      'سلمت على نجم البحر الوردي الذي يستريح فوق الصخور.',
      'وضحكت مع الأخطبوط المرح الذي لوّح لها بأذرعه الثمانية.',
      'لعبت لعبة الاختباء بين الأعشاب البحرية الخضراء.',
      'ثم عادت إلى عائلتها وهي تقول: البحر عالم جميل جداً!'
    ],
    contentEn: [
      'The goldfish swims through calm waves, shining like the sun.',
      'She waved to the pink starfish resting on the smooth rocks.',
      'She giggled with the silly octopus waving all eight arms.',
      'She played hide-and-seek inside the swaying green seaweed.',
      'Then she swam home saying: The sea is such a lovely world!'
    ],
  },
  {
    id: 'book-4-6-vegetables-party',
    titleAr: 'حفلة الخضروات المفيدة',
    titleEn: 'The Veggie Party',
    author: 'أكاديمية بوبي',
    descriptionAr: 'الخضروات الطازجة تحكي لنا كيف تجعل أجسامنا قوية.',
    descriptionEn: 'Fresh veggies tell us how they make our bodies strong.',
    coverEmoji: '🥕',
    category: 'طعام صحي',
    contentAr: [
      'قال الجزر البرتقالي: أنا أساعد عينيك على الرؤية بوضوح!',
      'قال الخيار الأخضر: أنا منعش ولذيذ وأمنحك ماءً نقياً.',
      'قالت الطماطم الحمراء: أنا أزين السلطة وأحب أن أضحك معكم.',
      'قال البروكلي الصغير: أنا أشبه الشجرة الصغيرة وأقوي عظامك!',
      'الطبق الملون بالخضروات يجعلنا أبطالاً أقوياء كل يوم!'
    ],
    contentEn: [
      'The orange carrot said: I help your eyes see bright and clear!',
      'The green cucumber said: I am crisp and cool with fresh water.',
      'The red tomato said: I brighten every salad with a smile.',
      'The little broccoli said: I look like a tiny tree for strong bones!',
      'A colorful plate of veggies turns us into strong heroes!'
    ],
  },
  {
    id: 'book-4-6-baby-bird',
    titleAr: 'أول طيران للعصفور الصغير',
    titleEn: 'Little Bird’s First Flight',
    author: 'بوبي البومة',
    descriptionAr: 'عصفور صغير يتعلم كيف يفتح جناحيه ويثق بنفسه.',
    descriptionEn: 'A tiny bird learns to spread its wings and believe in itself.',
    coverEmoji: '🐦',
    category: 'حيوانات',
    contentAr: [
      'جلس العصفور الصغير على طرف العش ونظر إلى السماء الواسعة.',
      'قالت له أمه: افتح جناحيك وحركهما بلطف، أنا بجانبك!',
      'رفرف العصفور قليلاً وارتفع في الهواء النقي بسعادة.',
      'أحس بالنسيم اللطيف يحمله فوق الأشجار الخضراء.',
      'غرد بفرح: لقد طرت! المحاولة الأولى كانت رائعة!'
    ],
    contentEn: [
      'The little bird sat on the nest edge and looked at the wide sky.',
      'Mom said: Open your wings and flap gently—I am right beside you!',
      'He flapped his wings and floated up into the fresh air.',
      'He felt the gentle breeze carrying him over the green trees.',
      'He chirped with joy: I flew! Trying was so wonderful!'
    ],
  },
  {
    id: 'book-4-6-five-senses',
    titleAr: 'حواسي الخمس العجيبة',
    titleEn: 'My Five Amazing Senses',
    author: 'أكاديمية بوبي',
    descriptionAr: 'اكتشف كيف نرى ونسمع ونشم ونتذوق ونلمس العالم.',
    descriptionEn: 'Discover how we see, hear, smell, taste, and touch the world.',
    coverEmoji: '👂',
    category: 'عادات يومية',
    contentAr: [
      'بعيني أرى الألوان الزاهية والوجوه المبتسمة والكتب الجميلة.',
      'بأذني أسمع صوت العصافير وضحك أصدقائي وكلمات أمي.',
      'بأنفي أشم رائحة الزهور الزكية ورائحة الخبز الطازج.',
      'بلساني أتذوق طعم الفواكه الحلوة والعسل اللذيذ.',
      'بيدي ألمس الألعاب الناعمة وأمسك يد أبي بأمان!'
    ],
    contentEn: [
      'With my eyes I see bright colors, smiling faces, and pretty books.',
      'With my ears I hear singing birds, friends laughing, and Mom’s voice.',
      'With my nose I smell sweet flowers and freshly baked bread.',
      'With my tongue I taste juicy fruit and golden honey.',
      'With my hands I touch soft toys and hold Dad’s hand safely!'
    ],
  },
  {
    id: 'book-4-6-sunny-picnic',
    titleAr: 'نزهة في الحديقة',
    titleEn: 'A Sunny Park Picnic',
    author: 'مكتبة بوبي',
    descriptionAr: 'يوم ممتع مع العائلة والأصدقاء تحت ظلال الشجر.',
    descriptionEn: 'A fun day with family and friends under the shady trees.',
    coverEmoji: '🧺',
    category: 'عائلة وأصدقاء',
    contentAr: [
      'فرشنا البساط المخطط فوق العشب الأخضر تحت شجرة كبيرة.',
      'وضعنا الشطائر اللذيذة والتفاح والعصير الطازج في السلة.',
      'لعبنا بالكرة معاً وجرينا خلف الطائرة الورقية الملونة.',
      'شاهدنا السنجاب الصغير يقفز فوق الغصن بسعادة.',
      'عدنا إلى البيت وفي قلوبنا ذكريات جميلة وضحكات دافئة!'
    ],
    contentEn: [
      'We spread our striped blanket on the green grass under a big tree.',
      'We packed yummy sandwiches, apples, and fresh juice in the basket.',
      'We played ball and chased a colorful kite in the breeze.',
      'We spotted a cute squirrel leaping along a branch.',
      'We went home full of warm laughs and sunny memories!'
    ],
  },
  {
    id: 'book-4-6-water-drop',
    titleAr: 'قطرة الماء السعيدة',
    titleEn: 'The Happy Water Drop',
    author: 'بوبي البومة',
    descriptionAr: 'هيا نحافظ على الماء العذب ولا نسرف فيه أبداً.',
    descriptionEn: 'Let us save clean water and never waste a single drop.',
    coverEmoji: '💧',
    category: 'ألوان وطبيعة',
    contentAr: [
      'قطرة الماء الصغيرة تساعد الزهور والحيوانات وكل الناس.',
      'عندما نغسل أيدينا، نغلق الصنبور أثناء فركها بالصابون.',
      'نشرب الماء النقي لنشعر بالنشاط والانتعاش طوال اليوم.',
      'كل قطرة نوفرها تساعد كوكب الأرض على البقاء أخضر وجميلاً.',
      'شكراً لك لأنك صديق رائع للماء وللطبيعة!'
    ],
    contentEn: [
      'A tiny drop of water helps flowers, animals, and all of us.',
      'While washing hands with soap, we turn off the tap gently.',
      'We drink clean water to stay fresh and energetic all day.',
      'Every drop we save helps keep Earth green and blooming.',
      'Thank you for being a great friend to water and nature!'
    ],
  },
  {
    id: 'book-4-6-cloud-friends',
    titleAr: 'الغيوم البيضاء في السماء',
    titleEn: 'Fluffy Clouds in the Sky',
    author: 'مكتبة بوبي',
    descriptionAr: 'نتأمل السماء ونرى أشكالاً مضحكة في الغيوم البيضاء.',
    descriptionEn: 'Look up at the sky and find silly shapes in fluffy clouds.',
    coverEmoji: '☁️',
    category: 'ما قبل النوم',
    contentAr: [
      'استلقينا على العشب ونظرنا إلى الغيوم البيضاء القطنية.',
      'تلك الغيمة تشبه أرنباً أبيض كبيراً له أذنان طويلتان!',
      'وتلك الغيمة تشبه قارباً يبحر بهدوء في بحر أزرق.',
      'الغيوم تحمل المطر اللطيف للأزهار العطشانة في كل مكان.',
      'السماء لوحة فنية رائعة تتغير أشكالها كل يوم!'
    ],
    contentEn: [
      'We lay on the grass and looked up at the fluffy white clouds.',
      'That cloud looks like a giant white bunny with long ears!',
      'And that one looks like a tiny boat sailing in a blue sea.',
      'Clouds carry gentle rain to thirsty flowers everywhere.',
      'The sky is a lovely painting that changes every single day!'
    ],
  },
  {
    id: 'book-4-6-little-snail',
    titleAr: 'الحلزون الصغير الصبور',
    titleEn: 'The Patient Little Snail',
    author: 'بوبي البومة',
    descriptionAr: 'الحلزون يمشي ببطء لكنه يصل دائماً إلى هدفه.',
    descriptionEn: 'The snail moves slowly, yet always reaches its goal.',
    coverEmoji: '🐌',
    category: 'حيوانات',
    contentAr: [
      'يحمل الحلزون بيته الصغير الجميل فوق ظهره أينما ذهب.',
      'يمشي ببطء شديد على أوراق الشجر الندية بعد المطر.',
      'قال له النمل: أنت بطيء! فابتسم الحلزون وقال: سأصل!',
      'واصل الحلزون طريقه خطوة بخطوة حتى وصل إلى التوتة الحلوة.',
      'الصبر والهدوء يساعداننا على الوصول إلى أجمل الأشياء!'
    ],
    contentEn: [
      'The snail carries its pretty little shell home everywhere it goes.',
      'It glides slowly across dewy leaves after the morning rain.',
      'An ant said: You are slow! The snail smiled: I will get there!',
      'Step by step, the snail kept going until it reached the sweet berry.',
      'Patience and calm help us reach the nicest things!'
    ],
  },
  {
    id: 'book-4-6-sharing-toys',
    titleAr: 'مشاركة الألعاب متعة',
    titleEn: 'Sharing Toys Is Fun',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف يصبح اللعب أجمل عندما نتشارك مع أصدقائنا؟',
    descriptionEn: 'How does playtime become twice as fun when we share?',
    coverEmoji: '🎁',
    category: 'مشاعر وأخلاق',
    contentAr: [
      'كان لدى ليلى قطار جميل ومكعبات كثيرة ملونة.',
      'جاءت صديقتها نور، فقالت ليلى: تعالي نلعب معاً!',
      'بنت ليلى الجسر، ووضعت نور القطار الصغير فوقه.',
      'ضحكت الصديقتان لأن اللعبة أصبحت أكبر وأجمل معاً.',
      'المشاركة تجعل الفرح مضاعفاً والصداقة أقوى!'
    ],
    contentEn: [
      'Laila had a lovely train and lots of colorful building blocks.',
      'Her friend Noor visited, and Laila said: Let us play together!',
      'Laila built the bridge, and Noor rolled the little train over it.',
      'Both friends giggled because the game was twice as fun together.',
      'Sharing multiplies our joy and makes friendships stronger!'
    ],
  },
  {
    id: 'book-4-6-farm-morning',
    titleAr: 'صباح جميل في المزرعة',
    titleEn: 'A Bright Farm Morning',
    author: 'مكتبة بوبي',
    descriptionAr: 'نتعرف على الديك والحصان والخروف في المزرعة السعيدة.',
    descriptionEn: 'Say hello to the rooster, horse, and sheep on the happy farm.',
    coverEmoji: '🚜',
    category: 'حيوانات',
    contentAr: [
      'صاح الديك في الصباح: كوكو كوكو! استيقظت المزرعة كلها.',
      'ركض الحصان البني في الحقل الأخضر بصوت: صهيل مرح!',
      'قفزت الخروفة البيضاء بصوفها الناعم وهي تقول: ماع، ماع!',
      'جمع المزارع البيض الطازج والحليب والفواكه من الحديقة.',
      'ما أجمل الحياة الهادئة والعمل الجميل في المزرعة!'
    ],
    contentEn: [
      'The rooster crowed: Cock-a-doodle-doo! The farm woke up!',
      'The brown horse trotted through the green meadow happily.',
      'The fluffy white sheep bounced around saying: Baa, baa!',
      'The farmer gathered fresh eggs, milk, and ripe garden fruit.',
      'How peaceful and cheerful life is on the sunny farm!'
    ],
  },
  {
    id: 'book-4-6-arabic-letters-fun',
    titleAr: 'رحلة مع الحروف الأولى',
    titleEn: 'Fun with First Letters',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم كلمات جميلة تبدأ بالحروف: أ، ب، ت، ث، ج.',
    descriptionEn: 'Learn sweet words starting with the first five Arabic letters.',
    coverEmoji: '🔤',
    category: 'أرقام وحروف',
    contentAr: [
      'ألف: أرنب أبيض لطيف يقفز في الحديقة.',
      'باء: بطة صفراء جميلة تسبح في البحيرة.',
      'تاء: تفاحة حمراء لذيذة ومفيدة جداً.',
      'ثاء: ثعلب ذكي يجري بين أشجار الغابة.',
      'جيم: جمل صبور يمشي في الصحراء الواسعة!'
    ],
    contentEn: [
      'Alif (أ): Arnab — a cute white bunny hopping in the garden.',
      'Baa (ب): Batta — a pretty yellow duck swimming in the pond.',
      'Taa (ت): Tuffaha — a yummy, healthy red apple.',
      'Thaa (ث): Tha‘lab — a clever fox running through the woods.',
      'Jeem (ج): Jamal — a patient camel walking in the desert!'
    ],
  },
  {
    id: 'book-4-6-music-instruments',
    titleAr: 'أصوات الموسيقى المرحة',
    titleEn: 'Happy Music Sounds',
    author: 'مكتبة بوبي',
    descriptionAr: 'هيا نستمع إلى الطبل والبيانو والناي معاً.',
    descriptionEn: 'Let us listen to the drum, piano, and flute together.',
    coverEmoji: '🎵',
    category: 'ألوان وطبيعة',
    contentAr: [
      'الطبل الكبير يصدر إيقاعاً مرحاً: بوم، بوم، بوم!',
      'البيانو له أزرار بيضاء وسوداء تعزف ألحاناً ناعمة.',
      'الناي الصغير يهمس بصوت جميل يشبه تغريد العصافير.',
      'عندما نصفق مع الإيقاع، نرقص جميعاً بفرح وسرور.',
      'الموسيقى الهادئة تملأ البيت بالابتسامات والسعادة!'
    ],
    contentEn: [
      'The big drum plays a bouncy beat: Boom, boom, boom!',
      'The piano has white and black keys that play sweet tunes.',
      'The little flute whispers softly like a singing bird.',
      'When we clap to the rhythm, everyone dances with joy.',
      'Happy music fills the house with bright smiles!'
    ],
  },
  {
    id: 'book-4-6-washing-hands',
    titleAr: 'يداي نظيفتان دائماً',
    titleEn: 'Always Clean Hands',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف نغسل أيدينا بالماء والصابون لنحافظ على صحتنا؟',
    descriptionEn: 'How to wash hands with soap and water to stay healthy.',
    coverEmoji: '🧼',
    category: 'عادات يومية',
    contentAr: [
      'قبل الطعام وبعد اللعب، نتوجه لغسل أيدينا الصغيرة.',
      'نبلل اليدين بالماء ثم نضع رغوة الصابون البيضاء الجميلة.',
      'نفرك الأصابع والأكف جيداً بينما نغني أغنية قصيرة.',
      'نشطف اليدين بالماء النقي ونجففهما بالمنشفة الناعمة.',
      'الآن أيدينا نظيفة وذكية ومستعدة للطعام واللعب!'
    ],
    contentEn: [
      'Before eating and after playing, we wash our little hands.',
      'We wet them with water and make fluffy white soap bubbles.',
      'We scrub fingers and palms while humming a short song.',
      'We rinse with clean water and dry with a soft towel.',
      'Now our hands are clean, fresh, and ready to go!'
    ],
  },
  {
    id: 'book-4-6-star-wish',
    titleAr: 'النجمة الصغيرة والأمنية',
    titleEn: 'The Little Star’s Wish',
    author: 'بوبي البومة',
    descriptionAr: 'نجمة لامعة في السماء تحب أن تبتسم للأطفال النائمين.',
    descriptionEn: 'A tiny twinkling star that loves smiling at sleeping kids.',
    coverEmoji: '⭐',
    category: 'ما قبل النوم',
    contentAr: [
      'في أعلى السماء، كانت هناك نجمة صغيرة تلمع بلطف.',
      'أرادت النجمة أن تضيء طريق العصافير والأحلام الجميلة.',
      'غنّت مع القمر لحناً هادئاً ينشر السكينة في الليل.',
      'كل طفل ينظر إلى السماء يراها تغمز له بابتسامة.',
      'تمنى أمنية جميلة قبل أن تغمض عينيك، تصبح على خير!'
    ],
    contentEn: [
      'High up in the sky, a tiny star twinkled gently.',
      'She wanted to light the way for birds and sweet dreams.',
      'She hummed a soft lullaby with the moon across the night.',
      'Every child looking up saw her wink with a smile.',
      'Make a sweet wish before closing your eyes—goodnight!'
    ],
  },
  {
    id: 'book-4-6-little-turtle',
    titleAr: 'السلحفاة اللطيفة والشاطئ',
    titleEn: 'The Little Turtle and the Beach',
    author: 'مكتبة بوبي',
    descriptionAr: 'سلحفاة صغيرة تمشي على الرمال الذهبية نحو البحر.',
    descriptionEn: 'A tiny turtle crawls over golden sand toward the sea.',
    coverEmoji: '🐢',
    category: 'حيوانات',
    contentAr: [
      'على الشاطئ الدافئ، خرجت سلحفاة صغيرة من بين الرمال.',
      'رأت الأمواج الزرقاء اللامعة تلمع تحت ضوء الشمس.',
      'مشت بخطوات صغيرة وثابتة نحو الماء البارد اللطيف.',
      'قابلتها سمكة صغيرة وقالت: أهلاً بك في بيتنا الجميل!',
      'سبحت السلحفاة بسعادة وشعرت بالفخر لأنها شجاعة!'
    ],
    contentEn: [
      'On the warm beach, a tiny turtle crawled across the soft sand.',
      'She spotted the sparkling blue waves shining in the sun.',
      'Step by step, she walked bravely toward the cool water.',
      'A little fish greeted her: Welcome to our lovely ocean home!',
      'The turtle swam happily, feeling proud to be so brave!'
    ],
  },
  {
    id: 'book-4-6-hat-party',
    titleAr: 'حفلة القبعات الملونة',
    titleEn: 'The Colorful Hat Party',
    author: 'مكتبة بوبي',
    descriptionAr: 'الحيوانات تختار قبعات مضحكة لحفلة الربيع في الغابة.',
    descriptionEn: 'Forest friends pick silly hats for the spring party.',
    coverEmoji: '🎩',
    category: 'عائلة وأصدقاء',
    contentAr: [
      'اختار الدب قبعة حمراء صغيرة فوق رأسه الكبير فضحك الجميع.',
      'واختارت الزرافة قبعة مزينة بالزهور الصفراء الجميلة.',
      'وارتدى الأرنب قبعة طويلة فيها فتحتان لأذنيه الناعمتين.',
      'رقص جميع الأصدقاء وأكلوا الفواكه الطازجة بفرح.',
      'أجمل حفلة هي التي يجتمع فيها الأصدقاء بالابتسامة!'
    ],
    contentEn: [
      'The bear picked a tiny red hat for his big head and everyone laughed.',
      'The giraffe chose a sunny hat decorated with yellow flowers.',
      'The bunny wore a tall hat with two holes for his soft ears.',
      'All the friends danced and shared fresh fruit with joy.',
      'The very best party is one filled with friends and smiles!'
    ],
  },
  {
    id: 'book-4-6-seed-to-tree',
    titleAr: 'من بذرة صغيرة إلى شجرة',
    titleEn: 'From Tiny Seed to Tree',
    author: 'أكاديمية بوبي',
    descriptionAr: 'رحلة بذرة صغيرة نمت بالماء والشمس والحب.',
    descriptionEn: 'The journey of a tiny seed that grew with water and sun.',
    coverEmoji: '🌱',
    category: 'ألوان وطبيعة',
    contentAr: [
      'وضعنا بذرة صغيرة في التربة السمراء وغطيناها بلطف.',
      'سقيناها بالماء العذب وتركنا الشمس الدافئة تزورها.',
      'بعد أيام، ظهرت ورقة خضراء صغيرة تبتسم للضوء.',
      'كبرت النبتة وأصبحت شجرة جميلة تظلل الحديقة.',
      'عندما نهتم بالأشياء الصغيرة، تنمو وتصبح رائعة!'
    ],
    contentEn: [
      'We tucked a tiny seed into the brown soil and covered it gently.',
      'We gave it fresh water and let the warm sun visit every day.',
      'Soon a tiny green leaf popped out, smiling at the light.',
      'The sprout grew into a tall tree shading the whole garden.',
      'When we care for small things, they grow into wonders!'
    ],
  },
  {
    id: 'book-4-6-kind-words-garden',
    titleAr: 'أزهار الكلام الطيب',
    titleEn: 'Flowers of Kind Words',
    author: 'بوبي البومة',
    descriptionAr: 'كل كلمة حلوة نسمعها تزرع ابتسامة في القلب.',
    descriptionEn: 'Every kind word we speak plants a smile in someone’s heart.',
    coverEmoji: '🌸',
    category: 'مشاعر وأخلاق',
    contentAr: [
      'تخيل أن كل كلمة طيبة هي زهرة جميلة نقدمها لصديقنا.',
      'عندما نقول: أنت رائع! تلمع عيناه بالفرح والسعادة.',
      'وعندما نقول: صباح الخير! يبدأ اليوم بنور وبهجة.',
      'الكلام القاسي لا يحبه أحد، لكن اللطف يجمع القلوب.',
      'هيا نزرع اليوم حديقة كاملة من الكلمات اللطيفة!'
    ],
    contentEn: [
      'Imagine every kind word is a pretty flower for a friend.',
      'When we say: You are awesome! their eyes shine with joy.',
      'When we say: Good morning! the day begins with bright cheer.',
      'Nobody likes mean words, but kindness brings hearts together.',
      'Let us plant a whole garden of kind words today!'
    ],
  },
  {
    id: 'book-4-6-opposite-day',
    titleAr: 'لعبة الكلمات المتضادة',
    titleEn: 'The Opposites Game',
    author: 'أكاديمية بوبي',
    descriptionAr: 'تعلم: كبير وصغير، سريع وبطيء، ليل ونهار بمرح!',
    descriptionEn: 'Learn big and small, fast and slow, day and night!',
    coverEmoji: '🔄',
    category: 'أرقام وحروف',
    contentAr: [
      'الفيل كبير جداً، أما النملة الصغيرة فهي صغيرة جداً.',
      'الأرنب يجري سريعاً، أما السلحفاة فتمشي ببطء وهدوء.',
      'النهار مشرق بالشمس، أما الليل فهادئ بالقمر والنجوم.',
      'الثلج بارد منعش، أما الحساء اللذيذ فهو دافئ.',
      'ما أمتع تعلم الكلمات الجديدة كل يوم!'
    ],
    contentEn: [
      'An elephant is very big, while an ant is very small.',
      'A bunny runs fast, while a turtle walks slow and steady.',
      'Day is bright with sun, while night is calm with moon and stars.',
      'Ice is cool and chilly, while yummy soup is warm.',
      'How fun it is to learn new words every single day!'
    ],
  },
  {
    id: 'book-4-6-penguin-slide',
    titleAr: 'البطريق المرح على الجليد',
    titleEn: 'The Playful Penguin Slide',
    author: 'مكتبة بوبي',
    descriptionAr: 'بطريق صغير يحب التزحلق مع أصدقائه فوق الثلج الأبيض.',
    descriptionEn: 'A playful penguin loves sliding on the white snow.',
    coverEmoji: '🐧',
    category: 'حيوانات',
    contentAr: [
      'يعيش البطريق بوبو في مكان بارد تغطيه الثلوج البيضاء.',
      'يمشي بوبو بطريقة مضحكة، يميناً ويساراً مثل الراقص.',
      'يستلقي على بطنه ويتزحلق بسرعة فوق الجليد اللامع!',
      'قفز في الماء البارد ليلعب مع أصدقائه الأسماك.',
      'ثم عاد ليدفأ بجانب عائلته ويضحك على يومه الجميل.'
    ],
    contentEn: [
      'Pobo the penguin lives in a chilly land covered in white snow.',
      'He waddles in a funny way, left and right like a dancer.',
      'He slides on his tummy right down the shiny snowy hill!',
      'He splashed into the cool water to play with fish friends.',
      'Then he huddled warm with his family after a super fun day.'
    ],
  },
  {
    id: 'book-4-6-drinking-milk',
    titleAr: 'كوب الحليب الدافئ',
    titleEn: 'The Warm Cup of Milk',
    author: 'أكاديمية بوبي',
    descriptionAr: 'لماذا يساعدنا الحليب على النمو وبناء عظام قوية؟',
    descriptionEn: 'Why does milk help us grow strong bones and smile?',
    coverEmoji: '🥛',
    category: 'طعام صحي',
    contentAr: [
      'في الصباح، أعدّت أمي كوباً من الحليب الأبيض الطازج.',
      'الحليب يعطي عظامنا وأسناننا قوة لنلعب ونقفز عالياً.',
      'نضيف أحياناً ملعقة صغيرة من العسل أو الموز اللذيذ.',
      'بعد شرب الحليب، نشعر بالشبع والنشاط للمدرسة.',
      'أبطال بوبي يشربون الحليب والماء كل يوم ليظلوا أقوياء!'
    ],
    contentEn: [
      'In the morning, Mom poured a glass of fresh white milk.',
      'Milk gives our bones and teeth strength to jump and play high.',
      'Sometimes we add a spoon of honey or yummy sliced banana.',
      'After drinking milk, we feel full and ready for school.',
      'Bobby heroes drink milk and water daily to stay strong!'
    ],
  },
  {
    id: 'book-4-6-rainbow-bridge',
    titleAr: 'جسر قوس قزح العجيب',
    titleEn: 'The Magic Rainbow Bridge',
    author: 'بوبي البومة',
    descriptionAr: 'أين ينتهي قوس قزح؟ رحلة خيالية لطيفة فوق الألوان.',
    descriptionEn: 'Where does a rainbow end? A gentle dreamy journey over colors.',
    coverEmoji: '🌈',
    category: 'ألوان وطبيعة',
    contentAr: [
      'بعد المطر الخفيف، ظهر قوس قزح يلمع في السماء الصافية.',
      'تخيلنا أننا نمشي فوق اللون الأحمر ثم البرتقالي ثم الأصفر.',
      'ضحكنا مع اللون الأخضر ولوّحنا للعصافير عند اللون الأزرق.',
      'واسترحنا قليلاً عند اللون البنفسجي الناعم والجميل.',
      'تذكرنا أن الألوان تملأ عالمنا بالجمال والفرح!'
    ],
    contentEn: [
      'After a light rain, a rainbow glowed across the clear sky.',
      'We imagined walking over red, then orange, then bright yellow.',
      'We giggled on green and waved to birds from the blue stripe.',
      'We rested softly on the pretty violet arch at the edge.',
      'We remembered that colors fill our world with wonder!'
    ],
  },
  {
    id: 'book-4-6-giraffe-neck',
    titleAr: 'الزرافة الطويلة الطيبة',
    titleEn: 'The Tall Kind Giraffe',
    author: 'مكتبة بوبي',
    descriptionAr: 'زرافة ذات عنق طويل تحب مساعدة أصدقائها الصغار.',
    descriptionEn: 'A tall giraffe uses her long neck to help small friends.',
    coverEmoji: '🦒',
    category: 'حيوانات',
    contentAr: [
      'للزرافة زيزي عنق طويل جداً يصل إلى قمم الأشجار العالية.',
      'رأت طائراً صغيراً سقطت ريشته في مكان مرتفع.',
      'رفعت زيزي رأسها بلطف وأعادتها إليه بابتسامة.',
      'كما قطفت أوراقاً خضراء طرية وشاركتها مع أصدقائها.',
      'كل واحد منا لديه موهبة جميلة تساعد الآخرين!'
    ],
    contentEn: [
      'Zizi the giraffe has a super long neck that reaches tall treetops.',
      'She saw a little bird whose nest toy got stuck up high.',
      'Zizi reached up gently and handed it back with a smile.',
      'She also shared fresh green leaves with her forest friends.',
      'Everyone has a special gift that can help others!'
    ],
  },
  {
    id: 'book-4-6-greeting-sun',
    titleAr: 'صباح الخير يا شمس!',
    titleEn: 'Good Morning, Sunshine!',
    author: 'أكاديمية بوبي',
    descriptionAr: 'روتين صباحي سعيد يبدأ بابتسامة ونشاط.',
    descriptionEn: 'A cheerful morning routine full of smiles and energy.',
    coverEmoji: '☀️',
    category: 'عادات يومية',
    contentAr: [
      'أشرقت الشمس الدافئة ودقت نافذة الغرفة: صباح الخير!',
      'تمددنا بنشاط، ورتبنا السرير، وابتسمنا ليوم جديد.',
      'غسلنا وجوهنا ونظفنا أسناننا بالفرشاة والمعجون.',
      'تناولنا فطوراً صحياً مع عائلتنا الحبيبة.',
      'نحن مستعدون الآن لنتعلم أشياء رائعة ونلعب بسعادة!'
    ],
    contentEn: [
      'The warm sun peeked in the window: Good morning, friend!',
      'We stretched, made our bed, and smiled at the brand new day.',
      'We washed our face and brushed our teeth sparkling clean.',
      'We ate a healthy breakfast together with our loving family.',
      'Now we are ready to learn cool things and play happily!'
    ],
  },
  {
    id: 'book-4-6-sleepy-owl',
    titleAr: 'بوبي والليل الهادئ',
    titleEn: 'Bobby and the Quiet Night',
    author: 'بوبي البومة',
    descriptionAr: 'البومة بوبي تحرس أحلام الأطفال السعيدة في المساء.',
    descriptionEn: 'Bobby the owl watches over sweet dreams at night.',
    coverEmoji: '🦉',
    category: 'ما قبل النوم',
    contentAr: [
      'عندما يحل الليل، تفتح البومة بوبي عينيها اللامعتين.',
      'تطير بهدوء فوق البيوت وتطمئن أن الجميع بخير.',
      'تقرأ قصة لطيفة للنجوم الصغيرة حتى لا تخاف الظلام.',
      'تقول بوبي: الظلام صديق هادئ يمنحنا وقتاً للراحة.',
      'أغمض عينيك يا بطل، وغداً نلتقي في مغامرة جديدة!'
    ],
    contentEn: [
      'When night arrives, Bobby the owl opens her bright eyes.',
      'She glides quietly over rooftops making sure everyone is cozy.',
      'She reads a soft story to tiny stars so they feel safe.',
      'Bobby says: Night is a calm friend that gives us rest.',
      'Close your eyes, little hero—see you tomorrow for more fun!'
    ],
  },
  {
    id: 'book-4-6-sandcastle-day',
    titleAr: 'قلعة الرمل على الشاطئ',
    titleEn: 'The Beach Sandcastle',
    author: 'مكتبة بوبي',
    descriptionAr: 'أطفال يبنون قلعة رملية كبيرة بالأصداف والمرح.',
    descriptionEn: 'Kids build a big sandcastle decorated with pretty shells.',
    coverEmoji: '🏰',
    category: 'عائلة وأصدقاء',
    contentAr: [
      'أخذنا الدلو الصغير والمجرفة إلى الشاطئ الذهبي.',
      'خلطنا الرمل بقليل من ماء البحر لنبني أبراجاً عالية.',
      'جمعنا الأصداف الصغيرة وزينا بها باب القلعة الجميلة.',
      'جاءت موجة صغيرة لطيفة ولامست أطراف القلعة بضحك.',
      'بننيا واحدة أكبر معاً، فاللعب الجماعي ممتع دائماً!'
    ],
    contentEn: [
      'We brought our little bucket and shovel to the golden beach.',
      'We mixed sand with a splash of sea water to build tall towers.',
      'We collected tiny seashells to decorate the castle gate.',
      'A gentle wave tickled the edge of our castle playfully.',
      'We built an even bigger one together—teamwork is always fun!'
    ],
  },
  {
    id: 'book-4-6-red-ladybug',
    titleAr: 'الدعسوقة الحمراء المنقطة',
    titleEn: 'The Little Red Ladybug',
    author: 'مكتبة بوبي',
    descriptionAr: 'دعسوقة صغيرة تبحث عن صديقة لتعدّ نقاطها السوداء.',
    descriptionEn: 'A tiny red ladybug counts her spots with a new friend.',
    coverEmoji: '🐞',
    category: 'حيوانات',
    contentAr: [
      'وقفت الدعسوقة الحمراء فوق ورقة خضراء تلمع بالندى.',
      'قالت النملة: ما أجمل النقاط السوداء على جناحيك!',
      'عدّتا معاً: واحد، اثنان، ثلاثة، أربعة، خمس نقاط جميلة!',
      'طارت الدعسوقة بلطف فوق الزهور الملونة في الحديقة.',
      'كل كائن صغير في الطبيعة له جمال خاص ومدهش!'
    ],
    contentEn: [
      'The red ladybug rested on a green leaf sparkling with dew.',
      'An ant said: What lovely black spots you have on your wings!',
      'They counted together: one, two, three, four, five neat spots!',
      'The ladybug fluttered softly over the garden’s bright flowers.',
      'Every tiny creature in nature has its own special beauty!'
    ],
  },
  {
    id: 'book-4-6-thank-you-earth',
    titleAr: 'شكراً لك يا كوكب الأرض',
    titleEn: 'Thank You, Planet Earth',
    author: 'أكاديمية بوبي',
    descriptionAr: 'كيف نعتني بالأشجار والحدائق ونرمي المهملات في السلة؟',
    descriptionEn: 'How we care for trees, parks, and keep our Earth clean.',
    coverEmoji: '🌍',
    category: 'ألوان وطبيعة',
    contentAr: [
      'الأرض تعطينا الهواء النقي والأشجار والفواكه والبحار.',
      'نحن نحمي الأرض برمي الأوراق والمهملات في السلة دائماً.',
      'لا نقطف الزهور الصغيرة لأنها تجعل الحديقة تبتسم.',
      'نطفئ الأضواء عندما نخرج من الغرفة لنوفر الطاقة.',
      'أنت حارس صغير ورائع لكوكبنا الجميل!'
    ],
    contentEn: [
      'Earth gives us fresh air, tall trees, tasty fruit, and blue seas.',
      'We protect Earth by always putting trash in the bin.',
      'We leave flowers blooming so the park keeps smiling.',
      'We turn off lights when leaving a room to save energy.',
      'You are a wonderful little guardian of our planet!'
    ],
  },
  {
    id: 'book-4-6-goodnight-toys',
    titleAr: 'تصبحين على خير يا ألعابي',
    titleEn: 'Goodnight, Dear Toys',
    author: 'بوبي البومة',
    descriptionAr: 'نودع ألعابنا الصغيرة في المساء قبل النوم الهادئ.',
    descriptionEn: 'Saying a sweet goodnight to our toys before sleep.',
    coverEmoji: '🌜',
    category: 'ما قبل النوم',
    contentAr: [
      'حان وقت النوم، وجاء المساء بهدوئه اللطيف.',
      'نقول: تصبحين على خير أيتها المكعبات داخل الصندوق!',
      'تصبح على خير أيها القطار الجميل على الرف!',
      'تصبحين على خير أيتها الكتب الممتعة المليئة بالحكايات!',
      'والآن نغمض أعيننا بسعادة لنلتقي غداً بكل حب!'
    ],
    contentEn: [
      'Bedtime is here, and evening brings its gentle quiet.',
      'We say: Goodnight, colorful blocks inside your box!',
      'Goodnight, happy little train resting on the shelf!',
      'Goodnight, cozy storybooks filled with adventures!',
      'Now we close our eyes happily until morning light!'
    ],
  },
];

export const BOOKS_4_6: Book[] = RAW_BOOKS_4_6.map((b, idx) => ({
  ...b,
  ageGroup: '4-6',
  readingLevel: 'beginner',
  language: 'both',
  pagesCount: b.contentAr.length,
  createdAt: BASE_TIME - idx * 1000,
}));
