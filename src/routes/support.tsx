import { createFileRoute } from '@tanstack/react-router';
import SupportPage from '@/pages/SupportPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/support')({ head: () => pageHead('/support', undefined, undefined, false), component: () => (<SupportPage />) });
