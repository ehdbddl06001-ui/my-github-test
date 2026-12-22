---
id: cn.em.sepsis.initial-resuscitation-bundle
type: concept
topic: Emergency Medicine
see_also: [Infectious Disease, Pulmonology]
date: 2026-11-20
updated: 2026-12-22
version: 2
outline: h304            # 기본틀 슬롯(content/outline/subjects.yaml) — 해리슨 21판 304장 → 22판 315장 Sepsis and Septic Shock(응급의학과 책)
confidence: medium
review_status: unreviewed
note_form: 2             # 판형 2(2026-09-25) — 기본틀 빈 슬롯으로 쓴 정리본(오답 연결 없음)
title: "패혈 쇼크 — 첫 한 시간: 배양·항생제·수액·승압제"
objective: "패혈증·패혈 쇼크를 알아본 뒤 첫 처치(젖산 측정·항생제 전 혈액배양·광범위 항생제·결정질액·승압제와 목표 평균동맥압)의 시점과 선택을 고른다"
objective_kind: 다음 처치
condition: 패혈증(sepsis) · 패혈 쇼크(septic shock)
exams: [kmle, usmle]
summary:
  - "결론: 쇼크 가능성이면 배양 뒤 광범위 항생제 1시간 안, 결정질액 30 mL/kg, 수액 뒤 저혈압이면 노르에피네프린(MAP 65, 65세 이상 60–65)."
  - "시험 단서: 감염+저혈압·의식 변화·핍뇨·젖산 >2 mmol/L(septic shock), 수액에도 승압제가 필요하다."
  - "왜: 쇼크에서는 적절한 항생제가 한 시간 늦을 때마다 사망이 는다 — 쇼크 없는 패혈증에서는 이 관련이 약하다."
  - "배양은 항생제를 늦추지 않을 때만(약 45분 안) 먼저 — 못 얻어도 항생제를 미루지 않는다."
  - "쓰지 않는 것: 도파민 1차·전분(starch) 수액·CVP 8–12 같은 고정 목표. 승압제는 중심정맥관을 기다리지 않는다."
pitfalls:
  - contrast: "혈액배양 결과가 나올 때까지 항생제 보류?"
    point: "배양은 항생제 전에 채취하되, 그 때문에 항생제가 늦어지면 안 된다(약 45분 넘게 늦추지 않음). 배양을 얻지 못해도 항생제를 시작한다 [[ssc-2021: Rec. 11–12 rationale(배양 best practice)]] [[harrison-22: 314장 p.2315]]."
  - contrast: "쇼크 없는 패혈증 의심도 무조건 1시간 안 항생제?"
    point: "쇼크가 없고 감염 여부가 불확실하면 3시간 안에 감염·비감염 원인을 빠르게 가린 뒤, 감염 의심이 남으면 항생제를 준다. 1시간 기준은 쇼크 가능성(SSC 는 패혈증 가능성이 높을 때도)이다 [[ssc-2021: Rec. 12–15]] [[harrison-22: 315장 p.2320]]."
  - contrast: "패혈 쇼크의 첫 승압제로 도파민?"
    point: "1차는 노르에피네프린이다(α1 혈관수축이 강하고 심박수 영향이 적다). 도파민·에피네프린은 노르에피네프린을 구할 수 없을 때의 대안이며 부정맥에 주의한다 [[ssc-2021: Rec. 37]] [[harrison-22: 314장 p.2315]]."
  - contrast: "중심정맥관을 넣은 뒤에 승압제 시작?"
    point: "MAP 를 빨리 회복하도록 말초정맥(팔오금 또는 그보다 몸쪽)으로 짧게 시작하고, 계속 필요하면 중심정맥관으로 옮긴다 [[ssc-2021: Rec. 44]]."
  - contrast: "패혈 쇼크 = 수축기 혈압 <90 mm Hg?"
    point: "Sepsis-3 의 패혈 쇼크는 저혈량이 없는데도 MAP ≥ 65 mm Hg 를 지키려고 승압제가 필요하고 젖산 >2 mmol/L 인 상태다. 수축기 <90 은 1991 정의다 [[sepsis3-2016: Clinical Criteria to Identify Septic Shock]] [[harrison-22: 315장 p.2316]]."
  - contrast: "수액량은 CVP 8–12 mm Hg 를 맞출 때까지?"
    point: "CVP 8–12 · ScvO2 >70 % 같은 프로토콜 목표는 사망률을 낮추지 못해 권하지 않는다. 첫 30 mL/kg 뒤에는 수동 하지 거상·일회박출량 변화·모세혈관 재충혈 같은 동적 지표로 되풀이해 판단한다 [[harrison-22: 315장 p.2322]] [[ssc-2021: Rec. 6]]."
