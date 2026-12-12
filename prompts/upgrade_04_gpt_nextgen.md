# 업그레이드 4 지시서 — 「Phase 4 (GPT/Codex): 성좌 불균형 개편 · 차세대 3D 스튜디오 UI · 라이브 구조 조회기」

이 문서는 **GPT / Codex 실행용 마스터 지시서(Phase 4)** 입니다.
GPT/Codex는 `.claude/` 나 `CLAUDE.md` 규칙을 자동으로 추론하지 않으므로, **0번 섹션의 MedKOS 절대 규칙(CI 가드레일)** 을 먼저 읽고 100% 준수한 상태에서 4개 축을 구현합니다.

---

## 0. GPT/Codex 필독 — MedKOS 절대 규칙 (위반 시 CI 실패)

### 0-1. 작업 전 반드시 먼저 읽을 파일
- 계약·테스트 규칙: `CLAUDE.md`, `schemas/frontmatter.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
- 지식 성좌 코드: `pipelines/export_constellation_web.py`, `docs/constellation-3d.js`, `docs/constellation-app.js`, `docs/constellation.css`, `docs/constellation.html`
- 구조화학 코드: `pipelines/export_structbio_web.py`, `docs/structbio-3d.js`, `docs/structbio-app.js`, `docs/structbio.css`, `docs/structbio.html`
- 공통 스타일·캐시·테스트: `docs/style.css`, `docs/sw.js`, `pipelines/test_constellation.py`, `pipelines/test_structbio.py`

### 0-2. 하드 가드레일 (하나라도 어기면 회귀 테스트가 즉시 실패함)
1. **색 값 하드코딩 절대 금지**:
   - `docs/constellation.css`, `docs/constellation-3d.js`, `docs/constellation-app.js`, `docs/structbio.css`, `docs/structbio-3d.js`, `docs/structbio-app.js` 파일 안에 `#hex`, `rgb(...)`, `rgba(...)`, `hsl(...)`, `hsla(...)` 문자열을 **단 1건도** 적지 않는다(`test_constellation.py`, `test_structbio.py`, `test_sync_key.py` 의 정규식 검사가 즉시 실패한다).
   - 새로 필요한 모든 색 토큰(3D 다크 스튜디오 배경, 노드 글로우, 거리 측정선, 포켓 강조, 입체 충돌 경고 등)은 반드시 `docs/style.css` 맨 위 `:root, .ink-sheet{ ... }` 와 `html[data-theme="dark"]{ ... }` 두 토큰 블록 **안에만** 추가하고, JS에서는 `getComputedStyle` / `color-mix()` 로만 읽는다.
2. **외부 CDN · 서드파티 JS 라이브러리 금지**:
   - Three.js, D3, Mol*, Chart.js 등 외부 CDN `<script>` 나 npm 패키지를 들이지 않는다.
   - 모든 3D 투영·관성 회전·베지어 곡선·다이펩타이드 기하·PDB/mmCIF 경량 파싱은 오프라인 PWA가 동작하도록 순수 JS + Canvas 2D 로 구현한다(온라인 라이브 조회 기능만 런타임 `fetch`를 쓰고, 오프라인에서는 기존 캐시로 우아하게 동작).
3. **서비스 워커 버전(`docs/sw.js`) 및 HTML `?v=` 전원 동기화**:
   - `docs/sw.js` 의 현재 `VERSION`(예: `medkos-v86`)을 확인해 `+1` 올린다(`medkos-v87`).
   - 모든 HTML 파일(`index.html`, `papers.html`, `search.html`, `whatsnew.html`, `ailab.html`, `research.html`, `ailab-basics.html`, `atlas3d.html`, `genomics.html`, `constellation.html`, `structbio.html`)의 앱 코드 `?v=` 번호를 새 번호로 일치시킨다.
   - 새 JS/CSS 파일을 추가하면 `docs/sw.js` `SHELL` 목록에도 `./파일명` 상대경로로 추가한다(절대경로 `/...` 금지).
