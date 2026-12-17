"""두 칸 학습(🎯 약점 · ⚖️ 기본, 2026-11-29) — 배분 · 판단 지점 · 꼬리표 · 앱 덩이.

  python pipelines/test_weak_track.py
node 가 없으면(PC) 앱 덩이 실행 시험은 건너뛴다 — Actions(tests.yml)에서 돈다.
"""
from __future__ import annotations

import datetime
import json
import shutil
import subprocess
import sys
import unittest
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import weak_track as W  # noqa: E402
import export_weak_web as X  # noqa: E402

ROOT = W.ROOT


def _cfg(**over):
    cfg = {"track_ratio": {"weak": 0.4, "base": 0.6},
           "daily_subjects": ["A", "B", "C", "D"],
           "topics": {"A": {"weight": 1.5}, "B": {"weight": 1.1}, "C": {"weight": 0.9}, "D": {"weight": 0.6}},
           "targets": {"치료": {"weight": 1.2}, "진단": {"weight": 0.7}}}
    cfg.update(over)
    return cfg


class ImagingSetDay(unittest.TestCase):
    """영상 반쪽 문항의 created = 세트의 한국 날짜(2026-11-30) — 새벽 세트가 UTC 전날로 찍혀 기본 칸에서 그날 글 문항 뒤로 밀렸다."""

    def test_created_is_set_day_not_utc_date(self):
        import export_imaging_web as I
        self.assertEqual(I.set_day({"date": "2026-11-29",
                                    "run_id": "20261129T203052Z_일일영상_2026-11-30_16units_16q_ca2b603d"}), "2026-11-30")
        self.assertEqual(I.set_day({"date": "2026-09-13"}), "2026-09-13")
        recs = I.load_records()
        if any(r["run_id"].startswith("20261129T203052Z_") for r in recs):
            self.assertEqual({r["created"] for r in recs if r["run_id"].startswith("20261129T203052Z_")}, {"2026-11-30"})


def _pts(spec):
    return [{"id": f"wp.t.{s}{i}", "topic": s, "target": t, "concept": "c", "decision": "d"}
            for s, n, t in spec for i in range(n)]


class Allocate(unittest.TestCase):
    def test_counts_ratio_and_base_spread(self):
        cfg = _cfg()
        alloc, _ = W.allocate(cfg, 32, "2026-12-01", [], Counter())
        self.assertEqual(sum(a["base"] + a["weak"] for a in alloc.values()), 32)
        self.assertEqual(sum(a["weak"] for a in alloc.values()), round(32 * 0.4))
        base = [a["base"] for a in alloc.values()]
        self.assertLessEqual(max(base) - min(base), 1)                      # 기본 칸은 가중치를 안 본다
        self.assertTrue(all(a["weak"] <= W.WEAK_CAP_PER_SUBJECT for a in alloc.values()) or
                        sum(a["weak"] for a in alloc.values()) > W.WEAK_CAP_PER_SUBJECT * 4)

    def test_points_first_and_exclusions(self):
        cfg = _cfg()
        pts = _pts([("A", 3, "치료"), ("D", 3, "진단"), ("Z", 5, "치료")])   # Z = 하루 세트 밖
        pts[0]["doubt"] = True
        used = Counter({pts[1]["id"]: 1})
        alloc, picks = W.allocate(cfg, 10, "2026-12-01", pts, used)
        got = [p["id"] for v in picks.values() for p in v]
        self.assertNotIn(pts[0]["id"], got)                                 # 다툼 있는 지점 제외
        self.assertNotIn(pts[1]["id"], got)                                 # 이미 문항이 된 지점 제외
        self.assertFalse(any(i.startswith("wp.t.Z") for i in got))          # 하루 세트 밖 과목 제외
        for s, v in picks.items():
            self.assertLessEqual(len(v), alloc[s]["weak"])
        self.assertEqual(sum(a["weak"] for a in alloc.values()), 4)

    def test_weighted_sampling_prefers_weak_subjects(self):
        cfg = _cfg()
        pts = _pts([("A", 10, "치료"), ("D", 10, "진단")])
        c = Counter()
        d = datetime.date(2026, 1, 1)
        for i in range(120):
            _, picks = W.allocate(cfg, 5, (d + datetime.timedelta(days=i)).isoformat(), pts, Counter())
            for s, v in picks.items():
                c[s] += len(v)
        self.assertGreater(c["A"], c["D"] * 2)                              # 1.5×1.2 대 0.6×0.7
        self.assertGreater(c["D"], 0)                                       # 약한 쪽도 언젠가는 나온다

    def test_deterministic_per_day(self):
        cfg = _cfg()
        pts = _pts([("A", 5, "치료"), ("B", 5, "진단"), ("C", 5, "치료")])
        a = W.allocate(cfg, 20, "2026-12-03", pts, Counter())
        b = W.allocate(cfg, 20, "2026-12-03", pts, Counter())
        self.assertEqual(json.dumps(a, sort_keys=True, ensure_ascii=False), json.dumps(b, sort_keys=True, ensure_ascii=False))

    def test_repo_plan_runs(self):
        txt = W.plan_text(16, "2026-12-01")              # 하루 32 = 글 16(여기) + 영상 16(exam-builder)
        self.assertIn("기본 10", txt)
        self.assertIn("약점 6", txt)
        js = json.loads(W.plan_json(16, "2026-12-01"))
        self.assertEqual(len(js["slots"]), 16)


