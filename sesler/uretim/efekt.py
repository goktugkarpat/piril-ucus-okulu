"""Feza-Pırıl Uçuş Okulu – bütün efektler → sesler/efekt.js     python efekt.py [--tayf]
Sapan, malzemeler (tahta, buz, taş, jöle, bulut, balon), çöküş, düzenekler, karakterler, kutlama, arayüz, dünya esintileri. Hepsi hesapla üretilir (dış kayıt yok)."""
from yapi import *
E = {}
def cubuk(r, f, oran, sn, q=1.0, sert=.5, ad=6):
    """vurulan cismin kendi tınıları: oran = titreşim oranları, sn = en pes tınının sönmesi"""
    t = T(sn * 2.2); y = np.zeros(len(t))
    for i, k in enumerate(oran[:ad]):
        g = f * k * r.uniform(.985, 1.015); s = sn / (1 + q * i)
        if g < 14000: y += np.sin(2 * np.pi * g * t + r.uniform(0, 1)) * np.exp(-6.9 * t / s) * (sert ** i) * r.uniform(.75, 1.1)
    return kenar(y, .0006, .02)
TAHTA = (1, 2.42, 3.9, 5.6, 7.9); TAS = (1, 1.63, 2.41, 3.2, 4.6); CAM = (1, 2.32, 4.25, 6.63, 9.4)
def tik(r, sn=.008, alt=1500): n = n_(sn); return tepe(hp(r.standard_normal(n), alt) * np.exp(-T(sn)[:n] * 5 / sn))
def toz(r, sn, alt, ust): t = T(sn); return tepe(bp(r.standard_normal(len(t)), alt, ust, 1) * np.clip(t / .004, 0, 1) * np.exp(-t * 5 / sn))
def govde(r, sn, F, Q=6, sert=.004):
    """gövdeli çarpma: kısa gürültü patlaması cismin içinde tınlar → 'tık' değil 'güm/tok'; küçük hoparlörde de duyulan orta sesler"""
    t = T(sn * 1.8); u = r.standard_normal(len(t)); e = np.clip(t / .0008, 0, 1) * (np.exp(-t / sert) + .32 * np.exp(-t * 6.9 / sn)); y = sum(a * rez(u * e, f * r.uniform(.97, 1.03), Q) for f, a in F); return kenar(tepe(np.tanh(tepe(y) * 2.2)), .0005, .03)
