import { createFileRoute } from '@tanstack/react-router';
import SettingsPage from '@/pages/SettingsPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/settings')({ head: () => pageHead('/settings', 'الإعدادات ودعم الحساب | نور الفرقان', 'تخصيص القراءة والصوت والتنبيهات ودولة الحساب والتواصل مع الدعم الفني في نور الفرقان.', true), component: () => (<SettingsPage />) });
