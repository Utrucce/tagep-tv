/* ==========================================================================
   TAGEP TV • REKLAM ENGELLEYİCİ + İNTERNETSİZ ÇEVRİMDIŞI KULLANIM SERVİS ÇALIŞANI
   1) Reklam, izleyici ve açılır pencere ağlarını 204 ile keser.
   2) Temel site dosyalarını çevrimdışı (elektrik/şebeke kesintisi) için önbelleğe alır.
   ========================================================================== */

const OFFLINE_CACHE_NAME = 'tagep-tv-offline-v6';
const CORE_OFFLINE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=20261231h',
  './app.js?v=20261231h',
  './games.js?v=20261231h',
  './vendor/GLTFLoader.js',
  './models/ev_ve_canta.glb?v=20261231h',
  './models/yangin_sahnesi.glb?v=20261231h',
  './models/ilkyardim_istasyon.glb?v=20261231h',
  './models/kurtarma_saha.glb?v=20261231h',
  './quiz-bank.json?v=20261231d',
  './turkey-border.json?v=20261231f',
  './manifest.webmanifest',
  './tagep-logo.png',
  './tagep-logo-hd.png',
  './favicon.ico',
  './favicon-32.png',
  './favicon-192.png'
];

const AD_BLOCK_PATTERNS = [
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'adservice.google.',
  'pagead2.googlesyndication.com',
  'google-analytics.com',
  'googletagmanager.com',
  'googletagservices.com',
  'adsystem.com',
  'adnxs.com',
  'adsrvr.org',
  'criteo.com',
  'criteo.net',
  'taboola.com',
  'outbrain.com',
  'moatads.com',
  'scorecardresearch.com',
  'quantserve.com',
  'rubiconproject.com',
  'pubmatic.com',
  'openx.net',
  'casalemedia.com',
  'smartadserver.com',
  'advertising.com',
  'popads.net',
  'popcash.net',
  'propellerads.com',
  'exoclick.com',
  'juicyads.com',
  'adsterra.com',
  'mgid.com',
  'revcontent.com',
  'zedo.com',
  'adform.net',
  'teads.tv',
  'spotxchange.com',
  'innovid.com',
  'fwmrm.net',
  '2mdn.net',
  'imasdk.googleapis.com',
  'connect.facebook.net',
  'analytics.tiktok.com',
  'ads-twitter.com',
  'bat.bing.com',
  'mc.yandex.ru',
  'hotjar.com',
  'clarity.ms',
  '/pagead/',
  '/ptracking',
  '/api/stats/ads',
  '/api/stats/qoe?adformat',
  '/get_midroll_info',
  '/ad_data_204',
  '/pcs/activeview'
];

function isBlockedAdRequest(urlStr) {
  const lower = String(urlStr || '').toLowerCase();
  for (let i = 0; i < AD_BLOCK_PATTERNS.length; i++) {
    if (lower.includes(AD_BLOCK_PATTERNS[i])) return true;
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(OFFLINE_CACHE_NAME).then((cache) => cache.addAll(CORE_OFFLINE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== OFFLINE_CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const reqUrl = event.request.url;
  if (isBlockedAdRequest(reqUrl)) {
    event.respondWith(
      new Response('', {
        status: 204,
        statusText: 'Blocked by TAGEP AdShield'
      })
    );
    self.clients.matchAll({ includeUncontrolled: true }).then((clients) => {
      clients.forEach((client) => {
        client.postMessage({ type: 'TAGEP_AD_BLOCKED', url: reqUrl });
      });
    });
    return;
  }

  // Aynı kaynaklı GET isteklerinde ağ öncelikli + çevrimdışı önbellek desteği
  const urlObj = new URL(reqUrl);
  if (event.request.method === 'GET' && urlObj.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(OFFLINE_CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
    );
  }
});
