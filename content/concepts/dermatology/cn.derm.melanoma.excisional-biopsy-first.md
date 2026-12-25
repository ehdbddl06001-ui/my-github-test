---
id: cn.derm.melanoma.excisional-biopsy-first
type: concept
topic: Dermatology
date: 2026-12-22
updated: 2026-12-26
version: 3
outline: h56           # 기본틀 슬롯 「Approach to the Patient with a Skin Disorder」(해리슨 22판 59장 — 흑색종 모양 · 피부 생검). 치료 근거는 81장
roots_none: "생검 방법 · 절제 폭 · 감시림프절 기준은 병리 두께와 지침 수치로 정하는 판단이다 — 피부층과 종양 침윤 깊이를 다루는 기초 정리본이 아직 없다"
confidence: medium
review_status: unreviewed
note_form: 2
title: "흑색종 의심 — 좁게 통째로 떼어 두께부터 잰다"
objective: "흑색종이 의심되는 색소 병변에서 1–3 mm 여유의 전층 절제생검을 먼저 고르고, 전체를 떼기 어려운 얼굴 · 손발 · 손발톱의 예외를 알며, Breslow 두께와 궤양으로 넓은 절제의 폭과 감시림프절 생검을 정한다"
objective_kind: 다음 처치
condition: 피부 흑색종(cutaneous melanoma)이 의심되는 색소 병변
exams: [kmle, usmle]
summary:
  - "결론: 흑색종이 의심되면 1–3 mm 여유를 두고 병변 전체를 전층으로 떼는 절제생검이 먼저다."
  - "시험 단서: 비대칭 · 들쭉날쭉한 경계 · 여러 색 · 6 mm 초과 · 변화(ABCDE), 발바닥은 피부 능선을 따르는 색소(parallel ridge pattern)."
  - "왜: 다음 수술의 폭과 감시림프절 생검은 종양의 가장 깊은 곳까지 잰 두께(Breslow thickness)로 정한다."
  - "순서는 절제생검 → 두께와 궤양 확인 → 넓은 절제, 필요하면 같은 날 감시림프절 생검이다."
  - "먼저 하지 않는 것: 얕은 면도생검, 작은 펀치생검, 2 cm 광범위 절제, PET, 냉동치료, 추적 관찰."
criteria:
  - id: biopsy-margin
    name: 절제생검의 여유
    kind: 진단 권고
    population: "흑색종이 의심되고 전체를 떼어 낼 수 있는 병변"
    statement: "옆 여유 1–3 mm 로 병변의 가장 깊은 곳까지 포함해 뗀다 [[harrison-22: 81장 p.600–601]]"
    exceptions: "크거나 얼굴 · 손 · 발이라 전체를 떼기 어려우면 가장 솟았거나 가장 어두운 곳을 포함한 부분 생검도 된다 [[harrison-22: 81장 p.600]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
  - id: wide-excision-margin
    name: 넓은 절제의 여유
    kind: 치료 권고
    population: "조직검사로 확진된, 피부에 국한된 흑색종"
    statement: "제자리암 0.5–1 cm, 두께 1 mm 이하 1 cm, 1–2 mm 는 1–2 cm, 2 mm 초과 2 cm [[harrison-22: 81장 p.603]]"
    exceptions: "유럽 지침은 제자리암 0.5 cm, 2 mm 이하 1 cm, 2 mm 초과 2 cm 다 [[esmo-2025: 국소 치료]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
  - id: sentinel-node
    name: 감시림프절 생검을 권하는 두께
    kind: 검사 권고
    population: "만져지는 림프절이 없는 피부 흑색종"
    statement: "두께 1 mm 초과면 권한다 [[harrison-22: 81장 p.603]] [[esmo-2025: 병기 결정]]"
    exceptions: "0.8–1.0 mm 이거나 0.8 mm 미만이라도 궤양이 있으면(T1b) 환자와 상의한다 [[esmo-2025: 병기 결정]]. 해리슨은 궤양이 있는 T1 에도 권한다 [[harrison-22: 81장 p.603]]"
    source: esmo-2025
    basis: current
    exams: [kmle, usmle]
