/**
 * SRU Website Domain Migration — Information Request · v2.5
 * Web app: https://script.google.com/a/macros/sr.edu.sa/s/AKfycbwxhWA899lwyl6me2gFXJEp6VNNlhcpTrbANlbwRezD0durO0Ox5CVF7f3yK7vfHq7l/exec
 * طلب معلومات نقل الموقع الإلكتروني إلى النطاق الرسمي sr.edu.sa
 *
 * Google Apps Script web app (HtmlService) + Google Sheet backend.
 * ICTD · IT Operations Center (ITOC) · Sulaiman Al Rajhi University
 *
 * v1.1: the Google Sheet and Drive folder already exist (IDs below), so the app uses them directly.
 * Run `setup` once from the editor to approve permissions and check the tabs/headers.
 * Leave SHEET_ID / FOLDER_ID empty to have setup() create new ones instead.
 */

const APP = {
  NAME: 'Website Domain Migration — Information Request',
  NAME_AR: 'طلب معلومات نقل الموقع الإلكتروني إلى النطاق الرسمي',
  CODE: 'SRU-ICTD-DNS-MIG-01',
  PLATFORM: 'Domain Migration Form',     // name written to AccessLog (read by ITOC Access Monitor)
  VERSION: '2.5',
  SHEET_ID: '1EEqJDoI_uBVHSlLQTulfDOp2uHB7kz45aQfy3ZrcARs',   // SRU Website Domain Migration — Responses
  FOLDER_ID: '1mBuyv54VnJUzTmCyua4jUnpkIcAcNBqw',             // Files — uploads and PDFs
  DOMAIN: 'sr.edu.sa',                   // only @sr.edu.sa accounts may use the app
  ITOC_MAILBOX: 'itoc@sr.edu.sa',        // default CC + reply-to on e-mails
  SENDER_NAME: 'ITOC — IT Operations Center · SRU',
  REF_PREFIX: 'DNSMIG',
  TZ: 'Asia/Riyadh',
  MAX_FILE_MB: 10
};

const SHEET = { RESP: 'Responses', DNS: 'DNS_Records', LOG: 'AccessLog', MAIL: 'EmailLog', USERS: 'Users' };

/**
 * v1.4 — Only these accounts may sign in. This list seeds the "Users" tab the first time;
 * after that, manage access in the Sheet (add a row, or set Active = No). Changes apply within 5 minutes.
 */
const ALLOWED_USERS = [
  'm.elmahdy@sr.edu.sa',
  'nabounar@sr.edu.sa',
  'f.alaieri@sr.edu.sa',
  'am.alhumaid@sr.edu.sa',
  'n.nawaz@sr.edu.sa',
  'm.saleh@sr.edu.sa'
];
/** v1.5 — Copied on every Submit (the signed-in person is the main recipient). */
const SUBMIT_NOTIFY_CC = [
  'itoc@sr.edu.sa',
  'm.elmahdy@sr.edu.sa',
  'nabounar@sr.edu.sa',
  'f.alaieri@sr.edu.sa',
  'n.nawaz@sr.edu.sa'
];
/**
 * v2.5 — Fixed contact details for named users. These come first (before the Users tab and the
 * directory) and fill Contact details right after sign-in. They are also copied to the Users tab.
 */
const PROFILE_OVERRIDES = {
  'f.alaieri@sr.edu.sa': { name: 'Dr. Fahad Alaieri',  org: 'Digital Transformation Department', phone: '1340' },
  'm.elmahdy@sr.edu.sa': { name: 'Mohamed ElMahdy',    org: 'ITOC - ICTD',                       phone: '1410' },
  'nabounar@sr.edu.sa':  { name: 'Dr. Nasser Abounar', org: 'ICTD - CIO',                        phone: '1400' }
};

const USER_HEADERS = ['Email', 'Name', 'Organization / Department', 'Phone', 'Active', 'Source', 'Updated At'];

