---
id: cn.hem.vte-pregnancy.lmwh
type: concept
topic: Hematology
see_also: [cn.cardio.atrial-fibrillation.doac-nonvalvular-anticoagulation]   # 고리 — 직접경구항응고제를 쓸 수 없는 예외(임신 · 기계판막)
date: 2026-12-23
updated: 2026-12-24
version: 2
outline: h117            # 해리슨 21판 117장 → 22판 122장(약은 123장, 심부정맥 혈전은 290장)
roots: [cn.path.virchow-triad.renal-vein-thrombosis]
confidence: medium
review_status: unreviewed
note_form: 2
title: "임신 중 정맥혈전 — 태반을 넘지 않는 헤파린"
objective: "임신 중 생긴 심부정맥 혈전증 · 폐색전증에서 태반을 넘는 와파린 · 직접경구항응고제를 빼고 저분자량헤파린을 고른다"
objective_kind: 치료
condition: 임신 중 정맥혈전색전증(venous thromboembolism in pregnancy)의 항응고 치료
exams: [kmle, usmle]
summary:
  - "결론: 임신 중 정맥혈전색전증은 저분자량헤파린(low-molecular-weight heparin, LMWH)을 치료 용량으로 쓴다."
  - "시험 단서: 임신부 · 산모의 한쪽 다리 부종과 통증 + 압박초음파에서 눌리지 않는 정맥, 「가장 적절한 치료는?」."
  - "왜: 와파린과 직접경구항응고제는 태반을 넘어 태아에게 닿고, 헤파린 계열은 임신 중에 쓸 수 있다."
  - "쓰지 않는 약: 와파린(태아 기형 · 출혈), 직접경구항응고제(임신 · 수유 모두), 아스피린 단독."
  - "수유 중에는 와파린을 쓸 수 있다 — 모유로 넘어가지 않는다. 직접경구항응고제는 수유 중에도 피한다."
pitfalls:
  - contrast: "심부정맥 혈전증의 첫 약은 직접경구항응고제?"
    point: "임신하지 않은 성인의 이야기다. 직접경구항응고제는 작은 분자라 태반을 넘으므로 임신 중 금기다 [[harrison-22: 123장 p.954]]."
  - contrast: "와파린은 임신 초기만 피하면 된다?"
    point: "특징적인 태아 기형(코 형성저하 · 점상 골단)의 위험은 초기에 가장 크지만, 중추신경계 이상은 임신 중 어느 시기에나 생길 수 있다. 말기에는 분만 때 태아 두개내 출혈이 문제다 [[harrison-22: 123장 p.952]]."
  - contrast: "폰다파리눅스 vs 저분자량헤파린"
    point: "둘 다 임신 중에 쓸 수 있다 [[harrison-22: 123장 p.952]]. 폰다파리눅스(fondaparinux)를 앞세울 이유는 헤파린유발혈소판감소증(HIT)이다 — 저분자량헤파린은 HIT 항체와 교차 반응하지만 폰다파리눅스는 하지 않는다 [[harrison-22: 123장 p.949]] [[harrison-22: 123장 p.950]]."
  - contrast: "임신부의 D-이합체가 높으면 혈전?"
    point: "임신 중기와 말기에는 혈전이 없어도 D-이합체가 오른다 [[harrison-22: 290장 p.2159]]. 진단은 압박초음파로 한다."
tables:
  - id: drugs
    section: "선택 — 임신과 수유에서 쓸 수 있는 약"
    title: "항응고제 — 임신 중과 수유 중"
    role: treatment
    span: full
    columns: ["약", "임신 중", "수유 중", "기억할 점"]
    rows:
      - ["저분자량헤파린", "첫 선택 [[harrison-22: 123장 p.952]]", "쓸 수 있음 [[?ash-2018]]", "콩팥으로 배설, HIT · 골다공증이 미분획헤파린보다 적음 [[harrison-22: 123장 p.949]]"]
      - ["미분획헤파린", "쓸 수 있음 [[harrison-22: 123장 p.952]]", "쓸 수 있음 [[?ash-2018]]", "출혈 위험이 높을 때 유리 — 프로타민으로 중화 [[harrison-22: 123장 p.948]] [[harrison-22: 123장 p.949]]"]
      - ["폰다파리눅스", "쓸 수 있음 [[harrison-22: 123장 p.952]]", "대조하지 않음", "HIT 항체와 교차 반응 없음, 해독제 없음, 크레아티닌 청소율 < 30 mL/min 금기 [[harrison-22: 123장 p.949]] [[harrison-22: 123장 p.950]]"]
      - ["와파린", "금기 — 기형 · 태아 출혈 [[harrison-22: 123장 p.952]]", "쓸 수 있음 [[harrison-22: 123장 p.952]]", "모유로 넘어가지 않음"]
      - ["직접경구항응고제", "금기 — 태반 통과 [[harrison-22: 123장 p.954]]", "피함 [[harrison-22: 123장 p.954]]", "모유에서 소량 검출"]
