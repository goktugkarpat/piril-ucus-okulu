/* Feza-Pırıl Uçuş Okulu — internetsiz çalışma (service worker). tools/sw_uret.py yazar; elle değiştirme.
   index.html önce ağdan (güncel kalsın), diğer dosyalar önce önbellekten.
   Eski önbellekleri silerken YALNIZ 'piril-ucus-okulu-' ile başlayanları siler (aynı sitedeki diğer oyunlara dokunmaz). */
'use strict';
const PREFIX = 'piril-ucus-okulu-';
const CACHE = PREFIX + 'v351e2b06d3';
const DOSYALAR = [
  './',
  'arayuz.css',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  'lib/three.js',
  'model/ahtapot.js',
  'model/ayicik.js',
  'model/baykus.js',
  'model/bilbo.js',
  'model/dino.js',
  'model/feza.js',
  'model/fil.js',
  'model/kaplumbaga.js',
  'model/kuzu.js',
  'model/penguen.js',
  'model/piril.js',
  'model/tavsan.js',
  'model/tekboynuz.js',
  'model/uzayli.js',
  'resim/baloncuk.webp',
  'resim/boy_ahtapot.webp',
  'resim/boy_ayicik.webp',
  'resim/boy_baykus.webp',
  'resim/boy_bilbo.webp',
  'resim/boy_dino.webp',
  'resim/boy_feza.webp',
  'resim/boy_fil.webp',
  'resim/boy_kaplumbaga.webp',
  'resim/boy_kuzu.webp',
  'resim/boy_penguen.webp',
  'resim/boy_piril.webp',
  'resim/boy_robot.webp',
  'resim/boy_tavsan.webp',
  'resim/boy_tekboynuz.webp',
  'resim/boy_uzayli.webp',
  'resim/cerceve.webp',
  'resim/d_ayar.webp',
  'resim/d_devam.webp',
  'resim/d_dur.webp',
  'resim/d_ev.webp',
  'resim/d_geri.webp',
  'resim/d_harita.webp',
  'resim/d_ileri.webp',
  'resim/d_oynat.webp',
  'resim/d_tekrar.webp',
  'resim/durak1.webp',
  'resim/durak10.webp',
  'resim/durak11.webp',
  'resim/durak12.webp',
  'resim/durak2.webp',
  'resim/durak3.webp',
  'resim/durak4.webp',
  'resim/durak5.webp',
  'resim/durak6.webp',
  'resim/durak7.webp',
  'resim/durak8.webp',
  'resim/durak9.webp',
  'resim/el.webp',
  'resim/harita_cayir.webp',
  'resim/harita_deniz.webp',
  'resim/harita_dino.webp',
  'resim/harita_gok.webp',
  'resim/harita_kar.webp',
  'resim/harita_kumsal.webp',
  'resim/harita_lunapark.webp',
  'resim/harita_masal.webp',
  'resim/harita_orman.webp',
  'resim/harita_oyuncak.webp',
  'resim/harita_seker.webp',
  'resim/harita_uzay.webp',
  'resim/kilit.webp',
  'resim/kurdele.webp',
  'resim/mini_cayir.webp',
  'resim/mini_deniz.webp',
  'resim/mini_dino.webp',
  'resim/mini_gok.webp',
  'resim/mini_kar.webp',
  'resim/mini_kumsal.webp',
  'resim/mini_lunapark.webp',
  'resim/mini_masal.webp',
  'resim/mini_orman.webp',
  'resim/mini_oyuncak.webp',
  'resim/mini_seker.webp',
  'resim/mini_uzay.webp',
  'resim/ortu.webp',
  'resim/perde.webp',
  'resim/plaka.webp',
  'resim/plakaKilit.webp',
  'resim/yildiz.webp',
  'resim/yildizBos.webp',
  'resim/yuz_ahtapot.webp',
  'resim/yuz_ayicik.webp',
  'resim/yuz_baykus.webp',
  'resim/yuz_bilbo.webp',
  'resim/yuz_dino.webp',
  'resim/yuz_feza.webp',
  'resim/yuz_fil.webp',
  'resim/yuz_kaplumbaga.webp',
  'resim/yuz_kuzu.webp',
  'resim/yuz_penguen.webp',
  'resim/yuz_piril.webp',
  'resim/yuz_robot.webp',
  'resim/yuz_tavsan.webp',
  'resim/yuz_tekboynuz.webp',
  'resim/yuz_uzayli.webp',
  'sesler/anlatici.js',
  'sesler/efekt.js',
  'sesler/efekt2.js',
  'sesler/muzik_cayir.js',
  'sesler/muzik_deniz.js',
  'sesler/muzik_dino.js',
  'sesler/muzik_gok.js',
  'sesler/muzik_kar.js',
  'sesler/muzik_kumsal.js',
  'sesler/muzik_lunapark.js',
  'sesler/muzik_masal.js',
  'sesler/muzik_menu.js',
  'sesler/muzik_orman.js',
  'sesler/muzik_oyuncak.js',
  'sesler/muzik_seker.js',
  'sesler/muzik_uzay.js',
  'src/arayuz.js',
  'src/blok.js',
  'src/bolum1.js',
  'src/bolum10.js',
  'src/bolum11.js',
  'src/bolum12.js',
  'src/bolum2.js',
  'src/bolum3.js',
  'src/bolum4.js',
  'src/bolum5.js',
  'src/bolum6.js',
  'src/bolum7.js',
  'src/bolum8.js',
  'src/bolum9.js',
  'src/bolumler.js',
  'src/cekirdek.js',
  'src/duz10.js',
  'src/duz11.js',
  'src/duz12.js',
  'src/duz7.js',
  'src/duz8.js',
  'src/duz9.js',
  'src/duzenek.js',
  'src/efekt.js',
  'src/fizik.js',
  'src/gor10.js',
  'src/gor11.js',
  'src/gor12.js',
  'src/gor7.js',
  'src/gor8.js',
  'src/gor9.js',
  'src/goruntu.js',
  'src/hiz.js',
  'src/kamera.js',
  'src/kar_ahtapot.js',
  'src/kar_ayicik.js',
  'src/kar_baykus.js',
  'src/kar_bilbo.js',
  'src/kar_dino.js',
  'src/kar_feza.js',
  'src/kar_fil.js',
  'src/kar_kaplumbaga.js',
  'src/kar_kuzu.js',
  'src/kar_penguen.js',
  'src/kar_piril.js',
  'src/kar_robot.js',
  'src/kar_tavsan.js',
  'src/kar_tekboynuz.js',
  'src/kar_uzayli.js',
  'src/kati.js',
  'src/oyun.js',
  'src/sapan.js',
  'src/ses.js',
  'src/yer_cayir.js',
  'src/yer_deniz.js',
  'src/yer_dino.js',
  'src/yer_gok.js',
  'src/yer_kar.js',
  'src/yer_kumsal.js',
  'src/yer_lunapark.js',
  'src/yer_masal.js',
  'src/yer_orman.js',
  'src/yer_oyuncak.js',
  'src/yer_seker.js',
  'src/yer_uzay.js',
  'src/yukle.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    var eksik = 0;
    return Promise.all(DOSYALAR.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { eksik++; }); })).then(function () {
      if (!eksik) return;
      // Yarım inen güncelleme eskiyle karışmasın: çalışan eski sürüm varsa o kalsın, sonraki açılışta yeniden denensin. İlk kurulumda eksikler oynarken tamamlanır.
      if (self.registration.active) return caches.delete(CACHE).then(function () { throw new Error(eksik + ' dosya inmedi'); });
    });
  }));
});
// Yeni sürüm, sayfa bütün dosyalarını yükleyip haber verince etkinleşir (yükleme ortasında sürüm değişmesin).
self.addEventListener('message', function (e) { if (e.data === 'gec') self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.startsWith(PREFIX) && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function sayfaMi(req) {
  if (req.mode === 'navigate') return true;
  var p = new URL(req.url).pathname;
  return /\/$/.test(p) || /\/index\.html$/.test(p);
}

/* Safari ses dosyalarını parça parça (Range) ister; önbellekteki tam dosyadan o parçayı ver */
function parca(req, r) {
  var a = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!a || r.status !== 200) return r;
  return r.arrayBuffer().then(function (b) {
    var n = b.byteLength, i = +a[1], j = a[2] ? Math.min(+a[2], n - 1) : n - 1;
    if (i >= n) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(b.slice(i, j + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || '', 'Content-Range': 'bytes ' + i + '-' + j + '/' + n, 'Content-Length': String(j - i + 1), 'Accept-Ranges': 'bytes' } });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (sayfaMi(req)) {
    // index.html: önce ağ; ağ yoksa, hata verirse ya da 3 saniyede yanıt gelmezse (zayıf internet) önbellek
    var eldeki = function () { return caches.open(CACHE).then(function (c) { return c.match('index.html').then(function (r) { return r || c.match('./'); }); }); };
    var ag = fetch(req);
    e.respondWith(Promise.race([ag, new Promise(function (_, yok) { setTimeout(yok, 3000); })]).then(function (r) { return r.ok ? r : eldeki().then(function (k) { return k || r; }); })
      .catch(function () { return eldeki().then(function (k) { return k || ag; }); }));
    return;
  }
  // diğerleri: önce önbellek, yoksa ağ (ve önbelleğe koy)
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return parca(req, hit);
      return fetch(req).then(function (r) {
        if (r && r.status === 200 && r.type === 'basic') c.put(req, r.clone());
        return r;
      });
    });
  }));
});
