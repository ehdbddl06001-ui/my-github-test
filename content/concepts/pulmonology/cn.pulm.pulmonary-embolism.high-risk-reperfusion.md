---
id: cn.pulm.pulmonary-embolism.high-risk-reperfusion
type: concept
topic: Cardiology
see_also: [Pulmonology, Emergency Medicine]
date: 2026-09-23
updated: 2026-12-24
version: 5
outline: h279            # 해리슨 21판 279장 Deep-Venous Thrombosis and Pulmonary Thromboembolism(순환기내과 책)
confidence: medium
roots: [cn.physio.right-ventricle.afterload-interdependence]
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — 결론·시험 단서·왜 → 혼동 → 표·도식 → 목표에 맞춘 본문
title: "고위험 폐색전증 — 쇼크면 금기 확인 뒤 전신 혈전용해"
objective: "확진된 급성 폐색전증이 쇼크·지속 저혈압(고위험)이면 출혈 금기를 확인하고 재관류 수단 — 전신 혈전용해, 금기·실패면 카테터·수술 색전제거 — 을 고른다"
objective_kind: 치료
condition: 고위험(대량) 급성 폐색전증 — 폐쇄성 쇼크
exams: [kmle, usmle]
summary:
  - "결론: 확진된 폐색전증에 쇼크·지속 저혈압이면 금기를 확인하고 헤파린 + 알테플라제 전신 혈전용해로 재관류한다."
  - "시험 단서: 저혈압·승압제 필요 + 목정맥 팽대·깨끗한 폐음 + 우심실 확장 = 고위험(대량) 폐색전증(massive PE)."
  - "왜: 항응고는 새 혈전만 막고 박힌 혈전을 녹이지 못한다 — 쇼크의 원인인 우심실 후부하는 재관류로만 낮아진다."
  - "알테플라제 100 mg 2시간. 금기(두개내 질환·최근 수술·외상)·실패면 카테터 치료·수술적 색전제거."
  - "수액은 생리식염수 500 mL 까지, 승압은 노르에피네프린 — 과다 수액은 우심실 벽 긴장·중격 이동을 악화시킨다."
