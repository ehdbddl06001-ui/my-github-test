---
id: cn.endo.type2-diabetes.first-drug-choice
type: concept
topic: Endocrinology
see_also: [cn.cardio.heart-failure.hfref-gdmt-selection, cn.endo.sglt2-inhibitor.euglycemic-dka-mechanism]
date: 2026-12-22
updated: 2026-12-22
version: 1
outline: h404            # 기본틀 슬롯 「Diabetes Mellitus: Management and Therapies」(해리슨 22판 416장)
roots_none: "약의 순서는 심장 · 콩팥 보호가 시험으로 증명됐는지와 지침의 판이 정한다 — 한 기초 기전으로 내려가지 않는다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "2형 당뇨 첫 약 — 혈당보다 동반질환이 먼저"
objective: "새로 진단된 성인 2형 당뇨병에서 심한 고혈당 · 심부전 · 만성콩팥병 · 죽상경화성 심혈관질환 · 비만을 차례로 확인해 첫 약을 고르고, 메트포르민의 자리가 지침의 판마다 다른 까닭을 설명한다"
objective_kind: 치료
condition: 성인 2형 당뇨병(type 2 diabetes mellitus)
exams: [kmle, usmle]
summary:
  - "결론: 심부전 · 콩팥병이면 SGLT2 억제제, ASCVD 면 GLP-1 수용체 작용제나 SGLT2 억제제 — HbA1c 와 상관없이 먼저."
  - "시험 단서: 2형 당뇨 + 박출률 저하 · 알부민뇨 · 심근경색 병력(ASCVD, heart failure, CKD)이 발문에 함께 있다."
  - "왜: 이 두 약군만 심혈관 사건과 콩팥병 진행을 줄인다는 것이 증명됐다 — 메트포르민은 주로 혈당을 낮춘다."
  - "동반질환이 없으면 기준이 갈린다 — KDA 2025 는 병용의 바탕이 메트포르민, ADA 2027 은 메트포르민이 대체로 3차."
  - "쓰지 않는 약: eGFR <30 에 메트포르민, 심부전에 티아졸리딘디온, 체중이 빠지는 심한 고혈당에 먹는 약 단독(인슐린부터)."
criteria:
  - id: metformin-egfr
    name: 메트포르민과 신기능
    kind: 투여 제한
    population: "2형 당뇨병 성인"
    statement: "eGFR <45 mL/min/1.73 m² 이면 새로 시작하지 않고 쓰던 사람은 감량, <30 이면 중단 [[ada-2027: S9 만성콩팥병 절]]"
    exceptions: "해리슨 22판은 GFR <30 에서 쓰지 않는다는 선만 둔다. 입원 · 금식 · 요오드 조영제 때도 끊고 필요하면 인슐린으로 바꾼다 [[harrison-22: 416장 p.3212–3213]]"
    source: ada-2027
    basis: current
    exams: [kmle, usmle]
  - id: kda-initial-combination
    name: 처음부터 병용하는 HbA1c(국내)
    kind: 치료 권고
    population: "새로 진단된 2형 당뇨병 성인"
    statement: "진단 때 HbA1c ≥7.5 % 이거나 최대 용량 단독요법 3개월 안에 목표에 못 미치면 바로 병용한다 [[kda-2025: p.645]]"
    exceptions: "미국 기준은 HbA1c 가 목표보다 1.5–2.0 %p 높을 때 처음부터 병용을 고려한다 [[ada-2027: S9 본문]]"
    source: kda-2025
    basis: current
    exams: [kmle]
  - id: insulin-first
    name: 인슐린부터 시작하는 고혈당
    kind: 치료 권고
    population: "2형 당뇨병 성인"
    statement: "고혈당 증상이 있거나 HbA1c >10 %, 혈당 ≥300 mg/dL 이면 인슐린을 고려한다 [[ada-2027: 권고 9.20]]"
    exceptions: "해리슨은 공복혈당 250–300 mg/dL 의 심한 고혈당 또는 증상을 든다 [[harrison-22: 416장 p.3214]]. 국내 지침은 수치 없이 과이화 증상을 동반한 심한 고혈당으로 쓴다 [[kda-2025: p.641]]"
    source: ada-2027
    basis: current
    exams: [kmle, usmle]
