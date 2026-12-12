---
name: structbio
description: 「🧬 구조화학 · 분자 3D 랩」의 학습 모듈(sb-mod) · 임상 케이스(sb-case) · 실행 로그(sb-run)를 쓰고 잇는다 — 단백질 구조 예측(AlphaFold · RoseTTAFold · ESMFold · RFdiffusion)을 기하 · 대수의 눈으로 풀어 쓰고, 지표는 받은 파일에서 셈한 것만 적는다. 사용자가 앱에서 복사해 온 「[MedKOS 구조생물학 · …]」 글, "구조화학", "AlphaFold 모듈", "pLDDT 판독", "구조 케이스" 요청, 주간 루틴(prompts/routine_structbio.md)에서 쓴다.
---

# 구조화학 — 구조 예측을 수학으로 읽고, 숫자는 파일에서 받아 적는다

`docs/structbio.html` 은 세 가지를 한자리에 둔다: ① 6단계 학습 모듈 ② 실제 약물 내성 변이를 실험 구조로 보는 임상 케이스
③ 내가 Colab 에서 돌린 예측의 실행 로그. 3D 뷰어는 라이브러리 없이 캔버스 2D 로 그린다(`structbio-3d.js`).

- 원본: `content/structbio/modules/sb-mod-NN.md` · `content/structbio/cases/sb-case-NN.md` · `content/structbio/runs/sb-run-YYYY-NNNN.md`
- 표적 등록부: `content/structbio/targets.yaml`(UniProt · PDB · 부위). 구조 캐시: `docs/assets/structbio/*.json`(파일마다 40 KB 미만)
- 계약 · 검사: `python pipelines/export_structbio_web.py --check` → `docs/structbio.js`. 시험: `python pipelines/test_structbio.py`
- 받아 오기: `python pipelines/fetch_structbio.py`(AlphaFold DB + RCSB) · 들이기: `python pipelines/ingest_structbio_run.py`

## 절대 규칙 — 숫자를 손으로 적지 않는다

1. **pLDDT · PAE · pTM · ipTM · 해상도 · 잔기 수 · 거리(Å)** 는 **캐시 파일에서 셈한 값만** 적는다.
   카드에 적은 지표는 `--check` 가 캐시와 대조한다 — 어긋나면 오류다. 기억 · 짐작 · 논문에서 본 비슷한 값으로 채우지 않는다.
   잔기까지의 거리를 쓰려면 캐시의 좌표로 셈한다(Cα 기준임을 밝힌다 — 곁사슬 접촉은 이 값으로 말하지 않는다).
2. **PDB · UniProt 번호를 지어내지 않는다.** 쓰려는 id 는 `fetch_structbio.py` 로 실제로 받아 본 것만(받히지 않으면 없는 것이다).
   케이스의 `pdb_ids` 는 등록부에 있는 그 표적의 것 중에서만 고른다.
3. **문헌은 도구로 확인한 것만.** PMID · DOI · 저자 · 연도 · 제목을 PubMed 도구로 확인하고, 확인한 것만 「문헌」 절에 번호로 적는다.
   루틴 컨테이너는 PubMed 를 막는다 — 그때는 문헌을 늘리지 않고 저장소에 이미 있는 논문 카드만 가리킨다.
4. `confidence` 는 `low` 또는 `medium`. `high` · `review_status: reviewed` 는 찍지 않는다.
   예측 구조로 말하는 모든 것은 **가설**이다. 「AlphaFold 가 이렇게 접었다」와 「이렇게 접힌다」를 구별해 쓴다.
5. 변이 영향 · 약효 · 치료 선택을 구조만으로 단정하지 않는다. 구조는 기전의 그림이고, 임상 판단의 근거는 임상 연구다.

## 학습 모듈(sb-mod) 쓰기

6단계는 정해져 있다: 1 기하 · 2 공진화 · 3 대칭 · 4 모델 · 5 판독 · 6 임상.

- frontmatter: `id` · `type: structbio` · `kind: module` · `stage`(1~6) · `stage_name` · `topic` · `subtopic` · `status`(`outline`|`full`) ·
  `lenses`(지식 성좌와 같은 이름: `geometry` `algebra` `topology` `graph` `prob_info` `dynamics`) · `minutes` · `date` · `updated` · `confidence` · `source` · `tags`.
  구조를 띄우려면 `views`(캐시 열쇠), 정리본을 잇는다면 `concepts`(실제로 있는 `cn.…` 만).
- 본문 절(이 이름 · 이 순서): `## 한눈에` · `## 수학·기하 직관` · `## 아키텍처·원리` · `## 판독·검증 체크` · `## 의학·약리학 연결` · `## 스스로 묻기` · `## 문헌`
- `status: full` 이면 「스스로 묻기」에 질문 **3개 이상**(`### 질문 N` + `**답**:` — 화면에서 접힌다)과 문헌 **2편 이상**.
  `outline` 은 물음만 적어 두고 비워 두어도 된다 — 뼈대라고 표시된 것이 거짓 완성보다 낫다.
