---
id: cn.neph.renal-artery-stenosis.diagnosis-clues
type: concept
topic: Nephrology
see_also: [Cardiology]
date: 2026-11-21
updated: 2026-11-21
version: 1
outline: h317           # 기본틀 슬롯(content/outline/subjects.yaml) — 22판은 289장 Renovascular Disease 에서 다룬다
confidence: medium
roots: [cn.physio.glomerular-hemodynamics.ace-inhibitor-bilateral-ras]
review_status: unreviewed
note_form: 2            # 판형 2(2026-09-25)
title: "신동맥 협착 — ACE 억제제 뒤 크레아티닌 상승이 단서"
objective: "저항성 고혈압 환자에서 임상 단서로 신동맥 협착을 의심해 다른 신기능 악화 원인과 가른다"
objective_kind: 진단
condition: 신동맥 협착(renal artery stenosis) · 신혈관성 고혈압(renovascular hypertension)
exams: [kmle, usmle]
summary:
  - "결론: 죽상경화 위험 노인의 저항성 고혈압 + RAS 차단 뒤 크레아티닌 상승 + 비대칭 신장 = 신동맥 협착."
  - "시험 단서: 복부 잡음(abdominal bruit), 설명 안 되는 갑작스런 폐부종(flash pulmonary edema), 깨끗한 소변."
  - "왜: 협착 뒤 사구체 여과압은 앤지오텐신 II 의 원심성 세동맥 수축에 기댄다 — RAS 를 막으면 여과가 무너진다."
  - "폐부종·RAS 차단 뒤 급격한 악화는 양쪽(또는 단일 기능 콩팥) 협착 — 나트륨을 버려 줄 정상 콩팥이 없다."
  - "젊은 여성의 갑작스런 고혈압은 섬유근이형성(FMD) — 원위부 염주 모양, 혈관성형술로 완치될 수 있다."
pitfalls:
  - contrast: "콜레스테롤 색전 vs 신동맥 협착 — 죽상경화 노인의 신기능 악화"
    point: "콜레스테롤 색전은 혈관조영·혈관 수술·헤파린·혈전용해 같은 계기 1~14일 뒤에 오고, 그물울혈반·발가락 괴저, 일시적 호산구 증가(60~80 %), 저보체혈증(15 %)이 따른다. 계기 없이 RAS 차단제 추가와 맞물린 크레아티닌 상승은 협착 쪽이다."
    exception: "두 질환은 같은 혈관에서 온다 — 신동맥 협착 환자가 혈관조영·스텐트 뒤 색전을 일으킬 수 있다."
    cites: ["harrison-22: 289장 p.2152"]
    covers: ["kmle-2026-1456:A"]
  - contrast: "급성 간질신염 — 새 약을 시작한 뒤 크레아티닌이 오르면?"
    point: "간질신염은 약에 대한 면역 반응이라 발진·발열·호산구 증가·백혈구뇨가 함께 온다. ACE 억제제 뒤 크레아티닌 상승은 여과압이 떨어지는 혈역학 변화라 소변 침사가 깨끗하다."
    covers: ["kmle-2026-1456:B"]
  - contrast: "급속진행 사구체신염 vs 대혈관 협착"
    point: "사구체 질환은 혈뇨·적혈구 원주·단백뇨로 소변에 흔적을 남긴다. 대혈관 협착은 사구체 자체가 다치지 않아 소변 침사가 대개 깨끗하다."
    covers: ["kmle-2026-1456:C"]
  - contrast: "신정맥 혈전증 vs 신동맥 협착 — 둘 다 「콩팥 혈관」"
    point: "신정맥 혈전증은 옆구리 통증·압통·혈뇨·단백뇨와 급격한 신기능 저하로 오고, 신증후군(특히 막성 신병증)·응고 항진이 바탕이다. 저항성 고혈압·폐부종·RAS 차단 뒤 악화는 동맥 쪽 그림이다."
    cites: ["harrison-22: 329장 p.2447"]
    covers: ["kmle-2026-1456:E"]
  - contrast: "레닌이 정상이면 신혈관성 고혈압이 아니다?"
    point: "레닌–앤지오텐신 활성은 초기에 일시적이고 시점·약물·나트륨 섭취에 따라 달라 진단·치료 반응을 믿을 만하게 예측하지 못한다. 혈관 영상으로 본다."
    cites: ["harrison-22: 289장 p.2150"]
