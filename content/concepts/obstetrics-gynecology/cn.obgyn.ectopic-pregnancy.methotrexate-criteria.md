---
id: cn.obgyn.ectopic-pregnancy.methotrexate-criteria
type: concept
topic: Obstetrics and Gynecology
see_also: [cn.rheum.methotrexate-toxicity.leucovorin-rescue]
date: 2026-12-22
updated: 2026-12-29
version: 1
outline: ob.bleeding            # 임신 중 출혈 — 대조는 해리슨 22판 405장(골반통 — 자궁외임신)
roots_none: "약을 쓸지 수술할지는 안정성 · 금기 · hCG 추세로 정하는 지침 판단이다 — 엽산 길항 기전을 다루는 기초 정리본이 아직 없다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "난관 임신 — 메토트렉세이트를 쓸 수 있는가"
objective: "안정된 미파열 난관 임신에서 절대 금기와 상대 금기를 가려 메토트렉세이트 · 수술 · 기대 요법 가운데 하나를 고르고, 투여 뒤 hCG 를 4일과 7일에 비교해 다음 처치를 정한다"
objective_kind: 치료
condition: 난관 임신(tubal ectopic pregnancy)
exams: [kmle, usmle]
summary:
  - "결론: 안정 · 미파열 · 태아 심박 없음 · hCG <5,000 이고 간 · 콩팥 · 혈구가 정상이면 메토트렉세이트를 근육주사한다."
  - "시험 단서: 자궁 안은 비고 부속기에 고리 모양 덩이, 48시간 hCG 는 조금만 오른다(ectopic pregnancy)."
  - "왜: 자라는 영양막의 DNA 합성을 막아 임신을 멈춘다 — 간 · 골수 · 콩팥이 나쁘면 같은 작용이 독성이 된다."
  - "태아 심박 · 높은 hCG · 큰 덩이는 상대 금기다. 약이 위험해서가 아니라 실패할 확률이 높아 수술로 기운다."
  - "쓰지 않는 약: 간효소가 정상 상한의 2배를 넘거나 신부전 · 혈구 감소 · 수유 중일 때의 메토트렉세이트."
criteria:
  - id: mtx-candidate
    name: 메토트렉세이트를 쓸 수 있는 hCG
    kind: 치료 권고
    population: "안정된 미파열 난관 임신"
    statement: "영국 · 아일랜드 · 캐나다 · 미국 지침은 작고, 살아 있는 배아가 없고, hCG 가 비교적 낮은(<5,000 IU/L) 임신을 요구한다 [[farren-2026: p.16]]"
    exceptions: "5,000 은 넘으면 못 쓰는 선이 아니라 실패가 느는 선이다 — 단회 요법 성공률은 2,000–4,999 에서 96 %, 5,000–9,999 에서 85 % [[hendriks-2020: 표 3]]"
    source: farren-2026
    basis: current
    exams: [kmle, usmle]
  - id: mtx-absolute-lab
    name: 검사로 정하는 절대 금기
    kind: 투여 제한
    population: "메토트렉세이트를 고려하는 난관 임신"
    statement: "간기능검사 정상 상한의 2배 초과, 크레아티닌 ≥1.5 mg/dL, 백혈구 <1,500/µL, 혈소판 <100,000/µL [[panelli-2015: 표 1]]"
    source: panelli-2015
    basis: current
    exams: [kmle, usmle]
  - id: day4-7-fall
    name: 투여 뒤 hCG 감소
    kind: 추적 기준
    population: "메토트렉세이트 단회 요법을 받은 난관 임신"
    statement: "4일과 7일 사이에 15 % 이상 떨어져야 한다. 못 미치면 2차 투여를 고려한다 [[hendriks-2020: 본문]] [[farren-2026: p.16]]"
    exceptions: "1일과 4일 사이에는 흔히 오른다 — 실패로 보지 않는다 [[hendriks-2020: 본문]]"
    source: hendriks-2020
    basis: current
    exams: [kmle, usmle]
