import type { ParentData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';

const WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;
const WEEKDAY_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

export interface ParsedCeremony {
  start: Date;
  end: Date;
  year: number;
  month: number;
  day: number;
  weekdayIndex: number;
  weekdayKo: string;
  weekdayEn: string;
  hour24: number;
  hour12: number;
  minute: number;
  meridiemKo: string;
  meridiemEn: string;
  fullKo: string;
  timeKo: string;
  compactEn: string;
}

function getKstParts(date: Date) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((p) => [p.type, p.value]),
  );
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const hour24 = Number(parts.hour) % 24;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour24,
    minute: Number(parts.minute),
    weekdayIndex: weekdayMap[parts.weekday] ?? 0,
  };
}

export function parseCeremony(iso: string, durationMinutes = 120): ParsedCeremony {
  const start = new Date(iso);
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  const k = getKstParts(start);

  const meridiemKo = k.hour24 < 12 ? '오전' : '오후';
  const meridiemEn = k.hour24 < 12 ? 'AM' : 'PM';
  const hour12 = k.hour24 % 12 === 0 ? 12 : k.hour24 % 12;
  const weekdayKo = WEEKDAY_KO[k.weekdayIndex];
  const weekdayEn = WEEKDAY_EN[k.weekdayIndex];
  const minuteStr = k.minute > 0 ? ` ${k.minute}분` : '';
  const minuteEn = k.minute > 0 ? `:${String(k.minute).padStart(2, '0')}` : '';

  return {
    start,
    end,
    year: k.year,
    month: k.month,
    day: k.day,
    weekdayIndex: k.weekdayIndex,
    weekdayKo,
    weekdayEn,
    hour24: k.hour24,
    hour12,
    minute: k.minute,
    meridiemKo,
    meridiemEn,
    fullKo: `${k.year}년 ${k.month}월 ${k.day}일 ${weekdayKo}요일 ${meridiemKo} ${hour12}시${minuteStr}`,
    timeKo: `${weekdayKo}요일 ${meridiemKo} ${hour12}시${minuteStr}`,
    compactEn: `${k.year}. ${String(k.month).padStart(2, '0')}. ${String(k.day).padStart(2, '0')}. ${weekdayEn} ${hour12}${minuteEn}${meridiemEn}`,
  };
}

/** D-day 계산 — KST 자정 기준 일수 차이 */
export function getDday(target: Date, now = new Date()): number {
  const toKstMidnightUtc = (d: Date) => {
    const p = getKstParts(d);
    return Date.UTC(p.year, p.month - 1, p.day);
  };
  return Math.round((toKstMidnightUtc(target) - toKstMidnightUtc(now)) / 86_400_000);
}

export function ddayLabel(d: number): string {
  if (d > 0) return `결혼식까지 D-${d}`;
  if (d === 0) return '오늘은 결혼식 날입니다';
  return `결혼한 지 ${-d}일`;
}

/** 해당 연/월의 달력 셀 생성 (일요일 시작, null은 공백) */
export function buildMonthCells(year: number, month: number): Array<number | null> {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < firstWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(day);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

/** 방명록 날짜 표시 (MM.DD) */
export function formatShortDate(dateStr: string): string {
  const match = dateStr.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${Number(match[2])}.${match[3]}`;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const p = getKstParts(d);
  return `${p.month}.${String(p.day).padStart(2, '0')}`;
}

/** 혼주 성함 포맷 (WC-01 / DATA-11: deceased === true -> "故 OOO") */
export function formatParentName(parent: ParentData): string | null {
  if (!hasValue(parent.name)) return null;
  return parent.deceased ? `故 ${parent.name}` : parent.name;
}

/** basePath를 고려한 정적 에셋 URL 해석 */
export function resolveAssetUrl(src: string | null | undefined, baseUrl = import.meta.env.BASE_URL): string {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanSrc = src.startsWith('/') ? src.slice(1) : src;
  return `${normalizedBase}${cleanSrc}`;
}

/** 전화번호 다이얼 링크용 정제 */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^0-9+]/g, '')}`;
}

export function smsHref(phone: string): string {
  return `sms:${phone.replace(/[^0-9+]/g, '')}`;
}
