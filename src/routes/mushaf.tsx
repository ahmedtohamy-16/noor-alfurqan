import { createFileRoute } from '@tanstack/react-router';
import MushafPage from '@/pages/MushafPage';
import { boundedNumber, pageHead } from '@/lib/seoRules';
import { readQuranContent } from '@/lib/content.functions';
export const Route = createFileRoute('/mushaf')({
  loader: ({ location }) => readQuranContent({ data: { kind: 'page', number: boundedNumber(new URLSearchParams(location.searchStr).get('page') ?? '1',604) ?? 1 } }),
  head: () => pageHead('/mushaf'),
  component: () => <MushafPage initialAyahs={Route.useLoaderData()} />,
});
