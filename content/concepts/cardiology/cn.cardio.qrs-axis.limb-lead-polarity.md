---
id: cn.cardio.qrs-axis.limb-lead-polarity
type: concept
topic: Cardiology
see_also: [Pulmonology, Pediatrics]
date: 2026-09-23
updated: 2026-12-11
version: 6
outline: h240            # 기본틀 슬롯(content/outline/subjects.yaml) — 해리슨 240장 Electrocardiography
roots: [cn.physio.ventricular-activation.bundle-branch-block]
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "평균 QRS 전기축 — I·aVF 극성으로 사분면을 정한다"
objective: "사지유도가 평균 QRS 벡터를 각 유도 축에 투영한 값임을 이해하고, 유도 I 과 aVF(필요하면 II)의 QRS 순면적 부호로 정상축·좌축편위·우축편위·극단축·결정 불가를 가르며, 우축편위의 원인(젊고 마른 체형의 정상 변이·전극 뒤바뀜·우심실 부하·측벽경색·좌각후섬유속차단)을 차례로 따진다"
objective_kind: 진단
condition: 12유도 심전도의 전두면 QRS 축 판독
exams: [usmle, kmle]
summary:
  - "결론: 유도 I 음성 + aVF 양성이면 우축편위(+90°~+180°) — 체형이 아니라 두 유도의 QRS 순면적이 축을 정한다."
  - "시험 단서: 사지유도 모양만 주고 축을 묻는다 — I 이 rS(작은 r·깊은 S), III·aVF 가 qR = 우축편위(right axis deviation)."
  - "왜: I(0°)과 aVF(+90°)는 수직이라 두 부호가 사분면을 정한다. II(+60°)는 정상축·우축편위 모두 양성이다."
  - "우축편위의 원인은 전극 뒤바뀜 → 우심실 부하·측벽경색 → 정상 변이 → 좌각후섬유속차단(+110~+120° 초과) 순."
  - "정상축 오른쪽 경계는 해리슨 +100°, 많은 시험 문항 +90° — 애매하면 보기의 정의를 따른다."
criteria:
  - id: axis-ranges-harrison
    name: 전두면 QRS 축의 범위(해리슨)
    kind: 정의
    population: "성인 12유도 심전도"
    statement: "정상 QRS 축은 약 −30°~+100°. −30° 보다 음이면 좌축편위, +90~+100° 보다 양이면 우축편위 [[harrison-21: 240장 p.1826]]"
    exceptions: "경계값(+90° 대 +100°)은 자료마다 다르다 — 시험 문항은 보기에 적힌 범위를 따른다"
    source: harrison-21
    basis: current
    exams: [usmle, kmle]
  - id: lpfb-harrison
    name: 좌각후섬유속차단의 축 기준
    kind: 진단 기준
    population: "QRS 폭이 거의 정상인 우축편위"
    statement: "QRS 축이 +110~+120° 보다 오른쪽. 단독으로는 매우 드물어 우축편위의 다른 원인을 배제해야 한다 [[harrison-21: 240장 p.1828]]"
    exceptions: "AHA/ACCF/HRS 2009 권고는 성인 축 +90~+180° · I·aVL rS · III·aVF qR · QRS <120 ms 를 함께 요구한다 [[aha-ivcd-2009: Left Posterior Fascicular Block 기준 1–4]]"
    source: harrison-21
    basis: current
    exams: [usmle]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 247장 Electrocardiography(Goldberger AL) p.1868–1876"
    checked_at: 2026-11-26
    checked: "본문 대조(드라이브 문서 H22_247) — p.1870 우축편위 원인(정상 변이 · 전극 뒤바뀜 · 우심실 부하 · 측벽경색 · 우흉심 · 좌측 기흉 · 좌각후섬유속차단); p.1871 완전 각차단은 가장 넓은 QRS ≥ 120 ms · 불완전은 약 110~120 ms, 우각차단은 끝 벡터가 오른쪽 앞(V1 rSR′ · V6 qRS); p.1872 섬유속차단은 QRS 폭을 크게 늘리지 않고 축만 옮김, 좌각후섬유속차단(+110~120° 초과)은 단독으로 극히 드물어 다른 원인 배제 필요"
    verified: text
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 240: Electrocardiography"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 240장(Goldberger AL) p.1824-1828, 1830"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 240장 문서) — p.1825 유도 극성 규칙(양극 쪽 = 양성, 수직 = 이상성)·육축 도해(그림 240-4, I 0°·aVF +90°·III +120°) · p.1826 정상 QRS 축 <−30°~+100°, 좌축편위 −30° 초과, 우축편위 +90~+100° 초과, 우축편위 원인(소아·젊은 성인 정상 변이, 좌우 팔 전극 뒤바뀜, 급성·만성 우심실 부하, 측벽경색, 우흉심, 좌측 기흉, 좌각후섬유속차단), 우심실비대는 대개 우축편위 동반 · p.1828 섬유속차단은 QRS 폭을 크게 늘리지 않고 축만 옮김, 좌각후섬유속차단 축 +110~+120° 초과·단독은 극히 드물어 다른 원인 배제 필요 · p.1824 전도계(좌다발가지 앞·뒤 섬유속) · p.1827 심전도의 비대 진단 한계·심초음파 · p.1830 판독 14항목(7번째 평균 QRS 축)·이전 심전도 비교"
    verified: text
  - id: aha-ivcd-2009
    org: "American Heart Association / American College of Cardiology Foundation / Heart Rhythm Society"
    title: "Recommendations for the Standardization and Interpretation of the Electrocardiogram, Part III: Intraventricular Conduction Disturbances"
    kind: guideline
    year: 2009
    citation: "Surawicz B, Childers R, Deal BJ, Gettes LS. Circulation 2009;119(10):e235-e240"
    url: "https://doi.org/10.1161/CIRCULATIONAHA.108.191095"
    doi: "10.1161/CIRCULATIONAHA.108.191095"
    pmid: "19228822"
    checked_at: 2026-12-11
    checked: "본문 대조(2026-12-11, ahajournals 무료 전문 — 「Left Anterior Fascicular Block」: 전두면 축 −45°~−90° · aVL qR · aVL R 정점 시간 ≥45 ms · QRS <120 ms, 선천 심질환의 영아기 좌축편위에는 적용 안 함; 「Left Posterior Fascicular Block」: 성인 축 +90°~+180°(16세까지는 뚜렷한 우측 변화가 기록될 때만) · I·aVL rS · III·aVF qR · QRS <120 ms). 하벽 유도 rS 는 이 권고의 좌각전섬유속차단 기준 목록에 없다"
    verified: text
