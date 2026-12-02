import { createFileRoute } from '@tanstack/react-router';
import WelcomePage from '@/pages/WelcomePage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/welcome')({ head: () => pageHead('/welcome', undefined, undefined, true), component: () => (<WelcomePage />) });
