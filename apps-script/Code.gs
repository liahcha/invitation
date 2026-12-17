/*** 설정: 스크립트 속성에 저장 (소스·클라이언트 노출 금지) ***/
const P = PropertiesService.getScriptProperties();
const SHEET_ID          = P.getProperty('SHEET_ID') || '1BG57wt1rwTmgAg6oWe7ejzSF8If7YmUyqyaWGwWryKc';
const FOLDER_ID         = P.getProperty('FOLDER_ID') || '1lVp_2qzQKOLxJ_tQmgQap5rdBaGtJhwg';
const PUBLIC_TOKEN      = P.getProperty('PUBLIC_TOKEN');   // 클라이언트 포함 (쓰기 전용 최소권한)
const ADMIN_TOKEN       = P.getProperty('ADMIN_TOKEN');    // 클라이언트 미포함, 수동 입력
const SALT              = P.getProperty('SALT');
const DRIVE_FOLDER_NAME = P.getProperty('DRIVE_FOLDER_NAME') || 'Wedding Invitation';
const SHARED_EMAIL      = P.getProperty('SHARED_EMAIL') || 'liah.cha@gmail.com';
const SHEET_FILE_NAME   = P.getProperty('SHEET_FILE_NAME') || 'wedding-db-2027';

const TZ = 'Asia/Seoul';
const LIMIT = { name: 20, message: 300, note: 200, rateSec: 30 };
const BANNED = ['광고', 'http://', 'https://', 'www.', '카지노', '대출'];

/* ───────── 1-Click 초기화: "Wedding Invitation" 폴더 내 시트 & HTML 대시보드 생성 ───────── */
function setupWeddingDriveWorkspace() {
  const folder = findOrCreateWeddingFolder();
  P.setProperty('FOLDER_ID', folder.getId());

  // 1) 폴더 내 스프레드시트 찾기 또는 생성
  let ss;
  const existingSheetId = P.getProperty('SHEET_ID');
  if (existingSheetId) {
    ss = SpreadsheetApp.openById(existingSheetId);
  } else {
    const existingFiles = folder.getFilesByName(SHEET_FILE_NAME);
    if (existingFiles.hasNext()) {
      ss = SpreadsheetApp.openById(existingFiles.next().getId());
    } else {
      ss = SpreadsheetApp.create(SHEET_FILE_NAME);
      const ssFile = DriveApp.getFileById(ss.getId());
      ssFile.moveTo(folder);
      ssFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      try { ssFile.addEditor(SHARED_EMAIL); } catch (_) {}
    }
    P.setProperty('SHEET_ID', ss.getId());
  }

  // 2) 4개 시트 및 summary 수식 세팅
  ensureSheet(ss, 'guestbook', ['id', 'createdAt', 'name', 'message', 'pwHash', 'ipHash', 'status', 'replied']);
  ensureSheet(ss, 'rsvp', ['id', 'createdAt', 'side', 'name', 'attend', 'headcount', 'meal', 'phone', 'note']);
  ensureSheet(ss, 'log', ['ts', 'type', 'detail']);

  const summary = ensureSheet(ss, 'summary', ['항목', '값']);
  if (summary.getLastRow() <= 1) {
    summary.getRange('A1:B8').setValues([
      ['총 응답', '=COUNTA(rsvp!A2:A)'],
      ['참석', '=COUNTIFS(rsvp!E2:E,"Y")'],
      ['불참', '=COUNTIFS(rsvp!E2:E,"N")'],
      ['총 참석 인원', '=SUMIFS(rsvp!F2:F, rsvp!E2:E,"Y")'],
      ['신랑측 인원', '=SUMIFS(rsvp!F2:F, rsvp!E2:E,"Y", rsvp!C2:C,"groom")'],
      ['신부측 인원', '=SUMIFS(rsvp!F2:F, rsvp!E2:E,"Y", rsvp!C2:C,"bride")'],
      ['식사 인원', '=SUMIFS(rsvp!F2:F, rsvp!E2:E,"Y", rsvp!G2:G,"Y")'],
      ['방명록 수', '=COUNTIFS(guestbook!G2:G,"visible")'],
    ]);
  }

  // 3) "Wedding Invitation" 폴더에 바로 열어볼 수 있는 관리자 대시보드 바로가기 HTML & 아카이브 HTML 저장
  upsertDriveHtml(folder, 'wedding-admin-launcher.html', buildAdminLauncherHtml());
  const archive = exportGuestbookArchiveToDriveInternal(folder, ss);

  Logger.log('폴더: ' + folder.getName() + ' (' + folder.getUrl() + ')');
  Logger.log('스프레드시트: ' + ss.getUrl());
  Logger.log('아카이브 HTML: ' + archive.fileUrl);
}

