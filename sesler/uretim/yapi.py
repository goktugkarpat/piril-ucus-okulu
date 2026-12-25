"""Ses yapı taşları (Meyve Şöleni'nin üretim betiklerinden): kırılma, su, hava, çalgı ve minik karakter sesleri."""
from arac import *
def R(*a): return np.random.default_rng(sum((i + 1) * 7919 * (sum(map(ord, str(q)))) for i, q in enumerate(a)) % (2 ** 31))
def tok(f, sn=.12, dus=.7, bosluk=()):
    """kabuğun tok vuruşu; bosluk: içi dolu meyvenin tınladığı yerler"""
    t = T(sn * 2.4); y = sweep(f * (1 + dus * np.exp(-t * 60))) * np.exp(-t * 6.9 / sn / 1.6)
    for q, a in bosluk: y += a * np.sin(2 * np.pi * q * t + 1) * np.exp(-t * 6.9 / (sn * .55))
    return kenar(y, .0008, .02)
def cit(r, yogun, sn, alt, ust, kuyruk=.0):
    """çıtırtı: sıklığı hızla azalan yüzlerce minik kırılma, her birinin ayrı tınısı var"""
    n = n_(sn + .05); y = np.zeros(n); m = int(yogun)
    for i in range(m):
        d = sn * r.random() ** (2.4 - kuyruk); f = alt * (ust / alt) ** r.random(); u = r.uniform(.0012, .005); t = T(u * 3); g = r.uniform(.25, 1) ** 1.6 * np.exp(-2.4 * d / sn)
        koy(y, (np.sin(2 * np.pi * f * t + r.uniform(0, 6)) + .7 * r.standard_normal(len(t))) * np.exp(-t / u * 2.2), d, g)
    return tepe(hp(lp(y, min(ust * 1.4, 15000)), alt * .5))
def kabar(r, adet, sn, alt, ust, uz=.018):
    """su kabarcıkları: perdesi yükselen minik 'blup'lar → sulu his"""
    y = np.zeros(n_(sn + .12))
    for i in range(adet):
        d = sn * r.random() ** 1.5; f = alt * (ust / alt) ** r.random(); u = uz * r.uniform(.5, 1.5) * (700 / f) ** .35; t = T(u * 5); koy(y, np.sin(2 * np.pi * np.cumsum(f * (1 + r.uniform(.3, 1.4) * t / (u * 5))) / SR) * np.exp(-t / u) * np.clip(t / .001, 0, 1), d, r.uniform(.3, 1) * np.exp(-2.8 * d / sn))   # geç damlalar kısık: 'blup' tek başına öne çıkmasın
    return tepe(y)
def sprey(r, sn, alt=2500, ust=11000): t = T(sn * 1.6); return tepe(bp(r.standard_normal(len(t)), alt, ust) * np.clip(t / .006, 0, 1) * np.exp(-t * 6.9 / sn / 1.2) * (1 + .5 * lp(r.standard_normal(len(t)), 60) * 12))
def ezik(r, sn, f0, f1, q=2.5):
    """yumuşak 'şlap': kayan tınılı ıslak gürültü"""
    n = n_(sn); x = r.standard_normal(n + 400); y = np.zeros(n); b = 220; w = np.hanning(b * 2)
    for i in range(0, n - b * 2, b): a = i / n; f = f0 * (f1 / f0) ** a; s = bp(x[i:i + b * 2 + 200], f / (1 + .6 / q), min(f * (1 + .6 / q), 16000), 1)[200:]; y[i:i + b * 2] += s * w
    t = np.arange(n) / n; return tepe(y * np.clip(t / .03, 0, 1) * (1 - t) ** 1.7)
def yirt(r, sn, alt, ust, dis=140):
    """lifli/kabuklu yırtılma"""
    t = T(sn); m = .35 + .65 * (np.abs(lp(r.standard_normal(len(t)), dis)) * 12).clip(0, 1); return tepe(bp(r.standard_normal(len(t)), alt, ust) * m * np.clip(t / .003, 0, 1) * (1 - t / sn) ** 1.6)
def bicim(kat, hedef=-13, sn=None, tiz=0):
    """katman: (ses, kazanç, gecikme)"""
    y = np.zeros(max(n_(g) + len(x) for x, _, g in kat)); [koy(y, x, g, k) for x, k, g in kat]
    y = hp(y, 55); y = np.tanh((y + (db(tiz) - 1) * hp(y, 3000, 1)) * 1.25); y = kenar(y[:n_(sn)] if sn else y, .0005, .05); 
    for _ in range(3): y = sinirla(y * db(hedef - lufs(y, True)), -1.2, .0008, .05)
    return y
