---
id: cn.ophth.chemical-burn.immediate-irrigation
type: concept
topic: Ophthalmology
see_also: [Emergency Medicine]
date: 2026-09-23
updated: 2026-12-11
version: 3
outline: h32            # 기본틀 슬롯(content/outline/subjects.yaml)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "안구 화학화상 — 검사보다 세척이 먼저"
objective: "산·알칼리가 눈에 들어간 환자에서 검사·안연고·안대보다 먼저 즉시 다량 지속 세척을 고른다"
objective_kind: 다음 처치
condition: 안구 화학화상(ocular chemical burn, 알칼리)
exams: [kmle, usmle]
summary:
  - "결론: 화학물질 노출이면 병력·검사보다 먼저 즉시·다량·지속 세척, 결막낭 pH 가 중성이 될 때까지."
  - "시험 단서: 세정제·시멘트·석회가 튄 직후의 안통·눈물·시야흐림 (ocular chemical burn, alkali)."
  - "왜: 결막낭에 남은 알칼리는 지질을 비누화(액화괴사)하며 검사하는 몇 분 동안에도 깊이 침투한다."
  - "시력·세극등·안압은 세척으로 pH 를 정상화한 뒤. 안연고+안대는 찰과상 처치 — 먼저 쓰면 화학물질을 가둔다."
pitfalls:
  - contrast: "「심한 안통·시야흐림 = 녹내장 발작 → 안압부터」 vs 화학화상"
    point: "통증·시야흐림이 같아도 경위가 화학물질 노출이면 판단 순서가 바뀐다. 검사하는 몇 분 동안에도 알칼리는 침투하므로, 안압·세극등·시력 측정은 세척으로 pH 를 정상화한 뒤에 한다."
    exception: "화학물질 노출 없이 급성 안통·충혈·동공 중간 산대·혼탁 각막이 있으면 급성 폐쇄각녹내장을 의심해 안압을 잰다."
    cites: ["?eslani-2014"]
    covers: ["kmle-2026-0093:A"]
  - contrast: "안연고+안대: 찰과상의 처치를 화상에 옮기기"
    point: "해리슨은 각막 상피가 벗겨진 찰과상에 항생제 안연고와 안대를 쓴다고 적지만 [[harrison-21: 32장 p.218]], 그것은 이물을 제거·세척한 뒤의 처치다. 화학화상에서 먼저 덮으면 남은 화학물질을 결막낭에 가둔다."
    cites: ["harrison-21", "?eslani-2014"]
  - contrast: "세극등 검사·스테로이드 점안 먼저?"
    point: "세극등(상피 결손·윤부 허혈)은 중증도를 매기는 단계로 세척 뒤의 일이다. 스테로이드 점안도 세척 뒤 평가에 따라 안과 판단으로 초기에 짧게 쓰는 약이지 첫 처치가 아니다 [[eslani-2014: Clinical Examination · Anti-Inflammatory Therapy]]."
    cites: ["?eslani-2014"]
criteria:
  - id: chem-irrigate-first
    name: 즉시 세척
    kind: 응급 처치 원칙
    population: "화학물질 안구 노출"
    statement: "시력 측정·정밀 검사보다 먼저 즉시 다량 세척하고, 결막낭 pH 가 중성이 될 때까지 계속한다 [[eslani-2014: Acute Phase Treatment — pH 7 까지 세척]]"
    exceptions: "안구 천공이 의심되는 개방성 손상이 함께 있으면 압박을 피한다 — 이 판단도 세척을 늦추는 이유가 되지는 않는다(미대조)"
    source: eslani-2014
    basis: current
    exams: [kmle, usmle]
tables:
  - id: alkali-vs-acid
    title: "알칼리와 산 화상의 차이"
    role: comparison
    span: column
    section: "기전 — 결막낭에 남은 화학물질에서 손상으로"
    columns: ["", "알칼리", "산"]
    rows:
      - ["예", "세정제·시멘트·석회·양잿물·암모니아", "배터리액·표백·산업용 산"]
      - ["조직 반응", "지질 비누화 → 액화괴사", "단백 응고 → 응고괴사"]
      - ["침투", "깊다(기질·전방까지)", "대개 얕다(응고층이 장벽)"]
      - ["예후", "대개 더 나쁘다", "대개 덜 나쁘다(불산은 예외)"]
    note: "알칼리의 비누화 · 산의 응고 장벽 · 불산 예외 [[eslani-2014: 5 Pathogenesis]]. 첫 처치(즉시 세척)는 둘이 같다."
