---
id: cn.ortho.femoral-neck-fracture.arthroplasty-rationale
type: concept
topic: Orthopedics
see_also: [Geriatrics]
date: 2026-09-23
updated: 2026-10-08
version: 4
outline: ortho.lower-limb            # 기본틀 슬롯(content/outline/subjects.yaml) — 정형외과 손 슬롯 「하지 골절과 탈구」(해리슨 대조 대상 아님)
confidence: medium
roots: [cn.anat.bone-blood-supply.retrograde-avn]
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "넙다리뼈목 골절 — 고령 전위면 치환, 이유는 골두 혈류"
objective: "고령의 전위된 관절낭 안 넙다리뼈목 골절에서 내고정 대신 관절치환술을 고르는 근거가 골두 혈류 차단(불유합·무혈성괴사)임을 설명하고, 골다공증·나이·관절면 침범이 왜 일차 근거가 아닌지, 관절낭 밖(돌기 사이) 골절은 왜 내고정하는지 가른다"
objective_kind: 기전
condition: 전위된 관절낭 안 넙다리뼈목 골절(고령)
exams: [kmle, usmle]
summary:
  - "결론: 고령의 전위된 관절낭 안 넙다리뼈목 골절은 골두 혈류가 끊겨 내고정 대신 관절치환술(반치환·전치환)을 한다."
  - "시험 단서: 낙상 뒤 다리 짧아짐·바깥 회전 + X선 넙다리뼈목 골절선·전위(가든 3·4, displaced femoral neck fracture)."
  - "왜: 골두 혈류의 대부분인 지지대(retinacular) 분지가 관절낭 안 목을 따라 올라가 전위 골절에 끊긴다 → 불유합·무혈성괴사."
  - "부수 요인: 골다공증·나이 — 같은 골다공증이라도 관절낭 밖(돌기 사이) 골절은 혈류가 보존돼 내고정한다."
  - "젊으면 응급 정복·내고정(인공물 수명). 고령은 독립 보행·인지 양호·활동적이면 전치환, 아니면 반치환."
criteria:
  - id: hip-fx-classification
    name: 관절낭 안 vs 밖 — 첫 갈림길
    kind: 정의
    population: "낙상 뒤 엉덩관절 골절"
    statement: "골절선이 넙다리뼈목(관절낭 안)에 있으면 골두 혈류 손상 위험이 크고, 돌기 사이·돌기 아래(관절낭 밖)에 있으면 혈류가 보존된다 [[?rockwood-9]]"
    exceptions: "목 바닥(basicervical) 골절은 해부학적으로 경계에 있어 관절낭 밖처럼 다루는 경우가 많다 — 세부는 원문 미대조"
    source: rockwood-9
    basis: current
    exams: [kmle, usmle]
  - id: displaced-fnf-elderly
    name: 고령의 전위된 넙다리뼈목 골절 — 관절치환술
    kind: 치료 기준
    population: "전위된(가든 3·4형) 관절낭 안 넙다리뼈목 골절, 고령"
    statement: "내고정보다 관절치환술(반치환 또는 전치환)을 권한다 — 내고정은 불유합·무혈성괴사·재수술이 많다 [[?aaos-hip-2021]] [[?faith-2017]]"
    exceptions: "젊은 환자의 전위 골절은 골두를 살리려 응급 정복·내고정을 한다 — 치환 인공물의 수명이 환자보다 짧기 때문이다"
    source: aaos-hip-2021
    basis: current
    exams: [kmle, usmle]
  - id: tha-vs-hemi
    name: 전치환 vs 반치환
    kind: 치료 권고
    population: "관절치환술을 하기로 한 고령의 전위 넙다리뼈목 골절"
    statement: "독립 보행이 가능하고 인지가 좋은 활동적 환자는 전치환술을 고려할 수 있다. HEALTH 무작위 시험에서 전치환과 반치환의 2년 재수술률은 유의한 차이가 없었고 전치환의 기능 이득은 작았다 [[?health-2019]]"
    exceptions: "인지 저하·낮은 활동·심한 동반 질환에서는 탈구 위험이 낮고 수술이 짧은 반치환술이 낫다"
    source: health-2019
    basis: current
    exams: [kmle, usmle]
  - id: extracapsular-fixation
    name: 관절낭 밖(돌기 사이) 골절 — 내고정
    kind: 치료 기준
    population: "돌기 사이·돌기 아래 골절"
    statement: "골두 혈류가 보존되므로 골다공증이 있어도 골수강내 금속정 또는 활주 고나사로 내고정한다 [[?aaos-hip-2021]] [[?rockwood-9]]"
    exceptions: "불안정형(역사선·돌기 아래 확장)은 활주 고나사보다 골수강내 금속정이 선호된다 — 세부는 원문 미대조"
    source: aaos-hip-2021
    basis: current
    exams: [kmle, usmle]
