---
id: cn.rheum.antiphospholipid-syndrome.diagnosis-criteria
type: concept
topic: Rheumatology
see_also: [Hematology, Obstetrics]
date: 2026-09-23
updated: 2026-12-11
version: 3
outline: h357            # 기본틀 슬롯(content/outline/subjects.yaml)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "항인지질항체증후군 — 혈전·임신 이환에 지속 항체"
objective: "동·정맥 혈전 또는 임신 이환과 12주 간격 두 번 양성인 항인지질항체로 항인지질항체증후군을 진단한다(파종혈관내응고·유전 혈전성향과 감별)"
objective_kind: 진단
condition: 항인지질항체증후군(APS)
exams: [kmle, usmle]
summary:
  - "결론: 임상 기준(동·정맥 혈전 또는 임신 이환) 하나 + 항인지질항체 12주 간격 두 번 양성 = 항인지질항체증후군."
  - "시험 단서: 젊은 나이 혈전·반복 유산 + 혼합해도 교정 안 되는 aPTT 연장 = APS(antiphospholipid syndrome)."
  - "왜: aPTT 연장은 루푸스항응고인자의 시험관 효과일 뿐 — 몸 안에서는 항체가 내피에 붙어 응고를 시작한다."
  - "12주 간격은 감염 등으로 잠깐 나오는 항체를 거르려는 것 — 한 번 양성이나 임상 기준 없는 양성은 APS 가 아니다."
  - "첫 혈전 뒤 비타민K 길항제 평생. 위험은 IgG·2~3개 동시 양성·고역가·지속 양성일수록 크다."
pitfalls:
  - contrast: "혈전 + aPTT 연장 = 파종혈관내응고(DIC)?"
    point: "DIC 는 패혈증·외상·산과 합병증 같은 급성 중증 질환 위에서 응고인자와 혈소판이 소모돼 출혈과 혈전이 함께 오는 급성 상태다. APS 는 수년에 걸친 반복 혈전·유산 병력과 항인지질항체의 지속 양성이 특징이고, aPTT 연장은 루푸스항응고인자의 시험관 효과다."
    exception: "APS 도 혈소판감소(약 30%)를 보일 수 있고, 여러 장기에 동시에 혈전이 생기는 파국 APS(CAPS)는 급성 중증 질환처럼 보인다 [[harrison-21: 357장 p.2749–2750]]."
    cites: ["harrison-21: 357장 p.2749–2750"]
    covers: ["kmle-2026-0080:C"]
  - contrast: "유전 혈전성향(단백C 결핍·제5인자 라이덴)과의 구별"
    point: "유전 혈전성향은 주로 정맥 혈전이며 aPTT 를 늘리지 않는다. 동맥 혈전(젊은 나이 뇌졸중)·반복 유산·aPTT 연장·항인지질항체 지속 양성이 함께 있으면 APS 다. APS 진단은 다른 혈전성향 원인을 배제한 뒤에 내린다 [[harrison-21: 357장 p.2750]]."
    cites: ["harrison-21: 357장 p.2750"]
  - contrast: "항체 한 번 양성 = APS?"
    point: "항인지질항체는 일반 인구 1~5% 에서 나오고 SLE 의 약 1/3 이 가지지만 그중 5~10% 만 APS 가 된다. 임상 기준이 없거나 12주 뒤 재검에서 사라지면 APS 가 아니다 [[harrison-21: 357장 p.2749–2750]]."
    cites: ["harrison-21: 357장 p.2749–2750"]
criteria:
  - id: aps-classification-harrison
    name: 진단 기준(Harrison 21판 서술)
    kind: 진단 기준
    population: "혈전 또는 임신 이환이 있는 환자"
    statement: "임상 기준 1개 이상(혈관 혈전; 임신 이환 — 10주 이후 원인 불명 태아 사망, 34주 전 조산, 10주 전 연속 3회 이상 유산) + 검사 기준 1개 이상(LA·aCL·항β2GPI 중등도~고역가, 12주 간격 2회)"
    exceptions: "다른 혈전성향 원인이 없을 때만. 2023 ACR/EULAR 분류 기준은 대조하지 못했다(시험 쟁점 Z1)"
    source: harrison-21
    locator: "357장 p.2750 DIAGNOSIS AND DIFFERENTIAL DIAGNOSIS"
    basis: current
    exams: [kmle, usmle]
