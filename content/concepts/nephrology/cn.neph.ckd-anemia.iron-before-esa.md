---
id: cn.neph.ckd-anemia.iron-before-esa
type: concept
topic: Nephrology
see_also: [Hematology]
date: 2026-11-21
updated: 2026-12-24
version: 2
outline: h311           # 기본틀 슬롯(content/outline/subjects.yaml) — 해리슨 22판 322장
confidence: high
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "만성콩팥병 빈혈 — 철을 채운 뒤 조혈자극제"
objective: "만성콩팥병 빈혈에서 철 결핍이 겹치면 조혈자극제보다 철 보충을 먼저 하고, 경구 철 불내성·투석이면 정맥 철분제를 고른다"
objective_kind: 다음 처치
condition: 만성콩팥병 빈혈(anemia of chronic kidney disease)과 철 결핍
exams: [kmle, usmle]
summary:
  - "결론: CKD 빈혈에 철 결핍(TSAT·페리틴 낮음)이 겹치면 철이 먼저 — 경구 불내성·투석이면 정맥 철분제."
  - "시험 단서: CKD 3~4기 + 소구성 빈혈 + 트랜스페린 포화도(TSAT) 낮음·페리틴 낮음 + 경구 철 부작용·중단."
  - "왜: 조혈자극제(ESA)는 골수가 쓸 철이 있어야 듣는다 — 철 없이 시작하면 반응이 없고 용량만 늘어난다."
  - "철 보충 대상(KDIGO 2026) — 투석 전: 페리틴 <100·TSAT <40 % 또는 페리틴 100–299·TSAT <25 %. 혈액투석: TSAT ≤30 %·페리틴 ≤500."
  - "조혈자극제: 철·다른 원인 교정 뒤 Hb < 10 g/dL 에서 개별 판단, 유지 < 11.5, 13 g/dL 초과 목표 금지."
pitfalls:
  - contrast: "조혈자극제 vs 철 보충 — 「CKD 빈혈 = 에리스로포이에틴 결핍」이니 바로 조혈자극제?"
    point: "원인의 기둥은 에리스로포이에틴 결핍이지만 조혈자극제는 골수 철이 충분해야 반응한다. TSAT·페리틴이 낮으면 철 보충이 먼저이고, 철을 채운 뒤에도 Hb 가 낮으면 그때 조혈자극제를 개별 판단한다."
    exception: "철 보충 기준에 들지 않고 B12·엽산·출혈·염증을 걸렀는데 Hb < 10 g/dL 이면 조혈자극제가 다음 처치다."
    cites: ["harrison-22: 322장 p.2393", "erbp-2026: PP 3.1.2 해설"]
    covers: ["kmle-2026-1114:B"]
  - contrast: "농축적혈구 수혈 — Hb 8 대 숫자만으로?"
    point: "혈역학이 안정된 만성 빈혈에서 수혈은 가능한 한 피한다 — 감염·철 과부하·동종감작(allosensitization) 위험이 있고, 이식 후보에서는 특히 피한다. 만성 빈혈의 수혈은 Hb 수치가 아니라 빈혈 증상으로 정한다."
    exception: "급성 출혈·불안정 관상동맥질환처럼 빨리 올려야 할 때, 조혈자극제가 듣지 않거나 위험이 더 클 때(악성종양·뇌졸중 병력)는 수혈 쪽이다."
    cites: ["harrison-22: 322장 p.2393", "kdigo-2012: 권고 4.1.1–4.2(p.287)"]
    covers: ["kmle-2026-1114:C"]
  - contrast: "비타민B12 근육주사 — 적혈구 생성 보조 인자니까?"
    point: "B12·엽산은 부족할 때만 보충한다(KDIGO 2012 는 첫 검사에 넣었고, 2026 판은 첫 검사에서 뺐다). B12 가 정상이고 빈혈이 소구성이면 거대적혈모구빈혈이 아니므로 주사할 근거가 없다."
    cites: ["harrison-22: 322장 p.2393", "kdigo-2012: 권고 1.3(p.283)", "erbp-2026: 빈혈 첫 평가 해설"]
    covers: ["kmle-2026-1114:D"]
  - contrast: "안드로겐 — 조혈을 돕는 보조 요법?"
    point: "KDIGO 는 조혈자극제의 보조로 안드로겐을 쓰지 말 것을 권고한다(1B). 비타민C·E·L-카르니틴 같은 보조제도 권하지 않는다."
    cites: ["kdigo-2012: 권고 3.16.1–3.16.2(p.286)"]
    covers: ["kmle-2026-1114:E"]
  - contrast: "경구 철을 못 먹었다 = 철 보충은 포기?"
    point: "경구 철의 위장 불내성·흡수 불량은 정맥 철분제로 바꾸는 이유다 — 철 보충 자체를 건너뛰고 조혈자극제로 가는 이유가 아니다."
    cites: ["harrison-22: 322장 p.2393", "erbp-2026: PP 2.7 해설"]
