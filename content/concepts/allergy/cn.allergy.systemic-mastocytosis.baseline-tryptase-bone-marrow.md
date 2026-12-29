---
id: cn.allergy.systemic-mastocytosis.baseline-tryptase-bone-marrow
type: concept
topic: Allergy
date: 2026-12-28
updated: 2026-12-29
version: 2
outline: h354   # 기본틀 슬롯 — 해리슨 22판 366장 Mastocytosis
confidence: medium
review_status: unreviewed
note_form: 2            # 기본틀 빈 슬롯([gap])으로 쓴 정리본 — 오답 연결 없음
title: "전신 비만세포증 — 기저 트립타제 다음은 골수"
objective: "벌 쏘임 뒤 저혈압성 아나필락시스나 색소성 피부 병변이 있는 성인에서 안정기 기저 트립타제로 전신 비만세포증을 의심하고, 골수 생검과 KIT D816V 검사로 확진하도록 고른다"
objective_kind: 검사 선택
condition: 전신 비만세포증(systemic mastocytosis)
exams: [usmle, kmle]
summary:
  - "결론: 안정기 트립타제가 높고 의심 소견이 있으면 골수 생검으로 전신 비만세포증을 확진한다."
  - "시험 단서: 벌에 쏘여 두드러기 없이 실신, 문지르면 부푸는 적갈색 반점 — baseline tryptase, Darier sign."
  - "왜: 기저 트립타제는 비만세포의 양을 반영하지만, 병은 조직에서 비만세포 무리를 보아야 확정된다."
  - "급성기 수치만으로는 가르지 못한다. 어떤 아나필락시스든 발작 때는 트립타제가 오를 수 있다."
pitfalls:
  - contrast: "발작 때 오른 트립타제 = 비만세포증?"
    point: "발작 때의 상승은 비만세포가 깨어났다는 뜻일 뿐이다. 트립타제는 60~90분에 정점이고 5시간까지 잴 수 있다. 몸이 안정된 뒤 다시 재어 기저치를 정한다 [[harrison-22: 364장 p.2813]]."
  - contrast: "기저 트립타제가 높으면 곧 확진?"
    point: "20 ng/mL 초과는 부기준 하나일 뿐이다 [[harrison-22: 366장 p.2821]]. 서구 인구의 약 6 %가 가진 유전성 알파트립타제혈증도 기저치를 올린다 [[harrison-22: 364장 p.2813]]."
  - contrast: "두드러기가 없으니 아나필락시스가 아니다?"
    point: "IgE 매개 · 특발성 아나필락시스는 대개 두드러기 · 혈관부종 · 기관지 수축으로 온다. 전신 비만세포증의 아나필락시스에서는 이 소견이 전형적이지 않다 [[harrison-22: 366장 p.2821]]. 갑작스러운 혈관 허탈이 단서다."
  - contrast: "아이의 피부 비만세포증도 골수부터?"
    point: "소아는 대개 피부에만 있고 내부 장기 침범이 드물며 사춘기 전에 흔히 저절로 사라진다 [[harrison-22: 366장 p.2820]]. 성인의 같은 피부 병변은 전신 질환에 동반될 수 있다 [[harrison-22: 366장 p.2820]]."
tables:
  - id: flush-ddx
    section: "가르는 소견 — 홍조와 허탈의 다른 원인"
    title: "홍조 · 저혈압 발작 — 무엇을 재어 가르나"
    role: differential
    span: column
    columns: ["원인", "가르는 검사 · 소견"]
    rows:
      - ["전신 비만세포증", "기저 트립타제 상승, 골수의 방추형 비만세포 [[harrison-22: 364장 p.2813]]"]
      - ["IgE 매개 아나필락시스", "유발 물질의 피부시험 · 특이 IgE 양성 [[harrison-22: 364장 p.2813]]"]
      - ["유전성 알파트립타제혈증", "기저 트립타제 상승, TPSAB1 유전자 사본 증가, 상염색체 우성 [[harrison-22: 366장 p.2821]]"]
      - ["카르시노이드 증후군", "소변 5-HIAA 상승 [[harrison-22: 364장 p.2813]]"]
      - ["갈색세포종", "소변 메타네프린 상승 [[harrison-22: 364장 p.2813]]"]
      - ["히스타민 생선 중독(scombroid)", "트립타제가 오르지 않는다 [[harrison-22: 364장 p.2813]]"]
