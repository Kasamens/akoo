/**
 * Akoo scores receiver (Google Apps Script web app), separate from the feedback script in tools/feedback/.
 * Deployed from the akoobird@gmail.com account. It receives one anonymous result row from AkooStats.score() in
 * shared/analytics.js each time a learner finishes a lesson quiz or a placement test level, and appends it to the
 * "Akoo scores" sheet, which it creates in this account's Drive the first time. It sends no email.
 *
 * A row is the day (no time), course, test, lesson or level, score, outcome, missed questions and, if the learner
 * chose one, a broad age band. There is no ID, IP address or free text, so rows can't be tied to a person or to
 * each other. Anything else in the message is dropped.
 * Setup: tools/scores/README.md
 */

const MAX_PER_HOUR = 2000;               // rows, across all visitors, to stop floods
const COURSE = /^[a-z]{2}$/;              // any two-letter course code (de, fr, es …), so a new language needs no change here
const TESTS = ['quiz', 'placement'];
const AGE_BANDS = ['under-16', '16-24', '25-34', '35-54', '55-plus']; // optional, broad on purpose; children are one band
const HEADERS = ['Date (UTC)', 'Course', 'Test', 'Lesson', 'Level', 'Right', 'Total', 'Result', 'Missed', 'Age'];

function doPost(e) {
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return reply(save(p));
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'something went wrong on our side' });
  }
}

// A visit in a browser shows this, which is handy to check the deployment works.
function doGet() {
  return ContentService.createTextOutput('Akoo scores receiver is running.');
}

function save(p) {
  if (!p || p.v !== 1 || p.kind !== 'score' || TESTS.indexOf(p.test) < 0 || !COURSE.test(String(p.course))) return { ok: false, error: 'unknown score format' };
  const right = Math.floor(Number(p.right)), total = Math.floor(Number(p.total));
  if (!(total >= 1 && total <= 50 && right >= 0 && right <= total)) return { ok: false, error: 'bad score' };
  if (!allowed()) return { ok: false, error: 'busy' };
  const word = s => String(s == null ? '' : s).replace(/[^A-Za-z0-9-]/g, '').slice(0, 48);
  const missed = (Array.isArray(p.missed) ? p.missed : []).slice(0, 50).map(word).filter(String).join(' ');
  sheet().appendRow([Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd'), p.course, p.test,
    word(p.lesson), word(p.level), right, total, word(p.result), missed, AGE_BANDS.indexOf(p.age) >= 0 ? p.age : '']);
  return { ok: true };
}

function sheet() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('sheetId');
  if (!id) {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      id = props.getProperty('sheetId');
      if (!id) {
        const ss = SpreadsheetApp.create('Akoo scores');
        const sh = ss.getSheets()[0];
        sh.appendRow(HEADERS); sh.setFrozenRows(1);
        id = ss.getId(); props.setProperty('sheetId', id);
      }
    } finally { lock.releaseLock(); }
  }
  return SpreadsheetApp.openById(id).getSheets()[0];
}

function allowed() {
  const cache = CacheService.getScriptCache();
  const key = 'rows-' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  const n = Number(cache.get(key) || 0);
  if (n >= MAX_PER_HOUR) return false;
  cache.put(key, String(n + 1), 3700);
  return true;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Run once from the editor after pasting this file: it asks for the Sheets permission and creates the sheet.
function setUp() { console.log('Akoo scores sheet: ' + sheet().getParent().getUrl()); }
