"""sync_blender_tracks.py — Blender 시네마 렌더 결과(추적 좌표·길이·포스터 시점)를 lesions.yaml 에 옮긴다.

build_blender_surgical_cinema.py 가 렌더할 때마다 ``<frames-dir>/<case>_tracks.json`` 을 남긴다
(모든 프레임을 투영한 뒤 1 px 이내로 솎아 낸 web track + 영상 길이·poster_t).
이 스크립트는 그 묶음을 ``content/atlas/lesions.yaml`` 의 같은 ``video:`` 블록에 결정론적으로 적는다
— 손으로 좌표를 옮기지 않는다(AGENTS.md: deterministic work goes through pipelines).

바꾸는 줄은 셋뿐이고 나머지 YAML(주석·순서·라벨)은 그대로 둔다:
  duration: <초>   poster_t: <0~1>   각 annotation 의 track: [[u, x%, y%], ...]

사용 예:
  python pipelines/sync_blender_tracks.py C:/Users/user/work/_cinema18/*_tracks.json
  python pipelines/sync_blender_tracks.py --check <bundles...>   # 고칠 것이 남았으면 exit 1
  python pipelines/sync_blender_tracks.py --selftest
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LESIONS = ROOT / "content" / "atlas" / "lesions.yaml"
MAX_ERR_PX = 1.0


def _indent(line: str) -> int:
    return len(line) - len(line.lstrip(" "))


def fmt_num(v: float, nd: int) -> str:
    s = f"{float(v):.{nd}f}".rstrip("0").rstrip(".")
    if s in ("-0", ""):
        s = "0"
    return s if "." in s else s + ".0"


def fmt_track(track: list[list[float]]) -> str:
    return "[" + ", ".join(
        f"[{fmt_num(t, 4)}, {fmt_num(x, 2)}, {fmt_num(y, 2)}]" for t, x, y in track
    ) + "]"


def view_block(lines: list[str], video: str) -> tuple[int, int]:
    """[start, end) line range of the blender mapping that owns ``video: <video>``."""
    hits = [i for i, ln in enumerate(lines) if ln.strip() == f"video: {video}"]
    if len(hits) != 1:
        raise ValueError(f"video '{video}' 는 lesions.yaml 에 정확히 한 번 나와야 함 (찾은 수 {len(hits)})")
    start = hits[0]
    ind = _indent(lines[start])
    end = start + 1
    while end < len(lines):
        ln = lines[end]
        if ln.strip() and _indent(ln) < ind:
            break
        end += 1
    return start, end


def apply_bundle(text: str, bundle: dict) -> tuple[str, list[str]]:
    nl = "\r\n" if "\r\n" in text else "\n"  # keep the checkout's line endings (autocrlf)
    lines = text.replace("\r\n", "\n").split("\n")
    start, end = view_block(lines, bundle["video"])
    changes: list[str] = []
    ind = " " * _indent(lines[start])

    def set_scalar(key: str, val: str) -> None:
        for i in range(start, end):
            if _indent(lines[i]) == len(ind) and lines[i].lstrip().startswith(f"{key}:"):
                new = f"{ind}{key}: {val}"
                if lines[i] != new:
                    changes.append(f"{key}: {lines[i].strip()[len(key) + 1:].strip()} -> {val}")
                    lines[i] = new
                return
        raise ValueError(f"{bundle['video']}: '{key}:' 줄 없음")

    set_scalar("duration", fmt_num(bundle["duration"], 3))
    set_scalar("poster_t", fmt_num(bundle["poster_t"], 4))

    want = {a["id"]: a for a in bundle["annotations"]}
    seen: set[str] = set()
    i = start
    while i < end:
        m = re.match(r'^(\s*)- id: "?([^"\s]+)"?\s*$', lines[i])
        if m and m.group(2) in want:
            aid = m.group(2)
            a_ind = len(m.group(1)) + 2
            j = i + 1
            while j < end and (not lines[j].strip() or _indent(lines[j]) >= a_ind):
                if _indent(lines[j]) == a_ind and lines[j].lstrip().startswith("track:"):
                    ann = want[aid]
                    err = float(ann.get("track_check", {}).get("max_err_px", 0.0))
                    if err > MAX_ERR_PX:
                        raise ValueError(f"{bundle['video']} {aid}: track 오차 {err:.2f}px > {MAX_ERR_PX}px")
                    new = f"{' ' * a_ind}track: {fmt_track(ann['track'])}"
                    if lines[j] != new:
                        changes.append(f"{aid}.track -> {len(ann['track'])} keys (≤{err:.2f}px)")
                        lines[j] = new
                    seen.add(aid)
                    break
                j += 1
        i += 1
    missing = sorted(set(want) - seen)
    if missing:
        raise ValueError(f"{bundle['video']}: lesions.yaml 에 없는 annotation id {missing}")
    return nl.join(lines), changes


def selftest() -> None:
    doc = "\n".join([
        "  - id: x",
        "    blender:",
        "      views:",
        "        - id: a",
        "          video: assets/a.mp4",
        "          duration: 6.0",
        "          poster_t: 0.7",
        "          annotations:",
        '            - id: "p1"',
        "              en: P",
        "              track: [[0.0, 1.0, 2.0]]",
        "        - id: b",
        "          video: assets/b.mp4",
        "          duration: 6.0",
        "          poster_t: 0.5",
        "          annotations:",
        '            - id: "p1"',
        "              track: [[0.0, 9.0, 9.0]]",
        "",
    ])
    bundle = {"video": "assets/a.mp4", "duration": 18.0, "poster_t": 0.69213,
              "annotations": [{"id": "p1", "track": [[0.0, 10.123, 20.0], [0.99768, 11.0, 21.5]],
                               "track_check": {"max_err_px": 0.3}}]}
    out, ch = apply_bundle(doc, bundle)
    assert "          duration: 18.0" in out and "          poster_t: 0.6921" in out, out
    assert "              track: [[0.0, 10.12, 20.0], [0.9977, 11.0, 21.5]]" in out, out
    assert "              track: [[0.0, 9.0, 9.0]]" in out, "other view must stay untouched"
    assert len(ch) == 3, ch
    again, ch2 = apply_bundle(out, bundle)
    assert again == out and not ch2, "idempotent"
    crlf, ch3 = apply_bundle(doc.replace("\n", "\r\n"), bundle)
    assert crlf == out.replace("\n", "\r\n") and len(ch3) == 3, "CRLF preserved"
    bad = dict(bundle, annotations=[{"id": "zz", "track": [[0, 1, 1]]}])
    try:
        apply_bundle(doc, bad)
        raise AssertionError("unknown id must fail")
    except ValueError:
        pass
    worse = dict(bundle, annotations=[dict(bundle["annotations"][0], track_check={"max_err_px": 1.5})])
    try:
        apply_bundle(doc, worse)
        raise AssertionError(">1px must fail")
    except ValueError:
        pass
    print("sync_blender_tracks selftest OK")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("bundles", nargs="*", type=Path)
    ap.add_argument("--lesions", type=Path, default=LESIONS)
    ap.add_argument("--check", action="store_true", help="쓰지 않고, 바뀔 것이 있으면 exit 1")
    ap.add_argument("--selftest", action="store_true")
    args = ap.parse_args()
    if args.selftest:
        selftest()
        return 0
    if not args.bundles:
        ap.error("tracks JSON 묶음을 하나 이상 주거나 --selftest")
    text = args.lesions.read_text(encoding="utf-8")
    all_changes: list[str] = []
    for bp in args.bundles:
        bundle = json.loads(bp.read_text(encoding="utf-8"))
        text, ch = apply_bundle(text, bundle)
        print(f"[sync] {bundle['video']}: {bundle['frames']} frames @ {bundle['fps']} fps = {bundle['duration']} s, "
              f"worst {bundle.get('max_err_px', 0):.3f}px, {len(ch)} change(s)")
        all_changes += ch
    if args.check:
        if all_changes:
            print("\n".join(f"  - {c}" for c in all_changes))
            return 1
        return 0
    if all_changes:
        args.lesions.write_text(text, encoding="utf-8")
    print(f"[sync] lesions.yaml {'updated' if all_changes else 'already in sync'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
