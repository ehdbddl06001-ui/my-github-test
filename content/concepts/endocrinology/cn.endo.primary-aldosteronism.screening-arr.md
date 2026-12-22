---
id: cn.endo.primary-aldosteronism.screening-arr
type: concept
topic: Endocrinology
see_also: [Cardiology, Nephrology]
date: 2026-12-22
updated: 2026-12-22
version: 1
outline: h386
roots_none: "알도스테론이 집합관에서 하는 일(나트륨 재흡수 · 칼륨 배설)을 다루는 기초 정리본이 아직 없다 — 생기면 뿌리로 잇는다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "원발성 알도스테론증 — 영상보다 알도스테론/레닌 비 먼저"
objective: "저칼륨혈증이 있는 고혈압이나 저항성 고혈압에서 혈장 알도스테론/레닌 비로 먼저 선별하고, 확진 검사를 할지 건너뛸지 정한 뒤 부신 CT 와 부신정맥 채혈로 넘어가는 순서를 지키며, 신동맥 협착 · 갈색세포종 · 쿠싱 증후군의 단서와 가른다"
objective_kind: 검사 선택
condition: 원발성 알도스테론증(일차성 알도스테론증, primary aldosteronism)
exams: [kmle, usmle]
summary:
  - "결론: 저칼륨 고혈압 · 저항성 고혈압의 첫 검사는 혈장 알도스테론/레닌 비(ARR)다. 확진, 부신 CT, 부신정맥 채혈은 그 뒤다."
  - "시험 단서: 이뇨제 없이 낮은 칼륨(spontaneous hypokalemia), 대사성 알칼리증, 약 3가지에도 높은 혈압."
  - "왜: CT 에 보이는 부신 결절은 호르몬을 내지 않는 우연종일 수 있어, 알도스테론 과다를 먼저 증명한다."
  - "ARR 이 양성이면 식염수 부하 같은 확진 검사를 한다. 자발 저칼륨 + 레닌 바닥 + 알도스테론 >20 ng/dL 이면 건너뛴다."
  - "부신정맥 채혈은 확진되고 수술을 원하는 환자에게 한다. 35세 미만의 전형적인 한쪽 선종은 예외다."
criteria:
  - id: arr-positive
    name: ARR 양성(선별)
    kind: 선별 기준
    population: "원발성 알도스테론증이 의심되는 고혈압 환자"
    statement: "ARR ≥30(알도스테론 ng/dL ÷ 레닌활성 ng/mL/h), 레닌활성 <1 ng/mL/h, 알도스테론 >15 ng/dL [[ksh-2026: 그림 12, p.56]]"
    exceptions: "기준은 자료마다 다르다. 미국내분비학회 2025: ARR >20, 레닌활성 ≤1, 알도스테론 ≥10(면역측정법) [[es-2025: 권고 3]]. 해리슨: ARR >750(알도스테론 pmol/L 로 계산) [[harrison-22: 398장 p.3061]]"
    source: ksh-2026
    basis: current
    exams: [kmle, usmle]
  - id: skip-confirmation
    name: 확진 검사를 건너뛰는 조건
    kind: 진단 기준
    population: "ARR 이 양성인 환자"
    statement: "자발 저칼륨혈증 + 알도스테론 >20 ng/dL + 레닌이 검출 한계 아래, 셋 모두 [[kes-2023: p.603]]"
    exceptions: "하나라도 빠지면 확진 검사로 간다. 해리슨도 뚜렷한 저칼륨 고혈압에 ARR 이 강한 양성이고 알도스테론이 높으면 대개 필요 없다고 본다 [[harrison-22: 398장 p.3061]]"
    source: kes-2023
    basis: current
    exams: [kmle, usmle]
  - id: saline-infusion
    name: 식염수 부하 검사 판정
    kind: 진단 기준
    population: "생리식염수 2 L 를 4시간 동안 맞은 뒤의 혈장 알도스테론"
    statement: "앉은 자세 >6 ng/dL 이면 확진. 누운 자세 >10 이면 가능성이 높고, 5–10 은 중간, <5 는 가능성이 낮다 [[kes-2023: 표 5, p.603]]"
    exceptions: "해리슨은 누운 자세의 선을 5 ng/dL 하나로 둔다 [[harrison-22: 398장 p.3061]]. 조절 안 되는 심한 고혈압, 콩팥 기능 저하, 심부전, 부정맥, 심한 저칼륨혈증에서는 하지 않는다 [[kes-2023: 표 5, p.603]]"
    source: kes-2023
    basis: current
    exams: [kmle, usmle]
  - id: avs-bypass
    name: 부신정맥 채혈을 건너뛸 수 있는 조건
    kind: 검사 적응증
    population: "확진되고 수술을 원하는 환자"
    statement: "35세 미만 + 알도스테론 >30 ng/dL 와 자발 저칼륨혈증 + CT 에서 한쪽 선종이고 반대쪽은 정상 [[kes-2023: p.606]]"
    exceptions: "해리슨은 35세 미만, CT 한쪽 병변, 가족형이 의심되지 않음의 세 가지로 적는다 [[harrison-22: 398장 p.3063]]"
    source: kes-2023
    basis: current
    exams: [kmle, usmle]
