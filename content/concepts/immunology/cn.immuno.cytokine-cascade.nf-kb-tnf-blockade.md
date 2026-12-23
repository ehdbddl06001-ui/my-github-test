---
id: cn.immuno.cytokine-cascade.nf-kb-tnf-blockade
type: concept
topic: Immunology
see_also: [Gastroenterology, Rheumatology]
date: 2026-12-24
updated: 2026-12-24
version: 1
outline: immuno.innate   # 면역학 책 「선천 면역」 — 선천 면역 세포의 사이토카인과 그 증폭
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: immunology
system: immune
objective_kind: 기전
textbook_check: unavailable
confidence: medium
review_status: unreviewed
note_form: 2
title: "염증 연쇄 — NF-κB 를 누르나, TNF 하나를 막나"
objective: "선천 면역이 켠 사이토카인 연쇄가 증폭되고 꺼지는 원리를 설명하고, 메살라진 · 스테로이드 · 항TNF 항체 · JAK 억제제 · 항인테그린 항체가 각각 어느 단계를 막는지로 효과와 위험의 차이를 끌어낸다"
condition: 만성 면역매개 염증의 사이토카인 연쇄(proinflammatory cytokine cascade)
exams: [usmle, kmle]
summary:
  - "결론: 메살라진 · 스테로이드는 사이토카인을 만드는 전사 단계(NF-κB)를, 항TNF 항체는 만들어진 TNF 하나를 막는다."
  - "시험 단서: 약 이름을 주고 「어느 단계를 막나」 — NF-κB, TNF, JAK, α4β7 integrin."
  - "왜: 염증은 단계마다 다음 단계를 부르는 연쇄라, 어느 단계를 끊어도 약이 된다."
  - "항TNF 는 잠복결핵을 깨울 수 있어 시작 전에 결핵 검사를 한다."
pitfalls:
  - contrast: "메살라진 vs 항TNF — 둘 다 TNF 를 중화한다?"
    point: "메살라진은 PPAR-γ 를 거쳐 NF-κB 가 핵으로 가는 것을 줄인다고 본다 [[harrison-22: 337장 p.2564]]. 만들어진 TNF 에 붙어 수용체와의 결합을 막는 것은 아달리무맙 같은 항체다 [[harrison-22: 337장 p.2566]]."
    cites: ["harrison-22: 337장 p.2564", "harrison-22: 337장 p.2566"]
  - contrast: "베돌리주맙 vs 인플릭시맙 — 같은 생물학제제니 위험도 같다?"
    point: "베돌리주맙은 장으로 가는 림프구의 α4β7 인테그린만 막아 전신 면역 반응을 억제하지 않고 장 염증을 줄인다 [[harrison-22: 337장 p.2566]]. 항TNF 는 모두 감염, 특히 잠복결핵 재활성화 위험을 올린다 [[harrison-22: 337장 p.2566]]."
    cites: ["harrison-22: 337장 p.2566"]
  - contrast: "넓게 막는 스테로이드가 유지에도 낫다?"
    point: "스테로이드는 관해를 유도하지만 궤양대장염 · 크론병의 유지 치료에는 역할이 없다. 부작용 대부분이 용량과 기간을 따라간다 [[harrison-22: 337장 p.2565]]."
    cites: ["harrison-22: 337장 p.2565"]
tables:
  - id: targets
    section: "임상 판단으로 — 어디서 끊느냐가 약을 가른다"
    title: "염증 연쇄의 단계와 약"
    role: comparison
    span: column
    columns: ["단계", "약", "막는 것"]
    rows:
      - ["전사", "메살라진 · 스테로이드", "NF-κB 를 억제해 염증 매개물의 발현을 줄인다 [[harrison-22: 337장 p.2555]]"]
      - ["사이토카인", "인플릭시맙 · 아달리무맙", "TNF [[harrison-22: 337장 p.2565–2566]]"]
      - ["사이토카인", "우스테키누맙", "IL-12 · IL-23 의 공통 p40 [[harrison-22: 337장 p.2566]]"]
      - ["수용체 신호", "토파시티닙 · 우파다시티닙", "JAK [[harrison-22: 337장 p.2567]]"]
      - ["세포 모집", "베돌리주맙", "α4β7 인테그린과 MAdCAM-1 의 결합 [[harrison-22: 337장 p.2566]]"]
      - ["림프절 이탈", "오자니모드", "S1P 수용체 [[harrison-22: 337장 p.2555]]"]