def boing(f0, f1, sn, tit=9, der=.10, us=.6):
    """yaylanan 'boinng': perde oynayarak yerine oturur"""
    t = T(sn); a = (t / sn) ** us; f = f0 * (f1 / f0) ** a * (1 + der * np.sin(2 * np.pi * tit * t) * np.exp(-t * 3.2 / sn)); p = 2 * np.pi * np.cumsum(f) / SR; return kenar((np.sin(p) + .32 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.exp(-t * 4.6 / sn) * np.clip(t / .003, 0, 1), .001, .04)
def yankili(y, sn=.12, s=.3, o=.12): return salon(gir(y, sn), s, o)
# ---- sapan: lastik gerilir (çekiş arttıkça oyun perdeyi yükseltir), bırakınca 'tvonng' ----
for v in (1, 2, 3, 4):
    r = R('lastik', v); sn = (.11, .13, .10, .14)[v - 1]; t = T(sn); f = (148, 164, 156, 140)[v - 1] * (1 + .22 * (t / sn)); d = sg.sawtooth(2 * np.pi * np.cumsum(f * (1 + .02 * lp(r.standard_normal(len(t)), 220) * 12)) / SR)
    y = rez(d, 520 + 60 * v, 3) + .7 * rez(d, 1180 + 90 * v, 4) + .25 * bp(r.standard_normal(len(t)), 900, 2600); E[f'lastik{v}'] = bicim([(tepe(y * np.sin(np.pi * t / sn) ** 1.1), .8, 0), (tepe(sweep(f * .75) * np.sin(np.pi * t / sn)), .35, 0)], -21)
E['tut'] = bicim([(tok(230, .05, .9), .8, 0), (toz(R('tut'), .07, 500, 2400), .3, 0), (boing(190, 215, .16, 22, .08), .3, .01)], -20)
E['gevse'] = bicim([(boing(230, 150, .30, 17, .10), .7, 0), (toz(R('gev'), .12, 400, 1800), .2, 0)], -21)
for v in (1, 2, 3):
    r = R('firlat', v); f = (112, 122, 104)[v - 1]; sn = .55; t = T(sn); fr = f * (1 + .55 * np.exp(-t * 26)); w = np.sign(np.sin(2 * np.pi * np.cumsum(fr) / SR)) * .3 + sg.sawtooth(2 * np.pi * np.cumsum(fr) / SR, .5); w = lp(w, 2600) * (1 + .45 * np.sin(2 * np.pi * 23 * t)) * np.exp(-t * 8.5)
    E[f'firlat{v}'] = bicim([(tok(165, .09, 1.3), .7, 0), (govde(r, .10, ((260, 1), (540, .8), (1100, .5)), 3, .005), .6, 0), (tik(r, .006, 1800), .4, 0), (tepe(w), .72, .002), (ruzgar(r, .50, 520, 3000, 1.6), .62, .015), (toz(r, .12, 500, 3000), .22, 0)], -14.5, tiz=3)
x = R('hava').standard_normal(n_(2.9)); k = n_(.5); y = bp(x, 260, 3600, 1) * (1 + .25 * np.sin(2 * np.pi * np.arange(len(x)) / SR * 5 / 2.4)); y[:k] = y[:k] * np.sin(np.linspace(0, np.pi / 2, k)) + y[-k:] * np.cos(np.linspace(0, np.pi / 2, k)); E['hava'] = tepe(y[:-k], .5)   # uçarken kulağa gelen rüzgâr (döngü)
# ---- malzemeler: hafif (h) ve ağır (a) çarpma, kırılma (k) ----
for v in (1, 2, 3):
    r = R('th', v); f = (330, 392, 290)[v - 1]; E[f'tahta_h{v}'] = bicim([(govde(r, .08, ((420, 1), (880, .8), (1650, .5)), 6, .003), .6, 0), (tik(r), .35, 0), (cubuk(r, f, TAHTA, .10, .7, .55), .9, 0), (tok(f * .55, .05, .5), .5, 0)], -18)
    r = R('ta', v); f = (232, 262, 208)[v - 1]; E[f'tahta_a{v}'] = bicim([(govde(r, .16, ((240, 1), (430, .9), (760, .7), (1250, .5), (2100, .3)), 5), 1.15, 0), (tik(r, .01, 900), .5, 0), (cubuk(r, f, TAHTA, .15, .5, .66), .62, 0), (tok(110, .12, 1.0), .42, 0), (cubuk(r, f * 1.5, TAHTA, .08, .6, .6), .35, r.uniform(.03, .06)), (toz(r, .12, 400, 2500), .25, .01)], -14, tiz=4)
for v in (1, 2):
    r = R('tk', v); y = [(govde(r, .2, ((220, 1), (460, 1), (900, .8), (1700, .5)), 3.5, .012), 1, 0), (tok(110, .13, 1.2), .6, 0), (yirt(r, .16, 700, 5200, 70), .8, 0), (cit(r, 90, .20, 600, 5200, .4), .9, 0), (cit(r, 16, .34, 350, 1900, .9), .6, .03)]
    for j in range(5): y.append((cubuk(r, r.uniform(330, 780), TAHTA, .08, .7, .55), .42 * r.uniform(.6, 1), .10 + .085 * j + r.uniform(0, .04)))
    E[f'tahta_k{v}'] = bicim([(yankili(karis(y)), 1, 0)], -13, tiz=4)
for v in (1, 2, 3):
    r = R('bh', v); f = (1180, 1390, 1050)[v - 1]; E[f'buz_h{v}'] = bicim([(tik(r, .004, 4000), .3, 0), (cubuk(r, f, CAM, .22, .9, .5), .6, 0), (tok(420, .04, .5), .5, 0)], -20)
    r = R('ba', v); f = (640, 730, 580)[v - 1]; E[f'buz_a{v}'] = bicim([(govde(r, .13, ((330, 1), (820, .8), (1700, .7), (3300, .5)), 7, .004), .7, 0), (tik(r, .006, 3000), .5, 0), (cubuk(r, f, CAM, .20, .8, .55), .6, 0), (tok(150, .12, 1.0), .5, 0), (cit(r, 60, .09, 2000, 9000), .5, 0), (cam(r, 6, .12), .16, .02)], -15)
for v in (1, 2): r = R('bk', v); E[f'buz_k{v}'] = bicim([(yankili(karis([(tok(190, .10, 1.1), .9, 0), (cit(r, 260, .15, 1800, 10500), 1, 0), (cit(r, 50, .40, 1500, 8000, 1.0), .5, .05), (cam(r, 34, .55, 2100, 8000), .5, .02)]), .2, .5, .18), 1, 0)], -13.5)
for v in (1, 2, 3):
    r = R('sh', v); f = (240, 280, 215)[v - 1]; E[f'tas_h{v}'] = bicim([(govde(r, .07, ((380, 1), (760, .9), (1500, .6)), 3, .005), .7, 0), (tik(r, .007, 1200), .5, 0), (cubuk(r, f * 2.2, TAS, .06, .5, .7), .6, 0), (tok(f * .7, .07, .7), .9, 0), (toz(r, .06, 900, 3800), .2, 0)], -17)
    r = R('sa', v); f = (78, 86, 72)[v - 1]; E[f'tas_a{v}'] = bicim([(govde(r, .15, ((210, 1), (390, .9), (690, .8), (1150, .6), (2400, .3)), 2.2, .010), 1.2, 0), (tik(r, .012, 700), .5, 0), (tok(f * 1.25, .20, 1.3), .6, 0), (cubuk(r, 310, TAS, .09, .5, .75), .5, 0), (cit(r, 36, .16, 300, 2100), .5, .005), (toz(r, .24, 200, 1500), .4, .01)], -13, tiz=5)
for v in (1, 2):
    r = R('sk', v); y = [(govde(r, .26, ((200, 1), (370, 1), (700, .8), (1300, .5)), 1.8, .03), 1, 0), (tok(82, .26, 1.5), .75, 0), (cit(r, 110, .26, 260, 2600, .3), 1, 0), (toz(r, .5, 220, 1900), .5, .01)] + [(cubuk(r, r.uniform(420, 900), TAS, .05, .5, .7), .4 * r.uniform(.5, 1), .10 + .06 * j + r.uniform(0, .05)) for j in range(8)]; E[f'tas_k{v}'] = bicim([(yankili(karis(y)), 1, 0)], -12.5, tiz=5)
for v in (1, 2, 3):
    r = R('jh', v); f = (250, 290, 220)[v - 1]; E[f'jole_h{v}'] = bicim([(boing(f, f * 1.25, .26, 13, .16), .8, 0), (ezik(r, .08, 400, 1200), .4, 0), (kabar(r, 4, .08, 400, 1000), .2, .02)], -18.5)
    r = R('ja', v); f = (196, 220, 174)[v - 1]; E[f'jole_a{v}'] = bicim([(boing(f, f * 1.8, .46, 10.5, .20), .95, .004), (tok(130, .10, .9), .5, 0), (ezik(r, .17, 420, 1700, 2), .85, 0), (kabar(r, 10, .18, 300, 1000, .024), .4, .03)], -14.5)
for v in (1, 2): r = R('jk', v); E[f'jole_k{v}'] = bicim([(tok(135, .13, 1.2), .9, 0), (ezik(r, .28, 380, 2100, 1.8), .95, 0), (kabar(r, 34, .38, 300, 1700, .024), .9, .03), (boing(180, 400, .35, 14, .14), .4, .03)], -13.5)
for v in (1, 2): r = R('uh', v); t = T(.24); E[f'bulut_h{v}'] = bicim([(tepe(lp(r.standard_normal(len(t)), 900 + 200 * v) * np.sin(np.pi * t / .24) ** .7 * np.exp(-t * 9)), .8, 0), (tok(140 + 20 * v, .09, .4), .5, 0)], -21)
for v in (1, 2): r = R('uk', v); E[f'bulut_k{v}'] = bicim([(ruzgar(r, .45, 1500, 420, 2), .8, 0), (tok(170, .10, 1.0), .5, 0)] + [(can(m, .3, .8), .10, .05 + .05 * j) for j, m in enumerate((91, 96, 98, 103))], -17.5)
for v in (1, 2): r = R('lh', v); f = 210 + 34 * v; E[f'balon_h{v}'] = bicim([(boing(f, f * 1.12, .16, 28, .07), .8, 0), (tepe(rez(r.standard_normal(n_(.06)), 1300, 7) * np.exp(-T(.06) * 50)), .22, 0)], -20)
for v in (1, 2): r = R('lk', v); E[f'balon_k{v}'] = bicim([(tik(r, .010, 900), .9, 0), (tok(330, .055, 2.0), 1, 0), (toz(r, .07, 600, 5000), .6, .001), (ruzgar(r, .24, 2400, 700), .25, .02)], -16)   # yumuşak 'pat': kulağı ürkütmez
for v in (1, 2, 3): r = R('zem', v); E[f'zemin_h{v}'] = bicim([(govde(r, .07, ((280, 1), (520, .6)), 2.5, .006), .6, 0), (tok((150, 170, 135)[v - 1], .07, .8), .9, 0), (toz(r, .08, 400, 2600), .4, 0)], -20); E[f'zemin_a{v}'] = bicim([(govde(r, .14, ((190, 1), (330, .8), (620, .5)), 2, .012), .8, 0), (tok((98, 108, 90)[v - 1], .17, 1.2), .6, 0), (toz(r, .22, 300, 2300), .45, .004), (cit(r, 26, .16, 500, 2600, .5), .3, .01)], -15.5, tiz=4)
r = R('kay'); t = T(.7); E['kay'] = bicim([(tepe(bp(r.standard_normal(len(t)), 1300, 5200, 1) * np.sin(np.pi * t / .7) ** .8 * (1 + .4 * np.sin(2 * np.pi * 9 * t))), .5, 0), (tepe(kayan(620, 980, .7, 1, .02, 11) * np.sin(np.pi * t / .7) ** 1.4), .16, 0)], -22)
# ---- büyük çöküş: derin gürültü + malzemenin kendi döküntüsü ----
for v in (1, 2):
    r = R('cok', v); sn = 2.3; t = T(sn); z = np.interp(t, (0, .10, .5, 1.1, sn), (0, 1, .75, .3, 0)) ** 1.2; m = 1 + .7 * lp(r.standard_normal(len(t)), 14) * 38
    y = [(tepe(lp(r.standard_normal(len(t)), 170, 2) * z * np.clip(m, .1, 3)), .9, 0), (tepe(bp(r.standard_normal(len(t)), 220, 1900, 1) * z * np.clip(m, .1, 3)), .55, .02)]
    for j in range(9): d = 1.35 * (j / 9) ** 1.15 + r.uniform(0, .06); y.append((karis([(tok(r.uniform(70, 125), r.uniform(.14, .24), 1.1), .55, 0), (govde(r, r.uniform(.14, .24), ((r.uniform(180, 260), 1), (r.uniform(360, 520), .9), (r.uniform(700, 1100), .6)), 2.5, .015), .9, 0)]), .95 * (1 - .07 * j) * r.uniform(.6, 1), d))
    E[f'cokus{v}'] = kenar(bicim([(salon(gir(karis(y), .3), .9, .16), 1, 0)], -13, tiz=5), .001, .3)
def dokuntu(ad, f, n, hedef, sn=1.7):
    for v in (1, 2):
        r = R('dok', ad, v); y = np.zeros(n_(sn + .8))
        for j in range(n): d = sn * r.random() ** 1.35; koy(y, f(r), d, r.uniform(.25, 1) * (1 - .55 * d / sn))
        E[f'dok_{ad}{v}'] = kenar(bicim([(yankili(y, .2, .6, .16), 1, 0)], hedef), .001, .25)
dokuntu('tahta', lambda r: karis([(cubuk(r, r.uniform(180, 720), TAHTA, r.uniform(.07, .15), .6, .58), .9, 0), (tik(r), .3, 0), (govde(r, .08, ((r.uniform(260, 420), 1), (r.uniform(600, 1100), .7)), 5, .004), .6, 0)]), 26, -15.5)
dokuntu('buz', lambda r: karis([(cubuk(r, r.uniform(620, 1900), CAM, r.uniform(.12, .3), .8, .5), .6, 0), (tik(r, .004, 3500), .3, 0), (tok(r.uniform(150, 420), .06, .6), .4, 0)]), 28, -16.5)
dokuntu('tas', lambda r: karis([(cubuk(r, r.uniform(260, 800), TAS, r.uniform(.04, .09), .5, .72), .6, 0), (tok(r.uniform(85, 190), r.uniform(.08, .18), .9), .5, 0), (govde(r, .12, ((r.uniform(220, 380), 1), (r.uniform(500, 900), .8)), 2, .008), .8, 0), (toz(r, .09, 400, 2400), .25, 0)]), 22, -14.5)
dokuntu('jole', lambda r: karis([(boing(r.uniform(150, 420), r.uniform(260, 640), r.uniform(.16, .34), r.uniform(10, 16), .15), .8, 0), (ezik(r, .09, 400, 1400), .4, 0)]), 17, -16)
dokuntu('bulut', lambda r: karis([(tepe(lp(r.standard_normal(n_(.2)), 1100) * np.exp(-T(.2) * 16)), .8, 0), (can(r.choice([84, 86, 88, 91, 93, 96, 98]), .3, .6), .13, .02)]), 18, -18)
# ---- baloncuk patlar, arkadaş süzülür ve iner ----
for v in (1, 2, 3):
    r = R('pop', v); f = (380, 430, 340)[v - 1]; t = T(.16); p = sweep(f * (1 + 2.2 * (1 - np.exp(-t * 34)))) * np.exp(-t * 26) * np.clip(t / .0012, 0, 1)
    E[f'pop{v}'] = oda(karis([(tik(r, .005, 2500), .5, 0), (p, 1, 0), (kabar(r, 18, .22, 700, 2800, .014), .45, .01), (sprey(r, .12, 3000), .22, 0)] + [(can(m, .45, 1.0), .20, .05 + .055 * j) for j, m in enumerate((84, 88, 91, 96, 100)[:3 + v % 3])]), 0, -14.5)
E['suzul'] = oda(karis([(kalimba(m, .6), .55, j * .16) for j, m in enumerate((88, 86, 83, 81, 79, 76))] + [(ruzgar(R('suz'), 1.2, 900, 500), .16, 0)]), 0, -21)
E['indi'] = bicim([(tok(210, .06, .8), .7, 0), (toz(R('ind'), .08, 400, 2000), .3, 0), (marimba(76, .7, .3), .5, .02), (marimba(83, .7, .4), .5, .09)], -18.5)
for i, (N, u) in enumerate((((79, 83, 86), 91), ((81, 85, 88), 93), ((83, 87, 90, 95), 98))): E['yil_' + 'abc'[i]] = oda(karis([(can(m, .7, 1.1), .5, j * .055) for j, m in enumerate(N)] + [(kalimba(m - 12, .8), .5, j * .055) for j, m in enumerate(N)] + [(can(u, .6, 1.6), .45, len(N) * .055)] + [(can(m, .3, .9), .10, .24 + .05 * j) for j, m in enumerate((98, 103, 100, 107))]), 0, -16)
# ---- düzenekler ----
for v in (1, 2): f = 165 + 22 * v; E[f'mantar{v}'] = oda(karis([(tok(130, .08, .8), .6, 0), (boing(f, f * 2.7, .52, 8.5, .16, .5), .9, .004)] + [(marimba(m, .7, .4), .22, .06 + .07 * j) for j, m in enumerate((72, 79, 84))]), 0, -15)
for v in (1, 2): r = R('ruz', v); E[f'ruzgar{v}'] = bicim([(ruzgar(r, 1.3, 380, 1500, 1.6), .9, 0), (ruzgar(r, 1.0, 900, 2600, 2.2), .25, .15), (tepe(kayan(480, 760, 1.0, 1, .03, 5) * np.sin(np.pi * T(1.0) / 1.0) ** 1.5), .07, .1)], -18)
E['portal'] = oda(karis([(tepe(kayan(240, 960, .45, .7, .03, 14) * np.sin(np.pi * T(.45) / .45) ** .8), .35, 0), (ruzgar(R('por'), .5, 600, 3400), .35, 0)] + [(can(m, .5, 1.2), .24, .04 * j) for j, m in enumerate((79, 83, 86, 90, 91, 95, 98, 102))] + [(kalimba(m, .7), .4, .34) for m in (67, 74, 83)]), 0, -16)
E['dugme_bas'] = bicim([(tik(R('db'), .006, 1500), .5, 0), (tok(260, .05, .7), .9, 0), (marimba(79, .8, .4), .5, .05), (marimba(86, .85, .5), .6, .13)], -16)
r = R('kapi'); y = [(cubuk(r, 240 + 26 * j, TAHTA, .07, .6, .6), .6, .075 * j) for j in range(7)] + [(tepe(bp(r.standard_normal(n_(.6)), 300, 1500, 1) * np.interp(T(.6), (0, .05, .5, .6), (0, 1, .8, 0))), .25, 0), (tok(95, .16, 1), .8, .56)]; E['kapi'] = bicim([(yankili(karis(y)), 1, 0)], -16)
for v in (1, 2): r = R('gic', v); t = T(.5); f = 300 * (1 + .25 * np.sin(np.pi * t / .5)) * (1 + .1 * (v - 1)); w = sg.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 26 * t))); E[f'gicir{v}'] = bicim([(tepe((rez(w, 700, 4) + .5 * rez(w, 1500, 5)) * np.sin(np.pi * t / .5) ** 1.2), .6, 0)], -25)
r = R('ipk'); E['ipkop'] = bicim([(tik(r, .01, 1200), .8, 0), (boing(520, 210, .22, 26, .1), .6, 0), (yirt(r, .07, 900, 4200, 200), .5, 0)], -17)
# ---- kule kendini yeniden kurar (1,5 sn): bloklar uçuşup yerine oturur, son çan ----
r = R('kur'); N = (60, 62, 64, 67, 69, 72, 74, 76, 79); y = [(ruzgar(r, 1.35, 420, 2400, 1.7), .45, 0)]
for j, m in enumerate(N): d = .16 + .125 * j; y += [(cubuk(r, hz(m) * 1.0, TAHTA, .08, .6, .5), .6, d), (marimba(m, .8, .45), .55, d), (ruzgar(r, .12, 800, 2200), .10, d - .10)]
E['kurul'] = oda(karis(y + [(can(84, .6, 1.3), .25, 1.36), (can(91, .5, 1.3), .18, 1.40)]), 0, -16.5)
E['siradaki'] = oda(karis([(marimba(m, .8, .4), .6, .08 * j) for j, m in enumerate((72, 76, 79))]), 0, -20)
E['sonhak'] = oda(karis([(kalimba(m, .7), .6, .14 * j) for j, m in enumerate((67, 71, 74))] + [(can(86, .4, 1.1), .12, .42)]), 0, -20)
E['parla'] = oda(karis([(can(m, .4, 1.2), .3, .07 * j) for j, m in enumerate((86, 91, 95, 98))] + [(kalimba(m, .5), .4, .07 * j) for j, m in enumerate((74, 79, 83))]), 0, -20)
# ---- kutlamalar ----
def zafer(M, bas_n, b, vur, zil_, hedef, son=()):
    return oda(karis([(pirinc(midi(n), .7, d * b * .85), .48, t * b) for t, n, d in M] + [(pirinc(midi(n) - (3 if midi(n) % 12 in (0, 7, 2) else 4), .5, d * b * .85), .24, t * b) for t, n, d in M] + [(marimba(midi(n), .85, .6), .5, t * b) for t, n, d in M] + [(can(midi(n) + 12, .5), .15, t * b) for t, n, d in M] + [(bas(midi(n), .9, .5), .8, t * b) for t, n in bas_n] + [(davul(95, .9), .7, t * b) for t in vur] + [(alkis(.6, R('k', t)), .42, t * b) for t in vur[1::2]] + [(tef(.5), .32, t * b) for t in zil_] + [(can(m, .5, 1.4), .14, (vur[-1] + .2 + j * .2) * b) for j, m in enumerate(son)]), 0, hedef)
