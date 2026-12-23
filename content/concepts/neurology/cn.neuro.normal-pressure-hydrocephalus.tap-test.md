---
id: cn.neuro.normal-pressure-hydrocephalus.tap-test
type: concept
topic: Neurology
see_also: []
date: 2026-12-22
updated: 2026-12-24
version: 2
outline: h29             # 기본틀 슬롯 「Dementia」(해리슨 22판 31장) — 정상압수두증 절은 442장 p.3483 에 있다
roots: [cn.physio.csf-dynamics.production-and-intracranial-pressure]
confidence: medium
review_status: unreviewed
note_form: 2
title: "정상압수두증 — 단락술 전에 요추 배액 검사"
objective: "보행장애 · 요실금 · 인지저하와 교통성 뇌실 확장이 함께 있을 때 대량 요추 배액 검사로 단락술 반응을 예측하고, 음성이어도 배제하지 못하는 까닭과 비슷한 치매 · 파킨슨증과의 차이를 설명한다"
objective_kind: 검사 선택
condition: 정상압수두증(normal pressure hydrocephalus)
exams: [kmle, usmle]
summary:
  - "결론: 단락술 전에 뇌척수액 30–50 mL 를 빼고 걸음을 다시 잰다 — 좋아지면 단락술에 들을 가능성이 크다."
  - "시험 단서: 발이 바닥에 붙는 걸음(magnetic gait)이 먼저, 이어 요실금과 느린 사고 + 고랑에 비해 큰 뇌실."
  - "왜: 뇌척수액이 늦게 흡수되어 뇌실이 커진 병이라, 조금 빼 보면 단락술의 효과를 미리 볼 수 있다."
  - "배액 뒤 그대로여도 배제하지 못한다 — 지속 요추 배액이나 세 증상 · 영상을 합쳐 다시 판단한다."
criteria:
  - id: tap-volume-timing
    name: 배액량과 재는 때
    kind: 검사 방법
    population: "정상압수두증이 의심되고 중뇌수도관이 열린 성인"
    statement: "한 번에 30–50 mL 를 뺀다. 이 범위 안에서는 양에 따른 차이가 없다. 2–4시간 뒤와 다음 날 걸음을 재고, 첫 주 안에 여러 번 잰다 [[japan-inph-2021: CQ-6–7]]"
    exceptions: "양보다 재는 방법과 때가 더 중요하다. 인지와 소변은 걸음보다 늦게 좋아지는 편이다 [[japan-inph-2021: CQ-7]]"
    source: japan-inph-2021
    basis: current
    exams: [kmle, usmle]
  - id: evans-index
    name: Evans 지수
    kind: 영상 기준
    population: "뇌실 확장을 보는 성인"
    statement: "양쪽 앞뿔의 최대 너비 ÷ 같은 단면의 두개골 안쪽 최대 너비가 0.3 을 넘으면 뇌실 확장으로 본다 [[japan-inph-2021: 영상 절]]"
    exceptions: "0.3 이하인 환자도 있다. 뇌가 위축되어도 뇌실은 커지므로 고랑과 함께 본다"
    source: japan-inph-2021
    basis: current
    exams: [kmle, usmle]
  - id: csf-pressure
    name: 뇌척수액 압력과 성분
    kind: 진단 기준
    population: "특발성 정상압수두증이 의심되는 성인"
    statement: "압력 200 mmH2O 이하이고 성분이 정상이다 [[japan-inph-2021: 진단 기준]]"
    exceptions: "이보다 높아도 완전히 배제하지는 못한다 — 다른 병부터 찾는다 [[japan-inph-2021: 뇌척수액 절]]"
    source: japan-inph-2021
    basis: current
    exams: [kmle, usmle]
