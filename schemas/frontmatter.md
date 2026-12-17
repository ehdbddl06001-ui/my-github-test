# Frontmatter 규격 (Storage Contract)

MedKOS의 모든 `.md` 파일은 최상단에 `---` 로 감싼 YAML frontmatter를 가져야 한다.
이 규격이 Markdown(원본)과 SQLite(색인)를 잇는 유일한 계약이다.
`pipelines/frontmatter.py` 가 이 규격대로 검증한다.

## 공통 필수 필드 (모든 타입)

| 필드 | 예시 | 설명 |
|------|------|------|
| `id` | `kmle-2026-0142` | 전역 고유. `state.py`의 `next_id()`로 발급 |
| `type` | `kmle` | `kmle`/`usmle`/`basic`/`paper`/`disease`/`drug`/`ailab`/`imaging`/`concept`/`genomics`/`reasoning` 중 하나 |
| `topic` | `Cardiology` | 대주제(검색·연결의 기준) |
| `date` | `2026-07-02` | 생성일(ISO 8601) |
| `confidence` | `high` | `high`/`medium`/`low` — 출처 신뢰도 |

## 공통 선택 필드

| 필드 | 예시 | 설명 |
|------|------|------|
| `subtopic` | `Heart Failure` | 세부 주제 |
| `source` | `KMLE 2026 / Claude` | 어디서 왔는가 |
| `edition` | `Guyton 14e` | 교과서일 때 판(version) |
| `tags` | `[HFrEF, SGLT2]` | 태그(리스트) |
| `related` | `[drug-sglt2i]` | 연결된 다른 문서 id(지식 그래프 씨앗) |
| `updated` | `2026-07-10` | 마지막 수정일 |

## 논문(`paper`) 선택 필드 (스크랩)

`pipelines/scrape_papers.py`(PubMed 스크랩)가 아래 메타를 채운다. 전부 선택 필드지만,
있으면 `docs/papers.js`(홈페이지 논문 피드)와 원문 추적에 쓰인다.

| 필드 | 예시 | 설명 |
|------|------|------|
| `journal` | `Circulation` | 저널명 |
| `pmid` | `"40123456"` | PubMed ID(중복 방지 키, 문자열로 저장) |
| `doi` | `10.1056/…` | DOI |
| `authors` | `["Anker SD", …]` | 저자(최대 8 + et al.) |
| `url` | `https://pubmed.ncbi.nlm.nih.gov/…` | 원문 링크 |
| `pubdate` | `"2026-06-28"` | 저널 게재일 |

스크랩 카드는 사실 메타데이터 + 원문 초록만 담고 `confidence: medium`으로 둔다.
해석(Summary/Clinical Impact/My Ideas)은 이후 `/gen-paper`로 사람이 검수해 채운다.

### 랜드마크(고인용) 논문 선택 필드

`pipelines/scrape_landmark_papers.py`가 파트별 '꼭 봐야 하는' 고인용 논문에 아래 메타를
채운다. 인용지표는 NIH iCite에서 온다. 있으면 `docs/papers.js`가 ⭐ 배지·인용순 정렬에 쓴다.

| 필드 | 예시 | 설명 |
|------|------|------|
| `landmark` | `true` | 파트별 고인용 랜드마크로 선정된 카드임을 표시 |
| `citations` | `1240` | 총 피인용수(iCite `citation_count`) |
| `rcr` | `18.70` | Relative Citation Ratio(분야·시기 정규화, 1.0=평균) |
| `nih_percentile` | `99.2` | NIH 기준 상위 백분위 |

랭킹은 결정론적으로 파이썬이 한다(인용수 우선, RCR로 tie-break). 카드 본문에는
선정 근거를 담는 `## Why must-read` 섹션이 추가되고, 나머지 골격은 스크랩 카드와 같다.
중복 판정은 스크랩과 같은 `state/seen_papers.json`(PMID)을 공유한다.

## AI/코딩 학습(`ailab`) 추가 선택 필드

의료 AI·코딩 공부용 카드(`type: ailab`). 공개 프로젝트(예: Keras 뇌종양 분할) 분석,
주간 실습 주제, 오픈 데이터 실습 노트를 **사람이 읽는 원본**으로 남긴다. 나머지 타입과
똑같이 공통 필수 필드(`id/type/topic/date/confidence`)를 갖고, 아래는 전부 선택이지만
있으면 `pipelines/export_ailab_web.py`(홈페이지 🤖 AI랩 피드)와 실습 링크에 쓰인다.

| 필드 | 예시 | 설명 |
|------|------|------|
| `kind` | `project` | 카드 성격: `project`(공개 프로젝트 분석)·`roadmap`(커리큘럼)·`weekly`(주간 실습)·`concept`(개념)·`mentor`(클로드와의 논의 노트)·`deepdive`(완료 주차 심화)·`log`(실제 실행 결과 로그)·`quest`(주차 밖 독립 심화 퀘스트)·`basics`(AI 기초 실험실 — 0주차 체험 카드)·`paper-prep`(도전! 논문 준비 트랙) |
| `framework` | `Keras 3` | 사용 프레임워크/스택 (Keras·PyTorch·MONAI 등) |
| `arch` | `3D U-Net` | 모델 구조 이름 (U-Net·ResNet·ViT·Transformer 등) |
| `modality` | `brain-mri` | 데이터 양식 키 (`brain-mri`·`ecg`·`chest-xray`·`ct`·`path`·`derm`·`fundus`·`tabular`·`text`) |
| `level` | `beginner` | 난이도 (`beginner`·`intermediate`·`advanced`) |
| `project_url` | `https://keras.io/…` | 분석 대상 원본 프로젝트 링크 |
| `dataset` | `BraTS` | 사용 오픈 데이터셋 이름 (`pipelines/datasets.py`의 키와 맞춘다) |
| `dataset_url` | `https://…` | 데이터셋 접근 링크 |
| `colab_url` | `https://colab.research.google.com/…` | 바로 실습할 Colab 노트북 링크 |
| `notebook` | `notebooks/ailab_brain_tumor_segmentation.ipynb` | repo 안 노트북 경로(Colab이 GitHub에서 바로 연다) |
| `week` | `1` | 주간 실습이면 커리큘럼 주차(1~12). 멘토 노트는 ISO 주차(파일명용) |

본문 섹션 관례: `export_ailab_web.py`는 **모든 `## ` 섹션을 저작 순서대로** 담으므로 섹션
제목은 자유다(한국어 가능). 프로젝트/개념 카드 권장 골격은 `## Overview`(한눈에)·
`## Architecture`(구조 도식, Mermaid/ASCII)·`## Data`·`## Code walkthrough`·
`## Instructions`(지시어/프롬프트가 뭘 시키는지 해설)·`## Exercises`·`## Resources`.
`confidence`는 공식 문서 기반이면 `high`, 정리·해석이 섞이면 `medium`. 결정론적인 것(주차
선정·데이터셋 목록)은 `pipelines/datasets.py`가 맡고, 카드는 해석·학습 노트를 담는다.