criteria:
  - id: acute-rise
    name: 급성 비만세포 활성의 판정(20 % + 2 규칙)
    kind: 계산
    population: "아나필락시스가 의심되고 기저 트립타제를 아는 환자"
    statement: "급성기 트립타제가 기저치 × 1.2 + 2 ng/mL 이상이면 의미 있는 비만세포 활성이다 [[harrison-22: 364장 p.2813]]"
    exceptions: "기저치가 낮으면 급성기 수치가 정상 범위 안에 있어도 양성일 수 있다 [[harrison-22: 364장 p.2813]]"
    source: harrison-22
    basis: current
    exams: [usmle, kmle]
  - id: c-findings
    name: 공격형을 가리키는 C 소견
    kind: 중증도 기준
    population: "전신 비만세포증"
    statement: "비만세포 침윤 탓인 다음 가운데 하나 이상 — 호중구 < 1,000/μL · 혈색소 < 10 g/dL · 혈소판 < 100,000/μL, 복수와 간기능 장애를 동반한 간비대, 비장기능항진, 저알부민혈증과 체중 감소를 동반한 흡수장애, 병적 골절을 동반한 큰 골용해 [[harrison-22: 366장 p.2820]]"
    exceptions: "골용해 없이 골다공증만 있으면 C 소견이 아니다 [[harrison-22: 366장 p.2820]]"
    source: harrison-22
    basis: current
    exams: [usmle, kmle]
checklists:
  - name: "전신 비만세포증 진단 기준(해리슨 22판)"
    items:
      - "주기준 — 골수나 피부 밖 조직에 비만세포가 15개 넘게 모인 무리가 여러 곳"
      - "부기준 — 비만세포의 25 % 초과가 방추형이거나 비전형 미성숙 모양"
      - "부기준 — 비만세포가 CD25 · CD2 · CD30 을 비정상으로 발현"
      - "부기준 — 혈액 · 골수 · 피부 밖 장기에서 KIT D816V 또는 다른 활성 KIT 변이"
      - "부기준 — 혈청 총 트립타제 > 20 ng/mL"
    cutoffs: "주기준 1개와 부기준 1개, 또는 부기준 3개면 진단한다 [[harrison-22: 366장 p.2821]]"
diagram:
  title: "저혈압성 아나필락시스 뒤 — 비만세포증 찾기"
  nodes:
    - {id: start, kind: start, text: "벌 쏘임 뒤 저혈압성 아나필락시스"}
    - {id: base, kind: decision, text: "안정기 트립타제가 높은가?"}
    - {id: retest, kind: info, text: "급성기 값뿐 — 회복 뒤 다시 잰다"}
    - {id: venom, kind: end, text: "벌독 특이 IgE 로 원인 확인"}
    - {id: marrow, kind: step, text: "골수 생검 · KIT D816V 검사"}
    - {id: crit, kind: decision, text: "주1 + 부1 또는 부3 인가?"}
    - {id: other, kind: end, text: "클론성 활성 · 알파트립타제혈증 감별"}
    - {id: cf, kind: decision, text: "C 소견이 있나?"}
    - {id: adv, kind: end, text: "공격형 — 표적 · 세포감소 치료"}
    - {id: ind, kind: end, text: "증상 조절 · 에피네프린 휴대"}
  edges:
    - {from: start, to: base}
    - {from: base, to: marrow, label: "높다"}
    - {from: base, to: venom, label: "정상"}
    - {from: base, to: retest, label: "모른다"}
    - {from: retest, to: marrow, label: "높다"}
    - {from: retest, to: venom, label: "정상"}
    - {from: marrow, to: crit}
    - {from: crit, to: cf, label: "충족"}
    - {from: crit, to: other, label: "미충족"}
    - {from: cf, to: adv, label: "있다"}
    - {from: cf, to: ind, label: "없다"}
