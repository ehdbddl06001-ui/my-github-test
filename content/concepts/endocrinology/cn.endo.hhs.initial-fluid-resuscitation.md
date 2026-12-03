---
id: cn.endo.hhs.initial-fluid-resuscitation
type: concept
topic: Endocrinology
see_also: [Emergency Medicine, Nephrology]
date: 2026-09-23
updated: 2026-12-04
version: 3
outline: h404            # 기본틀 슬롯(content/outline/subjects.yaml)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "HHS — 첫 치료는 인슐린이 아니라 등장식염수"
objective: "상대적 인슐린 결핍과 수분 섭취 부족이 삼투성 이뇨로 혈관내 용적을 고갈시키는 기전을 설명하고, 케톤·산증이 경미한 극심한 고혈당·고삼투를 HHS 로 인지해 첫 치료로 0.9% 생리식염수 대량 수액을 고르며, 인슐린·칼륨·저장성 수액·중탄산염의 순서와 적응을 판단한다"
objective_kind: 치료
condition: 고혈당고삼투상태(HHS)
exams: [kmle, usmle]
summary:
  - "결론: HHS 의 첫 치료는 0.9% 생리식염수 1–3 L(처음 2–3시간) — 인슐린은 그다음, 칼륨 확인 뒤."
  - "시험 단서: 고령 2형·수일~수주 경과·혈당 600–1200·삼투 330–380·pH >7.3·케톤 ±(hyperosmolar state)."
  - "왜: 삼투성 이뇨로 혈관내 용적이 깊이 빠져 있고, 인슐린은 물·칼륨을 세포 안으로 옮겨 용적·칼륨을 더 떨군다."
  - "칼륨 <3.3 이면 인슐린 보류. 자유수 결핍은 안정 뒤 저장성 수액으로 1–2일, 포도당은 혈당 200–250 에서."
  - "중탄산염은 HHS 에 적응이 없다 — DKA 에서도 pH <7.0 에서만 고려."
criteria:
  - id: hhs-labs
    name: HHS 검사 소견(대표 범위)
    kind: 진단 소견
    population: "고혈당 위기 성인"
    statement: "혈당 600–1200 mg/dL · 삼투질농도 330–380 · pH >7.3 · 중탄산 >18 meq/L · 혈청/소변 케톤 ± · β-hydroxybutyrate <1.0 mmol/L · 크레아티닌 중등도 상승 [[harrison-21: 404장 p.3115]]"
    exceptions: "표의 값은 내원 시 대표 범위다 — 젖산 증가로 작은 음이온차 산증이 있을 수 있고, 굶어서 생긴 중등도 케톤뇨가 있을 수 있다 [[harrison-21: 404장 p.3117]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: hhs-fluid
    name: 첫 수액
    kind: 치료 권고
    population: "HHS"
    statement: "처음 2–3시간 0.9% 생리식염수 1–3 L 로 혈역학 안정. 혈청 나트륨 >150 이면 0.45% 식염수. 안정 뒤 자유수 결핍을 저장성 수액(0.45% → 5% 포도당)으로 1–2일에 걸쳐 교정 [[harrison-21: 404장 p.3117]]"
    exceptions: "고삼투를 너무 빨리 되돌리면 신경학적 기능이 나빠질 수 있다"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: hhs-insulin
    name: 인슐린·칼륨
    kind: 치료 권고
    population: "HHS(수액 시작 후)"
    statement: "정맥 인슐린 0.1 U/kg 볼루스 뒤 0.1 U/kg/h 지속 주입, 혈당이 안 떨어지면 두 배. 혈당 200–250 mg/dL 에서 수액에 포도당을 넣고 주입 속도를 줄인다. 칼륨은 반복 측정으로 보충 [[harrison-21: 404장 p.3117]]"
    exceptions: "초기 칼륨 <3.3 mmol/L 이면 칼륨을 교정할 때까지 인슐린을 주지 않는다(DKA 관리표 404-8) [[harrison-21: 404장 p.3116]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
