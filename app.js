/* ==========================================================================
   TAGEP TV • TÜRKİYE AFET GÖNÜLLÜLERİ EĞİTİM PLATFORMU
   YouTube Kanalı (@ismetmacit7776) 7/24 Yayın Akışı, 3D Seriler, Afet Rehberi & KVKK Motoru
   ========================================================================== */

const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@ismetmacit7776';
const YOUTUBE_CHANNEL_ID = 'UCfxlJtMpSaO0O7GMxyj0a_g';
const PRIVACY_STORAGE_KEY = 'tagep_tv_privacy_v1';
const KIT_STORAGE_KEY = 'tagep_tv_emergency_kit_v1';
const KIT_META_STORAGE_KEY = 'tagep_tv_emergency_kit_meta_v2';

// ==========================================================================
// TAGEP 5 KATMANLI GÜÇLÜ REKLAM, İZLEYİCİ VE AÇILIR PENCERE ENGELLEYİCİ MOTORU
// ==========================================================================
const TAGEP_AD_SHIELD = (() => {
  const BLOCKED_PATTERNS = [
    'doubleclick.net', 'googlesyndication.com', 'googleadservices.com',
    'adservice.google.', 'pagead2.googlesyndication.com', 'google-analytics.com',
    'googletagmanager.com', 'googletagservices.com', 'imasdk.googleapis.com',
    '2mdn.net', 'adsystem.com', 'adnxs.com', 'adsrvr.org', 'criteo.com',
    'criteo.net', 'taboola.com', 'outbrain.com', 'moatads.com',
    'scorecardresearch.com', 'quantserve.com', 'rubiconproject.com',
    'pubmatic.com', 'openx.net', 'casalemedia.com', 'smartadserver.com',
    'advertising.com', 'popads.net', 'popcash.net', 'propellerads.com',
    'exoclick.com', 'juicyads.com', 'adsterra.com', 'mgid.com',
    'revcontent.com', 'zedo.com', 'adform.net', 'teads.tv', 'spotxchange.com',
    'innovid.com', 'fwmrm.net', 'connect.facebook.net', 'analytics.tiktok.com',
    'ads-twitter.com', 'bat.bing.com', 'mc.yandex.ru', 'hotjar.com',
    'clarity.ms', '/pagead/', '/ptracking', '/api/stats/ads',
    '/get_midroll_info', '/ad_data_204', '/pcs/activeview'
  ];

  const AD_DOM_SELECTOR = [
    'ins.adsbygoogle', '[id^="google_ads_"]', '[id*="div-gpt-ad"]',
    '[class*="adsbygoogle"]', '[data-ad-client]', '[data-ad-slot]',
    'iframe[src*="doubleclick"]', 'iframe[src*="googlesyndication"]',
    'iframe[src*="googleadservices"]', 'iframe[src*="taboola"]',
    'iframe[src*="outbrain"]', 'iframe[src*="popads"]',
    'script[src*="googlesyndication"]', 'script[src*="doubleclick"]',
    'script[src*="googletagmanager"]', 'script[src*="google-analytics"]'
  ].join(',');

  let blockedCount = 0;
  let allowShareWindowUntil = 0;

  function isEnabled() {
    return typeof privacyPrefs === 'undefined' || privacyPrefs.strictAdBlock !== false;
  }

  function matchesAdUrl(url) {
    if (!url) return false;
    const s = String(url).toLowerCase();
    for (let i = 0; i < BLOCKED_PATTERNS.length; i++) {
      if (s.includes(BLOCKED_PATTERNS[i])) return true;
    }
    return false;
  }

  function recordBlock() {
    blockedCount++;
    const badge = document.getElementById('adShieldStatsBadge');
    if (badge) {
      badge.textContent = blockedCount > 0
        ? `${BLOCKED_PATTERNS.length}+ Ağ Kilitli • ${blockedCount} Engellendi`
        : `${BLOCKED_PATTERNS.length}+ Reklam Ağı Kilitli`;
    }
  }

  // 1. fetch() Ağ Duvarı
  if (typeof window.fetch === 'function') {
    const origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      const reqUrl = typeof input === 'string' ? input : (input && input.url) || '';
      if (isEnabled() && matchesAdUrl(reqUrl)) {
        recordBlock();
        return Promise.resolve(new Response('', { status: 204, statusText: 'Blocked by TAGEP AdShield' }));
      }
      return origFetch(input, init);
    };
  }

  // 2. XMLHttpRequest Ağ Duvarı
  if (window.XMLHttpRequest) {
    const origOpen = XMLHttpRequest.prototype.open;
    const origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url, ...rest) {
      this.__tagepBlocked = isEnabled() && matchesAdUrl(url);
      if (this.__tagepBlocked) {
        recordBlock();
        return origOpen.call(this, method, 'data:text/plain,', ...rest);
      }
      return origOpen.call(this, method, url, ...rest);
    };
    XMLHttpRequest.prototype.send = function (body) {
      if (this.__tagepBlocked) return;
      return origSend.call(this, body);
    };
  }

  // 3. navigator.sendBeacon İzleme Pikseli Duvarı
  if (navigator.sendBeacon) {
    const origBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (url, data) {
      if (isEnabled() && matchesAdUrl(url)) {
        recordBlock();
        return true;
      }
      return origBeacon(url, data);
    };
  }

  // 4. Açılır Reklam Penceresi (window.open Pop-up / Pop-under) Kalkanı
  if (typeof window.open === 'function') {
    const origWinOpen = window.open.bind(window);
    window.open = function (url, target, features) {
      const u = String(url || '');
      if (isEnabled()) {
        const isTrustedShare = Date.now() < allowShareWindowUntil && u.startsWith('https://wa.me/');
        if (!isTrustedShare || matchesAdUrl(u)) {
          recordBlock();
          return null;
        }
      }
      return origWinOpen(url, target, features);
    };
  }

  // 5. CSP İhlal Sayacı + Canlı DOM Reklam Kazıyıcı + Servis Çalışanı Kaydı
  window.addEventListener('securitypolicyviolation', () => {
    recordBlock();
  });

  function scrubAdNodes(root = document) {
    if (!isEnabled() || !root.querySelectorAll) return;
    const nodes = root.querySelectorAll(AD_DOM_SELECTOR);
    nodes.forEach((node) => {
      node.remove();
      recordBlock();
    });
  }

  function initDomObserverAndServiceWorker() {
    scrubAdNodes(document);
    if (window.MutationObserver && document.documentElement) {
      const obs = new MutationObserver((mutations) => {
        if (!isEnabled()) return;
        for (const m of mutations) {
          for (const n of m.addedNodes) {
            if (n && n.nodeType === 1) {
              if (n.matches && n.matches(AD_DOM_SELECTOR)) {
                n.remove();
                recordBlock();
              } else {
                const src = n.getAttribute && (n.getAttribute('src') || n.getAttribute('href'));
                if (src && matchesAdUrl(src)) {
                  n.remove();
                  recordBlock();
                } else {
                  scrubAdNodes(n);
                }
              }
            }
          }
        }
      });
      obs.observe(document.documentElement, { childList: true, subtree: true });
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('adblock-sw.js').catch(() => {});
      navigator.serviceWorker.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'TAGEP_AD_BLOCKED') {
          recordBlock();
        }
      });
    }
  }

  return {
    init: initDomObserverAndServiceWorker,
    permitTrustedSharePopup: () => { allowShareWindowUntil = Date.now() + 2500; },
    refreshBadge: () => {
      const badge = document.getElementById('adShieldStatsBadge');
      if (badge) {
        badge.textContent = blockedCount > 0
          ? `${BLOCKED_PATTERNS.length}+ Ağ Kilitli • ${blockedCount} Engellendi`
          : `${BLOCKED_PATTERNS.length}+ Reklam Ağı Kilitli`;
      }
    }
  };
})();

// @ismetmacit7776 Resmi YouTube Kanalındaki Doğrulanmış Tüm Eğitim Videoları & Saha Tatbikatları
const CHANNEL_VIDEOS = [
  // 1. İLK YARDIM EĞİTİM SERİSİ
  {
    id: 'FxiSkU2YUOE',
    title: 'Afetlerde İlkyardım Bilinçlendirme Eğitimi',
    instructor: 'Eğitmen: Ayşe Sude Yazıcı',
    category: 'ilkyardim',
    categoryLabel: 'İlk Yardım Akademisi',
    kind: 'video',
    duration: '53:33',
    durationSec: 3213,
    published: '2026-05-09',
    desc: 'Deprem, yangın ve afet anlarında yaralılara yaklaşım, olay yeri güvenliği, triyaj ve hayat kurtaran temel ilk yardım uygulamaları.'
  },
  {
    id: 'msIWpKmJwVQ',
    title: 'Kırık, Çıkık, Burkulma ve Zehirlenme Bilinçlendirme Eğitimi',
    instructor: 'Eğitmen: Ayşe Sude Yazıcı',
    category: 'ilkyardim',
    categoryLabel: 'İlk Yardım Akademisi',
    kind: 'video',
    duration: '45:10',
    durationSec: 2710,
    published: '2026-05-03',
    desc: 'Kas-iskelet sistemi travmalarında sabitleme (atel) yöntemleri ile solunum, sindirim ve cilt yoluyla zehirlenmelerde doğru ilk müdahale.'
  },
  {
    id: 'xNBdP2FajcE',
    title: 'Elektrik Çarpması ve Kalp Krizi Bilinçlendirme Eğitimi',
    instructor: 'Eğitmen: Ayşe Sude Yazıcı',
    category: 'ilkyardim',
    categoryLabel: 'İlk Yardım Akademisi',
    kind: 'video',
    duration: '37:14',
    durationSec: 2234,
    published: '2026-04-25',
    desc: 'Elektrik akımına kapılmalarda güvenli müdahale sırası, kalp krizi belirtilerini erken tanıma ve temel yaşam desteği protokolü.'
  },
  {
    id: 'etXQqGQWntg',
    title: 'Kanamalar ve Yaralanmalar Bilinçlendirme Eğitimi',
    instructor: 'Eğitmen: Ayşe Sude Yazıcı',
    category: 'ilkyardim',
    categoryLabel: 'İlk Yardım Akademisi',
    kind: 'video',
    duration: '47:21',
    durationSec: 2841,
    published: '2026-04-12',
    desc: 'Dış ve iç kanamalarda bası noktaları, turnike uygulama kriterleri, şok pozisyonu ve delici/kesici yaralanmalarda ilk yardım.'
  },
  {
    id: 'NAW1-wsKz8A',
    title: 'İlkyardım Genel Bilgilendirme Eğitimi',
    instructor: 'Eğitmen: Ayşe Sude Yazıcı',
    category: 'ilkyardim',
    categoryLabel: 'İlk Yardım Akademisi',
    kind: 'video',
    duration: '1:15:38',
    durationSec: 4538,
    published: '2026-03-29',
    desc: 'İlk yardımın temel ilkeleri (Koruma, Bildirme, Kurtarma), 112 çağrı yönetimi, bilinç kontrolü ve tam solunum yolu tıkanıklığına müdahale — karına bası uygulaması (Heimlich Manevrası).'
  },

  // 2. YANGIN GÜVENLİĞİ, LPG & DOĞALGAZ SERİSİ
  {
    id: 'PFTzl0MpGTM',
    title: 'Yangın Yerindeki Tehlikeler: LPG ve Doğalgaz Güvenliği',
    instructor: 'İsmet MACİT',
    category: 'yangin',
    categoryLabel: 'Yangın & Gaz Güvenliği',
    kind: 'video',
    duration: '42:00',
    durationSec: 2520,
    published: '2026-09-20',
    desc: 'LPG ve doğalgaz sızıntılarında parlama-patlama riskleri, gaz özelliklerine göre tahliye, vana kesme ve güvenli müdahale esasları.'
  },
  {
    id: 'Tf3tlg3OreI',
    title: 'Yangın ve Türleri — Yanma Kimyası ve Yangın Sınıfları',
    instructor: 'İsmet MACİT',
    category: 'yangin',
    categoryLabel: 'Yangın & Gaz Güvenliği',
    kind: 'video',
    duration: '38:45',
    durationSec: 2325,
    published: '2026-09-19',
    desc: 'A, B, C, D ve F sınıfı yangınların özellikleri, yangın üçgeni ve her yangın türünde kullanılması/kullanılmaması gereken söndürücüler.'
  },
  {
    id: 'WLp7lRcKpKc',
    title: 'Yangına Bilinçli ve Etkili Müdahalenin Önemi',
    instructor: 'İsmet MACİT',
    category: 'yangin',
    categoryLabel: 'Yangın & Gaz Güvenliği',
    kind: 'video',
    duration: '40:20',
    durationSec: 2420,
    published: '2026-09-19',
    desc: 'Başlangıç aşamasındaki yangınlara doğru ekipman ve soğukkanlılıkla müdahale ederek felaketlerin önlenmesi.'
  },
  {
    id: '3lAWsyp3FMM',
    title: 'CO₂ ile Gaz ve Sıvı Yangınları Nasıl Söndürülür? | Uygulamalı Eğitim',
    instructor: 'İsmet MACİT',
    category: 'yangin',
    categoryLabel: 'Yangın & Gaz Güvenliği',
    kind: 'short',
    duration: '0:31',
    durationSec: 31,
    published: '2025-05-21',
    desc: 'Karbondioksitli (CO₂) yangın söndürme tüpüyle gaz ve akaryakıt yangınlarına rüzgâr arkaya alınarak doğru açı ve mesafeden müdahale.'
  },

  // 3. KENTSEL AFET, METRO, ASANSÖR & ARAMA KURTARMA SERİSİ
  {
    id: 'Nhuy-clNnSY',
    title: 'Metro ve Tünel Olayları Bilinçlendirme Eğitimi',
    instructor: 'İsmet MACİT',
    category: 'arama-kurtarma',
    categoryLabel: 'Kentsel Afet & Kurtarma',
    kind: 'video',
    duration: '1:12:56',
    durationSec: 4376,
    published: '2026-02-01',
    desc: 'Raylı sistemler, metro hatları ve karayolu tünellerinde duman, yangın ve enerji kesintisi anında hayati tahliye prosedürleri.'
  },
  {
    id: 'xUE8g4PbBgk',
    title: 'Asansör Bilinçlendirme ve Güvenli Kurtarma Eğitimi',
    instructor: 'İsmet MACİT',
    category: 'arama-kurtarma',
    categoryLabel: 'Kentsel Afet & Kurtarma',
    kind: 'video',
    duration: '54:37',
    durationSec: 3277,
    published: '2026-01-17',
    desc: 'Asansörde mahsur kalma durumunda yolcuların ve bina görevlilerinin yapmaması gereken ölümcül hatalar ile güvenli kurtarma adımları.'
  },
  {
    id: '4xO_EVoqcTA',
    title: 'Hayvan Kurtarma Bilinçlendirme Eğitimi',
    instructor: 'İsmet MACİT',
    category: 'arama-kurtarma',
    categoryLabel: 'Kentsel Afet & Kurtarma',
    kind: 'video',
    duration: '1:00:48',
    durationSec: 3648,
    published: '2026-01-11',
    desc: 'Afetlerde ve kentsel acil durumlarda kedi, köpek ve diğer hayvanlara zarar vermeden güvenli yaklaşım ve teknik kurtarma yöntemleri.'
  },
  {
    id: 'RNx01qmksI8',
    title: 'Acil Durum Olayları ve Afetlerde (Deprem, Yangın, Sel, Çığ) Başarılı Olmanın Temel Unsurları',
    instructor: 'İsmet MACİT',
    category: 'arama-kurtarma',
    categoryLabel: 'Kentsel Afet & Kurtarma',
    kind: 'video',
    duration: '41:18',
    durationSec: 2478,
    published: '2025-03-03',
    desc: 'Deprem, yangın, sel ve çığ gibi çoklu afet senaryolarında kriz yönetimi, koordinasyon, hazırlık ve doğru karar alma ilkeleri.'
  },
  {
    id: 'U25hDmFqblY',
    title: 'Temel İtfaiye Eğitimi, Kentsel & Doğada Arama Kurtarma ve KBRN Saha Uygulaması',
    instructor: 'İsmet MACİT',
    category: 'arama-kurtarma',
    categoryLabel: 'Kentsel Afet & Kurtarma',
    kind: 'video',
    duration: '1:48',
    durationSec: 108,
    published: '2025-11-26',
    desc: 'Kentsel ve doğada arama kurtarma, KBRN farkındalığı, kurtarma araçları ve yangınla mücadele saha eğitim özeti.'
  },
  {
    id: '05Snf0iV5_I',
    title: 'İstanbul İtfaiyesi Okul Tatbikatı ve Afet Eğitiminin Genel Amaçları',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'video',
    duration: '18:23',
    durationSec: 1103,
    published: '2016-03-08',
    desc: 'Okullarda deprem ve yangın tahliye tatbikatının planlanması, öğrenci-öğretmen koordinasyonu ve toplanma alanı uygulaması.'
  },

  // 4. TV YAYINLARI, SIĞINAK & RÖPORTAJLAR
  {
    id: 'IEZA-aiIZL4',
    title: 'İsmet MACİT ile Röportaj | Afet Yönetimi, İtfaiyecilik ve Hayat Kurtaran Tedbirler',
    instructor: 'İsmet MACİT',
    category: 'roportaj',
    categoryLabel: 'TV Yayınları & Söyleşi',
    kind: 'video',
    duration: '7:10',
    durationSec: 430,
    published: '2025-09-19',
    desc: 'Türkiye’de afet yönetimi bilinci, itfaiyecilik tecrübeleri ve her vatandaşın bilmesi gereken temel güvenlik tedbirleri üzerine söyleşi.'
  },
  {
    id: 'x0a9wLB20a8',
    title: 'Haber 24 Özel Yayını — Sığınaklar ve Acil Durum Hazırlığı',
    instructor: 'İsmet MACİT',
    category: 'roportaj',
    categoryLabel: 'TV Yayınları & Söyleşi',
    kind: 'video',
    duration: '5:41',
    durationSec: 341,
    published: '2025-11-09',
    desc: 'Binalarda sığınak standartları, afet ve olağanüstü durumlarda sığınak kullanımı ve toplumsal hazırlık değerlendirmesi.'
  },
  {
    id: 'jtbhw0buJRA',
    title: 'Haber 24 Canlı Yayın — Otel & Bina Yangın Güvenliği Değerlendirmesi',
    instructor: 'İsmet MACİT',
    category: 'roportaj',
    categoryLabel: 'TV Yayınları & Söyleşi',
    kind: 'video',
    duration: '4:14',
    durationSec: 254,
    published: '2025-02-02',
    desc: 'Konaklama tesisleri ve yüksek yapılarda yangın merdiveni, algılama sistemleri ve hayat kurtaran denetim önlemleri.'
  },

  // 5. DİKEY SAHA TATBİKATLARI & KISA KESİTLER (9:16 SHORTS)
  {
    id: 'X4Gu50ggMT0',
    title: 'Tahliye Tatbikatı Saha Uygulaması — Teknopark Gebze',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '0:51',
    durationSec: 51,
    published: '2026-07-12',
    desc: 'Teknopark Gebze yerleşkesinde gerçekleştirilen acil durum bina tahliyesi ve itfaiye saha koordinasyonu tatbikatı.'
  },
  {
    id: 'vxSgDRXMYWQ',
    title: 'Acil Durum Ekipleri Eğitimi — Arama, Kurtarma, Tahliye ve Koruma',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '0:48',
    durationSec: 48,
    published: '2026-07-12',
    desc: 'Kurumsal acil durum söndürme, kurtarma, koruma ve ilk yardım ekiplerinin uygulamalı saha eğitimi.'
  },
  {
    id: 'GIN7nvwA0JU',
    title: 'Yangın Tatbikatı ve Acil Durum Ekipleri Tahliye Uygulaması',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '0:52',
    durationSec: 52,
    published: '2025-04-29',
    desc: 'Saha koşullarında duman altında tahliye ve açık alan yangın söndürme tatbikatı.'
  },
  {
    id: 'Yb_Pc-x4mqY',
    title: 'Yangınla Mücadelede Ekip Çalışması ve Hortum İlerletme',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '1:02',
    durationSec: 62,
    published: '2025-05-21',
    desc: 'Basınçlı yangın lansı kullanımında ekip uyumu, güvenlik mesafesi ve koordineli müdahale.'
  },
  {
    id: 'rxISrUk2zXM',
    title: '“Yangına Su Değil, Bilinç Lazım! Bilinçsizliğin Ateşi Herkesi Yakıyor”',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '0:58',
    durationSec: 58,
    published: '2025-03-03',
    desc: 'Yanlış müdahalenin yangını nasıl büyüttüğünü gösteren çarpıcı farkındalık kesiti.'
  },
  {
    id: 'UZ8itHF0Qqw',
    title: 'Uluslararası İtfaiye Ziyaretleri ve Mesleki Saha Çalışmaları',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '0:35',
    durationSec: 35,
    published: '2025-05-26',
    desc: 'Farklı ülkelerdeki itfaiye teşkilatları, araç donanımları ve uluslararası arama-kurtarma bilgi paylaşımı.'
  },
  {
    id: 'MHVUqh_Afj4',
    title: 'Acil Durum Saha Koordinasyonu ve Uygulama Kesiti',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '0:43',
    durationSec: 43,
    published: '2025-11-19',
    desc: 'Gönüllü ve kurumsal ekiplerin saha hazırlık uygulaması.'
  },
  {
    id: '-5Yf6hfelZ8',
    title: 'İtfaiye Saha Müdahale Arşiv Kesiti',
    instructor: 'İsmet MACİT',
    category: 'tatbikat',
    categoryLabel: 'Saha Tatbikatları',
    kind: 'short',
    duration: '0:30',
    durationSec: 30,
    published: '2016-03-03',
    desc: 'Saha eğitim arşivinden uygulamalı müdahale kaydı.'
  }
];

// 3D COVERFLOW EĞİTİM SERİLERİ TANIMLARI
const TRAINING_SERIES = [
  {
    slug: 'ilkyardim',
    eyebrow: 'SERİ 01 • TEMEL SAĞLIK & HAYAT KURTARMA',
    title: 'Afetlerde İlk Yardım Akademisi',
    subtitle: 'Eğitmen Ayşe Sude Yazıcı anlatımıyla afetlerde ilk yardım, kanamalar, kırık-çıkık-burkulmalar, elektrik çarpması, kalp krizi ve temel yaşam desteği dersleri.',
    coverVideoId: 'FxiSkU2YUOE',
    filterFn: (v) => v.category === 'ilkyardim'
  },
  {
    slug: 'arama-kurtarma',
    eyebrow: 'SERİ 02 • KRİZ YÖNETİMİ & TEKNİK KURTARMA',
    title: 'Kentsel Afet, Metro, Asansör & Kurtarma',
    subtitle: 'Deprem, sel ve çığda başarı unsurları; metro ve tünel yangınları, asansör güvenliği, KBRN ve hayvan kurtarma uzmanlık eğitimleri.',
    coverVideoId: 'Nhuy-clNnSY',
    filterFn: (v) => v.category === 'arama-kurtarma'
  },
  {
    slug: 'yangin',
    eyebrow: 'SERİ 03 • İTFAİYECİLİK & GAZ GÜVENLİĞİ',
    title: 'Yangın Türleri, LPG & Bilinçli Müdahale',
    subtitle: 'Yangın sınıfları, ev ve sanayide LPG/doğalgaz tehlikeleri, CO₂ söndürücü kullanımı ve yangına ilk müdahale teknikleri.',
    coverVideoId: 'PFTzl0MpGTM',
    filterFn: (v) => v.category === 'yangin'
  },
  {
    slug: 'tatbikat',
    eyebrow: 'SERİ 04 • UYGULAMALI SAHA EĞİTİMLERİ',
    title: 'Tahliye & Acil Durum Saha Tatbikatları',
    subtitle: 'Okul, teknopark ve sanayi tesislerinde gerçek zamanlı tahliye, ekip çalışması ve yangın söndürme tatbikatları.',
    coverVideoId: '05Snf0iV5_I',
    filterFn: (v) => v.category === 'tatbikat'
  },
  {
    slug: 'roportaj',
    eyebrow: 'SERİ 05 • KAMUOYU BİLİNÇLENDİRME',
    title: 'TV Yayınları, Sığınak & Uzman Söyleşileri',
    subtitle: 'İsmet Macit’in televizyon yayınlarında paylaştığı sığınak standartları, bina yangın güvenliği ve afet bilinci değerlendirmeleri.',
    coverVideoId: 'IEZA-aiIZL4',
    filterFn: (v) => v.category === 'roportaj'
  }
];

