---
id: cn.endo.thyroid-follicular-cell.tsh-target
type: concept
topic: Endocrinology
see_also: [Pathology, Physiology]
date: 2026-10-26
updated: 2026-12-11
version: 2
outline: h382            # 해리슨 21판 382장 Thyroid Gland Physiology and Testing(내분비내과 책)
confidence: medium
roots: [cn.physio.thyroid-hormone-synthesis.tsh-follicle]
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "갑상샘 여포세포 — 염색 세포를 직접 움직이는 것은 TSH"
objective: "갑상샘 조직 사진에서 염색된 세포를 위치로 여포세포·C 세포로 가르고, 그 세포의 호르몬 생산을 직접 자극하는 신호(TSH·칼슘)를 축의 윗단계 호르몬과 구분해 연결한다"
objective_kind: 기전
condition: 정상 갑상샘 여포세포·C 세포와 시상하부–뇌하수체–갑상샘 축
exams: [usmle, kmle]
summary:
  - "결론: 콜로이드 여포를 고리처럼 둘러싼 양성 세포 = 여포세포 → 호르몬 생산의 직접 자극 = 뇌하수체 전엽 TSH."
  - "시험 단서: 갑상샘 IHC(TPO·Tg)에서 여포 테두리가 갈색 + 「염색 세포를 가장 직접 자극하는 것은?」(TSH, follicular cell)."
  - "왜: TSH 수용체는 여포세포 기저측막의 Gs 결합 수용체다 — TRH 는 그 한 단계 위, 뇌하수체 갑상샘자극세포에 작용한다."
  - "여포 사이에 흩어진 C 세포(칼시토닌)라면 직접 자극은 혈청 칼슘 상승이다. ACTH 는 부신피질의 영양호르몬이다."
  - "TSH 반감기 약 50분 — 한 번 측정으로 충분하지만, 시상하부·뇌하수체 병에서는 TSH 단독으로 기능을 판단하지 않는다."
criteria:
  - id: tsh-secondary-limit
    name: TSH 로 갑상샘 기능을 읽을 때의 한계
    kind: 검사 해석
    population: "갑상샘 기능을 평가하는 성인"
    statement: "정상 TSH 는 드문 예외를 빼면 일차 갑상샘 기능 이상을 배제한다. 그러나 시상하부·뇌하수체 병으로 인한 이차 갑상샘저하증에서는 TSH 가 낮음~정상 상단으로 다양해 낮은 T4 에 「부적절」하므로, 이런 환자에서는 TSH 를 단독 검사로 쓰지 않는다 [[harrison-21: 382장 p.2931]] [[harrison-21: 382장 p.2932]]"
    exceptions: "바이오틴 복용은 면역측정에서 TSH 를 거짓으로 낮춘다 — 검사 전 최소 2일 끊는다 [[harrison-21: 382장 p.2931]]"
    source: harrison-21
    locator: "382장 p.2931–2932 Measurement of thyroid hormones"
    basis: current
    exams: [usmle, kmle]