h = .5
E['kurtuldu'] = zafer([(0, 'G4', .5), (.5, 'B4', .5), (1, 'D5', .5), (1.5, 'G5', 1), (2.5, 'E5', .5), (3, 'F#5', .5), (3.5, 'G5', 2)], [(0, 'G2'), (1.5, 'E3'), (2.5, 'C3'), (3, 'D3'), (3.5, 'G3')], h, (0, 1.5, 2.5, 3.5), np.arange(0, 4, .5), -15, (91, 95, 98, 103, 98, 103))
E['senlik'] = zafer([(0, 'D5', .5), (.5, 'D5', .5), (1, 'G5', 1), (2, 'B5', .5), (2.5, 'A5', .5), (3, 'G5', 1), (4, 'E5', .5), (4.5, 'G5', .5), (5, 'C6', 1), (6, 'B5', .5), (6.5, 'A5', .5), (7, 'F#5', .5), (7.5, 'A5', .5), (8, 'G5', 1.5), (9.5, 'D5', .5), (10, 'G5', 2.5)], [(0, 'G2'), (1, 'G3'), (2, 'D3'), (3, 'E3'), (4, 'C3'), (5, 'C3'), (6, 'D3'), (7, 'D3'), (8, 'G3'), (9.5, 'D3'), (10, 'G2')], .46, (0, 1, 2, 3, 4, 5, 6, 7, 8, 9.5, 10), np.arange(0, 10.5, .5), -14.5, (91, 95, 98, 103, 107, 98, 103, 107))
r = R('kon'); 
for v in (1, 2): r = R('kon', v); E[f'konfeti{v}'] = bicim([(tok(190, .06, 2), .8, 0), (cit(r, 60, .4, 2500, 9000, 1.0), .5, .02), (sprey(r, .3, 3000), .25, 0)], -20)
r = R('alk'); y = np.zeros(n_(1.9))
for j in range(46): d = 1.6 * r.random(); koy(y, alkis(r.uniform(.4, .8), np.random.default_rng(100 + j))[:n_(.09)] * np.exp(-T(.09)[:n_(.09)] * 26), d, r.uniform(.4, 1) * np.interp(d, (0, .2, 1.1, 1.6), (.4, 1, .9, .25)))
E['alkis'] = bicim([(yankili(y, .2, .5, .2), 1, 0)], -20)
E['say'] = bicim([(can(91, .6, 1.2), .6, 0), (marimba(79, .8, .5), .6, 0), (davul(120, .6), .4, 0)], -17)
# ---- arayüz ----
E['dugme1'] = bicim([(marimba(79, .7, .3), .8, 0), (tahta(1500, .5), .35, 0)], -19); E['dugme2'] = bicim([(marimba(74, .7, .3), .8, 0), (tahta(1250, .5), .35, 0)], -19.5)
E['ac'] = bicim([(ruzgar(R('ac'), .22, 700, 2400), .30, 0), (marimba(74, .6, .3), .5, .03), (marimba(79, .65, .35), .55, .11)], -20); E['kapat'] = bicim([(ruzgar(R('kp'), .2, 2200, 700), .28, 0), (marimba(79, .6, .3), .5, .02), (marimba(74, .55, .3), .5, .10)], -21)
E['kilit'] = bicim([(cubuk(R('kil'), 420, TAHTA, .06, .6, .5), .6, 0), (cubuk(R('kil2'), 390, TAHTA, .06, .6, .5), .5, .09), (marimba(67, .5, .3), .3, .02)], -21)
E['baslat'] = oda(karis([(marimba(m, .85, .6), .8, j * .07) for j, m in enumerate((67, 71, 74, 79, 83))] + [(ukulele(m, .7), .4, .35) for m in (67, 71, 74, 79)] + [(can(95, .5), .2, .35), (ruzgar(R('bas'), .5, 500, 2600), .2, 0)]), 0, -16)
E['pirilti'] = bicim([(can(m, .4, .9), .4, j * .05) for j, m in enumerate((95, 98, 102, 107))], -23)
# ---- dünyalara varış ----
E['varis_cayir'] = oda(karis([(ukulele(m, .75, .9), .4, .012 * j) for j, m in enumerate((67, 71, 74, 79))] + [(marimba(m, .8, .6), .6, .28 + .1 * j) for j, m in enumerate((74, 79, 83))] + [(tepe(kayan(f, f * 1.25, .07, 1) * np.sin(np.pi * T(.07) / .07)), .07, d) for f, d in ((3100, .62), (3500, .72), (3200, .84), (3600, 1.02))]), 0, -18)
E['varis_kumsal'] = oda(karis([(dalga(R('dal'), 1.8), .32, 0)] + [(celik(m, .75), .5, .25 + .11 * j) for j, m in enumerate((65, 69, 72, 74, 77))]), 0, -18)
E['varis_kar'] = oda(karis([(kutu(m, .7), .5, .12 * j) for j, m in enumerate((86, 81, 90, 88, 93))] + [(zil(.7, R('z', j)), .35, .12 * j) for j in range(8)] + [(ruzgar(R('kar'), 1.4, 700, 1500), .10, 0)]), 0, -18.5)
E['varis_seker'] = oda(karis([(boing(180 + 40 * j, 360 + 80 * j, .3, 12, .14), .5, .17 * j) for j in range(4)] + [(marimba(m, .85, .4), .5, .17 * j) for j, m in enumerate((70, 74, 77, 82))] + [(can(m, .5), .15, .68 + .06 * j) for j, m in enumerate((89, 94, 98))]), 0, -17.5)
E['varis_orman'] = oda(karis([(flut(m, .7, s), .42, d) for m, d, s in ((69, 0, .35), (76, .3, .35), (78, .6, .9))] + [(kalimba(m, .5), .28, .72 + .12 * j) for j, m in enumerate((81, 88, 90, 93))] + [(can(m, .3, 1.3), .07, .8 + .17 * j) for j, m in enumerate((100, 105, 102))]), 0, -18.5)
E['varis_gok'] = oda(karis([(yayli(m, 2.0), .34, .05 * j) for j, m in enumerate((58, 63, 67, 70))] + [(can(m, .5, 1.5), .22, .10 + .09 * j) for j, m in enumerate((75, 79, 82, 87, 91, 94, 99))] + [(ruzgar(R('gok'), 1.6, 500, 1400), .12, 0)]), 0, -18)
E['buyuk'] = oda(karis([(davul(82, .95, .4), .95, d) for d in (0, .3, .6, .75, .9)] + [(tok(70, .3, .8), .6, d) for d in (0, .3, .6, .9)] + [(pirinc(m, .65, .22), .3, d) for d in (0, .3) for m in (55, 62)] + [(pirinc(m, .75, .9), .36, .9) for m in (55, 62, 67, 71)] + [(can(m, .5), .16, 1.0 + .07 * j) for j, m in enumerate((86, 91, 95, 98))]), 0, -15)
# ---- karakterler ----
def ses(N, A, hedef=-18, boy=1.0, pz=0, hv=.05, th=1, tit=6): return bicim([(salon(gir(yavru(N, A, boy, pz, tit, hv, th)), .35, .14), 1, 0)], hedef)
def hece(L, sesli, ara=0.0):
    """[(süre, f0, f1, ünlü)] → art arda, dudakla ayrılmış heceler"""
    N, A, t = [], [], 0.0
    for sn, a, b, u in L: N += [(t, a), (t + sn * .9, b)]; A += [(t, u, 0), (t + min(.03, sn * .2), u, 1), (t + sn * .7, u, .8), (t + sn * .95, sesli, .04)]; t += sn + ara
    N.append((t + .01, L[-1][2])); A.append((t + .01, sesli, 0)); return N, A
