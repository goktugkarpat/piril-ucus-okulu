/* Dünya 2: KUMSAL. Hilal koy, turkuaz deniz, kayalık adacıkta deniz feneri, yelkenli, palmiyeler, yunuslar, martılar, kazıkta pelikan.
   MV.yer.kumsal = { kur(ctx) → grup, guncelle(dt,t), isik, birak() }. Zemin y=0. Sahibi: yer_kumsal.
   Bütün gök+deniz+kum tek tam ekran boyama (ışın-düzlem), geri kalanı gerçek 3B: kamera kayınca derinlik kendiliğinden oluşur.
   Yaklaşık 20 çizim çağrısı. Olaylar: `birak` rüzgâr estirir, `kurtuldu` yunusları ve martıları coşturur. */
(function () {
  'use strict';
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), dizi = (n, f) => Array.from({ length: n }, f), v4 = (a, b, c, d) => new THREE.Vector4(a || 0, b || 0, c || 0, d || 0);
  const hep = g => { let r; do r = g.next(); while (!r.done); return r.value; };
  function egri(N, adim, acik) { // Hermite; n[2]=1: sivri köşe
    const r = [], m = N.length, son = acik ? m - 1 : m;
    for (let i = 0; i < son; i++) {
      const a = N[(i + m - 1) % m], b = N[i], c = N[(i + 1) % m], d = N[(i + 2) % m], sb = b[2] || (acik && i === 0), sc = c[2] || (acik && i === m - 2);
      const mb = sb ? [c[0] - b[0], c[1] - b[1]] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], mc = sc ? [c[0] - b[0], c[1] - b[1]] : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
      for (let j = 0; j < adim; j++) { const t = j / adim, t2 = t * t, t3 = t2 * t, p = 2 * t3 - 3 * t2 + 1, q = t3 - 2 * t2 + t, s = -2 * t3 + 3 * t2, k = t3 - t2; r.push([p * b[0] + q * mb[0] + s * c[0] + k * mc[0], p * b[1] + q * mb[1] + s * c[1] + k * mc[1]]); }
    }
    if (acik) r.push(N[m - 1].slice(0, 2)); return r;
  }
  const elips = (x, y, a, b, n, don) => dizi(n || 20, (_, i) => { const q = i / (n || 20) * 2 * PI, X = Math.cos(q) * a, Y = Math.sin(q) * b, c = Math.cos(don || 0), s = Math.sin(don || 0); return [x + X * c - Y * s, y + X * s + Y * c]; });
  function Yigin() {
     // parçaları tek geometride toplar; her parça kendi boyuna göre çizgi kalınlığı alır (dn)
    const L = [], o = {}; o.koy = (g, renk, ek) => { ek = ek || {}; if (ek.m) g.applyMatrix4(ek.m); if (!g.attributes.normal) g.computeVertexNormals(); MV.yumusakN(g); L.push([g, renk, ek]); return g; };
    o.geo = function (ele) { let n = 0, m = 0; L.forEach(a => { n += a[0].attributes.position.count; m += a[0].index.count; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), D = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2), O = new Float32Array(n * 4), I = new Uint32Array(m), c = new THREE.Color(); let b = 0, q = 0, sy = 0;
      for (const [g, renk, ek] of L) { const A = g.attributes, k = A.position.count; P.set(A.position.array, b * 3); N.set(A.normal.array, b * 3); D.set(A.dn.array, b * 3); if (ek.ince) for (let i = b * 3; i < (b + k) * 3; i++) D[i] *= ek.ince;
        if (ek.sivri) for (let i = 0; i < k; i++) { const u = MV.kis(A.position.getY(i) / ek.sivri * 1.1 - .12, .001, .8); for (let j = 0; j < 3; j++) D[(b + i) * 3 + j] *= u * .5; }
        for (let i = 0; i < k; i++) { if (A.color) C.set([A.color.getX(i), A.color.getY(i), A.color.getZ(i)], (b + i) * 3); else { const r = typeof renk === 'function' ? renk(A.position.getX(i), A.position.getY(i), A.position.getZ(i)) : renk; c.set(typeof r === 'string' ? '#' + r : r); C.set([c.r, c.g, c.b], (b + i) * 3); }
          const h = ek.o || [0, 0, 0, 0]; O.set([h[0], A.aA ? A.aA.getX(i) : h[1], h[2], h[3]], (b + i) * 4); const u = ek.uv || [0, 0]; U.set(ek.uvli ? [A.uv.getX(i), A.uv.getY(i)] : u, (b + i) * 2); }
        for (let i = 0; i < g.index.count; i++) I[q++] = g.index.getX(i) + b; b += k; g.dispose() }
      /* arkaya bakan yüzler atılır: boyada arkaya, mürekkepte (ters kabuk) öne bakanlar (yalnız yerinden oynamayan ağda) */
      const B = [[], []]; for (let i = 0; i < m; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, e = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[e] - P[a], vy = P[e + 1] - P[a + 1], vz = P[e + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-10 || ele && P[a + 1] < -.25 && P[b + 1] < -.25 && P[e + 1] < -.25) continue;
        const k = nz / l, p = O[I[i] * 4] ? .85 : .62; if (!ele || k > -p) B[0].push(I[i], I[i + 1], I[i + 2]); if (!ele || k < p) B[1].push(I[i], I[i + 1], I[i + 2]); }
      const Z = [['position', P, 3], ['normal', N, 3], ['dn', D, 3], ['color', C, 3], ['uv', U, 2], ['aO', O, 4]].map(a => [a[0], new THREE.BufferAttribute(a[1], a[2])]); return B.map(J => { const g = new THREE.BufferGeometry(); Z.forEach(a => g.setAttribute(a[0], a[1])); g.setIndex(J); return g; }); }; return o;
  }
  const kari = (a, b) => { const A = new THREE.Color('#' + a), B = new THREE.Color('#' + b); return t => A.clone().lerp(B, MV.kis(t, 0, 1)); };
  const yer3 = (x, y, z, s, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), Array.isArray(s) ? V(s[0], s[1], s[2]) : V(s, s, s));
  /* yastık: düz bir çerçeveyi şişkin, kapalı cisme çevirir (deniz yıldızı, yelken, flama, kürek…) */
  function yastik(K, h, S, arka) { const n = K.length, P = [], I = [], HL = S || (MV.pc ? [1, .86, .55] : [1, .75]); let cx = 0, cy = 0, A = 0; K.forEach((p, i) => { cx += p[0]; cy += p[1]; const q = K[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }); cx /= n; cy /= n; if (A < 0) K = K.slice().reverse(); const no = [];
    for (const yon of [1, -1]) { const hh = yon > 0 ? h : h * (arka === undefined ? .8 : arka), R = []; HL.forEach((s, j) => { if (j === 0 && yon < 0) { R.push(no[0]); return; } R.push(K.map(p => { P.push(cx + (p[0] - cx) * s, cy + (p[1] - cy) * s, yon * hh * Math.sqrt(1 - s * s)); return P.length / 3 - 1; })); }); if (yon > 0) no.push(R[0]); P.push(cx, cy, yon * hh); const m = P.length / 3 - 1;
      for (let j = 0; j < R.length; j++) for (let i = 0; i < n; i++) { const a = R[j][i], b = R[j][(i + 1) % n], T = j < R.length - 1 ? [a, b, R[j + 1][i], R[j + 1][i], b, R[j + 1][(i + 1) % n]] : [a, b, m]; for (let k = 0; k < T.length; k += 3) yon > 0 ? I.push(T[k], T[k + 1], T[k + 2]) : I.push(T[k], T[k + 2], T[k + 1]); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const torna = (N, d) => { const g = new THREE.LatheGeometry(N.map(p => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), d); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; };
  const boru = (N, r, d, n) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(N.map(p => V(p[0], p[1], p[2] || 0))), n || 8, r, d || 6); g.deleteAttribute('uv'); return g; };
  const kure = (a, b) => { const g = new THREE.SphereGeometry(1, a || 14, b || 9); g.rotateX(PI / 2); g.deleteAttribute('uv'); return g; };

  function* palmiyeYap(Y, no, kx, ky, tx, ty, s, bel, TAC, zz) {
    const cok = MV.pc, N = cok ? 10 : 8, D = cok ? 14 : 7, B = t => V(kx + (tx - kx) * (t * .55 + t * t * .45) + Math.sin(PI * t) * bel, ky + (ty - ky) * t, zz), en = t => (.235 - .115 * t + .11 * Math.pow(1 - t, 6)) * s;
    const P = [], W = [], I = [], C = [], ca = kari('f9d8a4', 'dfa368'), cb = new THREE.Color('#b9794f'), sat = []; for (let i = 0; i < N; i++) for (const e of [[0, .86, 1], [.10, .97, 0], [.82, 1.13, 0], [.985, .98, 0]]) sat.push([(i + e[0]) / N, e[1], e[2]]);
    sat.forEach((q, j) => { const t = q[0], b = B(t), v = B(Math.min(1, t + .02)).sub(B(Math.max(0, t - .02))).normalize(), r = en(t) * q[1]; for (let i = 0; i <= D; i++) { const a = i / D * 2 * PI, x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(b.x + x * v.y, b.y - x * v.x - .05 * s * Math.sin(a), b.z + z); W.push(t); const k = q[2] ? cb : ca(1 - t * .7 + .1 * (j % 4 === 2 ? -1 : 1)); C.push(k.r, k.g, k.b); if (j && i) { const c = j * (D + 1) + i, d = c - D - 1; I.push(d - 1, c - 1, d, d, c - 1, c); } } });
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(W, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); Y.koy(g, null, { o: [1, 0, no, 0], uv: [3, 0] });
    BL.push([tx, ty - .02 * s, zz + .3 * s, no % 2, 3.5 * s, no % 3 ? 1 : -1]);
  }
  const kabuk = (Y, x, y, zz, s, don, r1, r2) => { const n = 7, D = MV.pc ? 6 : 4, P = [], C = [], I = [], a1 = kari(r2, r1), be = new THREE.Color('#ffffff'), R = MV.pc ? [.12, .38, .66, .88, 1] : [.14, .55, .88, 1], T = n * D, RL = R.length; // yelpaze: oluklu kubbe
        for (const on of [1, 0]) { const b = P.length / 3; for (let j = 0; j < R.length; j++) for (let i = 0; i <= T; i++) { const q = PI * (1.06 - 1.12 * i / T), v = Math.cos((i / D) * 2 * PI), r = R[j] * .52 * (1 - (j > 2 ? .06 : .03) * v * (R[j])), u = R[j]; P.push(Math.cos(q) * r, Math.sin(q) * r * .98 - .20, on ? .30 * Math.sin(PI * Math.min(1, .16 + u * .80)) * (.55 + .45 * Math.sin(PI * i / T)) - .028 * v * u : -.10); const c = a1(u).lerp(be, .28 * Math.max(0, -v) + (j === RL - 2 ? .15 : 0)); C.push(c.r, c.g, c.b); if (i && j) { if (!on && j > 1) continue; const m = b + (on ? j : RL - 1) * (T + 1) + i, k = b + (j - 1) * (T + 1) + i; on ? I.push(k - 1, k, m - 1, m - 1, k, m) : I.push(k - 1, m - 1, k, m - 1, m, k); } } }
        const u = R.length * (T + 1); for (let i = 1; i <= T; i++) { const k = (R.length - 1) * (T + 1) + i; I.push(k - 1, k, k - 1 + u, k - 1 + u, k, k + u); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const M = yer3(x, y, zz, s, -.45, 0, don); Y.koy(g, null, { m: M }); Y.koy(yastik(egri([[-.24, -.16], [-.27, -.30], [0, -.27], [.27, -.30], [.24, -.16], [0, -.10]], 4), .12), r2, { m: M.clone() }); };
  const burgu = (Y, x, y, zz, s, don, r1, r2) => { const c = kari(r1, r2), n = MV.pc ? 40 : 24, g = MV.supur(n, MV.pc ? 14 : 7, t => V(-.42 + .92 * t, .02 * Math.sin(t * 6), 0), t => .29 * Math.pow(1 - t, .8) * (1 + .14 * Math.sin(t * 27)) * Math.min(1, .3 + t * 9) + .012, t => .29 * Math.pow(1 - t, .8) * (1 + .14 * Math.sin(t * 27)) * Math.min(1, .3 + t * 9) + .012, () => ({ x: V(0, 0, 1), y: V(.25, .97, 0) })); g.deleteAttribute('uv'); const P = g.attributes.position; const C = []; for (let i = 0; i < P.count; i++) { const k = c(.5 + .5 * Math.sin((P.getX(i) + .42) / .92 * 27 + 1.2)); C.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const M = yer3(x, y, zz, s, .1, -.35, don); Y.koy(g, null, { m: M }); };
  const yildiz = (Y, x, y, zz, s, don, renk) => { const K = []; for (let i = 0; i < 5; i++) { const q = PI / 2 + i * 2 * PI / 5; K.push([Math.cos(q - .24) * .50, Math.sin(q - .24) * .50], [Math.cos(q) * .565, Math.sin(q) * .565], [Math.cos(q + .24) * .50, Math.sin(q + .24) * .50], [Math.cos(q + PI / 5) * .29, Math.sin(q + PI / 5) * .29]); }
      const g = yastik(egri(K, MV.pc ? 4 : 3), .20, MV.pc ? [1, .93, .74, .45] : [1, .86, .5], .3), P = g.attributes.position, U = []; for (let i = 0; i < P.count; i++) U.push(10 + P.getX(i), P.getY(i)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); Y.koy(g, renk, { m: yer3(x, y, zz, s, -.75, 0, don), uvli: 1 }); };

  /* ---------- ortak hareket + hava perspektifi: uzaktaki her şey (dolgu ve mürekkep) göğün rengine çekilir, y<0 su/kum altında kalır ----------
     aO = (tür, ağırlık, sıra, ek) · 1 palmiye gövdesi · 2 palmiye yaprağı · 3 ot · 4 flama · 5 suda sallanan · 10 yunus · 11 kanat · 12 pelikan başı */
  const NP = 6, ort = { uZ: { value: 0 }, uRuz: { value: 0 }, uTac: { value: dizi(NP, () => v4()) } };
  const KB = `attribute vec4 aO; varying vec3 vW; uniform float uZ,uRuz; uniform vec4 uTac[${NP}],uHar; vec2 dn2(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }
    float gvd(float n){ return (.10*(.5+.5*sin(uZ*.23+1.))*sin(uZ*.62+n*1.9)+.05+uRuz*.22*sin(uZ*2.6+n)); }\n`;
  const KA = `{ vec3 q=transformed; float w=aO.y;
      if(aO.x>.5){
        if(aO.x<1.5) q.x+=gvd(aO.z)*w*w*1.6;
        else if(aO.x<2.5){ float n=floor(aO.z/9.+.01), f=aO.z*2.399; vec4 o=uTac[int(n)]; float a=.035*sin(uZ*1.05+f)+.022*sin(uZ*2.3+f*1.7)+uRuz*.10*sin(uZ*4.4+f), b=.05*sin(uZ*1.05+f-.6)+.05*sin(uZ*1.6+f)+uRuz*.14*sin(uZ*4.4+f-.8);
          q.xy=o.xy+dn2(q.xy-o.xy,a+b*w*w); q.z+=.10*sin(uZ*.9+f*2.)*w*w*o.w; q.x+=gvd(n)*1.6; }
        else if(aO.x<3.5){ float g=.13*sin(uZ*1.15-aO.z*.42)+.06*sin(uZ*2.3-aO.z*1.1+aO.w)+uRuz*.30*sin(uZ*4.+aO.z); q.x+=g*w*w; q.y-=abs(g)*g*w*.2; }
        else if(aO.x<4.5){ float f=uZ*4.4-w*4.6; q.z+=w*.20*sin(f)*aO.w; q.y+=w*(.085*sin(f+1.1)-.06*w)*aO.w; }
        else if(aO.x<5.5) q.y+=.10*sin(uZ*1.1+aO.z);
        else if(aO.x<10.5){ float k=uHar.x, a=k*q.x; q.xy=vec2(sin(a)/k-q.y*sin(a),(cos(a)-1.)/k+q.y*cos(a)); q.y+=uHar.y*w*w; }
        else if(aO.x<11.5){ float r=abs(q.z)-.12, s=sign(q.z), a=uHar.x*w+uHar.y*w*w; if(r>0.){ q.y+=r*sin(a); q.z=s*(.12+r*cos(a)); } }
        else { vec3 o=vec3(.30,1.02,0.); q-=o; q.xz=dn2(q.xz,uHar.x); q.xy=dn2(q.xy,uHar.y); q+=o; }
      } transformed=q; vW=(modelMatrix*vec4(q,1.)).xyz; }\n`;
  const lin = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
  const PUS = `float pusK=1.-exp(-max(0.,-vW.z-7.)*.0125);`;
  function kanca(m, har) {
    const PS = har ? PUS.replace('.0125', '.0050') : PUS;
    const e = m.onBeforeCompile, k = m.customProgramCacheKey, u = Object.assign({ uHar: har || { value: v4(.01) } }, ort);
    m.onBeforeCompile = s => { e(s); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace(/void main\(\)\s*\{/, KB + 'void main(){').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + KA);
      s.fragmentShader = s.fragmentShader.replace(/void main\(\)\s*\{/, 'varying vec3 vW; void main(){ if(vW.y<0.) discard; ' + PS)
        .replace('#include <opaque_fragment>', `outgoingLight=mix(outgoingLight,${lin('#bfe9f4')},pusK*.92);\n#include <opaque_fragment>`)
        .replace('gl_FragColor=vec4(diffuse,opacity);', `gl_FragColor=vec4(mix(diffuse,${lin('#6fb4cf')},min(pusK*1.7,1.)),opacity);`); };
    m.customProgramCacheKey = () => k() + 'kumsal' + (har ? 1 : 0); return m;
  }
  const DESEN = `
    #define KD(n) (abs(vU.x-n)<.5)
    if(KD(1.)){ float s=gr(p.xy*9.+p.z*7.); c*=mix(.94,1.03,s); c=mix(c,R(214.,158.,98.),(1.-ks(.13,gr(p.xz*5.+p.y*9.+40.)))*.45); isl=.05; }
    else if(KD(2.)){ float k=vU.y; c=mix(c,doy(c,1.1)*.80,ks(.62,k)*.55); c=mix(c,R(214.,248.,150.),(1.-ks(.085,k))*.85); isl=.30; }
    else if(KD(3.)){ isl=.10; c*=mix(.90,1.06,gr(vec2(p.x*5.,p.y*1.2))); }
    else if(vU.x>3.5&&vU.x<4.8){ float bu=vU.x<4.25?1.:0., f=mix(1.9,vP.z<-80.?.16:.34,bu), n=gr(p.xy*f+p.z*f*.6), y=ks(.5,vU.y+(gr(p.xy*f*1.6+p.z*f)-.5)*.5); isl=.06;
      vec3 k=mix(R(226.,196.,174.),R(204.,166.,158.),ks(.52,n)); float ta=p.y*f*1.5+n*1.6; k=mix(k,R(150.,112.,122.),(1.-ks(.07,abs(fract(ta)-.5)))*step(.5,gr(vec2(p.x*f*.8,floor(ta)*3.1)))*.55); k=mix(k,R(246.,222.,196.),ks(.72,gr(p.xy*f*1.7+9.))*.6);
      vec3 g=mix(R(126.,208.,118.),R(98.,190.,114.),ks(.55,gr(p.xy*f*1.5+3.))); g=mix(g,R(178.,232.,120.),ks(.70,gr(p.xy*f*2.3+20.))*.6); c=mix(k,g,y); c=mix(c,R(116.,92.,112.),(1.-ks(.55,p.y*(vU.x<4.25?1.:3.)+n))*.55); }
    else if(KD(6.)){ float s=fract(vU.y); c=mix(c,R(255.,112.,98.),ks(.0,s)*(1.-ks(.5,s))); c*=mix(.95,1.04,gr(p.xy*3.)); isl=.12; }
    else if(KD(7.)){ float n=gr(vec2(vU.y*34.,p.y*1.1+p.x*.7)); c*=mix(.86,1.08,n); c=mix(c,c*.62,(1.-ks(.10,abs(gr(vec2(vU.y*13.+5.,(p.x+p.y)*.6))-.5)))*.55); isl=.10; }
    else if(KD(9.)){ float n=gr(p.xy*3.2); float od=abs(fract(vU.y*7.)-.5); c=mix(c,c*vec3(.80,.86,.96),(1.-ks(.09,od))*.7); isl=.15; }
    else if(KD(13.)){ float al=p.y+.055*sin(p.x*5.+.6)-.06*p.x*p.x; float be=1.-ks(-.045,al); c=mix(mix(R(72.,158.,214.),R(40.,108.,186.),ks(.13,al)),R(236.,248.,252.),be); c=mix(c,R(116.,196.,232.),(1.-ks(.030,abs(al-.035)))*.8); c=mix(c,R(158.,222.,244.),(1.-ks(.035,length((p.xy-vec2(.10+.12*floor(p.x*4.),.165))*vec2(.6,1.))))*.5);
      float ag=abs(p.y-(-.052+.050*smoothstep(.70,.58,p.x)))-.0; c=mix(c,R(43.,21.,64.),(1.-ks(.0085,ag))*step(.59,p.x)*step(p.x,.92)); c=mix(c,R(255.,150.,170.),(1.-ks(1.,length((p.xy-vec2(.565,-.055))/vec2(.048,.030))))*.65); isl=.55; }
    else if(KD(15.)){ float s=vU.y; c=mix(c,R(255.,255.,255.),ks(.62,s)); c=mix(c,R(64.,160.,206.),ks(.50,s)*(1.-ks(.62,s))); c=mix(c,c*.70,(1.-ks(.045,abs(fract(s*6.)-.5)))*.45); isl=.35; }
    else if(KD(16.)){ vec2 q=vec2(p.x*2.2+.5*mod(floor(p.y*2.4),2.),p.y*2.4); vec2 f=fract(q)-vec2(.5,.95); c=mix(c,c*.66,(1.-ks(.06,abs(length(f*vec2(1.,.9))-.55)))*.6); isl=.12; }
    else if(KD(17.)){ float r=vU.y; c=mix(R(255.,214.,96.),c,ks(.20,r)); c=mix(c,R(255.,226.,238.),(1.-ks(.07,abs(r-.36)))*.7); isl=.2; }
    else if(KD(18.)){ float y=vU.y; c=mix(c,R(255.,255.,255.),(1.-ks(.05,abs(fract(vU.x*1.)-.5)))); c=mix(c,R(255.,196.,70.),ks(.28,y)*(1.-ks(.40,y))); c=mix(c,R(255.,120.,110.),ks(.40,y)*(1.-ks(.52,y))); isl=.55; }
    else if(KD(5.)){ float k=vU.y; float e=k*5.+.10*(gr(vec2(p.x*2.,p.y))-.5); c=mix(R(255.,250.,240.),R(238.,92.,84.),ks(.5,fract(e))*step(k,1.)); float r=floor(p.y*2.2); c=mix(c,c*.86,(1.-ks(.05,abs(fract(p.y*2.2)-.5)))*step(.45,hs(vec2(floor(p.x*1.3+r*.5),r)))*.6); isl=.18; }
    else if(vU.x>18.8){ vec2 q=vec2(vU.x-20.,vU.y); float r=length(q); c=mix(c,R(43.,21.,64.),1.-ks(.80,r)); c=mix(c,vec3(1.),1.-ks(.27,length(q-vec2(.20,.28)))); c=mix(c,vec3(1.),1.-ks(.13,length(q-vec2(-.24,-.24)))); isl=0.; }
    else if(vU.x>8.&&vU.x<12.){ vec2 q=vec2(vU.x-10.,vU.y); isl=.45; float r=length(q), an=atan(q.x,q.y), ku=abs(mod(an+.6283,1.2566)-.6283)*r;
      c=mix(c,min(c*1.25+.10,1.),(1.-ks(.030,length(vec2(ku,fract(r*9.)/9.-.055))))*step(.30,r)*step(r,.53)*.9);
      vec2 e=vec2(abs(q.x)-.12,q.y-.045); c=mix(c,R(43.,21.,64.),1.-ks(1.,length(e/vec2(.055,.075)))); c=mix(c,vec3(1.),1.-ks(.022,length(e-vec2(.014,.026)))); c=mix(c,R(255.,120.,150.),(1.-ks(1.,length((vec2(abs(q.x)-.21,q.y+.035))/vec2(.05,.033))))*.7);
      vec2 m=q-vec2(0.,-.04); c=mix(c,R(43.,21.,64.),(1.-ks(.016,abs(length(m)-.07)))*step(m.y,-.012)); }`;
  function cift(G, har, kalin) { // boya + mürekkep
    const m = kanca(MV.boya({ isl: .22, yum: .06, desen: DESEN }), har), k = kanca(MV.kontur(kalin || 7, { geri: .02 }), har), g = new THREE.Group(); m.vertexColors = true;
    g.add(new THREE.Mesh(G[0], m), new THREE.Mesh(G[1], k)); g.children.forEach(o => { o.frustumCulled = false; }); return g;
  }

  /* ---------- kıyı çizgisi (hilal koy) ---------- */
  const ust = (a, b, x) => { x = MV.kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const KIYI = x => -12.5 + 1.1 * Math.sin(x * .11 + .6) + .6 * Math.sin(x * .27) - 12 * ust(-6, -34, x) - 15 * ust(40, 78, x);
  const ADA = dizi(12, () => v4(0, 0, 0, 0)), GOL = dizi(12, () => v4(0, 0, 0, 0)); let nA = 0, nG = 0;
  const kopukle = (x, z, a, b) => { if (nA < 11) ADA[nA++].set(x, z, a, b); }, golgele = (x, z, a, b) => { if (nG < 12) GOL[nG++].set(x, z, a, b); };

  /* ---------- gök + deniz + kum: tek tam ekran boyama ---------- */
  function arka() {
    const sic = dizi(3, () => v4(0, 0, 9, 1));
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uZ: ort.uZ, uAda: { value: ADA }, uGol: { value: GOL }, uSic: { value: sic }, uOrtam: MV.ortam },
      vertexShader: 'varying vec3 vR; void main(){ vec4 a=inverse(projectionMatrix)*vec4(position.xy,1.,1.); vR=mat3(inverse(viewMatrix))*(a.xyz/a.w); gl_Position=vec4(position.xy,1.,1.); }',
      fragmentShader: `precision highp float; varying vec3 vR; uniform float uZ; uniform vec4 uAda[12],uGol[12],uSic[3]; uniform vec3 uOrtam;
      float hs(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float gr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      vec3 dit(){ return vec3((fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.); }
      float badem(vec2 f,float l,float k,float w){ float dx=abs(f.x-.5)/max(l,.001); if(dx>1.) return 0.; float h=k*(1.-dx*dx); return smoothstep(h+w,h-w,abs(f.y-.5))*smoothstep(0.,.25,h/max(w,1e-4)*.5); }
      void main(){
        float dz=max(-vR.z,.05), e=vR.y/dz, a=vR.x/dz, pe=max(fwidth(e),1e-5); vec3 c;
        /* gök */
        float g=max(e,0.); vec3 s=mix(vec3(.90,.968,.985),vec3(.62,.885,.985),smoothstep(0.,.17,g)); s=mix(s,vec3(.36,.755,.965),smoothstep(.12,.46,g)); s=mix(s,vec3(.27,.66,.93),smoothstep(.42,1.,g));
        s=mix(s,vec3(1.,.945,.875),.42*exp(-g*14.)); float gu=length(vec2(a+.62,e-.62)); s=mix(s,vec3(1.,.985,.88),.62*exp(-gu*gu*5.)); 
        float te=e*26.+gr(vec2(a*5.,e*9.))*1.7; s+=.010*(smoothstep(.3,.7,fract(te))-.5)*smoothstep(.03,.12,g); // fırça izi
        c=s;
        if(e<0.){
          float D=cameraPosition.y/max(-e,1e-5), z=cameraPosition.z-D, x=cameraPosition.x+a*D, pz=D*D/cameraPosition.y*pe, px=D*pe;
          float kz=-12.5+1.1*sin(x*.11+.6)+.6*sin(x*.27)-12.*smoothstep(-6.,-34.,x)-15.*smoothstep(40.,78.,x), d=kz-z; // d>0 deniz
          /* üç ağır dalga */
          float E=-.3, kopuk=0., golge=0., sirt=0., ince=0.;
          for(int i=0;i<3;i++){
            float fi=float(i), t=fract(uZ/17.+fi/3.), sa=clamp(t/.76,0.,1.), ge=clamp((t-.76)/.24,0.,1.), es=sa*sa*(3.-2.*sa); es=mix(es,sa*sa,.35); float gs=ge*ge*(3.-2.*ge);
            float L=mix(mix(15.,-1.9,es),.2,gs), am=(.25+.55*es)*(1.-gs*.7); L-=am*(sin(x*.33+fi*2.1)+.55*sin(x*.74+fi*4.+uZ*.2)+.25*sin(x*1.6-uZ*.3+fi)); E=min(E,L);
            float k=smoothstep(0.,.12,t)*(1.-smoothstep(.25,.95,ge)), q=d-L, dl=abs(sin(x*.62+fi*1.7+.3*sin(x*.3)+uZ*.05)), dl2=abs(sin(x*1.1+fi*3.1-uZ*.04));
            float th=(.10+1.75*es*es)*(.42+.40*dl+.18*dl2)*(1.+.5*gs); float m=smoothstep(-pz,pz,q)*smoothstep(th+pz,th-pz,q); kopuk=max(kopuk,m*k);
            float t2=th+.35+.8*es; ince=max(ince,smoothstep(pz*1.2,0.,abs(q-t2)-(.05+.16*es*dl))*k*.7);
            golge=max(golge,smoothstep(-.75,-.05,q)*smoothstep(pz,-pz,q)*k*es); sirt=max(sirt,smoothstep(4.2*es+.6,0.,q)*step(0.,q)*k*(1.-gs*.6)*es);
          }
          /* deniz: kıyıdan ufka katman katman turkuaz, kenarları fırça gibi dalgalı */
          float dv=d+(gr(vec2(x*.09,d*.12))-.5)*min(d,30.)*.55, l=log(1.+max(dv,0.)); vec3 w=mix(vec3(.80,.985,.925),vec3(.50,.925,.885),smoothstep(.4,1.9,l)); w=mix(w,vec3(.255,.815,.855),smoothstep(1.75,2.75,l)); w=mix(w,vec3(.27,.765,.88),smoothstep(2.7,3.7,l)); w=mix(w,vec3(.33,.745,.90),smoothstep(3.7,4.7,l));
          w=mix(w,vec3(.80,.955,.965),.72*smoothstep(-.035,0.,e)*smoothstep(-.035,0.,e)); w=mix(w,vec3(.86,1.,.95),sirt*.55);
          /* sığ suda ışık ağı */
          vec2 ka=vec2(x*.55,z*.34)+.5*vec2(sin(z*.5+uZ*.5),sin(x*.6-uZ*.4)); float kn=abs(gr(ka+uZ*.05)-.5)+abs(gr(ka*1.7-uZ*.04+9.)-.5)*.5; w=mix(w,vec3(.92,1.,.96),smoothstep(.12,.05,kn)*smoothstep(17.,3.,d)*smoothstep(1.6,.4,pz)*.42);
          /* badem biçimli pırıltılar, dünyaya sabit sıralar */
          float q=log(30.-min(z,0.))*9., wq=9./(30.-min(z,0.))*pz, sr=floor(q), dc=exp((sr+.5)/9.), cw=dc*.15, X=x/cw+hs(vec2(sr,3.))*9.+uZ*.03*(hs(vec2(sr,8.))-.5), id=floor(X), h1=hs(vec2(id,sr)+41.);
          float pr=badem(vec2(fract(X),fract(q)),(.16+.26*hs(vec2(id,sr)+7.))*(.55+.45*sin(uZ*(.5+.5*h1)+h1*40.)),.15,wq)*step(.44,h1)*smoothstep(3.,9.,d);
          w=mix(w,h1>.74?mix(w,vec3(.06,.55,.76),.38):vec3(.93,1.,.98),pr*(h1>.74?1.:.55)*(1.-smoothstep(120.,260.,D)*.6));
          float gx=(a+.42+.03*sin(z*.3+uZ))/(.10+.10*smoothstep(0.,-.12,e)); w+=vec3(.15,.12,.04)*exp(-gx*gx);
          for(int i=0;i<12;i++){ vec4 A=uAda[i]; if(A.z<=0.) continue; vec2 r=vec2(x-A.x,z-A.y); // ada dibi: yansıma + köpük halkası
            float yk=smoothstep(1.15,.75,abs(r.x)/A.z+.10*sin(z*1.3+uZ*.7))*step(0.,r.y)*smoothstep(A.w*4.5,A.w*.6,r.y); w=mix(w,vec3(.13,.62,.70),yk*.42);
            float R=length(r/A.zw), an=atan(r.y,r.x), wo=1.10+.05*sin(an*7.+uZ*.7)+.035*sin(an*13.-uZ*.5), pr2=max(px/A.z,pz/A.w); w=mix(w,vec3(1.),smoothstep(wo+pr2,wo-pr2,R)*.95); float w2=wo+.22+.06*sin(uZ*.6+an*3.); w=mix(w,vec3(1.),smoothstep(.028+pr2,.028-pr2*.5,abs(R-w2))*.55); }
          for(int i=0;i<3;i++){ vec4 S=uSic[i]; if(S.z>2.2) continue; float y=S.z/2.2, R=length(vec2(x-S.x,(z-S.y)*.55))/S.w, an=atan(z-S.y,x-S.x), r0=.5+2.2*sqrt(y); // su halkaları
            for(int j=0;j<2;j++){ float rr=r0*(1.-.38*float(j))+.07*sin(an*9.+S.x); w=mix(w,vec3(1.),smoothstep(.17*(1.-y)+pz*.5/S.w,0.,abs(R-rr))*(1.-y)*1.); } }
          /* kum */
          float yk=smoothstep(-12.,20.,z); vec3 k=mix(vec3(1.,.955,.81),vec3(1.,.885,.655),yk); k=mix(k,vec3(.975,.835,.60),smoothstep(8.,34.,z)*.8);
          float pa=gr(vec2(x*.16,z*.30))*.7+gr(vec2(x*.5,z*.8)+7.)*.3; k=mix(k,k*vec3(.955,.90,.845),smoothstep(.52-.02,.52+.02+pz*.1,pa)*.55); k=mix(k,vec3(1.,.965,.83),smoothstep(.34,.30,pa)*.55);
          float isl=.9+.45*sin(x*.5+1.)+.2*sin(x*1.3), wt=smoothstep(-isl-1.5,-isl-1.3+pz,d); k=mix(k,vec3(.905,.765,.57),wt*.60); k=mix(k,vec3(.80,.93,.90),wt*smoothstep(-2.4,0.,d)*.45);
          float rq=z*.62+.35*sin(x*.45)+.2*sin(x*1.1+1.), rs=floor(rq), rX=x*.17+hs(vec2(rs,5.))*9., ri=floor(rX), rh=hs(vec2(ri,rs)+77.); k=mix(k,vec3(.90,.71,.46),badem(vec2(fract(rX),fract(rq)),.18+.26*rh,.075,.62*pz)*step(.55,rh)*(1.-wt)*.55);
          vec2 bn=vec2(x,z*.7)*1.15, bc=floor(bn), bf=fract(bn)-.5-vec2(hs(bc+3.)-.5,hs(bc+9.)-.5)*.6; float hk=hs(bc+17.), rr=.035+.05*hk; k=mix(k,hk>.88?vec3(1.,.985,.92):vec3(.86,.67,.44),smoothstep(rr+px,rr-px,length(bf))*step(.62,hk)*(1.-wt)*.55);
          for(int i=0;i<12;i++){ vec4 A=uGol[i]; if(A.z<=0.) continue; float R=length(vec2(x-A.x,z-A.y)/A.zw)+.05*sin(x*2.3+z)+.04*sin(x*5.1-z*2.); k*=mix(vec3(1.),vec3(.80,.685,.70),smoothstep(1.04,.94,R)*.85); }
          float su=smoothstep(-pz,pz,d-E); k=mix(k,vec3(.79,.60,.42),golge*.5*(1.-su)); w=mix(w,vec3(.14,.62,.72),golge*.42); k=mix(k,w,su); k=mix(k,vec3(1.),ince*su*.8); k=mix(k,vec3(1.),kopuk);
          c=mix(c,k,smoothstep(0.,-pe*1.5,e));
        }
        gl_FragColor=vec4(c*uOrtam+dit(),1.);
      }` });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; o.renderOrder = -100; o.userData.sic = sic; return o;
  }

  /* ---------- bulutlar: tuvale boyanmış üç küme bulut, tek ağ ---------- */
  function bulutDoku() {
    const k = document.createElement('canvas'); k.width = 1024; k.height = 1024; const x = k.getContext('2d'), L = [
      [512, 250, 1, [[-330, 40, 62], [-250, -5, 88], [-140, -62, 112], [5, -112, 132], [150, -50, 118], [262, 5, 88], [345, 48, 56], [-60, 10, 110], [80, 20, 110], [200, 40, 80], [-190, 40, 80]]],
      [270, 660, .62, [[-300, 40, 60], [-190, -30, 104], [-30, -85, 128], [130, -20, 108], [260, 38, 66], [-90, 30, 90], [50, 40, 90]]],
      [770, 660, .62, [[-300, 45, 55], [-200, 0, 80], [-80, -30, 96], [40, -100, 118], [170, -40, 104], [290, 40, 60], [0, 30, 100], [120, 40, 90]]]];
    for (const [cx, cy, s, P] of L) {
      const yol = b => { x.beginPath(); for (const p of P) { x.moveTo(cx + (p[0] + p[2] + b) * s, cy + p[1] * s); x.arc(cx + p[0] * s, cy + p[1] * s, (p[2] + b) * s, 0, 7); } const X0 = P[0][0], X1 = P.reduce((a, q) => Math.max(a, q[0]), 0); x.rect(cx + X0 * s, cy + 30 * s, (X1 - X0) * s, 90 * s); }, taban = cy + 96 * s;
      x.save(); x.beginPath(); x.rect(0, cy - 400 * s, 1024, 400 * s + 96 * s + 6 * s); x.clip(); yol(7); x.fillStyle = '#a9cbea'; x.fill(); x.restore();
      x.save(); x.beginPath(); x.rect(0, cy - 400 * s, 1024, 496 * s); x.clip(); yol(0); x.clip(); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1024, 1024);
      let d = x.createLinearGradient(0, cy - 60 * s, 0, taban); d.addColorStop(0, 'rgba(214,226,250,0)'); d.addColorStop(1, 'rgba(196,212,246,.95)'); x.fillStyle = d; x.fillRect(0, 0, 1024, 1024);
      for (const p of P) { // her topağın gölgeli altı ve ışıklı tepesi
        const X = cx + p[0] * s, Y = cy + p[1] * s, r = p[2] * s; x.save(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.clip(); x.fillStyle = 'rgba(206,220,249,.55)'; x.fillRect(X - r, Y - r, 2 * r, 2 * r); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - r * .13, Y - r * .17, r * .97, 0, 7); x.fill(); x.restore(); }
      d = x.createLinearGradient(0, cy, 0, taban); d.addColorStop(0, 'rgba(200,214,248,0)'); d.addColorStop(1, 'rgba(192,208,245,.9)'); x.fillStyle = d; x.fillRect(0, 0, 1024, 1024);
      x.lineCap = 'round'; x.strokeStyle = 'rgba(160,186,232,.75)'; x.lineWidth = 5 * s; for (const p of P.slice(1, 5)) { x.beginPath(); x.arc(cx + (p[0] + p[2] * .12) * s, cy + (p[1] + p[2] * .25) * s, p[2] * .62 * s, .5, 1.7); x.stroke(); }
      x.restore();
    }
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function bulutlar() {
    const P = [], U = [], A = [], I = [], ME = [], B = [ // x, y, genişlik, küme, saydamlık, z
      [-62, 46, 44, 0, 1, -112], [6, 40, 30, 1, .95, -108], [64, 50, 50, 0, .95, -114], [112, 42, 34, 2, .95, -110], [30, 74, 46, 2, .9, -112], [-26, 88, 52, 0, .9, -114], [84, 92, 54, 1, .9, -114],
      [-34, 21, 16, 2, .7, -100], [22, 18, 13, 1, .6, -98], [50, 22, 15, 2, .55, -100], [92, 20, 18, 1, .7, -100]], K = [[0, .5, 1, 1], [0, .25, .5, .5], [.5, .25, 1, .5]];
    B.forEach((b, i) => { const k = K[b[3]], h = b[2] * (b[3] ? .5 : .5), n = i * 4; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => { P.push(b[0] + q[0] * b[2] / 2, b[1] + q[1] * h / 2, b[5]); U.push(q[0] < 0 ? k[0] : k[2], q[1] < 0 ? k[1] : k[3]); A.push(b[4], i); ME.push(b[0]); }); I.push(n, n + 1, n + 2, n, n + 2, n + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aB', new THREE.Float32BufferAttribute(A, 2)); g.setAttribute('aM', new THREE.Float32BufferAttribute(ME, 1)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ blending: 5, blendSrc: 201, blendDst: 205, blendEquation: 100, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uZ: ort.uZ, uD: { value: bulutDoku() }, uOrtam: MV.ortam },
      vertexShader: 'attribute vec2 aB; attribute float aM; varying vec2 vU; varying float vA; uniform float uZ; void main(){ vU=uv; vA=aB.x; vec3 p=position; p.xz+=(p.x-aM)*(normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]))-vec2(1.,0.)); p.x+=sin(uZ*.02+aB.y*1.7)*7.; p.y+=.35*sin(uZ*.21+aB.y)+max(0.,cameraPosition.y-11.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: 'uniform sampler2D uD; uniform vec3 uOrtam; varying vec2 vU; varying float vA; void main(){ vec4 d=texture2D(uD,vU); gl_FragColor=vec4(mix(d.rgb,vec3(.72,.89,.985),(1.-vA)*.6)*uOrtam,d.a*vA);\n#include <colorspace_fragment>\ngl_FragColor.rgb*=gl_FragColor.a; }' });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -99; o.userData.doku = m.uniforms.uD.value; return o;
  }

  /* ---------- parça ustaları ---------- */
  const uvYaz = (g, f) => { const P = g.attributes.position, U = []; for (let i = 0; i < P.count; i++) { const u = f(P.getX(i), P.getY(i), P.getZ(i)); U.push(u[0], u[1]); } g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };
  const kutu = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.clearGroups(); return g; };
  const rn = MV.rasgele(4711);
  function gurultu(x, y, z) { const h = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), L = MV.kar;
    return L(L(L(h(i, j, k), h(i + 1, j, k), u), L(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), L(L(h(i, j, k + 1), h(i + 1, j, k + 1), u), L(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); }
  /* kaya: yontulmuş, tepesi yeşil. ot 0..1.5 yeşillik */
  function kaya(Y, x, y, z, s, toh, ot, kucuk, ay) {
    const g = new THREE.SphereGeometry(1, MV.pc ? (s[0] < 4 ? 22 : 34) : s[0] < 4 ? 14 : 34, MV.pc ? (s[0] < 4 ? 15 : 22) : s[0] < 4 ? 9 : 20); g.rotateY(-PI / 2); g.deleteAttribute('uv'); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { let a = P.getX(i), b = P.getY(i), c = P.getZ(i); const n = gurultu(a * 1.7 + toh, b * 1.4, c * 1.7) - .5, n2 = gurultu(a * 4 + toh, b * 3, c * 4) - .5, r = 1 + n * .55 + n2 * .20, kat = Math.round((b + n2 * .1) * 4) / 4; b = MV.kar(b, kat, .45); P.setXYZ(i, a * r, b * r, c * r); }
    g.applyMatrix4(yer3(x, y, z, s, 0, ay || 0, 0)); g.computeVertexNormals(); const N = g.attributes.normal, U = []; for (let i = 0; i < P.count; i++) U.push(kucuk ? 4.6 : 4, MV.kis((N.getY(i) * .6 + (P.getY(i) - y) / s[1] * 1.1 - .28) * 1.1 * ot, 0, 1) + (ot > 9 ? 1.6 : 0)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); Y.koy(g, 'ffffff', { uvli: 1 });
  }
  /* ot öbeği: üç kenarlı, uca doğru incelen kıvrık yapraklar */
  function otlar(Y, x, z, n, boy, y0) { BL.push([x, (y0 || 0) - .10 * boy, z, 3 + n % 2, 1.75 * boy, n % 3 ? 1 : -1]); }
  /* boyalı bitkiler: palmiye tacı (2), ebegümeci çalısı, iki ot öbeği; kameraya döner, rüzgârda salınır. BL: [x, y, z, hücre, en, ayna] */
  let BL = []; const HB = [[0, 0, 512, .5, .53], [512, 0, 512, .5, .53], [0, 512, 512, .5, 0], [512, 512, 256, .5, 0], [768, 512, 256, .5, 0]];
  function bitkiDoku() {
    const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'), r = MV.rasgele(6), YB = MV.yaprakBoya, MK = '#1f3f4a'; c.lineJoin = c.lineCap = 'round';
    const serit = (x, y, l, a, dolgu, en) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -l * .05); c.quadraticCurveTo(l * .45, -l * .17, l, 0); c.quadraticCurveTo(l * .45, l * .15, 0, l * .05); c.closePath(); if (en) { c.strokeStyle = MK; c.lineWidth = en * 2; c.stroke(); } c.fillStyle = dolgu; c.fill(); c.restore(); };
    const dal = (cx, cy, a0, L, egim, R) => { const yon = Math.cos(a0) >= 0 ? 1 : -1, M = 15, S = []; let x = cx, y = cy, a = a0; for (let i = 0; i <= M; i++) { S.push([x, y, a]); a -= yon * egim * (.35 + 1.3 * i / M) / M; x += Math.cos(a) * L / M; y -= Math.sin(a) * L / M; }
      const Y = []; S.forEach(([x, y, a], i) => { if (i < 2) return; const u = i / M, l = L * (.12 + .34 * Math.pow(Math.sin(PI * Math.min(1, .16 + u * .72)), .9)) * (u > .93 ? .75 : 1), ac = 1.02 - .62 * u; for (const y2 of [1, -1]) { let q = a + y2 * ac; const asa = -PI / 2, f = Math.atan2(Math.sin(asa - q), Math.cos(asa - q)); q += f * .20; Y.push([x, y, l * (.94 + .12 * r()), -q, y2 * yon > 0 ? R[1] : R[2]]); } }); Y.push([S[M][0], S[M][1], L * .16, -S[M][2], R[1]]);
      Y.forEach(q => serit(q[0], q[1], q[2], q[3], MK, 3.4)); Y.forEach(q => { const g = c.createLinearGradient(q[0], q[1], q[0] + Math.cos(q[3]) * q[2], q[1] + Math.sin(q[3]) * q[2]); g.addColorStop(0, R[0]); g.addColorStop(.55, q[4]); g.addColorStop(1, q[4]); serit(q[0], q[1], q[2], q[3], g); c.save(); c.globalAlpha = .55; c.strokeStyle = R[0]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + Math.cos(q[3]) * q[2] * .8, q[1] + Math.sin(q[3]) * q[2] * .8); c.stroke(); c.restore(); });
      c.beginPath(); S.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = R[3]; c.lineWidth = 5; c.stroke(); };
    const ARK = ['#1f7a68', '#2f9f78', '#3fb084', '#6fc99a'], ON = ['#2f9a66', '#5fcf72', '#9be578', '#e2f8a0'];
    const palm = (X, k) => { c.save(); c.translate(X, 0); c.beginPath(); c.rect(2, 2, 508, 508); c.clip(); const cx = 256, cy = 240; [[2.75, 188, 1.5], [.4, 186, 1.5], [1.85, 178, 1.3], [1.25, 178, 1.3]].forEach(q => dal(cx, cy, q[0] + k * .06, q[1], q[2], ARK)); [[3.35, 176, 1.25], [-.25, 176, 1.25], [2.35, 196, 1.75], [.80, 198, 1.75], [1.62 + k * .1, 160, 1.5]].forEach(q => dal(cx, cy, q[0] - k * .05, q[1], q[2], ON));
      [[-20, 26, 21], [22, 24, 21], [2, 40, 23]].forEach(q => { c.beginPath(); c.arc(cx + q[0], cy + q[1], q[2], 0, 7); c.lineWidth = 8; c.strokeStyle = '#3a1c3c'; c.stroke(); const g = c.createRadialGradient(cx + q[0] - 8, cy + q[1] - 9, 2, cx + q[0], cy + q[1], q[2] * 1.1); g.addColorStop(0, '#dfa07a'); g.addColorStop(.5, '#b0714c'); g.addColorStop(1, '#77443f'); c.fillStyle = g; c.fill(); }); c.restore(); }; palm(0, 0); palm(512, 1);
    c.save(); c.translate(6, 512 + 26); YB.tac(c, 500, r, { murekkep: '#1f3f4a', koyu: '#2f8f66', orta: '#4fb869', acik: '#86d868', isik: '#c8f08a' }, 'cali'); // ebegümeci
    [[120, 330, 44, '#ff8fb8', '#ff5f9a'], [232, 236, 50, '#ffa988', '#ff7a62'], [352, 300, 46, '#ff8fb8', '#ff5f9a'], [262, 372, 44, '#ffc2dc', '#ff8fb8'], [426, 372, 38, '#ffa988', '#ff7a62']].forEach(([x, y, q, a, b], i) => { const T = k => { for (let j = 0; j < 5; j++) { const f = j * 1.2566 + i; c.beginPath(); c.ellipse(x + Math.cos(f) * q * .56, y + Math.sin(f) * q * .56, q * .56 + k, q * .46 + k, f, 0, 7); c.fill(); } }; c.fillStyle = '#5a1f4e'; T(5); for (let j = 0; j < 5; j++) { const f = j * 1.2566 + i, g = c.createRadialGradient(x, y, q * .1, x, y, q * 1.12); g.addColorStop(0, b); g.addColorStop(.45, a); g.addColorStop(1, '#fff0f2'); c.fillStyle = g; c.beginPath(); c.ellipse(x + Math.cos(f) * q * .56, y + Math.sin(f) * q * .56, q * .56, q * .46, f, 0, 7); c.fill(); c.strokeStyle = b; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#ffd95e'; c.beginPath(); c.arc(x, y, q * .22, 0, 7); c.fill(); c.strokeStyle = '#ffd95e'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + q * .35, y - q * .45); c.stroke(); }); c.restore();
    const ot = (X, n, k) => { c.save(); c.translate(X, 512); c.beginPath(); c.rect(1, 1, 254, 254); c.clip(); const B = []; for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) / ((n - 1) / 2), l = (176 - 66 * Math.abs(q)) * (.84 + .3 * r()), x = 128 + q * 26, X2 = x + q * l * .62 + (r() - .5) * 14, Y2 = 236 - l * (1 - .34 * q * q), mx = x + q * l * .12, my = 236 - l * .62; B.push([Math.abs(q), () => { c.beginPath(); c.moveTo(x - 11, 240); c.quadraticCurveTo(mx - 11, my, X2 - 2, Y2); c.quadraticCurveTo(X2 + 3, Y2 - 2, X2 + 3, Y2 + 3); c.quadraticCurveTo(mx + 13, my + 6, x + 11, 240); c.closePath(); c.lineWidth = 8; c.strokeStyle = MK; c.stroke(); const g = c.createLinearGradient(x, 240, X2, Y2); g.addColorStop(0, '#3f9a68'); g.addColorStop(.5, ['#79cf68', '#93db6a', '#66c274'][i % 3]); g.addColorStop(1, '#e6f79a'); c.fillStyle = g; c.fill(); c.beginPath(); c.moveTo(x, 236); c.quadraticCurveTo(mx, my + 4, X2, Y2 + 8); c.strokeStyle = 'rgba(240,255,190,.55)'; c.lineWidth = 2.5; c.stroke(); }]); } B.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
      if (k) [[70, 150], [190, 132], [132, 92]].forEach(([x, y]) => { for (const e of [4, 0]) for (let j = 0; j < 5; j++) { c.fillStyle = e ? '#5a2f6e' : '#fff3fa'; c.beginPath(); c.arc(x + Math.cos(j * 1.257) * 11, y + Math.sin(j * 1.257) * 11, 9 + e, 0, 7); c.fill(); } c.fillStyle = '#ffc94f'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); });
      c.fillStyle = '#f8d99a'; c.strokeStyle = '#d9a86a'; c.lineWidth = 3; c.beginPath(); c.ellipse(128, 246, 70, 16, 0, PI, 0); c.fill(); c.beginPath(); c.ellipse(128, 246, 70, 16, 0, PI * 1.05, PI * 1.6); c.stroke(); c.restore(); }; ot(512, 9, 0); ot(768, 8, 1);
    const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }
  function bitkiler() {
    BL.sort((a, b) => a[2] - b[2]); const P = [], U = [], M = [], I = []; BL.forEach(([x, y, z, k, w, ay]) => { const [X, Y, W, ax, ae] = HB[k], n = 4, b = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n; P.push(x + (u - ax) * w, y + (v - ae) * w, z); U.push((X + 2 + (ay > 0 ? u : 1 - u) * (W - 4)) / 1024, 1 - (Y + 2 + (1 - v) * (W - 4)) / 1024); M.push(x, k < 2 ? (Math.abs(u - .5) * 2) ** 1.5 * .055 * w : v * v * .05 * w, k < 2 ? 1 : 0); if (i && j) { const q = b + j * (n + 1) + i; I.push(q - n - 2, q - n - 1, q - 1, q - 1, q - n - 1, q); } } }); BL = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { uZ: ort.uZ, uRuz: ort.uRuz, uD: { value: bitkiDoku() }, uOrtam: MV.ortam }, vertexShader: 'attribute vec3 aM; varying vec2 vU; varying float vS; uniform float uZ,uRuz; void main(){ vU=uv; vec3 p=position; float s=sin(uZ*1.5+aM.x+p.y*.35)*(1.+1.6*uRuz)+.35*sin(uZ*3.1+aM.x*2.+p.x)+1.2*uRuz; p.x+=aM.y*s*(1.-.5*aM.z); p.y+=aM.y*aM.z*sin(uZ*1.7+p.x*.8+aM.x)*(.8+uRuz); p.xz+=(p.x-aM.x)*(normalize(vec2(viewMatrix[0][0],viewMatrix[2][0]))-vec2(1.,0.)); vS=clamp((-position.z-8.)/60.,0.,.5); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: `uniform sampler2D uD; uniform vec3 uOrtam; varying vec2 vU; varying float vS; void main(){ vec4 c=texture2D(uD,vU,-.6); if(c.a<.35) discard; gl_FragColor=vec4(mix(c.rgb,vec3(.50,.80,.90),vS)*uOrtam,smoothstep(.35,.75,c.a));
        #include <colorspace_fragment>
      }` }), o = new THREE.Mesh(g, m); o.name = 'bitki'; o.frustumCulled = false; o.renderOrder = -10; o.userData.doku = m.uniforms.uD.value; return o;
  }
  function flama(Y, x, y, z, L, h, renk, olcek) { const P = [], I = [], A = [], M = 8; for (let i = 0; i <= M; i++) { const t = i / M; for (const zz of [.02, -.02]) for (const e of [1, 0, -1]) { P.push(x + t * L, y - .2 * h * t + e * h * (1 - t * .92), z + zz * L); A.push(t); } if (i) { const b = i * 6, c = b - 6; for (const [m, n, f] of [[0, 1, 1], [1, 2, 1], [3, 4, -1], [4, 5, -1], [3, 0, 1], [2, 5, 1]]) f > 0 ? I.push(c + m, c + n, b + m, b + m, c + n, b + n) : I.push(c + m, b + m, c + n, b + m, b + n, c + n); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); Y.koy(g, renk, { o: [4, 0, 0, olcek] }); }
  const goz = (Y, x, y, z, r, ry, o) => { const g = kure(MV.pc ? 14 : 10, MV.pc ? 10 : 6); uvYaz(g, (a, b) => [20 + a, b]); return Y.koy(g, 'ffffff', { m: yer3(x, y, z, [r, r * 1.12, r * .55], 0, ry || 0, 0), uvli: 1, o, ince: .02 }); };

  /* ---------- deniz feneri adacığı ---------- */
  function fener(Y, X, Z) {
    kaya(Y, X, .2, Z, [9.5, 3.4, 5], 3.1, 1.2); kaya(Y, X - 7.5, -.2, Z + 1.5, [4.2, 2.2, 3], 8.4, .8); kaya(Y, X + 8, -.2, Z + 1, [3.6, 2.7, 3], 5.2, .9); kaya(Y, X + 12.6, -.3, Z + 2, [1.5, 1.3, 1.4], 1.7, 0);
    kopukle(X, Z + 1, 11.4, 5.6); kopukle(X + 12.6, Z + 2, 1.9, 1.7);
    const x = X + 1.6, y = 2.6, d = MV.pc ? 30 : 16, H = 11.5, r = t => 1.75 - .75 * t + .25 * Math.pow(1 - t, 5), gv = torna(dizi(13, (_, i) => [r(i / 12), i / 12 * H]), d);
    uvYaz(gv, (a, b) => [5, b / H * .999]); const M = yer3(x, y, Z, 1, 0, 0, 0); Y.koy(gv, 'ffffff', { m: M, uvli: 1 });
    const k = (g, c, uv) => Y.koy(g, c, { m: M.clone(), uv }); k(torna([[0, H - .1], [1.0, H - .1], [1.55, H + .25], [1.62, H + .3], [1.62, H + .55], [1.5, H + .6], [0, H + .6]], d), '7b6fb0');
    for (let i = 0; i < 10; i++) { const q = i / 10 * 2 * PI; k(boru([[Math.cos(q) * 1.5, H + .5, Math.sin(q) * 1.5], [Math.cos(q) * 1.5, H + 1.25, Math.sin(q) * 1.5]], .055, 4, 1), 'fff6e4'); } k(boru(dizi(17, (_, i) => [Math.cos(i / 16 * 2 * PI) * 1.5, H + 1.25, Math.sin(i / 16 * 2 * PI) * 1.5]), .07, 5, 24), 'fff6e4');
    k(torna([[0, H + .5], [.86, H + .5], [.92, H + 1.2], [.86, H + 2.0], [0, H + 2.0]], d), (a, b) => b > y + H + 1.1 && b < y + H + 1.9 ? 'fff0a0' : 'ffd55e'); for (let i = 0; i < 6; i++) { const q = i / 6 * 2 * PI + .3; k(boru([[Math.cos(q) * .93, H + .5, Math.sin(q) * .93], [Math.cos(q) * .93, H + 2, Math.sin(q) * .93]], .06, 4, 1), '7b6fb0'); }
    k(torna([[0, H + 1.95], [1.3, H + 1.95], [1.34, H + 2.08], [1.0, H + 2.5], [.5, H + 3.0], [.16, H + 3.25], [.12, H + 3.5], [.2, H + 3.62], [.12, H + 3.8], [0, H + 3.85]], d), 'ee5f59', [16, 0]);
    const kapi = (w, h, yy, zz, c) => Y.koy(yastik(egri([[-w, 0, 1], [-w, h * .6], [0, h], [w, h * .6], [w, 0, 1]], 4), .12), c, { m: yer3(x, y + yy, Z + zz, 1) }); kapi(.55, 1.9, .3, 1.86, '6a86c8'); kapi(.28, .85, 4.7, 1.36, '7c8fd0'); kapi(.25, .75, 8.2, 1.12, '7c8fd0');
    /* bekçi evi: beyaz duvar, kırmızı kiremit */
    const ex = X - 3.9, ey = 2.3, ez = Z + 1.6; Y.koy(kutu(3.6, 2.2, 2.4), 'fff4df', { m: yer3(ex, ey + 1.1, ez, 1, 0, .25, 0), uv: [1, 0] }); { const g = new THREE.CylinderGeometry(1.9, 1.9, 4.3, 3, 1); g.clearGroups(); g.rotateZ(PI / 2); g.rotateX(PI / 2 + PI); g.computeVertexNormals(); Y.koy(g, 'f0726a', { m: yer3(ex, ey + 2.75, ez, [1, .75, 1], 0, .25, 0), uv: [16, 0] }); }
    Y.koy(kutu(.55, 1.1, .55), 'd98d80', { m: yer3(ex + .9, ey + 4.1, ez - .2, 1, 0, .25, 0) }); for (const [a, w, h, c] of [[-1.0, .38, .9, '7cc7e8'], [.2, .4, 1.4, '6a86c8'], [1.2, .32, .8, '7cc7e8']]) Y.koy(yastik([[-w, 0], [-w, h], [w, h], [w, 0]], .08), c, { m: yer3(ex + a * .97 + .3, ey + (h > 1 ? .1 : .7), ez + 1.2 - a * .25, 1, 0, .25, 0) });
  }
  /* kemer kaya: hilalin ucunda, içinden deniz görünür */
  function kemer(Y, X, Z) {
    const n = MV.pc ? 34 : 20, g = MV.supur(n, MV.pc ? 16 : 10, t => { const a = PI * (1.02 - 1.04 * t); return V(Math.cos(a) * 6 + (t > .5 ? 1.2 : 0) * (t - .5), Math.sin(a) * 7.2 - .4 + .5 * Math.sin(t * 9), 0); }, t => 1.9 + .8 * Math.pow(Math.abs(t - .5) * 2, 3) + .5 * (gurultu(t * 9, 1, 2) - .5), t => 2.1 + .5 * (gurultu(t * 8, 4, 2) - .5), t => { const a = PI * (1.02 - 1.04 * t); return { x: V(Math.cos(a), Math.sin(a), 0), y: V(0, 0, 1) }; });
    g.applyMatrix4(yer3(X, 0, Z, 1, 0, .35, 0)); g.computeVertexNormals(); const N = g.attributes.normal, P = g.attributes.position, U = []; for (let i = 0; i < P.count; i++) U.push(4, MV.kis((N.getY(i) - .2) * 1.3, 0, 1) * (P.getY(i) > 5 ? 1 : 0)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); Y.koy(g, 'ffffff', { uvli: 1 });
    kaya(Y, X + 12, -.3, Z + 1, [3, 6.5, 2.6], 12.3, .9); kopukle(X - 5.6, Z + 2, 4, 3); kopukle(X + 6.6, Z - 1, 4, 3); kopukle(X + 12, Z + 1, 3.7, 3);
  }

  function ortam() {
    const Y = Yigin(), pc = MV.pc, TAC = [];
    /* uzak adalar */
    kaya(Y, -36, -.4, -96, [19, 13, 6], 2.2, 1.5); kaya(Y, -20, -.4, -94, [12, 6.5, 5], 6.6, 1.5); kopukle(-31, -94, 25, 5); kaya(Y, 104, -.4, -96, [24, 11, 6], 9.1, 1.5); kopukle(104, -95, 25, 5);
    for (const [x, y, q] of [[-45, 9.2, 2.6], [-41, 11.6, 2.4], [-36.5, 12.6, 2.8], [-32, 11.0, 2.3], [-27, 8.0, 2.2], [-20, 6.2, 2.0], [-16, 5.2, 1.7], [96, 8.6, 2.4], [101, 10.4, 2.7], [106, 10.2, 2.3], [112, 8.4, 2.2]]) kaya(Y, x, y, -93.5, [q * 1.25, q, q], x * .7, 40);
    fener(Y, 5, -47); kemer(Y, 60, -62);
    /* palmiyeler: solda büyük ikili, sağda tek, koyun iki ucunda ufaklar */
    const palm = (no, x, z, h, s, eg, bel) => { const tx = x + eg; ort.uTac.value[no].set(tx, h, 0, s); hep(palmiyeYap(Y, no, x, -.1, tx, h, s, bel, TAC, z)); golgele(x + .6, z + .25, 1.6 * s * .8, 1.0); const t = kure(pc ? 20 : 14, pc ? 6 : 4); Y.koy(t, 'ffe3a6', { m: yer3(x, 0, z, [.95 * s, .20 * s, .7 * s]), uv: [1, 0] }); };
    palm(0, -9.6, -5.5, 13.2, 2.7, 2.2, -1.5); palm(1, -14.5, -8.5, 10.2, 2.2, -2.6, .9); palm(2, 48.6, -7.0, 12.4, 2.6, -3.4, 1.7); palm(3, -25, -21, 9.5, 2.0, 1.8, -.8); palm(4, 56, -10, 9.6, 2.1, 2.2, -.8); palm(5, 73, -25, 9.5, 2.1, -1.8, .8);
    /* ebegümeci çalısı: yaprak kümesi + çiçekler (sapanın solunda ve sağ uçta) */
    const cali = (x, z, s) => { BL.push([x, -.12 * s, z, 2, 4.4 * s, s > 1.2 ? 1 : -1]);
      golgele(x + .4, z + .3, 1.9 * s, .95 * s); };
    cali(-6.6, -6.2, 1.15); cali(-16.8, -5, 1.3); cali(52.2, -5, 1.25);
    /* kuma saplı sörf tahtaları */
    const sorf = (x, z, h, eg, r) => { const g = yastik(egri([[0, 0], [-.52, .9], [-.62, 2], [-.42, 3.2], [0, 4], [.42, 3.2], [.62, 2], [.52, .9]], 5), .13); uvYaz(g, (X, y) => [18 + (X * .55), y / 4]); Y.koy(g, r, { m: yer3(x, -.5, z, h, -.08, .2, eg), uvli: 1 }); golgele(x + .5, z + .1, 1.0, .5); };
    sorf(-11.9, -4.2, 1.12, .10, '4fc3d9'); sorf(-10.7, -4.6, .95, -.10, 'b58cf0');
    /* sapanın yeri: kuma gömülü kalaslar, çevresinde çakıl ve deniz kabukları */
    for (let i = 0; i < 3; i++) { const w = 8.2 + .7 * Math.sin(i * 2.4), g = kutu(w, .22, 1.42); uvYaz(g, (X, y, zz) => [7, zz * .5 + i * 1.3]); Y.koy(g, ['e9b983', 'dda873', 'efc592', 'd9a26d', 'e6b47c'][i], { m: yer3(-1.6 + .2 * Math.sin(i * 3), -.09, -1.5 + i * 1.5, 1), uvli: 1, ince: .5 }); for (const e of [-1, 1]) Y.koy(kure(8, 5), '9c7466', { m: yer3(-1.6 + e * (w / 2 - .5), .03, -1.5 + i * 1.5, [.12, .04, .12]) }); } golgele(-1.4, .4, 4.9, 2.9);
    /* sağ uç: kumdan kale, kova-kürek */
    const kx = 44.6, kz = -4.0, d = pc ? 26 : 14, kule = (x, z, g, h, n) => { const M = yer3(kx + x * 1.9, .05, kz + z * 1.9, 1.9); Y.koy(torna([[0, -.02], [g * 1.10, -.02], [g * 1.02, h * .45], [g * .96, h * .97], [g * 1.16, h], [g * 1.18, h + .15], [g * 1.06, h + .17], [g * .86, h + .17], [g * .84, h + .06], [0, h + .06]], d), 'ffdc98', { m: M, uv: [1, 0] });
      for (let i = 0; i < n; i++) { const q = (i + .5) / n * 2 * PI + PI / 2; Y.koy(kutu(g * 2.4 / n * 1.35, .15, .10), 'ffebb8', { m: M.clone().multiply(yer3(Math.cos(q) * g * 1.02, h + .22, Math.sin(q) * g * 1.02, 1, 0, PI / 2 - q, 0)), uv: [1, 0] }); } };
    kule(0, -.12, .42, .96, 9); kule(-.64, .10, .27, .60, 7); kule(.64, .10, .27, .56, 7); Y.koy(kutu(1.9, .76, .42), 'ffdf9e', { m: yer3(kx, .36, kz + .34, 1), uv: [1, 0] });
    const delik = (x, y, z, K) => Y.koy(yastik(K, .02), '9a5a48', { m: yer3(kx + x * 1.9, .05 + y * 1.9, kz + z * 1.9, 1.9) }); delik(0, .02, .36, egri([[-.15, -.02, 1], [-.15, .22], [0, .40], [.15, .22], [.15, -.02, 1]], 4)); delik(0, .66, .30, elips(0, 0, .075, .10, 12)); delik(-.64, .36, .40, elips(0, 0, .05, .075, 10)); delik(.64, .33, .40, elips(0, 0, .05, .075, 10));
    Y.koy(boru([[0, .9], [0, 1.72]], .026, 6, 2), 'b98058', { m: yer3(kx, .1, kz - .1, 1.9) }); flama(Y, kx + .05, 3.2, kz - .1, 1.1, .32, 'c493ff', 1); Y.koy(kure(24, 5), 'ffe3a6', { m: yer3(kx, 0, kz, [2.5, .26, 1.3]), uv: [1, 0] }); golgele(kx + .5, kz + .3, 3, 1.5);
    { const F = yer3(47.6, .02, -2.6, 1.25, .1, 0, -.05), kv = (g, r, m, uv) => Y.koy(g, r, { m: m ? F.clone().multiply(m) : F.clone(), uv }); kv(torna([[0, 0], [.32, 0], [.35, .04], [.43, .60], [.49, .60], [.52, .64], [.49, .69], [.42, .69], [.40, .60], [0, .58]], d), (x, y) => y > .74 ? 'b9c8ff' : '8299fa'); kv(boru([[-.47, .64], [-.40, .92, .06], [0, 1.12, .12], [.40, .92, .06], [.47, .64]], .035, 5, 9), 'fff3c4');
      kv(yastik(dizi(10, (_, i) => { const q = PI / 2 + i * PI / 5, l = i % 2 ? .085 : .17; return [Math.cos(q) * l, Math.sin(q) * l]; }), .05), 'ffffff', yer3(0, .30, .385, 1, -.12)); kv(kure(10, 5), 'ffdf9f', yer3(0, .60, 0, [.38, .20, .38]), [1, 0]); golgele(47.8, -2.4, .9, .5); }
    /* ön kum: ot öbekleri, kabuklar, deniz yıldızları; sapan ve kule önünde seyrek ve alçak */
    const tum = (x, z, g, h) => { Y.koy(kure(pc ? 26 : 16, pc ? 7 : 5), 'fbdda2', { m: yer3(x, -.05, z, [g, h, 1.6]), uv: [1, 0], sivri: 1e3 }); };
    tum(-10, 7.5, 4.6, .8); tum(39, 11, 5, .55);
    otlar(Y, -11.6, 7.7, 7, 1.7, .35); otlar(Y, -8, 8, 6, 1.25, .4); otlar(Y, 7.4, 13.1, 8, .85); otlar(Y, 47, 5.2, 7, .55); otlar(Y, 25.6, 16.2, 5, .55); /* kuleden sonrası (x>25) kavuşma yeri: önde yalnız kısa, seyrek süs; düğmelerin altına girmesin */ otlar(Y, -7.9, -7, 6, 1.5); otlar(Y, 39.6, -8.2, 7, 1.3); otlar(Y, -20, -14, 6, 1.8); otlar(Y, 56, -14, 7, 2);
    kabuk(Y, 9.6, .42, 13.6, 1.0, .25, 'ffd3ea', 'f58fc4'); yildiz(Y, -4.4, .40, 14.5, .95, -.2, 'ff9d97'); kabuk(Y, 49.4, .22, 4.6, .62, -.2, 'e6deff', 'a996f3'); yildiz(Y, 22.8, .52, 16.8, 1.2, .25, 'd3a0f8'); kabuk(Y, 13.5, .32, 21, .85, -.15, 'fff6df', 'f2bf8a'); burgu(Y, 1.5, .24, 20, .8, 2.8, 'fff0f4', 'eab4dc'); kabuk(Y, 31, .32, 20.5, .85, .2, 'ffd3ea', 'f58fc4'); burgu(Y, 4.6, .24, 10.5, .95, .1, 'fff0f4', 'eab4dc'); burgu(Y, 29.4, .22, 12, .9, 2.9, 'fff6df', 'f2bf8a'); kabuk(Y, -13, .25, -3, .8, .1, 'fff6df', 'f2bf8a');
    /* çakıl taşları */
    [[-4.9, 3.1, .42], [-5.5, 2.5, .26], [3.6, -2.6, .34], [4.2, -2.2, .2], [41.6, -5.4, .4], [50.6, -2, .5], [-13.6, 1, .5]].forEach((k, i) => kaya(Y, k[0], .08, k[1], [k[2] * 1.4, k[2], k[2]], i * 3.3, 0, 1));
    /* pelikanın kazığı */
    { const g = torna([[0, 0], [.34, 0], [.30, 1.9], [.32, 2.0], [.20, 2.12], [0, 2.14]], 14); uvYaz(g, (a, b, c) => [7, Math.atan2(a, c) * .22]); Y.koy(g, 'c99a72', { m: yer3(PX, -.05, PZ, 1, 0, 0, .04), uvli: 1 }); for (const h of [1.25, 1.4, 1.55]) Y.koy(boru(dizi(13, (_, i) => [Math.cos(i / 12 * 2 * PI) * .33, h, Math.sin(i / 12 * 2 * PI) * .33]), .075, 6, 16), 'fff0cf', { m: yer3(PX, 0, PZ, 1) }); golgele(PX + .4, PZ + .15, 1, .45); Y.koy(kure(18, 6), 'ffe3a6', { m: yer3(PX, 0, PZ + .1, [.95, .22, .6]), uv: [1, 0] }); }
    /* şamandıralar + çok uzakta iki küçük yelken */
    for (const [x, z, c] of [[-13, -30, 'ff7f6e'], [45, -28, 'ffb84f']]) { const o = [5, 0, x, 0]; Y.koy(torna([[0, -.5], [.75, -.2], [.92, .15], [.92, .20], [.90, .55], [.90, .56], [.62, .92], [.2, 1.12], [.09, 1.2], [.09, 1.95], [.30, 1.96], [.36, 2.15], [.28, 2.42], [0, 2.52]], 18), (a, y) => y > .26 && y < .67 ? 'ffffff' : y > 2.0 ? 'ffe27a' : c, { m: yer3(x, .1, z, 1, 0, 0, .08), o }); kopukle(x, z, 1.1, 1.0); }
    for (const [x, z, s, c] of [[33, -88, 2.2, 'ffffff'], [-8, -92, 1.8, 'fff0c8']]) { const o = [5, 0, x, 0], M = yer3(x, 0, z, s); Y.koy(yastik([[-.9, .3], [.9, .3], [.6, -.2], [-.6, -.2]], .2), 'f08a7e', { m: M.clone(), o }); Y.koy(yastik([[-.08, .4], [-.05, 2.3], [-.9, .4]], .08), c, { m: M.clone(), o }); Y.koy(yastik([[.08, .4], [.05, 2.0], [.75, .4]], .08), c, { m: M.clone(), o }); }
    return cift(Y.geo(true), null, 8);
  }

  /* ---------- canlılar ve yelkenli (kendi ağları) ---------- */
  const PX = 7.6, PZ = -8.6; // pelikanın kazığı
  function yelkenliYap() {
    const Y = Yigin(), T = (g, r, uv, m) => Y.koy(g, r, { uvli: uv ? 1 : 0, m, ince: .7 }); let g = yastik(egri([[-2.0, .95, 1], [-.9, .72], [.5, .72], [2.25, 1.15, 1], [1.8, .15], [1.2, -.4], [-1.1, -.4], [-1.75, -.1]], 6), .75, MV.pc ? [1, .95, .8, .5] : [1, .9, .55]); T(uvYaz(g, (x, y) => [15, (y + .4) / 1.5]), 'ff8470', 1);
    g = kutu(1.0, .5, .7); T(g, 'fff3dc', 0, yer3(-.75, 1.0, 0, 1)); for (const x of [-1.0, -.55]) T(yastik(elips(0, 0, .13, .13, 12), .05), '6fc3e6', 0, yer3(x, 1.03, .36, 1));
    T(boru([[0, .6], [0, 5.4]], .075, 7, 2), 'c98f63'); T(boru([[-.02, 1.25], [-1.95, 1.18]], .055, 6, 2), 'c98f63'); T(boru([[0, 5.3], [2.2, 1.15]], .018, 4, 2), '8a6a78');
    const yel = (K, h, c, k) => { const q = yastik(egri(K, 6), h, null, -.55); T(uvYaz(q, (x, y) => [k ? 6 : 9, k ? (y + x * .14) * k : (y + x * .2) * .3]), c, 1); }; yel([[-.10, 1.35, 1], [-.16, 3.2], [-.08, 5.15, 1], [-1.05, 3.1], [-1.9, 1.35, 1], [-1.0, 1.22]], .34, 'fffdf4', .95); yel([[.12, 1.15, 1], [.55, 3.0], [.1, 4.7, 1], [1.15, 2.9], [2.05, 1.3, 1], [1.0, 1.0]], .30, 'ffe09a', 0);
    flama(Y, .04, 5.45, 0, .85, .2, '8f7bf0', 1); return cift(Y.geo(), null, 7);
  }
  /* yunus: burnu +x; gövde türü 10, yay gibi bükülür (uHar.x), kuyruğu vurur (uHar.y) */
  function yunusYap(har) {
    const Y = Yigin(), pc = MV.pc, prof = [[-1, .035], [-.92, .055], [-.75, .10], [-.5, .175], [-.2, .245], [.1, .265], [.35, .255], [.50, .235], [.60, .20], [.67, .145], [.715, .092], [.76, .072], [.84, .066], [.90, .050], [.935, .006]], r = x => { let i = 1; while (i < prof.length - 1 && prof[i][0] < x) i++; const a = prof[i - 1], b = prof[i], t = MV.yum(0, 1, (x - a[0]) / (b[0] - a[0])); return MV.kar(a[1], b[1], t); };
    const X = t => -1 + 2 * (t < .75 ? t * 1.04 : .78 + (t - .75) * .88), orta = x => (x > .55 ? -.045 * MV.yum(.5, .75, x) : 0) + (x < -.5 ? .03 * (x + .5) : 0), ku = x => Math.max(0, -x + .15);
    const koy = (g, ek) => { const P = g.attributes.position, A = []; for (let i = 0; i < P.count; i++) A.push(ku(P.getX(i))); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 1)); return Y.koy(g, '3f86c8', Object.assign({ o: [10, 0, 0, 0] }, ek)); };
    koy(MV.supur(pc ? 44 : 28, pc ? 22 : 14, t => V(Math.min(.935, X(t)), orta(X(t)), 0), t => r(X(t)) * .88, t => r(X(t)), () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })), { uv: [13, 0] });
    const yz = (K, h, m) => { const g = yastik(egri(K, 5), h); g.applyMatrix4(m); koy(g, {}); }; yz([[-.16, 0, 1], [-.12, .16], [-.27, .30, 1], [-.33, .12], [-.42, 0, 1]], .035, yer3(.05, .19, 0, 1));
    for (const s of [1, -1]) { yz([[.09, .02, 1], [.03, -.12], [-.17, -.29, 1], [-.12, -.10], [-.06, .02, 1]], .03, yer3(.28, -.12, .18 * s, 1, -.65 * s, 0, 0)); yz([[.07, 0, 1], [.02, .18], [-.17, .36, 1], [-.12, .15], [-.06, 0, 1]], .03, yer3(-.97, -.015, 0, 1, s * PI / 2 * .62, 0, 0)); }
    for (const s of [1, -1]) goz(Y, .555, .045, .172 * s, .060, s > 0 ? .35 : PI - .35, [10, 0, 0, 0]); return cift(Y.geo(), har, 5);
  }
  /* martı: burnu +x, kanatlar ±z (tür 11) */
  function martiYap(har) {
    const Y = Yigin(), pc = MV.pc, bo = [[-.78, .05], [-.5, .15], [-.15, .235], [.2, .225], [.40, .175], [.52, .20], [.66, .225], [.78, .19], [.86, .11], [.90, .02]], R = x => { let i = 1; while (i < bo.length - 1 && bo[i][0] < x) i++; const a = bo[i - 1], b = bo[i]; return MV.kar(a[1], b[1], MV.yum(0, 1, (x - a[0]) / (b[0] - a[0]))); }, X = t => -.78 + 1.68 * t, oy = x => .13 * MV.yum(.3, .65, x);
    Y.koy(MV.supur(pc ? 26 : 16, pc ? 16 : 10, t => V(X(t), oy(X(t)), 0), t => R(X(t)), t => R(X(t)), () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })), 'ffffff'); const gaga = MV.supur(8, 8, t => V(.82 + .27 * t, .10 - .09 * t * t, 0), t => .072 * (1 - t * .85), t => .085 * (1 - t * .8), () => ({ x: V(0, 0, 1), y: V(0, 1, 0) })); Y.koy(gaga, x => x > 1.01 ? 'f4603f' : 'ffb63e');
    Y.koy(yastik(egri([[-.6, .1, 1], [-1.1, .25, 1], [-1.0, 0], [-1.1, -.25, 1], [-.6, -.1, 1]], 4), .03), 'f4f8ff', { m: yer3(0, 0, 0, 1, PI / 2) });
    for (const s of [1, -1]) { const g = yastik(egri([[.30, .10, 1], [.40, .65], [.22, 1.15], [-.28, 1.88, 1], [-.36, 1.2], [-.42, .7], [-.34, .10, 1]], pc ? 7 : 4), .045, pc ? [1, .85, .6, .3] : [1, .6]); g.rotateX(s * PI / 2); if (s < 0) g.computeVertexNormals(); g.translate(0, .06, 0); const P = g.attributes.position, A = [], C = [], U = [], a = new THREE.Color('#8ea6cf'), b = new THREE.Color('#ffffff'), k = new THREE.Color('#4b4170'), q = new THREE.Color();
      for (let i = 0; i < P.count; i++) { const t = MV.kis((Math.abs(P.getZ(i)) - .1) / 1.8, 0, 1); A.push(t); q.copy(a).lerp(b, MV.yum(.05, -.35, P.getX(i)) * .85).lerp(k, MV.yum(.76, .84, t)); C.push(q.r, q.g, q.b); U.push(9, t); } g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); Y.koy(g, null, { o: [11, 0, 0, 0], uvli: 1 }); goz(Y, .68, .19, .192 * s, .056, s > 0 ? .2 : PI - .2); }
    return cift(Y.geo(), har, 4);
  }
  /* pelikan: +x'e bakar, boynu ve kesesi başla birlikte döner (tür 12) */
  function pelikanYap(har) {
    const Y = Yigin(), pc = MV.pc, B = (g, r, o) => Y.koy(g, r, Object.assign({}, o)), bas = { o: [12, 0, 0, 0] }, S = (n, k, m, a, b) => MV.supur(n, k, m, a, b || a, () => ({ x: V(0, 0, 1), y: V(0, 1, 0) }));
    B(S(24, pc ? 20 : 12, t => V(-.78 + 1.25 * t, .62 + .14 * Math.sin(t * PI) + .10 * t, 0), t => .47 * Math.pow(Math.sin(PI * Math.pow(.03 + t * .94, 1.25)), .62) + .01), 'fff8ef');
    for (const s of [1, -1]) { const g = yastik(egri([[.30, .18, 1], [.12, .30], [-.35, .22], [-.98, -.14, 1], [-.55, -.24], [-.05, -.22], [.28, -.04]], 6), .11); uvYaz(g, x => [9, (x + 1) * .62]); B(g, x => x < -.62 ? '6b5f94' : 'ffe1d2', { m: yer3(-.08, .74, .40 * s, 1, -.12 * s, 0, 0), uvli: 1 }); B(boru([[.02, .30, .16 * s], [.03, .02, .17 * s]], .055, 6, 2), 'ff9d4a'); B(yastik(egri([[-.06, 0], [.12, .13], [.26, .10], [.24, 0], [.26, -.10], [.12, -.13]], 3), .035), 'ff9d4a', { m: yer3(.02, .025, .17 * s, 1, PI / 2) }); }
    const boy = new THREE.CatmullRomCurve3([V(.22, .78, 0), V(.50, 1.0, 0), V(.42, 1.28, 0), V(.36, 1.52, 0), V(.50, 1.70, 0)]), tan = t => { const v = boy.getTangent(t); return { x: V(0, 0, 1), y: V(-v.y, v.x, 0) }; }; B(MV.supur(16, pc ? 14 : 9, t => boy.getPoint(t), t => .23 - .10 * Math.sin(t * PI * .8), t => .23 - .10 * Math.sin(t * PI * .8), tan), (x, y) => y > 1.1 ? 'fffdf6' : 'fff3e2', bas);
    B(kure(20, 14), 'fffdf6', Object.assign({ m: yer3(.52, 1.72, 0, [.25, .235, .225]) }, bas)); { const K = egri([[-.30, 1.86, 1], [-.02, 1.96], [-.06, 1.78, 1], [.0, 1.70]], 4); B(yastik(K.map(p => [p[0] + .52, p[1] - .0]), .05), 'ffe08a', bas); }
    B(MV.supur(16, 9, t => V(.68 + 1.02 * t, 1.70 - .30 * t - .05 * t * t, 0), t => .105 - .055 * t + (t > .9 ? -.03 : 0), t => .055 - .015 * t, () => ({ x: V(0, 0, 1), y: V(.28, .96, 0) })), x => x > 1.58 ? 'f4663f' : 'ffc247', bas); // üst gaga
    B(MV.supur(16, 10, t => V(.66 + .98 * t, 1.60 - .32 * t - .15 * Math.sin(PI * Math.pow(t, .75)), 0), t => .10 - .055 * t, t => .055 + .15 * Math.sin(PI * Math.pow(t, .75)), () => ({ x: V(0, 0, 1), y: V(.28, .96, 0) })), 'ff9f6b', bas); // kese
    for (const s of [1, -1]) goz(Y, .60, 1.775, .195 * s, .066, s > 0 ? .25 : PI - .25, [12, 0, 0, 0]); return cift(Y.geo(), har, 5);
  }
  /* su damlaları: yunus girip çıkarken; tek çoğaltılmış ağ, konumu gölgelendiricide */
  function damlaYap() { const n = 22, g = new THREE.SphereGeometry(1, 10, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > 0) P.setXYZ(i, P.getX(i) * (1 - y * .5), y * 1.5, P.getZ(i) * (1 - y * .5)); } g.computeVertexNormals(); MV.yumusakN(g); const m = new THREE.InstancedMesh(g, MV.boya({ renk: 0xd9f7ff, isl: .6 }), n), k = MV.konturEkle(m, 4, { renk: new THREE.Color('#3f9cc4') }); m.frustumCulled = k.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.D = dizi(n, () => ({ x: 0, y: -9, z: 0, vx: 0, vy: 0, r: 0 })); m.count = n; m.visible = false; return m; }

  /* ---------- yaşam ---------- */
  let S = null, sevinc = 0, ruz = 0, dinliyor = false;
  const gecici = new THREE.Matrix4(), yay = (y, h, f, son, dt) => { const w = 2 * PI * f; y.v += (w * w * (h - y.x) - 2 * son * w * y.v) * dt; y.x += y.v * dt; return y.x; };
  function kur(ctx) {
    if (S) birak(); nA = nG = 0; ADA.concat(GOL).forEach(v => v.set(0, 0, 0, 0)); const G = new THREE.Group(); G.name = 'yer_kumsal'; const r = MV.rasgele(MV.sessiz ? 9 : (Date.now() & 0xffff));
    S = { G, r, arka: arka(), bulut: bulutlar(), sabit: ortam(), bitki: bitkiler(), kam: ctx && ctx.kamera, ruzB: 3 }; G.add(S.arka, S.bulut, S.sabit, S.bitki);
    S.tekne = yelkenliYap(); S.tekneU = ADA[Math.min(nA, 11)]; G.add(S.tekne);
    S.yunus = dizi(2, (_, i) => { const h = { value: v4(.9, 0) }, g = yunusYap(h); g.visible = false; g.rotation.order = 'YZX'; G.add(g); return { g, h, t: -1, bek: 2.5 + i * .55, x: 0, z: 0, yon: 1, s: i ? 2.7 : 3.6, sac: 0 }; });
    S.marti = dizi(3, (_, i) => { const h = { value: v4(.3, .3) }, g = martiYap(h); g.scale.setScalar(1.15 - .12 * i); g.rotation.order = 'YXZ'; G.add(g); return { g, h, f: i * 2.1, faz: i, cirp: 0 }; });
    { const h = { value: v4(0, 0) }, g = pelikanYap(h); g.position.set(PX + .06, 2.06, PZ); g.scale.setScalar(1.28); G.add(g); S.pel = { g, h, y: { x: 0, v: 0 }, e: { x: 0, v: 0 }, hy: 0, he: 0, bek: 1, es: { x: 0, v: 0 } }; }
    S.damla = damlaYap(); S.dNo = 0; S.sNo = 0; G.add(S.damla);
    if (!dinliyor) { dinliyor = true; MV.on('birak', () => { ruz = 1; if (S) { S.pel.hy = -.1; S.pel.he = .38; S.pel.bek = 2.2; } }); // pelikan da uçuşa bakar
      MV.on('kurtuldu', cos); MV.on('dunyaBitti', cos); MV.on('pop', () => { if (S) { S.pel.es.v += 3; S.yunus[0].bek = Math.min(S.yunus[0].bek, .6); } }); }
    guncelle(0, MV.zaman ? MV.zaman.t : 0); return G;
  }
  function cos() { sevinc = 1; if (S) S.yunus.forEach((y, i) => { y.bek = .3 + i * .4; }); }
  function sicrat(x, z, b) { // halka + damlalar
    const v = S.arka.userData.sic[S.sNo++ % 3]; v.set(x, z, 0, b * .75); const D = S.damla.userData.D; for (let i = 0; i < 9; i++) { const d = D[S.dNo++ % D.length], a = (i / 8 - .5) * 1.5; d.x = x + a * .5 * b; d.y = .05; d.z = z + (S.r() - .5) * .5; d.vx = a * 3.2 * b * (.7 + .5 * S.r()); d.vy = b * (3.6 + 2.6 * S.r()) * (1 - Math.abs(a) * .45); d.r = b * (.09 + .10 * S.r()); }
    S.damla.visible = true;
  }
  function guncelle(dt, t) {
    if (!S) return; ort.uZ.value = t; const k = S.kam || (MV.ctx && MV.ctx.kamera), kx = k ? k.position.x : 14; sevinc = Math.max(0, sevinc - dt * .16); ruz = Math.max(0, ruz - dt * .55); ort.uRuz.value = MV.yak(ort.uRuz.value, Math.max(ruz * .8, sevinc * .5), 4, dt);
    /* yelkenli: fener ile sapan arasında ağır ağır gider gelir, dönerken yan yatar */
    { const T = t * .045 + .4, x = -8 + 2.6 * Math.sin(T), yon = Math.cos(T), g = S.tekne; g.position.set(x, -.02 + .12 * Math.sin(t * 1.1), -30); g.rotation.set(0, (1 - MV.kis(yon * 5, -1, 1)) * PI / 2 * .999, .045 * Math.sin(t * .9) + .03); g.scale.setScalar(1.18); S.tekneU.set(x, -29.6, 2.2, 1.1); }
    for (const v of S.arka.userData.sic) v.z = Math.min(9, v.z + dt);
    /* yunuslar */
    for (const [i, y] of S.yunus.entries()) {
      if (y.t < 0) { y.bek -= dt; if (y.bek <= 0 && !(MV.oyun && MV.oyun.asama === 'kutlama')) /* kavuşmada kimsenin başının arkasından sıçramaz */ { if (i === 0) { S.yYon = S.r() < .5 ? -1 : 1; S.yX = 11.5 + 2 * S.r(); } y.yon = S.yYon || 1; y.x = (S.yX || 7) - y.yon * (i * 3.0 + 2.6); y.z = -18.5 - i * 2.4; y.t = 0; y.sac = 0; y.g.visible = true; } else continue; }
      const sure = 1.55 + .1 * (1 - i), en = 8.2 * y.s / 3.3, h = 5.6 * y.s / 3.3; y.t += dt; const u = y.t / sure, m = u * 1.24 - .12, px = y.x + y.yon * en * m, py = h * 4 * m * (1 - m) - .15, eg = Math.atan2(h * 4 * (1 - 2 * m), en);
      if (y.sac === 0 && u > .10) { sicrat(y.x + y.yon * en * .04, y.z + .2, y.s / 3.3); y.sac = 1; } if (y.sac === 1 && u > .84) { sicrat(y.x + y.yon * en * .97, y.z + .2, y.s / 3.3 * 1.15); y.sac = 2; }
      y.g.position.set(px, py, y.z); y.g.rotation.set((sevinc > .1 ? MV.yum(.25, .75, u) * PI * 2 : .15 * Math.sin(u * 6)) * 1, y.yon > 0 ? 0 : PI, eg); y.g.scale.setScalar(y.s); y.h.value.x = .2 + .5 * Math.sin(PI * MV.kis(m, 0, 1)); y.h.value.y = .16 * Math.sin(y.t * 11);
      if (u >= 1) { y.g.visible = false; y.t = -1; y.bek = sevinc > .1 ? .5 : i === 0 ? 8 + 5 * S.r() : S.yunus[0].bek + .5; }
    }
    /* damlalar */
    if (S.damla.visible) { let can = 0; S.damla.userData.D.forEach((d, i) => { d.vy -= 11 * dt; d.x += d.vx * dt; d.y += d.vy * dt; const v = d.y > -.1 ? d.r : 0; if (v) can++; gecici.makeRotationZ(Math.atan2(-d.vx, d.vy)); gecici.scale(gecici.v || (gecici.v = V(1, 1, 1)).setScalar(1)); const e = gecici.elements; for (let j = 0; j < 11; j++) e[j] *= Math.max(v, 1e-5); gecici.setPosition(d.x, Math.max(d.y, 0), d.z); S.damla.setMatrixAt(i, gecici); }); S.damla.instanceMatrix.needsUpdate = true; if (!can) S.damla.visible = false; }
    /* martılar: süzülür, arada birkaç kanat vurur */
    for (const [i, m] of S.marti.entries()) {
      const T = t * (.13 + .02 * i) + m.f, x = 13 + (22 - 3 * i) * Math.sin(T), z = -19 - 5 * i + 5 * Math.cos(T), y = 17.5 + Math.max(0, (k ? k.position.y : 0) - 13) * 1.15 + i * 2.1 + 1.1 * Math.sin(t * .4 + i * 2), ya = Math.atan2(5 * Math.sin(T), (22 - 3 * i) * Math.cos(T)); const cir = MV.yum(.1, .5, Math.sin(t * .55 + i * 2.4)) + sevinc; m.cirp = MV.yak(m.cirp, Math.min(1, cir), 3, dt); m.faz += dt * (5.5 + 3 * sevinc) * (.35 + .65 * m.cirp);
      m.g.position.set(x, y + .12 * m.cirp * Math.cos(m.faz), z); const sg = Math.cos(T) >= 0; m.g.rotation.set(.42 + .10 * Math.sin(t * .5 + i), sg ? -.42 * 1 : PI + .42, .06 * Math.cos(t * .4 + i)); if (!sg) m.g.rotation.x = -m.g.rotation.x; m.h.value.x = .16 + .62 * m.cirp * Math.sin(m.faz) + .1; m.h.value.y = -.18 + .50 * m.cirp * Math.sin(m.faz - 1.0);
    }
    /* pelikan: etrafa bakar, uçuşu izler, arada kabarır */
    { const p = S.pel; p.bek -= dt; if (p.bek <= 0) { p.bek = 1.4 + 2.6 * S.r(); const z = S.r(); p.hy = z < .3 ? 1.1 : z < .55 ? -.5 : .25 * S.r(); p.he = (S.r() - .4) * .35; if (z > .85) p.es.v += 2.2; } const d = Math.min(dt, .03); p.h.value.set(yay(p.y, p.hy, .9, .62, d), yay(p.e, p.he + sevinc * .4 * Math.sin(t * 9), 1.1, .6, d), 0, 0); const e = yay(p.es, sevinc * .10 * Math.sin(t * 9), 2.2, .22, d) * .5; p.g.scale.set(1.28 * (1 - e * .5), 1.28 * (1 + e + .012 * Math.sin(t * 2.1)), 1.28 * (1 - e * .5)); p.g.rotation.y = -.35; }
  }
  function birak() { if (!S) return; const G = S.G; if (G.parent) G.parent.remove(G); G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && MV.boyalar) { const i = MV.boyalar.indexOf(o.material); if (i >= 0) MV.boyalar.splice(i, 1); } if (o.material) o.material.dispose(); }); S.bulut.userData.doku.dispose(); S.bitki.userData.doku.dispose(); S = null; }

  MV.yer = MV.yer || {};
  MV.yer.kumsal = { kur, guncelle, birak, kiyi: KIYI, isik: { ortam: new THREE.Color(1, 1, 1), yon: V(-.4834, .6961, .5317), golge: '#8a5a68', zemin: '#ffe2a7', gok: '#5cc1f6' } };
})();