tables:
  - id: biopsy-method
    title: "생검 방법 — 두께를 잴 수 있나"
    role: comparison
    span: full
    section: "가르는 소견 — 방법마다 보이는 깊이가 다르다"
    columns: ["방법", "언제 고르나", "두께를 잴 수 있나"]
    rows:
      - ["**1–3 mm 여유의 전층 절제생검**", "떼어 내고 바로 꿰맬 수 있는 병변. 등이든 발바닥이든 같다", "**잰다**. 양성이면 치료도 끝난다"]
      - ["깊은 접시 모양 면도(saucerization)", "작고 납작한 병변을 1–3 mm 여유로 통째로 뜰 수 있을 때", "깊은 망상진피까지 떠야 잰다"]
      - ["얕은 면도생검", "흑색종이 의심되면 고르지 않는다", "못 잰다. 아래쪽이 잘려 나간다"]
      - ["병변 일부의 펀치 · 절개생검", "크거나 **얼굴 · 손 · 발**이라 전체를 떼기 어려울 때만", "실제보다 얇게 나올 수 있다. 가장 솟았거나 어두운 곳을 깊게 뗀다"]
      - ["손발톱의 검은 띠", "손발톱바탕질(nail matrix)에서 뗀다", "종양이 시작되는 곳을 떼야 진단된다"]
    note: "절제생검과 부분 생검 [[harrison-22: 81장 p.600–601]] [[esmo-2025: 진단]], 깊은 면도와 부분 펀치의 한계 [[shellenberger-2020: 서론]], 손발 [[kim-2021: 서론]], 손발톱 [[ito-2023: 4.1절]]."
  - id: thickness-next
    title: "Breslow 두께가 정하는 다음 수술"
    role: treatment
    span: full
    section: "선택 — 두께를 알고 나서 폭을 정한다"
    columns: ["두께", "넓은 절제의 여유", "감시림프절 생검"]
    rows:
      - ["제자리암", "0.5–1 cm", "필요 없다"]
      - ["0.8 mm 미만, 궤양 없음(T1a)", "1 cm", "일상적으로 권하지 않는다"]
      - ["0.8–1.0 mm, 또는 더 얇아도 궤양 있음(T1b)", "1 cm", "환자와 상의한다"]
      - ["1 mm 초과 2 mm 까지(T2)", "1–2 cm", "**권한다**"]
      - ["2 mm 초과(T3 · T4)", "2 cm", "**권한다**"]
      - ["얼굴 · 손 · 발 · 생식기", "더 좁게 할 수 있다. 일부는 모즈 미세도식수술", "두께 기준은 같다"]
    note: "절제 폭 [[harrison-22: 81장 p.603]], 감시림프절 [[esmo-2025: 병기 결정]]. 두 자료가 다른 칸은 「시험 쟁점」에 있다."
