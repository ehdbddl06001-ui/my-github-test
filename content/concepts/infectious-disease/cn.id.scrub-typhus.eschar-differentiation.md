---
id: cn.id.scrub-typhus.eschar-differentiation
type: concept
topic: Infectious Disease
date: 2026-12-22
updated: 2026-12-23
version: 2
outline: h187
roots_none: "가피라는 진찰 소견과 노출로 병을 가르는 목표다 — 세포 안에 사는 균과 항생제 표적을 다루는 기초 정리본이 아직 없다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "쯔쯔가무시증 — 가을 발열에서 가피를 찾는다"
objective: "가을 야외 활동 뒤 발열 · 발진에서 가피로 쯔쯔가무시증을 신증후군출혈열 · 렙토스피라증 · 중증열성혈소판감소증후군 · 발진열과 가르고, 비임신 성인과 임신부에게 맞는 항생제를 고른다"
objective_kind: 감별
condition: 쯔쯔가무시증(쯔쯔가무시병, scrub typhus)
exams: [kmle, usmle]
summary:
  - "결론: 가을 야외 활동 뒤 발열 · 발진에 가피가 있으면 쯔쯔가무시증이다 — 확진을 기다리지 않고 독시사이클린을 준다."
  - "시험 단서: 겨드랑이 · 사타구니 · 허리의 검은 딱지(가피, eschar), 가까운 림프절 비대, 몸통에서 번지는 발진."
  - "왜: 가피는 털진드기 유충이 문 자리에 남는 흔적이라, 쥐 배설물이나 오염된 물로 걸리는 병에는 생기지 않는다."
  - "임신부에게는 독시사이클린 대신 아지트로마이신을 준다."
  - "쓰지 않는 약: 베타락탐 · 플루오로퀴놀론, 임신부에게 독시사이클린 · 클로람페니콜."
criteria:
  - id: incubation
    name: 잠복기
    kind: 진단 단서
    population: "쯔쯔가무시증이 의심되는 환자"
    statement: "국내 지침은 물린 뒤 10일 이내로 본다 [[kr-kdca-endemic: p.26, p.36]]"
    exceptions: "해리슨은 6–21일로 적는다 [[harrison-22: 192장 p.1460]]"
    source: kr-kdca-endemic
    basis: current
    exams: [kmle, usmle]
  - id: doxycycline-dose
    name: 독시사이클린 용량과 기간
    kind: 치료 권고
    population: "임신하지 않은 성인"
    statement: "100 mg 하루 2회, 7–15일 먹는다 [[harrison-22: 192장 p.1460]]"
    exceptions: "국내 지침은 약 이름만 들고 용량 · 기간은 적지 않는다 [[kr-kdca-endemic: p.39]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
  - id: sfts-blood-count
    name: SFTS 를 가리키는 혈구 수
    kind: 감별 단서
    population: "참진드기에 노출된 뒤 고열이 난 환자"
    statement: "백혈구 ≤4,000/μL 와 혈소판 ≤100,000/μL 가 함께 있다 [[kr-kdca-endemic: p.54–55]]"
    exceptions: "혈소판만 낮은 것은 쯔쯔가무시증 · 신증후군출혈열 · 렙토스피라증에서도 흔해 가르는 힘이 없다"
    source: kr-kdca-endemic
    basis: current
    exams: [kmle, usmle]
