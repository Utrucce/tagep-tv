/* ==========================================================================
   TAGEP TV • TÜRKİYE AFET GÖNÜLLÜLERİ EĞİTİM PLATFORMU
   YouTube Kanalı (@ismetmacit7776) 7/24 Yayın Akışı, 3D Seriler, Afet Rehberi & KVKK Motoru
   ========================================================================== */

const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@ismetmacit7776';
const YOUTUBE_CHANNEL_ID = 'UCfxlJtMpSaO0O7GMxyj0a_g';
const PRIVACY_STORAGE_KEY = 'tagep_tv_privacy_v1';
const KIT_STORAGE_KEY = 'tagep_tv_emergency_kit_v1';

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
    desc: 'İlk yardımın temel ilkeleri (Koruma, Bildirme, Kurtarma), 112 çağrı yönetimi, bilinç kontrolü ve solunum yolu tıkanıklıkları (Heimlich).'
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
  }
];

// AFET VE ACİL DURUM ÇANTASI KONTROL MADDELERİ
const EMERGENCY_KIT_ITEMS = [
  { id: 'water', title: 'Kişi Başı En Az 4 Litre İçme Suyu', detail: '72 saatlik temel sıvı ihtiyacı için kapalı şişelerde su (6 ayda bir yenilenmeli).' },
  { id: 'food', title: 'Bozulmayan Yüksek Enerjili Gıdalar', detail: 'Konserve, kuru meyve, kuruyemiş, tahin-pekmez, bebek maması (açacakla birlikte).' },
  { id: 'firstaid', title: 'Tam Donanımlı İlk Yardım Çantası & İlaçlar', detail: 'Antiseptik, steril gazlı bez, sargı bezi, turnike, ağrı kesici ve düzenli kullanılan reçeteli ilaçlar.' },
  { id: 'flashlight', title: 'El Feneri, Kafa Lambası ve Yedek Piller', detail: 'Elektrik kesintisinde eller serbest hareket için kafa lambası ve ekstra alkalin piller.' },
  { id: 'whistle', title: 'Yüksek Sesli Afet Düdüğü', detail: 'Enkaz altında veya karanlıkta sesinizi minimum enerjiyle duyurabilmek için hayati önem taşır.' },
  { id: 'powerbank', title: 'Tam Şarjlı Powerbank ve Şarj Kabloları', detail: 'Acil iletişim ve resmi duyuruları takip edebilmek için yüksek kapasiteli taşınabilir şarj cihazı.' },
  { id: 'radio', title: 'Pilli veya Dinamolu El Radyosu', detail: 'İletişim şebekeleri kesildiğinde AFAD ve resmi kriz merkezi anonslarını dinlemek için.' },
  { id: 'docs', title: 'Kimlik, Tapu, Sigorta ve Önemli Evrak Fotokopileri', detail: 'Su geçirmez kilitli poşet içinde kimlik, kan grubu kartı, reçeteler ve bir miktar nakit para.' },
  { id: 'blanket', title: 'Termal Battaniye, Mevsime Uygun Giysi & Yağmurluk', detail: 'Vücut ısısını koruyan alüminyum termal battaniye, içlik, çorap ve sağlam ayakkabı.' },
  { id: 'hygiene', title: 'Hijyen Seti, Maske ve Islak Mendil', detail: 'Toz maskesi (N95/FFP2), dezenfektan, sabun, tuvalet kağıdı, kadın/bebek hijyen ürünleri.' },
  { id: 'multitool', title: 'Çok Amaçlı Çakı, İş Eldiveni ve Bant', detail: 'Enkaz/cam kırıklarından korunmak için kalın iş eldiveni ve tesisat vanalarını kapatacak anahtar.' },
  { id: 'plan', title: 'Aile Afet Toplanma Alanı ve Şehir Dışı İrtibat Kartı', detail: 'Tüm aile bireylerinin bildiği toplanma alanı adresi ve bölge dışı ortak iletişim kişisi numarası.' }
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
    <p>TAGEP TV, “Tasarımdan İtibaren Gizlilik” (Privacy by Design) ilkesiyle tamamen istemci taraflı (statik ve şeffaf) mimari üzerinde çalışır.</p>
    <ul>
      <li><strong>Arka Plan Takipçisi Yoktur:</strong> Sitemizde üçüncü taraf reklam pikselleri, gizli parmak izi izleyicileri veya davranışsal reklam yazılımları kesinlikle yer almaz.</li>
      <li><strong>Yerel Cihaz Saklaması (LocalStorage):</strong> Afet çantası kontrol listenizdeki işaretlemeler ve gizlilik tercihleriniz sunucularımıza gönderilmez; yalnızca kendi telefonunuzun veya bilgisayarınızın tarayıcı hafızasında tutulur.</li>
      <li><strong>Tek Tuşla Veri Silme:</strong> Üst menüdeki <em>“Gizlilik”</em> butonuna tıklayıp <em>“Verilerimi Sil”</em> seçeneğini kullanarak cihazınızdaki tüm kayıtlı tercihleri anında sıfırlayabilirsiniz.</li>
    </ul>
  `,
  cerez: `
    <h3>3. Çerez (Cookie) ve YouTube (Nocookie) Video Politikası</h3>
    <p>Eğitim videolarımız resmi <strong>İsmet MACİT (@ismetmacit7776)</strong> YouTube eğitim kanalından doğrudan çekilerek gösterilmektedir.</p>
    <ul>
      <li><strong>Gizliliği Artırılmış Mod (youtube-nocookie.com):</strong> Sitemizdeki tüm gömülü oynatıcılar standart YouTube alanı yerine Google’ın gizliliği artırılmış <code>https://www.youtube-nocookie.com</code> alan adını kullanır.</li>
      <li><strong>İsteğe Bağlı Video Yükleme Kontrolü:</strong> Gizlilik Kontrol Merkezi'nden YouTube oynatıcı iznini kapatmanız durumunda hiçbir dış video çerçevesi otomatik yüklenmez; her videonun yerinde onay kalkanı gösterilir.</li>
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
  functionalStorage: true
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
        functionalStorage: parsed.functionalStorage !== false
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
  const ytChk = document.getElementById('prefYoutubeEmbed');
  const fnChk = document.getElementById('prefFunctionalStorage');
  if (ytChk) ytChk.checked = Boolean(privacyPrefs.youtubeEmbed);
  if (fnChk) fnChk.checked = Boolean(privacyPrefs.functionalStorage);
  const modal = document.getElementById('privacyControlModal');
  if (modal) modal.classList.add('open');
}