tables:
  - id: axis-quadrants
    title: "유도 I · aVF 극성으로 정하는 축의 사분면"
    role: criteria
    span: column
    section: "가르는 소견 — 사분면과 우축편위의 원인"
    columns: ["축", "유도 I", "유도 aVF", "보탤 확인"]
    rows:
      - ["정상(0°~+90°)", "양성", "양성", "—"]
      - ["정상 또는 좌축(0°~−90°)", "양성", "음성", "II 양성이면 0°~−30° 정상, II 음성이면 −30° 넘은 좌축편위"]
      - ["우축편위(+90°~+180°)", "**음성**", "**양성**", "먼저 팔 전극 뒤바뀜 배제 [[harrison-21: 240장 p.1826]]"]
      - ["극단축(−90°~±180°)", "음성", "음성", "심실 기원 리듬·전극 오류 확인"]
      - ["결정 불가", "등전위", "등전위", "모든 사지유도가 이상성"]
    note: "유도 I 과 aVF 가 서로 수직이라는 점이 이 표의 근거다(그림 240-4) [[harrison-21: 240장 p.1825]]. 우축편위의 상한(+90° 대 +100°)은 시험 쟁점 절 참조."
  - id: rad-causes
    title: "우축편위 — 원인과 가르는 단서"
    role: differential
    span: full
    section: "가르는 소견 — 사분면과 우축편위의 원인"
    columns: ["원인", "기전", "함께 보이는 소견", "판단"]
    rows:
      - ["정상 변이(소아·젊은 성인, 마르고 키 큰 체형)", "심장이 세로로 서 있어 벡터가 아래·오른쪽으로 기움", "QRS 폭·전압·재분극 정상", "다른 원인이 없을 때만 [[harrison-21: 240장 p.1826]]"]
      - ["좌우 팔 전극 뒤바뀜", "유도 I 이 거꾸로 기록됨", "I 에서 P·QRS·T 모두 음성, aVR 양성", "다시 붙여 재기록 [[harrison-21: 240장 p.1826]]"]
      - ["우심실 압력 부하(폐고혈압·폐동맥판 협착)", "두꺼운 우심실이 벡터를 오른쪽으로 당김", "V1 R ≥ S 또는 qR, 우흉부 ST-T 변화", "심초음파로 확인 [[harrison-21: 240장 p.1826]]"]
      - ["급성 폐색전증", "급성 우심실 확장", "동빈맥, S1Q3T3, 우각차단", "임상 맥락으로 [[harrison-21: 240장 p.1826]]"]
      - ["측벽경색", "측벽(왼쪽) 기전력 소실", "I·aVL 의 Q 파", "병력·효소 [[harrison-21: 240장 p.1826]]"]
      - ["좌각후섬유속차단", "하벽이 늦게 탈분극", "QRS 폭 거의 정상, 축 +110~+120° 초과", "위 원인을 모두 배제한 뒤 [[harrison-21: 240장 p.1828]]"]
    note: "해리슨은 이 밖에 우흉심·좌측 기흉도 우축편위 원인으로 적는다 [[harrison-21: 240장 p.1826]]."