**AI 기초 실험실 카드(`kind: basics`)** — 12주 실습 앞의 0주차. `content/ailab/basics/ailab-basics-NN.md`, 번들은
`docs/ailab_basics.js`(`export_ailab_basics_web.py`), 화면은 `docs/ailab-basics.html`. 12주 피드(`docs/ailab.js`)에는 싣지 않는다.
추가 필드: `stage`(1~7 — 진단검사의 눈 · 모델이 배우는 법 · 검증 · 연구 설계의 눈 · 지금의 AI · 연구의 빈 곳 · 먼 곳에서 온 아이디어) ·
`order`(단계 안 순서) · `group`(선택 — 단계 안의 묶음 이름, 6 · 7단계 카드에 붙인다) ·
`lab`(실험 위젯 열쇠 — `docs/ailab-labs*.js` 의 `LAB("<열쇠>", …)` 에 있어야 하고 카드 하나에 하나) · `subtopic`(카드 제목) ·
`minutes` · `bridge`(닿는 과목 목록). 본문 절은 이 이름 · 순서 그대로: `## 한 줄` · `## 개념` · `## 실험` ·
`## 통계 · 예방의학 연결` · `## 검증 체크` · (`## 연구로 잇기` — 6단계부터 필수) · `## 퀴즈`(문항 셋 — `### 발문` · `1.`~`4.` · `정답: n` · `해설:`).
`## 연구로 잇기` 는 굵은 머리말 다섯 줄(**이미 이어진 곳** · **아직 빈 곳** · **연구 질문 예** · **필요한 자료 · 도구** · **내 첫 걸음**),
7단계는 여기에 **내 생각거리 — 검증 안 된 추측** 한 줄을 더한다. 7단계의 `## 통계 · 예방의학 연결` 은 화면에 「의학과 닿는 자리」로 나온다.
「실험」 절은 위젯에 실제로 있는 조절 이름만 굵게 적는다. 검사: `python pipelines/export_ailab_basics_web.py --check`.
선택 필드 `deep` — 3분으로 끝내지 않고 더 깊이 읽을 유전체학 창의 글 id(`genomics-chNN` · `genomics-pNN`, 실제로 있어야 한다).

## 유전체학 창(`type: genomics`) — 2026-12-09
`content/genomics/`. 공통 필수(id · type · topic · date · confidence)에 더해 `kind` 와 `subtopic`(제목). 번들 `docs/genomics.js`
(`export_genomics_web.py`), 화면 `docs/genomics.html`. 검사: `python pipelines/export_genomics_web.py --check`.

**장(`kind: chapter`)** — `chapters/genomics-chNN.md`. 교과서 T. A. Brown, *Genomes 5*(2023)의 장 순서만 따른다(본문은 새로 쓴다).
필드: `part`(1~4) · `chapter`(1~18 — 부와 영어 장 제목은 스크립트의 `CHAPTERS` 표와 맞아야 한다) · `status`(`outline` | `full`) ·
`labs`(화면의 실험 위젯 열쇠 목록) · `problems`(이 장에서 갈라지는 스레드 id 목록) · `minutes`.
본문 절: `## 한눈에` · `## 열쇠 낱말` · `## 열린 물음`(뼈대도 필수), `full` 이면 더해서 `## 깊이 읽기`(4,000자 이상, `###` 소절) ·
`## 스스로 묻기`(`### 질문` + 답, 5개 이상) · `## 의학과 닿는 자리` · `## 더 읽을 것`(번호 목록).

**열린 문제 스레드(`kind: problem`)** — `problems/genomics-pNN.md`. 필드: `area`(닿는 수학 · 생물 분야 목록) · `chapters`(닿는 장 id — 그 장의
`problems` 도 이 스레드를 가리켜야 한다) · `labs` · `status`(`open` | `parked` | `answered`) · `updated`.
본문 절(이 이름 · 순서): `## 물음` · `## 알려진 것` · `## 아직 모르는 것` · `## 스레드` · `## 작은 실험` · `## 문헌`.
`## 스레드` 의 차례는 `### Claude · YYYY-MM-DD` 또는 `### 나 · YYYY-MM-DD`(사용자의 글은 고치지 않고 그대로). Claude 가 던진 질문이 하나 이상 있어야 한다.
`## 문헌` 은 번호 목록 3건 이상이고 줄마다 `PMID …` · `doi:10.…` · `arXiv:…` 가운데 하나가 있어야 한다 — 그 번호로 실제 대조한 것만 싣는다.

**글 안의 지시줄(장 · 스레드 공통, 빈 줄로 띄운 한 줄)** — `::fig <열쇠>`(도해 — `docs/genomics-figs*.js` 의 `FIG`) · `::3d <열쇠>`(돌려 보는 모형 —
`docs/genomics-3d.js` 의 `MODEL`) · `::lab <열쇠>`(화면의 실험 — frontmatter `labs` 에 있는 것) · `::video <유튜브 id 11자> | <제목> | <채널>`
(oEmbed 로 확인한 것만 · 누르기 전에는 불러오지 않는다) · `> **요점**: …`(강조 상자). 깊이 읽기 장은 `###` 소절마다 요점 상자와, 장 전체에 그림 · 모형 3개 이상.
스레드는 `## 알려진 것` 에 그림 · 모형 2개 이상. 가리키는 열쇠가 없으면 `--check` 가 막는다.

**멘토(논의) 노트(`kind: mentor`)** — 클로드와 심화학습·코드보완·새기능을 토론하는 통로.
`content/ailab/mentor/mentor-YYYY-Www.md`에 쌓이며 섹션 골격은 `## Overview`·`## 심화 학습`·
`## 코드 보완`·`## 새 기능 아이디어`·`## 다음 주 추천`·`## 내 답변`(사용자가 채우는 빈칸,
왕복용)·`## Resources`. `/ai-mentor` 스킬이 생성하고, 홈페이지 🤖 AI랩 맨 위에 뜬다.

**심화 카드(`kind: deepdive`)** — 이미 통과(`check_week`)한 주차를 되돌아보며 깊이를 채우는
카드. `week`에 대상 주차, `related`에 원 실습 카드 id를 넣는다. 섹션 골격은 `## Overview` →
`## A.`(무엇을 했나) → `## B.`(구조·문제점) → `## C.`(다른 구조·대안) → `## D.`(모델 심화) →
`## E.`(자율학습 로드맵) → `## Architecture`(Mermaid) → `## Exercises`·`## Resources`·
`## My notes`. 대상 주차 선정(결정론)은 `pipelines/deepen.py`가 하고 `/deepen-week` 스킬이
생성한다. '이미 심화한 주차'는 별도 state가 아니라 이 카드들에서 역산한다(Source of Truth =
content). 홈페이지 🤖 AI랩에서 멘토 다음 우선순위로 뜬다.

