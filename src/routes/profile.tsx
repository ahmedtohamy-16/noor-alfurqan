import { createFileRoute } from '@tanstack/react-router';
import ProfilePage from '@/pages/ProfilePage';
import { pageHead } from '@/lib/seoRules';
import ProtectedRoute from '@/components/ProtectedRoute';
export const Route = createFileRoute('/profile')({ head: () => pageHead('/profile', undefined, undefined, true), component: () => (<ProtectedRoute><ProfilePage /></ProtectedRoute>) });
