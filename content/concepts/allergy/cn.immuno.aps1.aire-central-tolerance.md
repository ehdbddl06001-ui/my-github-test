---
id: cn.immuno.aps1.aire-central-tolerance
type: concept
topic: Allergy
date: 2027-01-01
updated: 2027-01-01
version: 1
outline: h350   # 기본틀 슬롯 — 해리슨 22판 361장 Mechanisms of Regulation and Dysregulation of the Immune System
discipline: immunology
confidence: medium
review_status: unreviewed
note_form: 2            # 기본틀 빈 슬롯([gap])으로 쓴 정리본 — 목표 id 는 usmle-2026-0388 이 이미 가리키던 것
title: "APS-1 — AIRE 가 없으면 흉선이 자기를 못 가르친다"
objective: "칸디다증 · 부갑상선기능저하증 · 부신 부전이 겹친 아이에서 AIRE 결함에 의한 중추 관용 실패를 알아보고, 조절 T 세포 결함(IPEX) 등 다른 관용 결함과 구별한다"
objective_kind: 기전
condition: 자가면역 다발내분비 증후군 1형(autoimmune polyendocrine syndrome type 1, APS-1 · APECED)
exams: [usmle, kmle]
summary:
  - "결론: 만성 칸디다증 · 부갑상선기능저하증 · 애디슨병이 겹치면 AIRE 결함(APS-1)이다."
  - "시험 단서: 어려서부터 낫지 않는 입 · 손톱 칸디다 + 저칼슘 경련 + 색소 침착, 형제도 이환(APECED)."
  - "왜: 흉선 수질 상피가 조직 특이 자기 항원을 내보이지 못해 자가반응 T 세포가 제거를 피한다."
  - "영아기 남아의 심한 장병증 · 1형 당뇨병 · 피부병은 FOXP3 결함(IPEX) — 말초 관용의 실패다."
pitfalls:
  - contrast: "AIRE(APS-1) vs FOXP3(IPEX)"
    point: "둘 다 여러 내분비샘의 자가면역이지만 깨진 자리가 다르다. AIRE 는 흉선의 음성 선택(중추 관용), FOXP3 는 조절 T 세포(말초 관용)다. IPEX 는 X연관 열성이고 영아기에 심한 장병증 · 1형 당뇨병 · 피부병으로 시작한다 [[harrison-22: 401장 p.3092]]."
    covers: ["usmle-2026-0388:B"]
  - contrast: "만성 점막피부 칸디다증이면 STAT3 결함인가?"
    point: "STAT3 결함(고IgE 증후군)도 TH17 이 떨어지지만 피부 · 폐 감염이 되풀이되고 폐 공기집 · 젖니가 빠지지 않는 소견 · 높은 IgE 가 있다 [[harrison-22: 362장 p.2800]]. 칸디다증에 내분비샘 부전이 겹치면 AIRE 쪽이다."
    exception: "STAT1 기능 획득 변이도 만성 점막피부 칸디다증에 자가면역질환을 함께 일으킨다 [[harrison-22: 361장 p.2786]]."
    covers: ["usmle-2026-0388:D"]
  - contrast: "APS-1 의 칸디다증은 T 세포가 없어서 생긴다?"
    point: "아니다. IL-17A · IL-17F · IL-22 에 대한 자가항체와 이 사이토카인의 생산 저하가 관련된다 [[harrison-22: 401장 p.3089]]. 칸디다증도 자가면역의 결과인 셈이다."
  - contrast: "APS-1 vs APS-2 — 둘 다 애디슨병이 있다"
    point: "APS-2 는 대개 20~60세에 시작하고 여자에 많으며 HLA 와 연관된 다유전자병이다 [[harrison-22: 401장 p.3091]]. 점막피부 칸디다증은 APS-1 의 소견이다 [[harrison-22: 401장 p.3089]]."
    exception: "APS-2 에서 저칼슘이 보이면 부갑상선기능저하증보다 셀리악병 등에 의한 흡수장애일 가능성이 크다 [[harrison-22: 401장 p.3092]]."
