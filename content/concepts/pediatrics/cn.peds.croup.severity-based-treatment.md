---
id: cn.peds.croup.severity-based-treatment
type: concept
topic: Pediatrics
date: 2026-12-22
updated: 2026-12-29
version: 1
outline: peds.respiratory       # 소아 호흡기 — 해리슨이 자세히 다루지 않는 자리(37 · 162 · 204장의 해당 문단만 대조)
roots_none: "조용할 때의 천명과 함몰로 치료 세기를 고르는 목표다 — 상기도 저항이나 교감신경 작용제를 다루는 기초 정리본이 아직 없다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "크룹 — 조용할 때의 천명이 치료를 정한다"
objective: "크룹 소아에서 조용할 때의 천명 · 흉벽 함몰 · 의식 · 피부색으로 중증도를 나눠 덱사메타손만 줄지, 분무 에피네프린을 더하고 관찰할지, 기도를 확보할지 고른다"
objective_kind: 치료
condition: 크룹(크루프, croup, laryngotracheobronchitis)
exams: [kmle, usmle]
summary:
  - "결론: 크룹은 모두 덱사메타손 한 번. 조용할 때도 천명이 들리면 분무 에피네프린을 더하고 2–4시간 본다."
  - "시험 단서: 콧물 · 미열 뒤 밤에 개 짖는 기침(barking cough), 쉰 목소리, 들숨 천명(inspiratory stridor)."
  - "왜: 에피네프린은 10–30분에 듣고 2시간이면 풀린다. 덱사메타손은 2–3시간 뒤부터 듣는다."
  - "침 흘림, 삼킴 곤란, 중독 모습이 있으면 크룹이 아니라 후두개염이나 세균성 기관염을 먼저 생각한다."
  - "쓰지 않는 약: 항생제, 살부타몰. 가습 공기도 효과를 보인 근거가 없다."
criteria:
  - id: dexamethasone-dose
    name: 덱사메타손 용량
    kind: 치료 권고
    population: "크룹으로 응급실에 온 소아(경증부터 중증까지)"
    statement: "0.6 mg/kg 을 한 번 먹인다 [[cps-2026: 본문]]. 미국 종설은 최대 12 mg 으로 둔다 [[cooke-2026: 초록]]"
    exceptions: "0.15 mg/kg 도 비슷하다는 시험이 있다 — 시험 쟁점 Z2"
    source: cps-2026
    basis: current
    exams: [kmle, usmle]
  - id: epinephrine-dose
    name: 분무 에피네프린 용량
    kind: 치료 권고
    population: "조용할 때도 천명이 들리는 크룹"
    statement: "L-에피네프린 1 mg/mL 5 mL, 또는 라세미 에피네프린 0.5 mL. 나이와 체중에 상관없이 같은 양이다 [[cps-2026: 본문]]"
    source: cps-2026
    basis: current
    exams: [kmle, usmle]
  - id: epinephrine-observation
    name: 에피네프린 뒤 관찰 시간
    kind: 추적 기준
    population: "분무 에피네프린으로 좋아진 크룹"
    statement: "2–4시간. 그동안 조용할 때의 천명이 돌아오지 않으면 귀가한다 [[cps-2026: 본문]]"
    exceptions: "병원마다 2시간 미만부터 4시간 초과까지 다르다 — 시험 쟁점 Z3"
    source: cps-2026
    basis: current
    exams: [kmle, usmle]
