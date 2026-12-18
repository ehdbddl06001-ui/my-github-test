---
id: cn.path.ihc-lineage-markers.gata3-breast-urothelial-origin
type: concept
topic: Hematology-Oncology
see_also: [Pathology, Urology]
date: 2026-09-23
updated: 2026-12-18
version: 3
roots_none: "이 단원 자체가 관강 계통 전사인자라는 기초 기전을 다루는 병리 단원(discipline: pathology)이라 그 아래로 내려갈 별도 기초 기전이 없다 — 판단은 「어느 질문의 표지인가」(계통 vs 치료 예측 vs 증식)로 갈린다"
outline: h92             # 해리슨 21판 92장 Carcinoma of Unknown Primary — Role of IHC Analysis(혈액종양내과 책)
discipline: pathology      # 학문 꼬리표 — 학문별 책 목차의 「다른 책에 실린 단원」에 적힌다(2026-11-21)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "GATA3 — 기원을 묻는 계통 표지, 치료 예측이 아니다"
objective: "유방 조직 면역조직화학에서 관강 상피세포 핵에 국한된 염색을 읽고, 관강 분화 아연손가락 전사인자 GATA3 의 진단적 용도가 원발 불명 전이암의 유방(·요로상피) 기원 확인임을, 치료 반응 예측 표지(ER·HER2)·증식 표지(Ki-67)·근상피 표지(p63 등, 상피내암 vs 침윤암)와 염색 위치·질문의 종류로 구별한다"
objective_kind: 기전
condition: 유방 관강 상피의 계통 표지(GATA3) — 원발 불명 전이암의 면역조직화학
exams: [usmle, kmle]
summary:
  - "결론: GATA3 의 진단적 용도 = 원발 불명 전이암의 유방(·요로상피) 기원 확인(계통 표지)."
  - "시험 단서: 관강 상피 핵만 갈색·근상피 음성 + 요로상피·T 세포에도 있는 아연손가락 전사인자(lineage marker)."
  - "왜: 관강 세포 계통을 유지하는 전사인자라 분화가 떨어져도 남는다 — 무엇에 반응하나가 아니라 어디서 왔나를 말한다."
  - "ER·HER2 = 치료 반응 예측, Ki-67 = 증식 분율, p63·calponin 근상피 표지 = 상피내암 vs 침윤암."
  - "관강 핵 염색만으로 ER 과 GATA3 를 가르지 못한다 — 발문이 밝힌 분자 정체가 결정 단서다."
