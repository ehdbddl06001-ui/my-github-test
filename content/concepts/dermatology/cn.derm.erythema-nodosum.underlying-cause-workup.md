---
id: cn.derm.erythema-nodosum.underlying-cause-workup
type: concept
topic: Dermatology
see_also: [Rheumatology, Infectious Disease, Gastroenterology]
date: 2026-09-23
updated: 2026-12-11
version: 4
outline: h58            # 기본틀 슬롯(content/outline/subjects.yaml)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "결절홍반 — 정강이 압통 결절은 원인 검사가 먼저"
objective: "정강이 앞의 궤양 없는 압통성 붉은 결절을 결절홍반으로 알아보고, 다음 단계로 기저 원인 검사를 고른다"
objective_kind: 검사 선택
condition: 결절홍반(erythema nodosum)
exams: [kmle, usmle]
summary:
  - "결론: 결절홍반을 보면 다음 단계는 병변 치료가 아니라 기저 원인 검사다."
  - "시험 단서: 양 정강이 앞의 아프고 붉은 결절, 궤양·흉터 없음, 발열·관절통 ± (erythema nodosum)."
  - "왜: 병변 안에 균·종양이 없는 반응성 격막성 지방층염(septal panniculitis)이라 원인이 병의 본체다."
  - "원인: 연쇄구균·상기도 감염, 사르코이드증, 염증성 장질환, 약물(경구피임약·설폰아마이드·페니실린), 결핵."
  - "치료는 원인 치료 + 안정·병변 자극 피하기·NSAID. 감염·결핵 배제 전 전신 스테로이드는 쓰지 않는다."
pitfalls:
  - contrast: "「붉고 아픈 피부 결절 = 국소 스테로이드」 vs 결절홍반"
    point: "결절홍반은 피부 병이라기보다 전신 질환의 신호다. 병변을 가라앉히는 국소 치료는 원인을 찾는 일을 대신하지 못하고, 깊은 지방층 병변이라 국소제의 효과도 제한적이다. 치료는 원인 검사 뒤 원인 치료와 NSAID·안정이다."
    exception: "원인 검사를 마친 뒤 증상 완화를 위한 보조 요법은 가능하다 — 단독 치료가 아닐 뿐이다."
    cites: ["harrison-21", "schwartz-2007"]
    covers: ["kmle-2026-0169:D"]
  - contrast: "결절홍반 vs 경결홍반(결절성 혈관염)"
    point: "결절홍반은 정강이, 궤양·흉터 없이 낫는다. 경결홍반은 종아리에 흔하고 궤양이 생기거나 흉터가 남으며 결핵균 DNA 와 관련된다 [[harrison-21: 58장 p.397]]."
    cites: ["harrison-21"]
  - contrast: "발열·백혈구 증가 = 중증 감염 → 항생제 먼저?"
    point: "원인 질환이 없어도 발열·권태·백혈구 증가·관절통이 동반될 수 있다 [[harrison-21: 58장 p.397]]. 항생제는 원인(연쇄구균 등)이 확인된 뒤 그 원인에 맞춘다."
    cites: ["harrison-21"]
criteria:
  - id: en-cause-first
    name: 원인 검색
    kind: 진료 원칙
    population: "결절홍반으로 판단된 환자"
    statement: "원인 질환 없이도 발열·권태·백혈구 증가·관절통이 있을 수 있으나 기저 질환 가능성은 배제해야 한다. 흔한 연관은 연쇄구균 감염·상기도 바이러스 감염·사르코이드증·염증성 장질환과 약물(경구피임약·설폰아마이드·페니실린 등) [[harrison-21: 58장 p.397]]"
    exceptions: "원인을 끝내 못 찾는 특발성도 흔하다(최대 55 %) — 검사를 했는데 음성이면 대증치료로 경과를 본다 [[schwartz-2007: 표 2 · 치료]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