tables:
  - id: aps-vs-dic
    title: "혈전과 응고검사 이상 — APS 와 DIC"
    role: differential
    span: column
    section: "가르는 소견 — 지속성·경과·응고검사"
    columns: ["항목", "APS", "DIC"]
    rows:
      - ["경과", "만성·반복(혈전·유산 병력)", "급성, 중증 기저 질환 위"]
      - ["출혈", "드묾", "혈전과 함께 흔함"]
      - ["응고검사", "aPTT 연장(혼합해도 교정 안 됨)", "PT·aPTT 연장, 피브리노겐 저하, D-이합체 상승"]
      - ["항인지질항체", "12주 간격 2회 양성", "진단에 쓰지 않음"]
    note: "APS 쪽 harrison-21: 357장 p.2749–2750. DIC 쪽 서술은 이 장의 범위 밖(해리슨 116장 등) — 대조하지 않았다"
checks:
  - q: "루푸스항응고인자가 있는 환자에서 aPTT 가 길어지는데도 출혈이 아니라 혈전이 생기는 이유는?"
    a: "aPTT 연장은 인지질 의존 시험관 반응을 방해한 결과일 뿐이고, 몸 안에서는 항체가 내피에 붙어 응고를 시작시킨다."
  - q: "APS 검사 기준에서 12주 간격 재검이 필요한 이유는?"
    a: "감염 등으로 일시적으로 생기는 항체를 거르고 지속 양성만 인정하기 위해서다."
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 357: Antiphospholipid Syndrome"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 357장 p.2749–2750"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 문서) — p.2749 정의(후천 혈전성향, 1차/2차, CAPS), 항체(aCL·항β2GPI·LA — LA 는 aPTT 연장·정상혈장으로 교정 안 됨, 시험관 현상이며 생체에서는 혈전), 역학(일반인 1–5%, SLE 1/3 보유·5–10% 발병), 병인(내피 결합 → 혈관 내 응고); p.2750 임상 표(DVT 39%, 뇌졸중 20%, 혈소판감소 30%), 진단 기준(임상 1+검사 1, 12주 간격 2회, 다른 혈전성향 배제), 위험 프로필, 첫 혈전 뒤 VKA 평생(문서가 이 문장 중간에서 끝나 목표 INR 은 확인하지 못함)"
    verified: text
  - id: barbhaiya-2023
    org: "American College of Rheumatology / EULAR"
    title: "The 2023 ACR/EULAR Antiphospholipid Syndrome Classification Criteria"
    kind: guideline
    year: 2023
    citation: "Barbhaiya M, Zuily S, Naden R, et al. Arthritis Rheumatol 2023;75(10):1687–1702"
    doi: "10.1002/art.42624"
    pmid: "37635643"   # 2026-09-25 PubMed esearch 로 DOI 확인·제목 일치
    checked_at: 2026-12-11
    checked: "초록 대조(PubMed 37635643, 2026-12-11) — 진입 기준: 항인지질항체 관련 임상 기준 3년 안에 항인지질항체 양성 1회 이상; 임상 6영역(정맥 혈전 · 동맥 혈전 · 미세혈관 · 산과 · 심장판막 · 혈액)과 검사 2영역(루푸스 항응고인자 · 고상 ELISA aCL/aβ2GPI)의 가중 점수(항목당 1–7점), 임상 · 검사 각각 3점 이상이면 분류; 검증에서 특이도 99 % 대 86 %(2006 Sapporo), 민감도 84 % 대 99 %"
    verified: abstract
