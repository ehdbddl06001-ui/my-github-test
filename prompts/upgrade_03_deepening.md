# 업그레이드 3 지시서 — 「Phase 3: 지식 성좌 · 구조화학 2차 고도화 (Deepening)」

이 문서는 **Claude Code 실행용 마스터 지시서(Phase 3)** 입니다.
Phase 1(`constellation`)과 Phase 2(`structbio`)의 실제 코드·데이터 감사에서 확인된 연결 공백·클러스터 분열 버그를 바로잡고, **Kabsch-Horn 3D 구조 중첩**, **오답 기록의 2계층 성좌 점등**, **일반 노드 6대 렌즈 확장 + 최단 경로 찾기**, **뼈대 모듈 3편(`sb-mod-02/04/06`) 완성 및 인터랙티브 수학 위젯 2종**을 구축합니다.

---

## 0. 실행 원칙 · 2-Lane 순서 · 사전 확인

1. **작업 전 반드시 읽을 파일**:
   - `CLAUDE.md`, `schemas/frontmatter.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`
   - `pipelines/export_constellation_web.py`, `docs/constellation-3d.js`, `docs/constellation-app.js`, `docs/constellation.html`
   - `pipelines/export_structbio_web.py`, `docs/structbio-3d.js`, `docs/structbio-app.js`, `docs/learn-store.js`, `docs/sw.js`
   - `pipelines/test_constellation.py`, `pipelines/test_structbio.py`
2. Windows 환경에서는 모든 파이썬 실행에 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 을 적용한다.
3. **2-Lane 분리 실행 (`CLAUDE.md` 필수 규칙)**:
   - **Part A (코드 레인)**: 최신 `main`에서 `claude/phase3-deepening` 브랜치를 생성해 **작업항목 1~5의 코드·파이프라인·웹 UI·위젯·테스트**를 구현 → 모든 회귀 테스트 통과 → PR 생성 → CI(`tests.yml`) 통과 확인 및 `main` 병합 → 로컬 `main` 최신화(`git pull --ff-only origin main`).
   - **Part B (콘텐츠 레인)**: Part A가 `main`에 병합된 뒤 `main` 위에서 **작업항목 1·2·5의 콘텐츠 작업**(`sb-mod-02/04/06` 완성, `sb-case-01/02`에 `::compare` 추가, `targets.yaml` 및 케이스의 실존 `concepts[]` 연결)을 수행 → `python pipelines/publish.py -m "..."` 로 검증·번들·`main` 푸시를 한 번에 끝낸다.
4. **동적 서비스 워커 버전 & CSS 토큰 규율**:
   - `docs/sw.js`의 현재 `VERSION`(예: `medkos-v85`)을 읽어 `+1` 올리고(`medkos-v86`), 모든 HTML 파일의 `?v=`를 새 번호로 일치시킨다.
   - `docs/constellation.*` · `docs/structbio.*` CSS/JS에 `#hex`, `rgb()`, `rgba()`, `hsl()` 을 직접 적지 않는다(`test_constellation.py`, `test_structbio.py`, `test_sync_key.py` 가 막는다). 새로 필요한 편차·오답 강조 색 토큰은 반드시 `docs/style.css` 맨 위 `:root` 및 `html[data-theme="dark"]` 두 묶음 안에만 추가한다.
5. **지어내기 금지**: 존재하지 않는 `cn.*` ID를 만들거나 확인되지 않은 PMID/DOI/arXiv/수치를 추측하지 않는다.

---

## 작업항목 1. 구조화학 ↔ 성좌 전면 연결 + 토픽 클러스터 정규화

**대상 파일**: `pipelines/export_constellation_web.py`, `pipelines/test_constellation.py` (Part A) / `content/structbio/targets.yaml`, `content/structbio/cases/*.md` (Part B)

1. **실제 발견된 클러스터 분열 버그 수정 (`pipelines/export_constellation_web.py`)**:
   - 현재 `docs/constellation.js`에서 같은 분야가 `t:Hematology`(5) vs `t:Hematology-Oncology`(138) vs `t:Oncology`(3), `t:Obstetrics & Gynecology`(21) vs `t:Obstetrics and Gynecology`(6), `t:General Surgery`(7) vs `t:Surgery` 등으로 갈라져 3D 성좌 방향이 쪼개지고 있다.
   - `docs/app.js`의 `SUBJ_ALIAS` 및 `pipelines/weak_weights.yaml` 규칙과 맞춘 결정론적 토픽 정규화(`TOPIC_CANON` / `canon_topic()`)를 `export_constellation_web.py`에 추가해 임상 정리본과 스크랩 논문이 동일한 3D 클러스터 방향에 모이게 한다.
