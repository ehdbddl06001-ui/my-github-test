"""
weak_track.py — 「🎯 약점 칸 · ⚖️ 기본 칸」 두 칸 학습(2026-11-29 사용자 결정).

왜: 외부 시험(임상의학종합평가) 결과로 약한 과목 · 약한 판단 단계에 문항을 더 주되, 가중만 하면 약한 과로
  쏠려 다른 과를 잊는다(11월 류마티스 14 : 순환기 1 쏠림을 이미 겪었다). 그래서 하루 세트와 앱 덱을
  약점 칸(가중) 40 % · 기본 칸(국시 비중 · 가중 없음) 60 % 로 나누고, 푼 기록에 어느 칸에서 나왔는지
  꼬리표(track)를 달아 두 칸 정답률을 나란히 본다 — 기본 칸이 대조군이다.

넣는 것은 집계뿐이다(이 저장소는 공개):
  pipelines/weak_weights.yaml            과목 · 묻는 것(design.target)별 가중치와 칸 비율
  content/weak_points/<시험>.yaml        틀린 문항의 「갈린 판단」을 표준 의학 문장으로 다시 쓴 것(원문 · 번호 없음)

사용:
  python pipelines/weak_track.py plan --total 16     # 오늘 글 문항(하루 32 중 글 16)의 과목 · 칸 · 묻는 것 · 정답 자리
  python pipelines/weak_track.py plan --total 16 --json
  python pipelines/weak_track.py stats               # 두 칸 정답률(첫 풀이 · 20문항 이상일 때만 비교)
  python pipelines/weak_track.py check               # 설정 · 판단 지점 · 문항 꼬리표 형식
  python pipelines/export_weak_web.py                # docs/weights.js (publish.py 번들)
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
WEIGHTS = ROOT / "pipelines" / "weak_weights.yaml"
POINTS_DIR = ROOT / "content" / "weak_points"
KMLE_DIR = ROOT / "content" / "kmle"
IMAGING_DIR = ROOT / "content" / "imaging"
EVENTS = ROOT / "state" / "learning_sync"      # 학습 기록 폴더(기간 조각 + 옛 events.json) — 읽기는 learning_log.load_all

TRACKS = ("weak", "base")
MIN_COMPARE = 20          # 두 칸 모두 첫 풀이가 이만큼 쌓여야 비교한다(item_stats 의 묶음 기준과 같다)
WEAK_CAP_PER_SUBJECT = 3  # 약점 칸이 하루에 한 과목에 주는 최대 문항 — 한 과로 몰리지 않게
PREFERRED_TARGETS = ("치료", "다음 처치")  # 판단 지점이 바닥난 뒤 약점 칸 문항을 쓸 단계(그 시험에서 가장 많이 갈림)
LETTERS = "ABCDE"
# 과목 자체가 묻는 방식인 과목 — target_mix 대신 이 이름으로 낸다
SUBJECT_TARGET = {"Medical Law": "법규", "Preventive Medicine": "예방 · 역학 · 통계"}
# 글 문항 쓰기 규칙(2026-11-29 임의총 형식 비교 → 사용자 「다 개선」) — 이 날짜 이후 track 이 붙은 문항에 린트가 건다
WRITE_RULES_FROM = "2026-11-30"


def load_weights(path: Path = WEIGHTS) -> dict:
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def load_points(d: Path = POINTS_DIR) -> list[dict]:
    pts: list[dict] = []
    for p in sorted(d.glob("*.yaml")):
        doc = yaml.safe_load(p.read_text(encoding="utf-8")) or {}
        for x in doc.get("points") or []:
            pts.append(dict(x, source=doc.get("source", p.stem)))
    return pts


def known_point_ids() -> set[str]:
    return {p["id"] for p in load_points()}


def used_points(kdir: Path = KMLE_DIR, idir: Path | None = None) -> Counter:
    """문항 frontmatter 의 weak_point: <id> — 이미 문항이 된 판단 지점(KMLE 글 문항 + 영상 카드)."""
    c: Counter = Counter()
    pat = re.compile(r"^weak_point:\s*[\"']?([\w.\-]+)", re.M)
    idir = IMAGING_DIR if idir is None else idir
    for p in list(kdir.rglob("*.md")) + (list(idir.rglob("*.md")) if idir.exists() else []):
        head = p.read_text(encoding="utf-8", errors="ignore")[:4000]
        for m in pat.finditer(head):
            c[m.group(1)] += 1
    return c


# ---------- 내 풀이로 가중치 갱신(2026-11-29 사용자 요청: 「그날 맞고 틀린 문제를 보고 가중치를 바꾸기」) ----------
# 가중치 = 시험 근거 + MedKOS 첫 풀이 근거를 합친 오답률. 근거 하나하나를 그 나이만큼 덜 센다(반감기 HALF_LIFE_DAYS —
# 시험 문항이든 MedKOS 문항이든 같은 규칙). 시험 직후에는 시험 320문항이 주도하고, MedKOS 를 풀수록 새 기록이 이어받는다.
# 다시 풀기는 세지 않는다(복습 덱은 틀린 문항만 골라 와 오답률이 부풀고, 학습 효과가 섞인다).
# 앱(docs/app.js liveWeights)이 같은 계산을 문항을 풀 때마다 한다 — 규칙을 바꾸면 둘 다(test_weak_track 이 맞춰 본다).
HALF_LIFE_DAYS = 60


def first_attempts(events: list[dict]) -> list[dict]:
    """문항(qid)마다 처음 푼 채점 기록만 — 시간순."""
    seen: set[str] = set()
    out = []
    for e in sorted((e for e in events if e.get("kind") == "answer" and e.get("qid")), key=lambda e: e.get("t", "")):
        if e["qid"] in seen:
            continue
        seen.add(e["qid"])
        out.append(e)
    return out


def question_meta(kdir: Path = KMLE_DIR, idir: Path | None = IMAGING_DIR) -> dict[str, tuple[str, str]]:
    """KMLE 덱 문항 id → (KMLE topic, design.target). 영상 카드 중 국시형(kmle_style)도 KMLE 덱에서 풀리므로 함께 센다 —
    과목은 frontmatter kmle_topic, 없으면 weak_weights.yaml imaging_topics 로 한국어 과목을 옮긴다(앱 kmleMeta 와 같은 규칙)."""
    out: dict[str, tuple[str, str]] = {}
    pid = re.compile(r"^id:\s*[\"']?([\w.\-]+)", re.M)
    ptp = re.compile(r"^topic:\s*[\"']?([^\"'\n]+)", re.M)
    ptg = re.compile(r"^design:\s*\n(?:[ \t]+.*\n)*?[ \t]+target:\s*[\"']?([^\"'\n#]+)", re.M)
    for p in kdir.rglob("*.md"):
        head = p.read_text(encoding="utf-8", errors="ignore")
        head = head[: head.find("\n---", 4) + 1] if head.startswith("---") else head[:6000]
        i, t = pid.search(head), ptp.search(head)
        if not (i and t):
            continue
        g = ptg.search(head)
        out[i.group(1)] = (t.group(1).strip(), g.group(1).strip() if g else "")
    if idir is not None and idir.exists():
        tmap = load_weights().get("imaging_topics") or {}
        pst = re.compile(r"^style:\s*[\"']?([\w]+)", re.M)
        pkt = re.compile(r"^kmle_topic:\s*[\"']?([^\"'\n]+)", re.M)
        for p in idir.rglob("*.md"):
            head = p.read_text(encoding="utf-8", errors="ignore")
            head = head[: head.find("\n---", 4) + 1] if head.startswith("---") else head[:6000]
            i, st = pid.search(head), pst.search(head)
            if not (i and st) or st.group(1) != "kmle_style":
                continue
            k, t = pkt.search(head), ptp.search(head)
            topic = k.group(1).strip() if k else imaging_topic(t.group(1).strip() if t else "", tmap)
            g = ptg.search(head)
            out[i.group(1)] = (topic, g.group(1).strip() if g else "")
    return out


def imaging_topic(ko: str, tmap: dict | None = None) -> str:
    """영상 카드의 한국어 과목 → KMLE 과목(없으면 Other)."""
    global _TMAP
    if tmap is None:
        if _TMAP is None:
            _TMAP = load_weights().get("imaging_topics") or {}
        tmap = _TMAP
    return str(tmap.get(ko) or "Other")


_TMAP: dict | None = None


def _age(day: str, today: str) -> int:
    try:
        return max(0, (datetime.date.fromisoformat(today) - datetime.date.fromisoformat(str(day)[:10])).days)
    except ValueError:
        return 0


def _shrunk(counts: dict[str, list[float]], m: float, lo: float, hi: float) -> dict[str, float]:
    tn = sum(n for n, _ in counts.values())
    tw = sum(w for _, w in counts.values())
    if tn <= 0 or tw <= 0:
        return {k: 1.0 for k in counts}
    pbar = tw / tn
    return {k: round(max(lo, min(hi, ((w + m * pbar) / (n + m)) / pbar)), 2) for k, (n, w) in counts.items()}


def live_weights(cfg: dict, events: list[dict], today: str, qmeta: dict[str, tuple[str, str]] | None = None) -> dict:
    """시험 집계(cfg) + MedKOS 첫 풀이(events) → 새 가중치. cfg 를 복사해 topics · targets 의 weight 만 바꾸고 근거를 붙인다."""
    import copy
    out = copy.deepcopy(cfg)
    src = (cfg.get("sources") or [{}])[-1]
    f = 0.5 ** (_age(src.get("date", today), today) / HALF_LIFE_DAYS)
    m = float(cfg.get("shrink_m", 10))
    lo, hi = cfg.get("clip") or (0.5, 2.0)
    qmeta = question_meta() if qmeta is None else qmeta
    dims: dict[str, dict[str, list[float]]] = {"topics": {}, "targets": {}}
    for sec in dims:
        for k, v in (cfg.get(sec) or {}).items():
            dims[sec][k] = [f * float(v.get("n", 0)), f * float(v.get("wrong", 0))]
    med = {"n": 0, "wrong": 0}
    med_by: dict[str, dict[str, list[int]]] = {"topics": {}, "targets": {}}
    for e in first_attempts(events):
        qm = qmeta.get(e["qid"])
        if not qm:
            continue                       # KMLE 문항만(USMLE · 영상은 과목 이름 체계가 다르다)
        g = 0.5 ** (_age(e.get("day") or e.get("t", ""), today) / HALF_LIFE_DAYS)
        bad = 0 if e.get("ok") else 1
        med["n"] += 1
        med["wrong"] += bad
        for sec, key in (("topics", qm[0]), ("targets", qm[1])):
            if not key:
                continue
            c = dims[sec].setdefault(key, [0.0, 0.0])
            c[0] += g
            c[1] += g * bad
            r = med_by[sec].setdefault(key, [0, 0])
            r[0] += 1
            r[1] += bad
    for sec in dims:
        new = _shrunk(dims[sec], m, lo, hi)
        cur = out.setdefault(sec, {}) or {}
        for k, wv in new.items():
            ent = dict(cur.get(k) or {"n": 0, "wrong": 0})
            ent["weight"] = wv
            ent["medkos_n"], ent["medkos_wrong"] = med_by[sec].get(k, [0, 0])
            cur[k] = ent
        out[sec] = cur
    out["live"] = {"asof": today, "exam_factor": round(f, 3), "medkos_first_attempts": med["n"],
                   "medkos_wrong": med["wrong"]}
    return out


def effective_cfg(today: str | None = None) -> dict:
    """루틴 배분 · 앱 번들이 쓰는 가중치 — 시험 집계에 지금까지의 내 풀이를 반영한 것."""
    return live_weights(load_weights(), load_events(), today or kst_today())


def kst_today() -> str:
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime("%Y-%m-%d")


def topic_weight(cfg: dict, topic: str) -> float:
    t = (cfg.get("topics") or {}).get(topic)
    return float(t["weight"]) if t else 1.0


def _seed(day: str, s: str) -> int:
    return int(hashlib.sha256(f"{day}|{s}".encode()).hexdigest()[:8], 16)


def target_weight(cfg: dict, target: str) -> float:
    t = (cfg.get("targets") or {}).get(target or "")
    return float(t["weight"]) if t else 1.0


def allocate(cfg: dict, total: int, day: str, points: list[dict] | None = None,
             used: Counter | None = None) -> tuple[dict[str, dict[str, int]], dict[str, list[dict]]]:
    """({과목: {"base": n, "weak": n}}, {과목: [그날 맡길 판단 지점]}) — 하루 세트 과목(daily_subjects)만.

    기본 칸: 과목마다 고르게(나머지는 날짜 씨앗으로 돌린다 — 같은 과가 늘 더 받지 않게). 가중치를 보지 않는다.
    약점 칸: (1) 실제로 틀린 판단 지점에서 먼저 뽑는다 — 과목 가중치 × 묻는 것 가중치에 비례하는 가중 무작위
             (날짜 씨앗이라 같은 날엔 같은 결과). 약한 과목 · 치료/다음 처치가 더 자주 나오지만 평균 근처 과목의
             오답(예: 소아 13개)도 빠지지 않는다. 다툼(doubt) 있는 지점 · 이미 문항이 된 지점은 뺀다.
             (2) 지점이 모자라면 평균보다 약한 과목(가중치 > 1)부터 가중치 순으로 채운다.
             어느 쪽이든 과목당 하루 WEAK_CAP_PER_SUBJECT 까지.
    """
    subs = list(cfg["daily_subjects"])
    ratio = cfg.get("track_ratio") or {"weak": 0.4, "base": 0.6}
    n_weak = round(total * float(ratio["weak"]))
    n_base = total - n_weak
    out = {s: {"base": 0, "weak": 0} for s in subs}
    picks: dict[str, list[dict]] = {s: [] for s in subs}
    # 기본 칸: 과목 몫(text_weight, 없으면 1)에 비례한 최대 나머지 배분 — 몫이 같으면 날마다 돌아가며(날짜 씨앗) 고르게.
    #   몫은 「영상 반쪽이 채우는 과목은 글을 덜」 같은 구성 조정일 뿐, 성적 가중치가 아니다(기본 칸 = 대조군).
    tw = cfg.get("text_weight") or {}
    share = {s: float(tw.get(s, 1.0)) for s in subs}
    tot = sum(share.values()) or 1.0
    quota = {s: n_base * share[s] / tot for s in subs}
    for s in subs:
        out[s]["base"] = int(quota[s])
    rest = n_base - sum(out[s]["base"] for s in subs)

    def rkey(s: str) -> float:       # 나머지가 큰 과목일수록 먼저(가중 무작위 — 같은 날엔 같은 결과)
        u = (_seed(day, "base|" + s) + 1) / (2 ** 32 + 2)
        return -math.log(u) / max(quota[s] - int(quota[s]), 1e-9)

    for s in sorted(subs, key=lambda s: (rkey(s), s))[:rest]:
        out[s]["base"] += 1
    used = used or Counter()
    # 영상을 읽어야 갈리는 지점(image: true)은 글 칸에 주지 않는다 — 영상 반쪽(points --image)이 맡는다
    pool = [p for p in (points or []) if p.get("topic") in out and not p.get("doubt") and not p.get("image")
            and not used.get(p["id"])]

    def key(p: dict) -> float:     # 가중 무작위 순서(Efraimidis–Spirakis): 가중치가 클수록 앞에 올 확률이 높다
        u = (_seed(day, p["id"]) + 1) / (2 ** 32 + 2)
        return -math.log(u) / (topic_weight(cfg, p["topic"]) * target_weight(cfg, p.get("target", "")))

    left = n_weak
    for p in sorted(pool, key=lambda p: (key(p), p["id"])):
        if not left:
            break
        s = p["topic"]
        if out[s]["weak"] < WEAK_CAP_PER_SUBJECT:
            out[s]["weak"] += 1
            picks[s].append(p)
            left -= 1
    w = {s: topic_weight(cfg, s) for s in subs}
    by_w = sorted(subs, key=lambda s: (-w[s], s))
    while left:
        moved = False
        for s in by_w:
            if left and out[s]["weak"] < WEAK_CAP_PER_SUBJECT:
                out[s]["weak"] += 1
                left -= 1
                moved = True
        if not moved:              # 과목 수 × 상한보다 칸이 많으면 상한을 넘겨 가중치 순으로
            out[by_w[0]]["weak"] += left
            left = 0
    return out, picks


def _shuffle(xs: list[str], day: str, salt: str) -> list[str]:
    return [x for _, _, x in sorted((_seed(day, f"{salt}|{i}"), i, x) for i, x in enumerate(xs))]


def _spread(keys: list[str], shares: list[float], n: int, day: str, salt: str) -> list[str]:
    """n 칸을 shares 비율로 나눈 이름 목록(최대 나머지, 동점은 날짜 씨앗) — 순서도 날짜 씨앗으로 섞는다."""
    tot = sum(shares) or 1.0
    q = [n * x / tot for x in shares]
    cnt = [int(x) for x in q]
    order = sorted(range(len(keys)), key=lambda i: (-(q[i] - cnt[i]), _seed(day, f"{salt}|{keys[i]}")))
    for i in order[: n - sum(cnt)]:
        cnt[i] += 1
    return _shuffle([k for k, c in zip(keys, cnt) for _ in range(c)], day, salt)


def answer_letters(n: int, day: str) -> list[str]:
    """정답 자리 n 개 — A~E 가 고르게(차이 ≤ 1), 날짜 씨앗으로 섞는다(규칙 5: 정답이 앞쪽에 몰리지 않게)."""
    return _spread(list(LETTERS), [1.0] * 5, n, day, "ans")


def slots(cfg: dict, total: int, day: str, points: list[dict] | None = None,
          used: Counter | None = None) -> list[dict]:
    """하루 글 문항의 칸 목록 — [{subject, track, weak_point, target, answer, (concept, decision, trap)}].

    묻는 것: 약점 판단 지점이 있는 칸은 그 지점의 target, 지점 없는 약점 칸은 치료 · 다음 처치(그 시험에서 가장 많이 갈림),
    기본 칸은 target_mix(진단 30 % …), 법규 · 예방 과목은 그 과목의 묻는 방식. 정답 자리는 세트 전체에서 고르게."""
    alloc, picks = allocate(cfg, total, day, points, used)
    mix = cfg.get("target_mix") or {"진단": 0.3, "치료": 0.3, "다음 처치": 0.15, "검사 선택": 0.15, "감별": 0.05, "기전": 0.05}
    n_mixed = sum(a["base"] for s, a in alloc.items() if s not in SUBJECT_TARGET)
    base_targets = _spread(list(mix), [float(v) for v in mix.values()], n_mixed, day, "tgt")
    out: list[dict] = []
    k = 0
    for s in cfg["daily_subjects"]:
        a = alloc[s]
        got = picks.get(s, [])
        for i in range(a["weak"]):
            if i < len(got):
                p = got[i]
                out.append(dict(subject=s, track="weak", weak_point=p["id"],
                                target=p.get("target") or SUBJECT_TARGET.get(s, ""),
                                concept=p.get("concept", ""), decision=p.get("decision", ""), trap=p.get("trap", "")))
            else:
                out.append(dict(subject=s, track="weak", weak_point=None,
                                target=SUBJECT_TARGET.get(s) or PREFERRED_TARGETS[i % len(PREFERRED_TARGETS)]))
        for _ in range(a["base"]):
            if s in SUBJECT_TARGET:
                t = SUBJECT_TARGET[s]
            else:
                t = base_targets[k]
                k += 1
            out.append(dict(subject=s, track="base", weak_point=None, target=t))
    for sl, ans in zip(out, answer_letters(len(out), day)):
        sl["answer"] = ans
    return out


def image_points(points: list[dict] | None = None, used: Counter | None = None) -> list[dict]:
    """영상 반쪽에 넘길 약점 판단 지점 — image: true · 다툼 없음 · 아직 문항이 안 된 것."""
    used = used_points() if used is None else used
    return [p for p in (load_points() if points is None else points)
            if p.get("image") and not p.get("doubt") and not used.get(p["id"])]


def plan_json(total: int, day: str, cfg: dict | None = None) -> str:
    cfg = cfg or effective_cfg(day)
    return json.dumps({"day": day, "total": total, "slots": slots(cfg, total, day, load_points(), used_points())},
                      ensure_ascii=False, indent=1)


def plan_text(total: int, day: str, cfg: dict | None = None) -> str:
    cfg = cfg or effective_cfg(day)
    sl = slots(cfg, total, day, load_points(), used_points())
    tw = cfg.get("targets") or {}
    pref = ", ".join(f"{k} ×{v['weight']}" for k, v in sorted(tw.items(), key=lambda z: -z[1]["weight"]))
    nb = sum(1 for x in sl if x["track"] == "base")
    lines = [f"# 오늘({day}) 글 문항 {total} — ⚖️ 기본 {nb} · 🎯 약점 {len(sl) - nb}  (영상 반쪽은 exam-builder 영상 루틴이 따로 낸다)",
             "# 칸마다 frontmatter track · (지점이 있으면) weak_point · design.target(묻는 것) · answer(정답 자리)를 그대로 쓴다.",
             "# 쓰기 규칙(CLAUDE.md 「두 칸 학습」 — 린트가 본다): 갈린 조건에서 묻기(design.switch) · 검사값은 판단에 쓰일 때만 ·",
             "#   보기는 이름만(「단독」「입증된」 같은 수식어 ✗) · 발문은 정상 소견 · 배경까지 실제 시험 길이로.",
             f"# 묻는 것 가중(약점 칸 참고): {pref}",
             ""]
    for s in cfg["daily_subjects"]:
        mine = [x for x in sl if x["subject"] == s]
        if not mine:
            continue
        lines.append(f"{s:24s} 기본 {sum(1 for x in mine if x['track'] == 'base')} · 약점 "
                     f"{sum(1 for x in mine if x['track'] == 'weak')}  (가중치 {topic_weight(cfg, s):.2f})")
        for x in mine:
            mark = "🎯" if x["track"] == "weak" else "⚖️"
            if x.get("weak_point"):
                lines.append(f"    {mark} [{x['target'] or '-'}] 정답 {x['answer']} · {x['weak_point']} {x.get('concept', '')} — {x.get('decision', '')}")
                if x.get("trap"):
                    lines.append(f"       갈린 곳: {x['trap']}")
            elif x["track"] == "weak":
                lines.append(f"    {mark} [{x['target']}] 정답 {x['answer']} · (판단 지점 소진) 이 과목의 {x['target']} 문항 — weak_point 없이 track: weak")
            else:
                lines.append(f"    {mark} [{x['target']}] 정답 {x['answer']}")
    off = [k for k in (cfg.get("topics") or {}) if k not in cfg["daily_subjects"] and k != "Other"]
    if off:
        lines.append("")
        lines.append("# 하루 세트 밖 과목(가중치는 기록만): " + ", ".join(off))
    return "\n".join(lines)


def load_events(path: Path = EVENTS) -> list[dict]:
    """학습 기록 — 폴더면 learning_log.load_all(조각 + 옛 파일, eid 합집합), 파일이면 그 파일(시험 · --events)."""
    import learning_log as ll
    path = Path(path)
    if path.is_dir():
        return ll.load_all(path)
    if not path.exists():
        return []
    d = json.loads(path.read_text(encoding="utf-8"))
    return d.get("events", d) if isinstance(d, dict) else d


def track_stats(events: list[dict]) -> dict[str, dict[str, int]]:
    """칸별 첫 풀이 정답 수 — 문항(qid)마다 처음 푼 기록만 센다(다시 풀기는 학습 효과가 섞인다).
    weak · base 만 센다 — 오늘의 학습 집중 과목 자리(track "focus", 2026-12-11)는 대조 설계 밖이라 빠진다
    (live_weights 는 track 을 보지 않으므로 focus 첫 풀이도 가중치에는 들어간다 — test_focus_mode 가 앱과 맞춰 본다)."""
    out = {t: {"n": 0, "ok": 0} for t in TRACKS}
    for e in first_attempts(events):
        t = e.get("track")
        if t in out:
            out[t]["n"] += 1
            out[t]["ok"] += 1 if e.get("ok") else 0
    return out


def stats_text(st: dict) -> str:
    rows = []
    for t, lab in (("weak", "🎯 약점 칸"), ("base", "⚖️ 기본 칸")):
        n, ok = st[t]["n"], st[t]["ok"]
        rows.append(f"{lab}: {ok}/{n}" + (f" ({ok / n:.0%})" if n else ""))
    enough = all(st[t]["n"] >= MIN_COMPARE for t in TRACKS)
    rows.append("비교 가능" if enough else f"아직 비교하지 않는다 — 두 칸 모두 첫 풀이 {MIN_COMPARE}문항 이상일 때")
    return "\n".join(rows)


def check() -> list[str]:
    errs: list[str] = []
    cfg = load_weights()
    r = cfg.get("track_ratio") or {}
    if abs(float(r.get("weak", 0)) + float(r.get("base", 0)) - 1.0) > 1e-9:
        errs.append("track_ratio weak + base 는 1 이어야 한다")
    lo, hi = cfg.get("clip") or (0.5, 2.0)
    for sec in ("topics", "targets"):
        for k, v in (cfg.get(sec) or {}).items():
            if not lo <= float(v["weight"]) <= hi:
                errs.append(f"{sec}.{k} 가중치 {v['weight']} 가 clip 밖")
    errs += combined_findings(cfg)
    ids = Counter(p["id"] for p in load_points())
    errs += [f"판단 지점 id 중복: {i}" for i, n in ids.items() if n > 1]
    for p in load_points():
        for f in ("id", "topic", "concept", "decision"):
            if not str(p.get(f, "") or "").strip():
                errs.append(f"{p.get('id', '?')}: {f} 비어 있음")
    for i in used_points():
        if i not in ids:
            errs.append(f"문항의 weak_point {i} 가 판단 지점 목록에 없다")
    return errs


def combined_findings(cfg: dict) -> list[str]:
    """시험이 여럿일 때(2026-11-29 1학기 추가) — topics 의 n · wrong 이 Σ 시험 weight × 몫(s1 · s2 …)과 같고,
    weight 가 그 합으로 낸 값(_shrunk)과 같은지. 몫이 없는 과목만 있으면(시험 하나) 건너뛴다."""
    errs: list[str] = []
    sw = {str(s.get("id", "")): float(s.get("weight", 1.0)) for s in cfg.get("sources") or []}
    keys = {"s1": sw.get("imjp-2026-1"), "s2": sw.get("imjp-2026-2")}
    topics = cfg.get("topics") or {}
    if not any(k in v for v in topics.values() for k in keys):
        return errs
    for k, v in topics.items():
        for i, f in enumerate(("n", "wrong")):
            want = sum((keys[s] or 0.0) * float(v[s][i]) for s in keys if s in v)
            if abs(want - float(v[f])) > 0.02:
                errs.append(f"topics.{k}.{f} {v[f]} ≠ Σ 시험 weight × 몫 {want:.2f}")
    lo, hi = cfg.get("clip") or (0.5, 2.0)
    redo = _shrunk({k: [float(v["n"]), float(v["wrong"])] for k, v in topics.items()}, float(cfg.get("shrink_m", 10)), lo, hi)
    for k, v in topics.items():
        if abs(redo[k] - float(v["weight"])) > 0.011:
            errs.append(f"topics.{k}.weight {v['weight']} ≠ 합친 숫자로 낸 값 {redo[k]}")
    return errs


def question_findings(meta: dict) -> list[tuple[str, str, str]]:
    """lint_questions.py 용 — track · weak_point 형식."""
    out: list[tuple[str, str, str]] = []
    t = meta.get("track")
    wp = meta.get("weak_point")
    if t is not None and t not in TRACKS:
        out.append(("ERROR", "track", f"track 은 {' · '.join(TRACKS)} 중 하나다(지금 {t!r})."))
    if wp is not None:
        if t != "weak":
            out.append(("ERROR", "weak-point-track", "weak_point 가 있는 문항은 track: weak 이어야 한다."))
        if str(wp) not in known_point_ids():
            out.append(("ERROR", "weak-point-unknown", f"weak_point {wp} 가 content/weak_points/ 에 없다."))
    if t in TRACKS and str(meta.get("date", "") or "") >= WRITE_RULES_FROM:
        out += write_rule_findings(meta)
    return out


# 규칙 3 — 보기에 붙은 한정 · 근거 수식어(실제 시험 보기는 약 · 처치 · 진단 이름만, 평균 7자)
CHOICE_QUALIFIER = re.compile(r"(단독|만으로|입증된|입증|권고되는|반드시|즉시|우선적으로|항상|절대|만 시행|만 투여)")
CHOICE_MAX = 25          # 보기 한 개 글자 수(공백 제외) 상한 — 실제 시험 보기 평균 7자 · MedKOS 12자(2026-11-29 비교)
STEM_MIN = 180           # 증례 발문 글자 수(공백 제외) 하한 — 실제 시험 중앙값 246 · MedKOS 157


def _nospace(x) -> int:
    return len(re.sub(r"\s+", "", str(x or "")))


def write_rule_findings(meta: dict) -> list[tuple[str, str, str]]:
    """두 칸 글 문항 쓰기 규칙(2026-11-29 임의총 형식 비교) — 형식 신호라 WARN."""
    out: list[tuple[str, str, str]] = []
    topic = str(meta.get("topic") or "")
    d = meta.get("design") if isinstance(meta.get("design"), dict) else {}
    chs = [re.sub(r"^[A-E][.)]\s*", "", str(c)) for c in meta.get("choices") or []]
    bad = [c for c in chs if CHOICE_QUALIFIER.search(c)]
    if bad:
        out.append(("WARN", "choice-qualifier", f"보기에 한정 · 근거 수식어가 있다({bad[0]!r}) — 보기는 이름만 쓰고 조건은 발문에 둔다(규칙 3)."))
    long_ = [c for c in chs if _nospace(c) > CHOICE_MAX]
    if long_:
        out.append(("WARN", "choice-long", f"보기가 {CHOICE_MAX}자를 넘는다({long_[0][:20]!r}…) — 실제 시험 보기는 이름 하나다(규칙 3)."))
    if topic not in SUBJECT_TARGET and _nospace(meta.get("stem", "")) < STEM_MIN:
        out.append(("WARN", "stem-short", f"발문 {_nospace(meta.get('stem', ''))}자 — 실제 시험 증례는 중앙값 246자다. 병력 · 진찰의 "
                                          f"정상 소견 · 배경을 넣어 정보를 골라 읽게 한다(규칙 2, {STEM_MIN}자 이상)."))
    labs = [str(x.get("name", "")) for x in meta.get("labs") or [] if isinstance(x, dict)]
    if labs:
        used = " ".join(str(f.get("item", "")) for f in d.get("findings") or [] if isinstance(f, dict))
        if not any(n and n in used for n in labs):
            out.append(("WARN", "labs-unused", f"검사값 {len(labs)}개가 design.findings 어디에도 안 쓰였다 — 판단에 쓰이지 않으면 "
                                               "빼거나, 쓰인다면 역할(key · rule_out · management)을 적는다(규칙 2)."))
    if meta.get("track") == "weak" and meta.get("weak_point") and not d.get("switch"):
        out.append(("WARN", "switch-missing", "약점 판단 지점 문항에 design.switch 가 없다 — 그 지점에서 무엇이 바뀌면 답이 "
                                              "바뀌는지(갈린 조건)를 적는다(규칙 1)."))
    return out


def set_findings(metas: list[dict]) -> list[str]:
    """날짜별 두 칸 글 세트 구성(규칙 4 · 5 · 2) — 진단형 몫 · 정답 자리 · 검사값 몫. 10문항 이상인 날만."""
    by: dict[str, list[dict]] = {}
    for m in metas:
        dte = str(m.get("date", "") or "")
        if m.get("track") in TRACKS and dte >= WRITE_RULES_FROM:
            by.setdefault(dte, []).append(m)
    out: list[str] = []
    for dte, ms in sorted(by.items()):
        n = len(ms)
        if n < 10:
            continue
        tg = Counter(str((m.get("design") or {}).get("target") or "") for m in ms if isinstance(m.get("design"), dict))
        if tg.get("진단", 0) / n < 0.2:
            out.append(f"{dte}: 진단형 {tg.get('진단', 0)}/{n} — 20 % 이상(실제 시험 30 %, 규칙 4)")
        ans = Counter(str(m.get("answer", "")).strip().upper()[:1] for m in ms)
        cnt = [ans.get(x, 0) for x in LETTERS]
        if max(cnt) - min(cnt) > 1:
            out.append(f"{dte}: 정답 자리 {dict(zip(LETTERS, cnt))} — 차이 1 이하로(규칙 5, plan 의 정답 자리대로)")
        nl = sum(1 for m in ms if m.get("labs"))
        if nl / n > 0.7:
            out.append(f"{dte}: 검사값 있는 문항 {nl}/{n} — 실제 시험은 약 54 %(규칙 2)")
    return out


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[1])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("plan")
    p.add_argument("--total", type=int, default=16, help="글 문항 수(하루 32 중 글 16 — 영상 16은 exam-builder)")
    p.add_argument("--day", default=None, help="YYYY-MM-DD(KST). 기본 오늘")
    p.add_argument("--json", action="store_true", help="칸 목록을 JSON 으로")
    q = sub.add_parser("points", help="판단 지점 목록 — --image 면 영상 반쪽(exam-builder)에 넘길 것만")
    q.add_argument("--image", action="store_true")
    q.add_argument("--json", action="store_true")
    sub.add_parser("stats")
    sub.add_parser("check")
    a = ap.parse_args(argv)
    if a.cmd == "plan":
        day = a.day or kst_today()
        print(plan_json(a.total, day) if a.json else plan_text(a.total, day))
    elif a.cmd == "points":
        pts = image_points() if a.image else load_points()
        if a.json:
            print(json.dumps([{k: p.get(k) for k in ("id", "topic", "target", "concept", "decision", "trap")} for p in pts],
                             ensure_ascii=False, indent=1))
        else:
            for x in pts:
                print(f"{x['id']} [{x.get('topic')} · {x.get('target') or '-'}] {x.get('concept')} — {x.get('decision')}")
            print(f"# {len(pts)}개")
    elif a.cmd == "stats":
        ev = load_events()
        print(stats_text(track_stats(ev)))
        cfg = live_weights(load_weights(), ev, kst_today())
        lv = cfg["live"]
        print()
        print(f"가중치({lv['asof']}) — 시험 근거 ×{lv['exam_factor']} · MedKOS 첫 풀이 {lv['medkos_first_attempts']}"
              f"(오답 {lv['medkos_wrong']})")
        for sec in ("topics", "targets"):
            for k, v in sorted(cfg[sec].items(), key=lambda z: -z[1]["weight"]):
                print(f"  {k:24s} {v['weight']:.2f}  시험 {v.get('wrong', 0)}/{v.get('n', 0)} · MedKOS {v['medkos_wrong']}/{v['medkos_n']}")
    else:
        errs = check()
        for e in errs:
            print("ERROR", e)
        print(f"weak_track check: 오류 {len(errs)}")
        return 1 if errs else 0
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
