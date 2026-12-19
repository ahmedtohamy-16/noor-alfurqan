// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import amiriRegular from "./src/assets/amiri-regular.ttf.asset.json";
import amiriBold from "./src/assets/amiri-bold.ttf.asset.json";

// Offline app shell. Registered only by src/lib/registerAppWorker.ts on published hosts.
const offlineWorker = VitePWA({
  strategies: "generateSW",
  filename: "sw.js",
  outDir: "dist/client",
  registerType: "autoUpdate",
  injectRegister: null,
  manifest: false,
  devOptions: { enabled: false },
  workbox: {
    additionalManifestEntries: [amiriRegular, amiriBold].map((asset) => ({ url: asset.url, revision: null })),
    globIgnores: ["**/firebase-messaging-sw.js", "**/noor-push-sw.js", "**/sitemap*.xml"],
    globPatterns: ["**/*.{js,css,png,jpg,svg,ico,woff,woff2}", "data/quranAyats.json", "manifest.webmanifest"],
    maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
    // Pages are server-rendered: there is no index.html to fall back to.
    navigateFallback: null,
    runtimeCaching: [
      {
        // No cacheName: the registration wrapper warms the default Workbox runtime cache.
        urlPattern: ({ request, url, sameOrigin }) => sameOrigin && request.mode === "navigate" && (url.pathname === "/" || /^\/(?:surah\/\d+(?:\/\d+)?|mushaf(?:\/\d+)?|quran|azkar|tasbih|prayer-times|downloads|hadith|asma-ul-husna|prophet-stories|ruqyah)\/?$/.test(url.pathname)),
        handler: "NetworkFirst",
        options: { networkTimeoutSeconds: 3 },
      },
      {
        urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/assets\/.+-[\w-]+\.(js|css|woff2?|png|jpg|svg)$/.test(url.pathname),
        handler: "CacheFirst",
        options: { cacheName: "noor-hashed-assets", expiration: { maxEntries: 150, maxAgeSeconds: 86400 * 30 } },
      },
      {
        urlPattern: ({ url }) => url.hostname === "api.aladhan.com" && /^\/v1\/(timings|gToH|calendar|hijriCalendar)/.test(url.pathname),
        handler: "NetworkFirst",
        options: { cacheName: "noor-prayer-data", networkTimeoutSeconds: 5, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 60, maxAgeSeconds: 86400 * 7 } },
      },
      {
        urlPattern: ({ url }) => ["fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname),
        handler: "StaleWhileRevalidate",
        options: { cacheName: "noor-fonts", cacheableResponse: { statuses: [0, 200] }, expiration: { maxEntries: 40, maxAgeSeconds: 86400 * 30 } },
      },
    ],
  },
});

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [offlineWorker],
    server: { proxy: { "/__l5e/assets-v1/": { target: "https://nooralfurqan.app", changeOrigin: true } } },
  },
});
