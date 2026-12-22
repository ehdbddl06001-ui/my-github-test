---
id: cn.obgyn.third-trimester-bleeding.abruption-diagnosis
type: concept
topic: Obstetrics & Gynecology
see_also: [cn.obgyn.late-pregnancy-bleeding.previa-vs-abruption]
date: 2026-12-23
updated: 2026-12-23
version: 1
outline: ob.bleeding   # 산부인과 「임신 중 출혈 — 전치태반·태반조기박리·유산」 — 해리슨이 다루지 않는 자리
roots: [cn.path.dic.thrombin-consumption]
confidence: medium
review_status: unreviewed
note_form: 2
title: "태반조기박리 — 아프고 단단한 자궁이 진단이다"
objective: "임신 후반기 출혈에서 자궁의 통증 · 긴장과 수축 양상으로 태반조기박리를 진단하고, 전치혈관 · 전치태반 · 자궁파열과 가른다"
objective_kind: 진단
condition: 태반조기박리(placental abruption)의 임상 진단
exams: [kmle, usmle]
summary:
  - "결론: 임신 후반기에 갑자기 아프고 단단한 자궁과 잦은 수축, 출혈이 오면 태반조기박리(placental abruption)로 진단한다."
  - "시험 단서: 고혈압 · 흡연 · 외상 + 판자 같은 자궁 · 압통 + 검붉은 피 + 태아심박 이상, 섬유소원 · 혈소판 감소."
  - "왜: 태반 뒤 출혈이 만든 트롬빈이 자궁을 수축시킨다 — 전치혈관은 태아 혈관이 터질 뿐 자궁은 부드럽다."
  - "피가 적어도 가볍지 않다 — 태반 뒤에 고인 은닉 박리(concealed abruption)일 수 있다."
pitfalls:
  - contrast: "전치혈관 vs 태반조기박리 — 둘 다 출혈과 태아심박 이상"
    point: "전치혈관(vasa previa)은 양막이 터질 때 태아 혈관이 찢어져 통증 없이 피가 나고 태아심박이 곧바로 나빠진다 [[?oyelese-2023]] [[?msd-bleeding]]. 태반조기박리는 자궁이 아프고 단단하며 산모 쪽 응고 이상이 따라온다."
    exception: "분만 전 초음파에서 태반과 탯줄 부착이 모두 정상이면 전치혈관을 배제할 수 있다 [[?msd-bleeding]]."
    covers: ["kmle-2026-2211:B"]
  - contrast: "자궁파열 vs 태반조기박리 — 둘 다 심한 통증"
    point: "자궁파열은 제왕절개 같은 자궁 수술 흉터가 바탕이다. 수축이 멎거나 내려왔던 태아 머리가 다시 올라가면 파열 쪽이다 [[?msd-rupture]]."
    exception: "수축이 멎는 고전적 징후는 없을 때가 많고, 태아심박 이상이 더 믿을 만한 첫 징후다 [[?aafp-2002]]."
  - contrast: "출혈이 적으면 박리가 아니다?"
    point: "출혈이 거의 없는 은닉 박리도 있다. 질 출혈량은 박리의 임상 결과와 맞지 않는다 [[brandt-2023: Diagnosis]] [[brandt-2023: Clinical management of abruption]]."
  - contrast: "초음파가 정상이면 박리가 아니다?"
    point: "박리는 임상 진단이다. 한 연구에서 초음파 민감도는 57 %였다 [[brandt-2023: Diagnosis]]. 초음파는 전치태반을 배제하는 데 먼저 쓴다."
