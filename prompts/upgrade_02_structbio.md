# 업그레이드 2 지시서 — 「🧬 구조생물학 · 분자 3D 랩 (AlphaFold · RoseTTAFold 학습 & 실전)」 + 주간 자동 동기화

이 문서는 **Claude Code 실행용 마스터 지시서(Phase 2)** 입니다.
AlphaFold2/3 · RoseTTAFold · RFdiffusion · ESMFold의 **기하·대수 원리 학습 → 브라우저 3D 구조/pLDDT/PAE 뷰어 → Colab 실전 예측 및 결과 역수입 루프 → 주간 자동 동기화**를 MedKOS에 구축합니다.

---

## 0. 선행 조건 확인 (Phase 1 병합 검증) 및 실행 원칙

1. **선행 상태 검증 (필수)**:
   - 먼저 `git fetch origin main && git checkout main && git pull --ff-only origin main` 으로 최신 `main`을 받는다.
   - Phase 1 산출물(`pipelines/export_constellation_web.py`, `docs/constellation.html`, `docs/constellation.js`)이 `main`에 병합되어 있는지 확인한다. **없으면 중단하고 보고한다.**
2. 최신 `main`에서 작업 브랜치 `claude/structbio-lab` 을 생성·체크아웃한다(`git checkout -b claude/structbio-lab origin/main`).
3. 항상 `CLAUDE.md`, `schemas/frontmatter.md`, `pipelines/publish.py`, `pipelines/test_sync_key.py`, `docs/sw.js`, `docs/ink.js`, `functions/api/ink.js`, `docs/tracks-sync.js` 규칙을 준수한다.
4. Windows 환경에서는 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1` 을 적용한다.
5. `docs/sw.js`의 현재 `VERSION` 번호를 동적으로 읽어 `+1` 올리고(예: `medkos-v83` → `medkos-v84`), 모든 HTML의 `?v=`를 일치시킨다.
6. **수치/문헌 지어내기 금지**: pLDDT, PAE, pTM, PDB ID, UniProt ID, PMID/DOI/arXiv 번호는 실제 API·문헌 또는 실측 로그에서 확인한 값만 사용한다.

---

## 1. 데이터 계약 및 원본 구조 (`content/structbio/`)

1. **`pipelines/frontmatter.py` 및 `schemas/frontmatter.md` 갱신**:
   - `VALID_TYPES`에 `"structbio"` 를 추가하고 `schemas/frontmatter.md`에 아래 3종 `kind` 규격을 문서화한다.
2. **원본 3종 (`type: structbio`)**:
   - **① 학습 모듈 (`kind: module`)**: `content/structbio/modules/sb-mod-0N.md` (1~6단계)
     - 6단계 커리큘럼:
       1. 단백질 3D 기하학 — 주쇄 이면각(\(\phi, \psi\)), Ramachandran 토러스(\(T^2\)), 접촉 행렬
       2. 공진화(MSA)에서 Distogram으로 — Evoformer, 삼각 부등식 어텐션(Triangle Multiplicative Update)
       3. 3D 대칭성과 대수학 — 회전군 \(SO(3)\) · 강체 변환군 \(SE(3)\) 등변성, IPA(Invariant Point Attention)
       4. 세대별 모델 비교 — AlphaFold2 vs RoseTTAFold / RoseTTAFold-All-Atom vs AlphaFold3(Diffusion) vs ESMFold(pLM) vs RFdiffusion
       5. 신뢰도 판독 실전 — pLDDT · PAE · pTM/ipTM 해석과 함정(IDR, 다형성, 리간드 부재)
       6. 임상·약리학 응용 — 병원성 미스센스 변이(AlphaMissense), 결합 포켓, 약물 내성, De novo 설계
     - frontmatter: `stage`(1..6), `subtopic`, `status`(`outline` | `full`), `math_lenses[]`, `labs[]`, `minutes`, `confidence: medium`.
     - 본문 필수 절: `## 한눈에`, `## 수학·기하 직관`, `## 아키텍처·원리`, `## 판독·검증 체크`, `## 의학·약리학 연결`, `## 스스로 묻기`(`### 질문` + 답, `full`은 3개 이상), `## 문헌`(검증된 PMID/DOI/arXiv, `full`은 2건 이상).
   - **② 임상·약물 구조 케이스 (`kind: case`)**: `content/structbio/cases/sb-case-0N.md`
     - frontmatter: `subtopic`, `uniprot`, `pdb_ids[]`, `gene`, `mutations[]`, `drugs[]`, `concepts[]`(실제 존재하는 `content/concepts/` ID만), `target_key`, `confidence: medium`.
     - 본문 필수 절: `## 임상·약리 맥락`, `## 구조적 기전`, `## 변이·결합 포켓 해석`, `## AlphaFold·실험 구조 한계`, `## 문헌`.
   - **③ 실전 실행 로그 (`kind: run`)**: `content/structbio/runs/sb-run-YYYY-NNNN.md`
     - `ingest_structbio_run.py` 가 결정론적으로 생성한다(LLM이 점수를 지어내지 않는다).
     - frontmatter: `tool`(`colabfold` | `af3` | `rosettafold` | `rfdiffusion` | `esmfold`), `target`, `seq_len`, `mean_plddt`, `ptm`, `iptm`(선택), `notebook`, `struct_asset`, `status`.
     - 본문: `## 실행 설정`, `## 실측 지표`, `## 구조 관찰`, `## 스레드`(`### 나 · YYYY-MM-DD` / `### Claude · YYYY-MM-DD`).
