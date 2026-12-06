---
id: cn.id.vivax-malaria.diagnosis
type: concept
topic: Infectious Disease
see_also: [Hematology]
date: 2026-12-05
updated: 2026-12-06
version: 2
outline: h224            # 해리슨 21판 224장 Malaria → 22판 231장
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "삼일열 말라리아 — 접경 여름 노출 + 48시간 주기 열"
objective: "국내 위험지역 노출 뒤 주기적 오한·고열·발한과 혈소판감소·비장비대가 있는 환자를 삼일열 말라리아로 진단하고 쯔쯔가무시증·신증후군출혈열·렙토스피라증과 가른다"
objective_kind: 진단
condition: 삼일열 말라리아(Plasmodium vivax malaria)
exams: [kmle, usmle]
summary:
  - "결론: 위험지역 노출 뒤 48시간 주기 오한→고열→발한 + 혈소판감소·비장비대 = 삼일열 말라리아, 혈액 도말로 확진한다."
  - "시험 단서: 5~10월, 경기·강원 북부 접경, 야간 야외활동(낚시·군복무), 딱지·발진·단백뇨 없음(P. vivax, tertian fever)."
  - "왜: 적혈구 안 무성생식이 48시간마다 끝나 동시에 터지며 사이토카인이 열을 낸다 — 터지는 날만 열이 난다."
  - "확진은 두꺼운·얇은 혈액 도말(종 감별), 신속진단키트는 추정진단이라 음성이어도 의심되면 도말을 한다."
  - "혈소판 수가 정상이면 말라리아 진단을 다시 의심한다 — 말라리아에는 발진이 없다."
pitfalls:
  - contrast: "쯔쯔가무시증 vs 삼일열 말라리아 — 둘 다 국내 열·혈소판감소"
    point: "쯔쯔가무시증은 가을 야외 활동 뒤 검은 딱지(가피)와 몸통 반점구진 발진이 있고 열이 지속된다. 말라리아는 여름(5~10월) 접경 지역 노출, 주기적 열발작이고 발진이 없다 — 온몸 피부에 딱지·발진이 없으면 말라리아 쪽이다."
    exception: "말라리아 증상은 노출 뒤 몇 달 지나 나타날 수 있어(장기 잠복 · 재발) 계절이 맞지 않아도 노출 지역이 있으면 지우지 않는다."
    cites: ["harrison-22: 231장 p.1763", "kr-kdca-malaria-2026: 표 1 말라리아 감염 위험요인"]
    covers: ["kmle-2026-2091:A"]
  - contrast: "신증후군출혈열 vs 삼일열 말라리아 — 접경 지역 · 혈소판감소"
    point: "신증후군출혈열은 열 뒤 단백뇨·크레아티닌 상승·저혈압기가 오고 열이 주기적이지 않다. 소변 단백 음성·크레아티닌 정상에 열이 하루걸러 오면 말라리아다."
    cites: ["harrison-22: 231장 p.1763"]
  - contrast: "렙토스피라증 · 장티푸스 — 열 양상으로 가른다"
    point: "렙토스피라증은 결막 충혈·장딴지 근육 압통·콩팥 손상이 있고, 장티푸스는 계단식으로 오르는 지속 열이다. 말라리아의 근육통은 있어도 근육 압통은 없고, 열은 발작 사이에 내려간다."
    cites: ["harrison-22: 231장 p.1763"]
tables:
  - id: kr-febrile
    section: "가르는 소견 — 국내 급성 열성 질환"
    title: "혈소판이 낮은 국내 급성 열 — 무엇이 가르나"
    role: differential
    span: column
    columns: ["질환", "때·노출", "가르는 소견"]
    rows:
      - ["삼일열 말라리아", "5~10월 위험지역 야간 노출 [[kr-kdca-malaria-2026: 표 1 말라리아 감염 위험요인]]", "48시간 주기 열발작, 비장비대, 발진 없음 [[harrison-22: 231장 p.1763]]"]
      - ["쯔쯔가무시증", "가을 야외 활동", "검은 딱지 · 몸통 발진, 지속 열"]
      - ["신증후군출혈열", "접경 군 지역 · 들쥐", "단백뇨 · 크레아티닌 상승 · 저혈압기"]
      - ["렙토스피라증", "홍수 뒤 물 · 논일", "결막 충혈 · 장딴지 압통 · 콩팥 손상 [[harrison-22: 231장 p.1763]]"]
