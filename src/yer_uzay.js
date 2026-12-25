/* Dünya: UZAY. Lila-krem ay toprağı, bulutsulu yıldızlı gök, ufukta mavi dünya, halkalı gezegenler, tombul roket, kubbeli ay evleri, gözlü ay arabası, uçan daire, kayan yıldızlar.
   Zemin: tek düz ay toprağı (üstü y=0), arkada tepecikler. Pırıl mor olduğu için gökyüzü orta yükseklikte pembe-şeftali, toprak açık krem kalır. Sahibi: yer_uzay ajanı.
   MV.yer.uzay = { kur(ctx) → grup, guncelle(dt, t), isik, birak(), sevin(güç) }.  Çizim sırası -100..-24. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), L3 = s => new THREE.Color('#' + s);
  const u = { uT: { value: 0 }, uSev: { value: 0 }, uTek: { value: 0 } };
  let grup = null, sev = 0, araba = null, daire = null, uydu = null, arT = 0;
  const KARISIM = { transparent: true, depthWrite: false, toneMapped: false };

  /* ---------- gökyüzü: bakış yönüne bağlı (en uzak katman, kamera kayınca durur) ---------- */
  function gokyuzu() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: u.uT, uSev: u.uSev, uTers: { value: new THREE.Matrix4() } }, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'uniform mat4 uTers; varying vec3 vD; void main(){ vec4 a=uTers*vec4(position.xy,1.,1.); vec4 b=uTers*vec4(position.xy,-1.,1.); vD=a.xyz/a.w-b.xyz/b.w; gl_Position=vec4(position.xy,.9999,1.); }',
      fragmentShader: `precision highp float; varying vec3 vD; uniform float uT,uSev;
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return gr(p)*.55+gr(p*2.1+7.)*.29+gr(p*4.3+3.)*.16; }
      vec3 yil(vec2 q,float s,float es,float b){ vec2 p=q*s,i=floor(p),f=fract(p)-.5; float h=hs(i+b); f-=(vec2(hs(i+b+3.),hs(i+b+5.))-.5)*.7; float r=.030+.055*hs(i+b+9.), w=fwidth(p.x); r=max(r,w*.9); float k=.62+.38*sin(uT*(.8+h*2.)+h*40.); return vec3(1.,.96,.88)*step(es,h)*(1.-smoothstep(r-w,r+w,length(f)))*k; }
      void main(){
        vec2 q=vec2(atan(vD.x,-vD.z),vD.y/length(vD.xz)); float e=q.y;
        vec3 c=mix(vec3(1.,.86,.80),vec3(1.,.765,.845),smoothstep(-.01,.10,e)); c=mix(c,vec3(.895,.69,.925),smoothstep(.09,.24,e)); c=mix(c,vec3(.53,.50,.89),smoothstep(.21,.38,e)); c=mix(c,vec3(.29,.31,.72),smoothstep(.34,.54,e)); c=mix(c,vec3(.19,.20,.55),smoothstep(.46,.75,e));
        /* bulutsu: çapraz bir şerit; fırça izi gibi iki üç basamak */
        vec2 p=vec2(q.x*3.2+e*1.8-uT*.003,e*7.5-q.x*1.6); float kv=fb(p*.7+3.); float n=fb(p+vec2(kv*2.2,-kv*1.4)), w=fwidth(n)+.018;
        float ma=smoothstep(.10,.20,e), se=exp(-pow((e-.34-.10*sin(q.x*2.1+.6))/.17,2.));
        float a1=smoothstep(.44-w,.44+w,n)*ma*se, a2=smoothstep(.54-w,.54+w,n)*ma*se, a3=smoothstep(.635-w,.635+w,n)*ma*se;
        vec3 r1=mix(vec3(.80,.50,.90),vec3(.42,.60,.95),smoothstep(-.2,.7,sin(q.x*3.1+1.))), r2=mix(vec3(1.,.64,.84),vec3(.55,.84,.98),smoothstep(-.1,.8,sin(q.x*3.1+1.)));
        c=mix(c,r1,a1*.55); c=mix(c,r2,a2*.60); c=mix(c,vec3(1.,.88,.92),a3*.62);
        float m2=fb(vec2(q.x*4.-uT*.004,e*22.+q.x*2.)+9.), w2=fwidth(m2)+.014; c=mix(c,vec3(1.,.93,.90),smoothstep(.60-w2,.60+w2,m2)*smoothstep(.02,.06,e)*(1.-smoothstep(.15,.24,e))*.5);
        float gz=smoothstep(.13,.34,e); c+=(yil(q,34.,.70,1.)*.8+yil(q,17.,.80,21.))*gz*(1.-a3*.7)*(1.+uSev*.6);
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(c,1.); }` });
    const o = new THREE.Mesh(g, m); o.name = 'gok'; o.frustumCulled = false; o.renderOrder = -100; o.onBeforeRender = (r, s, k) => { m.uniforms.uTers.value.copy(k.matrixWorld).setPosition(0, 0, 0).multiply(k.projectionMatrixInverse); }; return o;
  }

  /* kameraya bakan kareler: L = [{x,y,z,b, a:[4], }]; bir çizim */
  function kareler(L, sira, vs, fs, ek) {
    const P = [], A = [], B = [], I = []; L.forEach((q, i) => { for (let j = 0; j < 4; j++) { P.push(q.x, q.y, q.z); A.push(j % 2 ? 1 : -1, j > 1 ? 1 : -1, q.b, q.f || 0); B.push(...(q.a || [0, 0, 0, 0])); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I);
    const m = new THREE.ShaderMaterial(Object.assign({ uniforms: u, side: THREE.DoubleSide, vertexShader: vs, fragmentShader: fs }, KARISIM, ek)), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = sira; return o;
  }
  /* kare, kameranın sağına göre döner (yan bakışta gezegen ezilmez) */
  const BAK = 'vec3 sag=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));';

  /* ---------- gezegenler: boyalı küreler. aB: (tür, dönme hızı, halka eğimi, uzaklık tülü) ---------- */
  function gezegenler() {
    /* yerler önden bakışa göre; kamera yana dönünce gezegenler ağır ağır onunla gelir (GK), böylece her bakışta aynı düzen görünür */
    const Z = -150, L = [
      { x: -34, y: 10, z: Z, b: 37, a: [0, .012, 0, .20] },         // dünya, ufukta
      { x: -63, y: 56, z: Z, b: 19, a: [1, .02, -.36, .14] },       // halkalı şeftali
      { x: 104, y: 70, z: Z, b: 20, a: [2, .018, .30, .14] },       // halkalı turkuaz
      { x: 50, y: 84, z: Z, b: 7.5, a: [3, .03, 0, .12] },          // çilekli küçük
      { x: -8, y: 88, z: Z, b: 6.5, a: [4, .02, 0, .14] },          // limon ay
      { x: -112, y: 34, z: Z, b: 9, a: [4, .02, 0, .16] }, { x: -150, y: 62, z: Z, b: 20, a: [2, .018, .30, .12] }, { x: 170, y: 40, z: Z, b: 20, a: [1, .02, -.36, .14] }];
    return kareler(L, -96, `attribute vec4 aA,aB; varying vec2 vS; varying vec4 vB; void main(){ ${BAK} vS=aA.xy; vB=aB; float ya=atan(viewMatrix[2][0],viewMatrix[0][0]); vec3 p=position+sag*aA.x*aA.z; p.x+=195.*tan(clamp(ya,-1.,1.)); p.y+=aA.y*aA.z; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      `precision highp float; varying vec2 vS; varying vec4 vB; uniform float uT;
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float ks(float e,float x){ float w=fwidth(x)*.8+1e-4; return smoothstep(e-w,e+w,x); }
      float top(vec2 f,float r){ return 1.-ks(r,length(f)); }
      void main(){
        float n=vB.x, R=n<.5?.86:n<2.5?.52:.82, w=fwidth(vS.x), ca=cos(vB.z), sa=sin(vB.z); vec2 q=vec2(ca*vS.x+sa*vS.y,-sa*vS.x+ca*vS.y)/R; float r=length(q);
        vec3 murek=vec3(.36,.24,.55); vec4 S=vec4(0.);
        /* halka */
        float hal=0.; vec3 hc=vec3(0.); bool on=q.y<0.;
        if(n>.5&&n<2.5){ vec2 k=vec2(q.x,q.y/.27); float h=length(k); float W=fwidth(h)*.8; hal=smoothstep(1.27-W,1.27+W,h)*(1.-smoothstep(1.84-W,1.84+W,h));
          hc=n<1.5?mix(vec3(1.,.93,.78),vec3(1.,.72,.66),ks(1.46,h)*(1.-ks(1.66,h))):mix(vec3(1.,.90,.97),vec3(.86,.66,.98),ks(1.46,h)*(1.-ks(1.66,h))); hc=mix(hc,murek,(1.-smoothstep(0.,.030,abs(h-1.29)-W))*.7+(1.-smoothstep(0.,.030,abs(h-1.82)-W))*.7); hc=mix(hc,hc*vec3(.78,.70,.90),smoothstep(.05,-.02,q.y)*(1.-smoothstep(.6,1.1,abs(q.x+ .1)))*0.); }
        /* küre */
        float W=fwidth(r); float kur=1.-smoothstep(1.-W,1.,r); vec3 c=vec3(1.);
        if(r<1.02){ vec2 s=q*min(1.,.995/max(r,1e-4)); float z=sqrt(max(0.,1.-dot(s,s))); float lo=atan(s.x,z), la=asin(clamp(s.y,-1.,1.)); vec2 y=vec2(lo+uT*vB.y,la);
          if(n<.5){ vec2 t=vec2(y.x*1.45,y.y*1.75); float k=gr(t*1.25+2.3)*.62+gr(t*2.9+6.)*.27+gr(t*6.+1.)*.11; c=mix(vec3(.30,.66,.96),vec3(.45,.80,1.),ks(.40,k)); c=mix(c,vec3(.98,.92,.72),ks(.525,k)); c=mix(c,vec3(.52,.84,.54),ks(.548,k)); c=mix(c,vec3(.36,.72,.50),ks(.66,k)); c=mix(c,vec3(1.),ks(1.18+.10*gr(vec2(y.x*4.,2.)),abs(la)));
            float b=gr(vec2(y.x*2.2+uT*.01,y.y*6.)+4.)*.6+gr(vec2(y.x*5.+uT*.01,y.y*11.))*.4; c=mix(c,vec3(1.),ks(.62,b)*.88); }
          else if(n<1.5){ float d=la*3.4+.22*sin(y.x*3.+la*4.); float i=fract(d); c=mix(vec3(1.,.80,.58),vec3(1.,.90,.72),ks(.5,i)); c=mix(c,vec3(1.,.66,.56),ks(.74,i)*(1.-ks(.92,i))); vec2 f=vec2(sin(y.x+1.)*1.2,(la+.32)*2.2); c=mix(c,vec3(1.,.96,.86),top(f,.30)); c=mix(c,vec3(.98,.60,.54),top(f,.19)); }
          else if(n<2.5){ float d=la*2.6-.18*sin(y.x*2.+la*5.); float i=fract(d+.2); c=mix(vec3(.47,.84,.86),vec3(.66,.93,.90),ks(.48,i)); c=mix(c,vec3(.34,.70,.84),ks(.80,i)); }
          else if(n<3.5){ c=vec3(1.,.55,.66); vec2 g=vec2(y.x*2.4,la*2.6), i=floor(g), f=fract(g)-.5; c=mix(c,vec3(1.,.84,.88),top(f-(vec2(hs(i),hs(i+3.))-.5)*.4,.16+.16*hs(i+5.))); }
          else { c=vec3(1.,.90,.58); vec2 g=vec2(y.x*2.,la*2.2), i=floor(g), f=fract(g)-.5-(vec2(hs(i),hs(i+3.))-.5)*.4; float rr=.14+.18*hs(i+5.); c=mix(c,vec3(.93,.74,.44),top(f,rr)); c=mix(c,vec3(.98,.82,.50),top(f-vec2(.05,-.05),rr*.72)); }
          vec3 N=vec3(s,z); vec3 LL=vec3(-.52,.60,.61); float ln=dot(vec3(ca*N.x-sa*N.y,sa*N.x+ca*N.y,N.z),LL); vec3 go=c*vec3(.62,.52,.84); c=mix(go,mix(c*vec3(.86,.80,.95),c,ks(.34,ln)),ks(.02,ln)); c=mix(c,min(c*1.12+.05,1.),ks(.80,ln)*.8); c=mix(c,vec3(1.,.86,.96),smoothstep(.35,.0,z)*.35);
          if(n>.5&&n<2.5){ vec2 k=vec2(q.x,(q.y-.13)/.27); float h=length(k); c=mix(c,c*vec3(.74,.62,.84),ks(1.27,h)*(1.-ks(1.80,h))*step(q.y,.13)); }
          c=mix(c,murek,smoothstep(1.-W*2.2-.018,1.-W-.008,r)*.85); }
        vec3 o=vec3(0.); float a=0.; if(!on){ o=hc; a=hal; } o=mix(o,c,kur); a=max(a,kur); if(on){ o=mix(o,hc,hal); a=max(a,hal); }
        /* yumuşak hale */
        float hl=n<.5?exp(-max(0.,r-1.)*13.)*.45:0.; if(a<.999&&hl>0.){ o=mix(vec3(.80,.93,1.),o,a); a=max(a,hl*(1.-smoothstep(1.08,1.155,r))); }
        if(a<.004) discard; gl_FragColor=vec4(mix(o,vec3(.96,.74,.92),vB.w),a); }`, {});
  }

  /* ---------- parıldayan yıldızlar (gökte) ve havada süzülen ışıltılar ---------- */
  function yildizlar(n, tohum, kutu, boy, sira) {
    const r = MV.rasgele(tohum), L = []; for (let i = 0; i < n; i++) L.push({ x: kutu[0] + (kutu[1] - kutu[0]) * r(), y: kutu[2] + (kutu[3] - kutu[2]) * Math.pow(r(), .8), z: kutu[4] + (kutu[5] - kutu[4]) * r(), b: boy * (.55 + .9 * r() * r()), f: r() * 6.28, a: [i % 4, kutu[6] || 0, 0, 0] });
    return kareler(L, sira, `attribute vec4 aA,aB; uniform float uT,uSev; varying vec4 vA; void main(){ ${BAK} vec3 p=position; p.x+=aB.y*1.6*sin(uT*.21+aA.w); p.y+=aB.y*1.1*sin(uT*.33+aA.w*2.); float k=.5+.5*sin(uT*(.7+.1*aA.w)+aA.w*5.); if(aB.y>0.) k=pow(k,3.); vA=vec4(aA.xy,k,aB.x); float s=aA.z*(.62+.38*k)*(1.+uSev*.5); p+=sag*aA.x*s; p.y+=aA.y*s; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      'varying vec4 vA; void main(){ vec2 p=abs(vA.xy); float q=pow(p.x,.52)+pow(p.y,.52), w=fwidth(q); float a=1.-smoothstep(.94-w,.94+w,q); a*=smoothstep(.0,.25,vA.z+.02); if(a<.01) discard; vec3 c=vA.w<.5?vec3(1.,.93,.62):vA.w<1.5?vec3(1.,.98,.95):vA.w<2.5?vec3(1.,.80,.92):vec3(.78,.96,1.); gl_FragColor=vec4(c,a*.95); }');
  }
  /* ---------- kayan yıldızlar: gökte sırayla geçer. aB: (dönem, kayma, uzunluk, renk) ---------- */
  function kayanlar() {
    const L = [[-28, 74, 11, 0, 0], [22, 86, 14, 5.2, 1], [92, 78, 12, 9.1, 2], [60, 98, 17, 12, 0]].map(q => ({ x: q[0], y: q[1], z: -146, b: 13, f: q[3], a: [q[2], 46, 20, q[4]] }));
    return kareler(L, -94, `attribute vec4 aA,aB; uniform float uT; varying vec2 vS; varying vec2 vK; void main(){ ${BAK} float k=fract((uT+aA.w)/aB.x)*aB.x/2.1; vec3 y=normalize(sag*-1.+vec3(0.,-.44,0.)), d=normalize(vec3(0.,1.,0.)*1.-sag*.44); vec3 p=position+y*(k*aB.y-20.); p.x+=195.*tan(clamp(atan(viewMatrix[2][0],viewMatrix[0][0]),-1.,1.)); vS=aA.xy; vK=vec2(k<1.?sin(k*3.1416):0.,aB.w); p+=y*aA.x*aA.z+d*aA.y*aA.z*.18; if(k>=1.) p.z=1e5; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      'varying vec2 vS,vK; void main(){ vec2 h=vec2((vS.x-.80)*5.55,vS.y); float an=atan(h.x,h.y), r=length(h), y=abs(fract(an/6.2832*5.)-.5)*2.; float yl=1.-smoothstep(-.05,.05,r-mix(.44,.95,y*y)); float t=clamp((vS.x+1.)/1.8,0.,1.); float ku=(1.-smoothstep(.55,1.,abs(vS.y)/(.06+.55*t)))*t*t*step(vS.x,.80); vec3 kr=vK.y<.5?vec3(1.,.86,.55):vK.y<1.5?vec3(.80,.95,1.):vec3(1.,.78,.92); vec3 c=mix(mix(kr,vec3(1.),t*.4),vec3(1.,.97,.80),yl); float a=max(ku*.75,yl)*vK.x; if(a<.004) discard; gl_FragColor=vec4(c,a); }');
  }

  /* ---------- 3B parçalar: tek ağda toplanır, hareketi köşe bilgisi taşır ----------
     aO: (tür, ağırlık, faz, hız) 1 bayrak · 2 z ekseninde dönen · 3 araba tekerleği · 5 havada salınan · 7 çanak (yana gezinir); aV: eksen */
  const HB = 'attribute vec4 aO; attribute vec3 aV; uniform float uT,uSev,uTek; vec2 dn2(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }\n';
  const HK = `{ vec3 q=transformed; float n=aO.x, w=aO.y; if(n>.5){
      if(n<1.5){ float f=uT*2.2-w*3.+aO.z; q.y+=w*aO.w*.16*sin(f); q.z+=w*aO.w*.25*sin(f+1.); }
      else if(n<2.5) q.xy=aV.xy+dn2(q.xy-aV.xy,uT*aO.w+aO.z);
      else if(n<3.5) q.xy=aV.xy+dn2(q.xy-aV.xy,uTek);
      else if(n<5.5){ q.xy=aV.xy+dn2(q.xy-aV.xy,.10*sin(uT*.5+aO.z)); q.y+=aO.w*sin(uT*.42+aO.z*2.)+uSev*.6*abs(sin(uT*3.+aO.z)); }
      else q.xz=aV.xz+dn2(q.xz-aV.xz,.5*sin(uT*.35+aO.z)); } transformed=q; }
    `;
  function hareket(m, ek) { const e = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { e(s); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace(/void main\(\)\s*\{/, HB + 'void main(){').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + HK); if (ek) ek(s); }; m.customProgramCacheKey = () => k() + 'uzay' + (ek ? 'p' : ''); return m; }
  /* uv.x = tür*2 + u(0..1), uv.y = v */
  const DESEN = `float tu=floor(vU.x*.5+.001), a=vU.x-tu*2., b=vU.y; vec3 c0=c; float lek=gr(p.xy*.55+p.z)*.6+gr(p.xy*1.7+3.)*.4;
    if(tu<.5){ c=mix(c,c*vec3(.94,.90,.97),smoothstep(.45,.62,lek)*.6); }
    else if(tu<1.5){ float n=gr(p.xy*vec2(.22,.5)+p.z*.3)*.6+gr(p.xy*vec2(.6,1.3)+7.)*.4; c=mix(c,c*vec3(.90,.84,.97),ks(.56,n)*.55); c=mix(c,min(c*1.05+.03,1.),ks(.66,gr(p.xy*vec2(.4,.9)+p.z+20.))*.7); vec2 g=p.xy*.9+p.z, i=floor(g), f=fract(g)-.5-(vec2(hs(i),hs(i+3.))-.5)*.6; c=mix(c,c0*vec3(.80,.70,.90),(1.-sb(.07,length(f*vec2(.7,1.2))))*step(.62,hs(i+8.))*.8); }
    else if(tu<2.5){ vec2 q=vec2(a*12.,b*5.); float s=floor(q.y); q.x+=.5*mod(s,2.); vec2 f=fract(q), g2=min(f,1.-f); c=mix(c,c*vec3(.80,.74,.88),(1.-sb(.035,min(g2.x*1.2,g2.y)))*.75); c=mix(c,c*vec3(.74,.66,.84),(1.-sb(.055,length(g2-vec2(.14,.14))))*.8); }
    else if(tu<3.5){ duz=1.; isl=0.; vec2 q=vec2(a,b)*2.-1.; c=mix(c,c*vec3(1.,.82,.66),smoothstep(-.3,1.,-q.y)); c=mix(c,vec3(1.),ks(.0,.20-abs(q.x*.7+q.y*.7-.35))*.45); }
    else if(tu<4.5){ float k=fract(b*6.+a*2.); c=mix(c,R(255.,246.,232.),ks(.5,k)-ks(.99,k)); }
    else if(tu<5.5){ vec2 q=vec2(a*14.,b*5.), f=fract(q), g2=min(f,1.-f); isl=.6; c=mix(c,R(226.,252.,255.),smoothstep(.2,1.,b)*.65); c=mix(c,R(255.,255.,255.),(1.-sb(.075,min(g2.x,g2.y)))*.9); c=mix(c,vec3(1.),step(.72,hs(floor(q)))*ks(.0,.18-abs(f.x-f.y))*.6); }
    else if(tu<6.5){ duz=1.; isl=0.; float y=.5+.5*sin(uAk*2.6+floor(b+.5)*1.7+p.x*.4); c=mix(c*vec3(.97,.88,.86),min(c*1.12+.08,1.),smoothstep(.2,.8,y)); }
    else if(tu<7.5){ isl=.7; c=mix(c*vec3(.80,.72,.94),min(c*1.12+.08,1.),smoothstep(.0,1.,b)); }
    else if(tu<8.5){ vec2 q=vec2(a*6.,b*3.), f=fract(q), g2=min(f,1.-f); c=mix(c,R(190.,226.,255.),(1.-sb(.07,min(g2.x,g2.y)))*.9); c=mix(c,min(c*1.3+.05,1.),ks(.0,.13-abs(f.x-f.y))*.35); }
    else { duz=.6; isl=0.; c=mix(c,R(74.,42.,92.),1.-min(sb(.028,min(a,1.-a)),sb(.05,min(b,1.-b)))); }
    `;
  /* pus: [y0 yüksekliğine kadar dip tülü gücü, y0, uzaklık tülü başlangıcı, bitişi, gücü] */
  const PUSC = 'ffd3e4';
  function malzeme(dip, y0, z0, z1, guc) {
    const m = MV.boya({ isl: .20, yum: .035, ortam: false, desen: DESEN, u: { uAk: u.uT } }); m.vertexColors = true; const P = { value: new THREE.Vector4(dip, y0, z0, z1) }, G = { value: guc }, C = { value: L3(PUSC) };
    return hareket(m, s => { s.uniforms.uPus = P; s.uniforms.uPusG = G; s.uniforms.uPusC = C; s.fragmentShader = s.fragmentShader.replace('varying vec3 vP,', 'uniform vec4 uPus; uniform float uPusG; uniform vec3 uPusC; varying vec3 vP,').replace('outgoingLight=r;', 'outgoingLight=mix(r,uPusC,clamp(uPusG*smoothstep(uPus.z,uPus.w,-vP.z)+uPus.x*(1.-smoothstep(0.,uPus.y,vP.y)),0.,1.));'); });
  }
  const mat4 = (x, y, z, s, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), Array.isArray(s) ? V(...s) : V(s || 1, s || 1, s || 1));
  function Yigin() {
    const L = [], o = { L, ust: null, ek: null };
    o.koy = (g, renk, k) => { k = Object.assign({}, o.ek, k); if (k.w) { const p = g.attributes.position, W = []; for (let i = 0; i < p.count; i++) W.push(k.w(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('aW', new THREE.Float32BufferAttribute(W, 1)); } if (k.m) g.applyMatrix4(k.m); if (o.ust) g.applyMatrix4(o.ust); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); MV.yumusakN(g); L.push([g, renk, k]); };
    o.geo = async L => { let n = 0, q = 0; L.forEach(a => { n += a[0].attributes.position.count; q += a[0].index.count; }); const F = b => new Float32Array(n * b), P = F(3), N = F(3), D = F(3), C = F(3), U = F(2), O = F(4), W = F(3), I = new Uint32Array(q), CI = []; let b = 0, j = 0;
      for (const [g, renk, k] of L) { const A = g.attributes, m = A.position.count, h = k.o || [0, 0, 0, 0], v = k.v || [0, 0, 0], tu = (k.tur || 0) * 2, vs = k.vs || 1, c = L3(renk); P.set(A.position.array, b * 3); N.set(A.normal.array, b * 3); D.set(A.dn.array, b * 3); if (k.ince) for (let i = b * 3; i < (b + m) * 3; i++) D[i] *= k.ince;
        for (let i = 0; i < m; i++) { C.set([c.r, c.g, c.b], (b + i) * 3); U.set([tu + (A.uv ? MV.kis(A.uv.getX(i), 0, 1) : .5), A.uv ? A.uv.getY(i) * vs + (k.v0 || 0) : (k.v0 || 0)], (b + i) * 2); O.set([h[0], A.aW ? A.aW.getX(i) : h[1], h[2], h[3]], (b + i) * 4); W.set(v, (b + i) * 3); }
        for (let i = 0; i < g.index.count; i++) { const e = g.index.getX(i) + b; I[j++] = e; if (!(k.ince < .05)) CI.push(e); } b += m; g.dispose(); if (MV.nefes) await MV.nefes(); }
      const g = new THREE.BufferGeometry(); [['position', P, 3], ['normal', N, 3], ['dn', D, 3], ['color', C, 3], ['uv', U, 2], ['aO', O, 4], ['aV', W, 3]].forEach(a => g.setAttribute(a[0], new THREE.BufferAttribute(a[1], a[2]))); g.setIndex(new THREE.BufferAttribute(I, 1)); const c = new THREE.BufferGeometry(); for (const a in g.attributes) c.setAttribute(a, g.attributes[a]); c.setIndex(CI); return [g, c]; };
    return o;
  }
  /* bol: [x...] ağ o çizgilerden parçalanır, kadraj dışındaki parça çizilmez */
  async function ag3(Y, mat, cizgi, kalin, sira, bol) {
    const o = new THREE.Group(), B = new Map(), cm = hareket(MV.kontur(kalin, { renk: L3(cizgi) })); for (const q of Y.L) { let j = 0; q[0].computeBoundingBox(); const x = (q[0].boundingBox.min.x + q[0].boundingBox.max.x) / 2; while (bol && j < bol.length && x > bol[j]) j++; if (!B.has(j)) B.set(j, []); B.get(j).push(q); }
    for (const L of B.values()) { const [g, cg] = await Y.geo(L), c = MV.sadeGeo(cg, .62), a = new THREE.Mesh(g, mat), k = new THREE.Mesh(c, cm); a.renderOrder = k.renderOrder = sira; g.computeBoundingSphere(); g.boundingSphere.radius += 3; c.boundingSphere = g.boundingSphere; o.add(a, k); } return o; }
  const torna = (N, d) => new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), d > 6 ? az(d) : d);
  const boru = (N, r, d, n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(N.map(p => V(p[0], p[1], p[2] || 0))), n || 10, r, d || 6);
  function levha(K, kal, pah) { const s = new THREE.Shape(K.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, pah ? { depth: kal, bevelEnabled: true, bevelSize: pah, bevelThickness: pah, bevelSegments: 2 } : { depth: kal, bevelEnabled: false }); g.translate(0, 0, -kal / 2); let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; K.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }); const p = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < p.count; i++) U.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0)); return g; }
  const kemer = (w, h) => { const K = [[-w, 0]]; for (let i = 0; i <= 10; i++) { const a = PI - i / 10 * PI; K.push([Math.cos(a) * w, h - w + Math.sin(a) * w]); } K.push([w, 0]); return K.reverse(); };
  const daireK = (r, n) => { const K = []; for (let i = 0; i < n; i++) K.push([Math.cos(i / n * 2 * PI) * r, Math.sin(i / n * 2 * PI) * r]); return K; };
  const yildizK = (r, ic) => { const K = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * ic : r; K.push([Math.cos(a) * q, Math.sin(a) * q]); } return K; };
  const az = n => MV.pc ? n : Math.max(5, Math.round(n * .7)), kure = (r, a, b) => new THREE.SphereGeometry(r, az(a || 12), az(b || 8)), hal = (r, k, n) => new THREE.TorusGeometry(r, k, az(7), az(n || 20));
  const kutu = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const pc = () => MV.pc ? 1 : 0;

  const KREM = 'fff6ea', ALTIN = 'ffcf62', MERCAN = 'ff8f86', TURKUAZ = '62cbd2', PEMBE = 'ffa9c8', MAVI = '7fb4f4', LIMON = 'ffe08a', CAM = '8fe4f0', PENC = 'ffd977', GUMUS = 'dcd6ee';

  /* ---------- tepecik: yumuşak kubbe, yüzüne oturan kraterler ---------- */
  function krater(Y, M, renk, ic, n) { Y.koy(torna([[1.12, -.10], [1.0, .10], [.86, .17], [.74, .10], [.66, .0]], n), renk, { m: M, ince: .5 }); Y.koy(torna([[.70, .03], [.45, -.02], [0, -.04]], n), ic, { m: M, ince: .01 }); }
  function tepe(Y, x, z, rx, h, rz, tohum, renk, ic, kn) {
    const r = MV.rasgele(tohum), s1 = r() * 6, s2 = r() * 6, D = (a, y) => 1 + (.07 * Math.sin(2 * a + s1) + .045 * Math.sin(5 * a + s2)) * (1 - y * y) + .035 * Math.sin(y * 5 + a * 3 + s1), g = new THREE.SphereGeometry(1, pc() ? 40 : 20, pc() ? 14 : 8, 0, PI * 2, 0, PI * .54), p = g.attributes.position;
    const nok = (a, y) => { const q = Math.sqrt(Math.max(0, 1 - y * y)) * D(a, y); return V(Math.cos(a) * q * rx, Math.pow(Math.max(0, y), .86) * h * D(a, y) + (y < 0 ? y * h : 0), Math.sin(a) * q * rz); };
    g.rotateY(-PI / 2); for (let i = 0; i < p.count; i++) { const v = nok(Math.atan2(p.getZ(i), p.getX(i)), p.getY(i)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); Y.koy(g, renk, { tur: 1, m: mat4(x, 0, z), ince: 1 });
    for (let i = 0; i < kn; i++) { const a = PI * (.16 + .68 * ((i + .2 + .6 * r()) / kn)), y = .28 + .50 * r(), c = nok(a, y), e = .02, d1 = nok(a + e, y).sub(c), d2 = nok(a, y + e).sub(c), n = d1.cross(d2).normalize(); if (n.y < 0) n.negate(); const b = Math.min(rx, h * 1.7) * (.09 + .10 * r()), M = new THREE.Matrix4().compose(c.add(V(x, 0, z)), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n), V(b, b, b)); krater(Y, M, renk, ic, pc() ? 22 : 17); }
  }
  /* ---------- tombul roket ---------- */
  function roket(Y, x, y, z, s, don) {
    const D = pc() ? 36 : 30; GL.push([x, z + .4 * s, 2.7 * s, 1.5 * s]); Y.ust = mat4(x, y, z, s, 0, don || 0, .03);
    const G = [[1.05, 1.5], [1.42, 2.0], [1.86, 3.0], [2.06, 4.2], [2.02, 5.4], [1.78, 6.6], [1.46, 7.5]]; Y.koy(torna([[.0, 1.42], ...G], D), KREM, { tur: 2 });
    Y.koy(torna([[1.46, 7.46], [1.56, 7.56], [1.50, 7.72], [1.20, 8.4], [.78, 9.1], [.34, 9.62], [0, 9.78]], D), MERCAN); Y.koy(kure(.30, 12, 8), ALTIN, { m: mat4(0, 9.95, 0) });
    Y.koy(torna([[1.90, 3.0], [1.99, 3.06], [2.12, 3.72], [2.06, 3.78]], D), TURKUAZ); Y.koy(torna([[1.02, 1.1], [1.22, 1.12], [1.34, 1.72], [1.05, 1.72]], D), 'b9aee6'); Y.koy(torna([[.95, .55], [.72, 1.15]], D), 'a596da');
    const F = [[0, 0], [.55, -.35], [1.25, -1.6], [1.62, -3.1], [1.58, -3.5], [1.20, -3.42], [.75, -2.7], [0, -2.1]].reverse(); for (const a of [-.22, PI + .22]) { const g = levha(F, .30, .10); g.translate(1.62, 3.55, 0); g.rotateY(a); Y.koy(g, MERCAN); }
    { const g = levha([[0, 0], [.32, -.7], [.36, -2.9], [.14, -3.2], [-.14, -3.2], [-.36, -2.9], [-.32, -.7]], .2, .08); g.translate(0, 3.5, 2.1); Y.koy(g, 'ff7c7c'); }
    Y.koy(hal(.86, .17, 28), ALTIN, { m: mat4(0, 5.15, 2.0, 1, -.02) }); Y.koy(levha(daireK(.80, 26), .1), CAM, { tur: 3, m: mat4(0, 5.15, 2.02, 1, -.02), ince: .2 });
    Y.koy(hal(.42, .11, 20), ALTIN, { m: mat4(0, 6.85, 1.68, 1, -.24) }); Y.koy(levha(daireK(.38, 18), .1), PENC, { tur: 3, m: mat4(0, 6.85, 1.69, 1, -.24), ince: .2 });
    Y.koy(levha(yildizK(.42, .5), .06, .04), ALTIN, { m: mat4(-1.42, 4.6, 1.52, 1, 0, -.76), ince: .5 });
    Y.ust = null;
  }
  /* ---------- kubbeli ay evi ---------- */
  function ev(Y, x, z, s, renk, o) {
    o = o || {}; const D = pc() ? 34 : 28; GL.push([x, z + .3 * s, 2.4 * s, 2.3 * s]); Y.ust = mat4(x, 0, z, s, 0, o.don || 0);
    Y.koy(torna([[2.16, -.2], [2.20, .22], [2.05, .30], [1.98, .34], [1.96, 1.50]], D), KREM, { tur: 2, vs: .7 });
    Y.koy(torna([[1.96, 1.42], [2.16, 1.48], [2.18, 1.72], [2.02, 1.80]], D), ALTIN, { ince: .7 });
    const N = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * PI / 2; N.push([2.02 * Math.cos(a), 1.78 + 1.72 * Math.sin(a)]); } Y.koy(torna(N, D), renk, { tur: o.cam ? 5 : 0 });
    if (!o.cam) { for (const [a, h, r] of [[-.75, .55, .34], [.62, .85, .26], [.05, 1.28, .20], [-1.35, .9, .22]]) { const q = Math.asin(h / 1.72), R = 2.02 * Math.cos(q), g = kure(1, 12, 7); Y.koy(g, KREM, { m: new THREE.Matrix4().compose(V(Math.sin(a) * R, 1.78 + h, Math.cos(a) * R), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.sin(a) * Math.cos(q), Math.sin(q), Math.cos(a) * Math.cos(q)).normalize()), V(r, r * .28, r)), ince: .5 }); } }
    /* kapı ağzı */
    if (!o.kapisiz) { Y.koy(levha(kemer(.86, 1.72), .8), renk === TURKUAZ ? PEMBE : TURKUAZ, { m: mat4(-.5, -.1, 1.92), }); Y.koy(levha(kemer(.62, 1.42), .8), 'b98ad8', { m: mat4(-.5, -.1, 2.02), ince: .5 }); Y.koy(levha(daireK(.24, 16), .1), PENC, { tur: 3, m: mat4(-.5, .92, 2.45), ince: .5 }); }
    Y.koy(hal(.38, .10, 20), renk === MERCAN ? TURKUAZ : MERCAN, { m: mat4(1.02, .92, 1.68, 1, 0, .55) }); Y.koy(levha(daireK(.36, 18), .1), PENC, { tur: 3, m: mat4(1.02, .92, 1.70, 1, 0, .55), ince: .3 });
    if (o.anten) { Y.koy(boru([[.2, 3.4, 0], [.24, 4.3, 0], [.2, 5.0, 0]], .06, 6, 4), GUMUS); Y.koy(kure(.20, 10, 8), MERCAN, { tur: 6, m: mat4(.2, 5.1, 0) }); }
    if (o.canak) { Y.koy(boru([[0, 3.3, 0], [0, 4.2, 0]], .10, 7, 2), GUMUS); const pv = V(0, 4.4, 0).applyMatrix4(Y.ust), H = { o: [7, 0, x, 1], v: [pv.x, pv.y, pv.z] }, M = mat4(0, 4.4, 0, 1, .95, 0, -.25); Y.koy(torna([[0, -.22], [.55, -.10], [.98, .22], [1.02, .28], [.92, .24], [.5, 0], [0, -.10]], 22), KREM, Object.assign({ m: M }, H)); Y.koy(boru([[0, -.1, 0], [0, .62, 0]], .05, 6, 2), GUMUS, Object.assign({ m: M }, H)); Y.koy(kure(.15, 10, 7), MERCAN, Object.assign({ tur: 6, m: M.clone().multiply(mat4(0, .68, 0)) }, H)); }
    Y.ust = null;
  }
  const tunel = (Y, x0, x1, z, r) => { const n = Math.max(3, Math.round((x1 - x0) / .9)), g = new THREE.CylinderGeometry(r, r, x1 - x0, 16, 1, true, 0, PI * 2); Y.koy(g, KREM, { m: mat4((x0 + x1) / 2, r * .55, z, 1, 0, 0, PI / 2) }); for (let i = 0; i <= n; i++) Y.koy(hal(r * 1.04, r * .10, 18), i % 2 ? TURKUAZ : PEMBE, { m: mat4(x0 + (x1 - x0) * i / n, r * .55, z, 1, 0, PI / 2), ince: .5 }); };
  /* ay yıldızı feneri */
  function fener(Y, x, z, h, renk) { GL.push([x, z, .6, .5]); Y.koy(torna([[0, 0], [.42, 0], [.40, .16], [.16, .30], [0, .3]].slice(1), 14), GUMUS, { m: mat4(x, 0, z) }); Y.koy(boru([[x, .1, z], [x, h * .8, z], [x + .25, h * 1.02, z], [x + .75, h * 1.04, z], [x + .9, h * .92, z]], .075, 6, 12), 'cdbff0'); Y.koy(levha(yildizK(.52, .55), .14, .09), renk, { tur: 6, m: mat4(x + .9, h * .92 - .62, z), o: [5, 0, x, .03], v: [x + .9, h * .92, z], v0: x }); }
  /* tombul billur demeti */
  function billur(Y, x, y, z, s, renk, tohum) { GL.push([x, z, .85 * s, .6 * s]); const r = MV.rasgele(tohum); [[0, 1.5, .34, 0], [-.42, .95, .26, .42], [.42, 1.1, .28, -.36], [.12, .6, .24, -.75]].forEach((q, i) => { let g = torna([[q[2] * .72, -.2], [q[2], q[1] * .62], [q[2] * .52, q[1] * .92], [0, q[1]]], 6); g.rotateY(r() * 2); { const U = g.attributes.uv; const p = g.attributes.position; for (let j = 0; j < p.count; j++) U.setXY(j, .5, MV.kis(p.getY(j) / q[1], 0, 1)); } g = g.toNonIndexed(); g.computeVertexNormals(); Y.koy(g, renk, { tur: 7, m: mat4(x + q[0] * s, y, z + (i === 3 ? .3 : 0) * s, s, i === 3 ? .4 : 0, 0, q[3]), ince: .9 }); }); }
  /* uzay çiçeği: kıvrık sap, yıldız taç, damla yapraklar */
  function cicek(Y, x, z, s, renk, yon) { GL.push([x, z, .75 * s, .5 * s]); Y.ust = mat4(x, 0, z, s, 0, 0, (yon || 1) * .07); const K = { ince: .8 }, ye = '74cfae'; Y.koy(boru([[0, -.1], [.05, .55], [-.06, 1.1], [.10, 1.62]], .065, 6, 8), '5bb8a0', K); for (const [b, a, c] of [[.85, 1.05, ye], [.80, -1.0, '8adfb4'], [.55, .35, '8adfb4']]) { const g = levha([[0, 0], [.17, .28], [.19, .56], [0, 1], [-.19, .56], [-.17, .28]].map(q => [q[0], q[1]]), .05, .04); Y.koy(g, c, Object.assign({ m: mat4(0, 0, .05, b, 0, 0, -a) }, K)); }
    Y.koy(levha(yildizK(.50, .56), .10, .09), renk, { m: mat4(.10, 1.68, .08, 1, -.15, 0, .2) }); Y.koy(kure(.17, 10, 7), LIMON, { m: mat4(.10, 1.66, .24), ince: .5 }); Y.ust = null; }
  /* yuvarlak yuvarlak bitki: balon tomurcuklu */
  function tomurcuk(Y, x, z, s, renk) { GL.push([x, z, .7 * s, .55 * s]); Y.ust = mat4(x, 0, z, s); [[-.42, .85, .24, .3], [0, 1.35, .32, 0], [.44, .70, .21, -.3]].forEach((q, i) => { Y.koy(boru([[q[0] * .2, -.1], [q[0] * .5, q[1] * .5], [q[0], q[1]]], .055, 6, 5), '5bb8a0', { ince: .7 }); Y.koy(kure(q[2], 14, 10), i === 1 ? renk : 'ffe3ef', { m: mat4(q[0], q[1] + q[2] * .7, 0) }); }); Y.koy(torna([[.55, -.05], [.50, .16], [.25, .30], [0, .33]], 12), '74cfae', { ince: .8 }); Y.ust = null; }
  function tas(Y, x, z, s, tohum, renk) { GL.push([x, z, 1.1 * s, .9 * s]); const r = MV.rasgele(tohum), g = kure(1, 12, 8), p = g.attributes.position, a = r() * 6; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), y = p.getY(i), k = 1 + .12 * Math.sin(X * 3 + a) + .10 * Math.sin(Z * 4 + y * 3 + a * 2); p.setXYZ(i, X * k, y * k * .74, Z * k); } g.computeVertexNormals(); Y.koy(g, renk || 'cdb8e6', { m: mat4(x, s * .32, z, s) }); const q = s * .26; krater(Y, new THREE.Matrix4().compose(V(x - s * .16, s * 1.0, z + s * .42), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-.15, .75, .62).normalize()), V(q, q, q)), renk || 'cdb8e6', 'a68fcb', 12); }
  function bayrak(Y, x, z, h, renk) { GL.push([x, z, .4, .35]); Y.koy(boru([[x, -.1, z], [x, h, z]], .07, 7, 2), KREM); Y.koy(kure(.15, 10, 7), ALTIN, { m: mat4(x, h + .1, z) }); const g = new THREE.BoxGeometry(2.0, 1.2, .06, 8, 1, 1); g.translate(1.05, 0, 0); Y.koy(g, renk, { tur: 9, m: mat4(x, h - .75, z), o: [1, 0, x, 1], w: X => X, ince: .01 }); const y = levha(yildizK(.36, .5), .10); y.translate(1.0, 0, 0); Y.koy(y, 'fff6d8', { m: mat4(x, h - .75, z + .07), o: [1, 0, x, 1], w: X => X, ince: .3 }); }
  function goktasi(Y, x, y, z, s, tohum) { const g = kure(1, 14, 10), p = g.attributes.position, a = tohum; for (let i = 0; i < p.count; i++) { const X = p.getX(i), k = 1 + .14 * Math.sin(X * 3 + a) + .12 * Math.sin(p.getZ(i) * 4 + p.getY(i) * 3 + a * 2); p.setXYZ(i, X * k * 1.15, p.getY(i) * k * .85, p.getZ(i) * k); } g.computeVertexNormals(); const H = { o: [5, 0, tohum, .7], v: [x, y, z] }, r = 'd9bfe8'; Y.koy(g, r, Object.assign({ tur: 1, m: mat4(x, y, z, s) }, H)); for (const [X, YY, b] of [[-.35, .25, .30], [.42, -.10, .22], [.05, -.45, .16], [.30, .48, .15]]) { const n = V(X, YY, Math.sqrt(1 - X * X - YY * YY)), q = s * b, M = new THREE.Matrix4().compose(V(x + n.x * s * 1.10, y + n.y * s * .86, z + n.z * s * .98), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n), V(q, q, q)); for (const e of [[torna([[1.12, -.10], [1.0, .10], [.86, .17], [.74, .10], [.66, 0]], 14), r, .5], [torna([[.70, .03], [.45, -.02], [0, -.04]], 14), 'ab8fcc', .01]]) Y.koy(e[0], e[1], Object.assign({ m: M, ince: e[2] }, H)); } }

  /* ---------- gezen parçalar (ayrı küçük ağlar) ---------- */
  const goz = (Y, x, y, z, r) => { Y.koy(kure(r, 16, 12), 'ffffff', { m: mat4(x, y, z, [1, 1.08, .6]) }); Y.koy(kure(r * .66, 14, 10), '3a2450', { m: mat4(x + r * .12, y - r * .02, z + r * .30, [1, 1.1, .6]), ince: .01 }); Y.koy(kure(r * .25, 8, 6), 'ffffff', { m: mat4(x - r * .10, y + r * .32, z + r * .68, [1, 1, .5]), ince: .01 }); };
  async function arabaYap(mal) { // tombul ay arabası: iri gözlü, tek antenli
    const Y = Yigin(); { const N = [[0, -.62], [1.0, -.60], [1.42, -.36], [1.55, .02], [1.40, .42], [.95, .66], [0, .72]], g = torna(N, 26); g.scale(1.12, 1, .74); Y.koy(g, 'ffb45e', { m: mat4(0, 1.35, 0) }); }
    { const g = torna([[1.60, -.09], [1.66, 0], [1.60, .09]], 26); g.scale(1.12, 1, .74); Y.koy(g, KREM, { m: mat4(0, 1.24, 0), ince: .5 }); }
    { const N = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; N.push([.86 * Math.cos(a), .92 * Math.sin(a)]); } const g = torna(N, 22); Y.koy(g, 'c4f2f7', { m: mat4(-.35, 1.98, 0), tur: 7 }); Y.koy(torna([[.88, -.08], [.98, 0], [.88, .10]], 22), KREM, { m: mat4(-.35, 2.0, 0), ince: .6 }); }
    goz(Y, .32, 1.46, .98, .30); goz(Y, 1.02, 1.46, .80, .28); Y.koy(boru([[.46, 1.02, 1.12], [.68, .93, 1.12], [.90, 1.02, 1.03]], .035, 5, 8), '5a2d52', { ince: .1 }); for (const q of [[.02, 1.14, 1.10], [1.26, 1.14, .82]]) Y.koy(kure(.13, 10, 7), 'ff8f8a', { m: mat4(q[0], q[1], q[2], [1, .7, .4]), ince: .01 });
    Y.koy(boru([[-1.15, 1.9, 0], [-1.35, 2.6, 0], [-1.2, 3.1, 0]], .05, 6, 5), GUMUS); Y.koy(levha(yildizK(.26, .55), .08, .05), LIMON, { m: mat4(-1.18, 3.25, 0) });
    for (const [x, z] of [[-1.05, .92], [.05, 1.0], [1.12, .92], [-1.05, -.92], [1.12, -.92]]) { const H = { o: [3, 0, 0, 0], v: [x, .52, z] }; { const g = torna([[0, -.20], [.42, -.20], [.52, -.10], [.52, .10], [.42, .20], [0, .20]], 18); Y.koy(g, '7a62b8', Object.assign({ m: mat4(x, .52, z, 1, PI / 2) }, H)); } Y.koy(levha(yildizK(.30, .6), .08), KREM, Object.assign({ m: mat4(x, .52, z + .22), ince: .4 }, H)); }
    return ag3(Y, mal, '4a2a5c', 6, -31); }
  async function daireYap(mal) { // uçan daire: ışıkları sırayla yanar
    const Y = Yigin(); Y.koy(torna([[0, -.80], [.9, -.72], [1.5, -.45], [2.7, -.06], [2.86, .06], [2.7, .20], [1.6, .52], [1.2, .60]], 34), 'ffa9c8'); Y.koy(torna([[1.0, -.98], [1.2, -.66]], 24), ALTIN); { const N = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; N.push([1.24 * Math.cos(a), .55 + 1.2 * Math.sin(a)]); } Y.koy(torna(N, 26), 'aeeef4', { tur: 7 }); } Y.koy(torna([[1.22, .46], [1.42, .52], [1.40, .66], [1.22, .68]], 26), KREM, { ince: .6 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .3; Y.koy(kure(.19, 10, 7), [LIMON, 'a6f0d8', 'fff3dc'][i % 3], { tur: 6, m: mat4(Math.cos(a) * 2.25, .30, Math.sin(a) * 2.25), v0: i, ince: .6 }); } Y.koy(boru([[0, 1.7, 0], [.05, 2.15, 0]], .05, 6, 2), GUMUS); Y.koy(kure(.17, 10, 7), ALTIN, { m: mat4(.05, 2.25, 0) });
    return ag3(Y, mal, '8a68a8', 6, -60); }
  async function uyduYap(mal) { const Y = Yigin(); Y.koy(torna([[0, -1.1], [.62, -1.1], [.74, -.95], [.74, .85], [.60, 1.05], [0, 1.1]], 18), ALTIN, { tur: 2 }); Y.koy(torna([[.76, -.2], [.82, -.12], [.82, .2], [.76, .26]], 18), MERCAN); for (const y of [1, -1]) { Y.koy(boru([[y * .7, 0, 0], [y * 1.5, 0, 0]], .08, 6, 2), GUMUS); const g = kutu(2.7, 1.35, .12); Y.koy(g, '5c8fe8', { tur: 8, m: mat4(y * 2.8, 0, 0, 1, .3) }); } Y.koy(torna([[0, -.12], [.45, -.02], [.80, .26], [.74, .26], [.4, .06], [0, 0]], 18), KREM, { m: mat4(0, 1.45, .2, 1, .8) }); Y.koy(kure(.13, 8, 6), MERCAN, { tur: 6, m: mat4(0, 1.75, .65) }); return ag3(Y, mal, '9a86c4', 6, -61); }

  /* ---------- ay toprağı ---------- */
  function toprak() {
    const g = new THREE.PlaneGeometry(1, 1, 1, 12); g.rotateX(-PI / 2); const p = g.attributes.position; const ZL = [-170, -110, -70, -45, -30, -20, -12, -5, 0, 6, 14, 28, 75]; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) < 0 ? -420 : 520, 0, ZL[Math.floor(i / 2)]); // uzak köşeler büyük üçgende titremesin
    const m = MV.boya({ isl: 0, ortam: false, bas: `
      /* krater: x ışık (kenar), y çukur, z çizgi, w dış gölge */
      vec4 krt(vec2 q,float yog,float t){ float W=length(vec2(length(dFdx(q)),length(dFdy(q)))); vec2 i=floor(q), f=fract(q)-.5; float h=hs(i+t); f-=(vec2(hs(i+t+3.),hs(i+t+7.))-.5)*.30; float r=.13+.17*hs(i+t+5.); f*=1.+.05*sin(atan(f.y,f.x)*3.+h*30.); float d=length(f)/r, v=step(1.-yog,h), w=min(W/r*.55+.012,.35); float ic=1.-smoothstep(.76-w,.76+w,d), ke=(1.-smoothstep(1.-w,1.+w,d))*(1.-ic); float is=clamp(.5-dot(f/r,vec2(.75,.55))*.7,0.,1.);
        return v*vec4(ke*(.35+.65*is), ic*(1.-smoothstep(.10,.16,length(f/r-vec2(.26,.22))-.52)*0.), (1.-smoothstep(.0,.05,abs(d-1.)-w*.6)), ic*smoothstep(-w,w,length(f/r-vec2(.20,.16))-.60)); }`, desen: `
      duz=1.; float uz=smoothstep(-8.,-120.,p.z); vec3 ay=R(250.,236.,240.), go=R(224.,200.,236.), der=R(190.,160.,216.), mur=R(158.,120.,200.);
      float n=gr(p.xz*vec2(.10,.26))*.6+gr(p.xz*vec2(.31,.8)+5.)*.4; c=mix(ay,R(240.,222.,242.),ks(.50,n)*.8); c=mix(c,go,ks(.62,n)*.55); c=mix(c,R(255.,246.,240.),ks(.64,gr(p.xz*vec2(.16,.5)+30.))*.8);
      /* kum dalgaları */
      { float s=p.z*.9+.9*gr(p.xz*vec2(.14,.3)+3.)*3.; float k=abs(fract(s)-.5); c=mix(c,go,(1.-sb(.055,k))*step(.60,gr(vec2(p.x*.22+floor(s)*3.1,floor(s)*7.)))*.75*(1.-uz)); }
      for(int j=0;j<2;j++){ vec2 q=j==0?p.xz*vec2(.105,.062)+vec2(.35,.42):p.xz*vec2(.33,.19)+vec2(.1,.7); vec4 k=krt(q,j==0?.55:.42,j==0?2.:11.); if(j==1) k*=.85; float gz=1.-uz*.8; c=mix(c,R(255.,250.,246.),k.x*gz); c=mix(c,go*.96,k.y*gz); c=mix(c,der,k.w*.62*gz); c=mix(c,mur,k.z*.60*gz); }
      { vec2 g=p.xz*vec2(1.1,.7), i=floor(g), f=fract(g)-.5-(vec2(hs(i),hs(i+3.))-.5)*.6; float h=hs(i+7.); c=mix(c,h>.93?R(255.,214.,120.):h>.86?R(255.,176.,204.):der,(1.-sb(.055,length(f*vec2(.9,1.3))))*step(.55,h)*(1.-smoothstep(-4.,-40.,p.z))*.8); }
      /* minik ayak izleri: sapandan sola ve arkaya */
      { float yl=p.x+.0, zz=7.2+.8*sin(yl*.22); vec2 q=vec2(yl/1.05,(p.z-zz)); float i=floor(q.x), yn=mod(i,2.)*2.-1.; vec2 f=vec2((fract(q.x)-.5)*1.05,(q.y-yn*.55)*.60); float d=min(length(f*vec2(1.,1.5))-.26,length((f+vec2(.30,0.))*vec2(1.,1.4))-.17); float v=step(12.,p.x)*step(p.x,46.); c=mix(c,der,(1.-ks(0.,d))*v*.60); c=mix(c,go,(1.-ks(0.,d+.09))*v*.8*step(.5,fract(f.x*5.))); }
      /* sapanın altı: iniş pisti */
      { vec2 r=vec2(p.x,p.z+.3); float ra=length(r), an=atan(r.x,-r.y); if(ra<3.2){ c=mix(c,mur,(1.-ks(3.02,ra))*.9); c=mix(c,R(255.,208.,104.),1.-ks(2.92,ra)); c=mix(c,R(118.,212.,218.),1.-ks(2.52,ra)); float y=abs(fract(an/6.2832*5.)-.5)*2.; c=mix(c,R(255.,248.,226.),1.-ks(mix(1.05,2.25,pow(1.-abs(1.-y),1.)),ra)); float k=fract(an/6.2832*16.); c=mix(c,R(255.,246.,232.),ks(2.58,ra)*(1.-ks(2.86,ra))*step(.5,k)); } }
      c=mix(c,R(232.,202.,236.),smoothstep(9.,40.,p.z)*.55); c=mix(c,R(255.,211.,228.),uz*.80);` });
    const o = new THREE.Mesh(g, m); o.name = 'toprak'; o.renderOrder = -90; o.frustumCulled = false; return o;
  }

  /* ---------- yer gölgeleri: eşyalar toprağa otursun (tek çizim). L: [x, z, en, derinlik] ---------- */
  let GL = [];
  function golgeler() {
    const P = [], U = [], I = []; GL.forEach((q, i) => { for (let j = 0; j < 4; j++) { const a = j % 2 ? 1 : -1, b = j > 1 ? 1 : -1; P.push(q[0] + q[2] * .22 + a * q[2] * 1.25, .012, q[1] + .1 * q[3] + b * q[3] * 1.25); U.push(a, b); } I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3); }); GL = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial(Object.assign({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, vertexShader: 'varying vec2 vU; varying float vZ; void main(){ vU=uv; vZ=position.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; varying float vZ; void main(){ float r=length(vU), a=(1.-smoothstep(.74,.82,r))*.34*(1.-.45*smoothstep(-15.,-60.,vZ)); if(a<.01) discard; gl_FragColor=vec4(.58,.44,.76,a); }' }, KARISIM))); o.name = 'golge'; o.frustumCulled = false; o.renderOrder = -87; return o;
  }

  /* ---------- kurulum ---------- */
  async function kur(ctx) {
    if (grup) birak(); grup = new THREE.Group(); grup.name = 'yer_uzay'; const G = grup, nf = MV.nefes || (() => 0); sev = 0; arT = 0;
    G.add(gokyuzu(), gezegenler(), yildizlar(46, 5, [-170, 330, 34, 125, -145, -140], 2.5, -95), kayanlar()); G.add(toprak()); await nf(0);
    /* 1. uzak tepeler */
    { const Y = Yigin(), r = MV.rasgele(4); for (let i = 0, x = -170; x < 330; i++) { const rx = 15 + 13 * r(), h = 5 + 6.5 * r() + (i % 4 === 1 ? 4 : 0); tepe(Y, x, -118 - 14 * r(), rx, h, 12, 20 + i, ['e6c3ee', 'dcb9ee', 'f0cbe6'][i % 3], 'bf98dc', 2); x += rx * (1.05 + .35 * r()); }
      G.add(await ag3(Y, malzeme(.55, 7, 60, 160, .52), 'b48acb', 10, -88, [40, 130])); }
    await nf(0);
    /* 2. orta: tepeler, ay evleri, roket */
    { const Y = Yigin(); [[-88, -66, 20, 7, 31], [-60, -70, 15, 8.5, 32], [-36, -72, 13, 5.5, 33], [34, -72, 17, 5, 36], [62, -70, 15, 7.5, 37], [88, -74, 19, 6.5, 38], [116, -68, 17, 8.5, 39], [146, -72, 20, 7, 40], [178, -70, 20, 9, 41], [210, -74, 22, 7, 42]].forEach(q => tepe(Y, q[0], q[1], q[2], q[3], 9, q[4], q[4] % 2 ? 'ecd0ee' : 'e2c6f0', 'bb98da', 3));
      roket(Y, -4.5, 0, -40, 2.05, -.1); ev(Y, -27, -40, 2.35, TURKUAZ, { canak: 1 }); ev(Y, -39.5, -42, 2.0, MERCAN, { anten: 1, don: .2 }); tunel(Y, -35.3, -31.2, -41, 1.5); ev(Y, -16.5, -45, 1.7, LIMON, { anten: 1, don: -.2 });
      await nf(0);
      roket(Y, 33, 0, -46, 1.75, -.5); ev(Y, 20.5, -43, 1.75, TURKUAZ, { canak: 1, don: -.3 }); ev(Y, 11.8, -44, 1.45, MERCAN, { anten: 1, don: -.25 }); tunel(Y, 14.4, 17.6, -43.5, 1.1);
      ev(Y, 88, -48, 2.2, LIMON, { don: -.6, anten: 1 }); ev(Y, 99, -47, 2.5, CAM, { cam: 1, don: -.6 }); ev(Y, 110, -48, 2.0, PEMBE, { don: -.6, canak: 1 }); tunel(Y, 92, 94.5, -48, 1.3);
      G.add(await ag3(Y, malzeme(.10, 4, 20, 100, .42), '8d68ac', 7, -70, [2, 60])); }
    await nf(0);
    /* 3. yakın: alçak tepecikler, fenerler, bitkiler; kulenin arkası (x 13–30) boş */
    { const Y = Yigin(); [[-46, -24, 11, 3.2, 51], [-27, -23, 9, 2.4, 52], [-13, -25, 7, 1.7, 53], [10, -27, 9, 1.9, 54], [29, -27, 12, 2.2, 55], [52, -26, 12, 2.7, 56], [74, -24, 11, 3.2, 57], [96, -26, 13, 3, 58]].forEach(q => tepe(Y, q[0], q[1], q[2], q[3], 5, q[4], 'f4dfee', 'cbaadf', 3)); await nf(0);
      fener(Y, -7.6, -5.2, 4.6, LIMON); fener(Y, 9.6, -9.5, 4.0, LIMON); fener(Y, 40, -8, 4.6, 'ffb3d0'); fener(Y, -24, -9, 4.4, 'ffb3d0'); bayrak(Y, -11.5, -7, 5.0, MERCAN); bayrak(Y, 47, -9.5, 5.2, TURKUAZ);
      [[-15.5, -8, 1.7, 'ff9fc6', 3], [5.4, -10.5, 1.15, '8fdcf2', 4], [44, -7, 1.7, 'ffc46a', 5], [57, -8, 2.0, '8fdcf2', 6], [-31, -10, 2, 'c3a4f6', 7], [-10.2, 9.4, .75, '8fdcf2', 8], [40.5, 8.6, .85, 'ff9fc6', 9]].forEach(q => billur(Y, q[0], 0, q[1], q[2], q[3], q[4]));
      [[-9.2, -4.2, 1.1, PEMBE], [-5.4, -7, .95, LIMON], [7.4, -7.8, .95, PEMBE], [11.6, -8.6, 1.0, 'fff3dc'], [35, -7, 1.15, LIMON], [37.4, -8.5, 1.3, PEMBE], [50.5, -6.5, 1.3, 'fff3dc'], [-19, -6, 1.3, 'fff3dc'], [4.6, 11.2, .72, PEMBE], [33.5, 11, .75, 'fff3dc'], [-14, 8, .9, PEMBE]].forEach((q, i) => cicek(Y, q[0], q[1], q[2], q[3], i % 2 ? 1 : -1));
      [[-12.6, -4.6, 1, MERCAN], [2.6, -9.4, .85, 'ffb0d2'], [13.6, -9.6, .85, MAVI], [33, -8.6, 1.05, MERCAN], [54, -7, 1.2, 'ffb0d2'], [-22, -5.4, 1.2, MAVI], [13.4, 11.8, .62, MERCAN], [28.8, 11.6, .62, 'ffb0d2'], [-3.4, 11.4, .62, MAVI]].forEach(q => tomurcuk(Y, ...q));
      [[-17.8, -3.6, 1.0, 1], [6.0, -12.4, .8, 2], [38.6, -5.6, .95, 3], [60, -5, 1.3, 4], [-6.6, 10.4, .62, 5], [9.4, 12.2, .50, 6], [37.2, 10.6, .7, 7], [17.4, 12.6, .38, 8], [46, 8, 1, 9]].forEach(q => tas(Y, ...q)); await nf(0);
      G.add(await ag3(Y, malzeme(0, 1, 14, 60, .22), '5c3a7c', 6, -32, [20])); }
    await nf(0);
    G.add(golgeler());
    /* 4. havadakiler: göktaşları, uydu, uçan daire; yerde araba */
    { const Y = Yigin(); [[-57, 22, -60, 2.4, 1], [-49, 27, -62, 1.2, 2], [8, 28, -60, 1.6, 3], [72, 40, -60, 2.3, 4], [79, 36, -62, 1.1, 5], [104, 33, -60, 2.0, 6], [36, 35, -62, 1.5, 7]].forEach(q => goktasi(Y, ...q)); G.add(await ag3(Y, malzeme(0, 1, 0, 60, .34), 'a583c4', 6, -64)); }
    const mal = malzeme(0, 1, 500, 600, 0), malU = malzeme(0, 1, -300, -200, .30); araba = await arabaYap(mal); araba.scale.setScalar(.80); { const g = new THREE.CircleGeometry(1, 28), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: L3('9f82c8'), transparent: true, opacity: .38, depthWrite: false })); g.rotateX(-PI / 2); g.scale(2.3, 1, 1.5); m.position.set(.2, .03, 0); m.renderOrder = -33; araba.add(m); } G.add(araba); await nf(0); daire = await daireYap(malU); G.add(daire); uydu = await uyduYap(malU); G.add(uydu); await nf(0);
    G.add(yildizlar(34, 9, [-40, 75, 1, 24, -30, -8, 1], .34, -26)); guncelle(0, 0); return G;
  }
  const yum = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function guncelle(dt) {
    if (!grup) return; dt = dt || 0; u.uT.value += dt; sev = Math.max(0, sev - dt * .35); u.uSev.value += (Math.min(1, sev) - u.uSev.value) * (1 - Math.exp(-4 * dt)); const T = u.uT.value, S = u.uSev.value;
    if (araba) { /* sapanla kule arasında, arkada: gider, durup bakınır, döner */ arT += dt; const P = 26, k = arT % P, x0 = 3.6, x1 = 10.4, a = yum(1, 8, k) - yum(14, 21, k), don = yum(9.5, 11.5, k) - yum(22.5, 24.5, k); araba.position.set(x0 + (x1 - x0) * a, .06 * Math.abs(Math.sin(T * 6)) * ((k > 1 && k < 8) || (k > 14 && k < 21) ? 1 : 0) + S * .7 * Math.abs(Math.sin(T * 5)), -6.4); araba.rotation.set(0, -.12 - don * (PI - .5), .03 * Math.sin(T * 1.3)); u.uTek.value = -(don > .5 ? -1 : 1) * a * (x1 - x0) / .42; }
    if (daire) { const L = 150, k = (T * 2.1 + 62) % L; daire.position.set(-42 + k, 21.5 + 2.2 * Math.sin(T * .37) + S * Math.sin(T * 4), -50); daire.rotation.set(.16, 0, .10 * Math.sin(T * .7)); daire.scale.setScalar(1.05); }
    if (uydu) { const L = 210, k = (T * 1.2 + 92) % L; uydu.position.set(160 - k, 46 + 2 * Math.sin(T * .2), -74); uydu.rotation.set(.1, .3, -.35 + .12 * Math.sin(T * .3)); uydu.scale.setScalar(1.35); }
  }
  function birak() { if (!grup) return; grup.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.dispose(); const i = MV.boyalar ? MV.boyalar.indexOf(o.material) : -1; if (i >= 0) MV.boyalar.splice(i, 1); } }); if (grup.parent) grup.parent.remove(grup); grup = araba = daire = uydu = null; }
  MV.yer = MV.yer || {};
  MV.yer.uzay = { kur, guncelle, birak, sevin: g => { sev = Math.min(2, sev + (g || 1)); }, isik: { ortam: 'fdf4ff', golge: ['7a5a9c', .34], pus: PUSC } };
  if (MV.on) { MV.on('kurtuldu', () => { if (grup) sev = 2; }); MV.on('pop', () => { if (grup) sev = Math.min(2, sev + .5); }); }
})();
