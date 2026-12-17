"""test_learning_store.py — 학습 기록 저장 · 동기화(2026-12-11) 회귀 시험. **고정 픽스처만** 쓴다(실제 state/ 를 읽지 않는다).

무엇을 보나
  - 파이썬: 기간 조각 열쇠(chunk_key) · 조각 글(덧붙이기) · 읽는 길 하나(load_all — 옛 파일만 / 옛 파일 + 조각 / 조각만) ·
    수신함 합치기(조각으로 · 옛 파일 안 고침) · 옛 파일 이전(migrate — 무손실 검증 뒤에만 지움) · 다른 읽는 곳(weak_track · traps)
  - 글자 검사(node 없이도): 앱이 기록을 한 길로 읽는가 · 부팅이 저장소를 기다리는가 · 묶어 보내기 · 서비스워커 목록
  - JS(node — 없으면 skip, Actions 에서 돈다): 조각 열쇠가 세 언어에서 같은가 · 서버 함수(가짜 GitHub — 새 프로토콜 · 옛 앱 ·
    409 재시도 · more 나눔 · 버린 사건) · 기기 쪽 순수 함수(pickBatch) · learn.js 동기화가 「안 보낸 것만」 보내는가

실행: python pipelines/test_learning_store.py
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
sys.path.insert(0, str(ROOT / "pipelines"))
import learning_log as ll  # noqa: E402

NODE = shutil.which("node")


def ev(eid, t, day=None, kind="answer", **kw):
    e = {"kind": kind, "qid": kw.pop("qid", "q-" + eid), "ok": kw.pop("ok", False), "eid": eid, "t": t}
    if day is not None:
        e["day"] = day
    e.update(kw)
    return e


KEY_CASES = [
    ev("k1", "2026-12-01T00:00:00Z", "2026-12-01"),
    ev("k2", "2026-12-10T14:59:59Z", "2026-12-10"),
    ev("k3", "2026-12-10T15:00:00Z", "2026-12-11"),           # KST 로 다음 날 — day 가 이긴다
    ev("k4", "2026-12-20T00:00:00Z", "2026-12-20"),
    ev("k5", "2026-12-21T00:00:00Z", "2026-12-21"),
    ev("k6", "2027-01-31T00:00:00Z", "2027-01-31"),
    ev("k7", "2026-12-15T00:00:00Z"),                           # day 없음 → t 앞 10자
    ev("k8", "2026-12-15T00:00:00Z", "2026-1-5"),               # day 모양이 틀림 → t
    ev("k9", "어제", None),                                       # 날을 못 읽음
    ev("k10", "2026-12-05T00:00:00Z", "2026-12-25\n"),          # 줄바꿈이 붙은 day 는 틀린 모양(파이썬 $ 함정)
]
KEY_WANT = ["2026-12-a", "2026-12-a", "2026-12-b", "2026-12-b", "2026-12-c", "2027-01-c",
            "2026-12-b", "2026-12-b", "undated", "2026-12-a"]


def run_node(src: str, module: bool = False):
    args = [NODE] + (["--input-type=module"] if module else []) + ["-e", src]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", cwd=ROOT)
    if r.returncode:
        raise AssertionError(r.stderr)
    return json.loads(r.stdout.strip().splitlines()[-1])


class ChunkKey(unittest.TestCase):
    def test_ten_day_periods_from_day_then_t(self):
        self.assertEqual([ll.chunk_key(e) for e in KEY_CASES], KEY_WANT)
        self.assertEqual(ll.chunk_key(None), "undated")
        self.assertEqual(ll.chunk_path("2026-12-a", Path("x")).name, "events-2026-12-a.json")

    def test_only_chunk_names_are_chunks(self):
        with tempfile.TemporaryDirectory() as d:
            for n in ("events.json", "events-2026-12-a.json", "events-undated.json", "events-2026-12-d.json", "notes.json"):
                Path(d, n).write_text("[]", encoding="utf-8")
            self.assertEqual([p.name for p in ll.chunk_files(Path(d))], ["events-2026-12-a.json", "events-undated.json"])


class ChunkText(unittest.TestCase):
    def test_append_only_adds_new_eids_and_keeps_old_lines(self):
        a, b = ev("a", "2026-12-01T00:00:00Z", "2026-12-01"), ev("b", "2026-12-02T00:00:00Z", "2026-12-02")
        t1, add = ll.append_to_chunk("2026-12-a", "", [a])
        self.assertEqual(add, [a])
        self.assertEqual(t1, ll.render_chunk("2026-12-a", [a]))
        t2, add = ll.append_to_chunk("2026-12-a", t1, [a, b])
        self.assertEqual(add, [b])
        self.assertTrue(t2.startswith(t1[: t1.rfind("\n]}")]))          # 앞의 글은 그대로
        self.assertEqual([e["eid"] for e in json.loads(t2)["events"]], ["a", "b"])
        t3, add = ll.append_to_chunk("2026-12-a", t2, [a, b])
        self.assertEqual((t3, add), (t2, []))                           # 되풀이해도 같다
        empty = ll.render_chunk("2026-12-a", [])
        self.assertEqual(json.loads(empty)["events"], [])
        t4, _ = ll.append_to_chunk("2026-12-a", empty, [a])
        self.assertEqual(json.loads(t4)["events"], [a])

    def test_quotes_inside_text_do_not_fool_the_eid_scan(self):
        memo = ev("m1", "2026-12-01T00:00:00Z", "2026-12-01", kind="memo", text='"eid":"zz" 따옴표')
        t, _ = ll.append_to_chunk("2026-12-a", "", [memo])
        t2, add = ll.append_to_chunk("2026-12-a", t, [ev("zz", "2026-12-01T01:00:00Z", "2026-12-01")])
        self.assertEqual([e["eid"] for e in add], ["zz"])
        self.assertEqual(len(json.loads(t2)["events"]), 2)

    def test_unknown_shape_is_reparsed_never_dropped(self):
        a = ev("a", "2026-12-01T00:00:00Z", "2026-12-01")
        legacy_like = json.dumps({"format": ll.FORMAT, "events": [a]}, indent=0)
        t, add = ll.append_to_chunk("2026-12-a", legacy_like, [ev("b", "2026-12-02T00:00:00Z", "2026-12-02")])
        self.assertEqual([e["eid"] for e in json.loads(t)["events"]], ["a", "b"])
        with self.assertRaises(ValueError):
            ll.append_to_chunk("2026-12-a", "{깨진 파일", [a])


def make_dir(d: Path, legacy=None, chunks=None):
    if legacy is not None:
        (d / "events.json").write_text(json.dumps({"format": ll.FORMAT, "updated": "x", "events": legacy}, separators=(",", ":")),
                                       encoding="utf-8")
    for key, evs in (chunks or {}).items():
        ll.chunk_path(key, d).write_text(ll.render_chunk(key, evs), encoding="utf-8", newline="\n")


A = ev("a", "2026-09-20T00:00:00Z", "2026-09-20")
B = ev("b", "2026-11-01T00:00:00Z", "2026-11-01")
C = ev("c", "2026-12-11T00:00:00Z", "2026-12-11")
D = ev("d", "2026-12-12T00:00:00Z", "2026-12-12")


class LoadAll(unittest.TestCase):
    def test_three_cases_union_without_duplicates(self):
        with tempfile.TemporaryDirectory() as d1, tempfile.TemporaryDirectory() as d2, tempfile.TemporaryDirectory() as d3:
            make_dir(Path(d1), legacy=[C, A, B])                                               # 옛 파일만
            make_dir(Path(d2), legacy=[A, B, C], chunks={"2026-12-b": [C, D], "2026-09-b": [A]})   # 옛 파일 + 조각(겹침)
            make_dir(Path(d3), chunks={"2026-12-b": [D, C], "2026-11-a": [B], "2026-09-b": [A]})  # 조각만
            for d, want in ((d1, "abc"), (d2, "abcd"), (d3, "abcd")):
                got = ll.load_all(Path(d))
                self.assertEqual("".join(e["eid"] for e in got), want, d)               # 시간순 · 겹침 없음
            self.assertEqual(ll.load_all(Path(d1, "없음")), [])
            self.assertEqual([e["eid"] for e in ll.load_chunks(Path(d2))], ["a", "c", "d"])  # 조각만(옛 파일 제외)
            self.assertEqual([e["eid"] for e in ll.load_events_arg(d2)], list("abcd"))    # 폴더
            self.assertEqual([e["eid"] for e in ll.load_events_arg(str(Path(d2, "events.json")))], list("abc"))   # 파일

    def test_other_readers_use_the_same_path(self):
        import traps
        import weak_track
        with tempfile.TemporaryDirectory() as d:
            make_dir(Path(d), legacy=[A, B], chunks={"2026-12-b": [C, B]})
            self.assertEqual([e["eid"] for e in weak_track.load_events(Path(d))], ["a", "b", "c"])
            self.assertEqual(sorted(traps.solve_records(Path(d))), ["q-a", "q-b", "q-c"])
            self.assertEqual(len(traps.solve_records(Path(d))["q-b"]), 1)              # 옛 파일 · 조각에 겹친 것은 한 번
        for name in ("build_books.py", "concept_queue.py", "item_stats.py"):
            src = (ROOT / "pipelines" / name).read_text(encoding="utf-8")
            self.assertNotIn("ll.SYNC_FILE", src, name)                                  # 옛 한 파일을 직접 읽지 않는다
            self.assertIn("ll.load_events_arg(a.events)", src, name)


class InboxAndMigrate(unittest.TestCase):
    def test_inbox_goes_to_chunks_and_legacy_is_untouched(self):
        with tempfile.TemporaryDirectory() as d, tempfile.TemporaryDirectory() as inbox:
            sd = Path(d)
            make_dir(sd, legacy=[A, B])
            before = (sd / "events.json").read_bytes()
            Path(inbox, "x.json").write_text(json.dumps({"events": [B, C, D, {"eid": "bad"}]}), encoding="utf-8")
            self.assertEqual(ll.sync_inbox(sd, Path(inbox)), 2)                          # B 는 옛 파일에 이미 있다
            self.assertEqual((sd / "events.json").read_bytes(), before)
            self.assertEqual([p.name for p in ll.chunk_files(sd)], ["events-2026-12-b.json"])
            self.assertEqual(ll.sync_inbox(sd, Path(inbox)), 0)                          # 멱등
            self.assertEqual([e["eid"] for e in ll.load_all(sd)], list("abcd"))

    def test_migrate_is_lossless_and_only_then_deletes(self):
        with tempfile.TemporaryDirectory() as d:
            sd = Path(d)
            make_dir(sd, legacy=[A, B, C], chunks={"2026-12-b": [C, D]})
            want = [e["eid"] for e in ll.load_all(sd)]
            plan = ll.migrate(sd)
            self.assertEqual(plan["plan"], {"2026-09-b": 1, "2026-11-a": 1})               # C 는 이미 조각에 있다
            self.assertTrue((sd / "events.json").exists())                               # 계획만 — 아무것도 안 바꿈
            self.assertEqual(len(ll.chunk_files(sd)), 1)
            r = ll.migrate(sd, apply=True)
            self.assertIn("검증 통과", r["result"])
            self.assertFalse((sd / "events.json").exists())
            self.assertEqual([e["eid"] for e in ll.load_all(sd)], want)
            self.assertEqual(r["after"], r["before"])
            self.assertIn("할 일 없음", ll.migrate(sd, apply=True)["result"])               # 되풀이 안전

    def test_migrate_refuses_when_legacy_has_unreadable_events(self):
        with tempfile.TemporaryDirectory() as d:
            sd = Path(d)
            (sd / "events.json").write_text(json.dumps({"events": [A, {"eid": "x"}]}), encoding="utf-8")
            r = ll.migrate(sd, apply=True)
            self.assertIn("지우지 않음", r["result"])
            self.assertTrue((sd / "events.json").exists())
            self.assertEqual(ll.chunk_files(sd), [])


class Wiring(unittest.TestCase):
    """node 없이도 잡히는 글자 검사 — 기록을 한 길로 읽고, 부팅이 저장소를 기다리고, 답 하나마다 보내지 않는다."""

    def read(self, name):
        return (DOCS / name).read_text(encoding="utf-8")

    def test_one_read_path_for_events(self):
        for p in DOCS.glob("*.js"):
            if p.name in ("learn-store.js", "learn.js", "analytics.js") or p.name.startswith(("questions", "concepts", "search-index")):
                continue
            self.assertNotIn("medkos_learning_events", p.read_text(encoding="utf-8"), p.name)
        learn = self.read("learn.js")
        self.assertEqual(learn.count("localStorage.getItem(KEY)"), 1)                   # storeLite(저장소 없는 쪽) 한 곳만
        self.assertIn("window.MEDKOS_LEARN_STORE", learn)
        an = self.read("analytics.js")
        self.assertLess(an.index("MEDKOS_LEARN_STORE"), an.index('localStorage.getItem("medkos_learning_events")'))

    def test_pages_load_the_store_first(self):
        idx, srch = self.read("index.html"), self.read("search.html")
        self.assertLess(idx.index('src="learn-store.js'), idx.index('src="learn.js'))
        self.assertLess(srch.index('src="learn-store.js'), srch.index('src="analytics.js'))
        self.assertIn('"./learn-store.js"', self.read("sw.js"))
        app = self.read("app.js")
        self.assertIn("whenLearnReady().then(", app)                                    # 첫 그림 전에 기다린다(시간 제한 폴백)
        self.assertIn('"medkos:learn-store"', app)
        self.assertIn("renderStoreWarn", app)

    def test_batched_sync_not_per_answer(self):
        app, learn = self.read("app.js"), self.read("learn.js")
        self.assertNotIn("setTimeout(() => syncAll(true), 2500)", app)
        self.assertIn("const WRONG_IDLE = 75 * 1000;", app)
        self.assertIn("const IDLE_SYNC = 75 * 1000;", learn)
        self.assertIn("events: batch.events", learn)                                    # 안 보낸 것만
        self.assertNotIn("events: load() })", learn)
        self.assertIn("keepalive", learn)
        self.assertEqual(len(re.findall(r"^\s+syncSoon\(\);", app, re.M)), 2)               # 덱 끝 · 나가기
        fn = (ROOT / "functions" / "api" / "learning.js").read_text(encoding="utf-8")
        self.assertIn('const SKIP = "[CF-Pages-Skip] ";', fn)
        self.assertNotIn('PATH = "state/learning_sync/events.json"', fn)                # 옛 파일에 쓰지 않는다
        self.assertIn("[CF-Pages-Skip] 오답 동기화", (ROOT / "functions" / "api" / "wrong.js").read_text(encoding="utf-8"))


# ── JS(node) ────────────────────────────────────────────────────────────────
FN = r"""
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(process.cwd()+'/');
const M=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync('functions/api/learning.js','utf8')));
const repo={};let shaN=0;const mk=()=>'sha'+(++shaN);const hooks={};const calls=[];
const put=(p,text)=>{repo[p]={text,sha:mk()}};
globalThis.fetch=async(url,opt)=>{
  const m=(opt&&opt.method)||'GET',u=new URL(String(url)),path=decodeURIComponent(u.pathname.split('/contents/')[1]||'');
  const acc=String((opt&&opt.headers&&opt.headers.accept)||'');calls.push(m+' '+path+(acc.includes('raw')?' raw':''));
  const J=(s,d)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json'}});
  if(m==='GET'){
    if(path==='state/learning_sync'){const l=Object.keys(repo).filter(p=>p.startsWith(path+'/')).map(p=>({type:'file',name:p.split('/').pop(),path:p,sha:repo[p].sha,size:repo[p].text.length}));return l.length?J(200,l):J(404,{})}
    const f=repo[path];if(!f)return J(404,{});
    if(acc.includes('raw'))return new Response(f.text,{status:200});
    return J(200,{sha:f.sha,size:f.text.length,content:Buffer.from(f.text,'utf8').toString('base64')});
  }
  if(m==='PUT'){
    if(hooks.beforePut){const h=hooks.beforePut;hooks.beforePut=null;h(path)}
    const b=JSON.parse(opt.body),f=repo[path];
    if(f&&!b.sha)return J(422,{});if((f&&b.sha!==f.sha)||(!f&&b.sha))return J(409,{});
    repo[path]={text:Buffer.from(b.content,'base64').toString('utf8'),sha:mk(),msg:b.message};
    return J(200,{content:{sha:repo[path].sha}});
  }
  return J(405,{});
};
const post=async(body,env)=>{const r=await M.onRequestPost({request:new Request('https://x/api/learning',{method:'POST',
  headers:{'content-type':'application/json'},body:JSON.stringify(body)}),env:env||{GITHUB_TOKEN:'t'}});
  return {status:r.status,data:await r.json()}};
