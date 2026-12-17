# 업그레이드 11 지시서 — 「v100 (3주차): 내 지식의 빈칸 지도 · 오답 원인 7종 재출제 · 실습 진료과 집중 모드」

이 문서는 **Codex v98–v101 3주차 실행용 마스터 지시서(v100)** 입니다.
아직 한 번도 풀지 않은 미개척 영역까지 드러내는 **7차원 지식 빈칸 지도**, 틀린 이유에 맞춘 **7종 오답 원인별 재출제**, 그리고 본3·4 병원 실습에 최적화된 **실습 진료과 집중 모드**를 구축합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 성좌 & 분석: `docs/constellation-research.js`, `docs/constellation-app.js`, `docs/analytics.js`, `docs/evidence-audit.js`
- 학습 신호 & 집중 과목: `docs/app.js` (`FOCUS_KEY = "medkos_focus"`, `todayPlan`), `docs/learn.js`, `docs/constellation-bayes.js`, `pipelines/learning_log.py`
- 회귀 테스트: `pipelines/test_constellation.py`, `pipelines/test_answer_signals.py`, `pipelines/test_learning_store.py`, `pipelines/test_focus_mode.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 적지 않는다.
2. **하위 호환 & 집계 오염 방지**: `medkos_focus` 와 `learning_log` 이벤트 확장 시 기존 필드 및 두 칸 비교(`trackStats`) 격리 규칙(`CLAUDE.md` 「집중 과목」 규칙) 을 깨뜨리지 않는다.
3. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v99"` → `"medkos-v100"` 으로 올리고, `./clerkship.js` 를 `SHELL` 에 추가하며 모든 `docs/*.html` `?v=` 를 `100` 으로 맞춘다.
4. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
5. **브랜치 분리**: 코드 작업은 `codex/v100-gap-map-clerkship` 브랜치에서 수행한다.

---

## Task 3-1. 내 지식의 빈칸 지도 (7차원 커버리지 & 맹점 지도)

**대상 파일**: `docs/constellation-research.js`, `docs/constellation-app.js`, `docs/analytics.js`, `docs/style.css`, `pipelines/test_constellation.py`

1. **순수 7차원 빈칸 분석기 (`computeKnowledgeBlankMap` in `docs/constellation-research.js` `<cz-research-core>`)**:
   - 다음 7가지 지표를 과목(토픽)·단원별로 결정론적으로 계산한다:
     1) 전체 교육과정 대비 학습 범위(`coveragePct`)
     2) 아직 한 번도 풀지 않은 단원(`unseenCount` / 목록)
     3) 정답률은 높으나 확신도가 낮은 단원(`fragileMastery`: 정답률 높음 & 평균 `conf <= 1` 또는 낮은 확신 비율 높음)
     4) 풀이 시간이 긴 단원(`slowUnits`: `ms` 중앙값 상위/임계 초과)
     5) 반복 오답이 발생하는 기초 기전(`repeatedBasicMechanisms`, `wzRootHeat` 연동)
     6) 임상 지식(`concept`)과 연결되지 않은 기초의학(`unlinkedBasicCount`)
     7) 근거 검증이 부족한 영역(`unverifiedEvidenceCount`, `evidence-audit` 연동)
   - 과목별 요약 행(`영역 | 학습 범위 | 이해도 | 추천 행동`) 을 산출한다.
2. **UI 시각화 (`docs/constellation-app.js`, `docs/analytics.js`, `docs/style.css`)**:
   - 성좌 상단에 `"🗺 지식 빈칸 지도"` 토글 및 과목별 커버리지/이해도/추천 행동 요약 테이블을 렌더링하고, 클릭 시 해당 미개척/취약 단원 학습으로 바로 연결한다.
3. **고정 픽스처 Node 테스트 (`pipelines/test_constellation.py`)**:
   - 7개 차원 지표 계산 및 "고정답률·저확신", "미개척 0풀이 단원", "임상 미연결 기초의학" 분류가 정확히 동작함을 검증한다.

---

## Task 3-2. 오답 원인 7종 분석 & 원인별 맞춤 재출제 엔진