tables:
  - id: en-causes
    title: "결절홍반의 원인 — 무엇으로 찾나"
    role: tests
    span: column
    section: "선택 — 원인을 찾는 검사"
    columns: ["원인 무리", "예", "먼저 할 검사"]
    rows:
      - ["감염", "연쇄구균 인두염, 상기도 바이러스, 예르시니아·살모넬라 장염, 결핵", "인후배양·ASO, 대변배양, 흉부 X선·결핵 검사"]
      - ["염증 질환", "사르코이드증, 염증성 장질환", "흉부 X선(양측 폐문 림프절), 복부 증상·대변 검사"]
      - ["약물·호르몬", "경구피임약, 설폰아마이드, 페니실린", "약물력, 임신 여부"]
    note: "원인 목록은 해리슨 58장 p.397. 검사 선택은 원인 목록에서 끌어낸 것으로 해리슨이 순서를 정하지 않는다."
  - id: en-ddx
    title: "정강이·다리의 붉은 결절 — 가르는 소견"
    role: differential
    span: column
    section: "가르는 소견 — 위치·궤양·흉터"
    columns: ["질환", "가르는 소견", "다음 단계"]
    rows:
      - ["결절홍반", "양 정강이 앞, 궤양·흉터 없이 멍 색으로 가라앉음 [[harrison-21: 58장 p.397]]", "원인 검사"]
      - ["경결홍반·결절성 혈관염", "종아리, 궤양·흉터 가능, 결핵과 연관 [[harrison-21: 58장 p.397]]", "깊은 생검·결핵 검사"]
      - ["봉와직염", "한쪽, 경계가 퍼지는 홍반 — 양쪽 대칭 결절이 아님", "감염 치료"]
      - ["루푸스 지방층염", "뺨·위팔·엉덩이처럼 지방이 많은 자리 [[harrison-21: 58장 p.397]]", "—"]
diagram:
  title: "결절홍반 — 알아보기에서 원인 검사까지"
  nodes:
    - {id: start, kind: start, text: "양 정강이 앞의 아프고 붉은 결절"}
    - {id: site, kind: decision, text: "종아리·궤양·흉터가 있나?"}
    - {id: siteask, kind: info, text: "위치·궤양·흉터 경과를 확인"}
    - {id: ev, kind: alert, text: "경결홍반 의심 — 깊은 생검·결핵 검사"}
    - {id: workup, kind: step, text: "결절홍반 → 원인 검사(표)"}
    - {id: cause, kind: decision, text: "원인을 찾았나?"}
    - {id: treat, kind: end, text: "원인 치료 + 안정·자극 피하기·NSAID"}
    - {id: idio, kind: end, text: "특발성 — 대증치료로 경과 관찰"}
  edges:
    - {from: start, to: site}
    - {from: site, to: workup, label: "없음"}
    - {from: site, to: ev, label: "있음"}
    - {from: site, to: siteask, label: "정보 없음"}
    - {from: siteask, to: workup, label: "정강이·궤양 없음"}
    - {from: siteask, to: ev, label: "종아리·궤양"}
    - {from: workup, to: cause}
    - {from: cause, to: treat, label: "찾음"}
    - {from: cause, to: idio, label: "음성"}
diagram_notes:
  - "원인 질환이 없어도 발열·권태·백혈구 증가·관절통이 올 수 있다 — 이를 중증 감염의 근거로 항생제를 먼저 쓰지 않는다."
  - "생검이 필요하면 지방층까지 포함한 깊은 조직 — 표재 생검으로는 지방층염을 볼 수 없다."
  - "결핵·감염을 배제하기 전 전신 스테로이드는 쓰지 않는다. 국소 스테로이드는 원인 검사를 대신하지 않는다."
checks:
  - q: "결절홍반을 진단했을 때 가장 먼저 할 일은?"
    a: "기저 원인 검사 — 인후배양·ASO, 흉부 X선, 약물력·임신 여부, 복부 증상 확인. 병변 자체 치료가 먼저가 아니다."
  - q: "결절홍반과 경결홍반을 가르는 두 가지는?"
    a: "위치(정강이 vs 종아리)와 경과(궤양·흉터 없음 vs 궤양·흉터 가능)."
  - q: "결절홍반 환자에게 흉부 X선을 찍는 이유는?"
    a: "사르코이드증(양측 폐문 림프절 비대)과 결핵을 찾기 위해서다."
