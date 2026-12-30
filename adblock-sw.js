/* ==========================================================================
   TAGEP TV • SERVİS ÇALIŞANI AĞ KATMANI REKLAM VE İZLEYİCİ ENGELLEYİCİ (SW)
   Tüm reklam, izleme pikseli, telemetri ve açılır reklam ağlarını 204 ile keser.
   ========================================================================== */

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

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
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
  }
});
