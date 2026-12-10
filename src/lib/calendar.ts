const toUtcStamp = (d: Date): string =>
  d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export interface CalendarEventParams {
  title: string;
  start: Date;
  end: Date;
  location: string;
  url: string;
}

export function googleCalendarUrl(p: CalendarEventParams): string {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: p.title,
    dates: `${toUtcStamp(p.start)}/${toUtcStamp(p.end)}`,
    location: p.location,
    details: p.url,
    ctz: 'Asia/Seoul',
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

export function buildIcs(p: CalendarEventParams): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//wedding//invitation//KR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${toUtcStamp(p.start)}@wedding-invitation`,
    `DTSTAMP:${toUtcStamp(new Date())}`,
    `DTSTART:${toUtcStamp(p.start)}`,
    `DTEND:${toUtcStamp(p.end)}`,
    `SUMMARY:${escapeIcsText(p.title)}`,
    `LOCATION:${escapeIcsText(p.location)}`,
    `URL:${p.url}`,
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

export function downloadIcs(icsContent: string, filename = 'wedding.ics'): void {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