P = 1.12   # Pırıl: minik, tatlı, biraz genizden
E['piril_firla1'] = ses([(0, 400), (.10, 560), (.45, 820), (.8, 760), (.95, 600)], [(0, 'u', 0), (.03, 'u', .8), (.14, 'i', 1), (.6, 'i', .9), (.8, 'e', .6), (.95, 'e', 0)], -17, P, 0, .05, 11, 7)      # 'uuiiii!'
E['piril_firla2'] = ses([(0, 420), (.12, 640), (.2, 600), (.5, 900), (.75, 700)], [(0, 'i', 0), (.02, 'i', .9), (.13, 'a', 1), (.4, 'a', 1), (.62, 'u', .7), (.75, 'u', 0)], -17, P, 0, .05, 12, 7)               # 'yahuu!'
E['piril_firla3'] = ses([(0, 480), (.35, 780), (.6, 860), (.85, 620)], [(0, 'e', 0), (.03, 'e', 1), (.4, 'i', 1), (.7, 'i', .7), (.85, 'i', 0)], -17, P, 0, .05, 13, 8)
E['piril_carp1'] = ses([(0, 520), (.05, 640), (.2, 360)], [(0, 'o', 0), (.012, 'o', 1), (.12, 'o', .7), (.2, 'm', 0)], -18, P, 0, .10, 14); E['piril_carp2'] = ses([(0, 600), (.04, 700), (.12, 470), (.26, 520)], [(0, 'u', 0), (.012, 'u', 1), (.1, 'u', .3), (.14, 'a', .7), (.26, 'a', 0)], -18, P, 0, .10, 15); E['piril_carp3'] = ses([(0, 460), (.06, 580), (.24, 420)], [(0, 'e', 0), (.015, 'e', 1), (.14, 'e', .6), (.24, 'm', 0)], -18, P, 0, .12, 16)
def kik(n, f, th, boy=P): N, A = hece([(.105, f * 1.12 * (1 - .03 * j + .08 * (j % 2)), f * .92, 'i' if j % 2 else 'e') for j in range(n)], 'e', .012); return ses(N, A, -19, boy, 0, .16, th)
E['piril_kikir1'] = kik(4, 560, 17); E['piril_kikir2'] = kik(5, 520, 18); E['piril_kikir3'] = kik(3, 610, 19)
for v, N in enumerate(([(.13, 480, 620, 'i'), (.13, 520, 700, 'i'), (.34, 560, 860, 'a')], [(.16, 520, 760, 'a'), (.30, 700, 880, 'i')], [(.10, 500, 640, 'e'), (.10, 560, 700, 'e'), (.10, 620, 780, 'e'), (.30, 700, 900, 'i')]), 1): E[f'piril_sevin{v}'] = ses(*hece(N, 'e', .02), -17.5, P, 0, .05, 20 + v, 7)
E['piril_ger1'] = ses([(0, 380), (.2, 430), (.42, 560)], [(0, 'm', 0), (.04, 'm', .9), (.3, 'm', 1), (.42, 'm', 0)], -20, P, 0, .05, 24, 9); E['piril_ger2'] = ses([(0, 420), (.15, 470), (.3, 640)], [(0, 'm', 0), (.03, 'm', .9), (.2, 'u', .7), (.3, 'u', 0)], -20, P, 0, .06, 25, 9)
E['piril_mir1'] = ses([(0, 420), (.18, 500), (.36, 430), (.55, 520)], [(0, 'm', 0), (.04, 'm', .9), (.22, 'u', .6), (.4, 'm', .8), (.55, 'm', 0)], -21, P, 0, .05, 26); E['piril_mir2'] = ses([(0, 560), (.12, 470), (.3, 600)], [(0, 'u', 0), (.03, 'u', .8), (.14, 'm', .4), (.2, 'u', .8), (.3, 'u', 0)], -21, P, 0, .05, 27)
# Feza: sözsüz, kısa, çocukça sevinç ve güç sesleri (çizgi film gibi)
FZ = 1.04
for v, N in enumerate(([(.42, 380, 520, 'e')], [(.14, 370, 460, 'o'), (.34, 430, 540, 'e')], [(.12, 400, 470, 'a'), (.12, 400, 480, 'a'), (.3, 440, 500, 'a')]), 1): E[f'feza_sevin{v}'] = ses(*hece(N, 'i' if v < 3 else 'm', .02), -19, FZ, 0, .08, 30 + v, 5)
E['feza_guc1'] = ses([(0, 300), (.25, 350), (.4, 330)], [(0, 'm', 0), (.04, 'm', .8), (.3, 'm', .9), (.4, 'm', 0)], -23, FZ, .06, .10, 34, 8); E['feza_guc2'] = ses([(0, 330), (.18, 380), (.32, 350)], [(0, 'i', 0), (.04, 'm', .8), (.22, 'm', .8), (.32, 'm', 0)], -23, FZ, .05, .10, 35, 8)
# Bilbo: tombul, yumuşak 'hav'
def hav(f, th, sn=.17): return bicim([(salon(gir(yavru([(0, f * .8), (.03, f * 1.5), (.09, f * 1.2), (sn, f * .62)], [(0, 'u', 0), (.012, 'o', .9), (.05, 'a', 1), (sn * .7, 'o', .7), (sn, 'u', 0)], .82, .35, 4, .22, th)), .35, .14), 1, 0), (tok(f * .6, .05, .8), .25, 0)], -17.5)
E['bilbo_hav1'] = hav(290, 40); E['bilbo_hav2'] = hav(320, 41, .15); a, b = hav(300, 42, .14), hav(335, 43, .16); E['bilbo_hav3'] = bicim([(a, .9, 0), (b, 1, .21)], -17.5)
E['bilbo_sevin1'] = bicim([(hav(330, 44, .13), .8, 0), (hav(360, 45, .13), .9, .17), (yavru([(0, 420), (.2, 620), (.45, 480)], [(0, 'm', 0), (.04, 'm', .8), (.2, 'i', .6), (.45, 'm', 0)], .9, .05, 7, .1, 46), .5, .38)], -18); E['bilbo_sevin2'] = bicim([(yavru([(0, 400), (.15, 560), (.3, 430), (.5, 600)], [(0, 'm', 0), (.04, 'u', .7), (.2, 'u', .5), (.35, 'u', .8), (.5, 'm', 0)], .88, .08, 7, .1, 47), .7, 0), (hav(340, 48, .14), .9, .55)], -18)
r = R('sol'); y = np.zeros(n_(1.0)); [koy(y, tepe(bp(r.standard_normal(n_(.13)), 600 + 250 * (j % 2), 2600, 1) * np.sin(np.pi * T(.13) / .13) ** 1.4), .16 * j, .9 if j % 2 else .6) for j in range(6)]; E['bilbo_mir1'] = bicim([(y, .8, 0)], -26)
E['bilbo_mir2'] = ses([(0, 300), (.2, 380), (.5, 260)], [(0, 'm', 0), (.05, 'm', .8), (.3, 'm', .7), (.5, 'm', 0)], -23, .85, .1, .1, 49)
# arkadaşlar: mah_ = baloncuktan seslenir (boğuk), sev_ = kurtulunca sevinir
def bogukla(x): return kenar(tepe(lp(x, 1900) + .25 * rez(x, 620, 3), .9), .002, .05)
def mee(f, sn, th, boy=1.0): t = T(sn); return tepe(yavru([(0, f * .95), (.06, f * 1.08), (sn * .7, f), (sn, f * .85)], [(0, 'm', 0), (.05, 'm', .5), (.09, 'e', 1), (sn * .75, 'e', .8), (sn, 'e', 0)], boy, 0, 6, .08, th) * (1 + .42 * np.sin(2 * np.pi * 8.5 * t)))
ARK = {
 'kuzu': (lambda v: mee((470, 520)[v], (.5, .62)[v], 50 + v, 1.12), lambda v: karis([(mee(500, .26, 52, 1.12), .9, 0), (mee((580, 620)[v], .5, 53 + v, 1.12), 1, .30)])),
 'kaplumbaga': (lambda v: yavru([(0, 250), (.25, 300), (.6, 240)], [(0, 'm', 0), (.06, 'm', .8), (.25, 'o', .9), (.6, 'm', 0)], .95, .04, 4, .06, 55 + v), lambda v: yavru(*hece([(.26, 260, 330, 'o'), (.44, 320, (430, 400)[v], 'o')], 'm', .04), .95, .03, 4.5, .06, 57 + v)),
 'penguen': (lambda v: yavru(*hece([(.13, 430, 390, 'a'), (.17, 450, 370, 'a')], 'm', .03), .92, .5, 5, .1, 60 + v), lambda v: yavru(*hece([(.10, 440, 500, 'a'), (.10, 470, 540, 'a'), (.26, 500, (640, 600)[v], 'e')], 'm', .03), .95, .42, 5, .1, 62 + v)),
 'ayicik': (lambda v: yavru([(0, 270), (.2, 330), (.5, 290)], [(0, 'm', 0), (.05, 'm', .9), (.25, 'u', .7), (.5, 'm', 0)], .92, .08, 5, .08, 65 + v), lambda v: yavru(*hece([(.2, 290, 360, 'o'), (.4, 340, (450, 420)[v], 'a')], 'm', .03), .94, .08, 5, .08, 67 + v)),
 'baykus': (lambda v: karis([(flut(74, .8, .22), .9, 0), (flut(72, .8, .42), 1, .28)]), lambda v: karis([(flut(74, .8, .14), .9, 0), (flut(76, .8, .14), .9, .18), (flut((81, 79)[v], .85, .42), 1, .36), (yavru([(0, 660), (.3, 860)], [(0, 'u', 0), (.03, 'u', .8), (.24, 'u', .8), (.3, 'u', 0)], 1, 0, 9, .15, 70 + v), .3, .38)])),
 'tavsan': (lambda v: yavru(*hece([(.09, 760, 860, 'i'), (.14, 800, 900, 'i')], 'e', .04), 1.25, 0, 6, .14, 72 + v), lambda v: yavru(*hece([(.08, 740, 860, 'i'), (.08, 800, 920, 'i'), (.08, 860, 980, 'i'), (.2, 900, (1100, 1020)[v], 'i')], 'e', .03), 1.25, 0, 7, .12, 74 + v))}
