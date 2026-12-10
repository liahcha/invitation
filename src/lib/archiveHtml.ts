import type { AdminListResponse, AdminSummary } from './api';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ArchiveHtmlParams {
  coupleTitle: string;
  ceremonyLabel: string;
  venueName: string;
  driveFolderName: string;
  summary: AdminSummary;
  rsvpRows: AdminListResponse['rows'];
  guestbookRows: AdminListResponse['rows'];
}

/**
 * Google Drive "Wedding Invitation" 폴더에 보관해 나중에 브라우저로 바로 열 수 있는
 * 단일 파일(Self-contained) 방명록 & 대시보드 아카이브 HTML 생성
 */
export function buildStandaloneArchiveHtml(p: ArchiveHtmlParams): string {
  const exportedAt = new Date().toLocaleString('ko-KR');

  const gbCards = p.guestbookRows
    .map((row) => {
      const createdAt = escapeHtml(row[1]);
      const writer = escapeHtml(row[2]);
      const msg = escapeHtml(row[3]);
      const status = String(row[row.length >= 7 ? 6 : 4] ?? 'visible');
      const hiddenBadge = status === 'hidden' ? '<span class="badge">숨김</span>' : '';
      return `<article class="gb-card ${status === 'hidden' ? 'is-hidden' : ''}">
        <div class="gb-head"><strong>${writer}</strong> ${hiddenBadge}<time>${createdAt}</time></div>
        <p>${msg}</p>
      </article>`;
    })
    .join('\n');

  const rsvpTableRows = p.rsvpRows
    .map(
      (row) => `<tr>
        <td>${escapeHtml(row[3])}</td>
        <td>${row[2] === 'groom' ? '신랑측' : '신부측'}</td>
        <td>${escapeHtml(row[4])}</td>
        <td>${escapeHtml(row[5])}</td>
        <td>${escapeHtml(row[6] ?? '-')}</td>
        <td>${escapeHtml(row[7] ?? '-')}</td>
        <td>${escapeHtml(row[8] ?? '')}</td>
      </tr>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(p.coupleTitle)} · 방명록 &amp; RSVP 아카이브</title>
<style>
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif; background: #FAF8F5; color: #262320; line-height: 1.65; }
  .wrap { max-width: 860px; margin: 0 auto; padding: 32px 20px 64px; }
  header { text-align: center; padding-bottom: 24px; border-bottom: 1px solid #E8E2DA; }
  .kicker { font-size: 12px; letter-spacing: 0.2em; color: #8A7B6C; margin: 0 0 8px; }
  h1 { margin: 0 0 6px; font-size: 24px; }
  .sub { margin: 0; font-size: 14px; color: #686058; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; margin: 24px 0; }
  .stat { background: #FFF; border: 1px solid #E8E2DA; border-radius: 12px; padding: 14px; text-align: center; }
  .stat span { display: block; font-size: 12px; color: #686058; }
  .stat strong { font-size: 22px; }
  h2 { margin: 36px 0 14px; font-size: 18px; }
  .gb-card { background: #FFF; border: 1px solid #E8E2DA; border-radius: 12px; padding: 16px; margin-bottom: 10px; }
  .gb-card.is-hidden { opacity: 0.55; }
  .gb-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 14px; }
  .gb-head time { margin-left: auto; font-size: 12px; color: #8A7B6C; }
  .gb-card p { margin: 0; white-space: pre-wrap; font-size: 15px; }
  .badge { font-size: 11px; padding: 2px 6px; border-radius: 999px; background: #F4E4E2; color: #B44A3C; }
  .table-wrap { overflow-x: auto; background: #FFF; border: 1px solid #E8E2DA; border-radius: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #ECE7E0; text-align: left; white-space: nowrap; }
  th { background: #FAF8F5; color: #686058; font-weight: 600; }
  footer { margin-top: 40px; text-align: center; font-size: 12px; color: #8A7B6C; }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <p class="kicker">WEDDING ARCHIVE · GOOGLE DRIVE (${escapeHtml(p.driveFolderName)})</p>
      <h1>${escapeHtml(p.coupleTitle)}</h1>
      <p class="sub">${escapeHtml(p.ceremonyLabel)} · ${escapeHtml(p.venueName)}</p>
    </header>

    <section class="stats">
      <div class="stat"><span>총 응답</span><strong>${p.summary.rsvpTotal}</strong></div>
      <div class="stat"><span>참석</span><strong>${p.summary.attendCount}</strong></div>
      <div class="stat"><span>불참</span><strong>${p.summary.absentCount}</strong></div>
      <div class="stat"><span>총 참석 인원</span><strong>${p.summary.headTotal}</strong></div>
      <div class="stat"><span>신랑측 / 신부측</span><strong>${p.summary.headGroom} / ${p.summary.headBride}</strong></div>
      <div class="stat"><span>식사 인원</span><strong>${p.summary.mealCount}</strong></div>
      <div class="stat"><span>방명록</span><strong>${p.summary.guestbookCount}</strong></div>
    </section>

    <section>
      <h2>💌 방명록 축하 메시지 (${p.guestbookRows.length})</h2>
      ${gbCards || '<p class="sub">등록된 방명록이 없습니다.</p>'}
    </section>

    <section>
      <h2>📋 RSVP 참석 명단 (${p.rsvpRows.length})</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>이름</th><th>구분</th><th>참석</th><th>인원</th><th>식사</th><th>연락처</th><th>메모</th></tr>
          </thead>
          <tbody>
            ${rsvpTableRows || '<tr><td colspan="7">등록된 응답이 없습니다.</td></tr>'}
          </tbody>
        </table>
      </div>
    </section>

    <footer>저장 시각: ${escapeHtml(exportedAt)} · Google Drive "${escapeHtml(p.driveFolderName)}" 폴더 보관용</footer>
  </div>
</body>
</html>`;
}

export function downloadHtmlFile(html: string, filename: string): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
