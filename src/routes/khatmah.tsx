import { createFileRoute } from '@tanstack/react-router';
import KhatmahPage from '@/pages/KhatmahPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/khatmah')({ head: () => pageHead('/khatmah', undefined, undefined, false), component: () => (<KhatmahPage />) });
