---
id: cn.gi.crohn-disease.distribution-histology-diagnosis
type: concept
topic: Gastroenterology
see_also: [Infectious Disease, Pathology]
date: 2026-09-23
updated: 2026-11-30
version: 4
outline: h326           # 기본틀 슬롯(content/outline/subjects.yaml)
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "크론병 — 분포·깊이·육아종으로 궤양성대장염과 가르기"
objective: "만성 우하복부 통증·설사·체중감소에 건너뛰는 병변·말단회장 침범·조약돌 점막·비건락성 육아종이 있으면 궤양성대장염·장결핵이 아니라 크론병으로 진단한다"
objective_kind: 진단
condition: 크론병
exams: [kmle, usmle]
summary:
  - "결론: 건너뛰는 병변·말단회장 침범·조약돌 점막·비건락성 육아종이면 궤양성대장염이 아니라 크론병이다."
  - "시험 단서: 젊은 성인의 우하복부 통증·비혈성 설사·체중감소, 항문 주위 병변 = 크론병(Crohn disease)."
  - "왜: 크론병은 경벽성·분절성 염증이고, 궤양성대장염(ulcerative colitis)은 직장부터 연속된 점막 염증이다."
  - "육아종은 점막 생검보다 절제 표본에서 흔하다 — 생검에 없다고 크론병을 배제하지 않는다."
  - "장결핵·예르시니아·아메바는 IBD 를 흉내 낸다 — 특히 결핵은 면역억제 치료 전에 반드시 배제한다."
criteria:
  - id: cd-vs-uc-distribution
    name: 분포
    kind: 진단 근거
    population: "염증성 장질환 의심"
    statement: "궤양성대장염은 점막 질환으로 대개 직장을 침범하고 근위로 연속 진행한다. 크론병은 소장 침범 환자의 90% 에서 말단회장을 침범하고, 직장은 흔히 보존되며, 건너뛰는 분절성 병변을 보인다 [[harrison-21: 326장 p.2474]]"
    exceptions: "치료 뒤 궤양성대장염도 건너뛰는 것처럼 보일 수 있다 — 겉보기 정상 점막에서도 생검한다 [[harrison-21: 326장 p.2474]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: cd-histology
    name: 조직
    kind: 진단 근거
    population: "크론병 의심"
    statement: "크론병은 경벽성 과정이고, 장벽 모든 층에 비건락성 육아종이 생긴다. 육아종은 특징적 소견이지만 점막 생검보다 수술 절제 표본에서 더 흔히 보인다 [[harrison-21: 326장 p.2474–2475]]"
    exceptions: "육아종이 없어도 분포·경벽성 소견으로 진단할 수 있다"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
tables:
  - id: cd-vs-uc
    title: "크론병과 궤양성대장염"
    role: differential
    span: column
    section: "가르는 소견 — 분포·깊이·조직"
    columns: ["", "크론병", "궤양성대장염"]
    rows:
      - ["분포", "어디든, 말단회장 흔함, 건너뜀, 직장 흔히 보존", "직장부터 근위로 연속"]
      - ["깊이", "경벽성 → 협착·누공·농양", "점막 국한"]
      - ["내시경", "아프타·세로 궤양, 조약돌 점막", "미만성 발적·과립·쉽게 출혈"]
      - ["조직", "비건락성 육아종(특징, 생검엔 드묾)", "움샘 농양·움샘 구조 변형, 육아종 없음"]
      - ["증상", "우하복부 통증·설사·체중감소, 항문 주위 병변", "혈성 설사·뒤무직·점액"]
    note: "해리슨 326장 p.2474–2477. 궤양성대장염의 움샘 소견은 이 정리본에서 쪽을 대조하지 않았다."
