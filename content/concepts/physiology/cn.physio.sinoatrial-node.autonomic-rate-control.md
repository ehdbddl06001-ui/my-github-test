---
id: cn.physio.sinoatrial-node.autonomic-rate-control
type: concept
topic: Physiology
see_also: [Cardiology]
date: 2026-12-05
updated: 2026-12-05
version: 1
outline: physio.cardiac   # 생리학 책 「심장 — 전기 활동과 펌프 기능」
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: physiology
system: cardiovascular
objective_kind: 기전
textbook_check: pending
confidence: medium
review_status: unreviewed
note_form: 2
title: "동결절 자동능 — 미주신경이 평소 속도를 늦춘다"
objective: "동결절 세포의 4기 자발 탈분극과 자율신경 조절을 설명해, 쉴 때 부교감 우세 · 내재 심박수 · 호흡에 따른 심박 변동과 단련된 사람의 서맥이 정상인 이유를 가른다"
condition: 동결절 자동능과 자율신경 조절(sinoatrial node automaticity, autonomic control)
exams: [usmle, kmle]
summary:
  - "결론: 동결절은 4기 자발 탈분극으로 스스로 뛰고, 쉴 때는 부교감(미주신경)이 그 속도를 늦춰 60~100회/분이 된다."
  - "시험 단서: 아트로핀 · 심장 이식 뒤 100~110회/분, 들숨에 빨라지는 맥, 단련된 운동선수의 40회/분 미만 서맥(intrinsic heart rate, vagal tone)."
  - "왜: 미주신경 긴장이 빠지거나 교감이 늘면 4기 기울기가 가팔라져 문턱에 빨리 닿는다 — 박동원은 그대로라 P파 모양은 같다."
  - "증상 없는 미주신경성 서맥 · 휴지는 병이 아니다 — 증상과 느린 맥이 함께 올 때만 동결절 기능부전을 따진다."
pitfalls:
  - contrast: "느린 맥 = 동결절 병?"
    point: "단련된 운동선수는 쉴 때 40회/분 미만일 수 있고, 증상 없는 동서맥 · 높은 미주 긴장에 따른 휴지는 나쁜 결과와 관련이 없어 심박조율기 대상이 아니다 [[harrison-22: 251장 p.1922]]."
  - contrast: "동결절이 스스로 내는 속도 = 쉴 때 심박수?"
    point: "자율신경을 모두 막은 내재 심박수는 100~110회/분이다 — 쉴 때 60~100회/분인 것은 부교감이 평소 늦추고 있기 때문이다 [[harrison-22: 251장 p.1918]]."
  - contrast: "P파 모양이 조금 달라지면 다른 박동원?"
    point: "동결절 안에서 박동을 시작하는 자리는 빠를 때 위로, 느릴 때 아래로 옮겨 가 심박수에 따라 P파가 약간 달라 보일 수 있다 [[harrison-22: 251장 p.1918]]."
tables:
  - id: rate
    title: "심박수를 정하는 것 — 어디서 얼마나"
    role: comparison
    span: column
    section: "정상 — 스스로 뛰는 동결절"
    columns: ["상태", "심박수", "까닭"]
    rows:
      - ["쉴 때(85세 미만)", "60~100회/분 [[harrison-22: 251장 p.1917]]", "부교감 우세 [[harrison-22: 251장 p.1918]]"]
      - ["자율신경 차단(아트로핀 등)", "100~110회/분 [[harrison-22: 251장 p.1918]]", "내재 심박수 — 미주 억제가 없다"]
      - ["심장 이식 뒤", "90~110회/분 [[harrison-22: 251장 p.1920]]", "신경 절단(탈신경)"]
      - ["방실결절 자동능", "20~60회/분 [[harrison-22: 252장 p.1924]]", "동결절이 멈출 때의 예비 박동원"]
checks:
  - q: "자율신경을 모두 막았을 때의 내재 심박수는?"
    a: "약 100~110회/분."
    d: ["약 60~70회/분", "약 40~50회/분", "약 140~150회/분"]
  - q: "쉴 때 동결절 속도를 주로 정하는 것은?"
    a: "부교감(미주신경) 긴장."
    d: ["교감신경 긴장", "순환 카테콜아민", "방실결절의 자동능"]
  - q: "동결절 세포의 0기 상승을 맡는 전류는?"
    a: "느린 칼슘 전류."
    d: ["빠른 나트륨 전류", "바깥 칼륨 전류", "염소 전류"]
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 자율신경 차단 뒤의 심박수로 쉴 때 부교감 우세를 묻는다"
    context: "건강한 젊은이에게 아트로핀을 준 뒤의 심박수"
    stem: "A 22-year-old man volunteers for a physiology study. He is healthy and runs 30 km per week. His resting pulse is 52/min and regular, and his ECG shows sinus rhythm with identical P waves and a constant PR interval. After intravenous propranolol and then atropine are given to block both autonomic inputs to the heart, his heart rate rises to 104/min while the P waves keep the same shape. Which of the following best explains his resting heart rate before the drugs?"
    choices: ["A. Predominant parasympathetic slowing of sinoatrial node phase 4 depolarization", "B. Reduced fast sodium current during sinoatrial node phase 0", "C. Shift of the pacemaker to the atrioventricular node", "D. Intrinsic sinoatrial node disease with fibrosis", "E. Increased sympathetic tone with downregulated beta receptors"]
    answer: "A"
    explanation: "With both autonomic inputs blocked, the sinoatrial node fires at its intrinsic rate of about 100–110/min. A resting rate far below that reflects tonic vagal slowing of phase 4 depolarization, which is pronounced in young, well-conditioned people. Sinoatrial node upstroke depends on slow calcium current, not fast sodium channels, and the unchanged P waves exclude a junctional pacemaker."
    kind: application