variants:
  - id: v1
    of: kmle-2026-0169
    flip: true
    changed: "병변 위치·경과를 「정강이 앞, 궤양 없음」에서 「종아리 뒤쪽, 일부 궤양·흉터」로, 선행 인후염 대신 결핵 접촉력을 넣음 → 결절홍반이 아니라 경결홍반이 의심되어 답이 「원인 검사」 대신 「깊은 절개생검과 결핵 검사」로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 종아리의 궤양성 결절"
    stem: "38세 여자가 3개월 전부터 양쪽 종아리 뒤쪽에 생겼다 가라앉기를 반복하는 붉은 결절로 왔다. 결절은 약간 아프고, 일부는 터져 얕은 궤양을 만든 뒤 오목한 흉터를 남겼다. 2년 전 함께 살던 시어머니가 폐결핵으로 치료받았다. 발열·관절통은 없고 최근 인후통도 없었다. 흉부 X선은 정상이다. 진단을 위해 가장 적절한 검사는?"
    choices: ["A. 표재 면도생검", "B. 지방층까지 포함한 깊은 절개생검과 결핵 검사", "C. 항스트렙토리신O 추적", "D. 대장내시경", "E. 검사 없이 NSAID 로 경과관찰"]
    answer: "B"
    explanation: "종아리 뒤쪽·궤양·흉터·결핵 접촉력은 경결홍반(결절성 혈관염)을 가리킨다 — 결절홍반은 정강이 앞에 생기고 궤양·흉터 없이 낫는다 [[harrison-21: 58장 p.397]]. 지방층염은 표재 생검으로 보이지 않으므로 깊은 생검이 필요하고, 경결홍반은 결핵과 관련되므로 결핵 검사를 함께 한다. ASO 는 결절홍반의 연쇄구균 원인 검색이고, 원래 문항처럼 정강이 앞의 궤양 없는 결절이라면 원인 검사가 먼저다."
    kind: application
  - id: v2
    of: kmle-2026-0169
    flip: false
    changed: "나이·성별(19세 남자)·선행 원인 단서(인후염 대신 설사 뒤)·검사 제시 순서를 바꾸고 「정강이 앞 궤양 없는 압통성 결절」은 그대로 → 답은 여전히 기저 원인 검사"
    context: "겉모습만 바꾸고 답은 같은 변형 — 장염 뒤 생긴 정강이 결절"
    stem: "19세 남자가 5일 전부터 양쪽 정강이 앞이 아프고 붉게 부어오른 몇 개의 결절로 왔다. 2주 전 사흘간 설사와 복통을 앓고 나았다. 결절은 누르면 아프고 따뜻하며 궤양은 없다. 체온 37.6 ℃, 발목 관절이 아프다. ESR 38 mm/hr 이다. 가장 적절한 다음 단계는?"
    choices: ["A. 병변을 절제해 조직검사한다", "B. 원인을 찾기 위한 검사(대변배양·흉부 X선·약물력 등)를 한다", "C. 고용량 전신 스테로이드를 시작한다", "D. 강한 국소 스테로이드를 바른다", "E. 장기간 경구 항생제를 투여한다"]
    answer: "B"
    explanation: "정강이 앞의 궤양 없는 압통성 결절에 발열·관절통·ESR 상승이면 결절홍반이다. 선행 사건이 인후염이든 장염이든 결정 단서는 같다 — 결절홍반은 반응성 지방층염이라 원인(예르시니아·살모넬라 장염, 염증성 장질환, 연쇄구균, 사르코이드증, 약물)을 찾는 것이 다음 단계다 [[harrison-21: 58장 p.397]]. 전신 스테로이드는 감염·결핵을 배제하기 전에는 쓰지 않고, 항생제는 원인이 확인된 뒤 그 원인에 맞춘다."
    kind: application
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 58: Skin Manifestations of Internal Disease"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 58장 p.397 (Subcutaneous nodules — panniculitis)"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 58장 문서, 인쇄쪽 p.397) — 결절홍반은 지방층염의 한 형태, 다른 지방층염과 달리 궤양·흉터가 없다 · 정강이가 가장 흔한 위치(경결홍반은 종아리) · 붉다가 멍 같은 푸른색으로 가라앉음 · 원인 질환 없이도 발열·권태·백혈구 증가·관절통/관절염 가능하나 기저 질환은 배제해야 함 · 흔한 연관: 연쇄구균·상기도 바이러스·사르코이드증·염증성 장질환·약물(경구피임약·설폰아마이드·페니실린·브로마이드·아이오다이드·BRAF 억제제) · 드문 연관: 예르시니아·살모넬라 장염, 콕시디오이데스, 결핵 등 · 경결홍반은 결핵균 DNA 와 연관. 대증치료(NSAID·안정)는 이 장에서 확인하지 않았다"
    verified: text
  - id: schwartz-2007
    org: "Schwartz RA, Nervi SJ (종설)"
    title: "Erythema nodosum: a sign of systemic disease"
    kind: review
    year: 2007
    citation: "Am Fam Physician 2007;75(5):695-700"
    pmid: "17375516"
    url: "https://www.aafp.org/pubs/afp/issues/2007/0301/p695.html"
    checked_at: 2026-12-11
    checked: "본문 대조(PC, AAFP 누리집 본문 — 2026-12-11 미대조 표시 보강). 표 2: 특발성 최대 55 %, 본문 「대개 특발성」; 치료: 가장 중요한 것은 기저 질환 치료, 안정·병변 자극 피하기, 통증은 NSAID(크론병 연관이면 악화 우려로 피함), 요오드화칼륨, 전신 스테로이드는 감염·패혈증 위험·악성 종양을 배제한 뒤; 경과: 저절로 끝나며 완전히 낫기까지 약 1–2개월, 위축·흉터 없음. 다리 올리기는 이 글에 없다"
    verified: text
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13181270_figure1.jpg
  kind: photo
  at: 기전 — 격막 지방층염에서 소견으로
  shows: 결절홍반 — 양 정강이 앞의 붉은 결절(소아, 셀리악병 동반 증례)
  look_for:
  - 정강이 앞쪽에 흩어진 경계가 흐린 붉은 결절 여러 개
  - 비늘·궤양 없이 피부 아래가 부푼 모양
  label: '「Pretibial nodules characteristic of erythema nodosum.」 — Celiac Disease Presenting With Erythema Nodosum in a Child: Case Report and Review of the Literature'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Celiac Disease Presenting With Erythema Nodosum in a Child: Case Report and Review of the Literature. Case Reports in Pediatrics'
  doi: 10.1155/crpe/9684135
  credit: 'Celiac Disease Presenting With Erythema Nodosum in a Child: Case Report and Review of the Literature. Case Rep Pediatr. 2026 May 18;2026:9684135. doi: 10.1155/crpe/9684135 (CC BY) — FIGURE 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13181270/
  asset: PMC-PMC13181270_FIGURE1
  privacy_check: 양 하퇴부만 — 얼굴·문신·이름 없음
