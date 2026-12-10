import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { weddingSchema, gallerySchema } from '../src/schema/wedding.schema.ts';

function parseJsonWithLineInfo(filePath) {
  const raw = readFileSync(filePath, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const posMatch = message.match(/position (\d+)/);
    const lineMatch = message.match(/line (\d+)/);
    let location = '';
    if (lineMatch) {
      location = ` (line ${lineMatch[1]})`;
    } else if (posMatch) {
      const pos = Number(posMatch[1]);
      const upTo = raw.slice(0, pos);
      const line = upTo.split('\n').length;
      const col = upTo.length - upTo.lastIndexOf('\n');
      location = ` (line ${line}, column ${col})`;
    }
    throw new Error(`JSON 문법 오류 in ${filePath}${location}: ${message}`);
  }
}

function main() {
  const root = process.cwd();
  const weddingPath = resolve(root, 'public/data/wedding.json');
  const galleryPath = resolve(root, 'public/data/gallery.json');

  const weddingRaw = parseJsonWithLineInfo(weddingPath);
  const weddingResult = weddingSchema.safeParse(weddingRaw);
  if (!weddingResult.success) {
    console.error('❌ public/data/wedding.json 스키마 검증 실패:');
    for (const issue of weddingResult.error.issues) {
      console.error(`  - [${issue.path.join('.') || 'root'}] ${issue.message}`);
    }
    process.exit(1);
  }
  console.log('✅ public/data/wedding.json 스키마 검증 통과');

  try {
    const galleryRaw = parseJsonWithLineInfo(galleryPath);
    const galleryResult = gallerySchema.safeParse(galleryRaw);
    if (!galleryResult.success) {
      console.error('❌ public/data/gallery.json 스키마 검증 실패:');
      for (const issue of galleryResult.error.issues) {
        console.error(`  - [${issue.path.join('.') || 'root'}] ${issue.message}`);
      }
      process.exit(1);
    }
    console.log(`✅ public/data/gallery.json 검증 통과 (${galleryResult.data.items.length}개 항목)`);
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') {
      console.log('ℹ️ public/data/gallery.json 없음 — 갤러리 섹션 자동 숨김 모드');
    } else {
      throw err;
    }
  }
}

main();