tables:
  - id: autumn-fever
    title: "야외 활동 뒤 열 — 다섯 병을 가르는 표"
    role: comparison
    span: full
    section: "가르는 소견 — 가피, 콩팥, 황달, 백혈구"
    columns: ["항목", "쯔쯔가무시증", "신증후군출혈열", "렙토스피라증", "SFTS", "발진열"]
    rows:
      - ["걸리는 길", "털진드기 유충에 물림", "등줄쥐 배설물 먼지를 들이마심", "동물 소변에 오염된 물 · 흙", "작은소피참진드기에 물림", "쥐벼룩 배설물"]
      - ["잠복기", "10일 이내(국내), 6–21일(해리슨)", "1–2주", "1–2주", "5–14일", "3–14일(국내), 8–16일(해리슨)"]
      - ["**가피**", "**있다**", "없다", "없다", "없다. 물린 자국도 찾기 어렵다", "없다"]
      - ["피부와 눈", "몸통에서 팔다리로 번지는 반점구진", "얼굴 · 목 홍조, 점상출혈, 눈 주위 부종", "결막 충혈(고름 없음), 발진은 잠깐", "심하면 출혈 반점", "몸통 위주 발진이 절반쯤"]
      - ["두드러진 단서", "가피 근처 림프절 비대", "허리 통증, 저혈압 뒤 소변 감소", "장딴지 통증, 심하면 황달 · 콩팥 손상 · 출혈", "구토 · 설사, 의식 변화", "뚜렷한 단서가 적다"]
      - ["검사", "혈소판 감소, 백혈구는 정상이거나 감소, 간효소 상승", "**백혈구 증가**, 혈소판 감소, **단백뇨 · 크레아티닌 상승**", "백혈구 증가, 혈소판 감소, **빌리루빈** · CK 상승", "**백혈구와 혈소판이 함께 감소**, 간효소 상승", "혈소판 감소, 간효소 상승"]
      - ["치료", "독시사이클린", "지지 치료, 중증은 초기에 리바비린", "가벼우면 독시사이클린, 중증은 페니실린이나 세프트리악손", "지지 치료", "독시사이클린"]
    note: "근거: 쯔쯔가무시증 [[harrison-22: 192장 p.1460]] [[kr-kdca-endemic: p.26, p.36]], 신증후군출혈열 [[harrison-22: 215장 p.1676–1677]], 렙토스피라증 [[harrison-22: 189장 p.1442–1444]], SFTS [[harrison-22: 215장 p.1677–1678]] [[kr-kdca-endemic: p.42, p.54–55]], 발진열 [[harrison-22: 192장 p.1455, p.1459–1460]] [[kr-kdca-endemic: p.120]]. 리케차병 공통 검사 소견은 [[harrison-22: 192장 p.1454]]."
  - id: treatment
    title: "쯔쯔가무시증의 항생제"
    role: treatment
    span: column
    section: "선택 — 임신 여부가 약을 정한다"
    columns: ["누구", "약과 용량", "덧붙임"]
    rows:
      - ["임신하지 않은 성인", "**독시사이클린** 100 mg 하루 2회, 7–15일", "첫 선택"]
      - ["임신부", "**아지트로마이신** 500 mg", "국내 증례 8명은 한 번 먹고 재발 없이 나았다"]
      - ["독시사이클린을 못 쓰는 비임신 성인", "아지트로마이신 500 mg 3일, 또는 클로람페니콜 500 mg 하루 4회 7–15일", "클로람페니콜은 골수 억제를 살핀다"]
      - ["장기 침범이 있는 중증", "독시사이클린 + 아지트로마이신", "한 가지만 쓸 때보다 낫다"]
    note: "용량 [[harrison-22: 192장 p.1460]], 임신부 [[kim-2006: 초록]]. 해리슨의 아지트로마이신 기간은 3일이고, 임신부용 기간은 따로 적지 않는다."
diagram:
  title: "가을 야외 활동 뒤 열 — 가피에서 치료까지"
  nodes:
    - {id: start, kind: start, text: "가을 야외 활동 뒤 발열 · 두통 · 발진"}
    - {id: look, kind: info, text: "옷을 벗겨 겨드랑이 · 사타구니 · 허리를 본다"}
    - {id: esc, kind: decision, text: "가피가 있나?"}
    - {id: preg, kind: decision, text: "쯔쯔가무시증 — 임신부인가?"}
    - {id: doxy, kind: end, text: "독시사이클린"}
    - {id: azi, kind: end, text: "아지트로마이신"}
    - {id: wbc, kind: decision, text: "백혈구도 함께 줄었나?"}
    - {id: sfts, kind: end, text: "SFTS — RT-PCR, 지지 치료"}
    - {id: organ, kind: decision, text: "상한 장기의 단서는?"}
    - {id: hfrs, kind: end, text: "신증후군출혈열 — 지지 치료"}
    - {id: lepto, kind: end, text: "렙토스피라증 — 페니실린 등"}
    - {id: none, kind: end, text: "쯔쯔가무시증 · 발진열도 검사하고 치료"}
  edges:
    - {from: start, to: look}
    - {from: look, to: esc}
    - {from: esc, to: preg, label: "있다"}
    - {from: preg, to: doxy, label: "아니오"}
    - {from: preg, to: azi, label: "예"}
    - {from: esc, to: wbc, label: "없다"}
    - {from: wbc, to: sfts, label: "예, 설사도"}
    - {from: wbc, to: organ, label: "아니오"}
    - {from: organ, to: hfrs, label: "단백뇨 · 신부전"}
    - {from: organ, to: lepto, label: "황달 · 장딴지통"}
    - {from: organ, to: none, label: "없다"}
