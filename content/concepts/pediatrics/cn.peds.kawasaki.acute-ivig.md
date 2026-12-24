---
id: cn.peds.kawasaki.acute-ivig
type: concept
topic: Pediatrics
see_also: [Cardiology, Rheumatology]
date: 2026-09-23
updated: 2026-12-24
version: 4
outline: peds.cardiac            # 소아과 손 슬롯 「선천 심질환과 가와사키병」(해리슨 대조 대상 아님 — outline.py --harrison)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 2026-10-10 [restyle]
title: "가와사키병 급성기 — 면역글로불린이 중심, 아스피린은 보조"
objective: "발열과 주요 소견으로 진단한 급성기 가와사키병에서 관상동맥류를 막는 1차 치료가 면역글로불린 정주(2 g/kg 단회, 발열 10일 이내)와 아스피린 병용임을 고르고, 아스피린 단독, 스테로이드와 인플릭시맙, 항생제가 각각 어떤 자리(회복기 유지, 고위험 병용 또는 불응, 세균 감염)인지 가른다"
objective_kind: 치료
condition: 가와사키병(급성기)
exams: [kmle, usmle]
summary:
  - "결론: 진단된 급성기 가와사키병은 면역글로불린 2 g/kg 단회 정주 + 아스피린 — 발열 10일 이내가 원칙."
  - "시험 단서: 5세 미만 · 5일 이상 발열 · 결막충혈·입술 변화·손발 부종·발진·경부 림프절(Kawasaki disease → IVIG)."
  - "왜: 관상동맥류(치료 안 하면 약 25 %)를 약 4 %로 줄이는 것은 면역글로불린이다 — 아스피린은 항염·항혈소판 보조."
  - "아스피린 단독은 해열 뒤 회복기 유지, 스테로이드·인플릭시맙은 고위험 병용 또는 불응 치료, 항생제는 자리 없음."
  - "불응 = 투여 종료 36시간 뒤에도 발열. 10일이 지나도 열·염증 지표·관상동맥 이상이 있으면 준다."
criteria:
  - id: kd-ivig
    name: 급성기 1차 치료 — 면역글로불린 정주
    kind: 치료 기준
    population: "완전형 또는 불완전형 가와사키병, 발열 10일 이내"
    statement: "면역글로불린 2 g/kg 단회 정주(8–12시간)와 아스피린을 함께 준다 [[aha-kawasaki-2024: Initial Therapy]]. 발열 10일이 지났어도 열이나 염증 지표(ESR·CRP) 상승이 계속되거나 관상동맥 이상이 있으면 준다 [[?aha-kawasaki-2017]]"
    exceptions: "10일이 지나 열이 내렸고 염증 지표가 정상이며 관상동맥이 정상이면 면역글로불린의 이득이 없다"
    source: aha-kawasaki-2024
    basis: current
    exams: [kmle, usmle]
  - id: kd-aspirin
    name: 아스피린의 용량과 기간
    kind: 치료 권고
    population: "면역글로불린을 받는 가와사키병"
    statement: "급성기 중등도(30–50 mg/kg/일) 또는 고용량(80–100 mg/kg/일)으로 시작해 해열 48–72시간 뒤 저용량 3–5 mg/kg/일로 바꾸고, 관상동맥 이상이 없으면 발병 6–8주까지 준다 [[aha-kawasaki-2024: Initial Therapy]]"
    exceptions: "관상동맥류가 남으면 저용량 아스피린을 계속한다. 중간 동맥류는 클로피도그렐을, 거대 동맥류는 항응고(와파린·저분자량 헤파린·직접 경구 항응고제)를 더한다 [[aha-kawasaki-2024: Table 2]]. 급성 인플루엔자나 G6PD 결핍이면 다른 항혈소판제를 쓴다 [[aha-kawasaki-2024: Table 3]]. 인플루엔자·수두 노출 시 라이증후군 위험을 고려한다 [[?aha-kawasaki-2017]]"
    source: aha-kawasaki-2024
    basis: current
    exams: [kmle, usmle]
  - id: kd-resistance
    name: 면역글로불린 불응과 구제 치료
    kind: 치료 권고
    population: "면역글로불린 투여 종료 뒤 36시간 이상 발열이 지속되거나 재발한 환자"
    statement: "항염증 치료를 하나 더한다 — 인플릭시맙(10 mg/kg), 스테로이드(프레드니솔론·메틸프레드니솔론), 또는 2차 면역글로불린 2 g/kg [[aha-kawasaki-2024: Table 3]]. 무엇을 먼저 쓰는지는 나라마다 다르다(「시험 쟁점」 Z1)"
    exceptions: "고위험군(진단 시 관상동맥 z ≥ 2.5 또는 6개월 미만)은 불응을 기다리지 않고 처음부터 면역글로불린에 스테로이드나 인플릭시맙을 더하는 것을 고려한다 — 단독 대체가 아니라 추가다 [[aha-kawasaki-2024: High-Risk Patients]]"
    source: aha-kawasaki-2024
    basis: current
    exams: [kmle, usmle]
  - id: kd-zscore
    name: 관상동맥 z-score 분류
    kind: 중증도
    population: "가와사키병의 심초음파"
    statement: "z < 2 이상 없음 · 2 ≤ z < 2.5 확장만 · 2.5 ≤ z < 5 작은 동맥류 · 5 ≤ z < 10(지름 8 mm 미만) 중간 동맥류 · z ≥ 10 또는 ≥ 8 mm 큰(거대) 동맥류 [[aha-kawasaki-2024: Table 1]]"
    exceptions: "z-score 는 체표면적 보정값이라 기준 자료에 따라 조금씩 다르다"
    source: aha-kawasaki-2024
    basis: current
    exams: [kmle, usmle]