criteria:
  - id: cup-ihc-principle
    name: 원발 불명 암에서 IHC 의 쓰임
    kind: 검사 원칙
    population: "생검으로 확인된 원발 불명 상피성 암"
    statement: "IHC 는 종양 계통을 정의하는 데 쓰며, 많이 할수록 좋은 것이 아니라 임상·영상과 함께 골라 쓴다. 단일 염색은 100 % 민감·특이하지 않으며 여러 염색의 동시 발현 양상이 개별 염색보다 낫다 [[harrison-21: 92장 p.717–718]]"
    exceptions: "분화가 나쁘면 알려진 원발에서도 대표 표지의 민감도가 떨어진다 [[harrison-21: 92장 p.717]]"
    source: harrison-21
    locator: "92장 p.717–718 Role of IHC Analysis, Table 92-2"
    basis: current
    exams: [usmle, kmle]
  - id: axillary-cup
    name: 겨드랑이 림프절만 침범한 여성의 원발 불명 선암
    kind: 치료 원칙
    population: "겨드랑이 림프절 선암·암종만 있는 여성"
    statement: "대개 병리 소견에 따라 2·3기 유방암으로 치료한다. 치료 전 형태·유방 IHC 표지(ER·mammaglobin·GCDFP-15·GATA3·HER2)로 유방암 양상인지 확인한다. 유방촬영·초음파가 음성이면 유방 MRI 를 한다 [[harrison-21: 92장 p.720]]"
    exceptions: "항암·호르몬 치료는 나이·림프절 부담·호르몬 수용체·HER2 상태로 정한다 — GATA3 양성 자체는 치료를 정하지 않는다 [[harrison-21: 92장 p.720]]"
    source: harrison-21
    locator: "92장 p.720 Women with Isolated Axillary Adenopathy"
    basis: current
    exams: [usmle]
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 92: Carcinoma of Unknown Primary"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 92장 p.716–720"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 문서, 92장) — p.716: CUP 정의(표준 평가 뒤에도 원발 부위 미상, 전체 악성종양의 3–5 %). p.717: IHC 는 종양 계통을 정하는 과산화효소 표지 항체, 많이 할수록 좋은 것이 아님, 단일 염색은 100 % 민감·특이하지 않음, 분화 불량이면 민감도 저하, PSA·Tg 가 가장 특이; CK7/CK20, CDX-2·TTF-1 은 핵 전사인자 염색; 겨드랑이 림프절 여성은 유방촬영, 음성이면 유방 MRI. p.718: GATA3 는 유방 원발이 우려될 때 점점 더 쓰이며 특히 삼중음성·화생성 유방암(유선 기원의 내분비 표지 없음)의 전이에서 유용; 요로상피 기원 표지로는 UROIII·고분자량 CK·thrombomodulin·CK20 을 듦; 여러 염색의 양상이 개별 염색보다 나음; Table 92-2 유방 = ER·GCDFP-15·mammaglobin·HER2·GATA3, 요로상피 = CK7·CK20·thrombomodulin·uroplakin III, SCC = p63·p40·CK5/6. p.720: 겨드랑이 림프절만 침범한 여성은 유방암 2·3기로 치료, 항암·호르몬 치료는 호르몬 수용체·HER2 상태 등으로 정함, 치료 전 유방 IHC(ER·mammaglobin·GCDFP-15·GATA3·HER2)로 유방암 양상 확인. 이 장은 GATA3 를 요로상피 표지 목록에 넣지 않는다 — 시험 쟁점 절 참조. Ki-67·근상피 표지·ER 의 예측 역할 세부는 이 장에 없다"
    verified: text
  - id: miettinen-2014
    org: "American Journal of Surgical Pathology"
    title: "GATA3: a multispecific but potentially useful marker in surgical pathology — a systematic analysis of 2500 epithelial and nonepithelial tumors"
    kind: review
    year: 2014
    citation: "Miettinen M, McCue PA, Sarlomo-Rikala M, et al. Am J Surg Pathol 2014;38(1):13-22"
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=Miettinen+GATA3+multispecific+marker+surgical+pathology"
    checked_at: 2026-09-23
    checked: "서지만(문항 해설 근거 목록에서 옮김, 원문 미대조 — 검토 항목). 이 컨테이너는 PubMed 접근이 막혀 있어 url 은 서지 검색 주소다. GATA3 의 요로상피·T 세포 발현, 유방·요로상피암에서의 양성률 서술에 쓴다"
    verified: citation
  - id: kouros-mehr-2006
    org: "Cell"
    title: "GATA-3 maintains the differentiation of the luminal cell fate in the mammary gland"
    kind: other
    year: 2006
    citation: "Kouros-Mehr H, Slorach EM, Sternlicht MD, Werb Z. Cell 2006;127(5):1041-1055"
    url: "https://pubmed.ncbi.nlm.nih.gov/?term=GATA-3+maintains+the+differentiation+of+the+luminal+cell+fate+in+the+mammary+gland"
    checked_at: 2026-09-23
    checked: "서지만(문항 해설 근거 목록에서 옮김, 원문 미대조 — 검토 항목). 관강 세포 운명 유지 서술에만 쓴다"
    verified: citation
  - id: robbins-10
    org: "Elsevier"
    title: "Robbins & Cotran Pathologic Basis of Disease, 10th ed. — The Breast (prognostic and predictive markers); Neoplasia"
    kind: textbook
    year: 2020
    citation: "Kumar V, Abbas AK, Aster JC (eds). Robbins & Cotran Pathologic Basis of Disease, 10e. ch. The Breast"
    checked_at: 2026-09-23
    checked: "서지만(문항 해설 근거 목록에서 옮김, 원문 미대조 — 검토 항목). 근상피 표지(p63·calponin·평활근 미오신 중쇄)·Ki-67·HER2 막 염색 서술에 쓴다"
    verified: citation
  - id: hpa-gata3
    org: "Human Protein Atlas"
    title: "GATA3 — Breast tissue immunohistochemistry"
    kind: other
    year: 2026
    url: "https://www.proteinatlas.org/ENSG00000107485-GATA3/tissue/Breast"
    checked_at: 2026-09-23
    checked: "문항 attribution 의 영상 출처(140542_B_2_4). 페이지는 이 컨테이너에서 열지 않았다 — 염색 양상은 문항 작성자 판독을 따른다"
    verified: citation