4. **고정 픽스처 회귀 테스트 원칙**:
   - `pipelines/test_constellation.py`, `pipelines/test_structbio.py` 등 코드 테스트는 실제 `content/` 폴더를 전수 스캔하지 않도록 **고정 픽스처 + Node 순수 함수 실행**으로만 작성한다.
5. **Windows 인코딩**: 모든 파이썬 명령은 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 환경변수로 실행한다.
6. **브랜치 · PR 레인 분리**:
   - 코드 변경(`pipelines/`, `docs/`, `schemas/` 등)은 `main` 에 직접 푸시하지 않는다. 최신 `main`에서 `gpt/nextgen-constellation-structbio` 브랜치를 만들어 구현 → 로컬 테스트 전원 통과 → PR 생성 → GitHub Actions `tests.yml` 통과 확인 후 `main`에 병합한다.
7. **지어내기 금지**: 존재하지 않는 `cn.*` 개념 ID, 가짜 PMID/DOI/arXiv 번호, 추정 pLDDT/좌표 수치를 절대 생성하지 않는다.

---

## Pillar 1. 🌌 성좌 불균형 근본 개편 + 연결 밀도 · 「지식의 빈자리」 탐색 엔진

**대상 파일**: `pipelines/export_constellation_web.py`, `docs/constellation-app.js`

현재 실측 상태(`docs/constellation.js` 기준): 전체 **1,416노드** 중 스크랩 논문이 **1,041편(73.5%)** 을 차지하는 반면 전체 엣지는 **821개**(평균 차수 ~1.16)뿐이어서, 연결 0개짜리 고립 논문 점 수백 개가 핵심 지식 뼈대(`concept`, `basic`, `genomics`, `structbio`, `reasoning`)를 덮어 버리고 있습니다. 아래 3단계로 불균형을 근본 개편합니다.

1. **노드 계층(`tier`) 및 연결 차수(`deg`) 도입**:
   - `export_constellation_web.py` 가 각 노드에 연결 수 `deg`(fact + hypothesis 합계)와 `tier`(`"core"` | `"ambient"`)를 계산해 싣는다:
     - `core`: `lens`, `math`, `basic`, `genomics`, `structbio`, `concept`, `prep`, `reasoning`, `landmark: true` 논문, 또는 `deg >= 2` 인 연결 논문.
     - `ambient`: 연결이 0~1개인 일반 스크랩 논문.
   - 웹 UI(`constellation-app.js`) 기본 진입 상태는 **「✨ 핵심 성좌 (고립 논문 접기)」** (`core` + 내 노트/오답/선택 노드의 이웃만 선명히 표시, 1클릭 토글로 전체 1,416개 펼치기)로 열어 첫 화면부터 정보 밀도와 가독성을 극대화한다.
2. **결정론적 연결 밀도 강화 (모든 엣지에 `why` 근거 명시, 의미 추측 금지)**:
   - **임상 개념 ↔ 임상 개념 (`same-disease` · `shared-root`)**:
     - 같은 질환 슬러그(`cn.<과>.<질환>.*` 의 셋째 마디 일치) 또는 같은 기초 뿌리(`roots`)를 공유하는 개념끼리 `fact` 엣지를 잇고, `why` 에 `"같은 질환 단원 「…」"` / `"공통 기초 뿌리 「…」"` 를 적는다(과도한 조합 폭발을 막기 위해 같은 뿌리당 최대 연결 상한 또는 허브-연결 제한을 적절히 둔다).
   - **구조화학 ↔ 유전체학 (`link`)**:
     - `content/structbio/` 문서의 본문 `DOC_ID` 또는 `genomics_links` / 명시된 관련 유전체학 장(실제 `content/genomics/` 에 존재하는 id만, 예: 단백질체 장 등)이 있으면 `fact` 엣지로 연결한다.
   - **논문 ↔ 논문 유사도 튜닝**:
     - 현재 `SIM_MIN = 0.22` 가 지나치게 높아 고립 논문이 과다 발생한다. 임계치를 `0.17`~`0.18` 수준으로 낮추되 `SIM_SHARED_MIN >= 2`(공유 핵심어 2개 이상)와 `SIM_TOP_K = 4` 를 유지하고, `ABL1` / `KRAS` / `SGLT2` 등 대문자 유전자·표적·약물 약어 토큰이 불용어로 지워지지 않도록 보존해 실질적 논문 클러스터가 형성되게 한다(`docs/constellation.js` 전체 파일 크기는 2.5 MB 이하 유지).
   - **클러스터 구면 배치 균형 개선**:
     - 현재 `t:Cardiology`(249개)와 `t:Urology`(1개)가 구면에서 동일한 비중을 차지해 대형 클러스터가 뭉개진다. `cluster_dirs()` 또는 배치 반경/디스크 간격에 `log(1 + n)` 기반 각도 여백 가중을 적용해 대·소 클러스터가 균형 있게 퍼지도록 개선한다.
