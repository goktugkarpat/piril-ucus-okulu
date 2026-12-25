/* Dünya 9 (dino) düzeneklerinin fiziği: gayzer, kaydirak. Belirlenimci; Pırıl uçmazken kendiliğinden bir şey oynatmaz. Görünüşü: gor9.js. Sahibi: bolum9.
   gayzer: o.durum 0 bekler / 1 fokurdar / 2 fışkırır, o.guc 0..1, o.sure0 durumun süresi (sn). Bir uçuşta en çok bir kez fışkırır.
   kaydirak: iç yüzü kaygan yay; o.kayiyor Pırıl şu an yayın içinde mi. İçine değen sekmez: hızını koruyup yay boyunca kayar. */
(function () {
  'use strict';
  const EK = MV.DUZ = MV.DUZ || {}, RAD = Math.PI / 180, FOKUR = .3, R = .95;

  EK.gayzer = {
    kur(D, o, d, yer, kutu, cokgen) {
      d.y = d.y || 0; d.w = d.w || 2.4; d.h = d.h || 9; d.guc = d.guc || 46; d.sure = d.sure || 1.6;
      const a = d.w / 2, b = a + .7; yer(cokgen([[-b, 0], [b, 0], [a, .5], [-a, .5]]), { sur: .5 });
      o.durum = 0; o.guc = 0; o.sure0 = 0; o.son = -1;
    },
    carp(D, o, k, d) {
      if (o.durum || o.son === D.atisSay || d.tur === 'zemin' || !D.atisSay) return; if (d.tur === 'piril' ? k.vn < .6 : k.g < .8) return;
      o.durum = 1; o.sure0 = 0; o.son = D.atisSay; o.vuruldu = D.t; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'fokur', x: o.v.x, y: o.v.y + .5 });
    },
    adim(D, o, u, DT) {
      if (!o.durum) return; const v = o.v; o.sure0 += DT; D.durgun = D.dinT = 0;
      if (o.durum === 1) { if (o.sure0 < FOKUR) return; o.durum = 2; o.sure0 = 0; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'fiskir', x: v.x, y: v.y + .5 }); }
      if (o.sure0 >= v.sure) { o.durum = 0; o.guc = 0; return; }
      o.guc = Math.min(1, o.sure0 / .12, (v.sure - o.sure0) / .25); const x0 = v.x - v.w / 2, x1 = v.x + v.w / 2;
      for (const g of D.e.G) {
        if (g.sabit || g.x1 <= x0 || g.x0 >= x1 || g.y1 < v.y || g.y0 > v.y + v.h) continue;
        const p = Math.max(x0, g.x0), q = Math.min(x1, g.x1), pay = Math.min(1, (q - p) / Math.min(v.w, g.x1 - g.x0)), yuk = Math.max(0, (g.y - v.y) / v.h), hiz = Math.max(0, 1 - Math.max(0, g.vy) / 15);
        if (g.uyku) g.uyan(); const F = v.guc * o.guc * pay * Math.max(0, 1 - yuk * yuk * .8) * hiz * g.m;
        g.fy += F; g.fx -= g.vx * g.m * .8 * pay; if (g.ti) g.w += ((p + q) / 2 - g.x) * F * g.ti * DT * .6; // ucundan itilen kalas o yana kalkar
      }
    }
  };

  EK.kaydirak = {
    kur(D, o, d, yer, kutu, cokgen) {
      d.r = d.r || 4; if (d.a0 === undefined) d.a0 = -90; if (d.a1 === undefined) d.a1 = 0; d.kal = d.kal || .9; if (!d.w) d.w = 2 * (d.r + 2.6); // w: yalnız kadraj (dinozorun başı görünsün)
      const n = Math.min(15, Math.max(4, Math.ceil(Math.abs(d.a1 - d.a0) / 9))), s = Math.min(d.a0, d.a1) * RAD, f = Math.abs(d.a1 - d.a0) * RAD / n, P = [], N = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
      for (let i = 0; i < n; i++) { const a = s + i * f, b = a + f; P.push(cokgen([N(d.r, a), N(d.r + d.kal, a), N(d.r + d.kal, b), N(d.r, b)])); }
      yer(P[0], { parca: P, sur: .002, zip: 0 }); o.kayiyor = false; o.son = -1; o.E = 0; o.yon = 0;
    },
    adim(D, o, u) {
      if (!u) { o.kayiyor = false; return; }
      const v = o.v, g = u.g, X = g.x - v.x, Y = g.y - v.y, l = Math.hypot(X, Y) || 1e-6, m = v.r - R, a0 = Math.min(v.a0, v.a1), a1 = Math.max(v.a0, v.a1); let a = Math.atan2(Y, X) / RAD; while (a < a0 - 4) a += 360; while (a > a0 + 356) a -= 360;
      if (l > v.r + .1 || l < m - (o.kayiyor ? .3 : .12) || a > a1) { o.kayiyor = false; return; }
      const nx = X / l, ny = Y / l, vr = g.vx * nx + g.vy * ny, vt = -g.vx * ny + g.vy * nx, h = Math.hypot(g.vx, g.vy), G = D.e.g;
      if (!o.kayiyor) { if (vr < -.2 || h < 2) return; o.kayiyor = true; o.yon = Math.abs(vt) > h * .45 ? (vt > 0 ? 1 : -1) : a > -90 === a < 90 ? -1 : 1; /* dik düşen, yokuş aşağı kayar */ o.E = h * h * .47 + G * g.y; if (!u.degdi) { u.degdi = D.ucusT || 1 / 120; g.hava = .4; }
        if (o.son !== D.atisSay) { o.son = D.atisSay; o.vuruldu = D.t; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'kay', x: g.x, y: g.y }); } }
      const e = 2 * (o.E - G * g.y); if (e < 1) { o.kayiyor = false; return; } const s = Math.sqrt(e) * o.yon; // yayda enerji korunur: çıkarken yavaşlar, inerken hızlanır
      if (s * s / m + G * ny < 0) { o.kayiyor = false; return; } // tepede tutunacak hızı kalmadıysa düşer
      const k = (l - m) * 12; g.vx = -ny * s - nx * k; g.vy = nx * s - ny * k; g.w = -s / R;
    }
  };
})();
