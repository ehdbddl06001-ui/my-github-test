---
id: cn.obgyn.preeclampsia.magnesium-toxicity-recognition
type: concept
topic: Obstetrics and Gynecology
see_also: [cn.obgyn.preeclampsia-severe.late-preterm-delivery, cn.obgyn.postpartum-preeclampsia.magnesium-antihypertensive]
date: 2026-12-22
updated: 2026-12-22
version: 1
outline: ob.medical-complications   # 임신 중 내과 질환(임신성 고혈압) — 대조는 해리슨 22판 421장(고마그네슘혈증) · 491장(전자간증)
roots_none: "마그네슘의 신경근 차단을 다루는 기초 정리본이 아직 없다 — 생기면 뿌리로 잇는다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "황산마그네슘 독성 — 반사가 사라지면 끊고 칼슘"
objective: "황산마그네슘을 맞는 전자간증 환자에서 무릎반사 소실 · 호흡 저하 · 핍뇨로 독성을 알아보고, 혈중 농도를 기다리지 않고 주입을 끊은 뒤 칼슘 글루콘산염을 준다. 아스피린 · sFlt-1/PlGF · 분만 시기를 임신 주수에 맞춰 고른다"
objective_kind: 다음 처치
condition: 황산마그네슘 독성(magnesium toxicity)
exams: [kmle, usmle]
summary:
  - "결론: 무릎반사가 사라지고 호흡이 느려지면 마그네슘 주입을 끊고 칼슘 글루콘산염(calcium gluconate)을 정맥으로 준다."
  - "시험 단서: 주입 몇 시간 뒤 졸림 + 반사 소실 + 호흡 8–9회 + 소변 감소 · 크레아티닌 상승(magnesium sulfate)."
  - "왜: 마그네슘은 거의 다 콩팥으로 나간다 — 소변이 줄면 같은 속도로 넣어도 쌓여 신경근 전달을 막는다."
  - "농도 결과를 기다리지 않는다. 반사 → 호흡 → 심장 순서로 나빠지므로 반사 소실이 멈출 자리다."
  - "쓰지 않는 약: 디아제팜 · 로라제팜은 호흡을 더 누르고, 날록손은 마그네슘을 되돌리지 못한다."
criteria:
  - id: mg-continue
    name: 유지 주입을 이어 가도 되는 조건
    kind: 안전 기준
    population: "황산마그네슘을 맞는 전자간증 · 자간증"
    statement: "무릎반사가 있고, 호흡 >12회/분, 소변 >100 mL/4시간일 때만 이어 간다 [[katsi-2024: 황산마그네슘 절]]"
    source: katsi-2024
    basis: current
    exams: [kmle, usmle]
  - id: mg-renal-dose
    name: 콩팥 기능에 따른 유지량
    kind: 용량 조절
    population: "황산마그네슘을 맞는 전자간증 · 자간증"
    statement: "크레아티닌 >1.2 mg/dL 이거나 소변 <30 mL/시간이 4시간 넘게 이어지면 부하량은 그대로 두고 유지량을 1 g/시간으로 줄인다 [[katsi-2024: 황산마그네슘 절]]"
    exceptions: "콩팥 기능이 정상이면 혈중 농도를 늘 잴 필요는 없다 [[katsi-2024: 황산마그네슘 절]]"
    source: katsi-2024
    basis: current
    exams: [kmle, usmle]
  - id: sflt-plgf-38
    name: sFlt-1/PlGF 비 38
    kind: 배제 기준
    population: "임신 24주 0일–36주 6일, 전자간증이 의심되는 단태 임신"
    statement: "38 이하이면 1주 안에 전자간증이 생기지 않을 음성 예측도가 99.3 % 다 [[zeisler-2016: 초록]]"
    exceptions: "38 을 넘어도 4주 안 발생의 양성 예측도는 36.7 % 라 확진이 아니다 [[zeisler-2016: 초록]]. 해리슨은 ≥40 이면 2주 안에 중증 양상 전자간증이 될 위험이 높다고 적는다 [[harrison-22: 491장 p.3899]]"
    source: zeisler-2016
    basis: current
    exams: [kmle, usmle]
  - id: aspirin-start
    name: 저용량 아스피린 시작 주수
    kind: 예방 권고
    population: "전자간증 고위험 임신부"
    statement: "81 mg/일을 12주에서 28주 사이에, 가능하면 16주 전에 시작해 분만까지 매일 먹는다 [[acog-743: 초록]]"
    exceptions: "해리슨은 12–14주 시작으로 적는다 [[harrison-22: 491장 p.3899]]"
    source: acog-743
    basis: current
    exams: [kmle, usmle]
