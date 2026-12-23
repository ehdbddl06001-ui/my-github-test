---
id: cn.gs.strangulated-inguinal-hernia.no-manual-reduction
type: concept
topic: General Surgery
see_also: []
date: 2026-12-24
updated: 2026-12-24
version: 1
outline: surg.hernia   # 외과 책 「탈장」(손 슬롯 · 장폐색과 교액의 근거는 해리슨 22판 341장 본문)
confidence: medium
review_status: unreviewed
note_form: 2
title: "교액 탈장 — 손으로 밀어 넣지 말고 응급 수술"
objective: "들어가지 않는 샅 · 복벽 탈장에서 국소 압통 · 발열 · 복막 자극 같은 교액 징후를 찾아, 손 정복을 시도할 환자와 소생하며 바로 응급 수술할 환자를 가른다"
objective_kind: 다음 처치
condition: 교액 탈장(strangulated hernia)과 감돈 탈장(incarcerated hernia)
exams: [kmle, usmle]
summary:
  - "결론: 교액이 의심되는 탈장은 손으로 넣지 않고, 수액 · 감압으로 소생하면서 바로 수술한다."
  - "시험 단서: 전에는 들어가던 샅 덩이가 안 들어감 + 심한 압통 · 붉은 피부 · 발열 + 구토 · 가스 정지(strangulated hernia)."
  - "왜: 탈장은 장의 양 끝을 함께 막아 허혈이 빠르고, 막힘을 풀어도 괴사가 이어질 수 있다."
  - "교액 징후가 없는 감돈만 손 정복을 생각한다. CT 나 혈액검사를 기다리느라 수술을 늦추지 않는다."
pitfalls:
  - contrast: "감돈 vs 교액"
    point: "감돈은 내용물이 들어가지 않는 상태이고, 교액은 거기에 혈류 장애가 겹친 상태다. 압통이 있으면 허혈 · 괴사 · 국소 복막염을 더 걱정하고, 국소화된 심한 통증이나 복막 자극은 교액을 의심하게 한다 [[harrison-22: 341장 p.2591]]."
    cites: ["harrison-22: 341장 p.2591"]
  - contrast: "덩이를 밀어 넣으면 장이 살아난다?"
    point: "되돌릴 수 없는 허혈은 막힘을 풀어도 전층 괴사로 갈 수 있다 [[harrison-22: 341장 p.2590]]. 손으로 넣으면 죽은 장이 보이지 않는 배 안으로 들어간다 [[?wses-2017]]."
    cites: ["harrison-22: 341장 p.2590"]
  - contrast: "항생제를 주고 예약 수술?"
    point: "장폐색에서 항생제는 논란이 있고, 수술이 예상될 때 예방적으로 쓸 수 있는 정도다 [[harrison-22: 341장 p.2593]]. 혈류가 막힌 장을 되살리지 못한다."
    cites: ["harrison-22: 341장 p.2593"]
tables:
  - id: incarcerated-vs-strangulated
    section: "가르는 소견 — 들어가지 않는 것과 죽어 가는 것"
    title: "감돈 탈장과 교액 탈장"
    role: differential
    span: column
    columns: ["소견", "교액 징후 없는 감돈", "교액 의심"]
    rows:
      - ["덩이", "들어가지 않음, 압통이 가볍다", "심한 압통, 피부 발적 [[?wses-2017]]"]
      - ["배", "산통 · 팽만 · 구토가 있을 수 있다 [[harrison-22: 341장 p.2591]]", "국소화된 심한 통증 · 복막 자극 [[harrison-22: 341장 p.2591]]"]
      - ["전신", "탈수로 빈맥이 올 수 있다 [[harrison-22: 341장 p.2591]]", "발열 [[harrison-22: 341장 p.2591]], 미성숙형 동반 백혈구 증가 · 대사성 산증 [[harrison-22: 341장 p.2592]]"]
      - ["처치", "외과와 정복 여부를 정한다 [[?wses-2017]]", "소생하며 응급 수술 [[?wses-2017]]"]
criteria:
  - id: strangulation-time
    name: 교액성 장폐색 — 수술까지의 시간과 사망률
    kind: 예후
    population: "교액이 있는 장폐색 환자(탈장만의 수치가 아니다)"
    statement: "증상 시작 24–30시간 안에 수술하면 사망률 약 8 %, 그 뒤에는 곧 3배가 된다 [[harrison-22: 341장 p.2589]]"
    source: harrison-22
    basis: current
    exams: [usmle, kmle]
