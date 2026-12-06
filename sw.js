
// ==========================================
// SERVICE WORKER - v0.7.5.3b
// ==========================================

const CACHE_NAME = 'lam-sang-v0-7-5-3b';

const ASSETS = [

  './',
  './index.html',
  './config.js',

  './score-engine.js',
  './data-bangdiem.js',

  './diagnosis-engine.js',
  './data-chandoan.js',

  './data-phacdo.js',
  './data-tinhlieu.js'

];


// Đường dẫn tuyệt đối theo thư mục ứng dụng

const ASSET_URLS = new Map(

  ASSETS.map(path => {

    const url = new URL(
      path,
      self.registration.scope
    );

    return [url.pathname, url.href];

  })

);


// ==========================================
// CÀI ĐẶT
// ==========================================

self.addEventListener('install', event => {

  event.waitUntil(

    (async () => {

      const cache = await caches.open(
        CACHE_NAME
      );

      const requests = ASSETS.map(path =>

        new Request(

          new URL(
            path,
            self.registration.scope
          ),

          { cache: 'reload' }

        )

      );

      // Chỉ cài đặt thành công khi tải đủ file.

      await cache.addAll(requests);

    })()

  );

  // Không ép skipWaiting.
  // Phiên bản mới đợi phiên bản cũ ngừng sử dụng.

});


// ==========================================
// KÍCH HOẠT
// ==========================================

self.addEventListener('activate', event => {

  event.waitUntil(

    (async () => {

      const keys = await caches.keys();

      await Promise.all(

        keys

          .filter(key =>

            key.startsWith('lam-sang-') &&

            key !== CACHE_NAME

          )

          .map(key => caches.delete(key))

      );

    })()

  );

});


// ==========================================
// XỬ LÝ YÊU CẦU
// ==========================================

self.addEventListener('fetch', event => {

  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  const assetURL = ASSET_URLS.get(
    url.pathname
  );

  // Không can thiệp các tài nguyên ngoài
  // danh sách file của ứng dụng.

  if (!assetURL) return;


  event.respondWith(

    (async () => {

      const cache = await caches.open(
        CACHE_NAME
      );

      // Dùng bộ file đã cài đặt của phiên bản.

      const cached = await cache.match(
        assetURL
      );

      if (cached) return cached;


      // Không tải riêng file từ phiên bản khác
      // nếu cache hiện tại bị thiếu hoặc hỏng.

      return new Response(

        'Bo dem ung dung khong day du. ' +
        'Can cai dat lai phien ban.',

        {

          status: 503,

          headers: {
            'Content-Type':
              'text/plain; charset=utf-8'
          }

        }

      );

    })()

  );

});
