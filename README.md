# 모바일 청첩장 웹앱 (`invitation`)

`WED-SPEC-001 v1.0` 명세서 기반의 모바일 우선(Mobile-First) 원페이지 청첩장 & 운영 대시보드입니다.
서버 운영 비용 0원(GitHub Pages + Google Apps Script + Google Sheets)과 **코드 수정 없는 데이터 교체(JSON/이미지)**, 그리고 **즉시 검증·수정 가능한 QA 하네스**를 목표로 설계되었습니다.

## 빠른 시작

```bash
npm install
npm run dev
```

- 청첩장 미리보기: `http://localhost:5273/invitation/`
- 신랑·신부 사진첩 (인스타그램 피드/그리드): `http://localhost:5273/invitation/album.html`
- 운영 대시보드 미리보기: `http://localhost:5273/invitation/admin.html`
- 프로덕션 빌드 미리보기(`npm run preview`): `http://localhost:4273/invitation/`
- 다른 프로젝트(예: `5173` 포트의 PWA 앱)와 포트·Service Worker 캐시가 충돌하지 않도록 전용 포트(`5273` / `4273`, `strictPort: true`)로 분리되어 있습니다.
- 개발 서버(`npm run dev`) 또는 URL 파라미터 `?qa=1`로 접속하면 우측 상단에 **QA 검증 패널**이 표시됩니다.
  - **데이터 프리셋 전환**: `실제 JSON` / `샘플 전체` / `주소만 (DATA-04)` / `미정값 (DATA-01)`
  - **로컬 Mock API**: Apps Script 배포 전에도 RSVP·방명록·대시보드(임시 암호 `demo-admin`) 전 기능을 검증할 수 있습니다.

## 원클릭 검증 파이프라인

```bash
npm run verify
```

다음 8단계를 순차 실행합니다:
1. `gallery:gen` — `public/images/gallery/` 스캔 → `public/data/gallery.json`
2. `ics:gen` — `public/data/wedding.json` → `public/wedding.ics`
3. `data:validate` — Zod 스키마 및 JSON 문법 검증
4. `typecheck` — TypeScript 타입 검사
5. `lint` — ESLint (`dangerouslySetInnerHTML` 금지 포함)
6. `test:unit` — Vitest + Testing Library 단위/QA 통합 테스트
7. `build` — Vite 프로덕션 빌드 (`index.html`, `admin.html`)
8. `verify:security` — `dist/` 민감정보 미포함(SEC-07) 및 초기 번들 용량(≤ 1.5MB) 검증

## 주요 문서
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — 시스템 구조 및 검증 체계
- [docs/CONTENT-GUIDE.md](./docs/CONTENT-GUIDE.md) — 코드 수정 없이 날짜/식장/사진/계좌 교체하는 방법
- [docs/QA-TESTCASES.md](./docs/QA-TESTCASES.md) — QA 체크리스트 및 자동화 매핑
- [apps-script/README.md](./apps-script/README.md) — Google Apps Script + Spreadsheet 배포 가이드
