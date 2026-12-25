/* Oyun akışı: bölüm kurma, uçuş, kurtarma, yeniden kurulma, kavuşma, menü sahnesi. Fizik fizik.js'te; burada yalnız görüntüye bağlanır (iki adım arası ara değerlenir, titreme olmaz). Sahibi: motor. */
(function () {
  'use strict';
  const V = (x, y, z) => new THREE.Vector3(x, y, z), D = MV.Dunya, DT = D.DT, K = MV.kamera, S = MV.sapan, R = D.R, kis = MV.kis, kar = MV.kar, yum = MV.yum, dr = MV.durum, PI = Math.PI;
  const O = MV.oyun = { asama: 'yok', d: null, v: null, no: 0, tur: 0, basarisiz: 0, atis: 0 };
  let sahne, F, P, B, ortu, golge, yer = null, yerAd = '', blk = [], ark = [], yil = [], duz = [], ipl = [], t = 0, birikim = 0, kare = null, kule = { x0: 13, x1: 24, y1: 8 }, bx = 28, bg = 28, bx0 = 28, kacT = 0, is = 0, agir = 0, agirOldu = false, otoT = 0, atislar = [];
  const pk = { x: 0, y: 3, z: 0, a: 0, ox: 0, oy: 3, oa: 0, durum: '' }, kd = {}, kt = {}, tmp = V(0, 0, 0), uc = { x: 0, y: 0 };
  const cagir = (o, f, ...a) => { if (o && o[f]) try { return o[f](...a); } catch (e) { if (!o['_h' + f]) { o['_h' + f] = 1; MV.hata(e, f); } } };

  /* ---------- geçici görünüşler (asıl modül gelince kendiliğinden devreden çıkar) ---------- */
  const GR = { feza: ['#ffb46b', '#4a2a20'], piril: ['#a877f0', '#7f4fd0'], bilbo: ['#9a6238', '#6d4226'], kuzu: ['#fff4e2', '#6a5060'], kaplumbaga: ['#6cc95c', '#d79a4c'], penguen: ['#41507e', '#ffffff'], ayicik: ['#d99a58', '#ffe0b0'], baykus: ['#b08adf', '#ffe2a0'], tavsan: ['#ffd9e4', '#ff9ab8'], robot: ['#5cc8d8', '#ffb84a'], ahtapot: ['#ff8fa8', '#c95fb8'], dino: ['#7fce62', '#ffc860'], uzayli: ['#8fe08a', '#7a6af0'], fil: ['#9db4e8', '#ffb3cf'], tekboynuz: ['#fff6ff', '#ff9ad8'] };
  function geciciKar(ad) {
    const boy = ad === 'feza' ? 3.2 : ad === 'piril' ? 2 : ad === 'bilbo' ? 2.4 : 1.4, r = ad === 'feza' ? boy * .26 : boy * .42, g = new THREE.Group(), ic = new THREE.Group(), c = GR[ad] || GR.kuzu; g.add(ic);
    ic.add(MV.parca(MV.supur(22, 20, q => V(0, q * boy, 0), q => r * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q * 2 - 1), 2.6)), .5) + .004, q => r * .9 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q * 2 - 1), 2.6)), .5) + .004, () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })), MV.boya({ yum: .1, isl: .25, desen: `c=mix(R(${parseInt(c[0].slice(1, 3), 16)}.,${parseInt(c[0].slice(3, 5), 16)}.,${parseInt(c[0].slice(5, 7), 16)}.),R(${parseInt(c[1].slice(1, 3), 16)}.,${parseInt(c[1].slice(3, 5), 16)}.,${parseInt(c[1].slice(5, 7), 16)}.),${ad === 'feza' ? 'ks(.80,vU.y)' : 'ks(.0,.16-length((vU.xy-vec2(.25,.32))*vec2(1.,.8)))*.6'}); vec2 q=vec2(abs(p.x)-${(r * .42).toFixed(3)},p.y-${(boy * .66).toFixed(3)}); float e=length(q*vec2(1.,.8)); if(p.z>0.){ c=mix(c,vec3(1.),1.-ks(${(r * .27).toFixed(3)},e)); c=mix(c,R(43.,21.,64.),1.-ks(${(r * .16).toFixed(3)},e)); c=mix(c,vec3(1.),1.-ks(${(r * .055).toFixed(3)},length(q-vec2(.05,.06)))); }` }), 7));
    let s = '', st = 0; return { grup: g, boy, merkez: boy / 2, durum(a) { if (a !== s) { s = a; st = 0; } }, bak() { }, el(v) { return v.set(g.position.x, g.position.y + boy, g.position.z); }, guncelle(dt, z) { st += dt; const zip = s === 'sevin' || s === 'alkis' || s === 'kos' ? Math.abs(Math.sin(st * 9)) * .28 : 0; ic.position.y = zip; ic.scale.set(1 + .02 * Math.sin(z * 3), 1 - .02 * Math.sin(z * 3), 1); ic.rotation.y = ad === 'bilbo' ? -.5 : ad === 'feza' || ad === 'piril' ? .5 : 0; } };
  }
  async function karYap(ad) { const o = await karYap0(ad); try { await MV.hiz.karakter(o, ad); } catch (e) { MV.hata(e, 'hız ' + ad); } return o; }
  async function karYap0(ad) { const m = MV['kar_' + ad]; if (m) try { const o = await m.yap(); if (o && o.grup) { o.ad = ad; if (!o.boy) o.boy = { feza: 3.2, bilbo: 2.4, piril: 2 }[ad] || 1.4; if (o.merkez === undefined) o.merkez = o.boy / 2; return o; } } catch (e) { MV.hata(e, 'karakter ' + ad); } const o = geciciKar(ad); o.ad = ad; o.gecici = true; return o; }
  function geciciGrup(yaz) { const g = new THREE.Group(); if (yaz) yaz(g); return { grup: g, gecici: true }; }
  function blokYap(b) {
    const w = b.w, h = b.h || b.w; if (MV.blok) try { return MV.blok.yap({ m: b.m, b: b.b || 'kutu', w, h, sabit: b.sabit }); } catch (e) { MV.hata(e, 'blok'); }
    const RK = { tahta: '#e0a060', buz: '#a8e4ff', tas: '#a9a4bd', jole: '#ff7fb0', bulut: '#ffffff', balon: '#ff5a78' }, daire = b.b === 'top' || b.b === 'tekerlek' || b.m === 'balon', g = daire ? new THREE.SphereGeometry(w / 2, 24, 16) : new THREE.BoxGeometry(w, h, 1); return { grup: MV.parca(g, MV.boya({ renk: RK[b.m] || RK.tahta }), 7), gecici: true };
  }
  const RENKNO = id => id === undefined ? 0 : typeof id === 'number' ? id % 6 : [...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6;
  function duzYap(o) {
    const v = o.v || o, q = Object.assign({}, v); if (o.t === 'ip') return null; if (o.t === 'salincak') q.L = v.boy; if (o.t === 'tahterevalli') q.ayak = v.y; if (o.t === 'dugme' || o.t === 'kapi' || v.id !== undefined) q.renk = v.renk === undefined ? RENKNO(v.id) : v.renk; if (o.t === 'portal') q.a = v.a + 180;
    if (MV.duzenek) try { const n = MV.duzenek.yap(o.t, q); if (n) return n; } catch (e) { MV.hata(e, 'düzenek ' + o.t); }
    return geciciGrup(g => { const m = MV.parca(new THREE.BoxGeometry(v.w || 1.4, v.h || 1.4, 1), MV.boya({ renk: '#ffcf5a', saydam: o.t === 'ruzgar' }), o.t === 'ruzgar' ? 0 : 6); if (o.t === 'ruzgar') m.children[0].material.opacity = .25; m.position.set(v.x, v.y, 0); m.rotation.z = (v.a || 0) * PI / 180; g.add(m); });
  }
  const birakGor = o => { if (!o) return; if (o.birak) cagir(o, 'birak'); if (o.grup && o.grup.parent) o.grup.parent.remove(o.grup); };

  /* ---------- yer gölgeleri: her şey yere otursun (tek çizim çağrısı) ---------- */
  const GN = 64; function golgeKur() {
    const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-PI / 2); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uR: { value: new THREE.Color('#3f3a72') } }, vertexShader: 'attribute float guc; varying vec2 vU; varying float vG; void main(){ vU=uv*2.-1.; vG=guc; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 uR; varying vec2 vU; varying float vG; void main(){ float d=length(vU); gl_FragColor=vec4(uR,(1.-smoothstep(.55,1.,d))*vG);
      #include <colorspace_fragment>
      }` }); const a = new THREE.InstancedBufferAttribute(new Float32Array(GN), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('guc', a); golge = new THREE.InstancedMesh(g, m, GN); golge.frustumCulled = false; golge.renderOrder = -5; golge.count = 0; golge.instanceMatrix.array.fill(0); golge.instanceMatrix.setUsage(THREE.DynamicDrawUsage); golge.a = a; golge.n = 0; sahne.add(golge);
  }
  function golgeKoy(x, y, z, r, guc = .34) { if (golge.n >= GN) return; const s = kis(1 - y / 7, 0, 1); if (s <= 0) return; const M = golge.instanceMatrix.array, i = golge.n * 16, q = r * (1.35 - .35 * s); M[i] = q; M[i + 5] = 1; M[i + 10] = .75; M[i + 15] = 1; M[i + 12] = x + y * .12; M[i + 13] = .03; M[i + 14] = z; golge.a.array[golge.n++] = guc * s * s; }

  /* piknik örtüsü + sepet */
  function ortuYap() {
    const g = new THREE.Group(), s = new THREE.Shape(), w = 2.5, h = 1.15; s.moveTo(-w, -h); for (let i = 0; i <= 40; i++) { const k = i / 40, e = [[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]], j = Math.min(3, Math.floor(k * 4)), f = k * 4 - j, sl = Math.sin(k * PI * 22) * .05; s.lineTo(kar(e[j][0], e[j + 1][0], f) + (j % 2 ? sl : 0), kar(e[j][1], e[j + 1][1], f) + (j % 2 ? 0 : sl)); } const q = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false }); q.rotateX(-PI / 2);
    g.add(MV.parca(q, MV.boya({ isl: 0, desen: `vec2 u=p.xz*1.45; float a=step(.5,fract(u.x)), b=step(.5,fract(u.y)); c=mix(R(255.,250.,238.),R(255.,148.,142.),(a+b)*.5); c=mix(c,R(236.,66.,84.),a*b); c*=.96+.05*gr(p.xz*6.);` }), 6));
    const sp = MV.supur(14, 26, k => V(0, k * .78, 0), k => .56 + .16 * k + .04 * Math.sin(k * PI), k => .44 + .12 * k + .04 * Math.sin(k * PI), () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })), hs = MV.boya({ isl: .15, desen: `vec2 u=vec2(vU.x*22.,vU.y*7.); float s=floor(u.y); u.x+=.5*mod(s,2.); vec2 f=fract(u)-.5; float e=length(f*vec2(.8,1.)); c=mix(R(168.,98.,52.),R(232.,170.,96.),1.-ks(.40,e)); c=mix(c,R(255.,208.,138.),(1.-ks(.18,length(f-vec2(-.08,.12))))*.7);` });
    const sep = MV.parca(sp, hs, 7); sep.position.set(1.75, .08, -.1); g.add(sep); const yk = new THREE.CatmullRomCurve3([V(-.62, .6, 0), V(-.48, 1.3, 0), V(0, 1.6, 0), V(.48, 1.3, 0), V(.62, .6, 0)]), kl = MV.parca(MV.supur(18, 10, k => yk.getPointAt(k), () => .075, () => .075, k => { const T = yk.getTangentAt(k); return { x: V(0, 0, 1), y: V(-T.y, T.x, 0) }; }), hs, 6); kl.position.copy(sep.position); g.add(kl);
    const el = MV.boya({ isl: .7, desen: `c=mix(R(214.,44.,62.),R(255.,104.,86.),ks(.45,vU.y)); c=mix(c,R(255.,196.,110.),ks(.62,gr(vU*vec2(14.,4.)))*.35);` }); [[-.26, .92, .12, .3], [.22, .96, .02, .27], [-1.5, .30, .35, .26]].forEach(([x, y, z, r]) => { const e = MV.parca(MV.supur(12, 16, k => V(0, (k - .5) * 1.8 * r, 0), k => r * Math.pow(Math.sin(PI * (.04 + .92 * k)), .55), k => r * Math.pow(Math.sin(PI * (.04 + .92 * k)), .55), () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })), el, 5); e.position.set(x < -1 ? x : 1.75 + x, y + .03, z); g.add(e); });
    return g;
  }

  /* ---------- perde (bölüm geçişi) ---------- */
  let perdeE; function perde(k) { if (!perdeE) { perdeE = document.createElement('div'); perdeE.id = 'gecis'; perdeE.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .22s;background:radial-gradient(circle at 50% 45%,#fff7dd,#bfe6fb 60%,#9fd6f6)'; const a = document.getElementById('arayuz'); a.parentNode.insertBefore(perdeE, a); } perdeE.style.opacity = k ? 1 : 0; return new Promise(r => setTimeout(r, k ? 230 : 0)); }

  /* ---------- dünya (yer) ---------- */
  let yerSira = Promise.resolve(); function yerAc(ad) { return yerSira = yerSira.catch(() => { }).then(() => yerAc0(ad)); } // art arda gelen istekler sırayla: iki dünya üst üste kalmaz, yarım dünya açılmaz
  async function yerAc0(ad) {
    if (yerAd === ad) return; if (yer) { const e = MV.yer && MV.yer[yerAd]; sahne.remove(yer); if (e && e.birak) cagir(e, 'birak'); else yer.traverse(o => { if (o.geometry) o.geometry.dispose(); }); yer = null; } yerAd = ad; const m = MV.yer && MV.yer[ad]; MV.ortam.value.set(1, 1, 1); let r = golge.material.uniforms.uR.value; r.set('#3f3a72');
    if (m) try { yer = await m.kur(MV.ctx); const i = m.isik || {}, c = q => typeof q === 'string' ? (q[0] === '#' ? q : '#' + q) : q; if (i.ortam) MV.ortam.value.set(c(i.ortam)); const g = Array.isArray(i.golge) ? i.golge[0] : i.golge; if (g && typeof g !== 'number') r.set(c(g)); } catch (e) { MV.hata(e, 'yer ' + ad); }
    if (!yer) { const RZ = { cayir: ['#9fdcff', '#8fd873'], kumsal: ['#8fe0ff', '#ffe2a0'], kar: ['#c6e2ff', '#f2f8ff'], seker: ['#ffd6ea', '#ffc0dc'], orman: ['#5b62b0', '#4f9a80'], gok: ['#ffe0d0', '#ffffff'], oyuncak: ['#ffe9c8', '#e8b27a'], deniz: ['#7fd4ee', '#f2dcae'], dino: ['#ffe2b8', '#a9cc72'], uzay: ['#4a3f8c', '#b9b2e0'], lunapark: ['#ffd9ec', '#a8d884'], masal: ['#e2d8ff', '#b6e29a'] }[ad] || ['#9fdcff', '#8fd873']; yer = new THREE.Group(); const z = new THREE.Mesh(new THREE.PlaneGeometry(900, 300), MV.boya({ renk: RZ[1], isl: 0 })); z.rotation.x = -PI / 2; z.position.z = -100; yer.add(z); MV.ctx.cizici.setClearColor(RZ[0]); }
    if (!yer.parent) sahne.add(yer); try { await MV.hiz.yer(yer, ad); } catch (e) { MV.hata(e, 'hız yer'); } await MV.isitParca(yer);
  }

  /* ---------- kadrajlar: hepsi bölümün gerçek sınırlarından (blok, arkadaş, yıldız, düzenek) hesaplanır ---------- */
  /* ek düzeneklerin (31–60) kapladığı yerler: [x0,x1,y0,y1] kutuları; eski türlerde null */
  const EKK = {
    araba: v => [[v.x - v.w / 2, v.x + v.w / 2, v.y - v.h / 2, v.y + v.h / 2 + .3]], yayli: v => [[v.x - v.w / 2, v.x + v.w / 2, v.y - v.h / 2, v.y + v.h / 2 + .3]],
    kabarcik: v => [[v.x - v.r, v.x + v.r, v.y - v.r, v.y + v.yuk + v.r]], balina: v => [[v.x - v.w / 2 - .2, v.x + v.w / 2 + .2, v.y - v.h / 2, v.y + v.h / 2 + .8]],
    gayzer: v => [[v.x - v.w / 2 - .7, v.x + v.w / 2 + .7, v.y, v.y + v.h * .55]], gezegen: v => [[v.x - v.r - .3, v.x + v.r + .3, v.y - v.r - .3, v.y + v.r + .3]],
    kaydirak: v => { const L = [], n = Math.max(3, Math.ceil(Math.abs(v.a1 - v.a0) / 15)); for (let i = 0; i < n; i++) { const p = [0, 1].map(k => { const a = (v.a0 + (v.a1 - v.a0) * (i + k) / n) * PI / 180, r = v.r + v.kal / 2; return [v.x + Math.cos(a) * r, v.y + Math.sin(a) * r]; }), q = v.kal / 2 + .2; L.push([Math.min(p[0][0], p[1][0]) - q, Math.max(p[0][0], p[1][0]) + q, Math.min(p[0][1], p[1][1]) - q, Math.max(p[0][1], p[1][1]) + q]); } { const y = a => Math.sin(a * PI / 180), ust = y(v.a0) > y(v.a1) ? v.a0 : v.a1, s = ust === Math.max(v.a0, v.a1) ? 1 : -1, a = ust * PI / 180, r = v.r + v.kal / 2, X = v.x + Math.cos(a) * r - Math.sin(a) * s * .9, Y = v.y + Math.sin(a) * r + Math.cos(a) * s * .9; L.push([X - 1.5, X + 1.5, Y - 1.2, Y + 1.3]); } /* uyuyan dinozorun başı */ return L; },
    dolap: v => [[v.x - v.r - 1, v.x + v.r + 1, v.y - v.r - 1.8, v.y + v.r + 1.3]], cekic: v => [[v.x - .55 - v.w, v.x + .9, v.y, v.y + .9], [v.x - .9, v.x + .9, v.y, v.y + v.boy + 1.5]],
    buyut: v => [[v.x - v.r - .2, v.x + v.r + .2, v.y - v.r - .2, v.y + v.r + .2]], degnek: v => [[v.x - v.r, v.x + v.r, v.y - v.r, v.y + v.r]]
  }, HAVADA = { buyut: 1, degnek: 1, kabarcik: 1 };
  function ekKutu(o) { if (o.kutu) return o.kutu; const f = EKK[o.t]; if (!f) return null; let L; try { L = f(o.v).filter(k => k.every(isFinite)); } catch (e) { L = []; } for (const k of L) k[2] = Math.max(0, k[2]); return o.kutu = L; }
  function kuleGenis(d) { const k = Object.assign({}, d.kule); for (const o of d.duz) if (o.v.x > 9 && !HAVADA[o.t]) for (const q of ekKutu(o) || []) { k.x0 = Math.min(k.x0, q[0]); k.x1 = Math.max(k.x1, q[1]); k.y1 = Math.max(k.y1, q[3]); } return k; }
  const DER = PI / 180, ZB = -5, k0 = {}, k1 = {}, kK = {}, kG = {}, PAY = { l: .97, r: .955, t: .74, b: .84 }; let nK = [], don3 = 0, hareketT = 0;
  function paylar() { const H = MV.boy || innerHeight, e = document.querySelector('#arayuz .ust'), u = e && e.offsetHeight ? e.offsetTop + e.offsetHeight + 6 : (MV.guvenli.ustPx || 36) + 80; PAY.t = 1 - 2 * Math.min(u, H * .3) / H; PAY.b = 1 - 2 * kis((MV.guvenli.altPx || 64) + 16, H * .07, H * .12) / H; return PAY; } // üstte göstergeler, altta iPad çizgisi boş kalır
  function kareler() {
    const d = O.d; if (!d || !d.blok) return; paylar(); nK = []; const kut = (L, x0, x1, y0, y1) => L.push(x0, y0, x1, y0, x0, y1, x1, y1);
    if (!O.nokta) { const L = O.nokta = []; for (const b of d.blok) { if (b.canli !== false) kut(L, b.g.x0, b.g.x1, Math.max(0, b.g.y0), b.g.y1); } for (const a of d.ark) kut(L, a.x0 - .9, a.x0 + .9, Math.max(0, a.y0 - .9), a.y0 + .9); O.uzak = []; for (const y of d.yildiz) kut(O.uzak, y.x - .7, y.x + .7, y.y - .7, y.y + .7);
      for (const o of d.duz) { const v = o.v, ek = ekKutu(o); if (ek) { for (const k of ek) kut(v.x < 9 || HAVADA[o.t] ? O.uzak : L, ...k); continue; } if (o.t === 'ruzgar') continue; if (o.t === 'ip') { if (v.y) kut(L, v.x - .9, v.x + .9, v.y - 1, v.y + 1.2); continue; } const w = (v.r ? v.r * .5 : (v.w || 1.4) / 2), h = o.t === 'salincak' ? .4 : (v.r || (v.h || 1.4) / 2); kut(v.x < 9 || o.t === 'portal' ? O.uzak : L, v.x - w, v.x + w, Math.max(0, v.y - h), v.y + h); if (v.x2 !== undefined) kut(O.uzak, v.x2 - w, v.x2 + w, Math.max(0, v.y2 - h), v.y2 + h); } }
    nK = O.nokta; const hep = O.nokta.concat(O.uzak, [bx + 1.55, 0, bx + 1.3, 2.3]), AR = { n: 4, z: ZB }, sec = (sol, cik) => { const P = [sol, 0, sol + .15, 3.5, .9, 4.6].concat(hep); let en = -1; for (let a = 12; a <= 31; a += 1) { if (a > 28 && en >= .157) break; K.sigdir(P, PAY, a * DER, kt, 13, undefined, AR); const q = K.pay(kt, -2.1, 1.6, 3.2); if (q > en + .0004) { en = q; Object.assign(cik, kt); } if (q >= .19) break; } return cik; }; // bakış açısı: Feza yeterince büyüyene dek yana dön
    kare = sec(-3.65, k0); K.sigdir([-5.65, 0, -5.45, 3.1, .9, 4.6].concat(hep), PAY, k0.a, k1, 13, undefined, AR);
    kuleKare(kK);
  }
  /* Bilbo ve örtüsü nişan kadrajında hiçbir bloğun arkasında kalmaz: görünüş kulenin sağ kenarından gerektiği kadar sağa kayar (fizik ve çözümler değişmez; ekran biçimine göre ölçülür) */
  function ekr(k, x, y, z, c) { const s = Math.sin(k.a), q = Math.cos(k.a), T = Math.tan(15 * DER), d = k.h / 2 / T, X = x - k.x, D = d + X * s - z * q; c.x = (X * q + z * s) / (D * T * MV.ctx.kamera.aspect); c.y = (y - k.y + k.s * d) / (D * T) - k.s / T; return c; }
  const e1 = { x: 0, y: 0 }, BK = [];
  function bilboSolu(k, gec) { // gec: Bilbo'nun sağına geçmiş parça sayılmaz · Bilbo'nun solundaki en dar boşluk (dünya birimi; eksi = örtülüyor)
    let en = 9; ekr(k, bx, 2.75, ZB, e1); const ust = e1.y; ekr(k, bx, 0, ZB, e1); const alt = e1.y, ox = e1.x; ekr(k, bx + 1, 0, ZB, e1); const br = e1.x - ox; ekr(k, bx - 1.45, 0, ZB, e1); const sol = e1.x, sag = ox + br * 1.3;
    for (const q of BK) for (const z of [-.65, .65]) { ekr(k, q[1], q[2], z, e1); if (e1.y > ust) continue; ekr(k, q[1], q[3], z, e1); if (e1.y < alt) continue; if (gec) { const x = e1.x; ekr(k, q[0], q[2], z, e1); if (e1.x > sag) continue; e1.x = x; } en = Math.min(en, (sol - e1.x) / br); } return en;
  }
  function bilboYeri() {
    const d = O.d; BK.length = 0; for (const b of d.blok) if (b.canli !== false) BK.push([b.g.x0, b.g.x1 + .08, Math.max(0, b.g.y0), b.g.y1]); for (const o of d.duz) { const v = o.v, ek = ekKutu(o); if (ek) { for (const k of ek) if (k[1] > 9) BK.push([k[0], k[1] + .08, k[2], k[3]]); continue; } if (v.x > 9 && o.t !== 'ruzgar' && o.t !== 'portal' && o.t !== 'ip' && o.t !== 'salincak' && o.t !== 'buzpist') { const w = v.r ? v.r * .5 : (v.w || 1.4) / 2, h = v.r || (v.h || 1.4) / 2; BK.push([v.x - w, v.x + w + (o.t === 'mantar' && Math.abs(v.a || 0) > 40 ? v.w * .22 : 0), Math.max(0, v.y - h), v.y + h]); } }
    for (const o of d.duz) if (o.t === 'portal') { const v = o.v, r = v.r * 1.36; if (v.x > 9) BK.push([v.x - r, v.x + r, Math.max(0, v.y - r), v.y + r]); BK.push([v.x2 - r, v.x2 + r, Math.max(0, v.y2 - r), v.y2 + r]); } for (const y of d.yildiz) if (y.x > 9) BK.push([y.x - .8, y.x + .8, y.y - .8, y.y + .8]);
    for (let i = 0; i < 18; i++) { bx = d.bx + i * .3; O.nokta = null; kareler(); if (Math.min(bilboSolu(k0), bilboSolu(k1)) > .1) break; }
  }
  function piknikKoy() { bg = bx0 = bx; piknikYaz(0); }
  function piknikYaz(y) { ortu.position.set(bg + .2, 0, ZB - .3); B.grup.position.set(bg, .07 + y, ZB); }
  /* düşen parça Bilbo'nun önüne gelirse Bilbo örtüsüyle birlikte neşeyle sağa hoplar (yalnız görünüş; fizikteki yumuşak çim yerinde kalır). bx: yeni yeri, bg: o an göründüğü yer; kule yeniden kurulunca eski yerine döner */
  function bilboKac() {
    const d = O.d; BK.length = 0; for (const b of d.blok) if (b.canli && b.v.m !== 'balon' && b.g.y0 < 4 && b.g.x1 > kule.x0 && b.g.hiz() < 2.5) BK.push([b.g.x0, b.g.x1 + .08, Math.max(0, b.g.y0), b.g.y1]); for (const o of d.duz) if (o.t === 'araba' && o.g && o.g.x1 > kule.x0) BK.push([o.g.x0, o.g.x1 + .08, Math.max(0, o.g.y0), o.g.y1]);
    const dar = () => Math.min(bilboSolu(k0, 1), bilboSolu(k1, 1), bilboSolu(kK, 1)), eski = bx; if (dar() > .02) return; while (bx < bx0 + 8.5) { bx += .3; kareler(); if (dar() > .15) break; } if (bx !== eski && O.asama === 'donus') K.git(k0, 4.8);
  }
  function piknikYuru(g) {
    const a = O.asama; if (a === 'ucus' ? !O.d.ucan || O.d.ucan.degdi : a === 'donus' || a === 'nisan' && !S.tut && !O.d.dingin) { kacT -= g; if (kacT <= 0) { kacT = .15; bilboKac(); } }
    const f = bx - bg; if (!f) return; if (Math.abs(f) < .01) { bg = bx; piknikYaz(0); return; } bg += f * (1 - Math.exp(-4.5 * g)); piknikYaz(Math.min(.4, Math.abs(f) * .5) * Math.abs(Math.sin(z0 += g * 11)));
  }
  let z0 = 0;
  function kuleKare(cik, x, y, genis) { const P = nK; const L = kuleKare.L || (kuleKare.L = []); L.length = 0; for (let i = 0; i < P.length; i++) L.push(P[i]); if (x !== undefined) { const q = genis ? 5 : 0; x = kis(x, kule.x0 - 5 - q, kule.x1 + 4 + q * .5); y = kis(y, 0, kule.y1 + 2 + q); L.push(x - 1.1, Math.max(0, y - 1), x + 1.1, y + 1.1); }
    const p = kuleKare.p || (kuleKare.p = { l: .90, r: .90 }); p.t = PAY.t; p.b = PAY.b; K.sigdir(L, p, 15 * DER, cik, 12.5);
    if (yandaki(cik, bx - 2.2) < .99 && yandaki(cik, bx + 1.55) > .97) { L.push(bx + 1.55, 0, bx + 1.3, 2.3); K.sigdir(L, p, 15 * DER, cik, 12.5, undefined, BAR); } return cik; } // Bilbo kenarda yarım kalacaksa kadraja tam alınır
  const BAR = { n: 4, z: ZB }, yandaki = (k, x) => { const s = Math.sin(k.a), c = Math.cos(k.a), d = k.h / 2 / Math.tan(15 * DER), X = x - k.x; return (X * c + ZB * s) / ((d + X * s - ZB * c) * Math.tan(15 * DER) * MV.ctx.kamera.aspect); }; // piknikteki x noktası ekranda nerede (-1..1)
  /* nişan: beklerken de çekerken de Feza, sapan, kulenin tamamı ve Bilbo kadrajda; tam gerince Feza'ya solda yer açılır */
  function nisanKamera() {
    const q = S.tut ? S.guc : 0; for (const e of ['x', 'y', 'h', 'a', 's']) kG[e] = kar(k0[e], k1[e], q); K.git(kG, S.tut ? 7 : 4.6);
  }

  /* ---------- bölüm kurma ---------- */
  const havuz = {}; async function arkAl(tur) { const h = havuz[tur] || (havuz[tur] = []); let o = h.find(q => !q.mesgul); if (!o) { o = { k: await karYap(tur), mesgul: false }; try { o.sem = MV.semsiyeYap ? MV.semsiyeYap(tur) : null; } catch (e) { MV.hata(e, 'şemsiye'); } o.k.grup.visible = false; sahne.add(o.k.grup); if (o.sem) { o.sem.grup.visible = false; sahne.add(o.sem.grup); } h.push(o); await MV.isitParca(o.k.grup); } o.mesgul = true; return o; }
  function temizle() { blk.forEach(b => birakGor(b.g)); blk.forEach(b => { birakGor(b.taslak); }); duz.forEach(q => birakGor(q.g)); ipl.forEach(q => birakGor(q.g)); yil.forEach(q => birakGor(q.g)); ark.forEach(a => { birakGor(a.bal); a.o.mesgul = false; a.o.k.grup.visible = false; if (a.o.sem) a.o.sem.grup.visible = false; }); blk = []; duz = []; ipl = []; yil = []; ark = []; O.d = null; MV.zaman.olcek = 1; if (MV.efekt) { cagir(MV.efekt, 'temizle'); cagir(MV.efekt, 'nisan', null); cagir(MV.efekt, 'ornek', null); cagir(MV.efekt, 'parilti', null); } }
  function gorunusler(yalnizDuzenek) {
    const d = O.d; duz.forEach(q => birakGor(q.g)); ipl.forEach(q => birakGor(q.g));
    duz = d.duz.map(o => { const g = duzYap(o); if (g) sahne.add(g.grup); return { o, g }; });
    ipl = d.ip.filter(i => !(i.d && i.d.t === 'salincak')).map(i => { const u = d.uclar(i); let g; try { g = MV.duzenek ? MV.duzenek.yap('ip', { x: u.ax, y: u.ay, x2: u.bx, y2: u.by, direk: i.balon ? false : i.d && i.d.v.direk !== undefined ? i.d.v.direk : 'bulut' }) : null; } catch (e) { MV.hata(e, 'ip'); } if (g) sahne.add(g.grup); return { i, g, kop: false }; });
    if (yalnizDuzenek) { topluCizim(); return; }
    blk = d.blok.map(b => blokGor(b)); yil = d.yildiz.map(y => { const g = MV.yildizYap ? MV.yildizYap() : geciciGrup(q => q.add(MV.parca(new THREE.OctahedronGeometry(.6), MV.boya({ renk: '#ffd83a' }), 6))); g.grup.position.set(y.x, y.y, 0); sahne.add(g.grup); return { y, g }; }); topluCizim();
  }
  function topluCizim() { MV.hiz.topla([...duz, ...ipl, ...yil].map(q => q.g && q.g.grup)); } // iPad: aynı biçimler tek çağrıda
  /* değnek: taş blok buluta döner. Bulut görünüşü bölüm kurulurken hazırlanır, uçuşta yalnız yer değiştirirler */
  const bulutVeri = v => Object.assign({}, v, { m: 'bulut', sabit: 0 });
  function bulutHazirla(s) { if (s.b.v.sihir === undefined || s.taslak || !s.g || !O.d.duz.some(q => q.t === 'degnek' && q.v.id === s.b.v.sihir)) return; s.taslak = blokYap(bulutVeri(s.b.v)); s.taslak.grup.position.copy(s.g.grup.position); s.taslak.grup.rotation.z = s.g.grup.rotation.z; s.taslak.grup.visible = false; sahne.add(s.taslak.grup); }
  function malDegis(s, bulut) { if (!!s.bulutMu === bulut) return; if (!s.taslak) { if (!s.g && !bulut) { s.bulutMu = false; return; } s.taslak = blokYap(bulut ? bulutVeri(s.b.v) : s.b.v); sahne.add(s.taslak.grup); } const eski = s.g; s.g = s.taslak; s.taslak = eski; s.bulutMu = bulut; if (eski) { eski.grup.visible = false; s.g.grup.position.copy(eski.grup.position); s.g.grup.rotation.z = eski.grup.rotation.z; } s.g.grup.visible = true; s.g.grup.scale.setScalar(1); if (s.g.sifirla) cagir(s.g, 'sifirla'); }
  function blokGor(b) { const s = { b, g: null, x: 0, y: 0, a: 0, ox: 0, oy: 0, oa: 0 }; if (!(b.duz && (b.duz.t === 'salincak' || b.duz.t === 'tahterevalli'))) { s.g = blokYap(b.v); s.g.grup.position.set(b.v.x, b.v.y, 0); if (b.v.sus && MV.duzenek && MV.duzenek.sus) try { s.g.grup.add(MV.duzenek.sus(b.v)); } catch (e) { MV.hata(e, 'süs'); } sahne.add(s.g.grup); } const c = O.d.poz(b, uc); s.x = s.ox = c.x; s.y = s.oy = c.y; s.a = s.oa = c.a; return s; }
  function balonYap() { return MV.baloncukYap ? MV.baloncukYap(.9) : geciciGrup(g => { const m = new THREE.Mesh(new THREE.SphereGeometry(.9, 24, 16), MV.boya({ renk: '#d8f4ff', saydam: true })); m.material.opacity = .35; m.material.depthWrite = false; g.add(m); }); }

  async function bolumAc(no, tekrarMi) {
    const ben = ++is, v = MV.bolum(no) || MV.bolum(1); O.asama = 'yukle'; S.acik = false; await perde(1); if (ben !== is) return; temizle(); O.v = v; O.no = v.no; O.tur = 1; O.dbitti = false; if (!tekrarMi) O.basarisiz = 0; O.atis = 0; O.ilk = !(MV.kayit.v.yildiz && MV.kayit.v.yildiz[v.no] !== undefined);
    await yerAc(v.biyom || 'cayir'); if (ben !== is) return; const d = O.d = new D(v, olay); gorunusler();
    const L = []; for (const a of d.ark) L.push(await arkAl(a.tur)); if (ben !== is) { L.forEach(o => o.mesgul = false); return; }
    ark = d.ark.map((a, i) => { const s = { a, o: L[i], k: L[i].k, bal: balonYap(), as: 'mahsur', t: 0, x: a.g.x, y: a.g.y, ox: a.g.x, oy: a.g.y, z: 0 }; sahne.add(s.bal.grup); s.k.grup.visible = true; cagir(s.k, 'durum', 'mahsur'); return s; });
    kule = kuleGenis(d); blk.forEach(bulutHazirla); bx = d.bx; O.nokta = null; bilboYeri(); piknikKoy(); ortu.visible = true;
    F.grup.position.set(-2.1, 0, 0); cagir(F, 'durum', 'bekle'); cagir(B, 'durum', 'bekle'); [F, P, B].forEach(q => q.grup.visible = true); S.kok.visible = true; S.bosalt(); sapanaKoy();
    const acik = dr.mod !== 'oyun'; dr.mod = 'oyun'; dr.no = v.no; dr.dunya = v.dunya; dr.ucus = dr.kalan = v.ucus || 3; dr.yildiz = 0; atislar = v.cozum || []; agirOldu = false;
    if (MV.blok && MV.blok.hazirla) await MV.blok.hazirla(); for (const b of blk) if (b.g && (b.g.gecici || b.b.v.sus)) await MV.isitParca(b.g.grup); await MV.hiz.bekle(); for (const q of duz) if (q.g) await MV.isitParca(q.g.grup); for (const q of [...ipl, ...yil]) if (q.g) await MV.isitParca(q.g.grup); if (MV.hiz.topluIsit) await MV.hiz.topluIsit(); if (ben !== is) return;
    MV.olay('bolum', { no: v.no, dunya: v.dunya, biyom: v.biyom, veri: v }); kareler(); O.tanit = tekrarMi ? .5 : Math.min(3.6, 2.5 + .25 * d.ark.length); K.otur(tekrarMi ? k0 : kK); if (acik) { await new Promise(r => setTimeout(r, 380)); if (ben !== is) return; } as('giris'); perde(0); // başlık ve düğmeler perde kapalıyken silinsin
  }
  O.ac = bolumAc;
  /* açılışta kamera kulede durur (çocuk plan yapsın), sonra sapana açılır; dokununca hemen geçilir ve aynı dokunuşla çekmeye başlanabilir */
  function tanitBitti() { S.acik = true; as('nisan'); otoT = 0; MV.olay('siradaki', { kalan: dr.kalan }); yardim(); }
  addEventListener('pointerdown', e => { if (O.asama === 'giris' && t > .25 && dr.mod === 'oyun' && e.target === MV.ctx.cizici.domElement) tanitBitti(); }, true);
  O.gor = () => ({ ark, duz, ipl, yil, blk, yer, ortu }); // ölçüm ve iPad sadeleştirmesi (hiz.js) için
  function as(a) { O.asama = a; t = 0; }
  function sapanaKoy() { S.dolu = true; pk.x = pk.ox = 0; pk.y = pk.oy = 3; pk.z = 0; pk.a = pk.oa = 0; pDurum('sapanda'); }
  function pDurum(a, v) { pk.durum = a; cagir(P, 'durum', a, v); }

  /* ek düzeneklerin olayları. Pırıl'ı taşıyan/fırlatan düzenekte kamera Pırıl'ı bırakmaz (tkp); kuleyi oynatanlarda kule izlenir */
  const TASIR = { yakala: 1, firlat: 2, gir: 1, patla: 2, yut: 1, puskur: 2, kay: 2, cek: 1, buyu: 1 }, KULEDE = { calis: 1, fokur: 1, fiskir: 1, can: 1, vur: 1, sihir: 1 }; let tkp = 0, poz = 0;
  function ekOlay(v) {
    const g = DZ(v.duzenek), u = O.d.ucan, n = TASIR[v.ne], pir = !u || Math.hypot(v.x - u.g.x, v.y - u.g.y) < 5; // yaylı kutu tahta parçasını da fırlatır: o zaman kamera kulede kalır
    if (n && pir) { tkp = 2.4; if (n > 1) poz = 2.4; } else if (n || KULEDE[v.ne] && (v.ne !== 'sihir' && v.ne !== 'vur' || !u || u.degdi)) hareketT = 1;
    if (v.ne === 'sihir') for (const i of v.bloklar || []) { const s = blk[i]; if (s && s.g) s.bek = .26; } // değneğin ışıltısı taşa varınca değişir
    if (v.ne === 'can') { const id = O.d.duz[v.duzenek].v.id; duz.forEach(q => { if (q.o.t === 'kapi' && q.o.v.id === id && q.g) cagir(q.g, 'ac'); }); cagir(B, 'durum', 'sevin'); }
    if (v.ne === 'calis' || v.ne === 'fiskir') K.sars(.22);
    if (g) cagir(g, 'vur', v);
  }
  const balinada = () => { for (const q of duz) if (q.o.t === 'balina' && q.o.durum === 1 && q.o.ic > .3) return true; return false; };

  /* ---------- fizik olayları ---------- */
  const DZ = i => duz[i] && duz[i].g;
  /* art arda kurtulanlar iç içe inmez: aynı anda inenler arasında en az bir gövde boyu boşluk */
  /* yerde duran kalın ek düzenekler (gayzer havuzu, araba, balina…): arkadaş içlerine inmez, içlerinden geçmez */
  const YERDE = { gayzer: 1, araba: 1, balina: 1, yayli: 1, cekic: 1, gezegen: 1 };
  function engel(x0, x1) { for (const q of duz) { const o = q.o; if (!YERDE[o.t]) continue; if (o.t === 'araba' && o.g) { if (o.g.x0 < x1 && o.g.x1 > x0 && o.g.y0 < 1.8) return true; continue; } for (const k of ekKutu(o)) if (k[2] < 1.8 && k[0] < x1 && k[1] > x0) return true; } return false; }
  function arabadanKac(x, dt) { for (const q of duz) { const g = q.o.t === 'araba' && q.o.g; if (g && g.y0 < 1.8 && g.x0 < x + .9 && g.x1 > x - .9) return (x > g.x ? 3.2 : -3.2) * dt; } return 0; } // araba üstüne gelirse kenara çekilir
  function inisYeri(a) { const L = ark.filter(s => s !== a && (s.as === 'dus' || s.as === 'in' || s.as === 'yerde' || s.as === 'mahsur' && !s.a.kurtuldu && s.y < 3)).map(s => s.as === 'mahsur' ? s.x : s.lx); if (engel(a.x - .85, a.x + .85)) for (let i = 1; i < 24; i++) for (const y of [1, -1]) { const x = a.x + y * i * .45; if (x > 3 && x < bx - 2.5 && !engel(x - .85, x + .85) && L.every(q => Math.abs(q - x) >= 1.85)) return x; } for (const k of [0, 1.9, -1.9, 3.8, -3.8, 5.7, -5.7]) { const x = a.x + k; if (L.every(q => Math.abs(q - x) >= 1.85)) return x; } return a.x; }
  function olay(ad, v) {
    if (ad === 'kopar' || ad === 'kir' || ad === 'pop' || ad === 'dugme' || ad === 'carp' && v.tur !== 'piril' && v.siddet > .2) hareketT = 1; // kulede bir şey oluyor: kamera oraya bakar
    if (ad === 'carp') { const h = i => { const s = blk[i]; if (s && s.g && s.g.vur) s.g.vur(v.siddet, v.x, v.y, s.b.can0 < Infinity ? 1 - Math.max(0, s.b.can) / s.b.can0 : 0); }; if (v.blok >= 0) h(v.blok); if (v.blok2 >= 0) h(v.blok2); if (v.tur === 'piril') { if (v.blok >= 0 || v.y < 1.3) { poz = 0; if (v.blok >= 0) tkp = 0; } if (v.siddet > .12) pDurum('carpti', { siddet: v.siddet, x: v.x, y: v.y, nx: Math.sign(pk.x - v.x) }); pk.carp = .22; if (v.siddet > .55) K.sars(v.siddet * .35); } else ark.forEach(a => { if (a.as === 'mahsur' && Math.hypot(a.x - v.x, a.y - v.y) < 1.4 && a.bal.vur) a.bal.vur(v.siddet); }); }
    else if (ad === 'kir') { const s = blk[v.blok]; v.vx = s.b.g.vx; v.vy = s.b.g.vy; if (s.g) { birakGor(s.g); s.g = null; } }
    else if (ad === 'gitti') { const s = blk[v.blok]; if (s.g) { birakGor(s.g); s.g = null; } }
    else if (ad === 'pop') { const a = ark[v.i]; if (a.bal.patla) cagir(a.bal, 'patla'); else a.bal.grup.visible = false; a.as = 'dus'; a.t = 0; a.vy = 1.5; a.x = v.x; a.y = v.y; a.lx = inisYeri(a); cagir(a.k, 'durum', 'dus'); cagir(B, 'durum', 'sevin'); yakT = 1.3; }
    else if (ad === 'yildiz') { dr.yildiz = v.n; const y = yil[v.i]; if (y.g.al) cagir(y.g, 'al'); else y.g.grup.visible = false; }
    else if (ad === 'dugme') { const g = DZ(v.duzenek), id = O.d.duz[v.duzenek].v.id; if (g) cagir(g, 'vur', 1); duz.forEach(q => { if (q.o.t === 'kapi' && q.o.v.id === id && q.g) cagir(q.g, 'ac'); }); }
    else if (ad === 'zipla') { const g = DZ(v.duzenek); if (g) cagir(g, 'vur', 1); }
    else if (ad === 'portal') { const g = DZ(v.duzenek), o = O.d.duz[v.duzenek].v; if (g) { cagir(g, 'vur', 0); cagir(g, 'vur', 1); } pk.ox = v.x2; pk.oy = v.y2; pk.isin = true; }
    else if (ad === 'kopar') { const q = ipl.find(q => q.i.i === v.ip); if (q && q.g) { q.kop = true; cagir(q.g, 'kop'); } }
    else if (ad === 'ucusBitti') { pk.x = pk.ox = v.x; pk.y = pk.oy = v.y; pk.oa = pk.a; pk.yer = v.y < R * (pk.kat || 1) + .3; pDurum('sersem'); pk.st = 0; }
    else if (ad === 'duzenek') ekOlay(v);
    MV.olay(ad, v);
  }

  /* ---------- atış ---------- */
  S.at = function (aci, guc) { S.vurus(); O.sonAtis = { aci, guc }; as('firlat'); cagir(F, 'durum', 'birak'); O.atis++; dr.kalan--; if (MV.efekt) { cagir(MV.efekt, 'nisan', null); cagir(MV.efekt, 'ornek', null); cagir(MV.efekt, 'parilti', null); } };
  const YAY = Array.from({ length: 48 }, () => [0, 0]); function yay(aci, guc, L) { const h = D.hiz(aci, guc), G = D.G * (O.v && O.v.cekim || 1), s = (h.vy + Math.sqrt(h.vy * h.vy + 2 * G * 2.1)) / G; for (let i = 0; i < 48; i++) { const q = s * i / 47; L[i][0] = h.vx * q; L[i][1] = 3 + h.vy * q - G * q * q / 2; } return L; }
  MV.on('cek', v => { if (O.asama !== 'nisan' && O.asama !== 'giris') return; if (O.asama === 'giris') as('nisan'); cagir(F, 'durum', 'ger', v); pDurum(v.guc > .02 ? 'gerildi' : 'sapanda', v); if (MV.efekt) cagir(MV.efekt, 'nisan', v.guc > .15 ? yay(v.aci, v.guc, YAY) : null); });
  MV.on('vazgecti', () => { if (MV.efekt) cagir(MV.efekt, 'nisan', null); cagir(F, 'durum', 'bekle'); pDurum('sapanda'); });
  function siradaki() { as('nisan'); S.bosalt(); sapanaKoy(); S.acik = true; otoT = 0; cagir(F, 'durum', 'bekle'); cagir(B, 'durum', 'bekle'); MV.olay('siradaki', { kalan: dr.kalan }); yardim(); }
  const ORN = Array.from({ length: 48 }, () => [0, 0]);
  function zayif() { const v = O.v; if (v.zayif) return v.zayif; if (v._zayif) return v._zayif; let q = null; const a = (v.cozum || [])[0]; if (a) { const d = new D(v, (ad, o) => { if (!q && ad === 'carp' && o.tur === 'piril') q = [o.x, o.y]; }); d.at(a.aci, a.guc); let n = 0; while (!q && n++ < 900 && d.adim()); } Object.defineProperty(v, '_zayif', { value: q || [ark[0].x, ark[0].y] }); return v._zayif; }
  function yardim() { const s = O.basarisiz >= 5 ? 2 : O.basarisiz >= 3 ? 1 : 0; if (!s) return; const z = zayif(); if (O.atis === 0) { cagir(F, 'durum', 'goster', { x: z[0], y: z[1] }); if (MV.efekt) cagir(MV.efekt, 'parilti', z[0], z[1]); } const c = (O.v.cozum || [])[O.atis]; if (s > 1 && c && MV.efekt) cagir(MV.efekt, 'ornek', yay(c.aci, c.guc, ORN)); if (O.atis === 0) MV.olay('yardim', { seviye: s }); }

  /* kule kendini yeniden kurar: bloklar dağıldıkları yerden uçup yerlerine oturur */
  function yenidenKur() {
    as('kurul'); O.tur++; if (bx !== bx0) { bx = bx0; kareler(); } O.atis = 0; dr.kalan = dr.ucus; dr.yildiz = 0; const once = blk.map(s => ({ x: s.x, y: s.y, a: s.a, var: !!s.g })); O.d.yeniden(); gorunusler(true);
    blk = O.d.blok.map((b, i) => { const s = blk[i]; s.b = b; s.bek = s.sis = 0; if (s.bulutMu) malDegis(s, false); if (!s.g && !(b.duz && (b.duz.t === 'salincak' || b.duz.t === 'tahterevalli'))) { s.g = blokYap(b.v); sahne.add(s.g.grup); s.g.grup.scale.setScalar(.01); } else if (s.g && s.g.sifirla) cagir(s.g, 'sifirla'); const c = O.d.poz(b, uc); s.hx = c.x; s.hy = c.y; s.ha = c.a; const o = once[i]; s.bx = o.var ? o.x : c.x + (i % 3 - 1) * 2; s.by = o.var ? o.y : c.y + 7; let q = (o.a - c.a) % (2 * PI); if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; s.ba = o.var ? c.a + q : c.a; s.yeni = !o.var; return s; });
    const sira = blk.slice().sort((a, b) => a.hy - b.hy); sira.forEach((s, i) => s.gec = .75 * i / Math.max(1, sira.length - 1));
    O.d.yildiz.forEach((y, i) => { yil[i].y = y; yil[i].g.grup.visible = true; cagir(yil[i].g, 'sifirla'); }); ark.forEach((s, i) => { s.a = O.d.ark[i]; if (s.as !== 'mahsur') { cagir(s.bal, 'sifirla'); s.bal.grup.visible = true; s.bx = s.x; s.by = s.y; s.bz = s.z; s.geri = true; if (s.o.sem) s.o.sem.grup.visible = false; } else { s.bx = s.x; s.by = s.y; s.bz = 0; s.geri = false; } s.as = 'mahsur'; cagir(s.k, 'durum', 'mahsur'); });
    MV.olay('tekrar', { tur: O.tur, x0: kule.x0, x1: kule.x1, y1: kule.y1 }); K.git(kK, 3.4); cagir(F, 'durum', 'alkis'); cagir(B, 'durum', 'bekle');
  }
  function kurulum() {
    for (const s of blk) { const k = kis((t - s.gec) / .7, 0, 1), e = k < 1 ? 1 - Math.pow(1 - k, 3) : 1, yy = Math.sin(k * PI) * (1.6 + (s.hy + 3) * .12); s.x = s.ox = kar(s.bx, s.hx, e); s.y = s.oy = kar(s.by, s.hy, e) + yy * (1 - e * .3); s.a = s.oa = kar(s.ba, s.ha, e); if (s.g) { if (s.yeni) s.g.grup.scale.setScalar(Math.max(.01, yum(0, .5, k))); s.g.grup.position.set(s.x, s.y, 0); s.g.grup.rotation.z = s.a; if (k >= 1 && !s.oturdu) { s.oturdu = true; if (s.g.vur) s.g.vur(.12, s.x, s.y, 0); } } }
    for (const s of ark) { const e = yum(.15, 1.35, t); s.x = s.ox = kar(s.bx, s.a.g.x, e); s.y = s.oy = kar(s.by, s.a.g.y, e) + Math.sin(e * PI) * (s.geri ? 2.5 : .6); s.z = kar(s.bz || 0, 0, e); }
    if (t > 1.5) { blk.forEach(s => { s.oturdu = false; if (s.g) s.g.grup.scale.setScalar(1); }); siradaki(); }
  }

  /* ---------- kavuşma ---------- */
  const YUVA = [[], [-4.2], [-4.2, 3], [-4.2, 3, 4.6], [-5.8, -4.2, 3, 4.6]], yerX = i => bx - 1.9 - i * 1.15, bekZ = i => -3.3 - (i & 1) * .5, onZ = i => 1.25 + (i & 3) * .42; // yerX/bekZ: bölüm sürerken piknikte, Bilbo'nun solunda beklerler (nişan kadrajında tam görünürler) · YUVA: kutlamada Pırıl ile Bilbo'nun iki yanı
  function kutla() {
    as('kutlama'); dr.mod = 'son'; S.acik = false; MV.zaman.olcek = 1; const son = O.d, y = son.yildizSay; O.kx = pk.x; O.ky = pk.y; O.fx = Math.max(-2.1, bx - 11.5); pk.kt = 0; F.grup.position.set(O.fx, 0, .6); cagir(F, 'durum', 'sevin'); cagir(B, 'durum', 'sevin'); O.dbitti = false; kutlaKadraj();
    ark.slice().sort((a, b) => a.x - b.x).forEach((a, i, L) => { a.hedef = bx + YUVA[L.length][i]; a.kz = 1.25 + (i & 1) * .5 + (i > 1 ? .2 : 0); a.sira = 0; if (a.as === 'tamam') { a.t = 0; a.sure = 1.1 + i * .23; cagir(a.k, 'durum', 'sevin'); } }); /* soldan sağa sırayla dizilirler: kimse kimsenin önünden geçmez, üst üste gelmez */ blk.forEach((s, i) => { s.solT = s.x > bx - 14 && s.x < bx + 9 ? .1 + i * .02 : 0; });
    MV.olay('kurtuldu', { no: O.no, yildiz: y, atis: O.atis, ilk: O.ilk, tur: O.tur }); if (MV.kayit.gecici) { const v = MV.kayit.v; v.yildiz[O.no] = Math.max(v.yildiz[O.no] || 0, y); v.acik = Math.max(v.acik, O.no + 1); }
  }
  function kutlaKadraj() { const n = ark.length; K.git(K.kadraj(bx - (n > 3 ? 9.6 : 8.1), bx + (n > 2 ? 6.7 : n > 1 ? 4.7 : 3.9), 6, kt, .27), 2.6); }
  /* kutlama düğmelerinin ekrandaki yeri (-1..1): yer_seker ve yer_orman bu bölgedeki ön süsleri küçültüp kaldırır. k: 0 yok … 1 boş */
  const DK = MV.dugmeKutu = { x0: -.45, x1: .45, y1: -.4, k: 0 };
  function dugmeKutu() { DK.k = O.asama === 'kutlama' ? yum(.05, .8, t) : 0; if (!DK.k) return; const e = document.querySelector('#arayuz .son .alt'), W = innerWidth, H = MV.boy || innerHeight; if (e && e.offsetWidth) { DK.x0 = e.offsetLeft / W * 2 - 1.03; DK.x1 = (e.offsetLeft + e.offsetWidth) / W * 2 - .97; DK.y1 = 1.03 - e.offsetTop / H * 2; } }
  const sonrakiNo = () => { const n = O.no + 1; return MV.bolum(n) ? n : 1; };
  function menuSahne() { const ben = ++is; perde(1).then(async () => { if (ben !== is) return; temizle(); dr.mod = 'menu'; await yerAc('cayir'); if (ben !== is) return; menuDiz(); perde(0); }); }
  function menuDiz() { as('menu'); dr.mod = 'menu'; S.kok.visible = false; ortu.visible = false; bx = 11.2; [F, P, B].forEach(q => q.grup.visible = true); F.grup.position.set(5.0, 0, .2); B.grup.position.set(11.4, 0, 0); pk.x = pk.ox = 8.2; pk.y = pk.oy = P.merkez; pk.z = .5; pk.a = pk.oa = 0; pDurum('bekle'); cagir(F, 'durum', 'bekle'); cagir(B, 'durum', 'bekle'); [F, P, B].forEach(q => cagir(q, 'bak')); const o = MV.ctx.kamera.aspect, h = Math.max(9.4, 11.5 / o); K.otur({ x: 8.2, h, y: h * .40 }); }

  /* ---------- her kare ---------- */
  const arkada = () => { const d = O.d; return !!d && !d.dingin && !d.ucan && (O.asama === 'donus' || O.asama === 'nisan' || O.asama === 'kutlama'); }; // Pırıl geri dönerken son parçalar doğal biçimde yerine oturur, havada donmaz
  function fizik(dt) {
    const d = O.d; birikim += dt; let n = 0; while (birikim >= DT && n < 9) {
      birikim -= DT; n++; for (const s of blk) if (s.g || s.b.duz) { s.ox = s.x; s.oy = s.y; s.oa = s.a; } for (const s of ark) { if (s.as === 'mahsur') { s.ox = s.x; s.oy = s.y; } } const u = d.ucan; if (u) { pk.ox = pk.x; pk.oy = pk.y; pk.oa = pk.a; }
      pk.isin = false; d.adim(); for (const s of blk) if (s.b.canli) { const c = d.poz(s.b, uc); s.x = c.x; s.y = c.y; s.a = c.a; } for (const s of ark) if (s.as === 'mahsur' && !s.a.kurtuldu) { s.x = s.a.g.x; s.y = s.a.g.y; } if (d.ucan) { const g = d.ucan.g; pk.x = g.x; pk.y = g.y; pk.a = g.a; if (pk.isin) { pk.ox = g.x; pk.oy = g.y; } }
      if (d.dingin && !d.ucan) { birikim = 0; break; }
    } if (n >= 9) birikim = 0;
  }
  function yerlestir() { const k = O.asama === 'ucus' || arkada() ? kis(birikim / DT, 0, 1) : 1; for (const s of blk) { if (s.solT) { s.solT += MV.ctx.dtGercek; if (s.g) { const q = 1 - yum(.3, .75, s.solT); if (q <= .01) { birakGor(s.g); s.g = null; } else s.g.grup.scale.setScalar(q); } } if (O.asama === 'kurul') continue; const x = kar(s.ox, s.x, k), y = kar(s.oy, s.y, k), a = kar(s.oa, s.a, k); s.cx = x; s.cy = y; s.ca = a; if (s.g) { s.g.grup.position.set(x, y + .05, 0); s.g.grup.rotation.z = a; } } return k; }
  function arkadaslar(dt, z, k) {
    for (const s of ark) {
      const c = s.k, m = c.merkez; s.t += dt; if (O.asama !== 'kutlama' && (s.as === 'kos' || s.as === 'tamam')) s.hedef = yerX(s.a.i); // Bilbo yer değiştirirse yanındakiler de gelir
      if (s.as === 'mahsur') { const x = O.asama === 'kurul' ? s.x : kar(s.ox, s.x, k), y = O.asama === 'kurul' ? s.y : kar(s.oy, s.y, k); s.bal.grup.position.set(x, y, s.z); s.bal.grup.rotation.y = don3; s.ol = 1.2; c.grup.scale.setScalar(1.2); c.grup.position.set(x, y - m * 1.2, s.z); }
      else {
        if (s.as === 'dus') { s.vy -= 14 * dt; s.y += s.vy * dt; s.z = Math.min(onZ(s.a.i), s.z + dt * 4); if (s.t > .32 || s.y < m + .3) { s.as = 'in'; s.t = 0; s.hz = Math.max(2.6, s.y / 2); s.sx = s.x; cagir(c, 'durum', 'in'); if (s.o.sem) { s.o.sem.grup.visible = true; cagir(s.o.sem, 'ac'); } } }
        else if (s.as === 'in') { s.lx += arabadanKac(s.lx, dt); s.vy = MV.yak(s.vy, -s.hz, 5, dt); s.y += s.vy * dt; s.z = Math.min(onZ(s.a.i), s.z + dt * 3); s.x = kar(s.sx, s.lx, yum(0, .75, s.t)) + Math.sin(s.t * 2.6) * .15 * yum(0, .6, s.t); if (s.y <= m) { s.y = m; s.as = 'yerde'; s.t = 0; cagir(c, 'durum', 'sevin'); if (s.o.sem) cagir(s.o.sem, 'kapa'); MV.olay('indi', { i: s.a.i, tur: s.a.tur, x: s.x }); } }
        else if (s.as === 'yerde') { s.x += arabadanKac(s.x, dt); if (s.o.sem && s.t > .45) s.o.sem.grup.visible = false; if (s.t > (O.asama === 'kutlama' ? .3 : 1.05)) { s.as = 'kos'; s.t = 0; s.hiz = 0; if (s.hedef === undefined || O.asama !== 'kutlama') s.hedef = yerX(s.a.i); } }
        else if (s.as === 'kos') { const f = s.hedef - s.x; if (!s.hiz || O.asama === 'kutlama' && !s.kh) { s.kh = O.asama === 'kutlama'; s.hiz = s.kh ? Math.max(5.5, Math.abs(f) / 1.1) : 5.5; } const h = s.hiz * dt; s.z = MV.yak(s.z, s.kh ? (s.hedef > F.grup.position.x && s.x < F.grup.position.x + 1.5 ? -1.1 : s.kz) /* Feza'yı arkasından geçer */ : s.z > .9 && engel(Math.min(s.x, s.x + Math.sign(f) * 2.4) - .7, Math.max(s.x, s.x + Math.sign(f) * 2.4) + .7) ? s.z : bekZ(s.a.i), s.kh ? 5 : 2.5, dt); /* kutlamada herkes aynı anda yerini alır */ if (Math.abs(f) <= h) { s.x = s.hedef; s.as = 'tamam'; s.t = 0; cagir(c, 'durum', 'sevin'); cagir(B, 'durum', 'karsila', { x: s.x }); } else { s.x += Math.sign(f) * h; cagir(c, 'durum', 'kos', { yon: Math.sign(f), hiz: Math.min(9, s.hiz) }); } }
        else if (s.as === 'tamam') { s.z = O.asama === 'kutlama' ? MV.yak(s.z, s.kz, 5, dt) : MV.yak(s.z, bekZ(s.a.i), 2.5, dt); if (s.hedef !== undefined && Math.abs(s.hedef - s.x) > .1) { s.as = 'kos'; s.hiz = 0; } else if (s.t > (s.sure || 1.1 + s.a.i * .23)) { s.t = 0; s.sira = (s.sira || 0) + 1; /* varınca sevinir, ardından hep selam: aynı sevinç uzayıp sırtını döndürmez */ { const i = s.sira % 4, ne = ['sevin', 'selam', 'sevin', O.asama === 'kutlama' ? 'selam' : 'bekle'][i]; s.sure = (ne === 'sevin' ? 1.05 : 1.7) + ((s.sira * 7 + s.a.i * 5) % 9) * .07; cagir(c, 'durum', ne); } } } // hep birlikte aynı şeyi yapmasınlar; sevinç kısa: dönme hareketine gelmeden selama geçer, yüzü hep görünür
        s.ol = MV.yak(s.ol || 1, O.asama === 'kutlama' ? 1 : 1.08, 4, dt); c.grup.scale.setScalar(s.ol); c.grup.position.set(s.x, Math.max(0, s.y - m * s.ol), s.z); const se = s.o.sem; if (se && se.grup.visible) { cagir(c, 'el', tmp); if (!c.el) tmp.set(s.x + .3, s.y + .3, s.z); se.grup.position.copy(tmp); }
      }
      c.grup.rotation.y = don3; cagir(c, 'guncelle', dt, z); cagir(s.bal, 'guncelle', dt, z); if (s.o.sem && s.o.sem.grup.visible) cagir(s.o.sem, 'guncelle', dt, z);
      golgeKoy(c.grup.position.x, c.grup.position.y, s.z, .75, .3);
    }
  }
  function agirCekim(gercek) { // yalnız büyük kulede (her dünyanın 5.'si), kulenin çoğu devrilirken bir kez, ~yarım saniye
    if (agir > 0) { agir -= gercek; MV.zaman.olcek = agir > 0 ? (agir < .3 ? kar(1, .36, agir / .3) : .36) : 1; return; }
    if (agirOldu || O.no % 5 || O.asama !== 'ucus') return; let n = 0; for (const s of blk) if (s.b.canli && s.b.g.vx ** 2 + s.b.g.vy ** 2 > 5) n++; if (n >= Math.min(8, blk.length * .5)) { agirOldu = true; agir = .75; MV.olay('cokus', { x: (kule.x0 + kule.x1) / 2, y: kule.y1 / 2 }); }
  }
  function hareketli() { for (const s of blk) { const b = s.b, g = b.g; if (b.canli && !g.sabit && !g.uyku && b.v.m !== 'balon' && !(b.duz && b.duz.t === 'salincak') && g.y1 > .6 && g.vx * g.vx + g.vy * g.vy > 1.5) return true; } return false; }
  let yakT = 0; const yakinlas = g => { yakT = Math.max(0, yakT - g); K.yak = MV.yak(K.yak, O.asama === 'ucus' && yakT > 0 ? .915 : 1, 3.2, g); }; // kurtarma anında biraz yaklaş (kenar payı içinde)
  function ucusKamera() { // uçarken Pırıl'ın peşinden (önü açık, zemin altta görünür), çarpınca kuleye
    const u = O.d.ucan; hareketT = Math.max(0, hareketT - MV.ctx.dtGercek); if (hareketli()) hareketT = Math.max(hareketT, .7);
    if (u && !u.degdi && hareketT <= 0 && !(tkp > 0 && (MV.boy || innerHeight) < 560)) { const o = MV.ctx.kamera.aspect, H = o < 1 ? 14 : 12.6, x = pk.x, y = pk.y, ny = Math.min(.10, -PAY.b + .06 + 2 * y / H), vy = -PAY.b + .06 + 2 * y / H < .10 ? 0 : u.g.vy; if (Math.hypot(x - (O.sx || 0), y - (O.sy || 0)) > 4) O.sic = .5; O.sx = x; O.sy = y; O.sic = Math.max(0, (O.sic || 0) - MV.ctx.dtGercek); K.izle(x, y, H, kar(k0.a, 13 * DER, yum(0, 12, x)), o < 1 ? -.05 : -.30 * (u.g.vx < -1 ? -1 : 1), ny, kd); K.git(kd, O.sic > 0 ? 13 : 5.5, u.g.vx * MV.zaman.olcek, vy * MV.zaman.olcek); }
    else { if (u && tkp > 0) kuleKare(kt, pk.x, pk.y, true); else if (hareketT > 0) kuleKare(kt); else kuleKare(kt, pk.x, pk.y); K.git(kt, 4.4); } // parçalar düşerken yalnız kule; durulunca Pırıl da kadrajda
  }

  function guncelle(dt, z) {
    if (!F) return; const g = MV.ctx.dtGercek; t += dt; golge.n = 0; dugmeKutu(); yakinlas(g); const e = MV.yer && MV.yer[yerAd]; if (e && e.guncelle) cagir(e, 'guncelle', dt, z, MV.ctx.kamera);
    const a = O.asama, d = O.d; if (d) agirCekim(g);
    if (a === 'giris' && t > O.tanit) tanitBitti();
    if (arkada()) { fizik(dt); if (a !== 'kutlama' && d.kurtulan === d.ark.length) { S.acik = false; S.bosalt(); if (MV.efekt) cagir(MV.efekt, 'nisan', null); pk.st = 9; pk.sev = false; as('ucus'); } } // geç düşen parça son arkadaşı da kurtardıysa doğrudan kavuşma
    if (O.asama === 'nisan') { if (MV.oto) oto(dt); }
    if (d && a !== 'menu' && a !== 'yukle') piknikYuru(g); if (O.asama === 'nisan') nisanKamera();
    if (a === 'nisan' || a === 'giris') { pk.x = pk.ox = S.kese.x; pk.y = pk.oy = S.kese.y; if (S.tut) { cagir(F, 'bak', kule.x0, 4); } else if (a === 'giris' || t % 5 < 2.2) cagir(F, 'bak', kule.x0, 4); else cagir(F, 'bak', S.kese.x, S.kese.y); cagir(B, 'bak', 0, 3); }
    else if (a === 'firlat') { pk.x = pk.ox = S.kese.x; pk.y = pk.oy = S.kese.y; if (t >= .055) { S.dolu = false; birikim = 0; pk.x = pk.ox = 0; pk.y = pk.oy = 3; pk.a = pk.oa = 0; pk.carp = 0; pk.st = 0; agirOldu = agirOldu && O.no % 5 !== 0; O.d.at(O.sonAtis.aci, O.sonAtis.guc); as('ucus'); hareketT = tkp = poz = 0; cagir(B, 'durum', 'izle'); } }
    else if (a === 'ucus') {
      fizik(dt); const u = d.ucan; ucusKamera();
      if (u) { const gv = u.g; pk.carp = Math.max(0, (pk.carp || 0) - dt); tkp = Math.max(0, tkp - dt); poz = Math.max(0, poz - dt); const uc_ = !u.degdi || poz > 0 && gv.vx * gv.vx + gv.vy * gv.vy > 16; if (uc_) pDurum('ucus', { vx: gv.vx, vy: gv.vy, ustalik: kis(((O.v.dunya || 1) - 1) / 11, 0, 1) }); else if (pk.carp <= 0) pDurum('yuvar', { w: gv.w, vx: gv.vx, aci: gv.a }); if (uc_ && !balinada()) { if (MV.efekt) cagir(MV.efekt, 'izle', pk.x, pk.y); } cagir(F, 'durum', 'izle'); cagir(F, 'bak', pk.x, pk.y); cagir(B, 'bak', pk.x, pk.y); }
      else { pk.st += dt; if (!pk.yer) { /* kulenin üstünde kaldıysa orada silkinir */ } const hep = d.kurtulan === d.ark.length; if (hep) { if (!pk.sev) { pk.sev = true; pDurum('sevin'); cagir(F, 'durum', 'sevin'); } if (ark.every(s => s.as === 'yerde' || s.as === 'kos' || s.as === 'tamam') && (d.sakin || pk.st > (hareketT > 0 ? 5 : 1.6))) { pk.sev = false; kutla(); } } else if (d.sakin && pk.st > .6) { if (dr.kalan > 0) { as('donus'); O.kx = pk.x; O.ky = pk.y; pDurum('kos', { yon: -1, hiz: 16 }); K.git(k0, 4.8); cagir(F, 'durum', 'umut'); cagir(B, 'durum', 'umut'); } else { O.basarisiz++; O.kx = pk.x; O.ky = pk.y; yenidenKur(); pDurum('kos', { yon: -1, hiz: 16 }); } } }
      if (d.kurtulan === d.ark.length && u && u.degdi && d.ucusT - u.degdi > 1.6) { u.yavas = 9; }
    }
    else if (a === 'donus') { don(t / 1.15); if (t >= 1.15) siradaki(); }
    else if (a === 'kurul') { kurulum(); if (O.asama === 'kurul') don(t / 1.3); }
    else if (a === 'kutlama') {
      const k = yum(0, 1, t / 1.1), hx = bx - 2.1; pk.x = pk.ox = kar(O.kx, hx, k); pk.y = pk.oy = kar(O.ky, P.merkez, k * k) + Math.abs(Math.sin(k * PI * 2)) * 1.2 * (1 - k * .5); pk.z = kar(0, .9, k); pk.a = pk.oa = 0; if (k < 1) pDurum('kos', { yon: Math.sign(hx - O.kx) || 1, hiz: 9 }); else if (!pk.kt) { pk.kt = t; pDurum('sevin'); cagir(B, 'durum', 'kucak', { x: hx + .55 }); } else { const u = (t - pk.kt) % 3; if (u > .88 && pk.durum === 'sevin') { pDurum('bekle'); cagir(P, 'bak', bx, 2); } else if (u < .1 && pk.durum === 'bekle') pDurum('sevin'); } // önce zıplar, sonra durup Bilbo'yla sarılır
      const fh = bx - (ark.length > 3 ? 7.8 : 6.3); if (F.grup.position.x < fh) { F.grup.position.x = Math.min(fh, F.grup.position.x + 5 * dt); F.grup.position.z = .6; if (F.grup.position.x >= fh) cagir(F, 'durum', 'sevin'); else cagir(F, 'durum', 'kos', { yon: 1, hiz: 5 }); } cagir(F, 'bak', bx - 1, 2);
      if (!O.dbitti && t > 1.6 && O.no % 5 === 0) { O.dbitti = true; MV.olay('dunyaBitti', { dunya: O.v.dunya }); } if (t > 5.2 && (!MV.arayuz || MV.oto)) { O.dbitti = false; bolumAc(sonrakiNo()); }
    }
    else if (a === 'menu') { cagir(F, 'bak', 8.2, 2); }
    /* görüntü */
    const k = yerlestir(); if (P.grup.visible) { const x = kar(pk.ox, pk.x, k), y = kar(pk.oy, pk.y, k), ku = d && d.ucan; /* kat: büyü halkası Pırıl'ı büyütür/küçültür, sapana dönerken eski boyuna iner · gz: balinanın içindeyken görünmez */ if (ku) pk.kat = ku.kat || 1; else if (a !== 'ucus') pk.kat = MV.yak(pk.kat || 1, 1, 9, g); if (Math.abs(pk.kat - 1) < .004) pk.kat = 1; const ic = !!ku && balinada(); pk.gz = ic ? MV.yak(pk.gz, .001, 20, g) : pk.gz < .99 ? MV.yak(pk.gz, 1, 24, g) : 1; const kt_ = pk.kat * pk.gz, mk = P.merkez * kt_; { const c = MV.ctx.kamera.position, ucu = d && d.ucan; pk.on = MV.yak(pk.on || 0, a === 'ucus' && (ucu ? ucu.degdi : true) ? 4 : 0, ucu ? 14 : 7, g); if (a === 'nisan' || a === 'firlat' || a === 'giris') pk.on = 0; const f = Math.max(0, pk.on - pk.z) / (c.z - pk.z), Y = y - mk; P.grup.position.set(x + (c.x - x) * f, Y + (c.y - Y) * f, pk.z + (c.z - pk.z) * f); P.grup.scale.setScalar((1 - f) * kt_); } /* çarptıktan sonra taş, şemsiye, yıldız yüzünü örtmez: ekrandaki yeri ve boyu değişmeden öne gelir */ golgeKoy(x, Math.max(0, y - mk), pk.z, kt_); MV.ucucuYer = a === 'ucus' ? (O.uy = O.uy || {}, O.uy.x = x, O.uy.y = y, O.uy) : null; }
    [F, P, B].forEach(q => cagir(q, 'guncelle', dt, z)); if (F.grup.visible) { golgeKoy(F.golge ? F.golge.x : F.grup.position.x, F.grup.position.y, F.golge ? F.golge.z : F.grup.position.z, .95); { const g = B.golge; golgeKoy(g ? g.x : B.grup.position.x, g ? g.y || 0 : 0, g ? g.z : B.grup.position.z, 1.25); } } if (S.kok.visible) golgeKoy(0, 0, .05, .8);
    don3 = -K.k.a; P.grup.rotation.y = a === 'menu' ? 0 : don3; { const c = MV.ctx.kamera.position, k = 1.35 / c.z; if (a !== 'kutlama') for (const y of yil) { const g = y.g.grup, v = y.y; g.rotation.y = don3; g.position.set(v.x + (c.x - v.x) * k, v.y + (c.y - v.y) * k, 1.35); MV.ekran(v.x, v.y + .7, uc); const us = (1 - PAY.t) * .5 * (MV.boy || innerHeight); g.scale.setScalar((1 - k) * Math.max(.001, yum(us - 34, us + 8, uc.y))); } }
    arkadaslar(dt, z, k); for (const s of blk) if (s.g && s.b.g.y0 < 6) golgeKoy(O.asama === 'kurul' ? s.x : s.cx, Math.max(0, s.b.g.y0), 0, (s.b.g.x1 - s.b.g.x0) * .56, .3);
    for (const s of blk) if (s.bek > 0 && a !== 'kurul') { s.bek -= dt; if (s.bek <= 0 && s.g) { malDegis(s, true); s.sis = .3; } }
    for (const s of blk) if (s.sis > 0 && s.g) { s.sis -= dt; s.g.grup.scale.setScalar(s.sis > 0 ? 1 + .22 * Math.sin(PI * s.sis / .3) : 1); }
    if (d && a !== 'menu') for (const q of duz) { const v = q.o.v, G = q.o.g; if (!q.g || !q.g.grup.visible) continue; switch (q.o.t) { case 'araba': golgeKoy(G.x, Math.max(0, G.y0), 0, v.w * .55, .34); break; case 'balina': golgeKoy(v.x, Math.max(0, v.y - v.h / 2), 0, v.w * .48, .3); break; case 'yayli': golgeKoy(v.x, Math.max(0, v.y - v.h / 2), 0, v.w * .56, .32); break; case 'dolap': golgeKoy(v.x, 0, 0, v.r * .6, .3); break; case 'cekic': golgeKoy(v.x - v.w * .4, v.y, 0, v.w * .85, .32); break; case 'kabarcik': if (q.o.durum !== 2) golgeKoy(q.o.kx, Math.max(0, q.o.ky - v.r), 0, v.r * .7, .16); } }
    for (const s of blk) if (s.g && s.g.guncelle) cagir(s.g, 'guncelle', dt, z); for (const y of yil) cagir(y.g, 'guncelle', dt, z);
    for (const q of duz) if (q.g) { const o = q.o; if ((o.t === 'salincak' || o.t === 'tahterevalli') && q.g.koy && o.blok) { const s = blk[o.blok.i]; q.g.koy(a === 'kurul' ? s.x : s.cx, a === 'kurul' ? s.y : s.cy, a === 'kurul' ? s.a : s.ca); } if (o.t === 'ruzgar') cagir(q.g, 'guc', o.icinde ? 1 : .45); cagir(q.g, 'guncelle', dt, z, o, d); }
    for (const q of ipl) if (q.g) { if (!q.kop && q.i.koptu) { q.kop = true; cagir(q.g, 'kop'); } if (!q.kop && !q.i.koptu && q.g.uclar) { const u = d.uclar(q.i); if (a === 'kurul') { const s = blk[q.i.yuk.i]; q.g.uclar(u.ax, u.ay, s.x, s.y + (s.b.v.h || s.b.v.w) / 2); } else q.g.uclar(u.ax, u.ay, u.bx, u.by); } cagir(q.g, 'guncelle', dt, z); }
    if (a === 'kutlama') { const q = 1 - yum(.05, .5, t); for (const L of [duz, ipl, yil]) for (const s of L) if (s.g) { if (q <= .02) s.g.grup.visible = false; else s.g.grup.scale.multiplyScalar(q / (s.kq || 1)), s.kq = q; } } // sahne boşalır: halka, düğme, ip kimsenin önünde kalmaz
    golge.count = golge.n; golge.instanceMatrix.needsUpdate = true; golge.a.needsUpdate = true;
  }
  /* Pırıl neşeyle koşarak sapana döner, son anda hoplayıp keseye oturur */
  function don(q) { const k = kis(q, 0, 1), kos = yum(0, .8, k), h = P.merkez, x = kar(O.kx, -1.5, kos); if (k < .8) { const in1 = Math.min(1, k / .25); pk.x = x; pk.y = Math.max(h, kar(O.ky, h, in1 * in1)) + Math.abs(Math.sin(k * 26)) * .25 * in1; pk.z = 1.9 * Math.min(1, k * 5); pDurum('kos', { yon: -1, hiz: 16 }); } else { const j = (k - .8) / .2; pk.x = kar(-1.5, 0, j); pk.y = kar(h, 3, j) + Math.sin(j * PI) * 1.3; pk.z = 1.9 * (1 - j); S.dolu = j > .8; } pk.ox = pk.x; pk.oy = pk.y; pk.a = pk.oa = 0; }
  function oto(dt) { otoT += dt; const c = atislar[Math.min(O.atis, atislar.length - 1)] || { aci: 30, guc: .8 }; if (otoT < .7) return; const k = yum(.7, 1.5, otoT); S.ger(c.guc * k, kar(20, c.aci, k)); if (otoT > 1.8) { otoT = -99; S.ger(c.guc, c.aci); S.sal(); } }

  MV.ekle({
    ad: 'oyun', sira: 60,
    async kur(ctx) { sahne = ctx.sahne; golgeKur(); sahne.add(ortu = (MV.kar_bilbo && cagir(MV.kar_bilbo, 'ortuYap')) || ortuYap()); if (MV.hiz.acik) MV.sadeBekle().then(() => ortu.traverse(m => { if (m.isMesh) MV.hiz.cisim(m.geometry, { oran: .5, cizgi: m.name === 'kontur' }); })); /* iPad: sepet ve örtü uzakta küçük görünür */ [F, P, B] = await Promise.all(['feza', 'piril', 'bilbo'].map(karYap)); O.F = F; O.P = P; O.B = B; O.pk = pk; [F, P, B].forEach(q => sahne.add(q.grup)); await yerAc('cayir'); menuDiz(); },
    guncelle, boyut() { if (O.asama === 'menu') menuDiz(); else if (O.v && kare && O.d) { if (O.asama === 'nisan' || O.asama === 'giris') { if (O.d.atisSay === 0) { bilboYeri(); piknikKoy(); } else kareler(); } else kareler(); if (O.asama === 'nisan' || O.asama === 'giris') K.otur(O.asama === 'giris' ? kK : k0); else if (O.asama === 'kutlama') { kutlaKadraj(); K.otur(); } } }
  });
  MV.on('basla', v => { bolumAc(v && v.no || +MV.q.get('bolum') || Math.min(MV.kayit.v.acik || 1, MV.sonBolum())); });
  MV.on('sonraki', v => { O.dbitti = false; bolumAc(v && v.no || sonrakiNo()); }); MV.on('yeniden', () => { O.dbitti = false; if (O.no) bolumAc(O.no, true); }); MV.on('menu', () => { O.dbitti = true; menuSahne(); });
  let once = 'oyun'; MV.on('durdur', () => { if (dr.mod === 'oyun' || dr.mod === 'son') { once = dr.mod; dr.mod = 'durdu'; } }); MV.on('devam', () => { if (dr.mod === 'durdu') dr.mod = once; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { S.tut && S.bosalt(); } });
})();
