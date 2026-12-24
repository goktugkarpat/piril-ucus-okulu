/* Pırıl: uçmayı öğrenen mor bebek ejderha. Model model/piril.js (uretim/piril/yap.py). Bütün hareket kodla, yaylarla. Sahibi: piril ajanı.
   P = await MV.kar_piril.yap()  → { grup, boy, merkez, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(), ustalik, birak() }
   grup: ayak hizası; gövde ortası grup+merkez (.95). Dışarıdan yalnız grup.position yazılır; dönüş, ezilme ve gölge burada.
   Durumlar: bekle · sapanda · gerildi{guc,aci°} · ucus{vx,vy,ustalik 0..1} · carpti{siddet,nx} (kısa tepki, alttaki durum sürer) · yuvar{aci rad} · sersem · don · kos{yon,hiz} · sevin · selam
   Aynı durumu tekrar çağırmak baştan başlatmaz, yalnız veriyi yeniler. Olay: pirilYap {is, x, y} (saka başlayınca: 'ucmaDene','hapsir','esne','kuyruk','selam','silkin'). */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, exp = Math.exp, kis = MV.kis, kar = MV.kar, yum = MV.yum, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const BOY = 2.3, MERKEZ = .95, KONTUR = 4.2, zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  /* kanat düzlemi (uretim/piril/bicim.py ile aynı) */
  const KU = V(.90, .06, -.42).normalize(), KV_ = V(0, 1, -.16), KV = KV_.addScaledVector(KU, -KV_.dot(KU)).normalize(), KN = V(0, 0, 0).crossVectors(KU, KV).normalize(); if (KN.z < 0) KN.negate();
  const GOZ = V(.40, .03, .90).normalize(), GE = V(0, 0, 0).crossVectors(V(0, 1, 0), GOZ).normalize();
  function yay(s, h, f, z, dt) { // tam çözümlü yay: her dt'de kararlı
    const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x;
  }
  /* kanallar: ad → [sıklık Hz, sönüm] */
  const KANAL = { gx: [3.2, .6], gy: [3, .7], gz: [3.2, .6], gdy: [4.5, .6], gox: [3.4, .55], goz: [3, .6], bx: [3.6, .6], by: [3.4, .75], bz: [3, .55], cene: [7, .6], don: [2.6, .8], pit: [3.4, .75], yat: [3, .7], ez: [4.6, .38], one: [3, .8],
    kLx: [4, .55], kLy: [4, .6], kLz: [4, .55], kRx: [4, .55], kRy: [4, .6], kRz: [4, .55], dL: [4, .6], dR: [4, .6], lLx: [4.5, .6], lRx: [4.5, .6], lz: [4, .6], ay: [5, .6], kat: [3.4, .6], cirL: [9, .7], cirR: [9, .7], sup: [3.4, .6], kyx: [2.4, .45], kyy: [2, .42], kul: [3.6, .38], kulz: [3.2, .4],
    gul: [5, .8], sas: [6, .7], yan: [5, .7], ust: [15, .9], alt: [12, .9], kas: [6, .6], kasz: [6, .7], dil: [6, .7], bas: [6, .85], zip: [7, .8] };
  const AD = Object.keys(KANAL);
  /* deri boyasına eklenen ışık: güneşli yanda leylak kenar ışığı; göz kapanınca (uKap) göz çukurundaki mürekkep halkası deriye karışır, kapalı göz boş top gibi durmaz */
  const DERI = `vec3 q=vec3(abs(p.x),p.yz)-vec3(GC); float hal=1.-smoothstep(1.15,1.42,length(q)/GR); float isk=dot(c,vec3(.33)), koyu=1.-smoothstep(.02,.16,isk);
    c=mix(c,R(172.,124.,248.),hal*uKap); koyu*=1.-hal*uKap; duz=max(duz,hal*uKap*.92); vec3 nn=normalize(vN), gg=normalize(-vG); float ke=smoothstep(.52,.80,1.-abs(dot(nn,gg)))*smoothstep(.05,.55,dot(nn,vec3(-.55,.80,.15)));
    c+=(vec3(.20,.16,.24)+c*.35)*ke*(1.-koyu)*.75;`;
  /* kapalı göz çizgisi: göz yuvarının önünde, uçları incelen kalın yay. gul: ⌒ (gülen göz), değilse ‿ (kırpma, uyku) */
  function yayGeo(gul, yan) {
    const G = V(GOZ.x * yan, GOZ.y, GOZ.z), U = V(0, 0, 0).crossVectors(V(0, 1, 0), G).normalize(), Y_ = V(0, 0, 0).crossVectors(G, U), P = [], N = [], I = [], n = 20, R0 = .096 * 1.10, nk = (a, b, r) => V(0, 0, 0).addScaledVector(U, sin(a) * cos(b)).addScaledVector(Y_, sin(b)).addScaledVector(G, cos(a) * cos(b)).multiplyScalar(r);
    for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, a = t * .80, b = gul ? .20 - .46 * t * t : -.44 + .34 * t * t, k = .098 * Math.pow(Math.max(0, 1 - Math.pow(abs(t), 3.2)), .55) + .004; for (const s of [-1, 0, 1]) { const v = nk(a, b + s * k * .72, R0 + (s ? 0 : .004)); P.push(v.x, v.y, v.z); N.push(G.x, G.y, G.z); } if (i) for (let j = 0; j < 2; j++) { const q = i * 3 + j, o = q - 3; I.push(o, q, q + 1, o, q + 1, o + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  let golgeG, yayG, yayM;
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qi = new THREE.Quaternion(), e0 = new THREE.Euler(), v0 = V(), v1 = V(), v2 = V(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

  async function yap(o = {}) {
    const gl = await MV.modelYukle('piril'); if (!gl) throw new Error('piril modeli yok');
    const kok = gl.scene, B = {}, P0 = {}, ag = []; kok.traverse(n => { if (n.isBone || (!n.isMesh && n.name)) B[n.name] = n; if (n.isMesh) ag.push(n); }); for (const k in B) P0[k] = B[k].position.clone();
    let deri; const ek = [], uKap = { value: 0 }, GCc = B.goz_L.getWorldPosition(V(0, 0, 0)); ag.forEach(n => { const goz = /goz/.test(n.name), m = n.material.map; m.anisotropy = 8; const eski = n.material; n.material = MV.boya(goz ? { map: m, isl: 0, yum: .3, desen: 'duz=.78;' } : { map: m, isl: 0, yum: .13, u: { uKap }, desen: DERI.replace('GC', [GCc.x, GCc.y, GCc.z].map(v => v.toFixed(4)).join()).replace('GR', '.096') }); eski.dispose(); n.frustumCulled = false; if (goz) MV.konturEkle(n, 2.4, { geri: .3 }).frustumCulled = false; else { deri = n; const G = n.geometry, w = G.attributes._k; if (w) { const a = new Float32Array(w.count); for (let i = 0; i < a.length; i++) a[i] = w.getX(i) - 1; MV.yumusakN(G); G.setAttribute('ck', new THREE.BufferAttribute(a, 1)); G.deleteAttribute('_k'); } /* ağız içi, dil, kaş, kapakta çizgi ince */ /* göz kapağının ayrı çizgisi yok */ const w2 = G.attributes.ck, I0 = G.index.array, IK = []; for (let i = 0; i < I0.length; i += 3) if (!w2 || w2.getX(I0[i]) > -.99) IK.push(I0[i], I0[i + 1], I0[i + 2]); const G2 = new THREE.BufferGeometry(); for (const a in G.attributes) G2.setAttribute(a, G.attributes[a]); G2.morphAttributes = G.morphAttributes; G2.morphTargetsRelative = G.morphTargetsRelative; G2.setIndex(IK); n.geometry = G2; const k = MV.konturEkle(n, o.kontur || KONTUR, { geri: +(MV.q.get('geri') || .30) }); k.frustumCulled = false; n.geometry = G; ek.push(G2, k.geometry); } });
    if (!yayG) { yayG = [[yayGeo(1, 1), yayGeo(1, -1)], [yayGeo(0, 1), yayGeo(0, -1)]]; yayM = new THREE.MeshBasicMaterial({ color: MV.MUREKKEP, side: THREE.DoubleSide }); yayM.userData.ortak = true; }
    const YAY = [0, 1].map(i => { const m = new THREE.Mesh(yayG[0][i], yayM); m.name = 'gozyay'; m.frustumCulled = false; m.position.copy(P0[i ? 'goz_R' : 'goz_L']); B.kafa.add(m); return m; });
    const MI = deri.morphTargetDictionary, MO = deri.morphTargetInfluences;
    const grup = new THREE.Group(), don = new THREE.Group(), sk = new THREE.Group(); grup.name = 'piril'; B.kanat1_L.scale.setScalar(1.16); B.kanat1_R.scale.setScalar(1.16); don.rotation.order = 'YXZ'; grup.add(don); don.add(sk); sk.add(kok); kok.scale.setScalar(BOY);
    const golge = new THREE.Mesh(golgeG || (golgeG = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 1 }, uG: { value: new THREE.Vector4(.10, .08, .24, .40) } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uA; uniform vec4 uG; varying vec2 vU; void main(){ float r=length(vU); gl_FragColor=vec4(uG.rgb,uA*uG.a*(1.-smoothstep(.35,1.,r))); }' })); golge.renderOrder = -1; if (o.golge !== false) grup.add(golge);

    const S = {}, h = {}; AD.forEach(k => { S[k] = { x: 0, v: 0 }; h[k] = 0; }); S.don.x = .85;
    const R = MV.rasgele(MV.sessiz ? 11 : (Date.now() & 0xffff)), ara = (a, b) => a + (b - a) * R();
    const P = { grup, boy: BOY, merkez: MERKEZ, ustalik: 0, golge, hal: 'bekle' }, D = { guc: 0, aci: 30, vx: 0, vy: 0, yaci: 0, yon: 1, hiz: 0, nx: 0, siddet: 0 };
    let hT = 0, sakaT = ara(2.5, 4), saka = null, sT = 0, sN = 0, sonSaka = '', kirpT = ara(1, 3), kirp = 0, gozA = 0, gozB = 0, gozT = 0, bakVar = false, bx = 0, by = 0, carpT = 9, ucA = .5, ucV = 0, takla = 0, taklaV = 0, zipY = 0, zipV = 0, zipN = 0, adim = 0, ox = 0, oy = 0, hx = 0, hy = 0, ilk = true, faz = 0, tepeT = 9, oncekiVy = 0, roll = 0, ivx = 0, ivy = 0, pivot = 1, yonYuz = 1;
    const yayinla = is => MV.olay('pirilYap', { is, x: grup.position.x, y: grup.position.y + MERKEZ }), bir = (n, f) => { if (sN < n) { sN = n; f(); } };
    const zipla = g => { if (zipY <= .001) { zipV = g; S.ez.v += 3; } };

    P.durum = function (ad, v) {
      v = v || {}; if (ad === 'carpti') { carpT = 0; D.siddet = v.siddet === undefined ? .5 : v.siddet; D.nx = v.nx || 0; S.ez.v -= 5 * D.siddet; S.bx.v += 5 * D.siddet; S.kul.v += 8; return; }
      if (ad === 'gerildi') { D.guc = v.guc || 0; D.aci = v.aci === undefined ? 30 : v.aci; } else if (ad === 'ucus') { D.vx = v.vx === undefined ? D.vx : v.vx; D.vy = v.vy === undefined ? D.vy : v.vy; if (v.ustalik !== undefined) P.ustalik = v.ustalik; }
      else if (ad === 'yuvar') { if (v.aci !== undefined) D.yaci = v.aci; D.w = v.w || 0; D.vx = v.vx || 0; } else if (ad === 'kos' || ad === 'don') { if (v.yon) D.yon = v.yon; D.hiz = v.hiz || 0; }
      if (ad === P.hal) return; const eski = P.hal; P.hal = ad; hT = 0; saka = null; sN = 0; zipN = 0;
      if (ad === 'ucus') { ucA = Math.atan2(D.vy, abs(D.vx) + .01); yonYuz = D.vx < -.5 ? -1 : 1; tepeT = 9; roll = 0; oncekiVy = D.vy; carpT = 9; S.ez.v += 7; S.kul.v -= 6; if (eski === 'yuvar') takla = sar(takla); else takla = 0; }
      if (ad === 'yuvar') { D.y0 = D.yaci - takla; } if (ad !== 'ucus' && ad !== 'yuvar') { takla = sar(takla); }
      if (ad === 'bekle') sakaT = ara(2.2, 4.5); if (ad === 'sevin') zipla(6.6); if (ad === 'sapanda' || ad === 'gerildi') { zipY = 0; zipV = 0; }
    };
    const sar = a => { a = a % (2 * PI); return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };
    P.bak = function (x, y) { bakVar = x !== undefined; if (bakVar) { bx = x; by = y; } };

    /* ---------- bekleme şakaları: Pırıl hep uçmayı düşünür ---------- */
    const SAKA = {
      ucmaDene: { L: 3.1, f(p, s) { // çömel, kocaman çırp, bir karış havalan, "vay!", pat diye in, kıkırda
        if (p < .20) { const c = yum(0, .15, p); h.gdy = -.050 * c; h.kat = .1; h.cirL = h.cirR = .75 * c; h.gul = .5; h.kas = -.5; h.kasz = -.3 * c; h.gx = .15 * c; }
        else if (p < .62) { const q = (p - .20) / .42, a = sin(s * 27); h.kat = 0; h.cirL = h.cirR = a * .85; zipY = .55 * sin(PI * Math.pow(q, .8)) + .03 * a * sin(PI * q); zipV = 0; h.sas = .9; h.cene = .25; h.kas = 1; h.kLz = h.kRz = .9 + .2 * a; h.lLx = -.35 + .3 * sin(s * 11); h.lRx = -.35 - .3 * sin(s * 11); h.bas = 0; h.bakY = -.5; h.ay = .4; h.kyx = .25; }
        else { const q = (p - .62) / .38; bir(1, () => { zipY = 0; S.ez.v -= 5; S.gdy.v -= .6; }); h.kat = .7; h.gul = 1; h.yan = .6; h.alt = q < .75 ? 1 : 0; h.ust = 0; h.cene = q < .75 ? .28 + .08 * sin(s * 24) : 0; h.gdy = .012 * sin(s * 24) * (1 - q); h.bz = .16 * sin(s * 6) * (1 - q); } } },
      hapsir: { L: 2.4, f(p, s) { // hap… hap… şu! minik ışıltı, şaşkınlık, gülüş
        if (p < .5) { const q = p / .5, k = q < .5 ? .5 * yum(0, .4, q) : .5 + .5 * yum(.55, .9, q); h.bx = -.34 * k; h.gox = -.12 * k; h.cene = .30 * k; h.ust = .85 * yum(.2, .6, q); h.kas = 1 * k; h.kLx = h.kRx = -.7 * k; h.kat = .8 - .5 * k; h.sas = .4 * k; }
        else { bir(1, () => { S.bx.v += 9; S.gox.v += 4; S.ez.v -= 4; S.cirL.v += 12; S.cirR.v += 12; S.kul.v -= 9; yayinla('hapsir'); }); const q = (p - .5) / .5; h.ust = q < .18 ? 1 : 0; h.cene = q < .18 ? .22 : q < .5 ? .10 : 0; h.sas = q > .18 && q < .5 ? 1 : 0; h.kas = q > .18 && q < .5 ? 1 : 0; h.gul = q > .5 ? 1 : .2; h.yan = q > .5 ? .8 : 0; h.bakF = 1; } } },
      kuyruk: { L: 2.7, f(p, s) { // kendi kuyruğunu görür, "merhaba" der gibi sallatır
        const c = zarf(p, .16, .84); h.by = -1.0 * c; h.gy = .30 * c; h.bx = .12 * c; h.bakX = -1 * c; h.kyy = (.55 + .22 * sin(s * 10)) * c; h.kyx = .22 * c; h.sas = p < .4 ? .6 * c : 0; h.gul = p > .4 ? 1 : .3; h.kRz = .3 * c; h.bz = .12 * sin(s * 5) * c; h.kas = .7 * c; } },
      esne: { L: 2.8, f(p, s) { const c = zarf(p, .42, .70); h.cene = .46 * c; h.dil = .5 * c; h.ust = p > .2 && p < .78 ? 1 : 0; h.alt = .4 * c; h.bx = -.26 * c; h.gox = -.14 * c; h.kLz = h.kRz = 1.15 * c; h.dL = h.dR = -.7 * c; h.kat = .8 - .95 * c; h.cirL = h.cirR = .25 * c; h.gdy = .022 * c; h.kas = .8 * c; if (p > .78) h.gul = 1; } }, // gerinip kanatlarını açar
      selam: { L: 2.0, f(p, s) { const c = zarf(p, .18, .82); h.kLz = (1.0 + .34 * sin(s * 13)) * c; h.dL = -.2 * c; h.kLx = -.10 * c; h.gul = 1; h.cene = .24 * c; h.goz = -.07 * c; h.bz = .12 * c; h.bakF = 1; h.kat = .8 - .3 * c; h.yan = .4; } },
      silkin: { L: .95, f(p, s) { const c = sin(PI * p), a = sin(s * 38); h.by = .26 * a * c; h.gy = .12 * sin(s * 38 - 1) * c; h.bz = .1 * a * c; h.alt = 1; h.gul = 1; h.kat = .55; h.cirL = .35 * a * c; h.cirR = -.35 * a * c; h.kyy = .35 * sin(s * 38 - 2) * c; h.kLz = h.kRz = .35 * c; } }
    };
    function sakaBasla(ad) { saka = ad; sT = 0; sN = 0; yayinla(ad); }
    P.saka = ad => { if (SAKA[ad]) sakaBasla(ad); };

    /* ---------- durumlar: hedefleri yazar ---------- */
    const HAL = {
      bekle(t, dt) {
        h.don = .80; h.gul = .75; h.kat = .82; const n = sin(t * 2.3); h.gdy = .006 * n; h.gox = .02 * n; h.cirL = h.cirR = .05 * sin(t * 2.3 - .7); h.kyy = .24 * sin(t * 1.9); h.kyx = .06 * sin(t * 1.3); h.goz = .035 * sin(t * .9); h.gz = -.02 * sin(t * .9); h.bz = .04 * sin(t * .9 - .8); h.kLz = h.kRz = .05 + .03 * n; h.bakF = 1;
        if (!saka) { sakaT -= dt; if (sakaT <= 0) { const L = ['ucmaDene', 'hapsir', 'kuyruk', 'esne', 'selam', 'silkin']; let a; do a = L[Math.floor(R() * L.length)]; while (a === sonSaka); sonSaka = a; sakaBasla(a); } }
      },
      sapanda(t) { // kesenin içinde: heyecanla kıpırdanır, kuleye bakar
        h.don = 1.02; h.pit = .10; h.bas = 0; h.gul = 1; h.cene = .10 + .04 * sin(t * 5); h.kat = .62; const k = sin(t * 7.5); h.gdy = .010 * abs(k); h.goz = .05 * sin(t * 3.7); h.bz = -.06 * sin(t * 3.7); h.cirL = h.cirR = .16 * k; h.kLx = h.kRx = -.75 + .1 * k; h.kLz = h.kRz = -.1; h.dL = h.dR = -.5; h.lLx = -.85 + .12 * k; h.lRx = -.85 - .12 * k; h.ay = .25; h.kyx = .35; h.kyy = .3 * sin(t * 4); h.kas = .3; h.bakX = .3; h.bakY = .05;
      },
      gerildi(t) { // güç arttıkça geriye yaslanır, kanatlarını toplar, gözünü kısar, titrer
        const g = D.guc, a = D.aci * PI / 180, ti = g > .55 ? (g - .55) * 2.2 : 0; h.don = 1.10; h.pit = .15 + .55 * g; h.rol = a * .75 * yum(.02, .3, g); h.bas = 0; h.kat = .62 + .20 * g; h.sup = .5 * g; h.gul = kar(1, .75, g); h.cene = .10 * (1 - g); h.kLx = h.kRx = -.75 - .5 * g; h.kLz = h.kRz = -.1 - .1 * g; h.dL = h.dR = -.5 - .7 * g; h.lLx = -.85 - .15 * g; h.lRx = -.85 - .15 * g; h.ay = .3; h.kyx = .35 - .2 * g; h.kul = .55 * g; h.ez = -.07 * g; h.bx = -.10 - .38 * g; h.alt = .34 * yum(.35, 1, g); h.ust = -.10; h.kas = -.5 * g; h.kasz = -.45 * g; h.yan = .8 * yum(.5, 1, g); h.bakX = .3; h.bakY = .15; h.tit = ti;
      },
      ucus(t, dt) {
        const u = kis(P.ustalik, 0, 1), ac = 1 - u, hiz = Math.hypot(D.vx, D.vy); if (D.vx > 1.2) yonYuz = 1; else if (D.vx < -1.2) yonYuz = -1;
        const hedef = Math.atan2(D.vy, Math.max(abs(D.vx), .8)); ucA += sar(hedef - ucA) * (1 - exp(-9 * dt)); if (oncekiVy > 0 && D.vy <= 0) tepeT = 0; oncekiVy = D.vy; tepeT += dt;
        const yuk = yum(-2, 9, D.vy), hz = yum(5, 20, hiz), sz = yum(-3, -12, D.vy), tp = 1 - Math.max(yuk, sz); // yükseliş, hız, süzülüp inme, tepe
        faz += dt * kar(kar(21, 13, u), kar(15, 8, u), tp); const f = sin(faz), f2 = sin(faz * .5 + 1);
        h.don = 1.12 * yonYuz; h.pit = kar(1.40, 1.48, u) - .25 * tp * ac - .30 * sz; h.bas = 0; h.rol = ucA * yonYuz * (ucA < 0 ? .72 : 1); h.bx = -(.86 + .14 * u + .12 * sz); h.by = -.22 * yonYuz; // yüz hep görünsün: baş biraz kameraya
        h.kat = kar(.05 + .36 * hz * yuk, .02 + .42 * hz * yuk, u) * (1 - tp); h.sup = .55 * hz * (1 - tp); const gen = kar(.62, .34, u) * (1 - .55 * hz * yuk) * (u > .6 && tp > .5 ? .35 : 1); h.cirL = f * gen + .34; h.cirR = sin(faz - ac * .9) * gen + .34;
        h.kyx = -.95 + .10 * sin(t * 6); h.kyy = .20 * sin(t * 7) * (1 + ac); h.kul = kar(.75, .35, u) * hz + .15; h.kulz = .1 * sin(t * 17) * hz; h.ez = .10 * hz;
        const L = .75 * ac; h.kLx = kar(-1.7 + L * sin(t * 13), .55, u); h.kRx = kar(-1.7 - L * sin(t * 13), .55, u); h.kLz = h.kRz = kar(.55, .05, u); h.dL = h.dR = kar(-.3, -.1, u); // acemi kollarını kürek gibi çeker, usta geriye yaslar
        h.lLx = kar(.25 + .60 * sin(t * 12), .50, u); h.lRx = kar(.25 - .60 * sin(t * 12), .50, u); h.ay = .8;
        h.goz += ac * .10 * sin(t * 5.3); h.yat = ac * .30 * sin(t * 4.1) + u * .10 * sin(t * 2); const vay = yum(.0, .12, hT) * (1 - yum(.35, .7, hT)) * (.4 + .6 * ac);
        h.gul = 1 - .6 * vay; h.sas = Math.max(vay, sz * ac * .6); h.cene = kar(.20 + .12 * f2 * f2, .15, u) + .22 * vay; h.kas = vay + .3; h.dil = .25; h.bakX = .12; h.bakY = kar(.1, -.22, sz); h.yan = .3; h.ust = .10 * hz * u;
        if (u > .35 && tepeT < .75) roll = yonYuz * 2 * PI * yum(0, .7, tepeT); else roll = 0; if (u > .35 && tepeT < .95) { h.gul = 1; h.sas = 0; h.alt = 1; h.kas = .9; h.cene = .3; } else if (tepeT < .5) { h.gul = 1; h.cene = .3; h.sas = 0; h.alt = .5 * u; }
      },
      yuvar(t) { // top gibi kıvrılır; gözler gülerek kapanır
        h.don = .95; h.pit = .25; h.bas = 0; h.gox = .28; h.bx = .22; h.kLx = h.kRx = -1.25; h.dL = h.dR = -.9; h.lLx = h.lRx = -1.15; h.ay = -.2; h.kyx = 1.75; h.kat = .82; h.sup = .9; h.kul = .5; h.gul = 1; h.alt = 1; h.cene = .16; h.yan = .5; h.top = 1;
      },
      sersem(t) { // oturur, başı döner, kıkırdar; sonra silkinir
        const s = hT; if (s < 1.0) { const w = 1 - yum(.6, 1.05, s); h.don = .72; h.bas = 0; h.otur = 1; h.lLx = h.lRx = -1.25; h.ay = -.1; h.goz = .16 * sin(s * 9) * w; h.bz = .30 * sin(s * 9 - .9) * w; h.by = .18 * cos(s * 9) * w; h.gul = 1; h.yan = .6; h.gozx = .30 * cos(s * 13) * w; h.gozy = .25 * sin(s * 13) * w; h.cene = .22 + .07 * sin(s * 25); h.gdy = .010 * sin(s * 25); h.kLz = .5 + .25 * sin(s * 9); h.kRz = .5 - .25 * sin(s * 9); h.kat = .45; h.cirL = .2 * sin(s * 9); h.cirR = -.2 * sin(s * 9); h.kas = .8; h.alt = s > .45 ? 1 : 0; }
        else { if (!saka && s < 1.1) sakaBasla('silkin'); h.don = .75; h.gul = 1; h.kat = .7; h.yan = .4; }
      },
      kos(t, dt) { kosu(t, dt); }, don(t, dt) { kosu(t, dt); },
      sevin(t) { // zıplar, kanat çırpar, bir de döner
        if (zipY <= 0.001 && zipV <= 0 && S.ez.v > -40) { zipN++; const n = zipN % 4; zipla(n === 3 ? 7.6 : 5.6 + .5 * (n % 2)); if (n === 3) D.tur = 1; }
        const y = kis(zipY / 1.2, 0, 1), f = sin(t * 23); h.don = .60; h.gul = 1; h.cene = .30 + .08 * y; h.dil = .3; h.yan = .6; h.kLz = 1.0 + .32 * sin(t * 9); h.kRz = 1.0 - .32 * sin(t * 9); h.dL = h.dR = -.25; h.kLx = h.kRx = -.45; h.kat = .1; h.cirL = h.cirR = f * .7; h.lLx = -.45 * y; h.lRx = .35 * y; h.ay = .5 * y; h.kyx = .35; h.kyy = .45 * sin(t * 8); h.kas = .7; const m = zipN % 3 === 1; h.alt = m ? 1 : .15; h.bz = .12 * sin(t * 6); h.kul = -.3 + .5 * y; h.bakF = 1; h.bas = zipY > .05 ? 0 : 1;
      },
      selam(t) { HAL.bekle(t, 0); if (!saka) sakaBasla('selam'); }
    };
    function kosu(t, dt) { // adım, gerçekten gidilen yola bağlı: ayak kaymaz
      if (abs(hx) > .3) D.yon = Math.sign(hx); const v = Math.max(abs(hx), 0), k = kis(v / 3, 0, 1); adim += v * dt / 1.55 * 2 * PI; const a = sin(adim), c = cos(adim); h.don = 1.18 * D.yon; h.bas = 1 - k; h.lLx = -.95 * a * k; h.lRx = .95 * a * k; h.ayL = Math.max(0, c); h.ay = .35 * k; h.zip = .20 * k * (1 - abs(a)) ; h.gdy = -.012 * k * abs(a); h.pit = .16 * k; h.goz = .10 * a * k; h.gy = .16 * a * k; h.bz = -.07 * a * k; h.bx = -.12 * k; h.kLx = .95 * a * k - .3; h.kRx = -.95 * a * k - .3; h.dL = h.dR = -.7 * k; h.kLz = h.kRz = .25; h.gul = 1; h.cene = .20; h.yan = .4; h.kat = .45; h.cirL = h.cirR = .28 * sin(adim * 2); h.kyx = .30; h.kyy = .30 * sin(adim - .8); h.kul = .35 * k; h.bakX = .1; h.kas = .3;
    }

    /* ---------- kare ---------- */
    P.zorla = null; /* deneme: kanalları sabitler */ P.guncelle = function (dt, t) {
      if (!(dt > 0)) return; if (dt > .05) dt = .05; hT += dt; const g = grup.position; if (ilk) { ox = g.x; oy = g.y; ilk = false; }
      const nx = (g.x - ox) / dt, ny = (g.y - oy) / dt, sicra = abs(nx) > 60 || abs(ny) > 60; ox = g.x; oy = g.y; const phx = hx, phy = hy; if (sicra) { hx = hy = 0; } else { hx += (nx - hx) * (1 - exp(-22 * dt)); hy += (ny - hy) * (1 - exp(-22 * dt)); } const iax = sicra ? 0 : (hx - phx) / dt, iay = sicra ? 0 : (hy - phy) / dt; ivx += (kis(iax, -60, 60) - ivx) * (1 - exp(-12 * dt)); ivy += (kis(iay, -60, 60) - ivy) * (1 - exp(-12 * dt));
      for (let i = 0; i < AD.length; i++) h[AD[i]] = 0; h.bas = 1; h.rol = 0; h.bakX = 0; h.bakY = 0; h.bakF = 0; h.ust = -.10; h.gozx = 0; h.gozy = 0; h.tit = 0; h.top = 0; h.otur = 0; h.ayL = 0;
      (HAL[P.hal] || HAL.bekle)(t, dt);
      if (saka) { sT += dt; const s = SAKA[saka], p = sT / s.L; if (p >= 1) { saka = null; sakaT = ara(2.8, 6); } else s.f(p, sT); }
      if (carpT < .45) { carpT += dt; const c = (1 - yum(.10, .45, carpT)) * kis(.45 + D.siddet, 0, 1); h.ust = Math.max(h.ust, c); h.alt = Math.max(h.alt, .5 * c); h.sas = .7 * c; h.cene = .15 * c; h.kasz -= .5 * c; h.kLz += 1.0 * c; h.kRz += 1.0 * c; h.lLx -= .4 * c; h.lRx += .4 * c; h.kat *= 1 - .7 * c; h.yan = c; }
      if (P.zorla) Object.assign(h, P.zorla);
      /* gecikmeli sallantı: hızlanmanın tersine */
      const yerde = S.bas.x; h.kul += kis(-ivy * .016 - zipV * .05 * (zipY > 0 ? 1 : 0), -.8, .8); h.kyx += kis(-ivy * .010, -.5, .5); h.gox += kis(-ivx * .003 * yonYuz, -.15, .15);
      /* zıplama */
      if (zipV || zipY > 0) { if (saka !== 'ucmaDene') { zipV -= 21 * dt; zipY += zipV * dt; if (zipY <= 0) { zipY = 0; zipV = 0; S.ez.v -= 4.2; S.gdy.v -= .5; S.cene.v += 2; } } }
      if (D.tur) { D.turA = (D.turA || 0) + dt / .62; if (D.turA >= 1) D.tur = D.turA = 0; }
      /* göz kırpma ve bakış */
      kirpT -= dt; if (kirpT <= 0 && !P.zorla) { kirp = .16; kirpT = ara(1.6, 4.4); if (R() < .2) kirpT = .26; } if (kirp > 0) { kirp -= dt; h.ust = Math.max(h.ust, 1); }
      /* göz ya açık ya kapalı: bıkkın yarım göz yok. Üst kapak yarıda kalmaz; alt kapak ya hafif gülümser ya gülen göz olur */
      h.ust = h.ust > .5 ? 1 : Math.min(h.ust, -.02); h.alt = h.alt >= .5 ? 1 : Math.min(h.alt, .16);
      let bakx = h.bakX, baky = h.bakY; if (bakVar && P.hal !== 'yuvar' && !(saka && !h.bakF)) { v0.set(bx - g.x, by - g.y - BOY * .62, 2.2); const y = S.don.x; v1.set(v0.x * cos(y) - v0.z * sin(y), v0.y, v0.x * sin(y) + v0.z * cos(y)); bakx = kis(Math.atan2(v1.x, Math.max(v1.z, .4)), -1.1, 1.1); baky = kis(Math.atan2(v1.y, Math.hypot(v1.x, v1.z)), -.5, .8); if (P.hal !== 'ucus') { h.by += bakx * .55; h.bx -= baky * .55; } bakx *= .5; baky *= .5; }
      else if (h.bakF) { bakx = -h.don * .30; h.by += -h.don * .45; }
      gozT -= dt; if (gozT <= 0) { gozA = ara(-.09, .09); gozB = ara(-.06, .06); gozT = ara(.7, 2.2); } // küçük göz sıçramaları: bakış boş kalmasın
      /* yaylar */
      for (let i = 0; i < AD.length; i++) { const k = AD[i], c = KANAL[k]; yay(S[k], h[k], c[0], c[1], dt); }
      const s = S, x = k => s[k].x;
      /* gövde yönü: Z (hareket açısı) · Y (yüz) · X (öne eğim); yuvarlanma fizik açısından */
      if (P.hal === 'yuvar') { if (D.y0 === undefined) D.y0 = D.yaci; takla = D.yaci - D.y0; } else takla += (0 - takla) * (1 - exp(-11 * dt)); if (P.hal !== 'ucus') roll = sar(roll) * exp(-9 * dt); // havadaki takladan kalan dönüş yerde sıfırlanır: yüzü hep çocuğa bakar
      s.rol = s.rol || { x: 0, v: 0 }; if (P.hal === 'ucus' && hT < .02) s.rol.x = h.rol; yay(s.rol, h.rol, 5, .8, dt);
      const ti = h.tit ? sin(t * 71) * .012 * h.tit : 0; q0.setFromAxisAngle(Z, s.rol.x + takla + ti); e0.set(0, s.don.x + (D.turA ? 2 * PI * yum(0, 1, D.turA) : 0), 0); q1.setFromAxisAngle(Y, e0.y); q0.multiply(q1); q1.setFromAxisAngle(X, s.pit.x); q0.multiply(q1); q1.setFromAxisAngle(Y, roll + s.yat.x); q0.multiply(q1); don.quaternion.copy(q0);
      /* dönme ortası: yerdeyken ayak, havada gövde ortası */
      const hv = P.hal === 'ucus' || P.hal === 'yuvar' || P.hal === 'gerildi' || P.hal === 'sapanda' || abs(takla) > .02 ? 1 : 0; pivot += (hv - pivot) * (1 - exp(-14 * dt)); const pv = MERKEZ * pivot, ez = kis(s.ez.x, -.32, .30), sy = 1 + ez, sxz = 1 / Math.sqrt(sy);
      don.position.set(0, pv + zipY + s.zip.x + (ti ? ti * .6 : 0), 0); sk.scale.set(sxz, sy, sxz); sk.position.y = -pv * sy + (h.otur ? 0 : 0); s.ot = s.ot || { x: 0, v: 0 }; yay(s.ot, h.otur, 5, .75, dt);
      /* kemikler (dinlenme dönüşleri birim; eksenler model eksenleri) */
      const K = (b, a, c, d) => { e0.set(a, c, d); B[b].quaternion.setFromEuler(e0); };
      K('govde', x('gx') - .10 * s.ot.x, x('gy'), x('goz') * .5 + x('gz')); const gd = x('gdy') - .115 * s.ot.x; B.govde.position.set(P0.govde.x, P0.govde.y + gd, P0.govde.z);
      K('gogus', x('gox') * .6, x('gy') * .3, x('goz') * .5); K('boyun', x('gox') * .4 + x('bx') * .42, x('by') * .35, x('bz') * .35); K('kafa', x('bx') * .58, x('by') * .65, x('bz') * .65); K('cene', kis(x('cene'), -.02, .48) - ACIK, 0, 0); B.cene.position.copy(P0.cene);
      K('dil', -.25 * kis(x('dil'), 0, 1.2) * .4, 0, 0); { const da = yum(.0, .16, x('cene')); B.dil.position.z = P0.dil.z + .028 * kis(x('dil'), 0, 1.2) - .05 * (1 - da); B.dil.scale.setScalar(.35 + .65 * da); }
      K('kol_L', x('kLx'), x('kLy'), x('kLz')); K('kol_R', x('kRx'), -x('kRy'), -x('kRz')); K('kol_alt_L', x('dL'), 0, 0); K('kol_alt_R', x('dR'), 0, 0); K('el_L', x('dL') * .35, 0, 0); K('el_R', x('dR') * .35, 0, 0);
      /* bacaklar: basarken ayak yerinde kalır (gövdenin hareketi geri alınır) */
      const bs = kis(x('bas'), 0, 1); qi.copy(B.govde.quaternion).invert();
      for (let i = 0; i < 2; i++) { const n = i ? '_R' : '_L', b = B['bacak' + n], p = P0['bacak' + n]; v0.copy(p).add(P0.govde).sub(B.govde.position).applyQuaternion(qi); b.position.copy(p).lerp(v0, bs); e0.set(i ? x('lRx') : x('lLx'), 0, (i ? -1 : 1) * x('lz')); q0.setFromEuler(e0); q1.identity().slerp(qi, bs); b.quaternion.copy(q1).multiply(q0); const l = i ? x('lRx') : x('lLx'); K('bacak_alt' + n, kis(-l * .35, -.1, .5) * (1 - s.ot.x), 0, 0); K('ayak' + n, x('ay') * .6 - (1 - bs) * .0, 0, 0); }
      /* kuyruk: dalga gövdeden uca gecikir */
      const ky = s.kyy.x, kv = s.kyy.v * .030, kx = s.kyx.x, kxv = s.kyx.v * .02; for (let i = 1; i <= 5; i++) K('kuyruk' + i, (kx - kxv * i) * .27, (ky - kv * i) * (.7 + .12 * i) * .8, 0);
      /* kanatlar: kat 0 açık .. 1 toplu · cir çırpma (geri +) · sup arkaya süpürme */
      const kt = kis(x('kat'), -.12, 1.08), su = x('sup'); for (let i = 0; i < 2; i++) { const n = i ? '_R' : '_L', m = i ? -1 : 1, c = i ? x('cirR') : x('cirL'), cv = (i ? s.cirR.v : s.cirL.v) * .010;
        eks(B['kanat1' + n], Y, m * (c + .55 * kt + .55 * su), KN, m * (.30 * kt - .25 * su), X, .0); eks(B['kanat2' + n], KN, m * (-.62 * kt - .25 * su), KV, m * kis(-cv * 1.6 + .18 * c, -.6, .6)); const b = kis(-cv, -.35, .35);
        eks(B['parmak1' + n], KN, m * (-1.18 * kt), KV, m * (b + .05 * kt)); eks(B['parmak2' + n], KN, m * (-.50 * kt), KV, m * (b * 1.1 - .10 * kt)); eks(B['parmak3' + n], KN, m * .08 * kt, KV, m * b); }
      const kl = x('kul'), kz = x('kulz'); K('kulak_L', 0, .9 * kl, -.30 * kl + kz); K('kulak_R', 0, -.9 * kl, .30 * kl + kz);
      K('kas_L', 0, 0, x('kasz') * .8); K('kas_R', 0, 0, -x('kasz') * .8); const ka = kis(x('kas'), -1, 1.2) * .018 - .012 * kis(x('ust'), 0, 1); B.kas_L.position.y = P0.kas_L.y + ka; B.kas_R.position.y = P0.kas_R.y + ka;
      /* gözler ve kapaklar */
      const gx = kis(bakx + gozA + h.gozx, -.42, .42), gy = kis(-baky + gozB + h.gozy, -.34, .34); e0.set(gy, gx, 0); P.gq = P.gq || new THREE.Quaternion(); q0.setFromEuler(e0); P.gq.slerp(q0, 1 - exp(-20 * dt)); B.goz_L.quaternion.copy(P.gq); B.goz_R.quaternion.copy(P.gq);
      const us = kis(x('ust'), -.14, 1), al = kis(x('alt'), 0, 1), kA = -58 + 86 * al, kU = Math.max(52 - 82 * us, kA - 5), kapU = (52 - (al > .8 ? kar(kU, kA - 4, yum(.8, .9, al)) : kU)) * PI / 180, kapA = (kA + 58) * PI / 180; /* kapak kenarı açıları: alt kapak kalkınca gülen göz (⌒) */ for (let i = 0; i < 2; i++) { const m = i ? -1 : 1; v0.set(GE.x, m * GE.y, m * GE.z); B[i ? 'kapak_R' : 'kapak_L'].quaternion.setFromAxisAngle(v0, kapU + gy * .25 * (1 - us)); B[i ? 'kapaka_R' : 'kapaka_L'].quaternion.setFromAxisAngle(v0, -kapA); }
      { const kp = yum(.62, .90, Math.max(us, al)), mut = al > us || (P.hal !== 'bekle' && h.gul > .8 && us > al && h.ust > .5 && kirp <= 0) ? 0 : 1; uKap.value = kp; for (let i = 0; i < 2; i++) { const m = YAY[i]; m.visible = kp > .35; if (m.visible) { m.geometry = yayG[mut][i]; m.scale.setScalar(kar(.985, 1.0, kp)); } } }
      MO[MI.kirp] = kis(us * .6 + al * .7, 0, 1); MO[MI.gulus] = kis(x('gul'), 0, 1.1); MO[MI.saskin] = kis(x('sas'), 0, 1); MO[MI.yanak] = kis(x('yan'), 0, 1.1);
      if (golge.parent) { const y = Math.max(0, g.y + zipY + s.zip.x), k = 1 / (1 + y * .22); golge.position.y = -g.y + .025; golge.scale.set(1.15 * k + .1, 1, .62 * k + .1); golge.material.uniforms.uA.value = k * k; golge.visible = k > .16; }
    };
    const ACIK = 14 * PI / 180, q2 = new THREE.Quaternion(), v3 = V();
    function eks(b, a1, w1, a2, w2) { const m = b.name.endsWith('_R') ? -1 : 1; v3.set(a1.x, a1.y * m, a1.z * m); b.quaternion.setFromAxisAngle(v3, a1 === Y || a1 === KN || a1 === KV ? w1 * m : w1); v3.set(a2.x, a2.y * m, a2.z * m); q2.setFromAxisAngle(v3, a2 === Y || a2 === KN || a2 === KV ? w2 * m : w2); b.quaternion.multiply(q2); }
    P.birak = function () { if (grup.parent) grup.parent.remove(grup); golge.material.dispose(); ag.forEach(n => { n.geometry.dispose(); n.material.dispose(); }); ek.forEach(g => g.dispose()); deri.material.map.dispose(); };
    P.kemik = B; P.guncelle(1 / 60, 0); return P;
  }
  MV.kar_piril = { yap, BOY, MERKEZ };
})();
