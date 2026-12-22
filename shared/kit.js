/* Akoo shared 3D kit: helpers every course's scenes use (exported on window.GK).
 * Loaded after shared/app.js and before a course's scenes/*.js. Language-neutral; the listen-button
 * wording comes from window.AKOO.ui (set by each course page).
 */
(function () {
  'use strict';

  // ---------- shared kit ----------
  function kit(ctx) {
    const T = ctx.THREE, K = { T }, tags = [], timers = [];
    K.V = (x, y, z) => new T.Vector3(x, y, z);
    K.f = (dt, rate) => ctx.reduce ? 1 : 1 - Math.exp(-(rate || 6) * dt);
    K.box = (w, h, d, col, o) => ctx.solid(new T.BoxGeometry(w, h, d), col, o);
    K.cyl = (rt, rb, h, col, seg, o) => ctx.solid(new T.CylinderGeometry(rt, rb, h, seg || 20), col, o);
    K.sph = (r, col, o) => ctx.solid(new T.SphereGeometry(r, 22, 16), col, o);
    K.at = (obj, x, y, z, parent) => { obj.position.set(x, y, z); (parent || ctx.scene).add(obj); return obj; };
    K.resize = (mesh, w, h, d) => {
      const g = new T.BoxGeometry(w, h, d);
      mesh.geometry.dispose(); mesh.geometry = g;
      mesh.children.forEach(c => { if (c.userData.hull) c.geometry = g; });
    };
    K.emit = (mesh, v) => { if (mesh && mesh.material && mesh.material.uniforms) mesh.material.uniforms.uEmit.value = v; };
    // frame-based delay so nothing fires into the next scene after unmount
    K.after = (sec, fn) => timers.push({ t: sec, fn });
    ctx.onFrame(dt => { for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } } });

    K.tag = (html, pos, cls) => {
      const el = ctx.tag(html); if (cls) el.classList.add(cls);
      const t = { el, pos: pos.clone(), on: true, h: html, obj: null };
      t.show = b => { if (t.on !== b) { t.on = b; el.style.display = b ? '' : 'none'; } return t; };
      t.set = h => { if (t.h !== h) { t.h = h; el.innerHTML = h; } return t; };
      tags.push(t); return t;
    };
    const wp = new T.Vector3(), lp = new T.Vector3();
    ctx.onFrame(() => tags.forEach(t => {
      if (!t.on) return;
      if (t.obj) { t.obj.getWorldPosition(wp); wp.add(t.pos); ctx.place(t.el, wp); } else ctx.place(t.el, t.pos);
      // a tag with .to gets an ink leader line down to that point
      if (t.to) {
        lp.copy(t.to).project(ctx.camera);
        const y = (1 - lp.y) / 2 * ctx.host.clientHeight;
        const len = y - parseFloat(t.el.style.top) - t.el.offsetHeight / 2 - 3;
        t.el.style.setProperty('--lead', Math.max(0, len) + 'px');
      }
    }));

    K.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    // ---- controls: every toy control is a real button, so Tab, Enter and Space work everywhere ----
    // A polite live region says what each change did ("Kasus: Dativ. “dem” moved to position 3. …"),
    // so the toys can be followed without seeing the stage. The visible readout itself is not live.
    let live = null, action = '';
    K.announce = msg => {
      if (!msg) return;
      if (!live || !live.isConnected) { live = K.el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status'); ctx.controls.appendChild(live); }
      live.textContent = '';
      setTimeout(() => { if (live) live.textContent = msg; }, 60); // re-set so the same message is read again
    };
    const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
    K.btn = (label, fn, ghost) => {
      const b = K.el('button', 'btn' + (ghost ? ' ghost' : ''), label);
      b.type = 'button';
      b.addEventListener('click', e => { action = b.getAttribute('aria-label') || plain(label); fn(e); flush(); });
      ctx.controls.appendChild(b); return b;
    };
    // an on/off chip (aria-pressed); fn(on) runs on every change
    K.toggle = (label, init, fn) => {
      const b = K.el('button', 'chip', label); b.type = 'button';
      let on = !!init; b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => { on = !on; b.setAttribute('aria-pressed', String(on)); action = `${plain(label)}: ${on ? 'on' : 'off'}`; fn(on); flush(); });
      ctx.controls.appendChild(b); return b;
    };
    // one-of-many chips: a radio group. Tab reaches the chosen chip; arrow keys (and Home/End) move and choose.
    K.chips = (label, opts, init, fn) => {
      const wrap = K.el('div', 'group');
      const lid = 'g' + Math.random().toString(36).slice(2, 8);
      wrap.innerHTML = `<span class="lbl" id="${lid}">${label}</span>`;
      const row = K.el('div', 'row'); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-labelledby', lid);
      const name = plain(label);
      const bs = opts.map(o => {
        const b = K.el('button', 'chip', o.label); b.type = 'button'; b.setAttribute('role', 'radio');
        if (o.aria) b.setAttribute('aria-label', o.aria);
        b.addEventListener('click', () => { set(o.v); action = `${name}: ${o.aria || plain(o.label)}`; fn(o.v); flush(); });
        row.appendChild(b); return [o.v, b];
      });
      row.addEventListener('keydown', e => {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: 'first', End: 'last' };
        if (!(e.key in keys)) return;
        e.preventDefault();
        const i = bs.findIndex(([, b]) => b === document.activeElement), d = keys[e.key], n = bs.length;
        const j = d === 'first' ? 0 : d === 'last' ? n - 1 : ((i < 0 ? 0 : i) + d + n) % n;
        bs[j][1].focus(); bs[j][1].click();
      });
      function set(v) {
        const any = bs.some(([k]) => k === v);
        bs.forEach(([k, b], i) => { const on = k === v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!any && i === 0) ? 0 : -1; });
      }
      wrap.appendChild(row); set(init); ctx.controls.appendChild(wrap);
      return { set };
    };
    // the readout under the stage. When its sentence changes, the live region says how (word moves, swaps).
    let out = null, lastSentence = null, lastLine = '', pending = false;
    const lineOf = r => { const c = r.cloneNode(true); c.querySelectorAll('button, .novoice').forEach(x => x.remove()); return plain(c.innerHTML.split(/<br\s*\/?>/i)[0]); };
    const sentOf = r => { const d = r.querySelector('.de'); return d ? plain(d.innerHTML) : null; };
    function flush() {
      if (!out) { if (action) K.announce(action + '.'); action = ''; return; }
      pending = false;
      const sent = sentOf(out), line = lineOf(out);
      const parts = [];
      if (action) parts.push(action + '.');
      if (sent != null && lastSentence != null && sent !== lastSentence) { const m = describe(lastSentence, sent); if (m) parts.push(m); }
      if (line && line !== lastLine) parts.push(line);
      lastSentence = sent; lastLine = line; action = '';
      K.announce(parts.join(' '));
    }
    K.readout = () => {
      const r = K.el('div', 'readout'); ctx.controls.appendChild(r);
      queueMicrotask(() => { if (r.parentNode === ctx.controls) ctx.controls.appendChild(r); });
      out = r;
      // changes made without a kit control (stage clicks, timers) are announced too, once per change
      new MutationObserver(() => {
        if (lastSentence == null && !lastLine) { lastSentence = sentOf(r); lastLine = lineOf(r); return; } // first paint: silent
        if (!pending) { pending = true; queueMicrotask(() => { if (pending) flush(); }); }
      }).observe(r, { childList: true, subtree: true, characterData: true });
      return r;
    };
    // sentence text from a word row
    K.sentence = (row, keys) => keys.map(k => row.blocks[k]).reduce((s, b) => s + (b.role === 'punct' ? '' : (s ? ' ' : '')) + b.word, '');
    // re-run a layout when the stage flips between portrait and landscape
    K.onPortrait = fn => { let p = ctx.portrait; ctx.onFrame(() => { if (ctx.portrait !== p) { p = ctx.portrait; fn(); } }); };
    return K;
  }

  // "“ich” moved to position 3" / "“wohne” became “wohnst”": what changed between two sentences
  function describe(a, b) {
    const words = s => s.split(/\s+/).map(w => w.replace(/^[„“”"«»(]+|[.,!?;:…»“”")]+$/g, '')).filter(Boolean);
    const A = words(a), B = words(b), lo = w => w.toLowerCase();
    if (!A.length || !B.length) return '';
    const same = A.length === B.length && A.map(lo).sort().join(' ') === B.map(lo).sort().join(' ');
    if (same) {
      const used = new Set(), moves = [];
      B.forEach((w, j) => {
        const i = A.findIndex((x, k) => !used.has(k) && lo(x) === lo(w));
        used.add(i);
        if (i !== j && moves.length < 3) moves.push(`“${w}” moved to position ${j + 1}`);
      });
      return moves.length ? moves.join(', ') + '.' : '';
    }
    if (A.length === B.length) {
      const ch = [];
      B.forEach((w, j) => { if (lo(w) !== lo(A[j]) && ch.length < 3) ch.push(`“${A[j]}” became “${w}”`); });
      return ch.length ? ch.join(', ') + '.' : '';
    }
    return '';
  }

  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const attr = s => String(s).replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const SPK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.5c1 .8 1 4.2 0 5M12.8 3.8c2 1.8 2 6.6 0 8.4" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
  // listen buttons and the "no voice" note come from the course config (window.AKOO.ui), defaulting to German
  const UI = Object.assign({ listen: 'hören', listenLabel: 'Anhören', novoice: 'No German voice was found on this device, so the ▶ hören buttons are hidden.' }, (window.AKOO && window.AKOO.ui) || {});
  const say = de => `<button type="button" class="say" data-say="${attr(de)}" aria-label="${UI.listenLabel}: ${attr(de)}">${SPK}▶ ${UI.listen}</button>`;
  const ex = items => `<p class="novoice">${UI.novoice}</p><ul class="ex">${items.map(([de, en]) => `<li><span class="de">${de} ${say(de)}</span><span class="en">${en}</span></li>`).join('')}</ul>`;
  const table = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const R = (role, s) => `<span class="r-${role}">${s}</span>`;

  // a simple brass gear: hub + teeth, facing the camera (axis = z)
  function gear(K, r, teeth, col) {
    const T = K.T, g = new T.Group();
    const hub = K.cyl(r, r, 0.3, col, 28); hub.rotation.x = Math.PI / 2; g.add(hub);
    const axle = K.cyl(r * 0.25, r * 0.25, 0.4, 'copper', 14); axle.rotation.x = Math.PI / 2; g.add(axle);
    for (let i = 0; i < teeth; i++) {
      const a = i / teeth * Math.PI * 2;
      const tth = K.box(0.22, 0.26, 0.28, col, { ink: 0.6 });
      tth.position.set(Math.cos(a) * (r + 0.1), Math.sin(a) * (r + 0.1), 0); tth.rotation.z = a;
      g.add(tth);
    }
    return g;
  }


  function makeFigure(K, col) {
    const T = K.T, g = new T.Group(), parts = {};
    [-0.17, 0.17].forEach(x => K.at(K.cyl(0.11, 0.09, 0.95, col, 12), x, 0.48, 0, g));
    parts.torso = K.at(K.cyl(0.36, 0.3, 0.95, col, 16), 0, 1.42, 0, g);
    parts.head = K.at(K.sph(0.27, 'paper'), 0, 2.15, 0, g);
    K.at(K.sph(0.28, 'wood'), 0, 2.24, -0.04, g).scale.set(1, 0.6, 1);
    parts.hands = [];
    [-0.46, 0.46].forEach(x => {
      const arm = K.cyl(0.08, 0.07, 0.85, col, 10); arm.position.set(x, 1.35, 0.12); arm.rotation.x = -0.5; g.add(arm);
      const hand = K.sph(0.1, 'paper'); hand.position.set(x, 0.98, 0.36); g.add(hand); parts.hands.push(hand);
    });
    g.userData.parts = parts;
    return g;
  }

  // ---------- shared phase 2/3 helpers ----------
  // A sentence row that animates when only the order/text changes, and rebuilds when the set of blocks changes.
  function stageRow(ctx, K, o) {
    o = o || {};
    let row = null, sig = '';
    const api = { size: { w: 1, h: 1 }, keys: [] };
    api.show = (tokens, keys, opt) => {
      opt = opt || {};
      const s = tokens.map(t => t[0]).join('|');
      let snap = !!opt.snap;
      if (s !== sig) {
        if (row) {
          ctx.scene.remove(row.root);
          row.root.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material && !Array.isArray(x.material)) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } });
        }
        row = ctx.words(tokens); sig = s; snap = true;
        if (o.pos) row.root.position.copy(o.pos);
      }
      api.row = row;
      const text = {}, roles = {};
      tokens.forEach(([k, t, r]) => { text[k] = t; roles[k] = r; });
      Object.assign(text, opt.text || {}); Object.assign(roles, opt.roles || {});
      api.keys = keys || tokens.map(t => t[0]); api.tight = opt.tight || [];
      api.size = row.arrange(api.keys, { text, roles, maxW: ctx.portrait ? (o.maxP || 6.6) : (o.maxW || 30), snap, tight: opt.tight, cap: opt.cap });
      api.lines = Math.max(1, Math.round(api.size.h / 1.25));
      return api.size;
    };
    api.b = k => row.blocks[k];
    api.sentence = () => api.keys.reduce((s, k) => { const b = row.blocks[k]; return s + ((b.role === 'punct' || api.tight.includes(k)) ? '' : (s ? ' ' : '')) + b.word; }, '');
    // world-space target position of a block (no need to wait for the spring)
    api.at = k => row.root.position.clone().add(row.blocks[k].st.tp);
    api.pop = (keys, delay) => K.after(delay == null ? 0.32 : delay, () => keys.forEach(k => { if (row.blocks[k] && api.keys.includes(k)) ctx.pop(row.blocks[k]); }));
    return api;
  }

  // a wooden bench under a row (resized to the row)
  function bench(ctx, K) {
    const top = K.at(K.box(8, 0.3, 1.6, 'wood'), 0, -0.65, 0);
    const rail = K.at(K.box(8, 0.08, 0.1, 'brass', { ink: 0.6 }), 0, -0.48, 0.82);
    return (size, lines, base) => {
      base = base || K.V();
      K.resize(top, size.w + 1.2, 0.3, 1.6); top.position.set(base.x, base.y - (lines - 1) * 1.25 - 0.65, base.z);
      K.resize(rail, size.w + 1.2, 0.08, 0.1); rail.position.set(base.x, top.position.y + 0.17, base.z + 0.82);
    };
  }

  // a glowing painted arc (tube) between two points; returns { set(a, b, h), hide() }
  function arc(ctx, K, key) {
    const T = K.T;
    const mat = new T.MeshBasicMaterial({ color: ctx.colors[key || 'accent'].clone(), transparent: true, opacity: 0.85 });
    mat.userData.key = key || 'accent';
    let mesh = null;
    const api = {
      set(a, b, h) {
        api.hide();
        const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += h == null ? 1.1 : h;
        const curve = new T.QuadraticBezierCurve3(a, mid, b);
        mesh = new T.Mesh(new T.TubeGeometry(curve, 32, 0.045, 6, false), mat);
        ctx.scene.add(mesh);
        if (!ctx.reduce) { mesh.scale.setScalar(0.001); let k = 0; ctx.onFrame(dt => { if (!mesh || k >= 1) return; k = Math.min(1, k + dt / 0.35); const q = Math.round(k * 6) / 6; mesh.scale.setScalar(Math.max(0.001, q)); mesh.position.copy(mid).multiplyScalar(1 - q); }); }
      },
      hide() { if (mesh) { ctx.scene.remove(mesh); mesh.geometry.dispose(); mesh = null; } },
    };
    return api;
  }

  // a brass piston that stamps down onto a point ("the rule presses something in")
  function piston(ctx, K) {
    const T = K.T, g = new T.Group();
    K.at(K.cyl(0.08, 0.08, 3, 'brass', 10), 0, 1.9, 0, g);
    K.at(K.cyl(0.32, 0.32, 0.4, 'copper', 18), 0, 0.2, 0, g);
    K.at(K.box(0.7, 0.12, 0.5, 'brass'), 0, 0, 0, g);
    ctx.scene.add(g);
    const st = { x: 0, y: 3, tx: 0, ty: 3, hit: 0 };
    g.position.set(0, 3, 0);
    ctx.onFrame((dt, t) => {
      st.x += (st.tx - st.x) * K.f(dt, 7);
      if (st.hit > 0) { st.hit -= dt; }
      const dy = st.hit > 0 ? Math.sin((1 - st.hit / 0.45) * Math.PI) * -0.9 : 0;
      if (ctx.reduce || ctx.smooth || Math.floor(t * 12) !== Math.floor((t - dt) * 12)) g.position.set(st.x, st.ty + dy, st.z || 0);
    });
    return {
      group: g,
      park(x, y, z) { st.tx = x; st.ty = y; st.z = z || 0; },
      strike(x, y, z) { st.tx = x; st.ty = y + 1.15; st.z = z || 0; if (!ctx.reduce) st.hit = 0.45; },
    };
  }

  // One sentence row on a bench, driven by chips. cfg.build(state) -> { tokens, keys, text?, roles?, tag, pop?, en?, note }
  function chipScene(ctx, cfg) {
    const K = kit(ctx);
    ctx.backdrop({ center: K.V(0, 0, -2) });
    const S = stageRow(ctx, K, { pos: K.V(0, 0, 0) });
    const fitBench = bench(ctx, K);
    const tag = K.tag('', K.V(0, 1.4, 0), 'q');
    const st = Object.assign({}, cfg.state);
    let first = true;
    const out = K.readout();
    function render() {
      const b = cfg.build(st);
      const size = S.show(b.tokens, b.keys, { snap: first, text: b.text, roles: b.roles, cap: b.cap, tight: b.tight });
      fitBench(size, S.lines);
      ctx.fit(Math.max(7.5, size.w + 2), 4.1 + size.h, K.V(0, 0.45 - (S.lines - 1) * 0.62, 0), K.V(0, 0.48, 1));
      // the tag points at the block the rule changes, and its added ending is picked out
      const pk = b.pop && b.pop.find(k => S.keys.includes(k));
      if (pk) { const p = S.at(pk); tag.pos.set(p.x, p.y + 1.3, p.z); tag.to = K.V(p.x, p.y + 0.44, p.z); }
      else { tag.pos.set(0, 1.4, 0); tag.to = null; }
      tag.el.classList.toggle('lead', !!pk && !!b.tag);
      const th = b.tag || '';
      tag.set(/</.test(th) ? th : th.replace(/(\+\s*)(\S+)\s*$/, '$1<em>$2</em>'));
      if (!first && b.pop) S.pop(b.pop);
      first = false;
      const s = S.sentence();
      out.innerHTML = `<span class="de">${s}</span> ${say(s)}${b.en ? ` <span>· ${b.en}</span>` : ''}<br>${b.note || ''}`;
    }
    cfg.chips.forEach(c => K.chips(c.label, c.opts, st[c.key], v => { st[c.key] = v; render(); }));
    render();
    K.onPortrait(render);
  }

  // ---------- Week 3: the film-style cafe (models, materials and light come from shared/film.js) ----------
  // A damped spring: x chases t. kick() adds speed, so a hit overshoots and settles by itself.
  function spring(k, d, x) { return { k, d, x: x || 0, v: 0, t: x || 0, kick(v) { this.v += v; }, step(h) { this.v += ((this.t - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; } }; }
  const stepAll = (list, dt) => { const n = Math.max(1, Math.ceil(dt / 0.012)); for (let q = 0; q < n; q++) for (const s of list) s.step(dt / n); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // Akoo as an actor. Every joint is a spring, so nothing stops dead: the head leads, wings and tail follow.
  // An act is a list of [seconds, pose]; a pose gives joint targets and holds until the next one. Between acts
  // Akoo breathes, blinks and glances around, or watches whatever look() points at.
  // The body itself (FILM.akoo) is attached when it has loaded; until then the acting runs unseen.
  function bird(ctx, K) {
    const T = K.T, g = new T.Group(), HEAD = K.V(0, 0.52, 0.05); let m = null;

    const J = { yaw: spring(170, 17), pitch: spring(190, 16), roll: spring(130, 13), sq: spring(260, 15), lean: spring(90, 11), bow: spring(110, 12), wing: spring(150, 11, 0.1), tip: spring(90, 8), tail: spring(80, 6), jaw: spring(700, 34), lid: spring(900, 52), brow: spring(220, 18), worry: spring(160, 17), fluff: spring(170, 12), wide: spring(200, 18) };
    const all = Object.values(J), REST = { yaw: 0, pitch: 0, roll: 0, sq: 0, lean: 0, bow: 0, wing: 0.1, jaw: 0, lid: 0, brow: 0, worry: 0, fluff: 0, wide: 0 };
    const rnd = (a, z) => a + Math.random() * (z - a), v = new T.Vector3();
    let act = null, at = 0, pose = {}, y = 0, vy = 0, air = false, target = null, glance = { yaw: 0.2, pitch: 0, roll: 0 }, nextGlance = 1.5, nextBlink = 2, blink = 0, nextFidget = 8, land = () => {};
    const play = steps => { if (ctx.reduce) return; act = steps.slice(); at = 0; pose = {}; };
    const api = g.userData = {
      attach(model) { m = model; g.add(m.g); draw(); },
      look(o) { if (o !== target) { target = o; if (o) J.lid.kick(4); } }, // a Vector3 that may keep moving, or null
      onLand(f) { land = f; },
      busy: () => !!act,
      say(word) { // wind up, then one beak clap per syllable
        const n = clamp((String(word).match(/[aeiouyäöüàâéèêëîïôûùáíóúœ]+/gi) || [1]).length, 1, 6), a = [[0, { sq: -0.07, pitch: -0.2, brow: 0.5 }]];
        for (let i = 0; i < n; i++) a.push([0.1 + i * 0.19, { jaw: 1, pitch: 0.2, sq: 0.06, wing: i ? 0.16 : 0.5, brow: 0.7 }], [0.2 + i * 0.19, { jaw: 0.1, pitch: -0.04, sq: -0.03, wing: 0.12, brow: 0.4 }]);
        a.push([0.12 + n * 0.19, { lid: 0.35 }], [0.42 + n * 0.19, null]); play(a);
      },
      grab() { if (!act) play([[0, { bow: 0.16, sq: 0.05, brow: 0.9, wide: 1, wing: 0.05 }], [0.45, null]]); },
      yes() { // crouch, leap, flap, land, enjoy it
        play([[0, { sq: -0.24, bow: 0.2, pitch: 0.25, wing: -0.02, lid: 0.3 }], [0.2, { jump: 3.7, sq: 0.24, bow: -0.08, pitch: -0.35, wing: 1.9, brow: 1, wide: 0.7, jaw: 0.8 }],
          [0.32, { sq: 0.1, wing: 0.5, pitch: -0.2, jaw: 0.9, brow: 1 }], [0.44, { sq: 0.12, wing: 1.8, pitch: -0.1, jaw: 0.6, brow: 1 }], [0.6, { wing: 0.9, sq: 0, lid: 0.45, brow: 0.8 }],
          [0.8, { wing: 0.15, lid: 0.55, roll: 0.22, brow: 0.7 }], [1.05, { lid: 0.55, roll: -0.18, brow: 0.7 }], [1.35, { lid: 0.3, roll: 0.05, brow: 0.3 }], [1.6, null]]);
      },
      no() { // a start, a head shake, then a puzzled tilt back at the words
        const o = { worry: 1, brow: 0.5 };
        play([[0, Object.assign({}, o, { bow: -0.16, pitch: -0.16, wide: 1, fluff: 1, wing: 0.4, sq: 0.08 })], [0.24, Object.assign({ yaw: 0.5, fluff: 0.5, own: 1 }, o)], [0.38, Object.assign({ yaw: -0.5, fluff: 0.3, own: 1 }, o)], [0.52, Object.assign({ yaw: 0.36, own: 1 }, o)], [0.66, Object.assign({ yaw: -0.22, own: 1 }, o)],
          [0.84, Object.assign({}, o, { roll: 0.42, bow: 0.14, lean: -0.06 })], [1.7, null]]);
      },
      hello() { play([[0, { sq: -0.1, bow: 0.1, lid: 0.6 }], [0.16, { sq: 0.1, wingR: 2.2, roll: 0.16, brow: 0.9 }], [0.36, { wingR: 1.5, roll: 0.16, brow: 0.9 }], [0.54, { wingR: 2.2, roll: 0.2, brow: 0.9, lid: 0.35 }], [0.74, { wingR: 1.5, roll: 0.16, lid: 0.35 }], [0.95, null]]); },
      ruffle() { play([[0, { fluff: 1, sq: -0.06, lid: 0.8, bow: 0.06 }], [0.22, { fluff: 1, roll: 0.24, lid: 1, wing: 0.4 }], [0.3, { fluff: 1, roll: -0.24, lid: 1, wing: 0.3 }], [0.38, { fluff: 0.9, roll: 0.22, lid: 1, wing: 0.4 }], [0.46, { fluff: 0.6, roll: -0.16, lid: 1, wing: 0.25 }], [0.6, { sq: 0.05, brow: 0.4 }], [0.9, null]]); },
      stretch() { play([[0, { sq: -0.08, lean: 0.05 }], [0.25, { sq: 0.1, wingR: 1.5, lean: 0.14, roll: -0.2, lid: 0.7 }], [1.1, { lid: 0.2 }], [1.35, null]]); },
    };
    function draw() {
      if (!m) return;
      const j = J, inv = 1 / Math.sqrt(Math.max(0.5, 1 + j.sq.x)), fl = 1 + Math.max(0, j.fluff.x) * 0.1, F = m.FY;
      m.foot.scale.set(inv * fl, 1 + j.sq.x, inv * fl); m.foot.rotation.set(j.bow.x, 0, j.lean.x); m.foot.position.y = -F + y;
      m.toes.forEach(c => { c.position.y = -F + Math.max(0, y - 0.02) * 0.94; });
      m.head.rotation.set(j.pitch.x, j.yaw.x, j.roll.x); m.jaw.rotation.x = 0.1 + clamp(j.jaw.x, 0, 1.1) * 0.5;
      m.tail.rotation.set(0.1 + j.tail.x * 0.8, 0, -j.lean.x * 1.4);
      m.wings.forEach(({ s, w, tip }) => { const o = j.wing.x - 0.1 + (s < 0 ? wr.x : 0); w.rotation.z = s * Math.max(-0.05, o); w.rotation.x = -o * 0.12; tip.rotation.z = s * clamp((o - j.tip.x + 0.1) * -0.35, -0.5, 0.5); });
      m.lids(clamp(1 - j.lid.x, 0, 1) + j.wide.x * 0.12, 0); m.gaze(ex.x, ey.x);
      m.brows.forEach((b, i) => { const s = i ? -1 : 1, a = -s * j.worry.x * 0.2, c = Math.cos(a), n = Math.sin(a), px = 0.2 * s, py = 0.52; b.rotation.z = a; b.position.set(px - (px * c - py * n), py - (px * n + py * c) + j.brow.x * 0.03 - Math.min(0.02, j.lid.x * 0.02), 0.004); });
    }
    const ex = spring(420, 34), ey = spring(420, 34), wr = spring(150, 11); all.push(ex, ey, wr);
    ctx.onFrame((dt, q) => {
      if (ctx.reduce) return;
      // --- what to look at
      let yaw = glance.yaw, pitch = glance.pitch, roll = glance.roll;
      if (target) { g.worldToLocal(v.copy(target)); v.sub(HEAD); yaw = clamp(Math.atan2(v.x, Math.max(0.2, v.z)), -1.15, 1.15); pitch = clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.5, 0.62); roll = clamp(-yaw * 0.12, -0.2, 0.2); }
      else if ((nextGlance -= dt) < 0) {
        const old = glance.yaw; nextGlance = rnd(0.9, 3.4); glance = { yaw: rnd(-0.75, 0.95), pitch: rnd(-0.12, 0.28), roll: Math.random() < 0.35 ? rnd(-0.3, 0.3) : 0 };
        if (Math.abs(old - glance.yaw) > 0.6) blink = 0.13; // eyes shut through a big turn
      }
      if ((nextBlink -= dt) < 0) { blink = 0.12; nextBlink = Math.random() < 0.2 ? 0.28 : rnd(1.8, 4.6); }
      blink = Math.max(0, blink - dt);
      if (!act && !target && (nextFidget -= dt) < 0) { nextFidget = rnd(7, 13); api[Math.random() < 0.55 ? 'ruffle' : 'stretch'](); }
      // --- the act
      if (act) {
        at += dt;
        while (act && act.length && at >= act[0][0]) { pose = act.shift()[1]; if (!pose) { act = null; pose = {}; } else if (pose.jump) { vy = pose.jump; air = true; } }
      }
      for (const n in REST) J[n].t = pose[n] != null ? pose[n] : REST[n];
      wr.t = pose.wingR ? pose.wingR - 0.1 : 0;
      if (!pose.own) J.yaw.t = yaw; J.pitch.t += pitch * (act ? 0.6 : 1); J.roll.t += roll;
      if (!act) { J.sq.t = Math.sin(q * 2.1) * 0.014; J.wing.t += Math.sin(q * 2.1 - 0.7) * 0.02; }
      if (blink > 0) J.lid.t = 1;
      ex.t = clamp((yaw - J.yaw.x) * 2.2 + yaw * 0.35, -1, 1); ey.t = clamp(-(pitch - J.pitch.x) * 1.6 - pitch * 0.5, -1, 1); // eyes get there before the head
      // --- the jump is ballistic, so it has weight
      if (air) { vy -= 14.5 * dt; y += vy * dt; if (y <= 0 && vy < 0) { y = 0; air = false; J.sq.kick(vy * 1.5); J.tail.kick(vy * 1.1); land(-vy); } }
      J.tip.t = J.wing.x; J.tail.t = -J.bow.x * 0.8 + (air ? clamp(vy * 0.09, -0.4, 0.4) : 0) + J.sq.x * -0.6;
      stepAll(all, dt); draw();
    });
    J.yaw.x = 0.2;
    return g;
  }
  function cafeScene(ctx, cfg) {
    const K = kit(ctx), T = K.T, F = window.FILM, R = ctx.renderer, scene = ctx.scene, gl = !!R.getContext, host = ctx.host, lite = !!ctx.phone;
    // film light needs real tone mapping and soft shadows; both are put back for the painted lessons in dispose()
    const old = { e: R.outputEncoding, t: R.toneMapping, x: R.toneMappingExposure, s: R.shadowMap.type, p: gl ? R.getPixelRatio() : 1 };
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.type = T.PCFSoftShadowMap; host.classList.add('film'); if (gl && old.p > 1.6) R.setPixelRatio(1.6);
    scene.userData.noFloor = true; scene.children.forEach(o => { if (o.isLight) o.visible = false; });
    const isDark = () => ctx.colors.bg.getHSL({}).l < 0.3, V = K.V;
    const view = new T.Mesh(new T.PlaneGeometry(29, 20.7), new T.MeshBasicMaterial({ toneMapped: false })); view.position.set(1, 2.0, -11); scene.add(view);
    const sun = new T.DirectionalLight(0xffffff, 1), rim = new T.DirectionalLight(0xffffff, 1), fill = new T.HemisphereLight(0xffffff, 0xffffff, 0.2);
    sun.position.set(-6.2, 6.6, 4.4); rim.position.set(6, 4.2, -6); sun.castShadow = true; sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048); sun.shadow.radius = lite ? 2.5 : 4; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.018;
    Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 4.6, bottom: -4, near: 1, far: 20 }); scene.add(sun, rim, fill);
    const glow = F.glowTex(), power = { v: 1, h: 0.4, e: 1 }; let env = null;
    function mood() { // golden hour in light mode, blue evening with the lamp doing the work in dark mode
      const d = isDark(), c = F.lin;
      if (view.material.map) view.material.map.dispose(); view.material.map = F.street(d, lite); view.material.needsUpdate = true;
      if (gl) { if (env) env.dispose(); env = F.room(R, d); scene.environment = env.texture; }
      sun.color.copy(c(d ? '#8fa8e8' : '#ffdcae')); sun.intensity = d ? 0.62 : 2.1; rim.color.copy(c(d ? '#ff9a5c' : '#ffc07a')); rim.intensity = d ? 1.5 : 2.4;
      fill.color.copy(c(d ? '#6d82c4' : '#bcd6ea')); fill.groundColor.copy(c('#a0643a')); fill.intensity = d ? 0.22 : 0.3;
      power.v = d ? 3.6 : 1.5; power.h = d ? 0.62 : 0.36; power.e = d ? 1.5 : 0.9; R.toneMappingExposure = d ? 1.02 : 0.74;
    }
    mood(); ctx.onTheme(mood);
    scene.add(F.counter()); const aw = F.awning(); scene.add(aw);
    const S = stageRow(ctx, K, { pos: K.V(0, 0, 0.35) });
    // lamp over position 2: hangs from the top of its cord so it can swing
    const lampTop = new T.Group(), lamp = F.lamp(glow, power), CORD = 3.2; lamp.position.y = -CORD; lampTop.add(lamp);
    const beam = new T.Mesh(new T.CylinderGeometry(0.42, 1.15, 1.9, 48, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uA: { value: 0.1 } }, vertexShader: 'varying float y;varying vec3 n;varying vec3 e;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float uA;varying float y;varying vec3 n;varying vec3 e;void main(){float k=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.8,.5)*uA*y*y*k*k,1.);}' })); beam.position.y = -1.05; lamp.add(beam);
    // dust drifting through the beam
    const DN = 22, dust = new T.BufferGeometry(), dp = new Float32Array(DN * 3); dust.setAttribute('position', new T.BufferAttribute(dp, 3));
    const motes = new T.Points(dust, new T.PointsMaterial({ color: '#fff0c0', map: glow, blending: T.AdditiveBlending, size: 0.05, transparent: true, opacity: 0.8, depthWrite: false })); motes.frustumCulled = false; lamp.add(motes); scene.add(lampTop);
    // Akoo on a brass perch, tomorrow's coffee and something to go with it
    const ak = new T.Group(), b = bird(ctx, K), bar = F.perch(); bar.position.set(0, 0.88, 0.05); bar.rotation.y = 0.2; ak.add(bar); b.position.y = 1.755; b.rotation.y = 0.5; ak.add(b); scene.add(ak);
    const cup = F.cup(glow), cof = cup.userData.tilt, stand = F.cakeStand(); scene.add(cup, stand); let model = null, gone = false;
    const eye = new T.Vector3(), down = []; // loose feathers after a leap
    F.load().then(buf => {
      if (gone) return; model = F.akoo(buf, { lite }); b.userData.attach(model); model.croissant.position.set(0, 0.55, -0.12); model.croissant.rotation.y = 0.35; stand.add(model.croissant);
      for (let i = 0; i < 7; i++) { const f = F.mesh(model.featherGeo, model.featherMat, scene); f.scale.set(0.1, 0.17, 0.1); f.visible = false; down.push({ f, t: 9, v: V(0, 0, 0), a: 0, s: 0 }); }
      if (!ctx.reduce) K.after(0.9, () => { if (!b.userData.busy()) b.userData.hello(); });
    }).catch(e => console.warn('Akoo model not loaded', e));
    const shed = n => { b.getWorldPosition(eye); down.slice(0, n).forEach(q => { q.t = 0; q.a = Math.random() * 6; q.s = 0.7 + Math.random() * 0.6; q.f.visible = true; q.f.position.set(eye.x + (Math.random() - 0.5) * 0.9, eye.y + 0.1 + Math.random() * 0.6, eye.z + 0.45); q.v.set((Math.random() - 0.3) * 1.6, 1.2 + Math.random() * 1.2, 0.5 + Math.random() * 0.5); }); };
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; { const x = sc.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,240,.9)'); gr.addColorStop(0.5, 'rgba(255,250,240,.35)'); gr.addColorStop(1, 'rgba(255,250,240,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    const soft = new T.CanvasTexture(sc), puffs = [0, 1, 2, 3, 4, 5].map(() => { const p = new T.Sprite(new T.SpriteMaterial({ map: soft, transparent: true, depthWrite: false })); cup.add(p); return p; });
    const steam = t => puffs.forEach((p, i) => { const k = (t * 0.22 + i / 6) % 1, a = k * 6 + i * 0.4; p.position.set(Math.sin(a - t * 0.8) * (0.04 + k * 0.16), 0.34 + k * 1.05, 0.02); p.scale.set(0.26 + k * 0.38, 0.36 + k * 0.42, 1); p.material.rotation = Math.sin(a) * 0.5; p.material.opacity = 0.6 * Math.sin(Math.PI * Math.min(1, k * 1.05)) * (1 - k * 0.4); });
    steam(1);
    const tag = K.tag('', K.V(0, 1.4, 0), 'plate'), nums = [1, 2, 3, 4, 5].map(n => K.tag(String(n), K.V(0, 0, 0), 'num'));
    // --- things that react: the lamp glides to the verb and swings after it, the cup jiggles when something lands
    const L = { x: spring(34, 9), th: spring(11, 0.9), glow: spring(60, 7, 1), cup: spring(240, 7), slosh: spring(90, 3.2), perch: spring(260, 9) }, Ls = Object.values(L);
    function placeLamp() {
      lampTop.position.set(L.x.x, LY + CORD, 0.1); lampTop.rotation.z = L.th.x; beam.material.uniforms.uA.value = (power.v > 2 ? 0.2 : 0.13) * L.glow.x; lamp.userData.power(clamp(L.glow.x, 0.15, 1.9));
    }
    // the engine keeps moving and measuring its own blocks; a lacquered block rides inside each one and is what you see
    const make = F.blocks(), skins = {};
    function dress() {
      Object.keys(S.row.blocks).forEach(k => {
        const q = S.b(k), id = q.word + '|' + q.role + '|' + q.width.toFixed(3); q.pivot.children.forEach(c => { if (!c.userData.film) c.visible = false; });
        if (skins[k] && skins[k].userData.id === id && skins[k].parent === q.pivot) return;
        if (skins[k]) { skins[k].parent && skins[k].parent.remove(skins[k]); skins[k].userData.free(); }
        const m = skins[k] = make(q.word, q.role, q.width); m.userData.id = id; m.userData.film = true; q.pivot.add(m);
      });
    }
    const thud = (power, x) => { L.cup.kick(power * 0.5 * (x > 0 ? 1.2 : 0.6)); L.slosh.kick(power * 0.6); L.th.kick(power * 0.02 * (x < L.x.x ? 1 : -1)); };
    const st = Object.assign({}, cfg.state), out = K.readout(); let first = true, AY = 0, CY = 0, LY = 2.35;
    // position numbers under the words; the verb's is lit. xs: slot centres while a block is being dragged
    const number = (ks, xs) => nums.forEach((t, i) => { const k = ks[i]; t.show(!!k); if (k) { t.pos.set(xs ? xs[i] : S.at(k).x, -0.86, 1.2); t.el.classList.toggle('on', k === 'V'); } });
    function render() {
      const d = cfg.build(st), size = S.show(d.tokens, d.keys, { snap: first, text: d.text }), w = size.w + 0.7, wide = ctx.host.clientWidth / ctx.host.clientHeight > 1.35;
      ctx.fit(w, wide ? 6.2 : w * 0.9, K.V(0, wide ? 1.35 : 1.42, 0), K.V(0, 0.2, 1));
      const vis = wide ? 6.2 : w / (ctx.host.clientWidth / ctx.host.clientHeight), top = (wide ? 1.35 : 1.42) + vis / 2;
      LY = wide ? 2.35 : 2.72; const p = S.at('V'); L.x.t = p.x; if (first || ctx.reduce) { L.x.x = p.x; L.x.v = 0; placeLamp(); } tag.pos.set(p.x + 1.95, 2.45, 0.1);
      aw.position.set(0, top - 0.42, 0.9); dress(); const as = wide ? 1.03 : 0.88; ak.scale.setScalar(as); AY = -0.462 + 0.47 * as; ak.position.set(wide ? Math.max(-w / 2 - 0.72, 1.12 - 3.1 * ctx.host.clientWidth / ctx.host.clientHeight) : -w / 2 + 0.6, AY, wide ? -0.75 : -1.05);
      const cs = wide ? 1.15 : 1; cup.scale.setScalar(cs); CY = -0.462 + 0.3 * cs; cup.position.set(w / 2 - (wide ? 0.55 : 0.75), CY, wide ? -0.45 : -0.75); stand.visible = wide; stand.position.set(w / 2 - 2.15, -0.462, -1.0);
      number(S.keys.filter(k => k !== 'p'));
      tag.set(d.tag); if (!first) { ctx.pop(S.b('V'), { quiet: true }); b.userData.yes(); cheer(); K.after(0.24, () => shed(5)); } first = false;
      const s = S.sentence(); out.innerHTML = `<span class="de">${s}</span> ${say(s)}${d.en ? ` <span>· ${d.en}</span>` : ''}<br>${d.note || ''}`;
    }
    const words = () => S.keys.filter(k => k !== 'p'), shown = {};
    // each block carries a tilt and a squash on top of the engine's position spring
    const body = k => shown[k] || (shown[k] = { rz: spring(150, 11), sq: spring(300, 13), x: null, up: false });
    function cheer() { if (!ctx.reduce) words().forEach((k, i) => K.after(0.42 + i * 0.075, () => { const q = S.b(k); if (q) q.st.v.y += 3.1; })); L.glow.kick(9); }
    const sets = cfg.chips.map(c => [c, K.chips(c.label, c.opts, st[c.key], v => { st[c.key] = v; render(); })]); render(); K.onPortrait(render);
    b.userData.onLand(p => { L.perch.kick(-p * 0.5); thud(p * 0.6, -3); });
    let watch = null, held = null, seed = 0, slow = 0, seen = 0, step = 0;
    ctx.onFrame((dt, t) => {
      if (ctx.reduce) return;
      steam(t);
      for (let i = 0; i < DN; i++) { const k = (t * (0.03 + (i % 5) * 0.008) + i * 0.37) % 1, a = i * 2.4 + t * 0.12, R2 = (0.25 + 0.55 * (1 - k)) * ((i * 0.618) % 1); dp[i * 3] = Math.cos(a) * R2; dp[i * 3 + 1] = -1.6 + k * 1.3; dp[i * 3 + 2] = Math.sin(a) * R2; } dust.attributes.position.needsUpdate = true;
      aw.userData.flutter(t);
      down.forEach(q => { if (q.t > 4) { q.f.visible = false; return; } q.t += dt; const sway = Math.sin(q.t * 3.2 * q.s + q.a); q.v.multiplyScalar(Math.exp(-dt * 2.6)); q.v.y -= dt * 1.5; q.f.position.addScaledVector(q.v, dt); q.f.position.x += sway * dt * 0.42; if (q.f.position.y < -0.44) { q.f.position.y = -0.44; q.v.set(0, 0, 0); } else q.f.rotation.set(-1.1 + sway * 0.5, q.a + q.t * 0.7, sway * 0.7); q.f.scale.set(0.1, 0.17, 0.1).multiplyScalar(q.t > 3.4 ? Math.max(0.01, (4 - q.t) / 0.6) : 1); });
      // slow device: first fewer pixels, then a lighter shadow and fewer feathers
      if (gl && step < 3 && (seen += dt) > 2.5) { slow = slow * 0.97 + dt * 0.03; if (slow > 0.026) { step++; seen = 0.5; slow = 0.016; if (step < 3) R.setPixelRatio(Math.max(1, R.getPixelRatio() * 0.75)); else { sun.shadow.mapSize.set(512, 512); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } if (model && !lite) model.g.traverse(o => { if (o.isInstancedMesh && o.count > 60) o.count = Math.round(o.count * 0.6); }); } } }
      const v0 = L.x.v; stepAll(Ls, dt); L.th.kick(-(L.x.v - v0) * 0.16); L.th.x = clamp(L.th.x, -0.3, 0.3); L.th.t = Math.sin(t * 0.8) * 0.012; placeLamp();
      cup.rotation.z = L.cup.x * 0.05; cup.position.y = CY + Math.abs(L.cup.x) * 0.03; cof.rotation.z = -L.slosh.x * 0.07; ak.position.y = AY + L.perch.x * 0.05;
      words().forEach(k => {
        const q = S.b(k), s = q.st, o = body(k), vx = o.x == null ? 0 : (s.p.x - o.x) / Math.max(dt, 0.004); o.x = s.p.x;
        if (k !== held) { // the counter is solid: a falling block lands on it
          const over = s.p.y - s.tp.y;
          if (over > 0.03) o.up = true;
          else if (o.up && s.v.y < 0) { o.up = false; const hit = -s.v.y; s.p.y = s.tp.y; s.v.y = hit > 1.2 ? hit * 0.22 : 0; if (hit > 0.5) { o.sq.kick(-hit * 1.15); o.rz.kick((seed++ % 2 ? 1 : -1) * hit * 0.25); thud(hit * 0.5, s.p.x); } }
        }
        o.rz.t = clamp(-vx * 0.028, -0.2, 0.2); o.sq.t = k === held ? 0.04 : 0;
        stepAll([o.rz, o.sq], dt);
        const y = 1 + clamp(o.sq.x, -0.3, 0.3), inv = 1 / Math.sqrt(y); q.group.rotation.z = o.rz.x; q.group.scale.set(s.s * inv, s.s * y, s.s * inv); q.group.position.y = s.p.y - (k === held ? 0 : 0.4 * (1 - y)) + Math.abs(Math.sin(o.rz.x)) * q.width * 0.35;
      });
      const w = held || watch; if (w && S.keys.includes(w)) { S.b(w).group.getWorldPosition(eye); b.userData.look(eye); } else b.userData.look(null);
    });
    // Dropping a block in a new order looks for a chip that gives exactly that sentence order. If there is one, the
    // chip is chosen, as if it had been clicked; if not, the blocks spring back and the note says why.
    const drag = dragRow(ctx, S, {
      hear(k) { b.userData.say(S.b(k).word); },
      hover(k) { watch = k; },
      grab(k) { held = k; body(k).sq.kick(3); b.userData.grab(); },
      slide(ks, xs, moved) { number(ks, xs); if (!ctx.reduce) moved.forEach(k => { S.b(k).st.v.y += 2.3; }); },
      drop(order) {
        const mine = held; held = null; watch = null; if (mine) body(mine).up = true;
        const cur = cfg.build(st);
        const same = order.join() === cur.keys.filter(k => k !== 'p').join();
        if (!same) for (const [c, chips] of sets) for (const o of c.opts) {
          const d = cfg.build(Object.assign({}, st, { [c.key]: o.v })), ks = d.keys.filter(k => k !== 'p');
          if (ks.join() !== order.join() || ks.some(k => ((d.text || {})[k]) !== ((cur.text || {})[k]))) continue;
          st[c.key] = o.v; chips.set(o.v); render(); return;
        }
        S.show(cur.tokens, cur.keys, { text: cur.text }); number(S.keys.filter(k => k !== 'p')); // spring back
        const why = !same && cfg.wrong && cfg.wrong(order); if (!why) return;
        b.userData.no(); L.glow.kick(-5); [0, 1, 2, 3].forEach(i => K.after(0.2 + i * 0.09, () => body(mine).rz.kick(i % 2 ? 3.2 : -3.2))); // the block shakes its head too
        K.announce(why.replace(/<[^>]+>/g, '')); out.innerHTML = out.innerHTML.replace(/<br>[\s\S]*$/, '') + '<br>' + why;
      },
    });
    return { dispose() {
      gone = true; drag.dispose(); host.classList.remove('film'); if (env) env.dispose();
      R.outputEncoding = old.e; R.toneMapping = old.t; R.toneMappingExposure = old.x; R.shadowMap.type = old.s; if (gl && R.getPixelRatio() !== old.p) R.setPixelRatio(old.p);
    } };
  }

  // Word blocks you can touch: a tap says the word, a sideways drag reorders the row. on.hear(key), on.hover(key or null), on.grab(key), on.slide(keys, slot centres, keys that moved), on.drop(keys); keys leave out the punctuation.
  // The page still scrolls when a finger moves up or down (#stage has touch-action: pan-y, which cancels the drag).
  function dragRow(ctx, S, on) {
    const T = ctx.THREE, el = ctx.renderer.domElement, ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(), hit = new T.Vector3(), GAP = 0.16;
    let d = null;
    const words = () => S.keys.filter(k => k !== 'p');
    const aim = e => { const r = el.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ndc, ctx.camera); };
    const under = e => { aim(e); let best = null, bd = 1e9; words().forEach(k => { const h = ray.intersectObject(S.b(k).mesh, false)[0]; if (h && h.distance < bd) { bd = h.distance; best = k; } }); return best; };
    // where the pointer is on the row's front face, in the row's own coordinates
    const at = e => { aim(e); const o = S.row.root.position; plane.set(new T.Vector3(0, 0, 1), -(o.z + 0.25)); return ray.ray.intersectPlane(plane, hit) ? hit.x - o.x : null; };
    function slide() {
      const all = d.order.concat(S.keys.includes('p') ? ['p'] : []);
      let x = d.left; const xs = [], moved = [];
      all.forEach((k, i) => {
        const b = S.b(k); if (i) x += k === 'p' ? 0.04 : GAP;
        if (k !== d.key) { const nx = x + b.width / 2; if (k !== 'p' && Math.abs(nx - b.st.tp.x) > 0.05) moved.push(k); b.st.tp.x = nx; if (ctx.reduce) b.st.p.x = b.st.tp.x; }
        if (k !== 'p') xs.push(S.row.root.position.x + x + b.width / 2);
        x += b.width;
      });
      on.slide(d.order, xs, moved);
    }
    function move(e) {
      if (!d) { if (e.pointerType === 'mouse') { const k = under(e); el.style.cursor = k ? 'grab' : ''; on.hover(k); } return; }
      if (e.pointerId !== d.id) return;
      if (!d.on) { if (Math.abs(e.clientX - d.x0) < 7) return; d.on = true; el.style.cursor = 'grabbing'; on.grab(d.key); }
      const x = at(e); if (x == null) return;
      const b = S.b(d.key), half = b.width / 2;
      const cx = Math.max(d.left + half, Math.min(d.right - half, x - d.grab));
      b.st.tp.set(cx, d.y + 0.18, 0.55); b.st.p.x = cx; b.st.v.x = 0; if (ctx.reduce) b.st.p.copy(b.st.tp);
      // a neighbour steps aside once the block's leading edge has passed its middle
      const was = d.order.indexOf(d.key), rest = d.order.filter(k => k !== d.key);
      const i = rest.filter((k, n) => S.b(k).st.tp.x < (n >= was ? cx + half : cx - half)).length;
      const next = rest.slice(0, i).concat(d.key, rest.slice(i));
      if (next.join() !== d.order.join()) { d.order = next; slide(); }
    }
    function down(e) {
      if (d || e.button) return;
      const k = under(e); if (!k) return;
      const b = S.b(k), ws = words(), f = S.b(ws[0]), x = at(e);
      const left = f.st.tp.x - f.width / 2, right = left + ws.reduce((s, w) => s + S.b(w).width, 0) + GAP * (ws.length - 1);
      d = { id: e.pointerId, key: k, x0: e.clientX, grab: x == null ? 0 : x - b.st.tp.x, y: b.st.tp.y, left, right, order: ws, start: ws.join(), on: false };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }
    function end(e, cancelled) {
      if (!d || e.pointerId !== d.id) return;
      const g = d; d = null; el.style.cursor = '';
      if (!g.on) { if (!cancelled) { const b = S.b(g.key); if (!ctx.reduce) b.st.v.y += 2.4; ctx.say(b.word); on.hear(g.key); } return; }
      on.drop(cancelled ? g.start.split(',') : g.order);
    }
    const up = e => end(e, false), off = e => end(e, true), L = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: off, pointerleave: () => { if (!d) on.hover(null); } };
    for (const k in L) el.addEventListener(k, L[k]);
    return { dispose() { for (const k in L) el.removeEventListener(k, L[k]); el.style.cursor = ''; } };
  }

  window.GK = { cafeScene, kit, cap, attr, say, ex, table, R, gear, makeFigure, stageRow, bench, arc, piston, chipScene };
})();
