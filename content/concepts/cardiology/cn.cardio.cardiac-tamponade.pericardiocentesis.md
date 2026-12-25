---
id: cn.cardio.cardiac-tamponade.pericardiocentesis
type: concept
topic: Cardiology
see_also: [cn.em.trauma-primary-survey.next-priority-intervention, cn.neph.uremic-pericarditis.urgent-dialysis, cn.em.shock.type-differentiation-first-step]
date: 2026-12-22
updated: 2026-12-26
version: 3
outline: h270
roots: [cn.physio.right-ventricle.afterload-interdependence]
confidence: medium
review_status: unreviewed
note_form: 2
title: "심장눌림증 — 전부하를 지키고 바로 배액한다"
objective: "저혈압 · 목정맥 확장 · 맑은 폐에서 기이맥과 심초음파로 심장눌림증을 알아보고, 전부하를 줄이는 약을 피하면서 심장막천자로 바로 배액하되 외상 · 대동맥 박리처럼 수술이 먼저인 경우를 가려낸다"
objective_kind: 치료
condition: 심장눌림증(심낭압전, cardiac tamponade)
exams: [kmle, usmle]
summary:
  - "결론: 저혈압 + 목정맥 확장 + 맑은 폐에 심낭액과 우심실 허탈이 보이면 심장막천자로 바로 배액한다."
  - "시험 단서: 먼 심음, 들숨에 수축기압이 10 mmHg 넘게 떨어지는 기이맥(pulsus paradoxus), QRS 전기 교대, 물병 모양 심장."
  - "왜: 심낭 안 압력이 심실 충만을 이완기 내내 막는다 — 액체를 빼야 피가 들어온다. 약으로는 풀리지 않는다."
  - "칼 · 총에 찔린 심장과 A형 대동맥 박리의 혈심낭은 수술이 먼저다. 천자는 그때까지 버티는 수단이다."
  - "쓰지 않는 약: 이뇨제(푸로세미드), 혈관확장제(니트로글리세린)."
criteria:
  - id: pulsus-paradoxus
    name: 기이맥
    kind: 진단 단서
    population: "심장눌림증이 의심되는 환자"
    statement: "들숨 때 수축기압이 정상 폭인 10 mmHg 를 넘게 떨어진다 [[harrison-22: 281장 p.2081]]"
    exceptions: "협착성 심낭염의 약 1/3, 저혈량 쇼크, 폐쇄성 기도질환, 폐색전증에서도 나온다 [[harrison-22: 281장 p.2082]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
  - id: fluid-volume
    name: 눌림증을 일으키는 심낭액의 양
    kind: 진단 단서
    population: "심낭 삼출이 있는 환자"
    statement: "빠르게 차면 200 mL 로도 생기고, 천천히 차면 2,000 mL 를 넘어야 생기기도 한다 [[harrison-22: 281장 p.2081]]"
    exceptions: "양이 적다고 안심하지 않는다 — 심낭압과 심실압의 균형이 정한다 [[harrison-22: 248장 p.1895]]"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