criteria:
  - id: massive-pe-harrison
    name: 대량 폐색전증(해리슨)
    kind: 위험 분류
    population: "확진된 급성 폐색전증"
    statement: "대량(고위험): 전신 저혈압 + 광범위 혈전, 전체의 5–10 % [[harrison-21: 279장 p.2094]]. 처치: 항응고 + 혈전용해, 또는 색전제거 [[harrison-21: 279장 p.2098]]"
    exceptions: "혈전용해 금기(두개내 질환·최근 수술·외상)면 카테터 치료·수술적 색전제거 [[harrison-21: 279장 p.2100]]"
    source: harrison-21
    locator: "279장 p.2094 Classification, p.2098 Fig 279-12"
    basis: current
    exams: [kmle, usmle]
  - id: high-risk-esc
    name: 고위험 폐색전증(ESC 2019)
    kind: 위험 분류
    population: "확진된 급성 폐색전증"
    statement: "심정지, 폐쇄성 쇼크(저혈압 + 장기 저관류), 지속 저혈압(수축기 < 90 mmHg 또는 40 mmHg 이상 하강이 15분 넘게) 중 하나 → 미분획 헤파린 + 전신 혈전용해. 금기·실패면 수술적 색전제거 또는 카테터 치료"
    exceptions: "권고 문구·등급은 원문 미대조 — 루틴 컨테이너에서 학술지 접근 차단"
    source: esc-pe-2019
    locator: "위험 분류 표·고위험 처치 권고(원문 미대조)"
    basis: current
    exams: [kmle, usmle]
  - id: high-risk-aha-2026
    name: 고위험에 해당하는 범주(AHA/ACC 2026)
    kind: 치료 기준
    population: "확진된 급성 폐색전증(범주 A–E 가운데 D · E)"
    statement: "E1 지속·재발 저혈압 + 심인성 쇼크: 전신 혈전용해·카테터 혈전용해·기계적 혈전제거·수술 모두 합당(2a). E2 불응성 쇼크·심정지: 전신 혈전용해와 ECMO 합당(2a). D(D1 일과성 저혈압, D2 혈압은 정상이나 저관류): 재관류를 고려(2b) [[aha-pe-2026: 4.4절]]"
    exceptions: "첫 주사 항응고는 C1–E1 에서 저분자량 헤파린 우선(1) [[aha-pe-2026: 4.2.1절]]"
    source: aha-pe-2026
    locator: "3.2절 Figure 2, 4.2.1절 · 4.2.4절 · 4.4절 권고표"
    basis: current
    exams: [usmle]
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 279: Deep-Venous Thrombosis and Pulmonary Thromboembolism"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 279장 p.2091–2100"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 문서, 279장) — p.2094 우심실 기능장애→중격 이동→좌심실 충만 저하→순환 붕괴 기전, 대량 5–10 %; p.2098 저혈압 = 항응고 + 혈전용해·색전제거(Fig 279-12), 미분획 헤파린 용량; p.2099 하대정맥 필터 적응(항응고 불가 출혈·항응고 중 재발), 대량 폐색전증의 생리식염수 500 mL·과다 수액의 해, 노르에피네프린·도부타민; p.2100 ECMO 는 혈전용해·색전제거로 가는 가교로만, 혈전용해의 세 효과, 알테플라제 100 mg 2시간(14일까지), 50 mg 2시간은 허가 외, 금기(두개내 질환·최근 수술·외상), 주요 출혈 ~10 %·두개내출혈 2–3 %, 카테터 치료 20–25 mg, 수술적 색전제거는 다장기부전 전에 의뢰"
    verified: text
  - id: esc-pe-2019
    org: "European Society of Cardiology / European Respiratory Society"
    title: "2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism developed in collaboration with the European Respiratory Society (ERS)"
    kind: guideline
    year: 2020
    citation: "Konstantinides SV, Meyer G, Becattini C, et al. Eur Heart J 2020;41(4):543–603"
    doi: "10.1093/eurheartj/ehz405"
    pmid: "31504429"
    checked_at: 2026-09-23
    checked: "서지만 — 루틴 컨테이너가 PubMed·doi 접근을 막아 권고 본문·쪽수를 대조하지 못했다. 고위험 정의(15분 이상 지속 저혈압)·심정지 임박 시 가속 투여 방식은 기억에 근거하며 사람 대조 필요"
    verified: citation
  - id: aha-pe-2026
    org: "American Heart Association / American College of Cardiology"
    title: "2026 AHA/ACC/ACCP/ACEP/CHEST/SCAI/SHM/SIR/SVM/SVN Guideline for the Evaluation and Management of Acute Pulmonary Embolism in Adults"
    kind: guideline
    year: 2026
    citation: "Creager MA, Barnes GD, Giri J, et al. Circulation 2026;153(12):e977–e1051"
    doi: "10.1161/CIR.0000000000001415"
    pmid: "41712677"
    url: "https://doi.org/10.1161/CIR.0000000000001415"
    checked_at: 2026-12-24
    checked: "학술지 전문과 권고표 대조 — 3.2절 Figure 2 임상 범주 A–E, 4.2.1절 항응고(C1–E1 저분자량 헤파린 우선, 혈전용해·시술 뒤에도 우선), 4.2.2절 승압제·수액, 4.2.4절 ECMO, 4.3절 하대정맥 필터, 4.4절 전신 혈전용해·카테터 혈전용해·기계적 혈전제거·수술, 5.2.1절 항응고 중 재발"
    verified: text
  - id: ksh-vte-2021
    org: "대한혈액학회"
    title: "Updated recommendations for the treatment of venous thromboembolism"
    kind: guideline
    year: 2021
    citation: "Blood Res 2021;56(1):6-16"
    doi: "10.5045/br.2021.2020083"
    pmid: "33627521"
    url: "https://doi.org/10.5045/br.2021.2020083"
    checked_at: 2026-12-02
    checked: "kr_vs_harrison diff.cardio.vte.ivc-filter 의 원문 대조(p.8 필터는 항응고 금기일 때 고려 · 일반적 사용과 영구 삽입물은 피함, p.12 항응고 중 재발은 저분자량 헤파린 전환 또는 25–33 % 증량)에서 옮김"
    verified: citation
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 290: Venous Thromboembolism"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 290장 p.2163"
    checked_at: 2026-12-02
    checked: "kr_vs_harrison diff.cardio.vte.ivc-filter 의 해리슨 22판 원문 인용(290장 p.2163)에서 옮김 — 이 정리본을 쓰며 장 문서를 다시 읽지는 않았다"
    verified: citation
