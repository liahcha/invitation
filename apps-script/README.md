# Google Drive ("Wedding Invitation" 폴더) & Apps Script 배포 가이드

`liah.cha@gmail.com` 님과 공유된 Google Drive **"Wedding Invitation"** 폴더 안에 방명록·RSVP 시트와 HTML 대시보드 파일이 이미 생성되어 있습니다.

- **공유 폴더**: `Wedding Invitation` (`1lVp_2qzQKOLxJ_tQmgQap5rdBaGtJhwg`)
- **DB 스프레드시트**: `wedding-db-2027` (`1BG57wt1rwTmgAg6oWe7ejzSF8If7YmUyqyaWGwWryKc`)
  - 시트 4종(`guestbook`, `rsvp`, `log`, `summary` 자동 집계 수식) 사전 생성 완료
- **보관용 HTML 대시보드**: `wedding-admin-dashboard.html`

## 1. Apps Script 연결 (스프레드시트에서 바로 열기)
1. [wedding-db-2027 스프레드시트](https://docs.google.com/spreadsheets/d/1BG57wt1rwTmgAg6oWe7ejzSF8If7YmUyqyaWGwWryKc/edit)를 열고 상단 메뉴 **확장 프로그램 → Apps Script**를 클릭합니다.
2. `apps-script/Code.gs` 전체 내용을 붙여넣고 저장합니다.
3. ⚙️ **프로젝트 설정 → 스크립트 속성**에 아래 항목을 등록합니다:
   - `SHEET_ID`: `1BG57wt1rwTmgAg6oWe7ejzSF8If7YmUyqyaWGwWryKc`
   - `FOLDER_ID`: `1lVp_2qzQKOLxJ_tQmgQap5rdBaGtJhwg`
   - `PUBLIC_TOKEN`: 임의의 공개 쓰기 토큰 (예: 32자 랜덤 문자열)
   - `ADMIN_TOKEN`: 신랑·신부 전용 관리자 토큰 (클라이언트 코드에는 절대 포함하지 않음)
   - `SALT`: 비밀번호/IP 해시용 랜덤 문자열
4. *(선택)* `setupWeddingDriveWorkspace`를 실행하면 폴더/시트 구성을 재확인하고 최신 백업 HTML을 생성합니다.

## 2. 웹 앱 배포
1. **배포 → 새 배포 → 유형: 웹 앱**
   - 다음 사용자 권한으로 실행: **나**
   - 액세스 권한이 있는 사용자: **모든 사용자**
2. 발급된 `/exec` URL과 `PUBLIC_TOKEN`을 `public/data/wedding.json`의 `api.endpoint`, `api.publicToken`에 입력합니다.
3. 이후 운영 대시보드(`/admin.html`) 상단의 **Drive 폴더 백업** 버튼을 누를 때마다 `"Wedding Invitation"` 폴더의 `wedding-guestbook-archive.html`이 최신 방명록·RSVP 내용으로 자동 갱신됩니다.
4. 오프라인 보관용으로 **HTML 아카이브 저장** 버튼을 눌러 단일 HTML 파일을 내려받아 직접 폴더에 저장할 수도 있습니다.
