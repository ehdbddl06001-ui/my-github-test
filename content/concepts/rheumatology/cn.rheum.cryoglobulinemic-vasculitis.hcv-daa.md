---
id: cn.rheum.cryoglobulinemic-vasculitis.hcv-daa
type: concept
topic: Rheumatology
see_also: [Gastroenterology, Nephrology, Neurology]
date: 2026-09-23
updated: 2026-11-23
version: 3
outline: h363            # 기본틀 슬롯(content/outline/subjects.yaml) — 해리슨 21판 363장 The Vasculitis Syndromes
roots: [cn.immuno.immune-complex.cryoglobulinemic-vasculitis]
confidence: medium
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25) — [restyle] 재배치만, 새 사실 없음
title: "HCV 크리오글로불린혈증 혈관염 — 먼저 바이러스를 없앤다"
objective: "촉지 자반·관절통·신경병에 크리오글로불린·류마티스인자·저보체가 겹치면 크리오글로불린혈증 혈관염으로 진단하고 HCV 를 확인한 뒤, 중증 장기 침범이 없으면 직접작용 항바이러스제가 1차 치료이며 스테로이드·리툭시맙·혈장교환·사이클로포스파미드가 왜 지금의 답이 아닌지 가른다"
objective_kind: 치료
condition: HCV 연관 혼합 크리오글로불린혈증 혈관염
exams: [kmle, usmle]
summary:
  - "결론: 중증 장기 침범이 없는 HCV 크리오글로불린혈증 혈관염은 직접작용 항바이러스제(DAA)가 1차다."
  - "시험 단서: 하지 촉지 자반 + 비미란성 관절통 + 감각 신경병, 류마티스인자 양성·C4 저하, HCV RNA 양성(mixed cryoglobulinemia)."
  - "왜: 혈관염은 HCV 항원을 품은 면역복합체 때문이라, 바이러스를 없애야 복합체가 새로 생기지 않는다."
  - "쓰지 않는 약(경증): 스테로이드 단독(완전 반응 7 %), 혈장교환·사이클로포스파미드(일화적·위험)."
  - "리툭시맙은 DAA 병용·실패 시, 그리고 급속 진행 신염·운동신경병·장허혈·폐포출혈 같은 중증에 쓴다."
pitfalls:
  - contrast: "「혈관염 = 스테로이드 먼저」 vs 바이러스가 원인인 혈관염"
    point: "원인 항원(HCV)이 계속 만들어지는 한 면역복합체도 계속 생긴다. 스테로이드는 염증만 일시적으로 누르고 완전 반응은 7 % 에 그치며, 바이러스 복제를 늘릴 수 있다. 원인이 있는 이차 혈관염은 원인 제거가 치료의 축이다."
    exception: "중증 장기 침범(급속 진행 신염·장허혈·폐포출혈)에서는 리툭시맙과 함께 단기간 쓰는 보조 약으로 자리가 있다."
    cites: ["harrison-21", "?easl-hcv-2020"]
    covers: ["kmle-2026-1130:A"]
  - contrast: "리툭시맙 — 「크리오글로불린을 만드는 B세포를 없앤다」 vs 1차 약"
    point: "리툭시맙은 활동성 혈관염에서 항바이러스제와 함께 쓰거나, 항바이러스제에 실패·불내성·금기일 때 단독으로 쓴다. 장기 침범이 없는 HCV 양성 환자에서는 항바이러스제만으로 대부분 호전되므로 먼저 고르는 약이 아니다."
    exception: "HCV 음성(자가면역·림프증식성) 크리오글로불린혈증과 중증 장기 침범에서는 리툭시맙이 중심 약이 된다 [[?easl-hcv-2020]]."
    cites: ["harrison-21", "?easl-hcv-2020"]
    covers: ["kmle-2026-1130:E"]
  - contrast: "혈장교환·사이클로포스파미드 — ANCA 혈관염의 유도 치료를 그대로 옮기기"
    point: "혈장교환은 크리오글로불린을 물리적으로 빼 시간을 버는 처치이고, 세포독성 약물과 함께 해리슨은 「일화적 보고뿐이며 위험이 크다」고 적는다. 자반·관절통·경한 감각 신경병만 있는 환자에게는 자리가 없다."
    exception: "급속 진행 사구체신염·폐포출혈·장허혈 같은 생명 위협 상황에서 혈장교환을 더하는 것은 지침에 따라 다르다 — 시험 쟁점 절 참조."
    cites: ["harrison-21"]
    covers: ["kmle-2026-1130:C", "kmle-2026-1130:D"]
  - contrast: "류마티스인자 양성 + 관절통 = 류마티스관절염?"
    point: "혼합 크리오글로불린의 단클론 IgM 자체가 류마티스인자 활성을 가져 류마티스인자는 거의 항상 양성이다. 관절통이 비미란성이고 자반·신경병·저보체가 함께 있으면 크리오글로불린혈증을 먼저 생각한다. 크리오글로불린이 검출되지 않을 때(채혈·운반을 37 ℃ 로 지키지 않으면 위음성) 류마티스인자가 단서가 된다."
    cites: ["harrison-21"]
