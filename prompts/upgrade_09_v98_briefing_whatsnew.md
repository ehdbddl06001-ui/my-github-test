# 업그레이드 9 지시서 — 「v98 (1주차): 개인 맞춤 아침 브리핑 · 새 자료 읽음/제목 복구 · 관심 주제 구독」

이 문서는 **Codex v98–v101 1주차 실행용 마스터 지시서(v98)** 입니다.
v97까지 구축된 방대한 학습·성좌·연구 자산을 바탕으로, 앱을 열었을 때 **오늘 새로 들어온 자료 중 무엇이 내 오답·연구와 직결되는지** 즉시 파악할 수 있는 개인화 브리핑과 새 자료 동기화·구독 체계를 구현합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 새 자료 & 검색 색인: `pipelines/export_search_web.py`, `docs/whatsnew-app.js`, `docs/whatsnew.html`
- 홈 화면 & 학습 상태: `docs/index.html`, `docs/app.js`, `docs/learn-store.js`, `docs/learn.js`, `docs/style.css`
- 서비스 워커 & 테스트: `docs/sw.js`, `pipelines/test_web_chunks.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 두 블록 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 단 1건도 적지 않는다.
2. **외부 CDN · npm JS 금지**: 순수 JS + Canvas 2D + Python 표준 라이브러리만 사용한다.
3. **기기 내 연산 원칙**: 아침 브리핑·중요도 점수는 기기 내(`localStorage`, `MEDKOS_LEARN_STORE`) 데이터로만 계산해 개인 학습 이력이 불필요하게 외부로 노출되지 않게 한다.
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v97"` → `"medkos-v98"` 로 올리고, 새 JS(`docs/briefing.js`) 를 `SHELL` (`./briefing.js` 상대경로) 에 추가하며 모든 `docs/*.html` 의 `?v=` 를 `98` 로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: `pipelines/test_*.py` 코드 테스트는 고정 픽스처 + Node/Python 순수 함수만 사용하며, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v98-briefing-whatsnew` 브랜치에서 수행한다.

---

## Task 1-1. 새 자료 화면 논문 제목 복구 · ID/해시 기반 읽음 관리 · 수정 항목 구분

**대상 파일**: `pipelines/export_search_web.py`, `docs/whatsnew-app.js`, `pipelines/test_web_chunks.py`

1. **신규 논문 제목 누락 원인 수정 (`pipelines/export_search_web.py`)**:
   - 현재 `build_record(d)` 의 `subtopic = m.get("subtopic") or m.get("title") or ""` 는 논문 카드에 `subtopic`/`title` frontmatter 가 비어 있으면 빈 문자열이 되어, `whatsnew-app.js` 에서 과목명(`d.topic`)만 표시되는 문제가 있다.
   - `subtopic`/`title` 이 비어 있을 때 마크다운 본문의 첫 번째 `# ` 제목 줄에서 논문/문서 제목을 결정론적으로 추출하는 fallback 을 추가한다.
2. **수정 추적 필드 추가 (`build_whatsnew_record`)**:
   - `build_whatsnew_record(rec)` 에 경량 `updated`(수정일) 와 `hash`(정규화 본문+메타의 8자리 SHA-256) 를 추가해 신규 작성과 기존 정리본 수정을 구분할 수 있게 한다(검색 본문 `text`/`snippet` 은 계속 제외해 경량 유지).
3. **같은 날 추가 누락 방지 & `NEW` / `UPDATED` 구분 (`docs/whatsnew-app.js`)**:
   - 기존 날짜 문자열만 저장하던 `medkos_whatsnew_seen` 을 하위 호환 객체 `{ lastSeenAt, seenHashes: { [id]: hash } }` 로 업그레이드한다(기존 ISO 날짜 문자열이 저장돼 있어도 안전하게 마이그레이션).
   - 오전에 확인한 뒤 같은 날 오후에 추가된 자료나 기존 정리본이 수정되어 `hash` 가 바뀐 자료가 `NEW` / `UPDATED` 배지로 정확히 뜨도록 pure `<wn-core>` 판정 함수를 분리한다.
   - `TYPE_LABEL` 과 `openHref()` 에 `structbio` (`structbio.html`), `reasoning` (`constellation.html#node=...`) 을 추가한다.
4. **고정 픽스처 테스트 (`pipelines/test_web_chunks.py`)**:
   - 첫 `# ` 제목 fallback 추출, `seenHashes` 기반 당일 추가 및 수정(`UPDATED`) 판별, 레거시 날짜 문자열 마이그레이션을 테스트한다.

