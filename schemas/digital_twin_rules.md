# MedKOS 디지털 트윈 거버넌스 및 아키텍처 규칙 (`schemas/digital_twin_rules.md`)

이 문서는 MedKOS가 **유전체 · 단백질 구조 · 시변 임상 표현형(ECG·검사·처방·배양) · CT/MRI 3D 해부**를 연결하여 개인 맞춤 의료 디지털 트윈으로 발전할 때, 범위 폭발·과학적 과장·개인정보 유출·코드 충돌을 막기 위해 제정한 **장기 최상위 규칙 문서**다.

---

## 1. 핵심 철학 및 내과 우선 수직 관통 전략 (Internal-Medicine-First Vertical Slice)

1. **유전체는 트윈 자체가 아니라 사전정보(Prior)다**:
   - 고정된 DNA 서열은 평생 바뀌지 않는다. 실제 디지털 트윈은 시간에 따라 변하는 표현형(ECG, 혈액검사, 약물 처방, 배양/MIC, 영상)과 결합해 **실측 결과로 상태를 계속 갱신하고 의사결정에 쓰이는 양방향 루프**여야 한다.
2. **정상 단백질 구조 예측은 도구로만 활용한다**:
   - AlphaFold DB 등이 정상 구조를 이미 제공하고 있으므로, MedKOS는 새로운 단백질 구조 예측기 개발이 아니라 **구조를 입력 특징으로 쓰는 변이 해석(AlphaMissense + ClinGen 보정)** 과 **비암호화 조절 변이 해석(AlphaGenome + GTEx)** 에 집중한다.
3. **내과 우선 수직 관통 전략 (심장 1개 장기 집중)**:
   - 처음부터 내과 전 과목과 외과 CT/MRI 전 장기를 동시에 열면 데이터 접근·컴퓨팅·검증이 모두 막힌다.
   - **내과 축 우선 관통**: 심장 이온채널 변이(`KCNH2`, `SCN5A`, `KCNQ1`) → 시변 `ECG` → 약물유전(`CPIC`/`PharmCAT`) 기반 **단일 약물 PK/PD 베이즈 갱신 미니 트윈** 순서로 심장 1개 장기에서 L0→L4 수직 관통을 먼저 완수한다.
   - **외과/CT·MRI 수평 확장**: 심장 MRI 흉터/3D 기하(`TWIN-VT` 패러다임)와 `atlas3d` 경량 벤치마크 오버레이를 연결한 뒤, 타 장기로 확장한다.

---

## 2. 5층 시스템 아키텍처 (L0–L4)

| 층 | 이름 | 역할 | 표준 · 주요 도구 |
|---|---|---|---|
| **L0** | 데이터 · 표준 지식 | 공개 참조 자원 + MedKOS 지식 그래프 Prior | `gnomAD v4.1`, `ClinVar`, `ClinGen`, `KOVA 2`, `Korea4K`, `AlphaFold DB`, `ClinPGx`, `PTB-XL`, MedKOS `content/` |
| **L1** | 변이 · 기능 · 구조 해석 | 코딩/비코딩 변이 점수, 약물유전, 내성, 향후 영상 분할 | 코딩: `AlphaMissense`(+REVEL) / 비코딩: `AlphaGenome` / PGx: `PharmCAT` / 내성: `AMRFinderPlus` / 영상(후속): `nnU-Net`·`TotalSegmentator` |
| **L2** | 개인 상태 모델 | 유전 Prior + 시변 표현형 + (선택) 해부 기하 통합 | **`schemas/twin_state.schema.json`**, `GA4GH Phenopackets`, `VCF/HGVS`, `FHIR`/`OMOP CDM` 매핑 예약, 초기 **Late Fusion** 원칙 |
| **L3** | 기전 · 개입 시뮬레이션 | 개입("이 약·용량/절제면 어떻게 되나") 예측 | 내과: `PK/PD`, 심장 전기생리, `constellation-bayes` / 외과: 3D 해부 변이·흉터·안전 마진(mm) |
| **L4** | 검증 · 갱신 루프 (VVUQ) | 예측 vs 실측 오차 비교, 보정도 점검, 상태·불확실성 재계산 | Verification · Validation · Uncertainty Quantification (`pipelines/ingest_run.py` 실측 적재) |

- **멀티모달 융합 순서**: 초기 Phase 0–2에서는 데이터 규모가 작아도 기여도가 투명하게 보이는 **해석 가능한 Late Fusion** 을 사용한다. 수만 명 이상 연계 코호트가 확보되기 전에는 블랙박스 거대 모델을 금지한다.

---

## 3. 저장소 경계 및 개인정보·윤리 절대 규칙 (Privacy & Repo Boundary)

