// 교수님이 학기 중에 고치는 파일입니다. 따옴표 안의 글자만 바꾸면 됩니다.
// [영어, 한국어] 순서로 적습니다.
const COURSE = {
  teams: 9, // 조 수. 바꾸면 조를 고르는 칸이 함께 바뀜(최대 12). 발표 배정은 talks.js와 rota에서 따로 고침
  // 수업 일정의 처음 값입니다. 교수 화면의 '수업 일정'에서 저장하면 그 값이 먼저 쓰입니다. temp 는 확정 전이라는 뜻입니다.
  schedule: { first: "2027-03-02", start: "18:00", end: "20:40", room: "제2호관 322", temp: false },
  currentWeek: 0,          // 0이면 일정의 날짜를 보고 이번 주차를 스스로 고릅니다. 직접 정하려면 1~15를 적습니다.
  draft: true,             // 내용이 확정되면 false 로 바꾸면 '초안' 띠가 사라집니다.

  // 공지: 맨 위가 가장 최근입니다.
  notices: [
    ["The class time and room are at the top of this page. They may still change before the first class.",
     "수업 시간과 강의실은 이 화면 맨 위에 있습니다. 첫 수업 전까지 바뀔 수 있습니다."],
  ],

  // 주소를 넣으면 버튼이 열립니다. 비워 두면 '아직 열리지 않음'으로 보입니다.
  // 홈페이지 사용법 영상. id에 YouTube 주소의 영상 번호 11자를 넣으면 첫 화면에 나옴. 비어 있으면 보이지 않음. s는 길이(초), 그림은 vid/번호.jpg
  videos: [
    { n: 1, id: "wD5vF8yD3ak", s: 102, name: ["Sign in and register", "로그인과 등록", "لاگ اِن اور رجسٹریشن", "Kirish va roʻyxatdan oʻtish"], note: ["Sign in with Google and join the class", "Google 계정으로 로그인하고 수강생으로 등록하기", "Google سے لاگ اِن کریں اور کلاس میں شامل ہوں", "Google orqali kirish va guruhga qoʻshilish"] },
    { n: 2, id: "aBUfqzllf8A", s: 92, name: ["During class", "수업 시간에 쓰는 법", "کلاس کے دوران", "Dars paytida"], note: ["Captions, quizzes and questions", "번역 자막, 퀴즈, 질문하기", "سب ٹائٹل، کوئز اور سوالات", "Subtitr, test va savollar"] },
    { n: 3, id: "CQYZnYXswTI", s: 86, name: ["Talks and hand-in", "발표 준비와 과제 제출", "پیشکش اور کام جمع کرانا", "Taqdimot va ish topshirish"], note: ["Prepare your team talk, step by step", "조별 발표를 순서대로 준비하기", "ٹیم کی پیشکش قدم بہ قدم تیار کریں", "Jamoa taqdimotini bosqichma-bosqich tayyorlash"] },
    { n: 4, id: "XJ5V-8VsvHA", s: 73, name: ["Files and review", "강의자료와 복습", "لیکچر کا مواد اور دہرائی", "Dars materiallari va takrorlash"], note: ["Study before and after class", "수업 전후에 혼자 공부하기", "کلاس سے پہلے اور بعد میں پڑھیں", "Darsdan oldin va keyin oʻrganish"] },
  ],
  links: [
    { url: "#m-files", name: ["Lecture slides", "강의자료"],      note: ["English slides as PDF. You can download a week after the professor approves it", "영어 강의 슬라이드 PDF. 교수가 승인한 주차부터 받을 수 있습니다", "انگریزی سلائیڈیں PDF میں۔ پروفیسر کی منظوری کے بعد اس ہفتے کی فائل ڈاؤن لوڈ کر سکتے ہیں", "Inglizcha slaydlar PDF shaklida. Professor tasdiqlagan haftani yuklab olish mumkin"] },
    { url: "#m-quiz", name: ["Weekly quiz", "주간 퀴즈"],        note: ["4 questions, 10 minutes, at the start of period 2", "2교시 시작 때 10분, 4문항"] },
    { url: "#m-submit", name: ["Submit your work", "과제 제출"],   note: ["Slides and English notes, 24 hours before class", "발표자료와 영어 요약 노트, 수업 24시간 전"] },
    { url: "#m-review", name: ["Peer review", "동료평가"],         note: ["Score each talk and give one sentence of evidence", "발표마다 점수와 근거 한 문장"] },
  ],

  // 주차별 강의 PDF: 주차: [[파일, 장, 고친 날짜, MB], ...]. 파일은 잠긴 slides/파일.bin. PDF를 바꾸면 genpdf.mjs로 다시 만들고 날짜를 고침. 받을 수 있는 주차는 교수가 강의자료 메뉴에서 승인함. 강의 PPT는 배포하지 않음(교수 결정)
  slideKey: "bd543ae2a88819b3", // 열쇠 파일이 맞는지 확인하는 값 (열쇠가 아님)
  slides: { 1: [["Week01_Ch01_Changing-Landscape", 1, "2026-12-31", "1.7"]], 2: [["Week02_Ch02_Protocol-Attacks", 2, "2026-12-31", "2.2"]], 3: [["Week03_Ch03_Cryptography-and-PKI", 3, "2026-12-31", "2.0"]], 4: [["Week04_Ch04_Security-Protocols", 4, "2026-12-31", "1.8"]], 5: [["Week05_Ch05_Detection-and-Blocking", 5, "2026-12-31", "1.6"]], 6: [["Week06_Ch10_AI-and-Network-Security", 10, "2026-12-31", "1.7"]], 7: [["Week07_Ch07_Zero-Trust", 7, "2026-12-31", "1.4"]], 9: [["Week09_Ch06_Wireless-and-Mobile", 6, "2026-12-31", "1.8"]], 10: [["Week10_Ch08_Cloud-and-Container", 8, "2026-12-31", "1.4"]], 11: [["Week11_Ch09_Edge-Device-and-APT", 9, "2026-12-31", "1.7"]], 12: [["Week12_Ch11_OT-and-Robot", 11, "2026-12-31", "1.9"], ["Week12_Ch12_Power-Medical-Building", 12, "2026-12-31", "2.1"]], 13: [["Week13_Ch13_Aviation-Drone-Defense", 13, "2026-12-31", "1.7"], ["Week13_Ch14_Vehicle-Rail-Ship", 14, "2026-12-31", "1.7"]], 14: [["Week14_Ch15_Monitoring-and-Response", 15, "2026-12-31", "1.8"]] },

  // t 강의 주제, c 배울 내용, ap 부록 A도 읽음, k 요약 카드 제목(없으면 c와 같음), s 학생 활동, d 제출물
  weeks: [
    { t:["Orientation and trust boundaries","첫 시간 안내(OT)와 신뢰 경계"], ch:"1", ap:1,
      c:[["First steps: school account, LMS, this website and live captions","첫걸음: 학교 계정과 LMS, 이 홈페이지, 번역 자막"],["How the course works: a class, attendance, grading, teamwork and the paper","수업 방식: 수업 진행 순서, 출석, 평가, 조 활동과 논문"],["First idea: trust boundaries, where trust changes","첫 이론: 신뢰 수준이 달라지는 지점, 신뢰 경계"]],
      k:[["Network layers and what each security device can see","네트워크 계층과 보안 장비가 보는 범위"],["Security goals, trust boundaries, attack surface","보안의 목표와 신뢰 경계, 공격 표면"]],
      s:["Log in and practise the class page together; research ethics and AI rules; skills and topic survey","함께 로그인하고 화면 연습, 연구윤리와 AI 사용 규칙, 역량·희망 주제 설문"], d:["Skills and topic survey","역량·희망 주제 설문"] },
    { t:["How protocol attacks work","프로토콜 공격의 원리"], ch:"1, 2",
      c:[["ARP, VLAN and DHCP attacks, IPv6 RA spoofing, TCP session attacks","ARP·VLAN·DHCP 공격, IPv6 RA 스푸핑, TCP 세션 공격"],["DNS attacks and DDoS","DNS 공격과 DDoS"],["BGP hijacking and RPKI","BGP 하이재킹과 RPKI"],["Threat modelling: STRIDE, MITRE ATT&CK","위협 모델링: STRIDE, MITRE ATT&CK"]],
      s:["Teams announced and roles chosen; model talk by the professor and scoring practice; paper structure and topic discussion","조 편성과 역할 정하기, 교수 시범 발표와 채점 연습, 논문 구조와 주제 토의"], d:["Topic candidates and role table","조별 주제 후보와 역할 분담표"] },
    { t:["Cryptography and PKI","암호와 PKI"], ch:"3",
      c:[["Symmetric and authenticated encryption, hashes and MACs","대칭 암호와 인증 암호, 해시와 MAC"],["Public-key cryptography and key exchange","공개키 암호와 키 교환"],["PKI, certificate lifetimes, post-quantum cryptography","PKI와 인증서 수명 관리, 포스트양자 암호"]],
      s:["Group A, talk 1: attack and defence, topic, research question","A그룹 1차 발표: 공격과 방어, 주제, 연구 질문"], d:["Group A slides","A그룹 발표자료"] },
    { t:["Security protocols","보안 프로토콜"], ch:"4",
      c:[["IPsec, IKEv2, WireGuard","IPsec, IKEv2, WireGuard"],["TLS 1.3 handshake, QUIC and HTTP/3","TLS 1.3 핸드셰이크, QUIC과 HTTP/3"],["DNS security and email security","DNS 보안과 이메일 보안"]],
      s:["Group B, talk 1: attack and defence, topic, research question","B그룹 1차 발표: 공격과 방어, 주제, 연구 질문"], d:["Journal approval form; Group B slides","투고 저널 승인 신청서, B그룹 발표자료"] },
    { t:["Detection and blocking","탐지와 차단"], ch:"5",
      c:[["From firewalls to next-generation firewalls","방화벽의 진화와 차세대 방화벽"],["Signature-based and behaviour-based detection","시그니처 기반 탐지와 행위 기반 탐지"],["Encrypted traffic analysis, false positives and false negatives","암호화 트래픽 분석, 오탐과 미탐"]],
      s:["Group A, talk 2: related work, data or literature search plan","A그룹 2차 발표: 관련 연구, 데이터 또는 문헌 검색 계획"], d:["Group A slides, related-work table","A그룹 발표자료, 관련 연구 표"] },
    { t:["AI and network security","AI와 네트워크 보안"], ch:"10",
      c:[["How attackers and defenders use AI","공격자와 방어자의 AI 활용"],["Limits of ML detection: data bias, concept drift, adversarial evasion","ML 탐지 모델의 한계: 데이터 편향, 개념 드리프트, 적대적 우회"],["LLM and AI-agent traffic and its control","LLM·AI 에이전트 트래픽과 통제"]],
      s:["Group B, talk 2: related work, data or literature search plan","B그룹 2차 발표: 관련 연구, 데이터 또는 문헌 검색 계획"], d:["Group B slides, related-work table","B그룹 발표자료, 관련 연구 표"] },
    { t:["Zero trust architecture","제로트러스트 네트워크 아키텍처"], ch:"7",
      c:[["Limits of perimeter security; components in NIST SP 800-207","경계 보안의 한계와 NIST SP 800-207 구성 요소"],["Identity: SSO, RBAC and ABAC, phishing-resistant MFA","신원과 인증: SSO, RBAC·ABAC, 피싱 저항 MFA"],["ZTNA, microsegmentation, SASE","ZTNA, 마이크로세그먼테이션, SASE"]],
      s:["Anonymous review of another team's draft; meeting with the professor","논문 초안 익명 상호 리뷰와 교수 상담"], d:["First full draft, anonymous review","논문 초안 1차본, 익명 리뷰서"] },
    { t:["Midterm: draft paper talk","중간고사: 논문 초안 발표"], exam:1,
      c:[["Title, approved journal, abstract, introduction, related work, method","제목, 승인 저널, 초록, 서론, 관련 연구, 방법"],["Each member presents the part they wrote and answers questions on its security theory","조원별로 자신이 작성한 부분을 발표하고, 그 부분의 보안 이론에 대한 질문에 답하기"],["Check of your reference log","참고문헌 검증 기록 점검"]],
      s:["All teams present, 15 minutes each: talk 10, questions 3, scoring 2","모든 조 발표, 조당 15분(발표 10, 질의응답 3, 채점 2)"], d:["Draft package, reference log, self-check","논문 초안 묶음, 참고문헌 검증 기록, 자가 점검표"] },
    { t:["Wireless and mobile security","무선·이동통신 보안"], ch:"6",
      c:[["Wi-Fi security from WPA2 weaknesses to WPA3","Wi-Fi 보안: WPA2 취약점에서 WPA3까지"],["Enterprise wireless and 802.1X","기업 무선망과 802.1X"],["5G core structure and signalling attacks","5G 코어 구조와 시그널링 공격"]],
      s:["Group A, talk 3: changes after the midterm, results so far","A그룹 3차 발표: 중간 의견 반영, 실험 또는 분석 결과"], d:["Group A slides, table of changes","A그룹 발표자료, 중간 의견 반영표"] },
    { t:["Cloud and container networks","클라우드·컨테이너 네트워크"], ch:"8",
      c:[["Cloud network structure and common misconfigurations","클라우드 네트워크 구조와 자주 보는 오설정"],["Kubernetes NetworkPolicy, service mesh and mTLS","쿠버네티스 NetworkPolicy, 서비스 메시와 mTLS"],["eBPF-based security; the idea of SDN","eBPF 기반 네트워크 보안, SDN 개념"]],
      s:["Group B, talk 3: changes after the midterm, results so far","B그룹 3차 발표: 중간 의견 반영, 실험 또는 분석 결과"], d:["Group B slides, table of changes","B그룹 발표자료, 중간 의견 반영표"] },
    { t:["Edge device intrusion and APT","엣지 장비 침투와 APT"], ch:"9",
      c:[["Why VPNs and firewalls become the way in","VPN·방화벽이 침투 경로가 되는 이유"],["Lateral movement and hidden C2 traffic","내부 확산과 C2 통신 은닉"],["Supply-chain intrusion and threat intelligence","공급망 침투와 위협 인텔리전스"]],
      s:["Group A, talk 4: main claim and limits of the full paper","A그룹 4차 발표: 전체 원고의 핵심 주장과 한계"], d:["Group A slides, full manuscript","A그룹 발표자료, 전체 원고"] },
    { t:["OT, robots and infrastructure","OT·로봇과 기반시설 네트워크 보안"], ch:"11, 12",
      c:[["IT versus OT, the Purdue model, IEC 62443","IT와 OT의 차이, Purdue 모델과 IEC 62443"],["Weak points of industrial protocols; robot networks","산업 프로토콜의 약점과 로봇 네트워크"],["Shared security design for power, medical and building networks","전력·의료·빌딩망의 공통 보안 설계"]],
      s:["Group B, talk 4: main claim and limits of the full paper","B그룹 4차 발표: 전체 원고의 핵심 주장과 한계"], d:["Group B slides, full manuscript","B그룹 발표자료, 전체 원고"] },
    { t:["Aviation, drones and vehicles","항공·드론·이동체 네트워크 보안"], ch:"13, 14",
      c:[["ADS-B, GNSS spoofing, drone links","ADS-B, GNSS 스푸핑, 드론 통신 보안"],["In-vehicle networks and V2X, ship and rail communication","차량 내부망과 V2X, 선박·철도 통신"]],
      s:["Anonymous review of finished papers; final reference and similarity check","완성 원고 익명 상호 리뷰, 참고문헌과 유사도 최종 확인"], d:["Finished manuscript, anonymous review, similarity report","완성 원고, 익명 리뷰서, 유사도 검사 결과"] },
    { t:["Security operations and incident response","관제와 침해 대응, 이론 정리"], ch:"15",
      c:[["SOC structure, SIEM and SOAR, network forensics","SOC 구조와 SIEM·SOAR, 네트워크 포렌식"],["Incident response steps and governance","침해 대응 절차와 거버넌스"],["Review of all theory","전체 이론 정리"]],
      s:["Last edits; teams approved by the professor submit to their journal","원고 최종 수정, 교수 승인을 받은 조의 저널 투고"], d:["Final manuscript, submission receipt or readiness form, self-check","최종 원고, 투고 영수증 또는 투고 준비 확인서, 자가 점검표"] },
    { t:["Final: finished paper talk","기말고사: 완성 논문 발표"], exam:1,
      c:[["Results, contribution, limits and the link to security theory","연구 결과, 기여, 한계와 보안 이론의 연결"],["Each member presents their part and answers questions on it","조원별로 맡은 부분을 발표하고 질문에 답하기"],["Final check of AI-use record and reference log","AI 사용 내역과 참고문헌 검증 기록 최종 확인"]],
      s:["All teams present, 15 minutes each: talk 10, questions 3, scoring 2","모든 조 최종 발표, 조당 15분(발표 10, 질의응답 3, 채점 2)"], d:["Slides, individual contribution form","발표자료, 개인 기여도 확인서"] },
  ],

  // 배점 (합계 100)
  grades: [
    { p:30, n:["Midterm","중간고사"], x:"mid", d:["Team draft paper 13, using theory 10, my part and my answers 7","조 논문 초안 13, 이론 적용 10, 개인 발표와 답변 7","ٹیم کے مقالے کا مسودہ 13، نظریے کا استعمال 10، میرا حصہ اور میرے جواب 7","Jamoa maqolasi qoralamasi 13, nazariyani qoʻllash 10, mening qismim va javoblarim 7"] },
    { p:40, n:["Final","기말고사"], x:"final", d:["Finished paper 17, using theory 10, submission or readiness 5, my part, answers and contribution 8","완성 원고 17, 이론 적용 10, 투고 또는 투고 준비 5, 개인 발표와 답변, 기여도 8","مکمل مقالہ 17، نظریے کا استعمال 10، جمع کرانا یا تیاری 5، میرا حصہ، جواب اور شراکت 8","Tayyor maqola 17, nazariyani qoʻllash 10, yuborish yoki tayyorlik 5, mening qismim, javoblarim va hissam 8"] },
    { p:20, n:["Coursework","과제"], d:["Talks 10 (professor 70%, peers 30%), quizzes 10","정규 발표 10(교수 70%, 동료 30%), 퀴즈 10"] },
    { p:10, n:["Attendance","출석"], d:["University rule","학교 기준"] },
  ],

  // 과제 20점과 출석 10점의 세부 배점(초안). 0으로 두면 그 항목은 성적표에서 빠짐. 중간과 기말의 세부 배점은 talks.js의 EXAM에 있음. absLimit: 결석과 공결을 합해 이 주 수부터 F
  scoring: { talkProf: 7, talkPeer: 3, quiz: 10, review: 0, att: 10 }, absLimit: 6, noScoreWeeks: [1], // noScoreWeeks: 퀴즈를 점수에 넣지 않고 연습으로 다루는 주
 

  // 발표 배정: [발표 조, 지정 토론 조]
  rota: [
    [3,"A",[[1,6],[2,7],[3,8],[4,9],[5,6]]], [4,"B",[[6,1],[7,2],[8,3],[9,4]]],
    [5,"A",[[2,8],[3,9],[4,6],[5,7],[1,7]]], [6,"B",[[7,3],[8,4],[9,5],[6,2]]],
    [9,"A",[[3,7],[4,8],[5,9],[1,8],[2,6]]], [10,"B",[[8,5],[9,1],[6,3],[7,4]]],
    [11,"A",[[4,7],[5,8],[1,9],[2,9],[3,6]]], [12,"B",[[9,2],[6,4],[7,5],[8,1]]],
  ],

  // 자가 점검표. id 는 저장에 쓰이므로 바꾸지 마세요.
  checks: {
    mid: [
      ["m1","The topic is in the textbook, or the professor approved another security topic","주제가 교재 안에 있거나, 교수가 승인한 다른 보안 주제다"],
      ["m2","The professor has approved our journal, and it is not an MDPI journal","교수 승인을 받은 저널이고 MDPI가 아니다"],
      ["m3","Abstract, introduction, related work and method are written","초록, 서론, 관련 연구, 방법을 모두 작성했다"],
      ["m4","Every DOI opens the real paper","모든 DOI가 실제 논문으로 열린다"],
      ["m5","Title, authors and year match for every reference","참고문헌마다 제목, 저자, 연도가 정확하다"],
      ["m6","Another team member, not the one who added it, checked each reference","참고문헌마다 추가한 사람이 아닌 다른 조원이 확인했다"],
      ["m7","Our record of AI use is up to date","AI 사용 내역을 최신 상태로 기록했다"],
      ["m8","I can explain the security theory our paper uses without notes","우리 논문에 사용한 보안 이론을 메모 없이 설명할 수 있다"],
    ],
    fin: [
      ["f1","The manuscript follows the journal's template","원고가 저널 양식을 지켰다"],
      ["f2","Every reference has been checked again, including new ones","새로 추가한 것까지 포함해 참고문헌을 모두 다시 확인했다"],
      ["f3","The similarity check is done and the report is attached","유사도 검사를 하고 결과를 첨부했다"],
      ["f4","The paper states how AI was used","원고에 AI 사용 내역을 명시했다"],
      ["f5","Comments from the midterm and both anonymous reviews are answered","중간고사 의견과 익명 리뷰 의견을 모두 반영하거나 답변했다"],
      ["f6","The limits of our results are written in the paper","연구 결과의 한계를 원고에 밝혔다"],
      ["f7","The professor has approved submission, or our readiness form is complete","교수의 투고 승인을 받았거나 투고 준비 확인서를 작성했다"],
      ["f8","I can explain my own contribution and the theory behind it","내가 맡은 부분과 그 이론을 설명할 수 있다"],
    ],
  },
};
