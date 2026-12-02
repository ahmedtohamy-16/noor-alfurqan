import { createFileRoute } from '@tanstack/react-router';
import HadithBookmarksPage from '@/pages/HadithBookmarksPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/hadith_/bookmarks')({ head: () => pageHead('/hadith/bookmarks', undefined, undefined, true), component: () => (<HadithBookmarksPage />) });
