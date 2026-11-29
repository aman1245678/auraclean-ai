/**
 * @fileoverview Offline-first Service Worker for AuraClean AI v3.0.
 * Caches core static assets for instant loads and offline smog guidance.
 */

const CACHE_NAME = 'auraclean-ai-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './src/css/styles.css',
  './src/js/data.js',
  './src/js/aqiEngine.js',
  './src/js/geminiClient.js',
  './src/js/ui.js',
  './src/js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
