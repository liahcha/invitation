import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { adminSummary, setApiTransport } from '../../src/lib/api';
import { buildCsvWithBom } from '../../src/lib/csv';
import { createMockTransport, DEV_MOCK_PASSCODE, resetMockDb } from '../../src/dev/mockApi';
import { ToastProvider } from '../../src/hooks/useToast';
import { AdminDashboard } from '../../src/Admin';

describe('QA-ADMIN: 운영 대시보드 보안·집계·관리 (ADMIN-01 ~ ADMIN-08)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetMockDb();
    setApiTransport(createMockTransport());
  });

  it('ADMIN-03: 토큰 없이 admin.summary 호출 시 FORBIDDEN을 반환한다', async () => {
    const res = await adminSummary('');
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.message).toBe('FORBIDDEN');
    }
  });

  it('ADMIN-02: 잘못된 토큰 입력 시 403 에러를 표시하고 데이터를 일절 노출하지 않는다', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <AdminDashboard allowMock={true} defaultUseMock={true} />
      </ToastProvider>,
    );

    await user.type(screen.getByLabelText('관리자 토큰'), 'wrong-token');
    await user.click(screen.getByRole('button', { name: '대시보드 입장' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('관리자 토큰이 올바르지 않습니다');
    expect(screen.queryByText('총 응답')).not.toBeInTheDocument();
  });

  it('ADMIN-01, ADMIN-04, ADMIN-05, ADMIN-07, ADMIN-08: 정상 입장, 집계 확인, 검색, 숨김 토글, 로그아웃', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <AdminDashboard allowMock={true} defaultUseMock={true} />
      </ToastProvider>,
    );

    await user.type(screen.getByLabelText('관리자 토큰'), DEV_MOCK_PASSCODE);
    await user.click(screen.getByRole('button', { name: '대시보드 입장' }));

    // 집계 수치 확인 (시드 데이터: 총 응답 3, 참석 2, 불참 1, 총 인원 3, 신랑측 2, 신부측 1)
    expect(await screen.findByText('신랑측 2명')).toBeInTheDocument();
    expect(screen.getByText('신부측 1명')).toBeInTheDocument();

    // ADMIN-07: 이름 부분 검색
    await user.type(screen.getByPlaceholderText('이름 검색'), '지은');
    expect(screen.getByText('이지은')).toBeInTheDocument();
    expect(screen.queryByText('김민수')).not.toBeInTheDocument();

    // ADMIN-05: 방명록 숨김 토글
    await user.click(screen.getByRole('tab', { name: /방명록 관리/ }));
    const hideButtons = await screen.findAllByRole('button', { name: '숨김' });
    await user.click(hideButtons[0]);

    expect(await screen.findByText('숨김됨')).toBeInTheDocument();

    // ADMIN-08: sessionStorage 저장 및 로그아웃 시 토큰 소멸
    expect(sessionStorage.length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: '로그아웃' }));
    await waitFor(() => {
      expect(screen.getByText('운영 대시보드 로그인')).toBeInTheDocument();
    });
    expect(sessionStorage.length).toBe(0);
  });

  it('ADMIN-06: CSV 생성 시 UTF-8 BOM을 포함해 한글 깨짐을 방지한다', () => {
    const csv = buildCsvWithBom(['이름', '메모'], [['김민수', '축하, "감사"합니다']]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('이름,메모');
    expect(csv).toContain('김민수,"축하, ""감사""합니다"');
  });
});