tables:
  - id: tx-high-risk
    section: "선택 — 재관류 수단과 금기"
    title: "고위험 폐색전증에서 보기별 처치의 자리"
    role: treatment
    span: full
    columns: ["처치", "하는 일", "고위험(쇼크)에서", "답이 되는 경우", "근거"]
    rows:
      - ["전신 혈전용해(알테플라제 100 mg 2시간)", "폐동맥 혈전을 녹여 우심실 후부하를 빠르게 낮춘다", "금기가 없으면 1차 재관류", "저혈압·쇼크, 중간-고위험의 감시 중 붕괴(구제)", "[[harrison-21: 279장 p.2100]] [[aha-pe-2026: 4.4.1절]]"]
      - ["미분획 헤파린 정주", "새 혈전 생성·전파 차단, 시간 단위로 조절·중단", "혈전용해와 함께 쓰는 바탕 — 단독으로는 재관류가 안 된다", "심한 콩팥 기능 저하. 재관류 직전에도 쓴다(시험 쟁점 Z4)", "[[harrison-21: 279장 p.2098]]"]
      - ["저분자량 헤파린 피하(에녹사파린)", "새 혈전 차단", "혈전용해와 함께 쓸 수 있으나 단독으로는 쇼크를 되돌리지 못한다", "혈역학이 안정된 폐색전증의 첫 항응고", "[[harrison-21: 279장 p.2098]] [[aha-pe-2026: 4.2.1절]]"]
      - ["경구 항응고제(리바록사반 등)", "새 혈전 차단", "쇼크를 되돌리지 못한다", "안정된 저·중간-저위험의 시작·유지", "[[harrison-21: 279장 p.2099]]"]
      - ["하대정맥 필터", "다리 혈전이 폐로 가는 길을 막는다", "이미 폐동맥을 막은 혈전에는 효과 없음", "항응고를 못 할 활동성 출혈 — 해리슨은 충분한 항응고 중 재발도(국내는 저분자량 헤파린 전환 · 증량 먼저)", "[[harrison-21: 279장 p.2099]]"]
      - ["카테터 치료·수술적 색전제거", "혈전을 기계적으로(또는 국소 저용량으로) 제거", "혈전용해 금기·실패 때(순서는 시험 쟁점 Z2)", "혈전용해가 막힌 고위험", "[[harrison-21: 279장 p.2100]] [[aha-pe-2026: 4.4절]]"]
    note: "치료의 바탕은 모든 위험군에서 항응고다 [[harrison-21: 279장 p.2098]]. 혈전용해·시술·수술은 항응고에 더하는 재관류다."
