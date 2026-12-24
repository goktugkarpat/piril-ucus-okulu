/* Dünya 3 "kar": bölüm 11–15 (buz kırılır · buzda kayılır · kızak iner · zincirleme · büyük buz şatosu). Sahibi: bolum3. */
(function () {
  'use strict';
  /* q: bloğun x'i ve ALT kenarı verilir; merkez hesaplanır */
  const q = (m, b, x, alt, w, h, ek) => Object.assign({ m, b, x, y: +(alt + (h || w) / 2).toFixed(3), w, h: h || w }, ek), S = { sabit: 1 }, P = (x, y) => ({ tur: 'penguen', x, y });
  const ekle = v => MV.bolumler.push(Object.assign({ dunya: 3, biyom: 'kar', ucus: 3 }, v));

  ekle({ no: 11, fikir: 'Buz kırılır: buz evi ve buz feneri delip geçebilirsin.', ucus: 3, soz: 'dus1', zayif: [13.9, 1.8],
    arkadas: [P(17, .9), P(17, 5.1), P(25.6, 8.4)], yildiz: [[9, 8.6], [17, 11.2], [22.3, 1.6]],
    blok: [
      q('buz', 'sutun', 13.9, 0, .9, 3.6), q('buz', 'sutun', 20.1, 0, .9, 3.6), q('tahta', 'kalas', 17, 3.6, 7.6, .6),
      q('buz', 'sutun', 15.1, 4.2, .8, 2.6), q('buz', 'sutun', 18.9, 4.2, .8, 2.6), q('buz', 'kalas', 17, 6.8, 5.2, .55),
      q('buz', 'kutu', 16.2, 7.35, 1.3, 1.1), q('buz', 'kutu', 17.8, 7.35, 1.3, 1.1), q('tas', 'ucgen', 17, 8.45, 2.6, 1.3),
      q('tas', 'sutun', 25.6, 0, 2.2, 6.9, S), q('tas', 'kalas', 25.6, 6.9, 4, .6, S), q('buz', 'sutun', 24.1, 7.5, .6, 2.4), q('buz', 'sutun', 27.1, 7.5, .6, 2.4), q('tahta', 'kalas', 25.6, 9.9, 4.2, .5), q('buz', 'ucgen', 25.6, 10.4, 3, 1.9)],
    duzenek: [], cozum: [{ aci: 0, guc: 1 }, { aci: 45, guc: .9 }] });

  ekle({ no: 12, fikir: 'Buzda kay: köprünün altına kayarak gir, üstündeki treni de it.', ucus: 4, soz: 'ip_buzpist', zayif: [16, 1.5],
    arkadas: [P(22.5, 1.25), P(20, 6.95)], yildiz: [[9.5, 1.2], [10, 8.4], [16.5, 9.4]],
    blok: [
      q('tas', 'kalas', 19.6, 4, 10, .6, S), q('tas', 'sutun', 24, 0, .9, 4, S),
      q('tahta', 'kalas', 21.5, 5.5, 6.6, .55, { saglam: 1 }), q('bulut', 'tekerlek', 19.5, 4.6, 1.5, 1.5, { bag: 2 }), q('bulut', 'tekerlek', 23.5, 4.6, 1.5, 1.5, { bag: 2 }),
      q('tahta', 'kemer', 20, 6.05, 3.2, 2.5, { saglam: 1 }), q('tahta', 'kutu', 23.2, 6.05, 2.7, 1.6), q('tahta', 'sutun', 23.7, 7.65, .8, 1.5)],
    duzenek: [{ t: 'buzpist', x: 14.2, y: .1, w: 18.6, h: .5 }], cozum: [{ aci: 38, guc: .85 }, { aci: 4, guc: .9 }] });

  ekle({ no: 13, fikir: 'Tepedeki kızağı it: kayıp aşağıdaki evin kapısını o açsın; evin damındaki çanlığa da yukarıdan uç.', ucus: 3, soz: 'dus7', zayif: [10.3, 9.8],
    arkadas: [P(11.7, 9.95), P(27, .9), P(27, 4.5)], yildiz: [[6, 9], [18, 7.6], [27, 9.6]],
    blok: [
      q('tas', 'sutun', 9.6, 0, 1, 8, S), q('tas', 'sutun', 13.4, 0, 1, 7.9, S), q('tas', 'sutun', 17.2, 0, 1, 4.4, S),
      q('tahta', 'kalas', 11.5, 8.5, 3.6, .5, { saglam: 1 }), q('tahta', 'kutu', 10.35, 9, 1.2, 1.5), q('tahta', 'ucgen', 12.85, 9, .9, 1, { saglam: 1 }),
      q('buz', 'sutun', 25, 0, .8, 3), q('tas', 'sutun', 29, 0, .8, 3, S), q('tas', 'kalas', 27, 3, 5.4, .6), q('tahta', 'sutun', 25.3, 3.6, .5, 2.5), q('tahta', 'sutun', 28.7, 3.6, .5, 2.5), q('tahta', 'kalas', 27, 6.1, 4.4, .4), q('buz', 'ucgen', 27, 6.5, 3, 1.6)],
    duzenek: [{ t: 'buzpist', x: 11.5, y: 8.25, w: 5, h: .5 }, { t: 'buzpist', x: 17.35, y: 5.05, w: 9.9, h: .5, a: -40 }, { t: 'buzpist', x: 22.7, y: .25, w: 4, h: .5 }], cozum: [{ aci: 72, guc: .93 }, { aci: 54, guc: .92 }, { aci: 48, guc: .89 }] });

  ekle({ no: 14, fikir: 'Zincirleme: ilk taşı devir, sonuncusu saat kulesinin dibine düşsün.', ucus: 3, soz: 'dus2', zayif: [13.6, 7.4],
    arkadas: [P(25.5, .9), P(29.2, 11.9)], yildiz: [[11, 10], [20.5, 12], [26, 4]],
    blok: [
      q('tas', 'kalas', 17.65, 5, 11.8, .7, S), q('tas', 'sutun', 13, 0, 1.2, 5, S), q('tas', 'sutun', 22.6, 0, 1.2, 5, S),
      q('tahta', 'sutun', 13.6, 5.7, .5, 2.2, { saglam: 1 }), q('tahta', 'sutun', 15.3, 5.7, .5, 2.4, { saglam: 1 }), q('tahta', 'sutun', 17.1, 5.7, .5, 2.6, { saglam: 1 }), q('tahta', 'sutun', 19, 5.7, .5, 2.8, { saglam: 1 }), q('tahta', 'sutun', 20.9, 5.7, .5, 3, { saglam: 1 }),
      q('tas', 'sutun', 22.95, 5.7, .6, 2.6),
      q('tas', 'sutun', 29.2, 0, 3, 8.3, S), q('tas', 'kalas', 27.9, 8.3, 6.2, .6, S), q('tas', 'sutun', 29.2, 8.9, 2.6, 2.1, S), q('buz', 'sutun', 28.2, 11, .5, 2.4), q('buz', 'sutun', 30.4, 11, .5, 2.4), q('buz', 'kalas', 29.3, 13.4, 3.6, .5), q('buz', 'ucgen', 29.3, 13.9, 2.8, 2)],
    duzenek: [], cozum: [{ aci: 50, guc: .69 }, { aci: 56, guc: .83 }, { aci: 45, guc: 1 }] });

  ekle({ no: 15, fikir: 'Büyük buz şatosu: önce kapıyı mı, kuleleri mi?', ucus: 3, soz: 'buyuk1', zayif: [14.8, 1.8],
    arkadas: [P(16, 4.9), P(21, .9), P(26, .9), P(26, 9)], yildiz: [[12.3, 8.8], [20.4, 7.2], [29.8, 3]],
    blok: [
      q('buz', 'sutun', 14.8, 0, .9, 3.5), q('buz', 'sutun', 17.2, 0, .9, 3.5), q('tahta', 'kalas', 16, 3.5, 4, .5),
      q('buz', 'sutun', 14.7, 4, .7, 2.6), q('buz', 'sutun', 17.3, 4, .7, 2.6), q('tahta', 'kalas', 16, 6.6, 4, .5), q('tas', 'ucgen', 16, 7.1, 3, 2.2),
      q('buz', 'kemer', 21, 0, 5, 3.6), q('buz', 'kutu', 19.4, 3.6, 1.2), q('buz', 'kutu', 21, 3.6, 1.2), q('buz', 'kutu', 22.6, 3.6, 1.2),
      q('tahta', 'sutun', 24.7, 0, .9, 3.8), q('tahta', 'sutun', 27.3, 0, .9, 3.8), q('tahta', 'kalas', 26, 3.8, 4, .5),
      q('tahta', 'sutun', 24.7, 4.3, .8, 3.3), q('tahta', 'sutun', 27.3, 4.3, .8, 3.3), q('tahta', 'kalas', 26, 7.6, 4, .5),
      q('buz', 'sutun', 24.6, 8.1, .7, 2.6), q('buz', 'sutun', 27.4, 8.1, .7, 2.6), q('tahta', 'kalas', 26, 10.7, 4, .5), q('tas', 'ucgen', 26, 11.2, 3, 2.6)],
    duzenek: [], cozum: [{ aci: 15, guc: .85 }, { aci: 30, guc: .95 }] });
})();