criteria:
  - id: kr-dx
    name: 말라리아 진단 검사 기준(국내)
    kind: 진단 기준
    population: "말라리아 의심 환자"
    statement: "확인진단 = 혈액 도말에서 원충 확인 또는 특이 유전자 검출(PCR · LAMP), 추정진단 = 특이 항원 검출(신속진단키트) [[kr-kdca-malaria-2026: 진단 검사 기준]]"
    exceptions: "키트 양성이면 반드시 확인검사, 음성이어도 임상적으로 강하게 의심되면 확인검사를 한다 [[kr-kdca-malaria-2026: 진단 검사 기준]]"
    source: kr-kdca-malaria-2026
    basis: current
    exams: [kmle]
  - id: smear
    name: 혈액 도말 읽기
    kind: 검사 기준
    population: "말라리아 의심 환자"
    statement: "두꺼운 도말은 원충을 40~100배 모아 민감도를 높이고 음성 판정 전 100~200 시야를 본다. 얇은 도말은 종을 가르고 원충 밀도를 적혈구 1,000개당으로 센다 [[harrison-22: 231장 p.1766]] [[harrison-22: 231장 p.1767]]"
    exceptions: "삼일열은 커진 감염 적혈구가 도말 끝에 몰려 얇은 도말에서 고르게 보이지 않을 수 있다 [[harrison-22: 231장 p.1769]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
diagram:
  title: "위험지역 노출 뒤 열 — 말라리아를 확인하는 길"
  nodes:
    - {id: start, kind: start, text: "급성 열 + 위험지역 노출"}
    - {id: info, kind: info, text: "피부 딱지·발진, 소변 단백, 크레아티닌 확인"}
    - {id: skin, kind: decision, text: "검은 딱지·발진이 있나?"}
    - {id: scrub, kind: end, text: "쯔쯔가무시증 쪽"}
    - {id: kidney, kind: decision, text: "단백뇨·크레아티닌 상승?"}
    - {id: hfrs, kind: end, text: "신증후군출혈열 쪽"}
    - {id: smear, kind: decision, text: "두꺼운·얇은 도말에 원충?"}
    - {id: vivax, kind: end, text: "삼일열 말라리아 — 종 감별"}
    - {id: repeat, kind: alert, text: "의심 계속되면 도말·PCR 반복"}
  edges:
    - {from: start, to: info}
    - {from: info, to: skin}
    - {from: skin, to: scrub, label: "있음"}
    - {from: skin, to: kidney, label: "없음"}
    - {from: kidney, to: hfrs, label: "있음"}
    - {from: kidney, to: smear, label: "없음"}
    - {from: smear, to: vivax, label: "있음"}
    - {from: smear, to: repeat, label: "없음"}
diagram_notes:
  - "위험지역: 거주 · 직장 · 군복무 · 1박 이상 여행(낚시 등 야간 활동은 1박 미만도) [[kr-kdca-malaria-2026: 감염경로 추정 및 사례 판정]]."
  - "신속진단키트 양성 = 추정진단 — 도말 · 유전자 검사로 확인한다 [[kr-kdca-malaria-2026: 진단 검사 기준]]."
  - "두꺼운 도말 음성 판정 전 100~200 시야 [[harrison-22: 231장 p.1767]]."
