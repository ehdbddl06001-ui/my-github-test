---
id: cn.cardio.atrial-fibrillation.hfref-rate-control-drug
type: concept
topic: Cardiology
date: 2026-11-25
updated: 2026-11-30
version: 2
outline: h251            # 해리슨 21판 251장 Atrial Fibrillation → 22판 258장
roots: [cn.pharm.nondihydropyridine-ccb.av-node-negative-inotropy]
confidence: medium
review_status: unreviewed
note_form: 2
title: "심방세동 + 박출률 감소 — 딜티아젬·베라파밀은 금기"
objective: "박출률 감소 심부전에 동반된 혈역학적으로 안정한 빠른 심방세동에서 심박수 조절에 쓰면 안 되는 약(비디하이드로피리딘 칼슘통로차단제)을 고른다"
objective_kind: 금기
condition: 박출률 감소 심부전의 심방세동(atrial fibrillation with heart failure with reduced ejection fraction)
exams: [kmle, usmle]
summary:
  - "결론: 박출률 감소 심부전의 빠른 심방세동에서 딜티아젬·베라파밀은 심박수 조절에 쓰지 않는다."
  - "시험 단서: P파 없는 불규칙한 좁은 QRS 빈맥 + 혈압 유지, 박출률 ≤ 40 %(HFrEF), 옛 심근경색·심근병증."
  - "왜: 두 약은 음성 변력 작용이 강해 이미 약한 좌심실의 수축을 더 떨어뜨리고 심부전을 악화시킨다."
  - "쓰는 약: 베타차단제(울혈이 없을 때)·디곡신, 그래도 안 되면 아미오다론 — 박출률이 보존되면 칼슘통로차단제도 된다."
  - "혈압 저하·폐부종·허혈이 있으면 약이 아니라 응급 전기 심율동전환이다."
pitfalls:
  - contrast: "「부작용 많은 아미오다론 = 금기」 vs 음성 변력이 약한 약"
    point: "아미오다론은 독성이 많아 장기 투여 때 감시가 필요하지만, 심부전·관상동맥질환 환자에게도 줄 수 있는 몇 안 되는 항부정맥제다. 박출률 감소 심부전의 심방세동에서 베타차단제·디곡신으로 조절되지 않을 때 쓴다. 「부작용이 많다」와 「이 환자에게 금기」는 다르다."
    exception: "심방세동이 48시간을 넘었고 항응고를 하지 않았다면, 아미오다론이 동율동으로 되돌려 혈전색전증을 일으킬 수 있어 항응고 계획을 먼저 세운다."
    cites: ["harrison-22"]
    covers: ["kmle-2026-1990:D"]
  - contrast: "디곡신 vs 칼슘통로차단제"
    point: "디곡신은 칼슘통로차단제·베타차단제에 있는 음성 변력 작용이 없어 심부전·심근병증 환자의 심박수 조절에 써 왔다. 장기 사용의 사망률 우려로 덜 쓰일 뿐 금기는 아니다."
    exception: "저칼륨혈증·신기능 저하·디곡신 독성 소견이 있으면 피한다."
    cites: ["harrison-22"]
tables:
  - id: drugs
    section: "선택 — 박출률이 심박수 조절 약을 가른다"
    title: "심방세동 심박수 조절 약과 박출률"
    role: treatment
    span: full
    columns: ["약", "박출률 감소(≤ 40 %)", "주의", "근거"]
    rows:
      - ["베타차단제", "사용(울혈 없을 때)", "급성 비대상 심부전·저혈압이면 미룸", "[[harrison-22: 258장 p.1949]]"]
      - ["디곡신", "사용(음성 변력 없음)", "저칼륨·신부전·독성, 장기 사용 사망률 우려", "[[harrison-22: 258장 p.1949]]"]
      - ["아미오다론", "사용(다른 약으로 안 될 때)", "갑상선·폐·간 독성, 동율동 전환 시 혈전색전", "[[harrison-22: 258장 p.1952]]"]
      - ["딜티아젬·베라파밀", "금기", "음성 변력 — 박출률 보존이면 1차 약", "[[harrison-22: 258장 p.1949]] [[khrs-af-2024: PART 1 p.42–47]]"]
