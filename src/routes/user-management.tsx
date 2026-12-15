import { createFileRoute } from '@tanstack/react-router';
import UserManagementPage from '@/pages/UserManagementPage';
import { pageHead } from '@/lib/seoRules';
import ProtectedRoute from '@/components/ProtectedRoute';
export const Route = createFileRoute('/user-management')({ head: () => pageHead('/user-management', 'إدارة المستخدمين | نور الفرقان', 'إدارة حسابات المستخدمين وصلاحياتهم وحظرهم في نور الفرقان.', true), component: () => (<ProtectedRoute><UserManagementPage /></ProtectedRoute>) });