1. **공개 MedKOS vs 분리 실험 저장소 경계**:
   - **MedKOS (공개 정적 PWA)**: 표준 의학 지식, 공개 단백질/변이/해부 모델, 익명 벤치마크 또는 합성 교육용 케이스(`privacy_tier: public_benchmark | synthetic_educational`), 그리고 `pipelines/ingest_run.py` 를 거쳐 적재된 **검증 완료 요약 지표**만 포함한다.
   - **분리 실험 저장소 (`ecg-lab` 및 향후 `twin-lab`)**: 대용량 VCF 파싱, AlphaMissense/AlphaGenome/PharmCAT 실행, CT/MRI DICOM/NIfTI 자동 분할, 모델 학습, 기관 연계 코호트(UK Biobank, All of Us, 국가통합바이오빅데이터 BIKO) 분석을 담당한다.
2. **개인정보 및 민감정보 전면 차단 (Hard Block)**:
   - 본인 또는 환자의 실제 WGS/WES VCF, 실제 CT/MRI DICOM 원본, EMR/진료기록 등 **개인정보보호법상 민감정보 및 생명윤리법(IRB) 대상 데이터는 공개 MedKOS 저장소에 절대 커밋하지 않는다**.
   - `schemas/twin_state.schema.json` 의 `privacy_tier` 는 오직 `"public_benchmark"` 와 `"synthetic_educational"` 두 값만 허용하며, 검증기(`pipelines/test_twin_schema.py`)가 그 외 값이나 개인 식별자 유입을 차단한다.
   - 실제 개인 데이터나 저작권 자료를 로컬에서 다뤄야 할 때는 `.gitignore` 로 보호되는 `.private/` 또는 IRB 승인 기관 분석 플랫폼 내부에서만 처리한다.

---

## 4. 디지털 트윈 최소 정의 · 용어 과장 금지 · VVUQ 계약

1. **용어 과장 금지**:
   - L1 변이 점수 평가(`l1_variant_only`) 단계에 "디지털 트윈 완성"이라는 표현을 쓰지 않는다. 반드시 **"트윈을 위한 변이 해석 층"** 으로 범위를 정확히 표기한다.
2. **디지털 트윈 최소 정의 (`maturity_stage: l4_verified_twin` 진입 요건)**:
   - ① **시변 상태 갱신**: 고정 DNA 외에 시간축 표현형(`phenopacket_timeline`) 보유
   - ② **실측 기반 양방향 갱신**: 실측값 관측 후 상태·파라미터 재추정(`vvuq.has_observed_update === true`)
   - ③ **불확실성 전파 & VVUQ**: 점 추정치 단독 출력 금지 — 모든 L1/L2/L3 예측에 신뢰구간/예측구간(`ci_low <= score <= ci_high`, `pi_95_low <= predicted_mean <= pi_95_high`)과 보정도(Brier/ECE/MAE/적중률)를 동반
3. **평가 함정 6대 방어 의무**:
   - **라벨 순환**: 비교 도구의 학습셋 중복을 점검하고 최근 등록 변이 시간 분할(temporal split)을 병행한다.
   - **낮은 심사 등급**: ClinVar 높은 심사 등급과 전체 등급 민감도 분석을 함께 보고한다.
   - **위치 누수**: 결합 모델 검증 시 동일 아미노산 위치·도메인 단위로 분할한다.
   - **클래스 불균형**: AUROC 만 단독 보고하지 않고 PR-AUC 를 반드시 함께 보고한다.
   - **기전 차이 분리**: 동일 유전자라도 기능 소실(LoF)과 기능 획득(GoF)을 분리 분석한다(예: `SCN5A` Brugada vs LQT3).
   - **집단 편향**: 유럽계 중심 라벨의 한계를 명시하고, 한국인 코호트(`KOVA 2`, `Korea4K`, 향후 BIKO) 빈도·보정 결과를 별도로 기록한다.

---

## 5. 단계별 진입 조건 (Go / No-Go Stage Gates)

| 단계 | 범위 | 진입/완료(Go / No-Go) 기준 |
|---|---|---|
| **Phase 0 (v102)** | `KCNH2`·`SCN5A`·`KCNQ1` 공개 데이터 변이 해석 | 표 3·그림 3·해석 보고서 완성, 도메인별·GoF/LoF·KOVA 2 비교 완료 |
| **Phase 1 (v102–103 후속)** | 비코딩 `AlphaGenome` 확장 또는 AMR 규칙·ML 비교 | 단일 확장 과제 완료 및 지도교수·협력 연구실 검토 |
| **Phase 2 (v104)** | 유전체 + 시변 `ECG` 멀티모달 Late Fusion | 시간 분할 검증에서 유전+ECG 결합이 단독 모델 대비 개선 + 한국인 보정 점검 |
| **Phase 3 (v103)** | 단일 약물(와파린·반코마이신 등) PK/PD 양방향 미니 트윈 | 실측값 입력 시 베이즈 갱신 + 예측 대 실측 오차/95% 예측구간 적중률(VVUQ) 충족 |
| **Phase 4 (v105+)** | CT/MRI 익명 3D 해부·흉터·절제 마진 결합 및 전향 검증 | 익명 벤치마크 3D 기하 통합 + IRB·SaMD 규제 경로 검토 |