tables:
  - id: choose
    section: "선택 — 절대 금기, 상대 금기, 기대 요법"
    title: "난관 임신 — 발문에 무엇이 있으면 무엇을 고르나"
    role: treatment
    span: full
    columns: ["발문에 있는 것", "뜻", "고를 것", "근거"]
    rows:
      - ["저혈압, 복막 자극, 파열을 시사하는 심한 통증", "절대 금기", "응급 수술", "[[harrison-22: 405장 p.3136]] [[panelli-2015: 표 1]]"]
      - ["AST · ALT 가 정상 상한의 2배 초과, 간질환", "절대 금기(간 독성)", "수술", "[[panelli-2015: 표 1]] [[hendriks-2020: 본문]]"]
      - ["크레아티닌 ≥1.5 mg/dL, 백혈구 · 혈소판 감소", "절대 금기(배설 지연, 골수 억제)", "수술", "[[panelli-2015: 표 1]] [[harrison-22: 78장 p.564]]"]
      - ["수유 중, 활동성 폐질환, 활동성 소화성궤양", "절대 금기", "수술", "[[panelli-2015: 표 1]]"]
      - ["태아 심박, hCG >5,000, 큰 덩이(>3.5–4 cm)", "상대 금기(실패 위험)", "대개 수술", "[[panelli-2015: 표 1]] [[bachman-2012: 본문]]"]
      - ["추적 방문을 못 함, 수혈 거부", "상대 금기(파열 때 위험)", "대개 수술", "[[panelli-2015: 표 1]]"]
      - ["무증상, hCG 가 낮고 저절로 떨어짐", "스스로 없어지는 중", "기대 요법", "[[farren-2026: p.16]]"]
      - ["위의 것이 모두 없고 hCG 가 버티거나 오름", "약의 적응", "메토트렉세이트 50 mg/m²", "[[farren-2026: p.16]]"]
    note: "위에서부터 읽는다. 앞의 네 줄은 hCG 가 아무리 낮아도 약을 막는다."
  - id: follow
    section: "권고와 예외"
    title: "메토트렉세이트 뒤 hCG 를 읽는 법"
    role: monitoring
    span: column
    columns: ["때", "볼 것", "다음"]
    rows:
      - ["1일 → 4일", "올라도 된다", "7일까지 기다린다 [[hendriks-2020: 본문]]"]
      - ["4일 → 7일", "15 % 이상 떨어졌나", "예: 매주 추적. 아니오: 2차 투여 고려 [[farren-2026: p.16]]"]
      - ["그 뒤 매주", "거의 0 이 될 때까지", "다시 오르면 재평가 [[farren-2026: p.16]]"]
      - ["언제든", "심한 통증, 실신", "파열로 보고 응급 수술 [[harrison-22: 405장 p.3136]]"]
diagram:
  title: "난관 임신 — 수술 · 약 · 기대 요법을 고르는 순서"
  nodes:
    - {id: start, kind: start, text: "난관 임신 확인 — 자궁 안 임신 없음"}
    - {id: unstable, kind: decision, text: "불안정하거나 파열이 의심되나?"}
    - {id: er, kind: alert, text: "응급 수술 — 약을 기다리지 않는다"}
    - {id: info, kind: info, text: "48시간 hCG · 심박 · 덩이 · CBC · 간 · 콩팥"}
    - {id: abs, kind: decision, text: "간 · 콩팥 · 혈구 이상, 수유?"}
    - {id: fall, kind: decision, text: "hCG 가 낮고 저절로 떨어지나?"}
    - {id: wait, kind: end, text: "기대 요법 — hCG 를 계속 확인"}
    - {id: rel, kind: decision, text: "심박 · hCG >5,000 · 큰 덩이?"}
    - {id: surg, kind: end, text: "복강경 수술"}
    - {id: mtx, kind: end, text: "메토트렉세이트 — 4일 · 7일 hCG 비교"}
  edges:
    - {from: start, to: unstable}
    - {from: unstable, to: er, label: "예"}
    - {from: unstable, to: info, label: "아니오"}
    - {from: info, to: abs}
    - {from: abs, to: surg, label: "있다"}
    - {from: abs, to: fall, label: "없다"}
    - {from: fall, to: wait, label: "예"}
    - {from: fall, to: rel, label: "아니오"}
    - {from: rel, to: surg, label: "있다"}
    - {from: rel, to: mtx, label: "없다"}
