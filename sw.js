
const CACHE_NAME = 'lam-sang-v0-5';

const ASSETS = [

  './',
  './index.html',
  './config.js',
  './data-bangdiem.js',
  './data-chandoan.js',
  './data-phacdo.js',
  './data-tinhlieu.js'

];


// Cài đặt phiên bản mới

self.addEventListener('install', event => {

  event.waitUntil(

    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())

  );

});


// Xóa cache phiên bản cũ

self.addEventListener('activate', event => {

  event.waitUntil(

    caches.keys()

      .then(keys => Promise.all(

        keys

          .filter(key =>
            key.startsWith('lam-sang-') &&
            key !== CACHE_NAME
          )

          .map(key => caches.delete(key))

      ))

      .then(() => self.clients.claim())

  );

});


// Xử lý tải file và sử dụng offline

self.addEventListener('fetch', event => {

  if (event.request.method !== 'GET') return;

  const requestURL = new URL(event.request.url);

  if (
    requestURL.origin !== self.location.origin
  ) return;

  event.respondWith(

    caches.open(CACHE_NAME).then(async cache => {

      // Ưu tiên phiên bản trực tuyến khi có mạng

      try {

        const response = await fetch(
          event.request
        );

        if (response.ok) {

          await cache.put(
            event.request,
            response.clone()
          );

          return response;

        }

        const cached = await cache.match(
          event.request
        );

        return cached || response;

      } catch {

        // Sử dụng bản lưu khi mất mạng

        const cached = await cache.match(
          event.request
        );

        if (cached) return cached;

        if (event.request.mode === 'navigate') {

          const page = await cache.match(
            './index.html'
          );

          if (page) return page;

        }

        return Response.error();

      }

    })

  );

});
