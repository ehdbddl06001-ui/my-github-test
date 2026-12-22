---
id: cn.neph.hyponatremia.severe-symptomatic-hypertonic-bolus
type: concept
topic: Nephrology
see_also: [Neurology, Endocrinology]
date: 2026-12-22
updated: 2026-12-22
version: 1
outline: h53
roots_none: "항이뇨호르몬이 물 배설을 조절하고 뇌세포가 삼투압에 적응하는 과정을 다루는 기초 정리본이 아직 없다 — 생기면 뿌리로 잇는다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "저나트륨혈증 경련 — 원인보다 3 % 식염수 볼루스 먼저"
objective: "저나트륨혈증에 경련이나 의식 저하가 있으면 원인을 가리기 전에 3 % 식염수를 볼루스로 주고, 하루 교정 한도를 지키며, 한도를 넘으면 5 % 포도당과 데스모프레신으로 되돌린다. 급한 불을 끈 뒤 소변 삼투압 · 소변 나트륨 · 체액량으로 원인을 가른다"
objective_kind: 치료
condition: 중증 증상이 있는 저장성 저나트륨혈증(severe symptomatic hypotonic hyponatremia)
exams: [kmle, usmle]
summary:
  - "결론: 저나트륨혈증에 경련 · 의식 저하가 있으면 원인 검사를 기다리지 않고 3 % 식염수 100–150 mL 를 볼루스로 준다."
  - "시험 단서: 마라톤 · 수술 · 엑스터시(MDMA) 뒤의 경련과 혼동 — acute symptomatic hyponatremia."
  - "왜: 나트륨을 4–6 mEq/L 만 올려도 뇌부종 증상이 풀린다. 너무 많이 올리면 삼투성 탈수초 증후군이 온다."
  - "하루 한도는 10, 고위험이면 8 mEq/L 다. 넘었으면 5 % 포도당과 데스모프레신으로 다시 낮춘다."
  - "쓰지 않는 약: 경련 중인 저나트륨혈증에 톨밥탄, 이미 한도를 넘긴 환자에게 3 % 식염수 · 톨밥탄 · 푸로세미드."
criteria:
  - id: severe-symptoms
    name: 중증 증상
    kind: 중증도 기준
    population: "저장성 저나트륨혈증 환자"
    statement: "구토, 혼미, 경련, 혼수(글래스고 혼수 척도 8 이하) [[ksn-2022: 표 2]]"
    exceptions: "구토 없는 구역 · 혼동 · 두통 · 졸림은 중등도다. 유럽 지침은 여기에도 150 mL 볼루스를 한 번 준다 [[spasovski-2014: 7.2]]"
    source: ksn-2022
    basis: current
    exams: [kmle, usmle]
  - id: bolus-dose
    name: 3 % 식염수 볼루스
    kind: 치료 용량
    population: "중증 증상이 있는 저나트륨혈증"
    statement: "100 mL 를 10분에, 필요하면 3번까지. 또는 150 mL 를 20분에, 2–3번 [[ksn-2022: 표 4]]"
    exceptions: "4–6 mEq/L 오르면 멈춘다 [[ksn-2022: 권고 3]] [[harrison-22: 56장 p.351]] [[harrison-22: 393장 p.3020]]"
    source: ksn-2022
    basis: current
    exams: [kmle, usmle]
  - id: correction-limit
    name: 하루 교정 한도
    kind: 안전 한도
    population: "만성(48시간 이상)이거나 언제 시작했는지 모르는 저나트륨혈증"
    statement: "24시간에 10 mEq/L 이상 올리지 않는다. 고위험이면 8 을 넘기지 않는다 [[ksn-2022: 과교정 절]]"
    exceptions: "고위험: 나트륨 105 이하, 저칼륨혈증, 알코올 사용장애, 영양실조, 진행된 간질환 [[ksn-2022: 과교정 절]]"
    source: ksn-2022
    basis: current
    exams: [kmle, usmle]
  - id: relowering
    name: 과교정 되돌리기
    kind: 치료 용량
    population: "하루 한도를 넘긴 환자"
    statement: "5 % 포도당 3 mL/kg/시간(미국) 또는 10 mL/kg 를 1시간에(유럽). 여기에 데스모프레신 2–4 μg(미국) 또는 2 μg(유럽) 정맥 주사를 더한다 [[ksn-2022: 표 4]]"
    exceptions: "데스모프레신은 8시간보다 자주 되풀이하지 않는다 [[spasovski-2014: 7.5]]"
    source: ksn-2022
    basis: current
    exams: [kmle, usmle]
