/** Only anonymous public HTML can enter a shared cache; private responses always opt out. */
export function htmlCachePolicy(request: Request, response: Response): string {
  const path = new URL(request.url).pathname;
  const publicPath = /^\/(?:surah\/|mushaf(?:\/|$)|juz\/|quran(?:\/|$)|tasbih$|azkar$|hadith$|asma-ul-husna$|prophet-stories$|ruqyah$|lessons$|prayer-times$)/.test(path) || path === '/';
  if (!publicPath || request.method !== 'GET' || response.status !== 200 ||
    request.headers.has('authorization') || request.headers.has('cookie') || response.headers.has('set-cookie')) return 'private, no-store';
  return `public, max-age=0, s-maxage=${path === '/prayer-times' ? 300 : 3600}, stale-while-revalidate=86400`;
}