change_log:
  - {date: 2026-12-24, type: guideline_update, section: "선택 — 약마다 자리와 재평가", source: "AHA 2024 (PMID 39534969)", before: "이전 정리(AHA 2017 바탕) — 인플릭시맙은 불응 구제만, 고위험은 영아·관상동맥 확장에 스테로이드 병용", after: "AHA 2024 — 고위험(진단 시 z ≥ 2.5 또는 6개월 미만)은 처음부터 스테로이드나 인플릭시맙 병용을 고려하고, 불응에는 표 3에서 이 약들을 2차 면역글로불린보다 앞 단계에 둔다", summary: "가와사키병 성명이 2024년에 갱신되었다. 급성기 1차가 면역글로불린 2 g/kg + 아스피린인 것은 그대로다. 주요 소견이 4개 이상이면 발열 4일째에도 진단한다."}
sources:
  - id: aha-kawasaki-2024
    org: "American Heart Association"
    title: "Update on Diagnosis and Management of Kawasaki Disease: A Scientific Statement From the American Heart Association"
    kind: guideline
    year: 2024
    citation: "Jone PN, Tremoulet A, Choueiter N, et al. Circulation 2024;150(23):e481-e500"
    doi: "10.1161/CIR.0000000000001295"
    pmid: "39534969"
    url: "https://www.ahajournals.org/doi/10.1161/CIR.0000000000001295"
    checked_at: 2026-12-24
    checked: "ahajournals 본문에서 진단(완전형·불완전형 Fig 1), 심초음파(Table 1·Fig 2), 1차 치료, 불응 정의와 치료, 고위험 강화 치료(Table 3), 위험 단계별 항혈전제와 추적(Table 2)을 읽음. 정정 2건(PMID 39993041 — Table 2 항응고 칸, PMID 40163561 — Fig 1 글머리표)도 반영"
    verified: text
  - id: kidcare-2021
    org: "KIDCARE Multicenter Study Group"
    title: "Infliximab versus second intravenous immunoglobulin for treatment of resistant Kawasaki disease in the USA (KIDCARE): a randomised, multicentre comparative effectiveness trial"
    kind: trial
    year: 2021
    citation: "Burns JC, Roberts SC, Tremoulet AH, et al. Lancet Child Adolesc Health 2021;5(12):852-861"
    doi: "10.1016/S2352-4642(21)00270-4"
    pmid: "34715057"
    url: "https://doi.org/10.1016/S2352-4642(21)00270-4"
    checked_at: 2026-12-24
    checked: "초록만 읽음 — 24시간 안 해열 40/52(77 %) 대 25/49(51 %), 발열·입원 기간, 추가 치료, 혈색소 감소, 관상동맥 결과. 정정(PMID 34942092)은 읽지 않음"
    verified: abstract
  - id: kr-kd-survey-2025
    org: "Korean Kawasaki Disease Society 전국 조사 자료(Cheon EJ, Kim GB, Park S)"
    title: "Predictive modeling of consecutive intravenous immunoglobulin treatment resistance in Kawasaki disease: A nationwide study"
    kind: other
    year: 2025
    citation: "Cheon EJ, Kim GB, Park S. Sci Rep 2025;15(1):903"
    doi: "10.1038/s41598-025-85394-4"
    pmid: "39762543"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11704342/"
    checked_at: 2026-12-24
    checked: "PMC 본문에서 국내 진단·치료 방식(Methods), 불응 정의, 2차 면역글로불린이 가장 흔한 2차 치료라는 서술(Introduction·Discussion)을 읽음. 진료 권고문이 아니라 전국 조사 분석이다"
    verified: text
  - id: aha-kawasaki-2017
    org: "American Heart Association"
    title: "Diagnosis, Treatment, and Long-Term Management of Kawasaki Disease: A Scientific Statement for Health Professionals From the American Heart Association"
    kind: guideline
    year: 2017
    citation: "McCrindle BW, Rowley AH, Newburger JW, et al. Circulation 2017;135(17):e927-e999"
    doi: "10.1161/CIR.0000000000000484"
    pmid: "28356445"
    url: "https://doi.org/10.1161/CIR.0000000000000484"
    checked_at: 2026-12-24
    checked: "초록만 읽음(본문은 유료) — 치료하지 않으면 관상동맥류 약 25 %, 첫 면역글로불린 불응 약 10–20 %. 10일 이후 투여, 라이증후군, 치료 뒤 약 4 %, 혈관 병리는 본문을 보지 못했다"
    verified: abstract
  - id: nelson-22
    org: "Elsevier"
    title: "Nelson Textbook of Pediatrics, 22nd ed. — Kawasaki Disease"
    kind: textbook
    year: 2024
    citation: "Kliegman RM, St Geme JW, et al (eds). Nelson Textbook of Pediatrics 22e — 가와사키병 장(장·쪽 미확인)"
    checked_at: 2026-09-23
    checked: "서지만(원문 미대조 — 원 문항이 출처로 적은 교과서). 장·쪽을 확인하지 못했다"
    verified: citation
