---
id: cn.derm.bullous-pemphigoid.perilesional-dif
type: concept
topic: Dermatology
see_also: [cn.rheum.autoimmunity.autoantibody-injury-mechanism]
date: 2026-12-22
updated: 2026-12-23
version: 2
outline: h59             # 기본틀 슬롯 「Immunologically Mediated Skin Diseases」(해리슨 22판 62장)
roots_none: "표피와 진피를 붙이는 단백에 대한 자가항체가 기전인데, 이를 다루는 기초 정리본이 아직 없다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "수포유사천포창 — 물집 옆 피부 직접면역형광으로 확진"
objective: "노인의 가려운 팽팽한 물집에서 물집 옆 피부의 직접면역형광검사로 수포유사천포창을 확진하고, 심상성 천포창 · 후천성 표피박리수포증 · 포진피부염과 가른 뒤 첫 치료를 고른다"
objective_kind: 검사 선택
condition: 수포유사천포창(bullous pemphigoid)
exams: [kmle, usmle]
summary:
  - "결론: 물집 옆(병변 주위) 피부의 직접면역형광에서 기저막을 따라 선 모양 IgG · C3 가 보이면 확진한다."
  - "시험 단서: 고령 + 심한 가려움 + 두드러기 모양 판 위 팽팽한 물집(tense bullae), 입안은 대개 깨끗하다."
  - "왜: 자가항체가 표피를 기저막에 붙이는 반데스모좀(BP180 · BP230)을 공격해 물집이 표피 아래에 생긴다."
  - "치료: 넓게 퍼져도 초강력 국소 스테로이드(클로베타솔)를 온몸에 바르는 것이 먼저다."
  - "쓰지 않는 약: 발병 전에 새로 시작한 의심 약 (대표는 DPP-4 억제제)."
criteria:
  - id: clinical-3of4
    name: 임상 4항목 중 3개
    kind: 임상 진단 단서
    population: "표피밑 물집병이 의심되는 환자"
    statement: "70세 초과, 위축 흉터 없음, 점막 침범 없음, 머리 · 목에 물집이 몰리지 않음 — 넷 중 셋 이상 [[canada-2025: 표 2]]"
    exceptions: "의심을 높이는 기준일 뿐이다. 합의의 고전적 기준은 여기에 직접면역형광 양성과 혈청의 기저막 항체를 더한다 [[canada-2025: 표 2]]"
    source: canada-2025
    basis: current
    exams: [kmle, usmle]
  - id: first-line-dose
    name: 첫 치료의 용량
    kind: 투여 용량
    population: "수포유사천포창 성인"
    statement: "클로베타솔 0.05 % 크림 하루 10–30 g 을 4개월에 걸쳐 줄인 군이 하루 40 g · 12개월 군만큼 들었다 [[joly-2009]]. 먹는 약을 쓰면 프레드니손 0.5 mg/kg/일 이다 [[eadv-2022]]"
    exceptions: "캐나다 합의는 하루 20 g 을 넘기지 않고, 2주에도 조절되지 않으면 전신 치료를 생각한다 [[canada-2025: 치료]]"
    source: joly-2009
    basis: current
    exams: [kmle, usmle]
