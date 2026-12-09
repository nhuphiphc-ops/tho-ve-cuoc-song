const CACHE_NAME = 'tho-ve-cuoc-song-v70';
const ASSETS = [
  './',
  './index.html',
  './data.json',
  './tieng_trung.json',
  './kinh_dich.json',
  './than_chu.json',
  './sam_hoi.json',
  './phap_cu.json',
  './co_nhan.json',
  './nhan_nhan.json',
  './than_y.json',
  './muu_ke.json',
  './chuyen_ran_day.json',
  './tu_thu_ngu_kinh.json',
  './phap_luat_vn.json',
  './du_lieu_bo_sung.json',
  './gout.json',
  './phong_thuy.json',
  './huyet_dao.json',
  './chon_ngay_tot.json',
  './cau_do_tri_tue.json',
  './cap_cuu_tai_nha.json',
  './ban_do_tri_thuc.json',
  './phong_thuy_chuyen_sau.json',
  './users.json',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching static assets');
      return cache.addAll(ASSETS);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;
  if (request.url.startsWith('chrome-extension://') || request.url.startsWith('about:')) return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;

  if (!isSameOrigin) return;

  if (request.mode === 'navigate' || request.url.includes('.json')) {
    event.respondWith(networkFirst(request));
    return;
  }

  const isStaticAsset = request.destination === 'document' || request.destination === 'script' || request.destination === 'style' || request.destination === 'image' || request.destination === 'manifest' || request.destination === 'font' || request.url.includes('.png');

  if (isStaticAsset) {
    event.respondWith(cacheFirst(request));
  }
});

async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match(request, { ignoreSearch: true });
    if (cachedResponse) {
      return cachedResponse;
    }
    return caches.match('./index.html');
  }
}

async function cacheFirst(request) {
  const cachedResponse = await caches.match(request, { ignoreSearch: true });
  if (cachedResponse) {
    return cachedResponse;
  }

  const networkResponse = await fetch(request);
  if (networkResponse && networkResponse.status === 200) {
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, networkResponse.clone());
  }
  return networkResponse;
}
