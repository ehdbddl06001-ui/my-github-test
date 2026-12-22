#!/usr/bin/env python3
"""test_tracks_sync.py — 여러 트랙 암호화 자동 동기화(tracks-sync.js) · 교차 링크 · 넓은 화면 UI 회귀 시험.

보는 것:
  1. docs/tracks-sync.js 에 리터럴 색상이 없는가, SW(sw.js) 캐시와 버전(?v=)이 전 HTML 과 맞는가.
  2. synckey.js -> tracks-sync.js -> 페이지 앱 스크립트 로딩 순서가 모든 동기화 페이지에서 맞는가.
  3. papers ↔ 연구 워크벤치/유전체학, atlas3d ↔ 홈 #extTracks, 넓은 화면 그리드 클래스가 빠져 있지 않은가.
  4. <tracks-sync-core> 순수 병합(교환·멱등·묘비·최신값)과 AES-256-GCM 암복호화(Node)가 정확한가.
node 가 없으면(PC) JS 실행 시험은 건너뛰고 Actions(tests.yml) 에서 돈다.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DOCS = ROOT / "docs"
COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(")


class WiringAndUi(unittest.TestCase):
    def test_tracks_sync_has_no_literal_colors(self):
        text = (DOCS / "tracks-sync.js").read_text(encoding="utf-8")
        self.assertEqual([m.group(0) for m in COLOR.finditer(text)], [])

    def test_sw_precaches_tracks_sync_and_versions_match(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        self.assertIn('"./tracks-sync.js"', sw)
        m = re.search(r'const VERSION = "medkos-v(\d+)"', sw)
        self.assertIsNotNone(m)
        ver = m.group(1)
        htmls = ("index.html", "ailab.html", "ailab-basics.html", "atlas3d.html",
                 "genomics.html", "papers.html", "research.html", "search.html", "whatsnew.html")
        for name in htmls:
            html = (DOCS / name).read_text(encoding="utf-8")
            vs = re.findall(r'\?v=(\d+)', html)
            self.assertTrue(vs, f"{name}: ?v= 없음")
            self.assertEqual(set(vs), {ver}, f"{name}: sw.js VERSION({ver}) 과 다른 ?v={set(vs)}")

    def test_script_order_on_synced_pages(self):
        pages = [
            ("index.html", "app.js", True),
            ("ailab-basics.html", "ailab-basics-app.js", True),
            ("genomics.html", "genomics-app.js", False),
            ("papers.html", "papers-app.js", True),
            ("atlas3d.html", "atlas3d-app.js", True),
            ("research.html", "research-app.js", True),
        ]
        for page, app, key_before_sync in pages:
            html = (DOCS / page).read_text(encoding="utf-8")
            i_key = html.index('src="synckey.js')
            i_sync = html.index('src="tracks-sync.js')
            i_app = html.index(f'src="{app}')
            self.assertLess(i_sync, i_app, f"{page}: tracks-sync.js 는 {app} 보다 먼저")
            if key_before_sync:
                self.assertLess(i_key, i_sync, f"{page}: synckey.js 는 tracks-sync.js 보다 먼저")
            else:
                self.assertLess(i_app, i_key, f"{page}: test_ink 계약(genomics-app < synckey) 유지")

    def test_p3_links_and_wide_layout_classes_wired(self):
        papers_js = (DOCS / "papers-app.js").read_text(encoding="utf-8")
        for needle in ("medkos_ailab_branches", "data-to-branch", "data-to-gx", "data-to-research", "paper-grid", "MEDKOS_TRACKS_SYNC"):
            self.assertIn(needle, papers_js, needle)

        atlas_js = (DOCS / "atlas3d-app.js").read_text(encoding="utf-8")
        for needle in ("medkos_atlas3d_meta", "saveAtlasMeta", "MEDKOS_TRACKS_SYNC", "medkos:tracks-sync"):
            self.assertIn(needle, atlas_js, needle)

        app_js = (DOCS / "app.js").read_text(encoding="utf-8")
        for needle in ("medkos_atlas3d_meta", "3D 아틀라스", "medkos_research", "도전! 논문 준비", "MEDKOS_TRACKS_SYNC", "medkos:tracks-sync"):
            self.assertIn(needle, app_js, needle)

        style_css = (DOCS / "style.css").read_text(encoding="utf-8")
        for needle in ("--page-w:1240px", ".paper-grid", ".paper:has(details[open])", ".sync-pill"):
            self.assertIn(needle, style_css, needle)

        gx_css = (DOCS / "genomics.css").read_text(encoding="utf-8")
        gx_js = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        for needle in ("gx-threads-grid", "gx-parts-grid", "gx-study", "gx-aside"):
            self.assertIn(needle, gx_css, needle)
            self.assertIn(needle, gx_js, needle)
        self.assertIn(".gx-paper .gx-aside{display:none}", gx_css)

        ab_css = (DOCS / "ailab-basics.css").read_text(encoding="utf-8")
        ab_js = (DOCS / "ailab-basics-app.js").read_text(encoding="utf-8")
        for needle in ("ab-lab-split", "ab-lab-guide", "MEDKOS_TRACKS_SYNC"):
            self.assertIn(needle, ab_js if needle == "MEDKOS_TRACKS_SYNC" else ab_css, needle)


class SyncPace(unittest.TestCase):
    """느린 동기화 — 퀴즈 진행 · 읽던 자리가 올릴 때마다 커밋을 하나씩 남기지 않게(2026-12-18)."""

    def test_progress_saves_wake_sync_slowly(self):
        sessions = (DOCS / "sessions.js").read_text(encoding="utf-8")
        put = sessions[sessions.index("function put(kind,value)"):sessions.index("function get(kind)")]
        self.assertIn("if (sameValue(current[kind],value)) return true;", put, "같은 값이면 다시 쓰지 않는다")
        self.assertIn("touch(null,null,true)", put, "진행 저장은 느린 동기화로 깨운다")
        sync = (DOCS / "tracks-sync.js").read_text(encoding="utf-8")
        self.assertIn("scheduleSync(!!detail.lazy)", sync)
        self.assertIn("if (document.hidden) flushPending();", sync, "화면을 떠날 때 기다리던 변경을 올린다")

    def test_pace_rules(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        sync = (DOCS / "tracks-sync.js").read_text(encoding="utf-8")
        pace = sync.split("/* <sync-pace> */")[1].split("/* </sync-pace> */")[0]
        sessions = (DOCS / "sessions.js").read_text(encoding="utf-8")
        score = sessions.split("/* <sessions-core> */")[1].split("/* </sessions-core> */")[0]
        script = pace + score + r"""
