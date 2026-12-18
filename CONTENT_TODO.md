# معلومات مطلوبة عن المطعم — CONTENT_TODO

> **مرجع تاريخي فقط.** راجع [خطة الإطلاق الحالية](docs/launch-review.md). حجز الطاولات بالهاتف، والاستفسارات بالهاتف أو البريد الإلكتروني. أُزيلت النماذج العامة ولا يلزم إعداد SMTP. الصفحات القانونية جاهزة لمراجعة الإدارة.

هذا الملف يجمع كل معلومة على الموقع **غير مؤكدة** أو **انشالت مؤقتاً** لأنها كانت وهمية.
ما في شي هون انكتب من عندي: كل بند بيحتاج معلومة حقيقية منك.
لما تعطيني المعلومة، بحطها بمكانها وبشيل البند من هون.

> كل نص بالإنجليزي إله نسخة عربية بنفس المفتاح بـ `src/i18n/dictionaries/ar.ts`، ورح يتعدّل الاثنين سوا.

---

## أ. أشياء انشالت مؤقتاً (بحاجة معلومة لترجع)

| # | البند | وين كان / وين يرجع | النص اللي كان موجود | المعلومة المطلوبة منك |
|---|---|---|---|---|
| A1 | **قسم الشيف** | [src/app/[locale]/our-story/page.tsx:77](src/app/[locale]/our-story/page.tsx#L77) (مكانه معلّم بـ TODO) | "Chef Omar Haddad" مع سيرة ذاتية (اسم مخترع) | هل في شيف بدك تعرضه؟ الاسم الحقيقي، ونبذة قصيرة بموافقته، وصورة (اختياري) |
| A2 | **سنة الافتتاح** | تحت صورة صالة الطعام بصفحة "قصتنا" | "Opened 2024" / "افتتح عام 2024" | سنة الافتتاح الحقيقية، أو نتركها محذوفة |
| A3 | **المواقف** | [src/content/site.ts:87](src/content/site.ts#L87) + قسم بصفحة الموقع + سؤال بالأسئلة الشائعة | مواقف "بالمبنى المجاور" مختومة 3 ساعات، فاليه بـ 18$، رصيف "North Promenade" (من عنوان وهمي قديم) | هل في مواقف؟ مجانية ولا مدفوعة؟ في فاليه؟ وين أفضل مكان ينزل فيه الزبون من أوبر/ليفت؟ |
| A4 | **قاعات المناسبات الخاصة** | [src/app/[locale]/private-dining/page.tsx:57](src/app/[locale]/private-dining/page.tsx#L57) (مكانه معلّم بـ TODO) | "The Majlis Room" لـ 15–40، "The Alcove" لـ 8–14، حجز كامل لـ 41–150، شاشة عرض، "Wine pairing" | شو الأماكن الحقيقية للمناسبات؟ (أسماء، عدد الضيوف، شو بتقدّموا). **هل المطعم بيقدّم كحول وعنده ترخيص؟** |
| A5 | ✅ **حسابات السوشال ميديا** | `social` بـ [src/content/site.ts](src/content/site.ts) | انضافت الروابط الحقيقية (TikTok, Instagram, Facebook, WhatsApp, Google Maps) | **بس جرّب رابط فيسبوك** `facebook.com/share/1HBRTUiy1i/` من متصفحك: فيسبوك ما بيسمح بفحصه آلياً |
| A6 | **نوع المطبخ** (لجوجل) | [src/content/site.ts:38](src/content/site.ts#L38) و`servesCuisine` بـ [src/lib/schema.ts](src/lib/schema.ts) | "Contemporary Middle Eastern" / "شرق أوسطي معاصر" | كيف بتوصف مطبخكم بكلمتين؟ (مثلاً "American, Italian" أو "Café") أو نتركه فاضي |

---

## ب. معروض حالياً بس غير مؤكد (بحاجة تأكيد أو تصحيح)

| # | البند | الملف والسطر | النص الحالي | المطلوب |
|---|---|---|---|---|
| B1 | **إمكانية الوصول لذوي الإعاقة** ⚠️ | [src/content/faq.ts:64](src/content/faq.ts#L64) | "The dining room, restrooms, and private dining spaces are all wheelchair accessible." | **مهم قانونياً:** هل هذا صحيح فعلاً؟ إذا مش متأكد، الأفضل نشيله |
| B2 | **سياسة الإلغاء** | [src/content/faq.ts:50](src/content/faq.ts#L50) | إشعار 4 ساعات للمجموعات حتى 6، و48 ساعة لـ 7 وأكثر | شو سياستكم الحقيقية؟ |
| B3 | **قواعد اللباس** | [src/content/faq.ts:19](src/content/faq.ts#L19) | "smart casual to upscale attire" | صحيح؟ |
| B4 | **الحجز والحضور المباشر** | [src/content/faq.ts:10](src/content/faq.ts#L10) و [src/content/site.ts:126](src/content/site.ts#L126) | "Walk-ins are welcome at the bar" (يُنصح بالحجز من الخميس للأحد) | هل في بار؟ هل الحضور بدون حجز مقبول؟ |
| B5 | **قواعد الحجز** | [src/content/site.ts:143-148](src/content/site.ts#L143-L148) | 1–12 شخص، قبل 90 دقيقة على الأقل، لحد 60 يوم قدّام | هل هالأرقام مناسبة إلكم؟ |
| B6 | **نص قسم الحجز بالصفحة الرئيسية** | [src/i18n/dictionaries/en.ts:131](src/i18n/dictionaries/en.ts#L131) | "Reservations open 60 days out. Same-day availability is often open at the bar." | نفس B4 وB5 |
| B7 | **قصة المطعم** | [src/i18n/dictionaries/en.ts:186](src/i18n/dictionaries/en.ts#L186) | "It started as a rejection of the rushed tasting menu and the loud dining room…" | هل هاي قصتكم الحقيقية؟ إذا لأ، احكيلي قصة المطعم بكلماتك |
| B8 | **الاسم القانوني للشركة** | [src/content/site.ts:29](src/content/site.ts#L29) | "ALKEIF Restaurant & Lounge LLC" (بيظهر بالفوتر وسياسة الخصوصية والشروط) | الاسم المسجّل الرسمي للشركة بالضبط |
| B9 | **ملاحظة الوصول** | [src/content/site.ts:81](src/content/site.ts#L81) | "Look for the ALKEIF signage at the entrance." | وصف حقيقي للمدخل (مثلاً: "بجانب …، Suite 10") أو نشيله |
| B15 | **رقم الـ Suite تغيّر لـ 11** | [src/content/site.ts](src/content/site.ts) | الموقع صار `Suite 11` (وقائمة Google Maps كمان بتقول #11) | حدّث العنوان بكل مكان تاني كان فيه **Suite 10**: طلب ChatGPT Business Hub، و Google Business Profile، و Yelp، إلخ |
| B10 | **إحداثيات الخريطة** | [src/content/site.ts:76-77](src/content/site.ts#L76-L77) | 36.1231, -115.2242 | افتحها بخرائط جوجل وتأكد إن الدبوس على باب المطعم |
| B11 | **صور المعرض** ⏳ جزئياً | [src/content/gallery.ts](src/content/gallery.ts) و [src/content/media.ts](src/content/media.ts) | انضافت 5 صور حقيقية للداخل (صالة الطعام، البار، اللاونج، طاولة البار). باقي الخانات (أطباق، المدخل، الشيشة، التراس…) لسا مربعات زخرفية | صور للأطباق والشيشة والمدخل. وتأكيد: هل في تراس؟ إذا لأ، منشيل الخانة |
| B12 | **صور لاس فيغاس والفيديو** ⏳ جزئياً | [src/content/media.ts](src/content/media.ts) و [public/videos/](public/videos/) | خلفيات «The Experience» و«Your table awaits» وصفحة المناسبات صارت صور المطعم الحقيقية. فيديو الواجهة وصورة المشاركة لسا صور للـ Strip | هل عندك ترخيص للفيديو؟ وبتحب نستبدله بفيديو للمطعم؟ |
| B13 | **رسالة "خلال 24 ساعة"** | [src/i18n/dictionaries/en.ts:206](src/i18n/dictionaries/en.ts#L206) | "our team will follow up within 24 hours" | هل فريقكم بيقدر يرد خلال 24 ساعة؟ |
| B14 | ✅ **ما عاد مطلوب:** الموقع صار إنجليزي بس، والنسخة العربية انشالت | [src/content/menu.ts:8-10](src/content/menu.ts#L8-L10) | الترجمة العربية مأخوذة من الإنجليزي | تحتاج مراجعة من شخص عربي من الفريق |

---

## ج. مراجعة النصوص قبل النشر

تحتاج سياسة الخصوصية وشروط الاستخدام وبيان إمكانية الوصول إلى موافقة الإدارة قبل النشر.

---

المنيو والأسعار معتمدة من الإدارة. راجع [القائمة المعتمدة](docs/menu-confirmation.csv) و[مراجعة الإطلاق](docs/launch-review.md).
