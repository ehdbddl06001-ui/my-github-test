---
id: cn.hem.warfarin-major-bleeding.pcc-plus-iv-vitamin-k
type: concept
topic: Hematology
see_also: [cn.cardio.atrial-fibrillation.doac-nonvalvular-anticoagulation, cn.ent.epistaxis.stepwise-control]   # 고리 — 심방세동 항응고의 합병증인 출혈 · 코피는 가벼운 출혈이라 역전보다 국소 지혈이 먼저
date: 2026-12-25
updated: 2026-12-25
version: 1
outline: h118            # 기본틀 슬롯 — 해리슨 21판 118장 → 22판 123장
confidence: medium
review_status: unreviewed
note_form: 2             # 기본틀 빈 슬롯([gap])으로 쓴 정리본 — 문항 kmle-2026-1549 의 목표
title: "와파린 대출혈 — 정맥 비타민 K 와 4인자 복합체"
objective: "항응고제를 먹던 환자의 출혈에서 출혈의 심한 정도와 약 이름을 확인해, 와파린 대출혈에 정맥 비타민 K 와 4인자 프로트롬빈 복합체를 함께 고른다"
objective_kind: 치료
condition: 와파린(warfarin) 관련 대출혈과 항응고 역전(anticoagulant reversal)
exams: [kmle, usmle]
summary:
  - "결론: 와파린 대출혈은 비타민 K 5–10 mg 정맥과 4인자 프로트롬빈 복합체(4F-PCC)를 함께 준다."
  - "시험 단서: 와파린 복용 + INR 상승 + 뇌출혈 · 저혈압을 동반한 위장관 출혈, 「되돌리는 처치는?」(reversal)."
  - "왜: 와파린은 간이 만드는 인자를 불량품으로 바꾼다 — 완제품을 넣고, 공장도 다시 돌려야 한다."
  - "쓰지 않는 약: 이다루시주맙(다비가트란용), 프로타민(헤파린용)."
  - "출혈이 없으면 다르다 — INR 3.5–10 은 휴약, 10 초과는 휴약과 경구 비타민 K 2.5–5 mg."
pitfalls:
  - contrast: "INR 이 높으면 모두 되돌린다?"
    point: "INR 숫자보다 출혈이 먼저다. 증상이 없고 INR 이 3.5–10 이면 치료 범위로 돌아올 때까지 와파린만 쉰다. 10 을 넘으면 경구 비타민 K 를 줄 수 있으나, 출혈을 줄인다는 근거는 없다 [[harrison-22: 123장 p.952]]."
  - contrast: "4인자 프로트롬빈 복합체 vs 신선동결혈장"
    point: "복합체에는 비타민 K 의존 인자 네 가지가 모두 들어 있고, INR 을 신선동결혈장 수혈보다 빨리 정상으로 만든다 [[harrison-22: 123장 p.952]]."
  - contrast: "경구 항응고제 출혈이면 비타민 K?"
    point: "직접경구항응고제는 표적 효소에 직접 붙는 약이라 비타민 K 가 도움이 되지 않는다. 다비가트란에는 이다루시주맙을 쓴다 [[harrison-22: 123장 p.952]] [[harrison-22: 123장 p.953]]."
  - contrast: "INR 이 치료 범위인데 피가 난다 = 약 탓?"
    point: "출혈의 원인을 찾아야 한다. 위장관이나 비뇨생식기 출혈에는 숨은 병이 있는 경우가 많다 [[harrison-22: 123장 p.952]]."
