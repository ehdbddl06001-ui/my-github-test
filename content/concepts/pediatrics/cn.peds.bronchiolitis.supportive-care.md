---
id: cn.peds.bronchiolitis.supportive-care
type: concept
topic: Pediatrics
date: 2026-12-22
updated: 2026-12-22
version: 1
outline: peds.respiratory       # 소아 호흡기 — 해리슨이 자세히 다루지 않는 자리(204장 · 298장의 해당 문단만 대조)
roots_none: "산소포화도와 수유량으로 보존 치료의 범위를 정하는 목표다 — 작은 기도의 저항이나 영아의 수분 균형을 다루는 기초 정리본이 아직 없다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "세기관지염 — 산소와 수유만 채운다"
objective: "2세 미만의 첫 쌕쌕거림이 세기관지염일 때 기관지확장제 · 스테로이드 · 항생제 대신 보존 치료를 고르고, 산소포화도와 수유량으로 산소 · 수액 · 입원을 정한다"
objective_kind: 치료
condition: 세기관지염(bronchiolitis)
exams: [kmle, usmle]
summary:
  - "결론: 보존 치료다. 산소포화도가 90 % 아래로 이어지면 산소, 입으로 수분을 못 채우면 비위관이나 정맥 수액."
  - "시험 단서: 2세 미만, 콧물 2–3일 뒤 첫 쌕쌕거림(wheezing), 양쪽 수포음, 가슴 함몰."
  - "왜: 작은 기도가 붓고 점액으로 막힌 병이라 기관지를 넓히는 약이 경과를 바꾸지 못한다."
  - "RSV 양성이나 X선의 작은 무기폐는 치료를 바꾸지 않는다."
  - "쓰지 않는 약: 살부타몰, 에피네프린, 스테로이드. 세균 감염이 없으면 항생제도 쓰지 않는다."
criteria:
  - id: oxygen-threshold
    name: 산소를 시작하는 산소포화도
    kind: 치료 시작 기준
    population: "세기관지염 영아, 실내 공기에서 잰 값"
    statement: "90 % 미만이 이어지면 준다 [[predict-2025: 표 1 권고 12b]]. 90 % 를 넘으면 주지 않아도 된다 [[aap-2014: p.e1483]]"
    exceptions: "생후 6주 미만이거나 심장병 · 폐질환 같은 기저질환이 있으면 92 % 미만에서 준다 [[predict-2025: 표 1 권고 12b]]"
    source: predict-2025
    basis: current
    exams: [kmle, usmle]
  - id: hydration-threshold
    name: 수분을 대신 넣어 주는 기준
    kind: 치료 시작 기준
    population: "세기관지염 영아"
    statement: "입으로 수분을 유지하지 못하면 비위관이나 정맥으로 준다 [[aap-2014: p.e1487]]"
    exceptions: "호흡이 분당 60–70회를 넘으면 먹이기 어렵고 흡인 위험이 커진다 [[aap-2014: p.e1487]]"
    source: aap-2014
    basis: current
    exams: [kmle, usmle]
  - id: discharge
    name: 집에 보내도 되는 기준
    kind: 추적 기준
    population: "12개월 미만 세기관지염"
    statement: "호흡이 안정되고, 평소의 절반 이상 먹고, 젖은 기저귀가 평소의 절반을 넘을 때 [[predict-2025: 표 1 권고 7]]"
    exceptions: "산소포화도가 94 % 이하였으면 잠든 때를 포함해 3–4시간 더 본다 [[predict-2025: 표 1 권고 7]]"
    source: predict-2025
    basis: current
    exams: [kmle, usmle]