pitfalls:
  - contrast: "「젊은 사람 만성 설사 + 대장 궤양 = 궤양성대장염」 vs 크론병"
    point: "둘 다 젊은 층의 만성 설사를 일으키는 염증성 장질환이라 「대장 궤양」만으로는 가르지 못한다. 가르는 것은 분포(말단회장·건너뜀 vs 직장부터 연속), 깊이(조약돌·누공 = 경벽성), 조직(비건락성 육아종), 그리고 혈변의 유무다."
    exception: "직장부터 연속된 점막 국한 염증과 혈성 설사가 있고 회장 침범·육아종이 없으면 궤양성대장염이다."
    cites: ["harrison-21"]
    covers: ["kmle-2026-0071:A"]
  - contrast: "크론병 vs 장결핵"
    point: "둘 다 회맹부를 침범하고 육아종을 만든다. 결핵은 건락성 괴사를 동반한 육아종이 특징이고, 해리슨은 결핵을 IBD 를 흉내 내는 감염으로 든다 [[harrison-21: 326장 p.2479]]. 항TNF 등 면역억제제는 결핵을 재활성화하므로 시작 전 결핵 검사를 한다 [[harrison-21: 326장 p.2487]]."
    cites: ["harrison-21"]
diagram:
  title: "크론병 — 감염 배제 뒤 분포·깊이로 가르기"
  nodes:
    - {id: start, kind: start, text: "젊은 성인의 만성 설사·복통·체중감소"}
    - {id: infx, kind: decision, text: "결핵·아메바 등 감염 검사 음성?"}
    - {id: infxdo, kind: info, text: "대변 배양·결핵 검사·조직 항산균 검사"}
    - {id: mimic, kind: alert, text: "감염이 IBD 를 흉내 냄 — 장결핵 등"}
    - {id: dist, kind: decision, text: "병변이 직장부터 연속되는가?"}
    - {id: scope, kind: info, text: "말단회장 삽관·다발 생검, CT·MR 장조영"}
    - {id: uc, kind: end, text: "궤양성대장염 — 점막 국한·혈성 설사"}
    - {id: cd, kind: end, text: "크론병 — 경벽성·건너뜀·말단회장"}
  edges:
    - {from: start, to: infx}
    - {from: infx, to: dist, label: "음성"}
    - {from: infx, to: mimic, label: "양성"}
    - {from: infx, to: infxdo, label: "미시행"}
    - {from: infxdo, to: dist, label: "음성이면"}
    - {from: infxdo, to: mimic, label: "양성이면"}
    - {from: dist, to: uc, label: "연속·점막"}
    - {from: dist, to: cd, label: "건너뜀·회장"}
    - {from: dist, to: scope, label: "정보 없음"}
    - {from: scope, to: uc, label: "직장부터 연속"}
    - {from: scope, to: cd, label: "건너뜀·조약돌"}
diagram_notes:
  - "비건락성 육아종은 크론병을 확인해 주지만 생검에서는 드물다 — 없어도 분포·경벽성 소견(조약돌·협착·누공)으로 진단한다."
  - "치료받은 궤양성대장염은 겉보기로 건너뛰는 것처럼 보일 수 있다 — 정상처럼 보이는 점막도 생검한다."
  - "장결핵은 회맹부 침범과 육아종이 겹친다 — 건락성 괴사·항산균으로 가르고, 항TNF 등 면역억제 전 결핵 검사를 한다."
checks:
  - q: "크론병과 궤양성대장염을 가르는 세 축은?"
    a: "분포(건너뜀·말단회장·직장 보존 vs 직장부터 연속), 깊이(경벽성 vs 점막), 조직(비건락성 육아종)."
  - q: "대장내시경 생검에서 육아종이 없으면 크론병이 배제되는가?"
    a: "아니다. 육아종은 점막 생검보다 절제 표본에서 더 흔하다. 분포·경벽성 소견으로 진단할 수 있다."
  - q: "크론병에서 조약돌 점막이 생기는 이유는?"
    a: "세로·가로 궤양이 이어지며 그 사이에 비교적 정상인 점막 섬이 남기 때문이다."
