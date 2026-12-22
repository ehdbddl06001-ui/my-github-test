---
id: cn.pharm.ssri.reuptake-block-delayed-adaptation
type: concept
topic: Pharmacology
date: 2026-12-19
updated: 2026-12-22
version: 2
outline: pharm.cns   # 약리학 책 「중추신경계 약물」
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: pharmacology
system: nervous
objective_kind: 기전
textbook_check: pending
math_lenses: [dynamics]
confidence: medium
review_status: unreviewed
note_form: 2
title: "SSRI — 재흡수는 몇 시간, 효과는 몇 주"
objective: "선택적 세로토닌 재흡수 억제제가 재흡수를 몇 시간 안에 막는데도 치료 효과가 몇 주 뒤에 나타나는 이유를 적응 변화로 설명하고, 이 시간 차이가 충분 기간 시도 · 초기 부작용 · 세로토닌 증후군 · 약물 상호작용의 판단을 어떻게 받치는지 설명한다"
condition: 선택적 세로토닌 재흡수 억제제(selective serotonin reuptake inhibitor, SSRI)의 작용 시간 경과
exams: [usmle, kmle]
summary:
  - "결론: SSRI 는 재흡수를 몇 시간 안에 막지만 효과는 몇 주에 걸쳐 나온다 — 일찍 판정하면 실패로 잘못 읽는다."
  - "시험 단서: 「SSRI 시작 2–4주, 부작용만 있고 효과 없음」 · 「MAO 억제제 병용」(delayed onset, serotonin syndrome)."
  - "왜: 효과는 재흡수 차단 자체가 아니라 뒤따르는 이차전령 · 신경영양 · 전사 인자의 적응 변화에서 온다."
  - "좌불안석 같은 부작용은 첫 주에, 효과는 2–6주 뒤에 — 둘의 시간표가 다르다."
  - "플루옥세틴은 활성 대사물까지 반감기가 약 7일이라 항정 상태와 완전 배설에 각각 5주가 걸린다."
pitfalls:
  - contrast: "효과가 안 보이면 약이 안 듣는 것?"
    point: "항우울제는 신경전달물질 재흡수를 몇 시간 안에 막지만 치료 효과는 대개 몇 주에 걸쳐 나타난다 [[harrison-22: 463장 p.3666]]. 우울증 치료 흐름도 목표 용량에서 6주 뒤에 반응을 평가하고, 모자라면 견디는 만큼 단계적으로 올린다 [[harrison-22: 463장 p.3666]]."
  - contrast: "빨리 듣는 약 vs 늦게 듣는 약"
    point: "벤조디아제핀은 바로 듣기 때문에 공황장애 치료 초기에 쓰이고, 항우울제는 효과가 나기까지 대개 2–6주가 걸린다 [[harrison-22: 463장 p.3658]]. 빨리 듣는 것이 병의 경과를 바꾸는 약이라는 뜻은 아니다."
  - contrast: "세로토닌을 올리는 약은 겹쳐 써도 된다?"
    point: "세로토닌 증후군은 뇌줄기 세로토닌 수용체의 과자극으로 생긴다 — 해리슨은 5-HT1A 로 적지만 [[harrison-22: 463장 p.3666]] 강직 · 고열 같은 중증 소견은 5-HT2A 가 매개한다고 본다 [[isbister-2007]]. MAO 억제제와 SSRI 의 병용은 절대 금기다 [[harrison-22: 463장 p.3660]]."
tables:
  - id: timeline
    title: "SSRI 의 시간표 — 무엇이 언제 일어나나"
    role: comparison
    span: column
    section: "소견으로 — 부작용이 먼저, 효과는 나중"
    columns: ["시점", "일어나는 일"]
    rows:
      - ["몇 시간", "신경전달물질 재흡수 차단 [[harrison-22: 463장 p.3666]]"]
      - ["첫 주", "좌불안석(akathisia)이 흔할 수 있다 [[harrison-22: 463장 p.3666]]"]
      - ["2–6주", "항우울제의 효과가 나타나는 통상 기간 [[harrison-22: 463장 p.3658]]"]
      - ["목표 용량 6주", "우울증에서 반응을 평가하는 시점 [[harrison-22: 463장 p.3666]]"]
      - ["5주(플루옥세틴)", "항정 상태 도달 · 중단 뒤 완전 배설 [[harrison-22: 463장 p.3667]]"]
