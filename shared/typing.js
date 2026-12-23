/* Akoo typing practice: learn a lesson's words by typing them, then join them up with its grammar rule.
 *
 * A lesson opts in with a `typing` field, { parts: [item, ...], sentences: [item, ...] }; its page is #tippen-<lesson id>,
 * linked from the lesson's word list. The item format is described in de/scenes/typing.js.
 * Round 1 needs no data: it uses the lesson's `vocab`. Each word is copied once, then typed from memory.
 *
 * ae, oe, ue and ss count as ä, ö, ü and ß, a missing capital only gets a reminder, and punctuation is optional.
 * Words that went wrong are kept in this browser with the lesson's progress and open the next session.
 */
(function () {
  'use strict';
  const MM = window.MM, G = window.GK, P = window.AkooProgress;
  if (!MM || !MM.page || !G) return;
  const ART = { m: 'der', f: 'die', n: 'das', pl: 'die' }, GENDER = { m: 'masculine', f: 'feminine', n: 'neuter', pl: 'plural' };
  const ROUNDS = [{ v: 'words', label: 'Wörter', aria: 'Words' }, { v: 'parts', label: 'Wortgruppen', aria: 'Phrases' }, { v: 'sentences', label: 'Sätze', aria: 'Sentences' }];
  const WARMUP = 4; // at most this many missed words open a session
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const strip = s => s.normalize('NFC').replace(/[.,!?;:…“”„"]/g, '');
  const low = s => strip(s).toLowerCase();
  const fold = s => low(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  const bare = s => low(s).replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 's');
  const idOf = s => 'tippen-' + s.id;

  // ---------- items ----------
  const ROLE = { s: 'subj', v: 'verb', w: 'verb', x: 'verb2', o: 'obj', c: 'conn', n: 'neg' };
  const CONN = /^(wo|woher|weil|dass|wenn|ob|als|bevor|nachdem|deshalb|trotzdem|obwohl|sondern|denn|entweder|oder|weder|noch|sowohl|auch|zwar|aber|je|desto|um|wegen|trotz|während)$/;
  function sentence([en, de, o]) {
    const it = Object.assign({ en, h: {}, last: [] }, o), end = /[.?!]$/.exec(de);
    if (end) { it.end = end[0]; de = de.slice(0, -1); }
    it.t = de.split(' ').map((x, i) => {
      const m = /^(.+?)(?:\/([svwxocn]))?$/.exec(x), star = m[1].includes('*');
      if (star) it.mark = i;
      if (m[2] === 'w') it.last.push(i);
      return [m[1].replace('*', ''), ROLE[m[2]] || 'plain'];
    });
    if (it.mark == null) it.mark = it.t.findIndex(x => x[1] === 'verb');
    if (it.start == null) it.start = it.end === '.';
    return it;
  }
  // vocab entries can carry notes: 'fahren (ist gefahren)', 'groß, größer', 'so … wie'. Only the words are typed.
  function wordItem([key, en, g], copy) {
    const word = key.replace(/\(.*?\)/g, '').replace(/[…,]/g, ' ').trim().replace(/\s+/g, ' '), verb = /\bto [a-z]/.test(en);
    const t = word.split(' ').map(w => [w, g ? 'obj' : verb && /n$/.test(w) && w === w.toLowerCase() ? 'verb' : CONN.test(w) ? 'conn' : 'plain']);
    return { en, g, key, word, copy: !!copy, h: {}, last: [], t: g ? [[ART[g], 'plain']].concat(t) : t };
  }
  // words that went wrong before, from this lesson or an earlier one
  function missed(s) {
    if (!P) return [];
    const out = [];
    MM.lessons().filter(l => l.day && l.day <= s.day && Array.isArray(l.vocab)).forEach(l => {
      const rec = P.lesson(l.id), miss = rec && rec.typing && rec.typing.miss;
      if (Array.isArray(miss)) l.vocab.forEach(v => { if (miss.includes(v[0])) out.push(Object.assign(wordItem(v), { from: l.id, warm: true })); });
    });
    return out.slice(-WARMUP);
  }
  function itemsFor(s, round) {
    if (round !== 'words') return s.typing[round].map(sentence);
    const out = missed(s), warm = new Set(out.map(x => x.key));
    const vs = s.vocab.filter(v => !warm.has(v[0]));
    for (let i = 0; i < vs.length; i += 3) { // three to copy, then the same three from memory
      const b = vs.slice(i, i + 3);
      b.forEach(v => out.push(Object.assign(wordItem(v, true), { from: s.id })));
      b.forEach(v => out.push(Object.assign(wordItem(v), { from: s.id })));
    }
    return out;
  }
  const fresh = (s, round) => ({ round, items: itemsFor(s, round), i: 0, val: '', help: false, tries: 0, wait: false, keys: 0, slips: 0, chars: 0, ms: 0, t0: 0, miss: new Set(), over: false });

  // ---------- checking ----------
  // Compares what is typed with the item, word by word. good: finished words that are right; err: the first wrong one.
  function judge(it, val, enter) {
    const ws = val.split(/\s+/).map(strip).filter(Boolean), open = !enter && !/\s$/.test(val), T = it.t.map(x => strip(x[0]));
    const r = { good: 0, err: null, live: false, done: false, notes: [] };
    for (let i = 0; i < ws.length; i++) {
      const w = ws[i], t = T[i], typing = open && i === ws.length - 1;
      if (t == null) { r.err = { i, w }; return r; }
      if (fold(w) === fold(t)) {
        r.good++;
        if (w !== t && !(i === 0 && low(w) === low(t) && t[0] === t[0].toUpperCase() && it.end)) {
          if (low(w) === low(t)) r.notes.push(t[0] !== t[0].toLowerCase() ? `Capital letter: <b>${esc(t)}</b>.` : `Small letters: <b>${esc(t)}</b>.`);
          else r.notes.push(`Written with its own letter: <b>${esc(t)}</b>.`);
        }
        continue;
      }
      if (typing && fold(t).startsWith(fold(w))) return r;
      r.err = { i, w }; r.live = typing; return r;
    }
    r.done = r.good === T.length;
    return r;
  }
  function near(a, b) { // edit distance, enough to tell a typo from another word
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } }
    return d[b.length];
  }
  // a right word in the wrong place: position i is next, the word belongs at j
  function order(it, i, j) {
    const want = it.t[i][1], role = it.t[j][1], got = `<b>${esc(strip(it.t[j][0]))}</b>`, final = it.last.includes(j);
    const conn = it.t.slice(0, i).filter(x => x[1] === 'conn').pop();
    if (final && !it.last.includes(i)) return conn ? `After <b>${esc(low(conn[0]))}</b>, the verb ${got} waits until the end of its clause.` : `The verb ${got} waits until the end of its clause.`;
    if (role === 'verb2' && it.end) return `Not ${got} yet: it goes to the end.`;
    if (want === 'verb' && !it.last.includes(i) && it.end) {
      if (i === 0) return it.end === '!' ? 'A command starts with the <b>verb</b>.' : 'Yes/no question: the <b>verb</b> goes first.';
      if (/,$/.test(it.t[i - 1][0])) return 'The first clause counts as position 1, so the <b>verb</b> comes now.';
      return `Not ${got} yet. Position 1 is taken, so the <b>verb</b> comes now.`;
    }
    if (want === 'subj' && i && it.t[i - 1][1] === 'verb' && !it.last.includes(i - 1)) return 'The <b>subject</b> comes right after the verb here.';
    if (want === 'conn' && i === 0 && it.end === '?') return 'The question word goes first.';
    return `Right word, but something else comes before ${got}.`;
  }
  function explain(s, it, e) {
    const T = it.t.map(x => strip(x[0])), t = T[e.i], role = it.t[e.i] && it.t[e.i][1];
    if (t == null) return 'One word too many.';
    const hint = it.h && it.h[t], j = T.findIndex((x, k) => k > e.i && fold(x) === fold(e.w));
    if (j > 0 && !(hint && it.t[j][1] === 'plain')) return order(it, e.i, j);
    if (it.g && e.i === 0) return /^(der|die|das)$/.test(low(e.w)) ? `<b>${esc(it.word)}</b> is ${GENDER[it.g]}: <b>${t}</b>.` : 'Start with the article: der, die or das.';
    if (hint) return hint;
    if (bare(e.w) === bare(t)) return /[äöüß]/i.test(t) ? `Nearly: it needs <b>${esc((t.match(/[äöüß]/gi) || []).join(', '))}</b>. Use the keys below, or type ae, oe, ue, ss.` : 'Nearly: no dots here.';
    const a = fold(e.w), b = fold(t);
    if (role === 'verb' && !it.word && a.slice(0, 3) === b.slice(0, 3)) {
      const subs = it.t.map((x, k) => [x, k]).filter(([x]) => x[1] === 'subj').sort((p, q) => Math.abs(p[1] - e.i) - Math.abs(q[1] - e.i)), sub = subs[0] && strip(subs[0][0][0]);
      return `Right verb, wrong form.${sub && /^(ich|du|er|sie|es|wir|ihr|man)$/i.test(sub) ? ` Which ending goes with <b>${esc(sub === 'Sie' && it.end === '?' ? sub : sub.toLowerCase())}</b>?` : ''}`;
    }
    return near(a, b) <= 2 ? 'Close. Check the spelling.' : 'A different word goes here.';
  }

  // ---------- the page ----------
  function body(s) {
    return `
<section>
  <h2>How it works</h2>
  <p><b>Wörter</b>: copy each new word once, then type it from memory. Nouns come with their article. <b>Wortgruppen</b>: put the words together. <b>Sätze</b>: write whole sentences with this week’s rule. Each word you get right lands on the counter.</p>
  <p>No German keyboard? Tap ä ö ü ß, or type ae, oe, ue and ss. Full stops and question marks are optional.</p>
  <p>Words that trip you up come back at the start of your next session. They are saved in this browser only.</p>
</section>
<p><a href="#${s.id}">← Back to Week ${s.day}: ${esc(s.title)}</a></p>`;
  }

  function page(s) {
    let st = null; // outlives a rebuilt stage (the engine rebuilds it once, when the fonts arrive)
    MM.page({
      id: idOf(s), label: `Wk ${s.day}`, title: 'Tippen',
      tagline: `Type the words of Week ${s.day}, then build sentences with them: ${s.title}.`,
      prompt: 'Read the English, type the German. Every right word lands on the counter.',
      body: body(s),
      mount(ctx) {
        const K = G.kit(ctx), V = K.V;
        document.getElementById('day').textContent = `Week ${s.day} · Typing practice`;
        if (!st) st = fresh(s, 'words');
        ctx.backdrop({ center: V(0, 0, -2) });
        ctx.scene.userData.noTap = false;
        const S = G.stageRow(ctx, K, { pos: V(0, 0, 0), maxW: 9.6 }), bench = G.bench(ctx, K);
        const pos = K.tag('', V(0, 1.4, 0), 'q');
        const cast = () => ctx.cast && ctx.cast.bird.userData;
        let timer = 0, alive = true, sound = true, shown = 0, tapped = -1e4; // arrow keys on the chips must not lose their focus to the field; a tap may
        const tap = () => { tapped = performance.now(); };

        const chips = K.chips('Runde', ROUNDS, st.round, v => { stop(); st = fresh(s, v); begin(performance.now() - tapped < 800); });
        ctx.controls.addEventListener('pointerdown', tap);
        const box = K.el('div', 'ty');
        box.innerHTML = `
          <div class="ty-top"><span class="ty-n"></span><span class="ty-bar"><i></i></span></div>
          <p class="ty-cue"></p>
          <div class="ty-field"><div class="ty-line" aria-hidden="true"></div>
            <input type="text" lang="de" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-label="Type the German" aria-describedby="ty-msg"></div>
          <p class="ty-msg" id="ty-msg" role="status"></p>
          <div class="ty-keys">${['ä', 'ö', 'ü', 'ß'].map(c => `<button type="button" class="chip ty-k" data-k="${c}" aria-label="Insert ${c}">${c}</button>`).join('')}<button type="button" class="btn ghost ty-show">Show me</button></div>`;
        const end = K.el('div', 'ty-end'); end.hidden = true;
        ctx.controls.append(box, end);
        const $ = q => box.querySelector(q), input = $('input'), line = $('.ty-line'), msg = $('.ty-msg');
        const item = () => st.items[st.i];
        const say = t => { if (sound) ctx.say(t); };
        const text = it => it.t.map(x => x[0]).join(' ') + (it.end || '');

        // ----- stage: the item's words as blocks; those typed so far stand on the counter -----
        const toks = it => it.t.map(([w, r], i) => ['w' + i, w, r]).concat(it.end ? [['p', it.end, 'punct']] : []);
        function stage(n, snap) {
          const it = item(), all = toks(it), keys = all.slice(0, n).map(x => x[0]);
          if (it.end && n === it.t.length) keys.push('p');
          if (snap) { const size = S.show(all, all.map(x => x[0]), { snap: true, cap: false }), lines = S.lines; bench(size, lines); if (ctx.film) G.rowFit(ctx, K, size, lines); else ctx.fit(Math.max(7.5, size.w + 2), 4.1 + size.h, V(0, 0.45, 0), V(0, 0.48, 1)); }
          S.show(all, keys, { snap: !!snap, cap: false });
          if (n > shown && !snap && ctx.cast) ctx.cast.look(S.at('w' + (n - 1)), 1.2);
          shown = n;
          const v = it.mark;
          if (it.tag && n === it.t.length && v >= 0) { const p = S.at('w' + v); const low = p.y < -0.5; pos.pos.set(p.x, 1.2, p.z); pos.to = low ? null : V(p.x, p.y + 0.44, p.z); /* above the top row, never on a word */ pos.set(it.tag); if (!snap) S.pop(['w' + v], 0.25); }
          else pos.set('');
        }

        // ----- the line you type on -----
        function draw(j) {
          const it = item(), show = it.copy || st.help, parts = st.val.replace(/^\s+/, '').split(/\s+/), at = Math.min(parts.length - 1, it.t.length - 1);
          line.innerHTML = it.t.map(([t], i) => {
            const last = i === it.t.length - 1, w = i < at || (i === at && !last) ? parts[i] || '' : i === at ? parts.slice(i).join(' ') : '';
            const right = st.wait || (j && i < j.good);
            const cls = right ? `ok r-${it.t[i][1]}` : i === at ? 'now' : '';
            if (right) return `<span class="ty-w ${cls}">${esc(t)}</span>`;
            const bad = j && j.err && j.err.i <= i && w, ft = fold(t);
            let out = ''; for (let c = 0; c < w.length; c++) out += `<span class="${bad && !ft.startsWith(fold(w.slice(0, c + 1))) ? 'x' : 'y'}">${esc(w[c])}</span>`;
            const rest = show ? t.slice(w.length) : '';
            return `<span class="ty-w ${cls}" style="min-width:${Math.max(2, t.length)}ch">${out}${i === at ? '<i class="ty-caret"></i>' : ''}<span class="ghost">${esc(rest)}</span></span>`;
          }).join(' ') + (it.end ? `<span class="ty-p">${it.end}</span>` : '');
        }
        function tell(html, kind) { msg.innerHTML = html || ''; msg.className = 'ty-msg' + (kind ? ' ' + kind : ''); }

        function begin(focus, quiet) {
          end.hidden = true; box.hidden = false;
          const it = item();
          st.val = ''; st.help = false; st.tries = 0; st.wait = false; st.t0 = 0; input.value = '';
          ask(it); tell(it.warm ? 'From last time.' : ''); draw(null); stage(0, true);
          if (focus) input.focus({ preventScroll: true });
          if (it.copy && !quiet) say(text(it));
        }
        function ask(it) {
          const n = st.items.length, first = strip(it.t[0][0]) + (it.lead ? ' ' + it.t.slice(1, it.lead).map(x => x[0]).join(' ') : '');
          $('.ty-n').textContent = `${st.i + 1} / ${n}`; $('.ty-bar i').style.width = (st.i / n * 100) + '%';
          $('.ty-cue').innerHTML = `<b>${esc(it.en)}</b>${it.start ? ` <span>Start with <em lang="de">${esc(first)}</em></span>` : it.copy ? ' <span>Copy it</span>' : it.word ? ' <span>From memory</span>' : ''}`;
          input.setAttribute('aria-label', `Type the German for: ${it.en}${it.copy ? `. Copy: ${text(it)}` : it.start ? `. Start with ${first}` : ''}`);
        }

        function wrong(e) { // a finished word is wrong: say why; the second time, show the answer
          const it = item(), why = explain(s, it, e);
          st.tries++; if (!it.copy) flag(it);
          if (st.tries > 1) st.help = true;
          tell(why, 'bad'); const b = cast(); if (b && !b.busy()) b.no();
        }
        function flag(it) {
          if (it.flagged) return; it.flagged = true;
          if (it.word) st.miss.add(it.from + '#' + it.key);
          if (!it.again) st.items.push(Object.assign({}, it, { flagged: false, again: true, warm: false })); // once more at the end of the round
        }
        function right(j) {
          const it = item(); st.wait = true;
          st.chars += text(it).length; if (st.t0) st.ms += performance.now() - st.t0;
          if (it.word && !it.copy && !it.flagged && it.warm) settle(it);
          stage(it.t.length); draw(j);
          tell([...new Set(j.notes)].join(' ') || (it.note ? it.note : it.copy ? '' : 'Richtig!'), 'good');
          say(text(it)); const b = cast(); if (b && !it.copy && (!sound || !document.documentElement.classList.contains('has-voice')) && !b.busy()) b.yes();
          clearTimeout(timer); timer = setTimeout(next, it.copy ? 800 : j.notes.length ? 2000 : it.note ? 3200 : 1200);
        }
        function next(keep) {
          clearTimeout(timer); if (!alive || !st.wait) return;
          st.i++; if (st.i >= st.items.length) return finish();
          begin(false); if (keep) { input.value = keep; typed(1); }
        }
        const stop = () => { clearTimeout(timer); };

        function typed(added) {
          if (st.wait) return;
          const it = item(); st.val = input.value;
          if (!st.t0 && st.val.trim()) st.t0 = performance.now();
          const j = judge(it, st.val, false);
          if (added > 0) { st.keys += added; if (j.err) st.slips += added; }
          if (j.done) return right(j);
          // a wrong word is explained when it is finished, or at once if it belongs later in the sentence
          const e = j.err, key = e && e.i + e.w, early = e && j.live && e.w.length > 1 && it.t.some((x, k) => k > e.i && fold(x[0]) === fold(e.w));
          if (e && (!j.live || early)) { if (st.said !== key) { st.said = key; wrong(e); } } else { if (!e) st.said = null; if (msg.classList.contains('bad') && !e && added > 0) tell(''); }
          draw(j); if (j.good !== shown) stage(j.good);
        }
        let len = 0;
        input.addEventListener('input', e => {
          if (st.wait) { const c = (e.data || '').trim(); input.value = ''; len = 0; if (c) { next(c); len = input.value.length; } return; }
          const n = input.value.length, d = n - len; len = n; typed(d);
          if (st.wait) len = 0;
        });
        input.addEventListener('keydown', e => {
          if (/^(ArrowLeft|ArrowRight|ArrowUp|Home)$/.test(e.key)) { e.preventDefault(); return; } // the drawn caret is always at the end
          if (e.key !== 'Enter' || e.isComposing) return;
          e.preventDefault();
          if (st.wait) { next(); len = 0; return; }
          const j = judge(item(), input.value, true);
          if (j.err) { st.said = j.err.i + j.err.w; wrong(j.err); draw(j); } else if (j.done) right(j); else tell(input.value.trim() ? 'Keep going, there is more.' : '');
        });
        const caretEnd = () => { const n = input.value.length; try { input.setSelectionRange(n, n); } catch (e) { /* not focusable yet */ } };
        input.addEventListener('focus', () => { document.body.classList.add('ty-on'); caretEnd(); setTimeout(() => { if (alive && document.activeElement === input) ctx.host.scrollIntoView({ block: 'start' }); }, 250); });
        input.addEventListener('blur', () => setTimeout(() => { if (alive && document.activeElement !== input) document.body.classList.remove('ty-on'); }, 200));
        input.addEventListener('pointerup', caretEnd);
        box.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => e.preventDefault())); // keep the phone keyboard open
        box.querySelectorAll('.ty-k').forEach(b => b.addEventListener('click', () => { if (st.wait) return; input.value += b.dataset.k; len = input.value.length; input.focus({ preventScroll: true }); typed(1); }));
        $('.ty-show').addEventListener('click', () => { if (st.wait) return; const it = item(); st.help = true; if (!it.copy) flag(it); draw(judge(it, st.val, false)); input.focus({ preventScroll: true }); say(text(it)); });

        // ----- saving and the end of a round -----
        const recOf = id => ((P && P.lesson(id)) || {}).typing || {};
        function settle(it) { if (P && P.typing) P.typing(it.from, { miss: (recOf(it.from).miss || []).filter(w => w !== it.key) }); }
        function finish() {
          st.over = true; $('.ty-bar i').style.width = '100%'; box.hidden = true; document.body.classList.remove('ty-on');
          const acc = st.keys ? Math.round(100 * (st.keys - st.slips) / st.keys) : 100, wpm = st.ms ? Math.round(st.chars / 5 / (st.ms / 60000)) : 0;
          const words = [...st.miss].map(k => k.split('#'));
          if (P && P.typing) {
            const by = {}; words.forEach(([id, w]) => (by[id] = by[id] || []).push(w));
            by[s.id] = by[s.id] || [];
            for (const id in by) P.typing(id, Object.assign({ miss: [...new Set((recOf(id).miss || []).concat(by[id]))] }, id === s.id ? { best: Math.max(recOf(id).best || 0, acc) } : {}));
          }
          if (window.AkooReview) words.forEach(([id, w]) => AkooReview.missWord(id, w)); // and they come up in Review from tomorrow
          const k = ROUNDS.findIndex(r => r.v === st.round), nx = ROUNDS[k + 1];
          end.innerHTML = `<p class="ty-res"><b>${ROUNDS[k].label} fertig!</b> ${acc}% of letters right first time, ${wpm} words a minute.</p>${words.length ? `<p>Coming back next time: <span lang="de">${words.map(w => esc(w[1])).join(', ')}</span>.</p>` : ''}`;
          const row = K.el('div', 'row'), go = (label, v, ghost) => { const b = K.el('button', 'btn' + (ghost ? ' ghost' : ''), label); b.type = 'button'; b.addEventListener('click', () => { st = fresh(s, v); chips.set(v); begin(true); }); row.append(b); return b; };
          const main = nx ? go(`Next: ${nx.label}`, nx.v) : null, re = go('Again', st.round, !!nx);
          if (!nx) { const a = K.el('a', 'btn ghost', 'Back to the lesson'); a.href = '#' + s.id; row.append(a); }
          end.append(row); end.hidden = false; (main || re).focus({ preventScroll: true });
          const b = cast(); if (b) { b.yes(); ctx.cast.shed(6); }
          K.announce(end.querySelector('.ty-res').textContent);
        }

        const snd = K.toggle('Sound', true, on => { sound = on; if (!on && window.speechSynthesis) window.speechSynthesis.cancel(); });
        snd.classList.add('ty-snd'); snd.addEventListener('pointerdown', e => e.preventDefault()); $('.ty-top').append(snd);
        K.onPortrait(() => { const n = shown; if (!st.over) { stage(n, true); } });
        if (st.over) st = fresh(s, st.round);
        const v = st.val; begin(false, true); if (v) { input.value = v; len = v.length; typed(0); }
        return { dispose() { alive = false; stop(); ctx.controls.removeEventListener('pointerdown', tap); document.body.classList.remove('ty-on'); } };
      },
    });
  }

  MM.lessons().filter(s => s.typing && Array.isArray(s.vocab)).forEach(page);

  // the way in: a card under the lesson's word list
  function link(el, s) {
    if (!s || !s.typing || !MM.lessons().includes(s)) return;
    const sec = document.createElement('section'); sec.className = 'ty-in';
    sec.innerHTML = `<h2>Tippen</h2><p>Learn these words by typing them, then write sentences with this week’s rule. About five minutes.</p><p><a class="btn" href="#${idOf(s)}">Start typing</a></p>`;
    const words = el.querySelector('#words'); if (words) words.after(sec); else el.append(sec);
  }
  window.AkooTyping = {
    link, judge, explain,
    lessons: () => MM.lessons().filter(s => s.typing).map(s => s.id),
    items: (id, round) => itemsFor(MM.lessons().find(s => s.id === id), round),
  };
})();
