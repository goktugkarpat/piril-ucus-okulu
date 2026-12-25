/* Lunapark düzeneklerinin görünüşü: dolap (ışıklı dönme dolap) ve cekic (çanlı güç kulesi). Yalnız görünüş; fizik duz11.js'te. Sahibi: gor11.
   Her düzenek TEK kemikli ağdır (boya + çizgi = 2 çağrı): dönen, sallanan, yükselen parçalar birer kemiktir. */
(function () {
  'use strict';
  if (!MV.duzenek) return;
  const { YAP, sakla, M, ID, birles, kutu, yildizGeo, RENK } = MV.duzenek, AZ = !MV.pc, PI = Math.PI, IKI = PI * 2, RAD = PI / 180;
  const kis = (x, a, b) => x < a ? a : x > b ? b : x, C = h => new THREE.Color(h);
  const torna = (N, k = 28) => new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), k);
  const egri = (N, n) => new THREE.SplineCurve(N.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(n).map(p => [p.x, p.y]);
  const boru = (P, r, n = 18, k = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), n, r, k);
  const top = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
  const tekUv = (g, a, b = .5) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, a, b); return g; };
  function Yay(k, s) { this.x = 0; this.v = 0; this.k = k; this.s = s; }
  Yay.prototype.git = function (dt) { let n = Math.ceil(dt / .008); const h = dt / (n || 1); while (n-- > 0) { this.v += (-this.k * this.x - this.s * this.v) * h; this.x += this.v * h; } return this.x; };
  /* L: [no, geometri, matris, kemik] · Y: kemiklerin bağlama yeri [x,y,z] (aynı parçalar üst üste binmesin diye ayrık dururlar) */
  function kemikGeo(L, Y) {
    const S = [], g = birles(L.map(([id, q, m, k = 0]) => { const t = Y[k], n = q.attributes.position.count; for (let i = 0; i < n; i++) S.push(k, 0, 0, 0); const T = M(t[0], t[1], t[2]); return [id, q, m ? T.multiply(m) : T]; }));
    const W = new Float32Array(S.length); for (let i = 0; i < W.length; i += 4) W[i] = 1; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(S, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return g;
  }
  function kemikli(geo, Y, mal, kalin) {
    if (AZ) MV.hiz.cisim(geo, { oran: .6, sinir: 2e-6 });
    const g = new THREE.Group(), K = Y.map(() => new THREE.Bone()), sk = new THREE.Skeleton(K, Y.map(t => new THREE.Matrix4().makeTranslation(-t[0], -t[1], -t[2]))), I = new THREE.Matrix4(); K.forEach(k => g.add(k));
    [[geo, mal], [MV.sadeGeo(geo, .5), MV.konturP(kalin)]].forEach(([q, m]) => { const a = new THREE.SkinnedMesh(q, m); a.bind(sk, I); a.frustumCulled = false; g.add(a); }); return { g, K };
  }
  const ISIK = `
  vec3 ampul(float k){ return mix(R(236.,170.,104.),R(255.,250.,196.),k); }
  float yil(vec2 p,float r){ const vec2 a=vec2(.809017,-.587785),b=vec2(-.809017,-.587785); p.x=abs(p.x); p-=2.*max(dot(a,p),0.)*a; p-=2.*max(dot(b,p),0.)*b; p.x=abs(p.x); p.y-=r; vec2 ba=.56*vec2(-a.y,a.x)-vec2(0.,1.); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
  const vec3 MUR=vec3(.0242,.0075,.0513);
  `;

  /* ---------- DÖNME DOLAP ---------- */
  const KRENK = ['#ff5a78', '#3fc2ff', '#ffc93a', '#6ad95a', '#b277ff', '#ff9440'], ZC = -1.2, ASKI = 1.5; // ASKI: duz11.js ile aynı
  function dolapGeo(v, Y) {
    const r = v.r, n = v.n, H = Math.max(1.2, v.y), L = [], NA = 24, ko = 2 * n;
    // ayaklar: göbekten yere açılan iki çizgili direk, ara kiriş, tabanlar
    const e = Math.min(2.6, H * .36), boy = Math.hypot(e, H), aci = Math.atan2(e, H);
    for (const s of [-1, 1]) { L.push([0, kutu(.42, boy + .2, .36, .12), M(s * e / 2, -H / 2, ZC - .62, 0, 0, s * aci)], [1, kutu(1.25, .38, 1.1, .14), M(s * e, -H + .19, ZC - .6)]); }
    L.push([1, kutu(e * 1.12, .24, .24, .08), M(0, -H * .58, ZC - .58)], [2, new THREE.CylinderGeometry(.26, .26, .9, 18), M(0, 0, ZC - .3, PI / 2)]);
    // çark
    L.push([3, new THREE.TorusGeometry(r, .20, AZ ? 8 : 12, AZ ? 60 : 84), M(0, 0, ZC, 0, 0, 0, 1, 1, .8), 1], [2, new THREE.TorusGeometry(r * .56, .085, 8, AZ ? 40 : 56), M(0, 0, ZC + .05), 1]);
    for (let i = 0; i < ko; i++) { const a = i / ko * IKI, kalin = i % 2 ? .15 : .24; L.push([i % 2 ? 4 : 5, kutu(r - .4, kalin, .15, .05), M(Math.cos(a) * (r + .1) / 2, Math.sin(a) * (r + .1) / 2, ZC, 0, 0, a), 1], [7, tekUv(top(.13, 10, 8), .5 / ko + i / ko, .5), M(Math.cos(a) * r * .56, Math.sin(a) * r * .56, ZC + .15), 1]); }
    L.push([6, torna(egri([[.001, -.16], [.74, -.14], [.80, 0], [.74, .13], [.45, .24], [.001, .26]], 14), 36), M(0, 0, ZC + .14, PI / 2), 1], [2, top(.27, 18, 12), M(0, 0, ZC + .36, 0, 0, 0, 1, 1, .7), 1]);
    for (let i = 0; i < NA; i++) { const a = (i + .5) / NA * IKI; L.push([7, tekUv(top(.17, 10, 8), (i + .5) / NA, 1), M(Math.cos(a) * r, Math.sin(a) * r, ZC + .19), 1]); }
    // kabinler: kök = çemberdeki askı noktası, taban ASKI kadar altında; tente ve direkler baloncuğun arkasında
    for (let k = 0; k < n; k++) { const b = k + 2, id = 10 + k % 6, i0 = L.length;
      L.push([id, kutu(1.85, .40, 1.35, .15), M(0, 0, 0), b], [id + 10, torna(egri([[.001, -.30], [.45, -.27], [.78, -.14], [.88, 0], [.001, .02]], 12), 28), M(0, -.16, 0, 0, 0, 0, 1, 1, .72), b], [2, kutu(1.93, .10, 1.43, .05), M(0, .15, 0), b]);
      for (const s of [-1, 1]) L.push([2, boru([[s * .84, .15, -.58], [s * 1.03, .9, -.66], [s * 1.03, 1.7, -.68], [s * .92, 2.46, -.90]], .065, 12, 7), null, b]);
      L.push([2, new THREE.CylinderGeometry(.15, .15, .75, 12), M(0, ASKI, -.98, PI / 2), b], [2, kutu(2.06, .15, .13, .05), M(0, ASKI, -.67), b]);
      { const N = 48, Hh = 7, P = [], T = [], I = []; for (let h = 0; h <= Hh; h++) { const u = h / Hh; for (let j = 0; j <= N; j++) { const q = j / N * IKI, d = Math.abs(Math.sin(q * 4)), R0 = Math.sin(u * PI / 2) * 1.30, y = Math.cos(u * PI / 2) * .66 - .16 * d * Math.pow(u, 5); P.push(Math.cos(q) * R0, y, Math.sin(q) * R0 * .42); T.push(j / N, u); } } for (let h = 0; h < Hh; h++) for (let j = 0; j < N; j++) { const a = h * (N + 1) + j, c = a + N + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
        { const m = P.length / 3; P.push(0, .12, 0); T.push(.06, 1); for (let j = 0; j < N; j++) I.push(m, Hh * (N + 1) + j, Hh * (N + 1) + j + 1); } // altı kapalı
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); L.push([id + 20, g, M(0, 2.42, -.95), b], [8, top(.15, 12, 9), M(0, 3.13, -.95), b]); }
      for (let i = i0; i < L.length; i++) L[i][2] = M(0, -ASKI, 0).multiply(L[i][2] || M());
    }
    return kemikGeo(L, Y);
  }
  YAP.dolap = v => {
    const u = { uS: { value: 0 }, uG: { value: 0 }, uN: { value: v.n } }, Y = [[0, 0, 0], [0, 0, 0]]; for (let k = 0; k < v.n; k++) Y.push([(k + 1) * 3 + v.r, 0, 0]);
    const renk = KRENK.map((h, i) => { const c = C(h); return `if(k<${i}.5) return vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)});`; }).join(' ');
    const m = MV.boya({ isl: .5, u, bas: ISIK + `vec3 kab(float k){ ${renk} return vec3(1.); }
      float yanik(float i){ float bek=.34+.30*sin(uS*2.+i*3.14159), kos=smoothstep(.50,.42,fract(i/6.-uS*1.5)); return mix(bek,kos,uG); }`, desen: `${ID}
      float gn=gr(p.xy*2.3+p.z*1.7);
      if(id<.5){ float s=abs(fract(p.y*.62+p.x*.35)-.5)*4.-1.; c=mix(R(255.,247.,230.),R(255.,112.,128.),ks(0.,s)); c=mix(c,R(150.,46.,86.),(1.-ks(.07,abs(s)))*.5); c=mix(c,c*.90,ks(.55,gn)*.6); isl=.3; }
      else if(id<1.5){ c=mix(R(112.,120.,226.),R(84.,88.,196.),ks(.55,gn)*.7); isl=.3; }
      else if(id<2.5){ c=mix(R(255.,220.,112.),R(238.,160.,56.),ks(.56,gn)*.7); isl=.9; }
      else if(id<3.5){ float s=fract(a*12.); c=mix(R(255.,96.,124.),R(255.,246.,226.),ks(.5,s)*(1.-ks(.985,s))); c=mix(c,c*.90,ks(.58,gn)*.6); float q=a*24.-.5, i=floor(q+.5), e=abs(q-i); c=mix(c,R(255.,236.,140.),smoothstep(.42,.12,e)*yanik(i)*.75); isl=.4; }
      else if(id<4.5){ c=mix(R(255.,248.,234.),R(236.,212.,206.),ks(.55,gn)*.7); isl=.3; }
      else if(id<5.5){ c=mix(R(122.,206.,244.),R(84.,164.,226.),ks(.55,gn)*.7); isl=.4; }
      else if(id<6.5){ float r=length(p.xy); c=mix(R(255.,96.,124.),R(255.,244.,220.),ks(.56,r)); c=mix(c,R(196.,48.,96.),(1.-ks(.035,abs(r-.56)))*.8); { float y=length(vec2(r-.415,(fract(atan(p.y,p.x)/6.28318*8.)-.5)*.32)); c=mix(c,R(122.,206.,244.),1.-ks(.062,y)); } isl=.6; }
      else if(id<7.5){ float i=b>.75?floor(a*24.):floor(a*uN*2.)*3.+1., k=yanik(i); c=ampul(k); isl=1.; duz=k*.85; }
      else if(id<8.5){ c=mix(R(255.,206.,58.),R(255.,244.,166.),ks(.5,b)); isl=.9; }
      else if(id<19.5){ vec3 k=kab(id-10.); c=mix(k,k*.84,ks(.56,gn)*.7); isl=.5; }
      else if(id<29.5){ vec3 k=kab(id-20.); c=mix(k*.78,k,ks(.5,fract(a*12.))); isl=.4; }
      else { vec3 k=kab(id-30.); float s=fract(a*4.+.0); c=mix(k,R(255.,248.,234.),ks(.5,s)*(1.-ks(.985,s))); c=mix(c,k*.62,(1.-ks(.05,abs(b-.86)))*.55); isl=.45; }` });
    const { g, K } = kemikli(sakla('dolapG' + YAP.dolap.anahtar(v), () => dolapGeo(v, Y)), Y, m, 7), y = new Yay(26, 2.2); let r = v.r, n = v.n, once = null, hiz = 0;
    const diz = (a, t) => { K[1].rotation.z = a; for (let k = 0; k < n; k++) { const q = a + k / n * IKI, b = K[k + 2]; b.position.set(Math.cos(q) * r, Math.sin(q) * r, 0); b.rotation.z = y.x + Math.sin(t * 1.5 + k * 1.9) * .035; } };
    return { grup: g, kemik: K, sifirla(v) { r = v.r; n = v.n; g.position.set(v.x || 0, v.y || 0, 0); g.rotation.z = 0; y.x = y.v = 0; once = null; hiz = 0; u.uG.value = 0; u.uS.value = 0; diz((v.a0 === undefined ? 90 : v.a0) * RAD, 0); }, vur(e) { y.v += e && e.ne === 'don' ? .55 : .3; },
      guncelle(dt, t, o) { const a = (o && typeof o.a === 'number' ? o.a : 90) * RAD, w = once === null || dt <= 0 ? 0 : (a - once) / dt; once = a; if (Math.abs(w) < 6) { const h0 = hiz; hiz = MV.yak(hiz, w, 8, dt); y.v += kis(h0 - hiz, -.2, .2) * .9; } u.uG.value = MV.yak(u.uG.value, Math.abs(hiz) > .04 ? 1 : 0, 5, dt); u.uS.value += dt; y.git(dt); y.x = kis(y.x, -.2, .2); diz(a, t); } };
  };
  YAP.dolap.anahtar = v => [v.r, v.n, v.y].join();

  /* ---------- GÜÇ KULESİ ---------- */
  const NS = 10, YAS = .6; // yastığın üst yüzü
  const cOlcu = v => { const w = v.w, H = v.boy; return { yx: -.45 - w / 2, H, dt: H - .85, y0: .85, y1: H - 1.35, can: H + .45 }; };
  function cekicGeo(v, Y) {
    const c = cOlcu(v), w = v.w, L = [], x0 = c.yx - w / 2 - .2, x1 = .85, nl = Math.max(6, Math.round((c.dt - 1) / .62));
    L.push([10, kutu(x1 - x0, .22, 1.9, .10), M((x0 + x1) / 2, .11, -.1)], [2, kutu(x1 - x0 + .06, .08, 1.96, .035), M((x0 + x1) / 2, .20, -.1)]);
    L.push([3, kutu(.96, c.dt - .2, .46, .16, 0, 6), M(0, .2 + (c.dt - .2) / 2, -.45)], [2, kutu(1.22, .28, .74, .12), M(0, c.dt + .05, -.45)], [2, kutu(1.20, .30, .80, .12), M(0, .46, -.45)]);
    for (let i = 0; i < nl; i++) for (const s of [-1, 1]) { const f = (i + .5) / nl; L.push([4, tekUv(top(.135, 10, 8), f, .5), M(s * .37, .75 + f * (c.dt - 1.0), -.21)]); }
    // çanın kemeri ve tepedeki yıldız
    L.push([5, boru([[-0.66, c.dt + .1, 0], [-0.73, c.dt + .75, 0], [-0.51, c.dt + 1.40, 0], [0, c.dt + 1.66, 0], [0.51, c.dt + 1.40, 0], [0.73, c.dt + .75, 0], [0.66, c.dt + .1, 0]], .10, 30, 8), M(0, 0, -.45)], [6, yildizGeo(.42, .16), M(0, c.dt + 1.86, -.36)]);
    // yastık (kemik 1, kökü tabanda)
    L.push([2, torna([[.001, .02], [w * .47, .02], [w * .49, .10], [w * .47, .18], [.001, .18]], 40), M(c.yx, .20, 0, 0, 0, 0, 1, .8, .68)], [7, torna(egri([[.001, 0], [.44, 0], [.497, .10], [.5, .20], [.47, .31], [.36, .375], [.18, .40], [.001, .405]], 20).map(p => [p[0] * w, p[1]]), AZ ? 36 : 48), M(0, 0, 0, 0, 0, 0, 1, (YAS - .30) / .405 * 1.32, .68), 1], [6, yildizGeo(.36, .13), M(0, .20, w * .5 * .68 + .04, -.12), 1]);
    // top (kemik 2) ve çan (kemik 3, kökü asıldığı nokta)
    L.push([8, top(.40, 22, 16), M(0, 0, 0, 0, 0, 0, 1, 1, .7), 2], [6, yildizGeo(.25, .10), M(0, 0, .27), 2]);
    L.push([9, torna(egri([[.001, -.80], [.40, -.93], [.52, -.99], [.57, -.93], [.41, -.74], [.33, -.50], [.27, -.24], [.13, -.12], [.001, -.10]], 26), 36), null, 3], [2, top(.15, 14, 10), M(0, -1.02, 0), 3], [2, new THREE.TorusGeometry(.10, .045, 7, 14), M(0, -.03, 0), 3]);
    for (let i = 0; i < NS; i++) L.push([6, yildizGeo(.26, .10), null, 4 + i]);
    return kemikGeo(L, Y);
  }
  /* kapıyla aynı renk: motor kapı rengini id'den böyle bulur */
  const bagRenk = v => v.renk !== undefined ? v.renk % 6 : v.id === undefined ? 0 : typeof v.id === 'number' ? v.id % 6 : [...String(v.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6;
  YAP.cekic = v0 => {
    const v = Object.assign({ w: 2.6, boy: 9 }, v0), c = cOlcu(v), rk = RENK[bagRenk(v)], Y = [[0, 0, 0], [0, 30, 0], [-6, 0, 0], [-9, 0, 0]]; for (let i = 0; i < NS; i++) Y.push([-12 - i, 0, 0]);
    const u = { uA: { value: C(rk[0]) }, uB: { value: C(rk[1]) }, uC: { value: C(rk[2]) }, uH: { value: 0 }, uS: { value: 0 }, uP: { value: 0 }, uL: { value: Math.max(6, Math.round((c.dt - 1) / .62)) }, uY: { value: new THREE.Vector2(.75, c.dt - 1.0) } };
    const m = MV.boya({ isl: .5, u, bas: ISIK + `float yanik(float f){ float bek=.22+.22*sin(uS*2.2-f*9.), yol=smoothstep(.02,-.02,f-uH)*step(.02,uH), can=smoothstep(.1,.5,sin(uS*16.-f*18.)); return mix(max(bek,yol),max(can,.15),uP); }`, desen: `${ID}
      float gn=gr(p.xy*2.3+p.z*1.7);
      if(id<1.5){ c=mix(uA,uB,ks(.55,gn)*.45); isl=.35; }
      else if(id<2.5){ c=mix(R(255.,220.,112.),R(238.,160.,56.),ks(.56,gn)*.7); isl=.9; }
      else if(id<3.5){ float f=(p.y-uY.x)/uY.y, x=abs(p.x); c=mix(R(255.,248.,232.),R(244.,226.,206.),ks(.55,gn)*.7);
        c=mix(uA,c,1.-ks(.24,x)); c=mix(c,uB,(1.-ks(.022,abs(x-.24)))*.8);
        if(vNo.z>.5){ float y=f*8., l=abs(fract(y)-.5); vec3 k=mix(uC,uA,clamp(floor(y)/7.,0.,1.)); float ic=(1.-ks(.18,x))*(1.-ks(.40,l))*step(0.,f)*step(f,1.); c=mix(c,k,ic); c=mix(c,R(255.,232.,120.),ic*step(floor(y)/8.+.03,uH)*.8); c=mix(c,MUR,(1.-ks(.045,x))*.55); 
          float n=uL, q=f*n-.5, i=floor(q+.5); float e=length(vec2(x-.37,(q-i)/n*uY.y)); c=mix(c,R(255.,238.,150.),smoothstep(.30,.10,e)*yanik((i+.5)/n)*.8); } isl=.3; }
      else if(id<4.5){ float k=yanik(a); c=ampul(k); isl=1.; duz=k*.85; }
      else if(id<5.5){ float s=fract(a*9.); c=mix(uA,R(255.,247.,230.),ks(.5,s)*(1.-ks(.98,s))); isl=.6; }
      else if(id<6.5){ c=mix(R(255.,206.,58.),R(255.,244.,166.),ks(.5,b)); isl=.9; }
      else if(id<7.5){ float s=fract(a*8.+.25); c=mix(uA,R(255.,248.,234.),ks(.5,s)*(1.-ks(.98,s))); c=mix(c,uB,(1.-ks(.018,abs(b-.30)))*.6); isl=.7; }
      else if(id<8.5){ c=mix(uA,uB,ks(.62,1.-b)); isl=1.; }
      else if(id>9.5){ c=mix(R(255.,248.,234.),R(240.,220.,214.),ks(.55,gn)*.7); isl=.3; }
      else { c=mix(R(255.,206.,70.),R(255.,232.,130.),ks(.5,gr(vec2(a*5.,b*3.)))); c=mix(c,R(222.,132.,40.),(1.-ks(.022,abs(b-.62)))+(1.-ks(.016,abs(b-.24)))); isl=1.; }` });
    const { g, K } = kemikli(sakla('cekicG' + [v.w, v.boy], () => cekicGeo(v, Y)), Y, m, 7), yas = new Yay(300, 13), can = new Yay(46, 1.5), topY = new Yay(200, 12); let st = -1, h = 0;
    const YON = Array.from({ length: NS }, (_, i) => { const a = PI * (-.12 + 1.24 * i / (NS - 1)); return [Math.cos(a) * (3.1 + i % 3 * .7), Math.sin(a) * (4.2 + i % 2 * 1.5) + 1.2, (i % 2 ? 1 : -1) * 4]; });
    const diz = (t) => { const e = kis(yas.x, -.5, .25) + Math.max(0, Math.sin(t * 2.4)) * .05 * (h > .02 ? 0 : 1); K[1].position.set(c.yx, .32, 0); K[1].scale.set(1 - e * .16, 1 + e, 1 - e * .16); K[2].position.set(0, c.y0 + (c.y1 - c.y0) * h, .10); K[2].scale.set(1 - topY.x * .5, 1 + topY.x, 1); K[3].position.set(0, c.can, -.40); K[3].rotation.z = can.x + Math.sin(t * 1.4) * .025;
      for (let i = 0; i < NS; i++) { const k = K[4 + i], d = YON[i]; if (st < 0) { k.scale.setScalar(1e-4); continue; } const q = Math.min(1, st / .12) * (1 - MV.yum(.75, 1.25, st)); k.scale.setScalar(Math.max(1e-4, q * 1.15)); k.position.set(d[0] * st, c.can - .5 + d[1] * st - 4.2 * st * st, .55); k.rotation.z = d[2] * st; } };
    return { grup: g, kemik: K, sifirla(v) { g.position.set(v.x || 0, v.y || 0, 0); yas.x = yas.v = can.x = can.v = topY.x = topY.v = 0; st = -1; h = 0; u.uH.value = u.uP.value = u.uS.value = 0; const r = RENK[bagRenk(v)]; u.uA.value.set(r[0]); u.uB.value.set(r[1]); u.uC.value.set(r[2]); diz(0); },
      vur(e) { const ne = e && e.ne; if (ne === 'can') { can.v = 5.2; st = 0; topY.v = -5; u.uP.value = 1; } else { yas.v = -9; topY.v = 3; } },
      guncelle(dt, t, o) { h = kis(o && o.h || 0, 0, 1.02); u.uH.value = h; u.uS.value += dt; if (st >= 0) { st += dt; if (st > 1.3) st = -1; } u.uP.value = Math.max(0, u.uP.value - dt * (u.uP.value > .5 ? .28 : 1.2)); yas.git(dt); can.git(dt); topY.git(dt); diz(t); } };
  };
  YAP.cekic.anahtar = v => [v.w, v.boy].join();
  Object.assign(MV.duzenek.OLCU, { dolap: { r: 4, n: 4, hiz: 28 }, cekic: { w: 2.6, boy: 9 } });
})();