variants:
  - id: v1
    of: kmle-2026-0080
    flip: true
    changed: "반복 유산·혈전 병력과 12주 간격 항체 양성을 없애고, 패혈증 쇼크 위에서 급성으로 생긴 출혈(채혈 부위·잇몸)·혈소판감소·피브리노겐 저하·D-이합체 상승·PT 연장을 더함 → 급성 소모성 응고병증이므로 답이 항인지질항체증후군에서 파종혈관내응고로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 패혈증 위의 급성 응고병증"
    stem: "58세 남성이 담관염으로 인한 패혈쇼크로 중환자실에 입원한 지 이틀째에 채혈 부위와 잇몸에서 피가 멎지 않고 발가락 끝이 검푸르게 변했다. 과거 혈전이나 출혈 병력은 없다. 혈소판 38,000/μL(입원 때 190,000/μL), PT INR 2.1, aPTT 52초, 피브리노겐 85 mg/dL, D-이합체는 크게 높고 말초혈액 도말에서 분열적혈구가 보인다. 가장 가능성이 높은 진단은?"
    choices: ["A. 항인지질항체증후군", "B. 파종혈관내응고", "C. 혈전혈소판감소자반증", "D. 단백C 결핍", "E. 헤파린유발 혈소판감소증"]
    answer: "B"
    explanation: "패혈증이라는 급성 중증 기저 질환 위에서 출혈과 말단 혈전이 함께 오고, 혈소판감소·PT 와 aPTT 연장·피브리노겐 저하·D-이합체 상승이 있으면 응고인자와 혈소판이 소모되는 파종혈관내응고다. 원래 문항은 반복 유산·동정맥 혈전의 만성 병력과 12주 간격 두 번 양성인 항인지질항체가 있어 APS 였다 — 그 지속성과 병력이 이 환자에게는 없다 [[harrison-21: 357장 p.2750]]."
    kind: application
  - id: v2
    of: kmle-2026-0080
    flip: false
    changed: "나이(27세)·내원 경위(일과성 팔 힘 빠짐·구음장애, 즉 TIA)·제시 순서를 바꾸고 폐색전증 병력으로 정맥 혈전을 표현했지만, 동·정맥 혈전 + 반복 유산 + aPTT 연장 + 12주 간격 두 번 양성인 항인지질항체는 그대로 → 답은 여전히 항인지질항체증후군"
    context: "겉모습만 바꾸고 답은 같은 변형 — 일과성 허혈발작으로 온 젊은 여성"
    stem: "27세 여성이 30분간 오른팔에 힘이 빠지고 말이 어눌했다가 저절로 좋아져 왔다. 2년 전 폐색전증으로 6개월간 항응고치료를 받았고, 임신 8주 전후 자연유산을 세 번 연속 겪었다. 다리에 그물 모양의 보랏빛 반점이 있다. 혈소판 112,000/μL, aPTT 는 연장되어 있으며 정상 혈장을 섞어도 교정되지 않는다. 12주 간격으로 두 번 측정한 루푸스항응고인자와 항β2당단백I 항체가 모두 양성이다. 가장 가능성이 높은 진단은?"
    choices: ["A. 제5인자라이덴 변이", "B. 파종혈관내응고", "C. 항인지질항체증후군", "D. 혈전혈소판감소자반증", "E. 단백S 결핍"]
    answer: "C"
    explanation: "환자와 제시 순서는 달라도 결정 단서 — 동맥 혈전(55세 미만의 일과성 허혈발작)과 정맥 혈전(폐색전증), 10주 전 연속 3회 유산, 혼합 교정되지 않는 aPTT 연장, 12주 간격 두 번 양성인 항인지질항체 — 가 같으므로 항인지질항체증후군이다 [[harrison-21: 357장 p.2750]]. 그물울혈반과 혈소판감소도 APS 에서 흔하다. 유전 혈전성향은 aPTT 를 늘리지 않고 주로 정맥 혈전이며, DIC 는 급성 중증 질환 위의 소모성 응고병증이다."
    kind: application
