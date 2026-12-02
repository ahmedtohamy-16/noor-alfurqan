import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import MushafPage from '@/pages/MushafPage';
import { boundedNumber, pageHead, arabicNumber } from '@/lib/seoRules';
import { readQuranContent } from '@/lib/content.functions';
export const Route = createFileRoute('/mushaf_/$pageNumber')({
  beforeLoad: ({ params, location }) => {
    const n = boundedNumber(params.pageNumber, 604);
    if (!n) throw notFound();
    if (params.pageNumber !== String(n) || location.pathname.endsWith('/')) throw redirect({ href:`/mushaf/${n}`,statusCode:301 });
  },
  loader: ({ params }) => readQuranContent({ data: { kind: 'page', number: Number(params.pageNumber) } }),
  head: ({ params }) => pageHead(`/mushaf/${params.pageNumber}`, `المصحف الشريف، الصفحة ${arabicNumber(Number(params.pageNumber))} | نور الفرقان`, `اقرأ الصفحة ${arabicNumber(Number(params.pageNumber))} من المصحف الشريف بنص الآيات القرآنية، وانتقل إلى الصفحات والأجزاء واستمع إلى التلاوة مع نور الفرقان.`),
  component: () => <MushafPage initialAyahs={Route.useLoaderData()} />,
});
