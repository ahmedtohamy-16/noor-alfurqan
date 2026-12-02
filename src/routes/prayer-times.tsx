import { createFileRoute } from '@tanstack/react-router';
import PrayerTimesPage from '@/pages/PrayerTimesPage';
import { pageHead } from '@/lib/seoRules';
import { readPrayerContent } from '@/lib/prayerContent.functions';
export const Route = createFileRoute('/prayer-times')({
 loader:({location})=>{const q=new URLSearchParams(location.searchStr);return readPrayerContent({data:{city:q.get('city'),country:q.get('country')}});},
 head:({loaderData})=>{
  const city=loaderData?.explicit ? loaderData.city : undefined;
  return city ? pageHead(`/prayer-times?city=${city.slug}&country=${city.country}`,`مواقيت الصلاة في ${city.name} اليوم | نور الفرقان`,`تابع مواقيت الصلاة في ${city.name} اليوم مع أوقات الفجر والشروق والظهر والعصر والمغرب والعشاء، والتاريخ الهجري والصلاة القادمة بحسب توقيت المدينة في نور الفرقان.`):pageHead('/prayer-times');
 },
 component:()=>{const data=Route.useLoaderData();return <PrayerTimesPage linkedCity={data.city} explicitCity={data.explicit} initialDays={data.days} initialNow={data.now}/>;},
});