tables:
  - id: toxicity-order
    section: "가르는 소견 — 반사, 호흡, 심장 순서로 나빠진다"
    title: "마그네슘 농도와 징후 — 두 자료의 값"
    role: criteria
    span: column
    columns: ["징후", "약동학 종설(2000)", "자간증 종설(2024)"]
    rows:
      - ["치료 범위", "1.8–3.0 mmol/L (4.4–7.3 mg/dL)", "4–7 mEq/L"]
      - ["무릎반사 소실 — 첫 경고", "3.5–5 mmol/L (8.5–12 mg/dL)", "8–10 mEq/L"]
      - ["호흡 억제 · 마비", "5–6.5 mmol/L (12–16 mg/dL)", "15 mEq/L"]
      - ["심정지", ">12.5 mmol/L (>30 mg/dL)", "≥20 mEq/L"]
    note: "출처: [[lu-2000: 초록]] [[katsi-2024: 황산마그네슘 절]]. 괄호 안 mg/dL 은 1 mmol/L = 2 mEq/L ≈ 2.43 mg/dL 로 환산한 값이다 [[zavaleta-2026: 표 2]]."
  - id: timeline
    section: "선택 — 전자간증, 시기마다 무엇을 하나"
    title: "전자간증 — 시기마다 무엇을 하나"
    role: treatment
    span: full
    columns: ["때", "할 일", "조건", "근거"]
    rows:
      - ["다음 임신 12주부터(28주 전, 가능하면 16주 전)", "저용량 아스피린 81 mg/일, 분만까지", "전자간증 병력 같은 고위험 인자가 하나라도 있다", "[[acog-743: 초록]] [[harrison-22: 491장 p.3899]]"]
      - ["24주–36주 6일, 의심만 될 때", "sFlt-1/PlGF 비", "38 이하이면 1주 안 발생을 배제한다. 넘어도 확진은 아니다", "[[zeisler-2016: 초록]]"]
      - ["37주 이후, 중증 양상 없음", "분만 — 산과적 문제가 없으면 유도", "혈압이 160/110 아래여도 더 기다리지 않는다", "[[harrison-22: 491장 p.3899]]"]
      - ["34주 이후, 중증 양상", "황산마그네슘을 주며 분만", "34주 미만이고 안정하면 3차 병원에서 기대 요법", "[[harrison-22: 491장 p.3899]] [[zavaleta-2026: 본문]]"]
      - ["마그네슘 주입 중", "반사, 호흡수, 소변량 확인", "반사가 사라지면 끊고 칼슘 글루콘산염", "[[katsi-2024: 황산마그네슘 절]]"]
      - ["분만 뒤", "황산마그네슘을 24시간 유지", "그 뒤로는 혈압과 심혈관 위험을 오래 추적", "[[katsi-2024: 황산마그네슘 절]] [[harrison-22: 491장 p.3899]]"]