for ad, (m, s) in ARK.items():
    for v in (0, 1): E[f'mah_{ad}{v + 1}'] = bicim([(gir(bogukla(m(v)), .1), 1, 0)], -21); E[f'sev_{ad}{v + 1}'] = bicim([(yankili(tepe(s(v))), 1, 0)], -17.5)
# küçük şakalar
r = R('hap'); E['hapsir'] = bicim([(yavru([(0, 400), (.14, 460), (.2, 450), (.40, 640), (.46, 660)], [(0, 'a', 0), (.03, 'a', .5), (.13, 'a', .1), (.2, 'a', .55), (.4, 'a', .8), (.46, 'a', 0)], 1.1, 0, 5, .22, 80), .55, 0), (tepe(bp(r.standard_normal(n_(.16)), 2600, 9000) * np.interp(T(.16), (0, .01, .16), (0, 1, 0)) ** 1.5), .42, .56), (yavru([(0, 720), (.08, 800), (.24, 440)], [(0, 'i', 0), (.01, 'i', 1), (.1, 'u', .9), (.24, 'u', 0)], 1.1, 0, 5, .12, 81), .9, .62)], -20)
E['esne'] = ses([(0, 380), (.35, 560), (.9, 420), (1.15, 340)], [(0, 'a', 0), (.12, 'a', .5), (.4, 'a', 1), (.85, 'o', .7), (1.05, 'm', .3), (1.15, 'm', 0)], -22, 1.08, 0, .18, 82, 3)
for v in (1, 2, 3): r = R('tip', v); E[f'tip{v}'] = bicim([(tok(180 + 25 * v, .035, .6), .7, 0), (toz(r, .05, 500, 2600), .3, 0)], -25)
# ---- dünya esintileri: çok hafif döngüler ----
def dongu(y, g=1.0):   # sonu başına yumuşakça karışır
    k = n_(1.0); a = np.linspace(0, np.pi / 2, k); y = y.copy(); y[:k] = y[:k] * np.sin(a) + y[-k:] * np.cos(a); return y[:-k]