diagram:
  title: "빠른 심방세동 — 박출률로 심박수 조절 약을 고른다"
  nodes:
    - {id: start, kind: start, text: "불규칙한 좁은 QRS 빈맥(심방세동)"}
    - {id: info, kind: info, text: "혈압·울혈·허혈, 심장초음파 박출률, 칼륨·크레아티닌"}
    - {id: unstable, kind: decision, text: "저혈압·폐부종·허혈이 있는가?"}
    - {id: dcc, kind: end, text: "응급 동기화 전기 심율동전환"}
    - {id: ef, kind: decision, text: "박출률 ≤ 40 % 인가?"}
    - {id: pef, kind: end, text: "베타차단제 또는 딜티아젬·베라파밀"}
    - {id: rref, kind: step, text: "베타차단제·디곡신 — 칼슘통로차단제 금기"}
    - {id: ctrl, kind: decision, text: "심박수가 조절되는가?"}
    - {id: keep, kind: end, text: "유지 + 항응고 판단"}
    - {id: amio, kind: end, text: "아미오다론 추가 또는 리듬 조절"}
  edges:
    - {from: start, to: info}
    - {from: info, to: unstable}
    - {from: unstable, to: dcc, label: "그렇다"}
    - {from: unstable, to: ef, label: "아니다"}
    - {from: ef, to: pef, label: "아니다"}
    - {from: ef, to: rref, label: "그렇다"}
    - {from: rref, to: ctrl}
    - {from: ctrl, to: keep, label: "그렇다"}
    - {from: ctrl, to: amio, label: "아니다"}
diagram_notes:
  - "비디하이드로피리딘 칼슘통로차단제 = 딜티아젬·베라파밀. 암로디핀 같은 디하이드로피리딘은 방실결절을 막지 않아 심박수 조절 약이 아니다."
  - "울혈이 있는 급성 비대상 상태에서는 베타차단제를 새로 시작하지 않는다 — 디곡신·아미오다론 쪽으로."
  - "드로네다론은 심부전 환자의 사망을 늘린다 [[harrison-22: 258장 p.1952]]."
checks:
  - q: "박출률 30 % 환자의 빠른 심방세동에서 딜티아젬을 쓰지 않는 이유는?"
    a: "딜티아젬·베라파밀은 방실결절을 늦추지만 심근 수축력도 떨어뜨린다(음성 변력). 이미 약한 좌심실에서는 심박출량이 줄어 심부전이 악화한다."
  - q: "같은 환자에서 디곡신이 피해야 할 약이 되는 조건은?"
    a: "저칼륨혈증·신기능 저하·디곡신 독성 소견이 있을 때다. 칼륨이 낮으면 디곡신이 Na⁺/K⁺-ATPase 에 더 붙어 독성이 커지고, 신부전이면 쌓인다."
variants:
  - id: v1
    of: kmle-2026-1990
    flip: true
    changed: "박출률 30 %·옛 전벽 경색 → 박출률 62 %·구조 이상 없음, 칼륨 4.3·크레아티닌 1.0 → 칼륨 2.9·크레아티닌 2.8 → 칼슘통로차단제는 쓸 수 있고 디곡신이 피해야 할 약이 된다"
    context: "같은 빠른 심방세동, 그러나 좌심실 기능은 정상이고 저칼륨·신기능 저하가 있는 경우"
    stem: "71세 남자가 이틀 전부터 가슴이 빠르고 불규칙하게 뛰어서 왔다. 만성 콩팥병으로 신장내과에 다니고, 일주일 전부터 설사를 했다. 의식은 명료하고 폐음은 깨끗하며 부종은 없다. 혈압 132/80 mmHg, 맥박 136회/분(불규칙), 호흡 18회/분. 심전도에서 P파 없이 불규칙한 좁은 QRS 빈맥이 보인다. 칼륨 2.9 mEq/L, 크레아티닌 2.8 mg/dL, 유리 T4 1.1 ng/dL. 심장초음파에서 좌심실 박출률 62 %, 국소 벽운동 이상과 판막 이상은 없다. 심박수 조절을 위해 이 환자에게 투여하면 안 되는 약물은?"
    choices: ["A. 메토프롤롤", "B. 디곡신", "C. 딜티아젬", "D. 비소프롤롤", "E. 베라파밀"]
    answer: "B"
    explanation: "박출률이 62 %로 보존되어 있어 딜티아젬·베라파밀의 음성 변력 작용이 문제되지 않고, 베타차단제와 함께 1차 심박수 조절 약이다. 반면 칼륨 2.9 mEq/L 의 저칼륨혈증은 디곡신의 독성을 키우고, 크레아티닌 2.8 mg/dL 의 신기능 저하로 디곡신이 쌓인다 — 이 환자에서 피할 약은 디곡신이다."
    kind: application
  - id: v2
    of: kmle-2026-1990
    flip: false
    changed: "옛 심근경색의 67세 남자 → 확장성 심근병증의 58세 여자, 박출률 25 %, 보기 구성·순서를 바꿈 — 박출률 감소 + 안정한 빠른 심방세동이라는 결정적 단서는 그대로라 답은 비디하이드로피리딘 칼슘통로차단제(베라파밀)"
    context: "확장성 심근병증 여자의 빠른 심방세동, 같은 박출률 감소 단서"
    stem: "58세 여자가 이틀 전부터 두근거림이 있어 왔다. 3년 전 확장성 심근병증을 진단받고 사쿠비트릴·발사르탄과 엠파글리플로진을 먹고 있다. 숨이 차거나 다리가 붓지는 않는다. 혈압 118/70 mmHg, 맥박 128회/분(불규칙), 산소포화도 97 %. 폐음은 깨끗하다. 심전도에서 P파가 없고 RR 간격이 불규칙한 좁은 QRS 빈맥이 보인다. 칼륨 4.5 mEq/L, 크레아티닌 0.8 mg/dL. 심장초음파에서 좌심실 박출률 25 %, 좌심실이 전반적으로 늘어나 있다. 심박수 조절에 사용하면 안 되는 약물은?"
    choices: ["A. 카르베딜롤", "B. 디곡신", "C. 아미오다론", "D. 베라파밀", "E. 비소프롤롤"]
    answer: "D"
    explanation: "원인 질환과 환자는 달라도 박출률 25 %의 박출률 감소 심부전에 혈역학적으로 안정한 빠른 심방세동이라는 단서는 같다. 베라파밀은 딜티아젬과 같은 비디하이드로피리딘 칼슘통로차단제로 음성 변력 작용이 강해 금기다. 울혈이 없어 베타차단제를 쓸 수 있고, 칼륨·신기능이 정상이라 디곡신, 다른 약으로 안 되면 아미오다론도 쓸 수 있다."
    kind: application