tables:
  - id: severity
    title: "크룹 — 조용할 때 보이는 것과 할 일"
    role: severity
    span: full
    section: "선택 — 중증도마다 하는 일"
    columns: ["볼 것", "경증", "중등증", "중증", "호흡부전 임박"]
    rows:
      - ["**조용할 때 천명**", "없거나 아주 약하다", "**쉽게 들린다**", "들숨에 뚜렷하고 때로 날숨에도 들린다", "들리지만 오히려 작아질 수 있다"]
      - ["흉벽 함몰", "없거나 가볍다", "눈에 보인다", "심하다", "지쳐서 줄어 보일 수 있다"]
      - ["개 짖는 기침", "가끔", "잦다", "잦다", "지쳐서 두드러지지 않는다"]
      - ["의식과 보챔", "정상", "정상이거나 조금 보챈다", "심하게 보채거나 처진다", "**처지고 의식이 흐리다**"]
      - ["청색증", "없다", "없다", "없다", "**산소를 떼면 보인다**"]
      - ["할 일", "덱사메타손 한 번 먹이고 귀가", "덱사메타손과 분무 에피네프린, 2–4시간 관찰", "같은 두 약. 반응이 나쁘면 다시 분무하고 중환자실에 알린다", "산소와 두 약을 주면서 마취과 · 중환자실과 기도 확보"]
    note: "소견과 용량은 캐나다소아과학회 표 2 · 그림 1 · 본문 [[cps-2026: 표 2, 그림 1]]. 중등증에 에피네프린을 바로 더하는 것은 같은 문서의 본문과 미국 종설을 따랐다 [[cooke-2026: 초록]] — 시험 쟁점 Z1."
  - id: stridor-differential
    title: "들숨 천명이 들리는 아이 — 네 병을 가르는 표"
    role: differential
    span: full
    section: "가르는 소견 — 후두개염, 세균성 기관염, 이물"
    columns: ["항목", "크룹", "후두개염", "세균성 기관염", "기도 이물"]
    rows:
      - ["시작", "콧물 · 미열이 먼저, 밤에 심해진다", "갑자기 고열이 난다", "크룹 증상이 길어지며 열이 난다", "먹거나 놀다가 갑자기 사레든다"]
      - ["기침과 목소리", "**개 짖는 기침**, 쉰 목소리", "**개 짖는 기침이 없다**", "크룹처럼 들릴 수 있다", "크룹 같은 기침, 쉰 목소리도 난다"]
      - ["겉모습", "침을 삼키고 물을 마신다", "**침을 흘리고** 앞으로 기대앉는다. 중독 모습", "**고열과 중독 모습**", "멀쩡하던 아이가 갑자기 숨차다"]
      - ["숨소리", "들숨 천명, 양쪽이 같다", "들숨 천명", "들숨 천명", "들숨과 날숨 천명, 또는 한쪽만 작은 호흡음"]
      - ["분무 에피네프린", "좋아진다", "이것으로 버티지 않는다", "**잘 듣지 않는다**", "막힌 것은 그대로다"]
      - ["먼저 할 일", "덱사메타손, 필요하면 에피네프린", "목 안을 건드리지 않고 기도부터. 그다음 세프트리악손", "항생제와 입원", "기관지내시경으로 꺼낸다"]
    note: "크룹 · 후두개염 · 세균성 기관염 · 이물의 소견 [[cps-2026: 표 1]]. 후두개염 [[harrison-22: 37장 p.259]] [[harrison-22: 162장 p.1262–1263]]. 세균 감염에 항생제 · 입원 [[kdca-croup: 치료]]. 이물 [[karisik-2023: 본문]]."
diagram:
  title: "크룹이 의심되는 아이 — 귀가, 분무, 기도 확보"
  nodes:
    - {id: start, kind: start, text: "콧물 뒤 개 짖는 기침 · 들숨 천명"}
    - {id: tox, kind: decision, text: "침 흘림이나 중독 모습이 있나?"}
    - {id: other, kind: alert, text: "후두개염 · 세균성 기관염 — 기도와 항생제"}
    - {id: calm, kind: info, text: "품에 안겨 조용해진 뒤 다시 듣는다"}
    - {id: fail, kind: decision, text: "처지거나 청색증이 있나?"}
    - {id: airway, kind: alert, text: "산소 · 두 약, 바로 기도 확보"}
    - {id: rest, kind: decision, text: "조용할 때도 천명이 들리나?"}
    - {id: home, kind: end, text: "덱사메타손 한 번 → 귀가"}
    - {id: neb, kind: step, text: "덱사메타손 + 분무 에피네프린"}
    - {id: back, kind: decision, text: "2–4시간 안에 천명이 돌아오나?"}
    - {id: admit, kind: end, text: "다시 분무하고 입원"}
    - {id: home2, kind: end, text: "다시 올 신호를 알려 주고 귀가"}
  edges:
    - {from: start, to: tox}
    - {from: tox, to: other, label: "예"}
    - {from: tox, to: calm, label: "아니오"}
    - {from: calm, to: fail}
    - {from: fail, to: airway, label: "예"}
    - {from: fail, to: rest, label: "아니오"}
    - {from: rest, to: home, label: "아니오"}
    - {from: rest, to: neb, label: "예"}
    - {from: neb, to: back}
    - {from: back, to: admit, label: "예"}
    - {from: back, to: home2, label: "아니오"}
