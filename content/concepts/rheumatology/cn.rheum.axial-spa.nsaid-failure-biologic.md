---
id: cn.rheum.axial-spa.nsaid-failure-biologic
type: concept
topic: Rheumatology
see_also: [Ophthalmology, Gastroenterology]
date: 2026-09-23
updated: 2026-12-11
version: 4
outline: h362            # 해리슨 21판 362장 Spondyloarthritis
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "축성 척추관절염 — NSAID 둘 실패 뒤엔 TNF·IL-17 억제제"
objective: "서로 다른 NSAID 둘에 반응이 불충분한 활동성 축성 척추관절염에서 다음 치료로 TNF 억제제 또는 IL-17A 억제제를 고른다(메토트렉세이트·경구 스테로이드·설파살라진이 아닌 이유 포함)"
objective_kind: 치료
condition: 축성 척추관절염(강직척추염), NSAID 실패
exams: [kmle, usmle]
summary:
  - "결론: 서로 다른 NSAID 둘을 충분히 써도 활동성이면 TNF 억제제 또는 IL-17A 억제제 — 전에 잠복결핵·B형간염 확인."
  - "시험 단서: 젊은 남자 염증성 허리통증(inflammatory back pain)·천장관절염·HLA-B27, NSAID 두 가지 실패."
  - "왜: 표적이 활막이 아니라 부착부·뼈 속이고 그 염증을 TNF·IL-17A 가 끈다 — 활막 약(메토트렉세이트)이 듣지 않는다."
  - "쓰지 않는 약: 메토트렉세이트(이득 미증명)·경구 스테로이드(역할 미확인). 설파살라진은 말초관절염용."
  - "포도막염·염증성 장질환 동반이면 단클론 TNF 억제제 — 에타너셉트는 포도막염 보고, IL-17A 는 장질환에 무효."