tables:
  - id: dka-vs-hhs
    title: "DKA vs HHS — 무엇이 다르고 치료에 무엇을 바꾸나"
    role: differential
    span: column
    section: "가르는 소견 — 케톤·산증의 크기"
    columns: ["항목", "DKA", "HHS"]
    rows:
      - ["환자·경과", "주로 1형, 24시간 안에 진행", "고령 2형, 며칠~몇 주"]
      - ["혈당(mg/dL)", "250–600", "600–1200"]
      - ["삼투질농도", "300–320", "330–380"]
      - ["pH · 중탄산", "6.8–7.3 · <18", ">7.3 · >18"]
      - ["케톤 · 음이온차", "++++ · 증가", "± · 정상~약간 증가"]
      - ["치료의 중심", "수액 + 인슐린으로 케톤 생성 억제", "수액(탈수가 더 깊다) → 인슐린"]
    note: "값은 해리슨 표 404-6 의 내원 시 대표 범위 [[harrison-21: 404장 p.3115]]. 삼투질농도 단위는 표에 mOsm/mL 로 인쇄되어 있으나 본문은 mOsm/L 이다."
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 404: Diabetes Mellitus: Management and Therapies"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 404장 p.3114–3117 (Table 404-6, 404-8; Hyperglycemic Hyperosmolar State)"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 404장 문서) — p.3115 표 404-6 DKA/HHS 검사 범위 · p.3116 DKA 중탄산염은 일상적으로 불필요, pH <7.0 에서만 · 표 404-8 칼륨 <3.3 이면 인슐린 보류 · p.3117 HHS 임상상(고령 2형·수주 경과·Kussmaul 없음·유발 질환), 병태생리(상대적 인슐린 결핍+수분 섭취 부족 → 삼투성 이뇨), 소견(혈당 >1000 가능·삼투 >350·교정 나트륨), 치료(0.9% 1–3 L 2–3시간 · Na >150 이면 0.45% · 자유수 결핍 1–2일 교정 · 인슐린 0.1 U/kg 볼루스 후 0.1 U/kg/h · 혈당 200–250 에서 포도당 추가 · 사망률 최대 15%). 이 장에 HHS 진단 기준 수치(ADA 정의)는 없다"
    verified: text
  - id: ada-hyperglycemic-crises
    org: "American Diabetes Association"
    title: "Hyperglycemic crises in adult patients with diabetes (consensus statement)"
    kind: guideline
    year: 2009
    citation: "Kitabchi AE, et al. Diabetes Care 2009;32(7):1335-1343"
    doi: "10.2337/dc09-9032"
    url: "https://doi.org/10.2337/dc09-9032"
    checked_at: 2026-09-23
    checked: "서지만 — 이 컨테이너에서 doi·PubMed 차단으로 원문 미대조. 문항 출처로 적힌 지침(2024 개정판 존재 여부도 대조하지 않았다)"
    verified: citation
diagram:
  title: "고혈당 위기 — 첫 30분의 순서"
  nodes:
    - {id: start, kind: start, text: "혈당 수백~1000 · 탈수 · 의식 변화"}
    - {id: kind, kind: decision, text: "케톤 뚜렷 + 음이온차 산증인가?"}
    - {id: kinddo, kind: info, text: "동맥혈 가스·혈청 케톤·전해질·삼투 측정"}
    - {id: hhs, kind: step, text: "HHS — 0.9% 식염수 1–3 L(2–3시간)"}
    - {id: dka, kind: step, text: "DKA — 0.9% 식염수 + 칼륨 확인 후 인슐린"}
    - {id: k, kind: decision, text: "혈청 칼륨 ≥ 3.3 mmol/L 인가?"}
    - {id: kfix, kind: alert, text: "칼륨부터 보충 — 교정 전 인슐린 보류"}
    - {id: ins, kind: end, text: "정맥 인슐린 시작 · 유발 질환 찾기"}
  edges:
    - {from: start, to: kind}
    - {from: kind, to: dka, label: "예"}
    - {from: kind, to: hhs, label: "아니오"}
    - {from: kind, to: kinddo, label: "결과 대기"}
    - {from: kinddo, to: hhs, label: "고삼투·케톤 ±"}
    - {from: kinddo, to: dka, label: "케톤산증"}
    - {from: hhs, to: k}
    - {from: dka, to: k}
    - {from: k, to: ins, label: "예"}
    - {from: k, to: kfix, label: "아니오(<3.3)"}
diagram_notes:
  - "산증 기준은 pH <7.3 · 중탄산 <18 · 케톤 뚜렷 — 아니면 HHS 쪽(케톤 ±·pH >7.3)."
  - "인슐린을 시작한 뒤 혈역학이 안정되면 저장성 수액(0.45% → 5% 포도당)으로 자유수 결핍을 1–2일에 걸쳐 교정한다 — 너무 빠르면 신경학적 악화."
  - "결과를 기다리는 동안에도 탈수·저혈압이 뚜렷하면 등장식염수는 먼저 시작한다 — 수액은 DKA·HHS 어느 쪽이든 첫 치료다."
  - "혈청 나트륨이 >150 mmol/L 이면 첫 수액을 0.45% 식염수로 바꾼다. 측정 나트륨은 고혈당 때문에 낮게 보인다 — 혈당 100 mg/dL 오를 때마다 1.6 meq 를 더해 교정 나트륨을 본다."
  - "칼륨이 처음에 정상이어도 몸 전체 칼륨은 부족하다 — 인슐린·수액으로 세포 안으로 들어가며 떨어지므로 반복 측정한다."
