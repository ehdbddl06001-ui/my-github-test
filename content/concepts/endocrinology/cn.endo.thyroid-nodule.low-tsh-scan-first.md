---
id: cn.endo.thyroid-nodule.low-tsh-scan-first
type: concept
topic: Endocrinology
date: 2026-11-25
updated: 2026-12-03
roots: [cn.physio.thyroid-hormone-synthesis.tsh-follicle]
version: 2
outline: h385            # 해리슨 21판 385장 Thyroid Nodular Disease and Thyroid Cancer → 22판 397장
confidence: medium
review_status: unreviewed
note_form: 2
title: "갑상선 결절 — TSH 가 낮으면 스캔이 먼저"
objective: "갑상선 결절에서 갑상선 자극 호르몬(TSH)이 억제되어 있으면 미세침흡인검사 전에 핵의학 스캔으로 열결절인지 먼저 확인한다"
objective_kind: 검사 선택
condition: 갑상선 결절(thyroid nodule)과 자율 기능 결절(toxic adenoma)
exams: [kmle, usmle]
summary:
  - "결론: 결절 평가의 첫 검사는 TSH — 억제되어 있으면 미세침흡인검사보다 핵의학 스캔(radionuclide scan)이 먼저다."
  - "시험 단서: 만져지는 큰 고형 결절 + TSH 억제·유리 T4 정상(준임상 항진) + 수용체 항체 음성, 「다음 단계는?」."
  - "왜: 열결절(hot nodule)은 거의 악성이 아니라 세포검사가 필요 없고, 기능 항진 치료가 남은 일이다."
  - "TSH 가 정상·높으면 스캔 없이 초음파 위험도와 크기로 미세침흡인검사를 정한다."
  - "의심 소견 없는 고형 등에코 결절도 크면 세포검사 대상 — 국내 K-TIRADS 3 은 2 cm 초과(ACR TR3 는 ≥ 2.5 cm)."
pitfalls:
  - contrast: "「초음파가 순해 보이면 추적」 vs 크기가 평가를 부른다"
    point: "미세석회화·가로보다 큰 키 모양이 없어도 고형 등에코 결절은 낮은 의심(K-TIRADS 3 · ACR TR3)이고, 국내 기준 2 cm 초과(ACR 2.5 cm 이상)면 세포검사 대상이다 [[kr-kta-nodule-2024: p.218]]. 게다가 TSH 가 억제되어 있으면 결절의 기능부터 확인해야 해 추적 관찰로 미룰 자리가 없다."
    exception: "ACR 기준으로는 TR3 결절이 1.5–2.5 cm 이면 추적이다 [[harrison-22: 397장 p.3042]]."
    cites: ["kr-kta-nodule-2024", "harrison-22"]
    covers: ["kmle-2026-1996:E"]
  - contrast: "크면 바로 미세침흡인 vs TSH 가 순서를 정한다"
    point: "크기로는 세포검사 대상이어도 TSH 가 낮으면 스캔이 먼저다. 열결절을 찌르면 세포가 여포성 병변으로 나와 불필요한 진단 수술로 이어질 수 있다."
    exception: "스캔에서 기능이 없는 냉결절이면 초음파 기준대로 미세침흡인검사를 한다."
    cites: ["harrison-22"]
tables:
  - id: scan-result
    section: "선택 — 스캔 결과가 다음 길을 정한다"
    title: "TSH 와 스캔 결과에 따른 다음 단계"
    role: tests
    span: full
    columns: ["구분", "소견", "다음 단계", "근거"]
    rows:
      - ["TSH 억제 · 열결절", "결절에 섭취, 나머지 샘은 억제", "세포검사 생략 — 기능 항진 치료(방사성 요오드 등)", "[[harrison-22: 397장 p.3043, p.3048]]"]
      - ["TSH 억제 · 비기능 결절", "결절 섭취 없음(냉결절)", "초음파 위험도·크기로 미세침흡인검사", "[[harrison-22: 397장 p.3049]]"]
      - ["TSH 정상·높음", "스캔 하지 않음", "초음파 위험도·크기로 미세침흡인검사", "[[harrison-22: 397장 p.3048]]"]
