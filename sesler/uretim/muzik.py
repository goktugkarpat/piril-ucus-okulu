"""Özgün müzik → sesler/muzik_<ad>.js (menu + on iki dünya)     python muzik.py [ad …] [--tayf]
Her parçanın kendi ezgisi, tonu, ölçüsü ve çalgıları var; aynı anda dönen iki katman: a eşlik, b ezgi (oyun gidişine göre açılıp kısılır).
 menu   do, 100: tahta flüt + ukulele          cayir  sol, 114, hoplayan: marimba, ıslık gibi flüt, ukulele, pizzicato bas
 kumsal fa, 102, ada ritmi: çelik tava, tumba   kar    re, 3/4 vals: müzik kutusu, pizzicato, çıngırak
 seker  si bemol, 124, salınımlı: oyuncak piyano, tuba, alkış   orman  la dor, 80, gizemli ama sıcak: kalimba, flüt, yaylı
 gok    mi bemol, 6/8, süzülen: yaylı, çan, yumuşak trompet
 oyuncak  la, 126, muzip tik tak: ksilofon, müzik kutusu, oyuncak piyano   deniz  la bemol, 12/8, süzülen: arp, flüt, damla
 dino     mi (kalın yedili), 100, ağır neşeli adım: kocaman davul, tahta üflemeli, fagot   uzay  si, 5/4, ışıltılı: yumuşak sentez
 lunapark fa diyez, 3/4, 180: atlıkarınca orgu   masal  re bemol, 80, görkemli: yaylı, arp, çan, yumuşak boru"""
from yapi import *
PAY = .15   # dikişsiz döngü: dosyanın başına sondan, sonuna baştan bu kadar eklenir (ses.js PAY ile aynı)
class Parca:
    def __init__(s, bpm, vurus, salinim=.0, tohum=1): s.b = 60 / bpm; s.v = vurus; s.N = n_(vurus * s.b); s.sal = salinim; s.K = {}; s.r = np.random.default_rng(tohum); s.bel = {}
    def an(s, t): f = t % 1; k = .5 + s.sal; return (int(t) + (f / .5 * k if f <= .5 else k + (f - .5) / .5 * (1 - k))) * s.b
    def cal(s, kat, f, t, m, g=.7, kaz=1., pan=0., oda=.2, sn=None, oynak=.006):
        g = float(np.clip(g * (1 + .09 * s.r.standard_normal()), .08, 1)); q = round(g * 6) / 6 or .12; a = (f.__name__, m, q, None if sn is None else round(sn, 2))
        if a not in s.bel: s.bel[a] = f(m, q) if sn is None else f(m, q, sn)
        x = s.bel[a] * g / q * kaz; K = s.K.setdefault(kat, [np.zeros((2, s.N + n_(6))) for _ in (0, 1)]); z = max(0, s.an(t) + oynak * s.r.uniform(-1, 1)); p = (pan + 1) * np.pi / 4; X = np.array([x * np.cos(p), x * np.sin(p)]) * 1.41; koy(K[0], X, z); koy(K[1], X, z, oda)
    def bitir(s, hedef, fark=2):   # fark: ezgi eşlikten kaç dB önde
        Y = {}
        for k, (kuru, oda) in s.K.items():
            y = kuru + (salon(oda, 1.2, 1.0, 5500, 9) - oda); z = y[:, :s.N].copy(); q = y[:, s.N:]; z[:, :q.shape[1]] += q; z = hp(np.tile(z, 2), 45); Y[k] = z[:, s.N:2 * s.N]
        Y['b'] = Y['b'] * db(lufs(Y['a']) + fark - lufs(Y['b'])); g = db(hedef - lufs(sum(Y.values()))); return {k: v * g for k, v in Y.items()}
KOK = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
def akor(a):
    k = a[:2] if a[:2] in KOK else a[0]; e = a[len(k):]; r = KOK[k]; return r, [r % 12, (r + (3 if e.startswith('m') else 4)) % 12, (r + 7) % 12] + ([(r + 10) % 12] if e.endswith('7') else [])
def yakin(p, orta): return min((orta + d for d in range(-6, 7)), key=lambda n: ((n - p) % 12 != 0, abs(n - orta)))
def ses3(a, orta=62):   # akorun orta bölgede, birbirine yakın üç sesi
    p = akor(a)[1]; q = [p[0], p[1], p[3]] if len(p) > 3 else p; return sorted(yakin(x, orta) for x in q)
def kokb(a, alt=38): r = akor(a)[0]; return next(n for n in range(alt, alt + 12) if n % 12 == r)
def besb(a, alt=38): k = kokb(a, alt); return k + 7 if k + 7 < alt + 12 else k - 5
def uke(a):   # ukulele parmakları: g c e a tellerinde akorun en yakın sesleri
    p = akor(a)[1]; return [min((n for n in range(b, b + 6) if n % 12 in p), default=b) for b in (67, 60, 64, 69)]
def yari(a): return a if isinstance(a, tuple) else (a, a)
def dizi(L, t0=0):
    o = []; t = t0
    for q in L.split():
        n, d = q.split(':'); d = float(d)
        if n != '-': o.append((t, midi(n), d))
        t += d
    return o, t