diagram_notes:
  - "먹다가 갑자기 사레들었거나 한쪽 호흡음만 작으면 이 도식을 떠나 이물을 찾는다 [[karisik-2023: 본문]]."
  - "천명이 작아졌는데 아이가 처지면 좋아진 것이 아니라 지친 것이다 [[cps-2026: 표 2]]."
pitfalls:
  - contrast: "덱사메타손만 주고 귀가 vs 분무 에피네프린까지"
    point: "울 때만 천명이 나면 덱사메타손 한 번으로 보낸다. 조용할 때도 천명과 함몰이 있으면 약이 듣기까지 2–3시간을 기다릴 수 없어 분무를 더한다 [[cps-2026: 본문]]. 의식이 맑고 산소포화도가 95–96 % 라는 것은 귀가의 근거가 아니다."
    covers: ["kmle-2026-1753:B", "kmle-2026-1981:A", "kmle-2026-1152:A", "usmle-2026-0181:A"]
  - contrast: "천명과 함몰이 있으니 후두개염? — 항생제와 기관삽관"
    point: "후두개염은 침을 흘리고 개 짖는 기침이 없다. 세균성 기관염은 고열과 중독 모습에 분무도 잘 듣지 않는다 [[cps-2026: 표 1]]. 침을 삼키고 의식이 맑으며 분홍빛이면 삽관도 항생제도 이르다."
    covers: ["kmle-2026-1753:D", "kmle-2026-1981:D", "kmle-2026-1152:C", "kmle-2026-1152:D", "usmle-2026-0181:C", "usmle-2026-0181:E"]
  - contrast: "숨소리가 거치니 살부타몰(salbutamol, albuterol)?"
    point: "살부타몰은 기관지 평활근을 푼다. 크룹은 성문 아래 점막이 부은 병이라 들을 곳이 없다 [[cps-2026: 본문]]. 날숨 쌕쌕거림이 아니라 들숨 천명인지 먼저 확인한다."
    covers: ["kmle-2026-1753:E", "kmle-2026-1981:C", "kmle-2026-1152:E", "usmle-2026-0181:B"]
  - contrast: "가습 공기로 지켜보면 된다?"
    point: "크룹에 가습 공기를 쓸 근거는 없고 가습 텐트는 권하지 않는다 [[cps-2026: 본문]]. 국내 일반인 안내에는 가벼울 때 가습이 남아 있지만 [[kdca-croup: 치료]], 덱사메타손을 대신하지는 못한다."
    covers: ["kmle-2026-1753:A", "kmle-2026-1981:E", "kmle-2026-1152:E"]
exam_points:
  kmle: "「엄마 품에 조용히 안겨 있을 때도 들숨 천명과 함몰」이면 덱사메타손과 분무 에피네프린. 침을 삼킨다는 문장은 후두개염을 지우라는 신호다."
  usmle: "Stridor at rest → oral dexamethasone plus nebulized (racemic) epinephrine, then observe 2–4 hours. Stridor only with crying → dexamethasone and discharge."
