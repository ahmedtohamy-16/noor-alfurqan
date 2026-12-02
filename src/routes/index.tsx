import { createFileRoute } from '@tanstack/react-router';
import Index from '@/pages/Index';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/')({ head: () => pageHead('/', undefined, undefined, false), component: () => (<Index />) });