diagram:
  title: "들어가지 않는 탈장 — 손 정복인가 수술인가"
  nodes:
    - {id: start, kind: start, text: "들어가지 않는 샅 · 복벽 덩이"}
    - {id: resus, kind: step, text: "수액 · 전해질, 폐색이면 비위관"}
    - {id: strang, kind: decision, text: "교액 징후가 있나?"}
    - {id: exam, kind: info, text: "압통 · 피부 · 체온 · 복막 자극 확인"}
    - {id: or, kind: end, text: "손 정복 금지 — 바로 응급 수술"}
    - {id: try, kind: decision, text: "외과 판단 아래 정복되나?"}
    - {id: plan, kind: end, text: "관찰 뒤 교정 수술 계획"}
    - {id: or2, kind: end, text: "수술"}
  edges:
    - {from: start, to: resus}
    - {from: resus, to: strang}
    - {from: strang, to: or, label: "있음"}
    - {from: strang, to: try, label: "없음"}
    - {from: strang, to: exam, label: "모름"}
    - {from: exam, to: or, label: "있음"}
    - {from: exam, to: try, label: "없음"}
    - {from: try, to: plan, label: "예"}
    - {from: try, to: or2, label: "아니오"}
diagram_notes:
  - "교액 징후가 없는 쪽 갈래(손 정복 시도와 그 뒤 관찰)는 지침 원문을 대조하지 못했다 [[?wses-2017]]."
  - "수술에서는 막힘을 푼 뒤 장의 생존이 의심되면 절제한다 [[harrison-22: 341장 p.2593]]."
