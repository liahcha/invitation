import { useCallback, useEffect, useRef, useState } from 'react';
import type { WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';
import type { SectionVisibility } from '../lib/visibility';
import { parseCeremony, resolveAssetUrl } from '../lib/format';
import { copyText } from '../lib/clipboard';
import { shareKakao } from '../lib/share';
import {
  downloadStoryImage,
  generateInstagramStoryBlob,
  shareStoryFileNative,
} from '../lib/storyCard';
import { useToast } from '../hooks/useToast';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import styles from './Share.module.css';

interface ShareProps {
  data: WeddingData;
  visibility: SectionVisibility;
}

export function Share({ data, visibility }: ShareProps) {
  const { showToast } = useToast();
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyPreview, setStoryPreview] = useState<{ blob: Blob; dataUrl: string } | null>(null);
  const cachedStoryRef = useRef<{ blob: Blob; dataUrl: string } | null>(null);

  const ceremony = parseCeremony(data.ceremony.datetime, data.ceremony.durationMinutes);
  const groomName = hasValue(data.couple.groom.name) ? data.couple.groom.name : '신랑';
  const brideName = hasValue(data.couple.bride.name) ? data.couple.bride.name : '신부';
  const venueName = hasValue(data.ceremony.venue.name) ? data.ceremony.venue.name : '';
  const handle = hasValue(data.content.instagramHandle)
    ? data.content.instagramHandle
    : 'taewook.liah';
  const heroUrl = hasValue(data.media.hero.src) ? resolveAssetUrl(data.media.hero.src) : null;

  const ensureStoryCard = useCallback(async () => {
    if (cachedStoryRef.current) return cachedStoryRef.current;
    const generated = await generateInstagramStoryBlob({
      groomName,
      brideName,
      dateEn: ceremony.compactEn,
      dateKo: ceremony.fullKo,
      venueName: venueName || 'WEDDING GARDEN',
      handle,
      heroImageUrl: heroUrl,
    });
    if (generated) {
      cachedStoryRef.current = generated;
    }
    return generated;
  }, [brideName, ceremony.compactEn, ceremony.fullKo, groomName, handle, heroUrl, venueName]);

  // iOS Safari 사용자 제스처 타임아웃 방지: 마운트 후 유휴 시점에 9:16 스토리 PNG를 미리 생성해 캐시
  useEffect(() => {
    if (!visibility.shareSection || !visibility.instagramShare) return;
    if (typeof window === 'undefined' || typeof HTMLCanvasElement === 'undefined') return;
    const timer = window.setTimeout(() => {
      void ensureStoryCard();
    }, 800);
    return () => window.clearTimeout(timer);
  }, [ensureStoryCard, visibility.instagramShare, visibility.shareSection]);

  if (!visibility.shareSection) return null;

  const pageUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.href.split('?')[0]
      : data.site.url;

  const shareTitle = hasValue(data.media.og.title)
    ? data.media.og.title
    : data.content.title.includes('__TBD__')
      ? `${groomName} ♥ ${brideName} 결혼합니다`
      : data.content.title;

  const shareDesc = hasValue(data.media.og.description)
    ? data.media.og.description
    : `${ceremony.fullKo}${venueName ? ` · ${venueName}` : ''}`;

  const handleCopyLink = async () => {
    const copied = await copyText(pageUrl);
    showToast(
      copied ? '청첩장 URL이 복사되었습니다.' : '링크 복사에 실패했습니다.',
      copied ? 'default' : 'error',
    );
  };

  const handleKakaoShare = async () => {
    if (hasValue(data.site.kakaoJsKey)) {
      const imageSrc = hasValue(data.media.og.image)
        ? data.media.og.image
        : hasValue(data.media.hero.src)
          ? data.media.hero.src
          : '/images/og.jpg';
      const imageUrl = new URL(resolveAssetUrl(imageSrc), data.site.url).toString();

      const res = await shareKakao({
        kakaoJsKey: data.site.kakaoJsKey,
        title: shareTitle,
        description: shareDesc,
        imageUrl,
        pageUrl,
      });
      if (res.ok) return;
    }

    const sharePayloadText = `${shareTitle}\n${shareDesc}\n${pageUrl}`;
    const isMobile =
      typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    // 1) 클립보드에 먼저 초대 문구+링크 복사 (카카오톡 진입 후 바로 붙여넣기 가능)
    const copied = await copyText(sharePayloadText);

    // 2) 모바일에서 Web Share API 지원 시 네이티브 공유 시트 호출 (카카오톡 바로 선택 가능)
    if (isMobile && typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle}\n${shareDesc}`,
          url: pageUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    // 3) 모바일에서 Web Share 미지원 시 카카오톡 앱 바로 열기 시도
    if (isMobile) {
      showToast(
        copied
          ? '초대 문구와 링크를 복사했습니다. 카카오톡을 열어 바로 붙여넣어 공유해 주세요!'
          : '카카오톡을 열어 청첩장 링크를 공유해 주세요.',
      );
      window.setTimeout(() => {
        window.location.href = 'kakaotalk://';
      }, 350);
      return;
    }

    showToast(
      copied
        ? '카카오톡에 바로 붙여넣을 수 있도록 초대 문구와 링크를 복사했어요!'
        : '공유 링크 복사에 실패했습니다.',
      copied ? 'default' : 'error',
    );
  };

  const openInstagramWithCopiedLink = async () => {
    const isMobile =
      typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    await copyText(pageUrl);
    if (isMobile) {
      showToast('청첩장 링크를 복사했어요! 스토리에서 이미지 선택 후 [링크 스티커]에 붙여넣어 주세요.');
      window.setTimeout(() => {
        window.location.href = 'instagram://story-camera';
      }, 300);
    } else {
      showToast('청첩장 링크가 복사되었습니다. 모바일 인스타그램에서 이미지를 올려 공유해 주세요.');
      window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    }
  };

  const handleInstagramStory = async () => {
    const isMobile =
      typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    let generated = cachedStoryRef.current;
    if (!generated) {
      setStoryLoading(true);
      generated = await ensureStoryCard();
      setStoryLoading(false);
    }

    if (!generated) {
      showToast('스토리 이미지를 생성하지 못했습니다.', 'error');
      return;
    }

    // 모바일: copyText()로 포커스/제스처를 깨지 않고 즉시 { files } 공유 시트 호출 (Instagram 스토리 바로 선택)
    if (isMobile) {
      const status = await shareStoryFileNative(generated.blob);
      if (status === 'shared') {
        void copyText(pageUrl);
        showToast('공유 완료! 청첩장 링크도 복사해 두었으니 [링크 스티커]에 붙여넣어 보세요.');
        return;
      }
      if (status === 'cancelled') {
        return;
      }
      // 카톡 인앱 등 파일 공유 미지원 브라우저에서는 이미지 미리보기 + 2단계 바로가기 모달 오픈
      void copyText(pageUrl);
      setStoryPreview(generated);
      return;
    }

    void copyText(pageUrl);
    setStoryPreview(generated);
  };

  const handleNativeStoryShare = async () => {
    if (!storyPreview) return;
    const status = await shareStoryFileNative(storyPreview.blob);
    if (status === 'shared') {
      void copyText(pageUrl);
      showToast('공유 완료! 청첩장 링크도 복사되었습니다.');
      return;
    }
    if (status === 'cancelled') return;

    downloadStoryImage(storyPreview.dataUrl);
    await openInstagramWithCopiedLink();
  };

  return (
    <Section id="share" kicker="SHARE" title="소중한 분들과 나누기" className={styles.section}>
      <div className={styles.card}>
        <div className={styles.actions}>
          {visibility.instagramShare && (
            <button
              type="button"
              className={styles.igBtn}
              disabled={storyLoading}
              onClick={() => void handleInstagramStory()}
            >
              <span aria-hidden="true">📸</span>
              <span>{storyLoading ? '스토리 카드 만드는 중…' : '인스타그램 스토리에 공유하기'}</span>
            </button>
          )}

          {visibility.kakaoShare && (
            <button
              type="button"
              className={styles.kakaoBtn}
              onClick={() => void handleKakaoShare()}
            >
              <span aria-hidden="true">💬</span>
              <span>카카오톡으로 공유하기</span>
            </button>
          )}

          {data.features.share.copyLink && (
            <Button variant="secondary" fullWidth onClick={handleCopyLink}>
              🔗 청첩장 주소(URL) 복사하기
            </Button>
          )}
        </div>
      </div>

      {hasValue(data.content.closingMessage) && (
        <p className={styles.closing}>{data.content.closingMessage}</p>
      )}

      <footer className={styles.footer}>
        <p className={styles.footerHandle}>@{handle}</p>
        <p className={styles.footerText}>
          {ceremony.compactEn}
          {venueName ? ` · ${venueName}` : ''}
        </p>
      </footer>

      {/* 인스타그램 스토리 카드 미리보기 & 공유 모달 */}
      {storyPreview && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="인스타그램 스토리 공유 카드"
          onClick={(e) => {
            if (e.target === e.currentTarget) setStoryPreview(null);
          }}
        >
          <div className={styles.modalCard}>
            <div className={styles.modalHead}>
              <h3 className={styles.modalTitle}>인스타그램 스토리 카드</h3>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setStoryPreview(null)}
                aria-label="닫기"
              >
                ✕
              </button>
            </div>

            <div className={styles.storyPreviewFrame}>
              <img
                src={storyPreview.dataUrl}
                alt="9:16 인스타그램 스토리 공유용 청첩장 카드"
                className={styles.storyImg}
              />
            </div>

            <p className={styles.storyGuide}>
              <strong>1)</strong> 이미지를 저장(또는 길게 눌러 사진에 저장)한 뒤{' '}
              <strong>2)</strong> 인스타그램 스토리를 열어 이미지를 올리고, 자동 복사된 주소를{' '}
              <strong>링크 스티커</strong>에 붙여넣으면 터치 시 청첩장으로 바로 연결됩니다.
            </p>

            <div className={styles.modalActions}>
              <Button
                variant="secondary"
                fullWidth
                onClick={() => {
                  downloadStoryImage(storyPreview.dataUrl);
                  showToast('스토리 카드 이미지를 저장했습니다.');
                }}
              >
                ① 스토리 이미지 저장 (PNG)
              </Button>
              <button
                type="button"
                className={styles.igBtn}
                onClick={() => void handleNativeStoryShare()}
              >
                ② 링크 복사 + 인스타그램 스토리 열기 ↗
              </button>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