criteria:
  - id: axspa-nsaid-first
    name: NSAID — 첫 약물 치료
    kind: 치료 기준
    population: "축성 척추관절염"
    statement: "NSAID 가 약물 치료의 첫 단계다. 통증·압통을 줄이고 움직임을 늘리며, 지속적 고용량 NSAID 는 진행 위험이 큰 환자에서 방사선 진행을 늦출 수 있다 [[harrison-21: 362장 p.2794]]"
    exceptions: "많은 환자가 NSAID 로도 증상이 지속되어 생물학제가 필요하다 [[harrison-21: 362장 p.2794]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: axspa-biologic-threshold
    name: 생물학제로 넘어가는 문턱
    kind: 치료 기준
    population: "확진된 활동성 축성 척추관절염"
    statement: "TNF 억제제는 확진·활동성이며 서로 다른 NSAID 최소 두 가지에 반응이 불충분한 환자에게 쓴다. 시작 전 잠복결핵·B형간염을 검사하고 있으면 치료한다 [[harrison-21: 362장 p.2795]]"
    exceptions: "활동성 감염·감염 고위험, 다발경화증, 혈액암·루푸스 병력은 TNF 억제제 금기다 [[harrison-21: 362장 p.2795]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: axspa-il17
    name: IL-17A 억제제
    kind: 치료 기준
    population: "축성 척추관절염"
    statement: "세쿠키누맙·익세키주맙(IL-17A 항체)은 TNF 억제제와 비슷한 효과를 보이며, 생물학제 경험이 없거나 TNF 억제제에 실패한 환자 모두에게 효과가 있다 [[harrison-21: 362장 p.2795]]"
    exceptions: "염증성 장질환은 IL-17A 차단에 반응하지 않고 TNF 억제제에 반응한다 [[harrison-21: 362장 p.2796]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
  - id: axspa-not-effective
    name: 축성 증상에 듣지 않는 약
    kind: 치료 기준
    population: "강직척추염"
    statement: "설파살라진(2–3 g/일)은 말초관절염에 쓴다. 메토트렉세이트는 널리 쓰이지만 강직척추염에 이득이 증명되지 않았고, 경구 글루코코르티코이드의 치료 역할도 확인되지 않았다 [[harrison-21: 362장 p.2796]]"
    exceptions: "부착부염 등 국소 병변은 병변 내 글루코코르티코이드 주사가 도움이 될 수 있다(반응관절염 절 서술) [[harrison-21: 362장 p.2798]]"
    source: harrison-21
    basis: current
    exams: [kmle, usmle]
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 362: Spondyloarthritis"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 362장 Spondyloarthritis, 인쇄쪽 2790–2801"
    checked_at: 2026-09-23
    checked: "드라이브 장 문서로 본문 대조. p.2791 ASAS 분류기준(SpA 특징에 포도막염·HLA-B27·CRP·NSAID 반응). p.2793 앞포도막염이 가장 흔한 관절외 증상(최대 50 %). p.2794 NSAID 1차, 지속 고용량 NSAID 의 방사선 진행 억제 가능성, TNF 억제제 종류. p.2795 두 가지 이상 NSAID 불충분 반응에 한정, 결핵·B형간염 검사, 금기, IL-17A 억제제 효과 TNF 와 비슷. p.2796 설파살라진 말초관절염, 메토트렉세이트 이득 미증명, 경구 스테로이드 역할 미확인, JAK 억제제, 포도막염과 에타너셉트, IBD 는 IL-17A 차단에 무반응. p.2798 병변 내 스테로이드"
    verified: text
  - id: asas-eular-2022
    org: "ASAS-EULAR"
    title: "ASAS-EULAR recommendations for the management of axial spondyloarthritis: 2022 update"
    kind: guideline
    year: 2023
    citation: "Ramiro S, Nikiphorou E, Sepriano A, et al. Ann Rheum Dis 2023;82(1):19-34"
    doi: "10.1136/ard-2022-223296"
    url: "https://doi.org/10.1136/ard-2022-223296"
    pmid: "36270658"
    checked_at: 2026-12-11
    checked: "초록 대조(PubMed 36270658) — 권고 9: ASDAS ≥2.1, NSAID 두 가지 이상 실패, CRP 상승 · 천장관절 MRI 염증 · 방사선 천장관절염 중 하나가 있으면 bDMARD(TNF · IL-17 억제제) 또는 tsDMARD(JAK 억제제), 현재 관행은 TNF · IL-17 억제제로 시작; 권고 10 재발 포도막염 · IBD 는 TNF 단클론항체, 건선은 IL-17 억제제. NSAID 시도 기간은 초록에 없고 본문(ard.bmj.com)은 접근이 막혀 보지 못했다"
    verified: abstract
tables:
  - id: axspa-drug-roles
    title: "축성 척추관절염 — 약마다 맡는 자리"
    role: comparison
    span: full
    section: "선택 — NSAID 이후 사다리"
    columns: ["약", "축성(척추·천장관절) 증상", "쓰는 자리"]
    rows:
      - ["NSAID", "효과 있음 [[harrison-21: 362장 p.2794]]", "첫 약물 치료"]
      - ["TNF 억제제(아달리무맙·인플릭시맙·골리무맙·세르톨리주맙·에타너셉트)", "빠르고 뚜렷한 효과 [[harrison-21: 362장 p.2794]]", "NSAID 두 가지 불충분 반응 뒤 [[harrison-21: 362장 p.2795]]; IBD·반복 포도막염이면 단클론 항체"]
      - ["IL-17A 억제제(세쿠키누맙·익세키주맙)", "TNF 억제제와 비슷 [[harrison-21: 362장 p.2795]]", "TNF 억제제와 같은 자리; IBD 에는 듣지 않음 [[harrison-21: 362장 p.2796]]"]
      - ["설파살라진", "근거 없음", "말초관절염 동반 시 [[harrison-21: 362장 p.2796]]"]
      - ["메토트렉세이트", "이득 미증명 [[harrison-21: 362장 p.2796]]", "축성 증상의 다음 단계가 아님"]
      - ["경구 글루코코르티코이드", "역할 미확인 [[harrison-21: 362장 p.2796]]", "국소 주사만"]
    note: "류마티스관절염의 약 순서(메토트렉세이트 → 생물학제)를 그대로 옮기면 틀린다 — 축성 질환에는 전통적 항류마티스약 단계가 없다."
