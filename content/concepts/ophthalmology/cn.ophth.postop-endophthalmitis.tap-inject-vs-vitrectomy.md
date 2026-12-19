---
id: cn.ophth.postop-endophthalmitis.tap-inject-vs-vitrectomy
type: concept
topic: Ophthalmology
see_also: [Infectious Disease]
date: 2026-09-23
updated: 2026-12-19
version: 4
outline: h32            # 기본틀 슬롯(content/outline/subjects.yaml) — 해리슨 21판 32장 Disorders of the Eye
roots: [cn.pharm.drug-distribution.barrier-site-penetration]
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "급성 수술 후 안내염 — 시력이 즉시 절제술을 가른다"
objective: "백내장 수술 뒤 며칠 안에 생긴 통증·급격한 시력저하·앞방 고름층을 급성 세균 안내염으로 알아보고, 시력(빛 감지 vs 안전수동 이상)으로 유리체 천자·유리체내 항생제 주입과 즉시 유리체절제술을 가르며, 전신·점안 항생제와 스테로이드 단독이 왜 치료가 아닌지 설명한다"
objective_kind: 치료
condition: 급성 수술 후 세균 안내염
exams: [kmle, usmle]
summary:
  - "결론: 유리체 천자·배양 + 유리체내 항생제가 기본이고, 즉시 유리체절제술은 시력이 빛 감지뿐일 때만."
  - "시험 단서: 백내장 수술 3–7일 뒤 통증·급격한 시력저하·앞방 고름층(hypopyon)·유리체 혼탁 = 안내염(endophthalmitis)."
  - "왜: 혈액-안구 장벽 때문에 전신·점안 항생제는 유리체에서 치료 농도에 이르지 못한다 — 직접 주입해야 한다."
  - "쓰지 않는 처치: 정맥 항생제(EVS 에서 무이득), 점안·경구 단독, 유리체내 스테로이드 단독."
  - "수술 뒤 12–24시간 안의 무통·유리체 정상 염증은 독성 전방 분절 증후군(TASS) — 국소 스테로이드."
pitfalls:
  - contrast: "스테로이드 단독 vs 항생제와 함께 — 「염증이 심하니 스테로이드」"
    point: "안내염의 손상은 세균 증식과 그에 대한 염증이 함께 만든다. 유리체내 스테로이드는 염증 손상을 줄이려고 항생제와 **함께** 쓸지 논의하는 보조이지 단독 치료가 아니다 — 항생제 없이 스테로이드만 넣으면 세균 증식을 억제하지 못한 채 면역만 누른다. 유리체 검체 배양과 유리체내 항생제가 먼저다 [[?escrs-2013]]."
    exception: "진균 안내염이 의심되면 스테로이드는 피한다 — 항진균제가 필요하다. 이 예외의 근거 문구는 원문 미대조."
    covers: ["kmle-2026-1096:D", "kmle-2026-1334:E"]
  - contrast: "전신·점안 항생제 vs 유리체내 주입 — 「감염이니 정맥 항생제」"
    point: "혈액-안구 장벽 때문에 정맥·경구·점안 항생제는 유리체 안에서 치료 농도에 이르지 못한다. EVS 에서 정맥 항생제 추가는 시력 결과에 이득이 없었다 [[?evs-1995]]. 치료 농도를 얻는 길은 유리체내 주입뿐이다."
    exception: "내인성 안내염은 원발 감염원(균혈증·심내막염·간농양)을 전신 항생제로 치료해야 한다 — 이때 전신 항생제는 눈이 아니라 원발 병소를 위한 것이다 [[harrison-21: 32장 p.221]]."
    covers: ["kmle-2026-1096:A", "kmle-2026-1096:B", "kmle-2026-1334:C", "kmle-2026-1334:D"]
  - contrast: "즉시 유리체절제술 vs 천자·주입 — 「감염된 유리체를 다 걷어 내야」"
    point: "즉시 유리체절제술이 천자·주입보다 나은 것은 시력이 빛 감지뿐인 경우다. 안전수동 이상에서는 결과가 같고 수술 위험(망막박리·출혈)만 더한다 [[?evs-1995]]. 먼저 주입하고 48–72시간 뒤 호전이 없으면 절제술로 간다."
    exception: "빛 감지뿐이면 즉시 유리체절제술이 표준이다 [[?evs-1995]]."
    covers: ["kmle-2026-1096:C", "kmle-2026-1334:B"]
