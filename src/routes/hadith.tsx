import { createFileRoute } from '@tanstack/react-router';
import HadithPage from '@/pages/HadithPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/hadith')({ head: () => pageHead('/hadith', undefined, undefined, false), component: () => (<HadithPage />) });
