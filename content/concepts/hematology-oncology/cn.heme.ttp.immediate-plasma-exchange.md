---
id: cn.heme.ttp.immediate-plasma-exchange
type: concept
topic: Hematology
see_also: [Emergency Medicine, Nephrology, Neurology]
date: 2026-11-30
updated: 2026-12-24
version: 3
outline: h115            # 기본틀 슬롯 — 해리슨 21판 115장 Disorders of Platelets and Vessel Wall(22판 120장)
confidence: medium
review_status: unreviewed
note_form: 2
roots: [cn.physio.vwf-multimer-processing.adamts13-cleavage]          # 기초 뿌리 — 기전은 기초 정리본에 둔다
title: "혈전성 혈소판감소자색반병 — 결과 전에 혈장교환"
objective: "분열적혈구 · 혈소판감소 · 정상 응고 검사로 혈전성 혈소판감소자색반병을 알아보고, ADAMTS13 결과를 기다리지 않고 혈장교환을 고른다"
objective_kind: 치료
condition: 혈전성 혈소판감소자색반병(thrombotic thrombocytopenic purpura, TTP)
exams: [kmle, usmle]
summary:
  - "결론: 미세혈관병성 용혈 + 혈소판감소 + 정상 PT · aPTT → TTP 로 보고 즉시 혈장교환(+ 글루코코르티코이드)."
  - "시험 단서: 도말의 분열적혈구(schistocytes) · LDH 상승 · 합토글로빈 소실 · 직접 항글로불린 음성 + 신경 증상 · 발열."
  - "왜: ADAMTS13 이 막혀 초거대 폰빌레브란트인자가 혈소판 혈전을 만든다 — 혈장교환이 항체를 빼고 효소를 채운다."
  - "쓰지 않는 약: 심한 출혈이나 출혈 위험이 큰 시술이 없을 때의 혈소판 수혈(소모가 원인), 헤파린, 면역글로불린 단독."
pitfalls:
  - contrast: "혈장교환 vs 혈소판 수혈 — 「혈소판 1만대면 수혈부터」"
    point: "TTP 의 혈소판감소는 생성 부족이 아니라 미세혈전에서의 소모다. 수혈한 혈소판은 혈전의 재료가 될 수 있어, 출혈이 없으면 예방 목적으로 주지 않는다. 다만 수혈이 악화의 원인인지는 분명하지 않다 [[isth-ttp-2025: 진료 선언 8]]. 생존을 바꾼 것은 혈장교환이다 — 도입 뒤 사망률이 85~100 % 에서 10~30 % 로 줄었다 [[harrison-22: 120장 p.925]]."
    exception: "두개내 출혈 같은 심한 출혈이 있거나 출혈 위험이 큰 시술을 앞두면 수혈을 고려한다 [[isth-ttp-2025: 진료 선언 8]]."
    covers: ["imaging-2026-0838:E"]
  - contrast: "TTP vs 파종혈관내응고 — 「분열적혈구 + 혈소판감소면 같은 병」"
    point: "파종혈관내응고도 혈소판감소 · 미세혈관병증을 보이지만 응고인자 · 피브리노겐이 소모되어 PT(흔히 aPTT)가 늘어난다. TTP · 용혈요독증후군은 PT · aPTT 가 정상이다 [[harrison-22: 120장 p.924]]."
  - contrast: "TTP vs 용혈요독증후군 — 「신기능 이상이 있으니 투석」"
    point: "용혈요독증후군은 급성 신부전이 주인공이고 흔히 소아의 혈성 설사(E. coli O157:H7) 뒤에 온다. 설사가 없는 비정형형은 보체 조절 이상이다 [[harrison-22: 120장 p.925]]. 신경 증상이 앞서고 신기능 저하가 가벼우면 TTP 쪽이다."
tables:
  - id: maha-differential
    title: "분열적혈구 + 혈소판감소 — 무엇이 가르나"
    role: comparison
    span: column
    section: "가르는 소견 — 응고 검사와 신장"
    columns: ["질환", "가르는 소견", "첫 처치"]
    rows:
      - ["TTP", "PT · aPTT 정상, 신경 증상, ADAMTS13 < 10 %", "즉시 혈장교환 [[harrison-22: 120장 p.925]]"]
      - ["용혈요독증후군", "혈성 설사 뒤 급성 신부전(소아)", "지지 치료 · 필요하면 투석"]
      - ["파종혈관내응고", "PT · aPTT 연장, 피브리노겐 감소", "원인 치료 · 성분 보충"]
    note: "PT · aPTT 정상은 TTP · 용혈요독증후군 쪽, 연장은 파종혈관내응고 쪽이다 [[harrison-22: 120장 p.924]]."