tables:
  - id: by-comorbidity
    section: "선택 — 동반질환이 정하는 첫 약"
    title: "2형 당뇨 — 무엇이 있으면 무엇을 먼저"
    role: treatment
    span: full
    columns: ["함께 있는 것", "먼저 고르는 약", "조건 · 피할 약", "근거"]
    rows:
      - ["심부전(HFrEF · HFpEF)", "SGLT2 억제제", "HbA1c 와 무관. 티아졸리딘디온은 부종 · 심부전 악화로 금기(NYHA III · IV)", "[[kda-2025: p.641]] [[ada-2027: 권고 9.8]] [[harrison-22: 416장 p.3214]]"]
      - ["만성콩팥병(알부민뇨 · eGFR 감소)", "SGLT2 억제제(미국은 GLP-1 수용체 작용제도 같은 줄)", "eGFR ≥20 에서 시작. eGFR <30 이면 GLP-1 수용체 작용제를 선호", "[[kda-2025: p.641]] [[ada-2027: 권고 9.10–9.11]]"]
      - ["ASCVD(심근경색 · 뇌졸중 · 말초동맥질환)", "GLP-1 수용체 작용제 또는 SGLT2 억제제", "HbA1c 와 무관. 심혈관 이득이 증명된 약으로", "[[kda-2025: p.641]] [[ada-2027: 권고 9.7]] [[harrison-22: 417장 p.3228]]"]
      - ["비만 · 대사이상 지방간질환", "GLP-1 계열(세마글루타이드 · 터제파타이드)", "인슐린 · 설폰요소제 · 티아졸리딘디온은 체중을 늘린다", "[[ada-2027: 권고 9.12 · S9 본문]] [[harrison-22: 416장 p.3215 그림 416-3]]"]
      - ["과이화 증상 · 심한 고혈당", "인슐린", "풀리면 줄이거나 끊고 위 줄로 다시 고른다", "[[kda-2025: p.641]] [[ada-2027: 권고 9.20]] [[harrison-22: 416장 p.3214]]"]
    note: "국내 지침과 미국 지침이 같은 방향이다 — 시험에서 안전하게 갈리는 것은 이 표의 줄들이다."
  - id: no-comorbidity
    section: "권고와 예외"
    title: "동반질환이 없을 때 — 판마다 다른 메트포르민의 자리"
    role: comparison
    span: column
    columns: ["기준", "먼저", "메트포르민의 자리"]
    rows:
      - ["KDA 2025(국내)", "HbA1c <7.5 % 단독 · ≥7.5 % 병용", "2제 병용의 바탕 [[kda-2025: p.645]]"]
      - ["해리슨 22판(2025)", "메트포르민", "첫 약 — 효과 · 부작용이 알려져 있고 싸다 [[harrison-22: 416장 p.3214]]"]
      - ["ADA 2027(2026-12)", "SGLT2 억제제 · GLP-1 계열", "대체로 3차. 앞의 약을 못 쓰거나 비용이 걸리면 앞당긴다 [[ada-2027: S9 본문 · 권고 9.30]]"]
diagram:
  title: "성인 2형 당뇨 — 첫 약을 고르는 순서"
  nodes:
    - {id: start, kind: start, text: "성인 2형 당뇨 — 첫 약 고르기"}
    - {id: severe, kind: decision, text: "과이화 증상 · 심한 고혈당?"}
    - {id: ins, kind: end, text: "인슐린부터 — 풀리면 다시 고른다"}
    - {id: look, kind: info, text: "eGFR · 소변 알부민 · 심장 병력 확인"}
    - {id: com, kind: decision, text: "무엇이 함께 있나?"}
    - {id: sglt, kind: end, text: "SGLT2 억제제"}
    - {id: glp, kind: end, text: "GLP-1 수용체 작용제 · SGLT2 억제제"}
    - {id: which, kind: decision, text: "어느 지침을 묻나?"}
    - {id: kda, kind: end, text: "HbA1c 로 단독 · 병용, 메트포르민 바탕"}
    - {id: ada, kind: end, text: "SGLT2 억제제 · GLP-1 계열 먼저"}
  edges:
    - {from: start, to: severe}
    - {from: severe, to: ins, label: "예"}
    - {from: severe, to: look, label: "아니오"}
    - {from: look, to: com}
    - {from: com, to: sglt, label: "심부전 · 콩팥병"}
    - {from: com, to: glp, label: "ASCVD"}
    - {from: com, to: which, label: "없음"}
    - {from: which, to: kda, label: "국내 2025"}
    - {from: which, to: ada, label: "ADA 2027"}
