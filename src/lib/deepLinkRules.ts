import { getReciterById, DEFAULT_RECITER_ID } from '@/data/reciters';
import { boundedNumber } from './seoRules';
import { surahs } from '@/data/surahs';
export interface LinkCity { slug: string; name: string; country: string; latitude: number; longitude: number; timeZone: string; method: number; }
export const LINK_CITIES: LinkCity[] = [
 {slug:'cairo',name:'القاهرة',country:'EG',latitude:30.0444,longitude:31.2357,timeZone:'Africa/Cairo',method:5},
 {slug:'alexandria',name:'الإسكندرية',country:'EG',latitude:31.2001,longitude:29.9187,timeZone:'Africa/Cairo',method:5},
 {slug:'giza',name:'الجيزة',country:'EG',latitude:30.0131,longitude:31.2089,timeZone:'Africa/Cairo',method:5},
 {slug:'makkah',name:'مكة',country:'SA',latitude:21.4225,longitude:39.8262,timeZone:'Asia/Riyadh',method:4},
 {slug:'madinah',name:'المدينة',country:'SA',latitude:24.4672,longitude:39.6024,timeZone:'Asia/Riyadh',method:4},
 {slug:'riyadh',name:'الرياض',country:'SA',latitude:24.7136,longitude:46.6753,timeZone:'Asia/Riyadh',method:4},
 {slug:'jeddah',name:'جدة',country:'SA',latitude:21.4858,longitude:39.1925,timeZone:'Asia/Riyadh',method:4},
 {slug:'dubai',name:'دبي',country:'AE',latitude:25.2048,longitude:55.2708,timeZone:'Asia/Dubai',method:16},
 {slug:'amman',name:'عمّان',country:'JO',latitude:31.9539,longitude:35.9106,timeZone:'Asia/Amman',method:23},
 {slug:'tunis',name:'تونس',country:'TN',latitude:36.8065,longitude:10.1815,timeZone:'Africa/Tunis',method:18},
];
export function cityFromLink(city: string | null, country: string | null): LinkCity | undefined {
 return LINK_CITIES.find(c => c.slug === city?.toLowerCase() && (!country || c.country === country.toUpperCase()));
}
export function reciterFromLink(id: string | null) { return getReciterById(id === 'ar.minshawy' ? 'ar.minshawi' : id ?? DEFAULT_RECITER_ID) ?? getReciterById(DEFAULT_RECITER_ID); }
export function ayahFromLink(surah: number, value: string | undefined): number | null { return boundedNumber(value, surahs.find(s => s.number === surah)?.numberOfAyahs ?? 0); }