/** Every form field, in order: [key, label, section]. Keys match the `name` attributes in Index.html. */
const FIELDS = [
  ['resp_name',      'Respondent name',                                   'Contact details'],
  ['resp_org',       'Organization / department',                         'Contact details'],
  ['resp_email',     'Respondent e-mail',                                 'Contact details'],
  ['resp_phone',     'Phone',                                             'Contact details'],
  ['resp_date',      'Date',                                              'Contact details'],

  ['dom_added',      'sr.edu.sa and www.sr.edu.sa added in Netlify',      '1. Domain & DNS'],
  ['dom_primary',    'Primary domain',                                    '1. Domain & DNS'],

  ['https_force',    'HTTPS enforced',                                    '2. SSL & security'],
  ['sec_features',   'Security protections in place',                     '2. SSL & security'],
  ['sec_notes',      'Security notes',                                    '2. SSL & security'],

  ['host_location',  'Where the website is hosted',                       '3. Hosting & compliance'],
  ['data_locations', 'Where data is stored, processed and backed up',     '3. Hosting & compliance'],
  ['ksa_hosting',    'Hosting inside Saudi Arabia available',             '3. Hosting & compliance'],
  ['comp_cst',       'Meets CST regulations',                             '3. Hosting & compliance'],
  ['comp_nca',       'Meets NCA cybersecurity controls (ECC)',            '3. Hosting & compliance'],
  ['comp_residency', 'Meets Saudi data-residency rules',                  '3. Hosting & compliance'],
  ['comp_notes',     'Compliance notes',                                  '3. Hosting & compliance'],
  ['evidence_link',  'Supporting document (link)',                        '3. Hosting & compliance'],
  ['evidence_file',  'Supporting document (uploaded file)',               '3. Hosting & compliance'],
  ['ksa_alternatives','Options for hosting inside Saudi Arabia',          '3. Hosting & compliance'],

  ['own_access',     'University has owner-level access',                 '4. Migration plan'],
  ['mig_date',       'Proposed migration date & time',                    '4. Migration plan'],
  ['mig_downtime',   'Expected downtime',                                 '4. Migration plan'],
  ['mig_rollback',   'Rollback plan',                                     '4. Migration plan'],
  ['integ_ok',       'Current features & integrations keep working',      '4. Migration plan'],
  ['integ_notes',    'Integrations / notes',                              '4. Migration plan'],
  ['comments',       'Anything else',                                     '4. Migration plan'],

  ['ictd_reviewer',  'ICTD reviewer',                                     '5. ICTD review (internal)'],
  ['ictd_decision',  'ICTD decision',                                     '5. ICTD review (internal)'],
  ['ictd_notes',     'ICTD review notes',                                 '5. ICTD review (internal)']
];

/** Fields that accept an uploaded file. */
const FILE_FIELDS = ['evidence_file'];

const META_HEADERS = ['Reference', 'Status', 'Created At', 'Updated At', 'Created By', 'Updated By'];
const DNS_HEADERS = ['Reference', 'Row', 'Type', 'Host / Name', 'Value / Points to', 'TTL', 'Notes', 'Updated At'];
const LOG_HEADERS = ['Timestamp', 'Date', 'Time', 'Email', 'Platform', 'Action', 'Reference'];
const MAIL_HEADERS = ['Timestamp', 'Reference', 'Sent By', 'To', 'CC', 'Subject', 'PDF'];

/* =========================  Web app  ========================= */