pitfalls:
  - contrast: "폐색전증이니 늘 쓰는 저분자량 헤파린(에녹사파린)으로 시작?"
    point: "쇼크·지속 저혈압이면 어느 헤파린이든 항응고만으로는 이미 폐동맥을 막은 혈전이 줄지 않아 우심실 사슬이 끊기지 않는다 — 금기가 없으면 전신 혈전용해를 더한다. 함께 쓸 헤파린의 종류는 그다음 문제다(시험 쟁점 Z4)."
    exception: "혈전용해 절대 금기(두개내 질환·최근 수술·외상·활동성 출혈)면 혈전용해 대신 카테터·수술 색전제거로 재관류한다."
    cites: ["harrison-21", "aha-pe-2026"]
    covers: ["kmle-2026-0967:D"]
  - contrast: "헤파린 「단독」 정주면 충분?"
    point: "헤파린은 즉시 시작하지만 재관류 수단이 아니다. 고위험에서 정답 구조는 헤파린 + 혈전용해다."
    cites: ["harrison-21"]
  - contrast: "큰 혈전이니 하대정맥 필터?"
    point: "필터는 앞으로 올 색전을 막을 뿐 이미 박힌 혈전과 쇼크에는 효과가 없다. 주 적응은 항응고를 못 할 활동성 출혈이다 — 항응고 중 재발은 해리슨은 필터 적응으로, 국내 권고는 저분자량 헤파린 전환·증량을 먼저로 둔다(시험 쟁점 Z3)."
    cites: ["harrison-21"]
kr_diffs: [diff.cardio.vte.ivc-filter]
kr_diffs_skip: [diff.cardio.vte.postop-prophylaxis-risk-tiers, diff.cardio.vte.korean-lower-incidence-major-ortho, diff.cardio.vte.major-ortho-prophylaxis-options, diff.cardio.vte.medical-inpatient-prophylaxis, diff.cardio.vte.provoked-terminology, diff.cardio.vte.duration-minor-transient, diff.cardio.vte.cancer-associated-agent, diff.cardio.vte.isolated-distal-dvt, diff.cardio.vte.pregnancy-pe-diagnosis]
diagram:
  title: "확진된 폐색전증 — 혈압이 먼저, 쇼크면 금기를 보고 재관류 수단을 고른다"
  nodes:
    - {id: start, kind: start, text: "CT 폐혈관조영·침상 심초음파로 확인된 급성 폐색전증"}
    - {id: shock, kind: decision, text: "쇼크·지속 저혈압인가?"}
    - {id: stable, kind: end, text: "항응고(저분자량 헤파린·경구) + 우심실·트로포닌으로 감시"}
    - {id: info, kind: info, text: "출혈 금기 확인 — 두개내 질환·최근 수술·외상·출혈"}
    - {id: support, kind: step, text: "헤파린, 생리식염수 500 mL 까지, 노르에피네프린"}
    - {id: contra, kind: decision, text: "혈전용해 금기가 있는가?"}
    - {id: lysis, kind: end, text: "전신 혈전용해: 알테플라제 100 mg 2시간 + 헤파린"}
    - {id: mech, kind: end, text: "카테터 치료 또는 수술적 색전제거(ECMO 는 가교)"}
  edges:
    - {from: start, to: shock}
    - {from: shock, to: stable, label: "없음"}
    - {from: shock, to: support, label: "있음"}
    - {from: support, to: info}
    - {from: info, to: contra}
    - {from: contra, to: lysis, label: "없음"}
    - {from: contra, to: mech, label: "있음·실패"}
diagram_notes:
  - "쇼크·지속 저혈압 = 수축기 < 90 mmHg 15분 이상이거나 승압제 필요 [[?esc-pe-2019]] — AHA/ACC 2026 의 E. 혈압은 정상인데 젖산이 오른 저관류는 D2 로, 재관류를 고려하는 단계다 [[aha-pe-2026: 3.2절 Figure 2]]."
  - "혈전용해 전 혈색소·혈소판을 확인한다. 금기를 확인하는 동안에도 헤파린·혈역학 지지는 미루지 않는다."
  - "심정지가 임박했거나 CT 로 옮길 수 없을 만큼 불안정하면 침상 심초음파의 우심실 확장만으로 고위험 폐색전증으로 보고 재관류를 결정할 수 있다 [[?esc-pe-2019]]."
  - "ECMO: 해리슨은 혈전용해·색전제거로 가는 가교로만 쓰고 [[harrison-21: 279장 p.2100]], AHA/ACC 2026 은 불응성 쇼크(E2)의 혈역학 안정에 합당하다고 본다 [[aha-pe-2026: 4.2.4절]]."
