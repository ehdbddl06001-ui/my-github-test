# 업그레이드 15 지시서 — 「v104 (3주차): GA4GH Phenopackets 시변 타임라인 · Late-Fusion 멀티모달 · 한국인 보정 (Phase 2 기반)」

이 문서는 **Codex v102–v105 3주차 실행용 마스터 지시서(v104)** 입니다.
고정된 DNA Prior 위에 시변 내과 표현형(`ECG`·검사·처방·배양)을 쌓고, 해석 가능한 **Late-Fusion 결합기**와 **한국인 집단(`KOVA 2`·`Korea4K`·BIKO) 보정 / VVUQ 리포트**를 구축합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 트윈 거버넌스: `schemas/digital_twin_rules.md`, `schemas/twin_state.schema.json`, `pipelines/test_twin_schema.py`
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 기존 트윈·연구 모듈: `docs/twin-cases.js`, `docs/twin-pkpd.js`, `docs/research.html`, `docs/research-app.js`, `docs/style.css`, `docs/sw.js`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **초기 Late Fusion 원칙**: 수만 명 이상 연계 코호트 확보 전까지 불투명한 엔드투엔드 딥러닝 결합기를 넣지 않는다. 각 층(코딩·비코딩·ECG)의 기여도와 신뢰구간이 그대로 보이는 해석 가능한 결합기만 사용한다.
2. **비코딩·한국인 한계 명시**: `AlphaGenome` 은 개인 유전체/임상용으로 검증되지 않았음을 명시하고, 유럽계 중심 라벨 vs 한국인 빈도(`KOVA 2`/`Korea4K`) 차이를 별도 경보로 드러낸다.
3. **색 값 하드코딩 금지 & 무의존 JS**: `docs/style.css` 토큰 블록 밖 색 하드코딩 금지, 순수 JS + Canvas 2D 만 사용.
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v103"` → `"medkos-v104"` 로 올리고 `./twin-timeline.js` 를 `SHELL` 에 추가하며 모든 `docs/*.html` `?v=` 를 `104` 로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v104-multimodal-cardio` 브랜치에서 수행한다.

---

## Task 3-1. GA4GH Phenopackets 호환 시변 타임라인 뷰어 (`docs/twin-timeline.js`)

**대상 파일**: `docs/twin-timeline.js` (신규 `/* <twin-timeline-core> */`, `docs/sw.js` `SHELL` 등록), `docs/research.html`, `docs/research-app.js`, `pipelines/test_multimodal_twin.py` (신규, 고정 픽스처)

1. **불변 유전 Prior vs 시변 표현형 분리 뷰**:
   - `schemas/twin_state.schema.json` 의 `genomic_prior` 와 `phenopacket_timeline[]` 을 시간축(`t0, t1, t2...`)으로 렌더링한다.
   - `ECG`(`qtc_ms`, `rhythm`, `ai_risk_score`), 혈액검사, 약물 투여, 배양/MIC 변화가 한눈에 보이고 `FHIR`/`OMOP` 매핑 코드를 표시한다.

---

## Task 3-2. 해석 가능한 Late-Fusion 멀티모달 결합기 & 불확실성 전파

**대상 파일**: `docs/twin-timeline.js`, `docs/research-app.js`, `docs/style.css`, `pipelines/test_multimodal_twin.py`

1. **순수 JS 로지스틱/베이즈 Late-Fusion 함수 (`computeLateFusionRisk`)**:
   - 입력 모달리티:
     - L1 코딩 변이 점수 (`AlphaMissense` + `ci_low/ci_high`)
     - L1 비코딩/조절 점수 (`AlphaGenome` 요약 슬롯 + `ci_low/ci_high`, 선택)
     - L2 시변 표현형 (`ECG` QTc / `ecg-lab` 딥러닝 위험 점수 + `ci_low/ci_high`)
   - 출력: 결합 위험 확률 + **전파된 불확실성 구간(`ci_low ~ ci_high`)** + 모달리티별 기여도(%) 막대 그래프.
   - **정정(2026-12-18)**: 가중치(코딩 0.35 · 비코딩 0.15 · ECG 0.50)는 자료로 추정하거나 검증한 값이 아니므로 출력은 **확률이 아니다.** 화면에는 「합성 결합 지수」(0~1)로 적고 퍼센트 · `CI` 표기를 쓰지 않는다. `ci_low ~ ci_high` 는 신뢰구간이 아니라 입력 구간 양 끝을 넣어 본 범위다(필드 이름은 스키마 호환 때문에 그대로 둔다). 처음 구현은 「교육용 결합 위험 확률 34.1 % · CI」로 보였다.

---

## Task 3-3. 한국인 집단 보정(`KOVA 2`/`Korea4K`/BIKO) & 시간 분할 VVUQ 리포트

**대상 파일**: `docs/twin-timeline.js`, `docs/research-app.js`, `docs/sw.js`, `docs/*.html`, `pipelines/test_multimodal_twin.py`, `pipelines/test_sync_key.py`

1. **한국인 보정 & Go/No-Go 상태 보드**:
   - `gnomAD v4.1` 대비 `KOVA 2` 빈도가 높은 변이(유럽계에선 희귀하지만 한국인에서 흔한 VUS 오분류 위험)를 자동 플래그한다.
   - `schemas/digital_twin_rules.md` 5장의 Phase 0 → Phase 4 Go/No-Go 진행 체크리스트를 표시한다.
2. **서비스 워커 & HTML 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v104"` 로 올리고 `./twin-timeline.js` 를 `SHELL` 에 등록하며 모든 `docs/*.html` `?v=` 를 `104` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_twin_schema.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_multimodal_twin.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_research.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