diagram_notes:
  - "동반질환 갈래는 HbA1c 가 목표 안이어도 그대로다 — 혈당이 아니라 심장 · 콩팥을 보고 고른다 [[kda-2025: p.641]] [[ada-2027: 권고 9.7–9.8]]."
  - "eGFR <30 인 콩팥병은 저혈당 위험이 낮은 GLP-1 수용체 작용제를 선호한다 [[ada-2027: 권고 9.11]]."
  - "비만 · 지방간질환이 두드러지면 체중을 줄이는 GLP-1 계열 쪽으로 간다 [[ada-2027: 권고 9.12]]."
pitfalls:
  - contrast: "「2형 당뇨 첫 약 = 메트포르민」으로 외우기 vs 동반질환 먼저 보기"
    point: "심부전 · 콩팥병 · ASCVD 가 발문에 있으면 국내 · 미국 모두 SGLT2 억제제나 GLP-1 수용체 작용제를 HbA1c 와 상관없이 먼저 고른다. 메트포르민은 이 갈래에서 정답이 아니다 [[kda-2025: p.641]] [[ada-2027: 권고 9.7–9.10]]."
  - contrast: "메트포르민이 뒤로 갔다 = 위험하거나 듣지 않는다?"
    point: "아니다. 효과 · 낮은 비용 · 오랜 경험은 ADA 2027 도 그대로 인정한다. 심장 · 콩팥 보호가 증명된 약이 앞에 놓이면서 자리가 밀린 것이다 [[ada-2027: S9 표 9.2 · 본문]]."
  - contrast: "주사제가 필요하면 인슐린 먼저?"
    point: "심한 고혈당 위기가 아니면 GLP-1 계열을 인슐린보다 먼저 쓴다 — 저혈당과 체중 증가가 적다. 체중이 빠지고 케톤이 나오는 과이화 상태는 인슐린이다 [[ada-2027: 권고 9.20–9.21]]."
  - contrast: "SGLT2 억제제와 GLP-1 수용체 작용제 — 심부전에서는?"
    point: "둘 다 심혈관 사건을 줄이지만, 심부전 입원을 막는 첫 약은 SGLT2 억제제다. ASCVD 만 있으면 둘 중 어느 쪽도 된다 [[ada-2027: 권고 9.7–9.8]] [[harrison-22: 417장 p.3228]]."
exam_points:
  kmle: "일반 혈당 목표는 HbA1c <6.5 % 이고 진단 때 ≥7.5 % 면 처음부터 병용한다 [[kda-2025: p.594 · p.645]]."
  usmle: "일반 목표는 HbA1c <7 % 이고, 발문의 동반질환(heart failure · CKD · ASCVD)이 약을 정한다 [[harrison-22: 416장 p.3208]]."
