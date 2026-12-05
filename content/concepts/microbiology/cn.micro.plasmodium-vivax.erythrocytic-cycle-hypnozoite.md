---
id: cn.micro.plasmodium-vivax.erythrocytic-cycle-hypnozoite
type: concept
topic: Microbiology
see_also: [Infectious Disease, Hematology]
date: 2026-12-05
updated: 2026-12-05
version: 1
outline: micro.parasite   # 미생물학 책 「기생충」
layer: basic            # 기초 정리본 — 임상 정리본의 roots 가 가리키는 기전 단위
discipline: microbiology
system: hematologic
objective_kind: 기전
textbook_check: unavailable
confidence: medium
review_status: unreviewed
note_form: 2
title: "삼일열 원충 — 48시간 적혈구 주기와 간의 수면소체"
objective: "삼일열 원충의 간 단계 · 48시간 적혈구 주기 · 수면소체를 설명해 하루걸러 오는 열발작, 낮은 원충혈증, 몇 달 뒤 재발과 프리마퀸이 필요한 이유를 가른다"
condition: 삼일열 원충의 생활사(Plasmodium vivax life cycle)
exams: [usmle, kmle]
summary:
  - "결론: 삼일열 원충은 적혈구 안에서 48시간마다 터지고, 간에 수면소체를 남긴다 — 하루걸러 열, 몇 달 뒤 재발."
  - "시험 단서: 하루걸러 오한-고열-발한, 커진 감염 적혈구 · Schüffner 반점, 치료 뒤 몇 달 만의 재발(hypnozoite, tertian fever)."
  - "왜: 분열체가 동시에 터질 때 나온 물질이 단핵구 · 대식세포를 깨워 사이토카인 열을 내고, 수면소체는 혈액 단계 약이 닿지 않는다."
  - "망상적혈구만 골라 들어가 원충혈증이 2 %를 넘는 일이 드물다 — 열대열과 다르다."
pitfalls:
  - contrast: "혈액 도말이 음전 = 완치?"
    point: "혈액 단계 약(클로로퀸)은 간의 수면소체를 없애지 못한다 — 수면소체가 2주~1년 넘게 잠들었다가 재발을 일으키므로 근치에는 프리마퀸이 따로 필요하다 [[harrison-22: 231장 p.1760]] [[harrison-22: 231장 p.1772]]."
  - contrast: "열대열 vs 삼일열 — 원충혈증의 높이"
    point: "열대열은 모든 나이의 적혈구에 들어가 원충 밀도가 매우 높아질 수 있고, 삼일열 · 난형열은 어린 적혈구만 골라 2 %를 넘는 일이 드물다 [[harrison-22: 231장 p.1762]]."
  - contrast: "주기가 없으면 말라리아가 아니다?"
    point: "정기적 열 양상(삼일열 = 2일마다)은 치료가 빨라 요즘 드물다 — 주기는 있으면 단서, 없다고 지우지 않는다 [[harrison-22: 231장 p.1762]]."
tables:
  - id: species
    title: "사람 말라리아 원충 — 무엇이 다른가"
    role: comparison
    span: column
    section: "정상 — 모기에서 간, 간에서 적혈구로"
    columns: ["원충", "적혈구 주기 · 선호", "재발"]
    rows:
      - ["삼일열(P. vivax)", "48 h · 망상적혈구와 2주 이내 적혈구 [[harrison-22: 231장 p.1760]]", "있음(수면소체) [[harrison-22: 231장 p.1760]]"]
      - ["난형열(P. ovale)", "50 h · 망상적혈구 [[harrison-22: 231장 p.1760]]", "있음 [[harrison-22: 231장 p.1760]]"]
      - ["열대열(P. falciparum)", "48 h · 모든 나이 [[harrison-22: 231장 p.1760]]", "없음 [[harrison-22: 231장 p.1760]]"]
      - ["사일열(P. malariae)", "72 h · 늙은 적혈구 [[harrison-22: 231장 p.1760]]", "없음 [[harrison-22: 231장 p.1760]]"]
checks:
  - q: "삼일열 원충의 적혈구 안 무성생식 주기는?"
    a: "약 48시간."
    d: ["약 24시간", "약 72시간", "약 50시간"]
  - q: "삼일열의 재발을 일으키는 형태와 자리는?"
    a: "간세포 안의 수면소체(hypnozoite)."
    d: ["비장 대식세포 안의 분열소체", "골수 적혈모구 안의 영양형", "혈액의 생식모체"]
  - q: "삼일열 원충혈증이 2 %를 넘는 일이 드문 이유는?"
    a: "망상적혈구 · 어린 적혈구만 골라 들어가서."
    d: ["간 단계가 길어서", "비장이 모두 걸러 내서", "분열소체를 적게 내서"]
