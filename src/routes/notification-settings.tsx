import { createFileRoute } from '@tanstack/react-router';
import NotificationSettingsPage from '@/components/NotificationSettingsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/notification-settings')({ head: () => pageHead('/notification-settings', undefined, undefined, true), component: () => (<NotificationSettingsPage />) });
