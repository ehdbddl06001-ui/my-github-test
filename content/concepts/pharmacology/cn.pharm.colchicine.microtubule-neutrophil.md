---
id: cn.pharm.colchicine.microtubule-neutrophil
type: concept
topic: Pharmacology
see_also: [Cardiology, Rheumatology]
date: 2026-11-30
updated: 2026-11-30
version: 1
outline: pharm.blood-inflammation   # 약리학 책 「혈액·염증·통풍 약물」
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: pharmacology
system: musculoskeletal
objective_kind: 기전
textbook_check: pending
confidence: medium
review_status: unreviewed
note_form: 2
title: "콜히친 — 호중구가 염증 자리로 못 가게 한다"
objective: "콜히친이 미세소관 형성을 막아 호중구의 이동 · 활성화를 줄이는 기전에서 통풍 발작 · 급성 심장막염 재발 예방 효과와 장 · 신장 · 약물 상호작용 독성이 나오는 이유를 설명한다"
condition: 콜히친(colchicine)의 작용 기전 · 제거 경로 · 독성
exams: [usmle, kmle]
summary:
  - "결론: 콜히친은 통증을 직접 줄이는 약이 아니라 호중구가 모여드는 염증 고리를 끊어 발작과 재발을 줄이는 약이다."
  - "시험 단서: 통풍 발작 초기 · 요산저하제 시작 때 예방 · 급성 심장막염 재발 예방, 설사가 첫 부작용."
  - "왜: 튜불린에 붙어 미세소관이 못 만들어지면 호중구가 이동 · 탈과립하지 못하고 결정 · 염증 신호에 덜 반응한다."
  - "P-당단백 · CYP3A4 로 빠지므로 신장 · 간 장애나 클래리스로마이신 같은 억제제와 함께면 쌓여 독성이 온다."
pitfalls:
  - contrast: "콜히친은 진통제?"
    point: "콜히친은 통증 경로가 아니라 호중구 동원을 막는다. 그래서 발작 초기에 일찍 써야 잘 듣고, 이미 모인 염증에는 소염제 · 스테로이드보다 느리다."
  - contrast: "요산을 낮추는 약?"
    point: "콜히친은 요산 농도를 바꾸지 않는다. 결정이 일으키는 염증만 줄이므로, 요산저하제를 시작할 때 결정이 녹아 떨어지며 생기는 발작을 막는 데 함께 쓴다."
tables:
  - id: colchicine-effects-from-mechanism
    title: "미세소관 차단 하나에서 나오는 효과와 독성"
    role: comparison
    span: column
    section: "소견으로 — 효과와 독성이 같은 뿌리에서"
    columns: ["어디서", "결과", "임상"]
    rows:
      - ["염증 자리의 호중구", "이동 · 탈과립 감소", "통풍 발작 · 심장막염 재발 감소"]
      - ["빠르게 나뉘는 장 상피", "분열 방해", "설사 · 구역(첫 부작용)"]
      - ["P-당단백 · CYP3A4 제거", "억제제 · 신장/간 장애 때 축적", "용량 감량 · 병용 주의"]
    note: "미세소관 · 튜불린 결합은 표준 약리학 서술 — 전공 교과서 미대조(textbook_check: pending). 호중구 · 제거 경로 · 임상 쓰임은 해리슨 22판으로 대조."
checks:
  - q: "콜히친이 호중구에 작용하는 기본 표적은?"
    a: "튜불린 — 미세소관 형성을 막는다."
    d: ["사이클로옥시제네이스", "잔틴 산화효소", "인터루킨-1 수용체"]
  - q: "통풍 환자가 클래리스로마이신을 함께 먹은 뒤 콜히친 독성이 왔다. 왜인가?"
    a: "콜히친을 빼는 P-당단백 · CYP3A4 를 억제해 콜히친이 쌓였다."
    d: ["콜히친의 장 흡수를 늘려서", "콜히친의 단백 결합을 떼어내서", "요산 배설을 막아 콜히친 효과가 커져서"]
  - q: "요산저하제를 시작할 때 콜히친을 함께 쓰는 이유는?"
    a: "요산이 빨리 내려가 녹아 떨어진 결정이 일으키는 발작을 막으려고."
    d: ["요산저하제의 흡수를 늘리려고", "요산 생성을 함께 줄이려고", "알로푸리놀 피부 반응을 막으려고"]
