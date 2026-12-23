---
id: cn.obgyn.chronic-hypertension-pregnancy.drug-choice
type: concept
topic: Obstetrics & Gynecology
see_also: [Cardiology]
date: 2026-12-23
updated: 2026-12-24
version: 1
outline: ob.medical-complications   # 산부인과 손 슬롯 「임신 중 내과 질환」 — 해리슨 22판 491장 · 288장으로 대조
roots_none: "태아 안전 기록과 지침의 목표 혈압으로 약을 고르는 판단이다. 해리슨 22판 491 · 288장은 사산 · 기형 위험만 적고 태아 쪽 기전을 서술하지 않아 뿌리로 대조할 근거가 없다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "만성고혈압 임신 — ARB 를 끊고 니페디핀 · 라베탈롤"
objective: "임신이 확인된 만성고혈압 환자에서 지금 먹는 혈압약의 유지 여부를 태아 위험으로 정하고, 바꿀 약과 치료를 시작하는 혈압 · 목표 혈압을 고른다"
objective_kind: 치료
condition: 임신 중 만성고혈압(chronic hypertension in pregnancy)
exams: [kmle, usmle]
summary:
  - "결론: 임신이 확인되면 ARB · ACE 억제제를 바로 끊고 서방형 니페디핀이나 라베탈롤로 바꾼다."
  - "시험 단서: 임신 20주 전부터 높은 혈압 + 로사르탄 · 에날라프릴 복용 중 + 단백뇨 없음(chronic hypertension)."
  - "왜: 레닌–안지오텐신계 차단제는 사산과 태아 기형 위험을 올린다. 혈압이 잘 잡혀도 유지할 수 없다."
  - "약물치료는 140/90 mmHg 이상에서 시작하고, 목표는 140/90 mmHg 미만이다."
  - "쓰지 않는 약: ACE 억제제 · ARB · 스피로노락톤 · 아테놀롤 · 니트로프루시드."
pitfalls:
  - contrast: "로사르탄 유지 — 잘 듣던 약인데?"
    point: "임신에서는 조절이 잘 되는지보다 태아에게 안전한지가 먼저다. ACE 억제제와 ARB 는 사산과 선천 기형 위험 때문에 임신 중 금기다 [[harrison-22: 491장 p.3899]]. 확인 즉시 끊고 안전한 약으로 잇는다."
    cites: ["harrison-22: 491장 p.3899"]
    covers: ["kmle-2026-2210:A"]
  - contrast: "ARB 를 ACE 억제제로 바꾸면?"
    point: "막는 자리만 다르고 같은 계통이라 금기도 같다 [[harrison-22: 491장 p.3899]]. 약을 바꾼 것이 아니다."
  - contrast: "독사조신 같은 다른 계열은?"
    point: "금기인지가 아니라 **임신에서 1차로 쓰는 약인지**를 묻는다. 해리슨이 임신 중 가장 흔히 쓰는 약으로 드는 것은 라베탈롤과 서방형 니페디핀이다 [[harrison-22: 491장 p.3899]]."
  - contrast: "임신 초기 고혈압 = 전자간증?"
    point: "전자간증은 임신 20주 이후에 생긴 고혈압에 단백뇨나 장기 이상이 있을 때다. 9주의 고혈압은 임신 전부터 있던 만성고혈압이다 [[harrison-22: 491장 p.3899]]."
tables:
  - id: drugs
    section: "선택 — 무엇으로 바꾸나"
    title: "임신 중 혈압약 — 쓰는 약과 끊는 약"
    role: treatment
    span: column
    columns: ["약", "임신 중", "덧붙일 점"]
    rows:
      - ["서방형 니페디핀", "쓴다(1차)", "천식이 있어도 고를 수 있다"]
      - ["라베탈롤", "쓴다(1차)", "베타차단 작용이 있어 천식이면 피한다"]
      - ["메틸도파", "쓸 수 있다", "임신 안전성 기록이 좋다 [[harrison-22: 288장 p.2145]]"]
      - ["ACE 억제제 · ARB", "금기 — 확인 즉시 중단", "임신을 계획할 때부터 피한다 [[harrison-22: 288장 p.2148]]"]
      - ["스피로노락톤 · 아테놀롤 · 니트로프루시드", "피한다 [[kr-ksh-hypertension-2026: p.12]]", "임신을 계획할 때 미리 바꾼다"]
    note: "1차 약의 근거: [[harrison-22: 491장 p.3899]] [[harrison-22: 288장 p.2138]]"
