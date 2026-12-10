import { lazy, Suspense, useState } from 'react';
import type { GalleryItem } from '../schema/wedding.schema';
import { resolveAssetUrl } from '../lib/format';
import { Section } from '../components/Section';
import styles from './Gallery.module.css';

const Lightbox = lazy(() => import('../components/Lightbox'));

interface GalleryProps {
  items: GalleryItem[];
  columns?: number;
  enableLightbox?: boolean;
  handle?: string;
}

export function Gallery({
  items,
  columns = 3,
  enableLightbox = true,
  handle = 'taewook.seungjun',
}: GalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  const albumUrl = `${import.meta.env.BASE_URL}album.html`;

  return (
    <Section id="gallery" kicker="PHOTO ALBUM" title="우리의 순간들">
      <div className={styles.frame}>
        <div className={styles.igBar}>
          <span className={styles.igHandle}>@{handle}</span>
          <span className={styles.igCount}>사진 {items.length}장</span>
        </div>

        <div
          className={styles.grid}
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={styles.tile}
              onClick={() => enableLightbox && setActiveIndex(idx)}
              aria-label={`${item.alt} 크게 보기`}
            >
              <img
                src={resolveAssetUrl(item.thumb || item.src)}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading="lazy"
                decoding="async"
                className={styles.img}
              />
              {item.likes !== undefined && (
                <span className={styles.tileBadge} aria-hidden="true">
                  ♥ {item.likes}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className={styles.footerCta}>
          <a href={albumUrl} className={styles.albumLink}>
            신랑·신부 사진첩 전체 보기 →
          </a>
        </div>
      </div>

      {enableLightbox && activeIndex !== null && (
        <Suspense fallback={null}>
          <Lightbox
            items={items}
            index={activeIndex}
            onChangeIndex={setActiveIndex}
            onClose={() => setActiveIndex(null)}
          />
        </Suspense>
      )}
    </Section>
  );
}
