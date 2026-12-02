import { createFileRoute } from '@tanstack/react-router';
import RuqyahPage from '@/pages/RuqyahPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/ruqyah')({ head: () => pageHead('/ruqyah', undefined, undefined, false), component: () => (<RuqyahPage />) });
