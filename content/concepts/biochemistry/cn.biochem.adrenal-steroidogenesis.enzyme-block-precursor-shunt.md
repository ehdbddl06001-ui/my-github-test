---
id: cn.biochem.adrenal-steroidogenesis.enzyme-block-precursor-shunt
type: concept
topic: Biochemistry
date: 2026-12-23
updated: 2026-12-23
version: 1
outline: biochem.lipid   # 생화학·유전 책 「지질 대사」 — 콜레스테롤에서 나오는 스테로이드 합성
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: biochemistry
system: endocrine-metabolic
objective_kind: 기전
textbook_check: unavailable
confidence: medium
review_status: unreviewed
note_form: 2
math_lenses: [graph]   # 합성 경로를 갈래 그림으로 놓고, 막힌 효소 앞뒤로 흐름이 어디로 가는지 따진다
title: "부신 스테로이드 합성 — 막힌 곳 앞은 쌓이고 뒤는 빈다"
objective: "콜레스테롤에서 알도스테론 · 코르티솔 · 안드로겐으로 갈라지는 부신 합성 경로에서 효소 하나가 막힐 때 모자라는 호르몬 · 쌓이는 전구물질 · 다른 길로 새는 흐름을 짚어 혈압 · 전해질 · 성징의 모양을 설명한다"
condition: 부신 스테로이드 합성 경로와 효소 결핍(adrenal steroidogenesis, enzyme block)
exams: [usmle, kmle]
summary:
  - "결론: 막힌 효소 뒤의 호르몬은 모자라고, 앞의 전구물질은 쌓여 열린 길(대개 안드로겐)로 샌다."
  - "시험 단서: 염류소실 + 남성화 = 21-수산화효소, 고혈압 + 남성화 = 11β-, 고혈압 + 성징 부족 = 17α-(CAH)."
  - "왜: 코르티솔이 모자라면 되먹임이 풀려 ACTH 가 오르고, ACTH 는 막힌 경로를 더 세게 민다."
  - "진단은 막힌 곳 바로 앞에 쌓인 물질로 한다 — 21-수산화효소 결핍은 17-OHP 다."
pitfalls:
  - contrast: "21-수산화효소 vs 11β-수산화효소 결핍 — 둘 다 안드로겐 과다"
    point: "21-수산화효소는 DOC 를 만드는 단계라 막히면 무기질코르티코이드가 모자란다. 11β-수산화효소는 그 뒤 단계라 DOC 가 쌓여 무기질코르티코이드 과다가 된다 [[harrison-22: 398장 p.3071]]. 가르는 것은 혈압과 칼륨이다."
  - contrast: "선천부신과형성이면 늘 안드로겐이 넘친다?"
    point: "17α-수산화효소 결핍은 안드로겐으로 가는 문 자체가 막혀 안드로겐이 모자라고 무기질코르티코이드는 넘친다 [[harrison-22: 398장 p.3071]]."
  - contrast: "부신이 커졌으니 코르티솔이 많다?"
    point: "커진 것은 ACTH 가 계속 자극하기 때문이다. 코르티솔 합성 효소가 막힌 선천부신과형성에는 모두 글루코코르티코이드 결핍이 있다 [[harrison-22: 398장 p.3071]]."
tables:
  - id: blocks
    section: "소견으로 — 혈압과 성징으로 막힌 곳을 짚는다"
    title: "막힌 효소 → 호르몬의 모양"
    role: comparison
    span: column
    columns: ["막힌 효소", "무기질코르티코이드 · 안드로겐", "쌓이는 진단 물질"]
    rows:
      - ["21-수산화효소(CYP21A2)", "결핍(중증일 때) · 과다", "17-OHP, 21-디옥시코르티솔"]
      - ["11β-수산화효소(CYP11B1)", "과다 · 과다", "11-디옥시코르티솔, DOC"]
      - ["17α-수산화효소(CYP17A1)", "과다 · 결핍", "DOC, 코르티코스테론"]
    note: "근거: 표 398-10 [[harrison-22: 398장 p.3071]]. 세 결핍 모두 글루코코르티코이드가 모자란다(17α- 결핍에서는 코르티코스테론이 일부 대신한다 [[harrison-22: 398장 p.3054]])"