variants:
  - id: v1
    flip: false
    changed: "핵심 변형 — 치료 뒤 재발의 원인인 수면소체를 묻는다"
    context: "클로로퀸만 받은 뒤 몇 달 만에 같은 열발작이 다시 온 환자"
    stem: "A 24-year-old man comes to the physician because of recurrent fever. Seven months ago, while serving near the northern border of South Korea, he had paroxysms of chills, high fever, and drenching sweats every other day; a thin blood smear showed enlarged red cells containing amoeboid trophozoites with fine red stippling, and he was treated with chloroquine alone, after which the smear became negative. He has not left his current city since then. For the past 5 days he has again had chills and fever every 48 hours. His spleen is palpable and his platelet count is 82,000/mm3. A blood smear shows the same organism. Which of the following best explains this episode?"
    choices: ["A. Activation of dormant parasite forms in hepatocytes", "B. Chloroquine-resistant parasites persisting in red cells", "C. Gametocytes remaining in the peripheral blood", "D. Merozoites sequestered in the splenic red pulp", "E. Reinfection from a new mosquito bite"]
    answer: "A"
    explanation: "P. vivax leaves dormant liver forms (hypnozoites) that can stay inert for weeks to more than a year and then cause relapse. Chloroquine clears only the blood stage, so radical cure requires primaquine after G6PD testing. Gametocytes do not cause fever paroxysms, and reinfection is unlikely without new exposure in a transmission season."
    kind: application
figures_none: 생활사 기전 — 도말 사진은 임상 정리본(cn.id.vivax-malaria.diagnosis)의 몫이다
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 231: Malaria"
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 231장 p.1760, 1762, 1772"
    checked_at: 2026-12-05
    checked: "드라이브 22판 장별 문서 H22_231 본문 대조 — 간 단계 뒤 분열소체가 적혈구에 들어가 48 h 마다 6~20배 증식, 원충 약 50/μL 에서 증상 시작, 삼일열·난형열의 일부 간 단계는 2주~1년 넘게 잠드는 수면소체가 되어 재발을 일으킴, 표 231-1(간 단계 기간 · 적혈구 주기 48/48/50/72/24 h · 적혈구 선호 · 형태 · 재발 유무)(p.1760) · 삼일열·난형열은 어린 적혈구를 선호해 원충혈증 2 % 넘는 일이 드묾, 열대열은 모든 나이에 침입, 분열체가 터질 때 나온 물질이 단핵구·대식세포를 깨워 사이토카인으로 열, 40 ℃ 이상 열이 주기를 동기화해 정기적 열발작(tertian = 2일마다)이 생기나 요즘은 드묾(p.1762) · 수면소체를 없애는 근치에 프리마퀸(G6PD 음성 뒤)(p.1772). 미생물학 전공 교과서는 등록되어 있지 않아(textbook_check: unavailable) 해리슨으로 대조"
    verified: text
---

## 정상 — 모기에서 간, 간에서 적혈구로
감염된 얼룩날개모기가 문 뒤 원충은 간세포에서 분열해 분열소체(merozoite)를 혈액으로 내보내고, 분열소체가 적혈구에 들어가 영양형이 되어 48시간마다 6~20배 늘어난다 [[harrison-22: 231장 p.1760]]. 원충이 혈액 1 μL 에 약 50개가 되면 증상이 시작된다 [[harrison-22: 231장 p.1760]]. 삼일열의 간 단계는 약 8일이고 감염 적혈구는 커지며 Schüffner 반점이 보인다 [[harrison-22: 231장 p.1760]].

## 고장 — 터지는 적혈구와 잠드는 간 단계
- 분열체가 터질 때 나온 물질이 단핵구 · 대식세포를 활성화해 염증성 사이토카인이 열을 낸다 [[harrison-22: 231장 p.1762]].
- 40 ℃ 이상의 열은 성숙한 원충을 손상시켜 치료하지 않으면 주기가 더 맞춰지고, 정기적 열발작이 생긴다 [[harrison-22: 231장 p.1762]].
- 삼일열 · 난형열은 간 단계의 일부가 분열하지 않고 2주~1년 넘게 잠드는 수면소체(hypnozoite)가 되어 재발을 일으킨다 [[harrison-22: 231장 p.1760]].

## 소견으로 — 하루걸러 열, 낮은 원충혈증, 재발
- 터지는 날에만 열이 나서 오한 → 고열 → 발한이 하루걸러 온다 [[harrison-22: 231장 p.1762]].
- 망상적혈구 · 어린 적혈구만 고르므로 원충혈증이 2 %를 넘는 일이 드물다 [[harrison-22: 231장 p.1762]].
- 비장이 감염 적혈구를 걸러 내 빈혈 · 비장비대가 오고, 혈액 단계를 치료해도 간에 남은 수면소체가 몇 달 뒤 재발을 일으킨다 [[harrison-22: 231장 p.1760]] [[harrison-22: 231장 p.1762]].

## 임상 판단으로 — 생활사가 치료를 정한다
- 혈액 단계를 없애는 클로로퀸만으로는 재발을 막지 못한다 — 수면소체를 없애는 근치는 G6PD 결핍 검사가 음성인 뒤 프리마퀸으로 한다 [[harrison-22: 231장 p.1772]].
- 진단 판단(노출 · 열 양상 · 도말)은 임상 정리본 cn.id.vivax-malaria.diagnosis 에 둔다.

## 시험 쟁점 — 충돌·맥락·새 근거
- 해당 없음(대조: 해리슨 22판 231장 p.1760 · 1762 · 1772)