tables:
  - id: antidote
    section: "가르는 소견 — 약 이름이 해독제를 정한다"
    title: "항응고제와 심한 출혈에서의 역전"
    role: treatment
    span: full
    columns: ["먹거나 맞던 약", "역전", "기억할 점"]
    rows:
      - ["와파린", "정맥 비타민 K 5–10 mg(천천히) + 4인자 프로트롬빈 복합체 [[harrison-22: 123장 p.952]]", "INR 이 정상이 될 때까지 비타민 K 를 더 준다 [[harrison-22: 123장 p.952]]"]
      - ["다비가트란", "이다루시주맙 5 g 정맥 [[harrison-22: 123장 p.953]]", "aPTT · 희석 트롬빈 시간이 정상으로 돌아온다 [[harrison-22: 123장 p.953]]"]
      - ["리바록사반 · 아픽사반", "안덱사넷 알파 [[harrison-22: 123장 p.953]], 없으면 4인자 복합체 25–50 단위/kg [[harrison-22: 123장 p.954]]", "아픽사반은 PT 를 거의 늘리지 않아 항-Xa 활성으로 본다 [[harrison-22: 123장 p.953]]"]
      - ["미분획헤파린", "프로타민 — 1 mg 이 헤파린 약 100 단위를 중화 [[harrison-22: 123장 p.948]]", "아나필락시스양 반응을 줄이려 천천히 정맥 주입 [[harrison-22: 123장 p.948]]"]
      - ["저분자량헤파린", "프로타민 — 일부만 중화 [[harrison-22: 123장 p.949]]", "항-Xa 활성은 일부만 되돌린다 [[harrison-22: 123장 p.949]]"]
      - ["폰다파리눅스", "해독제 없음 [[harrison-22: 123장 p.950]]", "프로타민이 붙지 않는다 [[harrison-22: 123장 p.950]]"]
criteria:
  - id: inr-no-bleeding
    name: 출혈이 없는 INR 상승 — 휴약과 경구 비타민 K
    kind: 치료 권고
    population: "와파린을 먹고 있으며 출혈 증상이 없는 환자"
    statement: "INR 3.5–10 이면 치료 범위로 돌아올 때까지 와파린을 쉰다. INR 10 초과면 경구 비타민 K 2.5–5 mg 을 줄 수 있다 [[harrison-22: 123장 p.952]]"
    exceptions: "경구 5–10 mg 은 INR 을 더 빨리 낮추지만, 다시 시작할 때 한동안 와파린이 듣지 않을 수 있다 [[harrison-22: 123장 p.952]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
diagram:
  title: "항응고제를 먹던 환자의 출혈 — 무엇으로 되돌리나"
  nodes:
    - {id: start, kind: start, text: "항응고제 복용 중 출혈 또는 INR 상승"}
    - {id: severe, kind: decision, text: "심한 출혈이 있나?"}
    - {id: look, kind: info, text: "활력징후 · 혈색소 · 출혈 부위 확인"}
    - {id: mild, kind: end, text: "휴약, 와파린은 INR 로 처치 결정"}
    - {id: drug, kind: decision, text: "어떤 약을 먹었나?"}
    - {id: ask, kind: info, text: "약 이름 · 마지막 복용 시각 확인"}
    - {id: war, kind: end, text: "정맥 비타민 K + 4인자 복합체"}
    - {id: dabi, kind: end, text: "이다루시주맙"}
    - {id: xa, kind: end, text: "안덱사넷 알파 또는 4인자 복합체"}
  edges:
    - {from: start, to: severe}
    - {from: severe, to: drug, label: "예"}
    - {from: severe, to: mild, label: "아니오"}
    - {from: severe, to: look, label: "모름"}
    - {from: look, to: drug, label: "심함"}
    - {from: look, to: mild, label: "가벼움"}
    - {from: drug, to: war, label: "와파린"}
    - {from: drug, to: dabi, label: "다비가트란"}
    - {from: drug, to: xa, label: "Xa 억제제"}
    - {from: drug, to: ask, label: "모름"}
    - {from: ask, to: war, label: "와파린"}
    - {from: ask, to: dabi, label: "다비가트란"}
    - {from: ask, to: xa, label: "Xa 억제제"}
