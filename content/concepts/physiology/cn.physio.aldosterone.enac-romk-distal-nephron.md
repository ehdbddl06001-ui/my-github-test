---
id: cn.physio.aldosterone.enac-romk-distal-nephron
type: concept
topic: Physiology
date: 2026-12-23
updated: 2026-12-23
version: 1
outline: physio.renal   # 생리학 책 「신장·체액」
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: physiology
system: renal
objective_kind: 기전
textbook_check: pending
confidence: medium
review_status: unreviewed
note_form: 2
math_lenses: [dynamics]   # 레닌–알도스테론–체액량 되먹임 고리를 본문에서 다룬다
title: "알도스테론 — 나트륨을 들이고 칼륨과 산을 내보낸다"
objective: "알도스테론이 집합관 주세포의 ENaC 를 늘려 나트륨 재흡수 · 칼륨 분비 · 수소 배설을 함께 움직이는 원리로, 부족할 때(저나트륨 · 고칼륨 · 산증 · 저혈량)와 넘칠 때(저칼륨 · 알칼리증 · 고혈압)의 전해질 모양을 설명한다"
condition: 알도스테론과 원위 네프론의 나트륨 · 칼륨 · 산 배설(aldosterone-sensitive distal nephron)
exams: [usmle, kmle]
summary:
  - "결론: 알도스테론은 ENaC 를 늘려 나트륨을 들이고 칼륨 · 수소를 내보낸다. 부족과 과다는 거울상이다."
  - "시험 단서: 저혈압 + 저나트륨 + 고칼륨 = 알도스테론 부족, 고혈압 + 저칼륨 + 알칼리증 = 과다(mineralocorticoid excess)."
  - "왜: 나트륨이 ENaC 로 들어가면 관 안이 음전하가 되고, 이 전압이 ROMK 로 칼륨을 끌어낸다."
  - "원위부로 가는 나트륨 양도 같은 전압을 바꾼다 — 이뇨제는 저칼륨, 심한 저혈량은 고칼륨 쪽이다."
pitfalls:
  - contrast: "일차 부신부전 vs 이차 부신부전 — 고칼륨은 어느 쪽인가"
    point: "알도스테론은 주로 레닌–안지오텐신이 조절하므로 뇌하수체가 망가져도 크게 줄지 않는다 [[harrison-22: 398장 p.3052]]. 고칼륨과 저혈량은 부신 자체가 고장 난 일차성의 소견이다 [[harrison-22: 398장 p.3068]]."
  - contrast: "알도스테론 과다면 혈청 나트륨이 높다?"
    point: "나트륨과 함께 물도 남아 혈청 나트륨은 대개 정상이다. 저칼륨도 원발성 알도스테론증의 10–40 % 에서만 보인다 [[harrison-22: 398장 p.3061]]."
  - contrast: "저칼륨 고혈압이면 늘 알도스테론이 높다?"
    point: "코르티솔이나 DOC(11-디옥시코르티코스테론)가 같은 수용체를 자극하거나 ENaC 자체가 켜져 있어도 같은 모양이 된다. 이때는 알도스테론이 낮다 [[harrison-22: 398장 p.3061]] [[harrison-22: 56장 p.355]]."
tables:
  - id: mirror
    section: "소견으로 — 부족과 과다는 거울상"
    title: "알도스테론 작용 — 부족할 때와 넘칠 때"
    role: comparison
    span: column
    columns: ["항목", "부족", "과다"]
    rows:
      - ["나트륨 · 체액", "콩팥으로 잃는다 — 저나트륨 · 저혈량 · 저혈압", "남는다 — 체액 증가 · 고혈압, 혈청 나트륨은 대개 정상"]
      - ["칼륨", "고칼륨", "저칼륨(없을 수도 있다)"]
      - ["산염기", "산 배설이 줄어 산증 쪽", "수소를 잃어 대사알칼리증"]
      - ["레닌", "뚜렷이 높다(부신 원인일 때)", "눌린다(부신 원인일 때)"]
    note: "근거: [[harrison-22: 398장 p.3052, 3061, 3068]] [[harrison-22: 56장 p.347, 359]]"