tables:
  - id: four
    section: "가르는 소견 — 자궁, 피, 태아"
    title: "임신 후반기 출혈 — 네 질환"
    role: differential
    span: full
    columns: ["질환", "통증 · 자궁", "출혈", "바탕 · 단서"]
    rows:
      - ["태반조기박리", "아픔 · 단단함 · 압통, 잦은 수축 [[brandt-2023: Diagnosis]] [[?msd-bleeding]]", "검붉은 피, 적거나 없을 수도 있음", "고혈압 · 전자간증 · 이전 박리 · 흡연 · 외상 [[brandt-2023: Epidemiology]]"]
      - ["전치태반", "통증 없음 [[sahu-2024: Hemorrhage]]", "선홍색", "태반이 속구멍을 덮음, 이전 제왕절개"]
      - ["전치혈관", "통증 없음, 자궁은 부드러움", "양막 파열과 함께, 태아의 피 [[?oyelese-2023]]", "태아심박 서맥 · 사인파형 [[?oyelese-2023]]"]
      - ["자궁파열", "갑작스럽고 심한 통증, 수축이 멎기도 함 [[?msd-rupture]]", "양은 다양함", "자궁 수술 흉터, 태아 머리가 다시 올라감 [[?msd-rupture]]"]
diagram:
  title: "임신 후반기 출혈 — 자궁의 통증과 긴장으로 진단"
  nodes:
    - {id: start, kind: start, text: "임신 후반기 출혈 또는 복통"}
    - {id: plac, kind: decision, text: "태반이 속구멍을 덮나?"}
    - {id: us, kind: info, text: "내진 전에 초음파로 태반 위치 확인"}
    - {id: previa, kind: end, text: "전치태반"}
    - {id: pain, kind: decision, text: "자궁이 아프고 단단한가?"}
    - {id: scar, kind: decision, text: "흉터 + 수축 소실·머리 상승?"}
    - {id: rupt, kind: alert, text: "자궁파열 의심"}
    - {id: abr, kind: alert, text: "태반조기박리 — 응고 검사 함께"}
    - {id: rom, kind: decision, text: "양막 파열 직후 태아심박 급락?"}
    - {id: vasa, kind: alert, text: "전치혈관 의심"}
    - {id: other, kind: end, text: "이슬·자궁경부 병변 등 다른 원인"}
  edges:
    - {from: start, to: plac}
    - {from: plac, to: previa, label: "예"}
    - {from: plac, to: pain, label: "아니오"}
    - {from: plac, to: us, label: "모름"}
    - {from: us, to: previa, label: "덮음"}
    - {from: us, to: pain, label: "안 덮음"}
    - {from: pain, to: scar, label: "예"}
    - {from: pain, to: rom, label: "아니오"}
    - {from: scar, to: rupt, label: "예"}
    - {from: scar, to: abr, label: "아니오"}
    - {from: rom, to: vasa, label: "예"}
    - {from: rom, to: other, label: "아니오"}
diagram_notes:
  - "자궁이 아프지 않아도 수축이 유난히 잦거나 태아심박이 이상하면 박리를 배제하지 않는다 [[brandt-2023: Diagnosis]]."
  - "산모나 태아가 불안정하면 그림을 끝까지 따라가지 않고 안정화와 분만 준비를 먼저 한다."
checks:
  - q: "태반조기박리와 전치혈관을 가르는 자궁 소견은?"
    a: "박리에서는 자궁이 아프고 단단하다."
    d: ["박리에서는 자궁이 부드럽고 통증이 없다.", "전치혈관에서는 자궁이 판자처럼 단단하다.", "두 병 모두 자궁 수축이 완전히 멎는다."]
  - q: "박리 의심 산모에서 섬유소원과 혈소판이 낮다. 무엇을 뜻하나?"
    a: "소모성 응고병증이 시작되었다."
    d: ["임신으로 혈액이 묽어졌을 뿐이다.", "철결핍으로 조혈이 줄었다.", "태아의 피가 산모에게 섞였다."]
  - q: "전치혈관에서 나오는 피는 누구의 피인가?"
    a: "태아의 피라서 적은 양에도 태아가 위험하다."
    d: ["산모의 피라서 산모 쇼크가 먼저 온다.", "태반 뒤에 고였던 산모의 오래된 피다.", "자궁 흉터에서 나온 산모의 피다."]