sources:
  - id: cps-2026
    org: "Canadian Paediatric Society"
    title: "Acute management of croup in the emergency department"
    kind: guideline
    year: 2026
    citation: "Ortiz-Alvarez O; CPS Acute Care Committee. Practice point. 2017-05-24 게시, 2026-03-06 갱신(초판 Paediatr Child Health 2017;22(3):166–173)"
    doi: "10.1093/pch/pxx019"
    pmid: "29532807"
    url: "https://cps.ca/en/documents/position/acute-management-of-croup"
    checked_at: 2026-12-22
    checked: "누리집의 2026년 갱신판 본문 전체와 표 1(감별) · 표 2(중증도) · 그림 1(처치 순서) 대조 — 0.6 mg/kg, 2–3시간 뒤 호전 · 24–48시간 지속, L-에피네프린 5 mL 또는 라세미 0.5 mL, 10–30분에 듣고 2시간 뒤 소실, 2–4시간 관찰, 가습 · 항생제 · 살부타몰. 그림 1은 중등증에 덱사메타손만 먼저 준다(본문과 다름)"
    verified: text
  - id: cooke-2026
    org: "American Family Physician"
    title: "Croup: Rapid Evidence Review"
    kind: review
    year: 2026
    citation: "Cooke, Conway, Griffin. Am Fam Physician 2026;113(3):254–258"
    pmid: "41839076"
    checked_at: 2026-12-22
    checked: "초록 대조 — 덱사메타손 0.6 mg/kg(최대 12 mg) 한 번, 중등증 · 중증은 분무 에피네프린과 스테로이드, X선과 혈액검사는 대개 필요 없음"
    verified: abstract
  - id: aregbesola-2023
    org: "Cochrane Database of Systematic Reviews"
    title: "Glucocorticoids for croup in children"
    kind: review
    year: 2023
    citation: "Aregbesola A, et al. Cochrane Database Syst Rev 2023;1:CD001955"
    doi: "10.1002/14651858.CD001955.pub5"
    pmid: "36626194"
    checked_at: 2026-12-22
    checked: "초록과 쉬운 요약 대조 — 시험 45개 5,888명, 2시간부터 호전, 0.15 대 0.6 mg/kg 재방문 RR 0.91(0.71–1.17), 24시간 점수는 0.6 이 나음, 0.15 도 비슷할 수 있으나 시험이 더 필요"
    verified: abstract
  - id: bjornson-2013
    org: "Cochrane Database of Systematic Reviews"
    title: "Nebulized epinephrine for croup in children"
    kind: review
    year: 2013
    citation: "Bjornson C, et al. Cochrane Database Syst Rev 2013;(10):CD006619"
    doi: "10.1002/14651858.CD006619.pub3"
    pmid: "24114291"
    checked_at: 2026-12-22
    checked: "초록 대조 — 30분 뒤 점수 호전(SMD −0.94), 2시간과 6시간에는 차이 없음"
    verified: abstract
  - id: khalid-2026
    org: "Frontiers in Pediatrics"
    title: "Low-dose (0.15 mg/kg) versus high-dose (0.6 mg/kg) dexamethasone for pediatric croup: a meta-analysis with trial sequential analysis of RCTs"
    kind: review
    year: 2026
    citation: "Khalid A, et al. Front Pediatr 2026;14:1925971"
    doi: "10.3389/fped.2026.1925971"
    pmid: "42698708"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13541718/"
    checked_at: 2026-12-22
    checked: "초록과 고찰 대조 — 무작위 시험 5개 1,058명, 입원 · 재방문 · 추가 에피네프린 차이 없음, 필요한 표본 수에 못 미쳐 결론 보류, 중증에 넓히지 말 것"
    verified: text
  - id: bergmann-2023
    org: "Hospital Pediatrics"
    title: "Variation in Organizational Clinical Practice Guidelines for Croup"
    kind: other
    year: 2023
    citation: "Bergmann KR, et al. Hosp Pediatr 2023;13(9):e241–e245"
    doi: "10.1542/hpeds.2023-007221"
    pmid: "37545472"
    checked_at: 2026-12-22
    checked: "초록 대조 — 미국 소아병원 지침 20개: 관찰 2시간 미만 14개 · 2–4시간 3개 · 4시간 초과 2개, 안정 시 천명에 에피네프린 13개, 입원 전 2회 분무 14개"
    verified: abstract
  - id: smith-2018
    org: "Clinical Pediatrics"
    title: "Failure of Outpatient Management With Different Observation Times After Racemic Epinephrine for Croup"
    kind: other
    year: 2018
    citation: "Smith N, et al. Clin Pediatr (Phila) 2018;57(6):706–710"
    doi: "10.1177/0009922817737075"
    pmid: "29034735"
    checked_at: 2026-12-22
    checked: "초록 대조 — 후향 연구, 2.1–3시간 관찰군 실패 16.7 % 대 3.1–4시간 관찰군 7.1 %"
    verified: abstract
  - id: kdca-croup
    org: "질병관리청 (KDCA)"
    title: "국가건강정보포털 — 크루프"
    kind: other
    year: 2026
    citation: "질병관리청 국가건강정보포털 「크루프」, 2026-05-18 갱신"
    url: "https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=5727"
    checked_at: 2026-12-22
    checked: "누리집 본문 전체 대조 — 일반인용 안내다. 안정 시 심한 협착음과 힘든 호흡에 에피네프린 분무, 경증에도 경구 스테로이드가 입원을 줄임, 가벼우면 가습, 입원이 필요한 경우, 목 X선의 첨탑 모양. 국내 학회의 크룹 진료지침은 찾지 못함"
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
    checked: "본문의 증상 · 위치별 소견 · 내시경 문단 대조"
    verified: text
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 37 (Sore Throat, Epiglottitis, Laryngitis) · Chapter 162 (Haemophilus) · Chapter 204 (Common Viral Respiratory Infections)"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 37장 p.259 · 162장 p.1262–1263 · 204장 p.1532, 1534"
    checked_at: 2026-12-22
    checked: "37장 p.259 후두개염(앞으로 기댐 · 침 흘림 · 후두 자극 금지 · 수술실 진찰 · 엄지 징후)과 크룹의 개 짖는 기침, 162장 p.1262–1263 Hib 후두개염(2–7세, 기도 유지, 세프트리악손), 204장 p.1532 크룹의 정의, p.1534 파라인플루엔자. 크룹의 중증도와 치료는 해리슨에 없다"
    verified: text