def dizi(cal, N, ara, g=.8, **k): return [(cal(m, g, **k), 1, i * ara) for i, m in enumerate(N)]
def oda(y, sn, hedef): y = np.concatenate([y, np.zeros(n_(.35))]); return kenar(bicim([(salon(y, .8, .22), 1, 0)], hedef), .001, .25)
def karis(k): y = np.zeros(max(n_(d) + len(x) for x, _, d in k)); [koy(y, x, d, g) for x, g, d in k]; return y
UNLU = dict(a=(950, 1500, 2900), e=(620, 2200, 3000), i=(380, 2700, 3400), o=(560, 1050, 2800), u=(400, 900, 2600), m=(300, 1100, 2300))
def yavru(notalar, agiz, boy=1.0, puruz=.0, tit=5.5, hava=.05, tohum=1):
    """notalar [(sn, hz)], agiz [(sn, ünlü, açıklık)]"""
    r = np.random.default_rng(tohum); sn = notalar[-1][0]; t = T(sn); f = np.exp(np.interp(t, [a for a, _ in notalar], [np.log(b) for _, b in notalar])); f = lp(np.pad(f, (2000, 0), mode='edge'), 35, 1)[2000:] * (1 + .018 * np.sin(2 * np.pi * tit * t) * np.clip(t / .15, 0, 1) + .006 * lp(r.standard_normal(len(t)), 30) * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k ** 1.25 for k in range(1, 22) if k * f.max() < 15000); s = s * (1 - puruz * (.5 + .5 * np.sin(2 * np.pi * 34 * t))) + hava * r.standard_normal(len(t))
    ts = [a for a, _, _ in agiz]; g = np.interp(t, ts, [c for _, _, c in agiz]); g = lp(np.pad(g, (2000, 0), mode='edge'), 45, 1)[2000:]; y = np.zeros(len(t)); B = 256; w = np.hanning(2 * B); X = np.pad(s, (1024, 2 * B)); F = [np.interp(t, ts, [UNLU[u][i] * boy for _, u, _ in agiz]) for i in range(3)]
    for i in range(0, len(t), B):
        x = X[i:i + 1024 + 2 * B]; c = .28 * x; j = min(i, len(t) - 1)
        for q, (a, bw) in enumerate(((1, 110), (.55, 160), (.22, 240))): c = c + a * rez(x, F[q][j], F[q][j] / bw)
        c = c[1024:] * w; m = min(2 * B, len(t) - i); y[i:i + m] += c[:m]
    return kenar(tepe(y * g), .006, .04)
def cam(r, adet, sn, alt=2600, ust=9500, us=1.8):
    """ince buz/cam şıngırtısı: tiz, kısa, dağınık çınlamalar"""
    y = np.zeros(n_(sn + .5))
    for i in range(adet):
        d = sn * r.random() ** us; f = alt * (ust / alt) ** r.random(); t = T(r.uniform(.08, .4)); x = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 1.52 * t)) * np.exp(-t * r.uniform(14, 40)); koy(y, x, d, r.uniform(.2, 1) * np.exp(-1.6 * d / sn))
    return tepe(y)
def kayan(f0, f1, sn, bic=1.0, tit=0., tith=6): t = T(sn); a = (t / sn) ** bic; return sweep(f0 * (f1 / f0) ** a * (1 + tit * np.sin(2 * np.pi * tith * t)))
def ruzgar(r, sn, f0, f1, q=1.7):
    n = n_(sn); x = r.standard_normal(n + 2000); y = np.zeros(n); b = 256; w = np.hanning(b * 2)
    for i in range(0, n - b * 2, b): f = f0 * (f1 / f0) ** (i / n); y[i:i + b * 2] += bp(x[i:i + b * 2 + 300], f / q, f * q, 1)[300:] * w
    return tepe(y * np.sin(np.pi * np.arange(n) / n) ** 1.2)
def celik(m, g=.7, sure=.9):
    """çelik tava (kumsal)"""
    f = hz(m); t = T(sure); y = sum(a * np.sin(2 * np.pi * f * k * t + .3 * np.sin(2 * np.pi * 5.5 * t)) * np.exp(-t * dd) * np.clip(t / at, 0, 1) for k, a, dd, at in ((1, 1, 4.5, .003), (2.003, .55, 5.5, .012), (3.01, .28 * g, 8, .02), (4.1, .13 * g, 13, .004), (5.9, .06, 30, .001)) if f * k < 15000); return kenar(y * g, .0015, .1)
