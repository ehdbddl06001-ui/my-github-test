---
id: cn.pulm.pulmonary-embolism.intermediate-high-risk-management
type: concept
topic: Cardiology
see_also: [Pulmonology, Emergency Medicine]
date: 2026-09-23
updated: 2026-12-24
version: 7
outline: h279            # 기본틀 슬롯(content/outline/subjects.yaml) — 해리슨 21판 279장 Deep-Venous Thrombosis and Pulmonary Thromboembolism(순환기내과 책)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "중간-고위험 폐색전증 — 항응고·감시가 먼저, 혈전용해는 붕괴 때"
objective: "혈압이 유지되는 급성 폐색전증을 우심실 기능·트로포닌으로 위험 분류하고, 중간-고위험군에서 치료 용량 항응고 + 집중 감시를 고르며 혈전용해·필터·색전제거로 넘어갈 조건을 가른다"
objective_kind: 다음 처치
condition: 급성 폐색전증(중간-고위험, 혈역학 안정)
exams: [kmle, usmle]
summary:
  - "결론: 혈압이 유지되면 우심실 기능장애·트로포닌 상승이 있어도 치료 용량 항응고 + 집중 감시, 무너지면 구제 혈전용해."
  - "시험 단서: 확진 폐색전증 + 혈압 유지·정상 젖산 + 우심실/좌심실 비↑·트로포닌↑ = 중간-고위험(intermediate-high risk)."
  - "왜: 우심실 부담·트로포닌은 악화 위험의 표지일 뿐 — 일차 혈전용해의 출혈(주요 약 10 %, 두개내 2–3 %)이 이득을 상쇄한다."
  - "위험 분류는 혈압이 먼저: 고위험(대량) 5–10 %, 중간 위험(아대량) 20–25 %, 저위험 65–75 %."
  - "하대정맥 필터는 항응고를 못 할 활동성 출혈 때만(항응고 중 재발은 저분자량 헤파린 전환·증량이 먼저) — 혈전이 크다는 이유로 넣지 않는다."