tables:
  - id: tolerance-defects
    section: "가르는 소견 — 어느 관용이 깨졌나"
    title: "관용 · 면역 조절의 단일 유전자 결함"
    role: differential
    span: column
    columns: ["유전자 · 병", "깨진 단계", "가르는 소견"]
    rows:
      - ["AIRE — APS-1(APECED)", "흉선의 자기 항원 발현 → 음성 선택 [[harrison-22: 362장 p.2804]]", "칸디다증 · 부갑상선기능저하증 · 애디슨병 [[harrison-22: 401장 p.3089]]"]
      - ["FOXP3 — IPEX", "조절 T 세포(말초 관용) [[harrison-22: 401장 p.3092]]", "영아기 장병증 · 1형 당뇨병 · 피부병, X연관 [[harrison-22: 401장 p.3092]]"]
      - ["Fas 등 — ALPS", "림프구의 Fas 매개 세포자멸사 [[harrison-22: 362장 p.2803]]", "비장 · 림프절 비대, 자가면역 혈구감소, CD4⁻CD8⁻ T 세포 [[harrison-22: 362장 p.2803]]"]
      - ["STAT3 기능 소실 — 고IgE 증후군", "TH17 반응 [[harrison-22: 362장 p.2800]]", "되풀이되는 피부 · 폐 감염, 폐 공기집, 높은 IgE [[harrison-22: 362장 p.2800]]"]
    note: "CTLA-4 결함도 조절 T 세포 기능을 떨어뜨려 여러 자가면역 증후군을 만든다 [[harrison-22: 361장 p.2789]]."
criteria:
  - id: aps1-dx
    name: APS-1 의 임상 진단
    kind: 진단 기준
    population: "APS-1 이 의심되는 환자와 그 형제"
    statement: "세 주요 질환(점막피부 칸디다증 · 부갑상선기능저하증 · 애디슨병) 가운데 2개가 있으면 임상적으로 진단한다. AIRE 유전자 검사로 변이를 확인한다 [[harrison-22: 401장 p.3090]]"
    exceptions: "환자의 형제는 하나만 있어도 이환된 것으로 본다 [[harrison-22: 401장 p.3090]]"
    source: harrison-22
    basis: current
    exams: [usmle, kmle]
  - id: aps1-freq
    name: 구성 질환의 빈도
    kind: 역학
    population: "APS-1 환자"
    statement: "칸디다증은 거의 늘 있고 부갑상선기능저하증 > 85 %, 애디슨병 약 80 % [[harrison-22: 401장 p.3089]]. 1형 당뇨병은 23 %, 자가면역 갑상선병은 18 % 다 [[harrison-22: 401장 p.3090]]"
    exceptions: "구성 질환은 시간이 지나며 계속 새로 나타나 실제 빈도는 더 높을 수 있다 [[harrison-22: 401장 p.3090]]"
    source: harrison-22
    basis: current
    exams: [usmle, kmle]
diagram:
  title: "어린 나이의 다발 자가면역 — 깨진 관용 찾기"
  nodes:
    - {id: start, kind: start, text: "어린 나이에 자가면역이 여럿 겹침"}
    - {id: triad, kind: decision, text: "칸디다 · 부갑상선 · 부신 중 2개?"}
    - {id: check, kind: info, text: "칼슘 · PTH · 코르티솔 · ACTH 확인"}
    - {id: aire, kind: end, text: "APS-1 — AIRE 유전자 검사"}
    - {id: gut, kind: decision, text: "영아기 장병증 · 당뇨병인가?"}
    - {id: ipex, kind: end, text: "IPEX — FOXP3, 조절 T 세포 결함"}
    - {id: node, kind: decision, text: "비장 · 림프절이 함께 큰가?"}
    - {id: alps, kind: end, text: "ALPS — Fas 매개 자멸사 결함"}
    - {id: other, kind: end, text: "APS-2 · 다른 조절 결함을 찾는다"}
  edges:
    - {from: start, to: triad}
    - {from: triad, to: aire, label: "예"}
    - {from: triad, to: check, label: "모른다"}
    - {from: triad, to: gut, label: "아니오"}
    - {from: check, to: aire, label: "2개 이상"}
    - {from: check, to: gut, label: "아니다"}
    - {from: gut, to: ipex, label: "예"}
    - {from: gut, to: node, label: "아니오"}
    - {from: node, to: alps, label: "예"}
    - {from: node, to: other, label: "아니오"}