diagram:
  title: "임신부의 정맥혈전 — 약 고르기"
  nodes:
    - {id: start, kind: start, text: "정맥혈전색전증 확인"}
    - {id: preg, kind: decision, text: "임신 중인가?"}
    - {id: ask, kind: info, text: "임신 여부·수유 여부 확인"}
    - {id: nonpreg, kind: decision, text: "수유 중인가?"}
    - {id: doac, kind: end, text: "직접경구항응고제 등 일반 선택"}
    - {id: nurse, kind: end, text: "헤파린 계열·와파린 — 직접경구제는 피함"}
    - {id: hit, kind: decision, text: "헤파린유발혈소판감소증 병력?"}
    - {id: lmwh, kind: end, text: "저분자량헤파린 치료 용량"}
    - {id: fonda, kind: end, text: "헤파린 계열 피함 — 폰다파리눅스"}
  edges:
    - {from: start, to: preg}
    - {from: preg, to: hit, label: "예"}
    - {from: preg, to: nonpreg, label: "아니오"}
    - {from: preg, to: ask, label: "모름"}
    - {from: ask, to: hit, label: "임신"}
    - {from: ask, to: nonpreg, label: "임신 아님"}
    - {from: nonpreg, to: nurse, label: "예"}
    - {from: nonpreg, to: doac, label: "아니오"}
    - {from: hit, to: lmwh, label: "없음"}
    - {from: hit, to: fonda, label: "있음"}
diagram_notes:
  - "크레아티닌 청소율이 30 mL/min 이하면 저분자량헤파린이 쌓이지 않는지 항-Xa 활성으로 감시하는 것이 좋다 [[harrison-22: 123장 p.949]]."
  - "이 그림은 혈역학이 안정된 환자의 약 선택이다. 쇼크가 있는 폐색전증은 다른 판단이다."
checks:
  - q: "임신 12주의 근위부 심부정맥 혈전증에 고를 항응고제는?"
    a: "저분자량헤파린"
    d: ["와파린", "리바록사반", "아스피린"]
  - q: "직접경구항응고제가 임신 중 금기인 까닭은?"
    a: "작은 분자라 태반을 넘는다."
    d: ["임신부의 간에서 활성화되지 않는다.", "자궁 수축을 일으킨다.", "임신부에게는 흡수되지 않는다."]
  - q: "출산 뒤 수유 중인 산모에게 와파린을 쓸 수 있는 까닭은?"
    a: "모유로 넘어가지 않기 때문"
    d: ["신생아가 비타민 K 를 많이 만들기 때문", "출산 뒤에는 약효가 사라지기 때문", "모유 속 단백에 묶여 흡수되지 않기 때문"]