figures_none: 이온 전류 · 자율신경 기전 — 판독할 사진이 아니다(심전도는 임상 정리본의 몫)
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 251: The Bradyarrhythmias: Disorders of the Sinoatrial Node · Chapter 252 · Chapter 254"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 251장 p.1917–1918, 1920, 1922 · 252장 p.1924 · 254장 p.1935"
    checked_at: 2026-12-05
    checked: "드라이브 22판 장별 문서 H22_251 본문 대조 — 쉴 때 60~100회/분, 평소 부교감 우세, 부교감 제거·교감 증가로 탈분극 속도 증가, 탈신경 심장 약 100회/분, 동결절은 휴지 전위 덜 음성 · 느린 4기 탈분극 · 0기는 칼슘 전류(p.1917) · 4기는 funny 전류(If)와 T·L형 칼슘 전류, 85세 미만에서 쉴 때 심박수는 부교감 영향이 크고 아트로핀 뒤 내재 심박수 100~110회/분, 심박수에 따라 시작 자리가 위·아래로 옮겨 P파가 약간 달라짐, 나이 들며 부교감 감소(p.1918) · 심장 이식 뒤 정상 안정 심박수 90~110회/분(p.1920) · 단련된 운동선수 40회/분 미만 가능, 증상 없는 동서맥·높은 미주 긴장 휴지는 심박조율 대상 아님(p.1922) · 방실결절 자동능 20~60회/분(H22_251 문서 끝 252장 첫 쪽 p.1924). 254장 p.1935(들숨 때 미주 긴장 반사적 억제 — 호흡성 동부정맥)는 cn.cardio.sinus-arrhythmia.ecg-recognition 의 22판 대조(2026-11-11)에서 옮김. 생리학 전공 교과서는 아직 읽기 도구가 없어(textbook_check: pending) 해리슨으로 대조"
    verified: text
---

## 정상 — 스스로 뛰는 동결절
동결절 세포는 진짜 휴지 전위가 없고, 활동 전위가 끝나면 4기 자발 탈분극으로 다시 문턱에 닿는다 — funny 전류(If)와 T · L형 칼슘 전류가 4기를 만들고, 0기 상승은 빠른 나트륨이 아니라 느린 칼슘 전류다 [[harrison-22: 251장 p.1917]] [[harrison-22: 251장 p.1918]]. 동결절의 4기가 가장 빨라 정상 심장의 박동원이 된다 [[harrison-22: 251장 p.1917]].

## 고장 — 자율신경이 기울기를 바꾼다
- 쉴 때는 부교감이 우세하고, 부교감이 빠지거나 교감이 늘면 탈분극 속도가 빨라진다 [[harrison-22: 251장 p.1917]].
- 자율신경을 모두 막은 내재 심박수는 100~110회/분이고 나이 10년마다 5~6회/분 줄어든다 [[harrison-22: 251장 p.1918]].
- 박동을 시작하는 자리는 심박수에 따라 동결절 안에서 위 · 아래로 옮겨 간다 [[harrison-22: 251장 p.1918]].

## 소견으로 — 호흡성 변동과 운동선수 서맥
- 들숨 때 미주신경 긴장이 반사적으로 억제되어 심박이 빨라지고 날숨에 느려진다 — 호흡성 동부정맥 [[harrison-22: 254장 p.1935]]. 박동원이 그대로라 P파 · PR 은 같다.
- 미주 긴장이 높은 단련된 운동선수는 쉴 때 40회/분 미만일 수 있고, 수면 중 서맥 · 휴지도 흔하다 [[harrison-22: 251장 p.1922]].
- 심장 이식 뒤에는 신경이 끊겨 쉴 때 90~110회/분이 정상이다 [[harrison-22: 251장 p.1920]].

## 임상 판단으로 — 증상이 병을 가른다
- 미주신경성 서맥 · 휴지 · 호흡성 변동은 증상이 없으면 검사 · 심박조율 대상이 아니다 [[harrison-22: 251장 p.1922]].
- 증상과 느린 맥 · 휴지가 함께 오면 동결절 기능부전을 의심해 활동 심전도로 관련을 확인한다 — 판단은 임상 정리본 cn.cardio.sinus-arrhythmia.ecg-recognition 에 둔다 [[harrison-22: 251장 p.1918]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 251장 p.1917~1922)
