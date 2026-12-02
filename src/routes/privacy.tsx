import { createFileRoute } from '@tanstack/react-router';
import LegalPage from '@/pages/LegalPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/privacy')({ head: () => pageHead('/privacy', undefined, undefined, false), component: () => (<LegalPage kind="privacy" />) });