diagram_notes:
  - "기저 트립타제가 정상이어도 색소성 피부 병변이나 되풀이되는 저혈압성 실신이 있으면 의심을 접지 않는다 — 부기준은 트립타제 말고도 셋이 있다 [[harrison-22: 366장 p.2821]]."
  - "비만세포증이 확인되어도 벌독 전신 반응이 있었으면 벌독 특이 IgE 를 함께 검사한다 [[harrison-22: 366장 p.2821]]."
checks:
  - q: "비만세포증을 의심할 때 트립타제는 언제 재나?"
    a: "발작이 지나 몸이 안정된 뒤"
    d: ["발작 뒤 60~90분 사이에만", "에피네프린을 놓기 직전", "발작 뒤 5시간이 되는 때"]
  - q: "비만세포증 환자의 90 % 넘게에서 보이는 유전자 변이는?"
    a: "KIT D816V"
    d: ["JAK2 V617F", "BCR::ABL1", "FLT3-ITD"]
  - q: "이마티닙이 대부분의 전신 비만세포증에 듣지 않는 이유는?"
    a: "흔한 KIT 변이가 약에 내성을 만들기 때문"
    d: ["비만세포가 KIT 를 발현하지 않기 때문", "약이 골수에 도달하지 못하기 때문", "트립타제가 약을 분해하기 때문"]
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 두드러기 없는 벌독 실신, 안정기 트립타제 상승, 다리에 징후에서 확진 검사를 묻는다"
    context: "벌에 쏘여 실신했던 남자의 안정기 외래"
    stem: "46세 남자가 두 달 전 말벌에 쏘인 지 몇 분 만에 의식을 잃어 응급실에서 에피네프린 근육주사를 맞고 회복하였다. 그때 혈압은 68/40 mmHg 였고 두드러기나 쌕쌕거림은 없었다. 몇 년 전부터 술을 마시면 얼굴이 붉어지고 묽은 변을 본다. 오늘 혈압 124/78 mmHg, 맥박 72회/분, 호흡 16회/분, 체온 36.5 ℃. 몸통과 허벅지에 적갈색 반점이 흩어져 있고, 문지르면 부풀며 붉어진다. 백혈구 6,400/mm³, 혈색소 14.1 g/dL, 혈소판 238,000/mm³. 오늘 잰 혈청 트립타제는 42 ng/mL(참고치 < 11.4)이다. 바탕 질환을 확진하기 위한 검사는?"
    choices: ["A. 24시간 소변 5-HIAA", "B. 혈장 유리 메타네프린", "C. 골수 생검", "D. 혈청 C4", "E. 벌독 피부시험"]
    answer: "C"
    explanation: "두드러기 없이 혈관 허탈로 온 벌독 아나필락시스, 문지르면 부푸는 적갈색 반점(다리에 징후), 두 달이 지나도 높은 트립타제는 전신 비만세포증을 가리킨다. 트립타제 20 ng/mL 초과는 부기준 하나이므로 골수에서 비만세포 무리와 방추형 모양, CD25 발현, KIT D816V 변이를 확인해야 한다. 벌독 피부시험은 면역치료 대상을 정하는 데 필요하지만 바탕 질환을 확진하지 못한다. 소변 5-HIAA 와 메타네프린은 카르시노이드와 갈색세포종을 가르는 검사이고, 이 병들은 피부 병변과 트립타제 상승을 설명하지 못한다. C4 는 유전성 혈관부종에서 떨어진다."
    kind: application
  - id: v2
    flip: true
    changed: "안정기 트립타제 42 · 적갈색 반점 · 두드러기 없음 → 급성기에만 상승하고 안정기 4 · 피부 정상 · 전신 두드러기 ⇒ 정답이 골수 생검에서 벌독 특이 IgE 검사로"
    context: "급성기에만 트립타제가 올랐던 벌독 아나필락시스"
    stem: "39세 여자가 6주 전 벌에 쏘인 뒤 온몸에 두드러기가 나고 숨이 차 응급실에서 에피네프린 근육주사를 맞고 회복하였다. 쏘인 지 80분 뒤 잰 혈청 트립타제는 28 ng/mL(참고치 < 11.4)였다. 전에 홍조나 실신은 없었다. 양봉을 도와 앞으로도 벌에 쏘일 수 있다. 오늘 혈압 118/74 mmHg, 맥박 70회/분, 호흡 14회/분, 체온 36.6 ℃. 피부에 병변이 없고 간과 비장은 만져지지 않는다. 전혈구검사는 정상이고 오늘 잰 트립타제는 4 ng/mL 이다. 재발을 막을 치료를 정하기 위해 다음으로 시행할 검사는?"
    choices: ["A. 골수 생검", "B. 벌독 특이 IgE 검사", "C. 24시간 소변 5-HIAA", "D. 말초혈액 KIT D816V 검사", "E. 혈청 C1q"]
    answer: "B"
    explanation: "급성기 트립타제 28 은 기저치 4 로 계산한 기준(4 × 1.2 + 2 = 6.8 ng/mL)을 넘어 비만세포가 활성화된 아나필락시스였음을 보여 준다. 그러나 안정기에는 정상으로 돌아왔고, 색소성 병변이 없으며 두드러기와 호흡곤란으로 왔다. 전신 비만세포증을 시사하지 않으므로 골수 생검이나 KIT 검사가 먼저가 아니다. 벌독 특이 IgE 나 피부시험으로 원인을 확인하면 벌독 면역치료를 시작한다."
    kind: application