tables:
  - id: kd-drug-roles
    title: "가와사키병에 쓰는 약 — 각자의 자리"
    role: treatment
    span: full
    section: "선택 — 약마다 자리와 재평가"
    columns: ["약", "겨냥", "언제·누구에게", "한계"]
    rows:
      - ["면역글로불린 2 g/kg 단회 정주", "혈관 염증 — 관상동맥류 예방", "진단된 모든 급성기 환자, 발열 10일 이내 [[aha-kawasaki-2024: Initial Therapy]]", "10–20 %는 불응 [[aha-kawasaki-2017: 초록]], 투여 뒤 생백신 11개월 연기"]
      - ["아스피린(급성기 중등도~고용량 → 저용량)", "항염 → 항혈소판", "면역글로불린과 병용, 해열 뒤 저용량으로 발병 6–8주까지 [[aha-kawasaki-2024: Initial Therapy]]", "단독으로 관상동맥류를 줄이지 못함"]
      - ["스테로이드", "면역글로불린으로 부족한 염증", "고위험군의 1차 병용 고려, 또는 불응 뒤 [[aha-kawasaki-2024: Table 3]]", "단독 1차 치료가 아니다"]
      - ["인플릭시맙(항 TNF)", "TNF 매개 염증", "고위험군의 1차 병용 고려, 또는 불응 뒤 [[aha-kawasaki-2024: Table 3]]", "단독 1차 치료가 아니다"]
    note: "첫 줄이 「모든 환자 · 지금」이다. 아스피린은 늘 함께 가지만 혼자 가지 않는다."
  - id: kd-distractor-map
    title: "보기의 원래 자리"
    role: comparison
    span: column
    section: "판단 — 왜 면역글로불린이 먼저인가"
    columns: ["보기", "원래 자리", "급성기 1차가 아닌 이유"]
    rows:
      - ["저용량 아스피린 단독", "해열 뒤 회복기 유지", "관상동맥류 예방 효과가 없다"]
      - ["경구 스테로이드 단독", "고위험 병용·불응 치료", "면역글로불린을 대신하지 않는다"]
      - ["인플릭시맙 단독", "고위험 병용·불응 치료", "면역글로불린을 대신하지 않는다"]
      - ["항생제", "세균 감염(성홍열·경부 림프절염)", "원인이 세균이 아니다"]