variants:
  - id: v1
    context: "임신 초기의 근위부 심부정맥 혈전증"
    stem: "29세 여자가 임신 11주에 이틀 전부터 왼쪽 다리가 붓고 아파 왔다. 숨참과 가슴 통증은 없다. 혈압 116/70 mmHg, 맥박 90회/분, 호흡 16회/분, 체온 36.8 ℃. 왼쪽 허벅지 둘레가 오른쪽보다 4 cm 굵다. 압박초음파에서 왼쪽 넙다리정맥이 눌리지 않는다. 혈소판 228,000/μL, 크레아티닌 0.6 mg/dL. 헤파린을 맞은 적은 없고 출혈 병력도 없다. 가장 적절한 치료는?"
    choices: ["A. 와파린", "B. 아픽사반", "C. 저분자량헤파린", "D. 아스피린", "E. 알테플라제"]
    answer: "C"
    explanation: "임신 중 정맥혈전에는 와파린 대신 헤파린 계열을 쓴다 [[harrison-22: 123장 p.952]]. 와파린은 임신 초기에 기형 위험이 가장 크고, 아픽사반은 태반을 넘어 금기다 [[harrison-22: 123장 p.954]]. 아스피린만으로는 정맥혈전을 치료하지 못한다. 혈역학이 안정되어 혈전용해제를 쓸 까닭이 없다."
    kind: application
  - id: v2
    flip: true
    changed: "헤파린을 맞은 적 없음 → 헤파린유발혈소판감소증 병력 ⇒ 저분자량헤파린에서 폰다파리눅스로"
    context: "헤파린유발혈소판감소증을 앓았던 임신부"
    stem: "34세 여자가 임신 20주에 3일 전부터 오른쪽 다리가 붓고 아파 왔다. 2년 전 수술 뒤 헤파린을 맞고 혈소판이 크게 줄면서 혈전이 생겨 헤파린유발혈소판감소증으로 진단받았다. 혈압 114/72 mmHg, 맥박 86회/분, 호흡 16회/분, 체온 36.7 ℃. 압박초음파에서 오른쪽 넙다리정맥과 오금정맥이 눌리지 않는다. 혈소판 241,000/μL, 크레아티닌 0.5 mg/dL. 가장 적절한 치료는?"
    choices: ["A. 에녹사파린", "B. 폰다파리눅스", "C. 와파린", "D. 리바록사반", "E. 미분획헤파린"]
    answer: "B"
    explanation: "저분자량헤파린은 헤파린유발혈소판감소증 항체와 교차 반응하므로 쓰지 않는다 [[harrison-22: 123장 p.949]]. 폰다파리눅스는 교차 반응이 없고 [[harrison-22: 123장 p.950]] 임신 중에 쓸 수 있는 약이다 [[harrison-22: 123장 p.952]]. 와파린과 리바록사반은 태반을 넘는다."
    kind: application
kr_diffs: [diff.cardio.vte.pregnancy-pe-diagnosis]
kr_diffs_skip: [diff.cardio.vte.korean-lower-incidence-major-ortho, diff.cardio.vte.postop-prophylaxis-risk-tiers, diff.cardio.vte.major-ortho-prophylaxis-options, diff.cardio.vte.medical-inpatient-prophylaxis, diff.cardio.vte.provoked-terminology, diff.cardio.vte.duration-minor-transient, diff.cardio.vte.cancer-associated-agent, diff.cardio.vte.isolated-distal-dvt, diff.cardio.vte.ivc-filter]   # 수술 · 입원 예방, 비임신 성인의 기간 · 암 · 원위부 · 필터 항목 — 임신 중 약 선택 목표와 무관
figures_none: "약을 고르는 목표 — 압박초음파 결과는 발문에 글로 주어진다"
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 122장 Arterial and Venous Thrombosis p.940–941 · 123장 Antiplatelet, Anticoagulant, and Fibrinolytic Drugs p.947–954 · 290장 Deep-Venous Thrombosis and Pulmonary Thromboembolism p.2156–2163"
    checked_at: 2026-12-23
    checked: "본문 대조(드라이브 22판 장별 문서 H22_122 · H22_123 · H22_290) — 122장 p.941 임신부 · 산모의 정맥혈전 상대 위험 4.3; 123장 p.948 프로타민, 헤파린 골다공증; p.949 저분자량헤파린의 콩팥 배설, 임신 중(특히 말기) 용량 요구 변화와 감시, HIT 항체 교차 반응, 프로타민 불완전 중화, 폰다파리눅스 콩팥 금기; p.950 폰다파리눅스는 HIT 교차 반응 없음 · 해독제 없음; p.952 와파린의 태반 통과 · 기형 · 출혈, 임신 중 금기, 대신 헤파린 · 저분자량헤파린 · 폰다파리눅스, 와파린은 모유로 넘어가지 않음; p.954 직접경구항응고제의 태반 통과 · 임신 금기 · 수유 중 회피; 290장 p.2156 임신과 출산 뒤 6~12주는 위험인자, p.2159 임신 중기 · 말기 D-이합체 상승, p.2160 압박초음파, p.2163 직접경구항응고제는 임신 · 수유 중 처방하지 않음. 해리슨은 임신 중 세 약의 우선순위를 매기지 않는다"
    verified: text
  - id: ash-2018
    org: "American Society of Hematology (Bates SM 외)"
    title: "American Society of Hematology 2018 guidelines for management of venous thromboembolism: venous thromboembolism in the context of pregnancy"
    kind: guideline
    year: 2018
    citation: "Blood Adv 2018 (ASH 2018 VTE in pregnancy guideline)"
    url: "https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/venous-thromboembolism-guidelines"
    checked_at: 2026-12-23
    checked: "원문을 열지 못했다(컨테이너가 PubMed · 학술지를 막는다) — 문항 kmle-2026-1517 의 해설과 출처 표기에서 옮김. 저분자량헤파린 우선, 분만 뒤 최소 6주 · 전체 최소 3개월 치료 기간, 수유 중 헤파린 사용은 PC 세션에서 대조가 필요하다"
    verified: citation
  - id: kr-ksth-vte
    org: "대한혈액학회"
    title: "정맥혈전색전증 치료 권고 개정(2021)"
    kind: guideline
    year: 2021
    citation: "Blood Res 2021;56(1) · 대한혈액학회 VTE 치료 권고 개정, p.7 · p.11"
    doi: "10.5045/br.2021.2020083"
    pmid: "33627521"
    checked_at: 2026-12-24
    checked: "kr_vs_harrison diff.cardio.vte.pregnancy-pe-diagnosis 의 원문 대조(p.7 · p.11)에서 옮김 — 진단은 권고 범위 밖, 임신부 폐색전증 의심에서 임신용 YEARS 로 CTPA 를 32–65 % 피함"
    verified: citation