diagram_notes:
  - "직접경구항응고제의 역전은 보조 치료에도 출혈이 계속되거나, 생명을 위협하거나, 두개내 같은 중요 장기 · 심낭 · 후복막 같은 닫힌 공간의 출혈일 때 고려한다 [[harrison-22: 123장 p.953]]."
  - "직접경구항응고제의 마지막 복용이 24시간을 넘었으면, 콩팥 기능이 크게 떨어진 경우가 아니라면 그 약이 출혈의 원인일 가능성은 낮다 [[harrison-22: 123장 p.953]]."
checks:
  - q: "와파린 복용 중 뇌출혈이 생겼을 때 정맥 비타민 K 와 함께 줄 것은?"
    a: "4인자 프로트롬빈 복합체"
    d: ["이다루시주맙", "프로타민", "안덱사넷 알파"]
  - q: "출혈이 없고 INR 이 6 인 와파린 복용자의 처치는?"
    a: "와파린을 쉬고 INR 이 치료 범위로 돌아오기를 기다린다"
    d: ["와파린을 같은 용량으로 계속 먹는다", "비타민 K 10 mg 을 정맥으로 준다", "신선동결혈장을 수혈한다"]
  - q: "직접경구항응고제 출혈에 비타민 K 가 듣지 않는 까닭은?"
    a: "약이 응고인자 합성이 아니라 효소의 활성 부위를 막기 때문"
    d: ["약이 비타민 K 의 장 흡수를 막기 때문", "약이 혈소판의 응집을 막기 때문", "약이 간에서 비타민 K 를 분해하기 때문"]
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 와파린 복용 중 닫힌 공간(후복막) 출혈의 역전 처치를 묻는다"
    context: "와파린 복용 중 후복막 출혈"
    stem: "71세 남자가 오늘 아침부터 왼쪽 옆구리와 허벅지 앞쪽이 아프고 어지러워서 왔다. 심방세동으로 와파린을 3년째 먹고 있다. 넘어지거나 다친 적은 없다. 혈압 92/58 mmHg, 맥박 114회/분, 호흡 20회/분, 체온 36.5 ℃. 의식은 명료하고 왼쪽 옆구리를 누르면 아파한다. 혈색소 7.8 g/dL, 혈소판 224,000/μL, INR 5.6, 크레아티닌 1.0 mg/dL. 복부 CT 에서 왼쪽 엉덩허리근 둘레에 큰 후복막 혈종이 보인다. 와파린을 중단하고 수액과 적혈구 수혈을 시작했다. 다음 처치로 가장 적절한 것은?"
    choices: ["A. 비타민 K 경구", "B. 이다루시주맙 정맥", "C. 프로타민 정맥", "D. 4인자 프로트롬빈 복합체와 비타민 K 정맥", "E. 신선동결혈장과 비타민 K 경구"]
    answer: "D"
    explanation: "INR 이 오른 와파린 복용자에게 저혈압을 동반한 후복막 출혈이 생겼다. 심한 출혈이므로 비타민 K 5–10 mg 을 천천히 정맥으로 주고 4인자 프로트롬빈 복합체를 더한다. 복합체는 비타민 K 의존 인자 네 가지를 바로 채워 신선동결혈장보다 INR 을 빨리 정상으로 만든다. 경구 비타민 K 는 출혈이 없고 INR 이 10 을 넘을 때 쓰는 방법이다. 이다루시주맙은 다비가트란, 프로타민은 헤파린의 해독제다."
    kind: application
  - id: v2
    flip: true
    changed: "와파린 복용 · INR 5.6 → 다비가트란 복용 · aPTT 와 희석 트롬빈 시간 연장 ⇒ 정답이 4인자 복합체와 비타민 K 에서 이다루시주맙으로"
    context: "같은 후복막 출혈, 먹던 약이 다비가트란인 경우"
    stem: "73세 여자가 4시간 전부터 오른쪽 옆구리가 아프고 식은땀이 나서 왔다. 심방세동으로 다비가트란을 먹고 있으며 마지막 복용은 5시간 전이다. 다친 적은 없다. 혈압 88/54 mmHg, 맥박 120회/분, 호흡 22회/분, 체온 36.4 ℃. 혈색소 7.2 g/dL, 혈소판 208,000/μL, 크레아티닌 1.3 mg/dL. aPTT 와 희석 트롬빈 시간이 뚜렷하게 연장되어 있다. 복부 CT 에서 오른쪽 후복막에 큰 혈종이 보인다. 약을 중단하고 수액과 적혈구 수혈을 시작했다. 다음 처치로 가장 적절한 것은?"
    choices: ["A. 이다루시주맙 정맥", "B. 비타민 K 정맥", "C. 프로타민 정맥", "D. 안덱사넷 알파 정맥", "E. 신선동결혈장 수혈"]
    answer: "A"
    explanation: "출혈의 모습은 같지만 먹던 약이 다비가트란이다. 다비가트란은 트롬빈에 직접 붙으므로 비타민 K 로 인자를 새로 만들어도 소용이 없다. 마지막 복용이 5시간 전이고 aPTT 와 희석 트롬빈 시간이 길어 약효가 남아 있으며, 닫힌 공간의 심한 출혈이라 역전할 때다. 이다루시주맙은 다비가트란을 붙잡아 콩팥으로 내보내는 항체 조각으로 5 g 을 정맥으로 준다. 안덱사넷 알파는 리바록사반 · 아픽사반, 프로타민은 헤파린의 역전에 쓴다."
    kind: application