tables:
  - id: clues
    section: "판단 — 어떤 단서가 신동맥 협착을 가리키나"
    title: "신동맥 협착 의심 단서"
    role: criteria
    span: column
    columns: ["단서", "왜 생기나", "근거"]
    rows:
      - ["노인의 저항성·갑자기 악화된 고혈압", "관류압 저하 → 레닌–앤지오텐신 활성 · 나트륨 배설 감소 · 교감신경 활성", "[[harrison-22: 288장 p.2138]] · [[harrison-22: 289장 p.2150]]"]
      - ["복부(신동맥) 잡음 · 경동맥·대퇴동맥 잡음", "협착부 난류, 다른 혈관의 죽상경화", "[[harrison-22: 288장 p.2139]]"]
      - ["RAS 차단 뒤 크레아티닌 상승(GFR 감소)", "여과압이 원심성 세동맥 수축에 의존", "[[harrison-22: 289장 p.2151–2152]]"]
      - ["설명 안 되는 반복 심부전 · 갑작스런 폐부종", "양쪽 협착 → 나트륨·물 저류(박출률으로 설명 안 됨)", "[[harrison-22: 289장 p.2152]] · [[?hirsch-2006]]"]
      - ["한쪽 콩팥 위축 · 크기 차이", "협착 쪽 만성 허혈", "[[?hirsch-2006]]"]
      - ["관상동맥·말초동맥 질환 동반", "ARAS 유병률 — 관상동맥질환 18~23 %, 대동맥·하지 질환 30 % 넘음", "[[harrison-22: 289장 p.2150]]"]
  - id: types
    section: "가르는 소견 — 죽상경화 vs 섬유근이형성"
    title: "원인 두 가지"
    role: comparison
    span: column
    columns: ["항목", "죽상경화성(ARAS)", "섬유근이형성(FMD)"]
    rows:
      - ["비율", "약 90 %", "약 10 %"]
      - ["환자", "노인, 흡연·당뇨·관상동맥질환", "15~50세, 주로 여성"]
      - ["병변", "신동맥 입구 근처의 국한 병변(대동맥 판의 연장)", "원위부의 넓은 불규칙 톱니(염주) 모양"]
      - ["양쪽", "대개 한쪽", "양쪽이 더 흔하다"]
      - ["치료 쪽", "약물 치료가 기본", "혈관성형술로 완치·호전"]
    note: "harrison-22: 288장 p.2138–2139 · 289장 p.2150–2151"
  - id: tests
    section: "검사 선택 — 비침습 영상에서 혈관조영까지"
    title: "신혈관 영상 — 무엇을 보고 어디서 약한가"
    role: tests
    span: column
    columns: ["검사", "보는 것", "한계"]
    rows:
      - ["이중 도플러 초음파", "최고 수축기 속도 >200 cm/s ≈ 내경 60 % 넘는 협착", "검사자 의존, FMD·부신동맥에 약함"]
      - ["CT 혈관조영", "신동맥·주변 대동맥, 부신동맥·원위부까지", "조영제 신독성"]
      - ["자기공명 혈관조영", "신독성 없이 좋은 영상", "GFR <30 이면 가돌리늄 피함, 스텐트 못 봄"]
      - ["캡토프릴 신장스캔", "완전히 정상이면 신혈관성 고혈압 배제", "진행한 죽상경화·크레아티닌 >2.0 mg/dL 에서 제한"]
      - ["동맥 혈관조영(DSA)", "표준 — 위치·정도, 중재와 함께", "색전·박리·조영제 위험"]
      - ["혈장 레닌 · 신정맥 레닌", "—", "일시적·약물 영향, 위양성·위음성 많아 거의 안 씀"]
    note: "harrison-22: 289장 p.2150–2151(Table 289-1) · 288장 p.2139"