tables:
  - id: breast-ihc-questions
    title: "유방 병리의 면역조직화학 — 표지마다 묻는 질문이 다르다"
    role: comparison
    span: full
    section: "기전에서 소견으로"
    columns: ["묻는 질문", "표지", "정체", "염색 위치·양상", "근거"]
    rows:
      - ["이 전이암은 어디서 왔나(계통)", "GATA3", "관강 분화 아연손가락 전사인자, 요로상피·T 세포에도 발현", "관강 상피 핵, 균일; 근상피·기질 음성", "[[harrison-21: 92장 p.718]] [[?miettinen-2014]]"]
      - ["내분비 치료가 듣나(예측)", "에스트로겐 수용체(ER)", "에스트라디올이 활성화하는 핵 스테로이드 수용체", "관강 상피 핵(정상 유방에서도)", "[[harrison-21: 92장 p.720]]"]
      - ["항 HER2 치료가 듣나(예측)", "HER2", "막 성장인자 수용체(티로신키나아제)", "세포막 둘레", "[[harrison-21: 92장 p.718]] [[?robbins-10]]"]
      - ["얼마나 빨리 자라나(증식)", "Ki-67", "세포주기 중인 세포의 핵 단백", "흩어진 일부 핵(백분율로 보고)", "[[?robbins-10]]"]
      - ["기저막을 넘었나(상피내 vs 침윤)", "p63·calponin·평활근 미오신 중쇄", "근상피 표지", "관 바깥 근상피층 — 상피내암 주위엔 남고 침윤암 주위엔 없음", "[[?robbins-10]]"]
    note: "해리슨 92장 Table 92-2 는 유방 원발 양상 표지로 ER·GCDFP-15·mammaglobin·HER2·GATA3 를 함께 든다 — ER·HER2 도 계통의 단서가 될 수 있지만, 시험에서 이 둘의 「용도」를 물으면 치료 예측이다."
  - id: gata3-vs-er
    title: "GATA3 vs ER — 둘 다 관강 핵이 갈색일 때"
    role: differential
    span: column
    section: "가르는 소견 — 같은 조직, 다른 질문"
    columns: ["구분", "GATA3", "ER"]
    rows:
      - ["분자 종류", "아연손가락 전사인자(GATA 모티프)", "핵 스테로이드 호르몬 수용체"]
      - ["유방 밖 발현", "요로상피·T 세포 [[?miettinen-2014]]", "자궁내막 등 호르몬 표적 조직"]
      - ["ER 음성 유방암", "삼중음성에서도 쓸모 [[harrison-21: 92장 p.718]]", "음성(정의상)"]
      - ["진단적 용도", "계통(유방·요로상피 기원)", "내분비 치료 반응 예측"]
    note: "사진만으로는 둘을 가를 수 없다 — 발문의 분자 정체·조직 분포가 단서다."
