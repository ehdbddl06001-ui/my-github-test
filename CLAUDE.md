# MedKOS — 개인 의료 지식 운영체제

국시(KMLE)·USMLE 대비용 개인 문항·오답·학습서 플랫폼. 이 파일은 매 세션·매 루틴 실행에 자동 로드된다.
규칙은 여기와 `.claude/skills/` 에 두고, 루틴 프롬프트는 얇게 유지한다(프롬프트 원문은 `prompts/`).
사용자는 본2 — **MedKOS 는 국시·USMLE 전용**이다. 학교 내신 기준·문항은 넣지 않는다(학교 정리본은 드라이브 `의대_정리본_제작`).
- **예외(2026-09-28 사용자 결정) — 전문의급 문항**: `의대_정리본_제작` 의 `BOARD` 세트(전문의 시험급, 내신이 아니라 표준의학으로 답하는 문항)는 `work/board_to_medkos.py` 로 `content/kmle/` 에 옮길 수 있다. 조건 셋 — ① 학교 자료 근거(`[L]`·`[S]`·`[필기]`)·교수 이름·강의/수업/내신/정리본 표기·쟁점 번호를 모두 뺀다 ② 출처는 표준 근거만(해리슨 인쇄쪽·지침·논문은 PMID) ③ 그림은 오픈데이터 영상만(강의 슬라이드·교과서 그림 금지 — kmle 카드에는 싣지 않고 소견을 글로 적는다). 태그 `전문의급`·`board`, `source: "전문의급 · <날짜>"`, `review_status: unreviewed`.

## 먼저 볼 곳 — 작업별 길잡이

| 하려는 일 | 규칙 | 핵심 명령 · 파일 |
|---|---|---|
| KMLE·USMLE 문항 만들기 | `/gen-kmle`(품질 규칙·2026-09-25 감사 규칙), `/daily-run` | `lint_questions.py <파일들>` (ERROR 0 · 세트 mix WARN 해소) |
| 🎯 약점 칸 · ⚖️ 기본 칸(두 칸 학습) | 아래 「두 칸 학습」 — 외부 시험 집계만, 원문 금지 | `weak_track.py plan/stats/check` · `pipelines/weak_weights.yaml` · `content/weak_points/` |
| 함정 계열(보기를 가르는 함정) 등록·조회 | `/gen-kmle` 「함정 계열」 — 파악되면 등록하고 루틴이 두 쪽(trap·mirror) 문항을 채운다 | `traps.py similar/list/queue/check`, 등록부 `content/traps/`, 문항 `design.trap` |
| 오답 정리본 쓰기·손질·판형 2로 옮기기 | `/gen-concept`(판형 2 · 본보기 `cn.derm.pityriasis-versicolor.treatment`) | `concept_queue.py --limit N` → `concepts.py`(오류 0) |
| 기초의학 정리본 · 기초 뿌리 잇기 | `/gen-concept` 「[root]」 — 기전 단위 · 학문별 책 · 앞으로 틀리는 것부터 | `concepts.py --basic`(있는 기초 정리본) · 큐 `[root]` · `books_config.yaml` `disciplines`·`textbooks` |
| 과별 PDF 학습서 | 아래 「오답 뒤 학습 흐름」 | `.github/workflows/books.yml`, `build_books.py --only <과> --out <임시>` |
| 판단 도식 | `decision_diagram.py`(배치는 코드가 정한다) | 노드 글 판단 ≤ 30자 — 안 들어가면 `concepts.py` ERROR |
| 정리본 그림(심전도·조직·영상) | `/gen-concept` 「[figure]」 — **확실한 라벨만**(전문가 데이터셋 라벨·논문 그림 설명) | `concept_figures.py find/add/want/none/reject/status` · 수확은 exam-builder `opendata demand` |
| 오픈데이터 영상 문항 | **여기서 만들지 않는다** — 빌더(`exam-builder`)의 `opendata medkos-export`. 하루 세트의 영상 반쪽이라 국시형은 KMLE 덱 · USMLE형은 USMLE 덱에 섞여 나온다(카드 `kmle_topic` · `track` · `weak_point`) | `content/imaging/`, `export_imaging_web.py`, `weak_track.py points --image` |
| 매일 심전도(🫀 덱) | 여기서 만들지 않는다 — 빌더의 매일 심전도 트랙(`ecg_daily.yaml` · `opendata ecg-plan`, run `일일심전도_<날짜>`). 덱 = 영상 카드 중 `modality: ECG`, 오답은 `wrong_imaging` 공유 | `docs/app.js` `ECG` · `deckWrong()` |
| 유전체학 창(깊이 읽기 · 열린 문제 스레드) | `/genomics` — 아래 「유전체학 창」. 문헌은 도구로 확인한 것만 | `export_genomics_web.py --check` · `test_genomics.py` · `content/genomics/` |
| 🌌 지식 성좌 · 추론 마인드맵 | `/reasoning-map` — 아래 「3D 지식 성좌」. 저장소에 있는 id 만 · 사실과 가설 분리 | `export_constellation_web.py --check` · `test_constellation.py` · `content/reasoning/` |
| 🧬 구조화학(AlphaFold · 분자 3D) | `/structbio` — 아래 「구조생물학 · 분자 3D 랩」. **지표는 캐시에서 셈한 것만** | `export_structbio_web.py --check` · `test_structbio.py` · `content/structbio/` |
| AI·코딩 학습 | `/gen-ailab` `/ai-weekly` `/deepen-week` `/gen-quest` `/ai-mentor` `/ai-debug` | 아래 「실행 로그 루프」 |
| 커밋 | `python pipelines/publish.py -m "…"` (콘텐츠 = main, 코드 = `--branch claude/…` + PR) | 아래 「커밋 전 필수 순서」 |

### 루틴(Claude Routine, 클라우드) — 무엇이 언제 도나
| 루틴 | 시각(KST) | 하는 일 | 프롬프트 |
|---|---|---|---|
| 매일 하루 KMLE 문항 제작 | 월·수·금 05:00 | **글 16**(`weak_track.py plan --total 16` — 기본 10 · 약점 6) + 정리본 큐 조금. 하루 32의 **영상 16**은 아래 영상 루틴 | `prompts/routine_kmle.md`(얇음 → `/daily-run`) |
| USMLE 콘텐츠 생성 | 화·목 05:00 | Step 1·2 각 6문항(과목마다 1개, 2026-11-03~) | `prompts/routine_usmle.md` |
| 오답 정리본 06:00·18:00 | 매일 | 정리본 큐 전부(50분 예산, `[root]` 새 기초 정리본은 실행당 2개) → `[figure]` → `[restyle]` → `[gap]`. 쓴 정리본마다 `--suggest-links` 후보를 대조해 `roots` · 교차 `see_also` 채택, 게시 전 자기감사(`--audit` + 수치 · 미대조 · 일관성) | `prompts/routine_concepts.md` |
| 3D 추론 마인드맵 주간 확장 | 일 07:00(2026-12-22 등록) | 저장소 자료만으로 추론 마인드맵 1건(`/reasoning-map`) | `prompts/routine_reasoning.md` |
| 구조화학 주간 확장 | 토 07:00(2026-12-22 등록) | 뼈대 모듈 1개를 깊이 읽기로 또는 케이스 1건(`/structbio`) | `prompts/routine_structbio.md` |
| 오픈데이터 영상 반쪽 | 매일 05:00 | 월·수·금 국시형 영상 16 · 화·목 USMLE형 영상 6(따로 된 「영상 세트」 없음, 2026-11-29~) · 매일 심전도 3(🫀, 주말 포함) — exam-builder → MedKOS 내보내기 | exam-builder 저장소 |

GitHub Actions: `books.yml`(학습서, cron 06:30 이지만 **실제 발화는 2시간 넘게 늦다** — 09-23·24 모두 08:50 무렵),
`wrong-sync.yml`(오답 동기화), `drive-sync.yml`, `scrape-papers.yml`·`landmark-papers.yml`, `pages.yml`.
`structbio-sync.yml`(구조 캐시 주간 재수집 — 수 21:00 UTC / 목 06:00 KST).
`guideline-watch.yml`(월 10:30 KST — 등록된 지침 57갈래의 **새 판**을 PubMed 에서 찾고, 옛 판을 인용한 문항 · 정리본 목록을 라벨 `guideline-watch` 이슈 하나에 갱신. 새 후보가 처음 나온 주에만 댓글).
`tests.yml`(2026-11-10) — **PR 마다 코드 시험**(books.yml 관문 묶음 + `test_question_design.py`·`test_state.py`·`indexer.py --check`). 실제 콘텐츠 전수 검사는 넣지 않는다.
루틴 컨테이너는 **PubMed·doi.org·NCBI 를 막는다**(출처 원문 대조·PMID 찾기는 PC 세션이나 Actions 가 한다).

### 검증 — 무엇을 돌리나
| 명령 | 무엇을 막나 | 관문 |
|---|---|---|
| `python pipelines/indexer.py --check` | frontmatter 계약 | 커밋 전 필수 |
| `python pipelines/lint_questions.py <파일>` | 문항 품질(ERROR)·세트 구성·정답 순서(WARN) | 문항 커밋 전 |
| `python pipelines/concepts.py` | 정리본 계약·**도식이 한 쪽에 들어가는가**·출처·판형 2 예산·분량·중복(WARN) | 정리본 커밋 전 |
| `python pipelines/test_learning_books.py` | 코드 회귀(도식 배치·학습 상태 JS/Python 일치·PDF·드라이브) — **고정 픽스처만** | books.yml 관문 |
| `python pipelines/test_content.py` | 실제 정리본·문항 전수(계약·도식 크기) | books.yml 에서 따로 — 실패해도 다른 책은 만든 뒤 작업을 실패로 알림 |
| `python pipelines/test_question_design.py` | 출제 설계·린트 규칙 | 코드 변경 시 |
| `python pipelines/traps.py check` | 함정 계열 등록부(패턴·출처)·`design.trap` 표시 문항 | 등록부를 고쳤을 때(publish.py 가 자동) |
| `python pipelines/blind_check.py report` | 정답 키 블라인드 대조(답을 가린 묶음을 새 모델 세션이 풀어 키와 맞춤 — 불일치 · 모호만 해리슨 22판 · 지침으로 판정) | PC 세션, 루틴 밖 |
| `python pipelines/question_reports.py` | 앱의 「이 문항이 이상하다」 신고 목록(열림/닫힘) | PC 세션 — 처리 규칙은 `/gen-kmle` 「신고 처리」 |

코드 시험이 실제 콘텐츠를 읽게 만들지 않는다 — 루틴이 쓴 정리본 하나가 모든 책을 멈춘다(2026-09-23·24 실패).

## 대원칙
- `content/**/*.md` 가 유일한 Source of Truth. `db/`·Google Drive는 파생물이다.
- 모든 `.md` 는 `schemas/frontmatter.md` 규격의 frontmatter를 반드시 갖는다.
- 결정론적 작업(파싱·DB쓰기·동기화·ID발급·배치)은 `pipelines/*.py` 를 호출한다.
  숫자 세기·파일 이동·도식 좌표 같은 일을 LLM이 직접 하지 않는다.
- 문제(kmle/usmle)는 정답·해설을 stem과 분리한다(`answer_separated: true`).
- 문제는 **출제 설계(`design`)를 먼저 정하고** 쓴다 — 무엇을 평가하는지·핵심 판단·혼동 대안·정보 역할.
  정상 소견·배경 정보는 의도된 설계라 「길다」는 이유로 빼지 않는다(규칙: `/gen-kmle`).
  답은 **문항 안의 판단으로만** 가려져야 한다 — subtopic·정답 위치 순환·한정어·보기 길이로 새지 않게(2026-09-25 감사).
  `confidence` 는 출처 신뢰도이고 의학적 검증이 아니다 — 검토 완료는 사람이 `review_status: reviewed` 로만 표시한다.
- 출처가 충돌하면 임의로 고르지 말고 source/edition/date를 남기고 confidence를 낮춘다.
  출처는 실제로 확인한 것만, 논문·지침은 `pmid` 를 붙인다(DOI 만 두지 않는다).

## 임시 컨테이너(루틴) 대응
- 실행 시작: 최근 주제(`recent_topics`)를 읽어 중복을 피하고, ID는 `next_id()` 로만 발급한다.
- 날짜는 **KST**(`TZ=Asia/Seoul date +%F`). 컨테이너는 UTC 라 그대로 쓰면 하루 밀린다.
- **상태는 `content/` 파생물이다(충돌 원천 제거)**: `next_id`·`recent_topics`·`paper_seen`
  은 저장된 `content` 카드에서 그때그때 계산한다. `state/id_counter.json`·`seen_topics.json`·
  `seen_papers.json` 은 **더는 만들지도 커밋하지도 않는다**(.gitignore). `next_id` 는 content 최댓값을 바닥으로 삼고
  gitignore 된 컨테이너 캐시(`state/.id_cache.json`)로 같은 실행 내 단조 발급만 보장한다.
- 커밋되는 상태: `state/ailab_progress.json`(머지 드라이버가 union), 사용자 데이터(`state/wrong_sync/`·`state/learning_sync/`),
  학습서 기록(`state/books/`·`state/source_checks.json`). `record_topic`·`mark_paper_seen` 은 호환용 no-op.