tables:
  - id: ckd-anemia-causes
    section: "가르는 소견 — 철 지표와 다른 원인"
    title: "CKD 빈혈 — 조혈자극제 전에 거를 원인"
    role: differential
    span: column
    columns: ["원인", "가르는 소견", "처치 쪽"]
    rows:
      - ["철 결핍(흡수 저하·위장관 실혈)", "TSAT·페리틴 낮음, 소구성 쪽", "철 보충 — 경구 또는 정맥"]
      - ["에리스로포이에틴 결핍 단독", "정구성·정색소, 철 지표 충분", "조혈자극제"]
      - ["B12·엽산 결핍", "B12·엽산 낮음, 대구성 쪽", "해당 비타민 보충"]
      - ["출혈·용혈", "잠혈·흑색변, 망상적혈구", "출혈원 찾기"]
      - ["염증·감염", "CRP 상승 — 페리틴 해석 주의", "원인 치료, 감염 중 정맥 철 보류"]
      - ["부갑상샘항진·투석 부족·악성종양", "조혈자극제 저반응의 원인", "원인 교정"]
    note: "harrison-22: 322장 p.2392–2393(표 322-5·조혈자극제 저반응 원인) · kdigo-2012: 권고 1.3·2.4·3.1(p.283–284)"
  - id: ckd-anemia-treatment
    section: "선택 — 철 경로와 조혈자극제 시작 시점"
    title: "철 보충 경로와 조혈자극제 — 상황별"
    role: treatment
    span: column
    columns: ["상황", "처치", "주의"]
    rows:
      - ["비투석·복막투석, 경구 철을 견딘다", "경구 철 1–3개월, 듣지 않으면 정맥으로 [[erbp-2026: PP 2.7 해설]]", "해리슨은 비투석·복막투석에서 경구 먼저 [[harrison-22: 322장 p.2393]]"]
      - ["경구 불내성·흡수 불량·경구 무반응", "정맥 철분제 [[harrison-22: 322장 p.2393]]", "첫 투여 뒤 60분 관찰 [[kdigo-2012: 권고 2.3(p.284)]]"]
      - ["혈액투석", "정맥 철분제를 먼저, 미리 꾸준히 [[erbp-2026: 권고 2.2 · PP 2.1 해설]]", "페리틴 ≥ 700 또는 TSAT ≥ 40 % 면 보류 [[erbp-2026: PP 2.2 해설]]"]
      - ["활동성 전신 감염", "철 치료를 잠시 멈춘다 [[erbp-2026: PP 2.8 해설]]", "정맥 철은 세균 감염 감수성을 높일 수 있다 [[harrison-22: 322장 p.2393]]"]
      - ["철 충분·원인 교정 뒤 Hb < 10 g/dL(비투석)", "증상·수혈 위험·약 위험으로 조혈자극제 개별 판단 [[erbp-2026: 권고 3.2.2 해설]]", "Hb ≥ 10 이면 대개 시작하지 않는다 [[kdigo-2012: 권고 3.4.1(p.285)]]"]
      - ["투석(5D)", "Hb 9.0–10.0 g/dL 이하에서 조혈자극제 시작 [[erbp-2026: 권고 3.2.1 해설]]", "9.0 아래로 떨어지지 않게"]
