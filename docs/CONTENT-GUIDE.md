# 콘텐츠 교체 가이드 (코드 수정 없음)

청첩장의 날짜·식장·인물·사진·계좌 정보는 **코드를 한 줄도 수정하지 않고** `public/data/wedding.json`과 `public/images/` 폴더만 교체하면 됩니다.

## 1. 날짜·예식장·인물 수정
1. `public/data/wedding.json`을 엽니다.
2. `ceremony.datetime`을 ISO 8601 + 타임존 오프셋 형식으로 수정합니다.
   - 예: `"2027-03-13T15:00:00+09:00"` (오프셋 `+09:00` 누락 시 검증 실패)
   - 달력, 요일, D-day, 구글 캘린더, `.ics` 파일이 모두 자동 갱신됩니다.
3. `"__TBD__"` 또는 `null`로 되어 있는 항목을 실제 값으로 채웁니다.
   - 비워둔 항목은 오류 없이 화면에서 자동으로 숨겨집니다.
   - 혼주가 고인인 경우 `deceased: true`로 설정하면 성함 앞에 `故 `가 자동 표시됩니다.

## 2. 사진 추가 및 교체
1. 메인 사진: `public/images/hero.jpg` (또는 `.png`/`.webp`)를 올리고 `wedding.json`의 `media.hero.src`를 `"/images/hero.webp"`로 지정합니다.
2. 갤러리 사진: `public/images/gallery/` 폴더에 `g01.jpg`, `g02.jpg` 순서대로 넣습니다.
3. 로컬 확인 시 `npm run prepare:data`를 실행하거나, `main` 브랜치에 push하면 GitHub Actions가 자동으로 WebP(1080px, 썸네일 400px) 변환과 `gallery.json` 생성을 수행합니다.

## 3. 지도 좌표 찾는 법
1. 구글 지도에서 예식장을 검색한 뒤 위치를 우클릭해 좌표를 복사합니다.
2. `ceremony.venue.coord.lat`, `lng`에 숫자로 입력합니다.

## 4. 수정 후 로컬 검증
```bash
npm run verify
```
스키마 오류가 있으면 정확한 필드 경로(`ceremony.datetime` 등)와 원인을 출력합니다.
