/* Deniz altı düzeneklerinin görünüşü: `kabarcik` (sedefli asansör kabarcığı + yükselen ok baloncukları) ve `balina` (gülen, su püskürten balina). Yalnız görünüş; fizik duz8.js'te. Sahibi: gor8. */
(function () {
  'use strict';
  const DZ = MV.duzenek; if (!DZ) return; const { YAP, cisim, sakla, OLCU } = DZ, AZ = !MV.pc, PI = Math.PI, kis = MV.kis;
  OLCU.kabarcik = { r: 1.5, yuk: 6 }; OLCU.balina = { w: 6, h: 3.6, a: 80, guc: 18 };
  function Yay(k, s) { this.x = 0; this.v = 0; this.k = k; this.s = s; } Yay.prototype.git = function (dt) { let n = Math.ceil(dt / .008); const h = dt / (n || 1); while (n-- > 0) { this.v += (-this.k * this.x - this.s * this.v) * h; this.x += this.v * h; } return this.x; };
  const CS = '\n#include <colorspace_fragment>\n}', DUZLEM = () => sakla('duzlem', () => new THREE.PlaneGeometry(1, 1));

  /* ---------- KABARCIK ---------- */
  const GK = 'float k(float d,float p){ return clamp(.5-d/p,0.,1.); } vec3 gk(float h){ return .5+.5*cos(6.28318*(h+vec3(0.,.33,.67))); }';
  const kabGeo = () => { const g = new THREE.BufferGeometry(), P = [], K = [], I = []; for (const [z, k] of [[-.66, 0], [.72, 1]]) { const b = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x * 1.6, y * 1.6, z); K.push(k); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('kat', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeBoundingSphere(); return g; };
  /* sedefli zar: arka yüz soluk iç, ön yüz kalın sedef halka + iri parıltı; uP>0 patlama: halka açılıp damlalara ayrılır */
  const kabMal = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uV: { value: 0 }, uP: { value: 0 }, uD: { value: 0 } },
    vertexShader: 'attribute float kat; varying vec2 vU; varying float vK; void main(){ vU=position.xy; vK=kat; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,0.,1.); vec4 q=projectionMatrix*modelViewMatrix*vec4(0.,0.,position.z,1.); gl_Position.z=q.z/q.w*gl_Position.w; }',
    fragmentShader: `varying vec2 vU; varying float vK; uniform float uT,uV,uP,uD; ${GK}
    void main(){ vec2 q=vU; float an=atan(q.y,q.x), R0=1.+(.014+uV*.05)*sin(an*3.+uT*1.9)+(.010+uV*.035)*sin(an*5.-uT*2.6), l=length(q)/R0, px=fwidth(length(q))+1e-4; const vec3 MU=vec3(.075,.045,.26);
      if(uP>0.){ if(vK<.5) discard; float u=uP, d=9.; for(int i=0;i<14;i++){ float f=float(i), a=f*.4488+.22*sin(f*5.), h=.95+u*(.42+.16*sin(f*3.7)); float r=(.135+.055*sin(f*2.3))*(1.-u*u); d=min(d,length(q-vec2(cos(a),sin(a)-u*u*.18)*h)-r); }
        float hal=abs(length(q)-(1.+u*.42))-.055*(1.-u)*smoothstep(-.3,.3,sin(an*7.)+.5-u*2.); d=min(d,hal); float ic=k(d,px), dis=k(d-.028,px); if(dis<.01) discard; gl_FragColor=vec4(mix(MU,mix(vec3(1.),gk(an*.159+.1),.28),ic),dis*(1.-smoothstep(.75,1.,u))); }
      else if(vK<.5){ float A=k(l-1.,px); if(A<.01) discard; float s=smoothstep(-.9,.9,q.x-q.y); gl_FragColor=vec4(mix(vec3(.50,.88,1.),vec3(.98,.74,.98),s),A*.34); }
      else { float ic=k(l-1.,px), dis=k(l-1.05,px); if(dis<.01) discard;
        float ak=an*.3183+l*.8+.10*sin(q.x*4.+uT*.8)+.10*sin(q.y*3.3-uT*.6)+uT*.045, m=.5+.5*sin(ak*6.28318); vec3 sed=mix(vec3(1.,.70,.84),vec3(.62,.96,.96),smoothstep(.25,.75,m)); sed=mix(sed,vec3(1.,.94,.72),smoothstep(.72,.95,.5+.5*sin(ak*6.28318+2.1))*.8); // sedef: pembe, nane, krem kuşaklar
        float fr=smoothstep(.42,1.,l), hl=smoothstep(.775-px,.775+px,l+.025*sin(an*4.+uT)); vec3 c=mix(sed*sed,sed,.45); float A=mix(.10+fr*.50,.92,hl);
        float ince=k(abs(l-.80-.02*sin(an*3.-uT))-.014,px); c=mix(c,vec3(1.),ince*.8); A=max(A,ince*.75);
        c=mix(c,c*vec3(.70,.60,.90),hl*smoothstep(.15,.9,dot(q,vec2(.5,-.86)))*.65);                                       // alt sağ gölge
        vec2 e=q-vec2(-.52,.56); e=vec2(e.x*.707+e.y*.707,-e.x*.707+e.y*.707); e.y+=e.x*e.x*.72; float pr=max(k(length(e/vec2(.33,.105))-1.,px*5.),k(length(q-vec2(-.80,.13))-.066,px)); c=mix(c,vec3(1.),pr); A=max(A,pr*.96);
        float pr2=k(length(q-vec2(.55,-.60))-.075,px); c=mix(c,vec3(1.),pr2); A=max(A,pr2*.85);
        if(uD<.99){ for(int i=0;i<3;i++){ float z=fract(uT*.42+float(i)/3.), y=-.62+z*1.20; vec2 w=vec2(abs(q.x),q.y-y); float g=(1.-uD)*smoothstep(0.,.18,z)*(1.-smoothstep(.78,1.,z)), d=length(w)-.105; d=min(d,length(w-vec2(.20,-.15))-.082); d=min(d,length(w-vec2(.36,-.31))-.060); float a=k(d,px)*g, b=k(d-.022,px)*g; c=mix(c,MU,b*(1.-A)); A=max(A,b*.80); c=mix(c,vec3(1.),a); A=max(A,a*.95); } } // içinde yükselen baloncuk oku
        c=mix(MU,c,ic); A=mix(.95,A,ic); gl_FragColor=vec4(c,A*dis); }${CS}` });
  /* yol: yukarı kayan küçük baloncuk okları, tepede kesik baloncuk halkası, sonra sağa kıvrılan birkaç baloncuk. Yerel: (0,0) kabarcığın başlangıcı */
  const yolMal = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uB: { value: new THREE.Vector4(1, 1, 0, 0) }, uY: { value: 6 }, uR: { value: 1.5 }, uK: { value: 0 }, uG: { value: 1 }, uH: { value: 0 } },
    vertexShader: 'varying vec2 vU; uniform vec4 uB; void main(){ vU=uB.zw+position.xy*uB.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(vU,-.9,1.); }',
    fragmentShader: `varying vec2 vU; uniform float uT,uY,uR,uK,uG,uH; ${GK} float D,P,E; void b(vec2 q,float r,float g){ float d=length(q)-r; if(d<.08){ E=max(E,k(d-.030,P)*g); float c=max(k(abs(d+.028)-.030,P),k(length(q-vec2(-.34,.36)*r)-r*.24,P)); c=max(c,.34*k(d,P)); D=max(D,c*g); } }
    void main(){ vec2 q=vU; D=0.; E=0.; P=fwidth(q.x)+1e-4; float ar=1.75, s=q.y-uT*1.1, n=floor(s/ar);
      for(int j=0;j<2;j++){ float y=(n+float(j))*ar+uT*1.1; float g=smoothstep(-uR*1.1,-uR*.4,y)*(1.-smoothstep(uY-uR*1.5,uY-uR*.9,y)); g*=mix(1.,.35,step(y,uK))*step(uR*1.02,abs(y-uK)+.0); vec2 w=vec2(abs(q.x+.06*sin(y*2.+uT)),q.y-y); if(g>.01){ b(w,.25,g); b(w-vec2(.50,-.34),.19,g); b(w-vec2(.92,-.72),.14,g); } }
      vec2 t=q-vec2(0.,uY); float a=atan(t.y,t.x)-uT*.25, m=6.28318/14.; float i=floor(a/m)+.5; a=(i*m)+uT*.25; b(t-vec2(cos(a),sin(a))*uR*(1.+.02*sin(uT*2.)),.150+.03*sin(i*2.),.85+uH*.15);   // burada patlar
      for(int j=0;j<3;j++){ float f=float(j)+fract(uT*.7); b(t-vec2(uR+.35+f*.72,-.075*f*f),.19-.036*f,min(1.,f)*(1.-smoothstep(2.2,3.,f))); }
      float A=max(D*.92,E*.42)*uG; if(A<.01) discard; gl_FragColor=vec4(mix(vec3(.06,.13,.46),vec3(.95,1.,1.),D*.92/max(max(D*.92,E*.42),.01)),A);${CS}` });
  YAP.kabarcik = () => {
    const g = new THREE.Group(), bm = kabMal(), ym = yolMal(), b = new THREE.Mesh(sakla('kabG', kabGeo), bm), y = new THREE.Mesh(DUZLEM(), ym), ya = new Yay(190, 7), u = bm.uniforms, w = ym.uniforms; b.renderOrder = 11; y.renderOrder = 3; y.frustumCulled = false; g.add(y, b); let r = 1.5, X = 0, Y = 0, kx = 0, ky = 0, pat = 0, gel = 1, once = 0, f = 0;
    return { grup: g, sifirla(v) { r = v.r || 1.5; X = v.x || 0; Y = v.y || 0; const yk = v.yuk || 6; g.position.set(X, Y, 0); kx = X; ky = Y; pat = 0; gel = 1; once = 0; ya.x = ya.v = 0; f = X * 1.3; w.uY.value = yk; w.uR.value = r; const x0 = -r * 1.2, x1 = r + 2.7, y0 = -r * 1.2, y1 = yk + r * 1.2; w.uB.value.set(x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2); u.uP.value = u.uD.value = u.uV.value = 0; w.uG.value = 1; b.visible = true; },
      vur(o) { const ne = o && o.ne; if (ne === 'gir') ya.v = 4.6; else if (ne === 'patla') { pat = 1e-3; if (o.x !== undefined) { kx = o.x; ky = o.y; } } },
      guncelle(dt, t, o) {
        const d = o && o.durum || 0; if (d === 0 && once === 2) { pat = 0; gel = 0; kx = X; ky = Y; } if (d === 2 && once !== 2 && !pat) pat = 1e-3; once = d;
        if (o && o.kx !== undefined && !pat) { kx = MV.yak(kx, o.kx, 45, dt); ky = MV.yak(ky, o.ky, 45, dt); } const e = kis(ya.git(dt), -.22, .22); gel = Math.min(1, gel + dt * 2.4);
        u.uT.value = t + f; w.uT.value = t; u.uD.value = MV.yak(u.uD.value, d === 1 ? 1 : 0, 9, dt); u.uV.value = MV.yak(u.uV.value, d === 1 ? .16 : Math.min(1, Math.abs(e) * 4), 9, dt); w.uK.value = d === 2 ? 99 : ky - Y; w.uH.value = u.uD.value; w.uG.value = MV.yak(w.uG.value, d === 2 ? .45 : 1, 6, dt);
        if (pat) { pat += dt; u.uP.value = Math.min(1, pat / .42); } else u.uP.value = 0; b.visible = !pat || pat < .42;
        const n = Math.sin(t * 2 + f) * .016, uz = d === 1 ? .04 : 0, s = r * (gel < 1 ? Math.max(.001, 1 + 1.9 * Math.pow(gel - 1, 3) + .9 * Math.pow(gel - 1, 2)) : 1); b.position.set(kx - X, ky - Y + (d === 0 ? Math.sin(t * 1.4 + f) * .08 : 0), 0); b.scale.set(s * (1 + e + n - uz), s * (1 - e * .9 - n + uz), r); } };
  };

  /* ---------- BALİNA ----------
     Gövde uzaklık alanından örülür (tek ağ, gerçek ağız boşluğu); yüz, karın ve ağız içi nokta nokta boyanır. Birim: en 6, boy 3.6, merkez 0. */
  const AG = [-2.12, -.22, .62, 1.62, .98, 1.42], DIL = [-1.75, -1.02, .55, .95, .30, .80];
  const el = (x, y, z, E) => { const a = (x - E[0]) / E[3], b = (y - E[1]) / E[4], c = (z - E[2]) / E[5], k = Math.sqrt(a * a + b * b + c * c), m = Math.sqrt(a * a / (E[3] * E[3]) + b * b / (E[4] * E[4]) + c * c / (E[5] * E[5])) || 1e-6; return k * (k - 1) / m; };
  const bir = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, cik = (a, b, k) => -bir(-a, -b, k);
  const don = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + y * s, -x * s + y * c]; };
  const kon = (x, y, z, A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], t = kis(((x - A[0]) * dx + (y - A[1]) * dy + (z - A[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); return Math.hypot(x - A[0] - dx * t, y - A[1] - dy * t, z - A[2] - dz * t) - (A[3] + (B[3] - A[3]) * t); };
  const KA = [-1.30, 0, 0, 1.72, 1.74, 1.52], GO = [.05, -.12, 0, 2.05, 1.60, 1.36], CE = [-1.86, -1.18, .12, 1.36, .60, 1.30];
  function alan(x, y, z) {
    let d = bir(el(x, y, z, KA), el(x, y, z, GO), .35); d = bir(d, kon(x, y, z, [1.2, -.28, 0, 1.02], [2.25, .05, 0, .50]), .5); d = bir(d, kon(x, y, z, [2.2, .02, 0, .50], [2.62, .92, 0, .24]), .3); d = bir(d, el(x, y, z, CE), .35);
    d = bir(d, Math.hypot(x + .82, y - 1.10, z - .72) - .66, .3); d = bir(d, Math.hypot(x + 2.24, y - 1.04, z - .52) - .54, .3);                     // göz tümsekleri
    d = bir(d, Math.hypot((x - .24) / 1.3, (y - 1.50) / 1, z / 1.3) - .30, .28);                                                                   // hava deliği ağzı
    d = cik(d, -el(x, y, z, AG), .16); d = cik(d, -(Math.hypot(x - .24, (y - 1.92) * .9, z) - .20), .10); d = bir(d, el(x, y, z, DIL), .10);
    for (const s of [-1, 1]) { const q = don(x - 2.66 - s * .40, y - 1.34, s * .62); d = bir(d, el(q[0], q[1], z, [0, 0, 0, .60, .27, .20]), .16); }              // kuyruk yelpazesi
    { const q = don(x - .62, y + 1.02, -.62); d = bir(d, el(q[0], q[1], z, [0, 0, 1.36, .82, .34, .20]), .07); } return d;                               // yüzgeç
  }
  /* yüzey ağı: hücre başına bir nokta, yüzeye oturtulur */
  function yuzey(f, x0, y0, z0, x1, y1, z1, h) {
    const X = Math.ceil((x1 - x0) / h), Y = Math.ceil((y1 - y0) / h), Z = Math.ceil((z1 - z0) / h), a = X + 1, b = a * (Y + 1), F = new Float32Array(b * (Z + 1)), id = new Int32Array(b * (Z + 1)).fill(-1), P = [], I = []; for (let k = 0, i = 0; k <= Z; k++) for (let j = 0; j <= Y; j++) for (let l = 0; l <= X; l++) F[i++] = f(x0 + l * h, y0 + j * h, z0 + k * h);
    const KN = [[0, 1], [0, a], [0, b], [1, 1 + a], [1, 1 + b], [a, a + 1], [a, a + b], [b, b + 1], [b, b + a], [1 + a, 1 + a + b], [1 + b, 1 + a + b], [a + b, 1 + a + b]], yer = i => [i % a, Math.floor(i / a) % (Y + 1), Math.floor(i / b)], e = .004;
    for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let l = 0; l < X; l++) { const i = l + j * a + k * b; let n = 0, sx = 0, sy = 0, sz = 0; for (const [p, q] of KN) { const u = F[i + p], w = F[i + q]; if (u < 0 === w < 0) continue; const t = u / (u - w), A = yer(p), B = yer(q); sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; n++; } if (!n) continue;
      let x = x0 + (l + sx / n) * h, y = y0 + (j + sy / n) * h, z = z0 + (k + sz / n) * h; for (let s = 0; s < 3; s++) { const d = f(x, y, z), gx = (f(x + e, y, z) - d) / e, gy = (f(x, y + e, z) - d) / e, gz = (f(x, y, z + e) - d) / e, m = gx * gx + gy * gy + gz * gz || 1, c = kis(d / m, -h * .4, h * .4); x -= gx * c; y -= gy * c; z -= gz * c; } id[i] = P.length / 3; P.push(x, y, z); }
    const dort = (p, q, r, s, t) => t ? I.push(p, q, r, p, r, s) : I.push(p, r, q, p, s, r);
    for (let k = 1; k < Z; k++) for (let j = 1; j < Y; j++) for (let l = 1; l < X; l++) { const i = l + j * a + k * b, ic = F[i] < 0; if (ic !== F[i + 1] < 0) dort(id[i - a - b], id[i - b], id[i], id[i - a], ic); if (ic !== F[i + a] < 0) dort(id[i - 1 - b], id[i - 1], id[i], id[i - b], ic); if (ic !== F[i + b] < 0) dort(id[i - 1 - a], id[i - a], id[i], id[i - 1], ic); }
    return [P, I];
  }
  function balinaGeo() {
    const [P, I] = yuzey(alan, -3.5, -2.1, -1.8, 3.6, 2.3, 1.9, AZ ? .125 : .095), g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(I); g.computeVertexNormals(); const N0 = g.attributes.normal.array, MP = [], MN = [];
    const YC = .30, sekil = fn => { const Q = new Float32Array(n * 3), v = [0, 0, 0]; for (let i = 0; i < n; i++) { v[0] = P[i * 3]; v[1] = P[i * 3 + 1]; v[2] = P[i * 3 + 2]; fn(v); Q[i * 3] = v[0]; Q[i * 3 + 1] = v[1]; Q[i * 3 + 2] = v[2]; } const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.BufferAttribute(Q, 3)); k.setIndex(I); k.computeVertexNormals(); const M = k.attributes.normal.array.slice(); for (let i = 0; i < n * 3; i++) { Q[i] -= P[i]; M[i] -= N0[i]; } MP.push(new THREE.Float32BufferAttribute(Q, 3)); MN.push(new THREE.Float32BufferAttribute(M, 3)); };
    sekil(v => { let [x, y, z] = v; const zz = 1 - Math.pow((z - AG[2]) / (AG[5] + .06), 2), q = zz - Math.pow((x - AG[0]) / (AG[3] + .06), 2), xk = AG[0] + (AG[3] + .06) * Math.sqrt(Math.max(0, zz)); // 0: ağız kapanır, yanaklar şişer
      { const h = Math.sqrt(Math.max(0, q)) * (AG[4] + .03), us = AG[1] + h, al = AG[1] - h, w = x > xk ? 1 - MV.yum(xk, xk + 1.9, x) : 1, ac = .03 + .10 * MV.yum(0, .5, q), yc = YC - .06 + .13 * Math.pow((Math.min(x, xk) + 1.5) / 1.1, 2), y0 = y; if (y >= us) y += (yc + ac - us) * (1 - MV.yum(us, us + 1.05, y)); else if (y <= al) { const t = kis((y + 1.95) / (al + 1.95), 0, 1); y = -1.95 + t * (yc - ac + 1.95); } else y = yc + (y - AG[1]) / h * ac; y = y0 + (y - y0) * w; }
      const s = Math.exp(-Math.pow((x + 1.75) / 1.25, 2) - Math.pow((y + .55) / .85, 2)), l = Math.hypot(x + 1.3, z) || 1; { const w = s * (1 - MV.yum(-.5, .7, v[0])); x += (x + 1.3) / l * .42 * w; z += (z > 0 ? 1 : -.4) * .55 * w; } v[0] = x; v[1] = y; v[2] = z; });
    sekil(v => { const w = MV.yum(1.1, 2.7, v[0]), a = .34 * w, x = v[0] - 1.2, y = v[1] + .2; v[0] = 1.2 + x * Math.cos(a) - y * Math.sin(a); v[1] = -.2 + x * Math.sin(a) + y * Math.cos(a); }); // 1: kuyruk kalkar
    sekil(v => { const [x, y, z] = v, q = don(x - .62, y + 1.02, -.62), d = el(q[0], q[1], z, [0, 0, 1.36, .82, .34, .20]); if (d > .05 || z < 1.16) return; const w = MV.yum(-.5, .7, q[0]), a = .55 * w, X = x - .1, Y = y + .65; v[0] = .1 + X * Math.cos(a) - Y * Math.sin(a); v[1] = -.65 + X * Math.sin(a) + Y * Math.cos(a); v[2] = z + .22 * w; }); // 2: yüzgeç çırpar
    g.morphAttributes.position = MP; g.morphAttributes.normal = MN; g.morphTargetsRelative = true; MV.yumusakN(g); { const D = g.attributes.dn.array; for (let i = 0; i < n; i++) { const k = .03 + .97 * Math.max(MV.yum(.03, .13, el(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], AG)), 1 - MV.yum(.2, .6, P[i * 3 + 2])); for (let j = 0; j < 3; j++) D[i * 3 + j] *= k; } } /* yakın dudak boyayla çizilir: kapanınca çizgi taşmasın */ g.computeBoundingSphere(); g.boundingSphere.radius *= 1.15; return g;
  }
  const v3 = (E, i) => `vec3(${E.slice(i, i + 3).map(x => x.toFixed(3)).join()})`;
  const balMal = () => { const u = { uK: { value: 1 }, uB: { value: new THREE.Vector2() }, uY: { value: 0 }, uA: { value: 0 } }, m = MV.boya({ isl: .55, yum: .05, u, bas: `
    float elp(vec3 p,vec3 m,vec3 r){ vec3 q=(p-m)/r; float k=length(q); return k*(k-1.)/max(length(q/r),1e-4); }
    const vec3 MUR=vec3(.0242,.0075,.0513);
    void gozc(inout vec3 c,inout float isl,vec2 q,vec2 r,float k,vec2 bak,float mut){ vec2 e=q/vec2(r.x,r.y*max(k,.08)); float d=length(e)-1.;
      if(k>.16){ c=mix(c,MUR,1.-ks(.15,d)); float ic=1.-ks(0.,d); c=mix(c,vec3(1.),ic); vec2 i=(q-bak*r)/(r*vec2(.76,.80)); float l=length(i); float g=ic*(1.-ks(1.,l)); c=mix(c,mix(R(52.,190.,214.),R(26.,62.,150.),smoothstep(-.7,.5,i.y)),g); c=mix(c,MUR,ic*(1.-ks(.62,l))); c=mix(c,vec3(1.),ic*(1.-ks(.32,length(i-vec2(-.30,.42))))); c=mix(c,vec3(1.),ic*(1.-ks(.15,length(i-vec2(.36,-.38))))); if(d<.2) isl=0.; }
      else { float y=abs(q.y+r.y*.10-(.55*r.y-q.x*q.x*1.5)*mut)-.035; c=mix(c,MUR,(1.-ks(0.,y))*(1.-ks(r.x*.95,abs(q.x)))); } }`, desen: `
    vec3 u1=R(74.,158.,236.), u2=R(42.,104.,204.), u3=R(120.,204.,250.); float n=gr(p.xy*1.6+p.z*1.1), y=p.y+.10*sin(p.x*1.3);
    c=mix(u2,u1,smoothstep(-1.1,.7,y)); c=mix(c,u3,smoothstep(.7,1.7,y)*.65); c=mix(c,c*.88,ks(.60,n)*.45);
    { vec2 h=fract(p.xy*1.15+.3)-.5, i=floor(p.xy*1.15+.3); float r=.09+.09*hs(i); if(i.y>.5&&i.x>.5&&hs(i+7.)>.40) c=mix(c,u3,(1.-ks(r,length(h-vec2(hs(i+3.),hs(i+5.))*.4+.2)))*.75); }                      // sırt benekleri
    float sn=-.62+.16*(p.x+1.)-.16*smoothstep(-1.,1.2,p.x)+.05*sin(p.x*5.)-1.3*smoothstep(1.15,2.1,p.x), yz=0.; { vec2 q=p.xy-vec2(.62,-1.02); q=vec2(q.x*.8139-q.y*.5810,q.x*.5810+q.y*.8139); yz=step(1.14,p.z)*(1.-step(1.03,length(q/vec2(.84,.37)))); if(yz>.5){ c=mix(u1,u2,ks(.30,q.x)*.55); c=mix(c,u3,(1.-ks(.05,abs(q.y-.13)))*.4); } }
    if(yz<.5&&p.x<2.2){ float k=1.-ks(sn,p.y); vec3 kr=mix(R(255.,246.,226.),R(255.,214.,196.),smoothstep(-1.2,-2.,p.y)); float o=(p.y-.10*p.x)*4.6, l=abs(fract(o)-.5); kr=mix(kr,R(226.,160.,166.),(1.-ks(.075,l))*.85); c=mix(c,kr,k); c=mix(c,MUR,(1.-ks(.022,abs(p.y-sn)))*.55); if(k>.5) isl=.2; }                   // oluklu krem karın
    { float yx=length((p.xy-vec2(-.36,.02))/vec2(.40,.27)); c=mix(c,R(255.,150.,176.),(1.-smoothstep(.55,1.,yx))*step(.3,p.z)*.8); }                                       // al yanak
    if(p.x>2.1&&p.y>.9) c=mix(c,u3,ks(1.42+.25*abs(p.x-2.66),p.y)*.6);
    { float d=length(vec2(p.x-.24,(p.y-1.92)*.9)); d=length(vec3(p.x-.24,(p.y-1.92)*.9,p.z))-.20; c=mix(c,MUR,1.-ks(.055,d)); }
    float ag=elp(p,${v3(AG, 0)},${v3(AG, 3)}), di=elp(p,${v3(DIL, 0)},${v3(DIL, 3)}); 
    c=mix(c,R(255.,176.,190.),1.-ks(mix(.125,.03,uA*smoothstep(-1.3,-.65,p.x)),ag)); float kn=smoothstep(-2.75,-2.40,p.x)*smoothstep(-.25,.15,p.z); c=mix(c,MUR,(1.-ks(.045,ag))*kn);                                                          // dudak
    { float ic=1.-ks(.004,ag); vec3 a=mix(R(150.,34.,84.),R(226.,82.,116.),smoothstep(-.9,.9,p.z+p.x*.3+1.1)); a=mix(a,R(104.,20.,72.),smoothstep(-1.5,-.7,p.x)*.75); c=mix(c,a,mix(1.-smoothstep(-.02,.06,ag),ic,kn)); if(ic>.5) isl=.25; float dl=1.-ks(.025,di); vec3 t=mix(R(255.,128.,150.),R(255.,164.,176.),ks(-.86,p.y)); t=mix(t,R(214.,76.,112.),(1.-ks(.035,abs(p.z-.55)))*.8); c=mix(c,MUR,(1.-ks(.06,di))*ic); c=mix(c,t,dl); }
    if(p.z>.4){ vec2 q=p.xy-vec2(-.98,.36); float l=abs(length(q)-.60)-.030, a=atan(q.x,-q.y); c=mix(c,MUR,(1.-ks(0.,l))*step(.62,a)*(1.-ks(1.95,a))*step(.03,ag)); }
    if(p.z>.2){ gozc(c,isl,p.xy-vec2(-.82,1.12),vec2(.44,.50),uK,uB,1.-uY*2.); gozc(c,isl,p.xy-vec2(-2.22,1.05),vec2(.31,.43),uK,uB,1.-uY*2.); }` }); return m; };
  /* fıskiye: sütun + iki yana kıvrılan tepe + yay çizen damlalar; uH boy, uG 0..1 güç. Yerel: (0,0) delik, +y püskürtme yönü */
  const suMal = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uH: { value: 1 }, uG: { value: 0 }, uA: { value: 1 } }, vertexShader: 'varying vec2 vU; uniform float uH; void main(){ vU=vec2(position.x*(uH*1.2+2.),(position.y+.5)*(uH*1.3+.5)-.12); gl_Position=projectionMatrix*modelViewMatrix*vec4(vU,0.,1.); }',
    fragmentShader: `varying vec2 vU; uniform float uT,uH,uG,uA; ${GK} float bi(float a,float b,float s){ float h=max(s-abs(a-b),0.)/s; return min(a,b)-h*h*s*.25; }
    void main(){ vec2 q=vU; float px=fwidth(q.y)+1e-4, g=mix(.13,.40,uG), H=uH*(1.+.05*sin(uT*9.)), s=clamp(q.y/H,0.,1.); float d=max(abs(q.x+.02*sin(q.y*5.-uT*14.))-g*(.95-.35*s+.10*sin(q.y*7.-uT*16.)),max(-q.y,q.y-H)); 
      float R1=g*.95+.045*H, tt=.10*sin(uT*8.); vec2 w=vec2(abs(q.x),q.y); d=bi(d,length(q-vec2(0.,H+R1*tt))-R1,R1*.5); d=bi(d,length(w-vec2(R1*1.05,H-R1*(.12+tt)))-R1*.78,R1*.35); d=bi(d,length(w-vec2(R1*1.78,H-R1*(.72-tt)))-R1*.50,R1*.35); d=bi(d,length(w-vec2(R1*2.08,H-R1*(1.36+tt)))-R1*.27,R1*.35);
      for(int i=0;i<10;i++){ float f=float(i), z=fract(uT*(.75+.05*f)+f*.37), yo=mod(f,2.)<.5?1.:-1.; vec2 c=vec2(yo*z*(R1*2.6+.12*f*g*2.),H*.86+(1.9*z-2.4*z*z)*(.30+.34*g+.035*f)*(1.+uG)); d=min(d,length(q-c)-(.055+.10*g*(.6+.4*sin(f*2.)))*(1.-z*z)); }
      float ic=k(d,px), dis=k(d-.045-.02*uG,px)*uA; if(dis<.01) discard; float se=sin(q.x*(5./g)+sin(q.y*3.-uT*12.)*1.2); vec3 c=mix(vec3(.30,.76,.98),vec3(.66,.93,1.),smoothstep(-.1,.1,se)); c=mix(c,vec3(1.),smoothstep(.72,.80,se)); c=mix(c,vec3(1.),smoothstep(H*.80,H*1.02,q.y)*.6); c=mix(vec3(.03,.07,.30),c,ic); gl_FragColor=vec4(c,dis*mix(.92,.95,ic));${CS}` });
  YAP.balina = () => {
    const g = new THREE.Group(), ic = new THREE.Group(), m = balMal(), o1 = cisim(sakla('balinaG', balinaGeo), m, 7), ag = o1.ag, sm = suMal(), su = new THREE.Mesh(DUZLEM(), sm), U = m.userData.u, S = sm.uniforms, ya = new Yay(200, 9), ag2 = new Yay(150, 13); o1.children.forEach(c => { c.updateMorphTargets(); }); o1.children[1].morphTargetInfluences = ag.morphTargetInfluences; su.frustumCulled = false; su.renderOrder = 6; ic.add(o1); g.add(ic, su);
    const mi = ag.morphTargetInfluences; let olc = 1, oy = 1, a = 80, kap = 0, hed = 0, fis = 0, guc = 18, kirp = 2, f = 0, sev = 0, dx = 0, dy = 1.8, once = 0;
    return { grup: g, sifirla(v) { olc = (v.w || 6) / 6; oy = (v.h || 3.6) / 3.6; a = v.a === undefined ? 80 : v.a; guc = v.guc || 18; g.position.set(v.x || 0, v.y || 0, 0); dx = (v.w || 6) * .04; dy = (v.h || 3.6) / 2; kap = hed = fis = sev = once = 0; ya.x = ya.v = ag2.x = ag2.v = 0; f = (v.x || 0) * .7; mi[0] = mi[1] = mi[2] = 0; S.uG.value = 0; S.uH.value = .8; },
      vur(v) { const ne = v && v.ne; if (ne === 'yut') { hed = 1; ya.v = 2.2; } else if (ne === 'puskur') { hed = 0; fis = 1.25; sev = 1.8; ya.v = -4.2; } },
      guncelle(dt, t, o) {
        const d = o && o.durum || 0; if (d === 1) hed = 1; else if (once === 1) { hed = 0; if (fis <= 0) { fis = 1.25; sev = 1.8; ya.v = -4.2; } } once = d; const e = kis(ya.git(dt), -.16, .16); fis = Math.max(0, fis - dt); sev = Math.max(0, sev - dt); kap = MV.yak(kap, hed, hed ? 15 : 20, dt);
        const n = Math.sin(t * 1.7 + f), tit = hed ? Math.sin(t * 42) * .012 * kap : 0; mi[0] = kap * (1 + .04 * Math.sin(t * 24) * kap); mi[1] = MV.yak(mi[1], sev ? .7 + .6 * Math.sin(t * 13) : .25 + .45 * Math.sin(t * 1.9 + f), 14, dt); mi[2] = MV.yak(mi[2], sev ? .5 + .6 * Math.sin(t * 15) : .2 + .4 * Math.sin(t * 2.3 + f + 1), 14, dt);
        kirp -= dt; if (kirp < -.14) kirp = 2.4 + (t * 5.7 % 1) * 2.2; const mut = sev > 0 && fis < 1.0; U.uY.value = 0; U.uA.value = kap; U.uK.value = MV.yak(U.uK.value, kirp < 0 || mut ? 0 : hed ? 1.08 : 1, 28, dt); const D = U.uB.value; let bx = -.16, by = .02; if (hed) { bx = 0; by = .16; } else if (fis > 0) { bx = .05; by = .2; } D.x = MV.yak(D.x, bx, 8, dt); D.y = MV.yak(D.y, by, 8, dt);
        ic.scale.set(olc * (1 + e * .7 - .008 * n + tit), oy * (1 - e + .012 * n - tit), olc * (1 + e * .5)); ic.position.y = -dy * (e - .012 * n) * -.0; ic.rotation.z = .012 * Math.sin(t * 1.1 + f);
        const p = fis > 0 ? MV.yum(0, .35, fis) * MV.yum(1.25, 1.14, fis) : 0, bos = hed ? 0 : 1; S.uT.value = t; S.uG.value = MV.yak(S.uG.value, p, 18, dt); const H = (.62 + .10 * Math.sin(t * 2.1 + f)) * bos + p * guc * .24; S.uH.value = MV.yak(S.uH.value, Math.max(.05, H), 16, dt); S.uA.value = kis((S.uH.value - .1) / .25, 0, 1); su.visible = S.uA.value > .01; const w = MV.yum(.05, .6, S.uG.value); su.rotation.z = (a - 90) * PI / 180; su.position.set(dx, dy * (1 - e) - .06, .12); su.scale.setScalar(olc); } };
  };
})();
