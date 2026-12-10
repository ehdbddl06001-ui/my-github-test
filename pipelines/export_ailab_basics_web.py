#!/usr/bin/env python3
"""export_ailab_basics_web.py — 「AI 기초 실험실」 카드(content/ailab/basics/*.md)를 웹 번들로 내보낸다.

AI 랩의 12주 실습 앞에 두는 0주차 트랙이다(2026-12-09). 카드 한 장 = 개념 3분 + 만지는 실험 + 의학통계 · 예방의학 연결 +
검증 체크 + 4지선다 3문항. 원본은 Markdown, 화면은 docs/ailab-basics.html(실험 위젯은 docs/ailab-labs*.js).

카드 계약(frontmatter — 공통 필수 id/type/topic/date/confidence 에 더해):
  kind: basics · stage(1~7) · order(단계 안 순서) · lab(실험 위젯 열쇠 — docs/ailab-labs*.js 에 등록된 것) ·
  subtopic(카드 제목) · minutes(읽고 만지는 데 드는 분) · bridge(닿는 과목: 예방의학 · 의학통계 · 내 실습 …)
  deep(선택 — 3분으로 끝내지 않고 더 깊이 읽을 유전체학 창의 글 id: genomics-chNN · genomics-pNN)
본문 절(이 이름 그대로, 이 순서):
  ## 한 줄 / ## 개념 / ## 실험 / ## 통계 · 예방의학 연결 / ## 검증 체크 / (## 연구로 잇기 — 6단계부터 필수) / ## 퀴즈
퀴즈 문항:
  ### <발문>
  1. 선지 … 4. 선지
  정답: <1~4>
  해설: <한두 문장 — 왜 그것이 답이고 흔한 오답이 왜 틀리는지>

산출물: window.AILAB_BASICS (docs/ailab_basics.js) = {generated, stages[], cards[]}
사용: python pipelines/export_ailab_basics_web.py [--check]
"""
from __future__ import annotations

import json
import re
import sys
from datetime import date
from pathlib import Path

from frontmatter import load

ROOT = Path(__file__).resolve().parent.parent
BASICS_DIR = ROOT / "content" / "ailab" / "basics"
OUT = ROOT / "docs" / "ailab_basics.js"

# 단계 — 순서가 곧 지도다. 앞의 두 단계는 예방의학 · 의학통계 시험 범위와 그대로 겹친다.
STAGES = [
    {"n": 1, "key": "test", "title": "진단검사의 눈",
     "blurb": "AI 모델도 결국 진단검사다. 2×2 표 · 유병률 · ROC 를 손으로 움직여 본다.",
     "bridge": "예방의학(선별검사) · 의학통계"},
    {"n": 2, "key": "learn", "title": "모델이 배우는 법",
     "blurb": "손실을 줄이는 쪽으로 한 걸음씩. 회귀에서 합성곱까지, 그리고 너무 잘 외우면 생기는 일.",
     "bridge": "의학통계(회귀 · 오즈비)"},
    {"n": 3, "key": "validate", "title": "검증 — 믿어도 되는 숫자인가",
     "blurb": "점수 하나를 믿기 전에 따질 것: 어떻게 나눴나, 얼마나 흔들리나, 다른 병원에서도 그런가.",
     "bridge": "의학통계(추정 · 검정) · 내 1주차 실습"},
    {"n": 4, "key": "design", "title": "연구 설계의 눈",
     "blurb": "바이어스 · 교란 · 표본 크기 · 임상적 유용성. 역학에서 배운 함정이 AI 논문에 그대로 있다.",
     "bridge": "예방의학(역학 · 근거중심의학)"},
    {"n": 5, "key": "now", "title": "지금의 AI — 임베딩에서 LLM 까지",
     "blurb": "말을 숫자로 바꾸고, 어디를 볼지 정하고, 다음 낱말을 고른다. 그리고 그것을 어떻게 검증하나.",
     "bridge": "내 실습 · 의료 LLM 평가"},
    {"n": 6, "key": "gap", "title": "연구의 빈 곳 — 아직 답이 얇은 질문",
     "blurb": "진료에 넣기 전에 꼭 걸리는데 근거가 얇은 자리. 신뢰 · 안전, 인과 · 역학 방법, 새 모델 · 새 자료, 연구 실무.",
     "bridge": "예방의학(역학 방법) · 연구 설계 · 내 연구"},
    {"n": 7, "key": "far", "title": "먼 곳에서 온 아이디어 — 수학이 유전체를 만날 때",
     "blurb": "매듭 · 한붓그리기 · 쿠폰 모으기 · 오류정정부호 · 정이십면체. 의학과 멀어 보이는 생각이 닿은 자리와, 아직 안 닿은 가지.",
     "bridge": "수학 · 분자생물학 · 약리학 · 진단검사의학"},
]