checks:
  - q: "삼일열 말라리아의 열발작 주기는?"
    a: "48시간(하루걸러)."
    d: ["24시간(매일)", "72시간(이틀걸러)", "주기 없이 지속"]
  - q: "국내 말라리아 확인진단 검사는?"
    a: "혈액 도말에서 원충 확인(또는 PCR 등 유전자 검출)."
    d: ["신속진단키트 항원 양성", "간접면역형광 항체 4배 상승", "혈액 배양 양성"]
  - q: "삼일열이 몇 달 뒤 다시 열을 내는 원인은?"
    a: "간 안에 잠자는 수면소체(hypnozoite)."
    d: ["비장에 숨은 생식모체", "골수에 남은 분열체", "약제 내성 원충의 재감염"]
variants:
  - id: v1
    of: kmle-2026-2091
    flip: true
    changed: "8월 밤낚시·딱지 없음 → 10월 말 밤 줍기 뒤 사타구니의 검은 딱지와 몸통 반점구진 발진, 열이 지속됨 ⇒ 정답이 삼일열 말라리아에서 쯔쯔가무시증으로"
    context: "같은 국내 열성 질환 감별 뼈대, 계절 · 딱지 · 열 양상만 바꾼 변형"
    stem: "58세 여자가 엿새 동안 열이 나고 머리가 아프다며 11월 초에 왔다. 열은 하루 종일 38~39 ℃로 계속되고 내려가지 않는다. 10월 말 경기도 야산에서 사흘 동안 밤을 주웠다. 해외여행을 한 적은 없다. 기침·설사·소변 이상은 없다. 혈압 116/70 mmHg, 맥박 98회/분, 호흡 18회/분, 체온 39.0 ℃. 결막 충혈은 없고 장딴지 압통도 없다. 왼쪽 사타구니에 지름 6 mm 의 검은 딱지가 있고 그 둘레가 붉으며, 몸통에 붉은 반점구진 발진이 퍼져 있다. 비장은 만져지지 않는다. 혈색소 13.0 g/dL, 백혈구 5,200/μL, 혈소판 98,000/μL, AST/ALT 86/74 U/L, 크레아티닌 0.8 mg/dL, 소변 단백 음성이다. 가장 가능성이 높은 진단은?"
    choices: ["A. 쯔쯔가무시증", "B. 신증후군출혈열", "C. 렙토스피라증", "D. 삼일열 말라리아", "E. 장티푸스"]
    answer: "A"
    explanation: "가을 야산 활동 뒤 검은 딱지(가피)와 몸통 발진, 주기 없이 지속되는 열은 쯔쯔가무시증이다. 말라리아는 발진이 없고 열이 하루걸러 발작처럼 오르내리며, 단백뇨·크레아티닌이 정상이라 신증후군출혈열, 결막 충혈·장딴지 압통이 없어 렙토스피라증도 멀다."
    kind: application
  - id: v2
    of: kmle-2026-2091
    flip: false
    changed: "34세 밤낚시 남자 → 강원 북부 접경 부대에서 7월에 야간 경계 근무를 선 21세 병사, 소견 제시 순서와 검사 표기를 바꿈 ⇒ 하루걸러 오는 오한-고열-발한 · 비장비대 · 혈소판감소 · 딱지·발진·단백뇨 없음이라는 결정 단서는 같아 답은 그대로 삼일열 말라리아"
    context: "겉모습만 바꾼 변형"
    stem: "21세 남자 병사가 나흘 전부터 열이 오르내린다며 7월에 군 병원에 왔다. 강원 북부 접경 지역 부대에서 한 달째 야간 경계 근무를 서고 있다. 첫날과 셋째 날 오후에 이가 부딪칠 만큼 떨리다가 열이 40 ℃까지 오르고, 몇 시간 뒤 옷이 젖도록 땀을 흘리며 열이 내렸다. 둘째 날과 넷째 날에는 열이 없었다. 해외에 나간 적은 없다. 혈압 120/74 mmHg, 맥박 92회/분, 호흡 16회/분, 체온 37.2 ℃. 피부에 딱지나 발진은 없고 결막 충혈·장딴지 압통도 없다. 왼쪽 갈비뼈 아래에서 비장 끝이 만져진다. 혈색소 12.8 g/dL, 백혈구 3,900/μL, 혈소판 71,000/μL, 총빌리루빈 1.5 mg/dL, 크레아티닌 0.8 mg/dL, 소변 단백 음성이다. 가장 가능성이 높은 진단은?"
    choices: ["A. 신증후군출혈열", "B. 삼일열 말라리아", "C. 쯔쯔가무시증", "D. 장티푸스", "E. 렙토스피라증"]
    answer: "B"
    explanation: "나이 · 직업 · 지역 · 노출 방식이 바뀌었지만 결정 단서는 같다 — 여름 접경 지역 야간 노출, 하루걸러 오는 오한-고열-발한, 비장비대 · 혈소판감소 · 경한 빈혈, 딱지 · 발진 · 단백뇨 없음. 삼일열 말라리아이고 혈액 도말로 확인한다."
    kind: application
