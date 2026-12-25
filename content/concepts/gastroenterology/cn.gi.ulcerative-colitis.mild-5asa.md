---
id: cn.gi.ulcerative-colitis.mild-5asa
type: concept
topic: Gastroenterology
see_also: [General Surgery]
date: 2026-12-23
updated: 2026-12-26
version: 2
outline: h326
roots: [cn.immuno.cytokine-cascade.nf-kb-tnf-blockade]
confidence: medium
review_status: unreviewed
note_form: 2
title: "궤양대장염 — 경증이면 메살라진부터"
objective: "궤양대장염으로 진단된 환자의 중증도(배변 횟수 · 활력징후 · 혈색소 · 염증 지표)와 침범 범위를 읽어 메살라진 · 전신 스테로이드 · 생물학제제 가운데 관해 유도 치료를 고른다"
objective_kind: 치료
condition: 경증 궤양대장염(mild ulcerative colitis)
exams: [kmle, usmle]
summary:
  - "결론: 경증 · 중등도 궤양대장염의 첫 유도 치료는 메살라진이고, 먹는 약과 국소 약을 함께 쓰면 더 낫다."
  - "시험 단서: 하루 4번 이하 혈변, 열 · 빈맥 · 빈혈 없음, 직장부터 이어진 얕은 염증(mild ulcerative colitis)."
  - "왜: 병 이름이 아니라 중증도와 앞선 치료 반응이 강한 약을 부른다."
  - "정맥 스테로이드는 입원할 만큼 심할 때, 생물학제제는 중등도 이상이거나 스테로이드에 의존 · 불응일 때다."
  - "쓰지 않는 약: 항생제는 활동기 궤양대장염에 역할이 없다."
pitfalls:
  - contrast: "인플릭시맙 vs 메살라진 — 염증성 장질환이면 생물학제제?"
    point: "생물학제제는 중등도 이상, 스테로이드 의존 · 불응처럼 위험이 큰 환자의 약이다 [[harrison-22: 337장 p.2565]]. 하루 3~4번 혈변에 전신 증상이 없고 아직 아무 약도 쓰지 않았다면 메살라진이 먼저다."
    exception: "중등도 · 중증이면 처음부터 생물학제제를 쓰는 일이 흔해졌다 [[harrison-22: 337장 p.2565]]."
    cites: ["harrison-22: 337장 p.2564–2565"]
    covers: ["kmle-2026-2204:A"]
  - contrast: "혈변이 있으니 스테로이드부터?"
    point: "혈변은 경증에도 있다. 전신 스테로이드는 5-ASA 에 반응하지 않는 활동기나 중등도 이상에서 쓴다 [[harrison-22: 337장 p.2564]]. 정맥 투여는 급성 중증 환자의 몫이다."
  - contrast: "아자티오프린으로 관해를 유도한다?"
    point: "효과가 빨라도 3–4주, 늦으면 4–6개월 걸린다 [[harrison-22: 337장 p.2565]]. 지금의 활동기를 가라앉히는 약이 아니다."
tables:
  - id: severity
    section: "가르는 소견 — 중증도를 세는 네 가지"
    title: "궤양대장염 — 중증도와 유도 치료"
    role: treatment
    span: column
    columns: ["중증도", "소견", "유도 치료"]
    rows:
      - ["경증", "하루 4번 이하, 전신 증상 없음, 염증 지표 정상", "메살라진 경구 + 국소(직장에만 있으면 좌약)"]
      - ["중등도", "하루 4번 이상, 전신 독성은 거의 없음", "메살라진 → 불응이면 경구 스테로이드, 위험이 크면 생물학제제"]
      - ["중증", "하루 6번 이상 혈변 + 빈맥 · 발열 · 빈혈 · ESR 상승", "입원, 정맥 스테로이드"]
      - ["정맥 스테로이드 불응", "며칠 뒤에도 그대로", "인플릭시맙 또는 사이클로스포린, 안 되면 대장절제"]
    note: "중증도: 몬트리올 분류 [[harrison-22: 337장 p.2557]]. 치료: [[harrison-22: 337장 p.2564–2565]]"