criteria:
  - id: ras-revasc
    name: 재관류를 고려하는 상황(해리슨 Table 289-2)
    kind: 치료 기준
    population: "약물 치료 중인 신동맥 협착"
    statement: "고혈압 치료 중 진행하는 GFR 감소 · 최적 약물에도 혈압 조절 실패 · 혈압을 낮출 때 급격하거나 반복되는 GFR 감소 · ACE 억제제·ARB 중 GFR 감소 · 좌심실 기능으로 설명되지 않는 반복 심부전"
    exceptions: "혈압 조절·신기능 안정, 진행 없는 협착, 고령·짧은 기대여명, 큰 동반 질환, 색전 위험, 단백뇨성 실질 질환이 있으면 약물 치료와 추적"
    source: harrison-22
    locator: "289장 p.2152 Table 289-2"
    basis: current
    exams: [kmle, usmle]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 288장 Hypertension p.2138–2139 · 289장 Renovascular Disease p.2150–2153 · 329장 Thrombotic Renovascular Disorders p.2447"
    checked_at: 2026-11-21
    checked: "본문 대조(PC, 드라이브 22판 PDF) — 288장 p.2138 Table 288-3 신혈관 질환(약 90 % 죽상경화 한쪽 >70 % 협착, 약 10 % FMD, 노인의 급속 악화·저항성 고혈압 = 죽상경화, 이른·갑작스런 고혈압 = FMD, 복부 잡음, 영상 선별 · DSA 확진); p.2139 죽상경화는 입구 근처 국한 병변, FMD 는 원위부 톱니 모양·양쪽이 더 흔함·혈관성형술로 완치, 신정맥 레닌 채취는 거의 안 함, 죽상경화는 RCT 에서 재관류 이익 없음 → RAS 차단 포함 약물 치료; 289장 p.2150 ARAS 유병률(65세 넘는 지역 표본 6.8 %, 관상동맥 18–23 %, 말초 >30 %), 70–80 % 넘는 협착에서 레닌–앤지오텐신·나트륨 저류·교감 활성, 레닌은 일시적이라 예측 못 함, 도플러 >200 cm/s ≈ >60 % 협착, CT·MRA(가돌리늄)·캡토프릴 신장스캔 음성 예측; p.2151 Table 289-1 영상별 장단점, 약물 치료(RAS 차단·목표 혈압·금연·스타틴·아스피린), 중등도 협착 RCT 에서 재관류 추가 이익 없음, 스텐트 뒤 신기능 회복 약 25 %; p.2152 Table 289-2 재관류 고려 인자(ACE 억제제·ARB 중 GFR 감소, 설명 안 되는 반복 심부전), 콜레스테롤 색전(계기 1–14일 뒤, 그물울혈반·발가락 괴저, 호산구 60–80 %, 저보체 15 %, 항응고 중단); 329장 p.2447 신정맥 혈전증(옆구리 통증·혈뇨·단백뇨, 막성 신병증, 왼쪽이 흔하고 2/3 양쪽). 「크레아티닌 30 %」 숫자·「flash pulmonary edema」라는 말·신장 크기 차이 1.5 cm 는 22판 이 장들에 없다"
    verified: text
  - id: hirsch-2006
    org: "ACC/AHA"
    title: "ACC/AHA 2005 Practice Guidelines for the management of patients with peripheral arterial disease (lower extremity, renal, mesenteric, and abdominal aortic)"
    kind: guideline
    year: 2006
    citation: "Hirsch AT, Haskal ZJ, Hertzer NR, et al. Circulation 2006;113(11):e463–e654"
    doi: "10.1161/CIRCULATIONAHA.106.174526"
    pmid: "16549646"
    checked_at: 2026-11-21
    checked: "서지만 — PubMed 메타데이터로 PMID·DOI·쪽 확인(초록 없음). 신동맥 협착 선별 임상 단서(설명 안 되는 폐부종·콩팥 위축·크기 차이 등) 서술은 기억에 기댄 것이라 본문 대조가 필요하다"
    verified: citation
  - id: whelton-2017
    org: "ACC/AHA 외 9개 학회"
    title: "2017 ACC/AHA/AAPA/ABC/ACPM/AGS/APhA/ASH/ASPC/NMA/PCNA Guideline for the Prevention, Detection, Evaluation, and Management of High Blood Pressure in Adults"
    kind: guideline
    year: 2018
    citation: "Whelton PK, Carey RM, Aronow WS, et al. Hypertension 2018;71(6):e13–e115"
    doi: "10.1161/HYP.0000000000000065"
    pmid: "29133356"
    checked_at: 2026-11-21
    checked: "서지만 — PubMed 메타데이터로 확인(초록 없음). 문항 해설이 근거로 든 지침이다. 이차성 고혈압 단서표·크레아티닌 상승 문턱은 본문 대조하지 못했다"
    verified: citation
  - id: bhalla-2022
    org: "American Heart Association (scientific statement)"
    title: "Revascularization for Renovascular Disease: A Scientific Statement From the American Heart Association"
    kind: guideline
    year: 2022
    citation: "Bhalla V, Textor SC, Beckman JA, et al. Hypertension 2022;79(8):e128–e143"
    doi: "10.1161/HYP.0000000000000217"
    pmid: "35708012"
    url: "https://doi.org/10.1161/HYP.0000000000000217"
    checked_at: 2026-11-21
    checked: "PubMed 초록과 대조 — 여러 RCT 가 죽상경화성 협착에서 재관류가 약물보다 낫다는 것을 보이지 못해 진단·재관류가 줄었으나, 이 성명은 이익을 볼 수 있는 선택 집단과 의뢰 시점을 정리한다. 집단의 구체 목록은 본문 미대조"
    verified: abstract
