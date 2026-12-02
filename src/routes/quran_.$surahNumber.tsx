import { createFileRoute, redirect, notFound } from '@tanstack/react-router';
import { boundedNumber } from '@/lib/seoRules';
export const Route = createFileRoute('/quran_/$surahNumber')({beforeLoad:({params,location})=>{
 const n=boundedNumber(params.surahNumber,114);if(!n)throw notFound();
 throw redirect({href:`/surah/${n}${location.searchStr}`,statusCode:301});
}});
