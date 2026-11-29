---
id: cn.ortho.torus-fracture.splint-no-reduction
type: concept
topic: Orthopedics
see_also: [Pediatrics, Emergency Medicine]
date: 2026-09-23
updated: 2026-11-29
version: 3
outline: ortho.pediatric       # 정형외과 손 슬롯 「소아 정형 — 성장판 손상·고관절 이형성」(해리슨 대조 대상 아님)
roots: [cn.anat.pediatric-bone.periosteum-physis-fracture-pattern]
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "소아 융기 골절 — 안정 골절이라 정복 없이 부목"
objective: "소아 손목 X선에서 원위 요골 골간단의 한쪽 피질 융기(torus/buckle)를 읽고, 전위·각형성·성장판 침범이 없는 안정 골절이므로 정복·긴 석고·수술 없이 제거 가능한 부목으로 약 3주 고정함을 고르며, 정복·석고·핀 고정이 필요한 다른 소아 손목 골절과 가른다"
objective_kind: 치료
condition: 소아 원위 요골 융기 골절
exams: [kmle, usmle]
summary:
  - "결론: 전위·각형성·성장판 침범 없는 소아 원위 요골 융기 골절은 정복 없이 제거 가능한 부목 약 3주."
  - "시험 단서: 손 짚고 넘어진(FOOSH) 소아 + 한쪽 피질 융기·골간단 경화선, 반대쪽 피질 연속(torus/buckle fracture)."
  - "왜: 탄성 큰 소아 피질이 접혀 압축돼 맞물린 안정 골절 — 전위될 골편·되돌릴 각형성이 없다."
  - "양쪽 피질 단절·각형성이 허용 범위를 넘으면 정복+석고, 골절선이 성장판을 지나면 Salter-Harris 로 따로 판단."
  - "X선이 정상이어도 성장판 위 압통이 뚜렷하면 Salter-Harris I 형을 배제하지 못한다(정상 X선의 한계)."
criteria:
  - id: torus-definition
    name: 융기 골절의 X선 정의
    kind: 정의
    population: "소아 원위 요골 골간단 손상"
    statement: "한쪽(압박 쪽) 피질의 국소 융기·꺾임과 골간단 경화선이 있고, 반대쪽 피질이 연속이며 전위·각형성·성장판 침범이 없다 [[?rockwood-9: Fractures of the distal radius and ulna]]"
    exceptions: "측면 사진에서만 배측 피질 융기가 보이는 경우가 있다 — 한 방향 사진이 정상이라고 배제하지 않는다"
    source: rockwood-9
    basis: current
    exams: [kmle, usmle]
  - id: torus-treatment
    name: 융기 골절의 치료
    kind: 치료 기준
    population: "전위·각형성·성장판 침범이 없는 소아 원위 요골 융기 골절"
    statement: "정복하지 않는다. 제거 가능한 손목 부목으로 약 3주 고정하고, 통증이 가라앉으면 활동을 재개한다. 전형적 융기 골절은 추적 X선이 필요 없다 [[?nelson-21: Common fractures]]"
    exceptions: "무작위 시험(FORCE)은 탄력 붕대만으로도 단단한 고정과 통증·기능 결과가 같다고 보고했다 — 원문 미대조 [[?force-2022]]"
    source: nelson-21
    basis: current
    exams: [kmle, usmle]
  - id: complete-metaphyseal
    name: 정복이 필요한 골간단 골절
    kind: 치료 기준
    population: "소아 원위 요골 완전·생나무 골절"
    statement: "양쪽 피질 단절(완전 골절) 또는 생나무 골절에서 각형성·전위가 나이별 허용 범위를 넘거나 변형이 만져지면 도수 정복 후 석고 고정한다. 정복이 유지되지 않으면 경피 핀 고정을 더한다 [[?rockwood-9: Fractures of the distal radius and ulna]]"
    exceptions: "허용 각도는 나이·남은 성장 기간·각형성 평면에 따라 다르다 — 구체 수치는 원문 미대조"
    source: rockwood-9
    basis: current
    exams: [kmle, usmle]