tables:
  - id: cause-ddx
    title: "저장성 저나트륨혈증 — 원인 가르기"
    role: differential
    span: full
    section: "가르는 소견 — 소변 삼투압, 소변 나트륨, 체액량"
    columns: ["원인", "소변 삼투압 (mOsm/kg)", "소변 나트륨 (mEq/L)", "체액량", "가르는 단서", "치료 방향"]
    rows:
      - ["원발성 다음증", "**<100**", "—", "정상이거나 조금 많다", "잘 먹는데 물을 하루 12 L 넘게 마신다. 조현병에서 흔하다", "물을 줄인다"]
      - ["용질 섭취 부족(맥주만 마심, 극단적 채식)", "**<100**, 넓게 잡으면 <200", "<20", "정상", "**거의 먹지 않으면서** 하루 3–4 L 만 마셔도 생긴다", "식사와 생리식염수. 저절로 빨리 오르니 과교정을 막는다"]
      - ["SIADH", ">100", ">30", "**정상**", "요산 <4 mg/dL, 갑상선 · 부신 정상, 이뇨제 없음", "수분 제한"]
      - ["뇌염분소실", ">100", ">30", "**줄었다**", "뇌출혈이나 뇌수술 뒤, 소변이 들어간 양보다 많고 체중이 준다", "식염수와 염분. 수분 제한은 하지 않는다"]
      - ["콩팥 밖 체액 손실(구토 · 설사)", ">100", "<20–30", "**줄었다**", "생리식염수를 주면 나트륨이 오른다", "생리식염수"]
      - ["부신 · 갑상선 기능저하", ">100", ">30", "이차성 부신 · 갑상선은 정상, 일차성 부신은 줄었다", "코르티솔이나 TSH 이상. 일차성 부신이면 고칼륨혈증", "모자란 호르몬을 준다"]
    note: "근거: [[harrison-22: 56장 p.347–351]] [[harrison-22: 55장 p.343–344]] [[ksn-2022: 그림 1]]. 다음증의 12 L 는 위 기전 절의 계산에서 나온 어림값이라, 식사가 적으면 더 적게 마셔도 생긴다. 조현병 [[harrison-22: 393장 p.3016]]. 부종이 있는 심부전 · 간경변 · 신증후군은 체액량이 많아 따로 가른다."
  - id: treat-limit
    title: "처치와 교정 한도"
    role: treatment
    span: full
    section: "선택 — 볼루스, 한도, 되돌리기"
    columns: ["상황", "처치", "목표와 한도"]
    rows:
      - ["경련 · 혼수 등 중증 증상", "**3 % 식염수 볼루스** — 100 mL 를 10분에(3번까지) 또는 150 mL 를 20분에(2–3번)", "4–6 mEq/L 오르면 멈춘다"]
      - ["급한 증상이 풀린 뒤", "볼루스를 멈추고 원인을 치료한다. 나트륨과 소변량을 자주 잰다", "첫 24시간 10 mEq/L 미만, 48시간 18 mEq/L 이하"]
      - ["탈수초 고위험(나트륨 105 이하, 알코올, 영양실조, 저칼륨, 간질환)", "위와 같되 더 천천히", "어느 24시간에도 **8 mEq/L** 이하"]
      - ["한도를 넘었다, 묽은 소변이 쏟아진다", "올리던 치료를 멈추고 **5 % 포도당 + 데스모프레신**", "한도 안으로 다시 낮춘다"]
      - ["증상이 가볍고 오래됨", "볼루스를 하지 않는다. 원인에 맞춘 치료", "같은 한도를 지킨다"]
    note: "용량과 한도: [[ksn-2022: 표 4]], [[harrison-22: 56장 p.350–351]], 48시간 18 mEq/L 와 고위험 8 mEq/L 는 [[sterns-2024: 지침 비교 절]]. 되돌리기: [[spasovski-2014: 7.5]] [[harrison-22: 56장 p.351]]."
