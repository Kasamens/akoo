/* Akoo placement test: "Where should I start?"
 * Modelled on common online placement tests (Goethe-Institut ~30 items in 15-20 min, the EU Academy's
 * French test 31 items): multiple choice on grammar and vocabulary, level by level, stopping at the first
 * level you don't pass. Each level has 10 questions: 7 grammar questions from the lesson quizzes, spread
 * across the level, and 3 vocabulary questions built from the lessons' word lists.
 * 7 or more right moves you up a level; otherwise it recommends a starting week and links to it.
 * Works for any course: levels are the lesson "week" groups (1 A1, 2 A2, 3 B1) that the course has.
 * Nothing is saved and missed questions don't go into the review pile: you haven't studied them yet.
 * Loaded after shared/app.js, shared/kit.js and the scene files; adds a sidebar link and the #placement page.
 */
(function () {
  'use strict';
  const MM = window.MM, G = window.GK;
  if (!MM || !MM.page || !G) return;

  const GRAM = 7, VOC = 3, PER = GRAM + VOC, PASS = 7;
  const LANG = (window.AKOO && window.AKOO.lang) || document.documentElement.lang || 'de';
  const LEVELS = (window.AKOO && window.AKOO.levels) || { 1: 'A1', 2: 'A2', 3: 'B1' };
  const short = w => String(LEVELS[w] || '').split('·')[0].trim() || `Level ${w}`;
  const wk = s => `Week ${s.day}`;

  // the course's levels, each with its lessons in order (the intro, week 0, is not a level)
  function levels() {
    const by = {};
    MM.lessons().filter(s => s.week > 0 && (s.quiz || []).some(q => q.type === 'pick'))
      .sort((a, b) => a.day - b.day)
      .forEach(s => { (by[s.week] = by[s.week] || []).push(s); });
    return Object.keys(by).map(Number).sort((a, b) => a - b).map(w => ({ w, lessons: by[w] }));
  }

  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // n lessons spread evenly across the level (repeating lessons when the level has fewer than n)
  const spread = (L, n) => Array.from({ length: n }, (_, i) => L.length >= n ? L[Math.round(i * (L.length - 1) / Math.max(1, n - 1))] : L[i % L.length]);

  // a word with its article, as the lesson's word list shows it
  function withArticle(w) {
    const [word, , g] = w;
    if (!g || /^(le|la|les|un|une|der|die|das|ein|eine)\s|^l[’']/i.test(word)) return word; // no article, or it's already there
    if (LANG === 'fr') return (/^[aeiouyhàâéèêîïôû]/i.test(word) ? 'l’' : (g === 'f' ? 'la ' : 'le ')) + word;
    return ({ m: 'der', f: 'die', n: 'das' }[g] || '') + ' ' + word;
  }
  const meaning = w => String(w[1]).replace(/\s*\((?:plural|pl\.)[^)]*\)/i, '').trim(); // don't give the plural away

  // GRAM grammar questions (one per lesson, spread over the level) + VOC vocabulary questions
  function sample(level) {
    const out = [], used = new Set();
    spread(level.lessons, GRAM).forEach(s => {
      const picks = s.quiz.filter(q => q.type === 'pick' && !used.has(q.q));
      const q = picks.length ? pickOne(picks) : null;
      if (q) { used.add(q.q); out.push({ s, q }); }
    });
    // vocabulary: a word from a lesson in the level, its meaning among two others from the same level
    const words = [];
    level.lessons.forEach(s => (s.vocab || []).forEach(w => { if (w[1] && !/^(ein|eine|un|une)$/i.test(w[0])) words.push({ s, w }); }));
    // ask about single nouns and verbs ("to …"), not phrases
    const askable = words.filter(x => !/\s/.test(x.w[0].replace(/^(le|la|les|der|die|das)\s|^l[’']/i, '')) && (x.w[2] || /^to /i.test(meaning(x.w))));
    const pool = askable.length >= VOC ? askable : words;
    const seen = new Set();
    for (let tries = 0; out.length < PER && tries < 60 && words.length > 3; tries++) {
      const it = pickOne(pool), m = meaning(it.w);
      if (seen.has(it.w[0])) continue;
      // wrong options of the same kind (verb with verb, noun with noun), so the type doesn't give the answer away
      const kind = x => /^to /i.test(meaning(x)) ? 'v' : x[2] ? 'n' : 'o';
      const all = words.filter(x => meaning(x.w) && meaning(x.w) !== m);
      const same = all.filter(x => kind(x.w) === kind(it.w));
      const others = [...new Set((same.length >= 4 ? same : all).map(x => meaning(x.w)))];
      if (others.length < 2) break;
      const wrong = [];
      while (wrong.length < 2) { const o = pickOne(others); if (!wrong.includes(o)) wrong.push(o); }
      seen.add(it.w[0]);
      const word = withArticle(it.w);
      out.push({ s: it.s, q: { type: 'pick', q: `What does “${word}” mean?`, opts: [m, ...wrong], a: 0, why: `<em>${esc(word)}</em>: ${esc(m)}.` } });
    }
    // grammar first, then the words, the way most placement tests are laid out
    return out;
  }

  // where to start, from the level that wasn't passed: the earliest lesson missed in it,
  // or the start of the level when half or more of it was missed
  function advise(level, res) {
    const missed = res.filter(r => !r.ok);
    const right = res.length - missed.length;
    if (right <= res.length / 2 || !missed.length) return level.lessons[0];
    return missed.map(r => r.s).sort((a, b) => a.day - b.day)[0];
  }

  // ---------- sidebar link ----------
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('nav');
    if (!nav) return;
    const a = document.createElement('a');
    a.className = 'revlink plink'; a.href = '#placement';
    a.innerHTML = '<span class="rv-t">Where do I start?</span><span class="rv-n">placement test</span>';
    nav.parentNode.insertBefore(a, nav);
    const cur = () => a.setAttribute('aria-current', location.hash.slice(1).split('/')[0] === 'placement' ? 'page' : 'false');
    cur(); window.addEventListener('hashchange', cur);
  });

  MM.page({
    id: 'placement', label: 'Akoo', title: 'Where do I start?',
    tagline: 'Up to 30 questions on grammar and words, level by level, taken from the lessons themselves. Pass a level and you climb a step.',
    prompt: `Answer ${PER} questions for each level. ${PASS} right and you climb to the next step.`,
    body: `<section id="ptest"><h2>Placement test</h2><div data-placement></div></section>
<section><h2>How it works</h2>
  <p>Like the placement tests language schools use, it’s multiple choice and goes level by level. Each level asks <b>${PER} questions</b>: ${GRAM} on grammar, taken from lessons spread across the level, and ${VOC} on words from those lessons. Get <b>${PASS} or more</b> right and you move up; the test stops at the first level you don’t pass. Then you get a starting week: the first lesson you missed there, or the start of the level if half or more of it was new.</p>
  <p>It takes about 10 to 15 minutes, nothing is saved, and you can take it again any time for different questions. It’s a guide, not a grade: if a lesson feels easy, skim it and move on. It doesn’t test listening or speaking.</p>
</section>`,
    mount(ctx) {
      const K = G.kit(ctx);
      document.getElementById('day').textContent = 'Placement';
      ctx.backdrop({ center: K.V(0, 0, -2) });
      const LV = levels();

      // a painted staircase, one step per level, and a block that climbs
      const STEP_W = 1.6, STEP_H = 0.5, x0 = -((LV.length - 1) * STEP_W) / 2;
      const top = i => -0.4 + (i + 1) * STEP_H;
      LV.forEach((lv, i) => {
        const h = (i + 1) * STEP_H;
        K.at(K.box(STEP_W, h, 1.3, i % 2 ? 'paper' : 'wood'), x0 + i * STEP_W, -0.4 + h / 2, 0);
        K.tag(short(lv.w), K.V(x0 + i * STEP_W, -0.4 + Math.min(h, STEP_H) / 2, 0.7)); // on the front of the step, clear of the climber's label
      });
      const climber = K.at(K.box(0.5, 0.5, 0.5, 'verb'), x0 - STEP_W, -0.15, 0);
      const goal = { x: climber.position.x, y: climber.position.y };
      const label = K.tag('Start here', K.V(0, 0, 0), 'q'); label.obj = climber; label.pos = K.V(0, 0.75, 0);
      ctx.onFrame(dt => {
        climber.position.x += (goal.x - climber.position.x) * K.f(dt, 5);
        climber.position.y += (goal.y - climber.position.y) * K.f(dt, 5);
      });
      const moveTo = i => { // i = -1 is the floor
        goal.x = i < 0 ? x0 - STEP_W : x0 + i * STEP_W;
        goal.y = i < 0 ? -0.15 : top(i) + 0.25;
        if (!ctx.reduce) ctx.pop(climber);
      };
      ctx.fit(Math.max(6, (LV.length + 1) * STEP_W + 1.5), 3.6, K.V(0, 0.4, 0), K.V(0, 0.6, 1));

      const host = document.querySelector('[data-placement]');
      let stage = 0;
      function run() {
        const lv = LV[stage], items = sample(lv), res = [];
        label.set(`${short(lv.w)}: ${PER} questions`);
        host.innerHTML = `<p class="rv-sum"><b>${LEVELS[lv.w] || short(lv.w)}</b> · level ${stage + 1} of ${LV.length}</p><div class="pl-quiz"></div><div class="pl-out" aria-live="polite"></div>`;
        const qs = items.map((it, i) => Object.assign({}, it.q, {
          onAnswer: ok => { res[i] = { s: it.s, ok }; if (res.filter(Boolean).length === items.length) done(lv, res); },
        }));
        ctx.quiz(host.querySelector('.pl-quiz'), qs, null);
      }
      function done(lv, res) {
        const right = res.filter(r => r.ok).length, out = host.querySelector('.pl-out');
        const passed = right >= PASS;
        if (passed) moveTo(stage);
        if (passed && stage < LV.length - 1) {
          label.set(`${short(lv.w)} passed`);
          out.innerHTML = `<p><b>${right} / ${res.length}</b>: you know ${short(lv.w)} well. On to ${short(LV[stage + 1].w)}.</p>`;
          K.announce(`${right} of ${res.length}. ${short(lv.w)} passed.`);
          const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = `Next: ${short(LV[stage + 1].w)} →`;
          b.addEventListener('click', () => { stage++; run(); host.scrollIntoView({ behavior: ctx.reduce ? 'auto' : 'smooth', block: 'start' }); });
          out.appendChild(b);
          return;
        }
        if (passed) { // passed the last level the course has
          label.set('Top step!');
          out.innerHTML = `<p><b>${right} / ${res.length}</b>: you know everything Akoo covers so far. Use <a href="#review">Review</a> and the quizzes to keep it fresh, and skim any lesson that looks unfamiliar.</p>`;
          K.announce('Top step. You know everything Akoo covers so far.');
          return;
        }
        const s = advise(lv, res);
        label.set(`Start at ${wk(s)}`);
        const why = right <= res.length / 2 ? `most of ${short(lv.w)} is new, so start at the beginning of the level`
          : `you know some of ${short(lv.w)}; your first miss was in ${wk(s)}`;
        out.innerHTML = `<p><b>${right} / ${res.length}</b> in ${short(lv.w)}: ${why}.</p>
          <p class="pl-go"><a class="btn" href="#${s.id}">Start at ${wk(s)}: ${s.title} →</a></p>`
          + (stage === 0 && right <= res.length / 2 ? '<p>New to the language? The <a href="#akoo">Learn like a parrot</a> page explains how Akoo works.</p>' : '');
        K.announce(`${right} of ${res.length}. Start at ${wk(s)}, ${s.title}.`);
      }
      // the explainer stays put when the stage is rebuilt (font load, resize): only start a test on a fresh page
      if (!host.children.length) { if (LV.length) run(); else host.innerHTML = '<p>No lessons with quizzes yet.</p>'; }
      K.btn('Start over', () => { stage = 0; moveTo(-1); run(); }, true);
    },
  });
})();
