/* Film-style look (German course): Akoo's sculpted model plus the cafe's props, materials and light.
 * The model is baked in shared/film/akoo.bin (see tools/film/sculpt.js). Used by cafeScene in shared/kit.js. */
(function () {
  'use strict';
  const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lin = h => new T.Color(h).convertSRGBToLinear(); // colours are mixed in linear light here, unlike the painted scenes
  let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return (a == null ? 0 : a) + (seed / 2147483647) * ((b == null ? 1 : b) - (a || 0)); };
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const paint = (w, h, draw) => { const t = new T.CanvasTexture(canvas(w, h, draw)); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
  // draw() lands on g out of focus. Done by shrinking and growing, because Safari has no canvas filter.
  function blur(g, b, draw) {
    const W = g.canvas.width, H = g.canvas.height, m = g.getTransform(), n = Math.max(1, Math.round(Math.log2(Math.max(1.5, b * Math.abs(m.a))) - 0.1)); let c = canvas(W, H, x => { x.setTransform(m); draw(x); });
    const to = (src, w, h) => canvas(w, h, x => { x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h); }), sizes = [];
    for (let i = 0; i < n; i++) { sizes.push([c.width, c.height]); c = to(c, Math.max(2, c.width >> 1), Math.max(2, c.height >> 1)); }
    while (sizes.length) { const [w, h] = sizes.pop(); c = to(c, w, h); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
  }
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
  const HERE = document.currentScript ? document.currentScript.src : '', bins = {};
  const load = n => { n = n || 'akoo'; return bins[n] || (bins[n] = fetch(new URL(`film/${n}.bin`, HERE)).then(r => { if (!r.ok) throw new Error(n + '.bin ' + r.status); return r.arrayBuffer(); }).catch(e => { delete bins[n]; throw e; })); };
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

  // a finished eye for the cat and the person: iris colours, slit or round pupil
  function eye(r, a, b, slit) {
    const g = new T.Group(), t = paint(256, 256, c => { c.fillStyle = slit ? a : '#fbf6ec'; c.fillRect(0, 0, 256, 256); const k = slit ? 128 : 74, q = c.createRadialGradient(128, 128, k * 0.3, 128, 128, k); q.addColorStop(0, a); q.addColorStop(0.75, b); q.addColorStop(1, '#1a100a'); c.fillStyle = q; c.beginPath(); c.arc(128, 128, k, 0, 7); c.fill(); c.fillStyle = '#070506'; c.beginPath(); c.ellipse(128, 128, slit ? 44 : 38, slit ? 86 : 38, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(152, 100, slit ? 17 : 12, 0, 7); c.fill(); });
    const s = new T.SphereGeometry(r, 32, 24), uv = s.attributes.uv, p = s.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / r * 0.5, 0.5 + p.getY(i) / r * 0.5); mesh(s, phys({ map: t, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 }), g); return g;
  }
  // the cat and the person; every call makes a fresh copy (the mirror needs two)
  function extras(buf, lite) {
    const skin = rough => { const m = phys({ vertexColors: true, roughness: rough }); let e = 0; m.emissive = new T.Color(0, 0, 0); m.uniforms = { uEmit: { get value() { return e; }, set value(v) { e = v; m.emissive.set(0.95, 0.42, 0.1).multiplyScalar(v * 0.7); } } }; return m; };
    const by = unpack(buf, { skin: skin(0.8), fine: new T.MeshStandardMaterial({ map: featherTex({ rim: 0.15, root: 0.75, shaft: 0, splits: 12, base: 205, point: 0.95 }), roughness: 0.9, side: T.DoubleSide, alphaTest: 0.35, alphaToCoverage: true }) }, lite ? 0.55 : 1);
    [1, -1].forEach(k => { const e = eye(0.064, '#b7d65c', '#5c9a3c', true); e.position.set(0.178, 0.045, 0.112 * k); e.rotation.y = Math.PI / 2 - 0.42 * k; by.catHead.add(e); const q = eye(0.074, '#6b3d1c', '#3a1e0e', false); q.position.set(0.13 * k, 0.43, 0.288); q.rotation.y = 0.2 * k; by.pHead.add(q); });
    const nose = mesh(new T.SphereGeometry(0.03, 16, 12), phys({ color: lin('#d9776e'), roughness: 0.3, clearcoat: 0.8 }), by.catHead); nose.scale.set(0.7, 0.7, 1.1); nose.position.set(0.278, -0.035, 0);
    const wh = new T.MeshStandardMaterial({ color: lin('#fff6e6'), roughness: 0.6 }); [1, -1].forEach(k => [-0.12, 0.04, 0.2].forEach(a => { const w = mesh(new T.CylinderGeometry(0.0015, 0.004, 0.26, 5), wh, by.catHead); w.castShadow = false; w.geometry.translate(0, 0.13, 0); w.position.set(0.24, -0.075, 0.07 * k); w.rotation.set(k * (Math.PI / 2 - a), 0, 0.25); }));
    const own = o => { let m = null; o.traverse(x => { if (x.isMesh && x.material.vertexColors) { x.material = m = m || skin(0.75); } }); return { material: m }; };
    return { cat: by.cat, catHead: by.catHead, catTail: by.catTail, catBody: by.catBody, person: by.person, parts: { torso: own(by.pTorso), head: own(by.pHead), hands: [own(by.pHand0), own(by.pHand1)], headNode: by.pHead } };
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
  // ---- places: what lies beyond the counter, far out of focus ----
  // every painting keeps its horizon at 0.74 of its height, so any camera can line it up with the tabletop
  const SKY = { gold: ['#6fa6c0', '#b9cfc6', '#f6d79f', '#f0a866'], night: ['#0d1730', '#27325c', '#7a4a63', '#c9744f'], day: ['#5f9fc6', '#9cc6d6', '#dbe6d2', '#f3dcae'], deep: ['#0b1630', '#1d3157', '#3c5a7c', '#8a7f8c'] };
  const PLACE = {
    sky(g, d, o) {
      const s = g.createLinearGradient(0, 0, 0, 800); SKY[d ? (o && o.night) || 'night' : (o && o.day) || 'gold'].forEach((k, i) => s.addColorStop(i / 3, k)); g.fillStyle = s; g.fillRect(0, 0, 1400, 1000);
      const x = (o && o.x) || 930, y = (o && o.y) || 430, u = g.createRadialGradient(x, y, 0, x, y, 420); u.addColorStop(0, d ? 'rgba(255,236,200,.9)' : 'rgba(255,250,226,1)'); u.addColorStop(d ? 0.12 : 0.2, d ? 'rgba(255,214,160,.32)' : 'rgba(255,232,170,.75)'); u.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = u; g.fillRect(0, 0, 1400, 1000);
    },
    lights(g, d, n, y0, y1, big) { blur(g, 4, c => { for (let i = 0; i < n; i++) { const r = rnd(9, big || 30), a = d ? rnd(0.18, 0.62) : rnd(0.06, 0.3); c.fillStyle = `hsla(${rnd(24, 48)},95%,${rnd(56, 74)}%,${a})`; c.beginPath(); c.arc(rnd(0, 1400), rnd(y0, y1), r, 0, 7); c.fill(); } }); },
    roofs(g, b, col, base, hs, w) { blur(g, b, c => { c.fillStyle = col; hs.forEach((h, i) => { const x = i * w - 20; c.fillRect(x, base - h, w + 2, 1000); if (i % 2) { c.beginPath(); c.moveTo(x - 6, base - h + 2); c.lineTo(x + w / 2, base - h - 46); c.lineTo(x + w + 6, base - h + 2); c.fill(); } }); }); },
    ridge(g, b, col, y, amp, f, ph) { blur(g, b, c => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 1000); for (let x = 0; x <= 1400; x += 10) c.lineTo(x, y - amp * (0.5 + 0.5 * Math.sin(x * f + ph)) - amp * 0.4 * Math.sin(x * f * 2.7 + ph * 2)); c.lineTo(1400, 1000); c.fill(); }); },
    leaves(g, b, cols, n, y0, y1, r0, r1) { blur(g, b, c => { for (let i = 0; i < n; i++) { c.globalAlpha = rnd(0.5, 1); c.fillStyle = cols[Math.floor(rnd(0, cols.length - 0.01))]; c.beginPath(); c.ellipse(rnd(-40, 1440), rnd(y0, y1), rnd(r0, r1), rnd(r0, r1) * 0.8, rnd(0, 3), 0, 7); c.fill(); } c.globalAlpha = 1; }); },
    street(g, d) {
      const P = PLACE; P.sky(g, d); P.roofs(g, 7, d ? '#3a3f66' : '#c3b9a0', 640, [70, 120, 60, 95, 140, 70, 110, 90, 55, 130, 85, 115], 122);
      blur(g, 4, c => { c.fillStyle = d ? '#343a62' : '#9fa08f'; c.fillRect(560, 300, 9, 340); c.beginPath(); c.arc(564, 372, 25, 0, 7); c.fill(); c.fillRect(562, 240, 5, 80); });
      P.roofs(g, 6, d ? '#20294a' : '#8d9a90', 735, [80, 50, 120, 70, 100, 140, 60, 115, 70, 120], 150); P.lights(g, d, 90, 590, 860);
      blur(g, 4, c => { for (let i = 0; i < 17; i++) { c.fillStyle = `rgba(255,206,120,${d ? 0.75 : 0.42})`; c.beginPath(); c.arc(40 + i * 84, 235 + Math.sin(i / 16 * Math.PI) * 95, 15, 0, 7); c.fill(); } });
    },
    park(g, d) {
      const P = PLACE; P.sky(g, d, { day: 'day', x: 420, y: 330 }); P.ridge(g, 9, d ? '#2b3a55' : '#a9bf9b', 640, 60, 0.006, 1);
      blur(g, 5, c => { c.fillStyle = d ? '#1a2434' : '#6b5a44'; [120, 330, 610, 900, 1120, 1330].forEach((x, i) => c.fillRect(x, 380 + (i % 3) * 40, 20 + (i % 2) * 8, 420)); });
      P.leaves(g, 7, d ? ['#1f3345', '#28415a', '#1a2b3f'] : ['#8fae5e', '#6f9a56', '#b4bf62', '#d3a94f'], 150, 180, 560, 34, 84);
      blur(g, 7, c => { const l = c.createLinearGradient(0, 690, 0, 1000); l.addColorStop(0, d ? '#24404a' : '#a5bf6a'); l.addColorStop(1, d ? '#14262f' : '#6d934c'); c.fillStyle = l; c.fillRect(0, 700, 1400, 300); c.fillStyle = d ? 'rgba(150,170,210,.35)' : 'rgba(214,236,240,.8)'; c.beginPath(); c.ellipse(820, 735, 330, 20, 0, 0, 7); c.fill(); });
      P.lights(g, d, 46, 300, 760, 26);
    },
    forest(g, d) {
      const P = PLACE; P.sky(g, d, { day: 'day', night: 'deep', x: 760, y: 300 }); P.leaves(g, 9, d ? ['#1b3a48', '#234a55'] : ['#a9cf9a', '#c6dba0', '#8fc3a0'], 90, 220, 760, 50, 120);
      blur(g, 6, c => { c.fillStyle = d ? '#10222b' : '#5d5a40'; [60, 260, 470, 980, 1190, 1350].forEach((x, i) => { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 34 + i * 4, 0); c.quadraticCurveTo(x + 30, 500, x + 60, 1000); c.lineTo(x - 26, 1000); c.quadraticCurveTo(x + 6, 500, x, 0); c.fill(); }); });
      P.leaves(g, 6, d ? ['#123038', '#1a3f42', '#0f2730'] : ['#4d8a55', '#6ea858', '#3b7550', '#97b94e'], 120, -20, 240, 40, 100); P.leaves(g, 7, d ? ['#0f2a30', '#173a3c'] : ['#3f7f52', '#5f9a50', '#7fae4c'], 110, 720, 980, 40, 110); P.lights(g, d, 60, 180, 760, 24);
    },
    lake(g, d) {
      const P = PLACE; P.sky(g, d, { day: 'day', night: 'deep', x: 1010, y: 360 });
      const peaks = (b, col, snow, pts) => blur(g, b, c => { c.fillStyle = col; c.beginPath(); c.moveTo(-20, 1000); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(1420, 1000); c.fill(); if (snow) { c.fillStyle = snow; pts.forEach(([x, y], i) => { if (i % 2) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 52, y + 84); c.lineTo(x - 14, y + 66); c.lineTo(x + 18, y + 96); c.lineTo(x + 60, y + 78); c.fill(); } }); } });
      peaks(6, d ? '#33466d' : '#9db4c4', d ? '#8fa3c8' : '#f6f2e6', [[-20, 560], [170, 330], [360, 540], [560, 250], [800, 560], [990, 380], [1180, 560], [1340, 400], [1420, 500]]);
      peaks(6, d ? '#1f3050' : '#6f8f97', null, [[-20, 640], [240, 520], [480, 650], [760, 560], [1000, 660], [1260, 540], [1420, 640]]);
      blur(g, 6, c => { const l = c.createLinearGradient(0, 690, 0, 1000); l.addColorStop(0, d ? '#3e5680' : '#cfe0da'); l.addColorStop(1, d ? '#16243f' : '#5f95a6'); c.fillStyle = l; c.fillRect(0, 700, 1400, 300); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,236,190,${rnd(0.08, d ? 0.35 : 0.6)})`; c.fillRect(rnd(800, 1200), rnd(708, 860), rnd(30, 120), 4); } });
      P.lights(g, d, 26, 640, 730, 16);
    },
    // French and Spanish places
    paris(g, d) {
      const P = PLACE; P.sky(g, d, { x: 980, y: 440 });
      // the tower: four tapering legs, two platforms
      blur(g, 3, c => { c.fillStyle = d ? '#4a4668' : '#a8937a'; const x = 640, Y = 690, T0 = 190; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(x + s * 104, Y); c.quadraticCurveTo(x + s * 34, 500, x + s * 5, T0); c.lineTo(x - s, T0); c.quadraticCurveTo(x + s * 14, 510, x + s * 56, Y); c.fill(); }); c.fillRect(x - 66, 580, 132, 15); c.fillRect(x - 36, 468, 72, 12); c.fillRect(x - 13, 252, 26, 9); c.fillRect(x - 2, 150, 4, 50); });
      if (d) blur(g, 3, c => { for (let i = 0; i < 46; i++) { const k = rnd(0, 1), w = 6 + k * k * 88; c.fillStyle = `rgba(255,214,130,${rnd(0.35, 0.9)})`; c.beginPath(); c.arc(640 + (rnd() < 0.5 ? -1 : 1) * w * rnd(0.6, 1), 200 + k * 480, rnd(3, 6), 0, 7); c.fill(); } });
      // cream houses under grey-blue mansard roofs, chimney pots, tall windows
      const row = (b, y0, hs, w, wall, roof, off) => blur(g, b, c => hs.forEach((h, i) => { const x = i * w - 30 + off, y = y0 - h; c.fillStyle = wall[i % wall.length]; c.fillRect(x, y, w - 3, 1000); c.fillStyle = roof; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 14, y - 52); c.lineTo(x + w - 17, y - 52); c.lineTo(x + w + 1, y); c.fill(); [0.24, 0.7].forEach(k => { c.fillRect(x + w * k, y - 80, 18, 32); c.fillStyle = d ? '#6b4a52' : '#c07a55'; c.fillRect(x + w * k + 2, y - 90, 5, 12); c.fillRect(x + w * k + 11, y - 90, 5, 12); c.fillStyle = roof; }); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const on = rnd() < (d ? 0.5 : 0); c.fillStyle = on ? 'rgba(255,205,120,.9)' : d ? 'rgba(20,26,52,.6)' : 'rgba(110,128,140,.55)'; c.fillRect(x + w * (0.16 + k * 0.27), y + 18 + r * 58, w * 0.13, 36); } }));
      row(6, 690, [30, 70, 50, 10, 0, 30, 95, 50, 80, 40], 150, d ? ['#3d4268'] : ['#d8c8a6', '#cfbd9b'], d ? '#2c3358' : '#8ea1ad', 0);
      row(5, 800, [70, 105, 40, 20, 60, 110, 80, 120], 190, d ? ['#2a3158', '#303762'] : ['#efdfbd', '#e6d1aa', '#f3e6ca'], d ? '#1d2546' : '#6f8796', -40); P.lights(g, d, 60, 600, 880);
    },
    provence(g, d) {
      const P = PLACE; P.sky(g, d, { day: 'day', x: 980, y: 380 }); P.ridge(g, 8, d ? '#33406a' : '#a9b7c9', 640, 130, 0.0045, 0.6); P.ridge(g, 7, d ? '#28365a' : '#9db08a', 690, 70, 0.007, 2);
      blur(g, 5, c => { [[150, 250], [215, 190], [1130, 230], [1195, 290], [1262, 210]].forEach(([x, h]) => { c.fillStyle = d ? '#16253a' : '#4f7650'; c.beginPath(); c.moveTo(x, 650 - h); c.quadraticCurveTo(x + 42, 650 - h * 0.35, x + 20, 660); c.lineTo(x - 20, 660); c.quadraticCurveTo(x - 42, 650 - h * 0.35, x, 650 - h); c.fill(); }); // cypresses, a farmhouse
        c.fillStyle = d ? '#46456c' : '#f0d9ae'; c.fillRect(860, 548, 150, 90); c.fillStyle = d ? '#3a2f4c' : '#c9744a'; c.beginPath(); c.moveTo(846, 552); c.lineTo(935, 508); c.lineTo(1024, 552); c.fill(); c.fillStyle = d ? '#ffcf80' : '#6f8fa8'; [886, 960].forEach(x => c.fillRect(x, 578, 20, 30)); });
      blur(g, 4, c => { c.fillStyle = d ? '#1f2a4c' : '#a9b56c'; c.beginPath(); c.moveTo(0, 1000); c.lineTo(0, 650); c.quadraticCurveTo(700, 590, 1400, 660); c.lineTo(1400, 1000); c.fill(); for (let i = -15; i <= 15; i++) { c.fillStyle = d ? (i % 2 ? '#3d3a72' : '#4a4484') : (i % 2 ? '#8d74b8' : '#a78bcb'); c.beginPath(); const y = 624 + Math.abs(i) * 2; c.moveTo(700 + i * 50, y); c.lineTo(700 + i * 50 + 30, y); c.lineTo(700 + i * 190 + 92, 1000); c.lineTo(700 + i * 190 - 30, 1000); c.fill(); } }); P.lights(g, d, 40, 480, 900, 22);
    },
    coast(g, d) {
      const P = PLACE; P.sky(g, d, { day: 'day', night: 'deep', x: 760, y: 400 });
      blur(g, 5, c => { const l = c.createLinearGradient(0, 640, 0, 1000); l.addColorStop(0, d ? '#33507c' : '#7fc0cc'); l.addColorStop(1, d ? '#132342' : '#2f8ba0'); c.fillStyle = l; c.fillRect(0, 650, 1400, 350); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,240,200,${rnd(0.1, d ? 0.4 : 0.7)})`; c.fillRect(rnd(560, 1040), rnd(656, 860), rnd(24, 110), 4); }
        [[480, 1], [690, 0.6], [860, 0.8]].forEach(([x, s]) => { c.fillStyle = d ? '#aab4d6' : '#fff8ea'; c.beginPath(); c.moveTo(x, 672 - 150 * s); c.lineTo(x, 660); c.lineTo(x + 76 * s, 660); c.fill(); c.beginPath(); c.moveTo(x - 8, 672 - 118 * s); c.lineTo(x - 8, 660); c.lineTo(x - 48 * s, 660); c.fill(); c.fillStyle = d ? '#252f52' : '#b5503c'; c.beginPath(); c.moveTo(x - 58 * s, 664); c.lineTo(x + 84 * s, 664); c.lineTo(x + 58 * s, 664 + 24 * s); c.lineTo(x - 38 * s, 664 + 24 * s); c.fill(); });
        c.fillStyle = d ? '#1f2c4c' : '#8f9d78'; c.beginPath(); c.moveTo(1420, 1000); c.lineTo(1420, 500); c.quadraticCurveTo(1200, 480, 1120, 590); c.quadraticCurveTo(1060, 650, 950, 690); c.lineTo(1000, 1000); c.fill(); c.fillStyle = d ? '#7f8ab4' : '#fdf3df'; c.fillRect(1190, 372, 36, 150); c.fillStyle = d ? '#ffd890' : '#c8433c'; c.fillRect(1184, 348, 48, 28); }); P.lights(g, d, 36, 420, 860, 22);
    },
    plaza(g, d) {
      const P = PLACE; P.sky(g, d, { x: 1010, y: 360 });
      blur(g, 5, c => { c.fillStyle = d ? '#4b4367' : '#e3b983'; c.fillRect(300, 250, 96, 500); c.fillStyle = d ? '#37304f' : '#b9603a'; c.beginPath(); c.moveTo(288, 254); c.lineTo(348, 168); c.lineTo(408, 254); c.fill(); c.fillStyle = d ? '#ffcf80' : '#7a4a34'; c.beginPath(); c.arc(348, 312, 20, Math.PI, 0); c.fillRect(328, 312, 40, 44); c.fill(); }); // bell tower
      blur(g, 5, c => { const W = d ? '#3f3a62' : '#f0c88f', S = d ? '#2a2849' : '#b4714a'; c.fillStyle = W; c.fillRect(-20, 470, 1440, 530); c.fillStyle = d ? '#4a2f45' : '#bf6238'; c.fillRect(-20, 448, 1440, 34); for (let i = 0; i < 60; i++) { c.fillStyle = d ? 'rgba(20,14,34,.4)' : 'rgba(120,50,24,.35)'; c.fillRect(i * 24, 450, 5, 30); }
        for (let i = 0; i < 9; i++) { const x = 20 + i * 160; c.fillStyle = rnd() < (d ? 0.6 : 0) ? '#ffc873' : d ? '#26264a' : '#7f9aa0'; c.fillRect(x + 34, 508, 40, 62); c.fillStyle = d ? '#15182f' : '#5b3a2c'; c.fillRect(x + 22, 566, 64, 8); c.fillStyle = S; c.beginPath(); c.arc(x + 54, 690, 56, Math.PI, 0); c.lineTo(x + 110, 1000); c.lineTo(x - 2, 1000); c.fill(); if (d) { c.fillStyle = 'rgba(255,196,110,.4)'; c.beginPath(); c.arc(x + 54, 700, 40, 0, 7); c.fill(); } } });
      P.leaves(g, 6, d ? ['#1b3444', '#23424d'] : ['#5d8a4c', '#7da351', '#e79a3a'], 34, 560, 740, 26, 60); P.lights(g, d, 60, 520, 860, 24);
    },
    pueblo(g, d) {
      const P = PLACE; P.sky(g, d, { day: 'day', x: 420, y: 350 }); P.ridge(g, 8, d ? '#2f3d64' : '#b7b48f', 660, 120, 0.005, 3.4);
      // white houses climbing a hill, then olive trees
      blur(g, 4, c => { c.fillStyle = d ? '#2b3557' : '#b9a873'; c.beginPath(); c.moveTo(520, 1000); c.quadraticCurveTo(820, 380, 1000, 400); c.quadraticCurveTo(1200, 420, 1420, 720); c.lineTo(1420, 1000); c.fill(); const H = []; for (let r = 0; r < 6; r++) for (let i = 0; i < 4 + r; i++) H.push([1000 + (i - (3 + r) / 2) * 86 + rnd(-12, 12), 408 + r * 52 + Math.abs(i - (3 + r) / 2) * 16, rnd(56, 78), rnd(44, 60)]); H.forEach(([x, y, w, h]) => { c.fillStyle = d ? '#6d76a4' : ['#fffaf0', '#f8ecd8', '#f3e4cd'][Math.floor(rnd(0, 2.99))]; c.fillRect(x, y, w, h + 40); c.fillStyle = d ? '#46355a' : '#c97a50'; c.fillRect(x - 4, y - 9, w + 8, 12); c.fillStyle = d && rnd() < 0.6 ? '#ffcc7a' : d ? '#2a3158' : '#5f86a0'; c.fillRect(x + w * 0.3, y + 14, 11, 17); }); });
      blur(g, 6, c => { c.fillStyle = d ? '#1d2b45' : '#c2ab6b'; c.fillRect(0, 712, 1400, 300); }); P.leaves(g, 6, d ? ['#1f3646', '#28424f'] : ['#8a9a62', '#a3ad72', '#73895a'], 90, 690, 900, 24, 58); P.lights(g, d, 40, 440, 860, 22);
    },
    station(g, d) {
      const P = PLACE; P.sky(g, d, { x: 700, y: 420 });
      blur(g, 5, c => { // an arched glass hall
        c.strokeStyle = d ? '#1d2540' : '#7d7a72'; [640, 520, 410].forEach((r, i) => { c.lineWidth = 34 - i * 9; c.beginPath(); c.arc(700, 720, r, Math.PI, 0); c.stroke(); }); c.lineWidth = 9; for (let i = 1; i < 12; i++) { const a = Math.PI * (1 + i / 12); c.beginPath(); c.moveTo(700 + Math.cos(a) * 410, 720 + Math.sin(a) * 410); c.lineTo(700 + Math.cos(a) * 900, 720 + Math.sin(a) * 900); c.stroke(); }
        c.fillStyle = d ? '#161d33' : '#918b80'; c.fillRect(0, 0, 70, 1000); c.fillRect(1330, 0, 70, 1000); });
      blur(g, 5, c => { // a red regional train waiting at the platform
        c.fillStyle = d ? '#7d2436' : '#b83a42'; c.beginPath(); c.moveTo(-20, 520); c.lineTo(980, 520); c.quadraticCurveTo(1090, 530, 1110, 720); c.lineTo(-20, 720); c.fill(); c.fillStyle = d ? '#ffd58a' : '#dfeaea'; for (let i = 0; i < 9; i++) c.fillRect(20 + i * 106, 556, 76, 66); c.fillStyle = d ? '#e6dccb' : '#f4ecdc'; c.fillRect(-20, 652, 1118, 14); c.fillStyle = d ? '#232a40' : '#a69d8e'; c.fillRect(0, 735, 1400, 300); });
      P.lights(g, d, 44, 330, 520, 24); P.lights(g, d, 24, 740, 860, 22);
    },
    room(g, d) {
      const P = PLACE; const w = g.createLinearGradient(0, 0, 1400, 0); (d ? ['#2b2f4a', '#4a3a4c', '#2a2c44'] : ['#cfae84', '#edd3a4', '#c9a27a']).forEach((k, i) => w.addColorStop(i / 2, k)); g.fillStyle = w; g.fillRect(0, 0, 1400, 1000);
      g.save(); g.beginPath(); g.rect(830, 130, 400, 440); g.clip(); P.sky(g, d, { x: 1050, y: 330 }); P.leaves(g, 7, d ? ['#22344c', '#1b2b42'] : ['#93ad6b', '#b2b768'], 40, 460, 620, 30, 60); g.restore();
      blur(g, 5, c => { c.strokeStyle = d ? '#7b6a66' : '#fbf1dc'; c.lineWidth = 20; c.strokeRect(830, 130, 400, 440); c.lineWidth = 10; c.beginPath(); c.moveTo(1030, 130); c.lineTo(1030, 570); c.moveTo(830, 330); c.lineTo(1230, 330); c.stroke(); });
      blur(g, 5, c => { const book = d ? ['#6d3a45', '#37506f', '#8a6a3a', '#3c6a62', '#7d5a4a'] : ['#b4505a', '#4f7ba0', '#d49a45', '#4d938a', '#e6d3ae']; [250, 400, 550].forEach((y, k) => { c.fillStyle = d ? '#241a1e' : '#8a5a38'; c.fillRect(90, y, 580, 16); let x = 104; while (x < 640) { const bw = rnd(16, 36), bh = rnd(70, 116); if (rnd() < 0.84) { c.fillStyle = book[Math.floor(rnd(0, 4.99))]; c.fillRect(x, y - bh, bw - 3, bh); } x += bw; } }); });
      blur(g, 6, c => { c.fillStyle = d ? '#3a2a2a' : '#a87048'; c.fillRect(0, 700, 1400, 300); c.fillStyle = d ? '#d08a3c' : '#e6b46a'; c.beginPath(); c.moveTo(700, 420); c.lineTo(790, 420); c.lineTo(815, 510); c.lineTo(675, 510); c.fill(); c.fillStyle = d ? '#1c1a22' : '#6b4a34'; c.fillRect(740, 510, 9, 190); });
      const u = g.createRadialGradient(745, 500, 0, 745, 500, 330); u.addColorStop(0, d ? 'rgba(255,196,110,.75)' : 'rgba(255,232,180,.5)'); u.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = u; g.fillRect(0, 0, 1400, 1000); P.lights(g, d, 20, 160, 640, 20);
    },
  };
  const kept = {}, place = (kind, dark, small) => { const k = kind + dark + small; return kept[k] || (kept[k] = paint(small ? 900 : 1400, small ? 640 : 1000, (g, W, H) => { g.scale(W / 1400, H / 1000); seed = 23; (PLACE[kind] || PLACE.street)(g, dark); })); };
  const street = (dark, small) => place('street', dark, small);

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

  const INK = { subj: '#3a63b4', verb: '#c4226a', verb2: '#dd8a17', obj: '#13897b', conn: '#b9551f', neg: '#6f8a36', plain: '#8a5530', wood: '#8a5530', punct: '#d6a13e', bad: '#b3262e', e: '#3a63b4', en: '#dd8a17', er: '#13897b', es: '#b9551f', em: '#c4226a' };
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
      g.userData.body = body; body.material.userData.toon = true; g.userData.free = () => { body.geometry.dispose(); body.material.dispose(); foot.geometry.dispose(); face.geometry.dispose(); sh.geometry.dispose(); face.material.dispose(); tex.dispose(); };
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

  const softBox = () => paint(128, 64, g => blur(g, 7, x => { x.fillStyle = '#fff'; x.fillRect(20, 16, 88, 32); })); // soft contact shadow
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
    const crema = paint(256, 256, (c, W) => { const r = c.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, '#9a5a28'); r.addColorStop(0.75, '#7a401a'); r.addColorStop(1, '#3a1a0a'); c.fillStyle = r; c.fillRect(0, 0, W, W); blur(c, 2, x => { x.strokeStyle = '#ead0a2'; for (let i = 0; i < 6; i++) { x.lineWidth = 9 - i; x.beginPath(); x.moveTo(128 - 66 + i * 9, 92 + i * 14); x.quadraticCurveTo(128, 150 + i * 13, 128 + 66 - i * 9, 92 + i * 14); x.stroke(); } }); });
    const cof = mesh(new T.CircleGeometry(0.392, 44), phys({ map: crema, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 })); cof.rotation.x = -Math.PI / 2; const tilt = new T.Group(); tilt.position.y = 0.2; tilt.add(cof); g.add(tilt);
    mesh(turn([[0.0, -0.3], [0.3, -0.3], [0.5, -0.245], [0.7, -0.2], [0.71, -0.185], [0.68, -0.18], [0.45, -0.225], [0.0, -0.25]]), red, g);
    const h = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.38, 0.15, 0), V(0.56, 0.18, 0), V(0.62, 0.03, 0), V(0.52, -0.1, 0), V(0.32, -0.06, 0)]), 30, 0.036, 12), glaze, g); h.scale.z = 1.25; g.userData.tilt = tilt;
    return g;
  }
  function cakeStand() { return mesh(turn([[0.0, 0.0], [0.26, 0.0], [0.27, 0.02], [0.1, 0.06], [0.05, 0.14], [0.055, 0.3], [0.12, 0.38], [0.5, 0.4], [0.62, 0.43], [0.63, 0.45], [0.6, 0.45], [0.48, 0.425], [0.0, 0.42]]), phys({ color: lin('#e9efe9'), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, side: T.DoubleSide })); }
  function perch() { const g = new T.Group(), w = wood('#8a5532', '#3f2110', '#c58d58', 260), m = phys({ map: w, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 }), brass = brassMat(); w.center.set(0.5, 0.5); w.rotation = Math.PI / 2;
    const b = mesh(new T.CylinderGeometry(0.095, 0.095, 1.7, 30), m, g); b.rotation.z = Math.PI / 2; [1, -1].forEach(s => { mesh(new T.SphereGeometry(0.13, 24, 18), brass, g).position.x = 0.86 * s; });
    mesh(turn([[0.0, -1.35], [0.4, -1.35], [0.41, -1.31], [0.16, -1.25], [0.08, -1.1], [0.06, -0.7], [0.09, -0.55], [0.06, -0.4], [0.07, -0.02]], 36), brass, g); return g; }

  // ---- small props for the counter ----
  const paintMat = (c, o) => phys(Object.assign({ color: lin(c), roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.18 }, o));
  const put = (o, x, y, z, par) => { o.position.set(x, y, z); if (par) par.add(o); return o; };
  const PROP = {
    cup() { const g = new T.Group(), c = cup(); c.position.y = 0.3; g.add(c); g.userData.steam = c; return g; },
    baguettes() { const g = new T.Group(), cane = paintMat('#b07a3f', { roughness: 0.7, clearcoat: 0.15 }), crust = paintMat('#d08a3a', { roughness: 0.6, clearcoat: 0.25 }), cut = paintMat('#f0cf94', { roughness: 0.9, clearcoat: 0 }); const wall = mesh(turn([[0, 0], [0.3, 0], [0.34, 0.06], [0.37, 0.5], [0.35, 0.5], [0.31, 0.08], [0, 0.05]]), cane, g); for (let i = 0; i < 5; i++) { const r = mesh(new T.TorusGeometry(0.325 + i * 0.012, 0.024, 8, 40), cane, g); r.rotation.x = Math.PI / 2; r.position.y = 0.07 + i * 0.1; } wall.scale.set(1, 1, 1);
      [[-0.13, 0.02, 0.22, 0], [0.11, 0.08, -0.2, 0.06], [0, -0.13, 0.03, -0.14]].forEach(([x, z, rz, rx], k) => { const b = new T.Group(), L = 1.12 - k * 0.08; mesh(turn([[0, 0], [0.05, 0.01], [0.095, 0.1], [0.105, L * 0.5], [0.095, L - 0.1], [0.05, L - 0.01], [0, L]], 24), crust, b); for (let i = 0; i < 5; i++) { const s = mesh(new T.SphereGeometry(0.05, 14, 10), cut, b); s.scale.set(0.9, 0.42, 0.35); s.position.set(0.012, L * (0.3 + i * 0.14), 0.088); s.rotation.z = 0.55; } b.position.set(x, 0.08, z); b.rotation.set(rx, 0, rz); g.add(b); }); return g; },
    oranges() { const g = new T.Group(), peel = paintMat('#e8650c', { roughness: 0.6, clearcoat: 0.2 }), leaf = paintMat('#4d8a3f', { roughness: 0.6 }); mesh(turn([[0, 0], [0.2, 0], [0.22, 0.05], [0.44, 0.27], [0.47, 0.29], [0.43, 0.3], [0.2, 0.1], [0, 0.08]]), paintMat('#2f6fae', { clearcoat: 1, roughness: 0.2 }), g); const band = mesh(new T.TorusGeometry(0.385, 0.018, 8, 48), paintMat('#fff3d6'), g); band.rotation.x = Math.PI / 2; band.position.y = 0.215;
      [[-0.2, 0.3, 0.08], [0.17, 0.31, 0.13], [0.02, 0.3, -0.2], [-0.02, 0.53, 0.02]].forEach(([x, y, z], i) => { const o = mesh(new T.SphereGeometry(0.185, 32, 24), peel, g); o.scale.y = 0.94; o.position.set(x, y, z); const l = mesh(new T.SphereGeometry(0.075, 14, 8), leaf, g); l.scale.set(1.1, 0.16, 0.5); l.position.set(x + 0.05, y + 0.18, z); l.rotation.set(0.2, i * 1.9, 0.35); }); return g; },
    books() { const g = new T.Group(), page = paintMat('#f3e7cb', { roughness: 0.9, clearcoat: 0 }); [['#b8323f', 1.15, 0.2, 0.06], ['#2f6f8f', 1.05, 0.17, -0.1], ['#d99a2b', 0.92, 0.15, 0.16]].reduce((y, [c, w, h, a]) => { const b = new T.Group(), m = paintMat(c, { roughness: 0.6, clearcoat: 0.25 }); [h / 2 - 0.018, -h / 2 + 0.018].forEach(k => put(mesh(round(w, 0.036, 0.78, 0.016, 2), m), 0, k, 0, b)); put(mesh(round(0.04, h, 0.78, 0.018, 2), m), -w / 2 + 0.02, 0, 0, b); put(mesh(new T.BoxGeometry(w - 0.09, h - 0.07, 0.7), page), 0.02, 0, 0, b); put(b, 0, y + h / 2, 0, g).rotation.y = a; return y + h; }, 0); return g; },
    plant() { const g = new T.Group(); mesh(turn([[0, 0], [0.24, 0], [0.27, 0.03], [0.34, 0.42], [0.38, 0.43], [0.38, 0.52], [0.33, 0.53], [0.31, 0.46], [0, 0.44]]), paintMat('#c5653a', { roughness: 0.75, clearcoat: 0.1 }), g); const soil = mesh(new T.CircleGeometry(0.31, 28), paintMat('#3a2418', { roughness: 1, clearcoat: 0 }), g); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.465;
      const leaf = new T.PlaneGeometry(0.34, 0.95, 6, 12), p = leaf.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / 0.95 + 0.5, w = Math.sin(Math.PI * Math.pow(v, 0.72)); const x = p.getX(i) * w; p.setXYZ(i, x, v * 0.95 - v * v * 0.2, Math.abs(x) * 0.35 + v * v * 0.42); } leaf.computeVertexNormals(); const mat = [phys({ color: lin('#3f8a4b'), roughness: 0.42, clearcoat: 0.4, side: T.DoubleSide }), phys({ color: lin('#6aa845'), roughness: 0.45, clearcoat: 0.4, side: T.DoubleSide })];
      for (let i = 0; i < 13; i++) { const m = mesh(leaf, mat[i % 2], g); m.position.y = 0.46; m.rotation.set(0, i * 2.4, 0); m.rotateX(0.12 + (i % 4) * 0.2); m.scale.setScalar(0.7 + (i % 5) * 0.1); } return g; },
    clock() { const g = new T.Group(), red = paintMat('#c8313f', { clearcoat: 1, roughness: 0.25 }), br = brassMat(), dial = paint(256, 256, c => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#2a1c14'; c.font = '700 34px Inter,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 6 * Math.PI; c.fillText(i, 128 + Math.sin(a) * 94, 130 - Math.cos(a) * 94); } });
      const b = new T.Group(); put(b, 0, 0.56, 0, g); const body = mesh(turn([[0, -0.17], [0.4, -0.17], [0.46, -0.12], [0.47, 0.08], [0.45, 0.16], [0.4, 0.17]]), red, b); body.rotation.x = Math.PI / 2; const f = mesh(new T.CircleGeometry(0.4, 44), phys({ map: dial, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.03 }), b); f.position.z = 0.165; const ring = mesh(new T.TorusGeometry(0.43, 0.03, 12, 50), br, b); ring.position.z = 0.16;
      const hand = (l, w, a) => { const h = mesh(new T.BoxGeometry(w, l, 0.012), paintMat('#1d1512'), b); h.geometry.translate(0, l / 2 - 0.03, 0); h.position.z = 0.185; h.rotation.z = a; return h; }; g.userData.hands = [hand(0.24, 0.036, -0.5), hand(0.33, 0.024, 0)]; [1, -1].forEach(s => { const bell = mesh(new T.SphereGeometry(0.17, 24, 12, 0, 7, 0, 1.5), br, b); bell.position.set(0.26 * s, 0.42, 0); bell.rotation.z = -0.5 * s; const l = mesh(new T.CylinderGeometry(0.035, 0.025, 0.24, 12), br, b); l.position.set(0.27 * s, -0.46, 0); l.rotation.z = 0.35 * s; }); return g; },
    ball() { const g = new T.Group(), geo = new T.IcosahedronGeometry(0.42, 24), p = geo.attributes.position, col = [], v = V(), ico = [], q = (1 + Math.sqrt(5)) / 2; [[0, 1, q], [1, q, 0], [q, 0, 1]].forEach(([a, b, c]) => [1, -1].forEach(i => [1, -1].forEach(j => { const w = [a, b, c]; let n = 0; ico.push(V(...w.map(x => x === 0 ? 0 : x * (n++ ? j : i))).normalize()); }))); const W = lin('#f6f1e4'), B = lin('#23252b');
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const d = ico.map(c => c.dot(v)).sort((a, b) => b - a), pent = d[0] > 0.936, seam = !pent && Math.abs(d[0] - d[1]) < 0.02; const e = clamp((d[0] - 0.936) * 60 + 0.5, 0, 1), c = W.clone().lerp(B, seam ? 0.55 : e); col.push(c.r, c.g, c.b); v.multiplyScalar(0.42 - (seam ? 0.006 : 0)); p.setXYZ(i, v.x, v.y, v.z); }
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const m = mesh(geo, phys({ vertexColors: true, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.2 }), g); m.position.y = 0.42; m.rotation.set(0.5, 0.4, 0.2); return g; },
    suitcase() { const g = new T.Group(), le = paintMat('#a9622f', { roughness: 0.55, clearcoat: 0.3 }), dk = paintMat('#5d2f17', { roughness: 0.6, clearcoat: 0.3 }), br = brassMat(); put(mesh(round(1.25, 0.82, 0.4, 0.1), le), 0, 0.43, 0, g); [-0.34, 0.34].forEach(x => { put(mesh(round(0.1, 0.84, 0.42, 0.02, 2), dk), x, 0.43, 0, g); put(mesh(round(0.13, 0.1, 0.04, 0.015, 2), br), x, 0.58, 0.215, g); }); const h = mesh(new T.TorusGeometry(0.15, 0.032, 12, 30, Math.PI), dk, g); h.position.y = 0.85; h.scale.y = 0.8; [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, y]) => put(mesh(round(0.17, 0.17, 0.43, 0.05, 2), dk), x * 0.55, 0.43 + y * 0.34, 0, g)); return g; },
    photo() { const g = new T.Group(), f = new T.Group(), br = brassMat(), pic = paint(256, 320, (c, W, H) => { const l = c.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#9cc6d6'); l.addColorStop(1, '#f3dcae'); c.fillStyle = l; c.fillRect(0, 0, W, H); [[78, 190, 34, '#7b4a30', '#c4226a'], [170, 176, 38, '#5b3622', '#3a63b4'], [126, 232, 25, '#8a5a3c', '#dd8a17']].forEach(([x, y, r, k, t]) => { c.fillStyle = t; c.beginPath(); c.ellipse(x, y + r * 2.5, r * 1.5, r * 1.7, 0, 0, 7); c.fill(); c.fillStyle = '#1f1512'; c.beginPath(); c.arc(x, y - r * 0.25, r * 1.12, 0, 7); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(x, y + r * 0.12, r * 0.92, 0, 7); c.fill(); c.fillStyle = '#1f1512'; [-0.35, 0.35].forEach(e => { c.beginPath(); c.arc(x + e * r, y + r * 0.1, r * 0.09, 0, 7); c.fill(); }); c.strokeStyle = '#fff3e0'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(x, y + r * 0.3, r * 0.34, 0.2, 2.9); c.stroke(); }); });
      const w = 0.82, h = 1.0; [[0, h / 2, w + 0.12, 0.1], [0, -h / 2, w + 0.12, 0.1], [w / 2, 0, 0.1, h], [-w / 2, 0, 0.1, h]].forEach(([x, y, a, b]) => put(mesh(round(a, b, 0.08, 0.03, 3), br), x, y, 0, f)); put(mesh(new T.PlaneGeometry(w, h), phys({ map: pic, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.03 })), 0, 0, 0.01, f); put(mesh(new T.BoxGeometry(w, h, 0.03), paintMat('#5d3a22')), 0, 0, -0.02, f); f.position.y = 0.56; f.rotation.x = -0.16; g.add(f); return g; },
    lantern() { const g = new T.Group(), br = brassMat(); mesh(turn([[0, 0], [0.3, 0], [0.31, 0.05], [0.22, 0.1], [0.2, 0.14]]), br, g); const gl = mesh(turn([[0.2, 0.14], [0.27, 0.3], [0.27, 0.5], [0.2, 0.66]]), phys({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), g); gl.castShadow = false; mesh(turn([[0.2, 0.66], [0.28, 0.68], [0.2, 0.78], [0.07, 0.86], [0.05, 0.92], [0, 0.93]]), br, g); const c = new T.Mesh(new T.SphereGeometry(0.075, 16, 12), new T.MeshBasicMaterial({ color: '#ffe9b8' })); c.scale.y = 1.7; c.position.y = 0.34; g.add(c); const h = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: lin('#ffb95e'), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55 })); h.scale.setScalar(1.5); h.position.y = 0.36; g.add(h); g.userData.halo = h; return g; },
    radio() { const g = new T.Group(), br = brassMat(); put(mesh(round(1.2, 0.76, 0.42, 0.14), paintMat('#2f7f7a', { clearcoat: 1, roughness: 0.3 })), 0, 0.4, 0, g); const gr = paint(256, 256, c => { c.fillStyle = '#e9d6ac'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#7a5a34'; for (let y = 8; y < 256; y += 14) for (let x = 8 + (y / 14 % 2) * 7; x < 256; x += 14) { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); } }); put(mesh(new T.CircleGeometry(0.26, 40), new T.MeshStandardMaterial({ map: gr, roughness: 0.9 })), -0.24, 0.4, 0.215, g); put(mesh(new T.TorusGeometry(0.265, 0.02, 10, 44), br), -0.24, 0.4, 0.215, g); [0.5, 0.26].forEach(y => { const k = mesh(new T.CylinderGeometry(0.085, 0.095, 0.08, 26), br, g); k.rotation.x = Math.PI / 2; k.position.set(0.3, y, 0.23); }); const a = mesh(new T.CylinderGeometry(0.012, 0.012, 0.8, 8), br, g); a.position.set(0.5, 1.1, -0.1); a.rotation.z = -0.35; return g; },
  };
  const prop = n => { const g = PROP[n](); g.name = n; return g; };

  // where each lesson takes place and what stands on its counter
  const LESSONS = {
    praesens: ['street', 'suitcase', 'cup'], artikel: ['room', 'plant', 'cup'], akkusativ: ['street', 'cup', 'books'], 'nicht-kein': ['park', 'plant', 'cup'], modalverben: ['park', 'ball', 'cup'], 'trennbare-verben': ['room', 'clock', 'cup'], possessivartikel: ['room', 'photo', 'books'],
    nebensaetze: ['room', 'lantern', 'books'], 'perfekt-praeteritum': ['station', 'suitcase'], wechselpraepositionen: ['room'], 'reflexive-verben': ['room', 'plant'], adjektivendungen: ['room', 'plant'], 'komparativ-superlativ': ['lake'],
    'als-wenn-bevor-nachdem': ['street', 'clock'], relativsaetze: ['street', 'photo', 'cup'], 'infinitiv-mit-zu': ['park', 'ball', 'clock'], 'konjunktiv-2': ['lake', 'plant'], passiv: ['room', 'radio', 'books'], genitiv: ['station', 'suitcase', 'clock'], 'verben-mit-praepositionen': ['station', 'clock', 'suitcase'], konnektoren: ['station', 'suitcase', 'cup'],
    'zweiteilige-konnektoren': ['street', 'suitcase'], plusquamperfekt: ['station', 'clock'], 'n-deklination': ['room', 'books'], akoo: ['forest', 'cup', 'plant'],
    // French
    'present-er': ['paris', 'baguettes', 'cup'], articles: ['room', 'plant', 'books'], adjectifs: ['paris', 'plant', 'cup'], negation: ['paris', 'cup', 'baguettes'], questions: ['station', 'suitcase', 'cup'], 'aller-futur': ['coast', 'ball', 'suitcase'], partitif: ['paris', 'baguettes', 'cup'], possessifs: ['room', 'photo', 'plant'],
    'passe-compose': ['paris', 'cup', 'books'], 'passe-compose-etre': ['station', 'suitcase', 'clock'], imparfait: ['provence', 'photo', 'plant'], pronominaux: ['room', 'clock', 'cup'], 'pronoms-cod': ['paris', 'books', 'baguettes'], 'y-en': ['provence', 'baguettes', 'cup'], comparatif: ['lake', 'ball', 'suitcase'], 'futur-simple': ['coast', 'suitcase', 'books'],
    subjonctif: ['paris', 'cup', 'clock'], conditionnel: ['paris', 'baguettes', 'cup'], 'si-hypothese': ['coast', 'suitcase', 'plant'], relatifs: ['room', 'books', 'photo'], 'plus-que-parfait': ['station', 'clock', 'suitcase'], gerondif: ['paris', 'radio', 'cup'], 'recit-passe': ['provence', 'lantern', 'books'], 'pronoms-doubles': ['room', 'books', 'photo'],
    // Spanish
    presente: ['plaza', 'cup', 'oranges'], articulos: ['room', 'plant', 'books'], 'ser-estar': ['pueblo', 'oranges', 'photo'], negacion: ['plaza', 'cup', 'oranges'], preguntas: ['station', 'suitcase', 'clock'], 'ir-a': ['coast', 'ball', 'suitcase'], gustar: ['plaza', 'oranges', 'cup'], posesivos: ['room', 'photo', 'plant'],
    reflexivos: ['room', 'clock', 'cup'], gerundio: ['plaza', 'radio', 'cup'], perfecto: ['pueblo', 'cup', 'books'], indefinido: ['coast', 'suitcase', 'photo'], 'indefinido-irregular': ['station', 'suitcase', 'clock'], imperfecto: ['pueblo', 'lantern', 'photo'], 'lo-la': ['room', 'books', 'oranges'], comparativos: ['lake', 'ball', 'suitcase'],
    placement: ['park', 'books'], review: ['room', 'books'], satzbau: ['street', 'cup', 'books'],
  };

  // ---- the engine's film mode: shared/app.js hands over its materials, lights and floor ----
  const of = id => LESSONS[String(id || '').replace(/^tippen-/, '')]; // a lesson's typing practice shares its place
  function engine(E) {
    const { renderer: R, phone: lite, colors, host } = E, n = lite ? 2 : 3, envs = {}, L = {};
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.type = T.PCFSoftShadowMap; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.6)); host.classList.add('film');
    const dark = () => colors.bg.getHSL({}).l < 0.3; let pale = null, woodMap = null, plaster = null, scene = null, sun, rim, fill, view, id = '', slow = 0.016, seen = 0, step = 0; const mats = new Set(), themed = new Set();
    const wmap = () => woodMap || (woodMap = wood('#8f5836', '#45230f', '#bd8350', 420)), pmap = () => plaster || (plaster = (() => { const t = paint(512, 512, (g, W, H) => { g.fillStyle = '#efefef'; g.fillRect(0, 0, W, H); blur(g, 5, c => { for (let i = 0; i < 260; i++) { c.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${rnd(0.05, 0.3)})` : `rgba(150,150,150,${rnd(0.02, 0.07)})`; c.beginPath(); c.ellipse(rnd(0, W), rnd(0, H), rnd(10, 60), rnd(5, 26), rnd(0, 3), 0, 7); c.fill(); } }); }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })());
    const tint = k => lin({ wood: '#fff', brass: '#d19a45', copper: '#c0633a', paper: '#f4ead6', ink: '#25262d', neutral: dark() ? '#5b6a8c' : '#d9cbb0', shade: '#53606e', conn: INK.conn, subj: INK.subj, verb: INK.verb, verb2: INK.verb2, obj: INK.obj, bad: INK.bad, c1: '#3a63b4', c2: '#5aa0b8', c3: '#dd8a17', c4: INK.neg }[k] || '#888');
    const ROLE = ['wood', 'brass', 'copper', 'paper', 'ink', 'neutral', 'shade', 'conn', 'subj', 'verb', 'verb2', 'obj', 'bad', 'c1', 'c2', 'c3', 'c4'];
    const colour = c => ROLE.includes(c) ? tint(c) : typeof c === 'string' && colors[c] ? colors[c].clone() : lin(c);
    // same interface as the painted material (setColor, uEmit), so lesson code does not need to know which look is on
    L.material = c => {
      const metal = c === 'brass', m = phys(metal ? { metalness: 1, roughness: 0.28 } : c === 'wood' ? { map: wmap(), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.22 } : c === 'copper' ? { roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 } : c === 'paper' ? { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.3 } : c === 'neutral' || c === 'shade' ? { map: pmap(), roughness: 0.85 } : { roughness: 0.4, clearcoat: 0.65, clearcoatRoughness: 0.18 });
      m.color.copy(colour(c)); m.emissive = new T.Color(0, 0, 0); m.userData.toon = true; m.userData.film = c; let e = 0;
      const glow = () => m.emissive.copy(c === 'wood' ? lin('#a8642f') : m.color).multiplyScalar(e * 0.9);
      m.uniforms = { uEmit: { get value() { return e; }, set value(v) { e = v; glow(); } }, uColor: { value: m.color } }; m.setColor = k => { m.userData.film = c = k; m.color.copy(colour(k)); glow(); }; m.userData.retint = () => { m.color.copy(colour(c)); glow(); }; mats.add(m); return m;
    };
    // every plain shape gets soft edges, the way real things have them
    L.soft = geo => {
      const p = geo.parameters || {}; geo.computeBoundingBox(); const bc = geo.boundingBox.getCenter(V()); let g = null;
      if (geo.type === 'BoxGeometry' && !geo.userData.film) { const m = Math.min(p.width, p.height, p.depth); g = round(p.width, p.height, p.depth, Math.min(0.075, m * 0.3), m < 0.12 ? 2 : n); }
      else if (geo.type === 'CylinderGeometry' && !p.openEnded && (p.radialSegments > 8 || p.radiusTop > 0) && p.thetaLength > 6.2) {
        const a = p.radiusBottom, b = p.radiusTop, h = p.height, k = Math.min(0.05, h * 0.25, Math.max(a, b) * 0.35), pts = [[0, -h / 2]], arc = (r, y, up) => { if (r < 0.02) { pts.push([Math.max(r, 0.001), y]); return; } const q = Math.min(k, r * 0.6); pts.push([r - q - 0.001, y]); for (let i = 0; i <= 4; i++) { const t = i / 4 * Math.PI / 2; pts.push(up ? [r - q + Math.cos(t) * q, y - q + Math.sin(t) * q] : [r - q + Math.sin(t) * q, y + q - Math.cos(t) * q]); } if (up) pts.push([r - q - 0.001, y]); };
        arc(a, -h / 2, false); arc(b, h / 2, true); pts.push([0, h / 2]); g = new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), Math.max(lite ? 20 : 30, p.radialSegments)); const uv = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < uv.count; i++) { if (Math.abs(g.attributes.normal.getY(i)) > 0.7) uv.setXY(i, P.getX(i) * 0.3, P.getZ(i) * 0.5); else uv.setXY(i, P.getY(i) * 0.3, uv.getX(i) * Math.max(0.3, a * 2)); }
      } else if (geo.type === 'SphereGeometry' && p.widthSegments < 32 && p.phiLength > 6.2 && p.thetaLength > 3.1) g = new T.SphereGeometry(p.radius, lite ? 26 : 38, lite ? 18 : 26);
      else if (geo.type === 'ConeGeometry' && p.radialSegments > 8) g = new T.ConeGeometry(p.radius, p.height, 44, 4, p.openEnded);
      if (!g) return geo; g.computeBoundingBox(); const c2 = g.boundingBox.getCenter(V()); if (bc.distanceTo(c2) > 1e-4) g.translate(bc.x - c2.x, bc.y - c2.y, bc.z - c2.z); g.userData.film = true; return g;
    };
    L.solid = (geo, c, o) => { const m = mesh(L.soft(geo), L.material(c)); if (geo.parameters && geo.parameters.openEnded) m.material.side = T.DoubleSide; return m; };
    const block = blocks(); L.block = (w, role, bw) => { const g = block(w, role, bw), m = g.userData.body.material; let e = 0; m.emissive = new T.Color(0, 0, 0); m.uniforms = { uEmit: { get value() { return e; }, set value(v) { e = v; m.emissive.copy(m.color).multiplyScalar(v * 0.9); } } }; m.setColor = r => m.color.copy(lin(INK[r] || INK.plain)); return g; };

    L.lamps = []; // { power(k) } things that glow, told about day and evening
    L.power = { v: 1, h: 0.4, e: 1 };
    function mood() {
      const d = dark(), c = lin, k = d ? 'd' : 'l'; view.material.map = place((of(id) || ['street'])[0], d, lite); view.material.needsUpdate = true;
      if (!envs[k]) envs[k] = room(R, d); scene.environment = envs[k].texture;
      sun.color.copy(c(d ? '#8fa8e8' : '#ffdcae')); sun.intensity = d ? 0.62 : 2.1; rim.color.copy(c(d ? '#ff9a5c' : '#ffc07a')); rim.intensity = d ? 1.5 : 2.4;
      fill.color.copy(c(d ? '#6d82c4' : '#bcd6ea')); fill.groundColor.copy(c('#a0643a')); fill.intensity = d ? 0.22 : 0.3; R.toneMappingExposure = d ? 1.02 : 0.74;
      Object.assign(L.power, { v: d ? 3.6 : 1.5, h: d ? 0.62 : 0.36, e: d ? 1.5 : 0.9 }); mats.forEach(m => m.userData.retint()); L.lamps.forEach(f => f());
    }
    L.dark = dark; L.theme = mood; L.lite = lite;
    L.enter = (sc, lesson) => {
      scene = sc; id = lesson; mats.clear(); L.lamps = []; L.minW = 0; L.back = null; L.fixed = null;
      view = new T.Mesh(new T.PlaneGeometry(1.4, 1), new T.MeshBasicMaterial({ toneMapped: false, depthWrite: false })); view.renderOrder = -20; view.frustumCulled = false; view.userData.view = true; scene.add(view);
      sun = new T.DirectionalLight(0xffffff, 1); rim = new T.DirectionalLight(0xffffff, 1); fill = new T.HemisphereLight(0xffffff, 0xffffff, 0.2); sun.castShadow = true; const S = step > 2 ? 512 : lite ? 1024 : 2048; sun.shadow.mapSize.set(S, S); sun.shadow.radius = lite ? 2.5 : 4; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.022; rim.position.set(6, 4.2, -6);
      scene.add(sun, sun.target, rim, fill); mood(); return sun;
    };
    L.sunDir = V(-0.62, 0.66, 0.44).normalize();
    // a long table under scenes that have no counter
    L.floor = () => { const g = new T.Group(), D = 17, t = mesh(round(64, 0.7, D, 0.16, 4), phys({ map: pale || (pale = wood('#d3b48c', '#a98458', '#ecd5b0', 420)), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.3 }), g); t.position.set(0, -0.35, D / 2 - 7.5); t.castShadow = false; t.userData.noGround = true; const night = () => t.material.color.set(dark() ? 0x5a5570 : 0xffffff); night(); L.lamps.push(night); const u = t.geometry.attributes.uv, P = t.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, P.getX(i) * 0.09, P.getZ(i) * 0.12 + P.getY(i) * 0.12); g.userData.back = -7.4; return g; };
    // keep the painting square to the camera, with its horizon on the far edge of the table
    const q = V(), dir = V();
    L.frame = (cam, dt, ground) => {
      if (!view) return;
      cam.getWorldDirection(dir); const D = 60, H = 2 * D * Math.tan(cam.fov * Math.PI / 360), W = H * cam.aspect; let e = -0.1;
      if (L.back) q.copy(L.back); else if (ground) q.set(ground.position.x, ground.position.y, ground.position.z + (ground.userData.back || -7.4)); else q.set(0, 0, -4);
      q.project(cam); e = clamp(q.y, -0.7, 0.75); const above = (1 - e) / 2 * H, h = Math.max(above / 0.7, W / 1.36, H * 0.7); view.quaternion.copy(cam.quaternion); view.scale.set(h, h, 1); // painting is 1.4 wide per 1 high
      const y = e * H / 2 + (0.74 - 0.5) * h; q.set(0, y, -D).applyQuaternion(cam.quaternion); view.position.copy(cam.position).add(q);
      if (step < 3 && (seen += dt) > 2.5) { slow = slow * 0.97 + dt * 0.03; if (slow > 0.026) { step++; seen = 0.5; slow = 0.016; if (step < 3) R.setPixelRatio(Math.max(1, R.getPixelRatio() * 0.75)); else { sun.shadow.mapSize.set(512, 512); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } if (bird && !lite) bird.g.traverse(o => { if (o.isInstancedMesh && o.count > 60) o.count = Math.round(o.count * 0.6); }); } } }
    };
    let bird = null; L.bird = () => load().then(buf => bird || (bird = akoo(buf, { lite }))); // one Akoo, who moves from lesson to lesson
    L.extras = () => load('cast').then(buf => extras(buf, lite)); L.props = () => (of(id) || []).slice(1);
    return L;
  }

  window.FILM = { engine, prop, blur, round, turn, brassMat, paintMat, put, load, akoo, room, street, blocks, counter, awning, lamp, cup, cakeStand, perch, glowTex, lin, rnd, clamp, mix, V, mesh };
})();