roots: [cn.micro.plasmodium-vivax.erythrocytic-cycle-hypnozoite]
kr_diffs: [diff.id.endemic.vivax-radical-cure, diff.id.endemic.primaquine-g6pd, diff.id.endemic.scrub-typhus-eschar]
kr_diffs_skip: [diff.id.endemic.falciparum-uncomplicated, diff.id.endemic.severe-malaria-artesunate, diff.id.endemic.scrub-typhus-first-line, diff.id.endemic.scrub-typhus-lab-diagnosis, diff.id.endemic.scrub-typhus-notification, diff.id.endemic.scrub-typhus-incubation, diff.id.endemic.murine-typhus-duration]
exam_points:
  kmle: "국내발생 말라리아는 삼일열뿐 — 확진 뒤 클로로퀸 3일 + 프리마퀸 7일 또는 14일, 프리마퀸 전 G6PD 검사는 「가급적」(타페노퀸 전에는 반드시)."
  usmle: "P. vivax: chloroquine(또는 ACT) + primaquine(동아시아 0.5 mg base/kg 14일 또는 같은 총량 7일), primaquine 은 G6PD 결핍 검사가 음성인 뒤에."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 231: Malaria"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 231장 p.1760, 1762–1763, 1765–1767, 1769, 1772–1773"
    checked_at: 2026-12-05
    checked: "드라이브 22판 장별 문서 H22_231 본문 대조 — 표 231-1: 삼일열 적혈구 주기 48 h · 망상적혈구 선호 · 커진 적혈구와 Schüffner 반점 · 재발 있음, 수면소체가 재발 원인(p.1760) · 삼일열·난형열은 어린 적혈구를 선호해 원충혈증 2 % 넘는 일 드묾, 정기적 열 양상(tertian = 2일마다)은 요즘 드묾(p.1762) · 비특이 초기 증상, 정기적 열발작은 삼일열·난형열(흔히 재발)을 시사, 근육 압통 없음(렙토스피라증·발진티푸스와 다름), 경한 빈혈·비장 촉지·황달 가능, 말라리아에는 발진이 없다, 혈소판감소는 흔하다(p.1763) · 경한 혈소판감소가 흔하고 정상 혈소판은 진단을 의심케 한다(p.1765) · 위험지역 열이면 두꺼운·얇은 도말을 즉시, 말라리아는 임상 진단이 아니다, Giemsa pH 7.2(p.1766) · 두꺼운 도말 40~100배 농축 · 음성 판정 전 100~200 시야 · 신속진단검사(PfHRP2·LDH, pan/vivax 띠)(p.1767) · 표 231-5: 얇은 도말은 삼일열 커진 적혈구가 끝에 몰림 · LDH 키트는 저밀도 삼일열을 놓칠 수 있음(p.1769) · 비중증 삼일열 ACT 또는 클로로퀸 25 mg base/kg(p.1772) · 프리마퀸 동아시아 0.5 mg base/kg 14일 또는 같은 총량 7일, G6PD 음성 확인 뒤, 경한 결핍은 0.75 mg/kg 주 1회 8주, 임신부 금기(p.1772–1773). 192장 p.1460(쯔쯔가무시증 가피 빈도)은 이 실행에서 읽지 않고 kr_vs_harrison 원문 대조에서 옮김"
    verified: text
  - id: kr-kdca-malaria-2026
    org: "질병관리청 (KDCA)"
    title: "2026년도 말라리아 관리지침"
    kind: guideline
    year: 2026
    citation: "2026년도 말라리아 관리지침(질병관리청)"
    url: "https://kdca.go.kr"
    checked_at: 2026-12-05
    checked: "드라이브 KDCA_malaria_management_2026.pdf 본문을 이 실행에서 읽음(커넥터 글자 추출본이라 인쇄쪽을 가릴 수 없어 표·절 이름으로 인용) — 표 1 말라리아 감염 위험요인: 잠복기 일반적으로 7~30일, 삼일열·난형열은 수면소체로 몇 달~몇 년 뒤 증상, 유행시기 5~10월 새벽·야간 야외활동 · 감염경로 추정 및 사례 판정: 낚시 등 야간 여행은 1박 미만도 잠복기 내 국내여행 · 진단 검사 기준: 확인진단 = 도말 원충 확인 또는 유전자 검출, 추정진단 = 신속진단키트 항원, 키트 양성은 확인검사, 음성이어도 강하게 의심되면 확인검사 · 질환 개요: 삼일열 48시간 주기 열발작(오한→고열→발한), 국내 토착형은 삼일열만. 클로로퀸 3일 + 프리마퀸 7·14일(p.20)과 권고 5-3·5-4(p.75)는 kr_vs_harrison 대조 파일의 원문 대조에서 옮김"
    verified: text
  - id: kr-kdca-endemic
    org: "질병관리청 (KDCA)"
    title: "2026년도 진드기·설치류매개감염병 관리지침"
    kind: guideline
    year: 2026
    citation: "2026년도 진드기·설치류매개감염병 관리지침(질병관리청 — 쯔쯔가무시증·SFTS 등 통합본)"
    url: "https://kdca.go.kr"
    checked_at: 2026-12-06
    checked: "kr_vs_harrison diff.id.endemic.scrub-typhus-eschar 의 원문 대조(p.35 가피 발견율 약 94.3 %, p.38 추정환자 신고 기준 — 가피 확인 필수 + 노출력 + 특이항체)에서 옮김. 해리슨 22판 192장 p.1460(여행자 가피 50 % 미만, 토착민 환자에서 고전적 소견 드묾)도 같은 대조에서 옮김"
    verified: citation
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13454756_figure1.jpg
  kind: smear
  at: 선택 — 확인 검사
  shows: 얇은 혈액 도말 — 커진 적혈구 안의 삼일열 원충 영양형(초록 화살표), 같은 도말의 열대열 원충 고리형(빨간 화살표) — 혼합 감염 증례
  look_for:
  - '초록 화살표: 주변 적혈구보다 커진 감염 적혈구와 그 안의 아메바 모양 영양형'
  - '빨간 화살표: 크기가 정상인 적혈구 안의 작은 고리형'
  label: 「Peripheral thin blood smear revealing mixed Plasmodium vivax (green arrow) and Plasmodium falciparum trophozoites (red arrow) within erythrocytes. Infected erythrocytes exhibit morphological features consistent with both species (May–Grünwald–Giemsa stain, oil immersion, ×1,000).」 — Secondary Hemophagocytic Lymphohistiocytosis Triggered by Mixed Plasmodium spp. and SARS-CoV-2 Coinfection
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: Secondary Hemophagocytic Lymphohistiocytosis Triggered by Mixed Plasmodium spp. and SARS-CoV-2 Coinfection. The American Journal of Tropical Medicine and Hygiene
  doi: 10.4269/ajtmh.26-0249
  credit: 'Secondary Hemophagocytic Lymphohistiocytosis Triggered by Mixed Plasmodium spp. and SARS-CoV-2 Coinfection. Am J Trop Med Hyg. 2026 Aug 6;115(4):807–10. doi: 10.4269/ajtmh.26-0249 (CC BY) — Figure 1.'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13454756/
  asset: PMC-PMC13454756_Figure1
  privacy_check: 그림 전체를 열어 봄 — 혈액 도말 현미경 사진뿐, 얼굴·문신·이름·병원 표지·글자 없음(화살표만)
