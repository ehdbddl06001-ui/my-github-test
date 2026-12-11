---
id: sb-mod-06
type: structbio
kind: module
topic: Structural Biology
subtopic: "임상·약리학 응용 — 병원성 미스센스 변이 · 결합 포켓 · 약물 내성 · 새 단백질 설계"
stage: 6
status: outline
math_lenses: [prob_info, dynamics]
labs: [viewer, bench]
minutes: 30
date: 2026-12-11
updated: 2026-12-11
confidence: medium
source: "뼈대. 문헌 6편(PubMed 로 번호 대조)의 초록 범위에서만 적었다 — 주간 루틴이 full 로 넓힌다"
tags: [structbio, alphamissense, drug-resistance, pocket, protein-design]
---

## 한눈에

- 구조를 읽는 목적은 네 가지로 모인다: ① 이 변이가 해로운가 ② 약이 붙을 자리가 있는가 ③ 내성은 왜 생기는가 ④ 없는 단백질을 만들 수 있는가.
- **구조 예측과 변이 영향 예측은 다른 과제다.** 변이 서열을 접어 보는 것으로는 답이 되지 않는다 [1]. 변이 영향을 직접 겨냥해 학습한 모델(AlphaMissense)이 따로 있다 [2].
- 내성 변이는 대개 셋 가운데 하나다: 약이 닿는 자리를 바꾼다 · 단백질을 약이 못 붙는 상태로 기울인다 · 다른 길을 켠다. 첫째와 둘째는 구조로 보인다(`sb-case-01` · `sb-case-02`).
- 설계는 뼈대를 만들고(RFdiffusion [3]) 서열을 고르고(ProteinMPNN [4]) 다시 접어 확인하는 세 걸음이다.

## 수학·기하 직관

뼈대만 적는다.

- **변이 영향 = 분류 문제.** 입력은 서열 · 구조 맥락, 출력은 「병원성일 확률」이다. 구조를 맞히는 것(회귀)과 다른 과제이고, 다른 자료로 검증해야 한다 [1, 2].
- **상태의 확률.** 단백질은 활성 · 비활성 사이를 오간다. 변이가 그 저울을 기울이면 구조 하나를 봐서는 알 수 없다. 「어느 상태의 구조인가」를 늘 묻는다(5단계의 7번 체크).
- **주머니.** 리간드 없이 접은 구조에는 약이 들어와야 열리는 주머니가 닫혀 있을 수 있다. 「주머니가 없다」는 결론은 리간드 있는 실험 구조로만 내린다 [5].

## 아키텍처·원리

full 판에서 채울 것:

- AlphaMissense 가 무엇을 재료로 쓰고 무엇을 내놓는지, 임상 변이 해석에서 어디까지 쓸 수 있는지 [2].
- 공유결합 억제제의 기하 — 반응할 시스테인과 결합 자리의 거리 · 방향(KRAS G12C · EGFR C797) [5, 6].
- 알로스테릭 억제제 — 활성 부위가 아닌 자리에 붙어 비활성 상태로 묶는다(ABL1 의 미리스토일 주머니, `sb-case-01` 의 5MO4).
- 설계 세 걸음과 실패 사례 [3, 4].

## 판독·검증 체크

- 변이 해석에 예측 구조를 쓸 때: 그 잔기의 pLDDT, 그 구간이 구조 없는 구간인지, 실험 구조가 있는지. 셋 다 적지 않은 변이 해석은 쓰지 않는다.
- 「구조가 거의 같다」는 관찰은 「영향이 없다」가 아니다 [1].
- 설계한 단백질은 만든 모델이 아닌 다른 모델로 다시 접어 본다.

## 의학·약리학 연결

- 분자 표적 치료의 내성 — 케이스 카드 둘이 실제 숫자로 되어 있다: `sb-case-01`(ABL1 T315I), `sb-case-02`(KRAS G12C).
- 유전자 변이 보고서의 VUS(의미 불명 변이)를 읽을 때 구조는 보조 근거다. 임상 판단은 사람이 한다.
- 지식 성좌(`constellation.html`)에서 이 카드들이 유전체학 스레드 · 정리본 · 논문과 어떻게 이어지는지 본다.

## 스스로 묻기

### 질문 1

어떤 변이를 넣어 다시 예측했더니 야생형과 RMSD 0.4 Å 였다. 「구조에 영향이 없다」고 쓸 수 없는 까닭을 셋 들어 보라.

### 질문 2

공유결합 억제제를 설계할 때 구조에서 꼭 확인해야 하는 기하 조건은 무엇인가?

### 질문 3

약이 붙을 주머니가 「없다」고 말하려면 어떤 구조가 필요한가? 예측 구조만으로 그 말을 할 수 없는 까닭은?

## 문헌

1. Buel GR, Walters KJ. Can AlphaFold2 predict the impact of missense mutations on structure? Nat Struct Mol Biol 2022. PMID 35046575 · doi:10.1038/s41594-021-00714-2
2. Cheng J 외. Accurate proteome-wide missense variant effect prediction with AlphaMissense. Science 2023. PMID 37733863 · doi:10.1126/science.adg7492
3. Watson JL 외. De novo design of protein structure and function with RFdiffusion. Nature 2023. PMID 37433327 · doi:10.1038/s41586-023-06415-8
4. Dauparas J 외. Robust deep learning-based protein sequence design using ProteinMPNN. Science 2022. PMID 36108050 · doi:10.1126/science.add2187
5. Ostrem JM 외. K-Ras(G12C) inhibitors allosterically control GTP affinity and effector interactions. Nature 2013. PMID 24256730 · doi:10.1038/nature12796
6. Terwilliger TC 외. AlphaFold predictions are valuable hypotheses and accelerate but do not replace experimental structure determination. Nat Methods 2024. PMID 38036854 · doi:10.1038/s41592-023-02087-4