sources:
  - id: nelson-21
    org: "Elsevier"
    title: "Nelson Textbook of Pediatrics, 21st ed. — Common fractures"
    kind: textbook
    year: 2020
    citation: "Kliegman RM, St Geme JW III, et al (eds). Nelson Textbook of Pediatrics, 21st ed. 장 'Common fractures' — torus(buckle) 골절: 안정, 부목 3–4주, 정복 불필요(쪽 미확인)"
    checked_at: 2026-09-23
    checked: "서지만(원문 미대조 — 검토 항목). 문항 해설의 근거 목록에서 옮겼고 이 컨테이너에서 교과서 본문을 열지 못했다"
    verified: citation
  - id: rockwood-9
    org: "Wolters Kluwer"
    title: "Rockwood and Wilkins' Fractures in Children, 9th ed. — Fractures of the distal radius and ulna"
    kind: textbook
    year: 2019
    citation: "Waters PM, Skaggs DL, Flynn JM (eds). Rockwood and Wilkins' Fractures in Children, 9th ed. 장 'Fractures of the distal radius and ulna' — torus·완전 골간단·생나무 골절, 나이별 허용 각형성(쪽 미확인)"
    checked_at: 2026-09-23
    checked: "서지만(원문 미대조 — 검토 항목). 허용 각도 수치를 대조하지 못해 본문에 숫자를 쓰지 않았다"
    verified: citation
  - id: force-2022
    org: "The Lancet"
    title: "Immobilisation of torus fractures of the wrist in children (FORCE): a randomised controlled equivalence trial in the UK"
    kind: trial
    year: 2022
    citation: "Perry DC, Achten J, Knight R, et al. Lancet 2022;400(10345):39-47"
    doi: "10.1016/S0140-6736(22)01015-7"
    url: "https://doi.org/10.1016/S0140-6736(22)01015-7"
    checked_at: 2026-09-23
    checked: "서지만(원문 미대조 — 검토 항목). 이 컨테이너는 PubMed·doi 접근이 막혀 초록·결과를 열지 못했다. DOI 는 접근이 막혀 확인하지 못한 값이다"
    verified: citation
tables:
  - id: peds-distal-radius-types
    title: "소아 원위 요골 손상 — X선 소견이 치료를 정한다"
    role: differential
    span: full
    section: "가르는 소견 — 피질·각형성·성장판"
    columns: ["손상", "X선 소견", "안정성", "치료"]
    rows:
      - ["융기(torus/buckle) 골절", "한쪽 피질 국소 융기·꺾임 + 골간단 경화선, 반대쪽 피질 연속, 전위·각형성 없음, 성장판 정상", "안정(압축돼 맞물림)", "제거 가능 부목 약 3주, 정복 없음 [[?nelson-21: Common fractures]]"]
      - ["생나무(greenstick) 골절", "장력 쪽 피질이 끊기고 압박 쪽 피질은 휘어짐, 각형성 동반", "각형성이 진행할 수 있음", "각형성이 허용 범위를 넘으면 정복 후 석고 [[?rockwood-9: Fractures of the distal radius and ulna]]"]
      - ["완전 골간단 골절", "양쪽 피질 단절, 골편 전위·각형성, 변형 촉지", "불안정할 수 있음", "도수 정복 후 석고, 유지 안 되면 핀 고정 [[?rockwood-9: Fractures of the distal radius and ulna]]"]
      - ["Salter-Harris II 형", "골절선이 성장판을 지나 골간단 삼각 조각 동반, 골단 전위", "성장판 손상", "정복 후 석고, 성장 장애 추적 [[?rockwood-9: Fractures of the distal radius and ulna]]"]
      - ["X선 정상(염좌·SH I 의심)", "피질 연속, 융기·경화선 없음", "—", "성장판 압통이 있으면 고정 후 재평가"]
    note: "모두 교과서 원문 미대조(†). 허용 각도의 나이별 수치는 대조하지 못해 넣지 않았다."
  - id: torus-overtreatment
    title: "융기 골절에 과한 처치 — 무엇이 문제인가"
    role: treatment
    span: column
    section: "선택 — 안정성이 고정 방법과 기간을 정한다"
    columns: ["처치", "이 골절에서", "정답이 되는 상황"]
    rows:
      - ["긴 기간(6주) 석고", "유합에 필요한 기간보다 길고 부목과 결과 차이의 이득이 없다", "정복을 유지해야 하는 완전·생나무 골절"]
      - ["도수 정복 + 장상지 석고", "정복할 변형이 없다, 팔꿈치 강직만 더한다", "각형성·전위가 허용 범위를 넘을 때"]
      - ["수술(핀 고정)", "안정 골절이라 적응 없음", "정복 유지 실패·개방·불안정 골절"]
      - ["MRI", "X선이 이미 진단, 치료를 바꾸지 않음", "X선 정상 + 성장판 손상 의심 지속"]
    note: "골절의 이름이 아니라 안정성이 고정 방법과 기간을 정한다."
