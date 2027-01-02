const CACHE = 'reef-tools-v67';

// A release is activated only after every core page and asset is cached.
// If any required file is unavailable, the new cache is discarded and the
// previous worker remains active. Browser-stored aquarium data is not touched.
const CORE = [
  './index.html','./reef-tools.html','./reef-beginners-guide.html','./reef-glossary.html',
  './reef-water-tracker.html','./reef-water-chemistry.html','./reef-coral-guide.html',
  './reef-coral-planner.html','./reef-fish-guide.html','./reef-fish-health.html',
  './reef-invert-guide.html','./reef-pests.html','./reef-specialist-animals.html',
  './reef-equipment-guide.html','./reef-data-transfer.html','./reef-shark-guide.html',
  './reef-octopus-guide.html','./reef-eel-guide.html','./how-to-use.html',
  './manifest.json','./pwa-register.js','./reef-global-search.js',
  './reef-calculation-engine.js','./reef-calculation-tests.js','./reef-data-transfer-core.js',
  './reef-storage-core.js','./reef-par-sources.json','./reef-chemistry-sources.json',
  './reef-content-review.json','./reef-theme.css','./fonts/Figtree.ttf',
  './fonts/BricolageGrotesque.ttf','./icons/icon-192.png','./icons/icon-512.png',
  './icons/icon-512-maskable.png','./icons/apple-touch-icon.png'
];

async function precache() {
  const cache = await caches.open(CACHE);
  try {
    await cache.addAll(CORE.map((url) => new Request(url, { cache: 'reload' })));
  } catch (error) {
    await caches.delete(CACHE);
    throw error;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('reef-tools-') && key !== CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        event.waitUntil(
          caches.open(CACHE)
            .then((cache) => cache.put(request, response.clone()))
            .catch(() => {})
        );
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return (await caches.match('./index.html')) || Response.error();
      }
      return Response.error();
    }
  })());
});
