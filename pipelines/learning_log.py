"""learning_log.py — 학습자 기록(오답 뒤 학습 흐름)의 병합과 상태 계산(결정론).

내용 상태(content/concepts — 정리본의 목표·출처·버전)와 **학습자 상태**(이 파일)를 섞지 않는다.

기록 원본
  - 기기: docs/learn-store.js(IndexedDB · 2026-12-11 전에는 localStorage `medkos_learning_events`) — 덧붙이기만 한다.
  - 저장소: `state/learning_sync/events-<YYYY-MM-a|b|c>.json` 기간 조각(KST 1~10 · 11~20 · 21~말일, 날을 못 읽으면 `events-undated.json`)
    — Cloudflare 함수(/api/learning)나 이 스크립트가 합친 결과(사용자 데이터라 커밋). 옛 한 파일 `events.json` 도 있으면 함께 읽는다
    (병합 뒤 `python pipelines/learning_log.py migrate --apply` 가 조각으로 옮기고 지운다). **읽는 길은 load_all() 하나다** —
    조각 · 옛 파일을 eid 로 합쳐 시간순으로 준다. 조각 열쇠(chunk_key)는 learn-store.js · functions/api/learning.js 의 periodOf 와 같다.
  - `state/learning_inbox/*.json` — 앱의 「학습 기록 내보내기」 파일(드라이브 수신함에서 books.yml 이 가져옴).
병합은 사건 id(eid) 합집합이다. **기존 기록을 고치거나 지우지 않는다**(되풀이해도 결과가 같다 — 멱등).

상태 규칙(docs/learn.js 의 states() 와 같다 — 한쪽을 바꾸면 다른 쪽도, test_learning_books.py 가 같은 픽스처로 본다)
  - 열람(해설·정리본)은 학습의 증거가 아니다. 해설 열람 · 정리본 읽음 · 이해 표시 · 이후 적용 성공을 따로 둔다.
  - 복습 필요: 오답·표시가 있고 아직 능동적 후속 확인이 없다.
  - 복습 중: 인출 확인·같은 날 변형 문제·이해 표시 등 후속 활동이 있다.
  - 재확인 완료: 마지막 오답 **다음 날 이후** 같은 목표의 **다른 문항 또는 변형 문제**를 맞혔다. 이후 다시 틀리면 되돌아간다.
  - 우선순위 = 반복 오답·후속 확인 실패·표시 · 확신한 오답(conf 3 · 한 번에 +2).
  - 확신도(2026-12-11, 답 사건의 선택 필드 conf): 찍어서 맞힘(conf 1 + 정답) = 「찍었다」 표시(guessed)와 같은 효과.
  - 문항 오류 신고(flag suspect)는 상태 계산에서 통째로 뺀다 — 목록은 question_reports.py.

다시 풀 날(2026-09-23 사용자 채택 — 「오답 → 변형 문항 → 간격을 두고 다시 출제」, schedule())
  - 틀리면 그날을 기준일로 0단계. 기준일 + steps[단계] 일 **이후에** 같은 목표의 문항(변형 포함)을 맞히면
    한 단계 올라가고 그날이 새 기준일이 된다. 마지막 단계를 넘기면 예정이 끝난다. 다시 틀리면 0단계로.
  - 예정일 전에 맞힌 것은 연습으로 치고 단계를 올리지 않는다(같은 날 몰아 풀기로 끝나지 않게).
  - 기본 간격 DEFAULT_STEPS = (1, 7) 일은 **기본값일 뿐 최적이라는 근거로 정한 값이 아니다**(2026-09-18 지시 —
    특정 간격을 과학적 최적처럼 고정하지 말 것). 앱 설정에서 바꿀 수 있고, 계산은 그 값을 받는다.
"""
from __future__ import annotations