SECTIONS = [("한 줄", "one"), ("개념", "concept"), ("실험", "labNote"),
            ("통계 · 예방의학 연결", "bridge"), ("검증 체크", "check"), ("퀴즈", "quiz")]
QUIZ_MIN = 3
RESEARCH = ("연구로 잇기", "research")     # 선택 절 — 6단계부터는 필수(왜 빈 곳인가 · 연구 질문 예 · 필요한 자료 · 내 첫 걸음)
RESEARCH_FROM = 6


def split_sections(body: str) -> dict[str, str]:
    body = re.sub(r"<!--.*?-->", "", body, flags=re.DOTALL)
    out: dict[str, str] = {}
    name, buf = None, []
    for line in body.splitlines():
        if line.startswith("## "):
            if name is not None:
                out[name] = "\n".join(buf).strip()
            name, buf = line[3:].strip(), []
        elif name is not None:
            buf.append(line)
    if name is not None:
        out[name] = "\n".join(buf).strip()
    return out


def parse_quiz(text: str) -> tuple[list[dict], list[str]]:
    """「### 발문 / 1.~4. 선지 / 정답: n / 해설: …」 덩이들을 읽는다."""
    items, errs = [], []
    blocks = re.split(r"(?m)^### +", text)
    for raw in blocks[1:]:
        lines = raw.strip().splitlines()
        stem_lines, opts, answer, explain = [], [], None, []
        mode = "stem"
        for ln in lines:
            s = ln.strip()
            m = re.match(r"^(\d)[.)]\s+(.*)$", s)
            if m and mode in ("stem", "opts"):
                mode = "opts"
                opts.append(m.group(2).strip())
            elif s.startswith("정답:"):
                mode = "after"
                digits = re.sub(r"\D", "", s.split(":", 1)[1])
                answer = int(digits) if digits else None
            elif s.startswith("해설:"):
                mode = "explain"
                explain.append(s.split(":", 1)[1].strip())
            elif mode == "explain":
                explain.append(s)
            elif mode == "stem":
                stem_lines.append(ln.rstrip())
            elif mode == "opts" and s and opts:
                opts[-1] += " " + s
        stem = "\n".join(stem_lines).strip()
        q = {"stem": stem, "options": opts, "answer": answer, "explain": " ".join(x for x in explain if x).strip()}
        head = stem.splitlines()[0][:30] if stem else "(발문 없음)"
        if not stem:
            errs.append("발문이 비었다")
        if len(opts) != 4:
            errs.append(f"「{head}」 선지가 {len(opts)}개다(4개여야 한다)")
        if answer not in (1, 2, 3, 4):
            errs.append(f"「{head}」 정답 줄이 없거나 1~4 가 아니다")
        if not q["explain"]:
            errs.append(f"「{head}」 해설이 없다")
        if len(set(opts)) != len(opts):
            errs.append(f"「{head}」 같은 선지가 두 번 나온다")
        items.append(q)
    return items, errs