**실행 로그 카드(`kind: log`)** — "내가 **실제로** 돌린 노트북의 결과"를 남기는 사실 기록.
클로드가 낡은 repo 노트북을 보고 **예측**하지 않도록, 실제 코드·수치의 Source of Truth를
repo에 박아두는 것이 목적이다. `content/ailab/logs/ailab-YYYY-NNNN.md`에 쌓이고, 결정론적으로
`pipelines/ingest_run.py`가 노트북이 남긴 `result.json`(또는 플래그)에서 생성한다(LLM이 수치를
지어내지 않는다). 아래 필드를 `frontmatter`에 담는다(전부 `type: ailab`, `kind: log`).

| 필드 | 예시 | 설명 |
|------|------|------|
| `week` | `1` | 어느 주차 실습의 실행인가 |
| `split` | `intra` | 데이터 분할 방식(`intra`=무작위/통과용 · `inter`=DS1/DS2 환자단위/실전) |
| `metric` | `macro_f1` | 채점 지표(커리큘럼 게이트와 같은 이름) |
| `value` | `0.8273` | 그 지표의 실측값 |
| `passed` | `true` | 게이트 통과 여부 |
| `notebook` | `notebooks/week01_ecg_1dcnn.ipynb` | **실제로 돌린** repo 안 노트북 경로(예측 방지의 핵심) |
| `checkpoint` | `drive:MedKOS/ailab/week01/week01_best.keras` | 베스트 가중치 위치(Drive는 파생물) |

`deepen.py`는 심화 대상 주차의 로그가 있으면 **glob 추정 대신 이 `notebook`·`value`를 그대로**
쓴다. 로그는 무거운 `.ipynb`를 대신하는 가벼운 요약이지만, 노트북 자체도 함께 커밋하면
클로드가 셀 단위로 실제 코드를 읽어 정확히 피드백할 수 있다(예측 0).

**심화 퀘스트(`kind: quest`)** — 12주 커리큘럼(주차)과 **직교하는 독립 심화 트랙**. 어떤 실습에서
나온 발견(예: inter-patient에서 S·F 붕괴)이 **한 주차 숙제로 끝낼 수 없는 열린 문제**일 때, 그걸
별도 퀘스트로 큐에 넣는다(논문급 방법 — SMOTE·도메인적응·self-supervised·파운데이션 모델 등을
제대로 다룬다). 주차 게이트(metric·target)가 없고 **로드맵과 실험 큐**를 담는다.
`content/ailab/quests/`에 쌓이며, `week`에 얽매이지 않는다(있어도 '출발점 주차' 참조용).
`/gen-quest` 스킬이 만들고, 홈페이지 🤖 AI랩 '실습 진도'에 **🎯 심화 퀘스트** 블록으로 뜬다.
섹션 골격: `## Overview` → `## 왜 독립 퀘스트인가` → `## 문제 정의` → `## 접근 로드맵` →
`## Architecture`(도식) → `## 실험 큐` → `## Resources` → `## My notes`.

퀘스트 진척을 홈페이지에서 보이게 하는 필드(전부 선택, 갱신형):

| 필드 | 예시 | 설명 |
|------|------|------|
| `status` | `active` | `active`/`paused`/`done` — 퀘스트 상태 |
| `baseline` | `inter macro 0.432 · S 0.179` | 출발점 수치(원천 로그에서) |
| `next_goal` | `실험1 RR-hybrid → S 0.18을 0.4+로` | **이후 목표**(홈페이지에 크게 뜬다). 실험을 하나 끝낼 때마다 갱신 |

**퀘스트 진척 루프**: 실험을 돌리면 `ingest_run.py --quest <퀘스트id> --step "<실험명>" --value <값>
--split inter --note "<한 줄 관찰>"` 로 **로그를 퀘스트에 귀속**시킨다(로그 frontmatter에 `quest`·
`step`이 붙는다). 홈페이지 🎯 심화 퀘스트 블록은 그 퀘스트에 귀속된 로그들을 **결과 목록**으로,
카드의 `next_goal`을 **다음 목표**로 함께 보여준다. → "결과가 쌓이고 다음 목표가 갱신되는" 게
MedKOS에서 그대로 보인다.

**도전! 논문 준비(`kind: paper-prep`)** — 본과 3학년 PK·시험 리듬과 병행해 공개 데이터셋으로 SCI 투고를 준비하는 전용 트랙.
`content/ailab/paper-prep/paper-prep-0N.md`, 번들은 `docs/research.js`(`export_research_web.py`), 화면은 `docs/research.html`.
12주 피드(`docs/ailab.js`)에는 싣지 않는다.
추가 필드: `track`(1..4) · `priority`(`main`|`sub`) · `stage`(`idea`|`literature`|`protocol`|`experiment`|`writing`|`submitted`) ·
`pk_rotation` · `repo_target`(`ecg-lab`|`medkos`|`separate`) · `external_repo_url`(선택) · `datasets[]` · `genomics_links[]` ·
`target_journals[]` · `updated`.
본문 절 순서: `## 한 줄 가설` · `## 6단계 마일스톤`(`### 1.`~`6.`) · `## 이번 주 15분 미션` · `## 확정된 결정` ·
`## 아직 고민 중인 쟁점` · `## 연구 대화 스레드`(`### Claude · YYYY-MM-DD` / `### 나 · YYYY-MM-DD`) · `## 연결된 자료`.
검사: `python pipelines/export_research_web.py --check`.

## 추론 마인드맵 (reasoning)
`content/reasoning/rs-YYYY-NNNN.md` — 「🌌 3D 지식 성좌」의 추론 마인드맵 카드(2026-12-11). 한 주제를 여섯 수학 렌즈로 넓혀 보고,
저장소의 논문 · 정리본과 **근거가 있는 연결**과 **아직 검증하지 않은 추측**을 따로 적는다. id 는 `state.next_id('reasoning')`.
번들 `docs/constellation.js`(`export_constellation_web.py`), 화면 `docs/constellation.html`. 검사: `python pipelines/export_constellation_web.py --check`.

| 필드 | 예시 | 설명 |
|------|------|------|
| `type` · `kind` | `reasoning` · `map` | 고정 |
| `subtopic` | `"부정맥은 회로다 — …"` | 주제명(화면의 제목) |
| `seed_ids` | `[cn.cardio.….…, paper-2026-0510]` | 출발점이 된 문서 id — **저장소에 실제로 있는 것만**(논문 · 정리본 · 유전체학 · AI 기초 · 논문 준비) |
| `lenses` | `[topology, dynamics, geometry]` | 쓴 렌즈 둘 이상: `geometry` `algebra` `topology` `graph` `prob_info` `dynamics` — 본문의 렌즈 소절과 같아야 한다 |
| `status` | `exploring` | `exploring`(넓히는 중) · `synthesized`(한 번 묶었다) · `parked`(잠시 둠) |
| `updated` | `2026-12-11` | 마지막으로 손본 날 |
| `confidence` | `medium` | 모델은 `high` 를 찍지 않는다. `review_status: reviewed` 도 사람만 |

