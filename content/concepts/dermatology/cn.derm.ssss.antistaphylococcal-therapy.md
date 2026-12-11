---
id: cn.derm.ssss.antistaphylococcal-therapy
type: concept
topic: Infectious Disease
see_also: [Dermatology, Pediatrics]
date: 2026-09-23
updated: 2026-12-11
version: 3
outline: h147           # 기본틀 슬롯(content/outline/subjects.yaml) — 해리슨 147장 포도알균 감염
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "포도알균 열상피부증후군 — 스테로이드 말고 균을 친다"
objective: "발열·전신 홍반·니콜스키 양성 표층 박리·점막 보존인 어린 소아를 포도알균 열상피부증후군으로 알아보고, 스테로이드가 아니라 정맥 항포도알균 항생제와 수액·상처 관리를 고른다"
objective_kind: 치료
condition: 포도알균 열상피부증후군(SSSS)
exams: [kmle, usmle]
summary:
  - "결론: 점막이 보존된 표층 박리 소아는 SSSS — 정맥 항포도알균 항생제 + 수액·보온·상처 관리."
  - "시험 단서: 어린 소아·발열·전신 홍반·입 주위 딱지·니콜스키(Nikolsky) 양성·점막 정상 = SSSS(scalded skin syndrome)."
  - "왜: 박리는 염증이 아니라 표피박리독소가 과립층의 데스모솜을 자른 결과 — 독소를 내는 균을 없애야 멈춘다."
  - "항생제: 옥사실린·나프실린 또는 1세대 세팔로스포린, MRSA 가 흔하면 반코마이신. 스테로이드는 쓰지 않는다."
  - "점막 침범·표적 병변·새 약물 노출이 있으면 SJS/TEN 을 감별한다 — 성인의 넓은 박리도 먼저 SJS/TEN."
criteria:
  - id: ssss-mechanism
    name: 기전
    kind: 병태 근거
    population: "SSSS"
    statement: "표피박리독소(ETA·ETB)는 표층 피부의 데스모솜 카데린을 자르는 세린 단백분해효소로, 과립층 높이에서 표피를 가른다 [[harrison-21: 147장 p.1181]]"
    exceptions: "성인에서는 드물고, 신기능 저하·면역저하에서 생길 수 있다"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: ssss-antibiotic
    name: 항포도알균 항생제
    kind: 치료 권고
    population: "페니실린 내성 포도알균 감염"
    statement: "옥사실린·나프실린 등 페니실린분해효소 저항 페니실린, 대안으로 세팔로스포린(1세대가 2·3세대보다 못하지 않다) [[harrison-21: 147장 p.1185]]"
    exceptions: "MRSA 가 의심되거나 흔한 지역은 반코마이신 등 — 지역 내성률에 따른다. SSSS 에 대한 구체 용법은 해리슨 147장이 따로 적지 않는다"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
tables:
  - id: ssss-vs-ten
    title: "SSSS 와 중독표피괴사용해(TEN) 가르기"
    role: differential
    span: column
    section: "가르는 소견 — 점막·약물·갈라지는 층"
    columns: ["", "SSSS", "SJS/TEN"]
    rows:
      - ["원인", "포도알균 표피박리독소", "약물(항경련제·설폰아마이드·알로퓨리놀 등)"]
      - ["갈라지는 층", "과립층(표피 안, 얕음)", "표피 전층 괴사(표피-진피 경계)"]
      - ["점막", "대개 보존", "2곳 이상 침범이 흔함"]
      - ["주 연령", "신생아·어린 소아", "성인"]
      - ["치료", "항포도알균 항생제 + 지지", "원인 약 중단 + 화상 치료 수준 지지"]
    note: "SSSS 칸의 원인·층·점막·연령은 해리슨 147장 p.1181·1184. SJS/TEN 칸은 이 장에서 대조하지 않았다(해리슨 60장 영역)."
  - id: ssss-treatment
    title: "치료의 네 축"
    role: treatment
    span: column
    section: "선택 — 균을 향한 치료와 지지"
    columns: ["축", "무엇", "왜"]
    rows:
      - ["항생제", "정맥 옥사실린·나프실린, 대안 1세대 세팔로스포린 [[harrison-21: 147장 p.1185]]. MRSA 가 흔하면 반코마이신 포함", "독소를 만드는 균을 없앤다"]
      - ["수액", "벗겨진 면적에 비례해 보충", "피부 장벽이 없어져 수분 손실이 크다 [[harrison-21: 147장 p.1184]]"]
      - ["보온", "체온 유지", "넓은 박리에서 체온을 잃기 쉽다"]
      - ["상처", "비고착성 드레싱·통증 조절", "과립층 분리라 진피가 남아 대개 흉터 없이 낫는다"]
      - ["쓰지 않는다", "국소·전신 스테로이드", "원인 치료가 아니고 감염 조절을 방해할 수 있다"]