3. **자동 「🕳 지식의 빈자리 & 오늘의 추론 추천」 (`discoveries`) 사전 계산**:
   - `export_constellation_web.py` 가 번들 최상위에 `discoveries` 객체를 결정론적으로 계산해 내보낸다:
     - `holes`: 논문 수는 많은데 연결된 추론 마인드맵(`reasoning`)이나 정리본 비율이 낮은 상위 주제 클러스터 Top 3 (논문 수 · 연결 수 수치 포함)
     - `bridges`: 서로 다른 2개 이상의 주제 클러스터(또는 추상화 층)를 잇는 교량 허브 노드 Top 5 (교차 클러스터 엣지 수 기준)
     - `isolatedStats`: `{ total, connected, isolated, core }` 요약 수치

---

## Pillar 2. ✨ 차세대 3D 인터랙션 & 스튜디오 UI/UX 대개편

현재 화면은 상단 필터 칩이 2~3줄을 차지하고, 3D 캔버스에 관성·곡선·다크 스튜디오가 없으며, 구조화학 3D 뷰어가 좁은 440px(아이패드 360px) 칸에 갇혀 있고 `::lab se3` 가 텍스트로만 표시됩니다. 이를 2026년 수준 연구 워크스페이스 감각으로 끌어올립니다.

### 2-1. 3D 지식 성좌 UI & 그래픽 리뉴얼 (`constellation-3d.js`, `constellation-app.js`, `constellation.css`)
1. **슬림 1줄 커맨드 바 + 접히는 필터 드로어**:
   - 상단 바를 **1줄 슬림 바**(3개 보기 탭 · 빠른 검색 입력칸[`/` 단축키 지원] · `✨ 핵심만 / 전체` · `🔥 오답 지도` · `🌃 다크 스튜디오` · `🎛 필터`)로 압축해 3D 무대 점유율을 극대화한다.
   - 12종류 칩 · 주제 셀렉트 · `⭐ 랜드마크만` · `📝 내 노트` 는 「🎛 필터」 버튼을 눌렀을 때만 깔끔하게 펼쳐지는 드로어/패널로 이동한다.
2. **3D 다크 스튜디오 모드**:
   - `atlas3d.html` 과 일관되게 3D 캔버스 무대만 깊은 천체 배경(`--cz-stage-dark` 등 CSS 변수, `docs/style.css` 토큰 블록에만 정의)으로 전환할 수 있어, 노드 글로우·가설 점선·오답 링의 대비가 뚜렷해진다(기본 라이트 테마와 충돌 없음).
3. **관성 회전 + 베지어 호 + 글로우 + 플로팅 리치 툴팁 (`constellation-3d.js`)**:
   - **관성 회전(Inertia/Damping)**: 드래그를 놓는 순간 각속도를 유지하며 부드럽게 감속 정지(`prefers-reduced-motion: reduce` 에서는 즉시 정지).
   - **시각 품질**: 핵심/선택/오답 노드에 은은한 방사형 글로우(`createRadialGradient`, CSS 변수에서 읽은 색으로 투명도 조절 — 색 값 하드코딩 금지), 선택 노드 연결선 · 최단 경로 · 가설 엣지에 미세한 3D 곡선 베지어 호(`quadraticCurveTo`)를 적용해 직선 겹침을 완화하고, 최단 경로 위에는 은은하게 흐르는 방향 점(`pulse`)을 그린다.
   - **플로팅 리치 툴팁 카드**: 하단 1줄 잘림 HUD 외에 마우스 호버 시 커서 근처에 노드 종류 배지·제목·연결 수·오답 여부를 담은 콤팩트 플로팅 카드를 띄운다.