sources:
  - id: katzung-14
    org: "McGraw-Hill"
    title: "Basic & Clinical Pharmacology, 14th ed. — Ch 37 Hypothalamic & Pituitary Hormones · Ch 40 Gonadal Hormones · Ch 42 Agents That Affect Bone Mineral Homeostasis"
    kind: textbook
    year: 2018
    citation: "Katzung BG (ed). Basic & Clinical Pharmacology, 14e. McGraw-Hill; 2018. 37장 p.669 표 37-1 · 42장 p.778"
    checked_at: 2026-12-11
    checked: "본문 대조(PC, 드라이브 PDF — 2026-12-11 미대조 표시 보강). p.669 표 37-1: ACTH(CRH 자극)의 표적은 부신피질, 산물은 코르티솔. p.778: 칼시토닌은 뼈·신장에서 혈청 칼슘·인을 낮추고 파골세포 골흡수를 억제, 펜타가스트린은 고칼슘혈증처럼 칼시토닌 분비의 강한 자극제(가스트린-칼시토닌의 생리적 관계 시사)"
    verified: text
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 382: Thyroid Gland Physiology and Testing"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 382장 p.2926–2932"
    checked_at: 2026-10-26
    checked: "드라이브 382장 문서 대조 — p.2926: 신경능선(새후체) 유래 C 세포가 칼시토닌을 만들고 샘 전체에 흩어져 있음, 사람 칼슘 항상성에서 역할 작음·수질암과 관련; 여포세포가 Tg 가 많은 콜로이드를 둘러싸고 기저측막은 혈류·정단막은 내강; TSH 가 기저측막 수용체에 결합해 Tg 재흡수·단백분해 → 호르몬 분비; TSH 는 뇌하수체 전엽 갑상샘자극세포가 분비, TRH 가 TSH 의 당 수식을 조절; 「TRH 가 뇌하수체 TSH 생산을 자극하고 TSH 가 갑상샘호르몬 합성·분비를 자극」. p.2927: 정단막에서 TPO·DUOX 로 유기화·짝지음, 갑상샘호르몬이 TRβ2 로 TRH·TSH 를 음성 되먹임, TRH 가 TSH 의 주된 양성 조절자, TSH 반감기 50분·한 번 측정으로 충분. p.2928: TSH-R 은 7회 막관통 GPCR, Gsα → 아데닐산고리화효소 → cAMP, 포스포리파제 C 도 활성; 기능소실 변이 = 형성저하·선천 저하증, 기능획득 변이 = 자율 기능 결절; TSH 가 성장·기능의 주된 호르몬 조절자. p.2931: 정상 TSH 는 드문 예외 외 일차 이상 배제, 바이오틴 간섭. p.2932: 이차 갑상샘저하증에서 TSH 가 낮음~정상 상단으로 부적절 → TSH 단독 사용 금지, TRAb 는 TSH-R 자극 항체"
    verified: text
  - id: guyton-14
    org: "Elsevier"
    title: "Guyton and Hall Textbook of Medical Physiology, 14th ed. — Thyroid Metabolic Hormones"
    kind: textbook
    year: 2021
    citation: "Hall JE, Hall ME. Guyton and Hall Textbook of Medical Physiology, 14e"
    checked_at: 2026-10-26
    checked: "서지만(문항 해설의 근거 목록에서 옮김, 원문 미대조 — 검토 항목). 칼시토닌 분비의 칼슘·가스트린 자극, ACTH 의 부신피질 작용 서술에만 쓴다"
    verified: citation
  - id: hpa-tpo
    org: "Human Protein Atlas"
    title: "TPO — tissue expression, Thyroid gland"
    kind: other
    year: 2026
    url: "https://www.proteinatlas.org/ENSG00000115705-TPO/tissue/Thyroid+gland"
    checked_at: 2026-10-26
    checked: "누리집 대조(PC, 2026-12-11 미대조 표시 보강) — 갑상샘 요약: 샘세포 High, 「갑상샘 샘세포의 뚜렷한 세포질 발현」, 다른 세포형 염색 서술 없음; 항체 HPA007987 · HPA073226 · CAB009587 모두 샘세포 High"
    verified: text
tables:
  - id: thyroid-two-cells
    title: "갑상샘의 두 내분비 세포 — 어디에 있고, 무엇이 직접 움직이나"
    role: comparison
    span: full
    section: "판단 — 위치가 세포를, 세포가 자극을 정한다"
    columns: ["세포", "위치(사진에서)", "표지", "직접 자극", "산물"]
    rows:
      - ["여포세포(follicular cell)", "콜로이드 여포를 한 층으로 둘러쌈 — 갈색 고리", "TPO(정단막)·Tg [[harrison-21: 382장 p.2927]]", "TSH — 기저측막 TSH-R(Gs → cAMP) [[harrison-21: 382장 p.2928]]", "T4·T3 [[harrison-21: 382장 p.2926]]"]
      - ["C 세포(parafollicular cell)", "여포 사이에 하나씩·작은 무리로 흩어짐 [[harrison-21: 382장 p.2926]]", "칼시토닌", "혈청 칼슘 상승(가스트린도) [[katzung-14: 42장 p.778]]", "칼시토닌(사람에서 역할 작음) [[harrison-21: 382장 p.2926]]"]
    note: "사진 문항 순서: ① 양성 세포가 여포 테두리인지 여포 사이인지 본다 ② 그 세포의 수용체(직접 자극)를 붙인다 ③ 질문이 「가장 직접」인지 「축의 맨 위」인지 확인한다."
  - id: thyroid-axis-levels
    title: "축의 단계 — 누가 누구에게 작용하나"
    role: differential
    span: column
    section: "기전 — TRH 에서 TSH, TSH 에서 여포세포로"
    columns: ["호르몬", "만드는 곳", "작용하는 곳"]
    rows:
      - ["TRH", "시상하부", "뇌하수체 전엽 갑상샘자극세포 → TSH [[harrison-21: 382장 p.2927]]"]
      - ["TSH", "뇌하수체 전엽 갑상샘자극세포 [[harrison-21: 382장 p.2926]]", "갑상샘 여포세포 TSH-R [[harrison-21: 382장 p.2928]]"]
      - ["T4·T3", "여포세포", "TRβ2 로 TRH·TSH 음성 되먹임 [[harrison-21: 382장 p.2927]]"]
    note: "「직접」을 묻는 문항에서 정답은 염색된 세포에 수용체가 있는 호르몬이다."