diagram:
  title: "저항성 고혈압 + 신기능 악화 — 신동맥 협착 가려내기"
  nodes:
    - {id: start, kind: start, text: "노인 저항성 고혈압 · 크레아티닌 상승"}
    - {id: sed, kind: decision, text: "소변에 단백·적혈구 원주가 있나?"}
    - {id: gn, kind: alert, text: "사구체·실질 질환 쪽 — 사구체신염 등"}
    - {id: trig, kind: decision, text: "최근 혈관 시술·항응고 뒤인가?"}
    - {id: emb, kind: alert, text: "콜레스테롤 색전 — 그물울혈반 · 호산구"}
    - {id: clue, kind: decision, text: "RAS 차단 뒤 상승 · 복부 잡음?"}
    - {id: img, kind: info, text: "도플러 초음파 · CT 혈관조영으로 확인"}
    - {id: other, kind: alert, text: "다른 원인 — 본태성 · 다른 이차성 고혈압"}
    - {id: bilat, kind: decision, text: "갑작스런 폐부종 · 급격한 악화?"}
    - {id: both, kind: end, text: "양쪽(또는 단일 콩팥) 신동맥 협착"}
    - {id: uni, kind: end, text: "한쪽 신동맥 협착"}
  edges:
    - {from: start, to: sed}
    - {from: sed, to: gn, label: "있음"}
    - {from: sed, to: trig, label: "깨끗함"}
    - {from: trig, to: emb, label: "예"}
    - {from: trig, to: clue, label: "아니오"}
    - {from: clue, to: bilat, label: "예"}
    - {from: clue, to: img, label: "불명"}
    - {from: img, to: bilat, label: "협착 있음"}
    - {from: img, to: other, label: "협착 없음"}
    - {from: bilat, to: both, label: "예"}
    - {from: bilat, to: uni, label: "아니오"}
diagram_notes:
  - "젊은(15~50세) 여성의 이르거나 갑작스런 고혈압은 섬유근이형성(FMD)을 먼저 생각한다 — 원위부 톱니 모양, 양쪽이 더 흔하고 혈관성형술로 완치될 수 있다."
  - "콜레스테롤 색전은 계기 1~14일 뒤 수 주에 걸쳐 진행할 수 있다 — 시술력이 있으면 호산구·보체·피부를 본다."
  - "레닌 활성은 일시적이고 약물·나트륨에 흔들려 진단에 쓰지 않는다 — 혈관 영상으로 본다."
  - "캡토프릴 신장스캔은 크레아티닌 >2.0 mg/dL 이나 진행한 죽상경화에서 신뢰도가 떨어진다. 자기공명 혈관조영의 가돌리늄은 GFR <30 에서 피한다."
  - "한쪽 협착이면 반대쪽 콩팥이 압력 나트륨 배설로 보상해 폐부종이 드물다 — 폐부종은 양쪽(단일 기능 콩팥) 쪽을 가리킨다."
checks:
  - q: "신동맥 협착 환자에서 ACE 억제제 뒤 크레아티닌이 오르는 이유는?"
    a: "협착 뒤 낮아진 관류압에서 사구체 여과압은 앤지오텐신 II 의 원심성 세동맥 수축이 지탱한다. ACE 억제제가 이를 풀면 여과압이 떨어진다."
  - q: "박출률이 보존된 환자의 반복되는 갑작스런 폐부종이 양쪽 신동맥 협착을 가리키는 이유는?"
    a: "한쪽 협착이면 정상 쪽 콩팥이 나트륨을 버려 용적을 보상한다. 양쪽(또는 단일 기능 콩팥) 협착은 버릴 콩팥이 없어 나트륨·물이 쌓인다."
  - q: "죽상경화성 신동맥 협착과 섬유근이형성을 가르는 소견 세 가지는?"
    a: "나이·성별(노인·위험인자 vs 15~50세 여성), 병변 위치(입구 근처 국한 vs 원위부 톱니 모양), 치료 반응(약물 기본 vs 혈관성형술로 완치)."
