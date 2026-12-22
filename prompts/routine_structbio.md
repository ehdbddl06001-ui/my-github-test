# 루틴 프롬프트 — 구조생물학 모듈 · 케이스 주간 보강 (얇게 유지)

매주 토요일 07:00 KST(`cron: "0 22 * * 5"` UTC)에 Claude Routine에서 실행할 입력 원문이다.
GitHub Actions `structbio-sync.yml`(매주 목요일 06:00 KST)이 PDB·AlphaFold DB 캐시를 갱신한 뒤 실행되도록 배치한다.
세부 규칙은 `CLAUDE.md`와 `.claude/skills/structbio/SKILL.md`에 있으므로 프롬프트에 복사하지 않는다.
루틴 `trig_01VxmnxpR92rrJJV1uUWzt8u`(모델 claude-opus-5-6, 2026-12-22 등록 · 첫 실행 2026-12-26). 남은 표적이 떨어지면 `content/structbio/targets.yaml` 에 더해야 이어진다.
**루틴을 고치면 이 파일도 같이 고친다**(이 파일이 원본).

--------------------------------------------------------------------
이번 주 MedKOS 구조생물학 학습 자료를 1건 보강한다. 저장소는 my-github-test(MedKOS).

0. 저장소 확보: `ls CLAUDE.md` 가 실패하면 `cd ~ && git clone https://github.com/ehdbddl06001-ui/my-github-test && cd my-github-test`(GITHUB_TOKEN 주입됨). 있으면 `git fetch origin main && git checkout main && git pull --ff-only origin main`.
1. 시작 시각(KST)을 적어 둔다: `TZ=Asia/Seoul date +%F\ %H:%M`. 항상 `PYTHONIOENCODING=utf-8 PYTHONUTF8=1`. 먼저 `pip install -q -r requirements.txt`. 그리고 `CLAUDE.md`와 `.claude/skills/structbio/SKILL.md`를 처음부터 끝까지 읽는다.
2. **외부망 제약**: 이 컨테이너는 AlphaFold DB·RCSB PDB·PubMed·doi.org 접속이 막혀 있다. 외부 요청을 시도하지 말고 **저장소 안에 이미 있는 데이터만** 사용한다:
   - `content/structbio/targets.yaml` 및 Actions가 미리 캐시한 `docs/assets/structbio/*.json`
   - 이미 스크랩된 `content/papers/` (`Structural Biology` 토픽 등) 및 `content/concepts/`
   - pLDDT·PAE·pTM·PDB ID·PMID/DOI 수치를 기억이나 추정으로 지어내지 않는다.
3. 우선순위 큐(1회 실행당 1건만 수행):
   1) `content/structbio/modules/` 중 아직 `status: outline`인 학습 모듈(`sb-mod-0N.md`) 1개를 `status: full`로 완성한다.
   2) 모든 모듈이 `full`이면, `targets.yaml`에 등록되고 `docs/assets/structbio/<key>.json` 캐시가 이미 존재하지만 아직 케이스 카드(`content/structbio/cases/`)가 없는 표적 1건의 `kind: case` 카드를 작성한다.
   3) 위 둘이 모두 비어 있으면, 최근 스크랩된 `Structural Biology` 논문과 기존 케이스·모듈 연결을 보강하거나 활성화된 실행 로그(`kind: run`) 스레드에 `### Claude · YYYY-MM-DD` 차례 1건을 잇는다.
4. 검증(오류 0이어야 커밋):
   - `python pipelines/indexer.py --check`
   - `python pipelines/export_structbio_web.py --check`
   - `python pipelines/export_constellation_web.py --check`
5. 게시: `python pipelines/publish.py -m "구조생물학 <KST 날짜>: <대상>"` (콘텐츠 레인 → `main`). 루틴 실행 중 코드 레인 파일(`pipelines/`, `docs/*.html|css|js`, `.claude/` 등)은 건드리지 말고, 수정이 필요하면 보고에만 남긴다.
6. 조용한 무작업 종료 금지: 커밋 해시 + 생성/갱신한 카드 id·제목·남은 큐 건수(또는 건너뛴 사유 1줄)를 한국어로 간결히 보고한다.
--------------------------------------------------------------------

## 참고
- **역할 분리(Actions → Routine)**: 외부 API(RCSB PDB · AlphaFold DB) 구조 데이터 동기화는 매주 목요일 06:00 KST GitHub Actions(`structbio-sync.yml`)가 결정론적으로 수행하고, 토요일 07:00 KST Claude Routine은 repo에 들어온 캐시 JSON·논문만 읽어 학습 모듈과 임상 구조 케이스를 보강한다.
- 사용자가 ColabFold/RFdiffusion에서 돌린 실측 결과(`kind: run`)는 `pipelines/ingest_structbio_run.py`로만 생성한다.