pitfalls:
  - contrast: "우축편위 vs 정상축 — 「젊고 마른 사람이니 세로축, 정상」"
    point: "마른 젊은 성인은 축이 +90° 가까이 서는 일이 흔하지만, 축 판정은 체형이 아니라 유도 I 의 QRS 순면적이 정한다. 유도 I 이 rS(작은 r, 깊은 S)로 순면적이 음성이면 벡터가 +90° 를 넘어 오른쪽으로 간 것이다 — 그 뒤에 「이 우축편위가 정상 변이인가」를 따진다 [[harrison-21: 240장 p.1826]]. 순서가 거꾸로면(체형 → 정상) 우심실 부하·섬유속차단을 놓친다."
    exception: "유도 I 이 거의 등전위라면 축은 약 +90° 로 경계선이다 — 보기에 적힌 범위(+90° 또는 +100°)를 확인한다."
    covers: ["imaging-2026-0011:B"]
  - contrast: "우각차단 vs 좌각후섬유속차단 — 우축편위면 우각차단?"
    point: "각차단은 전도가 늦어져 QRS 를 넓힌다 — 완전 차단이면 가장 넓은 QRS 가 120 ms 이상이고, 우각차단은 끝 QRS 벡터가 오른쪽 앞으로 향해 V1 rSR′ · V6 qRS 를 만든다 [[harrison-22: 247장 p.1871]]. 섬유속차단은 QRS 폭을 크게 늘리지 않고 전두면 축만 옮긴다 [[harrison-22: 247장 p.1872]]. 좁은 QRS 에 V1 큰 R′ 이 없는 우축편위는 각차단이 아니다."
    cites: ["harrison-22: 247장 p.1871", "harrison-22: 247장 p.1872"]
    covers: ["imaging-2026-0770:D"]
  - contrast: "유도 II 만 보기 — 「II 가 양성이니 정상」"
    point: "유도 II(+60°)는 정상축과 우축편위(+90°~+150°) 모두에서 양성이다. II 는 좌축편위(−30° 넘음)를 가를 때 쓰는 유도이고, 오른쪽 경계는 유도 I 이 가른다 [[harrison-21: 240장 p.1825]]."
    exception: "I 양성·aVF 음성일 때는 II 가 정상(0°~−30°)과 좌축편위를 가르는 결정 유도가 된다."
  - contrast: "좌각후섬유속차단 vs 우축편위 — 「축이 오른쪽이면 섬유속차단」"
    point: "좌각후섬유속차단은 단독으로 매우 드물고 +110~+120° 를 넘어야 하며, 정상 변이·우심실 부하·측벽경색 같은 흔한 원인을 먼저 배제해야 붙일 수 있는 진단이다 [[harrison-21: 240장 p.1828]]. 우축편위라는 「소견」과 섬유속차단이라는 「원인」을 같은 것으로 쓰지 않는다."
    exception: "보기가 축의 범위만 묻는다면 원인 진단 없이 「우축편위」가 답이다."
