---
id: cn.pulm.lung-abscess.nonresolving-ct
type: concept
topic: Infectious Disease
see_also: [Pulmonology, cn.gs.diverticular-abscess.percutaneous-drainage]   # 큰 농양은 약만으로 낫기 어려워 배농을 더한다(해리슨 132장 p.1036 · 339장 p.2581)
roots: [cn.pharm.drug-distribution.barrier-site-penetration]
date: 2026-12-23
updated: 2026-12-28
version: 2
outline: h127   # 감염내과 책 「Lung Abscess」
confidence: medium
review_status: unreviewed
note_form: 2
title: "폐농양이 낫지 않으면 — 약보다 흉부 CT 먼저"
objective: "흡인성 폐농양이 항생제에 반응하지 않을 때 열이 이어진 기간 · 새 객혈 · 폐암 위험으로 비호전을 알아보고, 객담 재검이나 진균 검사보다 흉부 CT 로 폐색 · 농흉 · 크기를 먼저 평가하도록 고른다"
objective_kind: 검사 선택
condition: 항생제에 반응하지 않는 폐농양(nonresolving lung abscess)
exams: [kmle, usmle]
summary:
  - "결론: 맞는 항생제에도 낫지 않는 폐농양은 약을 바꾸기 전에 흉부 CT 로 숨은 원인과 합병증을 찾는다."
  - "시험 단서: 항생제 7일이 넘도록 열, 새 객혈, 흡연 · 체중 감소, 공기-액체층 공동(nonresolving abscess)."
  - "왜: 기관지가 막혔거나 고름이 흉막에 있으면 약을 바꿔도 낫지 않는다."
  - "객담에 섞인 그람양성 알균 · 그람음성 막대균은 구강 균이다 — 원인균을 가려 주지 못한다."
  - "CT 뒤의 길: 폐색 의심 → 기관지내시경, 농흉 → 배액, 큰 농양 → 경피 배농 · 절제 고려."
pitfalls:
  - contrast: "혈청 갈락토만난 vs 흉부 CT — 낫지 않으면 진균?"
    point: "아스페르길루스 같은 기회감염은 면역저하 환자의 이차 농양에서 찾는다 [[harrison-22: 132장 p.1034]]. 이 환자에게는 호중구감소도 면역억제도 없고, 흡인 위험과 폐암 위험이 있다. 구조를 보는 CT 가 먼저다."
    exception: "골수 · 장기 이식을 받았거나 면역억제 중이면 비호전 때 기회감염 혈청 검사를 함께 한다 [[harrison-22: 132장 p.1035]]."
    cites: ["harrison-22: 132장 p.1034–1035"]
    covers: ["kmle-2026-2201:B"]
  - contrast: "객담 배양을 다시 해서 항생제를 바꾼다?"
    point: "흡인성 농양은 여러 균이 섞인 감염이고 배양이 혐기균을 놓치기 쉽다 [[harrison-22: 132장 p.1035]]. 비호전 때 배양도 하지만, 구조적 원인을 두고 약만 바꾸면 시간을 잃는다."
  - contrast: "공동이 있으니 심장초음파?"
    point: "삼첨판 심내막염의 패혈 색전도 폐농양을 만든다 [[harrison-22: 132장 p.1035]]. 그러나 그때는 주사 약물 사용이 있고 말초에 여러 개가 보인다. 우하엽 하나의 공동과는 모양이 다르다."
tables:
  - id: ct-next
    section: "선택 — CT 에서 본 것이 다음 처치를 정한다"
    title: "낫지 않는 폐농양 — CT 소견과 다음 처치"
    role: treatment
    span: column
    columns: ["CT 소견", "뜻", "다음 처치"]
    rows:
      - ["기관지를 막는 덩이 · 이물", "이차 농양(폐색 뒤)", "기관지내시경, 조직검사"]
      - ["흉막강의 고름", "농흉", "서둘러 배액"]
      - ["6–8 cm 를 넘는 농양", "약만으로는 낫기 어렵다", "경피 배농 또는 절제 논의"]
      - ["여러 개의 말초 공동", "패혈 색전", "혈액 배양 · 심장초음파"]
    note: "근거: [[harrison-22: 132장 p.1035–1036]]. 여러 말초 공동의 모양은 표준 서술"
