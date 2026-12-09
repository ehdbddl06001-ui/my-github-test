---
id: paper-prep-03
type: ailab
kind: paper-prep
track: 3
topic: Clinical Calibration & Domain Shift
subtopic: "트랙 3 [Sub] — 다기관 · 서브그룹 도메인 이동 하 Test-Time Calibration & 안전 기권"
priority: sub
stage: idea
pk_rotation: "중환자의학 · 피부과 PK"
repo_target: separate
datasets: [mimic-iv, ham10000]
target_journals:
  - "Journal of the American Medical Informatics Association (JAMIA)"
  - "PLOS Digital Health"
  - "Artificial Intelligence in Medicine"
date: 2026-12-09
updated: 2026-12-09
confidence: medium
tags: [paper-prep, sub-track, calibration, domain-shift, subgroup-fairness, mimic-iv, ham10000, abstention]
related: [ailab-2026-0001]
---

## 한 줄 가설
내부 검증(단일 병원 `MIMIC-IV` 또는 특정 연령/부위 서브그룹 `HAM10000`)에서 높은 AUROC를 얻은 모델이라도 외부 병원(예: PhysioNet 다기관 ICU `eICU-CRD`)이나 소수 서브그룹으로 이동하면 **예측 확률이 실제 양성률과 크게 어긋나는 보정 붕괴(Calibration Drift)**가 발생하며, 타겟 라벨 없이 소량 비라벨 배치 통계와 경량 Calibration/Abstention 규칙만으로 치명적 과신 오분류를 크게 줄일 수 있다.

## 6단계 마일스톤
### 1. 질문 · Novelty 고정
- "AUROC 0.01 향상"이 아니라 "외부 병원/서브그룹 이동 시 AUROC는 비슷해도 **보정(ECE/ACE)과 운영 임계값 순이익(Net Benefit)**이 붕괴한다"는 문제 제기 고정
- 두 가지 경량 축 중 주력 선택: (A) `HAM10000` 서브그룹(연령/성별/병변부위) 이동 빠른 프로토타입 vs (B) `MIMIC-IV` → `eICU-CRD` 다기관 ICU 조기경보 외부검증
- 핵심 지표: ECE, Adaptive Calibration Error(ACE), Brier Score, Standardized Net Benefit (DCA), Coverage@FixedRisk

### 2. 문헌 · 연구 갭 정리
- `papers.html`에서 의료 AI Calibration Drift 및 Test-Time Adaptation/Calibration(TTA/TTC) 문헌 12편 수집
- "모델 파라미터 전체를 바꾸는 TTA는 의료기기 인허가/안전성 부담이 크다 → 출력층 온도/아핀 보정 + 기권 경계만 조정하는 저위험 보정" 논거 정리
- TRIPOD / PROBAST 비뚤림 위험 체크포인트 파악

### 3. 데이터 · 누수 방지 프로토콜
- `HAM10000`: 동일 병변(`lesion_id`) 다중 촬영 이미지가 train/test에 섞이지 않도록 `lesion_id` 단위 분할 확인 및 서브그룹(연령·성별·해부 부위) OOD 스플릿 설계
- `MIMIC-IV`(CITI 자격 획득 후): 측정 빈도 자체(lab ordered frequency leakage) 및 퇴원 전 시간창 누수 차단 코호트 정의, Companion 다기관 코호트(eICU-CRD 등) 공통 변수 정렬
- 전처리 스크립트 단계별 테스트 및 샘플 수 표 작성

### 4. Baseline · Ablation 실측
- Baseline: 무보정 모델 vs 소스셋 Temperature Scaling vs Isotonic Regression
- 제안 방법 비교: Label-free Test-Time Batch Prior Alignment / Entropy-Weighted Temperature + Uncertainty Abstention
- 각 외부 코호트·서브그룹에서 Net Benefit 변화 실측

### 5. 통계 검정 · 그림/표
- Reliability Diagram(Before vs After) 및 병원/서브그룹별 Calibration Slope & Intercept 표 작성
- Decision Curve Analysis (임계 확률 5%~40% 구간 Net Benefit)
- Worst-group FNR/ECE 변화 Bootstrap 95% CI 검증

