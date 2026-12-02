import { createFileRoute } from '@tanstack/react-router';
import AuthPage from '@/pages/AuthPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/auth')({ head: () => pageHead('/auth', undefined, undefined, true), component: () => (<AuthPage />) });