diagram_notes:
  - "가피가 없다고 쯔쯔가무시증을 지우지는 않는다. 노출과 경과가 맞으면 검사를 보내고 경험적으로 치료한다 [[harrison-22: 192장 p.1454]]."
  - "어느 갈래든 폐렴 · 뇌염 · 쇼크가 있으면 중증이다. 쯔쯔가무시증이면 두 약을 함께 쓴다 [[harrison-22: 192장 p.1460]]."
pitfalls:
  - contrast: "진드기에 물려 열나고 혈소판이 낮으면 SFTS? — 발진열은?"
    point: "혈소판 감소는 여러 병에 있다. SFTS 는 백혈구까지 함께 떨어지고 구토 · 설사가 두드러진다 [[harrison-22: 215장 p.1677]]. 발진열은 같은 리케차 무리라 열과 발진이 비슷하지만 가피가 생기지 않는다 [[harrison-22: 192장 p.1455]]."
    covers: ["kmle-2026-1712:D", "kmle-2026-1712:E", "kmle-2026-1937:D"]
  - contrast: "가을 · 농부 · 혈소판 감소면 신증후군출혈열?"
    point: "신증후군출혈열은 백혈구가 늘고 단백뇨와 크레아티닌 상승이 따라온다 [[harrison-22: 215장 p.1676]]. 렙토스피라증은 장딴지 통증과 결막 충혈, 황달을 본다 [[harrison-22: 189장 p.1442]]. 콩팥 기능과 소변이 정상이고 가피가 있으면 쯔쯔가무시증이다."
    covers: ["kmle-2026-1712:A", "kmle-2026-1712:C", "kmle-2026-1937:A", "kmle-2026-1937:B"]
  - contrast: "열이 심하니 넓은 항생제인 세프트리악손이나 레보플록사신?"
    point: "베타락탐은 세포 안에 사는 이 균에 듣지 않는다. 가까운 리케차병인 록키산홍반열에서도 역할이 없다 [[harrison-22: 192장 p.1457]]. 플루오로퀴놀론은 근거가 모자라고 [[rajapakse-2011: 초록]], 임신부에서 시프로플록사신과 세푸록심이 듣지 않은 보고가 있다 [[kim-2006: 초록]]."
    covers: ["kmle-2026-1141:B", "kmle-2026-1141:C", "kmle-2026-1389:B", "kmle-2026-1389:C", "kmle-2026-2060:C", "kmle-2026-2060:D"]
  - contrast: "임신부에게 독시사이클린이 안 되면 클로람페니콜?"
    point: "클로람페니콜은 골수 억제와 회색아기증후군을 일으킬 수 있다 [[harrison-22: 149장 p.1179]]. 임신부의 답은 아지트로마이신이다 [[rajapakse-2011: 초록]]."
    covers: ["kmle-2026-1389:A", "kmle-2026-1389:D", "kmle-2026-2060:A", "kmle-2026-2060:E"]
exam_points:
  kmle: "가을 밭일 + 가피 = 쯔쯔가무시증 → 독시사이클린, 임신부는 아지트로마이신. 제3급 법정감염병이라 24시간 이내 신고하고 격리하지 않는다 [[kr-kdca-endemic: p.26, p.38]]."
  usmle: "동아시아 여행 · 거주 뒤 fever + eschar + regional lymphadenopathy 면 scrub typhus(Orientia tsutsugamushi, chigger). 여행자는 eschar 가 없는 일이 더 많다."
