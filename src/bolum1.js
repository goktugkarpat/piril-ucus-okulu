/* Dünya 1 · çayır: tahta kuleler (bölüm 1–5). Sahibi: bolum1. Ölçü ve kurallar: MOTOR.md. Deneme: node arac/dene.js 1-5 --cocuk 40
   cozum: güvenli yol (yardım yayı bunu gösterir) · cozum3: üç yıldızlı yol (4'te cozum zaten üç yıldızlı); denetim: ../uretim/bolum1/rob.js, dur.js */
(function () {
  'use strict';
  const L = MV.bolumler = MV.bolumler || [];
  const kuzu = (x, y) => ({ tur: 'kuzu', x, y }), T = (b, x, y, w, h, ek) => Object.assign({ m: 'tahta', b, x, y, w, h }, ek);
  const sutun = (x, alt, h, w, ek) => T('sutun', x, alt + h / 2, w || .7, h, ek), kalas = (x, alt, w, h, ek) => T('kalas', x, alt + (h || .5) / 2, w, h || .5, ek), kutu = (x, alt, w, h, ek) => T('kutu', x, alt + (h || w) / 2, w, h || w, ek), cati = (x, alt, w, h, ek) => T('ucgen', x, alt + h / 2, w, h, ek);
  const B = (no, o) => L.push(Object.assign({ no, dunya: 1, biyom: 'cayir', ucus: 3, duzenek: [], soz: 'b' + no }, o));

  /* 1 — kuş evi */
  B(1, {
    fikir: 'Uzun bacaklı kuş evi: nereye vursan ev bacaklarından devrilir.',
    arkadas: [kuzu(17, 4.4)],
    blok: [sutun(15.4, 0, 3), sutun(18.6, 0, 3), kalas(17, 3, 5), T('kemer', 17, 5, 4, 3), cati(17, 6.5, 5, 2)],
    yildiz: [[6, 6.4], [11, 7.6], [21.5, 6]], zayif: [15.4, 2.4], cozum: [{ aci: 20, guc: .9 }], cozum3: [{ aci: 40, guc: .85 }, { aci: 20, guc: .9 }]
  });

  /* 2 — yelkenli gemi */
  B(2, {
    ucus: 2, fikir: 'Yelkenli gemi: biri güvertede, biri direğin tepesinde; direğe vur, direk yelkeni ve sandıkları da devirsin.',
    arkadas: [kuzu(16.2, 2.7), kuzu(18.8, 9)],
    blok: [kalas(18.2, 0, 4.8, .6), kalas(18.2, .6, 6.8, .6), kalas(18.2, 1.2, 8.8, .6), sutun(18.8, 1.8, 5.8, .8), kalas(18.8, 7.6, 2.6), kutu(20.5, 1.8, 1.7, 1.3), kutu(20.5, 3.1, 1.4, 1.3), cati(20.5, 4.4, 1.5, 2.4), T('top', 22, 2.3, 1, 1), kutu(14.4, 1.8, .9)],
    yildiz: [[8, 7], [13, 12], [23.5, 8]], zayif: [18.8, 6.4], cozum: [{ aci: 51, guc: .85 }, { aci: 35, guc: .71 }]
  });

  /* 3 — domino */
  B(3, {
    fikir: 'Domino: ilk tahtanın tepesine vur, tahtalar birbirini iter; ama en uçtaki kuzuya zincir yetişmez, ona ayrıca uç.',
    arkadas: [kuzu(24.7, 4.8), kuzu(30, 3.9)],
    blok: [sutun(12.6, 0, 3.2, .8), sutun(14.8, 0, 4, .8), sutun(17, 0, 4.8, .8), sutun(19.2, 0, 5.6, .8), sutun(21.4, 0, 6.4, .8), sutun(24.1, 0, 3.4, .5), sutun(25.3, 0, 3.4, .5), kalas(24.7, 3.4, 2.6), kutu(30, 0, 2.5, 2.5), kalas(30, 2.5, 3.2)],
    yildiz: [[7, 5], [17, 9.5], [27, 8]], zayif: [12.6, 2.8], cozum: [{ aci: 15, guc: .9 }, { aci: 35, guc: .95 }], cozum3: [{ aci: 35, guc: .95 }, { aci: 15, guc: .9 }]
  });

  /* 4 — kale */
  B(4, {
    fikir: 'Kalenin önündeki taş duvar yıkılmaz: duvarın üstünden yüksek aşırt; biri duvarın dibinde, biri kapının üstünde.',
    arkadas: [kuzu(18.2, .9), kuzu(23.4, 5.7)],
    blok: [T('sutun', 13.6, 2.4, 1.6, 4.8, { m: 'tas', sabit: 1 }), T('kutu', 13.6, 5.3, 1, 1, { m: 'tas', sabit: 1 }),
      T('kemer', 23.4, 2.4, 4, 4.8), sutun(20.9, 0, 5, .9), sutun(25.9, 0, 5, .9), cati(20.9, 5, 1.6, 1.8), cati(25.9, 5, 1.6, 1.8)],
    yildiz: [[7, 11], [13.6, 8.5], [18.2, 5]], zayif: [18.2, .9], cozum: [{ aci: 60, guc: .75 }, { aci: 40, guc: .8 }]
  });

  /* 5 — çan kulesi (büyük kule) */
  B(5, {
    fikir: 'Dev çan kulesi: tepedeki taş çan ağırdır, bacağını it hepsi insin; ama bahçe duvarının ardındaki kuzuya yüksekten uç.',
    arkadas: [kuzu(22.5, 4.6), kuzu(22.5, 8.3), kuzu(28.1, 3.4), kuzu(14.2, .9)],
    blok: [sutun(20.7, 0, 3.2), sutun(24.3, 0, 3.2), kalas(22.5, 3.2, 5.2), sutun(20.9, 3.7, 3.2, .6), sutun(24.1, 3.7, 3.2, .6), kalas(22.5, 6.9, 4.8),
      sutun(21.1, 7.4, 2.8, .6), sutun(23.9, 7.4, 2.8, .6), kalas(22.5, 10.2, 4.4), T('kemer', 22.5, 12, 3.6, 2.6), T('top', 22.5, 11.4, 1.4, 1.4, { m: 'tas' }), cati(22.5, 13.3, 4.4, 2.2),
      kutu(28.1, 0, 2, 2), kalas(28.1, 2, 3), T('kutu', 11, 1.2, 1.4, 2.4, { m: 'tas', sabit: 1 }), T('kutu', 16.2, .8, 1.2, 1.6, { m: 'tas', sabit: 1 })],
    yildiz: [[7, 8], [13.4, 6], [22.5, 16.8]], kamera: { ust: 17.8 }, zayif: [14.2, .9], cozum: [{ aci: 50, guc: .6 }, { aci: 25, guc: .95 }, { aci: 25, guc: .95 }], cozum3: [{ aci: 50, guc: .6 }, { aci: 60, guc: 1 }, { aci: 30, guc: .85 }]
  });
})();
