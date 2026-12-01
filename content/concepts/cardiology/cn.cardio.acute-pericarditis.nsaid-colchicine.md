---
id: cn.cardio.acute-pericarditis.nsaid-colchicine
type: concept
topic: Cardiology
date: 2026-11-30
updated: 2026-12-01
version: 2
outline: h270            # 기본틀 슬롯 「Pericardial Disease」(해리슨 22판 281장)
confidence: medium
review_status: unreviewed
note_form: 2
title: "급성 심장막염 — 눌림이 없으면 소염제 + 콜히친"
objective: "심장눌림증이 없는 급성 심장막염에서 첫 치료로 비스테로이드소염제(또는 고용량 아스피린)에 콜히친을 더하는 것을 고른다"
objective_kind: 치료
condition: 급성 심장막염(acute pericarditis) — 바이러스성 · 특발성
exams: [kmle, usmle]
roots: [cn.pharm.colchicine.microtubule-neutrophil]
summary:
  - "결론: 심장눌림증이 없는 급성 심장막염은 비스테로이드소염제(또는 고용량 아스피린)에 콜히친 3개월을 더해 외래에서 치료한다."
  - "시험 단서: 감기 1~2주 뒤 숙이면 덜한 흉막성 가슴 통증, 마찰음(friction rub), 광범위 오목 ST 올라감 + PR 내려감."
  - "왜: 염증이 통증과 재발을 만들고, 콜히친은 호중구 이동을 막아 소염제 반응을 돕고 재발을 줄인다."
  - "쓰지 않는 약: 항응고제(심장막 안 출혈 → 눌림). 스테로이드는 소염제 · 콜히친 실패 · 불내성 때만 — 재발을 늘린다."
  - "심장막천자는 눌림 증상(저혈압 · 목정맥 확장 · 기이맥 > 10 mmHg · 우심 허탈)이나 많은 삼출일 때다."
pitfalls:
  - contrast: "심장 둘레 액체가 보이면 심장막천자?"
    point: "급성 심장막염에는 소량의 삼출이 흔하다. 천자는 심장눌림증(저혈압 · 목정맥 확장 · 들숨 때 수축기압 10 mmHg 넘게 저하 · 우심방 · 우심실 허탈)이나 많은 삼출에서 한다 — 액체의 존재가 아니라 심장을 누르는가가 가른다."
    covers: ["kmle-2026-2054:B"]
  - contrast: "스테로이드가 더 강하니 먼저?"
    point: "글루코코르티코이드는 증상을 누르지만 재발 위험을 높여, 소염제 · 콜히친이 듣지 않거나 쓸 수 없을 때(또는 자가면역 원인)의 2차 치료다."
  - contrast: "광범위 ST 올라감 = 심근경색 → 항응고 · 중재술?"
    point: "심장막염의 ST 올라감은 위로 오목하고 여러 영역에 걸치며 aVR 에서만 거울 내려감이 있고, PR 내려감 · 마찰음이 동반된다. 트로포닌이 크게 오르지 않고 벽운동이 정상이면 관상동맥 치료 대상이 아니며, 항응고제는 심장막 안 출혈을 일으켜 해롭다."
tables:
  - id: pericarditis-vs-tamponade-management
    title: "급성 심장막염 — 무엇이 치료를 바꾸나"
    role: comparison
    span: column
    section: "선택 — 소염제 + 콜히친, 그다음"
    columns: ["상황", "치료", "이유"]
    rows:
      - ["눌림 없음 · 고위험 소견 없음", "소염제(또는 아스피린) + 콜히친, 외래", "대부분 며칠~4주에 낫는다"]
      - ["소염제 · 콜히친 실패 · 불내성", "글루코코르티코이드 짧게 후 감량", "증상은 누르나 재발을 늘린다"]
      - ["심장눌림증 소견", "즉시 심장막천자(초음파 유도)", "심실 충만이 막혀 박출량이 준다"]
      - ["38 ℃ 넘는 열 · 아급성 · 많은 삼출 · 면역저하", "입원", "예후 불량 예측 인자"]
    note: "용량은 해리슨 22판 281장 p.2079~2080 — 이부프로펜 600~800 mg 하루 3번 1~2주 후 감량, 콜히친 0.5~0.6 mg 하루 1번(70 kg 미만) · 2번(70 kg 초과) 3개월."