- `db/medkos.sqlite` 는 커밋하지 않는다(.gitignore). 커밋 전 `indexer.py`로 재빌드만.
- Windows PC 에서는 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1`(publish.py 가 cp949 디코딩에서 죽는다).

## 저장 위치
- KMLE → `content/kmle/{연도}/`   USMLE → `content/usmle/`
- 기초의학 → `content/basic/`      논문 → `content/papers/{연도}/`
- 질환 카드 → `content/diseases/`  약물 카드 → `content/drugs/`
- 개념 정리본(학습 목표 단위) → `content/concepts/<과>/cn.<과>.<주제>.<목표>.md` — 웹 오답 뒤 학습 흐름과
  과별 PDF 학습서가 **같은 원본**을 쓴다(`pipelines/concepts.py`). 계약: `schemas/frontmatter.md` concept.
- 함정 계열 등록부 → `content/traps/<id>.yaml`(YAML 하나 = 계열 하나 — 문항 `design.trap` 이 가리킨다, `/gen-kmle` 「함정 계열」).
  외부 문항(학교 시험 등) 원문은 넣지 않는다 — 함정의 구조(단서·오답 계열·정답 계열·반대쪽 조건)만.
- 유전체학 창(genomics) → `content/genomics/chapters/`(장) · `content/genomics/problems/`(열린 문제 스레드)
- 추론 마인드맵(reasoning) → `content/reasoning/rs-YYYY-NNNN.md`(`state.next_id('reasoning')`)
- 구조화학(structbio) → `content/structbio/modules/sb-mod-NN.md` · `cases/sb-case-NN.md` · `runs/sb-run-YYYY-NNNN.md`,
  표적 등록부 `content/structbio/targets.yaml`, 구조 캐시 `docs/assets/structbio/*.json`(받아 오는 것 — 손으로 고치지 않는다)
- AI·코딩 학습(ailab) → `content/ailab/`  (실습 노트북은 `notebooks/`, Colab+Drive 연동)
- 오픈데이터 영상 문항(imaging) → `content/imaging/{연도}/` + 영상 `docs/assets/imaging/`.
  · **여기서 직접 만들지 않는다** — exam-builder 의 `opendata medkos-export` 가 세트를 옮긴다
    (`schemas/frontmatter.md` imaging 계약). 원본은 빌더 run, 카드는 파생물. 문항 수정은 빌더에서
    폐기 후 재생성. 웹 번들은 `pipelines/export_imaging_web.py`(publish.py 가 자동 실행).
- 해부학(3Q · 임상해부학술기 시험용) 자료는 **2026-11-15 사용자 지시로 모두 지웠다** — `content/anatomy/` · `docs/anatomy*` · `docs/assets/anatomy/` ·
  `pipelines/anatomy_*.py` 와 도해 · 계보 · 실사 복원 스크립트 · `/anatomy-daily`. 되살릴 일이 있으면 git 기록에서 꺼낸다. **3D 아틀라스(`docs/atlas3d*`)는 남아 있다.**

## 커밋 전 필수 순서

**한 명령으로 끝낸다 — `python pipelines/publish.py -m "<커밋 메시지>"`.**
아래 1~4단계를 순서대로 돌리고 main 에 푸시한다. 손으로 나눠 하면 한 단계가 빠지고
(번들 미생성 → 홈페이지 안 바뀜, main 미동기화 → 푸시 거절), 그 사고가 실제로 났다.
`publish.py` 는 **경로로 레인을 가른다**:
- **콘텐츠 레인**(`content/**` · `docs/**` · `notebooks/**` · `state/ailab_progress.json`)
  → 검증·번들·병합·**main 직접 푸시**. 매일 도는 루틴은 여기만 건드리므로 늘 자동이다.
- **코드 레인**(`pipelines/**` · `.claude/**` · `CLAUDE.md` · `schemas/**` · 그 외)
  → main 직접 푸시를 **거부**한다. `--branch claude/<작업>` 으로 올리고 PR 을 연 뒤
  테스트를 확인하고 **같은 세션에서 병합**한다. 열어 두고 끝내지 않는다 — PR 이 안
  병합되면 다음 날 루틴이 같은 파일을 처음부터 다시 만든다(2026-08-17 실측).

<details><summary>publish.py 가 대신 해 주는 순서(직접 할 때의 체크리스트)</summary>

1. **main 동기화(충돌 예방)**: push/PR 직전에 `git fetch origin main` 후 `git merge origin/main`.
   상태를 content 파생으로 바꾼 뒤로 kmle/usmle·논문 스크랩은 공유 커밋 파일이 없어
   충돌하지 않지만, 그래도 최신 main 위에서 번들을 만들도록 병합한다. 병합으로 남의
   `content/`가 딸려 들어왔으면 2단계 재색인·번들 재생성을 다시 돌려 `docs/` 번들이 그
   신규 콘텐츠까지 반영하게 한다(병합 직후 번들은 낡아 있음).
2. `python pipelines/indexer.py --check`  (frontmatter 검증, 실패 시 중단)
3. `python pipelines/indexer.py`          (SQLite 재빌드) → 이어서 `docs/` 번들 재생성
4. 새 `.md` 와 재생성된 `docs/` 번들을 함께 커밋(id_counter·seen_topics·seen_papers 는
   파생물이라 커밋 대상이 아니다; ailab 진도를 바꿨다면 `state/ailab_progress.json` 만 포함).
5. 콘텐츠(kmle·usmle·paper·disease·drug·ailab)는 **main 직접 커밋**이 기본이다.
   PR이 병합되지 않으면 `docs/` 번들이 main에 못 올라가 홈페이지에 안 뜨기 때문이다.
   판단이 필요한 변경(파이프라인·스킬·규칙)만 PR로 올리고, 그 PR도 **같은 세션에서 병합**한다.

</details>

### 상태 충돌 방지: content 파생 + 머지 드라이버(이중 안전망)
1차 방어는 **파생물화**다: id_counter·seen_topics·seen_papers 를 커밋하지 않고 `content`
에서 계산하므로(→ `pipelines/state.py`), 두 루틴이 같은 상태 파일을 건드릴 일이 없다.
2차 방어(백스톱)는 **머지 드라이버**다: 유일하게 남은 커밋 상태 `state/ailab_progress.json`
(과 혹시 로컬에 재등장하는 `state/*.json`)이 갈라지면, `.gitattributes`(`state/*.json
merge=medkos-state`) + `pipelines/merge_state.py`(union/최댓값)가 자동 병합한다. 드라이버는
`.claude` SessionStart 훅이 매 컨테이너에서 `git config`로 등록한다(임시 컨테이너 안전).
주의: 드라이버는 **로컬 git 병합**에만 작동한다 → GitHub 서버 병합은 위 1단계(로컬
`git merge origin/main` 후 push)로 해소. 회귀 테스트: `python pipelines/merge_state.py --selftest`,
`python pipelines/test_state.py`.

## 홈페이지 = PWA(핸드폰 앱) · 오답 동기화
- `docs/` 는 GitHub Pages 와 Cloudflare Pages 둘 다에서 뜨도록 **전부 상대경로**다(manifest·sw.js 포함).
  절대경로(`/x`)를 쓰지 않는다. `docs/sw.js` 가 껍데기·번들·영상을 캐시하고, `docs/pwa.js` 가
  설치 버튼·새 자료 토스트를 띄운다. 새 페이지를 추가하면 `sw.js` 의 SHELL 목록에도 넣는다.
- **화면 디자인 규칙(2026-12-19 개편 · v109)** — 「AI 가 만든 그대로」로 보이지 않게, 새 화면 · 새 부품도 아래를 따른다
  (`test_sync_key.py` `test_design_refresh_contract` 가 일부를 본다). 근거: Anthropic `frontend-design` 스킬 · Impeccable 의 금지 목록 ·
  Vercel Web Interface Guidelines · NHS 디자인 시스템(글자 크기 · 대비).
  ① **글꼴 한 가지** — Pretendard(`docs/assets/fonts/`, OFL), 굵기 400 · 600 · 700. 읽는 글(증례 · 해설)은 `--fs-read`(17px) ·
  `--lh-read`, 한 줄은 `--read-w`(한글 약 40자) 이하. 글자 크기를 새로 지어내지 않는다.
  ② **상자 속 상자 금지** — 화면의 큰 구역(`body > .card`)은 상자가 아니다. 여백과 가는 선(`--line`)으로 나누고, 테두리 상자는
  누를 수 있는 낱개(논문 카드 · 바로가기)와 강조 하나(오답 확인)에만. 모서리는 `--r-s` · `--r-m` 두 가지.
  ③ **메뉴는 글자** — 이모지 · 알약 단추 없음. 자주 쓰는 것(학습 · 학습서 · 기초의학 · 검색)만 줄에 두고 나머지는 `.nav-x` +
  `data-g="lit|lab"` 로 「탐구」 묶음(`theme.js` `mountMore`). 새 화면을 더하면 모든 쪽의 `<nav>` 에 `.nav-x` 로 넣는다.
  ④ **색은 뜻이 있을 때만** — 강조색 하나는 누를 수 있는 것에. 정답 = 청록 + 「✓ 정답」, 오답 = 주홍 + 「✕ 오답」 — 색만으로
  알리지 않는다(적록 색각). 숫자는 `tabular-nums`.
  ⑤ **문항 화면** — 좁으면 한 단, 1000px 이상은 왼쪽 증례 · 자료(`.q-left`, 붙어 있음) / 오른쪽 문항 · 보기 · 해설(`.q-right`).
  보기는 줄(상자 아님), 해설은 절마다 가는 선 + 작은 절 이름.
  ⑥ **필기 종이(`.ink-sheet`)는 건드리지 않는다** — 글꼴 · 줄바꿈 · 치수가 바뀌면 이미 쓴 손글씨가 글과 어긋난다. 문항 화면 부품을
  고치면 종이 안에서는 옛 치수로 되돌리는 규칙을 같이 둔다(style.css 「필기 종이는 예전 글꼴」 묶음).
  ⑦ 금지: 그라데이션 · 보라-파랑 배경, 제목 위 이모지 표지, 같은 무게의 칩 나열, 옆줄 강조 테두리 새로 만들기, 화면마다 숫자 타일.
- **화면 색 = 변수(2026-11-23 vNext Phase 1)** — 기본은 밝은 화면(「Daylight Clinical Paper」 — 2026-12-19 부터 바탕 `#fcfcfd`), 메뉴 줄 끝 단추로 어두운 화면
  (`docs/theme.js` · `localStorage.medkos_theme` · `html[data-theme="dark"]`). 색은 `docs/style.css` 맨 위 변수 두 묶음에만
  적는다 — 그 아래나 쪽 안 `<style>` · 스크립트에 색을 직접 적지 않는다(`test_sync_key.py` `Theme` 가 본다. 예외는 그림 뒤 흰 바탕과
  확대 · 로그인 창의 검은 막뿐). 새 쪽은 `theme.js` 를 `style.css` 보다 먼저 읽는다. 필기 종이(`.ink-sheet`)는 앱이 어두워도 밝다.
  **시각 절제**: 학습서 · 해설의 상자(결론 · 단서 · 기전 · 혼동 · 시험 쟁점 · 도식)는 네이비 + 중립 슬레이트 한 가지 톤이고
  (밝은 판에서 `--tag` · `--prin-*` · `--cmp-*` · `--triage-*` 가 그 톤으로 모인다), 학습서 본문 · 소제목 · 카드 머리말에
  장식 이모티콘(돋보기 · 과녁 · 번개 · 저울 · 새싹 · 가위표/체크 등)을 넣지 않고 글자 라벨만 쓴다 — 종이 위에서 펜 · 형광펜 색이 돋보이게.
- 오답 동기화는 Cloudflare Pages Function `functions/api/wrong.js` → `state/wrong_sync/<exam>.json`
  커밋 → `.github/workflows/wrong-sync.yml` 이 `pipelines/import_wrong_sync.py` 로 오답노트 .md 를
  다시 쓴다. `state/wrong_sync/` 는 **사용자 데이터**라 커밋한다(파생 상태가 아님). 시크릿
  (`GITHUB_TOKEN`·`SYNC_KEY`)은 Cloudflare 대시보드에만 두고 repo 에 절대 넣지 않는다.
- **동기화 키는 기기마다 따로다(2026-09-23)** — 손으로 넣지 않은 기기의 기록은 그 기기에만 쌓였다. 이제 키가 있는
  기기의 「동기화 설정 ▸ 다른 기기 연결 링크」(`https://my-github-test.pages.dev/#k=<키>`)를 새 기기에서 한 번 열면
  `docs/synckey.js` 가 키를 저장하고 주소에서 지운다. 앱은 켜질 때 `functions/api/status.js` 로 키 상태만 묻고(키 값은
  돌려주지 않음) 없거나 틀리면 첫 화면에 경고를 띄운다. 동기화는 연 덱만이 아니라 기록이 있는 모든 시험을 보낸다.
  회귀: `python pipelines/test_sync_key.py`.
- **필기(2026-11-15)** — `docs/ink.js`. 필기장 = 위에 문항 · 내 답 · 정답 · 해설(접힘), 아래 줄 여백, 그 위에 펜슬로 쓴다(펜 = 쓰기 · 손가락 = 넘기기).
  여는 곳 넷: 오답노트의 「✍ 필기」 · 문항 화면의 「✍ 펜으로 풀기」(필기장 안에서 보기를 톡 쳐 채점 → 다음 문항 — 채점 · 학습 기록 ·
  오답노트 저장은 앱의 보기 단추가 그대로 한다 · 전에 쓴 필기는 채점 뒤에 보인다) · 개념 정리본의 「✍ 이 정리본에 필기」(학습서의 단위 —
  학습서 PDF 는 매일 다시 만들어지므로 PDF 가 아니라 정리본에 쓴다 · 절마다 덩이 이름을 붙여 정리본이 고쳐져도 다른 절 필기가 안 밀린다) ·
  첫 화면의 「✍ 필기 모음」. 맞힌 문항은 「★ 정리본에 넣기」(표시 `want_note`)로 개념 복습 · 정리본 큐에 넣는다(`LEARN.setFlag`). 획은 벡터로 기기 안(IndexedDB)에 바로 저장하고, 동기화 키가 있으면
  `functions/api/ink.js` 로 올린다 — **저장소가 공개라서 동기화 키로 잠근 암호문만** 나간다(AES-GCM). 서버는 열지 못하므로
  합치기는 기기가 한다(획 id 합집합 · 지운 획은 묘비 · sha 가 낡으면 409 → 다시 받아 합쳐 재시도).
  저장 위치는 main 이 아니라 **가지 `ink-data`** 의 `state/ink_sync/<exam>/<id>.json`(첫 저장 때 부모 없는 커밋으로 생긴다 ·
  커밋 글머리 `[CF-Pages-Skip]` = Pages 빌드 생략). **이 가지를 main 에 병합하지 않고, 루틴 · 파이프라인은 읽지 않는다**(열 수 없다).
  동기화 키를 바꾸면 옛 필기는 옛 키로만 열린다. 덩이(문항 · 보기 · 해설 · 여백) 폭은 820 고정이고 획은 **덩이 왼쪽 위에서 잰 좌표** —
  그래서 가로 화면의 「나란히」(문항 옆에 여백)와 세로로 쌓기가 같은 필기를 같은 자리에 그린다. 덩이 **안** 모양을 화면 폭에 따라
  바꾸는 CSS 를 넣지 않는다(`.ink-sheet` 재정의 참고). 3판(2026-11-15 써 본 뒤): 획은 가운데 → 가운데 곡선을 잘게 나눠 굵기(압력 · 빠르기)를
  바꿔 가며 그린다 — **쓰는 동안과 다시 그릴 때가 같은 식**(`piece` · `widthsOf`)이어야 한다 · 색 12 + 형광펜 5 + 굵기 5 · 직선(단추 또는
  긋다가 멈춤) · 펜 기본은 고른 굵기 · 지우개 범위 원. **로그인**(앱을 열 때 키가 없으면 로그인 화면 · 「동기화 설정」의 로그인/로그아웃 · 필기장의 「🔑 로그인」 — 기록을 맞추는 문이지 잠금장치가 아니다:
  문항 · 앱은 공개라 화면을 가려도 막지 못하므로 「로그인 없이 쓰기」를 둔다): 아이디 · 비밀번호에서 기기가 동기화 키를
  계산한다(`loginKey` — PBKDF2 · 아이디가 소금) → 어느 기기에서나 같은 키, 연결 링크 불필요. 비밀번호 · 키는 서버로 가지 않고, 「맞는지」는
  확인용 암호문 `ink-data:state/ink_sync/meta/login-check.json` 이 그 키로 열리는지로 본다(없으면 처음 만드는 로그인). 이 방식에서는
  Cloudflare 의 `SYNC_KEY` 를 **넣지 않는다**(넣으면 계산한 키와 달라 401). 비밀번호를 잊으면 필기를 되찾을 수 없다.
  **학습서 필기(2026-11-15 · 같은 날 2차 「항상 최신판 위에 필기」)** — 메뉴 줄 「📖 학습서 필기」: 정리본을 PDF 학습서와 같은 책 이름(과목 →
  `books_config.yaml` 의 `books`, `ink.js` 의 `BOOKS` 와 같아야 한다)으로 묶어 늘어놓고 눌러서 쓴다. 종이는 **늘 최신 정리본**이고 필기는
  절 제목을 따라 그 위에 남는다 — 「내 필기본」 같은 구분은 두지 않는다(사용자: 여러 번 볼 것이라 나눌 까닭이 없다). 필기할 때의 판은
  조용히 떠 두었다가(`doc.n = { at, ver, updated, hash, c }`) 정리본의 지문(`hash`)이 달라지면 머리띠로 「정리본이 고쳐졌습니다 · 바뀐 곳」을
  알리고, 「확인」(떠 둔 판을 지금 판으로) · 「전에 쓴 판 보기」(읽기만 — 필기가 맞던 글)를 고르게 한다. 정리본이 목록에서 빠지면 떠 둔 판을 그린다.
  드라이브의 PDF 에 직접 쓰는 방식은 권하지 않는다 — 매일 다시 만들어져 쪽이 밀리고, 드라이브 쪽 파일이 바뀌면 `drive_books.py` 의
  「필기 보호」로 그 책의 새 판이 올라오지 않는다.
  **선명도 · 한 쪽 보기(5판)** — 필기 캔버스(`.ink-layer`)는 transform 을 건 종이(`.ink-sheet`)의 **형제**다. 종이 안에 캔버스나 스스로
  스크롤하는 상자(`overflow:auto` 표 · 그림 · 도식)가 있으면 Safari 가 종이를 통째로 저해상도 그림으로 굳힌 뒤 늘려 글자가 흐려진다 — 종이 안에
  그런 것을 다시 넣지 않는다. 조각 캔버스는 화면 512 px 격자(`TPX`)라 확대해도 화소 밀도가 유지된다. 정리본은 두 단(`▥ 두 단` · 단 사이 56 →
  둘째 단 덩이의 기준점이 정확히 820 · 덩이는 단 사이에서 쪼개지 않는다)으로 한 화면에 담고, 두 손가락(또는 Ctrl + 휠)으로 확대 · 축소한다.
  모든 화면의 메뉴 줄에 「📖 학습서 필기」가 있고(`index.html?view=shelf`), 「✍ 필기 모음」은 그 안의 단추다 — 첫 화면 단추 줄에는 필기 단추를 두지 않는다.
  필기 모음은 종류(KMLE · USMLE · 정리본 · 논문 — 영상 · 변형은 필기가 있을 때만) → 분야(책 이름) 순으로 묶고, KMLE · USMLE 는 틀린 문항(지금
  오답노트에 있는 것) / 맞힌 문항을 따로 본다. 논문 칸은 펜 필기가 아니라 논문 화면의 메모(`medkos_paper_notes`, 이 기기)다.
  **필기 엔진 2(2026-11-23 vNext Phase 2 — 「느리다 · 굿노트만큼」)** — 느린 까닭은 둘이었다: 점마다 `getBoundingClientRect`(강제 배치 계산)와
  마디마다 최대 96 번 `stroke`. 이제 ① 자리 값(`UI.rc`)은 획을 시작할 때 한 번 재고 스크롤 · 배치가 바뀔 때만 버린다 — **쓰는 동안 DOM 을 재지 않는다**
  (`pt` · `liveCtx` · `tipRect` 에 `getBoundingClientRect` 를 다시 넣지 않는다) ② 덧층은 앞에 그린 네모만 지운다 ③ 볼펜은 마디마다 곡선 하나, 만년필은
  띠(`ribbon`) 한 번 채우기 ④ 떨림 보정 `EURO`(1-Euro — 빠르기 추정을 1 Hz 로 두면 획 시작이 6 px 늦는다, 시험이 잡는다) · 예측 점 ⑤ 형광펜은 따로 된
  층(`.ink-hl` · `mix-blend-mode:multiply`)이라 덧칠해도 글자가 검다 · 자동 수평 직선 · 「형광펜만 지우기」. 도구: 볼펜 / 만년필 / 형광펜 / 지우개(지름 6~44,
  원과 실제 범위가 같은 값) / 레이저(저장 안 함) · 빠른 색 6칸 · 펜 24색 + 형광펜 10색 + 직접 고른 색 · 굵기 3칸 + 슬라이더 · 다시실행(두 손가락 톡 = 되돌리기,
  세 손가락 톡 = 다시실행) · 코넬 여백(정리본 오른쪽 덩이 `m`, 다른 덩이의 자리 · 폭은 그대로). **저장 형식은 그대로다**(획에 엔진 표시를 남기지 않는다) —
  「색 · 굵기 ▸ 필기 엔진 ▸ 이전 엔진」(`tool.engine = 1`)으로 3판 그리기로 되돌릴 수 있다. 기기에서 써 보고 괜찮으면 다음 판에서 스위치와 `piece()` 를 없앤다.
  **기기 확인 전**: 아이패드 Safari 에서 형광펜 층(곱하기 섞기)이 종이 글자를 흐리게 하는지 · 떨림 보정의 손맛 — 흐리면 이전 엔진으로 두고 알릴 것.
  **아이패드에서 써 본 뒤(2026-11-23 · v39)** — ① 위쪽 안전 영역은 `style.css` 의 `--safe-top` 한 곳(상태 막대가 있을 때만 16px 까지 더 내린다)이고,
  필기장 도구줄은 바탕을 시계 밑까지 올려 깔고 단추를 그 아래에서 시작한다 — `env(safe-area-inset-top)` 을 다른 곳에 직접 쓰지 않는다.
  ② 막대의 색 여섯 칸 · 굵기 세 칸은 **지금 고른 도구의 것**(형광펜이면 `hlc` · `hlslot`, 굵기 `hlW` 6~40). ③ 「직선」 단추는 도크에 있고,
  긋다가 멈추면 직선 · 동그라미를 그리고 멈추면 원 · 타원(`loopShape` — 네모 · 글자는 바꾸지 않는다). ④ 두 손가락 제스처 동안 `.ink-scroll.pinching`
  (브라우저 넘기기 잠금 + `will-change`)을 걸고, 배율이 그대로면(넘기기만) 종이를 다시 짜지 않는다. ⑤ 판형 12 의 「30초 구술 체크」는 질문이 둘 이상이면
  **4지선다 퀴즈**(`learn.js quizOptions` — 오답 보기는 그 질문의 함정 보기 `checks[].d` → 모자라면 다른 정리본의 답(같은 과 먼저). 같은 정리본의 다른 답은 쓰지 않는다(2026-11-30 — 보기 묶음이 같아 지우기로 풀렸다). 순서는 정리본 id 로 정해진다 · 결과는 `check` 기록). ⑥ 필기장의 임상 판단
  도식은 **내가 틀린 사례**(`LEARN.wrongCases` — 최근 것부터, 제목 줄의 칩으로 바꾼다)의 경로만 진하게, 나머지는 흐리게 그린다. 절의 필기 이름표는
  `data-bk` 가 있으면 그것을 쓴다(제목 글을 바꿔도 전에 쓴 필기가 그 절에 남는다). ⑦ 메뉴 줄 「🧬 기초의학」(`index.html?view=basic`) = 같은 서가를 학문별 책
  일곱 권으로(`ink.js DISC` = `books_config.yaml disciplines`), 빈 책도 보인다.
  **손바닥 거르기 · 필기감(2026-11-23 · v40)** — 「손이 닿으면 확대해 둔 것이 갑자기 축소된다」: 펜슬을 쓴 적이 있는 기기는 **펜 모드**
  (`penMode` = `tool.palm` 켬 + `tool.pencil` + 손가락 쓰기 끔)다 — 필기 층의 `touch-action` 을 none 으로 두어 한 손가락 · 손바닥으로는 넘기지 않고,
  넘기기 · 확대는 `bindZoom` 의 두 손가락 제스처만 한다(넘기는 동안 바로 스크롤 · 떼면 조금 미끄러짐 `glideFrom`). 두 접촉이 손바닥이면 버리고
  **넘긴 것도 되돌린다**: 접촉이 넓다(`PALM_R`) · 따로 닿았다(`PAIR_MS`) · 펜을 뗀 직후(`PALM_AFTER_PEN`) · 사이 거리가 튄다(`PALM_JUMP`) · 셋째 접촉.
  손가락 사이가 12 % 넘게 달라지기 전에는 넘기기로만 본다(`ZOOM_DEAD`). 「보기 ▸ 손바닥 무시」로 끈다. 필기감: 덧층의 펜 끝을 거르지 않은 지금 자리
  (`a.tip`)까지 잇고 예측 점이 없으면 빠르기 × 10 ms 만큼 앞을 그린다 · 받는 점 간격은 화면 0.9 px(`PT_GAP` — 배율과 무관) · 굵기 곡선 0.6 ~ 1.3배
  (`penW`, 힘 0.5 = 1배) · 「획 끝 가늘게」(`taperWs` — 꼬리는 펜을 뗀 뒤 다시 그릴 때 가늘어진다, 두 점 직선 · 닫힌 고리 제외). `EURO` 값은 그대로다.
  **펜 모드 2차(같은 날 · v41)** — 「위아래 드래그가 아예 안 된다」: 첫 판은 한 손가락을 통째로 막았고, 접촉 반지름으로 손바닥을 가르는 것(`PALM_R`)을
  기기에서 확인하지 않고 넣었다. 이제 **펜을 쓰지 않을 때(뗀 지 0.9초 뒤)는 한 손가락으로 넘기고 두 손가락으로 확대한다** — 넘기기는 `bindZoom` 이 직접 하고
  (`one` · `PAN_SLOP` 6px 넘게 움직여야 시작), 펜을 대는 순간 손으로 하던 넘기기 · 확대를 버리고 그 전 자리로 되돌린다(`UI.dropGesture` — 그 손은 얹은
  손바닥이었다 · 직전에 끝난 작은 넘김 `PAN_UNDO` 도). 접촉 반지름은 쓰지 않는다. **기기에서 확인하지 못한 판별을 기본 동작을 막는 데 쓰지 않는다.**
  **굿노트급 필기 업그레이드(2026-12-01 · v52)** — ① 활성 획 전용 덧층(`.ink-active` · `activeCtx`)과 완료 시 1획 찍기(`stampStroke`)로 획 끝날 때마다 기존 타일을
  다시 그리지 않으며(`ribbon` 다각형 캐시 포함), `UI.dropGesture` 뒤 `UI.rc` 를 비워 좌표 튐을 막는다 ② 애플 펜슬 실사용 필압 커브 + 만년필 속도 감응(`penPressure`)과
  다점 예측(`TIP_AHEAD_MAX` 상한) · 저필압 끝점 튐 억제 ③ **부분 지우개** 기본(`splitStrokeByCircle` · 획 지우개 전환) + **쓱쓱 문질러 지우기**(`isScribble`, 기존 획 위에서만)
  ④ **올가미**(`lasso` · 선택 · 이동 · 크기 조절 · 색 변경 · 복제 · 삭제, 모두 단일 원자적 `histApply` `batch` 되돌리기) ⑤ 스마트 도형 확장(`detectShape` — 원/타원 · 사각형 ·
  삼각형 · 화살표 · 45° 직선) ⑥ **읽기 모드**(`hand`) · **종이 배경**(줄노트/모눈/점모눈/무지) · 확대율 배지(`zreset`) · 도구줄 아이콘(좁은 화면 1줄) · 키보드 단축키. 저장 형식(`doc.s`) 그대로.
  **펜촉 추종 · 지우개 무지연(같은 날 · v53)** — ① 애플 펜슬 전용 저지연 필터(`EURO_PEN = [18, 0.35, 30]`)와 `euroStep` 역전/0 타임스탬프 방어 ② 예측 점 방향 정합 +
  단일 점 3.5px 상한(`pickPrediction`) 및 `pointerup` 끝점 스냅 가드(`shouldSnapEnd`)로 끝점 당겨져 뭉개짐 제거 ③ 지우개 경로 단일 캡슐 분할(`splitStrokeByCapsule`) +
  rAF 단위 더러운 타일만 재그리기(`scheduleErasePaint`, 드래그 중 DOM 측정 · `ensureTiles` 금지).
  **초저지연 배치 엔진 · 즉시 지우개(같은 날 · v54)** — ① coalesced 포인트를 프레임당 1회 `drawActiveBatch`(볼펜 단일 `stroke` · 만년필 단일 `ribbon fill`)로 통합하고
  `activeCtx`/`liveCtx`의 2D 컨텍스트 캐시(`desynchronized`) 및 매 프레임 `ctx.clip()` 제거 ② `EURO_PEN = [30, 0.8, 45]`(<0.25 px 지연) + 방향 정합 곡선형 다점 예측(`pickPredictedChain`, 최대 16 px · 저필압 자동 해제) ③ 드래그 중 `punchErase`(`destination-out` O(1) 즉시 천공) + `flushErase`에서 1회 벡터 확정.
  **애플 펜슬 원좌표 직결 · 0프레임 점 출력(같은 날 · v55)** — ① 기본 켬 `rawPen`(애플 펜슬 필터 생략 · 받은 raw 점 끝까지 즉시 잇기) + 프레임 0 `drawActiveDot` ② `PT_GAP = 0.55` · `PRED_CHAIN_MAX = 26` · `TIP_AHEAD_MS = 22` · 최대 4점 곡선 예측 · `minPress = 0.04` · wall-clock `(rvx, rvy)` 속도 추적 ③ 서브픽셀 실측 비율 `dx`/`dy` · `.ink-bar` `ResizeObserver` ④ opt-in `지연 진단(perf)` HUD.
  **자음·모음 시작/끝 위치 밀림 제거(같은 날 · v56)** — ① `a.raw` 모드에서 `hookTrim`·`pointerup` 끝점 스냅 비활성화로 닿고 뗀 원좌표 끝점을 그대로 보존 ② `v > 180 && a.travel > 4 / s` + `0.14` 필압 하한으로 느리거나 짧은 획의 예측 오버슈트·되튕김 차단 ③ `.ink-st`를 `.ink-bar` 우측 아래 `position:absolute; pointer-events:none` 배지로 분리해 상태 문구 변화에 따른 도구줄 리플로 제거.
  **쓱쓱 지우기 완화 · 선 매끄럽게 · 균일 굵기 선택(같은 날 · v57)** — ① `isScribble`(`travel >= 120`, `diag * 3.9`, `dot < -0.72`, `rev >= 4`) 및 `findScribbleHits`(`tol + 2`, 2구간 이상 교차) 강화로 한글 오지움 방지 ② 시작·끝점과 급한 꺾임은 고정하고 중간 잔떨림만 정리하는 `smoothStroke` + `색 · 굵기` 내 `선 매끄럽게(원본/보통/부드럽게)` · `균일 굵기`/`끝 가늘게` 선택 UI.
  **곁 화면의 글에 필기 — 유전체학(2026-12-09)** — 새 엔진을 만들지 않고 종이만 그 화면이 그린다. `ink.js` 의 `DOCS`(종류 · id 꼴 — `functions/api/ink.js` 의 허용 목록 · `DOC_ID_RE` 와 같이 고친다)에
  종류를 적고, 그 화면이 `MEDKOS_INK.sources.<종류> = { paper(box, id), title(id), has(id) }` 를 건다(`docs/genomics-ink.js` ← `GENOMICS_APP.paper` · article 바로 아래 자식의 `data-bk` 가 덩이 이름).
  엔진 안에서는 정리본의 길(`st.kind "concept"` + `st.src`)을 타되 **판을 뜨지 않고**(늘 지금 글 위에 — 스레드는 차례가 뒤에 붙어 자란다) 두 단 · 가림막 · 정독 확인 · 서가는 없다. 저장은 `genomics:<id>` → `ink-data:state/ink_sync/genomics/<id>.json`(암호문만).
  곁 화면은 `<script src="ink.js" data-ink-host="…">` 로 읽는다 — 거기서는 로그인 화면을 스스로 띄우지 않고 메뉴 줄을 건드리지 않는다. 앱의 「필기 모음」 에는 `genomics.html?ink=1#<id>` 링크로 보인다. 종이 안에 스스로 스크롤하는 상자를 두지 않는 규칙은 같다(`.ink-doc`).
  회귀: `python pipelines/test_ink.py`.

- **번들 조각 · 경량 색인(2026-12-09)** — 첫 화면이 읽던 통짜 번들 넷(문항 셋 + 정리본, 43 MB)을 조각으로 나눴다: 문항은 만든 달별
  `docs/q/<kmle|usmle|imaging>-<YYYY-MM>.js`, 정리본은 과별 `docs/q/concepts-<id 둘째 마디>.js`, 목록 `docs/q/manifest.js`
  (`pipelines/web_chunks.py` — 내보내기 스크립트 넷이 저마다 자기 종류만 쓴다). 지난달 조각은 내용이 그대로라 다시 받지 않는다.
  `index.html` 이 목록을 읽어 `?h=<내용 해시>` 를 붙여 순서대로 싣고(목록에 없는 종류는 옛 통짜 파일로 — 병합 뒤 첫 발행 전까지의 대비),
  `sw.js` 는 조각을 앱 버전과 따로 된 캐시(`CHUNKS`)에 cache-first 로 둔다 — **`VERSION` 을 올려도 조각은 다시 받지 않는다.**
  `export_search_web.py` 는 통합검색용 `docs/search-index.js` 와 함께 `whatsnew.html` 전용 경량 색인 `docs/whatsnew-index.js`(본문 제외)도 만든다(`v77`).
  조각 · 목록은 파생물이다(손으로 고치지 않는다). 새 종류를 조각으로 바꾸면 `web_chunks.ORDER` · `index.html` 의 목록 · `sw.js` 를 함께.
  회귀: `python pipelines/test_web_chunks.py`.
- **머리/몸 지연 로딩(2026-12-11)** — 앱을 켤 때마다 문항 · 정리본 JS 44 MB 를 다 읽었고 한 달에 약 10 MB 씩 늘었다. `web_chunks.py` 가
  레코드를 **머리**(`q/<kind>-h-<달>.js` · `q/concepts-h-<과>.js` — 첫 화면 · 덱 · 복습 · 분석이 쓰는 필드 + 몸 열쇠 `_b`)와
  **몸**(`q/<kind>-b-<연도>-<번호÷16>.js` · `q/concepts-b-<과>_<주제>.js` — 발문 · 보기 · 해설 · design · 그림 · 정리본 절)으로 나눈다.
  `index.html` 은 머리만 읽고(첫 화면 44 MB → 약 1.9 MB · JS 힙 75 → 6 MB), `docs/bundles.js`(`MEDKOS_LAZY`)가 문항 · 정리본 · 필기를
  열 때 몸을 받아 **같은 객체에** 덧입힌다(불러오는 중 → 실패 상자 + 다시 시도 — 조용히 빈 화면이 되는 길을 만들지 않는다).
  기다리는 곳: app.js `renderQuestion` 첫 줄(`readyQ`) · learn.js `renderConcept`/`renderVariant` · ink.js `open`/`openDrawer`.
  첫 화면 뒤 한가할 때 나머지 조각을 파싱 없이 `medkos-chunks-v1` 에 채운다(오프라인 유지 · 데이터 절약/2g 기기는 「지금 받기/나중에」).
  `explanationItems` 가 있으면 중복인 `explanationText` 는 싣지 않는다. `manifest.js` 는 옛 앱용 `MEDKOS_BUNDLES`(머리+몸 전부)와
  `MEDKOS_BODY` 대체를 함께 실어 전환기에 옛 앱이 전부 읽는다. **새 필드를 첫 화면 · 덱 구성 · 복습 · 분석에서 쓰게 되면
  `web_chunks.py` 의 `QUESTION_BODY` · `CONCEPT_BODY`(몸으로 가는 목록)에서 빼야 한다** — 아니면 본문을 받기 전까지 그 필드가 없다.
  몸 묶음은 id 번호 16개씩 고정이라 새 문항이 와도 마지막 묶음과 그 달 머리만 바뀐다. 회귀: `python pipelines/test_lazy_bundles.py`.
- **오늘의 학습 · 과목 이름(2026-12-09)** — 첫 화면 맨 위 카드: 쓸 시간(10 · 20 · 30분 = 8 · 15 · 22문항)만 고르면 복습 예정(덱의 40 % 까지,
  오래 밀린 순) → 안 푼 문항을 두 칸(약점 4 : 기본 6)으로 엮은 한 덱. 학습 구역 `today`, 규칙은 `app.js` 의 `<today-session>` 덩이
  (`todayPlan` — DOM 없이 돈다 · `test_weak_track.py` 가 떼어 돌린다). 복습 문항에는 칸(track)을 붙이지 않는다 — 첫 풀이 비교에 섞이지 않게.
  그 바로 아래 `#extTracks`(`renderExtTracks`)가 `medkos_ailab_basics.meta` · `medkos_genomics.meta` 를 읽어 AI 기초 실험실 · 유전체학 진도와 바로가기를 띠로 보여 준다(추가 번들 로드 ✗).
  과목은 열쇠 하나로 묶는다: 글 문항(영어) · 영상 카드(한글 + `kmleTopic`) · 옛 번들(다른 한글) → `subjCanon`(영어 이름, 가중치 · 분석과 같다),
  화면에는 한글(`SUBJ_KO`). 새 과목 이름이 생기면 `SUBJ_ALIAS` · `SUBJ_KO` 에 넣는다. 저장하는 값(오답 · 학습 기록의 subject)은 그대로 둔다.
- **집중 과목 · 오래 전 맞힌 것 다시 확인 · 간격 묶음(2026-12-11)** — 본3·4 실습(과를 몇 주씩)과 계절학기에 맞춰, 「오늘의 학습」
  카드의 「일정」에서 기간(과목 = `subjCanon` 열쇠 · 시작 · 끝 · 이름표)을 정한다(`localStorage.medkos_focus` = `{v:1, periods:[…]}`, 이 기기만).
  오늘(KST)이 든 기간(시작 · 끝 날 포함)이 「지금 집중」이고, 겹치면 둘 다 — 집중 몫을 과목마다 번갈아 낸다. 덱 = 복습(40 % 까지 그대로) →
  (켰을 때) 다시 확인 → 새 문항. 새 문항 자리의 절반(`TODAY_FOCUS_SHARE`)이 집중 과목의 안 푼 문항(과목마다 약점 칸 가중 순서 → 사진 고르게)이고
  나머지는 두 칸 엮기, 집중 몫은 새 문항 자리에 고르게 흩는다. 한쪽이 모자라면 다른 쪽이 채운다. 집중 자리의 답 사건은 `track: "focus"` —
  **두 칸 비교(`trackStats` · `track_stats` · analytics)에는 안 들어가고 가중치(`liveWeights` · `live_weights`)에는 첫 풀이로 들어간다**.
  「오래 전 맞힌 것 다시 확인」(`medkos_today_keep = "1"`, 기본 끔): 덱의 10 %(최소 1)를 60일 넘게 전에 첫 풀이로 맞히고 그 뒤 다시 풀지 않은
  문항(오래된 순, 변형 제외)으로 — 자리는 복습 다음 · 칸 없음. 규칙은 모두 `<today-session>` 덩이(`todayPlan(due, fresh, n, {focus, keep})`).
  개념 복습의 간격 편집 자리에 묶음 「기본 1 · 7」 / 「국시까지 1 · 7 · 21 · 60 · 120」(`learn.js STEP_PRESETS`) — **기본값은 1 · 7 그대로**.
  간격을 바꾸면 지난 기록에도 소급되어 끝난 목표가 다시 예정에 오른다. 파이썬 `learning_log.schedule()` 은 기기 간격을 모른다(늘 1 · 7 —
  `concept_queue` `[variant]` 의 예정일 정렬만 어긋난다). 회귀: `python pipelines/test_focus_mode.py`(PC 에서 JS 까지 보려면 `MEDKOS_JS_CHROME=1`).
- **학습 기록 저장 · 동기화(2026-12-11)** — 기기의 원본은 IndexedDB `medkos-learning`(`docs/learn-store.js`, KST 날짜 덩이 행)이고 화면은 메모리
  캐시 `LEARN.load()` 를 **읽기만** 한다(제자리 정렬 · 수정 금지 — 필요하면 `.slice()`). `LEARN.states()` · `schedule()` 결과도 저장소 판
  (`LEARN.store.version()`)으로 캐시된 값이라 **읽기만**; 문항 · 정리본 번들을 나중에 더 실으면 `LEARN.invalidate()`. 확정 안 된 사건은
  localStorage 꼬리 `medkos_learning_wal` 에 두고 다음 부팅에 합친다. 옛 `medkos_learning_events` 는 IndexedDB 에 다 들어간 것을 확인한 뒤에만
  비운다. IndexedDB 가 없으면 예전처럼 localStorage 배열. 어디에도 못 쓰면 첫 화면 띠 · 동기화 줄에 「학습 기록 내보내기」 경고 — **조용히
  버리는 길을 만들지 않는다.** 동기화는 **안 보낸 것만 묶어서**: 덱 끝 · 나가기 · 화면이 가려질 때(keepalive) · 켤 때 · 75초 조용할 때
  (오답노트도 같은 박자 — 답 하나마다 커밋하지 않는다). 서버(`functions/api/learning.js`)는 `state/learning_sync/events-<YYYY-MM-a|b|c>.json`
  10일 조각(KST 1~10 · 11~20 · 21~)에 **덧붙이기만** 하고, 응답은 기기가 보낸 `seen` sha 와 다른 조각만(`more` 로 나눔), 옛 앱(전체를 보내는
  프로토콜)도 받는다. 커밋 글머리 `[CF-Pages-Skip]`(state 만 바꾸는 커밋은 Pages 빌드 생략). 조각 열쇠 규칙은 learn-store.js `periodOf` ·
  learning.js · learning_log.py `chunk_key` 셋이 같아야 한다(`test_learning_store.py`). **파이썬에서 기록은 반드시 `learning_log.load_all()` 로
  읽는다**(조각 + 옛 `events.json`, eid 중복 제거) — 파일을 직접 열지 않는다. 옛 한 파일은 `python pipelines/learning_log.py migrate [--apply]`
  (무손실 검증 뒤 삭제 — 병합 뒤 PC 에서 한 번).
- **풀이 신호 · 문항 오류 신고(2026-12-11)** — 지금 안 모은 값은 되살릴 수 없어 답 사건에 둘을 더했다. ① `ms` = 문항이 그려진 때부터 채점까지
  **화면이 보인 동안만** 센 밀리초(10분 넘으면 `ms:600000` + `msCapped`, 푸는 동안 시계는 보여 주지 않는다). 규칙은 `app.js` 의
  `<answer-signals>` 덩이. ② `conf` = 보기 위 칩 「확신 3 / 반반 2 / 찍음 1」을 누르고 답했을 때만(안 누르면 필드 없음 — 강요하지 않는다,
  설정 스위치 `medkos_conf_chips`). 찍어서 맞힘 = 「찍었다」 표시와 같은 효과, 확신한 오답 = 우선순위 +2 — `learn.js states()` 와
  `learning_log.states()` 가 같은 규칙. ③ 해설 끝 「이 문항이 이상하다(신고)」 = `kind:flag · flag:suspect · why · note(200자) · qver`,
  취소는 `on:false` 사건. **학습 상태에 들어가지 않는다.** 메모는 학습 기록과 함께 저장소(공개)에 커밋된다. 목록 `question_reports.py`
  (열림 = 마지막 신고가 on 이고 판 `version` 이 그대로 · reviewed 아님), 큐에는 `[suspect]` 건수 한 줄, 처리 규칙 `/gen-kmle` 「신고 처리」
  (고치면 판을 올린다 · 근거 없이 정답을 바꾸지 않는다). 분석 카드 셋(확신도별 정답률 · 종목별 풀이 속도 · 과목별 소화율) =
  `analytics.js` 의 `<answer-signals-stats>` 덩이 = `item_stats.py` 의 `[conf]` · `[pace]`(20문항 미만은 판정 보류). 연구용 표
  `python pipelines/learning_export.py --out <저장소 밖>.csv`(행 = 답 하나) — 결과 파일은 커밋하지 않는다. 회귀: `test_answer_signals.py`.
- **변형 문제 보기 순서 · 심전도 캡션(2026-12-11)** — 변형 문제는 번들을 만들 때 보기 순서를 섞는다(`export_concepts_web.variant_order` —
  변형 id 로 씨앗 고정 · 「①」 「위 보기 모두」처럼 자리를 가리키는 글이 있으면 그대로). 원고의 정답 자리가 ④ 10 % · ⑤ 5 % 로 쏠려 있었다.
  심전도 그림의 기본 캡션에는 **리듬 이름 · 심박수 · 기록 이름을 적지 않는다**(`gen_ecg_svg.py` · `render_signal_svg.py` — 채점 전에 답이
  보였다). `figure.label` 을 줄 때도 진단이 드러나는 말을 쓰지 않는다.
- **정답 블라인드 대조(2026-12-11)** — `blind_check.py select`(틀린 문항 전부 + 안 푼 문항 과목별 표본, 씨앗 고정) → `dump`(채점 전 화면
  정보만 · 저장소 밖 임시 폴더) → **정답을 본 적 없는 새 하위 에이전트**가 풀어 JSON → `record` → 불일치 · 모호만
  `judge <id> --cls key|stem|expl|solver|hold`(원문을 확인한 것만, 못 보면 hold). 기록 `state/blind_checks.json`(지문값이 바뀌면 재검증 대상).
  출제자와 같은 모델 계열의 일치는 독립 검증이 아니다 — 첫 실행(229문항 전부 일치)에서 결함을 잡은 것은 풀이자의 메모(검사표 깨짐 ·
  묻는 말 없음)였다. 풀이자에게 메모를 반드시 받는다. 회귀: `test_blind_check.py`.
- **빠른 풀이 조작(2026-12-11)** — 기록의 96 %가 PC 인데 단축키가 없고 「다음 문항」이 긴 해설 맨 아래에 있었다. 문항 화면 키보드:
  `1`~`5` 보기 고르기(= 채점) · 채점 뒤 `Enter`/`→` 다음 · `←` 이전 · `Q`/`W`/`E` 확신 · 반반 · 찍음(`code` 로 본다 — 한글 자판에서는
  `key` 가 ㅂ · ㅈ · ㄷ) · `?` 안내. 판단은 `app.js` `/* <quick-keys> */` 덩이(`quickKey` — DOM 없음). 입력 칸 · IME 조합 · Ctrl/Alt/Meta ·
  필기장(`body.ink-open`) · 그림 확대(`noscroll`) · 로그인 · 서가 · 더보기 창에서는 듣지 않는다(필기장 안 1~7 단축키와 겹치지 않게).
  문항 화면 맨 아래 **고정 줄**(`.quiz-nav#quizBar` — 진행 · 이전 · 펜으로 풀기 · 나가기 · 다음, 채점 전엔 흐린 `#nextGhost`).
  `#nextBtn` 의 `hidden` 과 `#quitBtn` 자리는 필기장(ink.js)이 보므로 **id · hidden 방식을 바꾸지 않는다.** 덱 끝은 `renderSummary`:
  정답 n/N · 걸린 시간(`ms` 합) · 내일/7일 안 복습 예정(`schedule`) · 확신하고 틀린 것 · 목표별 오답 + 「바로 복습」(`renderReview(objective)`).
  집계는 `/* <deck-summary> */` 덩이(`deckSummary` — 기록은 읽기만). 640px 이하에서는 `index.html` 아래 탭(퀴즈 · 개념 복습 · 학습서 필기 ·
  분석 · 더보기)이 보이고 문항을 푸는 동안은 숨는다. 설치 단추 · 토스트는 `--bottom-ui` 만큼 올라간다. 맨 위 메뉴 줄은 그대로 둔다
  (아이패드 맨 위 흐림 규칙). 회귀: `python pipelines/test_quick_controls.py`.