tables:
  - id: what-to-give
    title: "세기관지염 — 보는 것마다 하는 일"
    role: treatment
    span: full
    section: "선택 — 무엇을 보고 무엇을 채우나"
    columns: ["볼 것", "괜찮다", "채워야 한다", "할 일"]
    rows:
      - ["**산소포화도**", "90 % 이상", "**90 % 미만이 이어진다**. 6주 미만이나 기저질환은 92 % 미만", "코로 저유량 산소, 입원. 그래도 낮으면 고유량 산소"]
      - ["**수유와 소변**", "평소의 절반 이상 먹고 기저귀가 젖는다", "**입으로 수분을 유지하지 못한다**", "비위관으로 먹인다. 안 되면 정맥으로 등장성 수액"]
      - ["코 분비물", "코가 막혀도 잘 먹는다", "코가 막혀 숨쉬기나 먹기가 힘들다", "먹이기 전에 콧속만 얕게 빨아낸다"]
      - ["무호흡", "없다", "숨을 멈춘 적이 있다", "입원해서 감시한다"]
      - ["호흡", "조금 빠르고 가볍게 들어간다", "끙끙거리고 심하게 들어가거나 지친다", "중환자실과 상의, 지속 양압 호흡"]
    note: "산소 · 고유량 · 양압 · 흡인 [[predict-2025: 표 1 권고 12, 14, 16, 18]]. 수분 [[aap-2014: p.e1487]] [[predict-2025: 표 1 권고 7, 20]]. 무호흡은 미숙아와 생후 2개월 미만에서 조심한다 [[kdca-bronchiolitis: 증상]]."
  - id: wheeze-differential
    title: "어린아이의 거친 숨소리 — 다섯 병을 가르는 표"
    role: differential
    span: full
    section: "가르는 소견 — 크룹, 폐렴, 천식, 이물"
    columns: ["항목", "세기관지염", "크룹", "세균성 폐렴", "천식", "기도 이물"]
    rows:
      - ["시작", "콧물 2–3일 뒤, **처음**", "콧물 뒤 밤에 갑자기", "고열과 기침", "**되풀이된다**", "먹거나 놀다가 **갑자기**"]
      - ["숨소리", "**양쪽** 날숨 쌕쌕거림과 수포음", "**들숨 천명**", "한 곳의 수포음이나 줄어든 호흡음", "양쪽 날숨 쌕쌕거림", "**한쪽만** 쌕쌕거리거나 작다"]
      - ["함께 보이는 것", "미열, 수유 감소", "개 짖는 기침, 쉰 목소리", "38.3 ℃ 이상 고열, 아파 보인다", "아토피, 가족의 천식", "사레든 기억"]
      - ["가슴 X선", "과팽창, 기관지 벽 비후, 작은 무기폐", "필요 없다", "경화나 침윤", "단서가 되지 않는다", "한쪽 과팽창 또는 **정상**"]
      - ["첫 할 일", "산소와 수분", "덱사메타손, 필요하면 에피네프린", "항생제", "살부타몰", "기관지내시경"]
    note: "세기관지염 [[aap-2014: p.e1476, e1479]] [[kdca-bronchiolitis: 진단]]. 크룹 [[cps-2026: 본문]]. 폐렴 [[kdca-pneumonia: 진단]]. 천식 [[kdca-bronchiolitis: 합병증]] [[harrison-22: 298장 p.2216, 2224]]. 이물 [[karisik-2023: 본문]]."
