import type { AccountData, GalleryItem, WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';

export interface SectionVisibility {
  heroPhoto: boolean;
  parentsInfo: boolean;
  contactButtons: boolean;
  calendar: boolean;
  dday: boolean;
  gallery: boolean;
  locationSection: boolean;
  mapEmbed: boolean;
  mapDeepLinks: boolean;
  walkingGuide: boolean;
  transportItems: {
    subway: boolean;
    bus: boolean;
    parking: boolean;
    shuttle: boolean;
    carNavi: boolean;
    any: boolean;
  };
  accounts: boolean;
  validGroomAccounts: AccountData[];
  validBrideAccounts: AccountData[];
  rsvp: boolean;
  guestbook: boolean;
  shareSection: boolean;
  kakaoShare: boolean;
  instagramShare: boolean;
}

/**
 * WED-SPEC-001 7.4 섹션 렌더링 조건표 (Graceful Degradation) 단일 진실 계산 함수
 */
export function computeSectionVisibility(
  data: WeddingData,
  gallery: GalleryItem[],
  options?: { mockApiActive?: boolean },
): SectionVisibility {
  const { couple, ceremony, media, accounts, features, api, site } = data;

  const heroPhoto = hasValue(media.hero.src);

  const parentsInfo = [
    couple.groom.father.name,
    couple.groom.mother.name,
    couple.bride.father.name,
    couple.bride.mother.name,
  ].some(hasValue);

  const contactButtons = [
    couple.groom.phone,
    couple.groom.father.phone,
    couple.groom.mother.phone,
    couple.bride.phone,
    couple.bride.father.phone,
    couple.bride.mother.phone,
  ].some(hasValue);

  const validDatetime = !Number.isNaN(new Date(ceremony.datetime).getTime());
  const calendar = features.calendar.enabled && validDatetime;
  const dday = features.dday.enabled && validDatetime;
  const galleryVisible = features.gallery.enabled && gallery.length > 0;

  const hasCoord = ceremony.venue.coord.lat !== null && ceremony.venue.coord.lng !== null;
  const hasPlaceId = hasValue(ceremony.venue.placeId.naver) || hasValue(ceremony.venue.placeId.kakao);
  const hasCustomMapUrl =
    hasValue(ceremony.venue.mapUrls?.naver) ||
    hasValue(ceremony.venue.mapUrls?.kakao) ||
    hasValue(ceremony.venue.mapUrls?.google);

  const mapEmbed = hasCoord || hasValue(ceremony.venue.mapImage);
  const mapDeepLinks = hasCoord || hasPlaceId || hasCustomMapUrl;
  const walkingGuide = Boolean(
    ceremony.walkingGuide &&
      (ceremony.walkingGuide.steps.length > 0 || hasValue(ceremony.walkingGuide.image)),
  );

  const transportItems = {
    subway: hasValue(ceremony.transport.subway),
    bus: hasValue(ceremony.transport.bus),
    parking: hasValue(ceremony.transport.parking),
    shuttle: hasValue(ceremony.transport.shuttle),
    carNavi: hasValue(ceremony.transport.carNavi),
    any: false,
  };
  transportItems.any =
    transportItems.subway ||
    transportItems.bus ||
    transportItems.parking ||
    transportItems.shuttle ||
    transportItems.carNavi;

  const locationSection =
    features.location.enabled &&
    (hasValue(ceremony.venue.name) ||
      hasValue(ceremony.venue.address) ||
      mapEmbed ||
      walkingGuide ||
      transportItems.any);

  const isValidAccount = (acc: AccountData) => hasValue(acc.bank) && hasValue(acc.number);
  const validGroomAccounts = accounts.groomSide.filter(isValidAccount);
  const validBrideAccounts = accounts.brideSide.filter(isValidAccount);
  const accountsVisible =
    accounts.enabled && (validGroomAccounts.length > 0 || validBrideAccounts.length > 0);

  const apiReady = Boolean(options?.mockApiActive) || hasValue(api.endpoint);
  const rsvp = features.rsvp.enabled && apiReady;
  const guestbook = features.guestbook.enabled && apiReady;

  const kakaoShare = features.share.kakao && (hasValue(site.kakaoJsKey) || features.share.copyLink);
  const instagramShare = Boolean(features.share.instagram);
  const shareSection =
    features.share.enabled && (kakaoShare || features.share.copyLink || instagramShare);

  return {
    heroPhoto,
    parentsInfo,
    contactButtons,
    calendar,
    dday,
    gallery: galleryVisible,
    locationSection,
    mapEmbed,
    mapDeepLinks,
    walkingGuide,
    transportItems,
    accounts: accountsVisible,
    validGroomAccounts,
    validBrideAccounts,
    rsvp,
    guestbook,
    shareSection,
    kakaoShare,
    instagramShare,
  };
}
