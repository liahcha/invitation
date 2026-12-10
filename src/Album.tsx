import { lazy, Suspense, useState } from 'react';
import { useWeddingData } from './hooks/useWeddingData';
import { ToastProvider, useToast } from './hooks/useToast';
import { getDday, parseCeremony, resolveAssetUrl } from './lib/format';
import { hasValue, type GalleryItem, type WeddingData } from './schema/wedding.schema';
import styles from './Album.module.css';

const Lightbox = lazy(() => import('./components/Lightbox'));

export interface AlbumViewProps {
  data: WeddingData;
  gallery: GalleryItem[];
}

export function AlbumView({ data, gallery }: AlbumViewProps) {
  const { showToast } = useToast();
  const [viewMode, setViewMode] = useState<'grid' | 'feed'>('feed');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const base = import.meta.env.BASE_URL;
  const ceremony = parseCeremony(data.ceremony.datetime, data.ceremony.durationMinutes);
  const dday = getDday(ceremony.start);
  const groomName = hasValue(data.couple.groom.name) ? data.couple.groom.name : '신랑';
  const brideName = hasValue(data.couple.bride.name) ? data.couple.bride.name : '신부';
  const handle = hasValue(data.content.instagramHandle)
    ? data.content.instagramHandle
    : 'taewook.liah';
  const heroSrc = hasValue(data.media.hero.src) ? resolveAssetUrl(data.media.hero.src) : null;

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = !prev[id];
      showToast(next ? '사진을 저장 목록에 담았습니다.' : '저장을 해제했습니다.');
      return { ...prev, [id]: next };
    });
  };

  return (
    <div className="app-shell">
      <header className={styles.topBar}>
        <a href={base} className={styles.backLink} aria-label="청첩장으로 돌아가기">
          ← 청첩장
        </a>
        <strong className={styles.topHandle}>@{handle}</strong>
        <a href={`${base}#guestbook`} className={styles.topCta}>
          방명록
        </a>
      </header>

      {/* 인스타그램 프로필 헤더 */}
      <section className={styles.profile} aria-label="신랑 신부 사진첩 프로필">
        <div className={styles.profileRow}>
          <div className={styles.avatarRing}>
            {heroSrc ? (
              <img src={heroSrc} alt={`${groomName} ${brideName} 프로필`} className={styles.avatarImg} />
            ) : (
              <div className={styles.avatarFallback}>♥</div>
            )}
          </div>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <strong>{gallery.length}</strong>
              <span>사진</span>
            </div>
            <div className={styles.stat}>
              <strong>{dday > 0 ? `D-${dday}` : dday === 0 ? 'D-Day' : `D+${-dday}`}</strong>
              <span>예식일</span>
            </div>
            <div className={styles.stat}>
              <strong>
                {String(ceremony.month).padStart(2, '0')}.{String(ceremony.day).padStart(2, '0')}
              </strong>
              <span>{ceremony.year}</span>
            </div>
          </div>
        </div>

        <div className={styles.bio}>
          <h1 className={styles.bioName}>
            {groomName} ♥ {brideName} 웨딩 사진첩
          </h1>
          <p className={styles.bioText}>
            {hasValue(data.content.instagramBio)
              ? data.content.instagramBio
              : `${ceremony.compactEn} · ${data.ceremony.venue.name ?? ''}`}
          </p>
          <div className={styles.bioActions}>
            <a href={base} className={styles.bioBtnPrimary}>
              청첩장 보기
            </a>
            <a href={`${base}#guestbook`} className={styles.bioBtnSecondary}>
              축하인사 남기기
            </a>
          </div>
        </div>
      </section>

      {/* 그리드 / 피드 탭 */}
      <div className={styles.tabBar} role="tablist" aria-label="사진첩 보기 방식">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'feed'}
          className={`${styles.tabBtn} ${viewMode === 'feed' ? styles.tabActive : ''}`}
          onClick={() => setViewMode('feed')}
        >
          ▤ 피드 보기
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'grid'}
          className={`${styles.tabBtn} ${viewMode === 'grid' ? styles.tabActive : ''}`}
          onClick={() => setViewMode('grid')}
        >
          ⊞ 그리드 보기
        </button>
      </div>

      <main className={styles.main}>
        {gallery.length === 0 ? (
          <p className={styles.empty}>등록된 웨딩 사진이 아직 없습니다.</p>
        ) : viewMode === 'grid' ? (
          <div className={styles.grid}>
            {gallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={styles.gridTile}
                onClick={() => setLightboxIdx(idx)}
                aria-label={`${item.alt} 크게 보기`}
              >
                <img
                  src={resolveAssetUrl(item.thumb || item.src)}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className={styles.gridImg}
                />
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.feed}>
            {gallery.map((item, idx) => {
              const isLiked = Boolean(likedIds[item.id]);
              const isSaved = Boolean(savedIds[item.id]);
              const count = (item.likes ?? 100) + (isLiked ? 1 : 0);

              return (
                <article key={item.id} className={styles.post}>
                  <div className={styles.postHead}>
                    <div className={styles.postAuthor}>
                      <span className={styles.miniRing} aria-hidden="true">
                        ♥
                      </span>
                      <div>
                        <strong className={styles.postHandle}>{handle}</strong>
                        {item.location && (
                          <span className={styles.postLoc}>{item.location}</span>
                        )}
                      </div>
                    </div>
                    <span className={styles.postOrder}>
                      {idx + 1} / {gallery.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={styles.postMediaBtn}
                    onClick={() => setLightboxIdx(idx)}
                    onDoubleClick={() => !isLiked && toggleLike(item.id)}
                    aria-label={`${item.alt} 전체 화면으로 보기`}
                  >
                    <img
                      src={resolveAssetUrl(item.src)}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className={styles.postImg}
                    />
                  </button>

                  <div className={styles.postActions}>
                    <div className={styles.postActionLeft}>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${isLiked ? styles.liked : ''}`}
                        onClick={() => toggleLike(item.id)}
                        aria-pressed={isLiked}
                        aria-label="좋아요"
                      >
                        {isLiked ? '♥' : '♡'}
                      </button>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => setLightboxIdx(idx)}
                        aria-label="크게 보기"
                      >
                        🔍
                      </button>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => toggleSave(item.id)}
                      aria-pressed={isSaved}
                      aria-label="저장"
                    >
                      {isSaved ? '★' : '☆'}
                    </button>
                  </div>

                  <div className={styles.postBody}>
                    <p className={styles.postLikes}>좋아요 {count}개</p>
                    <p className={styles.postCaption}>
                      <strong>{handle}</strong> {item.caption || item.alt}
                    </p>
                    {item.takenAt && <p className={styles.postDate}>{item.takenAt}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {lightboxIdx !== null && (
        <Suspense fallback={null}>
          <Lightbox
            items={gallery}
            index={lightboxIdx}
            onChangeIndex={setLightboxIdx}
            onClose={() => setLightboxIdx(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export function AlbumApp() {
  const state = useWeddingData();

  if (state.status === 'loading') {
    return (
      <div className="app-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px' }}>사진첩을 불러오는 중입니다…</p>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="app-shell" style={{ padding: '64px 24px', textAlign: 'center' }}>
        <p>{state.message}</p>
      </div>
    );
  }

  return (
    <ToastProvider>
      <AlbumView data={state.data} gallery={state.gallery} />
    </ToastProvider>
  );
}

export default AlbumApp;
