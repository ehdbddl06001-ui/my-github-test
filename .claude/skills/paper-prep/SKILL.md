---
name: paper-prep
description: MedKOS `[도전! 논문 준비]`(research.html · content/ailab/paper-prep/*.md) 트랙의 연구 대화 스레드 · 확정/쟁점 보드 · 이번 주 15분 미션 · 마일스톤을 업데이트한다. 앱에서 복사한 `[MedKOS 도전! 논문 준비 · …]` 프롬프트나 "논문 트랙 스레드 이어 줘", "paper-prep 업데이트" 요청에 사용.
---

# 도전! 논문 준비(`/paper-prep`) — 나 ↔ Claude 연구 조율 스킬

본과 3학년 동안 MedKOS 안에서 **내 생각**과 **Claude의 방법론적 고민**을 흩어지지 않게 쌓아 실제 SCI/SCIE 논문 투고까지 끌고 가는 규칙입니다.

- **원본 파일**: `content/ailab/paper-prep/paper-prep-0N.md` (`type: ailab`, `kind: paper-prep`, `track: 1..4`)
- **검증 · 내보내기**: `python pipelines/export_research_web.py --check` → `python pipelines/export_research_web.py` → `docs/research.js`
- **화면**: `docs/research.html` (`research-app.js`, `research.css`)

## 저장소 경계 (반드시 지킬 것 — `AGENTS.md`)
- **트랙 1 (`repo_target: ecg-lab`)**: 실제 ECG 학습 코드, 데이터 분할, 실험 결과 수치(`result.json`)는 **`ehdbddl06001-ui/ecg-lab`** 저장소에만 둡니다. MedKOS `paper-prep-01.md`에는 가설, 마일스톤, 결정/쟁점, 문헌, `### 나` ↔ `### Claude` 논의, 그리고 `ecg-lab`의 실제 PR/커밋 URL만 남깁니다.
- **실측 없는 숫자 금지**: 모델이나 LLM이 논문 성능 숫자(AUROC, F1, ECE 등)를 추측하거나 지어내지 않습니다. 확인된 선행 수치는 원문 PMID/DOI/arXiv 또는 실제 실행된 로그(`content/ailab/logs/` 또는 `ecg-lab` URL)를 그대로 인용합니다.

## 앱에서 복사해 온 글(`[MedKOS 도전! 논문 준비 · …]`) 처리 절차

1. **원본 트랙 끝까지 읽기**: 해당 `paper-prep-0N.md`를 열어 `## 확정된 결정`, `## 아직 고민 중인 쟁점`, `## 연구 대화 스레드`, `## 6단계 마일스톤`의 최신 맥락을 읽습니다.
2. **사용자 글 원문 보존 (`### 나 · YYYY-MM-DD`)**:
   - 앱에서 넘어온 사용자의 생각/답변을 `## 연구 대화 스레드` 맨 끝에 `### 나 · YYYY-MM-DD` 소제목으로 **맞춤법·말투를 고치지 않고 그대로** 붙입니다(초안이 비어 있으면 생략 가능).
   - 함께 넘어온 `papers.html` 저장 논문이나 완료된 마일스톤 체크 상태가 있으면 맥락으로 참조합니다.
3. **결정 보드 & 쟁점 보드 정리**:
   - 이번 대화에서 합의되거나 사용자가 정한 설계(예: 유도 수, 코호트 분할, 1차 평가지표)는 `## 확정된 결정`에 `- **항목**: 근거와 결정 내용`으로 승격합니다.
   - 해결된 항목은 `## 아직 고민 중인 쟁점`에서 정리하고, 새로 드러난 방법론적·임상적 고민을 구체적 질문 형태로 업데이트합니다.
4. **Claude 차례 쓰기 (`### Claude · YYYY-MM-DD`)**:
   - 사용자의 글에 먼저 응답합니다(맞는 방향, 놓치기 쉬운 누수/보정 함정, 리뷰어 예상 반론).
   - 선행 문헌을 언급할 때는 실제 도구로 확인한 `PMID` · `doi:` · `arXiv:` 번호만 적습니다(확인 못 하면 추측 금지).
   - **반드시 다음 턴에 사용자가 5분 안에 답할 수 있는 구체적 질문 1~2개(`?` 포함)** 로 끝냅니다.
5. **15분 마이크로 미션 갱신**:
   - 본과 3학년 PK 일정에 맞춰 `## 이번 주 15분 미션`을 지금 당장 할 수 있는 작은 단위로 3~4줄 갱신합니다 (`**[평일 15분]**` / `**[주말 2시간]**`).
   - frontmatter `updated`(오늘 KST) 및 진전 시 `stage`(`idea`|`literature`|`protocol`|`experiment`|`writing`|`submitted`)를 반영합니다. (`confidence: medium` 유지 — 모델이 `high`를 찍지 않습니다.)

## 끝내기 (실행 및 테스트)
```bash
python pipelines/export_research_web.py --check
python pipelines/export_research_web.py
python pipelines/export_ailab_web.py
python pipelines/export_search_web.py
python pipelines/test_research.py
python pipelines/indexer.py --check
```
콘텐츠만 바꿨다면 `python pipelines/publish.py -m "<메시지>"`로 `main`에 올리고, 파이프라인/웹 코드를 함께 고쳤다면 `--branch claude/<작업>` + PR 절차를 따릅니다.
사용자 응답 마지막에는 **이번 `### Claude` 차례에 남긴 질문 1~2개**를 그대로 재표시해 다음 차례가 바로 이어지게 합니다.
