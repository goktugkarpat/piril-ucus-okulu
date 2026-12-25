/* Minik ahtapot: yumuşacık koca başlı, meraklı, her kolu ayrı telden çalan bebek. Deniz altının arkadaşı. Model: model/ahtapot.js (gecici/ahtapot/uret.js). Sahibi: kar_ahtapot ajanı.
   const K = await MV.kar_ahtapot.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, birak() }
   grup başlangıcı AYAK hizası; gövde ortası y = merkez. Dönüş/ölçek verme, yalnız konum ver.
   Durumlar: bekle · mahsur · dus · in · kos {yon:-1|1} (kollarını toplayıp hop hop süzülür) · sevin · selam. el(v): şemsiyeyi tutan kolun ucu. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.38;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* kanal: [ad, sıklık, sönüm]. g: gövde, k: kafa, ez: ezilme/uzama */
  const KA = [['yy', 5, .5], ['ez', 4.4, .28], ['gx', 3.2, .6], ['gy', 3, .65], ['gz', 3.2, .5], ['kx', 3.4, .55], ['ky', 3, .7], ['kz', 3, .5], ['dn', 2.4, .8], ['cene', 7, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9]];
  /* kollar: 0 sol el, 1 sağ el, sonra 6 ayak (ön, yan, arka çiftleri). Her kolda 4 kemik; dibi çevik, ucu gecikmeli */
  const ACI = [24, 156, 58, 122, -22, 202, -68, 248].map(a => a * PI / 180), YF = [3.4, 2.9, 2.5, 2.1], YZ = [.52, .42, .34, .28];
  const KEM = [[[0.1827,0.3128,0.0813],[0.2923,0.2973,0.1302],[0.3928,0.2965,0.1749],[0.4842,0.317,0.2156]],[[-0.1827,0.3128,0.0813],[-0.2923,0.2973,0.1302],[-0.3928,0.2965,0.1749],[-0.4842,0.317,0.2156]],[[0.0795,0.1958,0.1272],[0.1431,0.1023,0.229],[0.1961,0.0687,0.3138],[0.2385,0.078,0.3816]],[[-0.0795,0.1958,0.1272],[-0.1431,0.1023,0.229],[-0.1961,0.0687,0.3138],[-0.2385,0.078,0.3816]],[[0.1391,0.1958,-0.0562],[0.2503,0.1023,-0.1011],[0.3431,0.0687,-0.1386],[0.4172,0.078,-0.1686]],[[-0.1391,0.1958,-0.0562],[-0.2503,0.1023,-0.1011],[-0.3431,0.0687,-0.1386],[-0.4172,0.078,-0.1686]],[[0.0562,0.1958,-0.1391],[0.1011,0.1023,-0.2503],[0.1386,0.0687,-0.3431],[0.1686,0.078,-0.4172]],[[-0.0562,0.1958,-0.1391],[-0.1011,0.1023,-0.2503],[-0.1386,0.0687,-0.3431],[-0.1686,0.078,-0.4172]]];
  const UC = [[0.5527,0.37,0.2461],[-0.5527,0.37,0.2461],[0.265,0.125,0.424],[-0.265,0.125,0.424],[0.4636,0.125,-0.1873],[-0.4636,0.125,-0.1873],[0.1873,0.125,-0.4636],[-0.1873,0.125,-0.4636]], KAFA = [0, .36, 0], TEPE = [0, .70, 0], GOVDE = [0, .20, 0];
  /* deri rengi: gövde ve göz kapağı aynı işlevi kullanır */
  const BAS = `vec3 ahDeri(vec3 p,vec3 n){ vec3 c=mix(R(255.,150.,116.),R(255.,108.,112.),smoothstep(.34,.78,p.y)); c=mix(c,R(240.,76.,112.),smoothstep(.74,1.02,p.y)*.75);
    float f=gr(p.xy*vec2(7.,5.)+p.z*4.), f2=gr(p.yx*vec2(15.,11.)+p.z*9.+7.); c=mix(c,c*vec3(.94,.80,.90),smoothstep(.45,.75,f)*.75); c=mix(c,min(c*vec3(1.02,1.16,1.10),1.),smoothstep(.55,.85,f2)*.7);
    float yz=(1.-smoothstep(.55,1.,length((p.xy-vec2(0.,.52))/vec2(.33,.25))))*smoothstep(.02,.20,p.z); c=mix(c,R(255.,178.,146.),yz*.62); float yn=length((vec2(abs(p.x),p.y-.445)-vec2(.232,.030))/vec2(.062,.043)); if(p.z>.1) c=mix(c,R(255.,84.,122.),(1.-smoothstep(.45,1.15,yn))*.72); if(p.z>.1) c=mix(c,R(255.,206.,200.),(1.-smoothstep(.7,1.1,length((vec2(abs(p.x),p.y-.445)-vec2(.250,.036))/vec2(.013,.008))))*.7); return c; }`;
  const GOZ = `
    vec2 q=vU; vec3 dr=ahDeri(vP-normalize(vNo)*(.030*sqrt(max(0.,1.-dot(vU-vec2(vU.x>0.?2.:-2.,0.),vU-vec2(vU.x>0.?2.:-2.,0.))/1.277))-.003),vNo); float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.16; float bl=length(b); b*=min(1.,.40/max(bl,1e-4));
    c=mix(R(255.,254.,250.),R(192.,206.,244.),smoothstep(.34,1.,q.y)*.75);
    vec2 d=(q-b)*vec2(1.,1.05); float r=length(d), ir=.735*uIri.x;
    vec3 iris=mix(R(22.,34.,110.),R(24.,140.,190.),smoothstep(.20,-.62,d.y)); iris=mix(iris,R(120.,244.,226.),smoothstep(.60,.05,length(d-vec2(0.,-.50)))*.80);
    c=mix(iris,c,ks(ir,r)); c=mix(c,R(43.,21.,64.),ks(ir-.06,r)*(1.-ks(ir+.025,r))); c=mix(R(32.,14.,46.),c,ks(.50*uIri.y,r));
    vec2 h=q-b*.75; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.225,.30))/vec2(.205,.225)))); c=mix(vec3(1.),c,ks(.105,length(h-vec2(.235,-.24)))); c=mix(vec3(1.),c,1.-(1.-ks(.05,length(h-vec2(.03,-.47))))*.8);
    duz=.88;
    /* kapaklar göz yüzeyine çizilir: uGz = (üstten kapanma, alttan gülen kapanma). Yarım hâl bıkkın değil, gülümser */
    { vec2 gz=uGz; float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), d=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cz=1.-ks(ku,d); c=mix(c,dr,kp); duz=mix(duz,0.,kp); isl=mix(isl,.16,kp); c=mix(c,R(43.,21.,64.),cz); duz=max(duz,cz); }
    { float hr=ks(1.,length(q0)), ac=smoothstep(.62,.93,max(uGz.x,uGz.y)); c=mix(c,mix(R(43.,21.,64.),dr,ac),hr); duz=mix(duz,1.-ac,hr); }`;
  /* benekler, yanak, kaş, ağız, vantuzlar ve deniz yıldızı yüzeye çizilir (her boyda keskin). uAg = (açıklık, gülüş, büzülme, yanak) */
  const DERI = `
    if(vU.x>2.2){ float k=(vU.x-3.)/.9; c=mix(R(255.,222.,104.),R(255.,158.,58.),smoothstep(.45,1.05,k)); float nk=min(length(vec2((k-.52)*1.25,(1.-vU.y)*.32))/.15,k/.13); c=mix(R(255.,247.,205.),c,ks(1.,nk)); { float m=ks(.955,k); c=mix(c,R(43.,21.,64.),m); duz=m; } }
    else { c=ahDeri(vP,vNo); float t=vU.x, el=step(.2,vP.y);
      vec3 an=mix(vec3(0.,-1.,0.),vec3(0.,-.62,.78),el); float al=smoothstep(.12,.62,dot(vNo,an))*smoothstep(mix(.12,.34,el),mix(.2,.46,el),t); c=mix(c,R(255.,112.,104.),smoothstep(.25,.6,t)*(1.-al)*.6); c=mix(c,R(255.,222.,190.),al);
      { float n=9., u=t*n, h=fract(u)-.5, no=floor(u); vec2 v=vec2(h/n*.50,mix(vU.y*.2,abs(vU.y)*.2-mix(.036,.018,t),el)); float r=length(v)/mix(.024,.014,t), va=al*step(3.,no)*step(no,8.); c=mix(c,R(255.,142.,136.),(1.-ks(1.,r))*va); c=mix(c,R(222.,84.,110.),(1.-ks(.45,r))*va); }
      { vec2 b=vP.xy; float z=step(0.,vP.z), d=9.; d=min(d,length((b-vec2(-.150,.865))/vec2(.052,.038))); d=min(d,length((b-vec2(-.045,.915))/vec2(.034,.024))); d=min(d,length((b-vec2(-.225,.790))/vec2(.026,.024))); d=min(d,length((b-vec2(.045,.850))/vec2(.026,.020))); vec2 e=vec2(abs(vP.x),vP.y); float da=min(length((vec2(vP.z,vP.y)-vec2(-.13,.72))/vec2(.050,.056)),length((vec2(vP.z,vP.y)-vec2(-.03,.56))/vec2(.030,.034)))+step(vP.z,0.)*0.; float db=min(length((b-vec2(.11,.70))/vec2(.055,.060)),min(length((b-vec2(-.10,.62))/vec2(.045,.050)),length((b-vec2(.02,.84))/vec2(.040,.034)))); d=mix(db,d,z); d=min(d,da+step(abs(vP.x),.25)*9.); c=mix(c,R(226.,64.,104.),(1.-ks(1.,d))*.75); }
      vec3 Q=vP-vec3(0.,.445,0.); float ax=abs(Q.x); if(Q.z>.10&&vP.y>.33&&vP.y<.80){
        float yn=length((vec2(ax,Q.y)-vec2(.232,.030))/vec2(.075,.055)); c=mix(c,R(255.,84.,122.),(1.-smoothstep(.45,1.15,yn))*.6*min(uAg.w,1.));
        { vec2 k=vec2(ax-.150,Q.y-.326-.020*uAg.z); k.y+=k.x*k.x*5.; float kd=length(vec2(max(abs(k.x)-.030,0.),k.y)); c=mix(c,R(150.,34.,84.),(1.-ks(.0105,kd))*.95); }
        float gen=mix(.034+.040*uAg.y,.030,uAg.z)+.022*uAg.x*(1.-uAg.z), tt=clamp(Q.x/gen,-1.,1.), kv=(.026*uAg.y+.003)*(1.-uAg.z), ka=sqrt(max(0.,1.-tt*tt));
        float ort=.006-.008*uAg.y-.004*uAg.z*uAg.x, ust=ort+kv*tt*tt+uAg.z*.024*ka*uAg.x, alt=ort+kv*tt*tt-uAg.x*mix(.080,.044,uAg.z)*pow(ka,mix(.85,1.,uAg.z));
        float s=max(Q.y-ust,alt-Q.y); s=max(s,(ax-gen)*.6); float e=length(vec2(length(dFdx(vP)),length(dFdy(vP))))*.7071+1e-7, w=.0062;
        float ds=ax>gen?length(vec2(ax-gen,Q.y-ort-kv)):uAg.x<.02?abs(Q.y-ust)*.9:s, icte=(1.-smoothstep(-e,e,ds))*step(.02,uAg.x), dis=1.-smoothstep(w-e,w+e,ds);
        vec2 dk=vec2(Q.x/(gen*.66),(Q.y-(alt+.003))/max(.040*uAg.x+.003,.003)); float dil=1.-ks(1.,length(dk));
        vec3 ag=mix(R(170.,36.,84.),R(112.,22.,72.),smoothstep(.0,-.04,Q.y-ust)); ag=mix(ag,R(255.,142.,150.),dil); c=mix(c,R(43.,21.,64.),dis); c=mix(c,ag,icte*smoothstep(0.,e*2.,-ds-w*.35)); duz=max(duz,max(dis,icte)); }
    }`;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), YU = new THREE.Vector3(0, 1, 0), EKS = ACI.map(a => new THREE.Vector3(-sin(a), 0, cos(a)));
  let kalip = null;                                                  // model bir kez açılır; geometri paylaşılır
  function kalipAl() { return kalip || (kalip = ac0().catch(e => { kalip = null; throw e; })); }
  async function ac0() { // ikili dosya: nicelenmiş nokta, dikme, uv, deri + göz kubbeleri
    await MV.modelGetir('ahtapot'); const b = MV.model.ahtapot; if (!b) throw new Error('ahtapot modeli yok'); MV.model.ahtapot = null; const u = await MV.b64(b); await MV.nefes(); const [n, m, gn, gm] = new Uint32Array(u.buffer, 0, 4); let y = 16;
    const I16 = (s, k) => { const a = new Int16Array(u.buffer, y, s), f = new Float32Array(s); y += s * 2; for (let i = 0; i < s; i++) f[i] = a[i] / k; return f; }, U16 = s => { const a = new Uint16Array(u.buffer.slice(y, y + s * 2)); y += s * 2; return a; }, A = (a, k, nrm) => new THREE.BufferAttribute(a, k, nrm);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', A(I16(n * 3, 20000), 3)); g.setAttribute('normal', A(I16(n * 3, 32000), 3)); g.setAttribute('uv', A(I16(n * 2, 6000), 2)); g.setAttribute('skinIndex', A(U16(n * 4), 4)); g.setAttribute('skinWeight', A(U16(n * 4), 4, true)); g.setIndex(A(U16(m), 1));
    const z = new THREE.BufferGeometry(); z.setAttribute('position', A(I16(gn * 3, 20000), 3)); z.setAttribute('normal', A(I16(gn * 3, 32000), 3)); z.setAttribute('uv', A(I16(gn * 2, 6000), 2)); z.setIndex(A(U16(gm), 1)); await MV.nefes();
    MV.yumusakN(g); const ck = new Float32Array(n), uv = g.attributes.uv, dn = g.attributes.dn; for (let i = 0; i < n; i++) { const t = uv.getX(i), yl = t > 2.2, s = yl ? .6 : 1 - .45 * yum(.1, .8, t); ck[i] = yl ? -.2 : -.22 * yum(.2, .9, t); dn.setXYZ(i, dn.getX(i) * s, dn.getY(i) * s, dn.getZ(i) * s); } g.setAttribute('ck', A(ck, 1)); g.computeBoundingSphere(); return { deri: g, goz: z };
  }
  async function yap() {
    const G0 = await kalipAl(); await MV.nefes(); const grup = new THREE.Group(), ic = new THREE.Group(), L = [], kem = (ad, p, ust, up) => { const b = new THREE.Bone(); b.name = ad; b.position.set(p[0] - (up ? up[0] : 0), p[1] - (up ? up[1] : 0), p[2] - (up ? up[2] : 0)); if (ust) ust.add(b); L.push(b); return b; };
    const kok = new THREE.Group(), alt = kem('alt', [0, 0, 0], kok), govde = kem('govde', GOVDE, alt), kafa = kem('kafa', KAFA, govde, GOVDE), tepe = kem('tepe', TEPE, kafa, KAFA), KOL = KEM.map((P, i) => { const o = []; P.forEach((p, k) => o.push(k ? kem('kol' + i + k, p, o[k - 1], P[k - 1]) : kem('kol' + i + k, p, i < 2 ? govde : alt, i < 2 ? GOVDE : null))); return o; });
    const u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() } }, uD = { uAg: { value: new THREE.Vector4(0, 1, 0, 0) } };
    const deri = new THREE.SkinnedMesh(G0.deri, MV.boya({ isl: .16, yum: .12, bas: BAS, desen: DERI, u: uD })), goz = new THREE.Mesh(G0.goz, MV.boya({ isl: 0, yum: .12, bas: BAS, desen: GOZ, u })); deri.name = 'deri'; goz.name = 'goz'; kok.add(deri); kok.updateMatrixWorld(true); deri.bind(new THREE.Skeleton(L)); goz.position.set(-KAFA[0], -KAFA[1], -KAFA[2]); kafa.add(goz);
    deri.frustumCulled = goz.frustumCulled = false; const cz = MV.konturEkle(deri, 2.4, { geri: .10 }); cz.frustumCulled = false; ic.add(kok); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'ahtapot';
    const S = {}, h = {}, sy = () => ({ x: 0, v: 0 }); KA.forEach(([k]) => { S[k] = sy(); });
    const kal = KEM.map(() => [0, 1, 2, 3].map(sy)), sag = KEM.map(() => [0, 1, 2, 3].map(sy)), hk = KEM.map(() => [0, 0, 0, 0]), hs = KEM.map(() => [0, 0, 0, 0]); // kaldırma ve öne savurma: yaylar + hedefler
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), faz: MV.rnd() * 6, adim: 0, yon: -1, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, sag: 0, xk: 0, t1: sy(), t2: sy(), t3: sy(), pvx: 0, pvy: 0 };
    const bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } }, hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.0; } }, havada = () => D.ad === 'mahsur' || D.ad === 'dus' || D.ad === 'in';
    /* kol i'nin dört kemiğine kaldırma (a b c d) ve öne savurma ekle */
    const kol = (i, m, a, b, c, d) => { const q = hk[i]; q[0] += a * m; q[1] += b * m; q[2] += c * m; q[3] += d * m; }, sav = (i, m, a, b, c, d) => { const q = hs[i]; q[0] += a * m; q[1] += b * m; q[2] += c * m; q[3] += d * m; };
    const eller = (m, a, b, c, d) => { kol(0, m, a, b, c, d); kol(1, m, a, b, c, d); }, ellerS = (m, a, b, c, d) => { sav(0, m, a, b, c, d); sav(1, m, a, b, c, d); }, ayaklar = (m, a, b, c, d) => { for (let i = 2; i < 8; i++) kol(i, m, a, b, c, d); };
    const dalga = (i, w, g) => { const q = hk[i]; for (let k = 0; k < 4; k++) q[k] += g * (.35 + .25 * k) * sin(w - k * .85); }; // dipten uca yürüyen dalga
    function elSalla(sagda, s, z) { const y = sagda ? 1 : 0, w = s * 11; kol(y, z, .02, .34, .50 + .20 * sin(w), .14 + .45 * sin(w - .9)); kol(1 - y, z, -.05, 0, .15, .2); h.kz += (sagda ? -.13 : .13) * z; h.gz += (sagda ? .05 : -.05) * z; }

    /* ---------- küçük işler: f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      vantuz: { L: 3.2, f(p, s) { // ayakları yere yapışmış: uzar, uzar… plop!
        if (p < .56) { const a = yum(.04, .5, p), t = sin(s * 24) * a; h.ez += .20 * a + .012 * t; h.yy += .02 * a; h.kx -= .10 * a; h.goz = p > .24 ? 1 : 0; h.yanak = .9 * a; h.gulus = .25; h.kz += .05 * t; eller(a, .05, .32, .50, .20); for (let i = 2; i < 8; i++) kol(i, a, 0, 0, .1, .2); }
        else { bir(1, () => { S.ez.v -= 3; hopla(2.0); }); const q = zarf((p - .56) / .44, .06, .8); h.gulus = 1; h.kamera = 1; h.saskin = p < .72 ? .8 * q : 0; h.cene = max(h.cene, .7 * q); h.mutlu = p > .76 ? 1 : 0; eller(q, .02, .25, .5, .4); if (D.y > .02) ayaklar(1, .30, .15, -.1, -.3); } } },
      dalga: { L: 4.0, f(p, s, z) { // kollarını sırayla dalgalandırır, gözüyle izler
        for (let i = 0; i < 8; i++) { const a = ACI[i], g = max(0, cos(a - PI / 2 + s * 3.4)); kol(i, z * g * g, i < 2 ? .02 : .30, i < 2 ? .28 : .35, .55, .5); } h.gzx = -.8 * sin(s * 3.4) * z; h.gzy = -.35 * z; h.kz += .10 * sin(s * 3.4) * z; h.gz -= .04 * sin(s * 3.4) * z; h.gulus = 1; h.cene = max(h.cene, .25 * z); h.mutlu = p > .82 ? 1 : 0; if (p > .8) h.kamera = 1; } },
      pofur: { L: 3.0, f(p, s) { // yanaklarını şişirir, balon gibi olur, pofff
        if (p < .55) { const a = yum(.03, .48, p); h.sis = .11 * a; h.yanak = 1.3 * a; h.gulus = .1; h.saskin = .25 * a; h.kamera = 1; h.goz = 0; h.kx -= .05 * a; eller(a, .05, .15, .2, .3); }
        else { bir(1, () => { S.ez.v -= 3.4; S.kz.v += 3; }); const q = zarf((p - .55) / .45, .05, .55), w = s * 26; h.saskin = p < .72 ? 1 : 0; h.cene = max(h.cene, (p < .72 ? .8 : .5) * q); h.kz += .10 * sin(w) * q; h.gulus = 1; h.kamera = 1; h.mutlu = p > .76 ? 1 : 0; for (let i = 0; i < 8; i++) kol(i, q, .05, .08, .18 * (1 + sin(w + i)), .2 * (1 + sin(w + i - 1))); } } },
      dans: { L: 4.2, f(p, s, z) { // yan yan kıvrılır, kollar ters dalgalanır, bir tur
        const w = s * 2 * PI * 1.35; h.gz += .13 * sin(w) * z; h.kz -= .20 * sin(w - .5) * z; h.ez += .045 * cos(w * 2) * z; h.gulus = 1; h.cene = max(h.cene, .35 * z); kol(0, z, -.05 + .15 * sin(w), .18 + .22 * sin(w - .7), .35 + .35 * sin(w - 1.4), .3 + .4 * sin(w - 2.1)); kol(1, z, -.05 - .15 * sin(w), .18 - .22 * sin(w - .7), .35 - .35 * sin(w - 1.4), .3 - .4 * sin(w - 2.1)); for (let i = 2; i < 8; i++) kol(i, z, .03, .06, .28 * (1 + sin(w * 2 + i)), .25 * (1 + sin(w * 2 + i - .8))); h.mutlu = p > .52 && p < .82 ? 1 : 0; h.tur = 2 * PI * yum(.55, .80, p); h.kamera = 1; } },
      selam: { L: 2.4, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .5 * z); } },
      gidik: { L: 2.8, f(p, s, z) { // kıkır kıkır güler
        const w = s * 27; h.ez += .035 * sin(w) * z; h.kx -= .10 * z; h.kz += .07 * sin(w * .5) * z; h.gulus = 1; h.cene = max(h.cene, (.55 + .2 * sin(w)) * z); h.mutlu = p > .1 && p < .85 ? 1 : 0; h.yanak = .8 * z; h.kamera = 1; eller(z, -.02, .05, .25 + .1 * sin(w), .3); ellerS(z, .30, .32, .28, .18); for (let i = 2; i < 8; i++) kol(i, z, 0, .02, .15 + .12 * sin(w * .5 + i * 2), .2 + .2 * sin(w * .5 + i * 2 - 1)); } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa yaslanıp dışarı bakar
        h.gx += .13 * z; h.kx -= .05 * z; eller(z, -.04, .12, .34, .30); ellerS(z, .36, .30, .10, 0); h.yanak = .9 * z; h.kamera = 1; h.gzx = .6 * sin(s * 2.6) * z; h.gulus = .9; h.kz += .10 * sin(s * 2.6 - .5) * z; } },
      takla: { L: 3.0, f(p, s) { const q = yum(.12, .86, p); h.dongu = -2 * PI * q; const c = zarf(p, .15, .85); eller(c, -.04, .18, .35, .35); ayaklar(c, .25, .1, -.1, -.2); h.cene = max(h.cene, .6 * c); h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; h.kamera = 1; } }
    };
    const SIRA = { bekle: ['dalga', 'vantuz', 'dans', 'gidik', 'pofur', 'selam'], mahsur: ['selam', 'cam', 'selam', 'takla', 'selam', 'pofur'] }; let sn = Math.floor(MV.rnd() * 6);

    /* ---------- durumlar ---------- */
    const yuzer = (t, f, g, top) => { const w = t * f + D.faz, a = sin(w); for (let i = 2; i < 8; i++) { kol(i, 1, (top ? -.20 : -.42) + (top ? .12 : .20) * a, (top ? .06 : -.10) + .16 * sin(w - .8), (top ? .30 : .10) + .22 * sin(w - 1.6 + i * .3), .20 + .28 * sin(w - 2.4 + i * .3)); } h.ez += g * sin(w + .6); }; // denizanası gibi toplanıp açılır
    const DUR = {
      bekle(s, t) { const w = t * 2.1 + D.faz, n = sin(w); h.ez += .018 * n; h.gz += .03 * sin(w * .5); h.kz -= .055 * sin(w * .5 - .6); kol(0, 1, -.22 + .06 * n, -.08 + .07 * sin(w - .7), .28 + .10 * sin(w - 1.4), .48 + .16 * sin(w - 2.1)); kol(1, 1, -.22 + .06 * sin(w + .7), -.08 + .07 * sin(w), .28 + .10 * sin(w - .7), .48 + .16 * sin(w - 1.4)); for (let i = 2; i < 8; i++) { const q = max(0, sin(w * .8 + i * 1.7)); kol(i, 1, 0, .02 * q, .10 + .22 * q, .16 + .42 * max(0, sin(w * .8 + i * 1.7 - .7))); } h.gulus = .85; h.dn = -.24; isler(); },
      mahsur(s, t) { const w = t * 2.3 + D.faz; h.hava = 1; h.yy += .035 + .015 * sin(t * 1.7 + D.faz); h.gz += .07 * sin(t * 1.1 + D.faz); yuzer(t, 2.6, .02, true); kol(0, 1, .05 + .14 * sin(w), .10 + .16 * sin(w - .8), .18 + .22 * sin(w - 1.6), .25 + .3 * sin(w - 2.4)); kol(1, 1, .05 + .14 * sin(w + .7), .10 + .16 * sin(w - .1), .18 + .22 * sin(w - .9), .25 + .3 * sin(w - 1.7)); h.gulus = .9; h.dn = -.18; isler(); },
      dus(s, t) { const w = s * 19; h.hava = 1; kol(0, 1, .05 + .12 * sin(w), .30 + .18 * sin(w - .8), .42 + .3 * sin(w - 1.6), .18 + .4 * sin(w - 2.4)); kol(1, 1, .05 + .12 * sin(w + 1), .30 + .18 * sin(w + .2), .42 + .3 * sin(w - .6), .18 + .4 * sin(w - 1.4)); for (let i = 2; i < 8; i++) kol(i, 1, .06 + .10 * sin(w * .8 + i), .16 + .16 * sin(w * .8 + i - .8), .2 + .25 * sin(w * .8 + i - 1.6), .2 + .3 * sin(w * .8 + i - 2.4)); h.saskin = s < .5 ? 1 : .35; h.gulus = s < .5 ? .3 : 1; h.cene = .85; h.ez += .06; h.gzy = -.4; h.dn = -.1; },
      in(s, t) { const w = sin(t * 2.2 + D.faz); h.hava = 1; h.gz += .10 * w; kol(1, 1, .02 - .03 * w, .38, .52, .12); h.kz -= .05 + .06 * sin(t * 2.2 + D.faz - .7); yuzer(t, 4.2, .015); h.gulus = 1; h.cene = .3; h.dn = -.2;
        const p = (s % 3.2) / 1.9; if (p < 1 && s > .4) { const z = zarf(p, .2, .8), a = s * 11; kol(0, z, .02, .34, .50 + .20 * sin(a), .14 + .45 * sin(a - .9)); h.kamera = 1; h.cene = .5; } else { kol(0, 1, .05 + .1 * w, .1, .25 + .2 * sin(t * 5), .3 + .3 * sin(t * 5 - .9)); h.kx += .10; h.gzy = -.6; } },
      kos(s, t, dt) { // hop hop süzülür: iter, kollar arkada toplanır, yumuşak konar
        const hz = abs(D.vx) / BOY, yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon), f = kis(hz / 1.75, 1.5, 2.5), g = kis(hz / 1.5, 0, 1); D.yon = yon; D.adim += dt * f; const p = D.adim % 1, YER = .24; h.dn = yon * 1.0; h.gulus = 1; D.xs = -.05 * g * sin(p * 2 * PI) * yon;
        if (p < YER) { const q = sin(p / YER * PI); h.ez -= .15 * q; D.yk = 0; ayaklar(1, 0, .04, .16, .22); eller(1, -.12, -.05, .15, .3); h.gx += .06; }
        else { const q = (p - YER) / (1 - YER), k = sin(q * PI); D.yk = .23 * k * g; h.ez += .10 * sin(min(1, q * 1.6) * PI) - .02; h.hava = q < .6 ? 1 : 0; const to = yum(0, .25, q) * (1 - yum(.42, .72, q)); ayaklar(to, -.55, -.12, .05, .1); ayaklar(1 - to, .04, .05, .10, .2); eller(1, .02 + .10 * k, .15, .2 + .2 * k, .3); ellerS(1, -.25 * k, -.2 * k, -.1, 0); h.gx += .16 - .16 * q; }
        h.cene = .45; h.mutlu = (s % 1.7) > 1.1 ? 1 : 0; h.kamera = 1; D.kosu = 1; },
      sevin(s, t) { // hop hop, döner, el çırpar
        const T = 4.4, q = s % T; h.gulus = 1; h.cene = .62; h.dn = -.12; h.kamera = 1; if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) { h.ez -= .13; eller(1, -.05, .1, .2, .3); } else bir(6000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(2.05)); if (D.y > .02) { eller(1, .04, .34, .50 + .22 * sin(s * 26), .18 + .35 * sin(s * 26 - 1)); ayaklar(1, .24, .12, .05, -.05); h.mutlu = 1; } else { eller(.6, .03, .3, .5, .4); ayaklar(1, 0, .02, .12, .2); } h.gz += .07 * (n % 2 ? 1 : -1); }
        else if (q < 3.0) { const p = q - 2.0; h.tur = 2 * PI * yum(0, 1, p); eller(1, .05, .15, .3, .3); for (let i = 2; i < 8; i++) kol(i, 1, .02, .05, .25 + .2 * sin(s * 20 + i), .25 + .2 * sin(s * 20 + i - 1)); h.mutlu = 1; }
        else { const p = (q - 3.0) / 1.4, z = zarf(p, .15, .85), a = sin(s * 17); eller(z, .02, .06, .10, .15); ellerS(z, .52 + .10 * a, .44 + .10 * a, .34 + .08 * a, .08); h.ez += .03 * a * z; h.gz += .07 * sin(s * 8.5) * z; h.kz -= .13 * sin(s * 8.5 - .4) * z; for (let i = 2; i < 8; i++) kol(i, z, 0, .02, .2 * max(0, sin(s * 8.5 + i * PI)), .3 * max(0, sin(s * 8.5 + i * PI - .5))); } },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { // sıradaki şaka
      if (!D.is) { if ((D.ara -= dtS) > 0) return; const I = SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = I[sn++ % I.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1.1 + MV.rnd() * 1.9; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82));
    }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === D.ad) return; const eski = D.ad; if ((eski === 'in' || eski === 'dus') && !(ad === 'in' || ad === 'dus')) { S.ez.v -= 2.6; S.yy.x = 0; } // yumuşacık konar
      D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'mahsur') D.kuc = .88; if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') { D.ox = null; D.adim = 0; }
    }
    const kat = [0, 1, 2, 3].map(() => ({ e: 0, c: 0, q: 0, zw: 0, ww: 0 }));
    const yay4 = (s, h, K) => { const x = s.x - h, v = s.v; s.x = h + K.e * (x * K.c + (v + K.zw * x) * K.q); s.v = K.e * (v * K.c - (K.zw * v + K.ww * x) * K.q); };
    function guncelle(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) hk[i][k] = hs[i][k] = 0; h.goz = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = h.sis = 0; D.kosu = 0; D.xs = 0;
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); else D.vx = 0; const vy = D.ox !== null && dt > 0 ? (v0.y - D.oy) / dt : 0; D.ox = v0.x; D.oy = v0.y;
      DUR[D.ad](D.s, t, dt); if (!D.kosu) D.yk = MV.yak(D.yk || 0, 0, 12, dt); D.xk = MV.yak(D.xk, D.xs, 18, dt); D.sis = MV.yak(D.sis || 0, h.sis, h.sis ? 8 : 22, dt);
      if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(3.2, abs(D.vy) * 1.35); D.y = 0; D.vy = 0; } } const zip = D.y > .015; if (zip) { h.hava = 1; if (D.ad !== 'sevin') ayaklar(1, D.vy > 0 ? -.25 : .12, 0, 0, 0); }
      /* bakış: hedef ya da kamera */
      let gx = h.gzx, gy = h.gzy; if (D.bak && !h.kamera) { v1.set(D.bak.x - v0.x, D.bak.y - v0.y - .85, 2.6); const L = v1.length(), yw = Math.atan2(v1.x, v1.z), ph = Math.asin(v1.y / L), a = kis(yw - S.dn.x, -1.25, 1.25); h.ky += a * .55; h.kx -= ph * .4; gx += a * .55; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1); h.ky += a * (h.kamera ? .62 : .35); gx += a * (h.kamera ? .25 : .5); if (!h.kamera && D.ad !== 'dus') gx += .28 * sin(Math.floor(t * .55 + D.faz) * 2.4); }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 13, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 13, dt); u.uBak.value.set(D.gx * .32, D.gy * .28);
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.24, .26), hv = kis(X('hava'), 0, 1);
      /* göz kapakları */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.6 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .2 ? -.22 : 0; } const kp = D.kirpS < .22 ? max(0, 1 - abs(D.kirpS * 2 / .19 - 1)) : 0;
      D.kirp = MV.yak(D.kirp, h.goz, 20, dt); D.alt = MV.yak(D.alt, h.mutlu, 28, dt); const mk = yum(0, 1, D.alt), kk = kis(max(kp, D.kirp) * (1 - mk), 0, 1), al = kis(mk + .13 * X('gulus') * (1 - kk) * (1 - mk), 0, 1);
      u.uGz.value.set(kk, al); u.uIri.value.set(1 - .10 * X('saskin'), 1 - .16 * X('saskin') + .06 * D.alt); const ac = kis(X('cene'), 0, 1.25); uD.uAg.value.set(ac < .04 ? 0 : ac, kis(X('gulus'), 0, 1.1), kis(X('saskin') * 1.1 - .1, 0, 1), kis(X('yanak'), 0, 1.4));
      /* kemikler. Yerdeyken ayakların kökü eğilmez: gövde ayakların üstünde sallanır; havada her şey birlikte eğilir */
      D.kuc = MV.yak(D.kuc === undefined ? 1 : D.kuc, D.ad === 'mahsur' ? .88 : 1, 8, dt); ic.scale.setScalar(BOY * D.kuc); ic.position.y = .50 * BOY * (1 - D.kuc); /* baloncuğa sığar */ ic.rotation.set(0, X('dn') + h.tur, 0); kok.position.set(D.xk * cos(ic.rotation.y), D.y / BOY + (D.yk || 0), D.xk * sin(ic.rotation.y)); kok.rotation.z = 0; if (h.dongu) { const c = .48, a = h.dongu; kok.rotation.z = a; kok.position.x = sin(a) * c; kok.position.y = c - cos(a) * c; }
      const en = 1 - ez * .5; alt.scale.set(en, 1 + ez, en); alt.position.y = X('yy') * hv; alt.rotation.set(X('gx') * hv * .7, 0, X('gz') * hv); govde.position.set(0, GOVDE[1] + X('yy') * (1 - hv), 0); govde.rotation.set(X('gx') * (1 - hv * .7), X('gy'), X('gz') * (1 - hv));
      { const sx = 1 + (1 / en - 1) * .5 + D.sis, s = 1 + (1 / (1 + ez) - 1) * .5 + D.sis * .8; kafa.scale.set(sx, s, sx); } kafa.rotation.set(X('kx'), X('ky'), X('kz'));
      /* yumuşak tepe: başın üstü geriden gelir */
      const hx = D.vx / BOY, hy = (vy + D.vy) / BOY, ix = dt > 0 ? kis((hx - D.pvx) / dt, -30, 30) : 0, iy = dt > 0 ? kis((hy - D.pvy) / dt, -30, 30) : 0; D.pvx = hx; D.pvy = hy; const yaw = ic.rotation.y, wx = -hx * cos(yaw), wz = -hx * sin(yaw);
      yay(D.t1, kis(-S.kx.v * .05 - S.gx.v * .05 + wz * .035, -.24, .24), 2.8, .20, dt); yay(D.t2, kis(-S.kz.v * .07 - S.gz.v * .06 - wx * .035 + ix * .003, -.26, .26), 2.6, .18, dt); yay(D.t3, kis(-iy * .006 - S.ez.v * .03, -.12, .12), 3.4, .18, dt); tepe.rotation.set(D.t1.x, 0, D.t2.x); { const e = kis(D.t3.x, -.16, .16); tepe.scale.set(1 - e * .4, 1 + e, 1 - e * .4); }
      /* kollar: komut + rüzgâr + üst kemiğin gecikmesi */
      for (let k = 0; k < 4; k++) { const K = kat[k], w = 2 * PI * YF[k], z = YZ[k], r = w * Math.sqrt(1 - z * z); K.e = Math.exp(-z * w * dt); K.c = cos(r * dt); K.q = sin(r * dt) / r; K.zw = z * w; K.ww = w * w; }
      const donH = S.dn.v + S.gy.v; for (let i = 0; i < 8; i++) { const a = ACI[i], ca = cos(a), sa = sin(a), dis = kis((wx * ca + wz * sa) * .030 - (hv > .5 ? hy * .045 : 0), -.35, .30), yan = (ca > 0 ? 1 : -1) * kis(wx * -sa + wz * ca, -5, 5) * .03, el = i < 2;
        for (let k = 0; k < 4; k++) { const L = kal[i][k], Y = sag[i][k]; let hl = hk[i][k] + (el || hv > .3 ? dis * (.25 + .25 * k) : 0), hy2 = hs[i][k] + (el || hv > .3 ? yan * (.3 + .3 * k) - (ca > 0 ? -1 : 1) * donH * .012 * k + (h.tur ? .05 : 0) * (ca > 0 ? 1 : -1) * k : 0); if (k) { hl -= kis(kal[i][k - 1].v * .035, -.3, .3); hy2 -= kis(sag[i][k - 1].v * .03, -.3, .3); } if (dt > 0) { yay4(L, hl, kat[k]); yay4(Y, hy2, kat[k]); }
          let lx = L.x; if (el) { const eg = max(0, (i ? 1 : -1) * S.kz.x); lx = min(lx, k === 0 ? .14 - 1.4 * eg : k === 1 ? .48 - .9 * eg : k === 2 ? 1.05 - .5 * eg : 1.05); /* kalkan kol başa değmesin */ } if (!el && hv < .5) { if (k < 2) lx = max(lx, -.02); else lx = max(lx, -.10); } const sv = kis(Y.x, -.6, .75); q0.setFromAxisAngle(YU, ca > 0 ? -sv : sv); q1.setFromAxisAngle(EKS[i], lx); KOL[i][k].quaternion.copy(q0).multiply(q1); } }
    }
    const elv = new THREE.Vector3(UC[1][0] - KEM[1][3][0], UC[1][1] - KEM[1][3][1], UC[1][2] - KEM[1][3][2]).multiplyScalar(.8);
    const K = { grup, durum, guncelle, boy: .995 * BOY, merkez: .50 * BOY, golge: { x: 0, z: 0 }, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return KOL[1][3].localToWorld((v || new THREE.Vector3()).copy(elv)); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, get suAn() { return D.is || D.ad; }, D, S, KOL, kafa, kok, birak() { grup.removeFromParent(); for (const m of [goz.material, deri.material, cz.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } deri.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_ahtapot = { yap, isler: ['vantuz', 'dalga', 'pofur', 'dans', 'selam', 'gidik', 'cam', 'takla'] };
})();