variants:
  - id: v1
    flip: false
    context: "같은 기전 — 약물 상호작용으로 쌓인 콜히친"
    stem: "A 68-year-old man with gout and chronic kidney disease (eGFR 38 mL/min/1.73 m²) takes colchicine 0.6 mg twice daily for flare prophylaxis after starting allopurinol. Five days after he begins clarithromycin for pneumonia, he develops profuse diarrhea, vomiting, and muscle weakness; his white cell count falls to 2,100/μL. Which of the following best explains this presentation?"
    choices: ["A. Allopurinol hypersensitivity syndrome", "B. Clostridioides difficile colitis from the antibiotic", "C. Reduced colchicine clearance through P-glycoprotein and CYP3A4 inhibition", "D. Rapid urate lowering causing a gout flare", "E. Clarithromycin-induced QT prolongation"]
    answer: "C"
    explanation: "Colchicine is cleared by P-glycoprotein and CYP3A4 in the liver, gut, and kidney; clarithromycin inhibits both, and chronic kidney disease further lowers clearance, so colchicine accumulates. Its microtubule block then hits rapidly dividing cells — gut epithelium (diarrhea, vomiting) and marrow (leukopenia) — and muscle. Allopurinol hypersensitivity presents with rash, fever, and organ injury; C. difficile does not explain leukopenia and weakness; a gout flare causes joint inflammation, not cytopenia."
    kind: application
figures_none: 약물 기전 목표 — 그림 판독이 시험 단서가 아니다
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 384: Gout and Other Crystal-Associated Arthropathies · Chapter 281: Pericardial Disease"
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 384장 p.2956–2962 · 281장 p.2080"
    checked_at: 2026-11-30
    checked: "본문 대조(드라이브 문서 H22_384 · H22_281) — 384장 p.2957 결정 탐식 호중구가 염증을 키우고 NLRP3 인플라마좀 · IL-1β · 호중구 호흡 폭발; p.2959 발작 초기 경구 콜히친(1.2 mg 후 1시간 뒤 0.6 mg 저용량이 고용량만큼 효과적이고 덜 해로움), P-당단백(MDR1) · CYP3A4 로 제거 — 신장 질환 · 클래리스로마이신 · 타크롤리무스 병용 때 감량; p.2960 요산저하제 시작 때 예방(0.6 mg 하루 1~2번), 빠른 요산 저하로 결정이 떨어져 나가 발작; 281장 p.2080 콜히친이 호중구에 농축되어 이동을 방해, 설사 등 위장관 부작용, 간 · 신장 기능 장애에 금기, 심장막염 재발 감소. 튜불린 결합 · 미세소관 형성 억제는 해리슨 본문에 적혀 있지 않아 대조하지 못했다"
    verified: text
---

## 정상 — 호중구는 미세소관으로 움직인다
- 결정이나 염증 신호가 생기면 자리 잡은 대식세포가 인플라마좀을 켜 IL-1β 를 내고, 그 신호에 끌려 호중구가 모여든다. 결정을 삼킨 호중구가 호흡 폭발과 효소를 내며 염증을 키운다 [[harrison-22: 384장 p.2957]].
- 호중구가 혈관 밖으로 나와 기어가고 과립을 내보내려면 세포골격인 미세소관이 계속 조립 · 분해되어야 한다(표준 약리 서술).

## 고장 — 미세소관이 못 만들어지면 호중구가 멈춘다
- 콜히친은 튜불린에 붙어 미세소관 조립을 막는다(표준 약리 서술). 호중구에 농축되어 그 이동을 방해한다 [[harrison-22: 281장 p.2080]].
- 결과는 「염증 자리로 오는 호중구가 줄어든다」 — 이미 쌓인 염증을 걷어 내기보다 새 염증이 커지는 것을 막는다. 그래서 통풍 발작은 초기에 쓸수록 잘 듣는다 [[harrison-22: 384장 p.2959]].
- 빨리 나뉘는 세포(장 상피)의 분열도 함께 방해해 설사 · 위장관 부작용이 먼저 온다 [[harrison-22: 281장 p.2080]].

## 소견으로 — 효과와 독성이 같은 뿌리에서
- 콜히친은 P-당단백(MDR1)과 CYP3A4 로 몸에서 빠진다 — 신장 질환이나 클래리스로마이신 · 타크롤리무스 같은 억제제와 함께면 쌓이므로 용량을 줄인다 [[harrison-22: 384장 p.2959]].
- 그래서 간 · 신장 기능 장애에서는 심장막염에 쓰지 않는다 [[harrison-22: 281장 p.2080]].
- 저용량(1.2 mg 후 1시간 뒤 0.6 mg)이 예전 고용량만큼 듣고 덜 해롭다 — 효과는 호중구 동원 차단에서 일찍 포화된다 [[harrison-22: 384장 p.2959]].

## 임상 판단으로 — 이 기전이 가르는 선택
- 통풍 발작: 첫 징후에 일찍 먹는다. 요산저하제를 시작할 때는 결정이 녹아 떨어지며 생기는 발작을 막으려고 함께 쓴다 [[harrison-22: 384장 p.2960]].
- 급성 심장막염: 소염제에 더해 3개월 쓰면 반응을 돕고 재발을 줄인다 [[harrison-22: 281장 p.2080]](→ 급성 심장막염 정리본).
- 쓰기 전에 신장 · 간 기능과 P-당단백 · CYP3A4 억제제 병용을 확인한다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 384장 p.2957~2960 · 281장 p.2080 — 튜불린 결합은 해리슨이 적지 않아 대조하지 못했다)