diagram:
  title: "급성 안통 — 화학물질 노출이면 세척부터"
  nodes:
    - {id: start, kind: start, text: "갑작스러운 안통·눈물·시야흐림"}
    - {id: expo, kind: decision, text: "산·알칼리가 눈에 들어갔나?"}
    - {id: expoask, kind: info, text: "경위·물질(세정제·시멘트 등) 확인"}
    - {id: other, kind: alert, text: "노출 없음 — 폐쇄각녹내장 등 감별"}
    - {id: irrigate, kind: step, text: "점안마취 → 즉시 다량 지속 세척"}
    - {id: ph, kind: decision, text: "결막낭 pH 가 중성인가?"}
    - {id: more, kind: step, text: "세척을 이어 가며 다시 잰다"}
    - {id: evaluate, kind: end, text: "시력·세극등·안압으로 중증도 평가"}
  edges:
    - {from: start, to: expo}
    - {from: expo, to: irrigate, label: "예"}
    - {from: expo, to: other, label: "아니오"}
    - {from: expo, to: expoask, label: "모름"}
    - {from: expoask, to: irrigate, label: "노출 있음"}
    - {from: expoask, to: other, label: "노출 없음"}
    - {from: irrigate, to: ph}
    - {from: ph, to: evaluate, label: "중성"}
    - {from: ph, to: more, label: "아직 아님"}
    - {from: more, to: evaluate, label: "중성이 되면"}
diagram_notes:
  - "눈꺼풀을 뒤집어 남은 입자(시멘트·석회)를 제거한다."
  - "pH 가 중성이 된 뒤 잠시 기다려 다시 잰다 — 다시 오르면 세척을 이어 간다."
  - "안연고+안대·스테로이드 점안은 세척 뒤 평가에 따른 처치다."
checks:
  - q: "알칼리가 산보다 눈에 더 위험한 이유는?"
    a: "지질을 비누화해 액화괴사를 만들며 깊이 침투하기 때문이다. 산은 단백을 응고시켜 얕은 장벽을 만든다."
  - q: "화학화상 세척은 언제 멈추나?"
    a: "결막낭 pH 가 중성이 되었을 때(세척을 멈춘 뒤 잠시 기다려 다시 재어 다시 오르지 않는지 확인)."
  - q: "화학화상에서 안압·세극등 검사의 자리는?"
    a: "세척으로 pH 를 정상화한 뒤 — 손상 정도(각막 상피 결손·윤부 허혈)와 합병증 평가 단계에서."