diagram:
  title: "처음 쌕쌕거리는 영아 — 산소, 수액, 집"
  nodes:
    - {id: start, kind: start, text: "2세 미만, 콧물 뒤 첫 쌕쌕거림"}
    - {id: else, kind: decision, text: "들숨 천명이나 한쪽 소견인가?"}
    - {id: other, kind: alert, text: "크룹이나 이물 — 이 도식 밖"}
    - {id: check, kind: info, text: "산소포화도 · 수유량 · 기저귀 · 무호흡을 잰다"}
    - {id: bad, kind: decision, text: "무호흡이 있거나 지쳐 가나?"}
    - {id: icu, kind: alert, text: "입원해 감시, 중환자실과 상의"}
    - {id: spo2, kind: decision, text: "산소포화도 90 % 미만이 이어지나?"}
    - {id: oxygen, kind: end, text: "입원 — 저유량 산소와 수분 보충"}
    - {id: feed, kind: decision, text: "입으로 수분을 유지하나?"}
    - {id: tube, kind: end, text: "입원 — 비위관이나 정맥 수액"}
    - {id: home, kind: end, text: "코 흡인, 조금씩 자주 먹이고 귀가"}
  edges:
    - {from: start, to: else}
    - {from: else, to: other, label: "예"}
    - {from: else, to: check, label: "아니오"}
    - {from: check, to: bad}
    - {from: bad, to: icu, label: "예"}
    - {from: bad, to: spo2, label: "아니오"}
    - {from: spo2, to: oxygen, label: "예"}
    - {from: spo2, to: feed, label: "아니오"}
    - {from: feed, to: tube, label: "아니오"}
    - {from: feed, to: home, label: "예"}
diagram_notes:
  - "생후 6주 미만이거나 기저질환이 있으면 산소 기준을 92 % 로 올린다 [[predict-2025: 표 1 권고 12b]]."
  - "12주 미만, 미숙아, 심장 · 폐질환, 면역결핍은 나빠지기 쉽다. 지금 괜찮아 보여도 평가하고 입원을 정할 때 꼭 따진다 [[aap-2014: p.e1474]]."
pitfalls:
  - contrast: "쌕쌕거리니 무엇이든 분무해 본다 — 살부타몰, 고장성 식염수"
    point: "살부타몰(salbutamol, albuterol)은 경과를 바꾸지 못하고 빈맥과 떨림이 생길 수 있다. 한 번 써 보고 정하라는 옛 권고도 없어졌다 [[aap-2014: p.e1480]]. 고장성 식염수도 일상적으로 쓰지 않는다 [[predict-2025: 표 1 권고 10]]."
    covers: ["kmle-2026-1369:A", "kmle-2026-1659:A", "kmle-2026-1916:A", "kmle-2026-1916:E"]
  - contrast: "크룹에 듣는 약을 세기관지염에 준다 — 덱사메타손, 에피네프린"
    point: "크룹은 성문 아래 부기라 두 약이 듣는다. 세기관지염에서는 스테로이드가 입원을 줄이지 못했고 [[aap-2014: p.e1483]] 에피네프린도 권하지 않는다 [[aap-2014: p.e1481]]. 들숨 천명과 개 짖는 기침이 없으면 크룹이 아니다."
    covers: ["kmle-2026-1369:B", "kmle-2026-1369:C", "kmle-2026-1659:B", "kmle-2026-1659:E", "kmle-2026-1916:B", "kmle-2026-2110:A"]
  - contrast: "수포음과 X선 음영이 있으니 폐렴? — 항생제"
    point: "점액이 막아 생긴 작은 무기폐는 세기관지염에 흔하고 경화와 헷갈린다 [[aap-2014: p.e1486]]. 미열에 양쪽이 고르고 엽성 경화가 없으면 항생제를 쓰지 않는다. 중이염이나 세균성 폐렴이 겹쳤을 때만 쓴다."
    covers: ["kmle-2026-1369:D", "kmle-2026-1659:C", "kmle-2026-1916:D", "kmle-2026-2110:B"]
  - contrast: "처음인가, 양쪽인가 — 천식과 이물"
    point: "천식은 쌕쌕거림이 되풀이되고 아토피나 가족력이 있을 때 생각한다 [[kdca-bronchiolitis: 합병증]]. 이물은 사레든 뒤 갑자기 시작해 한쪽만 이상하다 [[karisik-2023: 본문]]. 처음이고 양쪽이 같으면 둘 다 멀어진다."
    covers: ["kmle-2026-2110:C", "kmle-2026-2110:D"]
