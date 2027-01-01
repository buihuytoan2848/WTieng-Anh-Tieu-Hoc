/* ==========================================================================
   TIENGANHTIEUHOC365.COM - PWA SERVICE WORKER (v5)
   Fast static caching + Network-first HTML so kids always get fresh lessons
   ========================================================================== */
const CACHE_NAME = 'tath365-pwa-v7';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/mau-cau-tieu-hoc.html',
  '/luyen-noi-ai.html',
  '/tu-vung-tieu-hoc.html',
  '/tu-vung-nang-cao.html',
  '/bai-hat-tieng-anh.html',
  '/kids_v4_enhance.css',
  '/kids_v4_enhance.js',
  '/pdf_zalo_1tap.js',
  '/mobile_polish_v3.css',
  '/speaking_score_bridge.js',
  '/th365_word_export.js',
  '/topic_icon_enhancer.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(STATIC_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML navigations so updates appear immediately
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('/index.html')))
    );
    return;
  }

  // Stale-while-revalidate for static JS/CSS/images/audio
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
