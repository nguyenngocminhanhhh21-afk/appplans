/* =====================================================================
   InkDay Service Worker
   - Network-first cho file của app (luôn lấy bản mới nhất khi có mạng,
     tự rơi về bản đã lưu khi mất mạng) => cập nhật code không bị kẹt cache.
   - Stale-while-revalidate cho Google Fonts & Firebase SDK (CDN).
   - KHÔNG đụng tới request Firestore / Auth (đồng bộ Cloud tự xử lý).
   ===================================================================== */
const CACHE_VERSION = 'inkday-v1';
const APP_CACHE = CACHE_VERSION + '-app';
const CDN_CACHE = CACHE_VERSION + '-cdn';

const PRECACHE = [
  './',
  'index.html',
  'manifest.json',
  'icon-seal.png?v=2',
  'icon-192.png',
  'icon-512.png',
  'mascots-addon.js?v=4',
  'kho-do.js?v=3',
  'desktop-sparkle-addon.js',
  'inkday-upgrade.js?v=6',
  'inkday-fun-addon.js',
  'inkday-plaza-addon.js?v=9',
  'ui-tidy-addon.js?v=5',
  'pixel.js?v=4',
  'inkday-complete-addon.js?v=1',
  'inkday-sync-addon.js?v=2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) =>
      // Từng file một: thiếu 1 file không làm hỏng cả quá trình cài đặt
      Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('inkday-') && !k.startsWith(CACHE_VERSION)).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(APP_CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch (err) {
    const hit = (await cache.match(request)) || (await cache.match(request, { ignoreSearch: true }));
    if (hit) return hit;
    if (request.mode === 'navigate') {
      const shell = (await cache.match('index.html')) || (await cache.match('./'));
      if (shell) return shell;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CDN_CACHE);
  const hit = await cache.match(request);
  const refresh = fetch(request)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  return hit || (await refresh) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(req));
    return;
  }

  const isFirebaseSdk = url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/');
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (isFirebaseSdk || isFont) {
    event.respondWith(staleWhileRevalidate(req));
  }
  // Mọi request khác (Firestore, Auth, analytics...) đi thẳng ra mạng.
});

/* Bấm vào thông báo nhắc việc => mở / focus lại app */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) return c.focus();
      }
      return self.clients.openWindow('./');
    })
  );
});
