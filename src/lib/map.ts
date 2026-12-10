import { hasValue } from '../schema/wedding.schema';

export interface Coord {
  lat: number;
  lng: number;
}

export interface PlaceIds {
  naver?: string | null;
  kakao?: string | null;
}

export interface CustomMapUrls {
  naver?: string | null;
  kakao?: string | null;
  google?: string | null;
}

export interface MapDeepLink {
  app: string;
  web: string;
}

export interface MapLinkSet {
  naver: MapDeepLink;
  kakao: MapDeepLink;
  tmap: MapDeepLink;
  google: MapDeepLink;
}

export type MapProviderKey = 'naver' | 'kakao' | 'tmap' | 'google';

export function isKakaoTalkInApp(
  ua = typeof navigator !== 'undefined' ? navigator.userAgent : '',
): boolean {
  return /KAKAOTALK/i.test(ua);
}

export function mapLinks(
  venue: string,
  c: Coord,
  placeId?: PlaceIds,
  customUrls?: CustomMapUrls,
): MapLinkSet {
  const n = encodeURIComponent(venue);
  const naverWeb = hasValue(customUrls?.naver)
    ? customUrls.naver
    : hasValue(placeId?.naver)
      ? `https://map.naver.com/p/entry/place/${encodeURIComponent(placeId.naver)}`
      : `https://map.naver.com/p/search/${n}`;

  const kakaoWeb = hasValue(customUrls?.kakao)
    ? customUrls.kakao
    : hasValue(placeId?.kakao)
      ? `https://place.map.kakao.com/${encodeURIComponent(placeId.kakao)}`
      : `https://map.kakao.com/link/map/${n},${c.lat},${c.lng}`;

  const googleWeb = hasValue(customUrls?.google)
    ? customUrls.google
    : `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`;

  return {
    naver: {
      // naver.me 공식 단축 URL은 모바일에서 네이버지도 앱을 직접 열고 미설치 시 웹으로 전환되는 Universal Link
      app: hasValue(customUrls?.naver)
        ? customUrls.naver
        : `nmap://place?lat=${c.lat}&lng=${c.lng}&name=${n}&appname=wedding.invitation`,
      web: naverWeb,
    },
    kakao: {
      // map.kakao.com/link/map 은 iOS/Android 모두 앱 연결 및 웹 폴백을 안전하게 지원
      app: kakaoWeb,
      web: kakaoWeb,
    },
    tmap: {
      app: `tmap://route?goalname=${n}&goaly=${c.lat}&goalx=${c.lng}`,
      web: 'https://www.tmap.co.kr/',
    },
    google: {
      app: googleWeb,
      web: googleWeb,
    },
  };
}

function isMobileDevice(ua: string): boolean {
  return /iPhone|iPad|iPod|Android/i.test(ua);
}

/**
 * 지도 열기 (COMPAT-03 대응):
 * - Universal Link(https://) 이거나 카카오톡 인앱/데스크톱에서는 오류 없이 웹/앱 브리지 URL을 바로 오픈
 * - 커스텀 앱 스킴(tmap:// 등)은 모바일에서만 호출하고 1.5초 내 미이탈 시 웹으로 폴백
 */
export function openMap(
  app: string,
  web: string,
  ua = typeof navigator !== 'undefined' ? navigator.userAgent : '',
): 'web' | 'app' {
  const isUniversalHttp = /^https?:\/\//i.test(app);
  if (isKakaoTalkInApp(ua) || !isMobileDevice(ua) || isUniversalHttp || app === web) {
    const popup = window.open(web, '_blank', 'noopener,noreferrer');
    if (!popup && typeof window !== 'undefined' && isMobileDevice(ua)) {
      window.location.href = web;
    }
    return 'web';
  }

  const timer = window.setTimeout(() => {
    window.location.href = web;
  }, 1500);

  const onHide = () => {
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', onHide);
  };
  document.addEventListener('visibilitychange', onHide);
  window.location.href = app;
  return 'app';
}