def kutu(m, g=.6, sure=1.3):
    """müzik kutusu / buz çanı (kar)"""
    f = hz(m); t = T(sure); y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dd) for k, a, dd in ((1, 1, 3.8), (1.003, .4, 3.4), (3.0, .16, 9), (6.27, .10 * g, 28)) if f * k < 16000); return kenar(y * g, .0012, .12)
def flut(m, g=.6, sure=.6):
    """yumuşak tahta flüt (gece)"""
    f = hz(m); t = T(sure); e = np.clip(t / .05, 0, 1) * np.clip((sure - t) / .14, 0, 1); v = 1 + .005 * np.sin(2 * np.pi * 4.8 * t) * np.clip(t / .25 - .5, 0, 1); ph = 2 * np.pi * np.cumsum(f * v) / SR; r = np.random.default_rng(int(m)); return kenar((np.sin(ph) + .22 * np.sin(2 * ph + .4) + .07 * np.sin(3 * ph) + .05 * bp(r.standard_normal(len(t)), f * .9, f * 2.2, 1)) * e * g, .004, .05)
def dalga(r, sn, tepe_=.45): t = T(sn); y = bp(r.standard_normal(len(t)), 300, 5200, 1); k = np.interp(t, (0, sn * tepe_, sn), (0, 1, 0)) ** 1.6; return tepe(lp(y, 2600, 1) * k)
def zil(g=.5, r=None): r = r or np.random.default_rng(8); t = T(.16); return kenar(sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (26 + 3 * i)) for i, f in enumerate((4120, 5080, 6230, 7350, 8810))) * .2 * g + hp(r.standard_normal(len(t)), 7500) * np.exp(-t * 60) * .06 * g, .002, .03)
def kirp(x):  # duyulmayan kuyruk dosyada yer tutmasın
    v = np.abs(x); k = np.where(v > max(v.max() * .004, .0012))[0][-1]; return kenar(x[:min(len(x), k + n_(.03))], .0005, .04)
def gir(y, boy=.12): return np.concatenate([y, np.zeros(n_(boy))])
def tumba(): t = T(.30); return kenar(sweep(230 * (1 + .5 * np.exp(-t * 55))) * np.exp(-t * 17) + lp(np.random.default_rng(3).standard_normal(len(t)), 2600) * np.exp(-t * 130) * .35, .001, .04)
def yayli(m, sn=2.9):
    f = hz(m); t = T(sn); y = np.zeros(len(t))
    for d in (-.006, 0, .0065): y += sum(np.sin(2 * np.pi * f * (1 + d) * k * t + k * 1.7 + d * 900) / k ** 1.9 for k in range(1, 7))
    return kenar(lp(y, 1500) * np.clip(t / .45, 0, 1) * np.clip((sn - t) / .9, 0, 1) ** 1.3, .01, .1)
# ---- 31–60. bölümlerin çalgıları (yeni altı dünya; yukarıdakilere dokunma: eski müzikler aynı kalsın)
def ksilofon(m, g=.7):
    """oyuncak ksilofon: kuru, kısa, tok"""
    f = hz(m); t = T(.6); y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dd) for k, a, dd in ((1, 1, 9), (3.0, .22 * g + .05, 20), (6.1, .10 * g, 45)) if f * k < 15000); koy(y, lp(np.random.default_rng(int(m)).standard_normal(n_(.01)), 3500) * np.exp(-T(.01) * 500), 0, .12 * g); return kenar(y * g, .001, .08)
def arp(m, g=.6, sure=1.9): x = tel(m, g, sure, .30, .9985, 11, .42); return kenar(lp(x, 3600) + .35 * np.sin(2 * np.pi * hz(m) * T(sure)) * np.exp(-T(sure) * 3.2) * g, .0015, .3)
def damla(m, g=.6):
    """akorda damlayan su: perdeye alttan, çabucak yükselir"""
    f = hz(m); t = T(.42); return kenar(sweep(f * (1 - .38 * np.exp(-t * 75))) * np.exp(-t * 13) * g + .18 * sweep(2 * f * (1 - .3 * np.exp(-t * 90))) * np.exp(-t * 26) * g, .003, .06)
def uflec(m, g=.6, sure=.5):
    """kalın tahta üflemeli (dino): hafif 'pıf' ile başlar"""
    f = hz(m); t = T(sure); e = np.clip(t / .035, 0, 1) * np.clip((sure - t) / .09, 0, 1); ph = 2 * np.pi * np.cumsum(f * (1 - .025 * np.exp(-t * 35)) * (1 + .005 * np.sin(2 * np.pi * 5 * t) * np.clip(t / .3 - .6, 0, 1))) / SR; r = np.random.default_rng(int(m) + 50); h = bp(r.standard_normal(len(t)), f * .9, min(f * 3, 9000), 1)
    return kenar((np.sin(ph) + .12 * np.sin(2 * ph) + .26 * np.sin(3 * ph) + .07 * np.sin(5 * ph) + h * (.05 + .35 * np.exp(-t * 45))) * e * g, .004, .04)
