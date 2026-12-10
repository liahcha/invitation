import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ddayLabel, getDday, parseCeremony } from '../../src/lib/format';
import { buildIcs, googleCalendarUrl } from '../../src/lib/calendar';
import { isKakaoTalkInApp, mapLinks, openMap } from '../../src/lib/map';
import {
  clearGuestbookCooldown,
  createGuestbook,
  listGuestbook,
  setApiTransport,
} from '../../src/lib/api';
import { createMockTransport, resetMockDb } from '../../src/dev/mockApi';
import { SAMPLE_FULL_WEDDING } from '../../src/dev/fixtures';
import { ToastProvider } from '../../src/hooks/useToast';
import { Rsvp } from '../../src/sections/Rsvp';
import { Guestbook } from '../../src/sections/Guestbook';

describe('QA-FUNC / QA-COMPAT: 날짜, 캘린더, 지도 딥링크', () => {
  it('CONT-02: 2027-03-13 15:00 KST가 정확히 토요일 오후 3시로 계산된다', () => {
    const c = parseCeremony('2027-03-13T15:00:00+09:00', 120);
    expect(c.weekdayKo).toBe('토');
    expect(c.fullKo).toBe('2027년 3월 13일 토요일 오후 3시');
    expect(c.compactEn).toBe('2027. 03. 13. SAT 3PM');
  });

  it('FUNC-25: D-day가 예식 전/당일/이후 모두 정확히 표시된다', () => {
    const target = new Date('2027-03-13T15:00:00+09:00');
    expect(ddayLabel(getDday(target, new Date('2027-03-10T09:00:00+09:00')))).toBe('결혼식까지 D-3');
    expect(ddayLabel(getDday(target, new Date('2027-03-13T08:00:00+09:00')))).toBe('오늘은 결혼식 날입니다');
    expect(ddayLabel(getDday(target, new Date('2027-03-16T10:00:00+09:00')))).toBe('결혼한 지 3일');
  });

  it('FUNC-02 & FUNC-03: 구글 캘린더 URL과 ICS에 UTC 06:00~08:00 및 VALARM이 반영된다', () => {
    const start = new Date('2027-03-13T15:00:00+09:00');
    const end = new Date('2027-03-13T17:00:00+09:00');
    const params = {
      title: '결혼식',
      start,
      end,
      location: '남산한남웨딩가든',
      url: 'https://liahcha.github.io/invitation/',
    };

    const gcal = googleCalendarUrl(params);
    expect(gcal).toContain('20270313T060000Z%2F20270313T080000Z');
    expect(gcal).toContain('ctz=Asia%2FSeoul');

    const ics = buildIcs(params);
    expect(ics).toContain('DTSTART:20270313T060000Z');
    expect(ics).toContain('DTEND:20270313T080000Z');
    expect(ics).toContain('TRIGGER:-P1D');
    expect(ics).toContain('TRIGGER:-PT2H');
  });

  it('COMPAT-03: 카카오톡 인앱 UA에서는 지도 딥링크 대신 웹 지도 URL을 우선 연다', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const links = mapLinks('남산한남웨딩가든', { lat: 37.5384, lng: 127.0019 });

    expect(isKakaoTalkInApp('Mozilla/5.0 KAKAOTALK 10.5')).toBe(true);
    const mode = openMap(links.kakao.app, links.kakao.web, 'Mozilla/5.0 KAKAOTALK 10.5');

    expect(mode).toBe('web');
    expect(openSpy).toHaveBeenCalledWith(links.kakao.web, '_blank', 'noopener,noreferrer');
    openSpy.mockRestore();
  });
});