diagram:
  title: "급성 심장막염 — 첫 치료 고르기"
  nodes:
    - {id: start, kind: start, text: "흉막성 통증 · 마찰음 · 광범위 ST↑ · PR↓"}
    - {id: mi, kind: decision, text: "트로포닌 크게 상승 · 국소 벽운동 이상?"}
    - {id: acs, kind: alert, text: "심근경색 · 심근염 평가 먼저"}
    - {id: echo, kind: info, text: "심장초음파 · 들숨 때 혈압 변화 확인"}
    - {id: tamp, kind: decision, text: "심장눌림증 소견이 있는가?"}
    - {id: tap, kind: alert, text: "즉시 심장막천자"}
    - {id: risk, kind: decision, text: "고위험 소견이 있는가?"}
    - {id: admit, kind: end, text: "입원 — 원인 평가 · 소염제 + 콜히친"}
    - {id: nsaid, kind: end, text: "외래 — 소염제 + 콜히친 3개월"}
  edges:
    - {from: start, to: mi}
    - {from: mi, to: acs, label: "있음"}
    - {from: mi, to: echo, label: "없음"}
    - {from: echo, to: tamp}
    - {from: tamp, to: tap, label: "있음"}
    - {from: tamp, to: risk, label: "없음"}
    - {from: risk, to: admit, label: "있음"}
    - {from: risk, to: nsaid, label: "없음"}
diagram_notes:
  - "심장눌림증: 저혈압 · 목정맥 확장 · 들숨 때 수축기압 10 mmHg 넘게 저하 · 우심방 · 우심실 허탈."
  - "고위험: 38 ℃ 넘는 열 · 아급성 시작 · 많은 삼출 · 면역저하 · 결핵 · 종양 · 세균 의심."
  - "항응고제는 쓰지 않는다. 스테로이드는 소염제 · 콜히친 실패 · 불내성 때 짧게."
checks:
  - q: "급성 특발성 심장막염의 첫 치료 조합과 콜히친을 쓰는 기간은?"
    a: "비스테로이드소염제(또는 고용량 아스피린) + 콜히친, 콜히친은 3개월."
    d: ["프레드니솔론 + 콜히친, 콜히친은 2주", "비스테로이드소염제 단독, 2주", "아스피린 + 헤파린, 1개월"]
  - q: "심장막 둘레에 소량의 액체가 있지만 들숨 때 수축기압 저하가 6 mmHg 이고 우심 허탈이 없다. 심장막천자를 하는가?"
    a: "하지 않는다 — 눌림 소견이 없는 소량 삼출이다."
    d: ["한다 — 액체가 있으면 원인 확인을 위해 뺀다", "한다 — 재발을 막기 위해 미리 뺀다", "하지 않고 항응고제를 시작한다"]
  - q: "급성 심장막염에서 글루코코르티코이드를 처음부터 쓰지 않는 이유는?"
    a: "재발 위험을 높이기 때문이다."
    d: ["심장막 안 출혈을 일으키기 때문이다", "위장관 부작용이 소염제보다 많기 때문이다", "콜히친과 함께 쓸 수 없기 때문이다"]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 281: Pericardial Disease"
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 281장 p.2078–2084"
    checked_at: 2026-11-30
    checked: "본문 대조(드라이브 문서 H22_281) — p.2078 급성 심장막염 네 진단 특징; p.2079 숙이면 덜한 흉막성 통증, 마찰음 약 85 %, 1기 광범위 오목 ST 올라감 · aVR 거울 내려감 · PR 내려감, 심근경색은 위로 볼록 · 거울 변화가 뚜렷, 생표지자 상승은 경미; 치료 — 아스피린 2~4 g/d 또는 이부프로펜 600~800 mg 하루 3번 + 위 보호; p.2080 1~2주 후 감량, 콜히친 0.5~0.6 mg 하루 1번(<70 kg) · 2번(>70 kg) 3개월, 소염제 반응을 돕고 재발을 줄임, 호중구 이동 방해, 간 · 신장 기능 장애에 금기, 글루코코르티코이드는 소염제 · 콜히친 실패 · 불내성 때 2~4일 후 감량(재발 증가), 항응고제는 심장막 출혈 · 눌림 위험으로 피함, 대부분 외래 치료, 입원 기준(38 ℃ 초과 열 · 아급성 · 많은 삼출 · 면역저하 · 눌림 · 특정 원인 의심); p.2081 심장눌림증 Beck 세 징후 · 기이맥(들숨 때 수축기압 10 mmHg 초과 저하); p.2082 우심실 자유벽 · 우심방 허탈, 눌림 소견이 나타나면 즉시 심장막천자, 큰 삼출은 천자 또는 연속 초음파 관찰, 바이러스성 · 특발성은 젊은 남성에 흔하고 바이러스 질환 10~12일 뒤, CRP · 백혈구 상승 흔함, 재발 약 1/4"
    verified: text