function findOrCreateWeddingFolder() {
  if (FOLDER_ID) {
    try { return DriveApp.getFolderById(FOLDER_ID); } catch (_) {}
  }
  const matches = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (matches.hasNext()) {
    return matches.next();
  }
  const created = DriveApp.createFolder(DRIVE_FOLDER_NAME);
  try { created.addEditor(SHARED_EMAIL); } catch (_) {}
  return created;
}

function upsertDriveHtml(folder, fileName, htmlContent) {
  const existing = folder.getFilesByName(fileName);
  if (existing.hasNext()) {
    const file = existing.next();
    file.setContent(htmlContent);
    return file;
  }
  return folder.createFile(fileName, htmlContent, MimeType.HTML);
}

function buildAdminLauncherHtml() {
  const webAppUrl = ScriptApp.getService().getUrl() || '';
  return [
    '<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>이태욱 ♥ 차승준 · 운영 대시보드 바로가기</title>',
    '<style>body{font-family:-apple-system,sans-serif;background:#FAF8F5;color:#262320;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:20px}',
    '.card{max-width:420px;width:100%;background:#fff;border:1px solid #E8E2DA;border-radius:16px;padding:28px;text-align:center}',
    'a.btn{display:block;margin-top:12px;padding:14px;border-radius:10px;text-decoration:none;font-weight:600;background:#262320;color:#FAF8F5}',
    'a.sub{background:#F3EEE7;color:#262320}</style></head><body><div class="card">',
    '<h1>이태욱 ♥ 차승준</h1><p>Wedding Invitation 폴더 보관용 대시보드 링크</p>',
    '<a class="btn" href="https://liahcha.github.io/invitation/admin.html" target="_blank">운영 대시보드 열기 (/admin)</a>',
    '<a class="btn sub" href="https://liahcha.github.io/invitation/" target="_blank">모바일 청첩장 보기</a>',
    '<a class="btn sub" href="https://liahcha.github.io/invitation/album.html" target="_blank">신랑·신부 사진첩 보기</a>',
    webAppUrl ? '<p style="font-size:12px;color:#8A7B6C;margin-top:16px">API: ' + webAppUrl + '</p>' : '',
    '</div></body></html>',
  ].join('');
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
    sheet.appendRow(headers);
  }
  return sheet;
}

/* ───────── 엔트리 ───────── */
function doGet(e) {
  return route((e && e.parameter) || {}, 'GET');
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse(e.postData.contents);
  } catch (_) {}
  return route(body, 'POST');
}

function route(p, _method) {
  try {
    if (!PUBLIC_TOKEN || p.token !== PUBLIC_TOKEN) return fail('UNAUTHORIZED');
    const isAdmin = Boolean(ADMIN_TOKEN && p.adminToken && p.adminToken === ADMIN_TOKEN);

    switch (p.action) {
      case 'guestbook.list':       return gbList(p);
      case 'guestbook.create':     return gbCreate(p);
      case 'guestbook.delete':     return gbDelete(p);
      case 'rsvp.create':          return rsvpCreate(p);
      case 'admin.summary':        return isAdmin ? adminSummary() : fail('FORBIDDEN');
      case 'admin.list':           return isAdmin ? adminList(p)   : fail('FORBIDDEN');
      case 'admin.hide':           return isAdmin ? adminHide(p)   : fail('FORBIDDEN');
      case 'admin.exportDriveHtml': return isAdmin ? adminExportDriveHtml() : fail('FORBIDDEN');
      default:                     return fail('UNKNOWN_ACTION');
    }
  } catch (err) {
    log('error', String(err));
    return fail('SERVER_ERROR');
  }
}

