---
id: sb-mod-04
type: structbio
kind: module
topic: Structural Biology
subtopic: "세대별 모델 비교 — AlphaFold2 · RoseTTAFold(All-Atom) · AlphaFold3 · ESMFold · RFdiffusion"
stage: 4
status: outline
math_lenses: [prob_info, algebra]
labs: [bench]
minutes: 25
date: 2026-12-11
updated: 2026-12-11
confidence: medium
source: "뼈대. 문헌 7편(PubMed 로 번호 대조)의 초록 범위에서만 적었다 — 주간 루틴이 full 로 넓힌다"
tags: [structbio, alphafold, rosettafold, esmfold, rfdiffusion, diffusion]
---

## 한눈에

같은 「구조 예측」이라도 모델마다 **무엇을 넣고 무엇을 내는지**가 다르다. 도구를 고를 때는 이름이 아니라 이 표를 본다.

| 모델 | 넣는 것 | 내는 것 | 한 줄 |
| --- | --- | --- | --- |
| AlphaFold2 [1] | 서열 + MSA(+주형) | 단백질 구조 · pLDDT · PAE | Evoformer + 잔기 틀 구조 모듈 |
| RoseTTAFold [2] | 서열 + MSA | 단백질 구조 · 복합체 | 1D · 2D · 3D 세 갈래를 오가며 다듬는다 |
| RoseTTAFold All-Atom [3] | 단백질 + 핵산 · 소분자 · 금속 · 공유결합 변형 | 전체 원자 복합체 | 잔기 표현과 원자 표현을 한 모델에서 |
| AlphaFold 3 [4] | 단백질 · 핵산 · 소분자 · 이온 · 변형 잔기 | 복합체의 원자 좌표 | 확산 모듈이 원자 좌표를 직접 만든다 |
| ESMFold [5] | **서열 하나**(MSA 없음) | 단백질 구조 | 단백질 언어 모델이 MSA 를 대신한다. 빠르다 |
| RFdiffusion [6] | 조건(길이 · 대칭 · 붙을 표적 · 모티프) | **새 뼈대** | 예측이 아니라 설계. 서열은 ProteinMPNN [7] 이 정한다 |

## 수학·기하 직관

뼈대만 적는다.

- **예측과 생성.** AlphaFold2 는 서열에서 구조 하나를 낸다. 확산 모델은 잡음에서 시작해 조금씩 잡음을 걷어 내며 구조를 **뽑는다** — 같은 입력에서 여러 답이 나올 수 있다.
- **확산.** 앞 방향: 구조에 잡음을 조금씩 더해 무작위로 만든다. 뒤 방향: 그 과정을 거꾸로 가는 법을 신경망이 배운다. RFdiffusion 은 잔기 틀에 [6], AlphaFold 3 은 원자 좌표에 [4] 이것을 한다.
- **언어 모델.** 가려진 아미노산을 맞히도록 수억 개 서열로 훈련하면 그 표현 안에 구조 정보가 들어온다. ESMFold 는 그 표현에서 구조를 읽는다 [5].
- **대칭을 어디에 둘 것인가.** 3단계에서 본 물음이 여기서 갈린다. 구조에 새겨 넣기(잔기 틀 · 등변 신경망) vs 학습 자료로 가르치기(무작위 회전 · 이동) [4].

## 아키텍처·원리

full 판에서 채울 것:

- 세 갈래(1D · 2D · 3D) 설계와 Evoformer + 구조 모듈 설계의 차이 [1, 2].
- 원자 수준으로 넓어질 때 무엇이 바뀌는가 — 토큰이 잔기에서 원자로 [3, 4].
- MSA 를 버리면 무엇을 얻고 무엇을 잃는가 [5].
- 설계 파이프라인: RFdiffusion 으로 뼈대 → ProteinMPNN 으로 서열 [7] → 예측 모델로 다시 접어 같은 뼈대가 나오는지 확인 [6].

## 판독·검증 체크

- 어떤 모델의 출력인지에 따라 읽을 지표가 다르다. AlphaFold2 · ColabFold 는 pLDDT · PAE · pTM, AlphaFold 3 은 그에 더해 ranking_score 등, RFdiffusion 의 뼈대 PDB 에는 pLDDT 가 없다(그 B-factor 칸을 pLDDT 로 읽지 않는다 — `ingest_structbio_run.py` 가 아예 읽지 않는다).
- 복합체 · 리간드가 있는 물음에 단량체 모델(AlphaFold DB · ESMFold)의 답을 쓰지 않는다.
- 빠른 모델로 훑고(ESMFold) 중요한 것만 느린 모델로 다시 돌리는 순서가 실전에서 쓸 만하다. 실전 워크벤치의 도구 추천이 이 기준으로 되어 있다.

## 의학·약리학 연결

- 임상에서 쓰는 물음은 대개 「약 · 리간드와 함께」다. 단백질만 접는 모델로는 답하지 못하는 물음이 많다.
- 설계 쪽(RFdiffusion · ProteinMPNN)은 치료용 단백질 · 결합 단백질 쪽으로 이어진다. 6단계에서 다시 본다.

## 스스로 묻기

### 질문 1

MSA 를 쓰지 않는 모델이 유리한 경우와 불리한 경우를 각각 하나씩 들어 보라.

### 질문 2

「같은 서열을 넣었는데 두 번 돌릴 때 구조가 다르게 나왔다」가 확산 모델에서는 결함이 아닐 수 있는 까닭은?

### 질문 3

새로 설계한 단백질의 뼈대를 검증할 때, 그 뼈대를 만든 모델이 아니라 **다른** 모델로 다시 접어 보는 까닭은?

## 문헌

1. Jumper J 외. Highly accurate protein structure prediction with AlphaFold. Nature 2021. PMID 34265844 · doi:10.1038/s41586-021-03819-2
2. Baek M 외. Accurate prediction of protein structures and interactions using a three-track neural network. Science 2021. PMID 34282049 · doi:10.1126/science.abj8754
3. Krishna R 외. Generalized biomolecular modeling and design with RoseTTAFold All-Atom. Science 2024. PMID 38452047 · doi:10.1126/science.adl2528
4. Abramson J 외. Accurate structure prediction of biomolecular interactions with AlphaFold 3. Nature 2024. PMID 38718835 · doi:10.1038/s41586-024-07487-w
5. Lin Z 외. Evolutionary-scale prediction of atomic-level protein structure with a language model. Science 2023. PMID 36927031 · doi:10.1126/science.ade2574
6. Watson JL 외. De novo design of protein structure and function with RFdiffusion. Nature 2023. PMID 37433327 · doi:10.1038/s41586-023-06415-8
7. Dauparas J 외. Robust deep learning-based protein sequence design using ProteinMPNN. Science 2022. PMID 36108050 · doi:10.1126/science.add2187