criteria:
  - id: cryo-tx-harrison
    name: 치료 원칙(해리슨 21판)
    kind: 치료 기준
    population: "HCV 연관 크리오글로불린혈증 혈관염"
    statement: "항바이러스 치료가 1차. 리툭시맙은 활동성 혈관염에서 항바이러스제와 병용하거나, 항바이러스제에 재발·불내성·금기일 때 단독으로 고려한다. 스테로이드 단독은 완전 반응 7 %, 혈장교환·세포독성 약물은 일화적 근거"
    exceptions: "중증도에 따른 순서(리툭시맙 먼저 → 항바이러스제)는 해리슨에 명시되어 있지 않다"
    source: harrison-21
    locator: "363장 p.2814 Cryoglobulinemic Vasculitis — Treatment"
    basis: current
    exams: [kmle, usmle]
  - id: cryo-tx-easl
    name: 중증도별 순서(EASL 2020)
    kind: 치료 기준
    population: "HCV 연관 혼합 크리오글로불린혈증"
    statement: "경증–중등증은 직접작용 항바이러스제. 중증(급속 진행 신염·운동신경병·장허혈 등)은 리툭시맙(± 스테로이드·혈장교환)을 먼저 또는 함께 쓰고 항바이러스제를 잇는다"
    exceptions: "권고 문구·등급·쪽은 원문 미대조(†) — 루틴 컨테이너에서 접근 차단"
    source: easl-hcv-2020
    locator: "Extrahepatic manifestations 절(원문 미대조)"
    basis: current
    exams: [kmle, usmle]