describe('QA-FUNC & QA-SEC: RSVP 및 방명록 통합 검증', () => {
  beforeEach(() => {
    localStorage.clear();
    clearGuestbookCooldown();
    resetMockDb();
    setApiTransport(createMockTransport());
  });

  it('FUNC-13 & FUNC-14: RSVP 필수값 누락 시 인라인 에러, 정상 제출 시 완료 메시지 노출', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Rsvp data={SAMPLE_FULL_WEDDING} visible={true} />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: '참석 의사 전달하기' }));
    expect(screen.getByRole('alert')).toHaveTextContent('성함을 입력해 주세요.');

    await user.type(screen.getByLabelText(/성함/), '홍길동');
    await user.click(screen.getByRole('button', { name: '참석 의사 전달하기' }));

    expect(await screen.findByTestId('rsvp-success')).toBeInTheDocument();
  });

  it('FUNC-26: RSVP 네트워크 오류 시 사용자가 입력한 값을 보존한다', async () => {
    const user = userEvent.setup();
    setApiTransport({
      get: async () => ({ ok: false, message: '네트워크 오류가 발생했습니다.' }),
      post: async () => ({ ok: false, message: '네트워크 오류가 발생했습니다.' }),
    });

    render(
      <ToastProvider>
        <Rsvp data={SAMPLE_FULL_WEDDING} visible={true} />
      </ToastProvider>,
    );

    const nameInput = screen.getByLabelText(/성함/);
    await user.type(nameInput, '김유지');
    await user.click(screen.getByRole('button', { name: '참석 의사 전달하기' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('네트워크 오류가 발생했습니다.');
    expect(nameInput).toHaveValue('김유지');
  });

  it('FUNC-16 ~ FUNC-22: 방명록 작성, 쿨다운, 비밀번호 삭제(불일치/일치) 검증', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Guestbook data={SAMPLE_FULL_WEDDING} visible={true} />
      </ToastProvider>,
    );

    // 시드 목록 로드 확인
    expect(await screen.findByText('민수')).toBeInTheDocument();

    // 빈 값 제출 차단 (FUNC-18)
    await user.click(screen.getByRole('button', { name: '작성하기' }));
    expect(screen.getByRole('alert')).toHaveTextContent('이름과 축하 메시지를 모두 입력해 주세요.');

    // 정상 작성 (FUNC-16)
    await user.type(screen.getByLabelText('이름'), '테스터');
    await user.type(screen.getByLabelText('비밀번호 (4자리)'), '4321');
    await user.type(screen.getByLabelText('축하 메시지'), '결혼 축하드립니다!');
    await user.click(screen.getByRole('button', { name: '작성하기' }));

    expect(await screen.findByText('결혼 축하드립니다!')).toBeInTheDocument();

    // 쿨다운 버튼 비활성 확인 (FUNC-22)
    expect(screen.getByRole('button', { name: /초 후 다시 작성 가능/ })).toBeDisabled();

    // 삭제 모달: 비밀번호 불일치 (FUNC-20) -> 일치 (FUNC-19)
    await user.click(screen.getByRole('button', { name: '테스터님의 방명록 삭제' }));
    await user.type(screen.getByPlaceholderText('비밀번호'), '9999');
    await user.click(screen.getByRole('button', { name: '삭제하기' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('비밀번호가 일치하지 않습니다.');

    await user.clear(screen.getByPlaceholderText('비밀번호'));
    await user.type(screen.getByPlaceholderText('비밀번호'), '4321');
    await user.click(screen.getByRole('button', { name: '삭제하기' }));

    await waitFor(() => {
      expect(screen.queryByText('결혼 축하드립니다!')).not.toBeInTheDocument();
    });
  });

  it('SEC-01, SEC-02, SEC-04, SEC-06: XSS 태그 제거, 해시 미노출, 허니팟 위장 성공, 금칙어 차단', async () => {
    // SEC-01: XSS 태그 제거
    const xssRes = await createGuestbook({
      name: '<b>공격자</b>',
      message: '<script>alert(1)</script>축하해요',
      password: '1234',
    });
    expect(xssRes.ok).toBe(true);

    // SEC-02: 목록 응답에 pwHash, ipHash 미포함
    const listRes = await listGuestbook(1, 10);
    expect(listRes.ok).toBe(true);
    if (listRes.ok) {
      const latest = listRes.data.items[0];
      expect(latest.name).toBe('공격자');
      expect(latest.message).toBe('alert(1)축하해요');
      expect('pwHash' in latest).toBe(false);
      expect('ipHash' in latest).toBe(false);
    }

    // SEC-04: 허니팟 채우면 ok 응답이지만 실제 기록되지 않음
    const beforeCount = listRes.ok ? listRes.data.total : 0;
    const botRes = await createGuestbook({
      name: '스팸봇',
      message: '봇 메시지',
      password: '1234',
      honey: 'https://bot.example',
    });
    expect(botRes.ok).toBe(true);
    const afterList = await listGuestbook(1, 10);
    expect(afterList.ok && afterList.data.total).toBe(beforeCount);

    // SEC-06: 금칙어 차단
    const bannedRes = await createGuestbook({
      name: '홍보',
      message: 'https://spam.example 클릭',
      password: '1234',
    });
    expect(bannedRes.ok).toBe(false);
  });
});
