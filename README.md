# 네트워크보안 강의 홈페이지 (2027-1)

서버와 데이터베이스가 없는 정적 웹사이트입니다. 파일 다섯 개(index.html, site.css, app.js, course.js, lang.js)를 어느 웹 호스팅에 올려도 그대로 열립니다.

## 매주 고치는 곳: `course.js`

- `currentWeek`: 이번 주차 숫자 (개강 전은 0)
- `notices`: 공지. `["영어", "한국어"],` 한 줄을 맨 위에 추가
- `links`: 강의자료, 퀴즈, 과제 제출, 동료평가 주소. `url` 의 따옴표 안에 https 주소를 넣으면 버튼이 열림
- `draft`: 내용이 확정되면 `false`

## 언어

영어와 한국어는 `course.js` 와 `index.html` 에, 우르두어와 우즈베크어는 `lang.js` 에 있습니다. 새 공지를 영어와 한국어로만 적으면 나머지 두 언어에서는 영어로 보입니다. 번역까지 넣으려면 `lang.js` 에 같은 영어 문장으로 한 줄을 추가합니다.

## 올리지 말 것

이 사이트는 누구나 볼 수 있습니다. 학생 이름, 연락처, 점수, 제출물, 저작권이 있는 자료는 넣지 않습니다.

## 파일을 고친 뒤

방문한 사람의 브라우저는 파일을 최대 10분 동안 기억합니다. `course.js` 만 고쳤다면 10분 뒤 새로고침하면 보입니다. `app.js`, `site.css`, `lang.js` 를 고쳤다면 `index.html` 안의 `?v=` 뒤 글자도 모두 새 값으로 바꿉니다. 그래야 새 화면과 예전 파일이 섞이지 않습니다.

## 수업 참여 화면 (class.html)
- 데이터베이스는 Firebase Firestore 무료(Spark) 요금제입니다. `firebase-config.js`에 웹 앱 설정값을 넣습니다.
- 접근 권한은 `firestore.rules`이고, Firebase 콘솔 > Firestore > 규칙에 같은 내용을 게시해야 적용됩니다.
- 교수 계정: 한 번 로그인하면 나오는 ID로 콘솔에서 `admins` 컬렉션에 문서를 만듭니다. 홈페이지에서는 교수 계정을 만들 수 없습니다.
- 교수용 모니터링 창은 `class.html?view=monitor`, 주차별 진행 순서는 `plan.js`입니다.
- 요약 카드는 `cards.js`, 우르두어와 우즈베크어는 `room-lang.js`입니다.
- `vendor/firebase.js`는 Firebase 공식 SDK를 한 파일로 묶은 것입니다.
- 학생 이름, 점수, CSV는 이 공개 저장소에 올리지 않습니다.
