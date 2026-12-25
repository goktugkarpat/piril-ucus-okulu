/* Dünya 10 · uzay · bölüm 46–50 (az çekim + çeken gezegenler). Sahibi: bolum10. Fizik: duz10.js */
(function () {
  'use strict';
  /* q: bloğun x'i ve ALT kenarı verilir; merkez hesaplanır */
  const q = (m, b, x, alt, w, h, ek) => Object.assign({ m, b, x, y: +(alt + (h || w) / 2).toFixed(3), w, h: h || w }, ek), S = { sabit: 1 }, ADA = { sabit: 1, sus: 'uzay:alev' }, PEN = { sabit: 1, sus: 'uzay:pencere' }, ANT = { sabit: 1, sus: 'uzay:anten' }, PA = { sabit: 1, sus: 'uzay:pencere+anten' }, U = (x, y) => ({ tur: 'uzayli', x, y });
  const G = (x, y, r, alan, guc, tur) => ({ t: 'gezegen', x, y, r, alan, guc, tur }); // tur: 0 halkalı, 1 kraterli, 2 şeker, 3 buzlu
  const ekle = v => (MV.bolumler = MV.bolumler || []).push(Object.assign({ dunya: 10, biyom: 'uzay', ucus: 3, cekim: .5, soz: 'b' + v.no }, v));

  /* 46 · AY ÜSSÜ */
  ekle({ no: 46, fikir: 'Kocaman gezegen yolun ortasında: üstünden geç, seni kendine çekip arkasındaki ay üssüne indirsin.',
    arkadas: [U(21, 4.6), U(21, .9)], yildiz: [[7, 7.5], [13, 10], [26.5, 3]], zayif: [18.4, 2],
    blok: [
      q('buz', 'sutun', 18.8, 0, .7, 3.2), q('tahta', 'sutun', 23.2, 0, .7, 3.2), q('tahta', 'kalas', 21, 3.2, 6.4, .5),
      q('buz', 'sutun', 19.2, 3.7, .6, 2.5), q('buz', 'sutun', 22.8, 3.7, .6, 2.5), q('tahta', 'kalas', 21, 6.2, 5, .45),
      q('tahta', 'kemer', 21, 6.65, 3, 1.8), q('tahta', 'sutun', 21, 8.45, .5, 1.6), q('bulut', 'top', 21, 10.05, 1.2)],
    duzenek: [G(14, 2.3, 2.1, 7.5, 20, 1)], cozum: [{ aci: 18, guc: 1 }], cozum3: [{ aci: 36, guc: .7 }, { aci: 78, guc: .8 }] });

  /* 47 · GEZEGENİN ARKASI */
  ekle({ no: 47, ucus: 4, fikir: 'Yüksek yuvanın önü kaya, ağzı öbür yana bakıyor: gezegenin altından gir, çevresinden dönüp yuvaya arkadan gel.',
    arkadas: [U(14.8, 12.9), U(29, 5.2)], yildiz: [[10, 5.4], [25, 9], [18.8, 15.4]], zayif: [20.5, 8.5],
    blok: [
      q('tas', 'kalas', 14.6, 9.7, 4.6, .7, ADA), q('tas', 'sutun', 12.7, 10.4, .8, 4.8, S), q('tas', 'kalas', 13.4, 15.2, 2.6, .5, ANT), q('tahta', 'kutu', 14.8, 10.4, 1.9, 1.6),
      q('tahta', 'sutun', 27.6, 0, .7, 3.8), q('tahta', 'sutun', 30.4, 0, .7, 3.8), q('tahta', 'kalas', 29, 3.8, 4.4, .5), q('tahta', 'sutun', 27.5, 4.3, .5, 2.4), q('tahta', 'sutun', 30.5, 4.3, .5, 2.4), q('buz', 'kalas', 29, 6.7, 4.2, .4), q('bulut', 'ucgen', 29, 7.1, 3.4, 1.8)],
    duzenek: [G(18.5, 12, 1.7, 5.5, 150, 0)], cozum: [{ aci: 24, guc: 1 }, { aci: 12, guc: 1 }], cozum3: [{ aci: 24, guc: 1 }, { aci: 78, guc: .9 }, { aci: 9, guc: 1 }] });

  /* 48 · YÜZEN İSTASYON */
  ekle({ no: 48, fikir: 'Balonlu uydu yere iple bağlı: ipi kes, uydu yukarı süzülsün, yolcusu gezegene konsun.',
    arkadas: [U(20, 9.9), U(30, 4.7)], yildiz: [[8, 7], [25, 2.2], [26, 12]], zayif: [20, 5],
    blok: [
      q('tahta', 'kalas', 20, 8.5, 6, .5, { saglam: 1 }), q('balon', 'top', 17.3, 11.6, 1.8, 0, { bag: 0, bx: -2.7, by: .25, kaldir: 4 }), q('balon', 'top', 22.7, 11.6, 1.8, 0, { bag: 0, bx: 2.7, by: .25, kaldir: 4 }),
      q('tas', 'sutun', 15.2, 8, .9, 5.4, ADA),
      q('tas', 'sutun', 25.6, 0, 1, 4, PA), q('tahta', 'sutun', 28.4, 0, .8, 3.3), q('tahta', 'sutun', 31.6, 0, .8, 3.3), q('tahta', 'kalas', 30, 3.3, 5, .5), q('bulut', 'sutun', 28.5, 3.8, .7, 2.4), q('bulut', 'sutun', 31.5, 3.8, .7, 2.4), q('tahta', 'kalas', 30, 6.2, 4.6, .4), q('bulut', 'kutu', 29, 6.6, 1.1), q('bulut', 'kutu', 31, 6.6, 1.1), q('tahta', 'ucgen', 30, 7.7, 3.6, 1.7)],
    duzenek: [G(20, 17, 1.5, 5, 26, 2), { t: 'ip', x: 20, y: .3, blok: 0, ox: 0, oy: -.25 }], cozum: [{ aci: 22, guc: .95 }, { aci: 16, guc: 1 }], cozum3: [{ aci: 22, guc: .95 }, { aci: 78, guc: .95 }, { aci: 16, guc: .95 }] });

  /* 49 · İKİ GEZEGEN */
  ekle({ no: 49, ucus: 4, fikir: 'İki gezegen, bir S yolu: ilki seni duvarın üstünden kaldırır, ikincisi saçağın altına indirir.',
    arkadas: [U(25.7, .9), U(26, 9.4)], yildiz: [[10.5, 6], [16, 9], [23, 6.4]], zayif: [11, 10.5],
    blok: [
      q('tas', 'sutun', 15, 0, 1.4, 3.1, PEN), q('tas', 'kalas', 26, 7.8, 6.6, .7, ADA),
      q('buz', 'sutun', 24.2, 0, .45, 3), q('tahta', 'sutun', 27.7, 0, .8, 3), q('tahta', 'kalas', 26, 3, 4.8, .5), q('tahta', 'kutu', 25, 3.5, 1.3), q('tahta', 'kutu', 27, 3.5, 1.3), q('tahta', 'ucgen', 26, 4.8, 3, 1.4),
      q('buz', 'sutun', 24.6, 8.5, .5, 2.4), q('tahta', 'sutun', 27.4, 8.5, .6, 2.4), q('buz', 'kalas', 26, 10.9, 4, .4), q('tahta', 'ucgen', 26, 11.3, 2.6, 1.6)],
    duzenek: [G(12, 11.6, 1.6, 6.5, 14, 0), G(21, 1.6, 1.6, 5.6, 90, 2)], cozum: [{ aci: 24, guc: .9 }, { aci: 20, guc: .8 }], cozum3: [{ aci: 24, guc: .9 }, { aci: 20, guc: .8 }] });

  /* 50 · BÜYÜK ROKET */
  ekle({ no: 50, fikir: 'Büyük roket: katları tek tek ayır; fırlatma kulesinin arkasındaki arkadaşa gezegen döndürür.',
    arkadas: [U(20, 4.3), U(20, 8.1), U(20, 11.9), U(28.5, .9)], yildiz: [[9, 6], [24, 8.6], [20, 18]], zayif: [18.4, 5], kamera: { sag: 36 },
    blok: [
      q('tas', 'sutun', 18.3, 0, 1, 2.8), q('tas', 'sutun', 21.7, 0, 1, 2.8), q('tas', 'kalas', 20, 2.8, 5.4, .6),
      q('tahta', 'sutun', 18.1, 3.4, .7, 3.2), q('tahta', 'sutun', 21.9, 3.4, .7, 3.2), q('tahta', 'kalas', 20, 6.6, 5, .5),
      q('buz', 'sutun', 18.2, 7.1, .7, 3.2), q('buz', 'sutun', 21.8, 7.1, .7, 3.2), q('tahta', 'kalas', 20, 10.3, 4.8, .5),
      q('tahta', 'sutun', 18.4, 10.8, .6, 2.8), q('tahta', 'sutun', 21.6, 10.8, .6, 2.8), q('tahta', 'kalas', 20, 13.6, 4.4, .4), q('tahta', 'ucgen', 20, 14, 3.8, 3),
      q('tas', 'sutun', 25.2, 0, 1.2, 6.2, PA), q('buz', 'sutun', 27, 0, .5, 2.8), q('tahta', 'sutun', 30, 0, .5, 2.8), q('tahta', 'kalas', 28.5, 2.8, 4.2, .4), q('tahta', 'ucgen', 28.5, 3.2, 3, 1.4)],
    duzenek: [G(33.3, 1.9, 1.8, 6.4, 57, 3)], cozum: [{ aci: 22, guc: 1 }, { aci: 8, guc: .95 }], cozum3: [{ aci: 22, guc: .9 }, { aci: 78, guc: .85 }] });
})();