2. **구조화학(`structbio`) 성좌 연결 3중 확장 (`pipelines/export_constellation_web.py`)**:
   - 현재 `export_constellation_web.py`는 `structbio` 노드의 `concepts[]`만 연결해, `sb-mod-*`는 `lens:*`와 0건 연결이고 `sb-case-*`는 논문과 0건 연결이다. 아래 3종 사실 엣지(`kind: "fact"`)를 추가한다:
     - **모듈 ↔ 렌즈**: `sb-mod-*`의 `math_lenses[]` → `lens:<key>` (`rel: "lens"`, `why: "구조화학 모듈의 수학 렌즈"`).
     - **내부 교차 참조**: `sb-case-*` / `sb-mod-*` / `sb-run-*` 본문의 `DOC_ID` 참조 및 동일 `target_key` 연결 → `rel: "link"`.
     - **케이스 ↔ 논문 자동 매칭**: `sb-case-*`의 `gene`, `drugs[]` 영문 약물명, `mutations[]`, `pdb_ids[]`를 `content/papers/` 제목·초록에 보수적 낱말 경계 매칭(`export_related_web.py`와 동일 기준: 제목 일치 또는 초록 2회 이상; 풀어쓴 이름 없는 짧은 약어 단독 매칭 금지)으로 연결하고, 엣지에 `rel: "related"`, `why: "논문 제목/초록에 표적·약 용어 「…」"` 를 명시한다.
3. **`pipelines/test_constellation.py` 누락 보완**:
   - `NAV_PAGES` 목록에 `"structbio.html"` 을 추가해 상단 내비게이션 회귀 검사가 모든 페이지를 덮게 한다.
4. **(Part B) 실존 `concepts[]` 연결**:
   - `content/concepts/**/*.md`를 실제로 조회해(예: 만성골수성백혈병/imatinib, 폐암/EGFR/KRAS, 이상지질혈증/PCSK9, 겸상적혈구빈혈/헤모글로빈 등) **실제로 존재하는 정리본 ID만** `content/structbio/targets.yaml`과 `content/structbio/cases/*.md`의 `concepts[]`에 연결한다(억지 연결 금지 — 맞는 개념이 없으면 빈 목록 `[]` 유지).

---

## 작업항목 2. 3D 구조 겹쳐 보기 — Kabsch-Horn \(SE(3)\) 최적 강체 정렬

**대상 파일**: `docs/style.css`, `docs/structbio-3d.js`, `docs/structbio-app.js`, `pipelines/export_structbio_web.py`

1. **순수 JS Kabsch-Horn 강체 정렬 엔진 (`docs/structbio-3d.js` `<sb3d-core>`)**:
   - 4×4 대칭 행렬 Jacobi 고유값 분해를 사용한 Horn 단위 사원수 최적 강체 중첩 함수를 구현한다(외부 라이브러리 0, 약 40~60줄 순수 JS):
     - `matchResidues(assetA, assetB)`: 공유 `res[]` 번호 교집합을 추출한다(`2HYY`의 275번 결손이나 `3IK3`의 386–391번 결손 루프가 있어도 번호가 맞는 Cα만 정확히 짝짓는다).
     - `kabschAlign(refPts, movPts)` → `{ q, t, rmsd, aligned, perRes }`: `movPts`를 `refPts`에 최소제곱법으로 최적 정렬하고, 반드시 순수 회전(\(\det(R) = +1\), 최대 고유값 사원수 선택으로 거울 반전 절대 금지)을 보장한다.
   - `MEDKOS_SB3D._core`로 내보내 `test_structbio.py`에서 Node 단위 테스트가 직접 검증할 수 있게 한다.
