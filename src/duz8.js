/* Deniz düzenekleri (fizik): kabarcik (asansör) ve balina (yutar, tepeden püskürtür). Görünüşleri gor8.js. Sahibi: bolum8.
   Görünüşün okuyabileceği alanlar — kabarcik: o.kx,o.ky,o.durum(0 bekler,1 taşır,2 patladı) · balina: o.durum(0,1), o.ax,o.ay (ağzın ortası), o.dx,o.dy (tepe deliği), o.ic (0..1 yutma ilerlemesi) */
(function () {
  'use strict';
  const RAD = Math.PI / 180, DUZ = MV.DUZ = MV.DUZ || {}, HIZ = 5, SAG = 7, YUT = .5;
  const tut = (D, g, x, y, vx, vy) => { g.git(x, y); g.vx = vx; g.vy = vy; g.fx = 0; g.fy = g.m * D.e.g; }; // yer çekimi o an taşıyıcıda

  DUZ.kabarcik = {
    kur(D, o, d) { d.r = d.r || 1.5; d.yuk = d.yuk || 6; o.kx = d.x; o.ky = d.y; o.durum = 0; o.kim = null; },
    adim(D, o, u, DT) {
      const v = o.v; if (v.uyandir && u && u.degdi && o.uyanan !== u) { o.uyanan = u; D.hepsiniUyandir(); } // dayandığı taş gidince uyuyan inci havada kalmasın (bölüm 38)
      if (u && u !== o.kim) { o.kim = u; o.durum = 0; o.kx = v.x; o.ky = v.y; } // her uçuşta taze kabarcık
      if (o.durum === 1) {
        if (!u) { o.durum = 2; return; } const g = u.g; o.ky += HIZ * DT;
        if (o.ky >= v.y + v.yuk) { o.durum = 2; o.ky = v.y + v.yuk; tut(D, g, o.kx, o.ky, SAG, 0); D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'patla', x: o.kx, y: o.ky }); return; }
        o.sx *= .94; o.sy *= .94; tut(D, g, o.kx + o.sx, o.ky + o.sy, 0, HIZ); // Pırıl yumuşakça ortaya süzülür
      } else if (u && !o.durum) {
        const g = u.g, dx = g.x - o.kx, dy = g.y - o.ky; if (dx * dx + dy * dy > (v.r + .35) * (v.r + .35)) return;
        o.durum = 1; o.sx = dx; o.sy = dy; g.w *= .2; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'gir', x: o.kx, y: o.ky });
      }
    }
  };

  DUZ.balina = {
    kur(D, o, d, yer, kutu, cokgen) {
      d.w = d.w || 6; d.h = d.h || 3.6; d.a = d.a === undefined ? 80 : d.a; d.guc = d.guc || 18; o.durum = 0; o.ic = 0; o.sure = 0; o.bekle = 0; o.kim = null;
      o.ax = d.x - d.w / 4; o.ay = d.y; o.dx = d.x + d.w * .04; o.dy = d.y + d.h / 2;
      // katı yer yalnız gövdenin arkası: sol yarı açık ağızdır
      const a = d.a; d.a = 0; const V = [], w = d.w / 2, h = d.h / 2; V.push([-w * .12, -h], [w * .55, -h * .86], [w * .95, -h * .35], [w, h * .15], [w * .7, h * .66], [w * .3, h * .92], [-w * .12, h]); yer(cokgen(V), { sur: .3, zip: .25 }); d.a = a; o.g.grup = o.grup = ++D.grupNo;
    },
    adim(D, o, u, DT) {
      const v = o.v; if (o.bekle > 0) o.bekle -= DT; if (u !== o.kim) { o.kim = u; o.durum = 0; o.ic = 0; o.bekle = 0; } if (!u) return; const g = u.g;
      if (o.durum === 1) {
        o.sure += DT; o.ic = Math.min(1, o.sure / YUT); if (o.sure < YUT) { const k = Math.min(1, o.sure / .22); tut(D, g, o.gx + (v.x - v.w * .06 - o.gx) * k, o.gy + (v.y - o.gy) * k, 0, 0); return; }
        const c = Math.cos(v.a * RAD), s = Math.sin(v.a * RAD), x = o.dx + c * .5, y = o.dy + D.constructor.R + .08; o.durum = 0; o.ic = 0; o.bekle = .9; g.grup = 0; tut(D, g, x, y, c * v.guc, s * v.guc); D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'puskur', x: o.dx, y: o.dy });
      } else if (o.bekle <= 0) {
        const dx = g.x - o.ax, dy = g.y - o.ay; if (dx * dx + dy * dy > 1.6 * 1.6) return;
        o.durum = 1; o.sure = 0; o.gx = g.x; o.gy = g.y; g.grup = o.grup; g.w = 0; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'yut', x: o.ax, y: o.ay });
      }
    }
  };
})();
