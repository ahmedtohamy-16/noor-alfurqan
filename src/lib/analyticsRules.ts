import { surahs } from '@/data/surahs';
const publicSections = new Set(['/','/quran','/mushaf','/tasbih','/azkar','/hadith','/asma-ul-husna','/prophet-stories','/ruqyah','/lessons','/prayer-times']);
export function trackedPage(path:string){if(publicSections.has(path))return true;const surah=/^\/surah\/(\d{1,3})(?:\/(\d{1,3}))?$/.exec(path);if(surah){const s=surahs.find(x=>x.number===Number(surah[1]));return !!s&&(!surah[2]||(Number(surah[2])>=1&&Number(surah[2])<=s.numberOfAyahs));}const page=/^\/mushaf\/(\d{1,3})$/.exec(path);return !!page&&Number(page[1])>=1&&Number(page[1])<=604;}