diagram:
  title: "갑상선 결절 — 첫 갈림은 TSH"
  nodes:
    - {id: start, kind: start, text: "갑상선 결절 발견(촉진·영상)"}
    - {id: info, kind: info, text: "TSH 측정, 초음파 위험도·크기"}
    - {id: tsh, kind: decision, text: "TSH 가 억제되어 있나?"}
    - {id: scan, kind: step, text: "핵의학 스캔(¹²³I 또는 ⁹⁹ᵐTc)"}
    - {id: hot, kind: decision, text: "결절에 섭취가 있나(열결절)?"}
    - {id: toxic, kind: end, text: "세포검사 생략 — 기능 항진 치료"}
    - {id: us, kind: decision, text: "초음파 기준 크기를 넘나?"}
    - {id: fna, kind: end, text: "초음파 유도 미세침흡인검사"}
    - {id: follow, kind: end, text: "초음파 추적"}
  edges:
    - {from: start, to: info}
    - {from: info, to: tsh}
    - {from: tsh, to: scan, label: "억제"}
    - {from: tsh, to: us, label: "정상·높음"}
    - {from: scan, to: hot}
    - {from: hot, to: toxic, label: "그렇다"}
    - {from: hot, to: us, label: "냉결절"}
    - {from: us, to: fna, label: "넘는다"}
    - {from: us, to: follow, label: "못 미친다"}
diagram_notes:
  - "초음파 기준(국내 K-TIRADS): 4 중간의심 > 1–1.5 cm · 3 낮은의심 > 2 cm · 2 양성은 진단 생검 불필요 [[kr-kta-nodule-2024: p.218]]. ACR 은 TR4 ≥ 1.5 · TR3 ≥ 2.5 · TR5 ≥ 1 cm(시험 쟁점 Z1)."
  - "1 cm 이하 결절도 림프절 · 원격전이 · 갑상선외부침범 · 수질암 의심이나 기도 · 되돌이후두신경 쪽 피막에 붙은 높은의심(> 0.5 cm)이면 병리검사 [[kr-kta-nodule-2024: p.219]]."
  - "TSH 억제 + 수용체 항체 양성·미만성 섭취면 그레이브스병 쪽이다 — 결절 자체의 기능을 스캔으로 따로 본다."
checks:
  - q: "갑상선 결절 평가에서 TSH 를 먼저 재는 이유는?"
    a: "TSH 가 억제되어 있으면 자율 기능 결절일 수 있고, 스캔에서 열결절이면 거의 악성이 아니어서 미세침흡인검사가 필요 없기 때문이다."
    d: ["TSH 가 높으면 결절이 악성이라는 뜻이어서 바로 수술을 정하기 때문이다.", "TSH 로 결절의 크기 변화를 추적해 초음파를 대신하기 때문이다.", "TSH 가 낮으면 레보티록신 억제 치료로 결절을 줄일 수 있기 때문이다."]
  - q: "TSH 억제 결절의 스캔에서 결절은 섭취가 없고 주변 샘은 정상 섭취다. 다음은?"
    a: "기능이 없는 결절이므로 초음파 위험도와 크기에 따라 미세침흡인검사를 한다."
    d: ["열결절이므로 세포검사 없이 방사성 요오드 치료를 한다.", "그레이브스병이므로 항갑상선제를 시작한다.", "TSH 가 억제되어 있으므로 6개월 뒤 TSH 만 다시 잰다."]
