import { createFileRoute } from '@tanstack/react-router';
import LessonsPage from '@/pages/LessonsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/lessons')({ head: () => pageHead('/lessons', undefined, undefined, false), component: () => (<LessonsPage />) });