checks:
  - q: "21-수산화효소가 막혔을 때 알도스테론까지 모자라는 까닭은?"
    a: "프로게스테론을 DOC 로 바꾸는 단계도 같은 효소라서"
    d: ["알도스테론이 코르티솔에서 만들어지는 물질이라서", "ACTH 가 줄어 사구대가 함께 위축되어서", "콩팥이 레닌을 만들지 못하게 되어서"]
  - q: "11β-수산화효소 결핍에서 혈압이 오르는 까닭은?"
    a: "쌓인 DOC 가 무기질코르티코이드 수용체를 자극해서"
    d: ["남는 코르티솔이 혈관을 수축시켜서", "알도스테론 합성효소가 과하게 켜져서", "안드로겐이 레닌 분비를 직접 늘려서"]
  - q: "막힌 경로를 더 세게 밀어 안드로겐을 늘리는 신호는?"
    a: "되먹임이 풀려 오른 ACTH"
    d: ["저혈량으로 오른 안지오텐신 II", "태반에서 넘어온 hCG", "고칼륨으로 오른 인슐린"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 398: Disorders of the Adrenal Cortex"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 398장 p.3052, 3054, 3061, 3071–3072 (Fig. 398-1 · Table 398-10)"
    checked_at: 2026-12-23
    checked: "드라이브 22판 문서 H22_398 본문 대조 — p.3052 구역별 합성(사구대 · 속상대 · 망상대), StAR 의 콜레스테롤 운반, CYP11A1 → 프레그네놀론, 3β-HSD2 → 프로게스테론, CYP17A1 → 17-OHP, CYP21A2 · CYP11B1 → 코르티솔, 프로게스테론 → DOC(CYP21A2) → 알도스테론(CYP11B2). p.3054 DOC 의 무기질코르티코이드 작용, 17-수산화효소 결핍에서 코르티코스테론의 보상. p.3061 11β- · 17α- 결핍의 DOC 축적과 고혈압. p.3071 CAH 의 정의, CYP21A2 90–95 %, ACTH 상승 → 안드로겐 과다, 고전형 · 단순 남성화 · 비고전형, 표 398-10. p.3072 치료 목표. 전공 생화학 교과서는 등록된 것이 없어 대조하지 못했다"
    verified: text
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 남성화와 고혈압이 함께 있을 때 막힌 효소를 묻는다"
    context: "고혈압이 있는 남성화 여아"
    stem: "A 4-year-old girl is brought to the physician because of pubic hair and rapid growth over the past year. Blood pressure is 132/88 mm Hg. Examination shows clitoral enlargement. Serum studies show sodium 143 mEq/L and potassium 3.0 mEq/L. Plasma renin activity is suppressed, and serum 11-deoxycortisol and 11-deoxycorticosterone concentrations are markedly increased. Deficiency of which of the following enzymes is the most likely cause?"
    choices: ["A. 21-Hydroxylase", "B. 17α-Hydroxylase", "C. 11β-Hydroxylase", "D. Aldosterone synthase", "E. 11β-Hydroxysteroid dehydrogenase type 2"]
    answer: "C"
    explanation: "The substances that accumulate lie just before the block: 11-deoxycortisol and 11-deoxycorticosterone are the substrates of 11β-hydroxylase. DOC activates the mineralocorticoid receptor and causes hypertension with hypokalemia and suppressed renin, while precursors diverted to androgens cause virilization. 21-Hydroxylase deficiency would lower DOC and tends to waste salt, and 17α-hydroxylase deficiency would lower androgens."
    kind: application
figures_none: 합성 경로 기전 — 영상 소견이 단서가 아니다
---

## 정상 — 한 줄기에서 세 갈래로
ACTH 는 콜레스테롤 공급과 합성 효소를 함께 늘려 스테로이드 합성을 시작시킨다. 콜레스테롤이 미토콘드리아 안으로 들어가려면 StAR 단백이 필요하고, CYP11A1 이 이를 프레그네놀론으로 바꾼다 [[harrison-22: 398장 p.3052]].
- **알도스테론 길(사구대)**: 프로게스테론 → (21-수산화효소) DOC → 코르티코스테론 → (알도스테론 합성효소) 알도스테론.
- **코르티솔 길(속상대)**: 프로게스테론 → (17α-수산화효소) 17-OHP → (21-수산화효소) 11-디옥시코르티솔 → (11β-수산화효소) 코르티솔.
- **안드로겐 길(망상대)**: 프레그네놀론이 17α-수산화효소(CYP17A1)를 거쳐 안드로겐 전구물질로 간다 [[harrison-22: 398장 p.3052]].

갈림길을 점, 효소를 선으로 그리면 규칙이 보인다. 21-수산화효소는 **두 길에 함께 놓인 선**이고, 17α-수산화효소는 코르티솔과 안드로겐으로 들어가는 **문**이다.

## 고장 — 선 하나를 지우면 흐름이 바뀐다
1. 지운 선 **뒤**의 호르몬이 모자란다.
2. 코르티솔이 줄어 되먹임이 풀리고 ACTH 가 오른다 [[harrison-22: 398장 p.3071]].
3. 지운 선 **앞**에 전구물질이 쌓이고, 아직 열린 길로 흘러간다.

21-수산화효소 결핍은 선천부신과형성의 90–95 % 다 [[harrison-22: 398장 p.3071]]. 코르티솔 길과 알도스테론 길이 함께 막히고 안드로겐 길만 열려 있다. 효소가 얼마나 남았는지가 중증도를 정한다. 기능을 크게 잃으면 두 호르몬이 모두 모자란 고전형, 덜하면 코르티솔만 모자란 단순 남성화형, 가장 가벼우면 사춘기 이후에 드러나는 비고전형이다 [[harrison-22: 398장 p.3071]].

## 소견으로 — 혈압과 성징으로 막힌 곳을 짚는다
- **무기질코르티코이드 축**: DOC 앞에서 막히면 모자라 염류를 잃고, DOC 뒤에서 막히면 DOC 가 쌓여 저칼륨 고혈압이 된다 [[harrison-22: 398장 p.3061]].
- **안드로겐 축**: 열린 길로 새면 여아의 외부 생식기가 남성화된다. 남아는 겉으로 티가 나지 않아, 선별검사가 없는 나라에서는 생후 몇 주 안의 염류소실 위기로 드러난다 [[harrison-22: 398장 p.3071]].

## 임상 판단으로 — 앞에 쌓인 것을 재고, 뒤를 채운다
- 검사는 막힌 곳 바로 앞의 물질을 잰다. 21-수산화효소 결핍은 17-OHP 다 [[harrison-22: 398장 p.3071]].
- 글루코코르티코이드는 모자란 호르몬을 채우고 **동시에** ACTH 를 눌러 안드로겐을 줄인다 [[harrison-22: 398장 p.3071]].
- 다낭난소증후군처럼 보이는 여성에서 17-OHP 를 재는 것도 같은 원리다. 용량과 절단값은 임상 정리본에 둔다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 398장 p.3052~3072)
