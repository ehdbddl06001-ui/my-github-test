# 업그레이드 8 지시서 — 「v97 (4주차): 성좌 통합 출제 · 단계별 임상 추론 시뮬레이터 · 신규 논문 Gap 자동 추적」

이 문서는 **Codex 4주차 실행용 마스터 지시서(v97)** 입니다.
1~3주차에 구축한 복습 통합 엔진, 논문 브리지·연구 공백 엔진, 근거 검증·30초 퀴즈 품질 시스템을 하나의 **통합 학습·임상 추론·연구 루프** 로 완성합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 성좌 전달 · 베이즈 추론: `docs/constellation-research.js`, `docs/constellation-bayes.js`, `docs/constellation-app.js`, `pipelines/export_constellation_web.py`
- 학습 · 퀴즈 · 연구 화면: `docs/app.js`, `docs/learn.js`, `docs/learn-store.js`, `docs/research-app.js`, `docs/sw.js`
- 워크플로 & 테스트: `.github/workflows/scrape-papers.yml`, `.github/workflows/landmark-papers.yml`, `pipelines/test_constellation.py`, `pipelines/test_research.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 적지 않는다.
2. **외부 CDN · npm JS 금지**: 순수 JS + Canvas 2D + Python 표준 라이브러리만 사용한다.
3. **Feature Flag 안전 격리**: 4주차의 대형 신규 UI 흐름은 각각 명시적 Feature Flag 로 온/오프 제어 가능하게 구현해 기존 학습 흐름을 깨뜨리지 않는다.
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v96"` → `"medkos-v97"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `97` 로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: 테스트는 고정 픽스처 + Node/Python 순수 함수만 사용하며, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v97-reasoning-research` 브랜치에서 수행한다.

---

## Task 4-1. 성좌 기반 타과목 통합 문제 출제기

**대상 파일**: `docs/constellation-research.js`, `docs/constellation-app.js`, `docs/app.js`, `docs/learn.js`, `pipelines/test_constellation.py`

1. **v93 전달 엔진 기반 통합 출제 코어 (`docs/constellation-research.js` `<cz-research-core>`)**:
   - `buildConstellationBridgeSession(anchorNodeId, index, questionIndex, quizIndex)` 순수 함수 구현:
     1) 선택한 약점 정리본(또는 기초 기전 허브)의 `verified` 기초 뿌리(`basic`) 탐색
     2) 동일 기초 뿌리를 공유하는 타과목 임상 정리본 매칭(`learningTransferPaths` 활용)
     3) 두 질환의 공통 기전 및 핵심 감별 포인트 요약 데이터 생성
     4) 양쪽 질환의 문항 DB(KMLE/USMLE) + 30초 감별 퀴즈를 묶어 5~8문항 통합 세션 구성
2. **UI 실행 & 성좌 약점 실시간 갱신 (`docs/constellation-app.js`, `docs/app.js`, `docs/learn.js`)**:
   - Feature Flag (`ENABLE_CONSTELLATION_BRIDGE_QUIZ`) 로 제어.
   - 풀이 완료 결과를 `MEDKOS_LEARN_STORE` 에 정상 답 사건으로 기록해 성좌 오답·약점 열지도(`wzStats`, `wzRootHeat`) 가 즉시 갱신되게 한다.
3. **고정 픽스처 테스트 (`pipelines/test_constellation.py`)**:
   - 타과목 연결 픽스처에서 공통 기전, 타과목 질환 매칭, 5~8문항 세션 생성이 결정론적으로 동작함을 검증한다.

---

## Task 4-2. 단계별 베이즈 임상 추론 시뮬레이터 MVP

**대상 파일**: `docs/constellation-bayes.js`, `docs/constellation-app.js`, `docs/style.css`, `pipelines/test_constellation.py`

1. **6단계 임상 추론 상태 머신 (`docs/constellation-bayes.js`)**:
   - 단계: `chief_complaint_history -> physical_exam -> ddx_ranking -> test_selection -> post_test_update -> diagnosis_treatment_feedback`.
   - 순수 JS 오즈 변환(`postOdds = preOdds * LR`)으로 검사 선택에 따른 사후확률(Post-test probability) 변화를 계산하고, 불필요한 검사 선택(비용·침습도) 여부를 추적한다.
2. **파일럿 증례 & 판단 과정 피드백 (`docs/constellation-app.js`)**:
   - Feature Flag (`ENABLE_CLINICAL_SIMULATOR`) 로 제어.
   - 결정론적 파일럿 증례 3건을 내장하고, 종료 시 각 단계별 확률 추정 오차와 복습해야 할 성좌 `cn.*` 노드 바로가기를 제공한다.
3. **Node 단위 테스트 (`pipelines/test_constellation.py`)**:
   - 경계 확률(0.01, 0.99), LR+/LR- 적용 사후확률, 6단계 상태 전이 무결성을 검증한다.

---

## Task 4-3. 신규 논문 자동 Gap 해소 스캐너 & 구조생물학/유전체 연구 슬롯 연동

**대상 파일**: `pipelines/export_constellation_web.py`, `.github/workflows/scrape-papers.yml`, `.github/workflows/landmark-papers.yml`, `docs/research-app.js`, `docs/sw.js`, `docs/*.html`, `pipelines/test_constellation.py`, `pipelines/test_research.py`

1. **신규 논문 자동 Gap 해소 탐지기 (`pipelines/export_constellation_web.py`)**:
   - `detect_gap_resolutions(gaps, recent_papers, paper_vecs)` 구현: 새로 수집된 논문이 기존 `researchGaps` 쌍 `(Paper A, Paper C)` 양쪽 모두와 높은 유사도/공유 개념 또는 동시 인용 단서를 보이면 `bridged_by_new_paper` 후보 알림을 `discoveries.gapResolutions[]` 로 출력한다.
   - `scrape-papers.yml` / `landmark-papers.yml` 에서 이미 `export_constellation_web.py` 를 재실행하므로, 새 논문 유입 시 자동으로 해상도 후보가 갱신되게 한다.
2. **구조생물학 · 유전체학 · 경로 메타 슬롯 (`docs/research-app.js`)**:
   - Research Gap 카드에 선택형 `molecularLinks`: `{ pdbIds, uniprotIds, genomicsIds, reactomePathways }` 슬롯을 추가하고, 클릭 시 `structbio.html`, `genomics.html`, RCSB PDB, UniProt, Reactome 외부 링크로 바로 이동하게 한다.
3. **서비스 워커 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v97"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `97` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_research.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
