import type { GalleryItem, WeddingData } from '../schema/wedding.schema';

export type FixturePresetId = 'actual' | 'sample-full' | 'address-only' | 'minimal-tbd';

function makeEditorialSvg(label: string, sub: string, bg: string, accent: string, ratio: '4:5' | '1:1'): string {
  const width = 800;
  const height = ratio === '4:5' ? 1000 : 800;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="100%" height="100%" fill="${bg}"/>
    <rect x="36" y="36" width="${width - 72}" height="${height - 72}" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5"/>
    <circle cx="${width / 2}" cy="${height * 0.44}" r="${Math.min(width, height) * 0.2}" fill="${accent}" fill-opacity="0.14"/>
    <text x="50%" y="${height * 0.45}" text-anchor="middle" font-family="Georgia, serif" font-size="36" fill="#2E2A26" letter-spacing="6">${label}</text>
    <text x="50%" y="${height * 0.51}" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#6B635A" letter-spacing="2">${sub}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_GALLERY: GalleryItem[] = [
  { id: 's01', src: makeEditorialSvg('SPRING', 'Sample Photo 01', '#EFE8DF', '#8A7B6C', '1:1'), thumb: makeEditorialSvg('01', 'Garden', '#EFE8DF', '#8A7B6C', '1:1'), alt: '웨딩 샘플 사진 1 - 야외 정원', caption: '봄 햇살 아래 함께 걸었던 날', location: '서울시립대 자작마루', takenAt: '2026. 10', likes: 128, width: 800, height: 800, order: 1 },
  { id: 's02', src: makeEditorialSvg('PROMISE', 'Sample Photo 02', '#E9E1D6', '#7A6B5C', '1:1'), thumb: makeEditorialSvg('02', 'Portrait', '#E9E1D6', '#7A6B5C', '1:1'), alt: '웨딩 샘플 사진 2 - 인물 클로즈업', caption: '평생의 약속을 담은 반지', location: '서울', takenAt: '2026. 10', likes: 96, width: 800, height: 800, order: 2 },
  { id: 's03', src: makeEditorialSvg('TOGETHER', 'Sample Photo 03', '#F3EDE5', '#8A7B6C', '1:1'), thumb: makeEditorialSvg('03', 'Walk', '#F3EDE5', '#8A7B6C', '1:1'), alt: '웨딩 샘플 사진 3 - 산책', caption: '푸른 숲속 정원에서 만나요', location: '서울시립대로 163', takenAt: '2026. 11', likes: 114, width: 800, height: 800, order: 3 },
  { id: 's04', src: makeEditorialSvg('APRIL 25', 'Sample Photo 04', '#EAE3D9', '#6B635A', '1:1'), thumb: makeEditorialSvg('04', 'Bouquet', '#EAE3D9', '#6B635A', '1:1'), alt: '웨딩 샘플 사진 4 - 부케', caption: '가장 설레는 순간', location: '스튜디오', takenAt: '2026. 11', likes: 142, width: 800, height: 800, order: 4 },
  { id: 's05', src: makeEditorialSvg('FOREVER', 'Sample Photo 05', '#F1EAE1', '#8A7B6C', '1:1'), thumb: makeEditorialSvg('05', 'Light', '#F1EAE1', '#8A7B6C', '1:1'), alt: '웨딩 샘플 사진 5 - 꽃잎', caption: '4월 25일 오전 11시 30분에 만나요', location: '서울시립대 자작마루', takenAt: '2026. 12', likes: 165, width: 800, height: 800, order: 5 },
];

