import { createFileRoute } from '@tanstack/react-router';
import SearchPage from '@/pages/SearchPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/search')({ head: () => pageHead('/search', undefined, undefined, true), component: () => (<SearchPage />) });
