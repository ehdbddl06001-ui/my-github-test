# 업그레이드 6 지시서 — 「v95 (2주차): 논문 이중 거리 · 중점 브리지 허브 · 연구 공백(Research Gap) 소스 엔진」

이 문서는 **Codex 2주차 실행용 마스터 지시서(v95)** 입니다.
논문 간 거리를 단순 유사도에서 한 단계 끌어올려, 두 논문을 매개하는 **중점 브리지(Bridge Hub)** 를 찾고 연결점이 없을 때는 **구조적 공백(Research Gap) 소스 팩** 으로 자동 정리하는 파이프라인과 UI를 구축합니다.

---

## 0. Codex 필독 — 사전 확인 · 가드레일 · 2-Lane 규칙

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 운영·테스트 규칙: `AGENTS.md`, `CLAUDE.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 성좌 그래프 & 브리지 코드: `pipelines/export_constellation_web.py`, `docs/constellation-research.js`, `docs/constellation-3d.js`, `docs/constellation-app.js`, `docs/constellation.css`
- 연구 바구니 & 연구 트랙: `docs/research-basket.js`, `docs/research-app.js`, `docs/research.html`, `docs/research.css`, `pipelines/export_research_web.py`
- 회귀 테스트: `pipelines/test_constellation.py`, `pipelines/test_research.py`

### 0-2. 하드 가드레일 (위반 시 CI 실패)
1. **색 값 하드코딩 절대 금지**: `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 두 블록 밖의 CSS/JS 에 `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` 문자열을 단 1건도 적지 않는다.
2. **사실(`fact`) 그래프 오염 금지**: 추정 연결이나 연구 공백(Gap)은 절대 `fact` 엣지 배열에 넣지 않는다. 반드시 `discoveries.bridgeHubs`, `discoveries.hypothesisBridges`, `discoveries.researchGaps` 와 `hypothesis` 계층으로 분리한다.
3. **외부 CDN · npm JS 금지**: 순수 JS + Canvas 2D + Python 표준 라이브러리만 사용한다.
4. **서비스 워커 & HTML `?v=` 동기화**: `docs/sw.js` `VERSION` 을 `"medkos-v94"` → `"medkos-v95"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `95` 로 맞춘다.
5. **고정 픽스처 테스트 & Windows 인코딩**: 테스트는 고정 픽스처 + Node/Python 순수 함수만 사용하며, 파이썬은 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 로 실행한다.
6. **브랜치 분리**: 코드 작업은 `codex/v95-paper-bridge-gap` 브랜치에서 수행한다.

---

## Task 2-1. 논문 이중 거리 · 3단계 중점 브리지 분류 · 연구 공백(Research Gap) 파이프라인

**대상 파일**: `pipelines/export_constellation_web.py`, `pipelines/test_constellation.py`

1. **기존 `similar_papers()` 및 `fact` 엣지 보존**:
   - 기존 `SIM_MIN = 0.18` 기반 `similar_papers()` 사실 `sim` 엣지 생성 규약은 훼손하지 않고 그대로 유지한다.
2. **결정론적 `paper_bridge_analysis(nodes, edges, papers, vecs)` 구현**:
   - 기존 `tfidf_vectors(papers)` 를 재사용해 논문 쌍 `(Paper A, Paper C)` 의 의미 근접도(`sim >= 0.14`, 논문당 상위 20개 후보, 타과목 교차 쌍 우선)를 계산한다.
   - **사실(`fact`) 그래프 전용 BFS**(최대 깊이 4, 비연결 시 `graphHops = None`)로 그래프 거리를 계산한다.
   - `gapTension` (0~100): 의미 근접도(`sim`), 그래프 단절/이격도(`graphHops`), 타과목 교차 보너스(`1.25x` when `topicA != topicC`) 를 결합해 결정론적 점수를 산출한다.
3. **3단계 중점 브리지 분류 및 번들 출력 (`discoveries` 확장)**:
   - **`verified_bridge`**: `fact` 그래프상 A와 C를 2-hop으로 잇는 공통 중점 노드(`basic`, `concept`, `structbio`, `genomics`, 또는 `landmark`/리뷰 `paper`)가 존재 → `discoveries.bridgeHubs[]` 로 집계(매개 쌍 수, 연결 분과 목록, 매개 중심성 proxy 포함).
     - **정정(2026-12-18)**: 공통 중점은 **기록된 연결**(`related` · `link` · `root` 등)로만 판정한다. 글자 유사도 엣지(`rel: "sim"`)는 `fact` 여도 중점 판정에서 뺀다 — 처음 구현은 이 줄을 글자대로 따라 「A 와 비슷한 B 가 C 와도 비슷하다」를 중점으로 세었고, 1,168쌍 중 1,081쌍이 유사도뿐이었다. 그래프 거리(`graphHops`) BFS 는 전처럼 `sim` 도 따라간다. 화면 이름도 「확증 브리지」가 아니라 **「기록된 브리지」** 다(두 결과가 서로를 뒷받침한다는 뜻이 아니므로).
   - **`hypothesis_bridge`**: `fact` 중점 노드는 없으나 `hypothesis` 이웃(`principle`, `reasoning`, `lens`) 또는 공유 핵심 개념어 2개 이상이 존재 → `discoveries.hypothesisBridges[]` 로 기록(검증 필요 항목 표시, `fact` 엣지 삽입 금지).
   - **`research_gap` (연결점 부재)**: 위 두 단계에서 유효한 연결점이 없는 고긴장 논문 쌍 → 상위 60개까지 결정론적으로 정렬해 `discoveries.researchGaps[]` 에 수록:
     - **정정(2026-12-18)**: 견줄 글이 있는 논문끼리만 공백 후보로 삼는다. 초록이 없거나 한 줄인 카드(200자 미만)와 철회 · 정정 공지는 뺀다(`thin_papers`) — 제목 낱말 하나로 유사도가 1.00 이 되어, 처음 구현의 공백 60쌍 중 54쌍이 초록 없는 카드였다. 지침 · 종설끼리의 쌍도 연구 공백이 아니다. 상한 60은 그대로지만 조건에 맞는 쌍이 적으면 60개를 채우지 않는다.
     - 필드: `{ gapId, a, c, sim, graphHops, crossTopic, score, sharedTerms, disconnectReasons, suspectedAxis, pubmedQuery, openalexQuery, relatedNotes }`
   - 전체 `docs/constellation.js` 크기가 2.5 MB 이하로 유지되도록 간결하게 직렬화한다.
4. **고정 픽스처 회귀 테스트 (`pipelines/test_constellation.py`)**:
   - 3개 티어(`verified_bridge`, `hypothesis_bridge`, `research_gap`)가 각각 정확히 분류되고, `research_gap` 이 `fact` 엣지에 섞이지 않으며, 동일 입력에 대해 완전히 결정론적임을 검증한다.

---

## Task 2-2. 성좌 중점 브리지 · 연결 공백 시각화 및 인터랙션

**대상 파일**: `docs/constellation-research.js`, `docs/constellation-3d.js`, `docs/constellation-app.js`, `docs/constellation.css`, `docs/style.css`, `pipelines/test_constellation.py`

1. **순수 JS 코어 확장 (`docs/constellation-research.js` `/* <cz-research-core> */` 내부)**:
   - `inspectPaperBridge(index, data, paperAId, paperCId)`: 두 논문 사이의 `verified_bridge` / `hypothesis_bridge` / `research_gap` 상태, 중간 허브 후보, 사실/가설 경로를 반환.
   - `buildGapSourcePack(index, gap, userNote)`: Gap 객체와 저장소 인덱스로부터 두 Anchor 논문의 메타데이터(DOI/PMID/연도/제목), 단절 사유, 관련 정리본, 검색 쿼리, 연구 질문 초안을 조립.
   - `gapPackToMarkdown(pack)`: `content/reasoning/rs-YYYY-NNNN.md` 및 `content/ailab/paper-prep/*.md` 양식과 호환되는 구조화된 Markdown 연구 소스로 직렬화.
2. **성좌 UI 브리지·공백 뷰 (`docs/constellation-app.js`, `docs/constellation-3d.js`, `docs/constellation.css`)**:
   - 필터 토글 추가: `[전체] [기록된 브리지] [가설 브리지] [연구 공백(Gap)] [타과목 교차만]`.
   - 두 논문 또는 Gap/Bridge 항목 선택 시 연결 패널과 3D 강조 렌더링:
     - `verified_bridge`: `Paper A ──▶ [중점 허브 B] ──▶ Paper C` (실선 강조 + 매개 근거 `why`)
     - `hypothesis_bridge`: `Paper A - - ▶ [가설 B?] - - ▶ Paper C` (점선 강조 + 원문 검증 체크리스트)
     - `research_gap`: `Paper A ··· [ ? 연결점 없음 ] ··· Paper C` + 원클릭 `🧺 근거 바구니 담기`(`MEDKOS_BASKET`) + `📌 연구 공백 소스로 정리/저장` 버튼.
   - 새 색 토큰이 필요하면 `docs/style.css` 맨 위 `:root` 와 `html[data-theme="dark"]` 에만 추가한다.
3. **Node 단위 테스트 (`pipelines/test_constellation.py`)**:
   - `<cz-research-core>` 의 `inspectPaperBridge`, `buildGapSourcePack`, `gapPackToMarkdown` 고정 픽스처 테스트 및 CSS 색 하드코딩 0건 검증.

---

## Task 2-3. Research Gap 소스 백로그 & 내보내기 (`research.html` 통합)

**대상 파일**: `docs/research-basket.js`, `docs/research-app.js`, `docs/research.html`, `docs/research.css`, `docs/sw.js`, `docs/*.html`, `pipelines/test_research.py`, `pipelines/test_sync_key.py`

1. **영구 저장소 `medkos_research_gaps` 추가 (`docs/research-basket.js` 또는 공용 모듈)**:
   - `MEDKOS_BASKET` 과 동일한 손상 방지 패턴(JSON 파싱 실패 시 기존 데이터 덮어쓰기 금지)으로 사용자 상태(`detected | literature_screened | hypothesis_refined | active_research | bridged_by_new_paper | rejected`)와 `userNote` 를 저장·병합한다.
   - 번들(`constellation.js`)이 재생성되어도 사용자가 작성한 `userNote` 와 진행 상태가 유실되지 않는다.
2. **「🕳 연구 공백 소스 백로그」 UI (`docs/research.html`, `docs/research-app.js`)**:
   - `gap_priority_score` 순 정렬, 상태/타과목 교차 필터.
   - 각 카드에 Anchor 논문 2편(제목/연도/DOI/PMID), 단절 사유 태그, 연구 질문 초안, 연관 정리본, PubMed/OpenAlex 원클릭 검색 링크, 기존 논문 준비 트랙(`MEDKOS_CZ_RESEARCH.transfer`) 전달 버튼, 사용자 연구 메모 편집기를 제공한다.
   - 단일 카드 또는 `active_research` 전체를 **Markdown(`.md`) / JSON** 으로 복사·다운로드하는 내보내기 버튼을 제공한다.
3. **서비스 워커 버전 동기화**:
   - `docs/sw.js` `VERSION` 을 `"medkos-v95"` 로 올리고, 모든 `docs/*.html` 의 `?v=` 를 `95` 로 맞춘다.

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
