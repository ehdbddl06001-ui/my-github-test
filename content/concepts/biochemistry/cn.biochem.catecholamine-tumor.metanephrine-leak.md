---
id: cn.biochem.catecholamine-tumor.metanephrine-leak
type: concept
topic: Biochemistry
see_also: [Endocrinology, Pathology]
date: 2026-11-29
updated: 2026-11-29
version: 1
outline: biochem.amino-acid   # 생화학·유전 책 「아미노산·질소 대사」(카테콜아민과 그 메틸화 대사물)
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: biochemistry
system: endocrine-metabolic
objective_kind: 기전
textbook_check: unavailable
confidence: medium
review_status: unreviewed
note_form: 2
title: "카테콜아민 종양 — 호르몬은 들쭉날쭉, 대사물은 꾸준히"
objective: "크롬친화 종양이 카테콜아민을 저장했다가 발작적으로 내보내지만 메틸화 대사물(메타네프린)은 꾸준히 새어 나오는 것을 설명하고, 그래서 카테콜아민보다 메타네프린 측정이 민감한 이유와 거짓 양성의 원인을 가른다"
condition: 갈색세포종 · 부신경절종(pheochromocytoma, paraganglioma)의 카테콜아민 대사
exams: [usmle, kmle]
summary:
  - "결론: 종양은 카테콜아민을 들쭉날쭉 내보내지만 메틸화 대사물 메타네프린은 꾸준히 새어 나와 진단에 가장 민감하다."
  - "시험 단서: 1시간 안쪽의 두근거림 · 두통 · 땀 발작, 발작 사이엔 정상일 수 있는 혈압 — plasma free metanephrines."
  - "왜: 연속 측정한 카테콜아민은 종양 활동의 요동에 따라 크게 흔들리고, 메타네프린은 발작과 무관하게 나온다."
  - "경계 상승은 대개 거짓 양성 — 레보도파 중단 · 교감신경 흥분제 · 이뇨제 · 삼환계 항우울제 · 알파 · 베타 차단제를 빼고 다시 잰다."
pitfalls:
  - contrast: "발작이 없을 때 잰 카테콜아민이 정상이면 배제?"
    point: "종양의 호르몬 분비는 들쭉날쭉해 연속 측정한 카테콜아민 값이 크게 흔들린다. 메타네프린은 대부분의 종양에서 꾸준히 새어 나오므로 발작 사이에도 높다 [[harrison-22: 399장 p.3074]]."
  - contrast: "메타네프린이 조금 높으면 갈색세포종?"
    point: "종양이 드물어 경계 상승은 거짓 양성일 가능성이 크다. 상한의 3배 이상이면 측정법과 무관하게 진단 가능성이 높다 [[harrison-22: 399장 p.3074]]."
tables:
  - id: tests
    section: "소견으로 — 무엇을 재면 꾸준히 보이나"
    title: "생화학 검사 — 민감도와 특이도"
    role: comparison
    span: column
    columns: ["검사", "민감도", "특이도"]
    rows:
      - ["혈장 유리 메타네프린", "> 95 %", "85~95 %"]
      - ["24시간 소변 분획 메타네프린", "> 95 %", "< 85 %"]
      - ["24시간 소변 총 메타네프린", "85~95 %", "> 95 %"]
      - ["혈장 카테콜아민", "85~95 %", "< 85 %"]
    note: "해리슨 표 399-2 의 등급(++ < 85 %, +++ 85~95 %, ++++ > 95 %)을 옮긴 것이다 [[harrison-22: 399장 p.3074]]."