tables:
  - id: clear-lung-jvd
    title: "저혈압 + 목정맥 확장 — 다섯 병을 가르는 표"
    role: comparison
    span: full
    section: "가르는 소견 — 목정맥은 찼는데 폐가 맑다"
    columns: ["항목", "심장눌림증", "협착성 심낭염", "우심실 경색", "폐색전증", "심근염 심부전"]
    rows:
      - ["경과", "며칠 사이 나빠진다. 피가 차면 갑자기", "만성. 복수가 두드러진다", "하벽 심근경색과 함께", "갑자기. 정맥혈전 위험 요인", "증상이 한 달 이내"]
      - ["폐 소리", "맑다", "대개 맑다", "맑다", "맑을 수 있다", "**수포음 · 폐부종**"]
      - ["들숨 때 혈압", "**10 mmHg 넘게 떨어진다**", "약 1/3 에서 떨어진다", "가끔 떨어진다", "떨어질 수 있다", "특징 아님"]
      - ["들숨 때 목정맥", "오르지 않는다", "**떨어지지 않거나 오른다**", "오를 수 있다", "가르는 힘이 약하다", "가르는 힘이 약하다"]
      - ["심전도", "**전기 교대**, 낮은 QRS", "낮은 QRS, T파 변화", "하벽과 **V4R 의 ST 상승**", "S1Q3T3, V1–V4 T파 역전", "ST–T 변화, 전도 차단"]
      - ["트로포닌", "특징 아님", "특징 아님", "**오른다**", "오를 수 있다", "**오른다**"]
      - ["심초음파", "**심낭액**. 작고 눌린 우심실", "두꺼운 심낭. 삼출 없음", "커진 우심실", "커진 우심실, 자유벽 운동 저하", "좌심실 박출률 저하"]
      - ["첫 처치", "**심장막천자**", "심장막절제술을 검토", "수액, 재관류", "항응고, 쇼크면 재관류", "심부전 치료"]
    note: "눌림증 · 협착 · 우심실 경색의 가르는 소견은 [[harrison-22: 281장 p.2081, p.2082, p.2083, p.2084]], 우심실 경색 [[harrison-22: 286장 p.2118, p.2123]], 폐색전증 [[harrison-22: 290장 p.2160–2161]], 심근염 [[harrison-22: 268장 p.2011, p.2012]]."
  - id: drainage-route
    title: "어떻게 빼나 — 원인이 방법을 정한다"
    role: treatment
    span: full
    section: "선택 — 바늘로 뺄까, 가슴을 열까"
    columns: ["상황", "먼저 할 일", "까닭"]
    rows:
      - ["심낭염 · 암 · 요독 등 외상이 아닌 눌림증", "**심초음파 유도 심장막천자**, 가는 카테터를 남긴다", "가장 빠르고, 다시 차도 바로 뺀다"]
      - ["칼 · 총에 의한 관통 심장손상", "**즉시 개흉술**", "심낭을 비우고 찢긴 심장을 꿰매야 멎는다. 천자는 시간 벌기다"]
      - ["A형 대동맥 박리의 혈심낭", "**응급 대동맥 수술**", "새는 곳을 막아야 끝난다. 수술 전에 못 버티면 아주 적은 양만 뺀다"]
      - ["고름, 한쪽에 갇힌 삼출, 조직이 필요할 때", "수술 배액(검상돌기밑 절개)", "바늘이 닿지 않거나 다 빠지지 않는다"]
      - ["천자 뒤 자꾸 차는 악성 삼출", "심장막 창. 말기에는 며칠 배액 + 경화제를 고려", "다시 눌리는 것을 막는다"]
    note: "천자와 수술 배액 [[harrison-22: 281장 p.2082]], 악성 삼출 [[harrison-22: 283장 p.2087]], 관통 손상 [[harrison-22: 283장 p.2089]] [[adler-2015: 5.6절]], 박리와 고름 [[adler-2015: 3.6절, 5.6절]]."
diagram:
  title: "저혈압 + 목정맥 확장 + 맑은 폐 — 배액까지"
  nodes:
    - {id: start, kind: start, text: "저혈압 · 빈맥 + 목정맥 확장 + 맑은 폐"}
    - {id: look, kind: info, text: "기이맥을 재고 곧바로 침상 심초음파를 본다"}
    - {id: eff, kind: decision, text: "심낭액과 우심실 허탈이 있나?"}
    - {id: other, kind: end, text: "우심실 경색 · 폐색전증 · 긴장기흉을 찾는다"}
    - {id: hold, kind: step, text: "수액은 가능. 이뇨제 · 혈관확장제는 금지"}
    - {id: cause, kind: decision, text: "가슴 외상이나 A형 박리인가?"}
    - {id: surg, kind: end, text: "응급 수술 — 천자는 버티는 수단"}
    - {id: tap, kind: step, text: "바로 심장막천자, 카테터를 남긴다"}
    - {id: recur, kind: decision, text: "다시 차거나 다 안 빠지나?"}
    - {id: window, kind: end, text: "수술 배액 · 심장막 창"}
    - {id: work, kind: end, text: "심낭액 검사로 원인을 찾아 치료"}
  edges:
    - {from: start, to: look}
    - {from: look, to: eff}
    - {from: eff, to: other, label: "없다"}
    - {from: eff, to: hold, label: "있다"}
    - {from: hold, to: cause}
    - {from: cause, to: surg, label: "예"}
    - {from: cause, to: tap, label: "아니오"}
    - {from: tap, to: recur}
    - {from: recur, to: window, label: "예"}
    - {from: recur, to: work, label: "아니오"}
