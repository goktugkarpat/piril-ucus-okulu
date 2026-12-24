/* Dünya: GÖK. Gün batımında bulutların üstü: bulut şatosu, gökkuşağı köprüleri, yüzen adalar (yel değirmeni, şelale), sıcak hava balonları, beyaz kuşlar, bulut denizinde yüzen balina.
   Zemin: şatonun taş terası (üstü y=0), altında bulutlar. Sahibi: yer_gok ajanı.
   MV.yer.gok = { kur(ctx) → grup, guncelle(dt, t), isik, birak(), sevin(güç) }.  Çizim sırası -100..-20 (arka), ön bulutlar 4. Kamerayı ctx.kamera'dan okur; hangi kamera olursa olsun boşluk görünmez. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), kar = (a, b, t) => a + (b - a) * t, rgb = s => { const n = parseInt(s, 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }, L3 = s => new THREE.Color('#' + s);
  const u = { uT: { value: 0 }, uZ: { value: 0 }, uSev: { value: 0 }, uSuru: { value: new THREE.Vector3() }, uKuyruk: { value: 0 } };
  let grup = null, atik = [], balina = null, sev = 0, balT = 6, kamera = null, atlas = null;

  /* ---------- gökyüzü: bakış yönüne bağlı (kamera kayınca durur, en uzak katman) ---------- */
  const GUNES = new THREE.Vector2(-.15, .055);
  function gokyuzu() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: u.uT, uSev: u.uSev, uTers: { value: new THREE.Matrix4() }, uGun: { value: GUNES } }, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'uniform mat4 uTers; varying vec3 vD; void main(){ vec4 a=uTers*vec4(position.xy,1.,1.); vec4 b=uTers*vec4(position.xy,-1.,1.); vD=a.xyz/a.w-b.xyz/b.w; gl_Position=vec4(position.xy,.9999,1.); }',
      fragmentShader: `precision highp float; varying vec3 vD; uniform float uT,uSev; uniform vec2 uGun;
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return gr(p)*.55+gr(p*2.1+7.)*.29+gr(p*4.3+3.)*.16; }
      void main(){
        vec2 q=vD.xy/max(-vD.z,1e-3); float e=q.y;
        vec3 c=mix(vec3(1.,.78,.60),vec3(1.,.895,.71),smoothstep(-.07,.045,e)); c=mix(c,vec3(.80,.925,.93),smoothstep(.03,.13,e)); c=mix(c,vec3(.56,.83,.955),smoothstep(.10,.23,e)); c=mix(c,vec3(.41,.70,.93),smoothstep(.20,.42,e));
        vec2 d=q-uGun; float r=length(d), a=atan(d.x,d.y);
        float is=.5+.5*sin(a*13.+.6*sin(a*5.)+uT*.045); is=smoothstep(.42,.62,is)*smoothstep(.03,.12,r)*exp(-r*5.2); c+=vec3(1.,.80,.48)*is*(.13+.12*uSev);
        c=mix(c,vec3(1.,.95,.74),exp(-r*r*58.)*.72); c=mix(c,vec3(1.,.985,.87),exp(-r*r*420.)*.55);
        /* ince tül bulutlar: fırça izi gibi, iki basamak */
        vec2 p=vec2(q.x*5.+e*4.-uT*.006,e*34.-q.x*3.); float n=fb(p+vec2(fb(p*.6)*1.6,0.)), ma=smoothstep(.06,.11,e)*(1.-smoothstep(.26,.36,e)), w=fwidth(n)+.012;
        float t1=smoothstep(.60-w,.60+w,n), t2=smoothstep(.69-w,.69+w,n); c=mix(c,vec3(1.,.90,.84),t1*ma*.42); c=mix(c,vec3(1.,.97,.90),t2*ma*.55);
        c=mix(c,vec3(1.,.985,.90),smoothstep(.0290,.0278,r)*.97);
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(c,1.); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -100; o.onBeforeRender = (r, s, k) => { m.uniforms.uTers.value.copy(k.matrixWorld).setPosition(0, 0, 0).multiply(k.projectionMatrixInverse); }; return o;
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

  /* sırt sırası: dolgunun üst kenarını örten, üst üste binen alçak bulutlar */
  const sira = (x0, x1, y, b, z, tohum) => { const r = MV.rasgele(tohum), L = []; for (let x = x0, i = 0; x < x1; x += b * (1.75 + .5 * r()), i++) L.push({ h: 4 + (i * 3 + tohum) % 4, x, y: y + b * .22 * (r() - .5), b: b * (.88 + .28 * r()), t: r() < .5 ? 1 : 0, z }); return L; };

  /* ---------- 3B parçalar: tek ağda toplanır, hareketi köşe bilgisi taşır ----------
     aO: (tür, ağırlık, faz, hız/boy) 1 bayrak · 2 dönen · 4 kanat · 5 balon · 6 kuyruk; aV: (eksen xyz, süzülme fazı) */
  const HB = 'attribute vec4 aO,aV; uniform float uT,uZ,uSev,uKuyruk; uniform vec3 uSuru; vec2 dn2(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }\n';
  const HK = `{ vec3 q=transformed; float n=aO.x, w=aO.y;
    if(n>.5){
      if(n<1.5){ float f=uZ*4.2-w*5.+aO.z; q.y+=w*aO.w*(.22*sin(f)-.10*w); q.z+=w*aO.w*.35*sin(f+1.); }
      else if(n<2.5) q.xy=aV.xy+dn2(q.xy-aV.xy,uZ*aO.w+aO.z);
      else if(n<4.5){ float f=uT*aO.w+aO.z, a=.30+.62*sin(f)*smoothstep(-.35,.25,sin(uT*.55+aO.z*.7)); a+=.35*abs(w)*.25*cos(f); float l=abs(w); q.y+=l*sin(a); q.z=aV.z+(q.z-aV.z)*cos(a); q+=uSuru+vec3(.7*sin(uT*.5+aO.z),.35*sin(uT*.8+aO.z*1.7)-.12*sin(f),0.); }
      else if(n<5.5){ q.xy=aV.xy+dn2(q.xy-aV.xy,.045*sin(uT*.6+aO.z)*(1.+uSev*2.)); q.x+=aO.w*sin(uT*.055+aO.z); q.y+=.9*sin(uT*.33+aO.z*2.)+uSev*1.2*sin(uT*1.6+aO.z); }
      else q.y+=w*w*uKuyruk*aO.w;
    }
    if(aV.w>0.) q.y+=.55*sin(uT*.42+aV.w*3.7); transformed=q; }
    `;
  function hareket(m, ek) { const e = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { e(s); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace(/void main\(\)\s*\{/, HB + 'void main(){').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + HK).replace('#include <defaultnormal_vertex>', 'if(aO.x>1.5&&aO.x<2.5) objectNormal.xy=dn2(objectNormal.xy,uZ*aO.w+aO.z);\n#include <defaultnormal_vertex>'); if (ek) ek(s); }; m.customProgramCacheKey = () => k() + 'gok' + (ek ? 'p' : ''); return m; }
  /* uv.x = tür*2 + u(0..1), uv.y = v */
  const DESEN = `float tu=floor(vU.x*.5+.001), a=vU.x-tu*2., b=vU.y; vec3 c0=c; float lek=gr(p.xy*.55+p.z)*.6+gr(p.xy*1.7+3.)*.4;
    if(tu<.5){ c=mix(c,c*vec3(.93,.89,.96),smoothstep(.45,.62,lek)*.7); }
    else if(tu<1.5){ vec2 q=vec2(a*uTas.x,b*1.15); float s=floor(q.y); q.x+=.5*mod(s,2.)+hs(vec2(s,2.))*.3; vec2 i=vec2(floor(q.x),s), f=fract(q); float h=hs(i+4.);
      vec2 g2=min(f,1.-f)/vec2(1.,1.15); float ke=1.-sb(.085,min(g2.x,g2.y)); c=mix(c,c*(h>.5?vec3(.95,.90,.95):vec3(1.05,1.03,.98)),step(.62,abs(h-.5)*2.)); c=mix(c,c0*vec3(.80,.66,.80),ke*step(.40,hs(i+9.))*.75); }
    else if(tu<2.5){ vec2 q=vec2(a*uTas.y,b*1.5); float s=floor(q.y); q.x+=.5*mod(s,2.); vec2 f=fract(q)-vec2(.5,.95); float h=hs(vec2(floor(q.x),s)); float r=length(f*vec2(1.,.92)); c=mix(c*vec3(.70,.66,.82),c*(1.+.10*(h-.5)),1.-sb(.60,r)); c=mix(c,min(c*1.18+.02,1.),(1.-sb(.40,r))*sb(.28,r)*.35); }
    else if(tu<3.5){ float n=gr(p.xz*1.3)*.6+gr(p.xz*3.1)*.4; c=mix(c,c*vec3(.80,.93,.82),ks(.55,n)*.6); c=mix(c,min(c*vec3(1.16,1.08,.95),1.),ks(.66,gr(p.xz*2.2+9.))*.6); c=mix(c,c0*vec3(.72,.86,.78),ks(.55,b)*.55); }
    else if(tu<4.5){ float s=p.y*.50+.30*sin(p.x*.55+p.z)+.13*sin(p.x*1.7+2.); float i=floor(s); c*=mix(.93,1.07,hs(vec2(i,1.))); c=mix(c,c0*vec3(.74,.62,.76),(1.-sb(.09,fract(s)))*step(.52,gr(vec2(p.x*.8+i*3.,i)))*.75); c=mix(c,min(c*1.12+.03,1.),(1.-sb(.30,abs(fract(s)-.26)))*step(.60,gr(vec2(p.x*.6+i*5.,i+7.)))*.55); c=mix(c,c0*vec3(.70,.66,.80),(1.-smoothstep(.02,.16,b))*.75); }
    else if(tu<5.5){ duz=1.; isl=0.; vec2 q=vec2(a,b)*2.-1.; c=mix(c,c*vec3(1.,.80,.62),smoothstep(-.4,1.,-q.y)); }
    else if(tu<6.5){ float k=a*12., i=floor(k), f=fract(k); c=mix(c,R(255.,244.,222.),mod(i,2.)); float z=abs(fract(a*24.)-.5)*.10; float ba=ks(.50+z,b)*(1.-ks(.66-z,b)); c=mix(c,mix(c0*vec3(.62,.52,.80),R(255.,214.,96.),ks(.545+z,b)*(1.-ks(.615-z,b))),ba); c=mix(c,c*vec3(.78,.68,.84),(1.-sb(.06,min(f,1.-f)))*.7); }
    else if(tu<7.5){ duz=.75; isl=0.; float k=clamp(a,0.,.999)*6.; int i=int(k); c=i==0?R(255.,138.,146.):i==1?R(255.,186.,122.):i==2?R(255.,232.,140.):i==3?R(158.,228.,160.):i==4?R(132.,208.,250.):R(190.,166.,248.); float f=fract(k); c=mix(c,min(c*1.12+.05,1.),(1.-ks(.34,f))*.55); c=mix(c,c*vec3(.86,.80,.92),ks(.84,f)*.6); }
    else if(tu<8.5){ duz=.8; isl=0.; float s=a*9.+.5*gr(vec2(a*9.,b*2.-uAk*1.2)); float n=gr(vec2(s*1.3,b*2.2+uAk*2.6)); c=mix(R(150.,214.,244.),R(214.,242.,252.),ks(.46,n)); c=mix(c,vec3(1.),ks(.64,n)); c=mix(c,vec3(1.),smoothstep(.80,1.,b)*.9); }
    else if(tu<9.5){ vec2 q=vec2(a*26.,b*13.); float s=floor(q.y); q.x+=.5*mod(s,2.); vec2 i=vec2(floor(q.x),s), f=fract(q)-vec2(.5,.10); float h=hs(i); float r=length(f*vec2(1.05,.95)); c=mix(c,c*vec3(.80,.74,.88),sb(.50,r)*(1.-sb(.60,r))*step(.50,h)*.9); c=mix(c,min(c*1.15+.03,1.),step(.82,h)*(1.-sb(.44,r))*.6); }
    else if(tu<10.5){ vec2 q=vec2(a*22.,b*7.); float s=floor(q.y); q.x+=.5*mod(s,2.); vec2 f=abs(fract(q)-.5); c=mix(c,c*vec3(.66,.52,.56),sb(.40,max(f.x,f.y))*.8); }
    else { float k=dot(vNo,vec3(0.,-1.,.12)); c=mix(c,R(255.,246.,236.),ks(.18+.05*sin(p.x*3.),k)); float bn=step(.78,hs(floor(p.xy*1.5)+2.)); vec2 f=fract(p.xy*1.5)-.5; c=mix(c,R(238.,246.,255.),bn*(1.-ks(.15,length(f)))*(1.-ks(.05,k))*step(-.2,vNo.y)*.8); float ol=abs(fract(p.x*1.6)-.5); c=mix(c,R(226.,196.,220.),(1.-sb(.07,ol))*ks(.42,k)*.8); }
    `;
  function malzeme(pus, renk, alt) { // pus: uzaklık tülü gücü; alt: [y0, y1, güç] dibi bulut rengine karışır
    const m = MV.boya({ isl: .22, yum: .035, ortam: false, desen: DESEN, u: { uTas: { value: new THREE.Vector2(16, 18) }, uAk: u.uT } }); m.vertexColors = true;
    const P = { value: new THREE.Vector4(pus, alt[0], alt[1], alt[2]) }, C = { value: L3(renk) }; m.userData.yerel = 1;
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
  /* taç: tek kapalı kabuk, çok tomurcuklu (küre yığını değil) */
  function tac(tohum, n, d) { const r = MV.rasgele(tohum), T = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + r(), k = Math.sqrt(1 - y * y); T.push(V(Math.cos(a) * k, y, Math.sin(a) * k)); } const g = new THREE.SphereGeometry(1, d, Math.round(d * .62)), p = g.attributes.position, v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let m = 0; for (const t of T) m = Math.max(m, v.dot(t)); const k = .70 + .32 * Math.sqrt(MV.kis((m - .80) / .20, 0, 1)); p.setXYZ(i, v.x * k, v.y * k * (v.y < 0 ? .72 : 1), v.z * k); } g.computeVertexNormals(); return g; }
  const ton = (h, k) => { const c = parseInt(h, 16), f = i => MV.kis(Math.round((c >> i & 255) * k + (k > 1 ? 10 * (k - 1) * 10 : 0)), 0, 255); return (1 << 24 | f(16) << 16 | f(8) << 8 | f(0)).toString(16).slice(1); };
  /* boyalı bitkiler: pembe ve şeftali taç, sarmaşıklar, saksılar; kameraya döner. BL: [x, y, z, hücre, en, süzülme fazı, ayna] */
  let BL = []; const HB2 = [[0, 0, 512, 512, .5, .5], [512, 0, 512, 512, .5, .5], [0, 512, 256, 512, .5, .97], [256, 512, 256, 512, .5, .97], [512, 512, 256, 256, .5, .04], [768, 512, 256, 256, .5, .04], [512, 768, 256, 256, .5, .04], [768, 768, 256, 256, .5, .04]];
  function bitkiDoku() {
    const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(19), YB = MV.yaprakBoya, MK = '#5a3560'; c.lineJoin = c.lineCap = 'round';
    const hucre = (i, f) => { const [x, y, w, h] = HB2[i]; c.save(); c.translate(x, y); c.beginPath(); c.rect(1, 1, w - 2, h - 2); c.clip(); f(); c.restore(); };
    hucre(0, () => { c.translate(6, 6); YB.tac(c, 500, r, { murekkep: '#7a3a6c', koyu: '#d3709f', orta: '#f497bd', acik: '#ffbdd4', isik: '#ffe6ee', cicek: '#fffafa' }, 'top'); });
    hucre(1, () => { c.translate(6, 6); YB.tac(c, 500, r, { murekkep: '#8a4a5c', koyu: '#e08a7c', orta: '#fbae94', acik: '#ffcfae', isik: '#fff0d2', cicek: '#fffaf2' }, 'top'); });
    const cic = (x, y, q, a, b) => { for (const e of [4, 0]) for (let j = 0; j < 5; j++) { c.fillStyle = e ? MK : a; c.beginPath(); c.arc(x + Math.cos(j * 1.257 - 1.57) * q * .62, y + Math.sin(j * 1.257 - 1.57) * q * .62, q * .52 + e, 0, 7); c.fill(); } c.fillStyle = b; c.beginPath(); c.arc(x, y, q * .34, 0, 7); c.fill(); };
    const sar = cc => { const T = [[60, 300, .3], [104, 430, 1.4], [150, 480, 2.2], [196, 360, 3]]; for (const [x, boy, f] of T) { const nok = t => [x + 16 * Math.sin(f + t * 5) * t, 14 + (boy - 40) * t], L = [], n = Math.round(boy / 21); c.beginPath(); for (let i = 0; i <= 20; i++) { const p = nok(i / 20); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.strokeStyle = '#3f6a5a'; c.lineWidth = 5; c.stroke(); for (let i = n; i >= 0; i--) { const u = i / n, p = nok(u), sx = i % 2 ? 1 : -1; L.push([p[0], p[1], 46 * (1 - .42 * u) * (.9 + .2 * r()), 1.57 - sx * (.75 + .3 * r()), ['#6fc184', '#92d98a', '#57ab7e'][i % 3]]); } L.forEach(q => { YB.yaprak(c, q[0], q[1], q[2], q[3], q[4], '#2f5a56', 3.2); c.save(); c.globalAlpha = .45; YB.yaprak(c, q[0] - 2, q[1] + 1, q[2] * .7, q[3], '#c9f2a4'); c.restore(); }); }
      if (cc) [[70, 90, 0], [128, 50, 1], [176, 140, 2], [108, 230, 1], [160, 300, 0]].forEach(q => cic(q[0], q[1], 19, ['#ffb8cc', '#fffdf8', '#ffdf96'][q[2]], ['#ffd25e', '#ffc94f', '#ff9a7a'][q[2]])); };
    hucre(2, () => sar(0)); hucre(3, () => sar(1));
    const saksi = (r1, r2) => { c.beginPath(); c.moveTo(78, 176); c.quadraticCurveTo(80, 236, 104, 244); c.lineTo(152, 244); c.quadraticCurveTo(176, 236, 178, 176); c.closePath(); c.lineWidth = 9; c.strokeStyle = MK; c.stroke(); const g = c.createLinearGradient(78, 0, 178, 0); g.addColorStop(0, '#fffaf0'); g.addColorStop(.45, r1); g.addColorStop(1, r2); c.fillStyle = g; c.fill(); c.beginPath(); c.roundRect(68, 162, 120, 22, 11); c.lineWidth = 9; c.stroke(); const k = c.createLinearGradient(0, 162, 0, 184); k.addColorStop(0, '#fff0b8'); k.addColorStop(.5, '#ffcf68'); k.addColorStop(1, '#e09a52'); c.fillStyle = k; c.fill(); c.fillStyle = '#fff8ea'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? 7 : 15; c.lineTo(128 + Math.cos(a) * q, 213 + Math.sin(a) * q); } c.fill(); };
    const yes = L => L.forEach(q => YB.yaprak(c, 128 + q[0], 168, q[1], -q[2], q[3] ? '#6fc184' : '#8fd98c', '#2f5a56', 3.6)), sap = (x, y) => { [['#2f5a56', 9], ['#79c98a', 4]].forEach(q => { c.beginPath(); c.moveTo(128, 170); c.quadraticCurveTo(128 + (x - 128) * .3, y + 40, x, y); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); }); };
    hucre(4, () => { [[78, 82], [178, 88], [128, 50]].forEach(q => sap(q[0], q[1])); yes([[-14, 74, 2.6, 1], [14, 74, .55, 0], [-4, 62, 2.0, 0], [6, 62, 1.1, 1]]); cic(78, 82, 33, '#ffb3c8', '#ffd25e'); cic(178, 88, 33, '#fffdf8', '#ffc24f'); cic(128, 50, 36, '#ffd58c', '#f58f78'); saksi('#ffd9d6', '#e9a7b4'); });
    hucre(5, () => { for (let i = 0; i < 7; i++) { const x = 60 + i * 23, y = 44 + 22 * Math.abs(i - 3) * .7; sap(x, y + 40); for (let j = 5; j >= 0; j--) for (const e of [3.5, 0]) { c.fillStyle = e ? MK : ['#a78cf0', '#c4aefb', '#8f78e0'][j % 3]; c.beginPath(); c.ellipse(x + (j % 2 ? 6 : -6) * (1 - j * .08), y + j * 12, 9 + e, 8 + e, 0, 0, 7); c.fill(); } } yes([[-14, 66, 2.7, 1], [14, 66, .45, 0]]); saksi('#d4eef2', '#8fc4d8'); });
    hucre(6, () => { const L = [[70, 186, 40], [118, 160, 50], [172, 176, 44], [206, 206, 28], [40, 210, 26], [128, 208, 44]]; c.fillStyle = '#a980b4'; L.forEach(q => { c.beginPath(); c.arc(q[0], q[1], q[2] + 5, 0, 7); c.fill(); }); L.forEach(q => { const g = c.createRadialGradient(q[0] - q[2] * .35, q[1] - q[2] * .45, 2, q[0], q[1], q[2] * 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#fff2ee'); g.addColorStop(1, '#f1c8d8'); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); }); c.clearRect(0, 236, 256, 20); });
    hucre(7, () => { c.translate(8, 14); c.scale(.94, .94); YB.tac(c, 256, r, { murekkep: '#3f6a5a', koyu: '#5bb084', orta: '#7fcf8e', acik: '#a8e498', isik: '#dcf7b0' }, 'cali'); [[70, 176, 0], [118, 128, 1], [170, 168, 2], [206, 206, 0], [120, 206, 1]].forEach(q => cic(q[0], q[1], 19, ['#ffb8cc', '#fffdf8', '#cdb8ff'][q[2]], '#ffd25e')); });
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }
  let bDoku = null;
  function bitkiAg(pus, renk, sira) {
    if (!bDoku) atik.push(bDoku = bitkiDoku()); BL.sort((a, b) => a[2] - b[2]); const P = [], U = [], M = [], I = []; for (const [x, y, z, k, w, sal, ay] of BL) { const [X, Y, W, H, ax, ae] = HB2[k], n = P.length / 3, h = w * H / W; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(q => { P.push(x + (q[0] - ax) * w, y + (q[1] - ae) * h, z); U.push((X + 2 + (ay ? 1 - q[0] : q[0]) * (W - 4)) / 1024, 1 - (Y + 2 + (1 - q[1]) * (H - 4)) / 1024); M.push(x, sal || 0, k < 2 ? (q[1] - .5) * .02 * w : k < 4 ? (1 - q[1]) * .05 * h : k === 6 ? 0 : q[1] * .025 * w); }); I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); } BL = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { uT: u.uT, uZ: u.uZ, uD: { value: bDoku }, uP: { value: pus }, uC: { value: L3(renk) } }, vertexShader: 'attribute vec3 aM; uniform float uT,uZ; varying vec2 vU; void main(){ vU=uv; vec3 p=position; p.x+=aM.z*sin(uZ*1.3+aM.x); p.xz+=(p.x-aM.x)*(normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]))-vec2(1.,0.)); if(aM.y>0.) p.y+=.55*sin(uT*.42+aM.y*3.7); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `uniform sampler2D uD; uniform float uP; uniform vec3 uC; varying vec2 vU; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.35) discard; gl_FragColor=vec4(mix(c.rgb,uC,uP),smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }), o = new THREE.Mesh(g, m); o.name = 'bitki'; o.frustumCulled = false; o.renderOrder = sira; return o;
  }
  function tacli(Y, x, y, z, rx, ry, rz, tohum, renk, sal) { BL.push([x, y - .06 * ry, z + rz * .5, renk === 'ffb3c4' || renk === 'ffb0bf' || renk === 'ffb0c2' ? 0 : 1, 2.75 * rx, sal, tohum % 2]); }
  const CICEK = (() => { const K = []; for (let i = 0; i < 5; i++) for (const [o, q] of [[-.36, .86], [0, 1], [.36, .86], [PI / 5, .50]]) { const a = i * PI * .4 + o; K.push([Math.cos(a) * q, Math.sin(a) * q]); } return K; })();
  function cicek(Y, x, y, z, b, renk, k) { Y.koy(levha(CICEK, .16), renk, Object.assign({ m: mat4(x, y, z, b, -.25, 0, x * 7), ince: .7 }, k)); const g = new THREE.SphereGeometry(.30, 6, 4); g.deleteAttribute('uv'); Y.koy(g, 'ffd05e', Object.assign({ m: mat4(x, y + .02, z + .10 * b, b), ince: .4 }, k)); }
  /* kenardan sarkan sarmaşık */
  function sarmasik(Y, x, y, z, boy, b, tohum, renk, cic, k) { BL.push([x, y + .04, z + .12, cic ? 3 : 2, boy * .62, k && k.sal, tohum % 2]); }
  const bayrak = (Y, x, y, z, b, renk, faz, yon) => { const K = [[0, .5], [.35, .42], [.7, .36], [1.05, .28], [.80, .03], [1.0, -.30], [.65, -.36], [.32, -.44], [0, -.5]]; const g = levha(K, .05); Y.koy(boru([[0, -1.6 * b, 0], [0, .62 * b, 0]], .06 * b, 6, 2), 'e8b45a', { m: mat4(x, y, z) }); Y.koy(g, renk, { m: mat4(x, y, z, [b * (yon || 1), b, b]), o: [1, 0, faz, b], w: X => Math.max(0, X), ince: .6 }); };

  /* ---------- bulut şatosu ---------- */
  const DUVAR = 'ffeedd', DUVAR2 = 'fbdfe2', ALTIN = 'ffd06a', MERCAN = 'ff9a8c', TURKUAZ = '6fcfd6', LILA = 'b7a2f2', PENC = 'ffcf6e';
  function sato(Y, X, y0, z, s) {
    Y.ust = mat4(X, y0, z, s);
    const D = MV.pc ? 32 : 16;
    const cati = (x, y, zz, r, h, renk, tepe) => { const N = []; for (let i = 0; i <= 12; i++) { const t = i / 12; N.push([r * 1.30 * (Math.pow(1 - t, 1.28) * .94 + .06 * (1 - t)), y + h * t - .10 * r * Math.sin(PI * Math.min(1, t * 6))]); } Y.koy(torna([[r * .9, y - .05 * r], ...N], D), renk, { tur: 2, vs: h * 1.1, m: mat4(x, 0, zz) });
      Y.koy(torna([[0, -.1], [.20, 0], [.10, .22], [.30, .46], [.24, .72], [.07, .92], [0, 1.25]].map(p => [p[0] * r * .55, p[1] * r * .7]), 10), ALTIN, { m: mat4(x, y + h - .12 * r, zz) }); if (tepe) bayrak(Y, x, y + h + r * 1.45, zz, r * .92, tepe, x, 1); };
    const pencere = (x, y, zz, w, h) => { Y.koy(levha(kemer(w * 1.38, h * 1.22), .22), 'ffffff', { m: mat4(x, y - .12, zz) }); Y.koy(levha(kemer(w, h), .22), PENC, { tur: 5, m: mat4(x, y, zz + .10), ince: .4 }); Y.koy(boru([[0, .05], [0, h * .98]], w * .09, 4, 1), 'e59a6a', { m: mat4(x, y, zz + .24), ince: .2 }); };
    const kule = (x, zz, r, h, renk, bay, pen, duv) => { const g = r * 1.18;
      Y.koy(torna([[r * 1.10, -6], [r * 1.06, 0], [r, h * .3], [r * .96, h * .86], [r * .98, h * .88]], D), duv || DUVAR, { tur: 1, vs: (h + 6) * .82, m: mat4(x, 0, zz) });
      Y.koy(torna([[r * .94, h * .86], [g, h * .925], [g * 1.06, h * .94], [g * 1.06, h * .965], [g, h * .975], [g, h * 1.0], [g * .98, h * 1.0 + .5 * r], [r * .8, h + .5 * r]], D), DUVAR2, { m: mat4(x, 0, zz) });
      Y.koy(torna([[g * 1.0, h + .02 * r], [g * 1.10, h + .06 * r], [g * 1.10, h + .15 * r], [g * 1.0, h + .19 * r]], D), ALTIN, { m: mat4(x, 0, zz) });
      cati(x, h + .5 * r, zz, r, r * 2.75, renk, bay); (pen || []).forEach(q => pencere(x + (q[0] || 0) * r, q[1] * h, zz + r * (Math.sqrt(1 - (q[0] || 0) ** 2)) * .98, r * .26, r * .95)); };
    const duvar = (x0, x1, zz, h) => { const w = x1 - x0, g = new THREE.BoxGeometry(w, h + 6, 1.4); g.translate((x0 + x1) / 2, h / 2 - 3, zz); const p = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < p.count; i++) U.setXY(i, (p.getX(i) - x0) / 34, (p.getY(i) + 6) * .82); Y.koy(g, DUVAR, { tur: 1 }); const n = Math.max(2, Math.round(w / 1.15)); for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(w / n * .60, .95, 1.6); b.deleteAttribute('uv'); Y.koy(b, DUVAR2, { m: mat4(x0 + (i + .5) * w / n, h + .42, zz) }); } const c = new THREE.BoxGeometry(w, .32, 1.75); c.deleteAttribute('uv'); Y.koy(c, ALTIN, { m: mat4((x0 + x1) / 2, h - .18, zz) }); };
    // arkadan öne
    kule(-4.6, -4, 1.35, 15.5, LILA, null, [[0, .62]]); kule(5.0, -4, 1.25, 13.2, MERCAN, null, [[0, .6]]);
    kule(0, -2.6, 2.75, 16.5, TURKUAZ, MERCAN, [[-.45, .66], [.45, .66], [0, .40]]);
    kule(-2.9, -.6, 1.05, 11.2, MERCAN, null, [[0, .66]], 'fff3e6'); kule(3.1, -.6, 1.15, 12.4, LILA, ALTIN, [[0, .68]], 'fff3e6');
    duvar(-9.6, -5.2, 0, 4.6); duvar(5.2, 10.4, 0, 4.2); kule(-5.6, .2, 1.45, 8.6, TURKUAZ, null, [[0, .55]]); kule(5.7, .2, 1.5, 7.8, MERCAN, null, [[0, .52]]);
    kule(-10.2, .3, 1.55, 6.6, MERCAN, LILA, [[0, .5]]); kule(10.9, .3, 1.45, 5.8, TURKUAZ, ALTIN, [[0, .48]]);
    duvar(-4.4, 4.4, .7, 5.6); Y.koy(levha(kemer(2.05, 4.75), .7), 'ffffff', { m: mat4(0, -.5, 1.5) }); Y.koy(levha(kemer(1.55, 4.1), .7), 'c98a68', { tur: 10, m: mat4(0, -.5, 1.75) });
    { const K = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI; K.push([Math.pow(Math.sin(a), 3) * .80, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * .78]); } Y.koy(levha(K.reverse(), .5), 'ff8fa8', { m: mat4(0, 5.0, 1.7) }); }
    pencere(-3.05, 2.2, 1.45, .42, 1.4); pencere(3.05, 2.2, 1.45, .42, 1.4); Y.ust = null;
  }

  /* ---------- gökkuşağı köprüsü: uçları A ve B, tepe yüksekliği h ---------- */
  function kopru(Y, A, B, h, kal, der, k) {
    const N = 44, P = [], U = [], I = [], m = t => V(kar(A[0], B[0], t), kar(A[1], B[1], t) + h * 4 * t * (1 - t), kar(A[2], B[2], t));
    for (let i = 0; i <= N; i++) { const t = i / N, a = m(Math.max(0, t - .01)), b = m(Math.min(1, t + .01)), d = b.sub(a).normalize(), n = V(-d.y, d.x, 0).normalize(), c = m(t); [[.5, .5, 0], [-.5, .5, 1], [-.5, .5, 1], [-.5, -.5, 1], [-.5, -.5, 1], [.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0]].forEach(q => { P.push(c.x + n.x * q[0] * kal, c.y + n.y * q[0] * kal, c.z + q[1] * der); U.push(q[2], t); }); }
    for (let i = 0; i < N; i++) for (let j = 0; j < 8; j += 2) { const a = i * 8 + j, b = a + 8; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, 'ffffff', Object.assign({ tur: 7 }, k));
  }

  /* ---------- yüzen ada ---------- */
  function ada(Y, x, y, z, R, H, tohum, sal, cim) {
    const r = MV.rasgele(tohum), s1 = r() * 6, s2 = r() * 6, n = MV.pc ? 72 : 40, dis = a => 1 + .10 * Math.sin(2 * a + s1) + .05 * Math.sin(5 * a + s2), k = { sal };
    const kur = (S, tur, renk, vs) => { const P = [], U = [], I = []; S.forEach(f => { for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, q = f(a); P.push(x + Math.cos(a) * q[0] * R, y + q[1], z + Math.sin(a) * q[0] * R * .62); U.push(j / n, q[2]); } }); for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, renk, Object.assign({ tur, vs }, k)); };
    const sark = a => .075 * R * (.55 + .75 * Math.pow(Math.abs(Math.sin(a * 6.5 + s1)), .7) + .35 * Math.sin(a * 3 + s2));
    kur([() => [1e-3, .10 * R, 0], a => [.45 * dis(a), .085 * R, 0], a => [.82 * dis(a), .04 * R, 0], a => [.98 * dis(a), -.01 * R, .2], a => [1.04 * dis(a), -.05 * R, .5], a => [1.03 * dis(a), -.06 * R - sark(a), 1], a => [.94 * dis(a), -.05 * R - sark(a) * .9, 1]], 3, cim || '9fdc8a');
    /* kaya: ortada uzun, kenarda kısa, köşeli sarkıtlar; her yüz ayrı gölge basamağı alır */
    const sarkit = (cx, cz, q, h, f) => { const y0 = y - .05 * R, L = [[.96, -.005], [1.04, -.16], [.80, -.38], [.74, -.50], [.44, -.76], [0, -1]], m = 7, P = [], U = [], I = [], dn = r() * 6; L.forEach((e, i) => { for (let j = 0; j < m; j++) { const a = j / m * 2 * PI + dn, w = q * e[0] * (.86 + .28 * Math.abs(Math.sin(j * 2.3 + dn + i * .35))); P.push(x + cx + Math.cos(a) * w + (i > 3 ? q * .18 * f : 0) * e[1], y0 + h * e[1] * (i && i < 5 ? .94 + .12 * r() : 1), z + cz + Math.sin(a) * w * .85); U.push(j / m, -Math.min(0, e[1])); } }); for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
      let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); const n = g.attributes.normal; if (n.getX(0) * Math.cos(dn) + n.getZ(0) * Math.sin(dn) < 0) { const p = g.attributes.position, uu = g.attributes.uv; for (let i = 0; i < p.count; i += 3) for (const [t, c] of [[p, 3], [uu, 2]]) for (let j = 0; j < c; j++) { const o = t.array[(i + 1) * c + j]; t.array[(i + 1) * c + j] = t.array[(i + 2) * c + j]; t.array[(i + 2) * c + j] = o; } g.computeVertexNormals(); }
      Y.koy(g, (X, YY) => YY > y - H * .22 ? 'edbd98' : YY > y - H * .55 ? 'd9a59a' : 'bd93b4', { tur: 4, sal, ince: .8 }); };
    sarkit(0, -.05 * R, .50 * R, H, s1 > 3 ? 1 : -1); for (const q of [[-.40, .10, .36, .66], [.42, .08, .38, .58], [-.70, 0, .27, .36], [.72, -.02, .26, .40], [-.16, .26, .30, .50], [.20, .28, .27, .74], [-.80, .02, .13, .18], [.80, .02, .12, .20]]) sarkit(q[0] * R, q[1] * R, q[2] * R, H * q[3] * (.88 + .24 * r()), q[0] < 0 ? 1 : -1);
    for (let i = 0; i < 4; i++) { const a = [.18, .36, .62, .85][i] * PI, q = R * 1.0 * dis(a); sarmasik(Y, x + Math.cos(a) * q, y - .04 * R, z + Math.sin(a) * q * .62 + .1, H * (.16 + .16 * r()), R * .075, tohum + i, '7cc47e', i % 2 ? 'ffb3c4' : 0, k); }
    for (let i = 0; i < 9; i++) { const a = (.08 + .84 * r()) * PI, q = R * (.45 + .5 * r()); cicek(Y, x + Math.cos(a) * q, y + .06 * R, z + Math.sin(a) * q * .60, R * .035, ['ffffff', 'ffb3c4', 'ffe08a'][i % 3], k); }
    for (const q of [[-.62, .78, .10], [.66, .72, .08], [.40, 1.0, .06]]) { const g = new THREE.DodecahedronGeometry(1, 0); g.deleteAttribute('uv'); Y.koy(g, 'c79bb0', { m: mat4(x + q[0] * R, y - H * q[1], z, [q[2] * R, q[2] * R * .8, q[2] * R * .8], s1, s2), o: [5, 0, s1 + q[0] * 5, .25], v: [x + q[0] * R, y - H * q[1], z] }); }
  }
  const agac = (Y, x, y, z, s, tohum, renk, sal) => { Y.koy(MV.supur(8, 8, t => V(Math.sin(t * 2.2 + tohum) * .10 * t, t * 1.5, 0), t => .20 * (1 - t * .5) + .12 * Math.pow(1 - t, 5), t => .20 * (1 - t * .5) + .12 * Math.pow(1 - t, 5), () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })), 'b98078', { m: mat4(x, y, z, s), sal }); tacli(Y, x + .05 * s, y + 2.10 * s, z, 1.12 * s, .98 * s, .9 * s, tohum, renk, sal); };
  const selvi = (Y, x, y, z, s, sal, renk) => { const N = [[0, 0]]; for (let i = 0; i < 5; i++) { const w = .52 * Math.pow(1 - i / 5.6, .8); N.push([w * .72, .35 + i * .52], [w, .42 + i * .52], [w * .96, .55 + i * .52], [w * .62, .83 + i * .52]); } N.push([0, 3.35]); Y.koy(torna(N, 16), renk || '79c39a', { tur: 9, m: mat4(x, y, z, s), sal }); };
  function selale(Y, x, y, z, w, h, sal) { const P = [], U = [], I = [], N = 16; for (let i = 0; i <= N; i++) { const t = i / N, X = t < .12 ? 0 : 1, yy = y + .25 - h * Math.pow(t, 1.5), zz = z + Math.min(1, t * 5) * 1.1, g = w * (1 + .30 * t); for (let j = 0; j <= 6; j++) { const a = j / 6; P.push(x + (a - .5) * g + .06 * w * Math.sin(t * 9 + j) * t, yy, zz + .35 * Math.sin(a * PI)); U.push(a, t); } } for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, 'ffffff', { tur: 8, sal, ince: .5 }); }
  function ev(Y, x, y, z, s, sal, cati) { Y.ust = mat4(x, y, z, s, 0, -.35); Y.ek = { sal }; const g = new THREE.BoxGeometry(2.2, 1.7, 1.8); g.translate(0, .8, 0); g.deleteAttribute('uv'); Y.koy(g, 'fff0dc'); const K = [[-1.62, -.12], [-.8, .62], [0, 1.42], [.8, .62], [1.62, -.12], [1.3, -.12], [0, 1.02], [-1.3, -.12]].reverse(); Y.koy(levha([[-1.55, 0], [1.55, 0], [.75, .72], [0, 1.45], [-.75, .72]], 2.25), cati, { m: mat4(0, 1.55, 0) }); Y.koy(levha([[-1.05, 0], [1.05, 0], [0, .98]], 2.40), 'fff0dc', { m: mat4(0, 1.52, 0), ince: .5 });
    Y.koy(levha(kemer(.34, 1.05), .16), 'b9785c', { m: mat4(-.42, 0, .92) }); Y.koy(levha(kemer(.27, .62), .16), PENC, { tur: 5, m: mat4(.52, .55, .92) }); const b = new THREE.BoxGeometry(.38, .9, .38); b.deleteAttribute('uv'); Y.koy(b, 'e9a48e', { m: mat4(.75, 2.6, -.2) }); Y.ust = Y.ek = null; }
  function degirmen(Y, x, y, z, s, sal) { Y.ust = mat4(x, y, z, s); Y.ek = { sal }; Y.koy(torna([[1.15, -.1], [1.12, 0], [.98, 1.2], [.80, 3.0], [.86, 3.1]], 22), 'fff0dc', { tur: 1, vs: 3.4 }); Y.koy(torna([[.80, 3.02], [1.08, 3.05], [1.05, 3.22], [.80, 3.75], [.42, 4.35], [0, 4.75]], 22), 'ff9a8c', { tur: 2, vs: 2.4 }); Y.koy(levha(kemer(.34, 1.0), .2), 'b9785c', { m: mat4(0, 0, 1.08, 1, -.12) }); Y.koy(levha(kemer(.24, .6), .2), PENC, { tur: 5, m: mat4(0, 1.75, .93, 1, -.1) });
    const pv = V(0, 3.15, 1.25).applyMatrix4(Y.ust), D = { o: [2, 0, tohumFaz++, .55], v: [pv.x, pv.y, pv.z] }; for (let i = 0; i < 4; i++) { const M = mat4(0, 3.15, 1.25, 1, 0, 0, i * PI / 2 + .3); Y.koy(boru([[0, 0], [0, 2.5]], .07, 6, 2), 'c98a68', Object.assign({ m: M }, D)); Y.koy(levha([[.08, .55], [.72, .62], [.80, 1.5], [.70, 2.42], [.08, 2.46]], .07), i % 2 ? 'ffffff' : 'ffd98a', Object.assign({ m: M, ince: .6 }, D)); for (const h of [.98, 1.50, 2.02]) Y.koy(boru([[.04, h, .06], [.76, h + .03, .06]], .035, 4, 1), 'c98a68', Object.assign({ m: M, ince: .2 }, D)); } Y.koy(torna([[0, .2], [.18, .14], [.24, 0], [.2, -.2], [0, -.2]].reverse(), 12), ALTIN, Object.assign({ m: mat4(0, 3.15, 1.3, 1, PI / 2) }, D)); Y.ust = Y.ek = null; }
  let tohumFaz = 0;

  /* ---------- sıcak hava balonu ---------- */
  function balon(Y, x, y, z, s, renk, faz, gez) {
    Y.ust = mat4(x, y, z, s, 0, faz); Y.ek = { o: [5, 0, faz, gez], v: [x, y + 2 * s, z] };
    const N = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = -PI / 2 + t * PI, c = Math.cos(a); N.push([2.5 * (t < .5 ? Math.pow(c, .5) * (1 - .30 * Math.pow(1 - t * 2, 2)) * (.22 + .78 * MV.yum(0, .46, t)) + .0 : c), 3.6 + (t < .5 ? 3.5 : 2.45) * Math.sin(a)]); } N[0] = [.50, .10]; Y.koy(torna(N, MV.pc ? 36 : 24), renk, { tur: 6 });
    Y.koy(torna([[.50, .12], [.62, -.08], [.55, -.12], [.45, .1]], 18), ALTIN); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .78; Y.koy(boru([[Math.cos(a) * .52, 0, Math.sin(a) * .52], [Math.cos(a) * .46, -1.15, Math.sin(a) * .46]], .03, 5, 1), 'b98058'); }
    Y.koy(torna([[0, -2.0], [.40, -2.0], [.48, -1.9], [.55, -1.2], [.62, -1.18], [.62, -1.05], [.5, -1.05], [.46, -1.2], [0, -1.2]], 18), 'e0a468', { tur: 10 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; Y.koy(tac(i + 3, 7, 10), i % 2 ? 'fff0d8' : renk, { m: mat4(Math.cos(a) * .60, -1.42, Math.sin(a) * .60, .13), ince: .5 }); } Y.ust = Y.ek = null;
  }
  /* ---------- kuş (turna gibi, beyaz) ---------- */
  function kusYap(Y, x, y, z, s, faz) {
    Y.ust = mat4(x, y, z, s); const h = 5.2, hr = (w) => ({ o: [4, 0, faz, h], v: [x, y, z], w });
    const M = t => V(kar(-1.15, 1.75, t), .10 * Math.sin(t * 5) + .30 * Math.pow(Math.max(0, t - .55) / .45, 1.5), 0), en = t => t < .62 ? .06 + .30 * Math.pow(Math.sin(PI * Math.min(1, t / .66)), .8) : t < .90 ? .115 + .05 * MV.yum(.78, .88, t) : .16 * Math.sqrt(Math.max(0, 1 - Math.pow((t - .90) / .10, 2))) + .01;
    Y.koy(MV.supur(22, 10, M, en, en, () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })), 'fffaf4', hr(() => 0)); Y.koy(new THREE.ConeGeometry(.075, .42, 8), 'ffb45e', Object.assign(hr(() => 0), { m: mat4(1.90, .33, 0, 1, 0, 0, -PI / 2 - .1) })); { const e = new THREE.SphereGeometry(.045, 8, 6); e.translate(1.62, .40, .13); Y.koy(e, '3a2450', Object.assign(hr(() => 0), { ince: .1 })); }
    for (const yn of [1, -1]) { const K = [], n = 12, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, w = .52 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), .6) + .03, ox = .32 - .55 * t * t + .22 * Math.sin(t * PI); for (const q of [[-.62, 0], [-.2, .055], [.38, 0], [-.2, -.03]]) { P.push(ox + q[0] * w * 1.5, .08 + q[1] * (1 - t * .7), yn * (.06 + 2.15 * t)); U.push(.5, t); } } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; yn > 0 ? I.push(a, a + 4, b, b, a + 4, b + 4) : I.push(a, b, a + 4, b, b + 4, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); Y.koy(g, (X, YY, Z) => Math.abs(Z - z) > 1.5 * s ? 'f2a9b4' : 'ffffff', hr((X, YY, Z) => Z * s)); } Y.ust = null;
  }
  /* ---------- bulut balinası ---------- */
  async function balinaYap() {
    const Y = Yigin(), kuy = X => Math.max(0, (-X - 1) / 4), H6 = { o: [6, 0, 0, 1], w: kuy }, B = 'a9c2f2';
    Y.koy(MV.supur(MV.pc ? 34 : 26, MV.pc ? 22 : 16, t => V(kar(-5.6, 4.6, t), .35 * Math.pow(1 - t, 2) * 2.0 - .1, 0), t => { const g = t < .62 ? .26 + 1.60 * MV.yum(0, .62, t) : 1.86 * Math.pow(Math.max(0, 1 - Math.pow((t - .62) / .38, 2.5)), .5); return Math.max(.02, g); }, t => { const g = t < .62 ? .24 + 1.52 * MV.yum(0, .62, t) : 1.76 * Math.pow(Math.max(0, 1 - Math.pow((t - .62) / .38, 2.5)), .5); return Math.max(.02, g); }, () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })), B, Object.assign({ tur: 11 }, H6));
    for (const yn of [1, -1]) { Y.koy(MV.yaprak(2.3, .62, .5, .13), B, Object.assign({}, H6, { w: () => 1.10, m: mat4(-5.3, .58, 0, 1, yn * 1.15, 0, 1.0 + .2) })); Y.koy(MV.yaprak(2.2, .52, .6, .14), '94aee8', { m: mat4(1.6, -.9, yn * 1.45, 1, yn * 1.9, 0, .75) }); const e = new THREE.SphereGeometry(.17, 14, 10); Y.koy(e, '3a2450', { m: mat4(3.35, .10, yn * 1.42), ince: .3 }); const f = new THREE.SphereGeometry(.06, 8, 6); f.deleteAttribute('uv'); Y.koy(f, 'ffffff', { m: mat4(3.42, .18, yn * 1.575), ince: .05 }); Y.koy(boru([[4.25, -.30, yn * .82], [3.75, -.52, yn * 1.22], [3.15, -.45, yn * 1.60], [2.85, -.22, yn * 1.70]], .035, 5, 10), '6a5a9c', { ince: .1 }); }
    const m = malzeme(.30, 'ffdccf', [-900, -899, 0]); const o = await ag3(Y, m, '8f7fb8', 7, -62); o.scale.setScalar(1.55); return o;
  }

  /* ---------- teras (zemin) ---------- */
  const ON = 17; // terasın ön kenarı: yakın planda kadrajın altında kalır, zemin yokuş ya da bant gibi görünmez
  function teras() {
    const S = [[-7.5, -.6], [-7.5, 0], [ON - .39, 0], [ON - .12, -.04], [ON, -.16], [ON, -.34], [ON - .12, -.46], [ON - .34, -.50], [ON - .34, -1.55], [ON - .12, -1.60], [ON - .04, -1.72], [ON - .12, -1.86], [ON - .54, -1.95], [ON - 1.54, -3.4]], P = [], N = [], I = [], X = [-160, 200];
    for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1], dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy), n = P.length / 3; for (const q of [a, b]) for (const x of X) { P.push(x, q[1], q[0]); N.push(0, dz / l, -dy / l); } I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I);
    const m = MV.boya({ isl: 0, ortam: false, desen: `
      const vec3 dum=vec3(0.); vec3 tas=R(255.,232.,206.), altin=R(255.,206.,108.), gul=R(246.,176.,170.), der=R(196.,140.,160.);
      if(vNo.y>.9){ duz=1.; // üst: iri döşeme taşları, dibe doğru serinler
        float s=floor((p.z+7.5)/1.64), f=fract((p.z+7.5)/1.64); vec2 q=vec2(p.x/3.1+.5*mod(s,2.)+.17*hs(vec2(s,1.)),f), i=vec2(floor(q.x),s); float h=hs(i), kx=min(fract(q.x),1.-fract(q.x))*3.1, kz=min(f,1.-f)*1.64;
        c=mix(tas,h>.66?R(255.,222.,200.):h>.33?R(255.,238.,214.):tas,.8); c=mix(c,R(238.,196.,190.),max(1.-ks(.05,kx),1.-ks(.085,kz))*.75); c=mix(c,c*vec3(.93,.86,.92),smoothstep(.62,.3,gr(p.xz*vec2(.5,1.3)))*.5);
        c=mix(c,R(243.,200.,204.),smoothstep(-3.6,-7.5,p.z)*.75);
        { vec2 k=vec2((fract(q.x)-.5)*3.1,(f-.5)*1.64*1.25); float an=atan(k.x,k.y), y=abs(fract(an/6.2832*5.)-.5)*2., dy=length(k)-mix(.50,.24,y); float v=step(.80,hs(i+11.))*step(2.,p.z); c=mix(c,mix(altin,tas,.35),(1.-ks(0.,dy))*v*.8); c=mix(c,der,(ks(-.04,dy)-ks(.0,dy))*v*.6);
          float bu=min(min(length(k-vec2(-.42,-.10))-.22,length(k-vec2(.0,.08))-.32),length(k-vec2(.44,-.08))-.24); float v2=step(hs(i+11.),.16)*step(2.,p.z); c=mix(c,R(255.,248.,238.),(1.-ks(0.,bu))*v2*.85); c=mix(c,gul,(ks(-.045,bu)-ks(0.,bu))*v2*.8); // yer yer kakma yıldız ve bulut
          vec2 g=p.xz*vec2(.8,1.1), gi=floor(g), gf=fract(g)-.5-(vec2(hs(gi),hs(gi+3.))-.5)*.6; float a=hs(gi+7.)*6.28; gf=vec2(cos(a)*gf.x-sin(a)*gf.y,sin(a)*gf.x+cos(a)*gf.y); c=mix(c,hs(gi+5.)>.5?R(255.,168.,190.):R(255.,250.,246.),(1.-ks(1.,length(gf/vec2(.10,.055))))*step(.55,hs(gi+9.))*.9); } // dökülmüş çiçek yaprakları
        vec2 r=vec2(p.x,p.z*1.0+.3); float ra=length(r), an=atan(r.y,r.x); // sapanın yeri: rüzgâr gülü
        if(ra<2.75){ c=mix(c,altin,ks(2.35,ra)*(1.-ks(2.55,ra))); c=mix(c,R(150.,214.,222.),(1.-ks(2.35,ra))*.75); float y=abs(fract(an/6.2832*8.)-.5)*2.; c=mix(c,R(255.,246.,226.),(1.-ks(mix(.5,2.15,pow(y,1.6)),ra))*.95); } }
      else if(p.y>-.52){ c=altin; float k=fract(p.x*.8); c=mix(c,R(236.,150.,84.),(1.-ks(-.40,p.y))*.7); c=mix(c,R(255.,238.,176.),ks(-.13,p.y)); }
      else if(p.y>-1.56){ duz=.55; c=mix(tas,gul,.18); float x=p.x/2.6, i=floor(x); vec2 q=vec2((fract(x)-.5)*2.6,p.y+1.03); // kabartma: sırayla bulut ve yıldız
        float yu=1.-ks(.47,abs(q.x)-.62), ce=max(abs(q.x)-1.12,abs(q.y)-.40); c=mix(c,gul,(1.-ks(0.,ce))*.55); c=mix(c,der,(ks(-.05,ce)-ks(0.,ce))*.55);
        float d; if(mod(i,2.)<.5){ d=min(min(length(q-vec2(-.34,-.06))-.17,length(q-vec2(.02,.05))-.24),min(length(q-vec2(.38,-.05))-.18,max(abs(q.x)-.36,abs(q.y+.14)-.09))); } else { float an=atan(q.x,q.y), r=length(q), k=abs(fract(an/6.2832*5.+.5)-.5)*2.; d=r-mix(.13,.31,1.-k); d=r-mix(.31,.14,1.-abs(1.-2.*fract(an/6.2832*5.))); }
        c=mix(c,der,(1.-ks(.045,d))*.6); c=mix(c,R(255.,246.,228.),1.-ks(0.,d)); c=mix(c,c*vec3(.86,.76,.86),smoothstep(-.72,-.52,p.y)); }
      else if(p.y>-1.93){ c=mix(altin,R(240.,160.,104.),1.-ks(-1.72,p.y)); } else { duz=.3; c=R(214.,160.,178.); }` });
    const o = new THREE.Mesh(g, m), k = new THREE.Mesh(g, MV.kontur(6, { renk: L3('6b4470') })); o.renderOrder = k.renderOrder = -30; o.frustumCulled = k.frustumCulled = false;
    /* çizgiler: üst arka kenar, dudak, alt pervaz */
    const c = []; for (const [y, z, h] of [[-.01, ON - .34, .035], [-.50, ON + .02, .05], [-1.90, ON - .02, .06], [.02, -7.5, .07]]) { const b = new THREE.BoxGeometry(360, h, .02); b.translate(20, y, z); c.push(b); }
    const cg = new THREE.BufferGeometry(), CP = [], CI = []; c.forEach(b => { const n = CP.length / 3, p = b.attributes.position; for (let i = 0; i < p.count; i++) CP.push(p.getX(i), p.getY(i), p.getZ(i)); for (let i = 0; i < b.index.count; i++) CI.push(n + b.index.getX(i)); b.dispose(); }); cg.setAttribute('position', new THREE.Float32BufferAttribute(CP, 3)); cg.setIndex(CI);
    const ck = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: L3('6b4470') })); ck.renderOrder = -30; ck.frustumCulled = false; const G = new THREE.Group(); G.add(o, ck); k.material.dispose(); return G;
  }
  function firildak(Y, x, z, h, renk, hiz) { Y.koy(boru([[x, -.2, z], [x + .05, h * .5, z], [x, h, z]], .075, 8, 6), 'fff3e0'); const e = (a, b, c, n) => { const q = []; for (let i = 0; i < n; i++) { const t = i / n, m = 1 - t; q.push([m * m * a[0] + 2 * m * t * b[0] + t * t * c[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c[1]]); } return q; }, KN = [...e([0, 0], [.72, .02], [.92, .62], 6), ...e([.92, .62], [.94, 1.04], [.50, 1.22], 5), ...e([.50, 1.22], [.36, .62], [0, 0], 5)], KT = [...e([0, 0], [.30, .30], [.50, 1.22], 5), ...e([.50, 1.22], [.02, .90], [0, 0], 5)];
    for (let i = 0; i < 5; i++) { const M = mat4(x, h, z + .22, 1.06, 0, 0, i * PI * .4), D = { o: [2, 0, x, hiz], v: [x, h, z] }, c = [renk, 'fff3dc'][i % 2 && i < 4 ? 1 : 0]; Y.koy(levha(KN, .05), i === 4 ? 'ffe29a' : c, Object.assign({ m: M, ince: .8 }, D)); Y.koy(levha(KT, .05).translate(0, 0, .07), i === 4 ? 'f2b86a' : c === renk ? ton(renk, .84) : 'f4cdb6', Object.assign({ m: M, ince: .5 }, D)); } Y.koy(torna([[0, -.12], [.15, -.08], [.17, .05], [0, .14]], 12), ALTIN, { m: mat4(x, h, z + .30, 1, PI / 2) }); }

  /* ---------- ışıltılar: havada süzülen altın yıldız tozu ---------- */
  function isilti() {
    const n = 46, P = [], A = [], I = [], r = MV.rasgele(8); for (let i = 0; i < n; i++) { const x = -45 + 125 * r(), y = -3 + 30 * r(), z = -30 + 24 * r(), s = .16 + .24 * r(), f = r() * 6.28; for (let j = 0; j < 4; j++) { P.push(x, y, z); A.push(j % 2 ? 1 : -1, j > 1 ? 1 : -1, s, f); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aA; uniform float uT,uSev; varying vec3 vA; void main(){ vec3 p=position; p.x+=1.6*sin(uT*.21+aA.w)+uT*.0; p.y+=1.1*sin(uT*.33+aA.w*2.); float k=pow(max(0.,sin(uT*.9+aA.w*5.)),3.); vA=vec3(aA.xy,k); p.xy+=aA.xy*aA.z*(.5+k)*(1.+uSev); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: 'varying vec3 vA; void main(){ vec2 p=abs(vA.xy); float q=pow(p.x,.55)+pow(p.y,.55), w=fwidth(q); float a=1.-smoothstep(.92-w,.92+w,q); a*=smoothstep(.02,.25,vA.z); if(a<.01) discard; gl_FragColor=vec4(1.,.97,.80,a*.9); }' });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -26; return o;
  }

  /* ---------- rüzgârda uçuşan çiçek yaprakları ---------- */
  function ucusan() {
    const n = 30, P = [], A = [], I = [], r = MV.rasgele(41); for (let i = 0; i < n; i++) { const x = 90 * r(), y = 26 * r(), z = -22 + 17 * r(), s = .20 + .12 * r(), f = r() * 6.28; for (let j = 0; j < 4; j++) { P.push(x, y, z); A.push(j % 2 ? 1 : -1, j > 1 ? 1 : -1, s, f); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aA; uniform float uZ; varying vec3 vA; void main(){ vec3 p=position; float f=aA.w; p.x=mod(p.x+uZ*(1.1+.12*f),90.)-34.; p.y=mod(p.y-uZ*(.42+.05*f)+1.1*sin(uZ*.5+f)+1.2,27.)-1.2; float a=f*3.+uZ*(.5+.1*f)+.8*sin(uZ*1.1+f), c=cos(a), s=sin(a), k=.45+.55*abs(sin(uZ*.9+f*2.)); vec2 q=vec2(aA.x*k,aA.y)*aA.z; p.xy+=vec2(c*q.x-s*q.y,s*q.x+c*q.y); vA=vec3(aA.xy,mod(f*7.,3.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: 'varying vec3 vA; void main(){ vec2 p=vA.xy; float en=.80*sqrt(max(0.,1.-p.y*p.y*.98))*(.62+.38*p.y)+.02; float d=abs(p.x)-en*step(abs(p.y),.97)-.0; d=max(d,p.y-.86+.20*(1.-smoothstep(0.,.34,abs(p.x)))); float w=fwidth(p.x)+.02, a=1.-smoothstep(-w,w,d); if(a<.02) discard; vec3 c=vA.z<1.?vec3(1.,.70,.78):vA.z<2.?vec3(1.,.86,.84):vec3(1.,.78,.66); c=mix(c,c*vec3(.88,.74,.86),step(.10,p.x)); c=mix(c,min(c*1.12+.04,1.),step(p.x,-.22)*step(-.1,p.y)); c=mix(c,vec3(.74,.48,.62),smoothstep(-.17-w,-.17+w,d)); gl_FragColor=vec4(c,a); }' });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -25; return o;
  }

  /* ---------- kurulum ---------- */
  async function kur(ctx) {
    if (grup) birak(); kamera = ctx.kamera; grup = new THREE.Group(); grup.name = 'yer_gok'; const G = grup, nf = MV.nefes || (() => 0), r = MV.rasgele(77); tohumFaz = 0; sev = 0;
    atlas = bulutAtlasi(ctx.cizici); atik.push(atlas); G.add(gokyuzu()); await nf(0);
    /* 1. en uzak: pembe-krem bulut dağları */
    { const L = [[4, -98, -8, 15], [5, -62, -7, 17], [6, -30, -11, 13], [7, 2, -12, 12], [5, 40, -11, 12, 1], [4, 78, -7, 16, 1], [5, 118, -8, 17], [4, 158, -8, 15], [5, -134, -8, 16]].map(b => ({ h: b[0], x: b[1], y: b[2], b: b[3], t: b[4], z: -128 })); L.unshift({ dolgu: 1, y: -14.5, z: -128 }); L.push(...sira(-150, 180, -13.2, 6.4, -128, 3), ...sira(-150, 180, -19.5, 6, -128, 8));
      G.add(bulutKatmani(L, ['fff1d9', 'ffdcca', 'f6c3c4', 'eab4c6', 'dfa3b4'], -96, { dip0: -14, dip1: -40, kal: .7 }));
      G.add(bulutKatmani([{ h: 0, x: -70, y: 34, z: -110, b: 7, hiz: .30, ort: .95 }, { h: 3, x: 8, y: 44, z: -112, b: 7.5, hiz: .34, t: 1, ort: .95 }, { h: 1, x: 62, y: 33, z: -108, b: 6.4, hiz: .28, ort: .95 }, { h: 2, x: 34, y: 25, z: -106, b: 4.2, hiz: .22, ort: .9 }, { h: 2, x: -32, y: 40, z: -106, b: 4.5, hiz: .25, t: 1, ort: .9 }, { h: 0, x: 104, y: 42, z: -110, b: 7, hiz: .3, t: 1, ort: .95 }], ['fffaf0', 'ffeadd', 'f3cfd6', 'f3cfd6', 'd8a9c0'], -95, { x0: -110, x1: 150, kal: .8 })); }
    await nf(0);
    /* 2. şato + gökkuşağı köprüsü + solundaki ada */
    { const Y = Yigin(); sato(Y, -9, -9, -84, 1.42); await nf(0); ada(Y, -52, 6, -80, 8.5, 13, 5, 0, 'a9dc98'); agac(Y, -56, 6.4, -80, 2.2, 3, 'ffb3c4', 0); agac(Y, -50.5, 6.6, -81.5, 1.7, 6, 'ffc9b0', 0); selvi(Y, -47, 6.3, -79, 1.6); kopru(Y, [-45.5, 5.6, -79], [-23, -6.5, -80.5], 8.6, 3.2, 3);
      G.add(await ag3(Y, malzeme(.34, 'ffdfcc', [-12, 2, .5]), 'a877a2', 8, -90, MV.pc ? [-38] : [])); G.add(bitkiAg(.34, 'ffdfcc', -89)); }
    G.add(bulutKatmani([{ h: 3, x: -25.2, y: -4.6, b: 3.4, z: -76.5 }, { h: 1, x: -13.5, y: -8.6, b: 3.4, z: -76.4 }, { h: 3, x: 1.5, y: -8.8, b: 3.0, z: -76.4, t: 1 }, { h: 1, x: 8.6, y: -7.6, b: 3.4, z: -76.5 }], ['fff8ea', 'ffe8da', 'f6cdd2', 'f6cdd2', 'c994b2'], -85, { sal: .15, kal: .8 }));
    G.add(bulutKatmani([{ dolgu: 1, y: -15.5, z: -74 }].concat([[6, -92, -13, 9], [5, -66, -12, 9], [7, -40, -13, 8.5], [6, -21, -12.5, 7.2, 1], [7, -2, -13.0, 7], [5, 18, -13, 8.2, 1], [6, 44, -13.5, 8.2], [4, 72, -13, 9], [7, 100, -13, 9], [5, 128, -12, 9]].map(b => ({ h: b[0], x: b[1], y: b[2], b: b[3], t: b[4], z: -74 })).concat(sira(-110, 140, -17, 5, -74, 5))), ['fff6e4', 'ffe3d4', 'f5c9cf', 'e6b4cc', 'cf96b4'], -80, { dip0: -15, dip1: -40, sal: .12, kal: .85 }));
    await nf(0);
    /* 3. yüzen adalar, balonlar, kuşlar */
    { const Y = Yigin();
      ada(Y, 41, 24, -48, 6.6, 10, 11, .6, '9bd98c'); degirmen(Y, 39.0, 24.4, -48, 1.55, .6); agac(Y, 43.6, 24.3, -48.5, 1.45, 9, 'ffb0bf', .6); selvi(Y, 35.6, 24.1, -47.5, 1.0, .6);
      ada(Y, 66, 16.5, -48, 8, 11, 23, .6, 'a4db8e'); ev(Y, 68.4, 17.1, -48, 1.75, .6, '7fcfd6'); agac(Y, 62.6, 16.9, -49, 1.8, 14, 'ffc2a4', .6); agac(Y, 72, 16.8, -48.5, 1.35, 4, 'ffb0bf', .6); selale(Y, 64.6, 16.3, -44.1, 2.1, 24, .6);
      kopru(Y, [46.6, 24.0, -48], [59.0, 17, -48], 4.2, 1.9, 2.2, { sal: .6 });
      ada(Y, -27, 22, -46, 5.4, 9, 31, 1.4, '9bd98c'); agac(Y, -28.6, 22.4, -46, 1.7, 21, 'ffbfae', 1.4); selvi(Y, -24.9, 22.2, -45.6, 1.05, 1.4); selvi(Y, -23.6, 22.1, -46.4, .8, 1.4);
      balon(Y, 14, 26, -52, 1.25, 'ff9d92', 1.0, 5); balon(Y, -9, 15.5, -38, .92, '8fd3dc', 2.7, 4); balon(Y, 54, 30, -56, 1.05, 'ffc772', 4.1, 5); balon(Y, 88, 25, -46, 1.2, 'b9a6f2', 5.3, 5);
      [[0, 0], [-3.1, 1.3], [-3.4, -1.5], [-6.3, 2.5], [-6.6, -2.7]].forEach((k, i) => kusYap(Y, k[0], k[1] * .8, -30 - i, .74, i * 1.35 + .4)); await nf(0);
      G.add(await ag3(Y, malzeme(.24, 'ffe2d0', [-60, -59, 0]), '94648f', 7, -70, MV.pc ? [14, 50] : [])); G.add(bitkiAg(.22, 'ffe2d0', -69)); }
    balina = await balinaYap(); balina.position.set(0, -99, -62); G.add(balina); await nf(0);
    G.add(bulutKatmani([{ dolgu: 1, y: -11.6, z: -42 }].concat([[7, -62, -9.5, 6.5], [5, -44, -9, 6.4], [6, -25, -10, 6], [7, -8, -9.6, 5.6, 1], [6, 9, -10.2, 5.6], [7, 26, -10.3, 5.6], [6, 43, -10, 5.8, 1], [4, 61, -9.6, 6.4], [7, 79, -10, 6.2], [5, 97, -9, 6.6]].map(b => ({ h: b[0], x: b[1], y: b[2], b: b[3], t: b[4], z: -42 })).concat(sira(-75, 110, -13, 3.6, -42, 6))), ['fffaf0', 'ffeadc', 'f7d2d4', 'e4b6d0', 'c78fb2'], -60, { dip0: -11, dip1: -30, sal: .16, kal: .85 }));
    G.add(bulutKatmani([[6, -40, -4.6, 3.3], [7, -28, -4.9, 3.1], [5, -17, -4.7, 3], [6, -6.5, -5.2, 2.9, 1], [7, 4, -5.2, 2.8], [6, 14, -5.4, 2.8], [7, 24, -5.4, 2.8, 1], [6, 34, -5.2, 2.9], [5, 45, -4.7, 3.1, 1], [7, 56, -4.8, 3.2], [6, 68, -4.6, 3.2]].map(b => ({ h: b[0], x: b[1], y: b[2], b: b[3], t: b[4], z: -16 })).concat([{ dolgu: 1, y: -6.1, z: -15.9 }]), ['ffffff', 'fff0e6', 'f9dbdc', 'dfb4d2', 'b981aa'], -45, { dip0: -6, dip1: -18, sal: .10 }));
    await nf(0); G.add(isilti(), ucusan());
    /* 4. teras ve süsleri */
    G.add(teras());
    { const Y = Yigin(); firildak(Y, -9.2, -3.2, 4.4, 'ff9a8c', 1.1); firildak(Y, -11.0, -4.2, 3.2, '8fd3dc', -1.5); firildak(Y, -7.7, -4.6, 2.7, 'ffd06a', 1.8); firildak(Y, 60, -3.6, 4.2, 'b9a6f2', 1.2); firildak(Y, 61.8, -4.4, 3.0, 'ff9a8c', -1.6);
      for (const [x, c] of [[-14.5, 'ff9a8c'], [51, '8fd3dc']]) { Y.koy(torna([[0, 0], [.85, 0], [.9, .2], [.72, .3], [.5, .5], [.42, 2.6], [.55, 2.75], [.8, 2.9], [.8, 3.1], [0, 3.1]], 20), 'fff0dc', { m: mat4(x, 0, -4) }); tacli(Y, x, 4.0, -4, 1.2, 1.1, 1.1, x > 0 ? 5 : 8, 'ffb0c2', 0, 1.2); sarmasik(Y, x - .55, 3.05, -3.35, 1.7, .34, 3, '86cf8c', 0); sarmasik(Y, x + .6, 3.0, -3.35, 1.1, .30, 9, '86cf8c', 'ffffff'); }
      { const r2 = MV.rasgele(12); for (let i = 0, x = -31; x < 66; i++, x += 5.2 + 5.5 * r2()) { const n = 2 + Math.floor(r2() * 2.4); for (let j = 0; j < n; j++) sarmasik(Y, x + (j - n / 2) * .75, -.06, ON + .10, (.75 + .75 * r2()) * (j === 1 ? 1.25 : .9), .33, i * 7 + j, ['7fcb86', '93d38a', '74c295'][(i + j) % 3], j === 1 ? ['ffb3c4', 'ffffff', 'ffd98a', 'cdb8ff'][i % 4] : 0); } }
      for (const q of [[-6.8, -5.6, 7, 2.6], [6.6, -5.8, 5, 1.9], [4.9, -6.2, 4, 1.6], [12, -6.6, 6, 3], [22, -6.6, 6, 2.6], [30, -6.4, 7, 2.4], [58, -4.6, 4, 2.0], [54.4, -4.8, 7, 2.8], [-18, -3, 7, 3], [-12.4, 4, 4, 2.0], [-9.6, 9.6, 6, 1.7], [1.4, 11.2, 7, 1.15], [8.6, 10.4, 4, 1.0], [17, 11.4, 6, 1.7], [24.6, 10.6, 5, 1.15], [31.4, 11.2, 7, 1.3], [37.6, 11.6, 4, 1.2], [44, 10.8, 6, 1.8], [49, 9, 5, 1.2], [-15, 8.4, 5, 1.9], [57, 6, 7, 2.6]]) BL.push([q[0], 0, q[1], q[2], q[3], 0, Math.round(q[0]) & 1]);
      G.add(await ag3(Y, malzeme(.05, 'ffe6d6', [-60, -59, 0]), '4a2a5c', 6, -29, MV.pc ? [14] : [])); G.add(bitkiAg(.04, 'ffe6d6', -28)); }
    /* 5. önde, terasın altında kabaran bulutlar */
    const on = [{ dolgu: 1, y: -3.7, z: ON + .7 }, ...sira(-74, 100, -2.95, 1.85, ON + .7, 4), { dolgu: 1, y: -6.6, z: ON + 2.3 }, ...sira(-76, 104, -5.7, 2.6, ON + 2.3, 7), { dolgu: 1, y: -10.6, z: ON + 3.3 }, ...sira(-76, 104, -9.4, 3.2, ON + 3.3, 2)];
    G.add(bulutKatmani(on, ['ffffff', 'fff0ea', 'f3d3de', 'cf9fcb', '6b4470'], -24, { dip0: -5, dip1: -14, sal: .05 }));
    return G;
  }
  function guncelle(dt, t) {
    if (!grup) return; dt = dt || 0; u.uT.value += dt; sev = Math.max(0, sev - dt * .35); const s = Math.min(1, sev); u.uSev.value += (s - u.uSev.value) * (1 - Math.exp(-4 * dt)); u.uZ.value += dt * (1 + 2.5 * u.uSev.value);
    const T = u.uT.value, D = 190; u.uSuru.value.set(((T * 2.6 + 78) % D) - 70, 19 + 2.2 * Math.sin(T * .11), 0);
    if (balina) { balT += dt; const P = 34, k = balT % P / 13; if (k < 1) { const n = Math.floor(balT / P), x0 = [-8, 66, -30][n % 3]; balina.visible = true; const a = k * 2 - 1; balina.position.set(x0 + 24 * (k - .5) * 1.4, -12.5 + 15.5 * (1 - a * a), -58); balina.rotation.set(0, -.28, -a * .62); u.uKuyruk.value = .75 * Math.sin(T * 1.7) - a * .5; } else balina.visible = false; }
  }
  function birak() { if (!grup) return; grup.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.dispose(); const i = MV.boyalar ? MV.boyalar.indexOf(o.material) : -1; if (i >= 0) MV.boyalar.splice(i, 1); } }); atik.forEach(a => a.dispose()); atik = []; bDoku = null; BL = []; if (grup.parent) grup.parent.remove(grup); grup = balina = atlas = null; }
  MV.yer = MV.yer || {};
  MV.yer.gok = { kur, guncelle, birak, sevin: g => { sev = Math.min(2, sev + (g || 1)); }, isik: { ortam: 'fff6ec', golge: ['8a4a72', .34], pus: 'ffe2d0' } };
  if (MV.on) { MV.on('kurtuldu', () => { if (grup) sev = 2; }); MV.on('pop', () => { if (grup) sev = Math.min(2, sev + .5); }); }
})();