pitfalls:
  - contrast: "경구 스테로이드 vs 생물학제 — 「NSAID 로 안 되면 더 강한 항염제」"
    point: "NSAID 로 조절되지 않는 축성 염증에서 경구 글루코코르티코이드는 치료 역할이 확인되지 않았다 [[harrison-21: 362장 p.2796]]. 두 가지 NSAID 실패 뒤의 다음 단계는 TNF 억제제 또는 IL-17A 억제제다 [[harrison-21: 362장 p.2795]]."
    exception: "부착부염 같은 국소 병변에는 병변 내 주사, 앞포도막염 발작에는 국소 스테로이드·산동제를 쓴다 [[harrison-21: 362장 p.2796]]."
    covers: ["kmle-2026-0969:B"]
  - contrast: "메토트렉세이트·설파살라진 vs 생물학제 — 「류마티스관절염처럼 DMARD 먼저」"
    point: "메토트렉세이트는 강직척추염에 이득이 증명되지 않았고 설파살라진은 말초관절염용이다 [[harrison-21: 362장 p.2796]]. 순수 축성 침범이면 전통적 DMARD 를 거치지 않고 생물학제로 간다."
    exception: "말초 관절이 붓는 경우에는 설파살라진을 고려한다 [[harrison-21: 362장 p.2796]]."
  - contrast: "에타너셉트 vs 단클론 TNF 억제제 — 「TNF 억제제는 다 같다」"
    point: "TNF 억제제로 새로 생기거나 재발한 포도막염이 특히 에타너셉트에서 보고되었다 [[harrison-21: 362장 p.2796]]. 포도막염·염증성 장질환이 동반되면 단클론 항체(아달리무맙·인플릭시맙)를 고른다."
    exception: "동반 질환이 없으면 TNF 억제제끼리의 선택은 투여 경로·비용·환자 선호로 정한다."
diagram:
  title: "축성 척추관절염 — NSAID 이후의 다음 단계"
  nodes:
    - {id: start, kind: start, text: "염증성 허리통증 + 천장관절염 = 축성 척추관절염"}
    - {id: nsaid, kind: step, text: "운동·교육 + 충분한 용량의 NSAID"}
    - {id: resp, kind: decision, text: "다른 NSAID 둘을 충분히 써도 활동성?"}
    - {id: info, kind: info, text: "용량·기간이 충분했는지, 복약을 지켰는지 확인"}
    - {id: cont, kind: end, text: "NSAID 유지·운동"}
    - {id: periph, kind: decision, text: "침범 부위는?"}
    - {id: ssz, kind: end, text: "말초관절염 → 설파살라진 고려"}
    - {id: screen, kind: step, text: "잠복결핵·B형간염 확인"}
    - {id: bio, kind: end, text: "TNF 억제제 또는 IL-17A 억제제"}
  edges:
    - {from: start, to: nsaid}
    - {from: nsaid, to: resp}
    - {from: resp, to: info, label: "불명확"}
    - {from: info, to: cont, label: "용량·기간 부족"}
    - {from: resp, to: cont, label: "반응 좋음"}
    - {from: resp, to: periph, label: "활동성 지속"}
    - {from: periph, to: ssz, label: "말초 관절만"}
    - {from: periph, to: screen, label: "축성"}
    - {from: screen, to: bio}
diagram_notes:
  - "축성 척추관절염 = X선 천장관절염이면 강직척추염, MRI 에서만 보이면 비방사선학적 — HLA-B27 은 분류기준의 한 특징이다 [[harrison-21: 362장 p.2791]]."
  - "말초관절염 갈래의 설파살라진은 축성 증상에는 효과가 없다 [[harrison-21: 362장 p.2796]]."
  - "생물학제는 동반 질환으로 고른다 — 포도막염·염증성 장질환이면 단클론 TNF 억제제(에타너셉트는 포도막염 보고, IL-17A 는 장질환 무효) [[harrison-21: 362장 p.2796]]."
  - "메토트렉세이트·경구 스테로이드는 어느 갈래에도 없다 — 축성 증상에 이득이 확인되지 않았다 [[harrison-21: 362장 p.2796]]."
  - "JAK 억제제(토파시티닙·우파다시티닙)도 임상시험에서 효과를 보였다 [[harrison-21: 362장 p.2796]]. ASAS-EULAR 2022 는 JAK 억제제를 생물학제와 같은 권고 9 의 자리에 두되, 현재 관행은 TNF·IL-17 억제제부터 시작이라고 적는다 [[asas-eular-2022: 초록 · 권고 9]]."
  - "첫 TNF 억제제에 반응했다가 효과를 잃은 경우에는 두 번째 TNF 억제제가 효과적일 수 있다(원발 실패보다) [[harrison-21: 362장 p.2795]]."