sources:
  - id: harrison-21
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 363: The Vasculitis Syndromes"
    kind: textbook
    year: 2022
    citation: "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 363장(Langford CA, Fauci AS) p.2802–2816"
    checked_at: 2026-09-23
    checked: "본문 대조(드라이브 분할 문서, 363장 p.2814 Cryoglobulinemic Vasculitis 절 전체) — 정의(촉지 자반·관절통·위약·신경병·사구체신염, HCV 가 가장 흔한 연관), 만성 HCV 의 약 5 % 가 발생, 면역복합체(HCV 항원·다클론 IgG·단클론 IgM RF) 기전, 신병변의 80 % 가 막증식 사구체신염, 신질환 10–30 %, 류마티스인자 거의 항상 양성·저보체 90 %, 모든 환자에서 HCV 항체·RNA 검사, 사구체신염 환자의 15 % 말기 신부전, 항바이러스 치료가 1차·호전은 바이러스 반응에 좌우, 스테로이드 완전 반응 7 %, 혈장교환·세포독성 약물은 일화적·위험, 리툭시맙은 항바이러스제와 병용 또는 실패·불내성·금기 시 단독 고려를 확인했다"
    verified: text
  - id: easl-hcv-2020
    org: "European Association for the Study of the Liver"
    title: "EASL recommendations on treatment of hepatitis C: Final update of the series"
    kind: guideline
    year: 2020
    citation: "European Association for the Study of the Liver. J Hepatol 2020;73(5):1170–1218"
    doi: "10.1016/j.jhep.2020.08.018"
    pmid: "32956768"   # 2026-09-25 PubMed esearch 로 DOI 확인·제목 일치
    checked_at: 2026-09-23
    checked: "서지만 — 루틴 컨테이너의 네트워크 정책이 doi·저널 사이트 접근을 막아 권고 본문을 대조하지 못했다. 크리오글로불린혈증의 중증도별 순서(리툭시맙 먼저 → 항바이러스제)·DAA 요법 이름·기간은 기억에 근거하며 사람 대조가 필요하다"
    verified: citation
  - id: aasld-hcv
    org: "AASLD / IDSA"
    title: "HCV Guidance: Recommendations for Testing, Managing, and Treating Hepatitis C"
    kind: guideline
    year: 2023
    url: "https://www.hcvguidelines.org"
    checked_at: 2026-12-11
    checked: "본문 대조(2026-12-11, hcvguidelines.org 「When and in whom to treat」 Cryoglobulinemia 소절 — 2024-07-12 갱신: 크리오글로불린혈증 증후군에는 항바이러스 치료가 필수, 중증 장기 침범은 혈장교환이나 리툭시맙이 더 필요할 수 있음(순서는 적지 않음); 「Simplified treatment」 — 범유전형 직접작용 항바이러스제 글레카프레비르/피브렌타스비르 8주 · 소포스부비르/벨파타스비르 12주, 인터페론 없음)"
    verified: text
  - id: roccatello-2018
    org: "Nature Reviews Disease Primers"
    title: "Cryoglobulinaemia"
    kind: review
    year: 2018
    citation: "Roccatello D, Saadoun D, Ramos-Casals M, et al. Nat Rev Dis Primers 2018;4(1):11"
    doi: "10.1038/s41572-018-0009-4"
    pmid: "30072738"   # 2026-09-25 PubMed esearch 로 DOI 확인·제목 일치
    checked_at: 2026-09-23
    checked: "서지만 — Brouet 분류(Ⅰ·Ⅱ·Ⅲ형), C4 선택적 저하, 검체를 37 ℃ 로 유지해야 하는 이유, 림프종 이행은 기억에 근거하며 원문 미대조"
    verified: citation
tables:
  - id: types
    section: "기전 — 면역복합체에서 소견으로"
    title: "크리오글로불린의 세 형(Brouet 분류)"
    role: comparison
    span: full
    columns: ["형", "구성", "대표 원인", "주된 임상", "근거"]
    rows:
      - ["Ⅰ형(단일)", "단클론 Ig 하나(주로 IgM 또는 IgG)", "다발골수종·발덴스트룀 거대글로불린혈증", "과점도·혈관 폐쇄(손발가락 괴사·망상피반)", "[[?roccatello-2018]]"]
      - ["Ⅱ형(혼합)", "단클론 IgM(RF 활성) + 다클론 IgG", "HCV(대부분), 림프증식성 질환, 쇼그렌", "면역복합체 혈관염 — 자반·관절통·신경병·신염", "[[harrison-21: 363장 p.2814]] [[?roccatello-2018]]"]
      - ["Ⅲ형(혼합)", "다클론 IgM(RF 활성) + 다클론 IgG", "HCV, 결합조직병, 만성 감염", "Ⅱ형과 비슷하나 대개 경하다", "[[?roccatello-2018]]"]
    note: "Ⅱ·Ⅲ형을 합쳐 「혼합 크리오글로불린혈증」이라 부르며, 해리슨의 크리오글로불린혈증 혈관염은 주로 이것을 말한다 [[harrison-21: 363장 p.2814]]."
  - id: severity
    section: "선택 — 중증도가 치료 강도를 정한다"
    title: "장기 침범 중증도와 치료"
    role: treatment
    span: full
    columns: ["범주", "소견", "치료", "근거"]
    rows:
      - ["경증–중등증", "자반·관절통·피로, 경한 감각 신경병, 신·소화관·폐 침범 없음(소변·크레아티닌 정상)", "직접작용 항바이러스제 단독", "[[harrison-21: 363장 p.2814]] [[?easl-hcv-2020]]"]
      - ["활동성·항바이러스제 실패", "항바이러스제로 바이러스를 없앴는데도 혈관염 지속, 또는 항바이러스제 불내성·금기", "리툭시맙(단독 또는 병용)", "[[harrison-21: 363장 p.2814]]"]
      - ["중증", "급속 진행 사구체신염, 운동신경병, 장허혈, 폐포출혈, 피부 궤양·괴사", "리툭시맙 ± 스테로이드로 혈관염을 먼저 잡고 항바이러스제를 잇는다", "[[?easl-hcv-2020]] [[aasld-hcv: When and in whom — Cryoglobulinemia]]"]
      - ["생명 위협", "위 중증 소견이 빠르게 진행", "혈장교환을 더하는 흐름(지침마다 다름 — 시험 쟁점 Z1)", "[[?easl-hcv-2020]]"]
    note: "해리슨은 「항바이러스제 1차, 리툭시맙 병용·대체」까지만 적고 중증도별 순서는 적지 않는다 [[harrison-21: 363장 p.2814]]."