diagram_notes:
  - "수액을 거는 동안에도 천자 준비를 멈추지 않는다 [[harrison-22: 281장 p.2082]]."
  - "한쪽에 갇힌 삼출은 흉벽 초음파만으로 놓칠 수 있다. 의심되면 경식도초음파 · CT · MRI 를 본다 [[harrison-22: 281장 p.2082]]."
pitfalls:
  - contrast: "목정맥이 찼으니 울혈 — 푸로세미드나 니트로글리세린?"
    point: "눌림증의 목정맥은 피가 남아서가 아니라 심장이 못 받아서 찬다. 이뇨제와 혈관확장제는 심장을 채우던 압력마저 낮춰, 삼출만 있던 환자에게 눌림증을 부르기도 한다 [[adler-2023: 초록]]. 수축력이 약한 것이 아니므로 도부타민도 답이 아니다 — 강심제는 혈관을 넓히고 부정맥을 일으킬 수 있다 [[zotzmann-2022: 5.4절]]."
    exception: "폐 수포음과 폐부종이 있고 심낭액이 없으면 좌심부전이다. 그때는 이뇨제가 맞다."
    covers: ["kmle-2026-1475:B", "kmle-2026-1475:C", "kmle-2026-1475:D"]
  - contrast: "쇼크 + 목정맥 확장이면 폐색전증이나 우심실 경색?"
    point: "두 병은 우심실이 커지고, 눌림증은 우심실이 작게 눌린다 [[harrison-22: 281장 p.2081, 290장 p.2161]]. 심낭액과 전기 교대는 눌림증 쪽 소견이다. 우심실 경색은 ST 상승과 트로포닌 상승이, 심근염 심부전은 트로포닌 상승과 폐부종이 따라온다. 알테플라제는 폐색전증의 혈전을 녹이는 약이다. 항응고제만으로도 심낭에 피가 찰 수 있으니 [[harrison-22: 281장 p.2081]] 눌림증에는 해롭다."
    covers: ["kmle-2026-1475:E", "kmle-2026-1217:B", "kmle-2026-1217:C", "kmle-2026-1217:E"]
  - contrast: "심낭염을 앓은 뒤 목정맥 확장이면 협착성 심낭염?"
    point: "협착은 흉터가 조이는 만성 병이다. 복수와 부종이 두드러지고 심장 크기는 정상이거나 조금 크다 [[harrison-22: 281장 p.2083–2084]]. 몇 주 안에 혈압이 떨어지고 물병 모양 심장과 전기 교대가 있으면 눌림증이다."
    covers: ["kmle-2026-1217:A"]
  - contrast: "들숨에 정맥 환류가 줄어서 기이맥이 생긴다?"
    point: "반대다. 들숨에는 삼첨판과 폐동맥판을 지나는 피가 오히려 크게 는다 [[harrison-22: 281장 p.2082]]. 늘어난 우심실이 중격을 왼쪽으로 밀어 좌심실이 덜 찬다. 심낭액의 양은 숨에 따라 변하지 않는다. 서맥 · 허혈 · 수축력 저하가 아니라 충만의 문제다."
    covers: ["kmle-2026-1926:B", "kmle-2026-1926:C", "kmle-2026-1926:D", "kmle-2026-1926:E", "usmle-2026-0166:A", "usmle-2026-0166:C", "usmle-2026-0166:D", "usmle-2026-0166:E"]