4. **「🕳 오늘의 추천」 시작 화면 + 다단계 3D 마인드맵 확장 (`mind` 모드)**:
   - 아무 노드도 고르지 않은 우측 사이드바 첫 화면에 `discoveries` 기반 **「🕳 지식의 빈자리 Top 3」 · 「🌉 교량 허브 Top 5」 · 「🔥 복습 필요한 기초 뿌리」** 카드를 띄워 클릭 한 번으로 바로 탐색/추론을 시작하게 한다.
   - `mind` 모드에서 각 렌즈 축에 놓인 1차 가지 노드를 눌렀을 때 **「+ 하위 2차 펼치기」** 토글을 제공해 그 노드의 1-hop 이웃을 2차 가지로 3D에서 즉시 확장·축소할 수 있게 한다.

### 2-2. 구조화학 3D 스튜디오 & 진짜 3D 수학 위젯 (`structbio-3d.js`, `structbio-app.js`, `structbio.css`)
1. **3D 스튜디오 전체화면 + 다크 무대 + 부드러운 카메라 포커스**:
   - 우측 3D 패널에 **「⛶ 스튜디오(크게 보기)」** 와 **「🌃 다크 무대」** 토글을 추가한다(Esc 또는 닫기 버튼으로 복귀, `ResizeObserver` 와 완벽 연동).
   - 잔기 클릭 · 변이 핀 선택 · 겹쳐 보기 최대 편차 Top-5 버튼을 누르면 카메라가 해당 잔기/결합 포켓 중심으로 **부드럽게 회전·줌인 포커스(`focusRes`)** 하며, 드래그 관성 회전을 지원한다.
2. **3D 거리 측정기 (`📏 거리 재기`) & 결합 주머니 (`🎯 포켓 강조`)**:
   - 3D 뷰어에 `setMeasure(a, b)` 를 추가해 선택한 두 잔기(또는 잔기 ↔ 가장 가까운 리간드 원자) 사이에 **실제 3D 점선 측정선과 `3.5 Å` 거리 라벨**을 캔버스 위에 직접 그린다.
   - **「🎯 결합 주머니(포켓)」** 토글: 리간드가 있는 구조에서 리간드 원자 기준 6.5 Å 이내에 들어오는 포켓 잔기들을 3D에서 굵게·링으로 강조하고 인스펙터에 잔기 목록을 나열한다.
3. **Ramachandran & \(SE(3)\) 위젯의 진짜 3D 업그레이드**:
   - **`::lab rama`**: 기존 2D \((\phi, \psi)\) 지도 옆에 **실시간 회전하는 3D 다이펩타이드(\(C-N-C_\alpha-C-N\)) 미니 캔버스**를 나란히 배치한다. \(\phi, \psi\) 슬라이더를 움직이면 펩타이드 평면과 원자 구가 3D로 비틀리고, 입체 충돌 구간에서는 가까운 두 원자 사이에 경고 점선과 거리(Å)가 켜지게 한다(순수 JS 3D 기하, `<sb3d-core>` 테스트 가능 함수로 분리).
   - **`::lab se3`**: 기존 `sb-mono` 텍스트 출력 위에 **실시간 3D 좌표계 캔버스**를 추가해 4잔기 뼈대와 1번 잔기의 로컬 직교 틀(\(e_1, e_2, e_3\) 화살표)이 회전·이동·거울반전(`det = -1`)에 따라 움직이며 오른손/왼손 틀 뒤집힘을 즉시 눈으로 확인하게 한다.

---

## Pillar 3. 🚀 실전 구조생물학 라이브 조회기 (`docs/structbio-app.js`, `docs/structbio-3d.js`)

현재 `🛠 실전` 탭은 `targets.yaml` 에 미리 등록된 5개 표적만 볼 수 있습니다. 사용자가 원하는 임의의 단백질(예: `P04637` TP53, `P38398` BRCA1, `1TUP`, `6VXX`)을 바로 3D로 열어볼 수 있게 업그레이드합니다.