3. **타깃 레지스트리 (`content/structbio/targets.yaml`)**:
   - 주간 자동 동기화할 핵심 임상·약리 표적 목록 정의:
     - `abl1` (UniProt `P00519`), `egfr` (UniProt `P00533`), `hbb` (UniProt `P68871`), `kras` (UniProt `P01116`), `pcsk9` (UniProt `Q8NBP7`).
   - 각 항목에 `uniprot`, `pdb_ids`, `sites`(주요 변이/활성 부위 잔기 번호 및 라벨), `concepts`(repo 내 실제 존재하는 `content/concepts/` ID 확인 후 연결)를 기록한다.

---

## 2. 결정론적 구조 데이터 수집 · 역수입 · 내보내기 파이프라인

1. **`pipelines/fetch_structbio.py`**:
   - `content/structbio/targets.yaml`을 읽어 공개 **AlphaFold DB API** (`https://alphafold.ebi.ac.uk/api/prediction/<uniprot>`) 및 **RCSB PDB API**에서 메타데이터와 구조 파일(CIF/PDB) + PAE JSON을 내려받는다.
   - 브라우저에서 빠르게 그릴 수 있는 **경량 3D 번들** `docs/assets/structbio/<key>.json` (단백질당 목표 ≤ 40 KB) 을 생성한다:
     - 스키마: `{ key, uniprot, pdbId, source, version, fetchedAt, seq, ca: [[x,y,z], ...], ss: "H|E|C...", plddt: [...], paeGrid: { size: 32, values: [...] }, sites: [{ res, label, kind }] }`
   - **필수 안전 규칙**:
     - 오프라인 테스트용 `--fixture` 모드를 반드시 지원한다.
     - API 호출 실패 시 기존 캐시 JSON을 빈 값이나 0으로 덮어쓰지 않고, 명시적 경고 및 non-zero exit(전체 실패 시)를 반환한다(`test_landmark.py`의 위장 실패 방지 원칙 준수).
2. **`pipelines/ingest_structbio_run.py`**:
   - 사용자가 ColabFold / AlphaFold Server / RFdiffusion에서 얻은 `scores.json` + `.pdb`/`.cif` (+ 선택 `pae.json`)를 입력받아 `docs/assets/structbio/run-<id>.json` 과 `content/structbio/runs/sb-run-YYYY-NNNN.md` 를 결정론적으로 생성한다.
3. **`pipelines/export_structbio_web.py [--check]`**:
   - `content/structbio/**/*.md` + `targets.yaml` + `docs/assets/structbio/*.json` 메타를 검증·집계해 `docs/structbio.js` (`window.MEDKOS_STRUCTBIO`) 를 생성한다.
   - `--check` 모드: 필수 절, 문헌 ID 형식(PMID/DOI/arXiv 정규식), `concepts[]` 실존 여부, `target_key` 캐시 정합성을 검증한다.

---

## 3. 브라우저 3D 분자 뷰어 · 수학 위젯 · 실전 워크벤치 (`docs/structbio.*`)

- **파일 생성**:
  - `docs/structbio.html`
  - `docs/structbio.css`
  - `docs/structbio-3d.js`
  - `docs/structbio-app.js`
  - `docs/structbio-ink.js`
