---
id: cn.gs.coronary-stent-noncardiac-surgery.dapt-timing
type: concept
topic: General Surgery
see_also: [Cardiology]
date: 2026-12-08
updated: 2026-12-08
version: 1
outline: surg.perioperative   # 기본틀 슬롯 — 외과 책 「수술 전 평가와 수술 후 관리」(손 슬롯 · 근거는 해리슨 22판 492장 Medical Evaluation of the Patient Undergoing Noncardiac Surgery 본문)
confidence: medium
review_status: unreviewed
note_form: 2
title: "스텐트 뒤 비심장 수술 — 미루고, 아스피린은 둔다"
objective: "관상동맥 스텐트를 넣은 환자의 비심장 수술에서 스텐트 종류 · 시술 이유로 수술 시기를 정하고, 아스피린은 유지한 채 P2Y12 억제제만 약마다 정한 날수만큼 멈췄다가 수술 뒤 바로 다시 시작하는 관리를 고른다"
objective_kind: 다음 처치
condition: 관상동맥 스텐트 환자의 비심장 수술(noncardiac surgery after coronary stent, perioperative dual antiplatelet therapy)
exams: [kmle, usmle]
roots_none: "수술을 미루는 기간 · 약을 멈추는 날수는 지침의 수치 기준이라 기초 기전으로 내려가지 않는다"
summary:
  - "결론: 미룰 수 있는 수술은 DES 6개월(ACS 면 12개월) 뒤로 미루고, 수술 때는 아스피린을 유지한 채 P2Y12 억제제만 멈춘다."
  - "시험 단서: 몇 주~몇 달 전 스텐트 시술 + 정해진 선택 수술 + 이중 항혈소판(dual antiplatelet therapy, DAPT) 복용."
  - "왜: 스텐트 직후 4~6주가 스텐트 혈전증 위험이 가장 크고, 두 약을 모두 끊으면 수술 중 심근경색 · 사망이 는다."
  - "멈추는 날: 클로피도그렐 5일 · 프라수그렐 7일 · 티카그렐러 3~5일 전 — P2Y12 억제제는 수술 뒤 가능한 한 빨리 다시 쓴다."
pitfalls:
  - contrast: "수술이 잡혔으니 두 약을 모두 일주일 전에 끊는다?"
    point: "P2Y12 억제제를 멈출 때도 아스피린은 수술 전후로 이어 간다 — 두 약을 모두 끊는 것이 스텐트 혈전증을 부른다 [[harrison-22: 492장 p.3908]]."
    exception: "출혈이 치명적인 신경외과 · 척추 수술은 아스피린도 멈출 수 있다 — 다학제로 정한다 [[harrison-22: 492장 p.3908]]."
  - contrast: "수술 전에 미리 스텐트를 넣어 두면 안전하다?"
    point: "안정 관상동맥질환에서 수술만을 위한 예방적 재관류술은 권하지 않는다 — 수술과 상관없이 지침이 재관류를 요구할 때만 한다. 수술 직전 스텐트는 오히려 DAPT 때문에 출혈 · 중단 시 혈전 위험을 함께 만든다 [[harrison-22: 492장 p.3907]]."
  - contrast: "출혈이 걱정되니 P2Y12 억제제를 아스피린 대신 남긴다?"
    point: "멈추는 쪽은 P2Y12 억제제이고 남기는 쪽은 아스피린이다. P2Y12 억제제는 정해진 날수만큼 멈췄다가 수술 뒤 가능한 한 빨리 다시 시작한다 [[harrison-22: 492장 p.3908]]."
  - contrast: "스텐트 한 달 만에 잡힌 선택 수술 — 그대로 한다?"
    point: "스텐트 뒤 4~6주는 스텐트 혈전증 위험이 가장 큰 시기라 미룰 수 있는 수술은 피한다. 선택 수술은 선택적 PCI 6개월 · 급성 관상동맥증후군(ACS) 12개월 뒤로 미룬다 [[harrison-22: 492장 p.3907]] [[harrison-22: 492장 p.3908]]."
    exception: "미루기 어려운 시간 민감 수술(암 수술 등)은 DAPT 1개월이 지나면 고려할 수 있다 [[harrison-22: 492장 p.3907]]."
tables:
  - id: p2y12-stop
    title: "수술 전 P2Y12 억제제 — 마지막 복용 뒤 기다리는 날"
    role: treatment
    span: column
    section: "선택 — 아스피린은 두고 P2Y12 억제제만 멈춘다"
    columns: ["약", "선택 수술까지", "수술 뒤"]
    rows:
      - ["클로피도그렐(clopidogrel)", "5일 [[harrison-22: 492장 p.3908]]", "가능한 한 빨리 재개 [[harrison-22: 492장 p.3908]]"]
      - ["프라수그렐(prasugrel)", "7일 [[harrison-22: 492장 p.3908]]", "가능한 한 빨리 재개 [[harrison-22: 492장 p.3908]]"]
      - ["티카그렐러(ticagrelor)", "3~5일 [[harrison-22: 492장 p.3908]]", "가능한 한 빨리 재개 [[harrison-22: 492장 p.3908]]"]
      - ["아스피린(aspirin)", "멈추지 않는다 [[harrison-22: 492장 p.3908]]", "계속"]
    note: "정맥 가역적 P2Y12 억제제 칸그렐러(cangrelor)로 다리를 놓는 방법이 있으나 수술 환자 자료는 적다 [[harrison-22: 492장 p.3908]]."