---

## 판단 — 왜 삼일열 말라리아가 먼저인가
- **노출이 맞다**: 국내 토착 말라리아는 삼일열뿐이고, 위험지역에서 5~10월 새벽·야간 야외활동이 감염 위험요인이다 [[kr-kdca-malaria-2026: 표 1 말라리아 감염 위험요인]]. 밤낚시처럼 1박이 안 되는 야간 활동도 노출로 친다 [[kr-kdca-malaria-2026: 감염경로 추정 및 사례 판정]].
- **열이 주기적이다**: 오한→고열→발한이 정해진 간격으로 되풀이되면 삼일열·난형열(흔히 재발)을 시사한다 [[harrison-22: 231장 p.1763]]. 다만 이 전형적 주기는 치료가 빨라 요즘은 드물다 [[harrison-22: 231장 p.1762]] — 주기가 없다고 말라리아를 지우지 않는다.
- **다른 국내 열을 지우는 소견이 없다**: 말라리아에는 발진이 없고 근육 압통도 없다 [[harrison-22: 231장 p.1763]]. 딱지·발진, 단백뇨·크레아티닌 상승, 결막 충혈·장딴지 압통이 없으면 다른 질환 쪽이 멀어진다.
- **임상 진단으로 끝내지 않는다**: 말라리아는 임상 진단이 아니다 — 위험지역 노출 뒤 열이면 두꺼운·얇은 도말을 바로 만들어 확인하고 종을 가른다 [[harrison-22: 231장 p.1766]].