diagram:
  title: "전두면 QRS 축 — 유도 I 에서 시작"
  nodes:
    - {id: start, kind: start, text: "12유도 심전도 — 보정·전극 확인 뒤 사지유도"}
    - {id: lead1, kind: decision, text: "유도 I 의 QRS 순면적은?"}
    - {id: iso, kind: info, text: "가장 등전위인 사지유도로 I 부호 재판정"}
    - {id: avf_p, kind: decision, text: "I 양성 — aVF 순면적은?"}
    - {id: avf_n, kind: decision, text: "I 음성 — aVF 순면적은?"}
    - {id: lead2, kind: decision, text: "유도 II 순면적은?"}
    - {id: normal, kind: end, text: "정상축(−30°~+90°)"}
    - {id: lad, kind: end, text: "좌축편위(−30° 넘음) — 원인 평가"}
    - {id: rad, kind: decision, text: "우축편위 — I 에서 P·T 도 음성?"}
    - {id: redo, kind: end, text: "팔 전극을 바로 붙여 재기록"}
    - {id: cause, kind: step, text: "원인 평가 — 체형·V1 R/S·I·aVL Q·QRS 폭"}
    - {id: extreme, kind: end, text: "극단축 — 심실 기원 리듬·전극 오류 확인"}
  edges:
    - {from: start, to: lead1}
    - {from: lead1, to: avf_p, label: "양성"}
    - {from: lead1, to: avf_n, label: "음성"}
    - {from: lead1, to: iso, label: "거의 등전위"}
    - {from: iso, to: avf_p, label: "다시 봐도 양성 쪽"}
    - {from: iso, to: avf_n, label: "다시 봐도 음성 쪽"}
    - {from: avf_p, to: normal, label: "양성"}
    - {from: avf_p, to: lead2, label: "음성"}
    - {from: lead2, to: normal, label: "양성(0°~−30°)"}
    - {from: lead2, to: lad, label: "음성"}
    - {from: avf_n, to: rad, label: "양성"}
    - {from: avf_n, to: extreme, label: "음성"}
    - {from: rad, to: redo, label: "예"}
    - {from: rad, to: cause, label: "아니오"}
diagram_notes:
  - "유도 I 이 거의 등전위면 축에 수직인 유도를 찾는다 — 축은 가장 등전위인 사지유도에 수직이다."
  - "좌축편위는 좌각전섬유속차단·좌심실비대·하벽경색을 평가한다. 우축편위 원인 평가는 체형·나이, V1 R/S, 우흉부 ST-T, I·aVL Q 파, QRS 폭을 본다."
  - "「순면적」은 R 과 S(와 q)의 넓이 차이다. 높은 R 이라도 더 깊은 S 가 따라오면 음성이다."
  - "우축편위의 상한을 +90° 로 둘지 +100° 로 둘지는 자료마다 다르다 — 해리슨은 정상 범위를 +100° 까지 본다 [[harrison-21: 240장 p.1826]]."
  - "원인 평가(cause)에서 다른 이상이 없고 젊고 마른 체형이면 정상 변이로 두고, QRS 폭이 거의 정상인데 +110~+120° 를 넘고 다른 원인이 모두 없을 때만 좌각후섬유속차단을 붙인다 [[harrison-21: 240장 p.1828]]."
  - "축은 판독 14항목 가운데 하나일 뿐이다 — 리듬·간격·Q 파·ST-T 를 함께 본다 [[harrison-21: 240장 p.1830]]."
checks:
  - q: "유도 I 음성, aVF 양성이면 축은?"
    a: "+90°~+180°, 우축편위."
  - q: "유도 I 양성, aVF 음성일 때 정상과 좌축편위를 가르는 유도는?"
    a: "유도 II — 양성이면 0°~−30° 정상, 음성이면 −30° 넘은 좌축편위."
  - q: "유도 I 이 rS 일 때 부호는?"
    a: "순면적이 음성이므로 음성이다. R 이 있다는 것만으로 양성이라 하지 않는다."
  - q: "우축편위를 보면 가장 먼저 배제할 기술적 원인은?"
    a: "좌우 팔 전극 뒤바뀜 — 유도 I 에서 P·QRS·T 가 모두 뒤집힌다."
  - q: "좌각후섬유속차단을 붙이기 전에 필요한 것은?"
    a: "축이 +110~+120° 를 넘고, 정상 변이·우심실 부하·측벽경색 같은 다른 우축편위 원인을 배제하는 것."
