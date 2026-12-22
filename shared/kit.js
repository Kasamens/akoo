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

  // ---------- Week 3 look study: the sentence sits on a cafe counter ----------
  function skyline(dark) {
    const c = document.createElement('canvas'); c.width = 1400; c.height = 1000; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 760); (dark ? ['#14243a', '#3b4a6b', '#b9705c'] : ['#7fb7c4', '#cfe0cf', '#ffd9a0']).forEach((k, i) => sky.addColorStop(i / 2, k));
    g.fillStyle = sky; g.fillRect(0, 0, 1400, 1000);
    for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(255,246,220,${Math.random() * (dark ? 0.03 : 0.1)})`; g.beginPath(); g.ellipse(Math.random() * 1400, Math.random() * 700, 60 + Math.random() * 150, 3 + Math.random() * 8, -0.04, 0, 7); g.fill(); }
    g.fillStyle = dark ? '#f7dfae' : '#fff3cf'; g.globalAlpha = 0.35; g.beginPath(); g.arc(840, 470, 135, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(840, 470, 92, 0, 7); g.fill();
    const row = (col, base, hs, w) => { g.fillStyle = col; hs.forEach((h, i) => { const x = i * w - 10; g.fillRect(x, base - h, w + 1, 1000); if (i % 3 === 1) { g.beginPath(); g.moveTo(x, base - h); g.lineTo(x + w / 2, base - h - 34); g.lineTo(x + w, base - h); g.fill(); } }); };
    const far = dark ? '#5a5f7e' : '#b9c3b0', near = dark ? '#33405c' : '#7f9c98';
    row(far, 660, [90, 130, 70, 110, 150, 80, 120, 100, 60, 140, 95, 125, 75, 110, 85], 100);
    g.fillStyle = far; g.fillRect(585, 385, 10, 270); g.beginPath(); g.arc(590, 435, 27, 0, 7); g.fill(); g.fillRect(588, 335, 4, 70); g.beginPath(); g.moveTo(572, 660); g.lineTo(585, 450); g.lineTo(595, 450); g.lineTo(608, 660); g.fill();
    row(near, 760, [90, 60, 120, 75, 100, 140, 70, 110, 65, 125, 85], 135);
    for (let i = 0; i < 70; i++) { g.fillStyle = dark ? 'rgba(255,200,110,.85)' : 'rgba(255,240,200,.55)'; g.fillRect(12 + Math.random() * 1380, 690 + Math.random() * 110, 9, 13); }
    const t = new window.THREE.CanvasTexture(c); return t;
  }
  function bird(ctx, K) {
    const T = K.T, g = new T.Group(), head = new T.Group(), W = [];
    const grey = '#8d99a8', pale = '#dfe3e2';
    const b = K.sph(0.55, grey); b.scale.set(0.86, 1.2, 0.82); g.add(b);
    const be = K.sph(0.44, pale, { ink: false }); be.scale.set(0.8, 1.02, 0.6); be.position.set(0, -0.06, 0.24); g.add(be);
    head.position.set(0, 0.8, 0.06); g.add(head); head.add(K.sph(0.4, grey));
    [1, -1].forEach(s => {
      const f = K.sph(0.19, '#fffaf0', { ink: false }); f.scale.set(0.8, 1, 0.6); f.position.set(0.19 * s, 0.05, 0.25); head.add(f);
      const y = K.sph(0.085, '#f2c14b', { ink: 0.5 }); y.position.set(0.23 * s, 0.09, 0.33); head.add(y);
      const p = K.sph(0.05, 'ink', { ink: false }); p.position.set(0.24 * s, 0.09, 0.39); head.add(p);
      const w = new T.Group(), m = K.sph(0.42, '#66748a'); m.scale.set(0.34, 1.05, 0.72); m.position.y = -0.35; w.add(m); w.position.set(0.44 * s, 0.28, -0.04); w.rotation.z = 0.12 * s; g.add(w); W.push(w);
      const c = K.sph(0.09, 'ink', { ink: false }); c.position.set(0.15 * s, -0.66, 0.2); g.add(c);
    });
    const k = ctx.solid(new T.ConeGeometry(0.15, 0.4, 16), '#262b33', { ink: 0.5 }); k.rotation.x = Math.PI / 2 + 0.8; k.position.set(0, -0.08, 0.44); head.add(k);
    const t = K.box(0.36, 0.9, 0.12, '#d23b2e'); t.position.set(0, -1, -0.3); t.rotation.x = -0.25; g.add(t);
    let talk = 0; g.userData.talk = () => { talk = 0.9; };
    ctx.onFrame((dt, q) => { talk = Math.max(0, talk - dt); if (ctx.reduce) return; head.rotation.x = talk ? Math.sin(talk * 22) * 0.26 : Math.sin(q * 0.9) * 0.05; head.rotation.y = talk ? 0 : Math.sin(q * 0.55) * 0.3; W.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.12 + (talk ? Math.max(0, Math.sin(talk * 24)) * 0.5 : 0)); }); });
    return g;
  }
  function cafeScene(ctx, cfg) {
    const K = kit(ctx), T = K.T, far = o => { o.traverse(m => { m.userData.noGround = true; }); return o; };
    const lit = o => o.traverse(m => { m.userData.noCast = true; }); ctx.scene.userData.noFloor = true;
    const isDark = () => ctx.colors.bg.getHSL({}).l < 0.3;
    const view = new T.Mesh(new T.PlaneGeometry(29, 20), new T.MeshBasicMaterial({ map: skyline(isDark()) })); view.position.set(1, 2.2, -11); ctx.scene.add(view);
    ctx.onTheme(() => { view.material.map.dispose(); view.material.map = skyline(isDark()); });
    // counter: runs off both edges, so there is no floating tray
    far(K.at(K.box(40, 0.34, 3.1, '#a9693f'), 0, -0.64, -0.35)); far(K.at(K.box(40, 0.1, 3.16, 'brass', { ink: 0.6 }), 0, -0.86, -0.35)); far(K.at(K.box(40, 4, 2.7, '#2c6e6a'), 0, -2.9, -0.35));
    for (let i = -12; i <= 12; i++) far(K.at(K.box(0.07, 4, 0.05, '#1d4f4d', { ink: false }), i * 1.05, -2.9, 1.01));
    // striped awning
    const aw = new T.Group(); for (let i = -13; i <= 13; i++) { const col = i % 2 ? '#fbf0d8' : '#cf3f55'; const a = K.box(0.9, 0.12, 1.7, col, { ink: 0.5 }); a.rotation.x = 0.5; a.position.set(i * 0.9, 0.3, -0.7); aw.add(a); const s = K.cyl(0.45, 0.45, 0.1, col, 22, { ink: 0.5 }); s.rotation.x = Math.PI / 2; s.position.set(i * 0.9, -0.14, 0.06); aw.add(s); }
    far(aw); lit(aw); ctx.scene.add(aw);
    const S = stageRow(ctx, K, { pos: K.V(0, 0, 0.35) });
    // lamp over position 2
    const lamp = new T.Group(); lamp.add(K.cyl(0.02, 0.02, 3, 'ink', 6, { ink: false })); lamp.children[0].position.y = 1.7;
    const shade = K.cyl(0.13, 0.46, 0.4, '#e0a63a', 24); lamp.add(shade); const bulb = K.sph(0.15, '#fff2c4', { ink: false }); K.emit(bulb, 1); bulb.position.y = -0.2; lamp.add(bulb);
    const beam = new T.Mesh(new T.CylinderGeometry(0.42, 1.0, 1.5, 32, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(1.,.9,.6,y*.3);}' })); beam.position.y = -0.95; lamp.add(beam);
    far(lamp); lit(lamp); ctx.scene.add(lamp);
    // Akoo on a stand, and tomorrow's coffee
    const ak = new T.Group(), b = bird(ctx, K); b.position.y = 1.62; b.rotation.y = 0.55; ak.add(b);
    const bar = K.cyl(0.07, 0.07, 1.3, 'wood', 12); bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.88, 0.14); ak.add(bar); const post = K.cyl(0.07, 0.09, 1.3, 'wood', 12); post.position.y = 0.2; ak.add(post); far(ak); lit(ak); ak.scale.setScalar(0.92); ctx.scene.add(ak);
    const cup = new T.Group(); cup.add(K.cyl(0.42, 0.29, 0.52, '#fbf4e4', 28)); const cof = K.cyl(0.37, 0.37, 0.03, '#4a2a1b', 28, { ink: false }); cof.position.y = 0.26; cup.add(cof); const sau = K.cyl(0.66, 0.5, 0.09, '#cf3f55', 32); sau.position.y = -0.29; cup.add(sau);
    const han = ctx.solid(new T.TorusGeometry(0.17, 0.055, 10, 22), '#fbf4e4', { ink: 0.7 }); han.position.set(0.44, 0.02, 0); cup.add(han);
    const puffs = [0, 1, 2].map(i => { const p = new T.Mesh(new T.SphereGeometry(0.12, 14, 10), new T.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0.4, depthWrite: false })); cup.add(p); return p; });
    ctx.onFrame((dt, t) => puffs.forEach((p, i) => { const k = ((ctx.reduce ? 0.3 : t * 0.3) + i / 3) % 1; p.position.set(Math.sin(k * 5 + i) * 0.1, 0.42 + k * 0.95, 0); p.scale.setScalar(0.6 + k * 1.3); p.material.opacity = 0.5 * (1 - k); }));
    far(cup); ctx.scene.add(cup);
    const tag = K.tag('', K.V(0, 1.4, 0), 'plate'), nums = [1, 2, 3, 4, 5].map(n => K.tag(String(n), K.V(0, 0, 0), 'num'));
    const st = Object.assign({}, cfg.state), out = K.readout(); let first = true;
    // position numbers under the words; the verb's is lit. xs: slot centres while a block is being dragged
    const number = (ks, xs) => nums.forEach((t, i) => { const k = ks[i]; t.show(!!k); if (k) { t.pos.set(xs ? xs[i] : S.at(k).x, -0.86, 1.2); t.el.classList.toggle('on', k === 'V'); } });
    function render() {
      const d = cfg.build(st), size = S.show(d.tokens, d.keys, { snap: first, text: d.text }), w = size.w + 0.7, wide = ctx.host.clientWidth / ctx.host.clientHeight > 1.35;
      ctx.fit(w, wide ? 6.2 : w * 0.9, K.V(0, wide ? 1.35 : 1.42, 0), K.V(0, 0.2, 1));
      const vis = wide ? 6.2 : w / (ctx.host.clientWidth / ctx.host.clientHeight), top = (wide ? 1.35 : 1.42) + vis / 2;
      const p = S.at('V'); lamp.position.set(p.x, 2.35, 0.1); tag.pos.set(p.x + 1.95, 2.45, 0.1);
      aw.position.set(0, top - 0.25, 0.4); ak.position.set(-w / 2 + (wide ? -0.5 : 0.62), -0.25, -1.0); ak.scale.setScalar(wide ? 0.92 : 0.8); cup.position.set(w / 2 - 1.15, 0.0, -0.75); cup.scale.setScalar(1.25); cup.position.y = -0.04;
      number(S.keys.filter(k => k !== 'p'));
      tag.set(d.tag); if (!first) { S.pop(['V']); b.userData.talk(); } first = false;
      const s = S.sentence(); out.innerHTML = `<span class="de">${s}</span> ${say(s)}${d.en ? ` <span>· ${d.en}</span>` : ''}<br>${d.note || ''}`;
    }
    const sets = cfg.chips.map(c => [c, K.chips(c.label, c.opts, st[c.key], v => { st[c.key] = v; render(); })]); render(); K.onPortrait(render);
    // Dropping a block in a new order looks for a chip that gives exactly that sentence order. If there is one, the
    // chip is chosen, as if it had been clicked; if not, the blocks spring back and the note says why.
    const drag = dragRow(ctx, S, {
      hear() { b.userData.talk(); },
      slide: number,
      drop(order) {
        const cur = cfg.build(st);
        const same = order.join() === cur.keys.filter(k => k !== 'p').join();
        if (!same) for (const [c, chips] of sets) for (const o of c.opts) {
          const d = cfg.build(Object.assign({}, st, { [c.key]: o.v })), ks = d.keys.filter(k => k !== 'p');
          if (ks.join() !== order.join() || ks.some(k => ((d.text || {})[k]) !== ((cur.text || {})[k]))) continue;
          st[c.key] = o.v; chips.set(o.v); render(); return;
        }
        S.show(cur.tokens, cur.keys, { text: cur.text }); number(S.keys.filter(k => k !== 'p')); // spring back
        const why = !same && cfg.wrong && cfg.wrong(order); if (!why) return;
        K.announce(why.replace(/<[^>]+>/g, '')); out.innerHTML = out.innerHTML.replace(/<br>[\s\S]*$/, '') + '<br>' + why;
      },
    });
    return { dispose: drag.dispose };
  }

  // Word blocks you can touch: a tap says the word, a sideways drag reorders the row. on.hear(key), on.slide(keys, slot centres), on.drop(keys); keys leave out the punctuation.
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
      let x = d.left; const xs = [];
      all.forEach((k, i) => {
        const b = S.b(k); if (i) x += k === 'p' ? 0.04 : GAP;
        if (k !== d.key) { b.st.tp.x = x + b.width / 2; if (ctx.reduce) b.st.p.x = b.st.tp.x; }
        if (k !== 'p') xs.push(S.row.root.position.x + x + b.width / 2);
        x += b.width;
      });
      on.slide(d.order, xs);
    }
    function move(e) {
      if (!d) { if (e.pointerType === 'mouse') el.style.cursor = under(e) ? 'grab' : ''; return; }
      if (e.pointerId !== d.id) return;
      if (!d.on) { if (Math.abs(e.clientX - d.x0) < 7) return; d.on = true; el.style.cursor = 'grabbing'; }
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
    const up = e => end(e, false), off = e => end(e, true), L = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: off };
    for (const k in L) el.addEventListener(k, L[k]);
    return { dispose() { for (const k in L) el.removeEventListener(k, L[k]); el.style.cursor = ''; } };
  }

  window.GK = { cafeScene, kit, cap, attr, say, ex, table, R, gear, makeFigure, stageRow, bench, arc, piston, chipScene };
})();