- **주간 리포트(2026-12-11)** — 「📊 학습·약점 분석」 맨 위 구역(`#wkBox`) + 첫 화면 「오늘의 학습」 카드 끝 한 줄(`#wkLine`). 한 주(KST 월~일)를
  사실로만 보인다(권유 · 칭찬 · 목표 문구 ✗): 한 일(처음 · 다시 · 변형 · 정답률은 20문항 이상만 % · 시간은 `ms` 있는 답만) · 지난주 비교(정답률
  차이는 두 주 모두 20↑일 때만) · 소화(문항 `created` 기준 · 남은 기간 = analytics `digestEta`) · 복습(learn.js `schedule()`/`states()` 규칙을
  기록에서 다시 짚어 주 시작 · 끝 모습 — 간격은 기기 설정) · 과목(집중 기간 과목 맨 위) · 확신도 · 속도(자료 있을 때만) · 다음 주에 걸린 것(3줄) ·
  마크다운 복사. 집계 = `docs/weekly.js` `/* <weekly-stats> */` 덩이(DOM 없음) = `pipelines/weekly_report.py`(표준 출력 · 파일 안 씀) —
  **한쪽을 고치면 다른 쪽도.** app.js 는 `MEDKOS_WEEKLY.mount()`(renderAnalytics) · `homeLine()`(renderToday) 두 줄만 부른다.
  `search.html` 대시보드에는 두지 않는다(문항 번들이 없어 목표 · 과목 열쇠가 앱과 달라진다). 첫 화면 집중 줄의 「안 푼 n」은 고른 종목 기준,
  리포트는 모든 종목 기준이라 두 수가 다를 수 있다. 회귀: `python pipelines/test_weekly_report.py`.
