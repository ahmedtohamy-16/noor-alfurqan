import { createFileRoute } from '@tanstack/react-router';
import ProphetStoriesPage from '@/pages/ProphetStoriesPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/prophet-stories')({ head: () => pageHead('/prophet-stories', undefined, undefined, false), component: () => (<ProphetStoriesPage />) });
