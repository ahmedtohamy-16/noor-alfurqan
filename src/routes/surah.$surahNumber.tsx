import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import SurahPage from '@/pages/SurahPage';
import { boundedNumber, surahHead } from '@/lib/seoRules';
import { readQuranContent } from '@/lib/content.functions';
export const Route = createFileRoute('/surah/$surahNumber')({
  beforeLoad: ({ params, location }) => {
    const n = boundedNumber(params.surahNumber, 114);
    if (!n) throw notFound();
    if (params.surahNumber !== String(n) || location.pathname.endsWith('/')) throw redirect({ href: `/surah/${n}${location.searchStr}`, statusCode: 301 });
  },
  loader: ({ params }) => readQuranContent({ data: { kind: 'surah', number: Number(params.surahNumber) } }),
  head: ({ params }) => surahHead(Number(params.surahNumber)),
  component: () => <SurahPage initialAyahs={Route.useLoaderData()} />,
});
