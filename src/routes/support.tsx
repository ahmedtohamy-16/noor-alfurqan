import { createFileRoute } from '@tanstack/react-router';
import SupportPage from '@/pages/SupportPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/support')({ head: () => pageHead('/support', 'الدعم الفني | نور الفرقان', 'تواصل مع فريق الدعم داخل نور الفرقان وتابع طلباتك وردود الفريق الخاصة.', true), component: () => (<SupportPage />) });
