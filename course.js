// 교수님이 학기 중에 고치는 파일입니다. 따옴표 안의 글자만 바꾸면 됩니다.
// [영어, 한국어] 순서로 적습니다.
const COURSE = {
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
  links: [
    { url: "#m-route", name: ["Lecture slides", "강의자료"],      note: ["English slides on each week page. The same files are on LMS", "주차 화면에서 영어 PPT를 받습니다. 같은 파일을 LMS에도 올립니다"] },
    { url: "#m-quiz", name: ["Weekly quiz", "주간 퀴즈"],        note: ["4 questions, 10 minutes, right after the lecture", "강의 직후 10분, 4문항"] },
    { url: "#m-submit", name: ["Submit your work", "과제 제출"],   note: ["Slides and English notes, 24 hours before class", "발표자료와 영어 요약 노트, 수업 24시간 전"] },
    { url: "#m-review", name: ["Peer review", "동료평가"],         note: ["Score each talk and give one sentence of evidence", "발표마다 점수와 근거 한 문장"] },
  ],

  // 주차별 공개용 영어 PPT: 주차: [[파일, 장, 고친 날짜], ...]. PPT를 바꿀 때는 같은 파일 이름으로 덮어쓰고 날짜만 고치면 링크가 그대로 유지됩니다. 비어 있으면 '아직 공개 전'으로 보입니다. 같은 파일을 LMS에도 올립니다.
  slides: { 1: [["slides/Week01_Ch01_Changing-Landscape.pptx", 1, "2026-12-31", "4.1", "1.7"]], 2: [["slides/Week02_Ch02_Protocol-Attacks.pptx", 2, "2026-12-31", "5.1", "2.2"]], 3: [["slides/Week03_Ch03_Cryptography-and-PKI.pptx", 3, "2026-12-31", "4.6", "2.0"]], 4: [["slides/Week04_Ch04_Security-Protocols.pptx", 4, "2026-12-31", "4.3", "1.8"]], 5: [["slides/Week05_Ch05_Detection-and-Blocking.pptx", 5, "2026-12-31", "4.0", "1.6"]], 6: [["slides/Week06_Ch10_AI-and-Network-Security.pptx", 10, "2026-12-31", "4.2", "1.7"]], 7: [["slides/Week07_Ch07_Zero-Trust.pptx", 7, "2026-12-31", "3.6", "1.4"]], 9: [["slides/Week09_Ch06_Wireless-and-Mobile.pptx", 6, "2026-12-31", "4.4", "1.8"]], 10: [["slides/Week10_Ch08_Cloud-and-Container.pptx", 8, "2026-12-31", "3.4", "1.4"]], 11: [["slides/Week11_Ch09_Edge-Device-and-APT.pptx", 9, "2026-12-31", "4.5", "1.7"]], 12: [["slides/Week12_Ch11_OT-and-Robot.pptx", 11, "2026-12-31", "4.6", "1.9"], ["slides/Week12_Ch12_Power-Medical-Building.pptx", 12, "2026-12-31", "5.1", "2.1"]], 13: [["slides/Week13_Ch13_Aviation-Drone-Defense.pptx", 13, "2026-12-31", "4.6", "1.7"], ["slides/Week13_Ch14_Vehicle-Rail-Ship.pptx", 14, "2026-12-31", "4.3", "1.7"]], 14: [["slides/Week14_Ch15_Monitoring-and-Response.pptx", 15, "2026-12-31", "4.6", "1.8"]] },

  // t 강의 주제, c 배울 내용, ap 부록 A도 읽음, k 요약 카드 제목(없으면 c와 같음), s 학생 활동, d 제출물
  weeks: [
    { t:["Orientation and trust boundaries","첫 시간 안내(OT)와 신뢰 경계"], ch:"1", ap:1,
      c:[["First steps: school account, LMS, this website and live captions","첫걸음: 학교 계정과 LMS, 이 홈페이지, 번역 자막"],["How the course works: a class, attendance, grading, teamwork and the paper","수업 방식: 수업 한 회의 진행, 출석, 평가, 조 활동과 논문"],["First idea: trust boundaries, where trust changes","첫 이론: 신뢰가 바뀌는 곳, 신뢰 경계"]],
      k:[["Network layers and what each security device can see","네트워크 계층과 보안 장비가 보는 범위"],["Security goals, trust boundaries, attack surface","보안의 목표와 신뢰 경계, 공격 표면"]],
      s:["Log in and practise the class page together; research ethics and AI rules; skills and topic survey","함께 로그인하고 화면 연습, 연구윤리와 AI 사용 규칙, 역량·희망 주제 설문"], d:["Skills and topic survey","역량·희망 주제 설문"] },
    { t:["How protocol attacks work","프로토콜 공격의 원리"], ch:"1, 2",
      c:[["ARP, VLAN and DHCP attacks, IPv6 RA spoofing, TCP session attacks","ARP·VLAN·DHCP 공격, IPv6 RA 스푸핑, TCP 세션 공격"],["DNS attacks and DDoS","DNS 공격과 DDoS"],["BGP hijacking and RPKI","BGP 하이재킹과 RPKI"],["Threat modelling: STRIDE, MITRE ATT&CK","위협 모델링: STRIDE, MITRE ATT&CK"]],
      s:["Teams announced and roles chosen; model talk by the professor and scoring practice; paper structure and topic discussion","조 편성과 역할 정하기, 교수 시범 발표와 채점 연습, 논문 구조와 주제 토의"], d:["Topic candidates and role table","조별 주제 후보와 역할 분담표"] },
    { t:["Cryptography and PKI","암호와 PKI"], ch:"3",
      c:[["Symmetric and authenticated encryption, hashes and MACs","대칭 암호와 인증 암호, 해시와 MAC"],["Public-key cryptography and key exchange","공개키 암호와 키 교환"],["PKI, certificate lifetimes, post-quantum cryptography","PKI와 인증서 수명 관리, 포스트양자 암호"]],
      s:["Group A, talk 1: topic, research question, candidate journal","A그룹 1차 발표: 주제, 연구 질문, 후보 저널"], d:["Group A: slides, English summary, and one quiz question within 2 days","A그룹: 발표자료, 영어 요약, 이틀 안에 퀴즈 1문항"] },
    { t:["Security protocols","보안 프로토콜"], ch:"4",
      c:[["IPsec, IKEv2, WireGuard","IPsec, IKEv2, WireGuard"],["TLS 1.3 handshake, QUIC and HTTP/3","TLS 1.3 핸드셰이크, QUIC과 HTTP/3"],["DNS security and email security","DNS 보안과 이메일 보안"]],
      s:["Group B, talk 1: topic, research question, candidate journal","B그룹 1차 발표: 주제, 연구 질문, 후보 저널"], d:["Journal approval form. Group B: slides, English summary, and one quiz question within 2 days","투고 저널 승인 신청서. B그룹: 발표자료, 영어 요약, 이틀 안에 퀴즈 1문항"] },
    { t:["Detection and blocking","탐지와 차단"], ch:"5",
      c:[["From firewalls to next-generation firewalls","방화벽의 진화와 차세대 방화벽"],["Signature-based and behaviour-based detection","시그니처 기반 탐지와 행위 기반 탐지"],["Encrypted traffic analysis, false positives and false negatives","암호화 트래픽 분석, 오탐과 미탐"]],
      s:["Group A, talk 2: related work, data or literature search plan","A그룹 2차 발표: 관련 연구, 데이터 또는 문헌 검색 계획"], d:["Group A: slides, English summary, related-work table, and one quiz question within 2 days","A그룹: 발표자료, 영어 요약, 관련 연구 표, 이틀 안에 퀴즈 1문항"] },
    { t:["AI and network security","AI와 네트워크 보안"], ch:"10",
      c:[["How attackers and defenders use AI","공격자와 방어자의 AI 활용"],["Limits of ML detection: data bias, concept drift, adversarial evasion","ML 탐지 모델의 한계: 데이터 편향, 개념 드리프트, 적대적 우회"],["LLM and AI-agent traffic and its control","LLM·AI 에이전트 트래픽과 통제"]],
      s:["Group B, talk 2: related work, data or literature search plan","B그룹 2차 발표: 관련 연구, 데이터 또는 문헌 검색 계획"], d:["Group B: slides, English summary, related-work table, and one quiz question within 2 days","B그룹: 발표자료, 영어 요약, 관련 연구 표, 이틀 안에 퀴즈 1문항"] },
    { t:["Zero trust architecture","제로트러스트 네트워크 아키텍처"], ch:"7",
      c:[["Limits of perimeter security; components in NIST SP 800-207","경계 보안의 한계와 NIST SP 800-207 구성 요소"],["Identity: SSO, RBAC and ABAC, phishing-resistant MFA","신원과 인증: SSO, RBAC·ABAC, 피싱 저항 MFA"],["ZTNA, microsegmentation, SASE","ZTNA, 마이크로세그먼테이션, SASE"]],
      s:["Anonymous review of another team's draft; meeting with the professor","논문 초안 익명 상호 리뷰와 교수 상담"], d:["First full draft without names, anonymous review, record of changes and reasons","이름을 지운 논문 초안 1차본, 익명 리뷰서, 고친 것과 이유 기록"] },
    { t:["Midterm: draft talk and oral exam","중간고사: 초안 발표와 개인 구술"], exam:1,
      c:[["Title, approved journal, abstract, introduction, related work, method","제목, 승인 저널, 초록, 서론, 관련 연구, 방법"],["Individual questions on the security theory your paper uses","조별 논문에 쓰인 보안 이론에 대한 개인 구술"],["Check of your reference log","참고문헌 검증 기록 점검"]],
      s:["All 9 teams present, 15 minutes each including the oral exam","9개 조 발표, 구술 포함 조당 15분"], d:["Draft package, reference log, self-check","논문 초안 묶음, 참고문헌 검증 기록, 자가 점검표"] },
    { t:["Wireless and mobile security","무선·이동통신 보안"], ch:"6",
      c:[["Wi-Fi security from WPA2 weaknesses to WPA3","Wi-Fi 보안: WPA2 취약점에서 WPA3까지"],["Enterprise wireless and 802.1X","기업 무선망과 802.1X"],["5G core structure and signalling attacks","5G 코어 구조와 시그널링 공격"]],
      s:["Group A, talk 3: changes after the midterm, results so far","A그룹 3차 발표: 중간 의견 반영, 실험 또는 분석 결과"], d:["Group A: slides, English summary, table of changes, and one quiz question within 2 days","A그룹: 발표자료, 영어 요약, 중간 의견 반영표, 이틀 안에 퀴즈 1문항"] },
    { t:["Cloud and container networks","클라우드·컨테이너 네트워크"], ch:"8",
      c:[["Cloud network structure and common misconfigurations","클라우드 네트워크 구조와 자주 보는 오설정"],["Kubernetes NetworkPolicy, service mesh and mTLS","쿠버네티스 NetworkPolicy, 서비스 메시와 mTLS"],["eBPF-based security; the idea of SDN","eBPF 기반 네트워크 보안, SDN 개념"]],
      s:["Group B, talk 3: changes after the midterm, results so far","B그룹 3차 발표: 중간 의견 반영, 실험 또는 분석 결과"], d:["Group B: slides, English summary, table of changes, and one quiz question within 2 days","B그룹: 발표자료, 영어 요약, 중간 의견 반영표, 이틀 안에 퀴즈 1문항"] },
    { t:["Edge device intrusion and APT","엣지 장비 침투와 APT"], ch:"9",
      c:[["Why VPNs and firewalls become the way in","VPN·방화벽이 침투 경로가 되는 이유"],["Lateral movement and hidden C2 traffic","내부 확산과 C2 통신 은닉"],["Supply-chain intrusion and threat intelligence","공급망 침투와 위협 인텔리전스"]],
      s:["Group A, talk 4: main claim and limits of the full paper","A그룹 4차 발표: 전체 원고의 핵심 주장과 한계"], d:["Group A: slides, English summary, full manuscript, and one quiz question within 2 days","A그룹: 발표자료, 영어 요약, 전체 원고, 이틀 안에 퀴즈 1문항"] },
    { t:["OT, robots and infrastructure","OT·로봇과 기반시설 네트워크 보안"], ch:"11, 12",
      c:[["IT versus OT, the Purdue model, IEC 62443","IT와 OT의 차이, Purdue 모델과 IEC 62443"],["Weak points of industrial protocols; robot networks","산업 프로토콜의 약점과 로봇 네트워크"],["Shared security design for power, medical and building networks","전력·의료·빌딩망의 공통 보안 설계"]],
      s:["Group B, talk 4: main claim and limits of the full paper","B그룹 4차 발표: 전체 원고의 핵심 주장과 한계"], d:["Group B: slides, English summary, full manuscript, and one quiz question within 2 days","B그룹: 발표자료, 영어 요약, 전체 원고, 이틀 안에 퀴즈 1문항"] },
    { t:["Aviation, drones and vehicles","항공·드론·이동체 네트워크 보안"], ch:"13, 14",
      c:[["ADS-B, GNSS spoofing, drone links","ADS-B, GNSS 스푸핑, 드론 통신 보안"],["In-vehicle networks and V2X, ship and rail communication","차량 내부망과 V2X, 선박·철도 통신"]],
      s:["Anonymous review of finished papers; final reference and similarity check","완성 원고 익명 상호 리뷰, 참고문헌과 유사도 최종 확인"], d:["Finished manuscript without names, anonymous review, record of changes and reasons, similarity report","이름을 지운 완성 원고, 익명 리뷰서, 고친 것과 이유 기록, 유사도 검사 결과"] },
    { t:["Security operations and incident response","관제와 침해 대응, 이론 정리"], ch:"15",
      c:[["SOC structure, SIEM and SOAR, network forensics","SOC 구조와 SIEM·SOAR, 네트워크 포렌식"],["Incident response steps and governance","침해 대응 절차와 거버넌스"],["Review of all theory","전체 이론 정리"]],
      s:["Last edits; teams approved by the professor submit to their journal","원고 최종 수정, 교수 승인을 받은 조의 저널 투고"], d:["Final manuscript, submission receipt or readiness form, self-check","최종 원고, 투고 영수증 또는 투고 준비 확인서, 자가 점검표"] },
    { t:["Final: paper talk and oral exam","기말고사: 최종 논문 발표와 개인 구술"], exam:1,
      c:[["Results, contribution, limits and the link to security theory","연구 결과, 기여, 한계와 보안 이론의 연결"],["Individual questions on your part and on the theory","개인별 기여도와 이론 이해 구술"],["Final check of AI-use record and reference log","AI 사용 내역과 참고문헌 검증 기록 최종 확인"]],
      s:["All 9 teams present, 15 minutes each including the oral exam","9개 조 최종 발표, 구술 포함 조당 15분"], d:["Final manuscript, reference log, self-check, slides, individual contribution form","최종 원고, 참고문헌 검증 기록, 자가 점검표, 발표자료, 개인 기여도 확인서"] },
  ],

  // 배점 (합계 100)
  grades: [
    { p:30, n:["Midterm","중간고사"], d:["Team draft 20, individual oral 10","조별 논문 초안 20, 개인 이론 구술 10"] },
    { p:40, n:["Final","기말고사"], d:["Finished paper 25, submission receipt or readiness 5, individual oral and contribution 10","완성 원고 25, 투고 영수증 또는 준비 기준 충족 5, 개인 구술·기여도 10"] },
    { p:20, n:["Coursework","과제"], d:["Talks 10 (professor 70%, peers 30%), quizzes 5, peer reviews 5","정규 발표 10(교수 70%, 동료 30%), 퀴즈 5, 동료 리뷰 5"] },
    { p:10, n:["Attendance","출석"], d:["University rule","학교 기준"] },
  ],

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
      ["m1","The title and research question fit one of the three topic areas","제목과 연구 질문이 세 주제 분야 가운데 하나에 맞는다"],
      ["m2","The professor has approved our journal, and it is not an MDPI journal","교수 승인을 받은 저널이고 MDPI가 아니다"],
      ["m3","Abstract, introduction, related work and method are written","초록, 서론, 관련 연구, 방법을 모두 썼다"],
      ["m4","Every DOI opens the real paper","모든 DOI가 실제 논문으로 열린다"],
      ["m5","Title, authors and year match for every reference","참고문헌마다 제목, 저자, 연도가 맞다"],
      ["m6","Another team member, not the one who added it, checked each reference","참고문헌마다 넣은 사람이 아닌 다른 조원이 확인했다"],
      ["m7","Our record of AI use is up to date","AI 사용 내역을 최신으로 적었다"],
      ["m8","I can explain the security theory our paper uses without notes","우리 논문에 쓰인 보안 이론을 메모 없이 설명할 수 있다"],
    ],
    fin: [
      ["f1","The manuscript follows the journal's template","원고가 저널 양식을 지켰다"],
      ["f2","Every reference has been checked again, including new ones","새로 넣은 것까지 참고문헌을 모두 다시 확인했다"],
      ["f3","The similarity check is done and the report is attached","유사도 검사를 했고 결과를 붙였다"],
      ["f4","The paper states how AI was used","원고에 AI 사용 내역을 적었다"],
      ["f5","Comments from the midterm and both anonymous reviews are answered","중간고사 의견과 익명 리뷰 의견에 모두 답했다"],
      ["f6","The limits of our results are written in the paper","연구 결과의 한계를 원고에 적었다"],
      ["f7","The professor has approved submission, or our readiness form is complete","교수의 투고 승인을 받았거나 투고 준비 확인서를 다 썼다"],
      ["f8","I can explain my own contribution and the theory behind it","내가 맡은 부분과 그 이론을 설명할 수 있다"],
    ],
  },
};
