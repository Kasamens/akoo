/* Akoo placement test: "Where should I start?"
 * Five questions per level, drawn from the real lesson quizzes and spread across the level.
 * 4 or more right moves you up a level; otherwise it recommends a starting week and links to it.
 * Works for any course: levels are the lesson "week" groups (1 A1, 2 A2, 3 B1) that the course has.
 * Nothing is saved and missed questions don't go into the review pile: you haven't studied them yet.
 * Loaded after shared/app.js, shared/kit.js and the scene files; adds a sidebar link and the #placement page.
 */
(function () {
  'use strict';
  const MM = window.MM, G = window.GK;
  if (!MM || !MM.page || !G) return;

  const PER = 5, PASS = 4;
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

  // PER lessons spread evenly across the level, one random multiple-choice question from each
  function sample(level) {
    const L = level.lessons, n = Math.min(PER, L.length), out = [];
    for (let i = 0; i < n; i++) {
      const s = L[Math.round(i * (L.length - 1) / Math.max(1, n - 1))];
      const picks = s.quiz.filter(q => q.type === 'pick');
      out.push({ s, q: picks[Math.floor(Math.random() * picks.length)] });
    }
    return out;
  }

  // where to start, from the level that wasn't passed: the earliest lesson missed in it,
  // or the start of the level when most of it was missed
  function advise(level, res) {
    const missed = res.filter(r => !r.ok);
    const right = res.length - missed.length;
    if (right <= 2 || !missed.length) return level.lessons[0];
    return missed[0].s;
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
    tagline: 'A few questions per level, taken from the lessons themselves. Pass a level and you climb a step.',
    prompt: 'Answer five questions for each level. Four right and you climb to the next step.',
    body: `<section id="ptest"><h2>Placement test</h2><div data-placement></div></section>
<section><h2>How it works</h2>
  <p>Each level asks <b>${PER} questions</b>, one from each of ${PER} lessons spread across it. Get <b>${PASS} or more</b> right and you move up. When a level is harder, you get a starting week: the first lesson you missed there, or the start of the level if most of it was new.</p>
  <p>It takes a few minutes, nothing is saved, and you can take it again any time. It’s a guide, not a grade: if a lesson feels easy, skim it and move on.</p>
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
        const why = right <= 2 ? `most of ${short(lv.w)} is new, so start at the beginning of the level`
          : `you know some of ${short(lv.w)}; your first miss was in ${wk(s)}`;
        out.innerHTML = `<p><b>${right} / ${res.length}</b> in ${short(lv.w)}: ${why}.</p>
          <p class="pl-go"><a class="btn" href="#${s.id}">Start at ${wk(s)}: ${s.title} →</a></p>`
          + (stage === 0 && right <= 2 ? '<p>New to the language? The <a href="#akoo">Learn like a parrot</a> page explains how Akoo works.</p>' : '');
        K.announce(`${right} of ${res.length}. Start at ${wk(s)}, ${s.title}.`);
      }
      // the explainer stays put when the stage is rebuilt (font load, resize): only start a test on a fresh page
      if (!host.children.length) { if (LV.length) run(); else host.innerHTML = '<p>No lessons with quizzes yet.</p>'; }
      K.btn('Start over', () => { stage = 0; moveTo(-1); run(); }, true);
    },
  });
})();
