import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { pageForJuz } from '@/lib/mushafNavigation';
import { boundedNumber } from '@/lib/seoRules';
export const Route = createFileRoute('/juz/$juzNumber')({ beforeLoad: ({ params }) => {
 const n = boundedNumber(params.juzNumber,30); const page=n ? pageForJuz(String(n)):null;
 if (!page) throw notFound();
 throw redirect({href:`/mushaf/${page}`,statusCode:301});
} });