pitfalls:
  - contrast: "「피부가 빨갛고 벗겨진다 = 피부 염증 → 스테로이드」 vs SSSS"
    point: "SSSS 의 피부 소견은 염증이 아니라 독소가 데스모솜을 자른 결과다. 독소를 만드는 균을 없애야 박리가 멈춘다. 국소든 전신이든 스테로이드는 원인을 건드리지 못하고 감염 조절을 방해할 수 있다."
    exception: "발열·전신 증상 없는 국한된 습진·접촉피부염은 국소 스테로이드의 자리다 — 발열·딱지(감염 병소)·니콜스키 양성·점막 보존이 가른다."
    cites: ["harrison-21"]
    covers: ["kmle-2026-0168:A"]
  - contrast: "점막 보존 vs 점막 침범"
    point: "SSSS 는 점막이 대개 보존된다 [[harrison-21: 147장 p.1184]]. 입·눈·생식기 점막이 벗겨지고 새 약물 노출이 있으면 SJS/TEN 쪽으로 판단을 옮긴다."
    cites: ["harrison-21"]
diagram:
  title: "표층 박리 소아 — SSSS 확인에서 치료까지"
  nodes:
    - {id: start, kind: start, text: "소아 발열·전신 홍반·문지르면 벗겨지는 피부"}
    - {id: muc, kind: decision, text: "점막 침범·새 약물 노출이 있나?"}
    - {id: mucask, kind: info, text: "입·눈·생식기 점막과 최근 시작한 약 확인"}
    - {id: ten, kind: alert, text: "SJS/TEN 감별 — 원인 약 중단(표)"}
    - {id: ssss, kind: step, text: "SSSS — 표피박리독소가 과립층을 가름"}
    - {id: cult, kind: step, text: "배양은 병소(코·결막·배꼽)에서"}
    - {id: abx, kind: end, text: "정맥 항포도알균 항생제 + 수액·보온"}
  edges:
    - {from: start, to: muc}
    - {from: muc, to: ssss, label: "없음"}
    - {from: muc, to: ten, label: "있음"}
    - {from: muc, to: mucask, label: "모름"}
    - {from: mucask, to: ssss, label: "보존·노출 없음"}
    - {from: mucask, to: ten, label: "침범·노출"}
    - {from: ssss, to: cult}
    - {from: cult, to: abx}
diagram_notes:
  - "항생제: 옥사실린·나프실린, 대안 1세대 세팔로스포린 — MRSA 가 흔한 지역이면 반코마이신을 포함한다."
  - "국소·전신 스테로이드는 쓰지 않는다 — 원인 치료가 아니다."
  - "벗겨진 곳에는 균이 없을 수 있다 — 배양은 박리된 피부보다 병소에서 얻는다. 혈액배양은 소아에서 흔히 음성이다."
  - "성인의 넓은 박리는 SSSS 가 드물어 먼저 SJS/TEN 을 생각한다."