const a = require('assert').strict;
a.ok(LAZY_MS >= 60000 && LAZY_MS > FAST_MS * 20);
a.deepEqual(nextSyncPlan("", true), { kind: "lazy", ms: LAZY_MS });
a.equal(nextSyncPlan("lazy", true), null);          // 느린 변경이 이어져도 예약을 미루지 않는다
a.equal(nextSyncPlan("fast", true), null);          // 곧 올라갈 예약에 얹힌다
a.deepEqual(nextSyncPlan("lazy", false), { kind: "fast", ms: FAST_MS });   // 손으로 고친 것은 바로
a.deepEqual(nextSyncPlan("", false), { kind: "fast", ms: FAST_MS });
const v = { type: "paper", id: "p", scroll: 300 };
a.ok(sameValue({ at: "x", value: v }, { type: "paper", id: "p", scroll: 300 }));
a.ok(!sameValue({ at: "x", value: v }, { ...v, scroll: 301 }));
a.ok(sameValue(undefined, null) && sameValue({ at: "x", value: null }, undefined));
a.ok(!sameValue(undefined, v) && !sameValue({ at: "x", value: v }, null));
"""
        r = subprocess.run([node, "-"], input=script, capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)


class TracksSyncCore(unittest.TestCase):
    def test_merge_commutativity_tombstones_and_encryption(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        src = (DOCS / "tracks-sync.js").read_text(encoding="utf-8")
        a, b = src.index("/* <tracks-sync-core>"), src.index("/* </tracks-sync-core> */")
        core = src[a:b]
        script = (
            "if (typeof globalThis.crypto === 'undefined') { globalThis.crypto = require('crypto').webcrypto; }\n"
            + core
            + r"""