criteria:
  - id: pe-class-harrison
    name: 폐색전증 분류(해리슨)
    kind: 위험 분류
    population: "확진된 급성 폐색전증"
    statement: "대량(고위험): 전신 저혈압 + 폐혈관의 절반 이상을 침범하는 광범위 혈전(5–10 %). 아대량(중간 위험): 전신 혈압은 정상이지만 우심실 기능장애(20–25 %) — 우심부전과 트로포닌 등 심근 표지자 상승이 함께 있으면 임상 악화 위험이 높다. 저위험(65–75 %): 예후가 매우 좋다 [[harrison-21: 279장 p.2094]]"
    exceptions: "해리슨은 중간 위험을 다시 「중간-고위험·중간-저위험」으로 나누지 않는다 — 그 세분은 ESC 기준이다(아래 행)"
    source: harrison-21
    locator: "279장 p.2094 Classification of Pulmonary Embolism"
    basis: current
    exams: [kmle, usmle]
  - id: pe-class-esc
    name: 폐색전증 위험 분류(ESC 2019)
    kind: 위험 분류
    population: "확진된 급성 폐색전증"
    statement: "고위험: 심정지·폐쇄성 쇼크·지속 저혈압(수축기 < 90 mmHg 15분 이상 또는 승압제 필요). 중간-고위험: 혈압 유지 + 영상(심초음파·CT)의 우심실 기능장애 + 트로포닌 상승 둘 다. 중간-저위험: 둘 중 하나 이하(임상 점수 PESI III 이상 또는 sPESI ≥ 1). 저위험: sPESI 0, 우심실·트로포닌 정상"
    exceptions: "권고표 번호·쪽은 원문 미대조 — 루틴 컨테이너에서 학술지 접근 차단"
    source: esc-pe-2019
    locator: "위험 분류 표(원문 미대조)"
    basis: current
    exams: [kmle, usmle]
  - id: pe-class-aha-2026
    name: 폐색전증 임상 범주(AHA/ACC 2026)
    kind: 위험 분류
    population: "확진된 급성 폐색전증"
    statement: "A: 무증상(우연히 발견). B: 증상은 있으나 임상 점수가 낮음. C: 임상 점수가 높음(PESI > 85 또는 sPESI ≥ 1) — C1 우심실·표지자 모두 정상, C2 둘 중 하나만 이상, C3 둘 다 이상(중간-고위험에 해당). D: 심폐부전 직전 — D1 일과성 저혈압, D2 혈압은 정상이나 저관류(젖산 > 2 mmol/L, 소변 감소, 의식 변화 등). E: 심폐부전 — E1 지속·재발 저혈압과 심인성 쇼크, E2 불응성 쇼크·심정지 [[aha-pe-2026: 3.2절 Figure 2]]"
    exceptions: "저산소증·빈호흡이 두드러지면 R 을 덧붙인다(예: C3R). 다시 평가하며 범주를 옮긴다"
    source: aha-pe-2026
    locator: "3.2절 Table 5 · Figure 2"
    basis: current
    exams: [usmle]
  - id: pe-ihr-tx-esc
    name: 중간-고위험 처치(ESC 2019)
    kind: 치료 기준
    population: "혈압이 유지되는 중간-고위험 폐색전증"
    statement: "치료 용량 항응고로 시작하고(대개 저분자량 헤파린·폰다파리눅스, 재관류 가능성이 크면 미분획 헤파린) 감시한다. 일차 전신 혈전용해는 일상적으로 권고하지 않는다. 감시 중 혈역학이 무너지면 구제 혈전용해, 금기·실패면 수술적 색전제거 또는 카테터 치료"
    exceptions: "권고 등급·문구는 원문 미대조. 헤파린 선택의 지침 차이는 시험 쟁점 Z5"
    source: esc-pe-2019
    locator: "급성기 치료 권고(원문 미대조)"
    basis: current
    exams: [kmle, usmle]
  - id: pe-tx-aha-2026
    name: 범주별 재관류 적응(AHA/ACC 2026)
    kind: 치료 기준
    population: "확진된 급성 폐색전증"
    statement: "전신 혈전용해: E 는 합당(2a), D 는 고려할 수 있음(2b), C3 는 이득이 불확실(2b), A–C2 는 해롭다(3). 카테터 혈전용해·기계적 혈전제거: E1 합당(2a), D 고려(2b), C2–C3 이득 불확실(2b). 수술적 색전제거: E1 합당(2a), D 고려(2b), A–C3 는 이득 없음(3) [[aha-pe-2026: 4.4절]]"
    exceptions: "이동 중 혈전이 있으면 C3–E2 에서 진행 치료가 합당하다(2a)"
    source: aha-pe-2026
    locator: "4.4절 권고표(전신 혈전용해·카테터 혈전용해·기계적 혈전제거·수술)"
    basis: current
    exams: [usmle]
  - id: pe-advanced-aha
    name: 아대량에서 진행 치료를 고려할 때(AHA 2019 성명, 해리슨 인용)
    kind: 치료 기준
    population: "수축기 혈압이 유지되지만 중등도 이상 우심실 기능장애가 있는 아대량 폐색전증"
    statement: "항응고만으로 호전이 없거나, 임상 악화·심한 고통, 이동 중 혈전(clot in transit), 심하거나 지속되는 우심실 부담, 저심박출 징후가 있고 출혈 위험이 낮으며 기대 여명이 좋으면 혈전용해·색전제거 같은 진행 치료를 고려한다 [[harrison-21: 279장 p.2100]]"
    exceptions: "해리슨은 이 군의 혈전용해를 「여전히 논란」이라고 적는다 — 처음부터 쓰라는 뜻이 아니다"
    source: harrison-21
    locator: "279장 p.2100 Fibrinolysis"
    basis: current
    exams: [usmle]
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 279: Deep-Venous Thrombosis and Pulmonary Thromboembolism"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 279장 p.2091–2100"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 문서, 279장) — p.2094 우심실 기능장애·BNP·트로포닌(우심실 미세경색)·중격 이동으로 인한 좌심실 충만 저하와 순환 붕괴의 기전, 대량(고위험 5–10 %)·아대량(중간 위험 20–25 %, 우심부전 + 트로포닌 = 악화 위험 높음)·저위험(65–75 %) 분류; p.2096 트로포닌·BNP 상승 기전; p.2098 위험 분류와 Fig 279-12(정상 혈압 + 우심실 정상 = 항응고 단독, 정상 혈압 + 우심실 운동 저하 = 개별화, 저혈압 = 항응고 + 혈전용해·색전제거), 항응고 세 전략, 미분획 헤파린 aPTT 60–80초·80 U/kg 볼루스 후 18 U/kg/h, 저분자량 헤파린은 고도 비만·만성 콩팥병이 아니면 감시·용량 조정 불필요; p.2099 Table 279-4(에녹사파린 1 mg/kg 1일 2회 등, 다비가트란·에독사반은 헤파린 5일 뒤, 리바록사반·아픽사반 단독), 하대정맥 필터의 두 주 적응(항응고를 못 할 활동성 출혈, 충분한 항응고 중 재발), Table 279-5·279-6(유발/비유발 용어 폐기, 장거리 비행 = 재발 중간 위험), 대량 폐색전증의 수액 500 mL·노르에피네프린; p.2100 알테플라제 100 mg 2시간(14일까지 사용 가능), 금기(두개내 질환·최근 수술·외상), 주요 출혈 약 10 %·두개내출혈 2–3 %, 아대량에서 혈전용해는 논란이며 AHA 2019 성명의 진행 치료 고려 조건, 카테터 치료(알테플라제 20–25 mg), 수술적 색전제거, 만성 혈전색전성 폐고혈압 2–4 %와 6주 심초음파 추적을 확인했다"
    verified: text
  - id: esc-pe-2019
    org: "European Society of Cardiology / European Respiratory Society"
    title: "2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism developed in collaboration with the European Respiratory Society (ERS)"
    kind: guideline
    year: 2020
    citation: "Konstantinides SV, Meyer G, Becattini C, et al. Eur Heart J 2020;41(4):543–603"
    doi: "10.1093/eurheartj/ehz405"
    pmid: "31504429"
    checked_at: 2026-09-23
    checked: "서지만 — 루틴 컨테이너의 네트워크 정책이 PubMed·doi·학술지 접근을 막아 권고 본문·쪽수를 대조하지 못했다. 해리슨 p.2099 가 이 지침을 인용하는 부분(Table 279-5·279-6)만 간접 확인. 위험 분류 세부(중간-고위험/중간-저위험)·중간-고위험 처치 권고는 기억에 근거하며 사람 대조가 필요하다"
    verified: citation
  - id: peitho-2014
    org: "New England Journal of Medicine"
    title: "Fibrinolysis for Patients with Intermediate-Risk Pulmonary Embolism (PEITHO)"
    kind: trial
    year: 2014
    citation: "Meyer G, Vicaut E, Danays T, et al. N Engl J Med 2014;370(15):1402–1411"
    doi: "10.1056/NEJMoa1302097"
    pmid: "24716681"
    checked_at: 2026-12-24
    checked: "PubMed 초록 대조 — 1차 결과(7일 안 사망 또는 혈역학 붕괴) 2.6 % 대 5.6 %, 7일 사망 1.2 % 대 1.8 %(P = 0.42), 두개외 출혈 6.3 % 대 1.2 %, 뇌졸중 2.4 %(12명 중 10명 출혈성) 대 0.2 %"
    verified: abstract
  - id: aha-pe-2026
    org: "American Heart Association / American College of Cardiology"
    title: "2026 AHA/ACC/ACCP/ACEP/CHEST/SCAI/SHM/SIR/SVM/SVN Guideline for the Evaluation and Management of Acute Pulmonary Embolism in Adults"
    kind: guideline
    year: 2026
    citation: "Creager MA, Barnes GD, Giri J, et al. Circulation 2026;153(12):e977–e1051"
    doi: "10.1161/CIR.0000000000001415"
    pmid: "41712677"
    url: "https://doi.org/10.1161/CIR.0000000000001415"
    checked_at: 2026-12-24
    checked: "학술지 전문과 권고표 대조 — 3.2절 Table 5·Figure 2 임상 범주 A–E, 3.2.2절 C3 는 첫 24–72시간 집중 감시, 4.2.1절 항응고(C1–E1 저분자량 헤파린 우선), 4.3절 하대정맥 필터, 4.4절 전신 혈전용해·카테터 혈전용해·기계적 혈전제거·수술, 5.2절 치료 기간, 5.2.1절 항응고 중 재발. 정정문(PMID 42441758)은 심초음파 수치 표만 고친다"
    verified: text
  - id: chest-vte-2021
    org: "American College of Chest Physicians"
    title: "Antithrombotic Therapy for VTE Disease: Second Update of the CHEST Guideline and Expert Panel Report"
    kind: guideline
    year: 2021
    citation: "Stevens SM, Woller SC, Baumann Kreuziger L, et al. Chest 2021;160(6):e545–e608"
    doi: "10.1016/j.chest.2021.07.055"
    pmid: "34352278"
    checked_at: 2026-09-23
    checked: "서지만 — 접근 차단으로 권고 본문 미대조. 혈압이 유지되는 폐색전증에서 일상적 전신 혈전용해를 권하지 않고, 항응고 시작 후 악화하면 혈전용해를 권한다는 취지는 기억에 근거"
    verified: citation
  - id: ksh-vte-2021
    org: "대한혈액학회"
    title: "Updated recommendations for the treatment of venous thromboembolism"
    kind: guideline
    year: 2021
    citation: "Blood Res 2021;56(1):6-16"
    doi: "10.5045/br.2021.2020083"
    pmid: "33627521"
    url: "https://doi.org/10.5045/br.2021.2020083"
    checked_at: 2026-11-25
    checked: "원문 PDF(드라이브 _가이드라인 KSH_VTE-treatment_2021.pdf) 대조 — p.8 하대정맥 필터는 항응고 금기(출혈 등)일 때 고려, 일반적 사용·영구 삽입물은 피한다 · p.12 항응고 중 재발은 저분자량 헤파린 전환 또는 용량 25–33 % 증량"
    verified: text
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 290: Venous Thromboembolism"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 290장 p.2163"
    checked_at: 2026-12-02
    checked: "kr_vs_harrison diff.cardio.vte.ivc-filter · duration-minor-transient · provoked-terminology 의 해리슨 22판 원문 인용(290장 p.2163)에서 옮김 — 이 정리본을 쓰며 장 문서를 다시 읽지는 않았다"
    verified: citation