tables:
  - id: endoph-treatment-by-vision
    title: "급성 수술 후 안내염 — 시력이 치료를 가른다"
    role: treatment
    span: full
    section: "선택 — 시력이 치료를 가른다"
    columns: ["제시 시력", "기본 처치", "즉시 유리체절제술", "재평가"]
    rows:
      - ["빛 감지(LP)만", "유리체 검체 배양 + 유리체내 항생제", "한다 — 천자·주입보다 시력 결과가 좋다 [[?evs-1995]]", "수술 뒤 임상 경과"]
      - ["안전수동(HM) 이상", "유리체 천자·배양 + 유리체내 반코마이신 + 세프타지딤 [[?escrs-2013]]", "하지 않는다 — 결과가 같고 수술 위험만 더한다 [[?evs-1995]]", "48–72시간 뒤 호전 없으면 유리체절제술 고려"]
      - ["어느 시력이든", "정맥 항생제는 시력 결과에 이득 없음 [[?evs-1995]]; 점안·경구는 보조", "—", "배양 결과에 맞춰 조정"]
    note: "시력 기준은 EVS(백내장·이차 인공수정체 수술 뒤 급성 안내염)에서 나왔다. 외상·여과포·내인성 안내염은 별도 판단이다. 항생제 조합·용량은 원문 미대조(†)."
  - id: endoph-vs-tass
    title: "급성 세균 안내염 vs 독성 전방 분절 증후군(TASS)"
    role: differential
    span: column
    section: "가르는 소견 — 시작 시각·통증·유리체"
    columns: ["구분", "세균 안내염", "TASS"]
    rows:
      - ["시작", "수술 뒤 3–7일(대개)", "수술 뒤 12–24시간"]
      - ["통증", "뚜렷", "적거나 없음"]
      - ["유리체", "혼탁·염증(B-스캔 에코 증가)", "대개 침범 없음"]
      - ["치료", "유리체 천자 + 유리체내 항생제", "강한 국소 스테로이드"]
    note: "둘 다 앞방 염증·각막 부종을 보이므로 시작 시각·통증·유리체 침범으로 가른다. TASS 의 세부 기준은 원문 미대조."