criteria:
  - id: kdigo-iron-trial
    name: 철 보충 시작 기준(KDIGO 2026, 성인)
    kind: 치료 기준
    population: "빈혈이 있는 성인 CKD — 비투석·복막투석과 혈액투석을 나눈다"
    statement: "비투석·복막투석은 페리틴 < 100 ng/mL 이고 TSAT < 40 %, 또는 페리틴 100–299 이고 TSAT < 25 % 면 철을 시작한다(경구 또는 정맥). 혈액투석은 TSAT ≤ 30 % 이고 페리틴 ≤ 500 이면 정맥 철을 시작한다"
    exceptions: "페리틴 ≥ 700 또는 TSAT ≥ 40 % 면 일상 철을 보류하고, 전신 감염 중에는 잠시 멈춘다. 2012 판은 모든 성인 CKD 에 TSAT ≤ 30 %·페리틴 ≤ 500 을 썼다"
    source: kdigo-2026
    locator: "권고 2.1–2.3 · PP 2.2 · 2.8(erbp-2026 표 1)"
    basis: current
    exams: [kmle, usmle]
  - id: kdigo-esa-start
    name: 조혈자극제 시작(KDIGO 2026, 성인)
    kind: 치료 기준
    population: "철 결핍·염증 등 교정 가능한 원인을 먼저 교정한 성인 CKD"
    statement: "비투석은 빈혈 증상·Hb 를 올리는 이득·수혈과 약의 위험으로 개별 판단한다(대개 Hb < 10 g/dL). 투석(5D)은 Hb 9.0–10.0 g/dL 이하에서 시작한다. HIF-PH 억제제보다 조혈자극제가 먼저다"
    exceptions: "활동성 악성종양·뇌졸중 병력·악성종양 병력은 매우 신중히"
    source: kdigo-2026
    locator: "권고 3.1.1 · 3.2.1 · 3.2.2(erbp-2026 해설)"
    basis: current
    exams: [kmle, usmle]
  - id: hb-target
    name: 조혈자극제 중 혈색소 목표
    kind: 치료 기준
    population: "조혈자극제를 쓰는 성인 CKD"
    statement: "해리슨은 Hb 100–115 g/L(10–11.5 g/dL)을 목표로 한다. KDIGO 2026 은 유지 Hb 를 11.5 g/dL 미만으로 두고(1D), 2012 판은 13 g/dL 초과를 의도적으로 노리지 말라고 했다(1A)"
    exceptions: "정상화가 이득이라는 근거가 없고 뇌졸중(2형 당뇨)·혈전색전증 위험 신호가 있다"
    source: harrison-22
    locator: "322장 p.2393 · erbp-2026 유지 목표 해설 · kdigo-2012 권고 3.6(p.285)"
    basis: current
    exams: [kmle, usmle]