criteria:
  - id: ttp-adamts13
    name: TTP 진단의 ADAMTS13 문턱
    kind: 진단 기준
    population: "미세혈관병성 용혈 + 혈소판감소"
    statement: "ADAMTS13 활성도 < 10 % 이면 TTP 진단 [[harrison-22: 120장 p.925]]"
    exceptions: "결과를 기다리지 않고 혈장교환을 시작한다"
    source: harrison-22
    basis: current
    exams: [kmle, usmle]
diagram:
  title: "분열적혈구 + 혈소판감소 — 혈장교환을 언제 시작하나"
  nodes:
    - {id: start, kind: start, text: "새 혈소판감소 + 용혈 소견"}
    - {id: smear, kind: decision, text: "도말에 분열적혈구가 있는가?"}
    - {id: info, kind: info, text: "PT · aPTT · LDH · 합토글로빈 · DAT · ADAMTS13"}
    - {id: coag, kind: decision, text: "PT · aPTT 가 늘었는가?"}
    - {id: dic, kind: end, text: "파종혈관내응고 — 원인 치료"}
    - {id: renal, kind: decision, text: "혈성 설사 뒤 신부전이 주인가?"}
    - {id: hus, kind: end, text: "용혈요독증후군 — 지지 · 투석"}
    - {id: tpe, kind: end, text: "TTP — 즉시 혈장교환 + 스테로이드"}
    - {id: other, kind: end, text: "다른 혈소판감소 — 원인별 처치"}
  edges:
    - {from: start, to: smear}
    - {from: smear, to: coag, label: "있다"}
    - {from: smear, to: other, label: "없다"}
    - {from: smear, to: info, label: "불확실"}
    - {from: info, to: coag, label: "용혈 확인"}
    - {from: info, to: other, label: "용혈 없음"}
    - {from: coag, to: dic, label: "예"}
    - {from: coag, to: renal, label: "아니오"}
    - {from: renal, to: hus, label: "예"}
    - {from: renal, to: tpe, label: "아니오"}
diagram_notes:
  - "ADAMTS13 은 혈장교환 전에 채혈해 보내되 결과를 기다리지 않는다 [[isth-ttp-2025: 진료 선언 3]] — 재발도 확인 검사 전에 치료를 시작한다 [[harrison-22: 120장 p.925]]."
  - "혈장교환은 혈소판이 정상이 되고 용혈이 멎은 뒤 적어도 2일 더 한다 [[harrison-22: 120장 p.925]]."