diagram:
  title: "의심 병변 — 생검에서 수술 폭까지"
  nodes:
    - {id: start, kind: start, text: "커지거나 색이 변한 색소 병변"}
    - {id: look, kind: info, text: "모양과 확대경 소견, 구역 림프절을 본다"}
    - {id: whole, kind: decision, text: "전체를 떼어 바로 꿰맬 수 있나?"}
    - {id: exc, kind: step, text: "1–3 mm 여유로 전층 절제생검"}
    - {id: inc, kind: step, text: "가장 솟았거나 어두운 곳을 깊게 부분 생검"}
    - {id: inv, kind: decision, text: "침윤한 흑색종인가?"}
    - {id: benign, kind: end, text: "양성은 끝. 제자리암은 0.5–1 cm 재절제"}
    - {id: thick, kind: decision, text: "두께와 궤양은?"}
    - {id: thin, kind: end, text: "1 cm 넓은 절제만"}
    - {id: mid, kind: end, text: "1 cm 넓은 절제, 감시림프절은 상의"}
    - {id: deep, kind: end, text: "넓은 절제(2 mm 넘으면 2 cm) + 감시림프절"}
  edges:
    - {from: start, to: look}
    - {from: look, to: whole}
    - {from: whole, to: exc, label: "예"}
    - {from: whole, to: inc, label: "어렵다"}
    - {from: exc, to: inv}
    - {from: inc, to: inv}
    - {from: inv, to: benign, label: "아니오"}
    - {from: inv, to: thick, label: "예"}
    - {from: thick, to: thin, label: "0.8 미만"}
    - {from: thick, to: mid, label: "0.8–1 · 궤양"}
    - {from: thick, to: deep, label: "1 mm 초과"}
diagram_notes:
  - "부분 생검이 음성이어도 의심이 남으면 남은 병변을 떼어 다시 본다. 일부만 떼면 진단을 놓칠 수 있다 [[shellenberger-2020: 서론]]."
  - "감시림프절 생검은 되도록 넓은 절제와 같은 날 한다 [[esmo-2025: 병기 결정]]."
pitfalls:
  - contrast: "작은 반점이니 면도생검이나 2 mm 펀치면 충분하다?"
    point: "진단만이 아니라 두께가 필요하다. 면도는 깊은 쪽 경계가, 펀치는 옆쪽 경계가 남기 쉽다 [[harrison-22: 81장 p.601]]. 일부만 떼면 가장 깊은 곳을 놓쳐 실제보다 얇게 나올 수 있다 [[shellenberger-2020: 서론]]. 1 cm 안팎이면 발바닥이라도 통째로 뗄 수 있는지 먼저 본다."
    exception: "크거나 얼굴 · 손 · 발이라 전체를 떼기 어려우면 부분 생검이 답이다. 부분 생검이 전이를 돕지는 않는다 [[harrison-22: 81장 p.600]]."
    covers: ["kmle-2026-1166:C", "kmle-2026-1540:A", "kmle-2026-1830:B", "kmle-2026-1830:E", "kmle-2026-2129:A", "kmle-2026-2129:C"]
  - contrast: "어차피 흑색종 같으니 처음부터 2 cm 넓게 뗀다?"
    point: "2 cm 는 두께가 2 mm 를 넘을 때의 폭이다 [[harrison-22: 81장 p.603]]. 확진 전에 넓게 떼면 양성이거나 얇은 병변에 지나친 수술이 된다. 림프 길이 망가져 감시림프절을 찾기도 어려워진다 [[pavlidis-2022: 본문]]."
    covers: ["kmle-2026-1166:D", "kmle-2026-1540:D"]
  - contrast: "퍼졌는지부터 — 감시림프절 생검이나 PET?"
    point: "감시림프절 생검은 흑색종으로 확진되고 두께를 안 다음에 정한다. 피부에 국한된 흑색종은 대개 영상검사가 필요 없다 [[harrison-22: 81장 p.603]]. 유럽 지침은 병기 IIB 부터 CT · PET 를 권한다 [[esmo-2025: 병기 결정]]."
    covers: ["kmle-2026-1166:E", "kmle-2026-1830:D", "kmle-2026-2129:D"]
  - contrast: "납작하고 아프지 않으니 몇 달 지켜보거나 얼려 없앤다?"
    point: "변했다는 것만으로 생검 대상이다 [[harrison-22: 81장 p.600]]. 기다리는 동안 두꺼워지면 예후가 나빠진다. 얼리면 진단할 조직이 사라진다."
    covers: ["kmle-2026-1166:A", "kmle-2026-1540:B", "kmle-2026-1540:E", "kmle-2026-1830:A", "kmle-2026-2129:B"]