variants:
  - id: v1
    of: kmle-2026-0093
    flip: true
    changed: "경위를 「알칼리 세정제가 튐」에서 「노출 없이 저녁에 갑자기 시작한 한쪽 눈 통증·두통·구토, 무지개 빛 번짐」으로 바꾸고 혼탁 각막·중간 산대 동공을 넣음 → 급성 폐쇄각녹내장이 되어 답이 「즉시 세척」에서 「안압 측정」으로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 화학물질 노출이 없는 급성 안통"
    stem: "62세 여자가 어두운 영화관에서 나온 뒤부터 갑자기 오른쪽 눈이 몹시 아프고 흐리게 보이며 두통과 구토가 있어 왔다. 불빛 둘레에 무지개 같은 빛이 번져 보인다고 한다. 눈에 무엇이 들어가거나 다친 적은 없다. 오른쪽 눈은 충혈되고 각막이 뿌옇고 동공은 중간 크기로 커져 빛에 느리게 반응한다. 다음 중 가장 먼저 시행할 것은?"
    choices: ["A. 안압 측정", "B. 생리식염수로 다량 지속 세척", "C. 항생제 안연고 도포 후 안대", "D. 스테로이드 점안 후 경과관찰", "E. 동공 산대제 점안 후 안저검사"]
    answer: "A"
    explanation: "화학물질 노출이 없고, 어두운 곳 뒤 갑작스러운 한쪽 안통·두통·구토·무지개 빛 번짐·혼탁 각막·중간 산대 고정 동공은 급성 폐쇄각녹내장이다 — 안압을 재어 확인하고 곧바로 안압을 낮춘다. 원래 문항처럼 알칼리가 튄 경위가 있으면 어떤 검사보다 세척이 먼저다. 산대제는 폐쇄각을 악화시킨다."
    kind: application
  - id: v2
    of: kmle-2026-0093
    flip: false
    changed: "나이·성별(27세 여자)·물질(시멘트 가루·석회)·장소(공사장)·제시 순서(시력 측정 요청을 먼저 제시)를 바꾸고 「알칼리 노출 직후」는 그대로 → 답은 여전히 즉시 다량 지속 세척"
    context: "겉모습만 바꾸고 답은 같은 변형 — 공사장 시멘트 가루"
    stem: "27세 여자가 공사장에서 일하다 바람에 날린 시멘트 가루가 왼쪽 눈에 들어가 10분 뒤 응급실에 왔다. 눈이 타는 듯 아프고 눈물이 멈추지 않으며 눈을 뜨기 어렵다. 접수 직원이 시력검사표 앞에 서도록 안내하였다. 다음 중 가장 먼저 시행할 것은?"
    choices: ["A. 시력 측정", "B. 세극등 형광염색 검사", "C. 점안마취 뒤 다량 지속 세척(pH 중성까지)", "D. 항생제 안연고 도포 후 안대", "E. 스테로이드 점안"]
    answer: "C"
    explanation: "시멘트·석회는 알칼리다. 물질 이름과 장소가 달라도 결정 단서는 같다 — 화학물질이 결막낭에 남아 있는 한 손상이 진행하므로 시력 측정·세극등보다 즉시 다량 세척이 먼저이고, pH 가 중성이 될 때까지 계속한다 [[eslani-2014: Acute Phase Treatment]]. 시멘트 덩어리는 눈꺼풀을 뒤집어 결막낭에서 제거한다. 안연고·안대는 남은 알칼리를 가둔다."
    kind: application
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 32: Disorders of the Eye"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 32장 p.218 (Trauma — foreign body · corneal abrasion)"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 32장 문서) — p.218 이물은 점안마취 뒤 제거하거나 식염수·인공눈물로 다량 세척해 씻어낼 수 있고, 각막 상피가 벗겨졌으면 항생제 안연고와 안대, 조절마비제 · 32장 p.215–231 에서 'chemical'·'alkali'·'burn' 을 찾았으나 안구 화학화상 서술은 없다(화학화상 처치는 해리슨 대조 불가)"
    verified: text
  - id: eslani-2014
    org: "Eslani M, Baradaran-Rafii A, Movahedan A, Djalilian AR (종설)"
    title: "The ocular surface chemical burns"
    kind: review
    year: 2014
    citation: "J Ophthalmol 2014;2014:196827"
    doi: "10.1155/2014/196827"
    url: "https://doi.org/10.1155/2014/196827"
    pmid: "25105018"
    pmcid: "PMC4106115"
    checked_at: 2026-12-11
    checked: "본문 대조(2026-12-11, PMC 전문) — 급성 화상 뒤 즉시 · 다량 세척, 소변 pH 시험지로 결막낭 pH 가 7 이 될 때까지 세척, 첫 진찰은 철저한 세척 뒤; 알칼리의 수산화 이온이 세포막 지방산을 비누화, 산은 단백 응고로 침투를 막되 불산은 예외; 손상은 pH 외에 온도 · 양 · 충격 · 농도 등에 좌우, 석회 · 콘크리트 가루는 결막낭에 남아 손상을 키움; 예후는 윤부 허혈 범위(Roper-Hall 분류); 급성기 목표에 감염 예방, 조절마비제로 통증, 안압 상승 치료, 국소 스테로이드는 핵심이나 상피 결손이 지속되면 10–14일 넘게 쓰지 않음"
    verified: text