change_log:
  - {date: 2026-12-24, type: guideline_update, section: "선택 — 철 경로와 조혈자극제 시작 시점", source: "KDIGO 빈혈 2026 (PMID 41485812)", before: "성인 CKD 모두 TSAT ≤ 30 %·페리틴 ≤ 500 이면 철 시도", after: "투석 전은 페리틴 < 100·TSAT < 40 % 또는 페리틴 100–299·TSAT < 25 %, 혈액투석은 TSAT ≤ 30 %·페리틴 ≤ 500. 페리틴 ≥ 700 또는 TSAT ≥ 40 % 면 보류", summary: "철 보충 기준이 투석 전과 혈액투석으로 갈라졌다. 철이 조혈자극제보다 먼저인 것은 그대로다."}
  - {date: 2026-12-24, type: guideline_update, section: "시험 쟁점 — 충돌·맥락·새 근거", source: "KDIGO 빈혈 2026 (PMID 41485812)", before: "HIF-PH 억제제는 새 약군으로 소개만", after: "조혈자극제가 HIF-PH 억제제보다 먼저(2D)", summary: "HIF-PH 억제제는 조혈자극제 다음 자리다."}
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 322: Chronic Kidney Disease"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 322장 p.2385–2397(빈혈 p.2392–2393, 표 322-5)"
    checked_at: 2026-11-21
    checked: "본문 대조(PC, 드라이브 원본 PDF 322장 p.2392–2393) — p.2392 정구성·정색소 빈혈이 3기부터, 4기에 거의 전부 · 주원인 에리스로포이에틴 생산 부족+적혈구 수명 단축; p.2393 표 322-5 원인(상대적 EPO 결핍·적혈구 생존 감소·출혈 경향·흡수 저하와 위장관 실혈로 인한 철 결핍·부갑상샘항진/골수섬유화·만성 염증·엽산/B12 결핍·혈색소병증·동반질환) · 조혈자극제가 정기 수혈을 없애 감염·철 과부하·동종항체 감작을 줄임 · 조혈자극제 전에 골수 철 저장이 충분해야 하고 철 수요가 TSAT(즉시 쓸 철)·페리틴(저장 철)을 넘는다 · 비투석·복막투석은 경구 철 먼저, 위장 불내성·흡수 불량이면 정맥 철(세균 감염 감수성 증가 주의) · B12·엽산 공급 확보 · 저반응 원인(염증·투석 부족·심한 부갑상샘항진·만성 실혈/용혈·감염·악성종양) · HIF-PH 억제제는 내인성 EPO 와 위장관 철 흡수를 늘리는 새 약군, 조혈자극제와 효과 비슷, 심혈관·망막혈관·종양 혈관 안전성 미정 · 조혈자극제 RCT 에서 심혈관 이득 없음, 2형 당뇨 뇌졸중·혈전색전증·신기능 악화 신호 · 목표 Hb 100–115 g/L. TSAT·페리틴 수치 기준과 조혈자극제 시작 Hb·안드로겐은 해리슨 이 장에 없다"
    verified: text
  - id: kdigo-2012
    org: "KDIGO (Kidney Disease: Improving Global Outcomes) Anemia Work Group"
    title: "KDIGO Clinical Practice Guideline for Anemia in Chronic Kidney Disease"
    kind: guideline
    year: 2012
    citation: "Kidney Int Suppl 2012;2(4) — Summary of Recommendation Statements p.283–287"
    doi: "10.1038/kisup.2012.41"
    url: "https://kdigo.org/wp-content/uploads/2016/10/KDIGO-2012-Anemia-Guideline-English.pdf"
    checked_at: 2026-11-21
    checked: "권고 요약 본문 대조(kdigo.org PDF, 학술지 p.283–287) — 1.3 첫 평가(CBC·망상적혈구·페리틴·TSAT·B12·엽산) · 2.1.2/2.1.3 성인 TSAT ≤ 30 %·페리틴 ≤ 500 ng/mL 이면 정맥 철 시도(비투석은 경구 1–3개월 대안) · 2.1.4 비투석 경로 선택 근거(결핍 정도·정맥 접근·이전 경구 반응·부작용·순응·비용) · 2.1.6 소아 TSAT ≤ 20 %·페리틴 ≤ 100 · 2.3 첫 정맥 철 뒤 60분 관찰 · 2.4 활동성 전신 감염 중 정맥 철 금지 · 3.1 조혈자극제 전 철 결핍·염증 등 교정 · 3.3 악성종양·뇌졸중 신중 · 3.4.1–3.4.3 시작 Hb · 3.5.1 11.5 초과 유지 지양 · 3.6 13 초과 금지(1A) · 3.16.1 안드로겐 보조 사용 금지(1B) · 3.16.2 비타민C·D·E·엽산·L-카르니틴·펜톡시필린 보조 지양 · 4.1.1–4.2 수혈 회피·이식 후보 감작·증상 기준·급성 적응. 각 장의 근거 서술(rationale)은 읽지 않았다. PMID 는 찾지 못해 DOI(권고 요약 절)만 둔다"
    verified: text
  - id: kdigo-2026
    org: "KDIGO (Kidney Disease: Improving Global Outcomes) Anemia Work Group"
    title: "KDIGO 2026 Clinical Practice Guideline for the Management of Anemia in Chronic Kidney Disease (CKD)"
    kind: guideline
    year: 2026
    citation: "Kidney Int 2026;109(1S):S1-S99"
    doi: "10.1016/j.kint.2025.06.006"
    pmid: "41485812"
    checked_at: 2026-12-24
    checked: "서지만 확인(초록 없음). 권고 번호·수치는 ERBP 해설(erbp-2026)의 표 1 과 본문에서 옮겼다"
    verified: citation
  - id: erbp-2026
    org: "European Renal Best Practice (ERBP)"
    title: "KDIGO 2026 Clinical Practice Guideline for Anemia in Chronic Kidney Disease (CKD): a commentary from the European Renal Best Practice (ERBP)"
    kind: review
    year: 2026
    citation: "Del Vecchio L, et al. Nephrol Dial Transplant 2026 (정정문 PMID 42765289)"
    doi: "10.1093/ndt/gfag014"
    pmid: "41604211"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13423824/"
    checked_at: 2026-12-24
    checked: "PMC13423824 전문 대조 — 표 1(KDIGO 2012·ERBP 2013·KDIGO 2026 철 기준 비교), 권고 2.1–2.3·3.1.1·3.2.1–3.2.2, 실무 요점 2.1·2.2·2.7·2.8·3.1.2, 유지 Hb < 11.5(1D), 첫 검사에서 B12·엽산 제외. 수혈·안드로겐·첫 정맥 철 뒤 관찰 시간은 이 해설에 없어 2012 판 문구를 남겼다"
    verified: text
