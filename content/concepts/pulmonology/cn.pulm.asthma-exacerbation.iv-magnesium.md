---
id: cn.pulm.asthma-exacerbation.iv-magnesium
type: concept
topic: Pulmonology
see_also: [Emergency Medicine]
date: 2026-12-23
updated: 2026-12-24
version: 1
outline: h287
roots: [cn.physio.alveolar-ventilation.load-strength-paco2]
confidence: medium
review_status: unreviewed
note_form: 2
title: "천식 악화 — 첫 1시간에 안 들으면 마그네슘"
objective: "반복 흡입 기관지확장제와 전신 스테로이드에도 호전되지 않는 중증 천식 악화에서 정맥 황산마그네슘 추가와 기관삽관 준비를 의식 · 이산화탄소로 가르고, 조절제(류코트리엔 수용체 길항제 · 흡입 스테로이드 증량)가 왜 답이 아닌지 설명한다"
objective_kind: 치료
condition: 중증 급성 천식 악화(severe asthma exacerbation, status asthmaticus)
exams: [kmle, usmle]
summary:
  - "결론: 첫 치료에 안 듣는 중증 천식 악화는 의식이 맑고 환기가 되면 정맥 황산마그네슘을 더한다."
  - "시험 단서: 흡입제 3회 + 전신 스테로이드 1시간 뒤에도 PEF 35 %, 의식 명료, PaCO2 낮음(refractory asthma attack)."
  - "왜: 지금 필요한 것은 조절제가 아니라 몇 시간 안에 기도를 더 여는 약이다."
  - "삽관 쪽 신호: 졸림 · 의식 저하, 그리고 빠르게 숨 쉬는데도 정상이거나 오른 PaCO2."
  - "권하지 않는 약: 아미노필린 정주(좁은 치료역), 감염 증거 없는 항생제."
pitfalls:
  - contrast: "몬테루카스트 경구 vs 정맥 황산마그네슘"
    point: "류코트리엔 수용체 길항제는 유지 조절제이고 장기 효과의 대부분은 한 달 안에 나타난다 [[harrison-22: 298장 p.2225]]. 첫 치료에 듣지 않는 중증 악화에서 고를 추가 약은 마그네슘이다."
    exception: "해리슨은 응급 치료에서 류코트리엔 길항제와 마그네슘을 「때로 함께 준다」고 나란히 적는다(시험 쟁점 Z2)."
    cites: ["harrison-22: 298장 p.2227"]
    covers: ["kmle-2026-2203:B"]
  - contrast: "기관삽관 vs 약 하나 더"
    point: "의식이 명료하고 PaCO2 가 낮으면 아직 환기를 해내고 있다. 의식이 흐려지거나 PaCO2 가 정상으로 올라오면 기계환기를 준비한다 [[harrison-22: 298장 p.2227]]."
  - contrast: "PaCO2 40 mmHg 면 안심?"
    point: "천식 발작은 빠른 호흡으로 PaCO2 가 낮은 것이 보통이다. 힘들게 숨 쉬는 환자에서 정상 값은 지쳐 간다는 신호다 [[harrison-22: 298장 p.2227]]."
  - contrast: "아미노필린 정주는?"
    point: "테오필린 계열은 치료역이 좁고 상호작용이 많으며 기관지 확장 효과가 다른 약보다 작아 이제 천식에 거의 쓰지 않는다 [[harrison-22: 298장 p.2224]]."