sources:
  - id: aaos-hip-2021
    org: "American Academy of Orthopaedic Surgeons"
    title: "Management of Hip Fractures in Older Adults — Evidence-Based Clinical Practice Guideline"
    kind: guideline
    year: 2021
    url: "https://www.aaos.org/quality/quality-programs/lower-extremity-programs/hip-fractures-in-the-elderly/"
    checked_at: 2026-09-23
    checked: "학회명·제목·연도만 확인(원문 미대조 — 검토 항목). 이 컨테이너는 외부 원문 접근이 막혀 「전위 넙다리뼈목 골절에서 관절치환술 권고」「돌기 사이 골절의 고정 방법」 문구·권고 등급을 대조하지 못했다"
    verified: citation
  - id: faith-2017
    org: "FAITH Investigators"
    title: "Fracture fixation in the operative management of hip fractures (FAITH): an international, multicentre, randomised controlled trial"
    kind: trial
    year: 2017
    citation: "Nauth A, Creek AT, Zellar A, et al (FAITH Investigators). Lancet 2017;389(10078):1519-1527"
    doi: "10.1016/S0140-6736(17)30066-1"
    url: "https://doi.org/10.1016/S0140-6736(17)30066-1"
    checked_at: 2026-09-23
    checked: "서지만 확인(원문 미대조 — 검토 항목). 내고정 뒤 재수술률 수치는 기억에 의존해 본문에 적지 않았다. DOI 는 접근이 막혀 확인하지 못한 값이다"
    verified: citation
  - id: health-2019
    org: "HEALTH Investigators"
    title: "Total Hip Arthroplasty or Hemiarthroplasty for Hip Fracture"
    kind: trial
    year: 2019
    citation: "Bhandari M, Einhorn TA, Guyatt G, et al (HEALTH Investigators). N Engl J Med 2019;381(23):2199-2208"
    doi: "10.1056/NEJMoa1906190"
    url: "https://doi.org/10.1056/NEJMoa1906190"
    checked_at: 2026-09-23
    checked: "서지만 확인(원문 미대조 — 검토 항목). 「2년 재수술률 차이 없음·기능 이득 작음」은 초록 기억에 의존한 요약이며 수치는 적지 않았다"
    verified: citation
  - id: rockwood-9
    org: "Wolters Kluwer"
    title: "Rockwood and Green's Fractures in Adults, 9th ed. — Femoral Neck Fractures / Intertrochanteric Fractures"
    kind: textbook
    year: 2020
    citation: "Tornetta P III, Ricci WM, Ostrum RF, et al (eds). Rockwood and Green's Fractures in Adults, 9th ed. Wolters Kluwer; 2020. 넙다리뼈목 골절·돌기 사이 골절 장(장 번호·인쇄쪽 미확인)"
    checked_at: 2026-09-23
    checked: "서지만 확인(원문 미대조 — 검토 항목). 골두 혈류 해부(안쪽넙다리휘돌이동맥·지지대 분지)와 가든 분류의 서술 위치는 대조하지 못했다"
    verified: citation