criteria:
  - id: response-time
    name: 항생제 반응을 기다리는 기간
    kind: 경과 기준
    population: "알맞은 항생제를 쓰는 폐농양"
    statement: "열이 내리는 데 길면 7일이 걸린다. 10–20 % 는 전혀 반응하지 않는다 [[harrison-22: 132장 p.1036]]"
    exceptions: "폐암 위험이 있거나 비전형적이면 7일을 기다리지 않고 일찍 검사한다 [[harrison-22: 132장 p.1036]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
  - id: size
    name: 약만으로 낫기 어려운 크기
    kind: 예후 기준
    population: "폐농양"
    statement: "지름 6–8 cm 를 넘으면 추가 시술 없이 항생제에 반응할 가능성이 낮다 [[harrison-22: 132장 p.1036]]"
    exceptions: "경피 배농은 흉막 오염 · 기흉 · 혈흉을 일으킬 수 있다"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
diagram:
  title: "폐농양 — 항생제에 반응하지 않을 때"
  nodes:
    - {id: start, kind: start, text: "흡인성 폐농양 · 항생제 치료 중"}
    - {id: resp, kind: decision, text: "7일 안에 열이 내리고 좋아지나?"}
    - {id: watch, kind: info, text: "아직 7일 전 — 열 · 객담 · 위험 확인"}
    - {id: go, kind: end, text: "영상에서 아물 때까지 항생제 계속"}
    - {id: ct, kind: step, text: "흉부 CT"}
    - {id: find, kind: decision, text: "CT 에서 무엇이 보이나?"}
    - {id: bron, kind: end, text: "기관지내시경 · 조직검사"}
    - {id: drain, kind: end, text: "흉막 배액"}
    - {id: micro, kind: end, text: "배양 보강 · 큰 농양은 배농 논의"}
  edges:
    - {from: start, to: resp}
    - {from: resp, to: go, label: "예"}
    - {from: resp, to: ct, label: "아니오"}
    - {from: resp, to: watch, label: "아직 이르다"}
    - {from: watch, to: go, label: "호전"}
    - {from: watch, to: ct, label: "암 위험·악화"}
    - {from: ct, to: find}
    - {from: find, to: bron, label: "기관지 폐색"}
    - {from: find, to: drain, label: "농흉"}
    - {from: find, to: micro, label: "농양뿐"}
diagram_notes:
  - "면역저하 환자는 처음부터 이차 농양으로 보고 배양과 기회감염 검사를 서두른다 [[harrison-22: 132장 p.1035]]."
  - "결핵 위험이 있으면 유도 객담으로 일찍 배제한다 [[harrison-22: 132장 p.1036]]."
checks:
  - q: "알맞은 항생제를 쓴 폐농양에서 열이 내리는 데 길게 잡아 며칠인가?"
    a: "7일"
    d: ["24시간", "3주", "6주"]
  - q: "흡인성 폐농양의 객담 그람염색에서 여러 균이 섞여 보인다. 해석은?"
    a: "구강 균이 섞여 원인균을 정하기 어렵다"
    d: ["내성균 두 종류의 동시 감염이 확정된다", "패혈 색전이 폐로 퍼졌다는 증거다", "항생제를 진균 약으로 바꿀 근거다"]
  - q: "일차 폐농양이 잘 생기는 자리는?"
    a: "상엽 뒤쪽과 하엽 위쪽, 특히 오른쪽"
    d: ["양쪽 상엽의 앞쪽, 특히 왼쪽", "양쪽 폐의 말초에 고르게", "왼쪽 혀구역과 중엽 안쪽"]