tables:
  - id: attack-steps
    section: "선택 — 첫 1시간 뒤에 무엇을 보나"
    title: "천식 악화 — 단계와 치료"
    role: treatment
    span: column
    columns: ["단계", "치료", "보는 것"]
    rows:
      - ["첫 치료", "산소, 흡입 속효성 베타작용제(20분마다까지), 항콜린제 추가, 전신 스테로이드", "PEF 또는 FEV1"]
      - ["첫 치료에 불응, 의식 명료", "정맥 황산마그네슘 추가 [[?kew-2014]]", "1시간 단위 PEF · 호흡 일 · PaCO2"]
      - ["지쳐 간다", "비침습 양압환기로 삽관을 피해 보기도 한다", "의식 · PaCO2 추세"]
      - ["의식 저하 · 정상 이상 PaCO2", "기관삽관 · 기계환기(낮은 호흡수 · 낮은 환기량)", "기도 압력"]
    note: "첫 치료 · 환기 부분의 근거: [[harrison-22: 298장 p.2227]]"
criteria:
  - id: kr-disposition
    name: 치료 뒤 입원 · 귀가(국내)
    kind: 처치 기준
    population: "응급실에서 치료받은 성인 천식 악화"
    statement: "치료 뒤 폐기능이 최고치 또는 예측치의 40 % 미만이면 입원, 40–60 % 는 위험인자를 보고 판단, 60 % 이상이면 귀가 [[kr-katrd-asthma-2026: p.130–131]]"
    exceptions: "내원 때 25 % 미만이어도 입원을 권고한다 [[kr-katrd-asthma-2026: p.130–131]]"
    source: kr-katrd-asthma-2026
    basis: current
    exams: [kmle]
  - id: us-disposition
    name: 입원을 고려할 때(해리슨)
    kind: 처치 기준
    population: "응급 치료를 받는 천식 악화"
    statement: "4–6시간 동안 PEFR 이 60 % 를 넘지 못하거나 심한 빈호흡이 이어지면 입원을 고려한다 [[harrison-22: 298장 p.2227]]"
    exceptions: "PEFR 이 예측치의 60 % 를 넘는 환자는 흔히 베타작용제만으로 반응한다"
    source: harrison-22
    basis: current
    exams: [usmle]
diagram:
  title: "중증 천식 악화 — 첫 치료 뒤의 갈림길"
  nodes:
    - {id: start, kind: start, text: "문장을 못 끝내는 천식 악화"}
    - {id: first, kind: step, text: "산소 · 흡입 확장제 반복 · 전신 스테로이드"}
    - {id: fail, kind: decision, text: "의식 저하나 정상 이상 PaCO2?"}
    - {id: abg, kind: info, text: "의식 확인 · 동맥혈가스"}
    - {id: tube, kind: alert, text: "기관삽관 · 기계환기 준비"}
    - {id: resp, kind: decision, text: "1시간 뒤 PEF 가 좋아졌나?"}
    - {id: cont, kind: end, text: "흡입제 간격을 늘리며 경과 관찰"}
    - {id: mg, kind: end, text: "정맥 황산마그네슘 추가 · 입원 판단"}
  edges:
    - {from: start, to: first}
    - {from: first, to: fail}
    - {from: fail, to: tube, label: "있음"}
    - {from: fail, to: resp, label: "없음"}
    - {from: fail, to: abg, label: "모름"}
    - {from: abg, to: tube, label: "이상"}
    - {from: abg, to: resp, label: "정상 의식·저탄산"}
    - {from: resp, to: cont, label: "좋아짐"}
    - {from: resp, to: mg, label: "그대로"}
diagram_notes:
  - "마그네슘은 첫 치료를 대신하지 않는다 — 흡입 베타작용제와 전신 스테로이드를 이어 가며 더한다."
  - "마그네슘을 준 뒤에도 의식과 PaCO2 를 다시 본다. 위쪽 갈림길로 언제든 되돌아간다."
