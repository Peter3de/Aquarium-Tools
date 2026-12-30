const CACHE = 'reef-tools-v51';
const CORE = [
  './',
  './index.html',
  './reef-tools.html',
  './reef-water-tracker.html',
  './reef-water-chemistry.html',
  './reef-coral-guide.html',
  './reef-coral-planner.html',
  './reef-fish-guide.html',
  './reef-fish-health.html',
  './reef-invert-guide.html',
  './reef-shark-guide.html',
  './reef-octopus-guide.html',
  './reef-eel-guide.html',
  './reef-specialist-animals.html',\n  './reef-equipment-guide.html',
  './reef-data-transfer.html',
  './reef-data-transfer-core.js',
  './reef-storage-core.js',
  './how-to-use.html',
  './manifest.json',
  './pwa-register.js',
  './reef-calculation-engine.js',
  './reef-calculation-tests.js',
  './reef-par-sources.json',
  './reef-chemistry-sources.json',
  './reef-content-review.json',
  './fonts/Figtree.ttf',
  './fonts/BricolageGrotesque.ttf',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './reef-theme.css',
];

async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.all(CORE.map(async (url) => {
    try {
      const res = await fetch(url, { cache: 'reload' });
      if (res.ok) await cache.put(url, res);
    } catch (e) {
      // A missing or unreachable file should not stop the others from caching.
    }
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((r) => r || caches.match('./index.html') || caches.match('./'))
      )
  );
});
