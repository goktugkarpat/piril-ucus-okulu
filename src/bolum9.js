/* Dünya 9 · dino vadisi · bölüm 41–45: gayzer ve dinozor boynu kaydırağı. Sahibi: bolum9.
   q: bloğun x'i ve ALT kenarı verilir. cozum = güvenli yol, cozum3 = üç yıldızlı yol. */
(function () {
  'use strict';
  const q = (m, b, x, alt, w, h, ek) => Object.assign({ m, b, x, y: +(alt + (h || w) / 2).toFixed(3), w, h: h || w }, ek), S = { sabit: 1 }, SA = { saglam: 1 }, A = { sabit: 1, sus: 'aski', susK: .6 }, d = (x, y) => ({ tur: 'dino', x, y });
  const G = (no, v) => (MV.bolumler = MV.bolumler || []).push(Object.assign({ no, dunya: 9, biyom: 'dino', ucus: 3, soz: 'b' + no }, v));

  /* 41 · YUMURTA YUVASI */
  G(41, {
    fikir: 'Taş yuva havada, altında gayzer uyuyor: gayzere değ, yuvayı havaya o kaldırsın.',
    arkadas: [d(19, 5.7)], yildiz: [[7, 9.3], [13.4, 3.6], [17, 11.3]],
    blok: [q('tas', 'ucgen', 13.2, 0, 5.4, 1.1, S), q('tas', 'sutun', 23.3, 0, 1.4, 6.4, S), q('tas', 'kutu', 16.2, 3.6, .8, .8, A), q('tas', 'kalas', 22.2, 3.8, .8, .6, S),
      q('tas', 'kalas', 19.1, 4.4, 6.6, .4), q('tas', 'kutu', 17, 4.8, 1, 1.9), q('tas', 'kutu', 21, 4.8, 1, 1.9), q('tas', 'kalas', 19, 6.7, 5.4, .5), q('tahta', 'ucgen', 19, 7.2, 4.2, 1.9)],
    duzenek: [{ t: 'gayzer', x: 19, y: 0, w: 4, h: 11 }], zayif: [18, 1], cozum: [{ aci: 5, guc: .9 }], cozum3: [{ aci: 54, guc: .85 }, { aci: 0, guc: .85 }]
  });

  /* 42 · UZUN BOYUN */
  G(42, {
    fikir: 'Dinozorun boynu düz uçuşu keser ama içi kaygandır: üstünden aş, boynundan kayıp mağaraya gir.',
    arkadas: [d(25.6, .9), d(24.6, 6.1)], yildiz: [[8, 10], [18.6, 4], [24.6, 11]],
    blok: [q('tas', 'sutun', 28.6, 0, 1, 4.6, S), q('tas', 'kalas', 25.2, 4.6, 7.8, .6, S), q('tas', 'kutu', 21.8, 2.7, 1, 1.9, A),
      q('tahta', 'kutu', 27.4, 0, 1.1, 1.2), q('tahta', 'kutu', 27.4, 1.2, 1.1, 1.2),
      q('tahta', 'sutun', 23, 5.2, .5, 2.6), q('tahta', 'sutun', 26.2, 5.2, .5, 2.6), q('tahta', 'kalas', 24.6, 7.8, 4.2, .4), q('tahta', 'ucgen', 24.6, 8.2, 3, 1.6)],
    duzenek: [{ t: 'kaydirak', x: 20, y: 7.4, r: 6.5, a0: -155, a1: -90, kal: .9, w: 20.6 }], zayif: [16, 3], cozum: [{ aci: 45, guc: .75 }, { aci: 38, guc: .92 }], cozum3: [{ aci: 48, guc: .75 }, { aci: 60, guc: .9 }]
  });

  /* 43 · DEV TAHTEREVALLİ */
  G(43, {
    fikir: 'Koca taş yumurta tahterevallinin alçak ucunda: altındaki gayzer o ucu kaldırsın, yumurta öbür yana yuvarlanıp kapıyı kırsın.',
    arkadas: [d(26, .9), d(27, 6.1)], yildiz: [[7, 6], [16.6, 8.4], [27, 11]],
    blok: [q('tas', 'kutu', 13, 1.3, 1.5, 1.5, { a: 17 }), q('tas', 'top', 14.55, 2, 1.9, 1.9),
      q('tas', 'sutun', 29.4, 0, 1, 4.6, S), q('tas', 'kalas', 26.8, 4.6, 6.2, .6, S),
      q('tahta', 'sutun', 24.2, 0, .45, 3.4),
      q('tahta', 'sutun', 25.4, 5.2, .5, 2.6), q('tahta', 'sutun', 28.6, 5.2, .5, 2.6), q('tahta', 'kalas', 27, 7.8, 4.2, .4), q('tahta', 'ucgen', 27, 8.2, 3, 1.6)],
    duzenek: [{ t: 'tahterevalli', x: 17, y: 2.2, w: 9.6, a: 16.5 }, { t: 'gayzer', x: 12.8, y: 0, w: 3, h: 8, guc: 110 }], zayif: [12, 1], cozum: [{ aci: 0, guc: .75 }, { aci: 38, guc: .9 }], cozum3: [{ aci: 36, guc: .9 }, { aci: 63, guc: 1 }, { aci: 0, guc: .75 }]
  });

  /* 44 · SARMAŞIK KÖPRÜ */
  G(44, {
    fikir: 'Dev taş yumurta sarmaşık köprüde duruyor: sarmaşığı kopar, yumurta yokuştan yuvarlanıp bacanın altındaki gayzeri uyandırsın.',
    arkadas: [d(24.6, 5.3), d(30.2, 7.3)], yildiz: [[7, 9.5], [18.6, 8], [25, 11.4]],
    blok: [q('tas', 'top', 14.6, 8.25, 2.4), q('tahta', 'ucgen', 13.3, 8.25, .4, .3), q('tahta', 'ucgen', 15.9, 8.25, .4, .3),
      q('tas', 'kalas', 15.4, 3.1, 10.6, .6, { sabit: 1, a: -26 }), q('tas', 'sutun', 10.4, 0, 1.1, 7.4, S), q('tas', 'sutun', 16, 0, 1, 2.6, S),
      q('tas', 'sutun', 22.2, 3.6, .9, 3.8, A), q('tas', 'sutun', 27, 0, .9, 7.4, S), q('tas', 'kalas', 22.9, 3.4, .6, .5, S), q('tas', 'kalas', 26.3, 3.4, .6, .5, S),
      q('tahta', 'kalas', 24.6, 3.95, 3.7, .4, SA), q('tahta', 'kalas', 24.6, 7.4, 6, .4, SA),
      q('tahta', 'sutun', 29.1, 0, .6, 6), q('tahta', 'sutun', 31.3, 0, .6, 6), q('tahta', 'kalas', 30.2, 6, 3.4, .4)],
    duzenek: [{ t: 'salincak', x: 14.6, y: 14.5, boy: 6.5, w: 5.6, kopar: true }, { t: 'gayzer', x: 24.6, y: 0, w: 3, h: 13, guc: 60 }], zayif: [12.4, 11], cozum: [{ aci: 58, guc: .75 }, { aci: 52, guc: .95 }], cozum3: [{ aci: 72, guc: .95 }, { aci: 48, guc: .95 }]
  });

  /* 45 · VOLKAN KALESİ */
  G(45, {
    fikir: 'Kemik kapının düğmesi kalenin arkasında: üstünden aş, dinozorun boynu seni geri çevirsin; kapı açılınca dümdüz gayzere dal.',
    ucus: 4, arkadas: [d(18.7, 4.7), d(18.7, 8.5), { tur: 'penguen', x: 24.5, y: .9 }], yildiz: [[8, 10], [13, 2.6], [29, 6.4]],
    blok: [q('tas', 'kutu', 16, 6.2, 1.2, .8, S), q('tas', 'sutun', 21.6, 0, 1.2, 7, S), q('tas', 'kalas', 16.9, 2.9, .5, .4, S), q('tas', 'kalas', 20.7, 2.9, .6, .4, S),
      q('tas', 'kalas', 18.7, 3.3, 3.9, .4), q('tas', 'kalas', 18.8, 7, 6.6, .5), q('tahta', 'sutun', 16.9, 7.5, .6, 2.5), q('tahta', 'sutun', 20.5, 7.5, .6, 2.5), q('tahta', 'kalas', 18.7, 10, 4.8, .4), q('tahta', 'ucgen', 18.7, 10.4, 3.8, 1.9)],
    duzenek: [{ t: 'gayzer', x: 18.8, y: 0, w: 3.2, h: 13, guc: 70 }, { t: 'kapi', x: 16, y: 3.1, w: .7, h: 6.2, id: 1 }, { t: 'dugme', x: 22.55, y: 1.6, a: 0, r: 1.5, id: 1 }, { t: 'kaydirak', x: 26.6, y: 6.2, r: 5.3, a0: -90, a1: 25, kal: .9 }],
    kamera: { sag: 33.6 }, zayif: [18.7, 11], cozum: [{ aci: 51, guc: .95 }, { aci: 6, guc: .9 }]
  });
})();
