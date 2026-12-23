# 테스트 허브

## 새 테스트 추가 (폴더 없이 파일만)
1. `danto.js`, `danto.html` 을 복사해 `새이름.js`, `새이름.html` 로 만든다. 주소는 `/새이름/` 이 된다.
2. js 의 META, STATS, QUESTIONS, RESULTS 를 바꾼다. 결과 id 는 영문, 키는 STATS 개수만큼의 0/1.
   15문항, 축마다 5문항(홀수라 동점 없음).
3. html 의 title, description, og 태그, js 경로를 바꾼다.
4. `og-새이름.png` (1200x630)를 넣는다.
5. `tests.js` 맨 위에 한 줄 추가한다.

`quiz.js`, `common.css`, `ads.js` 는 공통 파일. 캐릭터 표정은 `mascot.js` 참고.

## 말투
20대 단톡방/X 감성. 짧게, 현실 고증, 약간 킹받게. 욕설·외모/성별/지역 비하 금지.

## 배포 전 바꿀 것
- 사이트 주소: danto-test.vercel.app (도메인 연결 시 모든 html에서 교체)
- `CONTACT-EMAIL` (privacy.html)

## 결과 상세 글
- 각 js 끝의 `MORE` = { 결과id: [자세히, 이런 장면, 좋은 점, 조심할 점] }
- 같은 해설을 html 의 `<section class="guide">` 에도 넣는다 (검색·광고 심사용). 문구를 고치면 둘 다 고친다.