- **홈 첫 로딩 · 세션 동기화 · 실습 메모(2026-12-18 손봄, `v107`)** — Gemini · Codex 가 붙인 화면(v87~v106)의 운영 결함을 고친 규칙이다.
  - **홈은 무거운 자료를 막고 읽지 않는다.** `whatsnew-index.js`(1.8 MB) · `evidence-audit.js` · `constellation.js`(2 MB)는 `index.html` 에 `<script>` 로 두지 않고,
    `briefing.js` `ensureData()` 가 「오늘의 MedKOS」 칸이 화면에 들어올 때(IntersectionObserver) · 「5분 브리핑」을 누를 때 한 번 받는다(정적 스크립트 5.8 → 1.6 MB).
    홈에 새 번들을 붙일 때는 크기를 먼저 재고, 0.2 MB 가 넘으면 같은 방식으로 늦게 읽는다.
  - **`knowledge-changes.js` 는 바뀐 것만.** 절 지문은 `docs/knowledge-sections.json`(화면이 읽지 않음, 다음 실행의 비교 기준)으로 갈랐다 — 둘 다 `export_knowledge_changes.py` 가 쓴다.
  - **느린 동기화.** tracks 를 한 번 올릴 때마다 `ink-data` 가지에 커밋이 하나 남는다. 퀴즈 진행 · 읽던 자리(`MEDKOS_SESSIONS.put`)는 값이 바뀔 때만 저장하고
    `touch("sessions", {lazy:true})` 로 5분에 한 번 모아 올리며, 화면을 떠날 때(`visibilitychange` · `pagehide`) 바로 올린다. 손으로 고친 것은 전처럼 2.2초.
    자주 저장되는 값을 tracks 에 새로 얹을 때는 `lazy` 로 부른다. 규칙 = `tracks-sync.js` `/* <sync-pace> */`.
  - **실습 메모(`medkos_clerkship_notes`)는 기기에만.** 기간이 끝나도 「종료 리포트」 안에 보이고, `.md` 리포트와 「JSON 내보내기」에 실린다(동기화로는 나가지 않는다).
    메모가 달린 기간을 지울 때 · 백업으로 복구할 때는 `confirm` 으로 먼저 묻는다 — 둘 다 되돌릴 수 없다.
  - 내려받은 `medkos-backup*.json` · `medkos-inbox*.json` · `medkos-clerkship-*.md` 는 `.gitignore` 에 있다(공개 저장소 · 브랜치 게시는 `git add -A`).
  - 회귀: `test_tracks_sync.py`(SyncPace) · `test_sessions.py` · `test_focus_mode.py`(Clerkship) · `test_knowledge_changes.py`.

## 두 칸 학습 — 🎯 약점 칸 · ⚖️ 기본 칸 (2026-11-29 사용자 결정)
- 외부 시험(임상의학종합평가) 결과로 약한 과목 · 판단 단계(`design.target`)에 문항을 더 준다. 가중만 하면 한 과로 쏠리므로
  **약점 40 : 기본 60** 으로 나누고(`weak_weights.yaml` `track_ratio`), 기본 칸은 가중치를 보지 않는다(대조군).
- **이 저장소는 공개다 — 시험 원문 · 문항 번호 · 문항별 정답은 넣지 않는다.** 넣는 것은 집계(`pipelines/weak_weights.yaml`)와
  틀린 판단을 표준 의학 문장으로 다시 쓴 판단 지점(`content/weak_points/<시험>.yaml`, `check: draft` = 글자만 보고 쓴 초안)뿐.
  원본 문항표는 드라이브 `의대_정리본_제작/work/_1129_IMJP/`(비공개).
- **시험 여럿(2026-11-29 1학기 성적표 추가)**: `sources` 마다 `weight`(최신 2학기 1.0 · 1학기 0.5 — 사용자 「최신에 조금 더」),
  과목 `n · wrong` = Σ weight × 몫(`s1` · `s2`). 1학기는 국시 8과목 성적표뿐이라 **전국 전체학년(본3·4 포함) 평균 득점률로 난이도 보정**한
  오답을 과목에 나눴다(계산 · 원 성적표는 드라이브 `_1129_IMJP/compare_semesters.py`, 저장소엔 결과 숫자만). `check` 가 합 · 가중치를 맞춰 본다.
  새 시험이 오면: 드라이브 스크립트로 몫을 내고 `sources` 끝에 붙인다(마지막 = 최신 — 그 날짜로 시험 근거 전체가 옅어진다).
- **하루 32 = 글 16 + 영상 16**(2026-11-29 사용자 결정 「절반을 영상으로, 영상 세트를 따로 만들 필요는 없다」). 글은 이 저장소 KMLE
  루틴, 영상은 exam-builder 영상 루틴(풀 · 라이선스 · 누설 검사가 거기 있다 — 같은 시각에 돈다). 영상 카드도 KMLE 덱에서 풀리고
  가중치 · 두 칸 덱이 `kmle_topic` 으로 같이 센다(옛 카드는 `weak_weights.yaml` `imaging_topics` 로 옮김). 영상을 읽어야 갈리는 판단
  지점(`image: true`)은 글 칸에 주지 않고 `weak_track.py points --image` 로 영상 루틴에 넘긴다. 심전도 🫀 트랙은 따로 매일(사용자 결정).
- 과목: 하루 세트에 **보건의료법규 · 예방의학** 추가(2026-11-29, 임의총의 12 %). 글 쪽 기본 칸 과목 몫 `text_weight` — 영상 반쪽이 채우는
  피부 · 안과 · 정형은 덜, 영상이 거의 없는 정신 · 법규 · 예방은 더(성적 가중치가 아니라 구성 조정).
