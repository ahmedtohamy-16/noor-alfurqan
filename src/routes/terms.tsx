import { createFileRoute } from '@tanstack/react-router';
import LegalPage from '@/pages/LegalPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/terms')({ head: () => pageHead('/terms', undefined, undefined, false), component: () => (<LegalPage kind="terms" />) });