import json
import re
import sys
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SYNC_DIR = ROOT / "state" / "learning_sync"
SYNC_FILE = SYNC_DIR / "events.json"          # 옛 한 파일(읽기만 — migrate 가 조각으로 옮긴다). 새 코드는 load_all() 을 쓴다
INBOX = ROOT / "state" / "learning_inbox"
FORMAT = "medkos-learning-events/1"
KINDS = {"answer", "view", "check", "understood", "later", "flag", "reason", "memo"}
STATUS = {"need": "복습 필요", "doing": "복습 중", "done": "재확인 완료"}
REASONS = {
    "missed_clue": "결정적 단서를 놓쳤다", "misread_clue": "단서의 의미를 다르게 해석했다",
    "two_options": "두 보기 사이에서 망설였다", "priority": "순서·우선순위가 헷갈렸다",
    "criteria": "기준·수치를 다르게 기억했다", "misread_q": "질문을 다르게 읽었다", "unsure": "확신 없이 골랐다",
}
FLAGS = {"guessed": "찍었다", "not_understood": "해설이 이해되지 않았다", "confused": "반복해서 헷갈린다",
         "want_note": "정리본으로 보고 싶다"}
# 문항 오류 신고(2026-12-11) — kind "flag" · flag "suspect". 학습 상태(states)에 들어가지 않는다(learn.js 와 같다).
SUSPECT = "suspect"
REPORT_WHY = {"answer": "정답이 틀린 것 같다", "options": "보기가 둘 이상 맞거나 모호하다",
              "explanation": "해설이 문항과 안 맞는다", "typo": "오탈자 · 표기", "other": "기타"}
CONF = {3: "확신", 2: "반반", 1: "찍음"}


ERROR_CAUSES = frozenset(("knowledge_gap", "similar_disease", "workup_order", "indication_confusion",
                          "missed_clue", "high_conf_wrong", "time_pressure"))


def error_cause_of(event: dict) -> str:
    value = event.get("error_cause")
    return value if isinstance(value, str) and value in ERROR_CAUSES else ""


def with_error_causes(events: list[dict]) -> list[dict]:
    """원본을 유지하고 답 eid 별 마지막 확정 사건만 답에 반영한다."""
    picked = {}
    for e in events:
        target = e.get("answer_eid")
        if e.get("kind") == "reason" and isinstance(target, str) and error_cause_of(e):
            rev = e.get("revision") if isinstance(e.get("revision"), int) else 0
            picked[target] = max(picked.get(target, ("", 0, "", "")), (e["t"], rev, e["eid"], error_cause_of(e)))
    return [dict(e, error_cause=picked[e["eid"]][-1]) if e.get("eid") in picked and
            ((e.get("kind") == "answer" and not e.get("ok")) or
             (e.get("kind") == "check" and e.get("result") == "miss")) else e for e in events]


def conf_of(e: dict) -> int:
    """답 사건의 확신도(1 찍음 · 2 반반 · 3 확신) — 없거나 이상한 값은 0. bool 은 받지 않는다(JS Number.isInteger 와 같게)."""
    v = e.get("conf")
    return v if isinstance(v, int) and not isinstance(v, bool) and 1 <= v <= 3 else 0


def kst_day(t: str) -> str:
    try:
        dt = datetime.fromisoformat(str(t).replace("Z", "+00:00"))
    except ValueError:
        return ""
    return (dt.astimezone(timezone.utc) + timedelta(hours=9)).strftime("%Y-%m-%d")


def valid(e: Any) -> bool:
    return (isinstance(e, dict) and isinstance(e.get("eid"), str) and 0 < len(e["eid"]) <= 80
            and e.get("kind") in KINDS and isinstance(e.get("t"), str))


def read_events(path: Path) -> list[dict]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []
    evs = data if isinstance(data, list) else (data.get("events") if isinstance(data, dict) else None)
    return [e for e in (evs or []) if valid(e)]


def merge(base: list[dict], *incoming: list[dict]) -> tuple[list[dict], int]:
    """eid 합집합. base 의 기록은 그대로 두고 새 것만 덧붙인다. (합친 목록, 새로 붙은 수)."""
    seen = {e["eid"] for e in base}
    out = list(base)
    n = 0
    for evs in incoming:
        for e in evs:
            if valid(e) and e["eid"] not in seen:
                out.append(e); seen.add(e["eid"]); n += 1
    out.sort(key=lambda e: (str(e.get("t", "")), e["eid"]))
    return out, n


# ── 기간 조각(2026-12-11) — functions/api/learning.js · docs/learn-store.js 와 같은 규칙 ─────────────────────
_DAY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_NAME_RE = re.compile(r"^events-(\d{4}-\d{2}-[abc]|undated)\.json$")