tables:
  - id: risk-tiers
    section: "가르는 소견 — 같은 폐색전증, 다른 위험군"
    title: "위험군별 소견과 첫 처치"
    role: severity
    span: full
    columns: ["위험군", "혈압·관류", "우심실(영상)", "트로포닌·BNP", "첫 처치", "근거"]
    rows:
      - ["고위험(대량)", "수축기 < 90 mmHg 15분 이상·승압제 필요·쇼크(젖산↑, 소변↓, 의식 변화)", "대개 확장·기능장애", "대개 상승", "헤파린(종류는 시험 쟁점 Z5) + 일차 전신 혈전용해. 금기·실패 → 카테터·수술 색전제거, ECMO 는 가교로만", "[[harrison-21: 279장 p.2098]] [[harrison-21: 279장 p.2100]] [[aha-pe-2026: 4.4절]]"]
      - ["중간-고위험", "유지", "기능장애 있음", "상승", "치료 용량 항응고(저분자량 헤파린 등) + 감시실. 붕괴 시 구제 혈전용해", "[[aha-pe-2026: 4.4절]] [[?esc-pe-2019]] [[peitho-2014]]"]
      - ["중간-저위험", "유지", "기능장애 또는 표지자 상승 중 하나 이하", "하나 이하 상승", "항응고 + 입원 관찰", "[[?esc-pe-2019]]"]
      - ["저위험", "유지, 임상 점수 낮음", "정상", "정상", "항응고 단독, 조기 퇴원·외래 가능", "[[harrison-21: 279장 p.2098]] [[?esc-pe-2019]]"]
    note: "해리슨은 「정상 혈압 + 우심실 정상 = 항응고 단독」, 「정상 혈압 + 우심실 운동 저하 = 개별화」, 「저혈압 = 항응고 + 혈전용해·색전제거」의 세 갈래로 그린다(Fig 279-12) [[harrison-21: 279장 p.2098]]. 중간 위험을 둘로 나누는 것은 ESC 기준이다 [[?esc-pe-2019]]. AHA/ACC 2026 범주로는 고위험 = E, 중간-고위험 = C3 이고, 혈압이 정상이어도 젖산 > 2 mmol/L 같은 저관류가 있으면 D2 로 한 단계 올린다 [[aha-pe-2026: 3.2절 Figure 2]]."
  - id: tx-options
    section: "선택 — 무엇을 언제 쓰나"
    title: "폐색전증 처치 도구 — 적응과 한계"
    role: treatment
    span: full
    columns: ["처치", "적응", "기전·목적", "한계·금기", "근거"]
    rows:
      - ["저분자량 헤파린(에녹사파린 1 mg/kg 1일 2회 등)", "혈역학이 안정된 대부분의 폐색전증 첫 항응고", "항트롬빈 매개로 새 혈전 생성·전파를 막고 자체 섬유소용해가 혈전을 녹일 시간을 번다", "고도 비만·만성 콩팥병에서 용량 조정. 혈전을 직접 녹이지는 않는다", "[[harrison-21: 279장 p.2098]] [[harrison-21: 279장 p.2099]]"]
      - ["미분획 헤파린(80 U/kg 볼루스 → 18 U/kg/h, aPTT 60–80초)", "심한 콩팥 기능 저하. 재관류 직전에도 쓴다(시험 쟁점 Z5)", "반감기가 짧아 시간 단위로 강도 조절·중단 가능", "aPTT 감시 필요, 헤파린 유발 혈소판감소증", "[[harrison-21: 279장 p.2098]]"]
      - ["전신 혈전용해(알테플라제 100 mg 2시간)", "저혈압·쇼크(고위험), 중간-고위험에서 감시 중 붕괴(구제). A–C2(우심실·표지자 중 하나 이하만 이상)에서는 해롭다 [[aha-pe-2026: 4.4.1절]]", "폐동맥 혈전을 녹여 우심부전을 빠르게 되돌리고, 세로토닌 등 매개물 분비를 끊고, 골반·다리 원천 혈전도 녹인다", "주요 출혈 약 10 %·두개내출혈 2–3 %. 금기: 두개내 질환·최근 수술·외상", "[[harrison-21: 279장 p.2100]]"]
      - ["카테터 치료(국소 저용량 알테플라제 20–25 mg ± 기계적 파쇄·흡인)", "고위험·중간 위험에서 전신 혈전용해 금기·실패, 또는 진행 치료가 필요할 때", "적은 용량으로 우심실 확장·혈전 부담 감소", "시술 가능 기관·경험 필요. 사망 감소 근거는 제한적이고, 혈압이 유지되는 C2–C3 에서는 이득이 불확실하다", "[[harrison-21: 279장 p.2100]] [[aha-pe-2026: 4.4.2절]]"]
      - ["수술적 색전제거", "고위험에서 혈전용해 금기·실패, 이동 중 혈전", "기계적 혈전 제거", "개흉·체외순환. 다장기부전 전에 의뢰해야 생존율이 높다", "[[harrison-21: 279장 p.2100]]"]
      - ["하대정맥 필터", "항응고를 못 할 활동성 출혈 [[ksh-vte-2021: p.8]] — 해리슨은 충분한 항응고 중 재발도 적응, 국내는 저분자량 헤파린 전환·증량 먼저 [[ksh-vte-2021: p.12]]", "다리 혈전이 폐로 가는 길을 막는다", "혈전 자체를 치료하지 않고 오히려 심부정맥혈전을 늘린다. 항응고가 가능한 환자에게 일상적으로 넣으면 해롭다. 회수형을 쓰고 필요 없어지면 회수", "[[harrison-21: 279장 p.2098]] [[harrison-21: 279장 p.2099]] [[aha-pe-2026: 4.3절]]"]
    note: "치료의 기반은 모든 위험군에서 효과적인 항응고다 [[harrison-21: 279장 p.2098]]. 재관류(혈전용해·시술·수술)는 항응고에 「더하는」 것이지 대신하는 것이 아니다."
  - id: anticoag-choice
    section: "선택 — 무엇을 언제 쓰나"
    title: "항응고 전략 — 시작 방법"
    role: comparison
    span: column
    columns: ["전략", "방법", "주의"]
    rows:
      - ["주사 → 와파린", "헤파린류를 최소 5일, INR 2.0–3.0 이 하루 간격 두 번 나올 때까지 겹친다", "와파린 단독 시작은 초기 응고 경향 때문에 금지"]
      - ["주사 5일 → 경구", "다비가트란·에독사반", "주사 기간 없이 시작하지 않는다"]
      - ["경구 단독", "리바록사반 15 mg 1일 2회 3주, 아픽사반 10 mg 1일 2회 1주 부하", "재관류 가능성이 있는 중간-고위험은 주사제로 시작"]
    note: "용량·순서는 해리슨 Table 279-4 [[harrison-21: 279장 p.2099]]. 중간-고위험에서 주사제로 시작하는 이유(붕괴 시 재관류 전환)는 [[?esc-pe-2019]]."
