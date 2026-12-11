# 업그레이드 1 지시서 — 「🌌 3D 지식 성좌 · 수학적 추론 마인드맵」 + 자동 업데이트 연쇄

이 문서는 **Claude Code 실행용 마스터 지시서(Phase 1)** 입니다.
MedKOS(`my-github-test`)에 쌓인 논문·정리본·기초기전·유전체학·수학 실험을 3D 공간에서 엮어 보고, **6대 수학·추론 렌즈**(기하학·대수학·위상수학·그래프·확률/정보·동역학)로 주제를 확장하는 기능과 **자동 업데이트 연쇄 파이프라인**을 구축합니다.

---

## 0. 실행 원칙 및 사전 확인

1. 작업 전 반드시 다음 파일을 먼저 읽어 기존 계약과 규칙을 확인한다:
   - `CLAUDE.md`, `schemas/frontmatter.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`, `pipelines/export_related_web.py`, `docs/genomics-3d.js`, `docs/tracks-sync.js`, `docs/sw.js`
2. Windows 환경에서는 모든 파이썬 실행에 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 을 적용한다.
3. **코드 레인 규칙 준수 (`CLAUDE.md` / `publish.py`)**:
   - 최신 `main` 기준으로 작업 브랜치 `claude/constellation-3d-reasoning` 을 생성·체크아웃한 뒤 구현한다(`git fetch origin main && git checkout -b claude/constellation-3d-reasoning origin/main`).
   - 코드 변경(`pipelines/`, `docs/`, `.github/`, `.claude/`, `schemas/`)은 `main`에 직접 푸시하지 말고, 테스트 통과 확인 후 PR을 생성하여 CI(`tests.yml`) 통과 확인 및 `main` 병합까지 진행한다.
4. **지어내지 않는다**: 없는 논문 ID, 확인되지 않은 PMID/DOI/arXiv, 가짜 연결 근거를 생성하지 않는다.

---

## 1. 데이터 계약 및 원본 구조 (`content/reasoning/`)

1. **`pipelines/frontmatter.py` 및 `schemas/frontmatter.md` 갱신**:
   - `VALID_TYPES`에 `"reasoning"` 을 추가한다.
   - `schemas/frontmatter.md`에 `## 추론 마인드맵 (reasoning)` 섹션을 추가해 아래 규격을 문서화한다.
2. **원본 파일 규격**: `content/reasoning/rs-YYYY-NNNN.md` (`id`는 `state.next_id('reasoning')` 발급, `type: reasoning`, `kind: map`).
   - 추가 frontmatter 필드:
     - `subtopic`: 주제명 (한 줄 제목)
     - `seed_ids`: 출발점이 되는 기존 MedKOS 문서 ID 목록 (반드시 실제 repo 내에 존재하는 ID만 사용)
     - `lenses`: 사용한 렌즈 목록 (`geometry`, `algebra`, `topology`, `graph`, `prob_info`, `dynamics` 중 부분집합)
     - `status`: `exploring` | `synthesized` | `parked`
     - `updated`: 최종 수정일 (`YYYY-MM-DD`, KST)
     - `confidence`: `medium` (모델이 임의로 `high`나 `review_status: reviewed`를 찍지 않는다)
   - 본문 필수 절:
     - `## 중심 물음`
     - `## 6대 렌즈 확장` (`### 기하학`, `### 대수학`, `### 위상수학`, `### 그래프·네트워크`, `### 확률·정보이론`, `### 동역학·제어` 중 최소 2개 이상 소제목 포함)
     - `## 논문·개념 연결 근거` (실제 repo에 존재하는 `content/papers/`, `content/concepts/`, `content/genomics/`, `content/ailab/` ID만 참조)
     - `## 검증 안 된 추측(가설 가지)` (아직 문헌/실험으로 확인되지 않은 가설과 반증 조건)
     - `## 스레드` (`### 나 · YYYY-MM-DD` / `### Claude · YYYY-MM-DD` 형식, `Claude` 차례는 사용자가 다음 턴에 답할 수 있는 구체적 질문 1~2개로 끝낸다)
3. **초기 시드 카드 2건 작성**:
   - 실제 repo 안의 `content/papers/`, `content/concepts/`, `content/genomics/` 문서를 조회해 존재하는 ID를 연결한 시드 2건을 만든다.
     - 시드 1: 심장 부정맥/심전도 리듬 주제의 위상수학·동역학·기하학 연결 마인드맵
     - 시드 2: 항균제 내성 또는 종양 클론 진화 주제의 그래프·확률·대수학 연결 마인드맵

---

## 2. 결정론적 3D 지식 그래프 생성기 (`pipelines/export_constellation_web.py`)

- **산출물**: `docs/constellation.js`
  - `window.MEDKOS_CONSTELLATION = { generated, stats, lenses, nodes[], edges[], clusters[] }`