exam_points:
  kmle: "산소포화도와 수유량을 먼저 읽는다. 94 % 에 평소의 70 % 를 먹으면 코 흡인과 수분, 89 % 에 절반만 먹으면 산소와 수액이다."
  usmle: "First wheeze under 2 years after a cold → supportive care only (hydration, oxygen if SpO2 < 90 %). No albuterol, steroids, epinephrine, antibiotics, or routine chest X-ray."
sources:
  - id: aap-2014
    org: "American Academy of Pediatrics"
    title: "Clinical Practice Guideline: The Diagnosis, Management, and Prevention of Bronchiolitis"
    kind: guideline
    year: 2014
    citation: "Ralston SL, et al. Pediatrics 2014;134(5):e1474–e1502"
    doi: "10.1542/peds.2014-2742"
    pmid: "25349312"
    checked_at: 2026-12-22
    checked: "전문 대조(1–23개월 대상) — p.e1474 권고 목록과 위험 인자, p.e1476 정의, p.e1479 증상, p.e1480 살부타몰(시험 투여 삭제), p.e1481 에피네프린, p.e1482 고장성 식염수, p.e1483–1484 스테로이드와 산소 90 %, p.e1486 무기폐 · 흡인 · 항생제, p.e1487 수분. 2026-12-22 PubMed 검색에서 이를 대신하는 새 판은 찾지 못함"
    verified: text
  - id: predict-2025
    org: "PREDICT (호주 · 뉴질랜드)"
    title: "Australasian Bronchiolitis Guideline: 2025 Update"
    kind: guideline
    year: 2025
    citation: "Borland ML, et al. J Paediatr Child Health 2025;61(8):1197–1215"
    doi: "10.1111/jpc.70144"
    pmid: "40685806"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12397848/"
    checked_at: 2026-12-22
    checked: "표 1의 권고 전체와 바뀐 점 표 대조(12개월 미만 대상) — 산소 90 % · 92 %, 고유량, 흡인, 수분, 귀가 기준, 살부타몰 · 에피네프린 · 스테로이드 · 항생제 하지 않음, 중환자실 예외, 니르세비맙"
    verified: text
  - id: bids-2015
    org: "The Lancet"
    title: "Oxygen saturation targets in infants with bronchiolitis (BIDS): a double-blind, randomised, equivalence trial"
    kind: trial
    year: 2015
    citation: "Cunningham S, et al. Lancet 2015;386(9998):1041–1048"
    doi: "10.1016/S0140-6736(15)00163-4"
    pmid: "26382998"
    checked_at: 2026-12-22
    checked: "초록 대조 — 생후 6주–12개월 입원 영아 615명, 산소 기준 90 % 와 94 % 에서 기침이 낫는 데 모두 15일(중앙값)"
    verified: abstract
  - id: kdca-bronchiolitis
    org: "질병관리청 (KDCA)"
    title: "국가건강정보포털 — 세기관지염"
    kind: other
    year: 2026
    citation: "질병관리청 국가건강정보포털 「세기관지염」, 2026-05-20 갱신"
    url: "https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=6736"
    checked_at: 2026-12-22
    checked: "누리집 본문 전체 대조 — 일반인용 안내다. X선 소견, 입원이 필요한 경우, 심하면 기관지확장제를 써 보고 효과 없으면 중단, 스테로이드는 필요할 때, 무호흡, 천식을 의심할 병력, 니르세비맙. 산소포화도 수치는 없음. 국내 학회의 세기관지염 진료지침은 찾지 못함"
    verified: text
  - id: kdca-pneumonia
    org: "질병관리청 (KDCA)"
    title: "국가건강정보포털 — 폐렴(소아)"
    kind: other
    year: 2026
    citation: "질병관리청 국가건강정보포털 「폐렴(소아)」, 2026-10-23 갱신"
    url: "https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=5474"
    checked_at: 2026-12-22
    checked: "누리집의 증상 · 진단 문단 대조 — 세균폐렴 기준의 38.3 ℃ 이상 고열과 가슴 X선 침윤"
    verified: text
  - id: cps-2026
    org: "Canadian Paediatric Society"
    title: "Acute management of croup in the emergency department"
    kind: guideline
    year: 2026
    citation: "Ortiz-Alvarez O; CPS Acute Care Committee. Practice point. 2017-05-24 게시, 2026-03-06 갱신"
    doi: "10.1093/pch/pxx019"
    pmid: "29532807"
    url: "https://cps.ca/en/documents/position/acute-management-of-croup"
    checked_at: 2026-12-22
    checked: "크룹의 소견과 치료(표의 크룹 칸)만 이 자료로 대조"
    verified: text
  - id: karisik-2023
    org: "Acta Clinica Croatica"
    title: "Foreign body aspiration and ingestion in children"
    kind: review
    year: 2023
    citation: "Karišik M. Acta Clin Croat 2023;62(Suppl 1):105–112"
    doi: "10.20471/acc.2023.62.s1.13"
    pmid: "38746610"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11090237/"
    checked_at: 2026-12-22
    checked: "본문의 증상 · X선 · 내시경 문단 대조 — 한쪽 쌕쌕거림과 줄어든 호흡음, 기관지 이물의 25 % 는 X선 정상, 의심만 되어도 기관지내시경"
    verified: text
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 204 (Common Viral Respiratory Infections) · Chapter 298 (Asthma)"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 204장 p.1532–1533 · 298장 p.2216, 2224"
    checked_at: 2026-12-22
    checked: "204장 p.1532 세기관지염은 날숨, 크룹은 들숨이 어렵다는 구분, p.1533 RSV 첫 감염의 쌕쌕거림, 298장 p.2216 천식은 되풀이되는 쌕쌕거림 · p.2224 살부타몰. 영아 세기관지염의 치료 기준은 해리슨에 없다"
    verified: text