figures_none: "약 이름과 출혈의 심한 정도로 역전제를 고르는 치료 목표 — 영상은 정답을 가르지 않는다"
roots_none: "받칠 공용 기초 정리본(비타민 K 의존 인자의 γ-카르복실화)이 아직 없고 [gap] 에서는 기초 정리본을 새로 쓰지 않는다"
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 123: Antiplatelet, Anticoagulant, and Fibrinolytic Drugs"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 123장 p.948–954"
    checked_at: 2026-12-25
    checked: "본문 대조(드라이브 22판 장별 문서 H22_123) — p.948 프로타민의 헤파린 중화 비율과 느린 정맥 주입 · p.949 저분자량헤파린은 불완전 중화 · p.950 폰다파리눅스는 해독제 없음 · p.951 와파린의 비타민 K 에폭시드 환원효소 억제와 γ-카르복실화 차단, X 인자 24시간 · 프로트롬빈 72시간 반감기, 와파린 반감기 36–42시간, INR 4.5 초과에서 출혈 증가 · p.952 무증상 INR 3.5–10 휴약, 10 초과 경구 비타민 K 2.5–5 mg, 심한 출혈에 정맥 5–10 mg 과 4인자 복합체, 신선동결혈장보다 빠른 INR 정상화, 치료 범위 INR 출혈의 원인 조사 · p.953 직접경구항응고제 출혈 처치, 비타민 K 무익, 역전 적응, 이다루시주맙, 안덱사넷 알파 · p.954 안덱사넷이 없을 때 4인자 복합체 25–50 단위/kg. 이 장은 와파린 역전에 쓰는 4인자 복합체의 용량을 적지 않는다"
    verified: text
  - id: fda-andexxa-2025
    org: "U.S. Food and Drug Administration"
    title: "Update on the Safety of Andexxa (FDA Safety Communication)"
    kind: guideline
    year: 2025
    citation: "FDA Safety Communication, 2025-12-18"
    url: "https://www.fda.gov/vaccines-blood-biologics/safety-availability-biologics/update-safety-andexxa"
    checked_at: 2026-12-25
    checked: "원문을 열지 못했다. 웹 검색 결과 요약에서 미국 판매 종료(2025-12-22)와 혈전 위험 우려만 보았다 — PC 세션에서 대조가 필요하다"
    verified: citation
---

