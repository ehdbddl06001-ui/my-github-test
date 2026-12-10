---
id: paper-prep-04
type: ailab
kind: paper-prep
track: 4
topic: Computational Genomics & Evolution
subtopic: "트랙 4 [Sub] — 유전체학 깊이 읽기 · RNA 접힘 조합론 · 내성 진화 계산 연구"
priority: sub
stage: literature
pk_rotation: "기초의학 통합 · 종양내과 · 감염내과 PK"
repo_target: medkos
datasets: []
genomics_links: [genomics-ch07, genomics-ch12, genomics-ch17, genomics-p01, genomics-p03, genomics-p04]
target_journals:
  - "Bioinformatics / PLOS Computational Biology (장기 확장 시)"
  - "MedKOS 유전체학 창 깊이 읽기 + 작은 계산 실험(선행 기반)"
date: 2026-12-09
updated: 2026-12-09
confidence: medium
tags: [paper-prep, sub-track, genomics, rna-folding, evolution, luria-delbruck, dnatopo, simulation]
related: [genomics-ch07, genomics-ch12, genomics-ch17, genomics-p01, genomics-p03, genomics-p04]
---

## 한 줄 가설
MedKOS 유전체학 창의 교과서 뼈대 장(`ch12` 전사체, `ch17` 변이와 DNA 복구)을 수학·물리 원리 중심 깊이 읽기로 확장하고 열린 문제 스레드(`p01` DNA 위상, `p03` RNA 접힘 조합론, `p04` 내성과 종양 진화 확률)의 계산 시뮬레이션을 연결하면, **비전사체 RNA 구조 민감도** 또는 **항암 내성 Luria–Delbrück 조기 탐지 모형**에서 독립 계산생물학 소논문 주제 1건을 도출할 수 있다.

## 6단계 마일스톤
### 1. 질문 · Novelty 고정
- 유전체학 창의 열린 문제 `p01`(DNA 위상), `p03`(RNA 접힘 조합론), `p04`(내성·종양 진화 확률) 중 연구형 소주제 1개 후보 좁히기
- `papers.html` `🔬 유전체학 물음으로 복사`와 연동해 임상 유전/종양학 최신 문헌과 계산 수학 원리 연결
- 시뮬레이션 기반 반증 가능 가설 1문장 정의 (예: 구조-기능 역설계 또는 내성 클론 조기 추정 오차)

### 2. 문헌 · 연구 갭 정리
- `genomics-ch12`(전사체 · `status: outline`) → `full` 깊이 읽기 확장 완료 (`export_genomics_web.py --check` 검증 포함)
- `genomics-ch17`(변이와 DNA 복구 · `status: outline`) → `full` 깊이 읽기 확장 완료 (`luria` 위젯과 연동)
- PubMed/bioRxiv/arXiv에서 실제 확인된 PMID/DOI/arXiv 번호만으로 `genomics-p03` · `genomics-p04` 문헌 보강

### 3. 데이터 · 누수 방지 프로토콜
- 공개 유전체 벤치마크 선정(예: ClinVar 병원성 변이 또는 Rfam RNA 2차구조 패밀리, 종양 체세포 돌연변이 VAF 공개 코호트)
- Sequence Similarity / Family Split 기준 데이터 누수 차단(동일 RNA 패밀리나 근연 유전자가 train/test 양쪽에 들어가지 않도록 분리)
- MedKOS `## 작은 실험`용 30줄 내외 재현 numpy 시뮬레이션 설계

### 4. Baseline · Ablation 실측
- Classical 기준선(MFE 최소자유에너지 기반 Zuker/Nussinov 동적계획법 또는 고전 Luria–Delbrück 모형) 구현
- 변이 민감도 / 희귀 클론 검출률 비교 실험
- 유전체 언어모델 vs 물리·열역학 규칙 기반 모델 편향 비교

### 5. 통계 검정 · 그림/표
- 구조 보존 대비 서열 유사도 구간별 F1 및 위양성율 분석
- MedKOS `docs/genomics-figs*.js` / `genomics-3d.js` 스타일에 맞는 수학적 직관 도해 초안 정리
- 시뮬레이션 파라미터 스윕 감도 분석 표 완성

### 6. 초고 작성 · 투고
- 트랙 1(Main)·방학 일정에 맞춰 MedKOS `/genomics` 스레드를 논문 초안(Methods + Simulation Results)으로 승격
- 공개 벤치마크 코드 정리 및 프리프린트/학술지 투고 검토

