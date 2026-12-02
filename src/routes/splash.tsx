import { createFileRoute } from '@tanstack/react-router';
import SplashScreen from '@/pages/SplashScreen';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/splash')({ head: () => pageHead('/splash', undefined, undefined, true), component: () => (<SplashScreen />) });
