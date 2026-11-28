/**
 * Akoo feedback receiver (Google Apps Script web app).
 * Deployed from the akoobird@gmail.com account. It receives one JSON message from shared/feedback.js, checks it,
 * gives it a number (AK-0001, AK-0002, ...) and emails it to the inbox below. It never emails visitors.
 * It also receives anonymous score rows (kind: 'score') from AkooStats.score() in shared/analytics.js and appends
 * them to the "Akoo scores" sheet, which it creates in this account's Drive the first time.
 * Setup: tools/feedback/README.md
 */

const INBOX = 'akoobird@gmail.com';
const MAX_PER_HOUR = 30;                 // across all visitors, to stop floods
const TYPES = ['idea', 'confusing', 'mistake', 'praise', 'other'];
const COURSES = ['de', 'fr', 'site'];
const MAX_SCORES_PER_HOUR = 2000;        // score rows, across all visitors
const SCORE_TESTS = ['quiz', 'placement'];
const SCORE_HEADERS = ['Date (UTC)', 'Course', 'Test', 'Lesson', 'Level', 'Right', 'Total', 'Result', 'Missed', 'Age'];
const AGE_BANDS = ['under-16', '16-24', '25-34', '35-54', '55-plus']; // optional, broad on purpose; children are one band

function doPost(e) {
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (p && p.kind === 'score') return reply(saveScore(p));
    const bad = check(p);
    if (bad) return reply({ ok: false, error: bad });
    if (p.website) return reply({ ok: true, id: null });           // honeypot filled: a bot. Say OK, send nothing.
    if (!(Number(p.openMs) >= 3000)) return reply({ ok: false, error: 'please take a moment before sending' });
    if (!allowed()) return reply({ ok: false, error: 'too many messages right now, please try again in an hour' });

    const id = nextId();
    const f = clean(p, id);
    MailApp.sendEmail({
      to: INBOX,
      subject: `[Akoo feedback] ${id} · ${cap(f.type)} · ${f.course}/${f.lesson ? f.lesson.id : 'site'}`,
      body: text(f),
      name: 'Akoo feedback',
    });
    return reply({ ok: true, id });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'something went wrong on our side' });
  }
}

// A visit in a browser shows this, which is handy to check the deployment works.
function doGet() {
  return ContentService.createTextOutput('Akoo feedback receiver is running. Send feedback from the Akoo site.');
}

function check(p) {
  if (!p || p.v !== 1) return 'unknown message format';
  if (TYPES.indexOf(p.type) < 0) return 'unknown feedback type';
  if (COURSES.indexOf(p.course) < 0) return 'unknown course';
  const m = String(p.message || '').trim();
  if (m.length < 10) return 'message is too short';
  if (m.length > 2000) return 'message is too long';
  if (p.credit && !String(p.name || '').trim()) return 'name missing for the Thanks page';
  if (String(p.name || '').length > 80) return 'name is too long';
  return null;
}

// keep only the fields the site promises to send, trimmed to sensible lengths
function clean(p, id) {
  const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
  const l = p.lesson && typeof p.lesson === 'object' ? { id: s(p.lesson.id, 40), title: s(p.lesson.title, 80), week: s(p.lesson.week, 60) } : null;
  const pr = p.progress && typeof p.progress === 'object' ? { finished: Number(p.progress.finished) || 0, total: Number(p.progress.total) || null } : null;
  return {
    id,
    received: new Date().toISOString(),
    type: p.type,
    course: p.course,
    about: p.about === 'lesson' ? 'lesson' : 'site',
    lesson: l,
    message: s(p.message, 2000),
    credit: !!p.credit,
    name: p.credit ? s(p.name, 80).replace(/\s+/g, ' ') : '',
    progress: pr,
    device: s(p.device, 20), browser: s(p.browser, 20), os: s(p.os, 20), theme: s(p.theme, 10),
    page: s(p.page, 120),
    sentAt: s(p.sentAt, 30),
  };
}

function text(f) {
  const lesson = f.lesson ? `${f.lesson.week ? f.lesson.week + ' · ' : ''}${f.lesson.title} (${f.lesson.id})` : 'The whole site';
  return [
    `Feedback ${f.id}`,
    ``,
    `Type:     ${cap(f.type)}`,
    `Course:   ${f.course}`,
    `About:    ${lesson}`,
    `Credit:   ${f.credit ? 'Yes, as "' + f.name + '"' : 'No (anonymous)'}`,
    `Progress: ${f.progress ? f.progress.finished + (f.progress.total ? ' of ' + f.progress.total : '') + ' lessons finished' : 'not shared'}`,
    `Device:   ${f.device} · ${f.browser} on ${f.os} · ${f.theme} theme`,
    `Page:     ${f.page}`,
    ``,
    `Message:`,
    f.message,
    ``,
    `---- machine-readable copy for the feedback log (do not edit) ----`,
    '```json',
    JSON.stringify(f, null, 2),
    '```',
  ].join('\n');
}

function nextId() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    const n = Number(props.getProperty('lastId') || 0) + 1;
    props.setProperty('lastId', String(n));
    return 'AK-' + String(n).padStart(4, '0');
  } finally { lock.releaseLock(); }
}

function allowed(name, max) {
  const cache = CacheService.getScriptCache();
  const key = (name || 'count') + '-' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  const n = Number(cache.get(key) || 0);
  if (n >= (max || MAX_PER_HOUR)) return false;
  cache.put(key, String(n + 1), 3700);
  return true;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- anonymous score rows ----------
// A row is the day (no time), course, test, lesson or level, score, outcome, missed questions and, if the learner
// chose one, a broad age band. There is no ID,
// IP address or free text, so rows can't be tied to a person or to each other. Anything else in the message is dropped.
function saveScore(p) {
  const right = Math.floor(Number(p.right)), total = Math.floor(Number(p.total));
  if (p.v !== 1 || SCORE_TESTS.indexOf(p.test) < 0 || ['de', 'fr'].indexOf(p.course) < 0) return { ok: false, error: 'unknown score format' };
  if (!(total >= 1 && total <= 50 && right >= 0 && right <= total)) return { ok: false, error: 'bad score' };
  if (!allowed('scores', MAX_SCORES_PER_HOUR)) return { ok: false, error: 'busy' };
  const word = s => String(s == null ? '' : s).replace(/[^A-Za-z0-9-]/g, '').slice(0, 48);
  const missed = (Array.isArray(p.missed) ? p.missed : []).slice(0, 50).map(word).filter(String).join(' ');
  scoreSheet().appendRow([Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd'), p.course, p.test,
    word(p.lesson), word(p.level), right, total, word(p.result), missed, AGE_BANDS.indexOf(p.age) >= 0 ? p.age : '']);
  return { ok: true };
}

function scoreSheet() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('scoresSheet');
  if (!id) {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      id = props.getProperty('scoresSheet');
      if (!id) {
        const ss = SpreadsheetApp.create('Akoo scores');
        const sh = ss.getSheets()[0];
        sh.appendRow(SCORE_HEADERS); sh.setFrozenRows(1);
        id = ss.getId(); props.setProperty('scoresSheet', id);
      }
    } finally { lock.releaseLock(); }
  }
  return SpreadsheetApp.openById(id).getSheets()[0];
}

// Run once from the editor after pasting this file: it asks for the Sheets permission and creates the sheet.
function setUpScores() { console.log('Akoo scores sheet: ' + scoreSheet().getParent().getUrl()); }