roots: [cn.immuno.ige-mast-cell.drug-desensitization]   # 고리 — 비만세포 과립과 지질 매개물이 홍조 · 저혈압을 만든다(해리슨 364장 p.2812 · 366장 p.2820)
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 366: Mastocytosis; Chapter 364: Anaphylaxis"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 366장 p.2819–2821 (Table 366-1~3); 364장 p.2812–2814 (Table 364-1)"
    checked_at: 2026-12-28
    checked: "본문 대조(드라이브 22판 장별 문서 H22_366 · H22_364) — 366장: p.2819 정의 · KIT D816V > 90 %, p.2820 분류 · 표 366-2 B/C 소견 · 예후 · 소아 경과 · 다리에 징후 · 임상상 · 아나필락시스 유발 요인, p.2821 진단(조직 확인, 표 366-3) · 감별(5-HIAA · 메타네프린 · 유전성 알파트립타제혈증) · 단클론 비만세포 활성 증후군 · 치료. 364장: p.2812 매개물 · 벌독 아나필락시스와 기저 트립타제, p.2813 표 364-1 감별 · 트립타제 정점과 측정 시간 · 알파트립타제혈증 약 6 % · 20 % + 2 규칙, p.2814 벌독 면역치료 기간. 해리슨은 골수 검사로 넘어가는 트립타제 문턱값을 따로 정하지 않는다. 변형 문항의 참고치 < 11.4 ng/mL 는 해리슨에 없는 검사실 참고치다"
    verified: text
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13797665_figure1-125-115-1275-1185.jpg
  kind: photo
  at: 가르는 소견 — 홍조와 허탈의 다른 원인
  shows: 피부 비만세포증(반점구진형)의 색소성 반점 · 구진 — 7세 아이의 등과 팔
  look_for:
  - 등 전체에 흩어진 적갈색 반점 — 크기가 작고 서로 떨어져 있다
  - 위팔에도 같은 병변이 있다
  label: '「Cutaneous manifestations of maculopapular cutaneous mastocytosis (MPCM) in Case 1. The photograph was obtained during a follow-up visit when the patient was 7 years old, four years after the initial clinical evaluation at the age of 3 years. Numerous pigmented macules and papules are distributed over the back and upper extremities.」 — Diagnostic Challenges in Pediatric Cutaneous Mastocytosis: Lessons from Four Clinically Heterogeneous Cases'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Diagnostic Challenges in Pediatric Cutaneous Mastocytosis: Lessons from Four Clinically Heterogeneous Cases. Pediatric Reports'
  doi: 10.3390/pediatric18060145
  credit: 'Diagnostic Challenges in Pediatric Cutaneous Mastocytosis: Lessons from Four Clinically Heterogeneous Cases. Pediatr Rep. 2026 Oct 29;18(6):145. doi: 10.3390/pediatric18060145 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13797665/
  asset: PMC-PMC13797665_Figure1
  privacy_check: 그림을 열어 봄 — 뒤에서 찍은 등 · 팔만 보이고 얼굴 · 문신 · 이름 · 병원 표지가 없다(배경 벽은 잘라 냄)
  crop: 125,115,1275,1185
---

