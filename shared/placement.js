/* Akoo placement test: "Where should I start?"
 * Modelled on common online placement tests (Goethe-Institut ~30 items in 15-20 min, the EU Academy's
 * French test 31 items): one multiple-choice test of about 30 grammar questions that runs from easy to hard
 * across every level the course has (10 per level with three levels, 15 with two), taken from the lesson quizzes.
 * Your level is the highest one where you got about 70% right and passed every level below it; the starting
 * week is the first lesson missed in the next level, or its start when half or more of it was new.
 * The test ends early after a level that was mostly new, so beginners don't face grammar they haven't met.
 * "I don't know yet" counts as a miss without a guess. Works for any course: levels are the lesson "week"
 * groups (1 A1, 2 A2, 3 B1). Progress isn't touched and missed questions don't go into the review pile.
 * One anonymous score row per level taken is sent through AkooStats (see the privacy page).
 * Loaded after shared/app.js, shared/kit.js and the scene files; adds a sidebar link and the #placement page.
 */
(function () {
  'use strict';
  const MM = window.MM, G = window.GK;
  if (!MM || !MM.page || !G) return;

  const TOTAL = 30, MAX_PER = 15; // about 30 questions in all, never more than 15 from one level
  const passMark = n => Math.ceil(n * 0.7); // about 70%, the usual pass mark (7 of 10, 11 of 15)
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
  // n lessons spread evenly across the level (repeating lessons when the level has fewer than n)
  const spread = (L, n) => Array.from({ length: n }, (_, i) => L.length >= n ? L[Math.round(i * (L.length - 1) / Math.max(1, n - 1))] : L[i % L.length]);

  // n grammar questions: one per lesson spread over the level, never the same question twice
  function sample(level, n) {
    const out = [], used = new Set();
    spread(level.lessons, n).forEach(s => {
      const picks = s.quiz.filter(q => q.type === 'pick' && !used.has(q.q));
      if (picks.length) { const q = pickOne(picks); used.add(q.q); out.push({ s, q }); }
    });
    return out.sort((x, y) => x.s.day - y.s.day); // in course order, easiest first
  }

  // where to start in a level that wasn't passed: the earliest lesson missed in it,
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
    tagline: `About ${TOTAL} grammar questions, easy to hard, across every level. Your result is the step you reach.`,
    prompt: `Answer about ${TOTAL} questions from the first level up. Your level is the highest one you get about 70% right.`,
    body: `<section id="ptest"><h2>Placement test</h2><div class="pl-age"></div><div data-placement></div></section>
<section><h2>How it works</h2>
  <p>Like the placement tests language schools use, it’s one multiple-choice test that starts easy and gets harder. It asks <b>about ${TOTAL} grammar questions</b>, taken from lessons spread across every level. Your level is the highest one where you get <b>about 70%</b> right, as long as you passed the ones below it. Then you get a starting week: the first lesson you missed in the next level, or its start if half or more of it was new.</p>
  <p>If most of a level is new, the test stops there, so you won’t be asked about grammar you haven’t met. Not sure of an answer? Choose <b>I don’t know yet</b> rather than guess: it gives a truer result.</p>
  <p>It takes about 15 minutes, it doesn’t change your progress, and you can take it again any time for different questions. It’s a guide, not a grade: if a lesson feels easy, skim it and move on. It tests grammar only, not vocabulary, listening or speaking.</p>
</section>`,
    mount(ctx) {
      const K = G.kit(ctx);
      document.getElementById('day').textContent = 'Placement';
      ctx.backdrop({ center: K.V(0, 0, -2) });
      const LV = levels();
      const PER = Math.min(MAX_PER, Math.floor(TOTAL / Math.max(1, LV.length)));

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
      if (window.AkooStats && AkooStats.agePicker) AkooStats.agePicker(document.querySelector('.pl-age'));
      let taken = [], asked = 0, run = 0;
      const climbed = () => { let k = 0; while (k < taken.length && taken[k].passed) k++; return k; }; // levels passed in a row

      function start() {
        const me = ++run; taken = []; asked = 0; moveTo(-1);
        label.set(`${short(LV[0].w)} → ${short(LV[LV.length - 1].w)}`);
        host.innerHTML = `<p class="rv-sum"><b>About ${PER * LV.length} questions</b> · ${LV.map(lv => short(lv.w)).join(' → ')} · easy first</p><div class="pl-blocks"></div><div class="pl-out" aria-live="polite"></div>`;
        block(0, me);
      }
      // one level's questions, added below the last; the next level follows on its own
      function block(i, me) {
        const lv = LV[i], items = sample(lv, PER), res = [];
        const wrap = document.createElement('div'); wrap.className = 'pl-block';
        wrap.innerHTML = `<p class="pl-step">${LEVELS[lv.w] || short(lv.w)}</p><div class="pl-quiz"></div>`;
        host.querySelector('.pl-blocks').appendChild(wrap);
        const qs = items.map((it, j) => Object.assign({}, it.q, {
          idk: 'I don’t know yet',
          onAnswer: ok => {
            if (me !== run) return; // a restarted test
            res[j] = { s: it.s, ok };
            if (res.filter(Boolean).length < items.length) return;
            const right = res.filter(r => r.ok).length;
            taken.push({ lv, res, right, passed: right >= passMark(res.length) });
            if (climbed() === taken.length) moveTo(i); // passed this level and every one below
            const mostlyNew = right <= res.length / 2;
            if (i < LV.length - 1 && !mostlyNew) block(i + 1, me); else finish();
          },
        }));
        ctx.quiz(wrap.querySelector('.pl-quiz'), qs, null);
        const ol = wrap.querySelector('ol'); if (ol) ol.start = asked + 1; // one running count of questions
        asked += items.length;
      }
      function finish() {
        const k = climbed(), out = host.querySelector('.pl-out');
        const right = taken.reduce((n, t) => n + t.right, 0), total = taken.reduce((n, t) => n + t.res.length, 0);
        const rows = taken.map(t => `${short(t.lv.w)} ${t.right}/${t.res.length}${t.passed ? ' ✓' : ''}`).join(' · ');
        const stoppedEarly = taken.length < LV.length && taken.length - 1 !== climbed(); // stopped at a later level than the one advised
        const top = k === LV.length;
        const s = top ? null : advise(LV[k], taken[k].res);
        // one anonymous row per level taken: its score, the overall outcome, and which lessons the misses came from
        const outcome = top ? 'top' : 'start-' + s.id;
        taken.forEach((t, i) => window.AkooStats && AkooStats.score && AkooStats.score({ test: 'placement', level: short(t.lv.w), right: t.right, total: t.res.length, result: i < k ? 'pass' : outcome, missed: t.res.filter(r => !r.ok).map(r => r.s.id) }));
        const sum = `<p><b>${right} / ${total}</b> right · ${rows}</p>`;
        if (top) {
          label.set('Top step!');
          out.innerHTML = sum + `<p>You know everything Akoo covers so far. Use <a href="#review">Review</a> and the quizzes to keep it fresh, and skim any lesson that looks unfamiliar.</p>`;
          K.announce(`${right} of ${total}. Top step. You know everything Akoo covers so far.`);
          return;
        }
        const t = taken[k], lv = short(LV[k].w);
        const known = k ? `You know ${short(LV[k - 1].w)}. ` : '';
        const why = t.right <= t.res.length / 2 ? `most of ${lv} is new, so start at the beginning of ${lv}`
          : `you know some of ${lv}; your first miss was in ${wk(s)}`;
        label.set(`Start at ${wk(s)}`);
        out.innerHTML = sum + `<p>${known}${why[0].toUpperCase() + why.slice(1)}.${stoppedEarly ? ` The test stopped after ${short(taken[taken.length - 1].lv.w)}, as most of it was new.` : ''}</p>
          <p class="pl-go"><a class="btn" href="#${s.id}">Start at ${wk(s)}: ${s.title} →</a></p>`
          + (k === 0 && t.right <= t.res.length / 2 ? '<p>New to the language? The <a href="#akoo">Learn like a parrot</a> page explains how Akoo works.</p>' : '');
        K.announce(`${right} of ${total}. Start at ${wk(s)}, ${s.title}.`);
      }
      // the explainer stays put when the stage is rebuilt (font load, resize): only start a test on a fresh page
      if (!host.children.length) { if (LV.length) start(); else host.innerHTML = '<p>No lessons with quizzes yet.</p>'; }
      K.btn('Start over', () => { if (LV.length) start(); }, true);
    },
  });
})();
