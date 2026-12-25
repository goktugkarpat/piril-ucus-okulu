/* Bütün sesler: sapan, malzemeler, çöküş, düzenekler, karakterler, müzik, dünya esintisi, anlatıcı. Sahibi: ses ajanı.
   Dosyalar base64 paket (file:// altında da çalışır): sesler/efekt.js, efekt2.js (31–60. bölümlerin sesleri: yalnız gerektiğinde yüklenir, o bölümünkiler çözülür), muzik_<ad>.js (sesler/uretim/*.py üretir), anlatici.js (gen_voice.py).
   Kendisi yükler: açılış perdesi kalkınca, MV.nefes ile küçük parçalarla, gerekliler önce. Yalnız bulunulan dünyanın müziği bellekte durur; anlatıcı sözü söyleneceği an çözülür.
   ?sessiz : hiç ses bağlamı açılmaz, ses dosyası yüklenmez.   ?sessiz&seskayit : (yalnız deneme) hoparlöre BAĞLANMADAN çalışır; MV.ses.kaydet() ile çıkan ses ölçülür.
   Dışarıya: MV.ses.ac() · MV.ses.cal(ad,{kaz,hiz,x,y,gecik,ara}) · MV.ses.soyle(anahtar,{onem,omur,gecik,ara,hemen}) · MV.ses.sus()
   Anlatıcı: üst üste binmez, iki söz arası en az ARA sn, son sözlerden biri hemen yinelenmez; tanıtım sözleri bir kez. */