figures_none: "약물 선택(금기) 목표 — 심전도는 전형적인 심방세동이고 답을 가르는 단서는 박출률 수치다"
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 258장 Atrial Fibrillation p.1947–1954"
    checked_at: 2026-11-25
    checked: "본문 대조(드라이브 장별 문서 H22_258) — p.1949 혈역학 장애·폐부종·허혈이면 응급 심율동전환, 안정하면 심박수 조절 · 급성 심박수 조절은 베타차단제와 칼슘통로차단제(베라파밀·딜티아젬) · 디곡신은 칼슘통로차단제·베타차단제의 음성 변력 작용이 없어 심부전에 취약한 심근병증 환자에 써 왔고 장기 사용의 사망률 증가 근거로 덜 쓴다 · p.1952 항부정맥제가 약물로 동율동 전환을 일으킬 수 있어 항응고 전략 필요, 아미오다론은 심부전·관상동맥질환에도 쓸 수 있고 장기 투여 시 40 % 넘게 독성, 드로네다론은 심부전에서 사망 증가를 확인했다. 「박출률 감소 심부전에서 비디하이드로피리딘 칼슘통로차단제 금기」라는 명시 문장은 이 장에 없다"
    verified: text
  - id: esc-af-2024
    org: "European Society of Cardiology"
    title: "2024 ESC Guidelines for the management of atrial fibrillation"
    kind: guideline
    year: 2024
    citation: "Van Gelder IC, Rienstra M, Bunting KV, et al. Eur Heart J 2024;45(36):3314–3414"
    doi: "10.1093/eurheartj/ehae176"
    checked_at: 2026-11-25
    checked: "서지만 — 루틴 컨테이너가 PubMed·저널 사이트를 막아 원문 미대조. 박출률 ≤ 40 % 에서 비디하이드로피리딘 칼슘통로차단제를 피한다는 권고는 기억에 근거하며 사람 대조가 필요하다. 서지·DOI 도 기억이다(학습서 워크플로가 DOI 로 PMID 를 찾는다)"
    verified: citation
  - id: khrs-af-2024
    org: "대한부정맥학회"
    title: "2024 대한부정맥학회 심방세동 진료지침 PART 1 (일반)"
    kind: guideline
    year: 2024
    citation: "2024 대한부정맥학회 심방세동 진료지침 (일반·시술·NOAC) — 학회 단행본 3권(PART 1 일반 · 2 시술 · 3 NOAC) · 학술지 게재본 없음"
    url: "https://k-hrs.org"
    checked_at: 2026-11-30
    checked: "kr_vs_harrison diff.cardio.atrial-fibrillation.rate-control-target-drugs 의 원문 대조(PART 1 p.42 · p.45 · p.47)에서 옮김 — 초기 안정 시 110회/분 이하 관대한 조절(IIa, B, p.47), LVEF ≥ 40 % 는 베타차단제·디곡신·베라파밀·딜티아젬 1차(I, B), < 40 % 는 베타차단제 그리고/또는 디곡신(I, B), 급성기에는 베타차단제·딜티아젬/베라파밀을 디곡신보다 우선(p.45). 이 정리본을 쓰면서 PDF 를 직접 읽지는 않았다"
    verified: citation