class Slots(unittest.TestCase):
    """글 칸 — 묻는 것(규칙 4) · 정답 자리(규칙 5) · 과목 몫 · 영상 지점 넘기기(2026-11-29 「다 개선」)."""
    def test_answers_even_and_targets_mixed(self):
        cfg = _cfg(target_mix={"진단": 0.3, "치료": 0.3, "다음 처치": 0.2, "검사 선택": 0.2})
        for i in range(30):
            day = (datetime.date(2026, 12, 1) + datetime.timedelta(days=i)).isoformat()
            sl = W.slots(cfg, 16, day, [], Counter())
            self.assertEqual(len(sl), 16)
            c = Counter(x["answer"] for x in sl)
            self.assertLessEqual(max(c.get(k, 0) for k in "ABCDE") - min(c.get(k, 0) for k in "ABCDE"), 1)
            base = [x["target"] for x in sl if x["track"] == "base"]
            self.assertGreaterEqual(base.count("진단"), 2)          # 기본 10 × 30 %
            self.assertTrue(all(x["target"] in ("치료", "다음 처치") for x in sl if x["track"] == "weak"))
        self.assertEqual(W.slots(cfg, 16, "2026-12-01", [], Counter()), W.slots(cfg, 16, "2026-12-01", [], Counter()))

    def test_subject_target_and_text_weight(self):
        cfg = _cfg(daily_subjects=["A", "B", "Medical Law"], text_weight={"Medical Law": 3.0, "B": 0.5})
        c = Counter()
        for i in range(60):
            day = (datetime.date(2026, 1, 1) + datetime.timedelta(days=i)).isoformat()
            for x in W.slots(cfg, 10, day, [], Counter()):
                if x["track"] == "base":
                    c[x["subject"]] += 1
                if x["subject"] == "Medical Law":
                    self.assertEqual(x["target"], "법규")
        self.assertGreater(c["Medical Law"], c["A"] * 2)
        self.assertGreater(c["A"], c["B"])

    def test_image_points_go_to_image_half(self):
        pts = _pts([("A", 3, "치료")])
        pts[0]["image"] = True
        _, picks = W.allocate(_cfg(), 10, "2026-12-01", pts, Counter())
        got = [p["id"] for v in picks.values() for p in v]
        self.assertNotIn(pts[0]["id"], got)
        self.assertEqual([p["id"] for p in W.image_points(pts, Counter())], [pts[0]["id"]])
        self.assertEqual(W.image_points(pts, Counter({pts[0]["id"]: 1})), [])

    def test_imaging_cards_in_question_meta(self):
        qm = W.question_meta()
        img = [k for k in qm if k.startswith("imaging-")]
        self.assertTrue(img)                                     # 국시형 영상 카드도 KMLE 과목으로 센다
        self.assertTrue(all(qm[k][0] and not any("가" <= ch <= "힣" for ch in qm[k][0]) for k in img))


