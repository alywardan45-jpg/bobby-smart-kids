# حدود الـ TTS في "اقرأ لي"

تمييز الكلمة الحالية أثناء القراءة الصوتية بيعتمد على دعم المتصفح لأحداث `onboundary` من Web Speech API. لما المتصفح يبعت الحدث، بنلفّ كل كلمة في `span` وبنلوّن الكلمة اللي بيتكلمها المحرك دلوقتي. لو المحرك ما بعتش أحداث `onboundary` (بيحصل في بعض الأجهزة/الأصوات)، بنقع تلقائياً على تظليل الجملة/النص كله بدل الكلمة بعد 900ms من بداية الكلام، عشان المستخدم يفضل شايف إيه اللي بيتقرأ. الأصوات نفسها بتتحمّل بشكل غير متزامن (`voiceschanged`)، ولو الصوت المحفوظ مش موجود على الجهاز بنتجاهله ونستخدم الافتراضي حسب اللغة بدون رسالة خطأ.

**تجهيز جهاز العرض:** لازم يكون على الجهاز صوت عربي (TTS) متثبت مسبقاً:
- **Android:** Settings → System → Languages & input → Text-to-speech output → Google TTS → Install voice data → Arabic.
- **iOS:** Settings → Accessibility → Spoken Content → Voices → Arabic.
- **Windows:** Settings → Time & language → Speech → Add voices → Arabic (Egypt).
- **macOS:** System Settings → Accessibility → Spoken Content → System Voice → Manage Voices → Arabic.
- **Chrome على الديسكتوب:** بيستخدم أصوات النظام، فثبّت الصوت من نظام التشغيل الأول، وبعدها اعمل reload للصفحة عشان قائمة الأصوات تتحدّث.
