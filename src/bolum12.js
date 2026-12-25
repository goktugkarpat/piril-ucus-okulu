/* Dünya 12 · masal (tek boynuzların şatosu) · bölüm 56–60: büyü · taş buluta döner · küçül · hangisi önce? · büyük şenlik şatosu. Sahibi: bolum12. Düzenekleri: duz12.js */
(function () {
  'use strict';
  /* q: bloğun x'i ve ALT kenarı verilir; merkez hesaplanır */
  const q = (m, b, x, alt, w, h, ek) => Object.assign({ m, b, x, y: +(alt + (h || w) / 2).toFixed(3), w, h: h || w }, ek), S = { sabit: 1 }, T = (x, y) => ({ tur: 'tekboynuz', x, y });
  const ekle = v => (MV.bolumler = MV.bolumler || []).push(Object.assign({ dunya: 12, biyom: 'masal', ucus: 3, soz: 'b' + v.no }, v));

  /* 56 · DEV KAPI: kalın taş burç her zamanki Pırıl'ı umursamaz */
  ekle({ no: 56, fikir: 'Işıklı halkadan geçen Pırıl kocaman olur: kalın taş burcu ancak o devirir.', zayif: [14.2, 3.4],
    arkadas: [T(18.1, .9), T(18.6, 6.2)], yildiz: [[2.6, 4.1], [10.4, 6.2], [18.6, 11.8]],
    blok: [
      q('tas', 'kutu', 15.1, 0, 1.8, 4.4), q('tas', 'sutun', 21.6, 0, 1.3, 4.4), q('tas', 'kalas', 18.3, 4.4, 8.2, .6),
      q('tahta', 'sutun', 16.6, 5, .6, 2.7), q('tahta', 'sutun', 20.6, 5, .6, 2.7), q('tahta', 'kalas', 18.6, 7.7, 5.2, .5), q('tahta', 'ucgen', 18.6, 8.2, 4, 2.4),
      q('tas', 'ucgen', 14.9, 5, 1.4, 1.5)],
    duzenek: [{ t: 'buyut', x: 6, y: 5, r: 2, kat: 1.6 }], cozum: [{ aci: 22, guc: .91 }, { aci: 20, guc: .9 }], cozum3: [{ aci: 18, guc: 1 }, { aci: 70, guc: .91 }] });

  /* 57 · UÇAN BURÇ */
  ekle({ no: 57, ucus: 2, fikir: 'Sihirli değneğe dokun: ağır taş burç buluta döner, rüzgâr onu alıp götürür, altındaki arkadaş açıkta kalır.', zayif: [10.4, 7.7],
    arkadas: [T(19.5, .9), T(19.5, 9.6)], yildiz: [[5.6, 6.8], [15, 9.9], [25.5, 3]],
    blok: [
      q('tas', 'kemer', 19.5, 0, 5.4, 4, { sihir: 1 }), q('tas', 'kalas', 19.5, 4, 6.4, .6, { sihir: 1 }), q('tas', 'kutu', 18.2, 4.6, 2.2, 2, { sihir: 1 }), q('tas', 'kutu', 20.8, 4.6, 2.2, 2, { sihir: 1 }), q('tas', 'kalas', 19.5, 6.6, 5.6, .5, { sihir: 1 }),
      q('tas', 'kutu', 17.3, 7.1, 1.1, 1.3, { sihir: 1 }), q('tas', 'kutu', 21.7, 7.1, 1.1, 1.3, { sihir: 1 }), q('tas', 'kutu', 19.5, 7.1, 1.6, 1.6, { sihir: 1 })],
    duzenek: [{ t: 'degnek', x: 10.4, y: 7.7, r: 1.3, id: 1 }, { t: 'ruzgar', x: 20.5, y: 6.2, w: 16, h: 7, a: 38, guc: 32 }], cozum: [{ aci: 42, guc: .85 }, { aci: 5, guc: .85 }] });

  /* 58 · ANAHTAR DELİĞİ */
  ekle({ no: 58, ucus: 4, fikir: 'Anahtar deliği daracık: küçülünce içinden geçip kilide dokun, kulenin kapağı açılsın. Alttaki tahta kapıya ise küçülmeden git.', zayif: [15, 7.2],
    arkadas: [T(23.4, 7.25), T(18, .9)], yildiz: [[10.6, 7.6], [18, 7.2], [9.6, 2.4]],
    blok: [
      q('tas', 'kalas', 17.4, 5.6, 7, .7, S), q('tas', 'kutu', 15.2, 8.15, 1.6, 1.2, S), q('tas', 'kalas', 18.45, 8.15, 4.9, .7, S),
      q('tas', 'sutun', 21.3, 0, .8, 10.4, S), q('tas', 'sutun', 25.5, 0, .8, 10.4, S), q('tas', 'kalas', 23.4, 10.4, 5.4, .6), q('tahta', 'ucgen', 23.4, 11, 4.8, 2.8),
      q('tahta', 'sutun', 14.8, 0, .6, 2.7), q('tahta', 'sutun', 14.8, 2.7, .6, 2.7), q('tahta', 'kutu', 16.2, 0, 1.1, 1.1),
      q('tahta', 'ucgen', 15.2, 9.35, 1.5, 1.4), q('tahta', 'ucgen', 18.6, 8.85, 2.6, 2)],
    duzenek: [{ t: 'buyut', x: 6.5, y: 6.4, r: 2, kat: .48 }, { t: 'dugme', x: 20.6, y: 7.25, a: 180, r: 1, id: 1 }, { t: 'kapi', x: 23.4, y: 6.1, w: 3.3, h: .5, id: 1, dx: 3.4, dy: 0 }, { t: 'buzpist', x: 12.6, y: 6.05, w: 2.8, h: .5 }], cozum: [{ aci: 34, guc: .82 }, { aci: 2, guc: .95 }] });

  /* 59 · HANGİSİ ÖNCE? */
  ekle({ no: 59, fikir: 'Değnek ağır taş kapının arkasında: önce büyüyüp kapıyı devir, değneğe dokun, buluta dönen şatoyu dağıt.', ucus: 4, zayif: [11.6, 6.4],
    arkadas: [T(23.5, .9), T(23.5, 6.5)], yildiz: [[2.4, 4.2], [18, 9.5], [23.5, 14]],
    blok: [
      q('tas', 'kutu', 13.6, 0, 5.6, 4, S), q('tas', 'kutu', 11.9, 4, 1.6, 4), q('tas', 'sutun', 15.9, 4, .7, 4), q('tas', 'kalas', 13.8, 8, 5.8, .6), q('tas', 'ucgen', 13.8, 8.6, 3.4, 1.8),
      q('tas', 'sutun', 21, 0, 1.4, 5, { sihir: 1 }), q('tas', 'sutun', 26, 0, 1.4, 5, { sihir: 1 }), q('tas', 'kalas', 23.5, 5, 7, .6, { sihir: 1 }),
      q('tas', 'sutun', 21.4, 5.6, 1.2, 3, { sihir: 1 }), q('tas', 'sutun', 25.6, 5.6, 1.2, 3, { sihir: 1 }), q('tas', 'kalas', 23.5, 8.6, 6, .6, { sihir: 1 }), q('tas', 'ucgen', 23.5, 9.2, 4, 2.6, { sihir: 1 })],
    duzenek: [{ t: 'buyut', x: 6, y: 5.6, r: 2, kat: 1.7 }, { t: 'degnek', x: 14.1, y: 6.2, r: 1.1, id: 1 }], cozum: [{ aci: 22, guc: 1 }, { aci: 38, guc: .82 }], cozum3: [{ aci: 22, guc: 1 }, { aci: 46, guc: 1 }, { aci: 38, guc: .82 }] });

  /* 60 · BÜYÜK ŞENLİK ŞATOSU: her dünyadan bir arkadaş, bir düzenek */
  ekle({ no: 60, ucus: 4, fikir: 'Büyük şenlik: kurmalı araba, kabarcık, gayzer, gezegen, çan ve sihirli değnek hep bir arada. Hangi uçuş kime?', zayif: [10.2, 1.2],
    arkadas: [{ tur: 'robot', x: 16.2, y: .9 }, { tur: 'dino', x: 20.7, y: 5.4 }, { tur: 'uzayli', x: 24.6, y: 11.15 }, T(30.4, 7.2)], yildiz: [[7, 2.6], [25, 5.4], [30.4, 14.2]],
    blok: [
      q('tahta', 'sutun', 14.5, 0, .7, 3), q('tahta', 'sutun', 17.6, 0, .7, 3), q('tahta', 'kalas', 16, 3, 4.6, .5), q('tahta', 'ucgen', 16, 3.5, 3.4, 2.2),
      q('tas', 'sutun', 19, 0, .6, 4, S), q('tas', 'sutun', 22.4, 0, .6, 4, S), q('tahta', 'kalas', 20.7, 4, 4.6, .5), q('tahta', 'sutun', 19.1, 4.5, .5, 2.4), q('tahta', 'sutun', 22.3, 4.5, .5, 2.4), q('tahta', 'kalas', 20.7, 6.9, 4.4, .45), q('jole', 'ucgen', 20.7, 7.35, 3, 1.7),
      q('tas', 'sutun', 28.4, 0, 1, 6, S), q('tas', 'sutun', 32.4, 0, 1, 6, S), q('tas', 'sutun', 28.4, 6, .9, 3, { sihir: 1 }), q('tas', 'sutun', 32.4, 6, .9, 3, { sihir: 1 }), q('tas', 'kalas', 30.4, 9, 5.6, .6, { sihir: 1 }), q('tas', 'kutu', 28.6, 9.6, 1.1, 1.2, { sihir: 1 }), q('tas', 'kutu', 32.2, 9.6, 1.1, 1.2, { sihir: 1 }), q('tas', 'ucgen', 30.4, 9.6, 2.2, 2.6, { sihir: 1 })],
    duzenek: [{ t: 'araba', x: 10.6, y: .75, w: 3, h: 1.5, yon: 1, hiz: 9, yol: 9 }, { t: 'gayzer', x: 20.7, y: 0, w: 1.6, h: 8, guc: 46, sure: 1.4 }, { t: 'gezegen', x: 20.4, y: 13.2, r: 1.2, alan: 4, guc: 24 }, { t: 'salincak', x: 24.6, y: 14.4, boy: 4.4, w: 2.8, kopar: true }, { t: 'cekic', x: 26.6, y: 0, w: 2.4, boy: 7.5, id: 2 }, { t: 'kapi', x: 30.4, y: 5.75, w: 2.9, h: .5, id: 2, dx: 3, dy: 0 }, { t: 'degnek', x: 13.6, y: 9.4, r: 1.2, id: 1 }, { t: 'kabarcik', x: 9.6, y: 5.4, r: 1.3, yuk: 6 }],
    kamera: { sag: 33.5 }, cozum: [{ aci: 10, guc: .91 }, { aci: 66, guc: 1 }, { aci: 38, guc: .82 }], cozum3: [{ aci: 66, guc: 1 }, { aci: 10, guc: .91 }, { aci: 58, guc: 1 }, { aci: 38, guc: .82 }] });
})();