tables:
  - id: hip-fx-intra-vs-extra
    title: "관절낭 안 vs 밖 — 혈류가 치료를 가른다"
    role: comparison
    span: full
    section: "선택 — 골절 위치·전위·나이로 고르는 수술"
    columns: ["구분", "관절낭 안(넙다리뼈목)", "관절낭 밖(돌기 사이·돌기 아래)", "비고"]
    rows:
      - ["골두 혈류", "지지대 분지가 골절선을 지남 → 전위되면 끊김 [[?rockwood-9]]", "보존됨", "치료 논리의 출발점"]
      - ["치유", "불유합·무혈성괴사 흔함(활액이 골절면을 씻고 골막 없음)", "해면골이 많아 유합이 잘 됨", "—"]
      - ["비전위(가든 1·2)", "내고정(유관나사 등) — 혈류가 남아 있을 가능성", "—", "고령이라도 비전위면 고정 시도"]
      - ["전위(가든 3·4), 고령", "관절치환술(반치환 또는 전치환) [[?aaos-hip-2021]] [[?faith-2017]]", "골수강내 금속정 또는 활주 고나사 내고정 [[?aaos-hip-2021]]", "골다공증이 있어도 밖이면 고정"]
      - ["전위, 젊음", "응급 정복·내고정(골두 살리기)", "내고정", "인공물 수명 문제"]
      - ["체중부하", "치환술 뒤 즉시 가능", "고정 뒤 대개 즉시·조기 허용", "고령 와상 합병증 예방"]
    note: "가든 분류는 전위 정도(1·2 비전위, 3·4 전위)이고, 치료를 가르는 것은 「전위 여부 × 나이 × 활동」이다. 출처는 모두 원문 미대조(†)."
  - id: tha-vs-hemi-table
    title: "전치환 vs 반치환 — 누구에게 무엇을"
    role: treatment
    span: column
    section: "선택 — 골절 위치·전위·나이로 고르는 수술"
    columns: ["구분", "전치환술", "반치환술"]
    rows:
      - ["대상", "독립 보행·인지 양호·활동적 [[?health-2019]]", "인지 저하·낮은 활동·심한 동반 질환"]
      - ["장점", "비구 연골 마모 없음, 기능 이득(작음)", "수술 짧고 탈구 적음"]
      - ["단점", "탈구 위험·수술 시간", "비구 마모·장기 통증"]
    note: "HEALTH 시험에서 2년 재수술률은 두 군에 유의한 차이가 없었다 [[?health-2019]] — 「활동적이면 전치환」은 절대 규칙이 아니라 선호다."
pitfalls:
  - contrast: "골다공증 vs 골두 혈류"
    point: "골다공증은 나사의 고정력을 떨어뜨려 고정 실패에 기여하는 부수 요인이지 수술 방법을 가르는 일차 근거가 아니다. 같은 골다공증이라도 관절낭 밖(돌기 사이) 골절은 혈류가 보존돼 골수강내 금속정·활주 고나사로 내고정한다 [[?aaos-hip-2021]]. 방법을 가르는 것은 뼈의 질이 아니라 **골절 위치(관절낭 안)와 전위가 골두 혈류를 끊었는가**다 [[?rockwood-9]]."
    exception: "심한 골다공증은 치환술의 인공물 고정 방식(시멘트 사용)이나 돌기 사이 골절의 금속정 선택에는 영향을 준다 — 「무엇을 할지」가 아니라 「어떻게 할지」의 요인이다."
    covers: ["kmle-2026-1094:A"]
  - contrast: "고령이라 짧은 수술?"
    point: "관절치환술은 내고정보다 수술 시간·출혈이 오히려 많다. 고령이라서 짧은 수술을 고른다면 유관나사 고정이 맞았을 것이므로 논리가 거꾸로다. 고령이 치환 쪽으로 기우는 진짜 이유는 ① 골두 혈류 손상 뒤 재수술을 감당하기 어렵고 ② 인공물 수명이 여생을 덮으며 ③ 즉시 체중부하로 와상 합병증을 줄이기 때문이다 [[?faith-2017]] [[?aaos-hip-2021]]."
    exception: "젊은 환자는 같은 전위 골절이라도 인공물 수명 때문에 골두를 살리려 응급 정복·내고정을 한다."
    covers: ["kmle-2026-1094:B"]
  - contrast: "관절낭 안 vs 밖 — 정복이 어려우니 치환?"
    point: "큰돌기·작은돌기가 온전한 넙다리뼈목 중간의 골절선은 관절낭 안이다. 관절낭 밖(돌기 사이) 골절은 혈류가 좋아 내고정하며, 「정복이 어려워서 치환」은 안·밖 개념을 뒤집은 것이다. 치환을 고르는 이유는 정복의 난이도가 아니라 정복해도 골두가 살지 못한다는 점이다 [[?rockwood-9]]."
    exception: "돌기 사이 골절이라도 내고정이 실패해 불유합·고정물 파손이 온 뒤에는 구제 수술로 치환술을 한다."
    covers: ["kmle-2026-1094:D"]
  - contrast: "관절면 침범 — 관절염이 곧 생기니 치환?"
    point: "넙다리뼈목 골절선은 관절연골면을 지나지 않는다. 관절염은 골두괴사가 진행한 뒤 이차적으로 생길 수 있을 뿐 치환을 택하는 일차 근거가 아니다."
    exception: "이미 진행된 엉덩관절 골관절염이 함께 있으면 전치환술 쪽으로 기울이는 부수 요인이 된다."
    covers: ["kmle-2026-1094:E"]