tables:
  - id: pa-steps
    title: "원발성 알도스테론증 — 검사 순서"
    role: comparison
    span: full
    section: "선택 — 선별, 확진, 영상, 부신정맥 채혈"
    columns: ["단계", "검사", "언제 하나", "건너뛰거나 바꾸는 조건"]
    rows:
      - ["1. 선별", "혈장 알도스테론과 레닌을 함께 재서 **ARR** 계산", "저칼륨 고혈압, 저항성 고혈압, 부신 우연종, 40세 전 발병, 가족력", "칼륨을 먼저 채운다. 스피로노락톤은 4–6주 전에 끊는다"]
      - ["2. 확진", "**식염수 부하**, 경구 염분 부하, 캡토프릴 부하, 플루드로코르티손 억제 가운데 하나", "ARR 이 양성일 때", "자발 저칼륨 + 알도스테론 >20 ng/dL + 레닌 검출 한계 아래면 건너뛴다"]
      - ["3. 영상", "**부신 CT**", "알도스테론 과다를 증명한 뒤", "건너뛰지 않는다. 큰 종괴와 암부터 확인한다"]
      - ["4. 한쪽 · 양쪽 구분", "**부신정맥 채혈**", "수술할 수 있고 환자가 원할 때", "35세 미만의 전형적인 한쪽 선종이면 바로 수술할 수 있다. 수술하지 않을 환자에게는 하지 않는다"]
      - ["5. 치료", "한쪽이면 복강경 부신절제, 양쪽이면 스피로노락톤", "구분이 끝난 뒤", "수술할 수 없거나 원하지 않으면 스피로노락톤"]
    note: "근거: [[harrison-22: 398장 p.3061–3063]] [[kes-2023: p.602–606, 그림 1 p.610]] [[ksh-2026: p.55–56]]."
  - id: secondary-htn-clues
    title: "단서로 고르는 첫 검사 — 이차성 고혈압"
    role: differential
    span: full
    section: "가르는 소견 — 어떤 단서가 어떤 검사를 부르나"
    columns: ["단서", "생각할 병", "첫 검사", "레닌", "알도스테론"]
    rows:
      - ["이뇨제 없는 저칼륨혈증, 대사성 알칼리증, 저항성 고혈압", "**원발성 알도스테론증**", "혈장 알도스테론/레닌 비", "낮다", "높다"]
      - ["복부 잡음, ACE 억제제나 안지오텐신 수용체 차단제를 쓴 뒤 크레아티닌 30 % 이상 상승", "신동맥 협착", "신장동맥 도플러 초음파 또는 CT · MR 혈관조영", "높다", "높다"]
      - ["발작처럼 오는 두통, 두근거림, 심한 땀", "갈색세포종", "혈장 유리 메타네프린 또는 24시간 소변 분획 메타네프린", "—", "—"]
      - ["쉽게 드는 멍, 폭 1 cm 넘는 자주색 선조, 몸쪽 근력 저하", "쿠싱 증후군", "1 mg 덱사메타손 억제, 24시간 소변 유리 코르티솔, 심야 침 코르티솔", "—", "—"]
      - ["감초를 많이 먹음, 또는 어릴 때부터 저칼륨 고혈압", "감초 섭취, 리들 증후군 등", "혈장 알도스테론/레닌 비", "낮다", "낮다"]
    note: "신동맥 협착 [[harrison-22: 56장 p.355]] [[ksh-2026: p.56]], 갈색세포종 [[harrison-22: 399장 p.3073–3074]], 쿠싱 증후군 [[harrison-22: 398장 p.3056–3058]], 레닌과 알도스테론이 모두 낮은 병 [[harrison-22: 398장 p.3061–3063]]. 심한 쿠싱 증후군도 저칼륨 고혈압을 만든다. 이때는 코르티솔이 무기질코르티코이드 수용체를 자극한다 [[harrison-22: 398장 p.3061]]."