class WriteRules(unittest.TestCase):
    def _m(self, **over):
        m = {"track": "base", "date": "2026-12-01", "topic": "Cardiology", "stem": "가" * 200,
             "choices": ["A. 아스피린", "B. 헤파린", "C. 와파린", "D. 클로피도그렐", "E. 티카그렐러"],
             "labs": [{"name": "CK"}], "design": {"target": "진단", "findings": [{"item": "CK", "role": "key"}]}}
        m.update(over)
        return {c for _, c, _ in W.question_findings(m)}

    def test_clean_passes(self):
        self.assertEqual(self._m(), set())
        self.assertEqual(self._m(date="2026-11-01", stem="짧다"), set())        # 규칙 시작 전 문항은 안 본다

    def test_each_rule(self):
        self.assertIn("choice-qualifier", self._m(choices=["A. 이뇨제 단독", "B. b", "C. c", "D. d", "E. e"]))
        self.assertIn("choice-long", self._m(choices=["A. " + "가" * 30, "B. b", "C. c", "D. d", "E. e"]))
        self.assertIn("stem-short", self._m(stem="45세 남자가 흉통으로 왔다."))
        self.assertNotIn("stem-short", self._m(stem="연구 설계는?", topic="Preventive Medicine"))
        self.assertIn("labs-unused", self._m(design={"target": "진단", "findings": [{"item": "흉통", "role": "key"}]}))
        wp = sorted(W.known_point_ids())[0]
        self.assertIn("switch-missing", self._m(track="weak", weak_point=wp))
        self.assertNotIn("switch-missing", self._m(track="weak", weak_point=wp,
                                                   design={"target": "진단", "findings": [{"item": "CK"}], "switch": {"choice": "B"}}))

    def test_set_findings(self):
        ms = [{"track": "base", "date": "2026-12-01", "answer": "A", "labs": [1], "design": {"target": "치료"}} for _ in range(10)]
        w = " ".join(W.set_findings(ms))
        self.assertIn("진단형", w)
        self.assertIn("정답 자리", w)
        self.assertIn("검사값", w)
        ok = [{"track": "base", "date": "2026-12-01", "answer": "ABCDE"[i % 5], "labs": [1] if i < 5 else [],
               "design": {"target": "진단" if i < 3 else "치료"}} for i in range(10)]
        self.assertEqual(W.set_findings(ok), [])


class LiveWeights(unittest.TestCase):
    """내 풀이로 가중치 갱신 — 첫 풀이만 · 시험 근거는 반감기로 줄어든다."""
    CFG = {"shrink_m": 10, "clip": [0.5, 2.0], "sources": [{"date": "2026-11-27"}],
           "topics": {"A": {"weight": 1.0, "n": 20, "wrong": 8}, "B": {"weight": 1.0, "n": 20, "wrong": 8}},
           "targets": {"치료": {"weight": 1.0, "n": 20, "wrong": 8}}}
    QM = {f"a{i}": ("A", "치료") for i in range(30)} | {f"b{i}": ("B", "진단") for i in range(30)}

    def _ev(self, qid, ok, day="2026-11-28", t="1"):
        return {"kind": "answer", "qid": qid, "ok": ok, "day": day, "t": day + t}

    def test_no_events_keeps_exam(self):
        out = W.live_weights(self.CFG, [], "2026-11-27", self.QM)
        self.assertEqual(out["topics"]["A"]["weight"], out["topics"]["B"]["weight"])
        self.assertEqual(out["live"]["medkos_first_attempts"], 0)

    def test_my_wrong_answers_raise_weight(self):
        ev = [self._ev(f"a{i}", False) for i in range(15)] + [self._ev(f"b{i}", True) for i in range(15)]
        out = W.live_weights(self.CFG, ev, "2026-11-29", self.QM)
        self.assertGreater(out["topics"]["A"]["weight"], 1.2)
        self.assertLess(out["topics"]["B"]["weight"], 0.8)
        self.assertEqual(out["topics"]["A"]["medkos_n"], 15)
        self.assertIn("진단", out["targets"])                                  # 시험에 없던 축도 기록에서 생긴다

    def test_only_first_attempt_counts(self):
        ev = [self._ev("a1", True, t="1")] + [self._ev("a1", False, t=str(k)) for k in range(2, 9)]
        out = W.live_weights(self.CFG, ev, "2026-11-29", self.QM)
        self.assertEqual((out["topics"]["A"]["medkos_n"], out["topics"]["A"]["medkos_wrong"]), (1, 0))

    def test_exam_fades(self):
        self.assertAlmostEqual(W.live_weights(self.CFG, [], "2027-01-26", self.QM)["live"]["exam_factor"], 0.5, places=2)
        # 시험은 B 가 강하다고 했는데 MedKOS 에서 B 를 계속 틀린다 — 시험이 옅어질수록 내 기록 쪽으로 간다
        cfg = dict(self.CFG, topics={"A": {"weight": 1, "n": 20, "wrong": 14}, "B": {"weight": 1, "n": 20, "wrong": 2}})
        fresh = W.live_weights(cfg, [self._ev(f"b{i}", False, day="2026-11-27") for i in range(10)],
                               "2026-11-27", self.QM)["topics"]["B"]["weight"]
        later = W.live_weights(cfg, [self._ev(f"b{i}", False, day="2027-03-27") for i in range(10)],
                               "2027-03-27", self.QM)["topics"]["B"]["weight"]
        self.assertLess(fresh, 0.9)
        self.assertGreater(later, fresh + 0.1)

    def test_non_kmle_ignored(self):
        out = W.live_weights(self.CFG, [self._ev("usmle-1", False)], "2026-11-29", self.QM)
        self.assertEqual(out["live"]["medkos_first_attempts"], 0)


