# 테스트 허브

## 새 테스트 추가
1. `danto/` 폴더를 복사해 새 폴더(영문 slug)를 만든다.
2. `data.js` 의 META, STATS, QUESTIONS, RESULTS 를 바꾼다. 결과 id 는 영문, 키는 STATS 개수만큼의 0/1.
   STATS 가 3개면 결과 8개. 각 축의 가중치 합은 홀수여야 동점이 없다.
3. `index.html` 의 title, description, og 태그, data.js 경로를 바꾼다.
4. `og.png` (1200x630)를 넣는다.
5. `assets/tests.js` 맨 위에 한 줄 추가한다.

`assets/quiz.js`, `common.css`, `ads.js` 는 공통 파일이라 테스트마다 고치지 않는다.
캐릭터 표정: party moon glasses heart laugh huh target side (assets/mascot.js)

## 말투
20대 단톡방/X 감성. 짧게, 현실 고증, 약간 킹받게. 욕설·외모/성별/지역 비하 금지.

## 배포 전 바꿀 것
- 사이트 주소: danto-test.vercel.app (도메인 연결 시 모든 index.html에서 교체)
- `CONTACT-EMAIL` (privacy/index.html)