checks:
  - q: "탈장이 장을 빠르게 허혈로 몰고 가는 까닭은?"
    a: "장 고리의 들어가는 쪽과 나오는 쪽이 함께 막히기 때문"
    d: ["장 연동이 처음부터 사라지기 때문", "대장 안 세균이 줄어들기 때문", "담즙이 장으로 나오지 못하기 때문"]
  - q: "소장 폐쇄 환자에서 수술 흉터와 함께 꼭 만져 보아야 할 곳은?"
    a: "샅과 복벽의 탈장 부위"
    d: ["겨드랑이 림프절", "갈비척추각", "오금의 맥박"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 341: Acute Intestinal Obstruction"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 341장 p.2589–2593"
    checked_at: 2026-12-24
    checked: "본문 대조(드라이브 22판 장별 문서 H22_341) — p.2589 교액의 정의(혈관 부전과 허혈), 24–30시간 안 수술 시 사망률 약 8 % · 그 뒤 3배 · p.2590 탈장이 폐쇄고리 폐쇄의 예, 폐쇄고리는 교액의 가장 흔한 전 단계이나 모두 교액되지는 않음, 변화가 빨라 응급 중재, 막힘이 풀려도 전층 괴사로 진행 가능, 표 341-2 탈장 약 10 % — 특히 복벽 · 내부 탈장에서 교액 위험 증가 · p.2591 흉터 진찰과 압통성 복벽 · 샅 덩이 = 감돈 탈장 강하게 시사, 압통 · 국소화된 통증 · 복막 자극 · 발열의 뜻, 단순 폐쇄도 빈맥 · 저혈압 · p.2592 혈액검사의 한계, 강한 징후가 있으면 영상으로 수술을 늦추지 않음, 폐쇄고리 CT 정확도 60 % · p.2593 수액 · 비위관 · 예방적 항생제, 생존이 의심되면 절제. 이 장은 탈장의 손 정복 · 탈장 종류별 감별 · 교정 방법을 다루지 않는다"
    verified: text
  - id: wses-2017
    org: "World Society of Emergency Surgery"
    title: "2017 update of the WSES guidelines for emergency repair of complicated abdominal wall hernias"
    kind: guideline
    year: 2017
    citation: "World J Emerg Surg 2017"
    doi: "10.1186/s13017-017-0149-y"
    url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5545868/"
    checked_at: 2026-12-24
    checked: "원문을 열지 못했다(컨테이너가 PMC · 학술지를 막는다). 웹 검색 결과에서 서지와 「교액이 의심되면 즉시 응급 탈장 수술(1C)」 권고만 보았다. 손 정복의 금기와 조건, 피부 소견은 문항 kmle-2026-1868 해설에서 옮긴 것이라 PC 세션에서 대조가 필요하다"
    verified: citation
  - id: wses-2013
    org: "World Society of Emergency Surgery"
    title: "WSES guidelines for emergency repair of complicated abdominal wall hernias"
    kind: guideline
    year: 2013
    citation: "World J Emerg Surg 2013"
    url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4176144/"
    checked_at: 2026-12-24
    checked: "원문을 열지 못했다. 웹 검색 결과에서 「전신염증반응 징후 · 조영증강 CT 소견 · 젖산 · CPK · D-이합체가 장 교액을 예측한다」는 서술만 보았다"
    verified: citation
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 교액 징후가 있는 들어가지 않는 탈장의 다음 처치를 묻는다"
    context: "교액 징후가 있는 샅 탈장"
    stem: "69세 남자가 10시간 전부터 왼쪽 샅의 덩이가 들어가지 않고 점점 아파서 왔다. 6년 전부터 서 있으면 나왔다가 누우면 들어가던 덩이다. 네 번 토했고 가스가 나오지 않는다. 배 수술을 받은 적은 없다. 혈압 102/64 mmHg, 맥박 116회/분, 호흡 22회/분, 체온 38.4 ℃. 배가 불러 있고, 왼쪽 샅에 5 cm 크기의 단단한 덩이가 있으며 그 위 피부가 붉고 살짝 눌러도 몹시 아파한다. 백혈구 17,900/μL(띠중성구 12 %), 중탄산염 17 mmol/L, 크레아티닌 1.2 mg/dL. 복부 X선 사진에서 소장이 늘어나 있고 공기액체층이 여러 개 보인다. 정맥 수액을 주고 비위관을 넣었다. 다음 처치로 가장 적절한 것은?"
    choices: ["A. 진정 후 손 정복", "B. 응급 수술", "C. 탈장대 착용", "D. 수용성 조영제 경구 투여", "E. 항생제 투여 후 예약 수술"]
    answer: "B"
    explanation: "들어가지 않는 압통성 샅 덩이와 소장 폐쇄는 감돈 탈장이 원인임을 강하게 시사한다. 여기에 발열, 국소의 심한 압통, 미성숙형을 동반한 백혈구 증가, 대사성 산증이 겹쳐 교액이 의심된다. 탈장은 폐쇄고리 폐쇄를 만들어 변화가 빠르므로 소생하면서 바로 수술해 장의 생존을 확인하고, 의심되면 절제한다. 막힘을 풀어도 허혈이 괴사로 이어질 수 있어 손으로 넣고 지켜보지 않는다. 수용성 조영제는 교액 징후가 없는 폐쇄에서 호전을 예측할 때 쓰고, 항생제는 수술의 보조일 뿐이다."
    kind: application
figures_none: "진찰 소견으로 수술 시점을 고르는 다음 처치 목표 — 영상은 수술을 늦출 이유가 되지 않는다"
roots_none: "교액 징후로 수술 시점을 고르는 처치 판단 — 받칠 공용 기초 정리본(장 허혈 · 폐쇄고리)이 아직 없고 [gap] 에서는 기초 정리본을 새로 쓰지 않는다"
---

## 판단 — 왜 손부터 대지 않나
- 문항은 덩이의 이름이 아니라 **장의 상태**를 묻는다. 들어가지 않는다는 사실만으로는 감돈이고, 염증과 허혈의 신호가 더해지면 교액으로 본다.
- 교액이라면 답은 장을 눈으로 확인하는 처치다. 손 정복은 그 기회를 없앤다.
- 강한 징후가 있으면 영상 때문에 수술을 불필요하게 늦추지 않는다 [[harrison-22: 341장 p.2592]].

## 기전 — 좁은 문에 걸린 장 고리
탈장 구멍에 걸린 장은 들어가는 쪽과 나오는 쪽이 함께 막힌다. 이런 폐쇄고리(closed-loop) 폐쇄는 교액의 가장 흔한 전 단계다 [[harrison-22: 341장 p.2590]]. 내강 압력이 정맥압을 넘으면 정맥과 림프가 먼저 막혀 장벽이 붓는다. 끝내 동맥 혈류까지 줄면 전층 괴사와 천공으로 간다 [[harrison-22: 341장 p.2590]]. 다만 모든 폐쇄고리가 교액되는 것은 아니다. 그래서 징후를 찾아 가른다.

## 가르는 소견 — 들어가지 않는 것과 죽어 가는 것
- 장폐색 환자에서는 수술 흉터를 모두 보고 샅과 복벽을 만진다. 압통이 있는 덩이는 감돈 탈장이 원인임을 강하게 시사한다 [[harrison-22: 341장 p.2591]].
- 빈맥과 저혈압은 단순 폐쇄의 탈수에서도 온다 [[harrison-22: 341장 p.2591]]. 그것만으로 교액이라 하지 않고, 발열과 국소 소견을 함께 본다.
- 해리슨은 장폐색의 원인 표에서 복벽 탈장과 내부 탈장의 교액 위험이 특히 높다고 적는다 [[harrison-22: 341장 p.2590]].
- 음성 결과의 한계: 단순 폐쇄와 교액을 가르는 특별히 유용한 혈액검사는 없고, 폐쇄고리에 대한 CT 정확도는 60 % 다 [[harrison-22: 341장 p.2592]].

## 선택 — 소생과 수술을 함께
- 수액과 전해질을 채우고, 폐색이면 비위관으로 감압하며 소변량을 본다 [[harrison-22: 341장 p.2593]]. 소생은 수술을 미루는 이유가 아니라 수술의 준비다.
- 수술이 예상되면 예방적 항생제가 타당할 수 있다 [[harrison-22: 341장 p.2593]].
- 그물망을 쓸지, 어떤 방법으로 교정할지는 이 정리본에서 다루지 않는다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 젖산으로 교액을 가를 수 있나** — 시험 기준: 젖산 상승은 다른 교액 징후와 함께 있을 때 허혈을 뒷받침하는 단서로 읽는다 [[?wses-2013]] / 다른 기준: 해리슨은 단순 폐쇄와 교액을 가르는 특별히 유용한 혈액검사가 없다고 적는다 [[harrison-22: 341장 p.2592]] / 왜 다른가: 앞은 여러 징후를 묶어 읽고, 뒤는 검사 하나의 판별력을 말한다 / 시험에서는: KMLE · USMLE 모두 젖산이 정상이어도 압통 · 발열 · 복막 자극이 있으면 수술을 고른다.