diagram:
  title: "항인지질항체증후군 — 임상 기준에서 지속 항체까지"
  nodes:
    - {id: start, kind: start, text: "젊은 나이 혈전 또는 반복 임신 이환"}
    - {id: acute, kind: decision, text: "급성 중증 질환 위 출혈·혈전 동시?"}
    - {id: dic, kind: alert, text: "DIC 쪽 — 소모성 응고병증(표)"}
    - {id: clin, kind: decision, text: "임상 기준(혈전·임신 이환)이 있나?"}
    - {id: noclin, kind: end, text: "항체만 양성 — APS 아님"}
    - {id: lab, kind: decision, text: "LA·aCL·항β2GPI 중 하나 양성?"}
    - {id: labdo, kind: info, text: "LA(혼합 검사)·aCL·항β2GPI 측정"}
    - {id: other, kind: alert, text: "다른 혈전성향 원인을 찾는다"}
    - {id: repeat, kind: decision, text: "12주 뒤 재검에서도 양성?"}
    - {id: transient, kind: end, text: "일시 항체 — APS 아님"}
    - {id: aps, kind: end, text: "항인지질항체증후군 → 첫 혈전 뒤 VKA 평생"}
  edges:
    - {from: start, to: acute}
    - {from: acute, to: dic, label: "예"}
    - {from: acute, to: clin, label: "아니오"}
    - {from: clin, to: lab, label: "있음"}
    - {from: clin, to: noclin, label: "없음"}
    - {from: lab, to: repeat, label: "양성"}
    - {from: lab, to: other, label: "모두 음성"}
    - {from: lab, to: labdo, label: "미시행"}
    - {from: labdo, to: repeat, label: "양성이면"}
    - {from: labdo, to: other, label: "음성이면"}
    - {from: repeat, to: aps, label: "예"}
    - {from: repeat, to: transient, label: "아니오"}
diagram_notes:
  - "임신 이환 = 10주 이후 정상 태아의 원인 불명 사망, 34주 전 조산, 10주 전 연속 3회 이상 자연유산 [[harrison-21: 357장 p.2750]]."
  - "검사 기준은 중등도~고역가여야 하고, 진단은 다른 유전·후천 혈전성향 원인이 없을 때만 내린다 [[harrison-21: 357장 p.2750]]."
  - "APS 도 혈소판감소(약 30%)가 있고, 여러 장기에 동시에 혈전이 생기는 파국 APS(CAPS)는 급성 중증 질환처럼 보인다 [[harrison-21: 357장 p.2749–2750]]."
figures_none: 임상·항체 기준으로 진단 — 영상 소견이 없다
---

## 판단 — 무엇이 APS 를 진단하나
- 진단은 **임상 기준 하나 이상 + 검사 기준 하나 이상**을, 다른 혈전성향 원인이 없을 때 함께 만족하는 것이다 [[harrison-21: 357장 p.2750]].
- 핵심은 **지속성**이다. 항인지질항체는 일반 인구 1~5%, SLE 의 약 1/3 에서 나오지만 SLE 중 APS 가 되는 것은 5~10% 다 [[harrison-21: 357장 p.2749]] — 12주 간격 두 번 양성이어야 하고, 임상 기준 없는 양성은 APS 가 아니다.
- aPTT 가 늘어 있어도 출혈 질환으로 읽지 않는다 — 혈전과 반복 유산 병력이 함께 있으면 APS 를 먼저 떠올린다.