criteria:
  - id: endoph-def
    name: 안내염의 정의와 경로
    kind: 정의
    population: "눈 속 감염이 의심되는 환자"
    statement: "안내염은 눈 속 구조의 세균·바이러스·진균·기생충 감염이다. 대개 먼 곳에서 혈행성으로 퍼지며(내인성), 안구 수술의 합병증으로도 생긴다 — 특히 녹내장 여과 수술 뒤에는 수개월·수년 뒤에도 생길 수 있다 [[harrison-21: 32장 p.221]]"
    exceptions: "원인 모를 눈 속 감염·염증에서는 숨은 관통 이물·인지되지 않은 안구 외상을 생각한다 [[harrison-21: 32장 p.221]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: endoph-risk
    name: 내인성 안내염의 고위험군
    kind: 감별 기준
    population: "안구 수술·외상이 없는 안내염"
    statement: "만성질환·당뇨·면역억제 환자, 특히 정맥 카테터 유치·혈액배양 양성 병력이 있으면 내인성 안내염 위험이 가장 높다. 대개 통증·충혈이 있지만 시력저하만 있을 수도 있다 [[harrison-21: 32장 p.221]]"
    exceptions: "판막 질환·치성 농양의 패혈 색전이 망막 순환에 걸려 안내염을 일으킬 수 있다 [[harrison-21: 32장 p.221]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: evs-vitrectomy
    name: 즉시 유리체절제술의 적응(EVS)
    kind: 치료 기준
    population: "백내장 수술·이차 인공수정체 삽입 뒤 6주 안의 급성 세균 안내염"
    statement: "시력이 빛 감지뿐이면 즉시 유리체절제술이 천자·주입보다 시력 결과를 좋게 한다. 안전수동 이상이면 두 방법의 결과가 같아 유리체 천자 + 유리체내 항생제가 기본이다 [[?evs-1995]]"
    exceptions: "EVS 는 백내장·이차 인공수정체 수술 뒤 급성 안내염만 다뤘다 — 외상·여과포·내인성 안내염에는 그대로 적용하지 않는다"
    source: evs-1995
    basis: current
    exams: [kmle, usmle]
  - id: evs-systemic
    name: 전신 항생제의 자리(EVS)
    kind: 치료 권고
    population: "급성 수술 후 세균 안내염"
    statement: "정맥 항생제(세프타지딤·아미카신) 추가는 시력 결과에 이득이 없었다 [[?evs-1995]]"
    exceptions: "내인성 안내염은 원발 감염원(균혈증·심내막염)을 전신 항생제로 함께 치료한다 — EVS 결론의 범위 밖이다"
    source: evs-1995
    basis: current
    exams: [kmle, usmle]
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 32: Disorders of the Eye"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 32장 Disorders of the Eye, 인쇄쪽 221"
    checked_at: 2026-09-23
    checked: "드라이브 장 문서로 본문 대조. p.221 안내염 정의(세균·바이러스·진균·기생충), 대개 혈행성, 고위험군(만성질환·당뇨·면역억제·정맥 카테터·혈액배양 양성), 통증·충혈이 흔하나 시력저하만일 수 있음, 판막·치성 농양 패혈 색전, Roth 반점, 안구 수술(특히 녹내장 여과 수술) 합병증으로 수개월·수년 뒤에도 발생, 숨은 관통 이물·외상 고려. 해리슨은 치료(유리체 천자·유리체내 항생제·유리체절제술 기준)를 다루지 않는다"
    verified: text
  - id: evs-1995
    org: "Endophthalmitis Vitrectomy Study Group"
    title: "Results of the Endophthalmitis Vitrectomy Study. A randomized trial of immediate vitrectomy and of intravenous antibiotics for the treatment of postoperative bacterial endophthalmitis"
    kind: trial
    year: 1995
    citation: "Endophthalmitis Vitrectomy Study Group. Arch Ophthalmol 1995;113(12):1479-1496"
    doi: "10.1001/archopht.1995.01100120009001"
    url: "https://doi.org/10.1001/archopht.1995.01100120009001"
    checked_at: 2026-09-23
    checked: "서지만 확인(원문 미대조 — 검토 항목). 이 컨테이너는 PubMed·doi 접근이 막혀 「빛 감지 군에서만 즉시 유리체절제술 이득」「정맥 항생제 무이득」 문구를 대조하지 못했다. DOI 는 접근이 막혀 확인하지 못한 값이라 검토 항목이다"
    verified: citation
  - id: escrs-2013
    org: "European Society of Cataract and Refractive Surgeons"
    title: "ESCRS Guidelines for Prevention and Treatment of Endophthalmitis Following Cataract Surgery"
    kind: guideline
    year: 2013
    url: "https://www.escrs.org"
    checked_at: 2026-09-23
    checked: "학회명·제목·연도만 확인(원문 미대조 — 검토 항목). 유리체내 항생제 조합(반코마이신 + 세프타지딤)·용량·스테로이드 병용 권고 문구는 대조하지 못했다"
    verified: citation
