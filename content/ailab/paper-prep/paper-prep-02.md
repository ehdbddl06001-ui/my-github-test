---
id: paper-prep-02
type: ailab
kind: paper-prep
track: 2
topic: Medical Imaging Uncertainty
subtopic: "트랙 2 [Sub] — 판독자 간 불일치(Aleatoric vs Epistemic) 기반 흉부 CT/X선 선택적 예측"
priority: sub
stage: idea
pk_rotation: "영상의학과 · 호흡기내과 PK"
repo_target: separate
datasets: [lidc-idri, chexpert, nih-cxr14]
target_journals:
  - "Medical Image Analysis / MICCAI Workshop"
  - "Radiology: Artificial Intelligence"
  - "European Radiology"
date: 2026-12-09
updated: 2026-12-09
confidence: medium
tags: [paper-prep, sub-track, imaging, uncertainty, inter-rater, lidc-idri, chexpert, selective-prediction]
related: [ailab-2026-0001]
---

## 한 줄 가설
`LIDC-IDRI`의 4인 판독자 다중 주석과 `CheXpert`의 `uncertain(-1)` 라벨을 다수결 0/1로 뭉개거나 버리지 않고 **판독자 분포(Aleatoric 모호함)와 모델 인식 부족(Epistemic 불확실성)을 Evidential/Soft-Label 구조로 분해**하면, 실제 임상 트리아지("즉시 판독 확정 / 단기 추적 CT / 전문의 이중 판독 회부")의 의사결정 효율(Decision Curve & AURC)이 개선된다.

## 6단계 마일스톤
### 1. 질문 · Novelty 고정
- "다수결 라벨 붕괴 방지" 및 "Aleatoric vs Epistemic 분해에 따른 3-way 임상 트리아지" 가설 정식화
- Clinical utility 지표 선정: Inter-rater Entropy와 예측 Aleatoric Entropy 간 상관(Spearman rho), Risk–Coverage AUC(AURC), Decision Curve Net Benefit
- Target 학회/저널(Radiology: AI, Medical Image Analysis, MICCAI Uncertainty Workshop) 수준 확인

### 2. 문헌 · 연구 갭 정리
- `papers.html`에서 `CheXpert` U-Ignore/U-Ones/Label Smoothing 비교 논문 및 `LIDC-IDRI` multi-annotator uncertainty 논문 12편 이상 수집
- 흉부 X선(`CheXpert`) + 저선량 흉부 CT(`LIDC-IDRI`) 두 모달리티를 **동일한 불확실성 분해 프로토콜**로 검증하는 논문 갭 확인
- 선행 Evidential Deep Learning / Probabilistic U-Net / Dirk-KL 방법론 장단점 표 정리

### 3. 데이터 · 누수 방지 프로토콜
- `LIDC-IDRI` 환자/스캔 ID 기준 분할 및 4인 판독자 악성도(1~5)·경계 합의도(consensus ratio) 추출 스펙 정의
- `CheXpert` training set의 `-1` 분포와 radiologist reference test set 분리 정책 정리 및 `NIH CXR14` 외부 일반화 매핑
- Colab GPU 메모리 한계 내 2.5D CT 패치 크기(예: 64×64×16) 및 흉부 X선 해상도(224/320px) 고정

### 4. Baseline · Ablation 실측
- Baseline 비교: `U-Ignore`, `U-Zeros`, `U-Ones`, Soft-Target Cross-Entropy 구현
- 제안 방법: Dirichlet Evidential Head + Soft KL Loss + Test-Time Augmentation 기반 Epistemic/Aleatoric 분리
- `CheXpert` → `NIH CXR14` 외부검증 시 Epistemic 불확실성이 실제 OOD/병원 이동을 감지하는지 검증

### 5. 통계 검정 · 그림/표
- 판독자 의견 일치 그룹(4:0) vs 분열 그룹(2:2) 별 모델 확률 보정 및 기권율 층화 분석
- 흉부 CT 결절 사례별 Grad-CAM + 4인 마스크 불일치 히트맵 나란히 시각화
- Bootstrap 신뢰구간 및 Net Reclassification/Decision Curve 작성

### 6. 초고 작성 · 투고
- 트랙 1(Main) 완료 또는 방학 집중 기간 진입 시 본 실험 전환 · 초고 작성
- CLAIM(Checklist for AI in Medical Imaging) 항목 체크
- 별도 전용 코드 저장소 태그 고정 후 투고