diagram:
  title: "CKD 빈혈 — 철 먼저, 그다음 조혈자극제"
  nodes:
    - {id: start, kind: start, text: "CKD 빈혈 — 남 Hb < 13, 여 < 12 g/dL"}
    - {id: cause, kind: decision, text: "B12·엽산 결핍·출혈 같은 원인?"}
    - {id: fix, kind: alert, text: "그 원인부터 교정 — 보충·출혈원 찾기"}
    - {id: iron, kind: decision, text: "철 부족(TSAT·페리틴 낮음)?"}
    - {id: ironinfo, kind: info, text: "TSAT·페리틴을 잰다 — CRP·감염도 함께"}
    - {id: route, kind: decision, text: "비투석이고 경구 철을 견디나?"}
    - {id: oral, kind: step, text: "경구 철 시도"}
    - {id: iv, kind: step, text: "정맥 철분제"}
    - {id: esa, kind: decision, text: "철 충분한데도 Hb < 10 g/dL?"}
    - {id: esastart, kind: end, text: "조혈자극제 개별 판단 — 13 초과 목표 금지"}
    - {id: watch, kind: end, text: "조혈자극제 보류 — Hb·철 지표 추적"}
  edges:
    - {from: start, to: cause}
    - {from: cause, to: fix, label: "있음"}
    - {from: cause, to: iron, label: "없음"}
    - {from: iron, to: route, label: "부족"}
    - {from: iron, to: esa, label: "충분"}
    - {from: iron, to: ironinfo, label: "미측정"}
    - {from: ironinfo, to: route, label: "부족하면"}
    - {from: ironinfo, to: esa, label: "충분하면"}
    - {from: route, to: oral, label: "예"}
    - {from: route, to: iv, label: "불내성·투석"}
    - {from: oral, to: esa}
    - {from: iv, to: esa}
    - {from: esa, to: esastart, label: "예"}
    - {from: esa, to: watch, label: "아니오"}
diagram_notes:
  - "철 보충 대상 — 비투석·복막투석: 페리틴 < 100·TSAT < 40 %, 또는 페리틴 100–299·TSAT < 25 %. 혈액투석: TSAT ≤ 30 %·페리틴 ≤ 500."
  - "활동성 전신 감염이 있으면 정맥 철은 미룬다. 첫 정맥 철 투여 뒤 60분은 과민반응을 관찰한다."
  - "경구 철 무반응·위장 불내성·흡수 불량도 정맥 철로 바꾸는 이유다 — 비투석이라도 같다."
  - "비투석 Hb < 10 은 하강 속도·증상·수혈 위험으로 개별 판단한다. 투석은 Hb 9.0–10.0 이하에서 시작한다."
  - "조혈자극제 중 Hb 는 10–11.5 g/dL 로 두고 13 을 넘기지 않는다 — 정상화는 뇌졸중·혈전 위험만 늘린다."
  - "급성 출혈·혈역학 불안정이면 이 흐름 밖 — 수혈로 먼저 안정시킨다."
checks:
  - q: "CKD 빈혈에서 조혈자극제보다 철 보충이 먼저인 이유는?"
    a: "조혈자극제가 늘린 적혈구 생산에는 철이 필요하다 — 골수 철이 부족하면 반응이 없거나 고용량이 필요해 위험만 커진다."
  - q: "비투석 CKD 에서 경구 대신 정맥 철분제를 고르는 상황은?"
    a: "경구 철의 위장 불내성·흡수 불량·경구 무반응, 빨리 채워야 할 때. 혈액투석 환자는 처음부터 정맥 철."
  - q: "투석 전 성인 CKD 에서 철 보충을 시작하는 페리틴·TSAT 기준(KDIGO 2026)은?"
    a: "페리틴 < 100 ng/mL 이고 TSAT < 40 %, 또는 페리틴 100–299 이고 TSAT < 25 %. 혈액투석은 TSAT ≤ 30 % 이고 페리틴 ≤ 500."
  - q: "조혈자극제 치료 중 혈색소 목표와 상한은?"
    a: "10–11.5 g/dL. 13 g/dL 초과를 노리지 않는다(뇌졸중·혈전색전증 위험)."