criteria:
  - id: start-target
    name: 치료 시작 · 목표 혈압
    kind: 치료 기준
    population: "만성고혈압 또는 임신고혈압이 있는 임신부"
    statement: "140/90 mmHg 이상에서 약물치료를 시작하고 140/90 mmHg 미만을 유지한다 [[kr-ksh-hypertension-2026: p.125]]. 해리슨의 목표도 <140/90 mmHg 다 [[harrison-22: 491장 p.3899]]"
    exceptions: "이완기 80 mmHg 미만으로 지나치게 낮추는 것은 권하지 않는다 [[kr-ksh-hypertension-2026: p.125]]"
    source: kr-ksh-hypertension-2026
    basis: current
    exams: [kmle, usmle]
  - id: severe
    name: 중증 고혈압
    kind: 중증도 기준
    population: "임신부"
    statement: "160/110 mmHg 이상이면 즉시 입원한다 [[kr-ksh-hypertension-2026: p.125]]. 제때 낮추면 뇌혈관 사고 위험이 준다 [[harrison-22: 491장 p.3899]]"
    exceptions: "전자간증의 중증 고혈압에는 라베탈롤 · 하이드랄라진 정주가 1차다 [[harrison-22: 491장 p.3899]]"
    source: kr-ksh-hypertension-2026
    basis: current
    exams: [kmle, usmle]
diagram:
  title: "임신 중 고혈압 — 약을 고르는 순서"
  nodes:
    - {id: start, kind: start, text: "임신부의 혈압이 140/90 mmHg 이상"}
    - {id: severe, kind: decision, text: "160/110 이상이거나 장기 이상?"}
    - {id: check, kind: info, text: "다시 재고 단백뇨 · 혈액검사 확인"}
    - {id: admit, kind: alert, text: "입원 · 정주 약 · 전자간증 평가"}
    - {id: onset, kind: decision, text: "임신 20주 전부터 높았나?"}
    - {id: gest, kind: end, text: "임신고혈압 · 전자간증으로 평가"}
    - {id: raas, kind: decision, text: "ACE 억제제나 ARB 를 먹나?"}
    - {id: switch, kind: end, text: "바로 끊고 니페디핀 · 라베탈롤로 교체"}
    - {id: startrx, kind: end, text: "안전한 약을 유지하거나 새로 시작"}
  edges:
    - {from: start, to: severe}
    - {from: severe, to: admit, label: "예"}
    - {from: severe, to: onset, label: "아니오"}
    - {from: severe, to: check, label: "모름"}
    - {from: check, to: admit, label: "해당"}
    - {from: check, to: onset, label: "해당 없음"}
    - {from: onset, to: raas, label: "예"}
    - {from: onset, to: gest, label: "20주 이후"}
    - {from: raas, to: switch, label: "예"}
    - {from: raas, to: startrx, label: "아니오"}
diagram_notes:
  - "혈압이 목표 안에 있어도 ACE 억제제 · ARB 는 끊는다 — 이 도식의 문턱과 상관없다."
  - "천식이 있으면 라베탈롤 대신 니페디핀을 고른다."
  - "만성고혈압에도 전자간증이 겹칠 수 있다. 첫 방문의 단백뇨 · 크레아티닌이 나중에 견줄 기준값이 된다 [[harrison-22: 491장 p.3899]]."