variants:
  - id: v1
    of: kmle-2026-2211
    flip: true
    changed: "통증 있는 판자 같은 자궁 · 자궁 바닥의 태반 → 통증 없는 선홍색 출혈 · 부드러운 자궁 · 속구멍을 덮은 태반 ⇒ 태반조기박리에서 전치태반으로"
    context: "같은 34주, 통증 없는 선홍색 출혈"
    stem: "35세 여자(임신 3회, 출산 2회)가 임신 34주에 자다가 속옷이 젖을 만큼 질출혈이 있어 왔다. 피는 선홍색이고 배는 아프지 않다. 첫째와 둘째를 제왕절개로 낳았다. 혈압 118/74 mmHg, 맥박 92회/분, 호흡 18회/분, 체온 36.6 ℃. 자궁은 부드럽고 누르면 아프지 않으며 수축이 없다. 태아 심박동은 분당 140회로 변이도가 정상이다. 초음파에서 태반이 자궁경부 속구멍을 덮고 있다. 진단은?"
    choices: ["A. 태반조기박리", "B. 자궁파열", "C. 전치혈관", "D. 조기진통", "E. 전치태반"]
    answer: "E"
    explanation: "통증이 없고 자궁이 부드러우며 태반이 속구멍을 덮으므로 전치태반이다. 원래 문항은 자궁이 판자처럼 단단하고 아팠고 태반이 자궁 바닥에 있었다. 자궁 수술력이 있어도 통증과 태아심박 이상이 없어 자궁파열은 맞지 않는다."
    kind: application
  - id: v2
    of: kmle-2026-2211
    flip: false
    changed: "고혈압 · 흡연 · 34주 → 교통사고 뒤 37주, 출혈은 거의 없고 태아심박 변이 소실 — 아프고 단단한 자궁과 잦은 수축은 그대로 ⇒ 답도 그대로"
    context: "교통사고 뒤 출혈이 거의 없는 임신부"
    stem: "27세 초임부가 임신 37주에 교통사고로 배를 부딪친 뒤 2시간 만에 왔다. 배가 점점 심하게 아프다. 질에서는 피가 묻어나는 정도다. 혈압 102/64 mmHg, 맥박 118회/분, 호흡 24회/분, 체온 36.7 ℃. 자궁이 단단하게 굳어 있고 누르면 몹시 아파하며, 수축이 1분 간격으로 짧게 이어진다. 태아 심박동의 변이도가 거의 없다. 초음파에서 태반은 자궁 앞쪽 위에 있고 뚜렷한 혈종은 보이지 않는다. 혈소판 98,000/μL, 섬유소원 170 mg/dL. 진단은?"
    choices: ["A. 태반조기박리", "B. 전치태반", "C. 자궁파열", "D. 전치혈관", "E. 정상 진통"]
    answer: "A"
    explanation: "출혈이 적고 초음파에 혈종이 없어도 아프고 단단한 자궁, 잦은 수축, 태아심박 이상, 응고 이상이 박리를 가리킨다. 피가 태반 뒤에 고인 은닉 박리로 설명된다 [[brandt-2023: Diagnosis]]. 자궁 수술력이 없고 수축이 이어져 자궁파열은 덜 맞고, 태반 위치가 전치태반을 배제한다."
    kind: application
  - id: v3
    of: kmle-2026-2211
    flip: true
    changed: "단단하고 아픈 자궁 · 응고 이상 → 양막 파열과 동시에 시작한 통증 없는 출혈 · 부드러운 자궁 · 태아 서맥 ⇒ 전치혈관으로"
    context: "양막이 터지는 순간 시작된 출혈"
    stem: "31세 임신 38주 임신부가 진통으로 입원해 있다. 양막이 저절로 터지면서 양수와 함께 선홍색 피가 흘러나왔고, 1분도 안 되어 태아 심박동이 분당 145회에서 70회로 떨어졌다. 혈압 120/76 mmHg, 맥박 84회/분, 호흡 18회/분, 체온 36.8 ℃. 수축 사이에 자궁은 부드럽고 누르면 아프지 않다. 태반은 자궁 뒤쪽 위에 있다. 자궁 수술을 받은 적은 없다. 혈소판과 섬유소원은 정상이다. 진단은?"
    choices: ["A. 자궁파열", "B. 태반조기박리", "C. 전치태반", "D. 전치혈관", "E. 이슬"]
    answer: "D"
    explanation: "양막 파열과 동시에 통증 없는 출혈이 시작되고 태아심박이 곧바로 떨어졌다. 속구멍 근처를 지나던 태아 혈관이 찢어진 전치혈관의 모양이다. 박리라면 자궁이 아프고 단단하며, 산모의 활력징후와 응고 검사가 흔들린다. 태아의 피라서 적은 양에도 위급하다."
    kind: application