variants:
  - id: v1
    of: kmle-2026-1996
    flip: true
    changed: "TSH 0.04 → 1.9 mIU/L(정상), 유리 T4 1.1 ng/dL → 스캔이 필요 없어 크기·초음파 기준(낮은의심 > 2 cm)대로 정답이 핵의학 스캔에서 미세침흡인검사로 바뀐다"
    context: "같은 2.8 cm 고형 등에코 결절, 그러나 TSH 정상"
    stem: "51세 여자가 건강검진 초음파에서 갑상선 혹이 발견되어 왔다. 목의 통증, 삼킴곤란, 쉰 목소리는 없고 두근거림이나 체중 변화도 없다. 목에 방사선을 쬔 적이 없고 갑상선암 가족력도 없다. 오른쪽 목에 3 cm 정도의 부드러운 결절이 만져지며 삼킬 때 함께 움직인다. 갑상선 자극 호르몬 1.9 mIU/L(참고치 0.4–4.5), 유리 T4 1.1 ng/dL(0.8–1.8). 초음파에서 오른쪽 엽에 2.8 cm 고형 등에코 결절이 있고 경계가 매끈하며 미세석회화와 경부 림프절 비대는 없다. 다음 단계로 가장 적절한 것은?"
    choices: ["A. 초음파 유도 미세침흡인검사", "B. 레보티록신 억제 치료", "C. 갑상선 오른쪽 엽절제술", "D. 갑상선 핵의학 스캔", "E. 6개월 뒤 초음파 추적 검사"]
    answer: "A"
    explanation: "원 문항과 달리 TSH 가 정상이라 자율 기능 결절을 찾는 스캔은 필요 없다. 의심 소견 없는 고형 등에코 결절은 낮은 의심(K-TIRADS 3)으로 2 cm 를 넘으면(ACR TR3 는 2.5 cm 이상) 미세침흡인검사 대상이고 2.8 cm 이므로 세포검사가 다음 단계다. 세포 진단 없이 수술하거나 레보티록신으로 억제하지 않는다."
    kind: application
  - id: v2
    of: kmle-2026-1996
    flip: false
    changed: "54세 여자의 검진 발견 → 47세 남자가 스스로 만진 왼쪽 3.2 cm 결절, 검사 제시 순서를 바꿈 — TSH 억제·유리 T4 정상·수용체 항체 음성인 큰 고형 결절이라는 단서는 그대로라 답은 핵의학 스캔"
    context: "스스로 혹을 만져 온 남자, 같은 TSH 억제 단서"
    stem: "47세 남자가 면도하다 왼쪽 목에 혹이 만져져서 왔다. 통증과 삼킴곤란은 없다. 최근 손이 조금 떨리지만 체중은 그대로다. 왼쪽 목에 3 cm 남짓의 결절이 만져지고 삼킬 때 함께 움직인다. 눈 돌출은 없다. 초음파에서 왼쪽 엽에 3.2 cm 고형 등에코 결절이 있고 경계가 매끈하며 미세석회화와 림프절 비대는 없다. 유리 T4 1.7 ng/dL(0.8–1.8), 총 T3 175 ng/dL(80–180), 갑상선 자극 호르몬 0.02 mIU/L(0.4–4.5), 갑상선 자극 호르몬 수용체 항체 음성. 다음 단계로 가장 적절한 것은?"
    choices: ["A. 6개월 뒤 초음파 추적 검사", "B. 갑상선 핵의학 스캔", "C. 초음파 유도 미세침흡인검사", "D. 갑상선 왼쪽 엽절제술", "E. 메티마졸 투여"]
    answer: "B"
    explanation: "환자와 발견 경위는 달라도 TSH 가 억제된 큰 고형 결절이라는 단서는 같다. 자율 기능 결절일 수 있으므로 세포검사 전에 스캔으로 열결절인지 확인한다. 열결절이면 세포검사를 생략하고 기능 항진 치료를 정하며, 냉결절이면 미세침흡인검사를 한다. 유리 T4 가 정상인 준임상 항진이라 지금 바로 항갑상선제를 쓸 단계도 아니다."
    kind: application