pitfalls:
  - contrast: "「혈당 위기 + pH 가 정상보다 조금 낮다 → 중탄산염」 vs 산증의 크기"
    point: "HHS 의 문제는 산증이 아니라 탈수와 고삼투다. pH 7.34·케톤 미량은 HHS 범위 안(작은 젖산 산증·굶주림 케톤이 있을 수 있다)이고 중탄산염 적응이 없다. DKA 에서도 중탄산염은 일상 치료가 아니며, 빠른 알칼리화는 저칼륨·조직 산소 공급 저하를 부를 수 있다."
    exception: "DKA 에서 동맥혈 pH <7.0 이면 처음 2시간 중탄산염을 고려한다 [[harrison-21: 404장 p.3116]]."
    cites: ["harrison-21"]
    covers: ["kmle-2026-0074:B"]
  - contrast: "인슐린 먼저 vs 수액 먼저"
    point: "탈수가 심한 상태에서 인슐린부터 주면 포도당과 함께 물이 세포 안으로 들어가 혈관내 용적이 더 줄고, 칼륨도 세포 안으로 들어가 저칼륨이 온다. 수액이 혈당을 먼저 낮춘다."
    exception: "혈역학이 안정되고 칼륨 ≥3.3 이면 정맥 인슐린을 시작한다."
    cites: ["harrison-21"]
  - contrast: "저장성 포도당액으로 「물을 채운다」?"
    point: "자유수 결핍은 실제로 크지만(9–10 L) 첫 단계는 혈역학 안정(등장식염수)이고, 포도당은 혈당이 200–250 mg/dL 로 내려온 뒤에 넣는다."
    cites: ["harrison-21"]
checks:
  - q: "HHS 에서 인슐린보다 수액이 먼저인 이유 두 가지는?"
    a: "① 삼투성 이뇨로 혈관내 용적이 크게 줄어 있어 먼저 채워야 하고(인슐린은 물을 세포 안으로 옮겨 용적을 더 줄인다), ② 인슐린이 칼륨을 세포 안으로 넣어 저칼륨을 부를 수 있어 칼륨 확인이 먼저다."
  - q: "HHS 첫 수액의 종류와 양은? 언제 바꾸나?"
    a: "0.9% 생리식염수 1–3 L(처음 2–3시간). 혈청 나트륨 >150 이면 0.45%, 혈역학 안정 뒤 저장성 수액으로 자유수 결핍을 1–2일에 걸쳐, 혈당 200–250 에서 포도당 추가."
  - q: "HHS 와 DKA 를 가르는 검사 소견은?"
    a: "케톤(±)·pH >7.3·중탄산 >18·삼투질농도 330–380 이면 HHS. 케톤 ++++·pH 6.8–7.3·중탄산 <18·음이온차 증가면 DKA."
