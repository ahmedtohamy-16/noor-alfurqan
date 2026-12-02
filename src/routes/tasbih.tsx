import { createFileRoute } from '@tanstack/react-router';
import TasbihPage from '@/pages/TasbihPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/tasbih')({ head: () => pageHead('/tasbih', undefined, undefined, false), component: () => (<TasbihPage />) });