pitfalls:
  - contrast: "골절이면 석고 여러 주?"
    point: "골절이 보인다는 사실만으로 석고·긴 고정 기간이 정해지지 않는다. 고정의 목적은 골편이 움직이지 않게 붙이는 것인데, 융기 골절은 피질이 압축돼 맞물려 움직일 골편이 없다. 그래서 고정은 통증 조절·보호 목적이고, 제거 가능한 부목으로 약 3주면 된다 [[?nelson-21: Common fractures]]. 6주 석고는 유합에 필요한 기간보다 길고 강직·피부 문제만 더한다."
    exception: "양쪽 피질이 끊긴 완전 골절이나 생나무 골절처럼 정복 위치를 유지해야 할 때는 석고 고정이 맞다."
    covers: ["imaging-2026-0056:A"]
  - contrast: "융기 vs 전위된 골간단 골절 — 정복?"
    point: "정복은 전위·각형성을 되돌리는 처치다. X선에서 반대쪽 피질이 이어져 있고 전위·각형성이 없으면 되돌릴 것이 없다. 갈림길은 골절 유무가 아니라 피질 단절의 범위와 각형성이다 [[?rockwood-9: Fractures of the distal radius and ulna]]."
    exception: "양쪽 피질이 끊기고 각형성이 나이별 허용 범위를 넘거나 변형이 만져지면 도수 정복 후 석고가 정답이다."
    covers: ["imaging-2026-0056:D"]
  - contrast: "영상 추가(MRI) vs X선으로 끝난 진단"
    point: "MRI 는 X선이 정상인데 성장판·인대 손상이 임상적으로 의심될 때 의미가 있다. X선이 이미 성장판을 비껴간 융기 골절을 보여 주면 추가 영상은 치료를 바꾸지 않는다."
    exception: "X선 정상 + 성장판 위 국소 압통이 지속되면 Salter-Harris I 형을 의심해 고정 후 재평가한다."
    covers: ["imaging-2026-0056:B"]
  - contrast: "수술적 정복·핀 고정?"
    point: "핀 고정은 정복 위치가 유지되지 않는 골절·개방·불안정 골절의 처치다. 융기 골절은 피질이 맞물린 안정 골절이라 수술 적응이 없다 [[?rockwood-9: Fractures of the distal radius and ulna]]."
    exception: "완전·생나무 골절을 도수 정복했는데 위치가 유지되지 않으면 경피 핀 고정을 더한다."
    covers: ["imaging-2026-0056:E"]