(function () {
  'use strict';
  var KAYIT = MV.q.has('seskayit'), KAPALI = MV.sessiz && !KAYIT, AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var kis = MV.kis, c = null, N = {}, T = {}, bas = {}, canli = [], sonCal = {}, sonSec = {}, gizli = false, az = null, sonAyar = '', PAY = .15, ARA = 6, SOZ_EN = 12, uyandi = 0, takili = 0;
  function rs(a, b) { return a + (b - a) * Math.random(); } function sec(L) { return L[Math.random() * L.length | 0]; } function simdi() { return performance.now() / 1000; }

  /* ---------- oyunun hâli (olaylardan) ---------- */
  var mod = 'menu', biyom = null, O = { no: 0, veri: null, ilkBolum: false, kalan: [], tekrar: 0, pop: 0, ucuyor: false, vurdu: false, iska: 0, hareket: 0, sesT: 0, bekSoz: 0, bitti: false };
  function kip() { var m = MV.durum && MV.durum.mod; return m === 'durdu' || mod === 'durdu' ? 'durdu' : mod; }

  /* ---------- dosyalar ---------- */
  function betik(ad) { return new Promise(function (r) { var s = document.createElement('script'); s.src = 'sesler/' + ad + '.js'; s.onload = function () { r(true); }; s.onerror = function () { r(false); }; document.head.appendChild(s); }); }
  function nefes(ms) { return MV.nefes ? MV.nefes(ms) : new Promise(function (r) { setTimeout(r, 0); }); }
  async function bayt(b) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b).buffer; if (MV.b64) return (await MV.b64(b)).buffer; var i = atob(b), u = new Uint8Array(i.length); for (var k = 0; k < u.length; k++) u[k] = i.charCodeAt(k); return u.buffer; }
  async function coz(b64, hz) { try { var o = az[hz] || (az[hz] = new OAC(1, 1, hz)), y = await bayt(b64); return await new Promise(function (r) { var p = o.decodeAudioData(y, r, function () { r(null); }); if (p && p.catch) p.catch(function () { r(null); }); }); } catch (e) { return null; } }
  function baslangic(b) { var x = b.getChannelData(0), n = Math.min(x.length, b.sampleRate * .12 | 0); for (var i = 0; i < n; i++) if (x[i] > .004 || x[i] < -.004) return Math.max(0, i / b.sampleRate - .001); return 0; } // mp3 başındaki boşluğu atla
  var ONCE = /^(dugme|ac$|kapat|baslat|tut|lastik|firlat|gevse|tahta|zemin|hava|piril_[fcg])/, basladi = false, dunyaNo = 0;
  async function yukle() {
    if (!OAC || basladi) return; basladi = true; az = {};
    var muz = muzikGetir('menu'); if (await betik('efekt')) {
      var E = window.SES_EFEKT, L = Object.keys(E).filter(function (a) { return a.slice(0, 6) !== 'ortam_'; }); L.sort(function (a, b) { return ONCE.test(b) - ONCE.test(a); });
      for (var i = 0; i < L.length; i += 4) { await nefes(0); await Promise.all(L.slice(i, i + 4).map(async function (k) { var b = await coz(E[k], 44100); E[k] = null; if (b) { T[k] = b; bas[k] = baslangic(b); } })); }
    }
    await nefes(0); await betik('anlatici'); await muz; MV.ses.hazir = true; if (biyom) { ekGetir(O.veri, biyom).catch(ekHata); await dunyaGetir(biyom); }
  }
  /* 31–60: yeni düzenek, arkadaş ve varış sesleri. Paket ilk gerektiğinde okunur; yalnız bölümde geçen sesler çözülü durur (kal: eskileri silme, önden hazırlık) */
  var EKD = { araba: 1, yayli: 1, kabarcik: 1, balina: 1, gayzer: 1, kaydirak: 1, gezegen: 1, dolap: 1, cekic: 1, buyut: 1, degnek: 1 }, ekSoz = null, ekVar = {}, ekNo = 0, varisBek = null;
  function ekHata(e) { MV.hata(e, 'yeni sesler'); }
  function yeniMi(ad) { return !!MV.BIYOM && MV.BIYOM.indexOf(ad) >= 6; }
  async function ekGetir(d, by, kal) {
    if (!az || !d) return; var no = kal ? ekNo : ++ekNo, on = (d.duzenek || []).filter(function (q) { return EKD[q.t]; }).map(function (q) { return 'dz_' + q.t + '_'; });
    if (yeniMi(by)) on.unshift('varis_' + by); else if (!on.length && !ekSoz) return; turler(d).forEach(function (a) { on.push('sev_' + a, 'mah_' + a); });
    if (!await (ekSoz || (ekSoz = betik('efekt2'))) || !window.SES_EFEKT2) { ekSoz = null; return; } if (no !== ekNo) return;
    var L = [], tut = {}; on.forEach(function (o) { Object.keys(SES_EFEKT2).forEach(function (k) { if (k.indexOf(o) === 0 && !tut[k]) { tut[k] = 1; if (!T[k]) L.push(k); } }); });
    if (!kal) Object.keys(ekVar).forEach(function (k) { if (!tut[k]) { delete T[k]; delete ekVar[k]; } });
    for (var i = 0; i < L.length; i += 4) {
      await nefes(0); if (no !== ekNo) return; await Promise.all(L.slice(i, i + 4).map(async function (k) { var b = await coz(SES_EFEKT2[k], 44100); if (b) { T[k] = b; bas[k] = baslangic(b); ekVar[k] = 1; } }));
      if (varisBek && T['varis_' + varisBek.ad]) { var v = varisBek; varisBek = null; if (v.ad === biyom && mod === 'oyun' && simdi() - v.t < 2.5) cal('varis_' + v.ad, { kaz: .85, sabit: true }); }
    }
  }
  /* müzik metni bellekte kalmaz: dünya yeniden açılınca dosya yeniden okunur (zaten önbellekte) */
  async function muzikGetir(ad) {
    if (T['m_' + ad + '_a']) return true; await nefes(0); if (!(window.SES_MUZIK && SES_MUZIK[ad]) && !await betik('muzik_' + ad)) return false; var M = SES_MUZIK[ad]; if (!M) return false; delete SES_MUZIK[ad];
    var a = await coz(M.a, 32000); M.a = null; await nefes(0); var b = await coz(M.b, 32000); if (!a || !b) return false; mz.sure[ad] = M.s; mz.vur[ad] = M.v; T['m_' + ad + '_b'] = b; T['m_' + ad + '_a'] = a; return true;
  }
  async function dunyaGetir(ad) {
    if (!basladi || !window.SES_EFEKT) return; var no = ++dunyaNo; await muzikGetir(ad); var o = 'ortam_' + ad; if (yeniMi(ad)) await (ekSoz || (ekSoz = betik('efekt2'))); var ob = SES_EFEKT[o] || window.SES_EFEKT2 && SES_EFEKT2[o]; if (!T[o] && ob) { await nefes(0); T[o] = await coz(ob, 32000); }
    if (no !== dunyaNo) return; Object.keys(T).forEach(function (k) { if (/^(m|ortam)_/.test(k) && k.indexOf('m_menu') && k.indexOf('m_' + biyom) && k !== 'ortam_' + biyom) delete T[k]; }); // eski dünyanın sesleri bellekten (çalan ses kendi bitince)
  }
  var sozSira = [];
  function sozVar(ad) { return !!(window.SES_ANLATICI && SES_ANLATICI[ad]); }
  function sozHazirla(ad) {
    var a = 's_' + ad; if (T[a] || !az || !sozVar(ad) || sozSira.indexOf(ad) >= 0) return; sozSira.push(ad);
    coz(SES_ANLATICI[ad].b, 24000).then(function (b) { if (b) T[a] = b; else sozSira.splice(sozSira.indexOf(ad), 1); while (sozSira.length > SOZ_EN) delete T['s_' + sozSira.shift()]; });
  }

  /* ---------- ses yolu: efekt → sıkıştırıcı ┐   müzik + esinti (süzgeç, kısma) ┼→ tepe sınırlayıcı → çıkış   söz (netlik) ┘ ---------- */
  function K(g, h) { var n = c.createGain(); n.gain.value = g; if (h) n.connect(h); return n; }
  function KS(esik, oran, on, bir, diz) { var k = c.createDynamicsCompressor(); k.threshold.value = esik; k.ratio.value = oran; k.attack.value = on; k.release.value = bir; k.knee.value = diz; return k; }
  function suz(tur, f, q, g) { var b = c.createBiquadFilter(); b.type = tur; b.frequency.value = f; if (q) b.Q.value = q; if (g) b.gain.value = g; return b; }
  function yak(p, v, sn) { p.setTargetAtTime(v, c.currentTime, sn); }
  function oturum() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } }
  function kurBaglam() {
    oturum(); c = new AC({ latencyHint: 'interactive' }); N = {}; canli = []; hava = null; ort = null; sonCal = {};
    N.cikis = K(1); if (KAYIT) kayitKur(); else N.cikis.connect(c.destination);
    var lim = KS(-4, 20, .002, .1, 0); lim.connect(K(.86, N.cikis)); N.son = K(.8, lim);
    var sk = KS(-15, 3.2, .006, .14, 9); sk.connect(K(.72, N.son)); N.efKis = K(1, sk); N.efekt = K(1, N.efKis);
    N.mSuz = suz('lowpass', 18000, .5); N.mSuz.connect(N.son); N.mVur = K(1, N.mSuz); N.mKis = K(1, N.mVur); N.muzik = K(1, N.mKis); N.ortam = K(1, N.mKis);
    var s1 = suz('highpass', 130, .7), s2 = suz('peaking', 2700, .8, 3), s3 = KS(-22, 2.2, .005, .15, 10); s1.connect(s2); s2.connect(s3); s3.connect(K(.95, N.son)); N.soz = K(1, s1);
    sonAyar = ''; ayarla(); c.onstatechange = function () { if (c && c.state === 'running') uyandi = simdi(); };
  }
  function duz(v) { return v > .005 ? Math.pow(v, 1.4) : 0; }
  function ayarla() { var a = MV.ayar || {}, m = a.muzik === undefined ? .7 : a.muzik, e = a.efekt === undefined ? 1 : a.efekt, z = a.ses === undefined ? 1 : a.ses, s = m + '|' + e + '|' + z; if (!c || s === sonAyar) return; var ilk = !sonAyar; sonAyar = s; [['muzik', .74 * duz(m / .7)], ['ortam', .8 * duz(e)], ['efekt', duz(e)], ['soz', duz(z)]].forEach(function (q) { if (ilk) N[q[0]].gain.value = q[1]; else yak(N[q[0]].gain, q[1], .04); }); }

  /* ---------- tek seferlik sesler ---------- */
  function cesit(ad) { if (T[ad]) return ad; var n = 0; while (T[ad + (n + 1)]) n++; if (!n) return null; var i = 1 + (Math.random() * n | 0); if (n > 1 && i === sonSec[ad]) i = i % n + 1; sonSec[ad] = i; return ad + i; }
  function yon(x, y) { if (x === undefined || !MV.ekran || !MV.en) return 0; var e = MV.ekran(x, y || 0), v = e && e.x / MV.en * 2 - 1; return isFinite(v) ? kis(v, -1, 1) * .5 : 0; }
  function cal(ad, o) { // o: {kaz, hiz, x, y (dünya), gecik, ara, sabit}
    if (!c || c.state !== 'running' || gizli) return null; o = o || {}; var t = c.currentTime; if (o.ara && t - (sonCal[ad] === undefined ? -9 : sonCal[ad]) < o.ara) return null; var a = cesit(ad); if (!a) return null; sonCal[ad] = t;
    if (canli.length > 28) { var e = canli.shift(); try { e.k.gain.setTargetAtTime(0, t, .012); e.s.stop(t + .06); } catch (x) { } }
    var s = c.createBufferSource(), k = c.createGain(), son = k; s.buffer = T[a]; s.playbackRate.value = (o.hiz || 1) * (o.sabit ? 1 : rs(.955, 1.045)); k.gain.value = o.kaz === undefined ? 1 : o.kaz; s.connect(k);
    if (o.x !== undefined && c.createStereoPanner) { var q = c.createStereoPanner(); q.pan.value = yon(o.x, o.y); k.connect(q); son = q; }
    son.connect(N.efekt); s.start(t + (o.gecik || 0), bas[a] || 0); var z = { s: s, k: k, ad: ad }; canli.push(z); s.onended = function () { var i = canli.indexOf(z); if (i >= 0) canli.splice(i, 1); son.disconnect(); };
    if (MV.ses.olaylar) MV.ses.olaylar.push([+(simdi() + (o.gecik || 0)).toFixed(2), a, +k.gain.value.toFixed(2)]); return z;
  }
  function kutlamaSus() { if (!c) return; var t = c.currentTime; canli.forEach(function (z) { if (/^(kurtuldu|senlik|konfeti|alkis|sev_|piril_sevin|feza_sevin|bilbo_)/.test(z.ad)) try { z.k.gain.setTargetAtTime(0, t, .06); z.s.stop(t + .4); } catch (e) { } }); yerAc(1, 0); } // kutlama sürerken geçilirse
  function yerAc(v, sn, geri) { if (!c) return; var t = c.currentTime, g = N.mVur.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .03); g.setTargetAtTime(1, t + sn, geri || .15); } // büyük sese müzikte yer açar

  /* ---------- sapan ---------- */
  var ger = { tut: false, g: 0, t: 0, guc: false }, uc = null;
  MV.on('cek', function (v) {
    O.hareket = simdi(); var g = v.guc || 0, t = simdi();
    if (!ger.tut) { ger.tut = true; ger.g = g; ger.guc = false; ger.t = t; cal('tut', { kaz: .6, x: 0 }); if (Math.random() < .5) cal('piril_ger', { kaz: .45, x: 0, gecik: .18, ara: 5 }); }
    var d = g - ger.g; if (Math.abs(d) > (d > 0 ? .06 : .09) && t - ger.t > .065) { cal('lastik', { kaz: (d > 0 ? .42 : .24) + .4 * g, hiz: .82 + .75 * g, x: -1 }); ger.g = g; ger.t = t; } // gerildikçe incelir
    if (g > .86 && !ger.guc) { ger.guc = true; cal('feza_guc', { kaz: .5, x: -2, ara: 4 }); }
    if (O.ilkBolum && !O.ogret && g > .45) { O.ogret = true; soyle('cek2', { onem: 3, omur: 2.5, gecik: .25, ara: .2, hemen: true }); }
  });
  MV.on('vazgecti', function () { if (ger.tut) cal('gevse', { kaz: .5, x: 0 }); ger.tut = false; });
  MV.on('birak', function (v) {
    var g = v.guc === undefined ? kis(Math.hypot(v.vx || 0, v.vy || 0) / 26, .2, 1) : v.guc; ger.tut = false; O.ogret = true; O.hareket = simdi(); cal('firlat', { kaz: .62 + .4 * g, hiz: .88 + .24 * g, x: 0 }); cal('piril_firla', { kaz: .4 + .25 * g, x: 3, gecik: .13, hiz: 1.02 }); yerAc(.6, .25);
    O.ucuyor = true; O.vurdu = false; uc = { x: null, v: Math.hypot(v.vx || 0, v.vy || 0), t: simdi() }; sozSil(/^(cek|bekle|ark_|dus|ip_|b\d|son1|tan_)/); soz.dizi = null; if (O.no > 1) soyle('ucus1', { onem: 0, omur: .8, gecik: .1, olasi: .12 });
  });
  MV.on('ucusBitti', function (v) {
    O.ucuyor = false; O.hareket = simdi(); cal('piril_kikir', { kaz: .42, x: v.x, y: v.y, gecik: .25, ara: 2 }); if (O.vurdu || O.bitti || !O.veri) return; O.iska++;
    var b = O.veri.blok || [], x0 = 1e9, x1 = -1e9; b.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); }); var ad = O.iska % 3 === 0 ? 'iska3' : v.x < x0 ? 'iska2' : v.x > x1 ? 'iska1' : 'iska3'; if (O.no === 1 && ad === 'iska2') ad = 'cek3';
    soyle(ad, { onem: 1, omur: 2.5, gecik: .5, ara: 1.5, olasi: O.iska < 3 ? 1 : .5 });
  });
  /* uçarken kulağa gelen rüzgâr: gürlük ve parlaklık hızla */
  var hava = null;
  function havaYuru(dt) {
    if (!hava) { if (!T.hava) return; hava = { s: c.createBufferSource(), f: suz('bandpass', 700, .7), k: K(0, N.efekt), v: 0 }; hava.s.buffer = T.hava; hava.s.loop = true; hava.s.loopStart = .06; hava.s.loopEnd = T.hava.duration - .06; hava.s.connect(hava.f); hava.f.connect(hava.k); hava.s.start(); }
    var h = 0, y = MV.ucucuYer; if (O.ucuyor && uc) { if (y && isFinite(y.x)) { if (uc.x !== null && dt > .001) { var q = Math.hypot(y.x - uc.x, y.y - uc.y) / dt; if (q < 90) uc.v += (q - uc.v) * .25; } uc.x = y.x; uc.y = y.y; } else if (O.vurdu) uc.v *= .94; h = uc.v; }
    var v = h < 3 ? 0 : Math.pow(kis(h / 34, 0, 1), 1.4) * .42; if (Math.abs(v - hava.v) > .006 || (!v && hava.v)) { hava.v = v; yak(hava.k.gain, v, .06); yak(hava.f.frequency, 420 + h * 42, .06); }
  }

  /* ---------- çarpma, kırılma, çöküş ---------- */
  var MAL = { tahta: 1, buz: 1, tas: 1, jole: 1, bulut: 1, balon: 1 }, carT = [], blokT = {}, cokT = -99, blokM = {};
  MV.on('carp', function (v) {
    var s = v.siddet || 0, pir = v.tur === 'piril', m = MAL[v.malzeme] ? v.malzeme : 'zemin', t = simdi(); if (pir && m !== 'zemin') O.vurdu = true; if (!c || c.state !== 'running' || (!pir && s < .1)) return;
    if (v.blok >= 0 && s > .2 && !O.bitti || v.blok >= 0 && s > .35) cokuyor(v.blok, m, t, v.x);
    while (carT.length && t - carT[0] > .11) carT.shift(); if (!pir && (carT.length > 5 || carT.length > 2 && s < .3)) return; var kal = 1 / (1 + .3 * carT.length); carT.push(t); // aynı anda çok çarpmada her biri biraz kısılır
    var agir = s > .38 && T[m + '_a1'], ad = m + (agir ? '_a' : '_h'); cal(ad, { kaz: (agir ? .45 + .75 * s : .35 + 1.3 * s) * kal * (pir ? 1.15 : 1), hiz: 1.12 - .2 * s, x: v.x, y: v.y, ara: .04 }); // ağır vuruş daha pes
    if (m === 'balon' && !agir) cal('balon_h', { kaz: .3 + .5 * s, x: v.x, ara: .08 });
    if (pir && s > .55) { cal('zemin_a', { kaz: .35 * s, x: v.x, ara: .15 }); yerAc(.6, .1); }
    if (pir && s > .3) cal('piril_carp', { kaz: .42, x: v.x, gecik: .05, ara: 1.1 });
  });
  function cokuyor(i, m, t, x) { // 1 sn içinde beşten çok ayrı blok çarpıştıysa: kule çöküyor
    blokT[i] = t; blokM[i] = m; if (t - cokT < 3.2) return; var n = 0, say = {}, en = m; for (var k in blokT) if (t - blokT[k] < 1) { n++; var q = blokM[k]; say[q] = (say[q] || 0) + 1; if (say[q] > (say[en] || 0)) en = q; }
    var top = O.veri && O.veri.blok ? O.veri.blok.length : 8, buyuk = O.no && O.no % 5 === 0; if (!O.zorla && n < Math.max(4, Math.min(8, top * .4))) return; O.zorla = false; cokT = t; if (en === 'balon' || en === 'zemin') en = 'bulut';
    var hafif = en === 'bulut'; cal('cokus', { kaz: (hafif ? .4 : .8) * (buyuk ? 1.2 : 1), hiz: buyuk ? .88 : 1, x: x }); cal('dok_' + en, { kaz: .75, x: x, gecik: .06 }); if (buyuk) cal('dok_' + en, { kaz: .6, x: x, gecik: .75, hiz: .92 }); yerAc(.35, 1.1, .4); cal('feza_sevin', { kaz: .38, x: -2, gecik: .5, ara: 5 });
    if (n >= 6 || buyuk) { cal('bilbo_hav', { kaz: .4, x: 30, gecik: 1.1, ara: 6 }); soyle(sirayla('cokus', 2), { onem: buyuk ? 2 : 1, omur: 2.5, gecik: 1.2, olasi: buyuk ? 1 : .35, ara: 3 }); }
  }
  MV.on('kir', function (v) { var m = MAL[v.malzeme] ? v.malzeme : 'tahta', b = (v.w || 1) * (v.h || 1); cal(m + '_k', { kaz: .72 + .1 * Math.min(b, 3), hiz: kis(1.16 - .06 * b, .86, 1.14), x: v.x, y: v.y, ara: .07 }); if (v.blok !== undefined) cokuyor(v.blok, m, simdi(), v.x); yerAc(.6, .12); });

  /* ---------- düzenekler ---------- */
  function ilkKez(k) { if (gor[k]) return false; gor[k] = 1; return true; }
  MV.on('zipla', function (v) { cal(v.jole ? 'jole_a' : 'mantar', { kaz: v.jole ? .8 : .95, x: v.x, y: v.y, ara: .12 }); cal('piril_kikir', { kaz: .35, x: v.x, gecik: .15, ara: 2.5 }); });
  MV.on('ruzgar', function (v) { cal('ruzgar', { kaz: .7, x: v.x, ara: .8 }); }); MV.on('portal', function (v) { cal('portal', { kaz: .8, sabit: true, x: v.x, ara: .2 }); });
  MV.on('dugme', function (v) { cal('dugme_bas', { kaz: .9, x: v.x, sabit: true }); var d = O.veri && O.veri.duzenek || []; if (d.some(function (q) { return q.t === 'kapi'; })) { cal('kapi', { kaz: .8, gecik: .22, x: v.x }); if (ilkKez('dugme')) soyle('dugme1', { onem: 2, omur: 3, gecik: .9, ara: 1 }); } });
  MV.on('kopar', function (v) { cal('ipkop', { kaz: .85, x: v.x }); });

  /* yeni düzenekler (31–60): olay 'duzenek' {t, ne, x, y, guc?, kat?} → dz_<t>_<ne>. kaz gürlük, yer müzikte açılan yer, ara en sık, kik Pırıl kıkırdar */
  var DZ = {
    araba_calis: { kaz: .8, yer: .5, kik: .5 }, araba_dur: { kaz: .6, sus: 'dz_araba_calis' }, yayli_yakala: { kaz: .75 }, yayli_firlat: { kaz: .95, yer: .3, kik: .2, sus: 'dz_yayli_yakala' },
    kabarcik_gir: { kaz: .85, yer: .4, kik: .4 }, kabarcik_patla: { kaz: .85, sus: 'dz_kabarcik_gir' }, balina_yut: { kaz: .9, yer: .5 }, balina_puskur: { kaz: .9, yer: .5, kik: .35 }, gayzer_fokur: { kaz: .8 }, gayzer_fiskir: { kaz: .85, yer: .8, kik: .5 },
    kaydirak_kay: { kaz: .85, yer: .5, kik: .6, ara: .6 }, gezegen_cek: { kaz: .75, yer: .4, ara: 1 }, dolap_don: { kaz: .5, gecik: .45, ara: 2 }, cekic_vur: { kaz: .9, yer: .5, ara: .15 }, cekic_can: { kaz: .9, yer: .8, sabit: true, sus: 'dz_cekic_vur' },
    buyut_buyu: { kaz: .85, yer: .6, kik: .7, sabit: true, ara: .3 }, buyut_kucul: { kaz: .8, yer: .5, kik: .6, sabit: true, ara: .3 }, degnek_sihir: { kaz: .85, yer: .8, kik: .8, sabit: true }
  };
  function kes(ad, sn) { if (!c) return; var t = c.currentTime; canli.forEach(function (z) { if (z.ad === ad) try { z.k.gain.setTargetAtTime(0, t, sn); z.s.stop(t + sn * 6); } catch (e) { } }); }
  MV.on('duzenek', function (v) {
    var ne = v.t + '_' + v.ne; if (ne === 'buyut_buyu' && v.kat < 1) ne = 'buyut_kucul'; var q = DZ[ne]; if (!q) return; if (v.t !== 'dolap' && v.t !== 'gezegen') O.vurdu = true; // düzeneği kullanan uçuş 'ıskaladı' sayılmaz
    if (q.sus) kes(q.sus, .05); var g = v.t === 'cekic' && v.guc !== undefined ? kis(v.guc, .2, 1) : 1; cal('dz_' + ne, { kaz: q.kaz * (.55 + .45 * g), hiz: .78 + .22 * g, sabit: q.sabit, x: v.x, y: v.y, gecik: q.gecik, ara: q.ara || .12 });
    if (q.yer) yerAc(.55, q.yer); if (q.kik) cal('piril_kikir', { kaz: .35, x: v.x, gecik: q.kik, ara: 2.5 });
    if (ne === 'cekic_can') { cal('feza_sevin', { kaz: .4, x: -2, gecik: .7, ara: 2 }); if ((O.veri && O.veri.duzenek || []).some(function (k) { return k.t === 'kapi'; })) cal('kapi', { kaz: .8, gecik: .3, x: v.x }); }
  });

  /* ---------- yıldız, baloncuk, arkadaş ---------- */
  MV.on('yildiz', function (v) { cal('yil_' + 'abc'[kis((v.n || 1) - 1, 0, 2)], { kaz: .85, sabit: true, x: v.x }); if (ilkKez('yildiz')) soyle('yildiz1', { onem: 1, omur: 2.5, gecik: .7, ara: 1.5 }); }); MV.on('yildizVardi', function () { cal('pirilti', { kaz: .7, ara: .1 }); });
  MV.on('pop', function (v) {
    O.pop++; var i = O.kalan.indexOf(v.tur); if (i >= 0) O.kalan.splice(i, 1); cal('pop', { kaz: 1, x: v.x, y: v.y }); cal('suzul', { kaz: .5, x: v.x, gecik: .4, sabit: true, ara: .5 }); cal('feza_sevin', { kaz: .42, x: -2, gecik: .3, ara: 2 }); yerAc(.6, .3);
    if (!O.kalan.length) return; if (ilkKez('kur_' + v.tur)) soyle('kur_' + v.tur, { onem: 2, omur: 4, gecik: 1.1, ara: 1 }); else soyle(O.kalan.length === 1 ? sirayla('kalan', 2) : sirayla('pop', 2), { onem: 1, omur: 2.5, gecik: 1.1, olasi: .5, ara: 3 });
  });
  MV.on('indi', function (v) { cal('indi', { kaz: .65, x: v.x }); cal('sev_' + v.tur, { kaz: .62, x: v.x, gecik: .16 }); });

  /* ---------- tur akışı ---------- */
  MV.on('siradaki', function (v) { var k = v.kalan; O.hareket = simdi(); if (O.bitti || !O.veri || k >= (O.veri.ucus || 3)) return; cal(k === 1 ? 'sonhak' : 'siradaki', { kaz: .6, sabit: true, x: 0 }); if (k === 1) soyle(O.kalan.length > 1 && O.pop ? 'kalan2' : 'son1', { onem: 1, omur: 2.5, gecik: .7, ara: 4, olasi: O.tekrar ? .3 : .6 }); });
  var TEK = ['tekrar1', 'tekrar2', 'tekrar3', 'tekrar5'], DUS = ['dus1', 'dus2', 'dus4', 'dus7'];
  MV.on('tekrar', function () {
    O.tekrar++; O.ucuyor = false; O.hareket = simdi(); cal('kurul', { kaz: .9, sabit: true }); yerAc(.4, 1.3, .4); blokT = {}; var yakindi = O.pop > 0; O.pop = 0; O.kalan = turler(O.veri); if (O.tekrar === 3 || O.tekrar === 5) { cal('bilbo_hav', { kaz: .35, gecik: 1.2, x: 30 }); } // 3 ve 5'te yardım sözü gelir
    var q = bolumSozu(O.veri, O.no), ad = O.tekrar === 2 && q && sozVar(q) ? q : O.tekrar % 3 === 1 ? DUS[(O.no + O.tekrar) % 4] : TEK[(O.no + O.tekrar) % 4]; if (O.tekrar === 1) ad = yakindi && O.kalan.length > 1 ? 'tekrar4' : TEK[O.no % 4];
    soz.dizi = null; if (O.tekrar !== 3 && O.tekrar !== 5) soyle(ad, { onem: 2, omur: 4, gecik: 1.2, ara: .6 });
  });
  MV.on('yardim', function (v) { var y = v.seviye >= 2 ? 2 : 1; if (O.yarT === O.tekrar) return; O.yarT = O.tekrar; cal('parla', { kaz: .75, sabit: true }); if (O.yar !== y || O.tekrar % 3 === 0) soyle('yardim' + y, { onem: 3, omur: 6, gecik: .9, ara: .6 }); O.yar = y; }); // her uçuşta gelir; turda bir kez duyulur
  MV.on('cokus', function (v) { if (simdi() - cokT > 3.2) { O.zorla = true; cokuyor(-1, (O.veri && O.veri.blok && O.veri.blok[0] || {}).m || 'tahta', simdi(), v.x); } });
  var BIT = ['bitti1', 'ovgu2', 'bitti2', 'ovgu5', 'bitti3', 'ovgu1', 'ovgu4', 'ovgu3'], bitN = 0, AKT = { kumsal: -2, seker: 3, oyuncak: 2, deniz: 1, dino: -3, uzay: -1, lunapark: -1, masal: 1 };
  MV.on('kurtuldu', function (v) {
    O.bitti = true; O.ucuyor = false; var h = Math.pow(2, (AKT[biyom] || 0) / 12), son = O.no % 5 === 0; cal('kurtuldu', { kaz: .9, sabit: true, gecik: .5, hiz: h }); yerAc(.1, 3.3, .6); cal('alkis', { kaz: .55, gecik: 2.2 }); [.7, 1.2, 1.9].forEach(function (g) { cal('konfeti', { kaz: rs(.3, .5), gecik: g }); });
    cal('feza_sevin', { kaz: .5, gecik: 1.1 }); cal('piril_sevin', { kaz: .55, gecik: 1.7 }); cal('bilbo_sevin', { kaz: .5, gecik: 2.4 }); sozSil(/./); soz.dizi = null;
    var a = O.veri && O.veri.arkadas || [], ad = v.atis === 1 && a.length > 1 ? 'ilk1' : v.yildiz === 3 && bitN % 2 === 0 ? 'ucyildiz' : a[0] && ilkKez('kur_' + a[0].tur) && a.length === 1 ? 'kur_' + a[0].tur : BIT[bitN % BIT.length]; bitN++; soyle(ad, { onem: 2, omur: 5, gecik: son ? 4.2 : 2.3, ara: .5 }); // dünya sonunda yerini dünya kutlamasının sözü alır
  });
  MV.on('dunyaBitti', function (v) {
    var b = MV.BIYOM && MV.BIYOM[v.dunya - 1] || biyom || 'cayir', g = Math.max(0, (sonCal.kurtuldu || -9) + 3.4 - (c ? c.currentTime : 0)); O.bitti = true; cal('senlik', { kaz: .9, sabit: true, gecik: g }); yerAc(.1, g + 6, .8); for (var i = 0; i < 6; i++) cal('konfeti', { kaz: rs(.25, .5), gecik: g + .3 + i * .7 + rs(0, .3) }); cal('alkis', { kaz: .6, gecik: g + 4.6 });
    ['piril_sevin', 'feza_sevin', 'bilbo_sevin'].concat(turler(O.veri).slice(0, v.dunya >= 12 ? 4 : 2).map(function (a) { return 'sev_' + a; })).forEach(function (a, i) { cal(a, { kaz: .5, gecik: g + 1.2 + i * .75 }); });
    if (v.dunya >= 12) soyleDizi(['final1', 'final2', 'final3'], { onem: 3, omur: 14, gecik: g + 1.1, ara: .5 }); else soyle('bitti_' + b, { onem: 3, omur: 14, gecik: g + 1.1, ara: .5 });
    var s = O.no && MV.bolum && MV.bolum(O.no + 1); if (s && s.no === O.no + 1) ekGetir(s, s.biyom, true).catch(ekHata); // sıradaki dünyanın sesleri önden
  });

  /* ---------- bölüm başı, menü, düğmeler ---------- */
  /* bölüm verisinde kayıtlı söz yazmıyorsa: bölümün fikrine uyan düşündürücü söz (aynı söz en çok iki bölümde) */
  var FIKIR = { 1: 'dus1', 2: 'dus3', 3: 'dus7', 4: 'dus4', 5: 'buyuk2', 20: 'buyuk2', 21: 'ip_kapi', 22: 'ip_ruzgar', 23: 'dus2', 24: 'dus5', 25: 'dus6', 26: 'ip_portal', 27: 'ip_balon', 28: 'ip_ip', 29: 'dus5', 30: 'dus6' }; for (var fi = 31; fi <= 60; fi++) FIKIR[fi] = 'b' + fi;
  function bolumSozu(d, no) { var s = d && d.soz; return s && sozVar(s) ? s : FIKIR[no] && sozVar(FIKIR[no]) ? FIKIR[no] : null; }
  var gor = {}, sonNo = 0; try { if (!MV.sessiz) gor = JSON.parse(localStorage.getItem('pirilSoz')) || {}; } catch (e) { gor = {}; }
  function gorYaz() { try { if (!MV.sessiz) localStorage.setItem('pirilSoz', JSON.stringify(gor)); } catch (e) { } }
  function turler(v) { return (v && v.arkadas || []).map(function (a) { return a.tur; }); }
  function yeniTanitim(v) { // 31–60'ın yeni düzeneği ilk kez görülüyor: bölüm sözünden önce gelir (bölüm sözü 2. yeniden kuruluşta yine söylenir)
    var L = (v.duzenek || []).filter(function (d) { return EKD[d.t]; }).map(function (d) { return d.t; }); if (v.cekim && v.cekim < 1) L.unshift('cekim'); for (var i = 0; i < L.length; i++) if (sozVar('ip_' + L[i]) && !gor['ip_' + L[i]]) return 'ip_' + L[i]; return null;
  }
  function tanitim(v) { // bölümde ilk kez görülen düzenek ya da malzeme
    var D = v.duzenek || [], dug = D.some(function (d) { return d.t === 'dugme'; }), L = D.map(function (d) { return d.t === 'kapi' && !dug ? '' : d.t; }).concat((v.blok || []).map(function (b) { return b.b === 'tekerlek' ? 'tekerlek' : b.m; })); for (var i = 0; i < L.length; i++) if (sozVar('ip_' + L[i]) && !gor['ip_' + L[i]]) return 'ip_' + L[i]; return null;
  }
  MV.on('bolum', function (v) {
    var d = v.veri || {}, yeniDunya = v.biyom !== biyom, yeni = v.no !== sonNo, geldi = mod !== 'oyun' && mod !== 'durdu'; mod = 'oyun'; biyom = v.biyom || d.biyom || biyom; sonNo = v.no; blokT = {}; cokT = -99; uc = null; ger.tut = false;
    O = { no: v.no, veri: d, ilkBolum: v.no === 1 && !gor.ogrendi, kalan: turler(d), tekrar: 0, pop: 0, ucuyor: false, vurdu: false, iska: 0, hareket: simdi() + 6, sesT: simdi() + rs(6, 10), bekSoz: 0, bitti: false, ogret: false };
    ekGetir(d, biyom).catch(ekHata); if (yeniDunya) { dunyaGetir(biyom).catch(function (e) { MV.hata(e, 'dünya sesi'); }); } if (!yeni && !geldi) return; sozSus();
    varisBek = null; if (yeniDunya && !cal('varis_' + biyom, { kaz: .85, sabit: true, gecik: .15 }) && yeniMi(biyom)) varisBek = { ad: biyom, t: simdi() }; if (v.no % 5 === 0) cal('buyuk', { kaz: .8, sabit: true, gecik: yeniDunya ? 1.6 : .4 });
    var L = [], s = bolumSozu(d, v.no) || (v.no % 5 === 0 ? sirayla('buyuk', 2) : tanitim(d)), a = O.kalan[0], yt = yeniTanitim(d);
    if (O.ilkBolum) L = ['tan_piril', 'hikaye2', 'cek1']; else {
      if (yeniDunya && biyom !== 'cayir' || yeniDunya && v.no > 1) L.push('dunya_' + biyom); if (v.no === 2 && ilkKez('feza')) L.push('tan_feza'); if (v.no === 3 && ilkKez('bilbo')) L.push('tan_bilbo');
      if (yt) { gor[yt] = 1; L.push(yt); }
      if (a && L.length < 2 && ilkKez('ark_' + a)) L.push('ark_' + a); if (s && L.length < 2) { if (/^ip_/.test(s)) gor[s] = 1; L.push(s); }
    } if (v.no > 1) gor.ogrendi = 1; gorYaz(); if (L.length) soyleDizi(L, { onem: 2, omur: 8, gecik: yeniDunya ? 1.7 : 1, ara: .4 });
  });
  var SON_SOZ = /^(bitti_|final)/; function sonSoz() { return !!(soz.bek && SON_SOZ.test(soz.bek.ad) || soz.calan && SON_SOZ.test(soz.ad) || soz.dizi && SON_SOZ.test(soz.dizi.L[0])); }
  function menude(ad) { mod = ad; kutlamaSus(); O.ucuyor = false; O.bitti = true; if (!sonSoz()) sozSus(); else if (soz.bek) soz.bek.bas = Math.min(soz.bek.bas, simdi() + .6); } // dünya ve oyun sonu sözü haritada da sürer
  MV.on('menu', function () { menude('menu'); biyomBirak(); }); MV.on('harita', function () { menude('harita'); if (!sonSoz() && simdi() - (gor_h || -99) > 60) { gor_h = simdi(); soyle('harita1', { onem: 2, omur: 3, gecik: .6, ara: .3 }); } }); var gor_h = 0;
  function biyomBirak() { biyom = null; sonNo = 0; } // menüden dönünce dünyanın müziği yeniden başlar
  MV.on('durdur', function () { if (mod === 'oyun') mod = 'durdu'; sozSus(); }); MV.on('devam', function () { if (mod === 'durdu') mod = 'oyun'; O.hareket = simdi(); });
  MV.on('basla', function () { cal('baslat', { kaz: .8, sabit: true, ara: .5 }); sozSus(); }); MV.on('sonraki', function () { kutlamaSus(); cal('baslat', { kaz: .65, sabit: true, ara: .5 }); sozSus(); }); MV.on('yeniden', function () { kutlamaSus(); cal('kurul', { kaz: .7, sabit: true, ara: 1 }); sozSus(); }); MV.on('ayar', function () { ayarla(); });
  MV.on('arayuz', function (v) {
    var a = v.ad; if (a === 'dugme') cal('dugme', { kaz: .8 }); else if (a === 'ac' || a === 'kapat' || a === 'kilit') cal(a, { kaz: .75 }); else if (a === 'say') cal('say', { kaz: .8, hiz: [1, 1.122, 1.26][kis(Math.round((v.k || 0) * 2), 0, 2)], sabit: true });
    else if (a === 'surgu') { if (v.tur === 'efekt') cal('tahta_a', { kaz: .9 }); else if (v.tur === 'ses') { sozSus(); soyle(sirayla('ovgu', 5), { onem: 3, omur: 2, ara: .1, hemen: true }); } }
  });
  /* Pırıl sapana koşarken minik ayak sesleri */
  var adimT = 0;
  function adimlar() { var a = MV.oyun && MV.oyun.asama; if (a !== 'donus' && a !== 'kurul') return; var t = simdi(); if (t - adimT > .115) { adimT = t; cal('tip', { kaz: .5, x: MV.oyun.pk && MV.oyun.pk.x, ara: .1 }); } }
  /* sessiz anlarda: arkadaşlar baloncuktan seslenir, Pırıl mırıldanır; uzun beklemede nazik bir söz */
  function sohbet() {
    if (mod !== 'oyun' || O.bitti || O.ucuyor || ger.tut || kip() === 'durdu') return; var t = simdi();
    if (t > O.sesT && !soz.calan) { O.sesT = t + rs(8, 15); var r = Math.random(), a = sec(O.kalan.length ? O.kalan : ['']); if (r < .55 && a) { var L = O.veri.arkadas.filter(function (q) { return q.tur === a; })[0]; cal('mah_' + a, { kaz: .5, x: L && L.x, y: L && L.y }); } else if (r < .85) cal('piril_mir', { kaz: .4, x: 0 }); else cal('bilbo_mir', { kaz: .4, x: 30 }); }
    if (t - O.hareket > (O.ilkBolum && !O.ogret ? 9 : 20) * (1 + O.bekSoz) && O.bekSoz < 3 && !soz.calan && !soz.bek) { O.hareket = t; O.bekSoz++; soyle(O.ilkBolum && !O.ogret ? 'cek1' : sirayla('bekle', 2), { onem: 2, omur: 3, ara: 3 }); }
  }

  /* ---------- müzik: iki katman aynı anda döner; ezgi nişanda dinlenir, uçuşta açılır ---------- */
  var mz = { sure: {}, vur: {}, calan: null }, ort = null, EZGI = [1, .8, .25, 1, .55, .9, .2];
  function muzikBasla(ad) {
    var t = c.currentTime, e = mz.calan, y = { ad: ad, t0: t + (e ? .5 : .08), L: {} }; if (e) kapa(e, .4);
    ['a', 'b'].forEach(function (q) { var s = c.createBufferSource(), k = K(0, N.muzik); s.buffer = T['m_' + ad + '_' + q]; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + mz.sure[ad]; s.connect(k); s.start(y.t0, PAY); s.onended = function () { k.disconnect(); }; y.L[q] = { s: s, k: k, v: 0 }; }); mz.calan = y;
  }
  function kapa(e, sn) { var t = c.currentTime; for (var a in e.L) { var q = e.L[a]; q.k.gain.cancelScheduledValues(t); q.k.gain.setTargetAtTime(0, t, sn); q.s.stop(t + sn * 6); } }
  function pay(a, v, sn) { var q = mz.calan && mz.calan.L[a]; if (q && Math.abs(q.v - v) > .01) { q.v = v; yak(q.k.gain, v, sn); } }
  function muzikYuru() {
    var ad = (mod === 'oyun' || mod === 'durdu') && biyom ? biyom : 'menu', m = mz.calan, dur = kip() === 'durdu';
    if (!m || m.ad !== ad) { if (T['m_' + ad + '_a']) { muzikBasla(ad); m = mz.calan; } else if (m && m.ad === 'menu') { pay('a', .5, 1); pay('b', 0, .5); } else if (m) { kapa(m, .5); m = mz.calan = null; } }
    if (m && m.ad === ad) { var tur = Math.max(0, Math.floor((c.currentTime - m.t0) / (mz.sure[ad] / 2))); pay('a', 1, .4); pay('b', ad === 'menu' ? (mod === 'harita' ? .6 : 1) : O.ucuyor ? 1 : EZGI[tur % EZGI.length] * .85, O.ucuyor ? .15 : .6); }
    var o = ad === 'menu' ? null : 'ortam_' + ad; if (ort && ort.ad !== o) { var t = c.currentTime; ort.k.gain.setTargetAtTime(0, t, .5); ort.s.stop(t + 3); ort = null; }
    if (o && !ort && T[o]) { ort = { ad: o, s: c.createBufferSource(), k: K(0, N.ortam) }; ort.s.buffer = T[o]; ort.s.loop = true; ort.s.loopStart = .06; ort.s.loopEnd = T[o].duration - .06; ort.s.connect(ort.k); ort.s.start(); yak(ort.k.gain, .75, 1.2); }
    var sz = dur ? 650 : 18000; if (sz !== mz.sz) { mz.sz = sz; yak(N.mSuz.frequency, sz, .12); }
    var ks = soz.calan ? .36 : dur ? .6 : 1; if (ks !== mz.kisma) { mz.kisma = ks; yak(N.mKis.gain, ks, ks < 1 ? .07 : .35); } var ek = soz.calan ? .6 : 1; if (ek !== mz.ek) { mz.ek = ek; yak(N.efKis.gain, ek, .08); }
  }

  /* ---------- anlatıcı ---------- */
  var soz = { calan: null, ad: '', onem: 0, izin: 0, son: -99, bek: null, dizi: null, gecmis: [], sayac: {}, menu: false };
  function sirayla(on, n) { var i = soz.sayac[on]; i = soz.sayac[on] = i === undefined ? 0 : (i + 1) % n; return on + (i + 1); }
  function sozSil(re) { if (soz.bek && re.test(soz.bek.ad)) soz.bek = null; }
  /* onem: 3 mutlaka, 0 sohbet · omur: bu süre içinde sıra gelmezse söylenmez (geciken söz yersiz kalır) · ara: son sözden sonra bu kadar sn yeter (yoksa ARA) · hemen: çalan daha önemsiz sözü keser */
  function soyle(ad, o) {
    if (KAPALI || !AC) return false; o = o || {}; var t = simdi(), onem = o.onem || 0; if (o.olasi !== undefined && Math.random() > o.olasi) return false; if (window.SES_ANLATICI && !sozVar(ad)) return false; var b = t + (o.gecik || 0);
    if (onem < 2 && b < (o.ara === undefined ? soz.izin : soz.son + o.ara)) return false; if (onem < 2 && (soz.calan || soz.gecmis.indexOf(ad) >= 0)) return false; if (soz.bek && soz.bek.onem > onem && soz.bek.bit > t) return false;
    if (soz.calan && soz.ad === ad) return false; if (o.hemen && soz.calan && soz.onem <= onem) sozSus(); if (onem >= 2 && !o.zincir) soz.dizi = null; sozHazirla(ad); soz.bek = { ad: ad, onem: onem, bas: b, bit: b + (o.omur || 2), ara: o.ara }; return true;
  }
  function soyleDizi(L, o) { L = L.filter(function (a) { return !window.SES_ANLATICI || sozVar(a); }); if (!L.length || !soyle(L[0], o)) return; soz.dizi = L.length > 1 ? { L: L.slice(1), onem: o.onem } : null; }
  function sozYuru() {
    var q = soz.bek, t = simdi(); if (soz.calan) return; if (!q) { var d = soz.dizi; if (d && t > soz.son + .3) { var a = d.L.shift(); if (!d.L.length) soz.dizi = null; soyle(a, { onem: d.onem, omur: 5, gecik: .15, ara: .4, zincir: true }); } return; }
    if (t > q.bit) { soz.bek = null; return; } if (t < q.bas || t < (q.ara === undefined ? soz.izin : soz.son + q.ara) || t < uyandi + .35) return; if (!T['s_' + q.ad]) return sozHazirla(q.ad); soz.bek = null; sozCal(q.ad); soz.onem = q.onem;
  }
  function sozCal(ad) {
    var b = T['s_' + ad]; if (!b || !c || c.state !== 'running' || soz.calan) return; var s = c.createBufferSource(), k = K(1, N.soz), z = { s: s, k: k }; s.buffer = b; s.connect(k); s.start(c.currentTime + .05); soz.calan = z; soz.ad = ad; soz.gecmis.push(ad); if (soz.gecmis.length > 8) soz.gecmis.shift(); if (MV.ses.gunluk) MV.ses.gunluk.push([+simdi().toFixed(2), ad, +b.duration.toFixed(2)]);
    s.onended = function () { k.disconnect(); if (soz.calan === z) { soz.calan = null; soz.son = simdi(); soz.izin = soz.son + ARA; } };
  }
  function sozSus() { soz.bek = null; soz.dizi = null; var z = soz.calan; if (!z || !c) return; soz.calan = null; soz.son = simdi(); soz.izin = soz.son + ARA; try { z.k.gain.setTargetAtTime(0, c.currentTime, .04); z.s.stop(c.currentTime + .25); } catch (e) { } }

  /* ---------- açma, kesinti, arka plan ---------- */
  function ac() {
    if (KAPALI || !AC) return; if (!c) kurBaglam(); if (gizli) return; oturum();
    if (c.state !== 'running') {
      var b = c; c.resume().catch(function () { }); try { var s = c.createBufferSource(); s.buffer = c.createBuffer(1, 64, 22050); s.connect(N.cikis); s.start(0); } catch (e) { }
      setTimeout(function () { if (c === b && !gizli && c.state !== 'running') { if (++takili >= 2) { takili = 0; yenidenKur(); } } else takili = 0; }, 900); // iPad'de telefon/Siri sonrası takılı kalırsa: sonraki dokunuşta yeni bağlam
    }
    if (!soz.menu && mod === 'menu') { soz.menu = true; if (gor.geldi) soyle('menu2', { onem: 1, omur: 9, gecik: .9, ara: 0 }); else { gor.geldi = 1; gorYaz(); soyleDizi(['menu1', 'hikaye1'], { onem: 2, omur: 9, gecik: .9, ara: 0 }); } }
  }
  function yenidenKur() { try { c.onstatechange = null; c.close(); } catch (e) { } c = null; mz.calan = null; mz.sz = mz.kisma = mz.ek = undefined; soz.calan = null; ort = null; hava = null; carT.length = 0; }
  function gizle(g) { if (g === gizli) return; gizli = g; if (!c) return; if (g) { sozSus(); try { c.suspend(); } catch (e) { } } else setTimeout(function () { if (!gizli) ac(); }, 60); }
  if (!KAPALI) {
    document.addEventListener('visibilitychange', function () { gizle(document.hidden); }); addEventListener('pagehide', function () { gizle(true); }); addEventListener('pageshow', function () { gizle(document.hidden); });
    ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (a) { addEventListener(a, function () { if (!c || c.state !== 'running') { if (gizli && !document.hidden) gizli = false; ac(); } }, { capture: true, passive: true }); });
  }

  /* ---------- deneme: hoparlöre gitmeden çıkan sesi topla ---------- */
  var kay = null;
  function kayitKur() { var p = c.createScriptProcessor(4096, 2, 2), bos = c.createMediaStreamDestination(); N.cikis.connect(p); p.connect(bos); N._p = p; p.onaudioprocess = function (e) { if (!kay) return; for (var i = 0; i < 2; i++) kay[i].push(new Float32Array(e.inputBuffer.getChannelData(i))); }; }
  function kaydet(basla) { if (!KAYIT) return null; if (basla) { kay = [[], []]; return c && c.sampleRate; } var k = kay; kay = null; if (!k || !k[0].length) return null; var n = k[0].length * 4096, o = new Int16Array(n * 2); for (var j = 0; j < 2; j++) k[j].forEach(function (b, i) { for (var q = 0; q < 4096; q++) o[(i * 4096 + q) * 2 + j] = kis(b[q], -1, 1) * 32767; }); var u = new Uint8Array(o.buffer), s = ''; for (var i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }

  MV.ses = { hazir: false, ac: ac, cal: cal, soyle: soyle, sus: sozSus, kaydet: kaydet, gunluk: KAYIT ? [] : null, olaylar: KAYIT ? [] : null, get durumu() { return { baglam: c && c.state, hz: c && c.sampleRate, ses: canli.length, tampon: Object.keys(T).length, bayt: Object.keys(T).reduce(function (s, k) { return s + (T[k] ? T[k].length * T[k].numberOfChannels * 4 : 0); }, 0), muzik: mz.calan && mz.calan.ad, ortam: ort && ort.ad, soz: soz.ad, mod: mod, gizli: gizli }; } };
  var sonT = 0;
  MV.ekle({
    ad: 'ses', sira: 90,
    kur: function () {
      if (KAPALI || !AC) return; function git() { yukle().catch(function (e) { MV.hata(e, 'ses'); }); }
      MV.on('acildi', function () { setTimeout(git, 400); }); MV.on('hazir', function () { setTimeout(git, 4000); }); // perde kalkınca; olay gelmezse yedek
    },
    guncelle: function () { if (!c || c.state !== 'running' || gizli) return; var t = simdi(), dt = Math.min(.1, t - sonT); sonT = t; ayarla(); havaYuru(dt); sozYuru(); sohbet(); adimlar(); muzikYuru(); }
  });
})();