---

## 판단 — 왜 원인 검사가 먼저인가
- 결절홍반은 감염·염증 질환·약물에 대한 **면역 반응이 피부에 드러난 것**이다 — 병변 안에 균이나 종양이 없다 [[harrison-21: 58장 p.397]].
- 그래서 병변을 가라앉히는 치료(국소 스테로이드·절제)는 원인을 놓친다. 다음 단계는 원인 검사다(표).
- 원인 질환이 없어도 발열·권태·백혈구 증가·관절통/관절염이 동반될 수 있으나, 기저 질환은 배제해야 한다 [[harrison-21: 58장 p.397]].
- 진단은 대개 임상적이다 — 검사는 **원인을 찾기 위한 것**이다.

## 기전 — 격막 지방층염에서 소견으로
정상 피하지방은 지방 소엽과 그 사이를 나누는 결합조직 **격막(septum)** 으로 이루어진다. 결절홍반에서는 항원(연쇄구균 항원, 약물, 사르코이드증의 면역 활성 등)에 대한 과민 반응으로 격막에 염증세포가 모인다. 지방 소엽 자체가 괴사하지 않으므로 **궤양이나 흉터 없이** 낫는다 — 다른 지방층염과 가르는 핵심이다 [[harrison-21: 58장 p.397]].
- 깊은 지방층 염증 → 표면은 매끈하고 만지면 단단하고 아픈 결절. 표면 비늘·물집이 없다.
- 염증이 가라앉으면서 혈색소가 분해 → 붉은색에서 **멍 같은 푸른색**으로 바뀐다 [[harrison-21: 58장 p.397]].

## 가르는 소견 — 위치·궤양·흉터
- 위치(정강이 vs 종아리)와 경과(궤양·흉터 유무)가 결절홍반과 경결홍반을 가른다(표).
- 생검이 필요하면 지방층까지 포함한 깊은 조직을 얻어야 한다 — 표재 생검으로는 지방층염을 볼 수 없다.

## 선택 — 원인을 찾는 검사
- 원인 무리별로 먼저 할 검사를 고른다(표). 흉부 X선은 사르코이드증(양측 폐문 림프절)과 결핵을 찾는다.
- 원인을 치료하고(연쇄구균이면 항생제, 약물이면 중단), 병변에는 안정·자극 피하기·NSAID 등 대증치료를 한다(크론병에 동반되면 NSAID 는 피한다) [[schwartz-2007: 치료]]. 결절은 대개 저절로 가라앉지만 완전히 낫기까지 1~2개월 걸리고 흉터는 남기지 않는다 [[schwartz-2007: 치료]].
- 결핵·감염(패혈증 위험)·악성 종양을 배제하기 전 전신 스테로이드는 쓰지 않는다 [[schwartz-2007: 치료]].

## 권고와 예외
- 원인 검사를 해도 원인을 못 찾는 특발성이 적지 않다(최대 55 %) [[schwartz-2007: 표 2]] — 음성이면 대증치료로 경과를 본다.
- 국소 스테로이드는 원인 검사를 대신하지 않는다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 58장 p.397)

## (심화) 다른 병의 신호인 피부 소견
결절홍반처럼 **다른 병의 신호인 피부 소견**에서는 원인을 찾는 것이 다음 단계다. 같은 구조가 흑색극세포증(인슐린 저항성·위암), 괴저성 농피증(염증성 장질환)에도 되풀이된다.
