# 아키텍처 및 검증 중심 개발 구조 (WED-SPEC-001 v1.0)

## 1. 시스템 구성
- **프론트엔드**: Vite + React 18 + TypeScript + CSS Modules + CSS Variables (`src/styles/tokens.json` 단일 출처)
- **데이터 레이어 (No-Code 교체)**: `public/data/wedding.json` + `public/data/gallery.json` + `src/schema/wedding.schema.ts` (Zod 런타임/빌드 검증)
- **Graceful Degradation 엔진**: `src/lib/visibility.ts` (`computeSectionVisibility`)가 WED-SPEC-001 7.4 조건표를 단일 함수로 계산하며, UI·QA 툴바·단위 테스트가 모두 이 함수를 공유합니다.
- **백엔드 API**: `apps-script/Code.gs` (Google Apps Script Web App + Google Spreadsheet 4개 시트)
- **운영 대시보드**: `/admin.html` (`src/Admin.tsx`), `sessionStorage` 토큰 인증 + 60초 자동 갱신 + CSV(UTF-8 BOM) 추출

## 2. 검증하며 수정할 수 있는 3계층 구조
1. **실시간 브라우저 QA 검증 (`npm run dev` 또는 `?qa=1`)**
   - 우측 상단 **QA 검증 패널 (`src/dev/QaToolbar.tsx`)**에서 코드를 건드리지 않고 데이터 프리셋(`실제 JSON` / `샘플 전체` / `주소만` / `미정값`)과 로컬 Mock API를 즉시 전환할 수 있습니다.
   - 7.4 섹션 렌더링 매트릭스(표시/숨김 상태)를 실시간으로 확인할 수 있습니다.
   - `/admin.html?qa=1`에서 로컬 Mock API(`demo-admin`)로 RSVP 집계·검색·CSV·방명록 숨김을 바로 검증할 수 있습니다.
2. **자동화 테스트 스위트 (`npm run test:unit`)**
   - `tests/unit/qa-data.test.tsx`: DATA-01 ~ DATA-15 검증
   - `tests/unit/qa-func-sec.test.tsx`: FUNC, COMPAT-03(카톡 인앱), SEC-01/02/04/06 검증
   - `tests/unit/qa-admin.test.tsx`: ADMIN-01 ~ ADMIN-08 검증
3. **단일 원클릭 통합 검증 (`npm run verify`)**
   - `gallery:gen` → `ics:gen` → `data:validate` → `typecheck` → `lint` → `test:unit` → `build` → `verify:security` (SEC-07, PERF-04)

## 3. 보안 설계 요약
- ESLint 규칙으로 `dangerouslySetInnerHTML` 사용을 컴파일/린트 단계에서 차단합니다.
- `scripts/verify-security.mjs`가 `dist/` 빌드 산출물에 민감 토큰(`ADMIN_TOKEN`, `SHEET_ID`) 미포함 및 초기 용량(≤ 1.5MB)을 자동 검사합니다.
- Apps Script `POST` 요청은 CORS Preflight 회피를 위해 `Content-Type: text/plain;charset=utf-8`을 사용합니다.