def day_of(e: Any) -> str:
    """사건의 날 — 앱이 KST 로 적은 day, 없으면 t 의 앞 10자(시간대 계산 없음 — 세 언어가 같게)."""
    if not isinstance(e, dict):
        return ""
    d = e.get("day")
    if isinstance(d, str) and _DAY_RE.fullmatch(d):
        return d
    t = e.get("t")
    t = t[:10] if isinstance(t, str) else ""
    return t if _DAY_RE.fullmatch(t) else ""


def chunk_key(e: Any) -> str:
    """조각 열쇠 「YYYY-MM-a|b|c」(1~10일 · 11~20일 · 21일~), 날을 못 읽으면 "undated"."""
    d = day_of(e)
    if not d:
        return "undated"
    dd = int(d[8:10])
    return d[:7] + "-" + ("a" if dd <= 10 else "b" if dd <= 20 else "c")


def chunk_path(key: str, sync_dir: Path = SYNC_DIR) -> Path:
    return sync_dir / f"events-{key}.json"


def chunk_files(sync_dir: Path = SYNC_DIR) -> list[Path]:
    """조각 파일(이름순). 옛 events.json 은 넣지 않는다."""
    if not sync_dir.is_dir():
        return []
    return sorted(p for p in sync_dir.iterdir() if p.is_file() and _NAME_RE.fullmatch(p.name))


def _line(e: dict) -> str:
    return json.dumps(e, ensure_ascii=False, separators=(",", ":"))


def render_chunk(key: str, events: list[dict]) -> str:
    """조각 파일 글 — 사건 하나 = 한 줄(서버 renderChunk 와 같은 모양 · 끝에 덧붙이기 쉽다)."""
    return (f'{{"format":"{FORMAT}","period":{json.dumps(key)},"events":[\n'
            + ",\n".join(_line(e) for e in events) + "\n]}\n")


def append_to_chunk(key: str, text: str, incoming: list[dict]) -> tuple[str, list[dict]]:
    """조각 글에 새 사건(그 글에 없는 eid)만 덧붙인다 — 서버 appendToChunk 와 같다. 기존 줄은 그대로 둔다."""
    have = set(re.findall(r'"eid":"((?:[^"\\]|\\.)*)"', text or ""))
    have = {json.loads(f'"{x}"') if "\\" in x else x for x in have}
    add = []
    for e in incoming:
        if e["eid"] not in have:
            have.add(e["eid"]); add.append(e)
    if not add:
        return text, []
    if not text:
        return render_chunk(key, add), add
    at = text.rfind("\n]}")
    head = text[:at] if at >= 0 else ""
    if at >= 0 and re.search(r'"events":\[\n?$|\}$', head):
        empty = re.search(r"\[\n?$", head) is not None
        body = ",\n".join(_line(e) for e in add)
        sep = ("" if head.endswith("\n") else "\n") if empty else ",\n"
        return head + sep + body + text[at:], add
    try:
        d = json.loads(text)
        old = d if isinstance(d, list) else d.get("events") if isinstance(d, dict) else None
    except ValueError:
        old = None
    if not isinstance(old, list):
        raise ValueError(f"조각 {key} 의 모양을 읽지 못했습니다 — 덮어쓰지 않습니다")
    return render_chunk(key, old + add), add


def load_chunks(sync_dir: Path = SYNC_DIR) -> list[dict]:
    """조각만(옛 events.json 제외) — eid 합집합 · 시간순."""
    out, _ = merge([], *[read_events(p) for p in chunk_files(sync_dir)])
    return out


def load_all(sync_dir: Path = SYNC_DIR) -> list[dict]:
    """**학습 기록을 읽는 길 하나** — 기간 조각 + 옛 events.json(있으면)을 eid 로 합쳐 (t, eid) 순으로.
    옛 파일만 · 옛 파일 + 조각 · 조각만 세 경우 모두 같은 결과 모양이고 eid 가 겹치지 않는다."""
    legacy = sync_dir / "events.json"
    lists = ([read_events(legacy)] if legacy.exists() else []) + [read_events(p) for p in chunk_files(sync_dir)]
    out, _ = merge([], *lists)
    return out


