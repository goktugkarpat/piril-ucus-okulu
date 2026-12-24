/* Dünya 5 "orman": ışıldayan gece ormanı. Dev mantarlar, kovuk evli ulu ağaçlar, fener çiçekleri, kocaman ay, sis, gölet; dolaşan kirpi ailesi ve süzülen ışık tohumları.
   MV.yer.orman = { kur(ctx) → grup, guncelle(dt, t), isik, birak() }. Bütün cisimler MV.boya + mürekkep çizgisi; derinlik sisi uzağı gök rengine karıştırır (sapan ve kule önünde sakin kalır). Sahibi: yer_orman. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), C = s => new THREE.Color(s), M4 = THREE.Matrix4, yer = MV.yer = MV.yer || {};
  const U = { oT: { value: 0 }, oKam: { value: V(14, 9, 53) }, oEgim: { value: 0 }, oEkran: { value: new THREE.Vector2(.36, .268) }, oIsil: { value: 0 } }; // oIsil: çarpma/kurtuluş ışıltısı
  let D = null, rnd = null;
  /* gökle sis aynı işlevden: e = bakışın yüksekliği (tanjant) */
  const GOK = `
  vec3 oGok(float e){ vec3 a=R(116.,206.,212.),b=R(82.,130.,204.),d=R(58.,64.,164.),k=R(34.,30.,108.); vec3 r=mix(a,b,smoothstep(-.10,-.005,e)); r=mix(r,d,smoothstep(-.02,.09,e)); return mix(r,k,smoothstep(.07,.22,e)); }`;
  const SIS = `uniform float oEgim; uniform vec3 oKam;
  vec3 oSis(vec3 r,vec3 g){ float z=oKam.z+g.z; float k=1.-exp(-max(0.,-z-6.)/40.); return mix(r,oGok(g.y/max(-g.z,.1)-oEgim),k*.93); }
  `;
  /* boya ya da kontur malzemesine derinlik sisi ekler */
  function sis(m) {
    const e = m.onBeforeCompile, a = m.customProgramCacheKey, cizgi = m.side === THREE.BackSide;
    m.onBeforeCompile = s => {
      e(s); s.uniforms.oKam = U.oKam; s.uniforms.oEgim = U.oEgim;
      if (cizgi) {
        s.vertexShader = s.vertexShader.replace('void main(){', 'varying vec3 oG; void main(){').replace('vec2 kd=', 'oG=mvPosition.xyz; vec2 kd=');
        s.fragmentShader = `varying vec3 oG; vec3 R(float r,float g,float b){ vec3 v=vec3(r,g,b)/255.; return pow((v+.055)/1.055,vec3(2.4)); }` + GOK + SIS + s.fragmentShader.replace('vec4(diffuse,opacity)', 'vec4(oSis(diffuse,oG),opacity)');
      } else s.fragmentShader = s.fragmentShader.replace('void main() {', GOK + SIS + 'void main() {').replace('outgoingLight=r', 'r=oSis(r,vG); outgoingLight=r');
    };
    m.customProgramCacheKey = () => a() + '|ormansis'; return m;
  }
  const boya = o => { const m = sis(MV.boya(o)); if (o.vc) m.vertexColors = true; D.push(m); return m; };
  const cizgiler = {}, cizgi = (k, geri) => { const a = k; k = k + '|' + geri; if (!cizgiler[k]) { cizgiler[k] = sis(MV.kontur(a, { geri })); D.push(cizgiler[k]); } return cizgiler[k]; };
  function parca(g, m, k, sayi, geri) { // tek ağ ya da çoğaltma + çizgisi
    D.push(g); if (k && !g.attributes.dn) MV.yumusakN(g); let o, c = null; const cg = k ? MV.sadeGeo(g, .30) : null; if (cg && cg !== g) D.push(cg); if (!MV.pc) { MV.hiz.cisim(g, { oran: .74, sinir: 3e-6 }); if (cg && cg !== g) MV.hiz.cisim(cg, { oran: .74, sinir: 3e-6, cizgi: true }); }
    if (sayi) { o = new THREE.InstancedMesh(g, m, sayi); if (k) { c = new THREE.InstancedMesh(cg, cizgi(k, geri), 1); c.instanceMatrix = o.instanceMatrix; c.count = sayi; } }
    else { o = new THREE.Mesh(g, m); if (k) c = new THREE.Mesh(cg, cizgi(k, geri)); }
    o.frustumCulled = false; if (c) { c.frustumCulled = false; c.name = 'kontur'; o.add(c); } return o;
  }
  /* çoğaltmalarda yalnız kadraja giren örnekler çizilir: koy() kaynağa yazar, ele() görünenleri öne toplar */
  let ELE = [], ulu, ince;
  function koy(o, i, m) { let k = o.userData.k; if (!k) { const g = o.geometry; g.computeBoundingSphere(); const s = g.boundingSphere; k = o.userData.k = { o, n: o.count, A: new Float32Array(o.count * 16), R: null, r: o === ulu || o === ince ? 15 : s.radius + s.center.length(), c: o.children[0] }; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); ELE.push(k); } k.A.set(m.elements, i * 16); }
  function ele(kam) {
    const kx = kam.position.x, kz = kam.position.z, tx = U.oEkran.value.x * 1.04, E = kam.matrixWorld.elements, KU = MV.dugmeKutu && MV.dugmeKutu.k > 0 ? MV.dugmeKutu : null, PR = kam.projectionMatrix.elements;
    for (const k of ELE) {
      const o = k.o, A = k.A, M = o.instanceMatrix.array; if (o.instanceColor && !k.R) { k.R = o.instanceColor.array.slice(); o.instanceColor.setUsage(THREE.DynamicDrawUsage); } let n = 0;
      for (let i = 0; i < k.n; i++) { const a = i * 16, b = n * 16, r = k.r * Math.hypot(A[a + 4], A[a + 5], A[a + 6]) * 1.08; const X = A[a + 12] - kx, Z = A[a + 14] - kz; if (Math.abs(X * E[0] + Z * E[2]) > -(X * E[8] + Z * E[10]) * tx + r || A[a + 14] > 15.5 && kz < 80) continue; for (let j = 0; j < 16; j++) M[b + j] = A[a + j]; if (KU && A[a + 14] > 0) { const c = -(X * E[8] + Z * E[10]), w = r * .6 * PR[0] / c, x = (X * E[0] + Z * E[2]) * PR[0] / c, y = (A[a + 13] - kam.position.y) * PR[5] / c - PR[9], q = 1 - KU.k * MV.yum(-.05, -.02, Math.min(x + w - KU.x0, KU.x1 - x + w)) * MV.yum(-.05, -.02, KU.y1 - y); if (q < .02) continue; if (q < 1) for (let j = 0; j < 12; j++) M[b + j] *= q; } // kutlama düğmelerinin altı boşalır
        if (k.R) for (let j = 0; j < 3; j++) o.instanceColor.array[n * 3 + j] = k.R[i * 3 + j]; n++; }
      o.count = n; if (k.c) k.c.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = true; if (k.R) o.instanceColor.needsUpdate = true;
    }
  }
  /* parçaları tek geometride birleştirir: {g, m, renk, b}: uv.x += b*2 (desen parçayı böyle tanır) */
  function birles(L) {
    const P = [], N = [], T = [], K = [], I = [], v = V(), n3 = new THREE.Matrix3();
    for (const o of L) {
      const p = o.g.attributes.position, n = o.g.attributes.normal, t = o.g.attributes.uv, b = P.length / 3, c = C(o.renk || '#fff'), x = o.g.index; if (o.m) n3.getNormalMatrix(o.m);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (o.m) v.applyMatrix4(o.m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (o.m) v.applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); T.push((t ? t.getX(i) : 0) + (o.b || 0) * 2, t ? t.getY(i) : 0); K.push(c.r, c.g, c.b); }
      const m = x ? x.count : p.count; for (let i = 0; i < m; i++) I.push(b + (x ? x.getX(i) : i)); o.g.dispose();
    }
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', F(T, 2)); g.setAttribute('color', F(K, 3)); g.setIndex(I); return g;
  }
  const mat = (x, y, z, rx, ry, rz, sx, sy, sz) => new M4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(sx || 1, sy || sx || 1, sz || sx || 1));
  function boru(N, r, n, kes) { // noktalar + yarıçap işlevi → kapalı boru
    const e = new THREE.CatmullRomCurve3(N.map(a => V(...a))), f = e.computeFrenetFrames(n, false); return MV.supur(n, kes, t => e.getPoint(t), r, r, t => { const i = Math.round(t * n); return { x: f.normals[i], y: f.binormals[i] }; });
  }
  /* yassı kapalı yaprak: +y yönünde, ortası kabarık (8 üçgen) */
  function yapGeo(w, kalin, bel) {
    const P = [[0, 0, 0], [-w, bel, 0], [w, bel, 0], [0, 1, 0], [0, bel, kalin], [0, bel, -kalin]], F = [[0, 4, 1], [0, 2, 4], [1, 4, 3], [4, 2, 3], [0, 1, 5], [0, 5, 2], [1, 3, 5], [5, 3, 2]], p = [], u = [];
    F.forEach(f => f.forEach(i => { p.push(...P[i]); u.push(P[i][0] / w * .5 + .5, P[i][1]); })); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g;
  }
  const yone = (yon, burgu) => { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), yon.clone().normalize()); return burgu ? q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), burgu)) : q; };

  /* ---------- gök: renk geçişi, yıldızlar, ince bulutlar, kocaman ay ---------- */
  function gokYap() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { oT: U.oT, oKam: U.oKam, oEgim: U.oEgim, oEkran: U.oEkran }, depthWrite: false, depthTest: false, toneMapped: false,
      vertexShader: 'uniform vec2 oEkran; varying vec2 vS; void main(){ vS=position.xy*oEkran; gl_Position=vec4(position.xy,.99999,1.); }',
      fragmentShader: MV.GLSL + GOK + `
      uniform float oT,oEgim; uniform vec3 oKam; varying vec2 vS;
      float fb(vec2 p){ return gr(p)*.55+gr(p*2.1+7.)*.3+gr(p*4.3+3.)*.15; }
      void main(){ float e=vS.y-oEgim; vec3 c=oGok(e); vec2 k=vec2(oKam.x*.0016,0.);
        vec2 m=vS-vec2(-.052,.127)+k; const float r=.074; float d=length(m)/r;
        { vec2 q=(vS+k*.5)*vec2(34.,34.); vec2 i=floor(q),f=fract(q)-.5; float h=hs(i); vec2 o=vec2(hs(i+3.1),hs(i+7.7))*.6-.3; f-=o; float w=.55+.45*sin(oT*(.6+h*1.4)+h*40.); // yıldızlar
          float iri=step(.93,h), a=pow(abs(f.x),.55)+pow(abs(f.y),.55), y=mix(smoothstep(.075,.03,length(f)),smoothstep(.62,.40,a),iri)*step(.60,h)*smoothstep(-.02,.06,e)*smoothstep(1.25,1.9,d); c=mix(c,vec3(1.,.97,.84),y*w*.95); }
        { vec2 q=vec2(vS.x*5.+oT*.004,vS.y*17.)+k*5.; float b=fb(q); float a=ks(.56,b)*.30+ks(.66,b)*.25; a*=smoothstep(-.03,.03,e)*smoothstep(.34,.20,e); c=mix(c,mix(R(96.,108.,200.),R(206.,206.,244.),smoothstep(3.6,.6,d)),a); } // fırça bulutlar
        c+=vec3(.62,.66,.86)*exp(-max(d-1.,0.)*1.7)*.42+vec3(.16,.24,.62)*exp(-max(d-1.,0.)*.50)*.40;
        float hal=smoothstep(.05,.0,abs(d-1.42))*.10; c+=vec3(.8,.85,1.)*hal;
        if(d<1.08){ vec2 u=m/r; float z=sqrt(max(0.,1.-dot(u,u))); vec3 n=vec3(u,z); float l=dot(n,normalize(vec3(-.45,.55,.62)))+.10*(gr(u*4.)-.5);
          vec3 a=R(255.,247.,212.); a=mix(R(214.,196.,226.),a,ks(.02,l)*.55+ks(.34,l)*.45); a=mix(a,R(255.,254.,240.),ks(.80,l));
          float t=0.; vec3 L[8]; L[0]=vec3(.34,.30,.20); L[1]=vec3(-.12,.02,.13); L[2]=vec3(.46,-.22,.12); L[3]=vec3(-.46,-.34,.21); L[4]=vec3(.06,-.56,.15); L[5]=vec3(-.52,.32,.10); L[6]=vec3(-.02,.62,.11); L[7]=vec3(.70,.10,.08);
          for(int i=0;i<8;i++){ vec2 q=u-L[i].xy; q+=.03*(vec2(gr(u*7.),gr(u*7.+5.))-.5); float s=length(q)/L[i].z; float ic=1.-ks(1.,s), hi=(1.-ks(1.,length(q-vec2(.18,-.20)*L[i].z)/L[i].z)); a=mix(a,R(236.,212.,186.),ic*.75); a=mix(a,R(200.,172.,196.),ic*(1.-hi)*.75); a=mix(a,R(255.,255.,244.),(1.-ks(1.13,s))*ks(1.,s)*step(0.,dot(q,vec2(.6,-.7)))*.8); }
          a=mix(a,R(232.,208.,206.),ks(.60,gr(u*3.3+9.))*.35);
          c=mix(c,R(112.,96.,176.),smoothstep(1.075,1.055,d)); c=mix(c,a,smoothstep(1.02,1.0,d)); }
        { float z=mod(oT,17.)-6., n=floor(oT/17.); vec2 q=vS-vec2(.10+.16*hs(vec2(n,2.)),.235)-vec2(-.42,-.13)*z; vec2 y=normalize(vec2(-.42,-.13)); float u=-dot(q,y), v=abs(dot(q,vec2(-y.y,y.x))); float a=max(step(0.,u)*smoothstep(.13,.0,u)*smoothstep(.0020*(1.-u*7.)+.0003,.0,v),smoothstep(.0034,.0012,length(vec2(u,v)))+exp(-length(vec2(u,v))*170.)*.6)*step(0.,z)*smoothstep(.75,.45,z); c=mix(c,vec3(1.,.98,.86),a); } // ara sıra kayan yıldız
        for(int j=0;j<3;j++){ float J=float(j), o=9.+J*-2.6, x=(vS.x+oKam.x*(.0024+.0011*J))*o*1.9+J*3.7, t=-9.; for(int i=-1;i<2;i++){ float h=floor(x)+float(i), q=x-h-.5-(hs(vec2(h,J))-.5)*.3, r=.52+.24*hs(vec2(h,J+4.)); t=max(t,.35*hs(vec2(h,J+8.))+sqrt(max(0.,r*r-q*q))-step(r,abs(q))*9.); } // uzak ağaç tepeleri: üç kat
          float yk=-.030-.019*J+(t-.6)*.062/(o*.17)*.55+.010*sin(vS.x*7.+oKam.x*.02+J*2.); float f=yk-e; vec3 w=mix(oGok(-.02-.02*J),R(60.,104.,176.),.55-.12*J); w=mix(w,oGok(-.09),smoothstep(.0,.07,f)*.75); w=mix(w,w*1.13,(1.-ks(.006,f))*.8); c=mix(c,w,ks(0.,f)); c=mix(c,w*.78,(1.-ks(.0011,abs(f)))*.6); }
        gl_FragColor=vec4(c+(hs(gl_FragCoord.xy)-.5)/255.,1.);
        #include <colorspace_fragment>
      }` });
    D.push(g, m); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -100; return o;
  }

  /* ---------- zemin: yosunlu açıklık, basma taşları, gölet ---------- */
  const HAVUZ = Array.from({ length: 14 }, () => new THREE.Vector4(0, 900, 1, 0)); // x, z, yarıçap, sıcak ışık mı
  const GOLET = [7.2, -15, 7.6, 4.2]; // x, z, yarıçaplar
  const gurul = (x, z) => Math.sin(x * .13 + z * .11) * .5 + Math.sin(x * .31 - z * .07 + 2) * .3 + Math.sin(x * .07 + 1 + z * .23) * .4;
  const yuk = (x, z) => { const a = MV.yum(-7, -46, z), g = Math.hypot((x - GOLET[0]) / 10, (z - GOLET[1]) / 6); return a * (2.6 + gurul(x, z) * 2.3) * MV.yum(.9, 1.7, g) + MV.yum(12, 40, z) * -1.5; };
  function zeminYap() {
    const nx = MV.pc ? 110 : 56, X = [], Z = [40, 26, 16, 9, 4, 0, -4, -7, -10, -13, -16, -19, -23, -28, -34, -41, -49, -58, -68, -84], T = [], I = [];
    Z.forEach(z => { for (let i = 0; i <= nx; i++) { const x = -70 + 175 * i / nx; X.push(x, yuk(x, z), z); T.push(x, z); } });
    for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals();
    return parca(g, boya({ isl: 0, yum: .12, u: { oT: U.oT, oIsil: U.oIsil, oP: { value: HAVUZ } }, desen: `
      vec2 q=p.xz; float b=gr(q*vec2(.16,.30))*.6+gr(q*vec2(.43,.8)+9.)*.4, uz=smoothstep(-6.,-30.,q.y);
      c=mix(R(46.,108.,122.),R(56.,130.,130.),smoothstep(.22,.55,b)); c=mix(c,R(74.,156.,140.),smoothstep(.50,.78,b)*.7);
      float ke=.9*sin(q.x*.31)+.55*sin(q.x*.83+1.)+.9*abs(sin(q.x*1.3+.5*sin(q.x*.4)))*sign(q.y-.4), yol=1.-smoothstep(.97,1.,abs(q.y-.4+ke*.6)/3.3); // oyun çizgisi: açık, sakin yosun halı
      c=mix(c,R(30.,76.,104.),(1.-smoothstep(1.0,1.12,abs(q.y-.55+ke*.6)/3.3))*.65);
      c=mix(c,mix(R(96.,178.,152.),R(116.,196.,162.),ks(.5,gr(q*vec2(.30,.9)+4.))),yol);
      { vec2 h=q*vec2(1.1,2.0); vec2 i=floor(h),f=fract(h)-.5; f+=vec2(hs(i)-.5,hs(i+5.)-.5)*.5; float t=f.y+.18-f.x*f.x*5.; float a=(1.-sb(.055,abs(t)))*step(abs(f.x),.22)*step(.66,hs(i+2.)); c=mix(c,c*(hs(i+9.)<.5?.74:1.30),a*.7*(1.-uz)); }
      { vec2 h=q*vec2(.85,1.25); vec2 i=floor(h),f=fract(h)-.5; f-=(vec2(hs(i+4.),hs(i+11.))-.5)*.6; float k=hs(i+21.); float r=length(f*vec2(1.,1.5))+.02*sin(atan(f.y,f.x)*5.); vec3 y=k>.93?R(150.,240.,226.):k>.86?R(244.,176.,214.):R(150.,206.,150.); c=mix(c,y,(1.-sb(.045+.03*hs(i+2.),r))*step(.72,k)*.75*(1.-uz)); } // dökülmüş yapraklar, ışıklı benekler // fırça ot izleri
      vec3 yi=vec3(0.); for(int i=0;i<14;i++){ vec2 k=(q-oP[i].xy)/vec2(oP[i].z*1.25,oP[i].z*1.5); float r=length(k)+.16*(gr(q*vec2(1.1,.5))-.5); vec3 is=oP[i].w>.5?R(255.,206.,130.):R(120.,236.,220.); yi=max(yi,is*((1.-smoothstep(.1,1.,r))*.95+(1.-ks(.62,r))*.25)); } c+=yi*c*(1.+.5*oIsil)*(1.-yol*.6); { } // ışıyan bitkilerin yerdeki aydınlığı
      { vec2 h=(q-vec2(${GOLET[0].toFixed(1)},${GOLET[1].toFixed(1)}))/vec2(${GOLET[2].toFixed(1)},${GOLET[3].toFixed(1)}); float a=atan(h.y,h.x), s=length(h)+.06*sin(a*3.+1.)+.04*sin(a*7.); float su=1.-ks(1.,s);
        c=mix(c,R(36.,66.,112.),1.-ks(1.05,s)); vec3 w=mix(R(66.,128.,196.),R(126.,204.,226.),smoothstep(-.7,.9,h.y+.25*h.x)); float dg=gr(vec2(q.x*.55+oT*.12,q.y*3.4-oT*.30))*.55+gr(vec2(q.x*1.1-oT*.1,q.y*7.5+oT*.2))*.45; w=mix(w,R(110.,186.,220.),ks(.55,dg)*.5); w=mix(w,R(206.,244.,244.),ks(.72,dg)*.7);
        float ay=1.-smoothstep(.10,.34,abs(h.x+.10)); w=mix(w,R(255.,244.,204.),ks(.80,ay*.50+dg*.72)*.9); w=mix(w,R(224.,250.,246.),ks(.92,s)*.7);
        for(int i=0;i<5;i++){ float k=float(i); vec2 l=(h-vec2(-.55+.32*k,.35-.42*fract(k*.62)))/vec2(.10,.13); float r=length(l), y=1.-ks(1.,r); y*=1.-(1.-ks(.35,abs(atan(l.y,l.x)-.7)))*step(.12,r); w=mix(w,R(34.,72.,104.),1.-ks(1.22,r)); w=mix(w,mix(R(84.,190.,150.),R(140.,224.,164.),ks(.1,l.x-l.y)),y); }
        c=mix(c,w,su); duz=max(duz,su); }
      c=min(c*(1.+.10*oIsil),1.);` }), 0);
  }

  /* ---------- mantarlar: 3 tür, tek geometride sap + şapka; renk çoğaltmadan gelir ---------- */
  const TUR = [];
  function mantarGeo(P, dal, r0, r1, tepe, kes, dalga, kiv) { // P: şapka kesiti (alttan üste), tepe: şapkanın oturduğu nokta
    const kr = Math.max(...P.map(a => a[0])), n = MV.pc ? kes : Math.round(kes * .40), sg = new THREE.LatheGeometry(P.map(a => new THREE.Vector2((a[0] < .002 ? 0 : a[0]), a[1])), n), p = sg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), k = MV.yum(.62, 1, r / kr), w = Math.sin(a * dalga + 1) * .6 + Math.sin(a * (dalga - 2) + 3) * .4; p.setXYZ(i, x * (1 + w * .035 * k), y + w * kiv * k, z * (1 + w * .035 * k)); }
    sg.computeVertexNormals(); { const N = sg.attributes.normal, s = P.length, v = V(); for (let i = 0; i < s; i++) { const j = n * s + i; v.set(N.getX(i) + N.getX(j), N.getY(i) + N.getY(j), N.getZ(i) + N.getZ(j)).normalize(); N.setXYZ(i, v.x, v.y, v.z); N.setXYZ(j, v.x, v.y, v.z); } }
    { const N = sg.attributes.normal; for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getZ(i)) < .004 && p.getY(i) > .1) N.setXYZ(i, 0, 1, 0); }
    const sap = boru(dal, t => MV.kar(r0, r1, MV.yum(0, .55, t)) * (1 + .55 * Math.exp(-t * 11)) + .02 * Math.sin(t * 9) * r1, MV.pc ? 16 : 6, MV.pc ? 16 : 8);
    const L = [{ g: sap, b: 0 }, { g: sg, b: 1, m: mat(tepe[0], tepe[1], tepe[2], .10, 0, tepe[3] || 0) }]; return birles(L);
  }
  const SAP = `vec3 K=c; bool sp=vU.x>1.5; if(!sp){ float a=vU.x*6.2832; c=mix(R(150.,140.,206.),R(240.,226.,238.),smoothstep(.0,.45,p.y)); c=mix(c,K*.5+R(255.,240.,214.)*.5,smoothstep(.35,.8,vU.y));
      float lf=abs(fract(vU.x*9.+.12*sin(vU.y*14.))-.5); c=mix(c,R(128.,112.,186.),(1.-ks(.055+.05*gr(vec2(vU.x*9.,vU.y*8.)),lf))*step(.35,gr(vec2(floor(vU.x*9.)*3.,vU.y*7.)))*.6); c=mix(c,R(86.,176.,150.),ks(.0,.13+.09*gr(vec2(vU.x*12.,1.))-vU.y)*.9); duz=max(duz,smoothstep(.62,.95,vU.y)*.75); isl=.12; }`;
  function mantarKur(G, YER) {
    const say = [0, 1, 2].map(t => YER.filter(b => b.tur === t).length), ic = `vec3 h=vNo; float al=step(h.y,-.12);`;
    const q = (n, f) => Array.from({ length: n }, (_, i) => f((i + 1) / n));
    // 0: benekli şemsiye · 1: sivri çan · 2: geniş tabaklı, halkalı
    const P0 = [[0, .0], [.14, -.01], [.30, -.045], [.43, -.10], [.50, -.13], [.545, -.10]].concat(q(10, k => [.545 * Math.pow(Math.cos(k * PI / 2), .85), -.10 + .43 * Math.pow(Math.sin(k * PI / 2), .95)]));
    const P1 = [[0, .06], [.12, .04], [.24, -.06], [.33, -.20], [.385, -.27], [.41, -.235]].concat(q(11, k => [.41 * Math.pow(1 - k, .72) * (1 + .22 * Math.sin(k * PI)), -.235 + .80 * k]));
    const P2 = [[0, -.02], [.18, .0], [.40, .03], [.58, .02], [.66, .0], [.69, .035]].concat(q(9, k => [.69 * Math.pow(Math.cos(k * PI / 2), .7), .035 + .17 * Math.sin(k * PI / 2) + .07 * Math.exp(-Math.pow((k - 1) / .25, 2))]));
    const GEO = [mantarGeo(P0, [[0, -.02, 0], [.03, .22, 0], [-.01, .45, 0], [.015, .70, 0]], .10, .082, [.015, .70, 0, -.05], 34, 5, .022), mantarGeo(P1, [[0, -.02, 0], [-.05, .20, 0], [.02, .42, 0], [.05, .62, 0]], .078, .055, [.05, .52, 0, -.09], 32, 7, .03), mantarGeo(P2, [[0, -.02, 0], [.05, .25, 0], [.02, .52, 0], [-.05, .82, 0]], .085, .055, [-.05, .81, 0, .07], 38, 6, .028)];
    const M = [`vec3 q=p-vec3(.015,.70,0.); float r=length(q.xz); float al=step(vNo.y,-.05)*step(q.y,-.0); c=mix(K*vec3(.72,.62,.92),K,smoothstep(-.12,.22,q.y)); vec3 k=normalize(vec3(q.x,(q.y+.10)*1.15,q.z)); float be=9.; vec4 B[11]; B[0]=vec4(-.10,.60,.79,.21); B[1]=vec4(-.72,.40,.57,.15); B[2]=vec4(.55,.46,.70,.17); B[3]=vec4(.22,.20,.95,.09); B[4]=vec4(-.36,.18,.91,.11); B[5]=vec4(.42,.87,.25,.15); B[6]=vec4(-.48,.84,.26,.12); B[7]=vec4(.92,.24,.30,.13); B[8]=vec4(-.93,.12,.34,.08); B[9]=vec4(.70,.13,.70,.07); B[10]=vec4(0.,.6,-.8,.2);
        for(int i=0;i<11;i++) be=min(be,(length(k-normalize(B[i].xyz))+.10*(gr(k.xy*9.+float(i))-.5)*B[i].w*3.)/B[i].w); float bn=1.-ks(1.,be); c=mix(c,K*.62,(1.-ks(1.16,be))*(1.-al)); c=mix(c,mix(R(236.,226.,255.),R(255.,250.,224.),ks(-.25,dot(vNo,vec3(-.4,.7,.5)))),bn*(1.-al)); duz=max(duz,bn*(1.-al)*(.7+.3*oIsil)); c=mix(c,K*1.25+.03,(1.-ks(.10,abs(be-1.32)))*(1.-al)*.0);`,
      `vec3 q=p-vec3(.05,.52,0.); float r=length(q.xz); float al=step(vNo.y,-.25)*step(q.y,.05)*step(r,.40); float a=atan(q.z,q.x), t=(q.y+.23)/.80; c=mix(K*1.12,K*vec3(.55,.45,.85),smoothstep(.0,.95,t)); float se=abs(fract(a*1.75+.10*sin(t*9.))-.5); c=mix(c,K*.55,(1.-smoothstep(.02+.05*(1.-t),.07+.05*(1.-t),se))*.75*step(t,.86)); float be=9.; { vec2 h=vec2(a*3.5,t*8.); vec2 i=floor(h),f=fract(h)-.5; f+=vec2(hs(i)-.5,hs(i+3.)-.5)*.45; float w=.10+.13*hs(i+8.); be=1.-sb(w,length(f*vec2(1.,.9))); be*=step(.42,hs(i+1.))*step(.3,i.y)*step(i.y,5.5); } c=mix(c,R(214.,255.,244.),be*(1.-al)); float ke=(1.-ks(.055,t+.015*sin(a*7.)))*(1.-al); c=mix(c,R(190.,255.,240.),ke); duz=max(duz,max(be,ke)*(.6+.4*oIsil)*(1.-al));`,
      `vec3 q=p-vec3(-.05,.81,0.); float r=length(q.xz)+.018*sin(atan(q.z,q.x)*5.+2.)+.02*gr(q.xz*9.); float al=step(vNo.y,-.10); float h=fract(r*5.2+.1); c=mix(K,mix(K*1.25,R(255.,240.,220.),.25),ks(.55,h)); c=mix(c,K*.60,(1.-ks(.05,abs(h-.55)))*.8+(1.-ks(.0,.04-abs(h-.02)))*.0); float ke=ks(.615,r)*(1.-al); c=mix(c,mix(K*.4,vec3(1.,.96,.86),.8),ke); duz=max(duz,ke*(.4+.5*oIsil)); float cz=abs(fract(atan(q.z,q.x)*6.+gr(vec2(r*8.,1.))*.5)-.5); c=mix(c,K*.68,(1.-smoothstep(.02,.075,cz))*step(.55,gr(vec2(floor(atan(q.z,q.x)*6.),r*11.)))*.7*(1.-al)*ks(.16,r));`];
    TUR.length = 0;
    GEO.forEach((g, t) => {
      const m = parca(g, boya({ isl: .30, yum: .05, u: { oIsil: U.oIsil }, desen: SAP + `else { ${M[t]}
        float aa=atan(q.z,q.x), yv=abs(fract(aa*${t === 2 ? '6.4' : '4.8'})-.5); vec3 is=mix(R(255.,244.,176.),R(255.,196.,128.),smoothstep(.1,.5,r)); is=mix(is,K,.22); c=mix(c,mix(is,is*vec3(.78,.55,.62),smoothstep(.32,.39,yv)),al); duz=max(duz,al*.92); isl*=1.-al; } c=min(c*(1.+.14*oIsil),1.);` }), 9, say[t], .16); G.add(m); TUR.push(m);
    });
    const n = [0, 0, 0]; YER.forEach(b => { b.i = n[b.tur]++; b.s = b.sv = b.e = b.ev = 0; b.f = rnd() * 6.28; b.d = b.d || rnd() * 6.28; b.y = b.y ?? yuk(b.x, b.z) - .05 * b.h; TUR[b.tur].setColorAt(b.i, C(b.r)); });
  }

  /* ---------- ağaçlar ---------- */
  function govdeGeo(o) { // kök yayılmalı, kıvrılan gövde + dallar
    const n = o.n, kes = o.kes, P = [], T = [], I = [], cx = t => o.kiv * Math.sin(t * 5 + o.f) * t ** .6 * 1.2, cz = t => o.kiv * .4 * Math.sin(t * 4 + o.f + 2) * t;
    for (let i = 0; i <= n; i++) { const t = Math.pow(i / n, 1.7), y = t * o.boy; for (let j = 0; j <= kes; j++) { const a = j % kes / kes * 2 * PI, kok = Math.exp(-y / (o.r * 1.25)), oluk = Math.cos(a * o.kokS + o.f + y * .10), r = o.r * (1 - .62 * t) * (1 + kok * (.75 + .85 * Math.max(0, oluk) ** 1.5) + .07 * oluk + .04 * Math.sin(a * 3 + y * .5)); P.push(cx(t) + Math.cos(a) * r, y - .4, cz(t) + Math.sin(a) * r); T.push(j / kes, y); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < kes; j++) { const a = i * (kes + 1) + j, b = a + kes + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); { const N = g.attributes.normal, v = V(); for (let i = 0; i <= n; i++) { const a = i * (kes + 1), b = a + kes; v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
    const L = [{ g }]; (o.dal || []).forEach(d => { const t = d[0] / o.boy, x = cx(t), z = cz(t), s = d[1], u = d[2]; L.push({ b: 1, g: boru([[x, d[0] - 1.2, z], [x + s * u * .30, d[0] + u * .06, z + .3], [x + s * u * .68, d[0] + u * .13, z + .8], [x + s * u, d[0] + u * .34, z + 1]], k => d[3] * (1 - .8 * k) + .06, MV.pc ? 12 : 7, MV.pc ? 9 : 6) }); });
    return birles(L);
  }
  const KABUK = `float ug=vU.x>1.5?(vU.x-2.):vU.x, hh=vU.x>1.5?vU.y*9.:vU.y; vec3 K=c; float a1=ug*14.+.55*sin(hh*.45)+.8*gr(vec2(ug*6.,hh*.5)); float l=abs(fract(a1)-.5), y=gr(vec2(floor(a1)*5.3,hh*.55));
    c=mix(K*.80,K*1.16,ks(.42,gr(vec2(a1*.8,hh*.35)))); c=mix(c,K*.46,(1.-ks(.03+.10*y,l))*step(.30,y)); c=mix(c,K*1.42+R(20.,40.,60.),(1.-ks(.05,abs(l-.24)))*step(.62,y)*.7); isl=.0;
    float yo=ks(.0,vNo.y*.9-.12+.5*gr(vec2(ug*17.,hh*1.6))-.25*smoothstep(0.,9.,hh)-.12); c=mix(c,mix(R(62.,150.,140.),R(112.,204.,166.),ks(.5,gr(vec2(ug*30.,hh*3.)))),yo*.9);`;
  /* pencere/kapı: gövdenin önüne boyanır */
  const PENCERE = `{ vec3 c0=c; float d0=duz, on=step(0.,p.z)*step(vU.x,1.5); vec3 E[3]; E[0]=vec3(-.35,7.6,.62); E[1]=vec3(.75,10.3,.46); E[2]=vec3(-.75,12.7,.38); float sic=0.; for(int i=0;i<3;i++){ vec2 q=(p.xy-E[i].xy)/E[i].z; float s=length(q*vec2(1.,q.y>0.?.86:1.05)); c=mix(c,K*.34,1.-ks(1.52,s)); c=mix(c,mix(R(150.,98.,110.),R(206.,146.,126.),ks(.0,q.y-q.x+.3*sin(atan(q.y,q.x)*9.))),1.-ks(1.38,s)); c=mix(c,R(70.,36.,86.),1.-ks(1.06,s)); float ca=1.-ks(.94,s); vec3 w=mix(R(255.,190.,92.),R(255.,244.,176.),smoothstep(-1.,.5,-length(q-vec2(-.1,-.2)))); w=mix(w,R(120.,64.,92.),1.-ks(.07,min(abs(q.x),abs(q.y+.05)))); c=mix(c,w,ca); duz=max(duz,ca); sic=max(sic,exp(-max(s-1.3,0.)*2.2)); } c+=R(255.,160.,80.)*sic*.16*(1.-duz);
      vec2 k=(p.xy-vec2(.15,1.75))/vec2(.95,1.65); float s=max(abs(k.x),k.y<0.?abs(k.y):length(k)); s=k.y<0.?max(abs(k.x),abs(k.y)):length(k); c=mix(c,K*.34,1.-ks(1.30,s)); c=mix(c,mix(R(132.,84.,110.),R(190.,130.,124.),ks(.5,fract(atan(k.y,k.x)*2.4))),1.-ks(1.22,s)); c=mix(c,R(62.,32.,80.),1.-ks(1.03,s)); float ka=1.-ks(.95,s); vec3 w=mix(R(196.,96.,104.),R(236.,140.,116.),ks(.5,gr(vec2(p.x*7.,p.y*.7)))); w=mix(w,R(120.,50.,86.),(1.-ks(.05,abs(fract(p.x*2.1)-.5)))*.8); float to=length(p.xy-vec2(.75,1.55)); w=mix(w,R(255.,226.,120.),1.-ks(.13,to)); float cm=length((p.xy-vec2(.15,2.35))/vec2(.36,.36)); w=mix(w,R(90.,40.,80.),1.-ks(1.25,cm)); w=mix(w,R(255.,232.,150.),1.-ks(1.,cm)); c=mix(c,w,ka); duz=max(duz,ka*(1.-ks(1.,cm))); c=mix(c0,c,on); duz=mix(d0,duz,on); }`;
  /* salkım: daldan sarkan sarmaşık, ucunda ışıklı tomurcuklar */
  function salkimGeo() {
    const L = [{ g: boru([[0, .02, 0], [.03, -.3, 0], [-.02, -.65, 0], [.01, -.97, 0]], t => .011 * (1 - .4 * t), MV.pc ? 14 : 8, 5), b: 0 }], T = MV.pc ? [12, 9] : [8, 5];
    for (let i = 0; i < 6; i++) { const y = -.10 - i * .14, s = i % 2 ? 1 : -1; L.push({ g: new THREE.SphereGeometry(1, T[0], T[1]), b: 1, m: mat(s * .055, y - .02, .01, 0, 0, s * .9, .032, .062, .014) }); }
    [[-.05, -.40, .040], [.055, -.70, .046], [.01, -1.0, .062]].forEach(k => L.push({ g: new THREE.SphereGeometry(1, T[0], T[1]), b: 2, m: mat(k[0], k[1], .015, 0, 0, 0, k[2], k[2] * 1.25, k[2]) })); return birles(L);
  }
  /* mantar ev: tombul sap, benekli şapka, baca; penceresinden fındık faresi bakar */
  function evGeo() {
    const n = MV.pc ? 48 : 26, tor = (P, y, b, dal) => { const g = new THREE.LatheGeometry(P.map(a => new THREE.Vector2((a[0] < .002 ? 0 : a[0]), a[1])), n, -PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), w = Math.sin(a * 5 + 1) * .6 + Math.sin(a * 3 + 2) * .4, k = dal * MV.yum(.5, 1.6, Math.hypot(x, z)); p.setXYZ(i, x * (1 + w * .03 * k), p.getY(i) + w * .06 * k, z * (1 + w * .03 * k)); } g.computeVertexNormals(); return { g, b, m: mat(0, y, 0) }; };
    const q = Array.from({ length: 11 }, (_, i) => (i + 1) / 11);
    return birles([tor([[0, -.1], [1.12, -.1], [1.10, .06], [1.0, .35], [.98, .75], [.93, 1.15], [.80, 1.5], [.70, 1.85], [0, 1.9]], 0, 0, 0),
      tor([[0, .05], [.5, -.04], [1.05, -.16], [1.5, -.34], [1.72, -.42], [1.86, -.33]].concat(q.map(k => [1.86 * Math.pow(Math.cos(k * PI / 2), .8), -.33 + 1.42 * Math.pow(Math.sin(k * PI / 2), .92)])), 1.78, 1, 1),
      { g: boru([[.95, 2.1, -.1], [1.0, 2.6, -.1], [1.06, 2.95, -.1]], t => .17 - .02 * t, 6, MV.pc ? 14 : 9), b: 2 }, { g: boru([[1.055, 2.90, -.1], [1.06, 2.98, -.1], [1.065, 3.05, -.1]], () => .215, 3, MV.pc ? 14 : 9), b: 2 },
      { g: new THREE.SphereGeometry(1, 18, 10), b: 3, m: mat(-.18, .0, 1.12, 0, 0, 0, .46, .10, .26) }, { g: new THREE.SphereGeometry(1, 16, 10), b: 3, m: mat(-.26, -.02, 1.55, 0, .3, 0, .34, .08, .19) }]);
  }
  const EV = [6.2, -25.5, 3.1];
  const EV_BOYA = `float yy=vU.x; if(yy>5.5){ c=mix(R(120.,140.,190.),R(166.,186.,220.),ks(.45,vNo.y*.6+gr(p.xz*7.)*.5)); }
      else if(yy>3.5){ float s=fract(p.y*5.+.1); c=mix(R(206.,120.,116.),R(230.,152.,132.),ks(.5,gr(vec2(floor(p.y*5.)*3.+floor(atan(p.z+.1,p.x-1.)*2.5+floor(p.y*5.)*.5)*7.,1.)))); c=mix(c,R(120.,60.,104.),(1.-ks(.10,s))); if(p.y>3.0&&vNo.y>.7) c=R(80.,40.,90.); }
      else if(yy>1.5){ vec3 k=normalize(vec3(p.x,(p.y-1.42)*1.15,p.z)); float al=step(vNo.y,-.08)*step(p.y,1.75); c=mix(R(196.,60.,128.),R(246.,104.,140.),smoothstep(1.4,2.6,p.y)); vec4 B[9]; B[0]=vec4(-.62,.62,.62,.20); B[1]=vec4(.62,.66,.55,.17); B[2]=vec4(-.92,.30,.35,.13); B[3]=vec4(.50,.18,.90,.14); B[4]=vec4(-.42,.17,.92,.11); B[5]=vec4(.92,.26,.42,.12); B[6]=vec4(.10,.97,.25,.15); B[7]=vec4(-.12,.80,.62,.08); B[8]=vec4(.0,.6,-.8,.2); float be=9.; for(int i=0;i<9;i++) be=min(be,(length(k-normalize(B[i].xyz))+.03*(gr(k.xy*9.+float(i))-.5))/B[i].w);
        c=mix(c,c*.66,(1.-ks(1.15,be))*(1.-al)); c=mix(c,mix(R(226.,212.,250.),R(255.,248.,224.),ks(-.1,dot(vNo,vec3(-.4,.7,.5)))),(1.-ks(1.,be))*(1.-al)); float a=atan(p.z,p.x); vec3 is=mix(R(255.,226.,150.),R(226.,140.,140.),smoothstep(.9,1.8,length(p.xz))); is=mix(is,is*.72,1.-smoothstep(.06,.13,abs(fract(a*5.5)-.5))); c=mix(c,is,al); duz=max(duz,al*.8); isl=mix(.16,0.,al);
        { vec2 w=(p.xy-vec2(-.02,2.12))/.25; float s=length(w), o=step(0.,p.z); c=mix(c,R(120.,40.,104.),(1.-ks(1.62,s))*o); c=mix(c,R(250.,222.,190.),(1.-ks(1.45,s))*o); c=mix(c,R(120.,60.,104.),(1.-ks(1.10,s))*o); vec3 g=mix(R(255.,240.,160.),R(255.,186.,90.),smoothstep(.0,1.,s)); g=mix(g,R(140.,72.,96.),1.-ks(.09,min(abs(w.x),abs(w.y)))); float f=(1.-ks(.96,s))*o; c=mix(c,g,f); duz=max(duz,f); } }
      else { float a=vU.x; c=mix(R(214.,196.,226.),R(252.,238.,226.),smoothstep(.0,.9,p.y)); c=mix(c,c*.80,(1.-ks(.04,abs(fract(a*13.+.2*sin(p.y*4.))-.5)))*step(.45,gr(vec2(floor(a*13.)*3.,p.y*2.5)))); c=mix(c,R(74.,150.,140.),ks(.0,.10+.16*gr(vec2(a*16.,1.))-p.y*.55)); isl=.1; c=mix(c,c*vec3(.72,.60,.86),smoothstep(1.15,1.6,p.y));
        { vec3 c0=c; float d0=duz, on=step(0.,p.z); vec2 k=(p.xy-vec2(-.18,.42))/vec2(.33,.44); float s=k.y<0.?max(abs(k.x),abs(k.y)):length(k); c=mix(c,R(96.,52.,104.),1.-ks(1.36,s)); c=mix(c,mix(R(168.,176.,214.),R(206.,214.,238.),ks(.5,fract(atan(k.y,k.x)*2.4))),1.-ks(1.28,s)); c=mix(c,R(80.,40.,96.),1.-ks(1.06,s)); float ka=1.-ks(.97,s); vec3 w=mix(R(52.,150.,160.),R(78.,186.,182.),ks(.5,gr(vec2(p.x*9.,p.y*.8)))); w=mix(w,R(30.,96.,122.),(1.-ks(.06,abs(fract(p.x*5.2)-.5)))*.8); w=mix(w,R(255.,226.,120.),1.-ks(.035,length(p.xy-vec2(.04,.40)))); float cm=length((p.xy-vec2(-.18,.66))/.10); w=mix(w,R(40.,60.,100.),1.-ks(1.3,cm)); float f=1.-ks(1.,cm); w=mix(w,R(255.,236.,150.),f); c=mix(c,w,ka); duz=max(duz,ka*f);
          vec2 q=(p.xy-vec2(.50,.98))/.235; float r=length(q*vec2(1.,q.y>0.?.92:1.)); c=mix(c,R(96.,52.,104.),1.-ks(1.48,r)); c=mix(c,R(206.,140.,126.),1.-ks(1.34,r)); c=mix(c,R(110.,60.,96.),1.-ks(1.08,r)); float ca=1.-ks(.98,r); vec3 g=mix(R(255.,238.,156.),R(255.,190.,96.),smoothstep(.2,1.1,length(q-vec2(-.2,.2))));
          { float y=smoothstep(.0,.10,fract(oT/15.))*smoothstep(.62,.52,fract(oT/15.)), kr=step(.10,fract(oT*.31))*step(.04,abs(fract(oT*.31)-.55)); vec2 m=q-vec2(.05*sin(oT*.8),-1.55+1.15*y); // fındık faresi: pencereye çıkar, bakınır, iner
            float ku=min(length(m-vec2(-.42,.50)),length(m-vec2(.42,.50))), ba=length((m-vec2(0.,-.02))/vec2(1.12,.96)); vec3 F=R(214.,140.,104.); g=mix(g,R(74.,36.,84.),1.-ks(.31,ku)); g=mix(g,F,1.-ks(.26,ku)); g=mix(g,R(255.,186.,176.),1.-ks(.15,ku)); g=mix(g,R(74.,36.,84.),1.-ks(.66,ba)); g=mix(g,F,1.-ks(.60,ba)); g=mix(g,R(255.,236.,214.),(1.-ks(.34,length((m-vec2(0.,-.30))/vec2(1.15,.9))))*(1.-ks(.59,ba)));
            float gz=min(length((m-vec2(-.25,.04))/vec2(1.,max(kr,.12))),length((m-vec2(.25,.04))/vec2(1.,max(kr,.12)))); g=mix(g,R(52.,26.,72.),1.-ks(.115,gz)); g=mix(g,vec3(1.),(1.-ks(.04,min(length(m-vec2(-.28,.09)),length(m-vec2(.22,.09)))))*kr); g=mix(g,R(236.,110.,130.),1.-ks(.06,length((m-vec2(0.,-.13))/vec2(1.3,1.)))); g=mix(g,R(74.,36.,84.),(1.-ks(.022,abs(m.y+.27-m.x*m.x*2.2)))*step(abs(m.x),.13)); g=mix(g,R(255.,150.,140.),.6*(1.-smoothstep(.04,.13,min(length(m-vec2(-.40,-.14)),length(m-vec2(.40,-.14)))))*(1.-ks(.6,ba))); }
          c=mix(c,g,ca); duz=max(duz,ca); c+=R(255.,170.,90.)*exp(-max(r-1.3,0.)*2.4)*.14*(1.-duz); c=mix(c0,c,on); duz=mix(d0,duz,on); } }
      c=min(c*(1.+.10*oIsil),1.);`;

  /* ---------- eğrelti ve ot ---------- */
  /* geniş yay yaprak: kök (0,0,0), a yana yatış, L boy, w en, d öne */
  function genisYap(a, L, w, d, renk) {
    const e = new THREE.CatmullRomCurve3([V(0, -.03, 0), V(Math.sin(a) * L * .28, L * .46, d * .4), V(Math.sin(a) * L * .70, L * (.86 - Math.abs(a) * .18), d), V(Math.sin(a) * L * 1.06, L * (1.04 - Math.abs(a) * .55), d * 1.5)]), n = MV.pc ? 16 : 6;
    return { renk, b: 0, g: MV.supur(n, MV.pc ? 8 : 4, t => e.getPoint(t), t => w * Math.pow(Math.sin(PI * Math.pow(.05 + t * .95, .8)), .85) + .006, t => .035 * (1 - t) + .008, t => { const T = e.getTangent(t), x = V(-T.y, T.x, 0).normalize(); return { x, y: x.clone().cross(T).normalize() }; }) };
  }
  function egreltiGeo() { // geniş yaprak öbeği + kıvrık sürgünler (ucu ışıklı)
    const L = [[-1.15, .92, .12, .10], [1.15, .92, .12, .10], [-.62, 1.0, .13, .02], [.66, .98, .13, .02], [-.95, .62, .10, .30], [.98, .60, .10, .30], [.06, .72, .13, .20]].map((k, i) => genisYap(k[0], k[1], k[2], k[3], i % 2 ? '#55b9a6' : '#489fae'));
    for (const [x, h, s] of [[-.16, 1.16, -1], [.20, .98, 1]]) { const P = [[x * .3, 0, -.05], [x * .8, h * .5, -.05]]; for (let i = 0; i <= 9; i++) { const a = i / 9 * 5.2, r = .17 * (1 - .075 * i); P.push([x + s * (.17 - Math.cos(a) * r), h * .84 + Math.sin(a) * r, -.03 + .008 * i]); } L.push({ g: boru(P, t => .034 * (1 - .55 * t) + .004, MV.pc ? 34 : 13, MV.pc ? 8 : 4), renk: '#62c6a4', b: 2 }, { g: new THREE.SphereGeometry(.062, MV.pc ? 10 : 6, MV.pc ? 8 : 4), m: mat(P[11][0], P[11][1], .05), renk: '#ffffff', b: 3 }); }
    return birles(L);
  }
  function otGeo() { return birles([[-1.0, .62, .065], [-.52, .88, .075], [.0, 1.0, .08], [.5, .82, .075], [1.02, .56, .062]].filter((k, i) => MV.pc || i !== 3).map((k, i) => genisYap(k[0] * .72, k[1], k[2], .04 * (i % 2 ? 1 : -1), i % 2 ? '#58b8a4' : '#46a0a2'))); }

  function cicekGeo() { // üçlü demet: taç yaprakları kameraya bakar
    const L = [], t = MV.pc ? [8, 6] : [5, 3]; [[-.24, .42, .30, -.2], [.10, .70, .36, .06], [.36, .34, .26, .28]].forEach(([x, y, b, a], k) => { L.push({ g: boru([[x * .35, -.03, 0], [x * .8, y * .55, 0], [x, y, 0]], q => .022, MV.pc ? 4 : 2, MV.pc ? 5 : 3), b: 0 }); for (let i = 0; i < 5; i++) { const u = i / 5 * 2 * PI + a + .3; L.push({ g: new THREE.SphereGeometry(1, t[0], t[1]), b: 1, m: mat(x + Math.sin(u) * b * .30, y + Math.cos(u) * b * .30, .05, 0, 0, -u, b * .19, b * .27, .03) }); } L.push({ g: new THREE.SphereGeometry(b * .16, t[0], t[1]), b: 2, m: mat(x, y, .08) }); }); return birles(L);
  }
  /* ---------- fener çiçeği ---------- */
  function fenerSap() {
    const y = (x, h, d, b) => ({ g: MV.supur(MV.pc ? 12 : 6, MV.pc ? 8 : 5, t => V(.10 * Math.sin(t * 3), t, .22 * t * t), t => .23 * Math.pow(Math.sin(PI * Math.pow(.05 + t * .95, .7)), .9) + .005, t => .05 * (1 - t) + .012, () => ({ x: V(1, 0, 0), y: V(0, 0, -1) })), m: mat(x, h, .02, .25, 0, d, b, b, b), renk: '#4fb8a0' });
    return birles([{ g: boru([[0, -.03, 0], [.03, .28, 0], [.0, .56, 0], [.05, .82, 0], [.17, .95, 0], [.285, .90, 0], [.31, .82, 0]], t => .026 * (1 - .55 * t) + .012 * Math.exp(-t * 14), MV.pc ? 26 : 13, MV.pc ? 9 : 5), renk: '#3e9c94' }, { g: boru([[.03, .60, 0], [-.07, .72, .02], [-.16, .73, .03], [-.17, .67, .03], [-.13, .66, .03]], t => .012 * (1 - .6 * t), 10, 5), renk: '#4fb8a0' }, y(.02, .12, .95, .30), y(.01, .08, -.95, .27), y(.02, .34, -.75, .20), y(.0, .46, .8, .16)]);
  }
  function canGeo() { // sapından sarkan çan: yaprakları kıvrık, içi ışık
    const P = [[0, .02], [.085, -.005], [.155, -.07], [.195, -.17], [.215, -.28], [.255, -.37], [.315, -.42], [.30, -.435], [.235, -.375], [.185, -.27], [.14, -.14], [0, -.08]].reverse(), n = MV.pc ? 36 : 18, g = new THREE.LatheGeometry(P.map(a => new THREE.Vector2((a[0] < .002 ? 0 : a[0]), a[1])), n), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = MV.yum(-.22, -.43, y), w = Math.cos(Math.atan2(z, x) * 6); p.setXYZ(i, x * (1 + .09 * k * w), y - .05 * k * w, z * (1 + .09 * k * w)); } g.computeVertexNormals();
    return birles([{ g }, { g: new THREE.SphereGeometry(.095, 12, 9), b: 1, m: mat(0, -.40, 0) }, { g: new THREE.SphereGeometry(.11, 12, 7), b: 2, m: mat(0, .025, 0, 0, 0, 0, 1, .55, 1) }]);
  }

  /* ---------- kirpi ailesi ---------- */
  function kirpiGeo() {
    const kes = MV.pc ? 20 : 13, L = [], prof = [[0, .02, .0], [.10, .10, .0], [.22, .20, .02], [.36, .335, .05], [.55, .43, .06], [.75, .42, .05], [.90, .28, .02], [1, .02, 0]], sec = (t, k) => { for (let i = 1; i < prof.length; i++) if (t <= prof[i][0]) { const a = prof[i - 1], b = prof[i], u = (t - a[0]) / (b[0] - a[0]), s = u * u * (3 - 2 * u); return MV.kar(a[k], b[k], k === 1 ? Math.sin(u * PI / 2) * .5 + s * .5 : s); } return prof[7][k]; };
    L.push({ g: MV.supur(MV.pc ? 22 : 14, kes, t => V(.86 - 1.62 * t, .40 + sec(t, 2) - .10 * Math.exp(-t * 6), 0), t => sec(t, 1) * 1.0, t => sec(t, 1), () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })), b: 0 });
    const r = MV.rasgele(3); // dikenler: geriye yatık, yumuşak uçlu
    const sI = MV.pc ? 8 : 6, sJ = MV.pc ? 9 : 6; for (let i = 0; i < sI; i++) for (let j = 0; j < sJ; j++) { const t = .33 + i * .581 / (sI - 1), a = (j / (sJ - 1) - .5) * 3.5 + (i % 2 ? .2 : 0), R = sec(t, 1), n = V(-.05, Math.cos(a), Math.sin(a)), k = V(.86 - 1.62 * t, .40 + sec(t, 2) + n.y * R * .92, n.z * R * .92), yon = V(-.95 + .9 * (1 - t) * .4, n.y * .9 + .1, n.z * .9).addScaledVector(V(0, r() - .5, r() - .5), .25), g = new THREE.SphereGeometry(1, MV.pc ? 10 : 6, MV.pc ? 8 : 4), Y = g.attributes.position, b = (.17 + .03 * r()) * (MV.pc ? 1 : 1.25); for (let u = 0; u < Y.count; u++) { const h = Y.getY(u), e = (h > 0 ? .082 * (1 - .45 * h) : .082) * (MV.pc ? 1 : 1.25); Y.setXYZ(u, Y.getX(u) * e, h * b + .10, Y.getZ(u) * e); } g.computeVertexNormals(); L.push({ g, b: 1, m: new M4().compose(k, yone(yon), V(1, 1, 1)) }); }
    L.push({ g: new THREE.SphereGeometry(.075, 10, 8), b: 2, m: mat(.90, .34, 0) }); for (const s of [-1, 1]) L.push({ g: new THREE.SphereGeometry(.13, 10, 8), b: 3, m: mat(.33, .74, s * .21, 0, 0, .3, .75, 1, .55) }); return birles(L);
  }
  const kirpiler = []; let kGov, kAy, kFen;

  /* ---------- sis perdeleri ve ay ışınları (tek çağrı) ---------- */
  function sisYap() {
    const P = [], A = [], I = []; [[-62, 17, 0], [-39, 13, 1], [-31, 60, 9], [-17, 8, 2]].forEach(([z, h, n]) => { const b = P.length / 3; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([x, y]) => { P.push(-90 + 215 * x, -1 + h * y, z); A.push(n, y); }); I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: { oT: U.oT }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'attribute vec2 aA; varying vec2 vA; varying vec3 vP; void main(){ vA=aA; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: MV.GLSL + `uniform float oT; varying vec2 vA; varying vec3 vP; void main(){ float y=vA.y; vec4 o;
        if(vA.x>8.){ float u=vP.x+(vP.y)*-.42; float b=smoothstep(.52,.80,gr(vec2(u*.17+oT*.012,2.)))+.6*smoothstep(.55,.8,gr(vec2(u*.43-oT*.02,9.))); o=vec4(.72,.80,1.,b*.09*smoothstep(.05,.30,y)*smoothstep(1.,.45,y)); }
        else { float n=gr(vec2(vP.x*.055+oT*.02+vA.x*9.,vP.y*.16+vA.x*3.))*.65+gr(vec2(vP.x*.15-oT*.03,vP.y*.36+vA.x*5.))*.35; float a=smoothstep(.02,.26,y)*smoothstep(1.,.30,y); o=vec4(mix(R(128.,208.,218.),R(120.,150.,224.),y),a*smoothstep(.18,.85,n)*(vA.x<.5?.62:vA.x<1.5?.46:.22)); }
        gl_FragColor=o;
        #include <colorspace_fragment>
      }` }); D.push(g, m); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; return o;
  }
  /* ---------- haleler (tür 0) ve ışık tohumları (tür 1): tek çoğaltma ---------- */
  function isikYap(H, nT) {
    const nD = 5, n = H.length + nT + nD, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); const A = new Float32Array(n * 4), B = new Float32Array(n * 4);
    H.forEach((h, i) => { const c = C(h.r); A.set([h.x, h.y, h.z, h.b], i * 4); B.set([c.r, c.g, c.b, -1], i * 4); });
    for (let i = 0; i < nD; i++) { A.set([DUMAN[0], DUMAN[1], DUMAN[2], .75], (n - 1 - i) * 4); B.set([i / nD, rnd(), rnd(), 2], (n - 1 - i) * 4); }
    for (let i = H.length; i < n - nD; i++) { const k = i - H.length, on = k % 4 === 0; A.set([-22 + 78 * ((k * .618 + .1) % 1), 1.6 + 15 * rnd(), -2.6 - (on ? 5 : 24) * rnd(), .55 + .35 * rnd()], i * 4); B.set([rnd() * 6.28, .5 + .7 * rnd(), rnd(), 1], i * 4); }
    g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ uniforms: { oT: U.oT, oIsil: U.oIsil }, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `uniform float oT,oIsil; attribute vec4 aA,aB; varying vec2 vU; varying vec4 vB; void main(){ vU=position.xy; vB=aB; vec3 m=aA.xyz; vec2 k=position.xy*aA.w;
        if(aB.w>1.5){ float y=fract(oT*.075+aB.x); m+=vec3(2.6*y*y+.55*sin(y*8.-oT*.3),y*8.5,0.); k*=(.80+2.2*y)*smoothstep(0.,.10,y)*smoothstep(1.,.72,y); float a=.5*sin(y*5.+aB.y*6.); k=mat2(cos(a),sin(a),-sin(a),cos(a))*k; vB.y=1.; vB.x=aB.z; }
        else if(aB.w>0.){ float f=aB.x,t=oT*aB.y; m.x+=mod(t*.55+f*4.,24.)-12.+sin(t*.5+f)*1.2; m.y+=sin(t*.33+f*2.)*1.5+sin(t*.9+f)*.35+oIsil*1.2*aB.z; float a=.32*sin(t*.8+f*3.); k=mat2(cos(a),sin(a),-sin(a),cos(a))*k; vB.y=smoothstep(12.,9.5,abs(mod(t*.55+f*4.,24.)-12.)); vB.x=.75+.25*sin(oT*1.3+f*5.); }
        else k*=1.+.05*sin(oT*1.1+aA.x)+.08*oIsil;
        vec4 q=viewMatrix*vec4(m,1.); q.xy+=k; gl_Position=projectionMatrix*q; if(aB.w<0.){ vec4 y=projectionMatrix*vec4(q.xy,q.z+min(aA.w*.95,12.),1.); gl_Position.z=y.z/y.w*gl_Position.w; } }`,
      fragmentShader: MV.GLSL + `uniform float oIsil; varying vec2 vU; varying vec4 vB; void main(){ float r=length(vU), h=max(0.,1.-r); vec4 o;
        if(vB.w>1.5){ float a=atan(vU.y,vU.x), w=0.; float dd=min(min(length(vU-vec2(-.34,-.10))-.44,length(vU-vec2(.36,-.14))-.40),length(vU-vec2(.02,.24))-.52); float m=1.-ks(0.,dd); vec3 c=mix(R(176.,170.,226.),R(232.,224.,248.),ks(-.12,vU.y*.8-vU.x*.5+.12*sin(vU.x*9.))); c=mix(c,R(104.,96.,180.),ks(-.075,dd)); o=vec4(c*m,m)*.92; }
        else if(vB.w<0.){ h=h*h*(.6+.4*h); o=vec4(0.); }
        else { vec2 p=vU; vec2 q=p-vec2(0.,-.42); float a=atan(p.x,p.y+.10), R0=length(p-vec2(0.,-.10)); // karahindiba gibi tohum: ışıklı çekirdek + tüy şemsiye
          float cek=length(q/vec2(.13,.19)); float sap=step(abs(p.x),.022)*step(-.42,p.y)*step(p.y,.05);
          vec2 u=p-vec2(0.,.02); float ua=atan(u.x,u.y), ur=length(u); float tel=abs(fract(ua*2.4+.5)-.5)/2.4*ur; float t=smoothstep(.034,.012,tel)*step(abs(ua),1.42)*smoothstep(.66,.60,ur); float uc=1.; { float i=floor(ua*2.4+.5)/2.4; vec2 d=u-vec2(sin(i),cos(i))*.62; uc=length(d)*step(abs(i),1.42)+step(1.42,abs(i)); }
          float yel=smoothstep(.66,.2,ur)*step(abs(ua),1.45)*.20;
          float m=max(max(t*.9,smoothstep(.10,.07,uc)),max(sap,yel)); vec3 c=mix(vec3(.80,.95,1.),vec3(1.,.97,.86),smoothstep(.4,.0,ur)); o=vec4(c*m,m); float dis=smoothstep(1.35,1.2,cek), ic=smoothstep(1.,.86,cek); o=mix(o,vec4(R(120.,70.,120.),1.),dis); o=mix(o,vec4(mix(R(255.,176.,80.),R(255.,248.,190.),smoothstep(.9,.0,length(q/vec2(.13,.19)-vec2(-.2,.25)))),1.),ic);
          o*=vB.y; }
        gl_FragColor=o; }` }); // ışıma doğrusal eklenir, çıkışta renk çevrimi aşağıda
    m.fragmentShader = m.fragmentShader.replace('gl_FragColor=o; }', `gl_FragColor=vec4(o.rgb/max(o.a,1e-3),1.);
        #include <colorspace_fragment>
        gl_FragColor=vec4(min(gl_FragColor.rgb,vec3(1.))*o.a,o.a); float g=max(0.,1.-r); if(vB.w<0.) gl_FragColor=vec4(sqrt(vB.rgb)*g*g*(.6+.4*g)*(.32+.10*oIsil),0.); else if(vB.w<1.5){ g=max(0.,1.-length(vU-vec2(0.,-.42))*1.7); gl_FragColor.rgb+=vec3(1.,.74,.34)*g*g*.5*vB.y*vB.x; } }`);
    D.push(g, m); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return o;
  }

  /* ---------- yerleşim ---------- */
  const TEAL = '#3fc4c8', MOR = '#a47bf0', GUL = '#f47bb0', KEH = '#ffb066', MAVI = '#6c9cf4';
  const MANTAR = [ // uzak devler → yakın küçükler; kule önü (x 13–30) yalnız sisli uzaklarla
    [0, -36, -66, 27, MOR], [2, -20, -70, 21, TEAL], [1, -5, -72, 12, GUL], [0, 9, -76, 10, MAVI], [2, 21, -72, 11.5, MOR], [1, 32, -74, 13, TEAL], [0, 43, -68, 19, GUL], [2, 55, -68, 29, MOR], [1, 66, -66, 28, TEAL], [0, 84, -66, 32, GUL],
    [1, -27, -44, 20, GUL], [2, -11, -48, 12, MAVI], [0, 17, -50, 8, MOR], [1, 24, -45, 6, TEAL], [0, 31, -52, 9.5, MAVI], [2, 38, -46, 12, GUL], [1, 54, -42, 20, MOR], [2, 72, -44, 22, GUL],
    [2, -17.5, -21, 14.5, TEAL], [0, 39.5, -17, 12.5, GUL], [2, 47, -23, 15.5, MOR], [1, -20, -14, 7.5, MOR],
    [0, -8.4, -8.5, 5.6, GUL], [1, -6.0, -7.2, 3.1, TEAL], [0, -10.6, -6.6, 2.6, MOR], [2, 2.6, -11, 4.0, MAVI], [1, 12.0, -13, 2.8, GUL], [0, 1.0, -9.6, 1.9, TEAL],
    [1, 48.6, -9.5, 5.0, TEAL], [0, 46.4, -7.5, 2.7, MOR], [2, 52.5, -10, 4.8, KEH],
    [0, -4.9, -3.6, 1.25, MAVI], [0, -4.0, -4.3, .85, KEH], [1, 3.9, -4.2, 1.1, MOR], [0, 4.8, -4.8, .8, GUL], [0, 44.4, -5.2, 1.2, KEH],
    [0, -11.5, 9.5, 1.5, TEAL], [1, -9.8, 10.5, 1.0, GUL], [0, 10.6, 10.5, .9, MOR], [2, 33.6, 10.8, .9, GUL], [0, 35.0, 11.4, 1.1, MAVI], [1, 55, 7, 2.3, TEAL], [0, -21, 8, 2.4, MOR],
    [0, 2.4, 21, 1.9, GUL], [1, 4.6, 23, 1.7, TEAL], [2, 13.6, 26, 2.4, MAVI], [0, 28, 20.5, 2.1, MOR], [1, 30.4, 22, 1.7, KEH], [2, -5.6, 24, 2.1, KEH], [0, 37, 25, 2.6, TEAL] // yalnız dikey ekranda görünen ön sıra
  ].filter(a => MV.pc || a[1] < 70).map(a => ({ tur: a[0], x: a[1], z: a[2], h: a[3], r: a[4] }));
  const FENER = [[-12.4, -5.5, 6.6, 1], [9.4, -8.6, 4.6, -1], [6.0, -9.6, 3.2, 1], [31.8, -11, 5.2, 1], [50, -7, 7.0, -1], [-18, -9, 8.2, 1], [-17, 8, 2.7, 1], [57, 5, 3.0, -1], [54, -12, 9, -1]].map(a => ({ x: a[0], z: a[1], h: a[2], yon: a[3] }));
  const ULU = [[-25.5, -20, 1.12, 0], [55, -24, 1.18, .25], [-42, -30, 1.3, .3], [78, -30, 1.3, -.2]], INCE = [[-46, -52, 1.3], [-25, -56, 1.15], [-34, -78, 1.25], [50, -56, 1.1], [62, -60, 1.3], [84, -60, 1.35], [-60, -60, 1.4], [59, -84, .95], [72, -80, 1.4], [98, -70, 1.4]];
  const EK = [[-13.6, 19.0, -14.5, 3.6], [-15.8, 18.2, -14.2, 3.0], [-11.2, 21.0, -15.5, 5.2], [-18.4, 19.0, -14.6, 3.4], [44.2, 21.4, -18.5, 5.0], [42.0, 22.6, -19.5, 6.0], [46.4, 20.6, -18.2, 3.8], [63, 15.6, -20, 5]]; // salkımlar: x, y, z, boy
  const m1 = new M4(), m2 = new M4(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(), v1 = V(), v2 = V();
  let fSap, fCan, yap, salk, DUMAN = [0, 0, 0], kok, vakt = 0, aktif = false, isH = 0, YAP = [];

  function havuzKur() { // yer ışıkları: öndeki mantar ve fenerlerin altı
    const L = []; MANTAR.forEach(b => { if (b.z > -14 && b.h > 1.6) L.push([b.x, b.z + .4, b.h * .95 + 1, b.r === GUL || b.r === KEH ? 1 : 0]); }); FENER.forEach(b => { if (b.z > -11 && b.x < 48) L.push([b.x + b.yon * .3 * b.h, b.z + .5, b.h * .62 + .8, 1]); }); L.push([EV[0] - .5, EV[1] + 5, 6.5, 1]); L.sort((a, b) => b[2] - a[2]); HAVUZ.forEach((h, i) => { const l = L[i]; l ? h.set(...l) : h.set(0, 900, 1, 0); });
  }
  async function kur(ctx) {
    birak(); D = []; ELE = []; rnd = MV.rasgele(29); const G = kok = new THREE.Group(); G.name = 'orman'; havuzKur(); const nef = () => MV.nefes ? MV.nefes() : null, H = [];
    G.add(gokYap(), zeminYap()); await nef();
    /* ağaçlar */
    const ug = govdeGeo({ n: MV.pc ? 34 : 15, kes: MV.pc ? 34 : 13, boy: 56, r: 2.7, kiv: 1.5, f: .6, kokS: 5, dal: [[15.5, 1, 10, .85], [18.5, -1, 9, .8], [23, 1, 8, .65], [27, -1, 9, .6]] }), um = boya({ isl: 0, yum: .08, desen: KABUK + PENCERE }); ulu = parca(ug, um, 11, ULU.length);
    ULU.forEach((a, i) => { koy(ulu, i, mat(a[0], yuk(a[0], a[1]) - .5, a[1], 0, a[3], 0, a[2])); ulu.setColorAt(i, C('#7a78b8')); }); G.add(ulu); await nef();
    const ig = govdeGeo({ n: MV.pc ? 18 : 9, kes: MV.pc ? 14 : 8, boy: 66, r: 1.7, kiv: 1.9, f: 2.2, kokS: 4, dal: [[19, 1, 8, .5], [24, -1, 9, .5], [31, 1, 7, .4]] }); ince = parca(ig, boya({ isl: 0, yum: .08, desen: KABUK }), 10, INCE.length); INCE.forEach((a, i) => { koy(ince, i, mat(a[0], yuk(a[0], a[1]) - .8, a[1], 0, (i % 3 - 1) * .5 + (i % 2) * PI, 0, a[2])); ince.setColorAt(i, C(i % 2 ? '#6f74b8' : '#7f6fb6')); }); G.add(ince); await nef();
    /* yaprak öbekleri: dalların ucunda ve tepelerde */
    YAP = []; const oy = (x, y, z, b, r) => YAP.push({ x, y, z, b, r, f: rnd() * 6 }); ULU.forEach((a, i) => { const s = a[2]; [[10, 19.6, 1.8, 5.0], [6.4, 17.6, 2.6, 3.4], [12.2, 22.2, 0, 4.0], [-9, 22.2, 1.6, 4.8], [-5.4, 20.6, 2.6, 3.2], [8, 26.6, 1.8, 4.6], [-9, 31, 1.5, 5.2], [2, 31, 3, 5.6], [0, 38, 3, 6.4], [0, 51, 3, 8]].forEach((k, j) => { const c = Math.cos(a[3]); oy(a[0] + k[0] * s * c, k[1] * s, a[1] + k[2] * s, k[3] * s, (i + j) % 3 ? '#3f9aa2' : '#5f7fd0'); }); });
    INCE.forEach((a, i) => { const c = Math.cos((i % 3 - 1) * .5 + (i % 2) * PI) * a[2]; [[19, 1, 8, 5.2], [24, -1, 9, 5.8], [31, 1, 7, 5.6], [37, 0, 0, 7], [61, 0, 0, 9]].forEach((d, j) => oy(a[0] + d[1] * d[2] * c, (d[0] + d[2] * .34 + .6) * a[2], a[1] + 2.2, d[3] * a[2], (i + j) % 3 ? '#4a96a8' : '#7d78cc')); });
    { const t = document.createElement('canvas'); t.width = t.height = 512; const c = t.getContext('2d'); c.translate(6, 6); MV.yaprakBoya.tac(c, 500, MV.rasgele(12), { murekkep: '#1f2a62', koyu: '#2c5a8c', orta: '#3a8598', acik: '#56aca8', isik: '#93dcc4' }, 'genis'); const td = new THREE.CanvasTexture(t); td.colorSpace = THREE.SRGBColorSpace; td.anisotropy = 4;
      const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { uD: { value: td }, oKam: U.oKam, oEgim: U.oEgim }, vertexShader: 'varying vec2 vU; varying vec3 vG,vC; void main(){ vU=uv; vC=instanceColor; vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.); vG=q.xyz; gl_Position=projectionMatrix*q; }',
        fragmentShader: MV.GLSL + GOK + SIS + `varying vec2 vU; varying vec3 vG,vC; uniform sampler2D uD; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.35) discard; gl_FragColor=vec4(oSis(c.rgb*vC,vG),smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }); const g = new THREE.PlaneGeometry(2.5, 2.5, 4, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .30 * (1 - Math.pow(P.getX(i) / 1.25, 2))); D.push(g, m, td); yap = new THREE.InstancedMesh(g, m, YAP.length); yap.frustumCulled = false; yap.renderOrder = -11; } // boyalı yaprak taçları: kameraya döner
    YAP.forEach((b, i) => yap.setColorAt(i, C(b.r === '#5f7fd0' || b.r === '#7d78cc' ? '#d2c4ff' : '#ffffff'))); G.add(yap); await nef();
    /* salkımlar ve mantar ev */
    salk = parca(salkimGeo(), boya({ isl: .3, yum: .05, u: { oIsil: U.oIsil }, desen: `if(vU.x>3.5){ c=mix(R(255.,250.,200.),R(255.,190.,110.),smoothstep(.35,.0,vU.y)); duz=.9; } else if(vU.x>1.5) c=mix(R(60.,150.,140.),R(110.,206.,166.),vU.y); else c=R(58.,130.,140.);` }), 6, EK.length); EK.forEach((k, i) => { k.f = i * 1.7; for (const [a, b] of [[.70, .30], [1, .42]]) H.push({ x: k[0], y: k[1] - k[3] * a, z: k[2] + .4, b: k[3] * b, r: '#ffc27a' }); }); G.add(salk);
    { const o = parca(evGeo(), boya({ isl: .2, yum: .07, u: { oT: U.oT, oIsil: U.oIsil }, desen: EV_BOYA }), 9), y = yuk(EV[0], EV[1]) - .15; o.position.set(EV[0], y, EV[1]); o.rotation.y = -.06; o.scale.setScalar(EV[2]); G.add(o); const s = EV[2]; H.push({ x: EV[0] + .5 * s, y: y + .98 * s, z: EV[1] + 1.2 * s, b: .75 * s, r: "#b87838" }, { x: EV[0], y: y + 2.12 * s, z: EV[1] + 1.7 * s, b: .9 * s, r: '#ffb060' }, { x: EV[0], y: y + 1.35 * s, z: EV[1] + 1.4 * s, b: 1.7 * s, r: '#e89a80' }); DUMAN = [EV[0] + 1.06 * s, y + 3.1 * s, EV[1] - .1 * s]; } await nef();
    /* mantarlar */
    mantarKur(G, MANTAR); await nef(); MANTAR.forEach(b => { if (b.z > -60 && b.z < 14) H.push({ x: b.x, y: b.y + b.h * (b.tur === 2 ? .80 : b.tur ? .36 : .62), z: b.z + .3 * b.h * .4, b: b.h * (b.tur === 2 ? .85 : .72), r: b.z < -40 ? '#7fb8c8' : b.r === KEH || b.r === GUL ? '#ffb27a' : '#8fe6e0' }); });
    /* fener çiçekleri */
    fSap = parca(fenerSap(), boya({ isl: .25, yum: .05, vc: true, desen: 'c=mix(c*vec3(.60,.74,.92),c*1.1,smoothstep(.0,.8,p.y)); if(vU.x<1.01&&vU.y<1.01) c=mix(c,c*.7,(1.-ks(.04,abs(vU.x-.5)))*.5);' }), 8, FENER.length); fCan = parca(canGeo(), boya({ isl: .6, yum: .05, u: { oIsil: U.oIsil }, desen: `
      if(vU.x>3.5) c=R(78.,190.,150.); else if(vU.x>1.5){ c=R(255.,248.,190.); duz=1.; }
      else { float ic=step(dot(vNo.xz,p.xz),0.)*step(p.y,-.05), a=atan(p.z,p.x)*6./6.28318; c=mix(R(255.,214.,120.),R(246.,112.,158.),smoothstep(-.40,-.06,p.y)); c=mix(c,R(206.,70.,140.),(1.-ks(.05,abs(fract(a)-.5)))*.6*smoothstep(-.42,-.2,p.y)); c=mix(c,R(255.,236.,196.),(1.-ks(.05,abs(abs(fract(a+.5)-.5)-.17)))*.45*smoothstep(-.05,-.15,p.y)); c=mix(c,R(255.,236.,140.),ic); duz=max(ic,.35+.35*oIsil+.3*smoothstep(-.15,-.4,p.y)); }` }), 8, FENER.length, .14); G.add(fSap, fCan);
    FENER.forEach(b => { b.y = yuk(b.x, b.z); b.a = b.av = b.t = b.tv = 0; b.f = rnd() * 6; H.push({ x: b.x + b.yon * .31 * b.h, y: b.y + .56 * b.h, z: b.z + .3, b: b.h * .52, r: '#ffc070' }); }); await nef();
    [0, 1, 2].forEach(i => { const y = [[-.35, 7.6], [.75, 10.3], [-.75, 12.7]][i]; ULU.forEach(a => H.push({ x: a[0] + y[0] * a[2], y: (y[1] - .5) * a[2], z: a[1] + 3.2 * a[2], b: 2.6 - i * .5, r: '#ffa860' })); });
    /* ot ve eğrelti */
    const EG = [[-11.6, -8, 2.7], [-7.1, -5.4, 1.7], [12.6, -10.8, 2.0], [35.0, -7.4, 2.2], [44.6, -6.6, 2.4], [-15.8, -7, 3.2], [48.5, -8, 3.4], [-13.8, 9, 1.8], [33.0, 12.0, 1.1], [39.4, 11, 1.0], [46.5, 9, 1.0], [-22, 5, 3.2], [58, 4, 3.6], [-1.6, -16.5, 2.6], [15.2, -18.5, 2.4], [22, -21, 2.4], [30.4, -17, 2.6], [9.4, 13.4, 1.0], [-5.8, 13.2, 1.0], [24.5, 13.8, 1.2], [-1.5, 21, 1.7], [8.4, 24, 2.0], [18, 21, 2.0], [23.6, 26, 2.6], [34, 21.5, 2.1]].filter((a, i) => MV.pc || i < 14 || i > 19), eg = parca(egreltiGeo(), boya({ isl: 0, yum: .08, vc: true, desen: 'vec3 K=c; if(vU.x>5.5){ c=R(255.,244.,170.); duz=1.; } else { c=mix(K*vec3(.50,.60,.86),K*1.16,smoothstep(.0,.75,p.y)); if(vU.x<1.5){ float a=vU.x*6.2832, od=abs(cos(a)); c=mix(c,K*.58,(1.-ks(.10,od))*step(vU.y,.9)*.8); float dm=abs(fract(vU.y*7.-od*1.1)-.5); c=mix(c,K*.72,(1.-ks(.07,dm))*step(.12,od)*step(vU.y,.85)*.6); c=mix(c,K*1.35+.03,ks(.86,od)*.6); } }' }), 5, EG.length); EG.forEach((a, i) => koy(eg, i, mat(a[0], yuk(a[0], a[1]) - .05, a[1], -.05, (i % 5 - 2) * .16, 0, a[2] * (i % 2 ? -1 : 1) * (i % 2 ? -1 : 1), a[2] * (.9 + .06 * (i % 4)), a[2]))); G.add(eg); await nef();
    const OT = [], KU = [[-9, -4.9], [-3.2, -5.2], [1.8, -7.4], [11.6, -8.4], [16, -12.5], [21.5, -15], [27, -12.5], [33.6, -6.4], [37.4, -5.2], [43.5, -5.6], [-18, -4.8], [-16, 8.4], [-10.8, 11.2], [-1, 13.8], [10.2, 12.6], [18.2, 14.4], [27.5, 13.6], [35.4, 9.6], [41.4, 9.8], [48.6, 7.6]]; KU.forEach((k, i) => { const n = MV.pc ? 4 : 1 + i % 2; for (let j = 0; j < n; j++) OT.push([k[0] + (j - n / 2 + .5) * .85 + (rnd() - .5) * .5, k[1] + (rnd() - .5) * 1.1, (k[1] > 0 ? .62 : .72) + .55 * rnd()]); });
    const ot = parca(otGeo(), boya({ isl: 0, yum: .08, vc: true, desen: 'vec3 K=c; c=mix(K*vec3(.54,.64,.90),K*1.18,smoothstep(.0,.8,p.y)); c=mix(c,K*1.36,ks(.80,cos(vU.x*6.2832))*.5);' }), 4, OT.length); OT.forEach((a, i) => koy(ot, i, mat(a[0], yuk(a[0], a[1]), a[1], 0, rnd() * .8 - .4, 0, a[2] * (i % 2 ? 1 : .85), a[2], a[2]))); G.add(ot); await nef();
    const CI = [[-7.9, -4.4, 1.1, 0], [-2.2, -4.6, .9, 1], [2.4, -5.6, 1.0, 2], [5.6, -7.6, .9, 0], [10.6, -7.2, 1.1, 1], [14.4, -11, 1.1, 2], [19, -14, 1.2, 0], [24.6, -13, 1.1, 1], [32.2, -7.2, 1.1, 2], [36.8, -4.6, 1.1, 0], [41.2, -4.6, 1.2, 1], [-12.2, 7.4, 1.2, 1], [-6.6, 10.8, 1.0, 2], [3.6, 12.6, .9, 0], [13.2, 13.0, .95, 1], [22.4, 13.6, .9, 2], [31, 12, 1.0, 0], [37.4, 8.4, 1.2, 1], [-19.5, 5, 1.4, 2], [47, 6.4, 1.4, 0]], cc = ['#bff6ee', '#ffc2ea', '#d6c4ff'];
    const ci = parca(cicekGeo(), boya({ isl: .1, yum: .08, u: { oIsil: U.oIsil }, desen: 'vec3 K=c; if(vU.x>3.5){ c=R(255.,226.,120.); duz=.9; } else if(vU.x>1.5){ c=mix(K*vec3(.72,.62,.86),K,smoothstep(.05,.8,vU.y)); duz=.45+.4*oIsil; } else c=R(58.,148.,142.);' }), 4, CI.length); CI.forEach((a, i) => { const y = yuk(a[0], a[1]); koy(ci, i, mat(a[0], y, a[1], 0, (i % 3 - 1) * .2, 0, a[2] * (i % 2 ? 1 : -1) * (i % 2 ? 1 : -1), a[2], a[2])); ci.setColorAt(i, C(cc[a[3]])); if (a[1] < 0) H.push({ x: a[0], y: y + .5 * a[2], z: a[1] + .2, b: 1.0 * a[2], r: cc[a[3]] }); }); G.add(ci); await nef();
    /* kirpiler */
    kirpiler.length = 0; [[1.25, 0], [.72, 2.0], [.66, 3.4]].forEach(a => kirpiler.push({ b: a[0], ge: a[1], ad: 0, kirp: 2 + 3 * rnd(), k: 1 }));
    kGov = parca(kirpiGeo(), boya({ isl: .25, yum: .06, desen: `float kr=c.r; if(vU.x>5.5){ vec2 q=p.xy-vec2(.35,.74); c=mix(R(196.,132.,122.),R(255.,176.,176.),1.-ks(.075,length(q))); } else if(vU.x>3.5){ c=R(66.,34.,74.); isl=1.; } else if(vU.x>1.5){ c=mix(R(110.,72.,128.),R(232.,196.,190.),smoothstep(.15,.95,vU.y)); c=mix(c,R(255.,236.,214.),ks(.86,vU.y)); }
      else { float s=ks(.0,.27+.07*sin(p.y*16.+p.z*7.)-p.x*-1.-.0); float yz=ks(.18+.05*sin(atan(p.z,p.y-.4)*9.),p.x); c=mix(R(120.,80.,132.),R(250.,216.,184.),yz); c=mix(c,R(255.,236.,212.),(1.-ks(.24,p.y+.03*sin(p.x*22.)))); vec2 e=vec2(p.x-.50,p.y-.50); float g=length(e/vec2(.074,.098*max(kr,.10))); float on=step(.05,abs(p.z)); c=mix(c,R(255.,150.,140.),.7*exp(-dot((p.xy-vec2(.52,.33))/.075,(p.xy-vec2(.52,.33))/.075))*on); c=mix(c,R(52.,26.,72.),(1.-ks(1.,g))*on); duz=max(duz,(1.-ks(1.,g))*on); float pa=max(1.-ks(.028,length(e-vec2(.014,.036))),1.-ks(.011,length(e-vec2(-.022,-.034))))*step(.5,kr); c=mix(c,vec3(1.),pa*on); duz=max(duz,pa*on);
        vec2 m=p.xy-vec2(.70,.265); c=mix(c,R(110.,56.,90.),(1.-ks(.011,abs(m.y-m.x*m.x*4.)))*step(abs(m.x),.10)*on); }` }), 3.6, 3); kAy = parca(birles([{ g: new THREE.SphereGeometry(.5, MV.pc ? 9 : 6, MV.pc ? 7 : 4), m: mat(.04, -.10, 0, 0, 0, 0, .26, .17, .20) }, { g: new THREE.CylinderGeometry(.085, .09, .22, 8), m: mat(0, .02, 0) }]), boya({ isl: .1, yum: .06, desen: 'c=R(226.,168.,150.);' }), 5, 12); for (let i = 0; i < 3; i++) kGov.setColorAt(i, C('#fff')); G.add(kGov, kAy);
    kFen = parca(birles([{ g: boru([[0, 0, 0], [-.06, .35, 0], [.05, .68, 0], [.28, .74, 0], [.36, .62, 0]], t => .028 * (1 - .4 * t), 12, 6), b: 0 }, { g: new THREE.SphereGeometry(.17, 14, 10), b: 1, m: mat(.36, .46, 0, 0, 0, 0, 1, 1.12, 1) }, { g: new THREE.ConeGeometry(.14, .12, 7), b: 0, m: mat(.36, .655, 0) }]), boya({ isl: .5, desen: `if(vU.x<1.5) c=R(70.,170.,140.); else { float a=abs(fract(atan(p.z,p.x-.36)*1.11)-.5); c=mix(R(255.,240.,160.),R(255.,176.,84.),1.-ks(.06,a)); duz=.9; }` }), 5); G.add(kFen);
    G.add(sisYap()); H.push({ x: 0, y: -50, z: 0, b: 1.3, r: '#ffc060' }); iK = H.length - 1; isikAg = isikYap(H, MV.pc ? 28 : 20); G.add(isikAg);
    G.userData.birak = birak; aktif = true; vakt = 0; isH = 0; guncelle(0, 0); return G;
  }
  let isikAg, iK = 0;
  const yay = (o, a, v, h, k, c, dt) => { o[v] += ((h - o[a]) * k - o[v] * c) * dt; o[a] += o[v] * dt; };

  /* kirpilerin yolu: gölün önünde yayvan tur; ara sıra durup koklarlar */
  const yolX = s => 6.2 + 2.7 * Math.cos(s), yolZ = s => -6.0 + 1.25 * Math.sin(s);
  let kYol = 0, kHiz = 0, kDur = 4;
  function kirpiYurut(dt, t) {
    kDur -= dt; if (kDur < -2.6) kDur = 6 + 5 * rnd(); const h = kDur > 0 ? .21 : 0; kHiz += (h - kHiz) * (1 - Math.exp(-4 * dt)); kYol += kHiz * dt;
    for (let i = 0; i < 3; i++) {
      const k = kirpiler[i], s = kYol - k.ge * .27, x = yolX(s), z = yolZ(s), dx = -2.7 * Math.sin(s), dz = 1.25 * Math.cos(s), hiz = kHiz * Math.hypot(dx, dz), yg = MV.kis(kHiz / .2, 0, 1), b = k.b; k.ad += hiz * dt / (b * .30); // adım = gidilen yol: ayak kaymaz
      k.kirp -= dt; if (k.kirp < 0) k.kirp = 2 + 3.5 * rnd(); const g = k.kirp < .16 ? Math.abs(k.kirp - .08) / .08 : 1; kGov.instanceColor.array[i * 3] = g;
      const kok2 = (1 - yg) * Math.sin(t * 7 + i) * .035, sek = Math.abs(Math.sin(k.ad)) * .05 * yg, ry = Math.atan2(-dz, dx);
      m1.compose(v1.set(x, yuk(x, z), z), q1.setFromEuler(e1.set(0, ry, 0)), v2.set(b, b, b)); m2.compose(v1.set(0, .10 + sek, 0), q1.setFromEuler(e1.set(Math.sin(k.ad) * .06 * yg, 0, kok2 - (1 - yg) * .07)), v2.set(1 + .02 * Math.sin(t * 2.4 + i), 1 - .02 * Math.sin(t * 2.4 + i), 1)); 
      const mk = mK[i].copy(m1).multiply(m2); kGov.setMatrixAt(i, mk);
      for (let j = 0; j < 4; j++) { const f = k.ad + (j === 0 || j === 3 ? 0 : PI), ax = j < 2 ? .28 : -.36, az = j % 2 ? .20 : -.20, bs = Math.sin(f) > 0 ? 1 : 0; m2.compose(v1.set(ax + Math.cos(f) * .12 * yg, .12 + bs * Math.sin(f) * .10 * yg, az), q1.identity(), v2.set(1, 1, 1)); m2.premultiply(m1); kAy.setMatrixAt(i * 4 + j, m2); }
    }
    m2.compose(v1.set(-.12, .82, 0), q1.setFromEuler(e1.set(0, 0, .10 * Math.sin(t * 2.1) - .12 * MV.kis(kHiz * 4, 0, 1))), v2.set(1, 1, 1)); kFen.matrixAutoUpdate = false; kFen.matrix.copy(mK[0]).multiply(m2); kFen.matrixWorldNeedsUpdate = true;
    v1.set(.36, .46, 0).applyMatrix4(kFen.matrix); const A = isikAg.geometry.attributes.aA; A.array[iK * 4] = v1.x; A.array[iK * 4 + 1] = v1.y; A.array[iK * 4 + 2] = v1.z + .3; A.needsUpdate = true;
    kGov.instanceMatrix.needsUpdate = kAy.instanceMatrix.needsUpdate = kGov.instanceColor.needsUpdate = true;
  }
  const mK = [new M4(), new M4(), new M4()];

  function guncelle(dt, t) {
    if (!aktif || !kok) return; dt = Math.min(dt || 0, 1 / 30); vakt += dt; const T = U.oT.value = vakt, k = MV.ctx.kamera; k.updateMatrixWorld(); U.oKam.value.setFromMatrixPosition(k.matrixWorld);
    const e = k.matrixWorld.elements; U.oEgim.value = e[9] / Math.max(.1, e[10]); const tn = Math.tan(k.fov * PI / 360) / k.zoom; U.oEkran.value.set(tn * k.aspect, tn); // kameranın aşağı bakışı
    isH = Math.max(0, isH - dt * .55); U.oIsil.value += (Math.min(1, isH) - U.oIsil.value) * (1 - Math.exp(-7 * dt));
    for (let i = 0; i < MANTAR.length; i++) { const b = MANTAR[i], bu = Math.min(1, 3.2 / b.h); yay(b, 's', 'sv', .010 * Math.sin(T * 1.5 * (.5 + bu) + b.f), 150 * (.25 + bu), 9, dt); yay(b, 'e', 'ev', .018 * Math.sin(T * .7 + b.f), 60 * (.3 + bu), 5, dt);
      const s = MV.kis(1 + b.s, .7, 1.3), g = 1 / Math.sqrt(s); m1.compose(v1.set(b.x, b.y, b.z), q1.setFromEuler(e1.set(0, b.d * .12, -b.e)), v2.set(b.h * g, b.h * s, b.h * g)); koy(TUR[b.tur], b.i, m1); }
    for (let i = 0; i < FENER.length; i++) { const b = FENER[i], ot = b.t; yay(b, 't', 'tv', .030 * Math.sin(T * .8 + b.f), 50, 5, dt); if (dt) yay(b, 'a', 'av', -b.t * 1.4 - (b.t - ot) / dt * .5 + .07 * Math.sin(T * 1.25 + b.f), 20, 1.5, dt);
      m1.compose(v1.set(b.x, b.y, b.z), q1.setFromEuler(e1.set(0, b.yon > 0 ? -.25 : PI + .25, -b.t * b.yon)), v2.set(b.h, b.h, b.h)); koy(fSap, i, m1); v1.set(.31, .82, 0).applyMatrix4(m1); const o = b.h * .72; m1.compose(v1, q1.setFromEuler(e1.set(.10, 0, MV.kis(b.a, -1, 1))), v2.set(o, o, o)); koy(fCan, i, m1); }
    const yw = Math.atan2(e[8], e[10]); for (let i = 0; i < YAP.length; i++) { const b = YAP[i], w = Math.sin(T * .6 + b.f + b.x * .1); m1.compose(v1.set(b.x + w * .16, b.y + .08 * Math.sin(T * .8 + b.f), b.z), q1.setFromEuler(e1.set(0, yw, w * .022 + (b.f - 3) * .05)), v2.set(b.b, b.b, b.b)); koy(yap, i, m1); }
    for (let i = 0; i < EK.length; i++) { const b = EK[i]; m1.compose(v1.set(b[0], b[1], b[2]), q1.setFromEuler(e1.set(0, 0, .035 * Math.sin(T * .75 + b.f) + .02 * Math.sin(T * 1.3 + b.f * 2) + .05 * U.oIsil.value * Math.sin(T * 5 + b.f))), v2.set(b[3], b[3], b[3])); koy(salk, i, m1); }
    kirpiYurut(dt, T); kGov.visible = kAy.visible = kFen.visible = Math.abs((7.4 - k.position.x) * e[0] + (-7 - k.position.z) * e[2]) < -((7.4 - k.position.x) * e[8] + (-7 - k.position.z) * e[10]) * U.oEkran.value.x + 6; ele(k);
  }
  /* çarpınca yakındaki mantarlar yaylanır, çanlar sallanır, orman hafifçe parlar */
  function durt(x, g) { for (const b of MANTAR) { if (b.z < -30) continue; const u = b.x - x, k = g * Math.exp(-Math.abs(u) * .10); b.sv -= 1.3 * k; b.ev += (u < 0 ? -1 : 1) * .5 * k; } for (const b of FENER) { const u = b.x - x; b.av += (u < 0 ? -1 : 1) * 1.8 * g * Math.exp(-Math.abs(u) * .08); } isH = Math.min(1, isH + g * .35); }
  function birak() { aktif = false; ELE = []; ulu = ince = null; if (kok && kok.parent) kok.parent.remove(kok); kok = null; if (D) { D.forEach(o => { o.dispose && o.dispose(); if (o.isMaterial && MV.boyalar) { const i = MV.boyalar.indexOf(o); if (i >= 0) MV.boyalar.splice(i, 1); } }); D = null; } for (const k in cizgiler) delete cizgiler[k]; }
  MV.on('carp', v => { if (aktif) durt(v.x, MV.kis(v.siddet || .4, .1, 1)); }); MV.on('pop', () => { if (aktif) isH = 1; }); MV.on('kurtuldu', () => { if (aktif) { isH = 2.6; durt(15, 1); } });

  yer.orman = { kur, guncelle, birak, isik: { ortam: C('#e2e8ff'), gok: C('#4654b2'), zemin: C('#76c4a0'), gece: true } };
})();