checks:
  - q: "5개월 아이의 세기관지염, 산소포화도 94 %, 평소의 70 % 를 먹고 기저귀도 잘 젖는다. 치료는?"
    a: "콧속 분비물을 빨아내고 조금씩 자주 먹인다."
    d: ["살부타몰을 네 시간마다 분무한다.", "프레드니솔론을 닷새 동안 먹인다.", "저유량 산소를 주고 입원시킨다."]
  - q: "세기관지염 아이의 X선에 작은 무기폐가 보인다. 무슨 뜻인가?"
    a: "점액이 작은 기도를 막은 것이라 항생제가 필요 없다."
    d: ["세균성 폐렴이 겹쳤으니 항생제를 시작한다.", "이물이 걸린 것이니 기관지내시경을 한다.", "천식의 첫 발작이니 스테로이드를 쓴다."]
  - q: "숨소리만으로 크룹과 세기관지염을 가르는 법은?"
    a: "크룹은 들숨에 높은 천명, 세기관지염은 날숨에 쌕쌕거림."
    d: ["크룹은 한쪽만, 세기관지염은 양쪽에서 들린다.", "크룹은 수포음, 세기관지염은 가슴막 마찰음이다.", "크룹은 날숨에, 세기관지염은 들숨에 들린다."]
variants:
  - id: v1
    context: "같은 세기관지염, 산소포화도는 괜찮은데 먹지 못하는 아이"
    stem: "생후 4개월 여자아이가 나흘 전부터 콧물이 나고 이틀 전부터 쌕쌕거려 왔다. 쌕쌕거린 것은 처음이다. 어제부터 젖을 물면 숨이 차서 금방 떼고, 오늘 먹은 양은 평소의 4분의 1이다. 기저귀는 12시간 동안 한 번 젖었다. 만삭으로 태어났고 앓던 병은 없다. 혈압 84/50 mmHg, 맥박 164회/분, 호흡 68회/분, 체온 37.6℃, 산소포화도 95 % 이다. 입술이 말랐고 갈비뼈 아래가 들어가며, 양쪽 폐에서 수포음과 날숨 쌕쌕거림이 들린다. 가장 적절한 처치는?"
    choices: ["A. 저유량 산소 투여", "B. 살부타몰 분무", "C. 비위관으로 수분 보충", "D. 정맥 세프트리악손 투여", "E. 해열제 처방 뒤 귀가"]
    answer: "C"
    explanation: "산소포화도 95 % 는 산소가 필요 없는 값이다. 문제는 수분이다. 평소의 4분의 1만 먹고 소변이 줄었으며 호흡이 분당 68회라 입으로 먹이면 흡인 위험도 크다. 입으로 수분을 유지하지 못하면 비위관이나 정맥으로 채운다 [[aap-2014: p.e1487]]. 중등증이면 비위관을 먼저 고려한다 [[predict-2025: 표 1 권고 20]]. 살부타몰과 항생제는 경과를 바꾸지 않는다."
    kind: application
  - id: v2
    context: "콧물과 쌕쌕거림은 같지만 시작과 좌우가 다른 아이"
    stem: "16개월 남자아이가 어제 저녁부터 쌕쌕거려 왔다. 일주일 전부터 맑은 콧물이 조금 있었다. 어제 형 옆에서 땅콩 과자를 먹다가 한참 기침을 했고 그 뒤로 숨소리가 거칠다. 쌕쌕거린 것은 처음이다. 혈압 92/56 mmHg, 맥박 132회/분, 호흡 38회/분, 체온 36.9℃, 산소포화도 95 % 이다. 목소리는 맑고 오른쪽 가슴에서만 날숨 쌕쌕거림이 들리며 호흡음이 작다. 흉부 X선은 정상이다. 다음으로 할 일은?"
    choices: ["A. 기관지내시경", "B. 살부타몰 분무 후 재평가", "C. 코 흡인과 수분 보충", "D. 덱사메타손 경구 투여", "E. 아목시실린 경구 투여"]
    answer: "A"
    explanation: "먹다가 갑자기 시작했고 한쪽만 쌕쌕거리며 호흡음이 작다. 기관지 이물이다. 이물은 대개 X선에 비치지 않아 기관지에 걸려도 4분의 1은 X선이 정상이다. 의심만 되어도 기관지내시경을 한다 [[karisik-2023: 본문]]. 세기관지염이라면 콧물 2–3일 뒤 양쪽에서 같은 소리가 난다. 콧물이 있다는 것만으로 보존 치료를 고르면 이물을 놓친다."
    kind: application
