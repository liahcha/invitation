export interface StoryCardOptions {
  groomName: string;
  brideName: string;
  dateEn: string;
  dateKo: string;
  venueName: string;
  handle: string;
  heroImageUrl?: string | null;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    // Same-origin 이미지는 crossOrigin 설정 없이도 taint되지 않음
    if (/^https?:\/\//i.test(src) && typeof window !== 'undefined' && !src.startsWith(window.location.origin)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * 9:16 인스타그램 스토리 공유용 웨딩 카드 PNG 생성 (1080 x 1920)
 */
export async function generateInstagramStoryBlob(
  opts: StoryCardOptions,
): Promise<{ blob: Blob; dataUrl: string } | null> {
  if (typeof document === 'undefined') return null;

  try {
    const width = 1080;
    const height = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Warm ivory editorial gradient
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#FAF8F5');
    bg.addColorStop(1, '#F1EAE1');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Top handle
    ctx.fillStyle = '#8A7B6C';
    ctx.font = '600 32px -apple-system, Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`@${opts.handle}`, width / 2, 130);

    ctx.fillStyle = '#B89E8A';
    ctx.font = '500 24px Georgia, serif';
    ctx.fillText('SPRING GARDEN WEDDING INVITATION', width / 2, 178);

    // Polaroid card frame
    const frameX = 96;
    const frameY = 232;
    const frameW = width - 192;
    const frameH = 1140;

    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(38, 35, 32, 0.12)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 14;
    roundRectPath(ctx, frameX, frameY, frameW, frameH, 28);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Photo inside frame
    const pad = 32;
    const photoX = frameX + pad;
    const photoY = frameY + pad;
    const photoW = frameW - pad * 2;
    const photoH = 920;

    ctx.save();
    roundRectPath(ctx, photoX, photoY, photoW, photoH, 18);
    ctx.clip();

    const img = opts.heroImageUrl ? await loadImage(opts.heroImageUrl) : null;
    if (img) {
      drawCoverImage(ctx, img, photoX, photoY, photoW, photoH);
    } else {
      ctx.fillStyle = '#EFE8DF';
      ctx.fillRect(photoX, photoY, photoW, photoH);
      ctx.fillStyle = '#8A7B6C';
      ctx.font = '400 44px Georgia, serif';
      ctx.fillText('SAVE THE DATE', width / 2, photoY + photoH / 2);
    }
    ctx.restore();

    // Couple names & date inside white polaroid bottom
    ctx.fillStyle = '#262320';
    ctx.font = '700 48px "Gowun Batang", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${opts.groomName}  ♥  ${opts.brideName}`, width / 2, photoY + photoH + 86);

    ctx.fillStyle = '#686058';
    ctx.font = '500 28px -apple-system, Pretendard, sans-serif';
    ctx.fillText(opts.dateEn, width / 2, photoY + photoH + 142);

    // Venue & Korean date
    ctx.fillStyle = '#262320';
    ctx.font = '700 38px -apple-system, Pretendard, sans-serif';
    ctx.fillText(opts.venueName, width / 2, 1498);

    ctx.fillStyle = '#686058';
    ctx.font = '400 30px -apple-system, Pretendard, sans-serif';
    ctx.fillText(opts.dateKo, width / 2, 1554);

    // Link Sticker hint pill
    ctx.fillStyle = '#262320';
    roundRectPath(ctx, width / 2 - 230, 1626, 460, 86, 43);
    ctx.fill();

    ctx.fillStyle = '#FAF8F5';
    ctx.font = '600 28px -apple-system, Pretendard, sans-serif';
    ctx.fillText('모바일 청첩장 보러가기', width / 2, 1680);

    ctx.fillStyle = '#8A7B6C';
    ctx.font = '400 24px -apple-system, Pretendard, sans-serif';
    ctx.fillText('위 버튼 위에 링크 스티커를 붙여 공유해 주세요', width / 2, 1776);

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise<Blob | null>((resolve) => {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob((b) => resolve(b), 'image/png');
      } else {
        resolve(null);
      }
    });
    if (!blob) return null;
    return { blob, dataUrl };
  } catch {
    return null;
  }
}

export type NativeStoryShareStatus = 'shared' | 'cancelled' | 'unsupported';

/**
 * 중요: iOS Safari / Android Chrome 공유 시트에서 'Instagram(스토리)'이 정상 노출되려면
 * text/url 없이 files([PNG])만 전달해야 한다.
 */
export async function shareStoryFileNative(blob: Blob): Promise<NativeStoryShareStatus> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return 'unsupported';
  }
  const file = new File([blob], 'taewook-liah-story.png', { type: 'image/png' });
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };
  if (typeof nav.canShare === 'function' && !nav.canShare({ files: [file] })) {
    return 'unsupported';
  }
  try {
    await navigator.share({ files: [file] });
    return 'shared';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

export function downloadStoryImage(dataUrl: string, filename = 'taewook-liah-story.png'): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