variants:
  - id: v1
    of: kmle-2026-2201
    flip: true
    changed: "음주 · 우하엽 단일 공동 · 심잡음 없음 → 주사 약물 사용 · 양쪽 말초의 여러 공동 결절 · 삼첨판 자리 잡음(CT 는 이미 시행) ⇒ 흉부 CT 에서 심장초음파로"
    context: "주사 약물을 쓰는 남자의 여러 공동 결절"
    stem: "33세 남자가 10일 전부터 열이 나고 숨 쉴 때 가슴이 아파서 왔다. 1년 넘게 헤로인을 정맥주사하였다. 혈압 112/68 mmHg, 맥박 112회/분, 호흡 24회/분, 체온 39.1 ℃. 왼쪽 아래 복장뼈 가장자리에서 들숨에 커지는 전수축기 잡음이 들리고 팔에 주사 자국이 있다. 치아는 양호하다. 백혈구 18,200/mm³ 이고 혈액 배양 두 쌍에서 그람양성 알균이 자라고 있다. 흉부 CT 에서 양쪽 폐 가장자리에 1–2 cm 결절이 여러 개 있고 일부는 가운데가 비어 있다. 기관지 폐색이나 흉막 삼출은 없다. 다음으로 시행할 검사로 가장 적절한 것은?"
    choices: ["A. 기관지내시경", "B. 심장초음파", "C. 객담 배양 재검사", "D. 폐 환기-관류 스캔", "E. 혈청 아스페르길루스 갈락토만난"]
    answer: "B"
    explanation: "공동이라는 말은 같지만 모양과 배경이 다르다. 주사 약물 사용자에서 양쪽 말초에 여러 공동 결절이 있고 삼첨판 역류 잡음과 균혈증이 있다. 삼첨판 심내막염에서 온 패혈 색전이므로 심장초음파로 판막을 본다. 흉부 CT 는 이미 했고 폐색이 없어 기관지내시경이 먼저가 아니다."
    kind: application
  - id: v2
    of: kmle-2026-2201
    flip: false
    changed: "58세 음주자 · 우하엽 → 66세 뇌졸중 환자 · 우상엽 뒤쪽, 항생제와 경과 일수를 바꿈. 알맞은 항생제에도 비호전 · 새 객혈 · 흡연과 체중 감소는 그대로 ⇒ 답도 흉부 CT"
    context: "삼킴이 나쁜 뇌졸중 환자의 폐농양"
    stem: "66세 남자가 냄새나는 가래와 열로 입원하였다. 1년 전 뇌경색 뒤로 음식을 먹을 때 자주 사레가 든다. 45갑년을 피웠고 두 달 사이 체중이 4 kg 줄었다. 입원할 때 흉부 X선에서 우상엽 뒤쪽에 공기-액체층이 있는 5 cm 공동이 보여 클린다마이신을 정맥주사하였다. 12일이 지난 오늘도 체온 38.3 ℃, 혈압 130/74 mmHg, 맥박 94회/분, 호흡 20회/분이고 어제부터 가래에 피가 비친다. 흉부 X선의 공동 크기는 그대로다. 객담 항산균 도말과 결핵균 핵산증폭검사는 음성이다. 객담 그람염색에서는 여러 모양의 균이 섞여 보인다. 면역억제제를 쓴 적은 없다. 다음으로 시행할 검사로 가장 적절한 것은?"
    choices: ["A. 혈청 아스페르길루스 갈락토만난", "B. 객담 배양 재검사", "C. 경흉부 심장초음파", "D. 흉부 CT", "E. 폐 환기-관류 스캔"]
    answer: "D"
    explanation: "흡인의 원인과 공동의 자리가 바뀌어도 단서는 같다. 혐기균을 덮는 항생제를 7일 넘게 썼는데 열이 이어지고 객혈이 새로 생겼으며 폐암 위험이 있다. 흉부 CT 로 기관지를 막는 병변, 농흉, 농양의 크기를 먼저 본다. 면역저하가 없어 진균 검사가 앞서지 않고, 섞인 구강 균은 약을 바꿀 근거가 되지 못한다."
    kind: application
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 132: Lung Abscess"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 132장 p.1034–1036 (Table 132-1)"
    checked_at: 2026-12-23
    checked: "드라이브 22판 문서 H22_132 본문 전체 대조 — p.1034 일차(약 80 %, 흡인 · 혐기균) · 이차(폐색 · 면역저하) 구분, 흡인 위험, 7–14일에 걸친 괴사와 공동, 표 132-1 의 원인균. p.1035 호발 부위, 패혈 색전, CT 가 공동을 더 잘 보여 주고 악성 종양 같은 원인과 흉막 감염을 가려 줌, 객담의 한계, 비호전 때 객담 · 혈액 배양과 기회감염 혈청 검사, 기관지내시경 · 경피 흡인의 위험, 치료 약. p.1036 비호전이면 이차 원인을 찾는 추가 검사, 해열까지 길면 7일, 10–20 % 무반응, >6–8 cm, 배농 · 절제, 합병증(농흉 · 대량 객혈), 암 위험이면 이른 검사, 폐색 의심이면 이른 기관지내시경. 해리슨은 비호전 때 CT 를 「다음 검사」로 못 박지 않고 원인을 찾는 추가 검사라고 적는다(시험 쟁점 Z1)"
    verified: text