kr_diffs: [diff.cardio.atrial-fibrillation.rate-control-target-drugs]
kr_diffs_skip: [diff.cardio.atrial-fibrillation.anticoag-start-threshold, diff.cardio.atrial-fibrillation.asian-age-cutoff, diff.cardio.atrial-fibrillation.noac-dose-reduction-dabigatran-edoxaban, diff.cardio.atrial-fibrillation.low-body-weight-noac, diff.cardio.atrial-fibrillation.esrd-dialysis-anticoag, diff.cardio.atrial-fibrillation.ablation-first-line, diff.cardio.atrial-fibrillation.early-rhythm-control, diff.cardio.atrial-fibrillation.cardioversion-time-window, diff.cardio.atrial-fibrillation.laa-occlusion]
---

## 판단 — 왜 딜티아젬이 「쓰면 안 되는 약」인가
- 혈압이 유지되고 폐부종·허혈이 없으므로 응급 심율동전환이 아니라 약으로 심박수를 조절하는 단계다 [[harrison-22: 258장 p.1949]].
- 심박수 조절 약 넷 가운데 칼슘통로차단제와 베타차단제는 음성 변력 작용이 있고, 디곡신은 없다 [[harrison-22: 258장 p.1949]]. 박출률 30 % 의 좌심실에서 그 작용이 가장 해로운 것이 딜티아젬·베라파밀이다 [[?esc-af-2024]].
- 베타차단제는 박출률 감소 심부전의 예후를 바꾸는 약이라, 울혈이 없으면 저용량으로 다시 시작한다. 같은 음성 변력이라도 저울이 다르다.
- 아미오다론은 독성이 많지만 심부전에도 쓸 수 있다 [[harrison-22: 258장 p.1952]] — 「덜 좋은 약」이지 금기가 아니다.

## 기전 — 방실결절을 늦추는 값
심방세동의 심실 박동수는 방실결절이 얼마나 많은 자극을 통과시키는지가 정한다. 심박수 조절은 이완기 충만 시간을 늘려 심박출량과 증상을 개선한다 [[harrison-22: 258장 p.1949]]. 딜티아젬·베라파밀은 방실결절의 L형 칼슘통로를 막아 전도를 늦추지만, 같은 통로가 심실 근육의 수축도 일으키므로 수축력도 떨어진다. 디곡신은 미주신경 긴장으로 방실결절을 늦추면서 수축력은 오히려 올린다.

## 선택 — 박출률이 심박수 조절 약을 가른다
- 박출률이 보존되면 베타차단제와 딜티아젬·베라파밀이 모두 1차다 [[harrison-22: 258장 p.1949]].
- 박출률이 줄었으면 베타차단제·디곡신으로 조절하고, 안 되면 아미오다론을 더하거나 리듬 조절(도자 절제 포함)을 검토한다 [[harrison-22: 258장 p.1951]].
- 국내 지침은 박출률 < 40 % 에서 베타차단제 그리고/또는 디곡신을 1차로 두고(비디하이드로피리딘 칼슘통로차단제는 빠진다), 초기 목표를 안정 시 110회/분 이하의 관대한 조절로 둔다 [[khrs-af-2024: PART 1 p.42–47]]. 해리슨도 영구 심방세동에서 < 110회/분의 느슨한 조절이 엄격한 조절만큼 효과적이라고 쓴다 [[harrison-22: 258장 p.1950]].

## 권고와 예외
- 디곡신은 저칼륨혈증·신기능 저하가 있으면 독성이 커져 피한다.
- 48시간이 넘은 심방세동에서 아미오다론은 동율동 전환으로 혈전색전증을 일으킬 수 있어 항응고 계획을 먼저 세운다 [[harrison-22: 258장 p.1952]].
- 드로네다론은 심부전에서 사망을 늘린다 [[harrison-22: 258장 p.1952]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 심박수 조절 목표와 약** — 시험 기준: 초기 목표는 안정 시 110회/분 이하(관대한 조절, IIa, B), 박출률 ≥ 40 % 는 베타차단제 · 디곡신 · 베라파밀 · 딜티아젬, < 40 % 는 베타차단제 ± 디곡신(비디하이드로피리딘 칼슘통로차단제 제외) [[khrs-af-2024: PART 1 p.42–47]] / 다른 기준: 해리슨은 적절한 조절을 안정 시 < 80 · 가벼운 운동 시 < 100회/분으로 두고, 증상이 없고 심실 기능이 정상이면 < 110 을 허용한다 — 급성 조절은 베타차단제 · 베라파밀 · 딜티아젬, 디곡신은 만성 사용의 사망 증가 근거로 덜 쓴다 [[harrison-22: 258장 p.1949]] [[harrison-22: 258장 p.1950]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE 초기 < 110 · 박출률 < 40 % 면 베타차단제 ± 디곡신 · USMLE < 80(운동 < 100, 무증상 · 정상 좌심실이면 < 110 허용)과 베타차단제 · 비디하이드로피리딘 칼슘통로차단제 우선(디곡신은 저혈압 · 심부전의 보조).