pitfalls:
  - contrast: "아스피린 단독 vs 면역글로불린 + 아스피린 — 「가와사키병 약 = 아스피린」"
    point: "아스피린은 가와사키병 치료에 실제로 들어가지만 급성기 항염·이후 항혈소판 보조제일 뿐 관상동맥류 발생을 줄이는 약이 아니다. 관상동맥류를 약 25 %에서 4 % 안팎으로 낮춘 것은 발열 10일 이내의 면역글로불린 2 g/kg 이다 [[?aha-kawasaki-2017]]. 그래서 급성기 답은 「면역글로불린(+ 아스피린)」이고, 「아스피린 단독」은 면역글로불린을 뺀 불완전한 치료다."
    exception: "면역글로불린 치료 뒤 열이 내린 회복기에는 저용량 아스피린 단독 유지가 맞다 — 같은 약이라도 시기가 답을 가른다."
    covers: ["kmle-2026-0962:B"]
  - contrast: "스테로이드 병용 vs 스테로이드 단독 — 「염증이 심하니 스테로이드」"
    point: "진단 시 관상동맥 z ≥ 2.5 이거나 6개월 미만이면 관상동맥류 위험이 높아 면역글로불린에 스테로이드(또는 인플릭시맙)를 더하는 것을 고려한다. 더하는 것이지 대신하는 것이 아니다 [[aha-kawasaki-2024: High-Risk Patients]]."
    exception: "면역글로불린 불응(투여 종료 36시간 뒤에도 발열)이면 스테로이드가 다음 치료의 하나가 된다."
  - contrast: "10일이 지났으면 면역글로불린 불필요? — 「치료 창이 닫혔다」"
    point: "10일 이내가 가장 효과적이지만, 그 뒤라도 열이나 염증 지표 상승이 계속되거나 관상동맥 이상이 있으면 면역글로불린을 준다 [[?aha-kawasaki-2017]]."
    exception: "10일이 지났고 해열·염증 지표 정상·관상동맥 정상이면 주지 않는다."
diagram:
  title: "가와사키병 급성기 — 무엇을, 언제"
  nodes:
    - {id: start, kind: start, text: "까닭 없는 발열 4–5일째 + 가와사키병 주요 소견"}
    - {id: dx, kind: decision, text: "주요 소견이 4개 이상인가?"}
    - {id: info, kind: info, text: "소견 2–3개 — 염증 지표·보조 검사·심초음파"}
    - {id: timing, kind: decision, text: "발열 10일 이내, 또는 염증 지속?"}
    - {id: ivig, kind: step, text: "면역글로불린 2 g/kg + 아스피린(고위험은 강화 고려)"}
    - {id: observe, kind: end, text: "면역글로불린 이득 없음 — 저용량 아스피린·추적"}
    - {id: fever, kind: decision, text: "투여 종료 36시간 뒤에도 열?"}
    - {id: rescue, kind: end, text: "불응 — 인플릭시맙·스테로이드·2차 면역글로불린"}
    - {id: low, kind: end, text: "해열 — 저용량 아스피린 · 심초음파 추적"}
  edges:
    - {from: start, to: dx}
    - {from: dx, to: timing, label: "4개 이상(완전형)"}
    - {from: dx, to: info, label: "2–3개"}
    - {from: info, to: timing, label: "불완전형 기준 충족"}
    - {from: timing, to: ivig, label: "그렇다"}
    - {from: timing, to: observe, label: "10일 후·모두 정상"}
    - {from: ivig, to: fever}
    - {from: fever, to: rescue, label: "그렇다"}
    - {from: fever, to: low, label: "아니다"}