exam_points:
  kmle: "발바닥 · 등의 변하는 색소 반점 → 1–3 mm 여유 전층 절제생검. 면도 · 펀치 · 광범위 절제 · 감시림프절 보기는 모두 「순서가 틀린」 답이다."
  usmle: "Changing pigmented lesion → full-thickness excisional biopsy with 1–3 mm margins. Breslow depth 가 prognosis · wide excision margin · sentinel node biopsy 를 정한다."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 59: Approach to the Patient with a Skin Disorder · Chapter 81: Cancer of the Skin"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 59장 p.377, 381 · 81장 p.600–603"
    checked_at: 2026-12-22
    checked: "22판 본문 대조 — 59장: p.377 흑색종 사진과 비대칭 · 경계 · 색 · 6 mm 초과 · 변화, p.381 피부 생검 방법(절제 · 깊은 면도 · 펀치). 81장: p.600 ABCDE(6 mm 초과) · 1–3 mm 여유의 절제생검 · 큰 병변과 얼굴 · 손 · 발의 부분 생검 · 부분 생검이 전이를 돕지 않음, p.601 병변의 가장 깊은 곳까지 포함 · 펀치와 면도의 경계 차이 · Breslow 두께의 정의와 병리 보고 항목, p.602 재발을 가장 잘 예측하는 것은 Breslow 두께, 다음이 궤양, p.603 절제 폭(제자리암 0.5–1.0 cm, 1 mm 이하 1 cm, 1–2 mm 는 1–2 cm, 2 mm 초과 2 cm) · 좁은 절제가 되는 부위 · 감시림프절 기준(1 mm 초과나 궤양 있는 T1 은 권고, 0.75–1.0 mm 는 고려, 0.75 mm 이하는 권하지 않음) · 국한된 병변에는 영상검사 비적응 · 림프절 전체 절제는 일상 처치가 아님"
    verified: text
  - id: esmo-2025
    org: "European Society for Medical Oncology (ESMO)"
    title: "Cutaneous melanoma: ESMO Clinical Practice Guideline for diagnosis, treatment and follow-up"
    kind: guideline
    year: 2025
    citation: "Amaral T, Ottaviano M, Arance A, et al. Ann Oncol 2025;36(1):10–30"
    doi: "10.1016/j.annonc.2024.11.006"
    pmid: "39550033"
    url: "https://doi.org/10.1016/j.annonc.2024.11.006"
    checked_at: 2026-12-22
    checked: "공개 본문(PMC7618628) 대조 — 진단: 좁은 여유의 전층 완전 절제[II, A], 재건 수술 없이 못 떼는 큰 병변은 생검 가능[II, C], 두께는 0.1 mm 단위. 병기 결정: pT1a 는 감시림프절 생검을 일상적으로 권하지 않음[II, E], pT1b 는 상의[III, B], 1.0 mm 초과는 권고[I, A], 넓은 절제와 같은 때 시행, IIB 이상은 영상검사[III, B]. 국소 치료: 제자리암 0.5 cm · 2 mm 이하 1 cm · 2 mm 초과 2 cm[III, B], 손발과 얼굴은 기능 보존을 위해 좁은 여유나 미세도식수술 허용"
    verified: text
  - id: garbe-2025
    org: "EADO / EDF / EORTC"
    title: "European consensus-based interdisciplinary guideline for melanoma. Part 2: Treatment - Update 2024"
    kind: guideline
    year: 2025
    citation: "Garbe C, Amaral T, Peris K, et al. Eur J Cancer 2025;215:115153"
    doi: "10.1016/j.ejca.2024.115153"
    pmid: "39709737"
    url: "https://doi.org/10.1016/j.ejca.2024.115153"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조 — 1–2 cm 여유의 절제, 감시림프절 생검은 두께 1.0 mm 이상이거나 0.8 mm 이상 + 추가 위험 인자"
    verified: abstract
  - id: shellenberger-2020
    org: "Mayo Clinic Proceedings: Innovations, Quality & Outcomes"
    title: "Impact of Biopsy Technique on Clinically Important Outcomes for Cutaneous Melanoma: A Systematic Review and Meta-analysis"
    kind: review
    year: 2020
    citation: "Shellenberger RA, Fayyaz F, Sako Z, Schaeffer M. Mayo Clin Proc Innov Qual Outcomes 2020;4(4):373–383"
    doi: "10.1016/j.mayocpiqo.2020.04.005"
    pmid: "32793865"
    checked_at: 2026-12-22
    checked: "공개 본문(PMC7411171) 대조 — 서론에서 미국피부과학회 지침이 절제생검으로 인정하는 세 방법(타원 절제 · 병변을 둘러싼 펀치 · 깊은 망상진피까지의 깊은 면도)과 1–3 mm 옆 여유 · 전층, 부분 펀치는 진단을 놓치거나 두께를 낮게 잴 수 있음"
    verified: text
  - id: kim-2021
    org: "Scientific Reports"
    title: "Effect of changes in Breslow thickness between the initial punch biopsy results and final pathology reports in acral lentiginous melanoma patients"
    kind: other
    year: 2021
    citation: "Kim TH, Kim JC, Kwon JE, Kim YC, Choi JW. Sci Rep 2021;11(1):19885"
    doi: "10.1038/s41598-021-99422-6"
    pmid: "34615974"
    checked_at: 2026-12-22
    checked: "공개 본문(PMC8494939) 대조 — 국내 말단흑자흑색종 44명. 아시아인에서 가장 흔한 아형, 손 · 발바닥과 손발가락 끝은 전체 절제가 어려워 부분 생검을 많이 함, 첫 펀치보다 최종 두께가 늘어난 환자 26명, 두께 변화는 흑색종 사망과 관련이 없었음"
    verified: text
  - id: ito-2023
    org: "Journal of Clinical Medicine"
    title: "Nail Apparatus Melanoma: Current Management and Future Perspectives"
    kind: review
    year: 2023
    citation: "Ito T, Hashimoto H, Kaku-Ito Y, et al. J Clin Med 2023;12(6):2203"
    doi: "10.3390/jcm12062203"
    pmid: "36983205"
    checked_at: 2026-12-22
    checked: "공개 본문(PMC10057171) 대조 — 손발톱바탕질에서 생검, 바탕질 생검은 손발톱 변형을 남길 수 있음, 뼈 침범이 없는 제자리암 · 얇은 병변은 손발가락을 남기는 절제가 쓰임, 뼈를 침범하면 절단"
    verified: text
  - id: pavlidis-2022
    org: "World Journal of Clinical Oncology"
    title: "Diagnostic biopsy of cutaneous melanoma, sentinel lymph node biopsy and indications for lymphadenectomy"
    kind: review
    year: 2022
    citation: "Pavlidis ET, Pavlidis TE. World J Clin Oncol 2022;13(10):861–865"
    doi: "10.5306/wjco.v13.i10.861"
    pmid: "36337309"
    checked_at: 2026-12-22
    checked: "공개 본문(PMC9630995) 대조 — 생검 여유를 1–3 mm 로 좁게 두는 것은 림프 길을 지켜 감시림프절을 찾을 수 있게 하려는 것"
    verified: text
  - id: muller-2024
    org: "Dermatology"
    title: "Validation of a Dermatoscopy-Based Algorithm for the Diagnosis of Acral Melanoma"
    kind: other
    year: 2024
    citation: "Müller C, Kittler H, Tschandl P, Rinner C. Dermatology 2024;240(5-6):793–802"
    doi: "10.1159/000541591"
    pmid: "39369689"
    checked_at: 2026-12-22
    checked: "공개 본문(PMC11651327) 서론 대조 — 말단 흑색종은 색소가 능선을, 말단 모반은 고랑을 따름. 능선 평행 무늬는 비교적 특이하지만 말단 흑색종의 절반까지는 보이지 않을 수 있음"
    verified: text
