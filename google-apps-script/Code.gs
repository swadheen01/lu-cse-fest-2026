/**
 * LU CSE FEST 2027 — Google Sheets registration backend (Apps Script Web App)
 *
 * One spreadsheet, one tab per segment (tab name = segment slug, e.g. "iupc").
 * The website never talks to this script from the browser — only its server
 * (/api/register and /api/teams) calls it, sending SHARED_SECRET each time.
 *
 * Setup: see google-apps-script/README.md
 *   Project Settings → Script properties → add  SHARED_SECRET = <long random string>
 *
 * POST body (JSON): { secret, segment, row: { "Header": "value", ... }, dedupe: ["Team Name","Institution"] }
 * GET  params:      ?secret=...&segment=iupc   → public columns only
 */

// Columns the public website is allowed to read. Never add phone/email here.
var PUBLIC_COLUMNS = ['Team ID', 'Team Name', 'Institution', 'Status', 'Submitted At'];

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (!isAuthorized_(body.secret)) return json_({ ok: false, error: 'unauthorized' });
    if (body.action === 'setContent') return setContent_(body.content);

    var segment = cleanSheetName_(body.segment);
    var row = body.row || {};
    if (!segment || typeof row !== 'object') return json_({ ok: false, error: 'bad_request' });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet = getOrCreateSheet_(segment);
      var headers = ensureHeaders_(sheet, Object.keys(row));

      // Duplicate guard (e.g. same Team Name + Institution) — also blocks double submits
      if (body.dedupe && body.dedupe.length && sheet.getLastRow() > 1) {
        var idx = body.dedupe.map(function (h) { return headers.indexOf(h); });
        if (idx.every(function (i) { return i >= 0; })) {
          var key = body.dedupe.map(function (h) { return norm_(row[h]); }).join('|');
          var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues();
          for (var r = 0; r < data.length; r++) {
            var existing = idx.map(function (i) { return norm_(data[r][i]); }).join('|');
            if (existing === key) return json_({ ok: false, error: 'duplicate' });
          }
        }
      }

      sheet.appendRow(headers.map(function (h) { return safeCell_(row[h]); }));
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  try {
    var p = e.parameter || {};
    if (!isAuthorized_(p.secret)) return json_({ ok: false, error: 'unauthorized' });
    if (p.action === 'getContent') return getContent_();
    var sheet = SpreadsheetApp.getActive().getSheetByName(cleanSheetName_(p.segment));
    if (!sheet || sheet.getLastRow() < 2) return json_({ ok: true, teams: [] });

    var values = sheet.getDataRange().getDisplayValues();
    var headers = values[0];
    var cols = PUBLIC_COLUMNS.map(function (h) { return headers.indexOf(h); });
    var teams = values.slice(1)
      .filter(function (r) { return r.join('').trim() !== ''; })
      .map(function (r) {
        var o = {};
        PUBLIC_COLUMNS.forEach(function (h, i) { o[h] = cols[i] >= 0 ? r[cols[i]] : ''; });
        return o;
      });
    return json_({ ok: true, teams: teams });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// ── Site content (Admin → Site Content) ─────────────────────────────────────
// Stored as JSON in a tab named "_site_content", split across rows of column A
// (a single cell holds max 50,000 characters).
var CONTENT_SHEET = '_site_content';
var CHUNK = 40000;

function setContent_(content) {
  if (typeof content !== 'string' || content.length > 2000000) return json_({ ok: false, error: 'bad_content' });
  JSON.parse(content); // must be valid JSON
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActive();
    var sheet = ss.getSheetByName(CONTENT_SHEET) || ss.insertSheet(CONTENT_SHEET);
    sheet.clear();
    var rows = [];
    for (var i = 0; i < content.length; i += CHUNK) rows.push([content.slice(i, i + CHUNK)]);
    sheet.getRange(1, 1, rows.length, 1).setNumberFormat('@').setValues(rows);
    sheet.hideSheet();
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function getContent_() {
  var sheet = SpreadsheetApp.getActive().getSheetByName(CONTENT_SHEET);
  if (!sheet || sheet.getLastRow() < 1) return json_({ ok: true, content: null });
  var parts = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues().map(function (r) { return String(r[0]); });
  return json_({ ok: true, content: parts.join('') });
}

// ── helpers ────────────────────────────────────────────────────────────────
function isAuthorized_(secret) {
  var expected = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  return !!expected && secret === expected;
}

function cleanSheetName_(name) {
  return String(name || '').replace(/[^a-z0-9-]/gi, '').slice(0, 60);
}

function getOrCreateSheet_(name) {
  var ss = SpreadsheetApp.getActive();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** Make sure every key has a header column; appends new columns on the right. */
function ensureHeaders_(sheet, keys) {
  var lastCol = sheet.getLastColumn();
  var headers = lastCol > 0 ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : [];
  var added = false;
  keys.forEach(function (k) {
    if (headers.indexOf(k) === -1) { headers.push(k); added = true; }
  });
  if (added) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  }
  return headers;
}

/** Store as plain text; neutralise formula injection (=, +, -, @). */
function safeCell_(v) {
  if (v === null || v === undefined) return '';
  var s = String(v).slice(0, 1000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function norm_(v) {
  return String(v || '').replace(/^'/, '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