diagram_notes:
  - "불완전형 판단의 보조 검사 — 알부민·나이에 비한 빈혈·ALT·혈소판·백혈구·소변 백혈구(본문 「가르는 소견」)."
  - "「염증 지속」 = 발열, 염증 지표(CRP·ESR) 상승, 관상동맥 이상 가운데 하나 — 10일이 지나 셋 모두 없을 때만 면역글로불린의 이득이 없다."
  - "강화 치료 — 고위험(진단 시 z ≥ 2.5 또는 6개월 미만)은 처음부터 면역글로불린에 스테로이드나 인플릭시맙을 더하는 것을 고려한다. 대신이 아니라 추가다 [[aha-kawasaki-2024: High-Risk Patients]]."
  - "해열 뒤 아스피린은 3–5 mg/kg/일로 낮추고, 심초음파는 진단 시와 퇴원 1–2주 뒤에 본다. 영상이 불충분했거나 염증 지표가 비정상이면 4–6주에도 본다 [[aha-kawasaki-2024: Echocardiography]]."
  - "좌전하행지나 우관상동맥 z ≥ 2.5 이면 그것만으로 심초음파 양성이다 — 불완전형으로 판단하고 치료한다 [[aha-kawasaki-2024: Fig 1]]."
  - "면역글로불린을 맞은 뒤에는 홍역·수두 같은 생백신을 11개월 미룬다 [[aha-kawasaki-2024: Initial Therapy]]."
  - "아스피린을 먹는 동안 인플루엔자·수두에 걸리면 라이증후군 위험이 있어 인플루엔자 예방접종(불활성화)을 챙긴다 [[?aha-kawasaki-2017]]."
  - "관상동맥류가 남으면 크기(z-score)에 따라 항혈소판제 추가·항응고·장기 추적으로 넘어간다 — 이 정리본 밖이다."
checks:
  - q: "가와사키병 급성기에 관상동맥류를 줄이는 1차 치료는?"
    a: "면역글로불린 2 g/kg 단회 정주(발열 10일 이내) — 아스피린과 병용."
  - q: "저용량 아스피린 단독이 맞는 때는?"
    a: "면역글로불린 뒤 해열된 회복기에 관상동맥 이상이 없음을 확인할 때까지(대개 발병 6–8주까지) 항혈소판 목적으로."
  - q: "면역글로불린 불응의 정의와 대응은?"
    a: "투여 종료 36시간 뒤에도 발열(또는 재발). 2차 면역글로불린·스테로이드·인플릭시맙."
  - q: "발열 12일째라도 면역글로불린을 주는 경우는?"
    a: "열이 계속되거나 염증 지표가 높거나 관상동맥 이상이 있을 때."