exam_points:
  kmle: "저혈압 + 목정맥 확장 + 맑은 폐 + 기이맥 + 물병 모양 심장 = 심장눌림증 → 심장막천자. 이뇨제 · 니트로글리세린 보기는 함정이다."
  usmle: "Hypotension + JVD + clear lungs + pulsus paradoxus → tamponade. 기전은 inspiratory RV filling ↑ → septum bows left → LV stroke volume ↓. Penetrating chest trauma 면 thoracotomy 가 먼저다."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 281: Pericardial Disease · Chapter 283: Cardiac Tumors and Trauma · Chapter 248: Noninvasive Cardiac Imaging · Chapter 268: Myocarditis · Chapter 286: ST-Segment Elevation Myocardial Infarction · Chapter 290: Deep-Venous Thrombosis and Pulmonary Thromboembolism · Chapter 291: Diseases of the Aorta"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 248장 p.1895, 1897 · 268장 p.2011–2012 · 281장 p.2079–2084 · 283장 p.2087–2089 · 286장 p.2118, 2123 · 290장 p.2160–2161 · 291장 p.2169"
    checked_at: 2026-12-22
    checked: "22판 본문 대조 — 281장: p.2079 물병 모양 심장 · 전기 교대, p.2081 눌림증 원인 · Beck 세 징후 · 심낭액 200 mL 와 2,000 mL · 기이맥 정의 · 표 281-2, p.2082 심실 상호의존 · 기이맥의 다른 원인 · 초음파 소견 · 천자 경로 · 식염수 · 카테터 · 수술 배액 · 심낭액 검사, p.2083–2084 협착성 심낭염의 임상 소견과 심장막절제술. 283장: p.2087 악성 삼출의 천자 · 심장막 창 · 3–5일 배액과 경화제, p.2088 둔상 뒤 심장 파열, p.2089 관통 손상은 즉시 개흉 · 천자는 임시방편. 248장: p.1895 심낭압과 심실압의 균형, p.1897 눌림증은 임상 진단. 268장: p.2011–2012 급성 심근염의 경과 · 트로포닌 · 심전도. 286장: p.2118 우심실 경색 의심 소견, p.2123 쿠스마울 · V4R · 수액. 290장: p.2160 S1Q3T3 · T파 역전 · 트로포닌, p.2161 McConnell 징후. 291장: p.2169 A형 박리의 혈심낭과 눌림증"
    verified: text
  - id: adler-2015
    org: "European Society of Cardiology (ESC)"
    title: "2015 ESC Guidelines for the diagnosis and management of pericardial diseases"
    kind: guideline
    year: 2015
    citation: "Adler Y, Charron P, Imazio M, et al. Eur Heart J 2015;36(42):2921–2964"
    doi: "10.1093/eurheartj/ehv318"
    pmid: "26320112"
    url: "https://doi.org/10.1093/eurheartj/ehv318"
    checked_at: 2026-12-22
    checked: "학술지 누리집의 본문 글 대조 — 3.6절 눌림증(불안정하면 지체 없이 바늘 천자, 고름 · 심낭 출혈은 수술 배액), 5.6절 외상 혈심낭(관통 손상은 응급 개흉, 박리 혈심낭은 아주 적은 양만 빼 수축기 약 90 mmHg 유지), 7.1절 천자는 투시나 초음파 유도 · 합병증 4–10 %. 권고 등급 표는 그림이라 읽지 못했다. 2025년 판이 이 판을 잇는다"
    verified: text
  - id: esc-2025
    org: "European Society of Cardiology (ESC)"
    title: "2025 ESC Guidelines for the management of myocarditis and pericarditis"
    kind: guideline
    year: 2025
    citation: "Schulz-Menger J, et al. Eur Heart J 2025;46(40):3952–4041"
    doi: "10.1093/eurheartj/ehaf192"
    pmid: "40878297"
    url: "https://doi.org/10.1093/eurheartj/ehaf192"
    checked_at: 2026-12-22
    checked: "학술지 누리집의 본문 글 일부 대조 — 4.5.4절 눌림증의 징후와 중증도(양과 차는 속도), 그림 12 범례(배액의 시급함을 정하는 점수표, 전문가 합의 — 점수 계산법은 그림을 못 읽어 적지 않음), 표 8 원인. 치료를 다룬 6.3.2.1절과 11.8절은 글이 잘려 읽지 못했다 — 이 정리본의 치료 근거로 쓰지 않았다"
    verified: text
  - id: adler-2023
    org: "Nature Reviews Disease Primers"
    title: "Cardiac tamponade"
    kind: review
    year: 2023
    citation: "Adler Y, Ristić AD, Imazio M, et al. Nat Rev Dis Primers 2023;9(1):36"
    doi: "10.1038/s41572-023-00446-1"
    pmid: "37474539"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조 — 심낭 삼출 환자에서 탈수 · 혈관확장제 · 정맥 이뇨제가 눌림증을 부를 수 있음, 초음파 유도 천자가 우선, 박리 · 흉부 외상 · 경피로 잡히지 않는 출혈이나 고름은 수술"
    verified: abstract
  - id: alerhand-2022
    org: "The American Journal of Emergency Medicine"
    title: "Pericardial tamponade: A comprehensive emergency medicine and echocardiography review"
    kind: review
    year: 2022
    citation: "Alerhand S, Adrian RJ, Long B, Avila J. Am J Emerg Med 2022;58:159–174"
    doi: "10.1016/j.ajem.2022.05.001"
    pmid: "35696801"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조 — Beck 세 징후는 흔하지 않음, 저혈압 · 저용적이면 수액을 조심스럽게, 양압환기와 정맥 진정은 심박출량을 낮출 수 있어 가능하면 피함, 심낭액은 천천히 뺌"
    verified: abstract
  - id: zotzmann-2022
    org: "Reviews in Cardiovascular Medicine"
    title: "Obstructive Shock, from Diagnosis to Treatment"
    kind: review
    year: 2022
    citation: "Zotzmann V, et al. Rev Cardiovasc Med 2022;23(7):248"
    doi: "10.31083/j.rcm2307248"
    pmid: "39076909"
    checked_at: 2026-12-22
    checked: "공개 본문(PMC11266805) 대조 — 5.2절 수액만으로는 폐쇄성 쇼크를 되돌리지 못하고 시간을 벌 뿐, 5.4절 심근 문제가 아니라 강심제는 대개 필요 없고 혈관확장 · 부정맥으로 해로울 수 있음, 5.5절 높은 압력의 양압환기는 해로울 수 있음"
    verified: text
  - id: sagrista-2008
    org: "Circulation"
    title: "Hemodynamic effects of volume expansion in patients with cardiac tamponade"
    kind: other
    year: 2008
    citation: "Sagristà-Sauleda J, Angel J, Sambola A, Permanyer-Miralda G. Circulation 2008;117(12):1545–1549"
    doi: "10.1161/CIRCULATIONAHA.107.737841"
    pmid: "18332261"
    checked_at: 2026-12-22
    checked: "PubMed 초록 대조 — 눌림증 49명에 식염수 500 mL 를 10분에 줌. 심박출지수가 10 % 넘게 오른 환자 47 %, 변화 없음 22 %, 떨어진 환자 31 %. 수축기압 <100 mmHg 가 좋은 반응을 예측"
    verified: abstract