function doGet(e) {
  const email = currentEmail_();
  const ref = (e && e.parameter && e.parameter.ref) ? String(e.parameter.ref).replace(/[^A-Za-z0-9-]/g, '').slice(0, 30) : '';
  if (!isAllowed_(email)) {
    if (email) logAccess_(email, 'Denied', ref);
    return HtmlService.createHtmlOutput(deniedPage_(email))
      .setTitle('Access restricted · ITOC').addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  logAccess_(email, 'Open', ref);
  let profile = { email: email, name: '', org: '', phone: '' };
  try { profile = getProfile_(email); } catch (err) { console.warn('Profile lookup failed: ' + err); }
  const t = HtmlService.createTemplateFromFile('Index');
  t.logos = LOGO;                          // embedded logos (Logos.gs)
  t.boot = JSON.stringify({ email: email, version: APP.VERSION, code: APP.CODE, ref: ref,
    itoc: APP.ITOC_MAILBOX, maxMb: APP.MAX_FILE_MB, today: today_(), url: ScriptApp.getService().getUrl(), profile: profile })
    .replace(/</g, '\\u003c');
  return t.evaluate()
    .setTitle('Domain Migration Request · SRU ICTD')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/* =========================  Setup  ========================= */

/** Run once from the editor. Safe to run again: it reuses what exists and fixes headers. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let ss;
  const id = props.getProperty('SHEET_ID') || APP.SHEET_ID;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; } }
  if (ss) props.setProperty('SHEET_ID', ss.getId());
  if (!ss) {
    ss = SpreadsheetApp.create('SRU Website Domain Migration — Responses (' + APP.CODE + ')');
    props.setProperty('SHEET_ID', ss.getId());
  }
  ensureSheet_(ss, SHEET.RESP, META_HEADERS.concat(FIELDS.map(f => f[1]), ['DNS Records (summary)', 'JSON']));
  ensureSheet_(ss, SHEET.DNS, DNS_HEADERS);
  ensureSheet_(ss, SHEET.LOG, LOG_HEADERS);
  ensureSheet_(ss, SHEET.MAIL, MAIL_HEADERS);
  seedUsers_(ensureSheet_(ss, SHEET.USERS, USER_HEADERS));
  const first = ss.getSheetByName('Sheet1');
  if (first && ss.getSheets().length > 1) ss.deleteSheet(first);
  folder_(); // creates the Drive folder for uploads and PDFs
  Logger.log('Sheet:  ' + ss.getUrl());
  Logger.log('Folder: ' + folder_().getUrl());
  return ss.getUrl();
}

function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID') || APP.SHEET_ID;
  if (id) { try { return SpreadsheetApp.openById(id); } catch (err) { /* fall through */ } }
  setup();
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID') || APP.FOLDER_ID;
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* recreate */ } }
  const f = DriveApp.createFolder('SRU Website Domain Migration — Files (' + APP.CODE + ')');
  props.setProperty('FOLDER_ID', f.getId());
  return f;
}

function ensureSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  const lastCol = Math.max(sh.getLastColumn(), 1);
  const have = sh.getLastRow() ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : [];
  const missing = headers.filter(h => have.indexOf(h) === -1);
  if (!have.filter(String).length) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else if (missing.length) {          // new fields added in a later version → new columns at the end
    sh.getRange(1, have.filter(String).length + 1, 1, missing.length).setValues([missing]);
  }
  const n = sh.getLastColumn();
  sh.getRange(1, 1, 1, n).setFontWeight('bold').setBackground('#501e8c').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  return sh;
}

function headerIndex_(sh) {
  const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const m = {};
  h.forEach((v, i) => { m[String(v)] = i; });
  return m;
}

/* =========================  Client API (google.script.run)  ========================= */

/**
 * Save a draft or submit. payload = { ref?, status: 'Draft'|'Submitted', fields:{...}, dns:[...], file?:{name,mimeType,base64} }
 */