sources:
  - id: brandt-2023
    org: "Brandt JS, Ananth CV (종설)"
    title: "Placental abruption at near-term and term gestations: pathophysiology, epidemiology, diagnosis, and management"
    kind: review
    year: 2023
    citation: "Am J Obstet Gynecol 2023;228(5S):S1313-S1329"
    doi: "10.1016/j.ajog.2022.06.059"
    pmid: "37164498"
    url: "https://doi.org/10.1016/j.ajog.2022.06.059"
    checked_at: 2026-11-20
    checked: "같은 슬롯의 정리본 cn.obgyn.late-pregnancy-bleeding.previa-vs-abruption 이 2026-11-20 에 PMC10176440 전문을 읽고 남긴 대조 기록에서 옮김(이번 실행에서는 PMC 가 막혀 다시 열지 못했다) — 임상 진단, 질 출혈과 복통, 잦은 수축, 초음파 민감도 57 %, 은닉 박리, 출혈량과 중증도 불일치, 위험인자, 트롬빈의 수축 유발과 소모성 응고장애"
    verified: text
  - id: sahu-2024
    org: "Sahu SA, Shrivastava D (종설)"
    title: "Maternal and Perinatal Outcomes in Placenta Previa: A Comprehensive Review of Evidence"
    kind: review
    year: 2024
    citation: "Cureus 2024;16(5):e59737"
    doi: "10.7759/cureus.59737"
    pmid: "38841031"
    url: "https://doi.org/10.7759/cureus.59737"
    checked_at: 2026-11-20
    checked: "위와 같은 정리본의 2026-11-20 PMC 전문 대조 기록에서 옮김 — Hemorrhage 절의 통증 없는 출혈"
    verified: text
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 121장 Coagulation Disorders p.933–934"
    checked_at: 2026-12-23
    checked: "본문 대조(드라이브 문서 H22_121) — p.933 태반조기박리는 파종혈관내응고의 산과 원인, p.934 임신부는 별도의 점수 도구를 쓴다. 박리의 진단 소견은 해리슨에 없다"
    verified: text
  - id: oyelese-2023
    org: "Oyelese Y 외 (종설)"
    title: "Vasa Previa"
    kind: review
    year: 2023
    citation: "Obstet Gynecol 2023 (PMC10424826)"
    pmid: "37590981"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10424826/"
    checked_at: 2026-12-23
    checked: "웹 검색 결과에 나온 발췌로만 확인(PMC 원문은 이 컨테이너에서 막힘) — 양막 파열 때의 출혈과 태아심박 변화(서맥 · 후기 감속 · 사인파형). 저자 표기는 서지 원문과 대조하지 못했다"
    verified: citation
  - id: msd-bleeding
    org: "MSD Manual Professional Edition"
    title: "Vaginal Bleeding During Late Pregnancy"
    kind: other
    year: 2026
    citation: "MSD Manual Professional Edition, Vaginal Bleeding During Late Pregnancy"
    url: "https://www.merckmanuals.com/professional/gynecology-and-obstetrics/symptoms-during-pregnancy/vaginal-bleeding-during-late-pregnancy"
    checked_at: 2026-12-23
    checked: "웹 검색 결과 발췌로만 확인 — 긴장되고 압통 있는 자궁은 박리, 갑작스러운 통증 없는 선홍색 출혈은 전치태반 · 전치혈관, 태반과 탯줄 부착이 정상이면 전치혈관 배제, 박리는 주로 임상 진단"
    verified: citation
  - id: msd-rupture
    org: "MSD Manual Professional Edition"
    title: "Uterine Rupture"
    kind: other
    year: 2026
    citation: "MSD Manual Professional Edition, Uterine Rupture"
    url: "https://www.msdmanuals.com/professional/gynecology-and-obstetrics/abnormalities-and-complications-of-labor-and-delivery/uterine-rupture"
    checked_at: 2026-12-23
    checked: "웹 검색 결과 발췌로만 확인 — 태아 서맥 · 변이성 감속, 저혈량, 태아 하강도 소실, 심하거나 지속적인 복통"
    verified: citation
  - id: aafp-2002
    org: "American Family Physician"
    title: "Uterine Rupture: What Family Physicians Need to Know"
    kind: review
    year: 2002
    citation: "Am Fam Physician 2002 Sep 1 (p.823)"
    url: "https://www.aafp.org/pubs/afp/issues/2002/0901/p823.html"
    checked_at: 2026-12-23
    checked: "웹 검색 결과 발췌로만 확인 — 찢는 통증 · 출혈 · 수축 소실은 믿기 어렵고 흔히 없으며, 태아 곤란이 가장 믿을 만한 징후"
    verified: citation
