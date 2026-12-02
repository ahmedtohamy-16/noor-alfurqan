import { createFileRoute } from '@tanstack/react-router';
import MessagesPage from '@/pages/MessagesPage';
import { pageHead } from '@/lib/seoRules';
import ProtectedRoute from '@/components/ProtectedRoute';
export const Route = createFileRoute('/messages')({ head: () => pageHead('/messages', undefined, undefined, true), component: () => (<ProtectedRoute><MessagesPage /></ProtectedRoute>) });
