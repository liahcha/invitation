# QA 검증 체크리스트 & 자동화 매핑 (WED-SPEC-001 Section 10)

## 1. 자동화 검증 완료 항목 (`npm run verify`)
| 영역 | 테스트 ID | 테스트 파일 / 스크립트 |
|---|---|---|
| 데이터 구조 | DATA-01 ~ DATA-05, DATA-07 ~ DATA-12, DATA-15 | `tests/unit/qa-data.test.tsx` |
| JSON 문법/스키마 | DATA-08, DATA-13 | `scripts/validate-data.mjs` |
| 기능 (캘린더/D-day/RSVP/방명록) | FUNC-02, 03, 13, 14, 16, 18, 19, 20, 22, 25, 26 | `tests/unit/qa-func-sec.test.tsx` |
| 호환성 (카톡 인앱 지도 분기) | COMPAT-03 | `tests/unit/qa-func-sec.test.tsx` |
| 대시보드 | ADMIN-01 ~ ADMIN-08 | `tests/unit/qa-admin.test.tsx` |
| 보안 (XSS/해시미노출/허니팟/금칙어) | SEC-01, 02, 04, 06 | `tests/unit/qa-func-sec.test.tsx` |
| 번들 보안 & 용량 | SEC-07, PERF-04 | `scripts/verify-security.mjs` |

## 2. 수동/실기기 확인 체크리스트 (릴리즈 전 G5/G6)
- [ ] iOS 카카오톡 인앱 브라우저 진입, 스크롤, 지도, 링크 복사, `.ics` 안내 확인
- [ ] Android 카카오톡 인앱 브라우저 진입, 라이트박스 뒤로가기(`COMPAT-06`) 확인
- [ ] 실제 사진 반영 후 Lighthouse Performance ≥ 90 / Accessibility ≥ 95 확인
- [ ] 계좌번호 1원 실송금 검증 (`CONT-07`)
- [ ] 구글 스프레드시트 공유 권한 2인 한정 & 링크 공유 해제 확인 (`SEC-08`)
- [ ] 50대 이상 테스터 2명 가독성·터치 편의성 확인 (`R-08`)