variants:
  - id: v1
    of: imaging-2026-0011
    flip: true
    changed: "유도 I 을 rS(순면적 음성)에서 qR(순면적 양성)로 바꾸고 aVF 양성은 유지 → 벡터가 0°~+90° 사분면으로 들어와 답이 「우축편위」에서 「정상축」으로 바뀜"
    context: "Changed clue flips the answer — lead I now net positive"
    stem: "A 23-year-old woman is evaluated before starting college athletics. She has no cardiopulmonary symptoms and takes no medications. She is slender. Blood pressure is 112/70 mm Hg and pulse is 66/min and regular. A 12-lead ECG shows sinus rhythm and a QRS duration of 0.08 s. In lead I the QRS complex is a small q followed by a tall R with a small s (net positive); leads II, III, and aVF each show a dominant R wave. Which of the following best describes the mean QRS axis in the frontal plane?"
    choices: ["A. Right axis deviation (+90° to +180°)", "B. Normal axis (−30° to +90°)", "C. Left axis deviation (−30° to −90°)", "D. Extreme (northwest) axis (−90° to −180°)", "E. Indeterminate axis (isoelectric in all limb leads)"]
    answer: "B"
    explanation: "Lead I (0°) and aVF (+90°) are perpendicular, so their polarities place the mean QRS vector in a quadrant. Both are net positive here, which puts the axis between 0° and +90° — a normal axis [[harrison-21: 240장 p.1825]]. In the original item lead I was rS (net negative) with aVF positive, which moves the vector past +90° into right axis deviation; the lean body habitus is the same in both cases and does not decide the axis. Left axis deviation would need a negative lead II and aVF, and an extreme axis would need both I and aVF negative."
    kind: application
  - id: v2
    of: imaging-2026-0011
    flip: false
    changed: "나이·성별(17세 남자 고교 수영선수)·내원 경위(학교 검진)·제시 순서를 바꾸고 「유도 I rS(순면적 음성) + III·aVF 양성, 좁은 QRS」는 유지 → 답은 여전히 우축편위"
    context: "Surface details change, answer stays — adolescent swimmer at school screening"
    stem: "A 17-year-old boy on his high school swim team has a screening ECG as part of a school sports program. He feels well and has never fainted. Examination shows a lean build and no murmurs. The tracing shows sinus rhythm at 64/min with a QRS duration of 0.08 s. Leads III and aVF show a qR pattern. Lead I shows a small r wave followed by a deeper S wave. Lead II is upright. Which of the following best describes the mean QRS axis in the frontal plane?"
    choices: ["A. Normal axis (−30° to +90°)", "B. Left axis deviation (−30° to −90°)", "C. Right axis deviation (+90° to +180°)", "D. Extreme (northwest) axis (−90° to −180°)", "E. Indeterminate axis (isoelectric in all limb leads)"]
    answer: "C"
    explanation: "Lead I is net negative (r smaller than S) and aVF is net positive, so the mean QRS vector points downward and to the right: +90° to +180°, right axis deviation [[harrison-21: 240장 p.1825]]. The upright lead II does not help, because lead II is positive in both the normal range and right axis deviation. Age, sex, sport, and setting differ from the original item, but the deciding clue — the polarity of leads I and aVF — is the same. Right axis deviation can be a normal variant in young adults, but that is a statement about cause, not about the axis itself [[harrison-21: 240장 p.1826]]."
    kind: application
  - id: v3
    of: imaging-2026-0770
    flip: true
    changed: "심초음파 정상 · V1 큰 R 없음 · 심잡음 없음 → 폐동맥판 협착 잡음, V1 R/S > 1 · 우측 흉부 유도 ST-T 변화, 심초음파 우심실 벽 비후 · 우심실 압력 상승 — 같은 우축편위의 원인이 우심실 비대가 된다"
    context: "우축편위 + 우심실 압력 부하"
    stem: "17세 여자가 학교 건강검진 심전도에서 이상이 있다는 말을 듣고 왔다. 계단을 오르면 숨이 조금 찬다. 먹는 약은 없다. 혈압 110/68 mmHg, 맥박 84회/분. 왼쪽 위 흉골연에서 수축기 박출성 잡음이 들린다. 12유도 심전도에서 QRS 폭은 90 ms 로 좁고, 유도 I 은 rS, II · III · aVF 는 큰 R 이며, V1 은 R 이 S 보다 크고 V1~V2 에 T파 역위가 있다. 심초음파에서 폐동맥판이 좁아져 있고 우심실 벽이 두껍다. 심전도 판독으로 가장 적절한 것은?"
    choices: ["A. 좌심실 비대", "B. 좌후속지차단", "C. 좌전속지차단", "D. 우각차단", "E. 우심실 비대"]
    answer: "E"
    explanation: "원 문항은 좁은 QRS 의 우축편위인데 V1 큰 R 이 없고 심초음파에서 우심실이 정상이라, 흔한 원인을 다 배제한 뒤 좌후속지차단으로 읽었다. 여기서는 같은 우축편위에 V1 R/S > 1 · 우측 흉부 유도 T 역위가 있고 폐동맥판 협착으로 우심실 벽이 두꺼우므로 우심실 비대가 우축편위의 원인이다. QRS 가 좁아 우각차단이 아니다."
    kind: application
  - id: v4
    of: imaging-2026-0770
    flip: false
    changed: "17세 여자 · 학교 검진 → 22세 남자 군 입대 신체검사, 키 · 체중 · 검사 제시 순서를 바꿈 — 좁은 QRS 우축편위 · V1 큰 R 없음 · 심초음파 정상 · 마른 체형 아님이라는 단서는 그대로라 답은 좌후속지차단"
    context: "입대 신체검사 심전도의 22세 남자"
    stem: "22세 남자가 입대 신체검사에서 심전도 이상을 듣고 왔다. 증상은 없고 축구를 즐긴다. 먹는 약은 없다. 키 176 cm, 몸무게 74 kg. 혈압 118/74 mmHg, 맥박 72회/분. 심잡음은 없고 폐 소리는 깨끗하다. 심초음파에서 우심실 크기 · 벽 두께와 폐동맥압은 정상이고 흉부 X선도 정상이다. 전극 위치를 다시 확인하고 찍은 12유도 심전도에서 QRS 폭은 92 ms 이고, 유도 I · aVL 은 rS, II · III · aVF 는 큰 R 이며 V1 은 rS 다. 심전도 판독으로 가장 적절한 것은?"
    choices: ["A. 우각차단", "B. 우심실 비대", "C. 좌후속지차단", "D. 좌전속지차단", "E. 좌심실 비대"]
    answer: "C"
    explanation: "나이 · 성별 · 검사 계기가 달라도 좁은 QRS 의 우축편위(I rS · II · III · aVF 큰 R)이고, V1 큰 R 이 없으며 심초음파 · 흉부 X선이 정상이고 마른 체형이 아니며 전극 뒤바뀜도 배제했다 — 우축편위의 다른 원인이 없으므로 좌후속지차단이다. QRS 가 좁아 각차단이 아니다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/ptbxl-16116.png
  kind: ecg
  at: 기전 — 탈분극 벡터에서 유도 극성으로
  shows: 좌후섬유속차단 — QRS 축이 오른쪽으로 치우친 12유도 심전도
  look_for:
  - 유도 I·aVL 은 작은 r 뒤 S(rS), II·III·aVF 는 위로 선 R
  - 먼저 유도 I 과 aVF 의 QRS 순 방향으로 사분면을 정한다
  label: left posterior fascicular block (SCP LPFB, 가능도 100)
  label_basis: dataset_expert
  reference: 심장내과 전문의의 SCP-ECG 판독을 두 번째 전문의가 검증 — 해당 진술의 가능도 100 인 기록만
  paper: Wagner P 외. PTB-XL, a large publicly available electrocardiography dataset. Sci Data 2020;7:154
  doi: 10.1038/s41597-020-0495-6
  credit: PTB-XL ECG dataset v1.0.3 (PhysioNet, CC BY 4.0) · record 16116
  license: Creative Commons Attribution 4.0 International
  url: https://physionet.org/content/ptb-xl/1.0.3/records500/16000/#files-panel
  asset: PTBXL-16116
  paper_cited_by: 1213
  from_question: imaging-2026-0011