diagram:
  title: "황산마그네슘 주입 중 — 이어 갈까, 줄일까, 끊을까"
  nodes:
    - {id: start, kind: start, text: "황산마그네슘 주입 중"}
    - {id: info, kind: info, text: "무릎반사 · 호흡수 · 소변량 · 크레아티닌"}
    - {id: tox, kind: decision, text: "반사가 없거나 호흡이 느린가?"}
    - {id: stop, kind: step, text: "주입 중단 + 칼슘 글루콘산염 정맥 주사"}
    - {id: resp, kind: decision, text: "호흡이 돌아오나?"}
    - {id: watch, kind: end, text: "농도 · 심전도를 보며 관찰"}
    - {id: air, kind: end, text: "기관 삽관, 콩팥이 나쁘면 혈액투석"}
    - {id: renal, kind: decision, text: "소변이 줄거나 Cr >1.2 인가?"}
    - {id: low, kind: end, text: "유지량 1 g/시간으로 줄이고 농도 측정"}
    - {id: go, kind: end, text: "그대로 유지, 분만 뒤 24시간까지"}
  edges:
    - {from: start, to: info}
    - {from: info, to: tox}
    - {from: tox, to: stop, label: "예"}
    - {from: tox, to: renal, label: "아니오"}
    - {from: stop, to: resp}
    - {from: resp, to: watch, label: "예"}
    - {from: resp, to: air, label: "아니오"}
    - {from: renal, to: low, label: "예"}
    - {from: renal, to: go, label: "아니오"}
diagram_notes:
  - "칼슘 글루콘산염은 10 % 용액 10 mL(1 g)를 5분에 걸쳐 준다 [[katsi-2024: 황산마그네슘 절]]."
  - "소변 <30 mL/시간이 4시간 넘으면 1 g/시간으로 줄이고, 4시간에 100 mL 도 안 되면 멈추고 콩팥부터 본다 [[katsi-2024: 황산마그네슘 절]]."
pitfalls:
  - contrast: "날록손 vs 칼슘 글루콘산염 — 산후에 모르핀도 맞았다면"
    point: "아편유사제도 호흡을 늦추지만 동공이 작아지고 무릎반사는 대개 남는다. 반사가 없고 동공이 작지 않으며 소변이 줄었으면 마그네슘이다 — 고마그네슘혈증은 오히려 동공을 키울 수 있다 [[harrison-22: 421장 p.3268]]."
    covers: ["kmle-2026-1975:B", "usmle-2026-0288:D"]
  - contrast: "소변이 줄었으니 푸로세미드?"
    point: "핍뇨는 마그네슘이 쌓인 까닭이지 먼저 고칠 표적이 아니다. 이뇨제는 콩팥이 정상일 때 배설을 도울 뿐 지금의 호흡 억제를 풀지 못한다. 길항제는 칼슘이고, 콩팥이 나쁘면 투석이다 [[katsi-2024: 황산마그네슘 절]]."
    covers: ["kmle-2026-1975:A", "usmle-2026-0288:A"]
  - contrast: "처지는 전자간증 환자 — 디아제팜 · 로라제팜 · 응급 제왕절개?"
    point: "경련이 없는데 벤조디아제핀을 주면 호흡이 더 눌린다. 자간증이 다가올 때는 반사가 항진되지 사라지지 않는다. 분만도 산모의 호흡을 살린 다음이다."
    covers: ["kmle-2026-1975:D", "kmle-2026-1975:E", "usmle-2026-0288:E"]
  - contrast: "sFlt-1/PlGF 비가 낮다 = 태반이 정상이다?"
    point: "아니다. 38 이하는 앞으로 1주 안에 전자간증이 생길 가능성이 매우 낮다는 뜻일 뿐이다. 태반 나선동맥이 정상이라는 증명도, 남은 임신 전체의 보증도 아니다 [[zeisler-2016: 초록]]."
    covers: ["kmle-2026-1209:A", "kmle-2026-1209:B", "kmle-2026-1209:D"]