pitfalls:
  - contrast: "「우심실 확장 + 트로포닌 상승」 = 혈전용해?"
    point: "우심실 기능장애와 트로포닌은 악화 위험을 알리는 표지이지 혈전용해의 적응이 아니다. 전신 혈전용해의 적응을 정하는 것은 혈압·관류(쇼크·지속 저혈압)다. 혈압이 유지되는 중간-고위험군에서 일차 혈전용해는 붕괴를 줄였지만 사망을 줄이지 못하고 두개내출혈을 늘렸다 — 그래서 항응고로 시작하고, 감시하다 무너지면 구제로 쓴다."
    exception: "감시 중 수축기 < 90 mmHg 가 15분 이상 지속되거나 승압제가 필요해지면 그 순간 고위험이 되어 혈전용해가 답이 된다."
    cites: ["harrison-21", "aha-pe-2026", "?esc-pe-2019", "peitho-2014"]
    covers: ["kmle-2026-1128:B"]
  - contrast: "큰 혈전·우심실 부담이 있으니 하대정맥 필터로 「추가 색전을 막는다」?"
    point: "필터의 주 적응은 항응고를 못 하는 활동성 출혈이다(항응고 중 재발은 국내 권고상 저분자량 헤파린 전환·증량이 먼저, 해리슨은 재발도 적응). 필터는 혈전을 녹이지 않고 오히려 심부정맥혈전을 늘린다. 출혈·금기가 없으면 항응고가 추가 색전을 막는 도구다."
    exception: "해리슨은 혈전용해 대상이 아닌 우심부전 환자의 재발 방지를 「약한」 적응으로 든다 — 혈전용해가 가능한 환자는 여기에 해당하지 않는다."
    cites: ["harrison-21", "aha-pe-2026"]
    covers: ["kmle-2026-1128:C"]
  - contrast: "수술적 색전제거를 혈압이 유지되는 환자에게?"
    point: "수술적 색전제거는 고위험(쇼크)에서 혈전용해가 금기이거나 실패했을 때의 재관류 수단이다. 혈압이 유지되면 침습 위험이 이득을 넘는다."
    cites: ["harrison-21", "aha-pe-2026"]
    covers: ["kmle-2026-1128:D", "imaging-2026-0859:B"]
  - contrast: "아스피린으로 정맥혈전을 치료?"
    point: "아스피린은 혈소판을 막을 뿐 정맥 혈전의 주성분인 섬유소 형성을 막지 못한다. 급성 폐색전증의 치료 항응고를 대신하지 않는다."
    cites: ["?chest-vte-2021"]
    covers: ["kmle-2026-1128:E"]
roots: [cn.physio.right-ventricle.afterload-interdependence]
kr_diffs: [diff.cardio.vte.provoked-terminology, diff.cardio.vte.duration-minor-transient, diff.cardio.vte.ivc-filter]
kr_diffs_skip: [diff.cardio.vte.postop-prophylaxis-risk-tiers, diff.cardio.vte.korean-lower-incidence-major-ortho, diff.cardio.vte.major-ortho-prophylaxis-options, diff.cardio.vte.medical-inpatient-prophylaxis, diff.cardio.vte.cancer-associated-agent, diff.cardio.vte.isolated-distal-dvt, diff.cardio.vte.pregnancy-pe-diagnosis]
diagram:
  title: "확진된 급성 폐색전증 — 혈압으로 먼저 가르고, 안정하면 우심실·트로포닌으로 감시 강도를 정한다"
  nodes:
    - {id: start, kind: start, text: "확진된 급성 폐색전증 — 금기 없으면 곧바로 항응고 준비"}
    - {id: hemo, kind: decision, text: "쇼크 또는 지속 저혈압인가?"}
    - {id: high, kind: end, text: "고위험: 헤파린 + 일차 전신 혈전용해"}
    - {id: info, kind: info, text: "우심실/좌심실 비, 트로포닌·NT-proBNP, 젖산 확인"}
    - {id: rv, kind: decision, text: "우심실 기능장애·트로포닌 상승 둘 다?"}
    - {id: low, kind: end, text: "중간-저위험·저위험: 항응고 + 입원 관찰 또는 조기 퇴원"}
    - {id: ihr, kind: step, text: "중간-고위험: 치료 용량 항응고 + 감시실 집중 감시"}
    - {id: mon, kind: decision, text: "감시 중 혈역학이 무너지는가?"}
    - {id: rescue, kind: end, text: "구제 전신 혈전용해(금기·실패 → 색전제거·카테터)"}
    - {id: cont, kind: end, text: "항응고 유지 → 경구 전환, 6주 뒤 심초음파 추적"}
  edges:
    - {from: start, to: hemo}
    - {from: hemo, to: high, label: "있음"}
    - {from: hemo, to: rv, label: "없음(혈압 유지)"}
    - {from: hemo, to: info, label: "혈압 유지·평가 전"}
    - {from: info, to: rv}
    - {from: rv, to: ihr, label: "둘 다 있음"}
    - {from: rv, to: low, label: "하나 이하"}
    - {from: ihr, to: mon}
    - {from: mon, to: rescue, label: "붕괴"}
    - {from: mon, to: cont, label: "안정 유지"}
diagram_notes:
  - "항응고를 못 할 활동성 출혈이 있으면 어느 갈래에서든 항응고 대신 하대정맥 필터를 두고, 출혈이 멎으면 항응고를 시작한 뒤 필터를 회수한다."
  - "「붕괴」 는 수축기 < 90 mmHg 가 15분 이상 지속되거나 승압제가 필요해지는 것을 뜻한다. 호흡 악화·젖산 상승 같은 관류 저하 징후도 붕괴 신호로 본다(위험군 표의 D2)."
  - "중간-고위험에서 주사제(저분자량 헤파린·미분획 헤파린)로 시작하는 이유는 붕괴 시 혈전용해로 곧바로 넘어갈 수 있게 하기 위해서다. 안정되면 경구 항응고제로 바꾼다."
  - "해리슨 Fig 279-12 는 정상 혈압 + 우심실 운동 저하를 「개별화」로 두고, AHA 2019 성명의 진행 치료 조건(항응고 중 무호전·이동 중 혈전·심하거나 지속되는 우심실 부담 등)을 든다 — 이 도식의 「감시」 가 그 개별 판단의 자리다."
  - "쇼크·지속 저혈압 = 수축기 < 90 mmHg 15분 이상 · 승압제 필요 · 저관류. 고위험은 알테플라제 100 mg 2시간, 금기·실패면 카테터·수술 색전제거, ECMO 는 가교로만 [[harrison-21: 279장 p.2100]]."
  - "중간-고위험의 항응고는 저분자량 헤파린이 먼저다. 재관류로 넘어갈 가능성이 클 때의 선택은 지침마다 다르다(시험 쟁점 Z5). 안정되면 경구로 바꾸고 치료 기간은 재발 위험으로 정한다(시험 쟁점 Z2)."
checks:
  - q: "혈압이 정상인 폐색전증 환자에서 트로포닌이 오르는 기전은?"
    a: "우심실 후부하가 급히 올라 벽 긴장이 커지면 우관상동맥 관류가 눌리고 산소 공급이 줄어 우심실 미세경색이 생긴다. 그 결과로 트로포닌이 나온다."
  - q: "우심실 확장과 트로포닌 상승이 있는데 혈압 124/80 인 폐색전증 환자의 첫 처치와, 전신 혈전용해로 넘어가는 조건은?"
    a: "즉시 치료 용량 항응고(저분자량 헤파린 등)와 감시실 감시. 감시 중 수축기 < 90 mmHg 15분 이상·승압제 필요 같은 혈역학 붕괴가 오면 구제 혈전용해로 넘어간다."
  - q: "하대정맥 필터의 주 적응은?"
    a: "항응고를 못 할 활동성 출혈. 항응고 중 재발은 해리슨은 필터 적응으로, 국내 권고는 저분자량 헤파린 전환·용량 증량을 먼저로 둔다."
  - q: "대량 폐색전증 저혈압에서 수액을 많이 주지 않는 이유는?"
    a: "수액이 우심실 벽 긴장을 더 올려 허혈을 악화시키고, 중격을 좌심실 쪽으로 더 밀어 좌심실 충만을 떨어뜨린다. 생리식염수 500 mL 정도만 주고 노르에피네프린을 쓴다."
