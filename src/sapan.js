/* Sapan: çatal, lastikler, kese ve parmakla çekme. MV.sapan.acik iken tuvale dokunup geri çekmek gerer, bırakmak atar. Sahibi: motor. */
(function () {
  'use strict';
  const V = (x, y, z) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180, BOYU = 2.6, EK = .16; // BOYU: tam gerilmede kesenin gittiği yol; EK: bundan az çekiş = vazgeçti
  const UC = [V(1.02, 2.86, -.62), V(-.98, 2.72, .72)];                   // arka ve ön kol ucu
  const S = MV.sapan = { acik: false, tut: false, x: 0, y: 3, guc: 0, aci: 30, kese: { x: 0, y: 3 }, at: null, UC };
  const TAHTA = `vec2 q=vec2(vU.x*9.,vU.y*3.6); float a=gr(vec2(q.x,q.y*.55)); c=mix(R(196.,120.,66.),R(226.,156.,92.),ks(.5,a)); c=mix(c,R(140.,78.,50.),ks(.70,gr(vec2(q.x*1.7+4.,q.y*.4)))*.75); c=mix(c,R(247.,196.,128.),ks(.74,gr(vec2(q.x*1.2+9.,q.y*.5+3.)))*.6); isl=.12;`;
  let kok, bant = [], cep, tit = 0, tv = 0, son = { x: 0, y: 3 };
  function tekAg(L) { const g = new THREE.BufferGeometry(), I = []; let b = 0; for (const [a, k] of [['position', 3], ['normal', 3], ['uv', 2]]) { const T = []; for (const q of L) T.push(...q.attributes[a].array); g.setAttribute(a, new THREE.Float32BufferAttribute(T, k)); } for (const q of L) { for (const i of q.index.array) I.push(i + b); b += q.attributes.position.count; } g.setIndex(I); return g; }
  function dal(P, r) { const e = new THREE.CatmullRomCurve3(P), F = e.computeFrenetFrames(18, false); return MV.supur(18, 14, t => e.getPointAt(t), r, r, t => { const i = Math.round(t * 18); return { x: F.normals[i], y: F.binormals[i] }; }); }
  function kur(ctx) {
    kok = S.kok = new THREE.Group(); ctx.sahne.add(kok); const m = MV.boya({ isl: .12, desen: TAHTA }), AG = [], IPG = [], CZ = [], ekle = g => { AG.push(g); CZ.push({ geo: g, kalin: 8 }); }, birles = (L, mt) => kok.add(new THREE.Mesh(tekAg(L), mt)); // duran tahta, sargı ve bütün çizgileri: üç çağrı
    ekle(dal([V(.05, -.35, .05), V(-.03, .5, .05), V(.05, .9, .05), V(.03, 1.3, .05)], t => .40 - .07 * t + .10 * Math.pow(1 - t, 6)));
    ekle(dal([V(.04, 1.0, 0), V(.5, 1.5, -.24), V(.88, 2.15, -.5), V(UC[0].x, UC[0].y + .16, UC[0].z)], t => .30 - .11 * t + .05 * Math.pow(t, 10))); ekle(dal([V(.02, 1.0, .1), V(-.46, 1.45, .34), V(-.84, 2.02, .6), V(UC[1].x, UC[1].y + .16, UC[1].z)], t => .31 - .11 * t + .05 * Math.pow(t, 10)));
    const ip = MV.boya({ isl: .1, desen: `float f=fract(vU.y*7.+vU.x*1.); c=mix(R(250.,214.,120.),R(255.,240.,178.),ks(.45,f)); c=mix(c,R(196.,128.,60.),1.-ks(.12,f));` }), sar = (x, y, z, r, b, e) => { const p = MV.supur(10, 14, t => V(0, (t - .5) * b, 0), t => r * (.9 + .12 * Math.sin(Math.PI * t)), t => r * (.9 + .12 * Math.sin(Math.PI * t)), () => ({ x: V(1, 0, 0), y: V(0, 0, 1) })); p.rotateZ(e || 0); p.translate(x, y, z); IPG.push(p); CZ.push({ geo: p, kalin: 6 }); };
    sar(.03, 1.12, .05, .45, .46); UC.forEach((u, i) => sar(u.x, u.y - .08, u.z, .27, .28, i ? .12 : -.12)); birles(AG, m); birles(IPG, ip); { const c = new THREE.Mesh(MV.konturBirles(CZ, 8), MV.konturP(8)); c.name = 'kontur'; kok.add(c); }
    /* kırmızı filama: Pırıl'ın okulu */
    const las = MV.boya({ isl: .35, desen: `c=mix(R(226.,58.,84.),R(255.,104.,112.),ks(.52,vU.x)); c=mix(c,R(255.,176.,160.),(ks(.60,vU.x)-ks(.70,vU.x))*.8);` }), lg = new THREE.CylinderGeometry(1, 1, 1, 12, 1); lg.translate(0, .5, 0);
    for (let i = 0; i < 2; i++) { const p = MV.parca(lg, las, 5); kok.add(p); bant.push(p); }
    const cg = MV.supur(20, 10, t => { const a = (t - .5) * 2.5; return V(-Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0); }, t => .30 * Math.pow(Math.sin(Math.PI * (.12 + .76 * t)), .6), t => .10, t => { const a = (t - .5) * 2.5; return { x: V(0, 0, 1), y: V(-Math.cos(a), Math.sin(a), 0) }; });
    cep = MV.parca(cg, MV.boya({ isl: .3, desen: `c=mix(R(150.,82.,52.),R(188.,110.,66.),ks(.45,gr(vU*vec2(8.,14.)))); float d=abs(fract(vU.y*13.)-.5); c=mix(c,R(255.,226.,150.),(1.-ks(.24,d))*(1.-ks(.035,abs(fract(vU.x*2.)-.25)))*.9);` }), 6); kok.add(cep); ciz();
    const T = ctx.cizici.domElement; T.addEventListener('pointerdown', bas); addEventListener('pointermove', oynat); addEventListener('pointerup', birak); addEventListener('pointercancel', iptal); addEventListener('blur', iptal); MV.on('durdur', () => iptal({})); addEventListener('keydown', tus);
  }
  /* ---------- parmak ---------- */
  let pid = null, bx = 0, by = 0;
  function bas(e) { if (!S.acik || pid !== null || MV.durum.mod !== 'oyun') return; pid = e.pointerId; bx = e.clientX; by = e.clientY; S.tut = true; ger(0, S.aci); e.preventDefault(); }
  function oynat(e) { if (e.pointerId !== pid || !S.tut) return; const tam = Math.min(MV.en || innerWidth, MV.boy || innerHeight) * .27, dx = bx - e.clientX, dy = e.clientY - by, l = Math.hypot(dx, dy); let a = Math.atan2(dy, dx) / RAD, g = Math.min(1, l / tam); if (dx < 0 && Math.abs(a) > 100) g = 0; ger(g, g > .04 ? MV.kis(a, -25, 82) : S.aci); }
  function birak(e) { if (e.pointerId !== pid) return; pid = null; if (S.tut) sal(); }
  function iptal(e) { if (e.pointerId !== undefined && e.pointerId !== pid) return; pid = null; if (S.tut) { S.tut = false; S.guc = 0; geri(); MV.olay('vazgecti', {}); } }
  function sal() { S.tut = false; if (S.guc < EK) { S.guc = 0; geri(); MV.olay('vazgecti', {}); return; } S.acik = false; son.x = S.kese.x; son.y = S.kese.y; if (S.at) S.at(S.aci, S.guc); }
  function tus(e) { if (!S.acik || MV.durum.mod !== 'oyun') return; const k = e.key; if (k === ' ' || k === 'Enter') { if (S.guc >= EK) sal(); return; } if (!/^Arrow/.test(k)) return; S.tut = true; ger(MV.kis((S.guc || .6) + (k === 'ArrowLeft' ? .04 : k === 'ArrowRight' ? -.04 : 0), .16, 1), MV.kis(S.aci + (k === 'ArrowDown' ? 2 : k === 'ArrowUp' ? -2 : 0), -25, 82)); e.preventDefault(); }
  const veri = { x: 0, y: 3, guc: 0, aci: 0 };
  function yer(g, a, c) { c.x = -Math.cos(a * RAD) * g * BOYU; c.y = Math.max(1.02, 3 - Math.sin(a * RAD) * g * BOYU); return c; }
  function ger(g, a) { S.guc = g; S.aci = a; yer(g, a, S.kese); veri.x = S.kese.x; veri.y = S.kese.y; veri.guc = g; veri.aci = a; MV.olay('cek', veri); }
  function geri() { S.donus = 1; }
  S.ger = (g, a) => { S.tut = true; ger(g, a); }; S.sal = sal; S.yer = yer; S.vurus = () => { S.kese.x = son.x; S.kese.y = son.y; S.fir = 0; };
  S.bosalt = () => { S.guc = 0; S.kese.x = 0; S.kese.y = 3; S.fir = undefined; S.donus = 0; S.tut = false; pid = null; };
  /* ---------- çizim ---------- */
  const a = V(0, 0, 0), b = V(0, 0, 0), y = V(0, 1, 0);
  function ciz(dt = 0) {
    if (S.donus) { const k = Math.exp(-14 * dt); S.kese.x *= k; S.kese.y = 3 + (S.kese.y - 3) * k; if (Math.abs(S.kese.x) + Math.abs(S.kese.y - 3) < .01) { S.donus = 0; } }
    if (S.fir !== undefined) { // bırakılınca lastik öne fırlar, titreyerek durur
      S.fir += dt; const t = S.fir, k = Math.min(1, t / .055); if (k < 1) { S.kese.x = son.x * (1 - k); S.kese.y = 3 + (son.y - 3) * (1 - k); } else { const q = Math.exp(-(t - .055) * 5.5) * Math.cos((t - .055) * 38); const l = Math.hypot(son.x, son.y - 3) || 1; S.kese.x = -son.x / l * .55 * q; S.kese.y = 2.92 - (son.y - 3) / l * .55 * q; if (t > 1.2) S.fir = undefined; }
    }
    const bos = !S.dolu, X = S.kese.x, Y = S.kese.y, ac = S.guc > .02 ? S.aci * RAD : .35, ge = Math.hypot(X, Y - 3), r = bos ? .34 : 1; cep.position.set(X, Y, 0); cep.rotation.z = ac; cep.scale.set(r, bos ? .45 : 1, 1);
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; a.copy(UC[i]); b.set(X + (-Math.cos(ac) * .34 - Math.sin(ac) * .96 * s) * r, Y + (-Math.sin(ac) * .34 + Math.cos(ac) * .96 * s * (bos ? .45 : 1)) * r, i ? .34 : -.28); b.sub(a); const l = b.length(), kal = .15 - Math.min(.06, ge * .024), o = bant[i]; o.position.copy(a); o.quaternion.setFromUnitVectors(y, b.divideScalar(l)); o.scale.set(kal, l, kal * .8); }
  }
  MV.ekle({ ad: 'sapan', sira: 55, kur, guncelle(dt) { ciz(dt); } });
})();
