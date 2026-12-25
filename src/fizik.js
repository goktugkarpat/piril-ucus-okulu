/* Fizik: MV.Dunya(veri, olay) — çizimden bağımsız, belirlenimci (sabit adım 1/120). Aynı veri + aynı atış = aynı sonuç. Sahibi: motor.
   Oyun da, MV.dene / MV.cocuk da, node (arac/dene.js) da bu sınıfı kullanır. Çözücü: kati.js (Matter.js'in sürtünmesi kuleyi yapış yapış tutuyordu, bırakıldı). x sağa, y yukarı, açı sola artı. */
(function () {
  'use strict';
  const { Govde, Alan } = MV.Kati, DT = 1 / 120, G = 18, VMAX = 27, R = .95, RAD = Math.PI / 180;
  /* yog: yoğunluk · sur: sürtünme · zip: zıplama · hava: havada yavaşlama · esik/can: kırılma (çarpma gücü eşiği aşınca can düşer; can yok = kırılmaz) */
  const MALZEME = {
    tahta: { yog: 1, sur: .55, zip: .05, hava: .05, esik: 5, can: 9 },
    buz: { yog: .85, sur: .03, zip: .03, hava: .02, esik: 2.2, can: 3.2 },
    tas: { yog: 2.7, sur: .7, zip: .02, hava: .02 },
    jole: { yog: .75, sur: .8, zip: .8, hava: .05 },
    bulut: { yog: .16, sur: .6, zip: .2, hava: .9 },
    balon: { yog: .04, sur: .3, zip: .5, hava: 1.6, esik: .25, can: .3 }
  };
  const FM = Math.PI * R * R * 1.35, kis = (x, a, b) => x < a ? a : x > b ? b : x; // FM: Pırıl'ın ağırlığı (1 = 1×1 tahta)
  const kutu = (w, h) => ({ v: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] }), cokgen = V => ({ v: V });

  const DURUL = { bas: 1.5, sure: 1.5, k: .8, daire: 2.2, ip: 2.4, zip: .3, son: 4.5 }; // atış sonrası durulma (sn; sönüm gücü: k buz, daire yuvarlananlar, ip asılılar; devrilen parça sönmez, ağır çekim gibi durmasın)

  /* ek düzenekler (duz7.js…duz12.js): MV.DUZ[t] = { kur(D,o,d,yer,kutu,cokgen), adim(D,o,u), carp(D,o,k,d), sabitCiz } — hepsi belirlenimci; zaman yalnız this.t / ucusT ile akar */
  const EK = MV.DUZ = MV.DUZ || {};

  class Dunya {
    constructor(veri, olay) { this.veri = veri; this._o = olay || (() => { }); this.sessizce = false; this.adimSay = 0; this.kuyruk = []; this.kur(); this.yukle(this.yerlesim(veri)); }
    olay(ad, v) { if (!this.sessizce) this._o(ad, v); }
    /* ---------- kurulum ---------- */
    kur() {
      const v = this.veri; this.G = G * (v.cekim || 1); this.zk = 1 / Math.sqrt(v.cekim || 1); /* zk: az çekimde her şey ağır ağır iner, bekleme süreleri bununla uzar */ this.e = new Alan({ g: this.G, carp: (A, B, vn, x, y) => this.carpisma(A, B, vn, x, y) });
      this.t = 0; this.blok = []; this.ark = []; this.duz = []; this.ip = []; this.pim = []; this.yildiz = (v.yildiz || []).map(([x, y], i) => ({ i, x, y, alindi: false })); this.yildizSay = 0; this.kurtulan = 0; this.ucan = null; this.ucusT = 0; this.durgun = 0; this.sakin = this.dingin = true; this.bos = this.dinT = 0; this.atisSay = 0; this.kuyruk.length = 0; this.grupNo = 0;
      this.zemin = this.koy(new Govde({ parca: [kutu(400, 20)], x: 20, y: -10, sabit: true, sur: .75, mv: { tur: 'zemin' } }));
      (v.blok || []).forEach(b => this.blokEkle(b)); (v.duzenek || []).forEach((d, i) => this.duzenekEkle(d, i));
      this.blok.slice().forEach(b => { if (b.v.bag !== undefined) this.bagla(b, this.blok[b.v.bag]); });
      (v.arkadas || []).forEach((a, i) => { const o = { i, tur: a.tur, g: null, kurtuldu: false, yerde: a.y < 1.3, x0: a.x, y0: a.y }; o.g = this.koy(new Govde({ parca: [{ r: .9 }], x: a.x, y: a.y, yog: .28, sur: .7, zip: .1, hava: .15, donmez: true, mv: { tur: 'arkadas', o } })); this.ark.push(o); }); this.sinir();
    }
    /* kule sınırı ve Bilbo'nun yeri (oyun.js de bunu kullanır) */
    sinir() { let x0 = 1e9, x1 = -1e9, y1 = 6; const v = this.veri, ge = (a, w, y) => { x0 = Math.min(x0, a - w); x1 = Math.max(x1, a + w); y1 = Math.max(y1, y); }; for (const b of this.blok) ge(b.v.x, b.v.w / 2, b.v.y + (b.v.h || b.v.w) / 2); for (const a of this.ark) ge(a.x0, .9, a.y0 + .9); for (const o of this.duz) if (o.v.x > 9) ge(o.v.x, (o.v.w || 1) / 2, o.v.y + (o.v.h || 1) / 2); if (v.kamera && v.kamera.sag) x1 = Math.max(x1, v.kamera.sag); this.kule = { x0, x1, y1 }; this.bx = v.bilbo || x1 + 5 + kis((y1 - 7) * .35, 0, 3); }
    koy(g) { return this.e.ekle(g); }
    blokEkle(b, ek) {
      const m = MALZEME[b.m] || MALZEME.tahta, w = b.w, h = b.h || b.w, daire = b.b === 'top' || b.b === 'tekerlek' || b.m === 'balon', P = daire ? [{ r: w / 2 }] : b.b === 'ucgen' ? [cokgen([[-w / 2, -h / 2], [w / 2, -h / 2], [0, h / 2]])] : b.b === 'kemer' ? (() => { const k = Math.max(.3, w * .2), y = Math.min(h - Math.max(.28, h * .2), h * .82) - h / 2; return [cokgen([[-w / 2, y], [w / 2, y], [w / 2, h / 2], [-w / 2, h / 2]]), cokgen([[-w / 2, -h / 2], [-w / 2 + k, -h / 2], [-w / 2 + k, y], [-w / 2, y]]), cokgen([[w / 2 - k, -h / 2], [w / 2, -h / 2], [w / 2, y], [w / 2 - k, y]])]; })() : [kutu(w, h)];
      const a = (b.a || 0) * RAD, g = new Govde({ parca: P, a, yog: m.yog, sur: b.b === 'tekerlek' ? .9 : m.sur, zip: m.zip, hava: m.hava, donSon: daire ? (b.b === 'tekerlek' ? .15 : .7) : 0, sabit: b.sabit, uyumaz: b.m === 'balon' && b.bag === undefined && false }), o = { i: this.blok.length, v: b, g, ox: -g.kx, oy: -g.ky, canli: true, can: Infinity };
      if (m.can && !b.saglam && !b.sabit) o.can = m.can * (b.m === 'tahta' ? (Math.min(w, h) < .62 ? .5 : 1) : b.m === 'buz' ? kis(w * h, .5, 2) : 1); o.can0 = o.can;
      const c = Math.cos(a), s = Math.sin(a); g.git(b.x + g.kx * c - g.ky * s, b.y + g.kx * s + g.ky * c); Object.assign(o, ek); g.mv = { tur: 'blok', o }; this.blok.push(o); this.koy(g); return o;
    }
    /* ip: iki ucu arasında gevşeyebilen bağ. Uç: {x,y} sabit nokta ya da {o: nesne, x, y (kutu merkezine göre)} */
    ipEkle(A, B, ek) {
      if (B.o === undefined) { const t = A; A = B; B = t; } const L = u => [u.x + (u.o ? u.o.ox || 0 : 0), u.y + (u.o ? u.o.oy || 0 : 0)], a = L(A), b = L(B), k = this.e.bagla({ tur: 'ip', A: A.o ? A.o.g : null, B: B.o.g, ax: a[0], ay: a[1], bx: b[0], by: b[1], boy: 0 }), p = this.e.uc(k.A, k.ax, k.ay, []), q = this.e.uc(k.B, k.bx, k.by, []); k.boy = ek && ek.boy || Math.hypot(p[0] - q[0], p[1] - q[1]); const o = Object.assign({ i: this.ip.length, k, uz: k.boy, koptu: false, kopar: true }, ek); this.ip.push(o); return o;
    }
    uclar(ip) { const k = ip.k, c = ip.cik || (ip.cik = { ax: 0, ay: 0, bx: 0, by: 0, p: [0, 0] }); this.e.uc(k.A, k.ax, k.ay, c.p); c.ax = c.p[0]; c.ay = c.p[1]; this.e.uc(k.B, k.bx, k.by, c.p); c.bx = c.p[0]; c.by = c.p[1]; return c; }
    bagla(b, o) { // tekerlek → aks; balon → ip
      if (!o) return; if (b.v.b === 'tekerlek' && b.v.m !== 'balon') { const f = o.g.grup || ++this.grupNo; o.g.grup = b.g.grup = f; const p = o.g.yerel(b.g.x, b.g.y); this.pim.push({ k: this.e.bagla({ tur: 'pim', A: o.g, B: b.g, ax: p[0], ay: p[1], bx: 0, by: 0 }), b, o }); }
      else this.ipEkle({ o, x: b.v.bx || 0, y: b.v.by === undefined ? (o.v.h || o.v.w) / 2 : b.v.by }, { o: b, x: 0, y: -b.v.w / 2 }, { balon: b, yuk: o });
    }
    duzenekEkle(d, i) {
      const o = { i, t: d.t, v: d, acik: 0, g: null, vuruldu: -9 }; this.duz.push(o);
      const yer = (P, ek) => { const g = new Govde(Object.assign({ parca: [P], sabit: true, sur: .6, mv: { tur: 'duzenek', o } }, ek)), a = (d.a || 0) * RAD, c = Math.cos(a), s = Math.sin(a); g.git(d.x + g.kx * c - g.ky * s, d.y + g.kx * s + g.ky * c, a); o.g = this.koy(g); };
      if (EK[d.t]) { if (EK[d.t].kur) EK[d.t].kur(this, o, d, yer, kutu, cokgen); return; }
      if (d.t === 'mantar') { d.w = d.w || 2.4; d.h = d.h || d.w * .7; const w = d.w, h = d.h, V = [[-w * .22, -h / 2], [w * .22, -h / 2]]; for (let k = 0; k <= 12; k++) { const q = Math.PI * k / 12; V.push([Math.cos(q) * w / 2, -h * .05 + Math.sin(q) * h * .55]); } yer(cokgen(V), { zip: .55 }); }
      else if (d.t === 'buzpist') { d.w = d.w || 6; d.h = d.h || .5; yer(kutu(d.w, d.h), { sur: .004 }); }
      else if (d.t === 'kapi') { d.w = d.w || .7; d.h = d.h || 4; yer(kutu(d.w, d.h), { sur: .4 }); }
      else if (d.t === 'dugme') { d.r = d.r || .8; if (d.a === undefined) d.a = 180; yer(kutu(d.r * .7, d.r * 2)); }
      else if (d.t === 'ruzgar') { d.w = d.w || 8; d.h = d.h || 4; d.a = d.a === undefined ? 90 : d.a; d.guc = d.guc || 14; }
      else if (d.t === 'portal') { d.r = d.r || 1.6; d.a = d.a || 0; d.a2 = d.a2 || 0; o.bekle = 0; }
      else if (d.t === 'ip') { let b = d.blok !== undefined ? this.blok[d.blok] : null; if (!b) b = this.blokEkle({ m: d.m || 'tas', b: d.b || 'kutu', x: d.x + (d.kay || 0), y: d.y - (d.boy || 3) - (d.h || d.w || 1.4) / 2, w: d.w || 1.4, h: d.h || d.w || 1.4 }, { duz: o }); const ip = this.ipEkle({ x: d.x, y: d.y }, { o: b, x: d.ox || 0, y: d.oy === undefined ? (b.v.h || b.v.w) / 2 : d.oy }, { d: o, yuk: b }); ip.kopar = d.kopar !== false; o.ip = [ip]; o.blok = b; }
      else if (d.t === 'salincak') { d.w = d.w || 4; d.boy = d.boy || 4; d.h = d.h || .45; const b = o.blok = this.blokEkle({ m: d.m || 'tahta', b: 'kalas', x: d.x, y: d.y - d.boy, w: d.w, h: d.h, saglam: true }, { duz: o }); o.ip = [-1, 1].map(k => { const ip = this.ipEkle({ x: d.x + k * d.w * .43, y: d.y }, { o: b, x: k * d.w * .43, y: d.h / 2 }, { d: o, yuk: b }); ip.kopar = !!d.kopar; return ip; }); }
      else if (d.t === 'tahterevalli') { d.w = d.w || 7; d.h = d.h || .45; const b = o.blok = this.blokEkle({ m: d.m || 'tahta', b: 'kalas', x: d.x, y: d.y, w: d.w, h: d.h, a: d.a || 0, saglam: true }, { duz: o }), f = ++this.grupNo, h = Math.max(.3, d.y - d.h / 2), w = Math.min(1.8, h * 1.3); b.g.grup = f; b.g.hava = .4; o.g = this.koy(new Govde({ parca: [cokgen([[-w / 2, 0], [w / 2, 0], [0, h]])], x: d.x, y: h / 3, sabit: true, sur: .6, grup: f, mv: { tur: 'duzenek', o } })); this.pim.push({ k: this.e.bagla({ tur: 'pim', A: null, B: b.g, ax: d.x, ay: d.y, bx: 0, by: 0 }), b, sabit: true }); }
    }
    /* ---------- yerleşme: kule bir kez kendi ağırlığıyla oturtulur, o duruş saklanır; bölüm her seferinde aynı oturmuş duruştan başlar ---------- */
    yerlesim(v) {
      if (v._yer) return v._yer; this.sessizce = true; this.oturuyor = true; const ilk = this.duruslar(); let hiz = 0; for (let i = 0; i < 420; i++) { this.tek(); if (i > 330) hiz = Math.max(hiz, this.enHizli()); }
      const son = this.duruslar(); let kay = 0, kim = -1; for (let i = 0; i < son.length; i++) { const d = Math.hypot(son[i][0] - ilk[i][0], son[i][1] - ilk[i][1]) + Math.abs(son[i][2] - ilk[i][2]) * .5; if (d > kay) { kay = d; kim = i; } }
      const n = this.blok.length; const y = { son, kayma: +kay.toFixed(3), kim: kim < 0 ? '' : kim < n ? 'blok ' + kim + (this.blok[kim].duz ? ' (' + this.blok[kim].duz.t + ')' : '') : 'arkadas ' + (kim - n), oynuyor: hiz > .4 };
      Object.defineProperty(v, '_yer', { value: y, enumerable: false, configurable: true, writable: true }); this.sessizce = this.oturuyor = false; this.kur(); return y;
    }
    duruslar() { return this.blok.map(b => b.g).concat(this.ark.map(a => a.g)).map(g => [g.x, g.y, g.a]); }
    yukle(y) { this.blok.map(b => b.g).concat(this.ark.map(a => a.g)).forEach((g, i) => { if (g.sabit) return; const p = y.son[i]; g.git(p[0], p[1], p[2]); g.vx = g.vy = g.w = 0; g.uyku = true; }); }
    yeniden() { this.kur(); this.yukle(this.veri._yer); }
    /* ---------- atış ---------- */
    static hiz(aci, guc) { const v = VMAX * kis(guc, .15, 1); return { vx: Math.cos(aci * RAD) * v, vy: Math.sin(aci * RAD) * v }; }
    at(aci, guc) {
      let n = 0; while (!this.dingin && n++ < 1500) this.adim(); this.e.zipK = 1; this.atisSay++; this.bos = this.dinT = 0; this.dingin = false; // çocuk çok çabuk atarsa kalan durulma önce tamamlanır: aynı atışlar hep aynı sonuç
      const h = Dunya.hiz(aci, guc), g = this.koy(new Govde({ parca: [{ r: R }], x: 0, y: 3, yog: 1.35, sur: .5, zip: .18, donSon: 2.6, uyumaz: true, mv: { tur: 'piril' } })); g.vx = h.vx; g.vy = h.vy;
      this.ucan = { g, degdi: 0, yavas: 0, bitti: false, tepe: false, ovx: h.vx, ovy: h.vy, px: 0, py: 3 }; this.ucusT = 0; this.durgun = 0; this.sakin = false; this.olay('birak', { tur: 'piril', vx: h.vx, vy: h.vy, aci, guc }); this.olay('ucus', { tur: 'piril', x: 0, y: 3, vx: h.vx, vy: h.vy });
    }
    /* tam: ipte sallananlar da sayılır (gerçekten durdu mu); yoksa yalnız oyunu bekletecek hareket. Akslı tekerleğin boş dönüşü hiç sayılmaz */
    enHizli(tam) { let e = 0; for (const b of this.blok) if (b.canli && b.v.m !== 'balon' && !b.g.sabit && !b.g.uyku) { const h = b.g.hiz(), k = this.asili(b) ? h * (!tam ? .05 : this.balonlu(b) ? .4 : 1) : h + (this.aksli(b) ? 0 : Math.abs(b.g.w) * .4); if (k > e) e = k; } for (const a of this.ark) if (!a.kurtuldu && !a.g.uyku) e = Math.max(e, a.g.hiz()); return e; }
    asili(b) { for (const i of this.ip) if (!i.koptu && i.yuk === b) return true; return !!(b.duz && b.duz.t === 'tahterevalli'); }
    balonlu(b) { for (const i of this.ip) if (!i.koptu && i.yuk === b && i.balon) return true; return false; }
    aksli(b) { for (const p of this.pim) if (!p.yok && p.b === b && !p.sabit) return true; return false; }
    /* Pırıl durduktan sonra parçalar doğal biçimde durulur: önce sekme ve sallanma, sonra yuvarlanma ve buzda kayma söner; aşağı düşüş hiç yavaşlamaz, kimse havada kalmaz */
    durult() {
      const s = (this.bos += DT) / this.zk, q = kis((s - DURUL.bas) / DURUL.sure, 0, 1) * (1 + Math.max(0, s - 4) * 1.5), i = kis(s / .5, 0, 1) * DURUL.ip; this.e.zipK = 1 - kis((s - DURUL.zip) / .6, 0, 1);
      for (const b of this.blok) { const g = b.g; if (!b.canli || g.sabit || g.uyku) continue; const as = this.asili(b), f = q * (b.v.b === 'top' || b.v.b === 'tekerlek' ? DURUL.daire : g.sur < .1 ? DURUL.k : 0), k = 1 / (1 + (as || b.v.m === 'balon' ? Math.max(f, i) : f) * DT); g.vx *= k; g.w *= this.aksli(b) ? (g.temas ? 1 : 1 / (1 + 5 * DT)) : k; if (g.vy > 0 || as && !this.balonlu(b)) g.vy *= k; }
    }
    hepsiniUyandir() { for (const b of this.e.G) b.uyan(); }
    cikar(g) { this.e.cikar(g); }
    /* ---------- çarpışma: hızlar çözülmeden önce okunur, sonuçlar adımdan sonra uygulanır ---------- */
    carpisma(A, B, vn, x, y) { if (this.oturuyor) return; const mu = 1 / (A.tm + B.tm); this.kuyruk.push({ a: A.mv, b: B.mv, A, B, vn, g: vn * Math.sqrt(mu / FM), x, y }); }
    isle(k) {
      const u = this.ucan, pir = k.a.tur === 'piril' || k.b.tur === 'piril';
      if (pir && u) { if (!u.degdi) { u.degdi = this.ucusT || DT; u.g.hava = .4; } }
      for (const [m, d] of [[k.a, k.b], [k.b, k.a]]) {
        const o = m.o;
        if (m.tur === 'blok' && o.canli) { const mz = MALZEME[o.v.m] || MALZEME.tahta; if (o.can < Infinity && k.g > mz.esik) { o.can -= (k.g - mz.esik) * (pir || o.v.m !== 'tahta' ? 1 : .35); /* tahta kendi düşüşünde zor kırılır: devrilme görünsün */ if (o.can <= 0) this.kirilacak(o, k, pir); } if (!o.canli) continue; if (o.v.m === 'jole' && k.vn > 4) this.olay('zipla', { x: k.x, y: k.y, blok: o.i, jole: true, piril: pir }); }
        else if (m.tur === 'arkadas' && !o.kurtuldu) { if (d.tur === 'piril' ? k.vn > 1 : d.tur === 'zemin' ? !o.yerde || k.vn > 3 : k.vn > 4.4) this.pat(o); }
        else if (m.tur === 'duzenek' && o.t === 'dugme') { if (!o.acik && (d.tur === 'piril' ? k.vn > 1 : k.g > 1.1)) this.bas(o); }
        else if (m.tur === 'duzenek' && EK[o.t]) { if (EK[o.t].carp) EK[o.t].carp(this, o, k, d, d === k.a ? k.A : k.B); }
        else if (m.tur === 'duzenek' && o.t === 'mantar') { const g = d === k.a ? k.A : k.B; if (g.sabit) continue; const an = (o.v.a || 0) * RAD, ux = -Math.sin(an), uy = Math.cos(an), rx = g.x - o.v.x, ry = g.y - o.v.y; if ((rx * ux + ry * uy) > Math.abs(rx * uy - ry * ux) * .35) { const q = o.v.guc || 15, i = g.vx * ux + g.vy * uy; g.vx += (q - i) * ux; g.vy += (q - i) * uy; o.vuruldu = this.t; this.olay('zipla', { x: k.x, y: k.y, duzenek: o.i, piril: g.mv.tur === 'piril' }); } }
      }
      const bl = k.a.tur === 'blok' ? k.a.o : k.b.tur === 'blok' ? k.b.o : null, sid = kis(k.g / 14, 0, 1);
      if (sid > .05 || pir) this.olay('carp', { x: k.x, y: k.y, siddet: pir ? Math.max(sid, kis(k.vn / 24, 0, 1)) : sid, malzeme: bl ? bl.v.m : 'zemin', tur: pir ? 'piril' : 'blok', blok: bl ? bl.i : -1, blok2: k.a.tur === 'blok' && k.b.tur === 'blok' ? k.b.o.i : -1 });
    }
    kirilacak(o, k, pir) {
      if (!o.canli) return; o.canli = false; const c = this.poz(o, {}); this.cikar(o.g); for (const i of this.ip) if (!i.koptu && (i.yuk === o || i.balon === o)) this.kopar(i, true); for (const p of this.pim) if (!p.yok && (p.b === o || p.o === o)) { p.yok = true; this.e.coz(p.k); }
      if (pir && this.ucan) { const u = this.ucan; u.g.vx += (u.ovx - u.g.vx) * .55; u.g.vy += (u.ovy - u.g.vy) * .55; }      // kırılan parça Pırıl'ı tam durdurmaz
      this.olay('kir', { x: c.x, y: c.y, malzeme: o.v.m, bicim: o.v.b, aci: c.a, w: o.v.w, h: o.v.h || o.v.w, blok: o.i });
    }
    pat(o) { if (o.kurtuldu) return; o.kurtuldu = true; this.kurtulan++; this.cikar(o.g); this.olay('pop', { i: o.i, tur: o.tur, x: o.g.x, y: o.g.y }); }
    bas(o) { o.acik = 1; o.vuruldu = this.t; this.olay('dugme', { x: o.v.x, y: o.v.y, duzenek: o.i }); for (const d of this.duz) if (d.t === 'kapi' && (d.v.id === o.v.id)) d.aciliyor = true; }
    kopar(i, sessiz) { i.koptu = true; this.e.coz(i.k); if (!sessiz) { const u = this.uclar(i); this.olay('kopar', { x: (u.ax + u.bx) / 2, y: (u.ay + u.by) / 2, ip: i.i }); } }
    poz(o, c) { const g = o.g, ox = o.ox || 0, oy = o.oy || 0; c.x = g.x + ox * g.c - oy * g.s; c.y = g.y + ox * g.s + oy * g.c; c.a = g.a; return c; }
    /* ---------- bir adım ---------- */
    tek() {
      const u = this.ucan;
      for (const b of this.blok) if (b.canli && b.v.m === 'balon' && !b.g.uyku && !b.g.sabit) b.g.fy += (b.g.m + (b.v.kaldir || 1.6)) * this.G; // kaldir: kaç birim tahta ağırlığı kaldırır
      for (const d of this.duz) {
        if (EK[d.t]) { if (EK[d.t].adim) EK[d.t].adim(this, d, u, DT); continue; }
        if (d.t === 'ruzgar') { const v = d.v, ax = Math.cos(v.a * RAD) * v.guc, ay = Math.sin(v.a * RAD) * v.guc, f = (g, k) => { const X = g.x - v.x, Y = g.y - v.y, c = ax / v.guc, s = ay / v.guc; if (Math.abs(X * c + Y * s) < v.w / 2 && Math.abs(-X * s + Y * c) < v.h / 2) { g.fx += ax * k * g.m; g.fy += ay * k * g.m; return true; } return false; };
          if (u) { const ic = f(u.g, 1); if (ic && !d.icinde) this.olay('ruzgar', { x: u.g.x, y: u.g.y, duzenek: d.i }); d.icinde = ic; }
          for (const b of this.blok) if (b.canli && !b.g.uyku && (b.v.m === 'bulut' || b.v.m === 'balon')) f(b.g, .7); }
        if (d.aciliyor) { const v = d.v, g = d.g; if (d.acik >= 1) { g.vx = g.vy = 0; g.oynar = false; } else { if (!d.acik) this.hepsiniUyandir(); d.acik = Math.min(1, d.acik + DT / (v.sure || .55)); const k = d.acik * d.acik * (3 - 2 * d.acik), x = v.x + (v.dx || 0) * k, y = v.y + (v.dy === undefined ? (v.dx ? 0 : -v.h) : v.dy) * k; g.oynar = true; g.vx = (x - g.x) / DT; g.vy = (y - g.y) / DT; g.git(x, y); } }
      }
      { const s = this.bx - 3.2, f = (g, k) => { if (g.x > s && g.x < s + 7 && g.vx > 0 && g.y0 < 2.5) g.fx -= g.vx * g.m * k; }; for (const b of this.blok) if (b.canli && !b.g.uyku && !b.g.sabit) f(b.g, 9); if (u && u.degdi) f(u.g, 5); } // piknik önünde çim yumuşaktır: parçalar Bilbo'ya varmadan durur
      if (u) { u.ovx = u.g.vx; u.ovy = u.g.vy; u.px = u.g.x; u.py = u.g.y; }
      this.e.adim(DT); this.t += DT;
      if (this.kuyruk.length) { const K = this.kuyruk; this.kuyruk = []; for (const k of K) this.isle(k); }
    }
    adim() {
      if (!this.ucan && !this.dingin) this.durult(); this.tek(); this.adimSay++; this.ucusT += DT; const u = this.ucan;
      if (u) {
        const x = u.g.x, y = u.g.y, vy = u.g.vy, h = u.g.hiz();
        if (!u.tepe && vy <= 0 && !u.degdi) { u.tepe = true; this.olay('tepe', { x, y }); }
        for (const s of this.yildiz) if (!s.alindi && Math.hypot(s.x - x, s.y - y) < R + .65) { s.alindi = true; this.yildizSay++; this.olay('yildiz', { i: s.i, x: s.x, y: s.y, n: this.yildizSay }); }
        for (const i of this.ip) if (!i.koptu && i.kopar) { const p = this.uclar(i), dx = p.bx - p.ax, dy = p.by - p.ay, l = dx * dx + dy * dy || 1, q = kis(((x - p.ax) * dx + (y - p.ay) * dy) / l, 0, 1); if (Math.hypot(p.ax + dx * q - x, p.ay + dy * q - y) < R * .85) this.kopar(i); }
        for (const d of this.duz) if (d.t === 'portal') { d.bekle -= DT; if (d.bekle > 0) continue; const v = d.v; if (this.gec(u, d, v.x, v.y, v.a, v.x2, v.y2, v.a2, x, y) || this.gec(u, d, v.x2, v.y2, v.a2, v.x, v.y, v.a, x, y)) break; }
        if (u.degdi) { if (h < .9) u.yavas += DT; else u.yavas = 0; }
        if (u.yavas > .3 || (u.degdi && this.ucusT - u.degdi > 4.2 * this.zk) || x > 62 || x < -14 || this.ucusT > 9 * this.zk) { u.bitti = true; u.x = x; u.y = y; this.ucan = null; this.cikar(u.g); this.olay('ucusBitti', { x, y }); }
      }
      for (const b of this.blok) if (b.canli && !b.g.sabit && (b.g.x > 75 || b.g.x < -20 || b.g.y > 45)) { b.canli = false; for (const i of this.ip) if (!i.koptu && (i.yuk === b || i.balon === b)) this.kopar(i, true); this.e.cikar(b.g); this.olay('gitti', { blok: b.i }); }
      if (!this.ucan) { // sakin: oyun sürebilir (Pırıl geri döner; bekledikçe ufak hareketler önemsizleşir, büyük çöküş hep izlenir) · dingin: her parça gerçekten durdu; arada fizik arkada işlemeyi sürdürür
        this.durgun = this.enHizli() < .35 + Math.max(0, this.bos - .6) * (this.atisSay >= (this.veri.ucus || 3) ? .5 : 1.1) ? this.durgun + DT : 0; if (!this.sakin && (this.durgun > .25 || this.bos > DURUL.son * this.zk)) { this.sakin = true; this.olay('sakin', {}); }
        this.dinT = this.enHizli(true) < .12 ? this.dinT + DT : 0; if (this.sakin && (this.dinT > .3 || this.bos > 10)) this.dingin = true;
      }
      return !this.sakin;
    }
    gec(u, d, x1, y1, a1, x2, y2, a2, x, y) { // halka düzleminden geçti mi → öbüründen çıkar (giriş yönü korunarak döner)
      const n = a1 * RAD, nx = Math.cos(n), ny = Math.sin(n), s0 = (u.px - x1) * nx + (u.py - y1) * ny, s1 = (x - x1) * nx + (y - y1) * ny; if (s0 * s1 > 0 || s0 === s1) return false; const t = -(x - x1) * ny + (y - y1) * nx; if (Math.abs(t) > d.v.r) return false;
      const f = (a2 - a1) * RAD, c = Math.cos(f), s = Math.sin(f), vx = u.g.vx, vy = u.g.vy, m = a2 * RAD, k = s1 > s0 ? .1 : -.1; const qx = x2 - Math.sin(m) * t * .6 + Math.cos(m) * k, qy = y2 + Math.cos(m) * t * .6 + Math.sin(m) * k; this.olay('portal', { x: x1, y: y1, x2: qx, y2: qy, duzenek: d.i });
      u.g.git(qx, qy); u.g.vx = vx * c - vy * s; u.g.vy = vx * s + vy * c; d.bekle = .35; u.isinlandi = (u.isinlandi || 0) + 1; return true;
    }
    /* sahnenin kısa özeti: iki oynayış aynı mı, denetlemek için */
    imza() { let s = 0; for (const b of this.blok) if (b.canli) s = (s * 31 + Math.round(b.g.x * 1e4) * 7 + Math.round(b.g.y * 1e4) * 13 + Math.round(b.g.a * 1e4)) % 2147483647; return s; }
  }
  Object.assign(Dunya, { DT, G, VMAX, R, MALZEME }); MV.Dunya = Dunya;
})();
