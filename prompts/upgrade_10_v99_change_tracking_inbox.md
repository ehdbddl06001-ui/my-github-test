# 업그레이드 10 지시서 — 「v99 (2주차): 지식 변경 추적 · 외부 자료 통합 수집함 · 다중 세션 이어풀기/백업」

이 문서는 **Codex v98–v101 2주차 실행용 마스터 지시서(v99)** 입니다.
의학 정리본이 최신 지침·근거로 바뀔 때 **무엇이 어떻게 변했는지 비교·재복습**하고, 외부에서 발견한 논문·PDF·메모를 **저작권/비공개 경계를 지키며 수집**하며, 여러 학습 세션을 **기기 간 이어서 풀 수 있는** 기반을 구축합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `schemas/frontmatter.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 정리본·근거·필기: `pipelines/concepts.py`, `pipelines/export_evidence_audit.py`, `docs/learn.js`, `docs/ink.js`
- 세션·동기화 코드: `docs/app.js` (`PROG_KEY = "medkos_quiz_progress"`), `docs/tracks-sync.js`, `docs/learn-store.js`, `docs/sw.js`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 적지 않는다.
2. **저작권·비공개 자료 경계 엄수**: 외부 자료 수집함에 들어온 유료 PDF, 강의 슬라이드, 캡처 문항 원문은 반드시 `.private/inbox/` 에만 격리 저장한다(`.gitignore` 유지). 공개 `content/` 나 `docs/` 에는 허용된 메타데이터만 `needs_human_review: true` 와 함께 반영한다.
3. **기존 필기 무손실 보존**: 정리본이 수정되어도 `docs/ink.js` 의 기존 판 스냅샷(`doc.n`) 위 필기는 밀리거나 지워지지 않아야 하며, 새 판에서 바뀐 문장/절만 강조한다.
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v98"` → `"medkos-v99"` 로 올리고, 새 JS(`docs/inbox-drawer.js`, `docs/sessions.js`) 를 `SHELL` (`./...`) 에, `knowledge-changes.js` 를 `DATA_RE` 에 등록하며 모든 `docs/*.html` `?v=` 를 `99` 로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v99-change-tracking-inbox` 브랜치에서 수행한다.

---

## Task 2-1. 지식 변경 추적 시스템 (6종 변경 비교 · 필기 보존 · 근거 변경 자동 재복습)

**대상 파일**: `pipelines/export_knowledge_changes.py` (신규), `pipelines/concepts.py`, `pipelines/publish.py`, `docs/learn.js`, `docs/ink.js`, `docs/briefing.js`, `docs/sw.js`, `pipelines/test_knowledge_changes.py` (신규, 고정 픽스처)

1. **변경 추적 번들 생성기 (`pipelines/export_knowledge_changes.py`)**:
   - 정리본의 절별 해시와 선택형 `change_log` 메타데이터를 읽어 `docs/knowledge-changes.js` (`window.MEDKOS_KNOWLEDGE_CHANGES`) 를 결정론적으로 내보낸다(`publish.py` `BUNDLES` 및 `sw.js` `DATA_RE` 등록).
   - 6종 변경 유형 지원:
     - `guideline_update` (진료지침 개정: 기존 권고 vs 변경 권고)
     - `new_evidence` (새로운 근거: 추가 논문/출처)
     - `diagnostic_criteria` (진단 기준 변경: 전후 비교)
     - `treatment_order` (치료 순서/의사결정 경로 변경)
     - `retraction_correction` (논문 정정·철회 영향)
     - `exam_vs_clinical_diff` (KMLE·USMLE·실제 임상 기준 차이)
2. **근거 변경 자동 재복습 & 필기 보호 (`docs/learn.js`, `docs/ink.js`, `docs/briefing.js`)**:
   - 이미 학습/완료한 정리본이라도 최근 학습일 이후 중대한 변경(`change.date > lastStudiedDay`)이 있으면 `learn.js` 가 자동으로 재복습 후보(`reReviewReason: "knowledge_changed"`) 로 올리고 아침 브리핑에도 반영한다.
   - 정리본 보기·필기 화면에서 변경 전/후 비교 배지 및 바뀐 문장/절 강조를 표시하되, 기존 `docs/ink.js` `doc.n` 필기 스냅샷 보존 규칙을 손상시키지 않는다.
3. **고정 픽스처 테스트 (`pipelines/test_knowledge_changes.py`)**:
   - 6종 변경 유형 파싱, `lastStudiedDay` 이전/이후 재복습 큐 진입 판정, 기존 `concepts.py` 계약 호환을 검증한다.

---

## Task 2-2. 외부 자료 통합 수집함 (External Intake Inbox — 공개/비공개 경계 준수)

**대상 파일**: `pipelines/intake_inbox.py` (신규 CLI), `docs/inbox-drawer.js` (신규, `docs/sw.js` `SHELL` 등록), `docs/whatsnew.html`, `docs/research.html`, `pipelines/test_intake_inbox.py` (신규, 고정 픽스처)

1. **수집함 CLI 파이프라인 (`pipelines/intake_inbox.py`)**:
   - 지원 입력 유형: `pmid`, `doi`, `paper_url`, `pdf`, `lecture_note`, `memo`, `captured_question`.
   - 6단계 처리 서브커맨드(`add`, `import-json`, `analyze`, `list`, `promote --dry-run/--apply`):
     1) 기존 `content/` 와 PMID/DOI/제목 기준 중복 및 판본 검사
     2) 메타데이터(제목·저자·출처·발행일) 정규화 추출
     3) 기존 `cn.*` 정리본 및 성좌 노드 연결 후보 매칭
     4) 비공개 검토함 `.private/inbox/<item_id>.json` 저장(원본 PDF·강의자료는 `.private/inbox/assets/` 에만 보관)
     5) 공개 반영(`promote`) 시에는 저작권 원문을 제외하고 허용된 메타데이터 초안(`needs_human_review: true`) 만 생성한다.
2. **웹 빠른 수집 드로어 (`docs/inbox-drawer.js`)**:
   - `whatsnew.html` 및 `research.html` 에서 열 수 있는 경량 수집함 드로어: PMID/DOI/URL/메모 입력 → `localStorage.medkos_local_inbox` 저장 → `intake_inbox.py import-json` 용 JSON 내보내기 지원.
3. **고정 픽스처 테스트 (`pipelines/test_intake_inbox.py`)**:
   - 중복 탐지, `.private/inbox/` 격리 저장, 저작권 파일(`pdf`/`lecture_note`/`captured_question`)의 공개 경로 유출 차단, `needs_human_review: true` 강제 여부를 검증한다.

---

## Task 2-3. 다중 학습 세션 이어서 풀기 + 기기 간 동기화 & 전체 백업/복구

**대상 파일**: `docs/sessions.js` (신규 순수 `<sessions-core>`, `docs/sw.js` `SHELL` 등록), `docs/app.js`, `docs/tracks-sync.js`, `docs/index.html`, `docs/sw.js`, `docs/*.html`, `pipelines/test_sessions.py` (신규, 고정 픽스처), `pipelines/test_sync_key.py`

1. **다중 세션 매니저 (`docs/sessions.js` `/* <sessions-core> */`, `docs/app.js`)**:
   - 기존 단일 키 `medkos_quiz_progress` 를 하위 호환으로 마이그레이션하면서 다중 세션 저장소(`medkos_sessions_v2`) 로 확장한다.
   - 6종 세션 동시 유지 및 재개 지원: `kmle`, `usmle`, `imaging`, `constellation_bridge`, `clinical_sim`, `reading`(논문·정리본 읽던 위치).
   - 홈 화면(`index.html`) 에 「▶ 이어서 풀기」 다중 세션 카드를 표시해 PC·태블릿·모바일 전환 시 바로 복귀하게 한다.
2. **기기 간 세션 동기화 & 전체 JSON 백업/복구 (`docs/sessions.js`, `docs/tracks-sync.js`)**:
   - 기존 동기화 키 체계를 해치지 않으면서 다중 세션·구독(`medkos_subscriptions`)·Research Gap(`medkos_research_gaps`)·읽기 기록(`medkos_paper_reading`) 을 포함하는 **전체 백업 내보내기 / 가져오기(유효성 검증 + 미리보기)** 기능을 제공한다.
3. **서비스 워커 & HTML 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v99"` 로 올리고 `./inbox-drawer.js`, `./sessions.js`, `knowledge-changes\.js` 를 등록하며 모든 `docs/*.html` `?v=` 를 `99` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_knowledge_changes.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_knowledge_changes.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_intake_inbox.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sessions.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