checks:
  - q: "SSSS 에서 표피가 얕게 벗겨지는 이유는?"
    a: "표피박리독소가 표층 표피의 데스모솜 카데린을 잘라 과립층 높이에서 갈라지기 때문이다."
  - q: "SSSS 의 1차 치료는?"
    a: "정맥 항포도알균 항생제(옥사실린·나프실린 또는 1세대 세팔로스포린, MRSA 위험이면 반코마이신)와 수액·보온·상처 관리."
  - q: "SSSS 와 TEN 을 가르는 진찰 소견 하나는?"
    a: "점막 — SSSS 는 대개 보존, TEN 은 흔히 침범."
variants:
  - id: v1
    of: kmle-2026-0168
    flip: true
    changed: "점막 보존·입 주위 딱지를 「입안·결막 짓무름과 표적 모양 반점」으로 바꾸고, 2주 전 시작한 항경련제를 넣음 → SSSS 가 아니라 SJS/TEN 이 되어 답이 「항포도알균 항생제」에서 「원인 약 중단」으로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 점막 침범과 새 약물"
    stem: "9세 여아가 사흘 전부터 열이 나고 얼굴과 몸통에 가운데가 짙은 붉은 반점이 퍼지더니 일부가 물집으로 변해 벗겨진다. 입술과 입안이 헐어 먹지 못하고 양쪽 눈이 충혈되어 있다. 3주 전 뇌전증으로 카르바마제핀을 시작했다. 벗겨진 면적은 체표면의 약 15% 다. 가장 먼저 할 처치는?"
    choices: ["A. 정맥 항포도알균 항생제를 투여한다", "B. 카르바마제핀을 즉시 중단한다", "C. 국소 스테로이드를 바른다", "D. 아시클로버를 투여한다", "E. 광선치료를 한다"]
    answer: "B"
    explanation: "새 약(카르바마제핀) 시작 뒤 수주 안에 생긴 표적 모양 반점·물집·박리에 입안·눈 점막 침범이 있으면 SJS/TEN 이다. 가장 먼저 원인 약을 끊는다. 원래 문항처럼 점막이 보존되고 입 주위 딱지(포도알균 병소)가 있는 어린 소아라면 SSSS 로 항포도알균 항생제가 답이다 — 점막과 약물 노출이 둘을 가른다."
    kind: application
  - id: v2
    of: kmle-2026-0168
    flip: false
    changed: "나이·성별(생후 10일 여아)·감염 병소(입 주위 대신 배꼽 둘레 발적)·박리 부위를 바꾸고 「발열·니콜스키 양성 표층 박리·점막 보존」은 그대로 → 답은 여전히 정맥 항포도알균 항생제"
    context: "겉모습만 바꾸고 답은 같은 변형 — 신생아 배꼽 감염 뒤 박리"
    stem: "생후 10일 된 여아가 하루 전부터 열이 나고 잘 먹지 않으며 보챈다. 이틀 전부터 배꼽 둘레가 붉고 진물이 났고, 오늘은 목과 겨드랑이 피부가 빨갛게 되어 살짝 문질러도 얇게 벗겨진다. 입안과 눈은 정상이다. 체온 38.4 ℃, 맥박 176회/분. 가장 적절한 치료는?"
    choices: ["A. 전신 스테로이드를 투여한다", "B. 국소 스테로이드를 바른다", "C. 정맥 항포도알균 항생제와 수액을 투여한다", "D. 아시클로버를 투여한다", "E. 보습제만 바르고 경과를 본다"]
    answer: "C"
    explanation: "배꼽 감염 병소, 발열, 문지르면 얇게 벗겨지는 피부(니콜스키 양성), 점막 보존은 신생아 SSSS 다. 병소가 입 주위든 배꼽이든 결정 단서는 같다 — 표피박리독소를 내는 포도알균을 정맥 항생제(옥사실린·나프실린, 대안 1세대 세팔로스포린)로 치료하고 수분 손실을 보충한다 [[harrison-21: 147장 p.1184–1185]]. 스테로이드는 원인 치료가 아니다."
    kind: application
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 62: Immunologically Mediated Skin Diseases · Chapter 152: Staphylococcal Infections"
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 62장 p.410 · 152장 p.1198, 1201"
    checked_at: 2026-12-11
    checked: "본문 대조(PC, 22판 PDF — 2026-12-11 미대조 표시 보강). 62장 p.410: 낙엽천포창은 Dsg1 자가항체로 표피 얕은 층에 물집, 구강 점막의 Dsg1 은 Dsg3 동시 발현이 보상해 병변 분포를 설명. 152장 p.1198: 박탈독소 ETA·ETB 는 피부 얕은 층의 데스모솜 카데린을 자르는 세린 단백분해효소; p.1201: SSSS 는 주로 신생아·소아, 국소 감염 뒤, 체액 손실. 혈액배양 음성 빈도는 이 장에 없다"
    verified: text
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 147: Staphylococcal Infections"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 147장 p.1180–1185"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 147장 문서) — p.1180 독소 3종·항독소 항체 보호 · p.1181 표피박리독소 ETA·ETB 는 표층 피부 데스모솜 카데린을 자르는 세린 단백분해효소, 과립층에서 분리, 신생아에 가장 흔함 · p.1184 SSSS 는 신생아·소아, 국소 물집에서 광범위 박리까지, 얇은 수포가 살짝 눌러도 터짐, 점막은 대개 보존, 발열·보챔·수유 곤란, 수분 손실, 국소 감염에 뒤따름, 성인은 드묾 · p.1185 페니실린 내성은 옥사실린·나프실린, 세팔로스포린 대안(1세대가 2·3세대보다 못하지 않음). SSSS 의 구체 치료 용법·수액량·SJS/TEN 비교는 이 장에 없다"
    verified: text
  - id: ladhani-1999
    org: "Ladhani S, Joannou CL, Lochrie DP, Evans RW, Poston SM (종설)"
    title: "Clinical, microbial, and biochemical aspects of the exfoliative toxins causing staphylococcal scalded-skin syndrome"
    kind: review
    year: 1999
    citation: "Clin Microbiol Rev 1999;12(2):224-242"
    doi: "10.1128/CMR.12.2.224"
    url: "https://doi.org/10.1128/CMR.12.2.224"
    checked_at: 2026-09-23
    checked: "서지만 — 이 컨테이너에서 doi·PubMed 접근이 막혀 대조하지 못함(데스모글레인 1 표적 서술은 미대조)"
    verified: citation