figures_none: 이 목표는 병력·검사 수치 조합으로 진단하는 문제 — 문항에 혈관조영 영상이 없고 영상 소견이 시험 단서가 아니다
---

## 판단 — 어떤 단서가 신동맥 협착을 가리키나
- **신동맥 협착(renal artery stenosis)** 은 흔하고 대개 천천히 진행하며 혈역학 영향이 작은 경우가 많다 — 그래서 **임상 단서가 모일 때** 의심한다 [[harrison-22: 289장 p.2150]].
- 가장 흔한 그림은 흡연·관상동맥질환이 있는 노인의 **저항성 또는 갑자기 악화된 고혈압** + 복부 잡음이다 [[harrison-22: 288장 p.2138–2139]].
- **안지오텐신전환효소억제제(ACE 억제제)·ARB 뒤 크레아티닌 상승**과 한쪽 콩팥 위축은 협착 쪽으로 기울게 하는 강한 단서다 [[harrison-22: 289장 p.2152]].
- 박출률로 설명되지 않는 반복 심부전·갑작스런 폐부종은 양쪽(또는 단일 기능 콩팥) 협착을 가리킨다 [[harrison-22: 289장 p.2152]].
- 소변 침사가 깨끗하고 시술 같은 계기가 없다는 **음성 소견**이 사구체신염·간질신염·콜레스테롤 색전을 밀어낸다.

## 기전 — 관류압 저하에서 고혈압·신기능 악화로
내경을 70~80 % 넘게 막는 협착은 콩팥 관류압을 낮춰 레닌–앤지오텐신계를 켜고, 나트륨 배설을 줄이며, 교감신경을 활성화한다. 그 결과 초기에는 앤지오텐신에 의존하는 고혈압, 크게 흔들리는 혈압, 일주기 리듬 소실, 좌심실 비대·신섬유화 같은 표적 장기 손상이 빨라진다 [[harrison-22: 289장 p.2150]].
- 낮아진 관류압에서도 여과가 유지되는 것은 앤지오텐신 II 가 **원심성 세동맥**을 조여 사구체 압력을 받쳐 주기 때문이다. RAS 를 막으면 이 받침이 빠져 GFR 이 떨어진다 — 캡토프릴 신장스캔이 좌우 차이를 키워 보여 주는 것도 같은 원리다 [[harrison-22: 289장 p.2151]].
- 한쪽 협착이면 반대쪽 콩팥이 압력 나트륨 배설로 용적을 덜어 준다. 양쪽이면 덜어 줄 콩팥이 없어 나트륨·물이 쌓이고 폐부종으로 드러난다.
- 오래된 협착은 협착 쪽 콩팥을 위축시키고(허혈성 신병증), 고혈압이 반대쪽까지 다치게 해 전체 GFR 이 떨어진다 [[harrison-22: 289장 p.2150]].

## 가르는 소견 — 죽상경화 vs 섬유근이형성
원인의 약 90 % 는 죽상경화(ARAS), 약 10 % 는 섬유근이형성(fibromuscular dysplasia, FMD)이다 [[harrison-22: 288장 p.2138]]. 나이와 병변 위치가 둘을 가르고, 이 구분이 치료를 가른다 — FMD 는 혈관성형술로 완치될 수 있어 신혈관성 고혈압 평가의 가장 중요한 목표가 FMD 를 찾아내는 것이라고 해리슨은 적는다 [[harrison-22: 288장 p.2139]].
- 정상 레닌이 신혈관성 고혈압을 배제하지 않는다 — 레닌 활성은 일시적이고 시점·약물·나트륨에 흔들린다 [[harrison-22: 289장 p.2150]].