- **글 문항 쓰기 규칙(2026-11-29 임의총 320 · MedKOS 2,016 형식 비교 → 사용자 「다 개선」, 2026-11-30~ track 문항에 린트 WARN)**:
  ① 갈린 조건에서 묻는다(약점 칸 `design.switch` 필수) ② 활력징후는 증례면 늘(실제 75 %), 검사값은 판단에 쓰일 때만(실제 54 % ·
  MedKOS 93 %) — 넣으면 `design.findings` 에 역할, 발문은 정상 소견 · 배경까지 180자↑(실제 중앙값 246 · MedKOS 157)
  ③ 보기는 이름만(한정어 ✗, 25자↓ — 실제 평균 7자 · MedKOS 12자) ④ 진단형 30 %(MedKOS 14 %) ⑤ 정답 자리 고르게(MedKOS A 23 % → E 18 %).
  ④ · ⑤ 는 plan 이 칸마다 묻는 것 · 정답 자리를 정해 주고, 세트 구성은 `lint_questions.py` 의 `two-track-set` 이 본다.
- 루틴: `weak_track.py plan --total 16` 이 칸마다 과목 · 기본/약점 · 판단 지점 · 묻는 것 · 정답 자리를 낸다(날짜 씨앗 — 같은 날 같은 결과).
  약점 칸 문항은 frontmatter `track: weak` + `weak_point: <id>`(판단 지점이 바닥나면 `weak_point` 없이 그 과의 치료 · 다음 처치),
  기본 칸은 `track: base`. 판단 지점의 정답 판단은 쓰기 전에 해리슨 · 지침으로 확인하고, `doubt: true` 지점은 plan 이 내지 않는다.
  `lint_questions.py` 가 형식을 본다(track 값 · weak_point 존재 · weak_point ↔ track: weak).
- 앱: 「🎯⚖️ 두 칸 섞어 풀기」(안 푼 문항, 10문항에 약점 4 · 기본 6) · 「🎯 약점 칸만」. 약점 칸 순서 = 과목 × 묻는 것 가중치(약점
  판단 지점 문항 ×1.3)의 가중 무작위, 기본 칸 = 과목 돌림. 채점 기록에 `track` 이 붙고(최신 세트 · 안 푼 문항 = base, 다시 풀기 = 없음)
  첫 풀이 정답률을 칸별로 보인다 — **두 칸 모두 20문항 이상일 때만 비교**(`weak_track.py stats` 와 앱 `trackStats` 는 같은 규칙).
- 가중치 = (오답 + 10·평균)/(문항 + 10) ÷ 평균, 0.5~2.0. 근거 = 시험 집계 + **내 MedKOS 첫 풀이(KMLE)** — 근거마다 나이만큼
  덜 센다(반감기 60일, `HALF_LIFE_DAYS`). 다시 풀기는 세지 않는다. **풀 때마다 갱신**(2026-11-29 사용자 요청): 앱 `liveWeights` 가
  채점마다 (서버 첫 풀이 ∪ 이 기기 기록)으로 다시 계산해 두 칸 덱의 남은 순서를 다시 엮고(`reorderRest`), Python `live_weights` 가
  같은 규칙으로 `docs/weights.js`(`weak-weights.yml` — 학습 기록 커밋 때 · 매일 04:40 KST)와 루틴 배분(`plan`)을 만든다.
  둘은 `test_weak_track.py` 가 같은 입력으로 맞춰 본다. 새 시험 결과가 오면 `sources` · 집계를 그 시험 기준으로 다시 쓴다.
  하루 세트 16과목 밖(보건의료법규 · 예방의학 · 응급 · 비뇨 · 이비인후 · 알레르기)은 가중치만 기록 — 넣을지는 사용자 결정(`daily_subjects`).

## 오답 뒤 학습 흐름 · 과별 PDF 학습서 (2026-09-18~)
- 앱: `docs/learn.js` 가 채점 뒤에만 오답 확인·보기 비교·정리본·판단 도식(createElementNS — innerHTML 없음)·
  인출 확인·변형 문제·복습 목록을 그린다. 학습 기록은 localStorage `medkos_learning_events` 에 **덧붙이기만** 한다.
  상태(복습 필요·복습 중·재확인 완료)는 기록에서 계산하고, 규칙은 `pipelines/learning_log.py` 와 **같아야 한다**
  (`test_learning_books.py` 의 JS/Python 일치 시험 — PC 엔 node 가 없어 Actions 에서 돈다). 열람은 학습 증거가 아니다 —
  재확인 완료는 다음 날 이후 같은 목표의 다른 문항·변형 문제를 맞혔을 때만.
- 문항 머리표의 subtopic 은 **채점 뒤에만** 보인다(`docs/app.js tagText` — 답을 말해 버리는 subtopic 이 많았다).
- 기록 → 저장소: Cloudflare `functions/api/learning.js`(eid 합집합 → `state/learning_sync/events.json`, 사용자 데이터라
  커밋) 또는 앱의 「학습 기록 내보내기」 파일을 드라이브 `MedKOS/학습기록` 에 두면 books.yml 이 가져와 합친다.
- **다시 풀 날 · 변형 · 보정(2026-09-23 사용자 채택)**: ① `learning_log.schedule()` = learn.js `schedule()` — 틀린 날 +1일·+7일
  (기본값일 뿐 최적값이 아니다, 앱 「개념 복습」에서 바꿈)에 「오늘 다시 풀 것」, 그 문항에서 나온 변형(`variants[].of`)을 먼저 낸다.
  **퀴즈 덱(2026-11-10)**: 첫 화면 「🔔 오늘 다시 풀 것 N개 풀기」 = 학습 구역 `due`(`docs/app.js` `dueList()` → learn.js `pickRetest`,
  종목 선택과 무관 · 오래 밀린 순, 홈 화면 바로가기 `?mode=due`). 그 전에는 개념 복습 화면에서 하나씩 눌러야만 나와
  예정 74개가 전부 밀리고 끝난 것이 0이었다 — 복습 흐름을 고칠 때는 「일정이 실제로 소화되는가」를 `item_stats`·기록으로 본다.
  **과목 돌림(2026-11-23 사용자 선택 「덜 푼 과목 먼저」)**: 「문항 순서 섞기」를 켜지 않은 「최신 세트」·「안 푼 문항」은
  `docs/app.js` `orderedList()` → `balanceBySubject()` 가 최신 날짜 묶음부터, 그 안에서 **지금까지 푼 문항이 적은 과목부터
  한 문항씩 번갈아** 낸다(푼 수가 같으면 그날 날짜가 씨앗 — 같은 날엔 같은 순서). `due`·오답노트·푼 문항·기간·전체는 그대로.
  그 전에는 번들이 id 내림차순(= 하루 세트의 과목 영어 이름 역순)이라 늘 류마티스 → 호흡기 → … → 순환기로 나와, 푼 문항이
  류마티스 14 · 순환기 1 로 쏠리고 오답 정리본도 그 과에만 쌓였다 — **순서를 정하는 곳에는 「어느 과가 늘 앞에 오는가」를 본다.**
  ② `concept_queue.py` — `[note]`·`[link]`·`[touch]`·`[root]`(기초 뿌리, 2026-11-21)·`[variant]`(틀린 문항마다 flip true/false 2개)·`[dist]`(고른 오답 보기 설명)·
  `[krdiff]`(국내 지침 ↔ 해리슨 차이를 아직 안 넣은 정리본 — 2026-11-25, 대조 파일 `content/outline/kr_vs_harrison/`)·`[restyle]`(판형 2로 옮길 옛 정리본)·`[gap]`(기본틀 빈 자리)·`[verify]`(미대조 표시 보강 — 루틴 밖). 규칙은 모두 `/gen-concept`.
  `[gap]` 의 책 순서는 **정리본이 적은 책 먼저**(같으면 기본틀 순서, 정리본 0개인 책 · 기초의학 학문별 책은 제외 — 오답 · `[root]` 가 이끈다, 2026-11-23).
  많은 책 먼저였을 때 06시 루틴이 맨 앞 하나만 써서 한 과만 불었다(10월 류마티스 12개 · 11월 순환기 23개).
  **국시 핵심 공백 과목 먼저(2026-11-23 사용자 결정)** — `books_config.yaml` `gap_priority` 의 여섯 책(혈액종양 · 소화기 · 신경 · 감염 ·
  내분비 · 외과) 가운데 정리본이 12개 미만인 책이 앞 묶음이고 그 안에서도 적은 책부터다. 12개가 된 책은 일반 순서로 내려가고,
  여섯 책이 모두 12개가 되면 전체 「적은 책 먼저」와 같아진다. 책 목록 · 기준 수는 코드가 아니라 그 설정에서 바꾼다.
  `[verify]`(2026-11-23 사용자 결정) — 원고에 미대조 표시(`[[?출처]]` · 손으로 적은 `†`)가 남은 정리본. **PC 세션 · Actions 전용**이다
  (루틴은 PubMed · 지침 원문을 못 연다): 기본 출력에는 건수 한 줄만, 목록은 `concept_queue.py --verify`(JSON 에는 늘 있다).
  `concepts.py` 의 분량 · 중복 린트(본문 3,200자 · `diagram_notes` 4줄 · summary↔`## 판단` 되풀이 · 변형 없음 · 함정 보기 없음)는 **WARN 만** 낸다 — 관문은 막지 않는다.
  ③ 판단 사슬 `design.chain`(2026-09-24 이후 필수) · 하루 세트 구성(3단계 이상 40 %↑, 한 목표 50 %↓, 치료+다음 처치 55 %↓,
  정답 순서 순환 금지 — `lint_questions.py` 끝 WARN). ④ `item_stats.py` — 학습자 1명이라 **문항별 통계는 내지 않고** 묶음(20↑)만 판정.
- **기초 뿌리 · 기초의학 학문별 책(2026-11-21 사용자 결정)**: 임상 정리본(판단) 밑의 기초 기전을 **기초 정리본**(`layer: basic`)으로 따로 쓰고,
  임상 정리본이 `roots` 로 가리킨다(기초 기전이 없는 목표는 `roots_none: "<이유>"` — 검진 주기 · 법규 · 역학 계산 · 지침 수치). 기초 정리본은
  **기전 단위**라 임상 정리본 여러 개가 하나를 함께 가리킨다 — 문항마다 만들지 않고, 있으면 잇기만 한다(`concepts.py --basic`).
  「기초의학」 한 권은 **일곱 권**(생리학 · 병리학 · 약리학 · 생화학·유전 · 미생물학 · 면역학 · 해부·조직·발생)으로 나눴다 — topic → 책은
  `books_config.yaml` `books`(`docs/ink.js` `BOOKS` 와 같아야 한다), 학문 꼬리표 → 책은 `disciplines`. 임상 책에 실린 기초 성격 정리본은
  옮기지 않고 `discipline` 꼬리표만 달아 학문별 책 목차 쪽 「다른 책에 실린 단원」에 제목을 적는다. **소급하지 않는다** — 큐 `[root]` 는
  `ROOTS_FROM`(2026-11-21) 이후에 틀린 목표만 낸다. **예외(2026-11-23 사용자 결정)** — 반복 오답 상위 20개 임상 정리본
  (2회 이상 틀린 것 · 오답 수 → 우선순위 → id, `concept_queue.ROOT_BACKFILL_TOP`)만 그 전 오답이라도 `[root]` 에 「상위 20 소급」으로 올린다.
  상위 20 은 뿌리가 붙었는지와 무관하게 뽑으므로 21위가 빈자리를 채우지 않는다 — 나머지 옛 정리본은 다시 틀릴 때만. 전공 교과서(`textbooks` — Robbins Basic 10e · Katzung 14e · Junqueira 13e, 드라이브 `교과서/`)는
  아직 읽기 도구가 없어 `textbook_check: pending`, 교과서가 없는 학문은 `unavailable` — 둘 다 해리슨 22판으로 대조하고 학습서에
  「전공 교과서 미대조」가 붙는다. 교과서가 낡은 곳의 최근 10년 고인용 종설 · 합의문 보강은 PC 세션 몫이다(루틴은 PubMed 를 못 연다) —
  본문에 섞지 않고 `## 최근 근거` 절과 「시험 쟁점」 새 근거로. 남은 일: 교과서 장별 문서 · 읽기 도구(2단계), 최근 근거 흐름 · 앱 연결(3단계).
- **정리본 판형 2(2026-09-25, `note_form: 2`)**: 결론·시험 단서·왜 → 틀린 보기별 pitfalls → 표·도식 → 목표에 맞춘 본문.
  옛 정리본은 `[restyle]` 로 하나씩 옮긴다(재배치만, 새 사실 추가 없음). 본보기와 예산은 `/gen-concept` 「판형 2」.
- **보여 주는 모양 = 판형 12(2026-11-23 vNext Phase 3)** — 원고는 그대로 두고 **읽는 쪽에서 풀어** 세운다. 풀이는 `pipelines/note_parts.py`
  한 곳(웹 `export_concepts_web.py` → `docs/learn.js` · PDF `build_books.py` 가 같은 함수를 쓴다 — 따로 풀면 두 곳의 모양이 갈라진다):
  ① 요약의 머리말 → **한눈에 칸**(「결론:」 핵심 결론 · 「시험 단서:」 발문 단서 · 「왜:」 왜 이 판단인가 · 「쓰지 않는 약:」 금기 · 피할 약)
  ② `pitfalls` → **혼동 / 기준(+ 예외) 카드** ③ 「시험 쟁점」 절 → 「해당 없음」이면 절을 세우지 않고 머리의 「해리슨 대조 · 충돌 없음」,
  쟁점이면 네 칸 카드(시험 기준 / 다른 기준 / 왜 다른가 / 시험에서는) ④ `criteria` → 한 단 카드, 자리는 「선택 — …」·「권고…」·「치료…」 절 앞
  (판형 11 은 「치료…」만 찾아 판형 2 정리본 전부에서 맨 끝으로 밀렸다) ⑤ 머리의 **같은 질환** 줄(id 의 셋째 마디가 같은 단원 — 기전 → 진단 → … 순) ·
  **기초 뿌리** 줄(`roots`) · 기초 단원 끝의 「받치는 임상 단원」 ⑥ PDF 의 **절 지도**(한 절에 단원 셋 이상 — 단원 · 목표 종류 · 결론 줄을 뽑은 표)
  ⑦ 선택 필드 `exam_points`(KMLE / USMLE 포인트) · `checklists`(점수 · 기준 체크리스트). 그래서 **요약의 머리말과 「시험 쟁점」의 네 칸 이름을 바꾸지 않는다** —
  바꾸면 칸이 비고(`test_learning_books.py` `NoteParts` 가 실제 정리본 전부로 본다) 글 그대로 실린다.
  **칸 안의 줄 나누기(같은 날 사용자 「약제 같은 부분이 다 한 줄이라 읽기 어렵다 — 줄을 띄워」)** — 원고는 한 줄 그대로 두고 보여 줄 때 덩이마다 줄을 바꾼다
  (`note_parts.slot_groups`): 모든 칸은 문장 끝에서, **발문 단서 · 금기**는 괄호 · 낫표 · 근거 표시 밖의 쉼표 · 빗금에서, 금기는 가운뎃점 셋 이상의 순수한 나열도,
  **결론 · 왜**는 「… 약은 A·B·C·D다」처럼 「은/는」 뒤가 끝까지 짧은 이름의 나열일 때만 머리 줄 + 항목 줄로. 가운뎃점을 아무 데서나 자르지 않는다 —
  실제 요약으로 해 보니 「열감·부종·통증(6주 미만) — 화농성 관절염·통풍·골절이 …」 같은 문장이 조각났다. 규칙을 넓힐 때는 시험의 「자르지 않는 문장」 예를 먼저 늘린다.
  웹 필기장: 판형 12 전에 쓴 필기가 있는 정리본은 **옛 모양으로 그린다**(`doc.r` — 줄 배치가 달라 밑줄이 글자와 어긋난다. 「새 모양으로 보기」는 사용자가 고른다) ·
  서가는 기본틀 순서 · 「보기 ▸ 암기 가림막」(답 쪽 칸을 가리고 톡 쳐서 연다 — `CLOZE_SEL` 은 스크립트와 스타일이 같은 목록) · 단원 끝 **30초 구술 체크**(`checks`) ·
  **정독 확인**(학습 기록의 `view/read` — `review_status`(내용 검토)와 다른 것이고 복습 상태 계산에 들어가지 않는다) · 기초 뿌리 서랍.
