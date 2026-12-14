import { useState } from 'react';
import type { StoryHighlight, WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';
import { parseCeremony, resolveAssetUrl } from '../lib/format';
import { scrollToSection } from '../lib/navigation';
import { useToast } from '../hooks/useToast';
import styles from './Hero.module.css';

interface HeroProps {
  data: WeddingData;
  hasGallery?: boolean;
}

export function Hero({ data, hasGallery = false }: HeroProps) {
  const { showToast } = useToast();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(313);
  const [saved, setSaved] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryHighlight | null>(null);

  const ceremony = parseCeremony(data.ceremony.datetime, data.ceremony.durationMinutes);
  const groomName = hasValue(data.couple.groom.name) ? data.couple.groom.name : '신랑';
  const brideName = hasValue(data.couple.bride.name) ? data.couple.bride.name : '신부';
  const venueName = hasValue(data.ceremony.venue.name) ? data.ceremony.venue.name : null;
  const heroSrc = hasValue(data.media.hero.src) ? resolveAssetUrl(data.media.hero.src) : null;
  const handle = hasValue(data.content.instagramHandle)
    ? data.content.instagramHandle
    : 'wedding.invitation';
  const highlights = data.content.storyHighlights ?? [];
  const albumUrl = `${import.meta.env.BASE_URL}album.html`;

  const toggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      setLikeCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
      if (next) {
        setHeartBurst(true);
        window.setTimeout(() => setHeartBurst(false), 650);
      }
      return next;
    });
  };

  const handleDoubleTap = () => {
    if (!liked) {
      setLiked(true);
      setLikeCount((c) => c + 1);
    }
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  };

  const handleBookmark = () => {
    setSaved((v) => !v);
    showToast(!saved ? '예식 일정을 저장 목록에 표시했어요. 아래 캘린더에 등록해 보세요!' : '저장을 해제했습니다.');
    scrollToSection('#calendar');
  };

  const handleStoryNavigate = (target: string) => {
    setActiveStory(null);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const scrolled = scrollToSection(target);
        if (!scrolled && target === '#guestbook') {
          showToast('방명록 영역을 불러오는 중입니다. 잠시 후 다시 시도해 주세요.');
        }
      }, 40);
    });
  };

  return (
    <header className={styles.hero} aria-label="청첩장 메인">
      {/* 인스타그램 스타일 상단 바 */}
      <div className={styles.topBar}>
        <div className={styles.brand}>
          <span className={styles.brandDot} aria-hidden="true" />
          <span className={styles.brandName}>{handle}</span>
          <span className={styles.verifiedBadge} aria-label="공식 청첩장">
            ✓
          </span>
        </div>
        {hasGallery && (
          <a href={albumUrl} className={styles.albumChip}>
            사진첩 ↗
          </a>
        )}
      </div>

      {/* 인스타그램 스토리 하이라이트 바 */}
      {highlights.length > 0 && (
        <div className={styles.storyStrip} role="list" aria-label="청첩장 스토리 하이라이트">
          {highlights.map((story) => (
            <div key={story.id} role="listitem">
              <button
                type="button"
                className={styles.storyItem}
                onClick={() => setActiveStory(story)}
              >
                <span className={styles.storyRing}>
                  <span className={styles.storyInner} aria-hidden="true">
                    {story.emoji}
                  </span>
                </span>
                <span className={styles.storyLabel}>{story.label}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 인스타그램 피드 포스트 카드 */}
      <article className={styles.postCard}>
        <div className={styles.postHeader}>
          <div className={styles.postAuthor}>
            <span className={styles.avatarRing} aria-hidden="true">
              <span className={styles.avatarCore}>♥</span>
            </span>
            <div className={styles.authorMeta}>
              <strong className={styles.authorName}>{handle}</strong>
              {venueName && <span className={styles.authorLocation}>{venueName}</span>}
            </div>
          </div>
          <span className={styles.datePill}>
            {ceremony.year}.{String(ceremony.month).padStart(2, '0')}.{String(ceremony.day).padStart(2, '0')}
          </span>
        </div>

        <div className={styles.mediaFrame} onDoubleClick={handleDoubleTap}>
          {heroSrc ? (
            <img
              src={heroSrc}
              alt={data.media.hero.alt}
              width={1080}
              height={1350}
              fetchPriority="high"
              decoding="sync"
              className={styles.photo}
              style={{ objectPosition: data.media.hero.focalPoint || 'center' }}
            />
          ) : (
            <div className={styles.placeholder} data-testid="hero-placeholder">
              <span className={styles.placeholderKicker}>SAVE THE DATE</span>
              <span className={styles.placeholderDate}>
                {ceremony.year}. {String(ceremony.month).padStart(2, '0')}.{' '}
                {String(ceremony.day).padStart(2, '0')}
              </span>
              <span className={styles.placeholderNames}>
                {groomName} · {brideName}
              </span>
            </div>
          )}

          {heartBurst && (
            <span className={styles.heartBurst} aria-hidden="true">
              ♥
            </span>
          )}

          <div className={styles.photoBadge}>
            <span>{ceremony.compactEn}</span>
          </div>
        </div>

        {/* 인스타그램 액션 바 */}
        <div className={styles.actionBar}>
          <div className={styles.actionLeft}>
            <button
              type="button"
              className={`${styles.iconAction} ${liked ? styles.liked : ''}`}
              onClick={toggleLike}
              aria-pressed={liked}
              aria-label="축하 좋아요"
            >
              <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
            </button>
            <a
              href="#guestbook"
              className={styles.iconAction}
              aria-label="방명록으로 이동"
              onClick={(e) => {
                if (scrollToSection('#guestbook')) e.preventDefault();
              }}
            >
              <span aria-hidden="true">💬</span>
            </a>
            <a
              href="#share"
              className={styles.iconAction}
              aria-label="공유하기로 이동"
              onClick={(e) => {
                if (scrollToSection('#share')) e.preventDefault();
              }}
            >
              <span aria-hidden="true">✈️</span>
            </a>
          </div>
          <button
            type="button"
            className={`${styles.iconAction} ${saved ? styles.saved : ''}`}
            onClick={handleBookmark}
            aria-pressed={saved}
            aria-label="일정 저장하기"
          >
            <span aria-hidden="true">{saved ? '★' : '☆'}</span>
          </button>
        </div>

        <div className={styles.captionBlock}>
          <p className={styles.likesText}>축하 좋아요 {likeCount}개</p>
          <h1 className={styles.names}>
            <span>{groomName}</span>
            <span className={styles.heartSep} aria-hidden="true">
              ♥
            </span>
            <span>{brideName}</span>
          </h1>
          <p className={styles.dateKo}>{ceremony.fullKo}</p>
          {venueName && <p className={styles.venueSub}>{venueName}</p>}

          <div className={styles.tags}>
            <span>#{groomName}{brideName}</span>
            <span>
              #{ceremony.year}
              {String(ceremony.month).padStart(2, '0')}
              {String(ceremony.day).padStart(2, '0')}
            </span>
            {venueName && <span>#{venueName.replace(/\s+/g, '')}</span>}
          </div>
        </div>
      </article>

      {/* 스토리 하이라이트 모달 */}
      {activeStory && (
        <div
          className={styles.storyModalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveStory(null);
          }}
        >
          <div className={styles.storyModalCard}>
            <div className={styles.storyProgress}>
              <div className={styles.storyProgressFill} />
            </div>
            <div className={styles.storyModalHead}>
              <div className={styles.storyModalWho}>
                <span>{activeStory.emoji}</span>
                <strong>{activeStory.label}</strong>
              </div>
              <button
                type="button"
                className={styles.storyModalClose}
                onClick={() => setActiveStory(null)}
                aria-label="스토리 닫기"
              >
                ✕
              </button>
            </div>

            <div className={styles.storyModalBody}>
              <p className={styles.storyModalKicker}>@{handle}</p>
              <h2 className={styles.storyModalTitle}>{activeStory.title}</h2>
              <p className={styles.storyModalCaption}>{activeStory.caption}</p>
            </div>

            {hasValue(activeStory.targetSection) && (
              <div className={styles.storyModalFooter}>
                <button
                  type="button"
                  className={styles.storyModalCta}
                  onClick={() => handleStoryNavigate(activeStory.targetSection!)}
                >
                  {activeStory.targetSection === '#guestbook'
                    ? '축하인사 남기러 가기 (방명록) →'
                    : '자세히 보러가기 →'}
                </button>
                {activeStory.targetSection === '#gallery' && hasGallery && (
                  <a href={albumUrl} className={styles.storyModalSubCta}>
                    사진첩 전체 페이지 열기 ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