diagram:
  title: "엉덩관절 골절 — 무엇이 수술 방법을 정하나"
  nodes:
    - {id: start, kind: start, text: "낙상 뒤 엉덩이 통증 · 다리 짧아짐·바깥 회전"}
    - {id: info, kind: info, text: "골반 전후·측면 X선 — 안 보이면 MRI·CT"}
    - {id: site, kind: decision, text: "골절선이 관절낭 안(넙다리뼈목)인가?"}
    - {id: extra, kind: end, text: "혈류 보존 → 골수강내 금속정·활주 고나사 내고정"}
    - {id: disp, kind: decision, text: "전위됐는가?(가든 3·4)"}
    - {id: nondisp, kind: end, text: "비전위(가든 1·2) → 내고정(유관나사 등)"}
    - {id: age, kind: decision, text: "나이·여생·활동은?"}
    - {id: young, kind: end, text: "응급 정복·내고정 — 골두 살리기"}
    - {id: arthro, kind: decision, text: "관절치환술 — 활동적·인지 양호인가?"}
    - {id: tha, kind: end, text: "전치환술 고려(즉시 체중부하)"}
    - {id: hemi, kind: end, text: "반치환술(즉시 체중부하)"}
  edges:
    - {from: start, to: info}
    - {from: info, to: site, label: "위치·전위 확인 뒤"}
    - {from: site, to: extra, label: "관절낭 밖"}
    - {from: site, to: disp, label: "관절낭 안"}
    - {from: disp, to: nondisp, label: "비전위"}
    - {from: disp, to: age, label: "전위"}
    - {from: age, to: young, label: "젊음"}
    - {from: age, to: arthro, label: "고령"}
    - {from: arthro, to: tha, label: "예"}
    - {from: arthro, to: hemi, label: "아니오"}
diagram_notes:
  - "관절낭 밖(돌기 사이·돌기 아래) 골절은 골두 혈류가 보존돼 골다공증이 심해도 내고정한다."
  - "젊은 환자가 전위 골절에서도 골두를 살리는 이유는 인공물 수명이 여생보다 짧기 때문이다 — 혈류 손상의 생물학은 같다."
  - "「고령」의 절대 기준은 없다 — 여생·활동·골질·동반 질환을 함께 본다. 시험은 대개 70–80대를 준다."
  - "비전위 목 골절도 고령에서 내고정 뒤 이차 전위·괴사가 생길 수 있어 치환을 고르는 기관도 있다 — 이 예외의 근거는 원문 미대조."
  - "전치환 vs 반치환은 선호의 문제다. HEALTH 시험에서 2년 재수술률 차이가 없었다 [[?health-2019]]."
  - "수술 시점: 고령 엉덩관절 골절은 내과적 안정화 뒤 되도록 24–48시간 안에 수술한다 — 지연은 합병증·사망을 늘린다(권고 문구는 원문 미대조 [[?aaos-hip-2021]])."
  - "수술 뒤: 즉시 체중부하·조기 보행, 정맥혈전 예방, 골다공증 치료(재골절 예방), 낙상 평가 — 골절 자체보다 이것이 예후를 정한다."