tables:
  - id: gait-dementia-ddx
    section: "가르는 소견 — 걸음 · 인지 · 뇌실"
    title: "걸음이 느리고 기억이 나빠진 노인 — 다섯 병"
    role: differential
    span: full
    columns: ["질환", "걸음", "인지 · 함께 보이는 것", "영상", "근거"]
    rows:
      - ["정상압수두증", "일찍 나타난다. 기저는 넓고 보폭은 짧으며 발이 바닥에 붙는다", "느린 사고 같은 집행기능 저하. 요절박과 요실금", "뇌실이 고랑보다 크다. 실비우스틈은 넓고 정수리 고랑은 좁다", "[[harrison-22: 442장 p.3483]]"]
      - ["파킨슨병", "구부정하고 종종걸음. 팔 흔들기가 준다", "안정 시 떨림, 좌우 차이. 레보도파가 잘 듣는다", "도파민 영상에서 선조체 섭취가 비대칭으로 준다", "[[harrison-22: 28장 p.178]] [[harrison-22: 446장 p.3495]]"]
      - ["알츠하이머병", "초기에는 걸음 장애가 두드러지지 않는다", "기억 저하로 시작하는 사람이 약 75 %", "해마와 뒤쪽 피질의 위축", "[[harrison-22: 31장 p.195]] [[harrison-22: 442장 p.3476]]"]
      - ["피질하 혈관성 치매", "기저가 넓고 끄는 걸음. 구부정하고 팔 흔들기가 준다", "구음장애, 감정실금, 다리 반사항진. 혈관 위험인자", "뇌실 둘레와 피질하 백질의 넓은 변화", "[[harrison-22: 28장 p.178]] [[harrison-22: 31장 p.195]] [[harrison-22: 444장 p.3490]]"]
      - ["루이소체 치매", "파킨슨병과 비슷한 걸음과 경직", "되풀이되는 환시, 하루에도 오르내리는 인지, 렘수면 행동장애", "도파민 운반체 섭취가 준다. 알츠하이머병에서는 정상이다", "[[harrison-22: 31장 p.195]] [[harrison-22: 445장 p.3492]]"]
    note: "걸음이 먼저 나빠지고 기억 저하가 가벼우면 혈관성 치매나 정상압수두증을 생각한다 [[harrison-22: 442장 p.3476]]. 둘은 MRI 의 백질 변화와 뇌실 모양으로 가른다."
  - id: tap-reading
    section: "선택 — 배액 검사를 읽는 법"
    title: "배액 뒤 걸음이 어떤가"
    role: tests
    span: column
    columns: ["결과", "뜻", "다음"]
    rows:
      - ["잠깐이라도 좋아졌다", "양성. 양성으로 수술받은 사람의 84 % 가 좋아졌다 [[tap-meta-2026]]", "단락술을 상의한다"]
      - ["그대로다", "배제하지 못한다. 걸음이 그대로였던 55명 중 39명(71 %)도 단락술에 반응했다 [[tap-meta-2026]]", "반복 배액이나 지속 요추 배액. 세 증상과 영상이 전형적이면 단락술도 상의한다"]
diagram:
  title: "발이 붙는 걸음에서 단락술까지"
  nodes:
    - {id: start, kind: start, text: "발이 붙는 걸음 + 요실금 · 느린 사고"}
    - {id: vent, kind: decision, text: "MRI 에서 뇌실이 고랑보다 큰가?"}
    - {id: other, kind: end, text: "정상압수두증 아님 — 다른 원인을 찾는다"}
    - {id: aq, kind: decision, text: "중뇌수도관이 열려 있나?"}
    - {id: obst, kind: end, text: "폐쇄성 수두증 — 요추천자 말고 의뢰"}
    - {id: lp, kind: info, text: "요추천자로 30–50 mL 배액, 압력 확인"}
    - {id: gait, kind: decision, text: "배액 뒤 걸음이 좋아졌나?"}
    - {id: shunt, kind: end, text: "단락술 상의"}
    - {id: more, kind: end, text: "배제 못함 — 지속 요추 배액 · 영상 종합"}
  edges:
    - {from: start, to: vent}
    - {from: vent, to: other, label: "아니오"}
    - {from: vent, to: aq, label: "예"}
    - {from: aq, to: obst, label: "막힘"}
    - {from: aq, to: lp, label: "열림"}
    - {from: lp, to: gait}
    - {from: gait, to: shunt, label: "예"}
    - {from: gait, to: more, label: "아니오"}