checks:
  - q: "눌림증으로 혈압이 82/60 mmHg 인 환자의 심장막천자를 준비하는 동안 해도 되는 처치는?"
    a: "생리식염수를 정맥으로 주면서 천자 준비를 그대로 이어 간다."
    d: ["푸로세미드로 목정맥압을 낮춘 다음에 천자를 시작한다.", "니트로글리세린으로 전부하를 줄이고 혈압을 지켜본다.", "도부타민으로 혈압을 올린 다음 천자 여부를 정한다."]
  - q: "칼에 가슴을 찔린 환자가 쇼크이고 심낭액이 보인다. 결정적인 치료는?"
    a: "바로 개흉해 심낭을 비우고 찢어진 심장을 꿰맨다."
    d: ["심장막천자로 피를 빼고 중환자실에서 경과를 본다.", "가슴 CT 로 다친 곳을 확인한 다음 수술을 잡는다.", "수혈로 혈압을 올리며 심낭액이 줄기를 기다린다."]
  - q: "눌림증에서 들숨 때 좌심실 박출량이 줄어드는 까닭은?"
    a: "들숨에 커진 우심실이 중격을 왼쪽으로 밀어 좌심실이 덜 찬다."
    d: ["들숨에 우심실로 돌아오는 피가 줄어 양쪽 심실이 덜 찬다.", "들숨에 미주신경이 세져 맥이 느려지고 박출량이 준다.", "들숨에 심낭액이 관상동맥을 눌러 좌심실 수축이 약해진다."]
