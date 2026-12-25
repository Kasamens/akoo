/* Akoo: scene registry + shared Three.js engine, used by every course (German in /de, French in /fr).
 * Each course page sets window.AKOO before loading this file:
 *   { lang: 'de', voice: 'de', levels: { 0: 'Start here', 1: 'A1 · Beginner', ... }, ui: { listen, listenLabel, novoice } }
 *
 * SCENE CONTRACT (scenes/*.js call this):
 *   MM.register({
 *     id: 'nebensaetze',               // url hash, ascii-hyphen
 *     day: 1, week: 1,                 // day = study week number (sort + "Wk n"; 0 = intro), week = level group (0 start, 1 A1, 2 A2, 3 B1)
 *     title: 'Nebensätze',
 *     tagline: 'One sentence: what the rule says.',
 *     prompt: 'Short instruction for the interactive, shown above the stage.',
 *     body: '<section>...</section>',  // HTML explainer below the stage; a <div data-quiz></div> gets the quiz
 *     quiz: [ ...questions ],          // see quiz() below
 *     vocab: [ [word, translation, gender?], ... ],  // optional word list with listen buttons (shared/vocab.js); gender 'm' | 'f' | 'n' | 'pl' for nouns
 *     mount(ctx) { ... return { dispose() {} } }  // dispose optional
 *   });
 *
 * ctx = {
 *   THREE, scene, camera, renderer, host, controls, colors, css, reduce, phone,
 *   onFrame(fn(dt, t)), onTheme(fn()), fit(w, h, target?, dir?), tag(html), place(el, vec3),
 *   twos(t)                         -> t, or t quantised to 12 fps ("on twos") when SMOOTH is false
 *   smooth                          -> true: motion runs at full frame rate; false: stepped at 12 fps
 *   toon(color)                     -> painterly cel-shaded ShaderMaterial (color = token key or hex)
 *   solid(geometry, color, opts?)   -> toon mesh with an inverted-hull ink outline child
 *   wordBlock(word, role)           -> { group, set(word, role), word, role, width }
 *   words(spec)                     -> row of word blocks; row.arrange(keys, opts) moves them with springs
 *   pop(target)                     -> smear-stretch + painted sparks + speed line on a block or mesh
 *   backdrop()                      -> painted gradient sky sphere + drifting light motes
 *   say(text, { rate, fail })       -> speak the course language (AKOO.voice) if the device has that voice (buttons hidden if none); fail(reason) if it can't be played
 *   quiz(el, questions)             -> render a checked-in-page quiz
 * }
 * Everything added to ctx.scene is disposed automatically on unmount, as are overlay tags and controls.
 */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // motion runs smooth at full frame rate (chosen 28 Nov 2026). false brings back the hand-drawn 12 fps "on twos" stepping everywhere.
  const SMOOTH = true;
  const phone = Math.min(window.innerWidth, window.innerHeight) < 600;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const scenes = [];
  const pages = []; // non-lesson pages (e.g. #review): routed like a lesson but kept out of the nav, pager and progress
  window.MM = { register: s => scenes.push(s), page: s => pages.push(s), lessons: () => scenes.slice() };

  const host = document.getElementById('stage');
  const controls = document.getElementById('controls');
  // no WebGL (old device, blocked GPU): a do-nothing renderer keeps routing, text, audio and quiz working
  const renderer = (function () {
    const probe = document.createElement('canvas');
    if (window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl'))) {
      try { return new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { /* fall through */ }
    }
    host.classList.add('nogl');
    const note = document.createElement('div'); note.className = 'nogl-note'; note.setAttribute('role', 'note');
    note.innerHTML = '<p><b>The interactive 3D scene can’t run on this device.</b></p><p>Everything else works: read the rule, listen to the examples and take the quiz below.</p>';
    host.appendChild(note);
    const noop = () => {};
    return { domElement: document.createElement('canvas'), shadowMap: {}, setPixelRatio: noop, setClearColor: noop, setSize: noop, render: noop };
  })();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  host.prepend(renderer.domElement);

  // painted grain + vignette over the stage (no post-processing pass needed)
  (function grainOverlay() {
    const c = document.createElement('canvas'); c.width = c.height = 160;
    const g = c.getContext('2d'), img = g.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 52; }
    g.putImageData(img, 0, 0);
    const o = document.createElement('div'); o.className = 'grain'; o.setAttribute('aria-hidden', 'true');
    // large soft blotches like watercolour paper, under the fine grain
    const mottle = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='3' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .46  0 0 0 0 .4  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#m)'/></svg>`);
    o.style.backgroundImage = `radial-gradient(ellipse at 50% 45%, transparent 55%, var(--vignette) 100%), url(${c.toDataURL()}), url("${mottle}")`;
    o.style.backgroundSize = 'auto, 160px 160px, 420px 420px';
    host.appendChild(o);
  })();

  const camera = new THREE.PerspectiveCamera(38, 2, 0.1, 500);
  let scene = new THREE.Scene();
  const colors = {};
  const TOKENS = {
    bg: '--bg', fg: '--fg', muted: '--muted', line: '--line', accent: '--accent', warm: '--warm', bad: '--bad', good: '--good',
    c1: '--c1', c2: '--c2', c3: '--c3', c4: '--c4', neutral: '--neutral',
    ink: '--ink', shade: '--shade', brass: '--brass', copper: '--copper', wood: '--wood', paper: '--paper',
    subj: '--subj', verb: '--verb', verb2: '--verb2', obj: '--obj', conn: '--conn', skyTop: '--sky-top', skyLow: '--sky-low',
  };
  // a course with AKOO.film uses the film look (shared/film.js): real materials and light instead of ink and paint
  const useFilm = !!(window.AKOO && window.AKOO.film && window.FILM && renderer.getContext);
  function readColors() { for (const k in TOKENS) { colors[k] = new THREE.Color(css(TOKENS[k]) || '#888'); if (useFilm) colors[k].convertSRGBToLinear(); } }
  readColors();
  const FILM = useFilm ? window.FILM.engine({ renderer, phone, colors, host }) : null;
  let cast = null; // the film Akoo sharing the scene (set by shared/kit.js): reacts to pops and speaks along

  let frameFns = [], themeFns = [], tags = [], anims = [], current = null, fitBox = null;
  let W = 1, H = 1;
  const camBase = new THREE.Vector3();

  renderer.shadowMap.enabled = true; if (!FILM) renderer.shadowMap.type = THREE.PCFShadowMap; // crisp edges suit cel shading
  const SUN = FILM ? FILM.sunDir : new THREE.Vector3(0.62, 0.78, 0.3).normalize(); // near the toon shader's light, a little lower so shadows read
  let key = null, ground = null;
  function addLights(s, id) {
    if (FILM) { key = FILM.enter(s, id); ground = makeGround(); s.add(ground.root); return; }
    s.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.85));
    key = new THREE.DirectionalLight(0xffffff, 0.75); key.position.set(4, 10, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    s.add(key, key.target);
    ground = makeGround(); s.add(ground.root);
  }

  function fitCamera() {
    if (!fitBox) return;
    const { w, h, target } = fitBox;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const dist = Math.max((h / 2) / Math.tan(vfov / 2), (w / 2) / Math.tan(hfov / 2)) * 1.04;
    const dir = (fitBox.dir || new THREE.Vector3(0, 0.45, 1)).clone().normalize();
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    camBase.copy(camera.position); fitBox.dist = dist;
  }

  function resize() {
    W = host.clientWidth; H = host.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    fitCamera();
  }
  new ResizeObserver(resize).observe(host);

  // ---------- painterly toon shading ----------
  const NOISE = `
    float hash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float vnoise(vec3 x) {
      vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
    }`;
  // three's shadow-map chunks are pulled in so toon meshes catch cel shadows from the key light
  const TOON_V = `
    #include <common>
    #include <shadowmap_pars_vertex>
    varying vec3 vN; varying vec3 vW;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0); vW = worldPosition.xyz;
      vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      vec3 transformedNormal = normalMatrix * normal;
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }`;
  // the scene "paints on" left to right when a lesson opens: uReveal sweeps across uRx (world x range)
  const REVEAL = { value: 9 }, RX = { value: new THREE.Vector2(-5, 5) };
  const REVEAL_GLSL = `uniform float uReveal; uniform vec2 uRx;
    bool hidden(vec3 w, float lead) { return (w.x - uRx.x) / max(uRx.y - uRx.x, 0.001) + (vnoise(w * 2.5) - 0.5) * 0.35 > uReveal + lead; }`;
  const TOON_F = `
    uniform vec3 uColor; uniform vec3 uShade; uniform vec3 uWarm; uniform float uGrain; uniform float uRim; uniform float uEmit;
    varying vec3 vN; varying vec3 vW;
    #include <common>
    #include <packing>
    #include <lights_pars_begin>
    #include <shadowmap_pars_fragment>
    #include <shadowmask_pars_fragment>
    ${NOISE}
    ${REVEAL_GLSL}
    void main() {
      if (hidden(vW, 0.0)) discard;
      vec3 n = normalize(vN);
      if (!gl_FrontFacing) n = -n;
      vec3 L = normalize(vec3(0.45, 0.85, 0.4));
      float brush = vnoise(vW * vec3(5.0, 1.3, 5.0) + n * 2.0) - 0.5;      // stretched brush strokes wobble the band edges
      float d = dot(n, L) + brush * 0.24;
      d = min(d, mix(-0.2, d, step(0.5, getShadowMask())));               // a cast shadow drops straight into the shadow band
      vec3 sh = mix(uColor * 0.4, uShade, 0.42);                         // cool teal-violet shadow
      vec3 mid = mix(uColor * 0.84, uShade, 0.07);
      vec3 lit = mix(uColor, uWarm, 0.2) * 1.06;                         // warm amber light
      vec3 c = d < 0.05 ? sh : (d < 0.55 ? mid : lit);
      vec3 V = normalize(cameraPosition - vW);
      float r = 1.0 - max(dot(n, V), 0.0);
      c = mix(c, uWarm * 1.1, smoothstep(0.64, 0.7, r) * uRim * 0.55);    // warm rim light
      float paper = vnoise(vW * 23.0) * 0.5 + vnoise(vW * 6.0) * 0.5;
      c *= 0.93 + paper * 0.13;
      c *= 1.0 + (hash(vec3(floor(gl_FragCoord.xy), 3.0)) - 0.5) * uGrain;
      c = mix(c, uColor * 1.25, uEmit);
      gl_FragColor = vec4(c, 1.0);
    }`;
  const INK_V = `
    uniform float uT; uniform float uMode; varying vec3 vW;
    void main() {
      vec3 dir = uMode < 0.5 ? normal : (uMode < 1.5 ? sign(position) : normalize(position + vec3(0.0001)));
      vec4 w = modelMatrix * vec4(position + dir * uT, 1.0); vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  // the ink line is drawn a little ahead of the paint
  const INK_F = `uniform vec3 uInk; varying vec3 vW; ${NOISE} ${REVEAL_GLSL} void main() { if (hidden(vW, 0.04)) discard; gl_FragColor = vec4(uInk, 1.0); }`;

  let tracked = []; // materials that follow theme tokens
  const resolve = c => (typeof c === 'string' && colors[c]) ? colors[c].clone() : new THREE.Color(c);
  function toon(color) {
    if (FILM) return FILM.material(color);
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), {
        uColor: { value: resolve(color) }, uShade: { value: colors.shade.clone() }, uWarm: { value: colors.warm.clone() },
        uGrain: { value: 0.09 }, uRim: { value: 1 }, uEmit: { value: 0 }, uReveal: REVEAL, uRx: RX,
      }),
      vertexShader: TOON_V, fragmentShader: TOON_F, lights: true,
    });
    m.userData.key = typeof color === 'string' && colors[color] ? color : null;
    m.userData.toon = true;
    m.setColor = c => { m.userData.key = typeof c === 'string' && colors[c] ? c : null; m.uniforms.uColor.value.copy(resolve(c)); };
    tracked.push(m);
    return m;
  }
  function inkMat(geometry, scale) {
    const t = geometry.type;
    const mode = /Box/.test(t) ? 1 : /Cylinder|Cone/.test(t) ? 2 : 0;
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: { value: (phone ? 0.022 : 0.032) * (scale || 1) * (0.85 + Math.random() * 0.3) }, uMode: { value: mode }, uInk: { value: colors.ink.clone() }, uReveal: REVEAL, uRx: RX },
      vertexShader: INK_V, fragmentShader: INK_F, side: THREE.BackSide,
    });
    m.userData.ink = true; tracked.push(m);
    return m;
  }
  function solid(geometry, color, opts) {
    opts = opts || {};
    if (FILM) return FILM.solid(geometry, color, opts);
    const mesh = new THREE.Mesh(geometry, toon(color));
    if (opts.ink !== false) {
      const hull = new THREE.Mesh(geometry, inkMat(geometry, opts.ink));
      hull.userData.hull = true; hull.raycast = () => {};
      mesh.add(hull);
    }
    return mesh;
  }
  function retheme() {
    if (FILM) FILM.theme();
    tracked.forEach(m => {
      if (m.userData.toon) {
        if (m.userData.film) return;
        if (m.userData.key) m.uniforms.uColor.value.copy(colors[m.userData.key]);
        m.uniforms.uShade.value.copy(colors.shade); m.uniforms.uWarm.value.copy(colors.warm);
      } else if (m.userData.ink) m.uniforms.uInk.value.copy(colors.ink);
      else if (m.userData.floor) paintFloor(m);
      else if (m.userData.sky) { m.uniforms.uTop.value.copy(colors.skyTop); m.uniforms.uLow.value.copy(colors.skyLow); m.uniforms.uGlow.value.copy(colors.warm); }
      else if (m.userData.key && m.color) m.color.copy(colors[m.userData.key]);
    });
  }

  // ---------- ground: a painted tabletop under every scene, catching cel shadows ----------
  const FLOOR_V = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FLOOR_F = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uInk; uniform float uFade; varying vec2 vUv; varying vec3 vW; ${NOISE}
    void main(){
      float r = length(vUv - 0.5) * 2.0;
      float s = vnoise(vec3(vW.x * 0.8, 0.0, vW.z * 3.5)) * 0.6 + vnoise(vW * 4.0) * 0.4;   // dragged brush strokes
      float edge = r + (vnoise(vW * 1.6) - 0.5) * 0.3;                                  // ragged painted edge
      vec3 c = mix(uA, uB, s);
      c = mix(c, uInk, smoothstep(0.62, 0.86, edge) * 0.3);
      c *= 0.94 + vnoise(vW * 18.0) * 0.1;
      gl_FragColor = vec4(c, (1.0 - smoothstep(0.74, 1.0, edge)) * uFade);
    }`;
  function paintFloor(m) {
    // a wood-toned wash pulled toward the horizon colour, so it sits in both dusk and daylight
    m.uniforms.uA.value.copy(colors.wood).lerp(colors.skyLow, 0.5).lerp(colors.skyTop, 0.12);
    m.uniforms.uB.value.copy(colors.wood).lerp(colors.skyLow, 0.32).multiplyScalar(1.06);
    if (colors.bg.getHSL({}).l < 0.3) { m.uniforms.uA.value.multiplyScalar(1.3); m.uniforms.uB.value.multiplyScalar(1.4); } // lift it off the dusk sky
    m.uniforms.uInk.value.copy(colors.ink);
    if (ground) ground.shadow.material.color.copy(colors.ink);
  }
  function makeGround() {
    const root = new THREE.Group(); root.visible = false;
    if (FILM) { const t = FILM.floor(); root.add(t); root.userData.back = t.userData.back; const off = { scale: { setScalar() {} } }; return { root, floor: off, shadow: off, fm: { uniforms: { uFade: {} } }, cur: null, tgt: null, frames: 0 }; }
    const fm = new THREE.ShaderMaterial({
      uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uInk: { value: new THREE.Color() }, uFade: { value: 1 } },
      vertexShader: FLOOR_V, fragmentShader: FLOOR_F, transparent: true, depthWrite: false,
    });
    fm.userData.floor = true; tracked.push(fm);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 72), fm);
    floor.rotation.x = -Math.PI / 2; floor.renderOrder = -2;
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShadowMaterial({ color: colors.ink.clone(), opacity: 0.5, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.004; shadow.receiveShadow = true; shadow.renderOrder = -1;
    root.add(floor, shadow);
    const g = { root, floor, shadow, fm, cur: null, tgt: null, frames: 0 };
    paintFloor(fm);
    return g;
  }
  const gbox = new THREE.Box3(), tbox = new THREE.Box3();
  // find what the scene is made of: toon meshes cast shadows and set the size of the tabletop
  function scanGround() {
    gbox.makeEmpty();
    scene.traverse(o => {
      if (!o.isMesh) return;
      if (o.userData.hull) { o.castShadow = false; return; }
      const m = o.material;
      if (m && m.userData && m.userData.toon && o.visible && o.parent && o.parent.visible) {
        o.castShadow = !o.userData.noCast; o.receiveShadow = !o.userData.noCast;
        if (!o.userData.noGround) { tbox.setFromObject(o); gbox.union(tbox); }
      }
    });
    if (gbox.isEmpty()) { ground.tgt = null; return; }
    const c = gbox.getCenter(new THREE.Vector3()), sz = gbox.getSize(new THREE.Vector3());
    ground.tgt = { x: c.x, y: gbox.min.y - 0.02, z: c.z, r: Math.max(FILM ? 5.5 : 0, Math.min(40, Math.max(sz.x, sz.z) * 0.5 + 1.3)), h: sz.y };
  }
  function tickGround(dt, snap) {
    if (!ground) return;
    if (snap || ++ground.frames % 20 === 0) scanGround();
    const t = ground.tgt;
    if (!t) { ground.root.visible = false; return; }
    if (!ground.cur || snap) ground.cur = Object.assign({}, t);
    const c = ground.cur, k = 1 - Math.exp(-dt * 5);
    for (const n of ['x', 'y', 'z', 'r', 'h']) c[n] += (t[n] - c[n]) * k;
    ground.root.visible = !scene.userData.noFloor;
    ground.root.position.set(c.x, c.y, c.z);
    ground.floor.scale.setScalar(c.r);
    ground.shadow.scale.setScalar(c.r);
    key.target.position.set(c.x, c.y, c.z);
    key.position.copy(key.target.position).addScaledVector(SUN, 20);
    const sc = key.shadow.camera, R = c.r + c.h * 0.6;
    if (Math.abs(sc.right - R) > 0.05) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 45; sc.updateProjectionMatrix(); }
  }

  // a lesson opens: ink draws on, paint follows left to right, the tabletop fades up, letters last
  function intro() {
    tickGround(0, true);
    if (FILM || reduce || gbox.isEmpty()) { REVEAL.value = 9; ground.fm.uniforms.uFade.value = 1; return; }
    RX.value.set(gbox.min.x, gbox.max.x);
    REVEAL.value = -0.5; ground.fm.uniforms.uFade.value = 0;
    const faces = new Set();
    scene.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.map) faces.add(o.material); });
    faces.forEach(m => { m.userData.op = m.opacity; m.opacity = 0; });
    anims.push({ t: 0, d: 0.95, f: k => {
      const q = SMOOTH ? k : Math.floor(k * 14) / 14; // stepped only when not SMOOTH
      REVEAL.value = k >= 1 ? 9 : -0.5 + q * 1.95;
      ground.fm.uniforms.uFade.value = Math.min(1, k * 2.2);
      faces.forEach(m => { m.opacity = m.userData.op * Math.max(0, Math.min(1, (q - 0.55) / 0.35)); });
    } });
    const mine = current;
    setTimeout(() => { if (current === mine && REVEAL.value < 9) { REVEAL.value = 9; ground.fm.uniforms.uFade.value = 1; faces.forEach(m => { m.opacity = m.userData.op; }); } }, 3000);
  }

  // painted frame around the stage: a lesson tab and a tally of rule changes (the inked corners were removed 28 Nov)
  const chrome = document.createElement('div');
  chrome.className = 'frame'; chrome.setAttribute('aria-hidden', 'true');
  chrome.innerHTML = '<span class="lbl"></span><span class="ctr"></span>';
  host.appendChild(chrome);
  let tally = 0, lastPop = -1;
  function bumpTally() {
    const now = performance.now();
    if (now - lastPop > 250) { tally++; const el = chrome.querySelector('.ctr'); el.textContent = '✎ ' + tally; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    lastPop = now;
  }

  // ---------- word blocks ----------
  const ROLE = { subj: 'subj', verb: 'verb', verb2: 'verb2', obj: 'obj', conn: 'conn', neg: 'c4', punct: 'brass', plain: 'wood', bad: 'bad', e: 'subj', en: 'verb2', er: 'obj', es: 'conn', em: 'verb' };
  const BH = 0.8, BD = 0.5, PX = 128, WPP = (BH * 0.72) / PX; // world units per canvas pixel
  const live = []; // blocks to repaint when web fonts finish loading
  const FONT = '700 78px Inter, "Helvetica Neue", Arial, sans-serif';
  function roundBox(w, h, d, r) {
    const g = new THREE.BoxGeometry(w, h, d, 10, 8, 6), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3();
    const snap = (x, half) => { const e = half - r, a = Math.abs(x) / half; return Math.sign(x) * (a > 0.999 ? half : e * Math.min(1, a / 0.8) + (a > 0.8 ? (a - 0.8) / 0.2 * r : 0)); };
    for (let i = 0; i < p.count; i++) {
      v.set(snap(p.getX(i), w / 2), snap(p.getY(i), h / 2), snap(p.getZ(i), d / 2));
      c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)));
      v.sub(c); if (v.lengthSq() < 1e-9) v.set(n.getX(i), n.getY(i), n.getZ(i)); v.normalize();
      n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
    }
    g.type = 'RoundBox'; return g;
  }
  function wordBlock(word, role) {
    const group = new THREE.Group(), pivot = new THREE.Group(); group.add(pivot);
    const canvas = document.createElement('canvas'); canvas.height = PX;
    const g2 = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4; tex.minFilter = THREE.LinearFilter;
    const faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    let box = null, face = null, trim = null, film = null;
    const api = { group, pivot, word: null, role: null, width: 1, mesh: null };
    function paint() {
      g2.font = FONT;
      const tw = Math.ceil(g2.measureText(api.word).width);
      canvas.width = Math.max(64, tw + 40); canvas.height = PX;
      g2.font = FONT; g2.textAlign = 'center'; g2.textBaseline = 'middle';
      g2.clearRect(0, 0, canvas.width, PX);
      // painted lettering: a dark ink offset, then cream paint with a dry-brush edge
      g2.fillStyle = 'rgba(12,14,20,0.55)'; g2.fillText(api.word, canvas.width / 2 + 3, PX / 2 + 5);
      g2.fillStyle = api.role === 'punct' ? '#17120d' : '#f7ecd4'; g2.fillText(api.word, canvas.width / 2, PX / 2 + 2);
      g2.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 26; i++) { g2.fillStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.2})`; g2.fillRect(Math.random() * canvas.width, Math.random() * PX, 2 + Math.random() * 18, 1.5); }
      g2.globalCompositeOperation = 'source-over';
      tex.needsUpdate = true;
      return canvas.width * WPP;
    }
    api.set = (w, r) => {
      if (w === api.word && (r || api.role) === api.role && box) return api;
      const roleChanged = r && r !== api.role;
      api.word = w; if (r) api.role = r;
      const fw = paint();
      const bw = Math.max(0.8, fw + 0.2);
      if (FILM) {
        if (film) { pivot.remove(film); film.userData.free(); }
        api.width = bw; film = FILM.block(w, api.role, bw); pivot.add(film); box = api.mesh = film.userData.body;
        return api;
      }
      if (!box || Math.abs(bw - api.width) > 1e-3) {
        api.width = bw;
        if (box) { pivot.remove(box); box.geometry.dispose(); }
        if (face) { pivot.remove(face); face.geometry.dispose(); }
        if (trim) { pivot.remove(trim); trim.geometry.dispose(); }
        box = solid(roundBox(bw, BH, BD, 0.12), ROLE[api.role] || 'wood');
        trim = solid(new THREE.BoxGeometry(bw + 0.06, 0.12, BD + 0.06), 'brass', { ink: 0.6 });
        trim.position.y = -BH / 2 - 0.02;
        face = new THREE.Mesh(new THREE.PlaneGeometry(fw, BH * 0.72), faceMat);
        face.position.z = BD / 2 + 0.006;
        pivot.add(box, trim, face);
        api.mesh = box;
      } else if (roleChanged) box.material.setColor(ROLE[api.role] || 'wood');
      face.material = faceMat;
      return api;
    };
    api.set(word, role);
    live.push(api);
    return api;
  }
  // word-block lettering is measured on a canvas, so remount once the web font is in (keeps block widths right)
  let fontReady = !document.fonts;
  if (document.fonts) document.fonts.load(FONT, 'Aä').then(() => { if (!fontReady) { fontReady = true; if (current) show(current.s.id, true); } }).catch(() => { fontReady = true; });

  // springs with overshoot (stepped at 12 fps only when not SMOOTH)
  function words(spec) {
    const blocks = {}, order = [];
    const root = new THREE.Group();
    spec.forEach(([key, word, role]) => {
      const b = wordBlock(word, role);
      b.base = word; b.key = key;
      b.st = { p: new THREE.Vector3(0, 3, 0), v: new THREE.Vector3(), tp: new THREE.Vector3(0, 3, 0), s: 0, sv: 0, ts: 0 };
      b.group.scale.setScalar(0.001);
      root.add(b.group); blocks[key] = b; order.push(key);
    });
    scene.add(root);
    let acc = 0;
    const row = { root, blocks, size: { w: 1, h: 1 } };
    row.arrange = (keys, o) => {
      o = o || {};
      const gap = o.gap != null ? o.gap : 0.16, maxW = o.maxW || 1e9, lh = BH + 0.45;
      const isTight = k => blocks[k].role === 'punct' || !!(o.tight && o.tight.includes(k));
      // capitalise the first word of the sentence, keep the rest as written
      keys.forEach((k, i) => {
        const b = blocks[k], base = (o.text && o.text[k]) || b.base;
        b.base = base;
        const w = (i === 0 && o.cap !== false) ? base.charAt(0).toUpperCase() + base.slice(1) : base;
        b.set(w, o.roles && o.roles[k]);
      });
      const lines = [[]]; let lw = 0;
      keys.forEach(k => {
        const b = blocks[k], w = b.width;
        const tight = isTight(k);
        const need = (lines[lines.length - 1].length ? (tight ? 0.04 : gap) : 0) + w;
        if (lw + need > maxW && lines[lines.length - 1].length && !tight) { lines.push([]); lw = 0; }
        const cur = lines[lines.length - 1];
        lw += (cur.length ? (tight ? 0.04 : gap) : 0) + w;
        cur.push(k);
      });
      let wmax = 0;
      lines.forEach((ln, li) => {
        let tot = 0; ln.forEach((k, i) => tot += blocks[k].width + (i ? (isTight(k) ? 0.04 : gap) : 0));
        wmax = Math.max(wmax, tot);
        let x = -tot / 2;
        ln.forEach((k, i) => {
          const b = blocks[k];
          if (i) x += isTight(k) ? 0.04 : gap;
          b.st.tp.set(x + b.width / 2, -li * lh - (b.role === 'punct' ? BH * 0.3 : 0), 0);
          b.st.ts = b.role === 'punct' ? 0.55 : 1;
          if (o.lift && o.lift[k]) b.st.tp.y += o.lift[k];
          x += b.width;
        });
      });
      order.forEach(k => { if (!keys.includes(k)) { const b = blocks[k]; b.st.tp.y = b.st.p.y + 1.6; b.st.ts = 0; } });
      if (reduce || o.snap) order.forEach(k => { const st = blocks[k].st; st.p.copy(st.tp); st.s = st.ts; st.v.set(0, 0, 0); st.sv = 0; apply(blocks[k]); });
      row.size = { w: wmax, h: lines.length * lh };
      return row.size;
    };
    function apply(b) { b.group.position.copy(b.st.p); b.group.scale.setScalar(Math.max(0.001, b.st.s)); b.group.visible = b.st.s > 0.01; }
    onFrameInternal(dt => {
      const K = 140, D = 13;
      order.forEach(k => {
        const st = blocks[k].st;
        const a = st.tp.clone().sub(st.p).multiplyScalar(K).addScaledVector(st.v, -D);
        st.v.addScaledVector(a, dt); st.p.addScaledVector(st.v, dt);
        st.sv += ((st.ts - st.s) * K - st.sv * D) * dt; st.s += st.sv * dt;
      });
      acc += dt;
      if (reduce || SMOOTH || acc >= 1 / 12) { acc = 0; order.forEach(k => apply(blocks[k])); }
    });
    return row;
  }

  // a rule "fires": smear stretch, painted spark strokes, short ink speed line
  function pop(target, o) {
    o = o || {};
    const obj = target.pivot || target.group || target;
    bumpTally();
    if (reduce) {
      // no motion: a brief paint-colour flash instead
      const m = target.mesh && target.mesh.material;
      if (m && m.uniforms) { m.uniforms.uEmit.value = 0.6; anims.push({ t: 0, d: 0.5, f: (k) => { m.uniforms.uEmit.value = 0.6 * (1 - k); } }); }
      return;
    }
    if (o.quiet) return; // the scene does its own reaction; only the tally counts
    if (FILM) { // the block hops and lands with weight, and Akoo reacts
      const y0 = obj.userData.y0 != null ? obj.userData.y0 : (obj.userData.y0 = obj.position.y), c0 = obj.userData.s0 || (obj.userData.s0 = obj.scale.clone()), isBlock = !!target.pivot, mt = target.mesh && target.mesh.material;
      anims.push({ t: 0, d: 0.75, f: k => {
        const a = k < 0.14 ? -0.16 * Math.sin(k / 0.14 * Math.PI / 2) : k < 0.56 ? 0.13 * Math.sin((k - 0.14) / 0.42 * Math.PI) - 0.16 * Math.max(0, 1 - (k - 0.14) / 0.08) : -0.15 * Math.exp(-(k - 0.56) * 11) * Math.cos((k - 0.56) * 30);
        const up = k > 0.14 && k < 0.56 ? Math.sin((k - 0.14) / 0.42 * Math.PI) : 0;
        obj.scale.set(c0.x * (1 - a * 0.55), c0.y * (1 + a), c0.z * (1 - a * 0.55)); if (isBlock) obj.position.y = y0 + up * 0.34 + (a < 0 ? a * 0.38 : 0);
        if (mt && mt.uniforms) mt.uniforms.uEmit.value = 0.35 * Math.sin(Math.min(1, k * 1.4) * Math.PI);
        if (k >= 1) { obj.scale.copy(c0); if (isBlock) obj.position.y = y0; }
      } });
      const wp = new THREE.Vector3(); obj.getWorldPosition(wp); if (cast) cast.react(wp);
      return;
    }
    const s0 = obj.scale.clone();
    anims.push({ t: 0, d: 0.42, f: k => {
      const q = SMOOTH ? k : Math.floor(k * 10) / 10;
      const sx = q < 0.25 ? 1 + 0.4 * (q / 0.25) : 1 + 0.4 * Math.exp(-(q - 0.25) * 9) * Math.cos((q - 0.25) * 18);
      const sy = 2 - sx;
      obj.scale.set(s0.x * sx, s0.y * Math.max(0.6, sy), s0.z);
      if (k >= 1) obj.scale.copy(s0);
    } });
    const wp = new THREE.Vector3(); obj.getWorldPosition(wp);
    const col = colors.accent.clone();
    const n = phone ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.06), new THREE.MeshBasicMaterial({ color: col, transparent: true, side: THREE.DoubleSide, depthTest: false }));
      m.rotation.z = ang; m.position.copy(wp); m.renderOrder = 5;
      const dir = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0.2);
      scene.add(m);
      anims.push({ t: 0, d: 0.45, f: k => {
        const q = Math.floor(k * 6) / 6;
        m.position.copy(wp).addScaledVector(dir, 0.55 + q * (o.spread || 0.9));
        m.material.opacity = 1 - q;
        if (k >= 1) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
      } });
    }
    // a ring of paint spreads across the tabletop under the change
    if (ground && ground.root.visible) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(wp.x, ground.root.position.y + 0.012, wp.z); ring.renderOrder = -1;
      scene.add(ring);
      anims.push({ t: 0, d: 0.6, f: k => {
        const q = Math.floor(k * 8) / 8;
        ring.scale.setScalar(0.5 + q * 1.6); ring.material.opacity = 0.7 * (1 - q);
        if (k >= 1) { scene.remove(ring); ring.geometry.dispose(); ring.material.dispose(); }
      } });
    }
    const line = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.05), new THREE.MeshBasicMaterial({ color: colors.ink.clone(), transparent: true, opacity: 0.8, depthTest: false }));
    line.position.copy(wp).add(new THREE.Vector3(-(target.width || 1) / 2 - 0.8, 0.12, 0.3)); line.renderOrder = 4;
    scene.add(line);
    anims.push({ t: 0, d: 0.3, f: k => { line.material.opacity = 0.8 * (1 - k); line.scale.x = 1 - k * 0.6; if (k >= 1) { scene.remove(line); line.geometry.dispose(); line.material.dispose(); } } });
  }

  // painted sky sphere + drifting motes
  function backdrop(o) {
    o = o || {};
    if (FILM) return {}; // the place behind the scene comes with the light
    const m = new THREE.ShaderMaterial({
      uniforms: { uTop: { value: colors.skyTop.clone() }, uLow: { value: colors.skyLow.clone() }, uGlow: { value: colors.warm.clone() } },
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uLow; uniform vec3 uGlow; varying vec3 vD; ${NOISE}
        void main(){
          float y = vD.y;
          float strokes = vnoise(vec3(vD.x * 3.0, y * 14.0, vD.z * 3.0)) * 0.5 + vnoise(vD * 9.0) * 0.5;
          vec3 c = mix(uLow, uTop, smoothstep(-0.25, 0.55, y + (strokes - 0.5) * 0.18));
          c = mix(c, uGlow, smoothstep(0.25, 0.0, abs(y - 0.02 + (strokes - 0.5) * 0.06)) * 0.28);
          c *= 0.92 + strokes * 0.14;
          gl_FragColor = vec4(c, 1.0);
        }`,
      side: THREE.BackSide, depthWrite: false,
    });
    m.userData.sky = true; tracked.push(m);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), m);
    sky.renderOrder = -10; scene.add(sky);
    const N = phone ? 36 : 90, R = o.radius || 9;
    const pos = new Float32Array(N * 3), seed = [];
    for (let i = 0; i < N; i++) { seed.push(Math.random() * 100); pos[i * 3] = (Math.random() - 0.5) * R * 2; pos[i * 3 + 1] = Math.random() * R * 0.8 - 1; pos[i * 3 + 2] = (Math.random() - 0.5) * R * 1.2 - 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: colors.warm.clone(), size: phone ? 0.07 : 0.06, transparent: true, opacity: 0.75, depthWrite: false });
    pm.userData.key = 'warm'; tracked.push(pm);
    const motes = new THREE.Points(g, pm); motes.position.copy(o.center || new THREE.Vector3()); scene.add(motes);
    if (!reduce) onFrameInternal((dt, t) => {
      const q = SMOOTH ? t : Math.floor(t * 12) / 12;
      for (let i = 0; i < N; i++) { pos[i * 3 + 1] += 0.08 * dt; pos[i * 3] += Math.sin(q * 0.7 + seed[i]) * 0.004; if (pos[i * 3 + 1] > R * 0.8) pos[i * 3 + 1] = -1; }
      g.attributes.position.needsUpdate = true;
    });
    return { sky, motes };
  }

  // ---------- speech ----------
  const CFG = window.AKOO || {};
  const VLANG = (CFG.voice || 'de').toLowerCase();
  const VMAIN = { de: 'de-DE', fr: 'fr-FR', es: 'es-ES' }[VLANG] || VLANG;
  let deVoice = null; // the course-language voice (name kept from the German-only days)
  const lc = v => String(v.lang).replace('_', '-').toLowerCase();
  // One voice per language, no menu. German: Apple's Anna (Mac, iPhone, iPad), then Google Deutsch (Chrome on
  // Windows / Android). French: Google français (Chrome). Spanish: Apple's Mónica, then Google español. Otherwise the browser's best built-in voice:
  // natural / premium / enhanced first, the main region over others, Apple's novelty voices (Eddy, Grandpa …) never.
  const NOVELTY = /^(eddy|flo|grandma|grandpa|jacques|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox)\b/i;
  const FIRST = { de: /^anna\b/i, es: /^m[oó]nica\b/i }[VLANG]; // a named first choice, ahead of Google
  const vscore = v => (FIRST && FIRST.test(v.name) ? 2000 : 0)
    + (/google/i.test(v.name) ? 1000 : 0)
    + (lc(v) === VMAIN.toLowerCase() ? 100 : 0)
    + (/premium|enhanced|natural|neural/i.test(v.name) ? 60 : 0)
    + (/microsoft/i.test(v.name) ? 20 : 0)
    - (NOVELTY.test(v.name) ? 200 : 0);
  try { localStorage.removeItem('akoo:voice'); } catch (e) { /* the old Voice menu's saved choice is no longer used */ }
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const list = window.speechSynthesis.getVoices().filter(v => lc(v) === VLANG || lc(v).startsWith(VLANG + '-')).sort((a, b) => vscore(b) - vscore(a));
    deVoice = list[0] || null;
    document.documentElement.classList.toggle('has-voice', !!deVoice);
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
    else window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function say(text, o) {
    if (cast) cast.say(text);
    if (!deVoice) return false;
    const s = window.speechSynthesis; s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = deVoice; u.lang = deVoice.lang || VMAIN; u.rate = (o && o.rate) || 0.9;
    if (o && o.fail) u.onerror = e => { if (!/^(canceled|interrupted)$/.test(e.error)) o.fail(e.error); };
    s.speak(u); return true;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.say[data-say]'); if (b) say(b.dataset.say); });

  // ---------- quiz ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gap = s => esc(s).replace(/___/g, '<span class="gap" aria-label="Lücke">&nbsp;&nbsp;&nbsp;&nbsp;</span>');
  function shuffle(a, seed) { a = a.slice(); let x = seed || 7; for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = Math.floor(x / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // quiz wording comes from the course config (AKOO.ui.quiz), defaulting to German
  const QZ = Object.assign({ correct: 'richtig', perfect: 'perfekt!', again: 'Nochmal', right: 'Richtig.', wrong: 'Nicht ganz.', check: 'Prüfen', undo: 'Zurück' }, (CFG.ui && CFG.ui.quiz) || {});
  // where to go after a lesson's quiz: this week's typing practice (if it has one), then the next week
  function nextSteps(foot, id) {
    const i = scenes.findIndex(s => s.id === id), s = scenes[i], next = scenes[i + 1];
    if (!s) return;
    const typing = window.AkooTyping && s.typing && s.vocab;
    const html = (typing ? `<a class="btn" href="#tippen-${id}">Practise typing</a>` : '')
      + (next ? `<a class="btn${typing ? ' ghost' : ''}" href="#${next.id}">Next: ${wk(next)} · ${next.title} →</a>` : '');
    if (html) foot.insertAdjacentHTML('beforeend', `<p class="qnext">${html}</p>`);
  }
  function quiz(el, qs, lessonId) {
    let score = 0, done = 0; const missed = [];
    el.innerHTML = `<ol class="quiz"></ol><div class="qfoot"><p class="score" aria-live="polite">0 / ${qs.length} ${QZ.correct}</p><p class="best"></p><button type="button" class="btn ghost qreset">${QZ.again}</button></div>`;
    const ol = el.querySelector('.quiz'), scoreEl = el.querySelector('.score'), bestEl = el.querySelector('.best');
    el.querySelector('.qreset').addEventListener('click', () => quiz(el, qs, lessonId));
    const P = lessonId && window.AkooProgress;
    const showBest = l => { bestEl.textContent = l && l.tries ? `Best: ${l.best}/${qs.length} · ${l.tries} ${l.tries === 1 ? 'try' : 'tries'}${l.done ? ' · ✓ finished' : ''}` : ''; };
    if (P) showBest(P.lesson(lessonId));
    const finish = (li, ok, q) => {
      done++; if (ok) score++; else missed.push([...ol.children].indexOf(li) + 1); // question number as shown
      if (window.AkooReview) AkooReview.record(q.lesson || lessonId, q, ok); // missed questions come back on a spaced schedule
      if (q.onAnswer) q.onAnswer(ok); // e.g. the placement test scoring each level
      li.classList.add(ok ? 'right' : 'wrong');
      if (ok && !reduce) { li.classList.remove('splash'); void li.offsetWidth; li.classList.add('splash'); }
      const why = li.querySelector('.why');
      why.innerHTML = `<strong>${ok ? QZ.right : QZ.wrong}</strong> ${q.why}`;
      why.hidden = false;
      scoreEl.textContent = `${score} / ${qs.length} ${QZ.correct}` + (done === qs.length ? (score === qs.length ? ` · ${QZ.perfect}` : ` · try again with “${QZ.again}”`) : '');
      if (P && done === qs.length) showBest(P.quiz(lessonId, score));
      if (lessonId && done === qs.length) nextSteps(el.querySelector('.qfoot'), lessonId);
      if (lessonId && done === qs.length && window.AkooStats) AkooStats.event(score >= ((window.AkooProgress && AkooProgress.PASS) || 4) ? 'quiz-pass' : 'quiz-try', lessonId);
      // one anonymous row per finished lesson quiz: which question numbers were missed shows the hard ones
      if (lessonId && done === qs.length && window.AkooStats && AkooStats.score) AkooStats.score({ test: 'quiz', lesson: lessonId, right: score, total: qs.length, missed: missed.sort((a, b) => a - b) });
    };
    qs.forEach((q, qi) => {
      const li = document.createElement('li'); li.className = 'q';
      li.innerHTML = `<p class="qt">${gap(q.q)}</p>${q.hint ? `<p class="qh">${esc(q.hint)}</p>` : ''}<div class="opts"></div><p class="why" hidden></p>`;
      const opts = li.querySelector('.opts');
      if (q.type === 'order') {
        const built = document.createElement('div'); built.className = 'built'; built.setAttribute('aria-label', 'Your sentence');
        const pool = document.createElement('div'); pool.className = 'pool';
        const row = document.createElement('div'); row.className = 'qrow';
        const check = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: QZ.check });
        const clear = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost', textContent: QZ.undo });
        let locked = false;
        let tiles = shuffle(q.tiles, qi * 31 + q.tiles.length);
        if (tiles.join(' ') === [].concat(q.a)[0]) tiles = tiles.slice(1).concat(tiles[0]);
        tiles.forEach(t => {
          const b = Object.assign(document.createElement('button'), { type: 'button', className: 'opt tile', textContent: t });
          b.addEventListener('click', () => { if (locked) return; (b.parentNode === pool ? built : pool).appendChild(b); });
          pool.appendChild(b);
        });
        clear.addEventListener('click', () => { if (locked) return; [...built.children].forEach(b => pool.appendChild(b)); });
        check.addEventListener('click', () => {
          if (locked || !built.children.length) return;
          locked = true;
          const got = [...built.children].map(b => b.textContent).join(' ');
          const answers = Array.isArray(q.a) ? q.a : [q.a];
          const ok = answers.includes(got);
          check.disabled = clear.disabled = true;
          finish(li, ok, ok ? q : Object.assign({}, q, { why: `Correct order: <em>${esc(answers[0])}</em>. ${q.why}` }));
        });
        row.append(check, clear);
        opts.append(built, pool, row);
      } else {
        // options are shown in a shuffled (but stable) order so the answer isn't always in the same place
        const order = shuffle(q.opts.map((_, i) => i).filter(i => i !== q.a), qi * 17 + q.q.length);
        order.splice((qi * 2 + q.q.length) % q.opts.length, 0, q.a);
        const btns = {};
        order.forEach(i => {
          const o = q.opts[i];
          const b = Object.assign(document.createElement('button'), { type: 'button', className: 'opt', textContent: o });
          btns[i] = b;
          b.addEventListener('click', () => {
            if (li.dataset.done) return; li.dataset.done = '1';
            b.classList.add(i === q.a ? 'is-right' : 'is-wrong');
            btns[q.a].classList.add('is-right');
            [...opts.children].forEach(x => x.setAttribute('aria-disabled', 'true'));
            finish(li, i === q.a, q);
          });
          opts.appendChild(b);
        });
        if (q.idk) { // an honest "not yet" (the placement test): counts as a miss and shows the answer
          const b = Object.assign(document.createElement('button'), { type: 'button', className: 'opt idk', textContent: q.idk });
          b.addEventListener('click', () => {
            if (li.dataset.done) return; li.dataset.done = '1';
            btns[q.a].classList.add('is-right');
            [...opts.children].forEach(x => x.setAttribute('aria-disabled', 'true'));
            finish(li, false, q);
          });
          opts.appendChild(b);
        }
      }
      ol.appendChild(li);
    });
  }

  const v = new THREE.Vector3();
  function onFrameInternal(f) { frameFns.push(f); }
  const ctx = {
    THREE, renderer, camera, host, controls, colors, css, reduce, phone,
    get scene() { return scene; },
    onFrame: f => frameFns.push(f),
    onTheme: f => themeFns.push(f),
    fit(w, h, target, dir) { if (FILM) w = Math.max(w, FILM.minW); fitBox = { w, h, target: target || new THREE.Vector3(), dir }; fitCamera(); },
    tag(html) { const el = document.createElement('div'); el.className = 'tag'; el.innerHTML = html; host.appendChild(el); tags.push(el); return el; },
    place(el, vec) {
      v.copy(vec).project(camera);
      const hidden = v.z > 1;
      // keep the label inside the stage: tags are centred on their point, so clamp by half their width
      const half = el.offsetWidth / 2 + 8; let x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
      // a big plate never sits on Akoo's face: it slides to the free side, or goes above
      const f = FILM && !hidden && cast && cast.face && /\b(q|plate)\b/.test(el.className) ? cast.face() : null;
      if (f) {
        const s = v.copy(f.p).project(camera), fx = (s.x + 1) / 2 * W, fy = (1 - s.y) / 2 * H, r = f.r * camera.projectionMatrix.elements[5] * H / 2 / f.p.distanceTo(camera.position), hh = el.offsetHeight / 2 + 4, x0 = half * 2 < W ? Math.min(Math.max(x, half), W - half) : x;
        if (Math.abs(x0 - fx) < half + r && Math.abs(y - fy) < hh + r) {
          const right = fx + r + half, left = fx - r - half;
          if (x0 >= fx && right + half <= W) x = right; else if (x0 < fx && left >= half) x = left; else if (right + half <= W) x = right; else if (left >= half) x = left; else y = Math.max(hh, fy - r - hh);
        }
      }
      el.style.left = (half * 2 < W ? Math.min(Math.max(x, half), W - half) : x) + 'px';
      el.style.top = y + 'px';
      el.style.visibility = hidden ? 'hidden' : '';
    },
    twos: t => SMOOTH ? t : Math.floor(t * 12) / 12,
    smooth: SMOOTH,
    toon, solid, wordBlock, words, pop, backdrop, say, quiz,
    film: FILM, soft: g => FILM ? FILM.soft(g) : g, blocks: live,
    get cast() { return cast; }, set cast(c) { cast = c; },
    get portrait() { return W / H < (FILM ? 1.3 : 1.05); },
  };

  function disposeScene(s) {
    s.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
    });
  }

  function unmount(next) {
    if (current && current.handle && current.handle.dispose) { try { current.handle.dispose(); } catch (e) { console.error(e); } }
    frameFns = []; themeFns = []; anims = []; tracked = []; live.length = 0; cast = null;
    tags.forEach(t => t.remove()); tags = [];
    controls.innerHTML = '';
    disposeScene(scene);
    scene = new THREE.Scene(); addLights(scene, next);
    fitBox = null; REVEAL.value = 9;
    camera.position.set(0, 4, 12); camera.lookAt(0, 0, 0);
  }

  // ---------- nav + routing ----------
  const nav = document.getElementById('nav');
  const WEEKS = CFG.levels || { 0: "Start here", 1: "A1 · Beginner", 2: "A2 · Elementary", 3: "B1 · Intermediate" };
  const wk = s => s.label || (s.day ? `Wk ${s.day}` : "Intro");

  // Each level folds open and shut (idea from learner feedback AK-0003). Which levels are open is remembered per course;
  // on a first visit only "Start here" and the level of the lesson being shown are open.
  const FOLD_KEY = `akoo:${CFG.lang || 'x'}:open`;
  const foldGet = () => { try { const v = JSON.parse(localStorage.getItem(FOLD_KEY)); return Array.isArray(v) ? v : null; } catch (e) { return null; } };
  const foldSave = () => { try { localStorage.setItem(FOLD_KEY, JSON.stringify([...nav.querySelectorAll('details.wk[open]')].map(d => d.dataset.week))); } catch (e) { /* not saved */ } };
  // set each level open or shut: the saved state, or on a first visit only "Start here" and the current lesson's level
  function applyFold() {
    const saved = foldGet(), first = decodeURIComponent(location.hash.slice(1)).split('/')[0];
    const cur = scenes.find(s => s.id === first), curWeek = String(cur ? cur.week : 0);
    nav.querySelectorAll('details.wk').forEach(d => {
      const w = d.dataset.week;
      d.open = saved ? saved.includes(w) : (w === '0' || w === curWeek);
    });
    if (cur) openLevelOf(cur.id);
  }
  function openLevelOf(id) {
    const a = nav.querySelector(`a[data-id="${CSS.escape(id)}"]`), d = a && a.closest('details.wk');
    if (d && !d.open) { d.open = true; foldSave(); }
  }

  // the "About Akoo" group under the levels: the site's information pages in one place (also from AK-0003)
  const INFO = [
    ['#akoo', 'How Akoo works'],
    ['#akoo/protect', 'Help the grey parrots'],
    ['../thanks/', 'Thanks'],
    ['../privacy/', 'Privacy'],
    ['../', 'All languages'],
  ];

  function buildNav() {
    scenes.sort((a, b) => a.day - b.day);
    let html = '';
    Object.keys(WEEKS).map(Number).forEach(w => {
      html += `<details class="wk" data-week="${w}"><summary><span class="eyebrow">${WEEKS[w]}<span class="cnt"></span></span></summary><ol>`;
      scenes.filter(s => s.week === w).forEach(s => { html += `<li><a href="#${s.id}" data-id="${s.id}"><span class="d">${wk(s)}</span><span class="t">${s.title}</span><span class="mk" aria-hidden="true"></span></a></li>`; });
      html += '</ol></details>';
    });
    html += `<details class="wk info" data-week="info"><summary><span class="eyebrow">About Akoo</span></summary><ol>`
      + INFO.map(([href, t]) => `<li><a href="${href}"><span class="t">${t}</span></a></li>`).join('')
      + `<li><button type="button" class="navfb"><span class="t">Send feedback</span></button></li></ol></details>`;
    nav.innerHTML = html;
    applyFold();
    nav.querySelectorAll('details.wk').forEach(d => d.addEventListener('toggle', foldSave));
    // feedback.js loads after this file, so look it up on click
    nav.querySelector('.navfb').addEventListener('click', () => { if (window.AkooFeedback) AkooFeedback.open('site'); });
    paintProgress();
  }

  // ✓ = finished (quiz 4/5+), • = quiz tried but not passed yet (just opening a lesson shows nothing); level headings show "finished / total"
  function paintProgress() {
    const P = window.AkooProgress; if (!P) return;
    nav.querySelectorAll('a[data-id]').forEach(a => {
      const l = P.lesson(a.dataset.id), done = !!(l && l.done), tried = !!(l && l.tries);
      a.classList.toggle('is-done', done);
      a.classList.toggle('is-started', tried && !done);
      const mk = a.querySelector('.mk');
      mk.textContent = done ? '✓' : tried ? '•' : '';
      let note = done ? `finished, best ${l.best}/5` : tried ? `quiz tried, best ${l.best}/5` : '';
      if (l && l.listened) note += (note ? ' · ' : '') + 'podcast listened';
      a.title = note ? note[0].toUpperCase() + note.slice(1) : '';
      a.setAttribute('aria-label', `${a.querySelector('.d').textContent} ${a.querySelector('.t').textContent}${note ? ', ' + note : ''}`);
    });
    nav.querySelectorAll('.wk[data-week]:not(.info)').forEach(w => {
      const cnt = w.querySelector('.cnt'), links = w.querySelectorAll('a[data-id]');
      if (w.dataset.week === '0') { cnt.textContent = ''; return; }
      const n = [...links].filter(a => a.classList.contains('is-done')).length;
      cnt.textContent = n ? ` · ${n}/${links.length}` : '';
    });
  }
  if (window.AkooProgress) window.AkooProgress.onChange(() => { paintProgress(); if (current) paintContinue(current.s); });

  // "Continue" link on the intro page, pointing at the last lesson opened
  function paintContinue(s) {
    const head = document.querySelector('main .head'), old = document.querySelector('.continue');
    if (old) old.remove();
    const P = window.AkooProgress, last = P && P.get().last;
    if (s.id !== 'akoo' || !last) return;
    const t = scenes.find(x => x.id === last.id);
    if (!t || t.id === 'akoo') return;
    head.insertAdjacentHTML('beforeend', `<p class="continue"><a href="#${t.id}">Continue where you left off: ${wk(t)} · ${t.title} →</a></p>`);
  }

  // "Go to quiz" under the lesson title. It scrolls without a new history entry, so Back still leaves the lesson.
  function quizLink(sec, id) {
    const old = document.querySelector('main .head .jump'); if (old) old.remove();
    if (!sec) return;
    sec.id = sec.id || 'quiz';
    document.querySelector('main .head').insertAdjacentHTML('beforeend', `<div class="jump"><a class="btn ghost" href="#${id}/${sec.id}">Go to quiz ↓</a></div>`);
    document.querySelector('.jump a').addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); e.stopPropagation();
      sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      const h = sec.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    });
  }

  function show(id, remount) {
    const s = scenes.find(x => x.id === id) || pages.find(x => x.id === id) || scenes[0];
    const isPage = pages.includes(s);
    if (!s) return;
    if (remount && current && current.s === s) {
      // only the 3D stage and controls are rebuilt; the explainer and quiz progress stay as they are
      unmount(s.id); current = { s };
      resize();
      try { current.handle = s.mount(ctx) || {}; } catch (e) { console.error(e); }
      resize(); tickGround(0, true);
      return;
    }
    unmount(s.id);
    current = { s };
    document.title = `${s.title} · Akoo${CFG.name ? ' ' + CFG.name : ''}`;
    document.getElementById('day').textContent = s.day ? `Week ${s.day} · ${WEEKS[s.week] || ""}` : WEEKS[s.week];
    document.getElementById('title').textContent = s.title;
    document.getElementById('tagline').textContent = s.tagline;
    document.getElementById('prompt').textContent = s.prompt || '';
    const body = document.getElementById('body');
    body.innerHTML = s.body || '';
    const qel = body.querySelector('[data-quiz]');
    if (qel && s.quiz) quiz(qel, s.quiz, s.id);
    quizLink(isPage ? null : qel && s.quiz && qel.closest('section'), s.id);
    if (window.AkooPodcast) window.AkooPodcast.mount(body, s.id); // adds a Hören player if this lesson has an episode
    if (window.AkooVocab) window.AkooVocab.mount(body, s); // word list with listen buttons, if the lesson has vocab
    if (window.AkooTyping) window.AkooTyping.link(body, s); // way into typing practice, if the lesson has it
    if (window.AkooProgress && !isPage) window.AkooProgress.open(s.id, s.id !== 'akoo');
    if (window.AkooReview) AkooReview.today(isPage ? null : s); // "Today: 5 to review"
    if (window.AkooKeep) AkooKeep.show(!isPage); // iPhone and iPad: how to keep progress (shared/keep.js)
    paintContinue(s);
    nav.querySelectorAll('a[data-id]').forEach(a => a.setAttribute('aria-current', a.dataset.id === s.id ? 'page' : 'false'));
    if (!isPage) openLevelOf(s.id); // the lesson being shown is never hidden in a folded level
    const mcur = document.getElementById('mcur'); if (mcur) mcur.textContent = `${wk(s)} · ${s.title}`;
    const i = scenes.indexOf(s);
    const prev = isPage ? null : scenes[i - 1], next = isPage ? null : scenes[i + 1];
    document.getElementById('pager').innerHTML =
      (prev ? `<a href="#${prev.id}">← ${wk(prev)}: ${prev.title}</a>` : '<span></span>') +
      (next ? `<a href="#${next.id}">${wk(next)}: ${next.title} →</a>` : '<span></span>');
    chrome.querySelector('.lbl').textContent = s.id === 'akoo' ? 'Akoo' : `${wk(s)} · ${s.title}`;
    tally = 0; chrome.querySelector('.ctr').textContent = '';
    resize();
    try { current.handle = s.mount(ctx) || {}; }
    catch (e) { console.error(e); controls.innerHTML = '<p class="readout">This scene failed to load.</p>'; }
    resize();
    tally = 0; chrome.querySelector('.ctr').textContent = '';
    intro();
  }

  // #lesson or #lesson/section-id (deep link to a section inside a lesson's page)
  function route(smooth) {
    const [id, anchor] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (!(anchor && current && current.s.id === id)) show(id);
    const target = (anchor && document.getElementById(anchor)) || document.getElementById('top');
    requestAnimationFrame(() => target.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' }));
    if (window.AkooStats && current) AkooStats.page(current.s.id); // counts once per lesson; section links in the same lesson are ignored
  }
  window.addEventListener('hashchange', () => route(true));
  // same-hash clicks fire no hashchange: re-run the route so the link still scrolls
  document.addEventListener('click', e => { const l = e.target.closest('a[href^="#"]'); if (l && l.getAttribute('href') === location.hash) { e.preventDefault(); route(true); } });

  // theme
  function themeChanged() { readColors(); retheme(); themeFns.forEach(f => f()); }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeChanged);
  new MutationObserver(themeChanged).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // loop
  // The loop stops while neither the stage nor its controls are on screen, and draws only while the stage is.
  // (With just the controls in view, timers and readouts still need to run.)
  let last = performance.now(), t = 0, raf = 0;
  const seen = { stage: true, controls: true };
  const wake = () => { if (!raf && (seen.stage || seen.controls)) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(e => { seen[e.target.id] = e.isIntersecting; }); wake(); }, { rootMargin: '120px 0px' });
    io.observe(host); io.observe(controls);
  }
  function frame(now) {
    raf = 0;
    if (!seen.stage && !seen.controls) return; // wake() starts it again
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; t += dt;
    for (const f of frameFns) { try { f(dt, t); } catch (e) { console.error(e); frameFns = frameFns.filter(x => x !== f); } }
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i]; a.t += dt; const k = Math.min(1, a.t / a.d);
      try { a.f(k); } catch (e) { console.error(e); }
      if (k >= 1) anims.splice(i, 1);
    }
    // slow, smooth camera drift
    if (fitBox && !reduce) {
      const d = (fitBox.dist || 10) * 0.018;
      camera.position.set(camBase.x + Math.sin(t * 0.23) * d, camBase.y + Math.sin(t * 0.17) * d * 0.5, camBase.z);
      camera.lookAt(fitBox.target);
    }
    tickGround(dt, false);
    if (FILM) FILM.frame(camera, dt, ground && ground.root.visible ? ground.root : null);
    if (seen.stage) renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  window.addEventListener('DOMContentLoaded', () => {
    addLights(scene);
    buildNav();
    route(false);
    wake();
  });
})();