checks:
  - q: "발작 사이에 잰 혈장 카테콜아민은 정상인데 혈장 유리 메타네프린이 상한의 4배다. 어떻게 해석하나?"
    a: "갈색세포종 가능성이 높다. 카테콜아민 분비는 발작적이라 사이에는 정상일 수 있지만 메틸화 대사물은 꾸준히 새어 나온다. 상한 3배 이상이면 측정법과 무관하게 진단 가능성이 높다."
  - q: "혈장 메타네프린 경계 상승이면 먼저 무엇을 하나?"
    a: "약 · 음식 원인(레보도파 중단 · 교감신경 흥분제 · 이뇨제 · 삼환계 항우울제 · 알파 · 베타 차단제)을 빼고 다시 잰다 — 드문 종양이라 경계 상승은 대개 거짓 양성이다."
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 399장 Pheochromocytoma(Castinetti F, Neumann HPH) p.3073–3077"
    checked_at: 2026-11-29
    checked: "본문 대조(드라이브 문서 H22_399) — p.3073 갈색세포종 · 부신경절종은 교감 · 부교감 신경계 부신경절(부신 수질 · 교감신경줄기 · 경동맥 소체 등)에서 생기는 카테콜아민 생산 종양, 이름은 카테콜아민의 크롬친화 산화로 검게 염색되던 데서; p.3074 종양은 노르에피네프린 · 에피네프린 · 도파민을 합성 · 저장, 호르몬 활동의 요동으로 연속 측정한 카테콜아민이 크게 흔들리나 대부분의 종양이 O-메틸화 대사물을 꾸준히 새어 내 메타네프린으로 검출; 상한 3배 이상이면 측정법과 무관하게 가능성 높음; 혈장 메타네프린이 가장 민감하고 채혈 등 스트레스에 의한 거짓 양성이 적음; 경계 상승은 거짓 양성일 가능성 — 레보도파 중단 · 교감신경 흥분제 · 이뇨제 · 삼환계 항우울제 · 알파 · 베타 차단제를 빼고 재검; 발작은 대개 1시간 미만, 수술 · 자세 변화 · 운동 · 임신 · 배뇨 · 약(삼환계 · 아편유사제 · 메토클로프라미드)이 유발; 표 399-2 민감도 · 특이도; 병리 Zellballen(주세포 둥지 + 지지세포), 주세포 chromogranin · synaptophysin, 지지세포 S-100; p.3075 수술 전 알파 차단제로 혈압 조절, 베타 차단제는 고혈압 악화 위험으로 첫 치료로 쓰지 않음"
    verified: text
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 발작 사이 카테콜아민 정상 · 메타네프린 상승의 기전을 묻는다"
    context: "발작성 두근거림 · 두통 환자의 검사 해석"
    stem: "A 36-year-old woman has had episodes of pounding headache, palpitations, and drenching sweats lasting 20 to 40 minutes, several times a month, for 6 months. Between episodes her blood pressure is 128/82 mm Hg. A plasma catecholamine level drawn between episodes is within the reference range, whereas her plasma free metanephrine level is four times the upper limit of normal. She takes no medications. Which of the following best explains the discordance between these two results?"
    choices: ["A. Catecholamine release is episodic, whereas O-methylated metabolites leak from the tumor continuously", "B. Metanephrines are produced only by the adrenal cortex", "C. Venipuncture stress falsely raises plasma metanephrines but not catecholamines", "D. Metanephrines are stored in vesicles and released only during attacks", "E. The tumor secretes metanephrines instead of synthesizing catecholamines"]
    answer: "A"
    explanation: "Pheochromocytomas synthesize and store catecholamines, and their hormonal activity fluctuates, so serial catecholamine levels vary widely and can be normal between attacks. Most tumors continuously leak O-methylated metabolites, which is why metanephrines are the most sensitive test; a value three times the upper limit is highly suggestive. Plasma metanephrines are less, not more, susceptible to venipuncture stress than catecholamines (C), and metanephrines are metabolites of catecholamines made by the tumor, not the adrenal cortex (B, E)."
    kind: application
figures_none: "대사 기전 목표 — 검사값의 해석으로 가른다(조직 · 영상 사진이 단서가 아니다)"
---

## 정상 — 크롬친화 세포가 카테콜아민을 만들어 저장한다
부신 수질과 교감 · 부교감 신경계의 부신경절 세포는 카테콜아민(노르에피네프린 · 에피네프린 · 도파민)을 만들어 저장한다 [[harrison-22: 399장 p.3073]] [[harrison-22: 399장 p.3074]]. 메타네프린은 카테콜아민이 메틸화된 대사물(O-methylated metabolites)이다 [[harrison-22: 399장 p.3074]]. 갈색세포종(pheochromocytoma)이라는 이름은 카테콜아민의 크롬친화 산화로 조직이 검게 염색되던 데서 왔다 [[harrison-22: 399장 p.3073]].

## 고장 — 종양은 저장했다가 발작적으로 내보낸다
- 갈색세포종 · 부신경절종(PPGL)은 카테콜아민을 합성 · 저장하고, 호르몬 활동이 들쭉날쭉하다 [[harrison-22: 399장 p.3074]].
- 분비 발작은 대개 1시간이 안 되고 수술 · 자세 변화 · 운동 · 임신 · 배뇨 · 약(삼환계 항우울제 · 아편유사제 · 메토클로프라미드)이 불러올 수 있다. 발작 사이의 간격은 크게 다르다 [[harrison-22: 399장 p.3074]].
- 그러나 대부분의 종양은 메틸화 대사물을 **꾸준히** 새어 낸다 [[harrison-22: 399장 p.3074]].

## 소견으로 — 무엇을 재면 꾸준히 보이나
- 연속 측정한 카테콜아민은 종양 활동의 요동 때문에 크게 흔들린다 — 발작 사이에는 정상일 수 있다. 메타네프린은 꾸준히 나와 가장 민감하다 [[harrison-22: 399장 p.3074]].
- 혈장 메타네프린이 가장 민감하고, 채혈 같은 스트레스에 의한 거짓 양성이 적다 [[harrison-22: 399장 p.3074]].
- 상한의 3배 이상이면 측정법과 무관하게 진단 가능성이 높다. 경계 상승은 생리적 스트레스 · 약 때문일 수 있어 원인을 빼고 다시 잰다 [[harrison-22: 399장 p.3074]].
- 조직은 주세포 둥지(Zellballen)와 둘레의 지지세포 — 주세포는 chromogranin · synaptophysin, 지지세포는 S-100 양성 [[harrison-22: 399장 p.3074]].

## 임상 판단으로 — 이 기전이 가르는 선택
- 진단은 생화학(과잉 증명)과 영상(위치) 두 가지이고, 메타네프린 측정이 전통적으로 첫 단계다 [[harrison-22: 399장 p.3074]] — 검사 순서는 임상 정리본.
- 수술 전 혈압은 알파 차단제로 조절하고, 베타 차단제는 고혈압을 악화시킬 위험이 있어 첫 치료로 쓰지 않는다 [[harrison-22: 399장 p.3075]].

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 399장 p.3073~3075)