checks:
  - q: "등에 1년 새 커진 9 mm 의 여러 색 반점이 있다. 1–3 mm 여유로 통째로 떼는 가장 큰 까닭은?"
    a: "종양의 가장 깊은 곳까지 담아 Breslow 두께를 재려고."
    d: ["절제 경계를 충분히 두어 한 번에 완치시키려고.", "림프절 전이가 있는지를 함께 확인하려고.", "흉터를 가장 작게 남겨 미용 결과를 높이려고."]
  - q: "절제생검에서 궤양 없는 두께 2.6 mm 흑색종이 나왔고 림프절은 만져지지 않는다. 다음 수술은?"
    a: "2 cm 여유의 넓은 절제와 감시림프절 생검."
    d: ["0.5 cm 여유의 재절제와 6개월 추적.", "1 cm 여유의 넓은 절제와 구역 림프절 전체 절제.", "2 cm 여유의 넓은 절제와 1년 추적."]
  - q: "뺨을 넓게 덮은 4 cm 갈색 반점이 의심된다. 통째로 떼면 피판이 필요하다. 어떻게 생검하나?"
    a: "가장 솟았거나 가장 어두운 곳을 포함해 깊게 부분 생검한다."
    d: ["색이 가장 옅은 가장자리를 얇게 면도 생검한다.", "2 cm 여유로 넓게 떼고 바로 피판으로 덮는다.", "생검 없이 냉동치료를 하고 색이 빠지는지 본다."]