(async () => {
  const devA = {
    v: 1, u: "2026-12-09T10:00:00Z",
    basics: {
      cards: {
        c1: { read: true, mission: false, quiz: 2, n: 3, wrong: [1], at: "2026-12-09T09:00:00Z" },
        c2: { read: true, mission: true, quiz: 3, n: 3, wrong: [], at: "2026-12-09T10:00:00Z" }
      },
      last: "c1",
      meta: { done: 1, stars: 2, total: 26, updated: "2026-12-09T09:00:00Z" }
    },
    ideas: { c1: "A idea", c2: "stale idea" },
    ideasT: { c1: "2026-12-09T10:00:00Z", c2: "2026-12-09T08:00:00Z" },
    branches: ["branch-keep", "branch-del", "branch-readd"],
    branchAdd: { "branch-keep": "2026-12-09T08:00:00Z", "branch-del": "2026-12-09T08:00:00Z", "branch-readd": "2026-12-09T10:00:00Z" },
    branchDel: { "branch-readd": "2026-12-09T09:00:00Z" },
    checks: { "c1:0": true, "c2:0": true },
    checksT: { "c1:0": "2026-12-09T08:00:00Z", "c2:0": "2026-12-09T10:00:00Z" },
    genomics: {
      ch: { ch01: { read: "2026-12-09", ask: { "0": "y" } } },
      chT: { ch01: { read: "2026-12-09T09:00:00Z", ask: { "0": "2026-12-09T08:00:00Z" } } },
      labs: { dnatopo: true },
      draft: { p01: "my question" },
      draftT: { p01: "2026-12-09T10:00:00Z" },
      copied: { p01: "2026-12-09" },
      meta: { read: 1, total: 18, updated: "2026-12-09T09:00:00Z" }
    },
    papers: {
      p1: { text: "keep note", updated: "2026-12-09T09:00:00Z" },
      p2: { text: "old note", updated: "2026-12-09T08:00:00Z" },
      p3: { text: "resurrected", updated: "2026-12-09T10:00:00Z" }
    },
    paperDel: { p3: "2026-12-09T09:00:00Z" },
    atlas: {
      prog: { l1: { star: true, done: false } },
      progT: { l1: "2026-12-09T08:00:00Z" },
      meta: { done: 0, star: 1, total: 20, quizOk: 1, quizTotal: 2, updated: "2026-12-09T08:00:00Z" }
    },
    research: {
      checks: { "paper-prep-01:w:0": true },
      checksT: { "paper-prep-01:w:0": "2026-12-09T10:00:00Z" },
      draft: { "paper-prep-01": "A draft" },
      draftT: { "paper-prep-01": "2026-12-09T10:00:00Z" },
      papers: { "paper-prep-01": { rp1: { id: "rp1", title: "Paper 1", date: "2026-12-01", note: "n1", added: "2026-12-09T10:00:00Z" } } },
      paperDel: {},
      active: "paper-prep-01",
      meta: { done: 1, total: 22, missionDone: 1, missionTotal: 4, paperCount: 1, mainId: "paper-prep-01", updated: "2026-12-09T10:00:00Z" }
    }
  };
  const devB = {
    v: 1, u: "2026-12-09T10:30:00Z",
    basics: {
      cards: {
        c1: { read: false, mission: true, quiz: 3, n: 3, wrong: [], at: "2026-12-09T10:30:00Z" }
      },
      last: "c2",
      meta: { done: 2, stars: 6, total: 26, updated: "2026-12-09T10:30:00Z" }
    },
    ideas: { c1: "older B" },
    ideasT: { c1: "2026-12-09T09:00:00Z", c2: "2026-12-09T09:30:00Z" },
    branches: ["branch-B"],
    branchAdd: { "branch-B": "2026-12-09T09:00:00Z" },
    branchDel: { "branch-del": "2026-12-09T09:30:00Z" },
    checks: { "c1:0": false },
    checksT: { "c1:0": "2026-12-09T09:30:00Z" },
    genomics: {
      ch: { ch01: { read: "2026-12-09", ask: { "0": "n" } }, ch04: { read: "2026-12-09" } },
      chT: { ch01: { read: "2026-12-09T09:00:00Z", ask: { "0": "2026-12-09T10:30:00Z" } }, ch04: { read: "2026-12-09T10:30:00Z" } },
      labs: { rnafold: true },
      draft: {},
      draftT: {},
      copied: {},
      meta: { read: 2, total: 18, updated: "2026-12-09T10:30:00Z" }
    },
    papers: { p1: { text: "older p1", updated: "2026-12-09T08:00:00Z" } },
    paperDel: { p2: "2026-12-09T10:30:00Z" },
    atlas: {
      prog: { l1: { star: true, done: true }, l2: { star: false, done: true } },
      progT: { l1: "2026-12-09T10:30:00Z", l2: "2026-12-09T10:30:00Z" },
      meta: { done: 2, star: 1, total: 20, quizOk: 3, quizTotal: 4, lastId: "l2", lastTitle: "Test", updated: "2026-12-09T10:30:00Z" }
    },
    research: {
      checks: { "paper-prep-01:m1:0": true },
      checksT: { "paper-prep-01:m1:0": "2026-12-09T10:30:00Z" },
      draft: { "paper-prep-01": "older B draft" },
      draftT: { "paper-prep-01": "2026-12-09T09:00:00Z" },
      papers: { "paper-prep-02": { rp2: { id: "rp2", title: "Paper 2", date: "2026-12-02", note: "n2", added: "2026-12-09T10:30:00Z" } } },
      paperDel: { "paper-prep-01": { rp1: "2026-12-09T09:00:00Z" } },
      active: "paper-prep-02",
      meta: { done: 2, total: 22, missionDone: 1, missionTotal: 4, paperCount: 2, mainId: "paper-prep-01", updated: "2026-12-09T10:30:00Z" }
    }
  };

  const ab = mergeTracks(devA, devB);
  const ba = mergeTracks(devB, devA);
  const idem = mergeTracks(ab, ab);
  const env = await seal(ab, "secret-key-test");
  const dec = await unseal(env, "secret-key-test");
  let wrongRejected = false;
  try { await unseal(env, "wrong-key"); } catch (e) { wrongRejected = true; }

  console.log(JSON.stringify({
    commute: sameState(ab, ba),
    idempotent: sameState(ab, idem),
    roundtrip: sameState(ab, dec),
    wrongRejected,
    cipherLeaksPlaintext: env.ct.includes("my question") || env.ct.includes("resurrected"),
    envFields: [env.v, env.alg, typeof env.iv, typeof env.ct, env.n],
    basicsC1: ab.basics.cards.c1,
    ideas: ab.ideas,
    branches: ab.branches,
    checks: ab.checks,
    gxAsk: ab.genomics.ch.ch01.ask["0"],
    gxLabs: Object.keys(ab.genomics.labs).sort(),
    papers: Object.keys(ab.papers).sort(),
    paperP1: ab.papers.p1.text,
    atlasDone: ab.atlas.meta.done,
    atlasL1: ab.atlas.prog.l1,
    rsChecks: Object.keys(ab.research.checks).sort(),
    rsDraft: ab.research.draft["paper-prep-01"],
    rsPapers: [Object.keys(ab.research.papers["paper-prep-01"] || {}), Object.keys(ab.research.papers["paper-prep-02"] || {})],
    rsActive: ab.research.active
  }));
})();
"""
        )
        r = subprocess.run([node, "-"], input=script, capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertTrue(out["commute"])
        self.assertTrue(out["idempotent"])
        self.assertTrue(out["roundtrip"])
        self.assertTrue(out["wrongRejected"])
        self.assertFalse(out["cipherLeaksPlaintext"])
        self.assertEqual(out["envFields"][:2], [1, "A256GCM"])
        self.assertTrue(out["basicsC1"]["read"] and out["basicsC1"]["mission"])
        self.assertEqual(out["basicsC1"]["quiz"], 3)
        self.assertEqual(out["basicsC1"]["wrong"], [])
        self.assertEqual(out["ideas"], {"c1": "A idea"})
        self.assertEqual(out["branches"], ["branch-readd", "branch-B", "branch-keep"])
        self.assertEqual(out["checks"], {"c2:0": True})
        self.assertEqual(out["gxAsk"], "n")
        self.assertEqual(out["gxLabs"], ["dnatopo", "rnafold"])
        self.assertEqual(out["papers"], ["p1", "p3"])
        self.assertEqual(out["paperP1"], "keep note")
        self.assertEqual(out["atlasDone"], 2)
        self.assertEqual(out["atlasL1"], {"star": True, "done": True})
        self.assertEqual(out["rsChecks"], ["paper-prep-01:m1:0", "paper-prep-01:w:0"])
        self.assertEqual(out["rsDraft"], "A draft")
        self.assertEqual(out["rsPapers"], [["rp1"], ["rp2"]])
        self.assertEqual(out["rsActive"], "paper-prep-02")


if __name__ == "__main__":
    unittest.main(verbosity=1)