diagram:
  title: "저장성 저나트륨혈증 — 증상, 원인, 한도의 순서"
  nodes:
    - {id: start, kind: start, text: "혈청 나트륨이 낮고 혈청 삼투압도 낮다"}
    - {id: info, kind: info, text: "중증 증상: 경련 · 혼수 · 혼미 · 구토"}
    - {id: sev, kind: decision, text: "중증 증상이 있는가?"}
    - {id: bolus, kind: step, text: "3 % 식염수 볼루스 — 4–6 mEq/L 까지"}
    - {id: uosm, kind: decision, text: "소변 삼투압이 100 미만인가?"}
    - {id: dil, kind: step, text: "다음증 또는 용질 섭취 부족"}
    - {id: conc, kind: step, text: "소변 나트륨과 체액량으로 가른다(표)"}
    - {id: over, kind: decision, text: "하루 한도(10, 고위험 8)를 넘었나?"}
    - {id: relow, kind: end, text: "5 % 포도당 + 데스모프레신"}
    - {id: cont, kind: end, text: "원인 치료, 나트륨과 소변량을 다시 잰다"}
  edges:
    - {from: start, to: info}
    - {from: info, to: sev}
    - {from: sev, to: bolus, label: "있다"}
    - {from: sev, to: uosm, label: "없다"}
    - {from: bolus, to: uosm}
    - {from: uosm, to: dil, label: "100 미만"}
    - {from: uosm, to: conc, label: "100 이상"}
    - {from: dil, to: over}
    - {from: conc, to: over}
    - {from: over, to: relow, label: "넘었다"}
    - {from: over, to: cont, label: "안 넘었다"}
diagram_notes:
  - "혈당이 100 mg/dL 오를 때마다 나트륨은 1.6–2.4 mEq/L 떨어진다. 고혈당이면 먼저 보정한다 [[harrison-22: 56장 p.350]]."
  - "볼루스를 주면서 소변 검체를 받아 두면 원인 검사도 늦지 않는다."
pitfalls:
  - contrast: "나트륨이 낮으니 생리식염수를 넣거나 물을 끊는다?"
    point: "경련 중인 뇌부종에는 느리다. 생리식염수의 나트륨은 154 mEq/L 로 3 % 식염수(513)의 3분의 1도 안 된다 [[harrison-22: 56장 p.347]] [[harrison-22: 56장 p.351]]. 톨밥탄은 급성 저나트륨혈증에 승인된 자리가 없고, 고리 이뇨제는 폐부종이 있을 때 곁들이는 약이다 [[harrison-22: 56장 p.351]]."
    exception: "구토 · 설사로 체액이 준 환자가 중증 증상이 없으면 생리식염수가 맞다."
    covers: ["kmle-2026-1391:A", "kmle-2026-1391:B", "kmle-2026-1391:D", "kmle-2026-1391:E"]
  - contrast: "너무 빨리 올랐으면 수액만 끊고 기다린다?"
    point: "묽은 소변이 쏟아지는 동안에는 수액을 끊어도 나트륨이 계속 오른다. 물을 넣고(5 % 포도당) 물이 새는 것을 막아야(데스모프레신) 되돌아간다 [[harrison-22: 56장 p.351]]. 푸로세미드와 톨밥탄은 물을 더 내보내 나트륨을 더 올린다."
    covers: ["kmle-2026-1455:A", "kmle-2026-1455:B", "kmle-2026-1455:C", "kmle-2026-1455:E"]
  - contrast: "소변이 묽으면 모두 원발성 다음증?"
    point: "소변 삼투압 <100 은 항이뇨호르몬이 꺼졌다는 뜻이라 SIADH · 부신기능저하 · 체액 결핍과 멀다. 남은 둘은 먹은 양으로 가른다. 잘 먹는데 엄청나게 마셨으면 다음증, 거의 먹지 않고 3–4 L 를 마셨으면 용질 섭취 부족이다 [[harrison-22: 56장 p.349–350]]."
    covers: ["kmle-2026-1703:A", "kmle-2026-1703:B", "kmle-2026-1703:C", "kmle-2026-1703:E"]
  - contrast: "뇌질환 뒤의 저나트륨혈증이면 SIADH?"
    point: "소변 삼투압과 소변 나트륨은 뇌염분소실에서도 똑같이 높다. 가르는 것은 체액량이다. 체액이 줄었는데 소변으로 나트륨이 새면 뇌염분소실이다 [[harrison-22: 56장 p.348]] [[harrison-22: 440장 p.3459]]. 체중 감소, 음수 출납, BUN 과 적혈구용적 상승이 그 증거다. 수액이 많아 묽어졌다면 체중이 늘어야 하고, 부신 · 갑상선 문제라면 호르몬 수치가 낮아야 한다."
    covers: ["kmle-2026-1736:A", "kmle-2026-1736:C", "kmle-2026-1736:D", "kmle-2026-1736:E"]