function saveResponse(payload) {
  const email = guard_();
  if (!payload || typeof payload !== 'object') throw new Error('Nothing to save.');
  const status = payload.status === 'Submitted' ? 'Submitted' : 'Draft';
  const fields = payload.fields || {};
  const dns = Array.isArray(payload.dns) ? payload.dns.slice(0, 50) : [];

  let result;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = ss_();
    const sh = ensureSheet_(ss, SHEET.RESP, META_HEADERS.concat(FIELDS.map(f => f[1]), ['DNS Records (summary)', 'JSON']));
    const H = headerIndex_(sh);
    const now = stamp_();
    let ref = String(payload.ref || '').trim();
    let rowNum = ref ? findRow_(sh, ref) : 0;
    if (ref && !rowNum) throw new Error('Reference ' + ref + ' was not found.');
    const wasSubmitted = rowNum ? String(sh.getRange(rowNum, H['Status'] + 1).getValue()) === 'Submitted' : false;
    if (!ref) ref = nextRef_(sh);

    // Uploads per field (saved in the request's Drive folder); v2.3: supporting document only
    const files = Object.assign({}, payload.files || {});
    if (payload.file && payload.file.base64) files.evidence_file = payload.file;   // older pages
    const savedFiles = {};
    Object.keys(files).forEach(k => {
      const up = files[k];
      if (FILE_FIELDS.indexOf(k) === -1 || !up || !up.base64) return;
      const name = String(up.name || 'file').slice(0, 120);
      if (/\.(key|pfx|p12|jks)$/i.test(name)) throw new Error('Private keys must not be uploaded. Please attach the public certificate only.');
      const bytes = Utilities.base64Decode(up.base64);
      if (bytes.length > APP.MAX_FILE_MB * 1024 * 1024) throw new Error(name + ' is larger than ' + APP.MAX_FILE_MB + ' MB.');
      const label = 'Supporting document';
      const f = refFolder_(ref).createFile(Utilities.newBlob(bytes, up.mimeType || 'application/octet-stream', ref + ' — ' + label + ' — ' + name));
      fields[k] = savedFiles[k] = f.getName() + ' | ' + f.getUrl();
    });

    const row = rowNum ? sh.getRange(rowNum, 1, 1, sh.getLastColumn()).getValues()[0] : new Array(sh.getLastColumn()).fill('');
    const set = (h, v) => { if (H[h] !== undefined) row[H[h]] = v; };
    set('Reference', ref);
    set('Status', status);
    if (!rowNum) { set('Created At', now); set('Created By', email); }
    set('Updated At', now);
    set('Updated By', email);
    FIELDS.forEach(f => {
      const v = fields[f[0]];
      set(f[1], Array.isArray(v) ? v.join(', ') : (v == null ? '' : String(v)));
    });
    set('DNS Records (summary)', dns.filter(r => r.type || r.host || r.value)
      .map(r => [r.type, r.host, r.value, r.ttl].join(' · ')).join('\n'));
    set('JSON', JSON.stringify({ fields: fields, dns: dns }));

    if (rowNum) sh.getRange(rowNum, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);

    writeDns_(ss, ref, dns, now);
    result = { ref: ref, status: status, updatedAt: now, files: savedFiles, evidenceFile: fields.evidence_file || '', wasSubmitted: wasSubmitted };
  } finally {
    lock.releaseLock();
  }

  // v1.5 — on Submit, e-mail the signed-in person, with ITOC and the ICTD team copied.
  // A mail problem never undoes the save: it is reported back to the screen instead.
  if (status === 'Submitted') {
    try {
      const n = notifySubmit_(result.ref, email, result.wasSubmitted);
      result.notified = { to: n.to, cc: n.cc };
    } catch (err) {
      console.error('Submit e-mail failed: ' + err);
      result.notifyError = String(err && err.message || err);
    }
  }
  delete result.wasSubmitted;
  return result;
}

function notifySubmit_(ref, email, isUpdate) {
  const to = [email];
  const cc = SUBMIT_NOTIFY_CC.map(x => x.toLowerCase()).filter((x, i, a) => x !== email && a.indexOf(x) === i);
  const data = loadResponse(ref);
  const f = data.fields || {};
  const who = (f.resp_name ? f.resp_name + ' (' + email + ')' : email);
  const link = ScriptApp.getService().getUrl() + '?ref=' + encodeURIComponent(ref);
  const intro = (isUpdate ? 'An already submitted domain migration request was updated and submitted again' : 'A new domain migration request was submitted')
    + ' by ' + who + ' on ' + data.updatedAt + ' (Riyadh time).\n\nThe full answers are below and attached as a PDF.\nOpen the request: ' + link;
  const subject = (isUpdate ? 'Updated: ' : 'Submitted: ') + 'Website domain migration (sr.edu.sa) · ' + ref;
  return sendSummary_(data, to, cc, subject, intro, email);
}