diagram:
  title: "촉지 자반·관절통·신경병 — 크리오글로불린혈증 혈관염의 치료 선택"
  nodes:
    - {id: start, kind: start, text: "촉지 자반 + 관절통 + 신경병 → 크리오·RF·C3/C4"}
    - {id: info, kind: info, text: "HCV 항체·RNA, 소변·크레아티닌, 신경전도"}
    - {id: hcv, kind: decision, text: "HCV RNA 가 양성인가?"}
    - {id: neg, kind: end, text: "HCV 음성 — 기저질환 평가, 리툭시맙 중심"}
    - {id: sev, kind: decision, text: "중증 장기 침범이 있는가?"}
    - {id: ind, kind: step, text: "리툭시맙 ± 스테로이드로 혈관염 먼저"}
    - {id: daa, kind: step, text: "직접작용 항바이러스제로 HCV 제거"}
    - {id: resp, kind: decision, text: "바이러스 제거 뒤 혈관염이 가라앉았나?"}
    - {id: fu, kind: end, text: "추적 — 증상·소변·크리오·RF·C4"}
    - {id: pers, kind: end, text: "지속·재발 — 리툭시맙, B세포 림프종 평가"}
  edges:
    - {from: start, to: info}
    - {from: info, to: hcv}
    - {from: hcv, to: neg, label: "음성"}
    - {from: hcv, to: sev, label: "양성"}
    - {from: sev, to: daa, label: "없음"}
    - {from: sev, to: ind, label: "있음"}
    - {from: ind, to: daa}
    - {from: daa, to: resp}
    - {from: resp, to: fu, label: "관해"}
    - {from: resp, to: pers, label: "지속·재발"}
diagram_notes:
  - "크리오글로불린 음성이라도 채혈부터 분리까지 37 ℃ 를 지키지 않았으면 위음성일 수 있다 — 류마티스인자 양성·저보체가 단서가 된다."
  - "경한 감각 신경병은 「중증」이 아니다. 급속히 진행하는 운동신경병(발목 처짐·근력 저하)이 중증의 기준이다."
  - "중증 경로의 순서(리툭시맙 먼저 → 항바이러스제)는 지침의 흐름이며 해리슨은 병용·대체만 적는다 — 권고 문구는 원문 미대조(†)."
  - "중증 장기 침범 = 급속 진행 신염 · 운동신경병 · 장허혈 · 폐포출혈. 생명 위협이면 혈장교환을 더하는 흐름은 지침마다 다르다(시험 쟁점 Z1)."
checks:
  - q: "HCV 크리오글로불린혈증에서 항바이러스제가 혈관염을 치료하는 기전은?"
    a: "혈관염은 HCV 항원·HCV 특이 IgG·단클론 IgM RF 로 된 면역복합체가 혈관 벽에 쌓여 생긴다. 바이러스를 없애면 항원 공급과 B세포 자극이 끊겨 면역복합체가 새로 생기지 않으므로, 임상 호전은 바이러스 반응을 따라간다."
  - q: "이 병에서 류마티스인자가 거의 항상 양성인 이유는?"
    a: "혼합 크리오글로불린의 IgM 성분 자체가 IgG 의 Fc 에 결합하는 류마티스인자 활성을 가진다."
  - q: "자반·관절통에 단백뇨 3+·혈뇨·크레아티닌 상승이 더해졌다. 치료가 어떻게 바뀌는가?"
    a: "급속 진행 신염이면 중증 장기 침범이다. 리툭시맙(± 스테로이드, 빠르게 나빠지면 혈장교환)으로 혈관염을 먼저 잡고 항바이러스제를 잇는다. 신염은 예후를 가장 크게 나쁘게 하는 소견이다."