checks:
  - q: "엄마 품에 조용히 안겨 있을 때도 들숨 천명과 흉벽 함몰이 있는 크룹 아이의 첫 치료는?"
    a: "덱사메타손과 분무 에피네프린을 함께 준다."
    d: ["덱사메타손만 먹이고 바로 귀가시킨다.", "살부타몰을 분무하고 산소를 준다.", "세프트리악손을 주고 기관삽관을 한다."]
  - q: "분무 에피네프린으로 천명이 사라진 아이를 바로 보내지 않는 까닭은?"
    a: "약효가 2시간쯤이면 사라져 천명이 돌아올 수 있어서."
    d: ["약효가 나타나는 데 서너 시간이 걸려서.", "덱사메타손과 함께 쓰면 저혈당이 와서.", "하루 안에 세균 감염이 흔히 겹쳐서."]
  - q: "크룹처럼 시작했는데 고열과 중독 모습이 생기고 에피네프린에도 낫지 않는다. 의심할 병은?"
    a: "세균성 기관염."
    d: ["연축 크룹.", "세기관지염.", "후두연화증."]
variants:
  - id: v1
    context: "같은 개 짖는 기침, 달래면 천명이 사라지는 아이"
    stem: "3세 여자아이가 새벽에 컹컹거리는 기침을 해서 왔다. 이틀 전부터 콧물이 나고 목소리가 조금 쉬었다. 진찰실에 들어와 울 때는 들숨에 높은 소리가 나지만, 어머니가 안아 달래자 들리지 않고 가슴도 들어가지 않는다. 주스 한 컵을 마셨고 침을 흘리지 않는다. 혈압 96/58 mmHg, 맥박 118회/분, 호흡 26회/분, 체온 37.7℃, 산소포화도 98 % 이다. 가장 적절한 처치는?"
    choices: ["A. 에피네프린 분무 뒤 4시간 관찰", "B. 가습 텐트에서 하룻밤 관찰", "C. 목 X선을 찍고 결과에 따라 결정", "D. 덱사메타손을 한 번 먹이고 귀가", "E. 아목시실린을 처방하고 귀가"]
    answer: "D"
    explanation: "울 때만 천명이 나고 조용하면 천명도 함몰도 없으니 경증 크룹이다. 덱사메타손 0.6 mg/kg 을 한 번 먹이고 더 관찰하지 않고 보내도 된다 [[cps-2026: 그림 1]]. 에피네프린은 조용할 때도 천명이 들릴 때 더한다. 가습은 근거가 없고, 진단이 뚜렷하면 X선은 필요 없다. 바이러스 병이라 항생제도 쓰지 않는다."
    kind: application
  - id: v2
    context: "크룹으로 보이지만 에피네프린이 듣지 않는 아이 — 침은 삼킨다"
    stem: "5세 남자아이가 숨쉬기 힘들어해서 왔다. 나흘 전부터 콧물과 개 짖는 기침이 있어 어제 덱사메타손을 먹었는데, 오늘 아침부터 열이 오르고 늘어졌다. 예방접종은 모두 마쳤다. 혈압 94/56 mmHg, 맥박 152회/분, 호흡 44회/분, 체온 39.8℃, 산소포화도 93 % 이다. 얼굴이 창백하고 아파 보인다. 똑바로 누워 있고 침을 삼킨다. 들숨 천명과 흉벽 함몰이 있으며, 에피네프린을 두 번 분무했으나 달라지지 않았다. 가장 가능성이 높은 진단은?"
    choices: ["A. 바이러스 크룹", "B. 세균성 기관염", "C. 급성 후두개염", "D. 기도 이물", "E. 세기관지염"]
    answer: "B"
    explanation: "크룹 증상이 이어지던 아이에게 고열과 중독 모습이 새로 생기고 분무 에피네프린이 듣지 않으면 세균성 기관염을 의심한다 [[cps-2026: 표 1]]. 후두개염이라면 개 짖는 기침이 없고 침을 흘리며 앞으로 기대앉는다. 이물은 먹거나 놀다가 갑자기 시작한다. 세기관지염은 들숨 천명이 아니라 날숨 쌕쌕거림이 난다. 이제는 항생제와 입원이 필요하다."
    kind: application
