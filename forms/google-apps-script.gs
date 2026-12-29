// Website receiver: saves inquiries (and emails you), and logs visits and clicks.
function doPost(e) {
  var d = e.parameter;
  if (d.kind === 'event') return logEvent(d);
  if (d.company) return reply(true);
  if (!d.name || !d.email || !d.message) return reply(false);

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Inquiries') || ss.getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['Received', 'Name', 'Phone', 'Email', 'Message']);
    sheet.appendRow([new Date(), safe(d.name), safe(d.phone), safe(d.email), safe(d.message)]);
  } finally {
    lock.releaseLock();
  }

  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    replyTo: d.email,
    subject: 'New project inquiry from ' + d.name.slice(0, 80),
    body: 'Name: ' + d.name + '\nPhone: ' + (d.phone || '-') + '\nEmail: ' + d.email + '\n\n' + d.message
  });
  return reply(true);
}

// One row per page view or click, on the "Activity" tab.
function logEvent(d) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Activity');
  if (!sheet || ['view', 'click', 'form'].indexOf(d.type) < 0) return reply(false);
  var cut = function (v) { return safe(String(v || '').slice(0, 150)); };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet.appendRow([new Date(), d.type, cut(d.label), cut(d.page), cut(d.source), cut(d.device), cut(d.visit)]);
  } finally {
    lock.releaseLock();
  }
  return reply(true);
}

// Stops typed text from being read as a spreadsheet formula.
function safe(v) {
  v = String(v || '').slice(0, 4000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