figures_none: 검사보다 세척이 먼저라는 순서 판단 — 사진이 판단을 돕지 않는다
---

## 판단 — 왜 세척이 검사보다 먼저인가
- 안구 화학화상은 **물질의 성질(pH·농도·양·온도·충격)**이 손상 정도를 정하고, 석회·시멘트 같은 가루는 결막낭에 남아 손상을 이어 간다 [[eslani-2014: 5 Pathogenesis]] — 결막낭에 남은 화학물질은 세척 전까지 손상을 계속한다.
- 그래서 시력·세극등·안압 측정, 병력 청취·전원은 세척을 늦출 이유가 아니다. 이 검사들은 pH 를 정상화한 뒤 중증도를 매기는 단계다.
- 경위가 판단을 정한다. 화학물질 노출이 없는 급성 안통·시야흐림이면 급성 폐쇄각녹내장·각막염·포도막염을 가른다.

## 기전 — 결막낭에 남은 화학물질에서 손상으로
정상 각막은 상피·기질·내피로 이루어진 투명 조직이고, 각막 상피는 **윤부(각막-결막 경계, limbus)의 줄기세포**에서 새로 만들어진다. 눈물은 약한 완충 능력만 있어 많은 양의 산·알칼리를 중화하지 못한다.
- **알칼리**는 세포막 지질을 비누화해 세포를 녹이며(액화괴사) 장벽 없이 기질·전방까지 들어간다. 기질 콜라겐 손상 → 각막 혼탁, 윤부 허혈 → 줄기세포 소실 → 상피가 재생되지 못한다 [[eslani-2014: 5 Pathogenesis · 임상 소견]].
- **산**은 단백을 응고시켜 표면에 응고층을 만들고, 그 층이 더 깊은 침투를 막는 경우가 많다(불산은 예외) [[eslani-2014: 5 Pathogenesis]].

## 가르는 소견 — 세척 뒤 중증도 평가
세척으로 pH 를 정상화한 뒤 시력, 세극등(형광염색), 안압으로 중증도를 매겨 예후와 치료 수준을 정한다 [[eslani-2014: Clinical Examination · Classification]].
- 윤부 허혈(윤부 둘레가 하얗게 창백) → 줄기세포 손상의 신호, 예후가 나쁘다.
- 각막 상피 결손 → 형광염색 양성, 심하면 기질 혼탁으로 홍채가 안 보인다.
- 전방 침투 → 안압 상승·포도막염·백내장 같은 뒤따르는 합병증.

## 선택 — 세척하는 법과 그 뒤의 처치
1. **즉시 세척** — 점안마취 뒤 눈꺼풀을 벌려 생리식염수·링거액 등으로 다량 지속 세척, 결막낭 pH 가 중성이 될 때까지 [[eslani-2014: Acute Phase Treatment]]. 수돗물이라도 지체 없이 쓰는 편이 낫다.
2. 눈꺼풀을 뒤집어 남은 입자(시멘트·석회)를 제거한다.
3. 세척 뒤 평가에 따라 항생제 점안(감염 예방), 조절마비제(통증), 안압 조절, 염증 조절(스테로이드는 안과 판단으로 초기에 짧게) [[eslani-2014: Acute Phase Treatment · Anti-Inflammatory Therapy]].
4. 중증(윤부 허혈 넓음)은 안과 수술적 재건(양막 이식 등)까지 이어질 수 있다.

## 권고와 예외
- 검사·병력 청취·전원은 세척을 늦출 이유가 아니다.
- 안연고+안대는 찰과상의 처치이며 세척 뒤의 일이다 [[harrison-21: 32장 p.218]].
- 해리슨 32장에는 안구 화학화상 서술이 없어 세척 원칙은 해리슨으로 대조하지 못했다(검토 항목).

## (심화) 왜 「pH 중성까지」인가
세척량을 리터로 정하지 않고 pH 로 정하는 것은, 조직 속에 스며든 알칼리가 세척을 멈춘 뒤에도 결막낭으로 다시 스며 나오기 때문이다. 그래서 중성이 된 뒤 잠시 기다려 다시 재고, 다시 오르면 세척을 이어 간다.