pitfalls:
  - contrast: "TRH vs TSH — 「축의 맨 위가 가장 근본」"
    point: "TRH 는 뇌하수체 갑상샘자극세포의 TSH 생산을 자극하고, 여포세포를 움직이는 것은 TSH 다 [[harrison-21: 382장 p.2927]]. 여포세포에 있는 수용체는 TSH-R 이다 [[harrison-21: 382장 p.2928]] — 「가장 직접」은 한 단계 위가 아니라 그 세포의 수용체로 정한다."
    exception: "질문이 염색 세포가 아니라 뇌하수체 갑상샘자극세포를 무엇이 자극하는지 묻는다면 TRH 가 답이다."
    covers: ["imaging-2026-0341:B"]
  - contrast: "여포세포 vs C 세포 — 칼슘 상승"
    point: "칼슘 상승에 반응해 칼시토닌을 내는 것은 여포 사이에 흩어진 C 세포다 [[harrison-21: 382장 p.2926]] [[katzung-14: 42장 p.778]]. 여포 테두리를 고리처럼 따라가는 염색(TPO)은 여포세포이므로 칼슘은 답이 아니다."
    exception: "칼시토닌 염색처럼 여포 사이의 흩어진 세포만 양성이면 혈청 칼슘 상승이 답이 된다."
    covers: ["imaging-2026-0341:E"]
  - contrast: "가스트린 — C 세포 쪽 자극"
    point: "가스트린은 칼시토닌 분비를 늘리는 C 세포 쪽 자극이다(펜타가스트린이 강한 자극제) [[katzung-14: 42장 p.778]]. 여포세포의 갑상샘호르몬 합성과는 연결되지 않는다."
    covers: ["imaging-2026-0341:A"]
  - contrast: "ACTH — 다른 샘의 영양호르몬"
    point: "ACTH 는 뇌하수체 전엽 호르몬이지만 부신피질을 표적으로 한다 [[katzung-14: 37장 p.669 표 37-1]]. 같은 전엽 호르몬이라는 것만으로 표적이 같지 않다 — 갑상샘 여포세포의 영양호르몬은 TSH 다 [[harrison-21: 382장 p.2928]]."
    covers: ["imaging-2026-0341:C"]
diagram:
  title: "갑상샘 조직 사진 — 염색 세포와 직접 자극"
  nodes:
    - {id: start, kind: start, text: "갑상샘 조직 사진에서 양성(갈색) 세포를 본다"}
    - {id: loc, kind: decision, text: "양성 세포는 어디에 있나?"}
    - {id: info, kind: info, text: "콜로이드 여포 윤곽을 먼저 찾아 위치를 다시 본다"}
    - {id: foll, kind: step, text: "여포 테두리 고리 → 여포세포"}
    - {id: ccell, kind: step, text: "여포 사이 흩어진 세포 → C 세포"}
    - {id: ask, kind: decision, text: "질문이 묻는 단계는?"}
    - {id: tsh, kind: end, text: "직접 자극 = TSH(TSH-R → Gs → cAMP)"}
    - {id: trh, kind: end, text: "윗단계 = TRH(뇌하수체에 작용)"}
    - {id: ca, kind: end, text: "직접 자극 = 혈청 칼슘 상승 → 칼시토닌"}
  edges:
    - {from: start, to: loc}
    - {from: loc, to: foll, label: "여포 테두리"}
    - {from: loc, to: ccell, label: "여포 사이"}
    - {from: loc, to: info, label: "판단 어려움"}
    - {from: info, to: foll, label: "테두리로 확인"}
    - {from: info, to: ccell, label: "여포 사이로 확인"}
    - {from: foll, to: ask}
    - {from: ask, to: tsh, label: "가장 직접"}
    - {from: ask, to: trh, label: "TSH 의 조절"}
    - {from: ccell, to: ca}