### 6. 초고 작성 · 투고
- 트랙 1 완료 후(또는 CITI 이수 완료 방학 기간) 본격 실행·집필
- 코드/재현 파이프라인(MIMIC SQL 추출쿼리 또는 HAM10000 스플릿) 공개 및 투고

## 이번 주 15분 미션
- **[평일 15분]** PhysioNet CITI 교육("Data or Specimens Only Research") 이수 일정 캘린더에 1칸 잡기 (이미 계정이 있다면 자격 만료일만 확인)
- **[평일 15분]** `HAM10000`에서 **연령/부위별 이동**을 먼저 실험 파일럿으로 돌릴지, **MIMIC-IV → 다기관 ICU**로 바로 갈지 내 선호를 아래 스레드에 기록
- **[평일 15분]** `papers.html`에서 calibration / external validation / domain shift 논문 1편 검색 후 `🏆 트랙에 담기` 저장
- **[주말 2시간]** *(Sub 트랙 — 방학 또는 ICU/피부과 PK 주간에 진행)* `HAM10000` `lesion_id` 중복 제거와 메타데이터(age, sex, localization) 분포 요약 1회 실행

## 확정된 결정
- **운영 위치**: 본과 3학년 중 **Sub 트랙**으로 두며, 트랙 1과 달리 **확률 보정과 다기관/서브그룹 안전성**을 전담 축으로 키운다.
- **경량 시작 전략**: `MIMIC-IV` CITI 심사 대기 중에도 `HAM10000`(무료 등록)으로 Calibration + Subgroup Shift 파이프라인 코드를 미리 완성해 재사용할 수 있다.

## 아직 고민 중인 쟁점
- **파일럿 우선순위**: `HAM10000` 영상 기반(빠른 Colab 실행)을 먼저 1편 독립 논문으로 낼지, ICU 정형/시계열(`MIMIC-IV` → 외부 다기관 ICU)의 테스트베드로만 쓸지 결정 필요.
- **임상 Net Benefit 기준선**: 임상 의사가 실제로 행동을 바꾸는 임계 확률 구간(Decision Curve threshold range)을 어떤 임상 시나리오(예: 패혈증 조기경보 10~30% vs 흑색종 조직검사 5~20%)에 맞출지 정해야 함.

## 연구 대화 스레드
### Claude · 2026-12-09
해외 유수 임상 AI 저널(JAMIA, npj Digital Medicine 등)에서 요즘 가장 엄격하게 보는 포인트는 **"그래서 다른 병원, 다른 환자군에 가져다 놓아도 확률 숫자를 그대로 믿고 처방/검사를 결정할 수 있나?"**입니다. AUROC가 0.90이어도 외부 병원에서 확률 0.80이 실제 양성률 0.45라면 임상 트리아지 기준선은 완전히 붕괴합니다.

트랙 3은 바로 그 **"보정 붕괴(Calibration Drift) + 임상 순이익(Decision Curve)"**을 정면으로 다루는 트랙입니다. 장점도 분명합니다. **`HAM10000`은 지금 당장 Colab에서 가볍게 프로토타입을 짤 수 있고**, 같은 보정·기권 평가 코드가 향후 `MIMIC-IV`(CITI 완료 후)나 트랙 1 ECG 결과에도 그대로 재사용됩니다.

- 아래 2가지만 편하게 답해 주세요:
  1. 현재 PhysioNet `credentialed`(CITI 수료) 자격을 이미 보유하고 계신가요, 아니면 `HAM10000` 같은 영상/메타데이터 서브그룹 이동 실험으로 보정 파이프라인을 먼저 검증해 두는 쪽이 더 빠를까요?
  2. 중환자실(패혈증·사망 예측)과 피부과(악성 흑색종 감별) 중 본과 3학년 실습이나 관심 분야가 더 가까운 임상 시나리오는 어느 쪽인가요?

## 연결된 자료
- 공개 데이터셋: [HAM10000](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/DBW86T) · [MIMIC-IV](https://physionet.org/content/mimiciv/) · 참고 MedKOS 카드: `ailab.html` 5주차(HAM10000) / 10~12주차(MIMIC-IV)
- MedKOS 연계: [papers.html](papers.html)에서 Calibration · External Validation 문헌 누적