exam_points:
  kmle: "농도가 mg/dL 로 나온다. 반사 소실은 약 8.5–12, 호흡 억제는 12 이상이지만 징후가 있으면 숫자가 낮아도 치료한다 [[lu-2000: 초록]]."
  usmle: "Serum magnesium 결과가 pending 이어도 areflexia 와 respiratory depression 이 있으면 calcium gluconate 가 먼저다 [[zavaleta-2026: 본문]]."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 421 (고마그네슘혈증) · Chapter 491: Medical Disorders During Pregnancy"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 421장 p.3267–3268 · 491장 p.3899"
    checked_at: 2026-12-22
    checked: "421장 본문 대조 — 신부전 없이는 드묾, >2 mmol/L(>4 mEq/L, >4.8 mg/dL)에서 혈관확장 · 신경근 차단, >4 mmol/L 에서 혼수와 반사 저하, 동공 산대 · 서맥 · PR/QRS/QT 연장, 10 mmol/L 가까이에서 무수축, 공급 중단 · 수액 · 투석 · 정맥 칼슘 100–200 mg. 491장 p.3899 — sFlt-1/PlGF ≥40, 아스피린 12–14주 시작, 중증 양상 없으면 37주 분만, 중증이면 34주 미만의 3차 병원 대상 말고는 분만, 뒷날 심혈관질환 위험. 491장에는 황산마그네슘이 없다"
    verified: text
  - id: katsi-2024
    org: "Journal of Cardiovascular Development and Disease"
    title: "Diagnosis and Treatment of Eclampsia"
    kind: review
    year: 2024
    citation: "Katsi V, Svigkou A, Dima I, Tsioufis K. J Cardiovasc Dev Dis 2024;11(9):257"
    doi: "10.3390/jcdd11090257"
    pmid: "39330315"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11432638/"
    checked_at: 2026-12-22
    checked: "본문 대조 — 치료 범위 4–7 mEq/L, 반사 소실 8–10, 호흡 억제 15, 심정지 20 mEq/L 이상, 유지 조건(반사 · 호흡 >12 · 소변 >100 mL/4시간), 콩팥 기능 저하 때 1 g/시간, 10 % 칼슘 글루콘산염 10 mL 를 5분에, 분만 뒤 24시간 유지"
    verified: text
  - id: zavaleta-2026
    org: "Cureus"
    title: "A Narrative Review of Magnesium Therapy in Hospital Practice: Established Indications, Unresolved Questions, and Safe Prescribing"
    kind: review
    year: 2026
    citation: "Zavaleta-Monestel E, Rocha-Romero A, Castro-Gamboa JA, et al. Cureus 2026;18(11):e119887"
    doi: "10.7759/cureus.119887"
    pmid: "43214863"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13885215/"
    checked_at: 2026-12-22
    checked: "고마그네슘혈증 절과 표 2 대조 — 단위 환산, 미국 제품 설명서 값(4 mEq/L 위에서 반사 감소, 10 mEq/L 에서 반사 소실과 호흡 마비 위험, 12 mEq/L 위는 치명적일 수 있음), 농도와 증상의 관계가 일정하지 않음, 칼슘 글루콘산염 1 g 은 칼슘 약 93 mg"
    verified: text
  - id: lu-2000
    org: "Clinical Pharmacokinetics"
    title: "Magnesium sulfate in eclampsia and pre-eclampsia: pharmacokinetic principles"
    kind: review
    year: 2000
    citation: "Lu JF, Nightingale CH. Clin Pharmacokinet 2000;38(4):305–14"
    doi: "10.2165/00003088-200038040-00002"
    pmid: "10803454"
    checked_at: 2026-12-22
    checked: "초록 대조 — 치료 범위 1.8–3.0, 무릎반사 소실 3.5–5, 호흡 마비 5–6.5, 전도 이상 >7.5, 심정지 >12.5 mmol/L, 24시간에 90 % 가 소변으로 배설"
    verified: abstract
  - id: zeisler-2016
    org: "New England Journal of Medicine"
    title: "Predictive Value of the sFlt-1:PlGF Ratio in Women with Suspected Preeclampsia"
    kind: trial
    year: 2016
    citation: "Zeisler H, et al. N Engl J Med 2016;374(1):13–22"
    doi: "10.1056/NEJMoa1414838"
    pmid: "26735990"
    checked_at: 2026-12-22
    checked: "초록 대조 — 24주 0일–36주 6일, 38 이하의 1주 음성 예측도 99.3 %, 38 초과의 4주 양성 예측도 36.7 %"
    verified: abstract
  - id: acog-743
    org: "American College of Obstetricians and Gynecologists"
    title: "ACOG Committee Opinion No. 743: Low-Dose Aspirin Use During Pregnancy"
    kind: guideline
    year: 2018
    citation: "Obstet Gynecol 2018;132(1):e44–e52"
    doi: "10.1097/AOG.0000000000002708"
    pmid: "29939940"
    checked_at: 2026-12-22
    checked: "초록 대조 — 81 mg/일, 12–28주 사이(가능하면 16주 전) 시작, 분만까지, 고위험 인자 목록에 전자간증 병력"
    verified: abstract
  - id: uspstf-2021
    org: "US Preventive Services Task Force"
    title: "Aspirin Use to Prevent Preeclampsia and Related Morbidity and Mortality: US Preventive Services Task Force Recommendation Statement"
    kind: guideline
    year: 2021
    citation: "JAMA 2021;326(12):1186–1191"
    doi: "10.1001/jama.2021.14781"
    pmid: "34581729"
    checked_at: 2026-12-22
    checked: "초록 대조 — 고위험 임신부에서 12주 뒤 81 mg/일(B 권고). 2026년 정정문(PMID 41989770)이 있으나 내용은 읽지 못함"
    verified: abstract