figures_wanted:
  - source: PMC_OA
    shows: "크룹의 목 X선 — 성문 아래가 첨탑처럼 좁아진 모습"
    query: '"croup" AND "steeple sign" AND "case report"'
    caption_terms:
      - steeple
      - croup
    modality: XR
    at: "가르는 소견 — 후두개염, 세균성 기관염, 이물"
figures_rejected:
- asset: PMC-PMC13035185_Figure1
  reason: 그림 설명이 크룹이 아니라 아나필락시스의 알레르기성 성문 아래 부종이라고 말한다 — 크룹의 라벨로 쓸 수 없다
- asset: PMC-PMC11293875_Figure1
  reason: 그림의 병은 크룹이 아니라 세균성 기관염이고(논문 제목) 흉부 X선이다 — 첨탑 모양이 크룹의 소견이라고 말하는 라벨이 아니다
- asset: PMC-PMC11254710_Figure2
  reason: 그림 설명이 크룹이 아니라 열 손상 후두개염의 첨탑 모양이라고 말한다 — 크룹의 라벨로 쓸 수 없다
---

## 판단 — 왜 「조용할 때」를 보는가
- 울면 숨이 거칠어져 가벼운 크룹에서도 천명이 난다. 그래서 품에 안겨 진정된 뒤 다시 듣는다. 겁을 주는 진찰은 호흡곤란을 키우므로 피한다 [[cps-2026: 본문]] [[kdca-croup: 치료]].
- 산소포화도와 피부색은 늦게 변한다. 청색증은 호흡부전이 임박해서야 나온다 [[cps-2026: 표 2]].
- 지친 아이는 기침도 천명도 함몰도 줄어든다. 소리가 작아졌는데 처지면 더 나빠진 것이다.

