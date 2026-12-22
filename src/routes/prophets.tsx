import { createFileRoute, redirect } from '@tanstack/react-router';
export const Route = createFileRoute('/prophets')({ beforeLoad: () => { throw redirect({ to: '/prophet-stories', statusCode: 301 }); } });
