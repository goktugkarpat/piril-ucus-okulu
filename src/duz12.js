/* Masal düzenekleri: buyut (içinden geçen Pırıl o uçuşta büyür/küçülür) ve degnek (değince sihir:id taşları buluta döner). Belirlenimci. Sahibi: bolum12.
   Görünüş için: D.ucan.kat (1 = her zamanki boy; .22 sn'de yumuşakça değişir) · blok nesnesi o.sihir (0 taş, 1 buluta döndü; o.v.m de 'bulut' olur, turda yeniden taş) · degnek o.durum 0 bekler 1 kullanıldı · buyut o.parla son geçiş anı (D.t) */
(function () {
  'use strict';
  const DUZ = MV.DUZ = MV.DUZ || {}, SURE = .22;

  /* boy değişince yarıçap k, ağırlık k², dönme direnci k⁴ olur; hız aynı kalır */
  function boyla(D, u, k) {
    const g = u.g, p = g.parca[0], R = D.constructor.R; if (!u.ilkBoy) u.ilkBoy = { m: g.m, ti: g.ti }; u.kat = k; p.r = R * k; if (g.r) g.r = p.r;
    g.m = u.ilkBoy.m * k * k; g.tm = 1 / g.m; g.ti = u.ilkBoy.ti / (k * k * k * k); g.tazele();
  }
  DUZ.buyut = {
    kur(D, o, d) { d.r = d.r || 1.7; d.kat = d.kat || 1.6; o.parla = -9; o.gecti = -1; },
    adim(D, o, u, DT) {
      if (!u) return; const v = o.v, g = u.g;
      if (o.gecti !== D.atisSay && Math.hypot(g.x - v.x, g.y - v.y) < v.r) { o.gecti = D.atisSay; o.parla = D.t; u.kat0 = u.kat || 1; u.katH = v.kat; u.katT = 0; u.katS = o; D.olay('duzenek', { duzenek: o.i, t: 'buyut', ne: 'buyu', x: g.x, y: g.y, kat: v.kat }); }
      if (u.katS !== o) return;
      if (u.katT < SURE) { u.katT = Math.min(SURE, u.katT + DT); const q = u.katT / SURE; boyla(D, u, u.kat0 + (u.katH - u.kat0) * q * q * (3 - 2 * q)); }
      /* büyük Pırıl'ın gövdesi yıldıza ya da ipe değiyorsa o da sayılır */
      const R = D.constructor.R, b = u.kat - 1; if (b <= 0) return;
      for (const s of D.yildiz) if (!s.alindi && Math.hypot(s.x - g.x, s.y - g.y) < R * u.kat + .5) { s.alindi = true; D.yildizSay++; D.olay('yildiz', { i: s.i, x: s.x, y: s.y, n: D.yildizSay }); }
      for (const i of D.ip) if (!i.koptu && i.kopar) { const p = D.uclar(i), dx = p.bx - p.ax, dy = p.by - p.ay, l = dx * dx + dy * dy || 1, q = Math.max(0, Math.min(1, ((g.x - p.ax) * dx + (g.y - p.ay) * dy) / l)); if (Math.hypot(p.ax + dx * q - g.x, p.ay + dy * q - g.y) < R * u.kat * .85) D.kopar(i); }
    }
  };

  /* taş → bulut: yeri ve duruşu aynı, yalnız malzemesi değişir (sabit taş da serbest kalır). Bölüm verisine dokunulmaz; tur başında yeniden taştır */
  function bulutla(D, b) {
    const M = D.constructor.MALZEME, once = M[b.v.m] || M.tas, m = M.bulut, g = b.g; b.v = Object.assign({}, b.v, { m: 'bulut', sabit: 0 }); b.sihir = 1; b.can = b.can0 = Infinity;
    const k = m.yog / once.yog; g.m *= k; g.sabit = false; g.tm = 1 / g.m; g.sur = m.sur; g.zip = m.zip; g.hava = m.hava; g.vx = g.vy = g.w = 0;
    g.ti = b.ti0 / k; g.uyan();
  }
  /* sabit gövdenin dönme direnci saklanmaz: kutu/üçgen/daire için boyutundan bulunur */
  function direnc(D, b) { if (b.g.ti) return b.g.ti; const v = b.v, w = v.w, h = v.h || v.w; return 1 / (b.g.m * (v.b === 'top' || v.b === 'tekerlek' ? w * w / 8 : (w * w + h * h) / (v.b === 'ucgen' ? 20 : 12))); }
  DUZ.degnek = {
    kur(D, o, d) { d.r = d.r || 1.1; o.durum = 0; },
    adim(D, o, u) {
      if (!u || o.durum) return; const v = o.v, g = u.g; if (Math.hypot(g.x - v.x, g.y - v.y) > v.r + D.constructor.R * (u.kat || 1)) return;
      o.durum = 1; o.vuruldu = D.t; const L = []; for (const b of D.blok) if (b.canli && !b.sihir && b.v.sihir !== undefined && b.v.sihir === v.id) { b.ti0 = direnc(D, b); bulutla(D, b); L.push(b.i); }
      D.hepsiniUyandir(); D.olay('duzenek', { duzenek: o.i, t: 'degnek', ne: 'sihir', x: v.x, y: v.y, bloklar: L });
    }
  };
})();
