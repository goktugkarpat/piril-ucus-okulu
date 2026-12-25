/* Efektler: fırlatma, gökkuşağı uçuş izi, nişan noktaları, çarpma, toz, kırılma, yıldız alma, baloncuk patlaması, iniş, kulenin yeniden kurulması, kutlamalar. Sahibi: efekt ajanı.
   Bütün parçacıklar tek ağda (örneklenmiş dörtgen) çizilir; biçimler gölgelendiricide mürekkep çizgisiyle hesaplanır, her çözünürlükte keskindir. Havuz sabittir, oyun sırasında çöp üretmez.
   Olayları kendisi dinler. Motorun her kare çağırdıkları: MV.efekt.izle(x,y) uçarken · nisan(yay|null) · ornek(yay|null) · parilti(x,y)|(null)
   Ötekiler: patla halka yildiz toz damla cizgi kalp konfeti havai senlik(sn) temizle() · yildizYeri: n → {px,py} (arayüz yazar) */
(function () {
  'use strict';
  const PI = Math.PI, IKI = PI * 2, EN_COK = 420, ALAN = 16, NOK = 96;
  const hex = h => { const n = parseInt(String(h || '#ffffff').slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const RENK = ['#ff5468', '#ff9a3c', '#ffd83a', '#6fdc58', '#45c4ff', '#6a82ff', '#c070ff'].map(hex);
  const BEYAZ = hex('#ffffff'), KREM = hex('#fff6c2'), SARI = hex('#ffdf4a'), PEMBE = hex('#ff7fa8'), BALON = hex('#bdf1ff');
  const YILDIZ = 0, PIRIL = 1, KALP = 2, KAGIT = 3, HALKA = 4, PATLAMA = 5, DALGA = 6, CIZGI = 9, NOKTA = 10, PUF = 11, DAMLA = 12, KIRIK = 13, ZAR = 14, YAPRAK = 15, ISIK = 16;
  const SERBEST = 0, BUYUR = 1, UCUS = 2, SUZUL = 3, KABAR = 4, YUKSEL = 5, ROKET = 6, SABIT = 7, SARMAL = 8;
  const ON = 1.5, ORTA = .78, ARKA = -2.7, SON = -3.2;                             // derinlik: blokların önü · blokların önü ama Pırıl'ın arkası · kulenin ve herkesin arkası · kutlama (hepsinden arkada)

  /* ---------- çizim ---------- */
  const TEPE = `
  in vec2 kose; in vec4 iA,iB,iC,iD; uniform float uPx; out vec2 vQ; flat out vec4 fB,fC,fD; flat out vec2 fI;
  void main(){
    float w=iD.w, pay=iB.z<.5?w*1.6:iB.z<1.5?w*4.2:w*1.6; vec2 y=iB.xy+pay+uPx*2.;
    vQ=kose*y; float s=sin(iA.z), c=cos(iA.z); vec2 d=vec2(c*vQ.x-s*vQ.y, s*vQ.x+c*vQ.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(iA.xy+d,0.,1.); vec4 q=projectionMatrix*viewMatrix*vec4(iA.xy,iA.w,1.); gl_Position.z=q.z/q.w*gl_Position.w;   // yeri z=0'da, yalnız derinliği katmanda: kenarda kaymaz
    fB=iB; fC=iC; fD=iD; fI=vec2(c*-.55+s*.83, s*.55+c*.83);
  }`;
  const BOYA = `
  precision highp float; out vec4 cikis; uniform float uPx; in vec2 vQ; flat in vec4 fB,fC,fD; flat in vec2 fI;
  const vec3 MU=vec3(43.,21.,64.)/255.;
  float k(float d){ return clamp(.5-d/uPx,0.,1.); }
  float yildiz(vec2 p,float r,float rf){ const vec2 a=vec2(.809017,-.587785),b=vec2(-.809017,-.587785); p.x=abs(p.x); p-=2.*max(dot(a,p),0.)*a; p-=2.*max(dot(b,p),0.)*b; p.x=abs(p.x); p.y-=r;
    vec2 ba=rf*vec2(-a.y,a.x)-vec2(0.,1.); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
  float kalp(vec2 p){ p.x=abs(p.x); if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.35355; vec2 e=p-vec2(0.,1.),f=p-.5*max(p.x+p.y,0.); return sqrt(min(dot(e,e),dot(f,f)))*sign(p.x-p.y); }
  float elips(vec2 p,vec2 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
  float hs(float n){ return fract(sin(n*91.7)*437.58); }
  float sm(float a,float b,float r){ float h=max(r-abs(a-b),0.)/r; return min(a,b)-h*h*r*.25; }
  float puf(vec2 q,float R,float s){ float d=length(q)-R*.56; for(int i=0;i<6;i++){ float f=float(i),a=f*1.0472+s*1.7; d=sm(d,length(q-vec2(cos(a),sin(a))*R*.56)-R*(.30+.14*hs(f+s)),R*.05); } return d; }
  vec3 gok(float i){ return i<.5?vec3(1.,.33,.41):i<1.5?vec3(1.,.60,.24):i<2.5?vec3(1.,.85,.23):i<3.5?vec3(.44,.86,.35):i<4.5?vec3(.27,.77,1.):i<5.5?vec3(.42,.51,1.):vec3(.75,.44,1.); }
  void main(){
    vec2 q=vQ, h=fB.xy; float tip=fB.z, prm=fB.w, w=fD.w, d=1., al=fC.a, del=1.; vec3 c=fC.rgb;
    if(tip<.5){ float r=h.x*.86,t=h.x*.14; d=yildiz(q,r,.56)-t; float g=yildiz(q+fI*h.x*.17,r,.56)-t; c=mix(fD.rgb,c,k(g)); c=mix(c,vec3(1.),k(elips(q-fI*h.x*.36,vec2(h.x*.13)))*.95); }
    else if(tip<1.5){ vec2 p=abs(q); if(p.x>p.y) p=p.yx; float r=h.x; vec2 a=vec2(0.,r), b=vec2(.235*r), e=normalize(b-a); d=dot(p-a,vec2(-e.y,e.x)); c=mix(fD.rgb,c,step(0.,dot(q,fI))); }
    else if(tip<2.5){ float s=h.x*1.62; d=kalp(q/s+vec2(0.,.56))*s; float g=kalp((q+fI*h.x*.2)/s+vec2(0.,.56))*s; c=mix(fD.rgb,c,k(g)); c=mix(c,vec3(1.),k(elips(q-vec2(-.42,.36)*h.x,vec2(.17,.13)*h.x))); }
    else if(tip<3.5){
      if(prm>2.) { float y=clamp(q.y/h.y,-1.,1.), e=q.x-sin(y*4.2+prm)*h.x*.62; d=max(abs(e)*.62-h.x*.26,abs(q.y)-h.y); c=mix(fD.rgb,c,step(0.,cos(y*4.2+prm))); }
      else if(prm>1.5) d=elips(q,h); else { vec2 e=abs(q)-h; d=length(max(e,0.))+min(max(e.x,e.y),0.); } }
    else if(tip<4.5){ float l=length(q*vec2(1.,h.x/h.y)),R=h.x-prm; d=abs(l-R)-prm; c=mix(c,fD.rgb,k(R+prm*.25-l)); }
    else if(tip<5.5){ // çizgi roman patlaması: prm ortadan açılan delik
      float N=11., a=atan(q.y/h.y,q.x/h.x)/6.28318*N, i=floor(a), f=abs(fract(a)-.5)*2.; i=mod(i+N,N); float boy=.80+.20*hs(i+3.);
      float R=mix(boy,.60,smoothstep(.02,.98,f)); float l=length(q/h), o=min(h.x,h.y); d=(l-R)*o*.9; del=k((prm*1.04-l*mix(1.,1.14,f))*o);
      c=mix(c,fD.rgb,k((l-R*.76)*o)); c=mix(c,vec3(1.),k((l-R*.50)*o)); }
    else if(tip<6.5){ float l=length(q), b=(h.x-l)/max(prm,1e-4); d=max(l-h.x,h.x-prm*7.-l); float i=clamp(floor(b),0.,6.); c=mix(gok(i),gok(min(i+1.,6.)),clamp((fract(b)-1.)*prm/uPx+.5,0.,1.)); c=mix(c,vec3(1.),.12); if(w<=0.) al*=smoothstep(.0,.34,q.y/h.x); }
    else if(tip<9.5){ float u=clamp(q.y/h.y*.5+.5,0.,1.); float R=h.x*sqrt(max(4.*u*(1.-u),0.))*mix(.5,1.,u); d=max(abs(q.x)-R,abs(q.y)-h.y)*.9; }
    else if(tip<10.5){ d=length(q)-h.x; c=mix(fD.rgb,c,k(length(q-fI*h.x*.22)-h.x*.80)); }
    else if(tip<11.5){ // çizgi film tozu: pofuduk, üç ton; içinden delinerek dağılır (prm: tam kısmı tohum, kesri dağılma)
      float s=floor(prm), e=fract(prm), R=h.x; d=puf(q,R,s); float g=puf(q-fI*R*.20,R*.93,s), t=puf(q-fI*R*.44,R*.60,s+2.);
      c=mix(fD.rgb,c,k(g)); c=mix(c,vec3(1.),k(t)*.62); del=1.-smoothstep(.35,.98,e); }
    else if(tip<12.5){ float u=clamp(q.y/h.y*.5+.5,0.,1.); float R=h.x*pow(u,.85)*sqrt(max(1.-pow(u,5.),0.))*1.28-w*1.15*(1.-smoothstep(0.,.22,u)); d=max(abs(q.x)-R,abs(q.y)-h.y)*.82; c=mix(fD.rgb,c,k((dot(q,vec2(-fI.x,-fI.y))-h.x*.12))); c=mix(c,vec3(1.),k(elips(q-vec2(0.,h.y*.30)-fI*h.x*.38,vec2(.20,.26)*h.x))); }
    else if(tip<13.5){ // köşeli kırıntı: iki yüzeyli
      d=-9.; for(int i=0;i<5;i++){ float f=float(i),a=f*1.2566+hs(f+prm)*.7; d=max(d,dot(q,vec2(cos(a),sin(a)))-h.x*(.52+.42*hs(f*3.+prm))); }
      float y=dot(q,vec2(.45,.89))-h.x*.10*sin(prm); c=mix(fD.rgb,c,step(0.,y)); c=mix(c,vec3(1.),k(abs(y-h.x*.16)-h.x*.05)*step(-h.x*.2,q.x)*.8); }
    else if(tip<14.5){ // minik sabun köpüğü: içi saydam, kenarı renkli, parlak
      float l=length(q); d=l-h.x; float u=q.y/h.x*.5+.5, g=smoothstep(.45,1.,l/h.x), pr=max(k(elips(q-fI*h.x*.48,vec2(.26,.20)*h.x)),k(length(q+fI*h.x*.55)-h.x*.09)); c=mix(mix(vec3(1.,.78,.94),c,smoothstep(.15,.7,u)),vec3(1.),.25+pr*.75); del=mix(.30+.60*g,1.,max(pr,1.-k(d))); }
    else if(tip<15.5){ float y=q.y/h.y, R=h.x*(1.-y*y)*(1.+.3*y); d=max(abs(q.x)-R,abs(q.y)-h.y)*.8; c=mix(fD.rgb,c,step(0.,q.x*sign(fI.x+.001))); c=mix(MU,c,smoothstep(0.,uPx,abs(q.x)-h.x*.05)*.75+.25); }
    else { float l=length(q)/h.x; float A=max(0.,1.-l*l); A*=A*al; cikis=vec4(c*A,A*.25); return; } // yumuşak ışık
    float ic=k(d), dis=w>0.?k(d-w):ic; vec3 mu=tip>10.5&&tip<11.5?mix(MU,fD.rgb*.62,.62):tip>2.5&&tip<3.5?mix(MU,c*.42,.55):tip>.5&&tip<1.5?mix(MU,vec3(.62,.30,.12),.45):tip>13.5&&tip<14.5?vec3(.20,.42,.72):MU; float A=dis*al*del; if(A<.004) discard; cikis=vec4(mix(mu,c,ic)*A,A);
  }`;
  let malz; const uPx = { value: .02 };
  function agYap(n, ad, sira) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('kose', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const veri = new Float32Array(n * ALAN), t = new THREE.InstancedInterleavedBuffer(veri, ALAN, 1); t.setUsage(THREE.DynamicDrawUsage);
    ['iA', 'iB', 'iC', 'iD'].forEach((a, i) => g.setAttribute(a, new THREE.InterleavedBufferAttribute(t, 4, i * 4))); g.instanceCount = 0;
    const m = new THREE.Mesh(g, malz); m.frustumCulled = false; m.renderOrder = sira; m.name = ad; m.visible = false; return { ag: m, veri, t, aralik: { start: 0, count: 0 } };
  }
  function yolla(b, o) { b.ag.geometry.instanceCount = o / ALAN; b.ag.visible = o > 0; if (o) { b.aralik.count = o; b.t.updateRanges.length = 0; b.t.updateRanges.push(b.aralik); b.t.needsUpdate = true; } }
  let ana, nok;

  /* ---------- görünen alan (kamera eğik ve hareketli olabilir) ---------- */
  const v3 = { a: null }, G = { x0: -8, x1: 8, y0: 0, y1: 12, w: 16, h: 12 };
  function dunyaya(nx, ny, cik) { const k = MV.ctx.kamera, v = v3.a || (v3.a = new THREE.Vector3()); v.set(nx, ny, .5).unproject(k); const p = k.position, s = -p.z / ((v.z - p.z) || -1e-6); cik.x = p.x + (v.x - p.x) * s; cik.y = p.y + (v.y - p.y) * s; return cik; }
  const ka = {}, kb = {}; function gorus() { MV.ctx.kamera.updateMatrixWorld(); dunyaya(-1, -1, ka); dunyaya(1, 1, kb); G.x0 = ka.x; G.y0 = ka.y; G.x1 = kb.x; G.y1 = kb.y; G.w = G.x1 - G.x0; G.h = G.y1 - G.y0; return G; }

  /* ---------- parçacık havuzu ---------- */
  const bos = [], canli = [];
  function Zerre() { this.sifirla(); }
  Zerre.prototype.sifirla = function () { this.zh = 0;
    this.tip = 0; this.kip = 0; this.t = 0; this.gec = 0; this.omur = 1; this.x = this.y = this.vx = this.vy = 0; this.g = 0; this.surt = 0; this.don = 0; this.vdon = 0; this.boy = .3; this.oran = 1; this.yon = false; this.taban = -99;
    this.z = ON; this.kon = .065; this.p = 0; this.a = 1; this.faz = 0; this.x0 = this.y0 = this.x1 = this.y1 = this.x2 = this.y2 = 0; this.r0 = 0; this.gir = .1; this.cik = .3; this.hizli = 0; this.olay = 0; this.izT = 0; this.n = 0; this.c = BEYAZ; this.d = KREM; return this;
  };
  for (let i = 0; i < EN_COK; i++) bos.push(new Zerre());
  const yedek = new Zerre();
  function zerre(tip, kip, x, y, omur) { const z = bos.length ? bos.pop().sifirla() : yedek.sifirla(); if (z !== yedek) canli.push(z); z.tip = tip; z.kip = kip; z.x = z.x0 = x; z.y = z.y0 = y; z.omur = omur; return z; }
  const R = MV.rasgele(4242), ara = (a, b) => a + (b - a) * R();        // kendi rastgelesi: fizik ve bölümler etkilenmez
  const gerib = u => { const k = u - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; }, cik3 = u => 1 - (1 - u) * (1 - u) * (1 - u), cik5 = u => 1 - Math.pow(1 - u, 5);
  const koyuB = new Map(), koyu = c => { let k = koyuB.get(c); if (!k) { k = [c[0] * .90, c[1] * .70, c[2] * .76 + .06]; koyuB.set(c, k); } return k; };
  koyuB.set(BEYAZ, hex('#ffeaa0')); koyuB.set(KREM, hex('#ffd76a')); koyuB.set(SARI, hex('#ffb02e'));
  const acikB = new Map(), acik = c => { let k = acikB.get(c); if (!k) { k = [c[0] * .55 + .45, c[1] * .55 + .45, c[2] * .55 + .45]; acikB.set(c, k); } return k; };

  function guncelleZerre(dt) {
    let j = 0, o = 0; const v = ana.veri;
    for (let i = 0; i < canli.length; i++) {
      const z = canli[i]; if (z.gec > 0) { z.gec -= dt; canli[j++] = z; continue; }
      z.t += dt; if (z.t >= z.omur) { if (z.olay) bitti(z); bos.push(z); continue; }
      const u = z.t / z.omur; let hx = z.boy, hy = z.boy * (z.tip >= CIZGI && z.tip !== NOKTA && z.tip !== PUF && z.tip !== KIRIK && z.tip !== ISIK ? z.oran : 1), p = z.p, a = z.a, kon = z.kon, s = 1, ters = false;
      if (z.tip === DALGA && z.n) { const a = gorus(); z.x = (a.x0 + a.x1) / 2; z.boy = a.w * .44; z.p = z.boy * .034; } if (z.t < z.gir) s = Math.max(0, gerib(z.t / z.gir)); const kal = (1 - u) / z.cik; if (kal < 1) s *= kal * (2 - kal);
      switch (z.kip) {
        case SERBEST: { const e = Math.exp(-z.surt * dt), ex = z.vx, ey = z.vy; z.vx *= e; z.vy = z.vy * e - z.g * dt; z.x += (ex + z.vx) * .5 * dt; z.y += (ey + z.vy) * .5 * dt;
          if (z.y < z.taban && z.vy < 0) { z.y = z.taban; z.vy *= -.34; z.vx *= .55; z.vdon *= .4; if (z.vy < .8) z.vy = 0; }
          if (z.yon) { const hiz = Math.hypot(z.vx, z.vy); if (hiz > .3) z.don = Math.atan2(z.vy, z.vx) - PI / 2; } else { z.don += z.vdon * dt; z.vdon *= Math.exp(-z.surt * .35 * dt); } break; }
        case KABAR: { // toz: hızla açılır, yavaşlar, kabarırken içinden delinerek dağılır
          const e = Math.exp(-z.surt * dt); z.vx *= e; z.vy = z.vy * e + z.g * dt; z.x += z.vx * dt; z.y = Math.max(z.y + z.vy * dt, z.taban); z.don += z.vdon * dt; hx = hy = z.boy * (.35 + .65 * cik5(Math.min(1, u * 2.2)) + .12 * u); p = z.p + Math.min(.985, u); s = 1 - .72 * MV.yum(.38, 1, u); hx *= s; hy *= s; break; }
        case BUYUR:
          s = 1; if (z.tip === PATLAMA) { const b = cik5(Math.min(1, u * 1.7)); hx = z.boy * (.45 + .55 * b); hy = hx * z.oran; p = u < .26 ? -.1 : MV.yum(.12, 1, u) * 1.02; kon *= Math.min(1, (1 - u) * 1.8); a *= Math.min(1, (1 - u) * 4); }
          else { const b = cik3(u); hx = hy = MV.kar(z.r0, z.boy, b); if (z.tip === DALGA && z.n) { hx = hy = z.boy * cik5(Math.min(1, u * 1.8)); a *= Math.min(1, (1 - u) * 2.6); } p = z.p * (z.tip === DALGA ? (z.n ? 1 : 1 - u * u * u) * Math.min(1, u * 6) : (1 - u * u * .7)); if (z.tip === HALKA) { a *= Math.min(1, (1 - u) * 6); hy *= z.oran; } kon *= Math.min(1, (1 - u) * 3.5); if (z.tip === DALGA) hx = hy = Math.max(hx, p * 7); }
          break;
        case UCUS: { if (z.n) { const t = yildizHedefi(z.n); z.x2 = t.x; z.y2 = t.y; } const e = u * u * (3 - 2 * u) * .55 + u * u * u * .45, f = 1 - e; z.x = f * f * z.x0 + 2 * f * e * z.x1 + e * e * z.x2; z.y = f * f * z.y0 + 2 * f * e * z.y1 + e * e * z.y2; z.don += z.vdon * dt;
          z.izT -= dt; if (z.izT < 0) { z.izT = .045; const q = zerre(R() < .5 ? PIRIL : YILDIZ, SERBEST, z.x + ara(-.12, .12), z.y + ara(-.12, .12), .5); q.boy = z.boy * .42; q.c = q.tip ? BEYAZ : z.c; q.d = koyu(q.c); q.vdon = 4; q.g = 2; q.kon = .045; q.cik = .8; q.z = z.z - .05; } break; }
        case SUZUL: { const e = Math.exp(-z.surt * dt); z.vx *= e; z.vy = -z.g + (z.vy + z.g) * e; const yerde = z.y <= z.taban, sal = yerde ? 0 : Math.sin(z.t * 2.6 + z.faz); if (yerde) { z.y = z.taban; if (z.omur - z.t > .9) z.omur = z.t + .9; z.cik = Math.max(z.cik, .1); } else { z.x += (z.vx + sal * 1.4) * dt; z.y += z.vy * dt; z.don += z.vdon * (.6 + .4 * sal) * dt; z.r0 = z.t; }
          const cv = z.hizli ? Math.cos(z.r0 * z.hizli + z.faz * 3) : 1; hx = z.boy * Math.max(.16, Math.abs(cv)); hy = z.boy * z.oran; ters = cv < 0; p = z.p === 2 ? 3 + z.r0 * 3 % IKI : z.p === 1 ? 1.8 : 0; break; }
        case YUKSEL: z.y += z.vy * dt; z.vy *= Math.exp(-1.5 * dt); z.x = z.x0 + Math.sin(z.t * 4.2 + z.faz) * .22 + z.vx * z.t; z.don = Math.sin(z.t * 4.2 + z.faz + .8) * .22; break;
        case ROKET: { const e = cik3(u); z.x = MV.kar(z.x0, z.x2, u); z.y = MV.kar(z.y0, z.y2, e); z.don += z.vdon * dt; z.izT -= dt; if (z.izT < 0) { z.izT = .05; const q = zerre(NOKTA, SERBEST, z.x + ara(-.08, .08), z.y - .3, .45); q.boy = .13; q.c = KREM; q.kon = .045; q.z = z.z - .1; q.g = 1.5; q.cik = .9; q.gir = .03; } s = Math.max(.55, 1 - u * .3) * Math.min(1, z.t / .1); break; }
        case SARMAL: { const w = z.faz + z.t * z.vdon, r = z.r0 * (1 - .35 * u); z.x = z.x0 + Math.cos(w) * r; z.y = z.y0 + (z.y2 - z.y0) * (u * .5 + cik3(u) * .5); z.z = Math.sin(w) * 1.9; z.don = w; break; } // kulenin çevresinde dönerek yükselir (önünden ve arkasından geçer)
        default: if (z.tip === ISIK) s = 1, a *= Math.min(1, z.t * 8, (1 - u) * 3);
      }
      if (z.kip !== BUYUR && z.kip !== KABAR) { hx *= s; hy *= s; kon *= Math.min(1, s * 1.4); }
      if (hx > .006 && z !== yedek) o = yaz(v, o, z.x, z.y, z.don, z.z, hx, hy, z.tip, p, ters ? z.d : z.c, a, z.d, z.tip === ISIK ? 0 : Math.min(kon, hx * .30));
      canli[j++] = z;
    }
    canli.length = j; yolla(ana, o);
  }
  function yaz(v, o, x, y, don, z, hx, hy, tip, p, c, a, d, kon) { v[o] = x; v[o + 1] = y; v[o + 2] = don; v[o + 3] = z; v[o + 4] = hx; v[o + 5] = hy; v[o + 6] = tip; v[o + 7] = p; v[o + 8] = c[0]; v[o + 9] = c[1]; v[o + 10] = c[2]; v[o + 11] = a; v[o + 12] = d[0]; v[o + 13] = d[1]; v[o + 14] = d[2]; v[o + 15] = kon; return o + ALAN; }
  function bitti(z) {
    if (z.olay === 1) { MV.olay('yildizVardi', { n: z.n }); E.halka(z.x, z.y, 1.1, SARI, { omur: .4, kalin: .08, r0: .3, z: z.z }); for (let i = 0; i < 5; i++) { const a = i / 5 * IKI + .3, q = zerre(PIRIL, SERBEST, z.x, z.y, .45); q.vx = Math.cos(a) * 3.4; q.vy = Math.sin(a) * 3.4; q.surt = 4; q.boy = .3; q.c = BEYAZ; q.d = koyu(BEYAZ); q.vdon = 3; q.cik = .6; q.z = z.z; } }
    else if (z.olay === 2) ac(z.x2, z.y2, z.c, 1);
  }

  /* ---------- yapı taşları ---------- */
  const BOS = {}, E = MV.efekt = { RENK, yildizYeri: null, gorus };
  E.patla = function (x, y, r, s) { s = s || BOS; const z = zerre(PATLAMA, BUYUR, x, y, s.omur || .34); z.boy = r; z.oran = s.oran || .86; z.don = s.aci || 0; z.c = s.c || KREM; z.d = s.d || SARI; z.kon = Math.min(.11, r * .06); z.z = s.z === undefined ? ORTA : s.z; z.gec = s.gec || 0; return z; };
  E.halka = function (x, y, r, c, s) { s = s || BOS; const z = zerre(HALKA, BUYUR, x, y, s.omur || .5); z.boy = r; z.r0 = s.r0 === undefined ? r * .35 : s.r0; z.p = s.kalin || .14; z.oran = s.oran || 1; z.don = s.aci || 0; z.c = c || BEYAZ; z.d = s.d || koyu(z.c); z.kon = .06; z.z = s.z === undefined ? ORTA - .02 : s.z; z.gec = s.gec || 0; return z; };
  E.dalga = function (x, y, r, s) { s = s || BOS; const z = zerre(DALGA, BUYUR, x, y, s.omur || 1); z.boy = r; z.r0 = .4; z.p = s.bant || r * .026; z.kon = s.yumusak ? 0 : .06; z.n = s.yumusak ? 1 : 0; z.a = s.yumusak ? .62 : 1; z.z = s.z === undefined ? ARKA : s.z; z.gec = s.gec || 0; return z; };
  E.isik = function (x, y, r, c, a, omur, z0) { const z = zerre(ISIK, SABIT, x, y, omur || .5); z.boy = r; z.c = c; z.a = a || .5; z.kon = 0; z.z = z0 === undefined ? ORTA - .06 : z0; return z; };
  E.yildiz = function (x, y, n, s) {
    s = s || BOS; const A = s.aci === undefined ? R() * IKI : s.aci, yay = s.yay || IKI, P = s.renk || ALTIN;
    for (let i = 0; i < n; i++) {
      const a = A + (yay === IKI ? i / n * IKI : (n > 1 ? i / (n - 1) - .5 : 0) * yay) + ara(-.16, .16), h = (s.hiz || 8) * ara(.7, 1.15), pr = R() < (s.piril === undefined ? .4 : s.piril), z = zerre(pr ? PIRIL : YILDIZ, SERBEST, x + Math.cos(a) * (s.r0 || 0), y + Math.sin(a) * (s.r0 || 0), (s.omur || .8) * ara(.85, 1.15));
      z.vx = Math.cos(a) * h; z.vy = Math.sin(a) * h; z.surt = s.surt || 3; z.g = s.g === undefined ? 6 : s.g; z.boy = (s.boy || .3) * ara(.75, 1.2) * (pr ? 1.35 : 1); z.don = R() * IKI; z.vdon = ara(3, 7) * (R() < .5 ? -1 : 1); z.c = pr ? (R() < .6 ? BEYAZ : KREM) : P[i % P.length]; z.d = koyu(z.c);
      z.kon = Math.min(.06, z.boy * (pr ? .13 : .18)); z.z = s.z === undefined ? (i % 3 === 2 ? ON : ARKA) : s.z; z.gec = s.gec || 0; z.cik = s.cik || .5; z.taban = s.taban === undefined ? z.boy * .8 : s.taban;
    }
  };
  /* toz bulutları: c açık, d gölge rengi. aci/yay: dağıldığı yön */
  E.toz = function (x, y, n, s) {
    s = s || BOS; const A = s.aci === undefined ? PI / 2 : s.aci, yay = s.yay || IKI;
    for (let i = 0; i < n; i++) { const a = A + ((i + .5) / n - .5) * yay + ara(-.2, .2), h = (s.hiz || 4) * ara(.45, 1.1), z = zerre(PUF, KABAR, x + Math.cos(a) * (s.r0 || .2) + ara(-1, 1) * (s.en || 0), y + Math.sin(a) * (s.r0 || .2) + ara(-1, 1) * (s.boyu || 0), (s.omur || .75) * ara(.8, 1.25));
      z.vx = Math.cos(a) * h; z.vy = Math.sin(a) * h; z.surt = 4.2; z.g = 1.1; z.boy = (s.boy || .5) * ara(.65, 1.2); z.don = R() * IKI; z.vdon = ara(-.8, .8); z.p = 1 + (R() * 40 | 0); z.c = s.c || TOZ[0]; z.d = s.d || TOZ[1]; z.kon = Math.min(.05, z.boy * .11); z.z = s.z === undefined ? ARKA + .1 * (i % 3) : s.z; z.taban = z.boy * .35; z.gec = (s.gec || 0) + (s.yayil || 0) * R(); }
  };
  E.damla = function (x, y, n, s) { s = s || BOS; const A = s.aci === undefined ? PI / 2 : s.aci, yay = s.yay || IKI; for (let i = 0; i < n; i++) { const a = A + ((i + .5) / n - .5) * yay + ara(-.2, .2), h = (s.hiz || 8) * ara(.5, 1.15), z = zerre(DAMLA, SERBEST, x + Math.cos(a) * (s.r0 || .3), y + Math.sin(a) * (s.r0 || .3), (s.omur || .8) * ara(.8, 1.2)); z.vx = Math.cos(a) * h; z.vy = Math.sin(a) * h; z.g = 13; z.surt = .8; z.yon = true; z.boy = (s.boy || .17) * ara(.7, 1.3); z.oran = 1.75; z.c = s.c || BALON; z.d = s.d || koyu(z.c); z.kon = .05; z.cik = .35; z.taban = .15; } };
  E.kirik = function (x, y, n, s) { s = s || BOS; const A = s.aci === undefined ? PI / 2 : s.aci, yay = s.yay || IKI; for (let i = 0; i < n; i++) { const a = A + ((i + .5) / n - .5) * yay + ara(-.25, .25), h = (s.hiz || 8) * ara(.4, 1.15), z = zerre(KIRIK, SERBEST, x + Math.cos(a) * .3 + ara(-1, 1) * (s.en || 0), y + Math.sin(a) * .3 + ara(-1, 1) * (s.boyu || 0), (s.omur || .9) * ara(.75, 1.2)); z.vx = Math.cos(a) * h; z.vy = Math.sin(a) * h; z.g = 16; z.surt = .7; z.boy = (s.boy || .17) * ara(.6, 1.35); z.p = R() * 40 | 0; z.don = R() * IKI; z.vdon = ara(-9, 9); z.c = s.c || BEYAZ; z.d = s.d || koyu(z.c); z.kon = .04; z.cik = .3; z.taban = z.boy * .6; z.z = i % 3 === 2 ? ON : ARKA; } };
  /* hız çizgileri: merkezden dışa (r0'dan başlar) */
  E.cizgi = function (x, y, n, s) { s = s || BOS; const A = s.aci === undefined ? R() * IKI : s.aci, yay = s.yay || IKI; for (let i = 0; i < n; i++) { const a = A + (yay === IKI ? i / n : (i + .5) / n - .5) * yay + ara(-.1, .1), z = zerre(CIZGI, SERBEST, x + Math.cos(a) * s.r0, y + Math.sin(a) * s.r0, (s.omur || .3) * ara(.8, 1.2)); z.vx = Math.cos(a) * (s.hiz || 11); z.vy = Math.sin(a) * (s.hiz || 11); z.surt = 7; z.boy = (s.boy || .1) * ara(.8, 1.2); z.oran = (s.uzun || 6) * ara(.7, 1.25); z.don = a - PI / 2; z.c = s.c || BEYAZ; z.d = z.c; z.kon = .035; z.gir = .05; z.cik = .7; z.z = s.z === undefined ? ARKA : s.z; } };
  E.kalp = function (x, y, c, s, gec) { const z = zerre(KALP, YUKSEL, x, y, 1.3); z.boy = .38 * (s || 1); z.vy = 2.6; z.vx = ara(-.35, .35); z.faz = R() * IKI; z.c = c || PEMBE; z.d = koyu(z.c); z.kon = .055; z.gir = .18; z.cik = .28; z.gec = gec || 0; z.z = ARKA + .3; return z; };
  const olcek = () => MV.kis(G.h / 15, .62, 1.15);                     // kutlama parçaları ekranda hep aynı irilikte
  function kagit(x, y, vx, vy, i) {
    const k = [0, 1, 0, 2, 0, 3, 0, 1][i & 7], z = zerre(k === 3 ? YILDIZ : KAGIT, SUZUL, x, y, ara(4.2, 6)); z.vx = vx; z.vy = vy; z.surt = 1.4; z.g = ara(2.6, 4.2); z.boy = (k === 3 ? .24 : k === 2 ? .13 : k ? .12 : ara(.12, .16)) * olcek(); z.oran = k === 2 ? 2.3 : k ? 1 : ara(1.25, 1.6); z.don = R() * IKI; z.vdon = ara(-2.4, 2.4);
    z.hizli = k > 1 ? 0 : ara(3.2, 5.6); z.p = k; z.faz = R() * IKI; z.c = RENK[i % 7]; z.d = k === 3 ? koyu(z.c) : acik(z.c); z.kon = .032 * olcek(); z.z = SON; z.cik = .1; z.taban = ara(.08, .2); return z;
  }
  E.konfeti = function (x, y, n, guc, aci, yay) { aci = aci === undefined ? PI / 2 : aci; yay = yay || .7; guc = guc || 22; for (let i = 0; i < n; i++) { const a = aci + ara(-yay, yay) * .5, h = guc * (.25 + .9 * Math.sqrt(R())); kagit(x + ara(-.1, .1), y, Math.cos(a) * h, Math.sin(a) * h, i).gec = i * .022; } };
  function ac(x, y, c, b) { // havai fişek: ince ışınlar, uçlarında küçük yıldızlar, aralarında minik noktalar
    b = (b || 1) * olcek(); const n = 9, A = R() * IKI, c2 = acik(c); E.isik(x, y, 3.6 * b, c, .30, .6, SON - .1); { const z = zerre(PIRIL, SABIT, x, y, .42); z.boy = .85 * b; z.c = BEYAZ; z.d = c2; z.kon = .035; z.z = SON; z.gir = .1; z.cik = .7; z.vdon = 0; }
    E.cizgi(x, y, n, { aci: A, r0: .5 * b, hiz: 12 * b, boy: .075 * b, uzun: 9, omur: .55, c: c2, z: SON });
    for (let i = 0; i < n * 2; i++) { const uc = i % 2 === 0, a = A + i / (n * 2) * IKI, h = (uc ? 11.5 : 7.2) * b, z = zerre(uc ? YILDIZ : NOKTA, SERBEST, x, y, uc ? 1.25 : .95); z.vx = Math.cos(a) * h; z.vy = Math.sin(a) * h; z.surt = 3.3; z.g = 1.5; z.boy = (uc ? .25 : .095) * b; z.don = a - PI / 2; z.vdon = uc ? 1.4 : 0; z.c = uc ? c : KREM; z.d = koyu(z.c); z.kon = uc ? .042 : .028; z.z = SON; z.gir = .12; z.cik = .55; }
  }
  E.havai = function (x, y, c) { const z = zerre(PIRIL, ROKET, x + ara(-2.5, 2.5), Math.max(gorus().y0, 0) + .5, .9); z.x2 = x; z.y2 = y; z.boy = .32 * olcek(); z.c = c || RENK[R() * 7 | 0]; z.d = koyu(z.c); z.vdon = 5; z.z = SON; z.kon = .045; z.olay = 2; z.cik = .01; };
  const ALTIN = [SARI, KREM, SARI], hedB = {};
  function yildizHedefi(n) { const w = MV.en || innerWidth, h = MV.boy || innerHeight, p = E.yildizYeri && E.yildizYeri(n); return p ? dunyaya(p.px / w * 2 - 1, 1 - p.py / h * 2, hedB) : dunyaya(-.12 + .12 * (n - 1), 1 - ((MV.guvenli.ustPx || 36) + 40) / h * 2, hedB); }

  /* ---------- malzemeler: vuruşun tadı ---------- */
  const TOZ = [hex('#fff3dc'), hex('#dcb9a8')], cift = (a, b) => [hex(a), hex(b)];
  const MALZ = {
    tahta: { toz: cift('#ffe9c4', '#d9a077'), pat: cift('#fff0b8', '#ffb347'), kir: cift('#f0b36b', '#b8743f') }, buz: { toz: cift('#f4fdff', '#a9d8f5'), pat: cift('#e6fbff', '#7fdcff'), kir: cift('#d8f8ff', '#74c8f2') },
    tas: { toz: cift('#eee6f2', '#ab9cc0'), pat: cift('#fff3cf', '#ffc75a'), kir: cift('#c9bfd8', '#8d7fa6') }, jole: { toz: null, pat: cift('#ffe3f4', '#ff86c4'), damla: cift('#ff9fd2', '#e85aa6') },
    bulut: { toz: cift('#ffffff', '#cdd0f7'), pat: cift('#ffffff', '#cfe4ff') }, balon: { toz: null, pat: cift('#fff2b0', '#ff8a7a'), damla: null }, zemin: { toz: TOZ, pat: cift('#fff6c2', '#ffd83a') }
  };
  const YERTOZ = { cayir: cift('#f4ffd6', '#b3cf86'), kumsal: cift('#fff0cd', '#e2ba86'), kar: cift('#ffffff', '#b9d6f5'), seker: cift('#fff0f8', '#f3b3d6'), orman: cift('#d5e6ff', '#8593cf'), gok: cift('#ffffff', '#d3caf7'), oyuncak: cift('#fff0d4', '#e0b286'), deniz: cift('#fff3d2', '#d8c08c'), dino: cift('#fbeecb', '#c9b07c'), uzay: cift('#f1ecff', '#a79fd6'), lunapark: cift('#f6ffd8', '#b9d08e'), masal: cift('#fff2fb', '#d9b8ea') };
  const mal = m => MALZ[m] || MALZ.zemin;

  /* ---------- uçuş izi: gökkuşağı şeridi (tek ağ) + soluk nokta izi ---------- */
  const SN = 56, iz = { n: 0, x: new Float32Array(SN), y: new Float32Array(SN), t: new Float32Array(SN), kes: new Uint8Array(SN), son: -9, taze: 0, izT: 0 }; let serit;
  const IZN = 60, eski = { n: 0, p: new Float32Array(IZN * 2), a: 0, hedef: 0 }, yeni = { n: 0, p: new Float32Array(IZN * 2), lx: 0, ly: 0 };
  function seritKur() {
    const g = new THREE.BufferGeometry(), a = (ad, n) => { const b = new THREE.BufferAttribute(new Float32Array(SN * 2 * n), n); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, b); return b; }; a('position', 3); a('yan', 3); const I = []; for (let i = 0; i < SN - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I); g.setDrawRange(0, 0);
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uPx },
      vertexShader: 'in vec3 yan; out vec3 vY; void main(){ vY=yan; gl_Position=projectionMatrix*viewMatrix*vec4(position.xy,0.,1.); vec4 q=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position.z=q.z/q.w*gl_Position.w; }',
      fragmentShader: `precision highp float; in vec3 vY; out vec4 cikis; uniform float uPx; const vec3 MU=vec3(43.,21.,64.)/255.;
      vec3 gok(float i){ return i<.5?vec3(1.,.40,.50):i<1.5?vec3(1.,.70,.32):i<2.5?vec3(1.,.90,.38):i<3.5?vec3(.52,.90,.48):i<4.5?vec3(.38,.80,1.):vec3(.76,.54,1.); }
      void main(){ float w=vY.y, e=vY.x, d=abs(e)-w, ink=min(.065,w*.45); float A=clamp(.5-(d-ink)/uPx,0.,1.); if(A<.01||w<.01) discard; float b=clamp((1.-(e/w*.5+.5))*6.,0.,5.999), i=floor(b); vec3 c=mix(gok(i),gok(min(i+1.,5.)),clamp((fract(b)-1.)*w/3./uPx+.5,0.,1.)); c=mix(c,vec3(1.),.16+.5*clamp(.5-(abs(e+w*.0)-w*.07)/uPx,0.,1.)*0.);
        c=mix(MU,c,clamp(.5-d/uPx,0.,1.)); cikis=vec4(c*A,A); }` });
    serit = new THREE.Mesh(g, m); serit.frustumCulled = false; serit.renderOrder = 28; serit.name = 'serit'; serit.visible = false; return serit;
  }
  E.izle = function (x, y) {
    const t = MV.zaman.t; iz.son = t; let kop = 0; if (iz.n) { const i = iz.n - 1, dx = x - iz.x[i], dy = y - iz.y[i], u = dx * dx + dy * dy; if (iz.kir || u > 12) kop = 1; else if (u < .06) return; } iz.kir = 0;
    if (iz.n === SN) { iz.x.copyWithin(0, 1); iz.y.copyWithin(0, 1); iz.t.copyWithin(0, 1); iz.kes.copyWithin(0, 1); iz.n--; } const i = iz.n++; iz.x[i] = x; iz.y[i] = y; iz.t[i] = t; iz.kes[i] = kop;
    if (!yeni.n || Math.hypot(x - yeni.lx, y - yeni.ly) > 1.05) { if (yeni.n < IZN) { yeni.p[yeni.n * 2] = x; yeni.p[yeni.n * 2 + 1] = y; yeni.n++; } yeni.lx = x; yeni.ly = y; }
    if (t - iz.izT > .085 || t < iz.izT) { iz.izT = t; const z = zerre(R() < .45 ? PIRIL : YILDIZ, SERBEST, x - .4 + ara(-.3, .3), y + ara(-.5, .5), ara(.55, .9)); z.vx = ara(-1, 1); z.vy = ara(-.6, 1); z.g = 2.4; z.boy = ara(.16, .27); z.vdon = ara(-5, 5); z.c = z.tip ? BEYAZ : SARI; z.d = koyu(z.c); z.kon = .05; z.z = -.4; z.cik = .7; }
  };
  function seritGuncelle() {
    const t = MV.zaman.t, OM = .62; let b = 0; while (b < iz.n && (t - iz.t[b] > OM || iz.t[b] > t + .01)) b++; if (b) { iz.x.copyWithin(0, b); iz.y.copyWithin(0, b); iz.t.copyWithin(0, b); iz.kes.copyWithin(0, b); iz.n -= b; }
    const n = iz.n; if (n < 3) { serit.visible = false; return; } const g = serit.geometry, P = g.attributes.position.array, Y = g.attributes.yan.array; let nx = 0, ny = 1;
    for (let i = 0; i < n; i++) {
      const k0 = i && !iz.kes[i] ? i - 1 : i, k1 = i < n - 1 && !iz.kes[i + 1] ? i + 1 : i; let dx = iz.x[k1] - iz.x[k0], dy = iz.y[k1] - iz.y[k0]; const l = Math.hypot(dx, dy); if (l > 1e-4) { nx = -dy / l; ny = dx / l; if (nx * .0 + ny < 0 && Math.abs(ny) > .2) { nx = -nx; ny = -ny; } }
      const u = 1 - (t - iz.t[i]) / OM, w = iz.kes[i] || iz.kes[i + 1] && i < n - 1 || i === 0 ? 0 : .56 * Math.pow(Math.max(u, 0), .8), y = w + (w > 0 ? .12 : 0);
      for (let s = -1; s < 2; s += 2) { const j = (i * 2 + (s > 0 ? 1 : 0)) * 3; P[j] = iz.x[i] + nx * y * s; P[j + 1] = iz.y[i] + ny * y * s; P[j + 2] = -.55; Y[j] = y * s; Y[j + 1] = w; Y[j + 2] = u; }
    }
    g.attributes.position.needsUpdate = g.attributes.yan.needsUpdate = true; g.setDrawRange(0, (n - 1) * 6); serit.visible = true;
  }
  /* ---------- noktalar: nişan (ilk %35), son atışın soluk izi, örnek yay, zayıf yer parıltısı ---------- */
  let nisan = null, ornek = null, pr = null, nisA = 0; E.nisan = p => { nisan = p && p.length > 1 ? p : null; }; E.ornek = p => { ornek = p && p.length > 1 ? p : null; };
  E.parilti = (x, y) => { pr = x === null || x === undefined ? null : { x, y, t: 0, b: 0 }; };
  function yayda(o, yol, oran, ara_, kay, f) { // yol boyunca eşit aralıklı noktalar
    let L = 0; for (let i = 1; i < yol.length; i++) L += Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]); const son = L * oran; let s = kay, g = 0;
    for (let i = 1; i < yol.length && s < son; i++) { const a = yol[i - 1], b = yol[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; while (s <= g + l && s < son && o < (NOK - 2) * ALAN) { const k = (s - g) / l; o = f(o, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, s / son); s += ara_; } g += l; } return o;
  }
  const nisNok = (o, x, y, u) => { const b = .235 * (1 - .55 * u) * Math.min(1, (1 - u) * 5, u * 14 + .25) * nisA; return b < .02 ? o : yaz(nok.veri, o, x, y, 0, ON, b, b, NOKTA, 0, BEYAZ, 1, NISG, .06); }, NISG = hex('#ffd9ec');
  const ornNok = (o, x, y, u) => { const b = .20 * Math.min(1, u * 12, (1 - u) * 8); return b < .02 ? o : yaz(nok.veri, o, x, y, MV.zaman.t * .8, ON, b * 1.25, b * 1.25, YILDIZ, 0, SARI, .62, koyu(SARI), .05); };
  function noktaGuncelle(dt) {
    const t = MV.zaman.gercek, v = nok.veri; let o = 0; eski.a = MV.yak(eski.a, eski.hedef, 6, dt);
    if (eski.a > .02) for (let i = 1; i < eski.n; i++) { const b = i % 2 ? .13 : .095; o = yaz(v, o, eski.p[i * 2], eski.p[i * 2 + 1], 0, ARKA + .2, b, b, NOKTA, 0, BEYAZ, .52 * eski.a, NISG, .04); }
    nisA = MV.yak(nisA, nisan ? 1 : 0, 16, dt); if (nisan) o = yayda(o, nisan, .35, .82, .35 + t * 1.1 % .82, nisNok); if (ornek) o = yayda(o, ornek, 1, 1.1, t * 1.6 % 1.1, ornNok); yolla(nok, o);
    if (pr) { pr.t -= dt; if (pr.t <= 0) { pr.t = .55; E.halka(pr.x, pr.y, 1.25, SARI, { omur: 1, kalin: .07, r0: .5, z: ON }); for (let i = 0; i < 2; i++) { const z = zerre(PIRIL, SABIT, pr.x + ara(-.9, .9), pr.y + ara(-.8, .8), ara(.8, 1.1)); z.boy = ara(.3, .5); z.gir = .35; z.cik = .5; z.c = BEYAZ; z.d = koyu(BEYAZ); z.gec = i * .22; } } }
  }
  function izSakla() { if (yeni.n > 3) { eski.p.set(yeni.p); eski.n = yeni.n; eski.a = 0; } yeni.n = 0; }

  /* ---------- olaylar ---------- */
  let duz = null, cekGuc = .7, biyom = 'cayir', dunya = 1, sonCarp = -9, sonSid = 0, no = 0; const kule = { x0: 12, x1: 20, y1: 8 };
  MV.on('bolum', v => { E.temizle(); biyom = v.biyom || biyom; dunya = v.dunya || dunya; eski.n = 0; yeni.n = 0; eski.a = eski.hedef = 0; pr = ornek = nisan = null; MALZ.zemin.toz = YERTOZ[biyom] || TOZ; duz = v.veri && v.veri.duzenek; const B = v.veri && v.veri.blok; if (B && B.length) { kule.x0 = 1e9; kule.x1 = -1e9; kule.y1 = 2; B.forEach(b => { const w = (b.w || 1) / 2; kule.x0 = Math.min(kule.x0, b.x - w); kule.x1 = Math.max(kule.x1, b.x + w); kule.y1 = Math.max(kule.y1, b.y + (b.h || 1) / 2); }); } });
  MV.on('cek', v => { cekGuc = v.guc === undefined ? cekGuc : v.guc; eski.hedef = 1; });
  MV.on('birak', v => {
    nisan = null; eski.hedef = 0; yeni.n = 0; iz.n = 0; const x = v.x === undefined ? 0 : v.x, y = v.y === undefined ? 3 : v.y, a = Math.atan2(v.vy || .5, v.vx || 1), g = cekGuc, T = MALZ.zemin.toz;
    E.halka(x + Math.cos(a) * .9, y + Math.sin(a) * .9, 1.5 + 1.1 * g, KREM, { aci: a, omur: .36, kalin: .06, oran: 1, z: ARKA + .3 });
    E.patla(x, y, 1.1 + .9 * g, { c: KREM, d: PEMBE, aci: a, omur: .3, z: ARKA + .2 });
    E.cizgi(x, y, 4 + (g * 3 | 0), { aci: a, yay: 1.5, r0: 1.3, hiz: 9 + 9 * g, uzun: 8, boy: .07, omur: .34 }); E.yildiz(x, y, 3 + (g * 4 | 0), { aci: a + PI, yay: 2.6, hiz: 5 + 4 * g, boy: .27, g: 9, renk: ALTIN, piril: .35 });
    E.toz(x - .3, .3, 4, { aci: PI / 2, yay: 2.9, hiz: 3 + 3 * g, boy: .36, c: T[0], d: T[1], en: .5 });
  });
  MV.on('tepe', v => { for (let i = 0; i < 3; i++) { const z = zerre(PIRIL, SABIT, v.x + ara(-1.1, 1.1), v.y + ara(.5, 1.5), .6); z.boy = ara(.28, .42); z.gir = .2; z.cik = .5; z.gec = i * .08; z.c = BEYAZ; z.d = koyu(BEYAZ); z.z = ARKA + .5; } });
  MV.on('carp', v => {
    const s = MV.kis(v.siddet === undefined ? .5 : v.siddet, 0, 1), M = mal(v.malzeme), t = MV.zaman.gercek, ucan = v.tur === undefined || v.tur === 'piril'; if (s < .06) return; if (t >= sonCarp && t - sonCarp < (ucan ? .07 : .10) && s <= sonSid + .15) return; sonCarp = t; sonSid = s;
    const x = v.x, y = v.y, T = M.toz; if (!ucan) { if (s < .2) return; if (T) E.toz(x, y, 1 + (s * 2 | 0), { hiz: 2 + 3 * s, boy: .22 + .2 * s, c: T[0], d: T[1] }); else E.damla(x, y, 2 + (s * 3 | 0), { hiz: 5, boy: .13, c: v.malzeme === 'jole' ? M.damla[0] : RENK[(R() * 7) | 0] }); return; }
    const b = 1.2 + 2.0 * s; if (s > .16) { E.patla(x, y, b, { c: M.pat[0], d: M.pat[1], aci: ara(-.4, .4), omur: .28 + .16 * s, z: ARKA }); const z = zerre(PIRIL, SABIT, x, y, .17); z.boy = .5 + .5 * s; z.c = BEYAZ; z.d = KREM; z.kon = .035; z.don = ara(-.3, .3); z.gir = .05; z.cik = .7; z.z = ARKA + .1; }
    if (T) E.toz(x, y, 2 + (s * 4 | 0), { hiz: 4 + 6 * s, boy: .28 + .26 * s, c: T[0], d: T[1], omur: .55 + .3 * s, r0: .5 + .6 * s });
    if (s > .25) E.yildiz(x, y, 1 + (s * 3 | 0), { z: ARKA, hiz: 7 + 8 * s, boy: .24 + .08 * s, r0: b * .5, piril: .3, omur: .7 + .3 * s });
    if (s > .4) E.cizgi(x, y, 6 + (s * 3 | 0), { r0: b * .8, hiz: 9 + 9 * s, boy: .06 + .03 * s, uzun: 8, c: KREM }); if (s > .75) E.halka(x, y, b * 1.25, KREM, { kalin: .06, omur: .3, r0: b * .6, z: ARKA + .1 });
    if (M.kir) E.kirik(x, y, 1 + (s * 4 | 0), { hiz: 6 + 7 * s, boy: .12, c: M.kir[0], d: M.kir[1] }); if (v.malzeme === 'jole') E.damla(x, y, 4 + (s * 6 | 0), { hiz: 5 + 7 * s, c: M.damla[0], d: M.damla[1], boy: .17 });
  });
  MV.on('kir', v => {
    const M = mal(v.malzeme), w = (v.w || 1) * .5, h = (v.h || 1) * .5, ca = Math.abs(Math.cos(v.aci || 0)), sa = Math.abs(Math.sin(v.aci || 0)), en = w * ca + h * sa, by = w * sa + h * ca, r = Math.min(2.6, .7 + Math.max(en, by) * .8), T = M.toz, yer = Math.min(8, 3 + (en * by * 1.6 | 0));
    E.patla(v.x, v.y, r, { c: M.pat[0], d: M.pat[1], oran: MV.kis(by / en, .6, 1.25), omur: .32, z: ARKA }); if (T) E.toz(v.x, v.y, Math.min(yer, 5), { hiz: 3.8, boy: .36, en: en * .7, boyu: by * .7, c: T[0], d: T[1], omur: .85 });
    if (v.malzeme === 'buz') { for (let i = 0; i < 6; i++) { const z = zerre(PIRIL, SERBEST, v.x + ara(-en, en), v.y + ara(-by, by), ara(.6, 1)); z.vy = ara(0, 2); z.g = 2; z.boy = ara(.24, .46); z.gir = .12; z.cik = .6; z.c = BEYAZ; z.d = M.pat[1]; z.gec = i * .035; } }
    else if (v.malzeme === 'jole') E.damla(v.x, v.y, 10, { hiz: 10, c: M.damla[0], d: M.damla[1], r0: r * .3, boy: .2 }); else if (v.malzeme === 'balon') { E.cizgi(v.x, v.y, 9, { r0: r * .6, hiz: 13, uzun: 5, boy: .1 }); E.yildiz(v.x, v.y, 5, { hiz: 8, boy: .26, renk: RENK }); }
    else E.yildiz(v.x, v.y, 2, { z: ARKA, hiz: 7, boy: .26 }); if (M.kir) E.kirik(v.x, v.y, 3, { hiz: 7, boy: .11, en: en * .6, boyu: by * .6, c: M.kir[0], d: M.kir[1] });
  });
  const ziplaH = []; // zıplama halkası yalnız Pırıl sekince, aynı anda en çok iki, ince ve saydam: çöküşte kimseyi örtmez
  MV.on('zipla', v => { for (let i = ziplaH.length; i--;) if (!canli.includes(ziplaH[i]) || ziplaH[i].zh !== 1) ziplaH.splice(i, 1); if (v.piril && ziplaH.length < 2) { const z = E.halka(v.x, v.y, 1.7, SARI, { oran: .34, omur: .4, kalin: .045, z: ARKA + .2 }); z.a = .5; z.kon = .025; z.zh = 1; ziplaH.push(z); } E.cizgi(v.x, v.y, 5, { aci: PI / 2, yay: 1.5, r0: 1.1, hiz: 13, uzun: 7, boy: .1 }); E.yildiz(v.x, v.y + .3, v.piril ? 5 : 2, { z: ARKA, aci: PI / 2, yay: 2.2, hiz: 10, boy: .28, renk: [SARI, PEMBE, RENK[4]] }); });
  MV.on('portal', v => { iz.kir = 1; if (v.x2 !== undefined) { E.dalga(v.x2, v.y2, 2.7, { omur: .6, bant: .075, z: ON - .3 }); E.yildiz(v.x2, v.y2, 8, { hiz: 9, boy: .27, renk: RENK, r0: .9, g: 1 }); } E.dalga(v.x, v.y, 2.7, { omur: .6, bant: .075, z: ON - .3 }); E.yildiz(v.x, v.y, 10, { hiz: 9, boy: .27, renk: RENK, r0: .9, g: 1 }); E.isik(v.x, v.y, 3.4, KREM, .5, .5); });
  MV.on('dugme', v => { const D = MV.duzenek, d = duz && duz[v.duzenek], c = D && (d || v.renk !== undefined) ? RENK[[0, 4, 2, 3, 6, 1][D.renkNo(d || v)]] : SARI; E.halka(v.x, v.y, 2.6, c, { omur: .6, kalin: .09, z: ARKA + .2 }); E.halka(v.x, v.y, 1.7, BEYAZ, { omur: .5, kalin: .06, gec: .09, z: ARKA + .2, d: c }); E.yildiz(v.x, v.y, 9, { hiz: 9, boy: .3, renk: [SARI, c, KREM], r0: .5, z: ARKA }); });
  MV.on('kopar', v => { E.patla(v.x, v.y, 1.1, { omur: .28 }); E.toz(v.x, v.y, 3, { hiz: 3, boy: .3, c: MALZ.tahta.toz[0], d: MALZ.tahta.toz[1] }); E.yildiz(v.x, v.y, 3, { z: ARKA, hiz: 6, boy: .24 }); });
  MV.on('ruzgar', v => { for (let i = 0; i < 4; i++) { const z = zerre(YAPRAK, SUZUL, v.x + ara(-.7, .7), v.y + ara(-.7, .7), 1.6); z.boy = .15; z.oran = 2; z.vx = ara(2, 6); z.vy = ara(0, 3); z.surt = 1; z.g = 1.5; z.vdon = ara(-5, 5); z.faz = R() * 6; z.c = i % 2 ? RENK[3] : RENK[2]; z.d = koyu(z.c); z.kon = .045; z.taban = .1; } });
  /* ek düzenekler (31–60): kısa, küçük süsler; asıl görünüş gor7…gor12'de */
  MV.on('duzenek', v => {
    const x = v.x, y = v.y, T = MALZ.zemin.toz; switch (v.ne) {
      case 'calis': E.toz(x - 1.4, .4, 4, { aci: PI * .8, yay: 1.2, hiz: 5, boy: .34, c: T[0], d: T[1] }); E.cizgi(x, y, 5, { aci: PI, yay: 1.1, r0: 1.7, hiz: 9, uzun: 7, boy: .07 }); break;
      case 'firlat': E.halka(x, y, 1.7, SARI, { oran: .4, omur: .4, kalin: .06, z: ARKA + .2 }); E.cizgi(x, y, 6, { aci: PI / 2, yay: 1.3, r0: 1, hiz: 14, uzun: 8, boy: .09 }); E.yildiz(x, y, 5, { aci: PI / 2, yay: 2, hiz: 10, boy: .28, z: ARKA }); break;
      case 'gir': E.halka(x, y, 2, BALON, { omur: .45, kalin: .06, z: ARKA + .2 }); break;
      case 'patla': E.patla(x, y, 1.8, { c: BEYAZ, d: BALON, oran: 1, omur: .28, z: ARKA + .2 }); E.damla(x, y, 7, { hiz: 7, r0: 1.1, boy: .15 }); break;
      case 'yut': E.halka(x, y, 1.7, BALON, { omur: .4, kalin: .06, z: ARKA + .2 }); break;
      case 'puskur': E.damla(x, y + .4, 14, { aci: PI / 2, yay: 1.3, hiz: 13, boy: .2 }); E.halka(x, y + .3, 1.6, BALON, { oran: .4, omur: .4, kalin: .07, z: ARKA + .2 }); break;
      case 'fokur': E.damla(x, y, 4, { aci: PI / 2, yay: 1.4, hiz: 5, boy: .13 }); break;
      case 'fiskir': E.damla(x, y + .4, 12, { aci: PI / 2, yay: 1, hiz: 14, boy: .2 }); E.toz(x, .4, 5, { aci: PI / 2, yay: 2.8, hiz: 5, boy: .4, c: BEYAZ, d: BALON }); break;
      case 'cek': E.yildiz(x, y, 4, { hiz: 4, boy: .22, z: ARKA, g: 0 }); break;
      case 'vur': E.patla(x, y, 1.2, { omur: .28, z: ARKA }); E.yildiz(x, y, 3, { z: ARKA, aci: PI / 2, yay: 2, hiz: 7, boy: .24 }); break;
      case 'can': E.halka(x, y, 3, SARI, { omur: .7, kalin: .08, z: ARKA + .2 }); E.halka(x, y, 2, BEYAZ, { gec: .14, omur: .6, kalin: .06, z: ARKA + .2 }); E.yildiz(x, y, 12, { hiz: 10, boy: .32, renk: RENK, z: ARKA }); break;
      case 'buyu': E.halka(x, y, 2.6, RENK[6], { omur: .55, kalin: .08, z: ARKA + .2 }); E.yildiz(x, y, 10, { hiz: 8, boy: .28, renk: [SARI, PEMBE, RENK[6]], r0: 1, z: ARKA, g: 1 }); break;
      case 'sihir': E.halka(x, y, 2.4, SARI, { omur: .55, kalin: .08, z: ARKA + .2 }); E.yildiz(x, y, 10, { hiz: 9, boy: .28, renk: [SARI, PEMBE, RENK[4]], z: ARKA });
    }
  });
  const varan = []; // [kalan sn, n]
  MV.on('yildiz', v => {
    const x = v.x, y = v.y; E.isik(x, y, 2.8, SARI, .30, .5, ARKA); E.patla(x, y, 1.6, { c: KREM, d: SARI, oran: 1, omur: .34, z: ARKA }); E.halka(x, y, 2.1, SARI, { omur: .5, kalin: .07, z: ARKA + .1 }); E.yildiz(x, y, 7, { z: ARKA, hiz: 9.5, boy: .3, renk: [SARI, KREM, RENK[1]], r0: .6, g: 5, piril: .45, omur: .95 });
    if (MV.arayuz && MV.arayuz.yildizUcar) { varan.push([.62, v.n || 1]); return; } // kazanılan yıldızı göstergesine arayüz uçurur (0,62 sn); burada yalnız varış haberi (ses) kalır
    const n = MV.kis(v.n || 1, 1, 3), t = yildizHedefi(n), z = zerre(YILDIZ, UCUS, x, y, .85); z.n = n; z.x2 = t.x; z.y2 = t.y; z.x1 = x + (t.x - x) * .1 + (R() < .5 ? -2 : 2); z.y1 = y + 3.2; z.boy = .55; z.c = SARI; z.d = koyu(SARI); z.vdon = 8; z.kon = .08; z.gec = .1; z.gir = .16; z.cik = .12; z.z = ON + .5; z.olay = 1;
  });
  MV.on('pop', v => {
    const x = v.x, y = v.y, r = .95; E.patla(x, y, 1.6, { c: BEYAZ, d: BALON, oran: 1, omur: .28, z: ARKA + .2 }); E.halka(x, y, 2.0, BALON, { omur: .4, kalin: .06, r0: r, d: PEMBE, z: ARKA + .3 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * IKI + ara(-.2, .2), h = ara(3.4, 7), z = zerre(ZAR, SERBEST, x + Math.cos(a) * r, y + Math.sin(a) * r, ara(.6, 1.15)); z.vx = Math.cos(a) * h; z.vy = Math.sin(a) * h; z.surt = 3.6; z.g = -1.6; z.boy = i % 3 ? ara(.09, .15) : ara(.18, .25); z.c = BALON; z.d = BEYAZ; z.kon = .028; z.gir = .06; z.cik = .22; z.z = i % 3 === 1 ? ON : ARKA + .3; }
    E.yildiz(x, y, 4, { hiz: 6.5, boy: .22, piril: .5, r0: 1.1, z: ARKA + .3 }); E.kalp(x + 1.5, y + .7, PEMBE, .75, .25);
  });
  MV.on('indi', v => { const y = v.y === undefined ? 0 : v.y, T = MALZ.zemin.toz; E.toz(v.x, y + .2, 3, { aci: PI / 2, yay: 2.9, hiz: 3, boy: .24, c: T[0], d: T[1], omur: .55 }); E.kalp(v.x, y + 2.3, PEMBE, .8, .1); E.yildiz(v.x, y + 1.2, 3, { z: ARKA, hiz: 5, boy: .22, r0: .8 }); });
  const kapat = () => { izSakla(); eski.hedef = 1; };
  MV.on('siradaki', kapat);
  MV.on('tekrar', v => { // kule kendini yeniden kurar: yıldızlar kulenin çevresinde döne döne yükselir
    kapat(); if (!(v && v.x1 > v.x0)) v = kule; const cx = (v.x0 + v.x1) / 2, r = Math.min(7, (v.x1 - v.x0) / 2 + 1.3), y1 = Math.min(v.y1 || 8, 16) + 1, T = MALZ.zemin.toz;
    E.toz(cx, .4, 8, { aci: PI / 2, yay: 3, hiz: 6, boy: .42, en: r * .8, c: T[0], d: T[1] }); E.halka(cx, .4, r * 1.3, SARI, { oran: .22, omur: .8, kalin: .08, z: ON });
    for (let i = 0; i < 40; i++) { const k = i >> 1, pr = k % 2 === 1, z = zerre(pr ? PIRIL : YILDIZ, SARMAL, cx, .3, 1.15); z.r0 = r; z.faz = (i & 1) * PI; z.vdon = 6.2; z.y2 = y1; z.gec = k * .032; z.boy = (pr ? .40 : .32) * (1 - k * .018); z.c = pr ? BEYAZ : k % 4 ? SARI : RENK[k % 7]; z.d = koyu(z.c); z.kon = .062; z.gir = .15; z.cik = .3; }
    E.halka(cx, y1 * .5, Math.max(r, y1 * .5) * 1.25, KREM, { gec: 1.35, omur: .55, kalin: .09, z: ARKA, d: SARI }); E.yildiz(cx, y1 * .55, 10, { gec: 1.38, hiz: 13, r0: r * .6, boy: .32, g: 4 });
  });
  MV.on('kurtuldu', v => {
    pr = ornek = null; const uc = v && v.yildiz >= 3;
    sonra(.25, () => { const a = gorus(); E.dalga((a.x0 + a.x1) / 2, Math.max(a.y0, 0), a.w * .44, { omur: 3.4, z: SON - .2, yumusak: 1 }); });
    sonra(.85, () => yanlar(uc ? 17 : 12));
    for (let i = 0; i < 4; i++) sonra(.9 + i * .3, () => { const a = gorus(), z = E.kalp(a.x0 + a.w * [.16, .84, .30, .70][i], a.y0 + a.h * [.50, .52, .58, .57][i], [PEMBE, RENK[1], RENK[6], PEMBE][i], .8 * olcek()); z.z = SON; });
    if (uc) for (let i = 0; i < 3; i++) havSira.push({ t: 1 + i * .45, u: [.14, .86, .5][i], h: [.70, .72, .88][i], c: [2, 4, 6][i] });
  });
  /* büyük kutlama: iki yandan konfeti, konfeti yağmuru, sıralı havai fişek */
  const havSira = [], isler = [], sonra = (t, f) => isler.push({ t, f });
  function yanlar(n) { const a = gorus(), y = Math.max(a.y0, 0) + a.h * .12, g = Math.min(30, 9 + a.h * .85); E.konfeti(a.x0 - .2, y, n, g, 1.08, .6); E.konfeti(a.x1 + .2, y, n, g, PI - 1.08, .6); }
  let senT = -1, senS = 0, senI = 0, senTop = 0, yagT = 0, yagI = 0;
  E.senlik = function (sn) { senT = 0; senS = sn || 7; senI = 0; senTop = 0; yagT = 0; };
  MV.on('dunyaBitti', v => { E.senlik(v && v.dunya >= 12 ? 12 : 7); const a = gorus(); E.dalga((a.x0 + a.x1) / 2, Math.max(a.y0, 0), a.w * .44, { omur: 4, z: SON - .2, gec: .2, yumusak: 1 }); });
  function senlikGuncelle(dt) {
    for (let i = isler.length - 1; i >= 0; i--) { const h = isler[i]; h.t -= dt; if (h.t <= 0) { isler.splice(i, 1); h.f(); } }
    for (let i = havSira.length - 1; i >= 0; i--) { const h = havSira[i]; h.t -= dt; if (h.t <= 0) { const a = gorus(); E.havai(a.x0 + a.w * h.u, a.y0 + a.h * h.h, RENK[h.c]); havSira.splice(i, 1); } }
    if (senT < 0) return; senT += dt; if (senT > senS) { senT = -1; return; } const a = gorus();
    if (senT < senS - 1.5) { yagT -= dt; if (yagT <= 0) { yagT = .17; kagit(ara(a.x0, a.x1), a.y1 + .5, ara(-1, 1), -2, yagI++); } }
    if (senTop < 2 && senT > [.05, 2.8][senTop]) { senTop++; yanlar(12); }
    if (senT > .5 + senI * .8 && senT < senS - 1.3) { E.havai(a.x0 + a.w * [.24, .76, .5, .14, .86, .38, .64][senI % 7], a.y0 + a.h * [.78, .74, .84, .66, .68, .82, .76][senI % 7], RENK[[0, 4, 2, 6, 3, 1, 5][senI % 7]]); senI++; }
  }
  E.temizle = function () { for (let i = 0; i < canli.length; i++) { const z = canli[i]; z.omur = Math.min(z.omur, z.t + .3); z.olay = 0; if (z.gec > 0) { z.gec = 0; z.omur = .001; } } senT = -1; havSira.length = isler.length = varan.length = 0; iz.n = 0; pr = null; };
  MV.on('menu', E.temizle); MV.on('harita', E.temizle); E.sayi = () => canli.length;

  MV.ekle({
    ad: 'efekt', sira: 60,
    kur(c) { malz = new THREE.ShaderMaterial({ vertexShader: TEPE, fragmentShader: BOYA, glslVersion: THREE.GLSL3, uniforms: { uPx }, transparent: true, premultipliedAlpha: true, depthWrite: false }); ana = agYap(EN_COK, 'efekt', 30); nok = agYap(NOK, 'nokta', 29); c.sahne.add(nok.ag, seritKur(), ana.ag); },
    guncelle(dt) {
      const k = MV.ctx.kamera, g = MV.ctx.dtGercek, d = MV.durum.mod === 'durdu' ? 0 : dt + (g - dt) * .45; // ağır çekimde efekt biraz daha hızlı akar: vuruş donuk durmaz
      uPx.value = 2 * Math.tan(k.fov * PI / 360) * Math.max(1, k.position.z) / ((MV.boy || innerHeight) * MV.ctx.cizici.getPixelRatio()) / (k.zoom || 1);
      for (let i = varan.length; i--;) if ((varan[i][0] -= d ? g : 0) <= 0) MV.olay('yildizVardi', { n: varan.splice(i, 1)[0][1] });
      senlikGuncelle(d); guncelleZerre(d); seritGuncelle(); noktaGuncelle(d);
    }
  });
})();
