/* Arayüz: menü, on iki dünyanın haritası, oyun içi göstergeler, bölüm sonu, ayarlar, ipucu eli ve kayıt. Resimler resim/*.webp (uretim/arayuz/pisir.py pişirir); başlık harfleri ve rakamlar burada çizilir (yazı tipi yok).
   İster: basla harita durdur devam menu yeniden sonraki ayar arayuz. Dinler: bolum cek birak siradaki tekrar yildiz pop kurtuldu. Sahibi: arayuz.
   Deneme: ?acik=N (kayıt N. bölüme kadar açık, yıldızlı) · ?harita (açılışta harita). ?sessiz iken hiçbir şey kaydedilmez. */
(function () {
  'use strict';
  var INK = '#2b1540', BY = ['cayir', 'kumsal', 'kar', 'seker', 'orman', 'gok', 'oyuncak', 'deniz', 'dino', 'uzay', 'lunapark', 'masal'], ARK = ['kuzu', 'kaplumbaga', 'penguen', 'ayicik', 'baykus', 'tavsan', 'robot', 'ahtapot', 'dino', 'uzayli', 'fil', 'tekboynuz'], DN = BY.length, TOP = DN * 5, kok, el = {}, W = 0, H = 0, b = 1, mod = '', hazir = false;
  var kis = MV.kis, dr = MV.durum, res = function (a) { return 'resim/' + a + '.webp'; }, no5 = function (n) { return Math.floor((n - 1) / 5); };

  /* ---------- kayıt ---------- */
  var ANAHTAR = 'pirilKurtarma1', AY = ['muzik', 'efekt', 'ses'];
  var kayit = MV.kayit = {
    v: { acik: 1, yildiz: {}, ogrendi: false, gordu: 0, yer: 1 },
    yaz: function () { if (MV.sessiz) return; var v = kayit.v; v.ayar = {}; AY.forEach(function (a) { v.ayar[a] = MV.ayar[a]; }); try { localStorage.setItem(ANAHTAR, JSON.stringify(v)); } catch (e) { } }
  };
  (function () {
    var v = kayit.v, o = null, n = +MV.q.get('acik'); if (!MV.sessiz) { var ham = null; try { ham = localStorage.getItem(ANAHTAR); o = JSON.parse(ham); } catch (e) { try { if (ham) localStorage.setItem(ANAHTAR + 'Bozuk', ham); } catch (x) { } } } // okunamayan kayıt silinmez, kenara konur
    if (o && typeof o === 'object') { v.acik = kis(Math.floor(+o.acik) || 1, 1, TOP); v.ogrendi = !!o.ogrendi; v.yer = kis(Math.floor(+o.yer) || 1, 1, TOP); if (o.yildiz && typeof o.yildiz === 'object') for (var i = 1; i <= TOP; i++) if (o.yildiz[i] !== undefined && o.yildiz[i] !== null) { v.yildiz[i] = kis(Math.floor(+o.yildiz[i]) || 0, 0, 3); v.acik = Math.max(v.acik, Math.min(TOP, i + 1)); } /* 30 bölümlük eski kayıtta 30 bitmişse 31 kendiliğinden açılır */ v.gordu = kis(Math.floor(+o.gordu) || 0, 0, no5(v.acik)); if (o.ayar) AY.forEach(function (a) { if (typeof o.ayar[a] === 'number') MV.ayar[a] = kis(o.ayar[a], 0, 1); }); }
    if (n) { v.acik = kis(n, 1, TOP); for (i = 1; i < v.acik; i++) v.yildiz[i] = [3, 2, 3, 1, 3, 2][i % 6]; v.gordu = no5(v.acik); v.yer = v.acik; v.ogrendi = n > 1; }
  })();
  var acikMi = function (n) { return MV.q.has('hepsi') || n <= kayit.v.acik; }, dunyaAcik = function (d) { return acikMi(d * 5 + 1); };
  var simdiki = function () { for (var i = 1; i <= TOP; i++) if (kayit.v.yildiz[i] === undefined) return Math.min(i, kayit.v.acik); return kayit.v.yer; };
  var arkadasi = function (n) { var v = n <= (MV.sonBolum ? MV.sonBolum() : 0) && MV.bolum && MV.bolum(n), a = v && v.no === n && v.arkadas && v.arkadas[0]; return a ? a.tur : ARK[no5(n)]; };

  var yeniDunya = function () { var d = no5(simdiki()); return d > kayit.v.gordu && dunyaAcik(d) ? d : 0; }; // perdesi daha açılmamış yeni dünya

  /* ---------- harfler ve rakamlar: kalın çizgi iskeletleri · taban y=100 ---------- */
  var HARF = {
    F: [58, 'M12 100V14H50M12 56H42'], e: [60, 'M11 66H51C51 44 44 31 31 31C17 31 9 46 9 66C9 88 18 100 33 100C42 100 48 97 53 91'], z: [58, 'M10 35H48L10 97H50'], a: [64, 'M53 32V100M53 66C53 46 45 31 31 31C17 31 9 46 9 66C9 86 17 100 31 100C45 100 53 86 53 66'], '-': [44, 'M10 64H34'],
    P: [64, 'M12 100V14H32C60 14 60 58 32 58H14'], 'ı': [24, 'M12 34V100'], r: [46, 'M11 100V33M11 62C13 42 24 31 41 34'], l: [34, 'M12 10V84C12 95 17 100 27 100'], "'": [20, 'M12 9L9 27'], n: [64, 'M11 100V32M11 62C13 42 22 31 35 31C48 31 54 41 54 57V100'],
    U: [76, 'M12 14V64C12 88 22 100 38 100C54 100 64 88 64 64V14'], 'ç': [60, 'M52 42C47 34 41 31 33 31C17 31 9 46 9 66C9 88 18 100 33 100C42 100 48 97 53 91', 'M33 100V112C47 113 46 131 26 129'],
    u: [64, 'M10 32V72C10 92 18 100 30 100C44 100 53 88 53 70M53 32V100'], 'ş': [60, 'M51 42C46 34 40 31 32 31C19 31 11 37 11 47C11 66 51 61 51 82C51 94 43 100 31 100C21 100 13 97 8 90', 'M31 100V112C45 113 44 131 24 129'], O: [92, ''], k: [58, 'M11 10V100M49 32L14 69M26 58L51 100'], ' ': [34, '']
  };
  var RAKAM = {
    0: [62, 'M31 12C14 12 9 34 9 56C9 78 14 100 31 100C48 100 53 78 53 56C53 34 48 12 31 12Z'], 1: [40, 'M9 31L27 14V100'], 2: [64, 'M10 33C12 20 21 12 33 12C46 12 54 21 54 34C54 53 30 70 10 100H56'], 3: [62, 'M9 22C15 15 22 12 31 12C44 12 51 20 51 32C51 45 42 53 28 53C44 53 54 62 54 76C54 91 44 100 30 100C20 100 12 96 7 88'],
    4: [66, 'M43 100V14L8 74H58'], 5: [62, 'M50 14H17L13 52C19 46 25 44 32 44C46 44 54 55 54 71C54 89 44 100 30 100C20 100 12 96 8 89'], 6: [62, 'M49 21C44 15 38 12 32 12C16 12 9 32 9 62C9 87 17 100 32 100C46 100 54 90 54 75C54 60 46 50 33 50C20 50 11 58 9 70'], 7: [62, 'M9 14H54L26 100'],
    8: [64, 'M32 53C20 53 13 44 13 33C13 21 20 12 32 12C44 12 51 21 51 33C51 44 44 53 32 53C17 53 9 63 9 76C9 90 18 100 32 100C46 100 55 90 55 76C55 63 47 53 32 53Z'], 9: [62, 'M13 91C18 97 24 100 30 100C46 100 53 80 53 50C53 25 45 12 30 12C16 12 8 22 8 37C8 52 16 62 29 62C42 62 51 54 53 42']
  };
  var R = { kirmizi: ['#ff4f6e', '#c9265a', '#ff97a4'], turuncu: ['#ff9f1c', '#de6a0a', '#ffd07a'], sari: ['#ffdc34', '#f0a312', '#fff3a0'], yesil: ['#86d83a', '#3f9f30', '#c9f58a'], deniz: ['#31cfc8', '#128d9e', '#98f3e6'], mavi: ['#45aefc', '#2470d6', '#a8dcff'], mor: ['#a26cf2', '#6a38c2', '#d2b0ff'], pembe: ['#ff79b8', '#d8408c', '#ffbede'], beyaz: ['#ffffff', '#cfc4ee', '#ffffff'], mur: ['#8a5cf0', '#5a35b8', '#8a5cf0'] };
  var PAR = {}; PAR[HARF.P[1]] = [-6, 34, 10]; PAR[HARF['ç'][1]] = [-30, 20, 9]; PAR[HARF['ş'][1]] = [-22, 16, 9]; PAR[HARF.U[1]] = [-4, 34, 10];
  function svg(vb, ic, s) { return '<svg class="' + (s || '') + '" viewBox="' + vb + '" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic + '</svg>'; }
  function cizgi(d, r, kal, ek) { // mürekkep + gölge + ana renk + açık üst + parıltı
    var K = PAR[d] || [-3, 17, 9], p = function (renk, g, x, y, e) { return '<path d="' + d + '" stroke="' + renk + '" stroke-width="' + g + '"' + (x || y ? ' transform="translate(' + x + ' ' + y + ')"' : '') + (e || '') + '/>'; };
    return (ek === 2 ? '' : p(INK, kal + 13, 0, 7) + p(INK, kal + 12, 0, 0)) + (ek === 3 ? '' : p(r[1], kal, 0, 0) + p(r[0], kal - 6, -1.2, -2.4) + (ek === 1 ? '' : p(r[2], kal * .3, -3.2, -4.6, ' opacity=".75"') + p('#fff', 4.8, -4.6, -5.6, ' stroke-dasharray="' + K[1] + ' ' + K[2] + ' .1 900" stroke-dashoffset="' + K[0] + '" opacity=".95"')));
  }
  function harfCiz(h, renk) {
    var g = HARF[h], r = R[renk], ic; if (h === 'O') { // pilot gözlüğünün camı
      ic = '<g transform="translate(46 57)"><circle cy="6" r="49" fill="' + INK + '"/><circle r="49" fill="' + INK + '"/><circle r="42.500" fill="#e07d10"/><circle cx="-1" cy="-2" r="40" fill="#ffc531"/><circle r="31.500" fill="' + INK + '"/><circle r="27" fill="#2f9df0"/><path d="M-27 0A27 27 0 0 1 27 0C14-9-12-9-27 0Z" fill="#8fdcff"/><path d="M-14 23A27 27 0 0 0 26 8C16 10-2 12-14 23Z" fill="#1f6fce"/><path d="M-17-9C-13-17-6-20 0-20" stroke="#fff" stroke-width="6.500"/><path d="M-18 3V4" stroke="#fff" stroke-width="6.500"/><path d="M-33-19C-28-28-20-34-10-37" stroke="#fff6c8" stroke-width="5"/><g fill="#a65a10"><circle cx="35.500" r="3"/><circle cx="-35.500" cy="2" r="3"/><circle cy="35.500" r="3"/></g></g>';
    } else ic = g[2] ? cizgi(g[1], r, 23, 3) + cizgi(g[2], r, 13, 1) + cizgi(g[1], r, 23, 2) : cizgi(g[1], r, 23);
    return svg('-10 -20 ' + (g[0] + 20) + ' 165', ic);
  }
  function sayi(n, renk) { return String(n).split('').map(function (c) { return '<span style="width:' + (RAKAM[c][0] + 20) / 100 + 'em">' + svg('-10 -8 ' + (RAKAM[c][0] + 20) + ' 128', cizgi(RAKAM[c][1], R[renk || 'beyaz'], 24, 1)) + '</span>'; }).join(''); }

  /* ---------- yardımcılar ---------- */
  function yap(ad, sinif, ana, ic) { var d = document.createElement('div'); d.className = sinif || ''; if (ic) d.innerHTML = ic; (ana || kok).appendChild(d); if (ad) el[ad] = d; return d; }
  function resim(ad, sinif) { return '<img class="' + (sinif || '') + '" src="' + res(ad) + '" alt="" draggable="false">'; }
  function sesAc() { if (!MV.sessiz && MV.ses && MV.ses.ac) try { MV.ses.ac(); } catch (e) { MV.hata(e, 'ses.ac'); } }
  function ses(ad, k) { MV.olay('arayuz', { ad: ad, k: k }); }
  function oynat(d, K, sure, ek) { if (!d || !d.animate) return null; return d.animate(K, Object.assign({ duration: sure, easing: 'ease-out' }, ek || {})); }
  function zipla(d, g) { oynat(d, [{ transform: 'none' }, { transform: 'scale(' + (1 + g) + ',' + (1 + g * 1.2) + ')', offset: .3 }, { transform: 'scale(' + (1 + g * .3) + ',' + (1 - g * .4) + ')', offset: .62 }, { transform: 'none' }], 380); }
  var BIRAK = [], kilitT = 0; // kilitT: ekran yeni geldiyse yanlış dokunuş saymasın (performans saati)
  function kilitle(s) { kilitT = performance.now() + s * 1000; }
  function dugme(ana, sinif, ic, etiket, is) {
    var d = document.createElement('button'), id = null, son = 0; d.type = 'button'; d.className = 'dg ' + sinif; d.setAttribute('aria-label', etiket); d.innerHTML = '<i>' + ic + '</i>'; ana.appendChild(d);
    function birak() { id = null; d.classList.remove('bas'); } BIRAK.push(birak); function calis() { var t = performance.now(); if (t - son < 350 || t < kilitT) return; son = t; ses('dugme'); is(); }
    d.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (id !== null) return; if (performance.now() < kilitT) { zipla(d.firstChild, .05); return; } id = e.pointerId; try { d.setPointerCapture(id); } catch (x) { } d.classList.add('bas'); });
    d.addEventListener('pointerup', function (e) { if (e.pointerId !== id) return; birak(); sesAc(); var k = d.getBoundingClientRect(), p = 30; if (e.clientX > k.left - p && e.clientX < k.right + p && e.clientY > k.top - p && e.clientY < k.bottom + p) calis(); });
    ['pointercancel', 'lostpointercapture'].forEach(function (a) { d.addEventListener(a, function (e) { if (e.pointerId === id) birak(); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) calis(); } }); return d;
  }
  var SES = {
    muzik: '<path d="M40 74V28L78 20V66" stroke="' + INK + '" stroke-width="19"/><path d="M40 74V28L78 20V66M40 40L78 32" stroke="#a26cf2" stroke-width="8"/><ellipse cx="31" cy="75" rx="13" ry="11" fill="#a26cf2" stroke="' + INK + '" stroke-width="6"/><ellipse cx="69" cy="67" rx="13" ry="11" fill="#a26cf2" stroke="' + INK + '" stroke-width="6"/><path d="M26 71L31 69" stroke="#e6d2ff" stroke-width="5"/>',
    efekt: '<path d="M50 6L59 27L79 15L74 37L95 43L76 55L89 74L67 71L64 93L49 76L33 92L32 70L9 72L24 54L5 41L28 36L24 14L43 26Z" fill="#ff9f1c" stroke="' + INK + '" stroke-width="7"/><path d="M50 32L55 44L68 45L58 54L61 66L50 60L39 66L42 54L32 45L45 44Z" fill="#fff4b8" stroke="#fff4b8" stroke-width="3"/>',
    ses: '<path d="M50 12C76 12 93 26 93 46S76 80 52 80L30 94L33 76C16 71 7 60 7 46C7 26 24 12 50 12Z" fill="#fff" stroke="' + INK + '" stroke-width="7"/><path d="M28 40C40 46 60 46 72 40C70 58 62 66 50 66S30 58 28 40Z" fill="#d42a5c" stroke="' + INK + '" stroke-width="6"/><path d="M39 57C45 52 55 52 61 57C57 62 43 62 39 57Z" fill="#ff8b9b"/>'
  };
  function surgu(ana, ad, renk, etiket) {
    var s = yap(null, 'sg', ana, svg('0 0 100 100', SES[ad], 'im') + '<div class="yol"><div class="dol"></div><div class="top"></div></div>'), yol = s.querySelector('.yol'), id = null; s.setAttribute('role', 'slider'); s.setAttribute('aria-label', etiket); s.style.setProperty('--r', renk);
    function goster() { s.style.setProperty('--k', MV.ayar[ad]); s.classList.toggle('kapali', MV.ayar[ad] < .02); s.setAttribute('aria-valuenow', Math.round(MV.ayar[ad] * 100)); }
    function ayarla(e) { var k = yol.getBoundingClientRect(), y = k.height / 2, v = kis((e.clientX - k.left - y) / (k.width - 2 * y), 0, 1); MV.ayar[ad] = v < .04 ? 0 : v > .97 ? 1 : v; goster(); MV.olay('ayar', MV.ayar); }
    s.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (id !== null) return; if (e.target.closest('.im')) { MV.ayar[ad] = MV.ayar[ad] > .02 ? 0 : .7; goster(); MV.olay('ayar', MV.ayar); kayit.yaz(); return; } id = e.pointerId; try { s.setPointerCapture(id); } catch (x) { } s.classList.add('tut'); ayarla(e); });
    s.addEventListener('pointermove', function (e) { if (e.pointerId === id) ayarla(e); }); function bit(e) { if (e.pointerId !== id) return; id = null; s.classList.remove('tut'); kayit.yaz(); MV.olay('arayuz', { ad: 'surgu', tur: ad }); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (a) { s.addEventListener(a, bit); }); goster();
  }

  /* ---------- başlık ---------- */
  var SATIR = [["Feza-Pırıl Uçuş Okulu"], ['Feza-Pırıl', 'Uçuş Okulu'], ['Feza-Pırıl', 'Uçuş', 'Okulu']], RENK = 'mor pembe turuncu sari yesil kirmizi mavi deniz turuncu yesil mavi pembe sari mor deniz turuncu kirmizi yesil'.split(' '), kurulu = -1;
  var gen = function (s) { var t = 0; for (var i = 0; i < s.length; i++) t += HARF[s[i]][0] + 4; return (t + 16) / 100; };
  function baslikKur(j) {
    if (j === kurulu) return; kurulu = j; el.baslik.innerHTML = ''; var n = 0;
    SATIR[j].forEach(function (s) { var d = yap(null, 'st', el.baslik), top = gen(s) * 100, x = 8; s.split('').forEach(function (h) { var g = HARF[h][0]; if (h !== ' ') { var o = (x + g / 2) / top * 2 - 1, q = yap(null, 'hf', d, harfCiz(h, RENK[n % RENK.length])), u = s.length > 8 ? .16 : .08; q.style.width = (g + 20) / 100 + 'em'; q.style.left = (x - 10) / 100 + 'em'; q.style.setProperty('--y', (o * o * u).toFixed(3) + 'em'); q.style.setProperty('--a', (o * 6 + (n % 2 ? 2 : -2)).toFixed(1) + 'deg'); q.style.setProperty('--g', (n * .04).toFixed(3) + 's'); q.style.zIndex = n; n++; } x += g + 4; }); d.style.width = top / 100 + 'em'; });
  }

  /* ---------- HARİTA ---------- */
  var ORAN = 2200 / 1390, YERLER = [[[.175, .80], [.33, .665], [.50, .80], [.665, .675], [.825, .775]], [[.175, .70], [.33, .815], [.495, .685], [.665, .81], [.825, .72]], [[.175, .80], [.335, .69], [.50, .815], [.67, .70], [.825, .785]], [[.175, .70], [.33, .80], [.50, .69], [.665, .81], [.825, .72]], [[.175, .80], [.335, .68], [.505, .795], [.67, .67], [.825, .775]], [[.175, .71], [.33, .815], [.50, .70], [.67, .815], [.825, .70]],
    [[.175, .80], [.33, .69], [.495, .81], [.66, .68], [.825, .785]], [[.175, .70], [.335, .80], [.50, .68], [.67, .80], [.825, .71]], [[.175, .79], [.33, .67], [.50, .81], [.665, .69], [.825, .78]], [[.175, .71], [.335, .81], [.505, .69], [.665, .80], [.825, .70]], [[.175, .80], [.33, .68], [.50, .80], [.67, .69], [.825, .785]], [[.175, .70], [.33, .81], [.495, .69], [.665, .80], [.825, .71]]];
  var h = { acik: false, x: 0, v: 0, PW: 1000, tut: null, hedef: null, D: [], kurulu: false, geri: false, pn: 0 };
  function yerPx(n) { var d = no5(n), q = YERLER[d][(n - 1) % 5]; return { x: (d + q[0]) * h.PW, y: q[1] * H - Math.max(0, .825 * H + .56 * (h.B || 0) - (H - O.alt)) }; } // en alttaki durağın yıldızları da iPad çizgisinin üstünde
  function haritaKur() {
    if (h.kurulu) return; h.kurulu = true; var k = el.harita; h.s = yap(null, 'serit', k);
    for (var d = 0; d < DN; d++) {
      var e = yap(null, 'dunya', h.s, resim('mini_' + BY[d], 'on') + '<img class="yer" alt="" draggable="false">'); h.D[d] = { e: e, yer: e.querySelector('.yer'), durak: [], iz: yap(null, 'iz', e) };
      for (var i = 0; i < 5; i++) { var n = d * 5 + i + 1, q = yap(null, 'durak' + (i === 4 ? ' buyuk' : ''), e, resim('durak' + (d + 1), 'ada') + '<div class="ust"></div><div class="plk"><img alt="" draggable="false"><div class="sayi"></div></div><div class="uc"></div>'); q.dataset.no = n; q.setAttribute('role', 'button'); q.setAttribute('aria-label', 'Bölüm ' + n); h.D[d].durak[i] = q; }
      if (d) { h.D[d].ortu = yap(null, 'ortu', e, resim('ortu') + '<div class="kl">' + resim('kilit') + '</div>'); }
    }
    for (d = 1; d < DN; d++) { var c = yap(null, 'perde', h.s, resim('perde')); h.D[d].perde = c; } h.D[0].bas = yap(null, 'perde bas0', h.s, resim('perde')); h.D[0].son = yap(null, 'perde son0', h.s, resim('perde'));
    h.pir = yap(null, 'pir', h.s, '<div class="sal">' + resim('boy_piril') + '</div>');
    var u = yap(null, 'hust', k); dugme(u, 'evd', resim('d_ev'), 'Ana ekran', haritaCik); h.mad = yap(null, 'mad', u); BY.forEach(function (a, d) { var m = dugme(h.mad, 'mdl', '<span class="mr">' + resim('mini_' + a) + '</span>' + resim('cerceve', 'cr') + resim('kilit', 'mk'), 'Dünya ' + (d + 1), function () { if (dunyaAcik(d)) kayDunya(d); else { ses('kilit'); kayDunya(d); } }); h.D[d].m = m; }); h.top = yap(null, 'topy', u, resim('yildiz') + '<div class="sayi"></div>');
    k.addEventListener('pointerdown', bas); k.addEventListener('pointermove', oynatP); ['pointerup', 'pointercancel'].forEach(function (a) { k.addEventListener(a, birak); }); k.addEventListener('wheel', function (e) { h.hedef = null; h.v = 0; h.x += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY); sinir(); koy(); }, { passive: true });
  }
  function bas(e) { if (h.tut || performance.now() < kilitT) return; h.tut = { id: e.pointerId, x0: e.clientX, y0: e.clientY, sx: h.x, son: e.clientX, t: performance.now(), v: 0, kay: false, d: e.target.closest && e.target.closest('.durak,.ortu') }; h.hedef = null; h.v = 0; try { el.harita.setPointerCapture(e.pointerId); } catch (x) { } if (h.tut.d && h.tut.d.dataset.no) h.tut.d.classList.add('bas'); }
  function oynatP(e) { var q = h.tut; if (!q || e.pointerId !== q.id) return; if (!q.kay && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) > 14) { q.kay = true; if (q.d) q.d.classList.remove('bas'); } if (!q.kay) return; var t = performance.now(), dt = Math.max(1, t - q.t), a = (q.son - e.clientX) / dt * 1000; q.v = q.v * .6 + a * .4; q.son = e.clientX; q.t = t; h.x = q.sx + (q.x0 - e.clientX); var m = h.PW * DN - W; if (h.x < 0) h.x *= .35; else if (h.x > m) h.x = m + (h.x - m) * .35; koy(); }
  function birak(e) {
    var q = h.tut; if (!q || e.pointerId !== q.id) return; h.tut = null; sesAc(); if (q.d) q.d.classList.remove('bas'); if (e.type === 'pointercancel') return; if (q.kay) { h.v = performance.now() - q.t > 90 ? 0 : kis(q.v, -h.PW * 2.4, h.PW * 2.4); return; }
    if (!q.d) return; if (q.d.classList.contains('ortu')) { ses('kilit'); zipla(q.d.querySelector('.kl'), .16); return; } var n = +q.d.dataset.no; if (!acikMi(n)) { ses('kilit'); zipla(q.d.querySelector('.ust'), .16); return; } if (h.gidiyor) { h.sirada = n; ses('dugme'); return; } ses('dugme'); basla(n);
  }
  function sinir() { var m = Math.max(0, h.PW * DN - W); h.x = kis(h.x, 0, m); }
  function kayNo(n, hemen) { var x = kis(yerPx(n).x - W / 2, 0, Math.max(0, h.PW * DN - W)); if (hemen) { h.x = x; h.hedef = null; h.v = 0; koy(); } else h.hedef = x; }
  function kayDunya(d) { h.v = 0; h.hedef = kis((d + .5) * h.PW - W / 2, 0, Math.max(0, h.PW * DN - W)); }
  var sonD = -1; function koy() {
    h.s.style.transform = 'translate3d(' + (-h.x).toFixed(1) + 'px,0,0)'; for (var d = 0; d < DN; d++) { var q = h.D[d], a = (d * h.PW - h.x) / h.PW, y = a > -1.9 && a < W / h.PW + .9, g = a > -1.12 && a < W / h.PW + .12; if (q.gor !== g) { q.gor = g; q.e.style.display = g ? '' : 'none'; if (q.perde) q.perde.style.display = g ? '' : 'none'; } /* uzaktaki dünya hiç çizilmez */ if (y && !q.yuk) { q.yuk = true; q.yer.onload = function () { this.classList.add('ok'); }; q.yer.src = res('harita_' + BY[d]); } else if (q.yuk && (a < -2.6 || a > W / h.PW + 1.6)) { q.yuk = false; q.yer.classList.remove('ok'); q.yer.removeAttribute('src'); } if (q.perde) q.perde.style.transform = 'translate3d(' + kis(((d * h.PW - h.x) - W / 2) * .10, -h.PW * .05, h.PW * .05).toFixed(1) + 'px,0,0)'; }
    d = kis(Math.floor((h.x + W / 2) / h.PW), 0, DN - 1); if (d !== sonD) { sonD = d; h.D.forEach(function (q, i) { q.m.classList.toggle('bu', i === d); }); }
  }
  function noktalar(d) { // duraktan durağa sapan yayları: geçilenler altın, sonrakiler beyaz
    var s = '', P = h.PW, B = h.B; for (var i = 0; i < 5; i++) { var n = d * 5 + i + 1, a = yerPx(n), c = n < TOP ? yerPx(n + 1) : null, L = [], x0 = d * P; if (i === 0 && d) { var o = yerPx(n - 1); L.push([o, a, n - 1]); } if (c) L.push([a, c, n]); L.forEach(function (q) { var A = q[0], C = q[1], r = .56 * B, ax = A.x + r, bx = C.x - r, ay = A.y, by = C.y, yk = B * .10, u = Math.hypot(bx - ax, by - ay) + yk, N = Math.max(4, Math.round(u / (B * .15))), ok = q[2] < kayit.v.acik; for (var j = 0; j <= N; j++) { var t = j / N, x = ax + (bx - ax) * t - x0, y = ay + (by - ay) * t - 4 * yk * t * (1 - t), rr = B * (.036 + .012 * Math.sin(t * Math.PI)); if (x < -P * .02 || x > P * 1.02) continue; s += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><circle cy="' + (rr * .3).toFixed(1) + '" r="' + (rr * 1.55).toFixed(1) + '" fill="' + INK + '" opacity="' + (ok ? 1 : .55) + '"/><circle r="' + rr.toFixed(1) + '" fill="' + (ok ? '#ffce2e' : '#fff') + '" opacity="' + (ok ? 1 : .85) + '"/>' + (ok ? '<circle cx="' + (-rr * .3).toFixed(1) + '" cy="' + (-rr * .3).toFixed(1) + '" r="' + (rr * .34).toFixed(1) + '" fill="#fffbd6"/>' : '') + '</g>'; } }); }
    h.D[d].iz.innerHTML = '<svg width="' + P + '" height="' + H + '" viewBox="0 0 ' + P + ' ' + H + '" aria-hidden="true">' + s + '</svg>';
  }
  function madBoyu() { // 12 dünya düğmesi: genişse tek sıra, darsa (dik iPad) altışarlı iki sıra; parmak için olabildiğince büyük
    var u = el.harita.querySelector('.hust'), yan = Math.max(92 * b, 60) + Math.max(178 * b, 104) + 24 * b, bos = Math.max(300, (u.clientWidth || W - 32) - yan), m = bos / (DN * 1.13), iki = m < 52 && H > 560; if (iki) m = bos / (DN / 2 * 1.16); m = Math.min(m, 82 * b + (iki ? 6 : 0)); h.mad.classList.toggle('iki', iki); h.mad.style.setProperty('--m', Math.floor(m) + 'px'); }
  function haritaYaz() {
    var v = kayit.v, su = simdiki(), top = 0; h.PW = Math.round(H * ORAN); h.B = Math.min(H * .19, 230); if (H < 560) h.B = H * .235; h.s.style.width = h.PW * DN + 'px'; el.harita.style.setProperty('--B', h.B + 'px'); el.harita.style.setProperty('--PW', h.PW + 'px'); madBoyu();
    for (var d = 0; d < DN; d++) {
      var q = h.D[d], ac = dunyaAcik(d); q.e.style.left = d * h.PW + 'px'; noktalar(d); if (q.perde) q.perde.style.left = d * h.PW + 'px'; q.m.classList.toggle('kapali', !ac); if (q.ortu) { q.ortu.style.display = ac && d <= v.gordu || MV.q.has('hepsi') ? 'none' : ''; }
      q.durak.forEach(function (e, i) { var n = d * 5 + i + 1, y = v.yildiz[n], A = acikMi(n), p = yerPx(n), bu = n === su && y === undefined; e.style.left = p.x - d * h.PW + 'px'; e.style.top = p.y + 'px'; if (y !== undefined) top += y; var im = !A ? 'k' : bu ? 'p' : y !== undefined ? 'a' : 'm', im2 = im + n + arkadasi(n) + (y === undefined ? '' : y); if (e.dataset.im === im2) return; e.dataset.im = im2; e.classList.toggle('kapali', !A);
        e.querySelector('.ust').innerHTML = im === 'k' ? resim('kilit', 'kt') : im === 'a' ? resim('boy_' + arkadasi(n), 'ar') : im === 'm' ? '<div class="bal"><span>' + resim('yuz_' + arkadasi(n)) + '</span>' + resim('baloncuk') + '</div>' : ''; e.querySelector('.plk img').src = res(A ? 'plaka' : 'plakaKilit'); e.querySelector('.plk .sayi').innerHTML = sayi(n, 'mur'); e.querySelector('.plk .sayi').classList.toggle('iki', n > 9); e.querySelector('.uc').innerHTML = y === undefined ? '' : [0, 1, 2].map(function (j) { return resim(j < y ? 'yildiz' : 'yildizBos'); }).join(''); });
    }
    h.D[0].bas.style.left = 0; h.D[0].son.style.left = h.PW * DN + 'px'; h.top.lastChild.innerHTML = sayi(top); pirKoy(h.pn && acikMi(h.pn) ? h.pn : su);
  }
  function pirKoy(n) { h.pn = n; var p = yerPx(n); h.pir.style.left = p.x + 'px'; h.pir.style.top = p.y + 'px'; h.pir.classList.toggle('yan', kayit.v.yildiz[n] !== undefined); }
  function pirGit(n) { // Pırıl eski durağından yenisine seke seke uçar
    var a = yerPx(h.pn), c = yerPx(n), dx = a.x - c.x, dy = a.y - c.y; pirKoy(n); if (!h.pir.animate || Math.abs(dx) < 2) return; var K = [], yk = Math.min(H * .28, 80 + Math.abs(dx) * .3); for (var i = 0; i <= 12; i++) { var t = i / 12; K.push({ transform: 'translate(' + (dx * (1 - t)).toFixed(1) + 'px,' + (dy * (1 - t) - 4 * yk * t * (1 - t)).toFixed(1) + 'px) rotate(' + ((dx < 0 ? 1 : -1) * Math.sin(t * Math.PI * 2) * 14).toFixed(1) + 'deg)' }); } h.gidiyor = true; var A = oynat(h.pir, K, 950, { easing: 'cubic-bezier(.4,.1,.5,1)' }); A.onfinish = A.oncancel = function () { h.gidiyor = false; zipla(h.pir.firstChild, .16); var sn = h.sirada; h.sirada = 0; if (sn && h.acik) basla(sn); }; MV.olay('arayuz', { ad: 'ac' });
  }
  var zam = []; function sonra(s, f) { zam.push(setTimeout(f, s * 1000)); }
  function haritaAc(geri) {
    haritaKur(); if (h.acik) return; h.acik = true; h.geri = geri; el.harita.style.display = 'block'; olc(); var v = kayit.v, su = simdiki(), d = no5(su), yeni = !!yeniDunya(); if (yeni) { v.gordu = d - 1; h.pn = d * 5; } haritaYaz(); var ilk = h.pn || su; if (!yeni && d === no5(ilk)) kayNo(su, true); else kayNo(yeni ? d * 5 : ilk, true); sonD = -1; koy();
    el.harita.classList.add('acik'); el.harita.inert = false; kilitle(.35); ses('ac'); MV.olay('harita', {}); zam.forEach(clearTimeout); zam = []; sonra(.32, function () { if (h.acik && !h.kapaniyor) MV.arayuz.ortuyor = true; });
    var git = function () { if (h.pn !== su) { kayNo(su); pirGit(su); } };
    if (yeni) sonra(.6, function () { kayDunya(d); sonra(.7, function () { var o = h.D[d].ortu, A = oynat(o.querySelector('.kl'), [{ transform: 'none' }, { transform: 'scale(1.3) rotate(-8deg)', offset: .3 }, { transform: 'scale(1.35) rotate(8deg)', offset: .5 }, { transform: 'translateY(60%) scale(.4)', opacity: 0 }], 700, { fill: 'forwards' }); ses('ac'); oynat(o, [{ transform: 'none' }, { transform: 'translateY(-3%)', offset: .25 }, { transform: 'translateY(112%)' }], 1300, { easing: 'cubic-bezier(.5,0,.6,1)', delay: 350, fill: 'forwards' }); sonra(1.7, function () { o.style.display = 'none'; o.getAnimations({ subtree: true }).forEach(function (q) { q.cancel(); }); v.gordu = d; kayit.yaz(); git(); }); }); }); else sonra(.55, git);
  }
  function haritaKapa(yavas) { if (!h.acik) return; h.acik = false; zam.forEach(clearTimeout); zam = []; h.tut = null; MV.arayuz.ortuyor = false; el.harita.classList.remove('acik'); el.harita.inert = true; var x = function () { if (!h.acik) { el.harita.style.display = 'none'; h.D.forEach(function (q) { q.yuk = false; q.yer.classList.remove('ok'); q.yer.removeAttribute('src'); }); } }; if (yavas) setTimeout(x, 260); else x(); }
  function menudenOyna() { if (yeniDunya()) haritaAc(); else basla(simdiki()); } // yeni dünya açıldıysa önce haritada perdesi açılır, Pırıl oraya uçar
  function haritaCik() { ses('kapat'); if (dr.mod === 'menu') haritaKapa(true); else { MV.arayuz.ortuyor = false; MV.olay('menu', {}); } }
  function basla(n) { MV.arayuz.ortuyor = false; kilitle(1.2); MV.olay('basla', { no: n }); }
  function haritaKare(dt) { if (!h.acik || h.tut) return; if (h.hedef !== null) { h.x += (h.hedef - h.x) * (1 - Math.exp(-6 * dt)); if (Math.abs(h.hedef - h.x) < .5) { h.x = h.hedef; h.hedef = null; } koy(); return; } var m = Math.max(0, h.PW * DN - W); if (h.x < 0 || h.x > m) { var c = kis(h.x, 0, m); h.x += (c - h.x) * (1 - Math.exp(-12 * dt)); if (Math.abs(c - h.x) < .5) h.x = c; h.v *= Math.exp(-14 * dt); koy(); return; } if (Math.abs(h.v) > 6) { h.x += h.v * dt; h.v *= Math.exp(-2.6 * dt); koy(); } }

  /* ---------- oyun içi göstergeler ---------- */
  var g = { ucus: 0, kalan: -1, ark: [], yil: 0 };
  function gosterKur(v) {
    g.ucus = v.ucus || 3; g.kalan = g.ucus; el.hak.innerHTML = ''; g.hak = []; for (var i = 0; i < g.ucus; i++) g.hak.push(yap(null, 'h1', el.hak, '<span class="bos"></span><i><span>' + resim('yuz_piril') + '</span></i>')); el.ark.innerHTML = ''; g.ark = v.arkadas.map(function (a) { return yap(null, 'a1', el.ark, '<span>' + resim('yuz_' + a.tur) + '</span>' + resim('baloncuk', 'bl')); });
    el.yil.innerHTML = ''; g.yildiz = [0, 1, 2].map(function () { return yap(null, 'y1', el.yil, resim('yildizBos') + resim('yildiz', 'dolu')); }); g.yil = 0; el.ust.classList.toggle('dort', g.ucus + v.arkadas.length > 6);
  }
  function hakYaz() { if (!g.hak || g.kalan === dr.kalan) return; var a = g.kalan; g.kalan = dr.kalan; g.hak.forEach(function (e, i) { var y = i < g.kalan; e.classList.toggle('gitti', !y); if (y && i >= a) { oynat(e.lastChild, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: .6 }, { transform: 'none' }], 420, { delay: i * 90, fill: 'backwards' }); } }); }
  function yildizAl(v) { // kazanılan yıldız yerine uçar
    var e = g.yildiz && g.yildiz[(v.n || 1) - 1]; if (!e) return; var p = MV.ekran(v.x, v.y), k = e.getBoundingClientRect(), f = yap(null, 'ucan', kok, resim('yildiz')), s = k.width; f.style.width = s + 'px'; f.style.left = k.left + 'px'; f.style.top = k.top + 'px'; var dx = p.x - k.left - s / 2, dy = p.y - k.top - s / 2; var A = oynat(f, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.3)' }, { transform: 'translate(' + dx * .72 + 'px,' + (dy * .8 + 46) + 'px) scale(1.7) rotate(-40deg)', offset: .3 }, { transform: 'none' }], 620, { easing: 'cubic-bezier(.4,0,.5,1)' }), bit = function () { f.remove(); e.classList.add('var'); zipla(e, .35); }; if (A) A.onfinish = A.oncancel = bit; else bit();
  }
  MV.on('bolum', function (v) { if (!hazir) return; gosterKur(v.veri); kayit.v.yer = v.no; h.pn = v.no; haritaKapa(); eli.no = v.no; eli.bekle = kayit.v.ogrendi ? 14 : 1.4; eli.goster = false; if (dr.mod === 'oyun') modYaz('oyun'); });
  MV.on('yildiz', function (v) { if (hazir) yildizAl(v); });
  MV.on('pop', function (v) { var e = g.ark[v.i]; if (!e || e.classList.contains('var')) return; e.classList.add('var'); zipla(e.firstChild, .3); oynat(e.lastChild, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], 260, { fill: 'forwards' }); });
  MV.on('tekrar', function () { g.ark.forEach(function (e) { e.classList.remove('var'); e.lastChild.getAnimations && e.lastChild.getAnimations().forEach(function (q) { q.cancel(); }); }); (g.yildiz || []).forEach(function (e) { e.classList.remove('var'); }); hakYaz(); });

  /* ---------- ipucu eli: boş yerde basar, geri çeker, bırakır. Yalnız 1. bölümde ve 3 başarısız turdan sonra (tur başına bir kez, uzun beklemede) ---------- */
  var eli = { bekle: 1.4, goster: false, t: 0, no: 0, tur: 0 }, zorda = function () { return !!MV.oyun && MV.oyun.basarisiz >= 3; };
  MV.on('tekrar', function () { eli.goster = false; eli.tur = 0; if (zorda()) eli.bekle = 5; });
  MV.on('cek', function (v) { if (v.guc > .03) { eli.goster = false; eli.bekle = kayit.v.ogrendi ? 16 : 5; } }); MV.on('birak', function () { eli.goster = false; eli.bekle = kayit.v.ogrendi ? 16 : 4; if (!kayit.v.ogrendi && !MV.oto) { kayit.v.ogrendi = true; kayit.yaz(); } });
  function elKare(dt) {
    var S = MV.sapan, u = mod === 'oyun' && !h.acik && S && S.acik && !S.tut && !MV.oto && (eli.no === 1 || zorda() && !eli.tur); if (!u) { if (eli.gor) { eli.gor = false; el.el.style.opacity = 0; } eli.t = 0; return; }
    if (!eli.goster) { if ((eli.bekle -= dt) > 0) return; eli.goster = true; eli.t = 0; } eli.t += dt; var P = 2.7, t = eli.t % P, m = Math.min(W, H), p = MV.ekran(6.6, 4.3), ux = m * .15, uy = m * .12, k = MV.yum(.55, 1.45, t), x = p.x - ux * k, y = p.y + uy * k, o = t < .3 ? t / .3 : t > 2.05 ? Math.max(0, 1 - (t - 2.05) / .3) : 1; eli.gor = true;
    if (eli.t > P * (eli.no === 1 ? 3 : 2) && (kayit.v.ogrendi || eli.no !== 1)) { eli.goster = false; eli.tur = 1; eli.bekle = 20; el.el.style.opacity = 0; eli.gor = false; return; }
    el.el.style.opacity = o; el.elR.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (t > .38 && t < 1.95 ? .9 : 1.06) + ')'; var L = Math.hypot(ux, uy) * k * (t > 1.95 ? Math.max(0, 1 - (t - 1.95) / .1) : 1); el.elL.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + (Math.atan2(uy, -ux) * 57.296).toFixed(1) + 'deg)'; el.elL.style.width = L.toFixed(1) + 'px'; el.elH.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) scale(' + (t > .4 ? 1 : .2) + ')'; el.elH.style.opacity = t > .4 && t < 2 ? 1 : 0;
  }

  /* ---------- bölüm sonu ---------- */
  var so = { t: -1, no: 0, y: 0 };
  MV.on('kurtuldu', function (v) { var k = kayit.v; k.yildiz[v.no] = Math.max(k.yildiz[v.no] || 0, v.yildiz || 0); k.acik = Math.max(k.acik, Math.min(TOP, v.no + 1)); kayit.yaz(); so = { t: 0, no: v.no, y: v.yildiz || 0, say: 0, dg: false }; if (!hazir) return; var B = v.no % 5 === 0; el.son.classList.toggle('dunyaS', B); el.son.classList.remove('dugmeli'); if (B) el.sonMad.innerHTML = '<span class="mr">' + resim('mini_' + BY[no5(v.no)]) + '</span>' + resim('cerceve', 'cr'); el.sonY.innerHTML = [0, 1, 2].map(function () { return '<div class="y1">' + resim('yildizBos') + resim('yildiz', 'dolu') + '</div>'; }).join(''); });
  function sonKare(dt) {
    if (mod !== 'son' || so.t < 0) return; var o = so.t; so.t += dt; var bas = 1.1; for (var i = 0; i < 3; i++) { var a = bas + i * .42; if (o < a && so.t >= a && i < so.y) { var e = el.sonY.children[i]; e.classList.add('var'); oynat(e.lastChild, [{ transform: 'scale(2.6) rotate(-50deg)', opacity: 0 }, { opacity: 1, offset: .5 }, { transform: 'scale(.9) rotate(6deg)', offset: .75 }, { transform: 'none' }], 460); ses('say', i / 2); } }
    if (!so.dg && so.t > bas + so.y * .42 + .35) { so.dg = true; el.son.classList.add('dugmeli'); kilitle(.4); }
  }
  function ileri() { if (so.no % 5 === 0) { h.pn = so.no; haritaAc(true); } else { kilitle(1); MV.olay('sonraki', { no: so.no + 1 }); } }

  /* ---------- ekranlar ---------- */
  function modYaz(m) {
    if (m === mod) return; var o = mod; mod = m; BIRAK.forEach(function (f) { f(); }); kok.dataset.mod = m; ayarAc(false); [['menu', 'menu'], ['durak', 'durdu'], ['son', 'son']].forEach(function (q) { var a = q[1] === m; el[q[0]].classList.toggle('acik', a); el[q[0]].inert = !a; });
    if (m === 'menu') { if (h.acik) haritaKapa(o !== ''); kilitle(.3); } if (m !== 'son') so.t = m === 'durdu' ? so.t : -1; if (m === 'durdu') kilitle(.2);
  }
  function ayarAc(a) { if (!el.durak) return; el.durak.classList.toggle('ayar', a); if (mod === 'menu') { el.durak.classList.toggle('acik', a); el.durak.inert = !a; } }
  var O = {}; function olc() { var gv = MV.guvenli; W = MV.en || innerWidth; H = MV.boy || innerHeight; O.ust = Math.ceil(gv.ustPx); O.alt = Math.ceil(gv.altPx); b = kis(Math.min(W / 1.0, H) / 1024, .54, 1.15); if (W < H) b = kis(W / 960, .5, 1.15); O.yatay = W > H; O.kisa = H < 560; }
  function boyut() {
    if (!hazir) return; olc(); var en = W * .92 - 20, eb = 0, ej = 0, yer = H * (O.kisa ? .30 : O.yatay ? .34 : .33); SATIR.forEach(function (S, j) { var q = Math.max.apply(0, S.map(gen)), f = Math.min(en / q, yer / (S.length * 1.14 + .2)); if (f > eb * 1.04) { eb = f; ej = j; } }); baslikKur(ej); el.baslik.style.fontSize = eb.toFixed(1) + 'px';
    var bh = eb * (SATIR[ej].length * 1.14 + .2), st = kok.style, bas = H * .565, F = MV.oyun && MV.oyun.F; if (F && dr.mod === 'menu' && MV.oyun.asama === 'menu') bas = MV.ekran(F.grup.position.x, 3.35).y; if (F && dr.mod === 'menu' && MV.oyun.asama === 'menu' && O.yatay) bas = MV.ekran(8.2, 2.75).y; var oy = kis((bas - O.ust - bh + 10 * b) * .94, 92, Math.min(W * .30, 215)); st.setProperty('--oy', Math.round(oy) + 'px'); st.setProperty('--ust', O.ust + 'px'); st.setProperty('--alt', O.alt + 'px'); st.setProperty('--b', b.toFixed(3)); kok.classList.toggle('yatay', O.yatay); kok.classList.toggle('kisa', O.kisa); if (h.acik) { var n = h.pn, c = (h.x + W / 2) / h.PW; haritaYaz(); h.x = c * h.PW - W / 2; sinir(); koy(); }
  }
  /* henüz gelmemiş ya da bozuk resim: aynı türden eski bir resim konur, o da yoksa gizlenir */
  function resimYok(e) {
    var m = e.target; if (!m || m.tagName !== 'IMG') return; var a = /([^\/]+)\.webp/.exec(m.src || ''), y = null; a = a ? a[1] : ''; if (m.classList.contains('yer')) return;
    if (!m.dataset.yedek) { var d = /^durak(\d+)$/.exec(a), q = /^(mini|yuz|boy)_(.+)$/.exec(a), i; if (d && +d[1] > 6) y = 'durak' + (+d[1] - 6); else if (q && (i = (q[1] === 'mini' ? BY : ARK).indexOf(q[2])) > 5) y = q[1] + '_' + (q[1] === 'mini' ? BY : ARK)[i - 6]; }
    m.dataset.yedek = 1; if (y) m.src = res(y); else m.style.visibility = 'hidden';
  }
  async function kur() {
    kok = document.getElementById('arayuz'); if (!kok) return; kok.innerHTML = ''; olc(); kok.addEventListener('error', resimYok, true);
    yap('ust', 'ust', kok); yap('hak', 'hak', el.ust); yap('ark', 'ark', el.ust); var s = yap(null, 'sagu', el.ust); yap('yil', 'yil', s); dugme(s, 'dur', resim('d_dur'), 'Durdur', function () { MV.olay('durdur', {}); });
    yap('el', 'el', kok); yap('elH', 'elh', el.el); yap('elL', 'ell', el.el); yap('elR', 'elr', el.el, resim('el')); await MV.nefes();
    yap('menu', 'ek menu', kok); yap('baslik', 'baslik', el.menu); el.baslik.setAttribute('role', 'heading'); el.baslik.setAttribute('aria-label', "Feza-Pırıl Uçuş Okulu"); var o = yap(null, 'orta', el.menu); dugme(o, 'yan hrt', resim('d_harita'), 'Harita', function () { haritaAc(); }); dugme(o, 'oynat', resim('d_oynat'), 'Oyna', menudenOyna); dugme(o, 'yan ayr', resim('d_ayar'), 'Ayarlar', function () { ayarAc(true); }); await MV.nefes();
    yap('son', 'ek son', kok); var u = yap(null, 'sust', el.son); yap('sonMad', 'smad', u); yap(null, 'kur', u, resim('kurdele')); yap('sonY', 'sonY', u); var a = yap(null, 'alt', el.son); dugme(a, 'kck', resim('d_tekrar'), 'Yeniden', function () { kilitle(1); MV.olay('yeniden', {}); }); dugme(a, 'ile', resim('d_ileri'), 'Sonraki', ileri); dugme(a, 'kck', resim('d_harita'), 'Harita', function () { haritaAc(true); }); await MV.nefes();
    yap('durak', 'ek durak', kok); var p = yap(null, 'kart', el.durak); dugme(p, 'devam', resim('d_devam'), 'Devam', function () { if (mod === 'menu') ayarAc(false); else MV.olay('devam', {}); }); var sg = yap(null, 'sag', p); surgu(sg, 'muzik', '#a26cf2', 'Müzik'); surgu(sg, 'ses', '#ff5a7d', 'Anlatıcı'); surgu(sg, 'efekt', '#ff9f1c', 'Efekt'); var ik = yap(null, 'ikili', p); dugme(ik, 'kck', resim('d_tekrar'), 'Yeniden', function () { kilitle(1); MV.olay('yeniden', {}); }); dugme(ik, 'kck', resim('d_harita'), 'Harita', function () { haritaAc(true); });
    yap('harita', 'harita', kok); el.harita.inert = true; await MV.nefes(0); hazir = true; modYaz(dr.mod); boyut();
    ['pointerdown', 'pointerup', 'keydown'].forEach(function (q) { addEventListener(q, sesAc, { capture: true, once: q !== 'pointerup' }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && dr.mod === 'oyun') MV.olay('durdur', {}); });
    addEventListener('keydown', function (e) { if (e.key !== 'Escape' || e.repeat) return; if (h.acik) haritaCik(); else if (dr.mod === 'oyun') MV.olay('durdur', {}); else if (dr.mod === 'durdu') MV.olay('devam', {}); else ayarAc(false); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); }); document.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false }); document.addEventListener('dblclick', function (e) { e.preventDefault(); });
    /* resimler menüde sırayla iner: harita ve oyun açılınca bekletmesin */
    var L = ['yuz_piril', 'boy_piril', 'baloncuk', 'yildiz', 'yildizBos', 'plaka', 'plakaKilit', 'kilit', 'ortu', 'perde', 'cerceve', 'kurdele', 'el', 'd_ileri', 'd_ev'].concat(ARK.map(function (x) { return 'yuz_' + x; }), ARK.map(function (x) { return 'boy_' + x; }), BY.map(function (x) { return 'mini_' + x; }), BY.map(function (x, i) { return 'durak' + (i + 1); }), 'harita_' + BY[no5(simdiki())]); (function f() { var x = L.shift(); if (!x) return; var i = new Image(); i.onload = i.onerror = function () { setTimeout(f, 30); }; i.src = res(x); on.push(i); if (on.length > 90) on.shift(); })();
    if (MV.q.has('harita')) MV.on('acildi', function () { haritaAc(); });
  }
  var on = [], sol = 1;
  MV.arayuz = { yildizUcar: true, ortuyor: false, haritaAc: haritaAc, h: h, boyut: boyut, kaydir: kayDunya };
  MV.on('acildi', function () { document.documentElement.classList.add('hazir'); boyut(); }); MV.on('menu', function () { kilitle(.8); }); MV.on('basla', function () { if (hazir && mod === 'menu') { el.menu.classList.remove('acik'); el.menu.inert = true; } }); // başlık, geçiş perdesi kapanırken söner; oyunun üstünde kalmaz
  MV.ekle({ ad: 'arayuz', sira: 95, kur: kur, boyut: boyut, guncelle: function () {
    if (!hazir) return; var dt = MV.ctx.dtGercek; if (dr.mod !== mod) { modYaz(dr.mod); if (mod === 'menu') boyut(); } haritaKare(dt); if (mod === 'oyun') hakYaz(); sonKare(dt); elKare(dt);
    var u = MV.ucucuYer, s = 1; if (u) { var p = MV.ekran(u.x, u.y, uy); if (p.y < O.ust + 130 * b) s = .3; } sol += (s - sol) * (1 - Math.exp(-10 * dt)); var q = sol > .985 ? 1 : +sol.toFixed(2); if (q !== solY) { solY = q; el.ust.style.setProperty('--sol', q); }
  } }); var uy = {}, solY = 1;
})();
