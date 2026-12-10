import { useCallback, useEffect, useRef, type TouchEvent } from 'react';
import type { GalleryItem } from '../schema/wedding.schema';
import { resolveAssetUrl } from '../lib/format';
import styles from './Lightbox.module.css';

interface LightboxProps {
  items: GalleryItem[];
  index: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export default function Lightbox({ items, index, onChangeIndex, onClose }: LightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const pushedHistory = useRef(false);

  const prev = useCallback(() => {
    onChangeIndex((index - 1 + items.length) % items.length);
  }, [index, items.length, onChangeIndex]);

  const next = useCallback(() => {
    onChangeIndex((index + 1) % items.length);
  }, [index, items.length, onChangeIndex]);

  // COMPAT-06: Android/모바일 뒤로가기 시 라이트박스만 닫고 페이지 유지
  useEffect(() => {
    const stateKey = { lightboxOpen: true };
    try {
      window.history.pushState(stateKey, '');
      pushedHistory.current = true;
    } catch {
      pushedHistory.current = false;
    }

    const onPopState = () => {
      pushedHistory.current = false;
      onClose();
    };
    window.addEventListener('popstate', onPopState);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('popstate', onPopState);
      document.body.style.overflow = prevOverflow;
      if (pushedHistory.current) {
        pushedHistory.current = false;
        window.history.back();
      }
    };
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, onClose, prev]);

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 48) {
      if (dx > 0) prev();
      else next();
    }
  };

  const current = items[index];
  if (!current) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={`갤러리 사진 ${index + 1} / ${items.length}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className={styles.topBar}>
        <span className={styles.counter}>
          {index + 1} / {items.length}
        </span>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="사진 닫기"
        >
          ✕
        </button>
      </div>

      <div className={styles.stage} onClick={(e) => e.stopPropagation()}>
        {items.length > 1 && (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.prevBtn}`}
            onClick={prev}
            aria-label="이전 사진"
          >
            ‹
          </button>
        )}

        <img
          src={resolveAssetUrl(current.src)}
          alt={current.alt}
          width={current.width}
          height={current.height}
          className={styles.image}
        />

        {items.length > 1 && (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.nextBtn}`}
            onClick={next}
            aria-label="다음 사진"
          >
            ›
          </button>
        )}
      </div>

      <p className={styles.caption}>{current.alt}</p>
    </div>
  );
}