tables:
  - id: blister-ddx
    section: "가르는 소견 — 층과 형광이 병을 나눈다"
    title: "물집병 네 가지 — 물집 · 형광 · 표적"
    role: differential
    span: full
    columns: ["질환", "물집과 자리", "갈라지는 층", "직접면역형광", "표적 항원"]
    rows:
      - ["수포유사천포창", "크고 팽팽한 물집. 굽힘쪽과 몸통, 가렵다", "표피 아래, 호산구가 많다", "기저막을 따라 선 모양 IgG · C3", "반데스모좀 BP180 · BP230"]
      - ["심상성 천포창", "축 늘어져 쉽게 터진다. 입안 미란이 흔하다", "표피 안, 기저층 바로 위", "각질세포 표면의 IgG(그물 모양)", "데스모글레인 3, 피부까지 번지면 1도"]
      - ["후천성 표피박리수포증", "다치기 쉬운 자리. 위축 흉터와 좁쌀종이 남는다", "표피 아래", "기저막을 따라 선 모양 IgG · C3", "제7형 콜라겐"]
      - ["포진피부염", "팔꿈치 · 무릎 · 엉덩이의 작고 몹시 가려운 구진과 물집", "표피 아래, 진피 유두에 호중구", "진피 유두의 과립 모양 IgA", "표피 트랜스글루타미나아제"]
    note: "네 줄 모두 [[harrison-22: 62장 p.410 표 62-1]]. 형광이 똑같은 첫째 줄과 셋째 줄은 식염수 분리 피부로 가른다 — 수포유사천포창은 지붕(표피 쪽), 후천성 표피박리수포증은 바닥(진피 쪽) [[harrison-22: 62장 p.412–413]]."
  - id: first-treatment
    section: "권고와 예외"
    title: "병마다 먼저 쓰는 치료"
    role: treatment
    span: column
    columns: ["병 · 상황", "먼저 쓰는 것", "근거"]
    rows:
      - ["수포유사천포창, 범위가 넓어도", "온몸에 바르는 클로베타솔", "[[eadv-2022]] [[joly-2002]]"]
      - ["같은 병, 바르기 어렵거나 듣지 않음", "먹는 프레드니손 0.5 mg/kg/일", "[[eadv-2022]]"]
      - ["같은 병, 스테로이드를 쓰기 어려움", "두필루맙 · 메토트렉세이트 · 아자티오프린 · 미코페놀레이트", "[[canada-2025: 치료]] [[eadv-2022]]"]
      - ["심상성 천포창", "전신 스테로이드. 리툭시맙을 일찍 더하는 추세", "[[harrison-22: 62장 p.410]]"]
      - ["포진피부염", "답손 + 글루텐 제한 식사", "[[harrison-22: 62장 p.412–413]]"]
diagram:
  title: "노인의 가려운 물집 — 검체에서 진단까지"
  nodes:
    - {id: start, kind: start, text: "가렵고 팽팽한 물집이 난 노인"}
    - {id: look, kind: info, text: "점막 · 흉터 · 새로 시작한 약 확인"}
    - {id: bx, kind: info, text: "물집 가장자리 H&E + 물집 옆 직접면역형광"}
    - {id: dif, kind: decision, text: "직접면역형광의 모양은?"}
    - {id: split, kind: decision, text: "식염수 분리 피부 어디에 붙나?"}
    - {id: bp, kind: end, text: "수포유사천포창 — 클로베타솔 도포"}
    - {id: eba, kind: end, text: "후천성 표피박리수포증"}
    - {id: pv, kind: end, text: "심상성 천포창 — 전신 스테로이드"}
    - {id: dh, kind: end, text: "포진피부염 — 답손"}
    - {id: neg, kind: end, text: "의심이 크면 다시 생검 + 혈청 검사"}
  edges:
    - {from: start, to: look}
    - {from: look, to: bx}
    - {from: bx, to: dif}
    - {from: dif, to: split, label: "선 모양 IgG · C3"}
    - {from: dif, to: pv, label: "세포 표면 IgG"}
    - {from: dif, to: dh, label: "유두 과립 IgA"}
    - {from: dif, to: neg, label: "음성"}
    - {from: split, to: bp, label: "지붕"}
    - {from: split, to: eba, label: "바닥"}
diagram_notes:
  - "직접면역형광 검체는 Michel 용액이나 식염수에 담는다. 포르말린에 닿으면 위음성이 된다 [[canada-2025: 진단]]."
  - "모습이 전형적이면 시험은 선 모양 띠에서 진단을 끝낸다. 외상 부위 · 흉터 · 좁쌀종이 있으면 식염수 분리 피부까지 확인한다 [[harrison-22: 62장 p.413]]."
  - "형광이 음성이거나 할 수 없으면 맞는 조직 소견에 혈청 검사(식염수 분리 피부 간접면역형광, BP180 · BP230 항체)를 더해 진단한다 [[canada-2025: 표 2]]."