diagram_notes:
  - "환자의 형제는 세 주요 질환 중 하나만 있어도 APS-1 로 본다 [[harrison-22: 401장 p.3090]]."
  - "한 질환에서 다음 질환까지 여러 해가 걸리고 순서도 바뀔 수 있다 [[harrison-22: 401장 p.3089]] — 처음에 하나뿐이어도 추적한다."
checks:
  - q: "AIRE 는 어느 세포에서 무엇을 하는가?"
    a: "흉선 수질 상피세포가 조직 특이 자기 항원을 내보이게 한다"
    d: ["말초 조절 T 세포가 IL-10 을 만들게 한다", "흉선 피질에서 T 세포 수용체 유전자를 재조합한다", "활성화된 림프구를 Fas 로 죽게 한다"]
  - q: "APS-1 의 세 주요 질환은?"
    a: "점막피부 칸디다증 · 부갑상선기능저하증 · 애디슨병"
    d: ["장병증 · 1형 당뇨병 · 피부병", "애디슨병 · 갑상선염 · 1형 당뇨병", "비장비대 · 림프절비대 · 혈구감소"]
  - q: "APS-1 에서 칸디다증과 관련된 자가항체의 표적은?"
    a: "IL-17A · IL-17F · IL-22"
    d: ["IFN-γ · IL-12", "GM-CSF", "21-수산화효소"]
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 칸디다증과 부갑상선기능저하증 두 가지만 드러난 9세 남아에서 망가진 관용 단계를 묻는다(부신은 아직 정상)"
    context: "Seizure from hypocalcemia in a boy with lifelong thrush and an affected sister"
    stem: "A 9-year-old boy is brought to the emergency department after a 2-minute generalized seizure. He has had perioral tingling and hand cramps for 3 weeks. Since infancy he has had white oral plaques and thickened nails that return after each course of antifungal therapy. He has had no pneumonia, skin abscesses, eczema, or chronic diarrhea. His 13-year-old sister takes hydrocortisone and fludrocortisone for adrenal failure; his parents are healthy. Temperature is 36.9 °C (98.4 °F), pulse is 92/min, respirations are 18/min, and blood pressure is 102/64 mm Hg. Examination shows adherent white plaques on the buccal mucosa and carpal spasm when a blood pressure cuff is inflated. There is no lymphadenopathy, splenomegaly, or heart murmur. Serum studies show calcium 6.4 mg/dL, phosphorus 7.6 mg/dL, magnesium 2.0 mg/dL, creatinine 0.5 mg/dL, parathyroid hormone 5 pg/mL (N=10–60), and morning cortisol 14 μg/dL (N=5–23). Lymphocyte count and serum IgE are normal. Which of the following steps most likely failed in this patient?"
    choices: ["A. Apoptosis of activated lymphocytes through Fas signaling", "B. Deletion of T cells that recognize tissue-specific self-antigens in the thymus", "C. Differentiation of Th17 cells through STAT3 signaling", "D. Migration of parathyroid and thymic precursors from the pharyngeal pouches", "E. Suppression of peripheral T cells by FOXP3-expressing cells"]
    answer: "B"
    explanation: "Chronic mucocutaneous candidiasis plus hypoparathyroidism (low calcium with a low parathyroid hormone) already makes two of the three major components of autoimmune polyendocrine syndrome type 1, and an affected sister with healthy parents fits autosomal recessive inheritance. Adrenal failure often comes later, so a normal cortisol does not exclude it. AIRE lets medullary thymic epithelial cells display tissue-specific self-antigens; without it, autoreactive T cells escape deletion. FOXP3 deficiency (E) causes severe enteropathy and diabetes in infancy. STAT3 deficiency (C) brings recurrent skin and lung infections with a high IgE. Fas defects (A) cause lymphadenopathy and splenomegaly. Failed pharyngeal pouch development (D) can cause hypoparathyroidism but would not explain adrenal failure in his sister together with lifelong candidiasis, and his lymphocyte count is normal and he has no murmur."
    kind: application
  - id: v2
    flip: true
    changed: "칸디다증 · 부갑상선기능저하증 · 이환된 누나 → 생후 6주 남아의 심한 수양성 설사 · 1형 당뇨병 · 습진 모양 발진 · 영아기에 사망한 외삼촌 ⇒ 정답이 흉선의 음성 선택에서 FOXP3 조절 T 세포의 억제로"
    context: "Diabetes and intractable diarrhea in a 6-week-old boy"
    stem: "A 6-week-old boy is brought to the hospital because of watery diarrhea for 4 weeks and poor weight gain. The diarrhea continues when feeding is stopped. A maternal uncle died at 2 months of age after a similar illness; his parents and 4-year-old sister are healthy. Temperature is 37.1 °C (98.8 °F), pulse is 168/min, respirations are 48/min, and blood pressure is 68/40 mm Hg. Examination shows a thin infant with a widespread scaly, eczematous rash. The oral mucosa has no plaques. There is no lymphadenopathy or splenomegaly. Serum studies show glucose 412 mg/dL, calcium 9.6 mg/dL, and positive islet autoantibodies. Lymphocyte count is normal for age. Intestinal biopsy shows villous atrophy with a dense lymphocytic infiltrate. Which of the following steps most likely failed in this patient?"
    choices: ["A. Apoptosis of activated lymphocytes through Fas signaling", "B. Deletion of T cells that recognize tissue-specific self-antigens in the thymus", "C. Differentiation of Th17 cells through STAT3 signaling", "D. Recombination of T-cell receptor gene segments", "E. Suppression of peripheral T cells by FOXP3-expressing cells"]
    answer: "E"
    explanation: "Severe autoimmune enteropathy, type 1 diabetes, and skin disease in the first weeks of life of a boy whose maternal uncle died in infancy indicate IPEX, an X-linked recessive loss of FOXP3. Without functioning regulatory T cells, peripheral tolerance fails. Failure of thymic deletion from AIRE deficiency (B) presents with chronic candidiasis, hypoparathyroidism, and adrenal failure and is classically autosomal recessive; this infant has no candidiasis and a normal calcium. Defective receptor gene recombination (D) lowers the lymphocyte count and brings severe infections. Fas defects (A) enlarge the nodes and spleen. STAT3 deficiency (C) causes recurrent skin and lung infections."
    kind: application
