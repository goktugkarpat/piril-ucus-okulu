/* Dünya 5 — gece ışıltılı orman (21–25): kapı+düğme, rüzgâr, sıra. Sahibi: bolum5. */
(function () {
  'use strict';
  const B = MV.bolumler = MV.bolumler || [], ek = (m, b, x, y, w, h, o) => Object.assign({ m, b, x, y, w, h: h || w }, o), S = { sabit: 1 }, bay = (x, y) => ({ tur: 'baykus', x, y }), D = (no, o) => B.push(Object.assign({ no, dunya: 5, biyom: 'orman', ucus: 3, soz: 'b' + no }, o));

  /* 21 — kapılı ağaç ev (düzeneği öğretir: düğme tek başına, kapının tam üstündeki balkonda) */
  D(21, {
    ucus: 4, fikir: 'Kapalı evin zili balkonda, kapının tam üstünde: önce zile değ, kapı açılınca dümdüz içeri dal.',
    arkadas: [bay(19.6, .9), bay(20, 5.9)],
    blok: [ek('tas', 'sutun', 23.2, 2.25, .8, 4.5, S), ek('tas', 'kalas', 19.15, 4.75, 9.1, .5, S),
      ek('tahta', 'sutun', 16.9, 6.5, .6, 3), ek('tahta', 'sutun', 22.7, 6.5, .6, 3), ek('tahta', 'kalas', 19.8, 8.25, 7.4, .5), ek('tahta', 'ucgen', 19.8, 9.7, 6, 2.4)],
    duzenek: [{ t: 'kapi', x: 16.6, y: 2.25, w: .7, h: 4.5, id: 0 }, { t: 'dugme', x: 15.3, y: 6.1, a: 180, r: 1.1, id: 0 }],
    yildiz: [[9, 8], [14, 2.2], [24.6, 7]], cozum: [{ aci: 39, guc: .78 }, { aci: 39, guc: .92 }, { aci: 3, guc: .85 }], cozum3: [{ aci: 40, guc: .72 }, { aci: 36, guc: 1 }, { aci: 66, guc: .89 }, { aci: 17, guc: .73 }]
  });
  /* 22 — kaya mağarası, arkadan esen rüzgâr */
  D(22, {
    fikir: 'Kaya duvarın arkasındaki baykuşa önden varılmaz: üstünden aş, rüzgâr seni geri getirsin.', ucus: 4,
    arkadas: [bay(19.4, .9), bay(25.6, 8.1), bay(18.2, 4)],
    blok: [ek('tas', 'sutun', 16.8, 3.1, 1.2, 6.2, S), ek('tas', 'kalas', 18.2, 6.45, 4.4, .5, S),
      ek('tas', 'kalas', 18.3, 2.85, 1.8, .5, S), ek('tas', 'ucgen', 18, 7.35, 4, 1.3, S),
      ek('tahta', 'sutun', 24.4, 1.7, .6, 3.4), ek('tahta', 'sutun', 26.8, 1.7, .6, 3.4), ek('tahta', 'kalas', 25.6, 3.6, 3.6, .4), ek('tahta', 'sutun', 24.6, 5.3, .6, 3), ek('tahta', 'sutun', 26.6, 5.3, .6, 3), ek('tahta', 'kalas', 25.6, 7, 3.6, .4)],
    duzenek: [{ t: 'ruzgar', x: 26, y: 7, w: 12, h: 14, a: 180, guc: 32 }],
    yildiz: [[8, 11], [18.2, 10], [25.6, 10.6]], cozum: [{ aci: 43, guc: 1 }, { aci: 40, guc: .93 }], cozum3: [{ aci: 47, guc: .98 }, { aci: 41, guc: .92 }]
  });
  /* 23 — taş saat kulesi */
  D(23, {
    fikir: 'Taş saat kulesi itmekle yıkılmaz: kuyudaki düğmeye yukarıdan in, altı boşalan kule kendi devrilsin.',
    arkadas: [bay(20, 7.9), bay(27, 5.4)],
    blok: [ek('tas', 'sutun', 21.9, 1.5, 1, 3, S), ek('tas', 'kalas', 20, 3.25, 5, .5),
      ek('tas', 'kemer', 20, 5, 4, 3), ek('tahta', 'tekerlek', 20, 4.6, 2.2), ek('tas', 'kalas', 20, 6.75, 5, .5),
      ek('tas', 'sutun', 18.4, 8.4, .7, 2.8), ek('tas', 'sutun', 21.6, 8.4, .7, 2.8), ek('tas', 'kalas', 20, 10.05, 4.8, .5), ek('tas', 'kutu', 20, 11.05, 3, 1.5), ek('tahta', 'ucgen', 20, 13, 3.8, 2.4),
      ek('tas', 'sutun', 8.3, 2, .8, 4, S), ek('tas', 'sutun', 13, 2, .8, 4, S),
      ek('tahta', 'sutun', 25.8, 2, .6, 4), ek('tahta', 'sutun', 28.2, 2, .6, 4), ek('tahta', 'kalas', 27, 4.25, 3.6, .5)],
    duzenek: [{ t: 'kapi', x: 18.4, y: 1.5, w: 1, h: 3, id: 1 }, { t: 'dugme', x: 10.65, y: .3, a: 90, r: 1.2, id: 1 }],
    yildiz: [[5, 11], [10.6, 4.5], [24.5, 9]], cozum: [{ aci: 70, guc: .65 }, { aci: 50, guc: .9 }, { aci: 55, guc: .85 }]
  });
  /* 24 — yel bacası */
  D(24, {
    fikir: 'Yel bacası: buluttaki düğmeye değ, sonra dümdüz kapıdan gir; içerideki rüzgâr seni üst kata çıkarsın. Damdaki gözcü kulesini de devir.', ucus: 5,
    arkadas: [bay(20, .9), bay(24.2, 7.4), bay(20.2, 12.2)],
    blok: [ek('tas', 'sutun', 21.6, 3, .8, 6, S), ek('tas', 'kalas', 24, 6.25, 5.6, .5, S), ek('tas', 'sutun', 16.9, 7.4, .8, 6.8, { sabit: 1, sus: 'aski', susK: .5 }), ek('tas', 'kalas', 21.6, 11.05, 10.8, .5, S), ek('tas', 'sutun', 26.6, 8.65, .6, 4.3, S),
      ek('bulut', 'kalas', 10.4, 7, 3.6, 1, S), ek('tahta', 'sutun', 18.5, 12.5, .5, 2.4), ek('tahta', 'sutun', 21.9, 12.5, .5, 2.4), ek('tahta', 'kalas', 20.2, 13.9, 4.6, .4),
      ek('tahta', 'kutu', 19.2, 14.7, 1.2, 1.2), ek('tahta', 'kutu', 21.2, 14.7, 1.2, 1.2), ek('tahta', 'ucgen', 20.2, 16, 3.6, 1.4)],
    duzenek: [{ t: 'kapi', x: 16.9, y: 2, w: .7, h: 4, id: 2 }, { t: 'dugme', x: 10.4, y: 8.7, a: 180, r: 1.2, id: 2 }, { t: 'ruzgar', x: 19.5, y: 4.6, w: 9.2, h: 4.4, a: 76, guc: 48 }],
    yildiz: [[14, 13], [19.2, 5], [23.4, 9.4]], kamera: { ust: 17.4 }, zayif: [10.4, 8.7], cozum: [{ aci: 71, guc: .71 }, { aci: -1, guc: .85 }, { aci: 51, guc: .92 }]
  });
  /* 25 — dev baykuş şatosu */
  D(25, {
    fikir: 'Dev şato: arkadaki kırmızı düğme geçidin kapağını, geçitteki yeşil düğme şatonun ayağını çeker.', ucus: 5,
    arkadas: [bay(22.4, 4.9), bay(22.4, 8.7), bay(16, 5.9), bay(28.3, 4.9)],
    blok: [ek('tas', 'kalas', 16.2, 4.75, 5.4, .5, S), ek('tas', 'sutun', 18.6, 2.25, .6, 4.5, S),
      ek('tas', 'sutun', 24.2, 1.75, 1, 3.5, S), ek('tas', 'kalas', 22.4, 3.75, 5, .5),
      ek('tas', 'sutun', 20.6, 5.65, .7, 3.3), ek('tas', 'sutun', 24.2, 5.65, .7, 3.3), ek('tas', 'kalas', 22.4, 7.55, 5, .5), 
      ek('tahta', 'sutun', 20.8, 9.3, .7, 3), ek('tahta', 'sutun', 24, 9.3, .7, 3), ek('tahta', 'kalas', 22.4, 11.05, 5, .5),
      ek('tas', 'ucgen', 20.6, 11.95, 1.3, 1.3), ek('tas', 'ucgen', 24.2, 11.95, 1.3, 1.3), ek('tas', 'kutu', 22.4, 12.05, 1.5, 1.5), ek('tahta', 'ucgen', 22.4, 13.7, 2, 1.8),
      ek('tahta', 'sutun', 14.6, 6.4, .6, 2.8), ek('tahta', 'sutun', 17.4, 6.4, .6, 2.8), ek('tahta', 'kalas', 16, 8.05, 3.8, .5), ek('tahta', 'ucgen', 16, 9.2, 3.4, 1.8),
      ek('tas', 'sutun', 30, 2, 5.2, 4, S)],
    duzenek: [{ t: 'kapi', x: 13.8, y: 2.25, w: .7, h: 4.5, id: 0 }, { t: 'dugme', x: 30.9, y: 4.53, a: 90, r: 1.5, id: 0 }, { t: 'dugme', x: 18, y: 1.5, a: 180, r: 1, id: 3 }, { t: 'kapi', x: 20.6, y: 1.75, w: 1, h: 3.5, id: 3 }],
    yildiz: [[8, 11], [11.5, 2], [27, 11]], cozum: [{ aci: 51, guc: .99 }, { aci: 3, guc: .92 }, { aci: 27, guc: .99 }], cozum3: [{ aci: 50, guc: 1 }, { aci: 34, guc: .51 }, { aci: 56, guc: .95 }, { aci: 28, guc: .98 }]
  });
})();
