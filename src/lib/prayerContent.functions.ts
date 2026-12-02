import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { cityFromLink, LINK_CITIES } from './deepLinkRules';
import { localDateAt, nextDate, prayerDayUrl, normalizePrayerDay, type PrayerDay } from '../../supabase/functions/_shared/prayerTimeRules';
const publicDays = new Map<string, {at:number;days:PrayerDay[]}>();
export const readPrayerContent = createServerFn({ method:'GET' })
 .inputValidator(z.object({ city:z.string().max(40).nullable(), country:z.string().max(3).nullable() }))
 .handler(async ({data}) => {
  const explicitCity=cityFromLink(data.city,data.country);
  const city=explicitCity ?? LINK_CITIES[0];
  if (!city) throw new Error('المدينة غير متاحة');
  const now=Date.now(); const date=localDateAt(new Date(now),city.timeZone);
  const context={latitude:city.latitude,longitude:city.longitude,timeZone:city.timeZone,method:city.method,school:0};
  const key=city.slug+':'+date;const cache=publicDays.get(key);
  let days=cache?.days;
  if (!days || now-(cache?.at ?? 0)>3600000) {
   days=await Promise.all([date,nextDate(date)].map(async d=>{
    const response=await fetch(prayerDayUrl(context,d),{signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw new Error('تعذر تحميل مواقيت الصلاة');
    const body=await response.json();return normalizePrayerDay(context,d,body.data);
   }));
   publicDays.set(key,{at:now,days});
  }
  return {city,explicit:!!explicitCity,days,now};
 });