exam_points:
  kmle: "경련이나 의식 저하가 있으면 원인 감별 보기를 버리고 3 % 식염수 볼루스를 고른다. 경과 문제에서 하루 상승 폭이 10(고위험 8)을 넘으면 5 % 포도당 + 데스모프레신이다."
  usmle: "Seizure + acute hyponatremia → 100 mL bolus of 3% saline, 목표 4–6 mEq/L 상승. Overcorrection → D5W + desmopressin. Low urine osmolality(<100)는 primary polydipsia 와 low solute intake(beer potomania)를 식사량으로 가른다."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 56: Fluid and Electrolyte Disturbances · Chapter 55: Azotemia and Urinary Abnormalities · Chapter 393: Disorders of the Neurohypophysis · Chapter 440: Subarachnoid Hemorrhage"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 56장 p.347–351 · 55장 p.343–344 · 393장 p.3016, 3020 · 440장 p.3459, 3461"
    checked_at: 2026-12-22
    checked: "22판 본문 대조 — 56장: p.347 체액 결핍의 소변 나트륨과 생리식염수 농도(154), p.348 뇌염분소실 · 부신 · 갑상선 · SIAD 의 요산, p.349 용질 섭취 부족의 소변 검사, 뇌부종 증상, 급성 원인, 48시간 적응, p.350 탈수초 한도와 위험 인자, 소변 삼투압 해석, 혈당 보정, p.351 맥주만 마신 환자의 고위험, 3 % 식염수(513)와 100 mL 볼루스, 4–6 목표, 급성에서 바프탄 자리 없음, 칼륨 보충의 영향, 과교정에 데스모프레신과 5 % 포도당. 55장 p.343 하루 용질 600–800 mosmol, p.344 다음증의 최저 소변 삼투압 50. 393장 p.3016 다음증과 조현병, p.3020 SIAD 의 100 mL 볼루스. 440장 p.3459 · p.3461 거미막밑출혈 뒤 뇌염분소실과 수분 제한 금기"
    verified: text
  - id: ksn-2022
    org: "대한신장학회(Korean Society of Nephrology)"
    title: "Korean Society of Nephrology 2022 Recommendations on controversial issues in diagnosis and management of hyponatremia"
    kind: guideline
    year: 2022
    citation: "Lee Y, Yoo KD, Baek SH, et al. Korean J Intern Med 2022;37(6):1120–1137"
    doi: "10.3904/kjim.2022.174"
    pmid: "36245341"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9666265/"
    checked_at: 2026-12-22
    checked: "PMC 본문 대조 — 증상 중증도 분류, 진단 순서(소변 삼투압 100, 소변 나트륨 30), 간헐 볼루스 제안(권고 3)과 4–6 mmol/L 목표, 첫 볼루스 1시간 뒤와 그 뒤 6시간마다 측정, 표 4(미국 · 유럽 · 국내 시험의 볼루스와 되돌리기 용량), 하루 한도 10 과 고위험 8, 데스모프레신 개별화(권고 7)"
    verified: text
  - id: spasovski-2014
    org: "European Society of Intensive Care Medicine · European Society of Endocrinology · ERA-EDTA"
    title: "Clinical practice guideline on diagnosis and treatment of hyponatraemia"
    kind: guideline
    year: 2014
    citation: "Spasovski G, et al. Eur J Endocrinol 2014;170(3):G1–G47"
    doi: "10.1530/EJE-13-1020"
    pmid: "24569125"
    url: "https://academic.oup.com/ejendo/article/170/3/G1/6668028"
    checked_at: 2026-12-22
    checked: "본문을 웹 추출본으로 확인 — 7.1 중증 증상(150 mL 를 20분에, 5 mmol/L 오를 때까지 되풀이, 첫 24시간 10 · 그 뒤 24시간마다 8), 7.2 중등도 증상(150 mL 한 번), 7.5 과교정(전해질 없는 물 10 mL/kg 를 1시간에, 데스모프레신 2 μg 를 8시간보다 자주 주지 않음). PubMed 에서 2026-12-22 까지 새 판을 찾지 못함"
    verified: text
  - id: sterns-2024
    org: "Clinical Journal of the American Society of Nephrology"
    title: "Treatment Guidelines for Hyponatremia: Stay the Course"
    kind: review
    year: 2024
    citation: "Sterns RH, et al. Clin J Am Soc Nephrol 2024;19(1):129–135"
    doi: "10.2215/CJN.0000000000000244"
    pmid: "37379081"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10843202/"
    checked_at: 2026-12-22
    checked: "PMC 본문 가운데 지침 비교 절 대조 — 유럽 지침(첫날 10, 그 뒤 하루 8)과 미국 · 아일랜드 전문가 권고(보통 위험 24시간 10–12 와 48시간 18, 고위험 24시간 8), 과교정의 주된 원인은 묽은 소변의 갑작스러운 배출. 미국 전문가 권고(2013) 원문은 읽지 못해 이 종설로 확인"
    verified: text
  - id: mark-2026
    org: "Annals of Internal Medicine"
    title: "Sodium Correction Rates and Associated Outcomes Among Patients With Severe Hyponatremia: A Retrospective Cohort Study"
    kind: other
    year: 2026
    citation: "Mark DG, et al. Ann Intern Med 2026;179(3):330–339"
    doi: "10.7326/ANNALS-25-03676"
    pmid: "41587479"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조 — 나트륨 120 이하 환자 13,988명, 하루 최대 교정 폭이 8–12 인 군과 12 를 넘는 군에서 8 미만인 군보다 90일 사망 또는 지연 신경 합병증이 적음(위험차 −5.6, −9.0 %p). 관찰 연구라 남은 교란이 있음"
    verified: abstract