checks:
  - q: "엉덩관절 골절에서 첫 갈림길은?"
    a: "골절선이 관절낭 안(넙다리뼈목)인가 밖(돌기 사이·돌기 아래)인가 — 골두 혈류가 다치는지를 정한다."
  - q: "고령의 전위된 넙다리뼈목 골절에서 관절치환술을 고르는 가장 중요한 근거는?"
    a: "골두 혈류(안쪽넙다리휘돌이동맥 지지대 분지)가 끊겨 내고정해도 불유합·무혈성괴사·재수술이 흔하기 때문."
  - q: "골다공증은 이 결정에서 어떤 자리인가?"
    a: "고정 실패에 기여하는 부수 요인. 같은 골다공증이라도 관절낭 밖 골절은 내고정한다."
  - q: "돌기 사이 골절의 표준 치료는?"
    a: "골수강내 금속정 또는 활주 고나사 내고정 — 혈류가 보존돼 유합이 잘 된다."
  - q: "전치환술을 고려하는 고령 환자의 조건은?"
    a: "독립 보행·인지 양호·활동적. 그렇지 않으면 반치환술(짧고 탈구 적음)."
variants:
  - id: v1
    context: "같은 목표, 다른 조건 — 관절낭 밖 골절"
    stem: "82세 여자가 넘어진 뒤 왼쪽 엉덩이 통증으로 왔다. X선에서 큰돌기와 작은돌기 사이를 지나는 골절선이 있고 목은 온전하다. 골밀도 T 점수 −3.1 이다. 가장 적절한 수술은?"
    choices: ["A. 반치환술", "B. 전치환술", "C. 골수강내 금속정 또는 활주 고나사 내고정", "D. 유관나사 3개 고정", "E. 보존 치료"]
    answer: "C"
    explanation: "돌기 사이(관절낭 밖) 골절은 골두 혈류가 보존돼 골다공증이 심해도 내고정이 표준이다. 치환은 관절낭 안 전위 골절의 논리이고, 유관나사는 목 골절의 고정법이며, 보존 치료는 고령의 와상 합병증을 부른다."
    kind: application
  - id: v2
    context: "같은 목표, 다른 조건 — 젊은 환자의 전위 골절"
    stem: "28세 남자가 오토바이 사고로 오른쪽 엉덩관절 통증을 호소한다. X선에서 넙다리뼈목의 완전 전위 골절(가든 4형)이다. 다른 손상은 없다. 가장 적절한 치료는?"
    choices: ["A. 반치환술", "B. 전치환술", "C. 응급 정복과 내고정", "D. 견인 뒤 6주 보존 치료", "E. 2주 뒤 대기 수술"]
    answer: "C"
    explanation: "젊은 환자는 인공물 수명이 여생보다 짧아 골두를 살리려 응급 정복·내고정을 한다. 전위 목 골절의 혈류 손상 위험은 같지만 대응이 다르다 — 빨리 정복해 남은 혈류를 지키고, 괴사가 오면 그때 치환을 논의한다."
    kind: application
  - id: v3
    of: kmle-2026-1094
    flip: true
    changed: "골절선이 관절낭 안 넙다리뼈목(가든 4형) → 관절낭 밖 큰돌기·작은돌기 사이(목·골두 온전), 계획이 관절치환에서 골수강내 금속정 내고정으로 ⇒ 골두 혈류가 보존되어, 고정 실패를 좌우하는 주된 요인이 골두 혈류 차단에서 골다공증(나사 고정력)으로"
    context: "같은 80세 낙상 환자, 골절 위치 하나만 관절낭 밖으로 옮긴 변형"
    stem: "81세 여자가 부엌에서 미끄러져 넘어진 뒤 왼쪽 엉덩이가 아파 일어서지 못해 응급실에 왔다. 넘어지기 전에는 혼자 장을 보러 다녔고 고혈압 약만 먹는다. 왼쪽 다리가 짧아지고 바깥으로 돌아가 있으며 발등동맥 맥박과 발가락 감각·운동은 정상이다. 엉덩관절 X선에서 골절선이 큰돌기에서 작은돌기로 비스듬히 지나고 넙다리뼈목과 골두는 온전하다. 지난해 골밀도 T-점수는 −2.9 였다. 혈색소 11.6 g/dL, 크레아티닌 0.8 mg/dL, 심전도는 정상 동리듬이다. 정형외과는 골수강내 금속정으로 내고정하기로 했다. 이 수술 뒤 고정 실패(골두 안 나사가 밀려 나오는 것)의 위험을 가장 크게 좌우하는 이 환자의 요인은?"
    choices: ["A. 골다공증으로 뼈가 나사를 붙잡는 힘이 약한 것", "B. 고령이라 마취·수술 시간을 줄여야 하는 것", "C. 골두로 가는 혈류가 끊겨 불유합·골두괴사가 흔한 것", "D. 골절선이 관절낭 밖에 있어 정복이 어려운 것", "E. 골절이 관절면을 지나 관절염이 곧 생기는 것"]
    answer: "A"
    explanation: "골절선이 돌기 사이(관절낭 밖)로 옮겨 가면 골두로 가는 지지대 혈관이 골절선을 지나지 않아 혈류가 보존된다 — 그래서 골다공증이 있어도 치환이 아니라 내고정을 하고, 불유합·골두괴사는 이 골절의 주된 문제가 아니다. 내고정을 택한 이상 결과를 좌우하는 것은 뼈가 고정물을 붙잡는 힘이며, T-점수 −2.9 의 골다공증이 고정 실패에 기여한다(심한 골다공증은 금속정 선택 같은 「어떻게 고정할지」의 요인이 된다). 관절낭 밖이라는 사실은 정복을 어렵게 하는 이유가 아니라 혈류가 보존되는 이유이고, 돌기 사이 골절은 관절면을 지나지 않는다."
    kind: application
  - id: v4
    of: kmle-2026-1094
    flip: false
    changed: "80세 여자·오른쪽·가든 4형·집 안 낙상 → 77세 남자·왼쪽·골두 바로 아래 가든 3형·화장실 낙상, 검사 제시 순서 바꿈(관절낭 안 전위 골절은 그대로) ⇒ 답은 그대로 골두 혈류 차단"
    context: "겉모습만 바꾼 변형 — 결정 단서(관절낭 안·전위)는 같다"
    stem: "77세 남자가 새벽에 화장실에 가다 넘어져 왼쪽 엉덩이 통증으로 걷지 못해 119로 왔다. 엉덩관절 X선에서 골두 바로 아래 넙다리뼈목(관절낭 안)에 골절선이 있고 골두가 어긋나 있다(가든 3형). 큰돌기·작은돌기는 온전하다. 골밀도 T-점수는 −2.6 이다. 평소 아내와 매일 공원을 걸었고 당뇨병 약을 먹는다. 왼쪽 다리가 짧고 바깥으로 돌아가 있으며 발의 맥박·감각·운동은 정상이다. 정형외과는 나사 고정 대신 인공 관절로 바꾸는 수술을 계획했다. 이 결정의 가장 중요한 근거는?"
    choices: ["A. 골절이 관절면을 지나 관절염이 곧 생기기 때문", "B. 골두로 가는 혈류가 끊겨 불유합·골두괴사가 흔하기 때문", "C. 골다공증으로 나사의 고정력이 약하기 때문", "D. 골절선이 관절낭 밖에 있어 정복이 어렵기 때문", "E. 고령이라 마취·수술 시간을 줄여야 하기 때문"]
    answer: "B"
    explanation: "나이·성별·쪽·가든 형(3형)·내원 경위가 바뀌었지만 결정 단서는 같다 — 골절선이 관절낭 안 넙다리뼈목이고 골두가 전위되어 안쪽넙다리휘돌이동맥의 지지대 분지가 끊긴다. 그래서 내고정 뒤 불유합·무혈성괴사·재수술이 흔해 고령의 전위 목 골절은 치환술로 바꾼다. 골다공증은 고정 실패에 기여하는 부수 요인일 뿐(같은 골다공증의 돌기 사이 골절은 내고정한다), 골절선은 관절낭 밖이 아니며 관절면을 지나지도 않는다."
    kind: application