/* ───────── 방명록 ───────── */
function gbList(p) {
  const page = Math.max(1, parseInt(p.page || '1', 10));
  const size = Math.min(50, Math.max(1, parseInt(p.size || '10', 10)));
  const rows = sh('guestbook').getDataRange().getValues().slice(1)
    .filter(function (r) { return r[6] === 'visible'; })
    .reverse();

  const slice = rows.slice((page - 1) * size, page * size);
  return ok({
    items: slice.map(function (r) {
      return {
        id: r[0],
        createdAt: Utilities.formatDate(new Date(r[1]), TZ, 'yyyy-MM-dd HH:mm'),
        name: r[2],
        message: r[3],
      };
    }),
    total: rows.length,
    hasMore: page * size < rows.length,
  });
}

function gbCreate(p) {
  if (p.honey) return ok({ id: 'bot' });

  const name = sanitize(p.name, LIMIT.name);
  const msg  = sanitize(p.message, LIMIT.message);
  if (!name || !msg) return fail('이름과 메시지를 입력해 주세요.');
  if (BANNED.some(function (w) { return (name + msg).toLowerCase().indexOf(w) >= 0; })) {
    return fail('등록할 수 없는 내용이 포함되어 있습니다.');
  }

  const ipHash = hash(p.clientId || 'anon');
  if (isRateLimited(ipHash)) return fail('잠시 후 다시 시도해 주세요.');

  const id = 'gb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  sh('guestbook').appendRow([
    id, new Date(), name, msg, hash(p.password || ''), ipHash, 'visible', false,
  ]);
  log('guestbook', name);
  return ok({ id: id });
}

function gbDelete(p) {
  const s = sh('guestbook');
  const rows = s.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] !== p.id) continue;
    if (rows[i][4] !== hash(p.password || '')) return fail('비밀번호가 일치하지 않습니다.');
    s.getRange(i + 1, 7).setValue('deleted');
    return ok(null);
  }
  return fail('존재하지 않는 글입니다.');
}

/* ───────── RSVP ───────── */
function rsvpCreate(p) {
  if (p.honey) return ok(null);
  const name = sanitize(p.name, LIMIT.name);
  if (!name) return fail('성함을 입력해 주세요.');
  if (['groom', 'bride'].indexOf(p.side) < 0) return fail('구분을 선택해 주세요.');
  if (['Y', 'N'].indexOf(p.attend) < 0)       return fail('참석 여부를 선택해 주세요.');

  const head = Math.min(20, Math.max(1, parseInt(p.headcount || '1', 10)));
  sh('rsvp').appendRow([
    'rsvp_' + Date.now(), new Date(), p.side, name, p.attend, head,
    p.meal || '-', sanitize(p.phone, 20), sanitize(p.note, LIMIT.note),
  ]);
  log('rsvp', p.side + '/' + p.attend + '/' + head);
  return ok(null);
}

/* ───────── 관리자 & Drive HTML 아카이브 저장 ───────── */
function adminSummary() {
  const r = sh('rsvp').getDataRange().getValues().slice(1);
  const g = sh('guestbook').getDataRange().getValues().slice(1);
  const att = r.filter(function (x) { return x[4] === 'Y'; });
  const sum = function (arr, f) {
    return arr.filter(f).reduce(function (a, x) { return a + Number(x[5] || 0); }, 0);
  };
  return ok({
    rsvpTotal:   r.length,
    attendCount: att.length,
    absentCount: r.filter(function (x) { return x[4] === 'N'; }).length,
    headTotal:   sum(att, function () { return true; }),
    headGroom:   sum(att, function (x) { return x[2] === 'groom'; }),
    headBride:   sum(att, function (x) { return x[2] === 'bride'; }),
    mealCount:   sum(att, function (x) { return x[6] === 'Y'; }),
    guestbookCount: g.filter(function (x) { return x[6] === 'visible'; }).length,
  });
}

function adminList(p) {
  const type = p.type === 'rsvp' ? 'rsvp' : 'guestbook';
  const rows = sh(type).getDataRange().getValues();
  if (type === 'guestbook') {
    const filtered = rows.slice(1)
      .filter(function (r) { return r[6] !== 'deleted'; })
      .reverse()
      .map(function (r) {
        return [
          r[0],
          Utilities.formatDate(new Date(r[1]), TZ, 'yyyy-MM-dd HH:mm'),
          r[2],
          r[3],
          r[6],
        ];
      });
    return ok({ header: ['id', 'createdAt', 'name', 'message', 'status'], rows: filtered });
  }
  const rsvpRows = rows.slice(1).reverse().map(function (r) {
    return [
      r[0],
      Utilities.formatDate(new Date(r[1]), TZ, 'yyyy-MM-dd HH:mm'),
      r[2], r[3], r[4], r[5], r[6], r[7], r[8],
    ];
  });
  return ok({ header: rows[0], rows: rsvpRows });
}