checks:
  - q: "마라톤 직후 경련하고 혼동이 이어진다. 나트륨 118 mEq/L. 첫 처치는?"
    a: "3 % 식염수를 볼루스로 준다."
    d: ["생리식염수 1 L 를 빨리 넣는다.", "소변 삼투압 결과를 보고 치료를 고른다.", "톨밥탄을 먹여 물을 내보낸다."]
  - q: "볼루스로 처음에 올리려는 나트륨 폭은?"
    a: "4–6 mEq/L."
    d: ["정상인 135 mEq/L 에 닿을 때까지.", "처음 몇 시간에 12 mEq/L.", "1–2 mEq/L 만 올리고 하루를 기다린다."]
  - q: "나트륨이 18시간에 13 mEq/L 올랐고 묽은 소변이 시간당 300 mL 나온다. 할 일은?"
    a: "5 % 포도당과 데스모프레신으로 다시 낮춘다."
    d: ["수액을 모두 끊고 지켜본다.", "푸로세미드로 소변을 더 뺀다.", "3 % 식염수를 천천히 이어 준다."]
variants:
  - id: v1
    context: "볼루스 뒤 증상이 풀렸을 때 — 멈추는 지점"
    stem: "26세 여자가 음악 축제에서 알약을 먹고 물을 많이 마신 뒤 경련하여 왔다. 혈청 나트륨은 116 mEq/L, 혈당은 92 mg/dL 였다. 3 % 식염수 100 mL 를 10분에 걸쳐 두 번 맞은 뒤 경련이 멈추었다. 지금은 이름과 장소를 정확히 말하고 두통도 줄었다. 다시 잰 나트륨은 121 mEq/L 이고 산소포화도는 98 % 이다. 가장 알맞은 다음 처치는?"
    choices: ["A. 3 % 식염수 100 mL 를 한 번 더 준다", "B. 나트륨이 135 mEq/L 가 될 때까지 3 % 식염수를 이어 준다", "C. 톨밥탄을 먹인다", "D. 5 % 포도당과 데스모프레신을 준다", "E. 볼루스를 멈추고 나트륨과 소변량을 되풀이해 잰다"]
    answer: "E"
    explanation: "나트륨이 5 mEq/L 올랐고 증상이 풀렸다. 볼루스의 목표(4–6 mEq/L)를 이뤘으므로 멈춘다 [[harrison-22: 56장 p.351]] [[ksn-2022: 권고 3]]. 더 올리면 하루 한도에 빨리 닿는다. 아직 한도를 넘지 않았으니 되돌리는 치료도 이르다. 다만 물이 갑자기 소변으로 빠지면 나트륨이 저절로 뛸 수 있어 소변량을 함께 본다 [[sterns-2024: 지침 비교 절]]."
    kind: application
  - id: v2
    context: "뇌수술 뒤 저나트륨혈증 — 원인을 가르면 치료가 반대가 된다"
    stem: "44세 남자가 뇌종양 수술을 받고 7일째다. 어제부터 머리가 무겁다고 하지만 의식은 맑고 경련은 없다. 이틀 동안 소변이 들어간 수액보다 1.8 L 많았고 체중은 1.6 kg 줄었다. 혈압 98/60 mmHg, 맥박 112회/분이며 입안이 말라 있다. 혈청 나트륨 128 mEq/L, 혈청 삼투압 266 mOsm/kg, 소변 삼투압 490 mOsm/kg, 소변 나트륨 142 mEq/L 이다. 이뇨제는 쓰지 않았고 아침 코르티솔과 갑상선 기능은 정상이다. 가장 알맞은 처치는?"
    choices: ["A. 하루 수분을 800 mL 로 제한한다", "B. 생리식염수와 경구 염분을 준다", "C. 톨밥탄을 먹인다", "D. 데스모프레신을 준다", "E. 5 % 포도당을 준다"]
    answer: "B"
    explanation: "소변 삼투압과 소변 나트륨만 보면 SIADH 와 같다. 그러나 출납이 음수이고 체중이 줄었으며 혈압이 낮고 맥박이 빨라 체액이 줄어 있다. 뇌수술 뒤의 뇌염분소실이며 염분을 충분히 채우면 반응한다 [[harrison-22: 56장 p.348]] [[harrison-22: 440장 p.3461]]. 수분 제한과 톨밥탄은 줄어든 체액을 더 줄인다. 데스모프레신과 5 % 포도당은 나트륨을 더 낮춘다. 중증 증상이 없어 볼루스가 급하지는 않다."
    kind: application