variants:
  - id: v1
    of: kmle-2026-0071
    flip: true
    changed: "분포·조직을 「말단회장·건너뛰는 궤양·조약돌·비건락성 육아종」에서 「직장부터 근위로 연속된 미만성 발적·쉽게 출혈하는 점막, 회장 정상, 육아종 없음」으로, 설사를 혈성·뒤무직으로 바꿈 → 답이 크론병에서 궤양성대장염으로 바뀜"
    context: "단서를 바꿔 답이 바뀌는 변형 — 직장부터 연속된 점막 염증"
    stem: "26세 여자가 3개월간 하루 6~8번의 피 섞인 묽은 변과 뒤무직, 아랫배 쥐어짜는 통증으로 왔다. 체중은 2 kg 줄었다. 항문 주위는 정상이다. 대장내시경에서 직장부터 하행결장까지 끊김 없이 이어지는 미만성 발적·과립상 점막이 보이고 건드리면 쉽게 피가 난다. 말단회장은 정상이다. 생검에서 움샘 농양과 움샘 구조 변형이 보이고 육아종은 없다. 대변 배양과 아메바 검사는 음성이다. 가장 가능성이 높은 진단은?"
    choices: ["A. 궤양성대장염", "B. 크론병", "C. 과민성장증후군", "D. 장결핵", "E. 아메바성 대장염"]
    answer: "A"
    explanation: "직장부터 근위로 연속된 점막 국한 염증, 혈성 설사·뒤무직, 회장 정상, 육아종 없음은 궤양성대장염이다 [[harrison-21: 326장 p.2474–2475]]. 원래 문항처럼 말단회장 침범·건너뛰는 궤양·조약돌 점막·비건락성 육아종이 있으면 크론병이다 — 분포와 조직이 답을 가른다. 감염 검사 음성으로 아메바성 대장염을 낮춘다."
    kind: application
  - id: v2
    of: kmle-2026-0071
    flip: false
    changed: "나이·성별(17세 여자)·주소(체중감소·성장 둔화와 항문 주위 누공을 먼저 제시)·검사 순서(CT 장조영 뒤 내시경)를 바꾸고 「말단회장·건너뛰는 병변·비건락성 육아종」은 그대로 → 답은 여전히 크론병"
    context: "겉모습만 바꾸고 답은 같은 변형 — 항문 누공으로 온 청소년"
    stem: "17세 여자가 반복되는 항문 주위 고름과 1년간 7 kg 의 체중감소로 왔다. 가끔 오른쪽 아랫배가 아프고 피 없는 묽은 변을 본다. 항문 주위에 누공 구멍이 두 개 있다. CT 장조영술에서 말단회장 벽이 두꺼워지고, 대장내시경에서는 말단회장과 상행결장에 세로 궤양이 있으며 그 사이 직장·S결장은 정상이다. 생검에서 괴사 없는 육아종이 보이고, 인터페론감마 분비검사는 음성이다. 가장 가능성이 높은 진단은?"
    choices: ["A. 장결핵", "B. 궤양성대장염", "C. 크론병", "D. 과민성장증후군", "E. 예르시니아 장염"]
    answer: "C"
    explanation: "주소가 항문 누공과 체중감소로 바뀌었어도 결정 단서는 같다 — 말단회장 침범, 정상 점막을 사이에 둔 건너뛰는 병변, 직장 보존, 비건락성 육아종, 항문 주위 병변은 크론병이다 [[harrison-21: 326장 p.2474–2475]]. 장결핵은 건락성 육아종이 특징이고 결핵 검사가 음성이다. 궤양성대장염은 직장부터 연속되며 누공을 만들지 않는다."
    kind: application
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 326: Inflammatory Bowel Disease"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 326장 p.2473–2487"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 326장 문서) — p.2474 궤양성대장염은 직장을 침범하고 근위로 확장하는 점막 질환, 치료 뒤 겉보기 건너뜀이 있어 정상 점막도 생검 · 소장 침범의 90% 에서 말단회장, 크론병은 직장 흔히 보존·건너뛰는 분절 병변, 항문 주위 병변 1/3, 경벽성 과정 · p.2475 조약돌 모양은 크론병의 특징, 장벽 전층의 비건락성 육아종은 특징적이나 점막 생검보다 절제 표본에서 흔함, 궤양성대장염의 주 증상은 설사·직장 출혈·뒤무직·점액 · p.2476 회결장염은 우하복부 통증·설사, 체중감소 흔함 · p.2477 내시경 소견 직장 보존·아프타 궤양·누공·건너뛰는 병변 · p.2479 표 326-6 IBD 모방 감염에 결핵·아메바·예르시니아 · p.2487 항TNF 전 결핵 검사. 장결핵의 건락성 육아종 서술은 이 장에서 찾지 못했다"
    verified: text
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 337: Inflammatory Bowel Disease"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 337장 p.2560, 2566, 2568"
    checked_at: 2026-11-30
    checked: "kr_vs_harrison diff.gi.ibd.itb-vs-cd-empiric-antitb(p.2560 표 337-6 IBD 모방 감염에 결핵 · M. avium 나열, 감별 절차 서술 없음) · tb-screening-before-advanced-therapy(p.2566 항TNF 전 PPD 또는 QuantiFERON) · hbv-hcv-hiv-screening(p.2568 표 337-9 HBsAb · HBsAg · HBcAb) 의 22판 대조에서 옮김 — 이 정리본을 쓰면서 22판 문서를 직접 읽지는 않았다"
    verified: citation
  - id: kasid-ibd-2026
    org: "대한장연구학회 (KASID)"
    title: "2026 대한장연구학회 염증성 장질환 진단·모니터링 및 크론병·궤양성대장염 치료 가이드라인"
    kind: guideline
    year: 2026
    citation: "Korean J Gastroenterol 2026;86(4):267-312 (진단·모니터링)"
    doi: "10.4166/kjg.2026.093"
    pmid: "42928004"
    checked_at: 2026-11-30
    checked: "kr_vs_harrison diff.gi.ibd.itb-vs-cd-empiric-antitb(p.275 권고문 1.2 · 내시경 감별 소견 · 시험적 항결핵 치료 2–3개월) · tb-screening-before-advanced-therapy(p.282–283 권고문 1.10.2 · 표 6) · hbv-hcv-hiv-screening(p.283 표 6) 의 원문 대조(쪽)에서 옮김 — 이 지침은 권고 강도 없이 델파이 동의율만 적는다"
    verified: citation
