/* Uzaylı yavrusu: fıstık yeşili, meraklı, antenleri ışıldayan yıldız fularlı minik. Uzay dünyasının arkadaşı. Model: model/uzayli.js. Sahibi: uzaylı ajanı.
   const K = await MV.kar_uzayli.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, golge, birak() }
   grup başlangıcı AYAK hizası; gövde ortası y = merkez. Dönüş/ölçek verme, yalnız konum ver.
   Durumlar: bekle · mahsur · dus · in · kos {yon:-1|1} (yön verilmezse hareketten bulur) · sevin · selam. el(v): şemsiyeyi tutan elin dünya konumu ('in' durumunda). */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.44;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanal: [ad, sıklık, sönüm]. a: üst kol, b: ön kol, c: el; sağ kol aynı işaretle aynalanır. f: ayak (x yana, y yukarı, z öne, p burun aşağı +). an: antenler birbirine (+), isk: anten ışığı, ku: kulak */
  const KA = [['yy', 5, .5], ['ez', 5.2, .34], ['gx', 3.2, .6], ['gy', 3, .65], ['gz', 3.2, .5], ['ux', 3.4, .55], ['uy', 3, .6], ['uz', 3.2, .5], ['kx', 3.6, .6], ['ky', 3, .7], ['kz', 3, .55], ['dn', 2.2, .75], ['cene', 7, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9], ['ku', 3.6, .32], ['an', 3.4, .5], ['isk', 5, .7], ['Lkb', 4, .8], ['Rkb', 4, .8]];
  for (const y of 'LR') { for (const k of ['ax', 'ay', 'az']) KA.push([y + k, 3.6, .5]); for (const k of ['bx', 'by', 'bz']) KA.push([y + k, 3.2, .42]); for (const k of ['cx', 'cy', 'cz']) KA.push([y + k, 2.9, .34]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); }
  const GOZ = `
    vec2 q=vU; float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.13; float bl=length(b); b*=min(1.,.38/max(bl,1e-4));
    c=mix(R(255.,254.,250.),R(190.,214.,240.),smoothstep(.30,1.,q.y)*.8);
    vec2 d=(q-b)*vec2(1.,1.05); float r=length(d), ir=.735*uIri.x;
    vec3 iris=mix(R(74.,24.,140.),R(176.,84.,240.),smoothstep(.25,-.62,d.y)); iris=mix(iris,R(255.,158.,236.),smoothstep(.62,.05,length(d-vec2(0.,-.48)))*.85);
    c=mix(iris,c,ks(ir,r)); c=mix(c,R(43.,21.,64.),ks(ir-.055,r)*(1.-ks(ir+.025,r))); c=mix(R(34.,13.,54.),c,ks(.48*uIri.y,r));
    vec2 h=q-b*.75; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.22,.30))/vec2(.205,.23)))); c=mix(vec3(1.),c,ks(.105,length(h-vec2(.235,-.24)))); c=mix(vec3(1.),c,1.-(1.-ks(.05,length(h-vec2(.02,-.46))))*.8);
    duz=.87;
    /* kapaklar göz yüzeyine çizilir: uGz = (üstten kapanma, alttan gülen kapanma). Yarım hâl bıkkın değil, gülümser */
    { vec2 gz=uGz; float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), d=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cz=1.-ks(ku,d); c=mix(c,R(178.,232.,122.),kp); duz=mix(duz,mix(.5,.92,tam),kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz); }`;
  /* bütün desen model uzayında çizilir (her boyda keskin). vColor: r kuytu gölgesi, g parça sırası (0 ten, 1 anten ucu, 2 fular, 3 fular ucu, 4 düğüm). uAg = (açıklık, gülüş, büzülme 'o') */
  const BAS = `
    float yil(vec2 q,float r){ float a=atan(q.x,q.y), l=length(q), k=cos(mod(a+.6283,1.2566)-.6283); float s=cos(1.2566*.5)*1.; float m=abs(mod(a+.6283,1.2566)-.6283)/.6283; return l-r*mix(1.,.56,smoothstep(0.,1.,m)); }
    vec3 pic(vec3 c,vec3 p){ float n=gr(p.xy*vec2(26.,17.)+p.z*19.)*.6+gr(p.zy*vec2(47.,31.)+p.x*23.)*.4; return c*(.93+.14*n); }`;
  const DERI = `
    float ao=c.r, zo=floor(c.g*5.1+.5); vec3 S=vec3(abs(vP.x),vP.yz); float ink=0.;
    if(zo<.5){
      vec3 yes=mix(R(112.,206.,92.),R(178.,232.,112.),smoothstep(.12,.75,vP.y+.10*vNo.z)), tur=R(38.,190.,188.); float fir=(gr(vP.xy*21.+vP.z*13.)-.5);
      c=yes; float el=smoothstep(.215,.300,S.x+fir*.03)*step(S.y,.50)+smoothstep(.115,.055,S.y+fir*.03); el=max(el,smoothstep(.845,.93,S.y+fir*.02)); el=max(el,smoothstep(.255,.335,S.x+fir*.03)*step(.5,S.y)); el=max(el,smoothstep(-.12,-.20,vP.z)*step(S.y,.3)); c=mix(c,tur,clamp(el,0.,1.)*.92);
      { float t=smoothstep(.62,.98,vNo.y)*smoothstep(.76,.88,S.y); c=mix(c,tur,t*.35); }
      if(S.x>.25&&S.y>.60&&vP.z>-.060&&S.y<.80){ float ku=(1.-smoothstep(.72,1.02,length(vec2((S.x-.306)*.90+(S.y-.735)*.45,(S.y-.735)*.90-(S.x-.306)*.45)/vec2(.040,.026))))*smoothstep(.1,.4,vNo.z)*smoothstep(.258,.280,S.x); c=mix(c,R(255.,150.,178.),ku*.9); } // kulak içi
      { float k=length((vP-vec3(0.,.225,.10))/vec3(.138,.158,.16))+fir*.07; c=mix(c,R(238.,250.,190.),(1.-smoothstep(.90,1.0,k))*step(0.,vP.z)*step(S.y,.42)); } // göbek
      { float k=length((vP-vec3(0.,.578,.15))/vec3(.168,.098,.14))+fir*.05; c=mix(c,R(232.,250.,182.),(1.-smoothstep(.62,1.08,k))*.85); } // ağız çevresi
      { float b=9.; b=min(b,length(vP-vec3(.020,.868,.090))/.030); b=min(b,length(vP-vec3(-.052,.858,.105))/.020); b=min(b,length(vP-vec3(.082,.846,.092))/.017); b=min(b,length(S-vec3(.235,.770,.02))/.021); b=min(b,length(S-vec3(.225,.810,-.05))/.028); b=min(b,length(S-vec3(.10,.80,-.17))/.040); b=min(b,length(S-vec3(.03,.70,-.21))/.034); b=min(b,length(S-vec3(.17,.68,-.14))/.026); b=min(b,length(S-vec3(.09,.32,-.12))/.034); b=min(b,length(S-vec3(.03,.24,-.17))/.022); b=min(b,length(S-vec3(.210,.380,.03))/.018); b=min(b,length(S-vec3(.168,.300,.075))/.017); b=min(b,length(S-vec3(.180,.250,.035))/.021);
        float l=1.-smoothstep(.86,1.,b); c=mix(c,R(46.,176.,150.),l*.72); c=mix(c,R(26.,130.,128.),l*smoothstep(.62,.88,b)*.55); } // benekler
      c=pic(c,vP);
      { float y=length((S-vec3(.190,.598,.118))/vec3(.060,.042,.09))+fir*.1; c=mix(c,R(255.,132.,150.),(1.-smoothstep(.40,1.10,y))*.92); c=mix(c,R(255.,228.,226.),(1.-ks(.16,length((S.xy-vec2(.184,.612))/vec2(.050,.034))))*step(.05,vP.z)*.75); } // al yanak
      if(S.y<.075&&vP.z>.075){ float x=abs(abs(vP.x)-.105); float t=1.-ks(.0036,abs(x-.023)); ink=max(ink,t*smoothstep(.082,.092,vP.z)*smoothstep(.070,.052,S.y)); } // ayak parmakları
      { vec3 k=S-vec3(.113,.700,.157); float l=length(vec3(dot(k,vec3(.9062,0.,-.4229)),dot(k,vec3(-.0253,.9982,-.0543)),dot(k,vec3(.4221,.0599,.9045)))/vec3(.085,.103,.056)), e=fwidth(l)*.8+1e-5; if(vP.z>.09){ float m=(1.-smoothstep(1.095-e,1.095+e,l))*(1.-uKap); c=mix(c,R(43.,21.,64.),m); duz=max(duz,m); float ht=(1.-smoothstep(1.10,1.5,l))*uKap; c=mix(c,R(178.,232.,122.),ht); duz=max(duz,ht*.92); } } // göz çevresi
      { float n=length((S-vec3(.015,.622,.218))/vec3(.0052,.0072,.03)); c=mix(c,R(70.,130.,92.),(1.-ks(1.,n))*.8); } // minik burun
      vec3 Q=vP-vec3(0.,.666,0.); if(Q.y<-.045&&Q.y>-.23&&Q.z>.06&&abs(Q.x)<.19){
        float gen=mix(.040+.048*uAg.y,.030,uAg.z)+.012*uAg.x*(1.-uAg.z), t=clamp(Q.x/gen,-1.,1.), kv=(.028*uAg.y+.003)*(1.-uAg.z), ka=sqrt(max(0.,1.-t*t));
        float ort=-.090-.008*uAg.y-.004*uAg.z*uAg.x, ust=ort+kv*t*t+uAg.z*.024*ka*uAg.x, alt=ort+kv*t*t-uAg.x*mix(.058,.036,uAg.z)*pow(ka,mix(.85,1.,uAg.z));
        float s=max(Q.y-ust,alt-Q.y); s=max(s,(abs(Q.x)-gen)*.6); float e=length(vec2(length(dFdx(vP)),length(dFdy(vP))))*.7071+1e-7, w=.0056;
        float ds=abs(Q.x)>gen?length(vec2(abs(Q.x)-gen,Q.y-ort-kv)):uAg.x<.02?abs(Q.y-ust)*.9:s;
        float icte=(1.-smoothstep(-e,e,ds))*step(.02,uAg.x), dis=1.-smoothstep(w-e,w+e,ds);
        vec2 dk=vec2(Q.x/(gen*.66),(Q.y-(alt+.003))/max(.029*uAg.x+.003,.003)); float dil=1.-ks(1.,length(dk));
        vec3 ag=mix(R(160.,42.,86.),R(112.,26.,72.),smoothstep(.0,-.04,Q.y-ust)); ag=mix(ag,R(255.,134.,152.),dil);
        c=mix(c,R(43.,21.,64.),dis); c=mix(c,ag,icte*smoothstep(0.,e*2.,-ds-w*.35)); duz=max(duz,max(dis,icte)); }
      isl=.12;
    } else if(zo<1.5){ float l=length(vU); vec3 kn=normalize(vN); float o=max(dot(kn,normalize(-vG)),0.); c=mix(R(255.,140.,40.),R(255.,206.,40.),smoothstep(.10,.60,o)); c=mix(c,R(255.,246.,150.),smoothstep(.50,1.,o)*(.35+.65*uIs)); c=mix(c,R(255.,255.,225.),smoothstep(.55,1.,uIs)*smoothstep(.3,.9,o)*.7); duz=.55+.4*uIs; isl=.8; }
    else { vec3 mor=R(122.,74.,222.), koy=R(84.,44.,176.), sar=R(255.,214.,74.); float v,k=9.; vec3 a0;
      if(zo<2.5){ v=vU.y*2.048; float th=atan(vP.x,vP.z)/6.28318*11.+.35; float i=floor(th); vec2 q=vec2((fract(th)-.5)*.091,(v-.05+.22*sin(i*2.4))*.042); c=mix(mor,koy,smoothstep(.25,.95,abs(v+.1))); float bk=abs(fract(th*3.+v*.35)-.5); c*=.94+.10*smoothstep(.0,.25,bk); k=yil(q,.0215); }
      else if(zo<3.5){ vec2 q=vU*2.048*vec2(1.,1.); c=mix(mor,koy,smoothstep(.55,1.05,abs(q.x))); float bant=(1.-ks(.045,abs(q.y-.80)))+(1.-ks(.016,abs(q.y-.70))); vec2 w=vec2(q.x*.036,(q.y-.40)*.165); k=yil(w,.0235); c=mix(c,sar,clamp(bant,0.,1.)); float sc=abs(fract(q.x*2.5)-.5); ink=max(ink,(1.-ks(.07,sc))*ks(.875,q.y)); }
      else { vec2 q=vU*2.048*.042; c=mix(mor,koy,smoothstep(.6,1.1,length(vU)*2.048)); k=yil(q-vec2(0.,.001),.030); }
      float yl=1.-ks(0.,k); c=mix(c,koy*.8,(1.-ks(.0042,k))*(1.-yl)); c=mix(c,mix(sar,R(255.,240.,160.),smoothstep(0.,-.018,k)),yl); c=pic(c,vP); isl=.05; }
    if(zo<.5||zo>1.5){ c*=mix(vec3(.46,.42,.66),vec3(1.),smoothstep(.15,.92,ao)); }
    { vec3 kn=normalize(vN), kg=normalize(-vG); float kf=1.-max(dot(kn,kg),0.), ku=dot(kn,vec3(-.45,.80,.10)); c=mix(c,min(c*1.22+vec3(.10,.10,.04),1.),smoothstep(.42,.80,kf)*smoothstep(.05,.65,ku)*.8*(1.-duz)); c=mix(c,c*vec3(.80,.86,1.04)+vec3(.0,.0,.04),smoothstep(.35,.85,kf)*smoothstep(.1,.8,-ku)*.5*(1.-duz)); } // ışık kenarı
    c=mix(c,R(43.,21.,64.),ink); duz=max(duz,ink);`;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), m0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e0 = new THREE.Euler();
  /* göz: dışa bakan yayvan kubbe, iki göz tek ağda; uv = göz düzlemi (±2 kaydırılmış) */
  function gozGeo() {
    const P = [], N = [], U = [], I = [], n = 28, m = 9, gy = new THREE.Vector3(.4221, .0599, .9045), gx = new THREE.Vector3(.9062, 0, -.4229), gu = new THREE.Vector3(-.0253, .9982, -.0543);
    for (const s of [1, -1]) { const b0 = P.length / 3; for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const f = i / m * PI * .54, a = j / n * 2 * PI, X = sin(f) * cos(a), Y = sin(f) * sin(a), Z = cos(f); v0.set(.113, .700, .157).addScaledVector(gx, X * .085).addScaledVector(gu, Y * .103).addScaledVector(gy, Z * .056); v1.set(0, 0, 0).addScaledVector(gx, X / .085).addScaledVector(gu, Y / .103).addScaledVector(gy, Z / .056).normalize(); const k = f > PI / 2 ? 1 / sin(f) : 1; P.push(s * v0.x, v0.y - .5, v0.z); N.push(s * v1.x, v1.y, v1.z); U.push(s * (2 + X * k), Y * k); }
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = b0 + i * n + j, b = b0 + i * n + (j + 1) % n; s > 0 ? I.push(a, a + n, b + n, a, b + n, b) : I.push(a, b + n, a + n, a, b, b + n); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }
  let kalip = null;                                                  // model bir kez açılır; geometri ve malzemeler paylaşılır
  function kalipAl() { return kalip || (kalip = modelAc()); }
  async function modelAc() {
    await MV.modelGetir('uzayli'); const b = MV.model.uzayli; if (!b) { kalip = null; return null; } MV.model.uzayli = null; const u = await MV.b64(b), hn = new DataView(u.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hn))); await MV.nefes(0); let y = 4 + hn;
    const al = (T, n) => { const a = new T(u.buffer.slice(y, y + n * T.BYTES_PER_ELEMENT)); y += Math.ceil(n * T.BYTES_PER_ELEMENT / 4) * 4; return a; }, n = H.n, q = al(Uint16Array, n * 3), nr = al(Int16Array, n * 3), uv = al(Int16Array, n * 2), rk = al(Uint8Array, n * 3), si = al(Uint8Array, n * 4), sw = al(Uint8Array, n * 4), I = al(Uint16Array, H.f * 3);
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { P[i] = H.lo[i % 3] + q[i] / 65535 * (H.hi[i % 3] - H.lo[i % 3]); N[i] = nr[i] / 32767; }
    const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.BufferAttribute(a, k); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('color', new THREE.BufferAttribute(rk, 3, true)); g.setAttribute('skinIndex', F(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(F(I, 1)); await MV.nefes();
    /* yüz şekilleri: gülüş (yanaklar kalkar), şaşkın (çene iner), şişen yanak, açılan çene */
    const M = [0, 1, 2, 3].map(() => new Float32Array(n * 3)); for (let i = 0; i < n; i++) { if (rk[i * 3 + 1] > 20) continue; const x = P[i * 3], yy = P[i * 3 + 1], z = P[i * 3 + 2], s = x < 0 ? -1 : 1, ax = abs(x), d2 = (a, b, c, r) => Math.exp(-((ax - a) ** 2 + (yy - b) ** 2 + (z - c) ** 2) / (r * r)), kf = yum(.44, .50, yy);
      const ya = d2(.150, .600, .125, .062) * kf, ce = d2(0, .520, .13, .075) * yum(.44, .47, yy); M[0][i * 3] = s * .010 * ya; M[0][i * 3 + 1] = .013 * ya; M[0][i * 3 + 2] = .008 * ya; M[1][i * 3 + 1] = -.012 * ce; M[1][i * 3] = -s * .008 * ya; const sy = d2(.165, .580, .115, .060) * kf * .034; for (let j = 0; j < 3; j++) M[2][i * 3 + j] = N[i * 3 + j] * sy; M[3][i * 3 + 1] = -.016 * ce; M[3][i * 3 + 2] = .004 * ce; }
    g.morphAttributes.position = M.map(a => F(a, 3)); g.morphTargetsRelative = true; await MV.nefes(); MV.yumusakN(g);
    { const dn = g.attributes.dn, ck = new Float32Array(n); for (let i = 0; i < n; i++) { const z = Math.round(rk[i * 3 + 1] / 50), yy = P[i * 3 + 1], sap = z === 0 ? yum(.86, .90, yy) : 0, k = z === 0 ? 1 - .75 * sap : z === 1 ? .35 : z === 2 ? .5 : .3, l = .56 * k / (Math.hypot(dn.getX(i), dn.getY(i), dn.getZ(i)) || 1), l0 = Math.hypot(dn.getX(i), dn.getY(i), dn.getZ(i)); dn.setXYZ(i, dn.getX(i) * l * min(1, l0 / .4), dn.getY(i) * l * min(1, l0 / .4), dn.getZ(i) * l * min(1, l0 / .4)); ck[i] = z === 0 ? -.30 * sap : z === 1 ? -.15 : -.28; } g.setAttribute('ck', F(ck, 1)); }
    g.computeBoundingSphere(); return { g, kemik: H.kemik, goz: gozGeo() };
  }
  async function yap() {
    const gl = await kalipAl(); if (!gl) throw new Error('uzaylı modeli yok'); await MV.nefes();
    const B = {}, P0 = {}, grup = new THREE.Group(), ic = new THREE.Group(), KE = []; gl.kemik.forEach(([ad, u, p]) => { const b = new THREE.Bone(); b.name = ad; if (u >= 0) { const q = gl.kemik[u][2]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); KE[u].add(b); } KE.push(b); B[ad] = b; P0[ad] = b.position.clone(); });
    const u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() } }, uD = { uKap: { value: 0 }, uAg: { value: new THREE.Vector3(0, 1, 0) }, uIs: { value: .4 } };
    const dm = MV.boya({ isl: .12, yum: .11, desen: DERI, bas: BAS, u: uD }), gm = MV.boya({ isl: 0, yum: .3, desen: GOZ, u }); dm.vertexColors = true;
    const deri = new THREE.SkinnedMesh(gl.g, dm); deri.name = 'deri'; ic.add(B.kok, deri); ic.updateMatrixWorld(true); deri.bind(new THREE.Skeleton(KE)); deri.updateMorphTargets(); deri.frustumCulled = false;
    const cz = MV.konturEkle(deri, 2.6, { geri: .05 }), goz = new THREE.Mesh(gl.goz, gm); cz.frustumCulled = goz.frustumCulled = false; goz.name = 'goz'; B.kafa.add(goz);
    /* anten ışığı: iki yumuşak hale, tek çizim */
    const hm = gl.hale || (gl.hale = { g: new THREE.PlaneGeometry(1, 1), v: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', f: `uniform float uIs; varying vec2 vU; void main(){ float a=max(0.,1.-length(vU)); gl_FragColor=vec4(1.,.86,.42,a*a*uIs);
      #include <colorspace_fragment>
      }` }), hmat = new THREE.ShaderMaterial({ uniforms: { uIs: { value: .4 } }, vertexShader: hm.v, fragmentShader: hm.f, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), hale = new THREE.InstancedMesh(hm.g, hmat, 2); hale.frustumCulled = false; hale.name = 'hale'; grup.add(hale);
    ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'uzayli';
    const S = {}, h = {}, sy = () => ({ x: 0, v: 0 }); KA.forEach(([k]) => { S[k] = sy(); }); const mi = deri.morphTargetInfluences;
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), faz: MV.rnd() * 6, adim: 0, yon: -1, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, kolb: 0, sag: 0, pvx: 0, pvy: 0, ka: sy(), k2: sy(), t1: sy(), a1: [sy(), sy()], a2: [sy(), sy()], a3: [sy(), sy()], b1: [sy(), sy()], b2: [sy(), sy()], b3: [sy(), sy()], s1: sy(), s2: sy(), y1: sy(), y2: sy() };
    const kollar = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } };
    const hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.2; } }, boing = v => { for (let i = 0; i < 2; i++) { D.a1[i].v += (i ? -v : v); D.b1[i].v -= v * .7; } };
    /* hazır kol duruşları (ters kinematikle bulundu): ax ay az bx by bz cx cy cz */
    const DUZ = { alkis: [-1.22, 0.01, -1.22, 0.11, 0.08, 0.12, -0.2, -0.03, 0.0], salla: [0.08, -0.15, 1.05, 0.05, 0.1, 0.44, -0.02, -0.02, 0.09], sems: [0.02, -0.1, 1.12, 0.06, 0.1, 0.5, -0.03, -0.02, 0.09], cam: [-1.41, -0.11, -0.5, -0.3, -0.06, -0.01, -0.13, -0.02, -0.03], gobek: [-1.02, -0.05, -1.09, 0.33, 0.15, 0.12, -0.02, 0.0, -0.08], agiz: [-1.36, 0.03, -1.0, -0.33, -0.05, -0.17, -0.16, -0.03, -0.28] }, DA = ['ax', 'ay', 'az', 'bx', 'by', 'bz', 'cx', 'cy', 'cz'];
    const poz = (ad, a, y) => { const u = ad === 'alkis' || ad === 'gobek' || ad === 'agiz' ? .28 * a : 0; /* öne uzanan kısa kol azıcık uzar, el göbeğe batmaz */ if (y !== 'R') h.Lkb += u; if (y !== 'L') h.Rkb += u; for (let i = 0; i < 9; i++) { const v = DUZ[ad][i] * a; if (y !== 'R') h['L' + DA[i]] += v; if (y !== 'L') h['R' + DA[i]] += v; } };
    function elSalla(sag, s, z) { const y = sag ? 'R' : 'L', o = sag ? 'L' : 'R', w = s * 12; poz('salla', z, y); h[y + 'az'] += .12 * sin(w) * z; h[y + 'bz'] += .30 * sin(w - .5) * z; h[y + 'cz'] += .28 * sin(w - 1.2) * z; h[o + 'az'] += .12 * z; h.uz += (sag ? .07 : -.07) * z; h.ku += .10 * sin(w - .8) * z; }
    function adimla(s, hz, k, z = 1) { const w = s * hz * 2 * PI; h.Lfy += k * max(0, sin(w)) * z; h.Rfy += k * max(0, -sin(w)) * z; h.uz += .05 * sin(w) * z; h.gz -= .05 * sin(w) * z; }

    /* ---------- küçük işler (bekleme ve baloncuk şakaları): f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      isik: { L: 3.2, f(p, s) { // antenlerini birbirine değdirir… çınn, ışık saçılır!
        const a = zarf(min(1, p / .46), .5, .97); if (p < .44) { h.an = 1.0 * a; h.gzy = .9 * a; h.kx -= .10 * a; h.isk = .25 * a; kollar('az', .15 * a); h.saskin = .35 * a; h.kz += .03 * sin(s * 30) * a; h.gulus = .6; }
        else { bir(1, () => { boing(9); S.ez.v += 1.4; S.isk.v += 16; }); const q = zarf((p - .44) / .56, .08, .75); h.isk = q; h.gulus = 1; h.cene = .6 * q; h.saskin = p < .58 ? .6 : 0; h.ac = q; h.kamera = 1; kollar('az', .85 * q); h.ku += .5 * q; h.mutlu = p > .72 && p < .94 ? 1 : 0; } } },
      boing: { L: 3.0, f(p, s) { // başını sallar, antenleri yay gibi sallanır
        const a = zarf(p, .10, .58), w = s * 9; h.kz += .24 * sin(w) * a; h.uz -= .06 * sin(w) * a; h.gzy = .7 * a; h.gzx = .5 * sin(w - 1) * a; h.gulus = 1; h.ku += .25 * sin(w - 1) * a; kollar('az', .25 * a); if (p > .60) { const q = zarf((p - .60) / .40, .15, .75); h.kamera = 1; h.mutlu = q > .3 ? 1 : 0; poz('agiz', q, 'R'); h.ez += .02 * sin(s * 17) * q; h.kz += .10 * q; } } },
      suz: { L: 4.0, f(p, s) { // yer çekimini unutur: usulca yükselir, bir tur döner, iner
        const a = yum(.06, .30, p) * (1 - yum(.74, .92, p)); h.hava = a > .02 ? 1 : 0; h.yy += .20 * a; h.tur = 2 * PI * yum(.24, .72, p); h.gz += .10 * sin(s * 2.6) * a; kollar('az', (.70 + .16 * sin(s * 3.2)) * a); kollar('bz', .18 * sin(s * 3.2 - .8) * a); h.Lfp += .45 * a; h.Rfp += .35 * a; h.isk = .7 * a; h.gulus = 1; h.cene = .35 * a; h.kamera = 1; h.mutlu = p > .34 && p < .60 ? 1 : 0; h.saskin = p < .2 ? .7 * a : 0; if (p > .90) bir(1, () => { S.ez.v -= 1.8; }); } },
      dans: { L: 4.0, f(p, s, z) { const w = s * 2 * PI * 1.6; adimla(s, 1.6, .045, z); kollar('az', .60 * z); h.Laz += .40 * sin(w) * z; h.Raz -= .40 * sin(w) * z; kollar('cz', .25 * sin(w * 2) * z); h.kz += .12 * sin(w - .5) * z; h.ez += .025 * cos(w * 2) * z; h.gulus = 1; h.cene = .30 * z; h.mutlu = p > .55 && p < .85 ? 1 : 0; h.tur = 2 * PI * yum(.56, .82, p); h.kamera = 1; h.isk = (.35 + .35 * sin(w * 2)) * z; } },
      gobek: { L: 2.6, f(p, s, z) { // göbeğini pat pat eder
        poz('gobek', z); const w = s * 15; h.Lax -= .12 * max(0, sin(w)) * z; h.Rax -= .12 * max(0, -sin(w)) * z; h.ez += .022 * sin(w * 2) * z; h.gulus = 1; h.kx += .10 * z; h.gzy = -.5 * z; if (p > .5) { h.kamera = 1; h.mutlu = p < .85 ? 1 : 0; } } },
      hop: { L: 2.6, f(p, s) { const n = Math.floor(s / .66), f = (s % .66) / .66; h.gulus = 1; h.cene = .45; h.kamera = 1; if (n < 3) { if (f < .20) { h.ez -= .12; kollar('az', -.05); } else bir(n + 1, () => hopla(1.85)); if (D.y > .02) { h.gz += (n % 2 ? .10 : -.10); kollar('az', .9); h.mutlu = 1; } } } },
      esne: { L: 3.2, f(p, s) { const c = zarf(p, .42, .70); kollar('az', .95 * c); kollar('bz', .35 * c); h.kx -= .20 * c; h.ux -= .10 * c; h.ez += .06 * c; h.cene = 1.1 * c; h.goz = p > .20 && p < .74 ? 1 : 0; h.saskin = .8 * c; h.gulus = .5 * (1 - c); h.ku -= .4 * c; h.an = -.35 * c; if (p > .78) { const q = zarf((p - .78) / .22, .2, .7); h.kz += .20 * sin(s * 19) * q; h.gulus = 1; } } },
      selam: { L: 2.4, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = .5 * z; h.kz += (D.sag ? .08 : -.08) * z; h.isk = .4 * z; } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa yaslanıp dışarı bakar
        h.gx += .14 * z; h.kx -= .08 * z; poz('cam', z); h.yanak = .8 * z; h.kamera = 1; h.gzx = .5 * sin(s * 2.6) * z; h.gulus = .8; h.kz += .10 * sin(s * 2.6 - .5) * z; h.ac = .6 * z; h.ku += .3 * z; } },
      takla: { L: 3.0, f(p, s) { h.dongu = -2 * PI * yum(.12, .86, p); const c = zarf(p, .15, .85); kollar('az', .75 * c); h.cene = .6 * c; h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; h.Lfy += .02 * c; h.Rfy += .02 * c; h.kamera = 1; } }
    };
    const SIRA = { bekle: ['isik', 'dans', 'boing', 'suz', 'gobek', 'hop', 'selam', 'esne'], mahsur: ['selam', 'cam', 'isik', 'takla', 'selam', 'boing'] }; let sn = Math.floor(MV.rnd() * 8);

    /* ---------- durumlar ---------- */
    const DUR = {
      bekle(s, t) { const n = sin(t * 2.1 + D.faz), w = t * .9 + D.faz; h.ez += .013 * n; kollar('az', -.16 + .05 * n); kollar('bz', .05 * sin(t * 2.1 + D.faz - .6)); kollar('cz', .10 + .06 * sin(t * 2.1 + D.faz - 1.2)); h.gz += .03 * sin(w); h.uz += .028 * sin(w); h.kz -= .045 * sin(w - .6); h.gulus = .8; h.dn = -.28; isler(); },
      mahsur(s, t) { const w = t * 2.3 + D.faz; h.hava = 1; h.an += .22; h.yy += .028 * sin(t * 1.6 + D.faz); h.gz += .07 * sin(t * 1.1 + D.faz); h.ux += .03 * sin(w); for (const [y, f] of [['L', 0], ['R', .7]]) { h[y + 'az'] += .34 + .30 * sin(w + f); h[y + 'ax'] -= .20 + .14 * cos(w + f); h[y + 'bz'] += .20 * sin(w + f - .8); h[y + 'cz'] += .28 * sin(w + f - 1.5); }
        h.Lfz += .025 * sin(w * 1.2); h.Rfz -= .025 * sin(w * 1.2); h.Lfp += .25 + .2 * sin(w * 1.2 - .8); h.Rfp += .25 - .2 * sin(w * 1.2 - .8); h.gulus = .85; h.dn = -.20; isler(); },
      dus(s, t) { const w = s * 17; h.hava = 1; for (const [y, f] of [['L', 0], ['R', 1.1]]) { h[y + 'az'] += .85 + .35 * sin(w + f); h[y + 'bz'] += .25 + .25 * sin(w + f - .8); h[y + 'cz'] += .40 * sin(w + f - 1.6); } h.Lfz += .04 * sin(s * 14); h.Rfz -= .04 * sin(s * 14); h.Lfp += .4 * sin(s * 14 - .8); h.Rfp -= .4 * sin(s * 14 - .8); h.saskin = s < .5 ? 1 : .35; h.gulus = s < .5 ? .3 : 1; h.cene = .85; h.ac = 1; h.ez += .05; h.ku += .5; h.gzy = -.4; h.dn = -.1; },
      in(s, t) { const w = sin(t * 2.2 + D.faz); h.hava = 1; h.gz += .13 * w; poz('sems', 1, 'R'); h.Raz -= .04 * w; h.ku += .2; h.uz += -.08 - .03 * w; h.kz += .05 + .06 * sin(t * 2.2 + D.faz - .7); const k = sin(t * 5 + D.faz); h.Lfz += .035 * k; h.Rfz -= .035 * k; h.Lfp += .30 + .25 * k; h.Rfp += .30 - .25 * k; h.gulus = 1; h.cene = .3; h.dn = -.2; h.isk = .4;
        const p = (s % 3.2) / 1.9; if (p < 1 && s > .5) { const z = zarf(p, .2, .8), a = s * 11; poz('salla', z, 'L'); h.Laz += .12 * sin(a) * z; h.Lbz += .30 * sin(a - .5) * z; h.Lcz += .3 * sin(a - 1.2) * z; h.kamera = 1; h.cene = .5; } else { h.Laz += .40 + .2 * k; h.Lcz += .2 * sin(t * 5 - 1); h.kx += .12; h.gzy = -.6; } },
      kos(s, t, dt) { // zıp zıp minik adımlar: basan ayak yere yapışık kalır
        const hz = abs(D.vx) / BOY, f = kis(hz / .34, 1.9, 4.5); D.adim += dt * f; const yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.02; const duy = min(.5, .20 * f / max(hz, .2)), adL = duy * hz / f; // duy: ayağın yerde kaldığı pay, adL: o sürede geriye kayması
        for (const [y, o] of [['L', 0], ['R', .5]]) { const p = (D.adim + o) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const q = (p - duy) / (1 - duy); z = adL * (-.5 + q * q * (3 - 2 * q)); yk = .085 * sin(PI * q); bu = .7 * sin(PI * q) * (1 - 1.6 * q); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; h[y + 'fx'] -= .012; }
        const w = D.adim * 2 * PI; D.kosu = 1; h.yy += .040 * abs(sin(w)) - .010; h.ez += .05 * abs(sin(w)) - .03; h.ku += .15 + .25 * sin(w * 2 - 1.2); h.gz += .11 * sin(w - .5); h.uz -= .09 * sin(w - .5); h.uy += .15 * sin(w); h.kz -= .05 * sin(w - .9); h.gx += .12; h.kx -= .09; for (const [y, o] of [['L', 0], ['R', PI]]) { h[y + 'az'] += .42 + .18 * sin(w + o); h[y + 'ax'] += -.10 + .55 * sin(w + o); h[y + 'bz'] += .20 * sin(w + o - .7); h[y + 'cz'] += .32 * sin(w + o - 1.5); } h.gulus = 1; h.cene = .42 + .10 * sin(w * 2); h.isk = .5; h.kamera = (s % 2.4) < 1.2 ? 1 : 0; },
      sevin(s, t) { // hop hop, dön, alkış; antenler ışıl ışıl
        const T = 4.2, q = s % T; h.gulus = 1; h.cene = .62; h.dn = -.12; h.kamera = 1; h.isk = .65 + .35 * sin(s * 9); if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) { h.ez -= .11; kollar('az', -.05); } else bir(1000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(2.15)); kollar('az', D.y > .02 ? 1.05 : .5); kollar('bz', D.y > .02 ? .45 : .1); kollar('cz', .3 * sin(s * 20)); h.mutlu = D.y > .05 ? 1 : 0; h.ku += D.y > .02 ? .4 : 0; h.gz += .08 * (n % 2 ? 1 : -1); }
        else if (q < 2.9) { const p = (q - 2.0) / .9; h.tur = 2 * PI * yum(0, 1, p); kollar('az', .9); kollar('bz', .25); kollar('cz', .2 * sin(s * 22)); adimla(s, 4, .035); h.mutlu = 1; }
        else { const p = (q - 2.9) / 1.3, z = zarf(p, .15, .85), a = sin(s * 15); poz('alkis', z); kollar('az', (-.02 + .12 * a) * z); h.ez += .03 * a * z; h.uz += .10 * sin(s * 7.5) * z; h.kz -= .12 * sin(s * 7.5 - .4) * z; h.Lfp -= .25 * max(0, sin(s * 7.5)) * z; h.Rfp -= .25 * max(0, -sin(s * 7.5)) * z; } },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { // sıradaki şaka
      if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1.1 + MV.rnd() * 1.9; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82));
    }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === D.ad) return; const eski = D.ad; if ((eski === 'in' || eski === 'dus') && !(ad === 'in' || ad === 'dus')) { S.ez.v -= 2.4; S.yy.x = 0; } // yumuşacık konar
      if (ad === 'mahsur') D.kuc = .85; D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') D.ox = null;
    }
    function guncelle(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; h.goz = h.ac = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = 0; D.kosu = 0;
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); else D.vx = 0; const vy = D.ox !== null && dt > 0 ? (v0.y - D.oy) / dt : 0; D.ox = v0.x; D.oy = v0.y;
      DUR[D.ad](D.s, t, dt);
      if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3, abs(D.vy) * 1.25); D.y = 0; D.vy = 0; } } if (D.y > .015) { h.Lfp += .4; h.Rfp += .4; }
      /* bakış: hedef ya da kamera */
      let gx = h.gzx, gy = h.gzy, _w = 0; if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - .95, 2.6); const L = v1.length(); const yw = Math.atan2(v1.x, v1.z), ph = Math.asin(v1.y / L); const dn = S.dn.x; const a = kis(yw - dn, -1.25, 1.25); h.ky += a * .62; h.kx -= ph * .55; gx += a * .55; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1); h.ky += a * (h.kamera ? .72 : .35); gx += a * (h.kamera ? .22 : .5); if (!h.kamera && D.ad !== 'dus') gx += .28 * sin(Math.floor(t * .55 + D.faz) * 2.4); }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 13, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 13, dt); u.uBak.value.set(D.gx * .34, D.gy * .32);
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.24, .24);
      /* göz kapakları */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.6 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .2 ? -.22 : 0; } const kp = D.kirpS < .22 ? 1 - abs(D.kirpS * 2 / .19 - 1) : D.kirpS < 0 ? 1 - abs((D.kirpS + .22) * 2 / .19 - 1) : 0;
      D.kirp = MV.yak(D.kirp, h.goz, 20, dt); D.alt = MV.yak(D.alt, h.mutlu, 16, dt); const mk = yum(0, 1, D.alt), kk = kis(max(kp, D.kirp) * (1 - mk), 0, 1), al = kis(mk + .13 * X('gulus') * (1 - kk) * (1 - mk), 0, 1);
      u.uGz.value.set(kk, al); uD.uKap.value = yum(.64, .78, max(kk, mk)); u.uIri.value.set(1 - .10 * X('saskin'), 1 - .16 * X('saskin') + .06 * D.alt);
      const ac = kis(X('cene'), 0, 1.25); mi[0] = kis(X('gulus'), 0, 1.15); mi[1] = kis(X('saskin'), 0, 1.1); mi[2] = kis(X('yanak'), -.1, 1.1); mi[3] = ac; uD.uAg.value.set(ac < .04 ? 0 : ac, kis(X('gulus'), 0, 1.1), kis(X('saskin') * 1.1 - .1, 0, 1));
      /* kemikler */
      const hv = kis(X('hava'), 0, 1); ic.rotation.set(0, X('dn') + h.tur, 0); D.kuc = MV.yak(D.kuc === undefined ? 1 : D.kuc, D.ad === 'mahsur' ? .85 : 1, 8, dt); ic.scale.setScalar(BOY * D.kuc); ic.position.y = .44 * BOY * (1 - D.kuc); /* antenleriyle baloncuğa sığsın */ B.kok.position.set(0, D.y / BOY, 0); B.kok.rotation.z = 0;
      if (h.dongu) { const c = .50, a = h.dongu; B.kok.rotation.z = a; B.kok.position.x = sin(a) * c; B.kok.position.y = c - cos(a) * c; }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .17; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .55, 1 + ez, 1 - ez * .55); G.updateMatrix();
      B.gogus.rotation.set(X('ux'), X('uy'), X('uz')); B.boyun.rotation.set(X('kx') * .3, X('ky') * .35, X('kz') * .35); B.kafa.rotation.set(X('kx') * .7, X('ky') * .65, X('kz') * .65); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .6, 1 + (s - 1) * .6, 1 + (r - 1) * .6); }
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1; B['kol_' + y].rotation.set(X(y + 'ax'), a * X(y + 'ay'), a * X(y + 'az')); B['kol_' + y].scale.setScalar(1 + X(y + 'kb')); B['kol_alt_' + y].rotation.set(X(y + 'bx'), a * X(y + 'by'), a * X(y + 'bz')); B['el_' + y].rotation.set(X(y + 'cx'), a * X(y + 'cy'), a * X(y + 'cz'));
        /* ayak: yerdeyken kök uzayında sabit (burnu eğilince tabanı yere değecek kadar kalkar), havadayken gövdeyi izler */
        const p = P0['ayak_' + y], pb = P0['bacak_' + y], fp = X(y + 'fp'), cf = cos(fp), sf = sin(fp); v0.copy(pb).add(p); v1.copy(v0).add(P0.govde); v1.x += a * X(y + 'fx'); v1.y += max(0, X(y + 'fy')) + Math.sqrt((.047 * cf) ** 2 + (.100 * sf) ** 2) + .004 * cf + .037 * sf - .051; v1.z += X(y + 'fz'); if (D.kosu) { const dy = S.dn.x; v1.x += D.yon * cos(dy) * D['z' + y]; v1.z += D.yon * sin(dy) * D['z' + y]; v1.y += D['y' + y]; }
        m0.copy(G.matrix).invert(); v1.applyMatrix4(m0); if (hv > 0) { v1.x += (v0.x + a * X(y + 'fx') - v1.x) * hv; v1.y += (v0.y + X(y + 'fy') - .008 - v1.y) * hv; v1.z += (v0.z + X(y + 'fz') - v1.z) * hv; }
        const A = B['ayak_' + y]; A.position.copy(v1).sub(pb); q1.copy(G.quaternion).invert().slerp(BQ, hv); A.quaternion.copy(q1).multiply(q0.setFromEuler(e0.set(fp, 0, 0))); A.scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); }
      /* gecikmeli parçalar: antenler, kulaklar, fular uçları, kuyruk */
      const hx = D.vx / BOY, hy = (vy + D.vy) / BOY, ix = dt > 0 ? kis((hx - D.pvx) / dt, -30, 30) : 0, iy = dt > 0 ? kis((hy - D.pvy) / dt, -30, 30) : 0; D.pvx = hx; D.pvy = hy; const yaw = ic.rotation.y, wx = -hx * cos(yaw), wz = -hx * sin(yaw);
      const az = -S.kz.v * .055 - S.gz.v * .045 - S.uz.v * .03 - kis(wx * .05, -.25, .25), ax = -S.kx.v * .05 - S.gx.v * .05 + kis(iy * .012, -.3, .3) + kis(wz * .05, -.3, .3) - kis(hy * .05, -.2, .2), an = kis(X('an'), -.5, 1);
      for (let i = 0; i < 2; i++) { const y = i ? 'R' : 'L', a = i ? -1 : 1, sal = .035 * sin(t * 2.3 + D.faz + i * 1.3), aci = a * (an * .10 + kis(iy * .006, -.2, .2) - kis(hy * .06, -.25, .15)); // aci>0: ortaya
        yay(D.a1[i], az + aci + sal, 3.6, .16, dt); yay(D.a2[i], D.a1[i].x * 1.0 + a * an * .75 - D.a1[i].v * .012, 3.1, .15, dt); yay(D.a3[i], (D.a2[i].x - a * an * .75) * .7 + a * an * 1.0, 2.8, .15, dt); yay(D.b1[i], ax + .5 * sal, 3.5, .16, dt); yay(D.b2[i], D.b1[i].x * 1.1 - D.b1[i].v * .012, 3.0, .15, dt); yay(D.b3[i], D.b2[i].x * .7, 2.8, .15, dt);
        B['anten1_' + y].rotation.set(kis(D.b1[i].x, -.40, .40), 0, kis(D.a1[i].x, -.34, .34)); B['anten2_' + y].rotation.set(kis(D.b2[i].x, -.45, .45), 0, kis(D.a2[i].x, -.90, .90)); B['anten3_' + y].rotation.set(kis(D.b3[i].x, -.35, .35), 0, kis(D.a3[i].x, -1.05, 1.05)); }
      yay(D.ka, X('ku') - kis(hy * .16, -.5, .5) - X('kx') * .4, 3.6, .24, dt); for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1; B['kulak_' + y].rotation.set(0, -a * .12 * D.ka.x, a * kis(D.ka.x * .8 - .05 * sin(t * 1.9 + D.faz), -.5, .55)); }
      const eg = X('gx') + X('ux') + X('kx') * .2, donus = (h.tur ? 1 : 0) * .5 + abs(S.dn.v) * .05, dis = max(0, .04 + eg * .8 + kis(-hy * .34, 0, 1.6) + donus + kis(wz * .22, 0, 1.0) + .03 * sin(t * 2.6 + D.faz)), yan = kis(-(X('gz') + X('uz')) * .9 + .05 * sin(t * 2.1 + D.faz) + kis(wx * .14, -.6, .6) + (h.tur ? .4 : 0), -.8, .8), yer = q => { if (q.x < 0) { q.x = 0; q.v = abs(q.v) * .2; } };
      yay(D.s1, min(dis, 1.6), 2.5, .30, dt); yer(D.s1); yay(D.s2, D.s1.x * .30 + iy * .004, 2.3, .22, dt); D.s2.x = max(D.s2.x, -.04 - D.s1.x); yay(D.y1, yan, 2.4, .28, dt); yay(D.y2, D.y1.x * .30 - D.y1.v * .03, 2.2, .24, dt);
      B.atki1.rotation.set(-D.s1.x, 0, D.y1.x); B.atki2.rotation.set(-D.s2.x, 0, D.y2.x); B.atkb1.rotation.set(-D.s1.x * .85, 0, D.y1.x * .8 - .04); B.atkb2.rotation.set(-D.s2.x * .9, 0, D.y2.x * .8);
      yay(D.t1, sin(t * (D.ad === 'bekle' ? 9 : 15)) * .40 * (.3 + .7 * X('gulus')), 6, .5, dt); B.kuyruk.rotation.set(kis(hy * .08, -.3, .3), D.t1.x, 0);
      /* anten ışığı */
      const isk = kis(.34 + .10 * sin(t * 2.7 + D.faz) + X('isk') * .75, 0, 1.25); uD.uIs.value = min(1, isk); hmat.uniforms.uIs.value = min(.85, isk * .62); ic.updateWorldMatrix(true, true); for (let i = 0; i < 2; i++) { const b = B[i ? 'anten3_R' : 'anten3_L']; v0.set(i ? -.071 : .071, .008, .008); b.localToWorld(v0); grup.worldToLocal(v0); const r = BOY * (.30 + .10 * isk); m0.makeScale(r, r, r).setPosition(v0.x, v0.y, v0.z + .02); hale.setMatrixAt(i, m0); } hale.instanceMatrix.needsUpdate = true;
    }
    const BQ = new THREE.Quaternion(), elv = new THREE.Vector3(-.026, -.010, .018);
    const K = { grup, durum, guncelle, boy: 1.0 * BOY, merkez: .50 * BOY, golge: { x: 0, z: 0 }, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.localToWorld((v || new THREE.Vector3()).copy(elv)); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, get suAn() { return D.is || D.ad; }, D, S, B, birak() { grup.removeFromParent(); for (const m of [gm, dm, cz.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } hmat.dispose(); hale.dispose(); deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_uzayli = { yap, isler: ['isik', 'boing', 'suz', 'dans', 'gobek', 'hop', 'esne', 'selam', 'cam', 'takla'] };
})();