figures_none: "발문의 진찰 소견으로 진단하는 목표 — 박리의 초음파 소견은 민감도가 낮아 시험 단서가 아니다"
---

## 판단 — 왜 자궁을 만져 보는 것이 진단인가
- 임신 후반기 출혈에서 네 병은 모두 피와 태아심박 이상으로 올 수 있다. 가장 먼저 갈리는 것은 자궁이다 — 아프고 단단한가, 부드러운가.
- 통증성 출혈이면 박리와 파열이 남는다. 자궁 수술 흉터와 멎은 수축은 파열 쪽, 오히려 잦아진 수축은 박리 쪽이다.
- 통증 없는 출혈이면 태반 위치와 양막 파열 시점을 본다. 태반이 속구멍을 덮으면 전치태반, 양막이 터지는 순간 태아심박이 무너지면 전치혈관이다.

## 기전 — 태반 뒤의 피가 자궁을 굳힌다
탈락막 혈관이 터져 태반 뒤에 피가 고인다. 여기서 만들어진 트롬빈이 자궁근을 수축시켜 자궁이 단단해지고 짧은 수축이 잇따른다 [[brandt-2023: Pathophysiology]]. 떨어진 면만큼 산소를 못 받아 태아심박이 나빠진다. 트롬빈이 산모 혈액으로 넘치면 혈소판과 섬유소원이 소모된다 — 태반조기박리는 파종혈관내응고의 대표적인 산과 원인이다 [[harrison-22: 121장 p.933]].

## 가르는 소견 — 자궁, 피, 태아
- 검붉은 피는 태반 뒤에 머물다 나온 피이고, 선홍색은 갓 나온 피다. 색만으로 진단하지 않는다. 박리의 피도 선홍색일 수 있다 [[?msd-bleeding]].
- 섬유소원은 임신 말기 참고치로 읽는다. 문항 자료의 임신 말기 참고치가 300~600 mg/dL 이므로 160 mg/dL 은 뚜렷하게 낮은 값이다.
- 일반 파종혈관내응고 점수표를 임신부에게 그대로 쓰지 않는다 [[harrison-22: 121장 p.934]].

## 권고와 예외
- 진단이 서면 초음파 혈종을 기다리지 않고 산모 안정화와 분만 판단으로 넘어간다. 주수별 처치는 함께 볼 정리본 「임신 후반기 출혈」에 있다.
- 전치혈관과 자궁파열의 서술은 원문을 열지 못했다. 원문 대조가 남은 항목이다.