variants:
  - id: v1
    context: "생검이 끝난 뒤 — 두께를 읽고 다음 수술을 정한다"
    stem: "49세 남자가 종아리의 검은 점을 떼고 2주 뒤 결과를 들으러 왔다. 떼기 전 점은 8 mm 였고 2 mm 여유로 전층 절제했다. 병리 결과는 흑색종이고 Breslow 두께 2.6 mm, 궤양 없음, 옆과 깊은 경계에 종양 세포 없음이다. 상처는 잘 아물었다. 오금과 사타구니에서 만져지는 림프절은 없고 다른 증상도 없다. 다음 처치로 가장 알맞은 것은?"
    choices: ["A. 경계가 깨끗하므로 3개월마다 추적 관찰", "B. 0.5 cm 여유로 재절제", "C. 2 cm 여유로 넓은 절제와 감시림프절 생검", "D. 1 cm 여유로 넓은 절제와 사타구니 림프절 전체 절제", "E. 양전자단층촬영을 하고 음성이면 추적 관찰"]
    answer: "C"
    explanation: "생검의 2 mm 여유는 진단용이다. 경계가 깨끗해도 국소 재발을 막는 넓은 절제가 따로 필요하고, 두께가 2 mm 를 넘으면 여유는 2 cm 다 [[harrison-22: 81장 p.603]]. 1 mm 를 넘으면 감시림프절 생검도 권한다 [[esmo-2025: 병기 결정]]. 0.5 cm 는 제자리암의 폭이다. 림프절 전체 절제는 감시림프절이 양성이어도 더는 일상적으로 하지 않는다 [[harrison-22: 81장 p.603]]. 이 두께에서 증상과 림프절이 없으면 영상검사는 수술을 대신하지 못한다."
    kind: application
  - id: v2
    context: "같은 의심, 전체를 떼기 어려운 자리와 크기"
    stem: "76세 여자가 왼쪽 뺨의 갈색 얼룩이 5년에 걸쳐 넓어졌다며 왔다. 얼룩은 3.4 × 2.6 cm 로 아래 눈꺼풀 가까이까지 이어지고, 갈색과 검은색이 섞여 있으며 경계가 들쭉날쭉하다. 바깥쪽 한곳이 여섯 달 전부터 검게 솟았다. 전체를 떼려면 피판 재건이 필요하다. 목과 귀 앞에서 만져지는 림프절은 없다. 진단을 위해 먼저 할 것은?"
    choices: ["A. 2 cm 여유로 광범위 절제하고 피판 재건", "B. 색이 옅은 가장자리의 얕은 면도생검", "C. 목 감시림프절 생검", "D. 검게 솟은 곳을 포함한 깊은 부분 생검", "E. 6개월 뒤 피부확대경 재검"]
    answer: "D"
    explanation: "원칙은 전체 절제생검이지만, 크거나 얼굴처럼 전체를 떼기 어려운 곳은 가장 솟았거나 가장 어두운 부분을 포함한 부분 생검이 허용된다 [[harrison-22: 81장 p.600]]. 솟은 곳이 가장 깊이 파고들었을 가능성이 크다. 옅은 가장자리를 얕게 뜨면 침윤을 놓친다. 확진 전에 광범위 절제와 재건을 하면 두께에 맞는 폭을 정할 수 없고, 감시림프절 생검은 두께를 안 다음의 일이다."
    kind: application
