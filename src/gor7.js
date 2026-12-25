/* 7. dünya (oyuncak) düzeneklerinin görünüşü: `araba` (kurmalı teneke araba) ve `yayli` (sürprizli kutu). Fizik: duz7.js. Sahibi: gor7.
   Her düzenek tek ağ + tek mürekkep çizgisi (2 çizim): oynayan parçalar (teker, anahtar, kapak, yay, ok yastık) kemiklere bağlıdır. */
(function () {
  'use strict';
  const D = MV.duzenek; if (!D || !D.YAP) return;
  const { YAP, sakla, M, ID, birles, kutu } = D, AZ = !MV.pc, PI = Math.PI, IKI = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), kis = (x, a, b) => x < a ? a : x > b ? b : x, us = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k), kar = (a, b, k) => a + (b - a) * k;
  const N = (cok, az) => AZ ? az : cok;

  /* düzgün yüzey: f(u,v,out) → konum; dikmeler sayısal türevden (dikişte kopmaz) */
  function yuzey(f, nu, nv) {
    const P = [], K = [], T = [], I = [], a = V(), b = V(), c = V(), d = V(), e = 1e-3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, w = kis(u, .004, .996); f(u, v, a); P.push(a.x, a.y, a.z); T.push(v, u); f(w + e, v, b); f(w - e, v, c); b.sub(c); f(w, v + e, d); f(w, v - e, c); d.sub(c); b.cross(d).normalize(); K.push(b.x, b.y, b.z); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, r = q + nv + 1; I.push(q, r, q + 1, q + 1, r, r + 1); }
    const g = new THREE.BufferGeometry(), F = (x, k) => new THREE.Float32BufferAttribute(x, k); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(K, 3)); g.setAttribute('uv', F(T, 2)); g.setIndex(I); return g;
  }
  /* L: [parça no, geometri, matris, kemik | nokta → [kemik1, kemik2, pay]] */
  function deri(L) {
    const S = [], W = []; for (const [, g, , k] of L) { const n = g.attributes.position.count, q = g.userData.pay; for (let i = 0; i < n; i++) { if (q) { S.push(k, k + 1, 0, 0); W.push(1 - q[i], q[i], 0, 0); } else { S.push(k || 0, 0, 0, 0); W.push(1, 0, 0, 0); } } }
    const g = birles(L.map(([id, q, m]) => [id, q, m])); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(S, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); return g;
  }
  /* kemikler: [[ata | -1, x, y, z]…] (bağlama konumu ata uzayında) */
  function iskelet(g, m, KM, kalin) {
    const o = new THREE.SkinnedMesh(g, m), B = KM.map(([, x, y, z]) => { const b = new THREE.Bone(); b.position.set(x, y, z); return b; }); KM.forEach(([a], i) => (a < 0 ? o : B[a]).add(B[i]));
    o.updateMatrixWorld(true); o.bind(new THREE.Skeleton(B)); o.frustumCulled = false; MV.konturEkle(o, kalin); return { o, B };
  }
  function Yay(k, s) { this.x = 0; this.v = 0; this.k = k; this.s = s; } Yay.prototype.git = function (dt, h = 0) { const n = Math.max(1, Math.ceil(dt / .008)), e = dt / n; for (let i = 0; i < n; i++) { this.v += (this.k * (h - this.x) - this.s * this.v) * e; this.x += this.v * e; } return this.x; };

  const BAS = `
  const vec3 MUR=vec3(.0242,.0075,.0513);
  float kt(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
  float yil(vec2 p,float r){ const vec2 a=vec2(.809017,-.587785),b=vec2(-.809017,-.587785); p.x=abs(p.x); p-=2.*max(dot(a,p),0.)*a; p-=2.*max(dot(b,p),0.)*b; p.x=abs(p.x); p.y-=r; vec2 ba=.56*vec2(-a.y,a.x)-vec2(0.,1.); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
  float dol(float d){ return 1.-ks(0.,d); }
  /* iri parlak göz: q gözün birim dairesi, bk bakış, k açıklık */
  vec3 goz(vec2 q,vec2 bk,float k,vec3 kapak,vec3 i1,vec3 i2){
    vec3 c=mix(vec3(1.),R(206.,222.,250.),smoothstep(.15,1.,q.y)*.7); vec2 i=(q-bk)/vec2(.60,.68); float l=length(i);
    c=mix(c,i2*.45,1.-ks(1.,l)); c=mix(c,mix(i1,i2,smoothstep(-.7,.6,i.y)),1.-ks(.86,l)); c=mix(c,MUR,1.-ks(.54,l));
    c=mix(c,vec3(1.),1.-ks(.33,length(i-vec2(-.34,.42)))); c=mix(c,vec3(1.),1.-ks(.15,length(i-vec2(.38,-.40))));
    float s=(k*2.2-1.1)+(1.-k)*.0-q.y-(1.-k)*q.x*q.x*.35; c=mix(kapak,c,ks(0.,s)); c=mix(c,MUR,(1.-ks(.07,abs(s)))*step(k,.97)); return c; }
  `;

  /* ---------- KURMALI ARABA ---------- birim: en 3, boy 1.5, ortası 0; +x ileri */
  const TX = .86, TY = -.31, TR = .44, AN = [-1.02, .16, 0], ANE = .34; // teker yeri, anahtar dibi, anahtar eğimi
  function arabaGeo() {
    const L = [], govde = yuzey((u, v, o) => { const s = u * 2 - 1, x = 1.42 * Math.sign(s) * (1 - Math.pow(1 - Math.abs(s), 1.7)), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 1.42, 5)), .36), a = v * IKI, ust = .20 + .05 * Math.cos(x * 1.4) - .05 * MV.yum(.7, 1.4, x), alt = -.46, cy = (ust + alt) / 2 - .02 * x; o.set(x, cy + (ust - alt) / 2 * e * us(Math.sin(a), .62), .60 * e * us(Math.cos(a), .62)); }, N(44, 26), N(44, 26));
    const kabin = yuzey((u, v, o) => { const b = (u - .5) * PI, a = v * IKI, cb = us(Math.cos(b), .55), sb = us(Math.sin(b), .62), da = 1 - .17 * (sb + 1) / 2; o.set(-.20 + .74 * cb * us(Math.cos(a), .60) * da - .05 * sb, .30 + .44 * sb, .52 * cb * us(Math.sin(a), .60) * da); }, N(28, 18), N(40, 26));
    L.push([0, govde, M(), 0], [1, kabin, M(), 0]);
    for (const z of [-1, 1]) L.push([2, new THREE.SphereGeometry(.345, N(30, 18), N(22, 14)), M(1.00, .33, z * .36), 0]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const p = [[.001, .15], [.15, .15], [.26, .13], [.285, .10], [.30, .115], [.36, .125], [.415, .10], [.44, .05], [.44, -.05], [.40, -.11], [.25, -.12], [.001, -.12]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
      L.push([3, new THREE.LatheGeometry(p, N(36, 22)), M(x * TX, TY, z * .56, z * PI / 2, 0, 0), x > 0 ? 1 : 2]);
      L.push([4, new THREE.TorusGeometry(.505, .075, N(9, 6), N(22, 14), PI * .94), M(x * TX, TY, z * .56, 0, 0, PI * .03, 1, 1, 1.5), 0]); }
    for (const x of [-1, 1]) { const g = new THREE.CapsuleGeometry(.095, .86, N(6, 4), N(14, 10)); L.push([5, g, M(x * 1.40, -.40, 0, PI / 2), 0]); }
    /* kurma anahtarı: bilezik + mil + kelebek */
    const e = M(AN[0], AN[1], 0, 0, 0, ANE), an = (g, m) => L.push([6, g, e.clone().multiply(m), 3]);
    L.push([5, new THREE.CylinderGeometry(.15, .20, .14, N(20, 14)), e.clone().multiply(M(0, .06, 0)), 0]);
    an(new THREE.CylinderGeometry(.068, .068, .46, N(14, 10)), M(0, .30, 0)); an(new THREE.SphereGeometry(.13, N(16, 10), N(12, 8)), M(0, .56, 0));
    for (const s of [-1, 1]) an(new THREE.TorusGeometry(.195, .083, N(11, 7), N(28, 18)), M(s * .30, .66, 0, 0, 0, 0, 1.12, 1, 1.1));
    return deri(L);
  }
  YAP.araba = v => {
    const u = { uK: { value: 1 }, uY: { value: 1 }, uB: { value: new THREE.Vector2(.14, 0) }, uM: { value: 0 } };
    const m = MV.boya({ isl: .95, bas: BAS, u, desen: `${ID} vec3 kir=R(255.,72.,74.), koy=R(206.,30.,72.), kre=R(255.,244.,214.), alt=R(255.,204.,74.);
      if(id<.5){ c=mix(koy,kir,ks(-.34,p.y)); float y=p.y+.02*p.x;
        { float s=abs(y+.085)-.085; c=mix(c,R(214.,120.,40.),dol(s-.028)); c=mix(c,alt,dol(s)); }                                  // sarı kuşak
        if(abs(p.z)>.3){ isl=.28; vec2 q=vec2(p.x+.02,p.y+.10); float d=length(q)-.235; c=mix(c,koy*.8,dol(d-.03)); c=mix(c,kre,dol(d)); c=mix(c,R(63.,170.,255.),dol(yil(q,.17))); // kapıda yıldız
          vec2 r=vec2(mod(p.x,.24)-.12,p.y-.115); c=mix(c,koy*.75,dol(length(r-vec2(.008,-.010))-.026)); c=mix(c,R(255.,196.,186.),dol(length(r)-.018)); }                // teneke perçinleri
        if(p.x>1.02){ vec2 q=vec2(p.z,p.y+.07); float a0=abs(q.x)/.40, us=-.02+.10*a0*a0, al=us-(.20+.07*uM)*sqrt(max(0.,1.-a0*a0)); float d=max(q.y-us,al-q.y); d=max(d,abs(q.x)-.40);
          c=mix(c,kir,dol(abs(p.y+.09)-.32)); c=mix(c,MUR,dol(d-.030)); vec3 ag=mix(R(255.,120.,140.),R(120.,24.,70.),ks(-.13,q.y)); ag=mix(ag,vec3(1.),ks(us-.065,q.y)); c=mix(c,ag,dol(d)); } }
      else if(id<1.5){ c=mix(kir,min(kir*1.12+.03,1.),ks(.5,p.y)); c=mix(c,kre,ks(.615,p.y)); c=mix(c,koy,1.-ks(.012,abs(p.y-.615)));
        vec3 cam=mix(R(120.,206.,255.),R(216.,246.,255.),smoothstep(.12,.58,p.y)); float ya=abs(vNo.z)>abs(vNo.x)?1.:0., d; float X=p.x+.20;
        if(ya>.5){ d=min(kt(vec2(X-.265,p.y-.38),vec2(.215,.165),.07),kt(vec2(X+.265,p.y-.38),vec2(.215,.165),.07)); } else d=kt(vec2(p.z,p.y-.37),vec2(.34,.175),.08);
        float w=ya>.5?p.x:p.z*.8, s=fract((w+p.y*.6)*1.9+.12); cam=mix(cam,vec3(1.),(ks(.30,s)-ks(.48,s)+ks(.56,s)-ks(.62,s))*.75); c=mix(c,MUR,dol(d-.030)); c=mix(c,cam,dol(d)); duz=dol(d)*.8; isl=.4; }
      else if(id<2.5){ vec3 n0=normalize(p-vec3(1.00,.33,sign(p.z)*.36)), e=normalize(vec3(.62,.03,.78*uY)), sa=normalize(vec3(e.z,0.,-e.x))*uY; vec2 q=vec2(dot(n0,sa),dot(n0,e.y*vec3(0.)+vec3(0.,1.,0.)))/.83; float l=length(q), on=step(0.,dot(n0,e));
        c=kir; if(on>.5){ c=mix(c,MUR,1.-ks(1.09,l)); c=mix(c,goz(q,uB,uK,kir,R(96.,226.,150.),R(20.,136.,140.)),1.-ks(1.,l)); } isl=l<1.&&on>.5?.25:.8; }
      else if(id<3.5){ vec2 q=vec2(p.x-sign(p.x)*${TX.toFixed(2)},p.y-(${TY.toFixed(2)})); float r=length(q), t=atan(q.y,q.x);
        c=mix(R(64.,52.,104.),R(104.,90.,156.),ks(.40,r)*ks(.5,fract(t*3.1831))); c=mix(c,R(255.,250.,236.),(1.-ks(.345,r))); c=mix(c,MUR,1.-ks(.292,r)); c=mix(c,mix(R(63.,170.,255.),kre,ks(.5,fract(t*.7957+.25))),1.-ks(.27,r)); c=mix(c,MUR,1.-ks(.115,r)); c=mix(c,alt,1.-ks(.092,r)); isl=.45; }
      else if(id<4.5){ c=mix(koy,kir,ks(.42,b)); c=min(c*1.05,1.); isl=.9; }
      else if(id<5.5){ c=mix(R(150.,160.,206.),R(238.,244.,255.),ks(-.42,p.y)); isl=1.; }
      else { c=mix(R(240.,150.,36.),R(255.,216.,70.),ks(.42,gr(p.xy*3.+p.z*2.))); isl=1.; }` });
    const { o, B } = iskelet(sakla('arabaG', arabaGeo), m, [[-1, 0, 0, 0], [-1, TX, TY, 0], [-1, -TX, TY, 0], [0, ...AN]], 6), g = new THREE.Group(), eks = V(-Math.sin(ANE), Math.cos(ANE), 0), y = new Yay(300, 11); g.add(o);
    let yon = 1, w = 3, px = 0, tek = 0, an = 0, hiz = 0, kirp = 2, faz = 0, durum = 0, bak = 0, durT = 0;
    const koy = (x, yy, a) => { g.position.set(x, yy, 0); g.rotation.z = a; };
    return { grup: g, sifirla(v) { yon = (v.yon || 1) < 0 ? -1 : 1; w = v.w || 3; const h = v.h || 1.5; px = v.x || 0; koy(px, v.y || 0, (v.a && 0) || 0); o.scale.set(w / 3, h / 1.5, Math.min(w / 3, h / 1.5)); o.rotation.y = yon > 0 ? -.46 : PI + .46; u.uY.value = yon; tek = an = hiz = durum = durT = 0; y.x = y.v = 0; faz = px * 1.3; kirp = 1.6; u.uM.value = 0; },
      vur(e) { const ne = e && e.ne; y.v = ne === 'dur' ? -2.2 : -4.2; },
      guncelle(dt, t, q) {
        const G = q && q.g; let x = px; if (G) { x = G.x; koy(G.x, G.y, G.a || 0); durum = q.durum || 0; } const dx = (x - px) * yon; px = x; const hz = dt > 0 ? dx / dt : 0; if (Math.abs(dx) < 1.5) tek -= dx / (TR * w / 3);
        durT = durum === 1 ? durT + dt : 0;
        /* anahtar: beklerken tık tık döner ve geri kaçar (kurulmaya hazır), giderken fır fır, sonunda yavaşlar */
        const tk = t * .9 + faz, f = tk - Math.floor(tk), hed = durum === 1 ? 15 : 0; hiz = MV.yak(hiz, hed, durum === 1 ? 14 : 2.2, dt); an += hiz * dt; const tik = durum === 0 ? (Math.floor(tk) + MV.yum(0, .28, f) + .10 * Math.sin(kis((f - .28) / .4, 0, 1) * PI)) * .62 : 0;
        B[3].quaternion.setFromAxisAngle(eks, an + tik);
        B[1].rotation.z = B[2].rotation.z = tek;
        const tit = durum === 1 ? .022 : durum === 0 ? .011 * (.45 + .55 * MV.yum(.2, .8, Math.sin(t * 1.7 + faz))) : 0, s = Math.sin(t * (durum === 1 ? 46 : 38)), k = kis(y.git(dt), -.25, .2), n = durum === 1 ? 0 : Math.sin(t * 2.3 + faz) * .008;
        B[0].position.y = tit * s + k * .22; B[0].rotation.z = .011 * Math.sin(t * 29) * (tit / .011) * .6 + (durum === 1 ? .055 * Math.exp(-durT * 1.6) : 0); B[0].scale.set(1 - k * .35 - n, 1 + k + n, 1 - k * .35 - n);
        kirp -= dt; if (kirp < -.15) kirp = 2 + (t * 5.3 % 1) * 2.2; u.uK.value = MV.yak(u.uK.value, kirp < 0 && durum !== 1 ? 0 : 1, 26, dt);
        bak = MV.yak(bak, durum === 1 ? .22 : .13 + .05 * Math.sin(t * .8 + faz), 6, dt); u.uB.value.set(bak, .02 + .03 * Math.sin(t * .6)); u.uM.value = MV.yak(u.uM.value, durum ? 1 : 0, 8, dt);
      } };
  };

  /* ---------- YAYLI KUTU ---------- birim: en 2.2, boy 1.4, ortası 0 */
  const KB = -.42, L0 = 1.55, SAR = 4.6; // yayın dibi, bağlama boyu, sarım
  function yayliGeo() {
    const L = [], ek = (id, g, x, y, z, k = 0) => L.push([id, g, M(x, y, z), k]), n = N(4, 3);
    ek(0, kutu(2.02, 1.14, .14, .07, 0, n), 0, -.07, .66); ek(0, kutu(2.02, 1.14, .14, .07, 0, n), 0, -.07, -.66); for (const s of [-1, 1]) ek(1, kutu(.14, 1.14, 1.3, .07, 0, n), s * .95, -.07, 0); ek(2, kutu(1.9, .14, 1.3, .05, 0, 2), 0, -.56, 0);
    ek(3, kutu(2.2, .20, .22, .08, 0, n), 0, .53, .68); ek(3, kutu(2.2, .20, .22, .08, 0, n), 0, .53, -.68); for (const s of [-1, 1]) { ek(3, kutu(.22, .20, 1.3, .08, 0, n), s * .99, .53, 0); }
    ek(3, kutu(2.2, .18, 1.56, .08, 0, n), 0, -.61, 0);
    L.push([4, kutu(2.2, .17, 1.52, .08, 0, n), M(0, .70, 0), 1]); // kapak: menteşesi arkada
    L.push([5, new THREE.SphereGeometry(.13, N(14, 10), N(10, 8)), M(0, .72, .80), 1]);
    /* yay: noktanın payı orta çizginin yüksekliğidir; uzarken tel incelmez */
    { const nu = N(110, 64), nv = N(9, 6), r = .095, R0 = .40, T = [], g = yuzey((q, v, o) => { const a = q * SAR * IKI, rr = R0 * (1 - .12 * q), yy = KB + .06 + q * (L0 - .32), b = -v * IKI, k = Math.cos(b) * r, s = Math.sin(b) * r; o.set(Math.cos(a) * (rr + k), yy + s, Math.sin(a) * (rr + k)); }, nu, nv); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) T.push(i / nu); g.userData.pay = T; L.push([6, g, M(), 2]); }
    /* ok yastık: dolgun, köşeleri yuvarlak ok başı */
    const kose = [[0, .70], [.84, -.30], [0, -.06], [-.84, -.30]], ic = .17, sd = (x, y) => { let d = 9, w = 1; const P = kose.map(([a, b]) => [a * .72, b * .70 + .02]); for (let i = 0, j = 3; i < 4; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, k = kis((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(wx - ex * k, wy - ey * k)); const A = y >= ay, C = y < by, E = ex * wy > ey * wx; if ((A && C && E) || (!A && !C && !E)) w = -w; } return w * d - ic; };
    const yar = N(56, 52), RO = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * IKI; let lo = 0, hi = 1.4; for (let k = 0; k < 20; k++) { const o = (lo + hi) / 2; if (sd(Math.cos(a) * o, Math.sin(a) * o) < 0) lo = o; else hi = o; } RO.push(lo); }
    const ro = v => { const q = (v - Math.floor(v)) * 256, i = Math.floor(q); return kar(RO[i], RO[(i + 1) % 256], q - i); };
    L.push([7, yuzey((q, v, o) => { const b = q * PI, s = us(Math.sin(b), .72), a = -v * IKI; o.set(Math.cos(a) * ro(-v) * s, KB + L0 + Math.sin(a) * ro(-v) * s, -.36 * us(Math.cos(b), .8)); }, N(24, 14), yar), M(), 3]);
    return deri(L);
  }
  YAP.yayli = v => {
    const u = { uA: { value: 0 }, uT: { value: 0 }, uK: { value: 1 }, uM: { value: 0 }, uO: { value: 1 } };
    const m = MV.boya({ isl: .6, bas: BAS, u, desen: `${ID} vec3 mav=R(70.,150.,255.), lac=R(60.,86.,214.), kre=R(255.,246.,218.), alt=R(255.,204.,70.), tur=R(244.,140.,36.);
      if(id<1.5){ vec2 q=id<.5?p.xy:p.zy; if(id<.5&&p.z<.60||id>.5&&abs(p.x)<.90) c=R(70.,44.,120.); else {
          if(id<.5) q.x*=uO; vec2 e=vec2(q.x+q.y,q.x-q.y)*2.05; float k=mod(floor(e.x)+floor(e.y),2.); c=mix(mav,lac,ks(.5,k)); c=mix(c,lac*.75,1.-ks(-.50,p.y));
          if(id<.5){ vec2 z=(p.xy-vec2(0.,-.045))*vec2(uO,1.); float d=length(z)-.455; c=mix(c,MUR,dol(d-.030)); c=mix(c,kre,dol(d)); float s=sin(uA), w=cos(uA); vec2 r=vec2(z.x*w+z.y*s,-z.x*s+z.y*w)*.80;        // r.y: fırlatma yönü
              float ok=min(max(abs(r.x)-.095,abs(r.y+.14)-.20),max(abs(r.x)*.80+r.y*.62-.215,-r.y-.02)); vec3 oc=mix(R(34.,176.,110.),R(150.,236.,84.),ks(.55,sin(r.y*7.-uT*5.)*.5+.5)); c=mix(c,MUR,dol(d+.02)*dol(ok-.030)); c=mix(c,oc,dol(ok)*dol(d+.02)); } } }
      else if(id<2.5){ c=R(70.,44.,120.); isl=0.; }
      else if(id<3.5){ c=mix(tur,alt,ks(.40,fract((p.x+p.z*.7+p.y)*2.4)*.6+.2)); c=mix(alt,c,.45); vec2 r=vec2(mod(p.x+.22,.44)-.22,p.y-(p.y>0.?.53:-.61)); if(p.z>.7){ c=mix(c,tur*.7,dol(length(r-vec2(.008,-.010))-.050)); c=mix(c,kre,dol(length(r)-.038)); } isl=.9; }
      else if(id<4.5){ if(vNo.y<-.5){ vec2 q=vec2(p.x,p.z); float d=kt(q,vec2(.98,.64),.16); c=mix(alt,R(255.,150.,190.),dol(d)); float t=atan(q.x,q.y+.05); c=mix(c,R(255.,196.,214.),dol(d)*ks(.5,fract(t*2.2282+uT*.05))); float y=yil(vec2(q.x,q.y+.02),.40); c=mix(c,tur,dol(y-.035)); c=mix(c,R(255.,232.,110.),dol(y)); duz=.6; } else c=mix(mav,lac,ks(.5,fract(p.x*1.6))); isl=.5; }
      else if(id<5.5){ c=alt; isl=1.; }
      else if(id<6.5){ c=mix(R(150.,150.,214.),R(240.,246.,255.),ks(.35,b*0.+vNo.y*.5+.5)); isl=1.; }
      else { vec2 q=vec2(p.x,p.y-${(KB + L0).toFixed(2)}); c=mix(R(30.,170.,120.),R(120.,226.,84.),smoothstep(-.40,.30,q.y)); c=mix(c,R(214.,252.,120.),ks(.42,q.y+.10*gr(p.xy*5.))*.8);
        if(p.z>0.){ float ax=abs(q.x); vec2 e=(vec2(ax-.205,q.y-.115))/vec2(.150,.185); vec2 e2=vec2(e.x*sign(q.x),e.y); float l=length(e); c=mix(c,R(255.,120.,120.),(1.-ks(.10,length((vec2(ax-.43,q.y+.12))*vec2(.8,1.1))))*.75); c=mix(c,MUR,1.-ks(1.16,l)); c=mix(c,goz(e2,vec2(0.,.05),uK,R(96.,214.,100.),R(110.,196.,255.),R(54.,84.,220.)),1.-ks(1.,l));
          vec2 g=vec2(ax,q.y+.115); float us=.045*g.x*g.x/.02, al=us-(.05+.09*uM)*(1.-g.x*g.x/.0196); float dd=max(max(g.y-us*.4,al-g.y),g.x-.14); c=mix(c,MUR,dol(dd-.024)); c=mix(c,R(214.,50.,90.),dol(dd)); } isl=.55; }` });
    const { o, B } = iskelet(sakla('yayliG', yayliGeo), m, [[-1, 0, -.7, 0], [0, 0, 1.32, -.72], [-1, 0, KB, 0], [-1, 0, KB + L0, 0]], 6), g = new THREE.Group(), uz = new Yay(210, 8), kp = new Yay(150, 9), ez = new Yay(320, 12); g.add(o);
    let yuk = 0, yh = .7, yw = 2.2, en = 1, egil = 0, eg = 0, faz = 0, kirp = 2, k = 0, at = 0;
    return { grup: g, sifirla(v) { const w = v.w || 2.2, h = v.h || 1.4; g.position.set(v.x || 0, v.y || 0, 0); yh = h / 2; yw = w; yuk = 0; o.scale.setScalar(h / 1.4); en = u.uO.value = (w / 2.2) / (h / 1.4); o.rotation.y = -.10; // kutu enine uzar, yay ve ok başı biçimini korur
        eg = ((v.a === undefined ? 90 : v.a) - 90) * PI / 180; eg = Math.atan2(Math.sin(eg), Math.cos(eg)); u.uA.value = eg; faz = (v.x || 0) * 1.1; uz.x = uz.v = ez.x = ez.v = 0; kp.x = 1.78; kp.v = 0; k = at = 0; },
      vur(e) { const ne = e && e.ne; if (ne === 'firlat') { uz.v = 24; ez.v = 5; kp.v = 14; at = .55; k = 0; } else { ez.v = -4; kirp = .2; } },
      guncelle(dt, t, q, D) {
        const hk = q ? kis(q.k || 0, 0, 1) : 0; k = hk > k ? MV.yak(k, hk, 30, dt) : hk; at = Math.max(0, at - dt); { const c = D && D.ucan && D.ucan.g, yak = c && at <= 0 && Math.abs(c.x - g.position.x) < 2.4 && Math.abs(c.y - g.position.y - 1.6) < 1.9; egil = MV.yak(egil, yak ? 1 : 0, 14, dt); } // Pırıl gelirken başını eğer
        { let var1 = 0; const L = D && D.blok, ax = g.position.x, ay = g.position.y + yh; if (L) for (let i = 0; i < L.length; i++) { const b = L[i], c = b.g; if (b.canli && c && Math.abs(c.x - ax) < yw * .42 && c.y > ay && c.y0 < ay + .5 && c.y1 > ay + .1) { var1 = 1; break; } } yuk = MV.yak(yuk, var1, var1 ? 20 : 9, dt); if (var1 && k < .95) k = Math.max(k, yuk * .95); } // üstünde parça duruyorsa kutunun içinde bekler; parça gidince fırlayıp çıkar
        const nef = Math.sin(t * 2.6 + faz), hop = Math.pow(Math.max(0, Math.sin(t * 1.25 + faz)), 14) * .13, u0 = uz.git(dt, 0), boy = Math.max(.42, kar(1.92 + .03 * nef + hop - .55 * egil, .62, k) + kis(u0, -.55, 1.5)), e = kis(ez.git(dt, -.24 * k), -.36, .2);
        B[0].scale.set(en * (1 - e * .45), 1 + e, 1 - e * .3);
        const ka = kp.git(dt, k > .02 ? 1.05 : 1.80 + .015 * nef); B[1].rotation.x = -kis(ka, .2, 2.15);
        /* yay kutudan dik çıkar, başa doğru fırlatma yönüne kıvrılır */
        const c = Math.cos(eg), s = Math.sin(eg), dik = .62 * Math.min(1, boy / 1.2), yb = KB + e * .3; B[2].position.y = yb; B[2].rotation.z = 0; const r = Math.max(0, boy - dik); B[3].position.set(-s * r, yb + dik + c * r, 0); B[3].rotation.z = eg + Math.sin(t * 2.1 + faz) * .035 * (1 - k); const x = kis(u0 * .22, -.16, .25); B[3].scale.set(1 - x * .6 + k * .10, 1 + x - k * .22, 1);
        kirp -= dt; if (kirp < -.15) kirp = 2.1 + (t * 6.1 % 1) * 2; u.uK.value = MV.yak(u.uK.value, kirp < 0 || k > .3 ? 0 : 1, 28, dt); u.uM.value = MV.yak(u.uM.value, at > 0 ? 1 : .25, 12, dt); u.uT.value = t;
      } };
  };
})();
