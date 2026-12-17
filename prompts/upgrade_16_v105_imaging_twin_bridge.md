# 업그레이드 16 지시서 — 「v105 (4주차): `atlas3d` CT/MRI 익명 3D 해부·흉터 오버레이 & 내·외과 심장 트윈 브리지 (Phase 4 기반)」

이 문서는 **Codex v102–v105 4주차 실행용 마스터 지시서(v105)** 입니다.
내과 중심(L1 이온채널·L2 ECG·L3 PK/PD)으로 수직 관통한 심장 트윈 파이프라인에 **CT/MRI 기반 3D 해부·흉터·절제 마진(외과·시술 트윈, `TWIN-VT` 패러다임)** 을 연결해 내·외과 통합 확장 기반을 완성합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 트윈 거버넌스: `schemas/digital_twin_rules.md`, `schemas/twin_state.schema.json`, `pipelines/test_twin_schema.py`
- 3D 해부·병변 코드: `docs/atlas3d.html`, `docs/atlas3d-app.js`, `docs/atlas3d-data.js`, `docs/atlas3d-lesions.js`, `pipelines/export_atlas_lesions.py`, `pipelines/test_atlas_lesions.py`
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **원본 DICOM/PHI 절대 금지**: 공개 `docs/` 와 `content/` 에는 익명 벤치마크/합성 3D 기하 요약(`anatomical_geometry` 스키마)만 허용한다. 실제 환자/본인 CT·MRI 원본 파일은 절대 저장소에 넣지 않는다.
2. **기존 `atlas3d` 회귀 방지**: 기존 해부 아틀라스 및 병변 핀 기능이 훼손되지 않도록 신규 기능은 `Feature Flag (ENABLE_IMAGING_TWIN_BRIDGE)` 와 독립 모듈로 제어한다.
3. **색 값 하드코딩 금지 & 무의존 JS**: 순수 JS + Canvas 2D 만 사용하며 색은 `docs/style.css` `:root` / `html[data-theme="dark"]` 에만 적는다.
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v104"` → `"medkos-v105"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `105` 로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v105-imaging-twin-bridge` 브랜치에서 수행한다.

---

## Task 4-1. `atlas3d` 익명 벤치마크 CT/MRI 3D 해부·병변 오버레이 확장

**대상 파일**: `docs/atlas3d-lesions.js`, `docs/atlas3d-app.js`, `docs/atlas3d.html`, `docs/style.css`, `pipelines/test_atlas_lesions.py`, `pipelines/test_imaging_twin.py` (신규, 고정 픽스처)

1. **`anatomical_geometry` 슬롯 로더 (`docs/atlas3d-app.js`, `docs/atlas3d-lesions.js`)**:
   - `schemas/twin_state.schema.json` 의 `anatomical_geometry` (`modality: CT | MRI`, `lesion_volume_ml`, `scar_burden_pct`, `min_margin_mm`, `vessel_variant_notes`) 를 읽어 3D 아틀라스 위에 병변/흉터 영역과 혈관 인접 거리를 오버레이한다.
2. **안전 마진 & 혈관 거리 시뮬레이터**:
   - 절제/시술 안전 마진 슬라이더(mm)를 움직이면 인접 주요 혈관/전도로와의 거리 및 위험 구역을 실시간 계산한다.

---

## Task 4-2. 심장 수직 관통 통합 케이스 (`TWIN-VT`형: MRI 흉터 + ECG + 이온채널 변이)

**대상 파일**: `docs/atlas3d-app.js`, `docs/research-app.js`, `docs/twin-cases.js` (생성 스크립트 경유), `pipelines/export_twin_cases_web.py`, `pipelines/test_imaging_twin.py`

1. **내·외과 심장 통합 쇼케이스 (`Feature Flag: ENABLE_IMAGING_TWIN_BRIDGE`)**:
   - 심실빈맥 흉터 MRI 기하(`anatomical_geometry`) + `ECG` 시변 표현형 + 이온채널 변이(`genomic_prior`) + `VVUQ` 지표를 한 화면에서 교차 탐색할 수 있는 교육용 합성/벤치마크 통합 케이스를 구성한다.
   - `atlas3d.html` ↔ `structbio.html` ↔ `research.html` 간 심장 트윈 딥링크를 연결한다.

---

## Task 4-3. 내·외과 확장 준비도 & VVUQ 거버넌스 감사 마감

**대상 파일**: `pipelines/export_twin_cases_web.py`, `pipelines/test_twin_schema.py`, `docs/sw.js`, `docs/*.html`, `pipelines/test_sync_key.py`

1. **전체 트윈 자산 거버넌스 감사 (`--check`)**:
   - `export_twin_cases_web.py --check` 가 모든 트윈 번들 레코드에 대해 `validate_twin_case()` (`privacy_tier`, `uncertainty bounds`, `vvuq`) 를 강제 검증하도록 연결한다.
2. **서비스 워커 & HTML 최종 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v105"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `105` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_twin_schema.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_atlas_lesions.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_imaging_twin.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_structbio.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_research.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
