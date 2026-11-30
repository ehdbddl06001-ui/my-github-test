---
id: cn.physio.vwf-multimer-processing.adamts13-cleavage
type: concept
topic: Physiology
see_also: [Hematology, Emergency Medicine]
date: 2026-12-01
updated: 2026-12-01
version: 1
outline: physio.blood    # 생리학 책 「혈액 — 조혈·지혈」
layer: basic             # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: physiology
system: hematologic
objective_kind: 기전
textbook_check: pending
confidence: medium
review_status: unreviewed
note_form: 2
title: "폰빌레브란트인자 가공 — 자르는 효소가 멈추면 혈소판이 붙는다"
objective: "내피세포가 내보낸 초거대 폰빌레브란트인자 다량체를 ADAMTS13 이 자르는 정상 과정과, 그 효소가 막혔을 때 혈소판 부착·응집·분열적혈구·정상 응고 검사가 함께 나오는 이유를 설명한다"
condition: 폰빌레브란트인자(von Willebrand factor, VWF) 다량체 가공과 ADAMTS13
exams: [usmle, kmle]
summary:
  - "결론: 지혈의 세기는 VWF 다량체의 크기로 조절되고, 그 크기를 ADAMTS13 이 잘라 정한다."
  - "시험 단서: 분열적혈구(schistocytes) + 혈소판감소 + 정상 PT · aPTT — ADAMTS13 활성 < 10 %."
  - "왜: 잘리지 않은 초거대 다량체가 흐르는 피 속에서 혈소판을 붙잡아 미세혈관 혈전을 만든다."
  - "응고인자는 소모되지 않아 PT · aPTT 가 정상이다 — 소모성 응고장애와 갈리는 자리."
pitfalls:
  - contrast: "다량체가 크면 지혈에 좋다?"
    point: "VWF 는 클수록 혈소판을 잘 붙인다. 그래서 정상에서도 초거대 다량체는 분비된 뒤 바로 잘려 나간다 — 남으면 지혈이 아니라 혈전이 된다 [[harrison-22: 120장 p.925]]."
  - contrast: "효소가 없으면 늘 발병한다?"
    point: "ADAMTS13 이 선천적으로 없는 사람도 발작적으로만 증상이 생긴다(첫 임신 등) — 효소 결핍 하나로는 부족하고 내피 자극 같은 두 번째 요인이 필요하다 [[harrison-22: 120장 p.925]]."
  - contrast: "혈소판이 줄었으니 만들지 못한 것?"
    point: "여기서 혈소판은 미세혈전에 쓰여 줄어든 것이다(소모). 그래서 수혈한 혈소판도 같은 혈전의 재료가 된다."
tables:
  - id: steps
    section: "고장 — 가위가 멈추면"
    title: "ADAMTS13 이 막히면 무엇이 어떻게 되나"
    role: comparison
    span: column
    columns: ["단계", "결과"]
    rows:
      - ["초거대 다량체가 남는다", "혈소판 부착·응집 → 미세혈관 혈전 [[harrison-22: 120장 p.925]]"]
      - ["혈소판이 혈전에 쓰인다", "혈소판감소(소모성)"]
      - ["적혈구가 좁아진 혈관을 지난다", "분열적혈구 · LDH·비포합 빌리루빈 상승 · 합토글로빈 감소 [[harrison-22: 120장 p.924]]"]
      - ["응고인자·피브리노겐은 그대로", "PT · aPTT 정상 [[harrison-22: 120장 p.924]]"]
criteria:
  - id: adamts13
    name: ADAMTS13 활성 기준
    kind: 진단 기준
    population: "미세혈관병성 용혈빈혈 환자"
    statement: "ADAMTS13 활성 < 10 % [[harrison-22: 120장 p.925]]"
    source: harrison-22
    basis: current
    exams: [usmle, kmle]
