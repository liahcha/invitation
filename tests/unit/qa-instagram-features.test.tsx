import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SAMPLE_FULL_WEDDING, SAMPLE_GALLERY } from '../../src/dev/fixtures';
import { ToastProvider } from '../../src/hooks/useToast';
import { AlbumView } from '../../src/Album';
import { InvitationView } from '../../src/InvitationView';
import { Gallery } from '../../src/sections/Gallery';
import { Hero } from '../../src/sections/Hero';
import { Invitation } from '../../src/sections/Invitation';
import { Location } from '../../src/sections/Location';
import { ScheduleCalendar } from '../../src/sections/ScheduleCalendar';
import { computeSectionVisibility } from '../../src/lib/visibility';
import { initApi, setApiTransport } from '../../src/lib/api';
import { mapLinks } from '../../src/lib/map';
import { buildStandaloneArchiveHtml } from '../../src/lib/archiveHtml';

describe('인스타그램 사진첩, 선택형 지도, 도보 길안내 및 Drive HTML 아카이브 검증', () => {
  it('신랑신부 사진첩(AlbumView)에서 5장의 사진과 피드/그리드 전환 및 좋아요가 동작한다', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <AlbumView data={SAMPLE_FULL_WEDDING} gallery={SAMPLE_GALLERY} />
      </ToastProvider>,
    );

    expect(screen.getByText('이태욱 ♥ 차승준 웨딩 사진첩')).toBeInTheDocument();
    expect(screen.getByText('@taewook.liah')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '축하인사 남기기' }).getAttribute('href')).toMatch(/#guestbook$/);
    expect(screen.queryByRole('link', { name: '참석 의사 전달' })).not.toBeInTheDocument();
    expect(screen.getByText('좋아요 128개')).toBeInTheDocument();

    const likeButtons = screen.getAllByRole('button', { name: '좋아요' });
    await user.click(likeButtons[0]);
    expect(screen.getByText('좋아요 129개')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /그리드 보기/ }));
    expect(screen.getByRole('button', { name: /웨딩 샘플 사진 5.*크게 보기/ })).toBeInTheDocument();
  });

  it('갤러리 사진첩 전체 보기 버튼에 불필요한 (인스타그램 피드) 문구가 없다', () => {
    render(
      <ToastProvider>
        <Gallery items={SAMPLE_GALLERY} />
      </ToastProvider>,
    );
    const link = screen.getByRole('link', { name: /신랑·신부 사진첩 전체 보기/ });
    expect(link).toHaveTextContent('신랑·신부 사진첩 전체 보기 →');
    expect(link).not.toHaveTextContent('인스타그램 피드');
  });

  it('지도 보기에서 네이버지도/카카오맵 기본 앱을 선택하고 사용자 지정 URL을 사용한다', async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const links = mapLinks(
      '서울시립대 자작마루',
      { lat: 37.583866, lng: 127.058777 },
      undefined,
      SAMPLE_FULL_WEDDING.ceremony.venue.mapUrls,
    );
    expect(links.naver.web).toContain('https://map.naver.com/p/search/');
    expect(links.google.web).toContain('https://www.google.com/maps/search/?api=1&query=');
    expect(links.tmap.web).toBe('https://www.tmap.co.kr/');
    expect(links.kakao.web).toContain('https://map.kakao.com/link/map/');

    const visibility = computeSectionVisibility(SAMPLE_FULL_WEDDING, SAMPLE_GALLERY);
    render(
      <ToastProvider>
        <Location data={SAMPLE_FULL_WEDDING} visibility={visibility} />
      </ToastProvider>,
    );

    // 예식장 전화번호 미노출 확인
    expect(screen.queryByRole('link', { name: /예식장 전화/ })).not.toBeInTheDocument();

    // 기본 선택 네이버지도 -> 클릭 시 네이버지도 URL 열림
    await user.click(screen.getByRole('button', { name: /지도 보기 \(네이버지도 열기\)/ }));
    expect(openSpy).toHaveBeenCalledWith(links.naver.web, '_blank', 'noopener,noreferrer');

    // 사용자가 카카오맵으로 전환
    const prefButtons = screen.getAllByRole('button', { name: '카카오맵' });
    await user.click(prefButtons[0]);
    expect(screen.getByRole('button', { name: /지도 보기 \(카카오맵 열기\)/ })).toBeInTheDocument();

    // 도보 길안내 단계 표시 확인
    expect(screen.getByTestId('walking-guide')).toBeInTheDocument();
    expect(screen.getByText('청량리역 4·5번 출구')).toBeInTheDocument();

    openSpy.mockRestore();
  });

  it('스토리 하이라이트의 자세히보기/축하인사 남기러가기 버튼이 해당 섹션으로 스크롤한다', async () => {
    const user = userEvent.setup();
    const scrollSpy = vi.fn();
    const dataWithStories = {
      ...SAMPLE_FULL_WEDDING,
      content: {
        ...SAMPLE_FULL_WEDDING.content,
        storyHighlights: [
          {
            id: 'story-guestbook',
            label: '축하인사',
            emoji: '💬',
            title: '따뜻한 한마디',
            caption: '방명록에 축하를 남겨주세요.',
            targetSection: '#guestbook',
          },
        ],
      },
    };

    render(
      <ToastProvider>
        <Hero data={dataWithStories} hasGallery={true} />
        <section id="guestbook" ref={(el) => { if (el) el.scrollIntoView = scrollSpy; }}>
          방명록 영역
        </section>
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: /축하인사/ }));
    const cta = await screen.findByRole('button', { name: /축하인사 남기러 가기 \(방명록\)/ });
    await user.click(cta);

    await new Promise((r) => setTimeout(r, 80));
    expect(scrollSpy).toHaveBeenCalled();
  });

  it('초기 마운트 시 initApi 선행 초기화로 방명록이 API 미설정 없이 즉시 목록을 불러온다', async () => {
    setApiTransport(null);
    initApi('', '');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        data: {
          items: [
            { id: 'gb_live_1', createdAt: '2026-12-10 15:00', name: '초기하객', message: '첫 접속 자동 로드 확인!' },
          ],
          total: 1,
          hasMore: false,
        },
      }),
    } as Response);

    const liveData = {
      ...SAMPLE_FULL_WEDDING,
      api: {
        endpoint: 'https://script.google.com/macros/s/test-live/exec',
        publicToken: 'pub-token',
      },
    };

    render(
      <ToastProvider>
        <InvitationView data={liveData} gallery={SAMPLE_GALLERY} mockApiActive={false} />
      </ToastProvider>,
    );

    expect(await screen.findByText('첫 접속 자동 로드 확인!')).toBeInTheDocument();
    expect(screen.queryByText('API 미설정')).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalled();

    fetchSpy.mockRestore();
  });

  it('연락하기 모달에 전화와 문자 버튼이 신랑·신부 번호로 표시되고 구글캘린더는 1시간(3~4시)으로 설정된다', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Invitation data={SAMPLE_FULL_WEDDING} showParents={true} showContacts={true} />
        <ScheduleCalendar data={SAMPLE_FULL_WEDDING} showDday={true} />
      </ToastProvider>,
    );

    // 구글 캘린더 2027-04-25 11:30~12:30 KST (= UTC 02:30~03:30) 확인
    const gcalLink = screen.getByRole('link', { name: '구글 캘린더 추가' });
    expect(gcalLink.getAttribute('href')).toContain('20270425T023000Z%2F20270425T033000Z');

    // 신랑 부모님 성함(이윤섭 · 강점옥) 반영 확인
    expect(screen.getByText(/이윤섭 · 강점옥/)).toBeInTheDocument();

    // 연락하기 모달 확인 (전화 / 문자)
    await user.click(screen.getByRole('button', { name: /연락하기/ }));
    expect(screen.getByRole('link', { name: '신랑 이태욱 전화 걸기' })).toHaveAttribute('href', 'tel:01047169459');
    expect(screen.getByRole('link', { name: '신랑 이태욱 문자 보내기' })).toHaveAttribute('href', 'sms:01047169459');
    expect(screen.getByRole('link', { name: '신부 차승준 전화 걸기' })).toHaveAttribute('href', 'tel:01047160800');
    expect(screen.getByRole('link', { name: '신부 차승준 문자 보내기' })).toHaveAttribute('href', 'sms:01047160800');
  });

  it('Google Drive 보관용 단일 HTML 아카이브가 XSS를 이스케이프하고 Wedding Invitation 폴더명을 포함한다', () => {
    const html = buildStandaloneArchiveHtml({
      coupleTitle: '이태욱 ♥ 차승준',
      ceremonyLabel: '2027년 3월 13일 토요일 오후 3시',
      venueName: '남산한남웨딩가든',
      driveFolderName: 'Wedding Invitation',
      summary: {
        rsvpTotal: 1,
        attendCount: 1,
        absentCount: 0,
        headTotal: 2,
        headGroom: 2,
        headBride: 0,
        mealCount: 2,
        guestbookCount: 1,
      },
      rsvpRows: [['r1', '2027-02-20', 'groom', '김철수', 'Y', 2, 'Y', '', '']],
      guestbookRows: [['g1', '2027-02-20', '<script>x</script>', '축하해요', 'visible']],
    });

    expect(html).toContain('Wedding Invitation');
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');
  });
});