variants:
  - id: v1
    of: kmle-2026-0962
    flip: true
    changed: "「발열 6일째, 아직 치료 전」을 「3일 전 면역글로불린 2 g/kg 과 고용량 아스피린을 받았고 투여 다음 날부터 72시간째 열이 없음, CRP 하락」으로 바꿈 → 남은 결정이 회복기 유지이므로 답이 「면역글로불린 정주」에서 「저용량 아스피린」으로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 면역글로불린 뒤 해열된 회복기"
    stem: "4세 여아가 가와사키병(발열 6일, 결막충혈, 딸기혀, 손발 부종, 다형 발진)으로 입원해 3일 전 면역글로불린 2 g/kg 정주와 고용량 아스피린을 시작했다. 면역글로불린을 다 맞은 다음 날 열이 내린 뒤 72시간째 발열이 없고 잘 먹는다. CRP 는 입원 시 11.2 mg/dL 에서 2.1 mg/dL 로 떨어졌고 혈소판은 520,000/µL 이다. 오늘 심초음파에서 관상동맥 z-score 는 1.6 이다. 이후 약물 치료로 가장 적절한 것은?"
    choices: ["A. 면역글로불린 2 g/kg 재투여", "B. 저용량 아스피린 유지", "C. 인플릭시맙 정주", "D. 프레드니솔론 경구", "E. 모든 약 중단"]
    answer: "B"
    explanation: "면역글로불린 뒤 해열이 48–72시간 이어졌으므로 불응이 아니다 — 2차 면역글로불린·인플릭시맙·스테로이드의 자리가 없다. 이제 아스피린을 항혈소판 용량(3–5 mg/kg/일)으로 낮추어 관상동맥 이상이 없으면 발병 6–8주까지 유지한다 [[aha-kawasaki-2024: Initial Therapy]]. 원래 문항은 치료 전 급성기라 면역글로불린이 먼저였다. 혈소판 증가는 아급성기의 예상 소견이라 치료를 바꾸지 않으며, 지금 모든 약을 끊으면 혈전 예방이 빠진다."
    kind: application
  - id: v2
    of: kmle-2026-0962
    flip: false
    changed: "나이·성별(20개월 여아), 내원 경위(소아과 의원 의뢰), 소견 제시 순서와 검사 이름을 바꾸고 「5일 이상 발열·주요 소견 5개·발열 10일 이내·치료 전」은 그대로 → 답은 여전히 면역글로불린 정주"
    context: "겉모습만 바꾸고 답은 같은 변형 — 의원에서 의뢰된 영아기 여아"
    stem: "20개월 여아가 7일째 열이 나 동네 소아과 의원에서 해열제와 세팔로스포린을 받았으나 호전이 없어 의뢰되었다. 체온 39.5 ℃. 몸통과 사타구니에 모양이 제각각인 붉은 발진이 있고 손발 등이 단단하게 부었으며 손바닥이 붉다. 왼쪽 목에 1.8 cm 림프절이 만져진다. 입술은 붉고 갈라져 피가 나며, 양쪽 눈 흰자가 충혈되었으나 눈곱은 없다. 백혈구 17,200/µL, 알부민 3.0 g/dL, CRP 12.4 mg/dL, 소변 백혈구 12/HPF(배양 음성)이고 심초음파에서 관상동맥 z-score 는 1.8 이다. 가장 적절한 치료는?"
    choices: ["A. 세팔로스포린 정주로 변경", "B. 저용량 아스피린 단독", "C. 면역글로불린 정주", "D. 메틸프레드니솔론 펄스 단독", "E. 인플릭시맙 정주"]
    answer: "C"
    explanation: "5일 이상 발열에 주요 소견 5개(다형 발진, 손발 부종·홍반, 편측 경부 림프절, 입술 변화, 비화농성 결막충혈)를 갖춘 완전형 가와사키병이고 발열 7일째로 치료 창 안에 있다. 나이·성별·의뢰 경위·제시 순서가 달라도 결정 단서는 같으므로 면역글로불린 2 g/kg 단회 정주와 아스피린이 답이다 [[aha-kawasaki-2024: Initial Therapy]]. 관상동맥이 아직 정상이어도 치료는 같다 — 면역글로불린은 동맥류가 생기기 전에 막는 치료다. 항생제는 원인이 세균이 아니고, 아스피린·스테로이드·인플릭시맙은 어느 것도 단독으로 면역글로불린을 대신하지 못한다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13243305_figure1.jpg
  kind: ultrasound
  at: 가르는 소견 — 진단·불완전형·심장
  shows: 가와사키병 — 좌전하행지의 거대 관상동맥류(심초음파)
  look_for:
  - 관상동맥이 풍선처럼 늘어난 거대 동맥류
  - 동맥류 안의 에코(혈전 — 저자 설명)
  label: 「Giant left anterior descending coronary artery aneurysm with intraluminal thrombus.」 — Delayed diagnosis of incomplete Kawasaki disease in a 3-month-old infant leading to giant coronary aneurysms
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: Delayed diagnosis of incomplete Kawasaki disease in a 3-month-old infant leading to giant coronary aneurysms. Oxford Medical Case Reports
  doi: 10.1093/omcr/omag086
  credit: 'Delayed diagnosis of incomplete Kawasaki disease in a 3-month-old infant leading to giant coronary aneurysms. Oxf Med Case Reports. 2026 Jun 8;2026(6):omag086. doi: 10.1093/omcr/omag086 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13243305/
  asset: PMC-PMC13243305_Figure1
  privacy_check: 심초음파 — 식별 문자 없음
---

