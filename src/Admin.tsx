import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  adminExportDriveHtml,
  adminHide,
  adminList,
  adminSummary,
  initApi,
  setApiTransport,
  type AdminListResponse,
  type AdminSummary,
} from './lib/api';
import { ddayLabel, getDday, parseCeremony } from './lib/format';
import { downloadCsv } from './lib/csv';
import { buildStandaloneArchiveHtml, downloadHtmlFile } from './lib/archiveHtml';
import { useWeddingData } from './hooks/useWeddingData';
import { ToastProvider, useToast } from './hooks/useToast';
import { Button } from './components/Button';
import { hasValue } from './schema/wedding.schema';
import { createMockTransport, DEV_MOCK_PASSCODE } from './dev/mockApi';
import styles from './Admin.module.css';

const SESSION_KEY = 'wedding_dashboard_session_key';

function isQaMode(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('qa') === '1';
}

export interface AdminDashboardProps {
  ceremonyIso?: string;
  durationMinutes?: number;
  coupleTitle?: string;
  venueName?: string;
  allowMock?: boolean;
  defaultUseMock?: boolean;
}

export function AdminDashboard({
  ceremonyIso = '2027-04-25T11:30:00+09:00',
  durationMinutes = 60,
  coupleTitle = '이태욱 ♥ 차승준 결혼합니다',
  venueName = '서울시립대 자작마루',
  allowMock = false,
  defaultUseMock = false,
}: AdminDashboardProps) {
  const { showToast } = useToast();
  const [useMock, setUseMock] = useState(allowMock && defaultUseMock);
  const [tokenInput, setTokenInput] = useState('');
  const [activeToken, setActiveToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });

  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [rsvpData, setRsvpData] = useState<AdminListResponse | null>(null);
  const [gbData, setGbData] = useState<AdminListResponse | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);

  const [tab, setTab] = useState<'rsvp' | 'guestbook'>('rsvp');
  const [search, setSearch] = useState('');
  const [attendFilter, setAttendFilter] = useState<'ALL' | 'Y' | 'N'>('ALL');
  const [sideFilter, setSideFilter] = useState<'ALL' | 'groom' | 'bride'>('ALL');

  useEffect(() => {
    if (allowMock && useMock) {
      setApiTransport(createMockTransport());
    } else if (allowMock) {
      setApiTransport(null);
    }
  }, [allowMock, useMock]);

  const loadAll = useCallback(
    async (token: string, silent = false) => {
      if (!silent) setLoading(true);
      setAuthError(null);

      const [sumRes, rsvpRes, gbRes] = await Promise.all([
        adminSummary(token),
        adminList(token, 'rsvp'),
        adminList(token, 'guestbook'),
      ]);

      if (!silent) setLoading(false);

      if (!sumRes.ok) {
        setSummary(null);
        setRsvpData(null);
        setGbData(null);
        setActiveToken(null);
        try {
          sessionStorage.removeItem(SESSION_KEY);
        } catch {
          // Ignore
        }
        setAuthError(
          sumRes.message === 'FORBIDDEN'
            ? '관리자 토큰이 올바르지 않습니다. (403)'
            : sumRes.message === 'API 미설정'
              ? 'Apps Script 웹앱 URL이 아직 wedding.json의 api.endpoint에 설정되지 않았습니다.'
              : sumRes.message,
        );
        return false;
      }

      setSummary(sumRes.data);
      if (rsvpRes.ok) setRsvpData(rsvpRes.data);
      if (gbRes.ok) setGbData(gbRes.data);
      setLastRefreshed(new Date().toLocaleTimeString('ko-KR', { hour12: false }));
      return true;
    },
    [],
  );

  useEffect(() => {
    if (!activeToken) return;
    void loadAll(activeToken);
    // 60초 자동 새로고침 (WED-SPEC-001 9.2)
    const interval = window.setInterval(() => {
      void loadAll(activeToken, true);
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [activeToken, loadAll]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setAuthError('관리자 토큰을 입력해 주세요.');
      return;
    }
    const ok = await loadAll(trimmed);
    if (ok) {
      setActiveToken(trimmed);
      try {
        sessionStorage.setItem(SESSION_KEY, trimmed);
      } catch {
        // Ignore
      }
      setTokenInput('');
    }
  };

  const handleLogout = () => {
    setActiveToken(null);
    setSummary(null);
    setRsvpData(null);
    setGbData(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleToggleHide = async (id: string, currentlyHidden: boolean) => {
    if (!activeToken) return;
    const res = await adminHide(activeToken, id, !currentlyHidden);
    if (!res.ok) {
      showToast(res.message, 'error');
      return;
    }
    showToast(!currentlyHidden ? '방명록 글을 숨김 처리했습니다.' : '방명록 글을 다시 공개했습니다.');
    void loadAll(activeToken, true);
  };

  const filteredRsvpRows = useMemo(() => {
    const rows = rsvpData?.rows ?? [];
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      const side = String(row[2] ?? '');
      const name = String(row[3] ?? '');
      const attend = String(row[4] ?? '');
      if (q && !name.toLowerCase().includes(q)) return false;
      if (attendFilter !== 'ALL' && attend !== attendFilter) return false;
      if (sideFilter !== 'ALL' && side !== sideFilter) return false;
      return true;
    });
  }, [attendFilter, rsvpData?.rows, search, sideFilter]);

  const handleDownloadCsv = () => {
    if (!rsvpData) return;
    downloadCsv('wedding-rsvp.csv', rsvpData.header, filteredRsvpRows);
    showToast('CSV 파일을 다운로드했습니다.');
  };

  const handleDownloadArchiveHtml = () => {
    if (!summary) return;
    const html = buildStandaloneArchiveHtml({
      coupleTitle,
      ceremonyLabel: ceremony.fullKo,
      venueName,
      driveFolderName: 'Wedding Invitation',
      summary,
      rsvpRows: rsvpData?.rows ?? [],
      guestbookRows: gbData?.rows ?? [],
    });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadHtmlFile(html, `wedding-guestbook-dashboard-${stamp}.html`);
    showToast('단일 HTML 아카이브를 저장했습니다. Google Drive "Wedding Invitation" 폴더에 보관해 보세요.');
  };

  const handleSaveToDrive = async () => {
    if (!activeToken) return;
    const res = await adminExportDriveHtml(activeToken);
    if (!res.ok) {
      showToast(res.message, 'error');
      return;
    }
    showToast(`Google Drive "Wedding Invitation" 폴더에 ${res.data.fileName} 파일을 저장했습니다.`);
  };

  const ceremony = parseCeremony(ceremonyIso, durationMinutes);
  const dday = getDday(ceremony.start);

  if (!activeToken || !summary) {
    return (
      <div className={styles.page}>
        <div className={styles.loginCard}>
          <p className={styles.kicker}>WEDDING DASHBOARD</p>
          <h1 className={styles.title}>운영 대시보드 로그인</h1>
          <p className={styles.desc}>
            신랑·신부 전용 페이지입니다. Apps Script에 설정한 관리자 토큰을 입력해 주세요.
          </p>

          {allowMock && (
            <div className={styles.mockBanner}>
              <label className={styles.mockToggle}>
                <input
                  type="checkbox"
                  checked={useMock}
                  onChange={(e) => setUseMock(e.target.checked)}
                />
                <span>로컬 QA Mock API 사용</span>
              </label>
              {useMock && (
                <p className={styles.mockHint}>
                  검증용 임시 토큰: <code>{DEV_MOCK_PASSCODE}</code>
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleLogin} className={styles.loginForm}>
            <label htmlFor="dashboard-token" className={styles.label}>
              관리자 토큰
            </label>
            <input
              id="dashboard-token"
              type="password"
              autoComplete="off"
              placeholder="관리자 토큰을 입력해 주세요"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              className={styles.input}
            />
            {authError && (
              <p className={styles.error} role="alert">
                {authError}
              </p>
            )}
            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              {loading ? '확인 중…' : '대시보드 입장'}
            </Button>
          </form>

          <p className={styles.sessionNote}>
            토큰은 브라우저 세션(sessionStorage)에만 저장되며 창을 닫으면 즉시 소멸합니다.
          </p>
        </div>
      </div>
    );
  }

  const totalHead = Math.max(1, summary.headGroom + summary.headBride);
  const groomPct = Math.round((summary.headGroom / totalHead) * 100);
  const bridePct = 100 - groomPct;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>WEDDING DASHBOARD</p>
            <h1 className={styles.headerTitle}>
              {ceremony.compactEn} · {ddayLabel(dday)}
            </h1>
            {lastRefreshed && (
              <p className={styles.refreshed}>마지막 갱신: {lastRefreshed} (60초 자동 갱신)</p>
            )}
          </div>
          <div className={styles.headerActions}>
            <Button variant="secondary" onClick={handleDownloadArchiveHtml}>
              HTML 아카이브 저장
            </Button>
            <Button variant="secondary" onClick={() => void handleSaveToDrive()}>
              Drive 폴더 백업
            </Button>
            <Button variant="secondary" onClick={() => void loadAll(activeToken)}>
              새로고침
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              로그아웃
            </Button>
          </div>
        </header>

        <section className={styles.driveBanner} aria-label="Google Drive 연동 정보">
          <span>
            📁 Google Drive 연동 폴더: <strong>Wedding Invitation</strong> (공유: <code>liah.cha@gmail.com</code>)
          </span>
        </section>

        <section className={styles.summaryGrid} aria-label="핵심 집계">
          <div className={styles.statCard}>
            <span className={styles.statLabel}>총 응답</span>
            <strong className={styles.statValue}>{summary.rsvpTotal}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>참석</span>
            <strong className={styles.statValue}>{summary.attendCount}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>불참</span>
            <strong className={styles.statValue}>{summary.absentCount}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>총 인원</span>
            <strong className={styles.statValue}>{summary.headTotal}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>식사 인원</span>
            <strong className={styles.statValue}>{summary.mealCount}</strong>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>방명록</span>
            <strong className={styles.statValue}>{summary.guestbookCount}</strong>
          </div>
        </section>

        <section className={styles.ratioCard} aria-label="신랑측 신부측 인원 비율">
          <div className={styles.ratioLabels}>
            <span>신랑측 {summary.headGroom}명</span>
            <span>신부측 {summary.headBride}명</span>
          </div>
          <div className={styles.ratioBar}>
            <div className={styles.ratioGroom} style={{ width: `${groomPct}%` }} />
            <div className={styles.ratioBride} style={{ width: `${bridePct}%` }} />
          </div>
        </section>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'rsvp'}
            className={`${styles.tab} ${tab === 'rsvp' ? styles.tabActive : ''}`}
            onClick={() => setTab('rsvp')}
          >
            RSVP 명단 ({rsvpData?.rows.length ?? 0})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'guestbook'}
            className={`${styles.tab} ${tab === 'guestbook' ? styles.tabActive : ''}`}
            onClick={() => setTab('guestbook')}
          >
            방명록 관리 ({gbData?.rows.length ?? 0})
          </button>
        </div>

        {tab === 'rsvp' ? (
          <section className={styles.panel} aria-label="RSVP 명단">
            <div className={styles.toolbar}>
              <label htmlFor="rsvp-search" className="sr-only">
                이름 검색
              </label>
              <input
                id="rsvp-search"
                type="search"
                placeholder="이름 검색"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
              <select
                aria-label="참석 여부 필터"
                value={attendFilter}
                onChange={(e) => setAttendFilter(e.target.value as 'ALL' | 'Y' | 'N')}
                className={styles.select}
              >
                <option value="ALL">참석 전체</option>
                <option value="Y">참석 (Y)</option>
                <option value="N">불참 (N)</option>
              </select>
              <select
                aria-label="측 구분 필터"
                value={sideFilter}
                onChange={(e) => setSideFilter(e.target.value as 'ALL' | 'groom' | 'bride')}
                className={styles.select}
              >
                <option value="ALL">양가 전체</option>
                <option value="groom">신랑측</option>
                <option value="bride">신부측</option>
              </select>
              <Button variant="secondary" onClick={handleDownloadCsv}>
                CSV 다운로드
              </Button>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>이름</th>
                    <th>구분</th>
                    <th>참석</th>
                    <th>인원</th>
                    <th>식사</th>
                    <th>연락처</th>
                    <th>메모</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRsvpRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className={styles.emptyCell}>
                        표시할 응답이 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredRsvpRows.map((row) => (
                      <tr key={String(row[0])}>
                        <td>{String(row[3] ?? '')}</td>
                        <td>{row[2] === 'groom' ? '신랑' : '신부'}</td>
                        <td>{String(row[4] ?? '')}</td>
                        <td>{String(row[5] ?? '')}</td>
                        <td>{String(row[6] ?? '-')}</td>
                        <td>{String(row[7] ?? '-')}</td>
                        <td>{String(row[8] ?? '')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className={styles.panel} aria-label="방명록 관리">
            <ul className={styles.gbList}>
              {(gbData?.rows ?? []).length === 0 ? (
                <li className={styles.emptyCell}>등록된 방명록이 없습니다.</li>
              ) : (
                (gbData?.rows ?? []).map((row) => {
                  const id = String(row[0]);
                  const createdAt = String(row[1] ?? '');
                  const writer = String(row[2] ?? '');
                  const msg = String(row[3] ?? '');
                  const status = String(row[row.length >= 7 ? 6 : 4] ?? 'visible');
                  const isHidden = status === 'hidden';

                  return (
                    <li
                      key={id}
                      className={`${styles.gbRow} ${isHidden ? styles.gbHidden : ''}`}
                    >
                      <div className={styles.gbMain}>
                        <div className={styles.gbMeta}>
                          <strong>{writer}</strong>
                          <span>{createdAt}</span>
                          {isHidden && <span className={styles.hiddenBadge}>숨김됨</span>}
                        </div>
                        <p className={styles.gbMsg}>{msg}</p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => void handleToggleHide(id, isHidden)}
                      >
                        {isHidden ? '공개' : '숨김'}
                      </Button>
                    </li>
                  );
                })
              )}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export function AdminApp() {
  const state = useWeddingData();
  const qa = isQaMode();

  if (state.status === 'ready') {
    initApi(state.data.api.endpoint, state.data.api.publicToken);
  }

  useEffect(() => {
    if (state.status === 'ready') {
      initApi(state.data.api.endpoint, state.data.api.publicToken);
    }
  }, [state]);

  const hasEndpoint = state.status === 'ready' && hasValue(state.data.api.endpoint);

  return (
    <ToastProvider>
      <AdminDashboard
        ceremonyIso={state.status === 'ready' ? state.data.ceremony.datetime : undefined}
        durationMinutes={state.status === 'ready' ? state.data.ceremony.durationMinutes : undefined}
        coupleTitle={state.status === 'ready' ? state.data.content.title : undefined}
        venueName={
          state.status === 'ready' && hasValue(state.data.ceremony.venue.name)
            ? state.data.ceremony.venue.name
            : undefined
        }
        allowMock={qa}
        defaultUseMock={qa && !hasEndpoint}
      />
    </ToastProvider>
  );
}

export default AdminApp;