/** Load one saved response by reference. */
function loadResponse(ref) {
  guard_();
  ref = String(ref || '').trim().toUpperCase();
  const sh = ss_().getSheetByName(SHEET.RESP);
  const r = sh ? findRow_(sh, ref) : 0;
  if (!r) throw new Error('Reference ' + ref + ' was not found.');
  const H = headerIndex_(sh);
  const row = sh.getRange(r, 1, 1, sh.getLastColumn()).getValues()[0];
  let data = {};
  try { data = JSON.parse(row[H['JSON']] || '{}'); } catch (err) { data = {}; }
  return { ref: ref, status: row[H['Status']], updatedAt: fmt_(row[H['Updated At']]), fields: data.fields || {}, dns: data.dns || [] };
}

/** Latest saved responses, for the "Open saved" list. */
function listResponses() {
  guard_();
  const sh = ss_().getSheetByName(SHEET.RESP);
  if (!sh || sh.getLastRow() < 2) return [];
  const H = headerIndex_(sh);
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues()
    .filter(r => r[H['Reference']])
    .map(r => ({ ref: String(r[H['Reference']]), status: String(r[H['Status']]),
      org: String(r[H['Organization / department']] || ''), updatedAt: fmt_(r[H['Updated At']]) }))
    .reverse().slice(0, 30);
}

/** E-mail a saved response as an HTML summary with a PDF copy attached. */
function emailResponse(req) {
  const email = guard_();
  const ref = String(req && req.ref || '').trim();
  if (!ref) throw new Error('Save the form first, then send it.');
  const to = cleanList_(req.to);
  const cc = cleanList_(req.cc);
  if (!to.length) throw new Error('Add at least one recipient.');
  const data = loadResponse(ref);
  const subject = 'Website domain migration (sr.edu.sa) — information request · ' + ref;
  return sendSummary_(data, to, cc, subject, String(req.message || ''), email);
}

/** Shared by the Email button and Submit: HTML summary + PDF attached, PDF kept in Drive, send logged. */
function sendSummary_(data, to, cc, subject, message, sentBy) {
  const ref = data.ref;
  const pdf = Utilities.newBlob(summaryHtml_(data, ''), 'text/html', ref + '.html').getAs('application/pdf')
    .setName(ref + ' — Domain Migration Request.pdf');
  const saved = refFolder_(ref).createFile(pdf);
  MailApp.sendEmail({
    to: to.join(','), cc: cc.join(','), subject: subject, htmlBody: summaryHtml_(data, message),
    name: APP.SENDER_NAME, replyTo: APP.ITOC_MAILBOX, attachments: [pdf]
  });
  const sh = ensureSheet_(ss_(), SHEET.MAIL, MAIL_HEADERS);
  sh.appendRow([stamp_(), ref, sentBy, to.join(', '), cc.join(', '), subject, saved.getUrl()]);
  return { sent: true, to: to, cc: cc, pdf: saved.getUrl() };
}

/* =========================  Helpers  ========================= */

function currentEmail_() {
  try { return String(Session.getActiveUser().getEmail() || '').toLowerCase(); } catch (err) { return ''; }
}
function isAllowed_(email) {
  if (!email || email.split('@')[1] !== APP.DOMAIN) return false;
  const u = users_()[email];
  return !!u && !/^(no|n|false|0|لا)$/i.test(String(u.active || '').trim());
}

/* =========================  Allowed users + profile (v1.4)  ========================= */

function seedUsers_(sh) {
  if (sh.getLastRow() < 2) {
    sh.getRange(2, 1, ALLOWED_USERS.length, 5).setValues(ALLOWED_USERS.map(e => [e, '', '', '', 'Yes']));
  }
  return sh;
}

function usersSheet_() { return seedUsers_(ensureSheet_(ss_(), SHEET.USERS, USER_HEADERS)); }

