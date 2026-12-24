/* Dünya: ÇAYIR. Güneşli çiçekli tepeler, tarla yorganı, uçuş okulu (kule + hangar), rüzgâr tulumu, uçurtma, fırıldaklar, ördek ailesi, mavi kuşlar, uzakta sıcak hava balonu.
   MV.yer.cayir = {kur(ctx) → grup, guncelle(dt, t), isik, birak()}. Gerçek 3B diorama: paralaks kameradan kendiliğinden gelir. Oyun düzlemi z=0, y=0 düz; kule alanı (x 13–30) önü ve arkası sakin.
   Bütün duran süsler TEK ağ + TEK çizgi ağı (köşe rengi + uv.x'te desen numarası). Sahibi: yer_cayir ajanı. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), K = (a, b, t) => a + (b - a) * t, sik = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { x = sik((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const uT = { value: 0 }, uEs = { value: 1 }, MU = '#2b1540', PUS = 'R(196.,226.,246.)';
  let grup = null, D = null, olaylar = false;

  /* ---------- parça birleştirici: her parça {konum, dikme, uv(desen no*100+u, v), renk, salınım, çizgi} ---------- */
  function Yigin(k0) {
    const P = [], N = [], U = [], C = [], S = [], Dn = [], Ck = [], I = [], m3 = new THREE.Matrix3(), v = V(0, 0, 0), c = new THREE.Color(), c2 = new THREE.Color();
    return {
      /* o: {id, renk, renk2 (yukarı doğru), uv:(x,y,z,u,v)→[u,v], M: Matrix4, sal: sayı|(x,y,z)→sayı, kalin} */
      ekle(g, o) {
        if (o.kalin !== 0 && !g.attributes.dn) MV.yumusakN(g); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, d = g.attributes.dn, b = P.length / 3, M = o.M || new THREE.Matrix4(); m3.getNormalMatrix(M); const ol = Math.cbrt(Math.abs(M.determinant()));
        g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y; c.set(o.renk); if (o.renk2) c2.set(o.renk2);
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = o.uv ? o.uv(x, y, z, u ? u.getX(i) : 0, u ? u.getY(i) : 0) : [u ? u.getX(i) : 0, u ? u.getY(i) : 0];
          U.push((o.id || 0) * 100 + 50 + q[0], q[1]); const s = o.sal ? (typeof o.sal === 'number' ? o.sal : o.sal(x, y, z)) : 0; S.push(s);
          if (o.renk2) { const t = (y - y0) / (y1 - y0 || 1); C.push(K(c.r, c2.r, t), K(c.g, c2.g, t), K(c.b, c2.b, t)); } else C.push(c.r, c.g, c.b);
          v.set(x, y, z).applyMatrix4(M); P.push(v.x, v.y, v.z); v.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(m3).normalize(); N.push(v.x, v.y, v.z);
          if (d) { v.set(d.getX(i), d.getY(i), d.getZ(i)); const l = v.length() * ol; v.applyMatrix3(m3).normalize().multiplyScalar(l); Dn.push(v.x, v.y, v.z); } else Dn.push(0, 0, 0); Ck.push((o.kalin ?? k0) / k0 - 1);
        }
        const x = g.index, ters = M.determinant() < 0; const m = x ? x.count : p.count; for (let i = 0; i < m; i += 3) { const a = b + (x ? x.getX(i) : i), e = b + (x ? x.getX(i + 1) : i + 1), f = b + (x ? x.getX(i + 2) : i + 2); ters ? I.push(a, f, e) : I.push(a, e, f); }
        return this;
      },
      bit() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('uv', F(U, 2)); g.setAttribute('color', F(C, 3)); g.setAttribute('sal', F(S, 1)); g.setAttribute('dn', F(Dn, 3)); g.setAttribute('ck', F(Ck, 1)); g.setIndex(I); g.computeBoundingSphere(); return g; }
    };
  }
  const mat = (x, y, z, rx, ry, rz, s, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), V(s ?? 1, sy ?? s ?? 1, sz ?? s ?? 1));
  const carp = (...a) => a.reduce((p, q) => p.clone().multiply(q));

  /* ---------- boya: tek gölgelendirici, desen numarasıyla ---------- */
  const DESEN = `
    float id=floor(vU.x/100.); vec2 u=vec2(vU.x-id*100.-50.,vU.y); vec3 ko=c*vec3(.42,.34,.48); isl=.0;
    float lk=gr(p.xy*1.7+p.z*1.3)*.6+gr(p.xy*4.3-p.z*2.1)*.4;
    if(id<.5){ c*=.95+.10*ks(.5,lk); }
    else if(id<1.5){                                            // balık pulu kiremit
      vec2 q=u; float sr=floor(q.y); q.x+=.5*mod(sr,2.); vec2 h=vec2(floor(q.x),sr), f=vec2(fract(q.x)-.5,fract(q.y)); float e=f.y<.5?length(vec2(f.x,(.5-f.y)*.95)):abs(f.x);
      float ic=1.-ks(.5,e); if(f.y<.5&&e>.5) h=vec2(floor(q.x+(f.x>0.?.5:-.5)),sr-1.);
      c*=.86+.26*hs(h+3.); c=mix(c,c*1.18+.02,ic*ks(.30,f.y)*(1.-ks(.62,f.y))*.6); c=mix(c,ko*1.15,(1.-ks(.055,abs(e-.5)))*step(f.y,.98)*.85); c*=mix(1.,.80,(1.-ic)*.9); }
    else if(id<2.5){                                            // tahta
      float t=floor(u.x), f=fract(u.x); c*=.90+.18*hs(vec2(t,2.)); float da=gr(vec2(u.x*7.,u.y*.9+t*7.)); c=mix(c,c*.80,ks(.66,da)*.7); c=mix(c,c*1.12,ks(.70,1.-da)*.6); c=mix(c,ko,1.-ks(.05,min(f,1.-f))); }
    else if(id<3.5){                                            // sıva: el boyası lekeler, seyrek tuğla
      c=mix(c,c*vec3(.93,.90,.90),ks(.56,lk)); vec2 q=u*vec2(1.1,2.2); float sr=floor(q.y); q.x+=.5*mod(sr,2.); vec2 h=floor(q), f=abs(fract(q)-.5)-vec2(.36,.28); float e=length(max(f,0.))+min(max(f.x,f.y),0.)-.08;
      float var=step(.86,hs(h+9.)); c=mix(c,R(238.,178.,142.),var*(1.-ks(0.,e))); c=mix(c,ko*1.5,var*(1.-ks(.035,abs(e)))*.8); }
    else if(id<4.5){                                            // yuvarlak taş
      vec2 q=u*1.6; float sr=floor(q.y); q.x+=.37*sr+.3*hs(vec2(sr,1.)); vec2 h=floor(q), f=abs(fract(q)-.5)-vec2(.24,.22); float e=length(max(f,0.))-.20; c*=.86+.24*hs(h); c=mix(c,ko*1.2,ks(0.,e)); c=mix(c,c*1.16,(1.-ks(-.10,e))*ks(.1,fract(q.y)-.5)); }
    else if(id<5.5){                                            // cam
      c=mix(R(96.,176.,232.),R(196.,238.,252.),ks(.55,u.y+u.x*.18)); float s=u.x*.8+u.y; c=mix(c,vec3(1.),(ks(.30,fract(s))-ks(.46,fract(s))+ks(.54,fract(s))-ks(.60,fract(s)))*.75); duz=.7; }
    else if(id<6.5){                                            // çizgili kumaş
      float s=step(.5,fract(u.x*.5)); c=mix(c,R(255.,248.,236.),s); float k=abs(fract(u.x)-.5); c=mix(c,ko*1.6,ks(.465,k)*.55); }
    else if(id<7.5){                                            // yaprak: orta damar, ışıklı uç
      c=mix(c*.86,c*1.12+vec3(.02,.03,.0),ks(.46,u.y)); c=mix(c,c*.72,(1.-ks(.07,abs(u.x)))*step(u.y,.86)*.8); }
    else if(id<8.5){                                            // kabuk
      float da=gr(vec2(u.x*9.+gr(p.xy*2.)*1.2,u.y*2.2)); c=mix(c,c*.66,ks(.60,da)); c=mix(c,c*1.2,ks(.72,1.-da)); }
    else if(id<9.5){ c=mix(c*.88,min(c*1.1+.03,1.),ks(.45,u.y)); duz=.55; }   // çiçek yaprağı
    else if(id<10.5){ duz=1.; }                                   // düz mürekkep / göz
    else if(id<11.5){ isl=.75; c=mix(c,c*1.1,ks(.5,lk)*.5); }      // parlak (göz, cila)
    else if(id<12.5){ c=mix(c,c*.90,ks(.55,gr(u*5.))); vec2 q=u*vec2(9.,7.); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; float e=abs(length(f-vec2(0.,.25))-.36); c=mix(c,c*.72,(1.-ks(.05,e))*step(f.y,.2)*step(.42,hs(floor(q)))*.8); } // tüy
    else if(id<13.5){ float t=(u.y); c=mix(c*.82,c*1.10+vec3(.03,.04,.0),smoothstep(.0,.9,t)); c=mix(c,c*.84,ks(.05,u.x)); duz=.8; } // ot
    else if(id<14.5){                                           // ağaç tacı: ışık alan üstte açık, altta koyu fırça yaprakları
      float ust=dot(normalize(vNo),vec3(-.42,.80,.30)); c=mix(c*vec3(.80,.86,.90),c,ks(-.10,ust+(gr(u*3.)-.5)*.55)); c=mix(c,min(c*1.20+vec3(.05,.05,.0),1.),ks(.52,ust+(gr(u*2.6+4.)-.5)*.6));
      for(int k=0;k<2;k++){ vec2 q=u*(k==0?vec2(1.7,2.1):vec2(2.3,2.7))+float(k)*7.3; q.x+=.5*mod(floor(q.y),2.); vec2 h=floor(q), f=fract(q)-.5-(vec2(hs(h),hs(h+3.))-.5)*.34; float an=(hs(h+6.)-.5)*1.5+.5, r=hs(h+1.); f=vec2(f.x*cos(an)-f.y*sin(an),f.x*sin(an)+f.y*cos(an));
        float w=.17*(1.-pow(abs(f.x)/.34,1.7)), e=abs(f.y)-w, v=step(k==0?.34:.50,r)*step(abs(f.x),.34); vec3 y=ust>.15?min(c*1.26+.035,1.):c*vec3(.70,.84,.80);
        c=mix(c,y,v*(1.-ks(0.,e))); c=mix(c,ko*1.25,v*step(f.y,.0)*(1.-ks(.030,abs(e)))*.62); c=mix(c,ko*1.6,v*(1.-ks(.016,abs(f.y)))*step(abs(f.x),.22)*.35); } }
    float pu=clamp((-vW.z-5.)/78.,0.,.62); c=mix(c,${PUS},pu); duz=max(duz,pu*.9); if(id>9.5&&id<10.5&&pu<.01) c=c;`;
  const RUZ = `#include <begin_vertex>
    { vec3 k=transformed;
      #ifdef USE_INSTANCING
        k=(instanceMatrix*vec4(transformed,1.)).xyz;
      #endif
      transformed.x+=sal*(sin(uT*1.25-k.x*.38+k.z*.2)*.62+sin(uT*2.7-k.x*1.1+k.y*.7)*.26+.18)*uEs; transformed.y+=sal*sin(uT*2.1+k.x*.8)*.10*uEs; }`;
  /* oyunun boyasına dünya konumu, köşe rengi ve rüzgâr ekler */
  function boyaM(o = {}) {
    const m = MV.boya({ isl: 0, yum: o.yum || 0, cift: o.cift, ortam: true, desen: (o.on || '') + (o.desen || DESEN), bas: 'varying vec3 vW;' }); m.vertexColors = o.renkli !== false; const es = m.onBeforeCompile, ak = m.customProgramCacheKey();
    m.onBeforeCompile = s => { es(s); s.uniforms.uT = uT; s.uniforms.uEs = uEs; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uT,uEs; attribute float sal;' + (o.vbas || '')).replace('#include <begin_vertex>', o.hareket || RUZ).replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 k=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        k=instanceMatrix*k;
      #endif
      vW=(modelMatrix*k).xyz; }`); };
    m.customProgramCacheKey = () => 'cayir' + ak + (o.hareket || ''); return m;
  }
  function cizgiM(kalin, o = {}) {
    const m = MV.kontur(kalin, { geri: o.geri }); const es = m.onBeforeCompile;
    m.onBeforeCompile = s => { es(s); s.uniforms.uT = uT; s.uniforms.uEs = uEs;
      s.vertexShader = s.vertexShader.replace('attribute float ck;', 'attribute float ck; attribute float sal; attribute vec3 color; varying vec4 vR; uniform float uT,uEs;' + (o.vbas || '')).replace('#include <begin_vertex>', (o.hareket || RUZ) + `
        { vec4 w=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          w=instanceMatrix*w;
        #endif
        w=modelMatrix*w; float pu=clamp((-w.z-5.)/78.,0.,.62); vR=vec4(mix(mix(diffuse0,color*vec3(.30,.24,.36),.45),vec3(.55,.76,.92),pu*1.05),1.); }`).replace('uniform float uK', 'const vec3 diffuse0=vec3(.024,.0075,.051); uniform float uK');
      s.fragmentShader = 'varying vec4 vR;\n' + s.fragmentShader.replace('vec4(diffuse,opacity)', 'vec4(vR.rgb,opacity)'); };
    m.customProgramCacheKey = () => 'cayirK' + (o.hareket || ''); return m;
  }
  let BM, CM; const agla = g => { const o = new THREE.Group(); o.add(new THREE.Mesh(g, BM), new THREE.Mesh(MV.sadeGeo(g, .45), CM)); return o; };
  const COK = MV.pc ? 1 : 0;

  /* ---------- arazi ---------- */
  const zemin = (x, z) => { // z>-6 düz; sonra yumuşak kabarır, sırt z≈-24, ardı iner
    let y = 0; const a = yum(-6, -22, z); y += a * (1.5 + .75 * Math.sin(x * .13 + 1.9) + .4 * Math.sin(x * .29 + .4)) + 1.35 * Math.exp(-((x - 7.6) ** 2) / 70) * a; y -= yum(-24, -34, z) * 6; return y - Math.max(0, z - 7) * .035;
  };
  const tepe1 = (x, z) => { const s = Math.exp(-((z + 44 + 2.5 * Math.sin(x * .07)) ** 2) / 90); return s * (6.2 + 2.1 * Math.sin(x * .105 + 2.5) + 1.0 * Math.sin(x * .21 + .6)) - 2; };
  const tepe2 = (x, z) => { const s = Math.exp(-((z + 66) ** 2) / 120); return s * (12.4 + 3.0 * Math.sin(x * .072 + .2) + 1.6 * Math.sin(x * .15 + 2.)) - 3; };
  function araziGeo(f, x0, x1, nx, Z) {
    const P = [], N = [], I = [], S = [], C = [], nz = Z.length; for (let j = 0; j < nz; j++) for (let i = 0; i <= nx; i++) { const x = K(x0, x1, i / nx), z = Z[j], e = .15, a = f(x + e, z) - f(x - e, z), b = f(x, z + e) - f(x, z - e); P.push(x, f(x, z), z); const l = Math.hypot(a, 2 * e, b); N.push(-a / l, 2 * e / l, -b / l); S.push(0); C.push(.10, .28, .10); }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } // Z küçülür: yüz yukarı
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setAttribute('sal', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
  }
  const aralik = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => K(a, b, i / n));

  /* yer haritası: R gölge, G toprak yol/pist, B biçilmiş sakin çim. x -24..56, z -28..12 */
  const HX = -24, HW = 80, HZ = -28, HD = 40;
  function yerHaritasi(golge) {
    const t = document.createElement('canvas'); t.width = 1024; t.height = 512; const c = t.getContext('2d', { willReadFrequently: false }), X = x => (x - HX) / HW * 1024, Z = z => (z - HZ) / HD * 512; c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 512); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
    c.filter = 'blur(5px)'; c.strokeStyle = c.fillStyle = '#0f0';
    const yol = (w, L) => { c.lineWidth = w / HW * 1024; c.beginPath(); c.moveTo(X(L[0][0]), Z(L[0][1])); for (let i = 1; i < L.length - 1; i++) c.quadraticCurveTo(X(L[i][0]), Z(L[i][1]), X((L[i][0] + L[i + 1][0]) / 2), Z((L[i][1] + L[i + 1][1]) / 2)); const s = L[L.length - 1]; c.lineTo(X(s[0]), Z(s[1])); c.stroke(); };
    yol(1.9, [[8.9, -14.5], [8.6, -11.5], [5.5, -8.5], [1.8, -6], [-.4, -3], [-.6, -1]]); c.beginPath(); c.ellipse(X(-.9), Z(.1), 4.0 / HW * 1024, 2.5 / HD * 512, 0, 0, 7); c.fill();
    c.fillStyle = '#00f'; c.beginPath(); c.ellipse(X(22), Z(0), 13.5 / HW * 1024, 4.6 / HD * 512, 0, 0, 7); c.fill();
    c.filter = 'blur(2.5px)'; c.fillStyle = '#f00'; golge.forEach(([x, z, r, r2, uz]) => { c.beginPath(); c.ellipse(X(x + (uz || 0) * .75), Z(z - (uz || 0) * .28), r / HW * 1024, (r2 || r * .6) / HD * 512, 0, 0, 7); c.fill(); });
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.NoColorSpace; d.flipY = false; d.anisotropy = 4; return d;
  }
  function zeminMat(harita) {
    const m = MV.boya({ isl: 0, yum: .12, u: { uH: { value: harita } }, bas: 'varying vec3 vW;', desen: `
      vec2 q=vW.xz; vec4 h=texture2D(uH,(q-vec2(${HX}.,${HZ}.))/vec2(${HW}.,${HD}.)); h*=step(abs(q.x-16.),39.5)*step(abs(q.y+8.),19.8);
      float uz=clamp((-q.y-2.)/24.,0.,1.); vec2 k=q*vec2(.22,.55); float a=gr(k+gr(k*2.7)*.7), b=gr(k*2.3+7.), sa=h.b;
      c=mix(R(150.,216.,88.),R(176.,230.,112.),uz);                                           // güneşli çim
      c=mix(c,R(122.,200.,78.),ks(.54,a)*(1.-sa*.75)*.85); c=mix(c,R(196.,236.,112.),ks(.62,1.-a)*(1.-sa*.5)*.75);  // iri fırça lekeleri
      c=mix(c,R(104.,184.,76.),ks(.70,a*.6+b*.4)*(1.-sa)*.7);
      { float s=fract((q.x+q.y*.35)/3.1); c=mix(c,c*1.045,sa*(ks(.03,s)-ks(.5,s))); }                       // biçilmiş çimin açık-koyu şeritleri
      { vec2 t=q*vec2(2.1,3.2), i=floor(t), f=fract(t)-.5; float r=hs(i); f-=vec2(hs(i+3.)-.5,hs(i+5.)-.5)*.5; float w=.10*(1.-f.y*2.6); float ot=step(.72,r)*(1.-ks(.028,abs(abs(f.x)-w*.9)))*step(abs(f.y),.16); c=mix(c,R(78.,158.,70.),ot*.75*(1.-sa*.8)*(1.-h.g)*(1.-uz*.6)); }
      float y=h.g+(gr(q*vec2(1.3,2.6))-.5)*.30, yo=ks(.42,y); vec3 to=mix(R(246.,214.,150.),R(232.,190.,122.),ks(.55,gr(q*vec2(.8,2.2)+3.))); 
      { vec2 t=q*vec2(1.5,2.6), i=floor(t), f=fract(t)-.5-vec2(hs(i)-.5,hs(i+2.)-.5)*.4; float r=.10+.12*hs(i+8.), e=length(f)-r, v=step(.70,hs(i+4.)); to=mix(to,R(255.,236.,196.),v*(1.-ks(0.,e))); to=mix(to,R(176.,126.,92.),v*(1.-ks(.030,abs(e)))*.8); }
      c=mix(c,R(92.,164.,66.),ks(.30,y)*(1.-yo)); c=mix(c,to,yo); c=mix(c,R(150.,104.,78.),yo*(1.-ks(.045,abs(y-.445)))*.8);
      float g=ks(.42,h.r); c=mix(c,doy(c,1.15)*vec3(.62,.66,.80),g*.72);
      c=mix(c,${PUS},uz*.16); duz=.35;` }); const es = m.onBeforeCompile, ak = m.customProgramCacheKey();
    m.onBeforeCompile = s => { es(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); }; m.customProgramCacheKey = () => 'cayirZ' + ak; return m;
  }
  /* tepelerdeki tarla yorganı: kıvrımlı çitlerle ayrılmış çiçek ve ekin sıraları */
  const TARLA = (ol, pus) => `vec2 q=vW.xz*${ol}; q.x+=sin(q.y*.35)*1.6; q.y+=sin(q.x*.22+1.)*1.3; vec2 H=vec2(9.,6.5), t=q/H; t.x+=.37*floor(t.y); vec2 i=floor(t), f=fract(t); float r=hs(i+2.), e=min(min(f.x,1.-f.x)*H.x,min(f.y,1.-f.y)*H.y);
      vec3 ye=mix(R(150.,212.,112.),R(186.,226.,124.),hs(i+5.)); c=ye; float yo=hs(i+7.)*2.-1.; float s=(q.x*.8+q.y*yo)*1.05, k=abs(fract(s)-.5);
      vec3 ci=r<.24?R(255.,168.,198.):r<.44?R(255.,222.,110.):r<.60?R(190.,170.,246.):r<.70?R(255.,188.,140.):ye*1.1; float bo=gr(vec2(s*2.,(q.y-q.x*yo)*2.6));
      c=mix(c,ci,(1.-ks(.27+.12*(bo-.5),k))*.92); c=mix(c,ye*.80,(1.-ks(.03,abs(k-.33)))*.35);
      float bx=min(f.x,1.-f.x)*H.x, by=min(f.y,1.-f.y)*H.y, bo2=bx<by?q.y:q.x, ce=e-.13*abs(sin(bo2*2.7)); // yuvarlak çalılardan çit
      c=mix(c,ye*.86,1.-ks(.52,ce)); c=mix(c,R(112.,186.,108.),1.-ks(.34,ce)); c=mix(c,R(152.,212.,124.),1.-ks(.17,ce+.05*sin(bo2*5.4))); c=mix(c,R(78.,138.,100.),(1.-ks(.04,abs(ce-.34)))*.55);
      float sak=smoothstep(8.,15.,vW.x)*(1.-smoothstep(31.,40.,vW.x)); c=mix(c,mix(ye,R(196.,226.,190.),.55),sak*.50); // kulenin ardı sakin
      c=mix(c,${PUS},${pus}); duz=.45;`;

  /* ---------- gökyüzü ---------- */
  function gok() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, toneMapped: false, uniforms: { uT, uTers: { value: new THREE.Matrix4() }, uOrtam: MV.ortam }, vertexShader: 'varying vec3 vY; uniform mat4 uTers; void main(){ vec4 a=uTers*vec4(position.xy,1.,1.); vY=a.xyz/a.w-cameraPosition; gl_Position=vec4(position.xy,.99999,1.); }',
      fragmentShader: `varying vec3 vY; uniform float uT; uniform vec3 uOrtam; vec3 R(float r,float g,float b){ return pow(vec3(r,g,b)/255.,vec3(2.2)); }
      void main(){ vec3 d=normalize(vY); float h=d.y; vec3 c=mix(R(236.,249.,246.),R(166.,222.,252.),smoothstep(.0,.13,h)); c=mix(c,R(94.,188.,246.),smoothstep(.10,.36,h)); c=mix(c,R(66.,158.,238.),smoothstep(.34,.80,h));
        vec2 g=vec2(d.x/-d.z+.34,h/length(d.xz)-.30); float r=length(g), a=atan(g.y,g.x); float is=.5+.5*sin(a*12.+uT*.10); is=smoothstep(.42,.58,is)*smoothstep(.9,.08,r)*smoothstep(.05,.09,r);
        c=mix(c,R(255.,250.,214.),is*.13); c=mix(c,R(255.,246.,196.),exp(-r*r*22.)*.62); c=mix(c,R(255.,252.,230.),smoothstep(.062,.058,r)); c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;
        gl_FragColor=vec4(c*uOrtam,1.);
        #include <colorspace_fragment>
      }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -100; const c = new THREE.Matrix4(); o.onBeforeRender = (r, s, k) => { c.multiplyMatrices(k.matrixWorld, k.projectionMatrixInverse); m.uniforms.uTers.value.copy(c); m.uniformsNeedUpdate = true; }; return o;
  }
  function daglar() { // çok uzak, soluk iki sırt
    const P = [], K2 = [], I = []; [[-86, 17, 0], [-80, 12, 1]].forEach(([z, y0, k]) => { const f = x => y0 + 3.6 * Math.sin(x * .045 + 1 + k * 2.2) + 2.2 * Math.sin(x * .11 + k * 4) + 1.0 * Math.sin(x * .23 + 1.) + .4 * Math.sin(x * .6); const n = 300; for (let i = 0; i <= n; i++) { const x = K(-110, 190, i / n), y = f(x), b = P.length / 3; const eg = (f(x + 1.6) - f(x - 1.6)) / 3.2; P.push(x, y, z, x, -6, z); K2.push(k + eg * .1, 0, k + eg * .1, y + 6); if (i) I.push(b - 2, b - 1, b, b, b - 1, b + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(K2, 2)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: { uOrtam: MV.ortam }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; varying vec3 vP; uniform vec3 uOrtam; ${MV.GLSL}
      void main(){ float k=floor(vU.x+.5), eg=(vU.x-k)*10., d=vU.y; vec3 a=mix(R(172.,196.,240.),R(160.,216.,216.),k), b=mix(R(204.,220.,250.),R(194.,234.,222.),k);
        float n=gr(vec2(vP.x*.34+d*.22,d*.10+k*9.))-.5, n2=gr(vec2(vP.x*1.1+d*.5,d*.35+k*5.))-.5; float g=-eg*1.5+n*.9+n2*.35-d*.055; vec3 c=mix(b,a,ks(.06,g)); c=mix(c,a*.93,ks(.42,g)); // güneş solda: sağ yamaç gölgeli
        c=mix(c,mix(R(236.,242.,255.),R(220.,246.,230.),k),(1.-ks(1.1+n*1.6+n2*.9,d))*(1.-ks(.02,g+.1))*.38); c=mix(c,R(222.,242.,248.),smoothstep(3.,13.,d)); c=mix(R(126.,158.,212.),c,ks(.13,d)*.8+.2); gl_FragColor=vec4(c*uOrtam,1.);
      #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
  }
  /* boyalı bulutlar: tek doku (4 biçim), tek ağ */
  const BL = [ // hücre [x, y, w, h]; toplar [x, y, r] hücreye göre 0..1 (r genişliğe göre)
    [[0, 0, 1024, 440], [[.10, .74, .070], [.19, .62, .092], [.31, .50, .112], [.45, .40, .135], [.59, .47, .118], [.71, .58, .100], [.82, .68, .078], [.90, .77, .058], [.26, .74, .09], [.42, .74, .10], [.58, .75, .10], [.72, .77, .08]]],
    [[0, 444, 560, 300], [[.12, .74, .085], [.26, .58, .125], [.46, .44, .150], [.66, .56, .125], [.82, .70, .095], [.35, .72, .11], [.58, .72, .11]]],
    [[564, 444, 460, 300], [[.14, .76, .090], [.30, .60, .125], [.52, .42, .165], [.72, .60, .130], [.86, .76, .085], [.42, .72, .12], [.62, .72, .12]]],
    [[0, 750, 512, 270], [[.14, .73, .100], [.29, .60, .135], [.49, .50, .165], [.70, .61, .140], [.86, .73, .098], [.38, .68, .13], [.60, .68, .13]]],
    [[512, 750, 512, 270], [[.14, .74, .098], [.31, .54, .155], [.50, .60, .140], [.67, .52, .150], [.85, .73, .100], [.32, .68, .12], [.50, .68, .13], [.68, .68, .12]]]];
  function bulutDoku() {
    const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(3); c.lineCap = 'round';
    for (const [[X, Y, W, H], L] of BL) {
      const q0 = W * .11, T = L.map(([x, y, q]) => [X + x * W, Y + y * H, q * W]), hep = (e, dx, dy) => { c.beginPath(); T.forEach(([x, y, q]) => { c.moveTo(x + dx + q + e, y + dy); c.arc(x + dx, y + dy, Math.max(1, q + e), 0, 7); }); };
      c.save(); c.beginPath(); c.rect(X + 2, Y + 2, W - 4, H - 4); c.clip(); hep(5, 0, 0); c.fillStyle = '#8fabdd'; c.fill(); hep(0, 0, 0); c.fillStyle = '#c0d0f5'; c.fill(); hep(0, 0, 0); c.clip();
      const g = c.createLinearGradient(0, Y + H * .3, 0, Y + H); g.addColorStop(0, '#eef4ff'); g.addColorStop(.55, '#dbe6fd'); g.addColorStop(1, '#b4c7f2'); c.fillStyle = g; c.fillRect(X, Y, W, H);
      /* her top kendi ışığını alır: arkadan öne, sol üstten aydınlık */
      hep(-q0 * .10, -q0 * .16, -q0 * .26); c.fillStyle = '#ffffff'; c.fill();
      T.forEach(([x, y, q]) => { if (y > Y + H * .70) return; const a = c.createRadialGradient(x - q * .28, y - q * .34, q * .2, x - q * .1, y - q * .1, q * .98); a.addColorStop(0, '#ffffff'); a.addColorStop(.70, '#ffffff'); a.addColorStop(.86, 'rgba(255,255,255,.75)'); a.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = a; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); });
      T.forEach(([x, y, q], i) => { if (q < W * .095) return; const b = -.25 + r() * .5; c.strokeStyle = 'rgba(150,176,230,.62)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, q * .80, b, b + 1.0); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = 'rgba(150,176,230,.38)'; c.beginPath(); c.arc(x, y, q * .60, b + .25, b + .9); c.stroke(); });
      if (0) T.forEach(([x, y, q], i) => { const a = c.createRadialGradient(x - q * .30, y - q * .42, q * .15, x, y, q); a.addColorStop(0, '#ffffff'); a.addColorStop(.62, '#fdfeff'); a.addColorStop(.80, 'rgba(236,243,255,.95)'); a.addColorStop(1, 'rgba(206,220,250,0)'); c.fillStyle = a; c.beginPath(); c.arc(x, y, q * 1.0, 0, 7); c.fill();
        c.strokeStyle = 'rgba(158,180,228,.75)'; c.lineWidth = 4.5; const b = .15 + r() * .5; c.beginPath(); c.arc(x, y, q * .84, b, b + .85); c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(158,180,228,.45)'; c.beginPath(); c.arc(x - q * .05, y, q * .62, b + .3, b + .85); c.stroke(); });
      c.restore();
    }
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }
  function bulutlar() {
    const P = [], U = [], F = [], I = []; const r = MV.rasgele(4);
    [[0, -34, 36, -84, 36], [0, 55, 42, -84, 38], [1, 9, 33, -82, 18], [2, 34, 28, -80, 15], [3, -8, 26, -79, 10], [4, 84, 28, -82, 20], [2, -60, 26, -82, 20], [4, 21, 45, -82, 13], [0, 8, 60, -84, 40], [2, 62, 62, -84, 26], [1, -40, 60, -84, 26], [0, 32, 80, -84, 44], [4, -18, 76, -84, 28], [3, 60, 33, -78, 10]].forEach(([k, x, y, z, w]) => { const [X, Y, W, H] = BL[k][0], h = w * H / W, n = P.length / 3, f = r() * 6.28; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { P.push(x + (i - .5) * w, y + (j - .5) * h, z); U.push((X + 3 + i * (W - 6)) / 1024, 1 - (Y + 3 + (1 - j) * (H - 6)) / 1024); F.push(f); } I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('faz', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uD: { value: bulutDoku() }, uOrtam: MV.ortam }, vertexShader: 'attribute float faz; varying vec2 vU; uniform float uT; void main(){ vU=uv; vec3 p=position; p.x+=sin(uT*.021+faz)*7.; p.y+=sin(uT*.3+faz)*.25; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D uD; uniform vec3 uOrtam; void main(){ gl_FragColor=texture2D(uD,vU); if(gl_FragColor.a<.01) discard; gl_FragColor.rgb*=uOrtam;
      #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -30; return o;
  }

  /* ---------- biçimler ---------- */
  const sekil = L => { const s = new THREE.Shape(); L.forEach((n, i) => n.length === 2 ? (i ? s.lineTo(...n) : s.moveTo(...n)) : n.length === 4 ? s.quadraticCurveTo(...n) : s.bezierCurveTo(...n)); return s; };
  const kalip = (s, d, pah = .08, seg = 8) => { const g = new THREE.ExtrudeGeometry(s, { depth: d - pah * 2, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: 1 + COK, curveSegments: COK ? seg : Math.max(1, Math.floor(seg * .6)) }); g.translate(0, 0, -(d - pah * 2) / 2); return g; };
  const kutu = (w, h, d, pah = .08) => { const a = w / 2, b = h / 2, r = Math.min(pah * 1.6, a * .8, b * .8); return kalip(sekil([[-a + r, -b], [a - r, -b], [a, -b, a, -b + r], [a, b - r], [a, b, a - r, b], [-a + r, b], [-a, b, -a, b - r], [-a, -b + r], [-a, -b, -a + r, -b]]), d, Math.min(pah, d * .4), 3); };
  const torna = (L, n = 24) => new THREE.LatheGeometry(L.map(a => new THREE.Vector2(a[0], a[1])), COK || n < 10 ? n : Math.round(n * .72));
  const boru = (N, r, kes = 7, n = 12) => { const e = new THREE.CatmullRomCurve3(N.map(a => V(...a))), F = e.computeFrenetFrames(n), R = typeof r === 'function' ? r : () => r; return MV.supur(n, kes, t => e.getPoint(t), t => R(t), t => R(t), t => { const i = Math.round(t * n); return { x: F.normals[i], y: F.binormals[i] }; }); };
  const yuva = (r, rx, ry, rz, w = 14, h = 10) => { const g = COK || w < 10 ? new THREE.SphereGeometry(r, w, h) : new THREE.SphereGeometry(r, Math.round(w * .75), Math.round(h * .7)); g.scale(rx || 1, ry || 1, rz || 1); return g; };
  const yildizS = (R, r, n = 5) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = i * PI / n + PI / 2, k = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } return s; };
  const kemerS = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); s.lineTo(-w / 2, 0); return s; };

  /* ---------- uçuş okulu ---------- */
  function okul(Y, B) {
    const e = (g, o) => Y.ekle(g, Object.assign({}, o, { M: o.M ? carp(B, o.M) : B })), xy = k => (x, y) => [x * k, y * k];
    const KREM = '#ffeccb', MERCAN = '#ff7d6b', MOR = '#9a78ee', TURK = '#45c4bd', AHSAP = '#c98a55', ALT = '#ffd05a';
    /* hangar: yuvarlak karınlı gövde, taş etek, kıvrık çatı */
    const govde = sekil([[-3.5, 0], [3.5, 0], [3.72, 1.6, 3.5, 3.1], [2.4, 4.3, 0, 5.15], [-2.4, 4.3, -3.5, 3.1], [-3.72, 1.6, -3.5, 0]]);
    e(kalip(govde, 5, .10, 10), { id: 3, renk: KREM, uv: xy(1.1) });
    e(kutu(7.5, .85, 5.3, .16), { id: 4, renk: '#c9c0d6', uv: xy(1.2), M: mat(0, .38, 0) });
    const cs = sekil([[-4.55, 2.62], [-3.3, 3.15, -2.6, 4.05], [-1.6, 5.35, 0, 5.72], [1.6, 5.35, 2.6, 4.05], [3.3, 3.15, 4.55, 2.62], [4.72, 2.86, 4.55, 3.1], [3.7, 3.6, 3.05, 4.5], [1.9, 6.0, 0, 6.42], [-1.9, 6.0, -3.05, 4.5], [-3.7, 3.6, -4.55, 3.1], [-4.72, 2.86, -4.55, 2.62]]);
    e(kalip(cs, 6, .12, 12), { id: 1, renk: MERCAN, uv: (x, y, z) => [z * 1.25 + (Math.abs(z) > 2.8 ? x * 1.25 : 0), (6.4 - y) * -1.35 + 20] });
    e(kalip(sekil([[-4.62, 2.50], [-3.3, 3.05, -2.55, 4.0], [-1.55, 5.25, 0, 5.62], [1.55, 5.25, 2.55, 4.0], [3.3, 3.05, 4.62, 2.50], [4.7, 2.72, 4.6, 2.9], [3.5, 3.4, 2.85, 4.3], [1.75, 5.65, 0, 6.05], [-1.75, 5.65, -2.85, 4.3], [-3.5, 3.4, -4.6, 2.9], [-4.7, 2.72, -4.62, 2.50]]), .34, .08, 12), { id: 0, renk: '#fff6e2', M: mat(0, 0, 3.08) });
    /* kapı: kemer söve, yarı açık kanatlar, içerisi sıcak */
    e(kalip(kemerS(3.7, 3.55), .3, .08, 14), { id: 4, renk: '#e8b58a', uv: xy(1.5), M: mat(0, .05, 2.52) });
    e(kalip(kemerS(3.0, 3.2), .2, .02, 14), { id: 10, renk: '#6b4a80', renk2: '#8d6394', M: mat(0, .05, 2.62), kalin: 5 });
    for (const s of [-1, 1]) { const kan = new THREE.Shape(); kan.moveTo(0, 0); kan.lineTo(1.5, 0); kan.lineTo(1.5, 3.15); kan.quadraticCurveTo(.25, 3.0, 0, 1.75); kan.lineTo(0, 0); e(kalip(kan, .16, .04, 8), { id: 2, renk: TURK, uv: (x, y) => [x * 2.6, y], M: carp(mat(s * -1.62, .08, 2.75, 0, s * -.95), mat(0, 0, 0, 0, 0, 0, s, 1, 1)) }); }
    { const U = mat(0, 1.12, 2.74), u = (g, o) => e(g, Object.assign({}, o, { M: carp(U, o.M || mat(0, 0, 0)) })); // içeride bekleyen okul uçağının burnu, pervanesi ve asılı fener
      u(kutu(2.5, .17, .10, .05), { id: 0, renk: '#8fdcf2', M: mat(0, .62, .0), kalin: 5 }); for (const s of [-1, 1]) { u(kutu(.07, .6, .07, .02), { id: 0, renk: AHSAP, M: mat(s * .85, .32, .02), kalin: 4 }); u(yuva(.19, .6, 1, 1, 10, 8), { id: 0, renk: '#5b4a7a', M: mat(s * .42, -.80, .05), kalin: 4 }); }
      u(kutu(2.5, .15, .10, .05), { id: 0, renk: '#8fdcf2', M: mat(0, -.02, .0), kalin: 5 }); u(yuva(.56, 1, 1, .42, 18, 12), { id: 11, renk: '#ffb84d', M: mat(0, 0, .08), kalin: 6 }); u(yuva(.36, 1, 1, .4, 16, 10), { id: 0, renk: '#fff6e2', M: mat(0, 0, .22), kalin: 4 });
      for (const s of [0, 1]) u(kalip(sekil([[0, -.07], [.28, -.17, .56, -.10], [.70, 0, .56, .10], [.28, .15, 0, .07]]), .07, .02, 5), { id: 2, renk: AHSAP, uv: (x, y) => [y * 3 + .5, x], M: mat(0, 0, .40, 0, 0, .5 + s * PI), kalin: 5 }); u(yuva(.13, 1, 1, .8, 10, 8), { id: 11, renk: MERCAN, M: mat(0, 0, .45), kalin: 4 });
      u(boru([[0, 2.0, 0], [0, 1.55, 0]], .025, 5, 2), { id: 0, renk: '#fff6e2', kalin: 3 }); u(torna([[0, 0], [.13, .02], [.16, .16], [.10, .30], [.04, .34]], 12), { id: 11, renk: '#ffe58a', M: mat(0, 1.24, 0), kalin: 4 }); }
    /* alınlık: kanatlı yıldız arması */
    e(kalip(yildizS(.52, .27), .24, .06, 4), { id: 11, renk: ALT, M: mat(0, 4.45, 2.72) });
    for (const s of [-1, 1]) e(kalip(sekil([[.30, -.12], [.7, .42, 1.62, .52], [1.52, .22, 1.22, .16], [1.38, .02, 1.12, -.10], [.92, -.06, .84, -.22], [.6, -.34, .30, -.12]]), .16, .05, 6), { id: 0, renk: '#b79bff', M: carp(mat(0, 4.38, 2.68), mat(0, 0, 0, 0, 0, 0, s, 1, 1)) });
    for (const s of [-1, 1]) { const M = mat(s * 2.62, 1.55, 2.55); e(kalip(kemerS(1.02, 1.42), .22, .05, 10), { id: 0, renk: '#fff6e2', M }); e(kalip(kemerS(.74, 1.18), .1, .02, 10), { id: 5, renk: '#ffffff', uv: xy(.9), M: carp(M, mat(0, .11, .12)), kalin: 5 }); e(kutu(.07, 1.15, .07, .02), { id: 0, renk: '#fff6e2', M: carp(M, mat(0, .66, .2)), kalin: 0 }); e(kutu(1.3, .3, .42, .07), { id: 2, renk: AHSAP, uv: (x, y) => [x * 3, y], M: carp(M, mat(0, -.12, .22)) });
      for (let i = 0; i < 5; i++) e(yuva(.15, 1, .9, .9, 7, 5), { id: 9, renk: ['#ff9cc4', '#ffe07a', '#ffffff'][i % 3], uv: (x, y) => [x, y * 3 + .5], M: carp(M, mat(-.5 + i * .25, .13 + .05 * (i % 2), .28)), kalin: 5 }); }
    /* uçuş kulesi */
    const T = mat(-5.0, 0, .3), t = (g, o) => e(g, Object.assign({}, o, { M: o.M ? carp(T, o.M) : T }));
    const cev = k => (x, y, z, u, v) => [u * k, y * 1.0];
    t(torna([[0, 0], [1.95, 0], [2.0, .4], [1.86, .95], [1.74, 1.0]], 26), { id: 4, renk: '#c9c0d6', uv: cev(8) });
    t(torna([[1.72, .9], [1.52, 3], [1.40, 5], [1.36, 6.4], [1.6, 6.9], [1.9, 7.1]], 26), { id: 3, renk: KREM, uv: cev(7) });
    t(torna([[1.62, 2.15], [1.70, 2.2], [1.63, 2.95], [1.55, 3.0]], 26), { id: 0, renk: MERCAN, kalin: 6 }); t(torna([[1.47, 4.35], [1.55, 4.4], [1.50, 5.15], [1.42, 5.2]], 26), { id: 0, renk: MERCAN, kalin: 6 });
    t(torna([[1.2, 7.0], [2.35, 7.05], [2.45, 7.2], [2.35, 7.38], [1.2, 7.4]], 26), { id: 2, renk: AHSAP, uv: (x, y, z, u) => [u * 26, y] });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; t(kutu(.1, .72, .1, .03), { id: 0, renk: '#fff6e2', M: mat(Math.cos(a) * 2.22, 7.7, Math.sin(a) * 2.22, 0, -a), kalin: 5 }); } t(new THREE.TorusGeometry(2.22, .075, 6, 28), { id: 0, renk: '#fff6e2', M: mat(0, 8.08, 0, PI / 2), kalin: 5 });
    t(torna([[1.62, 7.3], [1.62, 8.0], [1.72, 9.35], [1.6, 9.4]], 8), { id: 5, renk: '#ffffff', uv: (x, y, z, u) => [u * 8, (y - 7.6) * .55] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + PI / 8 * 0; t(kutu(.14, 2.1, .14, .04), { id: 0, renk: TURK, M: mat(Math.sin(a) * 1.7, 8.35, Math.cos(a) * 1.7, 0, a), kalin: 5 }); }
    t(torna([[2.5, 9.15], [2.62, 9.3], [2.1, 9.72], [1.5, 10.4], [.95, 11.3], [.5, 12.2], [.12, 12.9], [0, 12.95]], 26), { id: 1, renk: MOR, uv: (x, y, z, u) => [u * 16, (y - 9) * 1.35] });
    t(torna([[0, 9.2], [2.5, 9.15]], 26), { id: 0, renk: '#7a5cc4', kalin: 0 }); t(yuva(.26), { id: 11, renk: ALT, M: mat(0, 13.05, 0) }); 
    { const M = mat(.25, 0, 1.62, 0, .1); t(kalip(kemerS(1.25, 1.95), .3, .06, 10), { id: 4, renk: '#e8b58a', uv: xy(1.6), M }); t(kalip(kemerS(.92, 1.72), .12, .03, 10), { id: 2, renk: MOR, uv: (x, y) => [x * 3.3, y], M: carp(M, mat(0, 0, .2)), kalin: 5 }); t(yuva(.09), { id: 11, renk: ALT, M: carp(M, mat(.28, .8, .32)), kalin: 4 }); }
    for (const [y, r] of [[3.35, 1.5], [5.4, 1.4]]) { t(new THREE.TorusGeometry(.38, .1, 8, 20), { id: 0, renk: '#fff6e2', M: mat(.25, y + .2, r + .02), kalin: 6 }); t(torna([[.38, 0], [0, 0]], 18), { id: 5, renk: '#ffffff', uv: (x, y2, z) => [x + .2, -z + .3], M: mat(.25, y + .2, r + .06, PI / 2), kalin: 0 }); }
    /* kapı önü: sandıklar, fıçı, tahta oyuncak planör */
    e(kutu(1.1, 1.0, 1.0, .08), { id: 2, renk: '#dca066', uv: (x, y) => [y * 3.6, x], M: mat(4.55, .5, 2.6, 0, .3) }); e(kutu(.8, .72, .8, .07), { id: 2, renk: '#f0bd7c', uv: (x, y) => [y * 3.6, x], M: mat(4.45, 1.36, 2.6, 0, -.2) });
    e(torna([[0, 0], [.46, 0], [.6, .35], [.62, .7], [.5, 1.15], [.42, 1.18], [0, 1.1]], 16), { id: 2, renk: '#c98a55', uv: (x, y, z, u) => [u * 14, y], M: mat(5.75, 0, 2.2) }); for (const y of [.3, .85]) e(new THREE.TorusGeometry(.6, .06, 6, 20), { id: 0, renk: '#8fa6c9', M: mat(5.75, y, 2.2, PI / 2), kalin: 4 });
    /* planör */
    const pl = mat(8.6, .72, 2.4, .04, -.45, .06), p = (g, o) => e(g, Object.assign({}, o, { M: o.M ? carp(pl, o.M) : pl }));
    p(MV.supur(14, 12, q => V(K(-2.0, 1.45, q), .18 * Math.sin(q * 2.4) + .12 * (1 - q), 0), q => .06 + .44 * Math.pow(Math.sin(PI * Math.min(1, .08 + q * .84)), .8), q => .06 + .36 * Math.pow(Math.sin(PI * Math.min(1, .06 + q * .86)), .8), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 6, renk: '#ffb84d', uv: (x) => [x * 1.6 + 6, 0] });
    p(kalip(sekil([[-.42, -2.5], [.05, -2.75, .28, -2.4], [.5, 0], [.28, 2.4], [.05, 2.75, -.42, 2.5], [-.5, 0]]), .16, .05, 6), { id: 0, renk: '#8fdcf2', M: mat(.25, .62, 0, PI / 2) }); p(kalip(sekil([[-.25, -.85], [.2, -.7], [.25, .7], [-.25, .85]]), .1, .03, 4), { id: 0, renk: '#8fdcf2', M: mat(-1.85, .24, 0, PI / 2) }); p(kalip(sekil([[-.35, 0], [.35, 0], [.15, .3, -.15, .85], [-.4, .9, -.35, 0]]), .1, .03, 5), { id: 0, renk: MERCAN, M: mat(-1.85, .2, 0) });
    for (const s of [-1, 1]) p(new THREE.TorusGeometry(.2, .1, 8, 14), { id: 0, renk: '#5b4a7a', M: mat(.55, -.5, s * .42), kalin: 5 }); p(yuva(.13), { id: 11, renk: MERCAN, M: mat(1.5, .16, 0), kalin: 5 });
  }

  /* ---------- ağaç: kıvrık gövde, üst üste binen yaprak pullarından yastık taçlar ---------- */
  /* Boyalı yaprak kümeleri (öteki dünyalar da kullanır). MV.yaprakBoya.tac(c, W, r, renk, tur): W×W karenin içine dolgun bir taç çizer.
     renk: {murekkep, koyu, orta, acik, isik, cicek?}. tur: 'agac' | 'cali' | 'top' */
  const YB = MV.yaprakBoya = {
    dilim(c, x, y, r, r2, faz) { const n = Math.max(7, Math.round(r / r2 * 2.5)); for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI + faz, a0 = a - PI / n, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, k = r * 1.17; i ? c.quadraticCurveTo(x + Math.cos(a0) * k * 1.10, y + Math.sin(a0) * k * 1.10, X, Y) : c.moveTo(X, Y); } c.closePath(); },
    yaprak(c, x, y, l, a, dolgu, murek, en) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * .2, -l * .42, l * .72, -l * .36, l, 0); c.bezierCurveTo(l * .72, l * .36, l * .2, l * .42, 0, 0); if (murek) { c.strokeStyle = murek; c.lineWidth = en * 2; c.stroke(); } c.fillStyle = dolgu; c.fill(); if (murek) { c.strokeStyle = murek; c.globalAlpha *= .4; c.lineWidth = en * .6; c.beginPath(); c.moveTo(l * .1, 0); c.lineTo(l * .75, 0); c.stroke(); } c.restore(); },
    TUR: { agac: [[.50, .30, .19], [.30, .38, .16], [.70, .38, .16], [.17, .56, .125], [.83, .56, .125], [.35, .60, .16], [.66, .60, .16], [.50, .48, .19], [.24, .70, .10], [.76, .70, .10], [.50, .70, .13]],
      genis: [[.34, .36, .16], [.62, .31, .18], [.17, .52, .13], [.82, .48, .14], [.48, .47, .18], [.30, .62, .14], [.70, .62, .15], [.50, .67, .13], [.14, .66, .08], [.87, .64, .08]],
      cali: [[.50, .50, .22], [.27, .62, .17], [.74, .61, .18], [.13, .76, .11], [.88, .76, .10], [.38, .76, .15], [.62, .76, .15]],
      top: [[.50, .27, .17], [.30, .38, .17], [.70, .38, .17], [.22, .57, .15], [.78, .57, .15], [.35, .72, .16], [.65, .72, .16], [.50, .53, .22], [.50, .78, .13]] },
    tac(c, W, r, k, tur) {
      const L = YB.TUR[tur || 'agac'].map(([x, y, q]) => [x * W, y * W, q * W, r() * 6]), R2 = W * .052, EN = W * .011; c.lineJoin = c.lineCap = 'round';
      for (const [x, y, q] of L) for (let i = 0; i < 2; i++) { const a = Math.atan2(y - W * .52, x - W * .5) + (r() - .5) * 1.6; YB.yaprak(c, x + Math.cos(a) * q * .96, y + Math.sin(a) * q * .96, W * (.046 + .024 * r()), a + (r() - .5) * 1.5 + (Math.cos(a) > 0 ? .5 : -.5), Math.sin(a) < 0 ? k.acik : k.orta, k.murekkep, EN * .8); } // kenardan taşan yapraklar
      c.beginPath(); for (const [x, y, q, f] of L) YB.dilim(c, x, y, q, R2, f); c.strokeStyle = k.murekkep; c.lineWidth = EN * 2; c.stroke();
      for (const [x, y, q, f] of L) {
        const ust = 1 - y / W; c.save(); c.beginPath(); YB.dilim(c, x, y, q, R2, f); c.strokeStyle = k.koyu; c.lineWidth = EN * 1.1; c.stroke(); c.clip(); const g = c.createLinearGradient(x - q * .5, y - q, x + q * .5, y + q); g.addColorStop(0, ust > .45 ? k.acik : k.orta); g.addColorStop(.45, k.orta); g.addColorStop(1, k.koyu); c.fillStyle = g; c.fillRect(x - q * 1.4, y - q * 1.4, q * 2.8, q * 2.8);
        c.beginPath(); YB.dilim(c, x - q * .20, y - q * .26, q * .74, R2, f + 1); c.fillStyle = k.acik; c.globalAlpha = .30 + .55 * ust; c.fill(); c.beginPath(); YB.dilim(c, x - q * .32, y - q * .42, q * .44, R2, f + 2); c.fillStyle = k.isik; c.globalAlpha = .18 + .72 * ust; c.fill(); c.globalAlpha = 1;
        const n = Math.round(q / W * 95); for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * q * .92, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, is = -(Math.cos(a) * .6 + Math.sin(a) * .8) * d / q; c.globalAlpha = .55 + .35 * r(); YB.yaprak(c, X, Y, W * (.026 + .016 * r()), 1.1 + (r() - .5) * 1.7 + (X < x ? 1.1 : 0), is > .15 ? k.isik : is > -.25 ? k.acik : k.murekkep2 || k.koyu); } c.globalAlpha = 1; c.restore();
      }
      if (k.cicek) for (let i = 0; i < 30; i++) { const [x, y, q] = L[i % L.length], a = r() * 6.28, d = Math.sqrt(r()) * q * .85, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, z = W * (.011 + .006 * r()); c.fillStyle = k.cicek; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(X + Math.cos(j * 1.257) * z, Y + Math.sin(j * 1.257) * z, z * .72, 0, 7); c.fill(); } c.fillStyle = '#ffd36a'; c.beginPath(); c.arc(X, Y, z * .55, 0, 7); c.fill(); }
    },
    /* taç levhası: L: [x, y, z, hücre, en, ayna, ton] → bitkiAg ile aynı biçim */
  };
  const TAC = [{ tur: 'agac', murekkep: '#1f4a45', koyu: '#2f8250', orta: '#4fae58', acik: '#83d05e', isik: '#c4ec74' }, { tur: 'agac', murekkep: '#7d2f68', koyu: '#cf649f', orta: '#f28fbd', acik: '#ffb9d6', isik: '#ffe2ee', cicek: '#fff4f8' }, { tur: 'genis', murekkep: '#3b5a35', koyu: '#5e9e3f', orta: '#8cc74c', acik: '#bfe364', isik: '#ecf79a' }, { tur: 'genis', murekkep: '#1f4a45', koyu: '#33885a', orta: '#58b662', acik: '#90d868', isik: '#d2f080' }];
  function tacDoku() { const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(31); TAC.forEach((k, i) => { c.save(); c.translate((i % 2) * 512 + 8, (i >> 1) * 512 + 8); YB.tac(c, 496, r, k, k.tur); c.restore(); }); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d; }
  let TL = [];
  function agac(Y, x, y, z, ol, r, R, govde, sade, tur) {
    const B = mat(x, y, z, 0, 0, 0, ol), eg = (r() - .5) * .6, d1 = sade ? 5 : 8 + COK * 2;
    Y.ekle(boru([[0, -.2, 0], [.05 + eg * .1, 1, 0], [eg * .5, 2.1, 0], [eg, 3.4, 0]], t => K(.36, .17, t) + .24 * Math.pow(1 - t, 6), d1, sade ? 5 : 9), { id: 8, renk: govde, uv: (a, b, c, u) => [u, b], M: B });
    if (!sade) for (const s of [-1, 1]) { Y.ekle(boru([[eg * .45, 1.9, 0], [eg * .5 + s * .55, 2.5, .1], [eg * .6 + s * 1.15, 3.1, .1]], t => K(.17, .08, t), 6, 6), { id: 8, renk: govde, uv: (a, b, c, u) => [u, b], M: B }); Y.ekle(boru([[s * .16, .25, .1], [s * .42, .04, .2], [s * .72, -.1, .22]], t => K(.17, .05, t), 6, 5), { id: 8, renk: govde, uv: (a, b, c, u) => [u, b], M: B }); }
    TL.push([x + eg * ol, y + 4.05 * ol, z + .45 * ol, tur, 6.3 * ol, r() < .5 ? -1 : 1, 1]);
  }
  function tacAg(doku) {
    TL.sort((a, b) => a[2] - b[2]); const P = [], U = [], S = [], F = [], I = []; for (const [x, y, z, k, w, ay] of TL) { const n = 4, b = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n; P.push(x + (u - .5) * w, y + (v - .5) * w, z + .10 * w * (1 - 4 * (u - .5) * (u - .5))); U.push(((k % 2) * 512 + 3 + (ay > 0 ? u : 1 - u) * 506) / 1024, 1 - ((k >> 1) * 512 + 3 + (1 - v) * 506) / 1024); S.push(.018 * w * v, .010 * w * Math.abs(u - .5)); F.push(x); if (i && j) { const q = b + j * (n + 1) + i; I.push(q - n - 2, q - n - 1, q - 1, q - 1, q - n - 1, q); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('sal', new THREE.Float32BufferAttribute(S, 2)); g.setAttribute('faz', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { uT, uEs, uD: { value: doku }, uOrtam: MV.ortam }, vertexShader: 'attribute vec2 sal; attribute float faz; varying vec2 vU; varying float vS; uniform float uT,uEs; void main(){ vU=uv; vec3 p=position; p.x+=sal.x*(.5+sin(uT*1.2+faz))*uEs+sal.y*sin(uT*2.6+faz+position.y*1.7)*uEs; p.y+=sal.y*sin(uT*2.1+position.x*1.3)*uEs; vS=clamp((-position.z-8.)/75.,0.,.55); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec2 vU; varying float vS; uniform sampler2D uD; uniform vec3 uOrtam; void main(){ vec4 c=texture2D(uD,vU,-.7); if(c.a<.35) discard; c.rgb=mix(c.rgb/max(c.a,.5)*mix(c.a,1.,.0)+0.,vec3(.55,.77,.90),vS); gl_FragColor=vec4(c.rgb*uOrtam,smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.name = 'tac'; o.renderOrder = -11; o.frustumCulled = false; TL = []; return o;
  }
  const K2 = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

  /* ---------- otlar ve çiçekler: 16 elle boyanmış resim (tek doku), rüzgârda eğilen levhalar; arkadan öne sıralı tek ağ ---------- */
  const HU = 1.6; // bir resmin dünyadaki eni
  function bitkiDoku() {
    const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(21); c.lineJoin = c.lineCap = 'round'; const MK = '#3a1c52', IN = 5.2;
    const gec = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    /* yol önce mürekkeple çizilir, sonra boyanır; `ic` boyanın içine kırpılıp çalışır */
    const sekil2 = (yol, dolgu, ic, en = IN, mu = MK) => { c.beginPath(); yol(); c.strokeStyle = mu; c.lineWidth = en * 2; c.stroke(); c.fillStyle = dolgu; c.fill(); if (ic) { c.save(); c.clip(); ic(); c.restore(); } };
    const yaprak = (x, y, L, w, a, k1, k2, kiv = .35) => { const X = q => x + Math.sin(a + kiv * a * q) * L * q, Y = q => y - Math.cos(a + kiv * a * q) * L * q, px = Math.cos(a), py = Math.sin(a), yol = () => { c.moveTo(x - w * .6, y); c.quadraticCurveTo(X(.45) - px * w * 1.25, Y(.45) - py * w * 1.25, X(1), Y(1)); c.quadraticCurveTo(X(.5) + px * w * 1.05, Y(.5) + py * w * 1.05, x + w * .6, y); c.closePath(); };
      c.save(); sekil2(yol, gec(y - L, y, k1, k2), () => { c.fillStyle = 'rgba(255,255,190,.34)'; c.beginPath(); c.moveTo(x - w * .6, y); c.quadraticCurveTo(X(.45) - px * w * 1.25, Y(.45) - py * w * 1.25, X(1), Y(1)); c.quadraticCurveTo(X(.5) - px * w * .1, Y(.5) - py * w * .1, x, y); c.fill(); }, 4.2, '#235440'); c.restore(); };
    const G = [['#a8e05c', '#3f9a48'], ['#c4ec6c', '#56ad4a'], ['#7fcf52', '#2f8748']];
    const sap = (x0, y0, x1, y1, k = 5) => { const yol = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + (x1 - x0) * .2, (y0 + y1) / 2, x1, y1); }; yol(); c.strokeStyle = '#235440'; c.lineWidth = k + 8; c.stroke(); yol(); c.strokeStyle = '#4fa848'; c.lineWidth = k; c.stroke(); c.save(); c.translate(-k * .22, 0); yol(); c.strokeStyle = '#9bdc62'; c.lineWidth = k * .4; c.stroke(); c.restore(); };
    const papatya = (x, y, R, a, b, n = 11, eg = .82) => { c.save(); c.translate(x, y); c.scale(1, eg); const ta = i => { const q = i / n * 2 * PI + .2, X = Math.cos(q), Y = Math.sin(q), l = R * (.94 + .12 * ((i * 7) % 3) / 2); return () => { c.moveTo(X * R * .2, Y * R * .2); c.bezierCurveTo((X * .7 - Y * .36) * l, (Y * .7 + X * .36) * l, (X * 1.05 - Y * .22) * l, (Y * 1.05 + X * .22) * l, X * l, Y * l); c.bezierCurveTo((X * 1.05 + Y * .22) * l, (Y * 1.05 - X * .22) * l, (X * .7 + Y * .36) * l, (Y * .7 - X * .36) * l, X * R * .2, Y * R * .2); }; };
      for (const m of [1, 0]) for (let i = 0; i < n; i++) if (i % 2 === m) sekil2(ta(i), (() => { const g = c.createRadialGradient(0, 0, R * .2, 0, 0, R); g.addColorStop(0, b); g.addColorStop(.55, a); g.addColorStop(1, a); return g; })(), () => { const q = i / n * 2 * PI + .2; c.strokeStyle = b; c.lineWidth = 2.6; c.beginPath(); c.moveTo(Math.cos(q) * R * .4, Math.sin(q) * R * .4); c.lineTo(Math.cos(q) * R * .76, Math.sin(q) * R * .76); c.stroke(); }, IN * .72);
      sekil2(() => c.arc(0, 0, R * .36, 0, 7), '#ffc437', () => { c.fillStyle = '#f0973a'; c.beginPath(); c.arc(R * .10, R * .14, R * .34, 0, 7); c.fill(); c.fillStyle = '#ffce46'; c.beginPath(); c.arc(-R * .04, -R * .05, R * .30, 0, 7); c.fill(); c.fillStyle = '#fff0a6'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(Math.cos(i * 2.4) * R * .055 * i * .8 - R * .06, Math.sin(i * 2.4) * R * .055 * i * .8 - R * .08, R * .035, 0, 7); c.fill(); } }, IN * .72); c.restore(); };
    const lale = (x, y, R, a, b, k, eg = 0) => { c.save(); c.translate(x, y); c.rotate(eg); const yan = s => () => { c.moveTo(0, R * .9); c.bezierCurveTo(s * R * 1.05, R * .85, s * R * .98, -R * .15, s * R * .74, -R * 1.02); c.bezierCurveTo(s * R * .3, -R * .7, 0, -R * .3, 0, R * .9); };
      sekil2(() => { c.moveTo(-R * .5, 0); c.quadraticCurveTo(-R * .45, -R * .8, -R * .22, -R * 1.08); c.quadraticCurveTo(0, -R * .8, R * .22, -R * 1.08); c.quadraticCurveTo(R * .45, -R * .8, R * .5, 0); c.closePath(); }, k); sekil2(yan(1), gec(-R, R, b, k)); sekil2(yan(-1), gec(-R, R, a, b), () => { c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.ellipse(-R * .56, -R * .1, R * .10, R * .42, .12, 0, 7); c.fill(); });
      sekil2(() => { c.moveTo(0, R * .95); c.bezierCurveTo(-R * .82, R * .5, -R * .5, -R * .4, 0, -R * .84); c.bezierCurveTo(R * .5, -R * .4, R * .82, R * .5, 0, R * .95); }, gec(-R * .8, R, a, b), () => { c.strokeStyle = k; c.lineWidth = 2.6; for (const s of [-.2, 0, .2]) { c.beginPath(); c.moveTo(s * R * .5, R * .7); c.quadraticCurveTo(s * R * 1.4, 0, s * R * .7, -R * .4); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.40)'; c.beginPath(); c.ellipse(-R * .22, -R * .05, R * .07, R * .3, .15, 0, 7); c.fill(); }); c.restore(); };
    const cik = (x, y, R, a, b, q) => { c.save(); c.translate(x, y); c.rotate(q); const yol = () => { for (let i = 0; i < 5; i++) { const w = i / 5 * 2 * PI; c.moveTo(0, 0); c.ellipse(Math.cos(w) * R * .52, Math.sin(w) * R * .52, R * .52, R * .40, w, 0, 7); } }; c.beginPath(); yol(); c.strokeStyle = MK; c.lineWidth = IN * 1.5; c.stroke(); for (let i = 0; i < 5; i++) { const w = i / 5 * 2 * PI; c.beginPath(); c.ellipse(Math.cos(w) * R * .52, Math.sin(w) * R * .52, R * .52, R * .40, w, 0, 7); c.fillStyle = Math.sin(w + q) > .2 ? b : a; c.fill(); c.strokeStyle = 'rgba(43,21,64,.28)'; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(0, 0, R * .22, 0, 7); c.fill(); c.restore(); };
    /* basamak (acı bakla): sarmal dizilmiş minik çiçekler, üstte tomurcuk */
    const bakla = (x, y0, y1, a, b, k) => { for (let j = 9; j >= 0; j--) { const q = j / 9, y = y0 + (y1 - y0) * q, w = 25 * (1 - q * .80) + 3; if (q > .82) { sekil2(() => c.ellipse(x + (j % 2 ? 2 : -2), y, 6, 8, 0, 0, 7), k, null, 4); continue; } for (const s of (j % 2 ? [-1, 1, 0] : [-.62, .62])) cik(x + s * w, y + Math.abs(s) * 6, 13 * (1 - q * .38), a, b, s * .7 + j); } };
    const hucre = (i, f) => { c.save(); c.translate((i % 4) * 256, Math.floor(i / 4) * 256); c.beginPath(); c.rect(2, 2, 252, 252); c.clip(); const g = c.createRadialGradient(128, 0, 4, 128, 0, 74); g.addColorStop(0, 'rgba(34,96,62,.55)'); g.addColorStop(1, 'rgba(34,96,62,0)'); c.save(); c.translate(0, 238); c.scale(1, .17); c.fillStyle = g; c.fillRect(20, -90, 216, 180); c.restore(); f(); c.restore(); };
    const ot = (L, dx = 0) => L.forEach(([x, l, w, a, k]) => yaprak(128 + dx + x, 238, l, w, a, G[k][0], G[k][1]));
    hucre(0, () => ot([[-20, 96, 9, -.62, 2], [22, 104, 9, .60, 2], [-8, 142, 10, -.24, 0], [12, 132, 10, .30, 0], [2, 112, 10, .04, 1], [-26, 60, 8, -.9, 0], [28, 58, 8, .95, 1]]));
    hucre(1, () => ot([[-34, 74, 10, -.7, 0], [-14, 98, 11, -.3, 2], [30, 80, 10, .72, 0], [12, 92, 11, .26, 2], [-2, 74, 11, -.04, 1], [-22, 48, 9, -.75, 1], [20, 46, 9, .62, 1]]));
    hucre(2, () => { for (const [x, y, q] of [[104, 66, -.2], [150, 50, .15], [172, 92, .4]]) { sap(128, 236, x, y + 20, 3); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) sekil2(() => c.ellipse(x + s * 6 + q * i * -4, y + i * 9, 5, 8, s * -.5, 0, 7), i < 3 ? '#fff0ba' : '#eccb74', null, 3.6); } ot([[-20, 90, 9, -.6, 2], [20, 86, 9, .66, 0], [-6, 108, 9, -.2, 0], [8, 84, 9, .18, 1]]); });
    hucre(3, () => { for (const [x, y, R, k] of [[78, 206, 30, 0], [176, 208, 30, 0], [104, 176, 32, 1], [152, 178, 32, 1], [128, 206, 34, 2]]) for (let i = 0; i < 6; i++) { const q = i / 6 * 2 * PI + k; yaprak(x + Math.cos(q) * 5, y + Math.sin(q) * 5, R, 9, q, ['#7ecb52', '#93d858', '#b4e66a'][k], ['#2f8748', '#429a48', '#58ae4a'][k], 0); } cik(104, 160, 13, '#fff', '#ffe3ef', 0); cik(154, 168, 12, '#fff', '#ffe3ef', 1); cik(128, 196, 13, '#fff', '#ffe3ef', 2); });
    const alt = () => ot([[-16, 74, 9, -.72, 2], [16, 78, 9, .70, 0], [2, 56, 9, .1, 1]]);
    hucre(4, () => { sap(126, 236, 98, 78); sap(130, 236, 174, 120); alt(); papatya(174, 116, 35, '#ffffff', '#dfe2fa'); papatya(96, 72, 44, '#ffffff', '#dfe2fa', 12); });
    hucre(5, () => { sap(126, 236, 158, 74); sap(130, 236, 78, 128); alt(); papatya(78, 124, 33, '#ffd3e6', '#ff9cc6'); papatya(160, 68, 42, '#ffd9ea', '#ff9cc6', 12); });
    hucre(6, () => { sap(126, 236, 104, 104, 6); sap(130, 236, 178, 138, 5); ot([[-18, 118, 13, -.52, 2], [22, 112, 13, .56, 0]]); lale(182, 112, 29, '#ff9a8a', '#f2606c', '#c93c62', .16); lale(100, 72, 37, '#ff9f8c', '#f5626c', '#c93c62', -.10); });
    hucre(7, () => { sap(126, 236, 152, 92, 6); sap(130, 236, 80, 140, 5); ot([[-20, 104, 13, -.60, 0], [18, 120, 13, .50, 2]]); lale(76, 114, 28, '#ffe07a', '#ffb13e', '#e07a38', -.18); lale(155, 62, 37, '#ffe07a', '#ffb13e', '#e07a38', .10); });
    hucre(8, () => { sap(126, 236, 124, 96, 6); ot([[-18, 122, 14, -.44, 0], [20, 100, 13, .62, 2]]); lale(124, 64, 39, '#ffc6e2', '#ff86ba', '#d4558e', .04); });
    hucre(9, () => { sap(128, 236, 92, 120, 5); sap(130, 236, 162, 90, 5); alt(); bakla(90, 176, 84, '#c9b0ff', '#9470ec', '#7a55d2'); bakla(163, 168, 30, '#c9b0ff', '#9470ec', '#7a55d2'); });
    hucre(10, () => { sap(130, 236, 118, 90, 5); ot([[-18, 92, 10, -.66, 2], [18, 86, 10, .7, 0]]); bakla(120, 182, 30, '#a8d8ff', '#5f9ff0', '#4478d2'); });
    hucre(11, () => { for (const [x, y, R] of [[70, 118, 21], [186, 126, 20], [104, 72, 24], [156, 80, 23], [130, 130, 24]]) { sap(128, 236, x, y, 3.5); cik(x, y, R, '#ffe768', '#ffc53a', x); } alt(); });
    hucre(12, () => { const gel = (x, y, R, q) => { c.save(); c.translate(x, y); c.rotate(q); for (const [ax, ay, w, h, k1, k2] of [[0, -.30, 1, .72, '#ff8a6a', '#e4505a'], [-.42, .05, .72, .66, '#ff9474', '#ef5c5c'], [.42, .05, .72, .66, '#fb7862', '#dc4a58'], [0, .30, .92, .58, '#ffa684', '#f2645e']]) sekil2(() => c.ellipse(ax * R, ay * R, w * R, h * R, 0, 0, 7), gec((ay - h) * R, (ay + h) * R, k1, k2), null, 5); c.fillStyle = '#5a2a5e'; c.beginPath(); c.ellipse(0, -R * .02, R * .26, R * .2, 0, 0, 7); c.fill(); c.fillStyle = '#ffe08a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(Math.cos(i * .7) * R * .36, Math.sin(i * .7) * R * .28, 2.6, 0, 7); c.fill(); } c.restore(); }; sap(126, 236, 96, 84, 4); sap(130, 236, 172, 118, 4); alt(); gel(174, 112, 30, .2); gel(94, 76, 38, -.12); });
    hucre(13, () => { for (const [x, y, R, a, b] of [[62, 206, 17, '#fff', '#dfe2fa'], [104, 192, 19, '#fff', '#dfe2fa'], [150, 206, 18, '#fff', '#dfe2fa'], [192, 194, 16, '#ffd9ea', '#ff9cc6'], [126, 222, 15, '#ffd9ea', '#ff9cc6']]) { yaprak(x - 6, y + 22, 26, 7, -.9, G[1][0], G[1][1]); yaprak(x + 6, y + 22, 26, 7, .9, G[0][0], G[0][1]); papatya(x, y, R, a, b, 8, .7); } });
    hucre(14, () => ot([[-40, 40, 8, -.6, 1], [-22, 54, 8, -.25, 0], [-4, 44, 8, .2, 1], [16, 56, 8, .2, 0], [34, 42, 8, .55, 1]]));
    hucre(15, () => { const puf = (x, y, R) => { const g = c.createRadialGradient(x - R * .3, y - R * .3, 2, x, y, R); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dbe6fb'); c.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * 2 * PI; c.moveTo(x + Math.cos(q) * R * .88 + R * .17, y + Math.sin(q) * R * .88); c.arc(x + Math.cos(q) * R * .88, y + Math.sin(q) * R * .88, R * .17, 0, 7); } c.strokeStyle = MK; c.lineWidth = IN * 1.6; c.stroke(); c.fillStyle = '#f1f5ff'; c.fill(); c.beginPath(); c.arc(x, y, R * .95, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = '#a9bde6'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { const q = i / 18 * 2 * PI, l = R * (i % 2 ? .82 : .62); c.beginPath(); c.moveTo(x + Math.cos(q) * R * .2, y + Math.sin(q) * R * .2); c.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); c.stroke(); c.beginPath(); c.arc(x + Math.cos(q) * l, y + Math.sin(q) * l, 3, 0, 7); c.stroke(); } c.fillStyle = '#c79a5e'; c.beginPath(); c.arc(x, y, R * .18, 0, 7); c.fill(); }; sap(126, 236, 98, 82, 4); sap(130, 236, 172, 130, 4); alt(); puf(174, 118, 25); puf(96, 74, 33); });
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }
  /* L: [x, y, z, resim, boy, ayna(±1), ton] arkadan öne sıralanır */
  function bitkiAg(L, doku, sira) {
    L.sort((a, b) => a[2] - b[2]); const P = [], U = [], S = [], T = [], I = [];
    for (const [x, y, z, k, s, ay, to] of L) { const w = HU * s, b = P.length / 3; for (let j = 0; j < 4; j++) { const q = j / 3; for (const i of [0, 1]) { P.push(x + (i - .5) * w, y + (q - .07) * w, z); const u = ay > 0 ? i : 1 - i; U.push(((k % 4) * 256 + 3 + u * 250) / 1024, 1 - (Math.floor(k / 4) * 256 + 3 + (1 - q) * 250) / 1024); S.push(Math.max(0, q - .07) ** 1.6 * .30 * w); T.push(to); } if (j) { const a = b + j * 2 - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('sal', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('ton', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uEs, uD: { value: doku }, uOrtam: MV.ortam }, vertexShader: `attribute float sal,ton; varying vec2 vU; varying float vT,vS; uniform float uT,uEs; void main(){ vec3 transformed=position; ${RUZ.replace('#include <begin_vertex>', '')} vU=uv; vT=ton; vS=clamp((-position.z-3.)/46.,0.,.42); gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }`,
      fragmentShader: `varying vec2 vU; varying float vT,vS; uniform sampler2D uD; uniform vec3 uOrtam; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.02) discard; c.rgb*=vT; c.rgb=mix(c.rgb,vec3(.50,.78,.62),vS); gl_FragColor=vec4(c.rgb*uOrtam,c.a);
        #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.name = 'bitki'; o.renderOrder = sira; o.frustumCulled = false; return o;
  }


  /* ---------- canlılar ---------- */
  const ORDEK = `#include <begin_vertex>
    { float f=instanceMatrix[3].x*3.2, a=abs(sal)>1.5?0.:1.; if(abs(sal)>.5&&abs(sal)<1.5){ float q=fract(f/6.2832+(sal>0.?0.:.5)); float yo=q<.5?1.-4.*q:-1.+4.*(q-.5); transformed.x+=yo*.245*a; transformed.y+=q<.5?0.:sin((q-.5)*6.2832)*.13; } }`; // ayak basarken yerde sabit kalır
  function ordekGeo() {
    const Y = Yigin(4.5), S = '#fff3cf', y = (g, o) => Y.ekle(g, o);
    y(MV.supur(COK ? 14 : 10, COK ? 12 : 9, t => V(K(-.72, .52, t), .52 + .20 * Math.pow(1 - t, 3) + .04 * t, 0), t => .03 + .37 * Math.pow(Math.sin(PI * Math.min(.94, .05 + t * .9)), .75), t => .03 + .34 * Math.pow(Math.sin(PI * Math.min(.94, .05 + t * .9)), .75), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 12, renk: S });
    y(boru([[.30, .62, 0], [.46, .86, 0], [.44, 1.10, 0]], t => K(.22, .17, t), 10, 6), { id: 0, renk: S }); y(yuva(.29, 1.03, .95, .95, 16, 12), { id: 0, renk: S, M: mat(.48, 1.27, 0) });
    y(MV.supur(8, 10, t => V(.70 + t * .27, 1.21 - .02 * t, 0), t => K(.09, .045, t), t => .13 + .05 * Math.sin(t * PI) - .04 * t, () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 11, renk: '#ff9d3c' });
    for (const s of [-1, 1]) { y(MV.supur(9, 8, t => V(K(.26, -.52, t), .60 + .08 * t, s * (.33 - .05 * t)), t => .02 + .19 * Math.pow(Math.sin(PI * Math.min(.95, .1 + t * .86)), .7), t => .05, () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 12, renk: '#ffd88a' }); y(yuva(.085, .9, 1.2, .5, 12, 9), { id: 11, renk: '#33204d', M: mat(.60, 1.34, s * .235, 0, s * .5), kalin: 0 }); y(yuva(.032, 1, 1, .6, 7, 5), { id: 10, renk: '#ffffff', M: mat(.605, 1.385, s * .285), kalin: 0 });
      y(boru([[.02, .30, s * .15], [.03, .05, s * .16]], .035, 6, 3), { id: 0, renk: '#ff9d3c', sal: s }); y(kalip(sekil([[-.08, -.05], [.20, -.14], [.17, -.04], [.25, 0], [.17, .04], [.20, .14], [-.08, .05]]), .06, .015, 3), { id: 0, renk: '#ff9d3c', sal: s, M: mat(.03, .035, s * .16, -PI / 2) }); }
    y(boru([[.40, 1.50, 0], [.34, 1.62, 0], [.24, 1.66, 0]], t => K(.05, .02, t), 6, 5), { id: 0, renk: S }); return Y.bit();
  }
  function balonGeo() {
    const Y = Yigin(9), n = 44; Y.ekle(torna([[.55, -2.9], [.75, -2.6], [1.7, -1.3], [2.45, .1], [2.7, 1.2], [2.45, 2.35], [1.7, 3.2], [.8, 3.62], [0, 3.7]], n), { id: 6, renk: '#ff8f7a', uv: (x, y, z, u) => [u * 14, y] }); Y.ekle(torna([[2.74, .8], [2.78, 1.2], [2.70, 1.6]], n), { id: 0, renk: '#ffd05a', kalin: 5 });
    Y.ekle(torna([[0, -4.9], [.5, -4.9], [.62, -4.1], [.7, -4.05], [.62, -3.95], [0, -4.0]], 14), { id: 2, renk: '#d79a5c', uv: (x, y, z, u) => [u * 12, y] }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .6; Y.ekle(boru([[Math.cos(a) * .55, -4.05, Math.sin(a) * .55], [Math.cos(a) * .58, -2.8, Math.sin(a) * .58]], .03, 5, 2), { id: 0, renk: '#8a6a9a', kalin: 3 }); } return Y.bit();
  }
  function firildakGeo() { const Y = Yigin(5), R = ['#ff8fb4', '#ffd45e', '#7fd8f0', '#b79bff']; for (let i = 0; i < 4; i++) Y.ekle(kalip(sekil([[0, 0], [.12, .55, .62, .82], [.72, .40, .50, .16], [.25, .02, 0, 0]]), .08, .02, 12), { id: 9, renk: R[i], uv: (x, y) => [x, .2 + y], M: carp(mat(0, 0, 0, 0, 0, i * PI / 2), mat(0, 0, 0, 0, .25)) }); Y.ekle(yuva(.13, 1, 1, .7, 12, 9), { id: 11, renk: '#ffffff', M: mat(0, 0, .08) }); return Y.bit(); }
  const TUL = `#include <begin_vertex>
    { float t=sal, d=t*4.1; float a=(-.10-.55*(1.-uEs*.62))*t+.13*t*sin(uT*3.1-t*4.2)*uEs; float b=.20*t*sin(uT*2.2-t*3.1); transformed.y+=a*2.6+sin(uT*5.3-t*9.)*.05*t; transformed.z+=b; float s=1.+.07*sin(uT*4.1-t*7.); transformed.y=mix(transformed.y,(transformed.y-a*2.6)*s+a*2.6,t); }`;
  function tulumGeo() { const Y = Yigin(7), n = 34; const g = torna([[.62, 0], [.66, .05], [.64, .45], [.60, .9], [.565, 1.35], [.52, 1.8], [.47, 2.3], [.42, 2.8], [.375, 3.25], [.33, 3.7], [.31, 3.75], [.24, 3.7]], n); g.rotateZ(-PI / 2); Y.ekle(g, { id: 6, renk: '#ff6f6b', uv: x => [x / .75 + .01, 0], sal: x => x / 4.1 }); const h = new THREE.TorusGeometry(.64, .07, 8, 24); h.rotateY(PI / 2); Y.ekle(h, { id: 0, renk: '#8fa6c9' }); Y.ekle(yuva(.60, .05, 1, 1, 14, 9), { id: 10, renk: '#9c3b5c', M: mat(.10, 0, 0), kalin: 0 }); return Y.bit(); }

  /* minik mavi kuşlar: çatıda, fıçıda, taşta, çitte oturur; sekip başka yere uçar. ucs (örnek başına): 0 kanat kapalı, 1 uçuyor */
  const KUS = `#include <begin_vertex>
    { if(abs(sal)>.5){ float l=abs(transformed.z)-.12, y=sign(transformed.z), a=mix(-1.32,.15+sin(uT*21.+instanceMatrix[3].x)*.95,ucs); if(l>0.){ transformed.x-=l*mix(.88,.12,ucs); transformed.y+=sin(a)*l*mix(.42,1.,ucs); transformed.z=y*(.12+cos(a)*l+(1.-ucs)*.10); } } }`;
  function kusGeo() {
    const Y = Yigin(4.5), M1 = '#74bdf7', y = (g, o) => Y.ekle(g, o);
    y(MV.supur(9, 10, t => V(K(-.34, .30, t), .30 + .16 * t * t, 0), t => .02 + .235 * Math.pow(Math.sin(PI * Math.min(.96, .04 + t * .84)), .8), t => .02 + .22 * Math.pow(Math.sin(PI * Math.min(.96, .04 + t * .84)), .8), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 12, renk: '#fff0d2', renk2: M1 }); y(yuva(.215, 1.02, 1, 1, 14, 10), { id: 0, renk: M1, M: mat(.24, .60, 0) }); y(yuva(.13, .7, .9, 1.1, 10, 8), { id: 0, renk: '#fff0d2', M: mat(.36, .54, 0), kalin: 0 });
    y(MV.supur(4, 6, t => V(.42 + t * .16, .60 - t * .02, 0), t => K(.055, .006, t), t => K(.06, .006, t), () => ({ x: V(0, 1, 0), y: V(0, 0, 1) })), { id: 11, renk: '#ffa23c', kalin: 3.5 });
    y(kalip(sekil([[0, -.07], [-.36, -.13], [-.30, 0], [-.36, .13], [0, .07]]), .05, .015, 3), { id: 7, renk: '#4b93e0', uv: (a, b) => [b * 6, -a * 2.4], M: mat(-.24, .31, 0, PI / 2, 0, 0) }); y(boru([[.20, .79, 0], [.14, .90, 0], [.05, .93, 0]], t => K(.035, .012, t), 5, 4), { id: 0, renk: M1, kalin: 3.5 });
    for (const s of [-1, 1]) { y(yuva(.058, .9, 1.15, .5, 10, 8), { id: 11, renk: '#33204d', M: mat(.345, .645, s * .165, 0, s * .6), kalin: 0 }); y(yuva(.022, 1, 1, .6, 7, 5), { id: 10, renk: '#ffffff', M: mat(.352, .672, s * .196), kalin: 0 }); y(boru([[.02, .14, s * .07], [.05, 0, s * .08]], .018, 5, 2), { id: 0, renk: '#ffa23c', kalin: 3 });
      const g = kalip(sekil([[.17, 0], [.20, .34, -.02, .62], [-.10, .56, -.10, .48], [-.20, .46, -.17, .34], [-.25, .26, -.17, 0]]), .045, .014, 6); y(g, { id: 7, renk: '#4b93e0', uv: (a, b) => [a * 5, b * 1.5], sal: s, M: s > 0 ? mat(0, .40, .10, PI / 2) : carp(mat(0, .40, -.10, PI / 2), mat(0, 0, 0, 0, 0, 0, 1, -1, 1)) }); }
    return Y.bit();
  }
  function kusKur(e, TU) { // TU: [[tünekler], ...] kuş başına
    const g = kusGeo(), n = TU.length; D.ucs = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); D.ucs.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ucs', D.ucs); const o = { hareket: KUS, vbas: '\nattribute float ucs;' };
    D.kus = new THREE.InstancedMesh(g, boyaM(o), n); const k = new THREE.InstancedMesh(MV.sadeGeo(g, .4), cizgiM(4.5, o), n); k.instanceMatrix = D.kus.instanceMatrix; D.kus.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.kus.frustumCulled = k.frustumCulled = false; e(D.kus); e(k);
    D.K = TU.map((T, i) => ({ T, i: 0, a: T[0], b: T[0], q: 1, sure: 1, bek: 3 + i * 2.6, yon: 1, hy: 1, sek: 9, no: i, say: i }));
  }
  function kusYur(dt, t) {
    for (const k of D.K) {
      if (k.q < 1) { k.q = Math.min(1, k.q + dt / k.sure); if (k.q >= 1) { k.bek = 4.5 + 3.5 * Math.abs(Math.sin(++k.say * 2.3)); k.sek = 0; } }
      else if ((k.bek -= dt) <= 0) { k.i = (k.i + 1) % k.T.length; k.a = k.b; k.b = k.T[k.i]; k.q = 0; k.sure = 1.1 + Math.abs(k.a.x - k.b.x) * .13; k.hy = k.b.x > k.a.x ? 1 : -1; }
      k.sek += dt; k.yon += (k.hy - k.yon) * (1 - Math.exp(-9 * dt)); const q = k.q * k.q * (3 - 2 * k.q), ha = k.q < 1 ? 1 : 0, u = D.ucs.array; u[k.no] += ((k.q > .93 ? 0 : ha) - u[k.no]) * (1 - Math.exp(-16 * dt));
      const s3 = t * .55 + k.no * 2, bakis = ha ? 0 : .55 * Math.sign(Math.sin(s3)) * yum(.2, .5, Math.abs(Math.sin(s3))), hop = ha ? 0 : Math.max(0, Math.sin(k.sek * 9)) * (k.sek < 1.05 ? .10 : 0) + (Math.sin(t * .8 + k.no * 3) > .93 ? Math.abs(Math.sin(t * 9)) * .09 : 0), nef = ha ? 0 : .025 * Math.sin(t * 3.1 + k.no);
      _p.set(K(k.a.x, k.b.x, q), K(k.a.y, k.b.y, q) + Math.sin(PI * q) * (ha ? 1.7 : 0) + hop, K(k.a.z, k.b.z, q)); _e.set(0, (1 - k.yon) * PI / 2 - .35 * k.yon + bakis, ha ? .45 * Math.cos(PI * q) : .06 * Math.sin(t * 2.3 + k.no)); _q.setFromEuler(_e); _s.set(1.15 * (1 - nef), 1.15 * (1 + nef), 1.15); _m.compose(_p, _q, _s); D.kus.setMatrixAt(k.no, _m);
    } D.kus.instanceMatrix.needsUpdate = true; D.ucs.needsUpdate = true;
  }

  /* uçurtma: kuyruk düğüm düğüm izler; ağ her kare yerinde güncellenir (yeni nesne yok) */
  const KD = 13; let U_ = null;
  function ucurtmaKur() {
    const o = new THREE.Group(), Y = Yigin(8), R = ['#ff7d8f', '#ffd45e', '#6fd0ee', '#a98bff'], k = [[0, 1.75], [1.25, .45], [0, -1.75], [-1.25, .45]];
    for (let i = 0; i < 4; i++) { const a = k[i], b = k[(i + 1) % 4], s = new THREE.Shape(); s.moveTo(0, .45); s.lineTo(a[0], a[1]); s.lineTo(b[0], b[1]); s.lineTo(0, .45); const g = kalip(s, .10, .02, 2), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, p.getZ(j) - .16 * Math.abs(p.getX(j))); g.computeVertexNormals(); Y.ekle(g, { id: 9, renk: R[i], uv: (x, y) => [x, .5 + (x * .3 + y * .35)], kalin: 6 }); }
    Y.ekle(kalip(yildizS(.42, .2), .1, .03, 3), { id: 11, renk: '#ffffff', M: mat(0, .45, .10), kalin: 6 }); const g = Y.bit(); o.add(agla(g)); o.name = 'ucurtma';
    const F = Yigin(5), kur = ['#ff8fb4', '#ffd45e', '#7fd8f0', '#b79bff', '#9be07a']; // fiyonklar tek ağ (örnekli)
    for (const s of [-1, 1]) F.ekle(kalip(sekil([[0, 0], [s * .30, .30, s * .46, .22], [s * .50, 0, s * .46, -.22], [s * .30, -.28, 0, 0]]), .10, .03, 5), { id: 9, renk: '#ffffff', uv: (x, y) => [x, .5 + y * 2] }); F.ekle(yuva(.10, 1, 1, .9, 8, 6), { id: 0, renk: '#ffffff' });
    const fg = F.bit(), n = 5, fi = new THREE.InstancedMesh(fg, BM, n), fk = new THREE.InstancedMesh(fg, CM, n); fk.instanceMatrix = fi.instanceMatrix; for (let i = 0; i < n; i++) fi.setColorAt(i, new THREE.Color(kur[i])); fi.frustumCulled = fk.frustumCulled = false; fi.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const N = 26, ig = new THREE.BufferGeometry(), ip = new THREE.BufferAttribute(new Float32Array((KD * 2 + N * 2) * 3), 3); ip.setUsage(THREE.DynamicDrawUsage); ig.setAttribute('position', ip); const I = []; for (const [b, m] of [[0, KD], [KD * 2, N]]) for (let i = 0; i < m - 1; i++) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } ig.setIndex(I); const ip2 = new THREE.Mesh(ig, new THREE.MeshBasicMaterial({ color: '#6d5a94', side: THREE.DoubleSide })); ip2.frustumCulled = false;
    const M = []; for (let i = 0; i < KD; i++) M.push({ x: 10, y: 14 - i * .4, vx: 0, vy: 0 }); return { o, fi, fk, ip: ip2, ig, N, M, x: 12, y: 15, ro: 0 };
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  function ucurtmaYur(dt, t) {
    const u = U_, z = -13, hx = 14.4 + 1.9 * Math.sin(t * .31) + .5 * Math.sin(t * .83), hy = 17.0 + 1.1 * Math.sin(t * .47 + 1) + .35 * Math.sin(t * 1.3) + (uEs.value - 1) * .8, k = 1 - Math.exp(-3 * dt), ex = u.x; u.x += (hx - u.x) * k; u.y += (hy - u.y) * k; const vx = dt > 0 ? (u.x - ex) / dt : 0;
    u.ro = K(u.ro, -.26 - vx * .16 + .10 * Math.sin(t * 1.9), k); const o = u.o; o.position.set(u.x, u.y, z); o.rotation.set(-.16 + .06 * Math.sin(t * 1.5), .22 + .10 * Math.sin(t * 1.1), u.ro); const c = Math.cos(u.ro), s = Math.sin(u.ro); let ax = u.x + s * 1.75, ay = u.y - c * 1.75;
    const M = u.M, P = u.ig.attributes.position.array, L = .42; M[0].x = ax; M[0].y = ay; if (dt > .0) for (let i = 1; i < KD; i++) { const a = M[i - 1], b = M[i]; b.vx += (2.2 * uEs.value + 2.2 * Math.sin(t * 2.6 - i * .55)) * dt; b.vy -= (3.2 - 1.2 * Math.sin(t * 2.1 - i * .7)) * dt; b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.6 * dt; let x = b.x + b.vx * dt, y = b.y + b.vy * dt; const dx = x - a.x, dy = y - a.y, l = Math.hypot(dx, dy) || 1; x = a.x + dx / l * L; y = a.y + dy / l * L; b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt; b.x = x; b.y = y; }
    const serit = (b, i, x, y, nx, ny, w, zz) => { const j = (b + i * 2) * 3, l = Math.hypot(nx, ny) || 1; P[j] = x - ny / l * w; P[j + 1] = y + nx / l * w; P[j + 2] = zz; P[j + 3] = x + ny / l * w; P[j + 4] = y - nx / l * w; P[j + 5] = zz; };
    for (let i = 0; i < KD; i++) { const a = M[Math.max(0, i - 1)], b = M[Math.min(KD - 1, i + 1)]; serit(0, i, M[i].x, M[i].y, b.x - a.x, b.y - a.y, .035, z); }
    const by = D.ip; for (let i = 0; i < u.N; i++) { const q = i / (u.N - 1), sark = Math.sin(PI * q) * 1.5; serit(KD * 2, i, K(u.x + s * -.2, by.x, q), K(u.y + .1, by.y, q) - sark, by.x - u.x, by.y - u.y - Math.cos(PI * q) * 4, .022, K(z + .1, by.z, q)); } u.ig.attributes.position.needsUpdate = true;
    for (let i = 0; i < 5; i++) { const j = 2 + i * 2.3 | 0, a = M[j - 1], b = M[Math.min(KD - 1, j + 1)]; _e.set(0, .4 * Math.sin(t * 2 + i), Math.atan2(b.y - a.y, b.x - a.x) + PI / 2); _q.setFromEuler(_e); _p.set(M[j].x, M[j].y, z + .06); _s.setScalar(1.05 - i * .07); _m.compose(_p, _q, _s); u.fi.setMatrixAt(i, _m); } u.fi.instanceMatrix.needsUpdate = true;
  }
  /* uçuşan karahindiba tüyleri ve taç yaprakları */
  function ucusan() {
    const n = 34, P = [], A = [], I = [], r = MV.rasgele(9); for (let i = 0; i < n; i++) { const a = [r(), r(), r(), i % 3 ? 1 : 0], b = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { P.push(x, y, 0); A.push(...a); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT, uOrtam: MV.ortam }, vertexShader: `attribute vec4 a; varying vec2 vU; varying vec4 vA; uniform float uT; void main(){ vU=position.xy; vA=a; float h=.9+.7*a.x, x=mod(a.x*62.+uT*h*1.3,62.)-14., y=.9+a.y*11.+sin(uT*.7+a.z*20.)*.9, z=-9.+a.z*7.; float q=uT*(.5+a.y)+a.z*9.; q=a.w>.5?q:.35*sin(q); vec2 k=position.xy*(a.w>.5?vec2(.15,.15*(.45+.55*abs(sin(q*1.3)))):vec2(.30)); k=mat2(cos(q),sin(q),-sin(q),cos(q))*k; gl_Position=projectionMatrix*modelViewMatrix*vec4(vec3(x,y,z)+vec3(k,0.),1.); }`,
      fragmentShader: `varying vec2 vU; varying vec4 vA; uniform vec3 uOrtam; ${MV.GLSL} void main(){ vec2 q=vU; vec3 c; float a; if(vA.w>.5){ float e=length(q*vec2(1.,1.+.35*q.x))-.72; vec3 t=vA.y<.5?R(255.,170.,204.):R(255.,240.,250.); c=mix(R(150.,84.,140.),mix(t*.86,t,ks(0.,q.y+q.x*.4)),1.-ks(-.20,e)); a=1.-ks(0.,e); }
        else { float an=atan(q.x,q.y-.05), r=length(q-vec2(0.,.05)); float s=1.-ks(.30,abs(fract(an*1.91+.5)-.5)*r*2.4+.10); a=step(-1.25,an)*step(an,1.25)*(1.-ks(.92,r))*max(s*.85,ks(.80,r)*.9)+(1.-ks(.05,abs(q.x)))*step(q.y,.05)*step(-.75,q.y); float to=1.-ks(.0,length((q+vec2(0.,.8))*vec2(1.5,1.))-.17); c=mix(vec3(1.),R(140.,96.,90.),to); a=clamp(max(a,to),0.,1.); }
        gl_FragColor=vec4(c*uOrtam,a*.95); if(a<.01) discard;
        #include <colorspace_fragment>
      }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return o;
  }

  /* ---------- kuruluş ---------- */
  const OKUL = [9.4, -17.5], AGAC = [[-18.6, -6.8, 1.45, 0], [-14.2, -10.5, 1.5, 1], [-12.4, -17, 1.2, 2], [-24, -9, 1.6, 0], [35.5, -10, 1.45, 1], [40.5, -7.5, 1.65, 0], [45.5, -12, 1.5, 2], [-11, -19, 1.3, 1], [21.5, -20, 1.0, 0], [32, -21, 1.1, 2]];
  async function kur(ctx) {
    grup = new THREE.Group(); grup.name = 'yer_cayir'; BM = boyaM(); CM = cizgiM(8); D = { dokular: [], zaman: 0, ruzgar: 1, ek: 0 }; const nefes = MV.nefes, e = o => { grup.add(o); return o; };
    e(gok()); e(daglar()); await nefes(); e(bulutlar()); await nefes();
    const tepeM = (o, p) => { const m = boyaM({ desen: TARLA(o, p), renkli: false, yum: .14 }); return m; };
    [[tepe2, -80, 112, 64 + COK * 50, aralik(-46, -72, 9 + COK * 12), tepeM('.62', '.50')], [tepe1, -52, 84, 64 + COK * 56, aralik(-28, -52, 10 + COK * 14), tepeM('.86', '.28')]].forEach(([f, a, b, n, Z, m]) => { const g = araziGeo(f, a, b, n, Z); MV.yumusakN(g); g.setAttribute('ck', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(.6), 1)); e(new THREE.Mesh(g, m)); const k = e(new THREE.Mesh(g, CM)); k.name = 'cizgi'; }); await nefes();
    const Y = Yigin(8), YA = Yigin(8), YT = Yigin(8), r = MV.rasgele(12), OY = zemin(OKUL[0], OKUL[1] + 2.5) - .12; okul(Y, mat(OKUL[0], OY, OKUL[1], 0, -.10, 0, .92)); await nefes();
    for (const [x, z, s, k] of AGAC) { agac(YA, x, zemin(x, z) - .1, z, s, r, 0, k === 1 ? '#a8736a' : '#b07a50', z < -14, k || (x > 0 && z > -9 ? 3 : 0)); await nefes(); }
    /* uzak tepelerdeki koru: iri yapraklı küçük ağaçlar */
    for (const [x, z, s, k] of [[-22, -40, 1.5, 0], [-17.5, -41, 1.25, 2], [-6, -42, 1.3, 0], [43, -41, 1.4, 2], [48, -40, 1.6, 0]]) { agac(YA, x, tepe1(x, z) - .1, z, s, r, 0, '#a87e6a', true, k); await nefes(); }
    /* çit: uçuş alanının ardında alçak, yuvarlak başlı kazıklar */
    for (let i = 0; i < 15; i++) { const x = 15.2 + i * 1.75, z = -9.6 + .5 * Math.sin(i * .5), y = zemin(x, z), y2 = zemin(x + 1.75, -9.6 + .5 * Math.sin((i + 1) * .5)); Y.ekle(kutu(.30, 1.25, .24, .09), { id: 2, renk: '#f6e3c4', uv: (a, b) => [a * 1.2 + .5, b], M: mat(x, y + .5, z, 0, 0, (r() - .5) * .12), kalin: 6 }); if (i < 14) for (const h of [.35, .80]) Y.ekle(kutu(1.95, .17, .12, .05), { id: 2, renk: '#ecd3ad', uv: (a, b) => [b * 2 + .5, a], M: mat(x + .87, (y + y2) / 2 + h, z + .05, 0, 0, Math.atan2(y2 - y, 1.75) + (r() - .5) * .05), kalin: 6 }); }
    /* yuvarlak taşlar: sapan meydanının ve yolun kıyısı */
    for (const [x, z, s] of [[-4.9, .5, .42], [-4.5, -1.2, .33], [-3.3, -2.2, .38], [3.0, -1.4, .36], [3.35, -.2, .28], [2.6, 1.9, .30], [-4.0, 2.1, .34], [3.4, -8.2, .4], [7.0, -8.6, .3], [33.5, -4, .6], [34.4, -3.4, .36]]) { const g = new THREE.SphereGeometry(1, 11 + COK * 5, 7 + COK * 3), p = g.attributes.position; g.scale(1.25, .78, 1); for (let i = 0; i < p.count; i++) { const k = 1 + .10 * Math.sin(p.getX(i) * 4 + x) * Math.cos(p.getZ(i) * 3 + z); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } MV.yumusakN(g); { const N = g.attributes.normal; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i) / 1.56, p.getY(i) / .61, p.getZ(i)) || 1; N.setXYZ(i, p.getX(i) / 1.56 / l, p.getY(i) / .61 / l, p.getZ(i) / l); } } YT.ekle(g, { id: 0, renk: '#b9b3cf', renk2: '#e2dff0', M: mat(x, zemin(x, z) + s * .28, z, 0, x, 0, s), kalin: 6 }); }
    /* direkler: rüzgâr tulumu ve fırıldaklar, kule–hangar arası flama ipi */
    const TX = 14.0, TZ = -11.4, TH = 7.8; Y.ekle(boru([[TX, -.1, TZ], [TX + .05, TH * .5, TZ], [TX, TH, TZ]], t => K(.15, .10, t), 8, 5), { id: 6, renk: '#9fb4dc', uv: (x, y) => [y / 1.2, 0], kalin: 7 }); Y.ekle(yuva(.2), { id: 11, renk: '#ffd05a', M: mat(TX, TH + .12, TZ), kalin: 6 }); Y.ekle(yuva(.6, 1, .5, 1, 14, 8), { id: 4, renk: '#c9c0d6', uv: (x, y, z, u, v) => [u * 8, v * 5], M: mat(TX, .02, TZ), kalin: 6 });
    const FI = [[-9.6, -4.4, 2.2], [-12.8, -4.2, 1.8], [46.5, -5.6, 2.3], [49.5, -5.0, 1.8]]; for (const [x, z, h] of FI) Y.ekle(boru([[x, zemin(x, z) - .1, z], [x + .04, zemin(x, z) + h * .5, z], [x, zemin(x, z) + h, z]], .05, 6, 4), { id: 6, renk: '#ffb46a', uv: (a, b) => [b * 3, 0], kalin: 5 });
    { const RF = ['#ff8fb4', '#ffd45e', '#7fd8f0', '#b79bff', '#9be07a'], OM = mat(OKUL[0], OY, OKUL[1], 0, -.10, 0, .92), ipli = (N, ad, b, sark) => { const e2 = new THREE.CatmullRomCurve3(N.map(a => V(...a))), Q = []; for (let i = 0; i <= ad; i++) { const p = e2.getPointAt(i / ad); p.y -= Math.sin(PI * i / ad) * sark; Q.push([p.x, p.y, p.z]); if (i > 0 && i < ad) Y.ekle(kalip(sekil([[-.24, 0], [.24, 0], [.05, -.55], [0, -.6, -.05, -.55]]), .05, .015, 3), { id: 9, renk: RF[i % 5], uv: (x, y) => [x, y + .8], M: carp(OM, mat(p.x, p.y, p.z + .02, 0, 0, 0, b)), sal: (x, y) => -y * .25, kalin: 5 }); } Y.ekle(boru(Q, .025, 5, 20), { id: 0, renk: '#8a6a9a', M: OM, kalin: 3 }); };
      ipli([[-4.35, 2.58, 3.32], [-3.35, 3.1, 3.32], [-2.55, 3.98, 3.32], [-1.4, 5.1, 3.32], [0, 5.56, 3.32], [1.4, 5.1, 3.32], [2.55, 3.98, 3.32], [3.35, 3.1, 3.32], [4.35, 2.58, 3.32]], 16, .72, 0); ipli([[-3.3, 7.75, 1.9], [-1.6, 6.8, 2.6], [0, 6.42, 3.1]], 6, .85, .45); }
    await nefes(); for (const [y, o] of [[Y, .50], [YA, .36], [YT, 0]]) { const g = y.bit(); e(new THREE.Mesh(g, BM)).name = 'sus'; e(new THREE.Mesh(o ? MV.sadeGeo(g, o) : g, CM)).name = 'cizgi'; await nefes(); } await nefes();
    /* yer */
    const G = AGAC.map(([x, z, s]) => [x, z, 1.9 * s, 1.0 * s, 1.5 * s]).concat([[OKUL[0] + 1.6, OKUL[1] + 1.2, 6.2, 3.2, 0], [OKUL[0] - 3.4, OKUL[1] + .9, 2.8, 2, 0], [TX, TZ, .8, .4, .6], [OKUL[0] + 8, OKUL[1] + 2.6, 2.4, 1.1, 0]], FI.map(([x, z]) => [x, z, .4, .2, .3])), H = yerHaritasi(G); D.dokular.push(H);
    const zg = araziGeo(zemin, -46, 78, 60 + COK * 64, aralik(48, 8, 3).concat(aralik(4, -6, 3 + COK * 5), aralik(-7.5, -31, 14 + COK * 14))); MV.yumusakN(zg); zg.setAttribute('ck', new THREE.Float32BufferAttribute(new Float32Array(zg.attributes.position.count).fill(.2), 1)); e(new THREE.Mesh(zg, zeminMat(H))).name = 'zemin'; e(new THREE.Mesh(zg, CM)).name = 'cizgi'; await nefes();
    /* otlar, çiçekler. Karakterlerin durduğu x -6..13 arasında önde (z>0) yalnız yerde minik papatyalar; uzun olanlar z>=6 ve kısa. Kule önü sakin. */
    const BA = [], BO = [], BB = [.62, .45, .5, .5, .76, .78, .78, .82, .82, .92, .92, .76, .74, .28, .26, .76], // resmin içindeki boyu
      ko = (x, z, k, s) => { if (x > 21 && x < 51 && z > (x > 28 ? 3 : 6) && z < 14 && k !== 3) { k = k & 1 ? 13 : 14; s = Math.min(s, .5); } if (z > 0 && x > -8 && x < 51) { /* ön süs, kameradan bakınca oyun yerinin zemin çizgisini aşmaz: ayakları, yüzleri örtmez */ const en = (x < 13 ? .092 : x < 26 ? .11 : .07) * z / 1.6; /* x>26: kavuşma yeri, düğmelerin altı kısa kalsın */ if (BB[k] * s > en) { if (en / BB[k] < .42) k = r() < .5 ? 14 : 13; s = Math.min(s, en / BB[k]); if (s < .3) return; } } (z > 0 ? BO : BA).push([x, zemin(x, z), z, k, s, r() < .5 ? -1 : 1, .94 + .10 * r()]); }, oyn = x => x > -7 && x < 13.5, kul = x => x > 11 && x < 38.5;
    const bos = (x, z) => { const a = (x + .9) / 4.6, b = (z - .1) / 2.9; if (a * a + b * b < 1) return 0; if (z > -3 && z < 1.4) return 0; if (z > -7 && z < 0 && x > -9.4 && x < 11.6) return 0; /* ördeklerin yolu */ if (kul(x) && z > -4.5 && z < 5.5) return 0; if (oyn(x) && z > 0 && z < 6) return 0; const yx = K(-.5, 8.8, yum(-3, -13, z)); if (z < -2 && z > -14.5 && Math.abs(x - yx) < 2.0) return 0; if (z < -13.5 && x > 1 && x < 20) return 0; return 1; };
    for (let i = 0; i < 330; i++) { const on = i < 170, x = -24 + 78 * r(), z = on ? 1.6 + 14 * Math.pow(r(), .85) : -3.6 - 17 * r(); if (!bos(x, z)) continue; const kis2 = on && (oyn(x) || kul(x)); ko(x, z, kis2 ? [14, 1, 14, 3][i % 4] : [0, 1, 2, 14, 3, 0][i % 6], (on ? .62 : .60) * (.8 + .45 * r()) * (kis2 ? 1.05 : 1.15)); }
    for (let i = 0; i < 16; i++) { const x = -6.5 + 20 * (i + r()) / 16; ko(x, 1.7 + 2.6 * r(), i % 3 ? 14 : 13, .42 + .14 * r()); }
    const obek = [[-9.5, 3.6, 7, 4, 6], [-13.5, 4.6, 8, 9, 5], [-18, 5.5, 7, 6, 12], [-6, 9, 6, 11, 4], [1.5, 8.2, 5, 13, 5], [6.5, 9.2, 6, 5, 11], [11.5, 8, 4, 13, 4], [17, 10.5, 5, 4, 11], [24, 10, 4, 13, 5], [30, 9.5, 5, 7, 4], [36, 8.4, 7, 8, 4], [42, 5, 8, 10, 7], [44, 4.5, 7, 6, 15], [48, 8, 7, 9, 11], [-9.8, -4.6, 5, 15, 4], [-14, -5.5, 6, 7, 11], [3.6, -10.5, 5, 9, 10], [-2.8, -8.6, 6, 6, 4], [11.4, -7.4, 5, 10, 5], [13.6, -11.6, 4, 8, 4], [21, -12, 4, 11, 4], [28.5, -12.5, 5, 9, 10], [35.6, -4.6, 6, 12, 4], [41, -5, 6, 5, 9], [-20, -6, 5, 12, 15]];
    obek.forEach(([x, z, n, a, b]) => { for (let i = 0; i < n; i++) { const q = i * 2.4 + r(), d = Math.sqrt((i + .4) / n) * 2.3, px = x + Math.cos(q) * d * 1.25, pz = z + Math.sin(q) * d * .5; if (!bos(px, pz)) continue; const on = pz > 0 && (oyn(px) || kul(px)); ko(px, pz, i % 3 === 2 ? b : a, (.74 + .30 * r()) * (on ? 1.02 : 1.05) * (pz < -7 ? .9 : 1)); } }); // her öbekte bir baskın çiçek
    /* dik ekranda görünen en ön: iri öbekler (yatayda kadrajın altında kalır) */
    for (let i = 0; i < 26; i++) { const x = -20 + 72 * ((i * .618) % 1), z = 18 + 22 * ((i + r()) / 26); for (let j = 0; j < 4; j++) ko(x + (r() - .5) * 3.4, z + (r() - .5) * 1.6, j ? [4, 6, 9, 7, 5, 11, 8, 10][i % 8] : [0, 1, 3][i % 3], 1.15 + .4 * r()); }
    const bd = bitkiDoku(); D.dokular.push(bd); await nefes(); const td = tacDoku(); D.dokular.push(td); e(tacAg(td)); await nefes(); e(bitkiAg(BA, bd, -10)); e(bitkiAg(BO, bd, 6)); await nefes();
    /* canlılar */
    const tm = boyaM({ hareket: TUL }), tk = cizgiM(7, { hareket: TUL }), tg = tulumGeo(); D.tulum = e(new THREE.Group()); D.tulum.position.set(TX + .1, TH - .65, TZ); D.tulum.add(new THREE.Mesh(tg, tm), new THREE.Mesh(MV.sadeGeo(tg, .5), tk)); D.tulum.scale.setScalar(1.05); await nefes();
    const fg = firildakGeo(); D.fir = new THREE.InstancedMesh(fg, BM, FI.length); const fk = new THREE.InstancedMesh(MV.sadeGeo(fg, .5), CM, FI.length); fk.instanceMatrix = D.fir.instanceMatrix; D.fir.frustumCulled = fk.frustumCulled = false; D.FI = FI.map(([x, z, h], i) => ({ x, y: zemin(x, z) + h, z: z + .16, a: i, s: 1.15 - .1 * (i % 2) })); e(D.fir); e(fk);
    const bg = balonGeo(); D.balon = e(agla(bg)); D.balon.scale.setScalar(1.25);
    const og = ordekGeo(), om = boyaM({ hareket: ORDEK }), ok = cizgiM(4.5, { hareket: ORDEK }); D.ordek = new THREE.InstancedMesh(og, om, 4); const ok2 = new THREE.InstancedMesh(MV.sadeGeo(og, .45), ok, 4); ok2.instanceMatrix = D.ordek.instanceMatrix; D.ordek.frustumCulled = ok2.frustumCulled = false; e(D.ordek); e(ok2); D.O = [0, 1, 2, 3].map(i => ({ x: 7.6 - (i ? .55 + i * 1.02 : 0), v: 0, zip: 0, zv: 0, faz: i * 1.7 })); D.oy = 1; D.odur = 0; D.osay = 3;
    D.ip = V(OKUL[0] - 5.0, OY + 7.5, OKUL[1] + 2.6); U_ = ucurtmaKur(); e(U_.o); e(U_.fi); e(U_.fk); e(U_.ip); for (let i = 0; i < 90; i++) ucurtmaYur(1 / 30, i / 30);
    { const P = (x, y, z) => ({ x, y, z }), ci = i => { const x = 15.2 + i * 1.75, z = -9.6 + .5 * Math.sin(i * .5); return P(x, zemin(x, z) + 1.10, z); }; // tünekler
      kusKur(e, [[P(OKUL[0] + .3, OY + 5.98, OKUL[1] + 2.4), P(3.4, zemin(3.4, -8.2) + .40, -8.2), P(OKUL[0] + 5.0, OY + 1.08, OKUL[1] + 2.0)], [P(7.0, zemin(7, -8.6) + .30, -8.6), P(OKUL[0] + 4.1, OY + 1.58, OKUL[1] + 2.0), P(OKUL[0] - 1.7, OY + 4.88, OKUL[1] + 2.6)], [ci(10), ci(12), ci(9)]]); }
    e(ucusan()); grup.traverse(o => { if (o !== grup && !o.isInstancedMesh && o.parent === grup && (o.name === 'sus' || o.name === 'cizgi' || o.name === 'bitki' || o.name === 'zemin')) o.matrixAutoUpdate = false; }); D.fir.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.ordek.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (!olaylar) { olaylar = true; MV.on('birak', () => { if (D) D.ek = 1; }); const sevin = () => { if (D && D.O) D.O.forEach((o, i) => o.bek = .12 * i + .05); if (D && D.K) D.K.forEach((k, i) => { if (k.q >= 1) k.bek = Math.min(k.bek, .1 + .2 * i); }); }; MV.on('kurtuldu', () => { sevin(); if (D) D.ek = 1.2; }); MV.on('pop', sevin); }
    guncelle(0, 0); return grup;
  }
  function guncelle(dt, t) {
    if (!D || !D.K) return; uT.value = t; D.ek *= Math.exp(-dt * .9); uEs.value = 1 + .18 * Math.sin(t * .37) + .12 * Math.sin(t * .9 + 1) + D.ek * .45; const es = uEs.value;
    D.tulum.rotation.y = -.22 + .22 * Math.sin(t * .43); ucurtmaYur(Math.min(dt, .034), t); kusYur(dt, t);
    for (let i = 0; i < D.FI.length; i++) { const f = D.FI[i]; f.a -= dt * (2.2 + .6 * Math.sin(t * .6 + i)) * es * es; _e.set(0, .25, f.a); _q.setFromEuler(_e); _p.set(f.x, f.y, f.z); _s.setScalar(f.s); _m.compose(_p, _q, _s); D.fir.setMatrixAt(i, _m); } D.fir.instanceMatrix.needsUpdate = true;
    D.balon.position.set(34 + 5 * Math.sin(t * .035), 27 + 1.0 * Math.sin(t * .22), -56); D.balon.rotation.set(0, t * .06, .035 * Math.sin(t * .5));
    /* ördek ailesi: gezinir, durur, dinlenir; kurtuluşta sırayla zıplar. Kule alanının önüne girmez (x -9..11) */
    const O = D.O; if (D.odur > 0) { D.odur -= dt; if (D.odur <= 0 && (O[0].x > 10.6 || O[0].x < -8.6)) D.oy = O[0].x > 0 ? -1 : 1; } else if ((D.osay -= dt) < 0 || (D.oy > 0 ? O[0].x > 10.8 : O[0].x < -8.8)) { D.odur = 2.4 + 1.5 * Math.abs(Math.sin(t)); D.osay = 5 + 3 * Math.abs(Math.sin(t * 1.7)); }
    for (let i = 0; i < 4; i++) {
      const o = O[i], h = i ? O[0].x - D.oy * (.55 + i * 1.02) : 0, hv = i ? sik((h - o.x) * 2.2, -2.0, 2.0) : D.odur > 0 ? 0 : D.oy * .85; o.v += (hv - o.v) * (1 - Math.exp(-6 * dt)); if (Math.abs(o.v) < .02) o.v = 0; o.x += o.v * dt; if (o.v) o.yon = K(o.yon ?? 1, o.v > 0 ? 1 : -1, 1 - Math.exp(-7 * dt)); const yon = o.yon ?? 1;
      if (o.bek > 0 && (o.bek -= dt) <= 0) o.zv = 4.2; o.zv -= 13 * dt; o.zip += o.zv * dt; if (o.zip <= 0) { o.zip = 0; if (o.zv < 0) o.zv = 0; }
      const f = o.x * 3.2 * 1, yur = Math.min(1, Math.abs(o.v)), z = -5.9 + .35 * Math.sin(o.x * .35), nef = .02 * Math.sin(t * 2.4 + o.faz), s = i ? .62 : 1.12; _e.set(.10 * Math.sin(f) * yur, (1 - yon) * PI / 2 - .30 * yon, .04 * Math.sin(t * 1.3 + o.faz) * (1 - yur)); _q.setFromEuler(_e); _p.set(o.x, zemin(o.x, z) + o.zip, z); _s.set(s * (1 - nef * .5), s * (1 + nef + (o.zip > 0 ? .06 : 0)), s); _m.compose(_p, _q, _s); D.ordek.setMatrixAt(i, _m);
    } D.ordek.instanceMatrix.needsUpdate = true;
  }
  function birak() {
    if (!grup) return; const L = new Set(); if (grup.parent) grup.parent.remove(grup); grup.traverse(o => { if (o.geometry) L.add(o.geometry); if (o.material) { L.add(o.material); const u = o.material.uniforms; if (u && u.uD) L.add(u.uD.value); } if (o.isInstancedMesh) L.add(o); }); D.dokular.forEach(d => L.add(d)); L.forEach(o => { o.dispose(); const i = MV.boyalar.indexOf(o); if (i >= 0) MV.boyalar.splice(i, 1); }); grup = null; D = null; U_ = null;
  }
  (MV.yer = MV.yer || {}).cayir = { kur, guncelle, birak, isik: { ortam: '#ffffff', golge: ['#3f7a52', .36], pus: '#c4e2f6' }, zemin };
})();