variants:
  - id: v1
    of: kmle-2026-0074
    flip: true
    changed: "심한 탈수·저혈압 → 이미 생리식염수 2 L 를 받아 혈압·소변량이 회복되고 칼륨 4.0 으로 바꿈 → 정답이 수액 볼루스에서 정맥 인슐린 시작으로"
    context: "같은 HHS 환자, 첫 수액을 마친 뒤의 다음 단계"
    stem: "76세 여자가 일주일간 다뇨와 기면으로 왔다. 혈당 1,020 mg/dL, 동맥혈 pH 7.36, 혈청 케톤 미량, 혈청 삼투질농도 348 mOsm/kg 이었다. 응급실에서 0.9% 생리식염수 2 L 를 2시간에 걸쳐 맞은 뒤 혈압은 84/52 에서 124/74 mmHg 로, 맥박은 118 에서 92회/분으로 바뀌었고 소변이 시간당 60 mL 나온다. 재검에서 혈당 780 mg/dL, 혈청 칼륨 4.0 mmol/L, 혈청 나트륨 146 mmol/L 이다. 다음으로 시작할 치료로 가장 적절한 것은?"
    choices: ["A. 정맥 속효성 인슐린(0.1 U/kg 후 0.1 U/kg/시간 지속 주입)", "B. 탄산수소나트륨 정주", "C. 5% 포도당액으로 수액을 바꾼다", "D. 경구 메트포르민", "E. 칼륨 보충이 끝날 때까지 수액만 유지"]
    answer: "A"
    explanation: "혈역학이 안정되었고 칼륨이 3.3 mmol/L 이상이므로 이제 정맥 인슐린을 시작한다(0.1 U/kg 볼루스 뒤 0.1 U/kg/시간). 원래 문항에서 인슐린이 오답이었던 이유 — 심한 탈수·저혈압이 아직 교정되지 않았다는 단서 — 가 사라졌다. pH 7.36 이라 중탄산염 적응이 없고, 포도당은 혈당이 200–250 mg/dL 로 내려온 뒤 넣는다. 칼륨이 <3.3 일 때만 인슐린을 보류한다."
    kind: application
  - id: v2
    of: kmle-2026-0074
    flip: false
    changed: "성별·나이·유발 질환(요양원 거주·폐렴)·검사 제시 순서를 바꿈, 심한 탈수·저혈압·케톤 경미·고삼투는 남김 → 정답은 그대로 등장식염수"
    context: "다른 환자·다른 유발 질환, 같은 결정적 단서"
    stem: "요양원에 사는 82세 남자가 사흘 전부터 기침과 발열이 있고 물을 거의 마시지 못하다가 오늘 불러도 겨우 눈을 떠 이송되었다. 혀와 겨드랑이가 말라 있다. 혈압 86/54 mmHg, 맥박 118회/분이다. 흉부 X선에서 오른쪽 아래엽 경화가 보인다. 혈청 삼투질농도 356 mOsm/kg, 혈청 케톤 음성, 동맥혈 pH 7.38, 혈당 1,140 mg/dL, 혈청 칼륨 4.5 mmol/L, 혈청 나트륨 139 mmol/L 이다. 다음 중 가장 먼저 시행할 치료는?"
    choices: ["A. 0.9% 생리식염수를 빠르게 정주한다", "B. 정맥 인슐린 볼루스를 먼저 준다", "C. 탄산수소나트륨을 정주한다", "D. 0.45% 식염수에 5% 포도당을 섞어 천천히 준다", "E. 콧줄로 물을 준다"]
    answer: "A"
    explanation: "폐렴이 유발한 HHS(극심한 고혈당·고삼투·케톤 음성·pH 정상)에 저혈압·빈맥이 있다. 첫 치료는 0.9% 생리식염수로 혈역학을 안정시키는 것이다(처음 2–3시간 1–3 L). 인슐린은 수액을 시작하고 칼륨을 확인한 뒤, 저장성·포도당 수액은 혈역학 안정·혈당 저하 뒤다. 유발 질환(폐렴) 치료는 함께 시작한다. 나이·성별·유발 질환이 달라도 결정적 단서(탈수·저혈압·케톤 경미한 고삼투)가 같아 답이 같다."
    kind: application
figures_none: 수액 종류·속도를 고르는 치료 문제 — 영상 소견이 없다
kr_diffs_skip: [diff.endo.diabetes.screening-age-interval, diff.endo.diabetes.hba1c-target, diff.endo.diabetes.initial-combination-metformin, diff.endo.diabetes.severe-hyperglycemia-insulin, diff.endo.diabetes.ldl-target]
---

## 판단 — 왜 등장식염수가 먼저인가
- HHS 의 문제는 산증이 아니라 **깊은 탈수와 고삼투**다 — 첫 치료는 혈역학을 세우는 0.9% 생리식염수(처음 2–3시간 1–3 L)이고, 혈당도 수액만으로 먼저 내려간다 [[harrison-21: 404장 p.3117]].
- 인슐린을 먼저 주면 포도당과 함께 물이 세포 안으로 들어가 혈관내 용적이 더 줄고, 칼륨도 세포 안으로 들어가 저칼륨이 온다. 그래서 순서는 수액 → 칼륨 확인 → 인슐린이다 [[harrison-21: 404장 p.3116–3117]].
- 저장성·포도당 수액은 혈역학이 안정된 뒤의 단계다.

