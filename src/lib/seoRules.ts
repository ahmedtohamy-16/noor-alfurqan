import { surahs } from '@/data/surahs';
import { surahImage } from './surahImages';
export const SITE_ORIGIN = 'https://nooralfurqan.app';
export const latinDigits = (value: string) => value.replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)));
export const arabicNumber = (value: number) => String(value).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)] ?? digit);
export function boundedNumber(value: string | undefined, max: number): number | null {
  if (!value) return null;
  const normalized = latinDigits(value);
  if (!/^\d+$/.test(normalized)) return null;
  const number = Number(normalized);
  return number >= 1 && number <= max ? number : null;
}
export function surahName(number: number) {
  return (surahs.find(s => s.number === number)?.name ?? '').replace(/^سُورَةُ\s*/, '').replace(/[\u064B-\u065F\u0670]/g, '');
}
export const SECTION_META: Record<string, [string, string]> = {
  '/': ['نور الفرقان — القرآن الكريم والأذكار ومواقيت الصلاة', 'نور الفرقان لقراءة القرآن الكريم والاستماع إلى تلاواته، وتصفح الأذكار والأحاديث ومواقيت الصلاة، مع المصحف والتفسير وأسماء الله الحسنى.'],
  '/downloads': ['التحميلات | نور الفرقان', 'إدارة تنزيلات القرآن والتلاوات والأذكار المحفوظة على جهازك للاستماع والقراءة دون إنترنت.'],
  '/favorites': ['المفضلة | نور الفرقان', 'الآيات والأذكار والأسماء التي حفظتها في المفضلة للرجوع إليها بسهولة.'],
  '/auth': ['تسجيل الدخول | نور الفرقان', 'سجل الدخول إلى نور الفرقان للوصول إلى حسابك ومزامنة تفضيلاتك وتقدمك.'],
  '/notification-settings': ['إعدادات الإشعارات | نور الفرقان', 'خصص تنبيهات الصلاة والأذكار والورد اليومي في نور الفرقان.'],
  '/quran': ['القرآن الكريم — فهرس السور | نور الفرقان', 'تصفح سور القرآن الكريم كاملة مكتوبة، واختر السورة للقراءة والاستماع والتفسير، أو انتقل إلى صفحات المصحف والأجزاء في نور الفرقان.'],
  '/mushaf': ['المصحف الشريف صفحة بصفحة | نور الفرقان', 'اقرأ المصحف الشريف صفحة بصفحة، وتصفح الآيات والأجزاء مع الانتقال المباشر إلى موضع قراءتك، والاستماع والتفسير في نور الفرقان.'],
  '/tasbih': ['السبحة الإلكترونية وعدّاد التسبيح | نور الفرقان', 'سبحة إلكترونية لعد التسبيح والتحميد والتكبير والاستغفار، مع أهداف يومية وحفظ تقدمك ومتابعة أذكارك في نور الفرقان على أجهزتك.'],
  '/azkar': ['الأذكار، أذكار الصباح والمساء | نور الفرقان', 'اقرأ أذكار الصباح والمساء والنوم والصلاة من القرآن والسنة، وتابع عدد التكرار وتقدمك اليومي بسهولة مع نور الفرقان.'],
  '/prayer-times': ['مواقيت الصلاة اليوم | نور الفرقان', 'تابع مواقيت الصلاة اليوم مع التاريخ الهجري والصلاة القادمة، واضبط المدينة وطريقة الحساب والمنطقة الزمنية في نور الفرقان.'],
  '/hadith': ['الأحاديث النبوية الشريفة | نور الفرقان', 'تصفح مكتبة الأحاديث النبوية وابحث في الكتب والموضوعات واقرأ نص الحديث وشرحه ومرجعه مع حديث اليوم في نور الفرقان.'],
  '/asma-ul-husna': ['أسماء الله الحسنى ومعانيها | نور الفرقان', 'تصفح أسماء الله الحسنى التي جمعها ابن عثيمين في القواعد المثلى من القرآن والسنة، مع معاني مختصرة ورابط المرجع ومفضلة الأسماء في نور الفرقان.'],
  '/prophet-stories': ['قصص الأنبياء | نور الفرقان', 'اقرأ قصص الأنبياء المذكورين في القرآن الكريم وتعرف على أحداث حياتهم والعبر المستفادة من دعوتهم في نور الفرقان.'],
  '/ruqyah': ['الرقية الشرعية من القرآن والسنة | نور الفرقان', 'اقرأ آيات القرآن وأدعية السنة الواردة في الرقية الشرعية واستمع إليها مع التكرار والتصفح الواضح في نور الفرقان.'],
  '/khatmah': ['ختمة القرآن الجماعية | نور الفرقان', 'شارك في ختمة القرآن الكريم وتابع الأجزاء والتقدم مع المشاركين، ونظم قراءتك وختمتك الجماعية في نور الفرقان.'],
  '/lessons': ['دروس القرآن والعلوم الشرعية | نور الفرقان', 'تصفح الدروس التعليمية في القرآن والعلوم الشرعية، وتابع المحتوى والمواد المتاحة للطلاب في نور الفرقان.'],
  '/support': ['الدعم والمساعدة | نور الفرقان', 'تواصل مع فريق نور الفرقان للمساعدة في استخدام التطبيق وحل المشكلات وإرسال ملاحظاتك واقتراحاتك.'],
  '/pro': ['نور الفرقان Pro | مزايا الاشتراك', 'تعرف على مزايا اشتراك نور الفرقان Pro للقراءة والاستماع والبحث القرآني الذكي، واختر ما يناسب احتياجاتك.'],
  '/terms': ['شروط الاستخدام | نور الفرقان', 'اقرأ شروط استخدام نور الفرقان وسياسات التعامل مع الحساب والمحتوى والخدمات المتاحة في التطبيق.'],
  '/privacy': ['سياسة الخصوصية | نور الفرقان', 'تعرف على كيفية تعامل نور الفرقان مع بيانات الحساب والإعدادات والتقدم وحقوقك المتعلقة بخصوصيتك.'],
};
export function pageHead(path: string, title?: string, description?: string, noindex = false) {
  const entry = SECTION_META[path];
  const name = title ?? entry?.[0] ?? 'نور الفرقان';
  const text = description ?? entry?.[1] ?? 'نور الفرقان — القرآن الكريم والأذكار';
  const url = SITE_ORIGIN + path;
  return { meta: [
    { title: name }, { name: 'description', content: text }, { name: 'robots', content: noindex ? 'noindex, follow' : 'index, follow' },
    { property: 'og:title', content: name }, { property: 'og:description', content: text }, { property: 'og:url', content: url },
    { property: 'og:type', content: 'website' }, { property: 'og:locale', content: 'ar_AR' },
    { name: 'twitter:card', content: 'summary_large_image' }, { name: 'twitter:title', content: name }, { name: 'twitter:description', content: text },
  ], links: [{ rel: 'canonical', href: url }, { rel: 'alternate', hrefLang: 'ar', href: url }, { rel: 'alternate', hrefLang: 'x-default', href: url }],
  scripts: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name, description: text, inLanguage: 'ar', url },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'نور الفرقان', item: SITE_ORIGIN + '/' }, ...(path === '/' ? [] : [{ '@type': 'ListItem', position: 2, name, item: url }])] },
  ] }) }] };
}
export function surahHead(number: number, requestedAyah?: string) {
  const s = surahs.find(s => s.number === number);
  const ayah = boundedNumber(requestedAyah, s?.numberOfAyahs ?? 0);
  const name = surahName(number);
  const path = `/surah/${number}` + (ayah ? `/${ayah}` : '');
  const head = pageHead(path, ayah ? `سورة ${name}، الآية ${arabicNumber(ayah)} | نور الفرقان` : `سورة ${name} كاملة مكتوبة | نور الفرقان`,
    ayah ? `اقرأ الآية ${arabicNumber(ayah)} من سورة ${name} بنصها القرآني، واستمع إلى تلاوتها وتصفح تفسيرها وترجمتها وشارك رابط موضعها مباشرة في نور الفرقان.` : `اقرأ سورة ${name} كاملة مكتوبة، وهي ${s?.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} وعدد آياتها ${arabicNumber(s?.numberOfAyahs ?? 0)}، واستمع إلى تلاوتها مع التفسير والترجمة والانتقال إلى الآيات في نور الفرقان.`);
  const image = surahImage(number);
  if (image) { head.meta.push({ property: "og:image", content: SITE_ORIGIN + image }, { name: "twitter:image", content: SITE_ORIGIN + image }); }
  return head;
}