diagram:
  title: "백내장 수술 뒤 통증·시력저하 — 안내염의 치료 선택"
  nodes:
    - {id: start, kind: start, text: "백내장 수술 뒤 통증·급격한 시력저하·앞방 고름층"}
    - {id: timing, kind: decision, text: "시작 시각과 유리체 침범은?"}
    - {id: tass, kind: alert, text: "독성 전방 분절 증후군 의심 — 국소 스테로이드"}
    - {id: info, kind: info, text: "B-스캔으로 유리체 혼탁·망막 부착 확인"}
    - {id: va, kind: decision, text: "제시 시력은?"}
    - {id: vit, kind: end, text: "즉시 유리체절제술 + 유리체내 항생제"}
    - {id: tap, kind: step, text: "유리체 천자·배양 + 유리체내 항생제 즉시"}
    - {id: re, kind: decision, text: "48–72시간 뒤 호전됐는가?"}
    - {id: cont, kind: end, text: "배양에 맞춰 유지 · 추적"}
    - {id: late, kind: end, text: "유리체절제술 고려 · 항생제 재주입"}
  edges:
    - {from: start, to: timing}
    - {from: timing, to: tass, label: "24시간 안·무통"}
    - {from: timing, to: info, label: "3–7일·유리체 혼탁"}
    - {from: info, to: va, label: "망막 부착 확인"}
    - {from: va, to: vit, label: "빛 감지뿐"}
    - {from: va, to: tap, label: "안전수동 이상"}
    - {from: tap, to: re}
    - {from: re, to: cont, label: "호전"}
    - {from: re, to: late, label: "악화·무반응"}
diagram_notes:
  - "「빛 감지뿐」의 뜻: 빛이 있는지만 안다. 손 움직임(안전수동)이 보이면 그보다 나은 시력이라 천자·주입 갈래다."
  - "독성 전방 분절 증후군은 수술 뒤 12–24시간 안, 통증이 적고 유리체 침범이 없다 — 이 도식 밖에서 강한 국소 스테로이드로 치료한다."
  - "B-스캔 초음파는 안저가 안 보일 때 유리체 혼탁·망막 부착·맥락막박리를 확인하는 유일한 길이다."
  - "유리체내 항생제는 그람양성(반코마이신)과 그람음성(세프타지딤)을 함께 덮는다 [[?escrs-2013]]. 호전·악화 판단은 통증·앞방·유리체 혼탁으로 본다."
  - "시력 기준은 EVS 의 대상(백내장·이차 인공수정체 수술 뒤 6주 안 급성 안내염)에서 나왔다 [[?evs-1995]]. 외상·여과포 관련·내인성 안내염은 이 도식으로 정하지 않는다."
  - "발열·백혈구·C반응단백이 정상이고 당뇨·면역억제가 없으면 내인성보다 수술 창상 경로가 맞다 — 내인성이면 혈액배양·원발 병소 검색과 전신 항생제가 더해진다 [[harrison-21: 32장 p.221]]."
  - "정맥 항생제는 시력 결과에 이득이 없어 도식에 없다 [[?evs-1995]]. 점안·경구는 보조로만."
  - "유리체내 스테로이드 병용 여부는 항생제 주입 뒤의 논의이며 단독 갈래가 없다."
checks:
  - q: "백내장 수술 뒤 3일째 통증·급격한 시력저하·앞방 고름층·유리체 혼탁의 진단과 첫 처치는?"
    a: "급성 수술 후 세균 안내염. 유리체 검체를 얻어 배양하면서 그 자리에서 유리체내 항생제(반코마이신 + 세프타지딤)를 주입한다."
  - q: "즉시 유리체절제술이 천자·주입보다 나은 시력 기준은?"
    a: "빛 감지뿐일 때. 안전수동 이상이면 결과가 같아 천자·주입 뒤 48–72시간 재평가한다."
  - q: "정맥 항생제가 급성 수술 후 안내염의 시력 결과를 좋게 하는가?"
    a: "EVS 에서 이득이 없었다. 혈액-안구 장벽 때문에 유리체 농도가 낮다. 내인성 안내염의 원발 병소 치료와는 별개다."
  - q: "수술 직후 24시간 안의 무통 앞방 염증은 무엇을 먼저 생각하나?"
    a: "독성 전방 분절 증후군(TASS). 유리체 침범이 없고 국소 스테로이드로 치료한다."