- id: f2
  file: docs/assets/figures/ptbxl-00377.png
  kind: ecg
  at: 가르는 소견 — 사분면과 우축편위의 원인
  shows: 좌후섬유속차단 — 좁은 QRS 의 우축편위(전문의 SCP 라벨 LPFB)
  look_for:
  - '유도 I: 작은 r 과 깊은 S(순면적 음성)'
  - 'II · III · aVF: 큰 R(순면적 양성)'
  - QRS 폭이 좁고 V1 에 큰 R 이 없음
  label: left posterior fascicular block (SCP LPFB, 가능도 100)
  label_basis: dataset_expert
  reference: 심장내과 전문의의 SCP-ECG 판독을 두 번째 전문의가 검증 — 해당 진술의 가능도 100 인 기록만
  paper: Wagner P 외. PTB-XL, a large publicly available electrocardiography dataset. Sci Data 2020;7:154
  doi: 10.1038/s41597-020-0495-6
  credit: PTB-XL ECG dataset v1.0.3 (PhysioNet, CC BY 4.0) · record 377
  license: Creative Commons Attribution 4.0 International
  url: https://physionet.org/content/ptb-xl/1.0.3/records500/00000/#files-panel
  asset: PTBXL-00377
  paper_cited_by: 1213
  from_question: imaging-2026-0770