see_also: [cn.rheum.autoimmunity.autoantibody-injury-mechanism, cn.neuro.myasthenia-gravis.achr-antibody-diagnosis]   # AIRE · FOXP3 관용 결함 → 자가면역질환(361장 p.2785, 2789) · AIRE 를 발현하지 않는 흉선종 → 중증근무력증 · 칸디다증(401장 p.3092)
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 361: Mechanisms of Regulation and Dysregulation of the Immune System; Chapter 362: Primary Immune Deficiency Diseases; Chapter 401: Autoimmune Polyendocrine Syndromes"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 361장 p.2785–2789 (Table 361-1, 361-3); 362장 p.2800–2804; 401장 p.3089–3092 (Table 401-1 ~ 401-3)"
    checked_at: 2027-01-01
    checked: "본문 대조(드라이브 22판 장별 문서 H22_361 · H22_362 · H22_401) — 361장: p.2785 중추 관용 = 흉선의 자가반응 T 세포 제거, 말초 관용 = 자멸사 · 무반응 · 조절 T 세포, p.2786 표 361-1 단일 유전자 결함(AIRE · FOXP3 · Fas · STAT3 · CTLA-4), p.2789 중추 · 말초 관용의 자리, FOXP3 · CTLA-4. 362장: p.2797 AIRE 결함의 I형 인터페론 자가항체와 중증 COVID-19, p.2800 고IgE 증후군, p.2801 칸디다증과 AIRE, p.2803 ALPS · IPEX, p.2804 APECED 의 음성 선택 장애. 401장: p.3089 세 주요 질환 · AIRE · 열성과 우성 변이 · 칸디다증의 항사이토카인 항체 · 순서 · 빈도, 표 401-2, p.3090 진단(3개 중 2개, 형제는 1개) · 인터페론 항체 · 추적 6~12개월 · 갑상선호르몬과 케토코나졸의 부신위기, p.3091 APS-2, p.3092 IPEX · 흉선종 · APS-2 의 저칼슘"
    verified: text
