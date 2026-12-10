import { useState } from 'react';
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

  if (!visibility.shareSection) return null;

  const ceremony = parseCeremony(data.ceremony.datetime, data.ceremony.durationMinutes);
  const groomName = hasValue(data.couple.groom.name) ? data.couple.groom.name : '신랑';
  const brideName = hasValue(data.couple.bride.name) ? data.couple.bride.name : '신부';
  const venueName = hasValue(data.ceremony.venue.name) ? data.ceremony.venue.name : '';
  const handle = hasValue(data.content.instagramHandle)
    ? data.content.instagramHandle
    : 'taewook.liah';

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

  const handleInstagramStory = async () => {
    setStoryLoading(true);
    const heroUrl = hasValue(data.media.hero.src) ? resolveAssetUrl(data.media.hero.src) : null;
    const generated = await generateInstagramStoryBlob({
      groomName,
      brideName,
      dateEn: ceremony.compactEn,
      dateKo: ceremony.fullKo,
      venueName: venueName || 'WEDDING GARDEN',
      handle,
      heroImageUrl: heroUrl,
    });
    setStoryLoading(false);

    if (!generated) {
      showToast('스토리 이미지를 생성하지 못했습니다.', 'error');
      return;
    }

    // 링크 스티커용 URL도 함께 복사
    await copyText(pageUrl);
    setStoryPreview(generated);
  };

  const handleNativeStoryShare = async () => {
    if (!storyPreview) return;
    const shared = await shareStoryFileNative(storyPreview.blob, shareTitle, pageUrl);
    if (!shared) {
      downloadStoryImage(storyPreview.dataUrl);
      showToast('스토리 이미지를 저장했어요! 인스타그램 스토리에서 이미지를 선택하고 복사된 링크를 붙여주세요.');
    }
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
              청첩장 링크가 클립보드에 복사되었습니다. 이미지를 저장하거나 공유한 뒤 인스타그램 스토리의 <strong>링크 스티커</strong>에 붙여넣어 주세요!
            </p>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.igBtn}
                onClick={() => void handleNativeStoryShare()}
              >
                스토리 공유 / 이미지 저장
              </button>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  downloadStoryImage(storyPreview.dataUrl);
                  showToast('스토리 카드 PNG를 저장했습니다.');
                }}
              >
                PNG 이미지 다운로드
              </Button>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
