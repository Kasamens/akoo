/* Akoo's sculpt (authoring only, never loaded by the site). Forms are signed-distance "clay" turned into meshes with
 * surface nets, and the plumage is thousands of feathers laid over them. tools/film/bake.mjs runs this in a browser and
 * writes shared/film/akoo.bin, which shared/film.js loads. Change a shape here, then run: node tools/film/bake.mjs */
(function () {
  'use strict';
  const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lin = h => new T.Color(h).convertSRGBToLinear();
  let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return (a == null ? 0 : a) + (seed / 2147483647) * ((b == null ? 1 : b) - (a || 0)); };

  // ---- clay ----
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const ball = (p, x, y, z, r) => Math.hypot(p.x - x, p.y - y, p.z - z) - r;
  const egg = (p, x, y, z, a, b, c) => { const X = p.x - x, Y = p.y - y, Z = p.z - z, k0 = Math.hypot(X / a, Y / b, Z / c), k1 = Math.hypot(X / (a * a), Y / (b * b), Z / (c * c)); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
  function tube(pts, radii, flat, seg) { // a tapering sweep through pts; flat narrows it sideways
    const curve = new T.CatmullRomCurve3(pts), N = seg || 18, P = [], Q = [];
    for (let i = 0; i <= N; i++) { P.push(curve.getPoint(i / N)); const f = i / N * (radii.length - 1), a = Math.min(radii.length - 2, Math.floor(f)); Q.push(mix(radii[a], radii[a + 1], f - a)); }
    return p => { let d = 9; const x = (p.x) * (flat || 1); for (let i = 0; i < N; i++) { const a = P[i], b = P[i + 1], ax = a.x * (flat || 1), bx = b.x * (flat || 1), ux = bx - ax, uy = b.y - a.y, uz = b.z - a.z, t = clamp(((x - ax) * ux + (p.y - a.y) * uy + (p.z - a.z) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); d = Math.min(d, Math.hypot(x - ax - ux * t, p.y - a.y - uy * t, p.z - a.z - uz * t) - mix(Q[i], Q[i + 1], t)); } return d; };
  }
  const grad = (f, p, o) => { const e = 0.004, q = p.clone(); q.x = p.x + e; let a = f(q); q.x = p.x - e; const gx = a - f(q); q.x = p.x; q.y = p.y + e; a = f(q); q.y = p.y - e; const gy = a - f(q); q.y = p.y; q.z = p.z + e; a = f(q); q.z = p.z - e; return (o || V()).set(gx, gy, a - f(q)).normalize(); };
  // surface nets: one vertex per cell the surface crosses, then pulled exactly onto the surface
  function sculpt(f, lo, hi, cell, paint) {
    const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1), at = (i, j, k) => i + n[0] * (j + n[1] * k), F = new Float32Array(n[0] * n[1] * n[2]), p = V();
    for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) F[at(i, j, k)] = f(p.set(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell));
    const id = new Int32Array(F.length).fill(-1), pos = [], nor = [], col = [], idx = [], g = V(), c = new T.Color();
    const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
      let x = 0, y = 0, z = 0, m = 0;
      for (const [a, b] of ED) { const A = C[a], B = C[b], fa = F[at(i + A[0], j + A[1], k + A[2])], fb = F[at(i + B[0], j + B[1], k + B[2])]; if ((fa < 0) === (fb < 0)) continue; const t = fa / (fa - fb); x += A[0] + (B[0] - A[0]) * t; y += A[1] + (B[1] - A[1]) * t; z += A[2] + (B[2] - A[2]) * t; m++; }
      if (!m) continue;
      p.set(lo[0] + (i + x / m) * cell, lo[1] + (j + y / m) * cell, lo[2] + (k + z / m) * cell);
      for (let q = 0; q < 2; q++) { grad(f, p, g); p.addScaledVector(g, -f(p)); } grad(f, p, g);
      id[at(i, j, k)] = pos.length / 3; pos.push(p.x, p.y, p.z); nor.push(g.x, g.y, g.z);
      if (paint) { paint(p, g, c); let ao = 0; for (let s = 1; s <= 4; s++) { const d = s * 0.05; ao += clamp(d - f(g.clone().multiplyScalar(d).add(p)), 0, d) / d / s; } const o = 1 - 0.38 * ao; col.push(c.r * o, c.g * o, c.b * o); }
    }
    const quad = (a, b, c2, d, flip) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; flip ? idx.push(a, c2, b, a, d, c2) : idx.push(a, b, c2, a, c2, d); };
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
      const s = F[at(i, j, k)] < 0;
      if (s !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
      if (s !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
      if (s !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); if (paint) G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.setIndex(idx); return G;
  }

  // ---- feathers ----
  // list: { p, n (outward), f (direction it lies), l, w, c (Color), lift }
  function plume(list, kind) {
    const o = new T.Object3D(), M = new T.Matrix4(), x = V(), y = V(), z = V(), q = new T.Quaternion(), out = [];
    list.forEach(e => { y.copy(e.f).addScaledVector(e.n, -e.f.dot(e.n)).normalize().addScaledVector(e.n, e.lift == null ? 0.2 : e.lift).normalize(); x.crossVectors(y, e.n).normalize(); z.crossVectors(x, y); q.setFromRotationMatrix(M.makeBasis(x, y, z)); out.push([e.p.x, e.p.y, e.p.z, q.x, q.y, q.z, q.w, e.w, e.l, e.c.r, e.c.g, e.c.b]); });
    if (kind !== 'long') for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd(0, i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; } // shuffled, so a phone can draw just the first half
    o.userData.plume = { kind, out }; return o;
  }
  // even points on a clay surface, found by walking in from outside
  function scatter(f, c, r, n, keep) {
    const out = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), a = i * ga, d = V(Math.cos(a) * q, y, Math.sin(a) * q), p = c.clone().addScaledVector(d, r); for (let s = 0; s < 40; s++) { const e = f(p); if (e < 0.001) break; p.addScaledVector(d, -e * 0.85); } const o = { p, n: grad(f, p) }; if (keep(o)) out.push(o); }
    return out;
  }

  function akoo(o) {
    o = o || {}; const Q = o.quality || 1, cell = o.cell || 0.03; seed = 7;
    const g = new T.Group(), foot = new T.Group(), bod = new T.Group(), head = new T.Group(), jaw = new T.Group(), tail = new T.Group();
    const FY = 0.78; foot.position.y = -FY; bod.position.y = FY; foot.add(bod); g.add(foot);
    const skin = 'skin', horn = 'horn';
    const add = (par, geo, m) => { const q = new T.Mesh(geo); q.userData.mat = m; par.add(q); return q; };
    const G = { deep: lin('#4f5966'), mid: lin('#788493'), light: lin('#a9b3bd'), pale: lin('#d9dedf'), white: lin('#f3f1ea'), coal: lin('#353c47'), red: lin('#d2241c'), wine: lin('#7e0f14') };
    const tone = (a, b, t, j) => a.clone().lerp(b, clamp(t, 0, 1)).multiplyScalar(1 + rnd(-(j || 0.09), j || 0.09));

    // body
    const fb = p => smin(smin(smin(egg(p, 0, -0.2, 0.01, 0.55, 0.5, 0.49), ball(p, 0, -0.06, 0.14, 0.42), 0.25), ball(p, 0, 0.42, 0.02, 0.29), 0.5), smin(egg(p, 0.2, -0.56, 0.08, 0.17, 0.2, 0.18), egg(p, -0.2, -0.56, 0.08, 0.17, 0.2, 0.18), 0.05), 0.16);
    add(bod, sculpt(fb, [-0.72, -0.95, -0.7], [0.72, 1, 0.75], cell * 1.3, (p, n, c) => c.copy(G.mid).multiplyScalar(0.55)), skin);
    const belly = p => sstep(-0.1, 0.42, p.z) * (1 - sstep(0.1, 0.62, p.y));
    const lay = (par, list, geo, k) => { const m = plume(list, k || 'small'); par.add(m); return m; };
    const small = 0, soft = 0, long = 0;
    lay(bod, scatter(fb, V(0, 0, 0), 1.3, 2300 * Q | 0, q => q.p.y < 0.66).map(q => { const l = mix(0.125, 0.185, 1 - sstep(-0.2, 0.6, q.p.y)) * rnd(0.86, 1.14); return Object.assign(q, { f: V(q.p.x * 0.25, -1, -0.12), l, w: l * 0.76, lift: rnd(0.06, 0.18), c: tone(tone(G.deep, G.mid, 0.6 + q.n.z * 0.4, 0.02), G.pale, belly(q.p) * 0.3) }); }), small);

    // head: big soft skull, full cheeks, a bare pale mask round the eyes
    head.position.set(0, 0.5, 0.05); bod.add(head);
    const E = [1, -1].map(s => V(0.222 * s, 0.325, 0.285)), ER = 0.142;
    const fh = p => { const q = p.clone(); q.x = Math.abs(p.x);
      let d = smin(egg(q, 0, 0.31, -0.03, 0.46, 0.39, 0.44), egg(q, 0.23, 0.14, 0.12, 0.26, 0.24, 0.25), 0.22); d = smin(d, ball(q, 0, -0.06, -0.02, 0.37), 0.36); d = smin(d, egg(q, 0, 0.2, 0.34, 0.15, 0.17, 0.13), 0.14);
      const sock = -(ball(q, 0.24, 0.325, 0.37, 0.13)); d = -smin(-d, -sock * 1, 0.1) ; return d; };
    const mask = p => { const x = Math.abs(p.x); return 1 - sstep(0.8, 1.12, Math.hypot((x - 0.2) / 0.225, (p.y - 0.29) / 0.2, (p.z - 0.36) / 0.3)); };
    add(head, sculpt(fh, [-0.62, -0.42, -0.6], [0.62, 0.9, 0.7], cell, (p, n, c) => c.copy(G.mid).multiplyScalar(0.6).lerp(G.white, mask(p))), skin);
    lay(head, scatter(fh, V(0, 0.2, 0), 1.2, 5200 * Q | 0, q => q.p.y > -0.33 && mask(q.p) < 0.42 && !(q.p.z > 0.3 && Math.abs(q.p.x) < 0.13 && q.p.y < 0.37 && q.p.y > 0.06)).map(q => {
      const m = mask(q.p), face = sstep(-0.1, 0.4, q.p.z), ruff = 1 - sstep(-0.2, 0.1, q.p.y), l = mix(mix(0.13, 0.085, face), 0.21, ruff) * rnd(0.8, 1.2);
      return Object.assign(q, { f: V(q.p.x * 1.1, q.p.y > 0.4 ? 0.15 : -0.75, -1.1 + (q.p.y < 0.1 ? 0.7 : 0)), l, w: mix(0.048, 0.1, ruff) * rnd(0.85, 1.15), lift: rnd(0.04, 0.15) + ruff * 0.05, c: tone(tone(G.mid, G.light, 0.15 + face * 0.55, 0.02), G.white, m * 1.7, 0.06) }); }), soft, 'fine');
    // down on the mask: tiny, almost white
    lay(head, scatter(fh, V(0, 0.2, 0), 1.2, 3000 * Q | 0, q => { const m = mask(q.p), x = Math.abs(q.p.x); return m >= 0.3 && Math.hypot(x - 0.222, q.p.y - 0.325, q.p.z - 0.285) > ER + 0.035 && !(q.p.z > 0.4 && x < 0.13 && q.p.y < 0.35); }).map(q => { const l = 0.06 * rnd(0.8, 1.25); return Object.assign(q, { f: V(q.p.x, -0.35, -1), l, w: l * 0.5, lift: rnd(0.05, 0.2), c: tone(G.white, G.pale, rnd(0, 0.4), 0.03) }); }), soft, 'down');

    // beak: one heavy hooked sweep over a small scoop
    const fu = tube([V(0, 0.235, 0.3), V(0, 0.245, 0.42), V(0, 0.185, 0.525), V(0, 0.07, 0.56), V(0, -0.03, 0.505)], [0.14, 0.148, 0.124, 0.08, 0.012], 0.98, 70);
    const cut = p => Math.max(fu(p), -egg(p, 0, -0.005, 0.395, 0.2, 0.115, 0.115));
    const nost = p => { const x = Math.abs(p.x); return -smin(-cut(p), ball({ x, y: p.y, z: p.z }, 0.062, 0.345, 0.475, 0.015), 0.016); };
    add(head, sculpt(nost, [-0.2, -0.16, 0.16], [0.2, 0.46, 0.76], cell * 0.55), horn);
    const cere = p => egg(p, 0, 0.36, 0.395, 0.12, 0.045, 0.07); add(head, sculpt(cere, [-0.2, 0.26, 0.26], [0.2, 0.5, 0.54], cell * 0.6, (p, n, c) => c.copy(G.white)), skin);
    jaw.position.set(0, 0.075, 0.27); head.add(jaw);
    add(jaw, sculpt(tube([V(0, 0.0, 0), V(0, -0.035, 0.1), V(0, -0.015, 0.18)], [0.112, 0.098, 0.042], 1.08, 40), [-0.2, -0.2, -0.16], [0.2, 0.16, 0.3], cell * 0.55), horn);


    // brow tufts
    const brows = [1, -1].map(s => { const b = new T.Group(); head.add(b); const L = []; for (let i = 0; i < 60; i++) { const t = i / 59, a = mix(0.62, 2.1, t), k = Math.sin(Math.PI * clamp(t, 0.05, 0.95)), d = V((0.205 + Math.cos(a) * 0.185) * s, 0.335 + Math.sin(a) * 0.19 + rnd(-0.009, 0.009) * k, 0.8), p = d; for (let z = 0; z < 50; z++) { const e = fh(p); if (e < 0.001) break; p.z -= e * 0.8; } const n = grad(fh, p); L.push({ p: p.addScaledVector(n, 0.012), n, f: V(s * Math.sin(a), -Math.cos(a) * 0.9 + 0.25, -0.2), l: 0.05 + 0.03 * k, w: 0.02 + 0.012 * k, lift: 0.2, c: tone(G.coal, G.deep, rnd(0.4, 1)) }); } lay(b, L, soft, 'fine'); return b; });

    // wings: a clay blade under three tiers of feathers, long dark flights last
    const wings = [1, -1].map(s => {
      const w = new T.Group(), tip = new T.Group(); w.position.set(0.37 * s, 0.26, -0.05); bod.add(w); w.add(tip);
      const fw = p => egg(p, 0.06 * s, -0.33, -0.07, 0.13, 0.46, 0.34); add(w, sculpt(fw, [-0.22, -0.98, -0.52], [0.22, 0.24, 0.38], cell * 1.2, (p, n, c) => c.copy(G.deep).multiplyScalar(0.5)), skin);
      const on = (y, z) => { const p = V(0.5 * s, y, z); for (let k = 0; k < 40; k++) { const e = fw(p); if (e < 0.001) break; p.x -= s * e * 0.7; if (p.x * s < -0.02) { p.x = 0.03 * s; break; } } return { p, n: Math.abs(p.x) < 0.04 ? V(s, 0, 0) : grad(fw, p) }; };
      const cov = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const y = 0.1 - r * 0.062, z = -0.34 + (c + (r % 2) / 2) / 8.5 * 0.58, q = on(y, z * mix(0.75, 1, r / 8)), l = mix(0.14, 0.2, r / 8) * rnd(0.92, 1.08); cov.push(Object.assign(q, { f: V(0, -1, -0.32), l, w: l * 0.78, lift: rnd(0.14, 0.22), c: tone(G.deep, G.mid, 0.35 + (c / 9) * 0.35) })); }
      lay(w, cov, small);
      const sec = []; for (let i = 0; i < 10; i++) { const t = i / 9, q = on(-0.36 - t * 0.05, 0.2 - t * 0.5); q.p.x += s * 0.012; sec.push(Object.assign(q, { f: V(0, -1, -0.3 - t * 0.12), l: 0.4 + t * 0.06, w: 0.17, lift: 0.05 - t * 0.012, c: tone(G.coal, G.deep, 0.65 - t * 0.25, 0.05) })); } lay(w, sec, long, 'long');
      const pri = []; for (let i = 0; i < 8; i++) { const t = i / 7; pri.push({ p: V(0.045 * s - s * t * 0.02, -0.5 - t * 0.03, 0.02 - t * 0.27), n: V(s, 0, 0.05), f: V(-0.12 * s, -1, -0.34 - t * 0.12), l: 0.56 + t * 0.06, w: 0.15, lift: 0.0, c: tone(G.coal, G.deep, 0.22 - t * 0.16, 0.05) }); } lay(tip, pri, long, 'long');
      return { s, w, tip };
    });

    // tail: a fan of scarlet
    tail.position.set(0, -0.5, -0.32); bod.add(tail);
    const tl = []; for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1; tl.push({ p: V(u * 0.13, 0, -0.03 * (1 - Math.abs(u))), n: V(u * 0.35, 0.15, -1).normalize(), f: V(u * 0.3, -1, -0.22), l: 1.0 - Math.abs(u) * 0.16, w: 0.21, lift: 0.0, c: tone(G.red, G.wine, Math.abs(u) * 0.35, 0.07) }); }
    lay(tail, tl.sort((a, b) => Math.abs(b.p.x) - Math.abs(a.p.x)), long, 'long');
    const tu = []; for (let i = 0; i < 12; i++) { const u = (i % 6) / 5 * 2 - 1; tu.push({ p: V(u * 0.12, 0.08 - (i / 6 | 0) * 0.09, 0.0), n: V(u * 0.4, 0.2, -1).normalize(), f: V(u * 0.2, -1, -0.3), l: 0.22, w: 0.17, lift: 0.1, c: tone(G.mid, G.light, 0.4) }); } lay(tail, tu, small);

    // feet: two scaled toes over the front of the perch, dark claws. The perch runs along x at y = -FY - 0.07.
    const toes = [1, -1].map(s => {
      const h = new T.Group(); h.position.set(0.19 * s, -FY, 0.05); g.add(h);
      const A = [-1, 1].map(k => tube([V(0, 0.07, -0.02), V(k * 0.035, 0.045, 0.09), V(k * 0.06, -0.02, 0.165), V(k * 0.066, -0.1, 0.165)], [0.05, 0.043, 0.038, 0.03])), B = [-1, 1].map(k => tube([V(k * 0.066, -0.095, 0.17), V(k * 0.068, -0.14, 0.16), V(k * 0.068, -0.165, 0.125)], [0.026, 0.018, 0.004]));
      add(h, sculpt(p => smin(A[0](p), A[1](p), 0.03) + Math.sin((p.y - p.z) * 150) * 0.0016, [-0.16, -0.18, -0.12], [0.16, 0.16, 0.26], cell * 0.5, (p, n, c) => c.copy(lin('#8b8a8c'))), skin);
      add(h, sculpt(p => Math.min(B[0](p), B[1](p)), [-0.14, -0.24, 0.06], [0.14, -0.04, 0.24], cell * 0.32), horn); return h;
    });
    const name = (o, n) => { o.name = n; }; name(g, 'g'); name(foot, 'foot'); name(bod, 'bod'); name(head, 'head'); name(jaw, 'jaw'); name(tail, 'tail');
    brows.forEach((o, i) => name(o, 'brow' + i)); wings.forEach((o, i) => { name(o.w, 'wing' + i); name(o.tip, 'tip' + i); }); toes.forEach((o, i) => name(o, 'toe' + i));
    return g;
  }

  // a butter croissant for the counter: plump rolled segments along a crescent
  function croissant() {
    const g = new T.Group(); g.name = 'croissant'; seed = 11; const seg = [], N = 9;
    for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, a = u * 1.25; seg.push([Math.sin(a) * 0.36, 0.02 + (1 - u * u) * 0.03, 0.36 - Math.cos(a) * 0.36, mix(0.05, 0.145, Math.pow(1 - u * u, 0.6)), a]); }
    const f = p => { let d = 9; for (const [x, y, z, r, a] of seg) { const c = Math.cos(a), s = Math.sin(a), X = (p.x - x) * c + (p.z - z) * s, Z = -(p.x - x) * s + (p.z - z) * c; d = smin(d, egg(V(X, p.y - y, Z), 0, 0, 0, 0.075, r, r * 1.05), 0.018); } return d; };
    const q = new T.Mesh(sculpt(f, [-0.6, -0.2, -0.24], [0.6, 0.26, 0.5], 0.017, (p, n, c) => { let k = 9; for (const e of seg) k = Math.min(k, Math.hypot(p.x - e[0], p.z - e[2])); const crest = 1 - sstep(0.02, 0.09, k); c.copy(lin('#e2a24c')).lerp(lin('#8f4513'), clamp(crest * 0.55 + n.y * 0.45 + rnd(-0.08, 0.08), 0, 1)).lerp(lin('#f3d29a'), sstep(0.2, -0.7, n.y) * 0.7); }));
    q.userData.mat = 'crust'; g.add(q); return g;
  }

  // everything as one buffer: [u32 json length][json][data]. Positions 16-bit, normals and colours 8-bit.
  function pack(roots) {
    const nodes = [], bufs = []; let off = 0;
    const put = a => { const o = off, b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); bufs.push(b); off += b.length; const pad = (4 - off % 4) % 4; if (pad) { bufs.push(new Uint8Array(pad)); off += pad; } return o; };
    const walk = (o, parent) => {
      const n = { n: o.name || undefined, p: parent, t: o.position.toArray().map(v => +v.toFixed(4)) }, id = nodes.push(n) - 1;
      if (o.userData.plume) { const { kind, out } = o.userData.plume, a = new Int16Array(out.length * 12); let R = 0; out.forEach(e => { for (let k = 0; k < 3; k++) R = Math.max(R, Math.abs(e[k])); }); out.forEach((e, i) => e.forEach((v, k) => { a[i * 12 + k] = Math.round(k < 3 ? v / R * 32767 : clamp(v, -1.2, 1.2) / 1.2 * 32767); })); n.f = { kind, c: out.length, R: +R.toFixed(5), o: put(a) }; }
      if (o.isMesh) { const A = o.geometry.attributes, c = A.position.count; o.geometry.computeBoundingSphere(); let R = 0; for (const v of A.position.array) R = Math.max(R, Math.abs(v)); const I = o.geometry.index.array;
        n.m = { mat: o.userData.mat, c, R: +R.toFixed(5), pos: put(Int16Array.from(A.position.array, v => Math.round(v / R * 32767))), nor: put(Int8Array.from(A.normal.array, v => Math.round(v * 127))), col: A.color ? put(Uint8Array.from(A.color.array, v => Math.round(Math.sqrt(clamp(v, 0, 1)) * 255))) : undefined, ic: I.length, big: c > 65535, idx: put(c > 65535 ? Uint32Array.from(I) : Uint16Array.from(I)) }; }
      o.children.forEach(k => walk(k, id));
    };
    roots.forEach(r => walk(r, -1));
    let js = JSON.stringify(nodes); while (js.length % 4) js += ' '; const out = new Uint8Array(4 + js.length + off); new DataView(out.buffer).setUint32(0, js.length, true); for (let i = 0; i < js.length; i++) out[4 + i] = js.charCodeAt(i); let w = 4 + js.length; bufs.forEach(b => { out.set(b, w); w += b.length; }); return out;
  }
  const named = (n, o, x, y, z, par) => { o.name = n; o.position.set(x || 0, y || 0, z || 0); if (par) par.add(o); return o; };
  const clay = (geo, par) => { const m = new T.Mesh(geo, null); m.userData.mat = 'skin'; if (par) par.add(m); return m; };

  // a ginger tabby, walking along +x, paws at y = 0
  function cat() {
    seed = 11; const g = named('cat', new T.Group()), body = named('catBody', new T.Group(), 0, 0, 0, g), C = { o: lin('#e08a3c'), s: lin('#a8521c'), c: lin('#f8e6c8'), p: lin('#e79a90') };
    const stripes = (p, n, k) => sstep(0.35, 0.75, Math.sin(p.x * 21 + Math.sin(p.z * 9) * 0.9 + (k || 0))) * sstep(-0.35, 0.25, n.y);
    const legs = [[0.29, 0.13], [0.27, -0.13], [-0.3, 0.14], [-0.27, -0.14]].map(([x, z]) => tube([V(x, 0.4, z * 0.9), V(x + (x > 0 ? 0.01 : -0.03), 0.22, z), V(x + 0.01, 0.07, z)], [0.12, 0.085, 0.075]));
    const fb = p => { let d = smin(egg(p, -0.02, 0.46, 0, 0.42, 0.23, 0.22), egg(p, 0.27, 0.5, 0, 0.21, 0.25, 0.2), 0.14); d = smin(d, egg(p, -0.28, 0.45, 0, 0.23, 0.26, 0.235), 0.14); legs.forEach((l, i) => { d = smin(d, l(p), 0.07); }); [[0.33, 0.13], [0.31, -0.13], [-0.26, 0.14], [-0.23, -0.14]].forEach(([x, z]) => { d = smin(d, egg(p, x, 0.055, z, 0.105, 0.06, 0.08), 0.03); }); return smin(d, egg(p, 0.42, 0.66, 0, 0.14, 0.17, 0.15), 0.12); };
    const coat = (p, n, c) => { c.copy(C.o).lerp(C.s, stripes(p, n) * 0.85); c.lerp(C.c, Math.max(sstep(0.12, 0.05, p.y), sstep(-0.25, -0.7, n.y) * 0.8, sstep(0.3, 0.42, p.x) * sstep(0.62, 0.5, p.y) * sstep(0.14, 0.05, Math.abs(p.z)))); };
    clay(sculpt(fb, [-0.62, -0.03, -0.36], [0.68, 0.92, 0.36], 0.028, coat), body);
    const fur = (f, ctr, rad, n, paint, l, w, flow, keep) => plume(scatter(f, ctr, rad, n, keep || (() => true)).map(q => { const c = new T.Color(); paint(q.p, q.n, c); const j = rnd(0.86, 1.14); c.r *= j; c.g *= j; c.b *= j; return { p: q.p, n: q.n, f: flow(q), l: l * rnd(0.8, 1.25), w, c, lift: 0.3 }; }), 'fine');
    body.add(fur(fb, V(0, 0.42, 0), 0.9, 3000, coat, 0.075, 0.03, () => V(-1, -0.25, 0), q => q.p.y > 0.12));
    const h = named('catHead', new T.Group(), 0.5, 0.82, 0, g), ears = [1, -1].map(k => tube([V(-0.03, 0.1, 0.15 * k), V(-0.02, 0.24, 0.185 * k), V(-0.03, 0.37, 0.2 * k)], [0.125, 0.075, 0.012]));
    const fh = p => { let d = smin(egg(p, 0, 0, 0, 0.24, 0.235, 0.285), egg(p, 0.09, -0.08, 0.1, 0.13, 0.11, 0.13), 0.08); d = smin(d, egg(p, 0.09, -0.08, -0.1, 0.13, 0.11, 0.13), 0.08); d = smin(d, egg(p, 0.2, -0.075, 0.045, 0.085, 0.065, 0.07), 0.05); d = smin(d, egg(p, 0.2, -0.075, -0.045, 0.085, 0.065, 0.07), 0.05); ears.forEach(e => { d = smin(d, e(p), 0.05); }); [1, -1].forEach(k => { d = Math.max(d, -ball(p, -0.035 + 0.13, 0.29, 0.2 * k, 0.105)); d = -smin(-d, ball(p, 0.205, 0.045, 0.115 * k, 0.062), 0.03); }); return d; };
    const face = (p, n, c) => { c.copy(C.o).lerp(C.s, sstep(0.3, 0.8, Math.sin(p.z * 34 + 1.57)) * sstep(0.1, 0.18, p.y) * sstep(0.26, 0.2, p.y) * 0.85 + sstep(0.35, 0.8, Math.sin(p.y * 40)) * sstep(0.2, 0.26, Math.abs(p.z)) * 0.6); c.lerp(C.c, Math.max(sstep(0.13, 0.19, p.x) * sstep(-0.01, -0.05, p.y), sstep(-0.12, -0.18, p.y))); if (p.y > 0.16 && n.x > 0.35 && Math.abs(p.z) > 0.11) c.lerp(C.p, 0.75); };
    clay(sculpt(fh, [-0.34, -0.32, -0.42], [0.4, 0.46, 0.42], 0.022, face), h);
    h.add(fur(fh, V(0, 0, 0), 0.7, 2400, face, 0.055, 0.024, q => V(-0.5, q.p.y > 0 ? 0.5 : -0.6, Math.sign(q.p.z) * 0.8), q => q.p.x < 0.2 && q.p.y < 0.2 && Math.hypot(q.p.x - 0.2, q.p.y - 0.045, Math.abs(q.p.z) - 0.115) > 0.1));
    const t = named('catTail', new T.Group(), -0.46, 0.55, 0, g), ft = tube([V(0.06, -0.04, 0), V(-0.14, 0.05, 0), V(-0.27, 0.26, 0), V(-0.25, 0.48, 0), V(-0.14, 0.6, 0)], [0.07, 0.075, 0.075, 0.07, 0.045], 1, 26), tc = (p, n, c) => { c.copy(C.o).lerp(C.s, sstep(0.2, 0.7, Math.sin(p.y * 38)) * 0.85); c.lerp(C.c, sstep(0.52, 0.6, p.y)); };
    clay(sculpt(ft, [-0.42, -0.18, -0.14], [0.2, 0.74, 0.14], 0.024, tc), t);
    { const cv = new T.CatmullRomCurve3([V(0.0, -0.02, 0), V(-0.14, 0.05, 0), V(-0.27, 0.26, 0), V(-0.25, 0.48, 0), V(-0.14, 0.6, 0)]), L = []; for (let i = 0; i < 1100; i++) { const u = rnd(0, 1), a = rnd(0, 6.283), q = cv.getPoint(u), d = cv.getTangent(u), e = V(-d.y, d.x, 0), n = e.multiplyScalar(Math.cos(a)).add(V(0, 0, Math.sin(a))), rr = u > 0.8 ? mix(0.07, 0.045, (u - 0.8) * 5) : 0.072, p = q.clone().addScaledVector(n, rr), c = new T.Color(); tc(p, n, c); L.push({ p, n, f: d, l: rnd(0.06, 0.1), w: 0.028, c, lift: 0.35 }); } t.add(plume(L, 'fine')); }
    return g;
  }

  // a young person in a knitted jumper, facing +z, feet at y = 0
  function person() {
    seed = 5; const g = named('person', new T.Group()), C = { knit: lin('#3a63b4'), rib: lin('#27478a'), jean: lin('#2c3140'), shoe: lin('#d8912a'), sole: lin('#f4ead6'), skin: lin('#8a5233'), blush: lin('#a4553c'), lip: lin('#6e2f2a'), hair: lin('#1b1210') };
    const arms = [1, -1].map(k => tube([V(0.25 * k, 1.42, 0), V(0.42 * k, 1.24, 0.01), V(0.46 * k, 1.06, 0.13), V(0.4 * k, 0.99, 0.36)], [0.12, 0.115, 0.105, 0.088]));
    const ft = p => { let d = smin(egg(p, 0, 1.28, 0, 0.31, 0.33, 0.24), egg(p, 0, 1.0, 0.01, 0.31, 0.24, 0.255), 0.16); d = Math.max(d, 0.84 - p.y); arms.forEach(a => { d = smin(d, a(p), 0.07); }); d = smin(d, Math.hypot(Math.hypot(p.x, p.z) - 0.13, p.y - 1.6) - 0.05, 0.05); return d + Math.sin(p.x * 70) * Math.sin(p.y * 62) * 0.0028; };
    clay(sculpt(ft, [-0.64, 0.78, -0.36], [0.64, 1.72, 0.52], 0.026, (p, n, c) => { c.copy(C.knit).lerp(C.rib, Math.max(sstep(0.93, 0.89, p.y), sstep(1.55, 1.58, p.y), sstep(0.3, 0.33, p.z) * (Math.abs(p.x) > 0.3 ? 1 : 0))); const b = Math.abs(p.y - 1.27); if (Math.abs(p.x) < 0.33) c.lerp(C.sole, sstep(0.05, 0.035, b)); }), named('pTorso', new T.Group(), 0, 0, 0, g));
    const legs = [1, -1].map(k => tube([V(0.14 * k, 0.94, 0), V(0.16 * k, 0.5, 0.01), V(0.17 * k, 0.14, 0)], [0.17, 0.135, 0.12]));
    const fl = p => { let d = smin(legs[0](p), legs[1](p), 0.06); d = Math.max(d, 0.13 - p.y); [1, -1].forEach(k => { d = Math.min(d, Math.max(smin(egg(p, 0.175 * k, 0.1, 0.02, 0.12, 0.11, 0.15), egg(p, 0.185 * k, 0.085, 0.15, 0.125, 0.09, 0.15), 0.08), -p.y)); }); return d; };
    clay(sculpt(fl, [-0.4, -0.04, -0.3], [0.4, 1.02, 0.38], 0.026, (p, n, c) => { if (p.y > 0.2) c.copy(C.jean); else if (p.y < 0.045) c.copy(C.sole); else c.copy(C.shoe).lerp(C.jean, sstep(0.17, 0.2, p.y)); }), g);
    [1, -1].forEach((k, i) => { const h = named('pHand' + i, new T.Group(), 0.4 * k, 0.99, 0.42, g), th = tube([V(-0.03 * k, 0.03, 0.02), V(-0.08 * k, 0.075, 0.07)], [0.04, 0.03]); clay(sculpt(p => smin(smin(egg(p, 0, 0, 0.02, 0.075, 0.062, 0.1), egg(p, 0, -0.02, 0.09, 0.066, 0.045, 0.07), 0.04), th(p), 0.03), [-0.16, -0.14, -0.14], [0.16, 0.16, 0.22], 0.018, (p, n, c) => { c.copy(C.skin).lerp(C.blush, sstep(0, -0.05, p.y) * 0.5); }), h); });
    const h = named('pHead', new T.Group(), 0, 1.6, 0, g), nk = tube([V(0, -0.08, 0), V(0, 0.14, 0.01)], [0.115, 0.12]);
    const fh = p => { let d = smin(egg(p, 0, 0.42, 0, 0.345, 0.36, 0.325), egg(p, 0, 0.24, 0.07, 0.25, 0.19, 0.24), 0.12); [1, -1].forEach(k => { d = smin(d, egg(p, 0.17 * k, 0.27, 0.19, 0.12, 0.1, 0.1), 0.07); d = smin(d, egg(p, 0.355 * k, 0.36, -0.01, 0.045, 0.085, 0.06), 0.03); }); d = smin(d, nk(p), 0.06); d = smin(d, egg(p, 0, 0.335, 0.335, 0.055, 0.048, 0.055), 0.035); [1, -1].forEach(k => { d = -smin(-d, ball(p, 0.13 * k, 0.43, 0.318, 0.075), 0.03); }); const sm = Math.hypot(p.y - (0.195 + p.x * p.x * 2.2), (p.z - 0.31) * 0.5) - 0.012; if (Math.abs(p.x) < 0.1) d = -smin(-d, sm, 0.015); return d; };
    clay(sculpt(fh, [-0.46, -0.12, -0.42], [0.46, 0.86, 0.5], 0.024, (p, n, c) => { c.copy(C.skin); [1, -1].forEach(k => c.lerp(C.blush, sstep(0.13, 0.03, Math.hypot(p.x - 0.2 * k, p.y - 0.29, (p.z - 0.27) * 0.6)) * 0.75)); c.lerp(C.blush, sstep(0.07, 0.03, Math.hypot(p.x, p.y - 0.33, p.z - 0.38)) * 0.5); if (p.z > 0.2 && Math.abs(p.x) < 0.11) c.lerp(C.lip, sstep(0.024, 0.01, Math.abs(p.y - (0.195 + p.x * p.x * 2.2)))); }), h);
    const curl = (p, k) => Math.sin(p.x * k + Math.sin(p.y * k * 0.7)) * Math.sin(p.y * k * 1.05 + 1) * Math.sin(p.z * k + Math.sin(p.x * k * 0.6)), fr = p => { let d = smin(egg(p, 0, 0.6, -0.05, 0.44, 0.35, 0.4), egg(p, 0, 0.4, -0.16, 0.39, 0.3, 0.3), 0.1); d = -smin(-d, egg(p, 0, 0.27, 0.36, 0.33, 0.375, 0.33), 0.05); return d - curl(p, 34) * 0.022 - curl(p, 17) * 0.014; };
    clay(sculpt(fr, [-0.56, 0, -0.56], [0.56, 1.06, 0.48], 0.022, (p, n, c) => { c.copy(C.hair).multiplyScalar(1 + sstep(-0.3, 0.8, curl(p, 34)) * 1.1); }), h);
    [1, -1].forEach(k => { const b = tube([V(0.075 * k, 0.545, 0.335), V(0.135 * k, 0.572, 0.318), V(0.2 * k, 0.55, 0.272)], [0.017, 0.021, 0.011]); clay(sculpt(b, [Math.min(0.03 * k, 0.24 * k), 0.5, 0.22], [Math.max(0.03 * k, 0.24 * k), 0.62, 0.38], 0.012, (p, n, c) => c.copy(C.hair)), h); });
    return g;
  }
  window.SCULPT = { akoo: () => pack([akoo(), croissant()]), cast: () => pack([cat(), person()]) };
})();
