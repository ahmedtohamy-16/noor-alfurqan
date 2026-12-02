import { createFileRoute } from '@tanstack/react-router';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/reset-password')({ head: () => pageHead('/reset-password', undefined, undefined, true), component: () => (<ResetPasswordPage />) });