variants:
  - id: v1
    context: "같은 눌림증, 원인이 가슴의 찔린 상처"
    stem: "24세 남자가 왼쪽 가슴을 흉기에 찔린 지 20분 만에 실려 왔다. 묻는 말에 겨우 답한다. 혈압 72/54 mmHg, 맥박 138회/분, 호흡 30회/분, 산소포화도 97 %(산소 투여 중)이다. 흉골 왼쪽 넷째 갈비 사이에 2 cm 상처가 있고 피가 조금 밴다. 목정맥이 늘어나 있고 숨소리는 양쪽이 같다. 침상 초음파에서 심장 둘레에 액체가 있고 우심실이 이완기에 접히며, 양쪽 폐 미끄러짐은 정상이고 흉강과 복강에 액체는 없다. 기도를 확보하고 수혈을 시작했다. 가장 알맞은 처치는?"
    choices: ["A. 심장막천자 뒤 카테터를 두고 중환자실 관찰", "B. 가슴 CT 혈관조영으로 손상 부위 확인", "C. 왼쪽 가슴관 삽입", "D. 응급 개흉술", "E. 노르에피네프린을 주며 심낭액 추적 초음파"]
    answer: "D"
    explanation: "심장 근처를 찔린 뒤 저혈압 · 목정맥 확장 · 심낭액이 있으니 심장이 뚫려 생긴 눌림증이다. 관통 심장손상이 불안정하면 바로 가슴을 열어 심낭을 비우고 상처를 꿰맨다 [[harrison-22: 283장 p.2089]]. 천자는 수술까지 버티는 임시방편이고, 구멍이 그대로면 다시 찬다. 폐 미끄러짐이 정상이고 흉강에 피가 없어 가슴관이 급하지 않다. 불안정한 환자를 CT 로 옮기지 않으며, 승압제는 눌린 심장을 풀지 못한다."
    kind: application
  - id: v2
    context: "천자로 급한 불을 껐지만 다시 차는 악성 삼출"
    stem: "61세 여자가 이틀 전부터 숨이 차서 왔다. 유방암이 심장막으로 퍼져 3주 전 심장막천자를 받았고 카테터는 나흘 뒤 뺐다. 이번에도 혈압 86/62 mmHg, 목정맥 확장, 많은 심낭액이 있어 초음파 유도로 700 mL 를 뺐다. 지금은 혈압 122/76 mmHg, 맥박 88회/분이고 숨찬 증상이 없다. 심낭액에서 암세포가 나왔다. 암은 새 항암제에 반응하고 있고 평소 집안일을 혼자 한다. 다시 눌리는 것을 막으려면 다음으로 무엇을 하나?"
    choices: ["A. 이부프로펜과 콜히친을 석 달 투여", "B. 심장막 창을 만드는 수술", "C. 푸로세미드를 매일 복용", "D. 고용량 프레드니솔론 투여", "E. 증상이 생길 때마다 응급실에서 다시 천자"]
    answer: "B"
    explanation: "천자로도 3주 만에 다시 눌린 악성 삼출이다. 심낭액이 흉막강이나 복강으로 빠지게 심장막 창을 만들면 재발을 막을 수 있다 [[harrison-22: 283장 p.2087]]. 전신 상태가 좋아 수술을 견딜 만하다. 말기라면 며칠 배액하면서 경화제를 넣는 방법을 고려한다. 소염제와 스테로이드는 염증이 아닌 암의 삼출을 막지 못하고, 이뇨제는 전부하를 줄여 위험하다. 증상을 기다리는 것은 쇼크를 기다리는 것과 같다."
    kind: application