checks:
  - q: "황산마그네슘 2 g/시간 주입 중 무릎반사가 없고 호흡 8회/분, 농도 결과는 1시간 뒤 나온다. 지금 할 일은?"
    a: "주입을 끊고 칼슘 글루콘산염을 정맥으로 준다 — 결과를 기다리지 않는다"
    d: ["농도가 나올 때까지 유지량을 절반으로 줄여 둔다", "날록손을 준다 — 호흡이 느리면 아편유사제가 원인이다", "로라제팜을 준다 — 자간증 경련이 곧 온다"]
  - q: "마그네슘 독성에서 무릎반사를 매번 두드려 보는 까닭은?"
    a: "호흡 억제보다 낮은 농도에서 먼저 사라지는 경고 징후라서"
    d: ["심전도 변화보다 늦게 나타나 중증도를 재려고", "치료 범위에 들어왔다는 표시라 없어질 때까지 올리려고", "혈압이 잘 조절되는지 간접으로 보려고"]
  - q: "29주에 전자간증이 의심되고 sFlt-1/PlGF 비가 24 다. 무엇을 말할 수 있나?"
    a: "앞으로 1주 안에 전자간증이 생길 가능성이 매우 낮다"
    d: ["나선동맥이 정상으로 바뀌었다는 증명이다", "분만할 때까지 전자간증이 생기지 않는다", "4주 안에 전자간증이 거의 확실히 생긴다"]
