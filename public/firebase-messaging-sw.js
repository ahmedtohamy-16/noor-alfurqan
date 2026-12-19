/* Retirement worker for previously installed Firebase Messaging registrations.
   Deliberately leaves the separate offline /sw.js registration and caches intact. */
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.registration.unregister()));