variants:
  - id: v1
    of: kmle-2026-2054
    flip: true
    changed: "들숨 때 혈압 저하 6 mmHg · 허탈 없음 → 저혈압 · 목정맥 확장 · 들숨 때 18 mmHg 저하 · 우심실 확장기 허탈 ⇒ 정답이 소염제 + 콜히친에서 심장막천자로"
    context: "같은 바이러스 뒤 심장막염, 삼출이 심장을 누르는 경우"
    stem: "31세 남자가 열흘 전부터 가슴 한가운데가 찌르듯 아프다가 오늘 숨이 차고 어지러워 응급실에 왔다. 2주 전 감기를 앓았다. 혈압 84/62 mmHg, 맥박 124회/분, 호흡 26회/분, 체온 37.6 ℃. 목정맥이 확장되어 있고 심음이 멀게 들린다. 들숨 때 수축기 혈압이 18 mmHg 떨어진다. 심전도는 동빈맥, 낮은 QRS 전압과 QRS 크기가 박동마다 바뀐다. 심장초음파에서 심장 둘레에 많은 액체가 있고 확장기에 우심실 자유벽이 안쪽으로 꺼진다. 가장 적절한 처치는?"
    choices: ["A. 이부프로펜·콜히친", "B. 심장막천자", "C. 프레드니솔론·콜히친", "D. 헤파린·아스피린", "E. 관상동맥중재술"]
    answer: "B"
    explanation: "저혈압 · 목정맥 확장 · 먼 심음(Beck 세 징후), 10 mmHg 넘는 기이맥, 전기 교대, 우심실 확장기 허탈은 심장눌림증이다. 심실 충만이 막혀 박출량이 떨어진 상태라 소염 치료를 기다릴 수 없고 즉시 심장막천자로 액체를 뺀다. 원 문항은 액체가 소량이고 허탈 · 기이맥이 없어 소염제 + 콜히친이 답이었다 — 답을 바꾼 것은 「눌림 소견」이다."
    kind: application
  - id: v2
    of: kmle-2026-2054
    flip: false
    changed: "나이 · 성별 · 앞선 감염(장염) · 통증 묘사 · 검사 제시 순서를 바꾸고, 숙이면 덜한 통증 · 마찰음 · 광범위 ST↑ · PR↓ · 눌림 없음은 남김 ⇒ 답은 그대로 소염제 + 콜히친"
    context: "겉모습만 다른 급성 심장막염 — 장염 뒤 젊은 여성"
    stem: "24세 여자가 사흘 전부터 가슴 왼쪽이 날카롭게 아프고 왼쪽 어깨 위로 뻗친다며 왔다. 2주 전 설사와 미열을 앓다 나았다. 통증은 기침하거나 누우면 심해지고 앉아서 앞으로 숙이면 덜하다. 혈압 116/72 mmHg, 맥박 92회/분, 호흡 18회/분, 체온 37.5 ℃. 숨을 내쉰 채 앞으로 숙인 자세에서 긁는 소리가 들린다. 목정맥은 확장되지 않았다. 심장초음파에서 벽운동은 정상이고 심장 둘레 액체는 없다. 심전도에서 I · II · aVF · V2~V6 에 오목한 ST 올라감과 PR 내려감이 있고, 고감도 트로포닌 I 는 정상, CRP 는 3.1 mg/dL 이다. 가장 적절한 치료는?"
    choices: ["A. 아스피린·콜히친", "B. 심장막천자", "C. 헤파린·클로피도그렐", "D. 프레드니솔론 단독", "E. 관상동맥중재술"]
    answer: "A"
    explanation: "앞선 감염 · 나이 · 성별 · 통증 묘사가 달라도 숙이면 덜한 흉막성 통증, 마찰음, 광범위 오목 ST 올라감과 PR 내려감, 정상 트로포닌 · 벽운동이 급성 심장막염을 가리키고 눌림 소견이 없다. 고용량 아스피린(또는 다른 비스테로이드소염제)에 콜히친을 더한다. 스테로이드는 재발을 늘려 2차이고, 항응고 · 중재술은 관상동맥 질환 치료이며 심장막 출혈 위험이 있다."
    kind: application
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13797562_figure1.png
  kind: ecg
  at: 기전 — 심장막 염증이 통증 · 소리 · 심전도를 만든다
  shows: 급성 심장막염의 12유도 심전도 — 광범위한 오목 ST 올라감과 PR 내려감, aVR 의 반대 방향 PR 올라감 · ST 내려감
  look_for:
  - II · aVF · V5~V6 의 오목한 ST 올라감
  - 같은 유도의 PR 내려감
  - aVR 의 PR 올라감 · ST 내려감
  label: '「ECG on initial presentation showing widespread concave ST segment elevation and PR depression in precordial (V5–V6) and limb leads (II and aVF) along with reciprocal PR elevation and ST depression in aVR.」 — Acute Pericarditis and Tamponade from Low Intensity Hypomethylation Therapy with Azacitidine in Acute Myeloid Leukemia: A Case Report and Comprehensive Literature Review'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'Acute Pericarditis and Tamponade from Low Intensity Hypomethylation Therapy with Azacitidine in Acute Myeloid Leukemia: A Case Report and Comprehensive Literature Review. Reports - Clinical Practice and Surgical Cases'
  doi: 10.3390/reports9040371
  credit: 'Acute Pericarditis and Tamponade from Low Intensity Hypomethylation Therapy with Azacitidine in Acute Myeloid Leukemia: A Case Report and Comprehensive Literature Review. Reports (MDPI). 2026 Oct 27;9(4):371. doi: 10.3390/reports9040371 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13797562/
  asset: PMC-PMC13797562_Figure1
  privacy_check: 심전도 기록지만 보이고 얼굴 · 문신 · 이름 · 병원 표지 · 기록번호 없음(붉은 화살표는 저자 주석)