checks:
  - q: "집합관 주세포에서 칼륨 분비를 끌어내는 직접적인 힘은?"
    a: "나트륨이 ENaC 로 들어가며 생긴 관 안쪽의 음전위"
    d: ["바닥쪽 막의 칼슘 농도 차이", "아쿠아포린-2 로 들어오는 물의 흐름", "관 안쪽에 쌓인 양전하의 반발력"]
  - q: "고칼륨 · 저나트륨인 저혈량 환자의 소변 나트륨이 20 mM 을 훨씬 넘는다. 먼저 떠올릴 것은?"
    a: "알도스테론 부족(일차 부신부전 등)"
    d: ["장으로 나트륨을 잃는 설사", "항이뇨호르몬 부적절 분비", "원발성 알도스테론증"]
  - q: "아밀로라이드가 칼륨을 올리는 이유는?"
    a: "ENaC 를 막아 관 안쪽 음전위를 줄이기 때문"
    d: ["알도스테론 합성 효소를 막기 때문", "세포 안의 칼륨을 밖으로 옮기기 때문", "사구체 여과를 멈추게 하기 때문"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 56장 Fluid and Electrolyte Disturbances p.345–347, 353–355, 358–359 · 398장 Disorders of the Adrenal Cortex p.3052, 3054, 3061, 3068"
    checked_at: 2026-12-23
    checked: "드라이브 22판 문서 H22_056 · H22_398 본문 대조 — 56장 p.346 알도스테론이 주세포 ENaC 를 활성화해 Na 흡수 · K 배설, p.353 ENaC 로 든 Na 가 관 안 음전위를 만들고 ROMK · BK 로 K 가 나감, 원위 Na 전달이 줄면 고칼륨 · 늘면 저칼륨, p.347 저혈압/저혈량 + 고칼륨 + 저나트륨 + 소변 Na >20 mM 이면 저알도스테론증, p.355 SAME · 리들 증후군, p.359 ENaC 억제제의 고칼륨 · 고염소성 산증, 저레닌 저알도스테론증의 산증(약 50 %). 398장 p.3052 RAA 조절과 레닌의 반대 방향 변화, p.3054 MR → ENaC · SGK-1 전사, ROMK 로 K 배출, p.3061 과다의 임상상(저칼륨 10–40 %, 나트륨 대개 정상, 수소 소실 → 대사알칼리증), p.3068 표 398-9. 전공 생리학 교과서는 대조하지 못했다"
    verified: text
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 알도스테론이 부족할 때 칼륨이 오르는 직접 기전을 묻는다"
    context: "피부가 검어지고 어지러운 여자의 고칼륨혈증"
    stem: "A 38-year-old woman comes to the physician because of 3 months of fatigue, dizziness on standing, and salt craving. Her skin has become darker, including the palmar creases. Blood pressure is 92/58 mm Hg while supine and 74/46 mm Hg while standing. Serum studies show sodium 127 mEq/L, potassium 6.1 mEq/L, and bicarbonate 18 mEq/L. Plasma renin activity is markedly increased. Which of the following changes in the collecting duct best explains her serum potassium concentration?"
    choices: ["A. Increased insertion of aquaporin-2 channels in principal cells", "B. Decreased sodium entry through ENaC with a less negative lumen", "C. Increased sodium entry through ENaC with a more negative lumen", "D. Increased potassium secretion through ROMK channels", "E. Decreased activity of the thiazide-sensitive cotransporter"]
    answer: "B"
    explanation: "Hyperpigmentation, hypotension, hyponatremia, hyperkalemia and high renin indicate primary adrenal insufficiency with aldosterone deficiency. Without aldosterone, ENaC activity in principal cells falls, less sodium is reabsorbed, and the lumen becomes less negative. The electrical force that drives potassium out through ROMK is reduced, so potassium is retained. Option C describes mineralocorticoid excess, which causes hypokalemia."
    kind: application
figures_none: 전해질 수송 기전 — 영상 소견이 단서가 아니다
---

## 정상 — 전압이 칼륨을 끌어낸다
칼륨 배설의 대부분은 연결세관과 피질 집합관의 **주세포(principal cell)** 가 정한다 [[harrison-22: 56장 p.353]].
- 관 안의 나트륨이 **상피 나트륨 통로(ENaC)** 로 들어가면 양전하가 빠져나가 관 안이 음전위가 된다. 이 전압이 칼륨을 **ROMK** 통로로 끌어낸다 [[harrison-22: 56장 p.353]].
- 알도스테론은 무기질코르티코이드 수용체에 붙어 ENaC 와 SGK-1 의 전사를 늘리고, SGK-1 은 ENaC 가 세포막에 더 머물게 한다 [[harrison-22: 398장 p.3054]].
- 고리는 스스로 닫힌다. 관류가 줄면 레닌이 알도스테론을 올리고, 체액이 늘어 관류가 회복되면 레닌이 내려간다 [[harrison-22: 398장 p.3052]]. 그래서 부신이 고장 나면 레닌은 알도스테론과 **반대 방향**으로 움직인다.

## 고장 — 신호, 수용체, 통로 어디서나 끊긴다
- **호르몬이 모자란다**: 일차 부신부전, 저레닌 저알도스테론증(당뇨 · 고령 · 콩팥 기능 저하에서 흔하다) [[harrison-22: 56장 p.359]].
- **통로가 막힌다**: 아밀로라이드 · 트리메토프림은 ENaC 를 직접 막는다 [[harrison-22: 56장 p.359]]. 호르몬이 충분해도 결과는 부족과 같다.
- **너무 켜진다**: 알도스테론 과다, 불활성화를 피한 코르티솔, 쌓인 DOC, ENaC 변이(리들 증후군) [[harrison-22: 398장 p.3061]].
- **나트륨이 오지 않는다**: 심한 저혈량에서는 원위부로 가는 나트륨이 줄어 칼륨 배설이 둔해진다. 티아지드 · 고리이뇨제는 반대로 전달을 늘려 저칼륨을 만든다 [[harrison-22: 56장 p.353]].

## 소견으로 — 부족과 과다는 거울상
- 저혈압이나 저혈량이 있는 환자에서 고칼륨과 저나트륨이 함께 있고 소변 나트륨이 20 mM 을 훨씬 넘으면 저알도스테론증을 강하게 시사한다 [[harrison-22: 56장 p.347]]. 저혈량인데도 콩팥이 나트륨을 붙잡지 못한다는 뜻이다.
- 과다에서는 ENaC 활성이 수소 소실까지 늘려 대사알칼리증이 온다 [[harrison-22: 398장 p.3061]].
- 칼륨이 정상이라고 알도스테론 이상을 배제하지 못한다. 칼륨 배설에는 알도스테론과 무관한 조절도 있다 [[harrison-22: 56장 p.353–354]].

## 임상 판단으로 — 전해질 짝으로 방향을 정한다
- 구토하는 아기가 **고칼륨 · 산증**이면 위산 소실(저칼륨 · 알칼리증)이 아니라 부신 쪽을 본다.
- 저칼륨 고혈압이면 알도스테론과 레닌을 함께 재서 호르몬 과다인지, 수용체 · 통로가 켜진 것인지 가른다.
- 고칼륨 환자의 약에서 ENaC 와 레닌–안지오텐신계를 막는 약을 찾는다. 처치 순서와 용량은 임상 정리본에 둔다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 56장 p.345~359 · 398장 p.3052~3068)
