/* Dünya 12: MASAL (son dünya). Şafakta büyülü bahçe: ışıldayan göl, gölün ortasında sivri kuleli kristal-altın şato, taş köprü ve gül kameriyesi, gökkuşağı, dev çiçekler, süzülen ışık tohumları, taçlı kuğular, kelebekler.
   Oyun yeri: altıgen taşlı düz avlu (y=0). Kule alanının (x 13–30) arkası göl ve soluk tepeler: sakin. Sahibi: yer_masal ajanı.
   MV.yer.masal = { kur(ctx) → grup, guncelle(dt, t), isik, birak(), sevin(güç) }. Kurtarmada (ve sevin ile) şatonun pencereleri, kristalleri ve ışık huzmeleri parlar.
   Şato x=30, z=-84'te: nişan kadrajında sapanla kulenin arasına düşer. Güneş, huzmeler ve gökkuşağı her kamerada şatonun arkasında kalır (gökyüzü boyası şatonun yerini kameradan hesaplar). Çizim sırası -100..-10. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), kar = (a, b, t) => a + (b - a) * t, rgb = s => { const n = parseInt(s, 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }, L3 = s => new THREE.Color('#' + s);
  const u = { uT: { value: 0 }, uZ: { value: 0 }, uSev: { value: 0 } };
  let grup = null, atik = [], sev = 0, atlas = null, satoPus = null;
  const SX = 30, SZ = -84, SY = 2.2, SO = 1.10;                       // şatonun yeri ve ölçeği
  const GZ0 = -9, GZ1 = -122, golY = z => -1.05 + (-14 - z) * .052;   // göl yüzeyi uzağa doğru hafif yükselir: alçak kamerada da geniş görünür
  /* şatonun kuleleri: [x, z, yarıçap, gövde, külah, renk] (şatonun kendi ölçüsünde); göldeki yansıma da bunu okur */
  const KULE = [[0, -2.2, 2.05, 18.5, 14.5, 0], [-2.7, -3.4, .92, 19.0, 8.6, 1], [2.8, -3.4, .92, 17.4, 8.2, 2], [-4.4, -.8, 1.35, 12.6, 9.6, 2], [4.5, -.8, 1.35, 13.4, 9.8, 1], [-7.3, -.4, 1.12, 8.8, 7.6, 0], [7.4, -.4, 1.12, 8.0, 7.4, 0], [-10.0, .2, 1.20, 4.6, 6.0, 1], [10.2, .2, 1.20, 4.2, 5.8, 2]];

  /* ---------- gökyüzü: her bakış, uzak bir düzlemde dünya noktasına çevrilir ---------- */
  function gokyuzu() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: u.uT, uSev: u.uSev, uTers: { value: new THREE.Matrix4() }, uK: { value: V(0, 0, 0) }, uG: { value: V(0, 0, 0) } }, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'uniform mat4 uTers; varying vec3 vD; void main(){ vec4 a=uTers*vec4(position.xy,1.,1.); vec4 b=uTers*vec4(position.xy,-1.,1.); vD=a.xyz/a.w-b.xyz/b.w; gl_Position=vec4(position.xy,.9999,1.); }',
      fragmentShader: `precision highp float; varying vec3 vD; uniform float uT,uSev; uniform vec3 uK,uG;
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return gr(p)*.55+gr(p*2.1+7.)*.29+gr(p*4.3+3.)*.16; }
      void main(){
        vec2 w=uK.xy+vD.xy/max(-vD.z,1e-3)*(uK.z+170.); float y=w.y;
        vec3 c=mix(vec3(1.,.86,.68),vec3(1.,.79,.77),smoothstep(6.,30.,y)); c=mix(c,vec3(.95,.72,.88),smoothstep(24.,46.,y)); c=mix(c,vec3(.76,.68,.96),smoothstep(40.,68.,y)); c=mix(c,vec3(.54,.58,.93),smoothstep(62.,104.,y)); c=mix(c,vec3(.36,.42,.82),smoothstep(100.,180.,y));
        vec2 d=w-uG.xy; float r=length(d), a=atan(d.x,d.y);
        float is=.5+.5*sin(a*15.+.7*sin(a*6.)+uT*.05); is=smoothstep(.40,.64,is)*smoothstep(8.,26.,r)*exp(-r*.017); c+=vec3(1.,.82,.55)*is*(.17+.30*uSev);
        c=mix(c,vec3(1.,.95,.76),exp(-r*r*.00115)*(.80+.2*uSev)); c=mix(c,vec3(1.,.99,.90),exp(-r*r*.0052)*.7);
        /* gökkuşağı: şatonun üstünden kocaman kemer */
        { vec2 k=w-vec2(uG.x+16.,-14.); float q=(length(k)-83.)/9.5; float f=q*6., i=floor(f); vec3 g=i<1.?vec3(.80,.70,1.):i<2.?vec3(.62,.84,1.):i<3.?vec3(.68,.95,.76):i<4.?vec3(1.,.95,.62):i<5.?vec3(1.,.80,.60):vec3(1.,.64,.70); float fr=fract(f); g=mix(g,min(g*1.08+.05,1.),1.-smoothstep(.30,.36,fr));
          float w2=fwidth(q)+.01, m=smoothstep(-w2,w2,q)*(1.-smoothstep(1.-w2,1.+w2,q)); m*=smoothstep(4.,40.,y)*(1.-.55*smoothstep(10.,80.,k.x)); c=mix(c,g,m*(.62+.25*uSev)); float ke=(1.-smoothstep(.02,.02+w2*1.6,abs(q)))+(1.-smoothstep(.02,.02+w2*1.6,abs(q-1.))); c=mix(c,vec3(.72,.55,.86),min(ke,1.)*smoothstep(10.,50.,y)*.30); }
        /* tül bulutlar: fırça izi */
        vec2 p=vec2(w.x*.026+y*.02-uT*.008,y*.17-w.x*.012); float n=fb(p+vec2(fb(p*.6)*1.6,0.)), ma=smoothstep(26.,44.,y)*(1.-smoothstep(78.,120.,y)), wn=fwidth(n)+.012;
        c=mix(c,vec3(1.,.84,.88),smoothstep(.60-wn,.60+wn,n)*ma*.42); c=mix(c,vec3(1.,.93,.90),smoothstep(.70-wn,.70+wn,n)*ma*.55);
        /* sönmekte olan yıldızlar */
        for(int j=0;j<2;j++){ vec2 s=w/(j==0?11.:7.)+float(j)*17., i=floor(s), f=fract(s)-.5-(vec2(hs(i),hs(i+5.))-.5)*.6; float h=hs(i+9.); if(h>.52){ vec2 q=abs(f)*(j==0?11.:7.)/(.55+.75*h*float(1-j)+.2); float e=pow(q.x+1e-4,.55)+pow(q.y+1e-4,.55), we=fwidth(e)+.02; c=mix(c,vec3(1.,.98,.90),(1.-smoothstep(1.-we,1.+we,e))*smoothstep(52.,84.,y)*(.45+.50*sin(uT*(.6+h)+h*40.))*.95); } }
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(c,1.); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -100;
    o.onBeforeRender = (r, s, k) => { const U = m.uniforms; U.uTers.value.copy(k.matrixWorld).setPosition(0, 0, 0).multiply(k.projectionMatrixInverse); const K = U.uK.value.setFromMatrixPosition(k.matrixWorld), q = (K.z + 170) / (K.z - SZ); U.uG.value.set(K.x + (SX - K.x) * q, K.y + (SY + 17 - K.y) * q, 0); }; return o;
  }

  /* ---------- uzak tepeler: iki büyük levha, sırtı gölgelendirici çizer ---------- */
  function tepeler() {
    const P = [], A = [], I = []; [[-168, 0, 60], [-126, 1, 40]].forEach(([z, k, h], i) => { [[-420, -6], [520, -6], [-420, h], [520, h]].forEach(q => { P.push(q[0], q[1], z); A.push(k); }); const n = i * 4; I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: { uT: u.uT }, toneMapped: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute float aK; varying vec2 p; varying float vK; void main(){ p=position.xy; vK=aK; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `precision highp float; varying vec2 p; varying float vK; uniform float uT;
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float dag(float x){ return 21.+8.*sin(x*.021+1.)+5.*sin(x*.049+.4)+1.3*sin(x*.15); } float tep(float x){ return 10.+3.4*sin(x*.034+2.2)+1.7*sin(x*.083); }
      void main(){ vec3 c; float d,w;
        if(vK<.5){ d=dag(p.x)-p.y; float k=p.x+p.y*.7; float yz=smoothstep(-.05,.05,sin(k*.13+1.7*sin(p.y*.16)+.8)+.25*gr(p*.3)-.25); c=mix(vec3(.80,.72,.95),vec3(.92,.80,.94),yz*(1.-smoothstep(0.,17.,d))); c=mix(c,vec3(1.,.93,.95),(1.-smoothstep(2.6,3.,d+2.*sin(p.x*.6)*.5+1.4*gr(vec2(p.x*.5,2.))))*.75); c=mix(c,vec3(.99,.84,.86),smoothstep(6.,30.,d)); w=fwidth(d); c=mix(c,vec3(.64,.52,.82),(1.-smoothstep(.16+w,.16+w*2.2,d))*.85); }
        else { float x=p.x, o=pow(abs(sin(x*.40+.6*sin(x*.13))),.7)*1.5*smoothstep(.42,.55,gr(vec2(x*.05,3.))); d=tep(x)+o-p.y; float s=tep(x)-p.y;
          c=mix(vec3(.72,.90,.80),vec3(.84,.95,.80),smoothstep(.48,.52,fract(s*.16+.35*sin(x*.05)+x*.012))); c=mix(c,vec3(.62,.83,.80),step(s,.25)*.9); c=mix(c,vec3(.80,.94,.84),step(s,.25)*smoothstep(.0,.9,1.-d)*.8);
          vec2 q=vec2(x*.55,s*.9), i=floor(q); vec2 f=fract(q)-.5; c=mix(c,vec3(1.,.80,.88),(1.-smoothstep(.16,.24,length(f)))*step(.80,hs(i))*step(1.2,s)*.8); c=mix(c,vec3(.98,.86,.88),smoothstep(3.,13.,s)*.75); w=fwidth(d); c=mix(c,vec3(.47,.58,.72),(1.-smoothstep(.10+w,.10+w*2.2,d))*.85); }
        float a=smoothstep(0.,w+.02,d); if(a<.01) discard; gl_FragColor=vec4(c,a); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -92; return o;
  }

  /* ---------- göl: şafak renkleri, fırça dalgacıkları, şatonun titrek yansıması, kıyıda köpük ---------- */
  function gol() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-420, golY(GZ0), GZ0, 520, golY(GZ0), GZ0, -420, golY(GZ1), GZ1, 520, golY(GZ1), GZ1], 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const m = new THREE.ShaderMaterial({ uniforms: { uT: u.uT, uSev: u.uSev, uKu: { value: KULE.map(k => new THREE.Vector4(SX + k[0] * SO, k[2] * SO, SY + k[3] * SO + 3, k[4] * SO)) } }, toneMapped: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `precision highp float; varying vec3 p; uniform float uT,uSev; uniform vec4 uKu[${KULE.length}];
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      void main(){ float D=46.-p.z, f=clamp((-14.-p.z)/100.,0.,1.), l=log(D), k=52./D;
        vec3 c=mix(vec3(.38,.78,.86),vec3(.55,.78,.93),smoothstep(.02,.22,f)); c=mix(c,vec3(.76,.75,.96),smoothstep(.18,.45,f)); c=mix(c,vec3(1.,.80,.86),smoothstep(.42,.80,f)); c=mix(c,vec3(1.,.90,.80),smoothstep(.8,1.,f));
        float sx=1.1*sin(l*95.+uT*.9)+.7*sin(l*211.-uT*1.3)+.5*sin(l*47.+uT*.5); // dalgayla kıvrılan yansıma
        float x=cameraPosition.x+(p.x-cameraPosition.x)*(cameraPosition.z+84.)/(cameraPosition.z-p.z)+sx*(1.-f*.6), Y=(p.z+77.)*.77, re=0., kr=0.; vec3 q=vec3(0.);
        for(int i=0;i<${KULE.length};i++){ vec4 t=uKu[i]; float b=Y<t.z?t.y:t.y*1.2*(1.-(Y-t.z)/t.w); float ic=smoothstep(b+.35,b-.35,abs(x-t.x))*step(0.,Y)*step(.05,b); re=max(re,ic); kr=mix(kr,step(t.z,Y),ic); }
        if(abs(x-uKu[0].x)<12.&&Y>0.&&Y<9.) re=1.;
        q=mix(vec3(1.,.93,.78),mix(vec3(.74,.62,.98),vec3(.98,.70,.90),.5+.5*sin(x*.55)),kr); q=mix(q,vec3(1.,.90,.55),0.); c=mix(c,q,re*(.62+.2*uSev)*smoothstep(0.,2.,Y)*(1.-.55*smoothstep(18.,44.,Y)));
        { float e=abs(p.x-uKu[0].x-(sx*3.))/(5.+34.*(1.-f)); c+=vec3(.12,.08,.02)*exp(-e*e*3.)*(1.+1.4*uSev); }
        vec2 v=vec2(p.x*k*.34+.5*sin(uT*.23+l*9.),l*30.+uT*.10); float n=gr(v)*.62+gr(v*vec2(2.3,1.9)+4.)*.38, w=fwidth(n)*.8+.02; c=mix(c,min(c*1.05+vec3(.10,.09,.07),1.),smoothstep(.60-w,.60+w,n)*.75); c=mix(c,c*vec3(.86,.88,.97),(1.-smoothstep(.33-w,.33+w,n))*.6);
        vec2 s=vec2(p.x*k*.9,l*52.), i=floor(s), z=fract(s)-.5; float h=hs(i), pa=pow(max(0.,sin(uT*(.8+h)+h*50.)),4.); c=mix(c,vec3(1.,.99,.88),(1.-smoothstep(.0,.12,abs(z.y)*.5+z.x*z.x*1.6-.02))*step(.80,h)*pa*(.75+.25*uSev)); // parıltı
        float ky=p.z+13.15+.55*sin(p.x*.42+uT*.35)+.3*sin(p.x*1.1-uT*.27); float wk=fwidth(ky); c=mix(c,vec3(.80,.96,.95),smoothstep(-1.3-wk,-1.3+wk,ky)*.45); c=mix(c,vec3(1.),smoothstep(-.32-wk,-.32+wk,ky)*.95);
        gl_FragColor=vec4(c,1.); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -88; return o;
  }

  /* ---------- bulut çizimleri: bir kez çizilir. R: kenara uzaklık, G: ışık, B: öndeki tomurcuğun kıvrım çizgisi ----------
     0-3 göğde gezen bulutlar, 4-7 bulut denizinin sırtları (altı yok, dolguya karışır) */
  const BUL = [
    [[-1.15, -.14, .30], [-.62, .16, .42], [.06, .34, .52], [.66, .12, .42], [1.18, -.14, .32], [-.80, -.20, .34], [.92, -.24, .30], [-.22, -.12, .44], [.42, -.20, .38]],
    [[-1.30, -.24, .22], [-.92, -.04, .33], [-.36, .10, .40], [.30, .34, .48], [.86, .06, .38], [1.28, -.20, .26], [-.55, -.22, .32], [.10, -.12, .42], [.66, -.24, .34]],
    [[-.80, -.14, .28], [-.26, .12, .38], [.30, .02, .34], [.76, -.18, .26], [-.42, -.22, .28], [.12, -.20, .32]],
    [[-1.34, -.22, .26], [-.96, .04, .36], [-.40, .30, .46], [.24, .16, .42], [.76, .22, .40], [1.24, -.12, .32], [-.66, -.16, .38], [-.02, -.18, .40], [.56, -.20, .38], [1.0, -.28, .24]],
    [[-1.10, -.34, .55], [-.70, .06, .46], [-.16, .36, .50], [.40, .10, .50], [.92, -.18, .50], [-.42, -.14, .44], [.10, -.10, .42], [1.30, -.52, .48], [-1.32, -.62, .45], [.60, -.42, .46], [-.80, -.50, .46], [-.10, -.56, .52]],
    [[-1.20, -.50, .50], [-.76, -.18, .44], [-.30, -.02, .40], [.16, .24, .46], [.62, .38, .42], [1.02, -.04, .48], [1.34, -.50, .44], [.40, -.14, .42], [-.52, -.52, .46], [.05, -.52, .50], [.78, -.50, .48]],
    [[-1.34, -.44, .42], [-.88, -.18, .44], [-.36, -.06, .46], [.18, -.20, .42], [.62, -.02, .44], [1.10, -.24, .44], [1.42, -.50, .36], [-.62, -.50, .44], [-.05, -.52, .46], [.48, -.50, .44], [.98, -.58, .42]],
    [[-1.38, -.52, .38], [-.98, -.22, .42], [-.46, -.26, .38], [.02, -.02, .48], [.56, -.24, .40], [1.02, -.16, .42], [1.40, -.48, .38], [-.72, -.58, .40], [-.20, -.54, .42], [.34, -.56, .42], [.84, -.60, .42]]];
  function bulutAtlasi(cizici) {
    const h = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    let g = ''; BUL.forEach((b, i) => { g += (i ? 'else ' : '') + `if(n<${i}.5){ ${b.map(p => `top(${p.map(x => x.toFixed(3)).join(',')});`).join(' ')} }\n`; });
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; varying vec2 vU; vec2 A; float D,G,C;
      void top(float x,float y,float r){ vec2 p=A-vec2(x,y); float an=atan(p.y,p.x), rr=r*(1.+.030*sin(an*3.+x*9.)+.016*sin(an*7.+y*17.)), d=length(p)-rr;
        float sh=clamp(dot(p/r,normalize(vec2(-.62,.78)))*.5+.50,0.,1.), o=smoothstep(.015,-.07,d); sh=mix(sh,clamp(.60+(A.y+.05)*.58-A.x*.12,0.,1.),.46);
        float ust=smoothstep(-.25,.35,p.y/r-.35*abs(p.x/r+.15)), ic=smoothstep(.02,-.05,D);
        C*=smoothstep(-.03,.0,d); C=max(C,smoothstep(.030,.010,abs(d+.004))*ust*ic);
        G=mix(G,sh,o); { float a=D,k=.07,q=max(k-abs(a-d),0.)/k; D=min(a,d)-q*q*k*.25; } }
      void main(){ vec2 k=floor(vU*vec2(2.,4.)), f=fract(vU*vec2(2.,4.)); float n=k.x+2.*k.y; A=(f-.5)*vec2(4.,2.); D=9.; G=0.; C=0.;
        ${g} if(n<3.5){ float tb=A.y+.46+.035*sin(A.x*4.+n), a=D,b=-tb,q=max(.18-abs(a-b),0.)/.18; D=max(a,b)+q*q*.045; G*=smoothstep(-.05,.42,tb)*.70+.30; } else G*=smoothstep(-.80,-.05,A.y);
        gl_FragColor=vec4(clamp(.5-D*1.6,0.,1.),G,C,1.); }` });
    const s = new THREE.Scene(), geo = new THREE.PlaneGeometry(2, 2), o = new THREE.Mesh(geo, m); o.frustumCulled = false; s.add(o);
    const e = cizici.getRenderTarget(); cizici.setRenderTarget(h); cizici.render(s, new THREE.Camera()); cizici.setRenderTarget(e); geo.dispose(); m.dispose(); return h;
  }
  /* L: [{h: hücre, x, y, z, b: boy, en, t: ters, hiz, ort}] veya {dolgu, y, z}. renk: [ışık, orta, gölge, dip, çizgi] */
  function bulutKatmani(L, renk, sira, o) {
    o = o || {}; const P = [], A = [], B = [], I = [], rnd = MV.rasgele(31 - sira);
    for (const b of L) { const n = P.length / 3; for (let j = 0; j < 4; j++) { const sx = j % 2 ? 1 : -1, sy = j > 1 ? 1 : -1; if (b.dolgu) { P.push(sx * 400, sy > 0 ? b.y : b.y - 90, b.z); A.push(0, 0, 0, 0); B.push(9, 0, 1, 0); } else { P.push(b.x, b.y, b.z); A.push(sx * b.b * (b.en || 1) * 2, sy * b.b, (b.t ? -sx : sx), sy); B.push(b.h, b.hiz || 0, b.ort || 1, rnd() * 6.28); } } I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: u.uT, uSev: u.uSev, uTx: { value: atlas.texture }, uC: { value: renk.map(rgb) }, uDon: { value: new THREE.Vector2(o.x0 || -90, o.x1 || 120) }, uDip: { value: new THREE.Vector2(o.dip0 || -20, o.dip1 || -60) }, uSal: { value: o.sal || 0 }, uKal: { value: o.kal || 1 } }, toneMapped: false, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 aA,aB; uniform float uT,uSev,uSal; uniform vec2 uDon; varying vec2 vU,vS; varying vec4 vB; varying float vY;
      void main(){ vec3 p=position; if(aB.y!=0.) p.x=mod(p.x-uDon.x+uT*aB.y,uDon.y-uDon.x)+uDon.x; if(aB.x<8.5){ float s=1.+.012*sin(uT*.5+aB.w); p.y+=(uSal+.0)*sin(uT*.32+aB.w)+uSev*uSal*1.5*abs(sin(uT*3.+aB.w)); p.xy+=aA.xy*s; }
        vS=aA.zw; vU=(vec2(aA.z,aA.w)*.494+.5+vec2(mod(aB.x,2.),floor(aB.x*.5)))/vec2(2.,4.); vB=aB; vY=p.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `precision highp float; uniform sampler2D uTx; uniform vec3 uC[5]; uniform vec2 uDip; uniform float uKal; varying vec2 vU,vS; varying vec4 vB; varying float vY;
      void main(){ vec3 dip=mix(uC[2],uC[3],smoothstep(uDip.x,uDip.y,vY)); if(vB.x>8.5){ gl_FragColor=vec4(dip,1.); return; }
        vec4 t=texture2D(uTx,vU); float w=clamp(fwidth(t.r)*.8,.004,.25), a=smoothstep(.5-w,.5+w,t.r)*vB.z; float srt=step(3.5,vB.x); a*=mix(1.,smoothstep(-.80,-.42,vS.y),srt); if(a<.004) discard;
        float n=t.g, wg=fwidth(n)*.8+.006; vec3 c=mix(uC[2],uC[1],smoothstep(.27-wg-.02,.27+wg+.02,n)); c=mix(c,uC[0],smoothstep(.535-wg,.535+wg,n));
        c=mix(c,min(uC[0]*1.05+.03,1.),smoothstep(.80-wg,.80+wg,n)*.8);
        c=mix(c,mix(uC[2],uC[4],.45),t.b*.55*mix(1.,smoothstep(-.45,-.1,vS.y),srt));
        float cz=(1.-smoothstep(.5+w+(w*1.1+.010)*uKal,.5+w+(w*2.4+.016)*uKal,t.r)); c=mix(c,uC[4],cz*mix(1.,smoothstep(-.55,-.15,vS.y),srt));
        c=mix(c,dip,srt*(1.-smoothstep(-.62,-.22,vS.y))); gl_FragColor=vec4(c,a); }` });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = sira; return e;
  }

  /* ---------- 3B parçalar: tek ağda toplanır, hareketi köşe bilgisi taşır ----------
     aO: (tür, ağırlık, faz, hız) 1 bayrak · 5 süzülme; aV: (eksen xyz, yüzme fazı) */
  const HB = 'attribute vec4 aO,aV; uniform float uT,uZ,uSev;\n';
  const HK = `{ vec3 q=transformed; float n=aO.x, w=aO.y; if(n>.5&&n<1.5){ float f=uZ*4.2-w*5.+aO.z; q.y+=w*aO.w*(.22*sin(f)-.10*w); q.z+=w*aO.w*.35*sin(f+1.); } if(aV.w>0.) q.y+=.4*sin(uT*.42+aV.w*3.7); transformed=q; }
    `;
  /* uv.x = tür*2 + u(0..1), uv.y = v */
  const DESEN = `float tu=floor(vU.x*.5+.001), a=vU.x-tu*2., b=vU.y; vec3 c0=c; float lek=gr(p.xy*.55+p.z)*.6+gr(p.xy*1.7+3.)*.4;
    if(tu<.5){ c=mix(c,c*vec3(.94,.90,.97),smoothstep(.45,.62,lek)*.7); }
    else if(tu<1.5){ vec2 q=vec2(a*16.,b*.95); float s=floor(q.y); q.x+=.5*mod(s,2.)+hs(vec2(s,2.))*.3; vec2 i=vec2(floor(q.x),s), f=fract(q), g2=min(f,1.-f); float h=hs(i+4.), ke=1.-sb(.07,min(g2.x,g2.y)); c=mix(c,c*vec3(1.02,.94,.90),step(.68,h)); c=mix(c,c0*vec3(.90,.76,.78),ke*step(.52,hs(i+9.))*.7); c=mix(c,R(255.,206.,120.),uSev*.22); }
    else if(tu<2.5){ duz=.42; float fi=hs(floor(vNo.xz*5.3+.37)); c*=mix(.80,1.16,fi); float ed=min(a,1.-a); c=mix(c,min(c*1.22+.06,1.),step(.5,a)*.55); // kristal: her yüz ayrı ton, içte ışık, kenarda parlak çizgi
      float s=fract(b*.17+a*.34+fi*3.); c=mix(c,min(c*1.35+.10,1.),(ks(.12,s)-ks(.30,s))*.34+(ks(.36,s)-ks(.41,s))*.36); c=mix(c,vec3(1.),(1.-sb(.05,ed))*.45);
      float g=fract(b*.05-uAk*.07+fi*.6); c=mix(c,vec3(1.,.99,.94),(ks(.90,g)-ks(.96,g))*.75); c=mix(c,min(c*1.5+vec3(.24,.19,.10),1.),uSev*(.26+.24*sin(uAk*5.+fi*9.))); }
    else if(tu<3.5){ float q=b+.07*abs(sin(p.x*1.15+p.z))+.05*gr(p.xz*1.3), k=max(ks(.88,q),ks(.50,q)*(1.-ks(.66,q))); vec3 cm=mix(R(126.,206.,128.),R(178.,230.,138.),ks(.52,gr(p.xz*.7+3.))); float s=p.y*.62+.30*sin(p.x*.6+p.z), i=floor(s); vec3 ky=mix(R(233.,205.,214.),R(206.,176.,214.),hs(vec2(i,1.))); ky=mix(ky,ky*vec3(.72,.62,.80),(1.-sb(.10,fract(s)))*.75); c=mix(ky,cm,k); c=mix(c,R(255.,238.,196.),1.-ks(${(golY(-76) + .55).toFixed(2)}+.15*sin(p.x*.9),p.y)); }
    else if(tu<4.5){ duz=.85; isl=0.; float n=gr(vec2(a*11.+.6*gr(vec2(a*9.,b*2.-uAk*1.2)),b*2.4-uAk*2.6)); c=mix(R(150.,206.,246.),R(218.,238.,255.),ks(.44,n)); c=mix(c,vec3(1.),ks(.62,n)); c=mix(c,vec3(1.),smoothstep(.78,1.,b)*.9); }
    else if(tu<5.5){ duz=1.; isl=0.; float y=b*2.-1.; c=mix(c,c*vec3(1.,.78,.62),smoothstep(-.4,1.,-y)*(1.-uSev)); c=mix(c,R(255.,244.,150.),uSev*.95); }
    else if(tu<6.5){ duz=1.; isl=0.; vec2 q=vec2(a,fract(b))*2.-1.; float r=length(q), an=atan(q.x,q.y)/6.2832*8., i=floor(an), f=abs(fract(an)-.5); c=mod(i,2.)<.5?R(255.,150.,186.):R(170.,150.,246.); c=mix(c,R(128.,214.,240.),1.-ks(.60,r)); c=mix(c,R(255.,226.,130.),1.-ks(.30,r)); float ku=max(max(1.-sb(.07,.5-f),1.-ks(.035,abs(r-.60))),1.-ks(.035,abs(r-.30))); c=mix(c,min(c*1.3+.12,1.),uSev*.8+.15); c=mix(c,R(226.,160.,86.),ku); }
    else if(tu<7.5){ isl=.95; c=mix(c,R(255.,238.,160.),ks(.60,lek)*.35); c=mix(c,R(255.,246.,200.),uSev*.5); }
    `;
  function hareket(m, ek) { const e = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { e(s); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace(/void main\(\)\s*\{/, HB + 'void main(){').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + HK); if (ek) ek(s); }; m.customProgramCacheKey = () => k() + 'masal' + (ek ? 'p' : ''); return m; }
  function malzeme(pus, renk, alt) { // pus: uzaklık tülü gücü; alt: [y0, y1, güç] dibi bulut rengine karışır
    const m = MV.boya({ isl: .22, yum: .035, ortam: false, desen: DESEN, u: { uAk: u.uT, uSev: u.uSev } }); m.vertexColors = true;
    const P = { value: new THREE.Vector4(pus, alt[0], alt[1], alt[2]) }, C = { value: L3(renk) }; m.userData.yerel = 1; m.userData.pus = P.value;
    return hareket(m, s => { s.uniforms.uPus = P; s.uniforms.uPusC = C; s.fragmentShader = s.fragmentShader.replace('varying vec3 vP,', 'uniform vec4 uPus; uniform vec3 uPusC; varying vec3 vP,').replace('outgoingLight=r;', 'outgoingLight=mix(r,uPusC,clamp(uPus.x+uPus.w*(1.-smoothstep(uPus.y,uPus.z,vP.y)),0.,1.));'); });
  }
  const mat4 = (x, y, z, s, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), Array.isArray(s) ? V(...s) : V(s || 1, s || 1, s || 1));
  function Yigin() {
    const L = [], o = { L, ust: null, ek: null }; // ust: ortak dönüşüm, ek: ortak hareket
    o.koy = (g, renk, k) => { k = Object.assign({}, o.ek, k); if (k.w) { const p = g.attributes.position, W = []; for (let i = 0; i < p.count; i++) W.push(k.w(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('aW', new THREE.Float32BufferAttribute(W, 1)); } if (k.m) g.applyMatrix4(k.m); if (o.ust) g.applyMatrix4(o.ust); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); MV.yumusakN(g); L.push([g, renk, k]); };
    o.geo = async (L) => { let n = 0, q = 0; L.forEach(a => { n += a[0].attributes.position.count; q += a[0].index.count; }); const F = b => new Float32Array(n * b), P = F(3), N = F(3), D = F(3), C = F(3), U = F(2), O = F(4), W = F(4), I = new Uint32Array(q), c = new THREE.Color(); let b = 0, j = 0;
      for (const [g, renk, k] of L) { const A = g.attributes, m = A.position.count, h = k.o || [0, 0, 0, 0], v = k.v || [0, 0, 0], tu = (k.tur || 0) * 2, vs = k.vs || 1, sabit = typeof renk === 'string' ? L3(renk) : null; P.set(A.position.array, b * 3); N.set(A.normal.array, b * 3); D.set(A.dn.array, b * 3); if (k.ince) for (let i = b * 3; i < (b + m) * 3; i++) D[i] *= k.ince;
        for (let i = 0; i < m; i++) { if (sabit) c.copy(sabit); else c.set('#' + renk(A.position.getX(i), A.position.getY(i), A.position.getZ(i))); C.set([c.r, c.g, c.b], (b + i) * 3); U.set([tu + (A.uv ? MV.kis(A.uv.getX(i), 0, 1) : .5), A.uv ? A.uv.getY(i) * vs : 0], (b + i) * 2); O.set([h[0], A.aW ? A.aW.getX(i) : h[1], h[2], h[3]], (b + i) * 4); W.set([v[0], v[1], v[2], k.sal || 0], (b + i) * 4); }
        for (let i = 0; i < g.index.count; i++) I[j++] = g.index.getX(i) + b; b += m; g.dispose(); if (MV.nefes) await MV.nefes(); }
      const g = new THREE.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['dn', D, 3], ['color', C, 3], ['uv', U, 2], ['aO', O, 4], ['aV', W, 4]].forEach(a => g.setAttribute(a[0], new THREE.BufferAttribute(a[1], a[2]))); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; };
    return o;
  }
  /* bol: [x...] verilirse ağ o çizgilerden parçalanır, kadraj dışındaki parça çizilmez; sürü (tür 4) hep çizilir, bayrakların (tür 1) çizgisi sadeleşmez */
  async function ag3(Y, mat, cizgi, kalin, sira, bol) {
    const o = new THREE.Group(), B = new Map(), cm = hareket(MV.kontur(kalin, { renk: L3(cizgi) })); for (const q of Y.L) { let j = 0; if (q[2].o && q[2].o[0] === 4) j = -1; else if (q[2].o && q[2].o[0] === 1) j = 99; else if (bol) { q[0].computeBoundingBox(); const x = (q[0].boundingBox.min.x + q[0].boundingBox.max.x) / 2; while (j < bol.length && x > bol[j]) j++; } if (!B.has(j)) B.set(j, []); B.get(j).push(q); }
    for (const [j, L] of B) { const g = await Y.geo(L), c = j === 99 ? g : MV.sadeGeo(g, .38), a = new THREE.Mesh(g, mat), k = new THREE.Mesh(c, cm); a.renderOrder = k.renderOrder = sira; g.computeBoundingSphere(); g.boundingSphere.radius += 7; c.boundingSphere = g.boundingSphere; a.frustumCulled = k.frustumCulled = !!bol && j >= 0; o.add(a, k); } return o; }
  const torna = (N, d) => new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), d);
  const boru = (N, r, d, n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(N.map(p => V(p[0], p[1], p[2] || 0))), n || 10, r, d || 6);
  function levha(K, kal) { const s = new THREE.Shape(K.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: false }); g.translate(0, 0, -kal / 2); let y0 = 1e9, y1 = -1e9; K.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); const p = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < p.count; i++) U.setXY(i, .5, (p.getY(i) - y0) / (y1 - y0)); return g; }
  const kemer = (w, h) => { const K = [[-w, 0]]; for (let i = 0; i <= 10; i++) { const a = PI - i / 10 * PI; K.push([Math.cos(a) * w, h - w + Math.sin(a) * w * 1.25]); } K.push([w, 0]); return K.reverse(); };
  const DUVAR = 'fff4e2', DUVAR2 = 'ffe3d6', ALTIN = 'ffc751', PENC = 'ffd977', KR = [['8f7cf0', 'b48cf4', 'f3a6e2', 'ffe0f2'], ['4fb4ea', '7fd4f2', 'b9b4fa', 'f2e6ff'], ['ec7cc0', 'f79ccb', 'c7a6fa', 'e6f2ff']];
  const renkY = (R, y0, y1) => { const C = R.map(L3), o = new THREE.Color(); return (x, y) => { const t = MV.kis((y - y0) / (y1 - y0), 0, .9999) * (C.length - 1), i = Math.floor(t); return o.copy(C[i]).lerp(C[i + 1], t - i).getHexString(); }; };
  /* köşeli kristal: N = [[yarıçap, y]…], n yüz; her yüz düz ve ayrı ton */
  function kristal(N, n, don) { const P = [], U = []; for (let i = 0; i < N.length - 1; i++) for (let j = 0; j < n; j++) { const a = j / n * 2 * PI + don, b = (j + 1) / n * 2 * PI + don, q = (e, r, y) => [Math.sin(e) * r, y, Math.cos(e) * r], A = q(a, N[i][0], N[i][1]), B = q(b, N[i][0], N[i][1]), C = q(a, N[i + 1][0], N[i + 1][1]), D = q(b, N[i + 1][0], N[i + 1][1]), t = (p, x) => { P.push(...p); U.push(x, p[1] * 1); }; if (N[i][0] > 1e-3) { t(A, 0); t(B, 1); t(C, N[i + 1][0] > 1e-3 ? 0 : .5); } if (N[i + 1][0] > 1e-3) { t(C, 0); t(B, 1); t(D, 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; }
  const kKoy = (Y, N, n, don, R, m, k) => { const g = kristal(N, n, don), y0 = N[0][1], y1 = N[N.length - 1][1], f = renkY(R, y0, y1), p = g.attributes.position, L = []; for (let i = 0; i < p.count; i++) L.push(p.getY(i)); let j = 0; Y.koy(g, () => f(0, L[j++]), Object.assign({ tur: 2, m }, k)); };
  const sivri = (r, h) => [[r * .55, -h * .06], [r * 1.0, h * .06], [r * .92, h * .20], [r * .52, h * .58], [0, h]];
  const bayrak = (Y, x, y, z, b, renk, faz) => { const K = [[0, .5], [.5, .42], [1.0, .34], [1.5, .22], [1.12, 0], [1.4, -.30], [.9, -.38], [.45, -.44], [0, -.5]]; Y.koy(boru([[0, -1.6 * b, 0], [0, .62 * b, 0]], .06 * b, 5, 1), ALTIN, { m: mat4(x, y, z) }); Y.koy(levha(K, .05), renk, { m: mat4(x, y, z, b), o: [1, 0, faz, b], w: X => Math.max(0, X), ince: .6 }); };
  const YILDIZ = (() => { const K = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? .46 : 1; K.push([Math.cos(a) * q, Math.sin(a) * q]); } return K; })();

  /* ---------- kristal-altın şato, tepesi, köprüsü, kameriyesi ---------- */
  function sato(Y) {
    const D = MV.pc ? 26 : 14, KA = MV.pc ? 8 : 6; Y.ust = mat4(SX, SY + 3, SZ, SO);
    const pencere = (x, y, z, w, h, f) => { Y.koy(levha(kemer(w * 1.42, h * 1.20), .2), ALTIN, { tur: 7, m: mat4(x, y - .10, z, 1, 0, f) }); Y.koy(levha(kemer(w, h), .2), PENC, { tur: 5, m: mat4(x + Math.sin(f) * .1, y, z + Math.cos(f) * .1, 1, 0, f), ince: .3 }); };
    const kule = (x, z, r, h, kh, kr, i) => {
      Y.koy(torna([[r * 1.22, -5], [r * 1.14, 0], [r * 1.0, h * .22], [r * .90, h * .84], [r * .94, h * .88], [r * 1.26, h * .955], [r * 1.26, h], [r * .7, h + .02]], D), DUVAR, { tur: 1, vs: (h + 5) * .8, m: mat4(x, 0, z) });
      for (const [y, q] of [[h * .30, .985], [h * .86, .95]]) Y.koy(torna([[r * q, y - .16], [r * (q + .13), y - .10], [r * (q + .13), y + .10], [r * q, y + .16]], D), ALTIN, { tur: 7, m: mat4(x, 0, z), ince: .7 }); // altın bilezikler
      Y.koy(torna([[r * 1.24, h - .02], [r * 1.38, h + .08], [r * 1.38, h + .34], [r * 1.2, h + .44], [r * .6, h + .44]], D), ALTIN, { tur: 7, m: mat4(x, 0, z) });
      const n = 5; for (let j = 0; j < n; j++) { const a = (j - 2) * .62; Y.koy(new THREE.ConeGeometry(r * .17, r * .85, 4), ALTIN, { tur: 7, m: mat4(x + Math.sin(a) * r * 1.27, h + .40 + r * .36, z + Math.cos(a) * r * 1.27), ince: .5 }); } // taç dişleri
      kKoy(Y, sivri(r * 1.14, kh), KA, i * .37 + .26, KR[kr], mat4(x, h + .40, z));
      if (r > 1) for (const s of [-1, 1]) kKoy(Y, sivri(r * .34, kh * .34), 5, s, KR[(kr + 1) % 3], mat4(x + s * r * .92, h + .40, z + r * .35, 1, .10, 0, -s * .20));
      const b = r * .30 + .16; Y.koy(torna([[0, -b * 1.3], [b * .5, -b], [b, 0], [b * .5, b], [0, b * 1.3]], 8), ALTIN, { tur: 7, m: mat4(x, h + kh + b, z), ince: .7 });
    };
    KULE.forEach((k, i) => { kule(k[0], k[1], k[2], k[3], k[4], k[5], i); });
    Y.koy(levha(YILDIZ, .35), 'ffe07a', { tur: 7, m: mat4(0, 18.5 + 14.5 + 2.5, -2.2, 1.35), ince: .8 });
    /* pencereler: ince uzun, altın çerçeveli */
    for (const [i, y, w, h, f] of [[0, 12.3, .34, 2.6, -.62], [0, 12.3, .34, 2.6, .30], [1, 15.0, .24, 1.9, -.18], [2, 13.6, .24, 1.9, -.18], [3, 8.4, .36, 2.3, -.18], [4, 9.0, .36, 2.3, -.18], [5, 5.4, .32, 1.8, -.18], [6, 4.8, .32, 1.8, -.18], [7, 2.0, .32, 1.5, -.18], [8, 1.8, .32, 1.5, -.18]]) { const k = KULE[i], q = k[2] * .96; pencere(k[0] + Math.sin(f) * q, y, k[1] + Math.cos(f) * q, w, h, f); }
    /* ön yapı: üçgen alınlık, gül pencere, altın kapı */
    const kutu = (x0, x1, z, h, d) => { const w = x1 - x0, g = new THREE.BoxGeometry(w, h + 5, d); g.translate((x0 + x1) / 2, h / 2 - 2.5, z); const p = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < p.count; i++) U.setXY(i, (p.getX(i) - x0) / 26, (p.getY(i) + 5) * .8); Y.koy(g, DUVAR, { tur: 1 }); const c = new THREE.BoxGeometry(w + .1, .30, d + .3); c.deleteAttribute('uv'); Y.koy(c, ALTIN, { tur: 7, m: mat4((x0 + x1) / 2, h, z), ince: .7 }); };
    kutu(-9.4, -4.2, .1, 3.4, 1.4); kutu(4.2, 9.5, .1, 3.2, 1.4);
    for (const [x0, x1, h] of [[-9.0, -5.4, 3.5], [5.6, 9.2, 3.3]]) for (let i = 0; i < 4; i++) { const x = kar(x0, x1, (i + .5) / 4); kKoy(Y, [[.24, 0], [.30, .25], [0, 1.25]], 4, .78, KR[i % 3], mat4(x, h, .3), { ince: .6 }); }
    Y.koy(levha([[-3.5, -5], [3.5, -5], [3.5, 6.2], [0, 11.4], [-3.5, 6.2]], 1.6), DUVAR, { m: mat4(0, 0, 1.1) });
    for (const s of [-1, 1]) { Y.koy(boru([[s * 3.75, 5.9, 0], [0, 11.75, 0]], .24, 5, 1), ALTIN, { tur: 7, m: mat4(0, 0, 1.75) }); Y.koy(torna([[.50, -5], [.46, 0], [.40, 6.4], [.56, 6.6], [.56, 6.9], [.2, 7]], 10), DUVAR2, { m: mat4(s * 3.6, 0, 1.6) }); kKoy(Y, sivri(.52, 3.6), 5, .2, KR[1], mat4(s * 3.6, 7.0, 1.6)); }
    { const g = new THREE.CircleGeometry(1.55, MV.pc ? 32 : 20); Y.koy(new THREE.TorusGeometry(1.62, .20, 6, MV.pc ? 28 : 18), ALTIN, { tur: 7, m: mat4(0, 7.2, 2.0) }); Y.koy(g, 'ffffff', { tur: 6, m: mat4(0, 7.2, 2.04), ince: .01 }); }
    Y.koy(levha(kemer(1.95, 4.6), .5), ALTIN, { tur: 7, m: mat4(0, -.1, 1.9) }); Y.koy(levha(kemer(1.5, 4.0), .5), 'b684dc', { m: mat4(0, -.1, 2.1), ince: .6 }); Y.koy(levha(kemer(.95, 3.1), .5), PENC, { tur: 5, m: mat4(0, -.1, 2.22), ince: .4 });
    /* uçan payandalar */
    for (const [x0, y0, x1, y1] of [[-5.4, 8.6, -1.9, 12.6], [5.5, 9.0, 1.9, 12.6], [-8.2, 5.2, -5.4, 7.8], [8.3, 4.8, 5.6, 8.0]]) Y.koy(boru([[x0, y0, -.6], [kar(x0, x1, .45), kar(y0, y1, .78), -.6], [x1, y1, -.6]], .22, 5, 6), DUVAR2, { ince: .8 });
    bayrak(Y, -7.3, 18.6, -.4, .9, 'ff9ab8', 0); bayrak(Y, 7.4, 17.6, -.4, .9, 'ffd06a', 1.4); bayrak(Y, -4.4, 24.6, -.8, 1.0, '8fd0f6', 2.2); bayrak(Y, 4.5, 25.6, -.8, 1.0, 'ff9ab8', 3.1);
    /* basamaklar */
    for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(4.6 + i * .9, .5, 1.2); g.deleteAttribute('uv'); Y.koy(g, i % 2 ? 'ffe9d4' : 'fff6e8', { m: mat4(0, -.35 - i * .5, 3.0 + i * .9), ince: .6 }); }
    Y.ust = null;
    /* şatonun tepesi: basamaklı yeşil kaya ada */
    const tepe = (x, z, R, H, der, tohum) => { const n = MV.pc ? 72 : 44, s1 = tohum * 1.7, y0 = golY(z + R * der) - .6, S = [[0, 1.0], [.60, 1.0], [.74, .93], [.78, .62], [.86, .55], [.92, .47], [.95, .20], [1.02, .13], [1.06, 0]], P = [], U = [], I = []; S.forEach((s, i) => { for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, d = 1 + (i ? .07 * Math.sin(3 * a + s1) + .045 * Math.sin(7 * a + s1 * 2) + .02 * Math.sin(13 * a + i * .5) : 0); P.push(x + Math.cos(a) * s[0] * d * R, y0 + s[1] * H, z + Math.sin(a) * s[0] * d * R * der); U.push(j / n, s[1]); } }); for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, 'ffffff', { tur: 3 }); return y0 + H; };
    tepe(SX, SZ + 1, 16.5, 3.6, .52, 1); const ky = tepe(SX + 39, SZ + 2, 7.2, 2.6, .55, 2);
    /* dipten fışkıran kristaller */
    for (const [x, z, r, h, e, k] of [[-14.2, 5.0, .9, 5.4, .16, 0], [-15.4, 5.4, .6, 3.4, .38, 1], [-13.0, 5.8, .55, 3.0, -.2, 2], [13.6, 5.2, .85, 4.8, -.14, 1], [14.8, 5.6, .55, 3.0, -.4, 2], [12.5, 6.0, .5, 2.6, .2, 0], [45.2, 1.2, .55, 3.2, -.2, 0], [46.1, 1.5, .4, 2.0, -.5, 1]]) kKoy(Y, sivri(r, h), 6, x, KR[k], mat4(SX + x, golY(SZ + z) + .5, SZ + z, 1, 0, 0, e));
    /* çağlayan */
    { const P = [], U = [], I = [], N = 10, x = SX - 11.2, z = SZ + 6.6; for (let i = 0; i <= N; i++) { const t = i / N; for (let j = 0; j <= 5; j++) { const q = j / 5; P.push(x + (q - .5) * (1.9 + .8 * t), SY + 3.0 - 3.6 * Math.pow(t, 1.5), z + Math.min(1, t * 3) * 1.6 + .3 * Math.sin(q * PI)); U.push(q, t); } } for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const a = i * 6 + j, b = a + 6; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, 'ffffff', { tur: 4, ince: .5 }); }
    /* kemerli köprü: şatodan gül kameriyesine */
    { const x0 = SX + 14.5, x1 = SX + 33.5, n = 4, w = (x1 - x0) / n, z = SZ + 3, yS = golY(z) - .4, s = new THREE.Shape(), ust = t => yS + 3.0 + 1.5 * Math.sin(t * PI); s.moveTo(x0, yS); for (let i = 0; i < n; i++) { const c = x0 + (i + .5) * w, r = w * .36, hh = ust((i + .5) / n) - yS - 1.0; s.lineTo(c - r, yS); for (let j = 1; j < 9; j++) { const a = PI - j / 9 * PI; s.lineTo(c + Math.cos(a) * r, yS + Math.sin(a) * hh); } s.lineTo(c + r, yS); } s.lineTo(x1, yS); for (let i = 12; i >= 0; i--) s.lineTo(kar(x0, x1, i / 12), ust(i / 12)); const g = new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: false }); g.translate(0, 0, z - .9); g.deleteAttribute('uv'); Y.koy(g, 'fff0e2'); const L = []; for (let i = 0; i <= 8; i++) L.push([kar(x0, x1, i / 8), ust(i / 8) + .12, z + .95]); Y.koy(boru(L, .20, 5, 14), ALTIN, { tur: 7 });
      for (let i = 0; i <= n; i++) { const t = i / n, x = kar(x0, x1, t); Y.koy(torna([[.34, 0], [.30, .9], [.42, 1.0], [.42, 1.2], [.1, 1.25]], 8), 'fff6ea', { m: mat4(x, ust(t), z + .8), ince: .7 }); kKoy(Y, sivri(.34, 1.5), 5, i, KR[i % 3], mat4(x, ust(t) + 1.25, z + .8), { ince: .7 }); } }
    /* kameriye */
    { const x = SX + 39, z = SZ + 3, r = 3.1; Y.koy(torna([[r * 1.25, -.4], [r * 1.25, .3], [0, .3]], D), 'fff2e4', { m: mat4(x, ky, z) }); for (let j = 0; j < 6; j++) { const a = j / 6 * 2 * PI + .26; Y.koy(torna([[.26, 0], [.19, .3], [.17, 3.6], [.30, 3.9]], 8), 'fff8ee', { m: mat4(x + Math.cos(a) * r, ky + .3, z + Math.sin(a) * r * .8), ince: .6 }); } Y.koy(torna([[r * 1.12, 4.1], [r * 1.22, 4.2], [r * 1.22, 4.5], [r * 1.05, 4.6]], D), ALTIN, { tur: 7, m: mat4(x, ky, z) }); kKoy(Y, [[r * 1.10, 4.5], [r * 1.0, 5.6], [r * .62, 6.9], [.3, 7.7], [0, 9.2]], 8, .2, KR[2], mat4(x, ky, z)); }
  }
  /* avlunun kristal fenerleri */
  function fener(Y, x, z, h, k) { Y.koy(torna([[.62, 0], [.62, .22], [.40, .36], [.20, .7], [.16, h - .5], [.30, h - .3], [.52, h - .1], [.52, h + .08], [.2, h + .12]], MV.pc ? 18 : 12), 'fff3e2', { m: mat4(x, 0, z) }); Y.koy(torna([[.17, h * .5 - .12], [.27, h * .5 - .06], [.27, h * .5 + .06], [.17, h * .5 + .12]], 12), ALTIN, { tur: 7, m: mat4(x, 0, z) }); kKoy(Y, sivri(.50, 2.0), 6, .3, KR[k], mat4(x, h + .22, z)); for (const s of [-1, 1]) kKoy(Y, sivri(.24, 1.0), 5, s, KR[(k + 1) % 3], mat4(x + s * .36, h + .12, z + .1, 1, 0, 0, -s * .35)); }

  /* ---------- boyalı bitkiler ve kuğu: tek doku (2048×1024), kameraya dönen levhalar ----------
     BL: [x, y, z, hücre, en, ayna, yüzme hızı]. Hücre: 0–7 dev çiçek (256×512), 8 pembe taç, 9 yeşil taç, 10 güllü çit, 11 papatyalar, 12 lavanta, 13 ot, 14 kuğu, 15 nilüfer, 16 kalp ağacı, 17 kelebek kanadı */
  let BL = [], doku = null; const HC = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i * 256, 0, 256, 512, .5, .985]).concat([[0, 512, 512, 512, .5, .96], [512, 512, 512, 512, .5, .96]], [0, 1, 2, 3, 4, 5, 6, 7].map(i => [1024 + i % 4 * 256, 512 + (i >> 2) * 256, 256, 256, .5, i === 4 ? .90 : i === 5 ? .92 : .95]));
  async function bitkiDoku() {
    const t = document.createElement('canvas'); t.width = 2048; t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(23), YB = MV.yaprakBoya, MK = '#4a2560', YK = '#1f5a50', nf = MV.nefes || (() => 0); c.lineJoin = c.lineCap = 'round';
    const lin = (x0, y0, x1, y1, ...R) => { const g = c.createLinearGradient(x0, y0, x1, y1); R.forEach((q, i) => g.addColorStop(i / (R.length - 1), q)); return g; }, rad = (x, y, a, b, ...R) => { const g = c.createRadialGradient(x, y, a, x, y, b); R.forEach((q, i) => g.addColorStop(i / (R.length - 1), q)); return g; };
    const sek = (yol, dolgu, ic, en = 5, mu = MK) => { c.beginPath(); yol(); c.strokeStyle = mu; c.lineWidth = en * 2; c.stroke(); c.fillStyle = dolgu; c.fill(); if (ic) { c.save(); c.clip(); ic(); c.restore(); } };
    const hucre = (i, f) => { const [x, y, w, h] = HC[i]; c.save(); c.translate(x, y); c.beginPath(); c.rect(2, 2, w - 4, h - 4); c.clip(); f(); c.restore(); };
    const sap = (N, k, a = '#58b877', b = '#a9e68c') => { const yol = () => { c.beginPath(); c.moveTo(N[0], N[1]); c.bezierCurveTo(...N.slice(2)); }; for (const [w, q, dx] of [[k + 10, YK, 0], [k, a, 0], [k * .32, b, -k * .22]]) { c.save(); c.translate(dx, 0); yol(); c.strokeStyle = q; c.lineWidth = w; c.stroke(); c.restore(); } };
    /* iri kıvrık yaprak: (x,y) kök, l boy, a açı (0 = yukarı, + sağa) */
    const yap = (x, y, l, w, a, k1 = '#8fdf8b', k2 = '#379e74') => { c.save(); c.translate(x, y); c.rotate(a); if (a < 0) c.scale(-1, 1); const yol = () => { c.moveTo(-6, 0); c.bezierCurveTo(-w, -l * .30, -w * .7, -l * .75, w * .55, -l); c.bezierCurveTo(w * 1.0, -l * .62, w * .95, -l * .25, 6, 0); c.closePath(); }; sek(yol, lin(0, -l, 0, 0, k1, k2), () => { c.fillStyle = 'rgba(236,255,190,.42)'; c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-w, -l * .30, -w * .7, -l * .75, w * .55, -l); c.bezierCurveTo(-w * .1, -l * .7, -w * .15, -l * .3, -2, 0); c.fill(); c.strokeStyle = 'rgba(31,90,80,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w * .12, -l * .35, 0, -l * .7, w * .5, -l * .94); c.stroke(); }, 5, YK); c.restore(); };
    const taban = (s) => { yap(118, 505, 190 * s, 44, -.52); yap(140, 505, 210 * s, 46, .50, '#a5e88f', '#46ad78'); yap(126, 508, 120 * s, 36, -1.05, '#7fd38a', '#2f8f6e'); yap(132, 508, 116 * s, 34, 1.08, '#7fd38a', '#2f8f6e'); };
    const parla = (x, y, a, b, d, g = .5) => { c.fillStyle = `rgba(255,255,255,${g})`; c.beginPath(); c.ellipse(x, y, a, b, d, 0, 7); c.fill(); };
    /* taç yapraklı çiçek: n yaprak, iki kat */
    const papatya = (x, y, R, a, b, k, n, en, eg, orta) => { c.save(); c.translate(x, y); c.scale(1, eg); for (const m of [1, 0]) for (let i = 0; i < n; i++) { if (i % 2 !== m) continue; c.save(); c.rotate(i / n * 2 * PI + .15); const l = R * (m ? 1 : .94), w = R * en; sek(() => { c.moveTo(0, 0); c.bezierCurveTo(-w, -l * .35, -w * 1.05, -l * .92, 0, -l); c.bezierCurveTo(w * 1.05, -l * .92, w, -l * .35, 0, 0); }, lin(0, 0, 0, -l, k, b, a), () => { c.fillStyle = 'rgba(255,255,255,.40)'; c.beginPath(); c.ellipse(-w * .36, -l * .66, w * .16, l * .20, .12, 0, 7); c.fill(); c.strokeStyle = k; c.globalAlpha = .55; c.lineWidth = 3; for (const s of [-.18, .18]) { c.beginPath(); c.moveTo(0, -l * .25); c.quadraticCurveTo(s * w * 2, -l * .5, s * w * 1.6, -l * .72); c.stroke(); } }); c.restore(); }
      if (orta) { const q = R * .30; sek(() => c.arc(0, 0, q, 0, 7), rad(-q * .3, -q * .35, 1, q * 1.4, '#fff3a8', '#ffcf4e', '#ee9340')); c.fillStyle = '#d9803a'; for (let i = 0; i < 16; i++) { const d = q * .82 * Math.sqrt(i / 16), e = i * 2.4; c.globalAlpha = .5; c.beginPath(); c.arc(Math.cos(e) * d, Math.sin(e) * d, 2.6, 0, 7); c.fill(); } c.globalAlpha = 1; parla(-q * .32, -q * .4, q * .28, q * .16, -.5, .75); } c.restore(); };
    const lale = (x, y, R, a, b, k) => { c.save(); c.translate(x, y); sek(() => { c.moveTo(-R * .62, 0); c.quadraticCurveTo(-R * .56, -R * .8, -R * .30, -R * 1.08); c.quadraticCurveTo(0, -R * .74, R * .30, -R * 1.08); c.quadraticCurveTo(R * .56, -R * .8, R * .62, 0); c.closePath(); }, k); const yan = s => () => { c.moveTo(0, R * .92); c.bezierCurveTo(s * R * 1.14, R * .92, s * R * 1.12, -R * .1, s * R * .86, -R * 1.0); c.bezierCurveTo(s * R * .34, -R * .72, 0, -R * .3, 0, R * .92); }; sek(yan(1), lin(0, -R, 0, R, a, b, k), () => parla(R * .74, -R * .3, R * .06, R * .3, -.1, .35)); sek(yan(-1), lin(0, -R, 0, R, a, b, k), () => parla(-R * .72, -R * .12, R * .10, R * .42, .10, .5));
      sek(() => { c.moveTo(0, R * .97); c.bezierCurveTo(-R * .95, R * .55, -R * .58, -R * .38, 0, -R * .88); c.bezierCurveTo(R * .58, -R * .38, R * .95, R * .55, 0, R * .97); }, lin(0, -R * .9, 0, R, a, b, k), () => { c.strokeStyle = k; c.globalAlpha = .6; c.lineWidth = 3.4; for (const s of [-.24, 0, .24]) { c.beginPath(); c.moveTo(s * R * .4, R * .7); c.quadraticCurveTo(s * R * 1.8, 0, s * R * .8, -R * .42); c.stroke(); } c.globalAlpha = 1; parla(-R * .28, -R * .02, R * .09, R * .34, .15, .55); }); c.restore(); };
    const gul = (x, y, R, a, b, k, en = 5) => { c.save(); c.translate(x, y); if (R < 30) { sek(() => { for (let i = 0; i < 6; i++) { const e = i * PI / 3; c.moveTo(Math.cos(e) * R * .55 + R * .5, Math.sin(e) * R * .55); c.arc(Math.cos(e) * R * .55, Math.sin(e) * R * .55, R * .5, 0, 7); } }, rad(-R * .2, -R * .3, 1, R * 1.2, a, b, b)); c.strokeStyle = k; c.lineWidth = R * .13; c.beginPath(); for (let i = 0; i < 20; i++) { const e = i * .55, d = R * .62 * (1 - i / 21); c.lineTo(Math.cos(e) * d, Math.sin(e) * d); } c.stroke(); c.restore(); return; } [[.62, 7, .44, 0], [.40, 6, .38, .5], [.20, 5, .30, .2]].forEach(([d, n, q, f], kat) => { for (let i = 0; i < n; i++) { const e = i / n * 2 * PI + f - PI / 2, X = Math.cos(e) * R * d, YY = Math.sin(e) * R * d; sek(() => c.arc(X, YY, R * q, 0, 7), rad(X - R * .10, YY - R * .14, 1, R * q * 1.25, kat ? a : b, b, k), () => { c.strokeStyle = 'rgba(255,255,255,.50)'; c.lineWidth = R * .045; c.beginPath(); c.arc(X, YY, R * q * .80, e - .7, e + .5); c.stroke(); }, en * .8); } }); sek(() => c.arc(0, 0, R * .24, 0, 7), rad(-R * .06, -R * .08, 1, R * .3, a, b), null, en * .7); c.strokeStyle = k; c.lineWidth = R * .05; c.beginPath(); for (let i = 0; i < 26; i++) { const e = i * .42, d = R * .20 * (1 - i / 27); c.lineTo(Math.cos(e) * d, Math.sin(e) * d); } c.stroke(); c.restore(); };
    const can = (x, y, w, h, a, b, k, eg) => { c.save(); c.translate(x, y); c.rotate(eg); sek(() => c.ellipse(0, h * .93, w * .86, h * .13, 0, 0, 7), '#fff2a8', null, 4); sek(() => { c.moveTo(-w * .26, 0); c.bezierCurveTo(-w * .80, h * .12, -w * .56, h * .62, -w * 1.12, h * .96); for (let i = 0; i < 4; i++) { const x0 = -w * 1.12 + i * w * .56; c.quadraticCurveTo(x0 + w * .28, h * 1.20 - (i % 3 ? 0 : .06) * h, x0 + w * .56, h * .96); } c.bezierCurveTo(w * .56, h * .62, w * .80, h * .12, w * .26, 0); c.closePath(); }, lin(0, 0, 0, h * 1.1, k, b, a), () => { parla(-w * .34, h * .45, w * .11, h * .26, .18, .5); c.strokeStyle = k; c.globalAlpha = .5; c.lineWidth = 3; for (const s of [-.45, 0, .45]) { c.beginPath(); c.moveTo(s * w * .3, h * .1); c.quadraticCurveTo(s * w * .8, h * .6, s * w * 1.5, h * .98); c.stroke(); } }); sek(() => { c.moveTo(-w * .34, 4); c.quadraticCurveTo(0, -h * .24, w * .34, 4); c.quadraticCurveTo(0, h * .16, -w * .34, 4); }, '#6cc784', null, 4, YK); c.restore(); };
    hucre(0, () => { sap([128, 505, 112, 400, 138, 320, 128, 226], 17); taban(1); lale(128, 134, 102, '#ffd0e2', '#ff8fbe', '#e0569c'); }); await nf();
    hucre(1, () => { sap([128, 505, 146, 400, 112, 320, 128, 200], 17); yap(130, 380, 110, 34, 1.0); taban(1); gul(128, 122, 108, '#ffe9b8', '#ffc27e', '#f0885e'); }); await nf();
    hucre(2, () => { sap([112, 505, 96, 330, 74, 60, 150, 40], 15); sap([104, 330, 110, 250, 150, 214, 190, 226], 10); sap([96, 210, 80, 170, 60, 160, 50, 176], 9); taban(.95); can(160, 48, 58, 112, '#e6dcff', '#b69cff', '#7f62dc', -.10); can(196, 226, 42, 82, '#e6dcff', '#b69cff', '#7f62dc', -.12); can(48, 176, 36, 70, '#e6dcff', '#b69cff', '#7f62dc', .14); }); await nf();
    hucre(3, () => { sap([128, 505, 108, 400, 146, 320, 128, 150], 17); yap(126, 370, 104, 32, -1.0); taban(1); papatya(128, 122, 114, '#ffffff', '#fff0f6', '#ffb7d6', 13, .26, .94, 1); }); await nf();
    hucre(4, () => { sap([128, 505, 150, 400, 110, 320, 128, 170], 17); taban(1); papatya(128, 124, 116, '#c8f6ff', '#7fd8f4', '#6f86ea', 8, .42, .92, 0); papatya(128, 122, 70, '#f6fdff', '#b9ecff', '#7fb2f4', 6, .44, .92, 1); }); await nf();
    hucre(5, () => { const L = []; for (let i = 0; i <= 60; i++) { const q = i / 60, e = -PI / 2 - .3 + q * 9.4, d = 84 * (1 - q * .86); L.push([140 + Math.cos(e + PI * .85) * d, 118 + Math.sin(e + PI * .85) * d]); } const yol = () => { c.beginPath(); c.moveTo(124, 505); c.bezierCurveTo(70, 380, 20, 230, L[0][0], L[0][1]); L.forEach(q => c.lineTo(q[0], q[1])); }; for (const [w, q] of [[34, YK], [23, '#4fbf95'], [8, '#b6f2b4']]) { c.save(); if (w < 10) c.translate(-4, -3); yol(); c.strokeStyle = q; c.lineWidth = w; c.stroke(); c.restore(); } taban(.9); for (const [i, q] of [[2, 20], [11, 19], [20, 17], [29, 15], [40, 12]]) { const [x, y] = L[i], dx = (x - 140) * .34, dy = (y - 118) * .34; sek(() => c.arc(x + dx, y + dy, q, 0, 7), rad(x + dx - q * .3, y + dy - q * .35, 1, q * 1.3, '#ffffff', '#ffe98f', '#ffb84e')); } for (const [x, y] of [[62, 250], [78, 330]]) sek(() => c.arc(x - 20, y, 14, 0, 7), rad(x - 24, y - 5, 1, 18, '#ffffff', '#ffe98f', '#ffb84e')); }); await nf();
    hucre(6, () => { sap([128, 505, 144, 400, 116, 320, 128, 226], 17); yap(130, 400, 110, 34, 1.0); taban(1); lale(128, 134, 100, '#e9dcff', '#b79bff', '#7d63dd'); }); await nf();
    hucre(7, () => { sap([128, 505, 146, 400, 112, 320, 128, 200], 17); yap(126, 390, 108, 34, -1.0); taban(1); gul(128, 122, 108, '#ffe3ef', '#ff9cc4', '#dd5590'); }); await nf();
    hucre(8, () => { sap([256, 500, 250, 440, 262, 400, 256, 330], 40, '#c48aa0', '#eab8c0'); c.translate(14, 0); YB.tac(c, 484, r, { murekkep: '#8a3a78', koyu: '#d878b4', orta: '#f7a2cc', acik: '#ffc6e0', isik: '#ffeaf4', cicek: '#fffafa' }, 'top'); }); await nf();
    hucre(9, () => { sap([256, 500, 250, 440, 262, 400, 256, 330], 40, '#b98a90', '#dcb4b0'); c.translate(14, 0); YB.tac(c, 484, r, { murekkep: '#1f5a5a', koyu: '#3f9f8a', orta: '#66c79c', acik: '#98e2ac', isik: '#d6f8c0', cicek: '#fff4fa' }, 'top'); }); await nf();
    hucre(10, () => { c.save(); c.translate(4, 34); c.scale(.97, .90); YB.tac(c, 256, r, { murekkep: '#1f5a50', koyu: '#3f9f7c', orta: '#62c08a', acik: '#92dc98', isik: '#ccf5b0' }, 'cali'); c.restore(); [[62, 176, 22, 0], [116, 122, 25, 1], [178, 158, 23, 2], [212, 206, 18, 0], [122, 200, 22, 2], [40, 214, 15, 1]].forEach(q => { const K = [['#ffe3ef', '#ff9cc4', '#dd5590'], ['#fffdf6', '#fff0dc', '#f0b8a0'], ['#ffe9b8', '#ffc27e', '#f0885e']][q[3]]; gul(q[0], q[1], q[2], K[0], K[1], K[2], 3.4); }); });
    hucre(11, () => { [[70, 96], [128, 58], [188, 104]].forEach(([x, y]) => sap([128, 244, 128, 190, x, 160, x, y], 6)); yap(122, 246, 96, 20, -.8); yap(134, 246, 100, 20, .8); yap(128, 246, 74, 18, -.2); papatya(70, 96, 42, '#ffffff', '#fff2f8', '#ffc0da', 10, .28, .9, 1); papatya(188, 104, 40, '#ffe0ee', '#ffb4d2', '#f07cae', 10, .28, .9, 1); papatya(128, 56, 44, '#fff6c8', '#ffe07a', '#f7a94e', 10, .28, .9, 1); });
    hucre(12, () => { for (const [x, y, a] of [[60, 70, 0], [196, 78, 1], [128, 34, 2], [94, 96, 1], [166, 100, 0]]) { sap([128, 244, 128, 190, x, 170, x, y + 60], 5); for (let j = 8; j >= 0; j--) for (const s of [-1, 1]) sek(() => c.ellipse(x + s * (4 + j * 1.0), y + j * 12, 9 + j * .3, 8, s * .4, 0, 7), [['#d8c4ff', '#a98cf0'], ['#ffc4de', '#f08cba'], ['#bfe6ff', '#7fb4f4']][a][(j + (s > 0)) % 2], null, 2.6); } yap(120, 246, 84, 17, -.75); yap(136, 246, 84, 17, .75); });
    hucre(13, () => { for (const [x, l, a, k] of [[96, 90, -.7, 0], [160, 96, .7, 0], [112, 132, -.25, 1], [146, 126, .28, 1], [128, 104, .02, 0]]) yap(x, 246, l, 15, a, k ? '#b8f09a' : '#8fdf8b', k ? '#4fb67c' : '#379e74'); });
    hucre(14, () => { // taçlı kuğu
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(128, 230, 112, 12, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(120,170,226,.55)'; c.beginPath(); c.ellipse(128, 231, 96, 8, 0, 0, 7); c.fill();
      sek(() => { c.moveTo(20, 128); c.bezierCurveTo(54, 152, 96, 132, 134, 150); c.bezierCurveTo(176, 150, 140, 96, 152, 66); c.bezierCurveTo(160, 34, 212, 32, 214, 66); c.bezierCurveTo(214, 92, 184, 88, 184, 108); c.bezierCurveTo(184, 130, 218, 146, 214, 184); c.bezierCurveTo(208, 222, 170, 230, 122, 230); c.bezierCurveTo(66, 230, 28, 196, 20, 128); }, lin(0, 40, 0, 230, '#ffffff', '#fff8fc', '#d9d2f4'));
      for (const [x, y, l, a] of [[60, 176, 74, -2.72], [76, 188, 84, -2.84], [98, 200, 90, -2.98]]) { c.save(); c.translate(x + 50, y); c.rotate(a + PI); c.scale(-1, 1); sek(() => { c.moveTo(0, 18); c.bezierCurveTo(l * .3, 34, l * .8, 22, l, -6); c.bezierCurveTo(l * .7, -14, l * .2, -18, 0, -12); c.closePath(); }, lin(0, -18, 0, 26, '#ffffff', '#ece6fb'), null, 3.6, '#8a74b4'); c.restore(); }
      sek(() => { c.moveTo(210, 58); c.quadraticCurveTo(242, 66, 244, 78); c.quadraticCurveTo(226, 86, 206, 80); c.closePath(); }, lin(0, 58, 0, 86, '#ffc85e', '#f58f4c'), null, 4); c.fillStyle = '#3a2450'; c.beginPath(); c.ellipse(190, 62, 9, 11, 0, 0, 7); c.fill(); parla(187, 58, 3.6, 4.2, 0, 1); parla(193, 67, 1.8, 1.8, 0, .9); c.fillStyle = 'rgba(255,140,170,.55)'; c.beginPath(); c.ellipse(180, 80, 9, 6, 0, 0, 7); c.fill();
      sek(() => { c.moveTo(162, 42); c.lineTo(156, 14); c.lineTo(170, 26); c.lineTo(180, 6); c.lineTo(190, 26); c.lineTo(204, 14); c.lineTo(200, 42); c.quadraticCurveTo(181, 34, 162, 42); }, lin(0, 6, 0, 42, '#fff0a0', '#ffc23e'), null, 4); });
    hucre(15, () => { sek(() => { c.ellipse(120, 196, 104, 34, 0, .25, 6.05); c.lineTo(120, 196); c.closePath(); }, lin(0, 162, 0, 230, '#a4eab0', '#4fb68c'), () => { c.strokeStyle = 'rgba(31,90,80,.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(120, 196); c.lineTo(120 + Math.cos(i * .7) * 110, 196 + Math.sin(i * .7) * 36); c.stroke(); } }, 4.4, YK); for (const [n, l, w, k] of [[7, 92, 21, 0], [6, 74, 19, 1]]) for (let i = 0; i < n; i++) { c.save(); c.translate(120, 190); c.rotate(((i + .5) / n - .5) * 2.5); sek(() => { c.moveTo(0, 0); c.bezierCurveTo(-w, -l * .3, -w, -l * .72, 0, -l); c.bezierCurveTo(w, -l * .72, w, -l * .3, 0, 0); }, lin(0, 0, 0, -l, '#ff9cc8', k ? '#ffe6f2' : '#ffc6e0'), null, 3.8); c.restore(); } sek(() => c.ellipse(120, 176, 24, 13, 0, 0, 7), '#ffdc6e', null, 3.6); });
    hucre(16, () => { sap([128, 236, 126, 210, 130, 180, 128, 150], 13, '#c48aa0', '#eab8c0'); const K = () => { for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, x = 128 + 16 * Math.pow(Math.sin(a), 3) * 6.0, y = 92 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 5.4; i ? c.lineTo(x, y) : c.moveTo(x, y); } }; for (let i = 0; i < 34; i++) { const a = i / 34 * 2 * PI, x = 128 + 16 * Math.pow(Math.sin(a), 3) * 6.0, y = 92 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 5.4; YB.yaprak(c, x, y, 17, Math.atan2(y - 90, x - 128) + (r() - .5), '#66c79c', YK, 3); } sek(K, lin(40, 10, 200, 180, '#a8ea9c', '#5cc08c', '#36997c'), () => { for (let i = 0; i < 90; i++) { const x = 30 + 196 * r(), y = 10 + 170 * r(); c.globalAlpha = .7; YB.yaprak(c, x, y, 13, r() * 6.28, x + y < 190 ? '#ccf5b0' : i % 2 ? '#8fdc9c' : '#3f9f7c'); } c.globalAlpha = 1; }, 4.4, YK); for (const [x, y, k] of [[74, 62, 0], [172, 56, 1], [128, 100, 2], [96, 112, 1], [158, 108, 0], [126, 146, 0]]) { const q = [['#ffe3ef', '#ff9cc4', '#dd5590'], ['#fffdf6', '#fff0dc', '#f0b8a0'], ['#ffe9b8', '#ffc27e', '#f0885e']][k]; gul(x, y, 14, q[0], q[1], q[2], 2.8); } sek(() => { c.moveTo(94, 206); c.lineTo(162, 206); c.lineTo(152, 246); c.lineTo(104, 246); c.closePath(); }, lin(94, 0, 162, 0, '#fff6e8', '#ffd9d0', '#e4a8c4'), null, 4.4); sek(() => c.roundRect(86, 196, 84, 14, 7), lin(0, 196, 0, 210, '#fff0a0', '#ffc23e'), null, 4.4); });
    hucre(17, () => { const kanat = (x, y, rx, ry, a, R) => { c.save(); c.translate(x, y); c.rotate(a); sek(() => c.ellipse(0, 0, rx, ry, 0, 0, 7), rad(-rx * .2, 0, 2, rx * 1.2, ...R), () => { c.fillStyle = 'rgba(255,255,255,.65)'; for (const q of [[.55, -.3, .15], [.62, .25, .12], [.2, .05, .2]]) { c.beginPath(); c.ellipse(rx * q[0], ry * q[1], rx * q[2], rx * q[2], 0, 0, 7); c.fill(); } }, 7); c.restore(); }; kanat(130, 176, 82, 50, .62, ['#ffd3ea', '#ffa0cc', '#c886f2']); kanat(136, 92, 104, 62, -.52, ['#fff0c4', '#ffb4d6', '#a98cf6']); });
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; d.onUpdate = () => { d.onUpdate = null; setTimeout(() => { if (d.image === t) { t.width = t.height = 1; } }, 0); }; return d;
  }
  function bitkiAg(pus, renk, sira) {
    BL.sort((a, b) => a[2] - b[2]); const P = [], U = [], M = [], I = []; for (const [x, y, z, k, w, ay, hz] of BL) { const [X, Y, W, H, ax, ae] = HC[k], n = P.length / 3, h = w * H / W; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(q => { P.push(x + (q[0] - ax) * w, y + (q[1] - 1 + ae) * h, z); U.push((X + 3 + (ay ? 1 - q[0] : q[0]) * (W - 6)) / 2048, 1 - (Y + 3 + (1 - q[1]) * (H - 6)) / 1024); M.push(x, hz || 0, k === 14 || k === 15 ? 0 : k < 8 ? q[1] * .035 * h : q[1] * .02 * w, z > 13.5 ? 2 : k === 14 || k === 15 ? 1 : 0); }); I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); } BL = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { uT: u.uT, uZ: u.uZ, uSev: u.uSev, uD: { value: doku }, uP: { value: pus }, uC: { value: L3(renk) } }, vertexShader: 'attribute vec4 aM; uniform float uT,uZ,uSev; varying vec2 vU; void main(){ vU=uv; vec3 p=position; float cx=aM.x; if(aM.y!=0.){ float n=mod(cx+uT*aM.y+90.,220.)-90.; p.x+=n-cx; cx=n; } p.x+=aM.z*sin(uZ*1.15+aM.x); if(aM.w>1.5){ float s=smoothstep(17.,22.,-(modelViewMatrix*vec4(cx,0.,p.z,1.)).z); p.x=cx+(p.x-cx)*s; p.y*=s; } else p.y+=aM.w*(.10*sin(uT*1.1+aM.x)); p.xz+=(p.x-cx)*(normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]))-vec2(1.,0.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `uniform sampler2D uD; uniform float uP; uniform vec3 uC; varying vec2 vU; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.35) discard; gl_FragColor=vec4(mix(c.rgb,uC,uP),smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }), o = new THREE.Mesh(g, m); o.name = 'bitki'; o.frustumCulled = false; o.renderOrder = sira; return o;
  }
  /* kelebekler: iki kanat levhası gövde çizgisinde katlanır */
  function kelebekler() {
    const L = [[2, 4.2, -9, .62, 0], [9.5, 7.5, -12, .74, 1.7], [-6, 6, -8, .70, 3.1], [44, 6.5, -10, .72, 4.4], [36, 9, -13, .66, 5.6], [14, 11, -15, .60, 2.5]], P = [], U = [], A = [], B = [], I = [], [X, Y, W, H] = HC[17];
    for (const [x, y, z, b, f] of L) for (const s of [-1, 1]) { const n = P.length / 3; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(q => { P.push(x, y, z); A.push(s * q[0] * b, (q[1] - .5) * b, s, f); U.push((X + 26 + q[0] * (W - 30)) / 2048, 1 - (Y + 4 + (1 - q[1]) * (H - 8)) / 1024); }); I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, toneMapped: false, uniforms: { uZ: u.uZ, uD: { value: doku } }, vertexShader: 'attribute vec4 aA; uniform float uZ; varying vec2 vU; void main(){ vU=uv; float f=aA.w; vec3 p=position+vec3(2.6*sin(uZ*.31+f)+.7*sin(uZ*.9+f*2.),1.2*sin(uZ*.47+f*3.)+.25*sin(uZ*7.+f),.8*cos(uZ*.4+f)); float k=.25+.75*abs(sin(uZ*5.5+f*4.)); vec2 q=vec2(aA.x*k,aA.y+abs(aA.x)*(1.-k)*.35); float r=.35*sin(uZ*.5+f); q=vec2(q.x*cos(r)-q.y*sin(r),q.x*sin(r)+q.y*cos(r)); vec4 v=modelViewMatrix*vec4(p,1.); v.xy+=q; gl_Position=projectionMatrix*v; }', fragmentShader: `uniform sampler2D uD; varying vec2 vU; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.35) discard; gl_FragColor=vec4(c.rgb,smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -12; return o;
  }

  /* ---------- zemin: altıgen taş avlu, altın kakmalar, bordür, önde ve arkada çimen, göle inen yamaç ---------- */
  function zemin() {
    const S = [[-15.5, -1.5], [-8.6, 0], [70, 0]], P = [], N = [], I = []; for (const [z, y] of S) for (const x of [-420, 520]) { P.push(x, y, z); N.push(0, 1, 0); } for (let i = 0; i < 2; i++) { const n = i * 2; I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2)); g.setIndex(I);
    const m = MV.boya({ isl: 0, ortam: false, desen: `duz=1.; vec3 altin=R(255.,206.,104.), cz=R(150.,112.,170.); float z=p.z;
      if(z>-7.6&&z<10.){ // altıgen taşlar
        vec2 q=p.xz/1.45, h=vec2(1.7320508,1.), a1=mod(q,h)-h*.5, b1=mod(q-h*.5,h)-h*.5, g=dot(a1,a1)<dot(b1,b1)?a1:b1, id=floor((q-g)*2.+.5); vec2 e=abs(g); float d=.5-max(e.y,dot(e,vec2(.8660254,.5))), r=hs(id*.37+3.), g2=gr(p.xz*vec2(.35,.8));
        c=r>.72?R(243.,222.,246.):r>.44?R(255.,240.,222.):r>.20?R(252.,230.,226.):R(228.,226.,250.); c=mix(c,c*vec3(.93,.88,.96),smoothstep(.62,.30,g2)*.6); c=mix(c,min(c*1.05+.02,1.),ks(.06,d)*step(g.y,-.05+.2*g.x)*.6);
        float w=fwidth(p.x)+fwidth(p.z)*.5; c=mix(c,R(208.,178.,214.),(1.-smoothstep(.028,.028+w*.6+.01,d))*.80);
        float v=step(.86,hs(id*.61+11.)); float an=atan(g.x,g.y), y=abs(fract(an/6.2832*6.)-.5)*2., s=length(g)-mix(.36,.15,y); c=mix(c,mix(altin,vec3(1.),.15),(1.-ks(0.,s))*v*.85); c=mix(c,R(222.,150.,110.),(ks(-.03,s)-ks(.01,s))*v*.6); // altın çiçek kakma
        vec2 g3=p.xz*vec2(.7,1.), gi=floor(g3), gf=fract(g3)-.5-(vec2(hs(gi),hs(gi+3.))-.5)*.6; float aa=hs(gi+7.)*6.28; gf=vec2(cos(aa)*gf.x-sin(aa)*gf.y,sin(aa)*gf.x+cos(aa)*gf.y); c=mix(c,hs(gi+5.)>.5?R(255.,160.,196.):R(255.,250.,246.),(1.-ks(1.,length(gf/vec2(.10,.055))))*step(.66,hs(gi+9.))*.9);
        vec2 o=vec2(p.x,p.z+.3); float ra=length(o); if(ra<3.){ float n=atan(o.y,o.x)/6.2832; c=mix(c,altin,1.-ks(2.85,ra)); c=mix(c,R(196.,176.,246.),1.-ks(2.62,ra)); float pe=abs(fract(n*8.)-.5)*2.; c=mix(c,R(255.,196.,222.),1.-ks(mix(2.5,1.5,pow(pe,2.2)),ra)); c=mix(c,R(255.,240.,246.),1.-ks(mix(2.0,1.0,pow(abs(fract(n*8.+.5)-.5)*2.,2.2)),ra)); c=mix(c,altin,1.-ks(.85,ra)); } // sapanın yeri: gül madalyon
        float ke=min(z+7.6,10.-z); c=mix(c,R(255.,248.,236.),1.-ks(.62,ke)); float x=p.x*.9; c=mix(c,altin,(ks(.18,ke)-ks(.34,ke))); c=mix(c,cz,(ks(.58,ke)-ks(.58+.05+w*.5,ke))*.75); c=mix(c,R(222.,196.,220.),(1.-smoothstep(.02,.02+w,abs(fract(p.x*.28)-.5)/.28))*(1.-step(.60,ke))*.8); }
      else { vec2 q=vec2(p.x*.16+.05*z,z*.42); float n=gr(q)*.6+gr(q*2.3+5.)*.4; c=mix(R(120.,204.,132.),R(152.,222.,138.),ks(.44,n)); c=mix(c,R(190.,238.,152.),ks(.63,n)*.85); vec2 t=p.xz*vec2(1.5,.9), i=floor(t), f=fract(t)-.5; float h=hs(i); c=mix(c,h>.93?R(255.,196.,222.):h>.86?R(255.,250.,240.):R(255.,232.,140.),(1.-ks(.13,length((f+(h-.5)*.4)*vec2(1.,1.5))))*step(.80,h));
        c=mix(c,R(74.,158.,128.),(1.-ks(.55+.25*abs(sin(p.x*2.1))*1.,z<0.?(-7.6-z):(z-10.)))*.55); c=mix(c,R(86.,176.,140.),(1.-ks(-11.2+.35*sin(p.x*.8)+.2*sin(p.x*2.3),z))*.6); c=mix(c,R(255.,238.,204.),1.-ks(-12.0+.3*sin(p.x*.6+1.),z)); }
      { float w=fwidth(z)*.8+.03, l=min(abs(z+7.6),abs(z-10.)); c=mix(c,R(96.,62.,122.),(1.-smoothstep(.03,.03+w,l))*.9); }` });
    const o = new THREE.Mesh(g, m); o.renderOrder = -30; o.frustumCulled = false; return o;
  }

  /* ---------- süzülen ışık tohumları (0) ve şatonun çevresindeki yıldız tozu (1; sevinince coşar) ---------- */
  function isiltilar() {
    const P = [], A = [], K = [], I = [], r = MV.rasgele(8), ek = (x, y, z, s, k) => { const n = P.length / 3, f = r() * 6.28; for (let j = 0; j < 4; j++) { P.push(x, y, z); A.push(j % 2 ? 1 : -1, j > 1 ? 1 : -1, s, f); K.push(k); } I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); };
    for (let i = 0; i < 44; i++) ek(-40 + 120 * r(), 24 * r(), -24 + 17 * r(), .34 + .26 * r(), 0); for (let i = 0; i < 40; i++) { const a = r() * 6.28, q = 3 + 13 * r(); ek(SX + Math.cos(a) * q, SY + 5 + 36 * r() * (1 - q / 24), SZ + 5, .7 + .9 * r(), 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aA; attribute float aK; uniform float uT,uZ,uSev; varying vec4 v; void main(){ vec3 p=position; float f=aA.w, s=aA.z, k; if(aK<.5){ p.y=mod(p.y+uZ*(.28+.05*f),25.)-.6; p.x+=1.5*sin(uZ*.27+f*3.)+.4*sin(uZ*.8+f); k=smoothstep(-.6,1.5,p.y)*(1.-smoothstep(20.,24.4,p.y))*(.72+.28*sin(uT*1.3+f*5.)); s*=1.+.35*uSev; } else { k=pow(max(0.,sin(uT*(.9+1.6*uSev)+f*5.)),3.)*(.55+.45*uSev); s*=(.5+k)*(1.+.25*uSev); } v=vec4(aA.xy,k,aK*10.+mod(f*7.,3.)); vec4 q=modelViewMatrix*vec4(p,1.); q.xy+=aA.xy*s; gl_Position=projectionMatrix*q; }',
      fragmentShader: `precision highp float; varying vec4 v; void main(){ vec2 p=v.xy; float a; vec3 c;
        if(v.w<5.){ float r=length(p), an=atan(p.x,p.y); float gl=exp(-r*r*5.)*.55*(1.-smoothstep(.8,1.,r)); c=v.w<1.?vec3(1.,.93,.62):v.w<2.?vec3(1.,.80,.92):vec3(.80,.92,1.); a=gl; float w=fwidth(r)+.01; float t=abs(fract(an/6.2832*9.)-.5)*r*.7, tu=(1.-smoothstep(.012,.012+w,t))*step(-.1,p.y)*step(r,.72)*step(.15,r)+(1.-smoothstep(.055,.055+w,length(vec2(t,r-.72))))*step(-.1,p.y); a=max(a,min(tu,1.)*.85); c=mix(c,vec3(1.),min(tu,1.)*.8); float cek=1.-smoothstep(.13,.13+w,length(p*vec2(1.3,.8)+vec2(0.,.05))); a=max(a,cek); c=mix(c,vec3(1.,.99,.90),cek); a*=v.z; }
        else { vec2 q=abs(p); float e=pow(q.x+1e-4,.55)+pow(q.y+1e-4,.55), w=fwidth(e); a=(1.-smoothstep(.92-w,.92+w,e))*smoothstep(.02,.25,v.z)*.95; c=vec3(1.,.97,.80); }
        if(a<.01) discard; gl_FragColor=vec4(c,a); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -14; return o;
  }

  /* ---------- kurulum ---------- */
  async function kur(ctx) {
    if (grup) birak(); const G = grup = new THREE.Group(); G.name = 'yer_masal'; const nf = MV.nefes || (() => 0), r = MV.rasgele(77); sev = 0; BL = [];
    atlas = bulutAtlasi(ctx.cizici); atik.push(atlas); G.add(gokyuzu()); await nf(0); doku = await bitkiDoku(); atik.push(doku); await nf(0);
    G.add(bulutKatmani([{ h: 0, x: -60, y: 58, z: -164, b: 8, hiz: .30 }, { h: 3, x: 4, y: 66, z: -166, b: 8.5, hiz: .34, t: 1 }, { h: 1, x: 84, y: 60, z: -163, b: 7.6, hiz: .28 }, { h: 2, x: 130, y: 47, z: -162, b: 5.6, hiz: .22 }, { h: 2, x: -20, y: 42, z: -162, b: 5, hiz: .25, t: 1 }, { h: 0, x: 170, y: 66, z: -165, b: 8, hiz: .3, t: 1 }], ['fff6f4', 'ffdfe6', 'eebfe0', 'eebfe0', 'b98ac8'], -95, { x0: -130, x1: 220, kal: .8 }), tepeler(), gol()); await nf(0);
    G.add(bulutKatmani([[4, -96, 4.6, 5], [6, -70, 4.2, 4.6], [5, -44, 4.6, 4.4], [7, -18, 4.0, 3.8], [6, 100, 4.2, 4.2], [4, 124, 4.4, 4.8], [7, 150, 4.6, 5]].map(b => ({ h: b[0], x: b[1], y: b[2], b: b[3], z: -119 })), ['fffaf6', 'ffe9ec', 'f2cfe6', 'ffe2e0', 'cfa6d2'], -86, { dip0: 5, dip1: 0, kal: .7 })); // gölün ucunda sis
    { const Y = Yigin(); sato(Y); await nf(0); const M = malzeme(.07, 'ffe0e6', [SY - 3, SY + 6, .12]); satoPus = M.userData.pus; G.add(await ag3(Y, M, '7a4a94', 9, -80, MV.pc ? [SX + 14] : [])); }
    /* şato adasının bahçesi, gölde kuğular ve nilüferler */
    for (const [x, z, k, w, a] of [[-13.4, 2, 8, 5.6, 0], [-11.2, 4.2, 9, 4.2, 1], [13.2, 2.4, 9, 5.2, 0], [11.0, 4.2, 8, 4.4, 1], [-6.4, 6.0, 10, 3.6, 0], [6.4, 6.0, 10, 3.6, 1], [-9.2, 5.8, 9, 3.0, 0], [9.0, 5.8, 8, 3.0, 0], [-3.9, 6.6, 10, 2.8, 1], [3.9, 6.6, 10, 2.8, 0], [34.4, 3, 8, 4.0, 1], [43.6, 3.4, 9, 3.8, 0], [36.4, 6, 10, 2.2, 0], [41.4, 6, 10, 2.2, 1]]) BL.push([SX + x, x > 30 ? 4.4 : z < 5 ? 5.0 : 4.7, SZ + z, k, w, a]);
    G.add(bitkiAg(.14, 'ffe0e6', -70));
    for (const [x, z, w, h] of [[16, -40, 3.4, .5], [9.5, -42, 2.7, .5], [58, -48, 3.2, .42], [96, -44, 3.4, .5]]) BL.push([x, golY(z) - .1, z, 14, w, 0, h]);
    for (const [x, z, w, a] of [[5, -22, 1.9, 0], [7.6, -24, 1.5, 1], [-9, -23, 1.9, 1], [19, -27, 1.7, 0], [38, -23, 1.9, 1], [41, -25, 1.5, 0], [56, -24, 1.9, 0], [-24, -26, 2.0, 0]]) BL.push([x, golY(z) - .15, z, 15, w, a, 0]);
    G.add(bitkiAg(.07, 'ffe6ec', -60)); await nf(0);
    G.add(zemin());
    { const Y = Yigin(); fener(Y, -9.6, -6.9, 2.9, 0); fener(Y, 8.2, -7.0, 2.7, 1); fener(Y, 41, -7.0, 2.9, 2); fener(Y, 57, -7.0, 2.9, 0); fener(Y, -26, -7.0, 2.9, 1); fener(Y, 73, -7.0, 2.9, 1); G.add(await ag3(Y, malzeme(.03, 'ffe6d6', [-60, -59, 0]), '4a2560', 6, -29, [])); }
    /* kıyı bahçesi: solda, sapanla kule arasında ve sağda dev çiçekler; kulenin arkasında yalnız alçak çiçekler */
    for (const [x, z, k, w, a] of [[-6.4, -10.8, 0, 4.3], [-9.6, -11.6, 4, 4.9, 1], [-13.0, -10.6, 7, 4.4], [-16.6, -11.8, 2, 5.0], [-20.6, -10.8, 3, 4.6, 1], [-24.6, -11.6, 6, 4.6], [-29, -11, 1, 4.8], [-34, -11.5, 5, 4.6], [-39, -11, 0, 5], [-45, -11.5, 4, 5],
      [11.6, -11.2, 3, 3.7], [13.8, -11.9, 6, 4.1, 1], [9.6, -11.8, 5, 2.9],
      [37.6, -11.6, 7, 3.6], [40.6, -11.9, 2, 4.4, 1], [44.4, -11.2, 0, 4.5], [48.2, -11.9, 4, 5.0], [52.4, -11.2, 1, 4.8, 1], [56.6, -11.8, 3, 5.0], [61.2, -11.2, 6, 4.9], [66, -11.8, 7, 5, 1], [71, -11.2, 5, 5], [77, -11.8, 0, 5], [84, -11.4, 4, 5], [92, -11.8, 2, 5]]) BL.push([x, -.55, z, k, w, a]);
    for (let x = -48; x < 100; x += 3.0 + 2.6 * r()) { const kl = x > 13 && x < 36; BL.push([x, -.12, -9.0 - .5 * r(), kl ? (r() < .55 ? 13 : 11) : [10, 11, 12, 10, 13][Math.floor(r() * 5)], kl ? 1.5 + .5 * r() : 2.1 + 1.0 * r(), r() < .5 ? 1 : 0]); }
    for (const [x, w, a] of [[-4.6, 2.9, 0], [5.6, 2.5, 1], [34.6, 2.7, 0], [48.6, 3.0, 1], [-18, 3, 1], [65, 3, 0]]) BL.push([x, 0, -8.3, 16, w, a]);
    G.add(bitkiAg(.03, 'ffe6ec', -28));
    /* öndeki çimen: küçük çiçekler, kenarda iri olanlar */
    for (let x = -30; x < 78; x += 1.2 + 1.7 * r()) { const z = 10.6 + 4.4 * r(), on = x > -11 && x < 3; BL.push([x, -.04, on ? z + 1.6 : z, on ? 13 : [11, 13, 12, 13, 10, 11][Math.floor(r() * 6)], on ? .8 : 1.15 + .7 * r(), r() < .5 ? 1 : 0]); }
    for (const [x, z, k, w] of [[-14.5, 12.6, 0, 1.7], [-16.4, 13.4, 3, 1.9], [47, 11.6, 7, 1.8], [49, 12.6, 6, 1.8]]) BL.push([x, -.05, z, k, w, 0]);
    for (let i = 0; i < 90; i++) BL.push([-52 + 116 * r(), -.04, 15.5 + 32 * r() * r(), [11, 11, 13, 12, 10][i % 5], 1.0 + .5 * r(), i % 2]); // önde seyrek çiçekler; kameraya yaklaşınca küçülüp kaybolur
    G.add(bitkiAg(0, 'ffffff', -20), kelebekler(), isiltilar()); return G;
  }
  function guncelle(dt) { if (!grup) return; dt = dt || 0;
    if (satoPus) { const a = MV.oyun && MV.oyun.asama, h = a === 'giris' || a === 'ucus' ? .30 : .07; satoPus.x += (h - satoPus.x) * (1 - Math.exp(-2.2 * dt)); } // kuleye yakın kadrajda şato arkada kalır: soluklaşır, kule okunur
    u.uT.value += dt; sev = Math.max(0, sev - dt * .35); const s = Math.min(1, sev); u.uSev.value += (s - u.uSev.value) * (1 - Math.exp(-4 * dt)); u.uZ.value += dt * (1 + 1.2 * u.uSev.value); }
  function birak() { if (!grup) return; grup.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.dispose(); const i = MV.boyalar ? MV.boyalar.indexOf(o.material) : -1; if (i >= 0) MV.boyalar.splice(i, 1); } }); atik.forEach(a => a.dispose()); atik = []; BL = []; if (grup.parent) grup.parent.remove(grup); grup = atlas = doku = satoPus = null; sev = u.uSev.value = 0; }
  MV.yer = MV.yer || {};
  MV.yer.masal = { kur, guncelle, birak, sevin: g => { sev = Math.min(2, sev + (g || 1)); }, isik: { ortam: 'fff6fb', golge: ['6a4a92', .34], pus: 'ffe0e6' } };
  if (MV.on) { MV.on('kurtuldu', () => { if (grup) sev = 2; }); MV.on('pop', () => { if (grup) sev = Math.min(2, sev + .6); }); }
})();