- **배치는 한 번 올려 잰다(2026-11-23, 판형 13)** — `pipelines/book_layout.py`. 그전 배치 탐색은 도식 · 그림 자리를 하나 바꿀 때마다
  책 전체를 PDF 로 다시 그리고 검증했다(81쪽 책 한 번에 39초 — 11-21 실행은 순환기내과 882번 · 전체 4시간). 지금은 책을 Chromium 에 **한 번**
  올려 두고 바뀐 단원만 갈아 끼워 블록 자리를 재서(`MeasuredBook.evaluate` — 81쪽 0.25초) `validate_pdf` 의 배치 검사를 같은 식으로 계산하고
  (`book_layout.problems`), **같은 탐색**(`search_placement` · `settle_bands` — 선택지 · 순서 · 점수 그대로, 다만 풀리면 멈추고 마지막 문제 쪽보다
  뒤에서 시작하는 단원은 건너뛴다)이 그 값으로 배치를 고른다. PDF 는 고른 배치로 한 번 그리고(차례 쪽 번호도 측정값을 먼저 넣는다) **결과는 그 PDF 의
  검증이 정한다.** 화면에서 인쇄 쪽 나눔을 얻는 법은 실제 PDF 와 대조해 정했다: ① body 를 바깥 다단(단 하나 = 한 쪽)으로 — `emulate_media("print")`
  만으로는 쪽이 안 나뉜다 ② 쪽 상자는 mm 환산값(718.11 × 1046.92 px)이 아니라 Chromium 이 정수로 맞춘 **719 × 1047 px**(`print_box` 가 탐침 PDF 로
  잰다 — 0.45 px 차이로 줄바꿈이 어긋났다) ③ `overflow:hidden` 상자(혼동 카드)는 화면에서만 안 쪼개지므로 잴 때 푼다 ④ 그 배치가 그리기 단계에 닿으면
  탭이 죽으므로(Chromium 151 · 반복되는 표 머리줄) 측정 CSS 는 한 번의 evaluate 안에서만 켠다. 그래도 큰 책은 1 % 안팎이 실제와 다르다(쪽 끝에서 카드가
  쪼개지는 자리 — 순환기내과 81쪽의 배치 오류 30개 중 27개 예측) → 측정이 **예측하지 못한** 배치 오류가 PDF 에 나오면 그 쪽 둘레의 단원만 PDF 로 그려 보며
  고친다(`REPAIR_RENDERS` 6번까지). 측정이 안 되는 환경 · 책은 저절로 그전 탐색으로 가고(`last_run.json` `layout_trials[책].measure_failed`),
  `--layout search` · `books_config.yaml` `layout` / `layout_search`(책 이름)로 고를 수 있다. 책마다 그린 횟수는 `last_run.json` `renders`.
  **배치 검사를 고칠 때는 두 곳을 같이** — `validate_pdf`(PDF 에서) 와 `book_layout.problems` + `MEASURE_JS`(화면에서: 문턱 · 제목 종류
  `h2, h3, h4, .tb .tt, .cmap .mh`). 배경 · 테두리가 있는 새 상자는 저절로 잡힌다. 시험: `LayoutRules`(손으로 만든 값) · `MeasuredLayout`(실제 PDF 와 대조 ·
  PDF 1번 · 옛 탐색보다 배치 문제가 늘지 않는다 · 측정 실패 시 옛 탐색).
  같은 날 고친 검증 오판: 「도식이 한 쪽에 온전히 있지 않다」는 도식 제목 앞 16자가 **처음 나온 쪽만** 봤다 — 제목 앞부분이 같은 도식이 책에 둘이면
  (순환기내과 「[도식] 규칙적 좁은 QRS 빈맥 — …」) 뒤 단원을 오판해 책이 통째로 실패했다. 나온 쪽을 모두 본다(`diagram_on_one_page`).
- 학습서: `.github/workflows/books.yml`(cron 06:30 KST) → 코드 시험(관문) → `test_content.py`(실제 콘텐츠, 비관문) →
  `check_sources.py`(pmid → PubMed 정정·철회 지문, DOI 만이면 PMID 를 찾아 기억, 없으면 doi.org 등록만) →
  `build_books.py`(바뀐 책만, 렌더 후 검증 통과한 것만 — 한 책 실패는 그 책의 이전 PDF 를 유지) →
  `drive_books.py`(폴더 ID `pipelines/books_config.yaml`, 같은 파일 ID 갱신, archive/ 사본,
  드라이브 쪽이 바뀌었으면 필기 보호로 덮어쓰지 않음, 아무것도 지우지 않음). 판 기록 `state/books/`.
- **정리본 ↔ 스크랩 논문(2026-11-15)** — `pipelines/export_related_web.py` → `docs/related.js`(publish.py 번들 단계가 매일 다시 만든다).
  정리본의 영어 용어(id 둘째 마디 · `condition` 괄호 안)가 논문 **제목**에 있으면 잇고, 초록만이면 여러 번 나와야 한다. 약어는 제목에서만 ·
  긴 용어가 글에 함께 있을 때만, 제목 끝의 발행 기관 이름은 뺀다. **글자가 겹친다는 사실만** 적는다(의미 판단 ✗ · 화면에도 그렇게 적는다 —
  틀린 연결은 없는 것보다 나쁘다). 정리본 화면 「관련 논문」 → `papers.html?id=` · 논문 카드 「관련 정리본」 → `index.html?concept=`.
  회귀: `python pipelines/test_related.py`.
- **지침 새 판 추적(2026-12-22)** — `check_sources.py` 는 정리본 `sources` 의 정정 · 철회만 본다. 문항 속 인용과 **새 판의 출현**은
  `pipelines/guideline_watch.py` + 등록부 `content/outline/guideline_watch.yaml`(기관 · 주제 · 확인된 최신 판 · PMID)이 본다.
  `python pipelines/guideline_watch.py`(옛 판을 인용한 문항 · 정리본) · `--detect`(PubMed 새 후보) · `--id <갈래>` · `--check`(등록부 검사).
  **코드는 정답이 바뀌는지 판정하지 않는다** — 새 판 원문과 대조해 고치거나, 바꿀 것이 없으면 그 갈래의 `reviewed` 에 `{ids, year, note}` 로 적는다
  (더 새 판이 나오면 다시 뜬다). 원문을 안 읽고 `reviewed` · `changes` 를 적지 않는다. 2026-12-23 이후 만든 문항이 옛 판을 인용하면
  `lint_questions.py` 가 WARN `guideline-outdated` 를 낸다. 루틴 컨테이너는 원문을 못 여니 **대조는 PC 세션 몫**이다.
- **같은 주제 정리본(2026-12-22)** — 목표에 맞는 정리본이 없는 문항은 채점 화면이 `cn.<과>.<주제>` 가 같은 정리본을 「같은 주제 정리본」으로 연다
  (`learn.js nearConcepts`, 저장하는 자료 없음). 문항 정보를 넘기지 않아 학습 기록이 섞이지 않는다. 큐에서는 여전히 빈칸으로 센다.
- `MedKOS/content` 는 drive-sync 의 `rclone sync` 대상이라 거기엔 아무것도 두지 않는다(지워진다).
- **학습서 판형(2026-09-18, 이전 PDF 요구보다 우선)**: 의학 내용만 싣는다 — 들어온 이유·오답 날짜·문항 번호·열람/복습 상태·
  스스로 묻기·변형 문제 안내·내부 ID·경로·사용법은 PDF 에서 빼고 앱·원본에 둔다(오답 혼동은 `pitfalls` 로 일반화).
  **판형 10(2026-09-27, 사용자 선택)**: A4 **세로 2단(해리슨식)**, 본문 8.4pt·좁은 여백(아이패드에서 확대해 읽는다).
  1쪽 = 목차만(두 단), 본문은 2쪽부터. 표·그림은 모두 한 단(92 mm) 안 — 3칸 넘는 표·기준은 「항목 머리줄 + 이름|내용」 표
  (`record_table`), 줄이 이상하게 꺾이면 **글씨를 줄인다**(칸 수별 7.3/6.9pt, 이름 칸 nowrap, 낱말 중간 끊기 금지).
  단원 머리(제목·학습 목표·한눈에)는 한 덩어리. 도식은 항목 경계에서만 줄바꿈(`dd.phrase_wrap`)하고, 한 단에서 글자가 너무
  작아지면 **두 단 전체**(`diablock` — 「도식에 담기지 않은 조건·예외」까지 붙여 쪼개지 않음). 검증: 빈 단·고립 제목·도식 크기 +
  **두 단 도식 위·아래 좁은 띠(<20%, 좌→우→다음 쪽으로 오가며 읽힘)**. 배치 탐색은 두 단 도식을 먼저 0.88·0.76배로 줄여 보고
  (글자 ≥ 5.6pt), 아래 여백(14·28·42 mm)으로 좁은 띠를 다음 쪽으로 넘기거나 한 단으로 바꿔 보고(한 단 ≥ 5.2pt), 다음에 자리를 옮긴다.
  그림도 같은 절 안 자리 → 0.85·0.75배 축소를 시도한다. 단원 머리는 제목+학습 목표만 붙이고 긴 「한눈에」는 쪽을 넘길 수 있다(판형 11). 약·약군 이름은 **english(한글)**(단원 첫 등장, 그 뒤 english) — `pipelines/english_terms.py`,
  표는 `content/glossary/drugs_ko_en.yaml` → `python pipelines/verify_glossary.py`(약 = RxNorm, 약군 = MeSH 로 확인된 것만
  `verified.json` 에 들어가고 조판은 그것만 쓴다. 새 약 이름은 표에 넣고 확인 — 영어를 지어내지 않는다). 원고는 한글로 둔다.
  판형·도식 배치를 바꾸면 `books_config.yaml template_version` 을 올린다. PDF 에 실리지 않는 학습 기록(메모·열람)만 바뀌면
  책을 다시 만들지 않는다. 약 이름 표가 바뀌면 책 해시가 바뀌어 다시 만든다.
- **판단 도식 배치(2026-09-25)**: `decision_diagram.layout` 은 층 배치다 — 긴 선은 층마다 경유점으로 노드 사이를 곧게 지나고,
  층 안 순서는 교차가 가장 적은 것, 가로 위치는 포트 정렬 최소제곱, 틈마다 가로선 트랙을 나누고, 조건 라벨은 판단 노드 바로 아래.
  geometry 형식은 웹(learn.js)과 PDF 가 같이 쓴다. 회귀: `test_skip_edges_do_not_overlap_cross_or_hide_labels`.
- **단원 순서 = 기본틀(2026-09-21)**: `content/outline/subjects.yaml` 이 과마다 「어떤 순서로 쌓일지」를 정한다.
  순서의 뼈대는 해리슨 21판 목차 `content/outline/harrison_toc.json`(`harrison_toc.py` 가 PDF 에서 한 번 뽑았다 —
  **순서를 정하려고 교과서를 다시 열지 않는다**). 정리본은 frontmatter `outline: <슬롯 id>` 로 자리를 밝히고,
  `build_books.py` 가 그 순서로 정렬하며 차례에 해리슨 절 이름을 머리글로 넣는다. 비우면 맨 뒤 「배치 대기」(WARN).
  해리슨의 한 장은 **한 과에만** 넣는다(`outline.py` 가 빠진 장·중복을 검사). 해리슨에 없는 과(산부인과·소아과·외과·
  정형외과·비뇨·예방의학·기초의학)는 손으로 적은 슬롯을 쓴다. 근거를 확인할 때는 `harrison_read.py --slot <id>` 로
  **그 장만** 읽고 인쇄쪽을 인용한다(본문은 저장소에 저장하지 않는다).
  **대조는 해리슨 22판 DB(2026-10-31 사용자 지시)** — 드라이브 `교과서/Harrison_22e_장별/H22_<장>` 문서. 슬롯 id 는 21판 장 번호 그대로 두고
  `content/outline/harrison22.json`(`harrison22_build.py`)의 대응표로 22판 장을 찾는다 → `outline.py --harrison <슬롯>` 이 22판 장·인쇄쪽·문서 ID·
  인용 `[[harrison-22: 장 p.N]]` 을 준다. 22판에 없는 21판 장(7·417·484)만 21판 문서(`Harrison_21e_장별`)로. 기존 `harrison-21` 인용은 유효하다.
  **문항(KMLE·USMLE·영상)의 해리슨 인용도 22판(2026-11-02 사용자 지시)** — `harrison_cite.py --find <주제>` 로 22판 장 번호·제목을 찾아
  `Harrison's Principles of Internal Medicine, 22e. <장>장 <제목>` 으로 쓴다(장 번호를 기억으로 쓰지 않는다 — 판마다 다르다).
  `lint_questions.py` 가 2026-11-03 이후 문항의 21판 인용·장 번호 오류를 ERROR 로 막는다. 규칙 `/gen-kmle` 「해리슨 인용」.

## 금지
- DB에 직접 write. `content/` 밖에 콘텐츠 저장. frontmatter 없는 `.md` 생성.
- id 재사용/역행. 임시 컨테이너 메모리에만 의존하는 상태 관리.
- 코드 시험(`test_learning_books.py`)이 실제 콘텐츠를 읽게 하기. 없는 출처·안 본 쪽수 만들기. 모델이 `reviewed` 표시하기.

## 스킬
- `/daily-run` : 하루치 콘텐츠 생성 오케스트레이터(루틴이 이걸 호출)
- `/gen-kmle` `/gen-paper` `/gen-card` : 타입별 생성
- `/scrape-papers` : PubMed 최신 논문 스크랩(recency, 매일)
- `/landmark-papers` : 파트별 고인용 '꼭 봐야 하는' 논문 정리(impact, 주간). iCite 인용랭킹.
  · **논문 탭은 최신:랜드마크 = 50:50 을 지향한다.** 최신은 매일, 랜드마크는 주간이라
    편수를 고정하면 비율이 영영 안 맞는다 → `--target-ratio 0.5` 가 저장된 코퍼스에서
    **부족분을 역산**해 그만큼만 채운다(`--max-run` 은 한 실행 상한).
  · 인용지표(iCite)를 못 읽으면 `citations` 를 0 으로 눌러쓰지 말 것. 0 으로 채우면
    장애가 "고인용 후보 없음"이라는 정상 메시지로 위장돼 **5주간 랜드마크 0편**이었다
    (2026-07~08 실측). 지금은 지표 0건·전 주제 실패 시 `exit 1` 로 CI 가 빨개진다.
    회귀: `python pipelines/test_landmark.py`.
  · PMID 목록은 150개씩 배치로 요청한다(한 URL 에 몰면 `HTTP 414`).
- `/genomics` : 유전체학 창 — 열린 문제 스레드에 차례 잇기(앱에서 복사해 온 글) · 뼈대 장을 깊이 읽기로 쓰기 · 새 스레드 열기
- `/reasoning-map` : 지식 성좌의 추론 마인드맵 카드 — 여섯 수학 렌즈로 넓히기 · 스레드 잇기(앱에서 복사해 온 「[MedKOS 추론 마인드맵 …]」 글)
- `/structbio` : 구조화학 — 학습 모듈 · 임상 케이스 쓰기 · 실행 로그 읽기(앱에서 복사해 온 「[MedKOS 구조생물학 …]」 글). 지표는 캐시에서 셈한 것만
- `/gen-ailab` : 의료 AI·코딩 학습 카드(공개 프로젝트 분석·도식·지시어 해설) 생성
- `/ai-weekly` : 이번 주 실습 주제(`datasets.py`)를 받아 카드·Colab 노트북 연결(주간)
- `/ai-mentor` : 학습(content/ailab·notebooks) 검토 → 심화학습·코드보완·새기능 제안을
  repo에 쌓이는 '논의 노트'(`content/ailab/mentor/`)로 남김. `## 내 답변`으로 왕복 토론
- `/deepen-week` : **통과한 주차를 되돌아보며 심화 카드 생성**(주간 루틴 가능). 대상 선정
  결정론은 `pipelines/deepen.py`(완료했지만 아직 안 판 주차를 자동 선택), 실습 카드·**실제
  노트북**을 실측해 A)무엇을 했나 B)문제점 C)대안 D)모델 심화 E)자율학습 로드맵을 `kind:
  deepdive` 카드로. **낡은 repo 노트북 예측 금지 — 실행 로그(`kind: log`)의 `notebook`이 진짜.**
- `/gen-quest` : **주차 밖 독립 '심화 퀘스트'(`kind: quest`) 생성**. 한 주차로 못 끝낼 열린
  문제(예: inter-patient 일반화)를 SMOTE·도메인적응·self-supervised·파운데이션 모델 로드맵으로
  큐잉. `content/ailab/quests/`. 진척은 실험을 `ingest_run.py` 로그로 채우며 쌓는다.

## 실행 로그 루프 (예측 방지)
클로드가 "네가 실제로 한 것"을 낡은 repo 노트북으로 **추측**하면 틀린다. 그래서 실제 코드·
수치의 Source of Truth를 repo에 박는다:
1. Colab에서 실습 → 노트북과 `result.json`(CELL이 Drive에 저장)을 얻는다.
2. **실제 노트북을 `notebooks/`에 커밋**하고, `python pipelines/ingest_run.py --results
   result.json --notebook notebooks/<파일>.ipynb` 로 **실행 로그 카드**(`content/ailab/logs/`,
   `kind: log`)를 결정론적으로 만든다(수치는 실측 — LLM이 안 지어냄).
3. `deepen.py`는 심화할 때 이 로그의 `notebook`·`value`를 **glob 추정보다 우선**해서 읽는다.
   → `/deepen-week`가 예측 없이 실제 코드로 A~E를 쓴다.
- 같은 주차라도 `split`(intra 통과용 / inter 실전)별로 로그를 따로 쌓는다.
- `/ai-debug` : Colab/ML 에러를 원인·최소수정·재발방지로 설명하고, 반복 에러는 '디버그
  로그' 카드(`content/ailab/`)에 쌓아 개인 트러블슈팅 FAQ로 축적
- `/index-db` : 색인 재빌드/검증


## AI 기초 실험실 — 0주차 체험 카드 (2026-12-09)
AI 랩 12주 실습 앞에 두는 입문 트랙이다. 의학통계 · 예방의학(진단검사 · 바이어스 · 표본 크기)과 묶어 읽고, **검증**을 가운데 둔다.
- 원본 `content/ailab/basics/ailab-basics-NN.md`(`kind: basics` — 규격은 `schemas/frontmatter.md`) → `python pipelines/export_ailab_basics_web.py`
  → `docs/ailab_basics.js` → 화면 `docs/ailab-basics.html`(`ailab-basics-app.js` · `ailab-basics.css`). 12주 피드(`docs/ailab.js`)에는 싣지 않는다.