kr_diffs: [diff.endo.thyroid-nodule.fna-cutoff-intermediate-low, diff.endo.thyroid-nodule.subcentimeter-biopsy]
kr_diffs_skip: [diff.endo.thyroid-nodule.core-needle-biopsy, diff.endo.thyroid-nodule.bethesda-indeterminate, diff.endo.thyroid-cancer.active-surveillance, diff.endo.thyroid-cancer.strap-muscle-ete, diff.endo.thyroid-cancer.rai-preparation-tsh, diff.endo.thyroid-cancer.tsh-target-initial-risk]
figures_none: "검사 순서를 고르는 목표 — 시험 단서는 TSH 수치이고 스캔 사진 판독이 아니다"
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Harrison's Principles of Internal Medicine, 22e. 397장 Thyroid Nodular Disease and Thyroid Cancer p.3040–3050"
    checked_at: 2026-11-25
    checked: "본문 대조(드라이브 장별 문서 H22_397) — p.3042 ACR TI-RADS 점수(고형 2점·등에코 1점)와 TR3 ≥ 2.5 cm · TR4 ≥ 1.5 cm · TR5 ≥ 1 cm 미세침흡인검사, TR3 1.5 cm 이상 추적 · p.3043 독성 선종은 TSH-R·GSα 활성 돌연변이, TSH 저하로 의심, 스캔에서 결절 섭취 + 나머지 샘 억제가 확진, 방사성 요오드가 보통의 치료 · p.3048 결절은 TSH 로 기능을 보고, 억제되어 있으면 스캔으로 열결절을 확인 — 섭취가 높은 결절은 거의 악성이 아니어서 미세침흡인검사 불필요, 1 cm 미만은 일상 미세침흡인검사를 권하지 않음 · p.3049 평가 흐름도(비기능 결절 → 초음파·미세침흡인검사)를 확인했다"
    verified: text
  - id: kr-kta-nodule-2024
    org: "대한갑상선학회(KTA)"
    title: "2024 대한갑상선학회 갑상선결절 진료권고안"
    kind: guideline
    year: 2024
    citation: "2024 대한갑상선학회 갑상선결절 진료권고안. Int J Thyroidol 2024;17(1):208-244"
    doi: "10.11106/ijt.2024.17.1.208"
    checked_at: 2026-12-03
    checked: "kr_vs_harrison diff.endo.thyroid-nodule.fna-cutoff-intermediate-low(p.218, K-TIRADS 표 2.2.A) · diff.endo.thyroid-nodule.subcentimeter-biopsy(p.219)의 원문 대조에서 옮김"
    verified: citation
---

## 판단 — 왜 스캔이 미세침흡인검사보다 먼저인가
- 결절의 기능은 TSH 로 본다. 자율 기능 결절이 하나라도 있으면 TSH 가 억제된다 [[harrison-22: 397장 p.3048]].
- TSH 가 억제되어 있으면 스캔으로 열결절인지 확인한다 — 섭취가 높은 결절은 거의 악성이 아니어서 미세침흡인검사가 필요 없다 [[harrison-22: 397장 p.3048]].
- 크기와 초음파 소견은 「찌를 것인가」를, TSH 는 「무엇부터 할 것인가」를 정한다. 그래서 2.8 cm 결절도 TSH 가 낮으면 스캔부터다.

## 기전 — 열결절은 TSH 없이 스스로 일한다
고립성 자율 기능 결절(독성 선종, toxic adenoma)은 대개 TSH 수용체나 GSα 의 체세포 활성 돌연변이로 cAMP 경로가 늘 켜진 결절이다 [[harrison-22: 397장 p.3043]]. 결절이 호르몬을 스스로 만들면 뇌하수체가 TSH 를 줄이고, 그 때문에 결절 밖의 정상 샘은 쉬게 된다 — 스캔에서 결절만 진하고 나머지는 흐리게 보이는 이유다. 기능 항진은 대개 가볍고 결절이 3 cm 를 넘을 때 드러난다 [[harrison-22: 397장 p.3043]].