pitfalls:
  - contrast: "계통 표지 vs 근상피 표지 — 「유방 표지면 상피내암·침윤암 감별에도 쓰인다」"
    point: "상피내암과 침윤암은 관을 둘러싼 근상피층이 남아 있는가로 가른다. 그래서 그 감별에는 근상피를 물들이는 표지(p63·calponin·평활근 미오신 중쇄)가 필요하다 [[?robbins-10]]. 관강 세포 핵만 물들고 근상피가 음성인 표지(GATA3)는 그 층을 그려 낼 수 없으므로, 염색이 「안쪽 관강층」인지 「바깥 근상피층」인지가 두 용도를 가른다."
    exception: "염색이 관의 바깥 기저층을 따라 한 줄로 두르고 관강 세포는 음성이면 근상피 표지이며, 이때는 상피내 vs 침윤 판단이 답이다."
    covers: ["imaging-2026-0102:B"]
  - contrast: "GATA3 vs ER — 「관강 핵 염색 = ER」"
    point: "ER 도 정상 유방 관강 핵을 물들인다. 그러나 발문이 요로상피·T 세포에도 있는 아연손가락 전사인자라고 정체를 밝히면 GATA3 이고, 그 용도는 치료 예측이 아니라 계통이다 [[harrison-21: 92장 p.718]]. 친숙한 표지로 달려가기 전에 발문의 생물학을 읽는다."
    exception: "발문이 에스트라디올로 활성화되는 핵 스테로이드 수용체를 말하면 ER 이며 답은 내분비 치료 반응 예측이다 [[harrison-21: 92장 p.720]]."
    covers: ["imaging-2026-0102:D"]
  - contrast: "GATA3 vs Ki-67 — 둘 다 핵"
    point: "Ki-67 은 계통과 무관하게 분열 중인 세포 핵에만 있어 흩어진 일부 핵이 양성이다. 관강 세포 거의 전부가 고르게 물드는 계통 제한 염색은 증식 표지가 아니다 [[?robbins-10]]."
    covers: ["imaging-2026-0102:A"]
  - contrast: "GATA3 vs HER2 — 핵 vs 막"
    point: "HER2 는 막 수용체라 세포막 둘레가 물든다. 핵 염색이면 HER2 가 아니다 [[?robbins-10]]."
    covers: ["imaging-2026-0102:E"]
diagram:
  title: "유방 조직 IHC — 이 표지의 용도는?"
  nodes:
    - {id: start, kind: start, text: "유방·전이 병소 조직 — 한 단백질 면역염색"}
    - {id: where, kind: decision, text: "갈색은 어디에 있는가?"}
    - {id: her2, kind: end, text: "HER2 — 항 HER2 치료 반응 예측"}
    - {id: myo, kind: end, text: "근상피 표지 — 상피내암 vs 침윤암"}
    - {id: nuc, kind: decision, text: "핵 염색은 어떻게 퍼져 있는가?"}
    - {id: ki67, kind: end, text: "Ki-67 — 증식 분율 추정"}
    - {id: ident, kind: decision, text: "발문이 밝힌 분자 정체는?"}
    - {id: info, kind: info, text: "정체 없음 — 사진만으로 ER·GATA3 구분 불가"}
    - {id: er, kind: end, text: "ER — 내분비 치료 반응 예측"}
    - {id: gata3, kind: end, text: "GATA3 — 전이암의 유방·요로상피 기원 확인"}
  edges:
    - {from: start, to: where}
    - {from: where, to: her2, label: "세포막 둘레"}
    - {from: where, to: myo, label: "관 바깥 기저층"}
    - {from: where, to: nuc, label: "핵"}
    - {from: nuc, to: ki67, label: "흩어진 일부 핵"}
    - {from: nuc, to: ident, label: "관강 세포 균일"}
    - {from: ident, to: info, label: "정체 정보 없음"}
    - {from: ident, to: er, label: "스테로이드 수용체"}
    - {from: ident, to: gata3, label: "공유 전사인자"}
    - {from: info, to: er, label: "호르몬 표적 분포"}
    - {from: info, to: gata3, label: "요로상피·T 세포 분포"}