figures_rejected:
- asset: FRACATLAS-IMG0002337
  reason: 데이터 라벨이 「엉덩관절 X선 골절」까지만 — 이 정리본의 핵심인 관절낭 안(경부)·밖(전자간) 구분이 라벨에 없다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13480871_figure2-0-0-372-330.jpg
  kind: radiograph
  at: 가르는 소견 — 위치·전위·나이
  shows: 전위된 대퇴경부(골두하) 골절 — 수술 전 골반 전후면
  look_for:
  - 골두 바로 아래에서 경부가 끊기고 원위 골편이 위로 올라감(관절낭 안)
  - 반대쪽 엉덩관절의 경부 모양과 견준다
  label: '「Preoperative (A) and postoperative (B) radiographs of the hip. The preoperative pelvic radiograph shows a displaced subcapital femoral neck fracture, and the postoperative image demonstrates a hemiarthroplasty.」 — The first report of hypohidrotic ectodermal dysplasia caused by a novel mutation and accompanied with pathological femoral neck fracture: A case report'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'The first report of hypohidrotic ectodermal dysplasia caused by a novel mutation and accompanied with pathological femoral neck fracture: A case report. Medicine'
  doi: 10.1097/MD.0000000000050191
  credit: 'The first report of hypohidrotic ectodermal dysplasia caused by a novel mutation and accompanied with pathological femoral neck fracture: A case report. Medicine (Baltimore). 2026 Aug 14;105(33):e50191. doi: 10.1097/MD.0000000000050191 (CC BY) — Figure 2.'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13480871/
  asset: PMC-PMC13480871_Figure2
  privacy_check: X선 — 식별 문자 없음(R 표지만)
  crop: 0,0,372,330