def load_events_arg(arg: str | None) -> list[dict]:
    """명령의 --events 값 — 비우면 load_all(), 폴더면 그 폴더의 조각 + 옛 파일, 파일이면 그 파일."""
    if not arg:
        return load_all()
    p = Path(arg)
    return load_all(p) if p.is_dir() else read_events(p)


def write_to_chunks(events: list[dict], sync_dir: Path = SYNC_DIR, against: set[str] | None = None) -> dict[str, int]:
    """사건을 조각 파일에 덧붙인다(그 조각에 없는 eid 만 · against 에 있는 eid 도 건너뜀). 반환 {열쇠: 붙인 수}."""
    groups: dict[str, list[dict]] = {}
    for e in events:
        if valid(e) and not (against and e["eid"] in against):
            groups.setdefault(chunk_key(e), []).append(e)
    done: dict[str, int] = {}
    for key in sorted(groups):
        p = chunk_path(key, sync_dir)
        text = p.read_text(encoding="utf-8") if p.exists() else ""
        new, add = append_to_chunk(key, text, groups[key])
        if add:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(new, encoding="utf-8", newline="\n")
            done[key] = len(add)
    return done


def sync_inbox(sync_dir: Path = SYNC_DIR, inbox: Path = INBOX) -> int:
    """수신함 파일들을 기간 조각에 합친다(이미 어느 파일에든 있는 eid 는 건너뜀). 수신함 파일은 지우지 않는다(드라이브 원본도 건드리지 않음).
    옛 events.json 은 고치지 않는다."""
    if sync_dir.suffix == ".json":            # 옛 호출(파일 경로) — 그 폴더로
        sync_dir = sync_dir.parent
    files = sorted(inbox.glob("*.json")) if inbox.exists() else []
    if not files:
        return 0
    have = {e["eid"] for e in load_all(sync_dir)}
    incoming, _ = merge([], *[read_events(p) for p in files])
    return sum(write_to_chunks(incoming, sync_dir, against=have).values())


def migrate(sync_dir: Path = SYNC_DIR, apply: bool = False) -> dict:
    """옛 events.json → 기간 조각(무손실). apply 가 아니면 계획만. apply 면 조각에 덧붙인 뒤 **조각만으로 읽은 eid 집합 · 건수가
    옮기기 전 전체(옛 파일 + 조각)와 같을 때만** 옛 파일을 지운다. 되풀이해도 같다(이미 옮긴 eid 는 건너뜀)."""
    legacy = sync_dir / "events.json"
    if not legacy.exists():
        return {"legacy": 0, "result": "옛 파일 없음 — 할 일 없음"}
    try:
        raw = json.loads(legacy.read_text(encoding="utf-8"))
        raw = raw if isinstance(raw, list) else raw.get("events") or []
    except (OSError, ValueError, AttributeError) as e:
        return {"legacy": -1, "result": f"옛 파일을 읽지 못함: {e} — 지우지 않음"}
    ev = read_events(legacy)
    before = load_all(sync_dir)
    in_chunks = {e["eid"] for e in load_chunks(sync_dir)}
    plan: dict[str, int] = {}
    for e in ev:
        if e["eid"] not in in_chunks:
            k = chunk_key(e)
            plan[k] = plan.get(k, 0) + 1
    out = {"legacy": len(raw), "legacy_valid": len(ev), "before": len(before), "plan": plan}
    if len(raw) != len(ev):
        out["result"] = f"옛 파일에 읽을 수 없는 사건 {len(raw) - len(ev)}건 — 손으로 확인 전에는 지우지 않음"
        return out
    if not apply:
        out["result"] = "계획만(--apply 로 실행)"
        return out
    out["written"] = write_to_chunks(ev, sync_dir, against=in_chunks)
    after = load_chunks(sync_dir)
    a_ids, b_ids = [e["eid"] for e in after], [e["eid"] for e in before]
    if set(a_ids) != set(b_ids) or len(a_ids) != len(b_ids) or len(set(a_ids)) != len(a_ids):
        out["result"] = f"검증 실패(조각 {len(a_ids)} · 전체 {len(b_ids)}) — 옛 파일을 지우지 않음"
        return out
    legacy.unlink()
    out["after"] = len(after)
    out["result"] = "옮김 · 검증 통과(eid 집합 · 건수 같음) · 옛 events.json 지움"
    return out


