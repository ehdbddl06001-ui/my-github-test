# `twin-lab` Phase 0 실행 설계서 — 심장 이온채널 변이 구조 기반 해석 평가

이 문서는 별도 실험 저장소(`twin-lab`, Colab 노트북 중심)에서 수행할 **Phase 0 최소 검증 실험**의 실행 사양서다.
원칙과 거버넌스는 [digital_twin_rules.md](../schemas/digital_twin_rules.md) 및 [twin_state.schema.json](../schemas/twin_state.schema.json) 을 따른다.

---

## 1. 연구 질문 및 범위 경계

- **핵심 질문**: 심장 이온채널 유전자 3종(**`KCNH2`**, **`SCN5A`**, **`KCNQ1`**)의 missense 변이에서 구조 기반 점수(`AlphaMissense`)와 구조 도메인·신뢰도(`pLDDT`) 정보가 `ClinVar` 임상 판정을 얼마나 정확히 구분하는가? 그리고 어떤 도메인·기전(기능 획득 vs 기능 소실)에서 오분류가 발생하는가?
- **용어 경계**: 이 단계의 산출물은 디지털 트윈 완성이 아니라 **「트윈을 위한 L1 변이 해석 층 평가」** 이다.
- **실행 환경**: Google Colab / 별도 `twin-lab` 저장소 (노트북 골격: `notebooks/twin_lab_phase0_ion_channels.ipynb`).

---

## 2. 공개 데이터 자원 및 출처 기록(Provenance)

| 자원 | 용도 | 공개 접근 경로 | 비고 |
|---|---|---|---|
| **ClinVar (GRCh38 VCF)** | 임상 판정 정답 라벨 · 심사 등급(`CLNREVSTAT`) | `https://ftp.ncbi.nlm.nih.gov/pub/clinvar/vcf_GRCh38/clinvar.vcf.gz` | 스트리밍 필터로 3개 유전자만 추출 |
| **AlphaMissense (hg38 TSV)** | 사전계산 코딩 missense 병원성 점수 | `https://storage.googleapis.com/dm_alphamissense/AlphaMissense_hg38.tsv.gz` | 배포 라이선스 조건 확인 및 기록 |
| **gnomAD v4.1** | 글로벌 집단 대립유전자 빈도(AF) | `https://gnomad.broadinstitute.org/` | 흔한 양성 변이 필터 기준 |
| **KOVA 2 / Korea4K** | 한국인 집단 빈도(유럽계 편향 점검) | `https://www.kobic.re.kr/kova/` / GigaScience DB | 한국인에서 흔한 VUS·오분류 탐지 |
| **AlphaFold DB API** | 잔기별 구조 신뢰도(`pLDDT`) | `https://alphafold.ebi.ac.uk/api/prediction/{uniprot}` | `Q12809`, `Q14524`, `P51787` |
| **UniProt REST API** | 막관통(TM)·기공(pore)·세포질 도메인 주석 | `https://rest.uniprot.org/uniprotkb/{uniprot}.json` | 도메인별 하위 분석 기준 |

- **필수 provenance 기록**: 노트북 실행 시 `results/provenance.json` 에 다운로드 일시(UTC), 원본 URL, 파일 SHA-256, Python·패키지 버전을 반드시 저장한다.

---

## 3. 1~8주차 실행 일정 및 산출물 (주 6~8시간 기준)