checks:
  - q: "축성 척추관절염에서 생물학제로 넘어가는 조건은?"
    a: "확진된 활동성 질환이 서로 다른 NSAID 최소 두 가지에 반응이 불충분할 때."
  - q: "생물학제 시작 전 반드시 확인할 것은?"
    a: "잠복결핵과 B형간염."
  - q: "메토트렉세이트·경구 스테로이드·설파살라진의 축성 증상 효과는?"
    a: "메토트렉세이트 이득 미증명, 경구 스테로이드 역할 미확인, 설파살라진은 말초관절염용."
  - q: "반복 포도막염이 있는 강직척추염에서 피하는 TNF 억제제는?"
    a: "에타너셉트 — 포도막염 발생 보고가 많다. 단클론 항체를 고른다."
variants:
  - id: v1
    of: kmle-2026-0969
    flip: true
    changed: "허리·엉덩이만 아프던 순수 축성 침범 → NSAID 로 허리 증상은 가라앉았고 무릎·발목의 비대칭 말초관절염만 남음 ⇒ 정답이 아달리무맙에서 설파살라진으로"
    context: "같은 HLA-B27 척추관절염, 남은 활동성의 자리를 척추에서 말초 관절로 바꾼 변형"
    stem: "29세 남자가 왼쪽 무릎과 오른쪽 발목이 붓고 아프다며 왔다. 3년 전 강직척추염으로 진단되었고 나프록센을 꾸준히 먹은 뒤로 새벽 허리 통증과 아침 강직은 거의 없어졌다. 두 달 전부터 무릎·발목이 번갈아 붓는다. 건선·설사·혈변은 없다. 왼쪽 무릎에 삼출이 있고 오른쪽 발목이 부어 있다. 요추 움직임은 지난번과 같다. HLA-B27 양성, CRP 1.4 mg/dL, 관절액 백혈구 8,000/µL(결정 없음, 그람염색 음성)이다. 추가할 약으로 가장 적절한 것은?"
    choices: ["A. 설파살라진", "B. 하이드록시클로로퀸", "C. 알로푸리놀", "D. 경구 프레드니솔론 장기 투여", "E. 콜히친"]
    answer: "A"
    explanation: "축성 증상은 NSAID 로 조절되고 남은 활동성이 비대칭 말초관절염이다. 설파살라진은 척추관절염의 말초관절염에 쓰는 약이다 — 축성 증상에는 효과가 없어 원래 문항에서는 답이 될 수 없었지만, 말초관절염이 문제일 때는 다음 단계가 된다. 결정·감염이 없는 관절액이므로 통풍약·항생제 쪽이 아니고, 장기 경구 스테로이드는 척추관절염 치료 역할이 확인되지 않았다."
    kind: application
  - id: v2
    of: kmle-2026-0969
    flip: false
    changed: "27세 남자·포도막염 병력·나프록센→셀레콕시브 → 34세 여자·반복 발뒤꿈치 통증(아킬레스건 부착부염)·이부프로펜→멜록시캄, 천장관절 MRI 골수부종만(X선 정상) ⇒ 답은 그대로 TNF 억제제"
    context: "겉모습만 바꾼 변형 — 두 가지 NSAID 실패한 활동성 축성 질환이라는 결정 단서는 같다"
    stem: "34세 여자가 3년째 계속되는 허리 아래쪽 통증으로 왔다. 밤중에 아파 깨고 아침 강직이 1시간 넘으며 운동하면 나아진다. 오른쪽 발뒤꿈치 뒤쪽이 자주 아프다. 지난 5개월 동안 이부프로펜 최대 용량 8주, 이어 멜록시캄 최대 용량 6주를 먹었으나 증상은 그대로다. 말초 관절 부기·건선·설사는 없다. HLA-B27 양성, CRP 1.9 mg/dL 이다. 골반 X선은 정상이고, 천장관절 MRI 에서 양쪽 연골하 골수부종이 보인다. 인터페론감마 분비검사와 HBsAg 는 음성이다. 다음 치료로 가장 적절한 것은?"
    choices: ["A. 메토트렉세이트", "B. 에타너셉트 또는 아달리무맙", "C. 경구 프레드니솔론", "D. 설파살라진", "E. 세 번째 NSAID 로 교체"]
    answer: "B"
    explanation: "나이·성별·동반 부착부염, 방사선 소견 없이 MRI 로만 보이는 천장관절염(비방사선학적)으로 바뀌었지만 결정 단서는 같다 — 확진된 활동성 축성 척추관절염이 서로 다른 NSAID 두 가지에 반응하지 않았다. 다음은 TNF 억제제(또는 IL-17A 억제제)이며 비방사선학적 질환의 반응도 강직척추염과 비슷하다. 결핵·B형간염 음성이 확인되었다. 메토트렉세이트·경구 스테로이드는 축성 증상에 효과가 확인되지 않았고 설파살라진은 말초관절염용이다."
    kind: application
