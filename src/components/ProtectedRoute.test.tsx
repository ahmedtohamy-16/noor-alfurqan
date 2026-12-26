import { render, cleanup, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ navigate: vi.fn(), history: { go: vi.fn() }, location: { pathname: '/admin', searchStr: '', hash: '', state: {} }, auth: { user: null, isLoading: false, isBanned: false, userProfile: null, signOut: vi.fn() } }));
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => mocks.navigate, useRouter: () => ({ history: mocks.history }), useLocation: () => mocks.location, useParams: () => ({}), useSearch: () => ({}), Link: 'a', Navigate: () => null, Outlet: () => null }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => mocks.auth }));
import ProtectedRoute from './ProtectedRoute';
afterEach(() => { cleanup(); vi.clearAllMocks(); });
describe('guest protected pages', () => {
 it('redirects once, never renders admin content, and preserves the return address across rerenders', async () => {
  const screen = render(<ProtectedRoute><p>Private admin content</p></ProtectedRoute>);
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledTimes(1));
  screen.rerender(<ProtectedRoute><p>Private admin content</p></ProtectedRoute>);
  expect(screen.queryByText('Private admin content')).toBeNull();
  expect(mocks.navigate).toHaveBeenCalledTimes(1);
  expect(mocks.navigate.mock.calls[0]?.[0]).toMatchObject({ to: '/auth', search: { mode: 'login', next: '/admin' }, replace: true });
 });
});