tables:
  - id: first-hour
    section: "선택 — 인지 직후의 다섯 가지"
    title: "패혈증 · 패혈 쇼크 — 무엇을 언제(SSC 2021 권고 강도)"
    role: treatment
    span: full
    columns: ["항목", "언제 · 누구에게", "무엇을", "SSC 2021 강도"]
    rows:
      - ["젖산", "패혈증 의심 즉시", "측정. 높으면 낮추는 쪽으로 소생을 이끈다 — 다른 원인과 임상 맥락을 함께 본다", "소생 지표로 사용: 약(근거 낮음) [[ssc-2021: Rec. 7]]"]
      - ["혈액배양(+다른 부위)", "항생제 전", "항생제를 늦추지 않을 때만(약 45분 안) 먼저 채취", "best practice(2016 진술 유지) [[ssc-2021: 배양 best practice]]"]
      - ["항생제", "쇼크 가능성 · 패혈증 가능성 높음: 즉시, 이상적으로 1시간 안 / 쇼크 없는 불확실 패혈증: 3시간 안 / 감염 가능성 낮고 쇼크 없음: 미루고 관찰", "감염 부위가 불분명하면 원인균에 모두 듣는 광범위 항생제", "1시간: 강(쇼크 근거 낮음) · 3시간: 약 · 보류: 약 [[ssc-2021: Rec. 12–15]]"]
      - ["수액", "패혈증으로 인한 저관류 또는 패혈 쇼크", "결정질액 최소 30 mL/kg 를 3시간 안에. 균형 결정질액(젖산 링거) > 생리식염수. 전분 금지", "30 mL/kg: 약(근거 낮음) · 결정질액 1차: 강 · 균형액: 약 · 전분 금지: 강(근거 높음) [[ssc-2021: Rec. 5]] [[ssc-2021: Rec. 32–35]]"]
      - ["승압제", "적절한 수액 뒤에도 저혈압", "노르에피네프린 1차 → MAP 65 mm Hg 목표. 부족하면 바소프레신 추가, 그다음 에피네프린. 말초로 먼저 시작해도 된다", "노르에피네프린: 강 · MAP 65: 강(중등) · 바소프레신·에피네프린·말초 시작: 약 [[ssc-2021: Rec. 9]] [[ssc-2021: Rec. 37–39]] [[ssc-2021: Rec. 44]]"]
    note: "강도는 ssc-2021 원문의 등급 줄을 그대로 옮겼다. 해리슨 315장 p.2320–2323 의 서술(1시간 항생제 · 30 mL/kg · 노르에피네프린 → 바소프레신 → 에피네프린 · MAP ≥ 65)과 방향은 같다 — 다른 곳은 「시험 쟁점」 절. 2026년 개정에서 바뀐 권고는 시험 쟁점 Z5."
  - id: empiric
    section: "항생제 — 감염 부위가 불분명할 때"
    title: "경험적 항생제 — 위험 인자로 더하기"
    role: comparison
    span: column
    columns: ["위험", "선택", "근거"]
    rows:
      - ["녹농균(Pseudomonas) 가능성 낮음", "그람음성: 3세대 세팔로스포린(세프트리악손 · 세포탁심)", "[[harrison-22: 315장 p.2320]]"]
      - ["녹농균 가능성", "세페핌 · 피페라실린-타조박탐 · 카바페넴(이미페넴 · 메로페넴)", "[[harrison-22: 315장 p.2320]]"]
      - ["고도 내성 그람음성(과거 감염 · 집락)", "그람음성 항생제 두 가지", "[[harrison-22: 315장 p.2320]]"]
      - ["MRSA 위험(잦은 의료 노출 · 병원 발생)", "반코마이신 또는 리네졸리드 추가 — 위험 낮으면 추가하지 않는다", "[[harrison-22: 315장 p.2320]] [[ssc-2021: Rec. 17–18]]"]
      - ["진균 위험 높음(최근 복부 수술 · 정맥 영양 · 여러 부위 칸디다 집락)", "에키노칸딘 — 위험 낮으면 일상적 항진균제를 쓰지 않는다", "[[harrison-22: 315장 p.2320]] [[ssc-2021: Rec. 22–23]]"]
    note: "β-락탐을 반코마이신보다 먼저, 첫 투여 뒤 β-락탐 연장 주입을 고려한다. 부위별 처방은 해리슨 표 315-1(p.2321)."