## 검사 선택 — 비침습 영상에서 혈관조영까지
선별은 혈관 영상이다. 도플러 초음파는 싸고 추적에 알맞지만 검사자에 따라 다르고, CT 혈관조영은 부신동맥·원위부까지 잘 보이지만 조영제 부담이 있다. 확진의 표준은 동맥 혈관조영이며 보통 중재와 함께 한다 [[harrison-22: 289장 p.2150–2151]].
- 캡토프릴 신장스캔이 **완전히 정상**이면 음성 예측도가 높다. 비정상이라고 협착이 확정되지는 않는다.

## 권고와 예외
- 죽상경화성 협착은 혈압이 조절되고 신기능이 안정되면 약물 치료와 추적 — RAS 차단, 목표 혈압, 금연, 스타틴, 아스피린 [[harrison-22: 289장 p.2151]].
- 재관류를 고려하는 상황은 기준 표 — 약물 실패, 진행하는 GFR 감소, RAS 차단 중 GFR 감소, 설명 안 되는 반복 심부전 [[harrison-22: 289장 p.2152]].
- 스텐트로 혈류를 되살려도 신기능 회복은 약 25 % 뿐이고, 색전이 생기면 막으려던 고혈압·신부전을 오히려 앞당긴다 [[harrison-22: 289장 p.2151]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 새 근거 · 죽상경화성 협착에 스텐트를 먼저 하나** — 시험 기준: 중등도 협착 RCT 들이 혈압·신기능에서 재관류의 추가 이익을 보이지 못해 약물 치료가 기본 [[harrison-22: 289장 p.2151]] / 다른 기준: AHA 2022 성명은 평균 이익이 작다는 결과가 이익을 보는 집단을 가린다며 선택 집단의 의뢰·재관류를 정리한다 [[bhalla-2022]] / 왜 다른가: RCT 는 중등도·안정 환자 위주였고 급격한 악화·반복 폐부종 환자는 적었다 / 시험에서는: KMLE · USMLE 모두 안정된 ARAS 는 약물 치료, 반복 폐부종·RAS 차단 뒤 급격한 악화·약물 실패면 재관류, FMD 는 혈관성형술.
- **Z2 맥락 · 크레아티닌 「30 % 넘는 상승」 문턱** — 시험 기준: 해리슨 22판은 숫자 없이 「ACE 억제제·ARB 중 GFR 감소」를 든다 [[harrison-22: 289장 p.2152]] / 다른 기준: 문항 해설과 여러 교재는 30 % 넘는 상승을 문턱으로 쓰지만 근거 지침 원문을 대조하지 못했다 [[?whelton-2017]] / 왜 다른가: 문턱은 RAS 차단을 끊고 협착을 평가할 실무 기준이고, 해리슨은 재관류 고려 인자로만 서술한다 / 시험에서는: 발문에 30 % 넘는 상승이 나오면 협착 단서로 읽는다. 숫자 자체를 묻는 보기는 원문 확인 전까지 단정하지 않는다.
- **Z3 충돌 · 혈장 레닌은 선별 검사인가** — 시험 기준: 레닌은 일시적이고 약물·나트륨에 흔들려 혈관 치료 반응을 예측하지 못한다 [[harrison-22: 289장 p.2150]] / 다른 기준: 같은 판 고혈압 장은 표준화한 혈장 레닌 활성을 선별 검사 목록에 넣는다 [[harrison-22: 288장 p.2139]] / 왜 다른가: 고혈압 장은 다른 이차성 원인을 거르는 넓은 선별, 신혈관 장은 협착 진단·치료 결정의 관점이다 / 시험에서는: 「가장 적절한 선별 검사」는 도플러 초음파·CT 혈관조영, 확진은 혈관조영. 신정맥 레닌 채취는 거의 쓰지 않는다.
- **Z4 맥락 · 「flash pulmonary edema」와 콩팥 크기 차이** — 시험 기준: 해리슨 22판은 「좌심실 기능으로 설명되지 않는 반복 심부전」을 재관류 고려 인자로 든다 [[harrison-22: 289장 p.2152]] / 다른 기준: 갑작스런 폐부종·콩팥 크기 차이(흔히 1.5 cm 넘게)를 선별 단서로 드는 미국 말초동맥 지침이 있으나 원문을 대조하지 못했다 [[?hirsch-2006]] / 왜 다른가: 해리슨 22판의 이 장들은 단서를 표로 모으지 않는다 / 시험에서는: KMLE · USMLE 모두 박출률 보존 갑작스런 폐부종 + 비대칭 신장은 양쪽 신동맥 협착 단서.
