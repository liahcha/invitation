import { useEffect, useState } from 'react';
import {
  gallerySchema,
  weddingSchema,
  type GalleryItem,
  type WeddingData,
} from '../schema/wedding.schema';
import { initApi } from '../lib/api';

export type WeddingDataState =
  | { status: 'loading' }
  | { status: 'ready'; data: WeddingData; gallery: GalleryItem[] }
  | { status: 'error'; message: string; details?: string };

export function useWeddingData(): WeddingDataState {
  const [state, setState] = useState<WeddingDataState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const base = import.meta.env.BASE_URL;

    Promise.all([
      fetch(`${base}data/wedding.json`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`${base}data/gallery.json`)
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .catch(() => ({ items: [] })),
    ])
      .then(([rawWedding, rawGallery]) => {
        if (cancelled) return;
        const parsedWedding = weddingSchema.safeParse(rawWedding);
        if (!parsedWedding.success) {
          console.error('[wedding.json 검증 실패]', parsedWedding.error.format());
          setState({
            status: 'error',
            message: '청첩장 데이터 형식을 확인해 주세요.',
            details: parsedWedding.error.issues
              .map((i) => `${i.path.join('.')}: ${i.message}`)
              .join('\n'),
          });
          return;
        }

        const parsedGallery = gallerySchema.safeParse(rawGallery);
        const items = parsedGallery.success
          ? [...parsedGallery.data.items].sort((a, b) => a.order - b.order)
          : [];

        // 자식 컴포넌트 마운트 전에 API 설정을 즉시 초기화 (초기 방명록 로드 race condition 방지)
        initApi(parsedWedding.data.api.endpoint, parsedWedding.data.api.publicToken);
        setState({ status: 'ready', data: parsedWedding.data, gallery: items });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ status: 'error', message: '청첩장 데이터를 불러오지 못했습니다.' });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