criteria:
  - id: sepsis3-sepsis
    name: 패혈증(Sepsis-3)
    kind: 정의
    population: "감염이 의심되거나 확인된 성인"
    statement: "감염에 대한 조절되지 않은 숙주 반응으로 생긴 생명을 위협하는 장기 기능 이상. 임상적으로 SOFA 점수가 기저치에서 2점 이상 오른 경우(기저 SOFA 는 기존 장기 기능 이상이 없으면 0) — 병원 사망 약 10 % [[sepsis3-2016: Definition of Sepsis · Clinical Criteria to Identify Patients With Sepsis]]"
    exceptions: "SIRS 2개 이상 기준과 「중증 패혈증(severe sepsis)」이라는 말은 버렸다. SOFA·qSOFA 를 채우지 못해도 감염 검사·치료를 미루지 않는다 [[sepsis3-2016: Controversies and Limitations]]"
    source: sepsis3-2016
    basis: current
    exams: [kmle, usmle]
  - id: sepsis3-shock
    name: 패혈 쇼크(Sepsis-3)
    kind: 정의
    population: "패혈증 성인"
    statement: "저혈량이 없는데도 MAP ≥ 65 mm Hg 를 유지하려면 승압제가 필요하고 혈청 젖산 >2 mmol/L(18 mg/dL) — 병원 사망 40 % 넘음 [[sepsis3-2016: Clinical Criteria to Identify Septic Shock]]"
    exceptions: "젖산을 잴 수 없으면 저혈압과 다른 저관류 소견(모세혈관 재충혈 지연 등)으로 작업 진단한다 [[sepsis3-2016: Controversies and Limitations]]"
    source: sepsis3-2016
    basis: current
    exams: [kmle, usmle]
  - id: qsofa
    name: qSOFA(병원 밖 · 응급실 · 병동)
    kind: 위험 선별
    population: "감염이 의심되는 성인(ICU 밖)"
    statement: "호흡수 ≥ 22회/분 · 의식 변화(GCS <15) · 수축기 혈압 ≤ 100 mm Hg 중 2개 이상이면 나쁜 경과 가능성이 높다 — 장기 기능 이상을 더 찾고 치료를 올리는 신호 [[sepsis3-2016: Screening for Patients Likely to Have Sepsis]]"
    exceptions: "qSOFA 는 패혈증의 정의가 아니다. SSC 2021 은 SIRS·NEWS·MEWS 에 비해 민감도가 낮아 단독 선별 도구로 쓰지 말라고 강하게 권고한다 [[ssc-2021: Rec. 2 rationale]]"
    source: sepsis3-2016
    basis: current
    exams: [kmle, usmle]
