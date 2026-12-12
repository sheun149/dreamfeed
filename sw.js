/* 꿈결 서비스 워커 — Network First, 캐시 폴백 */
const VERSION = 'ggyeol-v4';
const CORE = [
  './',
  'index.html',
  'manifest.json',
  'assets/pretendard.woff2',
  'assets/serif.woff2',
  'assets/seed-03-baby-talks.webp',
  'assets/seed-01-extra-room.webp',
  'assets/seed-02-elevator.webp',
  'assets/seed-04-tooth.webp',
  'assets/seed-05-train.webp',
  'assets/dream-01-relatives.webp',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-192.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return c.addAll(CORE).catch(function () {});
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') {
          return caches.match('index.html') || caches.match('./');
        }
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