variants:
  - id: v1
    context: "콩팥 기능만 떨어지고 독성 징후는 아직 없는 경우 — 끊을지 줄일지가 갈림"
    stem: "36세 초산부가 임신 35주에 중증 양상 전자간증으로 분만한 뒤 황산마그네슘을 2 g/시간으로 5시간째 맞고 있다. 의식은 또렷하고 두통은 없다. 혈압 146/92 mmHg, 맥박 84회/분, 호흡 16회/분, 산소포화도 98 % 이다. 무릎반사는 양쪽 모두 정상이다. 지난 4시간 소변은 150 mL 이다. 혈청 크레아티닌은 입원 때 0.8 mg/dL 에서 오늘 1.5 mg/dL 로 올랐다. 가장 적절한 처치는?"
    choices: ["A. 칼슘 글루콘산염 정맥 주사", "B. 주입을 끊고 디아제팜으로 바꿈", "C. 유지량을 3 g/시간으로 올림", "D. 유지량을 1 g/시간으로 줄이고 혈중 농도 측정", "E. 2 g/시간을 유지하고 다음 날 크레아티닌 재검"]
    answer: "D"
    explanation: "반사가 있고 호흡도 정상이라 아직 독성은 아니다. 그러나 크레아티닌이 1.2 mg/dL 을 넘어 마그네슘이 쌓이기 시작할 상황이다. 경련 예방은 이어 가되 유지량을 1 g/시간으로 줄이고 농도를 잰다 [[katsi-2024: 황산마그네슘 절]]. 칼슘 글루콘산염은 반사 소실이나 호흡 억제가 나타났을 때의 길항제다. 분만 뒤 24시간은 경련 위험이 남아 있어 예방을 멈추지 않고, 디아제팜은 경련 예방에서 마그네슘보다 못하다. 2 g/시간을 그대로 두면 다음 날 전에 독성이 올 수 있다."
    kind: application
  - id: v2
    context: "자간증 경련 뒤 처진 환자 — 경련 뒤 졸림과 약의 독성을 반사로 가름"
    stem: "27세 초산부가 임신 34주에 전신 경련을 일으켜 황산마그네슘 부하량을 맞고 2 g/시간으로 유지 중이다. 경련은 그 뒤 없었고 한 시간 만에 의식을 되찾았으나, 7시간이 지난 지금 다시 불러도 겨우 눈을 뜬다. 혈압 132/84 mmHg, 맥박 58회/분, 호흡 7회/분, 산소포화도 89 % 이다. 동공은 양쪽 5 mm 이고 빛에 반응한다. 팔다리에 힘이 없고 무릎반사가 나오지 않는다. 지난 4시간 소변은 45 mL 이다. 심전도에서 PR 간격이 길다. 태아 심박동은 130회/분이고 변이도가 줄었다. 산소를 주면서 가장 먼저 할 처치는?"
    choices: ["A. 로라제팜 정맥 주사", "B. 주입 중단과 칼슘 글루콘산염 정맥 주사", "C. 응급 제왕절개", "D. 날록손 정맥 주사", "E. 뇌 컴퓨터단층촬영"]
    answer: "B"
    explanation: "한 번 깨어났다가 다시 처졌으므로 경련 뒤 졸림으로 설명되지 않는다. 무릎반사 소실, 호흡 7회/분, 핍뇨, PR 연장이 모이면 마그네슘 독성이다 [[harrison-22: 421장 p.3268]]. 주입을 끊고 칼슘 글루콘산염을 주며 호흡을 돕는다 [[katsi-2024: 황산마그네슘 절]]. 로라제팜은 호흡을 더 누른다. 아편유사제를 맞지 않았고 동공도 작지 않아 날록손은 맞지 않는다. 제왕절개와 뇌 촬영은 산모의 호흡이 안정된 다음이다."
    kind: application
figures_none: "반사 · 호흡 · 소변으로 독성을 알아보고 약을 고르는 목표 — 판독할 영상 소견이 시험 단서가 아니다"
---

## 판단 — 왜 농도보다 반사를 먼저 보나
- 농도와 증상의 관계는 사람마다 다르다. 징후가 뚜렷하면 어떤 농도에서든 바로 치료한다 [[zavaleta-2026: 본문]].
- 무릎반사는 호흡이 멎기 전에 먼저 사라진다 [[lu-2000: 초록]]. 그래서 반사가 있으면 이어 가고, 없으면 멈춘다.
- 핍뇨와 크레아티닌 상승은 「왜 쌓였나」를 알려 준다. 고마그네슘혈증은 콩팥 기능이 정상이면 드물다 [[harrison-22: 421장 p.3267]].