---

## 판단 — 왜 관절치환술이 내고정보다 먼저인가
- 고령의 전위된 넙다리뼈목 골절에서 치환을 고르는 이유는 **골두 혈류**다 — 내고정으로 뼈를 맞춰도 살지 못할 골두라 불유합·무혈성괴사·재수술이 흔하다 [[?faith-2017]].
- 첫 갈림길은 「관절낭 안 vs 밖」이다. 같은 노인·같은 골다공증이라도 밖(돌기 사이)이면 고정, 안이고 전위면 치환이다 [[?aaos-hip-2021]].
- 골다공증·나이·수술 시간·관절면은 부수 요인이거나 논리가 거꾸로다(혼동 항목).
- 젊으면 살리고, 늙으면 바꾼다 — 같은 생물학에서 선택을 가르는 것은 인공물 수명이다.

## 기전 — 골두 혈류에서 불유합·괴사로
**정상 혈류.** 넙다리뼈 골두는 관절낭 속에 있어 골막이 없고, 혈액은 주로 안쪽넙다리휘돌이동맥(medial femoral circumflex artery)의 지지대(retinacular) 분지가 관절낭 안에서 목의 표면을 따라 올라가 공급한다. 원인대 동맥(둥근인대 동맥)은 성인에서 기여가 작고, 골수강 내 혈류는 골절선에서 끊긴다 [[?rockwood-9]].

**골절이 혈류를 끊는 기전.** 골절선이 목을 지나면 지지대 분지가 골절선을 가로지른다. 비전위면 혈관이 늘어나는 정도로 남을 수 있지만, 전위가 크면(가든 3·4형) 혈관이 찢기거나 꼬여 골두가 허혈에 빠진다. 관절낭 안 혈종은 관절낭 압력을 올려 남은 혈류마저 줄인다.

**허혈 골두가 붙지 않는 이유.** 관절낭 안 골절면은 활액에 씻겨 혈종·가골이 자리 잡지 못하고, 골막이 없어 골막성 가골도 없다. 그래서 내고정 뒤 **불유합**이 흔하고, 붙더라도 허혈 골두가 무너지는 **무혈성괴사(avascular necrosis)**가 뒤따르며, 그때마다 재수술이 필요하다 [[?faith-2017]]. 반면 돌기 사이 골절은 관절낭 밖이라 혈류가 보존되고 해면골이 많아 잘 붙는다.