figures_none: "증상 · 피검사 · 소변 검사 수치로 처치를 정하는 목표다 — 판독할 영상이 시험 단서가 아니다"
---

## 판단 — 증상은 지금, 원인은 그다음
- 두 질문을 나눈다. 「지금 뇌가 위험한가」는 증상이 답하고, 「왜 떨어졌는가」는 소변이 답한다. 앞 질문의 답이 「예」면 뒤 질문을 기다리지 않는다.
- 숫자보다 증상을 본다. 나트륨이 108 이어도 경련이 없고 오래된 저나트륨혈증이면 볼루스가 아니라 천천히 올리기가 답이다.
- 볼루스가 끝나는 순간부터 문제는 뒤집힌다. 덜 오르는 것보다 너무 오르는 것을 걱정한다.

## 기전 — 붓는 뇌와 적응한 뇌
급히 떨어지면 물이 뇌세포로 들어가 단단한 머리뼈 안에서 뇌가 붓는다. 48시간쯤 지나면 뇌세포는 유기 삼투질을 내보내 적응한다 [[harrison-22: 56장 p.349]]. 적응한 뇌에서 나트륨을 빨리 올리면 삼투질을 되찾지 못한 세포가 상해 교뇌부터 탈수초가 온다. 하루 이상 지나 팔다리 마비, 삼킴 곤란, 말더듬으로 나타난다 [[harrison-22: 56장 p.350]].

