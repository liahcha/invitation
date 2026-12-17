import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { weddingSchema, type WeddingData } from '../../src/schema/wedding.schema';
import { MINIMAL_TBD_WEDDING, SAMPLE_FULL_WEDDING, SAMPLE_GALLERY } from '../../src/dev/fixtures';
import { ToastProvider } from '../../src/hooks/useToast';
import { InvitationView } from '../../src/InvitationView';

function renderInvitation(data: WeddingData, gallery = SAMPLE_GALLERY, mockApiActive = false) {
  return render(
    <ToastProvider>
      <InvitationView
        data={data}
        gallery={gallery}
        mockApiActive={mockApiActive}
        now={new Date('2027-02-20T12:00:00+09:00')}
      />
    </ToastProvider>,
  );
}

describe('QA-DATA: 데이터 구조 및 Graceful Degradation (DATA-01 ~ DATA-15)', () => {
  it('DATA-01 & DATA-15: 모든 선택 필드가 null/__TBD__ 상태여도 에러 없이 렌더링되고 미정 섹션을 자동 숨김한다', () => {
    renderInvitation(MINIMAL_TBD_WEDDING, [], false);

    // 히어로 플레이스홀더, 기본 일시, 초대문구, 공유하기는 정상 노출
    expect(screen.getByTestId('hero-placeholder')).toBeInTheDocument();
    expect(screen.getAllByText(/2027년 4월 25일 일요일 오전 11시 30분/).length).toBeGreaterThan(0);
    expect(screen.getByText('소중한 분들을 초대합니다')).toBeInTheDocument();

    // 미정 섹션들은 자동 숨김
    expect(screen.queryByTestId('parents-section')).not.toBeInTheDocument();
    expect(screen.queryByTestId('location-map')).not.toBeInTheDocument();
    expect(screen.queryByTestId('map-deeplinks')).not.toBeInTheDocument();
    expect(screen.queryByText('마음 전하실 곳')).not.toBeInTheDocument();
    expect(screen.queryByText('참석 의사 전달')).not.toBeInTheDocument();
    expect(screen.queryByText('축하의 마음을 남겨주세요')).not.toBeInTheDocument();
    expect(screen.queryByText('우리의 순간들')).not.toBeInTheDocument();
  });

  it('DATA-02: media.hero.src만 채워지면 히어로 이미지가 노출되고 나머지는 영향 없다', () => {
    const data: WeddingData = {
      ...MINIMAL_TBD_WEDDING,
      media: {
        ...MINIMAL_TBD_WEDDING.media,
        hero: { src: '/images/hero.webp', alt: '커플 메인 사진', focalPoint: 'center' },
      },
    };
    renderInvitation(data, [], false);

    const img = screen.getByAltText('커플 메인 사진');
    expect(img).toBeInTheDocument();
    expect(screen.queryByTestId('hero-placeholder')).not.toBeInTheDocument();
  });

  it('DATA-03: venue.coord 추가 시 지도 임베드와 딥링크 3종이 자동 등장한다', () => {
    renderInvitation(SAMPLE_FULL_WEDDING, [], false);
    expect(screen.getByTestId('location-map')).toBeInTheDocument();
    expect(screen.getByTestId('map-deeplinks')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: '네이버지도' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: '카카오맵' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: '티맵' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '구글맵' })).toBeInTheDocument();
  });

  it('DATA-04: venue.coord 없이 address만 있으면 지도 숨김, 주소 텍스트와 복사 버튼만 노출한다', () => {
    const data: WeddingData = {
      ...SAMPLE_FULL_WEDDING,
      ceremony: {
        ...SAMPLE_FULL_WEDDING.ceremony,
        venue: {
          ...SAMPLE_FULL_WEDDING.ceremony.venue,
          coord: { lat: null, lng: null },
          placeId: { naver: null, kakao: null },
          mapUrls: { naver: null, kakao: null, google: null },
          mapImage: null,
        },
        walkingGuide: undefined,
      },
    };
    renderInvitation(data, [], false);

    expect(screen.queryByTestId('location-map')).not.toBeInTheDocument();
    expect(screen.queryByTestId('map-deeplinks')).not.toBeInTheDocument();
    expect(screen.getByText(/서울특별시 동대문구 서울시립대로 163/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '주소 복사' })).toBeInTheDocument();
  });

  it('DATA-05: gallery.json에 사진 1장만 있어도 깨지지 않고 라이트박스가 동작한다', async () => {
    const user = userEvent.setup();
    renderInvitation(SAMPLE_FULL_WEDDING, [SAMPLE_GALLERY[0]], false);

    const thumbBtn = screen.getByRole('button', { name: /웨딩 샘플 사진 1.*크게 보기/ });
    expect(thumbBtn).toBeInTheDocument();
    await user.click(thumbBtn);

    expect(await screen.findByRole('dialog', { name: /갤러리 사진 1 \/ 1/ })).toBeInTheDocument();
  });

  it('DATA-07: datetime 변경 시 캘린더·요일·D-day가 전부 자동 갱신된다', () => {
    const data: WeddingData = {
      ...MINIMAL_TBD_WEDDING,
      ceremony: {
        ...MINIMAL_TBD_WEDDING.ceremony,
        datetime: '2027-05-08T13:30:00+09:00', // 2027-05-08은 토요일
      },
    };
    renderInvitation(data, [], false);

    expect(screen.getByText('2027년 5월')).toBeInTheDocument();
    expect(screen.getAllByText('2027년 5월 8일 토요일 오후 1시 30분').length).toBeGreaterThan(0);
    expect(screen.getByTestId('dday-label')).toHaveTextContent('결혼식까지 D-77');
  });

  it('DATA-08: datetime에 오프셋 누락 시 Zod 스키마 검증이 명확한 에러로 실패한다', () => {
    const invalid = {
      ...MINIMAL_TBD_WEDDING,
      ceremony: {
        ...MINIMAL_TBD_WEDDING.ceremony,
        datetime: '2027-03-13T15:00',
      },
    };
    const res = weddingSchema.safeParse(invalid);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0].path).toEqual(['ceremony', 'datetime']);
    }
  });

  it('DATA-09 & DATA-10: 계좌 일부 미입력 행은 숨기고 전부 미입력이면 섹션 전체를 숨긴다', async () => {
    const user = userEvent.setup();
    const partial: WeddingData = {
      ...MINIMAL_TBD_WEDDING,
      accounts: {
        enabled: true,
        notice: '계좌 안내',
        groomSide: [
          { role: '신랑', name: '김도현', bank: '카카오뱅크', number: null, kakaopayUrl: null },
          { role: '아버지', name: '김철수', bank: '국민은행', number: '123-456', kakaopayUrl: null },
        ],
        brideSide: [],
      },
    };
    renderInvitation(partial, [], false);

    await user.click(screen.getByRole('button', { name: /신랑측 계좌번호/ }));
    expect(screen.getByText('국민은행 123-456')).toBeInTheDocument();
    expect(screen.queryByText(/카카오뱅크/)).not.toBeInTheDocument();
  });

  it('DATA-11: 혼주 deceased가 true이면 성함 앞에 故가 자동 표기된다', () => {
    renderInvitation(SAMPLE_FULL_WEDDING, [], false);
    expect(screen.getByText(/故 차한복/)).toBeInTheDocument();
  });

  it('DATA-12: features.rsvp.enabled가 false이면 API가 활성 상태여도 RSVP 섹션이 숨겨진다', () => {
    const data: WeddingData = {
      ...SAMPLE_FULL_WEDDING,
      features: {
        ...SAMPLE_FULL_WEDDING.features,
        rsvp: { ...SAMPLE_FULL_WEDDING.features.rsvp, enabled: false },
      },
    };
    renderInvitation(data, [], true);
    expect(screen.queryByText('참석 의사 전달')).not.toBeInTheDocument();
    expect(screen.getByText('축하의 마음을 남겨주세요')).toBeInTheDocument();
  });
});
