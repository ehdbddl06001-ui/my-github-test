---
id: cn.physio.alveolar-ventilation.load-strength-paco2
type: concept
topic: Physiology
see_also: [Pulmonology, Neurology]
date: 2026-12-24
updated: 2026-12-24
version: 1
outline: physio.respiratory   # 생리학 책 「호흡 — 환기·가스 교환·조절」
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: physiology
system: respiratory
math_lenses: [dynamics]
objective_kind: 기전
textbook_check: pending
confidence: medium
review_status: unreviewed
note_form: 2
title: "폐포 환기 — 부하가 근력을 넘으면 PaCO2 가 오른다"
objective: "PaCO2 가 이산화탄소 생산과 폐포 환기의 비로 정해짐을 식으로 설명하고, 기도 저항 · 과팽창(부하)과 호흡근 힘(근력)의 균형이 깨질 때 빠르게 숨 쉬면서도 PaCO2 가 정상으로 돌아오거나 오르는 이유를 끌어낸다"
condition: 폐포 저환기(alveolar hypoventilation)와 환기부전(ventilatory failure)
exams: [usmle, kmle]
summary:
  - "결론: PaCO2 는 폐포 환기에 반비례한다. 호흡 부하가 호흡근 힘을 넘으면 폐포 환기가 줄어 PaCO2 가 오른다."
  - "시험 단서: 빈호흡이 여전한데 PaCO2 가 낮음 → 정상 → 상승으로 움직임(impending ventilatory failure)."
  - "왜: 얕고 빠른 호흡은 사강만 오가고, 과팽창된 폐는 더 뻣뻣해 한 번 들이쉬는 일이 커진다."
  - "호흡수나 분당환기량이 높다고 폐포 환기가 충분한 것은 아니다."
pitfalls:
  - contrast: "빈호흡이면 과환기다?"
    point: "과환기는 호흡수가 아니라 낮은 PaCO2 로 정한다. 사강 몫이 커지면 분당환기량이 높아도 폐포 저환기일 수 있다 [[harrison-22: 307장 p.2273]]."
    cites: ["harrison-22: 307장 p.2273"]
  - contrast: "천식 발작에서 PaCO2 40 mmHg = 정상?"
    point: "천식 발작 환자는 대개 호흡수가 높아 PaCO2 가 낮다. 호흡곤란 중에 정상이거나 정상에 가까우면 곧 올 호흡부전을 걱정한다 [[harrison-22: 298장 p.2227]]."
    cites: ["harrison-22: 298장 p.2227"]
  - contrast: "산소포화도가 유지되면 환기도 괜찮다?"
    point: "실내 공기 · 해수면에서는 폐포 저환기만으로 심한 저산소혈증이 드물다 [[harrison-22: 296장 p.2204]]. 폐포 산소는 흡입 산소로 올릴 수 있으므로, 산소를 주는 환자의 환기는 PaCO2 로 본다."
    cites: ["harrison-22: 296장 p.2204"]
tables:
  - id: load-strength
    section: "고장 — 부하는 크고 힘은 모자라다"
    title: "폐포 환기가 무너지는 세 자리"
    role: comparison
    span: column
    columns: ["자리", "무엇이 달라지나", "예"]
    rows:
      - ["부하 증가", "기도 저항이나 뻣뻣함이 커져 호흡 일이 는다", "천식 · COPD, 간질성 폐질환, 비만 · 척추후측만증 [[harrison-22: 307장 p.2274]]"]
      - ["근력 감소", "신경 전달이나 근육이 약하다", "중증근무력증, 근위축성 측삭경화증, 근육병 · 피로 [[harrison-22: 307장 p.2274]]"]
      - ["구동 감소", "뇌간이 숨을 덜 시킨다", "마약성 진통제 · 진정제, 뇌간 뇌졸중, 갑상샘저하증 [[harrison-22: 307장 p.2274]]"]
criteria:
  - id: paco2-hypoventilation
    name: 폐포 저환기의 기준값
    kind: 진단 기준
    population: "해수면 · 동맥혈가스"
    statement: "건강한 사람의 PaCO2 는 37–43 mmHg 이고 [[harrison-22: 307장 p.2273]], 저환기 진단의 표지는 PaCO2 ≥ 45 mmHg 다 [[harrison-22: 307장 p.2274]]"
    exceptions: "천식 발작처럼 PaCO2 가 낮아야 할 상황에서는 45 mmHg 아래의 정상값도 경고다 [[harrison-22: 298장 p.2227]]"
    source: harrison-22
    basis: current
    exams: [usmle, kmle]