checks:
  - q: "흡입제 3회와 전신 스테로이드 1시간 뒤 PEF 35 %, 의식 명료, PaCO2 34. 더할 약은?"
    a: "정맥 황산마그네슘"
    d: ["경구 류코트리엔 수용체 길항제", "정맥 아미노필린", "정맥 항생제"]
  - q: "호흡수 32회인 천식 발작 환자의 PaCO2 가 41 mmHg 다. 뜻은?"
    a: "환기 부전이 다가온다는 경고"
    d: ["치료가 잘 듣는다는 신호", "과호흡 증후군이라는 증거", "대사산증에 대한 보상"]
  - q: "천식 발작으로 기계환기를 할 때의 설정 방향은?"
    a: "낮은 호흡수와 적은 환기량으로 기도 압력을 낮춘다"
    d: ["높은 호흡수로 PaCO2 를 빨리 정상화한다", "일회 환기량을 늘려 점액마개를 민다", "날숨 시간을 줄여 산소화를 높인다"]
variants:
  - id: v1
    of: kmle-2026-2203
    flip: true
    changed: "의식 명료 · PaCO2 34 → 졸려서 대답이 느리고 PaCO2 58 · pH 7.24, 천명이 약해짐 ⇒ 정맥 황산마그네슘에서 기관삽관으로"
    context: "치료 중 졸려 하는 천식 환자"
    stem: "31세 남자가 5시간 전부터 숨이 차서 응급실에 왔다. 어려서부터 천식이 있고 2년 전 중환자실에 입원한 적이 있다. 산소와 살부타몰 · 이프라트로퓸 분무를 1시간 동안 3회 하고 메틸프레드니솔론을 정맥주사하였다. 지금은 자꾸 졸고 이름을 불러야 겨우 눈을 뜬다. 혈압 102/64 mmHg, 맥박 132회/분, 호흡 12회/분, 체온 36.8 ℃, 산소포화도 86 %(비재호흡 마스크)이다. 양쪽 폐의 호흡음이 매우 작고 천명은 거의 들리지 않는다. 동맥혈가스는 pH 7.24, PaCO2 58 mmHg, PaO2 54 mmHg 이다. 흉부 X선에서 기흉은 없다. 다음 처치로 가장 적절한 것은?"
    choices: ["A. 황산마그네슘 정주", "B. 아미노필린 정주", "C. 몬테루카스트 경구", "D. 기관삽관", "E. 흡입 스테로이드 증량"]
    answer: "D"
    explanation: "첫 치료에 듣지 않은 점은 같지만 의식이 흐려지고 호흡수가 줄었으며 PaCO2 가 58 mmHg 로 올랐다. 천명이 사라진 것은 호전이 아니라 공기가 거의 드나들지 않는다는 뜻이다. 환기 부전이므로 약을 하나 더 넣고 기다리지 않고 기관삽관을 한다. 의식이 명료하고 PaCO2 가 낮았다면 마그네슘을 더할 단계였다."
    kind: application
  - id: v2
    of: kmle-2026-2203
    flip: false
    changed: "26세 여자 · 감기 → 42세 남자 · 고양이 접촉, 검사 제시 순서와 수치를 바꿈. 첫 치료 1시간 뒤 PEF 저하 · 의식 명료 · 저탄산은 그대로 ⇒ 답도 정맥 황산마그네슘"
    context: "고양이를 키우는 집에 다녀온 뒤 온 천식 발작"
    stem: "42세 남자가 고양이를 키우는 친구 집에 다녀온 뒤 4시간 동안 점점 숨이 차서 응급실에 왔다. 10년 전 천식을 진단받았고 최근 흡입제를 자주 걸렀다. 도착했을 때 최대호기유량은 예측치의 28 % 였다. 산소를 주면서 살부타몰 · 이프라트로퓸을 20분 간격으로 3회 분무하고 하이드로코르티손을 정맥주사하였다. 1시간 뒤 최대호기유량은 33 % 이고 단어만 끊어 말하지만 질문에는 정확히 답한다. 혈압 134/82 mmHg, 맥박 122회/분, 호흡 30회/분, 체온 36.9 ℃, 산소포화도 92 %(산소 3 L/분)이다. 동맥혈가스는 pH 7.47, PaCO2 32 mmHg, PaO2 66 mmHg 이고 흉부 X선은 과팽창만 보인다. 다음 치료로 가장 적절한 것은?"
    choices: ["A. 황산마그네슘 정주", "B. 레보플록사신 정주", "C. 기관삽관", "D. 몬테루카스트 경구", "E. 아미노필린 정주"]
    answer: "A"
    explanation: "유발 원인과 나이가 달라도 결정적 단서는 같다. 반복 흡입제와 전신 스테로이드 1시간 뒤에도 최대호기유량이 33 % 로 거의 그대로이고, 의식이 명료하며 PaCO2 가 낮다. 아직 환기 부전이 아니므로 정맥 황산마그네슘을 더한다. 감염 증거가 없어 항생제는 필요 없고, 류코트리엔 길항제는 이 단계의 구조 약이 아니다."
    kind: application
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 298: Asthma"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 298장 p.2223–2227"
    checked_at: 2026-12-23
    checked: "드라이브 22판 문서 H22_298 본문 대조 — p.2227 ASTHMA ATTACKS: 분무 베타작용제 20분마다까지, PEFR >60 % 는 흔히 베타작용제만으로 반응, 1–2시간 안 듣으면 정맥 스테로이드, 저산소 교정, 「An LTRA and magnesium are sometimes given as well」, 항콜린제 분무, 4–6시간에 PEFR >60 % 미달이면 입원 고려, NIV, 감염 징후 있을 때만 항생제, 대부분 저탄산이고 정상 · 정상에 가까운 PCO2 는 임박한 호흡부전, 기계환기는 낮은 호흡수 · 환기량(permissive hypercapnia). p.2224 테오필린은 좁은 치료역 · 상호작용으로 거의 쓰지 않음, 경구 스테로이드 40–60 mg/일. p.2225 CysLT1 길항제의 효과 시점. 마그네슘의 용량 · 기전은 이 장에 없다"
    verified: text
  - id: kr-katrd-asthma-2026
    org: "대한결핵및호흡기학회"
    title: "천식 진료지침 2026 (6차 개정)"
    kind: guideline
    year: 2026
    citation: "천식 진료지침 2026(6차 개정) p.130–131, 133, 136"
    url: "https://lungkorea.org"
    checked_at: 2026-12-23
    checked: "kr_vs_harrison diff.pulm.asthma.exacerbation-ocs-admission 의 원문 대조(p.130–131, 133, 136)에서 옮김 — 이 실행에서 PDF 를 다시 열지 않음. 마그네슘 권고 문구는 대조 파일에 없어 확인하지 못했다"
    verified: citation
  - id: kew-2014
    org: "Cochrane (Kew KM, Kirtchuk L, Michell CI)"
    title: "Intravenous magnesium sulfate for treating adults with acute asthma in the emergency department"
    kind: review
    year: 2014
    citation: "Cochrane Database Syst Rev 2014;(5):CD010909"
    doi: "10.1002/14651858.CD010909.pub2"
    url: "https://doi.org/10.1002/14651858.CD010909.pub2"
    checked_at: 2026-12-23
    checked: "웹 검색 결과에 인용된 초록 문구로만 확인 — 14개 시험 2,313명, 위약보다 입원 감소(OR 0.75, 95 % CI 0.60–0.92, 100명당 7명), 산소 · 분무제 · 정맥 스테로이드 등에 충분히 반응하지 않은 성인에서 1.2 g 또는 2 g 을 15–30분에 한 번. 전문은 열지 못했다"
    verified: citation