change_log:
  - {date: 2026-12-22, type: guideline_update, section: "시험 쟁점", source: "SSC 2026 (PMID 41869847)", before: "SSC 2021 기준 — 모든 성인 MAP 65", after: "SSC 2026 — 65세 이상은 MAP 60–65 제안, qSOFA 단독 선별 대신 NEWS · SIRS 등", summary: "패혈증 국제 지침이 2026년에 개정되었다. 1시간 항생제 · 30 mL/kg · 노르에피네프린은 그대로다."}
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 315: Sepsis and Septic Shock · Chapter 314: Approach to the Patient with Shock"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 315장 Sepsis and Septic Shock(Strich JR, Chertow DS), p.2316–2324 · 314장 Approach to the Patient with Shock, p.2309–2316"
    checked_at: 2026-11-20
    checked: "드라이브 22판 장별 문서 H22_315 를 p.2316~2323(급성 신손상 절 앞)까지 읽음 — p.2316 Sepsis-1(SIRS 4개, 패혈 쇼크 = 수액에도 수축기 <90 또는 기저 대비 ≥40 감소)·Sepsis-2·Sepsis-3 정의, 역학(미국 입원 성인 약 6 %, 사망 약 15 %, 패혈 쇼크 최대 40 %), 감염 부위(요로 48.9 %·호흡기 32.9 %) · p.2317 위험 인자, SOFA 6개 장기 · p.2317–2319 병태(PAMP·DAMP·PRR, 내피 활성·당질층 붕괴·혈관 누출, 응고병증, NO 혈관확장, 적절한 산소 전달에도 미토콘드리아 기능 이상) · p.2320 임상·초기 검사(혈구·화학·간·젖산·응고·소변, 항생제 전 배양), 25 % 가 모방 질환, Sepsis-3 운영 기준(SOFA ≥2 상승, 패혈 쇼크 = 수액에도 MAP >65 유지에 승압제+젖산 >2), qSOFA(SSC 2021 은 어떤 선별 도구도 우선 권하지 않음), 초기 처치·6시간 안 ICU, 쇼크에서 1시간 지연마다 사망 7–8 % 증가·쇼크면 1시간 안 경험적 항생제, 쇼크 없는 패혈증은 시간-사망 관련 미확립·불확실하면 평가 뒤 3시간 안, 경험적 항생제 선택(녹농균 여부·두 가지 그람음성·MRSA 반코마이신/리네졸리드·β-락탐 먼저·연장 주입·고위험 진균 에키노칸딘), 감염원 조절·감염 카테터 제거 · p.2321 표 315-1 부위별 경험적 항생제 · p.2322 표 315-2(심혈관: 균형 결정질액 약 30 mL/kg, 노르에피네프린→바소프레신→에피네프린, 승압제 지속 시 하이드로코티손 200 mg/일, LVEF 저하면 도부타민 추가 또는 에피네프린 단독), 저혈압 기전, 패혈성 심근병증, 동맥관 조기 삽입, 결정질액 > 교질액·대량 뒤 알부민, 균형액 > 생리식염수, 전분 금지, 30 mL/kg 를 5–10분 볼루스로·말기 신부전·수축기 심부전은 맞지 않을 수 있음, CVP 8–12·ScvO2 >70 %·소변 ≥0.5 mL/kg/h 프로토콜 목표 비권고, 동적 평가(모세혈관 재충혈·수동 하지 거상·POCUS), 모세혈관 재충혈 대 젖산 목표 시험 28일 사망 차이 없음 · p.2323 노르에피네프린 1차·MAP ≥65, 바소프레신 2차·에피네프린 3차, 제한 대 자유 수액 시험(1563명) 90일 사망 차이 없음, 심근 기능 이상 시 도부타민, 하이드로코티손 200 mg/일(50 mg 6시간마다), ARDS SpO2 90–96 %·고유량 비강 산소·고평부압 <30·6–8 mL/kg. 314장은 p.2314–2315(SSC 30 mL/kg 인용, 배양 못 얻어도 항생제 지연 금지, 패혈증 배제 시 항생제 중단, 도파민 1차 아님)만 이 정리본에 인용"
    verified: text
  - id: ssc-2021
    org: "Society of Critical Care Medicine · European Society of Intensive Care Medicine (Evans L, Rhodes A, Alhazzani W, et al.)"
    title: "Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021"
    kind: guideline
    year: 2021
    citation: "Intensive Care Med 2021;47(11):1181-1247 (동시 게재 Crit Care Med 2021;49(11):e1063-e1143, PMID 34605781)"
    doi: "10.1007/s00134-021-06506-y"
    pmid: "34599691"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8486643/"
    checked_at: 2026-11-20
    checked: "PMC8486643 전문(PubMed MCP)에서 선별 · 초기 소생 · MAP · ICU 입실 · 감염(항생제 시점 · 선택 · 배양) · 수액 · 승압제 · 강심제 · 감시 · 스테로이드 절의 권고문과 등급 줄, 근거 설명을 읽음 — Rec.1 수행 개선·선별(강), qSOFA 단독 선별 도구로 쓰지 않음(강 · 근거 설명: qSOFA 는 SIRS 보다 특이적이나 민감도 낮음), 젖산은 사전 확률을 바꾸는 보조 검사(약), Rec.4 즉시 소생(best practice), Rec.5 저관류·쇼크에 3시간 안 결정질액 최소 30 mL/kg(약 · 근거 낮음 · 2016 권고는 관찰 연구 근거, 다른 용량을 비교한 전향 연구 없음), Rec.6 동적 지표(약), Rec.7 젖산 감소로 소생 유도(약), Rec.8 모세혈관 재충혈(약 · ANDROMEDA-SHOCK), Rec.9 MAP 65(강 · 중등), Rec.10 6시간 안 ICU(약), Rec.11 대체 진단 재평가, Rec.12 쇼크 가능성 또는 패혈증 가능성 높음 → 즉시 · 이상적으로 1시간 안(강 · 쇼크 근거 낮음/쇼크 없음 매우 낮음), Rec.13–14 쇼크 없는 가능 패혈증 → 빠른 평가 · 3시간 안(약), Rec.15 감염 가능성 낮으면 보류(약), 시간-사망 관련은 쇼크에서 강하고 쇼크 없을 때 약함(관찰 연구), 배양은 항생제를 크게 늦추지 않으면(<45분) 먼저(2016 best practice 유지), Rec.16 프로칼시토닌으로 시작 결정하지 않음(약), Rec.18 MRSA 위험 낮으면 MRSA 범위 넣지 않음(약), Rec.22–23 진균 위험 높으면 항진균(약)·낮으면 쓰지 않음(약), Rec.32 결정질액 1차(강), Rec.33 균형 결정질액(약), Rec.34 대량 뒤 알부민(약), Rec.35 전분 쓰지 않음(강 · 높음), Rec.37 노르에피네프린 1차(강 — 근거 설명 문단의 「strong recommendation」), 노르에피네프린 없을 때 에피네프린·도파민 대안·부정맥 주의, Rec.38 바소프레신 추가(약 · 보통 노르에피네프린 0.25–0.5 μg/kg/분에서), Rec.39 에피네프린 추가(약), Rec.41 심장 기능 이상+지속 저관류 → 도부타민 추가 또는 에피네프린 단독(약), Rec.43 동맥관(약), Rec.44 말초로 승압제 시작(약 · 팔오금 또는 그보다 몸쪽 정맥, 짧게), Rec.58 승압제 지속 시 정맥 스테로이드(약 · 하이드로코티손 200 mg/일, 노르에피네프린·에피네프린 ≥0.25 μg/kg/분을 4시간 이상 쓴 뒤). PMC 텍스트에서 권고문의 「recommend/suggest」 동사가 빠져 있어 강도는 각 권고 아래 등급 줄로 확인했다. Rec.2·3·17 권고문 자체는 텍스트에서 빠져 근거 설명 문단으로 확인했다. Hour-1 묶음의 구성 요소 원문은 읽지 않았다(근거 설명에 「젖산은 SSC Hour-1 묶음의 일부」라는 언급만 봄)"
    verified: text
  - id: sepsis3-2016
    org: "Society of Critical Care Medicine · European Society of Intensive Care Medicine (Singer M, Deutschman CS, Seymour CW, et al.)"
    title: "The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3)"
    kind: consensus
    year: 2016
    citation: "JAMA 2016;315(8):801-810"
    doi: "10.1001/jama.2016.0287"
    pmid: "26903338"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4968574/"
    checked_at: 2026-11-20
    checked: "PMC4968574 전문(PubMed MCP)을 처음부터 끝까지 읽음 — SIRS 기준의 한계(감염 ICU 환자 8명 중 1명은 SIRS 2개 미만), 패혈증 = 감염에 대한 조절되지 않은 숙주 반응으로 생긴 생명 위협 장기 기능 이상, SOFA 기저 대비 ≥2(기저는 기존 장기 기능 이상 없으면 0, 병원 사망 약 10 %), 「중증 패혈증」 불필요, qSOFA(GCS <15 의식 변화 · 수축기 ≤100 · 호흡수 ≥22, ICU 밖 AUROC 0.81, 젖산 추가는 예측력 개선 없음), 패혈 쇼크 = 수액에도 MAP ≥65 유지에 승압제 + 젖산 >2 mmol/L(위험 보정 사망 42.3 %, >4 mmol/L 이면 49.7 %), 젖산 측정 불가 시 저혈압+모세혈관 재충혈 지연 등으로 작업 진단, qSOFA·SOFA 는 단독 정의가 아니며 기준 미달이 감염 검사·치료를 늦추면 안 됨, 패혈 쇼크 구분은 역학적 의미가 크고 진료는 바뀌지 않아야 함"
    verified: text
  - id: ssc-2026
    org: "Society of Critical Care Medicine · European Society of Intensive Care Medicine"
    title: "Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2026"
    kind: guideline
    year: 2026
    citation: "Crit Care Med 2026 (2026-04-01)"
    doi: "10.1097/CCM.0000000000007075"
    pmid: "41869847"
    checked_at: 2026-12-22
    checked: "Surviving Sepsis Campaign 공식 누리집의 2026 성인 권고문 대조(2026-12-22, 학술지 전문은 열지 못함) — 30 mL/kg 3시간 유지(조건부), 65세 이상 MAP 60–65(조건부) · 그 밖 65(강), 항생제 시점 유지(쇼크 · 가능성 높음 1시간 / 가능 3시간), 선별 도구 NEWS · NEWS2 · MEWS · SIRS 를 qSOFA 단독보다 권고, 결정질액 단독을 알부민 추가보다 제안, 경험적 항진균제 쓰지 않기를 제안, 노르에피네프린 1차"
    verified: text