kr_diffs: [diff.gi.ibd.itb-vs-cd-empiric-antitb, diff.gi.ibd.tb-screening-before-advanced-therapy, diff.gi.ibd.hbv-hcv-hiv-screening]
kr_diffs_skip: [diff.gi.ibd.asuc-definition, diff.gi.ibd.asuc-iv-steroid-dose, diff.gi.ibd.asuc-rescue, diff.gi.ibd.asuc-intensified-infliximab, diff.gi.ibd.cd-early-advanced-therapy, diff.gi.ibd.cd-biologic-immunomodulator-combination, diff.gi.ibd.crc-surveillance-start, diff.gi.ibd.crc-surveillance-interval, diff.gi.ibd.dysplasia-detection-technique]
figures_rejected:
- asset: PMC-PMC13197015_Figure2
  reason: 입술 피부 생검(장 밖 크론병)이고 육아종 패널이 약 200 픽셀로 작다
- asset: PMC-PMC13317933_Figure6
  reason: 그림 설명이 크론병이 아니라 장결핵의 육아종성 대장염(항산균 양성) — 라벨이 목표와 다르다
- asset: PMC-PMC13403042_Figure3
  reason: 요청은 비건락성 육아종 조직인데 이 그림은 CT 연부조직 결절이고 설명이 육아종을 감별 후보로만 적음 — 라벨이 소견을 말하지 않음
- asset: PMC-PMC13401995_Figure1
  reason: 부신·장간막 석회화 CT 그림이다 — 요청한 비건락성 육아종 조직 소견이 그림에 없다