figures_none: "기전 목표 — 답은 침범 장기의 조합과 유전 양상으로 가린다. 구강 칸디다증 사진은 AIRE 결함을 가르는 단서가 아니다"
---

## 기전 — 흉선의 자기 소개가 사라지면
T 세포는 흉선에서 자기 항원에 반응하는 것이 제거되고(중추 관용), 빠져나온 것은 말초에서 세포자멸사 · 무반응(anergy) · 조절 T 세포로 눌린다(말초 관용) [[harrison-22: 361장 p.2785]].

문제는 인슐린 같은 조직 특이 항원이다. AIRE(autoimmune regulator)가 흉선 수질 상피세포에서 이런 항원의 발현을 조절한다 [[harrison-22: 401장 p.3089]]. AIRE 가 없으면 이 발현이 줄어 음성 선택이 망가지고, 자가반응 T 세포가 남아 여러 장기, 특히 내분비샘에 자가면역을 일으킨다 [[harrison-22: 362장 p.2804]].

- **칸디다증**: 점막의 칸디다를 막는 IL-17 · IL-22 쪽에 자가항체가 생긴다. 입과 손톱을 주로 침범하고 전신 감염의 징후는 없다 [[harrison-22: 401장 p.3089]].
- **저칼슘 · 색소 침착**: 부갑상선과 부신이 차례로 망가진 결과다. 보통 칸디다증 → 부갑상선기능저하증 → 부신 부전 순이다 [[harrison-22: 401장 p.3089]].

## 가르는 소견 — 어느 관용이 깨졌나
- 유전 양상이 갈림길이다. 고전적 APS-1 은 상염색체 열성이라 형제가 함께 앓고 남녀가 비슷하다 [[harrison-22: 401장 p.3089]]. IPEX 는 X연관 열성이다 [[harrison-22: 401장 p.3092]].
- 항인터페론 α · ω 항체는 APS-1 환자의 거의 100 % 에서 나온다 [[harrison-22: 401장 p.3090]].
- 어른에게 칸디다증과 항사이토카인 항체가 함께 나타나면 흉선종을 떠올린다. 흉선종은 대부분 AIRE 를 발현하지 않는다 [[harrison-22: 401장 p.3092]].

## 권고와 예외
- **갑상선호르몬을 주기 전에 부신부터 본다.** 갑상선기능저하증은 코르티솔 반감기를 늘려 부신 부전을 가리므로, 갑상선호르몬 보충이 부신위기를 부를 수 있다. 부신 부전이 있으면 글루코코르티코이드를 먼저 준다 [[harrison-22: 401장 p.3090]].
- 숨은 부신 부전이 있는 환자에게 칸디다증 치료로 케토코나졸을 주어도 부신위기가 올 수 있다 [[harrison-22: 401장 p.3090]].
- 치료는 모자란 호르몬의 보충이 중심이다. 새 구성 질환을 찾는 자가항체 · 혈액 검사를 나이에 따라 6~12개월마다 되풀이하고, 도말의 하웰-졸리 소체로 무비증도 거른다 [[harrison-22: 401장 p.3090]].
- IPEX 는 면역억제 뒤 조혈모세포이식을 하며, 이식이 생명을 구하는 유일한 치료다 [[harrison-22: 401장 p.3092]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 새 근거 · AIRE 변이의 유전 방식** — 시험 기준: 고전적 APS-1 은 AIRE 의 상염색체 열성 변이다 [[harrison-22: 401장 p.3089]] / 다른 기준: PHD1 영역의 우성 변이도 확인되었고, 이런 비고전형은 늦게 시작하고 덜 심하며 구성 질환이 다 나타나지 않을 수 있다 [[harrison-22: 401장 p.3089]] / 왜 다른가: 변이가 생긴 영역이 다르다(열성은 CARD 영역, 우성은 주로 PHD1 영역) [[harrison-22: 401장 p.3089]] / 시험에서는: KMLE · USMLE 모두 형제 이환 · 근친혼과 함께 상염색체 열성으로 답한다.