figures_rejected:
- asset: PMC-PMC13342755_FIGURE2
  reason: 피부확대경 패널이 189픽셀 높이라 인쇄 기준(250픽셀)에 못 미친다 — 소견은 맞지만 해상도 부족
- asset: PMC-PMC9397077_Figure5
  reason: 소견은 맞지만 피부확대경 패널(B)이 약 345×235픽셀이라 인쇄 기준(짧은 변 250픽셀)에 못 미친다
- asset: PMC-PMC7818404_FIGURE1
  reason: 소견은 맞지만 평행 능선 확대 패널(b′)이 약 253×172픽셀이라 인쇄 기준(짧은 변 250픽셀)에 못 미친다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc7866093_figure3-431-12-755-349.jpg
  kind: dermoscopy
  at: 판단 — 확진과 두께를 한 번에 얻는다
  shows: 발바닥 흑색종의 피부확대경 — 평행 능선 무늬와 구조 없는 짙은 갈색 · 검은 부분
  look_for:
  - 아래와 오른쪽 가장자리에서 갈색 줄이 나란히 뻗는다
  - 가운데는 무늬 없이 짙은 갈색과 검은색으로 덮였다
  label: '「Plantar melanoma. Clinical presentation (a) reveals a black irregular macule. Dermoscopy (b) shows a parallel ridge pattern and structureless dark brown and black areas.」 — Cutaneous and Mucosal Melanomas of Uncommon Sites: Where Do We Stand Now?'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Cutaneous and Mucosal Melanomas of Uncommon Sites: Where Do We Stand Now?. Journal of Clinical Medicine'
  doi: 10.3390/jcm10030478
  credit: 'Cutaneous and Mucosal Melanomas of Uncommon Sites: Where Do We Stand Now?. J Clin Med. 2021 Jan 28;10(3):478. doi: 10.3390/jcm10030478 (CC BY) — Figure 3'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC7866093/
  asset: PMC-PMC7866093_Figure3
  privacy_check: 발바닥 병변 확대 패널만 — 얼굴·문신·이름·병원 표지 없음
  crop: 431,12,755,349
---

## 판단 — 확진과 두께를 한 번에 얻는다
- 어떤 점이 의심스러운지는 모양보다 변화가 먼저 말해 준다. 최근 커지거나 색이 바뀐 점, 다른 점들과 혼자 다르게 생긴 점은 생검한다 [[harrison-22: 59장 p.377, 81장 p.600]].
- 발바닥은 피부확대경이 돕는다. 말단 흑색종은 색소가 능선을, 양성 모반은 고랑을 따른다. 다만 흑색종의 절반까지는 이 무늬가 없을 수 있어, 없다고 안심하지 않는다 [[muller-2024: 서론]].
- 생검에서 얻을 답은 둘이다. 흑색종인가, 그리고 얼마나 깊은가. 절제생검은 한 번에 둘 다 답한다.
- 퇴행 소견이 있는 점은 「퇴행 구조 색소 병변」 정리본에서 이어 본다.