---

## 판단 — 왜 약의 효과보다 태반이 먼저인가
- 혈전 치료 효과만 보면 여러 항응고제가 후보다. 임신이라는 한 단어가 후보를 줄인다. 태반을 넘는 약은 태아까지 항응고 상태로 만든다.
- 남는 것은 헤파린 계열과 폰다파리눅스다 [[harrison-22: 123장 p.952]]. 그 가운데 저분자량헤파린은 반응을 예측하기 쉽고, 미분획헤파린보다 HIT 와 골다공증이 적어 몇 달씩 쓰기에 알맞다 [[harrison-22: 123장 p.949]].
- 저분자량헤파린을 첫째로 두는 순서는 지침의 권고다 [[?ash-2018]]. 해리슨은 세 약을 나란히 적는다.

## 기전 — 임신이 혈전을 부르고, 태반이 약을 가른다
임신은 정맥혈전의 후천 원인에 든다 [[harrison-22: 122장 p.940]]. 임신부와 산모의 상대 위험은 4.3배다 [[harrison-22: 122장 p.941]]. 위험은 출산 뒤 6~12주까지 이어진다 [[harrison-22: 290장 p.2156]]. 와파린이 태반을 넘으면 태아의 응고도 억제된다. 그래서 산도를 지날 때 머리가 눌리면 두개내 출혈이 날 수 있다 [[harrison-22: 123장 p.952]].

## 선택 — 임신과 수유에서 쓸 수 있는 약
- 표는 약마다 임신과 수유를 따로 본다. 와파린만 두 칸의 답이 서로 다르다.
- 임신이 진행하면 저분자량헤파린의 필요 용량이 달라질 수 있고, 말기에 특히 그렇다. 항-Xa 활성 측정을 고려한다 [[harrison-22: 123장 p.949]].
- 출혈 위험이 높으면 정맥 미분획헤파린이 더 안전할 수 있다. 프로타민은 저분자량헤파린을 일부만 중화한다 [[harrison-22: 123장 p.949]].

## 권고와 예외
- 치료 기간은 임신 내내, 분만 뒤 최소 6주까지이며 전체로 최소 3개월이다 [[?ash-2018]].
- 항인지질항체증후군에서는 직접경구항응고제가 아니라 와파린이 표준이다 [[harrison-22: 290장 p.2163]]. 임신 중이면 와파린도 쓸 수 없으므로 헤파린 계열로 돌아온다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 임신부 폐색전증 의심의 진단 순서** — 시험 기준: 국내 권고는 임신용 YEARS 알고리즘으로 폐색전증을 안전하게 배제해 CT 폐혈관조영을 줄일 수 있다고 적는다. 진단 자체는 권고 범위 밖이라고 밝힌다 [[kr-ksth-vte: p.7 · p.11]] / 다른 기준: 해리슨은 Wells 가능성 → D-이합체 → 영상 순서를 쓰고, 임신 중기 · 말기의 D-이합체 상승은 비특이적이라고 적는다. 임신용 규칙은 언급하지 않는다 [[harrison-22: 290장 p.2159]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE 는 임신용 YEARS 로 CT 를 줄일 수 있다 · USMLE 는 임신 중기 · 말기의 높은 D-이합체를 혈전의 증거로 삼지 않는다.