figures_none: "진찰로 진단하고 흉부 X선은 일상적으로 찍지 않는다 — 산소포화도와 수유량이 치료를 정하며 영상은 이 목표의 결론이 아니다"
---

## 판단 — 진단보다 두 숫자가 치료를 정한다
- 진단은 병력과 진찰로 끝난다. X선, 혈액검사, 바이러스 검사는 일상적으로 하지 않는다 [[aap-2014: p.e1474]] [[predict-2025: 표 1 권고 3–5]].
- 그다음은 산소포화도와 수유량이다. 둘은 따로 본다. 포화도가 괜찮아도 못 먹으면 입원하고, 잘 먹어도 포화도가 낮으면 산소를 준다.
- 쌕쌕거림의 크기는 심한 정도와 맞지 않는다. 거의 막히면 오히려 들리지 않는다 [[kdca-bronchiolitis: 진단]].

## 기전 — 근육이 아니라 부기와 점액이 막는다
호흡기세포융합바이러스(RSV)가 가장 흔한 원인이다 [[aap-2014: p.e1476]] [[harrison-22: 204장 p.1533]]. 작은 기도의 상피가 붓고 죽어 떨어지며 점액이 늘어난다 [[aap-2014: p.e1476]]. 좁아진 기도는 숨을 내쉴 때 더 막혀 날숨에 쌕쌕거리고 공기가 갇힌다. 완전히 막힌 곳은 쪼그라들어 작은 무기폐가 된다. 평활근 수축이 주된 원인이 아니라서 살부타몰이 잘 듣지 않는다. 코가 막히고 숨이 가쁘면 젖을 빨지 못해 탈수가 온다.