kr_diffs: [diff.id.endemic.scrub-typhus-first-line, diff.id.endemic.scrub-typhus-eschar, diff.id.endemic.scrub-typhus-incubation, diff.id.endemic.scrub-typhus-lab-diagnosis, diff.id.endemic.scrub-typhus-notification]
kr_diffs_skip: [diff.id.endemic.murine-typhus-duration, diff.id.endemic.primaquine-g6pd, diff.id.endemic.falciparum-uncomplicated]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 149: Treatment and Prophylaxis of Bacterial Infections · Chapter 189: Leptospirosis · Chapter 192: Rickettsial Diseases · Chapter 215: Arthropod-Borne and Rodent-Borne Virus Infections"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 149장 p.1177, 1179 · 189장 p.1442–1444 · 192장 p.1454–1460 · 215장 p.1657–1678"
    checked_at: 2026-12-22
    checked: "22판 본문 대조 — 192장: p.1454 리케차병 공통 검사 소견과 경험적 독시사이클린, p.1455 표 192-1(쯔쯔가무시증 · 발진열의 잠복기 · 발진 · 가피), p.1457 록키산홍반열에서 베타락탐은 쓸모없음 · 임신부 독시사이클린, p.1459–1460 발진열, p.1460 쯔쯔가무시증의 매개체 · 잠복기 6–21일 · 가피 빈도 · 진단 · 용량 · 중증 병용. 189장: p.1442 임상 소견, p.1443 검사, p.1444 표 189-1 치료. 215장: p.1676–1677 신증후군출혈열, p.1677–1678 SFTS. 149장: p.1177 테트라사이클린은 임신에서 피함, p.1179 클로람페니콜 이상반응"
    verified: text
  - id: kr-kdca-endemic
    org: "질병관리청 (KDCA)"
    title: "2026년도 진드기·설치류매개감염병 관리지침"
    kind: guideline
    year: 2026
    citation: "2026년도 진드기·설치류매개감염병 관리지침(질병관리청 — 쯔쯔가무시증·SFTS 등 통합본)"
    url: "https://kdca.go.kr"
    checked_at: 2026-12-22
    checked: "지침 본문 대조(앞 80쪽) — p.26 요약표(호발 시기 10–12월, 잠복기 10일 이내, 가피가 잘 생기는 자리, 치료 약 이름, 제3급 · 격리 없음), p.27 병원체, p.29 유충이 무는 방식과 가피, p.30–31 2024년 9월 신고 기준 변경, p.35 가피 발견율 약 94.3 %, p.36 가피 지름 5–20 mm · 발진 양상, p.38 추정환자 신고 기준, p.39 검사 기준과 치료, p.42 · p.54–55 SFTS 잠복기 · 혈구 수 · 감별진단, p.120 발진열 잠복기(앞쪽 개정 대비표에서 읽음). 임신부 치료는 읽은 범위에 없음"
    verified: text
  - id: kim-2006
    org: "The American Journal of Tropical Medicine and Hygiene"
    title: "Scrub typhus during pregnancy and its treatment: a case series and review of the literature"
    kind: review
    year: 2006
    citation: "Am J Trop Med Hyg 2006;75(5):955–959"
    pmid: "17123995"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조 — 국내 한 병원의 임신부 8명이 아지트로마이신 500 mg 한 번으로 재발 없이 나았고 모두 만삭에 건강한 아기를 낳음. 문헌에서 시프로플록사신 · 세푸록심은 실패하고 태아를 잃음"
    verified: abstract
  - id: rajapakse-2011
    org: "Tropical Doctor"
    title: "Drug treatment of scrub typhus"
    kind: review
    year: 2011
    citation: "Trop Doct 2011;41(1):1–4"
    doi: "10.1258/td.2010.100311"
    pmid: "21172901"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조 — 마크롤라이드는 독시사이클린과 효과가 같음, 아지트로마이신이 임신부와 소아의 권장 약, 퀴놀론은 근거가 빈약"
    verified: abstract
checks:
  - q: "가을 밭일 뒤 열과 발진이 난 환자에서 쯔쯔가무시증을 가장 강하게 가리키는 진찰 소견은?"
    a: "겨드랑이나 사타구니처럼 접히는 곳의 검은 딱지(가피)."
    d: ["고름 없는 결막 충혈과 장딴지 압통.", "얼굴과 목의 홍조, 눈 주위 부종.", "팔다리의 출혈 반점과 잇몸 출혈."]
  - q: "임신 20주 환자가 가피가 있는 쯔쯔가무시증으로 진단됐다. 고를 약은?"
    a: "아지트로마이신."
    d: ["클로람페니콜.", "시프로플록사신.", "세프트리악손."]
  - q: "가피 없이 백혈구와 혈소판이 함께 뚝 떨어지고 설사가 심한 발열에서 먼저 떠올릴 병은?"
    a: "중증열성혈소판감소증후군(SFTS)."
    d: ["신증후군출혈열.", "렙토스피라증.", "발진열."]