diagram_notes:
  - "약을 쓰기 전에 살릴 수 있는 자궁 안 임신이 아님을 먼저 확인한다 — 메토트렉세이트는 정상 임신에 독이다 [[farren-2026: p.16]]."
  - "상대 금기 갈래는 환자가 실패 위험을 듣고 원하면 약을 쓸 수도 있다 [[panelli-2015: 본문]]."
pitfalls:
  - contrast: "hCG 3,400 · 덩이 3.0 cm 가 금기인가, ALT 265 가 금기인가"
    point: "앞의 둘은 5,000 과 3.5–4 cm 아래라 약을 막지 않는다. 심박이 없고 맑은 액체가 조금인 것도 막지 않는다. 약을 막는 것은 정상 상한의 2배를 넘은 간효소다 [[panelli-2015: 표 1]]."
    covers: ["kmle-2026-1725:A", "kmle-2026-1725:B", "kmle-2026-1725:D", "kmle-2026-1725:E"]
  - contrast: "안정된 환자 — 난관절제 먼저 vs 메토트렉세이트 먼저"
    point: "수술은 급성 통증 · 혈역학 불안정 · 복강 안 출혈 징후가 있을 때다 [[harrison-22: 405장 p.3136]]. 안정하고 금기가 없으면 약으로 난관을 남길 수 있다."
    covers: ["kmle-2026-1181:A", "kmle-2026-1210:B", "kmle-2026-1459:A", "kmle-2026-1943:A", "kmle-2026-2113:A", "usmle-2026-0324:A"]
  - contrast: "48시간 뒤 hCG 재검 · 기대 요법 vs 지금 치료"
    point: "재검은 위치를 아직 모를 때 한다. 부속기 덩이가 보이고 hCG 가 모자라게 오르면 이미 답이 나왔다. 기대 요법은 hCG 가 낮고 떨어질 때이며 계속 오르면 그만둔다 [[farren-2026: p.16]]."
    covers: ["kmle-2026-1181:C", "kmle-2026-1181:D", "kmle-2026-1210:D", "kmle-2026-1459:C", "kmle-2026-1943:D", "kmle-2026-2113:B", "usmle-2026-0324:D"]
  - contrast: "자궁 소파술 · 미소프로스톨 vs 메토트렉세이트"
    point: "소파술과 미소프로스톨은 자궁 안을 비우는 처치다. 임신이 난관에 있으면 병소에 닿지 않고 파열 위험이 그대로 남는다."
    covers: ["kmle-2026-1181:B", "kmle-2026-1210:C", "kmle-2026-1459:D", "kmle-2026-1943:B", "kmle-2026-1943:C", "kmle-2026-2113:C", "usmle-2026-0324:B"]