def fagot(m, g=.6, sure=.4): f = hz(m); t = T(sure); ph = 2 * np.pi * f * t; e = np.clip(t / .02, 0, 1) * np.clip((sure - t) / .07, 0, 1) * (1 - .3 * t / sure); return kenar(lp(sum(np.sin(k * ph + k) * a for k, a in ((1, 1), (2, .55), (3, .7), (4, .28), (5, .35), (6, .12), (7, .16))), 1700) * e * g * .6, .003, .03)
def kosdavul(f=72, g=.8): t = T(.55); return kenar((sweep(f * (1 + .8 * np.exp(-t * 32))) * np.exp(-t * 8) + .38 * sweep(f * 2.1 * (1 + .4 * np.exp(-t * 30))) * np.exp(-t * 15)) * g + lp(np.random.default_rng(12).standard_normal(len(t)), 1300) * np.exp(-t * 75) * .4 * g, .001, .08)
def bulutses(m, g=.5, sure=2.5):
    """yumuşak geniş sentez (uzay): ağır girer, hafifçe dalgalanır"""
    f = hz(m); t = T(sure); y = sum(np.sin(2 * np.pi * f * (1 + d) * k * t + 1.3 * k + 700 * d) / k ** 2.1 * (1 + .25 * np.sin(2 * np.pi * .35 * t + k)) for d in (-.004, .0035) for k in (1, 2, 3, 5)); return kenar(lp(y, 2200) * np.clip(t / .5, 0, 1) * np.clip((sure - t) / .8, 0, 1) * g * .6, .01, .1)
def isik(m, g=.5):
    """ışıltı: parlaklığı hemen sönen yumuşak çınlama"""
    f = hz(m); t = T(1.2); return kenar(np.sin(2 * np.pi * f * t + 1.1 * g * np.exp(-t * 9) * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 4.6) * g + .10 * np.sin(2 * np.pi * 4.01 * f * t) * np.exp(-t * 16) * g, .003, .12)
def suzulen(m, g=.6, sure=.8):
    """yuvarlak sentez ezgisi (uzay)"""
    f = hz(m); t = T(sure); e = np.clip(t / .06, 0, 1) * np.clip((sure - t) / .22, 0, 1); ph = 2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 4.6 * t) * np.clip(t / .3 - .5, 0, 1))) / SR; return kenar((np.sin(ph) + .25 * np.sin(2 * ph) + .13 * np.sin(3 * ph) + .3 * np.sin(1.003 * ph)) * e * g * .8, .005, .05)
def orgu(m, g=.6, sure=.4, tiz=3800):
    """atlıkarınca orgu: minik borular, hafif titrek, bağırmaz"""
    f = hz(m); t = T(sure); e = np.clip(t / .022, 0, 1) * np.clip((sure - t) / .06, 0, 1); v = 1 + .0035 * np.sin(2 * np.pi * 6.2 * t); y = 0
    for d, q in ((1, 1), (1.0045, .5)): ph = 2 * np.pi * np.cumsum(f * d * v) / SR; y = y + q * sum(a * np.sin(k * ph + k * d) for k, a in ((1, 1), (2, .42), (3, .20), (4, .14), (6, .04)) if f * k < 12000)
    h = bp(np.random.default_rng(int(m) + 9).standard_normal(len(t)), f, min(f * 4, 9000), 1) * np.exp(-t * 60) * .25; return kenar(lp(y * (1 + .06 * np.sin(2 * np.pi * 6.2 * t)) + h, tiz) * e * g * .62, .003, .03)
def keman(m, g=.6, sure=1.0):
    """sıcak yaylı topluluğu, ezgi çalacak kadar çabuk girer"""
    f = hz(m); t = T(sure); y = 0
    for i, d in enumerate((-.005, .001, .006)): ph = 2 * np.pi * np.cumsum(f * (1 + d) * (1 + .004 * np.sin(2 * np.pi * (4.7 + .4 * i) * t + i) * np.clip(t / .3 - .3, 0, 1))) / SR; y = y + sum(np.sin(k * ph + k * 1.7 + i) / k ** 1.45 for k in range(1, 9) if f * k < 9000)
    return kenar(lp(y, 2800) * np.clip(t / .11, 0, 1) * np.clip((sure - t) / .2, 0, 1) * g * .33, .005, .06)
