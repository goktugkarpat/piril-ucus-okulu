/* Oyuncak dünyasının düzenekleri, yalnız fizik: kurmalı araba + yaylı kutu. Sahibi: bolum7. Görünüş: gor7.js.
   araba {x,y (gövdenin ortası; yerde y = h/2),w:3,h:1.5,yon:1|-1,hiz:8,yol:9}: o.g devingen gövde (g.x,g.y,g.a) · o.durum 0 bekler 1 gider 2 durdu · o.git gittiği yol · o.don tekerlek dönüşü (radyan). Pırıl durmuş arabaya yine değerse yeniden kurulur ('calis' tekrar gelir).
   yayli {x,y (kutunun ortası),a:90,guc:17,w:2.2,h:1.4}: kutu hep DİK durur, ağzı ÜSTTEDİR; a yalnız fırlatma yönüdür (90 = dik yukarı, 60 = sağa eğik). o.k 0..1 büzülme (yakalayınca .3 sn'de 1 olur, fırlatınca hızla 0) · o.durum 0 boş 1 tutuyor · o.vuruldu son fırlatma zamanı (D.t). */
(function () {
  'use strict';
  const EK = MV.DUZ = MV.DUZ || {}, RAD = Math.PI / 180, kis = (x, a, b) => x < a ? a : x > b ? b : x, TUT = .3;
  const olay = (D, o, ne, x, y) => D.olay('duzenek', { duzenek: o.i, t: o.t, ne, x, y });

  EK.araba = {
    kur(D, o, d, yer, kutu, cokgen) {
      d.w = d.w || 3; d.h = d.h || 1.5; d.yon = d.yon || 1; d.hiz = d.hiz || 8; d.yol = d.yol || 9;
      const w = d.w / 2, h = d.h / 2, p = Math.min(.3, h * .4); // alt köşeler pahlı: ufak eşiklere takılmaz
      o.durum = 0; o.git = o.don = o.sure = 0;
      yer(cokgen([[-w + p, -h], [w - p, -h], [w, -h + p], [w, h], [-w, h], [-w, -h + p]]), { sabit: false, yog: d.yog || 1.3, sur: .45, zip: .02, hava: .02 });
      o.sonX = o.g.x; o.g.uyku = true;
    },
    carp(D, o, k, d) {
      const pir = d.tur === 'piril';
      if (o.durum === 1 || !(pir ? k.vn > 1 : o.durum === 0 && d.tur === 'blok' && k.g > 1.6)) return;
      o.durum = 1; o.git = o.sure = 0; o.vuruldu = D.t; o.sonX = o.g.x; o.g.uyan(); olay(D, o, 'calis', o.g.x, o.g.y);
    },
    adim(D, o, u, dt) {
      const g = o.g, v = o.v; if (g.uyku) return;
      const dx = g.x - o.sonX; o.sonX = g.x; o.don -= dx / (v.h * .3);
      if (o.durum === 1) {
        o.git += dx * v.yon; o.sure += dt; D.durgun = D.dinT = 0; // araba giderken bölüm "sakin" sayılmaz
        if (g.temas) g.fx += kis((v.hiz * v.yon - g.vx) * 25, -75, 75) * g.m;
        if (o.git >= v.yol || o.sure > v.yol / v.hiz + 1.2 || v.yon > 0 && g.x + v.w / 2 > D.bx - 3.5) { o.durum = 2; olay(D, o, 'dur', g.x, g.y); }
      } else if (o.durum === 2 && g.temas) g.fx -= g.vx * 7 * g.m;
    }
  };

  EK.yayli = {
    kur(D, o, d, yer, kutu) {
      d.w = d.w || 2.2; d.h = d.h || 1.4; if (d.a === undefined) d.a = 90; d.guc = d.guc || 17; o.durum = 0; o.k = o.bekle = o.sure = o.say = 0; o.atis = -1; o.tut = null;
      const a = d.a; d.a = 0; yer(kutu(d.w, d.h), { sur: .5, zip: .05 }); d.a = a;
    },
    yakala(D, o, g) {
      const pir = g.mv.tur === 'piril'; if (o.tut === g || o.bekle > 0 || o.tut && !pir) return;
      if (o.atis !== D.atisSay) { o.atis = D.atisSay; o.say = 0; } if (pir && ++o.say > 2) return; // aynı uçuşta en çok iki kez: Pırıl sonsuza dek sekmesin
      o.tut = g; o.durum = 1; o.sure = 0; o.x0 = g.x; o.y0 = g.y; olay(D, o, 'yakala', g.x, g.y);
    },
    carp(D, o, k, d, g) { // Pırıl kutunun neresine değerse değsin yakalanır; parça da yaylanır (yalnız uçuş sırasında, hafif ve serbestse)
      if (d.tur === 'piril') { if (D.ucan && D.ucan.g === g && g.y > o.v.y - o.v.h * .3) this.yakala(D, o, g); }
      else if (d.tur === 'blok' && D.ucan && !g.sabit && !g.grup && g.m < 7 && k.vn > 2.5 && d.o.canli && !D.asili(d.o) && g.y > o.v.y + o.v.h / 2) this.yakala(D, o, g);
    },
    adim(D, o, u, dt) {
      const v = o.v, ust = v.y + v.h / 2; o.bekle -= dt;
      if (u && o.tut !== u.g && Math.abs(u.g.x - v.x) < v.w / 2 + .35 && u.g.y > ust && u.g.y < ust + D.constructor.R + .12) this.yakala(D, o, u.g);
      const g = o.tut; if (!g) { o.k = Math.max(0, o.k - dt * 9); return; }
      if (g.cikti) { o.tut = null; o.durum = 0; return; }
      const pir = u && u.g === g, r = pir ? D.constructor.R : (g.y1 - g.y0) / 2; o.sure += dt; D.durgun = D.dinT = 0; if (pir) u.yavas = 0;
      const q = kis(o.sure / TUT, 0, 1), s = q * q * (3 - 2 * q); o.k = s; g.uyan(); g.vx = g.vy = g.w = 0; g.fy += D.e.g * g.m;
      const yan = Math.min(1, q * 2), dik = yan * (2 - yan); // önce yukarı, sonra ortaya: kutunun içinden geçmez
      g.git(o.x0 + (v.x - o.x0) * s, o.y0 + (ust + r + .02 - o.y0) * dik);
      if (q >= 1) { // hep aynı yerden, aynı hızla: sonraki yol her seferinde aynıdır
        g.vx = Math.cos(v.a * RAD) * v.guc; g.vy = Math.sin(v.a * RAD) * v.guc; if (pir) { u.degdi = D.ucusT; u.g.hava = .1; }
        o.tut = null; o.durum = 0; o.bekle = .3; o.vuruldu = D.t; olay(D, o, 'firlat', g.x, g.y);
      }
    }
  };
})();