/** email → {row, name, org, phone, active}; cached 5 minutes. */
function users_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('users_v1');
  if (hit) return JSON.parse(hit);
  const sh = usersSheet_();
  const map = {};
  if (sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues().forEach((r, i) => {
      const e = String(r[0]).trim().toLowerCase();
      if (e) map[e] = { row: i + 2, name: String(r[1] || ''), org: String(r[2] || ''), phone: String(r[3] || ''), active: String(r[4] || '') };
    });
  }
  cache.put('users_v1', JSON.stringify(map), 300);
  return map;
}

/** Contact details for the signed-in person: Users tab first, then the university directory, then contacts. */
function getProfile_(email) {
  const u = users_()[email] || {};
  const o = PROFILE_OVERRIDES[email];
  if (o) {                             // v2.5 — fixed details win; keep the Users tab in step
    const p = { email: email, name: o.name || u.name || '', org: o.org || u.org || '', phone: o.phone || u.phone || '' };
    if (u.row && (u.name !== p.name || u.org !== p.org || u.phone !== p.phone)) {
      const sh = usersSheet_();
      sh.getRange(u.row, 2, 1, 3).setValues([[p.name, p.org, p.phone]]);
      sh.getRange(u.row, 6, 1, 2).setValues([['Fixed (Code.gs)', stamp_()]]);
      CacheService.getScriptCache().remove('users_v1');
    }
    return p;
  }
  const p = { email: email, name: u.name || '', org: u.org || '', phone: u.phone || '' };
  if (p.name && p.org && p.phone) return p;
  const d = lookupPerson_(email);
  if (d.found) {
    p.name = p.name || d.name; p.org = p.org || d.org; p.phone = p.phone || d.phone;
    if (u.row) {                       // remember it in the Users tab, so next time is instant and editable
      const sh = usersSheet_();
      sh.getRange(u.row, 2, 1, 3).setValues([[p.name, p.org, p.phone]]);
      sh.getRange(u.row, 6, 1, 2).setValues([[d.source, stamp_()]]);
      CacheService.getScriptCache().remove('users_v1');
    }
  }
  return p;
}

function lookupPerson_(email) {
  const mask = 'names,emailAddresses,phoneNumbers,organizations';
  const match = person => (person.emailAddresses || []).some(e => String(e.value).toLowerCase() === email);
  const pick = (person, source) => {
    const n = (person.names || [])[0] || {};
    const o = (person.organizations || [])[0] || {};
    const phones = person.phoneNumbers || [];
    const ph = phones.find(x => /mobile/i.test(x.type || '')) || phones[0] || {};
    return { found: true, source: source, name: n.displayName || '',
      org: [o.department, o.name].filter(Boolean).join(' — '), phone: ph.value || '' };
  };
  try {                                  // 1) Google Workspace directory (sr.edu.sa)
    const r = People.People.searchDirectoryPeople({ query: email, readMask: mask,
      sources: ['DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE', 'DIRECTORY_SOURCE_TYPE_DOMAIN_CONTACT'] });
    const hit = (r.people || []).find(match);
    if (hit) return pick(hit, 'Directory');
  } catch (err) { console.warn('Directory lookup: ' + err); }
  try {                                  // 2) the deploying account's own contacts
    People.People.searchContacts({ query: '', readMask: mask }); // warm-up, as Google recommends
    const r = People.People.searchContacts({ query: email, readMask: mask });
    const hit = (r.results || []).map(x => x.person).find(match);
    if (hit) return pick(hit, 'Contacts');
  } catch (err) { console.warn('Contacts lookup: ' + err); }
  return { found: false, name: '', org: '', phone: '' };
}
function guard_() {
  const email = currentEmail_();
  if (!isAllowed_(email)) throw new Error('Your account is not on the list of people allowed to use this form.');
  return email;
}
function stamp_() { return Utilities.formatDate(new Date(), APP.TZ, 'yyyy-MM-dd HH:mm:ss'); }
function fmt_(v) { return v instanceof Date ? Utilities.formatDate(v, APP.TZ, 'yyyy-MM-dd HH:mm') : String(v || ''); }
function today_() { return Utilities.formatDate(new Date(), APP.TZ, 'yyyy-MM-dd'); }