diagram:
  title: "패혈증 인지 — 배양에서 승압제까지"
  nodes:
    - {id: start, kind: start, text: "감염 의심 + 새 장기 기능 이상"}
    - {id: labs, kind: step, text: "젖산 측정 · 항생제 전 혈액배양(늦추지 않게)"}
    - {id: shock, kind: decision, text: "저혈압 · 젖산 상승 — 쇼크 가능?"}
    - {id: likely, kind: decision, text: "패혈증 가능성 높음?"}
    - {id: eval, kind: info, text: "3시간 안 감염 · 비감염 원인을 빠르게 평가"}
    - {id: abx3, kind: end, text: "감염 의심이 남으면 3시간 안 항생제"}
    - {id: abx1, kind: step, text: "광범위 항생제 즉시 — 1시간 안"}
    - {id: perf, kind: decision, text: "저관류 · 저혈압?"}
    - {id: watch, kind: end, text: "감염원 조절 · 재평가 · 항생제 축소"}
    - {id: fluid, kind: step, text: "결정질액 30 mL/kg — 3시간 안"}
    - {id: map, kind: decision, text: "수액 뒤에도 MAP < 65?"}
    - {id: ne, kind: alert, text: "노르에피네프린(말초 가능) → MAP 65 · 모자라면 바소프레신"}
    - {id: dyn, kind: end, text: "동적 지표 · 모세혈관 재충혈로 수액 재평가"}
  edges:
    - {from: start, to: labs}
    - {from: labs, to: shock}
    - {from: shock, to: abx1, label: "예"}
    - {from: shock, to: likely, label: "아니오"}
    - {from: likely, to: abx1, label: "높음"}
    - {from: likely, to: eval, label: "불확실"}
    - {from: eval, to: abx3}
    - {from: abx1, to: perf}
    - {from: perf, to: fluid, label: "예"}
    - {from: perf, to: watch, label: "아니오"}
    - {from: fluid, to: map}
    - {from: map, to: ne, label: "예"}
    - {from: map, to: dyn, label: "아니오"}