## 기전 — 성문 아래가 부어 들숨이 막힌다
파라인플루엔자 바이러스가 가장 흔한 원인이다 [[cps-2026: 본문]] [[harrison-22: 204장 p.1534]]. 염증으로 성문 아래 점막이 부어 좁아지면 숨을 들이쉴 때 높은 소리가 난다. 성대도 부어 목이 쉬고 개 짖는 기침이 나온다. 에피네프린은 작은 동맥을 조여 부기를 빨리 뺀다 [[kdca-croup: 치료]]. 스테로이드는 염증을 눌러 늦게 듣지만 24–48시간 간다 [[cps-2026: 본문]]. 그래서 두 약은 서로를 대신하지 않는다.

## 가르는 소견 — 후두개염, 세균성 기관염, 이물
- 후두개염이 의심되면 목 안을 들여다보거나 면봉을 대지 않는다. 후두 경련이 올 수 있어, 바로 기도를 확보할 수 있는 곳에서 진찰한다 [[harrison-22: 37장 p.259]].
- X선은 대개 필요 없다 [[cooke-2026: 초록]]. 찍었다면 크룹은 성문 아래가 첨탑 모양(steeple sign) [[kdca-croup: 진단]], 후두개염은 부은 후두개가 엄지 모양(thumb sign)이다 [[harrison-22: 37장 p.259]].
- 6개월 미만이거나 되풀이되고 오래가면 원래 좁은 기도가 있는지 찾는다 [[cps-2026: 본문]].

## 선택 — 중증도마다 하는 일
- 덱사메타손은 먹이는 것이 먼저다. 계속 토하거나 숨이 너무 차면 근육주사로 준다 [[cps-2026: 본문]].
- 에피네프린의 이득은 30분에 뚜렷하고 2시간에는 사라진다 [[bjornson-2013: 초록]]. 분무만 하고 스테로이드를 빼면 안 되는 까닭이다.

## 권고와 예외
- 수두를 앓거나 결핵이면 스테로이드를 쓰지 말라고 국내 안내는 적는다 [[kdca-croup: 치료]].
- 전형적인 크룹에 세균이 겹치는 일은 1,000명에 1명이 안 된다 [[cps-2026: 본문]].
- 스테로이드를 준 지 4시간이 지나도 조용할 때 천명과 함몰이 남으면 입원을 고려한다 [[cps-2026: 그림 1]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 중등증에 에피네프린을 바로 주나** — 시험 기준: 중등증부터 덱사메타손과 함께 준다 [[cps-2026: 본문]] [[cooke-2026: 초록]] / 다른 기준: 같은 캐나다 문서의 그림은 보채지 않는 중등증이면 덱사메타손만 주고 4시간까지 본 뒤 정한다 [[cps-2026: 그림 1]] / 왜 다른가: 그림은 시험이 아니라 전문가 합의로 만든 순서도다. 미국 소아병원 지침 20개 중 13개는 조용할 때 천명이 있으면 준다 [[bergmann-2023: 초록]] / 시험에서는: KMLE · USMLE 모두 조용할 때 천명과 함몰이면 분무까지 고른다.
- **Z2 충돌 · 덱사메타손 0.6 대 0.15 mg/kg** — 시험 기준: 0.6 mg/kg [[cps-2026: 본문]] / 다른 기준: 0.15 mg/kg 도 재방문이 비슷하다 [[aregbesola-2023: 초록]] [[khalid-2026: 초록]] / 왜 다른가: 시험이 적고 중증 아이가 거의 없어 같다고 못 박지 못한다. 0.3 mg/kg 도 마찬가지다 [[cps-2026: 본문]] / 시험에서는: KMLE · USMLE 용량보다 약 이름과 분무를 더할지가 답을 가른다.
- **Z3 충돌 · 분무 뒤 관찰 시간** — 시험 기준: 2–4시간 [[cps-2026: 본문]] / 다른 기준: 미국 소아병원 지침 20개 중 14개는 2시간 미만, 2개는 4시간 초과 [[bergmann-2023: 초록]]. 3시간까지만 본 아이가 4시간까지 본 아이보다 더 많이 실패했다는 후향 연구도 있다 [[smith-2018: 초록]] / 왜 다른가: 시간을 견준 무작위 시험을 찾지 못했다 / 시험에서는: KMLE · USMLE 「바로 귀가」가 오답이고 2–4시간이 답이다.