## 이번 주 15분 미션
- **[평일 15분]** 호흡기내과/영상의학과 실습 중 CT·CXR 판독에서 실제로 전문의끼리도 갈리는 애매한 소견(예: GGN, 경계성 심비대, 경미한 간질음영) 2가지를 `연구 대화 스레드`에 메모
- **[평일 15분]** `papers.html`에서 흉부 영상 불확실성/Multi-rater 관련 논문 1편 찾아 `🏆 트랙에 담기`로 이 트랙(`paper-prep-02`)에 연결
- **[평일 15분]** 4인 판독자가 2:2로 갈린 결절을 **정답 없음(추적 CT 대상)**으로 두는 것이 타당한지, 생검 최종 진단(또는 크기 변화)과 어떻게 엮어야 리뷰어를 설득할지 한 줄 생각 적기
- **[주말 2시간]** *(Sub 트랙 — 트랙 1 진행 우선, PK 영상의학과 기간에만 집중)* `LIDC-IDRI` 메타데이터(4인 점수 분포 비율) 탐색 노트 1페이지 작성

## 확정된 결정
- **운영 위치**: 본과 3학년 중 **Sub 트랙(아이디어·문헌·임상 관찰 누적)**으로 유지하고, 트랙 1(Main) 투고 이후 2순위 논문 또는 MICCAI/학회 단편 트랙으로 승격한다.
- **데이터 조합**: 가입 없이 열 수 있는 `LIDC-IDRI`(4인 주석)와 `CheXpert`(uncertain 라벨, 무료 등록) · `NIH CXR14`를 표준 공개 벤치마크로 둔다.

## 아직 고민 중인 쟁점
- **LIDC-IDRI vs CheXpert 단일 집중 여부**: 한 논문에 CT 결절(LIDC-IDRI)과 X선(CheXpert) 두 도메인을 다 넣을지, 아니면 `LIDC-IDRI` 하나로 깊게 파고 `CheXpert`는 후속 확장으로 뺄지 결정 필요.
- **Ground Truth vs Inter-Rater Consensus**: "결국 조직검사 결과가 맞느냐" vs "전향적 판독 시점의 불확실성 라우팅 자체가 임상 가치"인지 논문의 서사 초점을 어디에 맞출지 고민 중.

## 연구 대화 스레드
### Claude · 2026-12-09
영상의학과 실습을 돌다 보면 가장 자주 부딪히는 현실은 "판독문 자체가 이미 확률적이고 판독자 간 일치가 100%가 아니다"라는 점입니다. 그런데 대부분 딥러닝 영상 논문은 애매한 `-1` 라벨을 지우거나(`U-Ignore`) 무조건 양성/음성(`U-Ones`/`U-Zeros`)으로 밀어 넣어 모델이 **근거 없는 99% 확신**을 내뱉게 만듭니다.

Sub 트랙으로 학기 중에는 코드보다 **임상적 서사와 문헌 갭**을 다져 두는 것이 핵심입니다. `LIDC-IDRI`는 결절마다 최대 4명의 영상의학과 의사가 1~5점 악성도와 마스크를 따로 남겼고, `CheXpert`는 애초에 `Uncertain` 클래스를 공식 설계한 데이터입니다.

- 영상의학과 / 호흡기내과 PK를 돌거나 논문을 볼 때 아래 2가지만 메모해 주세요:
  1. 실제 임상에서 **임상의가 AI에게 더 원하는 것**은 "무조건 양성/음성 단답"인가요, 아니면 **"4명의 의사 의견도 2:2로 갈릴 만한 병변이니 3개월 추적 또는 상급자 판독을 권고"**해 주는 트리아지 신호인가요?
  2. 두 데이터 중 첫 시작은 **결절 패치 크기가 작아 Colab에서 돌리기 가벼운 `LIDC-IDRI`(4인 주석)**가 좋을까요, 아니면 **임상 익숙도가 높은 흉부 X선(`CheXpert`)**이 좋을까요?

## 연결된 자료
- 공개 데이터셋: [LIDC-IDRI](https://wiki.cancerimagingarchive.net/display/Public/LIDC-IDRI) · [CheXpert](https://stanfordmlgroup.github.io/competitions/chexpert/) · [NIH ChestX-ray14](https://nihcc.app.box.com/v/ChestXray-NIHCC)
- MedKOS 연계: [papers.html](papers.html)에서 호흡기·영상의학과 논문 스크랩 시 이 트랙(`paper-prep-02`) 선택 저장