본문 절(이 이름 · 이 순서):
- `## 중심 물음`
- `## 6대 렌즈 확장` — `### 기하학` · `### 대수학` · `### 위상수학` · `### 그래프·네트워크` · `### 확률·정보이론` · `### 동역학·제어` 가운데 둘 이상.
  소절 안에 적은 문서 id 는 그 렌즈와 「가설」 선으로 이어진다.
- `## 논문·개념 연결 근거` — 저장소 문서 id 와 그 문서가 실제로 말하는 것만. 새 PMID · DOI · arXiv 를 지어내지 않는다
  (본문의 `PMID …` 는 저장소 논문 카드에 있는 번호여야 `--check` 를 지난다).
- `## 검증 안 된 추측(가설 가지)` — 한 줄에 하나, `- **[렌즈 이름]** 추측 …`. 화면에서 점선 + 「가설」 표시.
- `## 스레드` — `### 나 · YYYY-MM-DD` / `### Claude · YYYY-MM-DD` 차례(사용자의 글은 고치지 않는다). Claude 차례는 사용자가 답할 질문 1~2개로 끝난다.

사실 엣지와 가설 엣지는 번들에서도 섞지 않는다(`kind: fact | hypothesis`). 사실 엣지는 저장소에 적힌 관계와 글자 · 통계 근거
(공유 핵심어 · 유사도)만으로 만들고, 이 카드가 세운 연결은 모두 가설이다.

## 문제형(`kmle`/`usmle`) 추가 필수 필드

| 필드 | 예시 | 설명 |
|------|------|------|
| `stem` | `62세 남성이 …` | 문제 지문(정답 힌트 포함 금지) |
| `choices` | `["A. …", "B. …"]` | 보기(리스트) |
| `answer` | `C` | 정답 |
| `answer_separated` | `true` | 정답이 stem과 분리됐음을 명시(필수) |

문제형 선택 필드: `explanation`(해설), `difficulty`(1~5 정수).

## 구조화학 (structbio)
`content/structbio/` — 「🧬 구조화학 · 분자 3D 랩」(2026-12-11). 세 가지가 같은 타입을 쓴다:
`modules/sb-mod-NN.md`(6단계 학습 모듈 · `kind: module`) · `cases/sb-case-NN.md`(임상 케이스 · `kind: case`) ·
`runs/sb-run-YYYY-NNNN.md`(내 실행 로그 · `kind: run` — **스크립트가 쓴다**).
번들 `docs/structbio.js`(`export_structbio_web.py`), 화면 `docs/structbio.html`. 검사: `python pipelines/export_structbio_web.py --check`.

공통 필수: `id` · `type: structbio` · `kind` · `topic` · `subtopic` · `date` · `updated` · `confidence`(`low` | `medium` — **`high` 금지**) · `source` · `tags`.

| kind | 추가 필수 | 선택 | 본문 절(이 이름 · 이 순서) |
|---|---|---|---|
| `module` | `stage`(1~6, id 의 번호와 같아야 한다) · `stage_name` · `status`(`outline` \| `full`) · `math_lenses`(`geometry` `algebra` `topology` `graph` `prob_info` `dynamics` 중) | `minutes` · `labs`(`rama` `se3` `pae` `viewer` `bench`) · `views` · `concepts` | `한눈에` · `수학·기하 직관` · `아키텍처·원리` · `판독·검증 체크` · `의학·약리학 연결` · `스스로 묻기` · `문헌` |
| `case` | `target_key`(`targets.yaml` 의 열쇠) | `gene` · `uniprot` · `mutations` · `drugs` · `pdb_ids`(등록부에 있는 것만) · `concepts` · `views` | `임상·약리 맥락` · `구조적 기전` · `변이·결합 포켓 해석` · `AlphaFold·실험 구조 한계` · `문헌` |
| `run` | `tool`(`colabfold` \| `af3` \| `rosettafold` \| `rfdiffusion` \| `esmfold`) · `target` · `seq_len` · `mean_plddt` · `ptm` | `iptm` · `target_key` · `notebook` · `status` | `실행 설정` · `실측 지표` · `구조 관찰` · `스레드` |

규칙
- **지표를 손으로 적지 않는다.** `seq_len` · `mean_plddt` · `ptm` · `iptm` 은 구조 캐시(`docs/assets/structbio/run-<id>.json`)의 값과
  같아야 한다(`--check` 가 대조한다). 캐시는 `fetch_structbio.py` · `ingest_structbio_run.py` 가 받은 파일에서 셈해 만든다.
- `status: full` 이면 「스스로 묻기」에 `### 질문 N` 이 3개 이상 · 각 질문에 `**답**` · 「문헌」에 번호 매긴 줄 2건 이상.
  `outline` 은 1건 이상. 문헌 줄에는 `PMID` · `DOI` · `arXiv` 번호가 있어야 한다(도구로 확인한 것만).
- 본문에서 쓸 수 있는 세 줄: `::view <캐시 열쇠>`(3D 로 보기 — 캐시가 있어야 한다) · `::lab rama|se3|pae|viewer|bench|tri|diff` ·
  `::compare <기준 열쇠> <비교 열쇠>`(겹쳐 보기 — 두 캐시가 다 있고 · 표적이 같고 · 번호가 같은 잔기가 3개 이상. 아니면 오류).
- `concepts` 의 id 는 `content/concepts` 에 실제로 있어야 하고, 백틱으로 감싼 문서 id 는 저장소에 있는 것만(없으면 오류).
- 6단계가 다 있어야 한다(한 단계라도 비면 오류). 뼈대는 `outline` 로 표시한다 — 거짓 완성보다 낫다.

## USMLE(`usmle`) 추가 필수 필드

웹/CLI 퀴즈에서 Step·과목으로 나눠 풀 수 있도록 아래 두 필드를 반드시 넣는다.

| 필드 | 예시 | 설명 |
|------|------|------|
| `step` | `"Step 1"` | `"Step 1"`(기초의학) 또는 `"Step 2"`(임상) |
| `exam_subject` | `Pharmacology` | 퀴즈 과목 분류(아래 목록에서 하나) |

- Step 1 과목: Pharmacology, Immunology, Biochemistry, Microbiology, Pathology, Physiology
- Step 2 과목: Internal Medicine, Surgery, Neurology, Pediatrics, Obstetrics & Gynecology, Psychiatry
- 본문 `## 정답 및 해설` 섹션은 `pipelines/export_usmle_web.py`가 그대로 파싱해 웹/CLI
  해설로 쓴다. `- **키**: 값` 형식의 불릿을 유지한다.
- **오답감별은 보기별 하위 불릿**으로 쓴다(한 줄에 A~E를 뭉치지 않는다). 파서가
  하위 불릿을 줄바꿈으로 보존하고 웹이 보기별로 줄을 나눠 렌더한다:
  ```
  - **오답감별**:
    - (A) …왜 틀렸는지…
    - (C) …
  ```
- 문항 품질(에포님 떠먹임 금지·활력징후 4종·동질적 보기·오답감별 letter 커버리지)은
  `pipelines/lint_questions.py`가 KMLE·USMLE 공통으로 기계 검증한다(커밋 전 ERROR 0).