figures_rejected:
- asset: PMC-PMC12869721_Figure1
  reason: 천장관절 영상이 아니라 ChatGPT 판독 성능의 ROC 곡선 그래프다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13564248_figure2.jpg
  kind: radiograph
  at: 기전 — 부착부 염증에서 소견으로
  shows: 양측 천장관절염의 CT(축 단면)
  look_for:
  - 화살표 — 양쪽 천장관절 엉덩뼈 쪽 관절면
  - 좌우 천장관절면의 불규칙함과 그 옆 뼈의 밝아짐(경화)
  label: '「CT imaging demonstrated bilateral sacroiliitis. (arrows).」 — Combination Treatment of IL‐17 Inhibitor and JAK Inhibitor in Psoriatic Arthritis: A Case Report and Scoping Review'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Combination Treatment of IL‐17 Inhibitor and JAK Inhibitor in Psoriatic Arthritis: A Case Report and Scoping Review. Immunity, Inflammation and Disease'
  doi: 10.1002/iid3.70515
  credit: 'Combination Treatment of IL‐17 Inhibitor and JAK Inhibitor in Psoriatic Arthritis: A Case Report and Scoping Review. Immun Inflamm Dis. 2026 Sep 11;14(9):e70515. doi: 10.1002/iid3.70515 (CC BY) — Figure 2'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13564248/
  asset: PMC-PMC13564248_Figure2
  privacy_check: 골반 CT 축 단면만 있고 얼굴·문신·이름·병원 표지·문자 없음
---

## 판단 — 왜 두 번째 칸이 생물학제인가
- 축성 증상의 사다리는 **NSAID → 생물학제** 둘뿐이다. 전통적 항류마티스약(DMARD)·경구 스테로이드 칸이 없다.
- 문턱: 확진·활동성이며 **서로 다른 NSAID 최소 두 가지**에 반응이 불충분할 때 TNF 억제제를 쓴다 [[harrison-21: 362장 p.2795]]. IL-17A 억제제(세쿠키누맙·익세키주맙)도 비슷한 효과로 같은 자리다 [[harrison-21: 362장 p.2795]].
- 류마티스관절염의 순서(메토트렉세이트 먼저)를 옮겨 오면 틀린다 — 메토트렉세이트는 강직척추염에 이득이 증명되지 않았고 경구 글루코코르티코이드의 역할도 확인되지 않았다 [[harrison-21: 362장 p.2796]].
- 이 정리본의 목표는 진단이 아니라 **NSAID 가 실패한 뒤 무엇을 쓰는가**다. 축성 척추관절염은 X선에서 천장관절염이 확실하면 강직척추염(방사선학적), MRI 에서만 보이면 비방사선학적 축성 척추관절염이다 [[harrison-21: 362장 p.2791]].