checks:
  - q: "폐색전증 쇼크에서 수액을 500 mL 정도로 아끼는 이유는?"
    a: "수액이 우심실 벽 긴장을 더 올려 허혈을 악화시키고 중격을 좌심실 쪽으로 더 밀어 좌심실 충만을 떨어뜨리기 때문이다. 노르에피네프린으로 혈압을 올린다."
  - q: "고위험 폐색전증에서 전신 혈전용해가 사망·재발을 줄이는 세 가지 길은?"
    a: "폐동맥을 막은 혈전을 녹이고, 폐고혈압을 악화시키는 세로토닌 등 매개물 분비를 끊고, 골반·다리의 원천 혈전을 녹여 재발을 줄인다."
  - q: "쇼크를 동반한 폐색전증인데 2주 전 개두술을 받았다면?"
    a: "최근 수술·두개내 질환은 혈전용해 금기다 — 카테터 치료나 수술적 색전제거로 재관류한다."
variants:
  - id: v1
    of: kmle-2026-0967
    flip: true
    changed: "출혈·수술 병력 없음 → 10일 전 뇌수막종 절제 개두술 → 전신 혈전용해 금기가 되어 정답이 알테플라제에서 수술적 색전제거(카테터 치료)로 바뀐다"
    context: "같은 쇼크 폐색전증, 혈전용해 금기만 바꿈"
    stem: "63세 여자가 병동에서 화장실에 다녀온 직후 갑자기 숨이 차며 쓰러졌다. 10일 전 뇌수막종으로 개두술을 받고 입원 중이다. 목정맥이 팽대되어 있고 폐음은 깨끗하다. 혈압 80/48 mmHg, 맥박 130회/분, 호흡 32회/분, 비재호흡마스크로 산소포화도 88 %. 생리식염수 500 mL 뒤에도 혈압이 오르지 않아 노르에피네프린을 시작했고 미분획 헤파린을 투여하였다. CT 폐혈관조영에서 양쪽 주폐동맥에 걸친 큰 혈전, 우심실/좌심실 비 1.6, 젖산 4.0 mmol/L 이다. 이 병원에서 흉부외과 수술과 중재 시술이 모두 가능하다. 다음 처치로 가장 적절한 것은?"
    choices: ["A. 알테플라제 100 mg 2시간 정주", "B. 수술적 폐색전제거술", "C. 에녹사파린으로 바꾸고 관찰", "D. 하대정맥 필터 단독 삽입", "E. 생리식염수 2 L 급속 추가"]
    answer: "B"
    explanation: "쇼크를 동반한 고위험 폐색전증이라 재관류가 필요하지만, 10일 전 개두술(최근 수술·두개내 질환)은 전신 혈전용해의 금기다. 이때는 수술적 색전제거 또는 카테터 치료로 혈전을 제거한다. 필터는 이미 박힌 혈전과 쇼크를 해결하지 못하고, 저분자량 헤파린은 재관류가 아니며, 대량 수액은 우심실 부담을 악화시킨다."
    kind: application
  - id: v2
    of: kmle-2026-0967
    flip: false
    changed: "나이·성별(47세 남자)·유발 경위(다리 골절 석고붕대 뒤 3주)·제시 순서를 바꿈, 지속 저혈압 + 우심실 부전 + 금기 없음은 그대로 → 답은 여전히 전신 혈전용해"
    context: "겉모습만 바꿈 — 하지 고정 뒤 생긴 쇼크 폐색전증"
    stem: "47세 남자가 갑자기 숨이 차고 식은땀이 난다며 119로 왔다. 6주 전 발목 골절로 수술 없이 석고붕대를 했고 3주 전 풀었다. 그 뒤 수술·출혈·뇌질환은 없다. 혈압 84/52 mmHg 로 생리식염수 500 mL 뒤에도 20분 넘게 90 mmHg 를 넘지 않아 노르에피네프린을 시작했다. 맥박 122회/분, 산소포화도 90 %(비재호흡마스크). 심초음파에서 우심실이 크게 늘어나 있고 중격이 편평하며, CT 폐혈관조영에서 양쪽 폐동맥에 큰 혈전이 보인다. 젖산 3.8 mmol/L, 혈소판 230,000 /µL. 가장 적절한 치료는?"
    choices: ["A. 아픽사반 경구 부하", "B. 에녹사파린 피하주사", "C. 알테플라제 전신 투여", "D. 하대정맥 필터 삽입", "E. 와파린 경구 시작"]
    answer: "C"
    explanation: "경위·나이가 달라도 결정적 단서는 같다 — 수액·승압제에도 지속되는 저혈압과 우심실 부전은 고위험 폐색전증이고, 출혈 금기가 없으니 헤파린과 함께 알테플라제 전신 혈전용해로 재관류한다. 경구·피하 항응고제만으로는 박힌 혈전을 치우지 못하고, 필터는 항응고 금기·재발일 때다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc12950287_figure3.jpg
  kind: ct
  at: 기전에서 소견으로
  shows: 안장 폐색전 — CT 폐동맥조영 축상면
  look_for:
  - 폐동맥 분지부에 걸친 충만 결손(화살표)
  - 좌우 폐동맥으로 이어지는 큰 혈전
  label: 「CTA axial view of chest demonstrating saddle pulmonary embolism with a large clot burdenBlack arrows point to the thromboembolisms in the pulmonary artery.CTA, computed tomography angiography.」 — Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient. Cureus
  doi: 10.7759/cureus.102660
  credit: 'Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient. Cureus. 2026 Jan 30;18(1):e102660. doi: 10.7759/cureus.102660 (CC BY) — Figure 3'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC12950287/
  asset: PMC-PMC12950287_Figure3
  privacy_check: CT — 식별 문자 없음
