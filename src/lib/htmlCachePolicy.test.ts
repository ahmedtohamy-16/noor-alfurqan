import { describe, expect, it } from 'vitest';
import { htmlCachePolicy } from './htmlCachePolicy';
const request = (path: string, headers?: HeadersInit) => new Request(`https://nooralfurqan.app${path}`, { headers });
describe('shared HTML cache', () => {
  it('uses edge max-age and stale-while-revalidate for public Quran HTML', () => {
    expect(htmlCachePolicy(request('/surah/18'), new Response())).toBe('public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  });
  it('uses a shorter lifetime for daily prayer times', () => {
    expect(htmlCachePolicy(request('/prayer-times?city=cairo'), new Response())).toBe('public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
  });
  it('never shares account, authenticated or error HTML', () => {
    for (const path of ['/profile', '/admin', '/settings', '/auth']) expect(htmlCachePolicy(request(path), new Response())).toBe('private, no-store');
    for (const headers of [new Headers({ cookie: 'session=test' }), new Headers({ authorization: 'Bearer test' })]) expect(htmlCachePolicy(request('/surah/18', headers), new Response())).toBe('private, no-store');
    expect(htmlCachePolicy(request('/surah/18'), new Response('', { status: 404 }))).toBe('private, no-store');
    expect(htmlCachePolicy(request('/surah/18'), new Response('', { headers: { 'set-cookie': 'session=test' } }))).toBe('private, no-store');
  });
});