criteria:
  - id: uc-5asa-dose
    name: 경구 메살라진 유도 용량
    kind: 치료 용량
    population: "경증 · 중등도 활동성 궤양대장염"
    statement: "하루 2 g 이상 [[kr-kasid-uc-2026: p.357]]. 하루 2 g 상당량에서 50–75 % 가 좋아지고, 적어도 4.8 g 까지는 용량을 올릴수록 반응이 는다 [[harrison-22: 337장 p.2564]]"
    exceptions: "직장에만 있으면 좌약, 원위부면 관장도 효과가 있다 [[harrison-22: 337장 p.2564]]"
    source: kr-kasid-uc-2026
    basis: current
    exams: [kmle, usmle]
  - id: asuc-kr
    name: 급성 중증(국내)
    kind: 중증도 기준
    population: "궤양대장염"
    statement: "하루 6회 이상 혈변 + 맥박 >90회/분, 체온 >37.8 ℃, 혈색소 <10.5 g/dL, ESR >30 mm/h 또는 CRP >3 mg/dL 가운데 하나 이상 [[kr-kasid-uc-2026: p.383]]"
    exceptions: "해리슨의 값은 시험 쟁점 Z1"
    source: kr-kasid-uc-2026
    basis: current
    exams: [kmle]
diagram:
  title: "궤양대장염 — 첫 유도 치료 고르기"
  nodes:
    - {id: start, kind: start, text: "직장부터 이어진 염증 · 감염 검사 음성"}
    - {id: sev, kind: decision, text: "하루 6번 이상 + 전신 소견?"}
    - {id: meas, kind: info, text: "횟수 · 맥박 · 체온 · 혈색소 · CRP"}
    - {id: iv, kind: alert, text: "입원 · 정맥 스테로이드"}
    - {id: prior, kind: decision, text: "메살라진을 충분히 써 봤나?"}
    - {id: asa, kind: end, text: "메살라진 경구 + 국소"}
    - {id: ster, kind: decision, text: "스테로이드에 의존 · 불응인가?"}
    - {id: po, kind: end, text: "경구 스테로이드로 유도"}
    - {id: bio, kind: end, text: "생물학제제 등 다음 단계 약"}
  edges:
    - {from: start, to: sev}
    - {from: sev, to: iv, label: "예"}
    - {from: sev, to: prior, label: "아니오"}
    - {from: sev, to: meas, label: "모름"}
    - {from: meas, to: iv, label: "중증"}
    - {from: meas, to: prior, label: "경증·중등도"}
    - {from: prior, to: asa, label: "아니오"}
    - {from: prior, to: ster, label: "불응"}
    - {from: ster, to: po, label: "아니오"}
    - {from: ster, to: bio, label: "예"}
diagram_notes:
  - "중등도 · 중증이고 위험이 크면 메살라진을 거치지 않고 생물학제제를 일찍 쓰기도 한다 [[harrison-22: 337장 p.2565]]."
  - "스테로이드는 유지 치료에 쓰지 않는다. 관해가 되면 줄여서 끊는다 [[harrison-22: 337장 p.2565]]."
checks:
  - q: "하루 3번 혈변, 맥박 76회, 체온 36.7 ℃, 혈색소 12.9 인 좌측 궤양대장염. 첫 약은?"
    a: "경구와 국소 메살라진"
    d: ["정맥 메틸프레드니솔론", "아자티오프린 단독", "경구 시프로플록사신"]
  - q: "먹는 메살라진에 관장을 더하는 까닭은?"
    a: "함께 쓰면 어느 하나만 쓸 때보다 효과가 좋아서"
    d: ["먹는 약의 콩팥 독성을 막아 주어서", "관장이 장내 감염균을 씻어 내서", "먹는 약은 대장에 닿지 않아서"]
  - q: "궤양대장염 유지 치료로 쓰지 않는 약은?"
    a: "전신 스테로이드"
    d: ["경구 메살라진", "생물학제제", "아자티오프린"]