@dataclass
class State:
    key: str
    objective: str | None
    qids: list[str] = field(default_factory=list)
    wrongs: int = 0
    wrong_qids: list[str] = field(default_factory=list)
    last_wrong_t: str = ""
    last_wrong_day: str = ""
    follow_fails: int = 0
    follow_ok: int = 0
    applied: bool = False
    applied_t: str = ""
    viewed_expl: bool = False
    viewed_note: bool = False
    understood: bool = False
    later: bool = False
    flags: dict[str, bool] = field(default_factory=dict)
    reasons: dict[str, int] = field(default_factory=dict)
    error_causes: dict[str, int] = field(default_factory=dict)
    chosen: list[dict] = field(default_factory=list)       # 오답에서 고른 보기(반복 혼동)
    checks_ok: int = 0
    checks_miss: int = 0
    memo: str = ""
    memo_t: str = ""
    last_t: str = ""
    active: bool = False                                    # 마지막 오답 뒤 능동적 후속 활동
    conf_wrong: int = 0                                     # 확신(conf 3)하고 틀린 횟수
    status: str | None = None
    priority: int = 0

    def evidence(self) -> dict[str, bool]:
        return {"해설 열람": self.viewed_expl, "정리본 읽음": self.viewed_note,
                "이해 표시": self.understood, "이후 적용 성공": self.applied}


def states(events: list[dict], objective_of: dict[str, str] | None = None) -> dict[str, State]:
    """objective_of: {문항id: 학습 목표} — 기록이 남은 뒤에 목표가 붙은 문항을 그 목표로 모은다.
    기록의 objective 는 푼 순간의 값이라, 정리본을 나중에 쓰면 옛 오답이 문항 단위로 떨어져 남는다(2026-09-21)."""
    S: dict[str, State] = {}
    for e in sorted(with_error_causes(events), key=lambda e: (str(e.get("t", "")), e.get("eid", ""))):
        if e.get("kind") == "flag" and e.get("flag") == SUSPECT:
            continue                      # 문항 오류 신고는 학습 상태에 들어가지 않는다(question_reports.py 가 따로 본다)
        qid = e.get("qid")
        key = e.get("objective") or (objective_of or {}).get(qid) or (f"q:{qid}" if qid else None)
        if not key:
            continue
        s = S.setdefault(key, State(key=key, objective=None if key.startswith("q:") else key))
        s.last_t = max(s.last_t, str(e.get("t", "")))
        day = e.get("day") or kst_day(e.get("t", ""))
        if e.get("qid") and e.get("mode") != "variant" and e["qid"] not in s.qids:
            s.qids.append(e["qid"])
        k = e.get("kind")
        if k in ("answer", "check") and (cause := error_cause_of(e)):
            s.error_causes[cause] = s.error_causes.get(cause, 0) + 1
        if k == "answer":
            cf = conf_of(e)
            if e.get("ok") and cf == 1:
                s.flags["guessed"] = True     # 찍어서 맞힘 = 「찍었다」 표시와 같은 효과
            if not e.get("ok") and cf == 3:
                s.conf_wrong += 1             # 확신한 오답 — 잘못 알고 있던 내용일 수 있다(우선순위 가산)
            if not e.get("ok"):
                s.wrongs += 1
                if e.get("qid") not in s.wrong_qids:
                    s.wrong_qids.append(e.get("qid"))
                s.last_wrong_t, s.last_wrong_day = e["t"], day
                s.applied = False
                s.active = False
                if e.get("chosenText"):
                    s.chosen.append({"qid": e.get("qid"), "text": e["chosenText"], "answer": e.get("answerText", ""),
                                     "day": day, "mode": e.get("mode", "deck")})
                if s.wrongs > 1 or e.get("mode") == "variant":
                    s.follow_fails += 1
            elif s.wrongs:
                later = day > s.last_wrong_day
                other = e.get("mode") == "variant" or e.get("qid") not in s.wrong_qids
                if later and other:
                    s.applied, s.applied_t = True, e["t"]
                else:
                    s.follow_ok += 1
                    s.active = True
        elif k == "view":
            if e.get("what") == "explanation":
                s.viewed_expl = True
            if e.get("what") == "note":
                s.viewed_note = True
        elif k == "check":
            if e.get("result") == "ok":
                s.checks_ok += 1
                if s.wrongs:
                    s.follow_ok += 1
            else:
                s.checks_miss += 1; s.follow_fails += 1
            s.active = True
        elif k == "understood":
            s.understood = True
            s.active = True
        elif k == "later":
            s.later = True
        elif k == "flag":
            s.flags[str(e.get("flag"))] = bool(e.get("on"))
        elif k == "reason":
            for r in e.get("reasons") or []:
                s.reasons[r] = s.reasons.get(r, 0) + 1
        elif k == "memo":
            s.memo, s.memo_t = str(e.get("text", "") or ""), e["t"]
    for s in S.values():
        flagged = any(s.flags.values())
        if not s.wrongs and not flagged and not s.later:
            s.status = None
            continue
        if s.applied:
            s.status = "done"
        elif s.active:
            s.status = "doing"
        else:
            s.status = "need"
        s.priority = (s.wrongs * 2 + s.follow_fails * 2 + (2 if s.flags.get("confused") else 0)
                      + (1 if s.flags.get("not_understood") else 0) + (1 if s.flags.get("guessed") else 0)
                      + s.conf_wrong * 2 + (-10 if s.status == "done" else 0))
    return S


