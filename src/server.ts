import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const result = await normalizeCatastrophicSsrResponse(response);
      const url = new URL(request.url);
      if (result.status === 307) {
        const target = result.headers.get('location');
        if (target && new URL(target, url).pathname === url.pathname.replace(/\/$/, '')) {
          return new Response(result.body, { status: 301, headers: result.headers });
        }
      }
      const publicPath = /^\/(?:surah\/|mushaf(?:\/|$)|juz\/|quran(?:\/|$)|tasbih$|azkar$|hadith$|asma-ul-husna$|prophet-stories$|ruqyah$|lessons$|prayer-times$)/.test(url.pathname) || url.pathname === '/';
      if (result.headers.get('content-type')?.includes('text/html')) {
        const headers = new Headers(result.headers);
        const cacheable = publicPath && result.status === 200 && !request.headers.has('authorization') && !request.headers.has('cookie');
        const policy = `public, max-age=0, s-maxage=${url.pathname === '/prayer-times' ? 300 : 3600}, stale-while-revalidate=86400`;
        // Hosting rewrites cache-control on HTML; CDN-Cache-Control carries the same edge policy.
        if (cacheable) headers.set('cdn-cache-control', policy);
        headers.set('cache-control', publicPath && result.status === 200 && !request.headers.has('authorization') && !request.headers.has('cookie')
          ? `public, max-age=0, s-maxage=${url.pathname === '/prayer-times' ? 300 : 3600}, stale-while-revalidate=86400` : 'private, no-store');
        return new Response(result.body, { status: result.status, statusText: result.statusText, headers });
      }
      return result;
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