---

## 판단 — 왜 유도 I 과 aVF 의 부호가 먼저인가
- 유도 I(0°)과 aVF(+90°)는 서로 수직이라 두 유도의 QRS 부호만으로 평균 벡터의 사분면이 정해진다 [[harrison-21: 240장 p.1825]].
- 부호는 R 파 높이가 아니라 **순면적(양성 − 음성)** 이다. 작은 r 뒤 깊은 S(rS)는 음성이다.
- 체형(젊고 마름)은 축을 정하지 않는다 — 축을 먼저 정한 뒤 「이 우축편위가 정상 변이인가」를 따진다. 순서가 거꾸로면 우심실 부하·섬유속차단을 놓친다 [[harrison-21: 240장 p.1826]].
- 유도 II 는 오른쪽 경계를 가르지 못한다. I 양성·aVF 음성일 때 정상(0°~−30°)과 좌축편위를 가르는 유도다.

## 기전 — 탈분극 벡터에서 유도 극성으로
평균 QRS 전기축은 심실 탈분극 전체를 하나의 벡터로 합쳤을 때 전두면에서 가리키는 방향이다. 유도 I 의 양극(왼쪽)을 0° 로 두고 아래를 양(+), 위를 음(−)으로 잰다 [[harrison-21: 240장 p.1825]].
- **정상 벡터**: 탈분극은 동결절 → 방실결절·His 다발 → 좌우 다발가지(좌다발가지는 앞·뒤 섬유속)·Purkinje 섬유로 퍼진다 [[harrison-21: 240장 p.1824]]. 좌심실이 더 두꺼워 합 벡터는 왼쪽·뒤로 향하고 [[harrison-21: 240장 p.1825]], 전두면에서는 대개 왼쪽 아래(0°~+90° 부근) — 해리슨의 정상 예시는 약 +70° 다 [[harrison-21: 240장 p.1826]].
- **유도가 보는 방식**: 탈분극이 유도의 양극 쪽으로 향하면 위로, 음극 쪽이면 아래로, 유도 축에 수직이면 위아래가 같은 이상성 파형 [[harrison-21: 240장 p.1825]]. 각 유도의 순면적은 평균 벡터를 그 축에 투영한 값이다.
- **소견 읽기**: 유도 I 음성 = 벡터가 +90° 보다 오른쪽 반원. aVF 양성 = 아래 반원. 합치면 +90°~+180°, 우축편위 — III(+120°)·aVF 의 큰 qR 도 같은 뜻이다. 가장 등전위인 유도에 축이 수직이라 각도를 좁힐 때 쓴다 [[harrison-21: 240장 p.1825]].
- **축이 움직이는 이유**: 벡터는 늦게·많이 탈분극하는 쪽으로 기운다. 우심실 비대는 오른쪽으로 [[harrison-21: 240장 p.1826]], 섬유속이 막히면 그 부위가 늦게 탈분극해 그쪽으로 — 좌각전섬유속차단은 왼쪽(위), 좌각후섬유속차단은 오른쪽(아래). 섬유속차단은 QRS 폭을 크게 늘리지 않고 축만 옮기고, 다발가지 차단은 120 ms 이상으로 넓힌다 [[harrison-21: 240장 p.1828]]. 측벽경색은 왼쪽 기전력을 잃어 벡터가 오른쪽으로 밀리고, 세로로 선 심장(마른 체형·젊은 나이)도 아래·오른쪽으로 기운다.

## 가르는 소견 — 사분면과 우축편위의 원인
사분면은 사분면 표로 정하고, 우축편위가 나오면 원인 표 순서로 따진다.
1. **기술적 원인** — 좌우 팔 전극 뒤바뀜은 유도 I 을 통째로 뒤집는다(P·QRS·T 모두 음성) [[harrison-21: 240장 p.1826]].
2. **구조적 원인** — 우심실 부하(대개 V1 의 큰 R 과 함께), 급성 폐색전증, 측벽경색, 우흉심, 좌측 기흉 [[harrison-21: 240장 p.1826]].
3. **정상 변이** — 소아·젊은 성인. 다른 이상이 없을 때만 [[harrison-21: 240장 p.1826]].
4. **좌각후섬유속차단** — +110~+120° 를 넘고 위 원인이 모두 없을 때만. 단독으로는 매우 드물다 [[harrison-21: 240장 p.1828]].