diagram_notes:
  - "갈색의 자리: 세포막 둘레 = HER2(trastuzumab 반응 예측) · 관 바깥 근상피층(관강 음성) = p63·calponin 등 근상피 표지 · 핵 = 아래 분포로 가른다."
  - "핵 분포: 흩어진 일부 핵 = Ki-67 · 관강 세포 거의 전부 균일 = ER 또는 GATA3. 정체 — 에스트라디올 핵 스테로이드 수용체 = ER, 요로상피·T 세포에도 있는 아연손가락 전사인자 = GATA3."
  - "정체가 발문에 없으면 다른 조직 분포·분자 설명을 찾는다(자궁내막 등 호르몬 표적 = ER, 요로상피·T 세포 = GATA3)."
  - "해리슨 92장은 GATA3 를 유방 원발 표지로 들고, 요로상피 표지로는 UROIII·고분자량 CK·thrombomodulin·CK20 을 든다 — 요로상피 기원에서 GATA3 의 자리는 병리 문헌 근거다(시험 쟁점 절) [[harrison-21: 92장 p.718]] [[?miettinen-2014]]."
  - "단일 염색은 100 % 민감·특이하지 않다 — 실제 CUP 판단은 CK7/CK20 과 여러 계통 표지의 조합으로 한다 [[harrison-21: 92장 p.717–718]]."
  - "GATA3 양성 자체가 치료를 정하지 않는다 — 유방암으로 치료할 때도 호르몬 수용체·HER2 상태로 약을 고른다 [[harrison-21: 92장 p.720]]."
checks:
  - q: "정상 유방에서 관강 상피 핵만 물들고 근상피·기질은 음성, 요로상피·T 세포에도 발현되는 아연손가락 전사인자는? 진단적 용도는?"
    a: "GATA3 — 원발 불명 전이암의 유방(·요로상피) 기원 확인."
  - q: "상피내암과 침윤암을 가르는 표지는 어느 세포를 물들이나?"
    a: "관 바깥의 근상피 세포(p63·calponin·평활근 미오신 중쇄) — 상피내암 주위에 남고 침윤암 주위엔 없다."
  - q: "ER 음성 유방암의 겨드랑이 전이에서 유방 기원을 뒷받침하는 데 GATA3 가 특히 쓸모 있는 이유는?"
    a: "삼중음성·화생성 유방암은 내분비 표지가 없지만 GATA3 는 남아 있는 경우가 많아서다(해리슨 92장 p.718)."
  - q: "ER·HER2·Ki-67 은 각각 무엇을 묻는 표지인가?"
    a: "ER = 내분비 치료 반응 예측, HER2 = 항 HER2 치료 반응 예측, Ki-67 = 증식 분율."