- 카드 한 장 = 한 줄 · 개념 · **실험** · 통계 · 예방의학 연결 · **검증 체크** · 퀴즈 3문항. 일곱 단계(진단검사의 눈 → 모델이 배우는 법 →
  검증 → 연구 설계의 눈 → 지금의 AI → **연구의 빈 곳** → **먼 곳에서 온 아이디어**)의 이름과 순서는 내보내기 스크립트의 `STAGES` 가 원본이다.
- **6 · 7단계는 연구 챕터다(2026-12-09 사용자 지시).** 6단계 = 의료 AI 에서 근거가 아직 얇은 자리(신뢰 · 안전 / 인과 · 역학 방법 /
  새 모델 · 새 자료 / 연구 실무 — 카드의 `group`), 7단계 = 의학과 멀어 보이는 수학(위상 · 그래프 · 확률 · 부호 · 기하 · 조합)이 유전체 ·
  바이러스 · 검사에 닿은 자리와 **생각해 볼 가지**. 이 두 단계 카드는 `## 연구로 잇기` 절이 필수다(이미 이어진 곳 · 아직 빈 곳 ·
  연구 질문 예 · 필요한 자료 · 도구 · 내 첫 걸음, 7단계는 + 「내 생각거리 — 검증 안 된 추측」). 「아직 빈 곳」은 단정하지 않고,
  추측은 추측이라고 적는다. 여기 적는 문헌은 저자 · 연도를 확인한 것만 쓴다(지어낸 인용 금지).
- 화면의 「연구 지도 모아 보기」(`#research`)가 그 절들 · 내 메모(`medkos_ailab_ideas`) · 「엉뚱한 짝」 실험이 담은 가지
  (`medkos_ailab_branches`)를 한곳에 모으고 글 · Markdown · 유전체학 열린 문제 프롬프트로 복사하며 인라인 메모 편집과 가지 추가/삭제를 지원한다(연구 워크벤치).
- 지도 검색/필터/단계별 진도 바, `## 연구로 잇기` 구조화 카드(`.ab-res-grid`), 클릭 가능한 검증 체크(`medkos_ailab_checks`), 실험 위젯 `↺ 초기화`, 퀴즈 키보드 단축키(1–4/Enter), 오답 카드 연쇄 이동(`#wrong=<id>`), 로컬 진도 · 메모 JSON 백업/복원(`v76`).
- 실험 위젯은 `docs/ailab-labs.js` · `ailab-labs-2.js`(1~5단계) · `ailab-labs-3.js`(6단계) · `ailab-labs-4.js`(7단계)의 `LAB("<열쇠>", {mission, controls, view, done})`. 카드 `lab:` 과 열쇠는 1 : 1 이다
  (`--check` 와 `test_ailab_basics.py` 가 대조). 위젯의 숫자 · 그림은 **화면 안에서 만든 가상의 값**이고 실제 환자 자료를 싣지 않는다.
  카드 「실험」 절에는 위젯에 실제로 있는 조절 이름만 적는다 — 위젯을 고치면 그 카드의 절도 같이 고친다.
- 색은 CSS 클래스(`.s-acc` · `.f-ok` …)로만 — 위젯 · 화면 파일에 색 값을 직접 적지 않는다(시험이 막는다). 미션은 손으로 닿을 수 있는지
  브라우저에서 확인하고 낸다(기본값에서 이미 달성돼 있거나 어떤 조작으로도 닿지 않는 미션 금지).
- 진도 · 별 · 메모는 기기 localStorage(`medkos_ailab_basics` 등)에 남고, 동기화 키(`MEDKOS_SYNC.get()`)가 있으면 `docs/tracks-sync.js`가
  AI 기초 실험실 · 유전체학 · 논문 메모(`medkos_paper_notes`) · 3D 아틀라스(`medkos_atlas3d_progress`/`meta`) · 도전! 논문 준비(`medkos_research`)를 AES-256-GCM으로 암호화해
  기존 `/api/ink` (`exam="meta"`, `id="tracks-state"`)에 자동 동기화한다(회귀: `python pipelines/test_tracks_sync.py`).
  카드 「끝냄」 = 퀴즈 2/3 이상, 별 셋 = 읽음 · 미션 · 퀴즈 전부 정답.
  가장 최근에 틀린 문항 번호(`wrong[]`)를 같이 적어 두고 「틀린 문항만 다시」로 푼다(지도 맨 위 단추 · 결과 화면).
- 카드는 `confidence: medium`(원문 대조 전)으로 둔다. 내 실습 수치(MIT-BIH · PTB-XL)는 실행 로그 카드에 있는 값만 쓴다.

## 도전! 논문 준비 (`kind: paper-prep`, 2026-12-09)
- 본과 3학년 PK·시험 리듬과 병행해 공개 데이터셋으로 SCI 투고를 준비하는 전용 트랙(`content/ailab/paper-prep/paper-prep-0N.md`, 1 Main ECG + 3 Sub).
- 내보내기: `python pipelines/export_research_web.py [--check]` → `docs/research.js` → 화면 `docs/research.html` (`research-app.js` · `research.css`). 회귀: `python pipelines/test_research.py`.
- 12주 피드(`docs/ailab.js`)에는 싣지 않는다(`export_ailab_web.py`가 건너뛴다). `papers.html` 카드의 `🏆 트랙에 담기`가 `medkos_research.papers`로 연결된다.
- 트랙별 **확정된 결정 vs 아직 고민 중인 쟁점** 보드, **이번 주 15분 미션**, **6단계 마일스톤**, **나 ↔ Claude 연구 대화 스레드**(`### 나 · 날짜` / `### Claude · 날짜`)를 가지며, `/paper-prep` 스킬(`.claude/skills/paper-prep/SKILL.md`)로 왕복한다.
- 저장소 경계: 트랙 1(ECG) 실험 코드·수치는 `ehdbddl06001-ui/ecg-lab`에 두고, MedKOS에는 가설·결정·스레드·URL만 남긴다.

## 유전체학 창 — 깊이 읽기 · 열린 문제 스레드 (2026-12-09)
사용자 지시: 3분 카드는 「쭉 읽으면 끝나는 구조」라 입구로만 둔다. **더 깊게 읽고, 수학 논문 · 실험적인 질문을 알고, 서로 궁금한 것을
던지면서 아직 알려지지 않은 문제를 고민하는 구조**가 이 창이다. 내비에서 3D 아틀라스 옆(`docs/genomics.html`).
- 원본 `content/genomics/`(`type: genomics`) → `python pipelines/export_genomics_web.py` → `docs/genomics.js` → 화면 `genomics-app.js` · `genomics.css`.
  계약은 내보내기 스크립트 맨 위 설명글, 요약은 `schemas/frontmatter.md`. 시험 `python pipelines/test_genomics.py`.
- **장**(`chapters/genomics-chNN.md`, `kind: chapter`) — 교과서 T. A. Brown, *Genomes 5*(2023)의 **장 순서 · 주제 범위만** 뼈대로 쓴다
  (4부 18장 — `CHAPTERS` 표가 원본). 본문은 새로 쓴다. 교과서 문장 · 그림을 옮기지 않는다. `status: outline`(뼈대 — 한눈에 · 열쇠 낱말 · 열린 물음)
  또는 `full`(깊이 읽기 4,000자 이상 · 스스로 묻기 5개 이상 · 의학과 닿는 자리 · 더 읽을 것). 요약이 아니라 「왜 그런가」를 따라가는 글이다.
- **열린 문제 스레드**(`problems/genomics-pNN.md`, `kind: problem`) — 물음 · 알려진 것 · 아직 모르는 것 · **스레드**(`### Claude · 날짜` / `### 나 · 날짜`
  차례) · 작은 실험 · 문헌. 스레드는 **저장소 파일에서 자란다**: 사용자가 앱의 「내 차례」 칸에 글을 적고 「Claude 에게 보낼 글 복사」로
  세션에 가져오면, `/genomics` 스킬대로 사용자의 글을 그대로 붙이고 Claude 차례(답 + 되묻는 질문)를 잇는다. Claude 차례는 질문으로 끝낸다.
- **지어내지 않는다.** 문헌은 도구로 실제 확인한 것만, 줄마다 PMID · DOI · arXiv 번호(없으면 `--check` 오류). 못 찾았으면 「찾지 못했다」,
  답이 없으면 「모른다」, 추측은 「내 추측:」. `confidence: medium`.
- 장과 스레드는 서로 가리킨다(장 `problems` ↔ 스레드 `chapters`). 실험 위젯은 `ailab-labs-4.js` 것을 다시 쓴다(`labs`) — 화면이 올리는 위젯 파일에
  있는 열쇠만. 3분 카드(AI 기초 실험실 7단계)의 `deep:` 이 이 창의 글 id 를 가리키면 카드 끝에 「3분으로 끝내지 않기」 길이 생긴다.
- 읽음 표시 · 스스로 묻기 결과 · 쓰던 글은 기기의 localStorage(`medkos_genomics`)에만 남는다(동기화 ✗).
- **읽기만 하는 창이 되지 않게(같은 날 사용자 「읽기만 하면 좀 그렇다 · 그림 · 3D · 영상 · 글만 너무 많다」)** — 글 안에 빈 줄로 띄운 한 줄(지시줄)을 넣는다:
  `::fig <열쇠>`(직접 그린 도해 — `docs/genomics-figs.js` 가 엔진, 그림은 `genomics-figs-<묶음>.js` 의 `FIG`. **그림 파일을 내려받지 않는다** — 출처 · 저작권 문제가 없고 어두운 화면에서도 맞는다) ·
  `::3d <열쇠>`(끌어서 돌리는 모형 — `docs/genomics-3d.js` 의 `MODEL`. 라이브러리 없이 캔버스 2D. 초나선 모형은 그림이 아니라 계산이다: 뒤틀림을 가우스 적분으로 재고 꼬임 = 연결수 − 뒤틀림) ·
  `::lab <열쇠>`(화면의 실험을 그 소절 안에) · `::video <유튜브 id> | <제목> | <채널>`(oEmbed 로 확인한 것만 · **누르기 전에는 유튜브에 아무것도 보내지 않는다**) ·
  `> **요점**: …`(소절 머리의 요점 상자). 계약: 깊이 읽기 장은 소절마다 요점 + 그림 · 모형 3개 이상, 스레드는 「알려진 것」에 2개 이상(`visual_errors`), 가리키는 열쇠가 있어야 한다(`directive_errors`).
  색은 클래스로만(`s-acc` · `f-ok` … — 색 값 · `style=` 금지, 시험이 막는다). 밝은 화면에서는 `--tag` 가 `--accent` 와 같은 파랑이라 둘째 계열은 `--fig2`(style.css, `tag` 클래스).
  그린 그림은 `genomics.html#figs/<열쇠 머리말>` 에서 눈으로 본다(미리보기 창이 가려져 있으면 `chrome --headless=new --screenshot`).
- **화면 구조** — `###` 소절이 번호 달린 카드(`mdSections`) · 따라다니는 목차 칩(지금 소절 표시) + 스크롤 읽기 진도 바 · 「요점 · 그림만 보기」(소절 제목을 누르면 그 소절만 펼친다) ·
  문단 머리의 「무엇이 문제였나.」 「어떻게 …가.」 「숫자를 넣어 본다.」 「내 추측:」 은 꼬리표(`LEADS` · `LEAD_ASK`)로 바뀐다 — 글은 그 문구로 문단을 시작한다.
  지도 검색/필터/부 진도 바, 2단 `열쇠 낱말` 카드 + 통합 용어 사전(`#glossary` · 암기 가리기 모드), 시각자료 갤러리(`#figs` · 도해 확대 모달 · 3D 정면 초기화 · 출처 역링크), `[n]` 인용 미리보기 팝오버, `작은 실험` 코드 복사, `스스로 묻기` 집계/필터, 로컬 진도 JSON 백업/복원(`v76`).
- **필기** — 글 머리의 「✍ 이 글에 필기」 가 필기 엔진(`ink.js` 의 종류 `genomics`, 위 필기 절의 「곁 화면의 글」)을 연다. 종이는 `GENOMICS_APP.paper(box, id)` 가 그린다
  (화면과 같은 글 · 그림, 실험 · 모형 · 영상은 한 줄 안내, 「스스로 묻기」 · 스레드의 「내 차례」 는 쓸 빈 자리). 필기는 덩이 이름표(`data-bk` — 소절 제목 앞 24자)에 붙으므로
  **이미 있는 `###` 소절 제목을 바꾸지 않는다**. 연결 파일 `docs/genomics-ink.js`.
- 글만 고쳤으면 `sw.js` `VERSION` 은 그대로(`genomics.js` 는 자료 번들이라 새로 받는다). 화면 코드를 고쳤으면 `VERSION` 과 `?v=` 를 같이 올린다.

## 🌌 3D 지식 성좌 · 추론 마인드맵 (2026-12-11)
논문 · 정리본 · 기초 기전 · 유전체학 · 수학 카드를 한 3D 공간에 놓고, 무엇이 무엇과 **왜** 이어지는지를 근거와 함께 본다. 내비에서 유전체학 옆(`docs/constellation.html`).
- 번들 `python pipelines/export_constellation_web.py [--check]` → `docs/constellation.js`(`window.MEDKOS_CONSTELLATION = { generated, stats, lenses, layers, kinds, clusters, nodes, edges, maps, discoveries }`).
  본문 · 초록은 싣지 않는다(성좌 번들 상한 2.5 MB — 넘으면 `--check` 는 실패하고, 쓰는 경로(publish.py · 수집 워크플로)는 `[WARN]` 만 내고 계속 쓴다. 게시를 막지 않는 대신 경고가 뜨면 엣지 · discoveries 를 줄인다). publish.py `BUNDLES` 에서 `export_related_web.py` **바로 뒤**(정리본 ↔ 논문 표는 그 단계가 쓴 `docs/related.js` 를 읽는다 — 같은 규칙을 두 번 돌리면 50초).
  논문 스크랩 · 랜드마크 워크플로도 논문 번들 뒤에 related → constellation 을 다시 만든다.
- **층(layer)** 0 수학 · 추론 렌즈 → 1 기초의학 · 유전체 · 구조 → 2 임상 정리본 → 3 논문 → 4 논문 준비 · 추론 마인드맵. 좌표는 고정 씨앗 해시와 묶음 크기의 로그 가중치를 쓰는
  결정론 배치다(방향 = 주제 묶음, 반지름 = 층) — 같은 입력이면 같은 좌표.
- **사실 엣지와 가설 엣지를 섞지 않는다**(`kind: fact | hypothesis`). 사실 = 저장소에 적힌 관계(`related` · `roots` · 장 ↔ 스레드 · `genomics_links` · `deep` · 카드에 적힌 분야 → 렌즈)와
  논문 ↔ 논문 TF-IDF 코사인(표준 라이브러리만 · 임계 0.18 · 공유 핵심어 2개 이상 · 논문마다 위 4편 · `why` = 공유 핵심어 + 점수). 의미 판단은 하지 않는다.
  AI 기초 카드의 방법론 태그와 렌즈 대응표, 논문 준비 카드와 공유하는 명시적 방법론 태그, 정리본의 선택 필드 `math_lenses`도 사실 연결이다.
  가설 = 추론 마인드맵 카드가 세운 연결(출발점 · 렌즈 · 가설 가지), 제목의 렌즈 낱말 일치, 정량·생물물리 원리 표지(`principle`) — 화면에서 점선 + 「가설」.
  원리 표지는 논문 제목 또는 초록 내 같은 용어 2회 이상(렌즈당 40편까지), 정리본 제목·질환명·태그·요약에서 찾는다. 인과관계를 뜻하지 않는다.
- **추론 마인드맵 카드** `content/reasoning/rs-YYYY-NNNN.md`(`type: reasoning` · `kind: map`) — 계약은 `schemas/frontmatter.md`, 쓰는 법은 `/reasoning-map`.
  여섯 렌즈: `geometry` `algebra` `topology` `graph` `prob_info` `dynamics`. 저장소에 실제로 있는 id 만 근거로 쓰고(없는 id · 저장소에 없는 PMID 는 `--check` 오류),
  `confidence: medium`, Claude 차례는 질문 1~2개로 끝낸다.
- **화면** — 엔진 `constellation-3d.js`(라이브러리 없이 캔버스 2D: 끌기 회전 · 휠/핀치 확대 · 이동 · 깊이 안개 · 누르기 · 한 걸음/두 걸음 이웃 강조),
  앱 `constellation-app.js`: 🌌 지식 성좌 · 🪜 추상화 사다리(높이 = 층) · 🧭 추론 마인드맵(고른 노드나 자유 주제를 가운데, 여섯 렌즈가 축).
  🧲 원리·구조 거리(`mode=struct`)는 `constellation-layout.js`에서 현재 보이는 연결을 따라 여섯 렌즈 축 주변에 배치한다. 초기 화면은 연결 코어(극점 175 × 1.05)에 맞추고 고립 노드는 반경 260에 둔다. ‘간격’은 코어의 표시 좌표만 바꾼다.
  🩺 렌즈별 과목 분포와 🧬 중개 의학 수직 사슬은 현재 범위의 두 걸음 안에서 사실과 가설을 구분한다. 사슬에서 바구니로 보내는 경로는 사실만 쓴다.
  기본 `#scope=research`는 사실 연결과 연결된 논문만 보인다. 고립 논문은 별도 토글로, 원리 가설만 더하려면 `layer=principle`, 전체 가설과 추론 마인드맵은 `layer=expand`로 연다.
  `#scope=study`에서만 복습 기록을 읽고 임상·기초와 약점 단원에 직접 연결된 논문·구조 케이스를 보인다.
  딥링크 `constellation.html#node=<id>`(논문 카드의 「🌌 성좌에서 보기」). 색은 `style.css` 변수만(시험이 색 값을 막는다).
