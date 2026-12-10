import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';

const SOURCE_EXTS = new Set(['.jpg', '.jpeg', '.png']);
const MAX_DIMENSION = 1080;
const THUMB_DIMENSION = 420;
const MAX_BYTES = 200 * 1024;

async function convertToWebp(sharp, srcPath, outPath, maxDim) {
  let quality = 80;
  while (quality >= 48) {
    await sharp(srcPath)
      .rotate()
      .resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true })
      .webp({ quality })
      .toFile(outPath);
    const size = statSync(outPath).size;
    if (size <= MAX_BYTES || quality <= 52) {
      return { size, quality };
    }
    quality -= 8;
  }
  return { size: statSync(outPath).size, quality: 48 };
}

async function main() {
  const root = process.cwd();
  const imagesDir = resolve(root, 'public/images');
  const galleryDir = resolve(imagesDir, 'gallery');
  const thumbDir = resolve(galleryDir, 'thumb');

  if (!existsSync(imagesDir)) {
    console.log('ℹ️ public/images 폴더 없음 — 이미지 최적화 건너뜀');
    return;
  }

  let sharp;
  try {
    ({ default: sharp } = await import('sharp'));
  } catch {
    console.warn('⚠️ sharp 미설치 — 이미지 최적화를 건너뜁니다.');
    return;
  }

  // Root single editorial images: hero, walking-guide
  for (const name of ['hero', 'walking-guide']) {
    for (const ext of SOURCE_EXTS) {
      const rawPath = resolve(imagesDir, `${name}${ext}`);
      if (existsSync(rawPath)) {
        const outPath = resolve(imagesDir, `${name}.webp`);
        const { size, quality } = await convertToWebp(sharp, rawPath, outPath, MAX_DIMENSION);
        console.log(`✅ ${name}.webp (${(size / 1024).toFixed(1)}KB, q=${quality})`);
        break;
      }
    }
  }

  // Gallery images
  if (!existsSync(galleryDir)) {
    console.log('ℹ️ public/images/gallery 폴더 없음 — 갤러리 최적화 건너뜀');
    return;
  }

  mkdirSync(thumbDir, { recursive: true });
  const files = readdirSync(galleryDir, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && SOURCE_EXTS.has(extname(entry.name).toLowerCase()),
  );

  if (files.length === 0) {
    console.log('ℹ️ 변환할 원본 갤러리 이미지 없음');
    return;
  }

  for (const entry of files) {
    const stem = basename(entry.name, extname(entry.name));
    const srcPath = resolve(galleryDir, entry.name);
    const webpPath = resolve(galleryDir, `${stem}.webp`);
    const thumbPath = resolve(thumbDir, `${stem}.webp`);

    const { size, quality } = await convertToWebp(sharp, srcPath, webpPath, MAX_DIMENSION);
    await convertToWebp(sharp, srcPath, thumbPath, THUMB_DIMENSION);
    const warn = size > MAX_BYTES ? ' ⚠️ >200KB' : '';
    console.log(`✅ gallery/${stem}.webp (${(size / 1024).toFixed(1)}KB, q=${quality})${warn}`);
  }
}

main();