exam_points:
  kmle: "안정 · 미파열이면 덩이와 hCG 보다 먼저 AST · ALT · 크레아티닌 · 혈구를 본다 — 하나라도 크게 벗어나면 수술이다 [[panelli-2015: 표 1]]."
  usmle: "Stable, unruptured, no fetal cardiac activity, normal CBC/LFT/creatinine 이면 intramuscular methotrexate 다 [[hendriks-2020: 본문]]."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 405: Menstrual Disorders and Pelvic Pain · Chapter 78 (항암제 약리)"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 405장 p.3136 · 78장 p.564"
    checked_at: 2026-12-22
    checked: "405장 p.3136 본문 대조 — 자궁외임신 1–2 %, 생존 자궁 안 임신의 99 % 가 2일에 hCG 53 % 이상 상승, 판별 구간 1,500–3,000, 급성 통증 · 불안정 · 복강 안 출혈이면 수술, 안정된 미파열은 메토트렉세이트(여러 번 투여 때 약 90 %). 78장 p.564 — 메토트렉세이트는 콩팥으로 배설되고 신기능 저하 · NSAID 가 독성을 키운다. 금기 수치와 덩이 크기는 해리슨에 없다"
    verified: text
  - id: farren-2026
    org: "Human Reproduction Update"
    title: "The diagnosis and management of extrauterine and uterine ectopic pregnancy"
    kind: review
    year: 2026
    citation: "Farren J, Al Wattar BH, Jurkovic D. Hum Reprod Update 2026;32(1):2–32"
    doi: "10.1093/humupd/dmaf024"
    pmid: "41061761"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12922837/"
    checked_at: 2026-12-22
    checked: "본문 p.16–17 대조 — 기대 요법 조건(NICE 2023 의 35 mm · 1,000 · 1,500 IU/L, 미국은 정체나 자연 감소), 메토트렉세이트 공통 조건(<5,000 IU/L), 50 mg/m², 4일 · 7일 15 %, 매주 <15 IU/L 까지, 2024 메타분석. NICE · RCOG 원문은 열지 못해 이 종설이 전하는 값으로만 쓴다"
    verified: text
  - id: hendriks-2020
    org: "American Family Physician"
    title: "Ectopic Pregnancy: Diagnosis and Management"
    kind: review
    year: 2020
    citation: "Hendriks E, Rosenberg R, Prine L. Am Fam Physician 2020;101(10):599–606"
    pmid: "32412215"
    url: "https://www.aafp.org/pubs/afp/issues/2020/0515/p599.html"
    checked_at: 2026-12-22
    checked: "웹 본문 대조 — 금기(신부전 · 혈구 감소 · 간질환 · 소화성궤양 · 수유), 표 3 hCG 별 성공률, 표 5 수술 의뢰(hCG >5,000–10,000, 덩이 >4 cm), 4–7일 15 %, 1–4일 상승, hCG ≤200 이면 88 % 자연 소실. ACOG PB 193 을 인용한 글"
    verified: text
  - id: panelli-2015
    org: "Fertility Research and Practice"
    title: "Incidence, diagnosis and management of tubal and nontubal ectopic pregnancies: a review"
    kind: review
    year: 2015
    citation: "Panelli DM, Phillips CH, Brady PC. Fertil Res Pract 2015;1:15"
    doi: "10.1186/s40738-015-0008-z"
    pmid: "28620520"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5424401/"
    checked_at: 2026-12-22
    checked: "본문과 표 1(절대 · 상대 금기) 대조"
    verified: text
  - id: bachman-2012
    org: "Clinical Obstetrics and Gynecology"
    title: "Medical Management of Ectopic Pregnancy: A Comparison of Regimens"
    kind: review
    year: 2012
    citation: "Bachman EA, Barnhart K. Clin Obstet Gynecol 2012;55(2):440–447"
    doi: "10.1097/GRF.0b013e3182510a73"
    pmid: "22510626"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3329644/"
    checked_at: 2026-12-22
    checked: "본문과 표 2 대조 — 덩이 >3.5 cm 는 상대 금기, 크기는 임신낭이 아니라 난관 안 출혈까지 포함한 덩이, 확립된 절단값은 없음. 옛 ACOG 지침(2008)을 인용한 글"
    verified: text
  - id: acog-193
    org: "American College of Obstetricians and Gynecologists"
    title: "ACOG Practice Bulletin No. 193: Tubal Ectopic Pregnancy"
    kind: guideline
    year: 2018
    citation: "Obstet Gynecol 2018;131(3):e91–e103"
    doi: "10.1097/AOG.0000000000002560"
    pmid: "29470343"
    checked_at: 2026-12-22
    checked: "초록만 대조 — 불안정하면 응급 수술, 이른 발견이면 최소침습수술이나 메토트렉세이트. 원문은 열지 못함. 2026-12-22 PubMed 검색에서 이를 대체한 새 판은 찾지 못함"
    verified: abstract