variants:
  - id: v1
    of: imaging-2026-0102
    flip: true
    changed: "발문의 단백질 정체를 「요로상피·T 세포에도 있는 아연손가락 전사인자」에서 「에스트라디올이 결합해 활성화되는, 자궁내막에도 있는 핵 스테로이드 수용체」로 바꿈 → 표지가 GATA3 에서 ER 로 바뀌어 답이 「전이암의 기원 확인」에서 「내분비 치료 반응 예측」으로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 단백질의 정체가 스테로이드 수용체"
    stem: "A 39-year-old woman has a benign fibroadenoma excised. Adjacent normal breast tissue in the specimen is stained by immunohistochemistry for a ligand-activated nuclear steroid hormone receptor whose physiologic ligand is estradiol and which is also abundant in the endometrium. The photomicrograph shows brown nuclear staining of many luminal epithelial cells lining the ducts and lobules, with unstained myoepithelial cells and stroma. In the pathology report of an invasive breast carcinoma, the result of this stain is used mainly for which of the following?"
    choices: ["A. Identifying breast or urothelial origin of a metastatic carcinoma of unknown primary", "B. Estimating the proliferation rate of the tumor", "C. Predicting benefit from endocrine therapy such as tamoxifen or an aromatase inhibitor", "D. Predicting benefit from trastuzumab", "E. Demonstrating loss of the myoepithelial layer around invasive tumor"]
    answer: "C"
    explanation: "The stain pattern (luminal nuclei, myoepithelium and stroma negative) is the same as in the original item, but the stem now defines the protein as an estradiol-activated nuclear steroid receptor — estrogen receptor. Its role in breast cancer is predictive: hormone receptor status, together with HER2, determines whether endocrine therapy is used [[harrison-21: 92장 p.720]]. In the original item the protein was a zinc-finger transcription factor shared with urothelium and T cells (GATA3), whose role is lineage. Because the image alone cannot separate the two, the identity given in the stem changes the answer. HER2 is membranous and predicts trastuzumab benefit, Ki-67 marks cycling cells, and myoepithelial markers outline the basal layer [[?robbins-10]]."
    kind: application
  - id: v2
    of: imaging-2026-0102
    flip: false
    changed: "환자(61세 여성, 겨드랑이 림프절 전이암·유방촬영 음성·ER/HER2 음성)·조직(전이 림프절)·발문 방식(용도 대신 가장 도움이 될 판단)을 바꾸고 「관강형 핵 염색 + 요로상피·T 세포에 발현되는 아연손가락 전사인자」는 그대로 → 답은 여전히 기원(계통) 확인"
    context: "겉모습만 바꾸고 답은 같은 변형 — 겨드랑이 림프절의 원발 불명 선암"
    stem: "A 61-year-old woman has a firm 2.5-cm left axillary lymph node. Mammography and breast ultrasound show no mass. Excisional biopsy shows metastatic adenocarcinoma that is negative for estrogen receptor, progesterone receptor, and HER2. The tumor is stained for a zinc-finger transcription factor that is also expressed in urothelium and in T lymphocytes and that, in normal breast, is confined to the nuclei of luminal epithelial cells. The tumor nuclei are strongly positive. This result most directly helps with which of the following?"
    choices: ["A. Selecting trastuzumab as adjuvant therapy", "B. Confirming that the metastasis is compatible with a breast primary", "C. Showing that the primary tumor is still confined within the basement membrane", "D. Selecting an aromatase inhibitor as adjuvant therapy", "E. Measuring the fraction of tumor cells in the cell cycle"]
    answer: "B"
    explanation: "The age, tissue (a lymph node metastasis rather than normal breast), and question wording differ, but the decisive clue is unchanged: a zinc-finger transcription factor of luminal breast epithelium shared with urothelium and T cells is GATA3, a lineage marker. Harrison notes that GATA3 is increasingly used in carcinoma of unknown primary when a breast primary is suspected and is especially useful for triple-negative and metaplastic carcinomas, which lack endocrine markers of mammary origin; in women with isolated axillary adenopathy the pathology should be verified as a breast profile, and breast MRI follows negative mammography and ultrasound [[harrison-21: 92장 p.717–720]]. GATA3 positivity does not choose drugs — trastuzumab and aromatase inhibitors depend on HER2 and hormone-receptor status, both negative here [[harrison-21: 92장 p.720]]."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/hpa-gata3_140542_b_2_4.jpg
  kind: histology
  at: 기전에서 소견으로
  shows: 유방 GATA3 면역염색 — 관 상피세포의 핵이 갈색
  look_for:
  - 갈색은 세포질이 아니라 핵에만 — 전사인자
  - 관강 쪽 상피는 양성, 지방·근상피는 음성(병리 주석)
  label: 'Breast, GATA3 면역조직화학 — 병리의사 주석(항체·조직 요약) Adipocytes: not detected; Glandular cells: high; Myoepithelial cells: not detected'
  label_basis: dataset_expert
  reference: 조직 종류·표본 진단 = 표본 기록(병리의사 SNOMED 주석), 세포별 염색 강도 = HPA 병리의사 주석(이 항체·조직의 요약 — 사진 한 장 단위가 아님)
  paper: Uhlén M 외. Tissue-based map of the human proteome. Science 2015;347:1260419
  doi: 10.1126/science.1260419
  credit: Human Protein Atlas, GATA3 / Breast (CC BY 4.0), https://images.proteinatlas.org/16217/140542_B_2_4.jpg
  license: Creative Commons Attribution 4.0 International
  url: https://www.proteinatlas.org/ENSG00000107485-GATA3/tissue/Breast
  asset: HPA-GATA3_140542_B_2_4
  paper_cited_by: 14435
  from_question: imaging-2026-0102
---


