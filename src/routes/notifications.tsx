import { createFileRoute } from '@tanstack/react-router';
import NotificationsPage from '@/pages/NotificationsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/notifications')({ head: () => pageHead('/notifications', undefined, undefined, true), component: () => (<NotificationsPage />) });