## 가르는 소견 — 크룹, 폐렴, 천식, 이물
- 소리가 들숨에 나면 대체로 목 쪽, 날숨에 나면 작은 기도 쪽 병이다 [[harrison-22: 204장 p.1532]]. 크룹의 치료는 「크룹 — 조용할 때의 천명이 치료를 정한다」에서 본다.
- X선은 갑자기 나빠지거나 세기관지염답지 않을 때 찍는다 [[predict-2025: 표 1 권고 3]].

## 선택 — 무엇을 보고 무엇을 채우나
- 산소포화도는 잠들거나 먹을 때 잠깐 떨어질 수 있다. 건강한 영아도 그렇다 [[aap-2014: p.e1484]]. 「이어지는」 값을 본다.
- 산소가 필요 없는 아이에게 연속 감시를 걸면 입원만 길어질 수 있다 [[aap-2014: p.e1484]].
- 정맥 수액은 등장성으로 준다. 항이뇨호르몬이 늘 수 있어 저장성 수액은 저나트륨혈증을 부른다 [[aap-2014: p.e1487]].

## 권고와 예외
- 흉부 물리치료는 하지 않는다 [[aap-2014: p.e1485]]. 깊은 흡인도 일상적으로 하지 않는다 [[predict-2025: 표 1 권고 16]].
- 중환자실 치료가 필요할 만큼 심하면 스테로이드와 에피네프린을 함께 쓰는 것을 고려할 수 있다 [[predict-2025: 표 1 권고 11c]].
- 예방: 니르세비맙(nirsevimab)은 첫 RSV 유행기(10–3월)의 영아에게 한 번 근육주사하는 항체다 [[kdca-bronchiolitis: 예방]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 산소 시작 기준 90 % 대 92 %** — 시험 기준: 90 % 미만이 이어질 때 [[aap-2014: p.e1483]] [[predict-2025: 표 1 권고 12b]] / 다른 기준: 생후 6주 미만이거나 기저질환이 있으면 92 % 미만 [[predict-2025: 표 1 권고 12b]] / 왜 다른가: 90 % 와 94 % 를 견준 시험은 결과가 같았지만 생후 6주 이상만 넣었다 [[bids-2015: 초록]] / 시험에서는: KMLE · USMLE 89 % 면 산소, 94 % 면 산소 없이 본다.
- **Z2 충돌 · 심하면 기관지확장제를 한 번 써 보나** — 시험 기준: 쓰지 않는다. 시험 투여도 뺐다 [[aap-2014: p.e1480]] / 다른 기준: 국내 일반인 안내는 심하면 분무해 보고 효과가 없으면 끊으라고 적는다 [[kdca-bronchiolitis: 치료]] / 왜 다른가: 미국도 2006년판까지는 써 볼 수 있다고 했다. 효과를 객관적으로 잴 방법이 없어 뺐다 [[aap-2014: p.e1480]] / 시험에서는: KMLE · USMLE 첫 쌕쌕거림이면 살부타몰은 오답이다.
- **Z3 맥락 · 코 흡인** — 시험 기준: 콧물이 많은 아이의 보존 치료로 고른다 / 다른 기준: 모두에게 하지는 않고, 분비물 때문에 숨쉬기나 먹기가 힘들 때 얕게 한다 [[predict-2025: 표 1 권고 16]] / 왜 다른가: 권고할 만한 자료가 모자란다. 깊은 흡인은 입원이 길어진 것과 관련됐다 [[aap-2014: p.e1486]] / 시험에서는: KMLE 는 「코 흡인과 수분 보충」, USMLE 는 supportive care 가 답이다.