def build_card(path: Path) -> tuple[dict | None, list[str]]:
    d = load(path)
    if d.errors:
        return None, [f"{path.name}: {e}" for e in d.errors]
    m = d.meta
    if str(m.get("kind", "")) != "basics":
        return None, [f"{path.name}: kind 가 basics 가 아니다"]
    errs: list[str] = []
    sec = split_sections(d.body)
    card = {
        "id": d.id,
        "stage": m.get("stage"),
        "order": m.get("order"),
        "title": str(m.get("subtopic", "") or ""),
        "lab": str(m.get("lab", "") or ""),
        "minutes": m.get("minutes") or 5,
        "bridgeTags": [str(x) for x in (m.get("bridge", []) or [])],
        "tags": [str(x) for x in (m.get("tags", []) or [])],
        "confidence": str(m.get("confidence", "") or ""),
        "date": str(m.get("date", "") or ""),
        "group": str(m.get("group", "") or ""),      # 단계 안의 묶음 이름(6단계의 네 묶음 등 — 없어도 된다)
        "deep": str(m.get("deep", "") or ""),        # 더 깊이 읽을 곳 — 유전체학 창의 장 · 열린 문제 스레드 id(없어도 된다)
    }
    if card["deep"] and not list((ROOT / "content" / "genomics").rglob(card["deep"] + ".md")):
        errs.append(f"deep 「{card['deep']}」 — content/genomics/ 에 그런 글이 없다")
    if card["stage"] not in [s["n"] for s in STAGES]:
        errs.append(f"stage 가 1~{len(STAGES)} 이 아니다")
    if not isinstance(card["order"], int):
        errs.append("order(단계 안 순서, 정수)가 없다")
    if not card["title"]:
        errs.append("subtopic(카드 제목)이 없다")
    if not card["lab"]:
        errs.append("lab(실험 위젯 열쇠)이 없다")
    for name, key in SECTIONS:
        text = sec.get(name, "")
        if not text:
            errs.append(f"「## {name}」 절이 없거나 비었다")
        if key != "quiz":
            card[key] = text
    card[RESEARCH[1]] = sec.get(RESEARCH[0], "")
    if isinstance(card["stage"], int) and card["stage"] >= RESEARCH_FROM and not card[RESEARCH[1]]:
        errs.append(f"「## {RESEARCH[0]}」 절이 없다({RESEARCH_FROM}단계부터 필수)")
    quiz, qerrs = parse_quiz(sec.get("퀴즈", ""))
    errs += qerrs
    if len(quiz) < QUIZ_MIN:
        errs.append(f"퀴즈가 {len(quiz)}문항이다({QUIZ_MIN}문항 이상)")
    card["quiz"] = quiz
    return card, [f"{path.name}: {e}" for e in errs]


def build() -> tuple[dict, list[str]]:
    cards, errs = [], []
    if BASICS_DIR.exists():
        for p in sorted(BASICS_DIR.glob("*.md")):
            c, e = build_card(p)
            errs += e
            if c:
                cards.append(c)
    seen: dict[tuple, str] = {}
    for c in cards:
        k = (c["stage"], c["order"])
        if k in seen:
            errs.append(f"{c['id']}: 단계 {k[0]} 의 순서 {k[1]} 이 {seen[k]} 와 겹친다")
        seen[k] = c["id"]
    cards.sort(key=lambda c: (c["stage"] or 0, c["order"] if isinstance(c["order"], int) else 0, c["id"]))
    return {"generated": date.today().isoformat(), "stages": STAGES, "cards": cards}, errs


def lab_keys() -> set[str]:
    """화면 쪽에 등록된 실험 위젯 열쇠 — docs/ailab-labs*.js 의 `LAB("<열쇠>", …)`."""
    keys: set[str] = set()
    for p in sorted((ROOT / "docs").glob("ailab-labs*.js")):
        keys |= set(re.findall(r'\bLAB\(\s*"([a-z0-9_-]+)"', p.read_text(encoding="utf-8")))
    return keys


def main() -> int:
    payload, errs = build()
    known = lab_keys()
    if known:
        for c in payload["cards"]:
            if c["lab"] and c["lab"] not in known:
                errs.append(f"{c['id']}: 실험 위젯 「{c['lab']}」 이 docs/ailab-labs*.js 에 없다")
    if errs:
        print("\n".join("[오류] " + e for e in errs))
        return 1
    if "--check" in sys.argv:
        print(f"확인: AI 기초 카드 {len(payload['cards'])}장 · 문항 {sum(len(c['quiz']) for c in payload['cards'])}개")
        return 0
    OUT.write_text(
        "// 자동 생성 파일 — 수정하지 마세요.\n"
        "// 원본: content/ailab/basics/*.md  →  `python pipelines/export_ailab_basics_web.py`로 재생성\n"
        "window.AILAB_BASICS = " + json.dumps(payload, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8", newline="\n",
    )
    print(f"생성: {OUT.relative_to(ROOT)}  카드 {len(payload['cards'])}장 · "
          f"문항 {sum(len(c['quiz']) for c in payload['cards'])}개")
    return 0


if __name__ == "__main__":
    sys.exit(main())