---

## 판단 — 왜 혈전용해가 먼저인가
- **고위험(대량) 폐색전증(high-risk/massive PE)** 은 급성 폐색전증 가운데 전신 저혈압·쇼크를 동반한 5–10 % 다 [[harrison-21: 279장 p.2094]]. 시험의 「저혈압」은 수축기 < 90 mmHg 가 15분 넘게 이어지거나 승압제가 필요한 경우, 또는 심정지·폐쇄성 쇼크(obstructive shock)다 [[?esc-pe-2019]].
- 쇼크의 원인인 우심실 후부하를 낮추려면 항응고에 **재관류**를 더한다 [[harrison-21: 279장 p.2098]].
- 혈전용해의 적응을 정하는 것은 **쇼크·지속 저혈압**이다. 우심실 확장·트로포닌만으로 일차 혈전용해를 하지 않는다 [[harrison-21: 279장 p.2100]].

## 기전 — 막힌 폐동맥에서 폐쇄성 쇼크로
정상 폐순환은 저압·저저항 회로이고, 얇은 우심실은 갑작스러운 후부하 증가를 견디지 못한다. 혈전의 기계적 폐쇄에 혈소판이 내놓는 세로토닌 같은 혈관수축 매개물이 겹쳐 폐혈관 저항이 오른다. 우심실이 늘어나며 기능이 떨어지고, 벽 긴장이 우관상동맥 관류를 눌러 우심실 허혈이 생긴다(트로포닌·BNP 상승). 중격이 좌심실 쪽으로 밀려 좌심실 충만이 줄고 심박출과 혈압이 떨어진다. 혈압이 떨어지면 우관상동맥 관류압이 더 떨어져 우심실 허혈이 깊어지는 악순환이 된다 [[harrison-21: 279장 p.2094]]. 그래서 근본 치료는 **막힌 혈전을 치워 후부하를 낮추는 것(재관류)** 이다.