function logAccess_(email, action, ref) {
  try {
    const d = new Date();
    const sh = ensureSheet_(ss_(), SHEET.LOG, LOG_HEADERS);
    sh.appendRow([d, Utilities.formatDate(d, APP.TZ, 'yyyy-MM-dd'), Utilities.formatDate(d, APP.TZ, 'HH:mm:ss'),
      email, APP.PLATFORM, action, ref || '']);
  } catch (err) { console.warn('Access log failed: ' + err); }
}

function findRow_(sh, ref) {
  const n = sh.getLastRow();
  if (n < 2) return 0;
  const refs = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < refs.length; i++) if (String(refs[i][0]).toUpperCase() === ref.toUpperCase()) return i + 2;
  return 0;
}

function nextRef_(sh) {
  const year = Utilities.formatDate(new Date(), APP.TZ, 'yyyy');
  const prefix = APP.REF_PREFIX + '-' + year + '-';
  let max = 0;
  if (sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(r => {
      const s = String(r[0]);
      if (s.indexOf(prefix) === 0) max = Math.max(max, parseInt(s.slice(prefix.length), 10) || 0);
    });
  }
  return prefix + ('000' + (max + 1)).slice(-4);
}

function writeDns_(ss, ref, dns, now) {
  const sh = ensureSheet_(ss, SHEET.DNS, DNS_HEADERS);
  const n = sh.getLastRow();
  if (n > 1) {                                  // remove this reference's old rows (bottom-up)
    const refs = sh.getRange(2, 1, n - 1, 1).getValues();
    for (let i = refs.length - 1; i >= 0; i--) if (String(refs[i][0]) === ref) sh.deleteRow(i + 2);
  }
  const rows = dns.filter(r => r.type || r.host || r.value)
    .map((r, i) => [ref, i + 1, r.type || '', r.host || '', r.value || '', r.ttl || '', r.notes || '', now]);
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, DNS_HEADERS.length).setValues(rows);
}

function refFolder_(ref) {
  const parent = folder_();
  const it = parent.getFoldersByName(ref);
  return it.hasNext() ? it.next() : parent.createFolder(ref);
}

function cleanList_(s) {
  return String(s || '').split(/[,;\s]+/).map(x => x.trim()).filter(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)).slice(0, 15);
}