kr_diffs: [diff.endo.diabetes.initial-combination-metformin, diff.endo.diabetes.severe-hyperglycemia-insulin, diff.endo.diabetes.hba1c-target, diff.endo.diabetes.comorbidity-drug-choice]
kr_diffs_skip: [diff.endo.diabetes.screening-age-interval, diff.endo.diabetes.ldl-target]
change_log:
  - {date: 2026-12-22, type: guideline_update, section: "시험 쟁점", source: "ADA 2027 (PMID 43183012)", before: "동반질환이 없으면 메트포르민이 첫 약(해리슨 22판이 정리한 ADA/EASD · IDF · AACE 흐름)", after: "ADA 2027 — 동반질환이 없어도 SGLT2 억제제 · GLP-1 계열을 먼저, 메트포르민은 대체로 3차", summary: "미국 지침에서 메트포르민이 뒤로 밀렸다. 국내 지침(KDA 2025)은 아직 병용의 바탕이 메트포르민이다."}
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 416: Diabetes Mellitus: Management and Therapies · Chapter 417: Diabetes Mellitus: Complications"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 416장 Diabetes Mellitus: Management and Therapies, p.3205–3221 · 417장 Diabetes Mellitus: Complications, p.3221–3230"
    checked_at: 2026-12-22
    checked: "416장 본문 대조 — p.3212–3213 메트포르민(GFR <30 · 산증 · 불안정 심부전 · 간질환 · 심한 저산소혈증에서 쓰지 않음, 입원 · 금식 · 조영제 때 중단), p.3214 티아졸리딘디온 금기와 첫 약 고르기(공복 250–300 mg/dL 또는 증상 → 인슐린, 여러 학회 흐름은 메트포르민 첫 치료), p.3215 그림 416-3 과 병용(대부분의 2형에서 GLP-1RA 나 SGLT-2 억제제를 써야 한다). p.3208 목표와 417장 p.3228 은 content/outline/kr_vs_harrison/endocrinology.yaml 의 원문 대조에서 옮김"
    verified: text
  - id: kda-2025
    org: "대한당뇨병학회 (KDA)"
    title: "2025 당뇨병 진료지침 (제9판)"
    kind: guideline
    year: 2025
    citation: "Diabetes Metab J 2025;49(4):582-783"
    doi: "10.4093/dmj.2025.0469"
    pmid: "40631460"
    checked_at: 2026-12-22
    checked: "kr_vs_harrison diff.endo.diabetes.initial-combination-metformin · severe-hyperglycemia-insulin · comorbidity-drug-choice · hba1c-target 의 원문 대조(p.594 · 641 · 643–645)에서 옮김"
    verified: citation
  - id: ada-2027
    org: "American Diabetes Association"
    title: "9. Pharmacologic Approaches to Glycemic Treatment: Standards of Care in Diabetes—2027"
    kind: guideline
    year: 2027
    citation: "Diabetes Care 2027;50(Suppl 1):S209–S246"
    doi: "10.2337/dc27-S009"
    pmid: "43183012"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13875164/"
    checked_at: 2026-12-22
    checked: "PMC13875164 본문 대조 — 권고 9.5–9.13(동반질환별 선택), 9.20–9.23(인슐린과 GLP-1 계열의 순서), 9.30(비용 장벽), 약 고르기 본문(동반질환이 없으면 SGLT2i · GLP-1 계열을 먼저 고려, 메트포르민은 대체로 3차), 만성콩팥병 절의 메트포르민 eGFR 기준. 그림 9.4 는 그림이라 글로 읽지 못함"
    verified: text
checks:
  - q: "2형 당뇨 + 박출률 35 % 심부전, HbA1c 6.6 %. 먼저 더할 당뇨약은?"
    a: "SGLT2 억제제 — HbA1c 와 상관없이 심부전 입원을 줄인다"
    d: ["DPP-4 억제제 — 저혈당이 없어 심부전에 안전하다", "티아졸리딘디온 — 인슐린 저항성을 줄여 심장을 돕는다", "약을 더하지 않는다 — HbA1c 가 이미 목표 안이다"]
  - q: "eGFR 38 인 새 환자에게 메트포르민을 시작해도 되나?"
    a: "시작하지 않는다 — eGFR <45 는 새로 시작하지 않는 구간이다"
    d: ["시작한다 — eGFR 30 까지는 용량 그대로 쓴다", "절반 용량으로 시작한다 — <60 부터 감량 구간이다", "시작한다 — 신기능은 메트포르민과 관계없다"]
  - q: "ADA 2027 에서 메트포르민이 뒤로 간 까닭은?"
    a: "심장 · 콩팥 보호가 증명된 약을 앞에 두었기 때문 — 효과와 안전성 평가는 그대로다"
    d: ["젖산산증이 흔하다는 자료가 새로 나왔기 때문", "혈당을 낮추는 힘이 약하다고 밝혀졌기 때문", "오래 쓰면 콩팥 기능을 떨어뜨리기 때문"]