## 기전에서 소견으로
- **목정맥 팽대 + 깨끗한 폐음 + 저혈압**: 우심실이 넘치고 좌심실이 비는 폐쇄성 쇼크(좌심부전의 폐부종과 다르다).
- **실신·어지러움**: 갑작스러운 심박출 감소.
- **심초음파 우심실 확장·중격 편평화, CT 우심실/좌심실 비 증가**: 후부하 증가의 직접 소견.
- **트로포닌·BNP 상승**: 우심실 허혈·늘어남.
- **젖산 상승·창백·식은땀**: 조직 저관류 — 이미 사슬의 끝에 닿았다는 표지.
- **수액에 반응하지 않는 저혈압**: 문제는 혈관 내 용적이 아니라 우심실 후부하다.

## 가르는 소견 — 혈압·관류
- **중간-고위험과의 경계**: 우심실 기능장애·트로포닌 상승은 두 군에 모두 있을 수 있다. 가르는 것은 **혈압·관류**다. 혈압이 유지되면 항응고 + 감시, 쇼크면 재관류(→ `cn.pulm.pulmonary-embolism.intermediate-high-risk-management`).
- **다른 쇼크**: 긴장성 기흉(한쪽 호흡음 소실), 심장눌림증(심낭 삼출), 우심실 경색(하벽 ST 상승)도 목정맥 팽대 + 저혈압을 만든다. CT·심초음파의 폐동맥 혈전과 우심실 확장이 폐색전증으로 묶는다.
- **검사의 자리**: CT 폐혈관조영은 확진과 우심실/좌심실 비를 준다. 젖산은 저관류의 정도와 치료 반응을 본다.
- **혈전용해 전 필수**: 혈색소·혈소판·크레아티닌·응고 검사와 금기 문진(두개내 질환·최근 수술·외상·활동성 출혈) [[harrison-21: 279장 p.2100]].

## 선택 — 재관류 수단과 금기
1. **항응고 즉시**: 헤파린(미분획이면 80 U/kg 볼루스 → 18 U/kg/h) [[harrison-21: 279장 p.2098]]. 종류는 시험 쟁점 Z4.
2. **혈역학 지지**: 생리식염수 500 mL 까지만, 노르에피네프린을 1차 승압제, 도부타민을 강심제로 쓴다 [[harrison-21: 279장 p.2099]].
3. **전신 혈전용해(systemic thrombolysis)**: 알테플라제 100 mg 2시간 말초 정맥 주입. 우심부전을 빠르게 되돌리고 사망·재발을 줄일 수 있다 [[harrison-21: 279장 p.2100]]. 빠를수록 좋다(14일까지).
4. **금기·실패 시**: 카테터 치료(국소 알테플라제 20–25 mg ± 기계적 파쇄·흡인) 또는 수술적 색전제거(surgical embolectomy) [[harrison-21: 279장 p.2100]].

재평가: 혈압·승압제 요구량·젖산·산소 요구량이 좋아지는지 본다. 초기에 폐고혈압이 있던 환자는 약 6주 뒤 심초음파로 만성 혈전색전성 폐고혈압(2–4 %)을 추적한다 [[harrison-21: 279장 p.2100]].

