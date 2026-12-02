import { createFileRoute } from '@tanstack/react-router';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import { pageHead } from '@/lib/seoRules';
export const Route = createFileRoute('/forgot-password')({ head: () => pageHead('/forgot-password', undefined, undefined, true), component: () => (<ForgotPasswordPage />) });