diagram:
  title: "소아 손목 외상 — X선 소견에서 치료로"
  nodes:
    - {id: start, kind: start, text: "손 짚고 넘어진 소아 · 원위 요골 압통"}
    - {id: nv, kind: decision, text: "변형·신경혈관 이상이 있는가?"}
    - {id: urgent, kind: end, text: "응급 정복·정형외과 — 신경혈관 재평가"}
    - {id: xr, kind: step, text: "손목 전후면·측면 X선"}
    - {id: read, kind: decision, text: "피질·성장판은 어떻게 보이는가?"}
    - {id: info, kind: info, text: "골절선 불분명 — 측면 사진·성장판 압통 확인"}
    - {id: torus, kind: end, text: "융기 골절 — 부목 약 3주, 정복 없음"}
    - {id: angle, kind: decision, text: "각형성·전위가 허용 범위를 넘는가?"}
    - {id: reduce, kind: end, text: "도수 정복 후 석고 — 유지 안 되면 핀 고정"}
    - {id: cast, kind: end, text: "정복 없이 석고 · 추적 X선으로 각형성 확인"}
    - {id: physis, kind: end, text: "Salter-Harris 골절 — 유형별 정복·고정"}
    - {id: sh1, kind: end, text: "SH I 의심 → 고정 후 1–2주 재평가"}
  edges:
    - {from: start, to: nv}
    - {from: nv, to: urgent, label: "있음"}
    - {from: nv, to: xr, label: "없음"}
    - {from: xr, to: read}
    - {from: read, to: torus, label: "한쪽 피질 융기만"}
    - {from: read, to: angle, label: "양쪽 피질 단절·생나무"}
    - {from: read, to: physis, label: "골절선이 성장판을 지남"}
    - {from: read, to: info, label: "골절선 불분명"}
    - {from: info, to: torus, label: "측면에서 융기 확인"}
    - {from: info, to: sh1, label: "정상·성장판 압통"}
    - {from: angle, to: reduce, label: "넘음"}
    - {from: angle, to: cast, label: "허용 범위 안"}
diagram_notes:
  - "신경혈관 이상 = 감각·운동·모세혈관 재충만 이상. 있으면 전위된 골절로 보고 응급 정복이 우선이다."
  - "X선이 여전히 정상이고 성장판 압통도 없으면 염좌로 보고 보호대를 쓴다. Salter-Harris 골절은 정복·고정 뒤 성장 장애를 추적한다."
  - "융기 골절에 추적 X선은 필요 없다 — 정복 없이 석고로 본 생나무·완전 골절만 각형성 진행을 추적한다."
  - "나이가 어릴수록 남은 성장이 많아 각형성이 재형성으로 교정되는 폭이 크다 — 「허용 범위」는 나이별로 다르며 수치는 교과서 원문 미대조다."
  - "개방 골절은 이 도식과 별개로 세척·항생제·수술적 처치가 우선이다."
  - "융기 골절의 부목은 통증 조절이 목적이라, 통증이 가라앉으면 활동을 재개한다. 전형적 융기 골절에는 추적 X선이 필요 없다 [[?nelson-21: Common fractures]]."
  - "반복 골절·설명과 맞지 않는 손상·어린 영아의 골절은 학대 평가가 필요하다(이 도식 밖)."
checks:
  - q: "소아 원위 요골 융기 골절의 X선 정의는?"
    a: "한쪽 피질의 국소 융기·꺾임과 골간단 경화선, 반대쪽 피질 연속, 전위·각형성·성장판 침범 없음."
  - q: "융기 골절에 정복이 필요 없는 이유는?"
    a: "피질이 압축돼 맞물린 안정 골절이라 전위될 골편·되돌릴 각형성이 없다."
  - q: "융기 골절의 표준 고정은?"
    a: "제거 가능한 손목 부목 약 3주, 통증이 사라지면 활동 재개, 추적 X선 불필요."
  - q: "같은 소아 손목에서 도수 정복 후 석고가 정답이 되는 조건은?"
    a: "양쪽 피질 단절(완전 골절)·생나무 골절에서 각형성·전위가 나이별 허용 범위를 넘거나 변형이 만져질 때."
  - q: "X선이 정상인데 성장판 위 압통이 뚜렷하면?"
    a: "Salter-Harris I 형을 배제하지 못하므로 고정 후 1–2주 뒤 재평가한다."
