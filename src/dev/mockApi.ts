import type { AdminSummary, ApiResult, ApiTransport } from '../lib/api';

const STORAGE_KEY = 'wedding_qa_mock_db_v1';
export const DEV_MOCK_PASSCODE = 'demo-admin';

const BANNED_WORDS = ['광고', 'http://', 'https://', 'www.', '카지노', '대출'];

interface StoredGuestbookRow {
  id: string;
  createdAt: string;
  name: string;
  message: string;
  pwHash: string;
  ipHash: string;
  status: 'visible' | 'hidden' | 'deleted';
  replied: boolean;
}

interface StoredRsvpRow {
  id: string;
  createdAt: string;
  side: 'groom' | 'bride';
  name: string;
  attend: 'Y' | 'N';
  headcount: number;
  meal: 'Y' | 'N' | '-';
  phone: string;
  note: string;
}

interface MockDb {
  guestbook: StoredGuestbookRow[];
  rsvp: StoredRsvpRow[];
}

function simpleHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}`;
}

function sanitize(value: unknown, max: number): string {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function formatNowKst(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

function seedDb(): MockDb {
  return {
    guestbook: [
      {
        id: 'gb_seed_01',
        createdAt: '2027-02-20 11:20',
        name: '민수',
        message: '결혼 진심으로 축하해요! 두 분 앞날에 행복한 일만 가득하길 바랍니다.',
        pwHash: simpleHash('1234'),
        ipHash: simpleHash('seed-1'),
        status: 'visible',
        replied: false,
      },
      {
        id: 'gb_seed_02',
        createdAt: '2027-02-21 15:05',
        name: '지은',
        message: '두 분 정말 잘 어울려요. 4월 25일 꼭 참석해서 축하해드릴게요!',
        pwHash: simpleHash('1234'),
        ipHash: simpleHash('seed-2'),
        status: 'visible',
        replied: false,
      },
      {
        id: 'gb_seed_03',
        createdAt: '2027-02-22 19:40',
        name: '현우',
        message: '봄날처럼 따뜻한 결혼생활 되세요! 미리 축하드립니다.',
        pwHash: simpleHash('1234'),
        ipHash: simpleHash('seed-3'),
        status: 'visible',
        replied: false,
      },
    ],
    rsvp: [
      {
        id: 'rsvp_seed_01',
        createdAt: '2027-02-18 10:15',
        side: 'groom',
        name: '김민수',
        attend: 'Y',
        headcount: 2,
        meal: 'Y',
        phone: '010-2222-3333',
        note: '축하합니다!',
      },
      {
        id: 'rsvp_seed_02',
        createdAt: '2027-02-19 14:30',
        side: 'bride',
        name: '이지은',
        attend: 'Y',
        headcount: 1,
        meal: 'Y',
        phone: '010-4444-5555',
        note: '',
      },
      {
        id: 'rsvp_seed_03',
        createdAt: '2027-02-20 09:05',
        side: 'groom',
        name: '박준호',
        attend: 'N',
        headcount: 1,
        meal: '-',
        phone: '',
        note: '해외 출장으로 아쉽게 불참합니다. 마음으로 축하드려요.',
      },
    ],
  };
}

function loadDb(): MockDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as MockDb;
  } catch {
    // Ignore storage read error
  }
  const seeded = seedDb();
  saveDb(seeded);
  return seeded;
}

function saveDb(db: MockDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage write error
  }
}

export function resetMockDb(): void {
  saveDb(seedDb());
}

/**
 * Apps Script(Code.gs)와 동일한 규약을 따르는 로컬 검증용 Mock Transport
 */
export function createMockTransport(): ApiTransport {
  const checkAdmin = (token: unknown) => token === DEV_MOCK_PASSCODE;

  return {
    async get<T>(params: Record<string, string>): Promise<ApiResult<T>> {
      const db = loadDb();
      const action = params.action;

      if (action === 'guestbook.list') {
        const page = Math.max(1, parseInt(params.page || '1', 10));
        const size = Math.min(50, parseInt(params.size || '10', 10));
        const visible = [...db.guestbook].filter((r) => r.status === 'visible').reverse();
        const slice = visible.slice((page - 1) * size, page * size);
        return {
          ok: true,
          data: {
            items: slice.map((r) => ({
              id: r.id,
              createdAt: r.createdAt,
              name: r.name,
              message: r.message,
            })),
            total: visible.length,
            hasMore: page * size < visible.length,
          } as unknown as T,
        };
      }

      if (action === 'admin.summary') {
        if (!checkAdmin(params.adminToken)) {
          return { ok: false, message: 'FORBIDDEN' };
        }
        const attending = db.rsvp.filter((r) => r.attend === 'Y');
        const sumHead = (rows: StoredRsvpRow[]) => rows.reduce((acc, r) => acc + r.headcount, 0);
        const summary: AdminSummary = {
          rsvpTotal: db.rsvp.length,
          attendCount: attending.length,
          absentCount: db.rsvp.filter((r) => r.attend === 'N').length,
          headTotal: sumHead(attending),
          headGroom: sumHead(attending.filter((r) => r.side === 'groom')),
          headBride: sumHead(attending.filter((r) => r.side === 'bride')),
          mealCount: sumHead(attending.filter((r) => r.meal === 'Y')),
          guestbookCount: db.guestbook.filter((g) => g.status === 'visible').length,
        };
        return { ok: true, data: summary as unknown as T };
      }

      if (action === 'admin.list') {
        if (!checkAdmin(params.adminToken)) {
          return { ok: false, message: 'FORBIDDEN' };
        }
        if (params.type === 'rsvp') {
          return {
            ok: true,
            data: {
              header: ['id', 'createdAt', 'side', 'name', 'attend', 'headcount', 'meal', 'phone', 'note'],
              rows: [...db.rsvp]
                .reverse()
                .map((r) => [r.id, r.createdAt, r.side, r.name, r.attend, r.headcount, r.meal, r.phone, r.note]),
            } as unknown as T,
          };
        }
        return {
          ok: true,
          data: {
            header: ['id', 'createdAt', 'name', 'message', 'status'],
            rows: [...db.guestbook]
              .filter((g) => g.status !== 'deleted')
              .reverse()
              .map((g) => [g.id, g.createdAt, g.name, g.message, g.status]),
          } as unknown as T,
        };
      }

      return { ok: false, message: 'UNKNOWN_ACTION' };
    },

    async post<T>(payload: Record<string, unknown>): Promise<ApiResult<T>> {
      const db = loadDb();
      const action = payload.action;

      if (action === 'guestbook.create') {
        if (payload.honey) {
          return { ok: true, data: { id: 'bot' } as unknown as T };
        }
        const name = sanitize(payload.name, 20);
        const message = sanitize(payload.message, 300);
        if (!name || !message) {
          return { ok: false, message: '이름과 메시지를 입력해 주세요.' };
        }
        if (BANNED_WORDS.some((w) => (name + message).toLowerCase().includes(w))) {
          return { ok: false, message: '등록할 수 없는 내용이 포함되어 있습니다.' };
        }
        const id = `gb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        db.guestbook.push({
          id,
          createdAt: formatNowKst(),
          name,
          message,
          pwHash: simpleHash(String(payload.password || '')),
          ipHash: simpleHash(String(payload.clientId || 'mock')),
          status: 'visible',
          replied: false,
        });
        saveDb(db);
        return { ok: true, data: { id } as unknown as T };
      }

      if (action === 'guestbook.delete') {
        const idx = db.guestbook.findIndex((r) => r.id === payload.id);
        if (idx < 0) return { ok: false, message: '존재하지 않는 글입니다.' };
        if (db.guestbook[idx].pwHash !== simpleHash(String(payload.password || ''))) {
          return { ok: false, message: '비밀번호가 일치하지 않습니다.' };
        }
        db.guestbook[idx].status = 'deleted';
        saveDb(db);
        return { ok: true, data: null as unknown as T };
      }

      if (action === 'rsvp.create') {
        if (payload.honey) return { ok: true, data: null as unknown as T };
        const name = sanitize(payload.name, 20);
        if (!name) return { ok: false, message: '성함을 입력해 주세요.' };
        const side = payload.side === 'groom' || payload.side === 'bride' ? payload.side : null;
        if (!side) return { ok: false, message: '구분을 선택해 주세요.' };
        const attend = payload.attend === 'Y' || payload.attend === 'N' ? payload.attend : null;
        if (!attend) return { ok: false, message: '참석 여부를 선택해 주세요.' };
        const headcount = Math.min(20, Math.max(1, Number(payload.headcount || 1)));
        const meal = payload.meal === 'Y' || payload.meal === 'N' ? payload.meal : '-';

        db.rsvp.push({
          id: `rsvp_${Date.now()}`,
          createdAt: formatNowKst(),
          side,
          name,
          attend,
          headcount,
          meal,
          phone: sanitize(payload.phone, 20),
          note: sanitize(payload.note, 200),
        });
        saveDb(db);
        return { ok: true, data: null as unknown as T };
      }

      if (action === 'admin.hide') {
        if (!checkAdmin(payload.adminToken)) {
          return { ok: false, message: 'FORBIDDEN' };
        }
        const row = db.guestbook.find((g) => g.id === payload.id);
        if (!row) return { ok: false, message: 'NOT_FOUND' };
        row.status = payload.hidden ? 'hidden' : 'visible';
        saveDb(db);
        return { ok: true, data: null as unknown as T };
      }

      if (action === 'admin.exportDriveHtml') {
        if (!checkAdmin(payload.adminToken)) {
          return { ok: false, message: 'FORBIDDEN' };
        }
        return {
          ok: true,
          data: {
            fileName: 'wedding-guestbook-archive.html',
            fileUrl: 'https://drive.google.com/drive/my-drive',
          } as unknown as T,
        };
      }

      return { ok: false, message: 'UNKNOWN_ACTION' };
    },
  };
}
