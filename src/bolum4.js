/* Dünya 4 — Şeker diyarı (16–20): jöle, mantar, balon. Sahibi: bolum4.
   'bulut' burada pamuk şekerdir: jölenin aksine sekip durmaz, atışlar arası bekleme kısa kalır. */
(function () {
  'use strict';
  const L = MV.bolumler = MV.bolumler || [], Y = 'ayicik';
  const b = (m, b, x, y, w, h, ek) => Object.assign({ m, b, x, y, w, h: h || w }, ek), S = { sabit: 1 }, a = (x, y) => ({ tur: Y, x, y });
  const balon = (bag, x, y, w, kaldir, bx, by) => ({ m: 'balon', b: 'top', x, y, w, bag, kaldir, bx, by });
  const ekle = o => L.push(Object.assign({ dunya: 4, biyom: 'seker', ucus: 3, duzenek: [] }, o));

  ekle({ no: 16, ucus: 3, fikir: 'Doğum günü pastası: öndeki jöle duvar alçak uçuşu geri sektirir; üst kat kaygan şekerin üstünde, yukarıdan gelip it, kaysın.', soz: 'ip_jole',
    arkadas: [a(20, .9), a(20, 4)], yildiz: [[10, 10.6], [20, 10.4], [25.5, 3]],
    blok: [b('jole', 'kutu', 17.4, 1.3, 1.4, 2.6), b('jole', 'kutu', 22.6, 1.3, 1.4, 2.6), b('tahta', 'kalas', 20, 2.85, 8.4, .5),
      b('tahta', 'sutun', 17.8, 4.4, .6, 2.6), b('tahta', 'sutun', 22.2, 4.4, .6, 2.6), b('buz', 'kalas', 20, 5.95, 6.6, .5, { saglam: 1 }),
      b('bulut', 'kutu', 20, 7, 4, 1.6), b('bulut', 'ucgen', 20, 8.5, 2.6, 1.4), b('jole', 'sutun', 10.5, 1.8, 1.5, 3.6, S)],
    zayif: [17.8, 5], cozum: [{ aci: 60, guc: .72 }, { aci: 37, guc: .65 }, { aci: 64, guc: .76 }], cozum3: [{ aci: 50, guc: .81 }, { aci: 25, guc: .96 }, { aci: 66, guc: .88 }] });

  /* uçan ev: pamuk şekerden sepet (ters kemer) + çatı. Hafif olduğu için havada salınması çabuk diner; balonlar evi tam ağırlığı kadar kaldırır, biri patlayınca iner. */
  const evler = [[15, 4.2], [21, 9.4], [27.5, 5]], K = (.16 * (6.24 + 2.72) + .7125) / 2 * 1.013;
  ekle({ no: 17, ucus: 2, fikir: 'Uçan evler: ev kapalı ama ipleri balonda; kayanın üstünden aş, balonu patlat, ev yere insin.', soz: 'ip_balon',
    arkadas: evler.map(e => a(e[0], e[1])), yildiz: [[8, 9], [21, 15.4], [27.5, 12]],
    blok: [...evler.map(e => b('bulut', 'kemer', e[0], e[1], 4, 3, { a: 180, saglam: 1 })), ...evler.map(e => b('bulut', 'ucgen', e[0], e[1] + 2.3, 3.4, 1.6)),
      ...evler.flatMap((e, i) => [-1, 1].map(k => balon(i, e[0] + 1.85 * k, e[1] + 4.4, 1.9, K, -1.85 * k, -1.5))), b('tas', 'sutun', 11.2, 2.6, 1.2, 5.2, S)],
    zayif: [21, 13.8], cozum: [{ aci: 54, guc: .9 }, { aci: 42, guc: .69 }], cozum3: [{ aci: 51, guc: .99 }, { aci: 39, guc: .92 }] });

  ekle({ no: 18, fikir: 'Taş evin kapısı arkada: üstünden aş, mantara çarp, geri sekerek içeri gir; damdaki şeker kulübesini de devir.', soz: 'ip_mantar', ucus: 3,
    arkadas: [a(18, .9), a(15.9, 6.5)], yildiz: [[8, 9], [19, 11.4], [22, 3]],
    blok: [b('tas', 'sutun', 14.6, 2.5, 1.2, 5, S), b('tas', 'kalas', 17.4, 5.3, 7, .6, S), b('tas', 'kutu', 20.4, 4.45, 1, 1.1, { sabit: 1, sus: 'aski', susK: .6 }),
      b('tahta', 'sutun', 14.4, 6.7, .5, 2.2), b('tahta', 'sutun', 17.4, 6.7, .5, 2.2), b('tahta', 'kalas', 15.9, 8, 4.2, .4),
      b('bulut', 'kutu', 15.1, 8.8, 1.2, 1.2), b('bulut', 'kutu', 16.7, 8.8, 1.2, 1.2), b('bulut', 'ucgen', 15.9, 10, 2.8, 1.2)],
    duzenek: [{ t: 'mantar', x: 26.5, y: 2.3, w: 4.4, a: 72, guc: 16 }],
    zayif: [26, 3], cozum: [{ aci: 69, guc: .91 }, { aci: 52, guc: .8 }, { aci: 27, guc: 1 }] });

  ekle({ no: 19, fikir: 'Tahterevalli makinesi: balonu patlat, taş düşsün, öbür uçtaki arkadaş yukarı fırlasın.', soz: 'ip_tahterevalli',
    arkadas: [a(15.6, 1.75), a(27.6, 5.9)], yildiz: [[8, 9], [21.6, 14.3], [27.6, 9]],
    blok: [b('tas', 'sutun', 13.6, 3.2, .8, 6.4, S), b('tas', 'sutun', 17.6, 4.7, .8, 3.4, { sabit: 1, sus: 'aski', susK: .6 }), b('tas', 'kalas', 15.6, 6.7, 5.6, .6, S),
      b('tas', 'kutu', 21.6, 8.6, 1.5, 1.5), balon(3, 20.53, 12, 2, 3.077, -.7), balon(3, 22.67, 12, 2, 3.077, .7), b('jole', 'ucgen', 15.6, 8, 4.2, 2),
      b('jole', 'kutu', 27.6, .9, 2.2, 1.8), b('jole', 'kutu', 27.6, 2.7, 2, 1.8), b('tahta', 'kalas', 27.6, 3.85, 3, .5), b('jole', 'kutu', 27.6, 4.5, 1.6, .8)],
    duzenek: [{ t: 'tahterevalli', x: 18.6, y: 1.4, w: 8 }],
    zayif: [21.6, 11.8], cozum: [{ aci: 51, guc: .95 }, { aci: 51, guc: .85 }] });

  ekle({ no: 20, fikir: 'Büyük şeker şatosu: ince jöle ayaklar koca taş katı taşıyor; taş katı devir, katlar üst üste insin; arkadaki jöle yığınına ayrıca uç.', ucus: 3,
    arkadas: [a(15, .9), a(20, 4.6), a(20, 8.1), a(28.6, 4.3)], yildiz: [[8, 9], [20, 15.4], [25, 9.5]],
    blok: [...[13.4, 16.6, 18.1, 21.9].map(x => b('jole', 'sutun', x, 1.6, 1.2, 3.2)), b('tahta', 'kalas', 15, 3.45, 4.4, .5), b('tahta', 'kalas', 20, 3.45, 5.2, .5),
      b('tahta', 'sutun', 18.4, 5.2, .6, 3), b('tahta', 'sutun', 21.6, 5.2, .6, 3), b('tahta', 'kalas', 20, 6.95, 5, .5),
      b('tahta', 'sutun', 18.6, 8.6, .6, 2.8), b('tahta', 'sutun', 21.4, 8.6, .6, 2.8), b('tas', 'kalas', 20, 10.25, 4.8, .5), b('jole', 'kutu', 20, 11.2, 2.6, 1.4), b('bulut', 'ucgen', 20, 12.7, 2.8, 1.6),
      b('bulut', 'kutu', 14.2, 4.4, 1.4, 1.4), b('bulut', 'kutu', 15.8, 4.4, 1.4, 1.4), b('bulut', 'ucgen', 15, 5.8, 3, 1.4), b('jole', 'kutu', 28.6, .9, 2.4, 1.8), b('jole', 'kutu', 28.6, 2.6, 2, 1.6)],
    zayif: [18.1, 2.4], cozum: [{ aci: 41, guc: .8 }, { aci: 63, guc: .94 }, { aci: 8, guc: .87 }] });
})();