diagram:
  title: "저칼륨 고혈압 · 저항성 고혈압 — 검사 순서"
  nodes:
    - {id: start, kind: start, text: "저칼륨 고혈압 또는 저항성 고혈압"}
    - {id: prep, kind: info, text: "칼륨을 채우고 알도스테론 · 레닌을 함께 잰다"}
    - {id: arr, kind: decision, text: "ARR 이 높고 레닌이 낮은가?"}
    - {id: other, kind: end, text: "다른 이차성 원인을 찾는다(감별 표)"}
    - {id: skip, kind: decision, text: "확진을 건너뛸 세 조건을 채우나?"}
    - {id: conf, kind: decision, text: "식염수 부하에도 안 눌리나?"}
    - {id: ct, kind: step, text: "부신 CT — 큰 종괴와 암부터 본다"}
    - {id: surg, kind: decision, text: "수술할 수 있고 원하는가?"}
    - {id: avs, kind: end, text: "부신정맥 채혈 → 한쪽이면 부신절제"}
    - {id: med, kind: end, text: "스피로노락톤으로 약물 치료"}
  edges:
    - {from: start, to: prep}
    - {from: prep, to: arr}
    - {from: arr, to: other, label: "아니오"}
    - {from: arr, to: skip, label: "예"}
    - {from: skip, to: ct, label: "모두 채움"}
    - {from: skip, to: conf, label: "하나라도 빠짐"}
    - {from: conf, to: ct, label: "안 눌림"}
    - {from: conf, to: other, label: "눌림"}
    - {from: ct, to: surg}
    - {from: surg, to: avs, label: "예"}
    - {from: surg, to: med, label: "아니오"}
diagram_notes:
  - "세 조건: 자발 저칼륨혈증, 알도스테론 >20 ng/dL, 레닌이 검출 한계 아래 [[kes-2023: p.603]]."
  - "칼륨이 낮은 채로 잰 ARR 이 음성이면 믿지 않는다. 칼륨을 채우고 다시 잰다 [[es-2025: 권고 3]]."
