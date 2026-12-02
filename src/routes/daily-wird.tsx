import { createFileRoute } from '@tanstack/react-router';
import DailyWirdPage from '@/pages/DailyWirdPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/daily-wird')({ head: () => pageHead('/daily-wird', undefined, undefined, true), component: () => (<DailyWirdPage />) });
