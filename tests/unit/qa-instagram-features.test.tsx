import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SAMPLE_FULL_WEDDING, SAMPLE_GALLERY } from '../../src/dev/fixtures';
import { ToastProvider } from '../../src/hooks/useToast';
import { AlbumView } from '../../src/Album';
import { Gallery } from '../../src/sections/Gallery';
import { Location } from '../../src/sections/Location';
import { computeSectionVisibility } from '../../src/lib/visibility';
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
      '남산한남웨딩가든',
      { lat: 37.5418, lng: 126.9978 },
      undefined,
      SAMPLE_FULL_WEDDING.ceremony.venue.mapUrls,
    );
    expect(links.naver.web).toBe('https://naver.me/FAPXf05C');
    expect(links.google.web).toBe('https://maps.app.goo.gl/fQcJa73JU5hEMrZj9');

    const visibility = computeSectionVisibility(SAMPLE_FULL_WEDDING, SAMPLE_GALLERY);
    render(
      <ToastProvider>
        <Location data={SAMPLE_FULL_WEDDING} visibility={visibility} />
      </ToastProvider>,
    );

    // 기본 선택 네이버지도 -> 클릭 시 https://naver.me/FAPXf05C 열림
    await user.click(screen.getByRole('button', { name: /지도 보기 \(네이버지도 열기\)/ }));
    expect(openSpy).toHaveBeenCalledWith('https://naver.me/FAPXf05C', '_blank', 'noopener,noreferrer');

    // 사용자가 카카오맵으로 전환
    const prefButtons = screen.getAllByRole('button', { name: '카카오맵' });
    await user.click(prefButtons[0]);
    expect(screen.getByRole('button', { name: /지도 보기 \(카카오맵 열기\)/ })).toBeInTheDocument();

    // 도보 길안내 단계 표시 확인
    expect(screen.getByTestId('walking-guide')).toBeInTheDocument();
    expect(screen.getByText('한강진역 2번 출구')).toBeInTheDocument();

    openSpy.mockRestore();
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
