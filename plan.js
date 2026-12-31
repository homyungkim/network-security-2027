// 수업 진행 순서입니다. 교수 화면의 '수업 진행'과 모니터링 창, 학생 화면 위쪽에 나옵니다.
// min: 분, t: [영어, 한국어, 우르두어, 우즈베크어], go: 학생이 눌러서 갈 메뉴 (live, quiz, submit, review, propose, changes, ask)
const PLAN = {
  // 따로 적지 않은 주차는 이 순서를 씁니다.
  base: [
    { min: 40, go: "live", t: ["Lecture", "이론 강의", "لیکچر", "Maʼruza"] },
    { min: 10, go: "quiz", t: ["Quiz", "퀴즈", "کوئز", "Test"] },
    { min: 100, go: "review", t: ["Team talks and peer review", "팀 발표와 동료평가", "ٹیموں کی پیشکش اور جائزہ", "Jamoa taqdimotlari va baholash"] },
  ],
  weeks: {
    8: [{ min: 135, go: "", t: ["Draft talks and oral exam", "초안 발표와 개인 구술", "مسودے کی پیشکش اور زبانی امتحان", "Qoralama taqdimoti va ogʻzaki imtihon"] }],
    15: [{ min: 135, go: "", t: ["Paper talks and oral exam", "최종 논문 발표와 개인 구술", "مقالے کی پیشکش اور زبانی امتحان", "Maqola taqdimoti va ogʻzaki imtihon"] }],
  },
};
