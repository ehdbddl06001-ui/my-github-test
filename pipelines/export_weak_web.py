"""
export_weak_web.py — 가중치 → docs/weights.js (앱 「🎯 약점 칸」이 읽는다).

가중치 = pipelines/weak_weights.yaml(시험 집계) + 내 MedKOS 첫 풀이(state/learning_sync/ 학습 기록 — learning_log.load_all)를
weak_track.live_weights 로 합친 것. 집계 숫자만 싣는다 — 시험 문항 · 문항별 정답은 이 저장소에 없다.
도는 곳: publish.py 번들(루틴 게시 때) · .github/workflows/weak-weights.yml(학습 기록이 들어올 때 · 매일 새벽).
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from weak_track import HALF_LIFE_DAYS, ROOT, effective_cfg, first_attempts, load_events, question_meta  # noqa: E402

OUT = ROOT / "docs" / "weights.js"


def payload(cfg: dict, answers: list | None = None) -> dict:
    src = (cfg.get("sources") or [{}])[-1]
    return {
        "ratio": {k: float(v) for k, v in (cfg.get("track_ratio") or {"weak": 0.4, "base": 0.6}).items()},
        "topics": {k: float(v["weight"]) for k, v in (cfg.get("topics") or {}).items()},
        "targets": {k: float(v["weight"]) for k, v in (cfg.get("targets") or {}).items()},
        "source": f"{src.get('name', '')} ({src.get('date', '')})".strip(),
        "live": cfg.get("live") or {},
        # 앱이 문항을 풀 때마다 같은 계산(liveWeights)을 하도록 시험 집계 숫자와 규칙 값을 함께 싣는다(문항 원문 없음)
        "exam": {"date": str(src.get("date", "")),
                 "topics": {k: [v.get("n", 0), v.get("wrong", 0)] for k, v in (cfg.get("topics") or {}).items() if v.get("n")},
                 "targets": {k: [v.get("n", 0), v.get("wrong", 0)] for k, v in (cfg.get("targets") or {}).items() if v.get("n")}},
        "m": float(cfg.get("shrink_m", 10)),
        "clip": [float(x) for x in (cfg.get("clip") or (0.5, 2.0))],
        "halfLife": HALF_LIFE_DAYS,
        # 서버에 모인 KMLE 첫 풀이 [qid, 맞음 1/틀림 0, 날짜, 시각] — 앱이 이 기기 기록과 qid 로 합친다(같은 문항을 두 번 세지 않게).
        # state/learning_sync/ 학습 기록에 이미 있는 기록의 일부다(새로 드러나는 정보 없음).
        "medkos": answers or [],
    }


def server_answers() -> list:
    qm = question_meta()
    return [[e["qid"], 1 if e.get("ok") else 0, str(e.get("day") or "")[:10], str(e.get("t") or "")]
            for e in first_attempts(load_events()) if e["qid"] in qm]


def main() -> int:
    js = ("/* 자동 생성 — pipelines/export_weak_web.py (원본 pipelines/weak_weights.yaml). 손으로 고치지 않는다. */\n"
          "window.MEDKOS_WEIGHTS = " + json.dumps(payload(effective_cfg(), server_answers()), ensure_ascii=False, indent=1) + ";\n")
    if OUT.exists() and OUT.read_text(encoding="utf-8") == js:
        print("weights.js — 변경 없음")
        return 0
    OUT.write_text(js, encoding="utf-8")
    print(f"weights.js — {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