- asset: PMC-PMC11102623_Fig3
  reason: 피부 누공 생검(전이성 크론병)이라 장 조직이 아니고, 캡션은 granuloma 만 말해 '비건락성'이 라벨 범위 밖. 저배율(500 µm)이라 다핵거대세포도 육안으로 가려지지 않음 — 장 점막 생검의 non-caseating granuloma 그림이 필요
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc11032506_figure1.jpg
  kind: histology
  at: 가르는 소견 — 분포·깊이·조직
  shows: 크론병 대장 점막 생검 — 움(crypt) 구조 왜곡·중등도 염증세포 침윤·상피모양 세포 육아종
  look_for:
  - 가운데 오른쪽 — 움 사이 고유판의 상피모양 세포가 뭉친 둥근 무리(육아종)
  - 움의 크기·간격이 고르지 않고 모양이 뒤틀림
  label: '「Photomicrograph showing a colic mucosa containing distorted crypts and a moderate inflammatory infiltrate, with the presence of an epithelioid granuloma」 — Enterovesical Fistula Revealing Crohn’s Disease: A Case Report'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Enterovesical Fistula Revealing Crohn’s Disease: A Case Report. Cureus'
  doi: 10.7759/cureus.56690
  credit: 'Enterovesical Fistula Revealing Crohn’s Disease: A Case Report. Cureus. 2024 Mar 22;16(3):e56690. doi: 10.7759/cureus.56690 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC11032506/
  asset: PMC-PMC11032506_Figure1
  privacy_check: 조직 현미경 사진 한 패널 — 얼굴·문신·이름·병원 표지·글자 없음을 직접 봄
---

## 판단 — 왜 궤양성대장염이 아니라 크론병인가
- 두 염증성 장질환은 **분포·깊이·조직**으로 갈린다. 「젊은 사람의 만성 설사 + 대장 궤양」만으로는 가르지 못한다.
- **분포**: 말단회장 침범·정상 점막을 사이에 둔 건너뛰는 병변·직장 보존은 크론병, 직장부터 근위로 연속은 궤양성대장염 [[harrison-21: 326장 p.2474]].
- **깊이**: 조약돌 점막·협착·누공은 장벽 전층을 침범하는 경벽성 염증의 결과다 — 점막에 국한된 궤양성대장염에서는 생기지 않는다 [[harrison-21: 326장 p.2474–2475]].
- **조직**: 비건락성 육아종은 크론병을 확인해 주지만, 생검에 없다고 배제하지 않는다 [[harrison-21: 326장 p.2475]].

## 기전 — 경벽성 염증에서 소견으로
크론병은 입에서 항문까지 위장관 어디든 침범하는 만성 경벽성 염증성 장질환이고, 가장 흔한 자리는 말단회장이다 [[harrison-21: 326장 p.2474]]. 정상 장 점막은 상재균·음식 항원에 대한 관용을 유지하는데, 유전 소인·장내 세균·환경 요인이 겹쳐 이 균형이 깨진다. 동물 모델에서 TH1 세포는 크론병을 닮은 경벽성 육아종성 염증을, TH2 계열은 궤양성대장염을 닮은 얕은 점막 염증을 일으킨다 [[harrison-21: 326장 p.2473]] — 「깊이」 차이를 이해하는 틀이다.
- **경벽성 염증** → 장벽이 두꺼워지고 좁아짐(협착), 장벽을 뚫고 나감(누공·농양) [[harrison-21: 326장 p.2474–2475]].
- **세로·가로 궤양이 이어짐** → 사이에 남은 점막 섬이 솟아 조약돌 모양 [[harrison-21: 326장 p.2475]].
- **분절성 침범** → 건너뛰는 병변, 직장은 흔히 보존 [[harrison-21: 326장 p.2474]].
- **말단회장 침범** → 우하복부 통증, 설사, 체중감소(흡수 장애·식사 기피) [[harrison-21: 326장 p.2476]]. 점막 국한 출혈이 적어 설사는 흔히 비혈성이다.
- **육아종** → 대식세포가 모여 괴사 없는 육아종을 만든다. 절제 표본에서 더 흔하고 생검에서는 놓치기 쉽다 [[harrison-21: 326장 p.2475]].

