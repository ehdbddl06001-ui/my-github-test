---
id: cn.gs.surgical-site-infection.prevention-bundle
type: concept
topic: General Surgery
see_also: [Infectious Disease]
date: 2026-12-12
updated: 2026-12-22
version: 2
outline: surg.wound-infection   # 기본틀 슬롯 — 외과 책 「상처 치유와 수술 부위 감염」(손 슬롯 · 근거는 해리슨 22판 147장 Infections Acquired in Health Care Facilities 본문)
confidence: medium
review_status: unreviewed
note_form: 2
title: "수술 부위 감염 — 항생제는 절개 1시간 안, 끝나면 끊는다"
objective: "수술 부위 감염을 줄이는 수술 전후 조치(예방 항생제 시점 · 중단, 다른 감염 먼저 치료, 클로르헥시딘-알코올 소독, 면도 대신 깎기)를 고르고 흔한 잘못된 조치를 가려낸다"
objective_kind: 다음 처치
condition: 수술 부위 감염 예방(surgical site infection prevention)
exams: [kmle, usmle]
summary:
  - "결론: 예방 항생제는 절개 전 1시간 안에 주고 수술이 끝나면 바로 끊는다 — 며칠씩 이어 주지 않는다."
  - "시험 단서: 「예정 수술 전 감염을 줄이려면」 · 「수술 후 항생제를 며칠」 · 「전날 면도」 — surgical site infection bundle."
  - "왜: 항생제는 절개 순간 조직에 있어야 오염을 막고, 수술 뒤까지 끌면 예방 효과 없이 내성만 늘린다."
  - "제모가 꼭 필요하면 면도가 아니라 클리퍼로 깎는다(피부 미세 상처 방지), 소독은 가능하면 클로르헥시딘-알코올."
  - "다른 곳의 활동성 감염은 예정 수술 전에 먼저 치료한다 — 응급 · 외상 · 영양불량 · 항암치료는 위험을 높인다."
pitfalls:
  - contrast: "예방 항생제를 수술 뒤 3~5일 더 주면 더 안전하다?"
    point: "근거 묶음은 수술 1시간 안에 주고 수술 직후 끊으라고 한다. 수술 뒤 지속 투여는 예방이 아니다 [[harrison-22: 147장 p.1148]]."
  - contrast: "수술 전날 면도로 털을 깨끗이 민다?"
    point: "면도는 피부에 미세 상처를 내 감염을 늘린다 — 털을 꼭 없애야 하면 클리퍼로 깎는다 [[harrison-22: 147장 p.1148]]."
  - contrast: "요로감염이 있어도 예정 수술은 그대로 하고 항생제로 덮는다?"
    point: "예정 수술 전에는 활동성 감염을 먼저 치료한다. 몸 다른 곳의 조절되지 않은 감염은 수술 후 감염 위험 인자다 [[harrison-22: 147장 p.1147]] [[harrison-22: 147장 p.1148]]."
tables:
  - id: ssi-bundle
    title: "수술 부위 감염 예방 — 하는 것과 하지 않는 것"
    role: comparison
    span: column
    section: "선택 — 근거 묶음의 항목"
    columns: ["항목", "한다", "하지 않는다"]
    rows:
      - ["예방 항생제", "절개 전 1시간 안에 투여, 수술 끝나면 바로 중단 [[harrison-22: 147장 p.1148]]. 반코마이신 · 플루오로퀴놀론은 2시간 안 [[shea-ssi-2022]]", "수술 뒤 며칠씩 지속"]
      - ["수술 전 감염", "활동성 감염을 수술 전에 치료 [[harrison-22: 147장 p.1148]]", "감염을 둔 채 예정 수술"]
      - ["제모", "꼭 필요할 때만 클리퍼로 깎기 [[harrison-22: 147장 p.1148]] — 제모제도 허용, 수술실 밖에서 [[shea-ssi-2022]]", "면도(피부 미세 상처)"]
      - ["피부 소독", "가능하면 클로르헥시딘-알코올 [[harrison-22: 147장 p.1148]]", "—"]
      - ["수술실", "머리 · 입 · 코를 덮는 복장, 손 소독, 출입 최소화, 양압 · 습도 20~60 % · 시간당 20회 이상 환기 [[harrison-22: 147장 p.1148]]", "잦은 출입"]
