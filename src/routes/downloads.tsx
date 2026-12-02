import { createFileRoute } from '@tanstack/react-router';
import DownloadsPage from '@/pages/DownloadsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/downloads')({ head: () => pageHead('/downloads', undefined, undefined, true), component: () => (<DownloadsPage />) });