diagram_notes:
  - "TPO·Tg·NIS 는 모두 여포세포 단백이다 — 어느 표지든 여포 테두리(또는 콜로이드)가 양성이면 여포세포 쪽이다. 단백별 염색 양상은 cn.endo.thyroid-hormone-synthesis.thyroglobulin-colloid-localization 에서 다룬다."
  - "TSH-R 은 7회 막관통 GPCR 로 Gsα → 아데닐산고리화효소 → cAMP 를 올리고, 포스포리파제 C 도 활성화한다 [[harrison-21: 382장 p.2928]]."
  - "TRH 는 TSH 의 주된 양성 조절자이고, 갑상샘호르몬은 TRβ2 로 TRH·TSH 를 누르는 지배적 조절자다 [[harrison-21: 382장 p.2927]]."
  - "IGF-1·EGF·TGF-β 등 국소 성장인자도 합성에 영향을 주지만 TSH 가 주된 호르몬 조절자다 [[harrison-21: 382장 p.2928]]."
checks:
  - q: "갑상샘 TPO 면역염색에서 콜로이드 여포를 둘러싼 한 층의 세포가 갈색이다. 이 세포의 호르몬 생산을 가장 직접 자극하는 것은?"
    a: "TSH — 염색 세포는 여포세포이고, 기저측막 TSH-R(Gs-cAMP)에 TSH 가 결합한다."
  - q: "TRH 가 「가장 직접」의 답이 아닌 이유는?"
    a: "TRH 는 뇌하수체 갑상샘자극세포에 작용해 TSH 를 내게 하는 한 단계 위 호르몬이다."
  - q: "여포 사이에 흩어진 세포만 양성인 사진에서 그 세포의 직접 자극은?"
    a: "혈청 칼슘 상승 — C 세포가 칼시토닌을 낸다."
  - q: "TSH-R 의 기능획득 체세포 변이가 여포세포에 생기면?"
    a: "그 세포가 클론 증식해 자율 기능 결절이 된다."
