---
id: cn.em.tca-overdose.sodium-bicarbonate
type: concept
topic: Emergency Medicine
see_also: [Pharmacology, Psychiatry, Cardiology]
date: 2026-11-30
updated: 2026-12-11
version: 3
roots: [cn.pharm.sodium-channel-blockade.qrs-widening]
outline: h459            # 기본틀 슬롯 — 해리슨 21판 459장 Poisoning and Drug Overdose(22판 470장)
confidence: medium
review_status: unreviewed
note_form: 2
title: "삼환계 항우울제 중독 — 넓은 QRS 는 탄산수소나트륨"
objective: "넓은 QRS 빈맥 · aVR 말단 R · 항콜린 증상으로 삼환계 항우울제(나트륨통로 차단) 중독을 알아보고 탄산수소나트륨 정주를 고른다"
objective_kind: 치료
condition: 삼환계 항우울제 중독(tricyclic antidepressant overdose)
exams: [kmle, usmle]
summary:
  - "결론: 약물 과량 + QRS 가 넓어진 빈맥(± 저혈압) → 고장성 탄산수소나트륨 정주가 첫 해독 치료다."
  - "시험 단서: 우울증 환자의 의식 저하 · 동공 산대 · 피부 건조 · 장음 감소 + 넓은 QRS · aVR 말단 R(terminal R in aVR)."
  - "왜: 나트륨 부하와 알칼리화가 막힌 빠른 나트륨통로를 되살려 QRS 를 좁히고 혈압을 올린다."
  - "쓰지 않는 약: Ia · Ic · III 군 항부정맥제(아미오다론 등), 플루마제닐, 전도 장애가 있을 때의 피소스티그민."
pitfalls:
  - contrast: "탄산수소나트륨 vs 플루마제닐 — 「성분 모를 약물 과량 + 의식 저하면 해독제부터」"
    point: "플루마제닐은 벤조디아제핀만 되돌리는 길항제다. 이 환자의 위험은 의식 저하가 아니라 나트륨통로 차단(넓은 QRS · 저혈압)이고, 플루마제닐은 경련을 부를 수 있다 [[harrison-22-ch467: 467장 p.3691]] — 경련을 일으키는 약(삼환계)을 함께 먹었으면 더 위험하다†. 심전도가 넓은 QRS 를 보이면 해독제 선택은 탄산수소나트륨이다 [[harrison-22: 470장 p.3708]]."
    exception: "벤조디아제핀만 먹은 것이 확실하고(심전도 정상) 호흡 억제가 주 문제이며 경련 병력 · 벤조디아제핀 장기 복용이 없으면 고려할 수 있다."
    covers: ["imaging-2026-0835:C"]
  - contrast: "탄산수소나트륨 vs 아미오다론 — 「넓은 QRS 빈맥 = 심실빈맥 치료」"
    point: "막 활성 약물 중독의 심실빈맥에 Ia · Ic · III 군 항부정맥제는 같은 전기생리 작용으로 전도를 더 늦춰 금기다. 독성 원인이 의심되는 심실성 부정맥에는 탄산수소나트륨을 먼저 생각한다 [[harrison-22: 470장 p.3708]]."
  - contrast: "피소스티그민 — 「항콜린 증상이니 항콜린 해독제」"
    point: "피소스티그민은 순수 항콜린 중독의 섬망에 쓰지만, 전도 장애 · 저혈압 · 심실부정맥 같은 비항콜린성 심혈관 독성이 있으면 금기다 [[harrison-22: 470장 p.3711]] — 삼환계는 바로 그 경우다."
tables:
  - id: tca-vs-others
    title: "넓은 QRS 빈맥 — 원인별 첫 처치"
    role: comparison
    span: column
    section: "가르는 소견 — 약물인가 심장인가"
    columns: ["원인", "단서", "첫 처치"]
    rows:
      - ["나트륨통로 차단 약물(삼환계 등)", "과량 복용 · 항콜린 증상 · aVR 말단 R", "탄산수소나트륨 [[harrison-22: 470장 p.3708]]"]
      - ["고칼륨혈증", "칼륨 상승 · 뾰족한 T", "칼슘 정주 · 칼륨 이동"]
      - ["구조적 심장질환의 심실빈맥", "심근경색 병력 · 방실해리", "아미오다론 · 불안정하면 전기 전환"]
    note: "칼륨이 정상이고 과량 복용 정황이 있으면 첫 줄이다."