// 7/24 DÖNGÜSEL CANLI TV KUŞAĞI LİSTESİ (UZUN EĞİTİMLER + SAHA KUŞAKLARI)
let BROADCAST_ROTATION = CHANNEL_VIDEOS.filter(v => v.kind === 'video');

// HIZLI AFET VE İLK YARDIM BİLGİ TESTİ SORULARI
const READINESS_QUIZ_QUESTIONS = [
  {
    q: '1. Deprem sarsıntısı başladığı anda bina içindeyseniz yapılması gereken en doğru hareket nedir?',
    options: [
      'Merdivenlere veya asansöre koşarak binadan çıkmaya çalışmak',
      'Sağlam bir nesnenin yanında ÇÖK – KAPAN – TUTUN pozisyonu almak',
      'Balkona çıkıp aşağı atlamak'
    ],
    correct: 1,
    note: 'Sarsıntı sırasında merdivenler ve asansörler en riskli alanlardır; baş ve boyun korunarak ÇÖK-KAPAN-TUTUN uygulanmalıdır.'
  },
  {
    q: '2. Yetişkin bir kişide Temel Yaşam Desteği (Kalp Masajı / Suni Solunum) oranı kaçtır?',
    options: [
      '15 göğüs basısı / 1 suni solunum',
      '30 göğüs basısı / 2 suni solunum',
      '10 göğüs basısı / 5 suni solunum'
    ],
    correct: 1,
    note: 'Yetişkinlerde dakikada 100-120 bası hızıyla 30 göğüs basısı ve 2 kurtarıcı soluk uygulanır.'
  },
  {
    q: '3. Mutfakta kızgın yağ (F sınıfı) tutuştuğunda kesinlikle yapılmaması gereken müdahale hangisidir?',
    options: [
      'Ocağın gaz/elektrik kaynağını kapatmak',
      'Islak bez veya kapakla oksijen temasını kesmek',
      'Alevin üzerine doğrudan su dökmek'
    ],
    correct: 2,
    note: 'Kızgın yağ yangınına su dökmek parlama ve alev topu oluşturur! Oksijen teması yanmaz örtü veya kapakla kesilmelidir.'
  },
  {
    q: '4. Evde yoğun doğalgaz veya LPG kokusu aldığınızda ilk yapmanız gerekenler nelerdir?',
    options: [
      'Elektrik düğmelerine dokunmadan vanayı kapatıp pencereleri açarak ortamı terk etmek',
      'Işığı açıp çakmakla kaçak yerini kontrol etmek',
      'Aspiratörü çalıştırıp içeride beklemek'
    ],
    correct: 0,
    note: 'Elektrik anahtarları ve cihazlar kıvılcım üretebilir; hiçbir düğmeye dokunulmadan gaz vanası kapatılıp doğal havalandırma sağlanmalıdır.'
  },
  {
    q: '5. Türkiye’de ambulans, itfaiye, AFAD, polis ve jandarma için tek acil çağrı numarası kaçtır?',
    options: [
      '155',
      '110',
      '112'
    ],
    correct: 2,
    note: 'Tüm acil yardım birimleri 112 Tek Acil Çağrı Merkezi çatısı altında birleştirilmiştir.'
  },
  {
    q: '6. Bilinci açık bir kişide nefes borusu tamamen tıkandığında (konuşamıyor, öksüremiyor ve nefes alamıyorsa) hangi ilk yardım uygulaması yapılır?',
    options: [
      'Su içirmeye çalışıp sırtüstü yatırmak',
      'Karına bası uygulaması (Heimlich Manevrası)',
      'Ağzına körlemesine parmak sokup beklemek'
    ],
    correct: 1,
    note: 'Tam solunum yolu tıkanıklığında yabancı cismi basınçla çıkarmak için arkadan sarılarak karına bası uygulaması (Heimlich Manevrası) uygulanır.'
  }
];

// KAPSAMLI AFET VE ACİL DURUM ÇANTASI KATEGORİLERİ VE 64 MADDELİK ENVANTER
const EMERGENCY_KIT_CATEGORIES = [
  {
    id: 'su-gida',
    title: '1. Su ve Beslenme (Yaşam Desteği)',
    shortTitle: 'Su & Beslenme',
    iconHtml: '<i class="fa-solid fa-bottle-water" style="color:#38BDF8"></i>',
    desc: 'Afet sonrası şebeke suyu ve market erişimi kesildiğinde hayatta kalmayı sağlayan temel su ve bozulmayan yüksek enerjili besinler.'
  },
  {
    id: 'ilkyardim',
    title: '2. Hilalli İlk Yardım ve Tıbbi Malzemeler',
    shortTitle: 'İlk Yardım',
    iconHtml: '<svg class="ico-hilal-bag" style="color:#EF4444" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-hilal-bag"></use></svg>',
    desc: 'Yaralanma, kanama, kırık, yanık ve kronik hastalıklarda sağlık ekipleri ulaşana kadar hayat kurtaran tıbbi donanım.'
  },
  {
    id: 'enerji-haberlesme',
    title: '3. Aydınlatma, Haberleşme ve Enerji',
    shortTitle: 'Enerji & İletişim',
    iconHtml: '<i class="fa-solid fa-bolt" style="color:#F59E0B"></i>',
    desc: 'Elektrik ve baz istasyonu kesintilerinde karanlıkta güvenli hareket etmeyi, ses duyurmayı ve resmi AFAD duyurularını dinlemeyi sağlar.'
  },
  {
    id: 'barinma-giyim',
    title: '4. Barınma, Giyim ve Isı Koruması',
    shortTitle: 'Barınma & Giyim',
    iconHtml: '<i class="fa-solid fa-tent" style="color:#10B981"></i>',
    desc: 'Açık alanda gece soğuğu, yağmur ve vücut ısısı kaybı riskine karşı koruyucu giysi ve barınma malzemeleri.'
  },
  {
    id: 'arac-guvenlik',
    title: '5. Araç-Gereç, Teknik ve Enkaz Güvenliği',
    shortTitle: 'Teknik & Enkaz',
    iconHtml: '<i class="fa-solid fa-screwdriver-wrench" style="color:#A6C8E2"></i>',
    desc: 'Enkaz tozundan, kırık camlardan ve gaz kaçaklarından korunmak; tesisat vanalarını kapatmak ve acil onarım yapmak için teknik ekipmanlar.'
  },
  {
    id: 'hijyen',
    title: '6. Temizlik ve Sağlıklı Yaşam (Hijyen)',
    shortTitle: 'Hijyen',
    iconHtml: '<i class="fa-solid fa-pump-soap" style="color:#6EE7B7"></i>',
    desc: 'Afet sonrasında salgın hastalıkları ve enfeksiyonları önlemek için kişisel temizlik ve atık yalıtım malzemeleri.'
  },
  {
    id: 'evrak-plan',
    title: '7. Resmi Belgeler, Nakit ve Aile Afet Planı',
    shortTitle: 'Evrak & Plan',
    iconHtml: '<i class="fa-solid fa-file-shield" style="color:#FCD34D"></i>',
    desc: 'Kimlik tespiti, tıbbi geçmiş, mülkiyet hakları, nakit ihtiyacı ve aile bireylerinin afet sonrası buluşma planı.'
  },
  {
    id: 'ozel-gruplar',
    title: '8. Bebek, Yaşlı, Özel Gereksinim ve Can Dostlarımız',
    shortTitle: 'Özel Gruplar',
    iconHtml: '<i class="fa-solid fa-hands-holding-child" style="color:#F472B6"></i>',
    desc: 'Bebekler, küçük çocuklar, yaşlılar, engelli bireyler ve evcil hayvanlar için özel bakım ve yaşam malzemeleri.'
  }
];

const EMERGENCY_KIT_ITEMS = [
  // 1. SU VE BESLENME (9 MADDE)
  { id: 'water', cat: 'su-gida', prio: 'critical', dynamicQty: 'water', title: 'Kişi Başı Günlük En Az 4 Litre İçme ve Kullanım Suyu', detail: 'İçme ve temel temizlik için kapalı şişelerde su. Her 6 ayda bir tazelenmelidir.' },
  { id: 'water_purify', cat: 'su-gida', prio: 'essential', title: 'Su Arıtma Tabletleri veya Taşınabilir Pipet Arıtıcı', detail: 'Temiz içme suyu tükendiğinde şüpheli suları mikroplardan arındırmak için hayati yedek.' },
  { id: 'canned_food', cat: 'su-gida', prio: 'critical', dynamicQty: 'meals', title: 'Açma Halkalı Konserveler (Balık, Bakliyat, Sebze)', detail: 'Pişirme gerektirmeyen, doğrudan tüketilebilen uzun ömürlü konserve gıdalar.' },
  { id: 'energy_bars', cat: 'su-gida', prio: 'critical', title: 'Yüksek Enerjili Tahıl, Fıstık Ezmesi ve Besin Dilimleri', detail: 'Az yer kaplayan, yoğun enerji sağlayan ve susuzluğu artırmayan paketli besinler.' },
  { id: 'dried_nuts', cat: 'su-gida', prio: 'essential', title: 'Kuru Meyve ve Tuzsuz Kavrulmuş Kuruyemiş Paketleri', detail: 'Kuru kayısı, incir, üzüm, fındık, badem ve ceviz (tuzsuz olması su kaybını önler).' },
  { id: 'tahin_honey', cat: 'su-gida', prio: 'essential', title: 'Tek Kullanımlık Bal, Tahin-Pekmez ve Helva Paketleri', detail: 'Soğuk havalarda kan şekerini ve vücut direncini hızla yükselten geleneksel enerji kaynakları.' },
  { id: 'crackers', cat: 'su-gida', prio: 'essential', title: 'Tam Tahıllı Tuzsuz Bisküvi, Galeta ve Peksimet', detail: 'Uzun raf ömürlü, mideyi yormayan kuru tahıl desteği.' },
  { id: 'electrolyte', cat: 'su-gida', prio: 'essential', title: 'Sıvı-Mineral Dengesi Tozları ve Bitki/Meyve Çayları', detail: 'Su kaybı ve bitkinliğe karşı mineral desteği sağlayan tuz-şeker denge paketleri.' },
  { id: 'utensils_opener', cat: 'su-gida', prio: 'essential', title: 'Mekanik Konserve Açacağı, Kırılmaz Bardak ve Çatal-Kaşık', detail: 'Açma halkası kopan konserveler için sağlam metal açacak ve yeniden kullanılabilir kap-kacak.' },

  // 2. HİLALLİ İLK YARDIM VE TIBBİ MALZEMELER (12 MADDE)
  { id: 'firstaid_sterile', cat: 'ilkyardim', prio: 'critical', title: 'Steril Gazlı Bezler, Sargı Bezleri ve Esnek Bandaj', detail: 'Açık yaraları kapatmak, kanamaya tampon yapmak ve burkulmaları sabitlemek için farklı boylarda.' },
  { id: 'firstaid_tourniquet', cat: 'ilkyardim', prio: 'critical', title: 'Turnike Kayışı ve Üçgen Sargı Bezi', detail: 'Durdurulamayan uzuv kanamalarında hayat kurtaran turnike ve kırık kol askısı için üçgen bez.' },
  { id: 'firstaid_antiseptic', cat: 'ilkyardim', prio: 'critical', title: 'Mikrop Önleyici Solüsyon (Batikon) ve Alkollü Mendiller', detail: 'Yara çevresini enfeksiyondan korumak ve ilk müdahale öncesi temizlik sağlamak için.' },
  { id: 'firstaid_chronic', cat: 'ilkyardim', prio: 'critical', special: 'hasChronic', title: 'Düzenli Kullanılan Reçeteli İlaçların En Az 1 Haftalık Yedeği', detail: 'Tansiyon, şeker, kalp, tiroit, astım ve epilepsi ilaçları ile yazılı kullanım çizelgesi.' },
  { id: 'firstaid_pain', cat: 'ilkyardim', prio: 'essential', title: 'Ağrı Kesici, Ateş Düşürücü, İshal ve Mide Koruyucu İlaçlar', detail: 'Hekim/eczacı danışmanlığında hazırlanmış temel ilaçlar ve alerji hapı.' },
  { id: 'firstaid_plasters', cat: 'ilkyardim', prio: 'essential', title: 'Çeşitli Boylarda Yara Bandı, Tıbbi Bant ve Kesik Kapatma Bandı', detail: 'Küçük kesikler, ayakta su toplamaları ve pansuman sabitlemeleri için.' },
  { id: 'firstaid_burn', cat: 'ilkyardim', prio: 'essential', title: 'Yanık Örtüsü / Yanık Kremi ve Soğuk Uygulama Paketi', detail: 'Yangın veya sıcak sıvı temaslarında ilk müdahale ve şişlik/travma kontrolü için.' },
  { id: 'firstaid_gloves', cat: 'ilkyardim', prio: 'critical', title: 'En Az 5 Çift Tek Kullanımlık Koruyucu Muayene Eldiveni', detail: 'Yaralıya müdahale ederken hem ilk yardımcıyı hem yaralıyı bulaşıcı enfeksiyonlardan korur.' },
  { id: 'firstaid_scissors', cat: 'ilkyardim', prio: 'essential', title: 'Künt Uçlu Tıbbi Makas, Cımbız ve Çengelli İğneler', detail: 'Yaralının kıyafetini keserek açmak, kıymık/cam parçası çıkarmak ve sargı sabitlemek için.' },
  { id: 'firstaid_thermo', cat: 'ilkyardim', prio: 'essential', title: 'Sayısal Ateş Ölçer ve Yedek Pili', detail: 'Özellikle çocuklarda ve yaralılarda ateş veya vücut ısısı düşüşü takibi için kırılmaz ateş ölçer.' },
  { id: 'firstaid_eyewash', cat: 'ilkyardim', prio: 'essential', title: 'Tek Kullanımlık Göz Yıkama Sıvısı (Serum Fizyolojik)', detail: 'Enkaz tozu ve dumanın göze kaçması durumunda gözü güvenle yıkamak için steril tüpler.' },
  { id: 'firstaid_guide', cat: 'ilkyardim', prio: 'essential', title: 'Su Geçirmez Basılı Temel İlk Yardım Cep Rehberi', detail: 'Panik anında temel yaşam desteği, karına bası uygulaması (Heimlich Manevrası), kanama ve şok pozisyonlarını hatırlatan resimli kılavuz.' },

  // 3. AYDINLATMA, HABERLEŞME VE ENERJİ (8 MADDE)
  { id: 'whistle', cat: 'enerji-haberlesme', prio: 'critical', dynamicQty: 'persons', title: 'Boyun Askılı Yüksek Sesli Afet Düdüğü (Her Birey İçin)', detail: 'Enkaz altında veya karanlıkta bağırmak yerine en az nefesle uzak mesafeye ses duyurur.' },
  { id: 'headlamp', cat: 'enerji-haberlesme', prio: 'critical', dynamicQty: 'persons', title: 'Kafa Lambası (İki Eli Serbest Bırakan Aydınlatma)', detail: 'Tahliye sırasında merdiven inerken veya ilk yardım yaparken ellerin serbest kalmasını sağlar.' },
  { id: 'flashlight', cat: 'enerji-haberlesme', prio: 'critical', title: 'Darbeye ve Suya Dayanıklı El Feneri', detail: 'Düşük güç modunda uzun süre yanabilen güçlü el feneri (pilleri ters takılarak veya ayrı saklanmalı).' },
  { id: 'radio', cat: 'enerji-haberlesme', prio: 'critical', title: 'Elle Şarjlı (Dinamolu) veya Güneş Enerjili El Radyosu', detail: 'Telefon şebekeleri ve internet kesildiğinde AFAD ve resmi kriz masası duyurularını dinlemek için.' },
  { id: 'powerbank', cat: 'enerji-haberlesme', prio: 'critical', title: 'Tam Dolu Taşınabilir Şarj Cihazı (Yüksek Kapasiteli)', detail: 'Cep telefonlarını birden fazla kez şarj edebilecek güçte (her ay doluluk kontrolü yapılmalı).' },
  { id: 'charging_cables', cat: 'enerji-haberlesme', prio: 'essential', title: 'Çok Uçlu Dayanıklı Telefon Şarj Kablosu ve Priz Başlığı', detail: 'Ailedeki tüm telefon girişlerine uyumlu örgülü sağlam şarj kablosu.' },
  { id: 'batteries', cat: 'enerji-haberlesme', prio: 'critical', title: 'Yedek Uzun Ömürlü Piller (İnce ve Kalın Kalem Pil Paketleri)', detail: 'Fener ve radyo ile uyumlu, akma yapmaması için su geçirmez ambalajında saklanan piller.' },
  { id: 'glowsticks', cat: 'enerji-haberlesme', prio: 'essential', title: 'Kıvılcımsız Işık Çubukları ve İşaret Aynası', detail: 'Doğalgaz kaçağı şüphesi olan ortamlarda kıvılcım çıkarmadan güvenli aydınlatma sağlar.' },

  // 4. BARINMA, GİYİM VE ISI KORUMASI (8 MADDE)
  { id: 'blanket', cat: 'barinma-giyim', prio: 'critical', dynamicQty: 'persons', title: 'Isı Yansıtıcı Termal Koruma Battaniyesi (Her Birey İçin)', detail: 'Avuç içi kadar yer kaplar, vücut ısısının %85’ini koruyarak soğuk şokunu ve donmayı önler.' },
  { id: 'raincoat', cat: 'barinma-giyim', prio: 'critical', dynamicQty: 'persons', title: 'Su ve Rüzgâr Geçirmez Başlıklı Yağmurluk', detail: 'Yağışlı havada ıslanarak vücut ısısının hızla düşmesini engelleyen dayanıklı yağmurluk.' },
  { id: 'boots', cat: 'barinma-giyim', prio: 'critical', title: 'Kalın Tabanlı Sağlam Kapalı Ayakkabı veya Bot', detail: 'Kırık cam, çivi ve moloz üzerinde ayak tabanını koruyan sağlam ayakkabı.' },
  { id: 'thermal_wear', cat: 'barinma-giyim', prio: 'essential', title: 'Mevsime Uygun Yedek İç Çamaşırı ve Termal İçlik Takımı', detail: 'Hava alabilen, hızlı kuruyan pamuklu/termal yedek kıyafetler (kilitli poşette).' },
  { id: 'wool_socks', cat: 'barinma-giyim', prio: 'essential', title: 'En Az 2 Çift Kalın Yün veya Termal Çorap', detail: 'Islak ayak kaynaklı ısı kaybını ve soğuk ısırmasını önlemek için kuru yedek çoraplar.' },
  { id: 'beanie_neck', cat: 'barinma-giyim', prio: 'essential', title: 'Bere, Boyunluk ve Kışlık Eldiven', detail: 'Vücut ısısının büyük bölümü baş ve boyun bölgesinden kaybedildiği için hayati koruma sağlar.' },
  { id: 'sleeping_bag', cat: 'barinma-giyim', prio: 'essential', title: 'Hafif Uyku Tulumu veya Yün/Polar Battaniye', detail: 'Toplanma alanında ilk geceyi güvenli ve sıcak geçirmek için katlanabilir uyku tulumu.' },
  { id: 'tarp_shelter', cat: 'barinma-giyim', prio: 'essential', title: 'Su Geçirmez Koruyucu Örtü (Branda) ve Yer Yalıtım Minderi', detail: 'Yağmurdan korunaklı geçici gölgelik kurmak veya soğuk zeminden yalıtım sağlamak için.' },

  // 5. ARAÇ-GEREÇ, TEKNİK VE ENKAZ GÜVENLİĞİ (9 MADDE)
  { id: 'work_gloves', cat: 'arac-guvenlik', prio: 'critical', title: 'Kesilmeye Dayanıklı Kalın İş ve Enkaz Eldiveni', detail: 'Cam kırıkları, keskin metaller ve moloz kaldırırken elleri ağır yaralanmalardan korur.' },
  { id: 'dust_masks', cat: 'arac-guvenlik', prio: 'critical', dynamicQty: 'masks', title: 'Yüksek Korumalı Toz ve Duman Maskesi (Kişi Başı En Az 3 Adet)', detail: 'Yıkım sonrası yoğun beton tozu, asbest ve dumandan akciğerleri korumak için filtreli maske.' },
  { id: 'multitool', cat: 'arac-guvenlik', prio: 'critical', title: 'Çok Amaçlı Çakı ve Pense Takımı', detail: 'Kesme, vidalama, tel bükme ve acil mekanik müdahaleler için katlanır çelik el aleti.' },
  { id: 'valve_wrench', cat: 'arac-guvenlik', prio: 'critical', title: 'Doğalgaz ve Su Ana Vanalarını Kapatma Anahtarı (Kurbağacık)', detail: 'Tahliye öncesi ikincil yangın ve su baskınını önlemek için sayaç vanalarına uygun ayarlı anahtar.' },
  { id: 'duct_tape_rope', cat: 'arac-guvenlik', prio: 'essential', title: 'Güçlü Tamir Bandı ve 10 Metre Dayanıklı Örgü İp', detail: 'Yırtık onarımı, barınak kurma, eşya sabitleme ve acil kırık sabitleme işleri için.' },
  { id: 'fire_starter', cat: 'arac-guvenlik', prio: 'essential', title: 'Su Geçirmez Kibrit veya Rüzgâr Çakmağı (Yalnızca Açık Alan)', detail: 'UYARI: Gaz kaçağı olmadığından %100 emin olunan güvenli açık alanda ısınma/su kaynatma için.' },
  { id: 'heavy_bags', cat: 'arac-guvenlik', prio: 'essential', title: 'Büyük Boy Kalın Çöp Torbaları ve Kilitli Poşetler', detail: 'Eşyaları sudan korumak, rüzgârlık yapmak ve atıkları sağlıklı biçimde yalıtmak için.' },
  { id: 'notebook_pencil', cat: 'arac-guvenlik', prio: 'essential', title: 'Küçük Not Defteri, Kurşun Kalem ve Silinmez Keçeli Kalem', detail: 'Kurşun kalem ıslansa da yazar; kapıya tahliye notu veya yaralı müdahale saati yazmak için.' },
  { id: 'mini_extinguisher', cat: 'arac-guvenlik', prio: 'essential', title: 'Ev Çıkışında ve Araçta Yangın Söndürme Tüpü Kontrolü', detail: 'Basınç göstergesi yeşil alanda olan çok maksatlı kuru kimyevi tozlu veya CO₂ yangın söndürücü.' },

  // 6. TEMİZLİK VE SAĞLIKLI YAŞAM (7 MADDE)
  { id: 'sanitizer', cat: 'hijyen', prio: 'critical', title: 'Alkol Bazlı El Temizleme Sıvısı ve 80 Derece Kolonya', detail: 'Susuz ortamda el temizliği sağlayarak salgın hastalık riskini düşürür.' },
  { id: 'wet_wipes', cat: 'hijyen', prio: 'critical', title: 'Mikrop Karşıtı Islak Mendil ve Kuru Cep Mendilleri', detail: 'Su kısıtlılığında vücut ve yüzey temizliği için büyük paket kapaklı ıslak mendil.' },
  { id: 'toilet_paper', cat: 'hijyen', prio: 'critical', title: 'Tuvalet Kâğıdı (Rulosu Çıkarılıp Kilitli Poşette Yassılaştırılmış)', detail: 'Karton rulosu çıkarıldığında çantada yarı yarıya az yer kaplar ve ıslanmaz.' },
  { id: 'soap_towel', cat: 'hijyen', prio: 'essential', title: 'Kalıp/Sıvı Sabun ve Hızlı Kuruyan Seyahat Havlusu', detail: 'Az suyla köpüren sabun ve hafif, hızlı kuruyan küçük havlu.' },
  { id: 'dental_care', cat: 'hijyen', prio: 'essential', title: 'Taşınabilir Diş Fırçası ve Diş Macunu', detail: 'Uzun süreli barınma koşullarında ağız içi enfeksiyonları önlemek için.' },
  { id: 'feminine_care', cat: 'hijyen', prio: 'essential', title: 'Kadın Özel Gün Ürünleri ve Kişisel Bakım Malzemeleri', detail: 'Afet koşullarında erişimi en zor olabilen temel hijyenik ped ve günlük bakım yedekleri.' },
  { id: 'portable_waste', cat: 'hijyen', prio: 'essential', title: 'Sızdırmaz Atık/Tuvalet Torbaları ve Emici Talaş/Kum', detail: 'Kanalizasyon altyapısı hasar gördüğünde salgın hastalıkları önleyen yalıtımlı atık poşetleri.' },

  // 7. RESMİ BELGELER, NAKİT VE AİLE AFET PLANI (7 MADDE)
  { id: 'id_copies', cat: 'evrak-plan', prio: 'critical', title: 'Su Geçirmez Dosyada Kimlik, Ehliyet ve Pasaport Fotokopileri', detail: 'Tüm aile bireylerinin resmi kimlik belgelerinin okunaklı kopyaları.' },
  { id: 'medical_cards', cat: 'evrak-plan', prio: 'critical', title: 'Kan Grubu, Alerji, Kronik Hastalık ve İlaç Bilgi Kartları', detail: 'Bilinç kaybı durumunda sağlık ekiplerinin doğru müdahale yapabilmesi için yazılı tıbbi kart.' },
  { id: 'cash_money', cat: 'evrak-plan', prio: 'critical', title: 'Küçük Banknotlar Hâlinde Nakit Para ve Bozuk Para', detail: 'Elektrik kesintisinde bankamatikler ve kartlı ödeme cihazları çalışmayacağı için nakit bulundurun.' },
  { id: 'plan_contacts', cat: 'evrak-plan', prio: 'critical', title: 'Aile Afet Toplanma Alanı Haritası ve Şehir Dışı İrtibat Kartı', detail: 'e-Devlet üzerinden öğrenilmiş 1. ve 2. toplanma alanı adresleri ile şehir dışı ortak irtibat numarası.' },
  { id: 'deeds_dask', cat: 'evrak-plan', prio: 'essential', title: 'DASK Poliçesi, Tapu, Araç Ruhsatı Kopyaları ve Şifreli Taşınabilir Bellek', detail: 'Önemli evrakların basılı fotokopileri ve taranmış yedekleri.' },
  { id: 'family_photos', cat: 'evrak-plan', prio: 'essential', title: 'Aile Bireylerinin Güncel Basılı Fotoğrafları', detail: 'Telefon şarjı bittiğinde kayıp yakınlarınızı görevlilere tarif edebilmek için arkası yazılı fotoğraflar.' },
  { id: 'spare_keys', cat: 'evrak-plan', prio: 'essential', title: 'Ev ve Araç Yedek Anahtarları', detail: 'Acil çıkışta anahtar arama süresi kaybetmemek için çanta içinde sabitlenmiş yedek anahtar.' },

  // 8. ÖZEL GRUPLAR: BEBEK, YAŞLI, ÖZEL GEREKSİNİM VE CAN DOSTLARIMIZ (8 MADDE)
  { id: 'baby_food', cat: 'ozel-gruplar', prio: 'special', special: 'hasBaby', title: 'Bebek Maması, Hazır Sıvı Mama, Biberon ve Emzik', detail: 'Anne sütü almayan veya ek gıdadaki bebekler için en az 3–5 günlük steril beslenme stoku.' },
  { id: 'baby_diapers', cat: 'ozel-gruplar', prio: 'special', special: 'hasBaby', title: 'Bebek Bezi, Pişik Kremi ve Bebek Islak Mendili', detail: 'Bebeğin ayına uygun yeterli sayıda bez (6 ayda bir beden büyümesine göre güncellenmeli).' },
  { id: 'child_comfort', cat: 'ozel-gruplar', prio: 'special', special: 'hasBaby', title: 'Çocuk İletişim Bilekliği ve Moral İçin Küçük Oyuncak/Boyama', detail: 'Çocuğun koluna/cebine aile iletişim kartı ile afet stresini azaltacak sevdiği küçük bir eşya.' },
  { id: 'spare_glasses', cat: 'ozel-gruplar', prio: 'special', special: 'hasSenior', title: 'Sert Kılıfında Yedek Numaralı Gözlük veya Lens Takımı', detail: 'Ana gözlük kırıldığında tahliye ve güvenli hareket için sert kutuda yedek gözlük.' },
  { id: 'hearing_aid', cat: 'ozel-gruplar', prio: 'special', special: 'hasSenior', title: 'İşitme Cihazı Yedek Pilleri ve Koruma Kutusu', detail: 'Uyarı anonslarını ve kurtarma ekiplerini duyabilmek için uzun ömürlü yedek işitme cihazı pilleri.' },
  { id: 'medical_reports', cat: 'ozel-gruplar', prio: 'special', special: 'hasChronic', title: 'Tıbbi Durum Raporu, Engelli Raporu ve Cihaz Yedekleri', detail: 'Şeker ölçüm çubukları veya kullanılan tıbbi cihazların batarya ve sarf malzemesi yedekleri.' },
  { id: 'pet_food_bowl', cat: 'ozel-gruplar', prio: 'special', special: 'hasPet', title: 'Can Dostlarımız İçin 3–5 Günlük Kuru/Yaş Mama ve Katlanır Kap', detail: 'Kedi, köpek veya kuşunuz için kapalı pakette mama, ek su payı ve katlanır mama-su kabı.' },
  { id: 'pet_carrier', cat: 'ozel-gruplar', prio: 'special', special: 'hasPet', title: 'Evcil Hayvan Taşıma Çantası, Yedek Tasma ve Aşı Karnesi', detail: 'Panik hâlindeki hayvanların kaçıp kaybolmasını önleyen güvenli taşıma kutusu ve iletişim künyeli tasma.' }
];