checks:
  - q: "TTP 에서 혈소판 혈전이 생기는 기전은?"
    a: "ADAMTS13 이 막혀 초거대 폰빌레브란트인자 다량체가 잘리지 않고 남아 혈소판을 붙잡는다."
    d: ["응고인자가 소모되어 피브린 혈전이 생긴다", "보체가 내피를 공격해 혈소판이 엉긴다", "헤파린 의존 항체가 혈소판을 활성화한다"]
  - q: "TTP 와 파종혈관내응고를 가르는 검사는?"
    a: "PT · aPTT — TTP 는 정상, 파종혈관내응고는 연장된다."
    d: ["직접 항글로불린 검사", "망상적혈구 수", "젖산탈수소효소"]
  - q: "TTP 진단의 ADAMTS13 활성도 문턱은?"
    a: "10 % 미만"
    d: ["50 % 미만", "25 % 미만", "1 % 미만"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 120: Disorders of Platelets and Vessel Wall"
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 120장 p.924–925"
    checked_at: 2026-11-30
    checked: "본문 대조(드라이브 문서 H22_120) — p.924 혈전성 미세혈관병증 = 혈소판감소 + 분열적혈구 + 용혈(LDH · 비포합 빌리루빈 상승, 합토글로빈 감소), 파종혈관내응고는 응고병증이 앞서 PT(흔히 aPTT) 연장, TTP · HUS 는 PT · aPTT 정상, 5징 · p.925 그림 120-4 ADAMTS13 과 초거대 VWF, 혈장교환 도입으로 사망률 85~100 % → 10~30 %, ADAMTS13 < 10 % 진단, 첫 검사 목록, 혈장교환이 주 치료(혈소판 정상 · 용혈 소실 뒤 2일 이상), 글루코코르티코이드 보조, 리툭시맙 · 카플라시주맙, 재발은 확인 검사 전 치료, HUS 는 소아 혈성 설사 뒤 급성 신부전 · 비정형은 보체. 혈소판 수혈을 피하라는 서술은 이 장에 없다"
    verified: text
  - id: isth-ttp-2025
    org: "International Society on Thrombosis and Haemostasis"
    title: "2025 focused update of the 2020 ISTH guidelines for management of thrombotic thrombocytopenic purpura"
    kind: guideline
    year: 2025
    citation: "Zheng XL, Al-Housni Z, Cataland SR, et al. J Thromb Haemost 2025;23(11):3711-3732"
    url: "https://doi.org/10.1016/j.jtha.2025.06.002"
    doi: "10.1016/j.jtha.2025.06.002"
    pmid: "40533296"
    pmcid: "PMC13470878"
    checked_at: 2026-12-24
    checked: "PMC 전문 확인 — 권고 1(혈장교환에 스테로이드 추가, 강함) · 권고 2(첫 급성기 리툭시맙 추가, 조건부) · 권고 5(카플라시주맙, 조건부) · 권고 6(관해기 활성 저하에 리툭시맙 예방, 조건부) · 권고 7 · 8b(선천성 관해기 예방) · 표 3 의 진료 선언 3(의심이 크면 응급 혈장교환 + 스테로이드, 교환 전 ADAMTS13 채혈, 하루 혈장량 1.0~1.5배) · 8(출혈 없는 환자의 예방 혈소판 수혈은 피함, 인과는 불분명) · 13(관해기 추적 간격) · 고찰(카플라시주맙은 되도록 3일 안). 진료 선언은 등급을 매긴 권고가 아니다"
    verified: text
  - id: kr-ttp-2026
    org: "Korean Society of Hematology Thrombosis and Hemostasis Working Party · Korean Society on Thrombosis and Hemostasis"
    title: "Korean expert consensus on the management of thrombotic thrombocytopenic purpura"
    kind: guideline
    year: 2026
    citation: "Ahn SY, Hong J, Kim JS, et al. Korean J Intern Med 2026;41(4):572-584"
    url: "https://doi.org/10.3904/kjim.2025.361"
    doi: "10.3904/kjim.2025.361"
    pmid: "42438901"
    pmcid: "PMC13358782"
    checked_at: 2026-12-24
    checked: "PMC 전문의 면역성 TTP 치료 절(혈장교환 · 스테로이드 · 리툭시맙 · 카플라시주맙) 확인 — 카플라시주맙은 아직 국내에서 쓸 수 없다"
    verified: text
variants:
  - id: v1
    of: imaging-2026-0838
    flip: true
    changed: "도말의 분열적혈구 · 용혈 소견(LDH · 합토글로빈 · 망상적혈구)을 없애고 신경 증상을 빼며 잇몸 출혈 · 정상 혈색소로 바꿈 → 미세혈관병증이 없는 면역혈소판감소증이라 답이 혈장교환에서 「글루코코르티코이드(± 면역글로불린)」로"
    context: "단서를 바꿔 답이 바뀌는 변형 — 용혈 없는 고립 혈소판감소"
    stem: "26세 여자가 사흘 전부터 다리에 붉은 점이 생기고 오늘 잇몸에서 피가 나서 왔다. 열은 없고 의식은 명료하다. 혈압 118/74 mmHg, 맥박 82회/분, 체온 36.7 ℃ 이다. 혈색소 13.1 g/dL, 백혈구 6,800/mm³, 혈소판 8,000/mm³, 망상적혈구 1 %, 젖산탈수소효소 180 U/L, 크레아티닌 0.7 mg/dL 이다. PT · aPTT 는 정상이다. 말초혈액도말에서 적혈구 모양은 정상이고 혈소판 수가 줄었으며 큰 혈소판이 보인다. 가장 적절한 치료는?"
    choices: ["A. 혈장교환", "B. 글루코코르티코이드", "C. 헤파린 정맥 주사", "D. 혈액투석", "E. 비장절제술"]
    answer: "B"
    explanation: "분열적혈구 · 용혈 소견이 없고 혈소판만 줄어 미세혈관병성 용혈이 아니다 — TTP 의 근거가 사라졌다 [[harrison-22: 120장 p.924]]. 점막 출혈이 있는 고립 혈소판감소는 면역혈소판감소증의 첫 치료(글루코코르티코이드 ± 면역글로불린)로 간다. 원래 문항은 분열적혈구 · 용혈 · 신경 증상이 있어 혈장교환이 답이었다. 비장절제는 첫 치료가 아니다."
    kind: application
  - id: v2
    of: imaging-2026-0838
    flip: false
    changed: "나이 · 성별(45세 남자) · 증상(신경 증상 → 갑작스러운 한쪽 팔 저림과 두통) · 내원 경위를 바꾸고 분열적혈구 · 혈소판감소 · 용혈 · 정상 PT · aPTT · 음성 직접 항글로불린은 유지 → 답은 여전히 혈장교환"
    context: "겉모습만 바꾸고 답은 같은 변형 — 국소 신경 증상으로 온 남자"
    stem: "45세 남자가 오늘 아침 갑자기 오른팔이 저리고 머리가 아파 왔다. 이틀 전부터 미열과 피로가 있었고 설사는 없었다. 혈압 138/86 mmHg, 맥박 98회/분, 체온 37.8 ℃ 이다. 혈색소 9.0 g/dL, 혈소판 18,000/mm³, 망상적혈구 5 %, 젖산탈수소효소 980 U/L, 합토글로빈 측정 하한 미만, 크레아티닌 1.2 mg/dL 이다. PT · aPTT 는 정상이고 직접 항글로불린 검사는 음성이다. 말초혈액도말에 분열적혈구가 많다. 뇌 CT 에 출혈은 없다. ADAMTS13 활성도 검사를 보냈다. 가장 적절한 치료는?"
    choices: ["A. 혈소판 수혈", "B. 혈장교환", "C. 헤파린 정맥 주사", "D. 정맥 면역글로불린", "E. 조직 플라스미노겐 활성제"]
    answer: "B"
    explanation: "사람과 신경 증상의 모양이 달라도 결정 단서는 같다 — 분열적혈구 · 용혈 · 혈소판감소, 정상 PT · aPTT, 음성 직접 항글로불린. TTP 로 보고 ADAMTS13 결과 전에 혈장교환을 시작한다 [[harrison-22: 120장 p.925]]. 출혈이 없으므로 혈소판 수혈은 하지 않는다 [[isth-ttp-2025: 진료 선언 8]]."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13416571_figure1.jpg
  kind: smear
  at: 기전 — 잘리지 않은 폰빌레브란트인자가 혈소판을 붙잡는다
  shows: 말초혈액도말의 여러 분열적혈구 — 미세혈관병성 용혈을 시사
  look_for:
  - 화살표가 가리키는 투구 모양 · 조각난 적혈구
  label: '「Peripheral blood film showing numerous schistocytes (blue arrows), suggestive of microangiopathic hemolysis (Giemsa stain, ×400)」 — Atypical Hemolytic Uremic Syndrome With Hypocellular Bone Marrow: A Report of a Rare Case'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Atypical Hemolytic Uremic Syndrome With Hypocellular Bone Marrow: A Report of a Rare Case. Cureus'
  doi: 10.7759/cureus.111698
  credit: 'Atypical Hemolytic Uremic Syndrome With Hypocellular Bone Marrow: A Report of a Rare Case. Cureus. 2026 Jun 29;18(6):e111698. doi: 10.7759/cureus.111698 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13416571/
  asset: PMC-PMC13416571_Figure1
  from_question: imaging-2026-0838
---

## 판단 — 왜 혈장교환이 먼저인가
- 분열적혈구 + 혈소판감소 + 정상 PT · aPTT 는 혈전성 미세혈관병증이고, 신경 증상 · 발열이 있으면 TTP 다 [[harrison-22: 120장 p.924]].
- TTP 는 빨리 치료하지 않으면 치명적이다 — 혈장교환이 사망률을 85~100 % 에서 10~30 % 로 낮췄다 [[harrison-22: 120장 p.925]]. 그래서 ADAMTS13 결과를 기다리지 않는다.
- 혈소판이 낮은 이유는 소모라서 수혈은 답이 아니다.

## 기전 — 잘리지 않은 폰빌레브란트인자가 혈소판을 붙잡는다
내피세포는 폰빌레브란트인자를 초거대 다량체로 내보내고, 혈장 금속단백분해효소 ADAMTS13 이 이를 작게 자른다. 자가항체(또는 선천 결핍)로 ADAMTS13 이 일하지 못하면 초거대 다량체가 남아 미세혈관에서 혈소판을 붙잡아 응집시킨다 [[harrison-22: 120장 p.925]]. 혈소판은 혈전에 쓰여 줄고, 좁아진 혈관을 지나던 적혈구가 찢겨 분열적혈구가 되며, 뇌 · 신장 · 심장의 미세혈관이 막혀 신경 증상 · 신기능 저하가 온다. 응고인자는 소모되지 않아 PT · aPTT 는 정상이다 [[harrison-22: 120장 p.924]].

## 가르는 소견 — 응고 검사와 신장
- 용혈의 증거: LDH · 비포합 빌리루빈 상승, 합토글로빈 감소 [[harrison-22: 120장 p.924]]. 직접 항글로불린 음성은 자가면역 용혈이 아님을 보여 준다.
- PT · aPTT 가 늘었으면 파종혈관내응고 쪽이다(표).
- 소아의 혈성 설사 뒤 급성 신부전이 주인공이면 용혈요독증후군이다 [[harrison-22: 120장 p.925]].
- 처음 낼 검사: PT · aPTT, 혈소판을 포함한 혈구 · 도말, ADAMTS13 활성도, LDH, 빌리루빈, 합토글로빈, 직접 항글로불린 [[harrison-22: 120장 p.925]].

## 선택 — 혈장교환과 보조
1. 혈장교환을 바로 시작해 매일 혈장량의 1.0~1.5배를 바꾼다 [[isth-ttp-2025: 진료 선언 3]]. 혈소판이 정상이 되고 용혈이 멎은 뒤 적어도 2일 더 한다 [[harrison-22: 120장 p.925]].
2. 글루코코르티코이드를 혈장교환과 함께 쓴다(강한 권고) [[isth-ttp-2025: 권고 1]]. 리툭시맙을 처음부터 더하면 재발이 준다 [[harrison-22: 120장 p.925]] — 추가는 조건부 권고다 [[isth-ttp-2025: 권고 2]].
3. 카플라시주맙(폰빌레브란트인자 나노바디)은 ADAMTS13 < 10 % 이거나 임상 확률이 높을 때 사망과 치료 부담을 줄인다 [[harrison-22: 120장 p.925]]. 이것도 조건부 권고이고 [[isth-ttp-2025: 권고 5]], 국내에는 아직 들어오지 않았다 [[kr-ttp-2026: 카플라시주맙 절]].
4. 재평가: 혈소판 · LDH 추이. 30일 안 재발이 25~45 % 라 끝나도 추적한다 [[harrison-22: 120장 p.925]].
5. 관해기: ADAMTS13 활성을 처음 3개월은 매달, 첫해는 3개월마다, 그 뒤 6~12개월마다 잰다 [[isth-ttp-2025: 진료 선언 13]]. 증상이 없어도 낮게 이어지면 리툭시맙 예방을 제안한다(조건부) [[isth-ttp-2025: 권고 6]].

## 권고와 예외
- 출혈이 없으면 혈소판을 예방 목적으로 수혈하지 않는다. 심한 출혈이나 출혈 위험이 큰 시술에는 쓸 수 있다 [[isth-ttp-2025: 진료 선언 8]].
- 선천성 TTP 의 관해기 예방은 재조합 ADAMTS13 을 혈장 주입보다 강하게 권고한다 [[isth-ttp-2025: 권고 8b]]. 구할 수 없으면 지켜보기보다 혈장 주입을 제안한다(조건부) [[isth-ttp-2025: 권고 7]].
- 약물(티클로피딘 · 사이클로스포린 · 젬시타빈 등) 관련 미세혈관병증은 약을 끊거나 줄이면 대개 나아진다 [[harrison-22: 120장 p.925]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 리툭시맙 · 카플라시주맙을 언제 더하나** — 시험 기준: 의심이 크면 ADAMTS13 결과 전에 혈장교환 + 글루코코르티코이드 [[isth-ttp-2025: 진료 선언 3]] / 다른 기준: 해리슨이 옮긴 ISTH 지침은 카플라시주맙 · 리툭시맙을 ADAMTS13 진단값(대개 < 10 %)이 확인된 사람에게만 시작하라고 권한다 [[harrison-22: 120장 p.925]]. 2025 갱신판 고찰은 카플라시주맙을 되도록 일찍, 3일 안에 시작하라고 적는다 [[isth-ttp-2025: 고찰]] / 왜 다른가: 확진을 기다리는 쪽은 부작용 · 비용을, 서두르는 쪽은 늦게 쓰면 미세혈전 손상이 이미 생긴 뒤라는 점을 본다 / 시험에서는: KMLE · USMLE 모두 「결과 전 혈장교환」이 답이다. 추가 약은 그다음 결정이고, 확진을 서둘러 정한다.
