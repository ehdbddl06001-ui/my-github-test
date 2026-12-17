# 업그레이드 5 지시서 — 「v94 (1주차): 복습 시스템 통합 · 개인화 배분 · 통합검색 동기화」

이 문서는 **Codex 1주차 실행용 마스터 지시서(v94)** 입니다.
`AGENTS.md`와 `CLAUDE.md`의 2-Lane 규칙 및 CI 가드레일을 준수한 상태에서 3개 태스크를 순서대로 구현합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 복습·세션 코드: `docs/learn.js`, `docs/app.js`, `docs/weekly.js`, `docs/constellation-app.js`
- 검색·워크플로 코드: `pipelines/export_search_web.py`, `pipelines/export_constellation_web.py`, `.github/workflows/scrape-papers.yml`, `.github/workflows/landmark-papers.yml`
- 회귀 테스트: `pipelines/test_web_chunks.py`, `pipelines/test_constellation.py`, `pipelines/test_weekly_report.py`, `pipelines/test_weak_track.py`, `pipelines/test_focus_mode.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 토큰 블록 밖의 CSS/JS에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 적지 않는다.
2. **외부 CDN · npm JS 금지**: 순수 JS + Python 표준 라이브러리만 사용한다.
3. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` 의 `VERSION` 을 `"medkos-v93"` → `"medkos-v94"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 번호를 `94` 로 맞춘다(`test_sync_key.py` 가 검사한다).
4. **고정 픽스처 테스트 원칙**: `pipelines/test_*.py` 코드 테스트는 라이브 `content/` 를 전수 스캔하지 않고 고정 픽스처 + Node/Python 순수 함수 실행으로만 작성한다.
5. **Windows 인코딩**: 모든 파이썬 명령은 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 · 레인 분리**: 코드 변경은 `main` 에 직접 커밋하지 말고 `codex/v94-review-search` 브랜치에서 진행한 뒤 테스트 통과 후 PR/병합한다.
7. **지어내기 금지**: 존재하지 않는 `cn.*` ID, 가짜 문항 ID, 가짜 논문 메타데이터를 만들지 않는다.

---

## Task 1-1. 통합검색 실시간 동기화 수정 (1,073 → 1,079 누락 방지)

**대상 파일**: `.github/workflows/scrape-papers.yml`, `.github/workflows/landmark-papers.yml`, `pipelines/export_search_web.py`, `pipelines/test_web_chunks.py`

1. **워크플로 누락 단계 복구**:
   - `.github/workflows/scrape-papers.yml` 과 `.github/workflows/landmark-papers.yml` 의 `Rebuild related + constellation bundles` 단계에서 `python pipelines/export_concepts_web.py` 직후에 `python pipelines/export_search_web.py` 실행을 추가한다.
   - 두 워크플로의 `git add` 목록에 `docs/search-index.js` 와 `docs/whatsnew-index.js` 를 추가해 새 논문이 커밋될 때 통합검색과 새 자료 색인이 항상 함께 갱신되게 한다.
2. **정합성 검증 및 회귀 테스트 (`pipelines/test_web_chunks.py`)**:
   - 고정 문자열/구조 검증 테스트를 `pipelines/test_web_chunks.py` 에 추가해 두 워크플로(`scrape-papers.yml`, `landmark-papers.yml`)가 모두 `export_search_web.py` 를 호출하고 `docs/search-index.js` 및 `docs/whatsnew-index.js` 를 `git add` 에 포함하는지 확인한다.
   - `papers.js` 논문 수 == `constellation.js` 내 `paper` 노드 수 == `search-index.js` 논문 수 == `whatsnew-index.js` 논문 수를 검사하는 결정론적 헬퍼를 추가한다.
3. **인덱스 즉시 재빌드**:
   - `python pipelines/export_search_web.py` 를 실행해 누락된 최신 논문 6편(1,073 → 1,079)을 `docs/search-index.js` 및 `docs/whatsnew-index.js` 에 반영한다.

---

## Task 1-2. 홈·성좌·주간 리포트 복습 계산 단일화 (84 → 116 + 1 orphan)

**대상 파일**: `docs/learn.js`, `docs/constellation-app.js`, `docs/weekly.js`, `pipelines/export_constellation_web.py`, `pipelines/test_constellation.py`, `pipelines/test_weekly_report.py`

1. **불일치 원인 해소**:
   - 현재 홈(`docs/learn.js`)은 과거 풀이 기록에 `objective` 가 비어 있어도 최신 문항 DB의 `qid` 역추적으로 학습 목표를 복원하지만, 성좌(`docs/constellation-app.js` `<cz-wrong-core>` `wzStats`)는 `typeof e.objective === "string" && e.objective.indexOf("cn.") === 0` 인 사건만 읽어 32개+1개(정리본 미존재 1개)가 누락된다.
2. **경량 `qid -> objective` 매핑 내보내기 (`pipelines/export_constellation_web.py`)**:
   - `constellation.html` 이 전체 문항 본문을 읽지 않고도 레거시 풀이 기록의 목표를 복원할 수 있도록 `export_constellation_web.py` 가 결정론적이고 컴팩트한 `qidObjectives` (또는 필요한 `qid -> cn.*` 맵) 를 번들에 싣는다(`docs/constellation.js` 전체 2.5 MB 이하 유지).
3. **공유 순수 계산 통합 & `orphanObjectives` 추적**:
   - `docs/constellation-app.js` `<cz-wrong-core>` `wzStats(events, opts)` 가 `opts.qidMap` (및 `opts.knownNotes`) 를 받아 `docs/learn.js` `computeStates`/`computeSchedule` 과 동일한 fallback 규칙으로 목표를 복원하게 한다.
   - 정리본이 아직 없는 목표는 조용히 버리지 말고 `orphanObjectives` 목록/카운트로 명시적으로 반환·표시한다.
   - `docs/weekly.js` 도 동일한 `qid` fallback 및 복습 판정 규칙을 사용하도록 정렬한다(입력 `events` 배열 제자리 수정 금지).
4. **고정 픽스처 회귀 테스트 (`pipelines/test_constellation.py`, `pipelines/test_weekly_report.py`)**:
   - `objective` 가 빠진 레거시 `answer` 사건이 `qidMap` 으로 복원되고, 정리본이 없는 목표는 `orphanObjectives` 로 분리되며, 원본 `events` 배열이 변경되지 않음을 Node 단위 테스트로 검증한다.

---

## Task 1-3. 지연 복습 자동 배분 · 확신 오답 우선 · 성좌 군집 맞춤 출제

**대상 파일**: `docs/app.js`, `docs/learn.js`, `docs/constellation-app.js`, `docs/sw.js`, `docs/*.html`, `pipelines/test_weak_track.py`, `pipelines/test_focus_mode.py`, `pipelines/test_sync_key.py`

1. **지연 복습 기반 20분 세션 비율 자동 배분 (`docs/app.js` `<today-session>` `todayPlan`)**:
   - `todayPlan(due, fresh, n, opt)` 에 하위 호환 옵션(`opt.backlogMode`: `"auto" | "balanced" | "catchup"`, `opt.overdue30Count`)을 추가한다(`backlogMode` 미지정 시 기존 테스트 호환 동작 그대로 유지).
   - 20분(15문항) 기준 기본 추천:
     - 30일 이상 지연 목표 `< 15`: 복습 6 / 신규 9
     - 30일 이상 지연 목표 `15 ~ 49`: 복습 8 / 신규 7
     - 30일 이상 지연 목표 `>= 50`: 복습 10 / 신규 5
   - 홈 「오늘의 학습」 카드에 사용자가 원할 때 언제든 전환할 수 있는 명시적 토글(자동 추천 / 기본 6:9 / 집중 복습 10:5)을 제공한다.
2. **확신하고 틀린 문항(`conf === 3 && !ok`) 우선 배치 (`docs/app.js` `dueList`)**:
   - 복습 대상 정렬 시 `confWrong` 보유 목표·문항과 지연 일수(overdue days)가 큰 항목이 상위에 배치되도록 우선순위 점수를 적용한다.
3. **성좌 약점 군집 맞춤 복습 세트 (`docs/constellation-app.js` → `docs/app.js`)**:
   - 성좌 인스펙터/오답 지도에서 약점 군집을 선택했을 때 `🧠 이 약점 군집 복습 시작` 버튼을 누르면 `index.html?cluster_review=<cn_ids>` 로 이동해 해당 단원 문항 세트를 즉시 시작하게 한다.
4. **서비스 워커 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v94"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `94` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_search_web.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_web_chunks.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_weekly_report.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_weak_track.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_focus_mode.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
