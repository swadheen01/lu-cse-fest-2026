/**
 * LU CSE FEST 2027 — Google Sheets registration backend (Apps Script Web App)
 *
 * IUPC (and the hidden _site_content tab) stay in THIS spreadsheet, tab "iupc".
 * Every other segment gets its OWN spreadsheet file in the script owner's Drive
 * ("LU CSE FEST 2027 — <segment> Registrations"), created on its first
 * registration (or by Admin → Site Content → Segments → "Open Google Sheet").
 * Its ID is kept in Script properties as SHEET_<slug>; put another file's ID
 * there to use that file instead. A segment that already has rows in a tab of
 * this spreadsheet keeps using that tab, so no existing data is moved.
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
    if (body.action === 'sheetUrl') return sheetUrl_(body.segment);
    if (body.action === 'getPrereg') return getPrereg_(body.team, body.institution, body.email);

    var segment = cleanSheetName_(body.segment);
    var row = body.row || {};
    if (!segment || typeof row !== 'object') return json_({ ok: false, error: 'bad_request' });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet = getOrCreateSheet_(segment);
      // IUPC final registration: copy the team's pre-registration details into the same row
      if (segment === FINAL_SEGMENT) row = withPrereg_(row);
      var keys = Object.keys(row);
      if (segment === EMAIL_SEGMENT || segment === FINAL_SEGMENT) keys.push(EMAIL_COL);
      var headers = ensureHeaders_(sheet, keys);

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

      // IUPC (pre- and final registration): email the team leader right away. Never fails
      // the registration itself — problems are written to the "Email Sent" column instead.
      if (segment === EMAIL_SEGMENT || segment === FINAL_SEGMENT) {
        try {
          emailRow_(sheet, headers, sheet.getLastRow(), row);
        } catch (mailErr) {
          setEmailStatus_(sheet, headers, sheet.getLastRow(), 'Failed: ' + String(mailErr).slice(0, 120));
        }
      }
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
    var sheet = findSheet_(cleanSheetName_(p.segment));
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

// ── IUPC pre-registration confirmation email ────────────────────────────────
// Sent from the Google account that owns this script (Gmail: 100 recipients/day,
// Google Workspace: 1,500/day). Sent to the team leader (Member 1) only = 1 recipient per team.
// "Email Sent" column: "Sent …" | "Pending (daily email limit)" | "Failed: …" | "No valid email".
// Clear a cell to send that team's email again on the next run.
var EMAIL_SEGMENT = 'iupc';
var FINAL_SEGMENT = 'iupc-final'; // IUPC final registration — own spreadsheet
var EMAIL_COL = 'Email Sent';
var SITE_URL = 'https://lucsefest.com';

/**
 * Run once by hand (Run ▶ in the editor): emails every IUPC team that has not
 * had the email yet (blank or "Pending" in the Email Sent column). Also runs
 * every hour once setupEmailTrigger has been run, so teams held back by the
 * daily limit get their email later automatically.
 */
function sendPendingIupcEmails() {
  var pre = SpreadsheetApp.getActive().getSheetByName(EMAIL_SEGMENT);
  if (pre && pre.getLastRow() >= 2) { if (sendPendingIn_(pre) === 'limit') return; }
  else Logger.log('No IUPC pre-registrations yet.');
  var fin = findSheet_(FINAL_SEGMENT);
  if (fin && fin.getLastRow() >= 2) sendPendingIn_(fin);
}

/** Emails every row of one sheet that has not had its email yet. Returns 'limit' if the daily quota ran out. */
function sendPendingIn_(sheet) {
  var headers = ensureHeaders_(sheet, [EMAIL_COL]);
  var col = headers.indexOf(EMAIL_COL);
  var sent = 0, skipped = 0;
  for (var r = 2; r <= sheet.getLastRow(); r++) {
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var values = sheet.getRange(r, 1, 1, headers.length).getDisplayValues()[0];
      var state = String(values[col] || '');
      if (values.join('').trim() === '' || (state !== '' && state.indexOf('Pending') !== 0)) continue;
      if (/rejected/i.test(values[headers.indexOf('Status')] || '')) { skipped++; continue; }
      var row = {};
      headers.forEach(function (h, i) { row[h] = values[i]; });
      var result = emailRow_(sheet, headers, r, row);
      if (result === 'limit') { Logger.log('Daily email limit reached — the rest will go out on a later run.'); return 'limit'; }
      if (result === 'sent') sent++;
    } catch (err) {
      setEmailStatus_(sheet, headers, r, 'Failed: ' + String(err).slice(0, 120));
    } finally {
      lock.releaseLock();
    }
  }
  Logger.log(sheet.getName() + ' — emails sent: ' + sent + (skipped ? ' · skipped (rejected): ' + skipped : '') + ' · daily quota left: ' + MailApp.getRemainingDailyQuota());
  return 'ok';
}

