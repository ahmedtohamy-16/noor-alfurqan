import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import SurahPage from '@/pages/SurahPage';
import { boundedNumber, surahHead, latinDigits } from '@/lib/seoRules';
import { readQuranContent } from '@/lib/content.functions';
export const Route = createFileRoute('/surah/$surahNumber_/$ayahNumber')({
  beforeLoad: ({ params, location }) => {
    const n = boundedNumber(params.surahNumber, 114);
    if (!n) throw notFound();
    const a = latinDigits(params.ayahNumber);
    if (params.surahNumber !== String(n) || ( /^\d+$/.test(a) && params.ayahNumber !== String(Number(a)))) throw redirect({ href: `/surah/${n}/${Number(a)}${location.searchStr}`, statusCode: 301 });
  },
  loader: ({ params }) => readQuranContent({ data: { kind: 'surah', number: Number(params.surahNumber) } }),
  head: ({ params }) => surahHead(Number(params.surahNumber), params.ayahNumber),
  component: () => <SurahPage initialAyahs={Route.useLoaderData()} />,
});