variants:
  - id: v1
    of: kmle-2026-1128
    flip: true
    changed: "혈압 유지(1시간 관찰에서 안정)·정상 젖산 → 내원 시 수축기 84 mmHg 가 수액 500 mL 뒤에도 20분 넘게 지속·젖산 4.1 → 고위험(쇼크)이 되어 정답이 저분자량 헤파린에서 전신 혈전용해(알테플라제)로 바뀐다"
    context: "같은 환자 뼈대, 결정적 단서(혈역학)만 바꿈 — 쇼크를 동반한 폐색전증"
    stem: "61세 여자가 2시간 전 갑자기 시작된 호흡곤란과 어지러움으로 응급실에 왔다. 사흘 전 장거리 비행으로 귀국했고 왼쪽 종아리가 붓고 아프다. 최근 수술·외상·출혈은 없고 뇌졸중 병력이나 항응고제 복용도 없다. 혈압 84/56 mmHg, 맥박 124회/분, 호흡 28회/분, 체온 36.9 ℃, 대기 중 산소포화도 86 %. 생리식염수 500 mL 를 준 뒤에도 20분 넘게 수축기혈압이 85 mmHg 를 넘지 않았고 손발이 차다. CT 폐혈관조영에서 양측 주폐동맥에 충만 결손, 우심실/좌심실 지름 비 1.5 이다. 트로포닌 I 0.41 ng/mL(참고치 < 0.04), 젖산 4.1 mmol/L(0.5–2.0), 혈색소 13.1 g/dL, 혈소판 210,000 /mm³, 크레아티닌 0.8 mg/dL 이다. 헤파린 투여를 시작하였다. 다음 처치는?"
    choices: ["A. 하대정맥 필터 삽입", "B. 저분자량 헤파린으로 바꾸고 감시실에서 관찰", "C. 알테플라제 전신 정맥 투여", "D. 생리식염수 2 L 급속 추가 투여", "E. 아스피린 경구 투여"]
    answer: "C"
    explanation: "수액 뒤에도 수축기 < 90 mmHg 가 15분 넘게 지속되고 젖산이 올라 조직 저관류가 있으므로 고위험(대량) 폐색전증이다. 이때는 항응고에 일차 전신 혈전용해(알테플라제 100 mg 2시간)를 더한다 — 원래 문항에서 혈전용해를 미룬 이유(혈압 유지)가 사라졌다. 출혈·수술·외상·뇌졸중이 없어 혈전용해 금기도 없다. 추가 대량 수액은 우심실 벽 긴장과 중격 이동을 악화시키므로 피하고 노르에피네프린을 쓴다. 필터는 항응고 금기·재발일 때, 저분자량 헤파린 + 관찰은 혈압이 유지되는 중간-고위험의 처치다."
    kind: application
  - id: v2
    of: kmle-2026-1128
    flip: false
    changed: "나이·성별(72세 남자)·유발 경위(폐렴 입원 중 침상 안정)·검사 이름(고감도 트로포닌 T·BNP)·제시 순서를 바꿈, 혈압 유지 + 우심실 기능장애 + 트로포닌 상승 + 출혈 금기 없음은 그대로 → 답은 여전히 치료 용량 저분자량 헤파린"
    context: "겉모습만 바꿈 — 입원 환자에서 생긴 중간-고위험 폐색전증"
    stem: "72세 남자가 폐렴으로 입원해 닷새째 침상 안정 중 갑자기 숨이 차졌다. 심초음파에서 우심실이 확장되어 있고 자유벽 운동이 떨어져 있으며 좌심실 수축은 정상이다. 고감도 트로포닌 T 는 참고치의 6배, BNP 는 540 pg/mL(참고치 < 100)이다. CT 폐혈관조영에서 오른쪽 주폐동맥과 왼쪽 엽동맥들에 충만 결손이 있다. 혈압 128/76 mmHg, 맥박 104회/분, 호흡 22회/분, 체온 37.4 ℃, 비강 캐뉼라 2 L/분으로 산소포화도 94 % 이다. 이후 2시간 동안 혈압은 120 mmHg 이상으로 유지되었다. 젖산 1.4 mmol/L, 혈색소 13.0 g/dL, 혈소판 240,000 /mm³, 크레아티닌 0.9 mg/dL, 최근 수술·출혈·뇌졸중은 없다. 다음 처치는?"
    choices: ["A. 알테플라제 전신 정맥 투여", "B. 에녹사파린 체중당 용량 피하 투여", "C. 하대정맥 필터 삽입", "D. 와파린 단독 경구 투여", "E. 수술적 폐색전제거술"]
    answer: "B"
    explanation: "나이·성별·유발 경위·검사 이름이 달라도 결정적 단서는 같다 — 혈압이 유지되고 젖산이 정상이라 고위험이 아니고, 우심실 기능장애 + 트로포닌 상승이라 중간-고위험이다. 첫 처치는 치료 용량 항응고(콩팥 기능이 정상이라 저분자량 헤파린)와 감시이며, 붕괴하면 구제 혈전용해로 넘어간다. 와파린은 효과가 나기까지 5일 이상 걸리고 초기 응고 경향이 있어 단독으로 시작하지 않는다. 필터는 항응고 금기·재발일 때, 수술적 색전제거는 쇼크에서 혈전용해 금기·실패일 때다."
    kind: application
  - id: v3
    of: imaging-2026-0859
    flip: true
    changed: "혈압 124/78 유지 → 저분자량 헤파린 6시간 뒤 수축기 78 mmHg 가 15분 넘게 지속·승압제 필요 ⇒ 중간-고위험이 고위험으로 넘어가 정답이 항응고·감시에서 구제 전신 혈전용해(알테플라제)로"
    context: "같은 안장 색전 · 우심실 부담 환자가 감시 중 무너진 변형"
    stem: "55세 남자가 장거리 버스 여행 이틀 뒤 화장실에서 잠깐 의식을 잃었다가 깨어 응급실에 왔다. CT 폐동맥조영에서 폐동맥 분지부에 걸친 안장 색전이 있고, 심초음파에서 우심실이 커져 있으며 트로포닌 I 와 BNP 가 올라 있었다. 내원 때 혈압은 122/76 mmHg 여서 저분자량 헤파린을 주고 집중치료실에서 감시하였다. 6시간 뒤 혈압이 78/48 mmHg 로 떨어져 수액 500 mL 를 주었으나 20분 넘게 수축기 80 mmHg 를 넘지 못해 노르에피네프린을 시작하였다. 맥박 128회/분, 젖산 3.8 mmol/L 이다. 최근 수술·외상·출혈·뇌졸중은 없다. 다음 처치로 가장 적절한 것은?"
    choices: ["A. 저분자량 헤파린 유지와 감시", "B. 알테플라제 전신 투여", "C. 하대정맥 필터 삽입", "D. 생리식염수 2 L 추가 급속 투여", "E. 와파린으로 전환"]
    answer: "B"
    explanation: "같은 안장 색전이라도 치료를 가르는 것은 혈압이다. 감시 중 수축기 < 90 mmHg 가 15분 넘게 지속되고 승압제가 필요해졌으므로 고위험이 되었고, 금기가 없으니 구제 전신 혈전용해를 한다. 대량 수액은 늘어난 우심실의 벽 긴장과 중격 이동을 악화시킨다. 필터는 항응고 금기 · 재발일 때다."
    kind: application
  - id: v4
    of: imaging-2026-0859
    flip: false
    changed: "58세 남자·비행 뒤 실신·영상 문항 → 46세 여자·경구 피임약 복용·숨참과 가슴 통증, 영상 대신 CT 소견 글로 제시 · 보기 순서 바꿈 ⇒ 혈압 유지 + 우심실 부담 + 안장 색전이라 답은 그대로 항응고와 집중 감시"
    context: "겉모습만 바꾼 변형 — 「큰 색전 + 정상 혈압 + 우심실 부담」이라는 결정 단서는 같다"
    stem: "46세 여자가 사흘 전부터 계단을 오를 때 숨이 차고 숨을 들이쉴 때 가슴이 아파 왔다. 경구 피임약을 3년째 먹고 있다. 혈압 132/84 mmHg, 맥박 112회/분, 호흡 24회/분, 산소포화도 92 % 이다. CT 폐동맥조영에서 폐동맥 분지부에 걸쳐 좌우 주폐동맥으로 이어지는 큰 충만 결손이 있고 우심실/좌심실 지름 비는 1.3 이다. 고감도 트로포닌 T 와 NT-proBNP 가 올라 있다. 크레아티닌 0.7 mg/dL, 혈소판 260,000 /mm³ 이고 출혈 병력은 없다. 가장 적절한 치료는?"
    choices: ["A. 저분자량 헤파린 투여와 집중 감시", "B. 카테터 혈전 흡인술", "C. 알테플라제 전신 투여", "D. 하대정맥 필터 삽입", "E. 아스피린 투여 후 외래 추적"]
    answer: "A"
    explanation: "나이 · 성별 · 위험 인자 · 증상이 달라도 결정 단서는 같다 — 안장 색전이 크지만 혈압이 유지되고 우심실 확장 · 트로포닌 · NT-proBNP 상승이 있어 중간-고위험이다. 일차 치료는 치료 용량 항응고와 집중 감시이고, 혈역학이 무너질 때 구제 혈전용해나 카테터 · 수술 치료로 넘어간다. 혈전의 크기만으로 혈전용해 · 필터를 고르지 않는다."
    kind: application