def ezgi(L, AKOR, V, ad):
    o, t = dizi(L); assert abs(t - V * len(AKOR)) < 1e-6, (ad, t, V * len(AKOR)); u = top = 0
    for x, m, d in o:
        if x % (V / 2 if V != 3 else 3) == 0 or d >= 1.5: a = yari(AKOR[int(x // V)])[int(x % V >= V / 2)]; top += 1; u += m % 12 in akor(a)[1]
    print(ad, 'ezginin güçlü vuruşlarında akora oturan nota: %d/%d' % (u, top)); return o
def ikinci(m, a, enaz=3): p = akor(a)[1]; return next(m - x for x in range(enaz, 13) if (m - x) % 12 in p)
# ---- parçaya giren çalgılar
def vuru(m, g):
    a, y = m; T4 = uke(a); o = np.zeros(n_(.62)); L = T4 if y > 0 else T4[::-1][:3]; [koy(o, ukulele(n, g * (1 - .08 * i), .6, i), i * (.011 if y > 0 else .008)) for i, n in enumerate(L)]; return kenar(hp(o, 220) if y < 0 else o, .0005, .06)
def davulf(m, g): return davul(m, g)
def bas_(m, g, sn): return bas(m, g, sn)
def sal_(m, g): return salla(g, np.random.default_rng(m))
def tef_(m, g): return tef(g, np.random.default_rng(m))
def alk_(m, g): return alkis(g, np.random.default_rng(m))
def tah_(m, g): return tahta(m, g)
def zil_(m, g): return zil(g, np.random.default_rng(m))
def tum_(m, g): x = tumba(); h = 2 ** (m / 12); return np.interp(np.arange(0, len(x) - 1, h), np.arange(len(x)), x) * g
def flu_(m, g, sn): return flut(m, g, sn)
def yay_(m, g, sn): return yayli(m, sn) * g
def pir_(m, g, sn): return pirinc(m, g, sn)
def pizz(m, g): return lp(tel(m, g, .5, .30, .985, 9, .25), 3200) * .9
def oyp(m, g):   # oyuncak piyano
    f = hz(m); t = T(.7); y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in ((1, 1, 7), (2.01, .35, 9), (3.03, .16 * g + .05, 13), (5.9, .14 * g, 30)) if f * k < 15000); return kenar(y * g, .001, .06)
def tuba(m, g, sn): x = pirinc(m, g, sn); return lp(x, 700) * 1.7
def fir_(m, g): t = T(.16); return hp(np.random.default_rng(m).standard_normal(len(t)), 3200) * np.exp(-t * 26) * np.clip(t / .01, 0, 1) * g * .5
def menu():
    A = ['C', 'Am', 'F', 'G', 'C', 'Am', ('F', 'G'), 'C', 'F', 'C', 'Dm', 'G', 'F', 'Em', ('Dm', 'G'), 'C']; p = Parca(100, 64, .03, 8)
    M = ezgi("E5:1 G5:.5 C6:1.5 B5:1 A5:1.5 E5:.5 C5:2 F5:.5 A5:.5 C6:1 A5:1 F5:1 D5:1 G5:1 B5:2 E5:1 G5:.5 C6:1.5 D6:1 E6:1.5 C6:.5 A5:2 A5:1 C6:1 B5:1 D6:1 C6:3 -:1 "
             "A5:1.5 C6:.5 F6:2 E6:1 C6:1 G5:2 F5:1 A5:1 D6:1 A5:1 B5:2 G5:2 A5:.5 C6:.5 F6:1 E6:1 C6:1 B5:1 G5:1 E5:2 D5:.5 F5:.5 A5:1 B5:.5 G5:.5 D6:1 C6:3 -:1", A, 4, 'menu')
    for i, a in enumerate(A):
        t = i * 4
        for y, k in enumerate(yari(a)):
            q = uke(k); [p.cal('a', ukulele, t + y * 2 + j * .5, n, .55 - .06 * (j % 2), .50, .25, .25) for j, n in enumerate((q[1], q[2], q[0], q[3]))]; p.cal('a', bas_, t + y * 2, kokb(k), .62, .7, 0, .08, .9)
        for j in range(4): p.cal('a', sal_, t + j + .5, 2 + (i + j) % 4, .42, .30, -.4, .15)
        p.cal('a', davulf, t, 92, .5, .5, 0, .08)
        if i % 4 == 3: [p.cal('a', can, t + 2 + j * .5, n + 24, .35, .07, .4, .6) for j, n in enumerate(ses3(yari(a)[1]))]
    for t, m, d in M:
        p.cal('b', flu_, t, m, .72, .42, -.12, .34, d * .6 * .95); p.cal('b', kalimba, t, m - 12, .55, .26, .2, .3)
    return p, -20
def cayir():
    AA = ['G', 'G', 'C', 'G', 'Em', 'Am', 'D7', 'G']; A = AA + ['C', 'G', 'Am', 'Em', 'C', 'G', 'D', 'D7'] + AA; p = Parca(114, 96, .06, 3)
    MA = "D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1 E5:.5 G5:.5 D5:1 -:.5 D5:.5 E5:.5 F#5:.5 G5:1 E5:.5 G5:.5 C6:1 B5:.5 A5:.5 B5:1.5 G5:.5 D5:1 -:1 E5:.5 G5:.5 B5:1 A5:.5 G5:.5 E5:1 C6:.5 B5:.5 A5:1 E5:.5 A5:.5 C6:1 "
    M = ezgi(MA + "B5:.5 A5:.5 F#5:.5 A5:.5 D5:1 E5:.5 F#5:.5 G5:1 D5:.5 G5:1.5 -:1 E5:1 G5:.5 C6:1 B5:.5 C6:1 B5:1 G5:.5 D5:1 -:.5 G5:1 A5:1 C6:.5 E6:1 D6:.5 C6:1 B5:2 G5:1 -:1 C6:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 B5:.5 B5:.5 A5:.5 G5:.5 D5:1 G5:1 "
             "A5:.5 F#5:.5 A5:.5 D6:.5 C6:.5 A5:.5 F#5:.5 A5:.5 D6:1.5 C6:.5 A5:1 F#5:1 " + MA + "B5:.5 A5:.5 F#5:.5 A5:.5 C6:.5 A5:.5 D6:1 G5:1 B5:.5 G5:1.5 -:1", A, 4, 'cayir')
    for i, a in enumerate(A):
        t = i * 4; q = uke(a)
        for d, y, g in ((0, 1, .62), (1, 1, .74), (1.5, -1, .42), (2.5, -1, .42), (3, 1, .74), (3.5, -1, .46)): p.cal('a', vuru, t + d, (a, y), g, .5, .28, .16)
        for d, n in ((0, kokb(a)), (1.5, besb(a)), (2, kokb(a)), (3, besb(a))): p.cal('a', bas_, t + d, n, .8 if d in (0, 2) else .6, .8, 0, .06, .42)
        for j in range(8): p.cal('a', sal_, t + j * .5, 1 + (i * 8 + j) % 5, .6 if j % 2 else .33, .4, -.45, .1)
        p.cal('a', davulf, t, 92, .7, .6, 0, .08); p.cal('a', davulf, t + 2.5, 92, .5, .5, 0, .08); [p.cal('a', tah_, t + d, 1650, .5, .2, .5, .4) for d in (1, 3)]
        if i % 8 == 7: [p.cal('a', tah_, t + 2.5 + j * .25, (1250, 1450, 1650, 1950, 2250)[j], .4 + .05 * j, .17, .5, .4) for j in range(5)]
    for t, m, d in M:
        b = int(t // 32); p.cal('b', marimba, t, m, .82 if t % 1 == 0 else .68, .62, -.12, .24)
        if b == 1: p.cal('b', marimba, t, ikinci(m, A[int(t // 4)]), .5, .32, .25, .24); p.cal('b', flu_, t, m, .5, .16, .3, .4, d * .5)
        if b == 2: p.cal('b', flu_, t, m + 12, .5, .13, .3, .5, d * .5)
    for i in (3, 7, 11, 19, 23): [p.cal('b', kalimba, i * 4 + 3 + j * .25, n + 12, .5, .26, .4, .4) for j, n in enumerate(ses3(A[i], 67))]
    return p, -18.5
def kumsal():
    AA = ['F', 'Bb', 'C7', 'F', 'F', 'Bb', 'C7', 'F']; A = AA + ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C', 'C7'] + AA[4:] ; p = Parca(102, 80, 0, 5)
    M = ezgi("C5:.5 F5:1 A5:.5 C6:1 A5:1 D6:.5 C6:.5 Bb5:1 F5:.5 Bb5:1 D6:.5 C6:1 G5:.5 Bb5:1 G5:.5 E5:1 F5:1.5 C5:.5 F5:1 -:1 C5:.5 F5:1 A5:.5 C6:1 F6:1 D6:1.5 C6:.5 Bb5:1 D6:1 C6:.5 Bb5:.5 G5:.5 E5:1 G5:.5 Bb5:1 A5:.5 G5:.5 F5:1.5 -:1.5 "
             "A5:1.5 F5:.5 D5:1 F5:1 Bb5:1.5 F5:.5 D5:1 -:1 A5:.5 A5:1 C6:.5 A5:1 F5:1 G5:3 -:1 D6:1.5 A5:.5 F5:1 A5:1 D6:1 Bb5:.5 F5:1.5 -:1 E5:.5 G5:.5 C6:.5 E6:1 C6:.5 G5:1 Bb5:.5 A5:.5 G5:.5 F5:.5 E5:1 -:1 "
             "C5:.5 F5:1 A5:.5 C6:1 F6:1 D6:1.5 C6:.5 Bb5:1 D6:1 C6:.5 Bb5:.5 G5:.5 E5:1 G5:.5 Bb5:1 A5:.5 G5:.5 F5:1.5 -:1.5", A, 4, 'kumsal')
    for i, a in enumerate(A):
        t = i * 4
        for d, y, g in ((0, 1, .55), (.5, -1, .4), (1.5, -1, .55), (2, 1, .45), (3, 1, .5), (3.5, -1, .55)): p.cal('a', vuru, t + d, (a, y), g, .42, .3, .18)
        for d, n, s in ((0, kokb(a, 36), .7), (1.5, besb(a, 36), .4), (2, kokb(a, 36), .5), (3.5, besb(a, 36), .3)): p.cal('a', bas_, t + d, n, .82 if d == 0 else .65, .85, 0, .06, s)
        for d, k, g in ((0, -4, .55), (1, 3, .4), (1.5, 5, .5), (2.5, -4, .5), (3, 3, .42), (3.5, 5, .5)): p.cal('a', tum_, t + d, k, g, .5, -.35, .2)
        for j in range(16): p.cal('a', sal_, t + j * .25, 1 + (i + j) % 5, (.6, .2, .4, .25)[j % 4], .30, .45, .1)
        [p.cal('a', tah_, t + d, 2250, .5, .16, -.5, .4) for d in ((0, 1.5, 3) if i % 2 == 0 else (1, 2))]
    for t, m, d in M:
        p.cal('b', celik, t, m, .8 if t % 1 == 0 else .68, .5, -.1, .26)
        if 8 <= t // 4 < 16: p.cal('b', celik, t, ikinci(m, A[int(t // 4)]), .5, .27, .28, .26)
        elif d >= 1: p.cal('b', marimba, t, m - 12, .5, .22, .2, .2)
    return p, -18.5
def kar():
    AA = ['D', 'A', 'Bm', 'F#m', 'G', 'D', 'Em', 'A7']; A2 = ['D', 'A', 'Bm', 'F#m', 'G', 'A7', 'D', 'D']; A = AA + A2 + ['G', 'G', 'D', 'D', 'Em', 'A7', 'D', 'A7'] + A2; p = Parca(132, 96, 0, 6)
    M2 = "F#5:1 A5:1 D6:1 E6:2 C#6:1 D6:1 B5:1 F#5:1 A5:3 G5:1 B5:1 D6:1 C#6:1 B5:1 A5:1 D6:2 A5:1 D6:2 -:1 "
    M = ezgi("F#5:1 A5:1 D6:1 C#6:2 A5:1 B5:1 D6:1 F#6:1 C#6:3 B5:1 D6:1 B5:1 A5:2 F#5:1 G5:1 B5:1 G5:1 E5:3 " + M2 + "B5:1.5 C#6:.5 D6:1 G6:2 D6:1 A5:1.5 B5:.5 A5:1 F#6:2 -:1 E6:1 D6:.5 C#6:.5 B5:1 C#6:1 A5:1 E5:1 F#5:1 A5:1 F#5:1 E5:2 A5:1 " + M2, A, 3, 'kar')
    for i, a in enumerate(A):
        t = i * 3; q = ses3(a, 62); p.cal('a', bas_, t, kokb(a, 38) if i % 2 == 0 else besb(a, 38), .75, .8, 0, .1, .8)
        for d in (1, 2): [p.cal('a', pizz, t + d, n, .55 if d == 1 else .45, .42, x, .28) for n, x in zip(q, (-.3, 0, .3))]
        for j in range(6): p.cal('a', zil_, t + j * .5, 1 + j, .6 if j in (0, 2, 4) else .28, .42, .45, .2)
        if i % 8 < 4 or i >= 16: [p.cal('a', yay_, t, n, .5, .10, x, .3, 1.7) for n, x in zip(q, (-.4, .1, .4))]
        p.cal('a', davulf, t, 88, .5, .42, 0, .1)
    for t, m, d in M:
        p.cal('b', kutu, t, m, .75 if t % 3 == 0 else .62, .5, -.1, .34)
        if t // 3 >= 16: p.cal('b', can, t, m + 12, .4, .07, .3, .5)
        if 16 <= t // 3 < 24: p.cal('b', kutu, t, ikinci(m, A[int(t // 3)]), .5, .25, .25, .34)
        elif d >= 2: p.cal('b', flu_, t, m - 12, .5, .22, .2, .4, d * .42)
    return p, -19
def seker():
    AA = ['Bb', 'Gm', 'Cm', 'F7', 'Bb', 'Gm', ('Cm', 'F7'), 'Bb']; A = AA + ['Eb', 'Bb', 'C7', 'F', 'Eb', 'Bb', 'C7', 'F7'] + AA; p = Parca(124, 96, .13, 7)
    MA = "F5:.5 D5:.5 F5:.5 Bb5:1 F5:.5 D5:1 G5:.5 D5:.5 G5:.5 Bb5:1 A5:.5 G5:1 Eb5:.5 G5:.5 C6:.5 G5:.5 Eb6:1 C6:1 A5:.5 C6:.5 A5:.5 F5:.5 C5:1 -:1 F5:.5 D5:.5 F5:.5 Bb5:1 F5:.5 D6:1 D6:.5 C6:.5 Bb5:.5 G5:1 Bb5:.5 G5:1 C6:.5 Bb5:.5 G5:.5 Eb5:.5 F5:.5 A5:.5 C6:.5 A5:.5 Bb5:1 F5:.5 Bb5:1.5 -:1 "
    M = ezgi(MA + "G5:1 Eb5:.5 G5:.5 Bb5:1 G5:1 F5:1 D5:.5 F5:.5 Bb5:2 E5:.5 G5:.5 Bb5:.5 G5:.5 C6:1 Bb5:1 A5:2 C6:1 -:1 Eb6:1 D6:.5 C6:.5 Bb5:1 G5:1 D6:1 C6:.5 Bb5:.5 F5:2 E5:.5 G5:.5 C6:.5 E6:.5 D6:.5 C6:.5 Bb5:.5 G5:.5 A5:1 C6:1 F6:1 -:1 " + MA, A, 4, 'seker')
    for i, a in enumerate(A):
        t = i * 4
        for y, k in enumerate(yari(a)):
            u = t + y * 2; p.cal('a', tuba, u, kokb(k, 34) if y == 0 or isinstance(a, tuple) else besb(k, 34), .8, .75, 0, .1, .26); [p.cal('a', oyp, u + 1, n, .55, .28, x, .2) for n, x in zip(ses3(k, 63), (-.35, 0, .35))]; p.cal('a', oyp, u + 1.5, ses3(k, 63)[2], .35, .2, .35, .2)
        p.cal('a', davulf, t, 96, .75, .6, 0, .08); p.cal('a', davulf, t + 2, 96, .65, .55, 0, .08); [p.cal('a', alk_, t + d, 5 + i % 4, .55, .26, -.2, .25) for d in (1, 3)]
        for j in range(8): p.cal('a', fir_, t + j * .5, 1 + j % 3, .5 if j % 2 == 0 else .32, .30, .4, .12)
        if i % 4 == 3: p.cal('a', tum_, t + 3, -2, .5, .4, .4, .3); p.cal('a', tum_, t + 3.5, 5, .55, .4, .4, .3)
    for t, m, d in M:
        b = int(t // 32); p.cal('b', marimba if b != 1 else oyp, t, m, .82 if t % 1 == 0 else .7, .56, -.12, .22)
        if b != 1: p.cal('b', oyp, t, m + (12 if b == 2 else 0), .5, .2 if b == 0 else .13, .25, .3)
        else: p.cal('b', pir_, t, ikinci(m, yari(A[int(t // 4)])[int(t % 4 >= 2)]), .45, .2, .25, .25, d * .3)
    return p, -18.5
def orman():
    A = ['Am', 'D', 'Am', 'D', 'F', 'C', 'G', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'Am', 'Am']; p = Parca(80, 64, .02, 9)
    M = ezgi("E5:1.5 C5:.5 A5:2 F#5:1 A5:1 D5:2 E5:1.5 G5:.5 A5:1 C6:1 A5:3 -:1 C6:1.5 A5:.5 F5:1 A5:1 G5:2 E5:2 D5:1 G5:1 B5:1 A5:1 A5:3 -:1 A5:1 C6:1 F6:2 D6:1.5 B5:.5 G5:2 E6:1 D6:.5 C6:.5 G5:2 A5:1 C6:1 E6:2 C6:1 A5:1 F5:1 G5:1 B5:1 D6:1 B5:1 G5:1 A5:2 E5:1 C5:1 A5:3 -:1", A, 4, 'orman')
    for i, a in enumerate(A):
        t = i * 4; q = ses3(a, 64); r = kokb(a, 40); p.cal('a', bas_, t, r, .6, .75, 0, .12, 1.4); p.cal('a', bas_, t + 2.5, besb(a, 40), .42, .6, 0, .12, .8)
        for j, n in enumerate((q[0], q[1], q[2], q[1] + 12, q[2], q[1], q[0] + 12, q[2])): p.cal('a', kalimba, t + j * .5, n + 12, .5 if j % 4 == 0 else .38, .34, -.3 + .1 * (j % 4), .4)
        [p.cal('a', yay_, t, n, .55, .20, x, .35, 3.3) for n, x in zip(ses3(a, 58), (-.4, 0, .4))]; p.cal('a', tum_, t, -7, .4, .42, -.2, .35); p.cal('a', tum_, t + 1.5, 0, .26, .32, .2, .35); p.cal('a', tum_, t + 3, -3, .28, .32, .2, .35)
        for d in (1, 3): p.cal('a', sal_, t + d, 2 + i % 3, .35, .26, .45, .3)
        if i % 4 == 3: [p.cal('a', can, t + 2 + j * .33, n, .3, .07, .4, .8) for j, n in enumerate((93, 88, 91, 96))]
    for t, m, d in M:
        p.cal('b', flu_, t, m, .7, .46, -.1, .42, d * .75 * .96)
        if t >= 32: p.cal('b', kalimba, t, ikinci(m, A[int(t // 4)]), .5, .24, .25, .4)
        else: p.cal('b', kalimba, t, m, .4, .16, .2, .4)
    return p, -20
def gok():
    A = ['Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Bb', 'Ab', 'Bb', 'Eb', 'Bb', 'Cm', 'Ab', 'Eb', ('Ab', 'Bb'), 'Eb', 'Eb', 'Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Eb', 'Fm', 'Bb']; p = Parca(192, 144, 0, 10)
    M = ezgi("Bb4:1 Eb5:2 F5:1 G5:2 F5:3 D5:1 F5:2 G5:2 Eb5:1 G5:2 C6:1 C6:3 Ab5:3 G5:1 Bb5:2 C6:1 Eb6:2 D6:3 Bb5:3 C6:2 Bb5:1 Ab5:2 C6:1 Bb5:5 -:1 Bb4:1 Eb5:2 F5:1 G5:2 F5:3 Bb5:3 C6:2 D6:1 Eb6:3 C6:3 Ab5:3 Bb5:2 G5:1 Eb5:2 G5:1 Ab5:2 C6:1 Bb5:2 D6:1 Eb6:5 -:1 -:3 Bb5:1 C6:1 D6:1 "
             "Eb6:3 C6:3 D6:3 Bb5:3 Bb5:2 D6:1 G5:3 G5:2 C6:1 Eb6:3 F6:2 Eb6:1 C6:3 Bb5:2 Eb6:1 G5:3 Ab5:2 C6:1 F6:3 D6:3 -:3", A, 6, 'gok')
    for i, a in enumerate(A):
        t = i * 6; p.cal('a', davulf, t, 84, .62, .6, 0, .15); p.cal('a', davulf, t + 3, 84, .4, .45, 0, .15)
        for y, k in enumerate(yari(a)):
            u = t + 3 * y; q = ses3(k, 63); p.cal('a', bas_, u, kokb(k, 34) if y == 0 or isinstance(a, tuple) else besb(k, 34), .75, .8, 0, .1, .85); [p.cal('a', ukulele, u + j, n, .5 if j == 0 else .38, .40, .3, .25) for j, n in enumerate((q[0], q[1], q[2]))]
            if y == 0 or isinstance(a, tuple): [p.cal('a', yay_, u, n, .7, .24, x, .35, 2.1 if not isinstance(a, tuple) else 1.2) for n, x in zip(ses3(k, 60), (-.4, 0, .4))]
        for j in (2, 5): p.cal('a', tef_, t + j, 3 + j, .4, .26, .45, .2)
        if i % 2 == 1: [p.cal('a', can, t + 3 + j, n + 24, .35, .08, -.35, .7) for j, n in enumerate(ses3(yari(a)[1], 63))]
    for t, m, d in M:
        p.cal('b', yay_, t, m, .8, .22, -.15, .3, d * .3125 + .5); p.cal('b', can, t, m + 12, .5, .16, .2, .5)
        p.cal('b', pir_ if t >= 96 else flu_, t, m, .6, .34 if t >= 96 else .40, .05, .32, d * .3125 * .95)
        if t >= 96 and d >= 2: p.cal('b', pir_, t, ikinci(m, A[int(t // 6)]), .5, .2, .3, .32, d * .3125 * .95)
    return p, -18.5
# ---- 31–60. bölümlerin dünyaları: hepsi do'da yazılır, tasi() asıl tonuna götürür
AD12 = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
def tasi(A, M, n):
    def bir(a): r = akor(a)[0]; k = a[:2] if a[:2] in KOK else a[0]; return AD12[(r + n) % 12] + a[len(k):]
    return [tuple(bir(q) for q in a) if isinstance(a, tuple) else bir(a) for a in A], [(t, m + n, d) for t, m, d in M]
def ksi_(m, g): return ksilofon(m, g)
def arp_(m, g): return arp(m, g)
def orgalt(m, g, sn): return orgu(m, g, sn, 2000)
def boru(m, g, sn): return lp(pirinc(m, g, sn), 1500) * 1.25
def kopuk(m, g, sn): return dalga(np.random.default_rng(m), sn, .5) * g
def oyuncak():
    AA = ['C', 'C', 'F', 'C', 'Dm', 'G7', ('C', 'G7'), 'C']; A = AA + ['Am', 'E7', 'Am', 'D7', 'F', 'C', 'D7', 'G7'] + AA; p = Parca(126, 96, .04, 21)
    MA = "C5:.5 E5:.5 G5:.5 -:.5 G5:.5 F#5:.5 G5:1 A5:.5 G5:.5 E5:.5 -:.5 C5:1 -:1 F5:.5 A5:.5 C6:.5 -:.5 C6:.5 B5:.5 C6:1 G5:.5 A5:.5 G5:.5 E5:.5 C5:1 -:1 D5:.5 F5:.5 A5:.5 -:.5 A5:.5 G#5:.5 A5:1 B5:.5 A5:.5 G5:.5 F5:.5 D5:1 -:1 "
    M = ezgi(MA + "E5:.5 G5:.5 C6:.5 G5:.5 D6:.5 B5:.5 G5:.5 B5:.5 C6:1 G5:.5 E5:.5 C5:1 -:1 C6:1 A5:.5 E5:.5 A5:1 E5:1 B5:1 G#5:.5 E5:.5 G#5:1 -:1 A5:.5 B5:.5 C6:.5 A5:.5 E6:1 C6:1 D6:.5 C6:.5 A5:.5 F#5:.5 D5:1 -:1 F5:.5 F5:.5 A5:1 C6:.5 C6:.5 A5:1 "
             "E5:.5 E5:.5 G5:1 C6:.5 C6:.5 G5:1 F#5:.5 A5:.5 D6:.5 A5:.5 C6:1 A5:1 B5:.5 C6:.5 D6:.5 F6:.5 D6:1 -:1 " + MA + "E5:.5 G5:.5 E6:.5 C6:.5 D6:.5 B5:.5 G5:.5 B5:.5 C6:.5 G5:.5 E5:.5 G5:.5 C6:1 -:1", A, 4, 'oyuncak'); A, M = tasi(A, M, -3)
    for i, a in enumerate(A):
        t = i * 4
        for y, k in enumerate(yari(a)):
            u = t + y * 2; q = ses3(k, 62); p.cal('a', bas_, u, kokb(k) if y == 0 or isinstance(a, tuple) else besb(k), .78, .8, 0, .07, .3); [p.cal('a', pizz, u + 1, n, .6, .40, x, .2) for n, x in zip(q, (-.35, 0, .35))]; p.cal('a', oyp, u + 1.5, q[2] + 12, .4, .16, .35, .25); p.cal('a', oyp, u + .5, q[1] + 12, .35, .13, -.35, .25)
        for j in range(8): p.cal('a', tah_, t + j * .5, (2300, 1750)[j % 2], .42 if j % 2 == 0 else .32, .20, -.5 + (j % 2), .15)
        p.cal('a', davulf, t, 100, .55, .55, 0, .08); p.cal('a', davulf, t + 2, 100, .45, .5, 0, .08); [p.cal('a', fir_, t + d, 2, .4, .26, .3, .15) for d in (1, 3)]
        if i % 8 == 7: [p.cal('a', tah_, t + 2.5 + j * .125, 1300 + 90 * j, .3 + .02 * j, .15, .4, .3) for j in range(12)]   # kurma kolu
        if i % 8 == 3: [p.cal('a', kutu, t + 2.5 + j * .5, n + 12, .45, .16, .4, .4) for j, n in enumerate(ses3(yari(a)[1], 69))]
    for t, m, d in M:
        b = int(t // 32); p.cal('b', ksi_ if b != 1 else kutu, t, m, .82 if t % 1 == 0 else .68, .62 if b != 1 else .5, -.1, .2)
        if b == 1: p.cal('b', ksi_, t, ikinci(m, yari(A[int(t // 4)])[int(t % 4 >= 2)]), .55, .34, .25, .2)
        else: p.cal('b', kutu, t, m + (12 if b == 2 else 0), .45, .2 if b == 0 else .15, .25, .35)
        if b == 2 and d >= 1: p.cal('b', oyp, t, m - 12, .5, .22, .1, .2)
    return p, -18.5
def deniz():
    A = ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', ('Dm', 'G'), 'C']; p = Parca(234, 192, 0, 22)
    M = ezgi("E5:3 G5:2 A5:1 G5:6 C6:3 B5:2 A5:1 E5:6 F5:3 A5:2 C6:1 A5:4 F5:2 G5:3 D5:3 G5:3 -:3 E5:3 G5:2 A5:1 G5:6 B5:3 D6:2 B5:1 G5:6 C6:3 A5:2 F5:1 A5:3 C6:3 B5:3 A5:2 B5:1 D6:3 -:3 "
             "E6:3 C6:2 A5:1 C6:6 A5:3 C6:2 D6:1 C6:3 A5:3 G5:3 E5:2 G5:1 C6:6 D6:3 B5:2 G5:1 D5:3 -:3 E5:3 A5:2 B5:1 C6:3 A5:3 D6:3 C6:2 A5:1 F5:3 A5:3 D6:3 A5:2 F5:1 B5:3 D6:3 C6:9 -:3", A, 12, 'deniz'); A, M = tasi(A, M, -4)
    for i, a in enumerate(A):
        t = i * 12
        for y, k in enumerate(yari(a)):
            u = t + 6 * y; q = ses3(k, 60); p.cal('a', bas_, u, kokb(k, 36) if y == 0 or isinstance(a, tuple) else besb(k, 36), .62 if y == 0 else .48, .72, 0, .12, 1.3)
            for j, n in enumerate((q[0] - 12, q[0], q[1], q[2], q[1] + 12, q[2]) if y == 0 else (q[0] + 12, q[2], q[1], q[2], q[1], q[0])): p.cal('a', arp_, u + j, n, .58 if j == 0 else .42, .42, -.35 + .14 * j, .38)
            if y == 0 or isinstance(a, tuple): [p.cal('a', yay_, u, n, .6, .13, x, .4, 3.4 if not isinstance(a, tuple) else 1.9) for n, x in zip(q, (-.45, 0, .45))]
        q = ses3(yari(a)[1], 76); [p.cal('a', damla, t + d, q[(i + j) % 3], .5, .20, x, .55) for j, (d, x) in enumerate(((4, .5), (7, -.5), (11, .2)))]
        if i % 2 == 0: p.cal('a', kopuk, t, 3 + i % 4, .5, .10, .3 if i % 4 else -.3, .2, 5.6)
        if i % 4 == 3: [p.cal('a', arp_, t + 9 + j * .5, n, .4, .28, -.3 + .1 * j, .5) for j, n in enumerate(sorted(x + o for x in ses3(yari(a)[1], 65) for o in (0, 12)))]
    for t, m, d in M:
        s = d * p.b; p.cal('b', flu_, t, m, .7, .46, -.1, .42, s * .97); p.cal('b', arp_, t, m, .5, .24, .15, .4)
        if t >= 96: p.cal('b', kalimba, t, m + 12, .4, .10, .3, .5)
        if t >= 96 and d >= 3: p.cal('b', flu_, t, ikinci(m, yari(A[int(t // 12)])[int(t % 12 >= 6)]), .5, .2, .3, .45, s * .95)
    return p, -19.5
def dino():
    A = ['C', 'C', 'F', 'C', 'C', 'Bb', 'F', 'C', 'Am', 'F', 'C', 'G', 'Am', 'F', 'Bb', 'G', 'C', 'Bb', 'F', 'C']; p = Parca(100, 80, .05, 23)
    M = ezgi("C5:1.5 G5:.5 E5:1 G5:1 A5:.5 G5:.5 E5:.5 G5:.5 C5:1 -:1 C5:1.5 A5:.5 F5:1 A5:1 G5:.5 A5:.5 G5:.5 E5:.5 C5:1 -:1 C5:1.5 G5:.5 E5:1 C6:1 Bb5:.5 Bb5:.5 F5:.5 D5:.5 F5:1 -:1 A5:.5 C6:.5 A5:.5 F5:.5 A5:1 F5:1 E5:.5 G5:.5 E5:.5 D5:.5 C5:1 -:1 "
             "C6:1.5 A5:.5 E5:1 A5:1 C6:.5 C6:.5 A5:.5 C6:.5 F5:1 -:1 E5:1.5 G5:.5 C6:1 G5:1 D6:.5 C6:.5 B5:.5 G5:.5 D5:1 -:1 C6:1.5 A5:.5 E5:1 A5:1 F5:.5 A5:.5 C6:.5 A5:.5 F6:1 -:1 D6:1.5 Bb5:.5 F5:1 Bb5:1 B5:.5 C6:.5 D6:.5 B5:.5 G5:1 -:1 "
             "C5:1.5 G5:.5 E5:1 G5:1 F5:.5 F5:.5 D5:.5 F5:.5 Bb5:1 D6:1 C6:.5 A5:.5 F5:.5 A5:.5 C6:1 A5:1 G5:.5 E5:.5 D5:.5 E5:.5 C5:1 -:1", A, 4, 'dino'); A, M = tasi(A, M, 4)
    for i, a in enumerate(A):
        t = i * 4; q = ses3(a, 62); r = kokb(a, 36)
        for d, f, g, x in ((0, 74, .85, 0), (1.5, 105, .42, .3), (2, 74, .72, 0), (3, 125, .5, -.3), (3.5, 105, .45, .3)): p.cal('a', kosdavul, t + d, f, g, .55, x, .16)
        for d, n, s in ((0, r, .42), (1, r + 12, .2), (2, besb(a, 36), .42), (3, r + 12, .2), (3.5, besb(a, 36), .2)): p.cal('a', fagot, t + d, n, .75 if d in (0, 2) else .5, .5, .05, .12, s); p.cal('a', bas_, t + d, n, .6, .45, 0, .05, s)
        for d in (1, 2.5, 3): [p.cal('a', marimba, t + d, n, .5, .27, x, .22) for n, x in zip(q, (-.4, 0, .4))]
        for j in range(8): p.cal('a', sal_, t + j * .5, 1 + (i + j) % 5, .45 if j % 2 else .28, .34, -.45, .1)
        [p.cal('a', tah_, t + d, f, .5, .22, .5, .3) for d, f in ((.5, 820), (1, 1050), (2.5, 820))]
        if i % 4 == 3: [p.cal('a', kosdavul, t + 2.5 + j * .25, f, .42 + .06 * j, .45, .4 - .2 * j, .2) for j, f in enumerate((175, 150, 125, 105, 90))]
    for t, m, d in M:
        b = 0 if t < 32 else 1 if t < 64 else 2; p.cal('b', uflec, t, m, .8 if t % 1 == 0 else .68, .5, -.1, .26, d * p.b * .86)
        if b == 1: p.cal('b', uflec, t, ikinci(m, A[int(t // 4)]), .55, .25, .25, .28, d * p.b * .8)
        else: p.cal('b', marimba, t, m - 12, .6, .32, .2, .2)
        if b == 2: p.cal('b', fagot, t, m - 12, .55, .3, .1, .2, d * p.b * .8)
    return p, -18.5
def uzay():
    A = ['C', 'C', 'D', 'D', 'Am', 'F', 'C', 'G', 'Am', 'D', 'F', 'C', 'Dm', 'F', 'G', 'C']; p = Parca(102, 80, 0, 24)
    M = ezgi("E5:1.5 G5:1.5 B5:2 A5:1 G5:2 E5:1 -:1 F#5:1.5 A5:1.5 D6:2 C6:1 A5:2 F#5:1 -:1 E5:1.5 A5:1.5 C6:2 A5:1 C6:2 F5:1 -:1 G5:1.5 C6:1.5 E6:2 D6:1 B5:3 -:1 "
             "C6:1.5 E6:1.5 A5:2 F#5:1 A5:2 D6:1 -:1 C6:1.5 A5:1.5 F5:2 E5:1 G5:3 -:1 D5:1.5 F5:1.5 A5:2 C6:1 A5:2 C6:1 -:1 B5:1.5 D6:1.5 G5:2 C6:4 -:1", A, 5, 'uzay'); A, M = tasi(A, M, -1)
    for i, a in enumerate(A):
        t = i * 5; q = ses3(a, 64); p.cal('a', bas_, t, kokb(a, 36), .62, .8, 0, .15, 1.3); p.cal('a', bas_, t + 3, besb(a, 36), .45, .65, 0, .15, .9); [p.cal('a', bulutses, t, n, .6, .24, x, .4, 3.5) for n, x in zip(ses3(a, 59), (-.5, 0, .5))]
        for j, n in enumerate((q[0], q[1], q[2], q[0] + 12, q[2], q[1], q[2], q[0] + 12, q[1] + 12, q[2])): p.cal('a', isik, t + j * .5, n + 12, .55 if j in (0, 3, 6, 8) else .36, .20, .55 * np.sin(j * 1.3 + i), .45)
        p.cal('a', davulf, t, 78, .5, .5, 0, .2); p.cal('a', davulf, t + 3, 78, .34, .45, 0, .2); [p.cal('a', sal_, t + d, 2 + j, .34, .26, .45 - .3 * j, .3) for j, d in enumerate((1.5, 3, 4))]
        if i % 4 == 3: [p.cal('a', can, t + 3 + j * .33, n + 24, .3, .06, -.5 + .2 * j, .9) for j, n in enumerate((q[2], q[1], q[0], q[1], q[2], q[0] + 12))]
    for t, m, d in M:
        s = d * p.b * .97; p.cal('b', suzulen, t, m, .7, .44, -.08, .4, s); p.cal('b', isik, t, m + 12, .5, .13, .2, .5)
        for k, (g, x) in enumerate(((.11, .6), (.05, -.6))): p.cal('b', isik, t + .75 * (k + 1), m, .5, g, x, .6)   # uzak yankı
        if t >= 40 and d >= 1.5: p.cal('b', suzulen, t, ikinci(m, A[int(t // 5)]), .5, .18, .3, .45, s)
    return p, -19.5
def lunapark():
    AA = ['C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'C', 'C7', 'F', 'F', 'C', 'G7', 'C', 'C']; A = AA + ['F', 'F', 'C', 'C', 'G7', 'G7', 'C', 'C7', 'F', 'F', 'C', 'A7', 'D7', 'D7', 'G7', 'G7'] + AA; p = Parca(180, 144, 0, 25)
    MA = "G5:1 E5:1 G5:1 C6:2 G5:1 F5:1 D5:1 F5:1 B5:2 F5:1 D5:1 F5:1 A5:1 G5:1 F#5:1 F5:1 E5:2 G5:1 E5:2 -:1 G5:1 E5:1 G5:1 C6:2 Bb5:1 A5:1 F5:1 A5:1 D6:2 C6:1 E6:1 C6:1 G5:1 B5:1 D6:1 B5:1 C6:3 C6:1 -:2 "
    M = ezgi(MA + "A5:2 C6:1 F6:2 C6:1 G5:2 C6:1 E6:2 C6:1 D6:1 C6:1 B5:1 A5:1 B5:1 D6:1 C6:2 G5:1 Bb5:2 -:1 A5:2 C6:1 F6:2 D6:1 E6:2 C6:1 C#6:1 E6:1 A5:1 D6:1 A5:1 F#5:1 A5:1 C6:1 D6:1 B5:1 D6:1 F6:1 D6:2 -:1 " + MA, A, 3, 'lunapark'); A, M = tasi(A, M, -6)
    for i, a in enumerate(A):
        t = i * 3; q = ses3(a, 60); n0 = kokb(a, 36) if i % 2 == 0 else besb(a, 36); p.cal('a', orgalt, t, n0 + 12, .7, .34, 0, .15, .3); p.cal('a', bas_, t, n0, .7, .75, 0, .08, .4)
        for d in (1, 2): [p.cal('a', orgalt, t + d, n, .55 if d == 1 else .46, .22, x, .22, .17) for n, x in zip(q, (-.35, 0, .35))]
        p.cal('a', davulf, t, 90, .5, .5, 0, .1); [p.cal('a', fir_, t + d, 1 + d, .34, .24, .35, .18) for d in (1, 2)]; p.cal('a', zil_, t, 1 + i % 4, .4, .28, .45, .25)
        if i % 4 == 3: [p.cal('a', can, t + j, n + 12, .4, .08, -.4, .5) for j, n in enumerate(ses3(a, 68))]
        elif i % 2 == 0: p.cal('a', can, t, q[2] + 24, .3, .05, .4, .5)
    for t, m, d in M:
        b = int(t // 48); s = d * p.b * .9; p.cal('b', orgu, t, m, .75 if t % 3 == 0 else .64, .42, -.1, .28, s)
        if b == 0: p.cal('b', can, t, m + 12, .4, .06, .3, .45)
        else: p.cal('b', orgu, t, ikinci(m, A[int(t // 3)]), .55, .2, .25, .28, s)
        if b == 1: p.cal('b', flu_, t, m, .55, .2, .1, .35, max(.3, s))
        if b == 2: p.cal('b', orgu, t, m + 12, .45, .09, .35, .35, s); p.cal('b', ksi_, t, m + 12, .45, .14, .3, .3)
    return p, -19
def masal():
    A = ['C', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'G', 'C', 'F', 'Am', 'Em', 'Ab', 'Bb', 'C', 'C']; p = Parca(80, 64, 0, 26)
    M = ezgi("C5:1 G5:2 E5:.5 F5:.5 A5:3 G5:.5 F5:.5 G5:1 E5:1 C6:2 B5:1.5 A5:.5 G5:2 A5:1 E5:1 C6:1.5 B5:.5 A5:2 F5:1 A5:1 D6:1.5 C6:.5 A5:1 F5:1 G5:3 -:1 "
             "C5:1 G5:2 E5:.5 F5:.5 C6:3 A5:.5 C6:.5 E6:1.5 D6:.5 C6:1 A5:1 B5:2 G5:1 B5:1 C6:2 Eb6:1.5 C6:.5 D6:2 F6:1 D6:1 E6:1.5 D6:.5 C6:1 G5:1 C6:3 -:1", A, 4, 'masal'); A, M = tasi(A, M, 1)
    for i, a in enumerate(A):
        t = i * 4; q = ses3(a, 60); p.cal('a', bas_, t, kokb(a, 34), .7, .8, 0, .15, 1.6); p.cal('a', bas_, t + 2, besb(a, 34), .5, .65, 0, .15, 1.2); [p.cal('a', yay_, t, n, .7, .22, x, .4, 3.5) for n, x in zip(ses3(a, 58), (-.45, 0, .45))]
        L = (q[0], q[1], q[2], q[0] + 12, q[1] + 12, q[2] + 12, q[0] + 24, q[2] + 12, q[1] + 12, q[0] + 12, q[2], q[1])
        for j, n in enumerate(L): p.cal('a', arp_, t + j / 3, n, .58 if j % 3 == 0 else .42, .36, -.4 + .07 * j, .4)
        p.cal('a', kosdavul, t, 66, .5 if i % 4 else .7, .42, 0, .3)
        if i >= 8: p.cal('a', kosdavul, t + 2, 80, .34, .4, 0, .3); [p.cal('a', boru, t + 2, n, .45, .16, x, .4, 1.2) for n, x in zip(q[:2], (-.3, .3))]
        if i % 4 == 3: [p.cal('a', arp_, t + 3 + j / 8, n, .34 + .02 * j, .26, -.4 + .1 * j, .5) for j, n in enumerate(sorted(x + o for x in ses3(a, 62) for o in (0, 12, 24))[:8])]
        if i % 2 == 0: [p.cal('a', can, t + 1 + j, n + 24, .32, .06, .45, .8) for j, n in enumerate(q[::-1])]
    for t, m, d in M:
        s = d * p.b; p.cal('b', keman, t, m, .75, .62, -.12, .38, s + .08); p.cal('b', can, t, m + 12, .45, .09, .25, .6); p.cal('b', arp_, t, m, .55, .2, .2, .4)
        if t < 32: p.cal('b', flu_, t, m, .6, .2, .15, .4, s * .96)
        else: p.cal('b', boru, t, m, .6, .3, .1, .36, s * .94); p.cal('b', keman, t, ikinci(m, A[int(t // 4)]), .6, .3, .3, .4, s + .06)
    return p, -19
if __name__ == '__main__':
    H = dict(menu=menu, cayir=cayir, kumsal=kumsal, kar=kar, seker=seker, orman=orman, gok=gok, oyuncak=oyuncak, deniz=deniz, dino=dino, uzay=uzay, lunapark=lunapark, masal=masal); sec = [a for a in sys.argv[1:] if a in H] or list(H); L = []
    for ad in sec:
        p, hedef = H[ad](); Y = p.bitir(hedef, dict(menu=4, kar=2.5, kumsal=2.5, seker=1, gok=1, deniz=2.5, uzay=2.5).get(ad, 2)); k = n_(PAY); D = dict(ad=ad, s=p.N / SR, v=p.b)
        for q in 'ab':
            x = sinirla(Y[q], -2); D[q] = mp3(f'm_{ad}_{q}', np.concatenate([x[:, -k:], x, x[:, :k]], 1), 64, 32000); Y[q] = x
        z = Y['a'] + Y['b']; L.append((ad, z)); yol = os.path.join(SESLER, f'muzik_{ad}.js')
        with open(yol, 'w', encoding='utf-8', newline='\n') as f: f.write('/* uretim/muzik.py yazar; elle değiştirme. s döngü süresi, v vuruş süresi, a eşlik, b ezgi (mp3, base64). */\n(window.SES_MUZIK = window.SES_MUZIK || {})["' + ad + '"] = ' + json.dumps(D) + ';\n')
        print(f"{ad}: {D['s']:.1f} sn, {lufs(z):.1f} LUFS (eşlik {lufs(Y['a']):.1f}, ezgi {lufs(Y['b']):.1f}; küçük hoparlörde {lufs(hp(z, 300, 4)):.1f}), tepe {20 * np.log10(np.abs(z).max()):.1f} dB, dikiş {np.abs(z[:, 0] - z[:, -1]).max():.4f}, {os.path.getsize(yol) // 1024} KB", flush=True)
    if '--tayf' in sys.argv: tayf(os.path.join(ATO, '..', 'tayf_muzik.png'), L, kol=2)