- **경량 3D 단백질 백본·신뢰도 뷰어 (`docs/structbio-3d.js`)**:
  - 외부 CDN 없이 Canvas 2D 3D 투영으로 Cα 백본 튜브/리본 렌더링 + 드래그 회전/줌 + 잔기 클릭 툴팁.
  - 4가지 색상 모드: ① **pLDDT 4단계 신뢰도** ② **2차 구조(α-helix / β-sheet / Loop)** ③ **소수성(Kyte-Doolittle)** ④ **변이·결합 포켓 핀 강조**.
  - **PAE 2D 히트맵 연동**: PAE 행렬에서 `(i, j)` 도메인 블록을 클릭/선택하면 3D 백본에서 해당 두 잔기 구간을 강조하고 예상 위치 오차(Å)를 표시한다.
- **인터랙티브 원리 위젯**:
  - **Ramachandran \((\phi, \psi)\) 토러스 위젯**: \(\phi, \psi\) 각도 슬라이더로 펩타이드 결합 평면 3D 회전과 허용/입체충돌 영역을 실시간 확인.
  - **\(SE(3)\) 회전·평행이동 불변성 위젯**: 3D 좌표에 임의 회전/이동을 적용해도 잔기 간 거리 행렬(Distogram)과 로컬 프레임 내적(IPA)이 불변임을 직접 확인.
- **실전 사용 워크벤치 (`Run Workbench` 탭)**:
  - FASTA 서열 또는 UniProt ID 입력 → 브라우저 내 즉시 분석(길이, 근사 분자량, 순전하, Kyte-Doolittle 소수성 그래프) → 목적(단일체/복합체·리간드/변이 비교/De novo 설계)별 권장 도구(ESMFold/ColabFold vs AlphaFold Server/Boltz-1/RFAA vs RFdiffusion+ProteinMPNN) 안내 + Colab 노트북 바로 열기 링크 + `ingest_structbio_run.py` 복사용 명령어 생성.
  - 내 실행 로그(`kind: run`) 3D 비교 뷰 + **「🤖 Claude에게 구조 해석 질문 복사」** (`[MedKOS 구조생물학 · …]`).
- **Colab 실습 노트북 2종 생성 (`notebooks/`)**:
  - `notebooks/structbio_colabfold.ipynb` (Google Drive `MyDrive/MedKOS/structbio/` 마운트, ColabFold 실행, PDB + `result.json` + PAE 저장)
  - `notebooks/structbio_rfdiffusion_intro.ipynb` (RFdiffusion + ProteinMPNN 백본 설계 입문 + 결과 요약 JSON 저장)
- **MedKOS 공통 규격 통합**:
  - `theme.js?v=<NEW_VER>` 를 스타일시트보다 먼저 로드하고, pLDDT 4단계 및 2차 구조 색상 토큰은 반드시 `docs/style.css` 맨 위 `:root` / `html[data-theme="dark"]` 블록에만 정의한다(블록 밖 하드코딩 색 금지).
  - `docs/sw.js` `VERSION` `+1`, 모든 HTML의 `?v=` 동기화, `SHELL` 및 `DATA_RE`(`structbio\.js`) 등록, 모든 HTML `<nav class="nav">`에 `🧬 구조화학`(`structbio.html`) 링크 추가.
  - **필기 연동**: `docs/ink.js` 및 `functions/api/ink.js`의 허용 목록(`DOCS`, `DOC_ID_RE`)에 `structbio` 추가, `structbio.html`에 `<script src="ink.js?v=…" data-ink-host="structbio">` + `docs/structbio-ink.js` 연결(모듈·케이스 본문에 `data-bk` 부여, 스스로 스크롤하는 내부 상자 금지).
  - **동기화 연동**: `docs/tracks-sync.js`에 `structbio` 학습 진도·북마크·메모 암호화 병합 로직 추가.
  - **3D 지식 성좌 연동**: `pipelines/export_constellation_web.py` 가 `content/structbio/**/*.md` 를 읽어 `유전체 ↔ 구조화학 ↔ 개념 정리본 ↔ 논문 ↔ 6대 수학 렌즈`가 3D 성좌에 함께 뜨는지 확인·보강한다.

---

## 4. 초기 시드 콘텐츠 작성 (확인된 사실만 사용)