checks:
  - q: "로사르탄을 먹던 환자가 임신 7주로 확인됐다. 혈압은 128/80 이다. 약은?"
    a: "로사르탄을 바로 끊는다"
    d: ["조절이 잘 되므로 분만까지 유지한다", "임신 2분기가 되면 그때 끊는다", "용량만 절반으로 줄인다"]
  - q: "임신 중 만성고혈압의 약물 목표 혈압은?"
    a: "140/90 mmHg 미만"
    d: ["120/70 mmHg 미만", "160/110 mmHg 미만", "150/100 mmHg 미만"]
  - q: "임신 10주 고혈압을 전자간증이라 하지 않는 까닭은?"
    a: "전자간증은 임신 20주 이후에 생기는 병이라서"
    d: ["첫 임신에서만 진단할 수 있어서", "혈압이 160 을 넘어야만 진단해서", "부종이 없으면 진단하지 않아서"]
variants:
  - id: v1
    of: kmle-2026-2210
    flip: true
    changed: "로사르탄 복용 · 150/96 → 서방형 니페디핀 복용 · 126/78 ⇒ 니페디핀으로 교체에서 지금 약 유지로"
    context: "이미 안전한 약으로 조절되는 만성고혈압 임신부"
    stem: "35세 여자가 임신 10주에 첫 산전 진찰을 왔다. 4년 전 고혈압을 진단받았고, 임신을 준비하면서 반년 전부터 서방형 니페디핀만 먹고 있다. 두통이나 시야 이상은 없다. 천식이나 당뇨병은 없다. 혈압은 두 번 재어 126/78, 124/76 mmHg 이고 맥박 80회/분, 호흡 16회/분, 체온 36.7 ℃ 이다. 질초음파에서 태아 심장박동이 보인다. 소변 단백은 음성이고 혈청 크레아티닌 · 간효소 · 혈소판은 정상이다. 혈압 약 처치로 가장 적절한 것은?"
    choices: ["A. 니페디핀 유지", "B. 로사르탄으로 교체", "C. 에날라프릴로 교체", "D. 스피로노락톤 추가", "E. 아테놀롤로 교체"]
    answer: "A"
    explanation: "같은 임신 초기 만성고혈압이지만 이미 임신 중 1차 약으로 목표(140/90 mmHg 미만) 안에 있다. 약을 바꿀 이유가 없다. 로사르탄과 에날라프릴은 금기이고, 스피로노락톤과 아테놀롤은 임신에서 피하는 약이다."
    kind: application
  - id: v2
    of: kmle-2026-2210
    flip: false
    changed: "33세 · 로사르탄 · 9주 → 38세 · 페린도프릴 · 11주, 천식을 넣고 수치를 바꿈. 레닌–안지오텐신계 차단제 복용 + 140/90 이상은 그대로 ⇒ 답도 그대로 니페디핀"
    context: "천식이 있고 ACE 억제제를 먹던 임신부"
    stem: "38세 여자가 임신 11주에 산부인과에 왔다. 6년 전부터 고혈압으로 페린도프릴을 먹고 있고, 천식으로 흡입 스테로이드를 쓰며 지난달에도 쌕쌕거림이 있었다. 임신은 계획하지 않았고 약은 어제까지 먹었다. 혈압은 156/100, 154/98 mmHg, 맥박 86회/분, 호흡 18회/분, 체온 36.5 ℃ 이다. 폐 청진에서 천명은 없다. 소변 단백은 음성이고 혈청 크레아티닌 0.6 mg/dL, 혈소판 24만/mm³ 이다. 혈압 약 처치로 가장 적절한 것은?"
    choices: ["A. 페린도프릴 유지", "B. 발사르탄으로 교체", "C. 니페디핀으로 교체", "D. 스피로노락톤으로 교체", "E. 약 중단 후 20주에 재평가"]
    answer: "C"
    explanation: "약 이름과 주수가 바뀌어도 단서는 같다. 레닌–안지오텐신계 차단제를 먹던 만성고혈압 임신부이고 혈압이 140/90 mmHg 를 넘는다. 페린도프릴을 끊고 임신 중 1차 약으로 바꾼다. 천식이 있어 라베탈롤보다 니페디핀이 맞다. 발사르탄은 같은 이유로 금기이고, 약 없이 두면 전자간증과 조산 위험을 줄이지 못한다."
    kind: application
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 491: Medical Disorders During Pregnancy; Chapter 288: Hypertension"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 491장 p.3899 · 288장 p.2138, 2140, 2145, 2148"
    checked_at: 2026-12-23
    checked: "드라이브 22판 문서 H22_491 · H22_288 본문 대조 — 491장 p.3899 만성고혈압의 위험(겹친 전자간증, 태아 성장제한, 태반조기박리), ACE 억제제 · ARB 금기(사산 · 선천 기형), 라베탈롤 · 서방형 니페디핀이 가장 흔히 쓰는 약, 목표 <140/90 mmHg(전자간증 · 조산 감소), 전자간증의 20주 기준, ≥160/110 의 제때 치료가 뇌혈관 사고를 줄임, 라베탈롤 · 하이드랄라진 정주. 288장 p.2138 표(ACEI · ARB 를 쓰지 않음, 라베탈롤 · 니페디핀), p.2140 <130/80 목표가 <140/90 보다 나은 이득을 보이지 못함, p.2145 메틸도파의 임신 안전성, p.2148 임신을 계획하는 가임 여성에서 ACEI · ARB 회피. 천식에서 라베탈롤을 피하는 것은 표준 약리로 두었고 이 두 장에서 확인하지 않았다"
    verified: text
  - id: kr-ksh-hypertension-2026
    org: "대한고혈압학회"
    title: "2026 대한고혈압학회 고혈압 진료지침 (제6판)"
    kind: guideline
    year: 2026
    citation: "2026 고혈압 진료지침(제6판) p.12, 125 · 요약 Clin Hypertens 2026;32:e31"
    doi: "10.5646/ch.2026.32.e31"
    url: "https://doi.org/10.5646/ch.2026.32.e31"
    checked_at: 2026-12-23
    checked: "kr_vs_harrison diff.cardio.hypertension.pregnancy-target-same 의 원문 대조(p.125, p.12)에서 옮김 — 이 실행에서 PDF 를 다시 열지 않음"
    verified: citation