2. **임의 두 구조 쌍 겹쳐 보기 UI (`docs/structbio-3d.js` · `docs/structbio-app.js`)**:
   - AlphaFold DB 예측 vs 실험 구조뿐 아니라 **같은 표적의 임의 두 캐시 구조 쌍** 비교를 지원한다:
     - **예측 vs 실험**: `abl1`(AFDB) vs `abl1-2hyy`(WT + imatinib), `kras`(AFDB) vs `kras-6oim`(G12C + sotorasib)
     - **실험 A vs 실험 B**: `abl1-2hyy`(WT + imatinib) vs `abl1-3ik3`(T315I + ponatinib), `kras-4obe`(WT + GDP) vs `kras-6oim`(G12C + sotorasib — 스위치 II 주머니 개방 직접 확인)
     - **내 실행(`run`) vs AFDB / 실험**: 사용자가 ColabFold 등으로 돌린 실행 결과와 기준 구조 비교
   - **3D 겹침 렌더링**:
     - 기준 구조(Ref)는 반투명 고스트 리본/관으로, 정렬된 비교 구조(Mov)는 **잔기별 Cα 편차 \(\Delta d_i\) (Å)** 4단계 이산 색(`--sb-diff-0`: `< 1.0 Å`, `--sb-diff-1`: `1.0–2.5 Å`, `--sb-diff-2`: `2.5–5.0 Å`, `--sb-diff-3`: `> 5.0 Å`, 모두 `docs/style.css` 변수 블록에만 정의)으로 채색한다.
     - 양쪽 구조의 **리간드 원자**도 동일한 `(q, t)` 변환으로 기준 좌표계에 함께 올려 구분 표시한다(Ref 리간드 vs Mov 리간드).
   - **정량 인스펙터 & 이중 트랙 그래프**:
     - 전역 Cα-RMSD(Å), 정렬된 공통 잔기 수, 중앙값/최대 편차(Å), 클릭 시 해당 잔기로 3D 초점이 맞춰지는 **최대 편차 Top-5 잔기 버튼**을 표시한다.
     - 쌍 중 하나가 AFDB(pLDDT 보유)일 때는 **「\(\Delta d_i\) (Å) vs AFDB pLDDT」 이중 트랙 그래프**를 함께 그려, pLDDT가 높아도 리간드·변이로 실험 구조와 갈라지는 잔기를 한눈에 찾게 한다.
3. **마크다운 지시줄 `::compare <keyA> <keyB>` 지원 (`pipelines/export_structbio_web.py` · `docs/structbio-app.js`)**:
   - `export_structbio_web.py` `--check` 에서 두 캐시 JSON이 모두 `docs/assets/structbio/`에 존재하고 공유 `res[]` 교집합이 있는지 검증한다.
   - `structbio-app.js`에서 원클릭 3D 겹쳐 보기 버튼으로 렌더링한다(필기 종이 `PAPER = true` 모드에서는 `[3D 겹쳐 보기 keyA vs keyB — 화면에서 비교]` 안내 문구로 안전 폴백).

---

## 작업항목 3. 오답·복습 기록의 3D 성좌 점등 + 기초 뿌리 2계층 전파

**대상 파일**: `docs/style.css`, `docs/constellation.html`, `docs/constellation-3d.js`, `docs/constellation-app.js`

1. **읽기 전용 학습 기록 연동 (`docs/constellation.html` · `docs/constellation-app.js`)**:
   - `docs/constellation.html`에서 `learn-store.js?v=<NEW_VER>` 를 읽는다(`constellation.js` → `learn-store.js` → `synckey.js` → `tracks-sync.js` 순서).
   - 반드시 `MEDKOS_LEARN_STORE.ready()` 후 `events()` 를 **읽기 전용**으로만 읽는다(반환 배열을 제자리 수정/정렬 금지).
   - `<cz-wrong-core>` 순수 함수(Node 테스트 가능)를 구현해 `docs/learn.js` · `pipelines/learning_log.py`와 동일한 규칙으로 목표(`cn.*`)별 지표를 산출한다:
     - `wrong`: 오답 횟수
     - `confWrong`: 확신한 오답(`conf === 3 && !ok`, `CLAUDE.md` 풀이 신호 규칙) 횟수
     - `due`: 복습 도래/지연 여부(`medkos_review_steps` 설정 또는 기본 `1 · 7`일 간격 기준)
     - `needsReview`: 다음 날 이후 재확인 정답이 아직 없는 미해소 오답 여부
   - IndexedDB에 기록이 없으면 `localStorage.medkos_wrong_*` 보조 확인 및 안내 배지("퀴즈 탭에서 기록을 동기화하면 오답 성좌가 켜집니다")를 표시한다.
