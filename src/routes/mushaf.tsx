import { createFileRoute } from '@tanstack/react-router';
import MushafPage from '@/pages/MushafPage';
import { boundedNumber, pageHead } from '@/lib/seoRules';
import { loadQuranContent } from '@/lib/quranContentLoader';
export const Route = createFileRoute('/mushaf')({
  loader: ({ location }) => loadQuranContent('page', boundedNumber(new URLSearchParams(location.searchStr).get('page') ?? '1',604) ?? 1),
  head: () => pageHead('/mushaf'),
  component: () => <MushafPage initialAyahs={Route.useLoaderData()} />,
});
