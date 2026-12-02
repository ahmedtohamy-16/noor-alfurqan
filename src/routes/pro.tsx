import { createFileRoute } from '@tanstack/react-router';
import ProPage from '@/pages/ProPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/pro')({ head: () => pageHead('/pro', undefined, undefined, false), component: () => (<ProPage />) });