figures_rejected:
- asset: PMC-PMC13531219_VisualSummar
  reason: 그림 요약(도식) — CT 사진이 아니다
- asset: PMC-PMC13315614_Fig2
  reason: 패널이 혈전·폐동맥간 확장만 보여 준다 — 요청 소견인 우심실 확장(RV/LV 비) 단면이 없고 설명에도 RV/LV 계측이 없음
- asset: PMC-PMC13711138_Figure1
  reason: 연구 흐름도(도식) — CT 사진이 아니고 우심실 확장 단면이 없다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13809852_figure3.jpg
  kind: ct
  at: 기전에서 소견으로
  shows: 폐색전증 CT 폐동맥조영 — 좌심실보다 크게 늘어난 우심실(RV/LV 지름 비 > 1.0)
  look_for:
  - 노란 측정선 — 우심실 지름 56 mm
  - 눌려 작아진 좌심실 지름 16 mm
  label: '「Axial contrast‐enhanced computed tomography pulmonary angiography demonstrating marked right ventricular dilation relative to the left ventricle (RV diameter approximately 56 mm; LV diameter approximately 16 mm), with an increased RV/LV diameter ratio greater than 1.0, consistent with acute right ventricular pressure overload in the setting of pulmonary embolism.」 — Complete Atrioventricular Block: A Rare Presentation of Acute Submassive Pulmonary Embolism'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Complete Atrioventricular Block: A Rare Presentation of Acute Submassive Pulmonary Embolism. Clinical Case Reports'
  doi: 10.1002/ccr3.73845
  credit: 'Complete Atrioventricular Block: A Rare Presentation of Acute Submassive Pulmonary Embolism. Clin Case Rep. 2026 Nov 25;14(11):e73845. doi: 10.1002/ccr3.73845 (CC BY) — FIGURE 3'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13809852/
  asset: PMC-PMC13809852_FIGURE3
  privacy_check: 단일 축상 CT 한 장 — 측정선 숫자 외 환자 이름·등록번호·병원명·얼굴 없음
- id: f2
  file: docs/assets/figures/pmc-pmc12950287_figure3.jpg
  kind: ct
  at: 기전에서 소견으로
  shows: CT 폐동맥조영 축상면 — 폐동맥이 좌우로 갈라지는 곳에 걸친 큰 혈전(안장 폐색전)
  look_for:
  - 검은 화살표 — 폐동맥 분지부의 조영되지 않는 충만 결손
  - 밝게 조영된 폐동맥 안의 어두운 혈전 띠
  label: 「CTA axial view of chest demonstrating saddle pulmonary embolism with a large clot burdenBlack arrows point to the thromboembolisms in the pulmonary artery.CTA, computed tomography angiography.」 — Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient. Cureus
  doi: 10.7759/cureus.102660
  credit: 'Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient. Cureus. 2026 Jan 30;18(1):e102660. doi: 10.7759/cureus.102660 (CC BY) — Figure 3'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC12950287/
  asset: PMC-PMC12950287_Figure3
---

## 판단 — 왜 항응고 + 감시가 먼저인가
- 이 목표는 진단이 아니라 **확진 뒤 위험 분류와 첫 처치**다. 위험군은 혈역학을 먼저, 우심실과 심근 표지자를 다음으로 본다. 해리슨은 대량(고위험)·아대량(중간 위험)·저위험으로 나누고 [[harrison-21: 279장 p.2094]], ESC 는 중간 위험을 우심실 기능장애와 트로포닌 상승이 **둘 다** 있는 중간-고위험(intermediate-high risk)과 중간-저위험으로 다시 나눈다 [[?esc-pe-2019]].
- **모든 위험군의 바탕은 효과적인 항응고다** [[harrison-21: 279장 p.2098]]. 혈전을 직접 녹이지 않지만 새 혈전이 쌓이는 것을 막아 몸의 섬유소용해가 혈전을 치울 시간을 번다.
- 전신 혈전용해는 우심부전을 빠르게 되돌리지만 주요 출혈이 약 10 %, 두개내출혈이 2–3 % 다 [[harrison-21: 279장 p.2100]]. 혈압이 유지되는 중간 위험군에서 일차 혈전용해는 혈역학 붕괴를 줄였으나 사망을 줄이지 못하고 두개내출혈을 늘렸다 [[peitho-2014]]. 해리슨도 이 군의 혈전용해를 「여전히 논란」이라고 적는다 [[harrison-21: 279장 p.2100]].
- 그래서 붕괴하지 않을 다수에게 출혈 위험을 지우지 않고, 붕괴하는 소수를 **감시**로 잡아 그때 혈전용해를 쓴다. 첫 처치 결정의 축은 혈압·관류이고, 우심실·트로포닌은 감시 강도와 붕괴 대비(주사제 선택, 혈전용해 금기 미리 확인)를 정한다 [[?esc-pe-2019]].

## 기전 — 우심실 부담에서 순환 붕괴로
정상 폐순환은 저압·저저항 회로이고, 얇은 우심실은 갑작스러운 후부하 증가를 견디도록 만들어지지 않았다. 혈전의 기계적 폐쇄에 세로토닌 같은 혈관수축 매개물이 겹쳐 폐혈관 저항이 오르고, 사강 증가와 환기–관류 불균형으로 저산소혈증이 생긴다. 우심실이 늘어나면 BNP 가 나오고, 커진 벽 긴장이 우관상동맥을 눌러 미세경색이 생기면 트로포닌이 나온다. 중격이 좌심실 쪽으로 밀려 좌심실 충만이 줄면 심박출과 체혈압이 떨어져 순환 붕괴로 간다 [[harrison-21: 279장 p.2094]]. 이 사슬에서 **혈압 저하는 마지막 단계**다 — 우심실 확장·트로포닌 상승은 사슬의 중간에 있다는 신호, 곧 「악화 위험이 높다」는 뜻이지 이미 무너졌다는 뜻이 아니다.