export const SAMPLE_FULL_WEDDING: WeddingData = {
  meta: {
    version: '1.2',
    lastUpdated: '2026-12-14',
    isDraft: false,
  },
  couple: {
    groom: {
      name: '이태욱',
      nameEn: 'TAEWOOK LEE',
      order: '차남',
      phone: '010-4716-9459',
      bio: '따뜻한 커피와 산책을 좋아하는 다정한 신랑',
      father: { name: '이윤섭', phone: '010-4716-9459', deceased: false },
      mother: { name: '강점옥', phone: '010-4716-9459', deceased: false },
    },
    bride: {
      name: '차승준',
      nameEn: 'SEUNGJUN CHA',
      order: '차녀',
      phone: '010-4716-0800',
      bio: '계절의 순간을 사진으로 담는 밝은 신부',
      father: { name: '차한복', phone: null, deceased: true },
      mother: { name: '강영숙', phone: '010-4716-0800', deceased: false },
    },
  },
  ceremony: {
    datetime: '2027-04-25T11:30:00+09:00',
    durationMinutes: 60,
    venue: {
      name: '서울시립대 자작마루',
      hall: '캠퍼스 내 붉은 벽돌 예식홀',
      address: '서울특별시 동대문구 서울시립대로 163 (전농동)',
      addressDetail: '서울시립대학교 캠퍼스 내 법학관 맞은편',
      phone: null,
      coord: { lat: 37.583866, lng: 127.058777 },
      placeId: { naver: null, kakao: null },
      mapUrls: {
        naver: 'https://map.naver.com/p/search/%EC%84%9C%EC%9A%B8%EC%8B%9C%EB%A6%BD%EB%8C%80%ED%95%99%EA%B5%90%20%EC%9E%90%EC%9E%91%EB%A7%88%EB%A3%A8',
        kakao: null,
        google: 'https://www.google.com/maps/search/?api=1&query=%EC%84%9C%EC%9A%B8%EC%8B%9C%EB%A6%BD%EB%8C%80%ED%95%99%EA%B5%90%20%EC%9E%90%EC%9E%91%EB%A7%88%EB%A3%A8',
      },
      mapImage: null,
    },
    transport: {
      subway: '1호선·경의중앙선 청량리역 4·5번 출구 → 버스 환승 후 정문 도보 10분',
      bus: '간선 121·420·720 / 지선 2230·3216·3220 (서울시립대학교앞 하차)',
      parking: '교내 부설주차장 여유(970여 대) · 최초 15분 무료',
      shuttle: null,
      carNavi: '내비게이션에 "서울시립대학교 자작마루" 또는 "서울시립대로 163" 검색',
    },
    walkingGuide: {
      image: null,
      summary: '청량리역 4·5번 출구에서 버스로 정문 이동 후 캠퍼스 안쪽 법학관 맞은편으로 오시면 됩니다.',
      steps: [
        { step: 1, badge: '1호선·경의', title: '청량리역 4·5번 출구', detail: '롯데백화점 앞 버스 환승센터 이동', duration: '2분' },
        { step: 2, badge: '버스 환승', title: "'서울시립대학교앞' 하차", detail: '121·420·720 / 2230·3216·3220번 탑승', duration: '5분' },
        { step: 3, badge: '캠퍼스 도보', title: '자작마루 (법학관 맞은편)', detail: '정문에서 캠퍼스 안쪽 도보 10분', duration: '10분' },
      ],
      altRouteTitle: '회기역 도보',
      altRouteDetail: '1호선·경의중앙 회기역 2번 출구 → 후문/쪽문 경유 도보 약 15분',
      tip: '구두·어르신은 청량리역/회기역에서 택시(약 5분) 이용을 추천드립니다.',
    },
    meal: '예식 후 연회 공간에서 뷔페 식사가 준비되어 있습니다.',
  },
  content: {
    title: '이태욱 ♥ 차승준 결혼합니다',
    greetingTitle: '봄날의 정원으로 초대합니다',
    greeting:
      '서로의 계절이 되어주며 쌓아온 시간들,\n이제 같은 방향을 바라보며\n함께 걸어가려 합니다.\n\n저희 두 사람이 사랑으로 하나 되는 날,\n귀한 걸음 하시어 축복해 주시면\n더없는 기쁨으로 간직하겠습니다.',
    heroCaption: 'SPRING GARDEN WEDDING',
    instagramHandle: 'taewook.liah',
    instagramBio: '2027. 04. 25 SUN 11:30AM · 서울시립대 자작마루',
    storyHighlights: [],
    closingMessage: '귀한 걸음으로 축복해 주시는 모든 분들께 진심으로 감사드립니다.',
    noticeFlower: '축하 화환은 정중히 사양합니다.',
  },
  media: {
    hero: {
      src: makeEditorialSvg('TAEWOOK & SEUNGJUN', '2027. 04. 25 · UOS JAJAKMARU', '#EAE2D7', '#8A7B6C', '4:5'),
      alt: '신랑 이태욱, 신부 차승준 메인 웨딩 사진',
      focalPoint: 'center 35%',
    },
    og: {
      image: null,
      title: '이태욱 ♥ 차승준 결혼합니다',
      description: '2027년 4월 25일 일요일 오전 11시 30분 · 서울시립대 자작마루',
    },
    bgm: { enabled: false, src: null, title: null },
  },
  accounts: {
    enabled: true,
    notice: '참석이 어려우신 분들을 위해 기재하였습니다.\n너그러운 마음으로 양해 부탁드립니다.',
    groomSide: [
      { role: '아버지', name: '이윤섭', bank: '국민은행', number: '000-00-0000-001', kakaopayUrl: null },
      { role: '어머니', name: '강점옥', bank: '신한은행', number: '110-000-000002', kakaopayUrl: null },
      { role: '신랑', name: '이태욱', bank: '카카오뱅크', number: '3333-00-0000003', kakaopayUrl: null },
    ],
    brideSide: [
      { role: '어머니', name: '강영숙', bank: '우리은행', number: '1002-000-000001', kakaopayUrl: null },
      { role: '신부', name: '차승준', bank: '토스뱅크', number: '1000-0000-0003', kakaopayUrl: null },
    ],
  },
  features: {
    calendar: { enabled: true },
    dday: { enabled: true },
    gallery: { enabled: true, columns: 3, lightbox: true },
    location: { enabled: true, mapProvider: 'naver' },
    rsvp: { enabled: true, deadline: '2027-04-11', askMeal: true, askHeadcount: true },
    guestbook: { enabled: true, pageSize: 10, showList: true, requirePassword: true, maxLength: 300 },
    share: { enabled: true, kakao: true, copyLink: true, instagram: true },
    bgmToggle: { enabled: false },
  },
  api: {
    endpoint: '__TBD__',
    publicToken: '__TBD__',
  },
  drive: {
    folderName: 'Wedding Invitation',
    sharedWith: 'liah.cha@gmail.com',
    sheetName: 'wedding-db-2027',
  },
  site: {
    url: 'https://liahcha.github.io/invitation/',
    basePath: '/invitation/',
    kakaoJsKey: null,
  },
};