**대상 파일**: `docs/learn.js`, `docs/app.js`, `docs/constellation-bayes.js`, `pipelines/learning_log.py`, `pipelines/test_answer_signals.py`, `pipelines/test_learning_store.py`

1. **7종 오답 원인 스키마 & 자동 후보 추론 (`suggestErrorCause`)**:
   - 7종 원인 코드: `knowledge_gap`(지식 부족), `similar_disease`(유사 질환 혼동), `workup_order`(검사 순서 혼동), `indication_confusion`(적응증 혼동), `missed_clue`(단서 누락), `high_conf_wrong`(확신한 오답), `time_pressure`(시간 부족).
   - 오답 직후 기존 풀이 신호(`conf`, `ms`), 선택한 30초 퀴즈/문항의 `trap_type`, 반복 오답 횟수를 바탕으로 원인 후보를 자동 제시하고, 사용자가 1클릭으로 확정·수정해 답 사건의 optional 필드 `error_cause` 로 기록한다.
2. **원인별 맞춤 다음 학습 매핑 (`routeNextStudyByCause`)**:
   - `knowledge_gap` → 핵심 개념 정리본 열기
   - `similar_disease` → 감별 진단 30초/변형 퀴즈
   - `workup_order` → 단계별 베이즈 임상 추론 시뮬레이터(`constellation-bayes.js`)
   - `indication_confusion` → 환자 조건 변경 문항 세트
   - `missed_clue` → 발문 핵심 소견 하이라이트 복습
   - `high_conf_wrong` → 반례 중심 최우선 재출제
   - `time_pressure` → 제한 시간 집중 드릴
3. **회귀 테스트 (`pipelines/test_answer_signals.py`, `pipelines/test_learning_store.py`)**:
   - `error_cause` 자동 후보 추론, 7종 라우팅 매핑, `learning_log.py` 의 `error_cause` 하위 호환 파싱을 검증한다.

---

## Task 3-3. 실습 진료과 집중 모드 (Clerkship Rotation Mode)

**대상 파일**: `docs/clerkship.js` (신규 순수 `<clerkship-core>`, `docs/sw.js` `SHELL` 등록), `docs/app.js`, `docs/index.html`, `docs/style.css`, `docs/sw.js`, `docs/*.html`, `pipelines/test_focus_mode.py`, `pipelines/test_sync_key.py`

1. **`medkos_focus` 하위 호환 확장 (`mode: "clerkship"`)**:
   - 기존 집중 기간 객체에 선택형 `mode: "clerkship"`, `department`(실습 과목 `subjCanon`), `rotationLabel`, `oralPrepEnabled` 를 추가한다(기존 `todayPlan` 의 집중 과목 비율 규칙 및 `track: "focus"` 비교 제외 규칙 100% 유지).
2. **「🏥 실습 집중 대시보드」 (`docs/clerkship.js`, `docs/index.html`, `docs/app.js`)**:
   - 오늘(KST) 이 실습 기간에 해당하면 홈 화면에 해당 과목 중심 대시보드를 노출해 8개 블록을 즉시 연결:
     - ① 핵심 질환 정리본, ② 관련 심전도·영상 문제, ③ 필수 약물 카드, ④ 연결된 기초 해부·생리학, ⑤ 최신 진료지침, ⑥ 주요 논문, ⑦ 교수님 질문 대비 구술형 체크(`checks` 기반 30초 구술 드릴), ⑧ 실습 중 개인 메모(`localStorage.medkos_clerkship_notes`).
3. **실습 종료 리포트 생성 (`buildClerkshipSummaryMd`)**:
   - 기간 종료(또는 수동 요청) 시 해당 기간 학습량·정확도 추이·남은 약점 단원을 정리한 Markdown 요약 리포트를 생성·내보내기할 수 있게 한다.
4. **서비스 워커 & HTML 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v100"` 으로 올리고 `./clerkship.js` 를 `SHELL` 에 추가하며 모든 `docs/*.html` `?v=` 를 `100` 으로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_answer_signals.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_learning_store.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_focus_mode.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