variants:
  - id: v1
    of: imaging-2026-0341
    flip: true
    changed: "양성 세포를 「콜로이드 여포를 고리처럼 둘러싼 세포(TPO)」에서 「여포 사이 간질에 하나씩·작은 무리로 흩어진 세포(칼시토닌)」로 바꿈 → 직접 자극이 TSH 에서 혈청 칼슘 상승으로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 양성 세포가 여포 사이에 있다"
    stem: "A 58-year-old woman undergoes right thyroid lobectomy for a 2-cm follicular nodule. Serum thyroid-stimulating hormone and calcium concentrations are within normal limits. A section of the uninvolved thyroid is stained by immunohistochemistry for a peptide hormone. The follicular epithelium lining the colloid-filled follicles is unstained; positive cells lie singly and in small clusters in the interstitium between follicles. Secretion by the stained cells is most directly stimulated by which of the following?"
    choices: ["A. Thyroid-stimulating hormone from the anterior pituitary", "B. A rise in serum ionized calcium concentration", "C. Thyrotropin-releasing hormone acting directly on the gland", "D. Parathyroid hormone acting on bone", "E. Adrenocorticotropic hormone from the anterior pituitary"]
    answer: "B"
    explanation: "Cells scattered between the follicles, with the follicular epithelium negative, are parafollicular C cells, which make calcitonin [[harrison-21: 382장 p.2926]]; their secretion rises with serum calcium [[katzung-14: 42장 p.778]]. In the original item the stain outlined each follicle (follicular cells, thyroid peroxidase), so TSH acting on the follicular-cell TSH receptor was the answer [[harrison-21: 382장 p.2928]] — moving the positive cells from the follicle rim to the interstitium is the single change that switches the answer. TRH acts on pituitary thyrotropes, and ACTH targets the adrenal cortex."
    kind: application
  - id: v2
    of: imaging-2026-0341
    flip: false
    changed: "나이·성별·수술 이유(우연 발견 결절 → 갑상샘 주변 부갑상샘 선종 수술 중 생검)·염색 대상(TPO → 타이로글로불린)·물음 표현을 바꾸고 「여포를 둘러싼 세포가 양성」은 그대로 → 답은 여전히 TSH"
    context: "겉모습만 바꾸고 답은 같은 변형 — 다른 여포세포 표지"
    stem: "During parathyroidectomy for a parathyroid adenoma, a small wedge of adjacent normal thyroid is removed from a 45-year-old woman. Immunohistochemistry for thyroglobulin shows strong staining of the single layer of cuboidal cells that line each colloid-filled follicle, with weaker staining of the colloid; cells in the interstitium between follicles are negative. Binding of which of the following to a receptor on the basolateral membrane of the stained cells most directly increases their hormone synthesis?"
    choices: ["A. Thyrotropin-releasing hormone", "B. Calcitonin", "C. Thyroid-stimulating hormone", "D. Parathyroid hormone", "E. Somatostatin"]
    answer: "C"
    explanation: "The stained cells line the colloid follicles, so they are follicular cells whatever the marker (thyroglobulin or thyroid peroxidase) [[harrison-21: 382장 p.2926]]. TSH binds its Gs-coupled receptor on their basolateral membrane, raising cAMP and driving thyroglobulin reabsorption and hormone release [[harrison-21: 382장 p.2926]] [[harrison-21: 382장 p.2928]]. TRH acts one step higher on pituitary thyrotropes [[harrison-21: 382장 p.2927]]; somatostatin suppresses TSH secretion rather than stimulating the gland [[harrison-21: 382장 p.2927]]; calcitonin is the product of C cells, and PTH acts on bone and kidney."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/hpa-tpo_21449_b_2_5.jpg
  kind: histology
  at: 가르는 소견 — 여포 테두리 vs 여포 사이
  shows: 갑상샘 TPO 면역염색 — 여포를 둘러싼 샘세포(여포세포)가 갈색
  look_for:
  - 콜로이드 여포마다 테두리를 따라가는 갈색 고리
  - 여포 사이 간질 세포는 파란색(음성)
  label: 'Thyroid gland, TPO 면역조직화학 — 병리의사 주석(항체·조직 요약) Glandular cells: high'
  label_basis: dataset_expert
  reference: 조직 종류·표본 진단 = 표본 기록(병리의사 SNOMED 주석), 세포별 염색 강도 = HPA 병리의사 주석(이 항체·조직의 요약 — 사진 한 장 단위가 아님)
  paper: Uhlén M 외. Tissue-based map of the human proteome. Science 2015;347:1260419
  doi: 10.1126/science.1260419
  credit: Human Protein Atlas, TPO / Thyroid gland (CC BY 4.0), https://images.proteinatlas.org/7987/21449_B_2_5.jpg
  license: Creative Commons Attribution 4.0 International
  url: https://www.proteinatlas.org/ENSG00000115705-TPO/tissue/Thyroid+gland
  asset: HPA-TPO_21449_B_2_5
  paper_cited_by: 14435
  from_question: imaging-2026-0341
---

## 판단 — 위치가 세포를, 세포가 자극을 정한다
- 갑상샘에는 내분비 세포가 둘이다. 콜로이드를 둘러싼 **여포세포(follicular cell)** 는 T4·T3 를 만들고, 여포 사이에 흩어진 **C 세포(parafollicular cell)** 는 칼시토닌을 만든다 [[harrison-21: 382장 p.2926]].
- TPO 는 여포세포 정단막의 효소라 [[harrison-21: 382장 p.2927]] 염색이 여포마다 갈색 고리를 그린다 — 그 세포의 수용체는 기저측막의 TSH 수용체(TSH-R)다 [[harrison-21: 382장 p.2926]].
- 「가장 직접」은 그 세포에 수용체가 있는 호르몬이다. TRH 는 TSH 를 거쳐서만 여포세포에 닿는다 [[harrison-21: 382장 p.2927]].