## 가르는 소견 — 분포·깊이·조직
- 대장내시경과 말단회장 삽관·다발 생검이 중심이다. 직장 보존·아프타 궤양·누공·건너뛰는 병변이 크론병의 내시경 소견이다 [[harrison-21: 326장 p.2477]]. 소장 침범 범위와 누공·협착은 CT·MR 장조영으로 본다.
- **감염**: 결핵·예르시니아·아메바·CMV 등은 IBD 를 흉내 낸다 [[harrison-21: 326장 p.2479]]. 장결핵은 회맹부 침범과 육아종이 겹치므로 흉부 X선·결핵 검사·조직 항산균 검사로 배제한다. 대변 배양도 함께 본다.
- **과민성장증후군**: 체중감소·염증 소견·내시경 이상이 없다.

## 권고와 예외
- 육아종이 없다고 크론병을 배제하지 않는다.
- 치료를 받은 궤양성대장염은 겉보기로 건너뛰는 것처럼 보일 수 있다 — 정상처럼 보이는 점막도 생검한다 [[harrison-21: 326장 p.2474]].
- 이 정리본의 목표는 진단이다. 치료는 범위·중증도·양상(염증·협착·누공)에 따라 정해지고, 면역억제제·항TNF 제를 시작하기 전 결핵·B형간염 검사를 한다 [[harrison-21: 326장 p.2487]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 장결핵과 크론병 — 감별이 안 되면** — 시험 기준: 크론병 감별에서 장결핵을 반드시 고려한다 — 4개 미만 대장 분절 침범 · 열린 회맹판 · 가로 궤양(횡행 궤양) · 가성 용종은 장결핵 쪽, 확진은 항산균 도말 · 결핵균 배양 · 건락성 육아종(결핵균 PCR · IGRA 는 보조)이고, 그래도 가르지 못하면 시험적 항결핵 치료 2~3개월 뒤 증상과 추적 대장내시경으로 반응을 본다 [[kasid-ibd-2026: p.275]] / 다른 기준: 해리슨은 결핵을 IBD 를 흉내 내는 감염으로 나열할 뿐 내시경 감별 소견이나 시험적 치료 절차를 쓰지 않는다 [[harrison-22: 337장 p.2560]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE 회맹부 궤양이면 장결핵부터 감별하고, 모호하면 시험적 항결핵 치료 후 추적 내시경 · USMLE 결핵은 IBD 모방 감염의 하나로만(시험적 치료 알고리즘은 출제 근거가 아니다).
- **Z2 맥락 · 면역억제 전 결핵 선별** — 시험 기준: 면역조절제 · 생물학제제 · 소분자 약제를 고려하면 결핵 병력 · 노출력 + 투베르쿨린 피부반응검사 그리고/또는 IGRA + 흉부 X선으로 선별하고, 활동성 · 잠복 결핵은 치료한 뒤 시작한다 [[kasid-ibd-2026: p.282–283]] / 다른 기준: 해리슨은 항TNF 시작 전 PPD 또는 QuantiFERON 검사를 적는다 [[harrison-22: 337장 p.2566]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE 병력 · 노출력 + TST/IGRA + 흉부 X선, 대상 약은 면역조절제까지 · USMLE 항TNF 전 PPD 또는 IGRA.
- **Z3 맥락 · 면역억제 전 바이러스 선별** — 시험 기준: HBsAg · anti-HBs · anti-HBc(HBsAg 또는 anti-HBc 양성이면 HBV DNA), HCV · HIV 도 선별하고, HBsAg 양성이면 면역억제 전 항바이러스 예방을 한다(anti-HBc 단독 양성은 개별 관리) [[kasid-ibd-2026: p.283]] / 다른 기준: 해리슨은 생물학제제마다 HBsAb · HBsAg · HBcAb 검사와 면역이 없으면 B형간염 백신을 적고, HCV · HIV 선별이나 예방 항바이러스제는 쓰지 않는다 [[harrison-22: 337장 p.2568]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE HBV 3종(+ HBV DNA) · HCV · HIV, HBsAg 양성이면 예방 항바이러스제 · USMLE HBV 3종과 면역 없으면 백신.

## (심화) 보기에 염증성 장질환 두 개가 남을 때
병변의 **자리**부터 본다. 말단회장·건너뜀·직장 보존·항문 병변은 크론병, 직장부터 연속은 궤양성대장염이다. 그다음 **깊이**(조약돌·누공 = 경벽성)와 **조직**(육아종)이 확인해 준다.