// KVKK VE HUKUKİ BELGE METİNLERİ
const LEGAL_DOCUMENTS = {
  kvkk: `
    <h3>1. 6698 Sayılı KVKK Kapsamında Aydınlatma Metni</h3>
    <p><strong>Türkiye Afet Gönüllüleri Eğitim Platformu (TAGEP)</strong> olarak, gönüllülerimizin ve ziyaretçilerimizin kişisel verilerinin korunmasına ve mahremiyetine en üst düzeyde özen göstermekteyiz. İşbu Aydınlatma Metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) m.10 uyarınca hazırlanmıştır.</p>
    <h3>İşlenen Veriler ve İşleme Amacı</h3>
    <ul>
      <li><strong>Ziyaretçi İzleme Modu:</strong> TAGEP TV üzerindeki eğitim videolarını izlemek için üyelik, ad-soyad veya telefon numarası zorunluluğu <strong>bulunmamaktadır</strong>.</li>
      <li><strong>Gönüllü Başvuru Verileri:</strong> Yalnızca “Gönüllü Ol / Eğitim Talep Et” formunu kendi açık rızanızla doldurmanız halinde; Ad-Soyad, İl/İlçe, E-Posta ve belirttiğiniz mesaj bilgileri afet gönüllülüğü koordinasyonu ve ücretsiz eğitim planlaması amacıyla değerlendirilir.</li>
      <li><strong>Ticari Amaç Yasağı:</strong> Platformumuz %100 gönüllülük esasına dayanır; hiçbir veri reklam ağlarına aktarılmaz, satılmaz veya ticari profilleme amacıyla kullanılmaz.</li>
    </ul>
    <h3>Hukuki Sebep ve Aktarım</h3>
    <p>Verileriniz KVKK m.5/1 kapsamında açık rızanıza ve kamu yararına yürütülen afet bilinçlendirme faaliyetlerinin icrasına dayanarak işlenir. Yasal zorunluluklar dışında hiçbir üçüncü kişi veya kuruma aktarılmaz.</p>
  `,
  gizlilik: `
    <h3>2. Gizlilik ve Veri Güvenliği Politikası</h3>
    <p>TAGEP TV, “Tasarımdan İtibaren Gizlilik” ilkesiyle tamamen kullanıcı cihazı üzerinde çalışan şeffaf mimariye sahiptir.</p>
    <ul>
      <li><strong>Arka Plan Takipçisi Yoktur:</strong> Sitemizde üçüncü taraf reklam pikselleri, gizli parmak izi izleyicileri veya davranışsal reklam yazılımları kesinlikle yer almaz.</li>
      <li><strong>Yerel Tarayıcı Hafızası:</strong> Afet çantası kontrol listenizdeki işaretlemeler ve gizlilik tercihleriniz sunucularımıza gönderilmez; yalnızca kendi telefonunuzun veya bilgisayarınızın tarayıcı hafızasında tutulur.</li>
      <li><strong>Tek Tuşla Veri Silme:</strong> Üst menüdeki <em>“Gizlilik”</em> düğmesine tıklayıp <em>“Verilerimi Sil”</em> seçeneğini kullanarak cihazınızdaki tüm kayıtlı tercihleri anında sıfırlayabilirsiniz.</li>
    </ul>
  `,
  cerez: `
    <h3>3. Güçlü Reklam Engelleyici, Çerez ve Korumalı Oynatıcı Politikası</h3>
    <p>Eğitim videolarımız resmi <strong>İsmet MACİT (@ismetmacit7776)</strong> YouTube eğitim kanalından doğrudan çekilerek, <strong>5 Katmanlı TAGEP Reklam ve İzleyici Kalkanı</strong> altında gösterilmektedir.</p>
    <ul>
      <li><strong>5 Katmanlı Yerleşik Reklam Kalkanı:</strong> Tarayıcı Güvenlik Politikası (CSP), Servis Çalışanı Ağ Filtresi, Çalışma Zamanı Açılır Pencere (Pop-up) Duvarı ve Canlı DOM Temizleyici ile 95’ten fazla reklam ve takip ağı otomatik olarak engellenir.</li>
      <li><strong>Kilitli (Sandbox) ve Çerezsiz Oynatıcı:</strong> Tüm eğitim videoları çerezsiz korumalı altyapıda, açılır reklam pencereleri ve sayfa dışı reklam yönlendirmeleri tarayıcı kilidiyle kapatılmış şekilde çalışır.</li>
      <li><strong>İsteğe Bağlı Video Yükleme Kontrolü:</strong> Gizlilik Kontrol Merkezi'nden video oynatıcı iznini kapatmanız durumunda hiçbir dış video çerçevesi otomatik yüklenmez; her videonun yerinde onay kalkanı gösterilir.</li>
    </ul>
  `,
  kullanim: `
    <h3>4. Eğitim İçeriği ve Acil Durum / Tıbbi Uyarı Beyanı</h3>
    <p>TAGEP TV’de yayınlanan ilk yardım, yangın müdahalesi, tahliye ve arama-kurtarma videoları <strong>toplumsal farkındalık ve bilinçlendirme</strong> amacı taşır.</p>
    <ul>
      <li>Gerçek bir afet, yangın veya tıbbi acil durumda derhal <strong>112 Acil Çağrı Merkezi</strong> aranmalıdır.</li>
      <li>Uygulamalı ilk yardım ve teknik kurtarma müdahaleleri için Sağlık Bakanlığı onaylı sertifikalı ilk yardım eğitimlerine ve AFAD gönüllü saha eğitimlerine katılmanız önemle tavsiye edilir.</li>
      <li>Kanaldaki videoların telif ve içerik hakları ilgili eğitmenlere ve İsmet MACİT YouTube kanalına aittir; kaynak gösterilerek eğitim amacıyla ücretsiz paylaşılabilir, ticari amaçla çoğaltılamaz.</li>
    </ul>
  `,
  basvuru: `
    <h3>5. KVKK Madde 11 Kapsamında Veri Sahibi Haklarınız</h3>
    <p>6698 sayılı KVKK’nın 11. maddesi uyarınca herkes aşağıdaki haklara sahiptir:</p>
    <ul>
      <li>Kişisel veri işlenip işlenmediğini öğrenme ve işlenmişse buna ilişkin bilgi talep etme,</li>
      <li>İşlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
      <li>Eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini veya silinmesini isteme,</li>
      <li>Tarayıcı üzerindeki tüm yerel kayıtları Gizlilik Merkezi üzerinden anında silme.</li>
    </ul>
    <p>Sorularınız ve gönüllü iletişim talepleriniz için Gönüllü Ol sayfasındaki iletişim kanallarımızdan bize her zaman ulaşabilirsiniz.</p>
  `
};

// UYGULAMA DURUMLARI
let currentPage = 'home';
let privacyPrefs = {
  decided: false,
  youtubeEmbed: true,
  functionalStorage: true,
  strictAdBlock: true
};
let activeHeroVideo = BROADCAST_ROTATION[0];
let isHeroSyncedToSchedule = true;
let activeSeriesIndex = 0;
let activeSeriesEpisodeId = null;
let activeModalVideo = null;
let activeCategoryFilter = 'all';
let activeSearchQuery = '';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getThumbUrl(videoId, quality = 'hqdefault') {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/${quality}.jpg`;
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById('tagepToast');
  const txt = document.getElementById('tagepToastText');
  if (!box || !txt) return;
  txt.textContent = msg;
  box.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), 3400);
}

// 1. KVKK & GİZLİLİK KONTROL MOTORU
function loadPrivacyPreferences() {
  try {
    const raw = localStorage.getItem(PRIVACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      privacyPrefs = {
        decided: Boolean(parsed.decided),
        youtubeEmbed: parsed.youtubeEmbed !== false,
        functionalStorage: parsed.functionalStorage !== false,
        strictAdBlock: parsed.strictAdBlock !== false
      };
    }
  } catch (e) {}

  const banner = document.getElementById('kvkkConsentBanner');
  if (banner) {
    banner.classList.toggle('show', !privacyPrefs.decided);
  }
}

function persistPrivacyPreferences() {
  try {
    localStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(privacyPrefs));
  } catch (e) {}
  const banner = document.getElementById('kvkkConsentBanner');
  if (banner) banner.classList.remove('show');
}

function openPrivacySettingsModal() {
  const adChk = document.getElementById('prefStrictAdBlock');
  const ytChk = document.getElementById('prefYoutubeEmbed');
  const fnChk = document.getElementById('prefFunctionalStorage');
  if (adChk) adChk.checked = privacyPrefs.strictAdBlock !== false;
  if (ytChk) ytChk.checked = Boolean(privacyPrefs.youtubeEmbed);
  if (fnChk) fnChk.checked = Boolean(privacyPrefs.functionalStorage);
  TAGEP_AD_SHIELD.refreshBadge();
  const modal = document.getElementById('privacyControlModal');
  if (modal) modal.classList.add('open');
}

function closePrivacySettingsModal() {
  const modal = document.getElementById('privacyControlModal');
  if (modal) modal.classList.remove('open');
}

function savePrivacyPreferencesFromModal() {
  const adChk = document.getElementById('prefStrictAdBlock');
  const ytChk = document.getElementById('prefYoutubeEmbed');
  const fnChk = document.getElementById('prefFunctionalStorage');
  privacyPrefs.decided = true;
  privacyPrefs.strictAdBlock = adChk ? adChk.checked : true;
  privacyPrefs.youtubeEmbed = ytChk ? ytChk.checked : true;
  privacyPrefs.functionalStorage = fnChk ? fnChk.checked : true;
  if (!privacyPrefs.functionalStorage) {
    try {
      localStorage.removeItem(KIT_STORAGE_KEY);
      localStorage.removeItem(KIT_META_STORAGE_KEY);
    } catch (e) {}
  }
  persistPrivacyPreferences();
  closePrivacySettingsModal();
  refreshAllActivePlayers();
  showToast('KVKK ve gizlilik tercihleriniz güncellendi.');
}

function acceptAllPrivacyConsent() {
  privacyPrefs = { decided: true, youtubeEmbed: true, functionalStorage: true, strictAdBlock: true };
  persistPrivacyPreferences();
  closePrivacySettingsModal();
  refreshAllActivePlayers();
  showToast('Gizlilik tercihleri kaydedildi. İyi seyirler!');
}

function rejectOptionalPrivacyConsent() {
  privacyPrefs = { decided: true, youtubeEmbed: false, functionalStorage: false, strictAdBlock: true };
  try {
    localStorage.removeItem(KIT_STORAGE_KEY);
    localStorage.removeItem(KIT_META_STORAGE_KEY);
  } catch (e) {}
  persistPrivacyPreferences();
  closePrivacySettingsModal();
  refreshAllActivePlayers();
  showToast('Yalnızca zorunlu çerezler aktif. Videolar izninizle açılacaktır.');
}

function wipeAllLocalUserData() {
  try {
    localStorage.removeItem(PRIVACY_STORAGE_KEY);
    localStorage.removeItem(KIT_STORAGE_KEY);
    localStorage.removeItem(KIT_META_STORAGE_KEY);
    localStorage.removeItem(SAVED_ASSEMBLY_STORAGE_KEY);
    localStorage.removeItem(WALLET_CARD_STORAGE_KEY);
    localStorage.removeItem(QUIZ_RECORDS_STORAGE_KEY);
  } catch (e) {}
  privacyPrefs = { decided: false, youtubeEmbed: false, functionalStorage: false, strictAdBlock: true };
  closePrivacySettingsModal();
  renderEmergencyKitChecklist();
  refreshAllActivePlayers();
  const banner = document.getElementById('kvkkConsentBanner');
  if (banner) banner.classList.add('show');
  showToast('Tarayıcınızdaki tüm TAGEP kayıtları temizlendi.');
}

function buildYoutubeEmbedHtml(video, startSeconds = 0, autoplay = false) {
  if (!video) return '';
  if (!privacyPrefs.youtubeEmbed) {
    const thumb = getThumbUrl(video.id, 'hqdefault');
    return `
      <div class="privacy-embed-Placeholder" style="background-image:linear-gradient(160deg,rgba(2,19,41,0.88),rgba(3,37,74,0.94)),url('${thumb}')">
        <div class="privacy-embed-card">
          <div style="font-size:2rem;color:var(--sky-light);margin-bottom:8px"><i class="fa-solid fa-user-shield"></i></div>
          <h4 style="font-family:var(--fd);font-size:1.35rem;font-weight:800;color:#fff;margin-bottom:6px">KVKK Video Gizlilik Kalkanı Aktif</h4>
          <p style="font-size:12.5px;color:var(--text2);line-height:1.55;margin-bottom:14px">
            Harici YouTube video oynatıcısını gizlilik tercihlerinizden kapattınız. Eğitimi izlemek için tek tıkla oynatıcıya izin verebilir veya doğrudan YouTube'da açabilirsiniz.
          </p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="btn-primary" style="padding:9px 16px;font-size:13px" onclick="acceptAllPrivacyConsent()">
              <i class="fa-solid fa-play"></i> Oynatıcıyı Etkinleştir ve İzle
            </button>
            <a href="https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:9px 14px;font-size:12.5px">
              <i class="fa-brands fa-youtube"></i> YouTube'da Aç
            </a>
          </div>
        </div>
      </div>
    `;
  }

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    iv_load_policy: '3',
    disablekb: '0',
    playsinline: '1',
    hl: 'tr'
  });
  if (startSeconds > 3 && video.kind !== 'short') {
    params.set('start', String(Math.floor(startSeconds)));
  }
  if (autoplay) {
    params.set('autoplay', '1');
  }
  const embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?${params.toString()}`;
  const sandboxAttr = privacyPrefs.strictAdBlock !== false
    ? ' sandbox="allow-scripts allow-same-origin allow-presentation"'
    : '';
  return `<iframe src="${embedSrc}"${sandboxAttr} style="width:100%;height:100%;border:0" title="${escapeHtml(video.title)}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>`;
}

function reloadCleanAdFreePlayer(target = 'hero') {
  privacyPrefs.strictAdBlock = true;
  if (target === 'hero' && activeHeroVideo) {
    const startAt = isHeroSyncedToSchedule ? getLiveBroadcastSlotNow().offsetSec : 0;
    mountHeroPlayer(activeHeroVideo, startAt, true);
  } else if (target === 'series') {
    const sr = TRAINING_SERIES[activeSeriesIndex];
    const episodes = sr ? CHANNEL_VIDEOS.filter(sr.filterFn) : [];
    const ep = episodes.find(e => e.id === activeSeriesEpisodeId) || episodes[0];
    const stage = document.getElementById('srStageMount');
    if (ep && stage) stage.innerHTML = buildYoutubeEmbedHtml(ep, 0, true);
  } else if (target === 'modal' && activeModalVideo) {
    const mount = document.getElementById('modalPlayerMount');
    if (mount) mount.innerHTML = buildYoutubeEmbedHtml(activeModalVideo, 0, true);
  }
  showToast('Oynatıcı 5 katmanlı reklam kalkanıyla reklamsız temiz akışta yenilendi.');
}

// VİDEO PAYLAŞIM & DERİN BAĞLANTI (WHATSAPP / WEB SHARE / KOPYALA)
function shareTrainingVideo(video) {
  if (!video) return;
  const baseUrl = window.location.origin + window.location.pathname;
  const shareUrl = `${baseUrl}?v=${encodeURIComponent(video.id)}`;
  const shareText = `TAGEP TV Ücretsiz Afet & İlk Yardım Eğitimi: ${video.title}`;

  if (navigator.share) {
    navigator.share({
      title: video.title,
      text: shareText,
      url: shareUrl
    }).catch(() => {});
    return;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(`${shareText} — ${shareUrl}`).then(() => {
      showToast('Eğitim bağlantısı panoya kopyalandı! WhatsApp veya sosyal medyada paylaşabilirsiniz.');
    }).catch(() => {
      TAGEP_AD_SHIELD.permitTrustedSharePopup();
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank', 'noopener,noreferrer');
    });
  } else {
    TAGEP_AD_SHIELD.permitTrustedSharePopup();
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank', 'noopener,noreferrer');
  }
}

function shareActiveHeroVideo() {
  shareTrainingVideo(activeHeroVideo);
}

function shareModalActiveVideo() {
  shareTrainingVideo(activeModalVideo);
}

function shareSeriesActiveEpisode() {
  const sr = TRAINING_SERIES[activeSeriesIndex];
  if (!sr) return;
  const episodes = CHANNEL_VIDEOS.filter(sr.filterFn);
  const ep = episodes.find(e => e.id === activeSeriesEpisodeId) || episodes[0];
  shareTrainingVideo(ep);
}

