# 업그레이드 12 지시서 — 「v101 (4주차): 논문 상충 근거 분석 · 인용 계보 · 아이디어 중복 탐색 · 읽기 기록」

이 문서는 **Codex v98–v101 4주차 실행용 마스터 지시서(v101)** 입니다.
연구 워크플로를 완성하기 위해 논문 비교표 고도화, 상반된 근거 자동 탐색(가설 분리), 시간순 인용 계보, 연구 아이디어 중복 검사, 분자–임상 연결 경로, 그리고 논문 읽기 기록과 수집 실패 감지를 구축합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 성좌 & 연구 분석: `pipelines/export_constellation_web.py`, `docs/constellation-research.js`, `docs/constellation-app.js`
- 논문 & 연구 화면: `docs/papers-app.js`, `docs/research-app.js`, `docs/research.html`, `docs/whatsnew-app.js`, `docs/sw.js`
- 회귀 테스트: `pipelines/test_constellation.py`, `pipelines/test_research.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **상충 근거의 엄격한 가설 격리**: 자동 탐지된 상반된 근거 후보는 원문 검토 전까지 반드시 `kind: "hypothesis"` / `verification_status: "needs_fulltext_review"` 로만 유지한다. 절대 `fact` 엣지 배열에 넣지 않는다.
2. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 를 적지 않는다.
3. **번들 크기 & 결정론**: `docs/constellation.js` 는 2.5 MB 이하로 유지하고, 없는 통계·표본수·인용관계를 지어내지 않는다(빈 값은 `"—"`).
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v100"` → `"medkos-v101"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `101` 로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: 새 테스트는 고정 픽스처로만 작성하고, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v101-research-conflicts` 브랜치에서 수행한다.

---

## Task 4-1. 논문 자동 비교표 고도화 & 상반된 근거(Conflicting Evidence) 탐색기

**대상 파일**: `pipelines/export_constellation_web.py`, `docs/constellation-research.js`, `docs/constellation-app.js`, `docs/research-app.js`, `pipelines/test_constellation.py`, `pipelines/test_research.py`

1. **논문 자동 비교표 확장 (`docs/constellation-research.js` `comparisonRows` / `comparisonTableMd`)**:
   - 기존 비교표 컬럼을 확장해 연구 대상(Population), 연구 설계(Design), 주요 결과(Outcome), 한계 단서(Limitations cue), 통계 수치 발췌(`statCue`), PMID/DOI 를 결정론적으로 정리한다(추측 금지, 미기재 항목은 `"—"`).
2. **상반된 근거 후보 탐지기 (`detect_conflicting_evidence` in `pipelines/export_constellation_web.py`)**:
   - 유사 주제/핵심어 겹침이 높은 논문 쌍 가운데 제목·초록에 상반된 방향성 단서(예: benefit/reduction/effective vs no benefit/null/increased risk/inferior)가 나타나는 쌍을 결정론적으로 탐지한다.
   - **정정(2026-12-18)**: 방향 단서는 제목 · 초록 전체가 아니라 **초록의 결론 구간**(`Conclusion(s):` 표지 뒤, 없으면 마지막 두 문장)에서만 찾는다. 지침 · 종설(여러 결과를 모은 문서)은 대상에서 빼고, 판 · 연도만 다른 같은 문서끼리도 뺀다. `reduced ejection fraction` 같은 병명과 `non-inferior` 는 방향 단서가 아니다. 처음 구현은 이 줄을 글자대로 따라 배경 문장의 낱말로 방향을 정했고, 후보 1위가 같은 지침의 2016 · 2021판이었다.
   - 출력은 반드시 `discoveries.conflictCandidates[]` 에 `kind: "hypothesis"`, `verification_status: "needs_fulltext_review"` 로만 기록한다.
   - 성좌·연구 UI에서 두 논문의 연구 대상·설계·관찰기간·평가지표 차이를 나란히 비교하고 "원문 대조 필요" 배지를 표시한다.
3. **고정 픽스처 테스트 (`pipelines/test_constellation.py`, `pipelines/test_research.py`)**:
   - 상충 후보 탐지 시 `fact` 엣지 오염 0건, `needs_fulltext_review` 플래그 강제, 확장 비교표 Markdown 출력을 검증한다.

---

## Task 4-2. 논문 인용 계보 · 연구 아이디어 중복 검사 · 분자–임상 연결 경로

**대상 파일**: `pipelines/export_constellation_web.py`, `docs/constellation-research.js`, `docs/research-app.js`, `docs/constellation-app.js`, `pipelines/test_constellation.py`, `pipelines/test_research.py`

1. **논문 인용·연결 계보 (`buildCitationLineage` in `docs/constellation-research.js` `<cz-research-core>`)**:
   - 기준 논문(또는 주제)에서 출발해 `year` 순으로 기초/선행 논문 → 중점/전환 논문 → 후속 임상 논문을 계보 타임라인으로 정렬해 반환한다.
2. **연구 아이디어 중복 검사기 (`checkIdeaOverlap` in `docs/research-app.js`)**:
   - 사용자가 입력한 연구 질문/아이디어 또는 `Research Gap` 초안을 로컬 MedKOS 전체 논문(제목·초록/태그)과 토큰 유사도로 대조해 유사 선행 논문 Top-5 와 중복 위험도를 즉시 계산한다.
   - 동시에 PubMed · OpenAlex · ClinicalTrials.gov 원클릭 신규성 확인 검색 링크를 생성한다.
3. **분자–임상 5단계 연결 경로 (`molecularClinicalPath` in `docs/constellation-research.js`)**:
   - 유전자(`genomics`) → 단백질(`structbio`) → 경로/기전(`basic`) → 질환(`concept`) → 약물/근거(`paper`/`drug`) 로 이어지는 검증된 `fact` 경로를 추적하고, 끊긴 단계는 명시적 공백(Gap)으로 표시한다.
4. **고정 픽스처 테스트 (`pipelines/test_constellation.py`, `pipelines/test_research.py`)**:
   - 연도순 인용 계보, 아이디어 중복 스코어링, 5단계 분자–임상 경로 추적 및 누락 단계 표시를 검증한다.

---

## Task 4-3. 논문 읽기 기록 · 자동 수집 실패 감지 대시보드 · v101 마감

**대상 파일**: `docs/papers-app.js`, `docs/research-app.js`, `docs/whatsnew-app.js`, `docs/briefing.js`, `docs/sw.js`, `docs/*.html`, `pipelines/test_research.py`, `pipelines/test_sync_key.py`

1. **논문 읽기 기록 저장소 (`localStorage.medkos_paper_reading`)**:
   - 각 논문 카드(`papers.html`, `research.html`) 에 읽기 상태(`unread | skimming | read | deep_read`), 진도율(`0~100%`), 중요 문장 인용, 개인 해석 메모, 후속 질문 슬롯을 추가하고 v99 전체 백업/동기화 포맷에 통합한다.
   - 작성한 후속 질문을 버튼 한 번으로 `medkos_research_gaps` 백로그에 승격 저장할 수 있게 한다.
2. **자동 수집 실패 감지 배너 (`docs/whatsnew-app.js`, `docs/briefing.js`)**:
   - v98 `pipelineHealth` 데이터를 바탕으로 최근 수집이 3일/7일 이상 멈춘 파이프라인(예: 논문 스크랩, 영상, 정리본)이 있으면 경고 배너와 GitHub Actions 확인 링크를 노출한다.
3. **서비스 워커 & HTML 최종 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v101"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `101` 로 맞춘다.

---

## 검증 및 회귀 테스트

```bash
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py --check
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_research.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_related.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
```