diagram:
  title: "예정 수술 전후 — 수술 부위 감염 막기"
  nodes:
    - {id: start, kind: start, text: "예정 수술 계획"}
    - {id: info, kind: info, text: "다른 곳 감염 · 영양 · 항암치료 확인"}
    - {id: active, kind: decision, text: "활동성 감염이 있나?"}
    - {id: treat, kind: step, text: "감염 먼저 치료한 뒤 수술"}
    - {id: prep, kind: step, text: "깎기 · 클로르헥시딘-알코올 소독"}
    - {id: abx, kind: step, text: "절개 전 1시간 안에 예방 항생제"}
    - {id: end_op, kind: decision, text: "수술이 끝났나?"}
    - {id: keep, kind: end, text: "길거나 출혈이 많으면 재투여"}
    - {id: stop, kind: end, text: "예방 항생제 바로 중단"}
  edges:
    - {from: start, to: info}
    - {from: info, to: active}
    - {from: active, to: treat, label: "예"}
    - {from: active, to: prep, label: "아니오"}
    - {from: treat, to: prep}
    - {from: prep, to: abx}
    - {from: abx, to: end_op}
    - {from: end_op, to: stop, label: "예"}
    - {from: end_op, to: keep, label: "아니오"}
diagram_notes:
  - "응급 수술 · 외상이나 방사선으로 상한 조직 · 영양불량 · 항암치료처럼 상처 치유를 해치는 상황에서 수술 후 감염이 더 잦다 [[harrison-22: 147장 p.1147]]."
  - "수술실은 양압 · 습도 20~60 % · 시간당 20회 이상 환기, 출입을 줄인다 [[harrison-22: 147장 p.1148]]."
