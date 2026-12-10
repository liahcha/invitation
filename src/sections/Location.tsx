import { useState } from 'react';
import type { WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';
import type { SectionVisibility } from '../lib/visibility';
import { resolveAssetUrl, telHref } from '../lib/format';
import { copyText } from '../lib/clipboard';
import { mapLinks, openMap } from '../lib/map';
import { useReveal } from '../hooks/useReveal';
import { useToast } from '../hooks/useToast';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import styles from './Location.module.css';

interface LocationProps {
  data: WeddingData;
  visibility: SectionVisibility;
}

const PREF_KEY = 'wedding_preferred_map_app';

function buildOsmEmbedUrl(lat: number, lng: number): string {
  const delta = 0.004;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat},${lng}`;
}

export function Location({ data, visibility }: LocationProps) {
  const { showToast } = useToast();
  const { ref: mapContainerRef, visible: mapInView } = useReveal<HTMLDivElement>(0.05);
  const [preferredMap, setPreferredMap] = useState<'naver' | 'kakao'>(() => {
    try {
      const saved = localStorage.getItem(PREF_KEY);
      if (saved === 'naver' || saved === 'kakao') return saved;
    } catch {
      // Ignore storage error
    }
    return data.features.location.mapProvider === 'kakao' ? 'kakao' : 'naver';
  });
  const [guideZoomOpen, setGuideZoomOpen] = useState(false);

  if (!visibility.locationSection) return null;

  const { venue, transport, walkingGuide, meal } = data.ceremony;
  const venueName = hasValue(venue.name) ? venue.name : '예식장';
  const fullAddress = [
    hasValue(venue.address) ? venue.address : null,
    hasValue(venue.addressDetail) ? venue.addressDetail : null,
  ]
    .filter(Boolean)
    .join(' ');

  const hasCoord = venue.coord.lat !== null && venue.coord.lng !== null;
  const links =
    hasCoord || hasValue(venue.mapUrls?.naver) || hasValue(venue.mapUrls?.google)
      ? mapLinks(
          venueName,
          { lat: venue.coord.lat ?? 37.5418, lng: venue.coord.lng ?? 126.9978 },
          venue.placeId,
          venue.mapUrls,
        )
      : null;

  const handleSelectPreferred = (provider: 'naver' | 'kakao') => {
    setPreferredMap(provider);
    try {
      localStorage.setItem(PREF_KEY, provider);
    } catch {
      // Ignore
    }
  };

  const handleOpenPrimaryMap = () => {
    if (!links) return;
    const chosen = preferredMap === 'kakao' ? links.kakao : links.naver;
    openMap(chosen.app, chosen.web);
  };

  const handleCopyAddress = async () => {
    const target = hasValue(venue.address) ? venue.address : venueName;
    const copied = await copyText(target);
    showToast(
      copied ? '주소가 복사되었습니다.' : '복사에 실패했습니다. 직접 선택해 복사해 주세요.',
      copied ? 'default' : 'error',
    );
  };

  const transportList: Array<{ icon: string; label: string; value: string | null }> = [
    { icon: '🚇', label: '지하철', value: hasValue(transport.subway) ? transport.subway : null },
    { icon: '🚌', label: '버스', value: hasValue(transport.bus) ? transport.bus : null },
    { icon: '🅿️', label: '주차 안내', value: hasValue(transport.parking) ? transport.parking : null },
    { icon: '🚐', label: '셔틀버스', value: hasValue(transport.shuttle) ? transport.shuttle : null },
    { icon: '🚗', label: '내비게이션', value: hasValue(transport.carNavi) ? transport.carNavi : null },
  ].filter((item) => item.value !== null);

  const walkingImageSrc = hasValue(walkingGuide?.image)
    ? resolveAssetUrl(walkingGuide?.image)
    : hasValue(venue.mapImage)
      ? resolveAssetUrl(venue.mapImage)
      : null;

  return (
    <Section id="location" kicker="LOCATION" title="오시는 길">
      <div className={styles.card}>
        <div className={styles.venueHeader}>
          <p className={styles.venueName}>
            {venueName}
            {hasValue(venue.hall) && <span className={styles.hall}> · {venue.hall}</span>}
          </p>
          {fullAddress && <p className={styles.address}>{fullAddress}</p>}

          <div className={styles.venueActions}>
            {(fullAddress || hasValue(venue.name)) && (
              <Button variant="pill" onClick={handleCopyAddress}>
                주소 복사
              </Button>
            )}
            {hasValue(venue.phone) && (
              <a href={telHref(venue.phone)} className={styles.phoneLink}>
                예식장 전화
              </a>
            )}
          </div>
        </div>

        {/* 지도 미리보기 (좌표가 있을 때 OSM 임베드 표시) */}
        {visibility.mapEmbed && hasCoord && (
          <div ref={mapContainerRef} className={styles.mapBox} data-testid="location-map">
            {mapInView ? (
              <iframe
                title={`${venueName} 위치 지도`}
                src={buildOsmEmbedUrl(venue.coord.lat!, venue.coord.lng!)}
                className={styles.mapFrame}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className={styles.mapPlaceholder}>지도를 불러오는 중…</div>
            )}
          </div>
        )}

        {/* 사용자 선택형 기본 지도 앱 열기 + 4종 딥링크 */}
        {visibility.mapDeepLinks && links && (
          <div className={styles.mapControlBox} data-testid="map-deeplinks">
            <div className={styles.prefRow}>
              <span className={styles.prefLabel}>기본 지도 앱</span>
              <div className={styles.prefSwitch} role="group" aria-label="기본 지도 앱 선택">
                <button
                  type="button"
                  className={`${styles.prefBtn} ${preferredMap === 'naver' ? styles.prefActive : ''}`}
                  aria-pressed={preferredMap === 'naver'}
                  onClick={() => handleSelectPreferred('naver')}
                >
                  네이버지도
                </button>
                <button
                  type="button"
                  className={`${styles.prefBtn} ${preferredMap === 'kakao' ? styles.prefActive : ''}`}
                  aria-pressed={preferredMap === 'kakao'}
                  onClick={() => handleSelectPreferred('kakao')}
                >
                  카카오맵
                </button>
              </div>
            </div>

            <Button variant="primary" fullWidth onClick={handleOpenPrimaryMap}>
              지도 보기 ({preferredMap === 'naver' ? '네이버지도' : '카카오맵'} 열기)
            </Button>

            <div className={styles.mapButtons}>
              <Button variant="secondary" onClick={() => openMap(links.naver.app, links.naver.web)}>
                네이버지도
              </Button>
              <Button variant="secondary" onClick={() => openMap(links.kakao.app, links.kakao.web)}>
                카카오맵
              </Button>
              <Button variant="secondary" onClick={() => openMap(links.tmap.app, links.tmap.web)}>
                티맵
              </Button>
              <Button variant="secondary" onClick={() => openMap(links.google.app, links.google.web)}>
                구글맵
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 대중교통 + 도보 한눈에 보기 (어르신 가독성 중심 · 1페이지 컴팩트 구성) */}
      {visibility.walkingGuide && walkingGuide ? (
        <div className={styles.walkingCard} data-testid="walking-guide">
          <div className={styles.walkingHead}>
            <span className={styles.walkingPill}>오시는 길 한눈에 보기</span>
            <h3 className={styles.walkingTitle}>대중교통 · 도보 안내</h3>
          </div>

          {walkingImageSrc && (
            <button
              type="button"
              className={styles.walkingImgBtn}
              onClick={() => setGuideZoomOpen(true)}
              aria-label="도보 길안내 일러스트 크게 보기"
            >
              <img
                src={walkingImageSrc}
                alt={`${venueName} 한강진역 405번 버스 및 도보 이동 일러스트 안내도`}
                width={1080}
                height={608}
                loading="lazy"
                decoding="async"
                className={styles.walkingImg}
              />
              <span className={styles.zoomHint}>눌러서 크게 보기 🔍</span>
            </button>
          )}

          {walkingGuide.steps.length > 0 && (
            <ol className={styles.stepList}>
              {walkingGuide.steps.map((s) => (
                <li key={s.step} className={styles.stepItem}>
                  <span className={styles.stepNum}>{s.step}</span>
                  <div className={styles.stepBody}>
                    <div className={styles.stepTop}>
                      {hasValue(s.badge) && <span className={styles.stepBadge}>{s.badge}</span>}
                      <strong className={styles.stepTitle}>{s.title}</strong>
                      {hasValue(s.duration) && (
                        <span className={styles.stepDuration}>{s.duration}</span>
                      )}
                    </div>
                    <p className={styles.stepDetail}>{s.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          <ul className={styles.bulletInfo} aria-label="교통 및 주차 핵심 안내">
            {hasValue(walkingGuide.altRouteDetail) && (
              <li>
                <strong>{walkingGuide.altRouteTitle || '다른 방면'}</strong>
                <span>{walkingGuide.altRouteDetail}</span>
              </li>
            )}
            {hasValue(walkingGuide.tip) && (
              <li>
                <strong>택시 추천</strong>
                <span>{walkingGuide.tip}</span>
              </li>
            )}
            {hasValue(transport.parking) && (
              <li>
                <strong>주차 안내</strong>
                <span>{transport.parking}</span>
              </li>
            )}
            {hasValue(transport.carNavi) && (
              <li>
                <strong>내비 검색</strong>
                <span>{transport.carNavi}</span>
              </li>
            )}
            {hasValue(meal) && (
              <li>
                <strong>식사 안내</strong>
                <span>{meal}</span>
              </li>
            )}
          </ul>
        </div>
      ) : (
        <>
          {transportList.length > 0 && (
            <dl className={styles.transportList}>
              {transportList.map((item) => (
                <div key={item.label} className={styles.transportItem}>
                  <dt className={styles.transportLabel}>
                    <span aria-hidden="true">{item.icon}</span> {item.label}
                  </dt>
                  <dd className={styles.transportValue}>{item.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {hasValue(meal) && (
            <div className={styles.mealBox}>
              <p className={styles.mealTitle}>🍽️ 식사 안내</p>
              <p className={styles.mealText}>{meal}</p>
            </div>
          )}
        </>
      )}

      {guideZoomOpen && walkingImageSrc && (
        <div
          className={styles.zoomBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="길안내 약도 확대"
          onClick={() => setGuideZoomOpen(false)}
        >
          <button
            type="button"
            className={styles.zoomClose}
            onClick={() => setGuideZoomOpen(false)}
            aria-label="약도 닫기"
          >
            ✕
          </button>
          <img
            src={walkingImageSrc}
            alt={`${venueName} 길안내 약도 크게 보기`}
            className={styles.zoomImage}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </Section>
  );
}