figures_rejected:
- asset: PMC-PMC13844193_Figure1
  reason: 그림 설명이 심낭액이 아니라 흉수라고 말한다(심낭액처럼 보이는 함정 증례) — 요청한 심장눌림증 소견이 아니다
- asset: PMC-PMC13827310_Figure1
  reason: 심초음파가 아니라 12유도 심전도(전기 교대맥) — 요청한 심낭액·눌린 우심실이 보이지 않는다
- asset: PMC-PMC13740473_FIGURE1
  reason: 심초음파가 아니라 흉부 CT다 — 심낭액은 보이지만 요청한 눌린 우심실 소견이 그림 설명에 없다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13752415_figure2.jpg
  kind: ultrasound
  at: 판단 — 막힌 것은 충만이라, 빼는 것이 치료다
  shows: 경흉부 심초음파 — 심장 둘레를 빙 두른 많은 심낭액
  look_for:
  - 노란 화살표가 가리키는 검은(무에코) 띠가 심장 앞쪽과 뒤쪽을 모두 두른다
  label: '「Transthoracic echocardiography showing a large circumferential pericardial effusion.」 — T-lymphoblastic Leukemia/lymphoma presenting as pericardial tamponade: a case report and literature review'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'T-lymphoblastic Leukemia/lymphoma presenting as pericardial tamponade: a case report and literature review. Oxford Medical Case Reports'
  doi: 10.1093/omcr/omag065
  credit: 'T-lymphoblastic Leukemia/lymphoma presenting as pericardial tamponade: a case report and literature review. Oxf Med Case Reports. 2026 Nov 2;2026(11):omag065. doi: 10.1093/omcr/omag065 (CC BY) — Figure 2'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13752415/
  asset: PMC-PMC13752415_Figure2
  privacy_check: 초음파 화면에 이름·등록번호·병원 표지 없음(깊이 눈금과 심전도 선만)
---

## 판단 — 막힌 것은 충만이라, 빼는 것이 치료다
- 혈압이 낮은데 목정맥이 차 있으면 피가 모자란 쇼크가 아니다. 폐까지 맑으면 좌심실 뒤로 피가 밀린 것도 아니다. 남는 답은 오른쪽 심장으로 피가 들어가지 못하는 병이다.
- 그다음은 침상 심초음파다. 심낭액이 있고 이완기에 우심방 · 우심실 벽이 안으로 접히면 눌림증으로 본다 [[harrison-22: 281장 p.2082]]. 다만 최종 판단은 환자의 상태로 한다 [[harrison-22: 248장 p.1897]].
- 저혈압 · 먼 심음 · 목정맥 확장(Beck 세 징후)이 다 갖춰지는 일은 흔하지 않다 [[alerhand-2022: 초록]]. 하나가 빠졌다고 지우지 않는다.

