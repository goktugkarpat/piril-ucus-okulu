/* Masal Şatosu düzeneklerinin görünüşü: `buyut` (altın çerçeveli büyütme/küçültme halkası) ve `degnek` (yıldızlı sihirli değnek + sihirli taşların üstündeki yıldız işaretleri). Fizik: duz12.js. Sahibi: gor12 ajanı.
   Düzenek başına 3 çizim: gövde + mürekkep çizgisi + tek ışık ağı.
   MV.sihirIsik(D, id, H): `sihir:id` yazılı blokları H'ye (Vector4: x, y, açı, boy) yazar, sayısını döndürür. Değnek her kare kendisi çağırır; işaretler de değneğin ışık ağında çizilir. */
(function () {
  'use strict';
  const Q = MV.duzenek; if (!Q) return; const { YAP, cisim, sakla, M, ID, birles, yildizGeo } = Q, PI = Math.PI, IKI = PI * 2, AZ = !MV.pc, NH = 14, kis = MV.kis;
  if (Q.OLCU) { Q.OLCU.buyut = { r: 1.7, kat: 1.6 }; Q.OLCU.degnek = { r: 1.1 }; }
  function yayAdim(y, k, s, dt) { let n = Math.max(1, Math.ceil(dt / .008)); const h = dt / n; while (n-- > 0) { y.v += (-k * y.x - s * y.v) * h; y.x += y.v * h; } return y.x; }
  const YIL = `float yil(vec2 p,float r){ const vec2 a=vec2(.809017,-.587785),b=vec2(-.809017,-.587785); p.x=abs(p.x); p-=2.*max(dot(a,p),0.)*a; p-=2.*max(dot(b,p),0.)*b; p.x=abs(p.x); p.y-=r; vec2 ba=.56*vec2(-a.y,a.x)-vec2(0.,1.); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
  float hs(float n){ return fract(sin(n*91.7)*437.58); }
  float pir(vec2 p,float r){ p=abs(p)/r; return clamp(1.-(sqrt(p.x)+sqrt(p.y)),0.,1.); } // dört kollu parıltı
  const vec3 MUR=vec3(.0242,.0075,.0513);`;
  const altin = () => sakla('masalAltin', () => MV.boya({ isl: .9, desen: `${ID}
    if(id<.5){ float s=abs(fract(a*14.+b*1.)-.5); c=mix(R(255.,206.,74.),R(232.,146.,40.),ks(.30,s)); c=mix(c,R(255.,242.,170.),(1.-ks(.10,abs(s-.12)))*.6); }
    else if(id<1.5){ c=mix(R(255.,150.,60.),R(255.,226.,96.),ks(.35,length(p.xy)-1.05)); isl=1.; }
    else if(id<2.5){ c=mix(R(255.,96.,160.),R(255.,176.,214.),ks(.55,vNo.y*.5+.5)); isl=1.; }
    else if(id<3.5){ c=mix(R(60.,196.,226.),R(178.,244.,255.),ks(.55,vNo.y*.5+.5)); isl=1.; }
    else if(id<4.5){ float s=fract(b*5.+a); c=mix(R(255.,250.,255.),R(190.,140.,255.),ks(.5,s)); isl=.6; }
    else if(id<5.5){ float r=length(p.xy-vec2(0.,.62))/.72; c=mix(R(255.,240.,104.),R(255.,184.,36.),smoothstep(.15,.95,r)); isl=1.; }
    else { c=mix(R(255.,120.,178.),R(214.,60.,140.),ks(.6,gr(p.xy*5.))); isl=.6; }` }));

  /* ---------- BÜYÜT / KÜÇÜLT ---------- */
  /* yastık gibi kabarık, köşesi yusyuvarlak ok ucu (yukarı bakar) */
  function okGeo() { const s = new THREE.Shape(), N = [[-.27, -.12], [.27, -.12], [0, .32]], f = .24; N.forEach((b, i) => { const a = N[(i + 2) % 3], c = N[(i + 1) % 3], p = [b[0] + (a[0] - b[0]) * f, b[1] + (a[1] - b[1]) * f], q = [b[0] + (c[0] - b[0]) * f, b[1] + (c[1] - b[1]) * f]; i ? s.lineTo(...p) : s.moveTo(...p); s.quadraticCurveTo(b[0], b[1], q[0], q[1]); }); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .055, bevelThickness: .07, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -.03); return g; }
  function halkaGeo(buyuk) { // çerçevedeki altın dişler büyütürken dışa, küçültürken içe bakar
    const L = [[0, new THREE.TorusGeometry(1.02, .13, AZ ? 10 : 16, AZ ? 44 : 64)]], n = 6; for (let i = 0; i < n; i++) {
      const a = PI / 2 + i / n * IKI, c = Math.cos(a), s = Math.sin(a), k = okGeo(); if (buyuk) L.push([1, k, M(c * 1.36, s * 1.36, 0, 0, 0, a - PI / 2)]); else L.push([1, k, M(c * .87, s * .87, .10, 0, 0, a + PI / 2, .52)]);
      const b = a + PI / n; L.push([buyuk ? 2 : 3, new THREE.SphereGeometry(.10, 12, 9), M(Math.cos(b) * 1.03, Math.sin(b) * 1.03, .10)]);
    } return birles(L);
  }
  /* Pırıl'ın kendisi bir kez resme çekilir (kanatları açık, sevinçli); hazır değilse boş resim kalır, halka yine çalışır */
  const bos = () => sakla('masalBos', () => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; }), uD = { value: null }; let cekildi = false;
  function resimCek() {
    const O = MV.oyun, P = O && O.P, r = MV.ctx && MV.ctx.cizici; if (cekildi || !P || P.gecici || !P.durum || !r || O.d && O.d.ucan) return; cekildi = true;
    const g = P.grup, ata = g.parent, yer = g.position.clone(), don = g.rotation.y, gor = g.visible, golge = P.golge && P.golge.visible, eskiH = r.getRenderTarget(), renk = r.getClearColor(new THREE.Color()).clone(), alfa = r.getClearAlpha(), S = new THREE.Scene(), k = new THREE.OrthographicCamera(-1.5, 1.5, 1.5, -1.5, .1, 30), t = new THREE.WebGLRenderTarget(256, 256, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    try { S.add(g); g.position.set(0, 0, 0); g.rotation.y = 0; g.visible = true; if (P.golge) P.golge.visible = false; P.durum('sevin'); for (let i = 1; i <= 12; i++) P.guncelle(1 / 60, 5 + i / 60); S.updateMatrixWorld(true); const c = new THREE.Vector3(0, 1.85, 0); k.position.set(0, c.y, 10); k.lookAt(c); r.setClearColor(0, 0); r.setRenderTarget(t); r.clear(); r.render(S, k); uD.value = t.texture; }
    catch (e) { MV.hata(e, 'masal resmi'); }
    r.setRenderTarget(eskiH); r.setClearColor(renk, alfa); if (P.golge) P.golge.visible = golge; if (ata) ata.add(g); g.position.copy(yer); g.rotation.y = don; g.visible = gor; P.durum('sapanda'); for (let i = 0; i < 40; i++) P.guncelle(1 / 60, 6 + i / 60);
  }
  const halkaV = 'varying vec2 vU; void main(){ vU=(uv*2.-1.)*1.95; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', halkaF = `varying vec2 vU; uniform float uT,uB,uY; uniform sampler2D uD; ${YIL}
    vec4 ej(vec2 q,float s){ vec2 u=q/s; vec4 t=texture2D(uD,u*.5+.5); if(max(abs(u.x),abs(u.y))>.99) t=vec4(0.); return vec4(t.rgb/max(t.a,.004),t.a); /* doğrusal renk */ }
    void main(){ float l=length(vU), px=fwidth(l)+1e-5; vec3 A=uY>0.?vec3(1.,.42,.62):vec3(.10,.50,.86), B=uY>0.?vec3(1.,.86,.42):vec3(.50,.95,.95); vec3 c=vec3(0.); float al=0.;
      float ic=1.-smoothstep(.98-px,.98+px,l); c=mix(B,A,smoothstep(.05,1.,l)); al=ic*.92;
      float an=atan(vU.y,vU.x), z=uT*.42; for(int i=0;i<4;i++){ float f=fract(z+float(i)*.25), r=uY>0.?mix(.30,1.86,f):mix(1.86,.22,f); float g=sin(3.1416*f), w=.030+.030*g, d=abs(l-r)-w; float h=(1.-smoothstep(-px,px,d))*smoothstep(0.,.18,f)*(1.-smoothstep(.80,1.,f)); float ds=(1.-smoothstep(-px,px,d-.028))*smoothstep(0.,.18,f)*(1.-smoothstep(.80,1.,f)); 
        if(l>.98){ c=mix(c,A*.55,ds*(1.-al)+ds*al*.0); al=max(al,ds*.75); c=mix(c,mix(B,vec3(1.),.55),h); al=max(al,h*.95); } else c=mix(c,vec3(1.),h*.62); }
      /* ejderha: hep görünen soluk büyük gölge + büyüyen ya da küçülen dolu ejderha */
      float f=fract(uT*.36), k=smoothstep(.10,.42,f), yay=1.+.10*sin((f-.42)*42.)*exp(-(f-.42)*14.)*step(.42,f), s=(uY>0.?mix(.28,.94,k):mix(.90,.42,k))*yay, gor=smoothstep(0.,.07,f)*(1.-smoothstep(.93,1.,f)); vec2 q=vU-vec2(0.,.0); vec4 g=ej(q,.94), e=ej(q,s);
      if(l<.98){ c=mix(c,mix(c,uY>0.?vec3(.62,.16,.62):vec3(.10,.24,.72),.42),g.a); c=mix(c,e.rgb,e.a*gor); }
      for(int i=0;i<7;i++){ float n=float(i), p=uT*.7+hs(n)*3., v=fract(p), a=hs(n+floor(p)*7.)*6.283, r=uY>0.?mix(.9,1.75,v):mix(1.75,.9,v); float d=pir(vU-vec2(cos(a),sin(a))*r,.24*sin(3.1416*v)+.01); float m=smoothstep(.0,.10,d); c=mix(c,vec3(1.,1.,.90),m); al=max(al,m); }
      float pat=uB*(1.-smoothstep(.2,1.9,l)); c=mix(c,vec3(1.,1.,.88),pat); al=max(al,pat); if(al<.01) discard; gl_FragColor=vec4(c,al);
      #include <colorspace_fragment>
    }`;
  YAP.buyut = v => {
    const buyuk = (v.kat === undefined ? 1.6 : v.kat) > 1, u = { uT: { value: 0 }, uB: { value: 0 }, uY: { value: buyuk ? 1 : -1 }, uD }, g = new THREE.Group(), ic = new THREE.Group(), h = cisim(sakla('buyutG' + buyuk, () => halkaGeo(buyuk)), altin(), 7), d = new THREE.Mesh(sakla('masalDuz', () => new THREE.PlaneGeometry(3.9, 3.9)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: halkaV, fragmentShader: halkaF })); d.position.z = -.10; d.renderOrder = 5; ic.add(h, d); g.add(ic); ic.rotation.y = -.22; const y = { x: 0, v: 0 }; let r = 1.7, faz = 0;
    return { grup: g, sifirla(v) { if (!uD.value) uD.value = bos(); resimCek(); r = v.r || 1.7; g.position.set(v.x || 0, v.y || 0, 0); faz = (v.x || 0) * .37; y.x = y.v = 0; u.uB.value = 0; }, vur() { y.v = buyuk ? 7 : -6; u.uB.value = 1; },
      guncelle(dt, t) { u.uT.value = t + faz; u.uB.value *= Math.exp(-4.5 * dt); const n = Math.sin(t * 2.2 + faz); ic.scale.setScalar(r * (1 + kis(yayAdim(y, 220, 9, dt), -.3, .4) + n * .015)); ic.position.y = Math.sin(t * 1.3 + faz) * .06; h.rotation.z = t * (buyuk ? .22 : -.22); } };
  }; YAP.buyut.anahtar = v => (v.kat === undefined ? 1.6 : v.kat) > 1 ? 'B' : 'K';

  /* ---------- DEĞNEK + sihirli taş işaretleri ---------- */
  const poz = { x: 0, y: 0, a: 0 };
  MV.sihirIsik = function (D, id, H) { let n = 0; if (D) for (const b of D.blok) if (n < NH && b.v.sihir !== undefined && b.v.sihir === id) { const w = H[n++]; if (!b.canli) { w.w = 0; continue; } D.poz(b, poz); const h = b.v.h || b.v.w, ke = b.v.b === 'kemer', k = Math.max(.28, h * .2), e = ke ? h / 2 - k * .62 : b.v.b === 'ucgen' ? -h * .14 : 0; /* kemerin boşluğuna değil alnına */ w.set(poz.x - Math.sin(poz.a) * e, poz.y + Math.cos(poz.a) * e, poz.a, kis((ke ? k * 1.1 : Math.min(b.v.w, h)) * .42, .30, .66)); } return n; };
  function degnekGeo() { // boy ~2.4, ortası (0,0), yıldız tepede
    const N = [[.001, -1.28], [.10, -1.26], [.12, -1.18], [.085, -1.10], [.08, -.4], [.07, .20], [.001, .22]].map(p => new THREE.Vector2(p[0], p[1])), L = [[4, new THREE.LatheGeometry(N, 16)], [2, new THREE.SphereGeometry(.15, 14, 10), M(0, -1.28, 0)], [0, new THREE.TorusGeometry(.105, .045, 8, 18), M(0, -1.05, 0, PI / 2)], [0, new THREE.TorusGeometry(.10, .05, 8, 18), M(0, .10, 0, PI / 2)], [5, yildizGeo(.74, .30), M(0, .62, 0)]];
    for (const s of [-1, 1]) L.push([6, new THREE.SphereGeometry(.17, 14, 10), M(s * .22, .0, .08, 0, 0, s * .5, 1.25, .72, .5)], [6, new THREE.SphereGeometry(.10, 10, 8), M(s * .16, -.26, .08, 0, 0, s * .45, .6, 1.9, .4)]); L.push([2, new THREE.SphereGeometry(.09, 12, 9), M(0, 0, .16)]); return birles(L);
  }
  /* ışık ağı: 0 hale karesi · NH yıldız işareti karesi · NH yay şeridi; yerlerini gölgelendirici hesaplar */
  function isikGeo() {
    const P = [], K = [], I = [], S = 22; const kare = (tur, no) => { const b = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, 0); K.push(tur, no); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    kare(0, 0); for (let i = 0; i < NH; i++) kare(1, i); for (let i = 0; i < NH; i++) { const b = P.length / 3; for (let j = 0; j <= S; j++) for (const y of [-1, 1]) { P.push(j / S, y, 0); K.push(2, i); } for (let j = 0; j < S; j++) { const a = b + j * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('tur', new THREE.Float32BufferAttribute(K, 2)); g.setIndex(I); return g;
  }
  const isikV = `attribute vec2 tur; uniform vec4 uH[${NH}]; uniform float uN,uS,uG; varying vec2 vU; varying vec3 vK; varying float vL;
    void main(){ vU=position.xy; vK=vec3(tur,0.); vL=1.; vec3 q=vec3(0.,0.,-9999.); int n=int(tur.y+.5); vec4 h=uH[n]; bool vr=tur.y<uN-.5&&h.w>0.;
      if(tur.x<.5){ q=vec3(position.xy*2.3,-.25); }
      else if(tur.x<1.5){ if(vr){ float s=h.w*2.1, c=cos(h.z), d=sin(h.z); vec2 p=position.xy*s; q=vec3(h.x+p.x*c-p.y*d,h.y+p.x*d+p.y*c,.80); vK.z=h.w; } }
      else if(vr&&uS>=0.&&uS<1.6){ float t=position.x; vec2 a=vec2(0.,.3), b=h.xy, m=(a+b)*.5+vec2(0.,1.2+.22*length(b-a)+.25*mod(tur.y,3.)); vec2 p=mix(mix(a,m,t),mix(m,b,t),t), T=normalize(mix(m-a,b-m,t)+vec2(1e-4)); vL=length(b-a)*1.15; q=vec3(p+vec2(-T.y,T.x)*position.y*.42,1.0); }
      if(q.z<-999.) gl_Position=vec4(2.,2.,2.,1.); else gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`;
  const isikF = `uniform float uT,uS,uG,uI; varying vec2 vU; varying vec3 vK; varying float vL; ${YIL}
    void main(){ vec3 c=vec3(1.,.96,.70); float al=0.;
      if(vK.x<.5){ vec2 q=vU*2.3-vec2(0.,.45); float l=length(q); al=pow(clamp(1.-l/1.75,0.,1.),1.6)*.62*uG; c=vec3(1.,.80,.96);
        for(int i=0;i<9;i++){ float n=float(i), p=uT*(.35+.2*hs(n))+hs(n+4.)*5., v=fract(p), a=n*.698+uT*.5, r=.95+.55*hs(n+floor(p)*3.); vec2 o=q-vec2(cos(a),sin(a))*r-vec2(0.,(v-.5)*.5); float d=pir(o,(.30+.14*hs(n+2.))*sin(3.1416*v)*uG+.01), m=smoothstep(.0,.10,d); vec3 k=mod(n,3.)<.5?vec3(1.,.55,.85):mod(n,3.)<1.5?vec3(1.,1.,.80):vec3(.55,.85,1.); c=mix(c,mix(k,vec3(1.),smoothstep(.1,.35,d)),m); al=max(al,m); } }
      else if(vK.x<1.5){ float n=vK.y, w=.5+.5*sin(uT*2.4-n*.7); vec2 q=vU*2.1; float l=length(q), px=fwidth(l)+1e-5; float v=clamp((uS-.26)/.5,0.,1.), pt=uS>=.26?1.:0.;
        if(pt<.5){ float d=yil(q,.92); al=clamp(1.-l/2.05,0.,1.); al=al*al*(.45+.45*w); c=vec3(1.,.72,1.); float m=1.-smoothstep(-px,px,d-.13); c=mix(c,MUR,m); al=max(al,m*.92); float s=1.-smoothstep(-px,px,d); vec3 y=mix(mix(vec3(1.,.55,.10),vec3(1.,.84,.24),smoothstep(-.7,.5,q.y)),vec3(1.,1.,.82),.05+.40*w*(1.-smoothstep(0.,.75,l))); c=mix(c,y,s); float pp=pir(q-vec2(.62,.62),.75*w+.02); float a=smoothstep(0.,.10,pp); c=mix(c,vec3(1.),a); al=max(al,a); al*=uI; }
        else { float r=mix(.2,2.,sqrt(v)), h=1.-smoothstep(0.,.32*(1.-v)+px,abs(l-r)); al=h*(1.-v); for(int i=0;i<6;i++){ float a=float(i)*1.047+n; float d=pir(q-vec2(cos(a),sin(a))*r*.9,.85*(1.-v)+.01), m=smoothstep(0.,.1,d); al=max(al,m); } al=max(al,(1.-smoothstep(0.,1.6,l))*(1.-smoothstep(0.,.5,v))); c=vec3(1.,.97,.80); } }
      else { float bas=uS/.26, kuy=(uS-.42)/.75, t=vU.x, g=smoothstep(bas,bas-.10,t)*smoothstep(kuy-.02,kuy+.30,t); float y=abs(vU.y); float px=fwidth(vU.y)+1e-5; float d=y-(.16+.10*sin(t*vL*2.2-uT*13.)); vec3 k=mix(vec3(1.,.45,.85),vec3(.55,.60,1.),.5+.5*sin(t*5.+vK.y)); c=k; al=(1.-smoothstep(.25,1.,y))*.85; float m=1.-smoothstep(-px,px,d); c=mix(c,vec3(1.,.86,.36),m); al=max(al,m);
        vec2 z=vec2(fract(t*vL*1.1-uT*1.5)-.5,vU.y*.46); float s=pir(z,.52), a=smoothstep(0.,.1,s); c=mix(c,vec3(1.),a); al=max(al,a); al*=g; }
      if(al<.01) discard; gl_FragColor=vec4(c,al);
      #include <colorspace_fragment>
    }`;
  YAP.degnek = () => {
    const H = Array.from({ length: NH }, () => new THREE.Vector4()), u = { uT: { value: 0 }, uS: { value: -1 }, uG: { value: 1 }, uI: { value: 1 }, uN: { value: 0 }, uH: { value: H } }, g = new THREE.Group(), ic = new THREE.Group(), de = cisim(sakla('degnekG', degnekGeo), altin(), 7), m = new THREE.Mesh(sakla('degnekI', isikGeo), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: isikV, fragmentShader: isikF })); m.frustumCulled = false; m.renderOrder = 27; ic.add(de); g.add(ic, m); let X = 0, Y = 0, R = 1, s = -1, id, faz = 0;
    return { grup: g, sifirla(v) { X = v.x || 0; Y = v.y || 0; R = (v.r || 1.1) / 1.1; id = v.id; faz = X * .37; g.position.set(X, Y, 0); s = -1; u.uS.value = -1; u.uG.value = 1; u.uI.value = 0; u.uN.value = 0; }, vur() { if (s < 0) s = 0; },
      guncelle(dt, t, o, D) {
        u.uT.value = t; if (s >= 0) s += dt; u.uS.value = s; const n = u.uN.value = MV.sihirIsik(D, id, H); for (let i = 0; i < n; i++) { H[i].x -= X; H[i].y -= Y; }
        const a = MV.oyun && MV.oyun.asama; u.uI.value = MV.yak(u.uI.value, a === 'kurul' || a === 'kutlama' ? 0 : 1, a === 'kurul' ? 30 : 5, dt); // kule yeniden kurulurken taşlar uçar: işaretler yerine oturunca görünür
        const q = s < 0 ? 0 : kis(s / 1.1, 0, 1), don = 1 - Math.pow(1 - q, 3); u.uG.value = MV.yak(u.uG.value, s < 0 ? 1 + .12 * Math.sin(t * 2.4) : s < .6 ? 1.6 : .5, 6, dt);
        ic.position.y = Math.sin(t * 1.6 + faz) * .10; ic.rotation.set(0, Math.sin(t * 1.1 + faz) * .22, -.36 + Math.sin(t * 1.3 + faz) * .09 - don * IKI * 2); ic.scale.setScalar(R * 1.15 * (1 + .28 * Math.sin(q * PI) + .02 * Math.sin(t * 2.4)));
      } };
  };
})();