variants:
  - id: v1
    context: "같은 가을 · 같은 혈소판 감소, 가피가 없는 환자"
    stem: "47세 남자가 5일 전부터 열이 나고 머리와 허리가 아파서 왔다. 11월 초이고, 2주 전 며칠 동안 마른 풀을 베고 창고를 치웠다. 어제부터 소변이 눈에 띄게 줄었다. 혈압 92/60 mmHg, 맥박 112회/분, 체온 38.2℃ 이다. 얼굴과 목이 붉고 눈 주위가 부었으며 겨드랑이에 점상출혈이 있다. 옷을 벗기고 살펴도 딱지는 없고 만져지는 림프절도 없으며, 장딴지를 눌러도 아프지 않다. 백혈구 18,200/μL, 헤마토크릿 53 %, 혈소판 48,000/μL, 크레아티닌 3.4 mg/dL, 총빌리루빈 0.9 mg/dL, 소변 단백 3+ 이다. 진단은?"
    choices: ["A. 쯔쯔가무시증", "B. 렙토스피라증", "C. 중증열성혈소판감소증후군", "D. 신증후군출혈열", "E. 발진열"]
    answer: "D"
    explanation: "쥐 배설물 먼지를 마실 만한 노출 뒤, 얼굴 홍조와 점상출혈에 이어 혈압이 떨어지고 소변이 줄었다. 백혈구 증가 · 혈액 농축 · 심한 단백뇨 · 크레아티닌 상승은 신증후군출혈열의 묶음이다 [[harrison-22: 215장 p.1676]]. SFTS 라면 백혈구가 줄어야 한다. 렙토스피라증도 콩팥을 해치지만 심한 콩팥 손상에 빌리루빈이 정상이고 장딴지 통증이 없는 점이 덜 맞는다. 쯔쯔가무시증과 발진열은 이런 단백뇨와 혈액 농축을 설명하지 못한다."
    kind: application
  - id: v2
    context: "병 초기의 음성 항체 — 치료를 미룰 이유가 되나"
    stem: "59세 여자가 나흘 전부터 열이 나고 온몸이 쑤셔서 왔다. 10월 말이고 열흘 전 산에서 밤을 주웠다. 혈압 124/76 mmHg, 맥박 96회/분, 호흡 18회/분, 체온 38.8℃ 이다. 허리띠가 닿는 곳에 붉은 테를 두른 8 mm 검은 딱지가 하나 있고 몸통에 옅은 발진이 있다. 의식은 맑고 흉부 X선은 정상이다. 백혈구 5,100/μL, 혈소판 121,000/μL, AST 88 U/L, ALT 74 U/L 이다. 쯔쯔가무시 항체 신속검사는 음성이다. 가장 알맞은 처치는?"
    choices: ["A. 일주일 뒤 항체가 양성으로 바뀌면 치료 시작", "B. 독시사이클린을 시작하고 딱지에서 유전자 검사", "C. 세프트리악손을 시작하고 혈액배양 확인", "D. 리바비린을 시작하고 소변량 관찰", "E. 해열제만 주고 외래에서 경과 관찰"]
    answer: "B"
    explanation: "가피 · 발진 · 가을 산행으로 이미 쯔쯔가무시증을 강하게 의심한다. 항체는 병 첫 주에는 아직 낮을 수 있어, 회복기 혈청에서 4배 이상 오르는지를 보는 검사다 [[kr-kdca-endemic: p.39]]. 의심되면 결과를 기다리지 않고 독시사이클린을 준다 [[harrison-22: 192장 p.1454]]. 가피에서 하는 PCR 은 혈액보다 잘 찾는다 [[harrison-22: 192장 p.1460]]. 베타락탐은 듣지 않고, 리바비린은 신증후군출혈열 초기에 쓰는 약이다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc11441877_figure1-300-60-600-320.jpg
  kind: photo
  at: 가르는 소견 — 가피, 콩팥, 황달, 백혈구
  shows: 쯔쯔가무시증 가피(eschar) — 엉덩이의 검은 딱지
  look_for:
  - 가운데의 검은 딱지(화살표)
  - 딱지를 두른 붉은 테와 벗겨지는 각질
  label: '「An eschar was seen on the right buttock of the patient in case I.」 — Two complicated cases of severe scrub typhus, eschar- a non-negligible sign: Case reports and literature review'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Two complicated cases of severe scrub typhus, eschar- a non-negligible sign: Case reports and literature review. Medicine'
  doi: 10.1097/MD.0000000000039879
  credit: 'Two complicated cases of severe scrub typhus, eschar- a non-negligible sign: Case reports and literature review. Medicine (Baltimore). 2024 Sep 27;103(39):e39879. doi: 10.1097/MD.0000000000039879 (CC BY) — Figure 1.'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC11441877/
  asset: PMC-PMC11441877_Figure1
  crop: 300,60,600,320
---