variants:
  - id: v1
    context: "심부전이 함께 있는 2형 당뇨 — 결정적 단서는 박출률"
    stem: "58세 남자가 2형 당뇨병 약을 상의하러 왔다. 6개월 전 심부전으로 입원했고 지금은 약을 먹으며 계단 두 층을 오르면 숨이 차다. 혈압 118/72 mmHg, 맥박 68회/분, 체질량지수 26 kg/m² 이다. 당화혈색소 7.0 %, 크레아티닌 1.2 mg/dL, eGFR 66 mL/min/1.73 m² 이고, 심장초음파에서 좌심실 박출률은 34 % 이다. 당뇨약은 아직 먹지 않는다. 가장 먼저 고를 약은?"
    choices: ["A. 글리메피리드", "B. 피오글리타존", "C. 엠파글리플로진", "D. 시타글립틴", "E. 메트포르민"]
    answer: "C"
    explanation: "박출률 34 % 의 심부전이 약을 정한다. 심부전이 있으면 HbA1c 와 상관없이 SGLT2 억제제를 먼저 고른다 [[kda-2025: p.641]] [[ada-2027: 권고 9.8]]. 피오글리타존은 체액을 늘려 심부전을 악화시킨다. 메트포르민은 안정된 심부전에서 쓸 수는 있으나 심부전 입원을 줄이는 약이 아니어서 먼저가 아니다. 글리메피리드 · 시타글립틴도 심부전에 이득이 증명되지 않았다."
    kind: application
  - id: v2
    context: "과이화 상태 — 동반질환보다 먼저 보는 단서"
    stem: "46세 여자가 한 달 동안 물을 많이 마시고 소변을 자주 보며 체중이 7 kg 줄어서 왔다. 체질량지수 27 kg/m², 혈압 124/78 mmHg, 맥박 92회/분이다. 공복혈당 338 mg/dL, 당화혈색소 12.1 %, 소변 케톤 1+, 동맥혈 pH 7.39, 중탄산염 23 mEq/L, eGFR 94 mL/min/1.73 m² 이다. 심장 · 콩팥 질환은 없다. 지금 시작할 치료는?"
    choices: ["A. 메트포르민 단독", "B. 엠파글리플로진 단독", "C. 생활습관 교정 뒤 3개월 재검", "D. 기저 인슐린", "E. 세마글루타이드 단독"]
    answer: "D"
    explanation: "체중 감소 · 다뇨 · 다음과 케톤을 동반한 심한 고혈당은 과이화 상태다 — 인슐린으로 시작한다 [[kda-2025: p.641]] [[ada-2027: 권고 9.20]] [[harrison-22: 416장 p.3214]]. 산증이 없으므로 케톤산증 치료(정맥 인슐린)는 아니다. SGLT2 억제제는 인슐린이 부족한 이 상태에서 케톤산증을 부를 수 있다. 고혈당이 풀리면 인슐린을 줄이고 다른 약으로 바꿀 수 있다."
    kind: application
figures_none: "약의 순서를 고르는 치료 목표 — 판독할 영상 소견이 시험 단서가 아니다"
---

## 판단 — 왜 동반질환이 HbA1c 보다 앞서나
- 혈당을 낮추는 약은 많지만, 심혈관 사건과 콩팥병 진행까지 줄인 약군은 GLP-1 수용체 작용제와 SGLT2 억제제다. 해리슨 22판도 대부분의 2형 당뇨병에서 둘 중 하나를 써야 한다고 적는다 [[harrison-22: 416장 p.3215]].
- 그래서 발문에 심부전 · 콩팥병 · ASCVD 가 있으면 HbA1c 가 목표 안이어도 그 약을 넣는다. 국내 지침과 미국 지침이 여기서는 같다 [[kda-2025: p.641]] [[ada-2027: 권고 9.7–9.10]].
- 예외는 과이화 상태다. 체중이 빠지고 케톤이 나오면 인슐린이 모자란 것이므로 인슐린이 먼저고, 동반질환에 맞춘 약은 그다음이다.