## 기전 — 시험관의 항응고, 몸 안의 혈전
**항인지질항체증후군(antiphospholipid syndrome, APS)** 은 자가항체가 매개하는 후천 혈전성향으로, 주로 여성에서 단독(1차) 또는 SLE 등에 동반(2차)된다. 세 곳 이상의 장기에 동시에 빠르게 혈전이 생기는 형태를 파국 APS(CAPS)라 한다 [[harrison-21: 357장 p.2749]].
주요 자가항체는 세포막의 음전하 인지질(카디오리핀·포스파티딜세린)과 그에 붙는 혈장 단백 — β2당단백I(β2GPI)·프로트롬빈 — 을 겨눈다. 감염·산화 스트레스·수술 같은 자극이 내피세포 자멸사를 늘려 인지질이 드러나고, 여기에 붙은 β2GPI 가 새 항원이 된다. 항체가 손상된 내피에 붙으면 혈관 안에서 응고가 시작되고, 보체·호중구 활성화가 혈전과 산과 합병증에 관여한다 [[harrison-21: 357장 p.2749–2750]].
- **aPTT 연장의 역설**: 루푸스항응고인자는 β2GPI·프로트롬빈을 인식해 시험관의 인지질 의존 트롬빈 생성을 방해하므로 aPTT·희석 러셀 독사 독 시간이 늘고 정상 혈장을 섞어도 교정되지 않는다. 시험관 현상이며 몸 안에서는 혈전을 부른다 [[harrison-21: 357장 p.2749]].
- **정맥 혈전**: 하지 심부정맥혈전(39%)·폐색전(14%), 하대정맥(버드-키아리)·뇌정맥.
- **동맥 혈전**: 뇌가 가장 흔하다 — 뇌졸중(20%)·일과성 허혈발작(11%)·편두통·인지 저하. 심근경색·사지 괴저도.
- **임신 이환**: 태반 경색으로 반복 유산·자궁내 성장지연·전자간증·조산.
- **그 밖**: 그물울혈반(livedo reticularis, 24%), 혈소판감소(30%), 쿰스 양성 용혈빈혈(10%), 리브만-색스 판막 증식, 매독 VDRL 위양성 [[harrison-21: 357장 p.2749–2750]].

## 가르는 소견 — 지속성·경과·응고검사
55세 미만의 혈전·뇌혈관 사고, 또는 그물울혈반·혈소판감소를 동반한 임신 이환이면 항인지질항체를 잰다 [[harrison-21: 357장 p.2750]].
1. **루푸스항응고인자(LA)** — aPTT·카올린 응고 시간·희석 러셀 독사 독 시간, 혼합 검사.
2. **항카디오리핀항체(aCL)** · **항β2GPI 항체** — ELISA, 중등도~고역가.
3. **12주 간격 재검** — 지속성 확인. 한 번 양성으로 진단하지 않는다.

다른 유전·후천 혈전성향, 쿰스 양성 용혈빈혈, 혈소판감소의 원인을 배제한다 [[harrison-21: 357장 p.2750]]. 유전 혈전성향(단백C·S 결핍, 제5인자 라이덴)은 주로 정맥 혈전이고 aPTT 를 늘리지 않는다. 혈전혈소판감소자반증(TTP)은 미세혈관병용혈·심한 혈소판감소·신경 증상이 중심이다. DIC 와의 차이는 표에 둔다.

## 선택 — 첫 혈전 뒤 치료
첫 혈전 사건 뒤 비타민K 길항제를 평생 쓴다 [[harrison-21: 357장 p.2750]]. 위험은 IgG, 2~3개 동시 양성, 고역가, 지속 양성일수록 높다 [[harrison-21: 357장 p.2750]]. (목표 INR·동맥 혈전에서의 강도·임신 중 헤파린 전환은 읽은 해리슨 문서가 이 문장 중간에서 끝나 대조하지 못했다.)

## 권고와 예외
고전적 항체가 음성이어도 APS 가 강하게 의심되면 항포스파티딜세린/프로트롬빈 항체가 도움이 될 수 있다(혈청음성 APS).

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 새 근거 · 2023 ACR/EULAR 분류 기준** — 시험 기준: 임상 기준 1개 + 검사 기준 1개(12주 간격 2회)의 이분법 [[harrison-21: 357장 p.2750]] / 다른 기준: 2023 ACR/EULAR 분류 기준은 진입 기준(임상 기준 3년 안 항인지질항체 양성 1회 이상) 뒤 임상 6영역·검사 2영역의 가중 점수를 더해 임상·검사 각각 3점 이상이면 분류한다 [[barbhaiya-2023: 초록]] / 왜 다른가: 해리슨 21판(2022) 이후 발표된 분류(연구용) 기준이다 / 시험에서는: KMLE · USMLE 모두 「혈전 또는 임신 이환 + 12주 간격 두 번 양성인 항인지질항체」로 답한다.