variants:
  - id: v1
    context: "같은 목표, 다른 조건 — 빛 감지뿐인 경우"
    stem: "72세 여자가 백내장 수술 나흘 뒤 심한 눈 통증과 시력저하로 왔다. 시력은 빛 감지만 가능하고, 앞방에 3 mm 고름층이 있으며 유리체가 심하게 혼탁하다. B-스캔에서 망막은 부착돼 있다. 가장 적절한 치료는?"
    choices: ["A. 유리체 천자 후 유리체내 항생제 주입", "B. 즉시 유리체절제술과 유리체내 항생제", "C. 정맥 항생제와 강화 점안 항생제", "D. 유리체내 스테로이드 주입", "E. 경구 항생제와 경과 관찰"]
    answer: "B"
    explanation: "시력이 빛 감지뿐인 급성 수술 후 안내염은 EVS 에서 즉시 유리체절제술이 천자·주입보다 시력 결과가 좋았던 유일한 군이다. 절제와 함께 유리체내 항생제를 주입하고 검체를 배양한다."
    kind: application
  - id: v2
    context: "같은 목표, 다른 조건 — 내인성 안내염"
    stem: "58세 남자가 당뇨병으로 인슐린을 쓰고 있으며 2주 전부터 발열과 오른쪽 위배 통증이 있었다. 이틀 전부터 왼쪽 눈이 아프고 흐려졌다. 안구 수술·외상은 없다. 앞방 염증과 유리체 혼탁이 있고 혈액배양에서 그람음성 막대균이 자란다. 복부 초음파에서 간농양이 보인다. 치료로 옳은 것은?"
    choices: ["A. 유리체내 항생제만 주입하고 전신 항생제는 쓰지 않는다", "B. 전신 항생제만 쓰고 눈은 경과를 본다", "C. 유리체내 항생제 주입과 함께 전신 항생제로 간농양·균혈증을 치료한다", "D. 유리체내 스테로이드 단독 주입", "E. 점안 항생제만 쓴다"]
    answer: "C"
    explanation: "만성질환·당뇨·균혈증이 있는 내인성(혈행성) 안내염이다. 눈은 유리체내 항생제로, 원발 병소(간농양·균혈증)는 전신 항생제로 치료한다. 「정맥 항생제 무이득」은 수술 후 안내염(EVS)의 결론이고 내인성에는 원발 감염원 치료가 필수다."
    kind: application
  - id: v3
    of: kmle-2026-1096
    flip: true
    changed: "시력 안전수동 50 cm → 빛 감지만 가능(나머지 경과·소견은 같음) ⇒ 정답이 유리체천자 + 유리체내 항생제에서 즉시 유리체절제술(+ 유리체내 항생제)로"
    context: "같은 백내장 수술 후 급성 안내염, 시력 하나만 빛 감지로 낮춘 변형"
    stem: "69세 남자가 나흘 전 오른쪽 눈 백내장 수술을 받았고, 어젯밤부터 그 눈이 심하게 아프고 갑자기 뿌옇게 되어 응급실에 왔다. 수술 이튿날 외래 진찰은 이상이 없었다. 당뇨병·면역억제제 복용은 없다. 오른쪽 눈꺼풀이 붓고 결막이 심하게 충혈되어 있다. 오른쪽 시력은 손 움직임도 알아보지 못하고 빛이 비치는지만 안다. 세극등에서 각막 부종, 앞방 세포 4+, 앞방 아래쪽 2 mm 고름층이 있고 인공수정체 위치는 정상이다. 유리체가 혼탁해 붉은 반사가 흐리다. B-스캔 초음파에서 유리체 전반의 에코가 증가해 있고 망막은 부착되어 있다. 안압 20 mmHg, 체온 36.7 ℃, 백혈구 9,100/mm³ 이다. 왼쪽 눈은 정상이다. 가장 적절한 치료는?"
    choices: ["A. 유리체천자 후 유리체내 항생제 주입", "B. 정맥 항생제 투여 후 경과 관찰", "C. 즉시 유리체절제술과 유리체내 항생제 주입", "D. 유리체내 스테로이드 단독 주입", "E. 강화 항생제 점안과 경구 항생제"]
    answer: "C"
    explanation: "백내장 수술 나흘 뒤 통증·고름층·유리체 혼탁은 원래 문항과 같은 급성 수술 후 세균 안내염이다. 바뀐 것은 시력 하나 — 빛 감지뿐이다. EVS 에서 즉시 유리체절제술이 천자·주입보다 시력 결과를 좋게 한 것은 이 군뿐이므로, 절제술을 하며 검체를 배양하고 유리체내 항생제를 주입한다. 안전수동 이상이었다면 천자·주입으로 충분했다. 정맥·점안·경구 항생제는 유리체 농도가 낮아 단독 치료가 되지 못하고, 스테로이드는 항생제의 보조일 뿐이다."
    kind: application
  - id: v4
    of: kmle-2026-1096
    flip: false
    changed: "70세 남자·왼쪽·사흘째·안전수동 50 cm → 63세 여자·오른쪽·닷새째·안전수지 30 cm, 소견 제시 순서 바꿈(빛 감지보다 좋은 시력·급성 수술 후 세균 안내염은 그대로) ⇒ 답은 그대로 유리체천자 + 유리체내 항생제"
    context: "겉모습만 바꾼 변형 — 결정 단서(시력이 빛 감지보다 좋음)는 같다"
    stem: "63세 여자가 오른쪽 눈이 빨갛고 욱신거리며 어제부터 급격히 안 보인다고 안과 외래에 왔다. 세극등에서 결막 충혈, 각막 부종, 앞방 세포 3+ 와 1 mm 고름층이 있고 인공수정체는 제자리에 있다. B-스캔 초음파에서 유리체 혼탁이 있고 망막은 부착되어 있으며 맥락막박리는 없다. 오른쪽 시력은 30 cm 앞 손가락 수를 센다. 닷새 전 그 눈의 백내장 수술을 받았고, 수술 이튿날 진찰에서는 이상이 없었다. 고혈압 약만 먹는다. 체온 36.9 ℃, 안압 17 mmHg 이다. 가장 적절한 치료는?"
    choices: ["A. 유리체천자 후 유리체내 항생제 주입", "B. 즉시 유리체절제술", "C. 정맥 항생제 투여 후 경과 관찰", "D. 유리체내 스테로이드 단독 주입", "E. 강화 항생제 점안과 경구 항생제"]
    answer: "A"
    explanation: "나이·성별·눈의 쪽·수술 뒤 날수·정보 제시 순서가 바뀌었지만 결정 단서는 같다 — 백내장 수술 며칠 뒤의 통증·급격한 시력저하·고름층·유리체 혼탁은 급성 수술 후 세균 안내염이고, 시력(안전수지 30 cm)이 빛 감지보다 좋다. EVS 에서 이 군은 천자·주입과 즉시 유리체절제술의 결과가 같아, 유리체 검체를 얻고 유리체내 반코마이신 + 세프타지딤을 주입한 뒤 48–72시간 뒤 재평가한다. 전신·점안 항생제는 유리체 농도가 낮고, 스테로이드 단독은 감염을 치료하지 못한다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13338094_figure1.jpg
  kind: photo
  at: 가르는 소견 — 시작 시각·통증·유리체
  shows: 백내장 수술 뒤 안내염 — 전방축농(hypopyon)
  look_for:
  - 'A·B·D: 전방 아래쪽에 고인 노랗거나 흰 층(전방축농)'
  - 각막 위쪽 상처 주위의 침윤과 부종(A)
  label: '「Sequential anterior segment photographs demonstrating disease progression and treatment response. (A) Initial presentation showing superior corneal wound infiltrate with surrounding stromal edema and anterior chamber hypopyon. (B) Three days following the first anterior chamber washout with intracameral antibiotics, showing partial improvement. (C) End of second anterior chamber washout demonstrating persistent corneal infiltration. (D) Three days postsecond anterior chamber washout with recurrent hypopyon. (E) Postcorneal biopsy showing a full‐thickness defect at the biopsy site. (F) Posttectonic corneal graft showing a clear graft with well‐opposed wound edges and resolved inflammation.」 — Refractory Staphylococcus hominis Endophthalmitis With Corneal Involvement Following Cataract Surgery: A Case Report'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Refractory Staphylococcus hominis Endophthalmitis With Corneal Involvement Following Cataract Surgery: A Case Report. Case Reports in Ophthalmological Medicine'
  doi: 10.1155/crop/7782331
  credit: 'Refractory Staphylococcus hominis Endophthalmitis With Corneal Involvement Following Cataract Surgery: A Case Report. Case Rep Ophthalmol Med. 2026 Jul 6;2026:7782331. doi: 10.1155/crop/7782331 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13338094/
  asset: PMC-PMC13338094_Figure1
  privacy_check: 눈 앞부분 사진만 — 얼굴 없음