function closePrivacySettingsModal() {
  const modal = document.getElementById('privacyControlModal');
  if (modal) modal.classList.remove('open');
}

function savePrivacyPreferencesFromModal() {
  const ytChk = document.getElementById('prefYoutubeEmbed');
  const fnChk = document.getElementById('prefFunctionalStorage');
  privacyPrefs.decided = true;
  privacyPrefs.youtubeEmbed = ytChk ? ytChk.checked : true;
  privacyPrefs.functionalStorage = fnChk ? fnChk.checked : true;
  if (!privacyPrefs.functionalStorage) {
    try { localStorage.removeItem(KIT_STORAGE_KEY); } catch (e) {}
  }
  persistPrivacyPreferences();
  closePrivacySettingsModal();
  refreshAllActivePlayers();
  showToast('KVKK ve gizlilik tercihleriniz güncellendi.');
}

function acceptAllPrivacyConsent() {
  privacyPrefs = { decided: true, youtubeEmbed: true, functionalStorage: true };
  persistPrivacyPreferences();
  closePrivacySettingsModal();
  refreshAllActivePlayers();
  showToast('Gizlilik tercihleri kaydedildi. İyi seyirler!');
}

function rejectOptionalPrivacyConsent() {
  privacyPrefs = { decided: true, youtubeEmbed: false, functionalStorage: false };
  try { localStorage.removeItem(KIT_STORAGE_KEY); } catch (e) {}
  persistPrivacyPreferences();
  closePrivacySettingsModal();
  refreshAllActivePlayers();
  showToast('Yalnızca zorunlu çerezler aktif. Videolar izninizle açılacaktır.');
}

function wipeAllLocalUserData() {
  try {
    localStorage.removeItem(PRIVACY_STORAGE_KEY);
    localStorage.removeItem(KIT_STORAGE_KEY);
  } catch (e) {}
  privacyPrefs = { decided: false, youtubeEmbed: false, functionalStorage: false };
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
  return `<iframe src="${embedSrc}" style="width:100%;height:100%;border:0" title="${escapeHtml(video.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>`;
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
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank', 'noopener,noreferrer');
    });
  } else {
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
  const validPages = ['home', 'seriler', 'tatbikatlar', 'schedule', 'rehber', 'hakkimizda', 'gonullu', 'hukuki'];
  if (!validPages.includes(pageId)) pageId = 'home';
  currentPage = pageId;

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
  showToast(`7/24 Canlı Yayın Kuşağına senkronlandı: ${slot.video.title}`);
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
  if (listTot) listTot.textContent = `${episodes.length} Video`;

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

// 8. AFET VE ACİL DURUM ÇANTASI KONTROL LİSTESİ
function readSavedKitState() {
  if (!privacyPrefs.functionalStorage) return {};
  try {
    return JSON.parse(localStorage.getItem(KIT_STORAGE_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}

function renderEmergencyKitChecklist() {
  const grid = document.getElementById('emergencyKitGrid');
  if (!grid) return;
  const saved = readSavedKitState();
  let doneCount = 0;

  grid.innerHTML = EMERGENCY_KIT_ITEMS.map(item => {
    const checked = Boolean(saved[item.id]);
    if (checked) doneCount++;
    return `
      <label class="chk-item ${checked ? 'done' : ''}">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleKitChecklistItem('${item.id}', this.checked)">
        <div>
          <div style="font-weight:700;font-size:14px;color:#fff;margin-bottom:3px">${escapeHtml(item.title)}</div>
          <div style="font-size:12.2px;color:var(--text2);line-height:1.45">${escapeHtml(item.detail)}</div>
        </div>
      </label>
    `;
  }).join('');

  const pct = Math.round((doneCount / EMERGENCY_KIT_ITEMS.length) * 100);
  const bar = document.getElementById('kitProgressBar');
  const lbl = document.getElementById('kitProgressLabel');
  if (bar) bar.style.width = `${pct}%`;
  if (lbl) lbl.textContent = `%${pct}`;
}

function toggleKitChecklistItem(itemId, checked) {
  const saved = readSavedKitState();
  saved[itemId] = Boolean(checked);
  if (privacyPrefs.functionalStorage) {
    try { localStorage.setItem(KIT_STORAGE_KEY, JSON.stringify(saved)); } catch (e) {}
  }
  renderEmergencyKitChecklist();
}

function resetEmergencyKitChecklist() {
  try { localStorage.removeItem(KIT_STORAGE_KEY); } catch (e) {}
  renderEmergencyKitChecklist();
  showToast('Afet çantası kontrol listesi sıfırlandı.');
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

window.addEventListener('DOMContentLoaded', () => {
  loadPrivacyPreferences();
  renderHomeShelves();
  renderSeriesCoverflow();
  renderScheduleTimeline();
  renderEmergencyKitChecklist();
  renderReadinessQuiz();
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