## 기전에서 소견으로
- **갑작스러운 호흡곤란·빈호흡·저산소혈증**: 사강 증가와 환기–관류 불균형, 반사성 과호흡.
- **흉막성 흉통**: 말초 폐동맥 색전으로 폐경색이 생기면 흉막이 자극된다.
- **한쪽 종아리 부종·압통**: 색전의 원천인 심부정맥혈전. 다리 심부정맥혈전은 대개 종아리에서 시작해 오금·넙다리·엉덩정맥으로 올라간다 [[harrison-21: 279장 p.2094]]. 장거리 비행·입원 침상 안정이 흔한 계기다.
- **빈맥**: 심박출 저하를 보상한다. 빈맥이 있는데 혈압이 유지된다는 것은 보상이 아직 버티고 있다는 뜻이다.
- **심전도**: 동빈맥 외에 S1Q3T3 는 비교적 특이하나 민감하지 않고, 가장 흔한 이상은 우심실 부담·허혈에 따른 V1–V4 T파 역전이다 [[harrison-21: 279장 p.2096]].
- **트로포닌·BNP(NT-proBNP) 상승**: 각각 우심실 미세경색, 심근 늘어남의 결과다 [[harrison-21: 279장 p.2096]].
- **CT 의 우심실/좌심실 비 증가·심초음파의 우심실 확장·운동 저하**: 후부하 증가의 직접 소견.
- **정상 젖산·유지되는 혈압**: 조직 관류가 아직 유지된다는 근거다. 다만 정상 젖산은 「지금」 저관류가 없다는 뜻이지 앞으로 붕괴하지 않는다는 보장이 아니다 — 그래서 감시가 처치의 일부다.

## 가르는 소견 — 같은 폐색전증, 다른 위험군
위험군 표가 기준이다. 문항에서는 다음 순서로 읽는다.
1. **혈압·관류**: 수축기 < 90 mmHg 15분 이상·승압제 필요·쇼크 징후가 있으면 고위험. 그 밖의 소견은 볼 필요 없이 재관류로 간다. 혈압이 정상이어도 저관류가 있으면 안정된 환자가 아니다(표의 D2).
2. **우심실**: CT 의 우심실/좌심실 비 > 0.9 또는 심초음파의 우심실 확장·운동 저하.
3. **심근 표지자**: 트로포닌 상승(BNP 는 보조). 정상이면 위험을 낮추지만 진단을 지우지는 않는다.
4. 2와 3이 **둘 다** 있으면 중간-고위험, 하나 이하면 중간-저위험, 둘 다 없고 임상 점수가 낮으면 저위험 [[?esc-pe-2019]].

혈압이 유지되는 환자에서 우심실 기능장애와 트로포닌 상승이 겹치면 항응고를 해도 불량한 경과의 위험이 높고, 우심실 기능이 정상이면 항응고만으로 좋은 경과가 매우 유력하다 [[harrison-21: 279장 p.2098]].

함께 보는 검사: 젖산(숨은 저관류), 혈색소·혈소판·크레아티닌·PT/aPTT(출혈 위험과 항응고제 선택 — 콩팥 기능 저하면 저분자량 헤파린 용량 조정 또는 미분획 헤파린, 헤파린 유발 혈소판감소증 감시의 기준값) [[harrison-21: 279장 p.2098]], 출혈 금기 문진(두개내 질환·최근 수술·외상은 혈전용해 금기 [[harrison-21: 279장 p.2100]], 활동성 출혈은 항응고 자체의 금기이자 필터의 적응).

## 선택 — 무엇을 언제 쓰나
- **중간-고위험의 첫 처치: 치료 용량 항응고 + 집중 감시.** 콩팥 기능이 정상이면 저분자량 헤파린(예: 에녹사파린 1 mg/kg 1일 2회) [[harrison-21: 279장 p.2099]]. 재관류로 넘어갈 가능성이 클 때의 헤파린 선택은 시험 쟁점 Z5. 감시실에서 혈압·심박·산소·관류를 보고, 첫 24–72시간은 더 촘촘히 본다 [[aha-pe-2026: 3.2.2절]].
- **구제 혈전용해.** 감시 중 혈역학이 무너지면(수축기 < 90 mmHg 15분 이상·승압제 필요) 알테플라제 100 mg 을 2시간 정맥 주입한다. 빠를수록 효과적이지만 발생 뒤 14일까지 쓸 수 있다 [[harrison-21: 279장 p.2100]] [[?esc-pe-2019]].
- **고위험(처음부터 쇼크).** 항응고 + 일차 혈전용해. 저혈압에는 생리식염수 500 mL 까지만 주고, 노르에피네프린을 1차 승압제, 도부타민을 강심제로 쓴다. ECMO 는 혈전용해·색전제거로 가는 가교로만 쓴다 [[harrison-21: 279장 p.2099]] [[harrison-21: 279장 p.2100]] (→ `cn.pulm.pulmonary-embolism.high-risk-reperfusion`).
- **혈전용해 금기·실패.** 카테터 치료(국소 저용량 알테플라제 20–25 mg ± 기계적 파쇄·흡인) 또는 수술적 색전제거. 수술은 다장기부전이 오기 전에 의뢰할 때 생존율이 높다 [[harrison-21: 279장 p.2100]].
- **하대정맥 필터(IVC filter).** 항응고를 못 할 활동성 출혈이 주 적응이다 [[ksh-vte-2021: p.8]]. 해리슨은 충분한 항응고 중 재발도 적응으로 두지만, 국내 권고는 저분자량 헤파린 전환 또는 용량 25–33 % 증량을 먼저 한다 [[ksh-vte-2021: p.12]]. 필터는 폐색전은 막아도 심부정맥혈전을 늘리므로 회수형을 쓰고, 필요 없어지면 회수한다 [[harrison-21: 279장 p.2098]] [[harrison-21: 279장 p.2099]].
- **경구 전환·기간.** 안정되면 경구 항응고제로 바꾼다(항응고 전략 표) [[harrison-21: 279장 p.2099]]. 기간은 재발 위험으로 정한다(시험 쟁점 Z2).