## 기전 — 막힌 배설, 막힌 신경근 전달
마그네슘은 거의 모두 소변으로 나가 투여량의 90 % 가 24시간 안에 빠진다 [[lu-2000: 초록]]. 전자간증으로 콩팥 기능이 떨어지면 유지 주입만으로도 쌓인다. 마그네슘은 칼슘과 맞서는 이온이라 농도가 오르면 신경근 전달이 막히고 혈관이 늘어난다 [[harrison-22: 421장 p.3267]]. 무릎반사가 먼저 꺼지고, 호흡근이 약해지며, 심장 전도가 늦어진다. 정맥 칼슘은 신경근과 심장에서 이 작용을 잠시 되돌린다 [[zavaleta-2026: 본문]]. 마그네슘을 몸 밖으로 빼는 것은 아니므로 주입 중단이 함께 가야 한다.

## 가르는 소견 — 반사, 호흡, 심장 순서로 나빠진다
- 이른 징후는 오심, 얼굴 화끈거림, 졸림, 근력 약화다. 승압제에 반응하지 않는 저혈압이 먼저 올 수도 있다 [[harrison-22: 421장 p.3267–3268]].
- 심전도에서는 PR · QRS · QT 가 길어지고 서맥과 심차단이 온다 [[harrison-22: 421장 p.3268]].
- 단위를 먼저 확인한다. 같은 환자의 값이 4 mmol/L, 8 mEq/L, 9.7 mg/dL 로 다르게 적힌다.

## 선택 — 전자간증, 시기마다 무엇을 하나
- 표에서 임신 주수를 먼저 찾고 중증 양상이 있는지 본다. 중증 양상의 기준과 34주 갈림은 관련 정리본에 있다.
- 37주를 넘으면 혈압약으로 임신을 끌지 않는다. 폐 성숙을 위한 스테로이드도 기다릴 이유가 되지 않는다.
- 아스피린은 예방약이다. 28주를 넘겨 시작하는 것은 권고 범위 밖이다 [[acog-743: 초록]].

## 권고와 예외
- 표준 용량은 4 g 부하 뒤 1–2 g/시간이다 [[lu-2000: 초록]].
- 해리슨은 칼슘 100–200 mg 을 1–2시간에 걸쳐 주라고 적는다 [[harrison-22: 421장 p.3268]]. 10 % 칼슘 글루콘산염 10 mL(1 g)에 든 칼슘이 약 93 mg 이라 양은 비슷하고 속도가 다르다 [[zavaleta-2026: 본문]].
- 칼슘에 반응이 모자라면 기관 삽관으로 숨을 돕고, 신부전이면 혈액투석으로 뺀다 [[katsi-2024: 황산마그네슘 절]].
- 중증근무력증에는 황산마그네슘을 쓰지 않는다. 신경근 전달이 더 막힌다 [[katsi-2024: 황산마그네슘 절]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 호흡 억제가 오는 농도** — 시험 기준: 반사 소실이 먼저고 약 12 mg/dL(5 mmol/L)부터 호흡이 눌린다 [[lu-2000: 초록]] / 다른 기준: 15 mEq/L(약 18 mg/dL) [[katsi-2024: 황산마그네슘 절]], 미국 제품 설명서는 10 mEq/L(약 12 mg/dL)에서 반사 소실과 호흡 마비 위험을 함께 든다 [[zavaleta-2026: 본문]] / 왜 다른가: 단위가 섞여 있고 농도와 증상이 꼭 맞물리지 않는다 / 시험에서는: KMLE 는 9–10 mg/dL 라도 반사 소실과 호흡 저하가 있으면 독성으로 답한다 · USMLE 는 결과가 나오기 전에 치료를 고르게 한다.
- **Z2 맥락 · 아스피린을 언제 시작하나** — 시험 기준: 12주를 넘기면 시작하고 16주 전이 좋다 [[acog-743: 초록]] / 다른 기준: 해리슨은 12–14주 [[harrison-22: 491장 p.3899]], USPSTF 는 12주 뒤라고만 적는다 [[uspstf-2021: 초록]] / 왜 다른가: 효과를 기대하는 때와 시작해도 되는 끝을 따로 적었다 / 시험에서는: KMLE 는 12–14주가 답이고 「28주 이후」는 오답 · USMLE 는 12–28주, optimally before 16 weeks.