const ev=(eid,day,extra)=>Object.assign({kind:'answer',qid:'q-'+eid,ok:false,eid,t:day+'T01:00:00Z',day},extra||{});
const evsOf=(p)=>repo[p]?JSON.parse(repo[p].text).events.map(e=>e.eid):null;
const out={};
%s
console.log(JSON.stringify(out));
"""


@unittest.skipUnless(NODE, "node 없음")
class JsKeysAndText(unittest.TestCase):
    def test_same_period_key_in_store_server_and_python(self):
        out = run_node(FN % (
            "const S=require('./docs/learn-store.js');const C=" + json.dumps(KEY_CASES) + ";"
            "out.client=C.map(S.periodOf);out.server=C.map(M.periodOf);"
            "out.name=[M.keyOfName('events.json'),M.keyOfName('events-2026-12-a.json'),M.keyOfName('events-2026-12-d.json')];"
            "out.text=M.renderChunk('2026-12-a',C.slice(0,2));"
            "out.app=M.appendToChunk('2026-12-a',out.text,C.slice(1,4)).text;"), module=True)
        self.assertEqual(out["client"], KEY_WANT)
        self.assertEqual(out["server"], KEY_WANT)
        self.assertEqual(out["name"], ["legacy", "2026-12-a", None])
        self.assertEqual(out["text"], ll.render_chunk("2026-12-a", KEY_CASES[:2]))      # 같은 파일 모양
        self.assertEqual(out["app"], ll.append_to_chunk("2026-12-a", out["text"], KEY_CASES[1:4])[0])

    def test_pick_batch_oldest_first_within_limits(self):
        out = run_node(
            "const S=require('./docs/learn-store.js');"
            "const ev=(i,day)=>({kind:'view',eid:'e'+i,t:day+'T00:00:0'+(i%10)+'Z',day});"
            "const P=[ev(5,'2026-12-25'),ev(1,'2026-09-01'),ev(2,'2026-10-01'),ev(3,'2026-11-01'),ev(4,'2026-12-01'),ev(6,'2026-09-02')];"
            "const a=S.pickBatch(P,{maxPeriods:2});const b=S.pickBatch(P,{maxEvents:2});const c=S.pickBatch(P,{maxBytes:10});"
            "const d=S.pickBatch(P);"
            "console.log(JSON.stringify({a:[a.events.map(e=>e.eid),a.periods,a.more],b:[b.events.map(e=>e.eid),b.more],"
            "c:[c.events.map(e=>e.eid),c.more],d:[d.events.length,d.more]}))")
        self.assertEqual(out["a"], [["e1", "e6", "e2"], ["2026-09-a", "2026-10-a"], True])
        self.assertEqual(out["b"], [["e1", "e6"], True])
        self.assertEqual(out["c"], [["e1"], True])                                     # 첫 사건은 상한보다 커도 보낸다
        self.assertEqual(out["d"], [5, True])                                         # 기본 조각 4개 — 12월 c 는 다음 묶음


@unittest.skipUnless(NODE, "node 없음")
class JsServer(unittest.TestCase):
    def test_new_protocol_sends_only_what_device_lacks(self):
        out = run_node(FN % (
            "let r=await post({v:2,device:'pc-a',events:[ev('a1','2026-12-01'),ev('a2','2026-12-15'),{eid:'bad'}],seen:{}});"
            "out.r1=[r.status,r.data.stored,r.data.rejected,r.data.committed,r.data.more,Object.keys(r.data.chunks).sort(),"
            "Object.values(r.data.chunks).map(c=>c.data.events.length)];"
            "out.files=Object.keys(repo).sort();out.msg=Object.values(repo).map(f=>f.msg.slice(0,26));"
            "const seenA=Object.fromEntries(Object.entries(r.data.chunks).map(([k,c])=>[k,c.sha]));"
            "r=await post({v:2,device:'ios-b',events:[],seen:{}});"
            "out.b1=Object.fromEntries(Object.entries(r.data.chunks).map(([k,c])=>[k,c.data.events.map(e=>e.eid)]));out.b1c=r.data.committed;"
            "const seenB=Object.fromEntries(Object.entries(r.data.chunks).map(([k,c])=>[k,c.sha]));"
            "r=await post({v:2,device:'ios-b',events:[],seen:seenB});out.b2=r.data.chunks;"
            "calls.length=0;r=await post({v:2,device:'ios-b',events:[ev('b1','2026-12-16')],seen:seenB});"
            "out.b3=[r.data.stored,Object.keys(r.data.chunks),r.data.chunks['2026-12-b'].data.events.length];out.b3calls=calls.slice();"
            "r=await post({v:2,device:'pc-a',events:[],seen:seenA});"
            "out.a2=Object.fromEntries(Object.entries(r.data.chunks).map(([k,c])=>[k,c.data.events.map(e=>e.eid)]));"
            "out.final=evsOf('state/learning_sync/events-2026-12-b.json');"), module=True)
        self.assertEqual(out["r1"], [200, ["2026-12-a", "2026-12-b", "undated"], 1, True, False,
                                     ["2026-12-a", "2026-12-b"], [0, 0]])               # 제 것만 있던 조각 — sha 만
        self.assertEqual(out["files"], ["state/learning_sync/events-2026-12-a.json", "state/learning_sync/events-2026-12-b.json"])
        self.assertTrue(all(m.startswith("[CF-Pages-Skip] 학습 기록 동기화") for m in out["msg"]))
        self.assertEqual(out["b1"], {"2026-12-a": ["a1"], "2026-12-b": ["a2"]})          # 새 기기는 전부 받는다
        self.assertFalse(out["b1c"])                                                    # 받기만 하면 커밋 없음
        self.assertEqual(out["b2"], {})                                                 # 이미 가진 조각은 다시 안 준다
        self.assertEqual(out["b3"], [["2026-12-b"], ["2026-12-b"], 0])
        self.assertEqual(out["b3calls"], ["GET state/learning_sync", "GET state/learning_sync/events-2026-12-b.json",
                                          "PUT state/learning_sync/events-2026-12-b.json"])   # 다른 조각은 읽지 않는다
        self.assertEqual(out["a2"], {"2026-12-b": ["a2", "b1"]})                        # 낡은 기기는 바뀐 조각 전체
        self.assertEqual(out["final"], ["a2", "b1"])

    def test_legacy_file_is_read_never_written_and_old_clients_still_work(self):
        legacy = json.dumps({"format": ll.FORMAT, "updated": "x", "events": [
            {"kind": "answer", "eid": "L1", "t": "2026-09-20T00:00:00Z", "day": "2026-09-20"},
            {"kind": "view", "eid": "L2", "t": "2026-12-01T00:00:00Z", "day": "2026-12-01"}]}, separators=(",", ":"))
        out = run_node(FN % (
            "put('state/learning_sync/events.json'," + json.dumps(legacy) + ");const L0=repo['state/learning_sync/events.json'].text;"
            "let r=await post({v:2,device:'n',events:[],seen:{}});out.order=Object.keys(r.data.chunks);"
            "out.legacy=r.data.chunks.legacy.data.events.map(e=>e.eid);"
            "r=await post({device:'old',events:[{kind:'view',eid:'L2',t:'2026-12-01T00:00:00Z',day:'2026-12-01'},ev('o1','2026-12-02'),ev('o2','2026-11-30')]});"
            "out.old=[r.status,Object.keys(r.data).sort(),r.data.events.map(e=>e.eid).sort(),r.data.committed];"
            "out.same=repo['state/learning_sync/events.json'].text===L0;"
            "out.files=Object.keys(repo).sort();"
            "r=await post({device:'old',events:[ev('o1','2026-12-02')]});out.again=r.data.committed;"), module=True)
        self.assertEqual(out["order"], ["legacy"])
        self.assertEqual(out["legacy"], ["L1", "L2"])
        self.assertEqual(out["old"][0:2], [200, ["committed", "events"]])               # 옛 모양 그대로
        self.assertEqual(out["old"][2], ["L1", "L2", "L2", "o1", "o2"])                  # 옛 파일과 조각에 겹친 L2 — 옛 앱 mergeEvents 가 거른다
        self.assertTrue(out["old"][3])
        self.assertTrue(out["same"])                                                    # 옛 파일은 고치지 않는다
        self.assertEqual(out["files"], ["state/learning_sync/events-2026-11-c.json", "state/learning_sync/events-2026-12-a.json",
                                        "state/learning_sync/events.json"])
        self.assertFalse(out["again"])

    def test_conflict_is_retried_and_nothing_is_lost(self):
        out = run_node(FN % (
            "await post({v:2,device:'a',events:[ev('x1','2026-12-01')],seen:{}});"
            "hooks.beforePut=(p)=>{const f=repo[p];put(p,M.appendToChunk('2026-12-a',f.text,[ev('other','2026-12-02')]).text)};"
            "calls.length=0;const r=await post({v:2,device:'b',events:[ev('x2','2026-12-03')],seen:{}});"
            "out.r=[r.status,r.data.stored];out.ev=evsOf('state/learning_sync/events-2026-12-a.json');"
            "out.puts=calls.filter(c=>c.startsWith('PUT')).length;"), module=True)
        self.assertEqual(out["r"], [200, ["2026-12-a"]])
        self.assertEqual(out["ev"], ["x1", "other", "x2"])
        self.assertEqual(out["puts"], 2)                                                # 409 뒤 다시 읽어 한 번 더

    def test_more_splits_big_downloads_and_caps_periods_per_request(self):
        out = run_node(FN % (
            "for(let m=1;m<=8;m++){const k='2026-0'+m+'-a';put('state/learning_sync/events-'+k+'.json',M.renderChunk(k,[ev('m'+m,'2026-0'+m+'-01')]))}"
            "let seen={},got=[],rounds=0,more=true;"
            "while(more&&rounds<5){const r=await post({v:2,device:'n',events:[],seen});rounds++;more=r.data.more;"
            "for(const [k,c] of Object.entries(r.data.chunks)){seen[k]=c.sha;got.push(...c.data.events.map(e=>e.eid))}}"
            "out.rounds=rounds;out.got=got.sort();"
            "const many=[1,2,3,4,5,6].map(i=>ev('p'+i,'2025-0'+i+'-01'));"
            "const r=await post({v:2,device:'n',events:many,seen});out.cap=[r.data.stored.length,r.data.more];"
            "out.auth=(await post({v:2,device:'n',events:[],seen:{}},{GITHUB_TOKEN:'t',SYNC_KEY:'k'})).status;"), module=True)
        self.assertEqual(out["rounds"], 2)                                              # 6개 + 2개
        self.assertEqual(out["got"], [f"m{i}" for i in range(1, 9)])
        self.assertEqual(out["cap"], [4, True])                                         # 조각 4개까지 — 나머지는 다음 요청
        self.assertEqual(out["auth"], 401)                                          # 키 없음


@unittest.skipUnless(NODE, "node 없음")
class JsClientSync(unittest.TestCase):
    """learn-store.js(localStorage 모드 — node 에는 IndexedDB 가 없다) + learn.js 의 syncLearning 을 가짜 fetch 로."""

    HARNESS = r"""