## 기전 — 같은 혈당, 다른 보호
- **SGLT2 억제제**는 근위세뇨관에서 포도당과 나트륨을 함께 내보낸다. 혈당 · 체중 · 혈압이 조금씩 내려가고 심부전 입원과 콩팥병 진행이 준다. 신기능이 떨어지면 혈당을 낮추는 힘은 약해지지만(eGFR <45) 심장 · 콩팥 이득을 보고 쓴다 [[ada-2027: S9 만성콩팥병 절]].
- **GLP-1 수용체 작용제**는 혈당이 높을 때만 인슐린 분비를 늘리고 식욕을 줄인다. 저혈당이 드물고 체중이 준다.
- **메트포르민**은 간의 포도당 생산을 줄인다. 저혈당이 없고 싸며 체중을 늘리지 않는다. 젖산산증은 매우 드물고, 신기능 · 산증 · 저산소 상태를 가려 쓰면 막을 수 있다 [[harrison-22: 416장 p.3212]].

## 선택 — 동반질환이 정하는 첫 약
- 표의 줄을 위에서부터 찾는다. 심부전과 ASCVD 가 함께 있으면 심부전 줄(SGLT2 억제제)을 빠뜨리지 않는다 — 두 약군은 함께 쓸 수 있다 [[ada-2027: S9 본문]].
- 신기능은 두 번 본다. 메트포르민을 쓸 수 있는지(45 · 30), 그리고 SGLT2 억제제를 시작할 수 있는지(20)다 [[ada-2027: 권고 9.10–9.11]].
- GLP-1 계열과 DPP-4 억제제는 함께 쓰지 않는다. 더해도 혈당이 더 내려가지 않는다 [[ada-2027: 권고 9.18]].

## 권고와 예외
- 동반질환이 없을 때만 기준이 갈린다(표). 국내는 HbA1c 7.5 % 에서 단독과 병용을 나누고, 2제 병용은 금기가 없으면 메트포르민부터 시작한다 [[kda-2025: p.645]].
- 비용이 걸리면 ADA 2027 도 메트포르민 · 설폰요소제 · 티아졸리딘디온 같은 싼 약을 고려하게 한다 [[ada-2027: 권고 9.30]].
- 메트포르민을 오래 쓰면 비타민 B12 가 떨어질 수 있어 확인한다 [[harrison-22: 416장 p.3212]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 새 근거 · 동반질환이 없는 2형의 첫 약** — 시험 기준: 국내는 HbA1c 로 단독 · 병용을 나누고 2제 병용의 바탕은 메트포르민 [[kda-2025: p.645]] / 다른 기준: 해리슨 22판은 메트포르민이 첫 치료 [[harrison-22: 416장 p.3214]], ADA 2027 은 SGLT2 억제제 · GLP-1 계열을 먼저 두고 메트포르민은 대체로 3차 [[ada-2027: S9 본문]] / 왜 다른가: ADA 2027 은 심장 · 콩팥 보호가 증명된 약을 앞에 놓았고, 해리슨은 그 전 판의 흐름을 정리했다 / 시험에서는: KMLE 는 국내 지침으로 답하고 메트포르민이 보기에 있으면 동반질환부터 확인한다 · USMLE 는 동반질환이 답을 정하는 발문이 안전하며, 동반질환 없이 첫 약만 묻는다면 문항이 기준으로 삼은 해를 확인한다.
- **Z2 맥락 · 인슐린으로 시작하는 문턱** — 시험 기준: 과이화 증상을 동반한 심한 고혈당(수치 없음) [[kda-2025: p.641]] / 다른 기준: HbA1c >10 % 또는 혈당 ≥300 mg/dL [[ada-2027: 권고 9.20]], 공복혈당 250–300 mg/dL 또는 증상 [[harrison-22: 416장 p.3214]] / 왜 다른가: 국내 지침은 수치 기준을 권고문에 두지 않았다 / 시험에서는: KMLE 는 체중 감소 · 다뇨 · 다음이 단서 · USMLE 는 증상이나 위 수치가 단서.