kr_diffs: [diff.pulm.asthma.exacerbation-ocs-admission]
kr_diffs_skip: [diff.pulm.asthma.bronchodilator-reversibility, diff.pulm.asthma.bronchoprovocation-threshold, diff.pulm.asthma.feno-cutoff, diff.pulm.asthma.pef-variability, diff.pulm.asthma.step1-saba-monotherapy, diff.pulm.asthma.step2-preferred, diff.pulm.asthma.step3-4-mart, diff.pulm.asthma.step5-lama-addon, diff.pulm.asthma.anti-il5-eligibility, diff.pulm.asthma.anti-ige-eligibility, diff.pulm.asthma.dupilumab-biomarker]
figures_none: "반응 여부 · 의식 · 동맥혈가스로 고르는 치료 목표 — 영상은 기흉 · 폐렴을 배제할 때만 쓴다"
---

## 판단 — 왜 약을 하나 더 넣나
- 같은 「불응」이라도 두 갈래다. 환기를 해내고 있으면 기도를 여는 치료를 **더하고**, 환기가 무너지면 기도를 **확보한다**. 의식과 PaCO2 가 둘을 가른다.
- 황산마그네슘은 산소 · 분무 기관지확장제 · 정맥 스테로이드에 충분히 반응하지 않은 성인에게 한 번 정맥으로 주었을 때 입원을 줄였다 [[?kew-2014]]. 해리슨도 응급 치료에서 때로 함께 준다고 적는다 [[harrison-22: 298장 p.2227]].
- 유지 조절제를 늘리는 보기는 장기 조절의 일이다. 흡입 스테로이드 증량은 경도 · 중등도 악화의 초기에 도움이 될 수 있다는 정도이고 [[harrison-22: 298장 p.2227]], 지금 문장을 못 끝내는 환자를 구하지 못한다.

