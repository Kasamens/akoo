/* Akoo: sculpted models and film-style light (study for Week 3). No modelling tool or downloaded asset:
 * forms are signed-distance "clay" turned into meshes (surface nets), and the plumage is instanced feathers laid over them. */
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
  // One feather, drawn: rounded vane, slanted barbs either side of a shaft, a few splits, dark root, paler rim.
  function featherTex(o) {
    o = o || {}; const W = 128, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), top = o.point || 0.62;
    g.beginPath(); g.moveTo(64, 256); g.bezierCurveTo(30, 250, 4, 200, 5, 130); g.bezierCurveTo(6, 256 * (1 - top) - 40, 30, 6, 64, 4); g.bezierCurveTo(98, 6, 122, 256 * (1 - top) - 40, 123, 130); g.bezierCurveTo(124, 200, 98, 250, 64, 256); g.closePath(); g.save(); g.clip();
    const b0 = o.base || 205; g.fillStyle = `rgb(${b0},${b0},${b0})`; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { const y = i / 900 * 310 - 20, sd = i % 2 ? 1 : -1, b = b0 + rnd(-34, 34) | 0; g.strokeStyle = `rgba(${b},${b},${b},.75)`; g.lineWidth = rnd(0.5, 1.5); g.beginPath(); g.moveTo(64, 256 - y + 30); g.quadraticCurveTo(64 + sd * 28, 256 - y + 10, 64 + sd * 66, 256 - y - 24); g.stroke(); }
    if (o.rim) { g.filter = 'blur(7px)'; g.strokeStyle = `rgba(255,255,255,${o.rim})`; g.lineWidth = 20; g.beginPath(); g.moveTo(5, 150); g.bezierCurveTo(6, 40, 30, 6, 64, 4); g.bezierCurveTo(98, 6, 122, 40, 123, 150); g.stroke(); g.filter = 'none'; }
    const gr = g.createLinearGradient(0, 256, 0, 60); gr.addColorStop(0, `rgba(20,22,30,${o.root == null ? 0.8 : o.root})`); gr.addColorStop(0.55, 'rgba(20,22,30,.18)'); gr.addColorStop(1, 'rgba(20,22,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = `rgba(250,247,240,${o.shaft == null ? 0.35 : o.shaft})`; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 256); g.lineTo(64, 30); g.stroke(); g.restore();
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < (o.splits == null ? 5 : o.splits); i++) { const L = rnd() < 0.5, x = L ? 0 : 128, y = rnd(30, 150), w = rnd(14, 34), k = L ? 1 : -1; g.beginPath(); g.moveTo(x, y - 3); g.quadraticCurveTo(x + k * w * 0.6, y + 4, x + k * w, y + 16); g.quadraticCurveTo(x + k * w * 0.5, y + 9, x, y + 5); g.fill(); }
    // colour bleeds past the edge so mipmaps never pick up a dark fringe
    const im = g.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = d[i + 1] = d[i + 2] = b0; d[i + 3] = 0; } const out = new T.DataTexture(new Uint8Array(d.buffer.slice(0)), W, H, T.RGBAFormat); out.flipY = true; out.generateMipmaps = true; out.minFilter = T.LinearMipmapLinearFilter; out.magFilter = T.LinearFilter; out.encoding = T.sRGBEncoding; out.anisotropy = 8; out.needsUpdate = true; return out;
  }
  function featherGeo(o) { // soft: normals lean to the skin's // unit card along +Y from the root, +Z faces out; cupped across, curling in at the tip
    o = o || {}; const X = 4, Y = o.seg || 5, pos = [], uv = [], idx = [];
    for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) { const t = j / Y, u = i / X * 2 - 1; pos.push(u * 0.5, t, (o.cup == null ? 0.12 : o.cup) * (1 - u * u) - t * t * (o.bend == null ? 0.1 : o.bend)); uv.push(i / X, t); }
    for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = j * (X + 1) + i; idx.push(a, a + 1, a + X + 2, a, a + X + 2, a + X + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(idx); G.computeVertexNormals(); const nn = G.attributes.normal, w = o.soft || 0, q = V(); for (let i = 0; i < nn.count; i++) { q.fromBufferAttribute(nn, i).lerp(V(0, 0.12, 1), w).normalize(); nn.setXYZ(i, q.x, q.y, q.z); } return G;
  }
  // list: { p, n (outward), f (direction it lies), l, w, c (Color), lift }
  function plume(list, geo, mat) {
    const m = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(), x = V(), y = V(), z = V();
    list.forEach((q, i) => { y.copy(q.f).addScaledVector(q.n, -q.f.dot(q.n)).normalize().addScaledVector(q.n, q.lift == null ? 0.2 : q.lift).normalize(); x.crossVectors(y, q.n).normalize(); z.crossVectors(x, y); M.makeBasis(x.clone().multiplyScalar(q.w), y.clone().multiplyScalar(q.l), z.clone().multiplyScalar(q.w)); M.setPosition(q.p); m.setMatrixAt(i, M); m.setColorAt(i, q.c); });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
  }
  // even points on a clay surface, found by walking in from outside
  function scatter(f, c, r, n, keep) {
    const out = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), a = i * ga, d = V(Math.cos(a) * q, y, Math.sin(a) * q), p = c.clone().addScaledVector(d, r); for (let s = 0; s < 40; s++) { const e = f(p); if (e < 0.001) break; p.addScaledVector(d, -e * 0.85); } const o = { p, n: grad(f, p) }; if (keep(o)) out.push(o); }
    return out;
  }

  function eyeTex() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), C = S / 2;
    g.fillStyle = '#efe9dc'; g.fillRect(0, 0, S, S);
    const R = 236, gr = g.createRadialGradient(C, C, 90, C, C, R); gr.addColorStop(0, '#a8701e'); gr.addColorStop(0.45, '#e6b548'); gr.addColorStop(0.8, '#f8dd86'); gr.addColorStop(0.93, '#9a5a18'); gr.addColorStop(1, '#2a1709'); g.fillStyle = gr; g.beginPath(); g.arc(C, C, R, 0, 7); g.fill();
    for (let i = 0; i < 420; i++) { const a = rnd(0, 6.283), r0 = rnd(130, 160), r1 = rnd(175, 226), l = rnd() < 0.55; g.strokeStyle = l ? `rgba(255,232,150,${rnd(0.1, 0.5)})` : `rgba(110,54,10,${rnd(0.1, 0.45)})`; g.lineWidth = rnd(0.7, 2.6); g.beginPath(); g.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0); g.lineTo(C + Math.cos(a + rnd(-0.05, 0.05)) * r1, C + Math.sin(a + rnd(-0.05, 0.05)) * r1); g.stroke(); }
    g.filter = 'blur(3px)'; g.fillStyle = '#080506'; g.beginPath(); g.arc(C, C, 150, 0, 7); g.fill(); g.filter = 'none';
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }

  function akoo(o) {
    o = o || {}; const Q = o.quality || 1, cell = o.cell || 0.032; seed = 7;
    const g = new T.Group(), foot = new T.Group(), bod = new T.Group(), head = new T.Group(), jaw = new T.Group(), tail = new T.Group();
    const FY = 0.78; foot.position.y = -FY; bod.position.y = FY; foot.add(bod); g.add(foot);
    const P = k => new T.MeshPhysicalMaterial(k), skin = P({ vertexColors: true, roughness: 0.82 });
    const plumeMat = (tx, rough) => new T.MeshStandardMaterial({ map: featherTex(tx), roughness: rough, side: T.DoubleSide, alphaTest: 0.35, alphaToCoverage: true });
    const M = { small: plumeMat({ rim: 0.75, root: 0.8, base: 176 }, 0.88), fine: plumeMat({ rim: 0.3, root: 0.6, shaft: 0.1, splits: 12, base: 190, point: 0.95 }, 0.95), down: plumeMat({ base: 236, rim: 0, root: 0.18, shaft: 0, splits: 12 }, 1), long: plumeMat({ rim: 0.3, root: 0.55, splits: 4, base: 200, point: 0.8 }, 0.6) };
    const horn = P({ color: lin('#24262c'), roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.28 });
    const add = (par, geo, m) => { const q = new T.Mesh(geo, m); q.castShadow = q.receiveShadow = true; par.add(q); return q; };
    const G = { deep: lin('#4f5966'), mid: lin('#788493'), light: lin('#a9b3bd'), pale: lin('#d9dedf'), white: lin('#f3f1ea'), coal: lin('#353c47'), red: lin('#d2241c'), wine: lin('#7e0f14') };
    const tone = (a, b, t, j) => a.clone().lerp(b, clamp(t, 0, 1)).multiplyScalar(1 + rnd(-(j || 0.09), j || 0.09));

    // body
    const fb = p => smin(smin(smin(egg(p, 0, -0.2, 0.01, 0.55, 0.5, 0.49), ball(p, 0, -0.06, 0.14, 0.42), 0.25), ball(p, 0, 0.42, 0.02, 0.29), 0.5), smin(egg(p, 0.2, -0.56, 0.08, 0.17, 0.2, 0.18), egg(p, -0.2, -0.56, 0.08, 0.17, 0.2, 0.18), 0.05), 0.16);
    add(bod, sculpt(fb, [-0.72, -0.95, -0.7], [0.72, 1, 0.75], cell * 1.3, (p, n, c) => c.copy(G.mid).multiplyScalar(0.55)), skin);
    const belly = p => sstep(-0.1, 0.42, p.z) * (1 - sstep(0.1, 0.62, p.y));
    const lay = (par, list, geo, k) => { const m = plume(list, geo, M[k || 'small']); par.add(m); return m; };
    const small = featherGeo({ seg: 4, soft: 0.6 }), soft = featherGeo({ seg: 3, cup: 0.05, bend: 0.14, soft: 0.88 }), long = featherGeo({ seg: 8, cup: 0.1, bend: 0.04 });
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
    const tongue = add(jaw, new T.SphereGeometry(0.055, 18, 12), P({ color: lin('#8d5a5c'), roughness: 0.4, clearcoat: 0.5 })); tongue.scale.set(0.9, 0.5, 1.7); tongue.position.set(0, 0.035, 0.08);

    // eyes: a painted iris under a clear wet coat; lids are part-shells that turn over the ball
    const et = eyeTex(), white = P({ map: et, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.25 }), lidM = P({ color: lin('#c9cdce'), roughness: 0.75, side: T.DoubleSide }), rimM = P({ color: lin('#3a3234'), roughness: 0.5 });
    const eyes = E.map((e, i) => {
      const s = i ? -1 : 1, sock = new T.Group(), ballG = new T.Group(); sock.position.copy(e); sock.rotation.y = 0.34 * s; ballG.rotation.y = -0.25 * s; head.add(sock); sock.add(ballG);
      const cap = new T.SphereGeometry(ER, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.42), uv = cap.attributes.uv, pa = cap.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, 0.5 + pa.getX(k) / ER * 0.52, 0.5 + pa.getZ(k) / ER * -0.52); cap.rotateX(Math.PI / 2);
      add(ballG, cap, white); const back = add(ballG, new T.SphereGeometry(ER * 0.99, 24, 16), rimM); back.castShadow = false;
      const lid = (r, up) => { const h = new T.Group(), q = add(h, new T.SphereGeometry(r, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), lidM), edge = add(h, new T.TorusGeometry(r, 0.0048, 8, 48), rimM); edge.rotation.x = Math.PI / 2; if (!up) h.scale.y = -1; sock.add(h); return h; };
      return { s, sock, ball: ballG, up: lid(ER + 0.013, true), low: lid(ER + 0.01, false) };
    });
    // open: 0 shut, 1 wide. smile lifts the lower lid
    const lids = (open, smile) => eyes.forEach(q => { q.up.rotation.x = mix(0.12, -0.92, open); q.low.rotation.x = mix(-0.12, 0.8, clamp(open - (smile || 0) * 0.6, 0, 1)); });
    lids(0.9, 0);
    // brow tufts
    const brows = eyes.map(({ s }) => { const b = new T.Group(); head.add(b); const L = []; for (let i = 0; i < 60; i++) { const t = i / 59, a = mix(0.62, 2.1, t), k = Math.sin(Math.PI * clamp(t, 0.05, 0.95)), d = V((0.205 + Math.cos(a) * 0.185) * s, 0.335 + Math.sin(a) * 0.19 + rnd(-0.009, 0.009) * k, 0.8), p = d; for (let z = 0; z < 50; z++) { const e = fh(p); if (e < 0.001) break; p.z -= e * 0.8; } const n = grad(fh, p); L.push({ p: p.addScaledVector(n, 0.012), n, f: V(s * Math.sin(a), -Math.cos(a) * 0.9 + 0.25, -0.2), l: 0.05 + 0.03 * k, w: 0.02 + 0.012 * k, lift: 0.2, c: tone(G.coal, G.deep, rnd(0.4, 1)) }); } lay(b, L, soft, 'fine'); return b; });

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
    return { g, foot, bod, head, jaw, tail, tongue, eyes, lids, brows, wings, toes, FY };
  }

  // an evening room to reflect and be lit by: a big warm window, a cool sky, a few lamps
  function room(renderer, dark) {
    const s = new T.Scene(), box = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: lin(dark ? '#2a3a63' : '#a9c4d8').multiplyScalar(dark ? 0.5 : 0.75) }, b: { value: lin(dark ? '#4a2c2a' : '#c98a58').multiplyScalar(0.42) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.35,.5,p.y)),1.);\n#include <encodings_fragment>\n}' })));
    box(7, 5, -7, 5.5, 6, '#ffe2b8', dark ? 3 : 7); box(3, 8, 9, 3, -4, dark ? '#7fa0ff' : '#ffd2a0', 5); box(5, 2, 3, 8, 3, '#fff4e4', 2.5); box(12, 4, 0, -7, 3, '#7a4a2a', 0.8);
    const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); s.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return rt;
  }
  window.FILM = { akoo, room, sculpt, tube, smin, ball, egg, grad, plume, featherGeo, featherTex, scatter, lin, sstep, clamp, mix, rnd, V };
})();
