/* Dünya 7 · oyuncak odası · bölüm 31–35 (kurmalı araba · yaylı kutu · oyuncak tren · iki yay · blok kalesi). Sahibi: bolum7. Düzeneklerin fiziği: duz7.js */
(function () {
  'use strict';
  /* q: bloğun x'i ve ALT kenarı verilir; merkez hesaplanır */
  const q = (m, b, x, alt, w, h, ek) => Object.assign({ m, b, x, y: +(alt + (h || w) / 2).toFixed(3), w, h: h || w }, ek), S = { sabit: 1 }, G = { saglam: 1 }, P = (x, y, tur) => ({ tur: tur || 'robot', x, y });
  const ekle = (no, v) => (MV.bolumler = MV.bolumler || []).push(Object.assign({ no, dunya: 7, biyom: 'oyuncak', ucus: 3, soz: 'b' + no }, v));

  /* 31 · KURMALI ARABA: tünelin içindeki blok evi araba sürükler */
  ekle(31, {
    fikir: 'Blok ev köprünün altında: kurmalı arabaya dokun, evi o itsin.', zayif: [12.6, 1.4],
    arkadas: [P(20, 3.05), P(20, 6.8)], yildiz: [[7, 3.4], [12, 9.5], [24.6, 8]],
    blok: [
      q('tas', 'sutun', 25.4, 0, 1, 5.2, S), q('tas', 'kalas', 20.6, 5.2, 10.6, .7, S),
      q('tahta', 'kutu', 18.9, 0, 1.6), q('tahta', 'kutu', 21.1, 0, 1.6), q('tahta', 'kalas', 20, 1.6, 4.2, .5, G), q('tahta', 'sutun', 18.4, 2.1, .5, 2), q('tahta', 'sutun', 21.6, 2.1, .5, 2), q('tahta', 'kalas', 20, 4.1, 4, .4),
      q('tahta', 'sutun', 18.6, 5.9, .6, 2.6), q('tahta', 'sutun', 21.4, 5.9, .6, 2.6), q('tahta', 'kalas', 20, 8.5, 4.2, .45), q('tahta', 'ucgen', 20, 8.95, 3.2, 1.6),
      q('tahta', 'kutu', 12.2, 1.6, 1.2), q('tahta', 'top', 13.6, 1.6, 1)],
    duzenek: [{ t: 'araba', x: 12.8, y: .8, w: 3.6, h: 1.6, hiz: 8, yol: 9 }], cozum: [{ aci: 3, guc: .9 }, { aci: 30, guc: .9 }], cozum3: [{ aci: -2, guc: .9 }, { aci: 38, guc: .9 }, { aci: 26, guc: 1 }] });

  /* 32 · YAYLI KUTU: rafın cebine yalnız alttan girilir */
  ekle(32, {
    fikir: 'Yüksek rafın önü de üstü de kapalı: alttaki yaylı kutuya gir, seni rafa o fırlatsın.', zayif: [17.8, 1.4],
    arkadas: [P(23, 8.4), P(22.4, .9)], yildiz: [[9, 5.4], [19.7, 7.8], [26, 3.4]],
    blok: [
      q('tas', 'sutun', 27.6, 0, 1, 14, S), q('tas', 'kalas', 22, 14, 12.2, .7, S), q('tas', 'sutun', 16.4, 7, .8, 7, S), q('tas', 'kalas', 24, 6.8, 6.2, .7, S),
      q('tahta', 'sutun', 21.6, 7.5, .5, 2.2), q('tahta', 'sutun', 24.4, 7.5, .5, 2.2), q('tahta', 'kalas', 23, 9.7, 3.8, .4), q('tahta', 'ucgen', 23, 10.1, 2.6, 1.3),
      q('tahta', 'kutu', 20.6, 0, 1.3), q('tahta', 'kutu', 24.4, 0, 1.5), q('tahta', 'kutu', 24.4, 1.5, 1.2), q('tahta', 'top', 20.6, 1.3, 1)],
    duzenek: [{ t: 'yayli', x: 17.8, y: .8, w: 3, h: 1.6, a: 72, guc: 18 }], cozum: [{ aci: 8, guc: .9 }, { aci: 30, guc: .8 }], cozum3: [{ aci: 18, guc: .9 }, { aci: -6, guc: .6 }] });

  /* 33 · OYUNCAK TREN: lokomotif vagonu yokuştan indirir */
  ekle(33, {
    fikir: 'Tepedeki lokomotifi kur: ağır vagonu yokuştan indirsin, tren garın kapısını açsın.', zayif: [11.4, 7],
    arkadas: [P(29.6, .9), P(29.6, 5.6)], yildiz: [[6, 8.4], [21.4, 7.4], [31.8, 9.6]],
    blok: [
      q('tas', 'sutun', 9.9, 0, 1.2, 5, S), q('tas', 'sutun', 17.8, 0, 1.2, 5, S), q('tas', 'kalas', 13.8, 5, 9.6, .6, S), q('tas', 'kalas', 21.9, 2.6, 8, .5, { sabit: 1, a: -35 }),
      q('tas', 'kalas', 16.2, 6.45, 3.6, .5), q('tahta', 'tekerlek', 15.2, 5.6, 1.1, 0, { bag: 4 }), q('tahta', 'tekerlek', 17.2, 5.6, 1.1, 0, { bag: 4 }), q('tas', 'kutu', 15.3, 6.95, 1.4), q('tahta', 'kutu', 16.9, 6.95, 1),
      q('tas', 'kalas', 29.6, 4.1, 5, .6, S), q('tas', 'sutun', 31.7, 0, .8, 4.1, S), q('tahta', 'sutun', 27.7, 0, .5, 4),
      q('buz', 'sutun', 28.2, 4.7, .5, 2.2), q('buz', 'sutun', 31, 4.7, .5, 2.2), q('tahta', 'kalas', 29.6, 6.9, 4, .4), q('tahta', 'ucgen', 29.6, 7.3, 3, 1.5), q('tahta', 'kutu', 11.6, 7.2, 1.3)],
    duzenek: [{ t: 'araba', x: 12, y: 6.4, w: 3, h: 1.6, hiz: 9, yol: 12 }], cozum: [{ aci: 38, guc: .75 }, { aci: 45, guc: .88 }], cozum3: [{ aci: 62, guc: .7 }, { aci: 36, guc: 1 }] });

  /* 34 · AYICIĞIN SALINCAĞI: iki yaylı kutu, tek sekme yolu */
  ekle(34, {
    fikir: 'Ayıcığın salıncağı damın altında: ilk yay seni ikinci yaya, ikinci yay ayıcığa atar.', zayif: [11.6, 1.4],
    arkadas: [P(27, 14.05, 'ayicik'), P(15.4, .9)], yildiz: [[16.4, 9.4], [23.4, 11], [9, 12.4]],
    blok: [
      q('tas', 'sutun', 20.4, 0, 1.6, 4.6, S), q('tas', 'sutun', 18, 0, .6, 8, S), q('tas', 'kalas', 27, 18.6, 9, .7, S), q('tas', 'sutun', 31, 0, 1, 18.6, S),
      q('tahta', 'sutun', 14.1, 0, .5, 2.2), q('tahta', 'sutun', 16.7, 0, .5, 2.2), q('buz', 'kalas', 15.4, 2.2, 3.6, .4), q('buz', 'ucgen', 15.4, 2.6, 2.6, 1.3)],
    duzenek: [{ t: 'yayli', x: 11.4, y: .7, w: 2.8, h: 1.4, a: 68, guc: 18 }, { t: 'yayli', x: 20.4, y: 5.3, w: 2.8, h: 1.4, a: 71, guc: 18.7 }, { t: 'salincak', x: 27, y: 18.6, boy: 5.7, w: 3.4 }], cozum: [{ aci: -4, guc: 1 }, { aci: 64, guc: .7 }] });

  /* 35 · BLOK KALESİ: araba kapıdan, yaylı kutu burca */
  ekle(35, {
    fikir: 'Dev blok kalesi: kapıdan araba girer, burca surun üstündeki yaylı kutu atar; hangi uçuş nereye?', ucus: 4, zayif: [11.6, 1.4],
    arkadas: [P(19.6, .9), P(19.6, 4.4), P(25.6, 7.7, 'ayicik'), P(25.6, 14.3)], yildiz: [[8, 11], [20.4, 14.6], [21, 9.2]],
    blok: [
      q('tas', 'kalas', 18.5, 6.2, 9.4, .6, S), q('tas', 'kutu', 15.4, 6.8, 2, 1.5, S),
      q('tahta', 'sutun', 18.1, 0, .6, 3), q('tahta', 'sutun', 21.1, 0, .6, 3), q('buz', 'kalas', 19.6, 3, 4.2, .5), q('tahta', 'sutun', 18.2, 3.5, .5, 2), q('tahta', 'sutun', 21, 3.5, .5, 2), q('tas', 'kalas', 19.6, 5.5, 3.8, .45),
      q('tas', 'sutun', 25.6, 0, 4, 6.2, S), q('tas', 'kalas', 25.6, 6.2, 5, .6, S), q('tahta', 'kutu', 23.8, 6.8, 1.1, 1.6), q('tas', 'sutun', 27.6, 6.8, .7, 6, S), q('tas', 'kalas', 25.7, 12.8, 5, .6, S),
      q('tahta', 'sutun', 24, 13.4, .5, 2.4), q('tahta', 'sutun', 27.2, 13.4, .5, 2.4), q('tahta', 'kalas', 25.6, 15.8, 4.6, .4), q('tahta', 'ucgen', 25.6, 16.2, 3.6, 2), q('tahta', 'kutu', 11.4, 1.6, 1.2)],
    duzenek: [{ t: 'araba', x: 11.4, y: .8, w: 3.4, h: 1.6, hiz: 9, yol: 9 }, { t: 'yayli', x: 15.4, y: 9, w: 2.8, h: 1.4, a: 57, guc: 16 }], cozum: [{ aci: 50, guc: .8 }, { aci: 0, guc: .6 }, { aci: 42, guc: 1 }] });
})();