criteria:
  - id: stent-timing
    name: 스텐트 뒤 선택 비심장 수술 시기
    kind: 치료 권고
    population: "관상동맥 스텐트 뒤 미룰 수 있는 비심장 수술"
    statement: "가능하면 선택적 PCI 뒤 6개월, ACS 뒤 12개월까지 미룬다. DAPT 는 금속 스텐트(BMS) 30일 · 약물 방출 스텐트(DES) 6개월 뒤 수술을 위해 멈출 수 있다 [[harrison-22: 492장 p.3907]] [[harrison-22: 492장 p.3908]]"
    exceptions: "시간 민감 수술은 DAPT 1개월 뒤 고려. PCI 뒤 이른 시기(14일 넘어)에 수술해야 하면 스텐트 없는 풍선 확장술이 대안이다 — DAPT 가 필요 없다 [[harrison-22: 492장 p.3907]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
diagram:
  title: "스텐트 환자의 비심장 수술 — 시기와 항혈소판제"
  nodes:
    - {id: start, kind: start, text: "관상동맥 스텐트 환자의 비심장 수술"}
    - {id: info, kind: info, text: "스텐트 시기 · 종류(DES/BMS) · ACS 여부"}
    - {id: elective, kind: decision, text: "미룰 수 있는 선택 수술인가?"}
    - {id: waited, kind: decision, text: "DES 6개월 · ACS 12개월 지났나?"}
    - {id: delay, kind: end, text: "수술을 미룬다"}
    - {id: month, kind: decision, text: "DAPT 1개월이 지났나?"}
    - {id: team, kind: end, text: "다학제로 출혈 · 혈전 저울질"}
    - {id: hold, kind: step, text: "아스피린 유지 · P2Y12 억제제만 중단"}
    - {id: resume, kind: end, text: "수술 뒤 P2Y12 억제제 바로 재개"}
  edges:
    - {from: start, to: info}
    - {from: info, to: elective}
    - {from: elective, to: waited, label: "예"}
    - {from: elective, to: month, label: "시간 민감"}
    - {from: waited, to: delay, label: "아니오"}
    - {from: waited, to: hold, label: "예"}
    - {from: month, to: hold, label: "예"}
    - {from: month, to: team, label: "아니오"}
    - {from: hold, to: resume}
diagram_notes:
  - "멈추는 날수: 클로피도그렐 5일 · 프라수그렐 7일 · 티카그렐러 3~5일 [[harrison-22: 492장 p.3908]]."
  - "신경외과 · 척추처럼 출혈이 치명적인 수술은 아스피린도 멈출 수 있다 [[harrison-22: 492장 p.3908]]."
