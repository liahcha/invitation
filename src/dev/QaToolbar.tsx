import { useState } from 'react';
import type { SectionVisibility } from '../lib/visibility';
import { clearGuestbookCooldown } from '../lib/api';
import type { FixturePresetId } from './fixtures';
import { DEV_MOCK_PASSCODE, resetMockDb } from './mockApi';
import styles from './QaToolbar.module.css';

interface QaToolbarProps {
  preset: FixturePresetId;
  onPresetChange: (preset: FixturePresetId) => void;
  mockApiEnabled: boolean;
  onToggleMockApi: (enabled: boolean) => void;
  visibility: SectionVisibility;
}

const PRESETS: Array<{ id: FixturePresetId; label: string }> = [
  { id: 'actual', label: '실제 JSON' },
  { id: 'sample-full', label: '샘플 전체' },
  { id: 'address-only', label: '주소만 (DATA-04)' },
  { id: 'minimal-tbd', label: '미정값 (DATA-01)' },
];

export default function QaToolbar({
  preset,
  onPresetChange,
  mockApiEnabled,
  onToggleMockApi,
  visibility,
}: QaToolbarProps) {
  const [open, setOpen] = useState(false);

  const checks: Array<[string, boolean]> = [
    ['히어로 사진', visibility.heroPhoto],
    ['혼주 정보', visibility.parentsInfo],
    ['연락처', visibility.contactButtons],
    ['캘린더', visibility.calendar],
    ['갤러리', visibility.gallery],
    ['지도', visibility.mapEmbed],
    ['계좌', visibility.accounts],
    ['RSVP', visibility.rsvp],
    ['방명록', visibility.guestbook],
    ['카카오공유', visibility.kakaoShare],
  ];

  const base = import.meta.env.BASE_URL;
  const adminUrl = `${base}admin.html?qa=1`;

  return (
    <div className={styles.wrapper} data-testid="qa-toolbar">
      <button
        type="button"
        className={styles.fab}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {open ? 'QA 닫기 ✕' : `QA 검증 (${preset})`}
      </button>

      {open && (
        <aside className={styles.drawer} aria-label="개발 및 QA 검증 도구">
          <div className={styles.header}>
            <strong>WED-SPEC-001 QA 검증 패널</strong>
            <span className={styles.badge}>DEV / ?qa=1</span>
          </div>

          <div className={styles.block}>
            <div className={styles.label}>데이터 프리셋 전환 (코드 수정 없이 상태 검증)</div>
            <div className={styles.btnGrid}>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`${styles.chip} ${preset === p.id ? styles.chipActive : ''}`}
                  onClick={() => onPresetChange(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.block}>
            <div className={styles.label}>로컬 Mock API (Apps Script 없이 RSVP/방명록/관리자 검증)</div>
            <div className={styles.row}>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={mockApiEnabled}
                  onChange={(e) => onToggleMockApi(e.target.checked)}
                />
                <span>Mock API 활성화</span>
              </label>
              <button
                type="button"
                className={styles.smallBtn}
                onClick={() => {
                  resetMockDb();
                  clearGuestbookCooldown();
                  window.location.reload();
                }}
              >
                시드 초기화
              </button>
            </div>
            {mockApiEnabled && (
              <p className={styles.hint}>
                대시보드 검증용 임시 암호: <code>{DEV_MOCK_PASSCODE}</code> · 방명록 샘플 비밀번호: <code>1234</code>
              </p>
            )}
          </div>

          <div className={styles.block}>
            <div className={styles.label}>7.4 섹션 렌더링 상태 (Graceful Degradation)</div>
            <div className={styles.matrix}>
              {checks.map(([name, shown]) => (
                <span key={name} className={shown ? styles.tagOn : styles.tagOff}>
                  {shown ? '●' : '○'} {name}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.footer}>
            <a href={adminUrl} className={styles.adminLink}>
              운영 대시보드 (/admin) 열기 →
            </a>
          </div>
        </aside>
      )}
    </div>
  );
}