- **과목 간 학습 전달** — `concept_links.py`와 `constellation-research.js`는 임상 주제가 다른 두 정리본의 직접 `see_also`(2점), 공통 기초(각 `1/log2(2+받치는 단원 수)`), 공유 논문(편당 0.5점) 중 하나 이상이 있을 때만 경로를 만든다. 공통 명시 렌즈는 개당 0.25점, 구조 거리 보기에서는 `0.25/(1+거리/40)`을 더한다. `#node=<출발 ID>&transfer=<도착 ID>`로 연다.
  `python pipelines/concepts.py --audit [ID]`로 출처·미대조 표식·연결을 검사한다. `see_also`의 기존 과목 표기는 유지하고 자기 참조와 미등록 개념 ID는 막는다. `--suggest-links ID --top 5`의 TF-IDF 후보는 원문·교과서 대조 전까지 사실 연결이나 번들에 넣지 않는다.
- **연구 근거** — `constellation-research.js`는 연대기(발행 연도 미상은 전체에서만), 사실 연결 한두 걸음의 5층 집계, 유사 논문을 거쳐 의학 카드까지 가는 최단 경로를 계산한다.
  3D 아틀라스 병변을 여섯 번째 축으로 집계한다. 유전체·병변·연구 트랙의 용어와 구조 케이스의 유전자·변이 조합은 실제 출처와 함께 연결한다.
  **근거 피라미드**는 제목·초록의 설계 표지를 보여 준다. **교차 분야 브릿지**는 연도·설계 범위 안의 직접 연결, 공통 교량, 세 걸음 이내 최단 사실 경로를 찾는다.
  **임상 추론 랩**(`constellation-bayes.js`)은 교육용 가상 값과 조건부 독립 가정으로 두 단계 사후확률과 Pauker–Kassirer 임계치를 비교한다.
  심장–신장 축과 표적항암제 내성 마인드맵은 확장 층에서 연다. 논문·정리본의 관찰과 렌즈로 확장한 가설을 구분한다.
  논문 피드·구조화학·성좌에서 바구니를 공유한다. 논문 준비 트랙은 기존 메모를 보존하고 새 논문만 가져온다.
  `#basket=open`에서 연도순 비교표와 Vancouver·BibTeX를 복사한다. `paper_evidence.py`는 제목·초록의 설계 표지와 초록에 명시된 표본·통계만 발췌한다.
  **내용 정확도 규칙(2026-12-18 손봄, v108)** — ① 설계 표지는 **제목이 밝힌 설계가 먼저**고, 「지침」은 그 문서가 지침일 때만이다(초록이 guideline 을 언급만 하면 아니다. 제목에 지침 낱말과 코호트 · 무작위 표지가 같이 있으면 지침을 다룬 연구이므로 그 연구 설계를 따른다. 증례 보고 · 증례 모음은 등급을 매기지 않는다).
  ② 논문 브리지의 공통 중점은 **기록된 연결**만 센다 — 글자 유사도 엣지(`rel: "sim"`)는 뺀다. 화면 이름은 「기록된 브리지」다(두 결과가 서로를 뒷받침한다는 뜻이 아니다). 연구 공백은 초록 없는 카드 · 철회/정정 공지 · 지침끼리 쌍을 뺀다(`thin_papers`).
  ③ 상충 후보는 초록 **결론 구간**의 방향 낱말만 견주고, 지침 · 종설과 판만 다른 같은 문서는 뺀다.
  ④ 임의 가중치로 만든 수는 확률 · CI 로 적지 않는다(결합 위험 → 「합성 결합 지수」). 무차원 PK/PD 모형의 단위는 `INR 눈금` · `mcg/mL 눈금`이고 와파린 효과에는 지연이 있어야 한다. 실제 모형은 `schemas/pkpd_reference_models.md`(아직 미구현)를 따른다.
  ⑤ 이온채널 실험 구조는 UniProt 교차참조에서 덮는 범위 → 해상도 순으로 고른다(`fetch_structbio.pdb_rank`).
  지시서(`prompts/upgrade_*.md`)가 원인이던 항목은 그 지시서에 「정정(2026-12-18)」을 달았다 — 코드를 고치면 지시서도 같이 고친다.
  구조화학은 표적 비교표, Cα 접촉·Δ거리 지도와 3D 측정을 연결한다. 가상 치환은 측쇄 물성 차이만 보여 주며 병원성을 판정하지 않는다.
  `medkos_research_basket`에는 저장소 카드 id를 10개까지 담는다. 브리핑에는 담은 카드 사이의 사실 연결만 싣고, 논문 전송은 기존 `medkos_research.papers`와 연구 동기화를 쓴다.
- **주제 이름 하나로**(2026-12-12) — `TOPIC_CANON`(`Obstetrics and Gynecology` → `Obstetrics & Gynecology` · `General Surgery` → `Surgery` ·
  `Hematology` · `Oncology` → `Hematology-Oncology`)이 논문 · 정리본의 주제를 한 묶음으로 모은다. 구조화학 카드는 `math_lenses` → 렌즈,
  `concepts[]` → 정리본, 본문의 문서 id · 같은 표적 → 서로, 케이스의 표적 · 약 용어가 초록에 있는 논문(보수적 · 8편까지)으로 잇는다 — 모두 사실 엣지.
- **오답 · 복습 점등**(2026-12-12) — `constellation.html` 이 `learn-store.js` 를 받아 학습 기록을 **읽기만** 한다(`events()` 를 고치거나 제자리 정렬하지 않는다).
  `<cz-wrong-core>`(`constellation-app.js` — node 로 떼어 시험)가 `learn.js` 와 같은 규칙으로 목표별 `wrong` · `confWrong`(conf 3 으로 틀림) ·
  `due`(`medkos_review_steps`, 기본 1 · 7일) · `needsReview`(다음 날 이후 다른 문항으로 맞힌 기록이 없다)를 셈한다. 임상 단원은 후광 한 겹,
  확신한 오답은 두 겹(색은 `--bad` · `--warn` 만). `roots` 엣지를 타고 기초 기전에 「받치는 오답 단원 수」가 번진다(`wzRootHeat`).
  위 막대 「🔥 오답·복습 지도」= 약점 단원 + 한 걸음의 기초 뿌리 · 관련 논문 · 구조화학 카드만. 목표(`objective`)가 적힌 풀이만 센다 — 기록이 없으면 안내 배지.
- **마인드맵 렌즈 축 · 길 잇기**(2026-12-12) — 어떤 노드를 가운데 놓아도 한 걸음 · 두 걸음 안의 「렌즈에 닿은 노드」가 그 렌즈 축에 놓인다.
  자유 주제(`free:`)는 제목 · 태그 · 주제의 낱말이 겹치는 노드를 문맥 이웃(가설 점선 — 글자 일치일 뿐)으로 띄운다. 렌즈마다 물음 둘(`LENS_ASK`, 모두 열둘)이
  「이 물음으로 가지 추가」로 가지 입력칸에 들어간다. 「🔗 다른 노드와 길 잇기」= `<cz3d-core>` `shortestPath(adj, start, end, { factOnly, block })`(너비 우선 ·
  렌즈 꼭짓점은 기본으로 거치지 않는다) — 길 위의 점 · 선을 밝히고 걸음마다 `why` 를 적는다.
- **내 추론 가지** — 노드에 붙이는 한 줄 가설. `localStorage.medkos_constellation`(`{ br: { id: { n, l, t, at } }, del }`) → `tracks-sync.js` 의 `constellation` 영역이
  암호화해 맞춘다(늦게 적은 쪽 + 묘비, 교환 · 멱등). 「내 차례」에 쓰던 글은 기기에만(`medkos_constellation_draft`).
- 시험 `python pipelines/test_constellation.py`(고정 픽스처 — 실제 `content/` 를 훑지 않는다). 카드만 고쳤으면 `sw.js` `VERSION` 은 그대로, 화면 코드를 고쳤으면 `VERSION` 과 `?v=` 를 같이 올린다.

## 🧬 구조생물학 · 분자 3D 랩 (2026-12-11)
단백질 구조 예측(AlphaFold2 · 3 · RoseTTAFold · ESMFold · RFdiffusion)을 **기하 · 대수의 눈으로 배우고**, 받은 구조를 돌려 보고,
내가 Colab 에서 돌린 결과를 저장소에 쌓는다. 내비에서 유전체학 옆(`docs/structbio.html`).
- **지표는 손으로 적지 않는다.** pLDDT · PAE · pTM · 해상도 · 거리는 `pipelines/fetch_structbio.py`(AlphaFold DB + RCSB) ·
  `pipelines/ingest_structbio_run.py`(내 실행) 가 받은 파일에서 셈해 캐시 `docs/assets/structbio/<열쇠>.json` 에 넣고,
  카드에 적힌 값은 `export_structbio_web.py --check` 가 **캐시와 대조**한다. 어긋나면 오류 — 카드를 고치는 쪽이다.
- 받아 오기 `python pipelines/fetch_structbio.py [--only <열쇠>] [--fixture <폴더>] [--dry-run] [--strict]`.
  실패한 표적은 `::warning::` 만 남기고 **기존 캐시를 그대로 둔다**(빈 파일로 덮지 않는다). 전부 실패하면 `exit 1`.
  표적 등록부는 `content/structbio/targets.yaml` — 늘릴 때는 UniProt · PDB · 부위만 적으면 된다(`sites` 의 잔기 글자는 UniProt 서열 기준).
- 번들 `python pipelines/export_structbio_web.py [--check]` → `docs/structbio.js`(`window.MEDKOS_STRUCTBIO = { generated, stats, modules, cases, runs, targets, assets, lenses }`).
  좌표 · pLDDT · PAE 는 번들에 넣지 않고 **구조를 열 때만** 캐시에서 받는다(화면이 무거워지지 않게). publish.py `BUNDLES` 에서 성좌 **바로 앞**.
- **3D 스튜디오**는 Cα 거리와 리간드 원자 반경 6.5 Å 안의 Cα를 표시한다. 실전 탭의 UniProt/PDB 조회는 결과를 메모리에만 두고 등록용 `targets.yaml` 조각을 제공한다.
- EGFR·HBB 케이스는 예측과 실험 구조의 공통 Cα를 비교하고 PCSK9은 예측 좌표와 구간별 PAE만 읽는다. `genomics_links`로 관련 장과 열린 문제를 연다.
  `--check`가 유전체학 id와 `RCSB PDB <번호>`로 시작하는 번호 매긴 대표 문헌의 PMID·DOI를 각각 저장소와 캐시에 대조한다.
- **6단계 학습 모듈** `content/structbio/modules/sb-mod-NN.md`(1 기하 · 2 공진화 · 3 대칭 · 4 모델 · 5 판독 · 6 임상) ·
  **임상 케이스** `cases/sb-case-NN.md`(실제 내성 변이를 실험 구조로) · **실행 로그** `runs/sb-run-YYYY-NNNN.md`(스크립트가 만든다).
  `status: outline | full` — `full` 은 「스스로 묻기」 질문 3개 이상 + 문헌 2편 이상. 뼈대라고 표시된 것이 거짓 완성보다 낫다. 쓰는 법은 `/structbio`.
- **화면** — 엔진 `structbio-3d.js`(라이브러리 없이 캔버스 2D: Cα 백본 스플라인 · 끌기 회전 · 휠/핀치 · 잔기 누르기 · 깊이 안개,
  색 네 가지 pLDDT 4단계 · 2차 구조 · 소수성(Kyte-Doolittle, PMID 7108955) · 부위·변이),
  앱 `structbio-app.js`: 📚 학습 · 케이스 · 🛠 실전 워크벤치(서열 → 길이 · 분자량 · 순전하 · 소수성 → 도구 추천 → Colab) · 🗂 내 실행.
  본문의 `::view <열쇠>` 는 3D 단추, `::lab rama|se3|pae|bench|tri|diff` 는 만지는 위젯(Ramachandran · SE(3) 불변량 · PAE · 워크벤치 ·
  간접 상관과 삼각 부등식 · 확산 잡음 제거).
- **겹쳐 보기**(2026-12-12) — `::compare <기준> <비교>` 또는 구조 옆의 ⧉ 단추. `<sb3d-core>` 의 `matchResidues`(번호가 같은 잔기만 짝) →
  `kabschAlign`(Horn 1987 사원수 해 — 4×4 대칭 행렬의 가장 큰 고유벡터 · Jacobi · 늘 순수 회전이라 거울상으로 맞추지 않는다)로 비교 구조를 기준에 얹는다.
  RMSD · 잔기별 Cα 편차 · Top 5 는 **화면이 캐시 좌표에서 그 자리에서 셈한다**(카드에 인용할 때는 같은 캐시로 계산해 대조한다). 편차 색 4단계 `--sb-diff-0…3`(< 1 · 1–2.5 · 2.5–5 · > 5 Å).
  `export_structbio_web.py --check` 는 쌍이 겹칠 수 있는지만 본다(두 캐시 · 같은 표적 · 번호가 같은 잔기 3개 이상).
  필기는 `structbio-ink.js` 가 `docs/ink.js` 엔진에 붙인다(`data-ink-host="structbio"` · 서버 `functions/api/ink.js` 의 `EXAMS` · `DOC_ID_RE`).
- **진도 · 북매 · 메모** `localStorage.medkos_structbio` → `tracks-sync.js` 의 `structbio` 영역이 암호화해 맞춘다(읽음 · 북매는 늦은 날짜로 합치고 켠 것만 번진다, 메모는 늦게 적은 쪽).
- Colab 노트북 `notebooks/structbio_colabfold.ipynb`(서열 → 구조 → 들이기) · `structbio_rfdiffusion_intro.ipynb`(설계 입문).
  **공개 단백질만** MMseqs2 공개 서버에 올린다(MSA 를 남의 서버에서 받는다).
- 주간 `.github/workflows/structbio-sync.yml`(수 21:00 UTC / 목 06:00 KST) — 받기 → `--check` → 번들 → 성좌 → main 커밋. `pages.yml` 이 이어 받아 배포한다.
- 3D 칸은 리본 그림이다(2026-12-12): 나선 = 감긴 띠 · 가닥 = 화살표 · 고리 = 가는 관. 띠의 방향은 Cα 만으로 잡는다(`structbio-3d.js` `<sb3d-core>` 의 `ribbon` — 캐시에 카보닐 산소가 없다). 명암 · 안개 색도 `--sb-shade` · `--sb-light` · `--surface` 를 `color-mix` 로 섞어 읽는다(색 값을 적지 않는다). pLDDT 50 미만은 가늘고 옅게, 「풀린 구간 숨기기」 단추(`setLow`)로 뺄 수 있다. z-버퍼가 없어 띠끼리 꿰뚫는 자리는 앞뒤가 어긋날 수 있다 — 고치려면 WebGL 로 가야 한다.
- 시험 `python pipelines/test_structbio.py`(고정 픽스처 — 실제 `content/` 를 훑지 않는다). 화면 코드를 고쳤으면 `sw.js` `VERSION` 과 모든 HTML 의 `?v=` 를 같이 올린다.

## ECG 실험은 여기가 아니다 — `ecg-lab` repo (2026-08-17 분리)
논문을 목표로 하는 ECG 부정맥 실험(`mit-bih/`·`experiments/specs/EXP-*`·`research/`·
quest 노트북)은 **`ehdbddl06001-ui/ecg-lab`** 로 떼어냈다. 여기는 **공부**, 거기는 **연구**다.
- **이 repo에서 실험 코드를 만들지 않는다.** 반대로 거기서 `content/` 카드를 만들지 않는다.
  한 과제는 한 repo 안에서 끝낸다 — 두 repo를 함께 건드리는 PR을 열지 않는다.
- AI 학습 트랙은 **여기 남는다**: `content/ailab/`(주차 카드·`kind: log`·`kind: quest`
  로드맵·mentor 노트), `notebooks/week*`·`ailab_*`, `/gen-ailab` `/ai-weekly`
  `/deepen-week` `/gen-quest` `/ai-mentor` `/ai-debug`, 그리고 실행 로그 루프 전체.
- 다리는 **퀘스트 카드**다. `kind: quest` 카드는 "한 주차로 못 끝낼 열린 문제"를 큐잉하고,
  그 문제를 실제로 파는 실험은 ecg-lab 의 `experiments/specs/EXP-*` 가 맡는다.
  퀘스트 카드에서 대응 실험을 가리킬 땐 **URL로** 건다(상대경로는 여기서 깨진다).
- Codex 와의 협업 규칙(`AGENTS.md`·`docs/AI_COLLABORATION.md`·과제 프롬프트 템플릿)은
  ecg-lab 으로 옮겼다. 실험 과제를 받았다면 그 repo 를 열고 거기 규칙을 따른다.
- Drive `MyDrive/MedKOS/ecg-model/` 은 **이름 그대로 둔다** — 옛 노트북이 그 경로에
  의존한다. 정리 목적의 이동 금지, migration spec 승인 후에만.