function adminHide(p) {
  const s = sh('guestbook');
  const rows = s.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === p.id) {
      s.getRange(i + 1, 7).setValue(p.hidden ? 'hidden' : 'visible');
      return ok(null);
    }
  }
  return fail('NOT_FOUND');
}

function adminExportDriveHtml() {
  const folder = findOrCreateWeddingFolder();
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const result = exportGuestbookArchiveToDriveInternal(folder, ss);
  return ok(result);
}

function exportGuestbookArchiveToDriveInternal(folder, ss) {
  const gbRows = ss.getSheetByName('guestbook').getDataRange().getValues().slice(1)
    .filter(function (r) { return r[6] === 'visible'; })
    .reverse();
  const rsvpRows = ss.getSheetByName('rsvp').getDataRange().getValues().slice(1).reverse();

  const esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const gbHtml = gbRows.map(function (r) {
    const dt = Utilities.formatDate(new Date(r[1]), TZ, 'yyyy-MM-dd HH:mm');
    return '<div class="card"><div class="head"><strong>' + esc(r[2]) + '</strong><span>' + esc(dt) + '</span></div><p>' + esc(r[3]) + '</p></div>';
  }).join('');

  const rsvpHtml = rsvpRows.map(function (r) {
    return '<tr><td>' + esc(r[3]) + '</td><td>' + (r[2] === 'groom' ? '신랑측' : '신부측') +
      '</td><td>' + esc(r[4]) + '</td><td>' + esc(r[5]) + '</td><td>' + esc(r[6]) +
      '</td><td>' + esc(r[7]) + '</td><td>' + esc(r[8]) + '</td></tr>';
  }).join('');

  const html = [
    '<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>이태욱 ♥ 차승준 · 방명록 & RSVP 보관본</title>',
    '<style>body{font-family:-apple-system,sans-serif;background:#FAF8F5;color:#262320;margin:0;padding:28px 18px}',
    '.wrap{max-width:820px;margin:0 auto}.card{background:#fff;border:1px solid #E8E2DA;border-radius:12px;padding:16px;margin-bottom:10px}',
    '.head{display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px;color:#686058}.head strong{color:#262320}',
    'table{width:100%;border-collapse:collapse;background:#fff;font-size:14px}th,td{padding:10px;border-bottom:1px solid #E8E2DA;text-align:left}</style></head><body><div class="wrap">',
    '<h1>이태욱 ♥ 차승준 · 방명록 &amp; RSVP 보관본</h1>',
    '<p>2027년 4월 25일 일요일 오전 11시 30분 · 서울시립대 자작마루 · 백업 시각: ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm') + '</p>',
    '<h2>방명록 (' + gbRows.length + '건)</h2>',
    gbHtml || '<p>아직 등록된 방명록이 없습니다.</p>',
    '<h2>RSVP 명단 (' + rsvpRows.length + '건)</h2>',
    '<table><thead><tr><th>이름</th><th>구분</th><th>참석</th><th>인원</th><th>식사</th><th>연락처</th><th>메모</th></tr></thead><tbody>' + rsvpHtml + '</tbody></table>',
    '</div></body></html>',
  ].join('');

  const fileName = 'wedding-guestbook-archive.html';
  const file = upsertDriveHtml(folder, fileName, html);
  return { fileName: fileName, fileUrl: file.getUrl() };
}

/* ───────── 유틸 ───────── */
function sh(n) { return SpreadsheetApp.openById(SHEET_ID).getSheetByName(n); }

function sanitize(v, max) {
  return String(v == null ? '' : v)
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function hash(v) {
  return Utilities.base64Encode(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(v) + (SALT || ''))
  );
}

function isRateLimited(key) {
  const cache = CacheService.getScriptCache();
  if (cache.get('rl_' + key)) return true;
  cache.put('rl_' + key, '1', LIMIT.rateSec);
  return false;
}

function log(type, detail) {
  try { sh('log').appendRow([new Date(), type, String(detail).slice(0, 200)]); } catch (_) {}
}

function ok(d)   { return out({ ok: true,  data: d }); }
function fail(m) { return out({ ok: false, message: m }); }
function out(o)  {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
