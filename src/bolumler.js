/* Bölüm kapısı: MV.bolumler, MV.bolum(no), MV.kayit, MV.dene, MV.cocuk, MV.bolumDenetle + 3 deneme bölümü (gerçek 1-3 gelince geri çekilir). Sahibi: motor. */
(function () {
  'use strict';
  const D = MV.Dunya, B = MV.bolumler = MV.bolumler || [], RAD = Math.PI / 180;
  const BIYOM = MV.BIYOM = ['cayir', 'kumsal', 'kar', 'seker', 'orman', 'gok', 'oyuncak', 'deniz', 'dino', 'uzay', 'lunapark', 'masal'];
  MV.ornekBolum = [
    { no: 1, dunya: 1, biyom: 'cayir', fikir: 'Tek hamlede kapı gibi devrilen kule.', ucus: 3, arkadas: [{ tur: 'kuzu', x: 17, y: 4.65 }], yildiz: [[6, 7.4], [11, 8], [17, 7.4]],
      blok: [{ m: 'tahta', b: 'sutun', x: 15.6, y: 1.6, w: .7, h: 3.2 }, { m: 'tahta', b: 'sutun', x: 18.4, y: 1.6, w: .7, h: 3.2 }, { m: 'tahta', b: 'kalas', x: 17, y: 3.45, w: 4.4, h: .5 }], duzenek: [], cozum: [{ aci: 30, guc: .72 }], soz: 'b1' },
    { no: 2, dunya: 1, biyom: 'cayir', fikir: 'İki katlı evin alt direğini çek, üst kat iner.', ucus: 3, arkadas: [{ tur: 'kuzu', x: 18, y: 4.65 }, { tur: 'kuzu', x: 18, y: 8.35 }], yildiz: [[8, 8.5], [13, 9.6], [23.5, 5]],
      blok: [{ m: 'tahta', b: 'sutun', x: 16.2, y: 1.6, w: .7, h: 3.2 }, { m: 'tahta', b: 'sutun', x: 19.8, y: 1.6, w: .7, h: 3.2 }, { m: 'tahta', b: 'kalas', x: 18, y: 3.45, w: 5.2, h: .5 }, { m: 'tahta', b: 'sutun', x: 16.2, y: 5.2, w: .7, h: 3 }, { m: 'tahta', b: 'sutun', x: 19.8, y: 5.2, w: .7, h: 3 }, { m: 'tahta', b: 'kalas', x: 18, y: 6.95, w: 5.2, h: .5 }, { m: 'tahta', b: 'ucgen', x: 15.9, y: 7.7, w: 1.0, h: 1 }, { m: 'tahta', b: 'ucgen', x: 20.1, y: 7.7, w: 1.0, h: 1 }], duzenek: [], cozum: [{ aci: 22, guc: .85 }], soz: 'b2' },
    { no: 3, dunya: 1, biyom: 'cayir', fikir: 'İpi koparınca asılı taş kuleyi ezer.', ucus: 3, arkadas: [{ tur: 'kuzu', x: 20.5, y: 4.65 }], yildiz: [[7, 9.5], [14, 12], [25, 6]],
      blok: [{ m: 'tahta', b: 'sutun', x: 19.2, y: 1.6, w: .7, h: 3.2 }, { m: 'tahta', b: 'sutun', x: 21.8, y: 1.6, w: .7, h: 3.2 }, { m: 'tahta', b: 'kalas', x: 20.5, y: 3.45, w: 4.2, h: .5 }, { m: 'tas', b: 'sutun', x: 15.2, y: 3, w: 1.1, h: 6, sabit: true }], duzenek: [{ t: 'ip', x: 20.5, y: 13.5, boy: 4, m: 'tas', b: 'top', w: 1.8 }], cozum: [{ aci: 47, guc: .92 }], soz: 'b3' }];
  MV.bolum = no => B.find(b => b.no === no) || MV.ornekBolum.find(b => b.no === no) || null;
  MV.sonBolum = () => Math.max(3, ...B.map(b => b.no));
  /* kayıt arayüzündür (src/arayuz.js); o yoksa oyun sürsün diye geçici kayıt */
  MV.kayit = MV.kayit || { gecici: true, v: { acik: 1, yildiz: {} }, yaz() { } };
  MV.acikMi = no => MV.q.has('hepsi') || no <= (MV.kayit.v.acik || 1);

  /* bir atış: biter bitmez döner */
  function vur(d, a) { d.at(a.aci, a.guc); let n = 0; while (d.adim() && n++ < 1500) if (d.kurtulan === d.ark.length && d.ucusT > .1 && !d.ucan) break; }
  const veriAl = no => typeof no === 'object' ? no : MV.bolum(no);
  /* MV.dene(no | bölüm verisi, [{aci,guc}…]) → {kurtulan, kac, yildiz, sure, atis, bitti, kayma, olay:[...]} */
  MV.dene = function (no, L) {
    const v = veriAl(no); if (!v) return null; const O = [], S = [], d = new D(v, (ad, o) => { if (ad !== 'carp' || o.siddet > .3) O.push([+top.toFixed(2), ad, o.i !== undefined ? o.i : o.blok !== undefined ? o.blok : '', o.x === undefined ? '' : +o.x.toFixed(1), o.y === undefined ? '' : +o.y.toFixed(1), o.siddet ? +o.siddet.toFixed(2) : o.malzeme || ''].filter(x => x !== '').join(' ')); }); let top = 0, n = 0, once;
    for (const a of L || v.cozum || []) { if (n >= (v.ucus || 3) || d.kurtulan === d.ark.length) break; n++; once = d.kurtulan; vur(d, a); top += d.ucusT; S.push(d.kurtulan - once); }
    return { kurtulan: d.kurtulan, kac: d.ark.length, yildiz: d.yildizSay, sure: +top.toFixed(2), atis: n, atisBasi: S, bitti: d.kurtulan === d.ark.length, kayma: v._yer.kayma, imza: d.imza(), olay: O };
  };
  /* bölümün kendi sağlığı: kule kendiliğinden oynuyor mu, çözüm tutuyor mu, blok sayısı, iç içe geçme */
  MV.bolumDenetle = function (no) {
    const v = veriAl(no), U = []; if (!v) return ['bölüm yok']; const d = new D(v), y = v._yer; if (y.kayma > .35) U.push('kule kendiliğinden kayıyor: ' + y.kayma + ' (' + y.kim + ')'); if (y.oynuyor) U.push('kule 3 saniyede durulmuyor (en çok oynayan: ' + y.kim + ')');
    if ((v.yildiz || []).length !== 3) U.push('3 yıldız olmalı'); if (d.blok.length > 28) U.push('blok çok: ' + d.blok.length + ' (en çok 28)'); const g = d.blok; for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const a = g[i].g, b = g[j].g; if (a.sabit && b.sabit || a.grup && a.grup === b.grup) continue; const c = MV.Kati.degme(a, b); if (c > .1) U.push('iç içe: blok ' + i + ' ve ' + j + ' (' + c.toFixed(2) + ')'); }
    if (v.cozum && v.cozum.length) { const r = MV.dene(v); if (!r.bitti) U.push('yazılı çözüm bitirmiyor: ' + r.kurtulan + '/' + r.kac); } else U.push('cozum yok'); return U;
  };
  /* hedefe giden iki açı (düz ve yüksek); ulaşmıyorsa null */
  MV.nisan = function (x, y, guc, yuksek, cekim) { const V = D.VMAX * guc, h = y - 3, k = D.G * (cekim || 1) * x * x / (2 * V * V), f = x * x - 4 * k * (k + h); if (f < 0) return null; return Math.atan((x + (yuksek ? 1 : -1) * Math.sqrt(f)) / (2 * k)) / RAD; };
  /* MV.cocuk(no, n) → sanal 5 yaş çocuğu. Kabaca arkadaşlara, kuleye ya da (varsa, dörtte bir) basılmamış parlak düğmeye nişan alır, eli titrer; aynı atışı denedikçe düzelir; işe yarayan atışı sonraki turda yineler. */
  MV.cocuk = function (no, n = 20, enCok = 12) {
    const v = veriAl(no); if (!v) return null; const T = [];
    for (let c = 0; c < n; c++) {
      const r = MV.rasgele(1000 + c * 77 + v.no * 13), N = () => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / .707; }, iyi = []; let el = 1, tur = 0, tamam = 0; const huy = .62 + r() * .3;
      while (tur < enCok && !tamam) {
        tur++; const d = new D(v); let k = 0;
        for (; k < (v.ucus || 3) && d.kurtulan < d.ark.length; k++) {
          let a, g, once = d.kurtulan; if (iyi[k] && r() < .85) { a = iyi[k].aci + N() * 2.5 * el; g = iyi[k].guc + N() * .035 * el; }
          else { const K = d.ark.filter(o => !o.kurtuldu), S = d.blok.filter(b => b.canli && !b.g.sabit), dg = d.duz.filter(q => q.t === 'dugme' && !q.acik), h = dg.length && r() < .25 ? { g: dg[Math.floor(r() * dg.length)].g } : S.length && r() < .4 ? S[Math.floor(r() * S.length)] : K[Math.floor(r() * K.length)], p = d.poz(h, {}); g = Math.min(1, Math.max(.4, huy + N() * .1)); a = MV.nisan(p.x, p.y, g, r() < .25, v.cekim); if (a === null) { g = Math.min(1, g + .25); a = MV.nisan(p.x, p.y, g, r() < .25, v.cekim); if (a === null) a = 42; } a += N() * 7 * el; g = Math.min(1, Math.max(.25, g + N() * .07 * el)); }
          a = Math.min(82, Math.max(-25, a)); g = Math.min(1, g); vur(d, { aci: a, guc: g }); if (d.kurtulan > once) iyi[k] = { aci: a, guc: g }; else if (iyi[k] && r() < .35) iyi[k] = null; el = Math.max(.35, el * .93);
        }
        if (d.kurtulan === d.ark.length) tamam = tur;
      }
      T.push(tamam || 99);
    }
    T.sort((a, b) => a - b); const p = f => Math.round(100 * T.filter(f).length / n); return { medyan: T[Math.floor((n - 1) / 2)], bir: p(t => t === 1), uc: p(t => t <= 3), hic: p(t => t === 99) };
  };
})();