2. **2계층 전파 시각화 (`docs/constellation-3d.js` · `docs/constellation-app.js`)**:
   - **임상 개념 노드 (`concept`)**: 오답/복습 도래 노드는 단일 후광 링, 확신 오답(`confWrong > 0`) 노드는 이중/강조 링으로 표시한다(색은 `--bad`, `--warn` CSS 변수만 사용).
   - **기초 뿌리 전파 (`basic` via `root` 엣지)**: `rootHeat[basicId]` = 해당 기초 기전을 `roots`로 가리키는 약점/복습 도래 임상 개념 수를 계산해, 여러 임상 오답을 동시에 받치는 기초 기전 노드도 함께 점등·배지 표시한다.
   - **「🔥 오답·복습 지도」 토글 버튼**: 상단 막대에 추가해 켜면 약점/복습 개념 + 1-hop `roots`(기초) + 1-hop `related` 논문 + 1-hop `structbio` 케이스만 추려 보여 준다.
   - **우측 인스펙터 복습 액션**: 오답 수, 확신 오답 수, 복습 상태, 연결된 기초 뿌리(또는 기초 노드 선택 시 받치는 오답 임상 단원 목록)를 보여 주고, `🧠 이 개념 복습/변형 풀기`(`index.html?concept=<id>`) 및 `✍ 학습서 필기`(`index.html?view=shelf`) 바로가기를 제공한다.

---

## 작업항목 4. 3D 추론 마인드맵(`mind` 모드) 공백 해소 + 최단 경로 탐색

**대상 파일**: `docs/constellation-3d.js`, `docs/constellation-app.js`

1. **일반 논문·개념·자유 주제에서도 6대 수학 렌즈 축 채우기 (`docs/constellation-app.js`)**:
   - 현재 `mindLayout(centerId)` 는 `rs-*` 마인드맵 카드가 아니면 6개 렌즈 축이 비고 모든 이웃이 대각선 고리 한 곳에 뭉친다. 이를 개선한다:
     - **임의의 중심 노드**(논문·정리본·구조화학·유전체학·자유 주제)에서도 1-hop 및 2-hop 이웃 중 `lens`, `lexicon`, `math_lenses`, 7단계 수학 카드에 연결된 노드를 해당 렌즈 3D 축(`around(ax, 52, ...)`) 위에 자동 배치한다.
     - **`free:` 자유 주제**는 `M.nodes` 전체에서 제목·태그·주제 토큰 매칭을 돌려 상위 관련 노드(개념·논문·수학·구조화학)를 임시 문맥 이웃으로 띄운다.
     - **렌즈별 소크라테스 사고 촉발 질문**(렌즈당 2개, 총 12개)을 내장한다: `mind` 모드에서 렌즈 노드나 빈 렌즈 칩을 누르면 촉발 질문 2개가 보이고, 버튼 한 번으로 `#czAddText` 입력칸에 채워("이 물음으로 가지 추가") 바로 가설 가지를 달 수 있게 한다.
2. **「🔗 두 노드 최단 경로 (숨은 다리 찾기)」 (`docs/constellation-3d.js` `<cz3d-core>` · `docs/constellation-app.js`)**:
   - `<cz3d-core>`에 순수 BFS `shortestPath(adj, startIdx, endIdx, opts)` 를 추가한다(`factOnly` 옵션으로 사실 연결만 타는 경로 vs 가설 포함 경로 선택 가능).
   - 우측 인스펙터에 **「🔗 다른 노드와 길 잇기」** 기능을 추가한다: 도착 노드를 검색해 고르면 3D에서 최단 경로의 노드·엣지를 밝게 강조하고, 인스펙터에 각 단계(hop)의 `why` 연결 근거를 순서대로 보여 준다.

---

## 작업항목 5. 뼈대 모듈 3편 완성(`sb-mod-02/04/06`) + 인터랙티브 수학 위젯 2종 (`::lab tri`, `::lab diff`)

