import { createFileRoute } from '@tanstack/react-router';
import AzkarPage from '@/pages/AzkarPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/azkar')({ head: () => pageHead('/azkar', undefined, undefined, false), component: () => (<AzkarPage />) });
