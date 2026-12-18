# 업그레이드 14 지시서 — 「v103 (2주차): 첫 번째 양방향 미니 트윈 — 약물유전 PK/PD 베이즈 갱신 & VVUQ (Phase 3 선행)」

이 문서는 **Codex v102–v105 2주차 실행용 마스터 지시서(v103)** 입니다.
`schemas/digital_twin_rules.md` 에서 정의한 디지털 트윈의 3대 최소 조건(**시변 상태 · 실측 기반 양방향 갱신 · 불확실성 전파 & VVUQ**)을 내과 약물 1~2종(와파린·반코마이신) PK/PD 시뮬레이터로 처음 구현합니다.

> **정정(2026-12-18) — 이 지시서대로 만든 첫 구현의 결함과 지금 상태**
> - 이 문서는 「1-컴파트먼트」 모형에 `INR` · `mcg/mL` 궤적을 요구하면서 **기준 모형 · 계수 · 지연 조건을 주지 않았다.** 그래서 첫 구현(`docs/twin-pkpd.js`)은 임의 단위의 노출을 만들어 실제 단위로 표시했고, 노출에 곧바로 반응하는 식이라 **와파린 첫 노출 24시간 뒤 INR 1.78** 을 냈다(실제는 2~3일 늦게 오른다).
> - 기준 사양 `schemas/pkpd_reference_models.md`(Goti 2018 반코마이신 2구획 · IWPC 2009 와파린 · 검증 케이스 V1~V3 · W1~W3)는 구현보다 뒤에 들어와 어느 문서에서도 가리키지 않았다. **PK/PD 를 다시 손대는 작업은 그 문서를 먼저 읽는다.**
> - 지금 구현은 여전히 **무차원 교육용 대리 모형**이다. ① 와파린 효과에 일차 지연(τ = 60 h)을 넣었고 ② 단위를 `INR 눈금` · `mcg/mL 눈금`(합성 눈금)으로 적는다. 기준 사양의 실제 모형과 검증 케이스는 **아직 구현하지 않았다.**
> - 아래 Task 2-1 은 이렇게 읽는다: 실제 단위(`INR` · `mcg/mL` · `mg`)는 기준 사양의 식 · 계수를 구현하고 검증 케이스를 `pipelines/test_pkpd_twin.py` 에 고정한 뒤에만 쓴다. 그 전에는 합성 눈금으로 적는다. 와파린 궤적은 어떤 모형이든 효과 지연을 가져야 한다(`test_warfarin_effect_lags_exposure`).

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 트윈 거버넌스: `schemas/digital_twin_rules.md`, `schemas/twin_state.schema.json`, `pipelines/test_twin_schema.py`
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 베이즈 & 연구 UI: `docs/constellation-bayes.js`, `docs/research.html`, `docs/research-app.js`, `docs/style.css`, `docs/sw.js`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **교육·시뮬레이션 한계 명시**: 모든 PK/PD 트윈 출력에는 `"합성/교육용 시뮬레이션이며 실제 임상 투약 결정에 사용할 수 없음"` 경고와 `privacy_tier: "synthetic_educational"` 을 강제한다.
2. **예측 구간(95% PI) 동반 필수**: 평균 곡선(`predicted_mean`) 단독 출력을 금지하고 항상 `pi_95_low <= predicted_mean <= pi_95_high` 를 반환한다.
3. **외부 CDN · npm JS 금지 & 색 토큰 규율**: 순수 JS + Canvas 2D 만 사용하며 색은 `docs/style.css` `:root` / `html[data-theme="dark"]` 에만 적는다.
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v102"` → `"medkos-v103"` 으로 올리고 `./twin-pkpd.js` 를 `SHELL` 에 추가하며 모든 `docs/*.html` `?v=` 를 `103` 으로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v103-pkpd-minitwin` 브랜치에서 수행한다.

---

## Task 2-1. 순수 JS 1-컴파트먼트 PK/PD + 약물유전(CPIC/PharmCAT) 엔진

**대상 파일**: `docs/twin-pkpd.js` (신규 `/* <pkpd-core> */`, `docs/sw.js` `SHELL` 등록), `pipelines/test_pkpd_twin.py` (신규, 고정 픽스처)

1. **약물유전 공변량 기반 1-컴파트먼트 PK/PD 코어 (`docs/twin-pkpd.js`)**:
   - 내과 파일럿 2종 구현:
     - **와파린(Warfarin)**: `CYP2C9`·`VKORC1` 대사/감수성 유전형 + 체중·나이·병용약 공변량 → 시간별 예상 `INR` 궤적 + 95% 예측구간
     - **반코마이신(Vancomycin)**: `eGFR`(CrCl)·체중·투여 간격 공변량 → 시간별 혈중농도 및 최저농도(trough) 궤적 + 95% 예측구간
   - 출력은 `schemas/twin_state.schema.json` 의 `simulations[]` 규격(`predicted_mean`, `pi_95_low`, `pi_95_high`, `unit`) 과 100% 호환되게 반환한다.

---

## Task 2-2. 실측값 입력 기반 양방향 베이즈 MAP 갱신 (L4→L2 루프)

**대상 파일**: `docs/twin-pkpd.js`, `pipelines/test_pkpd_twin.py`

1. **결정론적 베이즈 격자/MAP 사후 파라미터 갱신 (`updateWithObservation`)**:
   - 사용자가 특정 시점의 실측값(예: Day 3 `INR = 3.1` 또는 `trough = 18.4 mcg/mL`) 을 입력하면, 사전 분포(유전형+공변량 기반)를 사후 분포로 갱신하고 이후 구간의 `predicted_mean` 과 좁아진 `pi_95_low ~ pi_95_high` 를 재계산한다.
2. **VVUQ 실시간 산출 (`computeVvuqMetrics`)**:
   - `has_observed_update: true`, `mae`, `pi95_coverage`, `calibration_note` 를 계산해 `l4_verified_twin` 스키마 조건을 충족하는지 검증한다.

---

## Task 2-3. PK/PD 미니 트윈 UI & 성좌/정리본 연동

**대상 파일**: `docs/constellation-bayes.js`, `docs/research.html`, `docs/research-app.js`, `docs/style.css`, `docs/sw.js`, `docs/*.html`, `pipelines/test_sync_key.py`

1. **Canvas 2D 농도/INR 궤적 + 불확실성 밴드 UI**:
   - Feature Flag (`ENABLE_PKPD_MINITWIN`) 로 안전 제어되는 인터랙티브 위젯 구현: 사전 예측(점선+넓은 음영 밴드) vs 실측 입력 후 사후 갱신 곡선(실선+좁아진 밴드) 비교 표시.
   - 관련 `cn.*` 약리학·순환기·감염 정리본 바로가기 링크 연결.
2. **서비스 워커 & HTML 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v103"` 으로 올리고 `./twin-pkpd.js` 를 `SHELL` 에 등록하며 모든 `docs/*.html` `?v=` 를 `103` 으로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_twin_schema.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_pkpd_twin.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