## 기전 — 깊이가 곧 퍼질 기회다
Breslow 두께는 표피 과립층 꼭대기(궤양이 있으면 그 바닥)에서 종양의 가장 깊은 곳까지의 거리다 [[harrison-22: 81장 p.601]]. 종양은 진피로 깊이 내려갈수록 림프관과 혈관을 만난다. 그래서 두께가 재발을 가장 잘 예측하고, 궤양이 그다음이다 [[harrison-22: 81장 p.602]]. 바닥이 잘린 조직으로는 이 거리를 잴 수 없다.

## 가르는 소견 — 방법마다 보이는 깊이가 다르다
- 표에서 볼 것은 하나, 바닥까지 담기는가다. 이름이 면도라도 깊은 진피까지 통째로 뜨면 절제생검으로 치고, 이름이 펀치라도 병변 전체를 둘러싸면 마찬가지다 [[shellenberger-2020: 서론]].
- 말단흑자흑색종은 아시아인에서 가장 흔한 아형이다. 국내 환자 44명에서 첫 펀치보다 최종 두께가 늘어난 사람이 26명이었다 [[kim-2021: 결과]]. 부분 생검의 두께는 잠정값으로 읽는다.

## 선택 — 두께를 알고 나서 폭을 정한다
- 생검의 1–3 mm 는 진단용, 넓은 절제의 0.5–2 cm 는 치료용 여유다. 생검 경계가 깨끗해도 흑색종이면 넓은 절제를 따로 한다.
- 생검을 좁게 하는 데는 까닭이 있다. 주변 림프 길을 남겨야 나중에 감시림프절을 찾는다 [[pavlidis-2022: 본문]].

## 권고와 예외
- 넓은 절제에는 피하지방을 포함한다 [[harrison-22: 81장 p.603]].
- 손발톱 흑색종은 뼈를 침범하지 않은 얇은 병변이면 손발가락을 남기는 절제를 쓰고, 뼈를 침범하면 절단한다 [[ito-2023: 5.1절]].
- 감시림프절이 양성이면 CT 나 PET/CT 로 먼 전이를 찾는다. 남은 림프절을 모두 떼는 수술은 더는 일상적으로 하지 않는다 [[harrison-22: 81장 p.603]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 1–2 mm 흑색종의 절제 폭** — 시험 기준: 1–2 cm, 제자리암은 0.5–1 cm [[harrison-22: 81장 p.603]] / 다른 기준: 2 mm 이하는 모두 1 cm, 제자리암은 0.5 cm [[esmo-2025: 국소 치료]] / 왜 다른가: 해리슨은 미국 NCCN 을 옮겼고, 유럽 지침은 좁은 쪽 값 하나로 정했다 / 시험에서는: KMLE 2 mm 초과면 2 cm 만은 확실히 · USMLE 1–2 mm 는 1–2 cm.
- **Z2 충돌 · 얇은 흑색종의 감시림프절** — 시험 기준: 0.8 mm 이상이거나 궤양이 있으면 상의, 1 mm 초과면 권고 [[esmo-2025: 병기 결정]] / 다른 기준: 0.75–1.0 mm 는 고려, 궤양이 있으면 T1 도 권고 [[harrison-22: 81장 p.603]], 유럽 다학제 합의는 0.8 mm 이상에 위험 인자가 더 있으면 시행 [[garbe-2025: 초록]] / 왜 다른가: 유럽 지침은 병기표 8판의 0.8 mm 를, 해리슨은 전이 확률 5 % · 10 % 를 기준으로 삼았다 / 시험에서는: KMLE 0.8 mm 와 궤양 · USMLE 1 mm 초과면 시행.