class StatsAndLint(unittest.TestCase):
    def test_first_attempt_only(self):
        ev = [{"kind": "answer", "qid": "q1", "ok": False, "track": "weak", "t": "2026-12-01T01"},
              {"kind": "answer", "qid": "q1", "ok": True, "track": "weak", "t": "2026-12-02T01"},
              {"kind": "answer", "qid": "q2", "ok": True, "track": "base", "t": "2026-12-01T02"},
              {"kind": "answer", "qid": "q3", "ok": True, "t": "2026-12-01T03"},
              {"kind": "view", "qid": "q4"}]
        self.assertEqual(W.track_stats(ev), {"weak": {"n": 1, "ok": 0}, "base": {"n": 1, "ok": 1}})

    def test_repo_config_valid(self):
        self.assertEqual(W.check(), [])

    def test_two_exams_combined_and_newest_counts_more(self):
        cfg = W.load_weights()
        ids = [s["id"] for s in cfg["sources"]]
        self.assertEqual(ids[-1], "imjp-2026-2")                                  # 최신 시험이 마지막(날짜 기준)
        sw = {s["id"]: s["weight"] for s in cfg["sources"]}
        self.assertGreater(sw["imjp-2026-2"], sw["imjp-2026-1"])                   # 사용자: 최신에 더
        bad = dict(cfg, topics=dict(cfg["topics"]))
        k = next(iter(bad["topics"]))
        bad["topics"][k] = dict(bad["topics"][k], n=float(bad["topics"][k]["n"]) + 5)
        self.assertTrue(any("Σ 시험 weight" in e for e in W.combined_findings(bad)))

    def test_question_findings(self):
        ok_id = sorted(W.known_point_ids())[0]
        self.assertEqual(W.question_findings({"track": "weak", "weak_point": ok_id}), [])
        self.assertEqual(W.question_findings({}), [])
        codes = {c for _, c, _ in W.question_findings({"track": "heavy"})}
        self.assertIn("track", codes)
        codes = {c for _, c, _ in W.question_findings({"track": "base", "weak_point": "wp.none"})}
        self.assertEqual(codes, {"weak-point-track", "weak-point-unknown"})

    def test_points_carry_no_exam_numbers(self):
        # 공개 저장소 — 판단 지점에 시험 교시 · 문항 번호를 남기지 않는다
        import re
        for p in W.load_points():
            blob = " ".join(str(v) for v in p.values())
            self.assertIsNone(re.search(r"\d교시|\d+번 문항|[1-4]-\d{1,2}\b", blob), p["id"])