## 판단 — 옷을 벗겨 가피를 찾는 것이 첫 검사다
- 가을에 밭일 · 밤 줍기 · 벌초 뒤 열이 나는 병은 여럿이고, 처음 며칠은 두통과 근육통뿐이라 서로 닮았다. 혈소판 감소도 겹친다. 그래서 겹치지 않는 소견인 가피부터 찾는다.
- 유충이 물 때는 가렵거나 아프지 않아 환자가 모르고 지나간다 [[kr-kdca-endemic: p.29]]. 겨드랑이, 사타구니, 오금, 허리띠 자리처럼 접히고 눌리는 곳을 직접 본다 [[kr-kdca-endemic: p.26, p.36]]. 지름 5–20 mm 의 검은 딱지이고 가까운 림프절이 붓는다.
- 가피를 찾았으면 진단은 거의 끝났다. 다음 질문은 「임신했는가」와 「장기 침범이 있는가」다.

## 기전 — 문 자리는 죽고, 균은 혈관을 따라 퍼진다
털진드기 유충이 피부를 녹여 체액을 빠는 동안 균(Orientia tsutsugamushi)이 들어온다 [[kr-kdca-endemic: p.29]]. 문 자리의 조직이 죽어 가피가 되고, 균은 림프와 혈액을 타고 온몸에 혈관염을 일으킨다 [[kr-kdca-endemic: p.27]]. 발진과 폐렴 · 뇌염이 여기서 나온다. 이 균은 세포 안에서만 살고 베타락탐의 표적인 펩티도글리칸이 거의 없다 [[kr-kdca-endemic: p.27]]. 그래서 세포 안으로 들어가 단백 합성을 막는 독시사이클린이나 아지트로마이신이 듣는다.

## 가르는 소견 — 가피, 콩팥, 황달, 백혈구
- 표는 이 순서로 읽는다. 가피가 있으면 쯔쯔가무시증, 단백뇨와 신부전이면 신증후군출혈열, 장딴지 통증과 황달이면 렙토스피라증, 백혈구까지 떨어지면 SFTS 다.
- 백혈구 수가 특히 쓸모 있다. 신증후군출혈열과 렙토스피라증은 늘고, SFTS 는 줄고, 쯔쯔가무시증은 대체로 정상 근처다.

## 선택 — 임신 여부가 약을 정한다
- 테트라사이클린 계열은 태아의 뼈 성장에 영향을 줄 수 있어 임신 중에는 피한다 [[harrison-22: 149장 p.1177]]. 아지트로마이신은 임상시험에서 독시사이클린만큼 들어 대신할 수 있다 [[rajapakse-2011: 초록]].
- 다른 리케차병까지 넓혀 외우지 않는다. 록키산홍반열은 치명적이라 해리슨은 임신부에게도 독시사이클린을 쓰는 쪽이다 [[harrison-22: 192장 p.1457]].

## 권고와 예외
- 확인진단은 균 분리, 회복기 항체가 4배 이상 상승, 유전자 검출이다. 항체가 한 번 양성인 것은 추정진단이다 [[kr-kdca-endemic: p.39]].
- 추정환자로 신고하려면 가피 확인, 야외 노출, 특이항체가 모두 있어야 한다. 가피가 없으면 PCR 로 확인한다 [[kr-kdca-endemic: p.38]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 가피가 얼마나 흔한가** — 시험 기준: 국내 환자의 약 94.3 % [[kr-kdca-endemic: p.35]] / 다른 기준: 귀국 여행자는 50 % 미만, 유행지 토착민에서는 드물다 [[harrison-22: 192장 p.1460]] / 왜 다른가: 대상이 다르고, 국내는 2024년 9월부터 가피가 없는 추정환자를 집계에서 뺐다 [[kr-kdca-endemic: p.30–31]] / 시험에서는: KMLE 가피가 결정적 단서 · USMLE 가피가 없어도 배제하지 않는다.
- **Z2 맥락 · 용량과 중증 병용** — 시험 기준: 독시사이클린이 첫 선택이고 아지트로마이신 · 클로람페니콜이 대안 [[kr-kdca-endemic: p.39]] / 다른 기준: 7–15일 용량을 정하고, 중증은 독시사이클린 + 아지트로마이신 [[harrison-22: 192장 p.1460]] / 왜 다른가: 국내 지침은 신고 · 관리용이라 용량을 적지 않는다 / 시험에서는: KMLE 약 이름을 고른다 · USMLE 중증이면 병용이 단독보다 낫다.