---

## 판단 — 왜 유리체내 주입이 먼저인가
- 급성 수술 후 세균 안내염의 치료 중심은 **유리체 천자·배양 + 유리체내 항생제**다. 혈액-안구 장벽 때문에 약을 유리체에 직접 넣어야 치료 농도가 된다.
- 즉시 유리체절제술은 시력이 **빛 감지뿐**일 때만 천자·주입보다 시력 결과가 좋다. 안전수동 이상이면 결과가 같고 수술 위험만 더한다 [[?evs-1995]].
- 정맥 항생제는 시력 결과에 이득이 없었다 [[?evs-1995]]. 점안·경구는 각막·앞방까지만 닿는 보조다.
- 스테로이드는 항생제와 함께 쓸지 논의하는 보조다 — 단독 치료가 아니며 진균 의심에서는 피한다.

## 기전 — 혈액-안구 장벽에서 유리체내 주입으로
안내염은 눈 속 구조(유리체·망막·포도막)의 세균·바이러스·진균·기생충 감염이다. 대개 먼 곳에서 혈행성으로 퍼지며(내인성), 안구 수술이나 관통 외상의 합병증으로도 온다(외인성) [[harrison-21: 32장 p.221]].
- 수술 창상으로 결막·눈꺼풀의 상재균(대개 그람양성 구균)이 앞방·유리체로 들어간다. 유리체는 혈관이 없고 면역 세포가 적어 세균이 자라기 좋다.
- 그에 대한 염증(백혈구 침윤·단백 삼출)이 유리체 혼탁·앞방 고름층·각막 부종을 만들고, 망막은 세균 독소와 염증으로 하루 사이에 파괴될 수 있다.
- 정상 눈의 혈액-안구 장벽(망막색소상피·망막혈관 내피)은 감염을 막기도 하지만 **혈액 속 항생제가 유리체로 들어오지 못하게** 한다 — 유리체내 주입이 치료의 중심인 이유다.
- 내인성은 만성질환·당뇨·면역억제, 정맥 카테터·균혈증에서 패혈 색전이 망막 순환에 걸려 생긴다. 녹내장 여과 수술 뒤에는 수개월·수년 뒤에도 생길 수 있다 [[harrison-21: 32장 p.221]].

