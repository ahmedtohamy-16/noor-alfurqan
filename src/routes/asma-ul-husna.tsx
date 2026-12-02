import { createFileRoute } from '@tanstack/react-router';
import AsmaUlHusnaPage from '@/pages/AsmaUlHusnaPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/asma-ul-husna')({ head: () => pageHead('/asma-ul-husna', undefined, undefined, false), component: () => (<AsmaUlHusnaPage />) });