| 주차 | 작업 내용 | 핵심 산출물 |
|---|---|---|
| **1주** | Colab 환경 구성, `ClinVar`·`AlphaMissense` 스트리밍 필터 다운로드, AlphaFold DB / UniProt API 조회, `provenance.json` 기록 | `data/raw/*`, `results/provenance.json` |
| **2주** | 3개 유전자(`KCNH2`, `SCN5A`, `KCNQ1`) missense 추출, HGVS 정규화, ClinVar 라벨 정리(높은 심사 등급 vs 전체 민감도 구분) 및 `VUS` 분리 | `data/processed/variants_labeled.csv` |
| **3주** | `AlphaMissense` + `gnomAD v4.1` + `KOVA 2` + `pLDDT` + UniProt 도메인 병합 | `data/processed/phase0_master.csv` |
| **4주** | 전체·유전자별 `AUROC` + `PR-AUC` (1,000회 부트스트랩 95% CI), `ClinGen` PP3/BP4 임계값 민감도·특이도 계산 | **Table 1**, **Figure 1** |
| **5주** | 도메인별(`transmembrane`, `pore`, `cytoplasmic`) 하위 분석 및 `SCN5A` **GoF(LQT3) vs LoF(Brugada)** 기전 분리 분석 | **Table 2**, **Figure 2** |
| **6주** | 오분류(위양성/위음성) 사례 분석, 시간 분할(`temporal split`) 라벨 순환 방어, `REVEL` 등 비교 도구 대조 | **Table 3** |
| **7주** | `VUS` 점수 분포 및 재분류 후보 추출, 한국인 빈도(`KOVA 2`) 기준 유럽계 라벨 불일치 점검 | **Figure 3** |
| **8주** | `schemas/twin_state.schema.json` 호환 JSON 내보내기(`medkos_export/*.json`) + 검증 + 2쪽 요약 보고서/포스터 초안 | `results/medkos_export/*.json`, 2쪽 보고서 |

---

## 4. 6대 평가 함정 필수 방어 규약

1. **라벨 순환 방어**: `ClinVar` 최근 등록/재평가 변이만으로 시간 분할(`temporal split`) 서브셋을 따로 평가하고, 비교 도구(`REVEL` 등)의 학습셋 중복 여부를 보고한다.
2. **낮은 심사 등급 민감도 분석**: `review_stars >= 2` (2-star+) 집합과 전체 비충돌(`1-star+`) 집합 결과를 나란히 표기한다.
3. **위치 누수(Position Leakage) 방지**: 추가 보정 모델이나 교차검증을 돌릴 때 동일 아미노산 잔기 위치(`res_pos`)가 학습/평가에 나뉘지 않게 `GroupKFold(groups=res_pos)` 로 분할한다.
4. **클래스 불균형 대응**: `AUROC` 단독 보고를 금지하고 반드시 **`PR-AUC`** 와 양성 비율(prevalence)을 함께 적는다.
5. **기전 차이 분리**: `SCN5A` 등 동일 유전자 내 질환명/기능 단서(`LQT3` = GoF vs `Brugada` = LoF)를 분리해 성능 저하 원인을 정량화한다.
6. **집단 편향 점검**: `gnomAD` 대비 `KOVA 2` 에서 상대적으로 흔한 변이(`AF >= 0.001`)가 `ClinVar` 에서 병원성/VUS 로 잡히는 사례를 별도 표로 보고한다.

---

## 5. MedKOS 연동 계약 (Go / No-Go & `ingest_run.py`)

- Phase 0 완료 조건(Go 기준): **표 3종 · 그림 3종 · 2쪽 보고서 완성 + 결과 해석 한 문단 정리**.
- 출력 JSON (`results/medkos_export/phase0_ion_channels_twin_cases.json`) 은 반드시 `privacy_tier: "public_benchmark"`, `maturity_stage: "l1_variant_only"`, `ci_low <= score <= ci_high`, `korean_calibration_checked: true` 를 만족해야 하며, MedKOS 측 `pipelines/test_twin_schema.py` 검증을 통과한 뒤 `ingest_run.py` 규약으로만 반영한다.
- 만약 구조 기반 점수가 기능 획득(GoF) 변이 등에서 낮게 나오더라도 **실패가 아니라 원래 가설 ②→③의 한계를 정량화한 핵심 연구 결론**으로 기록하고 Phase 1(AlphaGenome 비코딩 확장) 또는 Phase 2(유전체+ECG 멀티모달) 근거로 넘긴다.
