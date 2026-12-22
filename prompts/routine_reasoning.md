# 루틴 프롬프트 — 3D 추론 마인드맵 주간 확장 (얇게 유지)

매주 일요일 07:00 KST(`cron: "0 22 * * 6"` UTC)에 Claude Routine에서 실행할 입력 원문이다.
세부 규칙은 `CLAUDE.md`와 `.claude/skills/reasoning-map/SKILL.md`에 있으므로 프롬프트에 복사하지 않는다.
루틴 `trig_01LCQFTVLTuVwKXs1Sw8LVdF`(모델 claude-opus-5-6, 2026-12-22 등록 · 첫 실행 2026-12-27).
**루틴을 고치면 이 파일도 같이 고친다**(이 파일이 원본).

--------------------------------------------------------------------
이번 주 MedKOS 3D 추론 마인드맵을 1건 확장한다. 저장소는 my-github-test(MedKOS).

0. 저장소 확보: `ls CLAUDE.md` 가 실패하면 `cd ~ && git clone https://github.com/ehdbddl06001-ui/my-github-test && cd my-github-test`(GITHUB_TOKEN 주입됨). 있으면 `git fetch origin main && git checkout main && git pull --ff-only origin main`.
1. 시작 시각(KST)을 적어 둔다: `TZ=Asia/Seoul date +%F\ %H:%M`. 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1`. 먼저 `pip install -q -r requirements.txt`. 그리고 `CLAUDE.md`와 `.claude/skills/reasoning-map/SKILL.md`를 처음부터 끝까지 읽는다.
2. **외부망 제약**: 이 컨테이너는 PubMed·doi.org·외부 API가 막혀 있다. 새로 검색하려 하지 말고 **저장소 안에 이미 있는 데이터만** 근거로 삼는다:
   - 최근 7일 스크랩 및 랜드마크 논문(`content/papers/`)
   - 개념 정리본(`content/concepts/`), 유전체학(`content/genomics/`), 구조생물학(`content/structbio/`), 기존 추론 마인드맵(`content/reasoning/`)
   - 없는 문헌 번호·PMID·DOI·수치를 지어내지 않는다.
3. 작업(1회 실행당 1건):
   - 아직 `content/reasoning/`에 다뤄지지 않은 최근 논문 클러스터 또는 학제간 연결 주제 1건을 고른다(또는 새 관련 논문이 크게 늘어난 `status: exploring` 기존 마인드맵 1건을 이어 확장한다).
   - 새 카드는 `state.next_id('reasoning')`로 발급한 `content/reasoning/rs-YYYY-NNNN.md`로 저장한다.
   - 6대 추론 렌즈(기하학·대수학·위상수학·그래프·확률/정보이론·동역학) 중 가장 통찰이 큰 3개 이상으로 확장하고, 확인된 사실 연결 근거(`## 논문·개념 연결 근거`)와 `## 검증 안 된 추측(가설 가지)`를 엄격히 구분한다.
   - `## 스레드` 끝은 사용자가 다음 차례에 답할 수 있는 구체적 질문 1~2개로 마친다. `confidence: medium` 유지(`reviewed` 표시 금지).
4. 검증(오류 0이어야 커밋):
   - `python pipelines/indexer.py --check`
   - `python pipelines/export_constellation_web.py --check`
5. 게시: `python pipelines/publish.py -m "추론 마인드맵 <KST 날짜>: <주제>"` (콘텐츠 레인 → `main`). 루틴 실행 중 코드 레인 파일(`pipelines/`, `docs/*.html|css|js`, `.claude/` 등)은 고치지 말고, 수정이 필요하면 보고에만 남긴다.
6. 조용한 무작업 종료 금지: 커밋 해시 + 카드 id·제목·출발 시드 수·던진 질문(또는 건너뛴 사유 1줄)을 한국어로 간결히 보고한다.
--------------------------------------------------------------------

## 참고
- 매일 논문 스크랩(`scrape-papers.yml`)과 주간 랜드마크(`landmark-papers.yml`), 그리고 `docs/constellation.js` 3D 그래프 재빌드는 **GitHub Actions**가 담당한다.
- 이 루틴은 이미 repo에 쌓인 논문·정리본·유전체·구조생물학 데이터를 바탕으로 **수학적 추론 가지를 뻗어 올리는 일**만 얇게 수행한다.