variants:
  - id: v1
    of: kmle-2026-2204
    flip: true
    changed: "하루 3~4번 · 활력징후와 혈색소 정상 · 치료 전 → 메살라진과 정맥 스테로이드 5일에도 하루 9번 혈변 · 맥박 112 · 혈색소 8.6 ⇒ 메살라진에서 인플릭시맙으로"
    context: "정맥 스테로이드에 듣지 않는 급성 중증 궤양대장염"
    stem: "29세 남자가 궤양대장염 악화로 입원 중이다. 2년 전 진단받고 메살라진 4.8 g/일을 먹어 왔으나 3주 전부터 혈변이 늘었다. 입원 후 메틸프레드니솔론 60 mg/일을 5일 동안 정맥주사하였지만 지금도 하루 9번 피가 섞인 설사를 한다. 혈압 108/64 mmHg, 맥박 112회/분, 호흡 18회/분, 체온 38.1 ℃. 배는 부드럽고 반발통은 없다. 혈색소 8.6 g/dL, 알부민 2.7 g/dL, CRP 7.4 mg/dL 이다. 대변 클로스트리디오이데스 디피실레 독소와 조직의 거대세포바이러스 검사는 음성이다. 복부 X선에서 대장 확장은 없다. 다음 치료로 가장 적절한 것은?"
    choices: ["A. 메살라진 관장 추가", "B. 인플릭시맙", "C. 아자티오프린 단독", "D. 메트로니다졸", "E. 경구 부데소니드"]
    answer: "B"
    explanation: "하루 6번을 넘는 혈변에 빈맥 · 발열 · 빈혈이 있는 급성 중증이고, 정맥 스테로이드 5일에도 반응하지 않았다. 이때는 인플릭시맙이나 사이클로스포린으로 구제 치료를 한다. 메살라진은 이미 충분히 썼고, 아자티오프린은 효과가 늦다. 감염 검사가 음성이라 항생제의 자리도 없다."
    kind: application
  - id: v2
    of: kmle-2026-2204
    flip: false
    changed: "24세 여자 · 직장~구불결장 → 36세 남자 · 비만곡부까지, 증상 기간과 수치를 바꿈. 하루 4번 이하 · 전신 소견 없음 · 치료 전은 그대로 ⇒ 답도 메살라진"
    context: "담배를 끊은 뒤 혈변이 생긴 남자"
    stem: "36세 남자가 6주 전부터 하루 3번 정도 점액과 피가 섞인 변을 본다고 왔다. 석 달 전 담배를 끊었다. 배변 뒤에도 잔변감이 있지만 일은 계속하고 있고 열이나 체중 감소는 없다. 혈압 124/78 mmHg, 맥박 72회/분, 호흡 14회/분, 체온 36.6 ℃. 배에 압통은 없다. 혈색소 14.1 g/dL, 알부민 4.3 g/dL, CRP 0.4 mg/dL 이고 대변 배양과 클로스트리디오이데스 디피실레 독소는 음성이다. 대장내시경에서 직장부터 비만곡부까지 점막이 끊김 없이 붉고 혈관 무늬가 흐리며, 그보다 위쪽과 회장 끝은 정상이다. 조직검사에서 움 구조 변형과 움 농양이 보인다. 치료로 가장 적절한 것은?"
    choices: ["A. 아자티오프린", "B. 시프로플록사신", "C. 메살라진", "D. 인플릭시맙", "E. 메틸프레드니솔론 정주"]
    answer: "C"
    explanation: "성별과 범위가 달라도 중증도가 같다. 하루 4번 이하이고 활력징후 · 혈색소 · CRP 가 모두 정상인 경증 좌측 궤양대장염이며 아직 치료한 적이 없다. 경구와 국소 메살라진으로 유도한다. 생물학제제와 정맥 스테로이드는 더 심하거나 첫 치료에 듣지 않을 때다."
    kind: application
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 337: Inflammatory Bowel Disease"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 337장 p.2557, 2564–2566 (Table 337-4 · Table 337-8)"
    checked_at: 2026-12-23
    checked: "드라이브 22판 문서 H22_337 본문 대조 — p.2557 몬트리올 중증도(S1 ≤4회 · 전신 질환 없음 · 염증 지표 정상, S2 ≥4회 · 전신 독성 거의 없음, S3 ≥6회 혈변 · 맥박 ≥90 · 체온 ≥37.5 ℃ · 혈색소 <10.5 · ESR ≥30), 내시경 경증 소견, 감염 배제. p.2564 5-ASA 의 유도 · 유지 효과와 PPAR-γ, 2 g/일에서 50–75 % 호전 · 4.8 g 까지 용량 반응, 경구 + 관장 병합이 단독보다 효과적, 직장염 좌약, 프레드니손 40–60 mg/일(5-ASA 불응), 정맥 하이드로코르티손 300 mg · 메틸프레드니솔론 40–60 mg. p.2565 국소 5-ASA 가 국소 스테로이드보다 효과적, 스테로이드는 유지에 쓰지 않음, 항생제 역할 없음, 아자티오프린 3–4주~4–6개월, 사이클로스포린 구제, 생물학제제 대상. 대장절제의 시점은 이 정리본에서 자세히 대조하지 않았다"
    verified: text
  - id: kr-kasid-uc-2026
    org: "대한장연구학회"
    title: "2026 대한장연구학회 궤양성 대장염 치료 가이드라인"
    kind: guideline
    year: 2026
    citation: "Korean J Gastroenterol 2026;86:352-405"
    doi: "10.4166/kjg.2026.091"
    pmid: "42928006"
    url: "https://doi.org/10.4166/kjg.2026.091"
    checked_at: 2026-12-23
    checked: "kr_vs_harrison diff.gi.ibd.uc-5asa-induction-dose · asuc-definition · asuc-iv-steroid-dose · asuc-rescue 의 원문 대조(p.357, 359, 383–385)에서 옮김 — 이 실행에서 PDF 를 다시 열지 않음"
    verified: citation
