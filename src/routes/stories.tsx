import { createFileRoute, redirect } from '@tanstack/react-router';
export const Route = createFileRoute('/stories')({ beforeLoad: () => { throw redirect({ to: '/prophet-stories', statusCode: 301 }); } });
