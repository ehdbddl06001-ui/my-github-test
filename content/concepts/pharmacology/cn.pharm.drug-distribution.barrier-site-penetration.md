---
id: cn.pharm.drug-distribution.barrier-site-penetration
type: concept
topic: Pharmacology
date: 2026-12-19
updated: 2026-12-19
version: 1
outline: pharm.principles   # 약리학 책 「약동학·약력학」
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: pharmacology
system: multisystem
objective_kind: 기전
textbook_check: pending
confidence: medium
review_status: unreviewed
note_form: 2
title: "약물 분포 — 장벽 뒤 감염엔 약이 닿는 길을 고른다"
objective: "혈중 농도와 감염 자리의 농도가 다른 이유를 분포(지용성 · 단백 결합 · 혈류 · 장벽 · pH)로 설명하고, 뇌척수액 · 눈 속 · 전립샘 · 뼈 · 농양처럼 전신 투여 약이 잘 닿지 않는 자리에서 약 선택 · 투여 경로 · 배농이 달라지는 이유를 설명한다"
condition: 항균제의 조직 분포와 감염 자리 침투(drug distribution and site penetration)
exams: [usmle, kmle]
summary:
  - "결론: 균에 듣는 약이라도 감염 자리에 충분한 농도로 닿지 못하면 실패한다 — 약 · 경로 · 배농을 자리에 맞춘다."
  - "시험 단서: 수막염 · 눈 속 감염 · 전립샘염 · 골수염 · 농양에서 「왜 이 약 · 이 경로인가」(site penetration)."
  - "왜: 조직으로 퍼지는 것은 단백에 붙지 않은 약뿐이고, 지용성 · 혈류 · 장벽 · pH 가 자리마다 농도를 가른다."
  - "염증은 혈액-뇌 장벽을 느슨하게 하고, 덱사메타손은 다시 조여 반코마이신의 뇌척수액 침투를 줄일 수 있다."
  - "닿지 않으면 직접 넣는다(유리체내 · 뇌실내) — 고름 · 괴사 조직은 걷어 내야 약이 듣는다."
pitfalls:
  - contrast: "감수성 결과가 좋으면 어디서나 듣는다?"
    point: "감수성은 시험관의 농도에서 본 것이다. 수막염의 약은 혈액-뇌 장벽을 넘어 뇌척수액에서 충분한 농도가 되어야 하고 동시에 그 균에 활성이 있어야 한다 — 두 조건이 모두 필요하다 [[harrison-22: 149장 p.1168]]."
  - contrast: "치료에 반응이 없으면 내성?"
    point: "반응이 없는 이유는 셋이다 — 원인균을 덮지 못한 약, 치료 중 생긴 내성, 그리고 전신 투여 약이 잘 닿지 않는 자리에 남은 감염 병소 [[harrison-22: 149장 p.1170]]. 영상과 추가 검체를 먼저 본다."
  - contrast: "스테로이드는 항생제와 무관하다?"
    point: "덱사메타손은 혈액-뇌 장벽을 안정시켜 [[harrison-22: 143장 p.1123]] 반코마이신 같은 약의 뇌척수액 침투를 줄일 수 있다. 그럴 때는 침투가 덱사메타손에 줄지 않는 리팜핀을 더한다 [[harrison-22: 149장 p.1168]]."
tables:
  - id: sites
    title: "전신 투여 약이 잘 닿지 않는 자리 — 무엇으로 넘나"
    role: comparison
    span: column
    section: "임상 판단으로 — 약 · 경로 · 배농을 자리에 맞춘다"
    columns: ["자리", "해리슨이 드는 해법"]
    rows:
      - ["뇌척수액(수막염)", "장벽을 넘는 약 — 세프트리악손 [[harrison-22: 149장 p.1175]] · 메트로니다졸 [[harrison-22: 149장 p.1178]] / 반코마이신은 45–60 mg/kg/일로 주거나 뇌실내 투여 [[harrison-22: 143장 p.1123]]"]
      - ["눈 속(안구내 감염)", "투여 경로를 바꾼다 — 유리체내 주사 [[harrison-22: 149장 p.1168]]"]
      - ["전립샘", "전립샘 조직에 침투하는 플루오로퀴놀론 [[harrison-22: 149장 p.1178]]"]
      - ["농양 · 골수염", "배농 · 죽은 조직 제거로 균과 괴사 물질을 줄인다 [[harrison-22: 149장 p.1168]]"]