checks:
  - q: "수술 부위 감염 예방 항생제는 언제 주나?"
    a: "절개 전 1시간 안."
    d: ["수술 전날 저녁", "수술이 끝난 직후", "입원 당일 아침 아무 때나"]
  - q: "예방 항생제는 언제 끊나?"
    a: "수술이 끝나면 바로."
    d: ["수술 뒤 3~5일", "배액관을 뺄 때", "실밥을 뽑을 때"]
  - q: "수술 부위 털을 꼭 없애야 할 때 쓰는 방법은?"
    a: "클리퍼로 깎는다."
    d: ["전날 면도", "수술 직전 면도", "왁스로 뽑기"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 147: Infections Acquired in Health Care Facilities"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 147장 p.1147–1148"
    checked_at: 2026-12-12
    checked: "드라이브 22판 장별 문서 H22_147 본문 대조 — 수술 후 감염이 잦은 상황(응급 수술, 외상 · 방사선 조직 손상, 다른 곳의 조절되지 않은 감염, 영양불량, 항암치료 등 상처 치유를 해치는 상태), 수술 전 체크리스트(p.1147) · 표 147-1 수술 부위 감염 예방 묶음: 수술 전 활동성 감염 치료, 예방 항생제 수술 전 1시간 안 투여 · 수술 직후 중단, 머리 · 입 · 코를 덮는 복장, 소독제 손 위생, 가능하면 클로르헥시딘/알코올 피부 소독, 제모는 면도 대신 깎기(피부 미세 상처 방지), 수술실 무균 · 출입 최소화, 양압 · 습도 20–60% · 시간당 20회 이상 환기(p.1148). 해리슨이 외과 슬롯의 기준 교과서는 아니다 — 외과 교과서 · 국내 지침과는 대조하지 않았다(예방 항생제 재투여 기준 · 약 선택은 이 장에 없어 싣지 않았다)"
    verified: text
  - id: shea-ssi-2022
    org: "Society for Healthcare Epidemiology of America · IDSA · APIC (Calderwood MS, et al.)"
    title: "Strategies to prevent surgical site infections in acute-care hospitals: 2022 Update"
    kind: guideline
    year: 2023
    citation: "Infect Control Hosp Epidemiol 2023 (2022 Update)"
    url: "https://www.cambridge.org/core/product/2F824B9ADD6066B29F89C8A2A127A9DC/core-reader"
    checked_at: 2026-12-22
    checked: "무료 전문 대조(2026-12-22) — 제모가 필요하면 수술실 밖에서 클리퍼 또는 제모제, 반코마이신 · 플루오로퀴놀론은 절개 전 2시간 안, 반감기 2배 간격 또는 출혈 > 1,500 mL 이면 재투여"
    verified: text
figures_none: "수술 전후 조치의 시점 · 방법을 고르는 목표 — 영상 소견이 답을 가르지 않는다"
variants:
  - id: v1
    flip: false
    context: "예정 대장 절제 전 — 예방 항생제 시점과 중단"
    stem: "62세 남자가 S상결장암으로 내일 아침 복강경 S상결장 절제술을 받을 예정이다. 당뇨병으로 메트포르민을 먹고 있고 다른 병은 없다. 혈압 132/80 mmHg, 맥박 76회/분, 호흡 16회/분, 체온 36.6 ℃. 혈색소 12.8 g/dL, 백혈구 6,900/μL, 알부민 3.9 g/dL, 소변검사는 정상이다. 수술 부위 감염을 줄이기 위한 조치로 가장 적절한 것은?"
    choices: ["A. 절개 전 1시간 안에 예방 항생제를 주고 수술이 끝나면 중단한다", "B. 수술 전날 저녁 복부를 면도한다", "C. 예방 항생제를 수술 뒤 5일 동안 계속한다", "D. 예방 항생제를 수술이 끝난 뒤 회복실에서 처음 준다", "E. 감염 징후가 없으므로 예방 항생제를 주지 않는다"]
    answer: "A"
    explanation: "예방 항생제는 절개 순간 조직에 농도가 있어야 오염을 막으므로 절개 전 1시간 안에 주고, 수술이 끝나면 바로 끊는다(해리슨 표 147-1). 수술 뒤에 처음 주면 늦고, 며칠씩 이어 주는 것은 예방 효과 없이 내성만 늘린다. 털은 면도하지 않고 꼭 필요할 때만 클리퍼로 깎는다 — 면도는 피부 미세 상처를 낸다. 대장 절제처럼 장을 여는 수술에서 감염 징후가 없다고 예방 항생제를 빼지 않는다."
    kind: application
---

## 판단 — 왜 「1시간 안 · 수술 끝나면 중단」인가
- 예방 항생제가 막는 것은 수술 중에 상처로 들어오는 균이다 — 절개 시점에 조직에 있어야 하므로 절개 전 1시간 안에 준다 [[harrison-22: 147장 p.1148]].
- 상처가 닫히면 예방할 오염이 더 생기지 않는다. 그래서 수술이 끝나면 바로 끊는다 [[harrison-22: 147장 p.1148]].
- 다른 곳에 활동성 감염이 있으면 예정 수술 전에 먼저 치료한다 — 조절되지 않은 감염은 수술 후 감염을 늘린다 [[harrison-22: 147장 p.1147]] [[harrison-22: 147장 p.1148]].

## 선택 — 근거 묶음의 항목
- 수술 부위 감염 예방은 수술 전 체크리스트로 한꺼번에 챙기는 근거 기반 묶음(bundle)이다 [[harrison-22: 147장 p.1147]].
- 피부: 가능하면 클로르헥시딘-알코올(chlorhexidine-alcohol)로 소독하고, 털은 꼭 필요할 때만 클리퍼(clipper)로 깎는다 — 면도는 피부에 미세 상처를 낸다 [[harrison-22: 147장 p.1148]].
- 사람 · 공간: 머리 · 입 · 코를 덮는 복장과 소독제 손 위생, 수술실 무균과 출입 최소화 [[harrison-22: 147장 p.1148]].

## 권고와 예외
- 응급 수술, 외상 · 방사선으로 상한 조직, 몸 다른 곳의 조절되지 않은 감염, 영양불량, 항암치료처럼 상처 치유를 해치는 상황에서는 수술 후 감염이 더 잦다 — 예정 수술이면 고칠 수 있는 것부터 고친다 [[harrison-22: 147장 p.1147]].
- 예방 항생제의 약 선택과 긴 수술의 재투여 기준은 이 근거(해리슨 147장)에 없다 — 이 정리본에서는 다루지 않는다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 투여 시점의 예외와 재투여** — 시험 기준: 절개 전 1시간 안에 주고 수술이 끝나면 끊는다 [[harrison-22: 147장 p.1148]] / 다른 기준: 반코마이신 · 플루오로퀴놀론은 절개 전 2시간 안에 시작하고, 수술이 약 반감기의 2배를 넘거나 출혈이 1,500 mL 를 넘으면 수술 중에 다시 준다 [[shea-ssi-2022]] / 왜 다른가: 두 약은 천천히 주입해야 하고, 긴 수술 · 대량 출혈에서는 조직 농도가 떨어진다 / 시험에서는: 세파졸린은 1시간 안, 「봉합할 때까지 추가 투여 없음」은 긴 수술 · 대량 출혈이면 틀린 보기다.
