---
name: reasoning-map
description: 「🌌 지식 성좌」의 추론 마인드맵 카드(type reasoning)를 쓰고 잇는다 — 한 주제를 여섯 수학 렌즈(기하학 · 대수학 · 위상수학 · 그래프·네트워크 · 확률·정보이론 · 동역학·제어)로 넓히고, 저장소 근거와 검증 안 된 추측을 나눠 적는다. 사용자가 앱에서 복사해 온 「[MedKOS 추론 마인드맵 · …]」 글, "추론 마인드맵", "성좌 카드", "렌즈로 넓혀 줘" 요청, 주간 루틴(prompts/routine_reasoning.md)에서 쓴다.
---

# 추론 마인드맵 — 여섯 렌즈로 넓히기

지식 성좌(`docs/constellation.html`)는 논문 · 정리본 · 기초 기전 · 유전체학 · 수학 카드를 한 공간에 놓는다. 추론 마인드맵 카드는 그 위에
**한 주제를 수학의 눈으로 다시 읽은 기록**이다. 요약이 아니다. 무엇이 저장소에 적힌 사실이고 무엇이 아직 추측인지가 늘 갈려 보여야 한다.

- 원본: `content/reasoning/rs-YYYY-NNNN.md`(`type: reasoning`, `kind: map`). id 는 `python -c "import sys; sys.path.insert(0,'pipelines'); import state; print(state.next_id('reasoning'))"`.
- 계약: `schemas/frontmatter.md` 「추론 마인드맵 (reasoning)」. 검사 · 번들: `python pipelines/export_constellation_web.py [--check]` → `docs/constellation.js`.
- 화면: `docs/constellation.html`(`constellation-app.js` · `constellation-3d.js` · `constellation.css`). 본보기 카드: `rs-2026-0001`(부정맥) · `rs-2026-0002`(항균제 내성).

## 지켜야 할 것

1. **저장소에 있는 것만 근거로 쓴다.** `seed_ids` · 본문에 적는 문서 id 는 실제로 있는 것(논문 `paper-…` · 정리본 `cn.…` · `genomics-…` ·
   `ailab-basics-…` · `paper-prep-…` · 구조생물학 `sb-…`). 쓰기 전에 그 카드를 열어 **그 문서가 실제로 말하는 것**을 확인한다.
   새 PMID · DOI · arXiv 번호 · 수치를 지어내지 않는다(본문의 `PMID …` 는 저장소 논문 카드에 있는 번호가 아니면 `--check` 가 막는다).
2. **사실과 가설을 섞지 않는다.** 저장소가 말하는 것은 「논문·개념 연결 근거」에, 내가 넓혀 본 생각은 렌즈 소절 안에서도 「넓혀 본 생각(가설)」로 표시하고,
   검증할 만한 추측은 「검증 안 된 추측(가설 가지)」에 `- **[렌즈 이름]** …` 한 줄로 적는다. 화면에서 점선 + 「가설」로 나온다.
3. `confidence: medium`. `high` · `review_status: reviewed` 는 찍지 않는다.
4. 렌즈는 **맞는 것만 2~4개**. 여섯을 다 채우려고 억지로 늘리지 않는다. 렌즈 소절 제목은 정해진 이름 그대로:
   `### 기하학` · `### 대수학` · `### 위상수학` · `### 그래프·네트워크` · `### 확률·정보이론` · `### 동역학·제어`(frontmatter `lenses` 와 같아야 한다).
5. 글은 짧은 문단과 목록으로. 문서 id 는 백틱으로 감싼다(화면에서 그 노드로 가는 단추가 된다).

## 카드 쓰기(새 주제)

1. 출발점 2~4개를 고른다(`seed_ids`). 같은 주제의 정리본 · 논문 · 수학 카드를 `grep` 으로 찾고 읽는다.
2. frontmatter: `id` · `type: reasoning` · `kind: map` · `topic`(의학 대주제) · `subtopic`(제목) · `seed_ids` · `lenses` · `status: exploring` ·
   `date` · `updated` · `confidence: medium` · `source`(무엇을 근거로 했는지 한 줄) · `tags`.
3. 본문 절(이 이름 · 이 순서):
   - `## 중심 물음` — 한 문단. 답이 정해지지 않은 물음으로.
   - `## 6대 렌즈 확장` — 렌즈마다 ① 저장소의 어떤 문장에서 출발했는가(id) ② 그 렌즈의 말로 옮기면 무엇인가 ③ 넓혀 본 생각.
   - `## 논문·개념 연결 근거` — 문서 id 마다 한 줄. 그 문서가 말하는 사실만(대상 수 · 결과는 카드의 초록에 있는 대로).
   - `## 검증 안 된 추측(가설 가지)` — 2~4줄. 무엇을 재면 틀렸다고 할 수 있는지가 보이게.
   - `## 스레드` — `### Claude · YYYY-MM-DD` 차례 하나. 세 렌즈가 어디서 갈라졌는지 두세 문장 + **사용자가 답할 질문 1~2개**로 끝낸다.
     사용자는 본과 2학년이다 — 병동 경험을 전제하는 질문은 하지 않는다.
4. `python pipelines/indexer.py --check` · `python pipelines/export_constellation_web.py --check` 가 오류 0 이어야 한다.

## 사용자가 앱에서 복사해 온 글

머리말이 `[MedKOS 추론 마인드맵 · <id> · <제목>]` 이다.

- `<id>` 가 `rs-…` 이면 그 카드의 스레드를 잇는다: 사용자의 글(`### 나 · 날짜` 아래)을 **고치지 않고 그대로** `## 스레드` 끝에 붙이고,
  `### Claude · 날짜` 차례를 쓴다 — 사용자의 글에 먼저 답하고(맞은 곳 · 갈리는 곳), 새 근거가 생겼으면 렌즈 소절 · 근거 · 가설 가지를 고친 뒤 질문 1~2개로 끝낸다.
  가설이 저장소 근거로 확인됐으면 「근거」로 옮기고, 한 번 묶였으면 `status: synthesized`. frontmatter `updated`.
- 그 밖의 id(논문 · 정리본 …)이면 그 노드를 `seed_ids` 에 넣은 새 카드를 쓴다. 글에 실린 「내 추론 가지」는 사용자의 추측이다 —
  「검증 안 된 추측」에 옮기되 사용자가 적은 문장을 바꾸지 않는다.
- 같은 주제의 카드가 이미 있으면 새로 만들지 않고 그 카드의 스레드에 잇는다.

## 게시

콘텐츠만 고쳤으면 `python pipelines/publish.py -m "추론 마인드맵 <날짜>: <주제>"`(콘텐츠 레인 → `main`, 번들은 publish.py 가 다시 만든다).
화면 · 스크립트를 고쳤으면 코드 레인이다(`--branch claude/…` + PR, `sw.js` `VERSION` 과 모든 `?v=` 를 같이 올린다).
