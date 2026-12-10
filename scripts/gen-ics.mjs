import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TBD = '__TBD__';
const isTBD = (v) => v === null || v === undefined || v === TBD || (typeof v === 'string' && v.trim() === '');

const toUtcStamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function escapeIcsText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildIcsFromWedding(data) {
  const start = new Date(data.ceremony.datetime);
  if (Number.isNaN(start.getTime())) {
    throw new Error(`Invalid ceremony.datetime: ${data.ceremony.datetime}`);
  }
  const durationMinutes = data.ceremony.durationMinutes || 120;
  const end = new Date(start.getTime() + durationMinutes * 60_000);

  const groomName = !isTBD(data.couple?.groom?.name) ? data.couple.groom.name : '신랑';
  const brideName = !isTBD(data.couple?.bride?.name) ? data.couple.bride.name : '신부';
  const summary =
    !isTBD(data.content?.title) && !String(data.content.title).includes(TBD)
      ? data.content.title
      : `${groomName} ♥ ${brideName} 결혼식`;

  const venueParts = [
    !isTBD(data.ceremony.venue?.name) ? data.ceremony.venue.name : null,
    !isTBD(data.ceremony.venue?.hall) ? data.ceremony.venue.hall : null,
    !isTBD(data.ceremony.venue?.address) ? data.ceremony.venue.address : null,
  ].filter(Boolean);
  const location = venueParts.join(' ');
  const url = data.site?.url || '';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//wedding//invitation//KR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:wedding-${toUtcStamp(start)}@invitation`,
    `DTSTAMP:${toUtcStamp(new Date())}`,
    `DTSTART:${toUtcStamp(start)}`,
    `DTEND:${toUtcStamp(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(`${summary}\n${location}\n${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:내일은 결혼식입니다',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:2시간 후 결혼식이 시작됩니다',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const root = process.cwd();
  const weddingPath = resolve(root, 'public/data/wedding.json');
  const outPath = resolve(root, 'public/wedding.ics');
  const data = JSON.parse(readFileSync(weddingPath, 'utf-8'));
  const ics = buildIcsFromWedding(data);
  writeFileSync(outPath, ics, 'utf-8');
  console.log(`✅ Generated ${outPath}`);
}