const fs=require('fs');const vm=require('vm');const store={};
const LS={getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
const bodies=[];let reply=null;
const fetch=async(url,init)=>{bodies.push({url,init:Object.assign({},init,{body:JSON.parse(init.body)})});return reply(JSON.parse(init.body))};
const R=(s,d)=>({ok:s>=200&&s<300,status:s,headers:{get:()=>'application/json'},json:async()=>d});
const st=(f,ms)=>{const t=setTimeout(f,ms);if(t.unref)t.unref();return t};
const win={localStorage:LS};
const ctx={window:win,location:{hostname:'localhost',protocol:'http:'},localStorage:LS,KMLE:[],USMLE:[],IMAGING:[],console,fetch,
  setTimeout:st,clearTimeout,Promise,JSON,Date,Math};
vm.createContext(ctx);
store.medkos_learning_events=JSON.stringify(%s);
vm.runInContext(fs.readFileSync('docs/learn-store.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('docs/learn.js','utf8')+';this.LEARN=LEARN;',ctx);
const S=win.MEDKOS_LEARN_STORE,L=ctx.LEARN;const out={};
(async()=>{%s;console.log(JSON.stringify(out))})().catch(e=>{console.error(e);process.exit(1)});
"""

    def test_sends_only_unsent_and_merges_changed_chunks(self):
        legacy = [ev("L1", "2026-12-01T00:00:00Z", "2026-12-01"), ev("L2", "2026-12-02T00:00:00Z", "2026-12-02")]
        out = run_node(self.HARNESS % (json.dumps(legacy), r"""
          out.mode=S.status().mode;out.n0=L.load().length;out.unsent0=S.status().unsent;
          reply=(b)=>R(200,{v:2,stored:[...new Set(b.events.map(S.periodOf))],more:false,
            chunks:{'2026-12-a':{sha:'s1',data:{events:[{kind:'view',eid:'R1',t:'2026-12-03T00:00:00Z',day:'2026-12-03'}]}}}});
          await L.syncLearning(true);
          out.b1=[bodies[0].init.body.v,bodies[0].init.body.events.map(e=>e.eid),bodies[0].init.body.seen];
          out.after1=[L.load().map(e=>e.eid),S.status().unsent,S.seen()];
          S.add({kind:'answer',eid:'N1',t:'2026-12-04T00:00:00Z',day:'2026-12-04'});
          reply=(b)=>R(200,{v:2,stored:[...new Set(b.events.map(S.periodOf))],more:false,chunks:{'2026-12-a':{sha:'s2',data:{events:[]}}}});
          await L.syncLearning(true);
          out.b2=[bodies[1].init.body.events.map(e=>e.eid),bodies[1].init.body.seen];
          out.after2=[S.status().unsent,S.seen()];
          await L.syncLearning(true);out.b3=bodies[2].init.body.events.length;
          S.add({kind:'view',eid:'N2',t:'2026-12-05T00:00:00Z',day:'2026-12-05'});
          await L.syncLearning(true,{keepalive:true});out.keep=[bodies[3].init.keepalive===true,bodies[3].init.body.events.length];
          S.add({kind:'view',eid:'N3',t:'2026-12-06T00:00:00Z',day:'2026-12-06'});
          reply=(b)=>R(200,{events:[...b.events,{kind:'view',eid:'OLD',t:'2026-11-01T00:00:00Z'}],committed:true});
          await L.syncLearning(true);out.oldsrv=[S.status().unsent,L.load().some(e=>e.eid==='OLD')];
          out.persist=[JSON.parse(store.medkos_learning_events).length,JSON.parse(store.medkos_learning_unsent||'[]').length,JSON.parse(store.medkos_learning_seen||'{}')];
          reply=()=>R(501,{});S.add({kind:'view',eid:'N4',t:'2026-12-07T00:00:00Z',day:'2026-12-07'});
          await L.syncLearning(true);const s=L.learnSyncState();out.r501=[s.available,s.fails,s.unsent,s.saveError];
        """))
        self.assertEqual(out["mode"], "local")
        self.assertEqual(out["n0"], 2)
        self.assertEqual(out["unsent0"], 2)                                             # 옛 기록은 서버에 있는지 몰라 한 번 보낸다
        self.assertEqual(out["b1"], [2, ["L1", "L2"], {}])
        self.assertEqual(out["after1"], [["L1", "L2", "R1"], 0, {"2026-12-a": "s1"}])
        self.assertEqual(out["b2"], [["N1"], {"2026-12-a": "s1"}])                       # 새것 하나만 · 받은 sha 와 함께
        self.assertEqual(out["after2"], [0, {"2026-12-a": "s2"}])
        self.assertEqual(out["b3"], 0)
        self.assertEqual(out["keep"], [True, 1])
        self.assertEqual(out["oldsrv"], [0, True])                                      # 옛 서버 응답도 합친다
        self.assertEqual(out["persist"], [7, 0, {"2026-12-a": "s2"}])
        self.assertEqual(out["r501"], [False, 0, 1, ""])                                # 서버 없음 — 조용히 넘어가고 기기에 남는다


class ErrorCause(unittest.TestCase):
    def test_last_confirmed(self):
        answer = ev("a","2026-01-01T00:00:00Z")
        edit = dict(kind="reason", eid="b", answer_eid="a", error_cause="time_pressure", t="2026-01-01T00:00:01Z")
        edit2 = dict(edit, eid="c", error_cause="missed_clue", t="2026-01-01T00:00:02Z")
        events = [answer,edit2,edit]
        self.assertEqual(ll.error_cause_of(answer), "")
        self.assertEqual(ll.with_error_causes(events)[0]["error_cause"], "missed_clue")
        self.assertEqual(ll.states(events)["q:q-a"].error_causes, {"missed_clue":1})
        self.assertNotIn("error_cause", answer)
        self.assertEqual(ll.error_cause_of(dict(error_cause=[])), "")


if __name__ == "__main__":
    unittest.main(verbosity=2)
