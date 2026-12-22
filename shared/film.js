/* Film-style look (Week 3): Akoo's sculpted model plus the cafe's props, materials and light.
 * The model is baked in shared/film/akoo.bin (see tools/film/sculpt.js). Used by cafeScene in shared/kit.js. */
(function () {
  'use strict';
  const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lin = h => new T.Color(h).convertSRGBToLinear(); // colours are mixed in linear light here, unlike the painted scenes
  let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return (a == null ? 0 : a) + (seed / 2147483647) * ((b == null ? 1 : b) - (a || 0)); };
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const paint = (w, h, draw) => { const t = new T.CanvasTexture(canvas(w, h, draw)); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
  const phys = o => new T.MeshPhysicalMaterial(o);
  const mesh = (geo, mat, par) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; if (par) par.add(m); return m; };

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
  function eyeTex() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), C = S / 2;
    g.fillStyle = '#efe9dc'; g.fillRect(0, 0, S, S);
    const R = 236, gr = g.createRadialGradient(C, C, 90, C, C, R); gr.addColorStop(0, '#a8701e'); gr.addColorStop(0.45, '#e6b548'); gr.addColorStop(0.8, '#f8dd86'); gr.addColorStop(0.93, '#9a5a18'); gr.addColorStop(1, '#2a1709'); g.fillStyle = gr; g.beginPath(); g.arc(C, C, R, 0, 7); g.fill();
    for (let i = 0; i < 420; i++) { const a = rnd(0, 6.283), r0 = rnd(130, 160), r1 = rnd(175, 226), l = rnd() < 0.55; g.strokeStyle = l ? `rgba(255,232,150,${rnd(0.1, 0.5)})` : `rgba(110,54,10,${rnd(0.1, 0.45)})`; g.lineWidth = rnd(0.7, 2.6); g.beginPath(); g.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0); g.lineTo(C + Math.cos(a + rnd(-0.05, 0.05)) * r1, C + Math.sin(a + rnd(-0.05, 0.05)) * r1); g.stroke(); }
    g.filter = 'blur(3px)'; g.fillStyle = '#080506'; g.beginPath(); g.arc(C, C, 150, 0, 7); g.fill(); g.filter = 'none';
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }


  // ---- the baked model ----
  const HERE = document.currentScript ? document.currentScript.src : ''; let bin = null;
  const load = () => bin || (bin = fetch(new URL('film/akoo.bin', HERE)).then(r => { if (!r.ok) throw new Error('akoo.bin ' + r.status); return r.arrayBuffer(); }).catch(e => { bin = null; throw e; }));
  function unpack(buf, mats, share) {
    const len = new DataView(buf).getUint32(0, true), nodes = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), D = 4 + len, by = {}, all = [];
    const geos = { small: featherGeo({ seg: 3, soft: 0.6 }), fine: featherGeo({ seg: 2, cup: 0.05, bend: 0.14, soft: 0.88 }), long: featherGeo({ seg: 6, cup: 0.1, bend: 0.04 }) }; geos.down = geos.fine;
    const M = new T.Matrix4(), p = V(), q = new T.Quaternion(), s = V(), c = new T.Color();
    nodes.forEach(n => {
      let o;
      if (n.f) { const a = new Int16Array(buf, D + n.f.o, n.f.c * 12), cut = n.f.kind === 'long' ? 1 : share, N = Math.round(n.f.c * cut), wide = Math.sqrt(1 / cut), k = 1.2 / 32767; o = new T.InstancedMesh(geos[n.f.kind], mats[n.f.kind], N);
        for (let i = 0; i < N; i++) { const j = i * 12, r = n.f.R / 32767; p.set(a[j] * r, a[j + 1] * r, a[j + 2] * r); q.set(a[j + 3] * k, a[j + 4] * k, a[j + 5] * k, a[j + 6] * k).normalize(); s.set(a[j + 7] * k * wide, a[j + 8] * k * mix(1, wide, 0.4), a[j + 7] * k); o.setMatrixAt(i, M.compose(p, q, s)); o.setColorAt(i, c.setRGB(a[j + 9] * k, a[j + 10] * k, a[j + 11] * k)); }
        o.castShadow = n.f.kind === 'long'; o.receiveShadow = true; o.frustumCulled = false; }
      else if (n.m) { const m = n.m, G = new T.BufferGeometry(), P = new Int16Array(buf, D + m.pos, m.c * 3), F = new Float32Array(m.c * 3); for (let i = 0; i < F.length; i++) F[i] = P[i] / 32767 * m.R; G.setAttribute('position', new T.BufferAttribute(F, 3)); G.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, D + m.nor, m.c * 3), 3, true));
        if (m.col != null) { const U = new Uint8Array(buf, D + m.col, m.c * 3), C = new Float32Array(m.c * 3); for (let i = 0; i < C.length; i++) { const v = U[i] / 255; C[i] = v * v; } G.setAttribute('color', new T.BufferAttribute(C, 3)); }
        G.setIndex(new T.BufferAttribute(m.big ? new Uint32Array(buf, D + m.idx, m.ic) : new Uint16Array(buf, D + m.idx, m.ic), 1)); o = mesh(G, mats[m.mat]); }
      else o = new T.Group();
      o.position.fromArray(n.t); if (n.n) by[n.n] = o; all.push(o); if (n.p >= 0) all[n.p].add(o);
    });
    return by;
  }

  // Akoo, ready to act: named joints, plus lids(open) and gaze(x, y)
  function akoo(buf, o) {
    seed = 7; const feather = (tx, rough) => new T.MeshStandardMaterial({ map: featherTex(tx), roughness: rough, side: T.DoubleSide, alphaTest: 0.35, alphaToCoverage: true });
    const mats = { skin: phys({ vertexColors: true, roughness: 0.82 }), horn: phys({ color: lin('#24262c'), roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.28 }), crust: phys({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
      small: feather({ rim: 0.75, root: 0.8, base: 176 }, 0.88), fine: feather({ rim: 0.3, root: 0.6, shaft: 0.1, splits: 12, base: 190, point: 0.95 }, 0.95), down: feather({ base: 236, rim: 0, root: 0.18, shaft: 0, splits: 12 }, 1), long: feather({ rim: 0.3, root: 0.55, splits: 4, base: 200, point: 0.8 }, 0.6) };
    const by = unpack(buf, mats, o.lite ? 0.5 : 0.8), head = by.head, jaw = by.jaw, ER = 0.142, E = [1, -1].map(s => V(0.222 * s, 0.325, 0.285)), P = phys, add = (par, geo, m) => mesh(geo, m, par);
    const tongue = add(jaw, new T.SphereGeometry(0.055, 18, 12), P({ color: lin('#8d5a5c'), roughness: 0.4, clearcoat: 0.5 })); tongue.scale.set(0.9, 0.5, 1.7); tongue.position.set(0, 0.035, 0.08);
    // eyes: a painted iris under a clear wet coat; lids are part-shells that turn over the ball
    const et = eyeTex(), white = P({ map: et, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.25 }), lidM = P({ color: lin('#c9cdce'), roughness: 0.75, side: T.DoubleSide }), rimM = P({ color: lin('#3a3234'), roughness: 0.5 });
    const eyes = E.map((e, i) => {
      const s = i ? -1 : 1, sock = new T.Group(), ballG = new T.Group(); sock.position.copy(e); sock.rotation.y = 0.34 * s; head.add(sock); sock.add(ballG);
      const cap = new T.SphereGeometry(ER, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.42), uv = cap.attributes.uv, pa = cap.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, 0.5 + pa.getX(k) / ER * 0.52, 0.5 + pa.getZ(k) / ER * -0.52); cap.rotateX(Math.PI / 2);
      add(ballG, cap, white); const back = add(ballG, new T.SphereGeometry(ER * 0.99, 24, 16), rimM); back.castShadow = false;
      const lid = (r, up) => { const h = new T.Group(), q = add(h, new T.SphereGeometry(r, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), lidM), edge = add(h, new T.TorusGeometry(r, 0.0048, 8, 48), rimM); edge.rotation.x = Math.PI / 2; if (!up) h.scale.y = -1; sock.add(h); return h; };
      return { s, sock, ball: ballG, up: lid(ER + 0.013, true), low: lid(ER + 0.01, false) };
    });
    // open: 0 shut, 1 wide. smile lifts the lower lid
    const lids = (open, smile) => eyes.forEach(q => { q.up.rotation.x = mix(0.12, -0.92, open); q.low.rotation.x = mix(-0.12, 0.8, clamp(open - (smile || 0) * 0.6, 0, 1)); });
    return { g: by.g, foot: by.foot, bod: by.bod, head, jaw, tail: by.tail, lids, eyes, FY: 0.78, croissant: by.croissant, featherMat: mats.fine, featherGeo: featherGeo({ seg: 5, soft: 0.4 }),
      gaze(x, y) { eyes.forEach(e => { e.ball.rotation.y = -0.25 * e.s + clamp(x, -1, 1) * 0.36; e.ball.rotation.x = clamp(y, -1, 1) * -0.26; }); },
      brows: [by.brow0, by.brow1], wings: [0, 1].map(i => ({ s: i ? -1 : 1, w: by['wing' + i], tip: by['tip' + i] })), toes: [by.toe0, by.toe1] };
  }

  // an evening room to reflect and be lit by: a big warm window, a cool sky, a few lamps
  function room(renderer, dark) {
    const s = new T.Scene(), box = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: lin(dark ? '#2a3a63' : '#a9c4d8').multiplyScalar(dark ? 0.5 : 0.5) }, b: { value: lin(dark ? '#4a2c2a' : '#c98a58').multiplyScalar(dark ? 0.42 : 0.3) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.35,.5,p.y)),1.);\n#include <encodings_fragment>\n}' })));
    box(7, 5, -7, 5.5, 6, '#ffe2b8', dark ? 3 : 4.6); box(3, 8, 9, 3, -4, dark ? '#7fa0ff' : '#ffd2a0', dark ? 5 : 3.6); box(5, 2, 3, 8, 3, '#fff4e4', 2.5); box(12, 4, 0, -7, 3, '#7a4a2a', 0.8);
    const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); s.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return rt;
  }

  // ---- textures ----
  const wood = (base, dark, light, n) => { const t = paint(1024, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < (n || 420); i++) { const y = rnd(-20, H + 20), a = rnd(-14, 14); g.globalAlpha = rnd(0.05, 0.32); g.strokeStyle = rnd() < 0.55 ? dark : light; g.lineWidth = rnd(0.6, 4.5); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + a, W * 0.7, y - a, W, y); g.stroke(); } g.globalAlpha = 0.35; for (let i = 0; i < 700; i++) { g.fillStyle = dark; g.fillRect(rnd(0, W), rnd(0, H), rnd(6, 30), 0.8); } g.globalAlpha = 1; }); t.wrapS = T.RepeatWrapping; t.wrapT = T.MirroredRepeatWrapping; return t; };
  // the street outside, far out of focus: gables, the tower, the sun or moon, lit windows as soft discs
  const street = (dark, small) => paint(small ? 900 : 1400, small ? 640 : 1000, (g, W, H) => {
    g.scale(W / 1400, H / 1000); seed = 23; const s = g.createLinearGradient(0, 0, 0, 800); (dark ? ['#0d1730', '#27325c', '#7a4a63', '#c9744f'] : ['#6fa6c0', '#b9cfc6', '#f6d79f', '#f0a866']).forEach((k, i) => s.addColorStop(i / 3, k)); g.fillStyle = s; g.fillRect(0, 0, 1400, 1000);
    const sun = g.createRadialGradient(930, 430, 0, 930, 430, 420); sun.addColorStop(0, dark ? 'rgba(255,236,200,.9)' : 'rgba(255,250,226,1)'); sun.addColorStop(dark ? 0.12 : 0.2, dark ? 'rgba(255,214,160,.32)' : 'rgba(255,232,170,.75)'); sun.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sun; g.fillRect(0, 0, 1400, 1000);
    const f = b => { g.filter = `blur(${b * W / 1400}px)`; };
    f(7); const roofs = (col, base, hs, w) => { g.fillStyle = col; hs.forEach((h, i) => { const x = i * w - 20; g.fillRect(x, base - h, w + 2, 1000); if (i % 2) { g.beginPath(); g.moveTo(x - 6, base - h + 2); g.lineTo(x + w / 2, base - h - 46); g.lineTo(x + w + 6, base - h + 2); g.fill(); } }); };
    roofs(dark ? '#3a3f66' : '#c3b9a0', 640, [70, 120, 60, 95, 140, 70, 110, 90, 55, 130, 85, 115], 122);
    f(4); g.fillStyle = dark ? '#343a62' : '#9fa08f'; g.fillRect(560, 300, 9, 340); g.beginPath(); g.arc(564, 372, 25, 0, 7); g.fill(); g.fillRect(562, 240, 5, 80);
    f(6); roofs(dark ? '#20294a' : '#8d9a90', 735, [80, 50, 120, 70, 100, 140, 60, 115, 70, 120], 150);
    f(4); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const r = rnd(9, 30), a = dark ? rnd(0.18, 0.62) : rnd(0.06, 0.3); g.fillStyle = `hsla(${rnd(24, 48)},95%,${rnd(56, 74)}%,${a})`; g.beginPath(); g.arc(rnd(0, 1400), rnd(590, 860), r, 0, 7); g.fill(); }
    // a string of lights across the street
    for (let i = 0; i < 17; i++) { const x = 40 + i * 84, y = 235 + Math.sin(i / 16 * Math.PI) * 95; g.fillStyle = `rgba(255,206,120,${dark ? 0.75 : 0.42})`; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  });

  // ---- shapes ----
  // a box with truly rounded edges; uv runs across the front in world units
  function round(w, h, d, r, n) {
    n = n || 5; const g = new T.BoxGeometry(w, h, d, n * 2 + 2, n * 2 + 2, n * 2 + 2), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, a = V(), c = V();
    const put = (x, H, rr) => { const k = Math.round((x / (2 * H) + 0.5) * (n * 2 + 2)), e = H - rr; if (k <= n) return -e - rr * Math.cos(k / n * Math.PI / 2) ; if (k >= n + 2) return e + rr * Math.sin((k - n - 2) / n * Math.PI / 2); return 0; };
    for (let i = 0; i < p.count; i++) { a.set(put(p.getX(i), w / 2, r), put(p.getY(i), h / 2, r), put(p.getZ(i), d / 2, r)); c.set(clamp(a.x, -w / 2 + r, w / 2 - r), clamp(a.y, -h / 2 + r, h / 2 - r), clamp(a.z, -d / 2 + r, d / 2 - r)); a.sub(c); if (a.lengthSq() < 1e-9) a.set(nn.getX(i), nn.getY(i), nn.getZ(i)); a.normalize(); nn.setXYZ(i, a.x, a.y, a.z); p.setXYZ(i, c.x + a.x * r, c.y + a.y * r, c.z + a.z * r); uv.setXY(i, p.getX(i) * 0.3, p.getY(i) * 0.5 + p.getZ(i) * 0.5); }
    return g;
  }
  const turn = (pts, seg) => new T.LatheGeometry(new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))).getPoints(pts.length * 7), seg || 48);
  const brassMat = () => phys({ color: lin('#d19a45'), metalness: 1, roughness: 0.27 });

  const INK = { subj: '#3a63b4', verb: '#c4226a', verb2: '#dd8a17', obj: '#13897b', conn: '#b9551f', neg: '#6f8a36', plain: '#8a5530', wood: '#8a5530', punct: '#d6a13e' };
  // lacquered wooden letter blocks on a brass foot
  function blocks() {
    const grain = wood('#e2e2e2', '#a4a4a4', '#f8f8f8', 260), brass = brassMat(), shade = new T.MeshBasicMaterial({ map: softBox(), color: 0x000000, transparent: true, opacity: 0.62, depthWrite: false });
    return function block(word, role, bw, o) {
      const g = new T.Group(), col = lin(INK[role] || INK.plain), body = mesh(round(bw, 0.8, 0.5, 0.115), phys({ color: col, map: grain, roughness: 0.4, clearcoat: 0.75, clearcoatRoughness: 0.16 }), g);
      const off = rnd(0, 1), uv = body.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + off);
      const foot = mesh(round(bw + 0.05, 0.075, 0.55, 0.03, 3), brass, g); foot.position.y = -0.425;
      const px = 444, W = Math.ceil((bw - 0.02) * px), tex = paint(W, Math.ceil(0.76 * px), (c, w, h) => { // painted letters pressed slightly into the lacquer
        c.font = `700 ${Math.round(0.351 * px)}px Inter, "Helvetica Neue", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = h / 2 + 4, ink = role === 'punct';
        c.fillStyle = 'rgba(0,0,0,.42)'; c.fillText(word, w / 2, y - 3); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillText(word, w / 2, y + 3); c.fillStyle = ink ? '#2a1808' : '#fff6e2'; c.fillText(word, w / 2, y); });
      const face = new T.Mesh(new T.PlaneGeometry(bw - 0.02, 0.76), phys({ map: tex, emissiveMap: tex, emissive: new T.Color(0.42, 0.4, 0.35), transparent: true, depthWrite: false, roughness: 0.55, clearcoat: 0.75, clearcoatRoughness: 0.16 })); face.position.z = 0.2515; face.receiveShadow = true; g.add(face);
      const sh = new T.Mesh(new T.PlaneGeometry(bw + 0.75, 1.25), shade); sh.rotation.x = -Math.PI / 2; sh.position.set(0.05, -0.458, -0.02); sh.renderOrder = 1; g.add(sh);
      g.userData.free = () => { body.geometry.dispose(); body.material.dispose(); foot.geometry.dispose(); face.geometry.dispose(); sh.geometry.dispose(); face.material.dispose(); tex.dispose(); };
      return g;
    };
  }

  function counter() {
    const g = new T.Group(), brass = brassMat(), L = 26, top = wood('#7d4727', '#3d1d0c', '#ae7442', 460); top.repeat.set(1, 1);
    // a plank with a rounded nose, extruded along x
    const pr = []; const zf = 1.2, zb = -1.9, y1 = -0.462, y0 = -0.80, R = 0.13; pr.push([zb, y1]); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pr.push([zf - R + Math.sin(a) * R, y1 - R + Math.cos(a) * R]); } for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pr.push([zf - R + Math.cos(a) * R, y0 + R - Math.sin(a) * R]); } pr.push([zb, y0]);
    const pos = [], uv = [], idx = []; let s = 0; pr.forEach(([z, y], i) => { if (i) s += Math.hypot(z - pr[i - 1][0], y - pr[i - 1][1]); pos.push(-L / 2, y, z, L / 2, y, z); uv.push(0, s * 0.3, L * 0.14, s * 0.3); if (i) { const a = i * 2; idx.push(a - 2, a, a - 1, a, a + 1, a - 1); } });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(idx); G.computeVertexNormals();
    const nn = G.attributes.normal; for (const i of [0, 1, 2, 3]) nn.setXYZ(i, 0, 1, 0);
    mesh(G, phys({ map: top, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2, side: T.DoubleSide }), g);
    const rail = mesh(new T.CylinderGeometry(0.045, 0.045, L, 20), brass, g); rail.rotation.z = Math.PI / 2; rail.position.set(0, -0.86, 1.1);
    const pl = new T.InstancedMesh(round(0.5, 4, 0.12, 0.045, 3), phys({ color: lin('#1f6863'), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 }), 50), M = new T.Matrix4(); for (let i = 0; i < 50; i++) pl.setMatrixAt(i, M.makeTranslation((i - 24.5) * 0.505, -2.85, 1.0)); pl.receiveShadow = true; g.add(pl);
    return g;
  }

  // striped canvas awning with a scalloped edge; flutter(t) moves the hanging part
  function awning() {
    const SW = 0.9, NX = 300, NV = 7, L = 27, x0 = -L / 2, pos = [], uv = [], idx = [], hang = [];
    for (let j = 0; j <= NV + 1; j++) for (let i = 0; i <= NX; i++) { const x = x0 + i / NX * L, sc = Math.sqrt(Math.max(0, 1 - Math.pow((((x / SW) % 1 + 1) % 1) * 2 - 1, 2))), fold = Math.sin(x / SW * Math.PI * 2) * 0.035; let y, z; if (j === 0) { y = 0.95; z = -1.5; } else if (j === 1) { y = 0; z = fold; } else { const v = (j - 1) / NV; y = -v * (0.27 + 0.27 * sc); z = fold * (1 + v * 0.8) + v * 0.03; hang.push(pos.length / 3); } pos.push(x, y, z); uv.push(x / SW / 2, j / (NV + 1)); }
    for (let j = 0; j <= NV; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(idx); G.computeVertexNormals();
    const tx = paint(256, 256, (g, W, H) => { g.fillStyle = '#c22f49'; g.fillRect(0, 0, W / 2, H); g.fillStyle = '#f7ead2'; g.fillRect(W / 2, 0, W / 2, H); for (let i = 0; i < 128; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0.0, 0.035)})`; g.fillRect(0, i * 2, W, 1); g.fillRect(i * 2, 0, 1, H); } }); tx.wrapS = T.RepeatWrapping;
    const m = mesh(G, new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: new T.Color(0.2, 0.17, 0.13), roughness: 0.92, side: T.DoubleSide })), base = Float32Array.from(pos), P = G.attributes.position;
    m.userData.flutter = t => { for (const i of hang) { const x = base[i * 3], v = -base[i * 3 + 1]; P.setZ(i, base[i * 3 + 2] + (Math.sin(t * 1.6 - x * 0.9) * 0.16 + Math.sin(t * 3.1 + x * 2.3) * 0.05) * v); } P.needsUpdate = true; };
    m.castShadow = false; return m;
  }

  const softBox = () => paint(128, 64, g => { g.filter = 'blur(7px)'; g.fillStyle = '#fff'; g.fillRect(20, 16, 88, 32); }); // soft contact shadow
  const glowTex = () => paint(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  // enamel pendant lamp, origin at the bulb; power(k) sets how brightly it burns
  function lamp(glow, base) {
    const g = new T.Group(), brass = brassMat(), dome = turn([[0.52, -0.1], [0.5, -0.08], [0.42, 0.1], [0.3, 0.27], [0.16, 0.38], [0.05, 0.4]]);
    mesh(dome, phys({ color: lin('#d07c12'), roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.08 }), g); const inner = new T.Mesh(dome, new T.MeshStandardMaterial({ color: lin('#fff3d6'), emissive: lin('#ffc368'), side: T.BackSide, roughness: 0.6 })); inner.scale.set(0.975, 0.985, 0.975); g.add(inner);
    const neck = mesh(turn([[0.12, 0.37], [0.1, 0.44], [0.06, 0.5], [0.05, 0.6], [0.0, 0.63]], 28), brass, g); neck.castShadow = false; const rim = mesh(new T.TorusGeometry(0.52, 0.014, 10, 60), brass, g); rim.rotation.x = Math.PI / 2; rim.position.y = -0.1;
    const cord = mesh(new T.CylinderGeometry(0.014, 0.014, 3.2, 10), new T.MeshStandardMaterial({ color: lin('#1d1a1c'), roughness: 0.8 }), g); cord.position.y = 2.2;
    const bulb = new T.Mesh(new T.SphereGeometry(0.115, 24, 18), new T.MeshBasicMaterial({ color: '#fff4d8' })); bulb.position.y = 0.0; g.add(bulb);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, color: lin('#ffbf66'), blending: T.AdditiveBlending, transparent: true, depthWrite: false })); halo.scale.setScalar(1.7); halo.position.y = -0.05; g.add(halo);
    const light = new T.PointLight(lin('#ffc275'), 1, 6.5, 1.6); light.position.y = -0.22; g.add(light);
    g.userData.power = k => { light.intensity = base.v * k; halo.material.opacity = clamp(base.h * k, 0, 1); inner.material.emissiveIntensity = base.e * k; };
    return g;
  }

  function cup(glow) {
    const g = new T.Group(), glaze = phys({ color: lin('#f6efe0'), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, side: T.DoubleSide }), red = phys({ color: lin('#b72c45'), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, side: T.DoubleSide });
    mesh(turn([[0.0, -0.24], [0.2, -0.24], [0.23, -0.2], [0.34, -0.06], [0.41, 0.12], [0.43, 0.27], [0.415, 0.285], [0.4, 0.26], [0.37, 0.1], [0.28, -0.1], [0.0, -0.16]]), glaze, g);
    const band = mesh(new T.TorusGeometry(0.421, 0.012, 10, 60), red, g); band.rotation.x = Math.PI / 2; band.position.y = 0.19;
    const crema = paint(256, 256, (c, W) => { const r = c.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, '#9a5a28'); r.addColorStop(0.75, '#7a401a'); r.addColorStop(1, '#3a1a0a'); c.fillStyle = r; c.fillRect(0, 0, W, W); c.filter = 'blur(2px)'; c.strokeStyle = '#ead0a2'; for (let i = 0; i < 6; i++) { c.lineWidth = 9 - i; c.beginPath(); c.moveTo(128 - 66 + i * 9, 92 + i * 14); c.quadraticCurveTo(128, 150 + i * 13, 128 + 66 - i * 9, 92 + i * 14); c.stroke(); } });
    const cof = mesh(new T.CircleGeometry(0.392, 44), phys({ map: crema, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 })); cof.rotation.x = -Math.PI / 2; const tilt = new T.Group(); tilt.position.y = 0.2; tilt.add(cof); g.add(tilt);
    mesh(turn([[0.0, -0.3], [0.3, -0.3], [0.5, -0.245], [0.7, -0.2], [0.71, -0.185], [0.68, -0.18], [0.45, -0.225], [0.0, -0.25]]), red, g);
    const h = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.38, 0.15, 0), V(0.56, 0.18, 0), V(0.62, 0.03, 0), V(0.52, -0.1, 0), V(0.32, -0.06, 0)]), 30, 0.036, 12), glaze, g); h.scale.z = 1.25; g.userData.tilt = tilt;
    return g;
  }
  function cakeStand() { return mesh(turn([[0.0, 0.0], [0.26, 0.0], [0.27, 0.02], [0.1, 0.06], [0.05, 0.14], [0.055, 0.3], [0.12, 0.38], [0.5, 0.4], [0.62, 0.43], [0.63, 0.45], [0.6, 0.45], [0.48, 0.425], [0.0, 0.42]]), phys({ color: lin('#e9efe9'), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, side: T.DoubleSide })); }
  function perch() { const g = new T.Group(), w = wood('#8a5532', '#3f2110', '#c58d58', 260), m = phys({ map: w, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 }), brass = brassMat(); w.center.set(0.5, 0.5); w.rotation = Math.PI / 2;
    const b = mesh(new T.CylinderGeometry(0.095, 0.095, 1.7, 30), m, g); b.rotation.z = Math.PI / 2; [1, -1].forEach(s => { mesh(new T.SphereGeometry(0.13, 24, 18), brass, g).position.x = 0.86 * s; });
    mesh(turn([[0.0, -1.35], [0.4, -1.35], [0.41, -1.31], [0.16, -1.25], [0.08, -1.1], [0.06, -0.7], [0.09, -0.55], [0.06, -0.4], [0.07, -0.02]], 36), brass, g); return g; }

  window.FILM = { load, akoo, room, street, blocks, counter, awning, lamp, cup, cakeStand, perch, glowTex, lin, rnd, clamp, mix, V, mesh };
})();
