import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';

const IMAGE_EXTS = new Set(['.webp', '.jpg', '.jpeg', '.png']);

const DEFAULT_META = {
  g01: {
    alt: '봄 숲길을 함께 걷는 신랑 이태욱과 신부 차승준',
    caption: '따스한 햇살 아래 나란히 걷던 오후, 우리 두 사람의 첫 번째 봄날 🌿',
    location: '서울시립대 자작마루',
    takenAt: '2026. 10',
    likes: 128,
  },
  g02: {
    alt: '웨딩 반지를 끼고 마주 잡은 두 손',
    caption: '서로의 손을 꼭 잡고 평생을 약속한 순간 💍',
    location: '서울',
    takenAt: '2026. 10',
    likes: 104,
  },
  g03: {
    alt: '푸른 숲속 야외 정원 웨딩 아치와 예식 공간',
    caption: '4월 25일 오전 11시 30분, 소중한 분들을 맞이할 봄날의 정원 ✨',
    location: '서울시립대 자작마루',
    takenAt: '2026. 11',
    likes: 119,
  },
  g04: {
    alt: '따뜻한 햇살 스튜디오에서 마주 본 신랑과 신부',
    caption: '같은 곳을 바라보며 미소 짓는 모든 날이 오늘 같기를 🤍',
    location: '서울 스튜디오',
    takenAt: '2026. 11',
    likes: 146,
  },
  g05: {
    alt: '하얀 꽃잎이 흩날리는 잔디밭 위 신랑과 신부',
    caption: '축복의 꽃잎처럼 환하게 피어날 우리의 새로운 시작을 함께해 주세요 🌸',
    location: '서울시립대 자작마루',
    takenAt: '2026. 12',
    likes: 172,
  },
  g06: {
    alt: '봄 나무 벤치에 나란히 앉아 미소 짓는 신랑과 신부',
    caption: '잠시 쉬어가는 벤치 위에서도 서로를 바라보며 웃던 오후 🍃',
    location: '봄날의 산책로',
    takenAt: '2026. 12',
    likes: 135,
  },
  g07: {
    alt: '하얀 튤립 부케와 두 잔의 샴페인 테이블 세팅',
    caption: '함께 건배할 소중한 날을 기다리며 🥂',
    location: '서울시립대 자작마루',
    takenAt: '2026. 12',
    likes: 112,
  },
  g08: {
    alt: '햇살이 비치는 정원 돌길을 손잡고 걷는 두 사람의 뒷모습',
    caption: '앞으로 걸어갈 수많은 계절을 늘 지금처럼 함께 걸어가겠습니다 🤍',
    location: '서울시립대로 163',
    takenAt: '2026. 12',
    likes: 158,
  },
  g09: {
    alt: '노을빛 아래 환하게 웃고 있는 신랑 이태욱과 신부 차승준',
    caption: '2027년 4월 25일, 가장 따뜻한 미소로 맞이할게요 ✨',
    location: '서울시립대 자작마루',
    takenAt: '2026. 12',
    likes: 189,
  },
};

async function getDimensions(filePath) {
  try {
    const { default: sharp } = await import('sharp');
    const meta = await sharp(filePath).metadata();
    return { width: meta.width || 1080, height: meta.height || 1080 };
  } catch {
    return { width: 1080, height: 1080 };
  }
}

function readExistingMeta(outPath) {
  const map = new Map();
  if (!existsSync(outPath)) return map;
  try {
    const parsed = JSON.parse(readFileSync(outPath, 'utf-8'));
    for (const item of parsed.items ?? []) {
      if (item && item.id) map.set(item.id, item);
    }
  } catch {
    // Ignore parse error on existing file
  }
  return map;
}

async function main() {
  const root = process.cwd();
  const galleryDir = resolve(root, 'public/images/gallery');
  const thumbDir = resolve(galleryDir, 'thumb');
  const outPath = resolve(root, 'public/data/gallery.json');

  mkdirSync(resolve(root, 'public/data'), { recursive: true });
  const existingMap = readExistingMeta(outPath);

  if (!existsSync(galleryDir)) {
    writeFileSync(outPath, JSON.stringify({ items: [] }, null, 2) + '\n', 'utf-8');
    console.log('ℹ️ public/images/gallery 없음 — 빈 gallery.json 생성');
    return;
  }

  const files = readdirSync(galleryDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IMAGE_EXTS.has(extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const byStem = new Map();
  for (const file of files) {
    const ext = extname(file).toLowerCase();
    const stem = basename(file, extname(file));
    const existing = byStem.get(stem);
    if (!existing || ext === '.webp') {
      byStem.set(stem, file);
    }
  }

  const selected = Array.from(byStem.values()).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );

  const items = [];
  for (let i = 0; i < selected.length; i++) {
    const file = selected[i];
    const stem = basename(file, extname(file));
    const fullPath = resolve(galleryDir, file);
    const { width, height } = await getDimensions(fullPath);
    const thumbFile = existsSync(resolve(thumbDir, `${stem}.webp`))
      ? `images/gallery/thumb/${stem}.webp`
      : `images/gallery/${file}`;

    const prev = existingMap.get(stem);
    const fallback = DEFAULT_META[stem] || {};

    items.push({
      id: stem,
      src: `images/gallery/${file}`,
      thumb: thumbFile,
      alt: prev?.alt || fallback.alt || `웨딩 촬영 사진 ${i + 1}`,
      caption: prev?.caption || fallback.caption,
      location: prev?.location || fallback.location,
      takenAt: prev?.takenAt || fallback.takenAt,
      likes: prev?.likes ?? fallback.likes ?? 90 + i * 11,
      width,
      height,
      order: i + 1,
    });
  }

  writeFileSync(outPath, JSON.stringify({ items }, null, 2) + '\n', 'utf-8');
  console.log(`✅ Generated public/data/gallery.json (${items.length}개 항목)`);
}

main();
