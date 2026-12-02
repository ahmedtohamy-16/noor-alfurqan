import { createFileRoute } from '@tanstack/react-router';
import AdminPage from '@/pages/AdminPage';
import { pageHead } from '@/lib/seoRules';
import ProtectedRoute from '@/components/ProtectedRoute';
export const Route = createFileRoute('/admin')({ head: () => pageHead('/admin', undefined, undefined, true), component: () => (<ProtectedRoute><AdminPage /></ProtectedRoute>) });