figures_rejected:
- asset: PMC-PMC12738164_Figure2
  reason: 얼굴(눈 주위) 사진 — 싣지 않는다
- asset: PMC-PMC11955687_Figure1
  reason: 모든 패널이 영아의 얼굴·머리 — 얼굴 없는 부위 패널이 없다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc9854745_figure2.jpg
  kind: photo
  at: 기전 — 데스모솜 접착에서 과립층 분리로
  shows: 물집 지붕 생검 — 각질층과 과립층의 떨어진 가시세포만 있는 얕은 분리
  look_for:
  - 물집 지붕을 이루는 각질층 층판(초록 화살표)
  - 과립층에서 떨어져 나온 가시세포(파란 화살표)
  label: '「Histology of staphylococcal scalded skin syndrome. Microscopical picture of the snap-frozen blister roof biopsy, showing only horn lamellae of the stratum corneum (green arrow) and some acantholytic epithelial cells (blue arrows) of the granular layer of the epidermis, compatible with SSSS.」 — Staphylococcal Scalded Skin Syndrome in Neonates: Case Series and Overview of Outbreaks'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Staphylococcal Scalded Skin Syndrome in Neonates: Case Series and Overview of Outbreaks. Antibiotics'
  doi: 10.3390/antibiotics12010038
  credit: 'Staphylococcal Scalded Skin Syndrome in Neonates: Case Series and Overview of Outbreaks. Antibiotics (Basel). 2022 Dec 26;12(1):38. doi: 10.3390/antibiotics12010038 (CC BY) — Figure 2'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC9854745/
  asset: PMC-PMC9854745_Figure2
  privacy_check: 조직 사진 — 얼굴·문신·이름·병원 표지 없음
---