/** Run once by hand: runs sendPendingIupcEmails every hour (for teams held back by the daily limit). */
function setupEmailTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sendPendingIupcEmails') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sendPendingIupcEmails').timeBased().everyHours(1).create();
  Logger.log('Hourly email trigger is on.');
}

/** Run by hand to preview: sends a sample email to your own address (also grants the email permission). */
function testIupcEmail() {
  var me = Session.getEffectiveUser().getEmail();
  var msg = buildIupcEmail_({
    'Team Name': 'Sample_Team', 'Institution': 'Leading University, Sylhet',
    'Coach Name': 'Sample Coach', 'Coach Designation': 'Lecturer, Dept. of CSE',
    'Member 1 Name': 'Member One', 'Member 1 Codeforces': 'member_one',
    'Member 2 Name': 'Member Two', 'Member 2 Codeforces': 'member_two',
    'Member 3 Name': 'Member Three', 'Member 3 Codeforces': 'member_three',
  });
  MailApp.sendEmail({ to: me, subject: '[TEST] ' + msg.subject, body: msg.text, htmlBody: msg.html, name: msg.from, replyTo: msg.replyTo });
  Logger.log('Test email sent to ' + me + ' · daily quota left: ' + MailApp.getRemainingDailyQuota());
}

/** Sends the confirmation for one sheet row and records the result. Returns 'sent' | 'limit' | 'none'. */
function emailRow_(sheet, headers, rowNum, row) {
  // Only the team leader gets it — 1 recipient per team saves the daily limit
  var isFinal = sheet.getName() === FINAL_SEGMENT;
  var to = [];
  var e = String(row['Member 1 Email'] || '').replace(/^'/, '').trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) to.push(e);
  if (!to.length) { setEmailStatus_(sheet, headers, rowNum, 'No valid email'); return 'none'; }
  if (MailApp.getRemainingDailyQuota() < to.length) {
    setEmailStatus_(sheet, headers, rowNum, 'Pending (daily email limit)');
    return 'limit';
  }
  var msg = isFinal ? buildIupcFinalEmail_(row) : buildIupcEmail_(row);
  MailApp.sendEmail({ to: to.join(','), subject: msg.subject, body: msg.text, htmlBody: msg.html, name: msg.from, replyTo: msg.replyTo });
  setEmailStatus_(sheet, headers, rowNum, 'Sent ' + Utilities.formatDate(new Date(), 'Asia/Dhaka', 'dd MMM yyyy, h:mm a'));
  return 'sent';
}

function setEmailStatus_(sheet, headers, rowNum, text) {
  var col = headers.indexOf(EMAIL_COL);
  if (col >= 0) sheet.getRange(rowNum, col + 1).setValue(text);
}

/** Dates and contact come from the saved site content, so the email matches the website. */
function siteInfo_() {
  var info = { slot: '', finalOpen: '', finalClose: '', contact: 'lucc@lus.ac.bd' };
  try {
    var sheet = SpreadsheetApp.getActive().getSheetByName(CONTENT_SHEET);
    if (!sheet || sheet.getLastRow() < 1) return info;
    var c = JSON.parse(sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues().map(function (r) { return String(r[0]); }).join(''));
    info.slot = (c.iupc && c.iupc.slotPublication) || '';
    (c.timeline || []).forEach(function (t) {
      if (/final registration opens/i.test(t.title)) info.finalOpen = t.date;
      if (/final registration closes/i.test(t.title)) info.finalClose = t.date;
      if (/slot allocation/i.test(t.title) && t.date) info.slot = t.date; // timeline wins (same as the website)
    });
    if (c.fest && c.fest.contactEmail) info.contact = c.fest.contactEmail;
  } catch (e) { /* fall back to the defaults above */ }
  return info;
}

function buildIupcEmail_(row) {
  var v = function (k) { return String(row[k] || '').replace(/^'/, '').trim(); };
  var info = siteInfo_();
  var team = v('Team Name'), uni = v('Institution');
  var coach = v('Coach Name') + (v('Coach Designation') ? ' (' + v('Coach Designation') + ')' : '');
  var members = [1, 2, 3].map(function (i) {
    return v('Member ' + i + ' Name') + (v('Member ' + i + ' Codeforces') ? ' — Codeforces: ' + v('Member ' + i + ' Codeforces') : '');
  }).filter(function (m) { return m; });
  var next = [
    'Slot allocation will be announced on ' + (info.slot || 'the date shown on the website') + '.',
    'Teams that get a slot complete final registration' + (info.finalOpen && info.finalClose ? ' (' + info.finalOpen + ' – ' + info.finalClose + ')' : '') + '.',
    'Please share this email with your teammates and coach. All updates will come to this email and your WhatsApp numbers.',
  ];
  var subject = 'IUPC pre-registration successful — ' + team + ' | LU CSE FEST 2027';
  var text = [
    'Dear ' + team + ' team,', '',
    'Your pre-registration for the Inter-University Programming Contest (IUPC) at LU CSE FEST 2027 is complete.', '',
    'Team: ' + team, 'University: ' + uni, coach ? 'Coach: ' + coach : '', 'Members:',
  ].concat(members.map(function (m, i) { return '  ' + (i + 1) + '. ' + m; }))
    .concat(['', "What's next:"]).concat(next.map(function (n) { return '  - ' + n; }))
    .concat(['', 'Registered teams: ' + SITE_URL + '/iupc', 'Questions? Reply to this email or write to ' + info.contact + '.', '',
      'LU CSE FEST 2027 Organising Committee', 'Leading University Computer Club (LUCC), Leading University, Sylhet'])
    .filter(function (l, i, a) { return !(l === '' && a[i - 1] === ''); }).join('\n');

  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var rowHtml = function (k, val) {
    return '<tr><td style="padding:6px 0;color:#64748b;width:110px;vertical-align:top">' + k + '</td><td style="padding:6px 0;color:#0f172a;font-weight:600">' + val + '</td></tr>';
  };
  var html =
    '<div style="background:#f4f6fb;padding:24px 12px;font-family:Segoe UI,Arial,sans-serif">' +
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e3e7ef">' +
    '<div style="background:#0D0F1A;padding:20px 24px"><div style="color:#ffffff;font-size:20px;font-weight:800;letter-spacing:.5px">LU CSE <span style="color:#F5A623">FEST</span> 2027</div>' +
    '<div style="color:#94a3b8;font-size:12px;margin-top:4px">Inter-University Programming Contest (IUPC)</div></div>' +
    '<div style="padding:24px">' +
    '<div style="display:inline-block;background:#ecfdf5;color:#047857;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px">Pre-registration successful</div>' +
    '<p style="color:#0f172a;font-size:15px;margin:16px 0 4px">Dear <b>' + esc(team) + '</b> team,</p>' +
    '<p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 16px">Your pre-registration for the Inter-University Programming Contest (IUPC) at LU CSE FEST 2027 is complete.</p>' +
    '<table style="width:100%;border-collapse:collapse;font-size:14px;border-top:1px solid #e3e7ef;border-bottom:1px solid #e3e7ef;margin-bottom:16px">' +
    rowHtml('Team', esc(team)) + rowHtml('University', esc(uni)) + (coach ? rowHtml('Coach', esc(coach)) : '') +
    rowHtml('Members', members.map(function (m, i) { return (i + 1) + '. ' + esc(m); }).join('<br>')) +
    '</table>' +
    '<p style="color:#1E4BAE;font-size:14px;font-weight:700;margin:0 0 6px">What\'s next</p>' +
    '<ul style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 18px;padding-left:18px">' + next.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
    '<a href="' + SITE_URL + '/iupc" style="display:inline-block;background:#F5A623;color:#0D0F1A;text-decoration:none;font-weight:700;font-size:14px;padding:10px 18px;border-radius:8px">View registered teams</a>' +
    '<p style="color:#64748b;font-size:13px;line-height:1.6;margin:18px 0 0">Questions? Reply to this email or write to ' + esc(info.contact) + '.</p>' +
    '</div>' +
    '<div style="padding:14px 24px;background:#f8fafc;color:#94a3b8;font-size:12px;border-top:1px solid #e3e7ef">LU CSE FEST 2027 Organising Committee · Leading University Computer Club (LUCC), Leading University, Sylhet</div>' +
    '</div></div>';
  return { subject: subject, text: text, html: html, from: 'LU CSE FEST 2027', replyTo: info.contact };
}

/** Run by hand to preview the final-registration email (sent to your own address). */
function testIupcFinalEmail() {
  var me = Session.getEffectiveUser().getEmail();
  var msg = buildIupcFinalEmail_({
    'Team Name': 'Sample_Team', 'Institution': 'Leading University, Sylhet', 'Member 1 Name': 'Member One',
    'Coach Attending': 'Yes', 'Coach Name': 'Sample Coach', 'Amount': 'BDT 6,000',
    'Payment Method': 'bKash', 'Sender Number': '01700000000', 'TrxID': 'ABC123XYZ',
  });
  MailApp.sendEmail({ to: me, subject: '[TEST] ' + msg.subject, body: msg.text, htmlBody: msg.html, name: msg.from, replyTo: msg.replyTo });
  Logger.log('Test email sent to ' + me + ' · daily quota left: ' + MailApp.getRemainingDailyQuota());
}

/** Pre-registration row of a team (Team Name + Institution), newest first; null if none. */
function findPrereg_(team, institution) {
  var pre = SpreadsheetApp.getActive().getSheetByName(EMAIL_SEGMENT);
  if (!pre || pre.getLastRow() < 2) return null;
  var values = pre.getDataRange().getDisplayValues();
  var h = values[0];
  var ti = h.indexOf('Team Name'), ii = h.indexOf('Institution');
  if (ti < 0 || ii < 0) return null;
  var key = norm_(team) + '|' + norm_(institution);
  for (var r = values.length - 1; r >= 1; r--) {
    if (norm_(values[r][ti]) + '|' + norm_(values[r][ii]) !== key) continue;
    var o = {};
    h.forEach(function (col, c) { if (col) o[col] = String(values[r][c]).replace(/^'/, ''); });
    return o;
  }
  return null;
}

/**
 * Final registration form: load a team's pre-registration so the team can edit it.
 * Needs the team leader's (Member 1) email as well, so phone numbers/emails are not
 * handed to anyone who only knows a public team name.
 */
var PREREG_FIELDS = ['Coach Name', 'Coach Designation', 'Coach Email',
  'Member 1 Name', 'Member 1 WhatsApp', 'Member 1 Email', 'Member 1 T-shirt', 'Member 1 Codeforces',
  'Member 2 Name', 'Member 2 WhatsApp', 'Member 2 Email', 'Member 2 T-shirt', 'Member 2 Codeforces',
  'Member 3 Name', 'Member 3 WhatsApp', 'Member 3 Email', 'Member 3 T-shirt', 'Member 3 Codeforces'];
function getPrereg_(team, institution, email) {
  var row = findPrereg_(team, institution);
  if (!row || norm_(row['Member 1 Email']) !== norm_(email) || !norm_(email)) return json_({ ok: true, found: false });
  if (/rejected/i.test(row['Status'] || '')) return json_({ ok: true, found: false });
  var out = { 'Team Name': row['Team Name'], 'Institution': row['Institution'] };
  PREREG_FIELDS.forEach(function (k) { out[k] = row[k] || ''; });
  return json_({ ok: true, found: true, team: out });
}

/**
 * Final registration row (everything the team confirmed/edited in the form) +
 * "Pre-Registration Found" and any pre-registration column the form does not have.
 */
function withPrereg_(row) {
  var out = {};
  Object.keys(row).forEach(function (k) { out[k] = row[k]; });
  var found = 'No — check team name / university';
  try {
    var pre = findPrereg_(row['Team Name'], row['Institution']);
    if (pre) {
      found = 'Yes';
      out['Pre-Reg Submitted At'] = pre['Submitted At'] || '';
      Object.keys(pre).forEach(function (col) {
        if (Object.prototype.hasOwnProperty.call(out, col)) return;
        if (col === EMAIL_COL || col === 'Fee' || col === 'Coach Included' || col === 'Submitted At') return;
        out[col] = pre[col];
      });
    }
  } catch (err) {
    found = 'Lookup failed: ' + String(err).slice(0, 80);
  }
  out['Pre-Registration Found'] = found;
  return out;
}

function buildIupcFinalEmail_(row) {
  var v = function (k) { return String(row[k] || '').replace(/^'/, '').trim(); };
  var info = siteInfo_();
  var team = v('Team Name'), uni = v('Institution');
  var coach = v('Coach Attending') === 'Yes' ? 'Yes' + (v('Coach Name') ? ' — ' + v('Coach Name') : '') : 'No';
  var pay = v('Amount') + ' via ' + v('Payment Method') + (v('Sender Number') ? ' from ' + v('Sender Number') : '');
  var subject = 'IUPC final registration received — ' + team + ' | LU CSE FEST 2027';
  var next = [
    'The committee will verify your payment (TrxID ' + v('TrxID') + ') and confirm your slot.',
    'Confirmation and contest updates will come to this email and your WhatsApp number.',
    'Please share this email with your teammates and coach. Keep the payment SMS until your slot is confirmed.',
  ];
  var text = [
    'Dear ' + team + ' team,', '',
    'We have received your final registration for the Inter-University Programming Contest (IUPC) at LU CSE FEST 2027.', '',
    'Team: ' + team, 'University: ' + uni, 'Team leader: ' + v('Member 1 Name'), 'Coach: ' + coach,
    'Payment: ' + pay, 'TrxID: ' + v('TrxID'), '', "What's next:",
  ].concat(next.map(function (n) { return '  - ' + n; }))
    .concat(['', 'IUPC page: ' + SITE_URL + '/iupc', 'Questions? Reply to this email or write to ' + info.contact + '.', '',
      'LU CSE FEST 2027 Organising Committee', 'Leading University Computer Club (LUCC), Leading University, Sylhet']).join('\n');

  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var rowHtml = function (k, val) {
    return '<tr><td style="padding:6px 0;color:#64748b;width:110px;vertical-align:top">' + k + '</td><td style="padding:6px 0;color:#0f172a;font-weight:600">' + val + '</td></tr>';
  };
  var html =
    '<div style="background:#f4f6fb;padding:24px 12px;font-family:Segoe UI,Arial,sans-serif">' +
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e3e7ef">' +
    '<div style="background:#0D0F1A;padding:20px 24px"><div style="color:#ffffff;font-size:20px;font-weight:800;letter-spacing:.5px">LU CSE <span style="color:#F5A623">FEST</span> 2027</div>' +
    '<div style="color:#94a3b8;font-size:12px;margin-top:4px">Inter-University Programming Contest (IUPC)</div></div>' +
    '<div style="padding:24px">' +
    '<div style="display:inline-block;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px">Final registration received</div>' +
    '<p style="color:#0f172a;font-size:15px;margin:16px 0 4px">Dear <b>' + esc(team) + '</b> team,</p>' +
    '<p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 16px">We have received your final registration for the Inter-University Programming Contest (IUPC) at LU CSE FEST 2027.</p>' +
    '<table style="width:100%;border-collapse:collapse;font-size:14px;border-top:1px solid #e3e7ef;border-bottom:1px solid #e3e7ef;margin-bottom:16px">' +
    rowHtml('Team', esc(team)) + rowHtml('University', esc(uni)) + rowHtml('Team leader', esc(v('Member 1 Name'))) + rowHtml('Coach', esc(coach)) +
    rowHtml('Payment', esc(pay)) + rowHtml('TrxID', esc(v('TrxID'))) +
    '</table>' +
    '<p style="color:#1E4BAE;font-size:14px;font-weight:700;margin:0 0 6px">What\'s next</p>' +
    '<ul style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 18px;padding-left:18px">' + next.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
    '<a href="' + SITE_URL + '/iupc" style="display:inline-block;background:#F5A623;color:#0D0F1A;text-decoration:none;font-weight:700;font-size:14px;padding:10px 18px;border-radius:8px">IUPC page</a>' +
    '<p style="color:#64748b;font-size:13px;line-height:1.6;margin:18px 0 0">Questions? Reply to this email or write to ' + esc(info.contact) + '.</p>' +
    '</div>' +
    '<div style="padding:14px 24px;background:#f8fafc;color:#94a3b8;font-size:12px;border-top:1px solid #e3e7ef">LU CSE FEST 2027 Organising Committee · Leading University Computer Club (LUCC), Leading University, Sylhet</div>' +
    '</div></div>';
  return { subject: subject, text: text, html: html, from: 'LU CSE FEST 2027', replyTo: info.contact };
}

// ── helpers ────────────────────────────────────────────────────────────────
function isAuthorized_(secret) {
  var expected = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  return !!expected && secret === expected;
}

function cleanSheetName_(name) {
  return String(name || '').replace(/[^a-z0-9-]/gi, '').slice(0, 60);
}

// ── One spreadsheet per segment ─────────────────────────────────────────────
var MAIN_SEGMENT = 'iupc'; // stays in this spreadsheet (unchanged)

/** Existing rows of this segment in the main spreadsheet → keep using that tab (nothing is moved). */
function legacyTab_(name) {
  var tab = SpreadsheetApp.getActive().getSheetByName(name);
  return tab && tab.getLastRow() > 1 ? tab : null;
}

/** The segment's own spreadsheet (null if not created yet, unless create = true). */
function segmentSpreadsheet_(name, create) {
  var props = PropertiesService.getScriptProperties();
  var key = 'SHEET_' + name;
  var id = props.getProperty(key);
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (err) { if (!create) return null; }
  }
  if (!create) return null;
  var ss = SpreadsheetApp.create('LU CSE FEST 2027 — ' + name + ' Registrations');
  ss.getSheets()[0].setName(name).setFrozenRows(1);
  props.setProperty(key, ss.getId());
  return ss;
}

/** Sheet to read for a segment (null = no registrations yet). */
function findSheet_(name) {
  if (!name) return null;
  if (name === MAIN_SEGMENT) return SpreadsheetApp.getActive().getSheetByName(name);
  var legacy = legacyTab_(name);
  if (legacy) return legacy;
  var ss = segmentSpreadsheet_(name, false);
  return ss ? ss.getSheetByName(name) || ss.getSheets()[0] : null;
}

/** Sheet to write a registration to (creates the segment's spreadsheet on first use). */
function getOrCreateSheet_(name) {
  if (name !== MAIN_SEGMENT) {
    var legacy = legacyTab_(name);
    if (legacy) return legacy;
    var own = segmentSpreadsheet_(name, true);
    var tab = own.getSheetByName(name);
    if (!tab) { tab = own.insertSheet(name); tab.setFrozenRows(1); }
    return tab;
  }
  var ss = SpreadsheetApp.getActive();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** Admin: link to a segment's spreadsheet (creates it if needed). */
function sheetUrl_(segment) {
  var name = cleanSheetName_(segment);
  if (!name) return json_({ ok: false, error: 'bad_request' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getOrCreateSheet_(name);
    var ss = sheet.getParent();
    return json_({ ok: true, url: ss.getUrl() + '#gid=' + sheet.getSheetId(), own: name !== MAIN_SEGMENT && ss.getId() !== SpreadsheetApp.getActive().getId() });
  } finally {
    lock.releaseLock();
  }
}

/** Run by hand: logs every segment spreadsheet link (also grants the "create spreadsheets" permission). */
function listSegmentSheets() {
  var props = PropertiesService.getScriptProperties().getProperties();
  Logger.log('iupc → ' + SpreadsheetApp.getActive().getUrl());
  Object.keys(props).filter(function (k) { return k.indexOf('SHEET_') === 0; }).forEach(function (k) {
    try { Logger.log(k.slice(6) + ' → ' + SpreadsheetApp.openById(props[k]).getUrl()); }
    catch (err) { Logger.log(k.slice(6) + ' → cannot open (' + err + ')'); }
  });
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
