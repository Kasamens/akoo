/* Keeping progress on iPhone and iPad.
 * Safari deletes a site's saved data after 7 days of Safari use without a visit to it. Akoo on the Home Screen
 * is exempt, but has its own storage and starts empty. So this shows one card at the top of a lesson:
 *  - in the browser, once there is something to lose: copy your code, add Akoo to the Home Screen, restore there;
 *  - in the Home Screen app while it is empty: a box to paste that code into.
 * It is only drawn when a page opens, so nothing moves under the reader. `akoo:keep` remembers the answer. */
(function () {
  'use strict';
  const P = window.AkooProgress, KEY = 'akoo:keep', AGAIN = 14; // days before "Not now" asks again
  const NAMES = { de: 'German', fr: 'French', es: 'Spanish' }, NAME = NAMES[P.lang] || P.lang;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  const quiet = () => { try { const v = localStorage.getItem(KEY); return v === 'done' || (v && Date.now() - Number(v) < AGAIN * 864e5); } catch (e) { return true; } };
  const remember = v => { try { localStorage.setItem(KEY, v); } catch (e) { /* ignore */ } };
  const started = d => Object.values((d && d.lessons) || {}).some(l => l.tries || l.done || l.typing);
  // other courses with progress in this browser: each has its own code
  const others = () => Object.keys(NAMES).filter(l => {
    if (l === P.lang) return false;
    try { return started(JSON.parse(localStorage.getItem(`akoo:${l}:v1`))); } catch (e) { return false; }
  }).map(l => NAMES[l]);

  function show(lesson) {
    const old = document.querySelector('.keep'); if (old) old.remove();
    if (!lesson || !ios || !P.available || quiet() || app === started(P.get())) return;
    const el = document.createElement('section');
    el.className = 'keep'; el.setAttribute('aria-labelledby', 'keeph');
    document.querySelector('main .head').append(el);
    (app ? bring : save)(el);
  }

  function on(el, name, f) { el.querySelector(`[data-k="${name}"]`).addEventListener('click', f); }
  function finish(el, v) { remember(v); el.remove(); }

  function save(el) {
    el.innerHTML = `<h3 id="keeph">Don’t lose your progress</h3>
      <p>If you don’t open Akoo for a week, Safari can delete what you’ve saved. Akoo on your Home Screen keeps it.</p>
      <div class="row"><button type="button" class="btn" data-k="how">Show me how</button><button type="button" class="btn ghost" data-k="later">Not now</button></div>`;
    on(el, 'later', () => finish(el, String(Date.now())));
    on(el, 'how', () => steps(el));
  }

  function steps(el) {
    const more = others();
    el.innerHTML = `<h3 id="keeph" tabindex="-1">Move Akoo to your Home Screen</h3>
      <ol>
        <li>Copy your ${NAME} progress. The Home Screen app starts empty, so you’ll paste it there.<br>
          <button type="button" class="btn" data-k="copy">Copy my progress</button>
          <p role="status"></p><textarea readonly hidden aria-label="Your progress code"></textarea></li>
        <li>Tap <b>Share</b> (it may be behind the <b>•••</b> button), then <b>Add to Home Screen</b>. Leave <b>Open as Web App</b> on if you see it.</li>
        <li>Open Akoo from your Home Screen, choose ${NAME}, and paste your progress into the box at the top.</li>
      </ol>
      ${more.length ? `<p>You also have progress in ${more.join(' and ')}. Each course has its own code, so do steps 1 and 3 there too.</p>` : ''}
      <div class="row"><button type="button" class="btn ghost" data-k="done">I’ve done this</button><button type="button" class="btn ghost" data-k="later">Not now</button></div>`;
    el.querySelector('h3').focus({ preventScroll: true });
    on(el, 'done', () => finish(el, 'done'));
    on(el, 'later', () => finish(el, String(Date.now())));
    on(el, 'copy', () => {
      const code = P.exportCode(), ta = el.querySelector('textarea'), msg = el.querySelector('[role=status]');
      const ok = () => { msg.className = 'ok'; msg.textContent = 'Copied. Now add Akoo to your Home Screen.'; };
      const byHand = () => { ta.hidden = false; ta.value = code; ta.focus(); ta.select(); msg.className = ''; msg.textContent = 'Select the whole code below and copy it.'; };
      if (window.AkooStats) AkooStats.event('backup');
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(code).then(ok, byHand); else byHand();
    });
  }

  function bring(el) {
    el.innerHTML = `<h3 id="keeph">Used Akoo in Safari before?</h3>
      <p>Paste your ${NAME} progress code here to carry on where you left off. To get it, open Akoo in Safari and choose Lessons, then Back up.</p>
      <textarea aria-label="Paste your progress code" placeholder="AKOO1-…" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>
      <p role="status"></p>
      <div class="row"><button type="button" class="btn" data-k="go">Restore my progress</button><button type="button" class="btn ghost" data-k="new">I’m new here</button></div>`;
    on(el, 'new', () => finish(el, 'done'));
    on(el, 'go', () => {
      const r = P.importCode(el.querySelector('textarea').value), msg = el.querySelector('[role=status]');
      if (!r.ok) { msg.className = 'err'; msg.textContent = r.error; return; }
      if (window.AkooStats) AkooStats.event('restore');
      el.innerHTML = `<h3 id="keeph">Welcome back</h3><p role="status" class="ok">Your progress is here: ${r.total} lesson${r.total === 1 ? '' : 's'} finished. It’s now saved in this app.</p>`;
    });
  }

  window.AkooKeep = { show };
})();