- **학습 모듈 6종 (`content/structbio/modules/sb-mod-01~06.md`)**:
  - 모듈 1(단백질 기하학·Ramachandran), 모듈 3(\(SE(3)\) 등변성·IPA), 모듈 5(pLDDT·PAE 판독)는 `status: full` 완성본으로 작성한다.
  - 모듈 2, 4, 6은 `status: outline` 뼈대 및 핵심 질문으로 작성한다(주간 루틴이 순차 확장).
- **임상 구조 케이스 2종 (`content/structbio/cases/sb-case-01~02.md`)**:
  - `ABL1 T315I` 약물 내성 케이스 및 `KRAS G12C` 공유결합 포켓 케이스를 실제 문헌(PMID/DOI) 및 구조 데이터(`fetch_structbio.py` 실행 결과, 네트워크 불가 환경 시 확인된 공개 PDB/UniProt 구조 픽스처 또는 Actions 실행 안내) 기준으로 작성하고, 가능한 범위의 경량 3D JSON 캐시를 `docs/assets/structbio/`에 생성한다.

---

## 5. 자동 업데이트 파이프라인, 스킬 및 루틴 구축

1. **`pipelines/publish.py`**:
   - `BUNDLES` 목록에서 `"export_constellation_web.py"` 바로 앞에 `"export_structbio_web.py"` 를 추가한다.
2. **`pipelines/scrape_papers.py`**:
   - `TOPICS` 딕셔너리에 `"Structural Biology"` 주제를 추가한다:
     `("AlphaFold"[Title/Abstract] OR "RoseTTAFold"[Title/Abstract] OR "protein structure prediction"[Title/Abstract] OR "de novo protein design"[Title/Abstract])`
3. **`.github/workflows/structbio-sync.yml` 신규 작성**:
   - 스케줄: 매주 수요일 `21:00 UTC` (KST 목요일 06:00) + `workflow_dispatch`.
   - 단계: `python pipelines/fetch_structbio.py` → `export_structbio_web.py --check` → `export_structbio_web.py` → `export_constellation_web.py` → `indexer.py --check` → 변경 시 `content/structbio docs/assets/structbio docs/structbio.js docs/constellation.js` 를 `main`에 커밋·푸시 → `RCLONE_CONF_BASE64` 설정 시 `rclone sync content/ gdrive:MedKOS/content/`.
4. **`.github/workflows/pages.yml`**:
   - `workflow_run.workflows` 목록에 `"StructBio sync (weekly)"` 를 추가한다.
5. **스킬 & 루틴 문서**:
   - `.claude/skills/structbio/SKILL.md` 를 신규 작성한다:
     - 앱에서 복사해 온 `[MedKOS 구조생물학 · …]` 처리 절차, `kind: run` 해석 토론 규칙, 주간 루틴 우선순위(루틴 컨테이너 외부망 차단 전제: repo 내 캐시 JSON 및 스크랩 논문만 사용, 수치 지어내기 금지)를 명문화한다.
   - `prompts/routine_structbio.md` 가 이미 repo에 있으므로 CLI 플래그나 경로 조정이 필요할 때만 동기화한다.
   - `CLAUDE.md` 에 「🧬 구조생물학 · 분자 3D 랩」 안내 절을 간결하게 추가한다.

---

## 6. 회귀 테스트 및 검증 기준 (고정 픽스처 기반)

- `pipelines/test_structbio.py` 신규 작성 (`CLAUDE.md` 원칙에 따라 실제 `content/` 전수 스캔이 아닌 고정 픽스처 기반):
  - CIF/PDB 경량 파싱 및 PAE 다운샘플링 검증
  - `fetch_structbio.py --fixture` 및 API 실패 시 기존 캐시 보호 검증
  - `ingest_structbio_run.py` 결정론적 로그 카드 생성 검증
  - `export_structbio_web.py --check` 검증
  - `structbio.html` 테마 토큰 위치, `sw.js`, `tracks-sync.js`, `ink.js`/`functions/api/ink.js`, `constellation` 연동 배선 검증
- `pipelines/test_sync_key.py`의 `Theme.PAGES`에 `"structbio.html"` 추가.
- `.github/workflows/tests.yml`에 `python pipelines/test_structbio.py` 추가.
- **완료 전 필수 확인**:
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
  PYTHONIOENCODING=utf-8 PYTHONUTF8=1 python pipelines/publish.py --selftest
  ```
- 모든 테스트 통과 후 `claude/structbio-lab` 브랜치를 푸시해 PR을 열고, CI(`tests.yml`) 통과 확인 뒤 `main`에 병합하고 결과를 보고한다.
