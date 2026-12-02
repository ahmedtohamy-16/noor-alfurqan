import { createFileRoute } from '@tanstack/react-router';
import FavoritesPage from '@/pages/FavoritesPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/favorites')({ head: () => pageHead('/favorites', undefined, undefined, true), component: () => (<FavoritesPage />) });