## 선택 — 판독 순서와 판독 뒤 행동
- 축은 체계적 판독 14항목(보정·리듬·심박수·PR·QRS·QT·**평균 QRS 축**·P 파·전압·R 파 진행·Q 파·ST·T·U) 가운데 하나다 [[harrison-21: 240장 p.1830]]. 순서: 보정·전극 위치 → 유도 I 순면적 → aVF 순면적 → (I 양성·aVF 음성이면) 유도 II → 가장 등전위인 유도로 각도 좁히기.
- 이전 심전도와 비교하면 새로 생긴 축 변화(섬유속차단·경색)를 가를 수 있다 [[harrison-21: 240장 p.1830]]. 축이 새로 오른쪽으로 옮겨 갔다면 정상 변이로 두지 않는다.
- 우축편위에 우심실 부하 소견이 함께 있으면 심초음파로 구조를 확인한다 — 심전도는 비대 진단의 민감도·특이도가 제한적이다 [[harrison-21: 240장 p.1827]].
- 축 자체는 치료 대상이 아니다. 전극 뒤바뀜이면 재기록, 증상 없는 젊은 사람의 단독 우축편위이고 다른 항목이 모두 정상이면 기록해 둔다. 흉통·호흡곤란이 함께 있으면 원인 질환(폐고혈압·폐색전증) 평가로 넘어간다.

## 권고와 예외
- 사분면은 유도 I 과 aVF 두 개로 정한다. II 는 좌축편위 경계(−30°)를 가를 때만 결정 유도다.
- 우축편위는 「소견」이다. 원인(정상 변이·우심실 부하·섬유속차단)은 전극 확인 → 구조 → 정상 변이 → 섬유속차단 순으로 붙인다.
- 섬유속차단의 형태 기준(AHA/ACCF/HRS 2009): 좌각전 — 축 −45~−90° · aVL qR · aVL R 정점 시간 ≥45 ms · QRS <120 ms, 좌각후 — 성인 축 +90~+180° · I·aVL rS · III·aVF qR · QRS <120 ms [[aha-ivcd-2009: 섬유속차단 기준]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 정상축의 오른쪽 경계(+90° 대 +100°)** — 시험 기준: 문항 보기에 적힌 범위(이 문항은 정상 −30°~+90°, 우축편위 +90°~+180°) / 다른 기준: 해리슨은 정상을 −30° 미만~+100° 로, 우축편위를 「+90~+100° 초과」로 적는다 [[harrison-21: 240장 p.1826]] / 왜 다른가: 경계값은 합의된 한 숫자가 아니라 관례이며, 교과서마다 +90° 또는 +100° 를 쓴다 / 시험에서는: USMLE · KMLE 모두 사분면 문항은 대개 +90° 경계를 쓴다 — 축이 +90°~+100° 사이로 애매하면 보기의 정의를 따른다.
- **Z2 맥락 · 좌각후섬유속차단의 축 기준** — 시험 기준: 우축편위 + 좁은 QRS + 다른 원인 배제 [[harrison-21: 240장 p.1828]] / 다른 기준: 해리슨은 축 문턱을 「+110~+120° 초과」로 적는다 [[harrison-21: 240장 p.1828]]. AHA/ACCF/HRS 2009 는 성인 축 문턱을 +90~+180° 로 더 낮게 잡는 대신 I·aVL rS · III·aVF qR 형태를 함께 요구한다 [[aha-ivcd-2009: Left Posterior Fascicular Block 기준 1–3]] / 왜 다른가: 섬유속차단은 배제 진단이라 문턱과 형태 기준이 자료마다 조금씩 다르다 / 시험에서는: USMLE 는 「우축편위 + 다른 원인 없음」, KMLE 는 좌각전섬유속차단(좌축편위) 쪽을 더 자주 묻는다.

## (심화) 왜 두 유도로 충분한가
전두면은 평면이라 벡터 하나는 직교하는 두 성분으로 정해진다. 유도 I 은 좌우 성분을, aVF 는 위아래 성분을 잰다. 부호 두 개로 사분면이, 크기의 비로 각도가 나온다 — 예를 들어 I 의 순면적이 작은 음성이고 aVF 가 크게 양성이면 벡터는 +90° 를 조금 넘은 곳(+100°~+120°)에 있다. 유도 III(+120°)이 가장 크게 양성이라면 벡터는 +120° 가까이 있다. 해리슨의 육축 도해가 이 계산의 지도다 [[harrison-21: 240장 p.1825]].