DEFAULT_STEPS: tuple[int, ...] = (1, 7)


def parse_steps(v: Any) -> tuple[int, ...]:
    """「1,7」·[1, 7] → (1, 7). 1~365 일 정수 1~6개만. 틀리면 기본값(앱 learn.js reviewSteps() 와 같은 규칙)."""
    parts = v if isinstance(v, (list, tuple)) else str(v or "").replace(" ", "").split(",")
    out: list[int] = []
    for x in parts:
        try:
            n = int(str(x))
        except ValueError:
            return DEFAULT_STEPS
        if not 1 <= n <= 365:
            return DEFAULT_STEPS
        out.append(n)
    return tuple(out[:6]) if out else DEFAULT_STEPS


def add_days(day: str, n: int) -> str:
    try:
        return (datetime.strptime(day, "%Y-%m-%d") + timedelta(days=n)).strftime("%Y-%m-%d")
    except ValueError:
        return ""


def schedule(events: list[dict], objective_of: dict[str, str] | None = None,
             steps: Any = DEFAULT_STEPS) -> dict[str, dict]:
    """{key: {stage, total, anchor, due}} — 오답이 있었던 목표만. due 가 "" 이면 예정이 끝났다.
    key 는 states() 와 같은 규칙(기록의 목표 → 문항의 현재 목표 → q:<문항>)."""
    st = parse_steps(steps)
    out: dict[str, dict] = {}
    for e in sorted(events, key=lambda e: (str(e.get("t", "")), e.get("eid", ""))):
        if e.get("kind") != "answer":
            continue
        qid = e.get("qid")
        key = e.get("objective") or (objective_of or {}).get(qid) or (f"q:{qid}" if qid else None)
        if not key:
            continue
        day = e.get("day") or kst_day(e.get("t", ""))
        r = out.get(key)
        if not e.get("ok"):
            out[key] = {"stage": 0, "total": len(st), "anchor": day, "due": add_days(day, st[0])}
        elif r and r["due"] and day >= r["due"]:
            r["stage"] += 1
            r["anchor"] = day
            r["due"] = add_days(day, st[r["stage"]]) if r["stage"] < len(st) else ""
    return out


def main(argv: list[str]) -> int:
    if argv[:1] == ["migrate"]:
        r = migrate(apply="--apply" in argv[1:])
        print(json.dumps(r, ensure_ascii=False, indent=1))
        return 0 if not str(r.get("result", "")).startswith(("검증 실패", "옛 파일을 읽지")) else 1
    n = sync_inbox()
    evs = load_all()
    S = states(evs)
    print(f"수신함 병합 +{n}건 · 전체 {len(evs)}건 · 복습 대상 {sum(1 for s in S.values() if s.status)}개")
    for s in sorted(S.values(), key=lambda s: -s.priority):
        if s.status:
            print(f"  {STATUS[s.status]:6} p{s.priority:>2}  {s.key}  오답 {s.wrongs}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