figures_rejected:
- asset: PMC-PMC13099133_Figure1
  reason: 요청은 CT 인데 이 그림은 흉부 X선(PA)이다 — 절이 CT 소견으로 다음 처치를 정하는 자리라 맞지 않는다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc11218490_figure2-0-282-372-555.jpg
  kind: ct
  at: 선택 — CT 에서 본 것이 다음 처치를 정한다
  shows: 조영 증강되는 두꺼운 벽의 큰 폐농양과 공기-액체층(조영 CT 축상면)
  look_for:
  - 오른쪽 폐의 큰 공동 — 앞쪽 벽이 띠처럼 두껍다(위 화살표)
  - 공동 안의 수평 경계 — 위는 공기, 아래는 액체(아래 화살표)
  label: '「Evolution of recurrent right lung abscess. Pre-decortication surgery stage, plain CT scan axial images(a) *: thick-walled big lung cavity; **: air-fluid level in big cavity, (b) ^: small lung cavities with fluid contrast CT scan axial images, (c) ***: enhancing thick-walled big lung abscess; ****: air-fluid level in abscess, (d) ^^: small lung abscesses with enhancing walls, (e & f) contrast CT scan coronal reconstructions, (g & h) contrast CT scan right para-sagittal reconstructions, (i & j) plain CT scan axial images at carinal levels thick walled big lung cavity with air-fluid level in lung window settingImage Credits: Dr. Deepakkumar V. Mehta」 — The Enigma of Recurrent Lung Abscess: Management and Outcomes in a School-Aged Child With a Review of Literature'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'The Enigma of Recurrent Lung Abscess: Management and Outcomes in a School-Aged Child With a Review of Literature. Cureus'
  doi: 10.7759/cureus.63579
  credit: 'The Enigma of Recurrent Lung Abscess: Management and Outcomes in a School-Aged Child With a Review of Literature. Cureus. 2024 Jul 1;16(7):e63579. doi: 10.7759/cureus.63579 (CC BY) — Figure 2'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC11218490/
  asset: PMC-PMC11218490_Figure2
  privacy_check: 그림을 열어 확인 — CT 단면만 있고 얼굴 · 문신 · 이름 · 병원 표지 없음(방향 표지 R 과 패널 문자 · 화살표만)
  crop: 0,282,372,555
---

## 판단 — 왜 약을 바꾸기 전에 사진인가
- 비호전의 까닭은 셋으로 모인다. 약이 균을 덮지 못했거나, **나갈 길이 막혔거나**, **고름이 다른 곳에 있거나**. 뒤의 둘은 약을 바꿔도 풀리지 않는다.
- 일차 폐농양으로 보고 치료했는데 좋아지지 않으면, 이차 농양을 만든 바탕 원인을 찾는 검사를 더 한다 [[harrison-22: 132장 p.1036]].
- CT 는 공동을 더 뚜렷하게 보여 주고, 종양 같은 원인을 드러내며, 가장자리 농양과 흉막 감염을 가른다 [[harrison-22: 132장 p.1035]]. 농흉이면 서둘러 빼야 하므로 이 구별이 처치를 바꾼다.

## 기전 — 흡인에서 공동까지
잇몸 틈의 혐기균과 미호기성 사슬알균이 폐로 넘어가면 먼저 폐렴이 생기고, 7–14일에 걸쳐 조직이 죽어 공동이 된다 [[harrison-22: 132장 p.1034]]. 기관지가 뚫려 있어야 고름이 가래로 빠진다. 종양이나 이물이 기관지를 막으면 분비물이 나가지 못해 농양이 생기고 낫지도 않는다 [[harrison-22: 132장 p.1034–1035]].

## 가르는 소견 — 비호전이라고 부를 때
- 해열까지 길면 7일이 걸리므로 3–4일의 열은 아직 실패가 아니다. 14일의 열과 **새** 객혈은 다르다.
- 30갑년 흡연과 체중 감소는 처음부터 이른 검사를 부르는 단서다. 암 위험이 있으면 경험 치료의 반응만 기다리지 않는다 [[harrison-22: 132장 p.1036]].
- 항산균 도말과 핵산증폭검사 음성은 결핵 가능성을 낮출 뿐, 비호전의 까닭을 말해 주지 않는다.

## 선택 — CT 에서 본 것이 다음 처치를 정한다
- 병력이나 영상이 기관지 폐색을 가리키면 기관지내시경을 일찍 한다 [[harrison-22: 132장 p.1036]]. 고름이 반대쪽 폐로 쏟아질 위험이 있다 [[harrison-22: 132장 p.1035]].
- 원인균도 못 찾고 약에도 듣지 않으면 절제나 경피 배농을 논의한다 [[harrison-22: 132장 p.1036]].
- 항생제는 영상에서 농양이 없어지거나 작은 흉터만 남을 때까지 쓴다. 3–4주에서 길면 14주다 [[harrison-22: 132장 p.1035]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 비호전 때 첫 검사** — 시험 기준: 흉부 CT 로 폐색 · 농흉 · 크기를 먼저 본다 [[harrison-22: 132장 p.1035]] / 다른 기준: 해리슨은 비호전 때 객담 · 혈액 배양과 기회감염 혈청 검사도 권하고, 기관지내시경 · 경피 흡인을 더할 수 있다고 적는다 [[harrison-22: 132장 p.1035]] / 왜 다른가: 해리슨은 순서를 정하지 않고 할 수 있는 검사를 모두 적는다 / 시험에서는: KMLE · USMLE 모두 CT 를 아직 안 했고 폐암 위험이나 새 객혈이 있으면 CT 를, CT 에서 폐색이 보이면 기관지내시경을 고른다.
