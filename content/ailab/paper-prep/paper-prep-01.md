---
id: paper-prep-01
type: ailab
kind: paper-prep
track: 1
topic: Medical Signal AI
subtopic: "트랙 1 [Main] — 웨어러블(1·2유도) 심전도 지식 증류 & 다기관 Conformal Selective Prediction"
priority: main
stage: protocol
pk_rotation: "순환기내과 · 응급의학과 PK"
repo_target: ecg-lab
external_repo_url: "https://github.com/ehdbddl06001-ui/ecg-lab"
datasets: [ptb-xl, chapman-shaoxing, mitdb]
target_journals:
  - "IEEE Journal of Biomedical and Health Informatics (JBHI)"
  - "Computers in Biology and Medicine"
  - "npj Digital Medicine"
date: 2026-12-09
updated: 2026-12-09
confidence: medium
tags: [paper-prep, main-track, ecg, conformal-prediction, selective-prediction, distillation, domain-shift, ecg-lab]
related: [ailab-2026-0008, ailab-2026-0010, ailab-2026-0011, ailab-2026-0012, ailab-2026-0013, ailab-2026-0014]
---

## 한 줄 가설
12유도 심전도(`PTB-XL`) Teacher 모델의 진단 표현을 웨어러블 모사 단일·이중 유도(Lead I / Lead I+II) Student로 증류할 때, **Conformal Risk Control 기반 선택적 기권(Selective Abstention)**을 결합하면 병원·인구 코호트가 바뀌는 외부 평가(`Chapman-Shaoxing`, patient-wise `MIT-BIH`)에서도 전체 10~20% 불확실 판독만 전문의에게 보류하면서 고위험 부정맥의 위음성(False Negative)과 Risk–Coverage AUC를 유의미하게 낮출 수 있다.

## 6단계 마일스톤
### 1. 질문 · Novelty 고정
- 단순 부정맥 분류 AUROC 경쟁 대신 "웨어러블 유도 축소 + 다기관 도메인 이동 + 안전한 기권(Abstention)" 교차점으로 연구 질문 1문장 고정
- Primary Endpoint 확정: Risk–Coverage AUC (AURC), 80%/90% Coverage에서의 고위험군 FNR, 외부 코호트 ECE / Brier 점수
- Target Journal 2곳(IEEE JBHI, Computers in Biology and Medicine) 저자 규정·분량·체크리스트 확인

### 2. 문헌 · 연구 갭 정리
- `papers.html`에서 ECG 12→1/2유도 증류 및 Conformal/Selective Prediction 선행 논문 15편 이상 스크랩 및 `🏆 트랙에 담기` 완료
- 선행 연구 갭 정리표 작성: "유도 축소" vs "도메인 이동 보정" vs "선택적 기권" 중 기존 연구가 동시에 다루지 못한 지점 증명
- Introduction용 3단 서사(임상 배경 → 웨어러블/도메인 이동 한계 → 본 연구의 기여 3가지) 골격 확정

### 3. 데이터 · 누수 방지 프로토콜
- `ecg-lab` 저장소에서 `PTB-XL`(21,837건) stratified patient-wise fold와 `Chapman-Shaoxing`(10,646건) · `MIT-BIH` DS1/DS2 분할 표 검증
- 샘플링 레이트(100Hz/500Hz vs 360Hz), 기저선 표류(baseline wander) 필터링, 다중 코호트 진단 라벨 매핑(SCP-ECG ↔ SNOMED-CT/AAMI) 표준화 스펙 고정
- `AGENTS.md` 경계 준수: 모든 전처리·모델 실험 코드는 `ehdbddl06001-ui/ecg-lab`에만 두고 MedKOS에는 요약·URL만 기록

### 4. Baseline · Ablation 실측
- 12유도 `PTB-XL` Teacher Baseline(Strodthoff benchmark `1D-ResNet` / `xresnet1d101`) 및 1·2유도 Student 단독 모델 학습(Colab)
- 증류 Student + 불확실성 기법 비교 Ablation: Softmax Max-Prob vs MC-Dropout vs Deep Ensemble vs Temperature-Scaled Split/Adaptive Conformal Prediction
- 독일(`PTB-XL`) → 중국(`Chapman-Shaoxing`) 및 `MIT-BIH` inter-patient 외부 코호트 Zero-shot · 소량 보정 평가 실행 및 결과 URL 연결

### 5. 통계 검정 · 그림/표
- Bootstrap 1,000회 95% 신뢰구간 + DeLong test(AUROC) + McNemar/paired bootstrap(Selective Risk 비교) 계산
- 연령·성별·유도 수·심박수 구간별 서브그룹 민감도 분석 및 실패 사례 파형 시각화(Grad-CAM / Saliency 파형 오버레이)
- 본문 핵심 그림 4종(아키텍처·증류 흐름, Risk–Coverage 곡선, 외부 코호트 Reliability Diagram, 사례 파형·기권 예시) 제작

### 6. 초고 작성 · 투고
- Methods(누수 방지·Conformal 정식화) → Results → Introduction → Discussion 순으로 영어 초고 작성
- TRIPOD+AI / CLAIM 보고 체크리스트 대조 및 재현 코드(`ecg-lab`) 정리·Tag 고정
- Cover Letter, Highlights, 권장 리뷰어 4인 목록 작성 후 투고