## 이번 주 15분 미션
- **[평일 15분]** [genomics.html#genomics-p03](genomics.html#genomics-p03) 또는 [genomics.html#genomics-p04](genomics.html#genomics-p04) 중 더 끌리는 스레드 1개를 읽고 내 생각 3줄 적기
- **[평일 15분]** `papers.html`에서 유전체/종양학 논문 1편을 고른 뒤 `🔬 유전체학 물음으로 복사` 또는 `🏆 트랙에 담기`(`paper-prep-04`) 실행
- **[평일 15분]** `ch12`(전사체)와 `ch17`(변이와 DNA 복구) 중 이번 달 `status: full`로 먼저 확장하고 싶은 장 1개 고르기
- **[주말 2시간]** *(Sub 트랙)* 고른 장을 `/genomics` 프롬프트로 깊이 읽기 확장(4,000자+ · 그림 3개+)하고 `p03`/`p04` Claude 차례와 연결

## 확정된 결정
- **MedKOS 내 직접 성장**: 트랙 4는 외부 데이터 다운로드 부담 없이 MedKOS의 기존 `content/genomics/` 스레드(`p01`~`p04`) 및 뼈대 장(`ch12`, `ch17`)과 맞물려 자란다.
- **철저한 문헌 정직성**: 유전체학 계약(`export_genomics_web.py --check`)대로 실제 도구로 대조한 `PMID`/`DOI`/`arXiv` 번호만 남긴다.

## 아직 고민 중인 쟁점
- **트랙 4의 주력 방향**: `p03`(RNA 접힘 조합론 · Nussinov/Zuker · RNA 언어모델 한계)과 `p04`(항암제 내성 확률 · Luria–Delbrück 분기 과정) 중 장기 논문 후보로 어느 쪽이 본인의 의학적 흥미(종양/감염 vs 분자유전)에 더 맞는가?
- **계산 실험 우선 vs 깊이 읽기 우선**: 먼저 `ch12`/`ch17` 교과서 뼈대를 `full`로 채운 뒤 작은 실험을 키울지, `p03`/`p04` 스레드 대화로 가설부터 좁힐지 선택 필요.

## 연구 대화 스레드
### Claude · 2026-12-09
트랙 4는 **실험 GPU나 병원 데이터 승인 없이도 수학적·생물학적 원리 깊이를 키우면서 자연스럽게 연구 주제를 건질 수 있는 트랙**입니다. 현재 [genomics-ch07](genomics.html#genomics-ch07)(진핵생물의 핵 유전체)은 이미 `full` 깊이 읽기가 완성되어 있고, [genomics-ch12](genomics.html#genomics-ch12)(전사체 · `rnafold` 위젯)와 [genomics-ch17](genomics.html#genomics-ch17)(변이와 DNA 복구 · `luria` 위젯)은 아직 `outline` 상태로 비어 있습니다.

특히 `p03`(RNA 접힘의 조합론)은 **열역학 DP 알고리즘 vs 현대 RNA 파운데이션 모델의 family-split 누수 문제**로 바로 이어지고, `p04`(내성과 종양 진화의 확률)는 **내과/종양내과 PK에서 보는 항암·항생제 내성이 치료 전 확률 변동(`Luria–Delbrück`)인지 치료 후 유도인지**라는 핵심 질문과 맞닿아 있습니다.

- 가볍게 두 가지만 정해 주세요:
  1. 본과 3학년 내과/종양/감염 실습과 함께 읽었을 때, **`ch12` + `p03`(RNA 구조·접힘)**과 **`ch17` + `p04`(돌연변이·내성 확률)** 중 지금 머릿속에서 더 자주 떠오르는 쪽은 어느 쪽인가요?
  2. 다음번 `/genomics` 세션에서 **먼저 `full` 장 하나 확장 + `작은 실험` 1개 돌리기** 중 무엇부터 해볼까요?

## 연결된 자료
- MedKOS 유전체학 창: [genomics.html#genomics-ch07](genomics.html#genomics-ch07) (`full`) · [genomics.html#genomics-ch12](genomics.html#genomics-ch12) (`outline`) · [genomics.html#genomics-ch17](genomics.html#genomics-ch17) (`outline`)
- 열린 문제 스레드: [genomics-p01](genomics.html#genomics-p01) · [genomics-p03](genomics.html#genomics-p03) · [genomics-p04](genomics.html#genomics-p04)
- 관련 스킬: `.claude/skills/genomics/SKILL.md`