## 권고와 예외
- 혈압이 유지되더라도 항응고 중 호전이 없거나 악화·심한 고통, 이동 중 혈전, 심하거나 지속되는 우심실 부담, 저심박출 징후가 있고 출혈 위험이 낮으며 기대 여명이 좋으면 혈전용해·색전제거 같은 진행 치료를 고려한다(AHA 2019 성명) [[harrison-21: 279장 p.2100]].
- 혈전용해 금기(두개내 질환·최근 수술·외상)가 있는 중간-고위험 환자가 붕괴하면 카테터 치료·수술적 색전제거로 간다 [[harrison-21: 279장 p.2100]].
- 콩팥 기능이 크게 떨어졌거나 고도 비만이면 저분자량 헤파린 용량 조정이 필요하고, 미분획 헤파린이 편하다 [[harrison-21: 279장 p.2098]].
- 재평가: 감시 중 혈압·심박·산소 요구량·젖산을 반복하고, 초기에 폐고혈압이 있었으면 약 6주(필요하면 6개월) 뒤 심초음파로 폐동맥압을 확인한다 — 급성 폐색전증의 2–4 % 에서 만성 혈전색전성 폐고혈압이 생긴다 [[harrison-21: 279장 p.2100]]. 한국 약제 급여 기준은 대조하지 않았다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 혈압 유지 + 우심실 기능장애의 첫 처치** — 시험 기준: 치료 용량 항응고 + 감시, 붕괴 시 구제 혈전용해 [[aha-pe-2026: 4.4.1절]] [[?esc-pe-2019]] [[peitho-2014]] / 다른 기준: 해리슨은 정상 혈압 + 우심실 운동 저하를 「개별화」로 두고 이 군의 혈전용해를 「여전히 논란」으로 적으며, 진행 치료를 고려할 조건(AHA 2019 성명)을 든다 [[harrison-21: 279장 p.2098]] [[harrison-21: 279장 p.2100]] / 왜 다른가: 교과서는 개별 판단의 여지를 열어 두고, 지침은 중간-고위험을 따로 정의해 「일차 혈전용해는 일상적으로 하지 않는다」로 정리했다 / 시험에서는: KMLE · USMLE 모두 혈압이 유지되고 붕괴 징후가 없으면 항응고(± 감시실 입원)를 고른다. 혈전용해는 저혈압·쇼크가 문항에 있을 때만.
- **Z2 맥락 · 폐색전증 치료 기간과 「유발 · 비유발」** — 시험 기준: 국내 권고는 유발 · 비유발 구분을 그대로 쓴다 — 수술 뒤 정맥혈전색전증은 재발 위험이 낮아 3개월, 비유발은 6개월로 늘리고 [[ksh-vte-2021: p.7]], 폐색전증은 보통 6개월이되 일시적 위험 요인이면 3개월, 지속하는 큰 위험 요인(암 · 재발한 비유발 폐색전증)이면 무기한이다 [[ksh-vte-2021: p.9]] / 다른 기준: 해리슨 22판(ESC 2019)은 많은 유발 정맥혈전색전증의 재발률이 비유발과 비슷해 이 구분을 더는 쓰지 말자고 하고, 재발 위험을 저(연 < 3 % — 큰 수술 · 외상) · 중(3–8 % — 작은 수술 · 내과 입원 · 장거리 비행 · 위험 요인 없음) · 고(> 8 % — 활동성 암 · 항인지질항체증후군)로 나눈다. 첫 폐색전증이라도 위험 요인이 없거나, 지속하거나, 경미한 일시적 요인이면 종료일 없는 연장 항응고를 고려한다 [[harrison-22: 290장 p.2163]]. AHA/ACC 2026 은 3–6개월 뒤 큰 가역 요인이면 끊고, 작은 가역 요인이면 상의해 정하며, 그 밖에는 연장한다 [[aha-pe-2026: 5.2절]] / 왜 다른가: 경미한 유발 요인 뒤 폐색전증의 재발 위험이 비유발과 비슷하다는 자료가 쌓여 ESC 2019 가 분류를 바꿨고 [[harrison-21: 279장 p.2099]], 국내 2021 권고는 옛 구분을 유지했다 / 시험에서는: KMLE 수술 · 외상 같은 일시적 요인 3개월 · 폐색전증 보통 6개월 · 암 등 지속 요인 무기한(장거리 비행 같은 경미한 요인은 출제 판을 확인) · USMLE 재발 위험 범주로 판단하고 경미한 일시적 요인 · 위험 요인 없음이면 연장 항응고 고려.
- **Z3 새 근거 · 카테터 치료** — 시험 기준: 붕괴 시 전신 혈전용해, 금기·실패면 카테터·수술 [[harrison-21: 279장 p.2100]] / 다른 기준: 초음파 보조 카테터 혈전용해(알테플라제 총 24 mg, 12시간)는 우심실 확장·폐고혈압·혈전 부담을 줄이고 두개내출혈을 최소화했으며, 더 낮은 용량·짧은 시간이 연구 중이다 [[harrison-21: 279장 p.2100]] / 왜 다른가: 우심실 지표 개선은 입증됐지만 사망·장기 결과를 줄인다는 근거는 아직 없다 / 시험에서는: 「다음 처치」의 정답으로 나오는 일은 드물다 — 혈전용해 금기인 고위험 환자의 대안으로만 고른다.

- **Z4 맥락 · 하대정맥 필터 적응** — 시험 기준: 항응고 금기(출혈 등)일 때 고려하고, 일반적 사용 · 영구 삽입물은 피한다 [[ksh-vte-2021: p.8]]. 항응고 중 재발은 필터가 아니라 저분자량 헤파린 전환 또는 용량 25–33 % 증량으로 처리한다 [[ksh-vte-2021: p.12]] / 다른 기준: 주 적응은 ① 항응고를 막는 활동성 출혈 ② 강화 항응고에도 재발한 정맥혈전 두 가지이며 대개 회수형을 쓴다 [[harrison-22: 290장 p.2163]]. AHA/ACC 2026 은 약을 다른 계열로 바꾸고, 그래도 재발할 때만 고려한다 [[aha-pe-2026: 4.3절 · 5.2.1절]] / 왜 다른가: 필터는 폐색전 재발을 줄이지만 심부정맥혈전을 늘리고 사망은 줄이지 못한다 [[aha-pe-2026: 4.3절]] / 시험에서는: KMLE 필터는 항응고 금기에만 · 항응고 중 재발은 저분자량 헤파린 전환 · 증량 · USMLE 활동성 출혈과 강화 항응고 중 재발 두 가지, 회수형 필터.
- **Z5 충돌 · 재관류가 예상될 때 첫 헤파린** — 시험 기준: 안정된 환자는 저분자량 헤파린 [[harrison-21: 279장 p.2098]] [[aha-pe-2026: 4.2.1절]] / 다른 기준: 해리슨 · ESC 는 쇼크이거나 곧 혈전용해 · 시술을 할 것 같으면 반감기가 짧은 미분획 헤파린을 쓴다 [[harrison-21: 279장 p.2098]] [[?esc-pe-2019]]. AHA/ACC 2026 은 E1 까지, 시술이 예상될 때도 저분자량 헤파린을 앞세운다 [[aha-pe-2026: 4.2.1절]] / 왜 다른가: 미분획 헤파린은 끄기 쉽지만, 저분자량 헤파린이 치료 범위에 빨리 들고 재발 · 주요 출혈이 적었다 / 시험에서는: 안정된 환자면 저분자량 헤파린, 심한 콩팥 기능 저하면 미분획 헤파린.

## (심화) 우심실–좌심실 상호작용과 「수액을 아끼는」 이유
- 우심실과 좌심실은 중격과 심막을 함께 쓴다. 우심실이 갑자기 늘어나면 중격이 좌심실 쪽으로 밀리고(심초음파의 D자 모양 좌심실), 심막 안 공간이 한정돼 좌심실 이완기 용적이 줄어든다. 그래서 폐색전증 쇼크는 「좌심실 충만 부족」의 쇼크다 [[harrison-21: 279장 p.2094]].
- 이때 수액을 많이 주면 우심실만 더 늘어나 벽 긴장·허혈이 커지고 중격이 더 밀려 좌심실 충만이 오히려 줄어든다. 노르에피네프린은 체혈압을 올려 우관상동맥 관류압을 되살리고 우심실 수축력을 높인다 [[harrison-21: 279장 p.2099]] [[harrison-21: 279장 p.2100]].
- 혈전용해가 효과를 내는 길은 세 가지다 — 폐동맥을 막는 혈전을 녹이고, 폐고혈압을 악화시키는 세로토닌 등 매개물 분비를 끊고, 골반·다리의 원천 혈전을 녹여 재발을 줄인다 [[harrison-21: 279장 p.2100]]. 이득이 출혈 위험을 넘는 것은 우심실 사슬이 이미 끝(저혈압)에 닿았을 때다.