diagram_notes:
  - "도식은 판단 순서다 — 실제로는 패혈증·패혈 쇼크를 응급으로 보고 치료와 소생을 즉시 함께 시작한다 [[ssc-2021: Rec. 4]]."
  - "30 mL/kg 는 말기 신부전·수축기 심부전 환자에게 맞지 않을 수 있다 — 볼루스마다 반응을 다시 본다 [[harrison-22: 315장 p.2322]]."
  - "노르에피네프린을 말초로 시작하면 팔오금 또는 그보다 몸쪽 정맥에 짧게만 두고, 계속 필요하면 중심정맥관으로 옮긴다 [[ssc-2021: Rec. 44]]."
  - "승압제가 계속 필요하면 하이드로코티손 200 mg/일(50 mg 6시간마다)을 더한다 [[harrison-22: 315장 p.2323]] [[ssc-2021: Rec. 58]]. 심장 기능 저하로 저관류가 남으면 도부타민 추가 또는 에피네프린 단독 [[ssc-2021: Rec. 41]]."
  - "감염이 확인되지 않으면 다른 진단을 계속 찾고, 다른 원인이 드러나면 경험적 항생제를 끊는다 [[ssc-2021: Rec. 11]] [[harrison-22: 314장 p.2315]]."
checks:
  - q: "폐렴 환자가 수액 2 L 뒤에도 MAP 58 mm Hg, 젖산 4.2 mmol/L 다. Sepsis-3 진단과 다음 약은?"
    a: "패혈 쇼크(수액에도 MAP 65 유지에 승압제 필요 + 젖산 >2). 노르에피네프린을 시작해 MAP 65 를 목표로 하고, 중심정맥관을 기다리지 않고 말초로 시작해도 된다."
  - q: "혈액배양 채취가 1시간 넘게 늦어질 것 같은 패혈 쇼크 환자에서 할 일은?"
    a: "배양을 기다리지 않고 광범위 항생제를 먼저 준다 — 배양은 항생제를 크게(약 45분) 늦추지 않을 때만 먼저 채취한다."
  - q: "열·빈호흡은 있으나 혈압·젖산이 정상이고 감염 여부가 불확실한 환자의 항생제 시점은?"
    a: "쇼크 없는 가능 패혈증 — 3시간 안에 감염·비감염 원인을 빠르게 평가하고 감염 의심이 남으면 그 안에 항생제를 준다."
figures_none: "시점·약 선택·수치 기준을 고르는 처치 목표 — 판독할 영상 소견이 시험 단서가 아니다"
---

## 판단 — 왜 쇼크에서 항생제 시계가 가장 빠른가
- 초기 처치 가운데 생존과 가장 분명하게 이어진 것은 **적절한 항생제를 일찍** 주는 일이다. 세균성 패혈 쇼크에서는 쇼크를 알아본 뒤 한 시간 늦을 때마다 사망이 약 7–8 % 는다고 추정된다 [[harrison-22: 315장 p.2320]].
- 쇼크가 없는 패혈증에서는 항생제 시점과 사망의 관련이 확립되지 않았다 — 그래서 진단이 불확실하면 시간을 정해 놓고 평가한 뒤 준다 [[harrison-22: 315장 p.2320]] [[ssc-2021: Rec. 12–15]].
- 배양은 원인균과 항생제 범위를 정하는 근거라 항생제 **전에** 채취하지만, 배양 때문에 항생제가 늦어지는 것이 더 해롭다 [[ssc-2021: 배양 best practice]] [[harrison-22: 314장 p.2315]].
- 혈압은 수액으로 먼저 채우고, 적절한 수액 뒤에도 낮으면 승압제로 올린다 — 첫 승압제는 노르에피네프린, 목표는 MAP 65 mm Hg 다 [[harrison-22: 315장 p.2322–2323]] [[ssc-2021: Rec. 9]].

## 기전 — 감염에서 장기 기능 이상과 쇼크로
- 국소 감염에서는 염증·항염증·회복 반응이 균형을 이루지만, 패혈증에서는 병원체 성분(PAMP)과 손상 세포에서 나온 물질(DAMP)이 패턴 인식 수용체를 통해 과한 면역 반응을 일으켜 멀리 떨어진 장기까지 손상한다 [[harrison-22: 315장 p.2317]].
- 혈관 내피가 활성화되면 당질층(glycocalyx)이 무너지고 세포 사이 결합이 풀려 **혈관 밖으로 체액이 샌다** — 간질 부종으로 산소 확산 거리가 늘고 조직 관류가 준다. 내피의 NO 대사 변화가 **전신 혈관확장**을 일으킨다 [[harrison-22: 315장 p.2319]].
- 저혈압은 세동맥 확장 + 정맥 확장·체액 이동으로 인한 정맥 환류 감소에서 온다. 초기에는 심박수·심박출량이 올라 보상하고, 진행하면 혈관 평활근이 카테콜아민에 반응하지 않는 불응성 쇼크가 된다. 패혈 쇼크의 절반까지는 심근 기능도 떨어진다 [[harrison-22: 315장 p.2322]].
- 그래서 처치가 셋으로 나뉜다 — 원인 제거(항생제·감염원 조절), 줄어든 혈관 내 용적 채우기(결정질액), 넓어진 혈관 조이기(노르에피네프린). 젖산 상승은 저관류·세포 대사 이상을 함께 반영하는 표지라 정의와 소생 지표에 모두 쓰인다 [[sepsis3-2016: Clinical Criteria to Identify Septic Shock]] [[ssc-2021: Rec. 7]].