pitfalls:
  - contrast: "저칼륨 고혈압이면 부신 CT 부터 찍는다?"
    point: "CT 는 결절의 모양만 보여 주고 기능은 보여 주지 않는다. 부신 우연종은 40세의 1 %, 70세의 7 % 에서 보이고, 거꾸로 5 mm 보다 작은 병변은 CT 가 놓칠 수 있다 [[harrison-22: 398장 p.3061]] [[harrison-22: 398장 p.3063]]. ARR 과 확진 검사가 먼저다."
    exception: "확진되었거나 확진 검사를 건너뛸 조건을 모두 채웠으면 다음 검사가 CT 다."
    covers: ["kmle-2026-1542:E", "kmle-2026-1929:A", "usmle-2026-0221:B", "kmle-2026-1137:A"]
  - contrast: "한쪽인지 알아야 하니 부신정맥 채혈부터?"
    point: "부신정맥 채혈은 병이 있는지가 아니라 어느 쪽인지를 묻는 침습 검사다. 알도스테론 과다를 증명하고 CT 를 찍은 뒤, 수술할 환자에게만 한다 [[harrison-22: 398장 p.3061–3063]]."
    covers: ["kmle-2026-1929:B", "kmle-2026-1137:C"]
  - contrast: "저항성 고혈압이니 신장동맥 도플러?"
    point: "신동맥 협착도 저칼륨혈증을 만들 수 있다. 그러나 이때는 레닌이 높고, 복부 잡음이나 ACE 억제제를 쓴 뒤의 크레아티닌 상승이 붙는다 [[harrison-22: 56장 p.355]] [[ksh-2026: p.56]]. 이런 단서가 없으면 ARR 이 먼저다."
    covers: ["kmle-2026-1542:D", "usmle-2026-0221:D"]
  - contrast: "이차성 고혈압이니 메타네프린이나 코르티솔을 잰다?"
    point: "메타네프린은 발작성 두통 · 두근거림 · 땀이 있을 때, 코르티솔 검사는 멍 · 넓은 자주색 선조 · 몸쪽 근력 저하가 있을 때 먼저 낸다. 저칼륨혈증과 대사성 알칼리증만 있으면 알도스테론 쪽이다 [[harrison-22: 398장 p.3056–3061]] [[harrison-22: 399장 p.3074]]."
    exception: "원발성 알도스테론증으로 확인되고 부신 선종이 있으면 1 mg 덱사메타손 억제 검사를 제안한다. 코르티솔도 함께 나오는지 보려는 것이다 [[es-2025: 권고 8]]."
    covers: ["kmle-2026-1542:A", "kmle-2026-1542:C", "kmle-2026-1929:C", "kmle-2026-1929:D", "usmle-2026-0221:C", "usmle-2026-0221:E", "kmle-2026-1137:D", "kmle-2026-1137:E"]