## 판단 — 왜 항포도알균 항생제가 먼저인가
- 피부가 벗겨지는 것은 염증이 아니라 **독소가 표피 접착을 자른 결과**다 — 독소를 만드는 황색포도알균이 과녁이다.
- 독소는 국소 감염 병소(입 주위 딱지·코·배꼽·결막)에서 나와 혈류로 퍼져 감염되지 않은 먼 피부까지 벗긴다 [[harrison-21: 147장 p.1181]].
- 스테로이드는 원인을 건드리지 못하고 감염 조절을 방해할 수 있다.
- 점막 보존과 새 약물 노출 없음이 SJS/TEN 을 밀어낸다.

## 기전 — 데스모솜 접착에서 과립층 분리로
정상 표피의 각질형성세포는 데스모솜으로 서로 붙어 있다. 표피 위층에서는 데스모글레인 1 이 이 접착을 맡는다 [[harrison-22: 62장 p.410]]. 표피박리독소 ETA·ETB 는 세린 단백분해효소로 표층의 데스모솜 카데린을 잘라 **과립층 높이**에서 표피를 가른다 [[harrison-21: 147장 p.1181]]. 점막 상피는 위층 접착을 데스모글레인 1 에 덜 의존하므로 대개 보존된다 [[harrison-22: 62장 p.410]]. 주로 신생아와 어린 소아에게 생기며 [[harrison-21: 147장 p.1184]], 독소에 대한 항체가 아직 없고 독소 배설이 적기 때문으로 설명된다 — 항독소 항체가 SSSS 를 막는다는 근거가 있다 [[harrison-21: 147장 p.1180]].
- 독소가 퍼짐 → 발열·보챔·전신 홍반, 피부가 아프다.
- 과립층 분리 → 얇은 수포가 살짝 눌러도 터지고 벗겨진다(니콜스키 양성) [[harrison-21: 147장 p.1184]].
- 넓게 벗겨지면 피부 장벽이 없어져 **수분 손실**이 크고 [[harrison-21: 147장 p.1184]] 체온도 잃기 쉽다.

## 가르는 소견 — 점막·약물·갈라지는 층
- **SJS/TEN**: 약물 노출, 점막 침범, 표피 전층 괴사(표).
- **수포성 농가진**: 독소가 병소 자리에만 작용한 국한형 — 같은 독소 스펙트럼의 한쪽 끝이다 [[harrison-21: 147장 p.1184]].
- **성홍열·독성쇼크증후군**: 홍반은 있으나 표층 박리가 이렇게 일찍 넓게 오지 않는다.
- 진단은 임상적이다. 병소 배양으로 포도알균과 감수성을 확인하고, 수분·전해질·신기능을 본다. 벗겨진 곳에는 균이 없을 수 있고, 혈액배양은 소아에서 흔히 음성이다 [[?ladhani-1999]] — 음성이 진단을 지우지 않는다.

## 선택 — 균을 향한 치료와 지지
- 네 축(표): 정맥 항포도알균 항생제 · 수액 · 보온 · 상처 관리.
- 박리는 균이 없어지고 독소 생산이 멈춘 뒤 대개 흉터 없이 낫는다(과립층 분리라 진피가 남는다).

## 권고와 예외
- 스테로이드(국소·전신)는 쓰지 않는다 — 원인 치료가 아니다.
- 성인 SSSS 는 드물다 [[harrison-21: 147장 p.1184]] — 신기능 저하·면역저하에서 생길 수 있으나, 성인에서 넓은 박리는 먼저 SJS/TEN 을 생각한다.
- SSSS 의 구체 항생제 용법·수액량은 해리슨 147장이 따로 적지 않는다(검토 항목).

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 147장 p.1180–1185)

## (심화) 같은 독소, 두 모습
수포성 농가진과 SSSS 는 같은 표피박리독소의 국소형과 전신형이다. 독소가 병소 안에 머물면 국한된 물집, 혈류로 퍼지면 먼 곳까지 벗겨진다. 그래서 어느 쪽이든 치료의 과녁은 독소를 만드는 **균**이다.
