---
id: sb-mod-02
type: structbio
kind: module
topic: Structural Biology
subtopic: "공진화(MSA)에서 Distogram 으로 — Evoformer 와 삼각 갱신"
stage: 2
status: outline
math_lenses: [prob_info, graph]
labs: [viewer]
minutes: 25
date: 2026-12-11
updated: 2026-12-11
confidence: medium
source: "뼈대. 문헌 3편(PubMed 로 번호 대조)의 초록 범위에서만 적었다 — 주간 루틴이 full 로 넓힌다"
tags: [structbio, msa, coevolution, distogram, evoformer]
---

## 한눈에

- 진화는 실험 기록이다. 서로 닿아 있는 두 잔기는 한쪽이 바뀌면 다른 쪽도 맞춰 바뀌어야 단백질이 버틴다. 같은 단백질의 서열을 여러 종에서 모아 줄 세우면(다중 서열 정렬, MSA) **같이 바뀌는 자리 쌍**이 보인다.
- 같이 바뀌는 쌍 → 3D 에서 가까운 쌍. 이 추론만으로 접힘을 셈할 수 있다는 것이 먼저 보였고 [1], 그 뒤 신경망이 「접촉 여부」 대신 **거리의 분포(distogram)** 를 예측하게 됐다 [2].
- AlphaFold2 의 Evoformer 는 MSA 표(서열 × 자리)와 쌍 표(자리 × 자리)를 서로 고쳐 가며 다듬는다 [3].

## 수학·기하 직관

뼈대만 적는다. full 판에서 숫자와 그림을 붙인다.

- **상호정보량.** 두 자리의 아미노산이 독립이면 0, 같이 움직이면 커진다. 문제: A–B 가 닿고 B–C 가 닿으면 A–C 도 같이 바뀌는 것처럼 보인다(간접 상관). 직접 상관과 간접 상관을 가르는 것이 공진화 분석의 핵심이었다 [1].
- **Distogram.** 잔기 쌍마다 「거리가 이 구간일 확률」을 막대그래프로 낸다. 한 숫자가 아니라 분포라서 모름을 표현할 수 있다 [2].
- **삼각 부등식.** 세 잔기 i, j, k 의 거리는 d(i, j) ≤ d(i, k) + d(k, j) 를 지켜야 한다. 쌍 표의 칸들은 서로 독립이 아니다 — 쌍 표를 그래프의 변으로 보면, 변 (i, j) 를 고칠 때 삼각형의 나머지 두 변 (i, k), (k, j) 를 같이 본다는 것이 삼각 갱신의 생각이다 [3].

## 아키텍처·원리

- 입력 둘: MSA 표현(서열 수 × 잔기 수), 쌍 표현(잔기 수 × 잔기 수).
- Evoformer 블록 하나가 하는 일: MSA 의 행 · 열 방향 주의 → MSA 에서 쌍으로 → 쌍 표의 삼각 곱셈 갱신 · 삼각 주의 → 쌍에서 MSA 로 [3].
- 다 돈 결과를 구조 모듈에 넘기고, 나온 구조를 다시 입력에 넣어 몇 번 되돌린다(recycling) [3].
- MSA 가 얕으면(비슷한 서열이 적으면) 공진화 신호가 약해 예측이 나빠진다. 고아 단백질 · 설계 단백질 · 빠르게 변하는 바이러스 단백질이 그렇다.

## 판독·검증 체크

- 예측이 나쁠 때 가장 먼저 볼 것: MSA 의 깊이(서열 수)와 자리별 덮임.
- ColabFold 는 MSA 덮임 그림을 같이 낸다. 덮임이 얇은 구간과 pLDDT 가 낮은 구간이 겹치는지 본다.
- 실전 워크벤치에서 내 서열을 돌린 뒤 이 항목을 실행 로그(`kind: run`)에 적는다.

## 의학·약리학 연결

- 공진화 신호가 강한 자리는 구조 · 기능에 묶인 자리다. 그런 자리의 변이가 더 해로울 가능성이 크다는 생각이 변이 영향 예측의 재료가 된다(6단계).
- 단일 서열만 쓰는 모델(ESMFold)은 MSA 없이 언어 모델이 배운 통계로 같은 신호를 대신한다(4단계).

## 스스로 묻기

### 질문 1

두 자리가 같이 바뀐다고 해서 반드시 3D 에서 닿아 있는 것은 아니다. 닿지 않았는데 같이 바뀌어 보이는 경우를 둘 들어 보라.

### 질문 2

거리 하나를 맞히는 것보다 거리의 분포를 맞히는 것이 구조를 세우는 데 더 쓸 만한 까닭은?

### 질문 3

쌍 표의 칸 (i, j) 를 고칠 때 제3의 잔기 k 를 거쳐 가는 정보가 왜 필요한가? 삼각 부등식으로 설명해 보라.

## 문헌

1. Marks DS 외. Protein 3D structure computed from evolutionary sequence variation. PLoS One 2011. PMID 22163331 · doi:10.1371/journal.pone.0028766
2. Senior AW 외. Improved protein structure prediction using potentials from deep learning. Nature 2020. PMID 31942072 · doi:10.1038/s41586-019-1923-7
3. Jumper J 외. Highly accurate protein structure prediction with AlphaFold. Nature 2021. PMID 34265844 · doi:10.1038/s41586-021-03819-2