## 가르는 소견 — 시작 시각·통증·유리체
- **시작 시각**: 급성 세균 안내염은 대개 수술 뒤 3–7일. 수술 직후 12–24시간 안의 염증은 독성 전방 분절 증후군(TASS, 수술 기구·관류액의 화학적 자극에 의한 무균 염증)을 먼저 생각한다.
- **통증·충혈**: 대개 뚜렷하다. 그러나 시력저하만이 유일한 증상일 수도 있다 [[harrison-21: 32장 p.221]] — 통증이 없다고 배제하지 않는다.
- **앞방·유리체**: 세포·플레어, 고름층, 각막 부종. 유리체 혼탁으로 붉은 반사가 흐리면 B-스캔 초음파로 유리체 에코 증가·망막 부착·맥락막박리를 본다.
- **시력**: 빛 감지 vs 안전수동 이상이 치료를 가르는 첫 정보다.
- **전신**: 수술 후 안내염은 발열·백혈구·C반응단백이 정상인 경우가 많다. 이 「정상 소견」은 내인성보다 창상 경로를 시사한다 — 내인성이면 균혈증·심내막염·간농양 같은 원발 병소가 있다 [[harrison-21: 32장 p.221]].
- 원인 모를 눈 속 감염·염증에서는 숨은 관통 이물·인지되지 않은 외상을 생각한다 [[harrison-21: 32장 p.221]]. 여과포 관련 안내염은 균주(사슬알균·헤모필루스)가 달라 경과가 빠르고 나쁘다 — 이 문장은 원문 미대조.
- **Roth 반점**(흰 중심의 망막 출혈)은 아급성 세균 심내막염에서 특징적이지만 백혈병·당뇨 등에서도 보인다 [[harrison-21: 32장 p.221]].