variants:
  - id: v1
    of: kmle-2026-1130
    flip: true
    changed: "소변·신기능 정상, 감각 신경병만 → 단백뇨 3+·적혈구 원주·크레아티닌 1주 새 1.0→2.3 과 발목 처짐(운동신경병) — 중증 장기 침범이 생겨 정답이 항바이러스제 단독에서 리툭시맙+스테로이드로 바뀐다"
    context: "같은 HCV 크리오글로불린혈증 혈관염, 급속 진행 신염·운동신경병이 동반된 경우"
    stem: "61세 남자가 3주 전부터 심해진 다리 부종과 오른발을 들기 힘든 증상으로 왔다. 1년 전부터 정강이에 눌러도 없어지지 않는 붉은 반점이 반복해서 돋았고 손가락 관절이 아팠다. 수년 전 C형간염을 진단받았으나 치료하지 않았다. 혈압 158/96 mmHg, 맥박 84회/분, 호흡 18회/분, 체온 36.9 ℃. 오른쪽 발목 배굴 근력이 2/5 이고 양쪽 정강이에 오목부종이 있다. 검사 결과: HCV RNA 1.8 × 10⁶ IU/mL, 크리오글로불린 양성(제2형), 류마티스인자 280 IU/mL, C3 82 mg/dL, C4 3 mg/dL, 크레아티닌 2.3 mg/dL(1주 전 1.0), 소변 단백 3+, 적혈구 30–50/HPF·적혈구 원주, ANCA 음성. 가장 적절한 치료는?"
    choices: ["A. 직접작용 항바이러스제 단독 투여", "B. 리툭시맙과 스테로이드 투여", "C. 고용량 스테로이드 단독 투여", "D. 경과 관찰 후 신생검 결과 확인", "E. 안지오텐신전환효소억제제 단독 투여"]
    answer: "B"
    explanation: "자반·관절통·C4 저하·RF·크리오글로불린 양성은 원 문항과 같은 HCV 크리오글로불린혈증 혈관염이지만, 1주 새 크레아티닌이 두 배가 넘고 적혈구 원주가 보이는 급속 진행 신염과 발목 처짐(운동신경병)이 더해져 중증 장기 침범이다. 이때는 항바이러스제 효과를 기다릴 여유가 없어 리툭시맙(± 스테로이드)으로 혈관염을 먼저 잡고 항바이러스제를 잇는다. 스테로이드 단독은 완전 반응이 드물고, 신생검을 기다리며 치료를 미루거나 ACE 억제제만 쓰면 신기능을 잃는다."
    kind: application
  - id: v2
    of: kmle-2026-1130
    flip: false
    changed: "남자·자반으로 내원 → 건강검진에서 HCV 를 먼저 발견한 여자, 관절통을 먼저 제시하고 검사 이름·순서를 바꿈 — 장기 침범이 없다는 결정적 단서는 그대로라 답은 항바이러스제로 같다"
    context: "HCV 를 먼저 알게 된 뒤 자반·관절통이 확인된 경우"
    stem: "47세 여자가 건강검진에서 C형간염 항체 양성이 나와 왔다. 1년 전부터 손목과 무릎이 쑤셨고, 오래 서 있으면 발목 위로 눌러도 사라지지 않는 작은 붉은 반점이 도드라졌다가 갈색 자국을 남긴다고 한다. 손발 저림·근력 저하·복통·객혈은 없다. 혈압 122/78 mmHg, 맥박 72회/분, 호흡 14회/분, 체온 36.6 ℃. 관절 부종·변형은 없다. 검사 결과: HCV RNA 9.5 × 10⁵ IU/mL, 류마티스인자 190 IU/mL, 항CCP항체 음성, C3 94 mg/dL, C4 5 mg/dL, 크리오글로불린 양성(제2형), 크레아티닌 0.7 mg/dL, 소변검사 정상, 손 X선 정상. 가장 적절한 치료는?"
    choices: ["A. 메토트렉세이트 투여", "B. 고용량 프레드니솔론 투여", "C. 리툭시맙 투여", "D. 직접작용 항바이러스제 투여", "E. 혈장교환술 시행"]
    answer: "D"
    explanation: "제시 순서와 인물은 달라도 촉지 자반·비미란성 관절통·RF 양성·C4 선택적 저하·크리오글로불린 양성은 HCV 크리오글로불린혈증 혈관염이고, 소변·크레아티닌 정상과 신경·소화관·폐 증상 없음이 중증 장기 침범이 없음을 보여 준다. 따라서 원인 바이러스를 없애는 직접작용 항바이러스제가 1차다. RF 양성이지만 항CCP 음성·미란 없음이라 메토트렉세이트를 쓸 류마티스관절염이 아니며, 스테로이드·리툭시맙·혈장교환은 중증 침범이나 항바이러스제 실패에 남긴다."
    kind: application
