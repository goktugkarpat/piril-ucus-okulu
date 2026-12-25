/* Dünya 8 · deniz (su altı) · bölüm 36–40: kabarcık asansörü, gülen balina, taş köprü, iki kabarcık, deniz kalesi. Fiziği duz8.js. Sahibi: bolum8. */
(function () {
  'use strict';
  /* q: x ortası ve ALT kenarı verilir */
  const q = (m, b, x, alt, w, h, ek) => Object.assign({ m, b, x, y: +(alt + (h || w) / 2).toFixed(3), w, h: h || w }, ek), S = { sabit: 1 }, A = (x, y) => ({ tur: 'ahtapot', x, y });
  const G = (no, v) => (MV.bolumler = MV.bolumler || []).push(Object.assign({ no, dunya: 8, biyom: 'deniz', ucus: 3, soz: 'b' + no }, v));

  /* 36 · KABARCIK ASANSÖRÜ: batık geminin gözcü sepeti */
  G(36, { ucus: 2,
    fikir: 'Kocaman kabarcığa gir: seni batık geminin direğindeki sepete çıkarsın; oradaki yuvarlak taş da güverteyi kırsın.',
    arkadas: [A(15.6, 9.3), A(21, .9)], yildiz: [[6, 5.5], [11.4, 11.6], [24.8, 7.4]], zayif: [11, 6.4],
    blok: [
      q('tas', 'sutun', 16, 0, 1, 8, S), q('buz', 'kalas', 16.6, 8, 4.6, .4, S), q('tas', 'top', 17.6, 8.4, 1.5, 1.5),
      q('tahta', 'sutun', 18.4, 0, .8, 3.4), q('tahta', 'sutun', 23.6, 0, .8, 3.4), q('buz', 'kalas', 21, 3.4, 6.4, .45),
      q('tahta', 'kutu', 22.6, 3.85, 1.4, 1.4), q('tahta', 'kutu', 24, 3.85, 1.4, 1.4), q('tahta', 'ucgen', 23.3, 5.25, 2.8, 1.5)],
    duzenek: [{ t: 'kabarcik', x: 11.4, y: 6.8, r: 1.8, yuk: 6.2 }], cozum: [{ aci: 35, guc: .8 }], cozum3: [{ aci: 29, guc: .63 }, { aci: 49, guc: .83 }]
  });

  /* 37 · GÜLEN BALİNA: kayanın arkasındaki mercan kulesi */
  G(37, {
    fikir: 'Yüksek kayanın arkasını göremiyorsun ama balina görüyor: ağzına uç, seni tepesinden kayanın üstünden aşırsın.',
    arkadas: [A(21.5, 9.7), A(26.6, .9)], yildiz: [[6, 4], [16.5, 14], [24, 12]], zayif: [11.5, 2.4],
    blok: [
      q('tas', 'sutun', 17.8, 0, 1.4, 11, S),
      q('jole', 'kutu', 21.5, 0, 2.4, 2), q('tahta', 'kalas', 21.5, 2, 3.2, .4), q('jole', 'kutu', 21.5, 2.4, 2.2, 1.8), q('tahta', 'kalas', 21.5, 4.2, 3.2, .4), q('jole', 'kutu', 21.5, 4.6, 2, 1.7), q('tahta', 'kalas', 21.5, 6.3, 3, .4), q('jole', 'kutu', 21.5, 6.7, 1.8, 1.6), q('tahta', 'kalas', 21.5, 8.3, 3.4, .45),
      q('buz', 'sutun', 25, 0, .6, 2.6), q('buz', 'sutun', 28.2, 0, .6, 2.6), q('buz', 'kalas', 26.6, 2.6, 4.4, .4), q('buz', 'ucgen', 26.6, 3, 3, 1.5)],
    duzenek: [{ t: 'balina', x: 13, y: 2.4, w: 6, h: 3.8, a: 73, guc: 19 }], cozum: [{ aci: 5, guc: .8 }], cozum3: [{ aci: 50, guc: .92 }, { aci: 5, guc: .73 }]
  });

  /* 38 · İNCİ KÖPRÜSÜ */
  G(38, { ucus: 2,
    fikir: 'Ayakta duran uzun taş devrilince köprü olur; arkasındaki yuvarlak taş da köprüden karşı eve yuvarlansın. Yukarıdaki arkadaşa kabarcık götürür.',
    arkadas: [A(24.4, 2.9), A(12.4, 13.3)], yildiz: [[8, 8.6], [8.6, 13.5], [5, 1.7]], zayif: [15.4, 9],
    blok: [
      q('tas', 'kutu', 12.7, 0, 4.4, 5.9, S), q('tas', 'kutu', 16.1, 0, 2.4, 3.3, S), q('tas', 'kutu', 16.75, 3.3, 1.1, .4, S), q('tas', 'kutu', 24.8, 0, 8, 2, S), q('tas', 'sutun', 15.5, 3.3, 1.1, 7.6),
      q('tas', 'top', 13.82, 6.17, 2.2, 2.2),
      q('buz', 'sutun', 23, 2, .4, 2.8), q('buz', 'sutun', 25.8, 2, .5, 2.8), q('buz', 'kalas', 24.4, 4.8, 4.4, .45), q('tahta', 'ucgen', 24.4, 5.25, 3.4, 1.7),
      q('tas', 'kalas', 12.7, 11.9, 3, .5, { sabit: 1, sus: 'bulut' })],
    duzenek: [{ t: 'buzpist', x: 12.7, y: 6.1, w: 4.5, h: .5, a: -10 }, { t: 'kabarcik', x: 8.6, y: 3, r: 1.5, yuk: 12.2, uyandir: 1 }], cozum: [{ aci: 42, guc: .9 }, { aci: 5, guc: .8 }], cozum3: [{ aci: 42, guc: .9 }, { aci: -7, guc: .8 }]
  });

  /* 39 · İKİ KABARCIK */
  G(39, { ucus: 2,
    fikir: 'İki kabarcık, iki pencere: hangisi seni hangi odaya çıkarır?',
    arkadas: [A(17.6, 5.4), A(22, .9)], yildiz: [[6, 3.5], [11.6, 11.4], [19, 6.5]], zayif: [11.6, 8.6],
    blok: [
      q('tas', 'sutun', 15.3, 0, 1, 4, S), q('tas', 'kalas', 17.6, 4, 5.6, .5, S), q('tas', 'sutun', 19.9, 4.5, 1, 4, S), q('tas', 'sutun', 15.3, 7.7, 1, .9, S), q('buz', 'kalas', 17.6, 8.5, 5.6, .5, S),
      q('tas', 'top', 17.6, 9, 1.6, 1.6),
      q('tas', 'sutun', 20.1, 0, .8, 3, S), q('tas', 'sutun', 24.2, 0, .8, 3, S), q('buz', 'kalas', 22.3, 3, 5, .4)],
    duzenek: [{ t: 'kabarcik', x: 12, y: 2.4, r: 1.4, yuk: 4.4 }, { t: 'kabarcik', x: 11.6, y: 8.7, r: 1.4, yuk: 4 }], cozum: [{ aci: 45, guc: .8 }, { aci: 5, guc: .8 }], cozum3: [{ aci: 23, guc: .9 }, { aci: 70, guc: .78 }]
  });

  /* 40 · DENİZ KALESİ */
  G(40, {
    ucus: 3, fikir: 'Deniz kalesi: balina seni kabarcığa, kabarcık seni yüksek kulenin tepesine götürür; arkadaki kuleye de yukarıdan in.',
    arkadas: [A(17.4, 9.2), A(22, .9), A(22, 5.2), A(27.5, 6.5)], yildiz: [[6, 4], [13.2, 12.6], [25, 11]], zayif: [11.5, 2.4],
    blok: [q('tas', 'sutun', 17.8, 0, 2.6, 7.8, S), q('buz', 'kalas', 17.9, 7.8, 4, .5, S), q('tas', 'sutun', 16.2, 8.3, .5, 1.9, S), q('tas', 'sutun', 19.4, 8.3, 1, 3.2),
      q('tahta', 'sutun', 20, 0, .7, 3.6), q('tahta', 'sutun', 24, 0, .7, 3.6), q('buz', 'kalas', 22, 3.6, 5, .5), q('buz', 'sutun', 20.4, 4.1, .6, 2.6), q('buz', 'sutun', 23.6, 4.1, .6, 2.6), q('buz', 'kalas', 22, 6.7, 4.4, .45),
      q('tas', 'sutun', 27.5, 0, 2.6, 5.2, S), q('buz', 'kalas', 27.5, 5.2, 3.8, .4, S), q('buz', 'sutun', 26.1, 5.6, .5, 2.4), q('buz', 'sutun', 28.9, 5.6, .5, 2.4), q('buz', 'kalas', 27.5, 8, 3.8, .4), q('buz', 'ucgen', 27.5, 8.4, 2.4, 1.5)],
    duzenek: [{ t: 'balina', x: 12.4, y: 2.4, w: 6, h: 3.8, a: 90, guc: 15 }, { t: 'kabarcik', x: 13.2, y: 8.6, r: 1.5, yuk: 5 }], cozum: [{ aci: 5, guc: .92 }, { aci: 66, guc: .96 }]
  });
})();