checks:
  - q: "스텐트 환자의 선택 수술 전 P2Y12 억제제를 멈출 때 아스피린은?"
    a: "유지한다 — 출혈이 치명적인 신경외과 · 척추 수술만 예외."
    d: ["P2Y12 억제제와 함께 7일 전 중단", "헤파린으로 바꾼다", "수술 당일 아침만 거른다"]
  - q: "선택 수술 전 클로피도그렐은 마지막 복용 뒤 며칠을 기다리나?"
    a: "5일."
    d: ["1일", "10일", "14일"]
  - q: "약물 방출 스텐트(안정 관상동맥질환) 뒤 선택 비심장 수술은 언제까지 미루나?"
    a: "6개월."
    d: ["2주", "3년", "24개월"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 492: Medical Evaluation of the Patient Undergoing Noncardiac Surgery"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 492장 p.3906–3908"
    checked_at: 2026-12-08
    checked: "드라이브 22판 장별 문서 H22_492 본문 대조 — 그림 492-1 아스피린은 심장 사건 위험이 출혈 위험보다 클 때 유지(p.3906) · 안정 관상동맥질환에서 수술 전 예방적 재관류 비권고, 수술과 무관하게 지침상 필요할 때만, 수술 직전 스텐트는 DAPT 유지 시 출혈 · 조기 중단 시 스텐트 혈전증에 의한 심근경색 · 심장사 위험, 선택 수술은 선택적 PCI 6개월 · ACS 12개월 뒤로, 시간 민감 수술은 DAPT 1개월 뒤 고려, PCI 뒤 14일 넘어 이른 수술이면 스텐트 없는 풍선 확장술(DAPT 불필요)(p.3907) · 스텐트 뒤 4~6주가 스텐트 혈전증 위험 최대, DES 안정 질환 DAPT ≥ 6개월 · ACS ≥ 12개월, BMS 30일 · DES 6개월 뒤 수술 위해 DAPT 중단 가능, 클로피도그렐 5일 · 프라수그렐 7일 · 티카그렐러 3~5일, 칸그렐러 다리 놓기 자료 제한, P2Y12 중단 시 아스피린 유지(신경외과 · 척추 제외) · P2Y12 는 수술 뒤 가능한 빨리 재개, 다학제 결정(p.3908). 해리슨이 외과 슬롯의 기준 교과서는 아니다 — 외과 교과서와는 대조하지 않았다"
    verified: text
figures_none: "수술 시기 · 약 중단 날수를 고르는 목표 — 영상 소견이 답을 가르지 않는다"
variants:
  - id: v1
    flip: false
    context: "약물 방출 스텐트 8개월 뒤 탈장 수술 — 아스피린은 두고 P2Y12 억제제만 멈춘다"
    stem: "63세 남자가 오른쪽 사타구니 탈장으로 계획된 탈장 교정술을 앞두고 수술 전 평가를 받으러 왔다. 8개월 전 안정 협심증으로 약물 방출 스텐트를 하나 넣었고 그 뒤 가슴 통증은 없다. 아스피린과 클로피도그렐을 먹고 있다. 혈압 132/80 mmHg, 맥박 68회/분, 호흡 16회/분, 체온 36.6 ℃. 계단 두 층을 쉬지 않고 오른다. 혈색소 14.1 g/dL, 혈소판 23만/μL, 크레아티닌 0.9 mg/dL 이다. 항혈소판제 관리로 가장 적절한 것은?"
    choices: ["A. 수술 5일 전 클로피도그렐만 중단", "B. 수술 7일 전 두 약 모두 중단", "C. 두 약을 모두 유지", "D. 수술 5일 전 아스피린만 중단", "E. 두 약을 끊고 헤파린으로 대체"]
    answer: "A"
    explanation: "안정 협심증의 약물 방출 스텐트 뒤 6개월이 지나 선택 수술을 할 수 있다. 수술 때는 아스피린을 유지한 채 P2Y12 억제제만 멈추며, 클로피도그렐은 마지막 복용 뒤 5일을 기다리고 수술 뒤 가능한 한 빨리 다시 시작한다. 두 약을 모두 끊으면 스텐트 혈전증 위험이 커지고, 탈장 수술은 아스피린까지 멈출 만큼 출혈이 치명적인 수술(신경외과 · 척추)이 아니다. 헤파린은 혈소판 기능을 대신하지 않는다."
    kind: application
---

## 판단 — 왜 미루고, 왜 아스피린은 두나
- 스텐트를 넣은 뒤 4~6주가 스텐트 혈전증 위험이 가장 큰 시기다 — 미룰 수 있는 수술은 이 시기를 피한다 [[harrison-22: 492장 p.3908]].
- 수술 직전 스텐트는 두 위험을 한꺼번에 만든다 — DAPT 를 이어 가면 수술 출혈, 일찍 끊으면 스텐트 혈전증으로 인한 심근경색 · 심장사 [[harrison-22: 492장 p.3907]].
- 그래서 수술 때 멈추는 것은 P2Y12 억제제 하나이고, 아스피린은 출혈이 치명적인 수술이 아니면 이어 간다 [[harrison-22: 492장 p.3908]].

## 기전 — 스텐트 혈전증이 생기는 창
스텐트 금속이 혈관 내피로 덮이기 전까지 혈소판이 스텐트에 붙는다. 이 시기를 아스피린(트롬복산 A2 억제)과 P2Y12 억제제(ADP 수용체 차단) 두 길로 막는 것이 DAPT 이고, 수술의 스트레스 · 염증이 그 위험을 더 올린다 [[harrison-22: 492장 p.3907]].

## 선택 — 아스피린은 두고 P2Y12 억제제만 멈춘다
- 선택 수술은 선택적 PCI 뒤 6개월, ACS 뒤 12개월까지 미룬다 [[harrison-22: 492장 p.3907]].
- DAPT 는 금속 스텐트 30일 · 약물 방출 스텐트 6개월이 지나면 수술을 위해 멈출 수 있다 [[harrison-22: 492장 p.3908]].
- P2Y12 억제제는 수술 뒤 가능한 한 빨리 다시 쓴다 — 스텐트 환자의 항혈소판제 결정은 다학제로 한다 [[harrison-22: 492장 p.3908]].

## 권고와 예외
- 안정 관상동맥질환에서 수술 위험을 낮추려고 미리 재관류(CABG · PCI)하지 않는다 — 수술과 상관없이 지침이 요구할 때만 한다 [[harrison-22: 492장 p.3907]].
- 미루기 어려운 시간 민감 수술은 DAPT 1개월 뒤 고려하고, PCI 뒤 이른 시기(14일 넘어)에 수술해야 하면 스텐트 없는 풍선 확장술이 대안이다 [[harrison-22: 492장 p.3907]].
- 출혈이 치명적인 신경외과 · 척추 수술은 아스피린도 멈출 수 있다 [[harrison-22: 492장 p.3908]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 492장 p.3906~3908)