variants:
  - id: v1
    of: imaging-2026-0056
    flip: true
    changed: "X선 소견을 「한쪽 피질 융기, 반대쪽 피질 연속, 전위 없음」에서 「요골 골간단 양쪽 피질이 끊기고 원위 골편이 배측으로 뚜렷이 각형성, 손목 등쪽 변형 촉지」로 바꿈 → 안정 융기 골절이 아니라 전위된 완전 골간단 골절이므로 답이 「제거 가능 부목」에서 「도수 정복 후 장상지 석고」로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 양쪽 피질 단절과 각형성"
    stem: "8세 여아가 1시간 전 트램펄린에서 떨어지며 오른손을 짚은 뒤 손목 통증으로 응급실에 왔다. 오른쪽 손목 등쪽이 부어 있고 계단 모양의 변형이 만져진다. 손가락의 감각·움직임과 요골동맥 맥박, 모세혈관 재충만은 정상이다. 손목 X선에서 원위 요골 골간단의 등쪽·손바닥쪽 피질이 모두 끊기고 원위 골편이 배측으로 뚜렷하게 각형성되어 있으며, 골절선은 성장판에 닿지 않는다. 가장 적절한 치료는?"
    choices: ["A. 제거 가능한 손목 부목으로 3주 고정", "B. 탄력 붕대 후 증상에 따라 활동", "C. 도수 정복 후 장상지 석고 고정", "D. 손목 MRI 후 치료 결정", "E. 추가 처치 없이 1주 뒤 재촬영"]
    answer: "C"
    explanation: "양쪽 피질이 끊기고 골편이 배측으로 각형성된 완전 골간단 골절이며 변형이 만져진다. 정복할 변형이 있으므로 도수 정복 후 석고로 그 위치를 유지한다 [[?rockwood-9: Fractures of the distal radius and ulna]]. 부목·탄력 붕대는 피질이 맞물린 안정 융기 골절의 처치이고, X선이 이미 진단을 주었으니 MRI 는 치료를 바꾸지 않는다. 원래 문항은 반대쪽 피질이 이어진 융기 골절이라 정복할 것이 없었다 — 「피질이 어디까지 끊겼나·각형성이 있나」가 답을 가른다."
    kind: application
  - id: v2
    of: imaging-2026-0056
    flip: false
    changed: "나이·성별(10세 남아)·기전(자전거에서 넘어짐)·손(오른쪽)·사진 방향(측면에서 배측 피질 융기)과 제시 순서를 바꾸고 「한쪽 피질 융기·반대쪽 피질 연속·전위·각형성·성장판 침범 없음·신경혈관 정상」은 그대로 → 답은 여전히 제거 가능 부목 약 3주"
    context: "겉모습만 바꾸고 답은 같은 변형 — 측면 사진의 배측 융기"
    stem: "10세 남아가 어제 자전거를 타다 넘어지며 오른손을 짚었고 밤새 손목이 아팠다며 외래에 왔다. 오른쪽 원위 요골 위에 압통과 경한 부종이 있으나 변형은 없고, 손가락의 감각·운동은 정상이다. 손목 측면 X선에서 원위 요골 골간단의 등쪽 피질이 작게 불룩 솟아 있고 손바닥쪽 피질은 이어져 있다. 전위·각형성은 없고 성장판과 골단은 정상이다. 치료로 가장 적절한 것은?"
    choices: ["A. 도수 정복 후 장상지 석고 고정", "B. 제거 가능한 손목 부목으로 약 3주 고정", "C. 단상지 석고로 6주 고정 후 추적 X선", "D. 경피 핀 고정", "E. 손목 MRI 로 성장판 평가"]
    answer: "B"
    explanation: "측면 사진의 배측 피질 융기와 이어진 손바닥쪽 피질, 전위·각형성·성장판 침범 없음은 융기 골절이다. 나이·기전·사진 방향이 달라도 결정 단서는 같다 — 피질이 압축돼 맞물린 안정 골절이라 정복할 것이 없고, 제거 가능한 부목으로 약 3주 고정한다 [[?nelson-21: Common fractures]]. 정복·핀은 전위된 골절, 6주 석고는 정복 위치를 유지해야 하는 골절, MRI 는 X선이 정상인데 성장판 손상이 의심될 때의 선택이다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/graz-1469_0597634364_01_wri-l1_m006.jpg
  kind: radiograph
  at: 가르는 소견 — 피질·각형성·성장판
  shows: 소아 원위 요골 골간단 융기 골절(AO 소아 23-M/2.1), 손목 전후면
  look_for:
  - 성장판 바로 위 요골 골간단의 가로 경화선과 피질의 작은 굴곡
  - 골절선이 반대쪽 피질까지 이어지지 않고 전위가 없다
  label: pediatric wrist fracture (initial exam) · AO/OTA 소아 분류 23-M/2.1 — 골절 주석 상자 1개
  label_basis: dataset_expert
  reference: 소아 손목 X선의 골절·골막반응 등을 전문가가 상자로 주석
  paper: Nagy E 외. A pediatric wrist trauma X-ray dataset (GRAZPEDWRI-DX) for machine learning. Sci Data 2022;9:222
  doi: 10.1038/s41597-022-01328-z
  credit: GRAZPEDWRI-DX (figshare, CC BY 4.0)
  license: Creative Commons Attribution 4.0 International
  url: https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193
  asset: GRAZ-1469_0597634364_01_WRI-L1_M006
  paper_cited_by: 101
  from_question: imaging-2026-0056
