/* Dünya 11 — Lunapark (51–55): dönme dolap ve çanlı güç kulesi. Sahibi: bolum11. Düzenek ölçüleri: duz11.js.
   b(malzeme, biçim, x, ALT kenar, en, boy, ek) · K = kıpırdamaz · f = yerdeki/kuledeki fil · fd = dolaptaki fil [düzenek sırası, kabin] */
(function () {
  'use strict';
  const L = MV.bolumler = MV.bolumler || [], T = 'tahta', P = 'tas', J = 'jole', K = { sabit: 1 };
  const b = (m, bicim, x, alt, w, h, ek) => Object.assign({ m, b: bicim, x, y: +(alt + (h || w) / 2).toFixed(3), w, h: h || w }, ek);
  const f = (x, y) => ({ tur: 'fil', x, y }), fd = (d, k) => ({ tur: 'fil', x: 0, y: 0, dolap: [d, k] });
  const B = (no, o) => L.push(Object.assign({ no, dunya: 11, biyom: 'lunapark', ucus: 3, duzenek: [], soz: 'b' + no }, o));

  /* 51 — koca dönme dolap */
  B(51, {
    fikir: 'Dönme dolap sen uçarken döner: filin şimdi durduğu yere değil, az sonra varacağı yere uç; bilet kapısını da devir.', ucus: 4,
    arkadas: [fd(0, 1), fd(0, 5), f(13, 4.6)], yildiz: [[7, 7], [21.4, 7.8], [28.4, 6]],
    blok: [b(T, 'sutun', 11.6, 0, .6, 3.2), b(T, 'sutun', 14.4, 0, .6, 3.2), b(T, 'kalas', 13, 3.2, 4.4, .5), b(T, 'kemer', 13, 3.7, 3.4, 2.6), b(J, 'top', 13, 6.3, 1.7), b('bulut', 'top', 11.5, 6.3, 1), b('bulut', 'top', 14.5, 6.3, 1)],
    duzenek: [{ t: 'dolap', x: 21.4, y: 7.8, r: 4.6, n: 6, hiz: 12, a0: 90 }], zayif: [11.6, 2.6], cozum: [{ aci: 32, guc: 1 }, { aci: 57, guc: .9 }, { aci: 15, guc: 1 }]
  });

  /* 52 — sakız makinesi */
  B(52, {
    fikir: 'Sakız makinesinin altındaki file yol yok: yastığa yukarıdan sertçe in, çan çalsın, makinenin kapağı açılıp toplar dökülsün.', ucus: 4,
    arkadas: [f(22, 2.1), f(22, 10.4)], yildiz: [[7, 9], [13.2, 5], [22, 15.8]],
    blok: [b(P, 'sutun', 19.5, 0, .9, 9, K), b(P, 'sutun', 24.5, 0, .9, 9, K),
      b(J, 'top', 20.65, 5.6, 1.4), b(P, 'top', 22.1, 5.6, 1.4), b(J, 'top', 23.4, 5.99, 1.3), b(P, 'top', 21.38, 6.79, 1.3), b(J, 'top', 22.61, 7, 1.2),
      b(T, 'kalas', 22, 9, 6.4, .5), b(T, 'sutun', 20, 9.5, .6, 2.8), b(T, 'sutun', 24, 9.5, .6, 2.8), b(T, 'kalas', 22, 12.3, 5, .4), b(J, 'top', 22, 12.7, 2),
      b(T, 'kutu', 22, 0, 2.4, 1.2)],
    duzenek: [{ t: 'cekic', x: 15.6, y: 0, w: 3.6, boy: 7.5, id: 1, esik: 12 }, { t: 'kapi', x: 22, y: 5.4, w: 4.1, h: .4, dx: 5, id: 1 }], zayif: [13.6, .8], cozum: [{ aci: 47, guc: .7 }, { aci: 42, guc: 1 }], cozum3: [{ aci: 47, guc: .7 }, { aci: 55, guc: 1 }, { aci: 42, guc: 1 }]
  });

  /* 53 — dolap ip kesiyor + patlamış mısır arabası */
  B(53, {
    fikir: 'Dolap döndükçe kabini vincin ipine yaklaşır ve koparır: uzun uçarsan dolap da uzun döner. Mısır arabasındaki file ayrıca uç.', ucus: 4,
    arkadas: [fd(0, 1), f(22, .9), f(28.5, 3.4)], yildiz: [[7, 9], [16.4, 15.4], [25.2, 5]],
    blok: [b(P, 'sutun', 20.5, 0, .7, 2.8, K), b(P, 'sutun', 23.5, 0, .7, 2.8, K), b('buz', 'kalas', 22, 2.8, 3.8, .35),
      b(T, 'kalas', 28.5, 1.1, 4.6, .5, { saglam: 1 }), b(T, 'tekerlek', 27.1, 0, 1.4, 1.4, { bag: 3 }), b(T, 'tekerlek', 29.9, 0, 1.4, 1.4, { bag: 3 }),
      b(T, 'kutu', 28.5, 1.6, 3, .9), b(T, 'sutun', 27, 2.5, .4, 2.4), b(T, 'sutun', 30, 2.5, .4, 2.4), b(T, 'kalas', 28.5, 4.9, 4, .4),
      b('bulut', 'top', 27.6, 5.3, 1.2), b('bulut', 'top', 28.8, 5.3, 1.2), b('bulut', 'top', 30, 5.3, 1.1)],
    duzenek: [{ t: 'dolap', x: 16.4, y: 9.4, r: 4.4, n: 4, hiz: -14, a0: 140 }, { t: 'ip', x: 21.6, y: 14.5, boy: 7.2, m: P, b: 'top', w: 1.9 }], zayif: [21.6, 11], cozum: [{ aci: 78, guc: .94 }, { aci: 36, guc: .86 }], cozum3: [{ aci: 47, guc: .68 }, { aci: 54, guc: .97 }, { aci: 39, guc: .87 }]
  });

  /* 54 — atlıkarınca */
  B(54, {
    fikir: 'Atlıkarıncanın damı ortadaki direkte durur: halkadan gir, yastığın tam üstünden çık; çan çalınca direk iner, dam yere oturur.', ucus: 4,
    arkadas: [f(18, 2.1), f(23, 2.1), f(15.2, 4.9)], yildiz: [[8.5, 9.4], [15, 12], [20.5, 10.6]],
    blok: [b(P, 'sutun', 15.2, 0, 1.4, 4, K), b(T, 'kutu', 18, 0, 1.8, 1.2), b(T, 'kutu', 23, 0, 1.8, 1.2),
      b(P, 'kalas', 20.5, 5, 8.6, .5), b(J, 'kutu', 17.2, 5.5, 1), b(J, 'kutu', 23.8, 5.5, 1), b(T, 'kalas', 20.5, 5.5, 5, .7), b(T, 'ucgen', 20.5, 6.2, 5.6, 2.8)],
    duzenek: [{ t: 'cekic', x: 30, y: 0, w: 3.2, boy: 7, id: 1 }, { t: 'kapi', x: 20.5, y: 2.5, w: 1.4, h: 5, id: 1 }, { t: 'portal', x: 8.5, y: 9.4, a: 0, x2: 27.9, y2: 8, a2: -90, r: 1.5 }], zayif: [27.9, .8], cozum: [{ aci: 42, guc: 1 }, { aci: 19, guc: 1 }], cozum3: [{ aci: 72, guc: .9 }, { aci: 47, guc: 1 }, { aci: 42, guc: .9 }]
  });

  /* 55 — lunapark kulesi */
  B(55, {
    fikir: 'Lunapark kulesi: taş şato iki kapının üstünde durur; çan çalınca kapılar iner, şato asansör gibi aşağı oturur. Dolaptakiler için iyi zamanla.', ucus: 5,
    arkadas: [fd(1, 1), fd(1, 0), f(27.5, .9), f(27.5, 5.4)], yildiz: [[5, 9.4], [17.6, 7.4], [27.5, 14.6]],
    blok: [b(P, 'kalas', 27.5, 4, 5.8, .5), b(P, 'sutun', 25.5, 4.5, .8, 3), b(P, 'sutun', 29.5, 4.5, .8, 3), b(P, 'kalas', 27.5, 7.5, 5.8, .5),
      b(P, 'kutu', 25.2, 8, 1.1, 1.1), b(P, 'kutu', 29.8, 8, 1.1, 1.1), b(T, 'ucgen', 25.2, 9.1, 1.3, 1.5), b(T, 'ucgen', 29.8, 9.1, 1.3, 1.5), b(T, 'kemer', 27.5, 8, 2.8, 2.6), b(J, 'top', 27.5, 8, 1.3), b(T, 'ucgen', 27.5, 10.6, 3.4, 2.4)],
    duzenek: [{ t: 'cekic', x: 10.6, y: 0, w: 3.6, boy: 4.4, id: 1, esik: 10 }, { t: 'dolap', x: 17.6, y: 7.4, r: 3.8, n: 6, hiz: 10, a0: 90 }, { t: 'kapi', x: 25.3, y: 2, w: .9, h: 4, id: 1 }, { t: 'kapi', x: 29.7, y: 2, w: .9, h: 4, id: 1 }], zayif: [8.6, .8], cozum: [{ aci: 67, guc: .8 }, { aci: -5, guc: .75 }], cozum3: [{ aci: 37, guc: .8 }, { aci: 52, guc: 1 }, { aci: 29, guc: .95 }]
  });
})();