kr_diffs: [diff.gi.ibd.uc-5asa-induction-dose, diff.gi.ibd.asuc-definition, diff.gi.ibd.asuc-iv-steroid-dose, diff.gi.ibd.asuc-rescue]
kr_diffs_skip: [diff.gi.ibd.itb-vs-cd-empiric-antitb, diff.gi.ibd.tb-screening-before-advanced-therapy, diff.gi.ibd.hbv-hcv-hiv-screening, diff.gi.ibd.asuc-intensified-infliximab, diff.gi.ibd.cd-early-advanced-therapy, diff.gi.ibd.cd-biologic-immunomodulator-combination, diff.gi.ibd.crc-surveillance-start, diff.gi.ibd.crc-surveillance-interval, diff.gi.ibd.psc-annual-surveillance, diff.gi.ibd.dysplasia-detection-technique]
figures_rejected:
- asset: PMC-PMC13787591_Figure7
  reason: 내시경 사진이 아니라 카로테그라스트·스테로이드 작용 기전 모식도 — 요청한 점막 소견이 없다
figures:
- id: f1
  file: docs/assets/figures/pmc-pmc13563182_figure1-35-0-815-614.jpg
  kind: photo
  at: 가르는 소견 — 중증도를 세는 네 가지
  shows: 활동기 궤양대장염의 대장내시경 — 전반적인 점막 발적 · 부종과 혈관 무늬 소실, 노란 삼출물
  look_for:
  - 점막 전체가 붉고, 정상이면 비쳐 보일 가는 혈관이 보이지 않는다
  - 주름과 벽에 노란 삼출물이 붙어 있다
  label: '「Colonoscopic findings. Endoscopic evaluation of the colon during the acute flare of ulcerative colitis. (A) Diffuse mucosal erythema, edema, and loss of vascular pattern with adherent yellow exudates. (B) Continuous inflammation with friability and superficial ulcerations consistent with active colitis.」 — A disappearing diabetes: extreme and reversible hyperglycemia during an ulcerative colitis flare'
  label_basis: published_figure
  reference: 동료 심사 논문의 그림 설명(저자가 그 소견이라고 쓴 그림)
  paper: 'A disappearing diabetes: extreme and reversible hyperglycemia during an ulcerative colitis flare. JCEM Case Reports'
  doi: 10.1210/jcemcr/luag235
  credit: 'A disappearing diabetes: extreme and reversible hyperglycemia during an ulcerative colitis flare. JCEM Case Rep. 2026 Sep 11;4(10):luag235. doi: 10.1210/jcemcr/luag235 (CC BY) — Figure 1'
  license: CC BY
  url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13563182/
  asset: PMC-PMC13563182_Figure1
  privacy_check: 대장 안쪽 점막만 보임 — 얼굴·문신·이름·병원 표지 없음(패널 A)
  crop: 35,0,815,614
