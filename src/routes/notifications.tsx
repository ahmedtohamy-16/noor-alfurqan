import { createFileRoute } from '@tanstack/react-router';
import NotificationsPage from '@/pages/NotificationsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/notifications')({ head: () => pageHead('/notifications', 'الإشعارات ورسائل الإدارة | نور الفرقان', 'عرض إشعاراتك الخاصة ورسائل إدارة نور الفرقان ومتابعة قراءتها.', true), component: () => (<NotificationsPage />) });