## 기전 — 들숨에 오른쪽이 차면 왼쪽이 눌린다
두 심실은 늘어나지 않는 심낭을 함께 쓴다. 들숨에 우심실이 커지면 자리가 없어 중격이 왼쪽으로 불룩해지고, 좌심실 부피와 박출량이 줄어 수축기압이 떨어진다 [[harrison-22: 281장 p.2082]]. 정상에서도 조금 있는 변화가 커진 것이 기이맥이다. 한쪽이 커지면 다른 쪽이 덜 차는 원리는 기초 정리본(우심실 후부하)에서 이어 본다.

## 가르는 소견 — 목정맥은 찼는데 폐가 맑다
- 표는 폐 소리부터 읽는다. 수포음이 있으면 좌심부전 쪽이다. 맑으면 심초음파에서 심낭액이 있는지, 우심실이 작은지 큰지를 본다.
- 흔한 원인은 심낭염 · 암 · 결핵이고, 박리 · 심장 수술 · 외상 · 항응고제 때는 피가 찬다 [[harrison-22: 281장 p.2081]]. 암 환자가 며칠 사이 숨차고 혈압이 떨어지면 심낭부터 본다.
- 목정맥 파형과 심도자 압력으로 가르는 법은 「경정맥 박동」과 「심도자 압력 곡선」 정리본에 있다.

## 선택 — 바늘로 뺄까, 가슴을 열까
- 외상이 아니면 바늘이 먼저다. 검상돌기 밑이 가장 흔한 길이고, 가능하면 초음파를 보며 찌른다 [[harrison-22: 281장 p.2082]].
- 피가 계속 새는 눌림증은 구멍을 막아야 끝난다. 그래서 관통 외상과 A형 박리는 수술실로 간다.

## 권고와 예외
- 천자를 준비하는 동안 식염수를 줄 수 있지만 천자를 늦추지 않는다 [[harrison-22: 281장 p.2082]].
- 기관 삽관이 급하지 않으면 미룬다. 양압환기와 진정제는 심박출량을 더 떨어뜨릴 수 있다 [[alerhand-2022: 초록]].
- 2025년 유럽 지침은 배액이 얼마나 급한지 정하는 점수표를 두었다(전문가 합의) [[esc-2025: 그림 12]]. 혈압이 무너진 환자는 점수를 세지 않고 바로 뺀다.
- 뺀 액체는 세포 수 · 세포검사 · 배양을 보내고, 결핵이 의심되면 PCR 과 아데노신탈아미노효소를 더한다 [[harrison-22: 281장 p.2082]].
- 안정된 관통 외상이라도 심낭액이 조금 보이면 급히 수술로 확인한다 [[harrison-22: 283장 p.2089]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 천자가 먼저인가 수술이 먼저인가** — 시험 기준: 눌림증이면 바로 심장막천자 [[harrison-22: 281장 p.2082]] / 다른 기준: 관통 외상은 즉시 개흉 [[harrison-22: 283장 p.2089]], 박리는 수술 전까지 수축기 약 90 mmHg 를 지킬 만큼만 뺀다 [[adler-2015: 5.6절]] / 왜 다른가: 새는 곳이 있으면 빼도 다시 찬다 / 시험에서는: KMLE 암 · 심낭염이면 천자 · USMLE 찔린 가슴이면 thoracotomy.
- **Z2 새 근거 · 수액은 얼마나 돕나** — 시험 기준: 식염수를 줄 수 있으나 배액이 우선 [[harrison-22: 281장 p.2082]] / 다른 기준: 500 mL 를 준 49명 가운데 심박출지수가 10 % 넘게 오른 사람은 47 %, 떨어진 사람은 31 % [[sagrista-2008: 초록]] / 왜 다른가: 수축기압이 100 mmHg 아래인 환자가 주로 좋아졌다 / 시험에서는: KMLE 수액만 고르면 오답 · USMLE 수액은 배액까지의 다리.