콩팥이 하루에 버릴 수 있는 물은 「하루 용질 ÷ 가장 묽은 소변의 삼투압」이다. 보통 식사의 용질은 600–800 mosmol, 가장 묽은 소변은 50 mosmol/L 이므로 [[harrison-22: 55장 p.343–344]] 12–16 L 까지 버린다. 거의 먹지 않아 용질이 200 이면 4 L 가 끝이다.

## 가르는 소견 — 소변 삼투압, 소변 나트륨, 체액량
- 소변 삼투압이 첫 갈림길이다. 100 미만이면 항이뇨호르몬이 꺼져 있고, 100 이상이면 켜져 있다.
- 켜져 있으면 체액량을 본다. 소변 나트륨이 똑같이 높아도 체액이 정상이면 SIADH, 줄었으면 뇌염분소실이다. 치료가 물 제한과 염분 보충으로 갈린다.
- 거미막밑출혈 뒤 수분 제한은 뇌졸중 위험을 높일 수 있다 [[harrison-22: 440장 p.3459]].

## 선택 — 볼루스, 한도, 되돌리기
- 첫 볼루스 1시간 뒤 나트륨을 재고, 그 뒤 6시간마다 잰다 [[ksn-2022: 권고 3]]. 해리슨은 고장성 식염수를 주는 동안 2–4시간마다 재라고 한다 [[harrison-22: 56장 p.351]].
- 과교정은 식염수를 많이 줘서보다, 항이뇨호르몬이 꺼지며 묽은 소변이 쏟아져서 생긴다 [[sterns-2024: 지침 비교 절]]. 소변량이 갑자기 늘면 나트륨을 바로 다시 잰다.

## 권고와 예외
- 칼륨을 채워도 나트륨이 오른다 [[harrison-22: 56장 p.351]]. 저칼륨 환자는 염화칼륨도 교정 속도에 넣어 센다.
- 맥주만 마시던 환자는 생리식염수와 식사만으로 빨리 오르고 탈수초 위험도 매우 높다 [[harrison-22: 56장 p.351]].
- 증상이 가벼운 만성 SIADH 의 수분 제한과 톨밥탄은 `cn.neph.siadh.chronic-mild-fluid-restriction` 에서 다룬다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 볼루스 용량과 하루 한도** — 시험 기준: 100–150 mL 볼루스, 하루 10 미만, 고위험 8 [[ksn-2022: 표 4 · 과교정 절]] / 다른 기준: 해리슨은 100 mL 와 24시간 8–10 [[harrison-22: 56장 p.350–351]], 유럽은 150 mL 와 첫날 10 [[spasovski-2014: 7.1]], 미국 전문가 권고는 보통 위험에서 10–12 [[sterns-2024: 지침 비교 절]] / 왜 다른가: 볼루스 근거의 확실성이 낮고, 탈수초가 드물어 선을 긋기 어렵다 / 시험에서는: KMLE 100 mL 와 150 mL 를 모두 맞게 보고, 알코올 · 영양실조면 8 · USMLE 100 mL, 고위험 8.
- **Z2 새 근거 · 천천히 올리는 것이 늘 안전한가** — 시험 기준: 하루 한도를 지키고, 넘으면 되돌린다 [[ksn-2022: 과교정 절]] / 다른 기준: 나트륨 120 이하 13,988명의 관찰 연구에서 하루 8 이상 올린 군의 90일 사망 또는 지연 신경 합병증이 적었다 [[mark-2026: 초록]] / 왜 다른가: 덜 아픈 환자가 빨리 올랐을 수 있어 인과를 말하지 못한다 / 시험에서는: KMLE · USMLE 모두 지침의 한도가 답이다.