---

## 판단 — 왜 정복 없는 짧은 부목이 먼저인가
- 융기(torus, buckle) 골절은 소아 장골 골간단에서 압박 쪽 피질이 국소적으로 좌굴해 불룩 솟은 **불완전 골절**이고, 원위 요골이 가장 흔한 자리다.
- 피질이 압축돼 맞물려 전위될 골편이 없다 — **안정 골절**이라 정복할 것이 없고, 고정은 통증 조절·보호 목적이다 [[?nelson-21: Common fractures]].
- 처치를 바꾸는 것은 「골절이 있다」가 아니라 「어떤 골절인가」다 — 반대쪽 피질 단절·각형성·성장판 침범이 있으면 다른 골절이다.
- 정상 X선이어도 성장판 위 압통이 뚜렷하면 Salter-Harris I 형을 배제하지 못한다.

## 기전 — 접히는 소아 뼈에서 안정 골절로
**정상 소아 뼈**는 성인보다 물·콜라겐이 많고 무기질이 적어 탄성이 크며, 두껍고 튼튼한 골막이 겉을 싼다. 골간단은 단단한 골간 피질이 얇아지며 해면골로 넘어가는 자리라 압박에 약하다. 성장판(골단판, physis)은 골간단과 골단 사이의 연골로, 인대보다 약해 소아 손목 손상의 또 다른 약점이다.

**이상이 생기는 기전**: 손을 짚고 넘어지면(FOOSH) 요골에 축 방향 압박이 걸린다. 성인의 취약한 뼈는 골절선이 가로질러 부러지지만, 탄성이 큰 소아 뼈는 얇은 골간단 피질이 아코디언처럼 **국소적으로 접히며(좌굴)** 에너지를 흡수한다. 반대쪽(장력 쪽) 피질은 끊기지 않고 골막도 온전하다. 골절면이 **압축돼 맞물린 채** 남아 떨어진 골편이 없다 — 이것이 안정 골절인 이유다.

같은 기전이라도 힘이 더 크거나 방향이 비틀리면 장력 쪽 피질까지 끊긴다 — 한쪽만 끊기고 휘면 생나무(greenstick) 골절, 양쪽이 끊기면 완전 골간단 골절, 골절선이 성장판을 지나면 Salter-Harris 골절이다. 이들은 각형성·전위가 생기거나 진행할 수 있어 처치가 달라진다 [[?rockwood-9: Fractures of the distal radius and ulna]].

