import { hasValue } from '../schema/wedding.schema';

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string };

export interface GuestbookItem {
  id: string;
  createdAt: string;
  name: string;
  message: string;
  optimistic?: boolean;
}

export interface GuestbookListResponse {
  items: GuestbookItem[];
  total: number;
  hasMore: boolean;
}

export interface RsvpPayload {
  side: 'groom' | 'bride';
  name: string;
  attend: 'Y' | 'N';
  headcount: number;
  meal: 'Y' | 'N' | '-';
  phone?: string;
  note?: string;
  honey?: string;
}

export interface AdminSummary {
  rsvpTotal: number;
  attendCount: number;
  absentCount: number;
  headTotal: number;
  headGroom: number;
  headBride: number;
  mealCount: number;
  guestbookCount: number;
}

export interface AdminListResponse {
  header: string[];
  rows: Array<Array<string | number | boolean>>;
}

export interface ApiTransport {
  get<T>(params: Record<string, string>): Promise<ApiResult<T>>;
  post<T>(payload: Record<string, unknown>): Promise<ApiResult<T>>;
}

let ENDPOINT = '';
let TOKEN = '';
let customTransport: ApiTransport | null = null;

export function initApi(endpoint: string | null | undefined, token: string | null | undefined): void {
  ENDPOINT = hasValue(endpoint) ? endpoint : '';
  TOKEN = hasValue(token) ? token : '';
}

export function setApiTransport(transport: ApiTransport | null): void {
  customTransport = transport;
}

export function isApiConfigured(): boolean {
  return customTransport !== null || ENDPOINT.length > 0;
}

export function getClientId(): string {
  const KEY = 'wedding_client_id';
  try {
    const existing = localStorage.getItem(KEY);
    if (existing) return existing;
    const next = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(KEY, next);
    return next;
  } catch {
    return 'anon';
  }
}

const COOLDOWN_KEY = 'wedding_gb_last_post';
export const GUESTBOOK_COOLDOWN_SEC = 30;

export function getGuestbookCooldownRemaining(now = Date.now()): number {
  try {
    const raw = localStorage.getItem(COOLDOWN_KEY);
    if (!raw) return 0;
    const elapsedSec = (now - Number(raw)) / 1000;
    return Math.max(0, Math.ceil(GUESTBOOK_COOLDOWN_SEC - elapsedSec));
  } catch {
    return 0;
  }
}

export function markGuestbookPosted(now = Date.now()): void {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(now));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGuestbookCooldown(): void {
  try {
    localStorage.removeItem(COOLDOWN_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Apps Script는 CORS preflight(OPTIONS)에 응답하지 않는다.
 * 반드시 Content-Type을 text/plain 으로 보내 simple request 로 만든다 (WED-SPEC-001 8.5).
 */
async function post<T>(payload: Record<string, unknown>): Promise<ApiResult<T>> {
  if (customTransport) {
    return customTransport.post<T>(payload);
  }
  if (!ENDPOINT) {
    return { ok: false, message: 'API 미설정' };
  }
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: TOKEN, clientId: getClientId(), ...payload }),
      redirect: 'follow',
    });
    return (await res.json()) as ApiResult<T>;
  } catch {
    return { ok: false, message: '네트워크 오류가 발생했습니다.' };
  }
}

async function get<T>(params: Record<string, string>): Promise<ApiResult<T>> {
  if (customTransport) {
    return customTransport.get<T>(params);
  }
  if (!ENDPOINT) {
    return { ok: false, message: 'API 미설정' };
  }
  const q = new URLSearchParams({ token: TOKEN, ...params });
  try {
    const res = await fetch(`${ENDPOINT}?${q.toString()}`, { redirect: 'follow' });
    return (await res.json()) as ApiResult<T>;
  } catch {
    return { ok: false, message: '네트워크 오류가 발생했습니다.' };
  }
}

/* ── 공개 API ── */
export const listGuestbook = (page = 1, size = 10) =>
  get<GuestbookListResponse>({
    action: 'guestbook.list',
    page: String(page),
    size: String(size),
  });

export const createGuestbook = (p: {
  name: string;
  message: string;
  password: string;
  honey?: string;
}) => post<{ id: string }>({ action: 'guestbook.create', ...p });

export const deleteGuestbook = (id: string, password: string) =>
  post<null>({ action: 'guestbook.delete', id, password });

export const submitRsvp = (p: RsvpPayload) =>
  post<null>({ action: 'rsvp.create', ...p });

/* ── 관리자 API (대시보드 전용 · adminToken 별도 입력) ── */
export const adminSummary = (adminToken: string) =>
  get<AdminSummary>({ action: 'admin.summary', adminToken });

export const adminList = (adminToken: string, type: 'rsvp' | 'guestbook') =>
  get<AdminListResponse>({ action: 'admin.list', adminToken, type });

export const adminHide = (adminToken: string, id: string, hidden: boolean) =>
  post<null>({ action: 'admin.hide', adminToken, id, hidden });

export const adminExportDriveHtml = (adminToken: string) =>
  post<{ fileName: string; fileUrl: string }>({ action: 'admin.exportDriveHtml', adminToken });
