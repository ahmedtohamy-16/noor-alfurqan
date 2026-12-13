import { createFileRoute } from '@tanstack/react-router';
import AdminConsole from '@/components/admin/AdminConsole';
import { pageHead } from '@/lib/seoRules';
import ProtectedRoute from '@/components/ProtectedRoute';
export const Route = createFileRoute('/admin')({ head: () => pageHead('/admin', 'لوحة إدارة نور الفرقان', 'إدارة المستخدمين والدعم الفني والرسائل وإحصائيات الصفحات في نور الفرقان.', true), component: () => (<ProtectedRoute><AdminConsole /></ProtectedRoute>) });
