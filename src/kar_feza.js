/* Feza: sapanı çeken çocuk. Sahibi: feza ajanı. Model: model/feza.js (üretimi uretim/feza/yap.py). Göz, kaş, ağız dokuda değil; aşağıdaki YUZ boyasıyla çizilir (her boyda keskin, her ifade).
   const F = await MV.kar_feza.yap(); F.grup (boy 3.2, dönüş verme; position = ayak bastığı ev) · F.durum(ad, veri) · F.bak(x,y) dünya noktası, bak() bırakır · F.guncelle(dt,t)
   durumlar: bekle · ger{x,y,guc,r} (her kare; x,y = kesenin merkezi) · birak(→izle) · izle · umut · sevin · goster{x,y} · alkis · selam · kos{yon:±1, hiz: birim/sn} (grup.position'ı motor yürütür, ayaklar hıza uyar). F.golge {x,z}: gölgenin dünya yeri. İp ve tahta tutamak Feza'nındır.
   Hareket: her şey hedef + yay; eller ve ayaklar iki kemikli ters çözüm; ayak yere basınca kaymaz, yer değişince adım atar. */
(function () {
  'use strict';
  const BOY = 3.2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, kis = MV.kis, kar = MV.kar, yum = MV.yum, V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  /* ---------- yüz boyası ---------- */
  const YUZ_BAS = `
  float kap(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 d=b-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*h)-mix(r0,r1,h); }
  float dol(float d){ float w=length(vec2(dFdx(d),dFdy(d)))*.75+1e-6; return 1.-smoothstep(-w,w,d); }
  float ustK(float x){ x=clamp(x-.10*(1.-x*x),-1.,1.); return .0350*pow(max(1.-x*x,0.),.60); }
  float altK(float x){ return -.0290*pow(max(1.-x*x,0.),.72); }`;
  const YUZ = `
  if(p.z>.05&&p.y>.585&&p.y<.83){
    vec3 ink=R(48.,22.,40.); float s=p.x<0.?-1.:1.;
    { // göz
      vec2 e=vec2(abs(p.x)-.0735,p.y-.7020); float ki=s>0.?uKirp.x:uKirp.y, mu=uKirp.z, W=.0350, x=e.x/W, xc=clamp(x,-1.,1.);
      float u0=ustK(xc), a0=altK(xc), al=mix(a0,u0*.80,mu)+uGoz.w*.010*(1.-xc*xc), us=mix(u0,mix(a0*.55,a0,.5),ki)-uGoz.z*.012*(1.-xc*xc); us=max(us,al);
      float ex=.06, xb=clamp(x+ex,-1.,1.), uf=ustK(xb), af=altK(xb), alb=mix(af,uf*.80,mu), usb=max(mix(uf,mix(af*.55,af,.5),ki),alb), eg=clamp((usb-us)/(ex*W),-2.2,2.2);
      float ic=max(max(e.y-us,al-e.y),abs(e.x)-W); float acik=clamp((us-al)/.012,0.,1.);
      vec3 ak=mix(R(255.,252.,246.),R(206.,190.,214.),smoothstep(.013,.004,us-e.y)); 
      vec2 g=e-vec2(s*uBak.x*.0095-.0020,uBak.y*.0075-.0015); g.y*=.92; float ir=.0236*uGoz.y, rr=length(g)/ir;
      vec3 iris=mix(R(46.,22.,20.),R(126.,66.,36.),smoothstep(.25,-.95,g.y/ir)*smoothstep(1.,.45,abs(rr-.62)+.2)); iris=mix(iris,R(24.,10.,18.),dol(length(g)-ir*.54)); iris=mix(iris,ink,1.-dol(length(g)-ir*.90));
      ak=mix(ak,iris,dol(length(g)-ir));
      vec2 gw=vec2(g.x*s,g.y); ak=mix(ak,vec3(1.),dol(length(gw-ir*vec2(-.34,.42))-ir*.27)); ak=mix(ak,vec3(1.),dol(length(gw-ir*vec2(.36,-.40))-ir*.13)*.9);
      float kap1=dol(ic); if(abs(e.x)<.05&&abs(e.y)<.05){ c=mix(c,ak,kap1); duz=max(duz,kap1*.92); isl=0.; }
      float du=abs(e.y-us)/sqrt(1.+eg*eg)-(.0030+.0016*smoothstep(-1.,.8,x)); du=max(du,abs(e.x)-W); float yk=ustK(.93), yy=mix(yk,altK(.93),ki); yy=mix(yy,yk*.9,mu);
      du=min(du,kap(e,vec2(W*.90,yy),vec2(W*1.13,yy+.0030*(1.-ki*1.5)),.0040,.0010)); c=mix(c,ink,dol(du)*step(abs(e.y),.05));
      float da=abs(e.y-al)-.0011; da=max(da,abs(e.x-.004)-W*.72); c=mix(c,mix(c,ink,.62),dol(da)*(1.-mu)*step(.2,acik));
      float yk2=u0+.0085; c=mix(c,R(206.,122.,98.),dol(max(abs(e.y-yk2*(1.-ki*.25))-.0008,abs(e.x+.002)-W*.70))*.6*(1.-mu));    // kapak kıvrımı
      // kaş
      vec2 k=vec2(abs(p.x)-.0740,p.y-.7600-(s>0.?uKas.x:uKas.y)*.016); k.y-=-k.x*uKas.z*.5+.0040*(1.-k.x*k.x/.0011); float kx=k.x/.0310; float kd=abs(k.y)-.0052*(1.-.62*smoothstep(-.2,1.,kx))*smoothstep(-1.02,-.80,kx); kd=max(kd,abs(k.x)-.0310); c=mix(c,R(78.,40.,34.),dol(kd));
    }
    { // ağız: uAgiz = yarı genişlik, gülüş, açıklık, yuvarlaklık
      vec2 m=vec2(p.x-uAgx.x,p.y-.6170); float w=uAgiz.x, x=m.x/w, xc=clamp(x,-1.,1.), q=1.-xc*xc, kok=sqrt(max(q,0.));
      float us=uAgiz.y*(1.-.40*smoothstep(0.,.018,uAgiz.z))*(.0110*xc*xc-.0045)+uAgx.y*xc*.004+uAgiz.w*.0100*kok, al=us-uAgiz.z*mix(pow(max(q,0.),.62),kok,uAgiz.w)-uAgiz.w*.0100*kok;
      float ic=max(max(m.y-us,al-m.y),abs(m.x)-w), k1=dol(ic)*step(.0015,uAgiz.z);
      vec3 a=mix(R(126.,30.,48.),R(84.,18.,42.),smoothstep(-.004,-.02,m.y-us)); float dl=length((m-vec2(0.,us-uAgiz.z*1.12))/vec2(w*.78,uAgiz.z*.62+.0001))-1.; a=mix(a,R(240.,112.,112.),1.-smoothstep(-.06,.06,dl));
      float dy=us-m.y; a=mix(a,R(255.,252.,244.),dol(max(dy-min(.0085,uAgiz.z*.30),abs(m.x)-w*.80))*step(.012,uAgiz.z)*(1.-uAgiz.w)); c=mix(c,a,k1); duz=max(duz,k1); isl*=1.-k1;
      float eg=uAgiz.y*(1.-.40*smoothstep(0.,.018,uAgiz.z))*.022*xc/w, d=min(abs(m.y-us),mix(1.,abs(m.y-al)*.8,step(.0015,uAgiz.z)))/sqrt(1.+eg*eg)-.0021*(.55+.45*kok); d=max(d,abs(m.x)-w);
      float ac=(.0110-.0045)*(1.-.40*smoothstep(0.,.018,uAgiz.z)); d=min(d,kap(vec2(abs(m.x),m.y),vec2(w*.97,uAgiz.y*ac),vec2(w*1.10,uAgiz.y*ac+.0032*uAgiz.y),.0016,.0006)); c=mix(c,ink,dol(d));
      if(uAgx.z>.01){ vec2 t=m-vec2(w*.55,us*0.-.0052*uAgx.z); float dt=length(t/vec2(.0100,.0104*uAgx.z+.0005)); float o=dol((dt-1.)*.008), o2=dol((dt-.76)*.008); o*=step(m.y,us+.001); c=mix(c,ink,o); c=mix(c,R(244.,120.,122.),o2*step(m.y,us-.0014)); duz=max(duz,o); } // dikkat kesilince dil ucu
      c=mix(c,R(222.,140.,112.),dol(max(abs(p.y-.5975+x*x*.002)-.0009,abs(p.x)-.010))*.7);    // alt dudak gölgesi
      vec2 n=vec2(abs(p.x),p.y-.6500); c=mix(c,R(206.,112.,92.),dol(max(abs(n.y+.0022*(1.-n.x*n.x/.00022))-.0010,n.x-.0125))*.75); // burun altı
    }
  }`;
  function yuzU() { return { uKirp: { value: V(0, 0, 0) }, uGoz: { value: new THREE.Vector4(0, 1, 0, 0) }, uBak: { value: new THREE.Vector2() }, uKas: { value: V(0, 0, 0) }, uAgiz: { value: new THREE.Vector4(.027, 1, 0, 0) }, uAgx: { value: V(0, 0, 0) } }; }

  /* ---------- hesap araçları (çöp üretmez) ---------- */
  const v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), v6 = V(), q0 = Q(), q1 = Q(), q2 = Q(), e0 = new THREE.Euler(0, 0, 0, 'YXZ'), M = new THREE.Matrix4();
  const euler = (q, yaw, pitch, roll) => q.setFromEuler(e0.set(pitch, yaw, roll, 'YXZ'));
  function cerceve(q, d, f) { v4.copy(f).addScaledVector(d, -f.dot(d)).normalize(); v5.crossVectors(d, v4); return q.setFromRotationMatrix(M.makeBasis(d, v4, v5)); } // d ekseni, f yanı
  function yay(s, h, f, z, dt) { const w = 2 * PI * f; if (z >= 1) { const e = Math.exp(-w * dt), x = s.x - h, b = s.v + w * x; s.x = h + (x + b * dt) * e; s.v = (b - w * (x + b * dt)) * e; return s.x; } const k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  const cikis = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  /* kanallar: ad → [dinlenme, sıklık Hz, sönüm] */
  const KAN = {
    rx: [0, 2.2, 1], rz: [0, 2.2, 1], hop: [0, 30, 1], cok: [0, 4.2, .72], ony: [0, 3.4, .85], yan: [0, 3.2, .8], don: [.55, 2.6, .9], egil: [0, 3.2, .75], yat: [0, 3.0, .75], gdon: [0, 3.2, .8], gegil: [0, 3.2, .75], gyat: [0, 3.0, .7],
    byaw: [.35, 2.6, .85], bpit: [0, 2.8, .8], brol: [0, 2.6, .65], ez: [0, 4.5, .42], omz: [0, 4, .8], acik: [0, 3, 1], one: [0, 3, 1],
    lx: [.182, 3.3, .78], ly: [.258, 3.3, .78], lz: [.035, 3.3, .78], rrx: [.182, 3.3, .78], rry: [.258, 3.3, .78], rrz: [.035, 3.3, .78], lp: [0, 3, 1], rp: [0, 3, 1],
    li: [.35, 5, .9], lk: [.42, 5, .9], lb: [.25, 5, .9], ri: [.35, 5, .9], rk: [.42, 5, .9], rb: [.25, 5, .9],
    kas: [0, 6, .8], kasL: [0, 6, .8], kasE: [0, 6, .9], iris: [1, 5, .7], ust: [0, 7, 1], alt: [0, 6, 1], mut: [0, 9, 1], aw: [.027, 7, .8], ag: [1, 7, .85], aa: [0, 8, .75], ay: [0, 7, .9], ax: [0, 5, 1], ae: [0, 5, 1], dil: [0, 6, .8], yanak: [0, 6, .8], odak: [0, 5, 1]
  }, KA = Object.keys(KAN);

  async function yap() {
    const g = await MV.modelYukle('feza'); if (!g) throw new Error('feza modeli yok');
    const grup = new THREE.Group(), ic = new THREE.Group(); grup.name = 'feza'; ic.scale.setScalar(BOY); grup.add(ic); ic.add(g.scene); g.scene.updateMatrixWorld(true);
    const U = yuzU(), agac = {}, sekil = []; const L = []; g.scene.traverse(o => { if (o.isBone) agac[o.name] = o; if (o.isMesh) L.push(o); });
    const doku = L[0].material.map; doku.anisotropy = 8;
    for (const o of L) {
      const yuz = /yuz/.test(o.name), sac = /sac/.test(o.name), eski = o.material; o.material = MV.boya(yuz ? { map: doku, isl: 0, yum: .10, u: U, bas: YUZ_BAS, desen: YUZ } : { map: doku, isl: 0, yum: sac ? .07 : .10 }); eski.dispose(); o.frustumCulled = false;
      if (o.morphTargetInfluences) sekil.push(o); if (sac) { const uv = o.geometry.attributes.uv, c = new Float32Array(uv.count); for (let i = 0; i < uv.count; i++) { const t = 1 - (uv.getY(i) - .807) / .188; c[i] = uv.getX(i) > 1.0015 ? -1 + .45 * yum(.60, .88, t) : -.55 * yum(.7, .95, t); } o.geometry.setAttribute('ck', new THREE.BufferAttribute(c, 1)); } // tutam ucunda ince çizgi; binen perçemin (u>1) dibinde hiç yok
      if (!yuz && !sac) { const w = o.geometry.attributes.skinWeight, n = o.geometry.attributes.skinIndex, gi = o.skeleton.bones.findIndex(b => b.name === 'gozluk'), c = new Float32Array(n.count); for (let i = 0; i < n.count; i++) if (n.getX(i) === gi && w.getX(i) > .5) c[i] = -.6; o.geometry.setAttribute('ck', new THREE.BufferAttribute(c, 1)); } // gözlükte ince çizgi
      const k = MV.konturEkle(o, sac ? 3.5 : 4.8, { geri: sac ? .085 : yuz ? .50 : .13 }); k.frustumCulled = false; o.renderOrder = 0;
    }
    /* iskelet: dinlenme konum ve dönüşleri (model uzayı) */
    const K = {}; const kok = g.scene; kok.updateWorldMatrix(true, true); const ters = new THREE.Matrix4().copy(kok.matrixWorld).invert();
    for (const ad in agac) { const b = agac[ad]; M.multiplyMatrices(ters, b.matrixWorld); const p = V(), q = Q(), s = V(); M.decompose(p, q, s); K[ad] = { ad, b, p0: p, q0: q, ust: null, D: Q(), P: p.clone(), ek: V() }; }
    for (const ad in K) { const u = K[ad].b.parent; if (u && u.isBone) K[ad].ust = K[u.name]; }
    /* kemiği model uzayında D dönüşüne getirir (dinlenmeden sapma); konumu üstünden gelir */
    const kemikP = k => { const u = k.ust; if (u) k.P.copy(k.p0).sub(u.p0).add(k.ek).applyQuaternion(u.D).add(u.P); else k.P.copy(k.p0).add(k.ek); return k.P; };
    const yazK = k => { const u = k.ust; q0.copy(k.D).multiply(k.q0); if (u) { q1.copy(u.D).multiply(u.q0).invert(); k.b.quaternion.multiplyQuaternions(q1, q0); v0.copy(k.P).sub(u.P).applyQuaternion(q1); k.b.position.copy(v0); } else { k.b.quaternion.copy(q0); k.b.position.copy(k.P); } };
    const YAN = ['L', 'R'], UZ = {}; // uzuv sabitleri
    for (const s of YAN) {
      const ka = K['kol_' + s], kb = K['kol_alt_' + s], ke = K['el_' + s], ba = K['bacak_' + s], bb = K['bacak_alt_' + s], ay = K['ayak_' + s], pr = K['parmak_' + s];
      const d1 = kb.p0.clone().sub(ka.p0).normalize(), n = V(-d1.y * (s === 'L' ? 1 : -1), d1.x * (s === 'L' ? 1 : -1), 0); n.normalize(); const z = V(0, 0, 1);
      const u = UZ[s] = { ka, kb, ke, ba, bb, ay, kd: d1, kn: n, kz: z, l1: kb.p0.distanceTo(ka.p0), l2: ke.p0.distanceTo(kb.p0), b1: bb.p0.distanceTo(ba.p0), b2: ay.p0.distanceTo(bb.p0), i1: K['isaret_' + s], i2: K['isaret2_' + s], p1: pr, p2: K['parmak2_' + s], bs: K['bas_' + s], kf: V().crossVectors(d1, V().copy(n).negate()), bf: V().crossVectors(z, V().copy(n).negate()),
        kc: cerceve(Q(), d1, z).invert(), bd1: bb.p0.clone().sub(ba.p0).normalize(), bd2: ay.p0.clone().sub(bb.p0).normalize(), elD: Q(), elH: Q(), w: V(), wH: V(), ayak: { x: ay.p0.x, z: ay.p0.z, y: 0, yaw: 0, ax: 0, az: 0, ayaw: 0, t: 1, bx: 0, bz: 0, byaw: 0, sure: .2, pit: 0, dx: 0, dz: 0, dyaw: 0 }, on: 0 };
      u.bc1 = cerceve(Q(), u.bd1, V(0, 0, -1)).invert(); u.bc2 = cerceve(Q(), u.bd2, V(0, 0, -1)).invert(); }
    /* iki kemikli çözüm. A: kök, T: hedef, kutup: dirseğin/dizin baktığı yön → out: orta nokta; v1,v2 = yönler */
    const orta = V(), y1 = V(), y2 = V(), hd = V();
    function coz(A, T, l1, l2, kutup) { hd.copy(T).sub(A); let d = hd.length(); const m = (l1 + l2) * .9985; if (d > m) { T.copy(A).addScaledVector(hd, m / d); d = m; } d = max(d, abs(l1 - l2) + .01); hd.normalize(); const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(max(0, l1 * l1 - a * a)); v0.copy(kutup).addScaledVector(hd, -kutup.dot(hd)).normalize(); orta.copy(A).addScaledVector(hd, a).addScaledVector(v0, h); y1.copy(orta).sub(A).normalize(); y2.copy(T).sub(orta).normalize(); v6.copy(v0).negate(); }

    /* ---------- ip ve tahta tutamak ---------- */
    const tut = new THREE.Group(); tut.visible = false; grup.add(tut);
    const cub = MV.parca(new THREE.CapsuleGeometry(.075, .62, 6, 14), MV.boya({ isl: .35, desen: `c=mix(R(214.,142.,78.),R(178.,104.,58.),smoothstep(.35,.7,gr(vec2(p.x*30.+p.z*30.,p.y*4.)))); c=mix(c,R(232.,84.,60.),step(.27,abs(p.y))); c=mix(c,R(48.,22.,40.),1.-ks(.008,abs(abs(p.y)-.27)));` }), 4); tut.add(cub);
    const ipG = new THREE.CylinderGeometry(1, 1, 1, 10, 1), ipM = MV.boya({ isl: 0, desen: `float t=fract(vU.x*2.+(p.y+.5)*uIp*5.); c=mix(R(246.,220.,166.),R(206.,158.,104.),ks(.5,t)); c=mix(c,R(150.,100.,74.),(1.-ks(.07,abs(t-.5))));`, u: { uIp: { value: 1 } } }), ip = [0, 1].map(() => { const a = MV.parca(ipG, ipM, 3.4); tut.add(a); return a; });
    const TT = { a: 0, x: 0, y: 0, dx: -1, dy: 0, px: 0, py: 0 };
    /* ---------- durum ---------- */
    const s = {}, H = {}; for (const k of KA) { s[k] = { x: KAN[k][0], v: 0 }; H[k] = KAN[k][0]; }
    const D = { ad: 'bekle', t: 0, veri: { x: -2, y: 3, guc: 0, r: .95 }, bak: null, is: null, isT: 0, isS: 0, bekle: 1.6, son: '', kirpT: 1.2, kirp: 0, goz: { x: 0, y: 0 }, gozH: { x: 0, y: 0 }, saccad: 0, sacX: 0, sacY: 0, tur: 0, elL: 0, elR: 0, w: 0, ilk: true, hava: false, gz: { x: 0, v: 0 }, sac: { x: 0, v: 0 }, sac2: { x: 0, v: 0 }, bas: V(), basV: V(), basO: V() };
    const F = [V(), V()], B = [V(), V()], elOzel = [0, 0]; // el yönleri: parmak ucu, el sırtı (grup uzayı); elOzel 0: önkola uy
    const el = (i, x, y, z) => { if (i) { H.rrx = x; H.rry = y; H.rrz = z; } else { H.lx = x; H.ly = y; H.lz = z; } };
    const elYon = (i, fx, fy, fz, bx, by, bz, uz) => { F[i].set(fx, fy, fz); B[i].set(bx, by, bz); elOzel[i] = uz || 1; }; // 1: gövde uzayı (sağ el için x aynalanır), 2: grup uzayı, 3: kafa uzayı
    const par = (i, a, b, c) => { if (i) { H.ri = a; H.rk = b; H.rb = c; } else { H.li = a; H.lk = b; H.lb = c; } };
    const gul = (a, g_) => { H.aa = a; H.ag = g_ ?? 1.2; H.aw = .030 + .25 * a; };

    /* ---------- huylar ve şakalar (bekle) ---------- */
    const SAKA = {
      /* uçak: kollarını kanat yapıp sağa sola yatar */
      ucak: { s: 3.6, f(p, t) { const z = cikis(p, .12, .88), y = sin(t * 2.6) * z; for (const i of [0, 1]) { const q = i ? -1 : 1; el(i, .255, .50 + .075 * y * q * -1, .02); elYon(i, 1, .05, 0, 0, 1, 0); par(i, 0, 0, 0); } H.yat = .20 * y; H.gyat = .14 * y; H.brol = .10 * y; H.cok = .02 * z + .015 * abs(y); H.egil = .10 * z; gul(.017 * z, 1.3); H.kas = .4 * z; H.mut = p > .5 && p < .8 ? 1 : 0; H.byaw += .10 * y; } },
      /* rüzgâr yoklar: avucunu havaya açar, gözünü kapayıp hisseder */
      ruzgar: { s: 3.4, f(p, t) { const z = cikis(p, .14, .86), a = yum(.22, .38, p); el(1, .215 - .01 * a, .60 + .20 * a, .09); elYon(1, .12 + .16 * sin(t * 2.4), 1, .1, 0, .05, -1); par(1, .02, .08, 0); H.bpit = -.10 * a; H.brol = -.10 * z; H.kas = .55 * z; H.kasL = .4 * a; H.mut = p > .42 && p < .74 ? 1 : 0; H.ag = 1.2; H.cok = -.008 * z; D.gozH.x = -.6 * a; D.gozH.y = .9 * a; H.ony = .004 * sin(t * 3); } },
      /* siper: parmak ucunda kuleye bakar */
      siper: { s: 3.0, f(p, t) { const z = cikis(p, .14, .86); siperle(z, t); H.one = .8 * z; H.cok = -.012 * z; H.egil = .14 * z; H.don = .95; H.byaw = 1.0; H.yat = .05 * sin(t * 1.7) * z; gul(.008 * z, 1.1); } },
      /* çocuğa bakıp el sallar */
      selam: { s: 2.4, f(p, t) { salla(cikis(p, .15, .85), t); } },
      /* sabırsız: topuklarında yaylanır, ellerini ovuşturur */
      yaylan: { s: 2.6, f(p, t) { const z = cikis(p, .12, .88), h = abs(sin(t * 4.2)); H.acik = 0; H.one = .75 * h * z; H.cok = (.016 - .024 * h) * z; const o = .008 * sin(t * 17); el(0, .030, .418 + o, .150); el(1, .030, .418 - o, .150); elYon(0, -.35, .55, .75, 1, .2, .2); elYon(1, -.35, .55, .75, 1, .2, .2); par(0, .3, .3, .1); par(1, .3, .3, .1); H.omz = .5 * z; gul(.012 * z, 1.35); H.kas = .5 * z; } },
      /* gözlüğünü düzeltir */
      gozluk: { s: 2.2, f(p, t) { const z = cikis(p, .2, .8), o = sin(t * 13) * yum(.3, .4, p) * (1 - yum(.62, .7, p)); for (const i of [0, 1]) { el(i, .102, .462 + .006 * o * (i ? -1 : 1), .135); elYon(i, -.75, .35, .35, .45, -.1, .9); par(i, .7, .8, .3); } D.gzEk = .5 * o; H.bpit = .16 * z; D.gozH.y = -1 * z; H.ag = 1.25; H.kas = .3 * z; } },
      /* kısa neşeli hoplama */
      hop: { s: 1.0, f(p) { zipla(p, .10, .28, .36); el(0, .215, .33, .03); el(1, .215, .33, .03); par(0, 0, 0, 0); par(1, 0, 0, 0); gul(.015, 1.4); H.kas = .5; } }
    }, SIRA = ['siper', 'ucak', 'selam', 'yaylan', 'ruzgar', 'hop', 'gozluk'];
    /* zıplayış: p 0..1; çök → havalan → kon → yaylan. h: yükseklik, a: kalkış anı, k: havada geçen pay */
    function zipla(p, h, a, k) { const b = a + k; if (p < a) { const q = p / a; H.cok = .062 * yum(0, .8, q); H.ez = -.03 * q; H.egil = .16 * q; } else if (p < b) { const q = (p - a) / k; H.hop = 4 * h * q * (1 - q); H.cok = -.012; H.ez = .045 * (1 - 2 * abs(q - .5)); D.hava = true; } else { const q = (p - b) / (1 - b); H.cok = .055 * (1 - yum(0, .75, q)); H.ez = -.05 * (1 - yum(0, .4, q)); H.egil = .10 * (1 - q); } }
    function salla(z, t) { el(1, .328, .668, .075); elYon(1, .24 + .36 * sin(t * 9.5), 1, .12, 0, .05, -1); par(1, .05, .05, .05); H.brol = .09 * z + .03 * sin(t * 4.7) * z; H.byaw = .12; D.gozH.x = 0; D.gozH.y = 0; gul(.018 * z, 1.35); H.kas = .45 * z; H.gyat = -.05 * z; H.don = .35; D.kamera = true; }
    function siperle(z, t) { el(0, .118, .790 + .003 * sin(t * 2.3), .172); elYon(0, -.92, .06, .16, -.05, .97, .22, 3); par(0, .10, .12, .15); H.omz = .3 * z; } // uzak el siper olur: yüzü örtmez
    function bekle(dt, t) {
      const n = sin(t * 1.9); H.cok = .004 + .003 * n; H.gegil = .012 * n; H.omz = .10 + .08 * n; const ag = sin(t * .62); H.yan = .012 * ag; H.yat = .022 * ag; H.gyat = -.03 * ag; H.brol = .035 * sin(t * .8 + 1); H.lx = .184 + .003 * n; H.rrx = .184 - .003 * n; H.ag = 1.05; H.byaw = .42 + .10 * sin(t * .37); H.rx = -.075; // sapan direği yüzünü örtmesin
      if (!D.is) { D.bekle -= dt; if (D.bekle < 0) { D.is = SIRA[D.sira = ((D.sira ?? -1) + 1 + (MV.rnd() < .3 ? 1 : 0)) % SIRA.length]; if (D.is === D.son) D.is = 'siper'; D.son = D.is; D.isT = 0; } }
      else { const S = SAKA[D.is]; D.isT += dt; const p = D.isT / S.s; if (p >= 1) { D.is = null; D.bekle = 1.4 + 2.2 * MV.rnd(); } else S.f(p, D.isT); }
    }
    const R0 = V(), ev = V();
    function ger(dt, t) {
      const v = D.veri, gx = grup.position.x, gy = grup.position.y, r = v.r || .95, gu = kis(v.guc || 0, 0, 1); let dx = v.x - (v.ax ?? 0), dy = v.y - (v.ay ?? 3); const u = Math.hypot(dx, dy); if (u > .05) { dx /= u; dy /= u; } else { dx = -.8; dy = -.6; } const w = yum(.1, .9, u); dx = kar(-.80, dx, w); dy = kar(-.60, dy, w); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; if (dx > -.35) { dx = -.35; dy = (dy < 0 ? -1 : 1) * .937; }
      const ipU = r + .30; let hx = v.x + dx * ipU, hy = v.y + dy * ipU; hy = kis(hy, gy + .52, gy + 2.35); TT.px = v.x + dx * r * .92; TT.py = v.y + dy * r * .92;
      TT.x = (hx - gx) / BOY; TT.y = (hy - gy) / BOY; const m = Math.hypot(TT.px - hx, TT.py - hy) || 1; TT.dx = (TT.px - hx) / m; TT.dy = (TT.py - hy) / m;   // tutamaktan keseye doğru
      const alcak = yum(.46, .16, TT.y), yuk = yum(.50, .66, TT.y); D.yuk = yuk; H.don = 1.02; H.gdon = .06; H.egil = -.08 - .42 * gu + .40 * alcak; H.cok = .010 + .030 * gu + .098 * alcak; H.acik = .35 + .65 * gu; H.adim = 1;
      H.rx = TT.x - .205 - (.028 + .020 * gu) * yuk + .035 * alcak - .02 * gu; H.ony = -.018 * gu; const tit = gu > .8 ? sin(t * 41) * .0022 * (gu - .8) * 5 : 0; H.yan = tit; H.brol = .05 + .05 * gu + tit * 6; H.gyat = tit * 3 + .16 * yuk; H.brol += .06 * yuk; // kol yukarıdayken gövde arkaya yaslanır: yüz kolun arkasında kalmaz
      H.omz = .15 + .5 * gu; H.bpit = -.03 - .10 * gu; H.byaw = .62; H.kas = .15 - .45 * gu; H.kasE = .22 * gu; H.ust = .30 * gu; H.alt = .45 * gu; H.odak = gu; H.dil = gu > .25 ? yum(.25, .5, gu) : 0; H.aw = .023; H.ag = .75; H.ax = .004; H.yanak = .25 * gu; H.iris = 1.02;
      elYon(0, TT.dx, TT.dy, 0, -TT.dy, TT.dx, 0, 2); elYon(1, TT.dx, TT.dy, 0, -TT.dy, TT.dx, 0, 2); if (TT.dx < 0) { B[0].negate(); B[1].negate(); } par(0, 1.5, 1.5, 1.05); par(1, 1.5, 1.5, 1.05); D.elH = 1;
    }
    const DUR = {
      bekle, ger,
      birak(dt, t) { // geri tepme: kollar öne-yukarı savrulur, bir adım sendeler, gözler uçuşta
        const p = D.t; const a = 1 - yum(.12, .5, p); H.don = .85; H.rx = D.rx0 * .72; H.egil = .22 * a; H.cok = .02 * a; el(0, .15, .58 + .05 * a, .20); el(1, .17, .44 + .04 * a, .19); par(0, 0, 0, 0); par(1, 0, 0, 0); H.kas = .8; H.iris = 1.05; H.aa = .018; H.ay = .45; H.aw = .020; H.ag = .8; H.byaw = .75; H.one = .5 * a; if (p > .55) gec('izle');
      },
      izle(dt, t) { const z = yum(0, .3, D.t); H.don = .80; H.egil = .07; H.rx = D.t < .5 ? D.rx0 * .5 : -.06; H.byaw = .7; siperle(z, t); H.one = .45 * z; H.kas = .55; H.iris = 1.06; gul(.013, .9); H.ay = .25; H.yan = .008 * sin(t * 2.1); el(1, .165, .335, .075); par(1, 1.2, 1.3, .9); H.gegil = -.05; },
      umut(dt, t) { const h = abs(sin(t * 5.5)); H.don = .72; H.byaw = .62; el(0, .036, .455, .152); el(1, .036, .455, .152); elYon(0, -.45, .65, .55, 1, .25, .3); elYon(1, -.45, .65, .55, 1, .25, .3); par(0, 1.1, 1.1, .5); par(1, 1.1, 1.1, .5); H.omz = .8; H.one = .55 * h; H.cok = .012 - .014 * h; H.egil = .10; H.kas = .85; H.kasE = -.30; H.iris = 1.10; H.aw = .022; H.ag = 1.3; H.aa = .008; },
      sevin(dt, t) {
        const T = .74, n = Math.floor(D.t / T), p = D.t / T - n, k = n % 6; H.don = .50; H.byaw = .30; H.kas = .7; gul(.024, 1.45); H.mut = k % 2 ? 1 : 0; H.yanak = .2;
        if (k < 4) { zipla(p, k === 3 ? .17 : .12, .26, .44); const y = yum(.16, .42, p) * (1 - .35 * yum(.78, 1, p)); for (const i of [0, 1]) { el(i, .20 + .070 * y, kar(.34, .775, y), .05 + .04 * sin(p * PI)); elYon(i, .35, 1, .05, .1, 0, -1); if (y < .5) elOzel[i] = 0; par(i, 0, 0, 0); } if (k === 1 || k === 2) { par(1, 1.5, 1.5, 1.1); H.rry += .04; el(0, .20, .36 + .1 * y, .06); elOzel[0] = 0; H.gyat = .08 * y; } H.bpit = -.12 * y; if (k === 3) H.tekme = 1; }
        else { const y = sin(t * 8.5); H.acik = .3; H.yan = .022 * y; H.gyat = .13 * y; H.yat = -.06 * y; H.brol = .13 * y; H.cok = .020 + .014 * abs(y); el(0, .245, .745 + .045 * y, .05); el(1, .245, .745 - .045 * y, .05); elYon(0, .1, 1, .1, .2, 0, -1); elYon(1, .1, 1, .1, .2, 0, -1); par(0, 0, 0, 0); par(1, 0, 0, 0); }
      },
      goster(dt, t) { const v = D.veri, z = yum(0, .3, D.t), n = sin(t * 5) * .5 + .5; H.don = .80; const K0 = UZ.R.ka.P; let dx = (v.x - grup.position.x) / BOY - K0.x, dy = (v.y - grup.position.y) / BOY - K0.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; D.nokta = z; R0.set(K0.x + dx * (.235 + .02 * n), K0.y + dy * (.235 + .02 * n), K0.z + .075); elYon(1, dx, dy, .12, -.25 * dy, .25 * dx, 1, 2); B[1].set(-dy, dx, .55); par(1, 0, 1.55, 1.1); el(0, .165, .335, .02); elYon(0, -.6, -.5, .1, .5, .2, -.8); par(0, .8, .9, .3); H.egil = .06 + .03 * n; H.byaw = .30 + .35 * (sin(t * 1.7) > 0 ? 1 : 0); D.kamera = H.byaw < .5; H.kas = .6; gul(.014, 1.2); H.yan = .008; H.brol = .06; },
      alkis(dt, t) { const w = t * 15, a = .5 + .5 * sin(w); H.don = .50; H.byaw = .35; for (const i of [0, 1]) { el(i, .030 + .042 * a, .455, .162); elYon(i, .05, .72, .62, 1, .05, .05); par(i, .05, .05, .15); } H.cok = .008 + .010 * a; H.one = .3 * abs(sin(t * 5)); gul(.020, 1.4); H.mut = sin(t * 1.4) > .2 ? 1 : 0; H.kas = .6; H.brol = .07 * sin(t * 3.7); H.omz = .3; H.yanak = .15; },
      kos(dt, t) {
        const v = D.veri, h = max(.5, v.hiz || 4) / BOY, y = v.yon < 0 ? -1 : 1; D.kf = kis(h * .36 / .20, 1.4, 3.2); D.kv = h * .36 / D.kf; D.kp = ((D.kp || 0) + D.kf * dt) % 1; const a = D.kp * 2 * PI, sw = sin(a);
        H.don = 1.15 * y; H.byaw = .72 * y; H.egil = .24; H.hop = 0; H.cok = .016 - .020 * abs(cos(a)); H.gdon = -.16 * sw; H.gyat = .05 * sw; H.brol = .05 * sw; H.bpit = -.05; H.kas = .6; gul(.021, 1.4); s.don.v += 0;
        el(0, .165, .375 + .05 * sw, .05 + .10 * sw); el(1, .165, .375 - .05 * sw, .05 - .10 * sw); par(0, 1.2, 1.3, .8); par(1, 1.2, 1.3, .8);
      },
      selam(dt, t) { const n = sin(t * 1.9); H.cok = .004 + .003 * n; salla(1, t); el(0, .184, .262, .035); }
    };
    function gec(ad) { D.rx0 = s.rx.x; D.ad = ad; D.t = 0; D.is = null; D.bekle = 1.2 + MV.rnd(); }
    function durum(ad, veri) { if (veri) Object.assign(D.veri, veri); if (ad === D.ad || !DUR[ad]) return; if (ad === 'izle' && D.ad === 'birak') return; gec(ad); }
    function bak(x, y) { if (x === undefined || x === null) { D.bak = null; return; } D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; }

    /* ---------- ayaklar ---------- */
    function ayakla(dt, i, serbest) {
      const u = UZ[YAN[i]], a = u.ayak, q = i ? -1 : 1, yaw = s.don.x, c = cos(yaw), n = sin(yaw), ac = s.acik.x, lx = q * (.060 + .012 * ac), lz = -.010 + (i ? -1 : 1) * .088 * ac; // sol ayak önde
      const hx = s.rx.x + c * lx + n * lz, hz = s.rz.x - n * lx + c * lz, hy = yaw * .88 + q * (.16 + .12 * ac); a.dx = hx; a.dz = hz; a.dyaw = hy;
      if (serbest) { const k = 1 - Math.exp(-14 * dt); a.x += (hx - a.x) * k; a.z += (hz - a.z) * k; a.yaw += (hy - a.yaw) * k; a.t = 1; a.y = s.hop.x; a.pit += ((H.tekme && i ? 1.0 : .45) - a.pit) * k; a.kal = 0; return; }
      if (a.t < 1) { a.t = min(1, a.t + dt / a.sure); const p = a.t, e = p * p * (3 - 2 * p); a.bx = kar(a.bx, hx, min(1, dt * 10)); a.bz = kar(a.bz, hz, min(1, dt * 10)); a.x = kar(a.ax, a.bx, e); a.z = kar(a.az, a.bz, e); a.yaw = kar(a.ayaw, a.byaw, e); a.y = .030 * sin(PI * p); a.pit = .35 * sin(PI * p) * (1 - p); }
      else { a.y = 0; a.pit = 0; }
    }
    function kosAyak() { for (const i of [0, 1]) { const a = UZ[YAN[i]].ayak, q = i ? -1 : 1, p = (D.kp + (i ? .5 : 0)) % 1, y = D.veri.yon < 0 ? -1 : 1, T = D.kv, d = .36; let x, h = 0, pt = 0; if (p < d) { x = T / 2 - T * p / d; pt = .35 * yum(.6, 1, p / d); } else { const u = (p - d) / (1 - d); x = -T / 2 + T * yum(0, 1, u); h = .075 * sin(PI * u) ** .9; pt = .9 * (1 - yum(.1, .75, u)) - .15 * yum(.7, 1, u); } a.x = x * y + s.rx.x; a.z = s.rz.x - q * .040 * y; a.yaw = 1.45 * y; a.y = h; a.pit = max(0, pt); a.t = 1; a.dx = a.x; a.dz = a.z; a.dyaw = a.yaw; } }
    function adimla(dt, yerde) {
      if (D.ad === 'kos') { kosAyak(); return; }
      if (!yerde) { ayakla(dt, 0, true); ayakla(dt, 1, true); D.indi = true; return; }
      const a = UZ.L.ayak, b = UZ.R.ayak; ayakla(dt, 0); ayakla(dt, 1); if (D.indi) { D.indi = false; a.y = b.y = 0; a.pit = b.pit = 0; }
      if (a.t < 1 && a.t < .62 || b.t < 1 && b.t < .62) return; let en = null, m = .020; for (const f of [a, b]) { if (f.t < 1) continue; const h = Math.hypot(f.dx - f.x, f.dz - f.z) + abs(f.dyaw - f.yaw) * .07; if (h > m) { m = h; en = f; } }
      if (en) { en.t = 0; en.ax = en.x; en.az = en.z; en.ayaw = en.yaw; en.bx = en.dx + kis((en.dx - en.x) * .2, -.03, .03); en.bz = en.dz; en.byaw = en.dyaw; en.sure = kis(.24 - m * .7, .13, .24); }
    }
    /* ---------- her kare ---------- */
    const kaf = V(), hed = V(), kut = V(), DUZ = Q();
    function carpis(p, r) { // el bileği başın ve gövdenin içine girmesin (p grup/model uzayında)
      const k = K.kafa; v1.set(0, .165, .012).applyQuaternion(k.D).add(k.P); v2.copy(p).sub(v1); v3.copy(v2).applyQuaternion(q2.copy(k.D).invert()); const a = .150 + r, b = .155 + r, c = .145 + r, d = Math.sqrt(v3.x * v3.x / (a * a) + v3.y * v3.y / (b * b) + v3.z * v3.z / (c * c)); if (d < 1 && d > .05) p.copy(v1).addScaledVector(v2, 1 / d);
      const g_ = K.gogus; v1.copy(p).sub(g_.P).applyQuaternion(q2.copy(g_.D).invert()); if (v1.y > -.34 && v1.y < .16) { const ax = .098 + .034 * yum(-.06, -.13, v1.y) + r, az = .084 + r + (v1.y > .05 ? .024 : 0), e = Math.sqrt(v1.x * v1.x / (ax * ax) + v1.z * v1.z / (az * az)); if (e < 1 && e > .05) { v1.x /= e; v1.z /= e; p.copy(v1).applyQuaternion(g_.D).add(g_.P); } }
    }
    function guncelle(dt, t) {
      dt = min(dt, 1 / 20); if (dt <= 0) { if (!D.ilk) return; dt = 1e-4; } D.t += dt;
      for (const k of KA) H[k] = KAN[k][0]; H.hop = 0; H.tekme = 0; H.adim = 0; elOzel[0] = elOzel[1] = 0; D.elH = 0; D.nokta = 0; D.hava = false; D.kamera = false; D.gzEk = 0; D.gozH.x = D.gozH.y = 0;
      DUR[D.ad](dt, t);
      /* bakış */
      kaf.copy(K.kafa.P); let by = H.byaw, bp = H.bpit, nokta = D.ad === 'goster' && !D.kamera ? D.veri : D.ad === 'ger' ? null : D.bak; if (D.ad === 'bekle' && D.is) nokta = null; if (D.kamera) nokta = null;
      if (nokta) { const dx = nokta.x - grup.position.x - kaf.x * BOY, dy = nokta.y - grup.position.y - (kaf.y + .13) * BOY, u = Math.hypot(dx, dy) + .5, z = 1.6 + .62 * u, yw = Math.atan2(dx, z), pt = -Math.atan2(dy, Math.hypot(dx, z)); by = kis(yw, -.75, .98); bp = kis(pt, -.62, .22) + H.bpit; D.gozH.x = kis((yw - by) * 2 + (by - s.byaw.x) * 2.2 + .35 * Math.sign(dx), -1, 1); D.gozH.y = kis(-pt * 1.1 + (s.bpit.x - bp) * 1.5, -1, 1); }
      else if (D.ad === 'ger') { const gu = D.veri.guc || 0; D.gozH.x = .85; D.gozH.y = kis(.25 + (3 * 1 - D.veri.y) * .22, -.6, .9); bp -= .06 * gu; }
      H.byaw = by; H.bpit = bp;
      const hiz = D.ad === 'ger' ? 1.7 : D.ad === 'kos' ? 2.2 : D.ad === 'sevin' ? 1.5 : D.ad === 'birak' ? 1.8 : 1;
      if (D.ilk) for (const k of KA) { s[k].x = H[k]; s[k].v = 0; } else for (const k of KA) { const n = KAN[k]; yay(s[k], H[k], n[1] * (k[0] === 'b' ? 1 : k === 'rx' && D.ad === 'ger' ? 2.7 : hiz), n[2], dt); }
      if (D.ad === 'ger' && D.t > .12) { const en = min(TT.x - .165, (D.veri.x - grup.position.x - (D.veri.r || .95) - .42) / BOY); if (s.rx.x > en) { s.rx.x = en; s.rx.v = min(0, s.rx.v); } } // tutamak yüze girmesin: gövde önden çekilir
      s.hop.x = H.hop; if (D.ad === 'alkis') { for (const k of ['lx', 'rrx']) { s[k].x = H[k]; } }
      /* gövde */
      const yerde = s.hop.x <= 0; if (D.ilk) { for (const i of [0, 1]) { ayakla(dt, i, true); const a = UZ[YAN[i]].ayak; a.x = a.dx; a.z = a.dz; a.yaw = a.dyaw; a.y = a.pit = 0; } } adimla(dt, yerde);
      const k0 = K.kok, gv = K.govde, gg = K.gogus, bo = K.boyun, kf = K.kafa, yaw = s.don.x; k0.D.identity(); k0.P.set(0, 0, 0);
      const fL = UZ.L.ayak, fR = UZ.R.ayak, ortx = (fL.x + fR.x) / 2, ortz = (fL.z + fR.z) / 2, tasi = !yerde ? .15 : D.ad === 'ger' ? .22 : .55; // ağırlık ayakların ortasında kalır
      const lean = s.egil.x, c = cos(yaw), n = sin(yaw), ileri = s.ony.x - .10 * lean, yanal = s.yan.x;
      gv.P.set(kar(s.rx.x, ortx, tasi) + n * ileri + c * yanal, gv.p0.y + s.hop.x - s.cok.x + s.one.x * .022, kar(s.rz.x, ortz, tasi) + c * ileri - n * yanal); euler(gv.D, yaw, lean * .55, s.yat.x);
      if (yerde) for (const y of YAN) { const u = UZ[y], f = u.ayak, L_ = (u.b1 + u.b2) * .995; v1.copy(u.ba.p0).sub(gv.p0).applyQuaternion(gv.D).add(gv.P); const h = Math.hypot(v1.x - f.x, v1.z - f.z), iz = f.y + u.ay.p0.y + Math.sqrt(max(.01, L_ * L_ - h * h)); if (v1.y > iz) gv.P.y -= v1.y - iz; } // bacak yetmezse kalça iner, ayak kaymaz
      kemikP(gg); euler(q0, s.gdon.x, lean * .45 + s.gegil.x, s.gyat.x); gg.D.copy(gv.D).multiply(q0); kemikP(bo); euler(kf.D, s.byaw.x, s.bpit.x, s.brol.x); bo.D.copy(gg.D).slerp(kf.D, .5); kf.ek.set(0, .012 * max(0, s.bpit.x) * 2 + .004, .02 * max(0, s.bpit.x)); kemikP(kf);
      { const sa = K.sac1, gz = K.gozluk; kemikP(sa); kemikP(gz); v1.copy(sa.P); if (D.ilk) D.basO.copy(v1); v2.copy(v1).sub(D.basO).divideScalar(dt); D.basO.copy(v1); D.basV.lerp(v2, min(1, dt * 20));
        yay(D.sac, kis(-D.basV.y * .35, -.5, .5), 3.4, .28, dt); yay(D.sac2, kis(-(D.basV.x * cos(s.byaw.x)) * .4, -.5, .5), 3.0, .30, dt); euler(q0, 0, D.sac.x * .8, -D.sac2.x); sa.D.copy(kf.D).multiply(q0); yay(D.gz, kis(-D.basV.y * .5, -.35, .5), 5, .35, dt); euler(q0, 0, -max(0, D.gz.x) * .5, D.gzEk * .16); gz.D.copy(gg.D).multiply(q0); }
      /* kollar */
      D.w = kar(D.w, D.elH, 1 - Math.exp(-(D.elH ? 16 : 26) * dt)); if (D.elH && D.t > .25) D.w = min(1, D.w + dt * 5);
      D.nw = kar(D.nw || 0, D.nokta, 1 - Math.exp(-12 * dt));
      for (const i of [0, 1]) {
        const u = UZ[YAN[i]], q = i ? -1 : 1, x = i ? s.rrx.x : s.lx.x, y = i ? s.rry.x : s.ly.x, z = i ? s.rrz.x : s.lz.x;
        hed.set(x * q, y, z).sub(gg.p0).applyQuaternion(gg.D).add(gg.P); carpis(hed, .026);
        if (i && D.nw > .002) hed.lerp(R0, D.nw);
        if (D.elH) { u.wH.set(TT.x - TT.dx * .060, TT.y - TT.dy * .060, (i ? 1 : -1) * .046); v1.copy(B[i]).normalize(); u.wH.addScaledVector(v1, .0205); } if (D.w > .002) hed.lerp(u.wH, D.w);
        const yuk = yum(.46, .70, y) * (1 - D.w); u.ka.ek.set(-.006 * q * yuk, .010 * s.omz.x + .024 * yuk + .012 * D.w, .012 * D.w); kemikP(u.ka);
        kut.set(q * (.75 + .3 * yuk), -.55 + .35 * yuk, -.65 - .1 * yuk).applyQuaternion(gg.D); if (D.w > 0) { const yk = i ? D.yuk || 0 : 0; v1.set(-.35 + .85 * yk, -.75 - .25 * yk, i ? .75 - .35 * yk : -.75); kut.lerp(v1, D.w); }
        { const uz = 1 + min(.30, max(0, hed.distanceTo(u.ka.P) / (u.l1 + u.l2) - .97)); coz(u.ka.P, hed, u.l1 * uz, u.l2 * uz, kut); u.uz = uz; } cerceve(q0, y1, v6); u.ka.D.copy(q0).multiply(u.kc); cerceve(q0, y2, v6); u.kb.P.copy(orta); u.kb.D.copy(q0).multiply(u.kc); u.ke.P.copy(orta).addScaledVector(y2, u.l2 * u.uz);
        /* el yönü */
        if (elOzel[i]) { v1.copy(F[i]); v2.copy(B[i]); const z_ = elOzel[i]; if (z_ !== 2) { v1.x *= q; v2.x *= q; if (z_ === 3) { v1.applyQuaternion(kf.D); v2.applyQuaternion(kf.D); } else { v1.applyQuaternion(gg.D); v2.applyQuaternion(gg.D); } } v1.normalize(); cerceve(q0, v1, v2.clone()); cerceve(q1, u.kd, u.kn).invert(); u.elH.copy(q0).multiply(q1); } else u.elH.copy(u.kb.D);
        if (D.ilk) u.elD.copy(u.elH); u.elD.slerp(u.elH, 1 - Math.exp(-(D.elH ? 22 : 15) * dt)); u.ke.D.copy(u.elD);
        /* bileğin burulması önkola paylaşılır */
        q0.copy(u.kb.D).invert().multiply(u.ke.D); const tw = 2 * Math.atan2(q0.x * u.kd.x + q0.y * u.kd.y + q0.z * u.kd.z, q0.w); const tw2 = tw > PI ? tw - 2 * PI : tw < -PI ? tw + 2 * PI : tw; q1.setFromAxisAngle(u.kd, tw2 * .55); u.kb.D.multiply(q1);
        const a = i ? s.ri.x : s.li.x, b = i ? s.rk.x : s.lk.x, cc = i ? s.rb.x : s.lb.x; kemikP(u.i1); u.i1.D.copy(u.ke.D).multiply(q0.setFromAxisAngle(u.kf, a)); kemikP(u.i2); u.i2.D.copy(u.i1.D).multiply(q0.setFromAxisAngle(u.kf, a * 1.05)); kemikP(u.p1); u.p1.D.copy(u.ke.D).multiply(q0.setFromAxisAngle(u.kf, b)); kemikP(u.p2); u.p2.D.copy(u.p1.D).multiply(q0.setFromAxisAngle(u.kf, b * 1.05)); kemikP(u.bs); u.bs.D.copy(u.ke.D).multiply(q0.setFromAxisAngle(u.bf, cc));
        /* bacak */
        const f = u.ayak, tp = max(f.pit, s.one.x * (yerde ? .55 : 0)); euler(u.ay.D, f.yaw, tp, 0); kemikP(u.ba); v1.set(0, 0, .055).applyQuaternion(q0.setFromAxisAngle(Y, f.yaw)); v2.copy(u.ay.p0); v2.x = 0; v2.z -= .055 - .010; v2.applyQuaternion(u.ay.D); hed.set(f.x + v1.x + v2.x, f.y + v2.y, f.z + v1.z + v2.z);
        kut.set(sin(f.yaw), .0, cos(f.yaw)); v3.copy(hed); coz(u.ba.P, hed, u.b1, u.b2, kut); u.eksik = v3.distanceTo(hed); cerceve(q0, y1, v6); u.ba.D.copy(q0).multiply(u.bc1); u.bb.P.copy(orta); cerceve(q0, y2, v6); u.bb.D.copy(q0).multiply(u.bc2); u.ay.P.copy(hed);
      }
      for (const ad in K) yazK(K[ad]);
      const ez = s.ez.x; ic.scale.set(BOY * (1 - ez * .5), BOY * (1 + ez), BOY * (1 - ez * .5));
      /* yüz */
      D.kirpT -= dt; if (D.kirpT < 0) { D.kirp = .15; D.kirpT = MV.rnd() < .2 ? .28 : 2.0 + 2.6 * MV.rnd(); } D.kirp = max(0, D.kirp - dt); const kp = s.mut.x > .4 ? 0 : D.kirp > 0 ? 1 - abs(D.kirp / .15 * 2 - 1) ** 1.6 : 0;
      D.saccad -= dt; if (D.saccad < 0) { D.saccad = .7 + 1.5 * MV.rnd(); D.sacX = (MV.rnd() - .5) * .28; D.sacY = (MV.rnd() - .5) * .18; } const gk = 1 - Math.exp(-22 * dt), sk = D.ad === 'ger' ? .3 : 1; D.goz.x += (D.gozH.x + D.sacX * sk - D.goz.x) * gk; D.goz.y += (D.gozH.y + D.sacY * sk - D.goz.y) * gk;
      U.uKirp.value.set(kp, kp, kis(s.mut.x, 0, 1)); U.uGoz.value.set(0, s.iris.x, s.ust.x, s.alt.x); U.uBak.value.set(kis(D.goz.x, -1.1, 1.1), kis(D.goz.y, -1.1, 1.1)); U.uKas.value.set(s.kas.x + s.kasL.x, s.kas.x, s.kasE.x); const aa = max(0, s.aa.x); U.uAgiz.value.set(max(.008, s.aw.x), s.ag.x, aa < .0015 ? 0 : aa, kis(s.ay.x, 0, 1)); U.uAgx.value.set(s.ax.x, s.ae.x, kis(s.dil.x, 0, 1));
      for (const o of sekil) { const d = o.morphTargetDictionary, m = o.morphTargetInfluences; m[d.saskin] = kis(aa / .030, 0, 1.1); m[d.gulus] = kis((s.ag.x - .9) * .9 + aa * 12, 0, 1); m[d.yanak] = kis(s.yanak.x, 0, 1); m[d.odak] = kis(s.odak.x, 0, 1); m[d.kirp] = max(kp, kis(s.mut.x, 0, 1) * .6); }
      /* tutamak ve ip */
      TT.a = kar(TT.a, D.ad === 'ger' ? 1 : 0, 1 - Math.exp(-(D.ad === 'ger' ? 18 : 14) * dt)); tut.visible = TT.a > .03;
      if (D.ad !== 'ger') { const k = 1 - Math.exp(-22 * dt); TT.px += ((D.veri.ax ?? 0) - TT.px) * k; TT.py += ((D.veri.ay ?? 3) - TT.py) * k; } if (tut.visible) { const bx = TT.x * BOY, by_ = TT.y * BOY; const kc = D.ad === 'ger' ? 0 : min(1, (1 - TT.a) * 2.2), gx = TT.px - grup.position.x, gy = TT.py - grup.position.y, ko = 0, cx = kar(bx, gx, kc * .85), cy = kar(by_, gy, kc * .85), e = TT.a; cub.position.set(cx, cy, 0); cub.rotation.set(PI / 2, 0, 0); cub.scale.setScalar(e);
        for (const i of [0, 1]) { const zz = (i ? 1 : -1) * .30 * e; v1.set(cx, cy, zz); v2.set(gx, gy, zz * .55); v3.copy(v2).sub(v1); const l = v3.length() || 1e-3; ip[i].position.copy(v1).addScaledVector(v3, .5); ip[i].quaternion.setFromUnitVectors(Y, v3.divideScalar(l)); ip[i].scale.set(.036 * e, l, .036 * e); ipM.userData.u.uIp.value = l * 2.2; } }
      D.ilk = false;
    }
    guncelle(1 / 60, 0);
    const golge = { x: 0, z: 0 }; return { grup, boy: BOY, merkez: BOY / 2, el(v) { return v.copy(K.isaret2_R.P).multiplyScalar(BOY).add(grup.position); }, get golge() { golge.x = grup.position.x + K.govde.P.x * BOY; golge.z = grup.position.z + K.govde.P.z * BOY; return golge; }, durum, guncelle, bak, _: { K, s, H, D, U, UZ, TT }, saka: ad => { D.ad = 'bekle'; D.t = 0; D.is = ad; D.isT = 0; } };
  }
  MV.kar_feza = { yap };
})();