## 오픈데이터 영상 문항(`imaging`) 계약

의대_시험지_제작(`medical_exam_builder_v6`) 아침 루틴이 만든 **실제 영상(ECG·CT·피부·병리·CTG)
문항**을 `opendata medkos-export` 가 옮겨 놓는 카드. 저장 위치 `content/imaging/{연도}/imaging-YYYY-NNNN.md`,
영상은 `docs/assets/imaging/<id>.<ext>`. 문제형 공통 필수(`stem/choices/answer/answer_separated`)에
아래가 얹힌다. 웹은 `pipelines/export_imaging_web.py` → `docs/questions_imaging.js` → 「🩻 영상」 덱.

| 필드 | 예시 | 설명 |
|------|------|------|
| `style` | `kmle_style` | **필수.** `kmle_style`(①~⑤) / `usmle_style`(A~E) — 웹 글머리·형식 필터 |
| `modality` | `ECG` | 영상 종류(ECG·CT·DERMOSCOPY·HISTOLOGY_IHC·CTG …) |
| `figure` | `{type: image, src: assets/imaging/…png, caption, alt}` | 실제 영상. `src` 는 docs/ 기준 상대경로. 캡션에는 데이터셋·라이선스·작도 규약만(진단·기록번호 금지) |
| `attribution` | `{dataset, license, license_url, url, asset_id, text}` | 출처·라이선스 — 채점 후 해설 아래에만 표시 |
| `run_id` / `qid` | `20260913T…_7072fb0c` / `Q0001` | 원 세트와 문항 — 내보내기 멱등 키, 폐기 대장 대조 키 |
| `difficulty_label` | `상` | 빌더 난이도 원문(중/상/최상). `difficulty` 정수는 3/4/5 로 매핑 |
| `authoring_key` | `D13-LQT` | 빌더 은행 키 |

카드는 **파생물**이다 — 원본은 빌더 run 의 `audit/questions.json`. 문항을 고치려면 빌더에서 폐기
(`opendata discard-question`)하고 다시 만든다. 폐기된 문항의 카드는 다음 `medkos-export` 가 지운다.
`## 정답 및 해설` 은 `- **정답 핵심**` `- **오답 이유**`(보기별 하위 불릿 `- ① …`) `- **함정**`
`- **학습목표**` `- **근거·출처**` 불릿으로 쓰며, 파서(`export_usmle_web.explanation_items`)가 그대로 읽는다.

## 구조화 임상 자료 & 해설 부록 (문제형 선택)

실제 시험처럼 **차트형 자료(활력징후·검사소견)**를 주고, 해설엔 **일반화 결정표**를
붙이기 위한 선택 필드. 웹 퀴즈가 이를 **박스**로 렌더한다(`app.js`의 `dataBox`·
`renderAppendix`). 영상의학 이미지는 다루지 않으므로, 필요한 이미지 소견은 `stem`에
텍스트로 기술하고 `confidence`를 조정한다.

| 필드 | 형태 | 설명 |
|------|------|------|
| `vitals` | 리스트 of `{name, value}` | 활력징후. 문제 상단 칩 박스로 렌더 |
| `labs` | 리스트 of `{name, value, ref}` | 검사 소견 표(항목/값/참고치). 그 상황에서 실제로 함께 나오는 **정상값도** 준다 — 무엇을 낮추고 무엇은 넘겨도 되는지는 `design.findings` 에 적는다(정상값의 개수는 난이도가 아니다) |
| `appendix` | 맵 | 해설 부록. `가이드라인`(여러 줄 → 결정표 박스), `최신지견`(문자열), `참고문헌`(리스트) |
| `figure` | 맵 | 도형(파형·영상). export가 **결정론적 SVG로 생성**해 문제 상단에 렌더(`type: ecg`·`ecg_signal`·`ecg12`), 또는 `type: image`(docs/ 기준 `src` 의 실제 영상 파일) |

```yaml
vitals:
  - {name: 혈압, value: "170/110 mmHg"}
labs:
  - {name: 혈소판, value: "90,000 /mm³", ref: "150,000–400,000"}   # 이상(핵심)
  - {name: AST, value: "35 U/L", ref: "< 40"}                      # 정상 — HELLP 가능성을 낮춘다(design.findings 에 역할 기록)
appendix:
  가이드라인: |
    (중증도 × 재태주수 × 태아상태 → 처치, 각주로 약물 factoring)
  최신지견: "핵심 한 줄."
  참고문헌: ["ACOG …", "Williams …"]
figure:                       # (1) 수식 합성 — 리듬형
  type: ecg
  rhythm: afib                # sinus·brady·tachy·afib·flutter·vtach·vfib·cavb·asystole
  rate: 112                   # 생략 시 리듬별 기본값
# 또는 (2) 실데이터 렌더 — 오픈 신호 DB
figure:
  type: ecg_signal
  source: assets/ecg/mitdb-100.json   # ingest_ecg.py 산출물
  lead: MLII
```

### `figure` (심전도) 규칙 — 매우 중요
- **type=ecg (수식 합성)**: `pipelines/gen_ecg_svg.py`가 수식으로 생성(AI 이미지
  아님). `rhythm`이 곧 정답이니 문항 정답과 **반드시 일치**시킨다.
  - 다룰 수 있는 것 = **리듬·간격·무질서형만**(위 rhythm 목록).
  - **금지 = 모양·ST·유도별 진단**(브루가다·STEMI·심막염 등): 12유도와 정확한 파형
    모양이 본질이라 합성하면 틀린 도형이 된다.
- **type=ecg_signal (실데이터·단일 유도)**: `assets/ecg/*.json`(오픈 DB 신호)을
  `render_signal_svg.py`로 렌더. **진짜 파형**이라 모양이 본질인 진단도 안전.
- **type=ecg12 (실데이터·12유도)**: PTB-XL 등 12유도 에셋을 표준 3×4 + 리듬 스트립으로
  렌더(`twelve_lead_svg`). **브루가다·STEMI·각차단 등 모양·유도별 진단은 이 경로로만**
  다룬다(합성 금지). 재배포 가능한 **오픈 라이선스만**, `source`·`참고문헌`에 출처 표기.
  새 레코드는 `pipelines/ingest_ecg.py`로 오프라인 1회 커밋(S3 미러는 assets/ecg/README).

## 출제 설계 `design` · 검토 상태 `review_status` (문제형 선택 — 2026-09-19 이후 kmle·usmle·imaging 은 `design` 필수)

문항이 **무엇을 평가하고 어떤 정보가 어떤 역할을 하는지**를 남긴다. 웹은 이것으로 채점 후에만
「정보를 어떻게 선별했는가」 블록을 그린다(`app.js renderTriage` — 핵심 판단 요약은 펼치고 단서별 분류는 접는다).
형식은 `pipelines/question_design.py`(린터가 호출)가 검사한다. 계약(`frontmatter.py`)은 「있으면 사전」까지만 본다.