## 기전 — 좁아진 기도와 지친 근육
기관지 평활근 수축, 점막 부종, 점액이 겹쳐 날숨이 막힌다. 환자는 호흡수를 올려 버티므로 초기 PaCO2 는 낮다. 저항을 이기는 호흡근이 지치면 PaCO2 가 정상 범위로 **올라온다**. 값은 정상이어도 방향이 나쁘다 [[harrison-22: 298장 p.2227]].

## 선택 — 첫 1시간 뒤에 무엇을 보나
- 치료 전 · 후 PEF 나 FEV1 을 같은 단위로 견준다. 30 % 에서 35 % 는 좋아진 것이 아니다.
- 마그네슘 용량은 연구에서 1.2 g 또는 2 g 을 15–30분에 걸쳐 한 번이다 [[?kew-2014]].
- 전신 스테로이드는 이어 간다. 국내 지침은 성인 프레드니솔론 1 mg/kg/일(최대 50 mg)을 5–7일 쓴다 [[kr-katrd-asthma-2026: p.133]].

## 권고와 예외
- 감염 징후가 없으면 항생제를 쓰지 않는다 [[harrison-22: 298장 p.2227]].
- 모든 천식 발작에 마그네슘을 주는 것은 아니다. 덜 심한 환자에서의 이득은 분명하지 않다 [[?kew-2014]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 입원 기준과 스테로이드 용량** — 시험 기준: 국내는 치료 뒤 PEF · FEV1 40 % 미만 입원, 60 % 이상 귀가, 프레드니솔론 최대 50 mg 5–7일 [[kr-katrd-asthma-2026: p.130–136]] / 다른 기준: 해리슨은 4–6시간에 PEFR 60 % 를 넘지 못하면 입원 고려, 프레드니손 40–60 mg/일로 시작해 1–2주에 걸쳐 감량 [[harrison-22: 298장 p.2224·p.2227]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE 는 40 · 60 % 선, USMLE 는 60 % 선.
- **Z2 맥락 · 류코트리엔 길항제의 자리** — 시험 기준: 중증 악화에서 첫 치료에 듣지 않으면 정맥 황산마그네슘 [[?kew-2014]] / 다른 기준: 해리슨은 류코트리엔 길항제와 마그네슘을 「때로 준다」고 한 문장에 적는다 [[harrison-22: 298장 p.2227]] / 왜 다른가: 해리슨은 쓰이는 약을 나열할 뿐 순서를 정하지 않는다 / 시험에서는: KMLE · USMLE 모두 정맥 마그네슘을 고르고 경구 조절제는 오답으로 둔다.