kr_diffs: [diff.cardio.hypertension.pregnancy-target-same]
figures_none: "복용 약과 혈압 수치로 고르는 치료 목표 — 영상 소견이 단서가 아니다"
---

## 판단 — 왜 약부터 바꾸나
- 이 환자에게는 할 일이 둘이다. 태아에게 해로운 약을 **끊는 것**, 그리고 높은 혈압을 **계속 치료하는 것**. 하나만 하는 보기는 답이 아니다.
- 만성고혈압 임신부는 겹친 전자간증, 태아 성장제한, 태반조기박리가 늘어난다. 혈압을 목표 안에 두면 전자간증과 조산이 준다 [[harrison-22: 491장 p.3899]].
- 9주라면 기관이 만들어지는 때다. 다음 방문까지 기다리지 않고 그날 바꾼다.

## 가르는 소견 — 언제부터 높았고 무엇이 함께 있나
- **임신 20주 전부터** 높으면 만성고혈압이다. 이 환자는 2년 전 진단이 있어 분명하다.
- 단백뇨, 혈소판 감소, 크레아티닌 · 간효소 상승이 없으면 겹친 전자간증의 증거가 없다. 다만 지금 값은 뒤에 견줄 **기준값**이다. 첫 방문의 정상이 나중의 전자간증을 막아 주지 않는다.

## 선택 — 무엇으로 바꾸나
- 서방형 니페디핀과 라베탈롤 가운데 환자의 동반 질환으로 고른다. 천식이면 니페디핀이다.
- 바꾼 뒤에는 혈압을 다시 재어 140/90 mmHg 미만인지 확인하고, 방문마다 단백뇨와 증상을 본다.
- 130/80 mmHg 미만까지 더 낮추어도 이득이 확인되지 않았다 [[harrison-22: 288장 p.2140]].

## 권고와 예외
- 임신을 계획하는 여성은 임신 전에 미리 바꾼다 [[harrison-22: 288장 p.2148]].
- 약의 용량과 수유 중 선택은 이 정리본에서 대조하지 않았다(검토 항목).

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 491장 p.3899 · 288장 p.2138~2148, 국내 지침과 목표 혈압 · 금기 약이 같다)