figures_rejected:
- asset: PMC-PMC13397814_Figure1
  reason: 쇼그렌 과점도 증례 — 크리오글로불린혈증 혈관염 자반이 아니고 얼굴 패널이 있다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc11284083_figure1-4-32-312-448.jpg
  kind: photo
  at: 기전 — 면역복합체에서 소견으로
  shows: 크리오글로불린혈증 혈관염의 하지 촉지 자반(palpable purpura)
  look_for:
  - 양쪽 정강이·발등에 흩어진 붉은 자줏빛 반점과 작은 융합 반
  - 몸쪽보다 발목·발 쪽에 더 많은 분포
  label: '「Clinical manifestations of cryoglobulinemic vasculitis in our patient. (A) Lower limbs palpable purpura. (B) Raynaud’s phenomenon and purpuric rash.」 — Cryoglobulinemic vasculitis triggered by Staphylococcus aureus endocarditis with chronic hepatitis C virus co-infection: a case report and literature review'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Cryoglobulinemic vasculitis triggered by Staphylococcus aureus endocarditis with chronic hepatitis C virus co-infection: a case report and literature review. Frontiers in Immunology'
  doi: 10.3389/fimmu.2024.1385086
  credit: 'Cryoglobulinemic vasculitis triggered by Staphylococcus aureus endocarditis with chronic hepatitis C virus co-infection: a case report and literature review. Front Immunol. 2024 Jul 15;15:1385086. doi: 10.3389/fimmu.2024.1385086 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC11284083/
  asset: PMC-PMC11284083_Figure1
  privacy_check: 패널 A(양 하지)만 잘라 냄 — 얼굴·문신·이름표·병원 표지 없음, 패널 문자 A 제외
  crop: 4,32,312,448
---

## 판단 — 왜 항바이러스제가 먼저인가
- 혈관염의 원인은 HCV 항원을 품은 면역복합체다 — 항원 공급원을 없애면 복합체가 새로 생기지 않는다. 그래서 항바이러스 치료가 1차이고, 임상 호전은 바이러스 반응을 따라간다 [[harrison-21: 363장 p.2814]].
- 스테로이드는 염증만 일시적으로 누른다(완전 반응 7 %). 혈장교환·세포독성 약물은 일화적 보고뿐이고 위험이 크다 [[harrison-21: 363장 p.2814]].
- 리툭시맙은 크리오글로불린을 만드는 B세포 클론을 없애는 약으로, 활동성 혈관염에서 항바이러스제와 병용하거나 실패·불내성·금기일 때 단독으로 쓴다 [[harrison-21: 363장 p.2814]].
- 치료 강도는 장기 침범이 정한다 — 소변·크레아티닌·신경병의 양상(감각 대 운동)을 먼저 본다.