## 가르는 소견 — 위치·전위·나이
엉덩관절 골절(hip fracture)은 골절선 위치에 따라 **관절낭 안**(넙다리뼈목: 골두 아래·목 중간·목 바닥)과 **관절낭 밖**(돌기 사이·돌기 아래)으로 나눈다 [[?rockwood-9]].
- **다리 짧아짐·바깥 회전**: 골절 원위부가 근육에 끌려 올라가고 바깥으로 돌아간다. 전위 골절의 전형 소견이며 비전위(감입) 골절은 이 소견이 약할 수 있다.
- **X선**: 골반 전후·엉덩관절 측면 X선으로 골절선 위치(목 vs 돌기 사이)와 전위(가든 분류)·분쇄를 읽는다. 큰돌기·작은돌기가 온전하고 골절선이 목 중간이면 관절낭 안이다. 보이지 않는 골절은 MRI(또는 CT)로 찾는다.
- **신경혈관**: 발등동맥 맥박·발가락 감각·운동이 정상인 것은 원위 손상이 없다는 뜻이지 골두 혈류와는 무관하다 — 골두 허혈은 진찰로 알 수 없다.
- **골밀도**: 골다공증은 골절의 원인이며 재골절 예방 치료의 근거이지만, 수술 방법을 가르는 일차 정보가 아니다.
- **비슷하지만 다르게 다루는 경우**: 비전위 목 골절(가든 1·2)은 혈류가 남아 있을 가능성이 있어 고령에서도 내고정(유관나사)을 시도한다. 젊은 환자의 전위 목 골절은 응급 정복·내고정으로 골두를 살린다. 병적 골절·전이는 고정보다 치환·광범위 절제가 선호될 수 있다.

## 선택 — 골절 위치·전위·나이로 고르는 수술
**치환술의 논리.** 살지 못할 골두를 붙이려 애쓰기보다 인공물로 바꾸면 불유합·괴사라는 실패 자체가 사라지고, 수술 다음 날부터 체중부하가 가능해 고령의 와상 합병증(폐렴·욕창·혈전·근력 소실)을 줄인다. 대가는 인공물의 수명·탈구·감염이다 — 젊은 환자에서 같은 선택을 하지 않는 이유다. 전치환술(total hip arthroplasty)과 반치환술(hemiarthroplasty)의 선택은 표와 같고, HEALTH 시험에서 두 방법의 2년 재수술률은 유의한 차이가 없었으며 전치환의 기능 이득은 작았다 [[?health-2019]].

**수술 전 평가.** 내과적 위험(심폐·항응고·섬망 위험)과 수술 전 기능(독립 보행·인지)을 남긴다 — 전치환 vs 반치환의 근거가 되고, 조기 수술(24–48시간 안)과 재활 계획의 바탕이 된다 [[?aaos-hip-2021]].

**공통.** 내과적 안정화 뒤 되도록 빨리 수술, 즉시 체중부하·조기 보행, 정맥혈전 예방, 섬망 예방, 골다공증 치료와 낙상 평가.

**반응 확인·재평가.** 치환술 뒤에는 탈구·감염·인공물 주위 골절을, 내고정 뒤에는 X선 추적으로 유합·이차 전위·괴사(수개월–2년)를 본다. 내고정 뒤 불유합·괴사가 오면 구제 치환술로 간다.

## 권고와 예외
- 전치환 vs 반치환은 선호의 문제이지 정답·오답이 아니다. 문항이 「활동적·인지 양호」를 주면 전치환 쪽이다.
- 비전위 목 골절도 고령에서 내고정 뒤 이차 전위·괴사가 생길 수 있어 치환을 고르는 기관도 있다 — 근거는 원문 미대조.
- 이 슬롯은 해리슨이 다루지 않는 자리라 해리슨 대조 대상이 아니다. AAOS 지침·FAITH·HEALTH·Rockwood 는 원문을 열지 못해 서지만 남겼다(검토 항목) — 수치(재수술률·괴사율)는 적지 않았다.

## (심화) 왜 비전위 골절은 고령에서도 고정하는가
비전위 골절은 지지대 분지가 늘어났을 뿐 끊기지 않았을 가능성이 크고, 고정이 성공하면 자기 관절을 지킨다 — 치환의 합병증(탈구·감염·인공물 수명)을 피할 수 있다. 실패(이차 전위·괴사)가 오면 그때 치환으로 구제하면 된다. 반면 전위 골절은 고정의 실패 확률이 너무 높아 「먼저 고정, 실패하면 치환」이 고령에서는 재수술·와상이라는 비용을 감당하지 못한다 [[?faith-2017]]. 즉 선택은 「고정 성공 확률 × 실패의 비용」으로 정해지고, 그 확률을 좌우하는 변수가 골두 혈류다.
