/* Dünya 6 · gök (bulut şatosu) · bölüm 26–30. Sahibi: bolum6. Kule kurma kılavuzu: MOTOR.md */
(function () {
  'use strict';
  const B = (m, b, x, y, w, h, ek) => Object.assign({ m, b, x, y, w, h: h || w }, ek), S = { sabit: 1 }, T = (x, y) => ({ tur: 'tavsan', x, y });
  const G = (no, v) => (MV.bolumler = MV.bolumler || []).push(Object.assign({ no, dunya: 6, biyom: 'gok', ucus: 3, soz: 'b' + no }, v));

  /* 26 · GÖK FENERİ */
  G(26, {
    ucus: 2,
    fikir: 'Gök fenerinin önü kaya, ince ayağı arkada: gökkuşağı halkasından girip arkadan gel, ayağa vur, bütün kat yana insin.',
    arkadas: [T(19.4, .9), T(19.4, 7.9)], yildiz: [[9, 5], [24.6, 3.4], [13.5, 11.5]],
    blok: [B('tas', 'sutun', 12.8, 2.8, 1.3, 5.6, S), B('tas', 'sutun', 16.8, 1.6, 1, 3.2, S), B('tas', 'sutun', 21.9, 1.6, .4, 3.2), B('tas', 'kalas', 19.4, 3.45, 6.8, .5),
      B('tahta', 'sutun', 17.4, 5.1, .6, 2.8), B('tahta', 'sutun', 21.4, 5.1, .6, 2.8), B('bulut', 'kutu', 19.4, 4.6, 2, 1.8), B('tahta', 'kalas', 19.4, 6.75, 5.6, .5),
      B('tahta', 'sutun', 18, 8.2, .5, 2.4), B('tahta', 'sutun', 20.8, 8.2, .5, 2.4), B('tas', 'kalas', 19.4, 9.6, 4.4, .4), B('bulut', 'kutu', 18.5, 10.5, 1.4, 1.4), B('bulut', 'kutu', 20.3, 10.5, 1.4, 1.4), B('bulut', 'ucgen', 19.4, 12, 3.4, 1.6)],
    duzenek: [{ t: 'portal', x: 9, y: 5, a: 0, x2: 27, y2: 3.4, a2: 180, r: 2.4 }], kamera: { sag: 29.2 }, zayif: [21.9, 1.6], cozum: [{ aci: 17, guc: .95 }], cozum3: [{ aci: 64, guc: .77 }, { aci: 22, guc: .98 }]
  });

  /* 27 · BALONLU EV */
  G(27, {
    ucus: 2, fikir: 'Balonlarla göğe kalkmış ev: balonları patlat, ev aşağı insin, buz çatının altındaki tavşan da kurtulsun.',
    arkadas: [T(20, 8.6), T(20, .9)], yildiz: [[10, 11], [20, 16.4], [26.5, 6]],
    blok: [B('tas', 'kalas', 20, 7.4, 7.2, .6), B('tas', 'kemer', 20, 9.3, 4.6, 3.2), B('tahta', 'ucgen', 20, 11.8, 5.2, 1.8),
      B('balon', 'top', 17.42, 14.5, 1.8, 0, { bag: 0, bx: -2.58, by: .3, kaldir: 15 }), B('balon', 'top', 22.58, 14.5, 1.8, 0, { bag: 0, bx: 2.58, by: .3, kaldir: 15 }), B('balon', 'top', 16.56, 12.4, 1.6, 0, { bag: 0, bx: -3.44, by: .3, kaldir: 13 }), B('balon', 'top', 23.44, 12.4, 1.6, 0, { bag: 0, bx: 3.44, by: .3, kaldir: 13 }),
      B('tas', 'sutun', 17.4, 1.5, 1, 3, S), B('tas', 'sutun', 22.6, 1.5, 1, 3, S), B('buz', 'kalas', 20, 3.2, 6.2, .4), B('buz', 'kalas', 20, 3.62, 5.4, .44)],
    duzenek: [{ t: 'ip', x: 16.4, y: 3.6, blok: 0, ox: -3.2, oy: -.3, kopar: false }, { t: 'ip', x: 23.6, y: 3.6, blok: 0, ox: 3.2, oy: -.3, kopar: false }], cozum: [{ aci: 43, guc: 1 }], cozum3: [{ aci: 59, guc: .71 }, { aci: 67, guc: 1 }]
  });

  /* 28 · SAAT KULESİ */
  G(28, {
    fikir: 'Saat kulesinin ağır saati ipte asılı: ipi kopar, saat bütün katları kırıp aşağı insin; bir uçuş da arkadaki balkona.',
    arkadas: [T(20, 7.7), T(20, 4.3), T(20, .9), T(25.2, 6.5)], yildiz: [[12, 13.6], [20, 13.6], [27.2, 9.5]],
    blok: [B('tas', 'sutun', 17.6, 1.55, 1, 3.1, S), B('tas', 'sutun', 22.4, 1.55, 1, 3.1, S), B('buz', 'kalas', 20, 3.25, 5.6, .3),
      B('tas', 'sutun', 17.6, 4.95, 1, 3.1, { sabit: 1, sus: 'kelepce', susL: [[0, -1.7], [0, 1.7], [4.8, -1.7], [4.8, 1.7]] }), B('tas', 'sutun', 22.4, 4.95, 1, 3.1, S), B('buz', 'kalas', 20, 6.65, 5.6, .3),
      B('tas', 'sutun', 17.6, 8.35, 1, 3.1, S), B('tas', 'sutun', 22.4, 8.35, 1, 3.1, S), B('tahta', 'ucgen', 17.6, 10.6, 1.5, 1.4), B('tahta', 'ucgen', 22.4, 10.6, 1.5, 1.4), B('tas', 'sutun', 25.4, 2.6, .9, 5.2, S), B('tahta', 'kalas', 25.4, 5.4, 3, .4)],
    duzenek: [{ t: 'ip', x: 20, y: 15.5, boy: 3.4, m: 'tas', b: 'tekerlek', w: 2.6 }], cozum: [{ aci: 50, guc: .938 }, { aci: 42, guc: .9 }]
  });

  /* 29 · BULUT TRENİ */
  G(29, {
    fikir: 'Bulut trenini tutan kapıyı adacıktaki düğme açar: tren köprüden kayıp buz çatılı durağa insin.',
    arkadas: [T(17.6, 9.45), T(26.6, .9), T(13.2, 13.4)], yildiz: [[7, 10], [18.5, 13.6], [27.5, 8]],
    blok: [B('tas', 'kemer', 15.6, 3.1, 4.4, 6.2, S), B('tas', 'kemer', 20.4, 2.75, 4.4, 5.5, S),
      B('tahta', 'kalas', 19.11, 7.9, 6, .5, { a: -8.6, saglam: 1 }), B('tahta', 'tekerlek', 17.1, 7.43, 1.3, 0, { bag: 2 }), B('tahta', 'tekerlek', 21.09, 6.87, 1.3, 0, { bag: 2 }),
      B('tas', 'kutu', 13.2, 12.2, 3, .6, { sabit: 1, sus: 'bulut' }), B('tahta', 'kemer', 17.86, 9.68, 3.3, 2.7, { a: -8.6 }), B('tahta', 'sutun', 21, 8.87, .8, 1.9, { a: -8.6 }), B('bulut', 'kutu', 21.23, 10.4, 1.6, 1.2, { a: -8.6 }), B('tas', 'sutun', 24.6, 1.2, .9, 2.4, S), B('tas', 'sutun', 28.6, 1.2, .9, 2.4, S), B('buz', 'kalas', 26.6, 2.56, 4.9, .3)],
    duzenek: [{ t: 'buzpist', x: 18, y: 6.4, w: 10.4, h: .5, a: -8 }, { t: 'kapi', x: 22.4, y: 7.3, w: .6, h: 2.6, id: 1 }, { t: 'dugme', x: 14.8, y: 13.6, a: 180, r: 1.1, id: 1 }], cozum: [{ aci: 64, guc: .84 }], cozum3: [{ aci: 64, guc: .9 }, { aci: 59, guc: .94 }, { aci: 59, guc: .86 }]
  });

  /* 30 · GÖKKUŞAĞI ŞATOSU */
  G(30, {
    fikir: 'Büyük şato: ön kuleyi devir, tepedeki asılı taşı düşür; duvarın arkasındaki salıncağa yalnız halkadan geçilir. Hangi uçuş nereye?',
    ucus: 4, arkadas: [{ tur: 'kuzu', x: 15, y: 4.6 }, { tur: 'kaplumbaga', x: 23, y: 5.4 }, T(23, 12.2), { tur: 'penguen', x: 31, y: 6.1 }], yildiz: [[10, 12.5], [23, 16.3], [33.4, 8.3]],
    blok: [B('tahta', 'sutun', 13.2, 1.6, .7, 3.2), B('tahta', 'sutun', 16.8, 1.6, .7, 3.2), B('tahta', 'kalas', 15, 3.45, 5, .5), B('tahta', 'sutun', 13.2, 5.1, .7, 2.8), B('tahta', 'sutun', 16.8, 5.1, .7, 2.8), B('tahta', 'kalas', 15, 6.75, 5, .5), B('tahta', 'ucgen', 15, 8.1, 4.4, 2.2),
      B('tahta', 'sutun', 20.8, 2, .7, 4), B('tahta', 'sutun', 25.2, 2, .7, 4), B('tas', 'kalas', 23, 4.25, 6, .5), B('tahta', 'sutun', 20.8, 6, .7, 3), B('tahta', 'sutun', 25.2, 6, .7, 3), B('tahta', 'kalas', 23, 7.75, 6, .5), B('tahta', 'sutun', 21, 9.4, .7, 2.8), B('tahta', 'sutun', 25, 9.4, .7, 2.8), B('buz', 'kalas', 23, 11.05, 5.4, .5), B('tahta', 'ucgen', 20.9, 11.85, 1.1, 1.1), B('tahta', 'ucgen', 25.1, 11.85, 1.1, 1.1),
      B('tas', 'sutun', 19.2, 2, 1.1, 4, S), B('tas', 'sutun', 28, 4.4, 1, 8.8, S)],
    duzenek: [{ t: 'ip', x: 23, y: 18, boy: 2.6, m: 'tas', b: 'kutu', w: 1.7 }, { t: 'salincak', x: 31, y: 9.5, boy: 4.5, w: 3.2 }, { t: 'portal', x: 10, y: 12.5, a: 0, x2: 35, y2: 7.6, a2: 180, r: 1.8 }], kamera: { sag: 36.5 }, cozum: [{ aci: 51, guc: .86 }, { aci: 49, guc: .78 }, { aci: 35, guc: .87 }], cozum3: [{ aci: 38, guc: .91 }, { aci: 56, guc: .82 }, { aci: 61, guc: 1 }, { aci: 35, guc: .89 }]
  });
})();
