import { createFileRoute } from '@tanstack/react-router';
import TeacherDashboard from '@/pages/TeacherDashboard';
import { pageHead } from '@/lib/seoRules';
import ProtectedRoute from '@/components/ProtectedRoute';
export const Route = createFileRoute('/teacher')({ head: () => pageHead('/teacher', undefined, undefined, true), component: () => (<ProtectedRoute><TeacherDashboard /></ProtectedRoute>) });