1. **(Part A — 코드 레인) 무의존 인터랙티브 수학 위젯 2종 추가 (`docs/structbio-app.js` · `pipelines/export_structbio_web.py`)**:
   - `export_structbio_web.py`의 `LABS`에 `"tri"`, `"diff"` 를 추가하고 `structbio-app.js` `labBox()`에 다음 두 위젯을 구현한다(색은 CSS 변수만 사용):
     - **`::lab tri` (2단계용 — 간접 상관 vs 직접 상관 & 삼각 부등식 Distogram 보정)**:
       - 3잔기 `(i, j, k)` 거리/접촉 슬라이더로 (a) `A–B` 와 `B–C` 접촉이 `A–C` 허위 상관(간접 상관)을 만드는 이유와 (b) `d(i, j) ≤ d(i, k) + d(k, j)` 삼각 부등식이 distogram 확률 막대에서 불가능한 거리 구간을 걸러내는 과정을 실시간 Canvas/막대 그래프로 확인.
     - **`::lab diff` (4단계용 — 확산 잡음 제거 2D/3D 뼈대 복원)**:
       - 잡음 수준 `t` 슬라이더(`1.0 → 0.0`)와 시드 버튼으로 정해진 2D/3D 뼈대 점군에 가우시안 잡음을 더했다가 역방향으로 걷어 내는 과정을 체험하고, 다른 시드마다 조금씩 다른 앙상블 해가 나옴을 확인.
2. **(Part B — 콘텐츠 레인) 모듈 3편 완성 + 케이스 `::compare` 반영**:
   - `content/structbio/modules/sb-mod-02.md`, `sb-mod-04.md`, `sb-mod-06.md` 를 `status: outline` → `status: full` 로 완성한다:
     - `sb-mod-01/03/05`와 같은 수준의 구체적 수식·숫자 예제·기전 해설 작성(빈 말로 분량 채우기 금지).
     - `sb-mod-02`에 `::lab tri`, `sb-mod-04`에 `::lab diff` 삽입 및 기존 `::view` 키 연결.
     - `## 스스로 묻기`의 모든 `### 질문 N` 아래 `**답**:` 완성(각 3개 이상).
     - 모든 문헌에 실제 확인된 PMID/DOI/arXiv 번호 유지·검증(`confidence: medium`).
   - `content/structbio/cases/sb-case-01.md` (`::compare abl1 abl1-2hyy`, `::compare abl1-2hyy abl1-3ik3`) 및 `sb-case-02.md` (`::compare kras kras-6oim`, `::compare kras-4obe kras-6oim`)에 겹쳐 보기 지시줄을 추가한다.
   - *(효과)* 모듈 02/04/06이 `full`이 되면 `prompts/routine_structbio.md` 주간 루틴이 자동으로 우선순위 2번(`egfr`, `hbb`, `pcsk9` 신규 임상 구조 케이스 작성)으로 넘어간다.

---

## 검증 및 회귀 테스트 (고정 픽스처 기반)

- `pipelines/test_structbio.py` 확장 (`content/` 실파일 스캔 금지 — 고정 픽스처 + Node 실행 테스트):
  - `<sb3d-core>` `kabschAlign` / `matchResidues` Node 단위 테스트: 임의 `SO(3)` 회전+평행이동 복원 오차 `< 1e-4 Å`, 거울 반사(`det = -1`) 배제, 잔기별 편차 및 결손 잔기 교집합 정합성 검증.
  - `::compare` 계약 검증(정상 쌍 · 없는 키 · 교집합 0건), `::lab tri` / `diff` 등록 검증, CSS 색 하드코딩 금지 검증.
- `pipelines/test_constellation.py` 확장 (고정 픽스처 + Node 실행 테스트):
  - 토픽 정규화(`Obstetrics & Gynecology` == `Obstetrics and Gynecology`, `General Surgery` == `Surgery`, `Hematology`/`Oncology` 통합), `structbio` `math_lenses` → `lens:*` 및 `structbio` ↔ `paper` 매칭 검증.
  - `<cz3d-core>` `shortestPath` 및 `<cz-wrong-core>` 2계층 뿌리 전파(`rootHeat`) Node 단위 테스트.
  - `NAV_PAGES`에 `"structbio.html"` 포함 및 `constellation.html` 내 `learn-store.js` 로드/버전 일치 검증.
- **Part A 검증 체크리스트**:
  ```bash
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/indexer.py --check
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_structbio_web.py --check
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/export_constellation_web.py --check
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_structbio.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_constellation.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_sync_key.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_tracks_sync.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_ink.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/test_related.py
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
  ```
- **Part B 검증 및 게시**:
  - 위 `--check` 및 회귀 테스트 통과 후 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py -m "Phase 3 콘텐츠: 구조화학 모듈 완성 및 성좌·구조 연결"` 로 `main`에 게시한다.