## 기전 — 48시간마다 터지는 적혈구
간에서 나온 분열소체가 적혈구에 들어가 48시간마다 증식하고 [[harrison-22: 231장 p.1760]], 분열체가 터질 때 나온 물질이 단핵구·대식세포를 깨워 사이토카인이 열을 낸다 [[harrison-22: 231장 p.1762]]. 감염이 고르게 맞춰지면 터지는 날에만 열이 나서 하루걸러 열발작이 온다. 삼일열 원충은 망상적혈구·어린 적혈구만 골라 원충혈증이 2 %를 넘는 일이 드물고 [[harrison-22: 231장 p.1760]] [[harrison-22: 231장 p.1762]], 감염·비감염 적혈구가 비장에서 제거되어 빈혈·간접 황달·비장비대가 생긴다 [[harrison-22: 231장 p.1763]]. 간에 남은 수면소체(hypnozoite)가 몇 달 뒤 재발을 일으킨다 [[harrison-22: 231장 p.1760]].

## 가르는 소견 — 국내 급성 열성 질환
- 혈소판감소는 말라리아에서 흔하고, 혈소판이 정상이면 진단을 다시 의심한다 [[harrison-22: 231장 p.1765]].
- 피부 점상출혈은 바이러스 출혈열·렙토스피라증의 소견이고 말라리아에서는 중증 열대열에서도 매우 드물다 [[harrison-22: 231장 p.1763]].
- 잠복기는 보통 7~30일이지만 삼일열은 몇 달~몇 년 뒤에도 증상이 날 수 있다 — 지난해 노출도 묻는다 [[kr-kdca-malaria-2026: 표 1 말라리아 감염 위험요인]].