1. **브라우저 순수 JS 경량 파서 (`<sb3d-core>` in `docs/structbio-3d.js`)**:
   - `pipelines/fetch_structbio.py` 의 추출 규칙과 대칭되는 순수 JS 경량 파서 **`parsePdbLite(text, chain)`** 와 **`parseCifLite(text, chain)`** (Cα 좌표, 잔기 번호, 아미노산 1글자, B-factor/pLDDT, 2차 구조 어림)를 구현한다.
2. **「🌐 UniProt / PDB 번호로 바로 3D 열기」 라이브 Fetch**:
   - `🛠 실전` 탭 상단에 입력칸(`P04637` 또는 `1TUP`)을 두고 실행 시:
     - UniProt 형식이면 `https://alphafold.ebi.ac.uk/api/prediction/<ID>` → `cifUrl`(+ `paeDocUrl`) 을 받아 즉시 3D 백본·pLDDT·PAE를 띄운다.
     - 4자리 PDB ID 형식이면 `https://files.rcsb.org/download/<PDB>.cif` 를 받아 즉시 3D 리본과 리간드를 띄운다.
   - **오프라인 · 오류 안전**: 네트워크 차단, CORS, 존재하지 않는 ID일 때는 기존 캐시를 건드리지 않고 명확한 상태 안내만 표시한다.
   - 불러온 구조 아래에 **「📋 `targets.yaml` 영구 등록 스니펫 복사」** 버튼을 제공해 사용자가 원하면 `content/structbio/targets.yaml` 에 바로 추가할 수 있게 한다.

---

## Pillar 4. 📱 아이패드·모바일 실사용 마감 & 고정 픽스처 회귀 테스트

1. **아이패드 · 터치 UX 마감**:
   - 모든 버튼·칩 최소 터치 영역 `36px+`, 두 손가락 핀치 줌 직후 한 손가락에 잔기가 오클릭되지 않는 터치 쿨다운, 필터 드로어·스튜디오 모드의 `overscroll-behavior: contain` 보장.
   - 스튜디오 모드 토글 시 `ResizeObserver` 가 3D 캔버스 해상도(`dpr`)를 깨짐 없이 즉시 재계산하는지 확인.
2. **고정 픽스처 회귀 테스트 확장 (`pipelines/test_constellation.py`, `pipelines/test_structbio.py`)**:
   - `pipelines/test_constellation.py`:
     - `tier`(`core`/`ambient`) · `deg` 계산 검증
     - `same-disease` · `shared-root` 사실 엣지 및 근거 `why` 검증
     - `discoveries`(`holes` · `bridges` · `isolatedStats`) 결정론성 검증
     - `constellation.css` · `constellation-3d.js` · `constellation-app.js` 색 값 하드코딩 금지 검증 유지
   - `pipelines/test_structbio.py`:
     - `<sb3d-core>` Node 단위 테스트: `parsePdbLite` / `parseCifLite` (기존 `PDB_TEXT` · `CIF_TEXT` 픽스처 재사용), 3D 거리 측정 및 포켓 반경 잔기 추출, 다이펩타이드 3D 기하 회전 함수 검증
     - `structbio.*` 색 값 하드코딩 금지, `sw.js` `VERSION`/`SHELL`, `test_sync_key.py` `Theme` 통과 유지
3. **완료 전 필수 검증 명령 (모두 통과 후 PR 생성)**:
   ```bash
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_structbio_web.py --check
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py --check
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_structbio_web.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_structbio.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_tracks_sync.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_ink.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_related.py
   PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
   ```
   - `docs/constellation.js` 와 `docs/structbio.js` 도 위 명령으로 재생성한 뒤 커밋에 함께 포함하고, `gpt/nextgen-constellation-structbio` 브랜치로 PR을 열어 GitHub Actions `tests.yml` 통과 확인 뒤 `main` 에 병합한다.
   - 필요 시 `CLAUDE.md` 에 새 기능 요약(성좌 핵심/전체 보기, 라이브 구조 조회기, 3D 스튜디오)을 2~3줄 반영한다.