pitfalls:
  - contrast: "물집 한가운데 vs 물집 옆 피부 — 어디를 떼나?"
    point: "직접면역형광은 물집 옆 피부다. 붉은 피부여도 되지만 물집 자체는 안 된다 [[canada-2025: 진단]]. 일반 조직검사(H&E)는 따로 갓 생긴 온전한 물집에서, 옆 피부가 조금 붙게 뗀다 [[rastogi-2014: 생검]]."
    covers: ["kmle-2026-1721:B"]
  - contrast: "기저막에 선 모양 IgG = 모두 수포유사천포창?"
    point: "후천성 표피박리수포증도 같은 띠가 나온다. 외상 부위의 물집, 위축 흉터, 좁쌀종이 있으면 식염수 분리 피부를 본다. 바닥(진피 쪽)에 붙으면 제7형 콜라겐 항체다 [[harrison-22: 62장 p.413]]."
    covers: ["kmle-2026-1165:E", "kmle-2026-2162:C"]
  - contrast: "항데스모글레인 항체로 확진한다?"
    point: "그 항체는 표피 세포끼리 떨어지는 심상성 천포창의 것이다. 입안 미란, 축 늘어진 물집, 문지르면 벗겨지는 피부가 함께 있을 때 찾는다 [[harrison-22: 62장 p.409]]."
    covers: ["kmle-2026-1721:D", "kmle-2026-1165:A", "kmle-2026-2162:A", "kmle-2026-2162:B"]
  - contrast: "온몸에 번졌으니 먹는 스테로이드부터?"
    point: "넓게 퍼진 환자에서 클로베타솔을 바른 쪽이 먹는 프레드니손보다 1년 생존율이 높고(76 % 대 58 %) 심한 합병증이 적었다(29 % 대 54 %) [[joly-2002]]. 조절 안 되는 당뇨병 · 골다공증이 발문에 있으면 더 그렇다."
    covers: ["kmle-2026-1443:B"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 62: Immunologically Mediated Skin Diseases"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 62장 Immunologically Mediated Skin Diseases, p.409–416"
    checked_at: 2026-12-22
    checked: "62장 본문 대조 — p.409 심상성 천포창(축 늘어진 물집 · Nikolsky 징후의 비특이성 · 데스모글레인), p.410 표 62-1 과 심상성 천포창 치료, p.411 수포유사천포창의 임상상, p.412 유발 약 · 조직검사의 한계 · 병변 주위 직접면역형광 · 1 M NaCl 분리 피부의 표피 쪽 결합 · BPAG1/BPAG2 · 치료, p.412–413 포진피부염, p.413 후천성 표피박리수포증의 진피 쪽 결합"
    verified: text
  - id: canada-2025
    org: "Lovegrove, Sauder, Mufti, et al. (캐나다 전문가 합의)"
    title: "Navigating Bullous Pemphigoid: Consensus Recommendations for Diagnosis and Management—A Canadian Perspective"
    kind: consensus
    year: 2025
    citation: "J Cutan Med Surg 2025;29(6):661-674"
    doi: "10.1177/12034754251351854"
    pmid: "40665541"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12686190/"
    checked_at: 2026-12-22
    checked: "PMC12686190 본문 대조 — 검체 자리(병변 주위, 물집은 아님)와 보관 용액, 음성일 때 재생검, 표 2 임상 4항목, 표 3 검사별 민감도 · 특이도, 클로베타솔 용량과 2주 재평가, 두필루맙의 자리, DPP-4 억제제와의 관련(OR)과 의심 약 중단"
    verified: text
  - id: rastogi-2014
    org: "Rastogi V, Sharma R, Misra SR, et al."
    title: "Diagnostic procedures for autoimmune vesiculobullous diseases: A review"
    kind: review
    year: 2014
    citation: "J Oral Maxillofac Pathol 2014;18(3):390-7"
    doi: "10.4103/0973-029X.151324"
    pmid: "25948994"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4409184/"
    checked_at: 2026-12-22
    checked: "PMC4409184 본문 대조 — 생검 절: 갓 생긴(24–48시간 안) 온전한 물집을 옆 피부와 함께 떼어 H&E, 병변 주위 피부는 직접면역형광"
    verified: text
  - id: eadv-2022
    org: "European Academy of Dermatology and Venereology (EADV)"
    title: "Updated S2 K guidelines for the management of bullous pemphigoid initiated by the European Academy of Dermatology and Venereology (EADV)"
    kind: guideline
    year: 2022
    citation: "J Eur Acad Dermatol Venereol 2022;36(10):1689-1704"
    doi: "10.1111/jdv.18220"
    pmid: "35766904"
    checked_at: 2026-12-22
    checked: "PubMed 초록만 읽음(본문은 접근이 막힘) — 강력 국소 스테로이드가 가능한 한 치료의 중심, 대안은 경구 프레드니손 0.5 mg/kg/일, 금기 · 저항 때 메토트렉세이트 · 아자티오프린 · 미코페놀레이트"
    verified: abstract
  - id: joly-2002
    org: "Joly P, et al."
    title: "A comparison of oral and topical corticosteroids in patients with bullous pemphigoid"
    kind: trial
    year: 2002
    citation: "N Engl J Med 2002;346(5):321-7"
    doi: "10.1056/NEJMoa011592"
    pmid: "11821508"
    checked_at: 2026-12-22
    checked: "PubMed 초록만 읽음 — 341명, 광범위 질환 188명에서 1년 생존 76 % 대 58 %, 심한 합병증 29 % 대 54 %. 중등도 질환에서는 차이 없음"
    verified: abstract
  - id: joly-2009
    org: "Joly P, et al."
    title: "A comparison of two regimens of topical corticosteroids in the treatment of patients with bullous pemphigoid: a multicenter randomized study"
    kind: trial
    year: 2009
    citation: "J Invest Dermatol 2009;129(7):1681-7"
    doi: "10.1038/jid.2008.412"
    pmid: "19177141"
    checked_at: 2026-12-22
    checked: "PubMed 초록만 읽음 — 하루 10–30 g · 4개월 요법이 하루 40 g · 12개월 요법에 비열등"
    verified: abstract
  - id: blister-2017
    org: "Williams HC, et al. (BLISTER)"
    title: "Doxycycline versus prednisolone as an initial treatment strategy for bullous pemphigoid: a pragmatic, non-inferiority, randomised controlled trial"
    kind: trial
    year: 2017
    citation: "Lancet 2017;389(10079):1630-1638"
    doi: "10.1016/S0140-6736(17)30560-3"
    pmid: "28279484"
    checked_at: 2026-12-22
    checked: "PubMed 초록만 읽음 — 6주에 물집 3개 이하 74 % 대 91 %, 52주까지 심한 이상반응 18 % 대 36 %"
    verified: abstract
  - id: fda-dupilumab
    org: "U.S. Food and Drug Administration"
    title: "Dupilumab (DUPIXENT) prescribing information — 1.8 · 2.10 · 14.8 Bullous Pemphigoid"
    kind: other
    year: 2026
    citation: "BLA761055 허가사항, 2026-04-22 판(openFDA)"
    url: "https://api.fda.gov/drug/label.json?search=openfda.brand_name:dupixent&limit=1"
    checked_at: 2026-12-22
    checked: "openFDA 허가사항 본문 대조 — 1.8 성인 수포유사천포창 적응증, 2.10 첫 600 mg 뒤 2주마다 300 mg 을 줄여 가는 경구 스테로이드와 함께, 14.8 ADEPT 36주 지속 관해 18.3 % 대 6.1 %(차이 12.2 %, 95 % CI −0.8–26.1)"
    verified: text
checks:
  - q: "팽팽한 물집이 난 노인에게서 직접면역형광 검체는 어디를 떼나?"
    a: "물집 옆 피부 — 붉어도 되지만 물집 자체는 아니다"
    d: ["물집 한가운데 — 항체가 가장 많이 모인 자리다", "터진 물집의 바닥 — 진피가 드러나 있다", "병변에서 먼 팔 피부 — 염증이 없어 깨끗하다"]
  - q: "식염수 분리 피부에서 환자의 IgG 가 바닥(진피 쪽)에 붙었다. 어떤 병인가?"
    a: "후천성 표피박리수포증 — 제7형 콜라겐 항체"
    d: ["수포유사천포창 — BP180 항체", "심상성 천포창 — 데스모글레인 3 항체", "포진피부염 — 표피 트랜스글루타미나아제 항체"]
  - q: "84세, 온몸에 퍼진 수포유사천포창, 조절 안 되는 당뇨병. 첫 치료는?"
    a: "클로베타솔 크림을 온몸에 바른다"
    d: ["프레드니솔론 1 mg/kg/일 을 먹인다", "리툭시맙을 정맥으로 준다", "답손을 먹이고 글루텐을 끊는다"]
variants:
  - id: v1
    context: "첫 형광이 음성 — 결정적 단서는 검체를 뗀 자리"
    stem: "81세 여자가 석 달 전부터 온몸이 몹시 가렵고 한 달 전부터 물집이 생겨 왔다. 아랫배와 허벅지 안쪽의 붉은 판 위에 지름 1–2 cm 의 팽팽한 물집이 여럿 있고 입안은 깨끗하다. 흉터는 없다. 조직검사에서 표피 아래 물집과 호산구 침윤이 보였다. 큰 물집의 한가운데를 떼어 보낸 직접면역형광검사는 음성이었다. 다음으로 할 일은?"
    choices: ["A. 자가면역 물집병을 배제하고 보습제만 쓴다", "B. 혈청 항데스모글레인 항체로 확진한다", "C. 물집 옆 피부를 떼어 직접면역형광검사를 다시 한다", "D. 물집 바닥을 긁어 츠앙크 도말을 한다", "E. 글루텐을 끊고 답손을 시작한다"]
    answer: "C"
    explanation: "모습과 조직은 수포유사천포창에 맞는데 검체를 물집 자체에서 떼었다. 직접면역형광은 물집이 아니라 물집 옆 피부에서 떼어야 하고, 의심이 크면 음성이어도 다시 생검한다 [[canada-2025: 진단]]. 항데스모글레인 항체는 심상성 천포창의 검사이고, 글루텐 제한과 답손은 포진피부염의 치료다."
    kind: application
  - id: v2
    context: "형광은 같은데 흉터가 남는다 — 표적이 바뀐다"
    stem: "58세 남자가 1년 전부터 손등과 팔꿈치, 무릎에 물집이 되풀이되어 왔다. 물건에 부딪힌 자리에 주로 생기고, 나은 자리에는 얇은 흉터와 하얀 좁쌀 같은 알갱이가 남아 있다. 물집 옆 피부의 직접면역형광검사에서 기저막을 따라 IgG 와 C3 가 선 모양으로 보인다. 1 M 식염수로 분리한 피부에서 환자 혈청의 IgG 는 진피 쪽에 붙는다. 이 환자의 자가항체가 노리는 것은?"
    choices: ["A. 데스모글레인 3", "B. BP180", "C. 표피 트랜스글루타미나아제", "D. 제7형 콜라겐", "E. 데스모글레인 1"]
    answer: "D"
    explanation: "외상 부위의 물집, 위축 흉터, 좁쌀종과 진피 쪽 결합은 후천성 표피박리수포증이다. 표적은 고정원섬유를 이루는 제7형 콜라겐이다 [[harrison-22: 62장 p.413]]. BP180 항체라면 같은 선 모양 띠가 나오지만 표피 쪽(지붕)에 붙는다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13844166_figure3-817-0-1599-589.jpg
  kind: photo
  at: 가르는 소견 — 층과 형광이 병을 나눈다
  shows: 물집 옆 피부 직접면역형광 — 기저막을 따라 선 모양으로 쌓인 C3
  look_for:
  - 표피와 진피 경계를 따라 이어지는 밝은 초록 선
  - 경계가 벌어진 자리에서도 가장자리를 따라 이어지는 선
  label: '「Cutaneous histopathology and direct immunofluorescence findings. (A) Skin biopsy revealing a subepidermal split (hematoxylin and eosin, ×200). (B) Direct immunofluorescence of the perilesional skin demonstrating linear C3 deposition along the basement membrane zone (×200).」 — Extensive esophageal involvement of bullous pemphigoid with endoscopic and histopathologic findings: A case report'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Extensive esophageal involvement of bullous pemphigoid with endoscopic and histopathologic findings: A case report. Medicine'
  doi: 10.1097/MD.0000000000051825
  credit: 'Extensive esophageal involvement of bullous pemphigoid with endoscopic and histopathologic findings: A case report. Medicine (Baltimore). 2026 Dec 4;105(49):e51825. doi: 10.1097/MD.0000000000051825 (CC BY) — Figure 3.'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13844166/
  asset: PMC-PMC13844166_Figure3
  privacy_check: 현미경 사진 한 패널(B) — 얼굴·이름·병원 표지 없음
  crop: 817,0,1599,589
---

## 판단 — 왜 물집 옆 피부를 하나 더 떼나
- 수포유사천포창(bullous pemphigoid, 수포성 유사천포창)은 주로 노인의 병이다. 두드러기 모양 판이 먼저 생기고 그 위나 멀쩡한 피부에 팽팽한 물집이 돋는다. 아랫배 · 사타구니 · 팔다리 굽힘쪽이 흔한 자리다 [[harrison-22: 62장 p.411]].
- 일반 조직검사는 물집이 표피 아래에 있다는 것까지만 알려 준다. 그것만으로는 다른 표피밑 물집병과 가를 수 없다 [[harrison-22: 62장 p.412]].
- 그래서 검체가 둘이다. 하나는 갓 생긴 물집의 가장자리(H&E), 하나는 물집 옆 피부(직접면역형광검사, direct immunofluorescence)다 [[rastogi-2014: 생검]]. 물집 자체는 형광으로 볼 경계가 이미 벌어진 자리라 피한다.

## 기전 — 붙이는 단백이 다르면 갈라지는 층이 다르다
- 반데스모좀(hemidesmosome)은 기저 각질세포를 기저막에 붙인다. 이곳의 BP180 · BP230 에 항체가 붙으면 보체가 켜지고 비만세포가 터지며 백혈구가 모여 물집이 생긴다 [[harrison-22: 62장 p.412]]. 지붕이 표피 전체라 두껍고 팽팽하다.
- 심상성 천포창(보통천포창, pemphigus vulgaris)의 표적인 데스모글레인(desmoglein)은 표피 세포끼리 붙인다. 표피 안에서 갈라지므로 지붕이 얇아 축 늘어지고 쉽게 터진다 [[harrison-22: 62장 p.409]].
- 식염수 분리 피부(1 M NaCl split skin)는 정상 피부를 일부러 벌려 놓고 환자 혈청을 붙여 보는 검사다. 반데스모좀은 지붕에 남고 제7형 콜라겐은 바닥에 남아서, 붙는 쪽을 보면 표적을 안다.

## 가르는 소견 — 층과 형광이 병을 나눈다
- 표는 「형광 모양 → 식염수 분리 피부」 순서로 읽는다. 세포 표면이면 심상성 천포창, 과립 모양 IgA 면 포진피부염이다. 선 모양 IgG 만 한 번 더 가른다.
- 한 기관 1,125명 자료에서 직접면역형광은 민감도 88.3 %, 특이도 99.2 % 였다. 식염수 분리 피부 간접면역형광은 77.0 % 와 99.9 %, BP180 항체는 70.0 % 와 89.8 % 였다 [[canada-2025: 표 3]]. 그래서 항체 검사 하나로 직접면역형광을 대신하지 않는다.
- 문질러서 벗겨지는 니콜스키징후(Nikolsky sign)는 천포창의 특징이지만, 독성표피괴사용해 같은 병에서도 나온다. 이것만으로 확진하지 않는다 [[harrison-22: 62장 p.409]].

## 권고와 예외
- 첫 치료는 클로베타솔(clobetasol) 도포다. 지침은 가능한 한 이것을 치료의 중심으로 두고, 먹는 스테로이드는 대안으로 둔다 [[eadv-2022]].
- DPP-4 억제제를 쓰는 사람에서 이 병이 더 많았다(OR 1.92). 의심되는 약은 끊고, 치료는 똑같이 한다 [[canada-2025: 약물 관련]].
- 독시사이클린(doxycycline)은 6주 효과가 프레드니솔론보다 낮았지만(74 % 대 91 %, 미리 정한 비열등 범위 안) 1년 동안 심한 이상반응은 적었다(18 % 대 36 %) [[blister-2017]]. 전신 스테로이드를 쓰기 어려울 때 생각할 약이지 첫 답은 아니다.
- 임신 중이나 출산 직후의 가려운 물집은 임신유사천포창이다. 같은 BP180 이 표적이고 기저막에 C3 가 선 모양으로 붙는다 [[harrison-22: 62장 p.412]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 넓게 퍼진 병변의 첫 치료** — 시험 기준: 범위가 넓어도 온몸에 바르는 초강력 국소 스테로이드가 먼저 [[eadv-2022]] [[joly-2002]] / 다른 기준: 해리슨 22판은 좁은 병변만 국소로 조절하고, 넓으면 대개 전신 스테로이드에 듣는다고 쓴다 [[harrison-22: 62장 p.412]] / 왜 다른가: 무작위 시험에서는 넓은 병변도 국소 도포 쪽의 생존율이 높았는데, 해리슨 62장에는 이 시험이 나오지 않는다 / 시험에서는: KMLE 는 고령 · 당뇨병 · 골절 병력이 있으면 온몸 클로베타솔 도포 · USMLE 도 보기에 superpotent topical corticosteroid 가 있으면 그것을 먼저 본다.
- **Z2 새 근거 · 두필루맙(dupilumab)** — 시험 기준: 국소 스테로이드가 먼저이고, 두필루맙은 스테로이드를 줄이는 약 [[canada-2025: 치료]] / 다른 기준: 미국 허가사항에 성인 수포유사천포창이 들어갔다. 줄여 가는 경구 스테로이드와 함께 쓴다 [[fda-dupilumab: 1.8 · 2.10]] / 왜 다른가: 해리슨 22판의 보조약 목록에는 아직 없다. 36주 지속 관해는 18.3 % 대 6.1 % 였지만 차이의 신뢰구간이 0 을 걸친다 [[fda-dupilumab: 14.8]] / 시험에서는: KMLE 는 첫 치료로 고르지 않는다 · USMLE 는 스테로이드를 줄이지 못하는 환자의 다음 약으로 나올 수 있다.