- 본문에 쓸 수 있는 세 줄: `::view <캐시 열쇠>`(3D 로 보기 단추) · `::lab rama|se3|pae|bench|tri|diff`(만지는 위젯) ·
  `::compare <기준 열쇠> <비교 열쇠>`(두 구조 겹쳐 보기 — 같은 표적 · 번호가 같은 잔기 3개 이상이어야 `--check` 를 통과한다).
  - `::lab tri`(2단계) — 세 잔기의 간접 상관 vs 직접 결합 · 삼각 부등식이 distogram 에서 지우는 거리 구간.
  - `::lab diff`(4단계) — 잡음 수준 t 를 1 → 0 으로 걷어 내는 확산 · 시드마다 달라지는 앙상블.
  - 겹쳐 보기의 RMSD · 잔기별 편차는 **화면이 캐시 좌표에서 그 자리에서 셈한다**(Kabsch–Horn 정렬). 본문에 수치를 옮겨 적을 때는
    화면에 나온 값과 같아야 하고, 확인하지 못했으면 수치 없이 「겹쳐 보면 어디가 벌어지는가」만 적는다.
- 글은 짧은 문단 · 목록 · 표로. 수식은 한 줄로 풀어 쓰고(`(GTᵢ)⁻¹(Gxⱼ) = Tᵢ⁻¹xⱼ` 처럼) 무엇이 왜 그렇게 되는지 한국어로 잇는다.
  사용자는 **본과 2학년**이다 — 병동 경험을 전제하는 질문 · 설명은 하지 않는다. 병리 용어 · 약 성분명은 English(한글)로 절마다 첫 등장 때 병기한다.

## 임상 케이스(sb-case) 쓰기

- frontmatter: 모듈과 같은 공통 칸 + `kind: case` · `target_key`(등록부의 열쇠) · `gene` · `uniprot` · `mutations` · `drugs` · `pdb_ids` · `views`.
- 본문 절: `## 임상·약리 맥락` · `## 구조적 기전` · `## 변이·결합 포켓 해석` · `## AlphaFold·실험 구조 한계` · `## 문헌`
- 「구조적 기전」 과 「변이·결합 포켓 해석」 에는 **캐시로 셈한 표**를 넣는다(어느 구조의 어느 잔기에서 리간드까지 몇 Å).
  변이 구조는 그 자리의 글자가 등록부(UniProt)와 다를 수 있다 — 캐시의 `diffs` 에 적힌 차이만 정상이다(예: `T315I`).
- 「AlphaFold·실험 구조 한계」는 빼지 않는다: 예측 모델엔 리간드 · 이온 · 복합체가 없고, 실험 구조엔 결정화 조건 · 분해능 · 빠진 잔기가 있다.

## 실행 로그(sb-run) — 내가 직접 쓰지 않는다

예측을 돌린 뒤 **스크립트가** 카드와 캐시를 만든다:

```
python pipelines/ingest_structbio_run.py --tool colabfold --target "무엇을 왜" \
  --structure <받은>.pdb --scores <점수>.json [--pae <pae>.json] [--note "내가 본 것"]
python pipelines/export_structbio_web.py --check
```

Claude 가 할 일은 그 뒤다: 카드의 `## 구조 관찰` · `## 스레드` 에 **캐시의 값을 근거로** 읽은 것을 적는다(낮은 pLDDT 구간이 어디고 무엇을 뜻하는지).
`## 실행 설정` · `## 실측 지표` 는 스크립트가 적은 것이니 고치지 않는다. RFdiffusion 결과엔 pLDDT 가 없다(뼈대의 B-factor 칸은 pLDDT 가 아니다).

## 사용자가 앱에서 복사해 온 글

머리말이 `[MedKOS 구조생물학 · <id> · <제목>]` 이다. 그 글에는 지금 보고 있던 구조 · 부위 · PAE 로 고른 두 구간 · 사용자의 메모가 함께 온다.

- `<id>` 가 있는 카드면 그 카드를 고친다(모듈 · 케이스는 해당 절, 실행 로그는 `## 스레드` 에 `### Claude · YYYY-MM-DD` 차례).
  사용자의 글은 **고치지 않고 그대로** 두고 그 아래에 답한다.
- 머리말이 전하는 지표만 쓴다. 더 필요하면 캐시 파일을 읽어 셈한다 — 되묻기보다 저장소를 먼저 읽는다.
- 구조로 답할 수 없는 물음(예후 · 치료 선택)이면 그렇게 말하고, 어디를 봐야 하는지(정리본 · 논문 카드)를 가리킨다.

## 새 표적을 늘릴 때

1. `content/structbio/targets.yaml` 에 `uniprot` · `pdb_ids` · `structures`(사슬 · 리간드 · 이름표) · `sites` · `concepts` 를 적는다.
   `sites` 의 잔기 글자는 **UniProt 서열의 글자**다 — 번호가 틀리면 `--check` 가 잡는다.
2. `python pipelines/fetch_structbio.py --only <열쇠>` 로 받아 본다. 실패하면 **기존 캐시를 덮지 않고** 경고만 남는다.
3. `--check` → 번들 → `python pipelines/export_constellation_web.py`(지식 성좌에 노드가 생긴다) → `publish.py`.
   화면 코드를 고쳤으면 `docs/sw.js` `VERSION` 과 모든 HTML 의 `?v=` 를 **같이** 올린다.

## 검증 순서(카드만 고쳤어도)

```
python pipelines/indexer.py --check
python pipelines/export_structbio_web.py --check
python pipelines/export_constellation_web.py --check
python pipelines/test_structbio.py
```
