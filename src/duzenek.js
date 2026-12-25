/* Düzenekler (mantar, rüzgâr bulutu, ip, salıncak, tahterevalli, kapı + düğme, portal, buz pisti), yıldız, arkadaş baloncuğu, iniş şemsiyesi. Yalnız görünüş ve canlandırma; fizik motorda. Sahibi: efekt ajanı.
   MV.duzenek.yap(t, veri) → {grup (dünya konumunda), guncelle(dt,t), birak(), …}  ayrıntı: istek/motor.md. Kaynaklar paylaşılır ve havuzludur: dispose ETME, birak() çağır. */
(function () {
  'use strict';
  const AZ = !MV.pc, PI = Math.PI, IKI = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), kis = (x, a, b) => x < a ? a : x > b ? b : x;
  /* bağ renkleri (kapı, düğme, portal çifti): [ana, koyu, açık] */
  const RENK = [['#ff5a78', '#c42a63', '#ffc0cb'], ['#3fc2ff', '#1f73d6', '#c4f0ff'], ['#ffc93a', '#f08a1e', '#fff2b0'], ['#6ad95a', '#23a05c', '#d6ffb0'], ['#b277ff', '#7340d6', '#e8d0ff'], ['#ff9440', '#dd5526', '#ffdcae']];
  const OLCU = { mantar: { w: 2.4 }, ruzgar: { w: 8, h: 4, a: 90 }, salincak: { boy: 4, w: 4, h: .45 }, tahterevalli: { w: 7, h: .45 }, kapi: { w: .7, h: 4 }, dugme: { a: 180, r: .8 }, portal: { r: 1.6, a: 0, a2: 0, renk: 4 }, buzpist: { w: 6, h: .5 }, ip: { boy: 3 } }; // fizik.js ile aynı
  /* bağ rengi: renk verilmemişse id'den (aynı id = aynı renk) */
  const renkNo = v => (v.renk !== undefined ? v.renk : typeof v.id === 'number' ? v.id : v.id ? String(v.id).charCodeAt(0) + String(v.id).length + 4 : 0) % 6;
  const C = h => new THREE.Color(h), U = o => { const u = {}; for (const k in o) u[k] = { value: typeof o[k] === 'string' ? C(o[k]) : o[k] }; return u; };

  /* ---------- geometri ----------
     Her nesne tek ağ + tek çizgi: parçalar birleşir, parça no'su uv.x'in tam kısmında durur (desen içinde `id`, kesri `a`, boyu `b`). */
  function birles(L) {
    const P = [], N = [], D = [], T = [], I = []; for (const [id, g, m] of L) {
      if (m) g.applyMatrix4(m); if (!g.attributes.dn) MV.yumusakN(g); const p = g.attributes.position, n = g.attributes.normal, d = g.attributes.dn, u = g.attributes.uv, b = P.length / 3;
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); D.push(d.getX(i), d.getY(i), d.getZ(i)); T.push(id + kis(u ? u.getX(i) : 0, 0, 1) * .98 + .01, u ? u.getY(i) : 0); }
      const x = g.index; for (let i = 0, k = x ? x.count : p.count; i < k; i++) I.push(b + (x ? x.getX(i) : i)); }
    const g = new THREE.BufferGeometry(), F = (a, c) => new THREE.Float32BufferAttribute(a, c); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('dn', F(D, 3)); g.setAttribute('uv', F(T, 2)); g.setIndex(I); g.computeBoundingSphere(); return g;
  }
  const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
  const torna = (N, k = 36) => new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), k);
  const egri = (N, n) => new THREE.SplineCurve(N.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(n).map(p => [p.x, p.y]);
  /* köşesi yuvarlak kutu; e: elle yontulmuş gibi hafif eğrilik */
  function kutu(w, h, d, r = .12, e = 0, n = 5) { if (AZ) n = 3;
    const g = new THREE.BoxGeometry(1, 1, 1, n * 2, n * 2, n * 2), p = g.attributes.position, nr = g.attributes.normal, hx = w / 2, hy = h / 2, hz = d / 2, v = V(), k = V(); r = Math.min(r, hx, hy, hz);
    const dag = t => { const s = Math.sign(t), a = Math.abs(t) * 2; return s * (a > .999 ? 1 : a * .985); };
    for (let i = 0; i < p.count; i++) { // düzgün bölünmüş yüz: iç kısım seyrek, kenar sık
      const f = (t, H) => { const a = Math.abs(t) * 2, ic = (H - r) / H, q = a < .6 ? a / .6 * ic : ic + (a - .6) / .4 * (1 - ic); return Math.sign(t) * q * H; };
      v.set(f(p.getX(i), hx), f(p.getY(i), hy), f(p.getZ(i), hz)); k.set(kis(v.x, r - hx, hx - r), kis(v.y, r - hy, hy - r), kis(v.z, r - hz, hz - r)); const u = v.clone().sub(k); if (u.lengthSq() > 1e-10) { u.normalize(); v.copy(k).addScaledVector(u, r); nr.setXYZ(i, u.x, u.y, u.z); }
      if (e) { v.y += Math.sin(v.x * 2.1 + 1) * e * .6; v.x += Math.sin(v.y * 2.7) * e * .5; } p.setXYZ(i, v.x, v.y, v.z);
    } return g;
  }
  const boru = (P, r, n = 20, k = 9, kapali) => { const e = new THREE.CatmullRomCurve3(P.map(p => V(...p)), !!kapali), f = typeof r === 'function' ? r : () => r, F = e.computeFrenetFrames(n, !!kapali); return MV.supur(n, k, t => e.getPointAt(kis(t, 0, 1)), f, f, t => { const i = Math.round(t * n); return { x: F.normals[i], y: F.binormals[i] }; }); };
  /* pofuduk tek gövde: topların yumuşak birleşiminin dış yüzü (iç içe geçmiş küre yok) */
  function pofuduk(T, k = .25, en = 56, boy = 34) {
    if (AZ) { en = Math.round(en * .62); boy = Math.round(boy * .62); } const g = new THREE.SphereGeometry(1, en, boy), p = g.attributes.position, v = V(), sd = (x, y, z) => { let d = 9; for (const [a, b, c, r] of T) { const e = Math.hypot(x - a, y - b, z - c) - r, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } return d; };
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let s = 0, son = .4; for (s = 0; s < 2.4; s += .04) if (sd(v.x * s, v.y * s, v.z * s) < 0) son = s; { let a = son, b = son + .04; for (let q = 0; q < 12; q++) { const o = (a + b) / 2; if (sd(v.x * o, v.y * o, v.z * o) < 0) a = o; else b = o; } son = a; } p.setXYZ(i, v.x * son, v.y * son, v.z * son); } dikme(g); return g;
  }
  function dikme(g) { // dikişte kopmayan düzgün dikme
    g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 4e3)).join(); let s = m.get(k); if (!s) m.set(k, s = [V(), []]); s[0].add(V(n.getX(i), n.getY(i), n.getZ(i))); s[1].push(i); } m.forEach(s => { s[0].normalize(); s[1].forEach(i => n.setXYZ(i, s[0].x, s[0].y, s[0].z)); });
  }
  const AH = `
  vec3 ahsap(vec2 q,vec3 a,vec3 b,float px){ float n=gr(vec2(q.x*.9,q.y*6.)), m=gr(vec2(q.x*.7+9.,q.y*2.2)); vec3 c=mix(a,b,ks(.52,n)*.55); c=mix(c,a*1.10,ks(.70,m)*.5);
    float y=q.y*5.+m*2.2, l=abs(fract(y)-.5), kal=.05*ks(.38,gr(vec2(q.x*1.3+floor(y)*7.,floor(y)))); return mix(c,b*.52,(1.-smoothstep(kal,kal+.05,l))*step(.001,kal)*.8); }
  float yil(vec2 p,float r){ const vec2 a=vec2(.809017,-.587785),b=vec2(-.809017,-.587785); p.x=abs(p.x); p-=2.*max(dot(a,p),0.)*a; p-=2.*max(dot(b,p),0.)*b; p.x=abs(p.x); p.y-=r; vec2 ba=.56*vec2(-a.y,a.x)-vec2(0.,1.); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
  float yk(float d){ return 1.-ks(0.,d); }
  const vec3 MUR=vec3(.0242,.0075,.0513);
  `;
  const ID = 'float id=floor(vU.x), a=(fract(vU.x)-.01)/.98, b=vU.y;';

  /* ---------- havuz ---------- */
  const havuz = {}, gorev = new Map();                                // aynı düzenek bölümler arasında yeniden kullanılır
  const sakla = (ad, f) => { let g = gorev.get(ad); if (!g) gorev.set(ad, g = f()); return g; };
  function cisim(g, m, kalin) { if (AZ) MV.hiz.cisim(g, { oran: .5, sinir: 3e-6 }); const o = new THREE.Group(), a = new THREE.Mesh(g, m), k = new THREE.Mesh(MV.sadeGeo(g, .5), MV.konturP(kalin || 7)); o.add(a, k); o.ag = a; return o; }
  const YAP = {}, KUR = {};
  function yap(t, veri) {
    { const q = MV.oyun && MV.oyun.v; if (q && q.biyom) dunyaBiyom = q.biyom; } // `bolum` olayı düzenek kurulduktan sonra gelir: renk önceki dünyadan kalmasın
    const v = Object.assign({}, OLCU[t], veri); if (t === 'mantar' && !v.h) v.h = v.w * .7; if (t === 'kapi' || t === 'dugme') v.renk = renkNo(v); if (t === 'ip' && v.direk === undefined) v.direk = dunyaBiyom === 'gok' ? 'bulut' : 'sag'; const anahtar = t + (YAP[t].anahtar ? YAP[t].anahtar(v) : ''), H = havuz[anahtar] || (havuz[anahtar] = []); let n = H.pop();
    if (!n) { n = YAP[t](v); n.t = t; n.birak = () => { if (n.grup.parent) n.grup.parent.remove(n.grup); if (n.dolu) { n.dolu = false; H.push(n); } }; }
    n.dolu = true; n.grup.visible = true; n.grup.scale.setScalar(1); /* kavuşmada motor küçültüp gizler: havuzdan görünmez çıkmasın */ if (n.sifirla) n.sifirla(v); if (t === 'ip') { if (n.kapi) { n.grup.remove(n.kapi); n.kapi = null; } if (v.direk === false && (n.kapi = vincKapisi(v))) n.grup.add(n.kapi); } return n;
  }
  /* yay: çarpınca ezilip esneyen değer (0'da durur) */
  function Yay(k, s) { this.x = 0; this.v = 0; this.k = k; this.s = s; } Yay.prototype.git = function (dt) { let n = Math.ceil(dt / .008); const h = dt / (n || 1); while (n-- > 0) { this.v += (-this.k * this.x - this.s * this.v) * h; this.x += this.v * h; } return this.x; };

  /* ---------- MANTAR ---------- */
  const MRENK = { cayir: ['#ff4d5e', '#c9264f', '#fff4dc'], kumsal: ['#ff8a4c', '#dd4f3a', '#fff0d2'], kar: ['#4fb4ff', '#2a6fdc', '#f4fbff'], seker: ['#ff6fb8', '#d63a92', '#fff3fb'], orman: ['#8a6bff', '#5636cf', '#9dffe9'], gok: ['#ffb02e', '#ee7424', '#fffbe0'] };
  function mantarGeo() { // birim: en 1, boy .607 (2.8 × 1.7)
    const H = .607, sap = torna(egri([[.001, 0], [.21, 0], [.245, .03], [.19, .12], [.165, .24], [.19, .33], [.2, .36]], 18), 30), etek = torna([[.17, .25], [.215, .225], [.262, .18], [.268, .168], [.25, .172], [.2, .2], [.17, .21]], 30);
    const ust = egri([[.5, .30], [.507, .335], [.485, .40], [.40, .505], [.25, .582], [.10, .604], [.001, H]], 26), alt = egri([[.12, .345], [.28, .325], [.43, .288], [.478, .276], [.5, .30]], 14);
    const L = [[0, sap], [1, etek], [2, torna(alt, 48)], [3, torna(ust, 48)]]; return birles(L);
  }
  const BENEK = [[0, 1, .12, .20], [.62, .66, .42, .17], [-.60, .62, .50, .19], [.10, .46, .88, .16], [-.93, .30, .12, .14], [.92, .26, .28, .15], [-.42, .22, .88, .11], [.55, .22, .80, .10], [.30, .80, -.52, .17], [-.45, .60, -.66, .18]];
  YAP.mantar = v => {
    const c = MRENK[v.biyom || dunyaBiyom] || MRENK.cayir, B = BENEK.map(([x, y, z, r]) => { const l = Math.hypot(x, y, z); return `{ vec3 q=normalize(vec3(${(x / l).toFixed(3)},${(y / l).toFixed(3)},${(z / l).toFixed(3)})); float e=acos(clamp(dot(n0,q),-1.,1.))/${r.toFixed(3)}; bd=min(bd,e+.10*sin(atan(dot(n0,cross(q,vec3(0,0,1))),dot(n0,vec3(0,1,0)))*3.)); }`; }).join('');
    const m = sakla('mantar' + c[0], () => MV.boya({ isl: .75, bas: AH, u: U({ uA: c[0], uB: c[1], uC: c[2] }), desen: `${ID}
      vec3 kr=R(255.,240.,212.), kk=R(232.,190.,160.);
      if(id<.5){ c=mix(kk,kr,ks(.10,b)); float l=abs(fract(a*16.+gr(vec2(a*20.,b*3.)))-.5); c=mix(c,kk*.82,(1.-ks(.07,l))*ks(.5,gr(vec2(floor(a*16.),b*5.)))*.7); c=mix(c,kk*.9,1.-ks(.05,p.y)); isl=.15; }
      else if(id<1.5){ c=mix(kr,R(255.,214.,186.),step(.5,fract(a*18.))); isl=.2; }
      else if(id<2.5){ float l=abs(fract(a*34.)-.5); c=mix(R(255.,222.,196.),R(214.,142.,140.),1.-ks(.17,l)); c=mix(c,uB*.8,ks(.88,b)); isl=0.; }
      else if(id<3.5){ vec3 n0=normalize(vec3(p.x,(p.y-.24)*1.35,p.z)); float bd=9.; ${B}
        c=mix(uB,uA,smoothstep(.26,.44,p.y)); c=mix(c,min(uA*1.15+.05,1.),ks(.62,gr(p.xz*9.))*.35); c=mix(c,uB*.72,1.-ks(1.12,bd)); c=mix(c,uC,1.-ks(1.,bd)); c=mix(c,uC*vec3(.90,.80,.84),(1.-ks(1.,bd))*ks(.86,bd)); }
      else { c=mix(R(38.,150.,70.),R(150.,226.,76.),b); isl=.1; }` })), o = cisim(sakla('mantarG', mantarGeo), m, 7), g = new THREE.Group(), y = new Yay(420, 13); g.add(o); let sal = 0, faz = 0, yan = 0, sap = null;
    /* yan duran mantar: sapı kıvrılıp yere iner, gövde kameraya yandan döner; şapkanın altı ve sapı görünür (yumurta sanılmasın) */
    const sapYap = v => { const a = v.a * PI / 180, k = Math.sign(yan), w = v.w, y0 = v.y - Math.cos(a) * v.h / 2, V3 = (x, y) => new THREE.Vector3(x, y, 0), e = new THREE.CatmullRomCurve3([V3(-Math.sin(a) * .17 * w, Math.cos(a) * .17 * w), V3(-Math.sin(a) * .03 * w, Math.cos(a) * .03 * w), V3(.125 * k * w, -y0 * .42), V3(.15 * k * w, -y0)]), ka = t => w * (.205 + .05 * Math.exp(-Math.pow((t - .30) / .16, 2)) - .05 * Math.exp(-Math.pow((t - .72) / .2, 2)) + .02 * t * t), geo = MV.supur(26, 24, t => e.getPoint(t), ka, ka, t => { const T = e.getTangent(t); return { x: new THREE.Vector3(0, 0, 1), y: new THREE.Vector3(-T.y, T.x, 0) }; }), U0 = geo.attributes.uv; for (let i = 0; i < U0.count; i++) U0.setX(i, .01 + .98 * U0.getX(i)); return cisim(geo, m, 7); };
    return { grup: g, sifirla(v) { const a = (v.a || 0) * PI / 180; g.position.set((v.x || 0) + Math.sin(a) * v.h / 2, (v.y || 0) - Math.cos(a) * v.h / 2, 0); /* fizikteki gibi ortasından döner */ g.rotation.set(0, 0, a); yan = Math.abs(a) > .7 ? Math.sign(a) : 0; if (sap) { g.remove(sap); sap = null; } if (yan) { sap = sapYap(v); sap.rotation.z = -a; g.add(sap); } this.w = v.w; this.h = v.h / .607; faz = (v.x || 0) * 1.7; y.x = y.v = 0; },
      vur(s) { y.v = -6.5 * (.55 + .45 * (s === undefined ? 1 : s)); sal = .1; },
      guncelle(dt, t) { if (yan) g.rotation.y = -MV.kamera.k.a - .42 * yan; const k = kis(y.git(dt), -.42, .32), nef = Math.sin(t * 1.9 + faz) * .012; sal *= Math.exp(-3 * dt); o.scale.set(this.w * (1 - k * .55 - nef), this.h * (1 + k + nef), this.w * .92 * (1 - k * .55 - nef)); o.rotation.z = Math.sin(t * 14) * sal + Math.sin(t * .9 + faz) * .012; } };
  };
  let dunyaBiyom = 'cayir'; MV.on('bolum', v => { dunyaBiyom = v.biyom || dunyaBiyom; }); YAP.mantar.anahtar = v => MRENK[v.biyom || dunyaBiyom] ? v.biyom || dunyaBiyom : 'cayir';

  /* ---------- RÜZGÂR: yanaklarını şişirip üfleyen bulut + kıvrılan esinti çizgileri ---------- */
  const bulutGeo = () => { const g = birles([[0, pofuduk([[0, 0, .06, .74], [-.74, .16, -.10, .37], [.76, .10, -.10, .36], [-.40, .60, -.12, .37], [.10, .74, -.14, .40], [.54, .52, -.14, .34], [-.98, -.20, -.14, .30], [1.0, -.24, -.14, .28], [-.62, -.44, -.06, .33], [-.12, -.62, -.04, .33], [.40, -.54, -.05, .33], [.76, -.44, -.1, .26], [-.46, -.24, .48, .30], [.46, -.24, .48, .30]], .06, 110, 64)]]); return g; };
  YAP.ruzgar = v => {
    const uK = { value: 0 }, uZ = { value: 0 }, m = MV.boya({ isl: .12, yum: .05, bas: AH, u: { uK, uZ }, desen: `${ID}
      if(id<.5){ c=mix(R(206.,214.,250.),R(255.,255.,255.),smoothstep(-.75,.05,p.y)); vec2 q=vec2(abs(p.x),p.y); { float y=length(p-vec3(sign(p.x)*.47,-.23,.56)); c=mix(c,R(255.,222.,230.),1.-ks(.345,y)); c=mix(c,R(255.,184.,204.),1.-ks(.265,y)); c=mix(c,vec3(1.),(1.-ks(.055,length(p.xy-vec2(sign(p.x)*.47-.10,-.10))))*step(.4,p.z)*.8); }
        if(p.z>0.){ vec2 e=(q-vec2(.285,.20))/vec2(.175,.235*max(uK,.06)); float d=length(e)-1.; 
          if(uK>.12){ c=mix(c,MUR,1.-ks(.20,d)); c=mix(c,vec3(1.),1.-ks(0.,d)); vec2 i=(p.xy-vec2(sign(p.x)*.27,.17))/vec2(.125,.17); float id2=length(i)-1.; float ic=(1.-ks(0.,d))*(1.-ks(0.,id2)); c=mix(c,mix(R(60.,140.,255.),R(28.,58.,170.),smoothstep(-.6,.6,i.y)),ic); c=mix(c,MUR,ic*(1.-ks(.52,length(i)))); c=mix(c,vec3(1.),(1.-ks(0.,d))*(1.-ks(.36,length(i-vec2(-.30,.42))))); c=mix(c,vec3(1.),(1.-ks(0.,d))*(1.-ks(.17,length(i-vec2(.36,-.40))))); }
          else { float y=abs(p.y-(.15+.9*(q.x-.285)*(q.x-.285)))-.022; c=mix(c,MUR,(1.-ks(0.,y))*(1.-ks(.16,abs(q.x-.285)))); }
          { vec2 g=(p.xy-vec2(0.,-.30))/vec2(.078,.088*(1.+.10*sin(uZ*9.))); float l=length(g)-1.; c=mix(c,R(246.,122.,150.),1.-ks(.52,l)); c=mix(c,MUR,1.-ks(.16,l)); c=mix(c,R(112.,30.,74.),1.-ks(-.10,l)); c=mix(c,R(236.,104.,130.),(1.-ks(-.10,l))*(1.-ks(.62,length((g-vec2(0.,-.78))*vec2(.8,1.)))));
            float bz=abs(length(vec2(q.x-.02,p.y+.30))-.175)-.011; c=mix(c,MUR,(1.-ks(0.,bz))*(1.-ks(.075,abs(p.y+.30)))*.75); }
          float ks2=abs(p.y-(.53-.9*(q.x-.29)*(q.x-.29)-.10*(q.x-.27)))-.026; c=mix(c,MUR,(1.-ks(0.,ks2))*(1.-ks(.12,abs(q.x-.27)))); } }
      else if(id<1.5){ c=mix(R(255.,150.,176.),R(255.,206.,214.),ks(.36,length(vec2(p.x-sign(p.x)*.5,p.y+.16))*1.6)); isl=.55; }
      else { float d=length(vec2(p.x,p.y+.27)); c=mix(R(120.,30.,78.),R(255.,128.,150.),ks(.085,d)); isl=.4; }` });
    const o = cisim(sakla('bulutG', bulutGeo), m, 7), g = new THREE.Group(), ic = new THREE.Group(); ic.add(o); g.add(ic);
    const em = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uB: { value: new THREE.Vector2(6, 3) }, uG: { value: 1 }, uM: { value: 0 } }, vertexShader: 'varying vec2 vU; uniform vec2 uB; void main(){ vU=vec2(uv.x*(uB.x+1.7)-1.1,(uv.y-.5)*(uB.y+1.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vU; uniform float uT,uG,uM; uniform vec2 uB; float hs(float n){ return fract(sin(n*91.7)*437.58); }
      void main(){ float px=length(vec2(dFdx(vU.x),dFdy(vU.x)))+1e-5, d=9., yk=smoothstep(-.9,1.9,vU.x), ya=mix(.10,1.,yk), vy=(vU.y-uM*(1.-yk))/ya; const float N=9.;
        for(int i=0;i<9;i++){ float f=float(i), hz=.42+.22*hs(f+2.), z=uT*hz+hs(f*3.+1.), n=floor(z), u=fract(z), y=(f+.5)/N*uB.y-uB.y*.5+(hs(f+n*7.)-.5)*uB.y*.12, L=uB.x*(.34+.26*hs(f+5.)), bas=u*(uB.x+L*1.6)-L*.3, r=.20+.20*hs(f+n); float yon=mod(f,2.)<.5?1.:-1.;
          float dal=y+sin(vU.x*1.35+f*2.+uT*.6)*.13, k=(bas-vU.x)/L; float kal=(.040+.034*sin(3.14159*clamp(k,0.,1.)))*sqrt(clamp(1.-k,0.,1.))-.05*smoothstep(.80,1.,k); if(k>0.&&k<1.&&vU.x<uB.x+.4) d=min(d,abs(vy-dal)*ya-kal);
          float yb=y+sin(bas*1.35+f*2.+uT*.6)*.13; vec2 q=vec2(vU.x,vy)-vec2(bas,yb+r*yon); q.y*=yon; float an=atan(q.x,-q.y), ac=mod(an+6.28318,6.28318); float kv=smoothstep(.12,.4,u)*(1.-smoothstep(.72,.95,u)); if(ac<4.5*kv&&bas<uB.x) d=min(d,abs(length(q)-r*(1.-.10*ac/4.5))-.040*(1.-ac/(4.5*kv))+.05*smoothstep(.8,1.,ac/(4.5*kv))); }
        float ken=smoothstep(-.6,.35,vU.x)*(1.-smoothstep(uB.x-.5,uB.x+.4,vU.x)), ic=clamp(.5-d/px,0.,1.), dis=clamp(.5-(d-.045)/px,0.,1.); float A=dis*ken*uG; if(A<.01) discard; gl_FragColor=vec4(mix(vec3(.10,.13,.42),vec3(1.),ic),A*mix(.62,.95,ic));
        #include <colorspace_fragment>
        }` }), es = new THREE.Mesh(sakla('duzlem', () => new THREE.PlaneGeometry(1, 1)), em); es.renderOrder = 26; g.add(es); let guc = 1, hed = 1, aci = 0, kirp = 2, bx = 0, by = 0, bz = 0;
    return { grup: g, sifirla(v) { aci = (v.a || 0) * PI / 180; g.position.set(v.x || 0, v.y || 0, 0); const cx = Math.cos(aci), sy = Math.sin(aci); this.o = kis(v.h * .42, .95, 1.5); bx = -cx * (v.w / 2 + this.o * .95); by = -sy * (v.w / 2 + this.o * .95); { const y = (v.y || 0) + by, en = this.o * .78; bz = 0; if (y < en) { by += en - y; bz = -1.7; } } es.rotation.z = aci; es.position.set(-cx * .25, -sy * .25, .7); es.scale.set(v.w + 1.7, v.h + 1, 1); em.uniforms.uB.value.set(v.w, v.h); em.uniforms.uM.value = -cx * this.o * .34; guc = hed = 1; this.f = (v.x || 0) * .37; },
      guc(k) { hed = k; }, guncelle(dt, t) { guc = MV.yak(guc, hed, 5, dt); em.uniforms.uT.value += dt * (.35 + .65 * guc); em.uniforms.uG.value = guc; const n = Math.sin(t * 2.6 + this.f), ufle = 1 + .035 * n; uZ.value = t; kirp -= dt; if (kirp < -.16) kirp = 2.2 + (t * 7.3 % 1) * 2.4; const goz = guc > .4 ? .86 + .06 * n : 1; uK.value = MV.yak(uK.value, kirp < 0 ? 0 : goz, 26, dt);
        ic.position.set(bx + Math.cos(aci) * .05 * n, by + Math.sin(t * 1.3 + this.f) * .1, bz); ic.scale.set(this.o * ufle, this.o * (2 - ufle), this.o * ufle); ic.rotation.set(-Math.sin(aci) * .5, Math.cos(aci) * .66, Math.sin(t * 1.1 + this.f) * .04); } };
  };

  /* ---------- İP ---------- */
  const ipMal = () => sakla('ipM', () => MV.boya({ isl: 0, yum: .06, bas: AH, desen: `${ID} float s=fract(a*2.+b*3.2); c=mix(R(246.,206.,136.),R(206.,142.,78.),ks(.62,s)); c=mix(c,R(120.,70.,44.),1.-ks(.07,abs(s-.5)*2.)); if(id>.5) c=mix(c,R(255.,226.,160.),.3);` }));
  const IN = 22, IK = 7;
  function ipYap(r = .11, cift) { // cift: ikinci ip aynı ağda (salıncağın iki ipi tek çağrı); uçları her kare değişen ip: köşeler yerinde güncellenir
    const n1 = (IN + 1) * (IK + 1), n = n1 * (cift ? 2 : 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), D = new Float32Array(n * 3), T = new Float32Array(n * 2), I = []; for (let i = 0; i < IN; i++) for (let j = 0; j < IK; j++) { const a = i * (IK + 1) + j, b = a + IK + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } if (cift) for (let i = 0, k = I.length; i < k; i++) I.push(I[i] + n1);
    const g = new THREE.BufferGeometry(), A = (ad, d, k) => { const b = new THREE.BufferAttribute(d, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, b); }; A('position', P, 3); A('normal', N, 3); A('dn', D, 3); A('uv', T, 2); g.setIndex(I); g.index.setUsage(THREE.DynamicDrawUsage);
    const o = cisim(g, ipMal(), 7); o.children.forEach(k => k.frustumCulled = false); let ex = 1e9, ey, ez, ew, es, ed, k0 = 0;
    return { o, koy2(A, B) { ex = 1e9; k0 = 0; this.koy(...A); ex = 1e9; k0 = n1; this.koy(...B); k0 = 0; }, koy(x1, y1, x2, y2, sark = 0, dal = 0) {
      if (Math.abs(ex - x1) + Math.abs(ey - y1) + Math.abs(ez - x2) + Math.abs(ew - y2) + Math.abs(es - sark) + Math.abs(ed - dal) < 1e-4) return; ex = x1; ey = y1; ez = x2; ew = y2; es = sark; ed = dal; const L = Math.hypot(x2 - x1, y2 - y1) || 1e-3;
      for (let i = 0; i <= IN; i++) { const t = i / IN, q = 4 * t * (1 - t), yx = -(y2 - y1) / L, yy = (x2 - x1) / L, w = Math.sin(t * PI * 2) * dal, x = x1 + (x2 - x1) * t + yx * w, y = y1 + (y2 - y1) * t - q * sark + yy * w; let tx = x2 - x1 + yx * dal * IKI * Math.cos(t * IKI), ty = y2 - y1 - 4 * (1 - 2 * t) * sark + yy * dal * IKI * Math.cos(t * IKI); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        for (let j = 0; j <= IK; j++) { const a = j / IK * IKI, ca = Math.cos(a), sa = Math.sin(a), k = k0 + i * (IK + 1) + j, nx = -ty * ca, ny = tx * ca; P[k * 3] = x + nx * r; P[k * 3 + 1] = y + ny * r; P[k * 3 + 2] = sa * r; N[k * 3] = nx; N[k * 3 + 1] = ny; N[k * 3 + 2] = sa; D[k * 3] = nx * .4; D[k * 3 + 1] = ny * .4; D[k * 3 + 2] = sa * .4; T[k * 2] = j / IK * .98 + .01; T[k * 2 + 1] = t * L; } }
      for (const k in g.attributes) g.attributes[k].needsUpdate = true; } };
  }
  const dugumGeo = () => birles([[1, new THREE.TorusGeometry(.17, .085, 9, 18), M(0, .06, 0, PI / 2 - .25, 0, .2)], [1, new THREE.TorusGeometry(.15, .08, 9, 18), M(0, -.06, 0, PI / 2 + .3, 0, -.2)]]);
  const AHR = { cayir: ['#e8a45c', '#a9652f'], kumsal: ['#e9bd86', '#a87246'], kar: ['#c98f62', '#855034'], seker: ['#ffb3d6', '#d96aa8'], orman: ['#8f78c8', '#574392'], gok: ['#e6d3ff', '#a78adf'] };
  const ahMal = () => { const c = AHR[dunyaBiyom] || AHR.cayir; return sakla('ah' + c[0], () => MV.boya({ isl: .22, bas: AH, u: U({ uA: c[0], uB: c[1] }), desen: `${ID}
    if(id<.5) c=ahsap(p.xy*vec2(1.,1.)+p.z*.3,uA,uB,px); else if(id<1.5) c=ahsap(p.yx+vec2(3.,p.z*.4),uA,uB,px);
    else if(id<2.5){ float r=length(p.xy-floor(p.xy)); c=mix(R(255.,214.,120.),R(222.,140.,50.),b); isl=.9; }
    else if(id<3.5){ float s=fract(b*5.+a); c=mix(R(246.,206.,136.),R(206.,142.,78.),ks(.6,s)); isl=0.; }
    else { c=mix(R(236.,230.,246.),R(184.,172.,212.),ks(.55,gr(p.xy*3.+p.z*4.))); isl=.25; }` })); };
  function direkGeo(H, yon) { // yük asılan vinç: kalın direk, kol, çapraz destek, sargı ipi, makara
    const kol = 2.3, L = [[1, kutu(.42, H + .5, .42, .12, .05), M(yon * kol, -H / 2 + .1, 0)], [0, kutu(kol + .9, .40, .40, .12, .04), M(yon * kol / 2, .22, .06)], [0, kutu(1.7, .26, .26, .09, .03), M(yon * (kol - .62), -.46, .02, 0, 0, -yon * .8)], [3, new THREE.TorusGeometry(.33, .075, 8, 20), M(yon * kol, .06, .03, PI / 2 + .12, .1, 0, 1, 1, 1)], [3, new THREE.TorusGeometry(.33, .075, 8, 20), M(yon * kol, .24, .03, PI / 2 - .1, 0, 0)], [2, torna(egri([[.001, -.10], [.19, -.10], [.25, -.07], [.17, 0], [.25, .07], [.19, .10], [.001, .10]], 16), 22), M(0, -.02, 1.36, PI / 2, 0, 0)], [0, kutu(.34, .34, 1.5, .1, .02), M(0, .06, .62)]];
    for (let i = 0; i < 5; i++) { const a = i / 5 * IKI; L.push([4, kutu(.36, .26, .3, .12), M(yon * kol + Math.cos(a) * .32, -H + .08, Math.sin(a) * .3, 0, a, 0)]); } return birles(L); }
  YAP.ip = v => {
    const g = new THREE.Group(), i1 = ipYap(), i2 = ipYap(), du = cisim(sakla('dugumG', dugumGeo), ipMal(), 6), ds = cisim(sakla('dugumG', dugumGeo), ipMal(), 6); g.add(i1.o, i2.o, du, ds); let dr = null; if (v.direk) { dr = v.direk === 'bulut' ? cisim(sakla('askiG', () => birles([[0, pofuduk([[0, .30, 0, .62], [-.62, .18, -.02, .44], [.64, .16, -.02, .42], [-.28, .62, -.05, .42], [.30, .66, -.05, .40], [-1.02, .06, -.05, .26], [1.04, .05, -.05, .25], [-.30, -.04, .05, .36], [.32, -.05, .05, .36]], .06, 80, 44)]])), sakla('askiM', () => MV.boya({ isl: .12, yum: .05, bas: AH, desen: 'c=mix(R(204.,210.,250.),vec3(1.),smoothstep(-.35,.35,p.y));' })), 7) : cisim(direkGeo(Math.max(1, v.y), v.direk === 'sol' ? -1 : 1), ahMal(), 7); g.add(dr); }
    let A = [0, 0, 0, 0], kop = 0, tit = 0; const koy = () => { du.position.set(A[0], A[1], 0); ds.position.set(A[2], A[3], 0); };
    return { grup: g, sifirla(v) { kop = 0; tit = 0; du.scale.setScalar(1); i2.o.visible = false; ds.visible = du.visible = i1.o.visible = true; A = [v.x, v.y, v.x2 === undefined ? v.x : v.x2, v.y2 === undefined ? v.y - v.boy : v.y2]; if (dr) dr.position.set(v.x, v.y, v.direk === 'bulut' ? 0 : -1.15); koy(); i1.koy(...A); this.y0 = A[3]; },
      uclar(x1, y1, x2, y2) { A[0] = x1; A[1] = y1; A[2] = x2; A[3] = y2; }, vur() { tit = .16; }, kop() { if (!kop) { kop = 1e-3; ds.visible = false; i2.o.visible = true; this.bx = A[2]; this.by = A[3]; } },
      guncelle(dt, t) { tit *= Math.exp(-5 * dt); if (!kop) { koy(); i1.koy(A[0], A[1], A[2], A[3], 0, tit * Math.sin(t * 34)); return; } kop += dt; // kopunca: üst parça savrulup toplanır, alt parça düşer
        const L = Math.hypot(this.bx - A[0], this.by - A[1]) * .5, s = L * (.62 + .38 * Math.exp(-kop * 7)), w = Math.sin(kop * 7) * .7 * Math.exp(-kop * 1.5); i1.koy(A[0], A[1], A[0] + Math.sin(w) * s, A[1] - Math.cos(w) * s, 0, .18 * Math.exp(-kop * 2.5) * Math.sin(kop * 22)); du.position.set(A[0], A[1], 0);
        const d = 9 * kop * kop, yer = Math.max(.12, this.by - d), k = Math.max(0, 1 - Math.max(0, kop - .9) * 2.5);
        if (!dr) { const e = Math.max(0, 1 - Math.max(0, kop - .35) * 2.2), y = Math.max(.12, A[1] - d); i1.o.visible = du.visible = e > 0; if (e > 0) { i1.koy(A[0], y, A[0] + Math.sin(w) * s * e, Math.max(.12, y - Math.cos(w) * s * e), 0, 0); du.position.set(A[0], y, 0); du.scale.setScalar(e); } } /* tutanı yoksa o da düşüp kaybolur */ if (k <= 0) i2.o.visible = false; else i2.koy(this.bx - L * .5 * k, Math.max(.12, this.by + L * .6 - d), this.bx + L * .4 * k, yer, 0, .16 * k); } };
  };
  YAP.ip.anahtar = v => (v.direk || '') + (v.direk ? v.y + dunyaBiyom : '');

  const biyomu = () => dunyaBiyom;

  /* ---------- SALINCAK ---------- */
  const oturakGeo = (w, h) => { const L = [[0, kutu(w, h, 1.05, .13, .03, 6)]]; for (const s of [-1, 1]) { L.push([3, new THREE.TorusGeometry(h * .62, .075, 8, 18), M(s * w * .43, 0, .30, 0, PI / 2, 0, 1.25, 1, 1)]); L.push([2, new THREE.SphereGeometry(.10, 12, 8), M(s * w * .30, 0, .53, 0, 0, 0, 1, 1, .6)]); } return birles(L); };
  /* lunapark kapısı: iki çizgili ayak, boyalı kiriş, yıldızlı köşe yelpazesi, altta flama dizisi, üstte bayraklar. Kökü kirişin ortası.
     o: {A, B ayak x'leri, zA, zB, ka ayak kalınlığı, H zemine iniş, w, h, d kiriş, kose yelpaze boyu, flama, bayrak: [x…], kule: baş kutusunun boyu (0: yalnız top)} */
  const LUNA = { cayir: ['#ff7a6e', '#4cb8c4'], kumsal: ['#ff7f78', '#35b5c0'], kar: ['#f0647e', '#5b8fe0'], seker: ['#ff86b8', '#8a7be0'], orman: ['#a884f0', '#3fa79c'], gok: ['#ff94a6', '#8f8be8'] };
  const lunaMal = biyom => { const c = LUNA[biyom] || LUNA.cayir; return sakla('luna' + c[0], () => MV.boya({ isl: .3, bas: AH, u: U({ uA: c[0], uB: c[1] }), desen: `${ID}
    float gn=gr(vec2(p.x*.9+p.z,p.y*.9)), gi=gr(p.xy*vec2(5.,5.)+p.z*2.);
    if(id<.5){ c=mix(uB,uB*.80,ks(.55,gn)*.6); c=mix(c,uB*1.18+.03,ks(.70,gi)*.35); }
    else if(id<1.5){ float s=abs(fract((p.y+p.x*.55+p.z*.3)*.52)-.5)*4.-1.; vec3 kr=mix(R(255.,248.,232.),R(246.,226.,204.),ks(.52,gn)); vec3 kz=mix(uA,uA*vec3(.86,.78,.86),ks(.52,gn)); c=mix(kr,kz,ks(0.,s)); c=mix(c,uA*.55,(1.-ks(.05,abs(s)))*.55); c=mix(c,c*1.05+.02,ks(.72,gi)*.6); }
    else if(id<2.5){ c=mix(R(255.,222.,110.),R(240.,160.,54.),ks(.5,gn)); isl=.9; }
    else if(id<3.5){ c=mix(uA,uA*.84,ks(.55,gn)*.7); vec2 q=vec2(a,b)*2.-1.; float d=yil(q,.52); c=mix(c,R(255.,250.,232.),yk(d-.10)); c=mix(c,mix(R(255.,222.,96.),R(248.,176.,52.),ks(0.,-q.y-.1)),yk(d)); }
    else if(id>9.5){ c=mix(uA,uA*.86,ks(.55,gn)*.7); vec2 q=(vec2(a,b)-vec2(.24,.74))/.20; float d=yil(q,.62); c=mix(c,R(255.,250.,232.),yk(d-.13)); c=mix(c,mix(R(255.,222.,96.),R(248.,176.,52.),ks(0.,-q.y-.1)),yk(d)); }
    else if(id<4.5){ c=mix(R(255.,244.,222.),R(232.,206.,190.),ks(.5,gn)); }
    else { vec3 k=id<5.5?R(255.,98.,128.):id<6.5?R(255.,206.,70.):id<7.5?R(80.,196.,240.):id<8.5?R(126.,214.,104.):R(180.,132.,248.); c=mix(k,k*.80,ks(.55,gn)*.6); c=mix(c,vec3(1.),(1.-ks(.09,abs(b-.80)))*.8); }` })); };
  const levhaG = (N, d, uv) => { const s = new THREE.Shape(); N.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const q = uv(p.getX(i), p.getY(i)); u.setXY(i, q[0], q[1]); } return g; };
  function lunaGeo(o) {
    const L = [[0, kutu(o.w, o.h, o.d, o.h * .3, .02), M((o.A + o.B) / 2, 0, 0)]], on = o.d / 2, ort = (o.A + o.B) / 2;
    for (const y of [-1, 1]) L.push([2, kutu(o.w + .06, o.h * .16, o.d + .06, .05), M(ort, y * o.h * .42, 0)]); // altın şerit
    for (const [x, z, s] of [[o.A, o.zA, 1], [o.B, o.zB, -1]]) {
      const k = o.ka, kd = z ? k : Math.max(k, o.kd || k); L.push([1, kutu(k, o.H, kd, k * .22, .02, 6), M(x, -o.H / 2, z)], [4, kutu(k * 1.55, k * .55, kd * 1.35, k * .2), M(x, -o.H + k * .27, z)], [2, kutu(k * 1.22, k * .20, kd * 1.12, .05), M(x, -o.H + k * .66, z)], [2, kutu(k * 1.2, k * .2, kd * 1.1, .05), M(x, -o.h / 2 - o.kose - k * .1, z)]);
      const n = 14, K = o.kose, N = [[0, 0], [K, 0]]; for (let i = 1; i < n; i++) { const a = i / n * PI / 2; N.push([K - Math.sin(a) * K * .80, -K + Math.cos(a) * K * .80 + Math.pow(1 - i / n, 2) * K * .20]); } N.push([0, -K]); // yelpaze köşe
      const g = levhaG(N.map(q => [q[0] * s, q[1]]), z ? .3 : o.d * .92, (X, Y) => [X * s / K, 1 + Y / K]); if (s < 0) { const q = g.index; if (q) for (let i = 0; i < q.count; i += 3) { const e = q.getX(i); q.setX(i, q.getX(i + 1)); q.setX(i + 1, e); } } { const p = g.attributes.position, u = g.attributes.normal; for (let i = 0; i < p.count; i++) if (Math.abs(u.getZ(i)) < .5 && u.getX(i) * s > .02 && u.getY(i) < -.02) { const a = s * K - p.getX(i), b = -K - p.getY(i), l = Math.hypot(a, b) || 1; u.setXYZ(i, a / l, b / l, 0); } } L.push([10, g, M(x + s * k * .3, -o.h * .4, z)]); // iç kavis yumuşak gölgelensin
      const q = o.kule; if (q) { L.push([3, kutu(q, q, q, q * .16, .02, 6), M(x, o.h / 2 + q / 2 - .02, z)], [4, kutu(q * 1.18, q * .16, q * 1.18, .08), M(x, o.h / 2 + q, z)], [0, torna(egri([[q * .56, 0], [q * .50, q * .18], [q * .28, q * .36], [.001, q * .42]], 10), 20), M(x, o.h / 2 + q * 1.06, z)], [2, new THREE.SphereGeometry(q * .13, 14, 10), M(x, o.h / 2 + q * 1.54, z)]); }
      else L.push([2, new THREE.SphereGeometry(k * .62, 16, 11), M(x, o.h / 2 + k * .42, z)]);
    }
    { const f = o.flama, a = o.A + o.ka * .5, b = o.B - o.ka * .5, n = Math.round((b - a) / (f * 1.12)), P = []; for (let i = 0; i <= n * 3; i++) { const t = i / (n * 3); P.push([a + (b - a) * t, -o.h * .5 - Math.abs(Math.sin(t * PI * o.kat)) * f * .55 + .02, on + .06]); } // flama dizisi: kirişin önünde kemer kemer sarkar
      L.push([4, boru(P, .035, n * 3, 5)]); for (let i = 0; i < n; i++) { const t = (i + .5) / n, y = -o.h * .5 - Math.abs(Math.sin(t * PI * o.kat)) * f * .55; L.push([5 + i % 5, levhaG([[-f * .44, 0], [f * .44, 0], [f * .06, -f * .92], [-f * .06, -f * .92]], .05, (X, Y) => [.5, 1 + Y / f]), M(a + (b - a) * t, y, on + .10, 0, 0, Math.cos(t * PI * o.kat) * (Math.sin(t * PI * o.kat) > 0 ? -.16 : .16))]); } }
    (o.bayrak || []).forEach((x, i) => { const b = o.bb; L.push([4, boru([[0, 0, 0], [0, b * .5, 0], [0, b, 0]], b * .045, 3, 6), M(x, o.h * .4, 0)], [2, new THREE.SphereGeometry(b * .09, 10, 8), M(x, o.h * .4 + b, 0)]); const N = [], n = 7, u = b * .82; for (let j = 0; j <= n; j++) { const t = j / n; N.push([t * u, b * .92 + Math.sin(t * 5) * b * .05 - t * b * .20]); } for (let j = n; j >= 0; j--) { const t = j / n; N.push([t * u, b * .44 + Math.sin(t * 5) * b * .05 + t * b * .20]); } L.push([5 + (i * 2) % 5, levhaG(N, .06, (X, Y) => [.5, .3]), M(x, o.h * .4, 0)]); });
    return birles(L);
  }
  /* Bölümün kendi kurduğu tek direkli vinç (7. bölüm: sabit kiriş + sağda tek ayak) aynı kapıyla kaplanır; bloklar ve fizik olduğu gibi durur. İpi taşıyan ilk düğüm sahiplenir. */
  function vincKapisi(v) {
    const O = MV.oyun, bl = O && O.v && O.v.blok, dz = O && O.v && O.v.duzenek; if (!bl || !dz) return null; const k = bl.find(b => b.sabit && b.b === 'kalas' && b.w > 8 && !b.a && Math.abs(b.y - b.h / 2 - v.y) < .4 && Math.abs(v.x - b.x) < b.w / 2); if (!k) return null;
    const ilk = dz.filter(d => d.t === 'ip' && Math.abs(d.y - v.y) < .1).sort((a, b) => a.x - b.x)[0]; if (!ilk || Math.abs(ilk.x - v.x) > .2) return null; const s = bl.filter(b => b.sabit && b.b === 'sutun' && b.h > 8 && Math.abs(b.y + b.h / 2 - (k.y - k.h / 2)) < .3); if (s.length !== 1) return null;
    const A = k.x - k.w / 2 + .35, B = s[0].x, c = (A + B) / 2, biyom = O.v.biyom, o = sakla('vinc' + [k.x, k.y, k.w, B, biyom], () => cisim(lunaGeo({ A: A - c, B: B - c, zA: -1.2, zB: 0, ka: 1.3, kd: 1.4, H: k.y, w: B - A + 2.1, h: 1.0, d: 1.55, kose: 4.3, flama: .82, kat: 4, bayrak: [-3.4, 0, 3.4], bb: 1.25, kule: 1.72 }), lunaMal(biyom), 7)); o.position.set(c, k.y, 0); return o;
  }
  YAP.salincak = v => {
    const g = new THREE.Group(), ot = cisim(oturakGeo(v.w, v.h), ahMal(), 7), H = Math.max(v.y || 0, v.boy), e = v.w / 2 + .52, ce = v.cerceve === false ? null : cisim(lunaGeo({ A: -e, B: e, zA: 0, zB: 0, ka: .46, H: H + .1, w: e * 2 + .9, h: .46, d: .5, kose: 1.15, flama: .5, kat: 2, bayrak: [-e * .45, e * .45], bb: .8 }), lunaMal(biyomu()), 6), a = ipYap(.095, true); g.add(ot, a.o); if (ce) g.add(ce); let X, Y, sx = 1e9, sy = 0, sr = 0;
    return { grup: g, sifirla(v) { X = v.x || 0; Y = v.y || 0; this.v = v; if (ce) ce.position.set(X, Y + .1, -1.15); a.o.position.z = .02; sx = 1e9; this.koy(X, Y - v.boy, 0); }, koy(x, y, r) { const w = this.v.w * .43, c = Math.cos(r) * w, s = Math.sin(r) * w; ot.position.set(x, y, 0); ot.rotation.z = r; const h = this.v.h * .4, u = -Math.sin(r) * h, e = Math.cos(r) * h; if (Math.abs(x - sx) + Math.abs(y - sy) + Math.abs(r - sr) > 1e-4) { sx = x; sy = y; sr = r; a.koy2([X - w, Y, x - c + u, y - s + e], [X + w, Y, x + c + u, y + s + e]); } }, vur() { }, guncelle() { } };
  }; YAP.salincak.anahtar = v => [v.w, v.h, v.y, v.boy, v.cerceve, biyomu()].join();

  /* ---------- TAHTEREVALLİ ---------- */
  const tahtaGeo = (w, h) => { const L = [[0, kutu(w, h, 1.1, .14, .025, 7)]]; for (const s of [-1, 1]) L.push([5, kutu(.95, h + .10, 1.18, .17, 0, 4), M(s * (w / 2 - .52), 0, 0)]); return birles(L); };
  const ayakGeo = A => { const s = new THREE.Shape(); s.moveTo(-1.05, -A); s.quadraticCurveTo(-1.12, -A + .12, -.98, -A + .22); s.quadraticCurveTo(-.42, -A * .55, -.34, -.22); s.quadraticCurveTo(0, .06, .34, -.22); s.quadraticCurveTo(.42, -A * .55, .98, -A + .22); s.quadraticCurveTo(1.12, -A + .12, 1.05, -A); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .8, bevelEnabled: true, bevelSize: .06, bevelThickness: .07, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -.4); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .5, (g.attributes.position.getY(i) + A) / A); return birles([[6, g], [2, new THREE.SphereGeometry(.20, 18, 12), M(0, -.38, .47, 0, 0, 0, 1, 1, .55)]]); };
  const tahMal = () => { const c = AHR[dunyaBiyom] || AHR.cayir; return sakla('tah' + c[0], () => MV.boya({ isl: .35, bas: AH, u: U({ uA: c[0], uB: c[1] }), desen: `${ID}
    if(id<.5){ c=ahsap(p.xy+vec2(0.,p.z*.35),uA,uB,px); } else if(id<2.5){ c=mix(R(255.,214.,120.),R(222.,140.,50.),b); isl=.9; }
    else if(id<5.5){ float s=fract(p.x*1.05+p.y*.55+p.z*.55); c=mix(R(255.,92.,108.),R(255.,246.,226.),ks(.5,s)*(1.-ks(.985,s))); isl=.7; }
    else { c=ahsap(p.xy*vec2(.8,1.)+2.,R(76.,204.,214.),R(34.,136.,182.),px); c=mix(ahsap(p.xy+5.,uA,uB,px),c,ks(.20,b)); c=mix(c,MUR,(1.-ks(.012,abs(b-.20)))*.75); isl=.3; }` })); };
  YAP.tahterevalli = v => { const g = new THREE.Group(), ta = cisim(tahtaGeo(v.w, v.h), tahMal(), 7), ay = cisim(ayakGeo(v.ayak || Math.max(.5, v.y || 1.4)), tahMal(), 7); g.add(ta, ay); return { grup: g, sifirla(v) { const A = v.ayak || Math.max(.5, v.y || 1.4); ay.position.set(v.x || 0, v.y || 0, 0); ay.scale.x = Math.min(1.9, A * 1.3 + .3) / 2.1; this.koy(v.x || 0, v.y || 0, (v.a || 0) * PI / 180); }, koy(x, y, r) { ta.position.set(x, y, 0); ta.rotation.z = r; }, vur() { }, guncelle() { } }; };
  YAP.tahterevalli.anahtar = v => [v.w, v.h, v.ayak || v.y, dunyaBiyom].join();

  /* ---------- KAPI (körük) + DÜĞME: aynı renk, aynı yıldız ---------- */
  const korukGeo = (w, h) => { // birim yükseklikte katlanan gövde; y'de ölçeklenir
    const kat = Math.max(4, Math.round(h / .62)), n = kat * (AZ ? 4 : 6), P = [], T = [], I = [], K = AZ ? 24 : 32, us = 4; for (let i = 0; i <= n; i++) { const y = i / n, d = Math.abs((y * kat) % 1 - .5) * 2, k = .80 + .20 * Math.pow(1 - d, .75); for (let j = 0; j <= K; j++) { const a = j / K * IKI, c = Math.cos(a), s = Math.sin(a), f = Math.pow(Math.pow(Math.abs(c), us) + Math.pow(Math.abs(s), us), -1 / us); P.push(c * f * w * .5 * k, y * h, s * f * .55 * k); T.push(j / K, y * kat); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); dikme(g); return birles([[0, g]]); };
  const yildizSekil = (r, k = .56, yu = .22) => { const s = new THREE.Shape(), N = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i / 10 * IKI, q = i % 2 ? r * k : r; N.push([Math.cos(a) * q, Math.sin(a) * q]); } for (let i = 0; i < 10; i++) { const a = N[(i + 9) % 10], b = N[i], c = N[(i + 1) % 10], f = i % 2 ? yu * .6 : yu * 1.4, p = [b[0] + (a[0] - b[0]) * f, b[1] + (a[1] - b[1]) * f], q = [b[0] + (c[0] - b[0]) * f, b[1] + (c[1] - b[1]) * f]; i ? s.lineTo(...p) : s.moveTo(...p); s.quadraticCurveTo(b[0], b[1], q[0], q[1]); } s.closePath(); return s; };
  /* kabarık yıldız: kenardan ortaya şişen yastık + sırt çizgileri */
  function yildizGeo(r, kal) { const n = r > .6 ? (AZ ? 60 : 100) : (AZ ? 40 : 50), H = r > .6 ? (AZ ? 6 : 9) : AZ ? 3 : 5, K = yildizSekil(r).getSpacedPoints(n), P = [], T = [], I = []; for (const yz of [1, -1]) { const b = P.length / 3; for (let h = 0; h <= H; h++) { const u = h / H, q = Math.cos(u * PI / 2), z = Math.sin(u * PI / 2) * kal; for (let i = 0; i <= n; i++) { const p = K[i % n], l = Math.hypot(p.x, p.y) / r, s = q * (1 - .0 * l), sirt = 1 - .20 * (1 - l) * Math.sin(u * PI) * (1 - u); P.push(p.x * s, p.y * s, yz * z * sirt); T.push(l, u); } } for (let h = 0; h < H; h++) for (let i = 0; i < n; i++) { const a = b + h * (n + 1) + i, c = a + n + 1; yz > 0 ? I.push(a, a + 1, c, a + 1, c + 1, c) : I.push(a, c, a + 1, a + 1, c, c + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); dikme(g); if (r < .6) { MV.yumusakN(g); const d = g.attributes.dn.array; for (let i = 0; i < d.length; i++) d[i] *= .5; } return g; }  // minik yıldızda çizgi ince: yüzüne sızmasın
  const bagMal = r => { const uP = { value: 0 }, c = RENK[r % 6], m = MV.boya({ isl: .6, bas: AH, u: Object.assign(U({ uA: c[0], uB: c[1], uC: c[2] }), { uP }), desen: `${ID}
    if(id<.5){ float k=abs(fract(b)-.5)*2.; c=mix(uA,uB,ks(.62,k)); c=mix(c,uC,1.-ks(.20,k)); isl=.35; }
    else if(id<1.5){ c=ahsap(p.xy+p.z*.3,R(255.,226.,170.),R(214.,152.,92.),px); isl=.25; }
    else if(id<2.5){ c=mix(R(255.,208.,64.),R(255.,244.,170.),ks(.45,b)); isl=.9; }
    else if(id<3.5){ c=mix(uB,uA,ks(.24,b)); c=mix(c,min(uA*1.25+.12,1.),uP*.6); isl=.9; }
    else if(id<4.5){ c=mix(R(236.,232.,248.),R(178.,166.,206.),ks(.5,gr(p.xy*3.+p.z*2.))); isl=.25; }
    else { c=mix(uB*.8,uA,b); isl=.5; }` }); m.uP = uP; return m; };
  YAP.kapi = v => {
    const m = bagMal(v.renk), kap = .46, H = v.h - kap * 2, g = new THREE.Group(), al = cisim(birles([[4, kutu(v.w + .62, kap, 1.55, .17, .03)], [5, new THREE.TorusGeometry(.5, .07, 8, 30), M(0, kap / 2, 0, PI / 2, 0, 0, (v.w / 2 + .1) * 2, 1.24, 1)]]), m, 7), ko = cisim(korukGeo(v.w, H), m, 6), us = cisim(birles([[1, kutu(v.w + .5, kap, 1.4, .19, .03)], [2, yildizGeo(.30, .13), M(0, .0, .74)]]), m, 7); g.add(al, ko, us); let k = 0, hed = 0, hiz = 0, sal = new Yay(260, 11);
    return { grup: g, sifirla(v) { g.position.set(v.x || 0, (v.y || 0) - v.h / 2, 0); g.rotation.z = (v.a || 0) * PI / 180; al.position.y = kap / 2; ko.position.y = kap; k = hed = hiz = 0; sal.x = sal.v = 0; this.y = g.position.y; this.yerde = this.y < .4; g.scale.setScalar(1); }, ac() { hed = 1; }, kapa() { hed = 0; }, vur() { sal.v = 1.6; },
      guncelle(dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { hiz += ((hed - k) * 62 - hiz * 12) * h; k += hiz * h; if (k > 1.02) { k = 1.02; hiz *= -.35; } } const s = Math.max(.10, 1 - k * .90), e = kis(-hiz * .012, -.1, .1); if (this.yerde) g.position.y = this.y - (kap * 2 + H * .1 + .1) * MV.yum(.45, 1, k); else g.scale.setScalar(Math.max(.001, 1 - MV.yum(.6, 1, k))); g.visible = k < .995; ko.scale.set(1 + (1 - s) * .16 + e, s, 1 + (1 - s) * .10 + e); us.position.y = kap * 1.5 + H * s - .02; us.rotation.z = sal.git(dt) * .5; us.position.x = us.rotation.z * -.2; ko.rotation.z = us.rotation.z * .25; m.uP.value = MV.yak(m.uP.value, hed, 4, dt); } };
  }; YAP.kapi.anahtar = v => [v.w, v.h, v.renk].join();
  const dugmeGeo = () => [birles([[4, torna(egri([[.001, -.30], [.80, -.30], [1.0, -.24], [1.05, -.08], [.98, .05], [.84, .10], [.80, .03], [.001, .0]], 26), 44)], [2, new THREE.TorusGeometry(.90, .07, 10, 44), M(0, .07, 0, PI / 2, 0, 0)]]), birles([[3, torna(egri([[.74, -.05], [.765, .12], [.72, .30], [.52, .46], [.25, .53], [.001, .55]], 22), 44)], [2, yildizGeo(.42, .12), M(0, .575, 0, -PI / 2, 0, 0)]])];
  YAP.dugme = v => {
    const m = bagMal(v.renk), G = sakla('dugmeG', dugmeGeo), g = new THREE.Group(), y = new THREE.Group(), al = cisim(G[0], m, 7), us = cisim(G[1], m, 6); y.add(al, us); g.add(y); let bas = 0, hiz = 0, hed = 0; const q1 = new THREE.Quaternion(), n = V();
    return { grup: g, sifirla(v) { g.position.set(v.x || 0, v.y || 0, 0); const a = v.a * PI / 180; n.set(Math.cos(a), Math.sin(a), .62).normalize(); y.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), Math.sin(a), 0)); const q = q1.setFromUnitVectors(V(Math.cos(a), Math.sin(a), 0), n); y.quaternion.premultiply(q); // yıldız dik dursun
        const ust = V(0, 0, -1).applyQuaternion(y.quaternion), yu = V(0, 1, 0), pr = yu.sub(n.clone().multiplyScalar(yu.dot(n))); if (pr.lengthSq() > .02) { pr.normalize(); y.quaternion.premultiply(q1.setFromAxisAngle(n, Math.atan2(n.dot(V().crossVectors(ust, pr)), ust.dot(pr)))); } y.scale.setScalar(v.r); bas = hiz = hed = 0; this.f = v.x || 0; },
      vur() { hed = 1; hiz = 9; }, kapa() { hed = 0; }, guncelle(dt, t) { const k = Math.max(1, Math.ceil(dt / .008)), h = dt / k; for (let i = 0; i < k; i++) { hiz += ((hed - bas) * 340 - hiz * 17) * h; bas += hiz * h; if (bas > 1.12) { bas = 1.12; hiz *= -.3; } } const ne = hed ? 0 : Math.sin(t * 2.4 + this.f) * .015; us.position.y = -.30 * bas; us.scale.set(1 + bas * .05 - ne, 1 - bas * .16 + ne * 2, 1 + bas * .05 - ne); al.scale.setScalar(1 + kis(hiz, -4, 4) * .008); m.uP.value = MV.yak(m.uP.value, hed ? 1 : .12 + .12 * Math.sin(t * 2.4 + this.f), 7, dt); } };
  }; YAP.dugme.anahtar = v => v.renk;

  /* ---------- PORTAL: gökkuşağı halkası çifti ---------- */
  const halkaGeo = () => { const L = [[0, new THREE.TorusGeometry(1, .20, AZ ? 12 : 18, AZ ? 48 : 64)]]; for (let i = 0; i < 5; i++) { const a = PI / 2 + i / 5 * IKI; L.push([1, yildizGeo(.25, .12), M(Math.cos(a) * 1.02, Math.sin(a) * 1.02, .255, 0, 0, a - PI / 2)]); } return birles(L); };
  YAP.portal = v => {
    const uT = { value: 0 }, c = RENK[v.renk % 6], G = sakla('halkaG', halkaGeo), hm = sakla('halkaM', () => MV.boya({ isl: .85, bas: AH, desen: `${ID}
      if(id<.5){ float s=fract(b)*1., r=length(p.xy); float k=clamp((r-.80)/.40*6.,0.,5.999), i=floor(k); vec3 g=i<.5?R(178.,112.,255.):i<1.5?R(70.,170.,255.):i<2.5?R(92.,220.,110.):i<3.5?R(255.,222.,64.):i<4.5?R(255.,150.,60.):R(255.,84.,110.); c=g; }
      else { c=mix(R(255.,196.,52.),R(255.,246.,180.),ks(.45,b)); isl=.9; }` }));
    const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: Object.assign({ uT }, U({ uA: c[0], uB: c[1], uC: c[2] })), vertexShader: 'varying vec2 vU; void main(){ vU=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform float uT; uniform vec3 uA,uB,uC;
      void main(){ float l=length(vU), a=atan(vU.y,vU.x); float s=sin(a*3.+log(l+.06)*5.2+uT*2.6), s2=sin(a*5.+log(l+.05)*7.-uT*1.7+1.); float w=fwidth(s)+.02, w2=fwidth(s2)+.02; vec3 c=mix(uB,uA,smoothstep(-w,w,s+.15)); c=mix(c,uC,smoothstep(-w,w,s-.62)); c=mix(c,vec3(1.),smoothstep(-w2,w2,s2-.90)*.8); c=mix(c,vec3(1.,1.,.94),smoothstep(.42,.0,l)); c=mix(c,uB*.7,smoothstep(.70,.95,l)*.6); gl_FragColor=vec4(c,.93);
      #include <colorspace_fragment>
      }` });
    const g = new THREE.Group(), H = [0, 1].map(() => { const o = new THREE.Group(), h = cisim(G, hm, 7), d = new THREE.Mesh(sakla('diskG', () => new THREE.CircleGeometry(.98, 48)), dm); d.renderOrder = 5; o.add(h, d); o.h = h; o.d = d; o.y = new Yay(240, 9); g.add(o); return o; });
    return { grup: g, sifirla(v) { H.forEach((o, i) => { const a = (i ? v.a2 : v.a) * PI / 180, n = V(Math.cos(a), Math.sin(a), .85).normalize(); o.position.set(i ? v.x2 || 0 : v.x || 0, i ? v.y2 || 0 : v.y || 0, 0); o.quaternion.setFromUnitVectors(V(0, 0, 1), n); o.y.x = o.y.v = 0; }); this.r = v.r; }, vur(i) { H[i ? 1 : 0].y.v = 5; H[i ? 0 : 1].y.v = 7; },
      guncelle(dt, t) { uT.value = t; H.forEach((o, i) => { const k = o.y.git(dt); o.scale.setScalar(this.r * (1 + k * .5 + Math.sin(t * 2 + i * 2) * .012)); o.h.rotation.z = t * (i ? -.35 : .35); }); } };
  }; YAP.portal.anahtar = v => v.renk;

  /* ---------- BUZ PİSTİ ---------- */
  function pistGeo(w, h) { const L = [[0, kutu(w, h, 1.7, .16, 0, 7), M(0, 0, 0)]], n = Math.max(3, Math.round(w / .95)); // ön kenarda kar pervazı ve sarkıtlar
    const T = []; for (let i = 0; i <= n; i++) T.push([(-.5 + i / n) * (w - .3), -h * .38 + (i % 2 ? .05 : -.05), .84]); L.push([1, boru(T, t => .15 + .05 * Math.sin(t * n * 2.7) * Math.min(1, t * 9, (1 - t) * 9), n * 5, 10)]);
    for (let i = 0; i < n; i++) { const x = (-.5 + (i + .5) / n) * (w - .6), b = .22 + .2 * Math.abs(Math.sin(i * 2.3)); L.push([2, torna([[.001, -b], [.035, -b * .75], [.075, -b * .3], [.10, .02], [.001, .04]], 10), M(x, -h * .46, .86)]); } for (const s of [-1, 1]) L.push([1, pofuduk([[0, 0, 0, .30], [.22, -.05, 0, .22], [-.22, -.06, 0, .2]], .1, 24, 16), M(s * (w / 2 - .12), h * .34 - .08, .55)]); return birles(L); }
  YAP.buzpist = v => { const m = sakla('pistM', () => MV.boya({ isl: .5, bas: AH, desen: `${ID}
      if(id<.5){ float ust=ks(.6,vNo.y); vec2 q=mix(p.xy,p.xz,ust); c=mix(R(96.,196.,246.),R(176.,236.,255.),mix(smoothstep(-.5,.4,p.y),1.,ust)); float s=q.x*.9+q.y*1.1; float f=fract(s*.42); c=mix(c,vec3(1.),(ks(.10,f)-ks(.26,f)+ks(.32,f)-ks(.36,f))*.72); float n=abs(gr(q*2.1)-.5); c=mix(c,R(236.,252.,255.),(1.-ks(.012,n))*.8); isl=.9; }
      else if(id<1.5){ c=mix(R(206.,226.,252.),vec3(1.),ks(-.02,p.y+.2)); c=vec3(.93,.97,1.); isl=.1; } else { c=mix(R(150.,222.,252.),R(240.,252.,255.),ks(.45,a)); isl=.9; }` })), o = cisim(pistGeo(v.w, v.h), m, 7), g = new THREE.Group(); g.add(o);
    return { grup: g, sifirla(v) { g.position.set(v.x || 0, v.y || 0, 0); g.rotation.z = (v.a || 0) * PI / 180; }, vur() { }, guncelle() { } }; }; YAP.buzpist.anahtar = v => v.w + ',' + v.h;

  /* ---------- YILDIZ ---------- */
  const isikMal = () => sakla('isikM', () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; void main(){ float l=length(vU), d=max(0.,1.-l); gl_FragColor=vec4(1.,.90,.50,d*d*.85);
    #include <colorspace_fragment>
    }` }));
  const yilH = [];
  MV.yildizYap = function () {
    let n = yilH.pop(); if (n) { n.sifirla(); return n; }
    const g = new THREE.Group(), o = cisim(sakla('yildizG', () => birles([[0, yildizGeo(.82, .36)]])), sakla('yildizM', () => MV.boya({ isl: 1, yum: .03, bas: AH, desen: `${ID} float r=length(p.xy)/.82; c=mix(R(255.,238.,96.),R(255.,186.,34.),smoothstep(.15,.95,r)); float an=atan(p.x,p.y), k=abs(fract(an/6.28318*5.+.5)-.5); c=mix(c,R(255.,250.,190.),(1.-ks(.035,k*r))*step(r,.86)*.75); c=mix(c,R(246.,138.,26.),(1.-ks(.16,b))*.9);` })), 7), h = new THREE.Mesh(sakla('duzlem', () => new THREE.PlaneGeometry(1, 1)), isikMal()); h.position.z = -.5; h.renderOrder = 4; g.add(o, h); let al = 0; const f = MV.rnd ? (yildizNo++ * 1.9) : 0;
    n = { grup: g, sifirla() { al = 0; g.visible = true; }, al() { if (!al) al = 1e-3; }, birak() { if (g.parent) g.parent.remove(g); if (!yilH.includes(n)) yilH.push(n); },
      guncelle(dt, t) { let s = 1 + Math.sin(t * 2.6 + f) * .035; if (al) { al += dt; const u = al / .16; s = u < .5 ? 1 + u * .7 : Math.max(0, 1.35 * (1 - (u - .5) * 2)); if (u >= 1) g.visible = false; } o.position.y = Math.sin(t * 1.7 + f) * .09; o.rotation.set(-.08 + Math.sin(t * 1.1 + f) * .06, Math.sin(t * 1.5 + f) * .16, Math.sin(t * 1.2 + f) * .10); o.scale.setScalar(Math.max(s, .001)); h.scale.setScalar(3.5 * s * (1 + .07 * Math.sin(t * 2.6 + f))); h.position.y = o.position.y; } }; return n;
  }; let yildizNo = 0;

  /* ---------- BALONCUK: sabun zarı (arka soluk iç + ön parlak yüz, tek çağrı) ---------- */
  const balH = [];
  const balGeo = () => { const g = new THREE.BufferGeometry(), P = [], K = [], I = []; for (const [z, k] of [[-.95, 0], [1.02, 1]]) { const b = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x * 1.14, y * 1.14, z); K.push(k); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('kat', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); return g; };
  MV.baloncukYap = function (r) {
    r = r || .9; let n = balH.pop(); if (n) { n.r = r; n.sifirla(); return n; }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uS: { value: 0 }, uV: { value: 0 } }, vertexShader: 'attribute float kat; varying vec2 vU; varying float vK; void main(){ vU=position.xy; vK=kat; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,0.,1.); vec4 q=projectionMatrix*modelViewMatrix*vec4(0.,0.,position.z,1.); gl_Position.z=q.z/q.w*gl_Position.w; }',
      fragmentShader: `varying vec2 vU; varying float vK; uniform float uT,uS,uV; float k(float d,float p){ return clamp(.5-d/p,0.,1.); } vec3 gk(float h){ return .5+.5*cos(6.28318*(h+vec3(0.,.33,.67))); }
      void main(){ float an=atan(vU.y,vU.x); vec2 q=vU; float R0=1.+(.012+uV*.05)*sin(an*3.+uT*2.1+uS)+(.008+uV*.035)*sin(an*5.-uT*2.9), l=length(q)/R0, px=fwidth(l)+1e-4;
        if(vK<.5){ float A=k(l-1.,px); gl_FragColor=vec4(mix(vec3(.80,.96,1.),vec3(.96,.86,1.),smoothstep(-.8,.8,q.x-q.y)),A*.40); }
        else { float ic=k(l-1.,px), dis=k(l-1.075,px); if(dis<.01) discard; float fr=smoothstep(.52,1.,l); vec3 gb=mix(vec3(1.),gk(an*.159*1.+l*.55+uT*.05+uS),.62); vec3 c=gb; float A=fr*fr*.62;
          float bant=k(abs(l-.90-.02*sin(an*2.+uT))-.030,px)*smoothstep(-.35,.5,dot(q,vec2(.55,-.83))); c=mix(c,vec3(1.),bant); A=max(A,bant*.70);                       // alt kenarda yansıma
          vec2 e=q-vec2(-.60,.62); e=vec2(e.x*.707+e.y*.707,-e.x*.707+e.y*.707); e.y+=e.x*e.x*.75; float pr=max(k(length(e/vec2(.25,.068))-1.,px*7.),k(length(q-vec2(-.885,.22))-.042,px)); c=mix(c,vec3(1.),pr); A=max(A,pr*.80);  // iri pencere parıltısı + minik leke
          float pr2=k(length(q-vec2(.62,-.63))-.050,px); c=mix(c,vec3(1.),pr2); A=max(A,pr2*.7);
          c=mix(vec3(.10,.09,.36),c,ic); A=mix(.92,A,ic); gl_FragColor=vec4(c,A*dis); }
      }` });
    const g = new THREE.Group(), o = new THREE.Mesh(sakla('balG', balGeo), m); o.renderOrder = 12; g.add(o); const y = new Yay(210, 6.5), f = yildizNo++ * 2.3; m.uniforms.uS.value = f; let pat = 0, yas = 0, aci = 0;
    n = { grup: g, r, sifirla() { pat = 0; yas = 0; y.x = y.v = 0; g.visible = true; }, vur(s, a) { y.v += 5 * (s === undefined ? .6 : s); aci = a || 0; }, patla() { if (!pat) pat = 1e-3; }, birak() { if (g.parent) g.parent.remove(g); if (!balH.includes(n)) balH.push(n); },
      guncelle(dt, t) { yas += dt; const e = kis(y.git(dt), -.3, .3); m.uniforms.uT.value = t; m.uniforms.uV.value = MV.yak(m.uniforms.uV.value, Math.min(1, Math.abs(e) * 5 + Math.abs(y.v) * .12), 10, dt); let s = 1; if (pat) { pat += dt; s = 1 + pat * 3.2; if (pat > .05) g.visible = false; } const nf = Math.sin(t * 2.2 + f) * .014; o.rotation.z = 0; o.scale.set(n.r * s * (1 + e + nf), n.r * s * (1 - e * .9 - nf), n.r); } }; return n;
  };

  /* ---------- İNİŞ ŞEMSİYESİ ---------- */
  const SRENK = { kuzu: ['#ff6f91', '#fff4ea'], kaplumbaga: ['#ff9a3c', '#fff1c4'], penguen: ['#3fa9ff', '#ffffff'], ayicik: ['#c070ff', '#ffe3f6'], baykus: ['#33cdb0', '#fff3b8'], tavsan: ['#ffcf3a', '#fff'], robot: ['#ffb52e', '#e8fbff'], ahtapot: ['#22b8c4', '#fff6d8'], dino: ['#ff6a3d', '#ffeeb8'], uzayli: ['#8a5cf0', '#d9ffc2'], fil: ['#ff5f9e', '#fff3c4'], tekboynuz: ['#5b8dff', '#ffd9f2'] }, semH = {};
  const semGeo = () => { const N = 8, K = 64, H = 14, P = [], T = [], I = []; for (const yz of [0, 1]) { const b = P.length / 3; for (let h = 0; h <= H; h++) { const u = h / H; for (let j = 0; j <= K; j++) { const a = j / K * IKI, di = Math.abs(Math.sin(a * N / 2)), r = Math.sin(u * PI * .5) * (1 - .055 * di * u) - (yz ? .035 * u : 0), y = Math.cos(u * PI * .5) * .56 + di * .085 * Math.pow(u, 3) - (yz ? .045 : 0); P.push(Math.cos(a) * r, y, Math.sin(a) * r); T.push(j / K, u); } } for (let h = 0; h < H; h++) for (let j = 0; j < K; j++) { const a = b + h * (K + 1) + j, c = a + K + 1; yz ? I.push(a, c, a + 1, a + 1, c, c + 1) : I.push(a, a + 1, c, a + 1, c + 1, c); } if (yz) { const u = H * (K + 1); for (let j = 0; j < K; j++) I.push(u + j, u + j + 1, b + u + j, u + j + 1, b + u + j + 1, b + u + j); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); dikme(g); return [birles([[0, g], [2, new THREE.SphereGeometry(.085, 14, 10), M(0, .60, 0, 0, 0, 0, 1, 1.35, 1)]]), birles([[1, boru([[0, 1.55, 0], [0, 1, 0], [0, .35, 0], [0, .10, 0], [.05, -.03, 0], [.15, -.05, 0], [.22, .03, 0], [.215, .10, 0]], .038, 34, 9)]])]; };
  MV.semsiyeYap = function (tur, boy) {
    const H = semH[tur] || (semH[tur] = []); let n = H.pop(); if (n) { n.sifirla(boy); return n; } const c = SRENK[tur] || SRENK.kuzu, G = sakla('semG', semGeo), m = sakla('sem' + tur, () => MV.boya({ isl: .45, bas: AH, u: U({ uA: c[0], uB: c[1] }), desen: `${ID}
      if(id<.5){ float d=step(.5,fract(a*4.+.0)); c=mix(uA,uB,d); float l=abs(fract(a*8.+.5)-.5); c=mix(c,uA*.55,(1.-ks(.035/max(b,.12),l))*.75); c=mix(c,mix(uB,uA,d),(ks(.80,b)-ks(.89,b))*.9); if(vNo.y<0.) c*=vec3(.80,.72,.86); }
      else if(id<1.5){ c=mix(R(255.,214.,120.),R(214.,132.,60.),ks(.5,fract(b*9.+a))); } else { c=R(255.,210.,70.); isl=.9; }` }));
    const g = new THREE.Group(), ic = new THREE.Group(), us = cisim(G[0], m, 6), sa = cisim(G[1], m, 4); us.position.y = 1.02; ic.add(us, sa); g.add(ic); let k = 0, hed = 0, hiz = 0;
    n = { grup: g, sifirla(b) { k = hiz = hed = 0; g.scale.setScalar((b || 2) / 1.6); g.visible = false; }, ac() { hed = 1; }, kapa() { hed = 0; }, birak() { if (g.parent) g.parent.remove(g); if (!H.includes(n)) H.push(n); },
      guncelle(dt, t) { const a = Math.max(1, Math.ceil(dt / .008)), h = dt / a; for (let i = 0; i < a; i++) { hiz += ((hed - k) * 190 - hiz * 13) * h; k = Math.max(0, k + hiz * h); } g.visible = hed > 0 || k > .03; us.scale.set(.10 + .90 * k, 1.75 - .75 * Math.min(k, 1.2) + Math.sin(t * 5) * .015, .10 + .90 * k); const b = Math.min(1, k * 3); ic.scale.set(b, b, b); us.rotation.y = t * .5; } }; n.sifirla(boy); return n;
  };

  /* sabit taşı neyin tuttuğunu gösteren süs (fizikte yok; bloğun grubuna takılır): 'aski' üstteki kirişe altın kelepçe + zincir beşik · 'kelepce' L: [[x, y]…] iki sütun arasındaki ek yerlerini saran bilezik · 'bulut' altına yastık bulut */
  const susMal = () => sakla('susM', () => MV.boya({ isl: .75, bas: AH, desen: `${ID}
    if(id<.5){ c=mix(R(255.,206.,92.),R(226.,146.,48.),ks(.58,gr(p.xy*2.2+p.z*1.7))); c=mix(c,R(255.,240.,176.),(1.-ks(.10,abs(vNo.y-.45)))*.5); } else if(id<1.5) c=mix(R(255.,214.,110.),R(206.,126.,44.),ks(.62,b)); else { c=mix(R(255.,240.,176.),R(236.,160.,60.),ks(.5,b)); isl=.95; }` }));
  function askiGeo(w, h, k) { // w,h: taş · k: üstteki kirişin kalınlığı
    const L = [[0, kutu(w + .2, k + .05, 1.34, .09, .02), M(0, h / 2 + k / 2, 0)], [0, kutu(w + .24, .30, 1.34, .10, .02), M(0, -h / 2 + .16, 0)]], y0 = -h / 2 + .30, y1 = h / 2 + .02, n = Math.max(2, Math.round((y1 - y0) / .34)), a = (y1 - y0) / n;
    for (const s of [-1, 1]) { for (let i = 0; i < n; i++) L.push([1, new THREE.TorusGeometry(.115, .042, 6, 12), M(s * w * .27 - .13, y0 + a * (i + .5), .66, 0, i % 2 ? PI / 2 - .35 : .15, 0, 1, a * .5 / .115 * .92, 1)]); for (const y of [h / 2 + k / 2, -h / 2 + .16]) L.push([2, new THREE.SphereGeometry(.085, 10, 8), M(s * w * .27 - .13, y, .69)]); }
    return birles(L); }
  function sus(v) {
    if (v.sus === 'bulut') { const g = cisim(sakla('susB' + v.w, () => birles([[0, pofuduk([[0, 0, 0, .42], [-.52, .04, -.02, .34], [.52, .04, -.02, .34], [-.98, .10, 0, .24], [.98, .10, 0, .24], [-.26, -.20, .02, .30], [.28, -.20, .02, .30]], .08, 72, 40), M(0, 0, 0, 0, 0, 0, v.w / 2.5, 1.1, 1.3)]])), sakla('askiM', () => MV.boya({ isl: .12, yum: .05, bas: AH, desen: 'c=mix(R(204.,210.,250.),vec3(1.),smoothstep(-.35,.35,p.y));' })), 7); g.position.y = -v.h / 2 - .34; return g; }
    if (v.sus === 'kelepce') return cisim(sakla('susK' + v.susL.join('_') + v.w, () => birles(v.susL.flatMap(([x, y]) => [[0, kutu(v.w + .2, .62, 1.34, .12, .02), M(x, y, 0)], ...[-1, 1].map(s => [2, new THREE.SphereGeometry(.085, 10, 8), M(x + s * v.w * .3, y, .69)])]))), susMal(), 6);
    return cisim(sakla('susA' + [v.w, v.h, v.susK], () => askiGeo(v.w, v.h, v.susK || .5)), susMal(), 6);
  }
  /* ek düzeneklerin görünüşü gor7.js…gor12.js'te: MV.duzenek.YAP[t] = v => ({grup, sifirla(v), vur(), guncelle(dt,t,o,D)}), .anahtar */
  MV.duzenek = { YAP, cisim, sakla, M, ID, bagMal, yap, sus, OLCU, RENK, renkNo, birles, kutu, yildizGeo };
  /* açılışta her türden bir örnek ısınır: oyun sırasında yeni gölgelendirici derlenmez */
  const ILK = Object.keys(YAP); // yalnız ilk 30 bölümün türleri: gor7…gor12 kendi bölümü açılırken perde altında ısınır, açılışı uzatmaz
  MV.hazirlik.push(async function () {
    const L = []; for (const t of ILK) { await MV.nefes(0); const n = yap(t, { x: 0, y: 4, x2: 2, y2: 1, direk: t === 'ip' ? 'sol' : undefined }); n.guncelle(.016, 0); MV.isitilacak.push(n.grup); n.dolu = false; } await MV.nefes(0);
    for (const n of [MV.yildizYap(), MV.baloncukYap(), MV.semsiyeYap('kuzu')]) { n.guncelle(.016, 0); MV.isitilacak.push(n.grup); L.push(n); } MV.on('hazir', () => L.forEach(n => n.birak()));
  });
})();