| 필드 | 형태 | 설명 |
|------|------|------|
| `design.target` | 문자열 | `진단`·`감별`·`검사 선택`·`치료`·`다음 처치`·`기전`·`금기`·`예후` 중 하나 |
| `design.decision` | 문자열 | 정답을 고르게 하는 핵심 판단 한 문장 |
| `design.rival` | letter 또는 리스트(1~2) | 학습자가 실제로 혼동할 오답 |
| `design.discriminator` | 문자열 | 그 대안과 정답을 가르는 소견(`rival` 이 있으면 필수) |
| `design.steps` | 정수 1~4 | 정답까지 필요한 판단 단계 — difficulty 의 근거 |
| `design.findings` | 리스트 of `{item, role, why}` | 주요 정보의 역할(≤ 10). `role` ∈ `key`·`rule_out`·`management`·`background`(여러 개 가능, 첫 역할이 주 역할). `item` 은 발문·활력징후·검사에 **있는 표현 그대로**(그림 소견은 `영상:`·`심전도:` 로 시작) |
| `design.summary` | 문자열 | 핵심 판단 요약 2~3문장 |
| `design.switch` | `{choice, condition}` | (선택) 어떤 조건이 바뀌면 다른 보기가 더 적절해지는가 |
| `design.trap` | `{id, side}` | (선택, 2026-09-29) 이 문항이 쓰는 **함정 계열**(`content/traps/<id>.yaml`)과 쪽 — `trap`(단서에 끌리는 lure 계열이 오답, 정답은 truth 계열) · `mirror`(같은 단서인데 lure 계열이 정답). 형식은 `pipelines/traps.py`(린터가 호출)가 등록부와 대조한다. 아래 「함정 계열 등록부」 |
| `review_status` | `unreviewed`·`reviewed`·`needs_revision` | 사람의 **의학적 내용 검토** 상태. 없으면 unreviewed |
| `reviewed_by` · `review_note` | 문자열 | `reviewed` 일 때 필수 — 누가 무엇을 어떤 근거로 확인했는지 |

`confidence` 는 **출처 신뢰도**이고 `review_status` 는 **사람의 내용 검토**다 — 생성 모델의 confidence 로
검토 완료를 대신하지 않는다. 검토지는 `python pipelines/review_questions.py <파일|--date YYYY-MM-DD>`.

```yaml
design:
  target: 다음 처치
  decision: "12개월 이상·접종 완료·수막 자극 징후 없는 단순 열성경련 → 요추천자 불필요"
  rival: B
  discriminator: "요추천자는 수막 자극 징후·12개월 미만·접종 불완전·항생제 선행일 때 고려"
  steps: 2
  findings:
    - {item: "약 2분간 한 뒤 저절로 멈췄다", role: key, why: "15분 미만 전신 경련"}
    - {item: "목이 뻣뻣하지 않고", role: rule_out, why: "세균수막염 가능성을 낮춘다(배제는 아니다)"}
    - {item: "Hib·폐렴구균을 포함해 일정대로 모두 맞았고", role: management, why: "요추천자 기준에 해당하지 않음"}
    - {item: "CRP", role: background, why: "약간 높지만 바이러스 초기에 흔한 범위"}
  summary: "…2~3문장…"
  switch: {choice: B, condition: "목이 뻣뻣하거나 의식이 돌아오지 않으면 요추천자가 필요하다."}
review_status: unreviewed
```

## 함정 계열 등록부 — `content/traps/<id>.yaml` (2026-09-29)

**보기를 가르는 함정**(발문의 한 소견이 보기 한 무리로 끌어당기는데 정답은 다른 무리에 있는 구조)을 계열 하나당 YAML 하나로 둔다.
Markdown 이 아니라서 색인·검색 번들에는 들어가지 않는다. 문항은 `design.trap` 으로 가리킨다. 검사는 `python pipelines/traps.py check`
(등록부 + 표시한 문항 — 등록부가 바뀌면 `publish.py` 가 자동으로 돈다). 규칙은 `/gen-kmle` 「함정 계열」.

| 필드 | 형태 | 설명 |
|---|---|---|
| `id` | `tr.<과>.<계열>` | 파일 이름과 같다 |
| `title` · `why` | 문자열 | 계열 이름 · trap 쪽에서 lure 계열이 왜 틀리는가(1~2문장) |
| `status` | `active`·`retired` | retired 는 큐에 나오지 않고 새 문항에 쓰면 WARN |
| `found` · `found_note` | 날짜 · 문자열 | 등록일 · 무엇과 비교해 무엇이 없었나(외부 문항 원문은 싣지 않는다) |
| `exams` | `[kmle, usmle]` | 문항을 둘 시험 — 시험마다 두 쪽을 센다 |
| `objectives` · `topics` | 목록 | 학습 목표(정리본 id) · 문항 topic — 큐가 목표를 넘기고, 표시 안 된 후보는 이 범위에서만 찾는다 |
| `cue` | `{text, patterns}` | 끌어당기는 소견 한 줄 + 발문·활력징후·검사에서 찾을 정규식(대소문자 무시, 한·영) |
| `lure` | `{family, examples, patterns, min}` | 끌려가는 오답 계열 — 보기 글에서 찾을 정규식, trap 쪽 문항에 둘 최소 개수(기본 2) |
| `truth` | `{family, answer, patterns}` | trap 쪽 정답 계열과 대표 정답(`answer` 가 `patterns` 에 걸려야 한다) |
| `discriminators` | 문장 목록(≥ 2) | 두 계열을 가르는 소견 — `[[출처id: 쪽]]` 근거 |
| `mirror` | `{when, answer}` | lure 계열이 정답이 되는 조건과 그때의 정답(`answer` 는 lure 패턴에 걸려야 한다). `want.mirror: 0` 이면 생략 |
| `write_notes` | 문장 목록 | 그 계열로 문항을 쓸 때 단일 최선의 답을 지키는 조건 |
| `want` | `{trap: N, mirror: N}` | 시험마다 둘 문항 수(기본 1·1) — 모자라면 `traps.py queue` 에 나온다 |
| `related` | 계열 id 목록 | 같은 목표의 짝 계열 |
| `sources` | 목록 | 정리본 `sources` 와 같은 형식(`id·org·title·year·checked_at·checked·verified` + https url·doi·pmid 또는 교과서 citation) — 확인한 것만 |
| `review_status` | `unreviewed`·`reviewed`·`needs_revision` | reviewed 는 사람의 `reviewed_by`·`review_note` 만 |

## 오답 뒤 학습 흐름 — 문항 선택 필드 `objective` · `version` · `distractors` · `case_path` (2026-09-18)

채점 뒤 앱이 「오답 확인 → 선택한 오답과 정답 비교 → 개념 정리본 → 판단 도식 → 인출 확인 → 변형 문제 → 복습 기록」을
그린다. 없으면 있는 것만 보여 준다(옛 문항은 그대로 동작). 형식은 `pipelines/concepts.py`(린터가 호출)가 본다.