## 기전 — 관강 계통 전사인자는 핵에 남는다
원발 불명 암(CUP)은 생검으로 확인된 악성종양이지만 표준 평가 뒤에도 원발 부위를 모르는 경우로, 전체 악성종양의 3–5 %다 [[harrison-21: 92장 p.716]]. 이 정리본의 목표는 CUP 의 치료가 아니라, **유방 관강 상피 핵을 물들이는 전사인자 GATA3 가 병리 진단에서 무엇을 묻는 표지인지 — 계통(기원) — 를, 치료 예측·증식·구조 표지와 구별하는 것**이다.

**정상 유방의 두 층.** 유관과 소엽 선방은 안쪽의 관강 상피세포와 바깥의 근상피세포 두 층으로 이루어지고, 그 밖을 기저막과 기질이 둘러싼다. 관강 세포 계통의 분화를 정하고 유지하는 전사인자가 GATA3 다 [[?kouros-mehr-2006]]. 전사인자는 DNA 에 붙어 일하므로 **핵**에 있고, 관강 세포에만 있으므로 근상피·기질은 음성이다. GATA3 는 요로상피와 T 림프구(Th2 분화)에도 발현된다 [[?miettinen-2014]].

**종양이 되어도 계통은 남는다.** 암세포는 분화 정도가 떨어져도 자신이 유래한 조직의 계통 전사인자를 흔히 유지한다. 그래서 전이 병소에서 계통 전사인자를 보면 원발을 짐작할 수 있다 — 폐·갑상샘의 TTF-1, 장의 CDX-2 처럼 핵에 물드는 전사인자가 CUP 판단의 뼈대다 [[harrison-21: 92장 p.717]]. GATA3 는 유방 원발이 의심될 때 쓰이며, 특히 ER 등 내분비 표지를 잃은 삼중음성·화생성 유방암의 전이에서 유방 기원을 뒷받침한다 [[harrison-21: 92장 p.718]].

**같은 조직, 다른 질문.** 같은 유방암 조직에서 ER·HER2 는 「이 종양이 어떤 치료에 반응하나」를 묻는다 — 유방암의 항암·호르몬 치료는 호르몬 수용체·HER2 상태로 정한다 [[harrison-21: 92장 p.720]]. Ki-67 은 분열 중인 세포 비율, 근상피 표지는 종양이 기저막을 넘었는지를 묻는다 [[?robbins-10]].

## 기전에서 소견으로
- **관강 상피 핵이 고르게 갈색, 근상피·기질 음성** — 관강 계통의 핵 단백(GATA3 또는 ER). 사진만으로는 둘을 가를 수 없다.
- **흩어진 일부 핵만 갈색** — 세포주기 중인 세포(Ki-67). 계통과 무관하다.
- **세포막 둘레가 갈색** — 막 수용체(HER2).
- **관 바깥 기저층이 한 줄로 갈색, 관강 음성** — 근상피 표지. 상피내암 주위에서는 이 줄이 남고 침윤암 주위에서는 사라진다 [[?robbins-10]].
- IHC 해석은 항원 보존(고정·처리)·판독자 간 차이·생검 크기의 영향을 받고, 종양과 정상 조직에서 핵·세포질·막 위치를 구별해 읽어야 한다 [[harrison-21: 92장 p.718]].

## 가르는 소견 — 같은 조직, 다른 질문
- **GATA3 vs ER**: 같은 관강 핵. 정체(아연손가락 전사인자, 요로상피·T 세포 발현 vs 에스트라디올 핵 스테로이드 수용체)와 용도(계통 vs 치료 예측)가 다르다.
- **GATA3 vs 근상피 표지**: 안쪽 관강층 vs 바깥 근상피층. 상피내·침윤 판단은 근상피 표지의 몫.
- **GATA3 vs Ki-67**: 균일한 계통 제한 염색 vs 흩어진 증식 세포.
- **GATA3 vs HER2**: 핵 vs 막.
- **유방 vs 요로상피 기원**: GATA3 는 둘 다에서 양성일 수 있어, 요로상피 표지(uroplakin III·thrombomodulin·CK20·고분자량 CK)와 CK7/CK20 양상을 함께 본다 [[harrison-21: 92장 p.718]].

