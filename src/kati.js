/* Katı cisim çözücü (2B, belirlenimci): sıralı itme + ısınmış başlangıç + gerçek Coulomb sürtünmesi. Kuleler gerçek ağırlıkla durur, devrilir, uyur.
   Birim = oyun birimi, y yukarı, açı radyan (sola artı). Yalnız fizik.js kullanır. Sahibi: motor. */
(function () {
  'use strict';
  const PAY = .012, IT = 14;
  function alan(V) { let A = 0, cx = 0, cy = 0; for (let i = 0; i < V.length; i++) { const p = V[i], q = V[(i + 1) % V.length], c = p[0] * q[1] - q[0] * p[1]; A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; } A /= 2; return { A, cx: cx / (6 * A), cy: cy / (6 * A) }; }
  function atalet(V) { let t = 0, b = 0; for (let i = 0; i < V.length; i++) { const p = V[i], q = V[(i + 1) % V.length], c = Math.abs(p[0] * q[1] - q[0] * p[1]); t += c * (p[0] * p[0] + p[1] * p[1] + p[0] * q[0] + p[1] * q[1] + q[0] * q[0] + q[1] * q[1]); b += c; } return t / (6 * b); }
  /* parça: {r, x, y} daire ya da {v: [[x,y]…] saat yönünün tersine} */
  class Govde {
    constructor(o) {
      this.x = o.x || 0; this.y = o.y || 0; this.a = o.a || 0; this.vx = this.vy = this.w = 0; this.bx = this.by = this.bw = 0; this.fx = this.fy = 0; this.sabit = !!o.sabit; this.sur = o.sur ?? .6; this.zip = o.zip || 0; this.hava = o.hava || 0; this.donSon = o.donSon || 0; this.grup = o.grup || 0; this.uyku = false; this.sakin = 0; this.mv = o.mv || null; this.id = 0; this.temas = 0; this.uyumaz = !!o.uyumaz;
      const yog = o.yog || 1, P = o.parca; let m = 0, cx = 0, cy = 0; const L = P.map(p => p.r ? { m: Math.PI * p.r * p.r, cx: p.x || 0, cy: p.y || 0 } : (q => ({ m: q.A, cx: q.cx, cy: q.cy }))(alan(p.v))); L.forEach(q => { m += q.m; cx += q.m * q.cx; cy += q.m * q.cy; }); cx /= m; cy /= m; this.kx = cx; this.ky = cy; // ağırlık merkezinin verilen eksene göre yeri
      let I = 0; this.r = 0; this.parca = P.map((p, i) => { if (p.r) { const x = (p.x || 0) - cx, y = (p.y || 0) - cy; I += L[i].m * (p.r * p.r / 2 + x * x + y * y); this.r = Math.max(this.r, Math.hypot(x, y) + p.r); return { r: p.r, x, y, wx: 0, wy: 0 }; }
        const v = p.v.map(q => [q[0] - cx, q[1] - cy]), n = v.length, b = v.map(q => [q[0] - (L[i].cx - cx), q[1] - (L[i].cy - cy)]); I += L[i].m * (atalet(b) + (L[i].cx - cx) ** 2 + (L[i].cy - cy) ** 2); const lv = new Float64Array(n * 2), ln = new Float64Array(n * 2); v.forEach((q, j) => { lv[j * 2] = q[0]; lv[j * 2 + 1] = q[1]; const s = v[(j + 1) % n], dx = s[0] - q[0], dy = s[1] - q[1], l = Math.hypot(dx, dy); ln[j * 2] = dy / l; ln[j * 2 + 1] = -dx / l; this.r = Math.max(this.r, Math.hypot(q[0], q[1])); }); return { n, lv, ln, v: new Float64Array(n * 2), nn: new Float64Array(n * 2) }; });
      this.m = m * yog; this.tm = this.sabit ? 0 : 1 / this.m; this.ti = this.sabit || o.donmez ? 0 : 1 / (I * yog); this.tazele();
    }
    tazele() {
      const c = this.c = Math.cos(this.a), s = this.s = Math.sin(this.a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of this.parca) { if (p.r) { p.wx = this.x + p.x * c - p.y * s; p.wy = this.y + p.x * s + p.y * c; if (p.wx - p.r < x0) x0 = p.wx - p.r; if (p.wx + p.r > x1) x1 = p.wx + p.r; if (p.wy - p.r < y0) y0 = p.wy - p.r; if (p.wy + p.r > y1) y1 = p.wy + p.r; } else for (let i = 0; i < p.n; i++) { const j = i * 2, k = j + 1, X = p.v[j] = this.x + p.lv[j] * c - p.lv[k] * s, Y = p.v[k] = this.y + p.lv[j] * s + p.lv[k] * c; p.nn[j] = p.ln[j] * c - p.ln[k] * s; p.nn[k] = p.ln[j] * s + p.ln[k] * c; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
      this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1;
    }
    yerel(x, y) { const dx = x - this.x, dy = y - this.y; return [dx * this.c + dy * this.s, -dx * this.s + dy * this.c]; }
    git(x, y, a) { this.x = x; this.y = y; if (a !== undefined) this.a = a; this.tazele(); }
    uyan() { if (this.sabit) return; this.uyku = false; this.sakin = 0; }
    hiz() { return Math.hypot(this.vx, this.vy); }
  }
  /* ---------- temas noktaları. M: {n: nokta sayısı, nx, ny (A→B), p: [{x,y,d(derinlik),id}]} ---------- */
  const M = { n: 0, nx: 0, ny: 0, p: [{ x: 0, y: 0, d: 0, id: 0 }, { x: 0, y: 0, d: 0, id: 0 }] };
  function dd(A, B) { const dx = B.wx - A.wx, dy = B.wy - A.wy, r = A.r + B.r, l2 = dx * dx + dy * dy; M.n = 0; if (l2 >= r * r) return; const l = Math.sqrt(l2) || 1e-6; M.nx = l < 1e-5 ? 0 : dx / l; M.ny = l < 1e-5 ? 1 : dy / l; const p = M.p[0]; p.x = A.wx + M.nx * A.r; p.y = A.wy + M.ny * A.r; p.d = r - l; p.id = 1; M.n = 1; }
  function cd(P, C) { // çokgen A, daire B
    M.n = 0; let en = -1e9, e = 0; const v = P.v, n = P.nn; for (let i = 0; i < P.n; i++) { const s = n[i * 2] * (C.wx - v[i * 2]) + n[i * 2 + 1] * (C.wy - v[i * 2 + 1]); if (s > C.r) return; if (s > en) { en = s; e = i; } }
    const i = e * 2, j = ((e + 1) % P.n) * 2, p = M.p[0], ax = v[i], ay = v[i + 1], bx = v[j], by = v[j + 1]; p.id = 1; if (en > 1e-6) { const u = (C.wx - ax) * (bx - ax) + (C.wy - ay) * (by - ay), w = (C.wx - bx) * (ax - bx) + (C.wy - by) * (ay - by), k = u <= 0 ? i : w <= 0 ? j : -1; if (k >= 0) { const dx = C.wx - v[k], dy = C.wy - v[k + 1], l = Math.hypot(dx, dy); if (l >= C.r) return; M.nx = dx / l; M.ny = dy / l; p.x = v[k]; p.y = v[k + 1]; p.d = C.r - l; M.n = 1; return; } }
    M.nx = n[i]; M.ny = n[i + 1]; p.x = C.wx - M.nx * C.r; p.y = C.wy - M.ny * C.r; p.d = C.r - en; M.n = 1;
  }
  const EN = { s: 0, i: 0 };
  function ayrim(A, B) { let en = -1e9, e = 0; for (let i = 0; i < A.n; i++) { const nx = A.nn[i * 2], ny = A.nn[i * 2 + 1], ax = A.v[i * 2], ay = A.v[i * 2 + 1]; let k = 1e9; for (let j = 0; j < B.n; j++) { const s = nx * (B.v[j * 2] - ax) + ny * (B.v[j * 2 + 1] - ay); if (s < k) k = s; } if (k > en) { en = k; e = i; if (en > 0) break; } } EN.s = en; EN.i = e; }
  const K = [0, 0, 0, 0], KI = [0, 0];
  function cc(A, B) {
    M.n = 0; ayrim(A, B); const sa = EN.s, ia = EN.i; if (sa > 0) return; ayrim(B, A); const sb = EN.s, ib = EN.i; if (sb > 0) return;
    const ters = sb > sa + .004, R = ters ? B : A, Q = ters ? A : B, r = ters ? ib : ia, nx = R.nn[r * 2], ny = R.nn[r * 2 + 1]; let en = 1e9, q = 0; for (let i = 0; i < Q.n; i++) { const d = nx * Q.nn[i * 2] + ny * Q.nn[i * 2 + 1]; if (d < en) { en = d; q = i; } }
    const q2 = (q + 1) % Q.n, r2 = (r + 1) % R.n, ax = R.v[r * 2], ay = R.v[r * 2 + 1], bx = R.v[r2 * 2], by = R.v[r2 * 2 + 1], tx = -ny, ty = nx; K[0] = Q.v[q * 2]; K[1] = Q.v[q * 2 + 1]; K[2] = Q.v[q2 * 2]; K[3] = Q.v[q2 * 2 + 1]; KI[0] = q * 2; KI[1] = q2 * 2;
    for (let yon = 0; yon < 2; yon++) { const s = yon ? 1 : -1, cx = yon ? bx : ax, cy = yon ? by : ay, d0 = s * ((K[0] - cx) * tx + (K[1] - cy) * ty), d1 = s * ((K[2] - cx) * tx + (K[3] - cy) * ty); if (d0 > 0 && d1 > 0) return; if (d0 > 0) { const t = d0 / (d0 - d1); K[0] += (K[2] - K[0]) * t; K[1] += (K[3] - K[1]) * t; KI[0] = 100 + yon; } else if (d1 > 0) { const t = d1 / (d1 - d0); K[2] += (K[0] - K[2]) * t; K[3] += (K[1] - K[3]) * t; KI[1] = 100 + yon; } }
    for (let i = 0; i < 2; i++) { const s = (K[i * 2] - ax) * nx + (K[i * 2 + 1] - ay) * ny; if (s <= 0) { const p = M.p[M.n++]; p.x = K[i * 2] - nx * s * .5; p.y = K[i * 2 + 1] - ny * s * .5; p.d = -s; p.id = (ters ? 1e6 : 0) + r * 1000 + KI[i] + 2; } }
    M.nx = ters ? -nx : nx; M.ny = ters ? -ny : ny;
  }
  const nok = () => ({ id: 0, x: 0, y: 0, d: 0, rax: 0, ray: 0, rbx: 0, rby: 0, jn: 0, jt: 0, jb: 0, kn: 0, kt: 0, h: 0 });
  class Alan {
    constructor(o) { this.g = o.g; this.G = []; this.bag = []; this.cift = new Map(); this.aktif = []; this.no = 0; this.carp = o.carp || null; this.sirali = []; this.zipK = 1; /* zıplama payı: uçuş bitince fizik.js azaltır */ }
    ekle(g) { g.id = ++this.no; this.G.push(g); this.sirali.push(g); return g; }
    cikar(g) { g.cikti = true; let i = this.G.indexOf(g); if (i >= 0) this.G.splice(i, 1); i = this.sirali.indexOf(g); if (i >= 0) this.sirali.splice(i, 1); this.cift.forEach((c, k) => { if (c.A === g || c.B === g) { (c.A === g ? c.B : c.A).uyan(); this.cift.delete(k); } }); }
    /* bağ: {tur:'ip'|'pim', A, B (A null = dünyaya bağlı), ax, ay, bx, by yerel uçlar, boy} */
    bagla(b) { b.jx = b.jy = b.j = 0; this.bag.push(b); return b; }
    coz(b) { const i = this.bag.indexOf(b); if (i >= 0) this.bag.splice(i, 1); if (b.A) b.A.uyan(); if (b.B) b.B.uyan(); }
    adim(dt) {
      const S = this.sirali, C = this.cift, L = this.aktif; for (const b of S) { b.temas = 0; b.bx = b.by = b.bw = 0; if (b.sabit || b.uyku) { b.fx = b.fy = 0; continue; } b.vx += b.fx * b.tm * dt; b.vy += (b.fy * b.tm - this.g) * dt; b.fx = b.fy = 0; if (b.hava) { const k = 1 / (1 + b.hava * dt); b.vx *= k; b.vy *= k; b.w *= k; } }
      for (let i = 1; i < S.length; i++) { const b = S[i]; let j = i - 1; while (j >= 0 && (S[j].x0 > b.x0 || S[j].x0 === b.x0 && S[j].id > b.id)) { S[j + 1] = S[j]; j--; } S[j + 1] = b; }
      this.kare = (this.kare | 0) + 1; L.length = 0;
      for (let i = 0; i < S.length; i++) { const a = S[i]; for (let j = i + 1; j < S.length; j++) { const b = S[j]; if (b.x0 > a.x1) break; if (b.y0 > a.y1 || a.y0 > b.y1 || (a.sabit && b.sabit) || (a.grup && a.grup === b.grup)) continue; const ua = a.sabit || a.uyku, ub = b.sabit || b.uyku; if (ua && ub) { if (!(a.sabit && a.oynar) && !(b.sabit && b.oynar)) { this.koru(a, b); continue; } } this.degdir(a, b); } }
      C.forEach((c, k) => { if (c.kare !== this.kare) C.delete(k); }); L.sort((p, q) => p.A.id - q.A.id || p.B.id - q.B.id || p.no - q.no);
      for (const c of L) { const A = c.A, B = c.B, g = 1; c.mu = A.sur < .1 || B.sur < .1 ? Math.min(A.sur, B.sur) * 1.6 : Math.sqrt(A.sur * B.sur); const e = Math.max(A.zip, B.zip) * this.zipK; let en = 0, ex = 0, ey = 0;
        for (let i = 0; i < c.n; i++) { const p = c.p[i]; p.rax = p.x - A.x; p.ray = p.y - A.y; p.rbx = p.x - B.x; p.rby = p.y - B.y; const an = p.rax * c.ny - p.ray * c.nx, bn = p.rbx * c.ny - p.rby * c.nx, at = p.rax * c.nx + p.ray * c.ny, bt = p.rbx * c.nx + p.rby * c.ny, t = A.tm + B.tm; p.kn = 1 / (t + an * an * A.ti + bn * bn * B.ti); p.kt = 1 / (t + at * at * A.ti + bt * bt * B.ti); p.jb = 0; const vn = ((B.vx - B.w * p.rby) - (A.vx - A.w * p.ray)) * c.nx + ((B.vy + B.w * p.rbx) - (A.vy + A.w * p.rax)) * c.ny; p.h = vn < -1.1 ? -e * vn : 0; if (-vn > en) { en = -vn; ex = p.x; ey = p.y; } }
        if (en > .6 && this.carp && A.mv && B.mv) this.carp(A, B, en, ex, ey, c.nx, c.ny); A.temas++; B.temas++; }
      for (const c of L) for (let i = 0; i < c.n; i++) { const p = c.p[i]; this.it(c, p, c.nx * p.jn - c.ny * p.jt, c.ny * p.jn + c.nx * p.jt); }
      for (const b of this.bag) this.bagHaz(b, dt);
      for (let k = 0; k < IT; k++) {
        for (const b of this.bag) this.bagCoz(b);
        for (const c of L) { const A = c.A, B = c.B, nx = c.nx, ny = c.ny;
          for (let i = 0; i < c.n; i++) { const p = c.p[i]; let vx = (B.vx - B.w * p.rby) - (A.vx - A.w * p.ray), vy = (B.vy + B.w * p.rbx) - (A.vy + A.w * p.rax); let j = -(-vx * ny + vy * nx) * p.kt; const en = c.mu * p.jn, e = p.jt; p.jt = Math.max(-en, Math.min(en, e + j)); j = p.jt - e; this.it(c, p, -ny * j, nx * j); }
          for (let i = 0; i < c.n; i++) { const p = c.p[i]; const vx = (B.vx - B.w * p.rby) - (A.vx - A.w * p.ray), vy = (B.vy + B.w * p.rbx) - (A.vy + A.w * p.rax); let j = (p.h - (vx * nx + vy * ny)) * p.kn; const e = p.jn; p.jn = Math.max(0, e + j); j = p.jn - e; this.it(c, p, nx * j, ny * j);
            const d = p.d - PAY; if (d > 0) { const bx = (B.bx - B.bw * p.rby) - (A.bx - A.bw * p.ray), by = (B.by + B.bw * p.rbx) - (A.by + A.bw * p.rax); let q = (Math.min(4, d * .18 / dt) - (bx * nx + by * ny)) * p.kn; const f = p.jb; p.jb = Math.max(0, f + q); q = p.jb - f; const X = nx * q, Y = ny * q; A.bx -= X * A.tm; A.by -= Y * A.tm; A.bw -= (p.rax * Y - p.ray * X) * A.ti; B.bx += X * B.tm; B.by += Y * B.tm; B.bw += (p.rbx * Y - p.rby * X) * B.ti; } } }
      }
      for (const b of S) { if (b.sabit || b.uyku) continue; if (b.donSon && b.temas) b.w *= 1 - b.donSon * dt; const h = Math.hypot(b.vx, b.vy); if (h > 60) { b.vx *= 60 / h; b.vy *= 60 / h; } b.x += (b.vx + b.bx) * dt; b.y += (b.vy + b.by) * dt; b.a += (b.w + b.bw) * dt; b.tazele(); }
      this.uyut(dt);
    }
    koru(a, b) { for (let no = 0; no < a.parca.length * b.parca.length; no++) { const c = this.cift.get(this.anahtar(a, b, no)); if (c) c.kare = this.kare; } }
    anahtar(a, b, no) { return (a.id < b.id ? a.id * 4096 + b.id : b.id * 4096 + a.id) * 16 + no; }
    degdir(p, q) {
      const A = p.id < q.id ? p : q, B = A === p ? q : p; let no = 0;
      for (const a of A.parca) for (const b of B.parca) { const k = this.anahtar(A, B, no), n = no++; if (a.r && b.r) dd(a, b); else if (b.r) cd(a, b); else if (a.r) { cd(b, a); M.nx = -M.nx; M.ny = -M.ny; } else cc(a, b); if (!M.n) continue;
        let c = this.cift.get(k); if (!c) { c = { A, B, no: n, n: 0, nx: 0, ny: 0, mu: 0, kare: 0, p: [nok(), nok()] }; this.cift.set(k, c); }
        const id0 = c.n > 0 ? c.p[0].id : 0, n0 = c.p[0].jn, t0 = c.p[0].jt, id1 = c.n > 1 ? c.p[1].id : 0, n1 = c.p[1].jn, t1 = c.p[1].jt; c.n = M.n; c.nx = M.nx; c.ny = M.ny; c.kare = this.kare; for (let i = 0; i < M.n; i++) { const s = M.p[i], d = c.p[i]; d.id = s.id; d.x = s.x; d.y = s.y; d.d = s.d; if (s.id === id0) { d.jn = n0; d.jt = t0; } else if (s.id === id1) { d.jn = n1; d.jt = t1; } else d.jn = d.jt = 0; }
        if (A.uyku) A.uyan(); if (B.uyku) B.uyan(); this.aktif.push(c); }
    }
    it(c, p, X, Y) { const A = c.A, B = c.B; A.vx -= X * A.tm; A.vy -= Y * A.tm; A.w -= (p.rax * Y - p.ray * X) * A.ti; B.vx += X * B.tm; B.vy += Y * B.tm; B.w += (p.rbx * Y - p.rby * X) * B.ti; }
    uc(g, x, y, o) { if (!g) { o[0] = x; o[1] = y; } else { o[0] = g.x + x * g.c - y * g.s; o[1] = g.y + x * g.s + y * g.c; } return o; }
    bagHaz(b, dt) {
      const A = b.A, B = b.B; if ((!A || A.uyku || A.sabit) && (!B || B.uyku || B.sabit)) { b.dur = true; return; } b.dur = false; if (A && A.uyku) A.uyan(); if (B && B.uyku) B.uyan(); const p = this.uc(A, b.ax, b.ay, b.pa || (b.pa = [0, 0])), q = this.uc(B, b.bx, b.by, b.pb || (b.pb = [0, 0])); b.rax = A ? p[0] - A.x : 0; b.ray = A ? p[1] - A.y : 0; b.rbx = q[0] - B.x; b.rby = q[1] - B.y; const mA = A ? A.tm : 0, iA = A ? A.ti : 0, dx = q[0] - p[0], dy = q[1] - p[1];
      if (b.tur === 'pim') { const k11 = mA + B.tm + iA * b.ray * b.ray + B.ti * b.rby * b.rby, k12 = -iA * b.rax * b.ray - B.ti * b.rbx * b.rby, k22 = mA + B.tm + iA * b.rax * b.rax + B.ti * b.rbx * b.rbx, d = 1 / (k11 * k22 - k12 * k12); b.i11 = k22 * d; b.i12 = -k12 * d; b.i22 = k11 * d; b.hx = dx * .2 / dt; b.hy = dy * .2 / dt; this.bagIt(b, b.jx, b.jy); }
      else { const l = Math.hypot(dx, dy) || 1e-6; b.nx = dx / l; b.ny = dy / l; const an = b.rax * b.ny - b.ray * b.nx, bn = b.rbx * b.ny - b.rby * b.nx; b.k = 1 / (mA + B.tm + an * an * iA + bn * bn * B.ti); const s = l - b.boy; b.gergin = s > -.02; b.h = s > 0 ? s * .2 / dt : s / dt; if (!b.gergin) b.j = 0; else this.bagIt(b, b.nx * b.j, b.ny * b.j); }
    }
    bagIt(b, X, Y) { const A = b.A, B = b.B; if (A) { A.vx -= X * A.tm; A.vy -= Y * A.tm; A.w -= (b.rax * Y - b.ray * X) * A.ti; } B.vx += X * B.tm; B.vy += Y * B.tm; B.w += (b.rbx * Y - b.rby * X) * B.ti; }
    bagCoz(b) {
      if (b.dur) return; const A = b.A, B = b.B; let vx = B.vx - B.w * b.rby, vy = B.vy + B.w * b.rbx; if (A) { vx -= A.vx - A.w * b.ray; vy -= A.vy + A.w * b.rax; }
      if (b.tur === 'pim') { vx = -(vx + b.hx); vy = -(vy + b.hy); const X = b.i11 * vx + b.i12 * vy, Y = b.i12 * vx + b.i22 * vy; b.jx += X; b.jy += Y; this.bagIt(b, X, Y); }
      else if (b.gergin) { let j = -(vx * b.nx + vy * b.ny + b.h) * b.k; const e = b.j; b.j = Math.min(0, e + j); j = b.j - e; this.bagIt(b, b.nx * j, b.ny * j); }
    }
    /* birbirine değen/bağlı ada birlikte uyur: destek giderse kimse havada kalmaz */
    uyut(dt) {
      const S = this.sirali; for (const b of S) { b.ada = b; if (b.sabit || b.uyku) continue; if (b.vx * b.vx + b.vy * b.vy < .004 && b.w * b.w < .003) b.sakin += dt; else b.sakin = 0; b.yavas = b.uyumaz ? 0 : b.sakin; }
      const bul = b => { while (b.ada !== b) { b.ada = b.ada.ada; b = b.ada; } return b; }, bir = (a, b) => { if (!a || !b || a.sabit || b.sabit || a.uyku || b.uyku) return; a = bul(a); b = bul(b); if (a === b) return; if (a.id > b.id) { const t = a; a = b; b = t; } b.ada = a; a.yavas = Math.min(a.yavas, b.yavas); };
      for (const c of this.aktif) bir(c.A, c.B); for (const b of this.bag) bir(b.A, b.B);
      for (const b of S) if (!b.sabit && !b.uyku && bul(b).yavas > .4) b.yat = true; for (const b of S) if (b.yat) { b.yat = false; b.uyku = true; b.vx = b.vy = b.w = 0; }
    }
  }
  MV.Kati = { Govde, Alan, degme(a, b) { let en = 0; for (const p of a.parca) for (const q of b.parca) { if (p.r && q.r) dd(p, q); else if (q.r) cd(p, q); else if (p.r) cd(q, p); else cc(p, q); for (let i = 0; i < M.n; i++) en = Math.max(en, M.p[i].d); } return en; } };
})();