checks:
  - q: "분당환기량은 같은데 일회호흡량이 반으로 줄고 호흡수가 두 배가 되면 PaCO2 는?"
    a: "오른다 — 사강 환기의 몫이 커져 폐포 환기가 준다"
    d: ["그대로다 — 분당환기량이 같으면 폐포 환기도 같다", "내려간다 — 호흡수가 늘면 이산화탄소가 더 빠진다", "오른다 — 이산화탄소 생산이 두 배가 된다"]
  - q: "심한 기류 폐쇄에서 들이쉬기가 힘들다고 느끼는 근본 원인은?"
    a: "다 내쉬지 못해 생긴 동적 과팽창"
    d: ["흉곽 바깥 기도의 흡기 폐쇄", "폐포막이 두꺼워진 확산 장애", "뇌간 호흡 구동의 저하"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 296장 Disturbances of Respiratory Function p.2202–2206 · 298장 Asthma p.2227 · 307장 Disorders of Ventilation p.2273–2276"
    checked_at: 2026-12-24
    checked: "본문 대조(드라이브 22판 장별 문서 H22_296 · H22_298 · H22_307) — 296장 p.2202 정상 호흡근은 필요보다 큰 힘을 낸다 · p.2203 건강한 사람의 안정 시 호흡 일은 작고, 순응도 감소나 기도 저항 증가가 일을 늘린다, 천식 · 만성기관지염 · 폐기종은 저항 쪽 · p.2204 불완전한 날숨이 쌓여 FRC 가 올라가는 동적 과팽창, 높은 폐용적에서 순응도 감소와 탄성 일 증가, 들이쉬기 어려운 느낌의 원인은 날숨 폐쇄, VA = (VT − VD) × RR, 폐색전 먼쪽의 기능적 사강, 조절계가 PaCO2 를 약 40 mmHg 로 유지, 환기부전 = 극심한 폐포 저환기, 폐포기체식, 해수면 실내 공기에서 저환기만으로 심한 저산소혈증은 드묾 · p.2206 천식의 저항 증가와 속효성 기관지확장제에 의한 호전 / 298장 p.2227 천식 발작은 대개 저탄산혈증, 정상 또는 정상에 가까운 PCO2 는 임박한 호흡부전 우려 / 307장 p.2273 PaCO2 37–43 mmHg, PaCO2 = k × VCO2 / VA, 분당환기량이 높아도 사강 때문에 폐포 저환기 가능, 부하와 근력의 균형 · p.2274 그림 307-1 부하 · 근력 · 구동의 예, 저환기 표지 PaCO2 ≥ 45 mmHg, 만성에서 중탄산 보상 · p.2275 신경근 질환은 큰 근육 약화가 먼저, 최대 흡기 · 호기압과 노력성 폐활량으로 평가 · p.2276 급성-만성 고탄산 COPD 의 비침습 양압환기"
    verified: text
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 천식 발작 중 PaCO2 가 낮았다가 정상으로 돌아온 까닭을 묻는다"
    context: "Rising PaCO2 during a severe asthma attack"
    stem: "A 28-year-old woman with asthma is treated in the emergency department for 2 hours of severe wheezing. On arrival, respirations are 34/min and arterial PCO2 is 29 mm Hg. After repeated nebulized bronchodilators and intravenous methylprednisolone, respirations are still 34/min, but breath sounds are fainter and she is using her neck muscles. Temperature is 36.9 °C (98.4 °F), pulse is 124/min, and blood pressure is 138/82 mm Hg. Oxygen saturation is 95% on supplemental oxygen. Repeat arterial blood gas analysis shows a PCO2 of 42 mm Hg. Which of the following best explains the change in this patient's arterial PCO2?"
    choices: ["A. Correction of hypoxemia by supplemental oxygen", "B. Decreased metabolic production of carbon dioxide", "C. Improved expiratory airflow after bronchodilator therapy", "D. Respiratory load exceeding the capacity of the respiratory muscles", "E. Renal retention of bicarbonate"]
    answer: "D"
    explanation: "Arterial PCO2 is proportional to CO2 production divided by alveolar ventilation. A patient with an asthma attack usually hyperventilates and has a low PCO2. A rise from 29 to 42 mm Hg while she is still breathing 34 times a minute means that alveolar ventilation has fallen: airway resistance and hyperinflation have increased the work of breathing beyond what her muscles can sustain. Fainter breath sounds and accessory muscle use argue against improvement (C). A normal PCO2 in a distressed patient with asthma therefore signals impending respiratory failure. Lower CO2 production (B) would lower PCO2. Supplemental oxygen (A) corrects PO2 but does not remove CO2, and her respiratory rate has not fallen."
    kind: application
  - id: v2
    flip: false
    changed: "핵심 변형 — 분당환기량이 같아도 얕고 빠른 호흡이면 폐포 환기가 준다는 것을 계산으로 묻는다"
    context: "신경근 질환 환자의 얕고 빠른 호흡"
    stem: "57세 여자가 중증근무력증으로 입원해 있다가 숨이 차다고 한다. 체온 36.8 ℃, 혈압 134/80 mmHg, 맥박 102회/분이다. 흉부 X선은 정상이다. 어제와 오늘의 일회호흡량은 각각 480 mL 와 336 mL, 호흡수는 14회/분과 20회/분이고, 사강은 두 번 모두 150 mL 로 본다. 동맥혈 이산화탄소분압은 어제 40 mmHg, 오늘 50 mmHg 이다. 이산화탄소분압이 오른 까닭으로 가장 적절한 것은?"
    choices: ["A. 폐포 환기 감소", "B. 분당환기량 감소", "C. 폐포막 확산 장애", "D. 폐내 우좌 션트", "E. 이산화탄소 생산 감소"]
    answer: "A"
    explanation: "분당환기량은 480 × 14 와 336 × 20 으로 둘 다 6.72 L/분이라 그대로다. 폐포 환기는 (480 − 150) × 14 ≈ 4.6 L/분에서 (336 − 150) × 20 ≈ 3.7 L/분으로 줄었다. 이산화탄소 생산이 그대로라면 PaCO2 는 폐포 환기에 반비례해 40 × 4.6/3.7 ≈ 50 mmHg 로 오른다. 흉부 X선이 정상이고 문제는 산소가 아니라 이산화탄소라 확산 장애나 션트로 설명하지 않는다. 생산이 줄면 PaCO2 는 내려간다."
    kind: application
figures_none: "기전 목표 — 환기 식과 혈액가스의 방향으로 판단하며 판독할 영상 소견이 단서가 아니다"
---

## 정상 — 만든 만큼 내보낸다
- 정상 상태의 PaCO2 는 **이산화탄소 생산 ÷ 폐포 환기**에 비례한다 [[harrison-22: 307장 p.2273]]. 생산이 같고 폐포 환기가 반이 되면 PaCO2 는 두 배 쪽으로 간다.
- 폐포 환기는 (일회호흡량 − 사강) × 호흡수다 [[harrison-22: 296장 p.2204]]. 들이쉰 공기의 앞부분은 기도만 채우고 교환에 참여하지 못한다.
- 호흡 조절계는 PaCO2 를 약 40 mmHg 로 붙들어 둔다 [[harrison-22: 296장 p.2204]]. 오르면 더 쉬게 하고 내리면 덜 쉬게 하는 되먹임이다.
- 건강한 호흡근은 폐와 흉벽의 부하보다 훨씬 큰 힘을 낸다. 이 여유가 있어 평생 지치지 않는다 [[harrison-22: 307장 p.2273]].

## 고장 — 부하는 크고 힘은 모자라다
- **저항이 커진다.** 천식처럼 기도가 좁으면 공기를 움직이는 일이 는다 [[harrison-22: 296장 p.2203]].
- **과팽창이 겹친다.** 날숨이 끝나기 전에 다음 숨이 들어와 폐용적이 숨마다 올라간다. 부푼 폐는 더 뻣뻣해 들숨의 일까지 커진다 [[harrison-22: 296장 p.2204]]. 급해서 빨리 쉴수록 내쉴 시간이 짧아지는 악순환이다.
- **힘이나 명령이 모자란다.** 신경근 질환과 진정제는 폐가 멀쩡해도 같은 끝에 이른다.

## 소견으로 — PaCO2 는 값보다 방향이다
- 부하가 는 초기에는 되먹임이 호흡을 늘려 PaCO2 가 낮다. 힘이 부하를 못 따라가면 호흡수는 그대로여도 PaCO2 가 정상으로 돌아오고, 이어서 오른다.
- 신경근 질환은 큰 근육의 약화가 고탄산혈증보다 먼저 보인다. 폐활량과 최대 흡기압 · 호기압으로 미리 잰다 [[harrison-22: 307장 p.2275]].
- 오래된 저환기는 콩팥이 중탄산을 올려 보상한다 [[harrison-22: 307장 p.2274]]. 그래서 만성에서는 pH 가 거의 정상일 수 있다.

## 임상 판단으로 — 부하를 덜까, 힘을 보탤까
- 천식 발작은 기관지를 넓혀 **부하를 던다**. 의식이 맑고 PaCO2 가 낮으면 아직 환기를 해내는 중이다. 정상으로 올라오면 기계환기를 준비한다 [[harrison-22: 298장 p.2227]].
- 급성으로 나빠진 고탄산 COPD 는 비침습 양압환기로 **힘을 보탠다** [[harrison-22: 307장 p.2276]].
- 산소는 PaO2 를 올릴 뿐 이산화탄소를 내보내지 않는다. 산소를 주어 포화도가 좋아져도 환기는 따로 확인한다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 296장 p.2202~2206 · 298장 p.2227 · 307장 p.2273~2276)