def esinti(r, sn, a, b, ders=.6): t = T(sn); m = 1 + ders * lp(np.pad(r.standard_normal(len(t)), 0), .35, 1) * 90; return tepe(bp(r.standard_normal(len(t)), a, b, 1) * np.clip(m, .15, 2.2))
def ortam(ad, sn, kat, hedef=-26):
    y = dongu(karis(kat)[:n_(sn + 1)]); y = np.tanh(y * 1.1); y = y * db(hedef - lufs(y)); E['ortam_' + ad] = sinirla(y, -6)
def cik(f, r): n = int(r.integers(2, 5)); return karis([(tepe(kayan(f * r.uniform(.95, 1.1), f * r.uniform(1.1, 1.35), .07, 1) * np.sin(np.pi * T(.07) / .07) ** 1.3), r.uniform(.6, 1), .11 * j) for j in range(n)])
r = R('oc'); ortam('cayir', 15, [(esinti(r, 16, 250, 1400), .35, 0)] + [(cik(r.uniform(2300, 3700), r), r.uniform(.05, .13), d) for d in np.sort(r.uniform(1, 14, 9))], -29)
r = R('ok'); ortam('kumsal', 16, [(dalga(r, 5.6, .45), .8, .1), (dalga(r, 5.4, .42), .7, 5.2), (dalga(r, 5.8, .47), .8, 10.4), (esinti(r, 17, 300, 1800, .3), .10, 0)], -28)
r = R('oka'); ortam('kar', 14, [(esinti(r, 15, 350, 1100, .9), .6, 0), (esinti(r, 15, 1200, 2600, .9), .16, 0)] + [(zil(.5, R('zz', j)), .10, d) for j, d in enumerate(r.uniform(1, 13, 7))], -30)
r = R('os'); ortam('seker', 14, [(esinti(r, 15, 400, 1600, .4), .16, 0)] + [(kabar(r, 5, .3, 500, 1500, .03), r.uniform(.12, .3), d) for d in np.sort(r.uniform(.5, 13.5, 14))] + [(can(int(m), .3, 1.2), .05, d) for m, d in zip(r.choice([89, 94, 98, 101], 6), r.uniform(1, 13, 6))], -31)
r = R('oo'); ortam('orman', 16, [(esinti(r, 17, 200, 900), .5, 0)] + [(karis([(flut(67, .6, .3), .8, 0), (flut(65, .6, .7), 1, .42)]), .10, d) for d in (3.1, 11.6)] + [(kalimba(int(m), .4), .05, d) for m, d in zip(r.choice([81, 88, 90, 93, 95], 10), r.uniform(1, 15, 10))], -29)
r = R('og'); ortam('gok', 14, [(esinti(r, 15, 300, 1300, .8), .6, 0), (esinti(r, 15, 1500, 3400, .7), .12, 0)] + [(can(int(m), .25, 1.4), .04, d) for m, d in zip(r.choice([87, 91, 94, 99], 7), r.uniform(1, 13, 7))], -30)
E = {k: v if k == 'hava' or k.startswith('ortam_') else kirp(v) for k, v in E.items()}
if __name__ == '__main__':
    if '--tayf' in sys.argv:
        L = [(a, x) for a, x in E.items() if not a.startswith('ortam')]
        for i in range(0, len(L), 42): tayf(os.path.join(ATO, '..', f'tayf{i // 42 + 1}.png'), L[i:i + 42], kol=7)
    D = {}
    for a, x in E.items():
        assert np.isfinite(x).all() and np.abs(x).max() < .99, a
        D[a] = mp3('e_' + a, x, 40 if a.startswith('ortam_') or a == 'hava' else 64 if len(x) < SR * .9 else 80, 32000 if a.startswith('ortam_') else 44100)
    paket('efekt.js', 'SES_EFEKT', D, 'uretim/efekt.py yazar; elle değiştirme. Bütün efektler hesapla üretildi (mp3, base64).'); print(len(D), 'ses, toplam', round(sum(len(x) for x in E.values()) / SR, 1), 'sn')
    for a, x in E.items(): print(f"{a:16} {len(x) / SR:5.2f} sn {lufs(x, True):6.1f} L küçük hoparlörde {lufs(hp(x, 300, 4), True):6.1f} tepe {20 * np.log10(np.abs(x).max() + 1e-9):5.1f}")
