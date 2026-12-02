import { createFileRoute } from '@tanstack/react-router';
import ReadingStatsPage from '@/pages/ReadingStatsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/reading-stats')({ head: () => pageHead('/reading-stats', undefined, undefined, true), component: () => (<ReadingStatsPage />) });
