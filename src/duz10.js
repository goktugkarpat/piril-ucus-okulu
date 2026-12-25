/* Düzenek (fizik): gezegen — dünya 10 uzay. Sahibi: bolum10. Görünüşü gor10'da.
   v = {x, y, r: 1.6, alan: 6, guc: 26}: katı, sabit minik gezegen. `alan` içindeki Pırıl'ı (ve uyanık bulut/balonu) merkezine çeker.
   Çekim: halkanın dış şeridinde yumuşak başlar, içeride sabittir → yol düzgün bükülür, hep aynı.
   o.icinde: Pırıl şu an alanda mı · olay: duzenek{t:'gezegen', ne:'cek', x, y} (alana her girişte bir kez) · gezegene değen arkadaş da kurtulur */
(function () {
  'use strict';
  const EK = MV.DUZ = MV.DUZ || {}, SERIT = .3, HAFIF = .5; // SERIT: çekimin sıfırdan tama çıktığı dış pay · HAFIF: bulut/balona etkisi
  function cek(v, g, k) {
    const dx = v.x - g.x, dy = v.y - g.y, d2 = dx * dx + dy * dy; if (d2 >= v.alan * v.alan) return false;
    const d = Math.sqrt(d2) || 1e-6, q = Math.min(1, (v.alan - d) / (v.alan * SERIT)), f = v.guc * k * g.m * q * (2 - q) / d; g.fx += dx * f; g.fy += dy * f; return true;
  }
  EK.gezegen = {
    kur(D, o, d, yer) { d.r = d.r || 1.6; d.alan = d.alan || 6; d.guc = d.guc === undefined ? 26 : d.guc; d.w = d.h = d.r * 2; o.icinde = false; yer({ r: d.r }, { sur: .6, zip: .1 }); },
    adim(D, o, u) {
      const v = o.v;
      if (u) { const ic = cek(v, u.g, 1); if (ic && !o.icinde) D.olay('duzenek', { duzenek: o.i, t: 'gezegen', ne: 'cek', x: u.g.x, y: u.g.y }); o.icinde = ic; } else o.icinde = false;
      for (const b of D.blok) if (b.canli && !b.g.uyku && !b.g.sabit && (b.v.m === 'bulut' || b.v.m === 'balon')) cek(v, b.g, HAFIF);
    },
    carp(D, o, k, dokunan) { if (dokunan.tur === 'arkadas') D.pat(dokunan.o); } // gezegene konan arkadaş kurtulmuş sayılır
  };
})();
