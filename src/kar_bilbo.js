/* Bilbo: kahverengi, tombul, sarkık kulaklı neşeli köpek. Uçmaz; piknik örtüsünde bekler, izler, sevinir, karşılar, sarılır. Model model/bilbo.js (uretim/bilbo/yap.py). Sahibi: bilbo ajanı.
   B = await MV.kar_bilbo.yap() → { grup, boy, merkez, golge{x,z,y} (dünya), durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(), saka(ad), birak() }
   grup: ayak hizası; yalnız konumu dışarıdan yazılır. Dönüş, zıplama ve kucaklaşmaya koşu içeride (golge gerçek yeri verir).
   Durumlar: bekle (oturur, şaka yapar) · izle · umut · sevin · karsila{x} · kucak{x} (x: Pırıl'ın dünya x'i, z .9). Şakalar: kuyrukKov kokla kulakTers ayakSalla esne havla → olay bilboYap{is,x,y}
   MV.kar_bilbo.ortuYap() → piknik örtüsü ve sepeti (merkezi 0,0; sepet x=+1.75). */
(function () {
  'use strict';
  function gozBoya() { // göz, kapaklar ve kapak çizgisi tek boyada: uB bakış, uK (üst kapak, alt kapak)
    return MV.boya({ isl: 0, yum: .13, u: { uB: { value: new THREE.Vector2(0, 0) }, uK: { value: new THREE.Vector2(-.1, 0) } }, desen: `
      vec2 q=vU*2.-1., e=(q-uB)*vec2(.81,1.); float x2=q.x*q.x, r=length(e-vec2(0.,-.03));
      vec3 ak=mix(R(255.,252.,246.),R(214.,208.,236.),ks(.52,q.y+.18*x2)*.75);
      vec3 ir=mix(R(122.,62.,24.),R(236.,158.,62.),smoothstep(.10,-.52,e.y)); ir=mix(ir,R(255.,206.,110.),(1.-ks(.20,length((e-vec2(.02,-.40))*vec2(.62,1.))))*.75);
      ir=mix(ir,R(43.,21.,64.),ks(.555,r)); ir=mix(R(26.,12.,34.),ir,ks(.385,r));
      c=mix(ir,ak,ks(.625,r)); duz=.80;
      float is=max(1.-ks(.185,length((e-vec2(-.17,.24))*vec2(1.,.9))),1.-ks(.080,length(e-vec2(.22,-.20)))); c=mix(c,vec3(1.),is); duz=max(duz,is);
      vec2 gz=vec2(clamp(uK.x,0.,1.)*(1.-step(.5,uK.y)),uK.y); /* üstten kırpma, alttan gülen kapanma: yarım göz bıkkın durmaz */
      float ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*x2, yl=mix(-1.45,.26,gz.y)-kb*x2, su=step(.5,gz.y), ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q.y),1.-ks(yl,q.y)),step(.97,tam)), cz=mix(mix(9.,abs(q.y-yu)/sqrt(1.+4.*ka*ka*x2),step(.02,gz.x)),abs(q.y-yl)/sqrt(1.+4.*kb*kb*x2),step(.02,gz.y)*step(gz.x,.3));
      cz=1.-ks(mix(1.,smoothstep(1.,.35,abs(q.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004,cz); c=mix(c,R(178.,106.,56.),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz);
      c=mix(c,R(43.,21.,64.),(1.-ks(.20,dot(normalize(vN),normalize(-vG))))*(1.-tam));` });
  }
  /* ağız içinde ve dudakta mürekkep kabuğu incelir: kırıntı çıkmaz (biçim uretim/bilbo/sekil.py agizY ile aynı) */
  function agizTemiz(g) {
    MV.yumusakN(g); const p = g.attributes.position, d = g.attributes.dn, FF = new Float32Array(p.count).fill(1); for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i); if (z < 0 || x > .17 || y < .52 || y > .72) continue; if (x < .05 && Math.abs(y - .588) < .0125 && z > .085 && z < .245) continue; const u = Math.abs(y - AY(x, z)), r = q => { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); }, f = 1 - .98 * (1 - r((u - .016) / .038)) * (1 - r((x - .125) / .035)) * r(z / .05); if (f < 1) { FF[i] = f; d.setXYZ(i, d.getX(i) * f, d.getY(i) * f, d.getZ(i) * f); } }
    const I = g.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (Math.max(FF[I[i]], FF[I[i + 1]], FF[I[i + 2]]) > .45) J.push(I[i], I[i + 1], I[i + 2]);
    const k = new THREE.BufferGeometry(); for (const a in g.attributes) k.setAttribute(a, g.attributes[a]); k.morphAttributes = g.morphAttributes; k.morphTargetsRelative = g.morphTargetsRelative; k.setIndex(J); k.boundingSphere = g.boundingSphere; return k; // çizginin kendi üçgenleri
  }
  const AGIZ = `duz=1.-smoothstep(.02,.07,distance(c,R(106.,26.,60.))); if(vP.z>.08&&vP.y>.62){ vec3 k=vec3(abs(vP.x),vP.yz)-vec3(.0885,.772,.138); k=vec3(k.x*.978-k.z*.208,k.y,k.x*.208+k.z*.978); float l=length(k/vec3(.0735,.091,.066)), ht=(1.-smoothstep(1.10,1.34,l))*uKap; c=mix(c,R(178.,106.,56.),ht); duz=max(duz,ht*.92); }`; // ağız içi düz ve temiz kalır
  const AY = (x, z) => { const s = Math.min(1, Math.max(0, (x - .05) / .05)); return .612 - .013 * Math.exp(-(((x - .047) / .026) ** 2)) + 4.6 * Math.max(x - .045, 0) ** 2 + .30 * Math.max(x - .075, 0) + .013 * (q => q * q * (3 - 2 * q))(Math.min(1, Math.max(0, (x - .092) / .036))) + .25 * Math.max(.17 - z, 0) * s * s * (3 - 2 * s); };
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, exp = Math.exp, kis = MV.kis, kar = MV.kar, yum = MV.yum, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const BOY = 2.4, KONTUR = 3.4, zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p)), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  function yay(s, h, f, z, dt) { const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanallar: ad → [sıklık Hz, sönüm]. e?x/y/z = elin yeri (beden ölçüsünde; x dışa doğru), omuzdan ele kemikler kendisi çözülür */
  const KANAL = { gx: [3, .6], gy: [3, .7], gz: [3, .6], gdy: [4.2, .55], ox: [3.2, .55], bx: [3.2, .6], by: [3, .75], bz: [2.8, .5], cene: [6, .6], don: [2.5, .8], ez: [4.2, .36], otur: [2.6, .72], bas: [6, .85], uc: [4, .7],
    eLx: [3.8, .62], eLy: [3.8, .58], eLz: [3.8, .62], eRx: [3.8, .62], eRy: [3.8, .58], eRz: [3.8, .62], lL: [4.5, .6], lR: [4.5, .6], laL: [4.5, .6], laR: [4.5, .6], lzL: [4, .6], lzR: [4, .6], kyy: [3, .45], kyx: [2.4, .45],
    kux: [2.3, .30], kuL: [2.5, .30], kuR: [2.5, .30], gul: [5, .8], sas: [6, .7], yan: [5, .7], ust: [9, .85], alt: [8, .85], kas: [6, .6], kasz: [6, .7], dil: [5, .6] };
  const AD = Object.keys(KANAL), DUR = { x: .335, y: .250, z: .075 }; // DUR: dinlenen el
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qi = new THREE.Quaternion(), e0 = new THREE.Euler(), v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V();

  async function yap(o = {}) {
    const gl = await MV.modelYukle('bilbo'); if (!gl) throw new Error('bilbo modeli yok');
    const kok = gl.scene, B = {}, P0 = {}, ag = []; kok.traverse(n => { if (n.isMesh) ag.push(n); else if (n.name) B[n.name] = n; }); for (const k in B) P0[k] = B[k].position.clone();
    let deri; const uKap = { value: 0 }, goz = gozBoya(); ag.forEach(n => { const g = /goz/.test(n.name), m = n.material.map; n.material.dispose(); n.frustumCulled = false; if (g) n.material = goz; else { m.anisotropy = 8; deri = n; n.material = MV.boya({ map: m, isl: 0, yum: .13, u: { uKap }, desen: AGIZ }); const kg = agizTemiz(n.geometry), kn = MV.konturEkle(n, o.kontur || KONTUR, { geri: o.geri || .45 }); kn.geometry = MV.sadeGeo(kg); kn.frustumCulled = false; } });
    const uB = goz.userData.u.uB.value, uK = goz.userData.u.uK.value, MI = deri.morphTargetDictionary, MO = deri.morphTargetInfluences;
    const grup = new THREE.Group(), don = new THREE.Group(), sk = new THREE.Group(); grup.name = 'bilbo'; grup.add(don); don.add(sk); sk.add(kok); kok.scale.setScalar(BOY);
    const S = {}, h = {}; AD.forEach(k => { S[k] = { x: 0, v: 0 }; h[k] = 0; }); S.don.x = -.5; S.bas.x = 1; for (const y of 'LR') { S['e' + y + 'x'].x = DUR.x; S['e' + y + 'y'].x = DUR.y; S['e' + y + 'z'].x = DUR.z; }
    const R = MV.rasgele(MV.sessiz ? 23 : (Date.now() & 0xffff)), ara = (a, b) => a + (b - a) * R();
    const P = { grup, boy: BOY, merkez: 1.1, golge: { x: 0, z: 0, y: 0 }, hal: 'bekle', kemik: B };
    let hT = 0, sakaT = ara(2, 3.5), saka = null, sT = 0, sN = 0, sonSaka = [], kirpT = ara(1, 3), kirp = 0, gozA = 0, gozB = 0, gozT = 0, bakVar = false, bax = 0, bay = 0, zy = 0, zv = 0, zn = 0, tur = 0, turY = 1, kac = 0, kz = 0, hx = 0, hz = 0, vv = 0, adim = 0, sal = 0, salHiz = 0, salGen = 0, hedX = 0, vardi = false, kulTers = 0, oncekiDon = -.5, dv = 0;
    const bir = (n, f) => { if (sN < n) { sN = n; f(); } }, yayinla = is => MV.olay('bilboYap', { is, x: grup.position.x + kac, y: grup.position.y + 1.4 });
    const zipla = g => { if (zy <= .001) { zv = g; S.ez.v += 2.6; } };
    const el = (L, x, y, z) => { h['e' + L + 'x'] = x; h['e' + L + 'y'] = y; h['e' + L + 'z'] = z; }, eller = (x, y, z) => { el('L', x, y, z); el('R', x, y, z); };

    P.durum = function (ad, v) {
      v = v || {}; if (P.hal === 'kucak' && ad === 'karsila') return; if ((ad === 'karsila' || ad === 'kucak') && v.x !== undefined) hedX = v.x - grup.position.x;
      if (ad === P.hal) { if (ad === 'karsila' && hT > 1) { hT = 0; zipla(4.2); } return; }
      if (ad === 'bekle' || ad === 'izle') kac = kz = 0; P.hal = ad; hT = 0; saka = null; sN = 0; zn = 0; vardi = false; kulTers = 0;
      if (ad === 'bekle') sakaT = ara(1.8, 3.6); if (ad === 'sevin') zipla(6); if (ad === 'izle') { zipla(3); S.kuL.v += 6; S.kuR.v += 6; } if (ad === 'umut') S.ez.v -= 2; if (ad === 'karsila') zipla(4.4);
    };
    P.bak = function (x, y) { bakVar = x !== undefined; if (bakVar) { bax = x; bay = y; } };

    /* ---------- bekleme şakaları ---------- */
    const SAKA = {
      kuyrukKov: { L: 4.6, f(p, s) { // kuyruğunu görür, peşinden iki tur döner, başı dönüp pat diye oturur
        if (p < .22) { const c = yum(0, .10, p); h.otur = 1 - yum(.05, .16, p); h.by = .85 * c; h.gy = .30 * c; h.bx = .12 * c; h.sas = .8 * c; h.kas = .9; h.bakX = .30; salGen = .5; h.gul = .4; }
        else if (p < .62) { const q = (p - .22) / .40; bir(1, () => { tur = 1e-4; turY = 2; zipla(2.4); }); h.otur = 0; h.by = .75; h.gy = .25; h.gul = 1; h.cene = .32; h.dil = .8; h.gz = -.14; h.ox = .12; el('L', .30, .36, .20); el('R', .33, .34, .10); const a = s * 22; h.lL = .75 * sin(a); h.lR = -.75 * sin(a); h.laL = Math.max(0, cos(a)); h.laR = Math.max(0, -cos(a)); h.bas = 0; if (q > .2 && zy <= 0) zipla(1.5); }
        else { const q = (p - .62) / .38, w = 1 - yum(.45, .8, q); bir(2, () => { S.ez.v -= 5; }); h.otur = 1; h.bz = .24 * sin(s * 8) * w; h.gz = .08 * sin(s * 8 - .8) * w; h.bakX = .24 * cos(s * 12) * w; h.bakY = .16 * sin(s * 12) * w; h.gul = 1; h.cene = .28; h.dil = 1; h.kas = .5; h.yan = .5; h.alt = q > .72 ? .9 : .2; h.ust = q > .72 ? .5 : 0; h.bakF = 1; } } },
      kokla: { L: 4.0, f(p, s) { // sepetten güzel bir koku gelir: burnu titrer, uzanır, "ben mi?" diye bakar
        const c = yum(.02, .14, p) * (1 - yum(.56, .64, p)); if (p < .60) { h.by = .95 * c; h.gy = .30 * c; h.gz = -.16 * c; h.bx = -.10 * c + .035 * sin(s * 30) * c; h.bakX = .30 * c; h.bakY = -.10 * c; h.gul = .7; h.kas = .6 * c; h.yan = .25 + .25 * sin(s * 30); h.alt = p > .30 ? .85 * c : 0; h.ust = p > .30 ? .45 * c : 0; el('R', .30, .27, .16); el('L', kar(DUR.x, .38, c), kar(DUR.y, .33, c), .14 * c + .07); salGen = .7; salHiz = 1.4; }
        else { const q = (p - .60) / .40; bir(1, () => { S.ez.v += 3; S.kuL.v += 9; S.kuR.v += 9; }); const m = 1 - yum(.45, .6, q); h.sas = .9 * m; h.kas = 1.1 * m; h.bakF = 1; h.gul = 1 - .8 * m; h.bx = .06 * m; h.yan = .8; h.cene = q > .55 ? .24 : 0; h.dil = q > .55 ? 1 : 0; h.bz = q > .55 ? .14 : 0; eller(.10, .33, .235); salGen = q > .5 ? .8 : .1; } } },
      kulakTers: { L: 3.2, f(p, s) { // kulağının teki havada kalır; bakar, sonra bütün başını silkeler
        if (p < .52) { const c = yum(0, .10, p); kulTers = c; h.bz = .16 * c; h.bakX = .34 * yum(.14, .2, p); h.bakY = .28 * yum(.14, .2, p); h.kas = 1 * c; h.kasz = .5 * c; h.sas = .5 * c; h.gul = .2; h.bakF = p < .14 ? 1 : 0; salGen = .15; }
        else if (p < .80) { const q = (p - .52) / .28, a = sin(PI * q); bir(1, () => { kulTers = 0; }); kulTers = 0; h.by = .42 * sin(s * 34) * a; h.bz = .16 * sin(s * 34 + 1) * a; h.gy = -.10 * sin(s * 34 - 1) * a; h.ust = .9; h.alt = .4; h.gul = .8; h.yan = .6 * a; h.kuS = .55 * a; h.kux = .45 * sin(s * 34 - 1.2) * a; }
        else { h.gul = 1; h.cene = .26; h.dil = 1; h.bakF = 1; h.bz = -.08; } } },
      ayakSalla: { L: 3.2, f(p, s) { // oturduğu yerde ayak uçlarını birbirine vurup kıkırdar
        const c = zarf(p, .14, .86), a = sin(s * 11); h.otur = 1; h.bx = .20 * c; h.bakY = -.30 * c; h.lzL = h.lzR = (-.02 + .30 * a) * c; h.gz = .05 * a * c; h.gul = 1; h.yan = .7; h.cene = .16 * c; h.gdy = .006 * a; h.bz = .08 * sin(s * 5.5) * c; eller(.33, .235, .02); } },
      esne: { L: 3.2, f(p, s) { // kocaman esner, gerinir, ağzını şapırdatır
        const c = zarf(p, .36, .66); h.cene = .60 * c + (p > .72 ? .10 * abs(sin(s * 13)) : 0); h.dil = .9 * c; h.ust = p > .18 && p < .80 ? 1 : 0; h.bx = -.24 * c; h.ox = -.12 * c; eller(kar(DUR.x, .34, c), kar(DUR.y, .57, c), kar(DUR.z, .13, c)); h.gdy = .015 * c; h.kas = .8 * c; h.gul = p > .8 ? 1 : .2; h.uc = .4 * c; salGen = .15; if (p > .8) h.bakF = 1; } },
      havla: { L: 2.4, f(p, s) { // sapana doğru neşeyle iki kez "hav" der, el sallar
        const c = zarf(p, .14, .84), k = Math.max(0, sin(s * 7.2)) * (s < 1.35 ? 1 : 0); h.otur = 1 - c; h.don = -.80; h.cene = .12 + .42 * k; h.bx = -.16 * k * c; h.ox = -.06 * k; h.gdy = -.010 + .022 * k; h.gul = 1; h.kas = .5 + .5 * k; h.dil = .4; h.kuS = .22 * k; el('L', kar(DUR.x, .32, c), kar(DUR.y, .58 + .02 * sin(s * 14), c), .15); h.elL = .6 * sin(s * 14) * c; salGen = .9; salHiz = 1.5; if (k > .9) bir(1, () => yayinla('havla')); } }
    };
    function sakaBasla(ad) { saka = ad; sT = 0; sN = 0; yayinla(ad); }
    P.saka = ad => { if (SAKA[ad]) sakaBasla(ad); };

    /* ---------- durumlar ---------- */
    const HAL = {
      bekle(t, dt) { // örtüde oturur, kuyruğu usul usul sallanır
        const n = sin(t * 2.1); h.don = -.50; h.otur = 1; h.gdy = .004 * n; h.ox = .018 * n; h.gul = 1; h.cene = .15 + .02 * n; h.dil = .5; h.yan = .25; h.bz = .05 * sin(t * .8); h.gz = .02 * sin(t * .8 + .6); h.lzL = .06 + .05 * sin(t * 1.7); h.lzR = .06 + .05 * sin(t * 1.7 + 1.5); h.lL = .05 * sin(t * 1.7); h.lR = -.05 * sin(t * 1.7); eller(.325, .205 - .01 * n, .10); salGen = .55; salHiz = .8; h.kas = .2 + .15 * sin(t * .9);
        if (!saka) { sakaT -= dt; if (sakaT <= 0) { const L = Object.keys(SAKA); let a; do a = L[Math.floor(R() * L.length)]; while (sonSaka.includes(a)); sonSaka.push(a); if (sonSaka.length > 3) sonSaka.shift(); sakaBasla(a); } }
      },
      izle(t) { // parmak ucunda yükselir, bütün bedeniyle uçuşu izler; yükselince ağzı açık kalır
        const ku = kis((bay - 3) / 7, 0, 1), k = sin(t * 9); h.don = -.58; h.uc = .55 + .45 * ku; h.gdy = .010 + .004 * k; h.ox = -.05 * ku; h.gul = .9 - .5 * ku; h.sas = .55 * ku; h.cene = .14 + .20 * ku; h.kas = .7 + .4 * ku; eller(.29, .40 + .07 * ku + .010 * k, .19); h.bz = .04 * sin(t * 2.3); salGen = .28; salHiz = 1.9; h.bakK = 1; h.dil = .1;
      },
      umut(t) { // patilerini çenesinin altında birleştirir, olduğu yerde minik minik zıplar
        const k = sin(t * 8.5); h.don = -.42; eller(.052, .435 + .012 * k, .262); h.gdy = .012 * abs(k) - .008; h.uc = .5 * Math.max(0, k); h.gul = 1; h.kas = 1; h.kasz = .45; h.bz = .10 * sin(t * 2.2); h.gz = .05 * sin(t * 4.25); h.cene = .20; h.dil = .6; h.yan = .5; salGen = 1; salHiz = 1.6; h.bakK = .7; if (hT > 4.5) P.durum('bekle');
      },
      karsila(t) { // gelene döner, kollarını iki yana açar, el sallar
        const sag = hedX > .3 ? 1 : -1, c = yum(0, .25, hT), k = sin(t * 13); h.don = sag * .62; el('L', .39, .47 + .03 * k, .15); el('R', .39, .47 - .03 * k, .15); h.elL = .45 * k; h.elR = .45 * k; h.gul = 1; h.cene = .30; h.dil = .9; h.bz = .12 * sin(t * 5); h.gz = .06 * sin(t * 5 + .6); h.ox = -.05 * c; h.yan = .6; h.kas = .8; h.bx = .10; salGen = 1.1; salHiz = 1.8; h.alt = hT > .5 && hT < 1.1 ? .95 : .1; h.ust = h.alt > .5 ? .5 : 0; h.gdy = .010 * abs(k); if (hT > 1.5 && hT < 1.6) zipla(3.6); if (hT > 2.8) P.durum('umut');
      },
      sevin(t, dt) { // kulakları uçuşarak zıplar, arada kendi etrafında döner
        if (zy <= .001 && zv <= 0) { zn++; const n = zn % 4; zipla(n === 3 ? 7.4 : 5.2 + .5 * (n % 2)); if (n === 3) { tur = 1e-4; turY = 1; } }
        const y = kis(zy / 1.1, 0, 1), k = sin(t * 9), m = zn % 3 === 1; h.don = -.30; el('L', .34, .50 + .06 * y + .03 * k, .17); el('R', .34, .50 + .06 * y - .03 * k, .17); h.elL = .3 * k; h.elR = -.3 * k; h.gul = 1; h.cene = .28 + .08 * y; h.bx = -.10; h.dil = 1; h.yan = .6; h.kas = .8; h.lL = -.50 * y; h.lR = .42 * y; h.lzL = h.lzR = .20 * y; h.uc = .8 * y; h.bas = zy > .04 ? 0 : 1; h.bz = .12 * sin(t * 5); h.alt = m ? .95 : .1; h.ust = m ? .5 : 0; h.bakF = 1; salGen = 1.2; salHiz = 1.8;
      },
      kucak(t, dt) { // koşup sarılır, sağa sola sallanır, gözleri mutluluktan kapanır
        const gx = hedX + KUCX, gz2 = KUCZ - grup.position.z, dx = gx - kac, dz = gz2 - kz, u = Math.hypot(dx, dz); if (!vardi && u > .04) { const ad2 = Math.min(u, Math.min(6.5, 2 + hT * 14, 1.5 + u * 6) * dt); kac += dx / u * ad2; kz += dz / u * ad2; const v = ad2 / dt; adim += ad2 / 1.3 * 2 * PI; const a = sin(adim), c = cos(adim), kk = kis(v / 3, 0, 1);
          h.don = Math.atan2(dx, dz); h.lL = -.85 * a * kk; h.lR = .85 * a * kk; h.laL = Math.max(0, c) * kk; h.laR = Math.max(0, -c) * kk; h.bas = 0; h.gdy = .016 * abs(c) * kk; h.gx = .14 * kk; h.gz = .08 * a; h.bz = -.05 * a; h.bx = -.10; eller(.34, .45, .20); h.gul = 1; h.cene = .34; h.dil = 1; h.kas = .8; salGen = 1; salHiz = 1.6; if (u < .10) vardi = true; }
        else { if (!vardi || !sN) { vardi = true; bir(1, () => { S.ez.v += 3.5; hT = 5; }); } const w = sin((hT - 5) * 3.1), c = yum(5, 5.3, hT); h.don = -1.02; el('L', .17, .47, .30); el('R', .20, .41, .29); h.gz = .11 * w; h.bz = .16 * w + .12; h.gx = .08 * c; h.bx = -.04; h.by = .30; h.gdy = .008 * abs(w); h.gul = 1; h.yan = .9; h.kas = .6; const kp = (hT - 5) % 4.2 < 2.9; h.alt = kp ? .97 : .15; h.ust = kp ? .5 : 0; h.cene = kp ? .10 : .26; h.dil = kp ? 0 : .8; salGen = 1.3; salHiz = 2; h.uc = .3 * abs(w); }
      }
    };
    const KUCX = 1.45, KUCZ = .55;
    /* iki kemikli kol: el hedefi göğüs yerinde */
    const KOL = ['L', 'R'].map((n, i) => { const m = i ? -1 : 1, om = B['kol_' + n].position.clone(), a = B['kol_' + n + '_alt'].position.clone(), b = B['el_' + n].position.clone(); return { n, m, om, a, b, L1: a.length(), L2: b.length(), a1: a.clone().normalize(), b1: b.clone().normalize() }; }), GY = P0.kok.y + P0.govde.y + P0.gogus.y;
    function kolCoz(k, ex, ey, ez, bur) {
      v0.set(k.m * ex, ey - GY, ez).sub(k.om); let u = v0.length(); const top = k.L1 + k.L2, st = kis(u / (top * .985), 1, 1.28), L1 = k.L1 * st, L2 = k.L2 * st; u = Math.min(u, (L1 + L2) * .985); u = Math.max(u, abs(L1 - L2) + .02); v0.normalize();
      const a = (L1 * L1 + u * u - L2 * L2) / (2 * u), hh = Math.sqrt(Math.max(0, L1 * L1 - a * a)); v1.set(k.m * .75, -.55, -.25); v1.addScaledVector(v0, -v1.dot(v0)).normalize(); v2.copy(v0).multiplyScalar(a).addScaledVector(v1, hh); v3.copy(v0).multiplyScalar(u).sub(v2).normalize(); v2.normalize();
      const K = B['kol_' + k.n], A = B['kol_' + k.n + '_alt'], E = B['el_' + k.n]; K.quaternion.setFromUnitVectors(k.a1, v2); A.position.copy(k.a).multiplyScalar(st); E.position.copy(k.b).multiplyScalar(st); q0.setFromUnitVectors(k.b1, v3); qi.copy(K.quaternion).invert(); A.quaternion.copy(qi).multiply(q0); e0.set(0, 0, bur * k.m); E.quaternion.setFromEuler(e0);
    }
    const K = (b, a, c, d) => { e0.set(a, c, d); B[b].quaternion.setFromEuler(e0); };

    P.guncelle = function (dt, t) {
      if (!(dt > 0)) return; if (dt > .05) dt = .05; hT += dt;
      for (let i = 0; i < AD.length; i++) h[AD[i]] = 0; h.bas = 1; h.ust = -.10; eller(DUR.x, DUR.y, DUR.z); h.bakX = h.bakY = 0; h.bakF = h.bakK = 0; h.kuS = 0; h.elL = h.elR = 0; salGen = .5; salHiz = 1;
      (HAL[P.hal] || HAL.bekle)(t, dt); if (saka) { sT += dt; const s = SAKA[saka], p = sT / s.L; if (p >= 1) { saka = null; kulTers = 0; sakaT = ara(2.2, 5); } else s.f(p, sT); }
      if (zv || zy > 0) { zv -= 20 * dt; zy += zv * dt; if (zy <= 0) { const g = Math.min(1, -zv / 6); zy = zv = 0; S.ez.v -= 4.2 * g; S.gdy.v -= .45 * g; } }
      if (tur) { tur += dt / (turY > 1 ? .92 * turY : .66); if (tur >= 1) tur = 0; }
      const donA = tur ? -2 * PI * turY * yum(0, 1, tur) : 0;
      /* bakış: hedefe önce göz, sonra baş, sonra gövde */
      const g = grup.position; if (h.bakF) { h.by += -S.don.x * .75; h.bakX += -S.don.x * .16; } else if (bakVar && !saka && P.hal !== 'kucak' && P.hal !== 'karsila') { v0.set(bax - g.x - kac, bay - g.y - 1.75, 3.2); const y = S.don.x; v1.set(v0.x * cos(y) - v0.z * sin(y), 0, v0.x * sin(y) + v0.z * cos(y)); const a = kis(Math.atan2(v1.x, Math.max(v1.z, .3)), -1.2, 1.2), b = kis(Math.atan2(v0.y, Math.hypot(v1.x, v1.z)), -.5, .85); h.by += a * (h.bakK ? .55 : .35); h.bx -= b * .6; h.by = Math.max(h.by, -.98 - y); h.bakX = kis(a * .30, -.30, .30); h.bakY = kis(b * .45, -.25, .32); }
      gozT -= dt; if (gozT <= 0) { gozA = ara(-.05, .05); gozB = ara(-.035, .035); gozT = ara(.6, 2); } kirpT -= dt; if (kirpT <= 0) { kirp = .15; kirpT = R() < .2 ? .28 : ara(1.6, 4.2); } if (kirp > 0) { kirp -= dt; h.ust = Math.max(h.ust, 1.02); }
      /* kulaklar: dikey hız ve dönüş savurur */
      const dh = (S.don.x + donA - oncekiDon) / dt; oncekiDon = S.don.x + donA; const dhk = abs(dh) > 40 ? 0 : dh; dv += (dhk - dv) * (1 - exp(-10 * dt)); const sv = kis(-zv * .11, -.10, .95) * (zy > 0 ? 1 : 0) + Math.min(.75, abs(dv) * .09) + h.kuS; h.kuL += sv; h.kuR += sv; h.kux += kis(-dv * .04, -.4, .4) - S.gx.x * .8 - S.bx.x * .55; if (kulTers) h.kuL = 2.35 * kulTers;
      h.kyx += kis(-zv * .05, -.4, .4); for (let i = 0; i < AD.length; i++) { const k = AD[i], c = KANAL[k]; yay(S[k], h[k], c[0], c[1], dt); }
      const x = k => S[k].x, ot = kis(x('otur'), -.08, 1.08), bs = kis(x('bas'), 0, 1);
      don.rotation.y = x('don') + donA; const ez = kis(x('ez'), -.24, .22), sy = 1 + ez, uc = kis(x('uc'), 0, 1.1) * (1 - kis(ot, 0, 1)); sk.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); don.position.set(kac, zy, kz);
      /* gövde */
      const gd = x('gdy') - .098 * ot + .026 * uc; K('govde', x('gx') - .10 * ot, x('gy'), x('gz')); B.govde.position.set(P0.govde.x, P0.govde.y + gd, P0.govde.z); K('gogus', x('ox') + .06 * ot, x('gy') * .35, x('gz') * .4); K('boyun', x('bx') * .35 + .04 * ot, x('by') * .32, x('bz') * .35 - x('gz') * .4); K('kafa', x('bx') * .65, x('by') * .68, x('bz') * .65 - x('gz') * .5);
      const cn = kis(x('cene'), 0, .7); K('cene', cn - .055, 0, 0); const di = kis(x('dil'), 0, 1.15) * yum(.04, .2, cn); B.dil1.position.z = P0.dil1.z - .022 + .052 * di; K('dil1', -.35 * cn + .12 * di, 0, 0); K('dil2', .75 * di + .10 * sin(t * 11) * di, 0, .10 * sin(t * 5) * di);
      K('kunye', -S.gdy.v * .5 + kis(zv * .05, -.4, .3) - S.gx.x * .6 - S.ox.x + .06, 0, -S.gz.x * .8 - S.gz.v * .04);
      kolCoz(KOL[0], x('eLx'), x('eLy'), x('eLz'), h.elL); kolCoz(KOL[1], x('eRx'), x('eRy'), x('eRz'), h.elR);
      /* bacaklar: basan ayak yerinde kalır; oturunca öne uzanır */
      qi.copy(B.govde.quaternion).invert(); const oo = kis(ot, 0, 1);
      for (let i = 0; i < 2; i++) { const n = i ? '_R' : '_L', m = i ? -1 : 1, b = B['bacak' + n], p = P0['bacak' + n], l = i ? x('lR') : x('lL'), la = kis(i ? x('laR') : x('laL'), 0, 1), lz = i ? x('lzR') : x('lzL'); v0.copy(p).add(P0.govde); v0.y += -.098 * ot * 1.0 + .030 * uc + .030 * la; v0.x += m * .012 * oo; v0.z += .045 * oo; v0.sub(B.govde.position).applyQuaternion(qi); b.position.copy(p).lerp(v0, Math.max(bs, oo)); q1.identity().slerp(qi, Math.max(bs, oo)); e0.set(l - 1.40 * oo, m * (.20 + lz) * oo, m * lz * (1 - oo)); e0.order = 'YXZ'; q0.setFromEuler(e0); e0.order = 'XYZ'; b.quaternion.copy(q1).multiply(q0); K('bacak' + n + '_alt', .50 * la, 0, 0); K('ayak' + n, .55 * uc * (1 - oo) + .15 * la - .10 * oo, 0, 0); }
      /* kuyruk: sallama dipten uca gecikir */
      sal += dt * salHiz * 9.5; const sg = P.sg = P.sg === undefined ? .5 : P.sg + (salGen - P.sg) * (1 - exp(-6 * dt)), kx = x('kyx'); for (let i = 1; i <= 3; i++) K('kuyruk' + i, (kx + (i === 1 ? -.30 * ot : 0)) * (i === 1 ? 1 : .5), 0, 0); for (let i = 1; i <= 3; i++) { q0.setFromAxisAngle(i === 1 ? Z : Z, sg * (.42 + .10 * i) * sin(sal - i * .75) * (i === 1 ? 1 : .8)); B['kuyruk' + i].quaternion.premultiply(q0); }
      /* kulak zinciri */
      const kx1 = kis(x('kux'), -.7, .7); for (let i = 0; i < 2; i++) { const n = i ? 'R' : 'L', m = i ? -1 : 1, s = S[i ? 'kuR' : 'kuL'], a = kis(s.x, -.06, 2.5), v = kis(s.v * .035, -.45, .45), xv = kis(S.kux.v * .03, -.3, .3), bz = x('bz') * m; const z1 = Math.max(-.05, a - Math.min(0, bz) * .8); const kt = i ? 0 : kis((a - .9) / 1.1, 0, 1); K('kulak_' + n, kx1 * .5, -.75 * kt, m * z1 * .72); K('kulak2_' + n, (kx1 - xv) * .5, 0, m * kar(Math.max(-.06, a * .30 - v), -.45 - v, kt)); K('kulak3_' + n, (kx1 - xv * 2) * .4, 0, m * kar(Math.max(-.10, a * .16 - v * 1.4), -1.15 - v, kt)); }
      const ks = kis(x('kas'), -.6, 1.25), kq = x('kasz'); K('kas_L', 0, 0, kq * .5); K('kas_R', 0, 0, -kq * .5); const ky = ks * .015 - .010 * kis(x('ust'), 0, 1) - .004; B.kas_L.position.y = P0.kas_L.y + ky; B.kas_R.position.y = P0.kas_R.y + ky; B.kas_L.position.z = P0.kas_L.z - ks * .005; B.kas_R.position.z = P0.kas_R.z - ks * .005;
      const f = 1 - exp(-20 * dt); uB.x += (kis(h.bakX + gozA, -.34, .34) - uB.x) * f; uB.y += (kis(h.bakY + gozB, -.30, .32) - uB.y) * f; uK.set(kis(x('ust'), 0, 1) * (1 - yum(.2, .5, x('alt'))), h.alt > .5 || x('alt') > .5 ? yum(0, .85, x('alt')) : kis(x('alt'), 0, .3)); uKap.value = yum(.64, .78, max(uK.x, uK.y));
      MO[MI.kirp] = kis(uK.x * .5 + uK.y * .8, 0, 1); MO[MI.gulus] = kis(x('gul'), 0, 1.1); MO[MI.saskin] = kis(x('sas'), 0, 1); MO[MI.yanak] = kis(x('yan'), 0, 1.1); P.golge.x = g.x + kac; P.golge.z = g.z + kz; P.golge.y = zy;
    };
    P.birak = function () { if (grup.parent) grup.parent.remove(grup); ag.forEach(n => { n.geometry.dispose(); }); deri.material.map.dispose(); deri.material.dispose(); goz.dispose(); };
    P.guncelle(1 / 60, 0); return P;
  }
  /* ---------- piknik örtüsü + sepet + kurabiye tabağı: 3 boya + 1 mürekkep çizgisi ---------- */
  function ortuYap() {
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z), g = new THREE.Group(), CZ = [], ek = V3(), PI = Math.PI, sin = Math.sin, cos = Math.cos, yum = MV.yum; g.name = 'piknik';
    const birles = L => { const P = [], N = [], U = [], C = [], I = []; for (const q of L) { const b = P.length / 3, p = q.attributes.position, n = q.attributes.normal, u = q.attributes.uv, c = q.attributes.color, x = q.index; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u.getX(i), u.getY(i)); if (c) C.push(c.getX(i), c.getY(i), c.getZ(i)); } for (let i = 0; i < (x ? x.count : p.count); i++) I.push(b + (x ? x.getX(i) : i)); }
      const r = new THREE.BufferGeometry(), F = (a, k) => new THREE.Float32BufferAttribute(a, k); r.setAttribute('position', F(P, 3)); r.setAttribute('normal', F(N, 3)); r.setAttribute('uv', F(U, 2)); if (C.length) r.setAttribute('color', F(C, 3)); r.setIndex(I); return r; };
    const YZ = () => ({ x: V3(1, 0, 0), y: V3(0, 0, 1) }), egri = (L, r, n = 18, k = 10, uc = 0) => { const c = new THREE.CatmullRomCurve3(L), R = typeof r === 'function' ? r : () => r; return MV.supur(n, k, t => c.getPointAt(t), R, R, t => { const T = c.getTangentAt(t), a = Math.abs(T.z) > .9 ? V3(1, 0, 0) : V3(0, 0, 1), x = a.cross(T).normalize(); return { x, y: V3(0, 0, 0).crossVectors(T, x) }; }); };
    const koy = (q, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { q.applyMatrix4(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(s, s, s))); return q; };
    const renk = (q, f) => { const p = q.attributes.position, u = q.attributes.uv, a = new Float32Array(p.count * 3), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.set(f(u.getX(i), u.getY(i), p.getX(i), p.getY(i), p.getZ(i))); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; };
    /* örtü: ortası düz (Bilbo oturur), kenarları kıvrımlı */
    const bx = new THREE.BoxGeometry(5, .06, 2.3, 46, 1, 16), p = bx.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), kx = Math.abs(x) / 2.5, kz = Math.abs(z) / 1.15, k = yum(.62, 1, Math.max(kx, kz)), w = k * (.030 + .026 * sin(x * 4.6 + z * 2.1) * cos(z * 3.8 - x * .8)), kk = yum(.80, 1.02, kx) * yum(.72, 1.02, kz); p.setXYZ(i, x * (1 + .012 * sin(z * 7) * kx) * (1 - .035 * kk), p.getY(i) + .035 + w, z * (1 + .020 * sin(x * 5) * kz) * (1 - .075 * kk)); } bx.computeVertexNormals();
    { const n = bx.attributes.normal, ha = new Map(); for (let i = 0; i < p.count; i++) { const a = p.getX(i).toFixed(4) + p.getY(i).toFixed(4) + p.getZ(i).toFixed(4), e = ha.get(a) || [0, 0, 0]; e[0] += n.getX(i); e[1] += n.getY(i); e[2] += n.getZ(i); ha.set(a, e); } }
    const ort = MV.boya({ isl: 0, yum: .12, desen: `vec2 u=vec2(vU.x*5.,vU.y*2.3)*1.74+vec2(.15,.0); if(abs(vNo.y)<.45) u=p.xz*1.74; vec2 f=fract(u); float a=ks(.5,f.x)-ks(.995,f.x), b=ks(.5,f.y)-ks(.995,f.y);
      c=mix(R(255.,250.,238.),R(255.,146.,140.),max(a,b)); c=mix(c,R(232.,58.,80.),a*b); vec2 k=abs(vU-.5)*vec2(5.,2.3); float ke=max(k.x-2.5,k.y-1.15); if(abs(vNo.y)>.45){ c=mix(c,R(232.,58.,80.),ks(-.10,ke)); c=mix(c,R(255.,240.,214.),(ks(-.066,ke)-ks(-.045,ke))*step(.35,fract((k.x-2.5>k.y-1.15?p.z:p.x)*7.))); }
      vec2 h=fract(u*9.); c*=1.-.035*(ks(.86,h.x)+ks(.86,h.y)); if(vNo.y<-.4) c=R(240.,120.,122.);` });
    g.add(new THREE.Mesh(bx, ort)); CZ.push({ geo: bx, kalin: 4.4 });
    /* sepet */
    const SX = 1.78, SZ = -.12, W0 = t => .53 + .20 * t + .05 * sin(t * PI), W = t => W0(t) + .012 * sin(t * PI * 14), D = t => W(t) * .74, gov = koy(MV.supur(26, 32, k => V3(0, k * .74, 0), W, D, YZ), SX, .07, SZ), ha = t => { const a = t * 2 * PI; return V3(cos(a) * .745, .81, sin(a) * .555); };
    const halka = (rx, y, rz, r) => { const c = new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * PI; return V3(cos(a) * rx, y, sin(a) * rz); }), true), q = new THREE.TubeGeometry(c, 44, r, 8, true); return koy(q, SX, 0, SZ); };
    const agiz = halka(.745, .815, .553, .070), dip = halka(.55, .10, .41, .055), kl = koy(egri([V3(-.70, .80, 0), V3(-.60, 1.36, 0), V3(-.30, 1.72, 0), V3(0, 1.82, 0), V3(.30, 1.72, 0), V3(.60, 1.36, 0), V3(.70, .80, 0)], .062, 30, 8), SX, 0, SZ);
    const sepG = MV.boya({ isl: 0, yum: .10, desen: `vec2 u=vec2(vU.x*22.,vU.y*7.); float s=floor(u.y); u.x+=.5*mod(s,2.); vec2 f=fract(u)-.5; float dx=abs(f.x), dy=abs(f.y); c=mix(R(226.,160.,86.),R(246.,190.,112.),ks(-.05,f.y)); c=mix(c,R(196.,124.,62.),ks(.30,dx)); c=mix(c,R(255.,222.,156.),(1.-ks(.05,abs(f.y-.20)))*(1.-ks(.24,dx))*.8); float ln=max(ks(.435,dx),ks(.415,dy)); c=mix(c,R(112.,58.,40.),ln*.92);` });
    const orG = MV.boya({ isl: 0, yum: .10, desen: `float a=vU.x*UZ+vU.y; vec2 f=vec2(fract(a),0.); c=mix(R(214.,142.,72.),R(250.,198.,120.),ks(.42,f.x)); c=mix(c,R(112.,58.,40.),1.-ks(.10,min(f.x,1.-f.x)));`.replace('UZ', '26.') });
    const kl2 = kl.clone(); { const u = kl2.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * .72, u.getX(i)); } { for (const q of [agiz, dip]) { const u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.round(26) / 26 * u.getX(i), u.getY(i)); } }
    g.add(new THREE.Mesh(gov, sepG), new THREE.Mesh(birles([agiz, dip, kl2]), orG)); CZ.push({ geo: koy(MV.supur(12, 32, k => V3(0, k * .74, 0), t => W0(t), t => W0(t) * .74, YZ), SX, .07, SZ), kalin: 4.4 }, { geo: agiz, kalin: 3.6 }, { geo: dip, kalin: 3 }, { geo: kl, kalin: 4 });
    /* yiyecekler: köşe boyası (tek çizim) */
    const Y = [], ekle = (q, f, k) => { renk(q, f); Y.push(q); CZ.push({ geo: q, kalin: k || 3.4 }); }, elma = (x, y, z, r, a, b, rz) => { const M = q => koy(q, x, y, z, .15, 0, rz); ekle(M(MV.supur(16, 20, t => V3(0, r * (-.86 + 1.72 * t - .16 * Math.pow(Math.max(0, t - .86) / .14, 2) + .10 * Math.pow(Math.max(0, .12 - t) / .12, 2)), 0), t => r * Math.pow(sin(PI * (.05 + .90 * t)), .52) * (1 + .05 * t), t => r * Math.pow(sin(PI * (.05 + .90 * t)), .52) * (1 + .05 * t), YZ)), (u, v, X, Yy, Zz) => { const l = Math.hypot((X - x + r * .38) / r, (Yy - y - r * .38) / r); return l < .26 && Zz > z ? '#fff3e2' : l < .62 && Zz > z ? a : v > .93 ? '#ffd27a' : b; }); ekle(M(egri([V3(0, r * .66, 0), V3(.01, r * .9, 0), V3(.05, r * 1.2, 0)], r * .085, 5, 6)), () => '#7a4526', 2.2); ekle(koy(koy(MV.yaprak(r * .85, r * .24, .8, r * .22), .02, r * .95, 0, 0, .5, -1.15), x, y, z, .15, 0, rz), (u, v) => v > .5 ? '#7fd457' : '#4eb548', 2.2); };
    elma(SX - .30, 1.00, .08, .27, '#ff7a68', '#ea3a4a', .12); elma(SX + .20, 1.02, .12, .25, '#c9ec62', '#8fce3e', -.2);
    ekle(koy(egri([V3(0, -.35, 0), V3(.03, .1, 0), V3(.02, .55, 0), V3(-.05, .92, 0)], t => .135 * Math.pow(sin(PI * (.02 + .955 * t)), .42), 30, 12), SX + .42, .85, SZ - .16, 0, .3, -.42), (u, v) => { const k = (v * 6.2 + (u < .5 ? u : 1 - u) * .9) % 1; return k < .26 && v < .93 ? '#fff0c4' : v > .9 ? '#d98a3e' : '#eda850'; });
    /* peçete: ağızdan dışarı sarkar */
    { const q = new THREE.PlaneGeometry(.86, 1.0, 18, 18), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), t = .5 - P.getY(i), a = SX - .42 + x * (1 + .10 * t), kiv = .022 * sin(x * 17 + 1) * t, u = (a - SX) / .78, on = .553 * Math.sqrt(Math.max(.05, 1 - u * u)); let y, z; if (t < .34) { const w = t / .34; y = .97 - .02 * w + .0; z = SZ + on * (.45 + .55 * w) + .02; y -= .09 * (1 - w); } else if (t < .52) { const w = (t - .34) / .18; y = .95 - .10 * w * w; z = SZ + on + .02 + .098 * sin(w * PI / 2); } else { const w = t - .52, uc = Math.abs(x) / .43; y = .85 - w * (1.0 - .62 * uc * uc) + .018 * sin(x * 17 + 2) * w * 2; z = SZ + on + .118 - w * .16 + .036 * sin(x * 15 + 1) * w * 2; } P.setXYZ(i, a, y, z); }
      q.computeVertexNormals(); const kal = q.clone(), n = q.attributes.normal, kp = kal.attributes.position; for (let i = 0; i < kp.count; i++) kp.setXYZ(i, kp.getX(i) - n.getX(i) * .025, kp.getY(i) - n.getY(i) * .025, kp.getZ(i) - n.getZ(i) * .025); const I = kal.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = a; } for (let i = 0; i < n.count; i++) kal.attributes.normal.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
      const f = (u, v) => { const e = Math.min(u, 1 - u, v); return e < .055 ? '#3f8fd8' : '#7cc4f2'; }; renk(q, f); renk(kal, f); for (const r of [q, kal]) { const U = r.attributes.uv; for (let i = 0; i < U.count; i++) U.setX(i, U.getX(i) + 10); } const b = birles([q, kal]), nx = 19, ny = 19, m = nx * ny, J = Array.from(b.index.array), dik = (a, c) => J.push(a, a + m, c, c, a + m, c + m); for (let i = 0; i < nx - 1; i++) { dik(i + 1, i); dik((ny - 1) * nx + i, (ny - 1) * nx + i + 1); } for (let j = 0; j < ny - 1; j++) { dik(j * nx, (j + 1) * nx); dik((j + 1) * nx + nx - 1, j * nx + nx - 1); } b.setIndex(J); Y.push(b); CZ.push({ geo: b, kalin: 3.2 }); }
    /* tabakta kemik kurabiyeler */
    const TX = -1.74, TZ = .16, L2 = []; for (const [r, y] of [[.01, .09], [.30, .09], [.42, .12], [.50, .175], [.51, .195], [.49, .205], [.37, .155], [.01, .150]]) L2.push(new THREE.Vector2(r, y)); const tb = new THREE.LatheGeometry(L2, 40);
    ekle(koy(tb, TX, .0, TZ), (u, v, x, y, z) => { const r = Math.hypot(x - TX, z - TZ); return r > .435 ? '#ffd257' : r > .33 ? '#ffffff' : '#e4f1ff'; }, 3.4); CZ[CZ.length - 1].geo = koy(new THREE.LatheGeometry([[.001, .09], [.42, .11], [.525, .185]].map(q => new THREE.Vector2(q[0], q[1])), 32), TX, 0, TZ);
    const kemik = (x, y, z, rx, ry, rz, s) => { const nn = V3(0, 1, 0).applyEuler(new THREE.Euler(rx, ry, rz)), f0 = (a, b, c) => (a - x) * nn.x + (b - y) * nn.y + (c - z) * nn.z > .052 * s; const sh = new THREE.Shape(); [[1, 1, -52, 185], [-1, 1, -5, 232], [-1, -1, 128, 365], [1, -1, 175, 412]].forEach(([a, b, w0, w1], k) => { for (let i = 0; i < 11; i++) { const w = (w0 + (w1 - w0) * i / 10) * PI / 180, X = a * .19 + cos(w) * .078, Z = b * .062 + sin(w) * .078; k || i ? sh.lineTo(X, Z) : sh.moveTo(X, Z); } }); const q = new THREE.ExtrudeGeometry(sh, { depth: .045, bevelEnabled: true, bevelSize: .014, bevelThickness: .018, bevelSegments: 2, curveSegments: 4 }); koy(q, 0, 0, 0, -PI / 2); ekle(koy(q, x, y, z, rx, ry, rz, s), (u, v, X, Yy, Zz) => f0(X, Yy, Zz) ? '#f8cd88' : '#dd9648', 2.8); };
    kemik(TX - .12, .16, TZ - .14, .12, .25, 0, 1.05); kemik(TX + .16, .17, TZ + .02, .10, -.35, 0, 1); kemik(TX - .04, .35, TZ - .03, 1.02, .10, .10, 1.12);
    const ym = MV.boya({ isl: 0, yum: .11, desen: 'if(vU.x>5.){ vec2 k=vec2(vU.x-10.,vU.y)*vec2(6.,7.); k.x+=.5*mod(floor(k.y),2.); c=mix(R(255.,252.,240.),c,ks(.25,length(fract(k)-.5))); }' }); ym.vertexColors = true; ym.side = THREE.FrontSide; const bg = birles(Y); g.add(new THREE.Mesh(bg, ym));
    const kc = new THREE.Mesh(MV.konturBirles(CZ, 4), MV.kontur(4)); kc.name = 'kontur'; g.add(kc); g.traverse(o => { if (o.isMesh) o.frustumCulled = true; }); return g;
  }
  MV.kar_bilbo = { yap, ortuYap, gozBoya, agizTemiz, BOY };
})();