---

## 판단 — 왜 소염제 + 콜히친이 먼저인가
- **진단은 네 특징으로 선다** — 숙이면 덜한 흉막성 통증, 마찰음, 광범위 오목 ST 올라감 · PR 내려감, 심장막 삼출 [[harrison-22: 281장 p.2078–2079]].
- **심근경색과는 ST 모양과 생표지자로 가른다** — 심장막염의 ST 는 위로 오목하고 aVR 에만 거울 내려감이 있으며, 생표지자가 올라도 ST 범위에 비해 경미하다 [[harrison-22: 281장 p.2079]].
- **치료를 바꾸는 것은 심장을 누르는가다** — 눌림 소견이 나타나면 즉시 심장막천자, 없으면 소염 치료다 [[harrison-22: 281장 p.2082]].
- **눌림이 없으면 소염제(또는 아스피린 2~4 g/d)에 콜히친 3개월을 더한다** — 콜히친은 소염제 반응을 돕고 재발을 줄인다 [[harrison-22: 281장 p.2079–2080]].

## 기전 — 심장막 염증이 통증 · 소리 · 심전도를 만든다
바이러스성 · 특발성 심장막염은 젊은 남성에 흔하고, 흔히 바이러스 질환 10~12일 뒤 열과 가슴 통증이 거의 함께 시작한다 [[harrison-22: 281장 p.2082]]. 염증이 생긴 두 겹의 심장막이 스치며 마찰음을 내고, 옆 흉막의 염증이 들숨 · 기침 때 심해지는 날카로운 통증을 만든다 [[harrison-22: 281장 p.2079]]. 심외막 아래 심근의 표면 손상이 광범위 ST 올라감을, 심방 손상 전류가 PR 내려감을 만든다 [[harrison-22: 281장 p.2079 · 그림 281-1]]. 염증의 주인공은 호중구이고, 콜히친은 호중구에 모여 이동을 방해한다(→ 기초 뿌리 「콜히친」) [[harrison-22: 281장 p.2080]].

## 선택 — 소염제 + 콜히친, 그다음
- 이부프로펜 600~800 mg 하루 3번(또는 인도메타신 · 아스피린)을 위 보호제와 함께 1~2주 쓰고 몇 주에 걸쳐 줄인다 [[harrison-22: 281장 p.2079–2080]].
- 콜히친은 간 · 신장 기능 장애에 금기이고, 설사 등 위장관 부작용이 있다 [[harrison-22: 281장 p.2080]].
- 글루코코르티코이드는 소염제 · 콜히친이 실패했거나 견디지 못할 때 쓰고, 재발을 늘리므로 전량은 2~4일만 쓴 뒤 줄인다 [[harrison-22: 281장 p.2080]].
- 항응고제는 심장막 안 출혈과 눌림을 일으킬 수 있어 피한다 [[harrison-22: 281장 p.2080]].
- 재평가: 바이러스성 · 특발성은 며칠~4주에 낫고, 가장 흔한 합병증은 재발(약 1/4)이다 [[harrison-22: 281장 p.2082]].

## 권고와 예외
- 대부분 외래에서 치료한다. 38 ℃ 넘는 열 · 아급성 시작 · 많은 삼출 · 면역저하 · 눌림 소견, 또는 결핵 · 종양 · 세균 원인이 의심되면 입원한다 [[harrison-22: 281장 p.2080]].
- 심장눌림증은 저혈압 · 약한 심음 · 목정맥 확장(Beck 세 징후)과 들숨 때 수축기압이 10 mmHg 넘게 떨어지는 기이맥(pulsus paradoxus)으로 의심하고, 초음파에서 우심방 · 우심실 자유벽 허탈로 확인한다 [[harrison-22: 281장 p.2081–2082]].
- 큰 삼출은 눌림이 없어도 천자하거나 연속 초음파 · 압력 감시로 지켜본다 [[harrison-22: 281장 p.2082]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 281장 p.2078~2082)