## 선택 — 확인 검사
- 확인진단은 도말에서 원충 확인 또는 유전자 검출이고, 신속진단키트는 추정진단이다 [[kr-kdca-malaria-2026: 진단 검사 기준]].
- 두꺼운 도말은 원충을 모아 민감도가 높고, 얇은 도말은 종(삼일열 — 커진 적혈구, Schüffner 반점)과 원충 밀도를 본다 [[harrison-22: 231장 p.1760]] [[harrison-22: 231장 p.1767]].
- LDH 신속키트는 저밀도 삼일열을 놓칠 수 있어 음성이어도 의심이 크면 도말을 반복한다 [[harrison-22: 231장 p.1769]] [[kr-kdca-malaria-2026: 진단 검사 기준]].
- 확진 뒤 비중증 삼일열은 클로로퀸으로 혈액 단계를 치료하고 [[harrison-22: 231장 p.1772]], G6PD 결핍이 아님을 확인한 뒤 프리마퀸으로 수면소체를 없앤다 [[harrison-22: 231장 p.1772]].

## 권고와 예외
- 임신부에게는 프리마퀸을 주지 않고 분만 1개월 뒤까지 클로로퀸 주 1회로 억제한 뒤 근치한다 [[harrison-22: 231장 p.1773]].
- 경한 G6PD 결핍이면 프리마퀸 0.75 mg base/kg 주 1회 8주로 준다 [[harrison-22: 231장 p.1773]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 국내발생 삼일열의 근치 기간** — 시험 기준: 국내발생 말라리아는 클로로퀸 3일 + 프리마퀸 7일 또는 14일 [[kr-kdca-malaria-2026: p.20]] / 다른 기준: 프리마퀸 동아시아 0.5 mg base/kg 1일 1회 14일, 같은 총량을 7일에 줄 수 있다 [[harrison-22: 231장 p.1772]] / 왜 다른가: 같은 권고다 — 국내 지침도 2025년판 14일에서 7일 또는 14일로 바뀌었고, 읽은 범위에 국내 mg/kg 용량은 없다 / 시험에서는: KMLE 클로로퀸 3일 + 프리마퀸 7일 또는 14일(용량은 묻지 않음) · USMLE chloroquine + primaquine 0.5 mg base/kg 14일(또는 7일)
- **Z2 맥락 · 프리마퀸 전 G6PD 검사** — 시험 기준: 프리마퀸 투약 전 G6PD 검사를 가급적 시행하고 타페노퀸 전에는 반드시, 결핍이면 프리마퀸 0.75 mg base/kg 주 1회 8주 [[kr-kdca-malaria-2026: p.75]] / 다른 기준: G6PD 결핍 검사가 음성으로 확인된 뒤 프리마퀸을 주고, 경한 결핍은 주 1회 8주, 중증 결핍에는 주지 않는다 [[harrison-22: 231장 p.1772]] [[harrison-22: 231장 p.1773]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE 「가급적」 검사 · 타페노퀸 전 필수 · USMLE 검사 음성 확인 뒤 primaquine
- **Z3 맥락 · 쯔쯔가무시증 가피를 감별 단서로 얼마나 믿나** — 시험 기준: 국내 환자 가피 발견율 약 94.3 %, 추정환자 신고는 가피 확인이 필수다(노출력 · 특이항체와 함께) [[kr-kdca-endemic: p.35, p.38]] / 다른 기준: 가피·국소 림프절병증·발진은 토착민 환자에게서 드물고, 귀국 여행자의 50 % 미만에서 가피가 생긴다 [[harrison-22: 192장 p.1460]] / 왜 다른가: 대상이 다르다 — 국내 환자 집계 vs 유행지 토착민 · 귀국 여행자 / 시험에서는: KMLE 국내 열 환자에서 가피가 있으면 쯔쯔가무시증 쪽, 가피가 없고 하루걸러 열 · 혈소판감소 · 비장비대면 말라리아 쪽 · USMLE 가피가 없다고 쯔쯔가무시증을 배제하지 않는다