LW_EV = ([{"kind": "answer", "qid": f"a{i}", "ok": i % 3 == 0, "day": f"2026-12-{1 + i:02d}",
            "t": f"2026-12-{1 + i:02d}T0"} for i in range(12)]
         + [{"kind": "answer", "qid": f"b{i}", "ok": True, "day": "2026-11-30", "t": "2026-11-30T0"} for i in range(5)]
         + [{"kind": "answer", "qid": "a0", "ok": False, "day": "2026-12-19", "t": "2026-12-19T9"}])   # 다시 풀기 — 안 센다
LW_JS = X.payload(LiveWeights.CFG)


class WebBundle(unittest.TestCase):
    def test_weights_js_shape(self):
        # 내용은 학습 기록에 따라 매일 바뀐다(weak-weights.yml) — 모양과 범위만 본다
        js = (ROOT / "docs" / "weights.js").read_text(encoding="utf-8")
        body = json.loads(js[js.index("=") + 1:].strip().rstrip(";"))
        self.assertEqual(set(body), {"ratio", "topics", "targets", "source", "live", "exam", "m", "clip", "halfLife", "medkos"})
        self.assertTrue(all(len(a) == 4 and a[1] in (0, 1) for a in body["medkos"]))
        self.assertEqual(body["halfLife"], W.HALF_LIFE_DAYS)
        self.assertAlmostEqual(sum(body["ratio"].values()), 1.0)
        for sec in ("topics", "targets"):
            self.assertTrue(body[sec])
            self.assertTrue(all(0.5 <= v <= 2.0 for v in body[sec].values()))

    def test_app_wiring(self):
        app = (ROOT / "docs" / "app.js").read_text(encoding="utf-8")
        html = (ROOT / "docs" / "index.html").read_text(encoding="utf-8")
        learn = (ROOT / "docs" / "learn.js").read_text(encoding="utf-8")
        self.assertIn("LEARN.onAnswer(q, chosenIdx, ok, trackOf(q)", app)   # 뒤에 풀이 신호(sig)가 붙는다(2026-12-11)
        g = app.index("function grade(")
        self.assertIn("reorderRest();", app[g:g + 1500])
        self.assertIn('<option value="mix">', html)
        self.assertIn('<option value="weak">', html)
        self.assertIn('<script src="weights.js"></script>', html)
        self.assertIn("track ? { track } : {}", learn)
        self.assertIn("export_weak_web.py", (ROOT / "pipelines" / "publish.py").read_text(encoding="utf-8"))

    def test_app_block_runs(self):
        app = (ROOT / "docs" / "app.js").read_text(encoding="utf-8")
        a, b = app.index("/* <subject-balance>"), app.index("/* </subject-balance> */")
        c, d = app.index("/* <weak-track>"), app.index("/* </weak-track> */")
        block = app[a:b] + "\n" + app[c:d]
        self.assertNotIn("$(", app[c:d])                                   # DOM 없이 도는 덩이
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        qs = [{"id": f"h{i}", "subject": "Heavy", "design": {"target": "치료"}} for i in range(30)] + \
             [{"id": f"l{i}", "subject": "Light", "design": {"target": "진단"}} for i in range(30)]
        Wt = {"topics": {"Heavy": 1.5, "Light": 0.6}, "targets": {"치료": 1.2, "진단": 0.7}}
        ev = [{"kind": "answer", "qid": "q1", "ok": False, "track": "weak", "t": "1"},
              {"kind": "answer", "qid": "q1", "ok": True, "track": "weak", "t": "2"},
              {"kind": "answer", "qid": "q2", "ok": True, "track": "base", "t": "1"}]
        script = (block + ";const qs=" + json.dumps(qs) + ";const W=" + json.dumps(Wt, ensure_ascii=False) + ";"
                  "const w1=weakOrder(qs,W,'2026-12-01').map(q=>q.id),w2=weakOrder(qs,W,'2026-12-01').map(q=>q.id);"
                  "const base=balanceBySubject(qs,{},'2026-12-01');"
                  "const mx=mixTracks(weakOrder(qs,W,'2026-12-01'),base);"
                  "const b5=base.slice(0,5),wq=qs.find(q=>!b5.includes(q));"   # 기본 칸에 없는 문항 하나 — 겹치면 한 번만 나와 5가 된다(CI 실측)
                  "const short=mixTracks([wq],b5);"
                  "const lw=liveWeights(" + json.dumps(LW_JS, ensure_ascii=False) + "," + json.dumps(LW_EV) + ","
                  + json.dumps(LiveWeights.QM, ensure_ascii=False) + ",'2026-12-20');"
                  "console.log(JSON.stringify({w1,w2,mx:mx.map(x=>[x.q.id,x.track]),short:short.map(x=>x.track),"
                  "st:trackStats(" + json.dumps(ev) + "),lw:{topics:lw.topics,targets:lw.targets}}));")
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual(out["w1"], out["w2"])                              # 같은 날 같은 순서
        self.assertGreater(sum(x.startswith("h") for x in out["w1"][:20]), 13)   # 무거운 쪽이 앞에 많다
        ids = [x[0] for x in out["mx"]]
        self.assertEqual(len(ids), len(set(ids)))                           # 한 문항은 한 번
        self.assertEqual(len(ids), 60)
        self.assertEqual(Counter(t for _, t in out["mx"][:10]), Counter({"weak": 4, "base": 6}))
        self.assertEqual(out["short"].count("weak"), 1)                     # 한쪽이 바닥나면 다른 쪽으로
        self.assertEqual(len(out["short"]), 6)
        self.assertEqual(out["st"], W.track_stats(ev))                      # JS ↔ Python 같은 규칙
        py = W.live_weights(LiveWeights.CFG, LW_EV, "2026-12-20", LiveWeights.QM)
        for sec in ("topics", "targets"):                                   # 풀 때마다 앱이 하는 계산 = 루틴 계산
            self.assertEqual(set(out["lw"][sec]), set(py[sec]))
            for k, v in py[sec].items():
                self.assertAlmostEqual(out["lw"][sec][k], v["weight"], delta=0.011, msg=f"{sec}.{k}")

    def test_today_session(self):
        # 오늘의 학습(2026-12-09) — 복습 예정은 덱의 40 % 까지, 나머지는 두 칸으로 엮은 새 문항. 한쪽이 모자라면 다른 쪽으로 채운다.
        app = (ROOT / "docs" / "app.js").read_text(encoding="utf-8")
        html = (ROOT / "docs" / "index.html").read_text(encoding="utf-8")
        a, b = app.index("/* <today-session>"), app.index("/* </today-session> */")
        block = app[a:b]
        self.assertNotIn("$(", block)                                       # DOM 없이 도는 덩이
        self.assertIn('<option value="today">', html)
        for el in ("todayBox", "todayPlan", "todayStartBtn", "todayStreak", "dueStartBtn"):
            self.assertIn(f'id="{el}"', html)
        self.assertIn('if ($("mode").value === "today") {', app)            # buildDeck 이 오늘의 학습 덱을 짠다
        self.assertIn('mode === "unsolved" || mode === "today" || TRACK_MODES.includes(mode)', app)
        self.assertIn("if (x.track) deckTrack[x.q.id] = x.track;", app)     # 복습 문항에는 칸을 붙이지 않는다(첫 풀이 비교에 안 섞임)
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        due = [{"id": f"d{i}"} for i in range(10)]
        fresh = [{"q": {"id": f"n{i}"}, "track": "weak" if i % 5 in (0, 3) else "base"} for i in range(20)]
        fresh.insert(1, {"q": {"id": "d0"}, "track": "base"})               # 복습에 든 문항이 새 문항 쪽에도 있으면 한 번만
        script = (block + ";const due=" + json.dumps(due) + ",fresh=" + json.dumps(fresh) + ";"
                  "const assert=require('node:assert/strict'),day='2026-12-10';"
                  "assert(reviewPriority('2026-12-09',{confWrong:1},day)>reviewPriority('2026-11-25',{},day));"
                  "assert.equal(overdueDays('2026-11-10',day),30);"
                  "const qs=['cn.a','cn.a','cn.b','cn.c'].map((objective,id)=>({id,objective}));"
                  "assert.deepEqual(clusterDeck('cn.a,cn.b',[qs[1]],qs).map(x=>x.id),[1,2,0]);"
                  "const f=(p)=>p.map(x=>[x.q.id,x.track]);"
                  "console.log(JSON.stringify({a:f(todayPlan(due,fresh,15)),b:f(todayPlan(due.slice(0,2),fresh,15)),"
                  "c:f(todayPlan(due,fresh.slice(0,4),15)),d:f(todayPlan([],[],15)),cnt:todayCounts(todayPlan(due,fresh,15)),"
                  "sizes:TODAY_SIZES,"
                  "s1:studyStreak(['2026-12-09','2026-12-09','2026-12-08','2026-12-07','2026-12-01'],'2026-12-09'),"
                  "s2:studyStreak(['2026-12-08','2026-12-07'],'2026-12-09'),s3:studyStreak(['2026-12-06'],'2026-12-09')}));")
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual([x[0] for x in out["a"][:6]], [f"d{i}" for i in range(6)])   # 복습 먼저 · 오래 밀린 순 · 15 의 40 %
        self.assertEqual(len(out["a"]), 15)
        self.assertEqual(len({x[0] for x in out["a"]}), 15)                           # 한 문항은 한 번
        self.assertEqual(out["a"][6], ["n0", "weak"])                                 # 새 문항은 엮은 순서 · 칸 그대로
        self.assertEqual(out["cnt"]["due"], 6)
        self.assertEqual(out["cnt"]["weak"] + out["cnt"]["base"], 9)
        self.assertEqual(sum(1 for x in out["b"] if x[1] == ""), 2)                   # 복습이 적으면 새 문항으로 채운다
        self.assertEqual(len(out["b"]), 15)
        self.assertEqual(sum(1 for x in out["c"] if x[1] == ""), 10)                  # 새 문항이 모자라면 복습을 더
        self.assertEqual(len(out["c"]), 13)                                           # d0 가 겹쳐 새 문항은 3
        self.assertEqual(out["d"], [])
        self.assertEqual(out["sizes"], {"10": 8, "20": 15, "30": 22})
        self.assertEqual(out["s1"], {"today": 2, "week": 4, "streak": 3})
        self.assertEqual(out["s2"], {"today": 0, "week": 2, "streak": 2})             # 오늘 아직 안 풀었으면 어제까지 이어진 것
        self.assertEqual(out["s3"], {"today": 0, "week": 1, "streak": 0})

    def test_subject_names_are_unified(self):
        # 과목 이름 통일(2026-12-09) — 글 문항(영어) · 영상 카드(한글 + kmleTopic) · 옛 번들(다른 한글)이 한 과목 열쇠로 모인다.
        app = (ROOT / "docs" / "app.js").read_text(encoding="utf-8")
        a, b = app.index("const SUBJ_ALIAS = {"), app.index("const $ = (id)")
        self.assertIn("list.filter((q) => subjCanon(q) === subj)", app)      # 과목을 고르면 열쇠로 거른다
        self.assertIn("o.value = k; o.textContent = `${subjBoth(k)} (${cnt[k]})`;", app)
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        qs = [{"subject": "Cardiology"}, {"subject": "순환기", "kmleTopic": "Cardiology"}, {"subject": "순환기"},
              {"subject": "병리·조직학", "kmleTopic": "Other"}, {"subject": "신경과"}, {"subject": "Surgery"},
              {"subject": "Obstetrics and Gynecology"}, {"subject": "새 과목"}, {}]
        script = (app[a:b] + ";console.log(JSON.stringify(" + json.dumps(qs, ensure_ascii=False)
                  + ".map(q=>[subjCanon(q),subjKo(subjCanon(q))])));")
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual(out[0], out[1])
        self.assertEqual(out[1], out[2])
        self.assertEqual(out[0], ["Cardiology", "순환기"])
        self.assertEqual(out[3], ["Pathology", "병리학"])                    # kmleTopic 「Other」는 쓰지 않는다
        self.assertEqual(out[4], ["Neurology", "신경"])
        self.assertEqual(out[5], ["General Surgery", "외과"])
        self.assertEqual(out[6][0], "Obstetrics & Gynecology")
        self.assertEqual(out[7], ["새 과목", "새 과목"])                      # 표에 없으면 그대로
        self.assertEqual(out[8], ["Other", "기타"])


if __name__ == "__main__":
    unittest.main(verbosity=1)