checks:
  - q: "안정된 난관 임신, hCG 3,100, 덩이 2.8 cm, 심박 없음, AST 190 · ALT 240 U/L. 치료는?"
    a: "복강경 수술 — 간효소가 정상 상한의 2배를 넘어 메토트렉세이트의 절대 금기다"
    d: ["메토트렉세이트 단회 — hCG 가 5,000 아래라 쓸 수 있다", "메토트렉세이트 절반 용량 — 간 부담을 줄이면 된다", "기대 요법 — 심박이 없으면 저절로 없어진다"]
  - q: "메토트렉세이트를 준 뒤 hCG 가 1일 1,800 에서 4일 2,100 으로 올랐다. 무엇을 하나?"
    a: "7일 값을 기다린다 — 1일과 4일 사이의 상승은 흔하고, 판정은 4일과 7일의 비교로 한다"
    d: ["바로 난관절제 — 약이 듣지 않는다는 뜻이다", "4일째 2차 투여 — 오르면 곧바로 더한다", "추적을 끝낸다 — 통증이 없으면 충분하다"]
  - q: "덩이가 3.8 cm 이면 메토트렉세이트를 절대 쓰지 못하나?"
    a: "아니다 — 크기는 실패 위험을 말하는 상대 금기이고 자료마다 3.5 cm 와 4 cm 로 갈린다"
    d: ["그렇다 — 3.5 cm 를 넘으면 간 독성이 커진다", "그렇다 — 크기가 간기능보다 앞선 절대 금기다", "크기는 상관없다 — hCG 만 보면 된다"]
variants:
  - id: v1
    context: "안정된 난관 임신이지만 콩팥 기능이 나쁜 경우 — 결정적 단서는 크레아티닌"
    stem: "34세 여자가 마지막 월경 7주 뒤 소량의 질출혈과 가벼운 아랫배 불편감으로 왔다. IgA 콩팥병으로 추적 중이다. 혈압 126/78 mmHg, 맥박 76회/분이고 복부 압통은 없다. 질초음파에서 자궁 안은 비어 있고 왼쪽 부속기에 난황낭이 든 2.2 cm 고리 모양 덩이가 있으며 심박과 골반 액체는 없다. β-hCG 는 이틀 전 2,300 에서 오늘 2,560 mIU/mL 이다. 혈색소 11.6 g/dL, 백혈구 6,400/mm³, 혈소판 214,000/mm³, AST 22 U/L, ALT 19 U/L, 크레아티닌 2.1 mg/dL 이다. 가장 적절한 처치는?"
    choices: ["A. 메토트렉세이트 근육주사", "B. 복강경 난관 수술", "C. 48시간 뒤 β-hCG 재검", "D. 자궁 소파술", "E. 미소프로스톨 질정"]
    answer: "B"
    explanation: "난황낭이 든 부속기 덩이로 난관 임신이 확인됐다. 활력징후 · hCG · 덩이 크기만 보면 메토트렉세이트를 떠올리기 쉽지만 크레아티닌 2.1 mg/dL 이 막는다. 1.5 mg/dL 이상은 절대 금기다 [[panelli-2015: 표 1]]. 이 약은 콩팥으로 나가므로 신기능이 떨어지면 독성이 커진다 [[harrison-22: 78장 p.564]]. hCG 가 오르고 있어 더 지켜볼 상황도 아니다. 소파술과 미소프로스톨은 난관의 병소에 닿지 않는다."
    kind: application
  - id: v2
    context: "메토트렉세이트 7일째 — 어느 두 값을 비교하는지가 단서"
    stem: "29세 여자가 난관 임신으로 메토트렉세이트를 한 번 근육주사 받고 7일째 외래에 왔다. 어제 하루 아랫배가 약하게 당겼으나 지금은 괜찮다. 혈압 114/70 mmHg, 맥박 74회/분이고 복부는 부드럽다. β-hCG 는 투여한 날 1,980, 4일째 2,340, 오늘 1,720 mIU/mL 이다. 혈색소는 12.4 g/dL 로 투여 전과 같다. 다음 처치로 가장 적절한 것은?"
    choices: ["A. 복강경 난관절제술", "B. 자궁 소파술", "C. 메토트렉세이트 2차 투여", "D. 1주 뒤 β-hCG 재검", "E. 추적 종료"]
    answer: "D"
    explanation: "판정은 4일과 7일 값의 비교다. 2,340 에서 1,720 으로 약 26 % 떨어져 15 % 기준을 넘었다 — 매주 hCG 를 재며 거의 0 이 될 때까지 본다 [[farren-2026: p.16]]. 투여한 날과 비교하면 약 13 % 감소라 2차 투여로 잘못 가기 쉽다. 1일과 4일 사이의 상승은 흔하다 [[hendriks-2020: 본문]]. 통증이 가볍고 혈색소가 그대로라 파열을 시사하지 않는다. 아직 hCG 가 높으므로 추적을 끝내지 않는다."
    kind: application