## 이번 주 15분 미션
- **[평일 15분]** 순환기/심전도 논문 2편을 `papers.html`에서 읽고 `🏆 트랙에 담기`로 이 트랙(`paper-prep-01`)에 2줄 메모와 함께 저장
- **[평일 15분]** `PTB-XL` Teacher → Lead I / Lead I+II Student 중 **단일 유도(Lead I)**를 Main으로 할지 **이중 유도(Lead I+II)** 비교를 기본 매트릭스로 둘지 아래 스레드에 결정 답변 남기기
- **[평일 15분]** `ailab-2026-0010`(MIT-BIH inter-patient `macro_f1: 0.3456`)과 `ailab-2026-0014`(PTB-XL 오픈 문제)을 훑고 라벨 하모니제이션에서 가장 까다로운 진단군 2개 메모하기
- **[주말 2시간]** `ehdbddl06001-ui/ecg-lab` 세션에서 `PTB-XL` + `Chapman-Shaoxing` 공통 리듬/전도/ST-T 매핑 표 및 Experiment Spec Markdown 확정

## 확정된 결정
- **Main 투고 1순위 트랙**: 본과 3학년 동안 실제 실험·코드·원고 완성의 주력 트랙을 트랙 1(ECG)로 고정한다(1주차 MIT-BIH `macro_f1` intra `0.8273` → inter `0.3456` 하락 실측에서 출발).
- **저장소 경계 엄수**: 실제 모델 학습 코드, 데이터 분할 스크립트, 실험 결과 JSON은 `ehdbddl06001-ui/ecg-lab`에만 두고, MedKOS에는 결정 사항 · 마일스톤 · 대화 스레드 · `ecg-lab` URL만 둔다.
- **오픈 데이터 재현성**: 별도 IRB 심사 없이 바로 내려받을 수 있는 PhysioNet 공개 코호트(`PTB-XL`, `Chapman-Shaoxing`, `MIT-BIH`) 3종을 사용한다.

## 아직 고민 중인 쟁점
- **유도 조합 범위**: 웨어러블 대표로 `Lead I` 단독(애플워치형) vs `Lead I + II` 이중 유도(간이 패치형) 중 주 실험 구성을 어떻게 가져갈지 비교 필요 (`Lead I + II` 병행 ablation이 리뷰어 방어에 유리할 수 있음).
- **라벨 공간 통일 수준**: `PTB-XL` 5개 superdiagnostic군 전체 vs 3개 코호트(`PTB-XL`, `Chapman-Shaoxing`, `MIT-BIH`) 교집합 부정맥/전도이상 공통 라벨 중 어느 쪽이 외부검증 N수와 임상 의미를 모두 살리는지 확인 필요.
- **Conformal 보정용 소량 타겟 데이터 허용 여부**: 순수 Zero-shot(레이블 0개) vs 타겟 병원 100~300건 캘리브레이션(Labelled Calibration Set) 비교를 본 논문에 어디까지 넣을지 정해야 함.

## 연구 대화 스레드
### Claude · 2026-12-09
트랙 1을 본과 3학년 **Main 논문**으로 잡은 것은 아주 현실적인 선택입니다. 이미 MedKOS에 1주차 `MIT-BIH` 실측(`intra 0.8273` → `inter 0.3456`, [ailab-2026-0010](file:///c:/Users/user/work/medkos-daily/content/ailab/logs/ailab-2026-0010.md))과 2주차 `PTB-XL` 퀘스트([ailab-2026-0014](file:///c:/Users/user/work/medkos-daily/content/ailab/quests/ailab-2026-0014.md))가 있어 **백지에서 출발하지 않기 때문**입니다.

제가 리뷰어 입장에서 지금 가장 먼저 고민하는 지점은 두 가지입니다. 첫째, `PTB-XL`은 5개 superdiagnostic(NORM/MI/STTC/CD/HYP) 중심이고 `Chapman-Shaoxing`·`MIT-BIH`는 부정맥·리듬 라벨 체계가 다릅니다. **리듬/부정맥 중심 공통 라벨**로 교차 검증을 깔끔하게 맞출지, 아니면 **PTB-XL 내 5군(유도 축소 + 캘리브레이션)**과 **부정맥 교차코호트(도메인 이동 + Conformal 기권)**를 Two-stage 실험으로 묶을지 설계가 중요합니다. 둘째, 임상 현장(순환기내과/응급실)에서 "어떤 부정맥을 절대 놓치면 안 되는지"를 Risk Weight에 반영할지 여부입니다.

- 다음 대화까지 5분만 써서 답해 주세요:
  1. 실제 임상 실습(또는 국시/USMLE 공부) 관점에서 **Smartwatch/단일 유도 ECG AI가 절대로 놓치면 안 된다(기권이든 확진이든 반드시 잡아야 한다)**고 생각하는 리듬/소견 2~3가지는 무엇인가요?
  2. 외부 병원 데이터(`Chapman-Shaoxing`)를 검증할 때 **완전 Zero-shot** 결과만 보일까요, 아니면 **타겟 병원 소량(예: 200건) 보정 곡선**을 함께 비교하는 실험까지 넣는 쪽이 더 끌리나요?

## 연결된 자료
- 실행 코드 저장소(경계 준수): [ehdbddl06001-ui/ecg-lab](https://github.com/ehdbddl06001-ui/ecg-lab)
- 공개 데이터셋: [PTB-XL](https://physionet.org/content/ptb-xl/) · [Chapman-Shaoxing](https://physionet.org/content/ecg-arrhythmia/) · [MIT-BIH](https://physionet.org/content/mitdb/)
- MedKOS 내부 출발점: `ailab-2026-0008`(1주차 intra 0.8273), `ailab-2026-0010`(inter 0.3456), `ailab-2026-0011`, `ailab-2026-0014`
