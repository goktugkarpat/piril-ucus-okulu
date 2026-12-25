/* Uzay düzeneklerinin görünüşü: `gezegen` (halkalı, kraterli, şeker, buzlu; yüzlü minik gezegen + içe akan yıldız tozu) ve MV.uzaySus (sabit blok süsleri). Fizik duz10.js'te. Sahibi: gor10 ajanı.
   Veri: {t:'gezegen', x, y, r:1.6, alan:6, tur?: 0 halkalı · 1 kraterli · 2 şeker · 3 buzlu (yazılmazsa x,y'den seçilir)}
   Süs: sabit bloğa `sus:'uzay:anten'` · 'uzay:kanat' · 'uzay:pencere' · 'uzay:alev' (artı ile birleşir: 'uzay:anten+pencere'). Fizikte yok. */
(function () {
  'use strict';
  const Z = MV.duzenek; if (!Z) return;
  const { YAP, cisim, sakla, M, ID, birles, kutu, yildizGeo } = Z, AZ = !MV.pc, PI = Math.PI, kis = (x, a, b) => x < a ? a : x > b ? b : x, C = h => new THREE.Color(h), yak = MV.yak;
  const torna = (N, k) => new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), k || 28);
  Z.OLCU.gezegen = { r: 1.6, alan: 6 };

  /* ---------- gövdeler (yarıçap 1) ---------- */
  const KRATER = [[-.62, .70, .36, .30], [.74, .60, .30, .21], [.80, -.42, .42, .27], [-.80, -.42, .42, .22], [.10, .97, .22, .17], [-.22, -.86, .46, .20], [.38, -.80, .45, .13], [-.95, .16, .25, .15], [.3, .3, -.9, .4]].map(([x, y, z, r]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, r]; });
  const kar = (x, z) => .50 + .07 * Math.sin(Math.atan2(x, z) * 5 + 1) + .045 * Math.sin(Math.atan2(x, z) * 9); // buzlu gezegenin kar başlığının kenarı
  function kure(f) { // yarıçapı f(x,y,z) ile oynanmış küre, dikişsiz dikme
    const g = new THREE.SphereGeometry(1, AZ ? 44 : 64, AZ ? 30 : 44), p = g.attributes.position; if (!f) return g;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = f(x, y, z); p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); const n = g.attributes.normal, m = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.round(q * 4e3)).join(); let s = m.get(k); if (!s) m.set(k, s = [new THREE.Vector3(), []]); s[0].x += n.getX(i); s[0].y += n.getY(i); s[0].z += n.getZ(i); s[1].push(i); }
    m.forEach(s => { s[0].normalize(); s[1].forEach(i => n.setXYZ(i, s[0].x, s[0].y, s[0].z)); });
    const d = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); d[i * 3] = p.getX(i) / l; d[i * 3 + 1] = p.getY(i) / l; d[i * 3 + 2] = p.getZ(i) / l; } g.setAttribute('dn', new THREE.BufferAttribute(d, 3)); return g; // çizgi krater kenarında tırtıklanmasın
  }
  const kristal = (r, h) => { const g = new THREE.CylinderGeometry(r * .82, r, h * .68, 6, 1).toNonIndexed(), u = new THREE.ConeGeometry(r * .82, h * .32, 6, 1).toNonIndexed(); g.translate(0, h * .34, 0); u.translate(0, h * .84, 0); return [g, u]; };
  const GEO = [
    () => birles([[0, kure()], [1, new THREE.TorusGeometry(1.40, .155, AZ ? 8 : 12, AZ ? 48 : 72), M(0, 0, 0, PI / 2 + .50, .30, 0, 1, 1, .34)], [2, new THREE.SphereGeometry(.12, 14, 10), M(1.26, .62, -.35)]]),
    () => birles([[0, kure((x, y, z) => { let k = 1; for (const [a, b, c, r] of KRATER) { const e = Math.acos(kis(x * a + y * b + z * c, -1, 1)) / r; if (e < 1.5) k += e < .8 ? -.07 * r / .25 * (1 - Math.pow(e / .8, 4)) : .03 * r / .25 * Math.exp(-Math.pow((e - 1.02) / .17, 2)); } return k; })]]),
    () => birles([[0, kure()], [1, torna([[.001, .90], [.40, .90], [.46, .95], [.43, 1.03], [.33, 1.06], [.34, 1.12], [.28, 1.18], [.20, 1.20], [.20, 1.25], [.13, 1.31], [.001, 1.34]], 30)], [2, new THREE.SphereGeometry(.13, 16, 12), M(.02, 1.42, .02)], [3, new THREE.TorusGeometry(.12, .02, 6, 12, 1.7), M(.13, 1.52, .02, 0, 0, 1.4)]]),
    () => { const L = [[0, kure((x, y, z) => 1 + .055 * kis((y - kar(x, z)) / .06 + .5, 0, 1))]]; for (const [x, y, r, h, e] of [[.50, .84, .13, .52, -.42], [.70, .70, .10, .36, -.80], [.30, .93, .09, .34, -.16], [-.90, -.36, .09, .30, 1.95], [-.80, -.56, .07, .22, 2.2]]) for (const g of kristal(r, h)) L.push([1, g, M(x, y, .06, 0, 0, e)]); return birles(L); }];
  const GOZ = [['#7c4dff', '#33188f'], ['#2fb27a', '#0d5a58'], ['#ff5f9e', '#8a1f6b'], ['#3a9bff', '#173f9e']], TOZ = ['#ffd35a', '#f4ff8a', '#ffb0de', '#a8f0ff'];
  const KG = KRATER.slice(0, 8).map(([x, y, z, r]) => `{ float e=acos(clamp(dot(n0,vec3(${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)})),-1.,1.))/${r.toFixed(3)}; bd=min(bd,e); }`).join('');
  const DESEN = `${ID} vec3 n0=normalize(p);
    if(id<.5){
      if(uTur<.5){ float y=p.y*.93+p.x*.30+.035*sin(p.x*5.+p.z*3.)+.05*(gr(p.xy*3.+p.z)-.5); // halkalı: yumuşak kuşaklar
        c=R(255.,196.,128.); c=mix(c,R(255.,160.,112.),ks(-.62,y)-ks(-.36,y)); c=mix(c,R(255.,226.,166.),ks(-.14,y)-ks(.16,y)); c=mix(c,R(250.,146.,116.),ks(.40,y)-ks(.56,y)); c=mix(c,R(255.,214.,150.),ks(.72,y)); }
      else if(uTur<1.5){ float bd=9.; ${KG} c=mix(R(120.,206.,180.),R(176.,238.,200.),smoothstep(-.8,.7,p.y)); c=mix(c,R(212.,252.,218.),ks(.66,gr(p.xy*3.4+p.z*2.))*.5); c=mix(c,R(214.,252.,222.),1.-ks(1.22,bd)); c=mix(c,R(84.,172.,166.),1.-ks(.86,bd)); c=mix(c,R(112.,198.,184.),1.-ks(.56,bd)); isl=.35; }
      else if(uTur<2.5){ float s=fract(atan(p.x*.96+p.y*.28,p.z)*.955+p.y*.85+.24), w=min(s,1.-s); c=mix(R(255.,244.,240.),R(255.,128.,176.),ks(.235,w)); c=mix(c,R(255.,168.,204.),ks(.33,w)*.55); isl=.8; }
      else { float an=atan(p.x,p.z), kk=.50+.07*sin(an*5.+1.)+.045*sin(an*9.); c=mix(R(92.,178.,240.),R(164.,228.,255.),smoothstep(-.9,.5,p.y)); float n=abs(gr(p.xy*2.6+p.z)-.5); c=mix(c,R(226.,250.,255.),(1.-ks(.018,n))*.75); c=mix(c,R(74.,150.,226.),(ks(kk-.11,n0.y)-ks(kk-.02,n0.y))*.55); c=mix(c,vec3(.95,.98,1.),ks(kk-.02,n0.y)); isl=.75; }
      if(p.z>0.){ vec2 q=vec2(abs(p.x),p.y); float sg=sign(p.x);
        { float y=length((q-vec2(.56,-.10))/vec2(1.,.78)); c=mix(c,R(255.,126.,150.),(1.-ks(.125,y))*.72); }
        vec2 e=(q-vec2(.285,.17))/vec2(.185,.245*max(uK,.06)); float d=length(e)-1.; isl*=ks(.34,d);
        if(uK>.14){ c=mix(c,MUR,1.-ks(.17,d)); float ic0=1.-ks(0.,d); c=mix(c,vec3(1.),ic0); vec2 i=(p.xy-vec2(sg*.272,.16)-uBak*vec2(.062,.082))/vec2(.138,.185); float l=length(i); float ic=ic0*(1.-ks(1.,l));
          c=mix(c,mix(uG1,uG2,smoothstep(.7,-.7,-i.y)),ic); c=mix(c,min(uG1*1.5+.12,1.),ic*(1.-ks(.40,length(i-vec2(0.,-.62))))*.8); c=mix(c,MUR,ic*(1.-ks(.56,l))); c=mix(c,vec3(1.),ic0*(1.-ks(.36,length(i-vec2(-.32,.42))))); c=mix(c,vec3(1.),ic0*(1.-ks(.17,length(i-vec2(.36,-.36))))); }
        else { float y=abs(p.y-(.13+1.1*(q.x-.285)*(q.x-.285)))-.024; c=mix(c,MUR,(1.-ks(0.,y))*(1.-ks(.17,q.x-.285))*ks(-.17,q.x-.285)); }
        float kas=abs(p.y-(.50+.03*uN-1.*(q.x-.29)*(q.x-.29)))-.022; c=mix(c,MUR,(1.-ks(0.,kas))*(1.-ks(.09,abs(q.x-.29))));
        { float x=p.x/.155, ust=-.205+.055*x*x, al=ust-(.006+.175*uN)*max(1.-x*x,0.), dm=max(max(p.y-ust,al-p.y),(abs(p.x)-.155)); c=mix(c,MUR,1.-ks(.024,dm)); float ag=(1.-ks(0.,dm))*step(.05,uN); c=mix(c,R(128.,28.,74.),ag); c=mix(c,R(255.,120.,140.),ag*(1.-ks(.10,length((p.xy-vec2(0.,-.40))*vec2(.85,1.))))); }
      } }
    else if(uTur<.5){ if(id<1.5){ float r=length(cross(p,vec3(-.262,.839,-.477))); float k=(r-1.25)/.30; c=mix(R(176.,122.,240.),R(222.,180.,255.),ks(.36,k)); c=mix(c,R(255.,226.,150.),ks(.62,k)); c=mix(c,R(196.,140.,246.),ks(.84,k)); isl=.4; } else { c=R(255.,236.,170.); isl=.8; } }
    else if(uTur<2.5){ if(id<1.5){ c=mix(R(255.,226.,226.),R(255.,252.,246.),ks(.4,fract(p.y*7.+atan(p.x,p.z)*.16))); isl=.3; } else if(id<2.5){ c=R(240.,40.,74.); isl=1.; } else c=R(98.,180.,74.); }
    else { c=mix(R(126.,206.,255.),R(222.,248.,255.),ks(.5,a)); isl=.9; }`;
  const BAS = 'const vec3 MUR=vec3(.0242,.0075,.0513);';

  /* çekim alanı: içe akan yıldız tozu halkaları + kesik sınır çizgisi. vU dünya birimi */
  const ALANF = `varying vec2 vU; uniform float uF,uG,uT,uA,uR; uniform vec3 uC;
    float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    vec3 c; float A=0.; void ko(vec3 k,float a){ float t=a+A*(1.-a); c=mix(c,k,a/max(t,1e-4)); A=t; }                       // üst üste boyama
    const vec3 MOR=vec3(.105,.045,.36);
    void main(){ float l=length(vU); if(l>uA+.1) discard; float px=length(vec2(dFdx(vU.x),dFdy(vU.x)))+1e-4, an=atan(vU.y,vU.x)/6.2831853+.5; float n=l/uA, ic=1.-smoothstep(-px,px,l-uA+.1); c=MOR;
      ko(MOR,ic*(.10+.05*uG+.12*smoothstep(.55,1.,n))); ko(mix(vec3(1.),uC,.5),uG*.34*smoothstep(1.,.2,n));                                                                                     // yumuşak ışıma
      { float R=uA-.10, u=an*44.+uT*.10, f=abs(fract(u)-.5)*R*6.2831853/44., d=max(abs(l-R)-(.035+.02*uG),f-.21); ko(MOR,(1.-smoothstep(-px,px,d-.045))*(.30+.35*uG)); ko(mix(vec3(1.),uC,.55),(1.-smoothstep(-px,px,d))*(.75+.25*uG)); }
      for(int i=0;i<4;i++){ float fi=float(i), z=uF+fi*.25, u=fract(z), t=floor(z), g=smoothstep(0.,.14,u)*(1.-smoothstep(.80,1.,u)); float R=mix(uA-.15,uR,pow(u,.85));
        float N=17., w=an*N+u*1.5+fi*.37+t*.21, h=mod(floor(w),N), q=hs(vec2(h,fi*7.+3.)), Rj=R+(q-.5)*.55, x=(fract(w)-.5)*6.2831853/N*l, y=l-Rj;
        float b=(.065+.075*hs(vec2(h,fi+11.)))*(1.+.35*uG); vec2 s=vec2(x,y); float d;
        if(q>.66){ s=abs(s); d=(sqrt(s.x)+sqrt(s.y)); d=(d*d-b*2.6)*.6; } else d=length(vec2(x,y>0.?y*mix(.42,.28,uG):y))-b;     // dört uçlu yıldız ya da kuyruklu toz
        float k=g*(.86+.14*uG); ko(MOR,(1.-smoothstep(-px,px,d-.032))*k*.5); ko(mix(vec3(1.),uC,.25+.5*u),(1.-smoothstep(-px,px,d))*k); }
      if(A<.004) discard; gl_FragColor=vec4(c,A);
      #include <colorspace_fragment>
    }`;
  const turNo = v => v.tur !== undefined ? kis(v.tur | 0, 0, 3) : Math.abs(Math.floor((v.x || 0) * 1.37 + (v.y || 0) * 2.11)) % 4;

  YAP.gezegen = v => {
    const T = turNo(v), uK = { value: 1 }, uN = { value: 0 }, uBak = { value: new THREE.Vector2() }, m = MV.boya({ isl: .5, bas: BAS, desen: DESEN, u: { uTur: { value: T }, uK, uN, uBak, uG1: { value: C(GOZ[T][0]) }, uG2: { value: C(GOZ[T][1]) } } });
    const G = sakla('gezG' + T, GEO[T]), o = new THREE.Group(), g = new THREE.Group(), u = { uF: { value: 0 }, uG: { value: 0 }, uT: { value: 0 }, uA: { value: 6 }, uR: { value: 1.6 }, uC: { value: C(TOZ[T]) } };
    const al = new THREE.Mesh(sakla('gezD', () => new THREE.PlaneGeometry(2, 2)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vU; uniform float uA; void main(){ vU=position.xy*(uA+.1); gl_Position=projectionMatrix*modelViewMatrix*vec4(vU,position.z,1.); }', fragmentShader: ALANF }));
    o.add(new THREE.Mesh(G, m), new THREE.Mesh(G, MV.konturP(7))); /* iPad'de de tam yuvarlak: sadeleştirilmez */ al.position.z = -.75; al.renderOrder = 2; al.frustumCulled = false; g.add(al, o); let r = 1.6, x = 0, y = 0, ez = 0, ezv = 0, bx = 0, by = 0, faz = 0, sev = 0, yakin = false;
    return { grup: g, sifirla(v) { r = v.r || 1.6; x = v.x || 0; y = v.y || 0; u.uA.value = v.alan || 6; u.uR.value = r; g.position.set(x, y, 0); faz = Math.abs(x * 1.7 + y); u.uF.value = faz % 1; u.uG.value = uN.value = ez = ezv = bx = by = sev = 0; yakin = false; },
      vur() { ezv = 3.2; sev = 1.2; },
      guncelle(dt, t, d, D) {
        const p = D && D.ucan && D.ucan.g, k = MV.ctx && MV.ctx.kamera; let X = Math.sin(t * .43 + faz) * .55 - .25, Y = Math.sin(t * .31 + faz * 2) * .3, ic = 0;
        if (p) { const dx = p.x - x, dy = p.y - y, l = Math.hypot(dx, dy) || 1, e = Math.min(1, l / (r * 1.6)); X = dx / l * e; Y = dy / l * e; ic = d && d.icinde !== undefined ? +!!d.icinde : +(l < u.uA.value); const q = l < r + 1.12; if (q && !yakin) { ezv = -4.5; sev = 1.6; } yakin = q; } else yakin = false; // yanına konunca esner
        sev = Math.max(0, sev - dt); const c = 1 - Math.exp(-(p ? 11 : 3) * dt); bx += (X - bx) * c; by += (Y - by) * c; uBak.value.set(bx, by);
        u.uG.value = yak(u.uG.value, ic, ic ? 9 : 2.5, dt); uN.value = yak(uN.value, ic || sev > 0 ? 1 : 0, 9, dt); u.uF.value = (u.uF.value + dt * (.085 + .30 * u.uG.value)) % 420; u.uT.value = t;
        const kz = (t * .27 + faz * .37) % 1; uK.value = kz > .955 && !ic ? Math.abs(kz - .9775) / .0225 : 1;
        for (let i = 0, n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; i < n; i++) { ezv += (-260 * ez - 11 * ezv) * h; ez += ezv * h; } const e = kis(ez, -.22, .22) + Math.sin(t * 1.6 + faz) * .010;
        o.scale.set(r * (1 - e * .6), r * (1 + e), r * (1 - e * .6)); const ya = k ? kis(Math.atan2(k.position.x - x, k.position.z), -1.1, 1.1) : 0, yu = k ? kis(Math.atan2(k.position.y - y, Math.hypot(k.position.x - x, k.position.z)), -.6, .6) : 0;
        o.rotation.set(-yu - by * .20, ya + bx * .28, Math.sin(t * .8 + faz) * .05); } }; // yüz hep kameraya dönük, Pırıl'a doğru hafif eğilir
  }; YAP.gezegen.anahtar = turNo;

  /* ---------- UZAY SÜSLERİ: tek ağ + çizgi ---------- */
  const uT = { value: 0 }; MV.ekle({ ad: 'uzaySus', sira: 60, guncelle() { uT.value = (uT.value + (MV.ctx ? MV.ctx.dtGercek : 0)) % 600; } });
  const susMal = () => sakla('uzSusM', () => MV.boya({ isl: .6, bas: BAS, u: { uT }, desen: `${ID}
    if(id<.5){ c=mix(R(196.,200.,236.),R(246.,246.,255.),ks(.35,b)); }                                                    // açık metal
    else if(id<1.5){ c=mix(R(255.,206.,92.),R(238.,158.,56.),ks(.6,b)); isl=.8; }                                          // altın
    else if(id<2.5){ float k=.5+.5*sin(uT*3.2); c=mix(R(255.,86.,120.),R(255.,196.,190.),k*.8); isl=1.; }                  // yanıp sönen lamba
    else if(id<3.5){ vec2 q=vec2(a*4.,b*2.), f=abs(fract(q)-.5); c=mix(R(44.,96.,214.),R(92.,176.,255.),ks(.5,fract((a+b*.5)*1.5+.2))*.75); c=mix(c,R(206.,232.,255.),ks(.455,max(f.x,f.y))); isl=.9; } // güneş gözesi
    else if(id<4.5){ float l=length(vU-vec2(4.5,.5))*2.; c=mix(R(214.,255.,250.),R(70.,190.,246.),smoothstep(.0,1.,l)); c=mix(c,R(255.,240.,150.),(1.-ks(.0,vU.y-.30-.10*sin(vU.x*9.)))*.9); c=mix(c,vec3(1.),(ks(.30,fract((a-b)*.9+.1))-ks(.44,fract((a-b)*.9+.1)))*.55); duz=1.; } // ışıklı cam
    else { float x=abs(a-.5)*2.; float n=gr(vec2(a*9.,b*4.+uT*5.)), k=b+(n-.5)*.34; c=mix(R(255.,246.,176.),R(255.,206.,70.),ks(.30,k)); c=mix(c,R(255.,142.,46.),ks(.56,k)); c=mix(c,R(255.,92.,84.),ks(.80,k)); duz=.85; }` }));
  const PARCA = {
    anten(w, h, L) { const k = kis(w * .7, .55, 1.05), x = w > 2 ? -w * .28 : 0, y = h / 2; L.push([1, torna([[.001, 0], [.24 * k, 0], [.24 * k, .08], [.10 * k, .16], [.001, .17]], 18), M(x, y - .02, 0)], [0, new THREE.CylinderGeometry(.05, .06, .75 * k, 10), M(x, y + .42 * k, 0)],
      [0, torna([[.001, 0], [.22, .035], [.42, .13], [.56, .28], [.53, .30], [.38, .17], [.2, .085], [.001, .055]], 26), M(x, y + .72 * k, .02, .55, 0, .55, k)], [1, new THREE.CylinderGeometry(.022, .022, .42 * k, 8), M(x - .13 * k, y + .92 * k, .15 * k, .55, 0, .55)], [2, new THREE.SphereGeometry(.10 * k, 14, 10), M(x - .23 * k, y + 1.08 * k, .27 * k)]); },
    kanat(w, h, L) { const b = kis(h * .62, .5, 1), u = b * 1.5; for (const s of [-1, 1]) { const X = s * (w / 2 + .20 + u / 2); L.push([1, new THREE.CylinderGeometry(.055, .055, .34, 10), M(s * (w / 2 + .12), 0, -.1, 0, 0, PI / 2)], [0, kutu(u + .12, b + .12, .10, .05), M(X, 0, -.14, 0, s * .16, 0)], [3, new THREE.PlaneGeometry(u, b), M(X, 0, -.075, 0, s * .16, 0)]); } },
    pencere(w, h, L) { const yat = w > h, R = kis(Math.min(w, h) * .33, .16, .55), n = kis(Math.floor((yat ? w : h) / (R * 4.2)), 1, 4), ar = (yat ? w : h) / n; for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * ar, x = yat ? q : 0, y = yat ? 0 : q; L.push([0, new THREE.TorusGeometry(R, R * .22, 8, 26), M(x, y, .68, 0, 0, 0, 1, 1, .8)], [4, new THREE.CircleGeometry(R * .96, 26), M(x, y, .70)]); } },
    alev(w, h, L) { const n = w > 2.2 ? 2 : 1, R = kis(w / n * .34, .2, .5); for (let i = 0; i < n; i++) { const x = n > 1 ? (i - .5) * w * .52 : 0, y = -h / 2; L.push([0, torna([[R * .55, .04], [R * .62, -.05], [R * .95, -.34], [R * 1.02, -.40], [R * .9, -.41], [R * .5, -.1]].reverse(), 24), M(x, y, 0)], [1, new THREE.TorusGeometry(R * .98, .045, 7, 24), M(x, y - .38, 0, PI / 2)],
      [5, torna([[R * .70, -.34], [R * .84, -.52], [R * .74, -.78], [R * .48, -1.05], [R * .20, -1.28], [.001, -1.42]].reverse(), 22), M(x, y, 0)]); } } };
  MV.uzaySus = function (v) {
    const ad = String(v.sus || '').replace(/^uzay:?/, '') || 'pencere', w = v.w || 1, h = v.h || v.w || 1;
    return cisim(sakla('uzSus' + [ad, w, h], () => { const L = []; ad.split('+').forEach(a => PARCA[a] && PARCA[a](w, h, L)); if (!L.length) PARCA.pencere(w, h, L); return birles(L); }), susMal(), 5);
  };
  const eski = Z.sus; Z.sus = v => /^uzay/.test(v.sus) ? MV.uzaySus(v) : eski(v);
})();
