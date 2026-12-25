/* Bloklar: tahta, buz, taş, jöle, bulut, balon × kutu, kalas, sütun, üçgen, top, kemer, tekerlek. Sahibi: blok ajanı.
   MV.blok.yap({m,b,w,h}) → {grup, vur(siddet, x, y, hasar), hasar(k), sifirla(), birak()}. `grup` boş bir tutamaktır: konumu/dönüşü/ölçeği motor yazar.
   Çizim: kuledeki aynı malzemenin bütün blokları tek deri ağında toplanır (her blok bir kemik), bütün mürekkep çizgileri de tek ağda → 30 blokluk kule ≤ 7 çizim çağrısı.
   Blok başına bilgi (ölçü, tohum, hasar, çarpma yeri, dönüş) küçük bir veri dokusunda; desen yerel konumdan boyanır, bu yüzden hiçbir ölçüde esnemez.
   Kırılma: `kir` olayı → malzemeye özgü hacimli parçalar (havuzlu, malzeme başına 2 çağrı, yalnız uçuşurken). */
(function () {
  'use strict';
  const PI = Math.PI, V2 = (x, y) => ({ x, y }), D = 1.1, N0 = 128, BICIM = { kutu: 0, kalas: 1, sutun: 2, ucgen: 3, top: 4, kemer: 5, tekerlek: 6 };
  const MALZEME = ['tahta', 'buz', 'tas', 'jole', 'bulut', 'balon'];
  const rnd = MV.rasgele(4177);                                        // yalnız görünüş; fiziğin rastgelesine dokunmaz
  const ara = (a, b) => a + (b - a) * rnd();

  /* ================= BİÇİM ================= */
  const kemerOlcu = (w, h) => { const ayak = Math.max(.3, w * .2), r = w / 2 - ayak, tepe = Math.min(h - Math.max(.28, h * .2), h * .82); return { ayak, r, tepe, ry: Math.min(r, tepe) }; }; // açıklık: yarı en r, tepe yüksekliği (alttan)
  /* yuvarlatılmış çokgen → [{x,y,nx,ny}], saat yönünün tersi. yar: köşe başına yarıçap */
  function yuvarla(K, yar, kes) {
    const L = [], n = K.length;
    for (let i = 0; i < n; i++) {
      const a = K[(i + n - 1) % n], b = K[i], c = K[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ux = (a[0] - b[0]) / la, uy = (a[1] - b[1]) / la, vx = (c[0] - b[0]) / lc, vy = (c[1] - b[1]) / lc;
      const al = Math.acos(MV.kis(ux * vx + uy * vy, -1, 1)), t0 = Math.min(la, lc) * .49, r = Math.min(typeof yar === 'function' ? yar(i) : yar, t0 * Math.tan(al / 2)), t = r / Math.tan(al / 2), bx = ux + vx, by = uy + vy, bl = Math.hypot(bx, by) || 1, mx = b[0] + bx / bl * r / Math.sin(al / 2), my = b[1] + by / bl * r / Math.sin(al / 2);
      const n1 = Math.atan2(-ux, uy) + PI, a0 = Math.atan2(b[1] + uy * t - my, b[0] + ux * t - mx); let da = Math.atan2(b[1] + vy * t - my, b[0] + vx * t - mx) - a0; while (da <= -PI) da += 2 * PI; while (da > PI) da -= 2 * PI;
      for (let j = 0; j <= kes; j++) { const g = a0 + da * j / kes; L.push({ x: mx + Math.cos(g) * r, y: my + Math.sin(g) * r, nx: Math.cos(g), ny: Math.sin(g), r }); }
    }
    return L;
  }
  function cizgi(b, w, h, yar, kes) { // biçimin dış çizgisi
    const x = w / 2, y = h / 2;
    if (b === 'top' || b === 'tekerlek') { const L = [], n = 32; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; L.push({ x: Math.cos(a) * x, y: Math.sin(a) * x, nx: Math.cos(a), ny: Math.sin(a), r: x }); } return L; }
    if (b === 'ucgen') return yuvarla([[-x, -y], [x, -y], [0, y]], yar, kes);
    if (b === 'kemer') {
      const o = kemerOlcu(w, h), D1 = yuvarla([[-x, -y], [-o.r, -y], [o.r, -y], [x, -y], [x, y], [-x, y]], i => i === 1 || i === 2 ? .001 : Math.min(typeof yar === 'function' ? yar(i) : yar, o.ayak * .45), kes);
      const k = kes + 1, L = D1.slice(0, k); // sol dış ayak köşesi
      const ic = Math.min(.07, o.ayak * .25), n = 14, yk = -y + o.tepe - o.ry; // iç yay: soldan sağa; ayak içleri küçük pahlı
      L.push({ x: -o.r - ic, y: -y, nx: 0, ny: -1, r: ic }, { x: -o.r, y: -y + ic, nx: 1, ny: 0, r: ic });
      for (let i = 0; i <= n; i++) { const a = PI - i / n * PI, c = Math.cos(a), s = Math.sin(a); let nx = -c / o.r, ny = -s / o.ry; const l = Math.hypot(nx, ny) || 1; L.push({ x: c * o.r, y: yk + s * o.ry, nx: nx / l, ny: ny / l, r: 9 }); }
      L.push({ x: o.r, y: -y + ic, nx: -1, ny: 0, r: ic }, { x: o.r + ic, y: -y, nx: 0, ny: -1, r: ic });
      return L.concat(D1.slice(k * 3));
    }
    return yuvarla([[-x, -y], [x, -y], [x, y], [-x, y]], yar, kes);
  }
  function esitle(L, ad) { // dış çizgiyi eşit aralıkla yeniden örnekle
    const n = L.length, U = [0]; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; U.push(U[i] + Math.hypot(b.x - a.x, b.y - a.y)); }
    const top = U[n], m = Math.max(24, Math.round(top / ad)), Y = []; let j = 0;
    for (let i = 0; i < m; i++) { const s = i / m * top; while (U[j + 1] < s) j++; const a = L[j], b = L[(j + 1) % n], t = (s - U[j]) / Math.max(1e-6, U[j + 1] - U[j]), nx = a.nx + (b.nx - a.nx) * t, ny = a.ny + (b.ny - a.ny) * t, l = Math.hypot(nx, ny) || 1; Y.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, nx: nx / l, ny: ny / l, r: Math.min(a.r, b.r), s, top }); }
    return Y;
  }
  /* dış çizgiden dolgun cisim: arka kapak, yuvarlak pah, yan, pah, ön kapak. o: {d derinlik, pah, kat, tok(p) dışa taşma, duz: kristal gibi yassı yüzler} */
  function cisim(L, o) {
    const n = L.length, kat = o.kat, P = [], Nn = [], I = [], hd = o.d / 2, H = [];
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k <= kat; k++) { const f = (s < 0 ? 1 - k / kat : k / kat) * PI / 2; H.push([Math.cos(f), Math.sin(f) * s, s]); }
    const pz = Math.min(o.pahZ || o.pah, hd);
    for (const [c, sn, s] of H) for (let i = 0; i < n; i++) { const p = L[i], g = Math.min(o.pah, p.r < 9 ? Math.max(p.r, .02) * .98 : o.pah), t = (o.tok ? o.tok(p) * c : 0) - g * (1 - c); P.push(p.x + p.nx * t, p.y + p.ny * t, s * (hd - pz) + sn * pz); Nn.push(p.nx * c, p.ny * c, sn); }
    for (let k = 0; k < H.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, c = a + n, d = b + n; I.push(a, b, d, a, d, c); }
    const son = (H.length - 1) * n, kap = []; for (let i = 0; i < n; i++) kap.push(new THREE.Vector2(P[(son + i) * 3], P[(son + i) * 3 + 1]));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(kap, [])) { const A = kap[a], B = kap[b], C = kap[c], y = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0; I.push(son + a, son + (y ? b : c), son + (y ? c : b)); I.push(a, y ? c : b, y ? b : c); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setIndex(I);
    if (o.tok) g.computeVertexNormals();
    if (o.duz) { g = g.toNonIndexed(); g.computeVertexNormals(); }
    return MV.yumusakN(g);
  }
  function balonKemer(w, h) { // kutlama kapısı: yan yana dizilmiş tombul balonlar (uv.x: sıra)
    const o = kemerOlcu(w, h), ra = o.ayak / 2, rt = (h - o.tepe) / 2, X = w / 2 - ra, Y = h / 2 - rt, P = [], N = [], U = [], I = [];
    const top = (x, y, z, r, rk) => { const g = new THREE.SphereGeometry(r, 14, 10), k = P.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) * 1.12 + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(1 + rk % 5, 0); } for (const i of g.index.array) I.push(i + k); g.dispose(); };
    const boy = Y - rt * .4 + h / 2, na = Math.max(2, Math.round(boy / (ra * 1.75))), nt = Math.max(2, Math.round(X * 2 / (Math.max(ra, rt) * 1.75)));
    for (let i = 0; i < na; i++) for (const s of [-1, 1]) top(s * X, -h / 2 + ra + i * (boy - ra) / na, (i % 2 ? .10 : -.05), ra * (i % 2 ? 1.02 : 1.10), i * 2 + (s > 0 ? 1 : 0)); for (let i = 0; i <= nt; i++) top(-X + 2 * X * i / nt, Y, (i % 2 ? -.04 : .12), rt * (i % 2 ? 1.02 : 1.12), na * 2 + 1 + i * 3);
    const g = new THREE.BufferGeometry(), A = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', A(P, 3)); g.setAttribute('normal', A(N, 3)); g.setAttribute('uv', A(U, 2)); g.setIndex(I); return MV.yumusakN(g);
  }
  function balonGeo(b, w, h) { // şişkin balon + düğümü; kutu biçimleri folyo yastık gibi
    const us = b === 'top' || b === 'tekerlek' ? 1 : b === 'ucgen' ? .8 : .52, n = 32, kat = 9, P = [], I = [], x = w / 2, y = h / 2, hz = Math.min(x, y, .85) * .96; let L;
    if (b === 'kemer') return balonKemer(w, h); if (b === 'ucgen') L = cizgi(b, w, h, .34, 5).map(p => [p.x, p.y]);
    else { L = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, c = Math.cos(a), s = Math.sin(a); L.push([Math.sign(c) * Math.pow(Math.abs(c), us) * x * (us === 1 && s < 0 ? 1 - .13 * s * s : 1), Math.sign(s) * Math.pow(Math.abs(s), us) * y]); } }
    const m = L.length; for (let k = 0; k <= kat * 2; k++) { const f = (k / kat - 1) * PI / 2 * .985, c = Math.cos(f), s = Math.sin(f); for (const q of L) P.push(q[0] * c, q[1] * c, s * hz); }
    for (let k = 0; k < kat * 2; k++) for (let i = 0; i < m; i++) { const a = k * m + i, e = k * m + (i + 1) % m, c = a + m, d = e + m; I.push(a, e, d, a, d, c); }
    for (const k of [0, kat * 2]) { const o = P.length / 3; P.push(0, 0, (k ? 1 : -1) * hz); for (let i = 0; i < m; i++) k ? I.push(o, k * m + i, k * m + (i + 1) % m) : I.push(o, (i + 1) % m, i); }
    const o = P.length / 3, U = [[.035, .03], [.05, -.03], [.13, -.15], [.10, -.19], [0, -.16]], R = 10; // düğüm eteği
    for (const [r, yy] of U) for (let i = 0; i < R; i++) { const a = i / R * 2 * PI; P.push(Math.cos(a) * r, -y + yy, Math.sin(a) * r); }
    for (let k = 0; k < U.length - 1; k++) for (let i = 0; i < R; i++) { const a = o + k * R + i, e = o + k * R + (i + 1) % R, c = a + R, d = e + R; I.push(a, e, d, a, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return MV.yumusakN(g);
  }
  function geoYap(m, b, w, h, cesit) {
    const r = MV.rasgele(cesit * 977 + 13), kc = kemerOlcu(w, h), k = b === 'kemer' ? Math.min(kc.ayak, h - kc.tepe) * 1.25 : Math.min(w, h), yuvarlak = b === 'top', dd = yuvarlak ? w : D;
    if (m === 'balon') return balonGeo(b, w, h);
    if (m === 'tahta') return cisim(cizgi(b, w, h, Math.min(.13, k * .24), 3), yuvarlak ? { d: w, pah: w / 2, kat: 8 } : { d: b === 'tekerlek' ? D * .82 : D, pah: Math.min(.10, k * .2), kat: 3 });
    if (m === 'jole') return cisim(cizgi(b, w, h, Math.min(.36, k * .42), 5), yuvarlak ? { d: w, pah: w / 2, kat: 8 } : { d: D * 1.04, pah: Math.min(.30, k * .40), kat: 5, pahZ: .30 });
    if (m === 'buz') { const L = cizgi(b, w, h, b === 'ucgen' ? .07 : Math.min(.15, k * .25), 1); return cisim(yuvarlak || b === 'tekerlek' ? L.filter((_, i) => i % (yuvarlak ? 3 : 2) === 0) : L, yuvarlak ? { d: w, pah: w / 2, kat: 4, duz: true } : { d: D, pah: Math.min(.15, k * .24), kat: 1, duz: true }); }
    if (m === 'tas') { const oy = [0, 1, 2, 3, 4, 5].map(() => .55 + .9 * r()), L = esitle(cizgi(b, w, h, i => Math.min(.20 * oy[i % 6], k * .32), 3), .2), f1 = r() * 9, tok = p => -.030 + .024 * Math.sin(p.s * 3.1 + f1) + .016 * Math.sin(p.s * 7.3 + f1 * 2); return cisim(L, yuvarlak ? { d: w, pah: w / 2, kat: 6, tok } : { d: D, pah: Math.min(.15, k * .24), kat: 2, tok }); }
    /* bulut: çevresi pofuduk */
    const L = esitle(cizgi(b, w, h, Math.min(.42, k * .45), 5), .085), pf = Math.max(5, Math.round(L[0].top / (b === 'kemer' ? .44 : Math.min(1.0, k * .85 + .22)))), oy = Array.from({ length: pf }, () => .78 + .4 * r()), A = b === 'kemer' ? .11 : Math.min(.20, k * .24);
    return cisim(L, { d: yuvarlak ? w : D, pah: yuvarlak ? w / 2 : Math.min(.32, k * .32), pahZ: yuvarlak ? w / 2 : .46, kat: yuvarlak ? 8 : 5, tok: p => { const u = p.s / p.top * pf, i = Math.floor(u) % pf; return A * oy[i] * (Math.sqrt(Math.max(0, 1 - Math.pow((u - Math.floor(u) - .5) * 1.92, 2))) - .62); } });
  }

  /* ================= BOYA ================= */
  const ORT = `
  vec2 don2(vec2 p,float a){ float s=sin(a),c=cos(a); return vec2(c*p.x+s*p.y,-s*p.x+c*p.y); }
  float kw(float e,float x,float w){ return smoothstep(e-w,e+w,x); }
  float kutuI(vec2 p,vec2 y){ vec2 d=y-abs(p); return min(d.x,d.y); }
  float ucgenI(vec2 p,vec2 y){ vec2 n=normalize(vec2(2.*y.y,y.x)); return min(p.y+y.y,dot(vec2(y.x,-y.y)-vec2(abs(p.x),p.y),n)); }
  // kenara uzaklık (içeride artı): bütün biçimler
  float icte(vec2 p,vec4 v,float b){ vec2 y=v.xy*.5; if(b>5.5) return y.x-length(p); if(b>4.5){ float ay=max(.3,v.x*.2),r=y.x-ay,t=min(v.y-max(.28,v.y*.2),v.y*.82),ry=min(r,t),yk=-y.y+t-ry; float e=p.y<yk?abs(p.x)-r:(length(vec2(p.x/r,(p.y-yk)/ry))-1.)*min(r,ry); return min(kutuI(p,y),e); } if(b>3.5) return y.x-length(p); if(b>2.5) return ucgenI(p,y); return kutuI(p,y); }
  // vuruş yerinden yayılan sivri çatlak: <0 çatlağın içi. en: kök kalınlığı
  float catlak(vec2 q,vec2 h,float k,float sd,float en,float boy){ if(k<.05) return 1.; vec2 v=q-h; float r=length(v)+1e-4,N=5.; float zg=(abs(fract(r*1.7+sd*3.)-.5)*2.-.5)*.26+(abs(fract(r*4.3+sd*7.)-.5)*2.-.5)*.09;
    float u=atan(v.y,v.x)/6.28318*N+sd*5.; float i=mod(floor(u),N),j=hs(vec2(i,sd*31.)),j2=hs(vec2(i+9.,sd*17.)); float f=(fract(u)-.5-(j-.5)*.7)*6.28318/N*r+zg*min(1.,r*2.5); float uz=boy*k*(.22+1.15*j2*j2+.25*step(.5,mod(i,2.))); float t=r/uz;
    float g=abs(f)-en*(1.-t)*(.45+.75*smoothstep(0.,.22,t))*(.6+.6*k)+step(1.,t)*9.; // kökte ince, ortada açık, uçta sivri
    return g; }
  // hücre deseni: x en yakın kenar payı, y hücre rastgelesi, z merkeze uzaklık
  vec3 hucre(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; vec2 k=vec2(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 o=g+.5+(vec2(hs(i+g),hs(i+g+41.))-.5)*.8-f; float d=dot(o,o); if(d<a){ b=a; a=d; k=i+g; } else if(d<b) b=d; } return vec3(sqrt(b)-sqrt(a),hs(k+7.),sqrt(a)); }
  `;
  const VERI = `vec4 v0=texelFetch(uV,ivec2(int(vK+.5),0),0), v1=texelFetch(uV,ivec2(int(vK+.5),1),0), v2=texelFetch(uV,ivec2(int(vK+.5),2),0);
    float sd=v0.z, has=v0.w, bi=v2.x; vec2 y2=v0.xy*.5, q=p.xy; vec3 an=abs(vNo); bool on=an.z>.42||bi>3.5&&bi<4.5; float ke=icte(p.xy,v0,bi); vec2 dq=vec2(v1.z*q.x-v1.w*q.y, v1.w*q.x+v1.z*q.y);
    float w1=px*.75;`;
  const kenarC = (r, g) => `c=mix(c,${r},(1.-kw(${g},ke,w1))*.8*step(.3,an.z));`, SON = `c=mix(c,vec3(1.),v2.y);`;
  const AHSAP = `
  vec3 ahsap(vec2 q,float sd,vec3 ac,vec3 ko,vec3 ci,float w){ // q.x lif boyunca
    vec2 bk=vec2((hs(vec2(sd,3.))-.5)*1.6,(hs(vec2(sd,5.))-.5)*.22); vec2 z=(q-bk)/vec2(.26,.13); float bd=dot(z,z);
    float y=q.y+.085*sin(q.x*1.15+sd*20.)+(gr(vec2(q.x*1.3,sd*40.))-.5)*.10; y+=sign(q.y-bk.y)*.085*exp(-bd*.55);
    float s=y*5.6+sd*9.; float b=fract(s),id=floor(s); float ge=.10+.13*gr(vec2(q.x*1.7+id*5.,id)); // lif çizgisi: boyunca kalınlaşıp incelir
    vec3 c=mix(ac,ko,smoothstep(.15,.95,b)*.62); c=mix(c,ac*1.13+.02,(1.-kw(.13,abs(b-.30),w*5.6))*.55);
    float va=step(.22,hs(vec2(id,floor(q.x*.55+id*.37+sd*4.)))); c=mix(c,ci,(1.-kw(ge*.5,abs(b-.93),w*5.6+.02))*.80*va);
    float bu=length(z); c=mix(c,ci,(1.-kw(.92,bu,w*6.))*.9); c=mix(c,mix(ko,ci,.35),1.-kw(.70,bu,w*6.)); c=mix(c,ci*.75,1.-kw(.36,bu+.12*sin(atan(z.y,z.x)*3.),w*6.)); return c; }
  vec3 civi(vec3 c,vec2 q,vec2 dq,float r,float w){ float d=length(q); c=mix(c,R(92.,40.,44.),(1.-kw(r*1.55,length(q+dq*0.),w))*.9); c=mix(c,R(150.,152.,186.),1.-kw(r*1.12,d,w)); c=mix(c,R(214.,218.,240.),1.-kw(r*.74,length(q-dq*r*.20),w)); c=mix(c,vec3(1.),1.-kw(r*.28,length(q-dq*r*.38),w)); return c; }
  `;
  const DESEN = {
    tahta: { isl: .0, bas: AHSAP, desen: VERI + `
      float to=floor(hs(vec2(sd,1.))*3.); vec3 ac=to<.5?R(255.,196.,112.):to<1.5?R(248.,176.,92.):R(255.,208.,136.), ko=to<.5?R(232.,150.,74.):to<1.5?R(216.,128.,64.):R(236.,166.,94.), ci=to<1.5?R(158.,78.,42.):R(176.,98.,54.);
      vec3 cc=R(110.,48.,46.); vec2 isik=vec2(-v1.z*.6+v1.w*.8,v1.w*.6+v1.z*.8);   // ışık yönü bloğun kendi ekseninde
      if(bi<.5&&min(v0.x,v0.y)>.75){ // sandık: çerçeve, çapraz kiriş, arka tahtalar
        if(on){ float fw=clamp(min(v0.x,v0.y)*.17,.15,.26), ic=ke-fw; vec2 ys=y2-fw;
          float say=max(2.,floor(ys.x*2./.42+.5)), tx=(q.x+ys.x)/(2.*ys.x)*say, ti=floor(tx), te=min(fract(tx),1.-fract(tx))*2.*ys.x/say;
          vec3 ar=ahsap(vec2(q.y,(fract(tx)-.5)*.40),sd+ti*.13,ko,mix(ko,ci,.45),ci,w1)*.80; ar=mix(cc,ar,kw(.022,te,w1)); ar*=mix(.62,1.,smoothstep(.0,.16,ic+dot(q,isik)*0.));
          vec2 kv=normalize(ys); float sg=hs(vec2(sd,8.))<.5?1.:-1.; float cd=dot(q,vec2(-kv.y*sg,kv.x)), ca=dot(q,vec2(kv.x*sg,kv.y)); ar=mix(ar,ar*.60,1.-kw(fw*.60,abs(cd+.055),w1)); ar=mix(ar,cc,1.-kw(fw*.50+.035,abs(cd),w1)); ar=mix(ar,ahsap(vec2(ca,cd),sd+.5,ac,ko,ci,w1),1.-kw(fw*.50,abs(cd),w1));
          bool yat=y2.y-abs(q.y)<fw; vec3 ce=yat?ahsap(vec2(q.x,(y2.y-abs(q.y)-fw*.5)),sd+sign(q.y)*.21,ac,ko,ci,w1):ahsap(vec2(q.y,(y2.x-abs(q.x)-fw*.5)),sd+sign(q.x)*.33+.1,ac,ko,ci,w1);
          if(!yat&&y2.y-abs(q.y)<fw+.03) ce=mix(cc,ce,kw(.022,y2.y-abs(q.y)-fw,w1));
          c=ic>.0?mix(cc,ar,kw(.034,ic,w1)):ce; c=civi(c,abs(q)-(y2-fw*.5),isik*sign(q),fw*.24,w1);
        } else c=ahsap(an.x>an.y?vec2(p.y,p.z):vec2(p.x,p.z),sd+.7,ac,ko,ci,w1);
      } else if(bi>2.5&&bi<3.5){ // üçgen: kırmızı kiremitli çatı, tahta çerçeve
        if(on){ float fw=clamp(min(v0.x,v0.y)*.13,.11,.2); float ic=ke-fw; float sr=.30; float s=(q.y+y2.y)/sr, si=floor(s); vec2 t=vec2(fract(q.x/.36+.5*mod(si,2.))-.5,fract(s)); vec2 tid=vec2(floor(q.x/.36+.5*mod(si,2.)),si); float dk=length(vec2(t.x*.36,max(0.,.52-t.y)*sr*1.0))-.165; // pullu kiremit
          vec3 k1=mix(R(255.,98.,84.),R(255.,128.,92.),hs(tid+sd)); vec3 ka=mix(k1*.80,k1*1.06,smoothstep(.1,.9,t.y)); vec3 al=mix(R(214.,58.,72.),R(232.,70.,76.),hs(tid+sd+3.)); ka=mix(ka,min(k1*1.25+.05,1.),(1.-kw(.045,length(vec2(t.x*.36+.07,(t.y-.42)*sr)),w1))*.7); ka=mix(ka,al*.72,kw(-.0,dk,w1)); ka=mix(ka,R(128.,24.,58.),1.-kw(.020,abs(dk),w1));
          ka*=mix(.70,1.,smoothstep(.0,.14,ic)); vec2 kn=normalize(vec2(2.*y2.y,y2.x)); bool ta=(p.y+y2.y)<ke+.001; vec3 ce=ta?ahsap(vec2(q.x,q.y+y2.y-fw*.5),sd,ac,ko,ci,w1):ahsap(vec2(dot(q,vec2(-sign(q.x)*kn.y,kn.x)),ke-fw*.5),sd+sign(q.x)*.3,ac,ko,ci,w1);
          c=mix(cc,mix(ce,ka,step(0.,ic)),kw(.026,abs(ic),w1)); c=civi(c,vec2(abs(q.x)-(y2.x-fw*1.55),q.y+y2.y-fw*.52),isik*vec2(sign(q.x),1.),fw*.27,w1);
        } else c=ahsap(vec2(p.x*1.2,p.z),sd+.7,ac,ko,ci,w1);
      } else if(bi>5.5){ // tekerlek: jant, parmaklar, göbek
        float r=length(q),R0=y2.x,a=atan(q.y,q.x); if(on){ float jn=R0*.24; vec3 jt=ahsap(vec2(a*R0*.8,r-R0+jn*.5),sd,ac,ko,ci,w1); float dl=(fract(a/6.28318*3.)-.5)*6.28318/3.*r; jt=mix(cc,jt,kw(.018,abs(dl),w1));
          float N=6.; float aa=(fract(a/6.28318*N)-.5)*6.28318/N; float sx=abs(sin(aa)*r), pe=R0*.095; vec3 bo=mix(R(92.,44.,60.),R(138.,72.,66.),smoothstep(R0*.75,R0*.2,r)); vec3 pa=ahsap(vec2(r,sin(aa)*r),sd+floor(a/6.28318*N)*.17,ac,ko,ci,w1); vec3 icr=mix(cc*.8,bo,kw(.03,sx-pe,w1)); icr=mix(pa,icr,kw(0.,sx-pe,w1));
          c=mix(icr,jt,kw(R0-jn,r,w1)); c=mix(c,cc,1.-kw(.024,abs(r-R0+jn),w1)); c=mix(c,cc,1.-kw(R0*.29+.03,r,w1)); c=mix(c,mix(R(255.,196.,66.),R(255.,226.,120.),kw(-.1,dot(q,isik)/R0,.02)),1.-kw(R0*.29,r,w1)); c=mix(c,R(196.,110.,44.),(1.-kw(.016,abs(r-R0*.20),w1))); c=civi(c,q,isik,R0*.10,w1);
          float bl=length(vec2((fract(a/6.28318*3.+.5)-.5)*6.28318/3.*r,r-R0+jn*.5)); c=civi(c,vec2((fract(a/6.28318*6.+.5)-.5)*6.28318/6.*r,r-R0+jn*.5),vec2(0.,.6),R0*.045,w1); }
        else { float ya=atan(p.y,p.x); c=ahsap(vec2(ya*R0,p.z),sd,ac,ko,ci,w1); c=mix(c,R(122.,120.,160.),1.-kw(.13,abs(p.z),w1)); c=mix(c,cc,1.-kw(.018,abs(abs(p.z)-.13),w1)); }
      } else if(bi>3.5&&bi<4.5){ // tahta top: boyalı kuşaklı oyuncak
        float R0=y2.x; float t=q.y/R0; c=ahsap(vec2(asin(clamp(q.x/R0,-1.,1.))*R0,asin(clamp(t,-1.,1.))*R0),sd,ac,ko,ci,w1); float ku=abs(t); vec3 k2=hs(vec2(sd,9.))<.5?R(48.,190.,206.):R(255.,96.,104.); c=mix(c,R(255.,246.,222.),1.-kw(.40,ku,w1/R0)); c=mix(c,k2,1.-kw(.29,ku,w1/R0)); c=mix(c,cc,1.-kw(.022,abs(ku-.40),w1/R0));
        vec2 yz=vec2(fract(asin(clamp(q.x/R0/max(.2,sqrt(1.-t*t)),-1.,1.))*1.3+.5)-.5,t*.95); float ya=atan(yz.x,yz.y); float yr=length(yz)*(1.+.28*cos(ya*5.+3.14159)); c=mix(c,R(255.,226.,96.),1.-kw(.17,yr,w1/R0));
      } else if(bi>4.5){ // kemer: ışınsal dizili tahtalar
        float ay=max(.3,v0.x*.2),r=y2.x-ay,t=min(v0.y-max(.28,v0.y*.2),v0.y*.82),yk=-y2.y+t-min(r,t); if(on||an.y<.5&&an.x<.5){ vec2 k=q-vec2(0.,yk); float a=atan(k.x,max(k.y,0.)); float n=5.; float u=k.y>0.?a/3.14159*n:0.; float te=k.y>0.?(.5-abs(fract(u)-.5))*3.14159/n*length(k):9.; float id=k.y>0.?floor(u):9.+sign(q.x); vec2 yo=k.y>0.?don2(k,-(floor(u)+.5)*3.14159/n):vec2(q.x-sign(q.x)*(y2.x-ay*.5),q.y); c=ahsap(vec2(yo.y,yo.x*.55),sd+id*.137,ac,ko,mix(ko,ci,.6),w1); c*=.93+.14*hs(vec2(id,sd)); if(k.y>0.) c=mix(cc,c,kw(.020,te,w1)); else c=mix(cc,c,kw(.020,abs(k.y),w1)); c=civi(c,vec2(abs(q.x)-(y2.x-ay*.5),q.y+y2.y-.16),isik*vec2(sign(q.x),1.),.05,w1);
          c=mix(c,min(ac*1.12+.03,1.),(1.-kw(.03,abs(ke-.065),w1))*.6); } else c=ahsap(vec2(p.x+p.y,p.z),sd+.7,ac,ko,ci,w1);
      } else { // kiriş ve direk
        bool dik=v0.y>v0.x; float L=dik?y2.y:y2.x,B=dik?y2.x:y2.y; vec2 s=dik?vec2(q.y,-q.x):q; vec2 isk=dik?vec2(isik.y,-isik.x):isik; float ucY=dik?an.y:an.x;
        if(!on&&ucY>.6){ vec2 z=vec2(p.z,s.y)/vec2(.55,B); float r=length(vec2(p.z*.8,s.y)-vec2(.05,.03))+.03*gr(vec2(p.z*4.,s.y*4.)+sd*9.); c=mix(R(255.,222.,160.),R(238.,176.,104.),smoothstep(.0,.5,r)); c=mix(c,R(190.,112.,62.),(1.-kw(.24,abs(fract(r*9.)-.5),w1*9.))*.75); }
        else { c=ahsap(on?s:vec2(s.x,p.z+.3),sd,ac,ko,ci,w1);
          if(on){ float ub=L-abs(s.x); c=mix(c,min(ac*1.10+.03,1.),(1.-kw(.10,ub,w1))*.55); // uçta açık kesik
            c=mix(c,min(ac*1.16+.04,1.),(1.-kw(.018,abs(ke-.075),w1))*smoothstep(-.2,.6,dot(normalize(s/vec2(L,B)),isk))*.75); float nr=clamp(B*.17,.045,.075); vec2 ns=vec2(abs(s.x)-(L-max(.20,B*.7)),B>.42?abs(s.y)-B*.48:s.y); c=civi(c,ns,isk*vec2(sign(s.x),B>.42?sign(s.y):1.),nr,w1);
            if(L>1.7&&hs(vec2(sd,12.))>.45){ float pb=abs(s.x-(hs(vec2(sd,13.))-.5)*L*.5)-.20; c=mix(c,R(122.,120.,160.),1.-kw(0.,pb,w1)); c=mix(c,R(196.,200.,230.),(1.-kw(.0,pb+.05,w1))*kw(-.2,s.y/B*1.+.2,.02)); c=mix(c,R(70.,52.,96.),1.-kw(.018,abs(pb),w1)); vec2 pc=vec2(s.x-(hs(vec2(sd,13.))-.5)*L*.5,s.y); c=civi(c,vec2(pc.x,abs(pc.y)-B*.5),isk*vec2(1.,sign(pc.y)),nr*.8,w1); } } }
      }
      float ct=catlak(q*(v0.y>v0.x?vec2(2.3,.5):vec2(.5,2.3)),v1.xy*(v0.y>v0.x?vec2(2.3,.5):vec2(.5,2.3)),has,sd,.05,1.15); c=mix(c,R(255.,234.,186.),(1.-kw(.075,ct,w1*1.4))*.95); c=mix(c,R(140.,78.,38.),1.-kw(0.,ct,w1*1.4));` + kenarC('R(96.,40.,48.)', '.022') + SON },
    buz: { isl: .75, desen: VERI + `
      float olc=min(1.,min(v0.x,v0.y)); vec2 wq=dq; float dg=(q.y+y2.y)/v0.y;
      c=mix(R(62.,168.,244.),R(146.,226.,255.),smoothstep(-.05,1.05,dg));
      vec3 hu=hucre(q*1.15/max(.5,olc)+sd*31.); c=mix(c,c*vec3(.72,.88,1.),step(.62,hu.y)*.8); c=mix(c,min(c*1.22+.06,1.),step(hu.y,.30)*.8); c=mix(c,R(212.,246.,255.),(1.-kw(.028,hu.x*.6,w1))*.75);     // içteki kristal yüzleri
      float is=smoothstep(.75,.0,length(q/max(y2,vec2(.4)))); c=mix(c,R(222.,252.,255.),is*.55);                                                     // içten gelen ışık
      for(int i=0;i<5;i++){ float j=float(i); vec2 rb=vec2(fract(hs(vec2(sd,1.))+j*.381966),fract(hs(vec2(sd,2.))+j*.7548777)); vec2 b=(rb-.5)*(v0.xy-.36); float br=.030+.045*hs(vec2(sd+j,7.)); vec2 z=q-b; float d=length(z); c=mix(c,R(238.,253.,255.),(1.-kw(.014,abs(d-br),w1))*.95); c=mix(c,vec3(1.),1.-kw(br*.32,length(z-vec2(-.35,.35)*br),w1)); }
      if((bi<.5||bi>3.5&&bi<4.5||bi>5.5)&&olc>.8){ float R0=min(y2.x,y2.y)*.60; float a=atan(q.y,q.x)+sd*3., r=length(q)/R0; a=abs(fract(a/6.28318*6.)-.5)*6.28318/6.; vec2 z=vec2(cos(a),sin(a))*r; float w=w1/R0; // donmuş kar tanesi
        float d=max(abs(z.y)-.052,z.x-.98); vec2 k=z-vec2(.52,0.); d=min(d,max(abs(dot(k,vec2(-.707,.707)))-.045,max(-k.y,length(k)-.36))); k=z-vec2(.78,0.); d=min(d,max(abs(dot(k,vec2(-.707,.707)))-.04,max(-k.y,length(k)-.22))); d=min(d,r-.17); c=mix(c,R(52.,140.,226.),(1.-kw(.045,d,w))*.55); c=mix(c,R(250.,255.,255.),1.-kw(0.,d,w)); }
      float s=dot(wq,vec2(.80,-.60))+sd*2.; float se=fract(s*.62); float bn=kw(.10,se,w1)*(1.-kw(.27,se,w1))+kw(.33,se,w1)*(1.-kw(.375,se,w1)); if(on) c=mix(c,vec3(1.),bn*.42*kw(.13,ke,w1));                       // dünyaya göre sabit duran parlak şeritler
      if(on){ c=mix(c,R(236.,252.,255.),(1.-kw(.028,abs(ke-.15*olc-.02),w1))*.9); c=mix(c,R(178.,236.,255.),(1.-kw(.13*olc,ke,w1))*.45); } else c=mix(c,R(196.,240.,255.),.35);
      if(hs(vec2(sd,21.))>.35&&bi<3.5||bi>4.5&&bi<5.5){ float t=(bi>2.5&&bi<3.5)?ke+(p.y<-y2.y+.3?9.:0.):y2.y-p.y; float dl=.10+.10*olc*(.5+.5*sin(p.x*6.3+sd*30.))*(.6+.6*gr(vec2(p.x*2.6,sd*50.)))+.05*sin(p.x*13.+sd*9.); if(!on&&vNo.y>.5) dl=9.; if(!on&&vNo.y<-.2) dl=-1.; float k=1.-kw(dl,t,w1); c=mix(c,R(70.,150.,226.),(1.-kw(dl+.045,t,w1))*.75); c=mix(c,mix(R(206.,226.,255.),vec3(1.),kw(-.06-.5*dl,-t,.03)),k); isl*=1.-k; } // kar başlığı
      float ct=catlak(q,v1.xy,has,sd,.05,2.); vec2 hv=q-v1.xy; float rr=length(hv)*(1.+.10*cos(atan(hv.y,hv.x)*7.)); float hk=has*.62; float ha=min(abs(rr-hk*.55),abs(rr-hk*1.15))-.016; if(has>.05) ct=min(ct,ha+step(.55,hs(vec2(floor(atan(hv.y,hv.x)*2.23),sd)))*9.);
      c=mix(c,min(c*1.12+.10,1.),smoothstep(1.2*has,0.,length(hv))*has*.55); c=mix(c,R(34.,104.,206.),(1.-kw(.040,ct,w1))*.85); c=mix(c,vec3(1.),1.-kw(0.,ct,w1));` + kenarC('R(40.,96.,190.)', '.018') + SON },
    tas: { isl: .0, desen: VERI + `
      vec2 f=on?q:(an.x>an.y?vec2(p.z,p.y):vec2(p.x,p.z+9.)); float to=hs(vec2(sd,2.)); vec3 a1=uTas1, a2=uTas2;
      c=mix(a1,a2,smoothstep(.1,.9,.5+.30*sin(f.x*1.1+sd*8.)+.55*(gr(f*1.5+sd*20.)-.5))); c*=.94+.11*to; c=mix(c,c*vec3(1.10,1.02,.94),smoothstep(.45,.75,gr(f*.95+sd*41.))*.8); c=mix(c,c*vec3(.86,.95,1.12),smoothstep(.5,.8,gr(f*1.1+sd*23.+7.))*.7); if(on){ float gy=dot(dq/max(y2,vec2(.3)),vec2(-.45,.75)); c*=mix(.80,1.10,smoothstep(-.9,.7,gy)); }
      vec3 hu=hucre(f*vec2(1.25,1.6)+sd*17.); c*=hu.y<.33?.84:hu.y>.70?1.13:1.; float iz=(1.-kw(.030,hu.x*.55,w1))*step(.38,gr(f*2.3+sd*7.)); c=mix(c,a2*vec3(.50,.45,.62),iz*.85);                             // yontulmuş yüzler
      { vec2 g=f+vec2(.03,-.03); vec3 h2=hucre(g*vec2(1.25,1.6)+sd*17.); c=mix(c,min(a1*1.20+.05,1.),(1.-kw(.028,h2.x*.55,w1))*step(.38,gr(g*2.3+sd*7.))*(1.-iz)*.55); }
      vec2 bi2=floor(f*4.6+sd*9.), bf=fract(f*4.6+sd*9.)-.5; float bh=hs(bi2); vec2 bo=(vec2(hs(bi2+3.),hs(bi2+5.))-.5)*.5; float bd=length((bf-bo)*vec2(1.,1.35)); c=mix(c,a2*vec3(.62,.56,.72),(1.-kw(.10+.10*hs(bi2+8.),bd,w1*4.6))*step(.74,bh)); c=mix(c,min(a1*1.16+.05,1.),(1.-kw(.09,bd,w1*4.6))*step(bh,.13));
      if(on&&bi<4.6&&bi!=4.){ c=mix(c,a2*vec3(.66,.60,.76),(1.-kw(.018,abs(ke-.17),w1))*.55*step(.30,gr(q*1.9+sd*3.))); c=mix(c,min(a1*1.13+.04,1.),(1.-kw(.12,ke,w1))*.38); }                                             // kalem payı
      if(bi>4.5&&bi<5.5&&on){ float ay=max(.3,v0.x*.2),r=y2.x-ay,t=min(v0.y-max(.28,v0.y*.2),v0.y*.82),yk=-y2.y+t-min(r,t); vec2 k=q-vec2(0.,yk); float n=7.,u=atan(k.x,k.y)/3.14159*n; float te=k.y>0.?(.5-abs(fract(u+.5)-.5))*3.14159/n*length(k):abs(k.y); te=min(te,k.y>0.?9.:abs(fract((k.y)/.62+.5)-.5)*.62); c*=k.y>0.?.92+.17*hs(vec2(floor(u+.5),sd)):1.; c=mix(a2*vec3(.42,.36,.55),c,kw(.024,te,w1)); }
      if(bi>5.5&&on){ float r=length(q); c=mix(c,a2*vec3(.45,.40,.58),1.-kw(.026,abs(r-y2.x*.68),w1)); c=mix(c,a2*vec3(.32,.26,.46),1.-kw(y2.x*.20,r,w1)); c=mix(c,min(a1*1.15+.05,1.),(1.-kw(.03,abs(r-y2.x*.24),w1))*.8); float g=abs(fract(atan(q.y,q.x)/6.28318*8.)-.5)*6.28318/8.*r; c=mix(c,a2*vec3(.5,.44,.62),(1.-kw(.02,g,w1))*step(y2.x*.70,r)); }
      if(uYos.x>.5&&bi!=4.&&bi<5.5&&hs(vec2(sd,31.))>.25){ float t=(bi>2.5&&bi<3.5)?ke+(p.y<-y2.y+.3?9.:0.):y2.y-p.y; float dl=.09+.13*gr(vec2(p.x*2.1+sd*30.,1.))+.035*abs(sin(p.x*9.+sd*7.)); dl*=smoothstep(.30,.55,gr(vec2(p.x*.9+sd*13.,4.))+.15); if(!on&&vNo.y>.5) dl=9.*step(.28,gr(p.xz*1.9+sd*8.)); if(!on&&vNo.y<-.2) dl=-1.; float k=1.-kw(dl,t,w1);   // yosun / kar / kum örtüsü
        c=mix(c,a2*vec3(.52,.48,.62),(1.-kw(dl+.045,t,w1))*step(.02,dl)*.8); vec3 yo=mix(uYos2,uYos1,kw(-.55*dl,-t,.012)); vec2 yb=fract(p.xy*7.)-.5; yo=mix(yo,min(uYos1*1.3+.06,1.),(1.-kw(.16,length(yb+(hs(floor(p.xy*7.))-.5)*.4),w1*7.))*step(.6,hs(floor(p.xy*7.)+2.))); c=mix(c,yo,k); }
      float ct=catlak(q,v1.xy,has,sd,.065,1.9); c=mix(c,min(a1*1.22+.06,1.),(1.-kw(.0,catlak(q+vec2(.03,-.035),v1.xy,has,sd,.065,1.9),w1))*.9); c=mix(c,R(52.,34.,82.),1.-kw(0.,ct,w1));` + kenarC('a2*vec3(.30,.22,.42)', '.0') + SON },
    jole: { isl: 1.0, bas: `
      vec3 joleRenk(float s){ float k=floor(fract(s*7.31)*5.); return k<.5?R(255.,62.,112.):k<1.5?R(255.,146.,28.):k<2.5?R(124.,212.,44.):k<3.5?R(168.,92.,246.):R(40.,176.,250.); }
      // meyve dilimleri: z hücre içi konum (birim), r yarıçap, t tür; a: örtme
      vec4 meyveD(vec2 z,float r,float t,float w){ float d=length(z)/r, a=atan(z.y,z.x); w/=r; vec3 c; float al;
        if(t<1.){ al=1.-kw(1.,d,w); c=R(255.,150.,30.); c=mix(c,R(255.,238.,196.),1.-kw(.86,d,w)); float u=abs(fract(a/6.28318*8.)-.5)*6.28318/8.*d; c=mix(c,mix(R(255.,196.,74.),R(255.,164.,40.),d),(1.-kw(.76,d,w))*kw(.045,u,w)*kw(.10,d,w)); }
        else if(t<2.){ al=1.-kw(1.,d,w); c=R(150.,102.,52.); c=mix(c,R(126.,206.,58.),1.-kw(.90,d,w)); c=mix(c,R(186.,234.,96.),(1.-kw(.62,d,w))); float u=fract(a/6.28318*11.)-.5; c=mix(c,R(48.,34.,44.),1.-kw(.085,length(vec2(u*6.28318/11.*d,(d-.50)*.55)),w)); c=mix(c,R(246.,252.,214.),1.-kw(.27+.03*cos(a*6.),d,w)); }
        else if(t<3.){ vec2 s=z/r; s.y=-s.y+.05; float e=length(vec2(s.x*(1.05+.55*max(s.y,0.)),s.y*.93)); al=1.-kw(.95,e,w); c=mix(R(255.,220.,214.),R(255.,72.,92.),smoothstep(.20,.62,e)); c=mix(c,R(232.,28.,66.),kw(.76,e,w)); c=mix(c,R(255.,246.,232.),(1.-kw(.05,abs(s.x),w))*(1.-kw(.55,e,w))*.9); vec2 g=vec2(fract(s.x*3.+.5)-.5,fract(s.y*2.6+.5*mod(floor(s.x*3.+.5),2.))-.5); c=mix(c,R(255.,226.,116.),(1.-kw(.15,length(g*vec2(1.3,.9)),w*3.))*kw(.72,e,w)); float yp=max(abs(s.x)-.55+.25*abs(sin(s.x*9.)),abs(s.y+.86)-.16); al=max(al,1.-kw(0.,yp,w)); c=mix(c,R(74.,190.,74.),1.-kw(0.,yp,w)); }
        else { al=1.-kw(.80,d,w); c=mix(R(116.,108.,236.),R(70.,62.,186.),kw(-.1,dot(z/r,vec2(.6,-.8)),w)); c=mix(c,R(48.,38.,130.),(1.-kw(.30,length(z/r-vec2(.05,.12))+.07*cos(a*5.),w))); c=mix(c,R(214.,218.,255.),1.-kw(.15,length(z/r-vec2(-.36,.36)),w)); }
        return vec4(c,al); }`,
      desen: VERI + `
      vec3 jr=joleRenk(sd); float kk=min(v0.x,v0.y); c=jr; float dg=dot(dq,vec2(.55,-.75))/max(.4,length(y2));
      c=mix(jr*vec3(.80,.70,.84),jr,smoothstep(.0,.30,ke)); c=mix(c,min(jr*1.25+vec3(.10,.09,.08),1.),smoothstep(-.10,.95,dg)*.75);                                     // ışık karşı alttan süzülür
      vec2 kay=(vG.xy/-vG.z)*-.35;                                                                                                  // içteki meyveler derinde durur
      if(on||bi>3.5&&bi<4.5){ vec2 say=bi>3.5&&bi<4.5||bi>5.5?vec2(3.):max(vec2(1.),floor(v0.xy/clamp(kk*.92,.46,.70)+.35)), g2=v0.xy/say; float g=min(g2.x,g2.y); vec2 z=(q+y2)/g2, id=floor(z); vec2 o=(vec2(hs(id+sd*9.),hs(id+sd*5.+4.))-.5)*.24*step(1.5,max(say.x,say.y)); vec2 fz=(fract(z)-.5)*g2/g; vec2 me=q-(fz-o)*g; float r=g*(.31+.07*hs(id+3.)+(bi>3.5&&bi!=5.?.08:0.)); float pay=icte(me,v0,bi)-r;
        if(pay>.03&&hs(id+sd*3.)>.16){ float t=floor(fract(hs(vec2(sd,6.))+(id.x+id.y*2.)*.29)*4.); vec2 zz=don2((fz-o)*g,(hs(id+sd)-.5)*2.4); float gl=1.-kw(r*1.02,length(zz-vec2(.05,.06)),r*.25); c=mix(c,c*vec3(.70,.62,.76),gl*.55); vec4 m=meyveD(zz,r,t,w1); c=mix(c,mix(m.rgb,jr*1.05,.16),m.a*.96); } 
        for(int i=0;i<6;i++){ float j=float(i); vec2 b=(vec2(hs(vec2(sd,j)),hs(vec2(j,sd+3.)))-.5)*(v0.xy-.25); float br=.022+.035*hs(vec2(sd+j,7.)); if(icte(b,v0,bi)>.12){ c=mix(c,min(jr*1.3+.22,1.),(1.-kw(br,length(q-b),w1))*.75); c=mix(c,vec3(1.),1.-kw(br*.4,length(q-b-vec2(-.3,.3)*br),w1)); } }
        vec2 e=.02*vec2(1.,0.); vec2 gn=vec2(icte(q+e.xy,v0,bi)-icte(q-e.xy,v0,bi),icte(q+e.yx,v0,bi)-icte(q-e.yx,v0,bi)); gn=length(gn)>1e-4?-normalize(gn):vec2(0.); vec2 gw=vec2(v1.z*gn.x-v1.w*gn.y,v1.w*gn.x+v1.z*gn.y); float ys=dot(gw,vec2(-.62,.78)); float kn=clamp(kk*.20,.09,.20), kl=clamp(kk*.055,.026,.055);
        if(bi<3.5||bi>4.5){ vec2 ad=(bi<2.5)?normalize(max(abs(q)-(y2-kk*.28),0.)+1e-4)*sign(q):gn; if(bi<2.5){ vec2 u=y2-kk*.30; vec2 m=max(abs(q)-u,0.); float rr=kk*.30-length(m); vec2 aw=length(m)>1e-4?normalize(m)*sign(q):gn; aw=vec2(v1.z*aw.x-v1.w*aw.y,v1.w*aw.x+v1.z*aw.y); ys=dot(aw,vec2(-.62,.78)); if(all(greaterThan(m,vec2(0.)))) { kn=kn; ke=rr; } }
          float bo=smoothstep(.28,.60,ys); c=mix(c,vec3(1.),(1.-kw(kl*bo,abs(ke-kn),w1))*step(.05,bo)*.95); float al=smoothstep(.55,.9,-ys); c=mix(c,min(jr*1.35+.24,1.),(1.-kw(kl*.8*al,abs(ke-kn*.75),w1))*step(.05,al)*.85); } }
      float ct=catlak(q,v1.xy,has,sd,.055,1.2); c=mix(c,min(jr*1.3+.25,1.),(1.-kw(.04,ct,w1))*.9); c=mix(c,jr*vec3(.52,.36,.60),1.-kw(0.,ct,w1));` + SON },
    bulut: { isl: .0, yum: .07, desen: VERI + `
      c=mix(R(206.,198.,255.),vec3(1.),smoothstep(-1.05,.25,(q.y+.10*sin(q.x*3.+sd*9.))/max(y2.y,.3))); c=mix(c,R(255.,226.,240.),smoothstep(.45,.8,gr(q*.9+sd*9.))*.55);
      if(on){ float g=clamp(min(v0.x,v0.y)*.95,.55,1.05); vec2 z=q/g+vec2(hs(vec2(sd,1.)),hs(vec2(sd,2.)))*step(1.5,max(v0.x,v0.y)/g)+.5; if(v0.y<g*1.5) z.y=q.y/g+.5; if(v0.x<g*1.5) z.x=q.x/g+.5; vec2 id=floor(z),f=(fract(z)-.5-(vec2(hs(id+sd),hs(id+sd+4.))-.5)*.2)*g; if(hs(id+sd*7.)<.5) f.x=-f.x; vec2 me=q-(fract(z)-.5)*g; 
        if(icte(me,v0,bi)>g*.30){ float r=length(f),a=atan(f.y,f.x); float sp=abs(r-g*(.075+.031*(a+3.14159)))-.018*smoothstep(3.3,1.6,a)*smoothstep(-3.3,-2.2,a)-.006; float yy=step(r,g*.29); c=mix(c,R(232.,224.,255.),(1.-kw(g*.27,r,.03))*.55); c=mix(c,R(168.,152.,226.),(1.-kw(0.,sp,w1))*yy*.95); } // kıvrım
        vec2 yl=q*2.3+sd*11.; vec2 yi=floor(yl),yf=fract(yl)-.5; float yv=abs(yf.x)*abs(yf.y)*60.+length(yf)*2.6; c=mix(c,R(255.,236.,150.),(1.-kw(.42,yv,.05))*step(.90,hs(yi))); }
      float ct=catlak(q,v1.xy,has,sd,.035,1.2); c=mix(c,R(196.,184.,244.),(1.-kw(0.,ct,w1))*.9); c=mix(c,R(214.,206.,250.),(1.-kw(has*.55,length(q-v1.xy)+.10*sin(atan(q.y-v1.y,q.x-v1.x)*6.),.03))*.55*step(.05,has));` + SON },
    balon: { isl: 1.0, yum: .05, bas: `vec3 balonRenk(float s){ float k=floor(fract(s*5.77)*5.); return k<.5?R(255.,70.,92.):k<1.5?R(255.,190.,34.):k<2.5?R(48.,196.,232.):k<3.5?R(255.,110.,190.):R(120.,206.,70.); }`, desen: VERI + `
      vec3 br=balonRenk(sd); c=br; vec2 n=q/y2; float y=n.y; float bom=(bi>3.5&&bi<4.5||bi>5.5)?1.:0.; float en=sqrt(max(.02,1.-y*y)); float u=asin(clamp(n.x/en,-1.,1.))/3.14159*3.; // dilimler
      if(bom>.5){ float k=mod(floor(u+.5),2.); vec3 ik=mix(br,vec3(1.),.80); c=mix(br,ik,k); c=mix(c,br*vec3(.72,.62,.74),(1.-kw(.03,(.5-abs(fract(u+.5)-.5))*en,w1*1.2))*.55); }
      else { float s=dot(q,vec2(.7,.7))*1.9; c=mix(br,mix(br,vec3(1.),.72),kw(.55,abs(fract(s)-.5)*2.,w1*3.)); c=mix(c,br*vec3(.72,.62,.74),(1.-kw(.03,abs(ke-.11),w1))*.6); float kr=abs(fract((abs(q.x)*1.+q.y*.35)*5.)-.5); c=mix(c,br*vec3(.70,.60,.74),(1.-kw(.09,kr,w1*5.))*(1.-kw(.10,ke,w1))*.6); }
      c=mix(c,br*vec3(.80,.70,.84),smoothstep(.2,-1.,y)*.45); if(vU.x>.5){ c=balonRenk((floor(vU.x+.5)-.5)/5./5.77); } else if(p.y<-y2.y+.01) c=br*vec3(.80,.66,.80);` + SON }
  };

  const uV = { value: null }, uTas1 = { value: new THREE.Color() }, uTas2 = { value: new THREE.Color() }, uYos = { value: new THREE.Vector2(1, 0) }, uYos1 = { value: new THREE.Color() }, uYos2 = { value: new THREE.Color() };
  const TAS = { // dünyaya göre taş ve örtüsü
    cayir: ['#dcd8ee', '#b0a8d6', '#8fdc58', '#4fae4c'], kumsal: ['#ffe2b0', '#eec088', '#fff0c8', '#eccf92'], kar: ['#bccbe8', '#93a6d2', '#ffffff', '#cfe0ff'], seker: ['#f3c9dc', '#d79fc4', '#fff6ec', '#ffd0dc'], orman: ['#b9b2ea', '#8f88cc', '#66ecbc', '#2fa898'], gok: ['#dcd6fa', '#b6abe8', '#fff3b8', '#ffd45e'], oyuncak: ['#d9d3ee', '#aca3d8', '#ffe9b8', '#ffc870'], deniz: ['#cfd3f2', '#9fa6dc', '#ffc2c8', '#f58fa6'], dino: ['#e6d3bc', '#bf9f88', '#b5dd5c', '#6fae44'], uzay: ['#e2daf2', '#aea0d6', '#b8f0ee', '#6ec6d8'], lunapark: ['#eed6de', '#c6a2bc', '#ffe2a0', '#ffb85c'], masal: ['#ded9f6', '#b2a9e2', '#ffd9ee', '#f2a5d2']
  };
  function biyom(ad) { const t = TAS[ad] || TAS.cayir;[uTas1, uTas2, uYos1, uYos2].forEach((u, i) => u.value.set(t[i])); }
  biyom('cayir');
  /* deri ağındaki blok numarasını gölgelendiriciye taşır */
  function blokBoya(m) {
    const o = DESEN[m], u = { uV }; if (m === 'tas') Object.assign(u, { uTas1, uTas2, uYos, uYos1, uYos2 });
    const b = MV.boya({ isl: o.isl, yum: o.yum, u: Object.assign({}, u), bas: 'varying float vK;' + ORT + (o.bas || ''), desen: o.desen }), eski = b.onBeforeCompile;
    b.onBeforeCompile = s => { eski(s); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('varying vec3 vP,', 'varying float vK;\nvarying vec3 vP,').replace('vP=position;', `vP=position;
      #ifdef USE_SKINNING
        vK=skinIndex.x;
      #else
        vK=0.;
      #endif
`); };
    return b;
  }

  /* ================= KULE (toplu çizim) ================= */
  const K = { blok: [], yer: [], kirli: new Set(), eksilen: new Set(), ag: {}, kont: null, veri: null, iskelet: null, sahne: null }, geoOn = new Map();
  let NB = N0, mat = null, matK = null;
  const SIFIR = new THREE.Matrix4().makeScale(0, 0, 0), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  function veriKur() {
    const v = new Float32Array(NB * 3 * 4); K.veri = new THREE.DataTexture(v, NB, 3, THREE.RGBAFormat, THREE.FloatType); K.veri.needsUpdate = true; uV.value = K.veri;
    const B = []; for (let i = 0; i < NB; i++) { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; b.matrixWorld.copy(SIFIR); B.push(b); } K.iskelet = new THREE.Skeleton(B, B.map(() => new THREE.Matrix4()));
  }
  function bosGeo() { const g = new THREE.BufferGeometry(), F = (n, k) => new THREE.BufferAttribute(new Float32Array(n * k), k); g.setAttribute('position', F(3, 3)); g.setAttribute('normal', F(3, 3)); g.setAttribute('uv', F(3, 2)); g.setAttribute('dn', F(3, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(12), 4)); g.setAttribute('skinWeight', F(3, 4)); g.setIndex([0, 1, 2]); return g; }
  function agYap(g, m, ad) { const a = new THREE.SkinnedMesh(g, m); a.bindMode = 'detached'; a.bind(K.iskelet, new THREE.Matrix4()); a.frustumCulled = false; a.matrixAutoUpdate = false; a.name = 'blok-' + ad; return a; }
  function sahneKur(s) {
    if (K.sahne) return; K.sahne = s; if (!K.veri) veriKur(); mat = {}; for (const m of MALZEME) { mat[m] = blokBoya(m); s.add(K.ag[m] = agYap(bosGeo(), mat[m], m)); }
    matK = MV.kontur(9.5, { geri: .045 }); s.add(K.kont = agYap(bosGeo(), matK, 'cizgi')); s.add(K.kontB = agYap(bosGeo(), MV.kontur(9.5, { geri: .42 }), 'cizgi-bulut')); parcaKur(s);
  }
  function geoAl(m, b, w, h, c) { const k = [m, b, w.toFixed(2), h.toFixed(2), m === 'tas' || m === 'bulut' ? c : 0].join('|'); let g = geoOn.get(k); if (!g) { if (geoOn.size > 160) geoOn.clear(); geoOn.set(k, g = geoYap(m, b, w, h, c)); g.userData.dolgun = m === 'jole' || m === 'bulut' || m === 'balon' || b === 'top' || b === 'tekerlek' || b === 'kemer'; } return g; }
  const dizin = (g, cizgi) => MV.hiz.blokDizin(g, cizgi) || (g.index ? g.index.array : null); // iPad'de sade üçgenler
  function birlestir(L, cizgi) {
    let nv = 0, ni = 0; for (const b of L) { nv += b.geo.attributes.position.count; ni += dizin(b.geo, cizgi) ? dizin(b.geo, cizgi).length : b.geo.attributes.position.count; } if (!nv) return bosGeo();
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), S = new Uint16Array(nv * 4), W = new Float32Array(nv * 4), U = cizgi ? null : new Float32Array(nv * 2), DN = cizgi ? new Float32Array(nv * 3) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0;
    for (const b of L) { const g = b.geo, n = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); if (U && g.attributes.uv) U.set(g.attributes.uv.array, v * 2); if (DN) DN.set(g.attributes.dn.array, v * 3); for (let j = 0; j < n; j++) { S[(v + j) * 4] = b.no; W[(v + j) * 4] = 1; } const x = dizin(g, cizgi); if (x) { for (let j = 0; j < x.length; j++) I[i++] = x[j] + v; } else for (let j = 0; j < n; j++) I[i++] = v + j; v += n; }
    const g = new THREE.BufferGeometry(), A = (a, k) => new THREE.BufferAttribute(a, k); g.setAttribute('position', A(P, 3)); g.setAttribute('normal', A(N, 3)); g.setAttribute('skinIndex', A(S, 4)); g.setAttribute('skinWeight', A(W, 4)); if (U) g.setAttribute('uv', A(U, 2)); if (DN) g.setAttribute('dn', A(DN, 3)); g.setIndex(A(I, 1)); return g;
  }
  function topla() { // yalnız yeni blok gelince
    if (!K.kirli.size) return; for (const m of K.eksilen) K.kirli.add(m); K.eksilen.clear(); for (const m of K.kirli) { const a = K.ag[m], e = a.geometry; a.geometry = birlestir(K.blok.filter(b => b.m === m)); e.dispose(); } K.kirli.clear();
    const e = K.kont.geometry; K.kont.geometry = birlestir(K.blok.filter(b => b.m !== 'bulut'), true); e.dispose(); const f = K.kontB.geometry; K.kontB.geometry = birlestir(K.blok.filter(b => b.m === 'bulut'), true); f.dispose(); for (const a of [K.kont, K.kontB, ...Object.values(K.ag)]) a.visible = a.geometry.index.count > 3;
  }
  function yerAl() { // boş numara; dolduysa sahneden çıkarılıp bırakılması unutulmuş bloklar geri alınır
    if (!K.yer.length && K.blok.length >= NB) for (const b of K.blok.slice()) if (!b.grup.parent) b.el.birak();
    if (K.yer.length) return K.yer.pop(); if (K.blok.length < NB) return K.blok.length; MV.hata && MV.hata('blok sınırı aşıldı: ' + NB); return NB - 1;
  }

  /* tür başına yay: sıklık, sönüm, ezilme payı, hız değişince sallanma */
  const YAY = { tahta: [46, 13, .035, 0], buz: [60, 18, .02, 0], tas: [60, 20, .014, 0], jole: [17, 2.6, .20, .012], bulut: [12, 4, .17, .008], balon: [15, 3.2, .16, .010] };
  let sayac = 0;
  function yap(o) {
    const m = DESEN[o.m] ? o.m : 'tahta', b = o.b in BICIM ? o.b : 'kutu'; let w = +o.w || 1, h = +o.h || w; if (b === 'top' || b === 'tekerlek') h = w;
    if (!K.veri) veriKur(); if (!K.sahne && MV.ctx) sahneKur(MV.ctx.sahne);
    const tohum = o.tohum !== undefined ? o.tohum : (sayac++ * .61803 + .17) % 1, grup = new THREE.Group(), no = yerAl(); grup.userData.blok = o;
    const T = { m, b, w, h, no, grup, geo: geoAl(m, b, w, h, Math.floor(tohum * 4)), tohum, has: 0, hx: 0, hy: 0, e: 0, ev: 0, s: 0, sv: 0, yon: 0, flas: 0, x: NaN, y: 0, vx: 0, vy: 0, zo: .95 + .08 * ((tohum * 7) % 1), canli: true, gor: false };
    K.blok.push(T); K.kirli.add(m);
    const el = {
      grup, m, b, w, h,
      vur(siddet = .5, x, y, hasar) {
        const k = MV.kis(siddet, 0, 1), Y = YAY[m]; let lx = 0, ly = h * .3;
        if (x !== undefined && x !== null) { const c = Math.cos(grup.rotation.z), s = Math.sin(grup.rotation.z), dx = x - grup.position.x, dy = y - grup.position.y; lx = MV.kis(c * dx + s * dy, -w / 2, w / 2); ly = MV.kis(-s * dx + c * dy, -h / 2, h / 2); }
        T.ev -= Y[2] * Y[0] * (.35 + k); T.sv += (lx > 0 ? -1 : 1) * Y[2] * Y[0] * (.3 + k) * .8; if (k > .25) T.flas = Math.max(T.flas, .55 * k);
        const once = basamak(T.has); T.has = hasar !== undefined ? MV.kis(hasar, 0, 1) : Math.min(1, T.has + (k > .15 ? k * .55 : 0)); if (basamak(T.has) > once) { if (once === 0) { T.hx = lx * .92; T.hy = ly * .92; } if (gorunur(grup)) kiymik(T, 2 + basamak(T.has), k); }
      },
      hasar(k) { T.has = MV.kis(k, 0, 1); }, sifirla() { T.has = T.e = T.ev = T.s = T.sv = T.flas = 0; T.x = NaN; },
      birak() { if (!T.canli) return; T.canli = false; const i = K.blok.indexOf(T); K.blok.splice(i, 1); K.iskelet.bones[no].matrixWorld.copy(SIFIR); K.yer.push(no); K.eksilen.add(m); if (grup.parent) grup.parent.remove(grup); }
    };
    T.el = el; return el;
  }
  const basamak = k => k < .12 ? 0 : k < .45 ? 1 : k < .78 ? 2 : 3;
  function gorunur(g) { if (!g.parent) return false; for (let p = g; p; p = p.parent) if (!p.visible) return false; return true; }
  function guncelle(dt, t) {
    if (!K.sahne) return;
    topla();
    const v = K.veri.image.data, sat = NB * 4, dd = Math.min(dt, .033);
    for (const T of K.blok) {
      const g = T.grup, B = K.iskelet.bones[T.no].matrixWorld; if (!gorunur(g)) { B.copy(SIFIR); T.x = NaN; continue; }
      const Y = YAY[T.m]; g.updateWorldMatrix(true, false); const E = g.matrixWorld.elements, x = E[12], y = E[13];
      if (dd > 0) {
        if (Y[3] && T.x === T.x) { const vx = MV.kis((x - T.x) / dd, -30, 30), vy = MV.kis((y - T.y) / dd, -30, 30); T.sv -= MV.kis(vx - T.vx, -9, 9) * Y[3] * Y[0]; T.ev += MV.kis(vy - T.vy, -9, 9) * Y[3] * Y[0]; T.vx = vx; T.vy = vy; } T.x = x; T.y = y;
        for (let i = 0; i < 2; i++) { const h = dd / 2; T.ev += (-Y[0] * Y[0] * T.e - 2 * Y[1] * T.ev) * h; T.e += T.ev * h; T.sv += (-Y[0] * Y[0] * T.s * .8 - 2 * Y[1] * T.sv) * h; T.s += T.sv * h; }
        T.flas *= Math.exp(-14 * dd);
      }
      const by = Math.min(1, 1.1 / T.h), e = MV.kis(T.e, -Y[2], Y[2]) * by, s = MV.kis(T.s, -Y[2], Y[2]) * by * .8; // ezil–esne (tabanı yerinde kalır), yana sallan
      M1.set(1 - e * .7, s, 0, s * T.h * .5, 0, 1 + e, 0, e * T.h * .5, 0, 0, T.zo * (1 - e * .5), 0, 0, 0, 0, 1); B.multiplyMatrices(g.matrixWorld, M1);
      const j = T.no * 4, l = Math.hypot(E[0], E[1]) || 1, bk = basamak(T.has); v[j] = T.w; v[j + 1] = T.h; v[j + 2] = T.tohum; v[j + 3] = [0, .4, .72, 1][bk]; v[sat + j] = T.hx; v[sat + j + 1] = T.hy; v[sat + j + 2] = E[0] / l; v[sat + j + 3] = E[1] / l; v[sat * 2 + j] = BICIM[T.b]; v[sat * 2 + j + 1] = T.flas;
    }
    K.veri.needsUpdate = true; parcaGuncelle(dt);
  }

  /* ================= KIRILMA PARÇALARI ================= */
  /* Havuz başına ağ + çizgisi. instanceColor desene bilgi taşır (r: tür/tohum, g,b: renk seçimi); ölçek vP'ye işlenir, desen esnemez. */
  const H = {}, HN = MV.pc ? 160 : 90, q1 = new THREE.Quaternion(), e1 = new THREE.Euler(), p1 = new THREE.Vector3(), o1 = new THREE.Vector3(), c1 = new THREE.Color();
  const PDESEN = {
    tahta: { isl: 0, bas: AHSAP, desen: `float sd=c.r, t=c.g; vec3 ac=R(255.,200.,118.),ko=R(232.,150.,76.),ci=R(158.,78.,42.); if(t>.5){ ac=R(255.,120.,94.); ko=R(226.,64.,74.); ci=R(150.,30.,60.); } float w1=px*.75; vec3 an=abs(vNo); c=ahsap(an.z>.5?p.xy:vec2(p.x,p.z),sd,ac,ko,ci,w1); if(an.x>.45) c=mix(R(255.,232.,180.),R(244.,190.,120.),kw(.5,fract(p.y*9.+p.z*4.),.1));` },
    buz: { isl: .9, desen: `float sd=c.r; c=mix(R(88.,190.,250.),R(190.,242.,255.),smoothstep(-.3,.3,p.y+.6*vNo.x)); float s=fract(dot(p.xy,vec2(.8,-.6))*2.4+sd*5.+vN.x); c=mix(c,vec3(1.),kw(.12,s,.03)*(1.-kw(.36,s,.03))*.7); c=mix(c,R(226.,252.,255.),smoothstep(.35,.0,length(p.xy))*.5);` },
    tas: { isl: 0, desen: `float sd=c.r; vec3 an=abs(vNo); vec2 f=an.z>.5?p.xy:an.x>an.y?p.zy:p.xz; c=mix(uTas1,uTas2,gr(f*3.+sd*9.)); vec2 z=f*5.+sd*9.; vec2 zi=floor(z),zf=fract(z)-.5; c=mix(c,uTas2*vec3(.62,.56,.72),(1.-kw(.16,length(zf*vec2(1.,1.4)),px*4.))*step(.72,hs(zi))); c=mix(c,min(uTas1*1.15+.05,1.),(1.-kw(.13,length(zf),px*4.))*step(hs(zi),.14)); ` },
    jole: { isl: 1, bas: DESEN.jole.bas, desen: `vec3 jr=joleRenk(c.r); c=mix(jr*vec3(.84,.74,.88),min(jr*1.25+.10,1.),smoothstep(-.6,.8,dot(normalize(vN),vec3(.4,-.7,.4)))); float w1=px*.75; vec3 h=hucre(p.xy*4.+c.r*7.); c=mix(c,min(jr*1.3+.25,1.),(1.-kw(.16,h.z,w1*4.))*step(.6,h.y)*.8);` },
    meyve: { isl: .2, bas: DESEN.jole.bas, desen: `float t=floor(c.r*4.); float w1=px*.75; vec4 m=meyveD(p.xy,t>2.5?.62:.5,t,w1); vec3 ka=t<1.?R(255.,146.,28.):t<2.?R(150.,102.,52.):t<3.?R(232.,28.,66.):R(84.,74.,204.); c=abs(vNo.z)>.6?mix(ka,m.rgb,m.a):ka; duz=abs(vNo.z)>.6?.75:0.;` },
    bulut: { isl: 0, yum: .07, desen: `c=mix(R(226.,216.,255.),vec3(1.),smoothstep(-.4,.2,p.y)); ` },
    balon: { isl: .9, bas: DESEN.balon.bas, desen: `vec3 br=balonRenk(c.r); c=c.g>.5?mix(br,vec3(1.),.75):br;` }
  };
  function kabaTas() { // köşeleri kırık, yassı yüzlü kaya parçası
    const r = MV.rasgele(23), L = [[-.46, -.30], [-.16, -.48], [.30, -.42], [.50, -.06], [.34, .36], [-.06, .48], [-.42, .26]].map(p => ({ x: p[0], y: p[1] })), P = [], I = [], n = L.length, K = [[-.40, .62], [-.12, 1], [.22, .96], [.44, .58]];
    K.forEach(([z, o], k) => L.forEach(p => P.push(p.x * o + (r() - .5) * .10, p.y * o + (r() - .5) * .10, z + (k === 1 || k === 2 ? (r() - .5) * .14 : 0)))); for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = k * n + i, c = k * n + (i + 1) % n; I.push(a, c, c + n, a, c + n, a + n); }
    for (let i = 1; i < n - 1; i++) { I.push(0, i + 1, i); I.push(3 * n, 3 * n + i, 3 * n + i + 1); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); return MV.yumusakN(g);
  }
  function parcaGeo(ad) {
    if (ad === 'tahta') { // bir ucu kıymık kıymık kopuk tahta; birim kutu
      const L = [[-.5, -.5], [.24, -.5], [.44, -.36], [.27, -.20], [.52, -.02], [.30, .12], [.42, .28], [.20, .5], [-.5, .5]], S = new THREE.Shape(L.map(p => new THREE.Vector2(p[0], p[1]))); const g = new THREE.ExtrudeGeometry(S, { depth: .84, bevelEnabled: true, bevelSize: .035, bevelThickness: .08, bevelSegments: 1, bevelOffset: -.035 }); g.translate(0, 0, -.42); return MV.yumusakN(g);
    }
    if (ad === 'buz') { const g = new THREE.CylinderGeometry(.30, .46, .62, 5, 1).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + y * .28, y > 0 ? y + x * .55 : y - x * .22, z * .85); } g.computeVertexNormals(); return MV.yumusakN(g); }
    if (ad === 'tas') return kabaTas();
    if (ad === 'jole') return cisim(cizgi('kutu', 1, 1, .34, 4), { d: 1, pah: .33, kat: 4 });
    if (ad === 'meyve') return cisim(cizgi('tekerlek', 1, 1), { d: .3, pah: .08, kat: 2 });
    if (ad === 'bulut') return geoYap('bulut', 'top', 1, 1, 2);
    const S = [[-.5, -.10], [-.22, -.34], [.10, -.22], [.48, -.36], [.36, 0], [.52, .22], [.14, .20], [-.12, .36], [-.30, .12]], g = cisim(yuvarla(S, .07, 2), { d: .07, pah: .03, kat: 1 }), q = g.attributes.position; // yırtık lastik parçası, kıvrık
    for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) + .9 * q.getX(i) * q.getX(i) + .5 * q.getY(i) * q.getY(i)); g.computeVertexNormals(); return MV.yumusakN(g);
  }
  function parcaKur(s) {
    for (const ad in PDESEN) {
      const o = PDESEN[ad], u = ad === 'tas' ? { uTas1, uTas2 } : {}, m = MV.boya({ isl: o.isl, yum: o.yum, cift: o.cift, u: Object.assign({}, u), bas: ORT + (o.bas || ''), desen: 'c=floor(c*4096.+.5)/4096.; ' + o.desen }), eski = m.onBeforeCompile, g = parcaGeo(ad);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      m.onBeforeCompile = q => { eski(q); q.vertexShader = q.vertexShader.replace('vP=position;', `vP=position;
        #ifdef USE_INSTANCING
          ${ad === 'meyve' ? '' : 'vP*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));'}
        #endif
`); };
      const a = new THREE.InstancedMesh(g, m, HN); a.instanceMatrix.setUsage(THREE.DynamicDrawUsage); a.setColorAt(0, c1.setRGB(.5, .5, .5)); a.instanceColor.setUsage(THREE.DynamicDrawUsage); a.frustumCulled = false; a.count = 0; a.visible = false; a.name = 'parca-' + ad; s.add(a); MV.konturEkle(a, 8, ad === 'bulut' ? { geri: .22 } : undefined);
      H[ad] = { ag: a, L: [], bos: Array.from({ length: HN }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), d: new THREE.Quaternion(), w: new THREE.Vector3(), s: new THREE.Vector3(), c: [0, 0, 0], t: 0, omur: 1, r: .2, zip: .4, g: 1, sur: 0, ses: 0 })) };
    }
  }
  /* havuzdan parça: x,y,z, ölçek, açı, hız, dönme */
  function at(ad, x, y, z, sx, sy, sz, a, vx, vy, vz, w, c0 = rnd(), c1_ = 0, omur = 1.9) {
    const h = H[ad]; if (!h) return null; let q = h.bos.pop(); if (!q) { q = h.L.shift(); if (!q) return null; } // havuz dolduysa en eskisi
    q.p.set(x, y, z); q.s.set(sx, sy, sz); q.d.setFromAxisAngle(o1.set(0, 0, 1), a); q.v.set(vx, vy, vz); q.w.set((rnd() - .5) * w, (rnd() - .5) * w, (rnd() - .5) * w * 1.4); q.c[0] = c0; q.c[1] = c1_; q.c[2] = rnd(); q.t = 0; q.omur = omur * ara(.85, 1.2); q.r = Math.min(sx, sy) * .42; q.zip = ad === 'jole' ? .72 : ad === 'tas' ? .22 : ad === 'bulut' ? .1 : .42; q.g = ad === 'bulut' ? -.05 : ad === 'balon' ? .28 : 1; q.sur = ad === 'bulut' ? 2.6 : ad === 'balon' ? 2.2 : .15; q.ses = rnd() * 6; h.L.push(q); return q;
  }
  function kiymik(T, n, k) { // hasar basamağı atlayınca küçük kopuntular
    if (T.m === 'balon') return; const g = T.grup, c = Math.cos(g.rotation.z), s = Math.sin(g.rotation.z), x = g.position.x + c * T.hx - s * T.hy, y = g.position.y + s * T.hx + c * T.hy;
    for (let i = 0; i < n; i++) { const b = ara(.13, .24), a = rnd() * 6.28, ince = T.m === 'tahta'; at(T.m, x + ara(-.1, .1), y + ara(-.1, .1), .62, ince ? b * 2 : b, ince ? b * .55 : b, ince ? b * .6 : b, a, Math.cos(a) * ara(1.5, 4) * (.5 + k), 2 + Math.sin(a) * 2 + ara(1, 4) * k, ara(1.2, 3), 16, T.m === 'jole' ? T.tohum : rnd(), 0, 1.1); }
  }
  /* blok kırıldı: parçalar önce bloğun biçimini doldurur, sonra çarpma yönüyle dağılır */
  function kir(v) {
    if (!K.sahne) return; const m = v.malzeme || v.m, b = v.bicim || v.b || 'kutu', w = v.w || 1, h = v.h || w, a = v.aci || 0, co = Math.cos(a), si = Math.sin(a), ivx = MV.kis(v.vx || 0, -20, 20) * .28, ivy = MV.kis(v.vy || 0, -20, 20) * .22, T = v.tohum !== undefined ? v.tohum : yakin(v.x, v.y, m);
    const koy = (ad, lx, ly, sx, sy, sz, la, o = {}) => { const x = v.x + co * lx - si * ly, y = v.y + si * lx + co * ly, r = Math.hypot(lx, ly) + .25, g = (o.g ?? 3.4) * 1.35; return at(ad, x, y, o.z ?? ara(-.12, .30), sx, sy, sz, a + la, (co * lx - si * ly) / r * g + ivx + ara(-.8, .8), (si * lx + co * ly) / r * g * .8 + ivy + ara(2.2, 5.6), ara(.6, 4), o.w ?? 9, o.c ?? rnd(), o.k ?? 0, o.omur); };
    const icer = (x, y) => b === 'ucgen' ? y < h / 2 - Math.abs(x) * 2 * h / w + .1 : b === 'top' || b === 'tekerlek' ? Math.hypot(x, y) < w / 2 : b === 'kemer' ? !(Math.abs(x) < kemerOlcu(w, h).r * .8 && y < -h / 2 + kemerOlcu(w, h).tepe * .85) : true;
    const doldur = (olc, f, enc) => { let nx = Math.max(1, Math.round(w / olc)), ny = Math.max(1, Math.round(h / olc)); while (nx * ny > enc) { if (nx > ny) nx--; else ny--; } for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i + .5) / nx * w - w / 2, y = (j + .5) / ny * h - h / 2; if (icer(x, y)) f(x + ara(-.06, .06), y + ara(-.06, .06), w / nx, h / ny); } };
    if (m === 'tahta') {
      if (b === 'kalas' || b === 'sutun') { const L = Math.max(w, h), B = Math.min(w, h), dk = h > w ? PI / 2 : 0, c = rnd(), n = L > 3 ? 2 : 1; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = L / 2 / n, o = s * (i + .5) * u; koy('tahta', dk ? 0 : o, dk ? o : 0, u * 1.04, B * .96, D * .8, dk + (s > 0 ? PI : 0), { c: c + i * .1, w: 7, omur: 2.2 }); } }
      else if (b === 'top' || b === 'tekerlek') { for (let i = 0; i < 6; i++) { const u = i / 6 * 2 * PI, r = w * .34; koy('tahta', Math.cos(u) * r, Math.sin(u) * r, w * .46, w * .17, .7, u + PI / 2, { omur: 2.1 }); } }
      else { const n = Math.max(3, Math.min(5, Math.round(h / .34))); for (let i = 0; i < n; i++) { const y = (i + .5) / n * h - h / 2, g = b === 'ucgen' ? w * (1 - (i + .5) / n) : w; if (g < .3) continue; koy('tahta', ara(-.05, .05), y, g * .9, h / n * .86, ara(.3, .6), i % 2 ? PI : 0, { k: b === 'ucgen' && i ? 1 : 0, omur: 2.2 }); } }
      for (let i = 0; i < 6; i++) koy('tahta', ara(-w, w) * .4, ara(-h, h) * .4, ara(.26, .5), ara(.08, .14), .12, rnd() * 6, { z: .6, g: 5, w: 20, omur: 1.3 });
    } else if (m === 'buz') { doldur(.55, (x, y, a1, b1) => { const s = Math.min(a1, b1); koy('buz', x, y, s * ara(1.1, 1.6), s * ara(1.2, 1.9), s * ara(1., 1.5), rnd() * 6, { g: 4.4, w: 12 }); }, 12); for (let i = 0; i < 8; i++) { const s = ara(.12, .24); koy('buz', ara(-w, w) * .45, ara(-h, h) * .45, s, s * 1.5, s, rnd() * 6, { z: .6, g: 6, w: 22, omur: 1.3 }); } }
    else if (m === 'tas') { doldur(.62, (x, y, a1, b1) => koy('tas', x, y, a1 * ara(1., 1.2), b1 * ara(1., 1.2), ara(.7, 1.), rnd() * 6, { g: 2.6, w: 6, omur: 2.3 }), 9); for (let i = 0; i < 7; i++) { const s = ara(.12, .26); koy('tas', ara(-w, w) * .45, ara(-h, h) * .45, s, s, s, rnd() * 6, { z: .6, g: 4.5, w: 16, omur: 1.5 }); } }
    else if (m === 'jole') { doldur(.58, (x, y, a1, b1) => koy('jole', x, y, a1 * ara(.85, 1.02), b1 * ara(.85, 1.02), ara(.5, .75), 0, { c: T, g: 4, w: 7, omur: 2.4 }), 9); const n = MV.kis(Math.round(w * h * 1.6), 2, 6); for (let i = 0; i < n; i++) { const s = ara(.42, .58); koy('meyve', ara(-w, w) * .35, ara(-h, h) * .35, s, s, s, rnd() * 6, { z: .7, g: 5, w: 8, c: (i % 4 + .5) / 4, omur: 2.3 }); } for (let i = 0; i < 6; i++) { const s = ara(.1, .2); koy('jole', ara(-w, w) * .45, ara(-h, h) * .45, s, s, s, 0, { c: T, z: .6, g: 6, w: 10, omur: 1.4 }); } }
    else if (m === 'bulut') doldur(.6, (x, y, a1, b1) => { const s = Math.min(a1, b1) * ara(1., 1.5); koy('bulut', x, y, s, s, s, ara(-.4, .4), { g: 3, w: 1.5, omur: 1.4 }); }, 10);
    else if (m === 'balon') for (let i = 0; i < 9; i++) { const s = ara(.5, .85), u = i / 9 * 2 * PI; koy('balon', Math.cos(u) * w * .3, Math.sin(u) * h * .3, s, s, s, u, { c: T, k: i % 2, g: 9, w: 14, z: .3, omur: 1.7 }); }
  }
  /* kırılan bloğun rengi parçaya geçsin: olay geldiğinde blok hâlâ duruyorsa ya da az önce bırakıldıysa onun tohumu */
  const sonlar = []; function yakin(x, y, m) { let e = 9, t = rnd(); for (const T of K.blok) if (T.m === m) { const d = Math.hypot(T.grup.position.x - x, T.grup.position.y - y); if (d < e) { e = d; t = T.tohum; } } return t; }
  function parcaGuncelle(dt) {
    for (const ad in H) {
      const h = H[ad], M = h.ag.instanceMatrix.array, C = h.ag.instanceColor.array; let n = 0;
      for (let i = h.L.length - 1; i >= 0; i--) {
        const q = h.L[i]; q.t += dt; if (q.t >= q.omur) { h.L.splice(i, 1); h.bos.push(q); continue; }
        q.v.y -= 24 * q.g * dt; const f = Math.exp(-q.sur * dt); q.v.x *= f; q.v.z *= f; if (q.sur > 1) q.v.y *= f; q.p.addScaledVector(q.v, dt);
        if (q.p.y < q.r && q.v.y < 0) { q.p.y = q.r; q.v.y *= -q.zip; if (q.v.y < 1.2) q.v.y = 0; else q.ses = 0; q.v.x *= .72; q.v.z *= .6; q.w.multiplyScalar(q.v.y ? .7 : .25); }
        const wl = q.w.length(); if (wl > .01) { q1.setFromAxisAngle(o1.copy(q.w).multiplyScalar(1 / wl), wl * dt); q.d.premultiply(q1); }
        let k = 1 - MV.yum(q.omur - .38, q.omur, q.t); if (q.t < .10) k *= 1 + .10 * Math.sin(q.t * 31.4); o1.copy(q.s).multiplyScalar(k);
        if (ad === 'jole') { q.ses += dt; const e = .26 * Math.exp(-q.ses * 3.2) * Math.cos(q.ses * 24); o1.x *= 1 + e; o1.z *= 1 + e; o1.y *= 1 - e; }
        M1.compose(q.p, q.d, o1).toArray(M, n * 16); C[n * 3] = q.c[0]; C[n * 3 + 1] = q.c[1]; C[n * 3 + 2] = q.c[2]; n++;
      }
      h.ag.count = n; h.ag.visible = n > 0; if (n) { h.ag.instanceMatrix.needsUpdate = true; h.ag.instanceColor.needsUpdate = true; }
    }
  }
  function temizle() { for (const ad in H) { const h = H[ad]; h.bos.push(...h.L); h.L.length = 0; h.ag.count = 0; h.ag.visible = false; } }

  /* fizik köşeleri: dışbükey parçalar, sınır kutusunun ortasına göre; top/tekerlek: null (yarıçap w/2) */
  function kose(b, w, h) {
    const x = w / 2, y = h / 2; if (b === 'top' || b === 'tekerlek') return null; if (b === 'ucgen') return [[[-x, -y], [x, -y], [0, y]]];
    if (b === 'kemer') { const o = kemerOlcu(w, h), t = -y + o.tepe; return [[[-x, -y], [-o.r, -y], [-o.r, t], [-x, t]], [[o.r, -y], [x, -y], [x, t], [o.r, t]], [[-x, t], [x, t], [x, y], [-x, y]]]; }
    return [[[-x, -y], [x, -y], [x, y], [-x, y]]];
  }
  /* perde altında: kulenin toplu ağları kurulur ve ısınır; açılan ilk karede iş kalmaz */
  async function hazirla() { for (const b of K.blok) if (K.kirli.has(b.m)) { MV.hiz.blokDizin(b.geo); MV.hiz.blokDizin(b.geo, true); await MV.nefes(); } if (!K.sahne) return; topla(); for (const a of [...Object.values(K.ag), K.kont, K.kontB]) if (a.visible) await MV.isitParca(a); }
  MV.blok = { yap, hazirla, kir, kose, temizle, biyom, D, malzemeler: MALZEME, bicimler: Object.keys(BICIM), durum: K, sayim: () => ({ blok: K.blok.length, parca: Object.keys(H).map(a => a + ':' + H[a].L.length).join(' ') }) };
  MV.on('kir', kir); MV.on('bolum', v => { biyom(v && v.biyom); temizle(); }); MV.on('tekrar', temizle);
  MV.ekle({ ad: 'blok', sira: 88, kur(ctx) { sahneKur(ctx.sahne); }, guncelle });
})();