**검사의 쓰임.** CUP 의 IHC 는 많이 할수록 좋은 것이 아니라 임상·영상과 함께 골라 쓰며, 병리의와의 소통이 필수다 [[harrison-21: 92장 p.717]]. CK7/CK20 으로 큰 갈래를 나누고, 계통 전사인자·표지로 좁힌다 — 여러 염색의 동시 발현 양상이 개별 염색보다 믿을 만하다 [[harrison-21: 92장 p.718]]. 유방 원발 양상 표지로 ER·GCDFP-15·mammaglobin·HER2·GATA3 를 든다(Table 92-2) [[harrison-21: 92장 p.718]]. 겨드랑이 림프절 전이 여성은 유방촬영을 하고, 유방촬영·초음파가 음성이면 유방 MRI 를 고려한다 [[harrison-21: 92장 p.717]].

## 선택 — 계통이 정해진 뒤 치료는 수용체가 정한다
GATA3 는 치료를 고르는 표지가 아니다. 겨드랑이 림프절만 침범한 여성의 원발 불명 선암은 병리가 유방암 양상(형태·ER·mammaglobin·GCDFP-15·GATA3·HER2)인지 확인한 뒤 대개 2·3기 유방암으로 치료하며, MRI 양성이면 같은 쪽 유방 수술 또는 방사선, 항암·호르몬 치료는 나이·림프절 부담·호르몬 수용체·HER2 상태로 정한다 [[harrison-21: 92장 p.720]]. **반응 확인·재평가**: 계통이 확정되면 그 원발의 치료·추적 방식을 따른다 — CUP 로 남은 경우보다 치료 선택지가 넓어진다.

## 권고와 예외
- 표지의 「용도」를 물으면 먼저 질문의 종류를 가른다: 계통(GATA3) · 예측(ER·HER2) · 증식(Ki-67) · 구조(근상피 표지).
- 관강 핵 염색만으로 ER 과 GATA3 를 가르지 않는다 — 발문이 주는 분자 정체를 읽는다.
- 단일 IHC 는 100 % 민감·특이하지 않다 [[harrison-21: 92장 p.717]].
- 근상피 표지·Ki-67·HER2 막 염색의 세부는 병리 교과서 출처로 남겼고 원문 미대조다(검토 항목).

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · GATA3 는 「유방」 표지인가, 「유방 또는 요로상피」 표지인가** — 시험 기준: USMLE 형 문항은 GATA3 를 유방·요로상피 공통 계통 표지로 낸다(이 문항의 정답) [[?miettinen-2014]] / 다른 기준: 해리슨 92장은 GATA3 를 유방 원발(특히 삼중음성·화생성) 표지로만 들고, 요로상피 기원 표지로는 UROIII·고분자량 CK·thrombomodulin·CK20 을 든다(Table 92-2 요로상피 칸에 GATA3 없음) [[harrison-21: 92장 p.718]] / 왜 다른가: 해리슨은 CUP 임상 흐름을 요약한 내과 교과서이고, 요로상피에서의 GATA3 발현은 외과병리 계열 문헌이 정리한다 — 서로 모순이라기보다 서술 범위가 다르다 / 시험에서는: USMLE — 「breast or urothelial origin」이 GATA3 의 답 · KMLE — 출제 드묾, 나오면 유방 기원 표지로 먼저 떠올린다.

## (심화) 왜 계통 표지는 전사인자가 많은가
세포의 정체는 어떤 유전자를 켜 두느냐로 유지되고, 그 스위치가 계통 전사인자다. 암세포는 형태가 무너져도 이 스위치를 끄지 않는 경우가 많아 원발을 가리키는 흔적이 된다 — TTF-1(폐·갑상샘), CDX-2(장), NKX3-1(전립샘), PAX8(콩팥·난소)이 모두 핵 전사인자인 까닭이다 [[harrison-21: 92장 p.717–718]]. 반대로 ER·HER2 는 종양이 무엇에 의존해 자라는지(호르몬·성장인자 신호)를 보여 주므로 계통보다 치료 표적을 말한다. 같은 관강 핵 염색이라도 「이 세포는 누구인가」와 「이 세포는 무엇으로 사는가」는 다른 질문이다.