## 가르는 소견 — 피질·각형성·성장판
- **손목 통증·원위 요골 압통·경한 부종, 변형 없음**: 피질 좌굴은 골막 안에서 일어나 출혈·부종이 적고, 골편 전위가 없으니 변형이 없다. 만져지는 계단 모양 변형은 완전 골절 쪽 신호다.
- **신경혈관 정상**: 골편이 움직이지 않으니 정중신경·요골동맥을 누를 일이 없다. 이상이 있으면 전위된 골절을 먼저 생각하고 응급 정복이 우선이다.
- **X선(손목 전후면·측면)** — 진단과 치료 결정에 충분하다. 압축된 피질이 바깥으로 불룩하거나 각지게 꺾여 보이고(측면 사진의 배측 피질에만 보이는 일이 있어 두 방향을 본다), 압축된 해면골 소주가 골간단을 가로지르는 희미한 **경화선**으로 보인다. **반대쪽 피질 연속, 전위·각형성 없음, 성장판·골단 정상**이 안정 골절임을 보여 주고, 이것이 치료를 정한다.
- **갈림길 셋**(표): ① 반대쪽 피질이 끊겼는가(융기 vs 생나무·완전 골절) ② 각형성·전위가 나이별 허용 범위를 넘는가(석고만 vs 정복) ③ 골절선이 성장판을 지나는가(Salter-Harris — 성장 장애 추적).
- **정상 X선의 한계**: 골절선이 보이지 않아도 성장판 위 국소 압통이 뚜렷하면 전위 없는 Salter-Harris I 형을 배제하지 못한다. **MRI** 는 X선 정상인데 성장판·인대 손상이 임상적으로 의심될 때 쓰고, 융기 골절이 이미 보이면 치료를 바꾸지 않는다.
- 반복 골절·설명과 맞지 않는 손상·걷기 전 영아의 골절이면 학대를 감별한다.

## 선택 — 안정성이 고정 방법과 기간을 정한다
- **선택**: 전위·각형성·성장판 침범 없는 융기 골절 → **정복 없이 제거 가능한 손목 부목, 약 3주** [[?nelson-21: Common fractures]]. 소아의 왕성한 골막 골형성으로 수 주 안에 유합되고, 미세한 각형성은 성장하며 재형성된다. 전형적 융기 골절은 추적 X선이 필요 없다.
- **하지 않는 것**: 6주 석고·도수 정복·핀 고정·MRI — 이유는 표 「융기 골절에 과한 처치」.
- **다른 골절이면**: 완전·생나무 골절에서 각형성이 허용 범위를 넘거나 변형이 만져지면 도수 정복 후 석고, 정복이 유지되지 않으면 경피 핀 고정. 정복 없이 석고로 본 골절은 각형성이 진행하는지 추적 X선으로 본다. 개방·불안정 골절은 수술적 처치 [[?rockwood-9: Fractures of the distal radius and ulna]].
- **반응 확인·재평가**: 부목을 뗀 뒤 통증이 사라지면 활동을 재개한다. 통증이 지속되거나 새 변형이 생기면 재촬영해 다른 골절(생나무·SH)을 놓쳤는지 본다. X선 정상 + 성장판 압통으로 고정한 경우는 1–2주 뒤 재평가한다.

## 권고와 예외
- 탄력 붕대만으로도 단단한 고정과 결과가 같다는 무작위 시험(FORCE)이 있다 [[?force-2022]] — 원문을 열지 못해 세부(대상 나이·결과 지표)는 대조하지 못했다(검토 항목). 문항의 정답 기준은 「제거 가능한 부목 약 3주」다.
- 나이별 허용 각형성 수치는 교과서 원문을 대조하지 못해 넣지 않았다(검토 항목).
- 이 슬롯(ortho.pediatric)은 해리슨이 다루지 않는 자리라 해리슨 대조 대상이 아니다. Nelson·Rockwood 는 서지만 남겼다(†).

## (심화) 왜 소아 뼈는 「부러지지 않고 접히는가」
뼈는 압박에는 강하고 장력에는 약하다. 성인 피질은 무기질이 많아 단단하지만 부서지기 쉬워, 한계를 넘으면 장력 쪽에서 균열이 시작해 반대편까지 한 번에 가로지른다. 소아 피질은 무기질이 적고 콜라겐·물이 많아 소성 변형(휘어진 채 남는 변형)의 여지가 크고, 두꺼운 골막이 바깥에서 붙잡아 준다. 그래서 같은 압박이 골간단의 얇은 피질을 접는 데서 끝난다 — 융기 골절이다. 힘이 더 크면 장력 쪽만 끊기고 압박 쪽은 휘는 생나무 골절이 되고, 더 크면 완전 골절이 된다. 이 연속선에서 **어느 쪽 피질이 살아 있는가**가 안정성, 곧 치료를 정한다.