## 판단 — 왜 골수까지 보는가
- 심한 벌독 아나필락시스, 특히 저혈압이 두드러진 경우는 전신 비만세포증이 처음 드러나는 가장 흔한 모습이다. 그래서 벌에 쏘여 아나필락시스가 온 환자는 기저 트립타제로 거른다 [[harrison-22: 364장 p.2812]].
- 트립타제는 골수 생검 전에 해 볼 수 있는 비침습 검사다. 전신형은 병변 조직을 얻어야만 확진된다 [[harrison-22: 366장 p.2821]].
- 생검은 비만세포의 무리 · 모양 · 표면 표지 · KIT 변이를 한 번에 보여 준다. 여러 기준을 함께 채울 수 있는 검사다.

## 기전 — KIT 가 켜진 채 비만세포가 쌓인다
줄기세포인자 수용체 KIT 의 활성 변이로 비만세포가 클론성으로 늘어 피부 · 골수 · 간 · 비장 · 장에 쌓인다. 환자의 90 % 넘게가 KIT D816V 를 가진다 [[harrison-22: 366장 p.2819]].

증상은 두 길로 생긴다. 쏟아진 매개물은 홍조 · 빈맥 · 혈관 허탈 · 위산 과다 · 설사를 만든다. 쌓인 세포 자체는 가려움 · 뼈 통증 · 흡수장애를 일으킨다 [[harrison-22: 366장 p.2820]].

## 가르는 소견 — 홍조와 허탈의 다른 원인
- 적갈색 반점 · 구진을 문지르면 부풀고 붉어지는 것이 다리에 징후(Darier sign)다. 무통형 환자의 80 % 이상에서 피부 병변이 보인다 [[harrison-22: 366장 p.2820]].
- 공격형이나 다른 혈액질환을 동반한 형에서는 피부 병변이 50 % 미만이다 [[harrison-22: 366장 p.2820]]. 피부가 깨끗해도 배제하지 못한다.
- 유발 요인은 벌 쏘임과 비스테로이드소염제가 가장 흔하다. 술 · 온도 변화 · 스트레스 · 일부 아편유사제도 증상을 키운다 [[harrison-22: 366장 p.2820]].
- 골다공증이 늘어 병적 골절이 올 수 있어 골밀도를 확인한다 [[harrison-22: 366장 p.2821]].

## 선택 — 확진 뒤에 할 일
- 증상에 맞춰 약을 더한다. 홍조 · 가려움에는 H1 항히스타민제, 위산 과다에는 H2 차단제나 양성자펌프억제제, 설사 · 복통에는 경구 크로몰린을 쓴다 [[harrison-22: 366장 p.2821]].
- 아나필락시스가 잦아 대부분의 환자에게 자가주사 에피네프린 처방을 권한다 [[harrison-22: 366장 p.2821]].
- 진행형이거나 무통형이라도 증상이 약에 듣지 않으면 아바프리티닙 같은 표적 티로신인산화효소 억제제가 1차다. 이마티닙은 D816V 변이가 내성을 만들어 대부분 듣지 않는다 [[harrison-22: 366장 p.2821]].

## 권고와 예외
- 무통형은 성인의 70 % 넘게를 차지하고 기대여명이 정상이다. 진행형으로 넘어갈 평생 위험은 약 5 %라 혈액질환과 장기 침범을 추적한다 [[harrison-22: 366장 p.2820]].
- KIT 변이 같은 클론 증거는 있으나 기준을 다 채우지 못하면 단클론 비만세포 활성 증후군으로 부른다 [[harrison-22: 366장 p.2821]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 벌독 면역치료 기간** — 시험 기준: 벌독 전신 반응이 있고 특이 IgE 가 양성인 비만세포증 환자는 평생 면역치료를 한다 [[harrison-22: 366장 p.2821]] / 다른 기준: 벌독 아나필락시스 일반의 권장 기간은 3~5년이다 [[harrison-22: 364장 p.2814]] / 왜 다른가: 비만세포증과 심한 호흡 · 심혈관 반응은 예외로 두어 더 오래 치료한다 / 시험에서는: KMLE · USMLE 모두 바탕 비만세포증이 있으면 평생, 없으면 대개 3~5년을 고른다.