- **노드 수집 대상**:
  - `content/papers/**/*.md`, `content/concepts/**/*.md`, `content/genomics/**/*.md`, `content/ailab/basics/*.md` (특히 7단계 수학 카드), `content/ailab/paper-prep/*.md`, `content/reasoning/*.md`, (있을 경우 `content/structbio/**/*.md`도 자동 포함).
- **번들 경량화 (목표 < 2 MB)**:
  - 각 노드에는 초록/본문 전문을 싣지 말고 `{ id, kind, title, topic, sub, year, citations, landmark, tags, x, y, z, layer, cluster, url }` 만 저장한다.
- **추상화 계층 `layer` (Z축 배치용)**:
  - `0`: 수학·추론 렌즈 및 AI 기초 실험실 7단계 수학 카드
  - `1`: 기초의학(`layer: basic`), 유전체학(`genomics`), 구조생물학(`structbio`)
  - `2`: 임상 개념 정리본(`concept`)
  - `3`: 스크랩·랜드마크 논문(`paper`)
  - `4`: 도전! 논문 준비(`paper-prep`) 및 추론 마인드맵(`reasoning`)
- **사실(`fact`) vs 가설(`hypothesis`) 엣지 엄격 분리**:
  1. `kind: "fact"` (실선):
     - `export_related_web.py`의 `build()` 결과(`개념 ↔ 논문`)
     - 임상 정리본 ↔ 기초 뿌리(`roots`), 유전체학 `chapters ↔ problems`, 논문 준비 `genomics_links`, 구조생물학 `concepts[]`(존재 시)
     - **논문 ↔ 논문 연관성 (외부 ML 의존성 없이 순수 Python 표준 라이브러리만 사용)**:
       - 각 논문의 영문 제목 + 초록을 토큰화(소문자 정규화, 일반 영어/의학 범용 불용어 제거, unigram + 주요 bigram 추출)하고 TF-IDF 코사인 유사도를 계산한다.
       - 논문당 유사도 임계치(예: `>= 0.22`) 이상인 상위 K=4편만 연결하며, 모든 엣지에 **`why` 근거**(공유 핵심어 상위 3~4개 + 반올림된 유사도 점수)를 기록한다. 의미적 추론은 넣지 않고 텍스트·통계 근거만 남긴다.
  2. `kind: "hypothesis"` (점선 + 가설 배지):
     - `content/reasoning/*.md`의 `seed_ids`, 렌즈 연결, 미검증 가설 가지.
- **결정론적 3D 좌표 배치**:
  - 고정 시드(예: `seed = 20261211`)로 토픽/클러스터별 구면 중심 좌표를 정하고, 결정론적 국소 분산/힘-기반(또는 PCA 근사) 보정으로 `(x, y, z)`를 계산한다. 재빌드할 때마다 좌표가 흔들리지 않아야 하며 `NaN`/`Inf`가 없어야 한다.
- **`--check` 모드 지원**:
  - 내부 ID 참조 정합성, `reasoning` 카드 필수 절, 유효 렌즈 이름, 3D 좌표 유한값(`math.isfinite`)을 검증한다.

---

## 3. 오프라인 전용 3D 웹 UI (`docs/constellation.*`)

- **파일 생성**:
  - `docs/constellation.html`
  - `docs/constellation.css`
  - `docs/constellation-3d.js`
  - `docs/constellation-app.js`
- **무의존 Canvas 2D 3D 엔진 (`docs/constellation-3d.js`)**:
  - 외부 CDN/Three.js 추가 없이 `docs/genomics-3d.js`의 3D 투영 철학을 확장해 구현한다.
  - 기능: 드래그 회전(오일러/쿼터니언), 마우스 휠 및 핀치 줌, 패닝, Z-버퍼 깊이 정렬 및 거리 기반 안개(원근 흐림), 노드 클릭/호버 히트 테스트, 선택 노드로 부드러운 카메라 포커스, 선택 시 1-hop/2-hop 이웃 노드 강조 및 비관련 노드 디밍.
- **3가지 보기 모드 전환**:
  1. `🌌 지식 성좌`: 전체 논문·정리본·유전체·추론 클러스터 3D 탐색 + 노드 종류/주제/고인용(⭐)/내 노트 필터 + 실시간 검색.
  2. `🪜 추상화 사다리`: Z축을 `layer` 기준으로 펼쳐 `수학·추론 렌즈 ↔ 기초/유전체/분자 ↔ 임상 정리본 ↔ 논문 ↔ 연구`의 수직 연결 추적.
  3. `🧭 추론 마인드맵`: 선택한 노드(또는 사용자가 입력한 자유 주제)를 원점에 고정하고, **6대 추론 렌즈(기하학·대수학·위상수학·그래프·확률/정보·동역학)** 축을 3D 방사형으로 펼쳐 해당 렌즈에 닿는 MedKOS 카드·논문 및 내 가설 가지를 배치.