```yaml
track: weak                                  # 하루 세트의 칸(weak 🎯 약점 · base ⚖️ 기본, 2026-11-29~ — weak_track.py plan)
weak_point: wp.imjp26b.019                   # 약점 칸이 맡은 판단 지점(content/weak_points/) — track: weak 일 때만
# 영상 카드(type: imaging, exam-builder 가 만든다)도 2026-11-30~ 같은 두 필드 + kmle_topic 을 가질 수 있다:
#   kmle_topic: Cardiology   # 국시형 영상 카드의 KMLE 과목 이름(가중치 · 두 칸 덱이 글 문항과 같은 이름으로 센다).
#                            # 없으면 weak_weights.yaml imaging_topics 가 한국어 topic 을 옮긴다.
objective: cn.peds.febrile-seizure.workup   # 개념 정리본 id(학습 목표 단위 — 질환명으로 합치지 않는다)
version: 1                                   # 문항을 고치면 올린다(학습 기록이 어느 판을 풀었는지 남긴다)
distractors:                                 # 정답이 아닌 보기별 비교. 학습자가 「모른다」고 단정하지 않는다
  B:
    tempting: "왜 끌리는가"
    answer_first: "왜 정답이 먼저인가"
    discriminator: "가르는 소견(문항 안의 정보)"
    when_right: "이 보기가 맞는 경우 — 의학적으로 타당할 때만"
    split: cns                               # 정리본 도식에서 이 보기와 갈리는 노드 id
case_path:                                   # 이 사례가 도식을 지나는 길(선을 따라 이어져야 한다)
  visit:
    - {node: cns, state: normal, note: "목경직 없음 · 대천문 편평"}   # state: path·normal·abnormal·unknown·not_done
    - {node: risk, state: unknown, note: "항생제 선행 투여는 문항에 정보 없음"}  # 정보 없음을 음성으로 채우지 않는다
```

## 개념 정리본(`concept`) 계약 — `content/concepts/<과>/<id>.md`

id 는 `cn.<과>.<주제>.<학습목표>`(파일 이름 = id). 같은 질환이라도 평가 목표가 다르면 다른 정리본이다.
필수: `title` · `objective` · `objective_kind`(design.target 과 같은 목록) · `condition` · `version`(내용을 바꾸면 올림) ·
`review_status`(reviewed 는 사람의 `reviewed_by`·`review_note` — 모델 이름이면 거부) · `summary`(빠른 요약 목록) ·
`exams`(kmle/usmle) · `sources`(각 `id·org·title·year·checked_at·checked` + https url/doi/pmid).
선택: `math_lenses`(기초·임상 공통, 명시적인 수학·원리 분류 목록. `geometry` · `algebra` · `topology` · `graph` · `prob_info` · `dynamics` 중 선택) ·
`criteria`(각 `id·name·kind·population·statement·exceptions·source(=sources.id)·basis(current|past_exam)·exams`) ·
`diagram`(`pipelines/decision_diagram.py` 규격 — 세로·판단 노드 갈래 2개 이상·라벨 필수·「추가 정보 필요」 노드 필수) ·
`note_form`(2 = 판형 2, 2026-09-25 — 있으면 `concepts.py` 가 모양 예산을 WARN 으로 본다: summary 3~5줄·「결론:」「시험 단서:」 머리말·한 줄 ≤110자, title ≤40자, 도식 노드 판단 ≤30·나머지 ≤40자, 라벨 ≤14자; 규칙 `/gen-concept`) ·
근거 대시보드용 선택 필드로 `guideline_diff`(지침과 교과서 차이 메모), `retraction_status`(`clean`, `corrected`, `concern`, `retracted`), `verification_log`(날짜와 변경 내용 목록)를 쓸 수 있다. 같은 이름의 본문 2단계 제목도 읽으며 frontmatter 값이 우선한다. 출처 접근 성공은 본문 대조를 뜻하지 않는다.

퀴즈 오답 보기 `d`는 기존 문자열과 `{text, trap_type, rationale}` 객체를 함께 허용한다. `trap_type`은 `similar_disease`, `wrong_indication`, `wrong_workup_order`, `patient_condition_shift` 중 하나다. `python pipelines/quiz_workpack.py scaffold --p0-only`로 생성한 비공개 초안에서 문항별로 사용할 슬롯 3개만 남기고 보기와 감별 근거를 적는다. 사람이 원문을 확인한 뒤에만 `needs_human_review`를 false로 바꾼다. `validate`와 `apply --dry-run`은 원본을 수정하지 않는다.