figures_none: 철 지표·혈색소 수치로 처치를 고르는 문제 — 영상 소견이 시험 단서가 아니다
---

## 판단 — 왜 정맥 철분제가 먼저인가
- CKD 빈혈의 기둥은 에리스로포이에틴(erythropoietin, EPO) 결핍이지만, **조혈자극제(erythropoiesis-stimulating agent, ESA) 전에 골수 철이 충분해야 한다** [[harrison-22: 322장 p.2393]]. KDIGO 도 철 결핍·염증 같은 교정 가능한 원인을 조혈자극제 전에 다루라고 한다 [[erbp-2026: PP 3.1.2 해설]].
- 트랜스페린 포화도(transferrin saturation, TSAT)·페리틴(ferritin)이 낮으면 철 보충 대상이다(수치는 「철 보충 시작 기준」) [[erbp-2026: 표 1 · 권고 2.3 해설]].
- 비투석이면 경구 철을 먼저 시도할 수 있으나, **위장 불내성·흡수 불량이면 정맥 철분제**로 간다 [[harrison-22: 322장 p.2393]].
- 철을 채운 뒤 다시 재서 Hb 가 여전히 낮을 때 조혈자극제를 판단한다. 안정된 만성 빈혈의 수혈은 피한다 [[kdigo-2012: 권고 4.1.1(p.287)]].

## 기전 — 에리스로포이에틴 결핍에 철 결핍이 겹친다
정상에서는 콩팥 세뇨관 주위 세포가 산소 부족을 감지해 EPO 를 내고, EPO 가 골수 적혈구 전구세포를 늘린다. 콩팥이 망가지면 EPO 생산이 모자라고 적혈구 수명도 짧아져 **정구성·정색소 빈혈**이 3기부터 나타나 4기에는 거의 모두에게 생긴다 [[harrison-22: 322장 p.2392]].
- 철은 흡수 저하와 위장관 실혈로 쉽게 모자란다 [[harrison-22: 322장 p.2393]]. 조혈자극제로 생산을 밀면 골수의 철 수요가 바로 쓸 수 있는 철(TSAT)과 저장 철(페리틴)을 넘는다 — 철 없이는 반응이 없다 [[harrison-22: 322장 p.2393]].
- 그래서 CKD 빈혈인데 **소구성**(평균적혈구용적 낮음)이면 EPO 결핍만으로는 설명되지 않는다 — 철 결핍이 겹친 신호다.
- 빈혈은 조직 산소 전달을 줄이고 심박출량을 늘려 심실 비대·확장을 부르고, 피로·운동 능력 저하·협심증·심부전으로 나타난다 [[harrison-22: 322장 p.2393]].

## 가르는 소견 — 철 지표와 다른 원인
첫 검사는 혈구 지수·망상적혈구·페리틴·TSAT 이고, 설명이 안 되면 B12·엽산을 잰다 [[erbp-2026: 빈혈 첫 평가 해설]]. 표의 원인을 거른 뒤에야 EPO 결핍 단독으로 본다.
- 페리틴은 염증이 있으면 저장 철보다 높게 나올 수 있다 — CRP 가 정상이어야 낮은 페리틴을 그대로 철 결핍으로 읽는다. 반대로 페리틴이 「정상 범위」라도 CKD 의 철 보충 기준에는 들 수 있다.
- 잠혈 음성·내시경 정상은 위장관 실혈 가능성을 낮출 뿐, 철 결핍 자체를 부정하지 않는다.

