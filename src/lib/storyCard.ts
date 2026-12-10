export interface StoryCardOptions {
  groomName: string;
  brideName: string;
  dateEn: string;
  dateKo: string;
  venueName: string;
  handle: string;
  heroImageUrl?: string | null;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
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

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background gradient (warm ivory editorial)
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#FAF8F5');
  bg.addColorStop(1, '#F1EAE1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle top handle bar
  ctx.fillStyle = '#8A7B6C';
  ctx.font = '600 30px Pretendard, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`@${opts.handle}`, width / 2, 132);

  ctx.fillStyle = '#B89E8A';
  ctx.font = '500 24px Georgia, serif';
  ctx.fillText('SPRING GARDEN WEDDING INVITATION', width / 2, 180);

  // Polaroid / IG Feed Frame
  const frameX = 96;
  const frameY = 236;
  const frameW = width - 192;
  const frameH = 1140;

  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(38, 35, 32, 0.12)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 28);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Inner photo area
  const pad = 32;
  const photoX = frameX + pad;
  const photoY = frameY + pad;
  const photoW = frameW - pad * 2;
  const photoH = 920;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, 18);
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

  // Caption inside white polaroid bottom
  ctx.fillStyle = '#262320';
  ctx.font = '600 48px "Gowun Batang", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${opts.groomName}  ♥  ${opts.brideName}`, width / 2, photoY + photoH + 84);

  ctx.fillStyle = '#686058';
  ctx.font = '500 28px Pretendard, sans-serif';
  ctx.fillText(opts.dateEn, width / 2, photoY + photoH + 140);

  // Event details below frame
  ctx.fillStyle = '#262320';
  ctx.font = '600 36px Pretendard, sans-serif';
  ctx.fillText(opts.venueName, width / 2, 1500);

  ctx.fillStyle = '#686058';
  ctx.font = '400 30px Pretendard, sans-serif';
  ctx.fillText(opts.dateKo, width / 2, 1554);

  // Pill CTA badge
  ctx.fillStyle = '#262320';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 220, 1630, 440, 84, 42);
  ctx.fill();

  ctx.fillStyle = '#FAF8F5';
  ctx.font = '600 28px Pretendard, sans-serif';
  ctx.fillText('모바일 청첩장 보러가기', width / 2, 1682);

  ctx.fillStyle = '#9A9289';
  ctx.font = '400 24px Pretendard, sans-serif';
  ctx.fillText('링크 스티커를 붙여 공유해 주세요', width / 2, 1780);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return null;
  return { blob, dataUrl };
}

export async function shareStoryFileNative(blob: Blob, title: string, url: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  const file = new File([blob], 'wedding-story-invitation.png', { type: 'image/png' });
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };
  if (nav.canShare && !nav.canShare({ files: [file] })) {
    return false;
  }
  try {
    await navigator.share({
      title,
      text: `${title}\n${url}`,
      files: [file],
    });
    return true;
  } catch {
    return false;
  }
}

export function downloadStoryImage(dataUrl: string, filename = 'taewook-seungjun-story.png'): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