exam_points:
  kmle: "칼륨이 낮은 고혈압에서 첫 검사는 혈장 알도스테론/레닌 비다. 비가 이미 높다고 나오면 세 조건(자발 저칼륨, 알도스테론 >20, 레닌 바닥)을 확인하고, 하나라도 빠지면 식염수 부하 검사를 고른다."
  usmle: "Resistant hypertension + hypokalemia + metabolic alkalosis → plasma aldosterone-to-renin ratio. 순서는 ARR → confirmatory test → adrenal CT → adrenal vein sampling(수술 후보)이다."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 398: Disorders of the Adrenal Cortex · Chapter 56: Fluid and Electrolyte Disturbances · Chapter 288: Hypertension · Chapter 399: Pheochromocytoma"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 398장 p.3054–3063 · 56장 p.355 · 288장 p.2139 · 399장 p.3073–3074"
    checked_at: 2026-12-22
    checked: "22판 본문 대조 — 398장: p.3054 알도스테론과 ENaC, p.3056–3058 쿠싱 증후군의 소견과 선별 검사, p.3061 저칼륨혈증 빈도 10–40 %, 선별 대상, 약 중단, ARR 기준, 식염수 부하 판정, 확진 생략, CT 의 한계, p.3062 그림 398-12(순서)와 표 398-4(약의 영향), p.3063 부신정맥 채혈 대상, 35세 미만 예외, 스피로노락톤, 리들 증후군, 부신 우연종 빈도. 56장 p.355 이차성 알도스테론증과 신동맥 협착. 288장 p.2139 CT 를 선별 검사로 함께 적은 문장. 399장 p.3073–3074 발작 3징과 메타네프린"
    verified: text
  - id: ksh-2026
    org: "대한고혈압학회"
    title: "2026년 고혈압 진료지침(제6판)"
    kind: guideline
    year: 2026
    citation: "대한고혈압학회 진료지침제정위원회. 2026년 고혈압 진료지침. p.55–56(권고 7, 그림 12)"
    url: "https://www.koreanhypertension.org/"
    checked_at: 2026-12-22
    checked: "지침 PDF 본문과 그림 대조 — p.55 선별 대상(권고 7), 무기질코르티코이드 수용체 길항제만 빼고 약을 계속 쓰면서 선별, 확진 검사의 문구, CT 와 부신정맥 채혈의 역할, p.56 그림 12 의 선별 기준과 확진 생략 조건, 신동맥 협착의 단서와 선별 검사"
    verified: text
  - id: kes-2023
    org: "대한내분비학회(Korean Endocrine Society)"
    title: "2023 Korean Endocrine Society Consensus Guidelines for the Diagnosis and Management of Primary Aldosteronism"
    kind: guideline
    year: 2023
    citation: "Ha J, Park JH, Kim KJ, et al. Endocrinol Metab (Seoul) 2023;38(6):597–618"
    doi: "10.3803/EnM.2023.1789"
    pmid: "37828708"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10765003/"
    checked_at: 2026-12-22
    checked: "본문 대조 — p.599 선별 대상 9가지, p.601 ARR 기준 30 과 표 3(약과 상태의 영향), p.602 표 4(영향이 적은 약)와 확진 검사 하나 이상, p.603 생략 조건과 표 5(판정 기준과 금기), p.604 CT 의 역할과 국내 466명 CT · 부신정맥 채혈 불일치 35.6 %, p.606 부신정맥 채혈 생략 조건, p.610 그림 1"
    verified: text
  - id: es-2025
    org: "Endocrine Society"
    title: "Primary Aldosteronism: An Endocrine Society Clinical Practice Guideline"
    kind: guideline
    year: 2025
    citation: "Adler GK, et al. J Clin Endocrinol Metab 2025;110(9):2453–2495"
    doi: "10.1210/clinem/dgaf284"
    pmid: "40658480"
    url: "https://academic.oup.com/jcem/article/110/9/2453/8196671"
    checked_at: 2026-12-22
    checked: "초록과, 본문의 앞부분(권고 1–9 와 그 설명)을 웹 추출본으로 확인 — 모든 고혈압 환자의 선별 제안, ARR 기준, 칼륨을 채운 뒤 재검, 억제 검사는 한쪽일 가능성이 중간이고 수술을 원할 때, 생략 조건, 부신 선종이 있을 때 1 mg 덱사메타손 억제 검사. 그림 2 와 정오표(PMID 40880123)는 읽지 못함"
    verified: text
checks:
  - q: "이뇨제를 먹지 않는 고혈압 환자의 칼륨이 2.9 mEq/L 이고 중탄산이 높다. 첫 검사는?"
    a: "혈장 알도스테론과 레닌을 함께 재서 비를 구한다."
    d: ["부신 CT 로 선종이 있는지 본다.", "부신정맥 채혈로 어느 쪽인지 가린다.", "신장동맥 도플러로 협착을 찾는다."]
  - q: "ARR 이 양성일 때 확진 검사를 건너뛰어도 되는 조합은?"
    a: "자발 저칼륨혈증, 알도스테론 >20 ng/dL, 레닌이 검출 한계 아래."
    d: ["ARR 이 30 을 넘고 약을 3가지 먹는 경우.", "부신 CT 에서 1 cm 결절이 보이는 경우.", "알도스테론은 정상이고 레닌만 낮은 경우."]
  - q: "확진된 50대 환자의 CT 에 한쪽 결절이 있다. 수술 전에 부신정맥 채혈을 하는 까닭은?"
    a: "그 결절이 호르몬을 내지 않는 우연종일 수 있기 때문이다."
    d: ["결절이 암인지 조직으로 확인해야 하기 때문이다.", "식염수 부하 검사의 거짓 양성을 거르기 때문이다.", "수술 뒤 저칼륨혈증을 예측하기 때문이다."]