function esc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** HTML used for the e-mail body and the PDF (solid colours only: mail clients drop external CSS). */
function summaryHtml_(data, message) {
  const f = data.fields || {};
  const td = 'padding:7px 10px;border:1px solid #e3dcef;vertical-align:top;font-size:13px;';
  let html = '<div style="font-family:Arial,Helvetica,sans-serif;color:#241436;max-width:760px">';
  html += '<div style="background:#501e8c;color:#fff;padding:16px 18px;border-radius:4px 4px 0 0">'
    + '<div style="font-size:18px;font-weight:bold">' + esc_(APP.NAME) + '</div>'
    + '<div style="font-size:13px;opacity:.9" dir="rtl">' + esc_(APP.NAME_AR) + '</div>'
    + '<div style="font-size:12px;margin-top:6px;opacity:.85">Reference ' + esc_(data.ref) + ' · ' + esc_(data.status)
    + ' · Updated ' + esc_(data.updatedAt) + ' · ' + esc_(APP.CODE) + ' v' + APP.VERSION + '</div></div>';
  if (message) html += '<p style="white-space:pre-wrap;font-size:14px;line-height:1.5;margin:16px 0">' + esc_(message) + '</p>';
  html += '<p style="font-size:13px;color:#3a1464;background:#fff3c4;padding:8px 10px;border-radius:4px;margin:12px 0">'
    + '<b>Regulatory references:</b> National Cybersecurity Authority (NCA) · Communications, Space &amp; Technology Commission (CST) · Saudi Data &amp; AI Authority (SDAIA)'
    + '<br><span dir="rtl">المرجعية التنظيمية: الهيئة الوطنية للأمن السيبراني · هيئة الاتصالات والفضاء والتقنية · الهيئة السعودية للبيانات والذكاء الاصطناعي</span></p>';

  let section = '';
  html += '<table style="border-collapse:collapse;width:100%;margin-top:12px">';
  FIELDS.forEach(x => {
    if (x[2] !== section) {
      section = x[2];
      html += '<tr><td colspan="2" style="' + td + 'background:#f0ebf8;color:#3a1464;font-weight:bold;font-size:14px">' + esc_(section) + '</td></tr>';
      if (section === '2. SSL & security') html += dnsRowsHtml_(data.dns, td);
    }
    let v = f[x[0]];
    v = Array.isArray(v) ? v.join(', ') : (v == null ? '' : String(v));
    html += '<tr><td style="' + td + 'width:38%;color:#6b5a80">' + esc_(x[1]) + '</td><td style="' + td + 'white-space:pre-wrap">'
      + (v ? esc_(v) : '<span style="color:#aaa">—</span>') + '</td></tr>';
  });
  html += '</table>';
  html += '<p style="font-size:12px;color:#6b5a80;margin-top:16px">Once ICTD has checked this information, we will schedule the DNS change and go-live. '
    + 'The final move depends on passing the technical, cybersecurity and compliance checks.</p>';
  html += '<p style="font-size:12px;color:#6b5a80">ITOC — IT Operations Center · ICTD · Sulaiman Al Rajhi University · ' + esc_(APP.ITOC_MAILBOX) + '</p></div>';
  return html;
}

function dnsRowsHtml_(dns, td) {
  const rows = (dns || []).filter(r => r.type || r.host || r.value);
  let h = '<tr><td style="' + td + 'color:#6b5a80">DNS records (as shown in Netlify)</td><td style="' + td + 'padding:0">';
  if (!rows.length) return h + '<div style="padding:7px 10px;color:#aaa">—</div></td></tr>';
  h += '<table style="border-collapse:collapse;width:100%"><tr>'
    + ['Type', 'Host', 'Value', 'TTL'].map(c => '<th style="' + td + 'background:#faf8fd;text-align:left">' + c + '</th>').join('') + '</tr>';
  rows.forEach(r => {
    h += '<tr><td style="' + td + '">' + esc_(r.type) + '</td><td style="' + td + '">' + esc_(r.host) + '</td><td style="' + td
      + 'word-break:break-all">' + esc_(r.value) + (r.notes ? '<br><span style="color:#6b5a80">' + esc_(r.notes) + '</span>' : '')
      + '</td><td style="' + td + '">' + esc_(r.ttl) + '</td></tr>';
  });
  return h + '</table></td></tr>';
}

function deniedPage_(email) {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">'
    + '<style>body{margin:0;font-family:Cairo,Tahoma,Arial,sans-serif;background:#f7f5fb;color:#241436;display:grid;place-items:center;min-height:100vh}'
    + '.c{background:#fff;border:1px solid rgba(80,30,140,.12);border-radius:4px;padding:28px;max-width:440px;text-align:center}'
    + 'img{height:56px;width:auto;margin-bottom:14px}h1{font-size:20px;color:#3a1464;margin:0 0 8px}p{margin:6px 0;color:#6b5a80}</style></head><body><div class="c">'
    + '<img src="' + LOGO.itoc + '" alt="ITOC — IT Operations Center">'
    + '<h1>Access restricted</h1><p dir="rtl">هذا النموذج متاح لأشخاص محددين فقط. للحصول على صلاحية، تواصل مع ' + APP.ITOC_MAILBOX + '</p>'
    + '<p>This form is open to named ICTD staff only.' + (email ? ' You are signed in as ' + esc_(email) + '.' : '')
    + ' To request access, contact ' + APP.ITOC_MAILBOX + '.</p></div></body></html>';
}