## 선택 — 철 경로와 조혈자극제 시작 시점
경로는 결핍 정도·정맥 접근·이전 경구 반응과 부작용·순응·비용으로 고른다 [[kdigo-2012: 권고 2.1.4(p.284)]]. 이후 철 투여는 Hb 반응·실혈·TSAT·페리틴 추이로 조절하고 [[kdigo-2012: 권고 2.1.5(p.284)]], 페리틴 ≥ 700 ng/mL 또는 TSAT ≥ 40 % 면 보류한다 [[erbp-2026: PP 2.2 해설]].
- 조혈자극제 중 목표는 Hb 10–11.5 g/dL 이다 — 정상화는 이득이 증명되지 않았고 2형 당뇨 환자의 뇌졸중·혈전색전증 위험 신호가 있다 [[harrison-22: 322장 p.2393]].

## 권고와 예외
- 전신 감염 중에는 철 치료를 잠시 멈춘다 [[erbp-2026: PP 2.8 해설]]. 첫 정맥 철 뒤 60분 관찰하고 소생 준비를 갖춘다 [[kdigo-2012: 권고 2.3(p.284)]].
- 활동성 악성종양·뇌졸중 병력에는 조혈자극제를 매우 신중히 쓴다 [[kdigo-2012: 권고 3.3(p.285)]].
- 수혈은 급성 출혈·불안정 관상동맥질환·빠른 수술 전 교정, 조혈자극제가 듣지 않거나 위험이 클 때에 둔다. 이식 후보는 동종감작 때문에 특히 피한다 [[kdigo-2012: 권고 4.1.2–4.2(p.287)]].
- 안드로겐은 조혈자극제의 보조로 쓰지 않는다 [[kdigo-2012: 권고 3.16.1(p.286)]].
- 철이 충분한데도 조혈자극제에 반응하지 않으면 염증·투석 부족·심한 부갑상샘항진·만성 실혈·용혈·감염·악성종양을 찾는다 [[harrison-22: 322장 p.2393]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 비투석 CKD 의 첫 철 경로** — 시험 기준: 비투석·복막투석은 경구 철을 먼저 시도하고, 불내성·흡수 불량이면 정맥 철 [[harrison-22: 322장 p.2393]] / 다른 기준: KDIGO 2026 은 비투석에서 경구와 정맥을 나란히 두고 이전 반응·부작용·선호로 고르게 하며, 혈액투석만 정맥을 먼저 둔다 [[erbp-2026: 권고 2.2 · 2.3 해설]] / 왜 다른가: 경구의 편의·비용과 정맥의 빠른 효과를 저울질하는 무게가 다르다 / 시험에서는: KMLE · USMLE 모두 경구 불내성·실패·혈액투석이면 정맥 철. 경구를 시도한 적 없는 비투석 환자면 경구 철이 무난한 답이다.
- **Z2 맥락 · 철 보충 기준 수치** — 시험 기준: 2026 판은 투석 전과 혈액투석의 기준이 다르다(「철 보충 시작 기준」) [[erbp-2026: 표 1]] / 다른 기준: 2012 판은 모든 성인에 TSAT ≤ 30 %·페리틴 ≤ 500 [[kdigo-2012: 권고 2.1.2(p.283)]], 소아는 TSAT ≤ 20 %·페리틴 ≤ 100 [[kdigo-2012: 권고 2.1.6(p.283)]] / 왜 다른가: 새 연구를 반영해 투석 여부로 나누었다. 해리슨 22판은 수치가 없다 / 시험에서는: 옛 해설은 2012 수치나 「≤ 20 %·≤ 100」을 쓴다 — 이 문항처럼 모든 기준에 드는 값이면 답은 같다.
- **Z3 새 근거 · HIF-PH 억제제** — 시험 기준: 철 교정 → 조혈자극제 [[harrison-22: 322장 p.2393]] / 다른 기준: 해리슨 22판은 HIF-프롤릴수산화효소 억제제(HIF-PH inhibitor)를 내인성 EPO 와 위장관 철 흡수를 함께 늘리는 새 약군으로 소개하고, 조혈자극제와 효과는 비슷하나 심혈관·망막혈관·종양 혈관 안전성이 미정이라고 적는다 [[harrison-22: 322장 p.2393]]. KDIGO 2026 은 조혈자극제를 이 약보다 먼저 두고, 철 등 교정할 원인을 다룬 뒤 쓰게 한다 [[erbp-2026: 권고 3.1.1 · PP 3.1.2 해설]] / 왜 다른가: 2012 지침 이후 나온 약이다 / 시험에서는: KMLE · USMLE 모두 철 결핍이 보이면 철 보충이 먼저라는 답은 바뀌지 않는다.