checks:
  - q: "SSRI 가 재흡수를 막기 시작하는 시점과 치료 효과가 나타나는 시점은?"
    a: "차단은 몇 시간 안, 효과는 몇 주에 걸쳐."
    d: ["차단과 효과 모두 몇 시간 안", "차단은 몇 주 뒤, 효과는 몇 시간 안", "차단과 효과 모두 몇 주 뒤"]
  - q: "효과가 늦는 이유로 해리슨이 드는 기전은?"
    a: "이차전령계 · 신경영양 인자 · 전사 인자의 적응 변화."
    d: ["약이 혈액-뇌 장벽을 넘는 데 몇 주가 걸려서", "세로토닌 합성 효소가 새로 만들어져야 해서", "간 대사 효소가 유도되어 활성 대사물이 쌓여야 해서"]
  - q: "플루옥세틴을 끊고도 상호작용을 오래 조심해야 하는 이유는?"
    a: "활성 대사물까지 반감기가 약 7일이라 완전 배설에 약 5주가 걸려서."
    d: ["지방 조직에 영구히 저장되어서", "수용체에 비가역적으로 결합해서", "장간 순환으로 계속 재흡수되어서"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 463장 Psychiatric Disorders p.3657–3675"
    checked_at: 2026-12-19
    checked: "본문 대조(드라이브 22판 장별 문서 H22_463) — p.3658 항우울제는 효과가 나기까지 대개 2–6주, 벤조디아제핀은 즉각적 완화가 필요해 공황장애 초기에 유용. p.3660 표 463-3 MAO 억제제 + SSRI = 세로토닌 증후군(절대 금기), P450 로 대사되는 약의 혈중 농도 상승. p.3663 강박장애의 해부(안와전두피질 · 꼬리핵 · 창백핵), 클로미프라민의 강박장애 효과는 항우울 작용과 무관. p.3664 강박장애에서 약물 단독으로 충분히 호전되는 환자는 50–60 %. p.3666 항우울제는 재흡수를 몇 시간 안에 막지만 효과는 몇 주에 걸쳐 나타나고 이차전령계 · 신경영양 · 전사 인자의 적응 변화가 기전으로 거론됨, 그림 463-1(목표 용량 6주 뒤 평가 · 부족하면 단계적 증량), SSRI 의 부작용(위장 증상 · 수면 장애 · 성기능 장애 · 첫 주 좌불안석), 세로토닌 증후군은 뇌줄기 5-HT1A 과자극, 부프로피온은 노르아드레날린 기능 강화로 추정. p.3667 플루옥세틴 + 노르플루옥세틴 반감기 약 7일 · 항정 상태 5주 · 배설도 비슷하게 지연, 시탈로프람 · 에스시탈로프람을 뺀 SSRI 의 P450 억제(플루옥세틴 · 파록세틴 2D6, 설트랄린 3A4), 벤라팍신 · 보티옥세틴은 SSRI 와 달리 비교적 선형의 용량-반응. 시냅스전 세로토닌 수송체(SERT)라는 표적의 이름은 이 장에 없어 표준 약리로 두었다(전공 교과서 미대조)"
    verified: text
  - id: isbister-2007
    org: "Isbister GK, Buckley NA, Whyte IM"
    title: "Serotonin toxicity: a practical approach to diagnosis and treatment"
    kind: review
    year: 2007
    citation: "Med J Aust 2007;187(6):361-365"
    url: "https://www.mja.com.au/journal/2007/187/6/serotonin-toxicity-practical-approach-diagnosis-and-treatment"
    checked_at: 2026-12-22
    checked: "종설 본문 대조(2026-12-22) — 중증 세로토닌 독성(고열 · 강직)은 5-HT2A 매개, 치료에 5-HT2A 길항제 시프로헵타딘"
    verified: text
  - id: preskorn-1997
    org: "Preskorn SH, Alderman J, Greenblatt DJ, et al."
    title: "Sertraline does not inhibit cytochrome P450 3A-mediated drug metabolism in vivo"
    kind: trial
    year: 1997
    citation: "Psychopharmacol Bull 1997;33(4):659-665"
    pmid: "9493476"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조(2026-12-22) — 설트랄린 50–200 mg/일 10–20일 병용이 알프라졸람 · 카르바마제핀 · 터페나딘의 약동학을 바꾸지 않음"
    verified: abstract
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 재흡수 차단과 치료 효과 사이의 시간 차이가 생기는 이유를 묻는다"
    context: "SSRI 시작 뒤 부작용은 있는데 효과가 아직 없는 환자에게 설명할 기전"
    stem: "A 34-year-old woman with major depressive disorder started sertraline 2 weeks ago. She reports mild nausea and restlessness since the first few days but no improvement in mood. She asks why the medication is not working although she was told it acts on serotonin right away. Which of the following best explains the delay in therapeutic effect?"
    choices: ["A. The drug requires several weeks to cross the blood-brain barrier", "B. Reuptake inhibition does not begin until steady-state levels are reached", "C. Therapeutic effects depend on adaptive changes in signaling and gene expression that follow reuptake inhibition", "D. Hepatic enzyme induction must first generate the active metabolite", "E. Serotonin stores must be depleted before the drug can bind its target"]
    answer: "C"
    explanation: "Antidepressant drugs inhibit neurotransmitter uptake within hours, but their therapeutic effects typically emerge over several weeks, which implicates adaptive changes in second messenger systems and in neurotrophic and transcription factors. Restlessness (akathisia) may be more common during the first week of treatment, so adverse effects can precede the benefit."
    kind: application
figures_none: 약물 기전 목표 — 그림 판독이 시험 단서가 아니다
---

## 정상 — 재흡수가 신호를 끝낸다
세로토닌 신경은 분비한 세로토닌을 시냅스전 말단의 수송체(serotonin transporter)로 다시 거둬들여 신호를 끝낸다(표준 약리 — 전공 교과서 미대조). 선택적 세로토닌 재흡수 억제제(SSRI — 플루옥세틴 · 설트랄린 · 파록세틴 · 시탈로프람 · 에스시탈로프람)는 이 재흡수를 막는다. 벤라팍신 · 둘록세틴 같은 약은 노르에피네프린과 세로토닌 재흡수를 함께 막고 [[harrison-22: 463장 p.3667]], 부프로피온은 노르아드레날린 기능을 높이는 것으로 추정되어 계열이 다르다 [[harrison-22: 463장 p.3666]].

## 고장 — 차단은 즉시, 적응은 천천히
- **두 개의 시계**: 재흡수 차단은 몇 시간 안에 일어나지만 치료 효과는 대개 몇 주에 걸쳐 나타난다. 이 차이 때문에 효과의 기전으로 이차전령계와 신경영양 · 전사 인자의 **적응 변화**가 거론된다 [[harrison-22: 463장 p.3666]] — 약이 닿는 것과 회로가 바뀌는 것은 다른 속도의 과정이다.
- **약 자체도 천천히 찬다**: 플루옥세틴과 활성 대사물 노르플루옥세틴은 합쳐 반감기가 약 7일이라 항정 상태에 5주가 걸리고, 끊은 뒤 완전히 빠지는 데도 비슷하게 걸린다 [[harrison-22: 463장 p.3667]].
- **용량-반응**: 벤라팍신 · 보티옥세틴은 SSRI 와 달리 비교적 선형의 용량-반응을 보인다 [[harrison-22: 463장 p.3667]].

## 소견으로 — 부작용이 먼저, 효과는 나중
- SSRI 는 위장 증상 · 수면 장애 · 성기능 장애가 삼환계보다 흔할 수 있고, 좌불안석은 특히 첫 주에 흔할 수 있다 [[harrison-22: 463장 p.3666]]. 효과는 2–6주 뒤다 [[harrison-22: 463장 p.3658]] — 일차 진료의 우울증 환자는 한 달 안에 호전을 못 느끼면 추가 지지가 없는 한 약 40 %가 치료를 그만둔다 [[harrison-22: 463장 p.3666]].
- **세로토닌 증후군**: 뇌줄기 세로토닌 수용체의 과자극으로 근간대경련 · 초조 · 복통 · 고열 · 고혈압이 오고 사망할 수 있다 [[harrison-22: 463장 p.3666]]. 중증 소견(강직 · 고열)은 5-HT2A 가 매개한다고 보므로 해독제로 5-HT2A 길항제 시프로헵타딘을 쓴다 [[isbister-2007]]. MAO 억제제와의 병용은 절대 금기다 [[harrison-22: 463장 p.3660]].
- **상호작용**: 시탈로프람 · 에스시탈로프람을 뺀 SSRI 는 P450 효소를 억제한다 — 플루옥세틴 · 파록세틴은 2D6 [[harrison-22: 463장 p.3667]]. 해리슨이 설트랄린에 적은 3A4 억제는 인체 연구에서 확인되지 않았다(아래 시험 쟁점) [[preskorn-1997]].

## 임상 판단으로 — 기다린 뒤에 판정한다
- **충분 기간 시도**: 우울증은 목표 용량에서 6주 뒤에 반응을 평가하고, 모자라면 견디는 만큼 단계적으로 올린 뒤에 교체 · 병용을 따진다 [[harrison-22: 463장 p.3666]]. 강박장애처럼 세로토닌 약만 듣는 질환에서도 같은 논리다 — 클로미프라민의 강박장애 효과는 항우울 작용과 무관하고 [[harrison-22: 463장 p.3663]], 약물 단독으로 충분히 호전되는 환자는 50–60 % 다 [[harrison-22: 463장 p.3664]]. 질환별 기간 · 용량 기준은 임상 정리본에 둔다.
- **급한 증상의 다리**: 효과가 늦으므로 공황장애 초기에는 벤조디아제핀을 잠시 쓴다 [[harrison-22: 463장 p.3658]].
- **약을 바꿀 때**: 플루옥세틴은 끊어도 몇 주 동안 몸에 남는다 [[harrison-22: 463장 p.3667]] — 세로토닌 약 · MAO 억제제로 넘어갈 때의 간격은 이 배설 시간에서 나온다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 설트랄린의 P450 억제** — 시험 기준: 2D6 를 강하게 막는 SSRI 는 플루옥세틴 · 파록세틴이다 [[harrison-22: 463장 p.3667]] / 다른 기준: 해리슨은 설트랄린을 3A4 억제로 적는다 [[harrison-22: 463장 p.3667]] / 왜 다른가: 설트랄린 50–200 mg/일을 10–20일 함께 먹은 인체 연구에서 3A4 기질(알프라졸람 · 카르바마제핀 · 터페나딘)의 약동학이 변하지 않았다 [[preskorn-1997]] / 시험에서는: 상호작용이 적은 SSRI 를 고르라면 시탈로프람 · 에스시탈로프람 · 설트랄린 쪽, 2D6 억제를 물으면 플루옥세틴 · 파록세틴.
- **Z2 충돌 · 세로토닌 증후군의 수용체** — 시험 기준: 치료는 원인 약 중단 + 벤조디아제핀, 심하면 5-HT2A 길항제 시프로헵타딘이다 [[isbister-2007]] / 다른 기준: 해리슨은 뇌줄기 5-HT1A 과자극으로 적는다 [[harrison-22: 463장 p.3666]] / 왜 다른가: 독성학은 강직 · 고열 같은 중증 소견을 5-HT2A 로 설명한다 [[isbister-2007]] / 시험에서는: 해독제의 표적을 물으면 5-HT2A 다.