## 기전 — 면역복합체에서 소견으로
크리오글로불린은 37 ℃ 아래에서 침전했다가 데우면 녹는 면역글로불린이다. 가장 흔한 연관 원인은 C형간염이고 만성 HCV 의 약 5 % 에서 혈관염이 생긴다 [[harrison-21: 363장 p.2814]]. 정상이라면 보체로 표지되어 치워질 면역복합체가, HCV 에서는 **HCV 항원 + HCV 특이 다클론 IgG + 단클론 IgM 류마티스인자** 로 계속 만들어진다 — 만성 감염이 류마티스인자 활성 B세포 클론을 늘린 결과이며 드물게 B세포 림프종으로 이행한다 [[harrison-21: 363장 p.2814]] [[?roccatello-2018]]. 복합체가 작은 혈관 벽에 쌓여 보체가 활성화되고 호중구가 모인다 [[harrison-21: 363장 p.2814]].
- **촉지 자반**: 소혈관 염증으로 적혈구가 새어 나와 눌러도 사라지지 않고, 침윤 때문에 도드라진다. 정수압이 높은 하지에 먼저 생기고 헤모시데린 갈색 자국을 남긴다.
- **관절통**: 대개 비미란성(손·무릎), X선 정상. **말초신경병**: 신경을 먹이는 혈관(vasa nervorum)의 혈관염 → 발끝부터 감각 우세 다발신경병.
- **사구체신염**: 10–30 %, 신병변의 80 % 가 막증식 사구체신염. 급속 진행 신염·중추신경·소화관·심장 침범은 드물다 [[harrison-21: 363장 p.2814]].
- **검사**: 류마티스인자는 IgM 성분 자체의 활성이라 거의 항상 양성, 저보체 90 %, 적혈구침강속도·CRP·빈혈 [[harrison-21: 363장 p.2814]]. 고전 경로 소모로 C4 가 C3 보다 크게 떨어진다 [[?roccatello-2018]]. 채혈부터 분리까지 37 ℃ 를 지키지 않으면 위음성 — 음성 하나로 배제하지 않는다 [[?roccatello-2018]].

## 가르는 소견 — 비슷한 혈관염·류마티스인자 양성 질환
- **ANCA 연관 혈관염**: 자반·신염·신경병이 겹치지만 ANCA 양성, 보체 대개 정상, 면역 침착이 적다(pauci-immune).
- **IgA 혈관염(헤노흐-쇤라인)**: 소아에 많고 복통이 흔하며 IgA 침착 — 류마티스인자·크리오글로불린·저보체가 없다.
- **류마티스관절염**: 대칭 소관절 활막염·미란, 항CCP 양성. 자반·저보체는 오래된 중증 RA 의 류마티스 혈관염이 아니면 드물다.
- **B형간염 연관 결절다발동맥염**: 중간 크기 동맥 — 신경병·장허혈·고혈압이 앞서고 크리오글로불린이 핵심이 아니다 [[harrison-21: 363장 p.2814]].
- **Ⅰ형 크리오글로불린혈증**: 골수종·발덴스트룀, 과점도·손발가락 괴사, 류마티스인자 활성 없음 — 치료가 혈액 종양 쪽이다.

## 선택 — 중증도가 치료 강도를 정한다
- 검사 순서: 크리오글로불린(37 ℃ 채혈, 양성이면 면역고정으로 형 결정 — 크리오크리트는 중증도와 꼭 맞지 않는다) → 류마티스인자·C3/C4 → **모든 환자에 HCV 항체·RNA** [[harrison-21: 363장 p.2814]], B형간염·HIV(리툭시맙 때 B형간염 재활성화) → 소변·크레아티닌·신경전도·복부·폐 증상 → 불확실하면 피부·신장 생검.
- 요즘 항바이러스제는 인터페론 없는 직접작용 항바이러스제(범유전형 복합제 8–12주)다 [[aasld-hcv: Simplified treatment — 글레카프레비르/피브렌타스비르 8주 · 소포스부비르/벨파타스비르 12주]]. 해리슨은 현재 C형간염 치료제의 높은 효능을 1차 근거로 든다 [[harrison-21: 363장 p.2814]].
- 중증(급속 진행 신염·운동신경병·장허혈·폐포출혈)은 항바이러스제 효과를 기다릴 수 없어 리툭시맙(± 스테로이드)으로 혈관염을 먼저 잡고 항바이러스제를 잇는다 [[?easl-hcv-2020]].