diagram_notes:
  - "영상에서 수두증이 없으면 증상이 맞아도 이 진단을 붙이지 않는다 [[harrison-22: 442장 p.3483]]."
  - "뇌척수액이 나가는 길이 막힌 폐쇄성 수두증에서 요추천자를 하면 뇌탈출 위험이 있다 [[harrison-22: 144장 p.1133]]."
  - "걸음은 배액 전과 같은 방법으로 잰다. 일어나 걷기 검사나 짧은 거리 걷기를 쓰고 영상으로 남긴다 [[japan-inph-2021: CQ-6]]."
pitfalls:
  - contrast: "배액 뒤에도 걸음이 그대로면 정상압수두증이 아니다?"
    point: "아니다. 위음성이 많아 배제하지 못한다. 증상이 오래된 사람일수록 위음성이 잦다. 배액 검사 음성 하나로 단락술을 포기하지 않는다 [[japan-inph-2021: CQ-6]] [[tap-meta-2026]]."
  - contrast: "넓은 기저 vs 넓은 보폭"
    point: "이 병은 두 발 사이(기저)가 넓고 한 걸음의 길이(보폭)는 짧다. 안정 시 떨림이 없고 레보도파에 좋아지지 않으면 파킨슨병에서 멀어진다."
    covers: ["kmle-2026-1180:C", "kmle-2026-1458:A", "kmle-2026-1845:D", "kmle-2026-2143:D", "usmle-2026-0234:B"]
  - contrast: "뇌실이 크다 = 정상압수두증?"
    point: "뇌가 위축되어도 뇌실은 커진다. 고랑까지 넓고 해마가 위축되었으면 알츠하이머병 쪽이다. 정상압수두증은 정수리 고랑이 오히려 좁다 [[harrison-22: 442장 p.3483]]."
    covers: ["kmle-2026-1180:A"]
  - contrast: "진단이 맞아 보이면 바로 단락술?"
    point: "단락술에는 경막하 혈종 · 감염 · 단락 기능 이상이 따른다. 그래서 반응할 사람을 배액 검사로 먼저 고른다. 뇌수조조영술은 반응을 예측한다는 근거가 부족하다 [[harrison-22: 442장 p.3483]] [[aan-2015]]."
    covers: ["kmle-2026-2143:E", "usmle-2026-0234:A"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 31: Dementia · Chapter 442: Alzheimer's Disease (Normal-pressure hydrocephalus)"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 31장 Dementia, p.193–200 · 442장 Alzheimer's Disease, p.3475–3485 · 28장 p.178 · 144장 p.1133 · 444장 p.3490 · 445장 p.3492 · 446장 p.3495"
    checked_at: 2026-12-22
    checked: "본문 대조 — 442장 p.3483 정상압수두증 절(세 증상 · 영상 · 기전 · 30–50 mL 배액의 한계 · 입원 배액 평가 · 단락술 반응 30–50 % · 합병증), p.3476 치매 감별 단서, 31장 p.195 병력 단서와 p.197 영상, 28장 p.178 전두엽 보행장애, 144장 p.1133 폐쇄성 수두증의 요추천자 위험, 444장 p.3490 백질 변화, 445장 p.3492 표, 446장 p.3495 파킨슨병 진단과 도파민 영상"
    verified: text
  - id: japan-inph-2021
    org: "Japanese Society of Normal Pressure Hydrocephalus (Nakajima M, et al.)"
    title: "Guidelines for Management of Idiopathic Normal Pressure Hydrocephalus (Third Edition)"
    kind: guideline
    year: 2021
    citation: "Neurol Med Chir (Tokyo) 2021;61(2):63-97"
    doi: "10.2176/nmc.st.2020-0292"
    pmid: "33455998"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7905302/"
    checked_at: 2026-12-22
    checked: "PMC7905302 본문 대조 — 진단 기준(압력 200 mmH2O 이하 · 정상 성분), 보행의 특징, Evans 지수와 DESH, CQ-6–7 배액 검사(민감도 58 % · 특이도 75 %, 30–50 mL, 2–4시간과 다음 날, 음성이어도 배제하지 못함), CQ-10 단락술"
    verified: text
  - id: tap-meta-2026
    org: "Huang, Liu"
    title: "Accuracy of post-tap-test assessments for predicting shunt response in idiopathic normal pressure hydrocephalus: a systematic review and comparative diagnostic test accuracy meta-analysis"
    kind: review
    year: 2026
    citation: "J Neurol 2026;274(1)"
    doi: "10.1007/s00415-026-14298-8"
    pmid: "43142468"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13840463/"
    checked_at: 2026-12-22
    checked: "PMC13840463 본문 대조 — 배액 양성으로 수술받은 사람의 84 % 반응(95 % CI 78–88), 전체 임상 판정의 민감도 0.93 · 특이도 0.51, SINPHONI-1 에서 걸음이 그대로였던 55명 중 39명 반응, 근거 확실성 매우 낮음"
    verified: text
  - id: pens-2025
    org: "Luciano M, et al. (PENS)"
    title: "A Randomized Trial of Shunting for Idiopathic Normal-Pressure Hydrocephalus"
    kind: trial
    year: 2025
    citation: "N Engl J Med 2025;393(22):2198-2209"
    doi: "10.1056/NEJMoa2503109"
    pmid: "40960253"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12682072/"
    checked_at: 2026-12-22
    checked: "PMC12682072 본문 대조 — 배액 뒤 걸음이 빨라진 99명, 3개월 보행속도 차이 0.21 m/s(95 % CI 0.12–0.31), MoCA · 방광 점수는 유의하지 않음, 낙상 24.5 % 대 46 %, 경막하 혈종 12 % 대 2 %"
    verified: text
  - id: aan-2015
    org: "American Academy of Neurology (Halperin JJ, et al.)"
    title: "Practice guideline: Idiopathic normal pressure hydrocephalus: Response to shunting and predictors of response"
    kind: guideline
    year: 2015
    citation: "Neurology 2015;85(23):2063-71"
    doi: "10.1212/WNL.0000000000002193"
    pmid: "26644048"
    checked_at: 2026-12-22
    checked: "PubMed 초록만 읽음 — 지속 요추 배액이나 반복 요추천자에 반응하면 단락술 반응 가능성이 높다(Level C), 심한 이상반응 11 %, 뇌수조조영술은 근거 부족"
    verified: abstract
checks:
  - q: "정상압수두증이 의심되는 환자에서 단락술의 효과를 미리 보는 검사는?"
    a: "요추천자로 뇌척수액 30–50 mL 를 빼고 앞뒤로 걸음을 잰다"
    d: ["도파민 운반체 영상으로 선조체 섭취를 본다", "뇌수조조영술로 동위원소의 역류를 본다", "아밀로이드 PET 로 침착이 있는지 본다"]
  - q: "배액 뒤에도 걸음이 그대로다. 어떻게 해석하나?"
    a: "배제하지 못한다 — 지속 요추 배액이나 세 증상 · 영상으로 다시 판단한다"
    d: ["정상압수두증이 아니다 — 다른 치매로 보고 약을 쓴다", "단락술에 듣지 않는다 — 수술 후보에서 뺀다", "양이 모자랐다 — 30–50 mL 의 두 배를 바로 뺀다"]
  - q: "무작위 시험에서 단락술로 뚜렷이 좋아진 것은?"
    a: "걸음 속도 — 3개월에 위약보다 0.21 m/s 더 빨라졌다"
    d: ["인지 점수 — 걸음보다 크게 올랐다", "방광 증상 — 석 달 안에 사라졌다", "경막하 혈종 — 위약보다 적었다"]
variants:
  - id: v1
    context: "배액 검사가 음성 — 전형적인 영상이 그대로 남아 있다"
    stem: "75세 여자가 1년 반 전부터 걸음이 느려지고 발이 바닥에 붙은 듯해서 왔다. 8개월 전부터 소변이 급해 지리고 대답이 느려졌다. 떨림과 경직은 없다. 뇌 MRI 에서 측뇌실이 크고 실비우스틈은 넓지만 정수리 고랑은 좁으며, 중뇌수도관은 열려 있고 백질 변화는 가볍다. 요추천자로 뇌척수액 40 mL 를 뺐고 압력과 성분은 정상이었다. 네 시간 뒤와 다음 날 잰 걸음 속도는 전과 같다. 다음으로 가장 적절한 것은?"
    choices: ["A. 알츠하이머병으로 보고 도네페질을 시작한다", "B. 며칠 동안 요추 배액을 지속하며 걸음을 다시 잰다", "C. 레보도파를 석 달 써 본다", "D. 단락술 후보에서 빼고 경과만 본다", "E. 뇌수조조영술로 진단을 뒤집는다"]
    answer: "B"
    explanation: "세 증상과 영상이 전형적이다. 한 번의 배액 검사가 음성이어도 정상압수두증을 배제하지 못한다 [[japan-inph-2021: CQ-6]] [[tap-meta-2026]]. 지속 요추 배액에 반응하면 단락술에 들을 가능성이 높아진다 [[aan-2015]]. 해리슨도 입원해서 배액 앞 · 중간 · 뒤를 지켜보는 방법을 가장 믿을 만하다고 본다 [[harrison-22: 442장 p.3483]]. 떨림 · 경직이 없어 레보도파를 쓸 까닭이 없다."
    kind: application
  - id: v2
    context: "뇌실은 크지만 길이 막혔다 — 같은 검사가 위험해진다"
    stem: "67세 남자가 1년 전부터 걸음이 느려지고 소변을 자주 지려서 왔다. 최근에는 아침에 머리가 아프다. 뇌 MRI 에서 측뇌실과 제3뇌실이 크게 늘어나 있고 제4뇌실은 크기가 정상이다. 중뇌수도관은 좁아져 뇌척수액 흐름이 보이지 않는다. 다음으로 가장 적절한 것은?"
    choices: ["A. 요추천자로 뇌척수액 40 mL 를 뺀다", "B. 사흘 동안 요추 배액을 지속한다", "C. 레보도파를 시작한다", "D. 요추천자를 하지 않고 신경외과에 의뢰한다", "E. 아밀로이드 PET 를 찍는다"]
    answer: "D"
    explanation: "제3뇌실까지만 크고 수도관이 좁으면 중뇌수도관 협착에 의한 폐쇄성 수두증이다. 정상압수두증은 수도관이 열린 교통성 수두증이다 [[harrison-22: 442장 p.3483]]. 길이 막힌 상태에서 요추천자를 하면 뇌탈출 위험이 있어, 뇌실 쪽에서 직접 배액하는 치료를 신경외과와 정한다 [[harrison-22: 144장 p.1133]]."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc12548762_figure1.jpg
  kind: mri
  at: 가르는 소견 — 걸음 · 인지 · 뇌실
  shows: 특발성 정상압수두증의 FLAIR MRI — 넓어진 뇌실과 넓은 실비우스틈(DESH 양상)
  look_for:
  - 'A: 양쪽 가쪽뇌실이 크게 넓고, 뇌실 둘레 백질이 양쪽 모두 하얗다'
  - 'C: 실비우스틈(짧은 화살표)이 넓게 벌어져 있다'
  label: '「Brain MRI FLAIR sequences showing findings consistent with iNPHA: Axial FLAIR image demonstrating ventriculomegaly with increased transverse diameter of the lateral ventricles (double-headed arrows). Note the presence of symmetric periventricular hyperintensities adjacent to the ventricular margins (single arrow), consistent with transependymal CSF seepage. B: Axial FLAIR image at the level of the temporal lobes shows prominent temporal horns (arrows), a hallmark of ventricular dilation in iNPH. C: Axial FLAIR image highlighting DESH pattern, characterized by narrowed high-convexity sulci (long arrow) and enlarged Sylvian fissures (short arrow), supporting the diagnosis of iNPH.MRI: magnetic resonance imaging, FLAIR: fluid-attenuated inversion recovery, iNPH: idiopathic normal pressure hydrocephalus, CSF: cerebrospinal fluid, DESH: disproportionately enlarged subarachnoid space hydrocephalus」 — Incidental Diagnosis of Normal Pressure Hydrocephalus in Elderly Patients Presenting
    With Acute Neurological Illnesses: A Report of Two Cases'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Incidental Diagnosis of Normal Pressure Hydrocephalus in Elderly Patients Presenting With Acute Neurological Illnesses: A Report of Two Cases. Cureus'
  doi: 10.7759/cureus.93025
  credit: 'Incidental Diagnosis of Normal Pressure Hydrocephalus in Elderly Patients Presenting With Acute Neurological Illnesses: A Report of Two Cases. Cureus. 2025 Sep 23;17(9):e93025. doi: 10.7759/cureus.93025 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC12548762/
  asset: PMC-PMC12548762_Figure1
  privacy_check: 축면 FLAIR 세 장 — 이름·날짜·병원 표지 없음, 길이 계측 숫자와 화살표만 있음, B 는 안와 높이 축면 한 장이지만 얼굴 표면 모습은 보이지 않음
---

## 판단 — 왜 수술 전에 먼저 빼 보나
- 정상압수두증(normal pressure hydrocephalus)은 치매를 부르는 병 가운데 수술로 좋아질 수 있는 드문 병이다 [[harrison-22: 442장 p.3483]]. 그러나 모두가 좋아지지는 않고, 수술에는 합병증이 있다.
- 그래서 단락술(shunt)로 할 일을 요추천자로 미리 흉내 낸다. 뇌척수액을 조금 빼서 뇌실의 부담을 덜고 걸음이 달라지는지 본다. 이것이 요추 배액 검사(CSF tap test)다.
- 걸음을 보는 까닭은 가장 먼저 나빠지고 가장 잘 좋아지는 증상이기 때문이다 [[harrison-22: 442장 p.3483]] [[japan-inph-2021: 예후 절]]. 세 증상이 다 있을 필요는 없다. 인지저하나 요실금이 없는 환자도 많다 [[harrison-22: 28장 p.178]].

## 기전 — 흡수가 늦는데 압력은 왜 정상인가
- 뇌척수액은 대뇌 볼록면을 지나 정맥으로 흡수된다. 이 길이 막히거나 흡수가 늦으면 뇌실이 커진다. 과정이 아주 느려서 압력은 정상 범위의 높은 쪽에 머문다 [[harrison-22: 442장 p.3483]].
- 커진 뇌실이 이마엽 아래 백질을 늘이고 비틀어 증상이 생기는 것으로 짐작한다. 정확한 기전은 아직 모른다 [[harrison-22: 442장 p.3483]].
- 수막염 · 거미막하출혈 · 머리 외상을 앓은 뒤 수막에 흉터가 생겨 오면 이차성, 그런 병력이 없으면 특발성이다 [[harrison-22: 442장 p.3483]].

## 가르는 소견 — 걸음 · 인지 · 뇌실
- 걸음을 먼저 본다. 발이 붙고 기저가 넓은데 떨림 · 경직이 없으면 파킨슨병보다 정상압수두증이나 혈관성 치매다. 파킨슨병은 바닥의 선 같은 신호를 주면 걸음이 나아지지만 정상압수두증은 별로 나아지지 않는다 [[japan-inph-2021: 보행 절]].
- 다음은 MRI 다. 실비우스틈은 벌어지고 정수리 고랑은 눌린 모양을 DESH 라고 부른다. 있으면 진단에 힘이 실리지만 없다고 배제하지는 못한다(양성예측도 77 %, 음성예측도 25 %) [[japan-inph-2021: 영상 절]].

## 선택 — 배액 검사를 읽는 법
- 지침이 옮긴 체계적 문헌고찰의 값은 민감도 58 %(26–87), 특이도 75 %(33–100)다 [[japan-inph-2021: CQ-6]]. 연구마다 크게 다르다. 양성은 수술 쪽으로 기울게 하지만 음성은 결론이 아니다.
- 음성일 때 반복 배액, 지속 요추 배액, 곧바로 단락술 가운데 무엇이 나은지는 정해지지 않았다 [[japan-inph-2021: CQ-6]]. 시험에서는 「배제하지 않고 더 평가한다」까지가 안전하다.

## 권고와 예외
- 수술은 뇌실과 배안을 잇는 뇌실복강 단락술이 대표다. 압력을 몸 밖에서 조절하는 밸브를 권한다 [[japan-inph-2021: CQ-10–11]].
- 내시경 제3뇌실조루술은 막힌 길을 돌아가게 하는 수술이다. 정상압수두증에서는 1년 호전이 50 % 로 단락술(76.9 %)보다 낮았다 [[japan-inph-2021: CQ-10]].
- 아밀로이드 PET 나 뇌척수액 표지가 양성이면 단락술에 들을 가능성이 낮아진다 [[harrison-22: 442장 p.3483]]. 다만 양성이라고 수술을 포기하지는 않는다 [[japan-inph-2021: PET 절]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 배액 검사를 얼마나 믿나** — 시험 기준: 30–50 mL 를 빼고 걸음이 좋아지면 단락술 반응을 예측한다 [[japan-inph-2021: CQ-6]] / 다른 기준: 해리슨 22판은 이 호전이 수술 뒤 호전을 일관되게 예측하지는 못했다고 쓰고, 입원해서 배액 앞 · 중간 · 뒤를 지켜보는 방법을 더 믿는다 [[harrison-22: 442장 p.3483]] / 왜 다른가: 연구마다 정확도가 크게 다르고, 양성인 사람만 수술한 연구가 많다 [[tap-meta-2026]] / 시험에서는: KMLE 는 「단락술 효과 예측 = 요추 배액 검사」 · USMLE 는 next step 이 large-volume lumbar tap 이고 바로 shunt 가 아니다.
- **Z2 새 근거 · 단락술은 무엇을 좋게 하나** — 시험 기준: 잘 고른 환자의 30–50 % 가 좋아지고 걸음이 인지보다 잘 좋아진다 [[harrison-22: 442장 p.3483]] / 다른 기준: 위약 단락을 둔 무작위 시험에서 걸음 속도가 0.21 m/s 더 빨라졌고 낙상도 적었다(24.5 % 대 46 %). 인지와 방광 점수는 차이가 뚜렷하지 않았고 경막하 혈종은 늘었다(12 % 대 2 %) [[pens-2025]] / 왜 다른가: 이 시험은 배액 뒤 걸음이 빨라진 사람만 골라 3개월을 보았다 / 시험에서는: KMLE · USMLE 모두 「가장 잘 좋아지는 증상 = 걸음」으로 답한다.