// HIZLI AFET BİLİNCİ ÖZ DEĞERLENDİRME TESTİ MOTORU
const selfQuizAnswers = {};
function renderReadinessQuiz() {
  const wrap = document.getElementById('selfQuizContainer');
  if (!wrap) return;
  wrap.innerHTML = READINESS_QUIZ_QUESTIONS.map((item, qIdx) => {
    const picked = selfQuizAnswers[qIdx];
    const answered = typeof picked === 'number';
    return `
      <div class="cp-card" style="margin-bottom:0;padding:1.15rem 1.3rem">
        <div style="font-family:var(--fd);font-size:1.15rem;font-weight:700;color:#fff;margin-bottom:10px">${escapeHtml(item.q)}</div>
        <div style="display:flex;flex-direction:column;gap:7px">
          ${item.options.map((opt, oIdx) => {
            let borderCol = 'var(--border2)';
            let bgCol = 'rgba(2, 19, 41, 0.78)';
            if (answered) {
              if (oIdx === item.correct) {
                borderCol = 'rgba(16, 185, 129, 0.8)';
                bgCol = 'rgba(16, 185, 129, 0.16)';
              } else if (oIdx === picked && picked !== item.correct) {
                borderCol = 'rgba(239, 68, 68, 0.8)';
                bgCol = 'rgba(239, 68, 68, 0.16)';
              }
            }
            return `
              <button type="button" onclick="answerReadinessQuiz(${qIdx}, ${oIdx})" style="text-align:left;padding:9px 12px;border-radius:9px;border:1px solid ${borderCol};background:${bgCol};color:#fff;font-size:13.2px;cursor:pointer;transition:all 0.15s">
                ${escapeHtml(opt)}
              </button>
            `;
          }).join('')}
        </div>
        ${answered ? `<div style="margin-top:9px;font-size:12.5px;color:${picked === item.correct ? '#6EE7B7' : '#FCD34D'}"><i class="fa-solid ${picked === item.correct ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i> ${escapeHtml(item.note)}</div>` : ''}
      </div>
    `;
  }).join('');
}

function answerReadinessQuiz(qIdx, oIdx) {
  selfQuizAnswers[qIdx] = oIdx;
  renderReadinessQuiz();
}

// YOUTUBE KANALINDAN (@ismetmacit7776) YENİ YÜKLENEN VİDEOLARI OTOMATİK KEŞFETME (KVKK ONAYLI İSE)
async function syncLatestVideosFromYoutubeFeed() {
  if (!privacyPrefs.youtubeEmbed) return;
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
    const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    const res = await fetch(endpoint);
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !Array.isArray(data.items)) return;

    let added = 0;
    data.items.forEach(item => {
      const link = String(item.link || '');
      const guid = String(item.guid || '');
      let vid = '';
      if (guid.includes('yt:video:')) {
        vid = guid.split('yt:video:')[1].trim();
      } else {
        const m = link.match(/(?:v=|\/shorts\/)([A-Za-z0-9_-]{11})/);
        if (m) vid = m[1];
      }
      if (!vid || vid === 'Df5qI12G_70' || CHANNEL_VIDEOS.some(v => v.id === vid)) return;

      const isShort = link.includes('/shorts/');
      const title = String(item.title || 'Yeni Eğitim Videosu').trim();
      const lower = title.toLocaleLowerCase('tr-TR');
      let category = 'arama-kurtarma';
      let categoryLabel = 'Kentsel Afet & Kurtarma';
      if (lower.includes('ilkyardım') || lower.includes('ilk yardım') || lower.includes('kanama') || lower.includes('kalp')) {
        category = 'ilkyardim';
        categoryLabel = 'İlk Yardım Akademisi';
      } else if (lower.includes('yangın') || lower.includes('lpg') || lower.includes('doğalgaz') || lower.includes('söndür')) {
        category = 'yangin';
        categoryLabel = 'Yangın & Gaz Güvenliği';
      } else if (isShort || lower.includes('tatbikat')) {
        category = 'tatbikat';
        categoryLabel = 'Saha Tatbikatları';
      }

      CHANNEL_VIDEOS.unshift({
        id: vid,
        title,
        instructor: item.author || 'İsmet MACİT',
        category,
        categoryLabel,
        kind: isShort ? 'short' : 'video',
        duration: isShort ? '0:55' : '30:00',
        durationSec: isShort ? 55 : 1800,
        published: String(item.pubDate || '').slice(0, 10) || 'Yeni',
        desc: String(item.description || 'İsmet MACİT YouTube kanalından yeni eklenen afet bilinci eğitimi.').slice(0, 200)
      });
      added++;
    });

    if (added > 0) {
      BROADCAST_ROTATION = CHANNEL_VIDEOS.filter(v => v.kind === 'video');
      renderHomeShelves();
      renderSeriesCoverflow();
      renderHeroUpNextQueue();
      if (currentPage === 'schedule') renderScheduleTimeline();
    }
  } catch (e) {
    // Sessizce yerleşik doğrulanmış 26 videoluk katalogla devam et
  }
}

function refreshAllActivePlayers() {
  mountHeroPlayer(activeHeroVideo, isHeroSyncedToSchedule ? getLiveBroadcastSlotNow().offsetSec : 0, false);
  renderSelectedSeriesPlayer();
  if (activeModalVideo) {
    const mount = document.getElementById('modalPlayerMount');
    if (mount) mount.innerHTML = buildYoutubeEmbedHtml(activeModalVideo, 0, true);
  }
}

// 2. SAYFA YÖNLENDİRME (SPA + TELEFON ALT DOCK SENKRONU)
function showPage(pageId) {
  const validPages = ['home', 'seriler', 'tatbikatlar', 'schedule', 'rehber', 'deprem', 'acil', 'yarisma', 'oyunlar', 'hakkimizda', 'gonullu', 'hukuki'];
  if (!validPages.includes(pageId)) pageId = 'home';
  currentPage = pageId;

  if (pageId !== 'oyunlar' && typeof TAGEP_GAMES !== 'undefined') {
    TAGEP_GAMES.stopLoop();
  }

  document.querySelectorAll('.page').forEach(p => {
    p.classList.toggle('active', p.id === `page-${pageId}`);
  });
  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.classList.toggle('active', btn.id === `nav-${pageId}`);
  });
  document.querySelectorAll('.mob-dock-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === `mdock-${pageId}`);
  });

  if (pageId === 'schedule') {
    renderScheduleTimeline();
  } else if (pageId === 'deprem') {
    initDisasterMapAndFeeds();
  } else if (pageId === 'acil') {
    renderOfflinePocketGuides();
    renderEmergencyWalletCard();
  } else if (pageId === 'yarisma') {
    initQuizArenaLobby();
  } else if (pageId === 'oyunlar' && typeof TAGEP_GAMES !== 'undefined') {
    TAGEP_GAMES.initPage();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 3. 7/24 GERÇEK ZAMANLI DÖNGÜSEL CANLI YAYIN HESAPLAYICISI (TVARZ 24H MOTORU)
function getTotalRotationDurationSec() {
  return BROADCAST_ROTATION.reduce((acc, v) => acc + (v.durationSec || 1800), 0);
}

function getSecondsSinceMidnightLocal() {
  const now = new Date();
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
}

function getLiveBroadcastSlotNow() {
  const totalCycle = Math.max(1, getTotalRotationDurationSec());
  const secOfDay = getSecondsSinceMidnightLocal();
  let cursor = secOfDay % totalCycle;
  for (let i = 0; i < BROADCAST_ROTATION.length; i++) {
    const item = BROADCAST_ROTATION[i];
    const dur = item.durationSec || 1800;
    if (cursor < dur) {
      return {
        index: i,
        video: item,
        offsetSec: cursor,
        durationSec: dur
      };
    }
    cursor -= dur;
  }
  return {
    index: 0,
    video: BROADCAST_ROTATION[0],
    offsetSec: 0,
    durationSec: BROADCAST_ROTATION[0].durationSec || 1800
  };
}

function mountHeroPlayer(video, startSec = 0, autoplay = false) {
  if (!video) return;
  activeHeroVideo = video;
  const mount = document.getElementById('heroPlayerMount');
  if (mount) {
    mount.innerHTML = buildYoutubeEmbedHtml(video, startSec, autoplay);
  }

  const titleEl = document.getElementById('heroVideoTitle');
  const catBadge = document.getElementById('heroCategoryBadge');
  const instBadge = document.getElementById('heroInstructorBadge');
  const modeBadge = document.getElementById('heroBroadcastModeBadge');
  const eyebrow = document.getElementById('heroNowEyebrow');
  const ytLink = document.getElementById('heroYoutubeDirectLink');
  const tagsEl = document.getElementById('heroVideoTags');

  if (titleEl) titleEl.textContent = video.title;
  if (catBadge) catBadge.textContent = video.categoryLabel;
  if (instBadge) instBadge.textContent = video.instructor || 'İsmet MACİT';
  if (ytLink) ytLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`;

  if (modeBadge) {
    modeBadge.innerHTML = isHeroSyncedToSchedule
      ? '<span class="live-dot" style="background:#fff"></span> 7/24 CANLI AKIŞ'
      : '<i class="fa-solid fa-circle-play"></i> SEÇİLİ EĞİTİM';
  }
  if (eyebrow) {
    eyebrow.textContent = isHeroSyncedToSchedule ? '● ŞU AN 7/24 YAYIN KUŞAĞINDA' : '▶ SEÇTİĞİNİZ EĞİTİM OYNATILIYOR';
  }

  if (tagsEl) {
    tagsEl.innerHTML = `
      <span class="tag primary">${escapeHtml(video.categoryLabel)}</span>
      <span class="tag gold"><i class="fa-regular fa-clock"></i> ${escapeHtml(video.duration)}</span>
      <span class="tag green">Ücretsiz Gönüllü Eğitimi</span>
      <span class="tag">${escapeHtml(video.published)}</span>
    `;
  }

  renderHeroUpNextQueue();
  updateLiveClockAndProgress();
}

function syncToLiveBroadcast() {
  isHeroSyncedToSchedule = true;
  const slot = getLiveBroadcastSlotNow();
  mountHeroPlayer(slot.video, slot.offsetSec, true);
  if (currentPage !== 'home') {
    showPage('home');
  }
  showToast(`7/24 Canlı Yayın Kuşağına geçildi: ${slot.video.title}`);
}

function selectVideoOnHeroStage(videoId) {
  const found = CHANNEL_VIDEOS.find(v => v.id === videoId);
  if (!found) return;
  isHeroSyncedToSchedule = false;
  mountHeroPlayer(found, 0, true);
  if (currentPage !== 'home') {
    showPage('home');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function playNextInBroadcast() {
  const curIdx = BROADCAST_ROTATION.findIndex(v => v.id === (activeHeroVideo && activeHeroVideo.id));
  const nextVideo = BROADCAST_ROTATION[(curIdx + 1) % BROADCAST_ROTATION.length];
  isHeroSyncedToSchedule = false;
  mountHeroPlayer(nextVideo, 0, true);
}

function renderHeroUpNextQueue() {
  const listEl = document.getElementById('heroUpNextList');
  const countPill = document.getElementById('totalVideosCountPill');
  if (countPill) countPill.textContent = `${CHANNEL_VIDEOS.length} Eğitim`;
  if (!listEl) return;

  const liveSlot = getLiveBroadcastSlotNow();
  const ordered = [];
  for (let offset = 0; offset < Math.min(10, BROADCAST_ROTATION.length); offset++) {
    const idx = (liveSlot.index + offset) % BROADCAST_ROTATION.length;
    ordered.push({ video: BROADCAST_ROTATION[idx], isLiveNow: offset === 0 });
  }

  listEl.innerHTML = ordered.map(({ video, isLiveNow }) => {
    const isPlaying = activeHeroVideo && activeHeroVideo.id === video.id;
    return `
      <div class="queue-item ${isPlaying ? 'active' : ''}" onclick="selectVideoOnHeroStage('${video.id}')">
        <div class="queue-thumb">
          <img src="${getThumbUrl(video.id)}" alt="${escapeHtml(video.title)}" loading="lazy">
          <span class="queue-dur-pill">${escapeHtml(video.duration)}</span>
        </div>
        <div class="queue-meta">
          <div class="queue-slot-time">
            ${isLiveNow ? '<span class="live-dot"></span> ŞU AN KUŞAKTA' : `<span>● ${escapeHtml(video.categoryLabel)}</span>`}
          </div>
          <div class="queue-name">${escapeHtml(video.title)}</div>
        </div>
      </div>
    `;
  }).join('');
}

function updateLiveClockAndProgress() {
  const now = new Date();
  const clockEl = document.getElementById('navClock');
  if (clockEl) {
    clockEl.textContent = now.toLocaleTimeString('tr-TR', { hour12: false });
  }

  const fillEl = document.getElementById('heroProgressFill');
  const timeEl = document.getElementById('heroProgressTime');
  if (!fillEl || !timeEl) return;

  if (isHeroSyncedToSchedule) {
    const slot = getLiveBroadcastSlotNow();
    if (activeHeroVideo && slot.video.id !== activeHeroVideo.id) {
      mountHeroPlayer(slot.video, 0, true);
      return;
    }
    const pct = Math.min(100, Math.max(2, (slot.offsetSec / slot.durationSec) * 100));
    fillEl.style.width = `${pct.toFixed(1)}%`;
    timeEl.textContent = `${formatSeconds(slot.offsetSec)} / ${formatSeconds(slot.durationSec)}`;
  } else if (activeHeroVideo) {
    fillEl.style.width = '100%';
    timeEl.textContent = `Süre: ${activeHeroVideo.duration}`;
  }
}

// 4. ANA SAYFA VİDEO KARTLARI, ARAMA VE FİLTRELEME
function buildVideoShelfCardHtml(v) {
  return `
    <article class="shelf-card" onclick="openVideoModal('${v.id}')">
      <div class="shelf-thumb">
        <img src="${getThumbUrl(v.id)}" alt="${escapeHtml(v.title)}" loading="lazy">
        <span class="shelf-badge">${escapeHtml(v.categoryLabel)}</span>
        <span class="shelf-dur-badge">${escapeHtml(v.duration)}</span>
        <div class="shelf-play-hover">
          <div class="play-circle-ico"><i class="fa-solid fa-play"></i></div>
        </div>
      </div>
      <div class="shelf-body">
        <div>
          <h3 class="shelf-card-title">${escapeHtml(v.title)}</h3>
          <p class="shelf-card-desc">${escapeHtml(v.desc)}</p>
        </div>
        <div class="shelf-creator-row">
          <span><i class="fa-solid fa-user-shield"></i> ${escapeHtml(v.instructor)}</span>
          <span>${escapeHtml(v.published)}</span>
        </div>
      </div>
    </article>
  `;
}

function buildShortCardHtml(v) {
  return `
    <article class="short-card" onclick="openVideoModal('${v.id}')">
      <img src="${getThumbUrl(v.id)}" alt="${escapeHtml(v.title)}" loading="lazy">
      <div class="short-card-grad"></div>
      <span class="short-top-pill"><i class="fa-solid fa-bolt"></i> ${escapeHtml(v.duration)}</span>
      <div class="short-bottom-info">
        <h3 class="short-title">${escapeHtml(v.title)}</h3>
        <div class="short-meta">${escapeHtml(v.instructor)}</div>
      </div>
    </article>
  `;
}

function renderHomeShelves() {
  const mountShelf = (id, items) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = items.map(buildVideoShelfCardHtml).join('');
  };

  mountShelf('shelfIlkyardim', CHANNEL_VIDEOS.filter(v => v.category === 'ilkyardim'));
  mountShelf('shelfKurtarma', CHANNEL_VIDEOS.filter(v => v.category === 'arama-kurtarma'));
  mountShelf('shelfYangin', CHANNEL_VIDEOS.filter(v => v.category === 'yangin'));
  mountShelf('shelfRoportaj', CHANNEL_VIDEOS.filter(v => v.category === 'roportaj'));

  const shortsEl = document.getElementById('shelfShorts');
  if (shortsEl) {
    shortsEl.innerHTML = CHANNEL_VIDEOS.filter(v => v.kind === 'short').slice(0, 6).map(buildShortCardHtml).join('');
  }

  // Saha & Tatbikat Sayfası
  const drillsShortsEl = document.getElementById('drillsFullGrid');
  if (drillsShortsEl) {
    drillsShortsEl.innerHTML = CHANNEL_VIDEOS.filter(v => v.kind === 'short').map(buildShortCardHtml).join('');
  }
  const drillsLongEl = document.getElementById('drillsLongGrid');
  if (drillsLongEl) {
    drillsLongEl.innerHTML = CHANNEL_VIDEOS.filter(v => v.kind === 'video' && (v.category === 'tatbikat' || v.category === 'yangin' || v.id === 'U25hDmFqblY')).map(buildVideoShelfCardHtml).join('');
  }
}

function filterHomeCatalog(categoryKey) {
  activeCategoryFilter = categoryKey;
  document.querySelectorAll('.cat-filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === categoryKey);
  });
  if (categoryKey === 'all') {
    activeSearchQuery = '';
    const inp = document.getElementById('catalogSearchInput');
    if (inp) inp.value = '';
  }
  updateFilteredCatalogView();
}

function handleCatalogSearch(query) {
  activeSearchQuery = String(query || '').trim();
  updateFilteredCatalogView();
}

function updateFilteredCatalogView() {
  const filteredSec = document.getElementById('filteredResultsSection');
  const defaultSec = document.getElementById('defaultHomeShelves');
  const grid = document.getElementById('filteredResultsGrid');
  const titleEl = document.getElementById('filteredResultsTitle');
  if (!filteredSec || !defaultSec || !grid) return;

  const q = activeSearchQuery.toLocaleLowerCase('tr-TR');
  const isFiltering = activeCategoryFilter !== 'all' || q.length > 0;

  if (!isFiltering) {
    filteredSec.style.display = 'none';
    defaultSec.style.display = 'flex';
    return;
  }

  const matches = CHANNEL_VIDEOS.filter(v => {
    const catOk = activeCategoryFilter === 'all' || v.category === activeCategoryFilter;
    if (!catOk) return false;
    if (!q) return true;
    const hay = `${v.title} ${v.desc} ${v.instructor} ${v.categoryLabel}`.toLocaleLowerCase('tr-TR');
    return hay.includes(q);
  });

  filteredSec.style.display = 'block';
  defaultSec.style.display = 'none';
  if (titleEl) {
    titleEl.textContent = `Bulunan Eğitimler (${matches.length})`;
  }
  grid.innerHTML = matches.length > 0
    ? matches.map(buildVideoShelfCardHtml).join('')
    : `<div class="cp-card" style="grid-column:1/-1;text-align:center;color:var(--text2)">Aramanızla eşleşen eğitim videosu bulunamadı.</div>`;
}

// 5. EĞİTİM SERİLERİ (TVARZ 3D COVERFLOW VITRİNİ)
function renderSeriesCoverflow() {
  const stage = document.getElementById('seriesPickerGrid');
  const dots = document.getElementById('seriesDots');
  if (!stage || !dots) return;

  const total = TRAINING_SERIES.length;
  stage.innerHTML = TRAINING_SERIES.map((sr, idx) => {
    let diff = idx - activeSeriesIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    const pos = Math.abs(diff) <= 2 ? String(diff) : 'hidden';
    const eps = CHANNEL_VIDEOS.filter(sr.filterFn);

    return `
      <div class="series-pick-card" data-pos="${pos}" onclick="selectSeriesIndex(${idx})">
        <img class="spc-poster" src="${getThumbUrl(sr.coverVideoId)}" alt="${escapeHtml(sr.title)}">
        <div class="spc-shade"></div>
        <div class="spc-content">
          <div class="spc-eye">${escapeHtml(sr.eyebrow)}</div>
          <div class="spc-title">${escapeHtml(sr.title)}</div>
          <div class="spc-meta"><i class="fa-solid fa-film"></i> ${eps.length} Eğitim Bölümü • Ücretsiz</div>
        </div>
      </div>
    `;
  }).join('');

  dots.innerHTML = TRAINING_SERIES.map((_, idx) =>
    `<button type="button" class="cf-dot ${idx === activeSeriesIndex ? 'active' : ''}" onclick="selectSeriesIndex(${idx})" aria-label="Seri ${idx + 1}"></button>`
  ).join('');

  renderSelectedSeriesDetails();
}

function stepSeriesCarousel(delta) {
  const total = TRAINING_SERIES.length;
  activeSeriesIndex = (activeSeriesIndex + delta + total) % total;
  activeSeriesEpisodeId = null;
  renderSeriesCoverflow();
}

function selectSeriesIndex(idx) {
  activeSeriesIndex = idx;
  activeSeriesEpisodeId = null;
  renderSeriesCoverflow();
}

function openSeriesInHub(slug) {
  const idx = TRAINING_SERIES.findIndex(s => s.slug === slug);
  if (idx >= 0) {
    activeSeriesIndex = idx;
    activeSeriesEpisodeId = null;
    renderSeriesCoverflow();
  }
  showPage('seriler');
}

function renderSelectedSeriesDetails() {
  const sr = TRAINING_SERIES[activeSeriesIndex];
  if (!sr) return;
  const episodes = CHANNEL_VIDEOS.filter(sr.filterFn);
  if (!activeSeriesEpisodeId || !episodes.some(e => e.id === activeSeriesEpisodeId)) {
    activeSeriesEpisodeId = episodes[0] ? episodes[0].id : null;
  }

  const eyeEl = document.getElementById('srHeroEyebrow');
  const titleEl = document.getElementById('srHeroTitle');
  const subEl = document.getElementById('srHeroSub');
  const cntBadge = document.getElementById('srEpisodeCountBadge');
  const listTot = document.getElementById('srListTotalLabel');
  const listEl = document.getElementById('srEpisodesList');

  if (eyeEl) eyeEl.textContent = sr.eyebrow;
  if (titleEl) titleEl.textContent = sr.title;
  if (subEl) subEl.textContent = sr.subtitle;
  if (cntBadge) cntBadge.textContent = `${episodes.length} Bölüm`;
  if (listTot) listTot.textContent = `${episodes.length} Eğitim`;

  if (listEl) {
    listEl.innerHTML = episodes.map((ep, i) => `
      <div class="pd-card ${ep.id === activeSeriesEpisodeId ? 'playing' : ''}" onclick="playSeriesEpisode('${ep.id}')">
        <div class="pd-card-thumb">
          <img src="${getThumbUrl(ep.id)}" alt="${escapeHtml(ep.title)}" loading="lazy">
          <span class="pd-part-pill">BÖLÜM ${i + 1}</span>
        </div>
        <div style="min-width:0">
          <div style="font-family:var(--fd);font-size:14px;font-weight:700;color:#fff;line-height:1.2;margin-bottom:4px">${escapeHtml(ep.title)}</div>
          <div style="font-family:var(--fm);font-size:10px;color:var(--sky)">${escapeHtml(ep.duration)} • ${escapeHtml(ep.instructor)}</div>
        </div>
      </div>
    `).join('');
  }

  renderSelectedSeriesPlayer();
}

function playSeriesEpisode(videoId) {
  activeSeriesEpisodeId = videoId;
  renderSelectedSeriesDetails();
}

function renderSelectedSeriesPlayer() {
  const sr = TRAINING_SERIES[activeSeriesIndex];
  if (!sr) return;
  const episodes = CHANNEL_VIDEOS.filter(sr.filterFn);
  const epIdx = Math.max(0, episodes.findIndex(e => e.id === activeSeriesEpisodeId));
  const ep = episodes[epIdx];
  if (!ep) return;

  const stage = document.getElementById('srStageMount');
  const codeEl = document.getElementById('srNowCode');
  const titleEl = document.getElementById('srNowTitle');
  const descEl = document.getElementById('srNowDesc');
  const ytBtn = document.getElementById('srYoutubeBtn');

  if (stage) {
    stage.innerHTML = currentPage === 'seriler' ? buildYoutubeEmbedHtml(ep, 0, false) : '';
  }
  if (codeEl) codeEl.textContent = `BÖLÜM ${epIdx + 1} / ${episodes.length} • ${ep.duration}`;
  if (titleEl) titleEl.textContent = ep.title;
  if (descEl) descEl.textContent = ep.desc;
  if (ytBtn) ytBtn.href = `https://www.youtube.com/watch?v=${encodeURIComponent(ep.id)}`;
}

// 6. 24 SAATLİK YAYIN AKIŞI ÇİZELGESİ
function renderScheduleTimeline() {
  const timelineEl = document.getElementById('schedTimelineList');
  if (!timelineEl) return;

  const totalCycle = Math.max(1, getTotalRotationDurationSec());
  const nowSec = getSecondsSinceMidnightLocal();
  const slots = [];
  let t = 0;
  let idx = 0;

  while (t < 86400) {
    const vid = BROADCAST_ROTATION[idx % BROADCAST_ROTATION.length];
    const dur = vid.durationSec || 1800;
    const startSec = t;
    const endSec = Math.min(86400, t + dur);
    const isNow = nowSec >= startSec && nowSec < endSec;
    const isPast = endSec <= nowSec;

    const fmtClock = (s) => {
      const hh = String(Math.floor(s / 3600) % 24).padStart(2, '0');
      const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
      return `${hh}:${mm}`;
    };

    slots.push(`
      <div class="sched-row ${isNow ? 'is-now' : (isPast ? 'is-past' : '')}" onclick="selectVideoOnHeroStage('${vid.id}')">
        <div class="sched-time">
          ${isNow ? '<span class="live-dot" style="display:inline-block;margin-right:5px"></span>' : ''}
          ${fmtClock(startSec)} – ${fmtClock(endSec)}
        </div>
        <div style="min-width:0">
          <div class="sched-title-main">${escapeHtml(vid.title)}</div>
          <div style="font-size:11.5px;color:var(--text2)">${escapeHtml(vid.instructor)}</div>
        </div>
        <div class="sched-cat-col">
          <span class="tag ${isNow ? 'primary' : ''}">${escapeHtml(vid.categoryLabel)}</span>
        </div>
        <div style="font-family:var(--fm);font-size:11px;color:var(--sky-light);text-align:right">
          ${isNow ? 'YAYINDA ▶' : escapeHtml(vid.duration)}
        </div>
      </div>
    `);

    t += dur;
    idx++;
  }

  timelineEl.innerHTML = slots.join('');

  const statCount = document.getElementById('schedStatCount');
  const statDur = document.getElementById('schedStatDuration');
  if (statCount) statCount.textContent = `${CHANNEL_VIDEOS.length} Eğitim`;
  if (statDur) statDur.textContent = `${(totalCycle / 3600).toFixed(1)} Saat Arşiv`;
}

// 7. SİNEMA VİDEO MODALI
function openVideoModal(videoId) {
  const v = CHANNEL_VIDEOS.find(x => x.id === videoId);
  if (!v) return;
  activeModalVideo = v;

  const modal = document.getElementById('videoCinemaModal');
  const catEl = document.getElementById('modalVideoCat');
  const titleEl = document.getElementById('modalVideoTitle');
  const descEl = document.getElementById('modalVideoDesc');
  const extEl = document.getElementById('modalYoutubeExtLink');
  const mount = document.getElementById('modalPlayerMount');

  if (catEl) catEl.textContent = `${v.categoryLabel} • ${v.duration}`;
  if (titleEl) titleEl.textContent = v.title;
  if (descEl) descEl.textContent = v.desc;
  if (extEl) extEl.href = `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`;
  if (mount) mount.innerHTML = buildYoutubeEmbedHtml(v, 0, true);
  if (modal) modal.classList.add('open');
}

function closeVideoModal() {
  activeModalVideo = null;
  const mount = document.getElementById('modalPlayerMount');
  if (mount) mount.innerHTML = '';
  const modal = document.getElementById('videoCinemaModal');
  if (modal) modal.classList.remove('open');
}

function watchModalVideoOnMainStage() {
  if (!activeModalVideo) return;
  const id = activeModalVideo.id;
  closeVideoModal();
  selectVideoOnHeroStage(id);
}

// 8. KAPSAMLI HİLALLİ AFET VE ACİL DURUM ÇANTASI PLANLAYICISI MOTORU
let kitActiveCategory = 'all';
let kitStatusFilter = 'all';
let kitSearchQuery = '';
let kitMetaState = {
  adults: 2,
  children: 0,
  days: 3,
  hasBaby: false,
  hasChronic: false,
  hasSenior: false,
  hasPet: false,
  lastCheckIso: '',
  customItems: []
};

function loadKitMetaState() {
  if (!privacyPrefs.functionalStorage) return;
  try {
    const raw = localStorage.getItem(KIT_META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      kitMetaState = {
        adults: Math.min(12, Math.max(1, Number(parsed.adults) || 2)),
        children: Math.min(10, Math.max(0, Number(parsed.children) || 0)),
        days: [3, 5, 7].includes(Number(parsed.days)) ? Number(parsed.days) : 3,
        hasBaby: Boolean(parsed.hasBaby),
        hasChronic: Boolean(parsed.hasChronic),
        hasSenior: Boolean(parsed.hasSenior),
        hasPet: Boolean(parsed.hasPet),
        lastCheckIso: String(parsed.lastCheckIso || ''),
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : []
      };
    }
  } catch (e) {}
}

function persistKitMetaState() {
  if (!privacyPrefs.functionalStorage) return;
  try {
    localStorage.setItem(KIT_META_STORAGE_KEY, JSON.stringify(kitMetaState));
  } catch (e) {}
}

function readSavedKitState() {
  if (!privacyPrefs.functionalStorage) return {};
  try {
    return JSON.parse(localStorage.getItem(KIT_STORAGE_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}

function getAllActiveKitItems() {
  const customMapped = (kitMetaState.customItems || []).map(c => ({
    id: c.id,
    cat: 'ozel-eklenen',
    prio: 'essential',
    title: c.title,
    detail: c.detail || 'Sizin eklediğiniz kişisel afet çantası malzemesi.',
    isCustom: true
  }));
  return [...EMERGENCY_KIT_ITEMS, ...customMapped];
}

function getDynamicItemTitle(item) {
  const persons = Math.max(1, kitMetaState.adults + kitMetaState.children);
  const days = kitMetaState.days || 3;
  if (item.dynamicQty === 'water') {
    const totalLiters = (kitMetaState.adults * 4 + kitMetaState.children * 3 + (kitMetaState.hasPet ? 1 : 0)) * days;
    return `${item.title} (Haneniz İçin: ${totalLiters} Litre)`;
  }
  if (item.dynamicQty === 'meals') {
    const totalMeals = persons * days * 2;
    return `${item.title} (En Az ${totalMeals} Hazır Öğün / Konserve)`;
  }
  if (item.dynamicQty === 'persons') {
    return `${item.title} (${persons} Adet)`;
  }
  if (item.dynamicQty === 'masks') {
    return `${item.title} (Toplam ${persons * 3} Adet)`;
  }
  return item.title;
}

function renderKitCalculatorAndHeader(doneCount, totalCount) {
  const adEl = document.getElementById('kitAdultsVal');
  const chEl = document.getElementById('kitChildrenVal');
  const daySel = document.getElementById('kitDaysSelect');
  const tbBaby = document.getElementById('kitToggleBaby');
  const tbChr = document.getElementById('kitToggleChronic');
  const tbSen = document.getElementById('kitToggleSenior');
  const tbPet = document.getElementById('kitTogglePet');

  if (adEl) adEl.textContent = String(kitMetaState.adults);
  if (chEl) chEl.textContent = String(kitMetaState.children);
  if (daySel) daySel.value = String(kitMetaState.days);
  if (tbBaby) tbBaby.checked = Boolean(kitMetaState.hasBaby);
  if (tbChr) tbChr.checked = Boolean(kitMetaState.hasChronic);
  if (tbSen) tbSen.checked = Boolean(kitMetaState.hasSenior);
  if (tbPet) tbPet.checked = Boolean(kitMetaState.hasPet);

  const persons = Math.max(1, kitMetaState.adults + kitMetaState.children);
  const days = kitMetaState.days || 3;
  const drinkWater = (kitMetaState.adults * 2.5 + kitMetaState.children * 2 + (kitMetaState.hasPet ? 0.8 : 0)) * days;
  const hygieneWater = (kitMetaState.adults * 1.5 + kitMetaState.children * 1 + (kitMetaState.hasPet ? 0.2 : 0)) * days;
  const totalWater = Math.ceil(drinkWater + hygieneWater);
  const totalMeals = persons * days * 3;
  const totalKcal = (kitMetaState.adults * 2000 + kitMetaState.children * 1400) * days;
  const recommendedBags = Math.max(1, kitMetaState.adults);

  const metricsEl = document.getElementById('kitCalculatedMetrics');
  if (metricsEl) {
    metricsEl.innerHTML = `
      <div class="kit-metric-box">
        <div class="kit-metric-lbl">Toplam Su İhtiyacı (${days} Gün)</div>
        <div class="kit-metric-val" style="color:#38BDF8">${totalWater} Litre</div>
        <div class="kit-metric-sub">${drinkWater.toFixed(0)} L içme suyu + ${hygieneWater.toFixed(0)} L temel temizlik/kullanım payı</div>
      </div>
      <div class="kit-metric-box">
        <div class="kit-metric-lbl">Beslenme ve Enerji Stoku</div>
        <div class="kit-metric-val" style="color:var(--gold)">${totalMeals} Öğün</div>
        <div class="kit-metric-sub">Yaklaşık ${totalKcal.toLocaleString('tr-TR')} kalori bozulmayan konserve, kuruyemiş ve enerji besini</div>
      </div>
      <div class="kit-metric-box">
        <div class="kit-metric-lbl">Kişisel Koruyucu Donanım</div>
        <div class="kit-metric-val" style="color:var(--green)">${persons}’er Takım</div>
        <div class="kit-metric-sub">${persons} afet düdüğü, ${persons} termal battaniye, ${persons} kafa lambası, ${persons * 3} toz maskesi</div>
      </div>
      <div class="kit-metric-box">
        <div class="kit-metric-lbl">Önerilen Çanta Dağılımı</div>
        <div class="kit-metric-val" style="color:var(--sky-light)">${recommendedBags} Sırt Çantası</div>
        <div class="kit-metric-sub">Tek ağır valiz yerine yetişkin başına 8–12 kg’ı aşmayan su geçirmez sırt çantası</div>
      </div>
    `;
  }

  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const bar = document.getElementById('kitProgressBar');
  const lbl = document.getElementById('kitProgressLabel');
  const cntEl = document.getElementById('kitCountSummary');
  const badgeEl = document.getElementById('kitReadinessBadge');
  const checkTxt = document.getElementById('kitLastCheckText');

  if (bar) bar.style.width = `${pct}%`;
  if (lbl) lbl.textContent = `%${pct}`;
  if (cntEl) cntEl.textContent = `${doneCount} / ${totalCount} Malzeme Hazır`;

  if (badgeEl) {
    if (pct === 0) {
      badgeEl.textContent = 'Henüz Başlanmadı';
      badgeEl.className = 'tag';
    } else if (pct < 40) {
      badgeEl.textContent = 'Başlangıç Aşaması';
      badgeEl.className = 'tag gold';
    } else if (pct < 75) {
      badgeEl.textContent = 'İyi Seviye • Eksikleri Tamamlayın';
      badgeEl.className = 'tag primary';
    } else if (pct < 100) {
      badgeEl.textContent = 'Çok İyi • Neredeyse Tamam';
      badgeEl.className = 'tag green';
    } else {
      badgeEl.textContent = 'Tam Hazır • Örnek Afet Gönüllüsü';
      badgeEl.className = 'tag green';
    }
  }

  if (checkTxt) {
    if (kitMetaState.lastCheckIso) {
      const d = new Date(kitMetaState.lastCheckIso);
      const next = new Date(d.getTime());
      next.setMonth(next.getMonth() + 6);
      const fmt = (dt) => dt.toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });
      checkTxt.textContent = `Son Kontrol: ${fmt(d)} • Sonraki Yenileme: ${fmt(next)}`;
    } else {
      checkTxt.textContent = '6 Aylık Son Kullanma Kontrolü: Henüz Kaydedilmedi';
    }
  }
}

function renderEmergencyKitChecklist() {
  const sectionsWrap = document.getElementById('emergencyKitSectionsWrap');
  const catTabsEl = document.getElementById('kitCategoryTabsRow');
  if (!sectionsWrap) return;

  const saved = readSavedKitState();
  const allItems = getAllActiveKitItems();
  const totalCount = allItems.length;
  const doneCount = allItems.filter(it => Boolean(saved[it.id])).length;

  renderKitCalculatorAndHeader(doneCount, totalCount);

  const allCategories = [...EMERGENCY_KIT_CATEGORIES];
  if ((kitMetaState.customItems || []).length > 0) {
    allCategories.push({
      id: 'ozel-eklenen',
      title: '9. Kişisel Ek Malzemelerim',
      iconHtml: '<i class="fa-solid fa-star" style="color:var(--gold)"></i>',
      desc: 'Kendi ihtiyacınıza göre çantanıza özel olarak eklediğiniz malzemeler.'
    });
  }

  if (catTabsEl) {
    const tabsHtml = [
      `<button type="button" class="cat-filter-pill ${kitActiveCategory === 'all' ? 'active' : ''}" onclick="setKitActiveCategory('all')">Tüm Kategoriler (${totalCount})</button>`,
      ...allCategories.map(cat => {
        const cItems = allItems.filter(i => i.cat === cat.id);
        const cDone = cItems.filter(i => Boolean(saved[i.id])).length;
        const shortName = cat.shortTitle || cat.title.replace(/^\d+\.\s*/, '');
        return `<button type="button" class="cat-filter-pill ${kitActiveCategory === cat.id ? 'active' : ''}" onclick="setKitActiveCategory('${cat.id}')">${escapeHtml(shortName)} (${cDone}/${cItems.length})</button>`;
      })
    ];
    catTabsEl.innerHTML = tabsHtml.join('');
  }

  const q = kitSearchQuery.toLocaleLowerCase('tr-TR');
  const activeSpecialKeys = {
    hasBaby: kitMetaState.hasBaby,
    hasChronic: kitMetaState.hasChronic,
    hasSenior: kitMetaState.hasSenior,
    hasPet: kitMetaState.hasPet
  };

  const renderedSections = [];
  allCategories.forEach(cat => {
    if (kitActiveCategory !== 'all' && kitActiveCategory !== cat.id) return;
    const catAll = allItems.filter(i => i.cat === cat.id);
    const catDoneCount = catAll.filter(i => Boolean(saved[i.id])).length;

    const filtered = catAll.filter(item => {
      const isChecked = Boolean(saved[item.id]);
      if (kitStatusFilter === 'missing' && isChecked) return false;
      if (kitStatusFilter === 'done' && !isChecked) return false;
      if (kitStatusFilter === 'critical' && item.prio !== 'critical' && !(item.special && activeSpecialKeys[item.special])) return false;
      if (q) {
        const hay = `${item.title} ${item.detail}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) return;

    const cardsHtml = filtered.map(item => {
      const checked = Boolean(saved[item.id]);
      const isHighlightedSpecial = item.special && activeSpecialKeys[item.special];
      let prioBadge = '<span class="kit-prio-badge kit-prio-essential">Önemli</span>';
      if (item.prio === 'critical' || isHighlightedSpecial) {
        prioBadge = `<span class="kit-prio-badge kit-prio-critical">${isHighlightedSpecial ? 'Haneniz İçin Kritik' : 'Hayati Öncelik'}</span>`;
      } else if (item.prio === 'special') {
        prioBadge = '<span class="kit-prio-badge kit-prio-special">Özel Grup</span>';
      }

      return `
        <label class="chk-item ${checked ? 'done' : ''}">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleKitChecklistItem('${item.id}', this.checked)">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:4px">
              <span style="font-weight:700;font-size:13.8px;color:#fff;line-height:1.3">${escapeHtml(getDynamicItemTitle(item))}</span>
              <div style="display:flex;align-items:center;gap:6px">
                ${prioBadge}
                ${item.isCustom ? `<button type="button" class="kit-del-btn" onclick="event.preventDefault(); deleteCustomKitItem('${item.id}')" title="Sil">✕</button>` : ''}
              </div>
            </div>
            <div style="font-size:12.1px;color:var(--text2);line-height:1.48">${escapeHtml(item.detail)}</div>
          </div>
        </label>
      `;
    }).join('');

    renderedSections.push(`
      <div class="kit-cat-section">
        <div class="kit-cat-header">
          <div>
            <h3 class="kit-cat-title">${cat.iconHtml} <span>${escapeHtml(cat.title)}</span></h3>
            <p style="font-size:12.5px;color:var(--text2);margin-top:3px">${escapeHtml(cat.desc)}</p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="tag ${catDoneCount === catAll.length ? 'green' : 'primary'}">${catDoneCount} / ${catAll.length} Hazır</span>
            <button type="button" class="sec-link" onclick="markEntireKitCategory('${cat.id}', ${catDoneCount < catAll.length})">
              ${catDoneCount < catAll.length ? 'Tümünü İşaretle' : 'İşaretleri Kaldır'}
            </button>
          </div>
        </div>
        <div class="checklist-grid">${cardsHtml}</div>
      </div>
    `);
  });

  sectionsWrap.innerHTML = renderedSections.length > 0
    ? renderedSections.join('')
    : `<div class="cp-card" style="text-align:center;color:var(--text2)">Seçtiğiniz filtreye uygun malzeme bulunamadı. <button type="button" class="sec-link" style="margin-left:8px" onclick="setKitStatusFilter('all'); setKitActiveCategory('all');">Tümünü Göster</button></div>`;
}

function toggleKitChecklistItem(itemId, checked) {
  const saved = readSavedKitState();
  saved[itemId] = Boolean(checked);
  if (privacyPrefs.functionalStorage) {
    try { localStorage.setItem(KIT_STORAGE_KEY, JSON.stringify(saved)); } catch (e) {}
  }
  renderEmergencyKitChecklist();
}

function markEntireKitCategory(catId, shouldCheck) {
  const saved = readSavedKitState();
  getAllActiveKitItems().forEach(item => {
    if (item.cat === catId) {
      saved[item.id] = Boolean(shouldCheck);
    }
  });
  if (privacyPrefs.functionalStorage) {
    try { localStorage.setItem(KIT_STORAGE_KEY, JSON.stringify(saved)); } catch (e) {}
  }
  renderEmergencyKitChecklist();
  showToast(shouldCheck ? 'Kategorideki tüm malzemeler hazır olarak işaretlendi.' : 'Kategori işaretleri kaldırıldı.');
}

function updateKitProfileCount(field, delta) {
  if (field === 'adults') {
    kitMetaState.adults = Math.min(12, Math.max(1, kitMetaState.adults + delta));
  } else if (field === 'children') {
    kitMetaState.children = Math.min(10, Math.max(0, kitMetaState.children + delta));
  }
  persistKitMetaState();
  renderEmergencyKitChecklist();
}

function updateKitProfileDays(val) {
  const d = Number(val);
  kitMetaState.days = [3, 5, 7].includes(d) ? d : 3;
  persistKitMetaState();
  renderEmergencyKitChecklist();
}

function toggleKitSpecialGroup(key, checked) {
  kitMetaState[key] = Boolean(checked);
  persistKitMetaState();
  renderEmergencyKitChecklist();
}

function setKitActiveCategory(catId) {
  kitActiveCategory = catId;
  renderEmergencyKitChecklist();
}

function setKitStatusFilter(statusKey) {
  kitStatusFilter = statusKey;
  document.querySelectorAll('#kitStatusFilterRow .cat-filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.kstatus === statusKey);
  });
  renderEmergencyKitChecklist();
}

function setKitSearchQuery(query) {
  kitSearchQuery = String(query || '').trim();
  renderEmergencyKitChecklist();
}

function recordKitInspectionToday() {
  kitMetaState.lastCheckIso = new Date().toISOString();
  persistKitMetaState();
  renderEmergencyKitChecklist();
  showToast('Bugünkü kontrol tarihiniz kaydedildi. 6 ay sonra su, gıda, pil ve ilaç son kullanma tarihlerini yenileyin.');
}

function addCustomKitItem(ev) {
  ev.preventDefault();
  const titleInp = document.getElementById('customKitTitle');
  const detailInp = document.getElementById('customKitDetail');
  const title = titleInp ? titleInp.value.trim() : '';
  const detail = detailInp ? detailInp.value.trim() : '';
  if (!title) return;

  const newId = 'custom_' + Date.now();
  kitMetaState.customItems = kitMetaState.customItems || [];
  kitMetaState.customItems.push({
    id: newId,
    title,
    detail: detail || 'Kişisel ek malzeme'
  });
  persistKitMetaState();
  if (titleInp) titleInp.value = '';
  if (detailInp) detailInp.value = '';
  kitActiveCategory = 'all';
  renderEmergencyKitChecklist();
  showToast(`“${title}” afet çantası listenize eklendi.`);
}

function deleteCustomKitItem(itemId) {
  kitMetaState.customItems = (kitMetaState.customItems || []).filter(i => i.id !== itemId);
  const saved = readSavedKitState();
  delete saved[itemId];
  if (privacyPrefs.functionalStorage) {
    try { localStorage.setItem(KIT_STORAGE_KEY, JSON.stringify(saved)); } catch (e) {}
  }
  persistKitMetaState();
  renderEmergencyKitChecklist();
  showToast('Özel malzeme listeden kaldırıldı.');
}

function copyMissingKitItems() {
  const saved = readSavedKitState();
  const missing = getAllActiveKitItems().filter(i => !saved[i.id]);
  if (missing.length === 0) {
    showToast('Harika! Afet çantanızda eksik malzeme kalmadı.');
    return;
  }
  const lines = [
    `TAGEP Afet ve Acil Durum Çantası Eksik Listesi (${missing.length} Malzeme):`,
    ...missing.map((m, idx) => `${idx + 1}. ${getDynamicItemTitle(m)}`)
  ].join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lines).then(() => {
      showToast(`${missing.length} eksik malzeme alışveriş listesi olarak panoya kopyalandı!`);
    }).catch(() => {
      showToast('Kopyalama izni verilemedi, Yazdır düğmesini kullanabilirsiniz.');
    });
  }
}

function resetEmergencyKitChecklist() {
  try {
    localStorage.removeItem(KIT_STORAGE_KEY);
    localStorage.removeItem(KIT_META_STORAGE_KEY);
  } catch (e) {}
  kitMetaState = {
    adults: 2,
    children: 0,
    days: 3,
    hasBaby: false,
    hasChronic: false,
    hasSenior: false,
    hasPet: false,
    lastCheckIso: '',
    customItems: []
  };
  kitActiveCategory = 'all';
  kitStatusFilter = 'all';
  kitSearchQuery = '';
  const sInp = document.getElementById('kitSearchInput');
  if (sInp) sInp.value = '';
  renderEmergencyKitChecklist();
  showToast('Afet çantası kontrol listesi ve hane ayarları sıfırlandı.');
}

// 9. GÖNÜLLÜ OL FORMU & KVKK HUKUKİ SEKMELERİ
function handleVolunteerSubmit(ev) {
  ev.preventDefault();
  const name = document.getElementById('volName')?.value.trim() || '';
  const city = document.getElementById('volCity')?.value.trim() || '';
  const email = document.getElementById('volEmail')?.value.trim() || '';
  const role = document.getElementById('volRole')?.value || '';
  const notes = document.getElementById('volNotes')?.value.trim() || '';
  const kvkkOk = document.getElementById('volKvkkCheck')?.checked;

  if (!name || !city || !email || !kvkkOk) {
    showToast('Lütfen zorunlu alanları doldurun ve KVKK onayını işaretleyin.');
    return;
  }

  const fb = document.getElementById('volSubmitFeedback');
  if (fb) {
    fb.style.display = 'block';
    fb.innerHTML = `
      <strong><i class="fa-solid fa-circle-check"></i> Teşekkürler ${escapeHtml(name)}!</strong><br>
      Gönüllülük başvurunuz (<em>${escapeHtml(role)} — ${escapeHtml(city)}</em>) kaydedildi. Canlı eğitim oturumlarımıza üstteki <strong>“Canlı Ders”</strong> butonundan hemen katılabilir, YouTube eğitim kanalımıza abone olarak yeni dersleri takip edebilirsiniz.
    `;
  }
  ev.target.reset();
  showToast('TAGEP Gönüllü başvurunuz başarıyla alındı!');
}

function selectLegalDocument(docKey) {
  const bodyEl = document.getElementById('legalDocumentBody');
  if (!bodyEl || !LEGAL_DOCUMENTS[docKey]) return;
  document.querySelectorAll('.legal-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.doc === docKey);
  });
  bodyEl.innerHTML = LEGAL_DOCUMENTS[docKey];
}

// 10. MOBİL DOKUNMATİK SWIPE (3D COVERFLOW İÇİN) VE BAŞLANGIÇ
function initCoverflowTouchSwipe() {
  const showcase = document.getElementById('seriesShowcase');
  if (!showcase) return;
  let startX = 0;
  showcase.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length === 1) startX = e.touches[0].clientX;
  }, { passive: true });
  showcase.addEventListener('touchend', (e) => {
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 42) {
      stepSeriesCarousel(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeVideoModal();
    closePrivacySettingsModal();
  }
});

// Sayfa geçişinde Eğitim Serileri sekmesine girildiğinde aktif bölüm oynatıcısını yükle
const _origShowPage = showPage;
showPage = function (pageId) {
  _origShowPage(pageId);
  if (pageId === 'seriler') {
    renderSelectedSeriesPlayer();
  }
};

// ==========================================================================
// 11. AÇIK KAYNAK ARAÇLAR: CANLI DEPREM, TOPLANMA ALANLARI, DÜDÜK, SOS & CÜZDAN KARTI
// ==========================================================================
const SAVED_ASSEMBLY_STORAGE_KEY = 'tagep_tv_saved_assembly_v1';
const WALLET_CARD_STORAGE_KEY = 'tagep_tv_wallet_card_v1';

// 81 İl Koordinat Merkezi (Açık Harita / Overpass Toplanma Alanı Sorgulama İçin)
const TURKEY_CITIES_COORDS = [
  ['Adana', 37.000, 35.321], ['Adıyaman', 37.764, 38.278], ['Afyonkarahisar', 38.756, 30.538],
  ['Ağrı', 39.719, 43.051], ['Aksaray', 38.368, 34.029], ['Amasya', 40.652, 35.833],
  ['Ankara', 39.925, 32.836], ['Antalya', 36.896, 30.713], ['Ardahan', 41.110, 42.702],
  ['Artvin', 41.182, 41.818], ['Aydın', 37.844, 27.845], ['Balıkesir', 39.648, 27.882],
  ['Bartın', 41.635, 32.337], ['Batman', 37.881, 41.135], ['Bayburt', 40.255, 40.224],
  ['Bilecik', 40.142, 29.979], ['Bingöl', 38.885, 40.498], ['Bitlis', 38.400, 42.109],
  ['Bolu', 40.735, 31.606], ['Burdur', 37.720, 30.290], ['Bursa', 40.188, 29.061],
  ['Çanakkale', 40.155, 26.414], ['Çankırı', 40.601, 33.613], ['Çorum', 40.549, 34.953],
  ['Denizli', 37.776, 29.086], ['Diyarbakır', 37.914, 40.230], ['Düzce', 40.843, 31.156],
  ['Edirne', 41.677, 26.555], ['Elazığ', 38.674, 39.222], ['Erzincan', 39.750, 39.500],
  ['Erzurum', 39.904, 41.267], ['Eskişehir', 39.776, 30.520], ['Gaziantep', 37.066, 37.383],
  ['Giresun', 40.912, 38.389], ['Gümüşhane', 40.460, 39.481], ['Hakkari', 37.574, 43.740],
  ['Hatay', 36.202, 36.160], ['Iğdır', 39.920, 44.045], ['Isparta', 37.764, 30.556],
  ['İstanbul', 41.008, 28.978], ['İzmir', 38.423, 27.142], ['Kahramanmaraş', 37.575, 36.922],
  ['Karabük', 41.206, 32.620], ['Karaman', 37.175, 33.228], ['Kars', 40.601, 43.097],
  ['Kastamonu', 41.388, 33.782], ['Kayseri', 38.731, 35.478], ['Kırıkkale', 39.846, 33.515],
  ['Kırklareli', 41.733, 27.225], ['Kırşehir', 39.142, 34.170], ['Kilis', 36.718, 37.121],
  ['Kocaeli', 40.765, 29.940], ['Konya', 37.874, 32.493], ['Kütahya', 39.419, 29.983],
  ['Malatya', 38.355, 38.309], ['Manisa', 38.619, 27.428], ['Mardin', 37.321, 40.724],
  ['Mersin', 36.812, 34.641], ['Muğla', 37.215, 28.363], ['Muş', 38.743, 41.506],
  ['Nevşehir', 38.624, 34.723], ['Niğde', 37.966, 34.679], ['Ordu', 40.986, 37.879],
  ['Osmaniye', 37.074, 36.247], ['Rize', 41.020, 40.523], ['Sakarya', 40.756, 30.378],
  ['Samsun', 41.286, 36.330], ['Şanlıurfa', 37.167, 38.795], ['Siirt', 37.933, 41.950],
  ['Sinop', 42.023, 35.153], ['Sivas', 39.747, 37.017], ['Şırnak', 37.516, 42.461],
  ['Tekirdağ', 40.983, 27.516], ['Tokat', 40.316, 36.554], ['Trabzon', 41.002, 39.716],
  ['Tunceli', 39.107, 39.540], ['Uşak', 38.682, 29.408], ['Van', 38.494, 43.380],
  ['Yalova', 40.650, 29.266], ['Yozgat', 39.818, 34.814], ['Zonguldak', 41.456, 31.798]
];

let eqMapInstance = null;
let eqMarkersLayer = null;
let assemblyMarkersLayer = null;
let eqTurkeyMaskApplied = false;
let eqTurkeyGeoJson = null;
let eqSourceKey = 'kandilli';
let eqMinMagnitude = 0;
let eqSearchQuery = '';
let eqTurkeyOnly = true;
let cachedEarthquakes = [];
let eqHasInitialized = false;

const TURKEY_PAN_BOUNDS = [[35.35, 25.00], [42.55, 45.45]];
const TURKEY_FIT_BOUNDS = [[35.75, 25.60], [42.20, 44.85]];

function isInsideTurkeyFrame(lat, lng) {
  if (Number.isNaN(lat) || Number.isNaN(lng)) return false;
  return lat >= 35.65 && lat <= 42.30 && lng >= 25.55 && lng <= 44.90;
}

function fitTurkeyMapBounds() {
  if (!eqMapInstance || typeof L === 'undefined') return;
  eqMapInstance.fitBounds(TURKEY_FIT_BOUNDS, { padding: [8, 8], animate: true });
}

async function applyTurkeyShapedFrameToMap() {
  if (!eqMapInstance || eqTurkeyMaskApplied || typeof L === 'undefined') return;
  try {
    if (!eqTurkeyGeoJson) {
      const res = await fetch('turkey-border.json?v=20261231f');
      if (!res.ok) return;
      eqTurkeyGeoJson = await res.json();
    }
    const coordsList = eqTurkeyGeoJson?.coordinates;
    if (!Array.isArray(coordsList) || coordsList.length === 0) return;

    if (!eqMapInstance.getPane('turkeyMaskPane')) {
      const maskPane = eqMapInstance.createPane('turkeyMaskPane');
      maskPane.style.zIndex = 350;
      maskPane.style.pointerEvents = 'none';
    }

    // Dış dünya halkası eksi Türkiye çokgenleri = Yalnızca Türkiye şekli içinde açık harita!
    const worldOuter = [
      [85, -180],
      [85, 180],
      [-85, 180],
      [-85, -180]
    ];
    const turkeyHoles = [];
    coordsList.forEach(poly => {
      if (Array.isArray(poly) && Array.isArray(poly[0])) {
        turkeyHoles.push(poly[0].map(([lng, lat]) => [lat, lng]));
      }
    });

    L.polygon([worldOuter, ...turkeyHoles], {
      pane: 'turkeyMaskPane',
      fillColor: '#020E1E',
      fillOpacity: 0.96,
      fillRule: 'evenodd',
      color: '#38BDF8',
      weight: 2.6,
      opacity: 0.95,
      interactive: false
    }).addTo(eqMapInstance);

    L.geoJSON(eqTurkeyGeoJson, {
      pane: 'turkeyMaskPane',
      style: {
        color: '#F59E0B',
        weight: 1.1,
        opacity: 0.5,
        fill: false
      },
      interactive: false
    }).addTo(eqMapInstance);

    eqTurkeyMaskApplied = true;
  } catch (e) {}
}

function toggleEarthquakeTurkeyScope() {
  eqTurkeyOnly = !eqTurkeyOnly;
  const btn = document.getElementById('eqScopeTurkeyBtn');
  if (btn) {
    btn.classList.toggle('active', eqTurkeyOnly);
    btn.textContent = eqTurkeyOnly ? 'Sadece Türkiye İçi' : 'Türkiye + Yakın Denizler';
  }
  renderEarthquakeListAndMarkers();
}

function populateCitySelector81() {
  const sel = document.getElementById('assemblyTrCitySelect');
  if (!sel || sel.options.length > 0) return;
  sel.innerHTML = [
    '<option value="">81 İlden Birini Seçin...</option>',
    ...TURKEY_CITIES_COORDS.map(([name]) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
  ].join('');
}

function initDisasterMapAndFeeds() {
  populateCitySelector81();
  renderSavedAssemblyBanner();

  if (typeof L !== 'undefined' && !eqMapInstance) {
    const mapEl = document.getElementById('disasterLeafletMap');
    if (mapEl) {
      const bounds = L.latLngBounds(TURKEY_PAN_BOUNDS);
      eqMapInstance = L.map('disasterLeafletMap', {
        zoomControl: true,
        zoomSnap: 0.25,
        minZoom: window.innerWidth < 640 ? 4.25 : 5.25,
        maxZoom: 18,
        maxBounds: bounds,
        maxBoundsViscosity: 1.0
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        noWrap: true,
        bounds: bounds,
        attribution: '© OpenStreetMap'
      }).addTo(eqMapInstance);
      eqMapInstance.fitBounds(TURKEY_FIT_BOUNDS, { padding: [8, 8] });
      eqMarkersLayer = L.layerGroup().addTo(eqMapInstance);
      assemblyMarkersLayer = L.layerGroup().addTo(eqMapInstance);
      applyTurkeyShapedFrameToMap();
    }
  }

  if (eqMapInstance) {
    setTimeout(() => {
      eqMapInstance.invalidateSize();
      if (!eqTurkeyMaskApplied) applyTurkeyShapedFrameToMap();
    }, 160);
  }

  if (!eqHasInitialized) {
    eqHasInitialized = true;
    refreshEarthquakeFeed(false);
  }
}

async function refreshEarthquakeFeed(showFeedbackToast = false) {
  const statusEl = document.getElementById('eqListStatusTitle');
  if (statusEl) statusEl.textContent = `${eqSourceKey === 'kandilli' ? 'KANDİLLİ' : 'AFAD'} VERİSİ ALINIYOR...`;

  try {
    const url = `https://api.orhanaydogdu.com.tr/deprem/${eqSourceKey}/live`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    cachedEarthquakes = Array.isArray(json.result) ? json.result : [];
    renderEarthquakeListAndMarkers();
    if (statusEl) statusEl.textContent = `${eqSourceKey === 'kandilli' ? 'KANDİLLİ' : 'AFAD'} • CANLI (${cachedEarthquakes.length})`;
    if (showFeedbackToast) showToast('Son deprem verileri güncellendi.');
  } catch (err) {
    if (statusEl) statusEl.textContent = 'DEPREM VERİSİ ALINAMADI (BAĞLANTIYI KONTROL EDİN)';
    const listEl = document.getElementById('earthquakeListMount');
    if (listEl) {
      listEl.innerHTML = '<div style="padding:12px;color:var(--text2);font-size:13px">Şu anda canlı deprem akışına ulaşılamadı. Tekrar denemek için “Depremleri Güncelle” düğmesine tıklayın.</div>';
    }
  }
}

function setEarthquakeSource(src) {
  eqSourceKey = src === 'afad' ? 'afad' : 'kandilli';
  document.getElementById('eqSrcKandilli')?.classList.toggle('active', eqSourceKey === 'kandilli');
  document.getElementById('eqSrcAfad')?.classList.toggle('active', eqSourceKey === 'afad');
  refreshEarthquakeFeed(true);
}

function setEarthquakeMinMag(val) {
  eqMinMagnitude = Number(val) || 0;
  renderEarthquakeListAndMarkers();
}

function setEarthquakeSearch(q) {
  eqSearchQuery = String(q || '').trim().toLocaleLowerCase('tr-TR');
  renderEarthquakeListAndMarkers();
}

function renderEarthquakeListAndMarkers() {
  const listEl = document.getElementById('earthquakeListMount');
  const countPill = document.getElementById('eqCountPill');
  if (!listEl) return;

  const filtered = cachedEarthquakes.filter(eq => {
    const mag = Number(eq.mag) || 0;
    if (mag < eqMinMagnitude) return false;
    const coords = eq.geojson?.coordinates || [];
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (eqTurkeyOnly && !isInsideTurkeyFrame(lat, lng)) return false;
    if (eqSearchQuery) {
      const city = eq.location_properties?.closestCity?.name || '';
      const hay = `${eq.title || ''} ${city}`.toLocaleLowerCase('tr-TR');
      if (!hay.includes(eqSearchQuery)) return false;
    }
    return true;
  });

  if (countPill) countPill.textContent = `${filtered.length} Kayıt`;
  if (eqMarkersLayer) eqMarkersLayer.clearLayers();

  if (filtered.length === 0) {
    listEl.innerHTML = '<div style="padding:12px;color:var(--text2);font-size:13px">Seçili büyüklük veya arama kriterine uygun deprem kaydı bulunamadı.</div>';
    return;
  }

  listEl.innerHTML = filtered.slice(0, 40).map((eq, idx) => {
    const mag = Number(eq.mag) || 0;
    const cls = mag >= 4.0 ? 'eq-mag-high' : (mag >= 3.0 ? 'eq-mag-mid' : 'eq-mag-low');
    const coords = eq.geojson?.coordinates || [];
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    const depth = Number(eq.depth) || 0;

    if (eqMarkersLayer && !Number.isNaN(lat) && !Number.isNaN(lng)) {
      const col = mag >= 4.0 ? '#EF4444' : (mag >= 3.0 ? '#F59E0B' : '#38BDF8');
      L.circleMarker([lat, lng], {
        radius: Math.max(5, Math.min(20, mag * 3.2)),
        color: '#ffffff',
        weight: 1.5,
        fillColor: col,
        fillOpacity: 0.78
      })
        .bindPopup(`<strong>${escapeHtml(eq.title)}</strong><br>Büyüklük: <b>${mag.toFixed(1)}</b> • Derinlik: ${depth} km<br>${escapeHtml(eq.date_time || '')}`)
        .addTo(eqMarkersLayer);
    }

    return `
      <div class="eq-row-card" onclick="focusEarthquakeOnMap(${lat}, ${lng}, decodeURIComponent('${encodeURIComponent(eq.title || '')}'))">
        <div class="eq-mag-badge ${cls}">${mag.toFixed(1)}</div>
        <div style="min-width:0">
          <div style="font-family:var(--fd);font-size:14.5px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(eq.title)}</div>
          <div style="font-family:var(--fm);font-size:10.5px;color:var(--sky-light);margin-top:2px">
            ${escapeHtml(eq.date_time || '')} • Derinlik: ${depth} km
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function focusEarthquakeOnMap(lat, lng, title) {
  if (!eqMapInstance || Number.isNaN(lat) || Number.isNaN(lng)) return;
  eqMapInstance.setView([lat, lng], 9, { animate: true });
  showToast(`Haritada odaklandı: ${title}`);
}

// TOPLANMA ALANLARI: 10 DEPREM İLİ (GITHUB RKursatV) + 81 İL & GPS OVERPASS
async function loadAfadGithubProvince() {
  const prov = document.getElementById('assemblyAfadProvinceSelect')?.value;
  const sumEl = document.getElementById('assemblyResultsSummary');
  const gridEl = document.getElementById('assemblyResultsGrid');
  if (!prov || !sumEl || !gridEl) {
    showToast('Lütfen listeden 10 ilden birini seçin.');
    return;
  }

  sumEl.textContent = `${prov} ili AFAD toplanma alanları açık GitHub arşivinden yükleniyor...`;
  gridEl.innerHTML = '';

  try {
    const rawUrl = `https://raw.githubusercontent.com/RKursatV/afad-toplanma-alani-acik-veri/main/iller/${encodeURIComponent(prov)}.json`;
    const res = await fetch(rawUrl);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const rootKey = Object.keys(data)[0];
    const ilceler = data[rootKey]?.ilceler || {};
    const items = [];
    Object.values(ilceler).forEach(ilce => {
      Object.values(ilce.mahalleler || {}).forEach(mah => {
        Object.values(mah.toplanmaAlanlari || {}).forEach(pt => {
          if (pt && pt.tesis_adi) items.push(pt);
        });
      });
    });

    const unique = [];
    const seen = new Set();
    for (const p of items) {
      const key = p.id || `${p.tesis_adi}-${p.x}-${p.y}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push({
          name: p.tesis_adi,
          sub: `${p.ilce_adi || ''} / ${p.mahalle_adi || ''}`,
          addr: p.acik_adres || '',
          lat: Number(p.y),
          lng: Number(p.x)
        });
      }
      if (unique.length >= 60) break;
    }

    renderAssemblyPointsResult(unique, `${prov} AFAD Açık Veri Arşivi — İlk ${unique.length} toplanma alanı gösteriliyor (Toplam ${items.length} kayıt)`);
  } catch (err) {
    sumEl.textContent = `${prov} verisi şu anda yüklenemedi. Aşağıdan 81 il haritasını veya e-Devlet bağlantısını kullanabilirsiniz.`;
  }
}

async function queryOverpassAssemblyPoints(lat, lng, radiusMeters, label) {
  const sumEl = document.getElementById('assemblyResultsSummary');
  const gridEl = document.getElementById('assemblyResultsGrid');
  if (sumEl) sumEl.textContent = `${label} çevresindeki OpenStreetMap toplanma alanları taranıyor...`;
  if (gridEl) gridEl.innerHTML = '';

  const degDelta = radiusMeters / 111000;
  const s = (lat - degDelta).toFixed(4);
  const n = (lat + degDelta).toFixed(4);
  const w = (lng - degDelta).toFixed(4);
  const e = (lng + degDelta).toFixed(4);
  const q = `[out:json][timeout:12];(node["emergency"="assembly_point"](${s},${w},${n},${e});way["emergency"="assembly_point"](${s},${w},${n},${e}););out center 50;`;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(q)
    });
    if (!res.ok) throw new Error('Overpass HTTP ' + res.status);
    const json = await res.json();
    const els = Array.isArray(json.elements) ? json.elements : [];

    const pts = els.map(el => {
      const pLat = el.lat ?? el.center?.lat;
      const pLng = el.lon ?? el.center?.lon;
      const tags = el.tags || {};
      const distKm = computeHaversineKm(lat, lng, Number(pLat), Number(pLng));
      return {
        name: tags.name || tags.description || `Acil Toplanma Noktası (#${el.id})`,
        sub: distKm !== null ? `Yaklaşık ${distKm < 1 ? Math.round(distKm * 1000) + ' m' : distKm.toFixed(2) + ' km'} uzaklıkta` : label,
        addr: tags['addr:full'] || tags['addr:street'] || label,
        lat: Number(pLat),
        lng: Number(pLng),
        distKm: distKm ?? 9999
      };
    }).filter(x => !Number.isNaN(x.lat) && !Number.isNaN(x.lng)).sort((a, b) => a.distKm - b.distKm);

    if (eqMapInstance) {
      eqMapInstance.setView([lat, lng], 12, { animate: true });
    }
    renderAssemblyPointsResult(pts, `${label} yakınında OpenStreetMap açık verisinde ${pts.length} toplanma alanı bulundu.`);
  } catch (err) {
    if (sumEl) sumEl.textContent = `${label} açık harita servisi şu an yoğun. Resmi sorgulama için üstteki “e-Devlet Resmi Sorgulama” düğmesini kullanabilirsiniz.`;
  }
}

function loadOsmAssemblyForSelectedCity() {
  const cityName = document.getElementById('assemblyTrCitySelect')?.value;
  const match = TURKEY_CITIES_COORDS.find(c => c[0] === cityName);
  if (!match) {
    showToast('Lütfen 81 ilden birini seçin.');
    return;
  }
  queryOverpassAssemblyPoints(match[1], match[2], 14000, match[0]);
}

function findNearbyAssemblyByGPS() {
  if (!navigator.geolocation) {
    showToast('Tarayıcınız konum servisini desteklemiyor. İl seçerek arayabilirsiniz.');
    return;
  }
  showToast('GPS konumunuz alınıyor...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      queryOverpassAssemblyPoints(pos.coords.latitude, pos.coords.longitude, 7000, 'GPS Konumunuz');
    },
    () => {
      showToast('Konum izni alınamadı. Yukarıdan il seçerek arama yapabilirsiniz.');
    },
    { enableHighAccuracy: true, timeout: 9000 }
  );
}

function computeHaversineKm(lat1, lon1, lat2, lon2) {
  if ([lat1, lon1, lat2, lon2].some(Number.isNaN)) return null;
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function renderAssemblyPointsResult(points, summaryText) {
  const sumEl = document.getElementById('assemblyResultsSummary');
  const gridEl = document.getElementById('assemblyResultsGrid');
  if (sumEl) sumEl.textContent = summaryText;
  if (!gridEl) return;

  if (assemblyMarkersLayer) assemblyMarkersLayer.clearLayers();
  if (points.length === 0) {
    gridEl.innerHTML = '<div style="padding:12px;color:var(--text2);font-size:13px">Bu alanda açık veri kaydı bulunamadı. Resmi adresinizdeki toplanma alanı için üstteki <strong>e-Devlet Resmi Sorgulama</strong> düğmesini kullanabilirsiniz.</div>';
    return;
  }

  if (assemblyMarkersLayer && points[0] && eqMapInstance) {
    eqMapInstance.setView([points[0].lat, points[0].lng], 12, { animate: true });
  }

  gridEl.innerHTML = points.slice(0, 24).map((p, idx) => {
    if (assemblyMarkersLayer && !Number.isNaN(p.lat) && !Number.isNaN(p.lng)) {
      L.circleMarker([p.lat, p.lng], {
        radius: 7,
        color: '#ffffff',
        weight: 1.5,
        fillColor: '#10B981',
        fillOpacity: 0.9
      }).bindPopup(`<strong>Toplanma Alanı: ${escapeHtml(p.name)}</strong><br>${escapeHtml(p.sub)}<br>${escapeHtml(p.addr)}`).addTo(assemblyMarkersLayer);
    }

    const encodedName = encodeURIComponent(p.name);
    const encodedSub = encodeURIComponent(`${p.sub}${p.addr ? ' — ' + p.addr : ''}`);
    return `
      <div class="assembly-card">
        <div>
          <div style="font-family:var(--fm);font-size:10px;color:#6EE7B7;margin-bottom:3px">${escapeHtml(p.sub)}</div>
          <div style="font-family:var(--fd);font-size:1.12rem;font-weight:700;color:#fff;margin-bottom:4px">${escapeHtml(p.name)}</div>
          <div style="font-size:12px;color:var(--text2);line-height:1.4">${escapeHtml(p.addr)}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
          <a href="https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=17/${p.lat}/${p.lng}" target="_blank" rel="noopener noreferrer" class="sec-link" style="font-size:10px;padding:4px 9px">
            <i class="fa-solid fa-route"></i> Haritada Gör
          </a>
          <button type="button" class="sec-link" style="font-size:10px;padding:4px 9px;border-color:rgba(16,185,129,0.55);color:#6EE7B7" onclick="saveMyAssemblyPoint(decodeURIComponent('${encodedName}'), decodeURIComponent('${encodedSub}'), ${p.lat}, ${p.lng})">
            <i class="fa-solid fa-bookmark"></i> Ev Alanım Yap
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function saveMyAssemblyPoint(name, detail, lat, lng) {
  const payload = { name, detail, lat, lng };
  if (privacyPrefs.functionalStorage) {
    try { localStorage.setItem(SAVED_ASSEMBLY_STORAGE_KEY, JSON.stringify(payload)); } catch (e) {}
  }
  const wcAsm = document.getElementById('wcAssembly');
  if (wcAsm) {
    wcAsm.value = name;
    renderEmergencyWalletCard();
  }
  renderSavedAssemblyBanner();
  showToast(`“${name}” çevrimdışı ev toplanma alanınız olarak kaydedildi!`);
}

function renderSavedAssemblyBanner() {
  const banner = document.getElementById('savedMyAssemblyBanner');
  if (!banner || !privacyPrefs.functionalStorage) return;
  try {
    const raw = localStorage.getItem(SAVED_ASSEMBLY_STORAGE_KEY);
    if (!raw) {
      banner.style.display = 'none';
      return;
    }
    const p = JSON.parse(raw);
    banner.style.display = 'flex';
    banner.innerHTML = `
      <div>
        <div style="font-family:var(--fm);font-size:10px;color:#6EE7B7">KAYITLI ÇEVRİMDIŞI AİLE TOPLANMA ALANINIZ</div>
        <strong style="font-size:14.5px;color:#fff">${escapeHtml(p.name)}</strong>
        <div style="font-size:12px;color:var(--text2)">${escapeHtml(p.detail)}</div>
      </div>
      <a href="https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=17/${p.lat}/${p.lng}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:7px 12px;font-size:12px">
        <i class="fa-solid fa-diamond-turn-right"></i> Yol Tarifi
      </a>
    `;
  } catch (e) {}
}

// ARAÇ 3: ÇEVRİMDIŞI ELEKTRONİK AFET DÜDÜĞÜ + MORS SOS IŞIK SİNYALİ + GPS KONUM MESAJI + PWA
let whistleAudioCtx = null;
let whistleOsc = null;
let whistleGain = null;
let whistleTimer = null;
let activeWhistleMode = null;

function stopRescueWhistle() {
  if (whistleTimer) { clearTimeout(whistleTimer); whistleTimer = null; }
  if (whistleOsc) { try { whistleOsc.stop(); } catch (e) {} whistleOsc = null; }
  if (whistleAudioCtx) { try { whistleAudioCtx.close(); } catch (e) {} whistleAudioCtx = null; }
  activeWhistleMode = null;
  const badge = document.getElementById('whistleStatusBadge');
  if (badge) badge.textContent = 'Durum: Kapalı • İnternetsiz çalışır (Telefon sesini açın)';
}

function toggleRescueWhistle(mode) {
  if (activeWhistleMode === mode) {
    stopRescueWhistle();
    return;
  }
  stopRescueWhistle();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    showToast('Tarayıcınız ses üretecini desteklemiyor.');
    return;
  }
  whistleAudioCtx = new AudioCtx();
  whistleOsc = whistleAudioCtx.createOscillator();
  whistleGain = whistleAudioCtx.createGain();
  whistleOsc.type = 'sawtooth';
  whistleOsc.frequency.setValueAtTime(3200, whistleAudioCtx.currentTime);
  whistleGain.gain.setValueAtTime(mode === 'steady' ? 0.55 : 0, whistleAudioCtx.currentTime);
  whistleOsc.connect(whistleGain);
  whistleGain.connect(whistleAudioCtx.destination);
  whistleOsc.start();
  activeWhistleMode = mode;

  const badge = document.getElementById('whistleStatusBadge');
  if (mode === 'steady') {
    if (badge) badge.textContent = 'AÇIK: 3.200 Hz Sürekli Kurtarma Düdüğü Çalıyor (Durdurmak için tekrar tıklayın)';
    return;
  }

  if (badge) badge.textContent = 'AÇIK: Mors SOS (... --- ...) Ses Sinyali Gönderiliyor';
  // SOS ritmi: 3 kısa (180ms), 3 uzun (520ms), 3 kısa (180ms)
  const seq = [180, 140, 180, 140, 180, 360, 520, 140, 520, 140, 520, 360, 180, 140, 180, 140, 180, 1100];
  let idx = 0;
  const step = () => {
    if (activeWhistleMode !== 'sos' || !whistleGain || !whistleAudioCtx) return;
    const isToneOn = idx % 2 === 0;
    whistleGain.gain.setValueAtTime(isToneOn ? 0.6 : 0, whistleAudioCtx.currentTime);
    const dur = seq[idx];
    idx = (idx + 1) % seq.length;
    whistleTimer = setTimeout(step, dur);
  };
  step();
}

let morseBeaconActive = false;
let morseBeaconTimer = null;

function toggleMorseVisualBeacon() {
  const overlay = document.getElementById('morseFullscreenBeacon');
  if (!overlay) return;
  if (morseBeaconActive) {
    morseBeaconActive = false;
    if (morseBeaconTimer) clearTimeout(morseBeaconTimer);
    overlay.classList.remove('lit');
    overlay.style.display = 'none';
    return;
  }

  morseBeaconActive = true;
  overlay.style.display = 'flex';
  const seq = [180, 150, 180, 150, 180, 380, 520, 150, 520, 150, 520, 380, 180, 150, 180, 150, 180, 1100];
  let idx = 0;
  const step = () => {
    if (!morseBeaconActive) return;
    overlay.classList.toggle('lit', idx % 2 === 0);
    const dur = seq[idx];
    idx = (idx + 1) % seq.length;
    morseBeaconTimer = setTimeout(step, dur);
  };
  step();
}

let activeTorchTrack = null;
async function toggleMobileTorchIfAvailable() {
  const badge = document.getElementById('morseStatusBadge');
  if (activeTorchTrack) {
    try { activeTorchTrack.stop(); } catch (e) {}
    activeTorchTrack = null;
    if (badge) badge.textContent = 'Telefon kamera flaşı kapatıldı.';
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toggleMorseVisualBeacon();
    showToast('Bu cihazda donanım flaş erişimi yok; tam ekran SOS ışığı başlatıldı.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    const track = stream.getVideoTracks()[0];
    const caps = track.getCapabilities ? track.getCapabilities() : {};
    if (caps.torch) {
      await track.applyConstraints({ advanced: [{ torch: true }] });
      activeTorchTrack = track;
      if (badge) badge.textContent = 'Kamera flaşı AÇIK (Kapatmak için tekrar dokunun)';
    } else {
      track.stop();
      toggleMorseVisualBeacon();
      showToast('Arka flaş desteği bulunamadı; tam ekran SOS ışığı başlatıldı.');
    }
  } catch (e) {
    toggleMorseVisualBeacon();
    showToast('Kamera flaşına izin verilmedi; tam ekran SOS ışığı açıldı.');
  }
}

function captureGpsEmergencyMessage() {
  const box = document.getElementById('gpsMessageBox');
  if (!navigator.geolocation) {
    showToast('Cihaz konum servisi desteklenmiyor.');
    return;
  }
  if (box) box.textContent = 'Uydu konumunuz alınıyor...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(6);
      const lng = pos.coords.longitude.toFixed(6);
      const acc = Math.round(pos.coords.accuracy || 0);
      const mapUrl = `https://maps.google.com/?q=${lat},${lng}`;
      const smsBody = `ACİL YARDIM ÇAĞRISI! Güvende değilim / yardıma ihtiyacım var. GPS Konumum (${acc}m hassasiyet): ${lat}, ${lng} — Harita: ${mapUrl}`;
      if (box) {
        box.innerHTML = `
          <div style="margin-bottom:6px">${escapeHtml(smsBody)}</div>
          <div style="display:flex;gap:7px;flex-wrap:wrap">
            <a href="sms:?body=${encodeURIComponent(smsBody)}" class="sec-link" style="font-size:10px;padding:4px 9px">SMS Gönder</a>
            <button type="button" class="sec-link" style="font-size:10px;padding:4px 9px" onclick="navigator.clipboard?.writeText('${escapeHtml(smsBody)}'); showToast('Acil konum mesajı kopyalandı!');">Kopyala</button>
          </div>
        `;
      }
    },
    () => {
      if (box) box.textContent = 'Konum alınamadı. Cihaz konum iznini açıp tekrar deneyin.';
    },
    { enableHighAccuracy: true, timeout: 9000 }
  );
}

let deferredPwaPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPwaPrompt = e;
});

function triggerOfflinePwaInstall() {
  if (deferredPwaPrompt) {
    deferredPwaPrompt.prompt();
    deferredPwaPrompt.userChoice.finally(() => { deferredPwaPrompt = null; });
    return;
  }
  showToast('Tarayıcı menüsünden “Ana Ekrana Ekle” veya “Uygulamayı Yükle”yi seçerek TAGEP TV’yi internetsiz kurabilirsiniz.');
}

// ARAÇ 4A: İNTERNETSİZ ADIM ADIM CEP İLK YARDIM & AFET REHBERİ KARTLARI
const OFFLINE_POCKET_GUIDES = [
  {
    icon: '<i class="fa-solid fa-house-crack" style="color:#F59E0B"></i>',
    title: '1. Deprem Anı ve Güvenli Tahliye',
    steps: [
      'Asla merdivene, asansöre veya balkona koşmayın; sarsıntı bitene kadar sabitlenmemiş dolaplardan ve pencerelerden uzak durun.',
      'Sağlam bir masa/koltuk/yatak yanında ÇÖK – KAPAN (baş-boyun ellerle korunarak) – TUTUN pozisyonu alın.',
      'Sarsıntı durduğunda elektrik, su ve doğalgaz vanalarını kapatıp önceden hazırladığınız afet çantasını alarak merdivenlerden inin.',
      'Binadan çıkınca asansör ve binalardan uzaklaşarak aile afet toplanma alanına geçin; telefonları yalnızca acil çağrı ve kısa SMS için kullanın.'
    ]
  },
  {
    icon: '<i class="fa-solid fa-lungs" style="color:#EF4444"></i>',
    title: '2. Tam Tıkanıklık (Heimlich Manevrası)',
    steps: [
      'Kişi öksüremiyor, konuşamıyor, nefes alamıyor ve ellerini boğazına götürüyorsa tam solunum tıkanıklığı vardır.',
      'Önce iki kürek kemiği arasına süpürür tarzda 5 kez sert sırt vurusu uygulayın.',
      'Cisim çıkmazsa arkasına geçip gövdesini kavrayın; bir elinizi yumruk yapıp başparmak tarafını göbek deliği ile göğüs kemiği alt ucu arasına yerleştirin.',
      'Diğer elinizle yumruğu kavrayıp içe ve yukarıya doğru 5 kez güçlü karına bası uygulaması (Heimlich Manevrası) yapın; cisim çıkana kadar 5 sırt / 5 karın döngüsünü sürdürün.'
    ]
  },
  {
    icon: '<i class="fa-solid fa-heart-pulse" style="color:#10B981"></i>',
    title: '3. Temel Yaşam Desteği (30 : 2)',
    steps: [
      'Olay yeri güvenliğini sağlayıp omuzlara hafifçe dokunarak bilinç kontrolü yapın; bilinç yoksa çevreden 112’yi aramasını isteyin.',
      'Baş-çene pozisyonu verip Bak-Dinle-Hisset yöntemiyle 10 saniye solunumu kontrol edin.',
      'Solunum yoksa göğüs kemiğinin alt ve üst ucunun tam ortasına 2 el topuğuyla dakikada 100-120 hızda, göğsü 5 cm çöktürecek şekilde 30 göğüs basısı uygulayın.',
      'Ardından burunu kapatıp ağzı kavrayarak 2 kurtarıcı soluk verin; ambulans gelene veya kişi nefes alana dek 30 bası / 2 soluk döngüsüne kesintisiz devam edin.'
    ]
  },
  {
    icon: '<i class="fa-solid fa-droplet" style="color:#F87171"></i>',
    title: '4. Ciddi Kanama Durdurma & Turnike',
    steps: [
      'Varsa muayene eldiveni takın ve kanayan bölgeye temiz bir gazlı bez veya katlanmış bezle doğrudan ve kesintisiz kuvvetli bası uygulayın.',
      'Kanla ıslanan ilk bezi asla kaldırmayın; pıhtılaşmayı bozmamak için üzerine yeni temiz bez ekleyip bandajla sarın.',
      'Kırık şüphesi yoksa kanayan kolu veya bacağı kalp seviyesinin üzerine kaldırın ve hastayı şok pozisyonuna (ayaklar 30 cm yukarı) alın.',
      'Yalnızca uzuv kopması veya doğrudan basıyla durdurulamayan fışkırır tarzda kol/bacak kanamalarında yara ile gövde arasına geniş bezle turnike uygulayıp saatini not edin.'
    ]
  },
  {
    icon: '<i class="fa-solid fa-fire-flame-curved" style="color:#FB923C"></i>',
    title: '5. Yangın, Kızgın Yağ ve Gaz Kaçağı',
    steps: [
      'Mutfakta kızgın yağ (F sınıfı) tutuştuğunda ASLA su dökmeyin; ocağı kapatıp tencerenin kapağını veya yangın battaniyesini yandan kaydırarak oksijeni kesin.',
      'Tüp (KKT veya CO₂) kullanırken rüzgârı arkanıza alın, 2-3 metre mesafeden pimi çekin ve alevin doğrudan dibine doğru süpürerek sıkın.',
      'Doğalgaz veya LPG kokusu duyduğunuzda HİÇBİR elektrik düğmesine/zil/telefon anahtarına dokunmayın; ana vanayı kapatıp kapı-pencere açarak binayı terk edin.',
      'Duman yoğunluğunda temiz hava zemine yakın olduğundan emekleyerek/eğilerek çıkışa ilerleyin ve asla asansör kullanmayın.'
    ]
  },
  {
    icon: '<i class="fa-solid fa-elevator" style="color:#38BDF8"></i>',
    title: '6. Asansör & Metro/Tünel Acil Durumu',
    steps: [
      'Asansörde mahsur kaldığınızda kapıyı zorla açıp kabinden atlamaya çalışmayın; alarm/acil iletişim düğmesine basarak teknik ekibi bekleyin.',
      'Deprem veya yangın alarmı çaldığında kesinlikle asansöre binmeyin; katta iseniz en yakın acil çıkış merdivenlerini kullanın.',
      'Metro veya karayolu tünelinde duman çıktığında görevli anonslarına uyun, yanmayı beslememek ve temiz havaya ulaşmak için duman yönünün tersine alçalarak yürüyün.',
      'Islak mendil veya bezle ağzınızı/burnunuzu kapatarak acil çıkış yeşil ışıklarını takip edin.'
    ]
  }
];

function renderOfflinePocketGuides() {
  const grid = document.getElementById('offlinePocketGuidesGrid');
  if (!grid || grid.childElementCount > 0) return;
  grid.innerHTML = OFFLINE_POCKET_GUIDES.map(g => `
    <article class="pocket-card">
      <h3>${g.icon} <span>${escapeHtml(g.title)}</span></h3>
      <ol>
        ${g.steps.map(st => `<li>${escapeHtml(st)}</li>`).join('')}
      </ol>
    </article>
  `).join('');
}

// ARAÇ 4B: CÜZDAN TİPİ AİLE ACİL KİMLİK & KAN GRUBU KARTI (PNG / YAZDIR)
function loadWalletCardInputs() {
  if (!privacyPrefs.functionalStorage) return;
  try {
    const raw = localStorage.getItem(WALLET_CARD_STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d.name && document.getElementById('wcName')) document.getElementById('wcName').value = d.name;
      if (d.blood && document.getElementById('wcBlood')) document.getElementById('wcBlood').value = d.blood;
      if (d.phone1 && document.getElementById('wcPrimaryPhone')) document.getElementById('wcPrimaryPhone').value = d.phone1;
      if (d.phone2 && document.getElementById('wcOutCityPhone')) document.getElementById('wcOutCityPhone').value = d.phone2;
      if (d.assembly && document.getElementById('wcAssembly')) document.getElementById('wcAssembly').value = d.assembly;
      if (d.medical && document.getElementById('wcMedicalNote')) document.getElementById('wcMedicalNote').value = d.medical;
    } else {
      const savedAsm = localStorage.getItem(SAVED_ASSEMBLY_STORAGE_KEY);
      if (savedAsm && document.getElementById('wcAssembly') && !document.getElementById('wcAssembly').value) {
        document.getElementById('wcAssembly').value = JSON.parse(savedAsm).name || '';
      }
    }
  } catch (e) {}
}

function renderEmergencyWalletCard() {
  const canvas = document.getElementById('emergencyWalletCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const data = {
    name: document.getElementById('wcName')?.value.trim() || 'Ad Soyad Giriniz',
    blood: document.getElementById('wcBlood')?.value || '0 Rh (+)',
    phone1: document.getElementById('wcPrimaryPhone')?.value.trim() || 'Belirtilmedi',
    phone2: document.getElementById('wcOutCityPhone')?.value.trim() || 'Belirtilmedi',
    assembly: document.getElementById('wcAssembly')?.value.trim() || 'e-Devlet / Mahalle Toplanma Alanı',
    medical: document.getElementById('wcMedicalNote')?.value.trim() || 'Bilinen Alerji / Kronik Hastalık Yok'
  };

  if (privacyPrefs.functionalStorage) {
    try { localStorage.setItem(WALLET_CARD_STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  // Arka plan koyu lacivert degrade
  const grad = ctx.createLinearGradient(0, 0, 856, 540);
  grad.addColorStop(0, '#021329');
  grad.addColorStop(0.55, '#03254A');
  grad.addColorStop(1, '#05356B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 856, 540);

  // Üst şerit
  ctx.fillStyle = '#0074C8';
  ctx.fillRect(0, 0, 856, 94);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(0, 94, 856, 6);

  // Hilal amblemi (sağ üst)
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(792, 48, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.arc(790, 48, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(798, 48, 13.5, 0, Math.PI * 2);
  ctx.fill();

  // Başlık
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 31px sans-serif';
  ctx.fillText('TAGEP • ACİL DURUM & KİMLİK KARTI', 32, 46);
  ctx.fillStyle = '#CBE4F5';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('Türkiye Afet Gönüllüleri Eğitim Platformu  |  TEK ACİL ÇAĞRI: 112', 32, 76);

  // Kan grubu rozeti
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(620, 128, 204, 82);
  ctx.strokeStyle = '#FCA5A5';
  ctx.lineWidth = 2;
  ctx.strokeRect(620, 128, 204, 82);
  ctx.fillStyle = '#FEE2E2';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('KAN GRUBU', 672, 154);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(data.blood, 658, 196);

  // Ad Soyad
  ctx.fillStyle = '#75A7CA';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('KİMLİK SAHİBİ', 32, 146);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(data.name.slice(0, 28), 32, 188);

  // Detay satırları
  const drawRow = (y, label, val, valCol = '#F8FAFC') => {
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(label, 32, y);
    ctx.fillStyle = valCol;
    ctx.font = '600 22px sans-serif';
    ctx.fillText(String(val).slice(0, 52), 32, y + 29);
  };

  drawRow(248, '1. ACİL YAKIN TELEFONU:', data.phone1);
  drawRow(322, 'ŞEHİR DIŞI ORTAK İRTİBAT:', data.phone2);
  drawRow(396, 'AİLE AFET TOPLANMA ALANI:', data.assembly, '#6EE7B7');
  drawRow(470, 'ALERJİ / KRONİK HASTALIK / İLAÇ:', data.medical, '#FDE68A');
}

function downloadEmergencyWalletCardPng() {
  renderEmergencyWalletCard();
  const canvas = document.getElementById('emergencyWalletCanvas');
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = 'tagep-acil-durum-karti.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Cüzdan tipi acil durum kartınız PNG olarak indirildi!');
}

// ==========================================================================
// 12. DEVASA TAGEP AFET & İLK YARDIM BİLGİ YARIŞMASI ARENASI MOTORU
// ==========================================================================
const QUIZ_RECORDS_STORAGE_KEY = 'tagep_tv_quiz_records_v1';

const QUIZ_CATEGORIES_META = [
  { id: 'tumu', label: 'Tüm Konular (Büyük Maraton)', icon: '🏆', desc: 'Tüm afet, ilk yardım, yangın ve sismoloji konularından karma.' },
  { id: 'deprem', label: 'Deprem & Toplanma', icon: '🏚️', desc: 'Yaşam üçgeni, Çök-Kapan-Tutun, artçılar ve tahliye.' },
  { id: 'ilkyardim', label: 'İlk Yardım, CPR & Heimlich', icon: '🩺', desc: 'Temel yaşam desteği, kanama, turnike, yanık ve kırıklar.' },
  { id: 'yangin', label: 'Yangın, LPG & Doğalgaz', icon: '🔥', desc: 'Yangın sınıfları, yağ yangını, gaz kaçakları ve CO₂.' },
  { id: 'kurtarma', label: 'Metro, Asansör & Kurtarma', icon: '🛟', desc: 'Kentsel teknik kazalar, tünel, ekip çalışması ve hayvan kurtarma.' },
  { id: 'kbrn-doga', label: 'Sel, Çığ, KBRN & Doğa', icon: '🌊', desc: 'Sel, heyelan, çığ, yıldırım, KBRN ve doğada kalma.' },
  { id: 'canta-hazirlik', label: '72 Saat Afet Çantası', icon: '🎒', desc: 'Su, gıda, yenileme takvimi ve kişisel hazırlık.' },
  { id: 'canli-acik-veri', label: 'Canlı Açık Veri (Kandilli/AFAD)', icon: '📡', desc: 'Canlı Türkiye deprem verilerinden üretilen güncel sorular!' }
];

let quizFullBank = [];
let quizDynamicLiveQuestions = [];
let quizBankLoaded = false;
let quizSelectedCat = 'tumu';
let quizSelectedMode = 'marathon';
let quizSelectedDiff = 'all';

let activeQuizSession = {
  questions: [],
  index: 0,
  score: 0,
  correctCount: 0,
  streak: 0,
  maxStreak: 0,
  lives: 3,
  wrongQuestions: [],
  jokers: { fifty: true, time: true, hint: true },
  answered: false,
  timerSec: 20,
  timerHandle: null
};

async function ensureQuizBankLoaded() {
  if (quizBankLoaded && quizFullBank.length > 0) return;
  try {
    const res = await fetch('quiz-bank.json?v=20261231d');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) quizFullBank = data;
    }
  } catch (e) {}

  if (quizFullBank.length === 0 && typeof READINESS_QUIZ_QUESTIONS !== 'undefined') {
    quizFullBank = READINESS_QUIZ_QUESTIONS.map((x, idx) => ({
      id: 'fb-' + idx,
      cat: 'deprem',
      catLabel: 'Temel Afet',
      diff: 'Temel',
      videoId: 'RNx01qmksI8',
      q: x.q,
      options: x.options,
      correct: x.correct,
      hint: x.note,
      exp: x.note
    }));
  }
  quizBankLoaded = true;
}

async function injectLiveOpenDataQuizQuestions(showToastMsg = false) {
  try {
    const res = await fetch('https://api.orhanaydogdu.com.tr/deprem/kandilli/live');
    if (!res.ok) return;
    const json = await res.json();
    const list = Array.isArray(json.result) ? json.result : [];
    if (list.length < 4) return;

    const latest = list[0];
    const sortedByMag = [...list].sort((a, b) => (Number(b.mag) || 0) - (Number(a.mag) || 0));
    const strongest = sortedByMag[0];
    const distinctPlaces = [];
    const seenPlace = new Set();
    for (const item of list) {
      const t = String(item.title || '').trim();
      if (t && !seenPlace.has(t) && t !== strongest.title) {
        seenPlace.add(t);
        distinctPlaces.push(t);
      }
      if (distinctPlaces.length >= 3) break;
    }

    const gen = [];
    if (strongest && distinctPlaces.length === 3) {
      const opts = [strongest.title, ...distinctPlaces];
      const magVal = Number(strongest.mag).toFixed(1);
      gen.push({
        id: 'live-q-1',
        cat: 'canli-acik-veri',
        catLabel: 'Canlı Kandilli Verisi',
        diff: 'Orta',
        videoId: 'RNx01qmksI8',
        q: `[CANLI AÇIK VERİ] Kandilli Rasathanesi’nin yayınladığı son ${list.length} deprem kaydı içindeki en yüksek büyüklüklü (${magVal}) sarsıntının merkezi neresidir?`,
        options: opts,
        correct: 0,
        hint: `Bu sarsıntı ${strongest.date_time || 'son 24 saat'} tarihinde ${strongest.depth || '?'} km derinlikte kaydedildi.`,
        exp: `Canlı Kandilli açık verisine göre en yüksek büyüklüklü (${magVal}) sarsıntı ${strongest.title} bölgesinde (${strongest.depth} km derinlik) kaydedildi.`
      });
    }

    if (latest) {
      const realDepth = Math.round(Number(latest.depth) || 7);
      const fakeDepths = [realDepth + 18, realDepth + 42, Math.max(1, realDepth - 4 === realDepth ? realDepth + 7 : Math.abs(realDepth - 4))];
      gen.push({
        id: 'live-q-2',
        cat: 'canli-acik-veri',
        catLabel: 'Canlı Kandilli Verisi',
        diff: 'Uzman',
        videoId: 'RNx01qmksI8',
        q: `[CANLI AÇIK VERİ] Son kaydedilen "${latest.title}" (Büyüklük: ${Number(latest.mag).toFixed(1)}) depreminin odak derinliği yaklaşık kaç kilometredir?`,
        options: [
          `${fakeDepths[0]} km`,
          `${realDepth} km`,
          `${fakeDepths[1]} km`,
          `${fakeDepths[2]} km`
        ],
        correct: 1,
        hint: 'Kandilli canlı harita verisinde yer alan en güncel kaydın odak derinliğini hatırlayın.',
        exp: `Canlı Kandilli Rasathanesi kaydına göre "${latest.title}" sarsıntısı yerin yaklaşık ${realDepth} km altında meydana gelmiştir.`
      });
    }

    // AFAD verisiyle bir karşılaştırma sorusu
    gen.push({
      id: 'live-q-3',
      cat: 'canli-acik-veri',
      catLabel: 'Canlı Açık Veri',
      diff: 'Temel',
      videoId: 'RNx01qmksI8',
      q: `[CANLI AÇIK VERİ] Şu anda sistemde izlenen son Kandilli veri akışında son 24 saat içinde 4.0 ve üzeri büyüklükte sarsıntı sayısı kaçtır?`,
      options: (() => {
        const c = list.filter(x => (Number(x.mag) || 0) >= 4.0).length;
        const set = new Set([c]);
        let k = 1;
        while (set.size < 4) { set.add(c + k); k++; }
        return Array.from(set).map(n => `${n} Adet`);
      })(),
      correct: 0,
      hint: 'Deprem büyüklüğü arttıkça gerçekleşme sıklığı doğada logaritmik olarak azalır.',
      exp: `Canlı Kandilli akışındaki son ${list.length} kaydın ${list.filter(x => (Number(x.mag) || 0) >= 4.0).length} tanesi 4.0 ve üzeri büyüklüktedir.`
    });

    quizDynamicLiveQuestions = gen;
    renderQuizLobbyStatsAndCats();
    if (showToastMsg) showToast(`${gen.length} canlı açık veri sorusu Kandilli akışından üretildi!`);
  } catch (e) {}
}

function getCombinedQuizPool() {
  return [...quizFullBank, ...quizDynamicLiveQuestions];
}

function computeVolunteerRank(bestScore) {
  if (bestScore >= 3000) return 'TAGEP Baş Eğitmeni';
  if (bestScore >= 1800) return 'Kıdemli Afet Lideri';
  if (bestScore >= 1000) return 'Saha Gönüllüsü';
  if (bestScore >= 400) return 'Bilinçli Vatandaş';
  return 'Afet Çırağı';
}

function readQuizRecords() {
  if (!privacyPrefs.functionalStorage) return { bestScore: 0, history: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(QUIZ_RECORDS_STORAGE_KEY) || '{}');
    return {
      bestScore: Number(raw.bestScore) || 0,
      history: Array.isArray(raw.history) ? raw.history : []
    };
  } catch (e) {
    return { bestScore: 0, history: [] };
  }
}

function saveQuizRecord(score, accPct, modeName, catLabel) {
  if (!privacyPrefs.functionalStorage) return;
  const rec = readQuizRecords();
  rec.bestScore = Math.max(rec.bestScore, score);
  rec.history.unshift({
    score,
    accPct,
    modeName,
    catLabel,
    date: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  });
  rec.history = rec.history.slice(0, 6);
  try { localStorage.setItem(QUIZ_RECORDS_STORAGE_KEY, JSON.stringify(rec)); } catch (e) {}
}

async function initQuizArenaLobby() {
  await ensureQuizBankLoaded();
  renderQuizLobbyStatsAndCats();
  if (quizDynamicLiveQuestions.length === 0) {
    injectLiveOpenDataQuizQuestions(false);
  }
}

function renderQuizLobbyStatsAndCats() {
  const pool = getCombinedQuizPool();
  const rec = readQuizRecords();

  const totEl = document.getElementById('quizBankTotalStat');
  const bestEl = document.getElementById('quizBestScoreStat');
  const rankEl = document.getElementById('quizRankStat');
  if (totEl) totEl.textContent = `${pool.length} Soru`;
  if (bestEl) bestEl.textContent = `${rec.bestScore} Puan`;
  if (rankEl) rankEl.textContent = computeVolunteerRank(rec.bestScore);

  const catGrid = document.getElementById('quizCategoryCardsGrid');
  if (catGrid) {
    catGrid.innerHTML = QUIZ_CATEGORIES_META.map(c => {
      const cnt = c.id === 'tumu' ? pool.length : pool.filter(q => q.cat === c.id).length;
      return `
        <button type="button" class="quiz-cat-card ${quizSelectedCat === c.id ? 'active' : ''}" onclick="selectQuizCategory('${c.id}')">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <span style="font-size:1.35rem">${c.icon}</span>
            <span class="tag primary">${cnt} Soru</span>
          </div>
          <div style="font-family:var(--fd);font-size:1.15rem;font-weight:800;margin-top:4px">${escapeHtml(c.label)}</div>
          <div style="font-size:11.8px;color:var(--text2);line-height:1.4">${escapeHtml(c.desc)}</div>
        </button>
      `;
    }).join('');
  }

  const lbEl = document.getElementById('quizLeaderboardMount');
  if (lbEl) {
    if (rec.history.length === 0) {
      lbEl.innerHTML = '<div style="padding:12px;border-radius:10px;background:rgba(2,19,41,0.75);border:1px solid var(--border);font-size:13px;color:var(--text2)">Henüz tamamlanmış yarışma yok. İlk yarışmanı başlatarak Gönüllü Rütbeni yükselt!</div>';
    } else {
      lbEl.innerHTML = rec.history.map((h, i) => `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border-radius:10px;background:rgba(2,19,41,0.82);border:1px solid var(--border)">
          <div style="min-width:0">
            <div style="font-family:var(--fd);font-size:14.5px;font-weight:700;color:#fff">#${i + 1} · ${escapeHtml(h.catLabel)}</div>
            <div style="font-family:var(--fm);font-size:10px;color:var(--sky)">${escapeHtml(h.modeName)} · %${h.accPct} Başarı · ${escapeHtml(h.date)}</div>
          </div>
          <span class="tag gold">${h.score} Puan</span>
        </div>
      `).join('');
    }
  }
}

function selectQuizCategory(catId) {
  quizSelectedCat = catId;
  renderQuizLobbyStatsAndCats();
}

function selectQuizMode(modeId) {
  quizSelectedMode = modeId;
  document.querySelectorAll('#quizModeCardsGrid .quiz-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.qmode === modeId);
  });
}

function selectQuizDifficulty(diff) {
  quizSelectedDiff = diff;
  document.querySelectorAll('#quizDiffFilterRow .cat-filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.qdiff === diff);
  });
}

function playQuizTone(kind) {
  const chk = document.getElementById('quizSoundToggle');
  if (chk && !chk.checked) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (kind === 'correct') {
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc.start();
      osc.stop(ctx.currentTime + 0.29);
    } else if (kind === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.setValueAtTime(165, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc.start();
      osc.stop(ctx.currentTime + 0.29);
    }
    setTimeout(() => { try { ctx.close(); } catch (e) {} }, 400);
  } catch (e) {}
}

function shuffleQuizArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cloneQuestionWithShuffledOptions(qItem) {
  const indices = qItem.options.map((_, idx) => idx);
  const shuffled = shuffleQuizArray(indices);
  return {
    ...qItem,
    options: shuffled.map(i => qItem.options[i]),
    correct: shuffled.indexOf(qItem.correct)
  };
}

async function startBigQuizSession(customQuestions = null) {
  await ensureQuizBankLoaded();
  const pool = getCombinedQuizPool();

  let selected = customQuestions;
  if (!selected) {
    selected = pool.filter(q => {
      const catOk = quizSelectedCat === 'tumu' || q.cat === quizSelectedCat;
      const diffOk = quizSelectedDiff === 'all' || q.diff === quizSelectedDiff;
      return catOk && diffOk;
    });
    if (selected.length === 0) {
      selected = pool.filter(q => quizSelectedCat === 'tumu' || q.cat === quizSelectedCat);
    }
    selected = shuffleQuizArray(selected);

    const limitMap = { learning: 12, marathon: 15, exam: 20, survival: pool.length };
    const limit = limitMap[quizSelectedMode] || 15;
    selected = selected.slice(0, limit);
  }

  activeQuizSession = {
    questions: selected.map(cloneQuestionWithShuffledOptions),
    index: 0,
    score: 0,
    correctCount: 0,
    streak: 0,
    maxStreak: 0,
    lives: 3,
    wrongQuestions: [],
    jokers: { fifty: true, time: true, hint: true },
    answered: false,
    timerSec: quizSelectedMode === 'exam' ? 25 : 20,
    timerHandle: null
  };

  document.getElementById('quizLobbyView').style.display = 'none';
  document.getElementById('quizResultView').style.display = 'none';
  document.getElementById('quizArenaStage').style.display = 'block';
  renderCurrentArenaQuestion();
}

function startWrongReviewSession() {
  if (!activeQuizSession.wrongQuestions || activeQuizSession.wrongQuestions.length === 0) return;
  quizSelectedMode = 'learning';
  startBigQuizSession(activeQuizSession.wrongQuestions);
}

function clearQuizTimer() {
  if (activeQuizSession.timerHandle) {
    clearInterval(activeQuizSession.timerHandle);
    activeQuizSession.timerHandle = null;
  }
}

function exitQuizToLobby() {
  clearQuizTimer();
  document.getElementById('quizArenaStage').style.display = 'none';
  document.getElementById('quizResultView').style.display = 'none';
  document.getElementById('quizLobbyView').style.display = 'block';
  renderQuizLobbyStatsAndCats();
}

function renderCurrentArenaQuestion() {
  clearQuizTimer();
  const st = activeQuizSession;
  const qItem = st.questions[st.index];
  if (!qItem) {
    finishQuizSession();
    return;
  }

  st.answered = false;
  document.getElementById('qaProgressPill').textContent = `SORU ${st.index + 1} / ${st.questions.length}`;
  document.getElementById('qaCategoryPill').textContent = qItem.catLabel || 'Afet Bilinci';
  document.getElementById('qaDiffPill').textContent = qItem.diff || 'Temel';
  document.getElementById('qaScorePill').textContent = `${st.score} Puan`;
  const mult = Math.min(4, 1 + Math.floor(st.streak / 2));
  document.getElementById('qaStreakPill').textContent = `🔥 Seri x${mult} (${st.streak})`;

  const livesEl = document.getElementById('qaLivesPill');
  if (livesEl) {
    livesEl.style.display = quizSelectedMode === 'survival' ? 'inline-block' : 'none';
    livesEl.textContent = '❤️'.repeat(Math.max(0, st.lives)) + '🖤'.repeat(Math.max(0, 3 - st.lives));
  }

  document.getElementById('joker5050').disabled = !st.jokers.fifty;
  document.getElementById('jokerTime').disabled = !st.jokers.time || quizSelectedMode === 'learning';
  document.getElementById('jokerHint').disabled = !st.jokers.hint;

  document.getElementById('qaQuestionText').textContent = qItem.q;
  const hintBox = document.getElementById('qaHintBox');
  if (hintBox) { hintBox.style.display = 'none'; hintBox.textContent = ''; }
  document.getElementById('qaExplanationPanel').style.display = 'none';

  const letters = ['A', 'B', 'C', 'D'];
  const grid = document.getElementById('qaOptionsGrid');
  grid.innerHTML = qItem.options.map((opt, idx) => `
    <button type="button" class="quiz-option-btn" data-opt-idx="${idx}" onclick="submitQuizAnswer(${idx})">
      <span class="quiz-opt-letter">${letters[idx] || idx + 1}</span>
      <span>${escapeHtml(opt)}</span>
    </button>
  `).join('');

  const timerRow = document.getElementById('qaTimerRow');
  if (quizSelectedMode === 'learning') {
    if (timerRow) timerRow.style.display = 'none';
  } else {
    if (timerRow) timerRow.style.display = 'block';
    const baseSec = quizSelectedMode === 'exam' ? 25 : 20;
    st.timerSec = baseSec;
    updateArenaTimerUi(baseSec);
    st.timerHandle = setInterval(() => {
      st.timerSec--;
      updateArenaTimerUi(baseSec);
      if (st.timerSec <= 0) {
        clearQuizTimer();
        submitQuizAnswer(-1); // Süre doldu
      }
    }, 1000);
  }
}

function updateArenaTimerUi(maxSec) {
  const txt = document.getElementById('qaTimerText');
  const fill = document.getElementById('qaTimerFill');
  if (txt) txt.textContent = `${Math.max(0, activeQuizSession.timerSec)} sn`;
  if (fill) {
    const pct = Math.max(0, Math.min(100, (activeQuizSession.timerSec / maxSec) * 100));
    fill.style.width = `${pct}%`;
  }
}

function useQuizJoker(kind) {
  const st = activeQuizSession;
  if (st.answered) return;
  const qItem = st.questions[st.index];
  if (!qItem) return;

  if (kind === 'fifty' && st.jokers.fifty) {
    st.jokers.fifty = false;
    const wrongIndices = qItem.options.map((_, i) => i).filter(i => i !== qItem.correct);
    const toHide = shuffleQuizArray(wrongIndices).slice(0, 2);
    toHide.forEach(idx => {
      const btn = document.querySelector(`.quiz-option-btn[data-opt-idx="${idx}"]`);
      if (btn) btn.classList.add('opt-eliminated');
    });
    document.getElementById('joker5050').disabled = true;
  } else if (kind === 'time' && st.jokers.time && quizSelectedMode !== 'learning') {
    st.jokers.time = false;
    st.timerSec += 15;
    updateArenaTimerUi(Math.max(25, st.timerSec));
    document.getElementById('jokerTime').disabled = true;
    showToast('+15 saniye ek süre eklendi!');
  } else if (kind === 'hint' && st.jokers.hint) {
    st.jokers.hint = false;
    const hintBox = document.getElementById('qaHintBox');
    if (hintBox) {
      hintBox.innerHTML = `<i class="fa-solid fa-lightbulb"></i> <strong>Eğitmen İpucu:</strong> ${escapeHtml(qItem.hint || qItem.exp)}`;
      hintBox.style.display = 'block';
    }
    document.getElementById('jokerHint').disabled = true;
  }
}

function submitQuizAnswer(pickedIdx) {
  const st = activeQuizSession;
  if (st.answered) return;
  st.answered = true;
  clearQuizTimer();

  const qItem = st.questions[st.index];
  const isCorrect = pickedIdx === qItem.correct;

  document.querySelectorAll('.quiz-option-btn').forEach(btn => {
    btn.disabled = true;
    const idx = Number(btn.dataset.optIdx);
    if (idx === qItem.correct) btn.classList.add('opt-correct');
    else if (idx === pickedIdx && !isCorrect) btn.classList.add('opt-wrong');
  });

  if (isCorrect) {
    playQuizTone('correct');
    st.correctCount++;
    st.streak++;
    st.maxStreak = Math.max(st.maxStreak, st.streak);
    const mult = Math.min(4, 1 + Math.floor((st.streak - 1) / 2));
    const diffBase = qItem.diff === 'Uzman' ? 150 : (qItem.diff === 'Orta' ? 120 : 100);
    const timeBonus = quizSelectedMode === 'learning' ? 0 : Math.max(0, st.timerSec * 3);
    st.score += (diffBase + timeBonus) * mult;
  } else {
    playQuizTone('wrong');
    st.streak = 0;
    st.lives--;
    st.wrongQuestions.push(qItem);
  }

  document.getElementById('qaScorePill').textContent = `${st.score} Puan`;
  const mult = Math.min(4, 1 + Math.floor(st.streak / 2));
  document.getElementById('qaStreakPill').textContent = `🔥 Seri x${mult} (${st.streak})`;

  const livesEl = document.getElementById('qaLivesPill');
  if (livesEl && quizSelectedMode === 'survival') {
    livesEl.textContent = '❤️'.repeat(Math.max(0, st.lives)) + '🖤'.repeat(Math.max(0, 3 - st.lives));
  }

  const expPanel = document.getElementById('qaExplanationPanel');
  const statusLine = document.getElementById('qaExpStatusLine');
  const expText = document.getElementById('qaExpText');
  const nextBtn = document.getElementById('qaNextBtn');
  if (statusLine) {
    if (pickedIdx === -1) {
      statusLine.innerHTML = '<span style="color:#FCD34D"><i class="fa-solid fa-clock"></i> Süre Doldu!</span>';
    } else if (isCorrect) {
      statusLine.innerHTML = '<span style="color:#6EE7B7"><i class="fa-solid fa-circle-check"></i> Doğru Cevap! Harikasınız.</span>';
    } else {
      statusLine.innerHTML = '<span style="color:#FCA5A5"><i class="fa-solid fa-circle-xmark"></i> Yanlış Cevap — Doğrusu İşaretlendi.</span>';
    }
  }
  if (expText) expText.textContent = qItem.exp || '';

  const isGameOverSurvival = quizSelectedMode === 'survival' && st.lives <= 0;
  const isLastQ = st.index >= st.questions.length - 1;
  if (nextBtn) {
    nextBtn.innerHTML = (isGameOverSurvival || isLastQ)
      ? 'Sonuçları Gör <i class="fa-solid fa-flag-checkered"></i>'
      : 'Sonraki Soru <i class="fa-solid fa-arrow-right"></i>';
  }
  if (expPanel) expPanel.style.display = 'block';
}

function advanceQuizQuestion() {
  const st = activeQuizSession;
  if ((quizSelectedMode === 'survival' && st.lives <= 0) || st.index >= st.questions.length - 1) {
    finishQuizSession();
    return;
  }
  st.index++;
  renderCurrentArenaQuestion();
}

function openRelatedQuizVideo() {
  const qItem = activeQuizSession.questions[activeQuizSession.index];
  if (qItem && qItem.videoId) {
    openVideoModal(qItem.videoId);
  }
}

function finishQuizSession() {
  clearQuizTimer();
  const st = activeQuizSession;
  const totalAnswered = Math.min(st.questions.length, st.index + (st.answered ? 1 : 0));
  const accPct = totalAnswered > 0 ? Math.round((st.correctCount / totalAnswered) * 100) : 0;

  const modeLabels = { marathon: 'Hızlı Maraton', learning: 'Klasik Eğitim', survival: 'Hayatta Kalma', exam: 'Rozet Sınavı' };
  const catMeta = QUIZ_CATEGORIES_META.find(c => c.id === quizSelectedCat);
  saveQuizRecord(st.score, accPct, modeLabels[quizSelectedMode] || 'Maraton', catMeta ? catMeta.label : 'Karma');

  document.getElementById('quizArenaStage').style.display = 'none';
  document.getElementById('quizResultView').style.display = 'block';

  const rec = readQuizRecords();
  const earnedRank = computeVolunteerRank(Math.max(st.score, rec.bestScore));

  document.getElementById('qrHeadline').textContent = accPct >= 75
    ? 'MÜKEMMEL AFET BİLİNCİ!'
    : (accPct >= 50 ? 'GÜZEL PERFORMANS!' : 'BİLGİLERİNİZİ GÜÇLENDİRİN!');
  document.getElementById('qrSummarySub').textContent = `${totalAnswered} sorudan ${st.correctCount} tanesini doğru yanıtlayarak %${accPct} başarı elde ettiniz.`;

  document.getElementById('qrMetricsGrid').innerHTML = `
    <div class="kit-metric-box"><div class="kit-metric-lbl">TOPLAM PUAN</div><div class="kit-metric-val" style="color:var(--gold)">${st.score}</div></div>
    <div class="kit-metric-box"><div class="kit-metric-lbl">DOĞRULUK ORANI</div><div class="kit-metric-val" style="color:#6EE7B7">%${accPct}</div></div>
    <div class="kit-metric-box"><div class="kit-metric-lbl">EN UZUN SERİ</div><div class="kit-metric-val" style="color:#38BDF8">${st.maxStreak} Doğru</div></div>
    <div class="kit-metric-box"><div class="kit-metric-lbl">GÖNÜLLÜ RÜTBENİZ</div><div class="kit-metric-val" style="font-size:1.3rem;color:#fff">${escapeHtml(earnedRank)}</div></div>
  `;

  const retryBtn = document.getElementById('qrRetryWrongBtn');
  if (retryBtn) {
    retryBtn.style.display = st.wrongQuestions.length > 0 ? 'inline-flex' : 'none';
  }

  renderQuizCertificateCanvas(st.score, accPct, earnedRank);
}

function computeBadgeTier(acc, score) {
  if (acc >= 85 && score >= 1500) return { label: 'PLATİN ROZET', rim: '#38BDF8', glow: '#7DD3FC', ribbon: '#0284C7' };
  if (acc >= 70) return { label: 'ALTIN ROZET', rim: '#F59E0B', glow: '#FDE68A', ribbon: '#B45309' };
  if (acc >= 50) return { label: 'GÜMÜŞ ROZET', rim: '#CBD5E1', glow: '#F8FAFC', ribbon: '#475569' };
  return { label: 'BRONZ ROZET', rim: '#D97706', glow: '#FDBA74', ribbon: '#7C2D12' };
}

function renderQuizCertificateCanvas(scoreArg, accArg, rankArg) {
  const canvas = document.getElementById('quizCertificateCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const st = activeQuizSession;
  const score = typeof scoreArg === 'number' ? scoreArg : st.score;
  const totalAns = Math.max(1, Math.min(st.questions.length, st.index + 1));
  const acc = typeof accArg === 'number' ? accArg : Math.round((st.correctCount / totalAns) * 100);
  const rank = rankArg || computeVolunteerRank(Math.max(score, readQuizRecords().bestScore));
  const name = document.getElementById('qrCertNameInput')?.value.trim() || 'TAGEP GÖNÜLLÜSÜ';
  const tier = computeBadgeTier(acc, score);

  // Koyu lacivert rozet vitrin arka planı
  const bg = ctx.createRadialGradient(320, 290, 40, 320, 320, 360);
  bg.addColorStop(0, '#073A73');
  bg.addColorStop(0.6, '#032042');
  bg.addColorStop(1, '#020E1E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 640);

  // Alt rozet kurdeleleri (V-şekilli iki şerit)
  ctx.fillStyle = tier.ribbon;
  ctx.beginPath();
  ctx.moveTo(220, 420); ctx.lineTo(155, 595); ctx.lineTo(225, 560); ctx.lineTo(285, 600); ctx.lineTo(300, 435);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(420, 420); ctx.lineTo(485, 595); ctx.lineTo(415, 560); ctx.lineTo(355, 600); ctx.lineTo(340, 435);
  ctx.closePath(); ctx.fill();

  // Dış tırtıklı madalya yıldız halkası (24 diş)
  const cx = 320, cy = 275;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = tier.rim;
  ctx.beginPath();
  for (let i = 0; i < 48; i++) {
    const r = i % 2 === 0 ? 218 : 200;
    const ang = (i * Math.PI) / 24;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // İç koyu madalyon
  const medalGrad = ctx.createLinearGradient(-170, -170, 170, 170);
  medalGrad.addColorStop(0, '#043063');
  medalGrad.addColorStop(1, '#021329');
  ctx.fillStyle = medalGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 184, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = tier.glow;
  ctx.lineWidth = 4;
  ctx.stroke();

  // İç ince halka
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 166, 0, Math.PI * 2);
  ctx.stroke();

  // Üst Hilal Arması
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath(); ctx.arc(0, -112, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#E11D48';
  ctx.beginPath(); ctx.arc(-3, -112, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath(); ctx.arc(5, -112, 12.5, 0, Math.PI * 2); ctx.fill();

  // Yazılar
  ctx.textAlign = 'center';
  ctx.fillStyle = tier.glow;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('TAGEP GÖNÜLLÜ ROZETİ', 0, -56);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(name.slice(0, 22).toUpperCase(), 0, -12);

  ctx.fillStyle = '#6EE7B7';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(rank.toUpperCase(), 0, 28);

  // Merkez şerit bannerı
  ctx.fillStyle = tier.rim;
  ctx.fillRect(-138, 52, 276, 44);
  ctx.fillStyle = '#021329';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText(`${tier.label} • %${acc}`, 0, 82);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`${score} PUAN`, 0, 128);
  ctx.restore();

  // Alt bilgi
  ctx.textAlign = 'center';
  ctx.fillStyle = '#75A7CA';
  ctx.font = '600 15px sans-serif';
  ctx.fillText(`Türkiye Afet Gönüllüleri Eğitim Platformu • ${new Date().toLocaleDateString('tr-TR')}`, 320, 622);
}

function downloadQuizCertificatePng() {
  renderQuizCertificateCanvas();
  const canvas = document.getElementById('quizCertificateCanvas');
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = 'tagep-gonullu-rozeti.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('TAGEP Gönüllü Rozetiniz PNG olarak indirildi!');
}

window.addEventListener('keydown', (e) => {
  if (currentPage === 'yarisma' && document.getElementById('quizArenaStage')?.style.display === 'block') {
    if (['1', '2', '3', '4'].includes(e.key) && !activeQuizSession.answered) {
      const idx = Number(e.key) - 1;
      const btn = document.querySelector(`.quiz-option-btn[data-opt-idx="${idx}"]`);
      if (btn && !btn.classList.contains('opt-eliminated')) {
        submitQuizAnswer(idx);
      }
    } else if (e.key === 'Enter' && activeQuizSession.answered) {
      advanceQuizQuestion();
    }
  }
});

window.addEventListener('DOMContentLoaded', () => {
  loadPrivacyPreferences();
  TAGEP_AD_SHIELD.init();
  loadKitMetaState();
  loadWalletCardInputs();
  renderHomeShelves();
  renderSeriesCoverflow();
  renderScheduleTimeline();
  renderEmergencyKitChecklist();
  renderReadinessQuiz();
  renderOfflinePocketGuides();
  renderEmergencyWalletCard();
  selectLegalDocument('kvkk');
  initCoverflowTouchSwipe();

  const urlVideoId = new URLSearchParams(window.location.search).get('v');
  const deepLinked = urlVideoId ? CHANNEL_VIDEOS.find(v => v.id === urlVideoId) : null;
  if (deepLinked) {
    isHeroSyncedToSchedule = false;
    mountHeroPlayer(deepLinked, 0, false);
  } else {
    const initialSlot = getLiveBroadcastSlotNow();
    mountHeroPlayer(initialSlot.video, initialSlot.offsetSec, false);
  }

  setInterval(updateLiveClockAndProgress, 1000);
  syncLatestVideosFromYoutubeFeed();
});
