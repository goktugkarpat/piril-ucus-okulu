/* Yavru kurmalı robot: teneke tombul, tıkır tıkır, meraklı. Oyuncak odasının arkadaşı. Modeli burada, kodla kurulur (dosya inmez). Sahibi: robot ajanı.
   const K = await MV.kar_robot.yap() → { grup, durum(ad, veri), guncelle(dt, t), bak(x, y) | bak(null), el(v), boy, merkez, golge, birak() }
   grup başlangıcı AYAK hizası; gövde ortası y = merkez. Dönüş/ölçek verme, yalnız konum ver.
   Durumlar: bekle · mahsur · dus · in · kos {yon:-1|1} · sevin · selam. el(v): şemsiyeyi tutan elin dünya konumu. */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, kis = MV.kis, yum = MV.yum, BOY = 1.38;
  const zarf = (p, a, b) => yum(0, a, p) * (1 - yum(b, 1, p));
  function yay(s, h, f, z, dt) { if (dt <= 0) return s.x; const w = 2 * PI * f, k = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = cos(k * dt), q = sin(k * dt) / k, x = s.x - h, v = s.v; s.x = h + e * (x * c + (v + z * w * x) * q); s.v = e * (v * c - (z * w * v + w * w * x) * q); return s.x; }
  /* ölçüler (model birimi): ayak tabanı 0, baş tepesi .885, anten ucu ~1.08 */
  const OM = [.208, .405, .012], KL = .132, KAFA = [0, .660, .006], GOVDE = [0, .338, 0], AYAK = [.104, .052, .026], KALCA = .205, AN = [0, .385, -.190], AT = [0, .878, 0], INIK = 1.12;
  /* kanal: [ad, sıklık, sönüm]. a: omuz, b: dirsek, c: el; z yukarı kaldırma, x öne(-), y burma; sağ kol aynalanır. h: elin gövdeye göre hedefi (hw payıyla, dirsek kendi bulunur). f: ayak */
  const KA = [['yy', 5, .5], ['ez', 5.2, .32], ['gx', 3.4, .55], ['gy', 3.2, .6], ['gz', 3.4, .48], ['kx', 4, .52], ['ky', 3.6, .58], ['kz', 3.8, .48], ['dn', 2.4, .8], ['cene', 7, .6], ['gulus', 6, .8], ['saskin', 7, .8], ['yanak', 6, .5], ['hava', 9, .9], ['isik', 9, .7], ['kalp', 6, .5]];
  for (const y of 'LR') { for (const k of ['ax', 'ay', 'az']) KA.push([y + k, 3.8, .5]); for (const k of ['by', 'bz']) KA.push([y + k, 3.4, .42]); for (const k of ['cx', 'cz']) KA.push([y + k, 3.2, .36]); for (const k of ['hx', 'hy', 'hz']) KA.push([y + k, 6, .75]); KA.push([y + 'hw', 4, .85]); for (const k of ['fx', 'fy', 'fz', 'fp']) KA.push([y + k, 11, .8]); }

  /* ---------- boya: vertex rengi veri taşır → diffuseColor = (kapanma gölgesi, parça no / 16, ek) ---------- */
  const BAS = `
    float cz(float d,float w){ return 1.-ks(w,abs(d)); }
    float kalpB(vec2 q){ q.x=abs(q.x); q.y+=.25; float a=length(q-vec2(.42,.62))-.52; vec2 r=vec2((q.x+q.y)*.7071,(q.y-q.x)*.7071); float b=max(q.x*.80-q.y*.62-.34,q.y-.62); return min(a,b); }
    float per(vec2 q,float r){ return length(q)-r; }`;
  const GOZ = `
    vec2 q=vU; float ya=q.x>0.?1.:-1.; q.x-=2.*ya; vec2 q0=q; vec2 b=uBak; b.x-=ya*.13; float bl=length(b); b*=min(1.,.36/max(bl,1e-4));
    c=mix(R(255.,254.,250.),R(190.,204.,244.),smoothstep(.30,1.,q.y)*.75);
    vec2 d=(q-b)*vec2(1.,1.04); float r=length(d), ir=.76*uIri.x;
    vec3 iris=mix(R(10.,74.,126.),R(26.,178.,186.),smoothstep(.25,-.60,d.y)); iris=mix(iris,R(140.,244.,214.),smoothstep(.62,.05,length(d-vec2(0.,-.52)))*.85);
    c=mix(iris,c,ks(ir,r)); c=mix(c,ink,ks(ir-.065,r)*(1.-ks(ir+.025,r))); c=mix(R(24.,14.,48.),c,ks(.50*uIri.y,r));
    vec2 h=q-b*.75; c=mix(vec3(1.),c,ks(1.,length((h-vec2(-.23,.31))/vec2(.215,.24)))); c=mix(vec3(1.),c,ks(.11,length(h-vec2(.25,-.25)))); c=mix(vec3(1.),c,1.-(1.-ks(.05,length(h-vec2(.03,-.49))))*.8);
    duz=.90; { float re=length(q0), rk=(ks(.925-.055*smoothstep(-.2,.95,q0.y),re))*(1.-uAg.z); c=mix(c,ink,rk); duz=max(duz,rk); } float dis=ks(.93,length(q0))*uAg.z;
    { vec2 gz=uGz; float xx=q0.x*q0.x, ka=mix(-.38,.46,smoothstep(.45,1.,gz.x)), kb=mix(-.30,.66,gz.y), yu=mix(1.45,-.40,gz.x)+ka*xx, yl=mix(-1.45,.26,gz.y)-kb*xx, su=step(.5,gz.y);
      float ort=mix(yu,yl,su), tam=smoothstep(.62,.93,max(gz.x,gz.y)); yu=mix(yu,mix(1.45,ort,tam),su); yl=mix(mix(yl,ort,tam*step(.3,gz.x)),yl,su);
      float kp=max(max(ks(yu,q0.y),1.-ks(yl,q0.y)),step(.97,tam)), dd=mix(mix(9.,abs(q0.y-yu)/sqrt(1.+4.*ka*ka*xx),step(.02,gz.x)),abs(q0.y-yl)/sqrt(1.+4.*kb*kb*xx),step(.02,gz.y)*step(gz.x,.3));
      float ku=mix(1.,smoothstep(1.0,.35,abs(q0.x)),tam)*.085*smoothstep(.14,.30,max(gz.x,gz.y))+.004, cc=1.-ks(ku,dd); c=mix(c,krem,kp); duz=mix(duz,mix(.5,.92,tam),kp); cc*=1.-dis; c=mix(c,krem,dis); c=mix(c,ink,cc); duz=max(duz,cc); float kn=ks(.925-.055*smoothstep(-.2,.95,q0.y),length(q0))*(1.-uAg.z); c=mix(c,ink,kn); duz=max(duz,kn); }`;
  const DESEN = `
    float ao=diffuseColor.r, id=floor(diffuseColor.g*16.+.5); vec3 ink=R(43.,21.,64.), krem=R(255.,245.,226.);
    float fr1=gr(vec2(p.x*16.+p.z*13.,p.y*46.+p.z*9.)), fr2=gr(vec2(p.x*7.-p.z*9.+3.,p.y*8.)), firca=(fr1-.5)*.10+(fr2-.5)*.14;
    vec3 mercan=mix(R(224.,68.,52.),R(255.,128.,70.),smoothstep(-.16,.16,uvY)), altin=R(255.,196.,52.), turk=R(48.,186.,180.);
    if(id<1.5){ // baş
      vec3 Q=p-vec3(${KAFA.join(',')}); mercan=mix(R(226.,70.,52.),R(255.,134.,72.),smoothstep(-.20,.20,Q.y)); c=mercan*(1.+firca);
      float ax=abs(Q.x);
      { float s=cz(Q.z+.055,.0042); c=mix(c,mix(R(150.,34.,50.),ink,.45),s*.85); float s2=1.-ks(.0042,abs(Q.z+.065)); c=mix(c,R(255.,186.,120.),s2*.7*(1.-s)); } // iki teneke yarının birleşme yeri
      { vec2 u=vec2(abs(Q.z+.10),atan(Q.x,Q.y)); float k=(fract(u.y*2.2+.5)-.5)/2.2*length(Q.xy), r=length(vec2(Q.z+.092,k)); c=mix(c,altin,(1.-ks(.0125,r))); c=mix(c,ink,cz(r-.0125,.0032)); c=mix(c,vec3(1.),1.-ks(.004,length(vec2(Q.z+.095,k-.004)))); }
      if(Q.z>.02){
        float f=pow(pow(ax/.252,3.4)+pow(abs(Q.y+.006)/.186,3.4),1./3.4), fd=(f-1.)*.19;
        vec3 y=mix(R(255.,222.,186.),R(255.,247.,228.),smoothstep(-.17,.05,Q.y)); y=mix(y,R(232.,206.,226.),smoothstep(.085,.18,Q.y)*.55); y*=1.+firca*.35;
        y=mix(y,R(255.,132.,124.),smoothstep(.052+.012*uAg.w,.012,length((vec2(ax,Q.y)-vec2(.190,-.080-.004*uAg.w))*vec2(1.,1.22)))*(.62+.30*uAg.w));
        c=mix(y,c,ks(0.,fd)); c=mix(c,R(255.,170.,104.),(1.-ks(.0045,abs(fd-.0135)))*.75); c=mix(c,ink,cz(fd,.0048)); duz=max(duz,cz(fd,.0048));
        /* burun: minik düğme */ { vec2 b=vec2(ax/.0175,(Q.y+.0535)/.0125); float r=length(b); c=mix(c,R(240.,92.,72.),1.-ks(1.,r)); c=mix(c,ink,cz(r-1.,.20)); c=mix(c,vec3(1.),1.-ks(.30,length(vec2(Q.x/.0175+.30,b.y-.30)))); }
        /* ağız */ { float ac=clamp(uAg.x,0.,1.2), gu=uAg.y, w=mix(.052,.082,gu)*(1.-.16*uKg), xx=ax/w, yt=-.099-.012*ac*(1.-gu)+(gu*4.0)*Q.x*Q.x, de=(.012+.066*ac)*sqrt(max(0.,1.-xx*xx)), yb=yt-de;
          float ic=(1.-ks(yt,Q.y))*ks(yb,Q.y)*(1.-ks(w,ax)); float acik=smoothstep(.06,.16,ac);
          vec3 a=mix(R(96.,22.,62.),R(140.,34.,74.),smoothstep(yt,yb,Q.y)); float dl=length(vec2(Q.x/(w*.66),(Q.y-(yb+.004))/(.030*ac+.006))); a=mix(R(255.,120.,132.),a,ks(1.,dl)); a=mix(a,R(255.,176.,176.),(1.-ks(.35,length(vec2((Q.x+.012)/(w*.66),(Q.y-(yb+.014*ac+.004))/(.030*ac+.006)))))*.8);
          c=mix(c,a,ic*acik); duz=max(duz,ic*acik);
          float ln=(1.-ks(.0050,abs(Q.y-yt)/sqrt(1.+64.*gu*gu*Q.x*Q.x)))*(1.-ks(w,ax)), l2=(1.-ks(.0046,abs(Q.y-yb)*sqrt(max(.10,1.-xx*xx))))*(1.-ks(w,ax))*acik; float ky=1.-ks(.0062,length(vec2(ax-w,Q.y-(-.099-.012*ac*(1.-gu)+gu*4.0*w*w))));
          float m=max(max(ln,l2),ky); c=mix(c,ink,m); duz=max(duz,m); }
      }
    } else if(id<2.5){ ${GOZ} }
    else if(id<3.5){ // gövde
      vec3 Q=p-vec3(${GOVDE.join(',')}); mercan=mix(R(212.,58.,54.),R(255.,122.,66.),smoothstep(-.17,.13,Q.y)); c=mercan*(1.+firca); float ax=abs(Q.x);
      float s=cz(Q.y+.098,.0040); c=mix(c,mix(R(140.,30.,52.),ink,.5),s*.9); c=mix(c,R(255.,178.,112.),(1.-ks(.0038,abs(Q.y+.107)))*.65*(1.-s));
      { float k=(fract(atan(Q.x,Q.z)*2.23+.5)-.5)/2.23*.20, r=length(vec2(k,Q.y+.133)); c=mix(c,altin,1.-ks(.0125,r)); c=mix(c,ink,cz(r-.0125,.0032)); c=mix(c,vec3(1.),1.-ks(.004,length(vec2(k+.004,Q.y+.129)))); }
      if(Q.z>.02){ // göbekte kalpli pencere
        vec2 g=(Q.xy-vec2(0.,-.005)); float r=length(g); vec3 y=mix(R(255.,226.,184.),R(255.,248.,226.),smoothstep(-.07,.05,g.y))*(1.+firca*.4); y=mix(y,R(255.,214.,150.),smoothstep(.055,.084,r)*.6);
        y=mix(y,R(255.,190.,150.),smoothstep(.075,.02,r)*uKalp*.55); float kb=1.+.20*uKalp, kd=kalpB(g/(.0345*kb)); y=mix(mix(R(222.,36.,72.),R(255.,92.,104.),smoothstep(-.03,.03,g.y)),y,ks(0.,kd)); y=mix(y,ink,cz(kd,.135)); y=mix(y,vec3(1.),1.-ks(.0065*kb,length(g-vec2(-.0165,.0135)*kb)));
        c=mix(y,c,ks(.080,r)); c=mix(c,altin*(1.+firca),ks(.080,r)*(1.-ks(.097,r))); c=mix(c,ink,max(cz(r-.080,.0036),cz(r-.097,.0042)));
      }
    } else if(id<4.5){ // hortum kol ve bacak: boğum boğum
      float k=diffuseColor.b; c=mix(R(206.,150.,150.),R(255.,236.,204.),smoothstep(.10,.75,k))*(1.+firca*.5); c=mix(c,mix(R(150.,80.,110.),ink,.35),1.-smoothstep(.0,.26,k));
    } else if(id<5.5){ c=mix(R(246.,158.,36.),R(255.,212.,72.),smoothstep(-.5,.6,vNo.y))*(1.+firca*.8); } // eldiven
    else if(id<6.5){ // ayakkabı
      c=mix(R(244.,152.,34.),R(255.,214.,74.),smoothstep(.03,.105,p.y))*(1.+firca*.8); float t=ks(.027,p.y); c=mix(R(198.,60.,62.)*(1.+firca),c,t); c=mix(c,ink,cz(p.y-.027,.0036)); float bb=p.z-(.092-.25*(abs(p.x)-.104)*(abs(p.x)-.104)*8.); c=mix(c,mix(R(196.,96.,24.),ink,.3),cz(bb,.0034)*t*step(0.,vNo.y+.4)*.8); }
    else if(id<7.5){ c=mix(R(28.,146.,160.),R(92.,220.,204.),smoothstep(-.5,.7,vNo.y))*(1.+firca*.8); } // kulak, bilezik, yaka
    else if(id<8.5){ c=mix(R(188.,150.,176.),R(248.,232.,226.),smoothstep(-.6,.6,vNo.y)); } // anten yayı
    else if(id<9.5){ c=mix(R(255.,170.,40.),R(255.,226.,96.),smoothstep(-.6,.5,vNo.y))*(1.+firca*.5); c=mix(c,R(255.,250.,205.),uIsik*.85); duz=.55*uIsik; isl=.5; } // anten topu
    else { c=mix(R(230.,140.,34.),R(255.,214.,76.),smoothstep(-.25,.25,(p.y-${AN[1]})*3.+vNo.y*.2))*(1.+firca*.9); isl=.4; } // anahtar
    if(id<1.5||id>2.5) c=mix(c*vec3(.50,.36,.58)+vec3(.010,.002,.030),c,mix(ao,1.,duz*step(id,1.5)));`.replace('uvY', 'p.y');

  /* ---------- biçimler ---------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function kure(n, f) { // köşesiz küp-küre; f(yön) → nokta
    const P = [], I = [], M = new Map(), v = V(), A = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
    const al = (x, y, z) => { const k = x * 9000 + y * 90 + z; let i = M.get(k); if (i === undefined) { const t = q => Math.tan((q / n * 2 - 1) * PI / 4); v.set(t(x), t(y), t(z)).normalize(); const p = f(v); M.set(k, i = P.length / 3); P.push(p.x, p.y, p.z); } return i; };
    for (const [a, b, c] of A) for (const s of [0, n]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = (u, w) => { const t = [0, 0, 0]; t[a] = u; t[b] = w; t[c] = s; return al(t[0], t[1], t[2]); }, k = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]; s ? I.push(k[0], k[1], k[2], k[0], k[2], k[3]) : I.push(k[0], k[2], k[1], k[0], k[3], k[2]); }
    return geo(P, I);
  }
  function geo(P, I, U) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U || new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const dolgun = (n, r, e, m, ek) => kure(n, d => { const L = Math.pow(Math.pow(abs(d.x), e) + Math.pow(abs(d.y), e) + Math.pow(abs(d.z), e), -1 / e), q = V(d.x * L, d.y * L, d.z * L); const k = ek ? ek(q) : 1; return V(m[0] + q.x * r[0] * k, m[1] + q.y * r[1], m[2] + q.z * r[2] * k); });
  function boru(n, kes, merkez, yari, cer) { const g = MV.supur(n, kes, merkez, yari, yari, cer); return g; } // supur dikiş yerinde iki nokta bırakır; dikme aşağıda birleştirilir
  function halka(R, r, n, kes, m, eks) { const P = [], I = []; for (let i = 0; i < n; i++) for (let j = 0; j < kes; j++) { const a = i / n * 2 * PI, b = j / kes * 2 * PI, q = R + r * cos(b), u = q * cos(a), w = q * sin(a), z = r * sin(b); P.push(m[0] + (eks === 'y' ? w : u), m[1] + (eks === 'y' ? z : w), m[2] + (eks === 'y' ? u : z)); const i2 = (i + 1) % n, j2 = (j + 1) % kes, k = [i * kes + j, i2 * kes + j, i2 * kes + j2, i * kes + j2]; I.push(k[0], k[1], k[2], k[0], k[2], k[3]); } return geo(P, I); }
  const KEM = ['kok', 'govde', 'kafa', 'anten1', 'anten2', 'anten3', 'anahtar', 'kol_L', 'kol_alt_L', 'el_L', 'ayak_L', 'kol_R', 'kol_alt_R', 'el_R', 'ayak_R'], KN = {}; KEM.forEach((k, i) => { KN[k] = i; });
  const ATY = [.878, .930, .982], ANT = 1.030;
  let kalip = null;
  async function kur() {
    const L = [], ekle = (g, id, kem, o = {}) => { L.push({ g, id, kem: typeof kem === 'string' ? () => [[KN[kem], 1]] : kem, ...o }); }; // kem(x,y,z) → [[kemik, pay]…]
    ekle(dolgun(14, [.300, .226, .246], 2.75, KAFA, q => 1 - .055 * q.y - .03 * q.y * q.y), 1, 'kafa', { ck: .15 });
    ekle(dolgun(11, [.236, .190, .204], 2.45, GOVDE, q => 1 - .10 * q.y), 3, 'govde', { ck: .1 }); await MV.nefes();
    for (const a of [1, -1]) { // gözler: yüzeyde hafif kubbe
      const n = 20, m = 6, P = [], I = [], U = [], rx = .0865, ry = .1035, ex = V(cos(.20), 0, -a * sin(.20)), ez = V(a * sin(.20), 0, cos(.20)); P.push(...yuzey(0, 0)); U.push(2 * a, 0);
      function yuzey(u, w) { const d = 1 - (u * u + w * w), k = .034 * Math.sqrt(max(0, d)) + .003; return [KAFA[0] + a * .108 + ex.x * u * rx + ez.x * k, KAFA[1] + .030 + w * ry, KAFA[2] + .2345 + ex.z * u * rx + ez.z * k - .012 * w * w]; }
      for (let i = 1; i <= m; i++) for (let j = 0; j < n; j++) { const r = sin(i / m * PI / 2), b = j / n * 2 * PI, u = r * cos(b), w = r * sin(b); P.push(...yuzey(u, w)); U.push(2 * a + u, w); const i0 = 1 + (i - 1) * n, ip = i0 - n, j2 = (j + 1) % n; if (i === 1) I.push(0, i0 + j, i0 + j2); else I.push(ip + j, i0 + j, i0 + j2, ip + j, i0 + j2, ip + j2); }
      ekle(geo(P, I, U), 2, 'kafa', { cizgisiz: 1, ao: 0 });
      /* kulak: iki kademeli vida */ ekle(dolgun(4, [.034, .068, .068], 2.6, [a * .306, KAFA[1] + .012, KAFA[2]]), 7, 'kafa'); ekle(dolgun(3, [.026, .036, .036], 2.4, [a * .338, KAFA[1] + .012, KAFA[2]]), 5, 'kafa', { ck: -.2 });
      const y = a > 0 ? 'L' : 'R', kol = x => { const u = (abs(x) - OM[0]) / KL, w = yum(.72, 1.28, u), e = yum(1.80, 2.05, u); return [[KN['kol_' + y], 1 - w], [KN['kol_alt_' + y], w * (1 - e)], [KN['el_' + y], w * e]]; };
      const bogum = (t, n) => .5 - .5 * cos(t * n * 2 * PI);
      ekle(boru(22, 8, t => V(a * (OM[0] - .035 + t * (2 * KL + .040)), OM[1], OM[2]), t => .0285 + .0075 * bogum(t, 7.5), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), 4, x => kol(x), { b: (x) => bogum((abs(x) - OM[0] + .035) / (2 * KL + .040), 7.5), ck: -.25 });
      const ex2 = a * (OM[0] + 2 * KL); ekle(dolgun(3, [.017, .047, .047], 3, [ex2 - a * .010, OM[1], OM[2]]), 7, 'el_' + y, { ck: -.2 });
      ekle(dolgun(5, [.066, .060, .056], 2.2, [ex2 + a * .052, OM[1], OM[2]]), 5, 'el_' + y); ekle(dolgun(3, [.030, .036, .028], 2.1, [ex2 + a * .030, OM[1] + .052, OM[2] + .022]), 5, 'el_' + y, { ck: -.2 });
      ekle(dolgun(3, [.040, .040, .042], 2.3, [a * OM[0], OM[1], OM[2]]), 7, 'govde', { ck: -.2 });
      const bg = t => V(a * AYAK[0], KALCA + .02 + (.078 - KALCA - .02) * t, .004); ekle(boru(9, 8, bg, t => .036 + .0075 * bogum(t, 3), () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })), 4, (x, yy) => { const w = yum(.185, .100, yy); return [[KN.govde, 1 - w], [KN['ayak_' + y], w]]; }, { b: (x, yy) => bogum((KALCA + .02 - yy) / (KALCA + .02 - .078), 3), ck: -.25 });
      ekle(kure(6, d => { const e = 2.5, q = Math.pow(Math.pow(abs(d.x), e) + Math.pow(abs(d.y), e) + Math.pow(abs(d.z), e), -1 / e); let yy = d.y * q * .066 + .050; const on = kis(d.z * q, -1, 1); yy = max(yy, 0) * (1 - .10 * max(0, on)); return V(a * AYAK[0] + d.x * q * (.080 + .010 * on), yy, AYAK[2] + d.z * q * .112); }), 6, 'ayak_' + y);
      await MV.nefes();
    }
    ekle(halka(.120, .026, 18, 5, [0, .470, 0], 'y'), 7, 'govde');                    // yaka
    ekle(dolgun(3, [.052, .022, .052], 2.6, [0, AT[1] + .004, 0]), 7, 'kafa', { ck: -.2 });                  // anten yuvası
    { const T = 3.6, m = t => V(cos(t * T * 2 * PI) * .0225, AT[1] + .018 + t * (ANT - .030 - AT[1] - .018), sin(t * T * 2 * PI) * .0225), r = () => .0074; ekle(boru(38, 5, m, r, t => { const a = t * T * 2 * PI; return { x: V(cos(a), 0, sin(a)), y: V(0, 1, 0) }; }), 8, (x, y) => { const a = yum(ATY[0] + .01, ATY[1] + .012, y), b = yum(ATY[1] + .012, ATY[2] + .012, y); return [[KN.kafa, 1 - a], [KN.anten2, a * (1 - b)], [KN.anten3, a * b]]; }, { ck: -.35 }); }
    ekle(dolgun(5, [.047, .047, .047], 2, [0, ANT, 0]), 9, 'anten3');
    { const z = AN[2] - .098; ekle(boru(3, 9, t => V(0, AN[1], AN[2] + .02 - t * .125), () => .021, () => ({ x: V(1, 0, 0), y: V(0, 1, 0) })), 10, 'anahtar'); ekle(halka(.031, .013, 14, 6, [0, AN[1], AN[2] - .010], 'z'), 7, 'govde', { ck: -.3 });
      for (const a of [1, -1]) { const g = halka(.090, .029, 18, 7, [0, 0, 0], 'z'), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, a * (.178 + x * 1.20), AN[1] + y * (1 + .16 * x / .1) * .95, z + p.getZ(i) * .8); } if (a < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } } g.computeVertexNormals(); ekle(g, 10, 'anahtar'); }
      ekle(dolgun(4, [.075, .032, .028], 2.4, [0, AN[1], z]), 10, 'anahtar'); }
    await MV.nefes();
    /* yakın parçaların bıraktığı yumuşak gölge: [merkez, yarıçap, hangi parçalar almaz] */
    const OR = [[KAFA, [.30, .226, .246], 'kafa'], [GOVDE, [.236, .19, .204], 'govde'], [[.104, .05, .03], [.09, .06, .11], 'ayak_L'], [[-.104, .05, .03], [.09, .06, .11], 'ayak_R']];
    const P = [], N = [], U = [], C = [], D = [], K = [], SI = [], SW = [], I = []; const n0 = V(), e = V();
    for (const q of L) {
      const g = q.g, p = g.attributes.position, nn = p.count, b = P.length / 3; MV.yumusakN(g); const dn = g.attributes.dn, no = g.attributes.normal, u = g.attributes.uv;
      for (let i = 0; i < nn; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i); n0.set(dn.getX(i), dn.getY(i), dn.getZ(i)).normalize(); if (n0.lengthSq() < .5) n0.set(no.getX(i), no.getY(i), no.getZ(i)); P.push(x, y, z); N.push(n0.x, n0.y, n0.z); U.push(u.getX(i), u.getY(i)); const cs = q.cizgisiz ? .02 : 1; D.push(dn.getX(i) * cs, dn.getY(i) * cs, dn.getZ(i) * cs); K.push(q.ck || 0);
        const W = q.kem(x, y, z).filter(w => w[1] > 1e-3), en = W.reduce((m, w) => w[1] > m[1] ? w : m, [0, 0])[0], si = [0, 0, 0, 0], sw = [0, 0, 0, 0]; W.forEach((w, j) => { si[j] = w[0]; sw[j] = w[1]; }); SI.push(...si); SW.push(...sw);
        let ao = 1; if (q.ao !== 0) for (const [m, r, ad] of OR) { if (KEM[en] === ad) continue; e.set(m[0] - x, m[1] - y, m[2] - z); const l = Math.hypot(e.x / r[0], e.y / r[1], e.z / r[2]), uz = max(0, l - 1) * min(r[0], r[1], r[2]); e.normalize(); ao *= 1 - .80 * kis(.35 + .85 * n0.dot(e), 0, 1) * Math.exp(-uz * 17); }
        C.push(ao, q.id / 16, q.b ? q.b(x, y, z) : 0);
      }
      const J = g.index.array; for (let i = 0; i < J.length; i++) I.push(b + J[i]); g.dispose(); await MV.nefes();
    }
    const g = new THREE.BufferGeometry(), F = (a, c) => new THREE.Float32BufferAttribute(a, c); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', F(U, 2)); g.setAttribute('color', F(C, 3)); g.setAttribute('dn', F(D, 3)); g.setAttribute('ck', F(K, 1)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', F(SW, 4)); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
  const v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qB = new THREE.Quaternion(), e0 = new THREE.Euler();

  async function yap() {
    const g = await (kalip || (kalip = kur().catch(e => { kalip = null; throw e; }))); await MV.nefes();
    const B = {}, P0 = {}, grup = new THREE.Group(), ic = new THREE.Group(), kemik = (ad, ust, x, y, z) => { const b = B[ad] = new THREE.Bone(); b.name = ad; b.position.set(x, y, z); P0[ad] = b.position.clone(); if (ust) B[ust].add(b); };
    kemik('kok', '', 0, 0, 0); kemik('govde', 'kok', 0, KALCA, 0); kemik('kafa', 'govde', 0, .480 - KALCA, 0); kemik('anten1', 'kafa', 0, ATY[0] - .480, 0); kemik('anten2', 'anten1', 0, ATY[1] - ATY[0], 0); kemik('anten3', 'anten2', 0, ATY[2] - ATY[1], 0); kemik('anahtar', 'govde', 0, AN[1] - KALCA, AN[2]);
    for (const [y, a] of [['L', 1], ['R', -1]]) { kemik('kol_' + y, 'govde', a * OM[0], OM[1] - KALCA, OM[2]); kemik('kol_alt_' + y, 'kol_' + y, a * KL, 0, 0); kemik('el_' + y, 'kol_alt_' + y, a * KL, 0, 0); kemik('ayak_' + y, 'kok', a * AYAK[0], .075, 0); }
    const u = { uBak: { value: new THREE.Vector2() }, uIri: { value: new THREE.Vector2(1, 1) }, uGz: { value: new THREE.Vector2() }, uAg: { value: new THREE.Vector4(0, 1, 0, 0) }, uKg: { value: 0 }, uIsik: { value: 0 }, uKalp: { value: 0 } };
    const mat = MV.boya({ isl: .16, yum: .12, desen: DESEN, bas: BAS, u }); mat.vertexColors = true; B.kok.updateMatrixWorld(true);
    const ag = new THREE.SkinnedMesh(g, mat); ag.name = 'robot'; ag.add(B.kok); ag.bind(new THREE.Skeleton(KEM.map(k => B[k]))); ag.frustumCulled = false; const cz = MV.konturEkle(ag, 1.8, { geri: .05 }); cz.frustumCulled = false;
    ic.add(ag); ic.scale.setScalar(BOY); grup.add(ic); grup.name = 'robot';
    const S = {}, h = {}, sy = () => ({ x: 0, v: 0 }); KA.forEach(([k]) => { S[k] = sy(); });
    const D = { ad: 'bekle', s: 0, veri: {}, is: null, isS: 0, isN: 0, ara: 1.2 + MV.rnd(), faz: MV.rnd() * 6, adim: 0, yon: -1, y: 0, vy: 0, kirpT: 1 + MV.rnd() * 2, kirpS: 9, kirp: 0, alt: 0, bak: null, gx: 0, gy: 0, ox: null, oy: 0, vx: 0, sag: 0, anh: MV.rnd() * 3, anhV: 1.4, t1: sy(), t2: sy(), t3: sy(), t4: sy(), pvy: 0, pvx: 0 };
    const kollar = (k, v) => { h['L' + k] += v; h['R' + k] += v; }, bir = (n, f) => { if (D.isN < n) { D.isN = n; f(); } };
    const hopla = v => { if (D.y <= 0 && D.vy <= 0) { D.vy = v; D.y = 1e-4; S.ez.v += 2.0; } }, havada = () => D.ad === 'mahsur' || D.ad === 'dus' || D.ad === 'in';
    const tik = (x, k = 6) => { const n = Math.floor(x), f = x - n; return n + yum(0, 1 / k * 2.2, f); }; // tıkır tıkır, kademeli hareket
    const eli = (y, x, yy, z, w) => { h[y + 'hx'] = x; h[y + 'hy'] = yy; h[y + 'hz'] = z; h[y + 'hw'] = max(h[y + 'hw'], w); };
    function elSalla(sag, s, z) { const y = sag ? 'R' : 'L', o = sag ? 'L' : 'R', w = s * 11; h[y + 'az'] += (1.58 + .10 * sin(w)) * z; h[y + 'ax'] -= .10 * z; h[y + 'bz'] += (.06 + .30 * sin(w - .5)) * z; h[y + 'cz'] += .34 * sin(w - 1.1) * z; h[o + 'az'] += .20 * z; h.gz += (sag ? .06 : -.06) * z; h.kz += (sag ? -.13 : .13) * z; }
    function adimla(s, hz, k, z = 1) { const w = s * hz * 2 * PI; h.Lfy += k * max(0, sin(w)) * z; h.Rfy += k * max(0, -sin(w)) * z; h.gz += -.11 * sin(w) * z; h.kz += .10 * sin(w - .5) * z; }

    /* ---------- küçük işler: f(p 0..1, s saniye, z zarf) ---------- */
    const IS = {
      kur: { L: 3.6, f(p, s) { // kurması biter, yavaşlar; anahtar vızır vızır döner, zıp diye canlanır
        if (p < .40) { const q = p / .40, a = yum(0, .25, q); D.anhH = 1.4 * (1 - q); h.kx += .20 * a * q; h.kz += .16 * a * sin(tik(s * 2.2) * 2); h.ez -= .05 * a * q; h.gulus = .8; h.gzy = -.3 * a; }
        else if (p < .66) { const q = (p - .40) / .26; D.anhH = 26; h.gy += .10 * sin(s * 42); h.ky += .12 * sin(s * 42 - 1); h.saskin = .7; h.cene = max(h.cene, .45); h.isik = .5 + .5 * sin(s * 30); kollar('az', .35 + .6 * q); h.ez -= .05 * q; }
        else { const q = zarf((p - .66) / .34, .06, .7); bir(1, () => { S.ez.v += 2.4; if (!havada()) hopla(1.5); }); D.anhH = 9; h.isik = q; kollar('az', 1.9 * q); h.cene = max(h.cene, .85 * q); h.gulus = 1; h.kamera = 1; h.mutlu = p < .86 ? 1 : 0; } } },
      bip: { L: 3.0, f(p, s, z) { // bip bip: başını tık tık çevirir, lambası yanıp söner
        const k = [0, .62, .62, -.62, -.62, 0, 0][min(6, Math.floor(p * 7))]; h.ky += k * z; h.kz += .10 * Math.sign(k) * z; h.isik = (s * 3.4) % 1 < .5 ? z : 0; h.gzx = k * .9; h.gulus = 1; h.cene = max(h.cene, ((s * 3.4) % 1 < .5 ? .42 : .06) * z); h.Lbz += .5 * z; h.Rbz += .5 * z; kollar('ax', -.7 * z); if (p > .72) h.kamera = 1; } },
      dans: { L: 4.2, f(p, s, z) { // robot dansı: kollar kademe kademe
        const w = tik(s * 3.2) % 4, c = w < 2 ? w : 4 - w, q = c - 1; h.Laz += (.95 + .75 * q) * z; h.Raz += (.95 - .75 * q) * z; h.Lbz += (q > 0 ? .30 : .75) * q * z; h.Rbz -= (q < 0 ? .30 : .75) * q * z; h.kz += .17 * q * z; h.ky += .22 * q * z; h.gz -= .08 * q * z; adimla(s, 1.6, .040, z); h.ez += .03 * cos(s * 20) * z; h.gulus = 1; h.cene = max(h.cene, .38 * z); h.mutlu = p > .5 && p < .75 ? 1 : 0; D.anhH = 6; h.isik = .5 * z * (.5 + .5 * sin(s * 10)); h.kamera = 1; } },
      anten: { L: 3.2, f(p, s, z) { // antenine bakar, başını sallayıp boing diye titretir
        if (p < .42) { h.kx -= .30 * z; h.gzy = 1 * z; h.gzx = .3 * sin(s * 4) * z; h.saskin = .5 * z; h.cene = max(h.cene, .30 * z); kollar('az', .3 * z); }
        else { bir(1, () => { D.t1.v += 11; D.t2.v += 8; S.kx.v += 4; }); bir(2, () => { }); h.isik = z; h.gulus = 1; h.kamera = 1; h.cene = max(h.cene, .7 * z); h.mutlu = p < .72 ? 1 : 0; h.kz += .12 * sin(s * 12) * z; } } },
      selam: { L: 2.4, f(p, s, z) { elSalla(D.sag, s, z); h.kamera = 1; h.gulus = 1; h.cene = max(h.cene, .55 * z); } },
      kalp: { L: 3.0, f(p, s, z) { // göbeğindeki kalp güm güm atar, ellerini koyar
        const a = max(0, sin(s * 7)) ** 2; eli('L', .160, .330, .215, z); eli('R', .160, .330, .215, z); h.kalp = (.35 + .8 * a) * z; h.kx += .10 * z; h.gzy = p < .4 ? -.7 * z : 0; h.ez += .018 * a * z; h.yanak = .8 * z; h.gulus = 1; if (p > .42) { h.kamera = 1; h.kz += .12 * sin(s * 3.5) * z; h.mutlu = p > .55 && p < .85 ? 1 : 0; } } },
      don: { L: 3.0, f(p, s, z) { // başı fırıl fırıl bir tur döner, şaşırıp güler
        if (p < .16) { h.ky -= .30 * z; h.ez -= .04; } h.kafaTur = 2 * PI * yum(.14, .52, p); if (p > .14 && p < .55) { kollar('az', .8); h.cene = max(h.cene, .7); h.gulus = 1; D.anhH = 12; } else if (p > .55) { const q = zarf((p - .55) / .45, .1, .7); h.kz += .16 * sin(s * 7) * q; h.gz -= .07 * sin(s * 7 - .6) * q; h.gulus = 1; h.kamera = 1; h.cene = max(h.cene, .6 * q); h.mutlu = p > .68 && p < .9 ? 1 : 0; } } },
      cam: { L: 3.2, f(p, s, z) { // baloncuğa yaslanıp dışarı bakar
        h.gx += .12 * z; h.kx -= .04 * z; eli('L', .205, .43, .235, z); eli('R', .205, .43, .235, z); h.yanak = .9 * z; h.kamera = 1; h.gzx = .6 * sin(s * 2.6) * z; h.gulus = .9; h.kz += .11 * sin(s * 2.6 - .5) * z; h.isik = z * (.5 + .5 * sin(s * 6)); } },
      takla: { L: 3.0, f(p, s) { const q = yum(.12, .86, p), c = zarf(p, .15, .85); h.dongu = -2 * PI * q; kollar('az', 1.0 * c); h.cene = max(h.cene, .65 * c); h.gulus = 1; h.mutlu = p > .3 && p < .75 ? 1 : 0; h.kamera = 1; D.anhH = 10; } }
    };
    const SIRA = { bekle: ['bip', 'dans', 'kalp', 'kur', 'anten', 'don', 'selam'], mahsur: ['selam', 'cam', 'selam', 'takla', 'bip', 'selam', 'kur'] }; let sn = Math.floor(MV.rnd() * 7);

    /* ---------- durumlar ---------- */
    const DUR = {
      bekle(s, t) { const w = t * 1.7 + D.faz; h.ez += .012 * sin(t * 2.3 + D.faz); kollar('az', .10 + .04 * sin(t * 2.3 + D.faz)); h.gz += .030 * sin(w); h.kz -= .055 * sin(w - .5); h.gulus = .85; h.dn = -.26; isler(); },
      mahsur(s, t) { const w = t * 2.4 + D.faz; h.hava = 1; h.yy += .026 * sin(t * 1.7 + D.faz); h.gz += .07 * sin(t * 1.1 + D.faz); for (const [y, f] of [['L', 0], ['R', .7]]) { h[y + 'az'] += .55 + .26 * sin(w + f); h[y + 'bz'] += .20 * sin(w + f - .8); h[y + 'cz'] += .2 * sin(w + f - 1.5); }
        h.Lfz += .025 * sin(w * 1.2); h.Rfz -= .025 * sin(w * 1.2); h.Lfp += .22 + .2 * sin(w * 1.2 - .8); h.Rfp += .22 - .2 * sin(w * 1.2 - .8); h.gulus = .9; h.dn = -.20; isler(); },
      dus(s, t) { const w = s * 19; h.hava = 1; for (const [y, f] of [['L', 0], ['R', .4]]) { h[y + 'az'] += 1.20 + .36 * sin(w + f); h[y + 'bz'] += .28 * sin(w + f - .8); h[y + 'cz'] += .3 * sin(w + f - 1.6); } h.Lfz += .04 * sin(s * 16); h.Rfz -= .04 * sin(s * 16); h.Lfp += .4 * sin(s * 16 - .8); h.Rfp -= .4 * sin(s * 16 - .8); h.saskin = s < .5 ? 1 : .35; h.gulus = s < .5 ? .5 : 1; h.cene = .85; h.ez += .05; h.gzy = -.4; h.dn = -.1; h.isik = 1; D.anhH = 18; },
      in(s, t) { const w = sin(t * 2.2 + D.faz); h.hava = 1; h.gz += .12 * w; h.Raz += 1.62 - .05 * w; h.Rax -= .08; h.Rbz += .16; h.kz -= .05 - .07 * sin(t * 2.2 + D.faz - .7); const k = sin(t * 5 + D.faz); h.Lfz += .035 * k; h.Rfz -= .035 * k; h.Lfp += .28 + .25 * k; h.Rfp += .28 - .25 * k; h.gulus = 1; h.cene = .35; h.dn = -.2; D.anhH = 4; h.isik = .5 + .5 * sin(t * 6);
        const p = (s % 3.2) / 1.9; if (p < 1 && s > .4) { const z = zarf(p, .2, .8), a = s * 11; h.Laz += (1.50 + .10 * sin(a)) * z; h.Lbz += (.04 + .28 * sin(a - .5)) * z; h.Lcz += .3 * sin(a - 1.1) * z; h.kamera = 1; h.cene = .55; } else { h.Laz += .55 + .2 * k; h.kx += .10; h.gzy = -.6; } },
      kos(s, t, dt) { // tıkır tıkır koşar, anahtarı vızır vızır döner
        const hz = abs(D.vx) / BOY / (grup.scale.x || 1), yon = D.veri.yon || (abs(D.vx) > .15 ? Math.sign(D.vx) : D.yon); D.yon = yon; h.dn = yon * 1.08; h.gulus = 1; const f = kis(hz / .30, 1.9, 5); D.adim += dt * f; const duy = min(.5, .17 * f / max(hz, .2)), adL = duy * hz / f / max(.35, abs(sin(ic.rotation.y))); // duy: ayağın yerde kaldığı pay, adL: o sürede geriye kayması
        for (const [y, o] of [['L', 0], ['R', .5]]) { const p = (D.adim + o) % 1; let z, yk, bu; if (p < duy) { z = adL * (.5 - p / duy); yk = 0; bu = 0; } else { const q = (p - duy) / (1 - duy); z = adL * (-.5 + q * q * (3 - 2 * q)); yk = .065 * sin(PI * q); bu = .55 * sin(PI * q) * (1 - 1.6 * q); } D['z' + y] = z; D['y' + y] = yk; h[y + 'fp'] += bu; }
        const w = D.adim * 2 * PI; D.kosu = 1; h.yy += .018 * abs(sin(w)) - .004; h.gz += .10 * sin(w - .5); h.gy += .12 * sin(w); h.kz -= .10 * sin(w - .9); h.gx += .10; h.kx -= .06; for (const [y, o] of [['L', 0], ['R', PI]]) { h[y + 'az'] += .42; h[y + 'ax'] += .75 * sin(w + o); h[y + 'by'] -= .55; } h.cene = .50 + .10 * sin(w * 2); h.kamera = 1; D.anhH = 20; h.isik = .5 + .5 * sin(t * 14); },
      sevin(s, t) { // hop hop, fırıl, alkış
        const T = 4.4, q = s % T; h.gulus = 1; h.cene = .70; h.dn = -.12; h.kamera = 1; D.anhH = 14; h.isik = .5 + .5 * sin(s * 15); if (q < 2.0) { const n = Math.floor(q / .62), f = (q % .62) / .62; if (f < .22) { h.ez -= .10; kollar('az', .25); } else bir(6000 + Math.floor(s / T) * 10 + n, () => n < 3 && hopla(1.95)); kollar('az', D.y > .02 ? 1.55 + .10 * sin(s * 30) : .7); kollar('bz', D.y > .02 ? .25 : 0); h.mutlu = D.y > .05 ? 1 : 0; h.gz += .08 * (n % 2 ? 1 : -1); }
        else if (q < 3.0) { h.tur = 2 * PI * yum(0, 1, q - 2); kollar('az', 1.15); adimla(s, 3.2, .04); h.mutlu = 1; }
        else { const z = zarf((q - 3) / 1.4, .15, .85), a = .5 + .5 * sin(s * 17); eli('L', .060 + .062 * a, .365, .262, z); eli('R', .060 + .062 * a, .365, .262, z); h.ez += .022 * sin(s * 17) * z; h.gz += .07 * sin(s * 8.5) * z; h.kz -= .13 * sin(s * 8.5 - .4) * z; h.kalp = a * z; h.Lfp -= .3 * max(0, sin(s * 8.5)) * z; h.Rfp -= .3 * max(0, -sin(s * 8.5)) * z; } },
      selam(s, t) { DUR.bekle(s, t); if (!D.is) { D.is = 'selam'; D.isS = D.isN = 0; } }
    };
    let dtS = 0;
    function isler() { // sıradaki şaka
      if (!D.is) { if ((D.ara -= dtS) > 0) return; const L = SIRA[D.ad === 'mahsur' ? 'mahsur' : 'bekle']; D.is = L[sn++ % L.length]; D.isS = 0; D.isN = 0; D.sag = (sn >> 1) & 1; D.ara = 1.1 + MV.rnd() * 1.9; }
      const I = IS[D.is], p = (D.isS += dtS) / I.L; if (p >= 1) { D.is = null; return; } I.f(p, D.isS, zarf(p, .16, .82));
    }
    function durum(ad, veri) {
      if (!DUR[ad]) ad = 'bekle'; D.veri = veri || {}; if (ad === D.ad) return; const eski = D.ad; if ((eski === 'in' || eski === 'dus') && !(ad === 'in' || ad === 'dus')) { S.ez.v -= 2.4; S.yy.x = 0; } // yumuşacık konar
      D.ad = ad; D.s = 0; D.is = null; D.isN = 0; D.ara = .8 + MV.rnd() * .8; if (ad === 'dus') S.ez.v += 1.5; if (ad === 'kos') D.ox = null;
    }
    const XE = { L: V(1, 0, 0), R: V(-1, 0, 0) };
    function kolCoz(y, a, w) { // el hedefe gider, dirsek dışa-aşağı bükülür; hortum azıcık uzar
      v0.copy(P0['kol_' + y]); v1.set(a * S[y + 'hx'].x, S[y + 'hy'].x - KALCA, S[y + 'hz'].x).sub(v0); const uz = max(.05, v1.length()), L = max(KL, uz * .5025), yr = uz / 2, q = Math.sqrt(max(0, L * L - yr * yr)); v1.normalize(); v2.set(a * .8, -.55, -.1); v2.addScaledVector(v1, -v2.dot(v1)).normalize();
      v3.copy(v1).multiplyScalar(yr).addScaledVector(v2, q); v4.copy(v1).multiplyScalar(uz).sub(v3); q0.setFromUnitVectors(XE[y], v3.normalize()); q1.setFromUnitVectors(XE[y], v4.normalize()); q2.copy(q0).invert().multiply(q1); B['kol_' + y].quaternion.slerp(q0, w); B['kol_alt_' + y].quaternion.slerp(q2, w); const k = 1 + (L / KL - 1) * w; B['kol_alt_' + y].position.x = a * KL * k; B['el_' + y].position.x = a * KL * k; q0.identity(); B['el_' + y].quaternion.slerp(q0, w * .7);
    }
    function guncelle(dt, t) {
      dt = min(dt, .05); if (t === undefined) t = MV.zaman.t; dtS = dt; D.s += dt; for (const k in S) h[k] = 0; h.goz = h.mutlu = h.tur = h.dongu = h.kamera = h.gzx = h.gzy = h.kafaTur = 0; D.kosu = 0; D.anhH = D.ad === 'mahsur' ? 2.4 : 1.4;
      for (const y of 'LR') { h[y + 'hx'] = S[y + 'hx'].x || .2; h[y + 'hy'] = S[y + 'hy'].x || .33; h[y + 'hz'] = S[y + 'hz'].x || .2; }
      grup.getWorldPosition(v0); if (D.ox !== null && dt > 0) D.vx += ((v0.x - D.ox) / dt - D.vx) * min(1, dt * 14); else D.vx = 0; const vy = D.ox !== null && dt > 0 ? (v0.y - D.oy) / dt : 0; D.ox = v0.x; D.oy = v0.y; const gxw = v0.x, gyw = v0.y;
      DUR[D.ad](D.s, t, dt);
      if (D.y > 0 || D.vy > 0) { D.vy -= 9.5 * dt; D.y += D.vy * dt; if (D.y <= 0) { S.ez.v -= min(2.6, abs(D.vy) * 1.15); D.y = 0; D.vy = 0; } } if (D.y > .015) { h.Lfp += .4; h.Rfp += .4; }
      /* bakış: hedef ya da kamera */
      let gx = h.gzx, gy = h.gzy; if (D.bak && !h.kamera) { v1.set(D.bak.x - gxw, D.bak.y - gyw - .92, 2.6); const L = v1.length(), yw = Math.atan2(v1.x, v1.z), ph = Math.asin(v1.y / L), a = kis(yw - S.dn.x, -1.25, 1.25); h.ky += a * .58; h.kx -= ph * .45; gx += a * .55; gy += ph * .9; }
      else { const a = kis(-S.dn.x, -1.1, 1.1); h.ky += a * (h.kamera ? .68 : .35); gx += a * (h.kamera ? .25 : .5); if (!h.kamera && D.ad !== 'dus') gx += .28 * sin(Math.floor(t * .55 + D.faz) * 2.4); }
      D.gx = MV.yak(D.gx, kis(gx, -1, 1), 13, dt); D.gy = MV.yak(D.gy, kis(gy, -1, 1), 13, dt); u.uBak.value.set(D.gx * .30, D.gy * .26);
      for (let i = 0; i < KA.length; i++) { const k = KA[i]; yay(S[k[0]], h[k[0]], k[1], k[2], dt); }
      const X = k => S[k].x, ez = kis(X('ez'), -.20, .20);
      /* göz kapakları, ağız */
      D.kirpS += dt; if ((D.kirpT -= dt) < 0) { D.kirpT = 1.6 + MV.rnd() * 3.2; D.kirpS = MV.rnd() < .2 ? -.22 : 0; } const kp = D.kirpS < .22 ? 1 - abs(D.kirpS * 2 / .19 - 1) : 0;
      D.kirp = MV.yak(D.kirp, h.goz, 20, dt); D.alt = MV.yak(D.alt, h.mutlu, 28, dt); const mk = yum(0, 1, D.alt), kk = kis(max(kp, D.kirp) * (1 - mk), 0, 1), al = kis(mk + .12 * X('gulus') * (1 - kk) * (1 - mk), 0, 1);
      u.uGz.value.set(kk, al); u.uIri.value.set(1 - .08 * X('saskin'), 1 - .16 * X('saskin') + .06 * D.alt); u.uAg.value.set(kis(X('cene'), 0, 1.15), kis(X('gulus') * (1 - .25 * X('saskin')), 0, 1), yum(.64, .78, max(kk, D.alt)), kis(X('yanak') + .45 * D.alt, 0, 1)); u.uKg.value = kis(X('saskin'), 0, 1); u.uIsik.value = kis(X('isik'), 0, 1); u.uKalp.value = kis(X('kalp'), 0, 1.2);
      /* kemikler */
      const hv = kis(X('hava'), 0, 1); ic.rotation.set(0, X('dn') + h.tur, 0); B.kok.position.set(0, D.y / BOY, 0); B.kok.rotation.set(0, 0, 0); if (h.dongu) { const c = .50, a = h.dongu; B.kok.rotation.z = a; B.kok.position.x = sin(a) * c; B.kok.position.y = c - cos(a) * c; }
      const G = B.govde; G.position.copy(P0.govde); G.position.y += X('yy') + ez * .10; G.rotation.set(X('gx'), X('gy'), X('gz')); G.scale.set(1 - ez * .5, 1 + ez, 1 - ez * .5); G.updateMatrix();
      B.kafa.rotation.set(kis(X('kx'), -.32, .24), X('ky') + h.kafaTur, kis(X('kz'), -.24, .24)); { const s = 1 / G.scale.y, r = 1 / G.scale.x; B.kafa.scale.set(1 + (r - 1) * .55, 1 + (s - 1) * .55, 1 + (r - 1) * .55); }
      for (const y of ['L', 'R']) { const a = y === 'L' ? 1 : -1; B['kol_' + y].rotation.set(X(y + 'ax'), a * X(y + 'ay'), a * kis(X(y + 'az') - INIK, -1.22, .66)); B['kol_alt_' + y].rotation.set(0, a * X(y + 'by'), a * X(y + 'bz')); B['el_' + y].rotation.set(X(y + 'cx'), 0, a * X(y + 'cz')); const w = kis(X(y + 'hw'), 0, 1); if (w > .002) kolCoz(y, a, yum(0, 1, w)); else { B['kol_alt_' + y].position.x = a * KL; B['el_' + y].position.x = a * KL; }
        /* ayak: yerdeyken yerinde sabit, havadayken gövdeyi izler */
        const p = P0['ayak_' + y], fp = X(y + 'fp'), A = B['ayak_' + y]; v0.set(p.x + a * X(y + 'fx'), p.y + X(y + 'fy') + (fp > 0 ? .100 * sin(min(fp, 1.4)) : -.070 * sin(max(fp, -1.4))), p.z + X(y + 'fz')); if (D.kosu) { v0.z += D['z' + y]; v0.y += D['y' + y]; }
        v1.set(p.x, p.y - KALCA + X(y + 'fy'), p.z + X(y + 'fz')).applyMatrix4(G.matrix); A.position.lerpVectors(v0, v1, hv); q0.setFromEuler(e0.set(fp, 0, 0)); q1.copy(qB).slerp(G.quaternion, hv); A.quaternion.copy(q1).multiply(q0); }
      /* kurma anahtarı: hep döner, hızı duruma göre */
      D.anhV = MV.yak(D.anhV, D.anhH, 7, dt); D.anh = (D.anh + D.anhV * dt) % (2 * PI); B.anahtar.rotation.z = D.anh;
      /* yaylı anten: gecikmeli sallanır */
      const hx = D.vx / BOY, hy = (vy + D.vy) / BOY, ix = dt > 0 ? kis((hx - D.pvx) / dt, -30, 30) : 0, iy = dt > 0 ? kis((hy - D.pvy) / dt, -30, 30) : 0; D.pvx = hx; D.pvy = hy; const yaw = ic.rotation.y, wx = (-hx * .10 - ix * .012) * cos(yaw), wz = (-hx * .10 - ix * .012) * sin(yaw);
      yay(D.t1, kis(wz - S.kx.v * .07 - S.gx.v * .05 - X('kx') * .3, -.7, .7), 3.6, .13, dt); yay(D.t2, kis(-wx - S.kz.v * .07 - S.gz.v * .05 - X('kz') * .5 + .05 * sin(t * 3 + D.faz), -.7, .7), 3.3, .13, dt); yay(D.t3, D.t1.x * .8, 3, .16, dt); yay(D.t4, D.t2.x * .8, 2.8, .16, dt); D.t1.x = kis(D.t1.x, -.62, .62); D.t2.x = kis(D.t2.x, -.62, .62);
      const uzA = 1 + kis(-iy * .012 + S.ez.v * .05, -.22, .30); B.anten1.scale.y = MV.yak(B.anten1.scale.y, uzA, 14, dt); B.anten2.rotation.set(D.t1.x, 0, D.t2.x); B.anten3.rotation.set(D.t3.x, 0, D.t4.x);
      golge.x = 0; golge.z = 0;
    }
    const golge = { x: 0, z: 0 }, elv = V(-.052, .012, .030);
    const K = { grup, durum, guncelle, boy: 1.0 * BOY, merkez: .500 * BOY, golge, bak(x, y) { if (x === null || x === undefined) D.bak = null; else { D.bak = D.bak || { x: 0, y: 0 }; D.bak.x = x; D.bak.y = y; } }, el(v) { grup.updateWorldMatrix(true, true); return B.el_R.localToWorld((v || V()).copy(elv)); },
      is(ad) { if (IS[ad]) { D.is = ad; D.isS = D.isN = 0; } }, get suAn() { return D.is || D.ad; }, D, S, B, birak() { grup.removeFromParent(); for (const m of [mat, cz.material]) { const i = MV.boyalar.indexOf(m); if (i >= 0) MV.boyalar.splice(i, 1); m.dispose(); } ag.skeleton.dispose(); } };
    guncelle(0, MV.zaman.t); return K;
  }
  MV.kar_robot = { yap, isler: ['kur', 'bip', 'dans', 'anten', 'selam', 'kalp', 'don', 'cam', 'takla'] };
})();