export const ADDRESS_ONLY_WEDDING: WeddingData = {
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
    transport: {
      subway: '1호선 청량리역 4·5번 출구 → 버스 환승',
      bus: null,
      parking: '교내 부설주차장 이용',
      shuttle: null,
      carNavi: null,
    },
  },
};

export const MINIMAL_TBD_WEDDING: WeddingData = {
  meta: { version: '1.2', lastUpdated: '2026-12-14', isDraft: true },
  couple: {
    groom: {
      name: '__TBD__',
      nameEn: null,
      order: '차남',
      phone: null,
      father: { name: '__TBD__', phone: null, deceased: false },
      mother: { name: '__TBD__', phone: null, deceased: false },
    },
    bride: {
      name: '__TBD__',
      nameEn: null,
      order: '차녀',
      phone: null,
      father: { name: '__TBD__', phone: null, deceased: false },
      mother: { name: '__TBD__', phone: null, deceased: false },
    },
  },
  ceremony: {
    datetime: '2027-04-25T11:30:00+09:00',
    durationMinutes: 60,
    venue: {
      name: '서울시립대 자작마루',
      hall: null,
      address: null,
      addressDetail: null,
      phone: null,
      coord: { lat: null, lng: null },
      placeId: { naver: null, kakao: null },
      mapUrls: { naver: null, kakao: null, google: null },
      mapImage: null,
    },
    transport: { subway: null, bus: null, parking: null, shuttle: null, carNavi: null },
    meal: null,
  },
  content: {
    title: '__TBD__ ♥ __TBD__ 결혼합니다',
    greetingTitle: '소중한 분들을 초대합니다',
    greeting:
      '서로가 마주보며 다져온 사랑을\n이제 함께 한 곳을 바라보며\n걸어갈 수 있도록 하려 합니다.\n\n저희 두 사람이 사랑으로 하나 되는 날,\n귀한 걸음 하시어 축복해 주시면\n더없는 기쁨으로 간직하겠습니다.',
    heroCaption: 'WE ARE GETTING MARRIED',
    storyHighlights: [],
    closingMessage: null,
    noticeFlower: null,
  },
  media: {
    hero: { src: null, alt: '신랑 신부 메인 사진', focalPoint: 'center 40%' },
    og: { image: null, title: null, description: null },
    bgm: { enabled: false, src: null, title: null },
  },
  accounts: {
    enabled: true,
    notice: '참석이 어려우신 분들을 위해 기재하였습니다.\n너그러운 마음으로 양해 부탁드립니다.',
    groomSide: [{ role: '신랑', name: '__TBD__', bank: null, number: null, kakaopayUrl: null }],
    brideSide: [{ role: '신부', name: '__TBD__', bank: null, number: null, kakaopayUrl: null }],
  },
  features: {
    calendar: { enabled: true },
    dday: { enabled: true },
    gallery: { enabled: true, columns: 3, lightbox: true },
    location: { enabled: true, mapProvider: 'naver' },
    rsvp: { enabled: true, deadline: '2027-02-27', askMeal: true, askHeadcount: true },
    guestbook: { enabled: true, pageSize: 10, showList: true, requirePassword: true, maxLength: 300 },
    share: { enabled: true, kakao: true, copyLink: true, instagram: true },
    bgmToggle: { enabled: false },
  },
  api: { endpoint: '__TBD__', publicToken: '__TBD__' },
  site: { url: 'https://liahcha.github.io/invitation/', basePath: '/invitation/', kakaoJsKey: null },
};

export function resolveFixture(
  preset: FixturePresetId,
  actualData: WeddingData,
  actualGallery: GalleryItem[],
): { data: WeddingData; gallery: GalleryItem[] } {
  switch (preset) {
    case 'sample-full':
      return { data: SAMPLE_FULL_WEDDING, gallery: SAMPLE_GALLERY };
    case 'address-only':
      return { data: ADDRESS_ONLY_WEDDING, gallery: SAMPLE_GALLERY.slice(0, 1) };
    case 'minimal-tbd':
      return { data: MINIMAL_TBD_WEDDING, gallery: [] };
    case 'actual':
    default:
      return { data: actualData, gallery: actualGallery };
  }
}