## 선택 — 시력이 치료를 가른다
- **유리체 검체 배양**은 천자(또는 절제술 중 채취)로 얻는다. 앞방 검체보다 진단 수율이 높다. 치료 전에 얻되, 결과를 기다리지 않고 항생제를 주입한다.
- EVS(백내장·이차 인공수정체 수술 뒤 6주 안 급성 안내염 무작위 시험)에서 즉시 유리체절제술이 이득을 보인 군은 빛 감지 군뿐이었다 [[?evs-1995]].
- **재평가**: 48–72시간 뒤 통증·앞방·유리체 혼탁이 호전되는지 본다. 악화·무반응이면 유리체절제술을 고려하고 항생제를 재주입하며, 배양 결과에 맞춰 약을 조정한다.
- 내인성이 의심되면 혈액배양·원발 병소 영상을 더하고, 원발 병소는 전신 항생제로 치료한다.

## 권고와 예외
- 「감염 = 정맥 항생제」가 안내염에서는 통하지 않는다 — 장벽이 약을 막는다. 답은 유리체내 주입이다.
- 해리슨 32장은 안내염의 정의·경로·고위험군만 다루고 치료(천자·주입·절제술 기준·항생제 조합)는 다루지 않는다 — 치료 서술의 근거는 EVS·ESCRS 이며 원문을 열지 못해 서지만 남겼다(검토 항목).
- 유리체내 항생제의 용량·스테로이드 병용의 세부·TASS 의 진단 기준 문구는 원문 미대조다.

## (심화) 왜 EVS 는 「빛 감지」에서만 유리체절제술의 이득을 보였나
유리체절제술은 세균·독소·염증 산물을 물리적으로 걷어 내고 항생제 확산을 돕지만, 염증으로 부은 눈에서 수술 자체가 망막에 손상을 줄 수 있다. 시력이 빛 감지까지 떨어진 눈은 이미 유리체 안 세균·독소 부담이 커서 걷어 내는 이득이 수술 위험을 넘고, 안전수동 이상으로 남은 눈은 주입한 항생제만으로도 세균을 억제할 여지가 있어 이득이 상쇄된다 — EVS 의 결과를 이렇게 해석한다 [[?evs-1995]]. 이 해석과 수치(빛 감지 군의 시력 회복 비율)는 원문 대조 뒤에 채운다. 오늘날 수술 기법이 좋아져 더 이른 절제술을 주장하는 견해도 있으나, 시험은 EVS 기준으로 묻는다.