diagram:
  title: "약물 과량 + 의식 저하 — 심전도가 해독제를 고른다"
  nodes:
    - {id: start, kind: start, text: "약물 과량 의심 · 의식 저하"}
    - {id: abc, kind: step, text: "기도 · 호흡 · 수액 · 12유도 심전도"}
    - {id: qrs, kind: decision, text: "QRS 가 넓은가?"}
    - {id: info, kind: info, text: "칼륨 · 복용 약 · 항콜린 증상 확인"}
    - {id: k, kind: decision, text: "고칼륨혈증인가?"}
    - {id: ca, kind: end, text: "칼슘 정주 · 칼륨 이동"}
    - {id: bicarb, kind: end, text: "탄산수소나트륨 정주 · QRS 재측정"}
    - {id: sup, kind: end, text: "지지 치료 · 원인 약에 맞는 처치"}
  edges:
    - {from: start, to: abc}
    - {from: abc, to: qrs}
    - {from: qrs, to: k, label: "넓다"}
    - {from: qrs, to: sup, label: "좁다"}
    - {from: qrs, to: info, label: "판독 불확실"}
    - {from: info, to: k, label: "넓은 QRS 확인"}
    - {from: info, to: sup, label: "정상 확인"}
    - {from: k, to: ca, label: "예"}
    - {from: k, to: bicarb, label: "아니오(약물)"}
diagram_notes:
  - "약물 쪽 단서: 과량 정황 · 동공 산대 · 피부 건조 · 장음 감소 · aVR 말단 R [[harrison-22: 470장 p.3711]]."
  - "피할 것: Ia · Ic · III 군 항부정맥제, 전도 이상이 있을 때의 피소스티그민, 플루마제닐."
