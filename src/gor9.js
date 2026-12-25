/* Dino dünyasının düzenek görünüşleri: gayzer (renkli mineral ağızlı köpüklü ılık su) ve kaydirak (uyuyan uzun boyunlu dinozor). Yalnız görünüş; fizik duz9.js. Dil: duzenek.js. Sahibi: gor9.
   Dinozorun gövdesi yay boyunca süpürülür: kayılan yüz tam v.r yarıçapında, dolgunluk dışa doğru. Nefes, kıkırdama ve kuyruk şekil anahtarıdır; her düzenek 3 çizim çağrısı (cisim + çizgi + saydam levha). */
(function () {
  'use strict';
  const Q = MV.duzenek; if (!Q) return; const { YAP, sakla, M, ID, birles, cisim } = Q, AZ = !MV.pc, PI = Math.PI, IKI = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), kis = MV.kis, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  Object.assign(Q.OLCU, { gayzer: { w: 2.4, h: 9, y: 0 }, kaydirak: { r: 4, a0: -90, a1: 0, kal: .6 } });
  const levha = () => sakla('gor9L', () => new THREE.PlaneGeometry(1, 1));
  /* saydam levha: vU dünya birimi (uO köşe, uS boy) */
  const saydam = (u, govde) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Object.assign({ uO: { value: new THREE.Vector2() }, uS: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 } }, u), vertexShader: 'varying vec2 vU; uniform vec2 uO,uS; void main(){ vU=uO+uv*uS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform float uT; float hs(float n){ return fract(sin(n*91.7)*437.58); } float mn(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
    ${govde}` });
  const koyLevha = (o, m, x0, y0, w, h) => { o.scale.set(w, h, 1); o.position.x = x0 + w / 2; o.position.y = y0 + h / 2; m.uniforms.uO.value.set(x0, y0); m.uniforms.uS.value.set(w, h); };

  /* ---------- GAYZER ---------- */
  function agizGeo() { // birim: su genişliği 1 (yarıçap .5), boy .30; basamaklı mineral taraçalar
    const N = [[.80, -.02], [.80, .035], [.775, .065], [.70, .07], [.685, .125], [.66, .15], [.60, .155], [.585, .215], [.565, .262], [.52, .285], [.475, .275], [.45, .235], [.44, .17], [.001, .165]], k = AZ ? 40 : 64, g = new THREE.LatheGeometry(new THREE.SplineCurve(N.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(AZ ? 40 : 60).map(p => new THREE.Vector2(Math.max(p.x, 1e-4), p.y)), k), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), e = yum(.42, .8, r) * (.045 * Math.sin(a * 5 + 1) + .03 * Math.sin(a * 9 + 2.2)); p.setX(i, x * (1 + e)); p.setZ(i, z * (1 + e)); p.setY(i, p.getY(i) * (1 + .10 * Math.sin(a * 4 + .6) * yum(.4, .55, r))); }
    g.computeVertexNormals(); { const n = g.attributes.normal, s = p.count / (k + 1); for (let i = 0; i < s; i++) { const b = k * s + i, v = V(n.getX(i) + n.getX(b), n.getY(i) + n.getY(b), n.getZ(i) + n.getZ(b)).normalize(); n.setXYZ(i, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
    const L = [[0, g]]; for (const [a, r, b] of [[.5, .80, .10], [1.02, .86, .065], [2.45, .82, .11], [2.0, .90, .06], [3.5, .8, .09], [5.9, .82, .08]]) { const t = new THREE.SphereGeometry(1, 14, 10), q = t.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) * (1 + .12 * Math.sin(q.getX(i) * 4 + a))); t.computeVertexNormals(); L.push([1, t, M(Math.cos(a) * r, b * .4, Math.sin(a) * r, 0, a, 0, b * 1.2, b * .85, b)]); }
    return birles(L);
  }
  const SU = `uniform float uG,uF; uniform vec2 uB; float say(float d,float p){ return clamp(.5-d/p,0.,1.); }
    void main(){ float px=length(vec2(dFdx(vU.x),dFdy(vU.y)))*.75+1e-5, W=uB.x*.5, H=uB.y*uG, x=vU.x, y=vU.y; vec4 S=vec4(0.);
      { float yo=uB.y*.30+1.6; float d=9.,ic=9.; for(int i=0;i<5;i++){ float f=float(i), z=uT*(.20+.10*uF)+f*.2+hs(f)*.07, u=fract(z), n=floor(z); vec2 c=vec2(sin(u*4.+f*2.+n)*W*.35*(.3+u),.1+u*yo); float r=W*(.16+.24*u)*smoothstep(0.,.12,u)*(1.-smoothstep(.70,1.,u)); vec2 q=vU-c; float e=min(length(q)-r,min(length(q-vec2(r*.75,-r*.35))-r*.62,length(q+vec2(r*.8,r*.25))-r*.55)); if(r>.03) d=min(d,e); }
        float A=say(d,px), k=say(d+.05,px); S=vec4(mix(vec3(.48,.44,.74),mix(vec3(.86,.89,1.),vec3(1.),smoothstep(.0,.22,-d)),k),A*mix(.55,.82,k)*(1.-smoothstep(.02,.25,uG))); }
      if(uG>.01){ float t=clamp(y/max(H,.01),0.,1.), dal=sin(y*2.3-uT*13.)*.045+sin(y*4.1-uT*19.+1.)*.025; float hw=W*(.80+.12*t+.10*exp(-y*1.6)); float d=max(abs(x+dal*.6)-hw-dal,y-H); // gövde
        float kp=9.; for(int i=0;i<9;i++){ float f=float(i), s=(f-4.)/4., b=sin(uT*(6.+hs(f)*3.)+f*2.); float K=min(W,1.35), r=K*(.40+.12*hs(f+3.))*min(1.,uG*2.5); vec2 c=vec2(s*W*1.12,H+K*(.34*(1.-s*s)-.22*s*s)+b*W*.10); kp=mn(kp,length(vU-c)-r,W*.16); } // tepede köpük tacı
        for(int i=0;i<8;i++){ float f=float(i), u=fract(uT*.95+f/8.+hs(f)*.1), yn=mod(f,2.)<.5?-1.:1.; vec2 c=vec2(yn*W*(1.0+.28*u),H-u*u*uB.y*.62-W*.1); float r=W*.36*(1.-u*.85)*min(1.,uG*2.); if(c.y>.2) kp=mn(kp,length((vU-c)*vec2(1.,.8))-r,W*.22); } // yanlardan dökülen köpük
        for(int i=0;i<5;i++){ float f=float(i), s=(f-2.)/2.; vec2 c=vec2(s*W*.95,.06+.10*sin(uT*9.+f*2.)); kp=min(kp,length(vU-c)-W*(.26+.06*sin(uT*11.+f*3.))*min(1.,uG*3.)); } // dipte köpük
        float dm=9.; for(int i=0;i<8;i++){ float f=float(i), z=uT*1.15+f/8., u=fract(z), n=floor(z), yn=mod(f,2.)<.5?-1.:1.; vec2 c=vec2(yn*W*(.5+u*(1.1+.8*hs(f+n))),H+W*.4+u*(2.8+hs(f+n*3.))-u*u*5.2); vec2 q=vU-c; dm=min(dm,length(q)-(.13+.13*hs(f+n+2.))*(1.-u*.45)*step(.3,uG)); }
        float ser=x+dal*1.4; vec3 c=mix(vec3(.10,.50,.88),vec3(.24,.78,.96),smoothstep(-hw,hw*.3,-ser)); // akan şeritler
        for(int i=0;i<5;i++){ float f=float(i), xx=(f-2.)/2.2*hw+.05*sin(y*1.7+f), L=fract(y*.17-uT*(1.5+.4*hs(f))+hs(f+5.)); float ka=W*(.06+.05*hs(f+1.))*sin(3.14159*clamp(L/.62,0.,1.)); c=mix(c,mod(f,2.)<.5?vec3(.90,1.,1.):vec3(.50,.90,1.),say(abs(ser-xx)-ka,px)*.9*step(L,.62)); }
        c=mix(c,vec3(.80,.97,1.),say(hw-abs(ser)-W*.10,px)*.7);
        float sk=min(d,min(kp,dm)), A=say(sk,px); vec3 kc=mix(vec3(.74,.84,.99),vec3(1.),say(kp+W*.13-.10*W*sin(x*3.+1.),px*2.)); 
        c=mix(c,vec3(.17,.33,.66),say(abs(kp)-.030,px)*step(d,0.)*.75); c=mix(c,kc,say(kp,px)); c=mix(c,vec3(.80,.97,1.),say(dm+.045,px)*(1.-say(kp,px))*(1.-say(d,px)));
        float ici=say(sk+.065,px); c=mix(vec3(.17,.09,.32),c,ici); float a2=A*mix(.95,mix(.93,.99,say(kp,px)),ici); S=vec4(mix(S.rgb,c,a2),max(S.a*(1.-a2),a2)); }
      if(S.a<.01||y<0.) discard; gl_FragColor=S; }`;
  YAP.gayzer = () => {
    const uK = { value: 0 }, uZ = { value: 0 }, m = MV.boya({ isl: .35, u: { uK, uZ }, desen: `${ID} float r=length(p.xz), an=atan(p.z,p.x), rr=r+.018*sin(an*7.+1.)+.012*sin(an*13.)+.02*(gr(p.xz*9.)-.5), g1=gr(p.xz*14.+p.y*9.);
      if(id>.5){ c=mix(R(214.,176.,190.),R(166.,126.,164.),ks(.55,gr(p.xy*16.+p.z*7.))); c=mix(c,R(140.,206.,96.),ks(.62,vNo.y+.25*(g1-.5))); isl=.1; }
      else { c=R(236.,170.,140.); c=mix(c,R(206.,128.,128.),ks(.56,g1)*.55); c=mix(R(255.,140.,74.),c,ks(.715,rr)); c=mix(R(255.,196.,66.),c,ks(.665,rr)); c=mix(R(255.,234.,130.),c,ks(.605,rr)); c=mix(R(150.,226.,120.),c,ks(.565,rr)); c=mix(R(72.,206.,184.),c,ks(.515,rr)); c=mix(c,c*.80,(1.-ks(.10,abs(fract(p.y*17.+g1*.35)-.5)))*ks(.55,r)*.5);
        if(r<.452&&p.y<.235){ float w=sin(r*46.-uZ*7.)*.5+.5; c=mix(R(20.,120.,196.),R(84.,220.,236.),smoothstep(.05,.44,r)); c=mix(c,R(210.,252.,255.),ks(.80,w)*.6); isl=.9;
          for(int i=0;i<6;i++){ float f=float(i),z=uZ*(.55+uK*1.7)+f*.37,n=floor(z),u=fract(z); vec2 q=p.xz-vec2(sin(f*2.4+n*1.7),cos(f*3.1+n*2.3))*.30; float R0=(.03+.07*u)*(1.+uK*.5), l=length(q); c=mix(c,vec3(1.),(1.-ks(.012,abs(l-R0)))*(1.-u*u)); } } }` });
    const g = new THREE.Group(), o = cisim(sakla('agizG', agizGeo), m, 7), uG = { value: 0 }, uF = { value: 0 }, uB = { value: new THREE.Vector2(2.4, 9) }, sm = saydam({ uG, uF, uB }, SU + '\n'), su = new THREE.Mesh(levha(), sm); sm.fragmentShader = sm.fragmentShader.replace(/gl_FragColor=S; }$/m, 'gl_FragColor=vec4(pow(S.rgb,vec3(2.2)),S.a);\n#include <colorspace_fragment>\n}'); su.renderOrder = 3; su.position.z = -.55; g.add(o, su);
    let W = 2.4, G = 0, hz = 0, F = 0, vz = 0, faz = 0, dur = 0;
    return { grup: g, sifirla(v) { W = v.w; g.position.set(v.x || 0, v.y || 0, 0); G = hz = F = vz = dur = 0; faz = (v.x || 0) * .7; uB.value.set(v.w * .94, v.h); koyLevha(su, sm, -v.w * 1.5, 0, v.w * 3, v.h + 3.2); su.position.y += .30; }, vur(e) { const ne = e && e.ne; if (ne === 'fokur') vz = 1.2; else if (ne === 'fiskir') vz = -2.2; },
      guncelle(dt, t, d) { dur = d ? d.durum || 0 : 0; const hed = dur === 2 ? Math.max(.5, d.guc === undefined ? 1 : d.guc) : 0, n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { hz += ((hed - G) * (hed ? 230 : 60) - hz * (hed ? 19 : 14)) * h; G = Math.max(0, G + hz * h); vz += (-300 * F - 11 * vz) * h; F += vz * h; }
        const kb = dur === 1 ? 1 : dur === 2 ? .5 : 0; uK.value = MV.yak(uK.value, kb, 9, dt); uF.value = uK.value; uZ.value += dt * (1 + uK.value); sm.uniforms.uT.value = t + faz; uG.value = G; const s = kis(F, -.2, .2) + uK.value * (dur === 1 ? .05 + .025 * Math.sin(t * 38) : .012 * Math.sin(t * 30)) + .006 * Math.sin(t * 2 + faz); o.scale.set(W * (1 - s * .35), 1.85 * (1 + s), W * .9 * (1 - s * .35)); } };
  };

  /* ---------- KAYDIRAK: uyuyan uzun boyunlu dinozor ---------- */
  const RAD = PI / 180;
  function olcu(v) { // u: 0 kuyruk ucu … 1 başın dibi; yay kısmı ua..ub
    const bas = v.bas !== undefined ? +v.bas : Math.sin(v.a1 * RAD) >= Math.sin(v.a0 * RAD) ? 1 : 0, A = (bas ? v.a0 : v.a1) * RAD, B = (bas ? v.a1 : v.a0) * RAD, yon = Math.sign(B - A) || 1, L = Math.abs(B - A) * v.r, kal = Math.max(v.kal || .6, .95), KU = 2.0, BO = .75, T = KU + L + BO;
    return { bas, A, B, yon, L, kal, KU, BO, T, ua: KU / T, ub: (KU + L) / T };
  }
  function dinoGeo(v) {
    const q = olcu(v), { A, B, yon, L, kal, KU, BO, T } = q, r = v.r, Y = v.y || 0, yer = V(), n = AZ ? 56 : 90, k = AZ ? 18 : 28;
    /* s: kuyruk ucundan yol → kayılan yüz üstündeki nokta, dışa bakan yön, teğet */
    const kes = s => { const d = s - KU; let a, x, y, e = 0; if (d < 0) { a = A; e = -d; } else if (d > L) { a = B; e = d - L; } else a = A + yon * d / r; const c = Math.cos(a), w = Math.sin(a), tx = -w * yon, ty = c * yon, sg = d < 0 ? -1 : d > L ? 1 : 0, dis = d < 0 ? .10 * e * e : .42 * e * e; x = c * (r + dis) + tx * sg * e; y = w * (r + dis) + ty * sg * e; return { x, y, nx: c, ny: w, tx, ty, a }; };
    const govU = KU + Math.min(L * .38, 3); // gövdenin en dolgun yeri
    const kalin = s => { const d = s - KU, ku = Math.pow(kis(s / KU, 0, 1), .8), go = Math.exp(-Math.pow((s - govU) / Math.min(2.1, L * .28 + .5), 2)); let t = kal * (.95 + .10 * yum(T - 1.2, T, s)) * (d < 0 ? .16 + .84 * ku : d > L ? 1 - .5 * Math.pow((d - L) / BO, 2) : 1) + go * 1.45; const e = kes(s); if (e.ny < -.05) { const en = (-(Y) - e.y) / e.ny; if (en > 0) t = Math.min(t, Math.max(en, kal * .3)); } return Math.max(t, .16); };
    const enZ = s => { const go = Math.exp(-Math.pow((s - govU) / Math.min(2.3, L * .3 + .5), 2)), ku = kis(s / KU, 0, 1); return (.16 + .52 * Math.pow(ku, .8)) * (1 - .42 * yum(T - BO * 1.1, T, s)) + go * .75; };
    const merkez = t => { const e = kes(t * T), h = kalin(t * T) / 2; let x = e.x + e.nx * h, y = e.y + e.ny * h; const al = -Y + h * Math.abs(e.ny); if (y < al) y = al; return V(x, y, 0); };
    const govde = MV.supur(n, k, merkez, t => kalin(t * T) / 2, t => enZ(t * T), t => { const e = kes(t * T); return { x: V(e.nx, e.ny, 0), y: V(0, 0, 1) }; });
    { const u = govde.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, kis(u.getX(i), 0, 1)); }
    /* baş: yerel +x burun, +y tepe; dışa döner, hafif kameraya bakar. Kayılan yüzün içine taşmaz */
    const uc = kes(T), sagm = uc.nx >= -.05 ? 1 : -1, BB = 1.24, bx = uc.x + uc.nx * kal * .5 + uc.nx * .42, by = uc.y + uc.ny * kal * .5 + .04, KM = M(bx, by, .12, 0, sagm > 0 ? -.62 : -PI + .62, 0, BB);
    const kafa = pofuduk([[-.02, .06, 0, .60], [.62, -.16, 0, .43], [.86, -.18, 0, .36], [.02, .30, .34, .27], [.02, .30, -.34, .27], [.40, -.30, .20, .30], [.40, -.30, -.20, .30], [.98, .04, .15, .13], [.98, .04, -.15, .13], [-.25, -.22, 0, .42]], .18, 84, 56);
    const L0 = [[0, govde], [1, kafa.clone(), KM]]; for (const s of [-1, 1]) L0.push([s > 0 ? 2 : 3, new THREE.SphereGeometry(.30, AZ ? 18 : 28, AZ ? 14 : 20), KM.clone().multiply(M(.22, .24, s * .40, 0, 0, 0, 1, 1.08, .92))]);
    /* çiçek: başın tepesinde */
    for (let i = 0; i < 5; i++) { const a = i / 5 * IKI; L0.push([4, new THREE.SphereGeometry(.13, 10, 8), KM.clone().multiply(M(-.28 + Math.cos(a) * .15, .66 + Math.sin(a) * .13, .20, 0, 0, a, 1, .72, .5))]); } L0.push([5, new THREE.SphereGeometry(.10, 12, 8), KM.clone().multiply(M(-.28, .66, .27, 0, 0, 0, 1, 1, .7))]);
    /* bacaklar: gövdenin altından yere */
    for (const [ds, z] of [[-1.15, .62], [1.05, .66], [-.75, -.6], [1.45, -.55]]) { const s = kis(govU + ds * Math.min(1, L / 5), KU * .8, KU + L * .75), e = kes(s), h = kalin(s), X = e.x + e.nx * h * .55, Yg = e.y + e.ny * h * .55, bo = Yg + Y, b = .40, iy = -Y + .24; if (bo > 4.4 || e.ny > .2) continue; // ayaklar yerde yastık gibi
      const P = [V(X, Yg, z * .8), V(X + .04 * sagm, (Yg + iy) / 2, z), V(X + .10 * sagm, iy + .05, z + .08)], c = new THREE.CatmullRomCurve3(P), f = t => b * (1.02 - .16 * Math.sin(t * PI) + .06 * t); if (bo > .5) L0.push([6, MV.supur(AZ ? 8 : 12, AZ ? 12 : 16, t => c.getPoint(t), f, f, () => ({ x: V(1, 0, 0), y: V(0, 0, 1) }))]); L0.push([7, new THREE.SphereGeometry(1, 20, 14), M(X + .22 * sagm, iy, z + .10, 0, 0, 0, .58, .27, .42)]); for (const u of [-.28, .02, .32]) L0.push([8, new THREE.SphereGeometry(.10, 10, 8), M(X + (.22 + u) * sagm, iy - .10, z + .10 + .42 * Math.sqrt(1 - Math.pow(u / .58, 2)) * .92, 0, 0, 0, 1, .9, .6)]); }
    const g = birles(L0), p = g.attributes.position, nr = g.attributes.normal, N = p.count, m1 = new Float32Array(N * 3), m2 = new Float32Array(N * 3), m3 = new Float32Array(N * 3), n0 = new Float32Array(N * 3), w = V(), U0 = g.attributes.uv, mi = V(bx - uc.nx * .3, by - .55, 0);
    for (let i = 0; i < N; i++) { const id = Math.floor(U0.getX(i)); w.fromBufferAttribute(p, i); if (id === 0) { const s = U0.getY(i) * T, e = kes(s), ra = (w.x - e.x) * e.nx + (w.y - e.y) * e.ny, h = kalin(s), go = Math.exp(-Math.pow((s - govU) / 1.9, 2)), o = yum(.3, 1, ra / h); // nefes: yanlar ve karın (kayılan yüz kıpırdamaz)
          m1[i * 3 + 2] = Math.sign(w.z) * Math.min(Math.abs(w.z) * .3, .13) * go; if (e.ny > -.5) { m1[i * 3] = e.nx * o * .1 * go; m1[i * 3 + 1] = e.ny * o * .1 * go; }
          const ku = 1 - kis(s / KU, 0, 1); m3[i * 3] = e.nx * -.0; m3[i * 3 + 1] = .42 * ku * ku; }
      const bs = id >= 1 && id <= 5 ? 1 : id === 0 ? yum(T - BO * .9, T + .1, U0.getY(i) * T) * .8 : 0; if (bs) { const a = .20 * sagm, c = Math.cos(a) - 1, s = Math.sin(a), X = w.x - mi.x, Z = w.y - mi.y; m2[i * 3] = (X * c - Z * s) * bs; m2[i * 3 + 1] = (X * s + Z * c) * bs; } }
    const F = a => new THREE.Float32BufferAttribute(a, 3); g.morphTargetsRelative = true; g.morphAttributes.position = [F(m1), F(m2), F(m3)]; g.morphAttributes.normal = [F(n0), F(n0), F(n0)];
    { g.computeBoundingSphere(); g.boundingSphere.radius += 1; } const burun = V(1.16, .02, .10).applyMatrix4(KM); return { g, KI: KM.clone().invert(), burun, sagm, q };
  }
  /* pofuduk tek gövde (duzenek.js'teki gibi): topların yumuşak birleşiminin dış yüzü */
  function pofuduk(T, k, en, boy) { if (AZ) { en = Math.round(en * .65); boy = Math.round(boy * .65); } const g = new THREE.SphereGeometry(1, en, boy), p = g.attributes.position, v = V(), sd = s => { let d = 9; for (const [a, b, c, r] of T) { const e = Math.hypot(v.x * s - a, v.y * s - b, v.z * s - c) - r, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } return d; };
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let son = .3; for (let s = 0; s < 1.6; s += .04) if (sd(s) < 0) son = s; let a = son, b = son + .04; for (let q = 0; q < 10; q++) { const o = (a + b) / 2; sd(o) < 0 ? a = o : b = o; } p.setXYZ(i, v.x * a, v.y * a, v.z * a); }
    g.computeVertexNormals(); const n = g.attributes.normal, H = new Map(); for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 4e3)).join(); let s = H.get(a); if (!s) H.set(a, s = [V(), []]); s[0].add(v.fromBufferAttribute(n, i)); s[1].push(i); } H.forEach(s => { s[0].normalize(); s[1].forEach(i => n.setXYZ(i, s[0].x, s[0].y, s[0].z)); }); return g; }
  const kayAnahtar = v => [v.r, v.a0, v.a1, v.kal, v.y, v.bas].join();
  YAP.kaydirak = v => {
    const D = sakla('dinoG' + kayAnahtar(v), () => dinoGeo(v)), q = D.q, uGoz = { value: 0 }, uGul = { value: 0 }, uKI = { value: D.KI }, uUz = { value: q.T };
    const m = MV.boya({ isl: .5, yum: .05, u: { uGoz, uGul, uKI, uUz }, bas: 'const vec3 MUR=vec3(.0242,.0075,.0513);', desen: `${ID}
      vec3 ana=R(64.,176.,232.), koyu=R(58.,104.,220.), acik=R(150.,232.,250.), krem=R(255.,240.,206.), mor=R(176.,132.,246.);
      if(id<.5){ float s=b*uUz, an=a*6.28318, dc=cos(an); // dc -1: kayılan yüz, +1: karın
        float dl=.10*sin(s*2.6)+.05*sin(s*5.3+1.); float sirt=-dc+dl; c=mix(ana,koyu,ks(.12,sirt)); c=mix(c,MUR,(1.-ks(.035,abs(sirt-.12)))*.85); c=mix(c,acik,ks(.80,-dc)*.55);
        float kr=dc-.50+.05*sin(s*3.1); c=mix(c,krem,ks(0.,kr)); c=mix(c,MUR,(1.-ks(.03,abs(kr)))*.8); c=mix(c,R(232.,196.,160.),(1.-ks(.07,abs(fract(s*2.2)-.5)))*ks(.04,kr)*.7);
        float hu=floor(s/.86), le=(fract(s/.86)-.5)*.86; float br=.19+.08*hs(vec2(hu,3.)); vec2 e=vec2(le-.12*(hs(vec2(hu,1.))-.5),(dc-.20+.10*sin(hu*2.))*.62); float bn=length(e)-br; if(s>1.4){ c=mix(c,mor,1.-ks(0.,bn)); c=mix(c,MUR,(1.-ks(.028,abs(bn)))*.85); c=mix(c,R(216.,184.,255.),(1.-ks(br*.34,length(e+vec2(.05,.06))))*.8); } isl=.65; }
      else if(id<3.5){ vec3 h=(uKI*vec4(p,1.)).xyz; float yz=abs(h.z);
        if(id<1.5){ c=mix(ana,acik,smoothstep(-.35,.45,h.y+.25*h.x)); c=mix(c,koyu,ks(.60,h.y-.35*h.x+.05*sin(h.z*9.))*.9); float al=h.y+.30-.10*h.x; c=mix(krem,c,ks(0.,al)); 
          c=mix(c,R(255.,150.,176.),(1.-smoothstep(.10,.24,length(vec2((h.x-.46)*.9,h.y+.14))))*step(.12,yz)*.85);                                                   // yanak
          float my=-.245-.13*sin(clamp((h.x-.40)/.62,0.,1.)*3.14159)*(1.-uGul*.2)+.10*smoothstep(.48,.36,h.x); if(h.x>.36){ float ag=uGul*.20*sin(clamp((h.x-.40)/.80,0.,1.)*3.14159); float ust=h.y-my, alt=h.y-(my-ag); float ic=max(ust,-alt); c=mix(c,MUR,1.-ks(.026,ic)); c=mix(c,R(140.,32.,84.),(1.-ks(-.018,ic))); c=mix(c,R(255.,120.,146.),(1.-ks(-.018,ic))*(1.-ks(.45,(h.y-my+ag)/max(ag,.001)))); }
          float bd=length(vec2(h.x-1.09,(h.y-.07)*1.3))-.050; c=mix(c,MUR,(1.-ks(0.,bd))*step(.06,yz)); }
        else { vec3 gz=h-vec3(.22,.24,id<2.5?.40:-.40); gz.y/=1.08; gz.z/=.92; float sg=id<2.5?1.:-1.; vec3 u=gz/.30; vec2 e=vec2(u.x-.22,u.y); float kp=mix(-.62,1.15,uGoz)-.16*e.x*e.x*(1.-uGoz); // kapağın alt kenarı
          vec2 b0=e-vec2(.10,-.02); float ir=length(b0*vec2(1.05,.90)); c=vec3(1.); c=mix(c,R(150.,86.,40.),1.-ks(.60,ir)); c=mix(c,R(226.,150.,62.),(1.-ks(.52,length(b0-vec2(0.,-.18))))*(1.-ks(.56,ir))*.8); c=mix(c,MUR,1.-ks(.36,ir)); c=mix(c,MUR,(1.-ks(.05,abs(ir-.60)))); c=mix(c,vec3(1.),1.-ks(.20,length(b0-vec2(-.16,.24)))); c=mix(c,vec3(1.),1.-ks(.09,length(b0-vec2(.20,-.22)))); isl=0.; duz=.7;
          float kap=ks(0.,u.y-kp); if(kap>.0){ vec3 kc=mix(ana,acik,smoothstep(-.3,.9,u.y)); c=mix(c,kc,kap); duz*=1.-kap; } c=mix(c,MUR,1.-ks(.085,abs(u.y-kp)*step(-.9,u.x)));
          if(uGoz<.35&&u.y<kp-.04){ vec3 kc=mix(ana,acik,smoothstep(-.3,.9,u.y)); float ka=1.; for(int i=0;i<3;i++){ vec2 k0=vec2(-.28+.32*float(i),kp-.02), w=e-k0, y=vec2(-.10+.13*float(i),-.24); float l=clamp(dot(w,y)/dot(y,y),0.,1.); ka=min(ka,ks(.055*(1.-l*.6),length(w-y*l))); } c=mix(MUR,kc,ka); duz=0.; } } }
      else if(id<4.5){ c=mix(R(255.,130.,176.),R(255.,190.,214.),b); isl=.2; } else if(id<5.5){ c=R(255.,212.,74.); isl=.4; }
      else if(id<6.5){ c=mix(ana,koyu,.25+.35*ks(.6,gr(p.xy*2.))); isl=.4; }
      else if(id<7.5){ c=mix(ana,acik,.3); isl=.4; } else { c=krem; isl=.3; }` });
    const o = cisim(D.g, m, 7); o.children.forEach(k => { k.updateMorphTargets(); }); const I = o.children.map(k => k.morphTargetInfluences), g = new THREE.Group(), uK = { value: 0 }, uP = { value: 0 }, uE = { value: D.sagm }; 
    /* uyku balonu; gıdıklanınca patlar, küçük kalpler ve notalar yerine ışıltı saçılır */
    const sm = saydam({ uK, uP, uE }, `uniform float uK,uP,uE; float say(float d,float p){ return clamp(.5-d/p,0.,1.); } float kalp(vec2 p){ p.x=abs(p.x); p.y+=.5; if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.3536; vec2 q=p-vec2(0.,1.); float m=max(p.x+p.y,0.)*.5; return sqrt(min(dot(q,q),dot(p-m,p-m)))*sign(p.x-p.y); }
      void main(){ float px=length(vec2(dFdx(vU.x),dFdy(vU.y)))*.75+1e-5; vec2 u=vec2(vU.x*uE,vU.y); vec4 S=vec4(0.); if(uK>.02){ float r=.46*uK; vec2 q=u-vec2(r*.80,r*.35); float d=length(q)-r, A=say(d,px), ic=say(d+.05,px); vec3 c=mix(vec3(.62,.86,1.),vec3(.93,.98,1.),smoothstep(-.4,.5,(q.x-q.y)/max(r,.01))); c=mix(c,vec3(1.),say(length((q-vec2(-.36,.40)*r)*vec2(1.,1.4))-.22*r,px)); S=vec4(mix(vec3(.20,.14,.42),c,ic),A*mix(.95,.72,ic)); }
        if(uP>0.&&uP<1.){ for(int i=0;i<5;i++){ float f=float(i), z=clamp(uP*1.35-f*.08,0.,1.); vec2 c=vec2(-.35+f*.34+.16*sin(z*7.+f*2.),.75+z*(1.5+.4*hs(f))); float b=(.30+.10*hs(f+2.))*smoothstep(0.,.2,z)*(1.-smoothstep(.72,1.,z)); if(b<.02) continue; float d=kalp((u-c)/b+vec2(0.,.0))*b, A=say(d-.045,px); vec3 k=mix(vec3(.17,.09,.32),mod(f,2.)<.5?vec3(1.,.42,.62):vec3(1.,.78,.30),say(d,px)); S=vec4(mix(S.rgb,k,A),max(S.a,A)); } }
        if(S.a<.01) discard; gl_FragColor=vec4(pow(S.rgb,vec3(2.2)),S.a);
        #include <colorspace_fragment>
        }`), bl = new THREE.Mesh(levha(), sm); bl.renderOrder = 6; koyLevha(bl, sm, D.sagm > 0 ? -1.1 : -2.3, -.6, 3.4, 4); bl.position.add(D.burun); bl.position.z = D.burun.z + .1; g.add(o, bl);
    let kik = 0, faz = 0, goz = 0, yas = 9;
    return { grup: g, sifirla(v) { g.position.set(v.x || 0, v.y || 0, 0); kik = goz = 0; yas = 9; faz = (v.x || 0) * .6; uGoz.value = uGul.value = uP.value = 0; uK.value = .6; }, vur() { if (yas > .5) yas = 0; kik = Math.max(kik, 1.5); },
      guncelle(dt, t) { yas += dt; kik = Math.max(0, kik - dt); const a = kik > 0 ? 1 : 0; // önce tek göz aralanır, göz kırpar, sonra yine uykuya dalar
        goz = a ? (yas > .42 && yas < .60 ? 0 : 1) : 0; uGoz.value = MV.yak(uGoz.value, goz, goz ? 16 : a ? 45 : 22, dt); uGul.value = MV.yak(uGul.value, a, a ? 14 : 3.5, dt); const n = .5 + .5 * Math.sin(t * 1.7 + faz), G = uGul.value; uK.value = MV.yak(uK.value, G > .1 ? 0 : .45 + .55 * n, G > .1 ? 30 : 3, dt); uP.value = kis(yas / 1.7, 0, 1);
        const h1 = n * (1 - G) + G * (.6 + .6 * Math.sin(t * 27)), h2 = G * (.75 + .30 * Math.sin(t * 24)) + (1 - G) * (n - .5) * .16, h3 = G * (.6 + .6 * Math.sin(t * 17)) + (1 - G) * .10 * (1 + Math.sin(t * .8 + faz)); for (const i of I) { i[0] = h1; i[1] = h2; i[2] = h3; } } };
  };
  YAP.kaydirak.anahtar = kayAnahtar;
})();