## 기전 — TRH 에서 TSH, TSH 에서 여포세포로
시상하부 TRH 가 뇌하수체 전엽 갑상샘자극세포의 TSH 생산을 자극하고, TSH 가 갑상샘호르몬 합성·분비를 자극한다. 갑상샘호르몬은 TRβ2 를 통해 TRH·TSH 를 누르며, 축의 「설정점」은 TSH 가 정한다 [[harrison-21: 382장 p.2927]].
- **여포세포 안**: TSH-R 은 7회 막관통 G 단백 결합 수용체로 Gsα → 아데닐산고리화효소 → cAMP 를 올리고 포스포리파제 C 도 활성화한다 [[harrison-21: 382장 p.2928]]. TSH 가 결합하면 내강의 Tg 가 다시 흡수되고 세포 안에서 분해되어 호르몬이 혈류로 나간다 [[harrison-21: 382장 p.2926]].
- **수용체 변이가 증명한다**: 기능소실 변이는 갑상샘 형성저하·선천 갑상샘저하증, 기능획득 변이는 자율 기능 결절·가족성 갑상샘항진증을 만든다. 그레이브스병의 갑상샘자극 항체(TSI)도 같은 수용체를 자극한다 [[harrison-21: 382장 p.2928]].
- **다른 조절자**: IGF-1·EGF·TGF-β 같은 국소 성장인자도 합성에 영향을 주지만 주된 호르몬 조절자는 TSH 다 [[harrison-21: 382장 p.2928]].

## 가르는 소견 — 여포 테두리 vs 여포 사이
- **여포세포 표지(TPO·Tg)**: 여포를 한 층으로 둘러싼 입방상피가 양성, 여포 사이 간질은 음성. 문항 사진도 이 양상이다(HPA 병리의사 주석: 샘세포 강양성) [[hpa-tpo: 갑상샘 조직 요약]].
- **C 세포 표지(칼시토닌)**: 여포 사이에 하나씩·작은 무리로 흩어진 세포만 양성. C 세포는 샘 위 1/3 과 아래 2/3 경계에 가장 많다 [[harrison-21: 382장 p.2926]].
- **배경 수치의 한계**: 정상 TSH·칼슘은 판단을 바꾸지 않는다 — 질문은 염색된 세포를 「무엇이」 움직이는지다. 정상 TSH 는 일차 갑상샘 이상을 대개 배제하지만, 시상하부·뇌하수체 병에서는 TSH 가 낮은 T4 에 부적절하게 낮음~정상이어서 TSH 단독으로 기능을 판단하지 않는다 [[harrison-21: 382장 p.2931]] [[harrison-21: 382장 p.2932]].

## 권고와 예외
- 「위치 → 세포 → 수용체 → 질문의 단계」 순서로 읽는다: 여포 테두리 = 여포세포 = TSH, 여포 사이 = C 세포 = 칼슘.
- TSH 는 반감기가 약 50분이라 한 번 측정으로 혈중 농도를 평가할 수 있다 [[harrison-21: 382장 p.2927]]. 바이오틴은 면역측정에서 TSH 를 거짓으로 낮추므로 검사 전 최소 2일 끊는다 [[harrison-21: 382장 p.2931]].
- 임신 초기 hCG 는 TSH-R 에 약하게 결합해 TSH 를 낮춘다 — 여포세포를 자극할 수 있는 다른 리간드의 예다 [[harrison-21: 382장 p.2929]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 382장 p.2926~2932)

## (심화) 왜 한 장기에 두 축인가
여포세포와 C 세포는 기원이 다르다. 여포세포는 TTF-1·PAX-8 같은 전사인자로 Tg·TPO·NIS·TSH-R 을 함께 켜는 갑상샘 고유 세포이고 [[harrison-21: 382장 p.2926]], C 세포는 새후체에서 온 신경능선 세포다 [[harrison-21: 382장 p.2926]]. 그래서 여포세포는 뇌하수체 축(TSH)의 지배를, C 세포는 혈중 칼슘이라는 다른 신호를 따른다. 사진에서 어느 구획이 양성인지가 곧 어느 축의 질문인지를 알려 준다.
