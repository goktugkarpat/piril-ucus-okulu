/* Dünya 11 "lunapark" düzeneklerinin fiziği. Sahibi: bolum11. Görünüş (gor11.js) yalnız okur.
   dolap {x,y,r:4,n:4,hiz:28,a0:90} — merkez x,y. Yalnız Pırıl uçarken döner (hiz>0: sola, saatin tersine); inince yumuşakça durur, tur başında a0'a döner.
     o.a  açı, DERECE. i. kabinin çemberdeki askı noktası: açı = o.a + 360·i/n → x + r·cos, y + r·sin.
     o.kab[i] = {x,y} kabin TABANININ ortası (askı noktasının o.aski=1.5 altı; taban 1.6×.4, hep dik); arkadaş tabanın 1.1 üstünde oturur. Çember ve göbek çarpışmaz.
     Dönen kabin değdiği gergin ipi (d.t 'ip') koparır. o.don  o anki dönüş hızı (derece/sn, 0 = duruyor). d.w,d.h: dolabın kapladığı alan (kamera için).
     arkadas:{tur, dolap:[düzenek sırası, kabin no]} → x,y'yi burası yazar. ne:'don' (dönmeye başladı)
   cekic {x,y:0,w:2.6,boy:9,id,esik:12} — DİREĞİN ortası x, tabanı y; direk .9 geniş, boy yüksek ve katı. Yastık direğin SOLUNDA: ortası o.yx (= x−.45−w/2), üstü o.yy (= y+.6), w geniş.
     o.h 0..1 topun direkteki yeri · o.durum 0 bekler, 1 yükselir, 2 iner, 3 çan çaldı (top tepede kalır) · o.guc son vuruş gücü 0..1 · o.acik 1 = çan çaldı. ne:'vur' ({guc}), 'can' */
(function () {
  'use strict';
  const EK = MV.DUZ = MV.DUZ || {}, RAD = Math.PI / 180, ASKI = 1.5, { Govde } = MV.Kati;

  function kabinler(o) { const v = o.v; for (let i = 0; i < v.n; i++) { const q = (o.a + 360 * i / v.n) * RAD, k = o.kab[i]; k.x = v.x + v.r * Math.cos(q); k.y = v.y + v.r * Math.sin(q) - ASKI; } }
  EK.dolap = {
    kur(D, o, d, yer, kutu) {
      d.r = d.r || 4; d.n = d.n || 4; if (d.hiz === undefined) d.hiz = 28; if (d.a0 === undefined) d.a0 = 90; d.w = 2 * d.r + 1.6; d.h = 2 * d.r + 1.6; o.a = d.a0; o.don = 0; o.aski = ASKI; o.kab = []; o.kg = []; for (let i = 0; i < d.n; i++) o.kab.push({ x: 0, y: 0 }); kabinler(o);
      for (const k of o.kab) o.kg.push(D.koy(new Govde({ parca: [kutu(1.6, .4)], x: k.x, y: k.y, sabit: true, sur: .8, mv: { tur: 'duzenek', o } }))); o.g = o.kg[0];
      for (const a of D.veri.arkadas || []) if (a.dolap && a.dolap[0] === o.i) { const k = o.kab[a.dolap[1]]; a.x = +k.x.toFixed(3); a.y = +(k.y + 1.1).toFixed(3); }
    },
    adim(D, o, u, DT) {
      const v = o.v, h = u ? v.hiz : 0; if (o.don === h && !h) return;
      if (u && o.ucus !== D.atisSay) { o.ucus = D.atisSay; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'don', x: v.x, y: v.y }); }
      const f = h - o.don, e = Math.max(20, Math.abs(v.hiz)) / .3 * DT; o.don = Math.abs(f) <= e ? h : o.don + Math.sign(f) * e; o.a += o.don * DT; kabinler(o);
      const dur = !o.don; for (let i = 0; i < v.n; i++) { const g = o.kg[i], k = o.kab[i]; g.vx = dur ? 0 : (k.x - g.x) / DT; g.vy = dur ? 0 : (k.y - g.y) / DT; g.oynar = !dur; g.git(k.x, k.y); }
      if (!dur) for (const i of D.ip) if (!i.koptu && i.kopar && i.d) { const p = D.uclar(i), dx = p.bx - p.ax, dy = p.by - p.ay, l = dx * dx + dy * dy || 1; for (const k of o.kab) { const q = Math.max(0, Math.min(1, ((k.x - p.ax) * dx + (k.y - p.ay) * dy) / l)); if (Math.abs(p.ax + dx * q - k.x) < .85 && Math.abs(p.ay + dy * q - k.y) < .3) { D.kopar(i); break; } } }
      for (const a of D.ark) { const s = D.veri.arkadas[a.i].dolap; if (!s || s[0] !== o.i || a.kurtuldu) continue; const c = o.kg[s[1]]; a.g.uyan(); a.g.git(c.x, c.y + 1.1); a.g.vx = c.vx; a.g.vy = c.vy; }
    }
  };

  EK.cekic = {
    kur(D, o, d, yer, kutu) {
      d.y = d.y || 0; d.w = d.w || 2.6; d.boy = d.boy || 9; d.esik = d.esik || 12; d.h = 2 * (d.boy + 1); o.h = 0; o.durum = 0; o.guc = 0; o.z = 0; o.yx = d.x - .45 - d.w / 2; o.yy = d.y + .6;
      const s = { sabit: true, sur: .6, mv: { tur: 'duzenek', o } }; o.g = D.koy(new Govde(Object.assign({ parca: [kutu(.9, d.boy)], x: d.x, y: d.y + d.boy / 2 }, s))); o.yg = D.koy(new Govde(Object.assign({ parca: [kutu(d.w, .6)], x: o.yx, y: d.y + .3, zip: .3 }, s)));
    },
    carp(D, o, k, d, g) { // yalnız yastığın üstüne inen sayılır; ağır parça da çalıştırır
      if (o.acik || (k.A !== o.yg && k.B !== o.yg) || k.y < o.yy - .15 || k.g < 2 || (o.durum && k.g / o.v.esik <= o.guc)) return;
      o.guc = Math.min(1, k.g / o.v.esik); o.durum = 1; o.z = 0; o.h0 = o.h; o.vuruldu = D.t; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'vur', x: k.x, y: k.y, guc: o.guc });
    },
    adim(D, o, u, DT) {
      if (!o.durum || o.durum === 3) return; o.z += DT;
      if (o.durum === 1) { const q = Math.min(1, o.z / (.2 + .3 * o.guc)), n = o.guc < 1 ? o.guc * .9 : 1; o.h = o.h0 + (Math.max(n, o.h0) - o.h0) * q * (2 - q); if (q === 1) { o.z = 0; if (o.guc >= 1) { o.durum = 3; o.h = 1; this.can(D, o); } else o.durum = 2; } }
      else { o.h -= o.z * 1.6 * DT; if (o.h <= 0) { o.h = 0; o.durum = 0; o.guc = 0; } }
    },
    can(D, o) { o.acik = 1; D.olay('duzenek', { duzenek: o.i, t: o.t, ne: 'can', x: o.v.x, y: o.v.y + o.v.boy }); for (const d of D.duz) if (d.t === 'kapi' && d.v.id === o.v.id) d.aciliyor = true; }
  };
})();