- **우측 인스펙터 & 사고 확장 기능**:
  - 선택 노드의 메타데이터, 연결 엣지별 근거(`why` 공유 핵심어·점수), 원문 바로가기(`papers.html?id=`, `index.html?concept=`, `genomics.html#` 등).
  - **「+ 내 추론 가지 추가」**: 렌즈 선택 + 가설 한 줄 입력 → `localStorage.medkos_constellation` 저장 + `docs/tracks-sync.js` AES-256-GCM 암호화 자동 동기화.
  - **「🤖 Claude에게 3D 추론 확장 프롬프트 복사」**: 현재 선택 노드 + 연결된 논문/정리본 + 내가 추가한 가지를 `[MedKOS 추론 마인드맵 · …]` 규격 프롬프트로 클립보드 복사.
- **MedKOS 공통 UI/테마/PWA 규격 필수 준수**:
  - `docs/constellation.html`에서 `theme.js?v=<NEW_VER>` 를 `style.css?v=<NEW_VER>` 보다 먼저 로드한다.
  - CSS/JS 어디에도 색 값(`#hex`, `rgb()`, `rgba()`)을 직접 하드코딩하지 말고 `docs/style.css` 변수(`getComputedStyle` 읽기)만 사용한다(`test_sync_key.py`의 `Theme` 테스트 통과 유지).
  - 모든 HTML 페이지의 상단 `<nav class="nav">`에 `🌌 지식 성좌`(`constellation.html`) 링크를 추가한다.
  - `docs/papers-app.js`의 논문 카드에 `🌌 성좌에서 보기`(`constellation.html#node=<id>`) 버튼을 추가한다.
  - `docs/sw.js`의 `VERSION`을 현재 번호에서 `+1` 올리고(예: `medkos-v82` → `medkos-v83`), 모든 HTML 파일의 `?v=`를 새 번호로 맞추며, `SHELL`과 `DATA_RE`(`constellation\.js`)에 등록한다(전부 상대경로).
  - `docs/tracks-sync.js`(`KEYS`, `emptyState`, `normState`, `mergeTracks`)에 `constellation` 도메인을 추가한다(기존 암호화 상태와 100% 하위 호환).

---

## 4. 자동 업데이트 배선, 스킬 및 루틴 구축

1. **`pipelines/publish.py`**:
   - `BUNDLES` 목록에서 `"export_related_web.py"` 바로 뒤에 `"export_constellation_web.py"` 를 추가한다.
2. **`.github/workflows/scrape-papers.yml` & `.github/workflows/landmark-papers.yml`**:
   - `export_papers_web.py` 실행 뒤에 아래 두 명령을 추가한다:
     - `python pipelines/export_related_web.py`
     - `python pipelines/export_constellation_web.py`
   - `git add` 대상에 `docs/related.js docs/constellation.js` 를 포함한다.
3. **`.github/workflows/pages.yml`**:
   - `workflow_run.workflows` 목록에 `"Landmark papers (weekly)"` 도 추가해 주간 랜드마크 갱신 직후 홈페이지가 자동 재배포되도록 수정한다.
4. **스킬 & 루틴 문서**:
   - `.claude/skills/reasoning-map/SKILL.md` 를 신규 작성한다:
     - 앱에서 복사해 온 `[MedKOS 추론 마인드맵 · …]` 처리 절차(`### 나 · 날짜` 원문 보존 → `### Claude · 날짜` 응답 + 질문 1~2개) 및 주간 루틴 규칙(repo 내 확인된 논문/ID만 인용, 사실과 미검증 추측 분리)을 명문화한다.
   - `prompts/routine_reasoning.md` 가 이미 repo에 있으므로 CLI 플래그나 스킬 경로 변경이 필요한 경우에만 최소한으로 동기화한다.
   - `CLAUDE.md` 에 「🌌 3D 지식 성좌 · 추론 마인드맵」 안내 절을 간결하게 추가한다.

---

## 5. 회귀 테스트 및 검증 기준 (고정 픽스처 기반)

- `pipelines/test_constellation.py` 신규 작성 (`CLAUDE.md` 원칙에 따라 실제 `content/` 전수 스캔에 의존하지 않는 **고정 픽스처** 테스트로 구현):
  - TF-IDF 논문↔논문 유사도 계산 결정론성 및 `why` 근거 출력 검증
  - 3D 좌표 재현성(동일 입력 → 동일 좌표) 및 `NaN`/`Inf` 부재 검증
  - `fact` 엣지와 `hypothesis` 엣지 분리 검증
  - `constellation.html` 테마 로드 순서, `sw.js` `VERSION`/`SHELL`/`DATA_RE` 배선, `tracks-sync.js` `constellation` 병합 교환법칙·멱등성 검증
- `pipelines/test_sync_key.py`의 `Theme.PAGES`에 `"constellation.html"` 추가.
- `.github/workflows/tests.yml`에 `python pipelines/test_constellation.py` 추가.
- **완료 전 필수 확인**:
  ```bash
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py --check
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_tracks_sync.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_related.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
  ```
- 모든 테스트 통과 후 `claude/constellation-3d-reasoning` 브랜치를 푸시해 PR을 열고, CI(`tests.yml`) 통과 확인 뒤 `main`에 병합하고 결과를 보고한다.