variants:
  - id: v1
    context: "ARR 다음 단계 — 확진 검사가 필요 없는 환자"
    stem: "47세 남자가 고혈압으로 외래에 다닌다. 암로디핀만 먹고 있고 이뇨제나 감초를 먹은 적은 없다. 혈압 168/102 mmHg 이다. 처음 칼륨은 2.7 mEq/L 였고, 염화칼륨으로 3.9 mEq/L 까지 올린 뒤 아침에 피를 뽑았다. 알도스테론은 36 ng/dL 이고 레닌활성은 검출 한계 아래다. 크레아티닌은 0.9 mg/dL 이고 복부 잡음은 없다. 환자는 수술로 나을 수 있다면 수술을 원한다. 가장 알맞은 다음 검사는?"
    choices: ["A. 식염수 부하 검사", "B. 부신 CT", "C. 부신정맥 채혈", "D. 신장동맥 도플러 초음파", "E. 24시간 소변 유리 코르티솔"]
    answer: "B"
    explanation: "이뇨제 없이 저칼륨혈증이 있었고, 알도스테론이 20 ng/dL 을 넘으며, 레닌이 검출되지 않는다. 세 조건을 모두 채워 확진 검사는 필요 없다 [[kes-2023: p.603]]. 다음은 부신 CT 로 큰 종괴와 암을 먼저 확인한다. 부신정맥 채혈은 CT 뒤에 하고, 이 환자는 47세라 결절이 보여도 생략 대상이 아니다 [[harrison-22: 398장 p.3063]]."
    kind: application
  - id: v2
    context: "CT 에 한쪽 결절이 보일 때 — 바로 수술하지 않는 나이"
    stem: "56세 여자가 저항성 고혈압으로 검사를 받았다. 알도스테론/레닌 비가 높았고, 앉아서 한 식염수 부하 검사 뒤 알도스테론은 14 ng/dL 이었다. 부신 CT 에서 왼쪽에 1.3 cm 결절이 있고 오른쪽 부신은 정상이다. 지방이 많은 양성 결절로 보인다고 판독되었다. 심장과 폐 기능은 수술에 문제가 없고 환자는 수술을 원한다. 가장 알맞은 다음 단계는?"
    choices: ["A. 왼쪽 부신절제술", "B. 결절 바늘 생검", "C. 6개월 뒤 부신 CT", "D. 부신정맥 채혈", "E. 캡토프릴 부하 검사"]
    answer: "D"
    explanation: "식염수 부하 뒤 6 ng/dL 을 넘어 이미 확진되었으므로 억제 검사를 되풀이할 까닭이 없다 [[kes-2023: 표 5, p.603]]. 35세를 넘으면 기능 없는 우연종이 흔해, 왼쪽 결절이 알도스테론을 낸다고 단정할 수 없다. 수술 전에 부신정맥 채혈로 어느 쪽인지 확인한다 [[harrison-22: 398장 p.3063]]. 국내 466명에서 CT 와 부신정맥 채혈은 35.6 % 에서 어긋났다 [[kes-2023: p.604]]."
    kind: application
figures_none: "피검사 수치로 검사 순서를 정하는 목표다 — CT 그림은 이 판단의 단서가 아니라 오히려 먼저 고르기 쉬운 함정이다"
---

## 판단 — 혹을 찾기 전에 호르몬을 묻는다
- CT 는 「혹이 있는가」에 답하고, ARR 은 「알도스테론이 레닌과 따로 노는가」에 답한다. 진단은 뒤의 질문에서 시작한다.
- 국내 지침은 저칼륨혈증, 저항성 고혈압, 부신 우연종, 이른 나이의 고혈압, 폐쇄성 수면무호흡증, 40세 미만 뇌졸중이나 이 병의 가족력이 있으면 선별하라고 권한다 [[ksh-2026: 권고 7, p.55]].
- 칼륨이 정상이어도 빼지 않는다. 저칼륨혈증은 환자의 10–40 % 에서만 보인다 [[harrison-22: 398장 p.3061]].