checks:
  - q: "혈중에서 조직 · 체액으로 퍼질 수 있는 약의 분율은?"
    a: "혈청 단백에 붙지 않은 유리 분율."
    d: ["혈청 단백에 붙은 결합 분율", "간에서 대사된 뒤의 대사물 분율", "적혈구 안에 들어간 분율"]
  - q: "덱사메타손을 함께 쓰는 폐렴알균 수막염에서 반코마이신에 리팜핀을 더하는 이유는?"
    a: "덱사메타손이 반코마이신의 뇌척수액 침투를 줄일 수 있고 리팜핀은 줄지 않아서."
    d: ["리팜핀이 덱사메타손의 대사를 늦춰 효과를 키워서", "반코마이신의 콩팥 독성을 리팜핀이 줄여서", "덱사메타손이 폐렴알균의 페니실린 내성을 유도해서"]
  - q: "안구내 감염에서 전신 투여 대신 고려하는 경로는?"
    a: "유리체내 주사."
    d: ["고용량 경구 투여", "점안액 단독", "근육 주사"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 149장 Treatment and Prophylaxis of Bacterial Infections p.1165–1180 · 143장 Acute Meningitis p.1118–1127 · 34장 Disorders of the Eye p.220–237"
    checked_at: 2026-12-19
    checked: "본문 대조(드라이브 22판 장별 문서 H22_149 · H22_143 · H22_34) — 149장 p.1167 분포의 정의, 분포용적(Vd)을 바꾸는 성질(지용성 · 분배계수 · 단백 결합 · 혈류 · 혈액-뇌 장벽 침투 · pH), 작은 Vd 는 세포외액에 머묾, 유리 분율만 조직으로 분포. p.1168 「Site of infection」 — 수막염 약의 두 조건, 덱사메타손이 반코마이신 뇌척수액 침투를 줄일 수 있어 리팜핀 추가, 숙주 방어에서 보호되거나 침투가 제한되거나 국소 조건(낮은 pH)이 활성을 줄이는 자리(수막염 · 골수염 · 전립샘염 · 안구내 감염 · 농양), 투여 경로(유리체내 주사)와 배농 · 죽은 조직 제거. p.1170 치료 실패의 세 원인. p.1175 세프트리악손의 뇌척수액 침투. p.1178 플루오로퀴놀론의 전립샘 조직 침투, 메트로니다졸의 혈액-뇌 장벽 침투. 143장 p.1119 TNF-α · IL-1β 가 혈액-뇌 장벽 투과성을 높임, p.1123 덱사메타손의 장벽 안정화와 반코마이신 침투 감소 · 용량 45–60 mg/kg/일 또는 뇌실내 투여. 34장 p.225 안내염의 정의와 경로(혈행성 · 수술 뒤 · 관통 외상). 장벽의 세포 구조(치밀이음 · 망막색소상피)는 이 장들에 없어 표준 생리로 두었다(전공 교과서 미대조)"
    verified: text
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 감염 자리에 약이 닿지 않을 때 경로를 바꾸는 원리를 묻는다"
    context: "전신 항생제에 반응하지 않는 눈 속 감염에서 투여 경로의 근거"
    stem: "A 70-year-old man develops severe pain and rapidly decreasing vision in his right eye 4 days after cataract surgery. Examination shows a hypopyon and dense vitreous haze. The ophthalmologist obtains a vitreous sample and injects antibiotics directly into the vitreous cavity rather than relying on intravenous therapy. Which of the following pharmacokinetic principles best explains the choice of this route?"
    choices: ["A. First-pass hepatic metabolism inactivates intravenous antibiotics", "B. Penetration of systemically administered drug into the infected site is limited", "C. Intravenous antibiotics are too highly ionized to kill gram-positive cocci", "D. Direct injection lowers the minimum inhibitory concentration of the pathogen", "E. Renal clearance of the antibiotics is increased by ocular inflammation"]
    answer: "B"
    explanation: "An antibacterial drug must reach an adequate concentration at the site of infection. Intraocular infections are among the sites where penetration of systemically administered drugs is limited, so the route of delivery is changed and the drug is placed directly in the vitreous. First-pass metabolism applies to oral drugs, and the route of delivery changes the local concentration, not the organism's minimum inhibitory concentration."
    kind: application
figures_none: 약동학 원리 — 영상 소견이 단서가 아니다
---

## 정상 — 혈중 농도는 조직 농도가 아니다
분포(distribution)는 약이 전신 순환과 조직 · 체액 사이를 오가는 과정이다. 흡수된 약은 먼저 혈류가 많은 장기(중심 구획)에, 이어 혈류가 적은 조직(말초 구획)에 퍼진다 [[harrison-22: 149장 p.1167]].
- **분포용적(volume of distribution, Vd)** 은 몸 안의 약 양을 혈청 농도에 견준 값이다. 지용성 · 조직 분배계수 · 단백 결합 · 혈류 · 혈액-뇌 장벽 침투 · pH 가 Vd 와 조직마다의 농도를 바꾼다 [[harrison-22: 149장 p.1167]].
- Vd 가 작은 약은 대개 세포외액에 머물고, 큰 약은 조직 · 장기로 널리 들어간다 [[harrison-22: 149장 p.1167]].
- 조직 · 체액으로 퍼지는 것은 혈청 단백에 붙지 않은 **유리 분율**뿐이다 [[harrison-22: 149장 p.1167]].
- 뇌 · 눈 속은 모세혈관 내피 · 상피 세포가 치밀이음으로 붙어 있어 물에 잘 녹는 큰 분자가 지나기 어렵다(표준 생리 — 전공 교과서 미대조).

## 고장 — 약이 닿지 않는 자리가 생긴다
균이 숙주 방어에서 보호되거나, 약의 침투가 제한되거나, 국소 조건(낮은 pH)이 약의 활성을 떨어뜨리는 자리가 있다 — 수막염 · 골수염 · 전립샘염 · 안구내 감염 · 농양 [[harrison-22: 149장 p.1168]].
- **장벽**: 뇌척수액 · 눈 속은 장벽 뒤에 있어 혈중 농도가 충분해도 자리의 농도가 모자랄 수 있다.
- **염증이 장벽을 바꾼다**: 세균 수막염에서 TNF-α · IL-1β 가 함께 혈액-뇌 장벽의 투과성을 높인다 [[harrison-22: 143장 p.1119]]. 덱사메타손은 장벽을 안정시키므로 [[harrison-22: 143장 p.1123]], 장벽이 느슨할 때만 넘던 약은 덜 들어간다.
- **고인 고름 · 괴사 조직**: 균의 양과 괴사 물질이 약의 활성을 줄인다 [[harrison-22: 149장 p.1168]].

## 소견으로 — 맞는 약인데 낫지 않는다
감수성이 맞는 약을 쓰는데도 열 · 염증 지표가 남으면, 내성보다 먼저 「약이 닿지 않는 병소」를 의심한다. 해리슨은 치료 실패의 원인으로 원인균을 덮지 못한 약, 치료 중 내성, **전신 투여 약이 잘 침투하지 못하는 자리의 감염 병소**를 들고 영상과 추가 검체를 권한다 [[harrison-22: 149장 p.1170]]. 큰 농양 · 근육 괴사처럼 수술이 필요한 감염도 있다 [[harrison-22: 149장 p.1170]].

## 임상 판단으로 — 약 · 경로 · 배농을 자리에 맞춘다
- **약을 고른다**: 수막염의 약은 장벽을 넘어 뇌척수액에서 충분한 농도가 되고 원인균에 활성이 있어야 한다 [[harrison-22: 149장 p.1168]].
- **경로를 바꾼다**: 침투가 제한된 자리에는 투여 경로를 따져 직접 넣는다 — 눈 속 감염의 유리체내 주사 [[harrison-22: 149장 p.1168]], 반코마이신의 뇌실내 투여 [[harrison-22: 143장 p.1123]]. 안내염은 눈 속 구조의 감염이고 안구 수술의 합병증으로도 온다 [[harrison-22: 34장 p.225]].
- **용량 · 병용으로 메운다**: 덱사메타손을 함께 쓰면 반코마이신 침투가 줄 수 있어 리팜핀을 더하거나 [[harrison-22: 149장 p.1168]], 뇌척수액 침투를 확보하도록 반코마이신을 45–60 mg/kg/일로 준다 [[harrison-22: 143장 p.1123]].
- **걷어 낸다**: 배농 · 죽은 조직 제거로 균과 괴사 물질을 줄인다 [[harrison-22: 149장 p.1168]]. 자리마다의 처치 기준은 임상 정리본에 둔다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 149장 p.1167~1178 · 143장 p.1119~1123 · 34장 p.225)
