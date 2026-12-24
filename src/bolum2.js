/* 2. dünya — kumsal (6–10): tekne, asılı yük, tahterevalli, taş, deniz feneri. Sahibi: bolum2.
   b(malzeme, biçim, x, y, en, boy, ek); y hep kutunun ortasıdır. K = kıpırdamaz, S = kırılmaz.
   cozum = arkadaşları kurtaran (yardım yayı ilk atışını gösterir), cozum3 = üç yıldızlı yol. */
(function () {
  'use strict';
  const b = (m, bicim, x, y, w, h, ek) => Object.assign({ m, b: bicim, x, y, w, h }, ek), K = { sabit: 1 }, S = { saglam: 1 }, T = 'tahta', P = 'tas';
  const kap = (x, y) => ({ tur: 'kaplumbaga', x, y }), kuzu = (x, y) => ({ tur: 'kuzu', x, y });
  (MV.bolumler = MV.bolumler || []).push(
    { no: 6, dunya: 2, biyom: 'kumsal', soz: 'ip_salincak', ucus: 2,
      fikir: 'Koca salıncak: biri yukarıda sallanıyor, biri arkadaki gözcü kulesinin dibinde; kaya dümdüz uçuşu keser, iki ayrı uçuş ister.',
      arkadas: [kap(17, 7.15), kap(24.2, .9)], yildiz: [[8, 8.5], [17, 10.6], [24.2, 11.4]],
      blok: [
        b(P, 'sutun', 12, 1.5, 1.8, 3, K), b(P, 'kutu', 13.6, .8, 1.4, 1.6, K),
        b(T, 'sutun', 22.7, 2.1, .55, 4.2), b(T, 'sutun', 25.7, 2.1, .55, 4.2), b(T, 'kalas', 24.2, 4.4, 4.6, .4),
        b(T, 'sutun', 22.8, 6, .5, 2.8), b(T, 'sutun', 25.6, 6, .5, 2.8), b(T, 'kalas', 24.2, 7.6, 4.4, .4), b(T, 'ucgen', 24.2, 8.7, 3.6, 1.8)],
      duzenek: [{ t: 'salincak', x: 17, y: 14, boy: 8, w: 4.6, m: 'bulut' /* görünüşü tahta; hafif olunca uzun uzun sallanıp bekletmez */ }], zayif: [15.2, 6.4], cozum: [{ aci: 25, guc: .78 }, { aci: 28, guc: .9 }], cozum3: [{ aci: 45, guc: .92 }, { aci: 22, guc: 1 }] },
    { no: 7, dunya: 2, biyom: 'kumsal', soz: 'ip_ip', ucus: 3,
      fikir: 'Liman vinci: derin taş kuyulara düz atış girmez; vincin iplerini koparınca asılı yükler tam içlerine iner.',
      arkadas: [kap(18.8, .9), kap(24.9, .9)], yildiz: [[8, 9.5], [21.9, 11.2], [21.9, 2.6]],
      blok: [
        b(P, 'sutun', 17.2, 1.7, .8, 3.4, K), b(P, 'sutun', 20.4, 1.7, .8, 3.4, K),
        b(P, 'sutun', 23.3, 1.7, .8, 3.4, K), b(P, 'sutun', 26.5, 1.7, .8, 3.4, K),
        b(T, 'sutun', 29.4, 7.2, 1.1, 14.4, K), b(T, 'kalas', 23.7, 14.7, 13.4, .6, K), b(T, 'kalas', 27.5, 12.8, 4.4, .45, { sabit: 1, a: -45 }), b(P, 'kutu', 29.4, 15.75, 1.5, 1.5, K)],
      duzenek: [{ t: 'ip', x: 18.8, y: 14.4, boy: 5.5, m: P, b: 'kutu', w: 1.7, direk: false }, { t: 'ip', x: 24.9, y: 14.4, boy: 5, m: P, b: 'top', w: 1.9, direk: false }],
      zayif: [18.8, 11.6], cozum: [{ aci: 42, guc: .99 }], cozum3: [{ aci: 44, guc: .69 }, { aci: 42, guc: .99 }] },
    { no: 8, dunya: 2, biyom: 'kumsal', soz: 'ip_tahterevalli', ucus: 3,
      fikir: 'Kaldıraç: biri taş evin içinde, tahterevallinin alçak ucunda; havadaki boş uca inince öbür uç onu zıplatır. Çatıdaki kulübeye ayrıca uç.',
      arkadas: [kap(22.4, 1.6), kap(22.7, 6.3)], yildiz: [[8, 11], [17, 8], [22.7, 11.6]],
      blok: [
        b(P, 'sutun', 24.8, 2.4, .9, 4.8, K), b(P, 'sutun', 20.6, 3.7, .7, 2.2, { sabit: 1, sus: 'aski', susK: .6 }), b(P, 'kalas', 22.7, 5.1, 5.1, .6, K),
        b(T, 'sutun', 21.3, 6.7, .5, 2.6), b(T, 'sutun', 24.1, 6.7, .5, 2.6), b(T, 'kalas', 22.7, 8.2, 4, .4), b(T, 'ucgen', 22.7, 9.2, 2.8, 1.6)],
      duzenek: [{ t: 'tahterevalli', x: 19.4, y: 1.5, w: 8, a: -17 }], zayif: [15.7, 2.8], cozum: [{ aci: 33, guc: .91 }, { aci: 52, guc: .93 }, { aci: 61, guc: .7 }] },
    { no: 9, dunya: 2, biyom: 'kumsal', soz: 'ip_tas', ucus: 3,
      fikir: 'Kaydırak: basamakların tepesindeki koca taş topu itince aşağı yuvarlanır, mağaranın ağzındaki sandıkları dağıtır; biri de basamakta.',
      arkadas: [kap(27.7, .9), kap(13.7, 4.9)], yildiz: [[7, 8], [20.5, 10], [26.1, 9]],
      blok: [
        b(P, 'kutu', 11.9, 1, 2, 2, K), b(P, 'sutun', 13.7, 2, 1.6, 4, K), b(P, 'sutun', 15.5, 3, 2, 6, K), b(P, 'top', 15.2, 7.05, 2.1, 2.1),
        b(P, 'kalas', 19.7, 3.4, 8.2, .6, { sabit: 1, a: -36 }),
        b(P, 'sutun', 29.6, 2.4, 1, 4.8, K), b(P, 'kalas', 26.15, 5.1, 7.9, .6, K), b(P, 'ucgen', 26.15, 6.3, 4.6, 1.8, K),
        b(T, 'kutu', 24.85, .6, 1.2, 1.2), b(T, 'kutu', 26.1, .6, 1.2, 1.2), b(T, 'kutu', 24.85, 1.8, 1.2, 1.2), b(T, 'kutu', 26.1, 1.8, 1.2, 1.2), b(T, 'kutu', 25.5, 3, 1.2, 1.2)],
      duzenek: [], zayif: [15.2, 7], cozum: [{ aci: 19, guc: .91 }, { aci: 28, guc: 1 }], cozum3: [{ aci: 43, guc: .9 }, { aci: 32, guc: .89 }, { aci: 24, guc: .85 }] },
    { no: 10, dunya: 2, biyom: 'kumsal', soz: 'buyuk1', ucus: 2, bilbo: 41,
      fikir: 'Deniz feneri: iki uçuşta üç arkadaş; alttan vurursan olduğu yere çöker, üstünden itersen sağa, iskelenin üstüne devrilir.',
      arkadas: [kap(18, 12.4), kuzu(18, 5), kap(27.4, 5.4)], yildiz: [[8, 10.6], [22.2, 2], [27.4, 9]],
      blok: [
        b(T, 'sutun', 16.6, 1.8, .5, 3.6), b(T, 'sutun', 19.4, 1.8, .5, 3.6), b(P, 'kalas', 18, 3.85, 4.6, .5),
        b(T, 'sutun', 16.9, 5.7, .5, 3.2), b(T, 'sutun', 19.1, 5.7, .5, 3.2), b(P, 'kalas', 18, 7.55, 3.8, .5),
        b(T, 'sutun', 17.1, 9.4, .5, 3.2), b(T, 'sutun', 18.9, 9.4, .5, 3.2), b(P, 'kalas', 18, 11.25, 4, .5),
        b(T, 'sutun', 16.5, 12.8, .5, 2.6), b(T, 'sutun', 19.5, 12.8, .5, 2.6), b(T, 'kalas', 18, 14.3, 4, .4), b(T, 'ucgen', 18, 15.3, 2.8, 1.6),
        b(T, 'sutun', 24.6, 2, .6, 4), b(T, 'sutun', 27.4, 2, .6, 4), b(T, 'sutun', 30.2, 2, .6, 4), b(T, 'kalas', 27.4, 4.25, 7, .5)],
      duzenek: [], zayif: [16.6, 2.6], cozum: [{ aci: 27, guc: .84 }, { aci: 21, guc: 1 }], cozum3: [{ aci: 31, guc: .81 }, { aci: 52, guc: .91 }] });
})();