variants:
  - id: v1
    flip: false
    context: "같은 기전을 검사 소견으로 묻는다"
    stem: "38세 여자가 3일 전부터 열이 나고 말이 어눌해져 왔다. 혈압 128/76 mmHg, 체온 38.1 ℃ 이다. 혈색소 8.4 g/dL, 혈소판 18,000/μL, LDH 980 U/L, 합토글로빈 감소, 직접 항글로불린검사 음성이고 말초혈액도말에 분열적혈구가 보인다. 프로트롬빈시간과 활성화부분트롬보플라스틴시간은 정상이다. 이 환자에서 혈소판이 줄어든 기전은?"
    choices:
      - "A. 초거대 폰빌레브란트인자 다량체에 의한 혈소판 응집과 소모"
      - "B. 골수 거핵세포 생성 저하"
      - "C. 항혈소판 자가항체에 의한 비장 내 파괴"
      - "D. 응고인자와 피브리노겐의 전신 소모"
      - "E. 비장 울혈에 의한 혈소판 격리"
    answer: "A"
    explanation: "분열적혈구 · 용혈 소견 · 혈소판감소에 PT · aPTT 가 정상이면 응고인자 소모(D)가 아니라 혈소판 혈전이 주인공인 혈전성 미세혈관병증이다. ADAMTS13 이 막혀 잘리지 않은 초거대 VWF 다량체가 혈소판을 붙잡아 응집시키고, 그 혈전에 혈소판이 쓰여 줄어든다 [[harrison-22: 120장 p.925]]. 생성 저하(B)나 자가항체(C)는 분열적혈구를 만들지 않고 직접 항글로불린검사도 음성이다."
    kind: application
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 120장 Disorders of Platelets and Vessel Wall p.921–928"
    checked_at: 2026-12-01
    checked: "본문 대조(드라이브 22판 장별 문서 H22_120) — p.924: 혈전성 미세혈관병증의 정의(혈소판감소 + 도말의 분열적혈구 + 용혈 증거: LDH·비포합 빌리루빈 상승, 합토글로빈 감소 + 미세혈관 혈전), 파종혈관내응고에서는 응고인자·피브리노겐 소모로 PT(흔히 aPTT) 연장, PT·aPTT 는 TTP·HUS 에서 특징적으로 정상. p.925 Fig.120-4 와 본문: 내피세포가 만든 초고분자량 VWF 다량체를 혈장 금속단백분해효소 ADAMTS13 이 작은 다량체로 가공하고, 효소가 억제되면 초고분자량 다량체가 혈소판 응집·혈전을 일으킨다; 선천 결핍자도 첫 임신 등 발작적으로만 발병해 효소 결핍만으로는 충분하지 않다; ADAMTS13 활성 < 10 % 는 진단적"
    verified: text
figures_none: "기전 목표 — 소견(분열적혈구)은 임상 정리본의 도말 그림 몫이고, 여기서는 다량체 가공을 글로 따라간다"
---

## 정상 — 큰 다량체를 잘라 지혈의 세기를 맞춘다
내피세포는 폰빌레브란트인자를 초고분자량 다량체로 분비한다. 다량체가 클수록 손상된 혈관벽에서 혈소판을 잘 붙잡으므로, 그대로 두면 지혈이 과해진다. 혈장 금속단백분해효소 ADAMTS13 이 이 다량체를 작은 다량체로 잘라 정상 범위로 맞춘다 [[harrison-22: 120장 p.925]]. 흐르는 피의 전단력이 다량체를 펼쳐 자를 자리를 내놓기 때문에, 가공은 혈류가 빠른 미세혈관에서 특히 중요하다(전공 교과서 미대조).

## 고장 — 가위가 멈추면
ADAMTS13 에 대한 자가항체(또는 선천 결핍)로 효소가 일하지 못하면 초고분자량 다량체가 혈장에 남는다 [[harrison-22: 120장 p.925]]. 남은 다량체는 손상이 없는 혈관에서도 혈소판을 붙잡아 응집시키고, 그 결과가 미세혈관의 혈소판 혈전이다. 효소가 아예 없는 사람도 증상은 발작적으로만 생기므로, 효소 결핍은 필요 조건이고 발병에는 내피 자극 같은 두 번째 요인이 더 있어야 한다 [[harrison-22: 120장 p.925]].

## 소견으로 — 세 가지가 함께 오는 이유
- **혈소판감소** — 혈소판이 미세혈전에 쓰여 줄어든다(생성 저하가 아니다).
- **분열적혈구와 용혈** — 혈전으로 좁아진 혈관을 지나던 적혈구가 찢긴다. LDH · 비포합 빌리루빈이 오르고 합토글로빈이 줄며, 자가면역 용혈이 아니므로 직접 항글로불린검사는 음성이다 [[harrison-22: 120장 p.924]].
- **정상 PT · aPTT** — 소모되는 것은 혈소판이고 응고인자 · 피브리노겐은 아니다. 응고인자가 소모되는 파종혈관내응고에서는 PT(흔히 aPTT)가 늘어난다 [[harrison-22: 120장 p.924]].
- **장기 증상** — 뇌 · 신장 · 심장의 미세혈관이 막혀 신경 증상 · 신기능 저하가 온다.

## 임상 판단으로 — 이 기전이 가르는 선택
- 원인이 「효소를 막는 항체 + 남은 다량체」라 혈장교환이 항체를 빼고 효소를 채우는 두 일을 한꺼번에 한다 [[harrison-22: 120장 p.925]].
- 혈소판은 소모되고 있으므로, 생명을 위협하는 출혈이 없으면 수혈로 채우지 않는다.
- ADAMTS13 활성 < 10 % 가 진단적이지만, 결과를 기다리는 동안 혈전은 계속 생긴다 — 치료 시작은 검사 결과보다 앞선다 [[harrison-22: 120장 p.925]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 120장 p.924~925)