## 판단 — 왜 면역글로불린이 먼저인가
- 관상동맥류를 막는 치료는 **면역글로불린 2 g/kg 단회 정주**다 — 발열 10일 이내에 주면 관상동맥류 위험이 뚜렷이 낮다 [[aha-kawasaki-2024: Diagnosis]]. 치료하지 않으면 약 25 %, 치료하면 4 % 안팎이다 [[?aha-kawasaki-2017]].
- 면역글로불린은 동맥류가 「생기면」이 아니라 **진단되면** 준다 — 관상동맥이 아직 정상이어도 같다.
- 아스피린은 늘 함께 쓰지만 급성기 항염·이후 항혈소판 보조제다. 급성기 용량을 높여도 관상동맥 결과는 나아지지 않는 듯하다 [[aha-kawasaki-2024: Initial Therapy]].
- 다른 보기는 시기·대상이 다르다(아래 표) — 같은 약이라도 **시기**가 답을 가른다.

## 기전 — 혈관벽 염증에서 관상동맥류로
가와사키병은 주로 5세 미만에 오는 원인 미상의 급성 자기제한성 전신 혈관염으로, 중간 크기 근육형 동맥 — 특히 관상동맥 — 을 침범한다 [[?aha-kawasaki-2017]]. 정상 관상동맥 벽은 내막·중막(평활근·탄력섬유)·외막으로 혈압을 버틴다. 감염 같은 계기에 대한 과도한 면역 반응이 혈관벽으로 번져 호중구 침윤으로 시작하는 괴사성 동맥염이 중막의 탄력층을 무너뜨리고, 지지를 잃은 벽이 늘어나 동맥류가 되며, 이어지는 염증과 내막 증식이 협착을 만든다 [[?aha-kawasaki-2017]]. 벽 손상은 **염증이 지속되는 동안 쌓이므로** 발열이 이어지는 초기에 염증을 빨리 끄는 것이 동맥류를 막는 길이다. 아스피린은 손상된 내피 위 혈전을 막지만 벽 손상 자체는 막지 못한다.

## 가르는 소견 — 진단·불완전형·심장
- **발열**: 전신 염증의 표지 — 치료하지 않으면 1–3주. 발열 일수가 치료 창(10일)을 재는 시계다.
- **주요 소견 5개**(혈관염이 작은 혈관까지 번져 생김): 비화농성 결막충혈(눈곱 없음), 입술 홍조·균열·딸기혀, 손발 홍반·부종(회복기 손발가락 끝 막 모양 탈피), 다형 발진, 편측 경부 림프절(≥ 1.5 cm) [[?aha-kawasaki-2017]]. 5일 이상 발열 + 4개 이상이면 완전형이다(4일째 진단은 「시험 쟁점」 Z2).
- **불완전형**: 소견이 2–3개이거나 영아가 까닭 없이 7일 이상 열이 나면, CRP ≥ 3.0 mg/dL 또는 ESR ≥ 40 mm/h 에 보조 검사(알부민 ≤ 3.0 g/dL, 나이에 비한 빈혈, ALT 상승, 혈소판 ≥ 450,000/µL, 백혈구 ≥ 15,000/µL, 소변 백혈구 ≥ 10/HPF) 3개 이상 또는 심초음파 양성이면 치료한다 [[aha-kawasaki-2024: Fig 1]].
- **검사의 시기**: 급성기 CRP·ESR↑, 백혈구 증가, 정구성 빈혈, 저알부민·저나트륨, 간효소 상승, 무균 농뇨. 혈소판은 2주째 전후로 크게 는다 — 아급성기 소견이라 치료를 바꾸지 않는다.
- **심장**: 진단 시 심초음파 필수 — 관상동맥 z-score, 심실 기능·심낭액, 판막 역류. 정상이면 퇴원 1–2주 뒤 다시 보고, z ≥ 2.5 면 입원 중 주 2회 이상 본다 [[aha-kawasaki-2024: Echocardiography]].
- **감별**: 성홍열(인두 배양·ASO, 항생제 반응)·세균성 경부 림프절염, 아데노바이러스(화농성 결막염·삼출성 인두염), 독성 쇼크 증후군, 스티븐스-존슨, 소아 특발성 관절염 전신형, 홍역, 코로나19 뒤 소아 다기관 염증 증후군(MIS-C) [[aha-kawasaki-2024: Diagnosis]] — 항생제에 반응 없는 5일 이상 발열과 점막 변화는 가와사키병을 먼저 떠올린다 [[?nelson-22]].