## 가르는 소견 — 결절의 기능과 초음파 위험도
- TSH 억제 + 유리 T4 정상(준임상 항진) + 그레이브스병 소견 없음(눈 돌출·수용체 항체 음성) → 자율 기능 결절을 의심한다 [[harrison-22: 397장 p.3043]].
- 초음파 위험도는 ACR TI-RADS 처럼 구성·에코·모양·경계·석회화에 점수를 매긴다. 고형 등에코에 의심 소견이 없으면 낮은 의심(K-TIRADS 3 · ACR TR3)이고, 국내 기준 2 cm 초과면 미세침흡인검사 대상이다 [[kr-kta-nodule-2024: p.218]](ACR 은 2.5 cm 이상 [[harrison-22: 397장 p.3042]]).
- 의심 소견이 없다는 것은 「악성 가능성이 낮다」이지 「평가가 필요 없다」가 아니다 — 크기 기준을 함께 본다.

## 선택 — 스캔 결과가 다음 길을 정한다
- 열결절이면 세포검사를 생략하고 기능 항진을 다룬다. 고립성 자율 기능 결절의 보통 치료는 방사성 요오드다 [[harrison-22: 397장 p.3043]].
- 비기능 결절이면 TSH 가 정상인 결절과 같이 초음파 기준으로 미세침흡인검사를 정한다 [[harrison-22: 397장 p.3049]].

## 권고와 예외
- 1 cm 이하 결절은 대개 일상 미세침흡인검사를 하지 않지만, 불량 예후 인자(림프절 · 원격전이, 갑상선외부침범, 수질암 의심)나 기도 · 되돌이후두신경 쪽 후내측 피막에 붙은 높은의심 결절이면 병리검사를 한다 [[kr-kta-nodule-2024: p.219]] [[harrison-22: 397장 p.3048]].
- TSH 가 억제된 결절에 레보티록신을 주면 기능 항진을 더한다 — 결절을 줄이려는 억제 치료의 자리는 없다.

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 낮은 · 중간 의심 결절의 세포검사 크기** — 시험 기준: K-TIRADS 4(중간의심) > 1–1.5 cm, 3(낮은의심 — 의심 소견 없는 부분 낭성 또는 등 · 고에코 결절) > 2 cm, 2(양성)는 진단 목적 생검 불필요 [[kr-kta-nodule-2024: p.218]] / 다른 기준: ACR TI-RADS 는 TR4 ≥ 1.5 cm, TR3 ≥ 2.5 cm(1.5 cm 이상 추적), TR1 · TR2 는 세포검사 없음 — 체계마다 크기 기준이 다르다 [[harrison-22: 397장 p.3042]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 — 두 위험층화 체계의 크기 문턱이 다르다 / 시험에서는: KMLE 낮은의심 2 cm 초과 · 중간의심 1–1.5 cm 초과 · USMLE TR3 2.5 cm · TR4 1.5 cm.
- **Z2 맥락 · 1 cm 이하 결절의 세포검사** — 시험 기준: 1 cm 이하라도 림프절전이 · 갑상선외부침범 · 원격전이 · 수질암 의심이면 가장 의심스러운 결절을 검사하고, 기도 · 되돌이후두신경 쪽 후내측 피막에 붙은 높은의심 결절(> 0.5 cm)은 검사를 권고, 그 밖의 작은 높은의심 결절은 성인에서 적극적 관찰 결정을 위해 고려 [[kr-kta-nodule-2024: p.219]] / 다른 기준: 작은 암이 흔하고 대개 느리므로 어느 체계도 전이 림프절이 없으면 1 cm 미만 결절의 일상 세포검사를 권하지 않는다 [[harrison-22: 397장 p.3048]] / 왜 다른가: 대조 파일에 적힌 까닭 없음 / 시험에서는: KMLE 위치(기도 · 되돌이후두신경 쪽 피막)와 불량 예후 인자가 있으면 0.5–1 cm 도 검사 · USMLE 전이 림프절이 없으면 1 cm 미만은 검사하지 않음.