checks:
  - q: "메살라진의 항염증 작용을 매개한다고 보는 핵수용체는?"
    a: "PPAR-γ"
    d: ["글루코코르티코이드 수용체", "비타민 D 수용체", "레티노산 수용체"]
  - q: "정상에서 염증 사이토카인을 제때 끄는 사이토카인 둘은?"
    a: "IL-10 과 TGF-β"
    d: ["IL-12 와 IL-23", "IL-1 과 IL-6", "IL-17 과 IL-22"]
  - q: "항TNF 치료를 시작하기 전에 꼭 찾아야 할 잠복 감염은?"
    a: "잠복결핵"
    d: ["무증상 세균뇨", "헬리코박터 파일로리 감염", "잠복 매독"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 337장 Inflammatory Bowel Disease p.2553–2567 · 370장 Rheumatoid Arthritis p.2845–2851"
    checked_at: 2026-12-24
    checked: "본문 대조(드라이브 22판 장별 문서 H22_337 · H22_370) — 337장 p.2553 정상 숙주에서는 장 림프 조직의 활성화가 곧 억제되고 조직이 복구된다 · p.2555 상피세포 · 대식세포 · 수지상세포의 세균 감지로 시작, T · B 세포 활성으로 지속, 매개물의 순차 연쇄와 각 단계가 치료 표적, IL-1 · IL-6 · IL-12 · IL-23 · TNF 의 작용, IL-10 · TGF-β 가 제때 끔, 염증성 장질환에서는 조절되지 않음, 케모카인 · α4β7 · MAdCAM-1 로 백혈구 모집, 사이토카인 수용체 → JAK, 항TNF · 항IL-12 · 항IL-23 · JAK 억제제 · S1P 조절제 · 항α4β7 의 자리, 5-ASA 와 스테로이드는 NF-κB 등 전사인자 억제 · p.2564 5-ASA 는 PPAR-γ 를 거쳐 NF-κB 핵 이동 감소(may), 5-ASA 무반응 활동기에 프레드니손 · p.2565 스테로이드는 유지에 역할 없음 · 부작용은 용량과 기간, 항TNF 네 가지 · p.2566 아달리무맙 작용, 항TNF 의 감염 · 잠복결핵 재활성화와 시작 전 검사, 베돌리주맙의 장 선택성, 우스테키누맙 p40 · p.2567 JAK/STAT 와 토파시티닙 · 우파다시티닙 / 370장 p.2845–2846 TNF-α 가 내피 부착분자를 올려 백혈구를 불러들이고 IL-1 · IL-6 · GM-CSF 생산을 자극, 활막 섬유모세포 활성, 파골세포 생성 · p.2849 TNF-α 는 관절 염증의 상류 매개물 · p.2851 항TNF 시작 전 잠복결핵 검사, 활동성 감염에서 피함"
    verified: text
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 메살라진이 염증 연쇄의 어느 단계를 막는지 묻는다"
    context: "Mechanism of first-line therapy for mild ulcerative colitis"
    stem: "A 31-year-old man comes to the physician because of a 5-week history of three loose, blood-streaked stools daily. He has no fever or weight loss. Temperature is 36.8 °C (98.2 °F), pulse is 74/min, and blood pressure is 122/76 mm Hg. Hemoglobin is 13.9 g/dL. Stool cultures and Clostridioides difficile toxin assay are negative. Colonoscopy shows continuous erythema and granularity from the rectum to the sigmoid colon, and biopsy specimens show inflammation limited to the mucosa with crypt abscesses. Oral and rectal mesalamine are started. This drug most likely reduces intestinal inflammation by which of the following mechanisms?"
    choices: ["A. Binding of soluble tumor necrosis factor", "B. Blockade of α4β7 integrin on lymphocytes", "C. Decreased nuclear localization of nuclear factor-κB", "D. Inhibition of Janus kinase phosphorylation", "E. Neutralization of the p40 subunit of interleukin-12 and interleukin-23"]
    answer: "C"
    explanation: "Mesalamine (5-aminosalicylic acid) is thought to act through PPAR-γ to decrease nuclear localization of NF-κB, a transcription factor that drives expression of inflammatory mediators. The other choices act further along the cascade: infliximab and adalimumab bind TNF (A), vedolizumab blocks α4β7 integrin (B), tofacitinib inhibits JAK (D), and ustekinumab binds the p40 subunit shared by IL-12 and IL-23 (E). Those agents are used for moderate to severe disease, not as initial therapy for this patient with mild disease."
    kind: application
figures_none: "면역 기전 목표 — 작용 단계를 가르는 문제이고 판독할 영상 소견이 단서가 아니다"
---

## 정상 — 켜지고, 제때 꺼진다
- 대식세포와 수지상세포가 세균을 감지하면 IL-1 · IL-6 · IL-12 · IL-23 · TNF 를 낸다. 이 유전자들의 발현을 NF-κB 같은 전사인자가 조절한다 [[harrison-22: 337장 p.2555]].
- 감염에 맞서 켜진 뒤에는 IL-10 과 TGF-β 가 알맞은 때에 꺼서 조직 손상을 막는다 [[harrison-22: 337장 p.2555]].

## 고장 — 끄는 쪽이 진다
- 염증성 장질환에서는 이 조절이 되지 않아 염증을 켜는 쪽과 끄는 쪽의 균형이 깨진다 [[harrison-22: 337장 p.2555]].
- 연쇄는 스스로 커진다. TNF 는 혈관 내피의 부착분자를 늘려 백혈구를 불러들이고, IL-1 · IL-6 를 더 만들게 한다 [[harrison-22: 370장 p.2845–2846]]. 불려 온 세포가 다시 사이토카인을 낸다.
- 사이토카인은 표적 세포의 수용체에 붙어 안쪽의 JAK 로 신호를 넘긴다 [[harrison-22: 337장 p.2555]].

## 소견으로 — 같은 TNF, 다른 조직
- **장**: 백혈구가 α4β7 인테그린으로 장 혈관의 MAdCAM-1 을 알아보고 들어온다 [[harrison-22: 337장 p.2555]].
- **관절**: TNF 가 활막 섬유모세포를 깨우고 파골세포 생성을 밀어 연골과 뼈가 깎인다 [[harrison-22: 370장 p.2846]].
- 그래서 항TNF 는 염증성 장질환과 류마티스관절염에 모두 쓰고 [[harrison-22: 337장 p.2565]] [[harrison-22: 370장 p.2849]], 베돌리주맙의 면역 억제는 장에 머문다 [[harrison-22: 337장 p.2566]].

## 임상 판단으로 — 어디서 끊느냐가 약을 가른다
- 메살라진은 전사 단계에서 작용하고 경증 · 중등도 궤양대장염에 쓴다. 듣지 않는 활동기에는 스테로이드로 올린다 [[harrison-22: 337장 p.2564]].
- 스테로이드는 유도에만 쓴다 [[harrison-22: 337장 p.2565]].
- 항TNF 를 시작하기 전에는 결핵 피부반응검사나 인터페론감마 분비검사를 한다 [[harrison-22: 337장 p.2566]] [[harrison-22: 370장 p.2851]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 337장 p.2553~2567 · 370장 p.2845~2851)