## 선택 — 인지 직후의 다섯 가지
- 표가 젖산·배양·항생제·수액·승압제를 시점·대상·권고 강도와 함께 놓는다. 초기 검사는 혈구(감별 포함)·기본 화학·간 기능·젖산·응고·소변 검사이고, 의심 부위 영상으로 감염원을 찾는다 [[harrison-22: 315장 p.2320]].
- **수액**: 결정질액이 교질액보다 먼저이고, 균형 결정질액(젖산 링거)이 생리식염수보다 낫다 — 생리식염수는 고염소성 대사산증·콩팥 혈관수축과 관련된다. 전분 수액은 중증 콩팥 손상·사망과 관련돼 쓰지 않는다 [[harrison-22: 315장 p.2322]] [[ssc-2021: Rec. 32–35]].
- **음성 결과의 한계**: 젖산 단독으로는 패혈증을 넣거나 빼기에 민감도·특이도가 모자라다 — 사전 확률을 바꾸는 보조 검사다 [[ssc-2021: Rec. 3 rationale]]. 혈압이 정상이어도 젖산 상승은 장기 저관류를 알릴 수 있다는 의견이 있었으나 Sepsis-3 는 젖산 단독을 쇼크로 보지 않았다 [[sepsis3-2016: Controversies and Limitations]].

## 항생제 — 감염 부위가 불분명할 때
- 감염 부위·예상 균·지역사회 대 의료 관련 노출·과거 감염과 항생제·지역 내성·면역 상태와 중증도를 고려한다. 부위가 불분명하면 원인 가능성이 있는 모든 균에 시험관 감수성이 높은 광범위 항생제를 고르고, 위험 인자에 따라 표처럼 더한다 [[harrison-22: 315장 p.2320]].
- 감염원 조절(복강 내 농양·장 천공·폐쇄성 신우신염·담관염·괴사성 연조직 감염)은 가능한 한 빨리 한다. 감염이 의심되는 카테터는 뺀다 [[harrison-22: 315장 p.2320]] [[ssc-2021: Rec. 27]].
- 배양·임상 경과를 보고 매일 범위 축소를 검토한다 — 적절한 감염원 조절이 됐으면 짧은 치료 기간을 택한다 [[harrison-22: 315장 p.2321]] [[ssc-2021: Rec. 29–30]].

