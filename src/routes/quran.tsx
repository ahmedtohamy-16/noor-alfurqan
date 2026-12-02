import { createFileRoute } from '@tanstack/react-router';
import QuranPage from '@/pages/QuranPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/quran')({ head: () => pageHead('/quran', undefined, undefined, false), component: () => (<QuranPage />) });
