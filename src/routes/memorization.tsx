import { createFileRoute } from '@tanstack/react-router';
import MemorizationPage from '@/pages/MemorizationPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/memorization')({ head: () => pageHead('/memorization', undefined, undefined, true), component: () => (<MemorizationPage />) });