## 기전 — 부착부 염증에서 소견으로
천장관절 염증 부위에는 T 세포·대식세포가 모이고 특히 초기에 TNF 가 많다. TNF 나 IL-17A 를 막으면 병이 극적으로 좋아지므로 두 사이토카인이 병의 중심 경로다 [[harrison-21: 362장 p.2791]]. 이 병은 활막보다 **부착부(enthesis, 힘줄·인대가 뼈에 붙는 자리)** 가 먼저 앓는다 — 활막 염증을 누르는 메토트렉세이트가 척추에서 효과를 내지 못하는 까닭을 여기서 이해할 수 있다. 염증이 오래 가면 연골 내 골화로 인대골극이 생겨 척추가 굳는다 [[harrison-21: 362장 p.2792]].
- 40세 이전에 서서히 시작하는 허리통증, 밤·새벽에 심하고 아침 강직이 길며 움직이면 나아진다(염증성 허리통증).
- 가장 흔한 관절외 증상은 앞포도막염으로 최대 50 % 에서 생기고 척추 증상보다 먼저 올 수 있다 [[harrison-21: 362장 p.2793]].
- HLA-B27·CRP 상승·NSAID 에 대한 좋은 반응은 분류기준의 척추관절염 특징이다 [[harrison-21: 362장 p.2791]].
- 류마티스인자·항CCP·항핵항체는 대개 음성이다 [[harrison-21: 362장 p.2793]].

## 가르는 소견 — 축성인가, 말초인가, 무엇이 동반됐나
- **류마티스관절염**: 대칭 말초 소관절, 류마티스인자·항CCP. 약의 순서(메토트렉세이트 먼저)가 축성 척추관절염과 다르다.
- **기계적 허리통증**: 활동하면 나빠지고 쉬면 나아진다. 염증 지표 정상.
- **남은 활동성이 말초 관절**이면 설파살라진 쪽이다 [[harrison-21: 362장 p.2796]].
- **건선관절염·장질환 관절염**: 같은 척추관절염 집단 — 동반 질환이 약 선택(IL-17A vs TNF)을 바꾼다 [[harrison-21: 362장 p.2796]].

## 선택 — NSAID 이후 사다리
생물학제 결정 전에 볼 것: 활동성(증상·CRP), NSAID 시도가 충분했는지(서로 다른 두 가지, 충분한 용량), 잠복결핵(인터페론감마 분비검사·흉부 X선)과 B형간염 — 있으면 치료한다 [[harrison-21: 362장 p.2795]].
- **재평가**: 좋은 반응이면 통증·강직·CRP 가 뚜렷이 좋아진다 [[harrison-21: 362장 p.2794]]. 반응을 잃으면 다른 TNF 억제제나 IL-17A 억제제로 바꾼다 [[harrison-21: 362장 p.2795]].

## 권고와 예외
- 생물학제 금기: 활동성 감염, 다발경화증, 혈액암·루푸스 병력 [[harrison-21: 362장 p.2795]].
- ASAS-EULAR 2022 권고 9 의 문턱: ASDAS ≥2.1 + NSAID 두 가지 이상 실패 + CRP 상승 · 천장관절 MRI 염증 · 방사선 천장관절염 중 하나 [[asas-eular-2022: 초록 · 권고 9]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 362장 p.2791~2796)

## (심화) 왜 류마티스관절염의 사다리가 척추에서는 통하지 않는가
류마티스관절염의 표적은 활막이고, 메토트렉세이트는 활막염을 누르는 데 강하다. 축성 척추관절염의 표적은 부착부와 뼈 속(골수부종)이며 그 염증을 끌고 가는 것이 TNF·IL-17A 경로다 [[harrison-21: 362장 p.2791]]. 그래서 같은 「염증성 관절염」이라도 사다리의 두 번째 칸이 다르다 — 말초 활막염에는 설파살라진이 들어서지만, 척추에는 곧장 사이토카인 차단제가 온다.