## 권고와 예외
- **예후**: 사구체신염이 있으면 15 % 가 말기 신부전, 40 % 가 이후 심혈관 질환·감염·간부전으로 사망한다 [[harrison-21: 363장 p.2814]] — 첫 평가에서 소변·크레아티닌을 빠뜨리지 않는다.
- **재평가**: 바이러스 반응(치료 종료 12주 뒤 HCV RNA 음성)과 함께 자반·관절통·신경병, 소변, 크리오글로불린·류마티스인자·C4 를 추적한다. 임상 관해는 바이러스 제거를 따르지만 크리오글로불린은 천천히 줄어든다 [[harrison-21: 363장 p.2814]].
- **바이러스 제거 뒤 지속·재발**: 리툭시맙, 단클론 IgM 증가·림프절 비대가 있으면 B세포 림프종 평가 [[?roccatello-2018]].
- **HCV 음성**: 항바이러스제의 자리가 없고 기저질환(쇼그렌·림프증식성) 치료와 리툭시맙이 중심이다 [[?easl-hcv-2020]].
- 한국 급여 기준(리툭시맙의 크리오글로불린혈증 적응)은 대조하지 않았다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 충돌 · 생명 위협 침범에서 혈장교환의 자리** — 시험 기준: 급속 진행 신염·폐포출혈·장허혈처럼 생명을 위협하면 리툭시맙에 혈장교환을 더해 크리오글로불린을 빨리 뺀다 [[?easl-hcv-2020]] / 다른 기준: 해리슨은 혈장교환과 세포독성 약물을 「일화적 보고뿐이고 확인되지 않았으며 위험이 크다」고만 적는다 [[harrison-21: 363장 p.2814]] / 왜 다른가: 무작위 근거가 없어 교과서는 근거 수준을, 지침은 생명 위협 상황의 실용적 선택을 적는다 / 시험에서는: KMLE · USMLE 모두 경증–중등증에서 혈장교환은 오답, 「생명 위협 급속 진행」이 명시될 때만 보조 처치로 고른다.
- **Z2 맥락 · 중증에서 리툭시맙과 항바이러스제의 순서** — 시험 기준: 중증은 리툭시맙(± 스테로이드)을 먼저, 이어서 항바이러스제 [[?easl-hcv-2020]] / 다른 기준: 해리슨은 순서 없이 「항바이러스제와 병용하거나, 실패·불내성·금기 시 단독」으로 적는다 [[harrison-21: 363장 p.2814]] / 왜 다른가: 해리슨은 약의 자리(병용·대체)를, 지침은 급한 장기 침범의 시간 순서를 다룬다 / 시험에서는: KMLE · USMLE 모두 장기 침범이 없으면 항바이러스제 단독, 급속 진행 신염이면 리툭시맙 포함 요법이 답.
- **Z3 새 근거 · 인터페론에서 직접작용 항바이러스제로** — 시험 기준: 인터페론 없는 직접작용 항바이러스제 [[?easl-hcv-2020]] / 다른 기준: 해리슨 21판은 「현재 C형간염 치료의 효능」을 1차 근거로 들며 약제 선택은 C형간염 장(341장)으로 넘긴다 [[harrison-21: 363장 p.2814]] / 왜 다른가: 인터페론은 신경병·혈관염을 악화시킬 수 있다는 점이 옛 교과서 서술의 배경인데, 이 부분은 원문 미대조다 [[?roccatello-2018]] / 시험에서는: KMLE · USMLE 모두 「인터페론 + 리바비린」 보기는 옛 요법으로 오답.

## (심화) 바이러스 제거 뒤에도 남는 것
- B세포 클론은 항원 자극이 사라진 뒤에도 일부 자율적으로 남을 수 있다. 그래서 바이러스를 없앴는데도 크리오글로불린·혈관염이 지속되는 환자가 있고, 이때 리툭시맙이 표적을 바꿔 B세포 자체를 없앤다 [[harrison-21: 363장 p.2814]] [[?roccatello-2018]].
- 리툭시맙 첫 투여 때 크리오글로불린의 IgM 과 결합해 복합체를 만들어 혈관염이 일시 악화할 수 있다는 보고가 있다 — 크리오크리트가 높으면 용량·순서를 조심한다 [[?roccatello-2018]].
- 장기간의 만성 HCV 는 간경변·간세포암 위험도 함께 가지므로, 혈관염이 좋아져도 간 추적은 따로 이어간다.