## 권고와 예외
- 첫 30 mL/kg 뒤 수액은 고정 목표(CVP 8–12 mm Hg · ScvO2 >70 % · 소변 ≥0.5 mL/kg/h)가 아니라 동적 지표(수동 하지 거상·일회박출량 변화·POCUS·모세혈관 재충혈)를 되풀이해 정한다 [[harrison-22: 315장 p.2322]] [[ssc-2021: Rec. 6]] [[ssc-2021: Rec. 8]].
- 결정질액을 많이 받은 환자에게는 알부민을 더할 수 있다(2021 약 권고) [[ssc-2021: Rec. 34]] — 2026 개정은 처음부터 알부민을 더하기보다 결정질액만 쓰는 쪽을 제안한다 [[ssc-2026]].
- 바소프레신은 노르에피네프린 용량을 계속 올리는 대신 더한다 — 보통 노르에피네프린 0.25–0.5 μg/kg/분에서 시작한다 [[ssc-2021: Rec. 38]].
- 승압제가 계속 필요하면 정맥 하이드로코티손을 쓴다 — 쇼크 회복을 앞당기지만 사망률 효과는 분명하지 않고 근력 약화가 늘었다 [[ssc-2021: Rec. 58]].
- 동맥관으로 혈압을 연속 측정하고(가능한 한 빨리), ICU 가 필요하면 6시간 안에 입실시킨다 [[ssc-2021: Rec. 43]] [[ssc-2021: Rec. 10]].
- 국내 응급의학 교과서·KMLE 해설의 「묶음」 구성은 대조하지 않았다(검토 항목).

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 30 mL/kg 의 권고 강도와 투여 방식** — 시험 기준: SSC 2021 은 패혈증 저관류·패혈 쇼크에 결정질액 **최소 30 mL/kg 를 3시간 안에** — 약한 권고(근거 낮음) [[ssc-2021: Rec. 5]] / 다른 기준: 해리슨 22판은 「약 30 mL/kg 를 5–10분 볼루스로」 쓰고 말기 신부전·수축기 심부전에는 맞지 않을 수 있다고 덧붙이며 [[harrison-22: 315장 p.2322]], 쇼크 장은 SSC 가 「최소 30 mL/kg 를 권고한다」고만 인용한다 [[harrison-22: 314장 p.2314]] / 왜 다른가: SSC 는 다른 용량을 비교한 전향 연구가 없고 관찰 연구에 근거해 강도를 약하게 매겼다. 해리슨은 강도 없이 실무 서술로 옮겼다. 5–10분 볼루스 속도는 SSC 원문에서 찾지 못했다 [[ssc-2021: Rec. 5 rationale]] / 시험에서는: 숫자(30 mL/kg · 3시간)는 KMLE·USMLE 모두 그대로 쓰되, 「심부전·말기 신부전 환자에게도 반드시 30 mL/kg」 같은 보기는 틀린 쪽으로 본다(이 칸은 정리자 판단).
- **Z2 충돌 · 1시간 항생제의 대상** — 시험 기준: SSC 2021 은 **쇼크 가능성이 있거나 패혈증 가능성이 높으면** 즉시, 이상적으로 1시간 안(강한 권고) [[ssc-2021: Rec. 12]] / 다른 기준: 해리슨 22판은 1시간 기준을 **의심되거나 확인된 패혈 쇼크**에만 걸고, 쇼크 없는 패혈증은 진단이 불확실할 때 평가 뒤 3시간 안이라고 쓴다 [[harrison-22: 315장 p.2320]] / 왜 다른가: 시간-사망 관련이 쇼크에서 강하고 쇼크 없을 때 약하다는 근거는 같지만, SSC 는 「가능성 높은 패혈증」을 쇼크 쪽 시계에 넣었다(쇼크 없는 패혈증 강도는 근거 매우 낮음) [[ssc-2021: Rec. 12–15 rationale]] / 시험에서는: 패혈 쇼크 = 1시간은 두 출처가 같다. 쇼크 없는 「가능성 높은」 패혈증 문항은 SSC 기준(즉시)으로 답하는 것이 안전하다 — KMLE 국내 해설은 대조하지 않았다(검토 항목, 이 칸은 정리자 판단).
- **Z3 새 근거 · qSOFA 의 자리** — 시험 기준: qSOFA ≥2 는 나쁜 경과를 예측하는 신호이지 패혈증의 정의·단독 선별 도구가 아니다 — SSC 2021 은 단독 선별 도구로 쓰지 말라고 강하게 권고 [[ssc-2021: Rec. 2 rationale]] [[sepsis3-2016: Controversies and Limitations]] / 다른 기준: 해리슨 쇼크 장은 「Sepsis-3 는 가장 위중한 패혈증 환자를 찾는 데 qSOFA 사용을 권했다」고 쓴다 [[harrison-22: 314장 p.2313]] / 왜 다른가: Sepsis-3 는 예측 도구로 만들었고 선별 도구로서의 분석은 하지 않았다. 이후 연구에서 SIRS 보다 특이적이나 민감도가 낮았다 [[ssc-2021: Rec. 2 rationale]] / 시험에서는: 「qSOFA 2점 미만이므로 패혈증이 아니다 · 항생제 보류」는 틀린 보기다(KMLE · USMLE 공통).
- **Z4 맥락 · 패혈 쇼크 정의의 판** — 시험 기준: Sepsis-3 — 저혈량이 없는데도 MAP ≥65 유지에 승압제 + 젖산 >2 mmol/L [[sepsis3-2016: Clinical Criteria to Identify Septic Shock]] / 다른 기준: 1991 Sepsis-1 — 수액에도 수축기 <90 mm Hg 또는 기저 대비 ≥40 mm Hg 감소, SIRS 2개 이상+감염 = 패혈증, 「중증 패혈증」 단계 [[harrison-22: 315장 p.2316]] / 왜 다른가: SIRS 는 감염 없는 입원 환자에도 흔하고(변별력 낮음) 감염+장기 부전 환자 8명 중 1명을 놓쳤다 [[sepsis3-2016: Sepsis]] / 시험에서는: 현행 정의는 Sepsis-3. 옛 문항·국내 해설에 SIRS·「중증 패혈증」이 남아 있을 수 있다 — 대조하지 않았다(검토 항목).
- **Z5 새 근거 · SSC 2026 개정** — 시험 기준: 쇼크면 1시간 안 항생제 · 결정질액 30 mL/kg · 노르에피네프린 1차 · MAP 65 는 2021 · 2026 이 같다 [[ssc-2021: Rec. 9]] [[ssc-2026]] / 다른 기준: SSC 2026 은 ① 65세 이상은 MAP 60–65 를 제안 ② 선별에 qSOFA 하나만 쓰지 않고 NEWS · NEWS2 · MEWS · SIRS 를 권고 ③ 처음에는 알부민을 더하지 않고 결정질액만 ④ 경험적 항진균제를 일상적으로 쓰지 않기를 제안한다 [[ssc-2026]] / 왜 다른가: 2021 뒤의 시험을 반영한 개정이다 / 시험에서는: 틀이 같아 답은 바뀌지 않는다. 고령 환자에서 「MAP 를 75–85 로 올린다」는 보기는 더 분명히 틀린 쪽이다(이 칸은 정리자 판단).
