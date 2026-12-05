import { refuseAppWorker } from "./pwaContext";

// Pages opened from the home-screen icon and the bottom tabs; cached so they open without a connection.
const SHELL_PAGES = ["/", "/quran", "/mushaf", "/azkar", "/tasbih", "/prayer-times", "/downloads"];

/** The only place the offline app worker is registered; previews and dev always refuse it. */
export const registerAppWorker = async () => {
  if (!("serviceWorker" in navigator)) return;
  if (refuseAppWorker(import.meta.env.PROD, window.location.hostname, window.self !== window.top, window.location.search)) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.allSettled(registrations.filter(registration =>
      [registration.active, registration.waiting, registration.installing].some(worker => worker && new URL(worker.scriptURL).pathname === "/sw.js")
    ).map(registration => registration.unregister()));
    return;
  }
  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  // The worker only caches pages loaded after it took control, so add the open page and the main tabs now.
  try {
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    const current = window.location.pathname;
    const publicCurrent = /^\/(?:surah\/\d+(?:\/\d+)?|mushaf\/\d+)$/.test(current) ? [current] : [];
    const pages = [...new Set([...publicCurrent, ...SHELL_PAGES])];
    await Promise.allSettled(pages.map(async path => {
      if (await cache.match(path)) return;
      const response = await fetch(path, { credentials: "same-origin" });
      if (response.ok && !response.redirected) await cache.put(path, response);
    }));
  } catch { /* offline warm-up is best effort */ }
};