---

## Task 1-2. 개인 맞춤형 아침 브리핑 카드 & 기기 내 중요도 스코어링

**대상 파일**: `docs/briefing.js` (신규, `docs/sw.js` `SHELL` 등록), `docs/index.html`, `docs/app.js`, `docs/style.css`, `pipelines/test_briefing.py` (신규, 고정 픽스처)

1. **순수 JS 브리핑 스코어링 코어 (`docs/briefing.js` `/* <briefing-core> */`)**:
   - `computeMorningBriefing({ whatsnewDocs, seenState, learnEvents, learnStats, focusPeriods, savedPapers, researchGaps, subscriptions, now })` 구현:
     - 미확인 `whatsnew` 항목을 개인 중요도로 점수화:
       1) 최근 오답·미해소 약점 개념과 연결된 자료
       2) 반복 오답이 누적된 기초 기전(`wzRootHeat`)과 관련된 자료
       3) 현재 집중/실습 과목(`medkos_focus`)과 일치하는 자료
       4) 진행 중인 연구/저장 논문/`medkos_research_gaps` 와 연관된 논문
       5) 아직 한 번도 학습하지 않은 미개척 영역
     - 요약 카운트 산출: 새 정리본, 신규 문제, 신규 논문, 최근 오답 연결 자료, 진행 연구 연결 논문, 재검토 필요 항목.
2. **홈 화면 「오늘의 MedKOS」 카드 (`docs/index.html`, `docs/app.js`, `docs/style.css`)**:
   - 홈 최상단(오늘의 학습 카드 위 또는 인접 위치)에 브리핑 카드 렌더링.
   - 3개 빠른 실행 버튼 제공: `[5분 브리핑]`(상위 우선순위 자료 + 추천 이유 모달/드로어), `[오늘의 학습 시작]`, `[연구 업데이트]`(`research.html` / `whatsnew.html` 연결).
   - 새로 필요한 색 변수는 `docs/style.css` `:root` 와 `html[data-theme="dark"]` 에만 추가한다.
3. **고정 픽스처 Node 단위 테스트 (`pipelines/test_briefing.py`)**:
   - 오답 연결 자료 > 일반 신규 자료, 연구 주제 연결 논문 우선 정렬, 개인정보 외부 전송 없는 순수 함수 동작을 검증한다.

---

## Task 1-3. 관심 주제 구독 · 중요도별 선택적 알림 · 자동 수집 신선도 지표

**대상 파일**: `docs/briefing.js`, `docs/whatsnew-app.js`, `docs/index.html`, `pipelines/export_search_web.py`, `docs/sw.js`, `docs/*.html`, `pipelines/test_briefing.py`, `pipelines/test_sync_key.py`

1. **관심 주제 구독 저장소 (`localStorage.medkos_subscriptions`)**:
   - 사용자가 진료과·주제·자유 키워드(예: `심전도 및 부정맥`, `의료 AI`, `단백질 구조`, `유전체 변이`, `Clinical Reasoning`, 현재 실습과)를 등록·해제할 수 있는 구독 관리 UI 및 JSON 백업 호환 스키마를 구현한다.
2. **4단계 중요도별 알림 라우팅 (`classifyNotificationTier`)**:
   - `critical_retraction`: 기존 근거 철회/중대한 정정 → 최상단 우선 알림 배너
   - `research_direct`: 연구/구독 주제 직접 연결 논문 → 당일 아침 브리핑 고정
   - `wrong_linked`: 최근 오답 연결 자료 → 오늘의 복습 큐 연결
   - `general`: 일반 신규 자료 → 주간 요약 접힘 영역
3. **자동 수집 신선도 지표 (`pipelineHealth` in `pipelines/export_search_web.py`)**:
   - `whatsnew-index.js` 최상단에 콘텐츠 유형별(`kmle`, `usmle`, `imaging`, `paper`, `concept`, `structbio`, `reasoning`) 최신 날짜와 최근 7일 건수를 집계한 `pipelineHealth` 를 내보내 브리핑/새 자료 화면에서 누락 징후를 즉시 볼 수 있게 한다.
4. **서비스 워커 & HTML 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v98"` 로 올리고 `./briefing.js` 를 `SHELL` 에 등록하며, 모든 `docs/*.html` 의 `?v=` 를 `98` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_search_web.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_web_chunks.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_briefing.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
