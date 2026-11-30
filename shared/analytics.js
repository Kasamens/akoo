/* Akoo visit counts: GoatCounter (pages per lesson + a few anonymous events) and
 * Cloudflare Web Analytics (overall traffic + page speed). Both are cookie-free.
 *
 * - Fill in GC_CODE / CF_TOKEN below; an empty value skips that service.
 * - Nothing is sent on localhost, file:, automated browsers, with Global Privacy Control,
 *   or on a device opted out with ?nocount=1 (undo with ?nocount=0). The owner uses this
 *   to keep their own visits out of the numbers.
 * - ?stats=debug logs every would-be count to the console instead of sending it (works on localhost too).
 *
 * API for the rest of the site (safe to call when counting is off):
 *   AkooStats.page(lessonId?)      count the current page; course pages pass the lesson shown
 *   AkooStats.event(name, lesson?) count an event, e.g. event('quiz-pass', 'praesens') -> quiz-pass/de/praesens
 *   AkooStats.score(row)           send one anonymous result row (a finished quiz or placement level) to the
 *                                  Apps Script in tools/scores/Code.gs, which appends it to the "Akoo scores" sheet.
 *                                  A row holds only the course, test, lesson or level, score and missed questions: no ID,
 *                                  no time of day, nothing that links two rows to the same person. Same opt-outs as above.
 *   AkooStats.agePicker(el)        fill el with the optional "Your age" range menu. The choice is kept in this browser
 *                                  (akoo:age) and added to score rows as a broad band; children are one band, "under 16".
 */
(function () {
  const GC_CODE = 'akoobird'; // GoatCounter site: https://akoobird.goatcounter.com
  const CF_TOKEN = ''; // Cloudflare Web Analytics beacon token (not set up yet; empty = skipped)
  // the scores web app (tools/scores/Code.gs; setup in tools/scores/README.md). Empty = score rows aren't sent.
  const SCORES = 'https://script.google.com/macros/s/AKfycbwFaYYIrJHcjHmMc1H4fwNteHCfRV1oZOQVUiymQkYa10pSYpZ9JrkEEZ57NPw_pGEY/exec';

  const q = new URLSearchParams(location.search);
  const store = (k, v) => { try { v === undefined ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  if (q.get('nocount') === '1') store('akoo:nocount', '1');
  if (q.get('nocount') === '0') store('akoo:nocount');
  let optedOut = false;
  try { optedOut = localStorage.getItem('akoo:nocount') === '1'; } catch (e) {}

  const debug = q.get('stats') === 'debug';
  const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test(location.hostname);
  const blocked = optedOut || navigator.webdriver || navigator.globalPrivacyControl === true;
  const live = !debug && !local && !blocked;

  // course language from the course config, else from the path (/de/, /fr/)
  const lang = () => (window.AKOO && window.AKOO.lang) || ((location.pathname.match(/\/([a-z]{2})\//) || [])[1]) || '';
  // site path without the GitHub Pages project prefix: /akoo/de/ -> /de/
  const base = () => location.pathname.replace(/^\/akoo(?=\/)/, '') || '/';
  const lessonPath = id => base().replace(/\/?$/, '/') + id;
  const PRIVACY = document.currentScript ? new URL('../privacy/', document.currentScript.src).href : '/privacy/';

  // ---------- GoatCounter ----------
  const queue = [];
  let gcReady = false;
  function send(o) {
    if (debug) { console.info('[AkooStats]', blocked ? '(opted out, not counted)' : '', o); return; }
    if (!live || !GC_CODE) return;
    if (gcReady && window.goatcounter && window.goatcounter.count) window.goatcounter.count(o);
    else queue.push(o);
  }
  if (live && GC_CODE) {
    window.goatcounter = { no_onload: true };
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${GC_CODE}.goatcounter.com/count`;
    s.onload = () => { gcReady = true; queue.splice(0).forEach(o => window.goatcounter.count(o)); };
    document.head.appendChild(s);
  }

  // ---------- Cloudflare Web Analytics ----------
  if (live && CF_TOKEN) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    document.head.appendChild(s);
  }

  // ---------- API ----------
  let lastPath = null;
  window.AkooStats = {
    page(lessonId) {
      // course pages count the lesson shown (section links inside it don't count again); elsewhere the plain path
      const id = lessonId || (window.AKOO ? decodeURIComponent(location.hash.slice(1)).split('/')[0] : '');
      const path = id ? lessonPath(id) : base();
      if (path === lastPath) return; // same lesson, e.g. a section link inside it
      lastPath = path;
      send({ path, title: document.title });
    },
    event(name, lesson) {
      const path = lesson ? `${name}/${lang()}/${lesson}` : name;
      send({ path, title: name, event: true });
    },
    score(row) {
      const body = Object.assign({ v: 1, kind: 'score', course: lang() }, row);
      const a = age(); if (a) body.age = a;
      if (debug) { console.info('[AkooStats] score', blocked ? '(opted out, not sent)' : '', body); return; }
      if (!live || !SCORES) return;
      // fire and forget: no cookies, no reply needed (no-cors), and it survives the learner leaving the page
      try { fetch(SCORES, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).catch(() => {}); } catch (e) { /* not sent */ }
    },
  };

  // ---------- optional age range ----------
  // broad bands only (never an exact age or birth year), and children are a single band
  const AGES = [['', 'Prefer not to say'], ['under-16', 'Under 16'], ['16-24', '16–24'], ['25-34', '25–34'], ['35-54', '35–54'], ['55-plus', '55 or over']];
  const AGE_KEY = 'akoo:age';
  function age() { try { const v = localStorage.getItem(AGE_KEY) || ''; return AGES.some(x => x[0] === v) ? v : ''; } catch (e) { return ''; } }
  window.AkooStats.agePicker = el => {
    if (!el || el.querySelector('select')) return;
    el.classList.add('agepick');
    el.innerHTML = `<label><span>Your age <small>(optional)</small></span> <select lang="en">${AGES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
      <small class="agehint">Added only to anonymous quiz results, to see how different ages learn. Kept in this browser. <a href="${PRIVACY}">Privacy</a></small>`;
    const sel = el.querySelector('select');
    sel.value = age();
    sel.addEventListener('change', () => {
      store(AGE_KEY, sel.value || undefined);
      document.querySelectorAll('.agepick select').forEach(o => { if (o !== sel) o.value = sel.value; });
    });
  };
  // the sidebar's "Your progress" box gets one too
  const sideAge = () => { const box = document.querySelector('.prog'); if (box) { const d = document.createElement('div'); box.appendChild(d); window.AkooStats.agePicker(d); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sideAge); else sideAge();

  // pages without the lesson app count themselves; course pages are counted by app.js route()
  const selfCount = () => { if (!window.AKOO) window.AkooStats.page(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', selfCount); else selfCount();

  // clicks worth counting that need no hooks elsewhere
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (/#akoo\/protect$/.test(href)) window.AkooStats.event('protect-click');
    else if (a.closest('.langpick') && a.getAttribute('lang')) window.AkooStats.event('lang-' + a.getAttribute('lang'));
    else if (a.classList.contains('course')) { const m = href.match(/^([a-z]{2})\//); if (m) window.AkooStats.event('lang-' + m[1]); }
  }, true);
})();