## 선택 — 약마다 자리와 재평가
- **아스피린 용량**: 해열 48–72시간 뒤 3–5 mg/kg/일로 낮추고, 관상동맥이 정상이면 발병 6–8주까지 준다 [[aha-kawasaki-2024: Initial Therapy]].
- **고위험의 1차 강화**: 진단 시 관상동맥 z ≥ 2.5 또는 6개월 미만 — 면역글로불린에 스테로이드나 인플릭시맙을 더하는 것을 고려한다 [[aha-kawasaki-2024: High-Risk Patients]].
- **재평가**: 투여 종료 36시간 뒤에도 열이 나거나 다시 나면 불응(약 10–20 % [[aha-kawasaki-2017: 초록]])이다 — 인플릭시맙, 스테로이드, 2차 면역글로불린 2 g/kg 가운데 고른다 [[aha-kawasaki-2024: Table 3]]. 순서는 「시험 쟁점」 Z1. 해열 뒤에는 CRP 하락과 심초음파로 본다.

## 권고와 예외
- 10일이 지났어도 열·염증 지표 상승·관상동맥 이상이 있으면 면역글로불린을 준다. 해열·지표 정상·관상동맥 정상이면 주지 않는다.
- 면역글로불린 뒤 생백신은 11개월 미룬다 [[aha-kawasaki-2024: Initial Therapy]]. 아스피린 복용 중 인플루엔자·수두는 라이증후군 위험 [[?aha-kawasaki-2017]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 불응이면 무엇을 먼저 더하나** — 시험 기준: 국내에서 가장 흔한 2차 치료는 면역글로불린 2 g/kg 재투여다. 그래도 열이 나면 메틸프레드니솔론 펄스나 인플릭시맙을 쓴다 [[kr-kd-survey-2025: Methods]] / 다른 기준: AHA 2024 는 스테로이드·인플릭시맙·에타너셉트를 불응의 강화 치료로 앞에 두고, 2차 면역글로불린은 난치의 추가 치료로 나눈다 [[aha-kawasaki-2024: Table 3]] / 왜 다른가: 미국 시험에서 인플릭시맙이 재투여보다 24시간 안 해열이 많고(77 % 대 51 %) 빈혈이 적었다. 관상동맥 결과는 차이를 보이지 않았다 [[kidcare-2021: 초록]] / 시험에서는: KMLE 는 2차 면역글로불린을 먼저 떠올린다 · USMLE 는 인플릭시맙이나 스테로이드 추가도 맞는 답이 된다.
- **Z2 새 근거 · 발열 며칠째에 진단하나** — 시험 기준: 5일 이상 발열 + 주요 소견 4개 이상 [[?aha-kawasaki-2017]] / 다른 기준: AHA 2024 는 4개 이상이면 발열 4일째에도 완전형으로 진단한다 [[aha-kawasaki-2024: Diagnosis]] / 왜 다른가: 관상동맥이 늘어나기 전에 치료하려는 것이다 / 시험에서는: KMLE · USMLE 모두 4일째라도 4개 이상이면 「더 지켜본다」는 답이 아니다.

## (심화) 왜 「10일」인가
관상동맥은 급성기 초기부터 늘어나기 시작해 대개 발병 2–3주째 가장 커지고, 일부는 6주까지 커진다 [[aha-kawasaki-2024: Long-Term Management]]. 벽 손상은 염증이 지속되는 동안 누적되므로, 면역글로불린은 동맥류가 **보이기 전**에 염증을 끄는 치료이고, 초기 시험도 발열 10일 이내 환자에서 이득을 보였다 [[?aha-kawasaki-2017]]. 그래서 「관상동맥이 아직 정상이니 기다린다」는 틀린 논리이고, 반대로 10일이 지났어도 염증이 살아 있으면 손상이 계속 쌓이는 중이므로 준다. 「10일」은 달력이 아니라 **진행 중인 염증**의 대리 지표로 읽는다.
