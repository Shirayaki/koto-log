/* eslint-disable no-restricted-globals */

// Create React App 5 injects the production asset list into this placeholder.
const PRECACHE_URLS = self.__WB_MANIFEST.map(({ url }) =>
  new URL(url, self.location.href).toString()
);

// App images to cache for offline use.
const IMAGE_URLS = [
  '/SVG/日記を書く.svg',
  '/SVG/icon-192.png',
  '/SVG/ダッシュボード.svg',
  '/SVG/知識DB.svg',
  '/SVG/検索・フィルター.svg',
  '/SVG/koto_log.svg',
  '/SVG/日記一覧.svg',
  '/SVG/logo.svg',
  '/SVG/icon-512.png',
].map((path) => new URL(path, self.location.href).toString());

const CACHE_NAME = 'koto-log-precache-v2';

const APP_SHELL_URL = new URL('index.html', self.registration.scope).toString();

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([...PRECACHE_URLS, ...IMAGE_URLS])
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith('koto-log-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') {
    return;
  }

  const requestUrl = new URL(request.url);

  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedAppShell = await caches.match(APP_SHELL_URL);
        if (cachedAppShell) {
          return cachedAppShell;
        }
        throw new Error('The app shell is not available offline.');
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => cachedResponse || fetch(request))
  );
});