figures_wanted:
  - source: PMC_OA
    shows: 난관 임신 질초음파 — 빈 자궁과 부속기 고리 모양 덩이
    query: '"tubal ectopic pregnancy" AND "transvaginal ultrasound" AND "case report"'
    caption_terms:
      - ectopic
      - adnexal
    modality: ULTRASOUND
    at: "가르는 소견 — 난관 임신이 확실한가"
figures_rejected:
- asset: PMC-PMC13811963_Figure1
  reason: 질초음파가 아니라 난관 절제 수술의 복강경 사진 — 빈 자궁·부속기 고리 소견이 없다
- asset: PMC-PMC12602028_Figure1
  reason: 질초음파가 아니라 난관 임신의 복강경 수술 사진 — 빈 자궁·부속기 고리 소견이 없다
- asset: PMC-PMC9948420_Fig1
  reason: 요청한 빈 자궁과 부속기 고리 모양이 그림에도 그림 설명에도 없다(난소 옆 비균질 관 모양 덩이 · 양쪽 난관 임신) — 논문의 동의 문장도 게재 동의가 아니라 수술 동의다
- asset: PMC-PMC13568741_Figure3
  reason: 이소성·자궁 안 동시 임신(heterotopic) 증례라 요청한 빈 자궁이 성립하지 않고 그림 설명에도 없다(오른쪽 부속기 임신낭만) — 풀에 기록된 동의 문장도 게재 동의가 아니라 난관 불임술 동의다
- asset: PMC-PMC12786598_Figure1
  reason: 요청한 빈 자궁과 부속기 고리 모양이 그림에도 그림 설명에도 없다(난소와 떨어진 균질 덩이 — blob sign) — 화면에 병원 이름이 찍혀 있고 풀에 기록된 동의 문장도 게재 동의가 아니라 개인정보 처리 동의다
---

## 판단 — 왜 검사 수치가 hCG 보다 먼저인가
- 첫 갈림은 환자의 상태다. 급성 통증, 혈역학 불안정, 복강 안 출혈 징후가 있으면 수술이다 [[harrison-22: 405장 p.3136]].
- 안정하면 약을 견딜 몸인지를 본다. 간 · 콩팥 · 혈구 이상은 hCG 가 낮아도 바뀌지 않는 금기라, hCG 와 덩이보다 먼저 읽는다 [[panelli-2015: 표 1]].
- 그다음이 약이 들을지다. 심박 · 높은 hCG · 큰 덩이는 실패 가능성을 말한다. 안전의 문제가 아니라 성공률의 문제다 [[bachman-2012: 본문]].

## 기전 — 엽산을 막아 영양막을 멈춘다
메토트렉세이트(methotrexate)는 엽산 길항제다. 디하이드로엽산 환원효소를 막아 DNA 합성을 멈추고, 빠르게 나뉘는 영양막 세포가 먼저 죽는다 [[bachman-2012: 본문]]. 골수와 점막도 빠르게 나뉘므로 혈구 감소와 소화성궤양이 금기가 된다. 약은 사구체 여과와 세뇨관 분비로 나가 신기능이 떨어지면 독성이 커진다 [[harrison-22: 78장 p.564]]. 그래서 투여 뒤에는 엽산이 든 산전 비타민을 끊고, 콩팥 배설을 늦추는 비스테로이드 소염제와 간효소를 올리는 술을 피한다 [[panelli-2015: 본문]].

