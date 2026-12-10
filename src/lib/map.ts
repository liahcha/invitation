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
      app: `nmap://place?lat=${c.lat}&lng=${c.lng}&name=${n}&appname=wedding.invitation`,
      web: naverWeb,
    },
    kakao: {
      app: `kakaomap://look?p=${c.lat},${c.lng}`,
      web: kakaoWeb,
    },
    tmap: {
      app: `tmap://route?goalname=${n}&goaly=${c.lat}&goalx=${c.lng}`,
      web: `https://apis.openapi.sk.com/tmap/app/routes?goalname=${n}&goaly=${c.lat}&goalx=${c.lng}`,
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
 * 지도 앱 딥링크 실행 (COMPAT-03 대응):
 * - 카카오톡 인앱 브라우저 또는 데스크톱에서는 웹 지도 URL을 새 창으로 열어 실패 방지
 * - 일반 모바일 브라우저에서는 앱 스킴 호출 후 1.5초 내 이탈 없으면 웹으로 폴백
 */
export function openMap(
  app: string,
  web: string,
  ua = typeof navigator !== 'undefined' ? navigator.userAgent : '',
): 'web' | 'app' {
  if (isKakaoTalkInApp(ua) || !isMobileDevice(ua) || app === web) {
    window.open(web, '_blank', 'noopener,noreferrer');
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