## 기전 — 상대적 인슐린 결핍에서 깊은 탈수로
정상에서는 인슐린이 간의 포도당 생산(글리코겐 분해·포도당신생)을 누르고 근육의 포도당 사용을 늘린다. 인슐린이 상대적으로 부족하면 둘이 거꾸로 되어 혈당이 오르고, 콩팥 재흡수 한계를 넘은 포도당이 물을 끌고 나가는 **삼투성 이뇨**가 생긴다. 스스로 물을 마시지 못하는 노인(뇌졸중·치매 후유증)에서는 보충이 안 되어 혈관내 용적이 계속 빠진다 [[harrison-21: 404장 p.3117]]. 케톤이 거의 생기지 않는 이유는 확실하지 않다 — 인슐린 결핍이 DKA 보다 덜하고, 역조절 호르몬·유리지방산이 더 낮다는 설명이 있다.
- 수일~수주의 이뇨 → 저혈압·빈맥·쇠약, 전신 수분 결핍은 9–10 L 에 이를 수 있다 [[harrison-21: 404장 p.3117]].
- 고삼투로 뇌세포에서 물이 빠짐 → 혼동·기면·혼수. DKA 와 달리 구역·구토·복통·Kussmaul 호흡은 없다.
- 탈수 → 신전성 질소혈증. 측정 나트륨은 정상이거나 약간 낮아도 **교정 나트륨**은 대개 높다.
- 흔한 유발 요인: 심근경색·뇌졸중·패혈증·폐렴 — 반드시 찾는다.

## 가르는 소견 — 케톤·산증의 크기
DKA 와의 차이는 표. pH 가 정상 하한을 조금 밑돈다는 것만으로 케톤산증으로 분류하지 않는다 — 케톤·중탄산·음이온차를 함께 본다. HHS 에도 젖산으로 작은 음이온차 산증, 굶주림으로 중등도 케톤뇨가 있을 수 있다. 다른 음이온차 산증(젖산·알코올케톤산증·중독)도 감별에 든다 [[harrison-21: 404장 p.3115]].
검사: 혈당·전해질(교정 나트륨)·삼투질농도·동맥혈 가스·혈청 케톤(β-hydroxybutyrate)·크레아티닌·칼륨·인·마그네슘, 그리고 유발 질환 검사(혈액배양·흉부 X선·심전도·심근효소).

## 선택 — 수액, 칼륨, 인슐린, 자유수의 순서
1. **수액**: 0.9% 생리식염수 1–3 L(처음 2–3시간). 나트륨 >150 이면 0.45% 식염수 [[harrison-21: 404장 p.3117]].
2. **칼륨**: 반복 측정·보충. <3.3 이면 교정 전까지 인슐린 보류(DKA 관리표) [[harrison-21: 404장 p.3116]].
3. **인슐린**: 정맥 0.1 U/kg 뒤 0.1 U/kg/시간, 반응이 없으면 두 배. 혈당 200–250 mg/dL 에서 수액에 포도당을 넣고 속도를 줄인다 [[harrison-21: 404장 p.3117]].
4. **자유수 결핍**: 안정 뒤 저장성 수액으로 1–2일에 걸쳐. 그리고 유발 질환 치료, 퇴원은 인슐린으로(일부는 나중에 경구약으로).

## 권고와 예외
- 적절히 치료해도 HHS 사망률은 DKA 보다 높다(일부 보고 최대 15%) — 고령·동반 질환·유발 질환 때문이다 [[harrison-21: 404장 p.3117]].
- 이뇨제를 먹던 환자는 칼륨 결핍이 크고 마그네슘 결핍이 동반될 수 있다.
- 중탄산염은 HHS 에서 적응이 없다. DKA 에서도 일상적으로 쓰지 않는다 [[harrison-21: 404장 p.3116]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · DKA 에서 중탄산염을 고려하는 pH 문턱** — 시험 기준: 동맥혈 pH <7.0 에서 처음 2시간, pH >7.0 이 될 때까지 [[harrison-21: 404장 p.3116]] / 다른 기준: 문항 kmle-2026-0074 의 보기 설명(distractors.B.when_right)은 「pH 6.9 미만」을 적었고 출처로 ADA 고혈당 위기 지침을 든다 [[?ada-hyperglycemic-crises]] / 왜 다른가: 지침 판마다 문턱이 다르게 알려져 있으나 이 정리본에서는 ADA 원문을 열어 보지 못해 확인하지 않았다 / 시험에서는: KMLE · USMLE 모두 「HHS·경한 산증에는 중탄산염을 주지 않는다」가 답이다. 문턱 수치 자체를 묻는 문항이면 출제 출처를 확인한다.

## (심화) 왜 HHS 의 탈수가 DKA 보다 깊은가
DKA 는 케톤산증의 구역·구토·복통·호흡곤란이 하루 안에 병원으로 오게 만든다. HHS 는 그런 경고 증상이 없어 수일~수주 동안 삼투성 이뇨가 이어지고, 대개 스스로 물을 마시기 어려운 사람에게 생긴다. 그래서 같은 「고혈당 위기」라도 HHS 의 치료 중심은 수액이고, 인슐린은 그다음이다.