checks:
  - q: "삼환계 중독에서 QRS 가 넓어지는 기전은?"
    a: "심근의 빠른 나트륨통로 차단 — 0기 탈분극이 느려져 심실 안 전도가 늦어진다."
    d: ["칼륨통로 차단으로 재분극이 늦어진다", "칼슘통로 차단으로 방실결절 전도가 늦어진다", "베타수용체 차단으로 심박이 느려진다"]
  - q: "탄산수소나트륨이 듣는 두 가지 이유는?"
    a: "나트륨 부하로 통로를 지나는 나트륨 기울기를 키우고, 알칼리화로 약물의 통로 결합을 줄인다."
    d: ["칼륨을 세포 안으로 넣어 고칼륨혈증을 고친다", "약물을 소변으로 더 많이 내보낸다", "산증을 고쳐 카테콜라민 반응을 되살린다"]
  - q: "이 중독에서 피할 항부정맥제 군은?"
    a: "Ia · Ic · III 군 — 같은 전기생리 작용으로 전도를 더 늦춘다."
    d: ["Ib 군(리도카인)", "II 군(베타차단제)만", "IV 군(베라파밀)만"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 470: Poisoning and Drug Overdose"
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 470장 p.3704–3715"
    checked_at: 2026-11-30
    checked: "본문 대조(드라이브 문서 H22_470) — p.3704 표 470-1 막 활성 약물에 cyclic antidepressants · p.3706 QRS · QT 연장의 원인에 항우울제 · 막 활성 약물, 동공 산대에 삼환계 · p.3708 삼환계 등 막 활성 약물의 심실빈맥에 sodium bicarbonate 적응, Ia · Ic · III 군 금기, 독성 원인 의심 심실부정맥에 bicarbonate 먼저 · p.3711~3712 표 cyclic antidepressants 행(나트륨통로 · 무스카린 · α 수용체 차단, PR · QRS · QT 연장과 말단 QRS 우축 편위, 항콜린 증상, 고장성 탄산수소나트륨) · p.3711 피소스티그민 금기(전도 이상 등 비항콜린성 심혈관 독성) · p.3715 빠른 나트륨통로 차단 → 0기 연장 → QRS 연장 · 단형 심실빈맥. 플루마제닐은 467장(이 문서 밖)"
    verified: text
  - id: harrison-22-ch467
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 467: Opioid-Related Disorders"
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 467장 p.3688–3691"
    checked_at: 2026-12-11
    checked: "본문 대조(드라이브 PDF, 2026-12-11) — 467장은 오피오이드 관련 질환이다. p.3691 날록손 효과가 적으면 벤조디아제핀 동반을 생각하고, 플루마제닐 0.2 mg/분은 빠르게 되돌리지만 경련 · 두개내압 상승을 부를 수 있다. 삼환계 동반 시의 위험은 이 쪽에 따로 적혀 있지 않다"
    verified: text
variants:
  - id: v1
    of: imaging-2026-0835
    flip: true
    changed: "심전도를 정상(QRS 좁음)으로, 동공 산대 · 피부 건조 · 장음 감소를 빼고, 빈 약통을 「로라제팜」 하나로, 혈압을 정상으로 바꿈 → 나트륨통로 차단이 없는 벤조디아제핀 단독 과량이라 답이 탄산수소나트륨에서 「기도 · 호흡 보조와 관찰」로"
    context: "단서를 바꿔 답이 바뀌는 변형 — 심전도가 정상인 진정제 단독 과량"
    stem: "불면으로 치료받던 29세 여자가 집에서 깊이 잠든 채 발견되어 왔다. 옆에 로라제팜 빈 약통 하나만 있었고 다른 약은 집에 없었다. 혈압 118/72 mmHg, 맥박 78회/분, 호흡 12회/분, 산소포화도 96 %, 체온 36.6 ℃ 이다. 부르면 눈을 떴다가 다시 잠들고 동공은 중간 크기이며 장음은 정상이다. 12유도 심전도는 동리듬, QRS 0.08초이다. 가장 적절한 처치는?"
    choices: ["A. 탄산수소나트륨 정맥 주사", "B. 기도 · 호흡 감시하며 보존 치료", "C. 피소스티그민 정맥 주사", "D. 아미오다론 정맥 주사", "E. 응급 혈액투석"]
    answer: "B"
    explanation: "심전도가 정상이고 항콜린 증상 · 저혈압이 없어 나트륨통로 차단 중독의 근거가 없다. 탄산수소나트륨은 QRS 가 넓어진 막 활성 약물 중독의 치료다 [[harrison-22: 470장 p.3708]]. 호흡이 유지되는 벤조디아제핀 단독 과량은 기도 · 호흡을 지켜보며 보존 치료한다. 원래 문항은 넓은 QRS · aVR 말단 R · 항콜린 증상이 있어 탄산수소나트륨이 답이었다."
    kind: application
  - id: v2
    of: imaging-2026-0835
    flip: false
    changed: "나이 · 성별(52세 남자) · 내원 경위(가족이 데려옴) · 약 이름(아미트립틸린 처방 확인)을 바꾸고 넓은 QRS · 항콜린 증상 · 저혈압은 유지 → 답은 여전히 탄산수소나트륨"
    context: "겉모습만 바꾸고 답은 같은 변형 — 만성 통증으로 아미트립틸린을 먹던 남자"
    stem: "만성 허리 통증으로 아미트립틸린을 복용하던 52세 남자가 술을 마신 뒤 약을 한꺼번에 먹었다며 가족이 데려왔다. 혈압 82/50 mmHg, 맥박 128회/분, 호흡 16회/분, 체온 37.9 ℃ 이다. 기면 상태이고 동공이 커져 있으며 피부와 입안이 말라 있다. 혈청 칼륨 4.3 mEq/L 이다. 12유도 심전도에서 QRS 0.14초의 규칙적 빈맥과 aVR 의 말단 R 파가 보인다. 수액을 주기 시작했다. 다음으로 가장 적절한 처치는?"
    choices: ["A. 프로카인아마이드 정맥 주사", "B. 탄산수소나트륨 정맥 주사", "C. 플루마제닐 정맥 주사", "D. 피소스티그민 정맥 주사", "E. 아데노신 정맥 주사"]
    answer: "B"
    explanation: "약과 사람이 달라도 결정 단서는 같다 — 과량 복용, 항콜린 증상, 넓은 QRS · aVR 말단 R, 저혈압. 나트륨통로 차단 중독이므로 탄산수소나트륨이다 [[harrison-22: 470장 p.3708]]. 프로카인아마이드(Ia 군)는 금기이고, 피소스티그민은 전도 이상이 있으면 금기다 [[harrison-22: 470장 p.3711]]."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc12776981_fig1.png
  kind: ecg
  at: 기전 — 나트륨통로가 막히면 QRS 가 넓어진다
  shows: QRS 가 160 ms 를 넘는 넓은 QRS 빈맥과 aVR 말단 R 파의 우축 편위
  look_for:
  - 흉부 유도의 넓고 둥근 QRS
  - aVR 의 QRS 끝부분
  label: 「Initial ECG of the patient at emergency showing wide complex tachycardia with QRS duration > 160 ms, and right axis deviation of terminal R wave in lead Avr」 — Survival after multiple in-hospital cardiac arrests due to severe amitriptyline poisoning– a case report
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: Survival after multiple in-hospital cardiac arrests due to severe amitriptyline poisoning– a case report. International Journal of Emergency Medicine
  doi: 10.1186/s12245-025-01109-6
  credit: 'Survival after multiple in-hospital cardiac arrests due to severe amitriptyline poisoning– a case report. Int J Emerg Med. 2026 Jan 3;19:4. doi: 10.1186/s12245-025-01109-6 (CC BY) — Fig. 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC12776981/
  asset: PMC-PMC12776981_Fig1
  from_question: imaging-2026-0835
---

## 판단 — 왜 탄산수소나트륨이 먼저인가
- 넓은 QRS 빈맥을 보면 먼저 「약물 · 전해질 때문인가」를 묻는다. 칼륨이 정상이고 과량 복용 · 항콜린 증상이 있으면 나트륨통로 차단 약물 중독이다.
- 막 활성 약물(삼환계 등)의 심실성 부정맥에는 탄산수소나트륨이 적응이고, 같은 작용을 가진 Ia · Ic · III 군 항부정맥제는 금기다 [[harrison-22: 470장 p.3708]].
- 성분을 몰라도 심전도가 해독제를 고른다 — 플루마제닐 · 피소스티그민은 넓은 QRS 앞에서 해롭다.

## 기전 — 나트륨통로가 막히면 QRS 가 넓어진다
삼환계 항우울제는 노르에피네프린 · 세로토닌 재흡수를 막는 약이지만, 과량에서는 무스카린 · α 수용체와 심근의 빠른 나트륨통로까지 막는다 [[harrison-22: 470장 p.3711]]. 나트륨통로가 막히면 활동전위 0기가 느려져 QRS 가 넓어지고 재진입성 단형 심실빈맥이 생긴다 [[harrison-22: 470장 p.3715]]. 말단 QRS 가 오른쪽으로 치우쳐 aVR 에 늦은 양성파가 남는다 [[harrison-22: 470장 p.3711]]. 무스카린 차단은 동공 산대 · 피부 건조 · 장음 감소 · 빈맥을, α 차단은 혈관 확장 · 저혈압을 만든다. 같은 작용이 뇌에서 의식 저하와 경련을 부른다.

## 가르는 소견 — 약물인가 심장인가
- 표처럼 원인마다 첫 처치가 다르다. 칼륨 정상 + 과량 정황이 중독 쪽 단서다.
- 동공 산대는 삼환계의 단서이고 [[harrison-22: 470장 p.3706]], 아편유사제 중독의 축동과 반대다.
- 심전도는 반복한다 — QRS 폭이 처치 반응의 지표다.

## 선택 — 해독과 지지
1. 기도 · 호흡 확보, 수액으로 혈압을 받친다.
2. QRS 가 넓거나 심실부정맥 · 저혈압이 있으면 고장성 탄산수소나트륨(또는 고장성 식염수)을 정주하고 QRS 폭을 다시 본다 [[harrison-22: 470장 p.3711]].
3. 경련은 벤조디아제핀으로 다스린다. 정맥 지질 유제가 일부 증례에서 도움이 될 수 있다 [[harrison-22: 470장 p.3708]].
4. 피할 것: Ia · Ic · III 군 항부정맥제 [[harrison-22: 470장 p.3708]], 전도 이상이 있을 때의 피소스티그민 [[harrison-22: 470장 p.3711]].

## 권고와 예외
- 독성 원인이 의심되는 심실성 부정맥이면 리도카인보다도 탄산수소나트륨을 먼저 생각한다 [[harrison-22: 470장 p.3708]].
- 넓은 QRS 의 다른 원인(고칼륨혈증)은 칼륨으로 먼저 거른다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 470장 p.3704~3715)