`checks`(인출 확인 `{q, a}` + 선택 `d`: 30초 퀴즈 함정 보기 1~3개 — 이 정리본 다른 질문의 답과 겹치면 ERROR) · `variants`(변형 문제 — 일반 덱에 섞이지 않는다. 오답에서 나온 변형은 `of: <틀린 문항 id>` ·
`changed: "<바꾼 단서 → 결과>"` · `flip: true|false`(답이 바뀌는가) — 앱 「오늘 다시 풀 것」이 그 문항의 변형을 먼저 낸다) ·
`see_also`(함께 볼 과 이름 또는 실재하는 다른 정리본 ID 목록. 자기 참조와 없는 ID는 오류다. 과목명은 연결 근거로 쓰지 않는다) ·
`sources[].watch.pattern`(출처 쪽의 판·날짜 문자열 — `check_sources.py` 가 개정 신호로 본다) ·
`figures`(그림 ≤ 3 — `concept_figures.py add` 가 채운다: `id·file(docs/assets/figures/)·kind·at(## 절)·shows·look_for(1~3)·label(데이터 라벨 그대로)·
label_basis(dataset_expert|published_figure)·reference·paper·doi·paper_cited_by·credit·license·url·asset` + 선택 `from_question·privacy_check·crop`) ·
`figures_wanted`(요청 — `{source, shows, codes|diagnoses|genes|tissues}` 또는 PMC_OA `{query, caption_terms, modality}`, 등록 안 된 출처는 `note`) ·
`figures_none`(그림이 필요 없는 이유) · `figures_rejected`(`{asset, reason}` — 수확이 다음 후보를 받는다).
**시험 포인트 · 체크리스트(2026-11-23, 둘 다 선택)** — `exam_points: {kmle: "…", usmle: "…"}`: 국내 기준 · 약제 · 역학이 미국과 **다를 때만** 한 줄씩
(같으면 쓰지 않는다 — 「시험 쟁점」의 「시험에서는」과 겹치지 않게, 쟁점이 아닌 출제 맥락만). `checklists: [{name, items: [{label, points}] 또는 [글], cutoffs}]`:
항목을 세어 판정하는 점수 · 진단 기준(CURB-65 · CHA2DS2-VASc · Wells · Jones). 수치와 항목은 대조한 출처의 것만 적고 `[[출처: 위치]]` 를 단다.
둘 다 학습서 · 앱이 상자로 그린다(`note_parts.py` · 판형 12).
**국내 vs 해리슨(2026-11-25, 선택)** — `kr_diffs`: 이 정리본에 넣은 국내 지침 ↔ 해리슨 22판 대조 항목 id 목록(`content/outline/kr_vs_harrison/*.yaml`
의 `diff.<과>.<주제>.<요점>`) · `kr_diffs_skip`: 같은 슬롯이지만 이 목표와 무관해 넣지 않은 항목 id. 한 id 는 둘 중 하나에만. 큐 `[krdiff]` 가
정리본 `outline` 슬롯에 닿는 차이 항목(`same` 제외) 가운데 둘 다에 없는 것을 낸다. id 가 대조 파일에 있는지는 `kr_guidelines.py --check` 가 본다.
넣는 자리는 「시험 쟁점」 맥락 카드(시험 기준 = 국내 · 다른 기준 = 해리슨)와 `exam_points` — 규칙 `/gen-concept` 「국내 vs 해리슨」.
**기초 뿌리(2026-11-21)** — 임상 정리본: `roots`(그 판단 밑의 기초 정리본 id 목록 — 있어야 하고 `layer: basic` 이어야 한다) 또는
`roots_none`(기초 기전이 없는 이유 한 줄). 둘을 함께 쓰지 않는다. 기초 정리본: `layer: basic`(없으면 clinical) ·
`discipline`(physiology/pathology/pharmacology/biochemistry/genetics/microbiology/immunology/anatomy/histology/embryology —
`books_config.yaml` 의 `disciplines`, topic 이 그 학문별 책으로 가야 한다) · `system`(장기계통 — `concepts.SYSTEMS`) ·
`textbook_check`(checked = 전공 교과서 본문과 대조 / pending = 교과서는 있으나 아직 못 읽음 / unavailable = 등록된 교과서 없음 —
checked 가 아니면 학습서에 「전공 교과서 미대조」). 임상 정리본도 `discipline` 꼬리표만은 달 수 있다(학문별 책 목차의
「다른 책에 실린 단원」에 제목이 적힌다). 받치는 임상 정리본 목록은 저장하지 않고 `concepts.root_supports()` 로 계산한다. 규칙 `/gen-concept` 「[root]」.
본문은 `## 정의` · `## 병태생리` · `## 기전에서 소견으로` · `## 감별` · `## 검사` · `## 치료` · `## 권고와 예외` ·
`## (심화) …`. 본문 HTML 은 허용 태그만 남긴다(스크립트·속성·링크 제거 — 출처 링크는 `sources` 에서만).

**깊이(2026-09-18 학습서 판형 2)** — 한 단원을 읽으면 「정상 기능 → 이상이 생기는 기전 → 증상·검사 소견 → 감별·기준 →
치료 선택 → 반응 확인·재평가」가 이어져야 한다. 원인·치료명 나열로 설명을 대신하지 않는다. 정상·음성 결과의 해석 한계,
수치의 단위·적용 조건, 치료의 적응·금기·예외·재평가 기준을 줄이지 않는다. 역할을 나눈다: `summary` = 전체 관계,
본문 = 이유, `tables` = 차이 비교, `diagram` = 흐름(아래에 노드를 되풀이하지 않고 `diagram_notes` 로 그림에 없는 조건만).

**분량 · 중복(2026-11-23)** — `concepts.py` 가 WARN 으로만 알린다(커밋 · 게시를 막지 않는다): 본문(frontmatter 뒤의 글 전체) 3,200자 초과 ·
`diagram_notes` 4줄 초과 · `summary` 가 `## 판단` 절의 문장을 되풀이 · `variants` 없음. `criteria` 는 수치 · 컷오프 전용. 규칙 `/gen-concept` 「분량 · 중복」.

| 필드 | 내용 |
|---|---|
| `sources[].verified` | `text`(권고·서술 본문 대조) · `abstract`(초록만) · `citation`(서지만). text 가 아니면 근거 표시에 † |
| `sources[].locator` 없이 본문에서 | `[[출처id: 쪽·절·표]]` 로 근거 위치를 단다. `[[?출처id: …]]` = 이 주장만 원문 미대조(†). 교과서는 url 대신 판·장·쪽 `citation` |
| `criteria[].locator` | 기준의 원문 위치(예: `Guideline 16.2(p.13)`). PDF 는 기준을 `kind` 별 비교표로 싣는다 — 다른 지침의 기준은 행을 나눠 합치지 않는다 |
| `tables` | `{id, title, role(differential·treatment·criteria·severity·tests·monitoring·comparison), span(full·column), section(이 표를 둘 본문 절 제목), columns, rows, note}`. 한 단 표는 4열, 전체 너비는 6열까지 — 넘으면 역할별로 나눈다. 같은 대상·출처는 `note` 에서 한 번 |
| `pitfalls` | 혼동하기 쉬운 점 `{contrast, point, exception, cites, covers:[문항id:보기]}` — 오답에서 드러난 혼동을 **일반화**한다. 학습자가 왜 골랐는지 추측하거나 「모른다」고 쓰지 않는다. `covers` 에 없는 오답은 학습서가 문항의 `discriminator`·`when_right` 로 자동 보탠다 |
| `diagram_notes` | 도식만으로 전달되지 않는 조건·예외(문장 목록) |

## 원칙

1. **정답 분리**: `stem`에는 정답을 유추시키는 표현을 넣지 않는다. 정답·해설은
   `answer`/`explanation` 필드에만 둔다. `answer_separated: true`를 반드시 명시.
2. **출처 충돌 시**: 임의로 하나를 고르지 말고 `source`/`edition`/`date`를 남기고
   `confidence`를 낮춘다.
3. **id는 절대 재사용/역행 금지**: 항상 `state.next_id()`로만 발급.

## 최소 예시 (KMLE 문제)

```markdown
---
id: kmle-2026-0142
type: kmle
topic: Cardiology
subtopic: Heart Failure
source: "KMLE 2026 / Claude Routine"
confidence: high
date: 2026-07-02
tags: [HFrEF, SGLT2, GDMT]
related: [disease-heart-failure, drug-sglt2i]
stem: "62세 남성이 3개월간 악화된 호흡곤란으로 내원하였다. EF 30%. 다음 중 사망률 감소가 입증된 치료는?"
choices: ["A. 디곡신", "B. 다파글리플로진", "C. 아스피린", "D. 이뇨제 단독", "E. 칼슘차단제"]
answer: "B"
answer_separated: true
explanation: "HFrEF에서 SGLT2 억제제는 사망률·입원율 감소가 입증된 GDMT의 축이다."
difficulty: 3
---

## 문제
62세 남성이 3개월간 악화된 호흡곤란으로 내원하였다. EF 30%.
다음 중 사망률 감소가 입증된 치료는?

- A. 디곡신
- B. 다파글리플로진
- C. 아스피린
- D. 이뇨제 단독
- E. 칼슘차단제

## 정답 및 해설
> 정답은 별도 섹션. B — HFrEF에서 SGLT2 억제제는 GDMT의 핵심.
```