## 가르는 소견 — 난관 임신이 확실한가
- 부속기 덩이 안에 난황낭이나 배아가 보이면 확진이다 [[hendriks-2020: 본문]].
- 살아 있는 자궁 안 임신은 99 % 가 이틀에 hCG 가 53 % 이상 오른다 [[harrison-22: 405장 p.3136]]. 이보다 느리면 자궁외임신이나 유산을 의심한다.
- 자궁 안 임신이 보여야 하는 hCG 는 1,500–3,000 이다 [[harrison-22: 405장 p.3136]]. 이 값 하나만으로 약을 주지 않는다. 원하던 임신이면 3,500 mIU/mL 까지 높여 잡는다 [[hendriks-2020: 본문]].

## 선택 — 절대 금기, 상대 금기, 기대 요법
- 표를 위에서부터 읽고 처음 걸리는 줄에서 멈춘다.
- 수술은 난관절제와 난관절개로 나뉜다. 환자 상태, 앞으로의 임신 계획, 골반 감염 병력으로 고른다 [[harrison-22: 405장 p.3136]].
- 투여 전에 hCG 가 저절로 떨어지면 약보다 기대 요법이 맞다 [[farren-2026: p.16]].

## 권고와 예외
- 용량은 체표면적당 50 mg/m² 근육주사다. 투여 전에 혈구 · 간 · 콩팥 검사를 하고, 표의 날짜에 맞춰 hCG 를 비교한다 [[farren-2026: p.16]] [[hendriks-2020: 본문]].
- 기형을 일으키므로 3개월은 피임한다 [[farren-2026: p.16]].
- Rh 음성이면 항D 면역글로불린을 더한다. 임신을 없애는 치료를 대신하지는 못한다 [[panelli-2015: 본문]].
- 약을 써도 7–14 % 는 파열한다 [[bachman-2012: 본문]]. 추적이 어려운 환자에게 「한 번 주사」라는 이유로 권하지 않는다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 덩이 3.5 cm 와 4 cm** — 시험 기준: 3.5 cm 보다 작으면 어느 자료로도 약을 쓸 수 있고 4 cm 를 넘으면 수술로 기운다 [[bachman-2012: 본문]] [[panelli-2015: 표 1]] / 다른 기준: 옛 ACOG 지침(2008)을 따른 글은 >3.5 cm [[bachman-2012: 본문]], 그 뒤의 미국 종설은 >4 cm [[panelli-2015: 표 1]] [[hendriks-2020: 표 5]], 영국은 기대 요법에 <35 mm [[farren-2026: p.16]] / 왜 다른가: 확립된 절단값이 없고 크기는 난관 안 출혈까지 잰 값이다. 어느 쪽이든 상대 금기다 / 시험에서는: KMLE 는 3.5–4 cm 사이보다 간기능 · 심박 · 활력징후가 답을 정한다 · USMLE 도 같다. 숫자를 꼭 대야 하면 미국 자료의 선은 4 cm 다.
- **Z2 새 근거 · 기대 요법을 어디까지 넓히나** — 시험 기준: hCG 가 낮고 떨어질 때만. 200 mIU/mL 이하이면 88 % 가 저절로 없어진다 [[hendriks-2020: 본문]] / 다른 기준: 영국은 <1,000 IU/L 에 권하고 1,000–1,500 에서 고려한다. 2024년 메타분석은 메토트렉세이트가 기대 요법보다 뚜렷이 낫지 않다고 했다 [[farren-2026: p.16]] / 왜 다른가: 영국은 작은 난관 임신의 상당수가 저절로 없어진다는 자료를 받아들였다 / 시험에서는: KMLE · USMLE 모두 hCG 가 오르고 있으면 기대 요법은 오답이다.
