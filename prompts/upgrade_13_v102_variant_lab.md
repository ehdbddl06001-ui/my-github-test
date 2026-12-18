# 업그레이드 13 지시서 — 「v102 (1주차): 심장 이온채널 L1 변이 해석 랩 · `twin_state` 계약 연동 (Phase 0)」

이 문서는 **Codex v102–v105 1주차 실행용 마스터 지시서(v102)** 입니다.
`schemas/digital_twin_rules.md` 와 `schemas/twin_state.schema.json` 의 **내과 우선 수직 관통 전략(심장 이온채널 Phase 0)** 에 따라, 공개 벤치마크 데이터만으로 `KCNH2`, `SCN5A`, `KCNQ1` 변이의 구조 기반 해석 층(L1)을 구축합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 트윈 거버넌스: `schemas/digital_twin_rules.md`, `schemas/twin_state.schema.json`, `pipelines/test_twin_schema.py`
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `.github/workflows/tests.yml`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 구조생물학 & 적재 파이프라인: `content/structbio/targets.yaml`, `pipelines/fetch_structbio.py`, `pipelines/export_structbio_web.py`, `pipelines/ingest_run.py`, `docs/structbio-3d.js`, `docs/structbio-app.js`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **개인정보 차단**: 모든 케이스는 `privacy_tier: "public_benchmark"` 또는 `"synthetic_educational"` 만 허용한다. 실제 개인 VCF/DICOM/EMR 은 절대 커밋하지 않는다.
2. **용어 과장 금지**: L1 변이 점수 평가는 **"트윈을 위한 변이 해석 층"** 으로 표기하며 "디지털 트윈 완성"으로 과장하지 않는다.
3. **잔기·수치 지어내기 금지**: `content/structbio/targets.yaml` 에 추가하는 UniProt/PDB 번호와 `sites` 잔기 번호는 반드시 `fetch_structbio.py` / 실제 UniProt 서열 대조로 검증된 값만 적는다. 실험 수치는 `ingest_run.py` 경로를 통해서만 적재한다.
4. **색 값 하드코딩 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 적지 않는다.
5. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v101"` → `"medkos-v102"` 로 올리고, `twin-cases.js` 를 `DATA_RE` 에 등록하며 모든 `docs/*.html` `?v=` 를 `102` 로 맞춘다.
6. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
7. **브랜치 분리**: 코드 작업은 `codex/v102-variant-lab` 브랜치에서 수행한다.

---

## Task 1-1. `twin_state` 계약 연동 & `tests.yml` 게이트 등록

**대상 파일**: `.github/workflows/tests.yml`, `pipelines/export_twin_cases_web.py` (신규), `pipelines/publish.py`, `docs/sw.js`, `pipelines/test_variant_lab.py` (신규, 고정 픽스처)

1. **CI 게이트 연동 (`.github/workflows/tests.yml`)**:
   - 기존 코드 테스트 묶음에 `python pipelines/test_twin_schema.py` 를 추가해 모든 PR 에서 `schemas/digital_twin_rules.md` 와 `schemas/twin_state.schema.json` 위반을 자동 차단한다.
2. **트윈 케이스 번들 내보내기 (`pipelines/export_twin_cases_web.py`)**:
   - 공개 벤치마크·합성 케이스 JSON 을 `validate_twin_case()` 로 전수 검증한 뒤 경량 웹 번들 `docs/twin-cases.js` (`window.MEDKOS_TWIN_CASES`) 로 내보낸다(`publish.py` `BUNDLES` 및 `docs/sw.js` `DATA_RE` 등록).
   - 초기 내보내기에는 `KCNH2` / `SCN5A` / `KCNQ1` 공개 벤치마크 픽스처 케이스를 포함한다.

---

## Task 1-2. 심장 이온채널 3종(`KCNH2`, `SCN5A`, `KCNQ1`) `structbio` 표적 확장 & 도메인별 변이 3D 핀

**대상 파일**: `content/structbio/targets.yaml`, `docs/structbio-3d.js`, `docs/structbio-app.js`, `docs/style.css`, `pipelines/test_structbio.py`

1. **표적 등록부 확장 (`content/structbio/targets.yaml`)**:
   - 심장 이온채널 3종(`kcnh2` / UniProt `Q12809`, `scn5a` / UniProt `Q14524`, `kcnq1` / UniProt `P51787`)의 검증된 UniProt·PDB 정보와 도메인/주요 잔기(`transmembrane`, `pore`, `cytoplasmic`)를 등록한다(서열 미일치 시 `fetch_structbio.py` 가 자동 차단).
   - **정정(2026-12-18)**: 실험 구조(PDB)는 UniProt 교차참조 가운데 **단백질을 넓게 덮는 것 → 해상도가 좋은 것** 순으로 2개를 고른다(`fetch_structbio.pdb_rank`). 처음 구현은 ID 알파벳순 앞 2개를 골라 조각 구조가 잡혔다(KCNH2 → `1BYW` N말단 도메인 · `1UJL` 펩타이드, SCN5A → `2KBI` · `2L53`).
2. **도메인별 변이 3D 핀 & pLDDT × AlphaMissense 중첩 (`docs/structbio-3d.js`, `docs/structbio-app.js`)**:
   - 3D 뷰어에서 변이의 구조 도메인(`pore` · `transmembrane` · `cytoplasmic`)과 `l1_scores` 신뢰구간(`ci_low ~ ci_high`), `pLDDT` 값을 함께 오버레이한다.
   - `docs/style.css` 토큰 블록에만 필요한 색 변수를 추가한다.

---

## Task 1-3. Phase 0 변이 해석 대시보드 & `ingest_run.py` 결과 적재 브리지

**대상 파일**: `docs/structbio-app.js`, `docs/structbio.html`, `pipelines/ingest_run.py`, `docs/sw.js`, `docs/*.html`, `pipelines/test_variant_lab.py`

1. **Phase 0 평가 지표 · 함정 방어 대시보드 (`docs/structbio-app.js`)**:
   - `l1_variant_only` 케이스에 대해 AUROC + PR-AUC 병기, `ClinGen` PP3/BP4 보정 기준, **기전 분리(`SCN5A` GoF LQT3 vs LoF Brugada)**, `gnomAD v4.1` vs `KOVA 2` 한국인 빈도 대조, VUS 재분류 후보 요약을 표시한다.
   - 모든 수치는 `ingest_run.py` 규격의 실측 요약 메타데이터에서 읽으며, 비어 있으면 `"측정 대기"` 로 표시한다.
2. **서비스 워커 & HTML 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v102"` 로 올리고 `twin-cases.js` 를 `DATA_RE` 에 등록하며 모든 `docs/*.html` `?v=` 를 `102` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_twin_schema.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_structbio_web.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_structbio.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_variant_lab.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
