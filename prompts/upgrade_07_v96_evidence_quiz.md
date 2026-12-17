# 업그레이드 7 지시서 — 「v96 (3주차): 근거 검증 대시보드 · P0-54 우선순위 큐 · 30초 퀴즈 질적 개선」

이 문서는 **Codex 3주차 실행용 마스터 지시서(v96)** 입니다.
`--audit` 결과(원문 미대조 95개 중 오답 연관 80개, 30초 퀴즈 차용 오답 773/867개, 교집합 P0 54개)를 체계적으로 해소하기 위한 대시보드·스키마·검수 CLI를 구축합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 정리본·근거 파이프라인: `pipelines/concepts.py`, `pipelines/check_sources.py`, `pipelines/paper_evidence.py`, `pipelines/learning_log.py`
- 30초 퀴즈 & 학습 UI: `docs/learn.js`, `docs/style.css`, `docs/sw.js`, `pipelines/test_learning_books.py`, `pipelines/test_constellation.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 적지 않는다.
2. **표현 중립성 & 의학적 사실 보호**: 원문 미대조 표시는 "의학적 오류 확정"이 아니라 반드시 **"원문 대조 대기"** 로 표시한다. AI가 임의로 의학적 근거·DOI·PMID 를 지어내지 못하게 `needs_human_review: true` 게이트를 강제한다.
3. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v95"` → `"medkos-v96"` 으로 올리고, 새 HTML/JS/CSS 가 생기면 `docs/sw.js` `SHELL` 및 `DATA_RE`, `test_constellation.py` `NAV_PAGES`, 모든 `docs/*.html` `?v=96` 을 함께 동기화한다.
4. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
5. **브랜치 분리**: 코드 변경은 `codex/v96-evidence-quiz` 브랜치에서 수행한다.

---

## Task 3-1. 근거 검증 우선순위(P0-54) 추출 파이프라인

**대상 파일**: `pipelines/export_evidence_audit.py` (신규), `pipelines/concepts.py`, `pipelines/publish.py`, `pipelines/test_evidence_audit.py` (신규, 고정 픽스처)

1. **우선순위 교집합 산출기 (`pipelines/export_evidence_audit.py`)**:
   - `concepts.py` 의 감사 데이터(원문 미대조 마커, 출처 미대조 항목, `review_status`), `state/source_checks.json`, `learning_log.load_all()`(복습 도래·오답 연관), 30초 퀴즈 `checks[].d` 보유 수를 결합해 정리본별 검증 우선순위 점수를 계산한다.
   - `복습 예정/오답 연관 ∩ 원문 미대조 보유 ∩ 30초 퀴즈 자체 오답 보기 부족` 교집합을 `priority_tier: "P0_critical_54"` 로 태깅한다.
   - 컴팩트 웹 번들 `docs/evidence-audit.js` (`window.MEDKOS_EVIDENCE_AUDIT`) 를 생성하고 `pipelines/publish.py` `BUNDLES` 와 `docs/sw.js` `DATA_RE` 에 등록한다.
2. **하위 호환 메타데이터 확장 (`pipelines/concepts.py`)**:
   - 정리본 frontmatter/본문에서 선택형 필드(`guideline_diff`, `retraction_status`, `verification_log`) 를 오류 없이 파싱·유지한다(기존 정리본 계약 깨짐 금지).
3. **고정 픽스처 테스트 (`pipelines/test_evidence_audit.py`)**:
   - 3개 조건 교집합이 `P0_critical_54` 로 정확히 분류되고, 기존 `concepts.py` 계약 검증에 오류 0건을 유지하는지 테스트한다.

---

## Task 3-2. 근거 검증 대시보드 UI

**대상 파일**: `docs/evidence.html` (신규 또는 기존 페이지 통합), `docs/evidence-app.js` (신규), `docs/style.css`, `docs/sw.js`, `pipelines/test_constellation.py`, `pipelines/test_sync_key.py`

1. **대시보드 기능 구현**:
   - 필터 탭: `[P0 우선 보강(54)] [오답 연관 미대조] [원문 대조 대기] [진료지침 차이] [논문 정정·철회 추적]`.
   - 각 정리본 카드에 교과서 본문 대조 완료율, `review_status` 배지, 최신 진료지침 vs 교과서 차이 메모, 논문 정정/철회 상태(`clean | corrected | concern | retracted`), 검증 변경 이력 타임라인을 표시한다.
   - 미대조 표시는 반드시 **"원문 대조 대기"** 문구를 사용한다.
   - `index.html?concept=<id>` 및 학습서 필기 링크로 바로 연결한다.
2. **내비게이션 · PWA · 테마 규약 준수**:
   - 새 페이지를 추가할 경우 `docs/sw.js` `SHELL` (상대경로 `./evidence.html`, `./evidence-app.js`) 과 `pipelines/test_constellation.py` `NAV_PAGES`, `theme.js` 선로딩 순서를 모두 맞춘다.

---

## Task 3-3. 30초 퀴즈 고품질 오답 보기 스키마 & P0-54 워크팩 CLI

**대상 파일**: `docs/learn.js`, `pipelines/concepts.py`, `pipelines/quiz_workpack.py` (신규), `docs/sw.js`, `docs/*.html`, `pipelines/test_learning_books.py`, `pipelines/test_quiz_workpack.py` (신규, 고정 픽스처)

1. **구조화된 오답 보기 스키마 (하위 호환)**:
   - 정리본 `checks[].d` 항목이 기존 문자열뿐 아니라 객체 `{ text, trap_type, rationale }` 도 허용하도록 `pipelines/concepts.py` 와 `docs/learn.js` `quizOptions(c, i)` 를 확장한다.
   - `trap_type`: `similar_disease | wrong_indication | wrong_workup_order | patient_condition_shift`.
2. **퀴즈 런타임 품질 등급 및 감별 해설 (`docs/learn.js`)**:
   - `quizOptions(c, i)` 반환 메타데이터에 `quality`: `"authored"` (자체 보기 3개+) / `"hybrid"` (1~2개 + 차용 폴백) / `"borrowed"` (전부 차용) 를 부여한다.
   - 오답 선택 또는 해설 확인 시 해당 보기의 `trap_type` 배지와 감별 `rationale` 을 표시한다.
   - `concepts.py --audit` 출력에 `authored / hybrid / borrowed` 집계 요약을 추가한다.
3. **P0-54 감별 오답 검수 워크팩 CLI (`pipelines/quiz_workpack.py`)**:
   - `scaffold --p0-only`: P0 우선 정리본의 기존 퀴즈와 본문 핵심 문맥을 묶어 4가지 `trap_type` 슬롯 + `needs_human_review: true` 가 들어간 JSON 워크팩을 생성한다.
   - `validate` 및 `apply --dry-run`: `needs_human_review: true` 가 남아 있거나 `rationale` 이 비어 있으면 병합을 거부한다.
4. **서비스 워커 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v96"` 으로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `96` 으로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/concepts.py --audit
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_learning_books.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_evidence_audit.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_quiz_workpack.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
