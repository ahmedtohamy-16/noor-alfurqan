import { createFileRoute } from '@tanstack/react-router';
import SettingsPage from '@/pages/SettingsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/settings')({ head: () => pageHead('/settings', undefined, undefined, true), component: () => (<SettingsPage />) });
