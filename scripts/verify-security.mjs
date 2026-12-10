import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const DIST_FORBIDDEN_PATTERNS = [
  /ADMIN_TOKEN/i,
  /SHEET_ID/i,
];

const SRC_FORBIDDEN_PATTERNS = [
  /dangerouslySetInnerHTML/,
  /ADMIN_TOKEN/,
];

const MAX_INITIAL_BYTES = 1.5 * 1024 * 1024; // 1.5MB (PERF-04)

function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function main() {
  const root = process.cwd();
  const distDir = resolve(root, 'dist');
  const srcDir = resolve(root, 'src');
  if (!existsSync(distDir)) {
    console.error('❌ dist 폴더가 없습니다. 먼저 npm run build를 실행하세요.');
    process.exit(1);
  }

  let violations = 0;

  // 1. 소스 코드 내 금지 패턴 검사 (XSS dangerouslySetInnerHTML, 하드코딩 토큰)
  for (const file of walk(srcDir)) {
    const ext = extname(file).toLowerCase();
    if (['.ts', '.tsx', '.js', '.jsx'].includes(ext)) {
      const content = readFileSync(file, 'utf-8');
      for (const pattern of SRC_FORBIDDEN_PATTERNS) {
        if (pattern.test(content)) {
          console.error(`❌ 소스 보안 검사 실패: ${file} 에서 금지 패턴 ${pattern} 발견`);
          violations++;
        }
      }
    }
  }

  // 2. 빌드 산출물 내 민감정보 미포함 (SEC-07) 및 번들 용량 예산 (PERF-04) 검사
  let totalAssetBytes = 0;
  for (const file of walk(distDir)) {
    const size = statSync(file).size;
    const ext = extname(file).toLowerCase();
    if (['.js', '.css', '.html'].includes(ext)) {
      totalAssetBytes += size;
      const content = readFileSync(file, 'utf-8');
      for (const pattern of DIST_FORBIDDEN_PATTERNS) {
        if (pattern.test(content)) {
          console.error(`❌ 번들 보안 검사 실패 (SEC-07): ${file} 에서 금지 패턴 ${pattern} 발견`);
          violations++;
        }
      }
    }
  }

  const totalKB = (totalAssetBytes / 1024).toFixed(1);
  if (totalAssetBytes > MAX_INITIAL_BYTES) {
    console.error(`❌ 번들 크기 초과 (PERF-04): ${totalKB}KB > 1536KB`);
    violations++;
  } else {
    console.log(`✅ 초기 JS/CSS/HTML 총 용량: ${totalKB}KB (기준 ≤ 1536KB)`);
  }

  if (violations > 0) {
    process.exit(1);
  }
  console.log('✅ 보안 및 번들 예산 검사 통과 (SEC-07, PERF-04)');
}

main();