## 기전 — 레닌의 지시 없이 나오는 알도스테론
알도스테론은 콩팥 집합관의 나트륨 통로(ENaC)를 세포막에 늘린다 [[harrison-22: 398장 p.3054]]. 나트륨이 들어오는 만큼 칼륨과 수소 이온이 소변으로 나가 저칼륨혈증과 대사성 알칼리증이 생긴다 [[harrison-22: 398장 p.3061]]. 늘어난 체액은 레닌을 누른다. 그래서 「알도스테론은 높고 레닌은 낮다」가 이 병의 지문이다. 신동맥 협착에서는 레닌이 먼저 오르고 알도스테론이 따라 오른다 [[harrison-22: 56장 p.355]].

## 가르는 소견 — 어떤 단서가 어떤 검사를 부르나
- 먼저 저칼륨혈증을 설명할 약이 있는지 본다. 다만 티아지드는 이 병의 저칼륨혈증을 더 심하게 만들기도 한다 [[harrison-22: 398장 p.3061]]. 그래서 이뇨제를 먹다 생긴 저칼륨 고혈압도 선별 대상이다 [[kes-2023: p.599]].
- 혈압이 높지 않은 저칼륨 알칼리증은 `cn.neph.metabolic-alkalosis.urine-chloride`, 발작성 증상은 `cn.endo.pheochromocytoma.biochemical-diagnosis` 로 간다.

## 선택 — 선별, 확진, 영상, 부신정맥 채혈
- 확진 검사는 모두 「눌러도 안 눌리는가」를 본다. 식염수로 체액을 늘려도 알도스테론이 떨어지지 않으면 스스로 나오는 것이다.
- CT 다음에 멈추지 않는다. 국내 466명에서 CT 와 부신정맥 채혈은 35.6 % 에서 어긋났다 [[kes-2023: p.604]].

## 권고와 예외
- 첫 ARR 은 먹던 혈압약을 그대로 두고 재도 된다. 스피로노락톤(spironolactone)만 4–6주 전에 끊는다 [[harrison-22: 398장 p.3061]] [[ksh-2026: p.55]].
- 거짓 음성 쪽: ACE 억제제, 안지오텐신 수용체 차단제, 이뇨제, 암로디핀(amlodipine) 같은 디히드로피리딘계. 거짓 양성 쪽: 베타차단제 [[harrison-22: 398장 p.3062]].
- 영향이 적은 약은 베라파밀(verapamil), 독사조신(doxazosin), 하이드랄라진(hydralazine)이다 [[kes-2023: 표 4, p.602]].
- 해리슨 고혈압 장은 CT 와 ARR 을 나란히 흔한 선별 검사로 적는다 [[harrison-22: 288장 p.2139]]. 순서를 따질 때는 부신 장과 지침을 따른다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 새 근거 · 누구를 선별하나** — 시험 기준: 저칼륨혈증이나 저항성 고혈압 같은 고위험 단서가 있을 때 [[ksh-2026: 권고 7, p.55]] [[harrison-22: 398장 p.3061]] / 다른 기준: 미국내분비학회 2025 는 고혈압이 있는 모든 사람의 선별을 제안한다(조건부 권고) [[es-2025: 권고 1]] / 왜 다른가: 저칼륨혈증만 찾으면 많은 환자를 놓친다 / 시험에서는: KMLE 고위험 단서가 있으면 ARR · USMLE 도 첫 검사는 ARR — 어느 지침으로도 답이 같다.
- **Z2 충돌 · 확진 검사는 누구에게** — 시험 기준: ARR 양성이면 하나 이상 하고, 세 조건을 모두 채우면 건너뛴다 [[kes-2023: p.602–603]] / 다른 기준: 미국내분비학회 2025 는 한쪽 병일 가능성이 중간이고 수술을 원하는 환자에게만 제안한다 [[es-2025: 권고 4]]. 대한고혈압학회 본문은 선별 결과가 명확하지 않을 때 고려할 수 있다고 쓴다 [[ksh-2026: p.55]] / 왜 다른가: 억제 검사에도 거짓 음성이 있고, 수술하지 않을 환자는 결과가 치료를 바꾸지 않는다 / 시험에서는: KMLE 조건이 하나라도 빠지면 식염수 부하 검사 · USMLE 도 같되, 수술을 원하지 않는다고 나오면 약물 치료를 생각한다.