## 권고와 예외
- 금기: 두개내 질환·최근 수술·외상(해리슨), 주요 출혈 약 10 %·두개내출혈 2–3 % [[harrison-21: 279장 p.2100]]. 금기 목록의 세부 기간(예: 3주 내 수술)은 지침마다 다르다 [[?esc-pe-2019]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 알테플라제 용량** — 시험 기준: 100 mg 2시간 정주(허가 용법) [[harrison-21: 279장 p.2100]] / 다른 기준: 해리슨은 허가 외 50 mg 2시간을 함께 적고, AHA/ACC 2026 은 출혈을 줄이려 저용량을 고려한다(2b) [[aha-pe-2026: 4.4.1절]]. 심정지 임박 때는 50 mg 볼루스도 쓴다 [[?esc-pe-2019]] / 왜 다른가: 저용량 연구는 규모가 작다 / 시험에서는: KMLE · USMLE 모두 「100 mg 2시간」을 표준으로 고른다.
- **Z2 충돌 · 혈전용해와 시술의 순서** — 시험 기준: 전신 혈전용해가 1차, 금기·실패면 카테터·수술 [[harrison-21: 279장 p.2100]] / 다른 기준: AHA/ACC 2026 은 E1 에서 전신 혈전용해 · 카테터 혈전용해 · 기계적 혈전제거 · 수술을 같은 등급(2a)으로 두고, 출혈이 걱정되면 시술 · 수술을 먼저 고려할 수 있다(2b) [[aha-pe-2026: 4.4절]] / 왜 다른가: 시술이 생존을 더 늘린다는 근거는 아직 없다 / 시험에서는: 금기가 없는 쇼크 폐색전증의 정답은 전신 혈전용해다.
- **Z3 맥락 · 하대정맥 필터(IVC filter) 적응** — 시험 기준: 항응고 금기(출혈 등)일 때 고려하고, 일반적 사용 · 영구 삽입물은 피한다 [[ksh-vte-2021: p.8]]. 항응고 중 재발은 저분자량 헤파린 전환 또는 25–33 % 증량으로 처리한다 [[ksh-vte-2021: p.12]] / 다른 기준: 주 적응은 ① 항응고를 막는 활동성 출혈 ② 강화 항응고에도 재발한 정맥혈전 두 가지이며 대개 회수형을 쓴다 [[harrison-22: 290장 p.2163]]. AHA/ACC 2026 은 약을 다른 계열로 바꾸고, 그래도 재발할 때만 고려한다 [[aha-pe-2026: 4.3절 · 5.2.1절]] / 왜 다른가: 필터는 폐색전 재발을 줄이지만 심부정맥혈전을 늘리고 사망은 줄이지 못한다 [[aha-pe-2026: 4.3절]] / 시험에서는: KMLE 필터는 항응고 금기에만 · 항응고 중 재발은 저분자량 헤파린 전환 · 증량 · USMLE 활동성 출혈과 강화 항응고 중 재발 두 가지, 회수형 필터.
- **Z4 충돌 · 고위험의 첫 헤파린** — 시험 기준: 반감기가 짧아 혈전용해 · 시술 앞뒤로 끄기 쉬운 미분획 헤파린 [[harrison-21: 279장 p.2098]] [[?esc-pe-2019]] / 다른 기준: AHA/ACC 2026 은 E1 까지, 혈전용해 · 시술 뒤에도 저분자량 헤파린을 앞세운다 [[aha-pe-2026: 4.2.1절]] / 왜 다른가: 저분자량 헤파린이 치료 범위에 빨리 들고 재발 · 주요 출혈이 적었으나, 혈전용해제 주입 중의 우열은 근거가 부족하다 / 시험에서는: 답을 가르는 것은 헤파린 종류가 아니라 재관류다 — 헤파린만 있는 보기는 고르지 않는다.

## (심화) 혈전용해 금기와 기관 역량
금기가 있는 쇼크 환자는 기관이 가진 수단(흉부외과 수술, 중재 시술, ECMO)에 따라 길이 달라진다. 해리슨은 전신 혈전용해의 출혈 위험 때문에 수술적 색전제거가 다시 관심을 받고 있으며, 다장기부전이 오기 전에 빨리 의뢰할수록 생존율이 높다고 적는다 [[harrison-21: 279장 p.2100]].