---

## 판단 — 왜 약한 약이 먼저인가
- 진단을 맞힌 뒤에 한 번 더 묻는 문항이다. 「궤양대장염인가」가 아니라 **「얼마나 심하고 무엇을 써 봤나」**가 약을 정한다.
- 발문은 중증이 아니라는 증거를 흩어 놓는다. 밤에 깨지 않음, 맥박 78회, 혈색소 12.6, 알부민 정상이 모두 같은 말을 한다.
- 메살라진은 관해를 유도하고 유지까지 이어 갈 수 있는 약이다 [[harrison-22: 337장 p.2564]]. 스테로이드는 유도만 하고 유지에는 쓰지 못한다 [[harrison-22: 337장 p.2565]].

## 기전 — 점막에 얹는 약
5-아미노살리실산은 대장 점막에서 PPAR-γ 를 거쳐 염증 신호 NF-κB 를 줄인다고 본다 [[harrison-22: 337장 p.2564]]. 약이 병든 점막에 닿아야 하므로 제형과 경로가 중요하다. 직장에만 있으면 좌약, 원위부면 관장, 더 넓으면 먹는 약에 국소 약을 더한다. 병이 심해져 온몸의 염증이 되면 점막에 얹는 약만으로는 모자란다.

## 가르는 소견 — 중증도를 세는 네 가지
- **횟수 → 활력징후 → 혈색소 → 염증 지표** 순서로 본다. 하루 6번이 중증 쪽의 문턱이다.
- 이 환자의 CRP 0.8 mg/dL 은 살짝 높지만 전신 소견이 없어 경증을 뒤집지 않는다.
- 치료 전에 대변 배양과 클로스트리디오이데스 디피실레 독소로 감염을 배제한다 [[harrison-22: 337장 p.2557]].

## 선택 — 다음 단계로 올리는 때
- 하루 2 g 이상으로 시작하고 반응이 모자라면 4.8 g 까지 올린다 [[kr-kasid-uc-2026: p.357]]. 직장구불결장보다 넓으면 국소 약을 함께 쓴다 [[kr-kasid-uc-2026: p.359]].
- 그래도 활동성이면 프레드니손 40–60 mg/일 [[harrison-22: 337장 p.2564]].
- 메살라진을 쓰는 동안 콩팥 기능과 소변검사를 해마다 본다 [[harrison-22: 337장 p.2564]].

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 급성 중증의 문턱값** — 시험 기준: 하루 6회 이상 혈변 + 맥박 >90, 체온 >37.8 ℃, 혈색소 <10.5, ESR >30 또는 CRP >3 mg/dL 중 하나 이상 [[kr-kasid-uc-2026: p.383]] / 다른 기준: 해리슨의 몬트리올 S3 는 맥박 ≥90, 체온 ≥37.5 ℃, 혈색소 <10.5, ESR ≥30 을 함께 적는다 [[harrison-22: 337장 p.2557]] / 왜 다른가: 국내 지침은 수정 Truelove–Witts 기준, 해리슨은 몬트리올 분류를 쓴다 / 시험에서는: KMLE · USMLE 모두 하루 6번 이상 + 전신 소견이면 중증으로 푼다.
- **Z2 맥락 · 정맥 스테로이드 용량과 판정** — 시험 기준: 메틸프레드니솔론 40–60 mg/일 또는 하이드로코르티손 300–400 mg/일, 3–5일(늦어도 7일)에 반응을 본다 [[kr-kasid-uc-2026: p.384]] / 다른 기준: 해리슨은 하이드로코르티손 300 mg/일을 적고 판정 날짜는 적지 않는다 [[harrison-22: 337장 p.2564]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: 불응이면 KMLE · USMLE 모두 인플릭시맙이나 사이클로스포린이다.