## 판단 — 왜 둘을 함께 주나
- 먼저 볼 것은 INR 이 아니라 출혈이다. 뇌 안의 출혈이나 혈압이 떨어지는 출혈이면 INR 이 저절로 내려오기를 기다릴 수 없다.
- 두 약은 하는 일이 다르다. 복합체는 지금 모자란 인자를 채우고, 비타민 K 는 간이 제대로 된 인자를 다시 만들게 한다.
- 와파린은 혈장 반감기가 36–42시간이다 [[harrison-22: 123장 p.951]]. 넣어 준 인자가 줄어드는 동안에도 약은 남아 있으므로 비타민 K 를 빼지 않는다.

## 기전 — 비타민 K 순환이 멈추면
비타민 K 는 간에서 II · VII · IX · X 인자에 γ-카르복실기를 붙이는 효소를 돕는다. 이 기가 있어야 인자가 칼슘을 잡고 인지질 막에 앉는다 [[harrison-22: 123장 p.950]]. 와파린은 쓰고 난 비타민 K 를 되살리는 효소(vitamin K epoxide reductase)를 막아, 일을 거의 못 하는 인자가 만들어지게 한다 [[harrison-22: 123장 p.951]]. 항응고 효과가 늦게 나타나는 것도 이미 만들어진 정상 인자가 닳아야 하기 때문이다. 되돌릴 때도 마찬가지로, 비타민 K 만으로는 새 인자가 쌓일 시간이 든다.

## 가르는 소견 — 약 이름이 해독제를 정한다
- 같은 출혈이라도 표의 첫 칸, 곧 먹던 약에 따라 답이 갈린다. 발문에서 약 이름과 마지막 복용 시각을 먼저 찾는다.
- 검사도 약을 짐작하게 한다. 와파린은 INR 로 [[harrison-22: 123장 p.951]], 다비가트란은 aPTT 와 희석 트롬빈 시간으로 본다 [[harrison-22: 123장 p.953]].
- 정상 결과의 한계: PT 가 정상이어도 아픽사반의 효과가 남아 있을 수 있다 [[harrison-22: 123장 p.953]].

## 선택 — 되돌리면서 함께 할 일
- 항응고제와 오래 듣는 항혈소판제를 끊고, 수액과 혈액 제제로 소생하면서 출혈 부위를 찾아 막는다 [[harrison-22: 123장 p.953]].
- 비타민 K 는 천천히 정맥으로 주고, INR 이 정상이 될 때까지 더 준다 [[harrison-22: 123장 p.952]].
- 직접경구항응고제의 가벼운 출혈은 한두 번 거르는 것으로 대개 충분하다 [[harrison-22: 123장 p.953]].

## 권고와 예외
- 안덱사넷 알파는 헤파린과 저분자량헤파린의 효과도 되돌린다. 헤파린을 쓰는 심장 · 혈관 수술을 앞두었다면 문제가 될 수 있다 [[harrison-22: 123장 p.954]].
- 와파린으로 피부 괴사가 생겼을 때도 약을 끊고 필요하면 비타민 K 로 되돌린다 [[harrison-22: 123장 p.952]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 새 근거 · 안덱사넷 알파를 아직 쓸 수 있나** — 시험 기준: 리바록사반 · 아픽사반의 역전에는 안덱사넷 알파, 없으면 4인자 프로트롬빈 복합체 [[harrison-22: 123장 p.953]] [[harrison-22: 123장 p.954]] / 다른 기준: 미국에서는 2025년 12월 판매가 끝났다 [[?fda-andexxa-2025]] / 왜 다른가: 해리슨 22판 본문이 판매 종료보다 먼저 쓰였다. 미국 식품의약국은 혈전 위험을 들어 위험이 이득보다 크다고 보았다 [[?fda-andexxa-2025]] / 시험에서는: KMLE · USMLE 모두 보기에 안덱사넷 알파가 없으면 Xa 억제제 출혈에 4인자 복합체를 고른다.
