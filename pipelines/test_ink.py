"""test_ink.py — 오답노트 필기(docs/ink.js · functions/api/ink.js) 회귀 시험(2026-11-15).

지키는 것:
  ① 획 압축은 되돌릴 수 있고(0.1 px), 두 기기의 필기는 합집합으로 합쳐지며 지운 획은 되살아나지 않는다.
  ② 서버로 나가는 것은 **동기화 키로 잠근 암호문뿐**이다 — 저장소가 공개라서. 다른 키로는 열리지 않는다.
  ③ 서버 함수는 암호문이 아닌 본문을 받지 않고, 별도 가지(ink-data)에만 쓰며, sha 가 낡으면 409 로 돌려보낸다.

    python pipelines/test_ink.py
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
NODE = shutil.which("node")


def run_node(src: str, module: bool = False):
    args = [NODE] + (["--input-type=module"] if module else []) + ["-e", src]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", cwd=ROOT)
    if r.returncode:
        raise AssertionError(r.stderr)
    return json.loads(r.stdout.strip().splitlines()[-1])


CORE = ("if(!globalThis.crypto)globalThis.crypto=require('crypto').webcrypto;"
        "const I=require('./docs/ink.js');"
        "(async()=>{const out={};%s;console.log(JSON.stringify(out))})().catch(e=>{console.error(e);process.exit(1)});")


@unittest.skipUnless(NODE, "node 없음")
class Core(unittest.TestCase):
    def test_scroll_grid_limits_candidates_and_separates_highlighter(self):
        out = run_node(CORE % """
          const make=split=>I.strokeGrid(100,250,540,split,b=>({x:b==='right'?100:0,y:50}));
          const pen={b:'right',x0:20,x1:90,y0:10,y1:10,w:2,t:0};
          const hl={...pen,t:1};
          const distant={...pen,y0:410,y1:410};
          const grid=make(true);
          [pen,hl,distant].forEach(grid.add);
          out.ink=Array.from(grid.get('1,0',false)).map(s=>s.t);
          out.high=Array.from(grid.get('1,0',true)).map(s=>s.t);
          out.boundary=grid.get('2,0',false).has(pen);
          out.far=grid.get('1,4',false).has(distant);
          grid.remove(pen);
          out.removed=!grid.get('1,0',false)&&!grid.get('2,0',false);
          grid.remove(hl);grid.remove(distant);out.blank=grid.empty;
          const legacy=make(false);[pen,hl].forEach(legacy.add);
          out.order=Array.from(legacy.get('1,0',false)).map(s=>s.t);
        """)
        self.assertEqual(out, dict(ink=[0], high=[1], boundary=True, far=True,
                                   removed=True, blank=True, order=[0, 1]))

    def test_scroll_grid_agrees_with_full_scan_at_each_scale(self):
        out = run_node(CORE % """
          const strokes=Array.from({length:49},(_,i)=>({b:i%2,t:i%3===0,w:2+i%15,
             x0:i*13-40,x1:i*13+60,y0:i*53-25,y1:i*53+160}));
          const origin=b=>({x:b*210,y:b*49});
          out.bad=0;
          for(const size of [128,256,512,731.25]){
            const grid=I.strokeGrid(size,820,2800,true,origin);
            strokes.forEach(grid.add);
            for(let y=0;y*size<2800;y++) for(let x=0;x*size<820;x++) for(const hl of [true,false]){
              const expected=strokes.filter(s=>{
                const o=origin(s.b),m=s.w+12;
                return hl===s.t&&o.x+s.x1+m>=x*size&&o.x+s.x0-m<=(x+1)*size
                  &&o.y+s.y1+m>=y*size&&o.y+s.y0-m<=(y+1)*size;
              });
              const actual=Array.from(grid.get(x+','+y,hl)||[]);
              if(expected.length!==actual.length||expected.some((s,i)=>s!==actual[i]))out.bad++;
            }
          }
        """)
        self.assertEqual(out["bad"], 0)

    def test_reader_catalog_sort_filters_and_explicit_reads(self):
        out = run_node(CORE % """
          const B=require('./docs/bookshelf.js');
          const disciplines=['생리','병리','약리','유전','미생물','면역','해부'];
          const rows=[
            {id:'a',disc:'약리',book:'내과',c:{title:'연결 예시',order:2,condition:'예시 A'},cloud:true},
            {id:'b',disc:'약리',book:'약리',c:{title:'비교 예시',order:1},basic:true},
            {id:'c',disc:'',book:'내과',c:{title:'임상 예시'}},
            {id:'d',disc:'약리',book:'약리',c:{title:'가나다',objective:'목표 Q'},n:3}];
          const log=['note','read','read'].map(what=>({kind:'view',what,objective:'a'}));
          log.push({kind:'view',what:'note',objective:'b'},{kind:'check',what:'read',objective:'b'});
          const groups=B.catalog(rows,disciplines,true,log,new Set(['a','c','d']));
          const due=q=>B.matches(groups,'생리',q,'due').flatMap(g=>g.items.map(x=>x.id));
          out.due=due('');out.filtered=due('목표 Q');
          out.names=groups.map(g=>g.name);out.counts=groups.map(g=>g.items.length);
          out.done=groups[2].done;out.times=groups[2].items[1].reads;
          const ids=(q,f)=>B.matches(groups,'약리',q,f).flatMap(g=>g.items.map(x=>x.id));
          out.order=ids('','all');out.new=ids('','new');out.ink=ids('','ink');
          out.words=ids('q   약리','all');
          out.other=B.matches(groups,'생리','내과 예시 a','all')[0].items[0].id;
          out.books=B.catalog(rows,disciplines,false,log).map(g=>g.name);
        """)
        self.assertEqual(out, dict(names=["생리","병리","약리","유전","미생물","면역","해부"],
                                   counts=[0,0,3,0,0,0,0], done=1, times=2,
                                   order=["b","a","d"], new=["b","d"], ink=["a","d"],
                                   words=["d"], due=["a","d"], filtered=["d"], other="a", books=["내과","약리"]))

    def test_first_install_caches_only_catalog_and_opened_units(self):
        out = run_node("""
          const vm=require('vm'),fs=require('fs'),seen=[];
          const sw={controller:null,addEventListener:(event,fn)=>{sw[event]=fn}};
          const c={URL,caches:{},navigator:{serviceWorker:sw},location:new URL("https://study.invalid/app/"),
            fetch:url=>{seen.push(url);return Promise.resolve({arrayBuffer(){}})},
            MEDKOS_LAZY_BUNDLES:{concepts:{head:[['q/head.js','a']],body:{
              'concepts/one':['q/open.js','b'],'concepts/two':['q/unread.js','c']}}}};
          c.window=c;
          vm.runInNewContext(fs.readFileSync('./docs/bundles.js','utf8'),c);
          c.MEDKOS_LAZY.keepShelf();
          c.MEDKOS_BODY('concepts/one','MEDKOS_CONCEPTS',{});
          const before=seen.length;
          sw.controller={};sw.controllerchange();
          c.MEDKOS_LAZY.keepShelf();
          console.log(JSON.stringify({before,seen}));
        """)
        self.assertEqual(out, {"before": 0, "seen": ["q/manifest.js",
            "https://study.invalid/app/q/head.js?h=a", "https://study.invalid/app/q/open.js?h=b"]})

    def test_shelf_assets_and_ink_stay_separate(self):
        html = (DOCS / "index.html").read_text(encoding="utf-8")
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        ver = re.search(r'const VERSION = "medkos-v(\d+)"', sw).group(1)
        for f in ["bookshelf.js", "bookshelf.css"]:
            self.assertIn(f'{f}?v={ver}"', html)
            self.assertIn(f'"./{f}"', sw)
            src = (DOCS / f).read_text(encoding="utf-8")
            self.assertNotRegex(src, r"(?i)#[0-9a-f]{3,8}\b|(?:rgba?|hsla?)\(")
            self.assertNotIn(".ink-sheet", src)
        self.assertLess(html.index("bookshelf.js?"), html.index("ink.js?"))

    def test_pack_round_trip(self):
        out = run_node(CORE % "out.v=I.unpack(I.pack([10.04,20.5,0.5, 11.2,22.33,0.7, 300,400.1,1])).map(x=>Math.round(x*100)/100);"
                              "out.ints=I.pack([1,2,0.5, 1.5,2.5,0.5]).every(Number.isInteger)")
        self.assertEqual(out["v"][:2], [10, 20.5])
        self.assertEqual(out["v"][3:5], [11.2, 22.3])
        self.assertEqual(out["v"][6:8], [300, 400.1])
        self.assertTrue(out["ints"])

    def test_merge_is_union_and_erased_strokes_stay_erased(self):
        out = run_node(CORE % (
            "const a={v:1,ph:900,s:{a1:{d:[1,2,3]},x:{d:[1,1,1]}},g:{},u:'2026-01-01'};"
            "const b={v:1,ph:1500,s:{b1:{d:[4,5,6]},x:{d:[1,1,1]}},g:{a1:'2026-02-01'},u:'2026-02-01'};"
            "const m=I.mergeDocs(a,b);out.s=Object.keys(m.s).sort();out.g=Object.keys(m.g);out.ph=m.ph;out.u=m.u;"
            "out.comm=I.sameDoc(I.mergeDocs(b,a),m);out.idem=I.sameDoc(I.mergeDocs(m,m),m);"
            "out.c=[I.mergeDocs(Object.assign({},a,{c:3}),b).c,I.mergeDocs(a,Object.assign({},b,{c:1})).c,I.mergeDocs(a,b).c]"))
        self.assertEqual(out["c"], [3, 1, None])         # 내가 고른 보기 — 새 쪽 것, 없으면 옛 쪽 것
        self.assertEqual(out["s"], ["b1", "x"])          # a1 은 b 가 지웠다 — a 에 남아 있어도 되살아나지 않는다
        self.assertEqual(out["g"], ["a1"])
        self.assertEqual(out["ph"], 1500)
        self.assertEqual(out["u"], "2026-02-01")
        self.assertTrue(out["comm"] and out["idem"])

    def test_smoothing_follows_fast_strokes_and_calms_slow_ones(self):
        # 엔진 2 의 떨림 보정(1-Euro · EURO 값). 240 Hz 펜슬을 흉내 낸 모의 필기:
        #   서 있을 때 ±0.5 px 떨림은 절반 아래로 · 멈춤에서 700 px/s 로 출발해도 3 px 안쪽으로 따라붙고 · ㄱ 꺾임의 꼭짓점을 1.5 px 안으로 지난다.
        # 빠르기 추정 차단을 1 Hz(흔한 기본값)로 두면 출발이 6 px 늦는다 — 값을 바꿀 때 이 시험이 잡는다.
        out = run_node(CORE % (
            "const E=I.EURO,hz=240,dt=1000/hz,rnd=(i,k)=>((Math.sin(i*k)*43758.5453)%1)*0.5;"
            "let f=I.euroNew(E[0],E[1],E[2]),t=0,dev=0;"
            "for(let i=0;i<hz;i++){t+=dt;const p=I.euroStep(f,100+rnd(i,12.9898),100+rnd(i,78.233),t);if(i>60)dev=Math.max(dev,Math.hypot(p[0]-100,p[1]-100));}"
            "out.jitter=dev;"
            "f=I.euroNew(E[0],E[1],E[2]);t=0;let lag=0,x=0,v=0;I.euroStep(f,0,0,0);"
            "for(let i=0;i<hz/2;i++){t+=dt;v=Math.min(700,v+700*dt/40);x+=v*dt/1000;const p=I.euroStep(f,x,0,t);lag=Math.max(lag,x-p[0]);}"
            "out.lag=lag;"
            "f=I.euroNew(E[0],E[1],E[2]);t=0;let miss=1e9;const n=36,d=60;"
            "for(let i=0;i<=2*n;i++){t+=dt;const X=i<=n?d*i/n:d,Y=i<=n?0:d*(i-n)/n;const p=I.euroStep(f,X,Y,t);miss=Math.min(miss,Math.hypot(p[0]-d,p[1]));}"
            "out.corner=miss;"
            "f=I.euroNew(E[0],E[1],E[2]);let far=0;for(let i=0;i<40;i++){const p=I.euroStep(f,i*5,0,1000);far=p[0];}out.same=far;out.E=E"))
        self.assertEqual(out["E"], [4, 0.06, 10])
        self.assertLess(out["jitter"], 0.35)
        self.assertLess(out["lag"], 3.0)
        self.assertLess(out["corner"], 1.5)
        self.assertGreater(out["same"], 150)             # 시각이 모두 같은 점(묶여 온 입력)이어도 멈추지 않고 따라간다(끝점 195)

    def test_fountain_ribbon_has_no_holes_and_one_winding(self):
        # 만년필 — 굵기가 변하는 획을 띠 + 원으로 바꿔 한 번에 채운다. 모두 같은 방향으로 감아야 겹친 곳(되짚어 긋기)에 구멍이 안 난다.
        out = run_node(CORE % (
            "const penW=(w,p)=>w*(0.4+1.2*p);"
            "const mk=(pts)=>{const ws=pts.filter((_,i)=>i%3===2).map(p=>penW(3,p));const s=I.strokeSamples(pts,ws,1.2,0,0);return [s,I.ribbon(s)];};"
            "const cases={curve:[0,0,.5,10,0,.6,20,5,.7,20,25,.4,5,30,.3],corner:[0,0,.5,30,0,.6,30,0.2,.6,30,30,.5],"
            "hairpin:[0,10,.5,40,10,.6,0,10.5,.6,40,11,.5,0,11.5,.5],dot:[5,5,.5]};"
            "for(const k in cases){const [s,r]=mk(cases[k]);"
            "out[k]={n:s.length/3,bands:r.filter(q=>q[0]===2).length,circles:r.filter(q=>q[0]===0).length,"
            "cw:r.filter(q=>q[0]===2).every(q=>I.polyTurn(q)>0),first:s.slice(0,2),last:s.slice(-3,-1)};}"
            # 쓰는 동안 마디마다 그린 표본을 이으면 다시 그릴 때의 표본과 같다
            "const p=cases.curve,ws=p.filter((_,i)=>i%3===2).map(x=>penW(3,x));const whole=I.strokeSamples(p,ws,1.2,0,0);"
            "let ax=p[0],ay=p[1],wa=ws[0],acc=[ax,ay,wa];const n=p.length/3;"
            "for(let i=1;i<n-1;i++){const mx=(p[i*3]+p[i*3+3])/2,my=(p[i*3+1]+p[i*3+4])/2,wm=(ws[i]+ws[i+1])/2;I.curveSamples(acc,ax,ay,p[i*3],p[i*3+1],mx,my,wa,wm,1.2);ax=mx;ay=my;wa=wm;}"
            "const lx=p[(n-1)*3],ly=p[(n-1)*3+1];I.curveSamples(acc,ax,ay,(ax+lx)/2,(ay+ly)/2,lx,ly,wa,ws[n-1],1.2);"
            "out.same=JSON.stringify(acc)===JSON.stringify(whole);"
            "out.even=[I.evenStroke([0,0,.5,1,1,.5,2,2,.5]),I.evenStroke([0,0,.5,1,1,.6])]"))
        for k in ("curve", "corner", "hairpin"):
            self.assertTrue(out[k]["cw"], k)
            self.assertEqual(out[k]["circles"], out[k]["bands"] + 1, k)      # 양 끝 + 띠 사이마다 원 하나
        self.assertEqual(out["curve"]["bands"], 1)                           # 완만한 굽이는 띠 하나
        self.assertEqual(out["corner"]["bands"], 2)                          # 직각은 띠를 끊고 원으로 잇는다
        self.assertGreaterEqual(out["hairpin"]["bands"], 4)                  # 되짚는 곳마다 끊는다(한 띠 안에서 좌우가 뒤집히지 않게)
        self.assertEqual((out["curve"]["first"], out["curve"]["last"]), ([0, 0], [5, 30]))
        self.assertEqual((out["dot"]["bands"], out["dot"]["circles"]), (0, 1))
        self.assertTrue(out["same"])
        self.assertEqual(out["even"], [True, False])

    def test_highlighter_straightens_only_near_horizontal_strokes(self):
        out = run_node(CORE % (
            "out.flat=I.straightenH([10,50,.5,60,52,.5,120,49,.5,200,51,.5]);"
            "out.wavy=I.straightenH([10,50,.5,60,70,.5,120,49,.5]);"
            "out.short=I.straightenH([10,50,.5,20,50,.5]);"
            "out.back=I.straightenH([10,50,.5,100,50,.5,40,51,.5,120,50,.5])"))
        self.assertEqual(out["flat"], [10, 50.5, 0.5, 200, 50.5, 0.5])        # 평균 높이의 수평선 두 점
        self.assertEqual((out["wavy"], out["short"], out["back"]), (None, None, None))

    def test_even_width_stroke_drops_the_dragged_hook_at_pen_lift(self):
        # 2026-11-24 「받침에서 다음 글자로 살짝 이어진다」 — 압력이 아주 낮은 끝 구간(끌린 꼬리 · 들머리)만 자른다
        out = run_node(CORE % (
            "const mk=(n,f)=>{const p=[],r=[];for(let i=0;i<n;i++){const q=f(i);p.push(q[0],q[1],.5);r.push(q[2]);}return [p,r];};let a;"
            "a=mk(24,i=>i<20?[i*2,0,i==0?0.05:0.4]:[38+(i-19)*1.5,-(i-19)*1.5,0.04]);out.tail=I.hookTrim(a[0],a[1],14,3);"
            "a=mk(24,i=>i<4?[i*2,-8+i*2,0.03]:[i*2,0,0.4]);out.head=I.hookTrim(a[0],a[1],14,3);"
            "a=mk(24,i=>[i*2,0,0.4]);out.plain=I.hookTrim(a[0],a[1],14,3);"
            "a=mk(24,i=>[i*2,0,-1]);out.mouse=I.hookTrim(a[0],a[1],14,3);"
            "a=mk(60,i=>[i*2,0,i>40?0.03:0.4]);out.long=I.hookTrim(a[0],a[1],14,3);"
            "a=mk(24,i=>[i*2,0,i==23?0.02:0.4]);out.tiny=I.hookTrim(a[0],a[1],14,3)"))
        self.assertEqual(out["tail"], [0, 19])                                # 끌린 꼬리 네 점을 뗀다(첫 점의 낮은 압력 2 px 는 그대로)
        self.assertEqual(out["head"], [4, 23])                                # 끌려 들어온 들머리
        self.assertEqual((out["plain"], out["mouse"]), (None, None))          # 압력이 고르거나 압력이 없는 입력
        self.assertEqual((out["long"], out["tiny"]), (None, None))            # 길게 약한 선은 일부러 그은 것 · 3 px 안 되는 것은 둔다

    def test_writing_fast_does_not_repaint_the_toolbar_or_remeasure_between_strokes(self):
        ink = (ROOT / "docs" / "ink.js").read_text(encoding="utf-8")
        self.assertIn("if (UI.undo.length === 1) paintBar(); else barSoon();", ink)      # 획마다 도구줄을 통째로 다시 그리지 않는다
        self.assertIn('if (!(e.pointerType === "pen" && Date.now() - UI.lastPen < RC_KEEP)) UI.rc = null;', ink)
        self.assertIn("if (hk) { if (!eng2()) staleOf(a); a.pts = a.pts.slice(hk[0] * 3, (hk[1] + 1) * 3); return commitStroke(a, true); }", ink)

    def test_undo_and_redo_hand_the_inverse_step_to_each_other(self):
        out = run_node(CORE % (
            "const doc={s:{a:{d:[1]}},g:{}};let n=0;const id=()=>'n'+(++n);"
            "const u1=I.histApply(doc,{add:'a'},id,'T1');out.afterUndo=JSON.parse(JSON.stringify(doc));out.u1=u1;"
            "const r1=I.histApply(doc,u1,id,'T2');out.afterRedo=JSON.parse(JSON.stringify(doc));out.r1=r1;"
            "out.gone=I.histApply(doc,{add:'zz'},id,'T3')"))
        self.assertEqual(out["afterUndo"], {"s": {}, "g": {"a": "T1"}})          # 뺀 획은 묘비를 남긴다(다른 기기와 합칠 때 되살아나지 않게)
        self.assertEqual(out["u1"], {"put": {"d": [1]}, "was": "a"})
        self.assertEqual(out["afterRedo"], {"s": {"n1": {"d": [1]}}, "g": {"a": "T1"}})   # 되살릴 때는 새 id
        self.assertEqual(out["r1"], {"add": "n1"})
        self.assertIsNone(out["gone"])                                           # 이미 없는 획은 걸음을 버린다

    def test_my_copy_of_a_note_is_frozen_and_merges_by_time(self):
        # 4판(2026-11-15) — 내 필기본은 쓰기 시작한 날의 원본을 떠 둔 사본. 원본이 고쳐져도 그대로이고, 두 기기가 다르면 나중에 뜬 쪽.
        out = run_node(CORE % (
            "const c1={id:'cn.x',title:'T',version:1,updated:'2026-11-01',hash:'h1',summary:['a'],sections:[{title:'S1',html:'<p>x</p>'}],pitfalls:[]};"
            "const c2=Object.assign({},c1,{version:2,hash:'h2',summary:['a','b'],sections:[{title:'S1',html:'<p>y</p>'},{title:'S2',html:'z'}]});"
            "const n1=I.snapOf(c1,'2026-11-10T00:00:00Z'),n2=I.snapOf(c2,'2026-11-12T00:00:00Z');"
            "c1.title='changed later';"
            "out.frozen=n1.c.title;out.stale=[I.snapStale(n1,c2),I.snapStale(n2,c2),I.snapStale(null,c2)];"
            "out.parts=I.changedParts(n1.c,c2);"
            "const a={v:1,ph:900,n:n1,s:{a1:{d:[1,2,3]}},g:{},u:'2026-11-10'},b={v:1,ph:900,n:n2,s:{b1:{d:[1,2,3]}},g:{},u:'2026-11-09'};"
            "const m=I.mergeDocs(a,b);out.ver=[m.n.ver,I.mergeDocs(b,a).n.ver,I.mergeDocs(a,{v:1,s:{},g:{},u:''}).n.ver];"
            "out.same=[I.sameDoc(m,I.mergeDocs(b,a)),I.sameDoc(I.normDoc(a),I.normDoc(Object.assign({},a,{n:n2})))];"
            "out.norm=[I.normDoc({n:{at:1}}).n,I.normDoc({}).n];"
            "out.sealed=(await I.unseal(await I.seal(a,'k'),'k')).n.c.id"))
        self.assertEqual(out["frozen"], "T")                       # 원본 객체를 나중에 고쳐도 사본은 그대로
        self.assertEqual(out["stale"], [True, False, False])
        self.assertEqual(out["parts"], ["빠른 요약", "S1", "S2(새 절)"])
        self.assertEqual(out["ver"], [2, 2, 1])                    # 나중에 뜬 판 · 한쪽에만 있으면 그것
        self.assertEqual(out["same"], [True, False])               # 판이 다르면 「같은 문서」가 아니다 → 올린다
        self.assertEqual(out["norm"], [None, None])
        self.assertEqual(out["sealed"], "cn.x")                    # 사본도 잠긴 봉투 안에 들어간다

    def test_old_writing_on_criteria_keeps_the_old_text(self):
        # v114 가 「기준·권고」의 근거 표시를 짧게 줄였다 — 그 전에 이 절에 쓴 필기가 있는 정리본만 옛 글자로 그린다(줄이 밀리지 않게)
        out = run_node(CORE % (
            "const id=(t,d='ab-cd1234')=>d+'-'+Date.parse(t).toString(36)+'-x1';"
            "const doc=(b,t)=>({v:1,s:{[id(t)]:{b,d:[1,2,3]}},g:{}});"
            "out.r=[doc('c:기준·권고','2026-12-20T00:00:00Z'),doc('c:기준·권고','2026-12-25T00:00:00Z'),"
            "doc('c:근거','2026-12-20T00:00:00Z'),{v:1,s:{},g:{}},null].map(I.rawCites)"))
        self.assertEqual(out["r"], [True, False, False, False, False])
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.assertEqual(ink.count("rawCites: rawCites(UI.rec && UI.rec.doc)"), 2)

    def test_sealed_note_opens_only_with_the_same_key(self):
        out = run_node(CORE % (
            "const d={v:1,ph:900,s:{a:{c:'#1b2430',w:2.6,t:0,b:'p',d:[10,10,15,5,5,15]}},g:{},u:'2026-11-15T00:00:00Z'};"
            "const e=await I.seal(d,'key-1');out.env=Object.keys(e).sort();out.alg=e.alg;out.n=e.n;"
            "out.leak=JSON.stringify(e).includes('#1b2430');"
            "out.back=JSON.stringify((await I.unseal(e,'key-1')).s)===JSON.stringify(d.s);"
            "try{await I.unseal(e,'key-2');out.wrong='opened'}catch(x){out.wrong='rejected'}"))
        self.assertEqual(out["env"], ["alg", "ct", "iv", "n", "updated", "v", "z"])
        self.assertEqual(out["alg"], "A256GCM")
        self.assertEqual(out["n"], 1)
        self.assertFalse(out["leak"])                    # 봉투에 획 내용이 그대로 보이지 않는다
        self.assertTrue(out["back"])
        self.assertEqual(out["wrong"], "rejected")


FN = ("import fs from 'fs';import {createRequire} from 'module';const require=createRequire(process.cwd()+'/');"
      "const M=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync('functions/api/ink.js','utf8')));"
      "const I=require('./docs/ink.js');const out={};"
      "const envOk=await I.seal({v:1,ph:900,s:{a:{d:[1,2,3]}},g:{},u:'2026-11-15T00:00:00Z'},'k1');"
      "const real=globalThis.fetch;"
      "function gh(script){const calls=[];globalThis.fetch=async(url,opt)=>{const m=(opt&&opt.method)||'GET',"
      "path=String(url).split('/repos/ehdbddl06001-ui/my-github-test/')[1];const body=opt&&opt.body?JSON.parse(opt.body):null;"
      "calls.push({m,path,body});const [s,d]=script(m,path,body);return new Response(JSON.stringify(d),{status:s})};return calls}"
      "const req=(method,qs,body,key)=>new Request('https://x.pages.dev/api/ink'+(qs||''),{method,"
      "headers:Object.assign({'content-type':'application/json'},key?{'x-sync-key':key}:{}),body:body?JSON.stringify(body):undefined});"
      "const ENV={GITHUB_TOKEN:'t',SYNC_KEY:'secret'};let r,calls;%s;globalThis.fetch=real;console.log(JSON.stringify(out));")


@unittest.skipUnless(NODE, "node 없음")
class Endpoint(unittest.TestCase):
    def test_only_ciphertext_and_valid_targets_are_accepted(self):
        out = run_node(FN % (
            "out.clean=[!!M.cleanEnvelope(envOk),M.cleanEnvelope({v:1,s:{}}),M.cleanEnvelope({v:1,alg:'A256GCM',iv:'<b>',ct:envOk.ct})];"
            "out.target=[M.validTarget('kmle','kmle-2026-1859'),M.validTarget('kmle','../x'),M.validTarget('zzz','a'),"
            "M.validTarget('concept','cn.allergy.anaphylaxis.im-epinephrine-first'),M.validTarget('variant','cn.a.b--v1'),M.validTarget('variant','cn.a.b#v1'),M.validTarget('meta','login-check')];"
            "r=await M.onRequestPost({request:req('POST','',{exam:'kmle',id:'a',env:{v:1,s:{x:1}}},'secret'),env:ENV});out.plain=r.status;"
            "r=await M.onRequestPost({request:req('POST','',{exam:'kmle',id:'a',env:envOk},'nope'),env:ENV});out.auth=r.status"), module=True)
        self.assertEqual(out["clean"], [True, None, None])
        self.assertEqual(out["target"], [True, False, False, True, True, False, True])
        self.assertEqual(out["plain"], 400)              # 잠그지 않은 필기는 저장소에 들어가지 않는다
        self.assertEqual(out["auth"], 401)

    def test_first_save_creates_the_side_branch_and_skips_pages_build(self):
        out = run_node(FN % (
            "let puts=0;calls=gh((m,p)=>{if(m==='PUT'){puts++;return puts===1?[404,{}]:[201,{content:{sha:'newsha'}}]}"
            "if(m==='GET'&&p.startsWith('git/ref/'))return[404,{}];if(p==='git/trees')return[201,{sha:'t1'}];"
            "if(p==='git/commits')return[201,{sha:'c1'}];if(p==='git/refs')return[201,{}];return[500,{}]});"
            "r=await M.onRequestPost({request:req('POST','',{exam:'kmle',id:'kmle-2026-1859',sha:null,env:envOk,device:'pc-abc'},'secret'),env:ENV});"
            "out.status=r.status;out.sha=(await r.json()).sha;out.seq=calls.map(c=>c.m+' '+c.path);out.msg=calls[0].body.message;"
            "out.branch=calls[0].body.branch;out.parents=calls.find(c=>c.path==='git/commits').body.parents;"
            "out.ref=calls.find(c=>c.path==='git/refs').body.ref;"
            "out.stored=Object.keys(JSON.parse(Buffer.from(calls[0].body.content,'base64').toString('utf8'))).sort()"), module=True)
        self.assertEqual(out["status"], 200)
        self.assertEqual(out["sha"], "newsha")
        self.assertEqual(out["seq"][0], "PUT contents/state/ink_sync/kmle/kmle-2026-1859.json")
        self.assertEqual(out["seq"][1:5], ["GET git/ref/heads/ink-data", "POST git/trees", "POST git/commits", "POST git/refs"])
        self.assertEqual(out["branch"], "ink-data")      # main 이 아니다 — 루틴의 푸시 · 배포를 건드리지 않는다
        self.assertEqual(out["parents"], [])
        self.assertEqual(out["ref"], "refs/heads/ink-data")
        self.assertTrue(out["msg"].startswith("[CF-Pages-Skip] "))
        self.assertEqual(out["stored"], ["alg", "ct", "iv", "n", "updated", "v", "z"])

    def test_stale_sha_is_a_conflict_and_lists_read_the_side_branch(self):
        out = run_node(FN % (
            "gh(()=>[409,{}]);r=await M.onRequestPost({request:req('POST','',{exam:'kmle',id:'a',sha:'old',env:envOk},'secret'),env:ENV});out.c409=r.status;"
            "gh(()=>[422,{}]);r=await M.onRequestPost({request:req('POST','',{exam:'kmle',id:'a',env:envOk},'secret'),env:ENV});out.c422=r.status;"
            "gh(()=>[404,{}]);r=await M.onRequestGet({request:req('GET','?exam=kmle',null,'secret'),env:ENV});out.empty=(await r.json()).files;"
            "calls=gh(()=>[200,[{type:'file',name:'q1.json',sha:'s1'},{type:'file',name:'README.md',sha:'x'}]]);"
            "r=await M.onRequestGet({request:req('GET','?exam=kmle',null,'secret'),env:ENV});out.files=(await r.json()).files;out.ref=calls[0].path;"
            "gh(()=>[404,{}]);r=await M.onRequestGet({request:req('GET','?exam=kmle&id=nope',null,'secret'),env:ENV});"
            "out.none=[r.status,(r.headers.get('content-type')||'').includes('json')]"), module=True)
        self.assertEqual(out["c409"], 409)
        self.assertEqual(out["c422"], 409)               # sha 없이 이미 있는 파일 = 다른 기기가 먼저 썼다
        self.assertEqual(out["empty"], {})
        self.assertEqual(out["files"], {"q1": "s1"})
        self.assertTrue(out["ref"].endswith("?ref=ink-data"))
        self.assertEqual(out["none"], [404, True])       # 「필기 없음」은 JSON 404 — 앱이 「서버 없음」과 구별한다

    def test_genomics_notes_are_accepted_only_with_a_chapter_or_thread_id(self):
        # 2026-12-09 — 유전체학 창의 장 · 열린 문제 스레드 필기. 종류는 허용 목록에, id 는 정해진 꼴만. 저장 자리는 같은 가지의 genomics 폴더.
        out = run_node(FN % (
            "out.target=[M.validTarget('genomics','genomics-ch04'),M.validTarget('genomics','genomics-p01'),M.validTarget('genomics','genomics-ch4'),"
            "M.validTarget('genomics','kmle-2026-1859'),M.validTarget('genomics','genomics-ch04.x'),M.validTarget('genomics',''),M.validTarget('kmle','genomics-ch04')];"
            "r=await M.onRequestPost({request:req('POST','',{exam:'genomics',id:'cn.a.b',env:envOk},'secret'),env:ENV});out.badPost=r.status;"
            "r=await M.onRequestGet({request:req('GET','?exam=genomics&id=cn.a.b',null,'secret'),env:ENV});out.badGet=r.status;"
            "r=await M.onRequestPost({request:req('POST','',{exam:'genomics',id:'genomics-ch04',env:{v:1,s:{x:1}}},'secret'),env:ENV});out.plain=r.status;"
            "calls=gh((m)=>m==='PUT'?[201,{content:{sha:'g1'}}]:[500,{}]);"
            "r=await M.onRequestPost({request:req('POST','',{exam:'genomics',id:'genomics-ch04',sha:null,env:envOk,device:'ipad'},'secret'),env:ENV});"
            "out.ok=r.status;out.path=calls[0].m+' '+calls[0].path;out.branch=calls[0].body.branch;"
            "out.stored=Object.keys(JSON.parse(Buffer.from(calls[0].body.content,'base64').toString('utf8'))).sort()"), module=True)
        self.assertEqual(out["target"], [True, True, False, False, False, False, True])
        self.assertEqual(out["badPost"], 400)
        self.assertEqual(out["badGet"], 400)
        self.assertEqual(out["plain"], 400)              # 유전체학 글도 암호문만
        self.assertEqual(out["ok"], 200)
        self.assertEqual(out["path"], "PUT contents/state/ink_sync/genomics/genomics-ch04.json")
        self.assertEqual(out["branch"], "ink-data")
        self.assertEqual(out["stored"], ["alg", "ct", "iv", "n", "updated", "v", "z"])


@unittest.skipUnless(NODE, "node 없음")
class Login(unittest.TestCase):
    def test_same_id_and_password_give_the_same_key_on_any_device(self):
        # 2026-11-15 — 키를 손으로 옮기지 않는다: 아이디 · 비밀번호에서 기기가 계산한다
        out = run_node(CORE % (
            "out.a=await I.loginKey('Dong ','correct horse battery');out.b=await I.loginKey('dong','correct horse battery');"
            "out.c=await I.loginKey('dong','correct horse batterz');out.d=await I.loginKey('dong2','correct horse battery')"))
        self.assertEqual(out["a"], out["b"])             # 아이디는 공백 · 대소문자를 가리지 않는다
        self.assertNotEqual(out["a"], out["c"])
        self.assertNotEqual(out["a"], out["d"])          # 아이디가 소금이다
        self.assertRegex(out["a"], r"^lk1-[A-Za-z0-9_-]{43}$")

    def test_check_blob_opens_only_with_the_right_password(self):
        out = run_node(CORE % (
            "const k=await I.loginKey('dong','correct horse battery'),bad=await I.loginKey('dong','wrong password!');"
            "const e=await I.seal(I.emptyDoc(),k);out.ok=!!(await I.unseal(e,k));"
            "try{await I.unseal(e,bad);out.bad='opened'}catch(x){out.bad='rejected'}"))
        self.assertTrue(out["ok"])
        self.assertEqual(out["bad"], "rejected")


@unittest.skipUnless(NODE, "node 없음")
class Syntax(unittest.TestCase):
    def test_app_scripts_parse(self):
        # 2026-11-15 — 따옴표 안에 줄바꿈 하나가 들어가 ink.js 가 통째로 안 돌았는데 글자 찾기 시험은 전부 통과했다.
        for name in ("ink.js", "app.js", "learn.js", "synckey.js", "pwa.js", "sw.js"):
            r = subprocess.run([NODE, "--check", str(DOCS / name)], capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(r.returncode, 0, name + "\n" + r.stderr[-400:])


class Wiring(unittest.TestCase):
    def test_no_raw_newline_inside_double_quoted_strings(self):
        # node 가 없는 PC 에서도 잡히게 — 한 줄에 큰따옴표가 홀수 개면 문자열이 줄을 넘은 것이다(주석 · 백틱 줄은 뺀다)
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        bad = []
        for i, line in enumerate(ink.split("\n"), 1):
            code = line.split("//")[0]
            if "`" in code or "/*" in code or code.lstrip().startswith("*"):
                continue
            if code.replace('\\"', "").count('"') % 2:
                bad.append(i)
        self.assertEqual(bad, [])

    def test_login_never_sends_the_password(self):
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        fn = (ROOT / "functions" / "api" / "ink.js").read_text(encoding="utf-8")
        body = ink[ink.index("async function loginTry("):ink.index("async function applyKey(")]
        self.assertNotIn("pw }", body)
        self.assertNotIn("password", body)               # 서버로 가는 것은 확인용 암호문뿐
        self.assertIn('env: await seal(emptyDoc(), key)', body)
        self.assertIn('autocomplete="current-password"', ink)       # 기기의 비밀번호 저장이 채워 주게
        self.assertIn('"medkos-login-v1:"', ink)
        self.assertIn('"meta"', fn)

    def test_app_asks_for_login_on_entry_but_never_traps(self):
        # 2026-11-15 — 키가 없는 기기는 앱을 열 때 로그인 화면을 본다. 잠금장치가 아니므로 빠져나갈 길을 둔다.
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.assertIn("  addButtons();\n  gateIfNeeded();", ink)
        self.assertIn("if (pass() || skipped || !subtle || location.protocol === \"file:\") return;", ink)
        self.assertIn("로그인 없이 쓰기(이 기기에만 저장)", ink)

    def test_index_loads_ink_after_app_with_the_cache_version(self):
        html = (DOCS / "index.html").read_text(encoding="utf-8")
        ver = re.search(r'const VERSION = "medkos-v(\d+)"', (DOCS / "sw.js").read_text(encoding="utf-8")).group(1)
        self.assertIn(f'<script src="ink.js?v={ver}"></script>', html)
        self.assertLess(html.index('<script src="app.js'), html.index('<script src="ink.js'))
        self.assertIn('"./ink.js"', (DOCS / "sw.js").read_text(encoding="utf-8"))

    def test_wrongbook_offers_the_ink_button(self):
        app = (DOCS / "app.js").read_text(encoding="utf-8")
        self.assertIn("MEDKOS_INK.decorate(list)", app)
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.assertIn('button[data-note]', ink)          # 글 메모 단추 옆에 붙는다 — 그 표식이 바뀌면 필기 단추가 사라진다

    def test_app_uploads_only_the_sealed_envelope(self):
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        posts = re.findall(r'method: "POST".*?body: JSON\.stringify\((\{.*?\})\)', ink, flags=re.S)
        self.assertEqual(len(posts), 2)                  # 필기 올리기 · 로그인 확인용 암호문 — 둘뿐
        self.assertIn("env: await seal(rec.doc, pass())", posts[0])
        self.assertIn("env: await seal(emptyDoc(), key)", posts[1])
        for body in posts:
            self.assertNotIn("doc:", body)               # 잠그지 않은 필기를 보내지 않는다
        self.assertIn("if (!canSync()) return \"local\";", ink)   # 키 · 서버가 없으면 기기에만

    def test_every_question_and_concept_note_can_be_written_on(self):
        # 2판(2026-11-15) — 오답만이 아니라 푸는 문항 전부 · 개념 정리본(학습서의 단위)에도 쓴다.
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        learn = (DOCS / "learn.js").read_text(encoding="utf-8")
        fn = (ROOT / "functions" / "api" / "ink.js").read_text(encoding="utf-8")
        self.assertIn('getElementById("quitBtn")', ink)                 # 문항 화면에 「펜으로 풀기」를 끼우는 자리
        self.assertIn('querySelectorAll("#options .opt")[i]', ink)      # 채점은 앱의 보기 단추가 한다(기록이 한 곳에서만)
        self.assertIn("const veiled = (sid) => UI.hideOld && !UI.mine[sid];", ink)   # 푸는 중엔 전에 쓴 필기를 가린다
        self.assertIn("MEDKOS_INK.conceptButton(box, c.id)", learn)
        self.assertIn("load, concept, STATUS, flagsOf, setFlag,", learn)
        self.assertIn('L.setFlag(UI.st.q, "want_note"', ink)            # 맞힌 문항도 정리본 큐로
        self.assertIn('new Set(["kmle", "usmle", "imaging", "variant", "concept", "meta", "genomics", "structbio"])', fn)   # + 유전체학 글(2026-12-09)
        self.assertIn('const EXAMS = ["kmle", "usmle", "imaging", "variant", "concept"];', ink)   # 앱의 문항 · 정리본 목록은 그대로 — 곁 화면의 글은 DOCS 에 따로
        self.assertIn('replace(/#/g, "--")', ink)                       # 변형 문항 id 의 # 은 파일 이름에 못 쓴다

    def test_study_book_writes_on_the_latest_note_and_tells_what_changed(self):
        # 학습서 필기(2026-11-15 2차 「항상 최신판 위에 필기」) — 종이는 늘 최신 정리본, 필기는 그 위에 남는다. 「내 필기본」 구분은 없다.
        # 필기할 때의 판은 조용히 떠 두었다가 정리본이 고쳐지면 바뀐 곳을 알리고 「전에 쓴 판 보기」(읽기만)로 다시 볼 수 있게 한다.
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        learn = (DOCS / "learn.js").read_text(encoding="utf-8")
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        self.assertIn("const c = over || concept(cid);", learn)
        self.assertIn("const use = st.old ? n.c : (st.live || (n && n.c));", ink)      # 기본은 최신판 · 목록에서 빠지면 떠 둔 판
        self.assertIn("L.renderConcept(box, st.id, null, null, use, { form: st.form, cases, rawCites: rawCites(UI.rec && UI.rec.doc) })", ink)   # 판형은 필기장이 고른다(아래 시험)
        self.assertEqual(ink.count("rec.doc.n = snapOf(st.live)"), 2)                # 판을 뜨는 곳은 둘뿐 — 첫 필기 · 「확인」
        self.assertIn('data-note-act="ack"', ink)
        self.assertIn('data-note-act="old"', ink)
        self.assertNotIn("✍ 내 필기본", ink)                                             # 구분을 없앴다
        self.assertIn('UI.el.classList.toggle("old", st.kind === "concept" && !!st.old);', ink)
        self.assertIn(".ink-ov.old .ink-layer{pointer-events:none}", css)             # 전에 쓴 판 = 읽기만
        # 메뉴 줄 맨 위에 「학습서 필기」, 「필기 모음」은 그 안에(첫 화면 단추 줄에는 필기 단추를 두지 않는다)
        self.assertIn('document.getElementById("navShelf")', ink)
        self.assertNotIn("inkShelfBtn", ink)
        self.assertNotIn("inkAllBtn", ink)
        shelf = (DOCS / "bookshelf.js").read_text(encoding="utf-8")
        self.assertIn('data-a="all" title="필기가 있는 문항 · 정리본 전부"', shelf)
        self.assertIn('if (d.a === "all") return showAll();', shelf)
        self.assertIn("shelf = MEDKOS_BOOKS.create(", ink)
        for page in ("index.html", "papers.html", "search.html", "whatsnew.html", "ailab.html", "atlas3d.html"):
            self.assertIn('<a href="index.html?view=shelf" id="navShelf">학습서</a>', (DOCS / page).read_text(encoding="utf-8"), page)
        try:
            import yaml
        except ImportError:
            self.skipTest("pyyaml 없음")
        books = yaml.safe_load((ROOT / "pipelines" / "books_config.yaml").read_text(encoding="utf-8"))["books"]
        self.assertEqual(json.loads(re.search(r"const BOOKS = (\{.*?\});", ink).group(1)), books)   # 과목 → 책 이름은 PDF 학습서와 같게

    def test_note_collection_is_split_by_kind_field_and_result(self):
        # 필기 모음(2026-11-15 2차) — 종류(KMLE · USMLE · 정리본 · 논문) → 분야 → KMLE · USMLE 는 틀린 문항 / 맞힌 문항.
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.assertIn('const TABS = ["kmle", "usmle", "concept", "paper", "imaging", "variant"], ALWAYS = 4;', ink)
        self.assertIn("wrong: !!wrongEntry(ex, id)", ink)                              # 틀린 문항 = 지금 오답노트에 있는 문항
        self.assertIn("rows = rows.filter((x) => x.wrong === (ALLV.sub === \"wrong\"));", ink)
        self.assertIn("const fieldName = (t) => BOOKS[t] || t || \"기타\";", ink)        # 분야 이름은 학습서의 책 이름과 같게
        self.assertIn('localStorage.getItem("medkos_paper_notes")', ink)               # 논문 칸 = 논문 화면에서 적은 메모
        self.assertIn('s.src = "papers.js";', ink)                                     # 논문 묶음은 그 칸을 열 때만 읽는다

    def test_sheet_layout_is_frozen(self):
        # 종이의 글줄이 달라지면 이미 써 둔 손글씨가 글과 어긋난다(2026-12-22 — v110 이 줄바꿈과 해설 치수를 바꿨던 결함)
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        self.assertRegex(css, r"\.ink-sheet\{font-family:[^}]*word-break:keep-all; overflow-wrap:break-word;")
        self.assertIn(".ink-sheet .explanation{font-size:.92rem}", css)
        self.assertIn(".ink-sheet .explanation .expl-item:not(.deep){margin:11px 0; padding:0; line-height:1.65}", css)
        self.assertNotIn(".ink-sheet .explanation .expl-item{margin", css)      # 원리 · 비교 상자의 안쪽 여백을 지우지 않는다

    def test_paper_stays_sharp_and_fits_one_page(self):
        # 5판(2026-11-15) — 「PDF 를 필기 앱으로 연 것만큼 선명하게 · 한 내용이 한 쪽에 · 확대 축소」.
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        # 필기 캔버스는 transform 을 건 종이의 **밖**(형제)에 둔다 — 안에 두면 Safari 가 종이를 저해상도 그림으로 굳혀 늘린다
        self.assertIn('<div class="ink-sheet"><div class="ink-content"></div></div><div class="ink-layer"></div>', ink)
        self.assertIn(".ink-sheet .deep-body table, .ink-sheet .cn-body table{display:table !important; overflow:visible !important}", css)
        self.assertIn("c.width = c.height = Math.max(1, Math.round(TPX * UI.q / UI.s));", ink)   # 조각 화소 = 화면 px × 기기 배율(확대와 무관)
        self.assertIn("UI.q = UI.s * (window.devicePixelRatio || 1);", ink)                    # 선명도 상한 없음
        self.assertIn("function zoomTo(z, lx, ly, cx, cy)", ink)
        self.assertIn('sc.addEventListener("touchmove"', ink)                                  # 두 손가락 확대 · 축소
        self.assertIn(".ink-content.cols .ink-cn .concept{column-count:2; column-gap:56px}", css)   # 둘째 단의 덩이가 정확히 820 오른쪽
        self.assertIn("break-inside:avoid", css)                                               # 덩이는 단 사이에서 쪼개지지 않는다
        self.assertIn("const WIDTHS = [0.5, 0.8, 1.2, 1.8, 2.6, 4.0];", ink)

    def test_pen_feel_and_layout_stay_wired(self):
        # 3판(2026-11-15) — 써 본 뒤의 요청: 획 부드럽게 · 색 여러 개 · 직선 · 문항이 한 화면에 · 필기장에서 키 넣기
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        self.assertIn("inkPiece(a.st, a.mx, a.my,", ink)               # 쓰는 동안에도 다시 그릴 때와 같은 곡선 조각으로
        self.assertIn("function widthsOf(pts, w)", ink)
        colors = re.search(r'const COLORS = \[(.*?)\];', ink, re.S).group(1)
        self.assertEqual(len(re.findall(r'"#[0-9a-f]{6}"', colors)), 24)   # 펜 색 24(엔진 2 — 3판은 12)
        self.assertEqual(len(set(re.findall(r'"#[0-9a-f]{6}"', colors))), 24)
        self.assertEqual(len(re.findall(r'"#[0-9a-f]{6}"', re.search(r'const HLS = \[(.*?)\];', ink).group(1))), 10)
        self.assertIn("function holdToLine(a)", ink)                 # 긋다가 멈추면 직선
        self.assertIn("x: blk ? left : Math.max(0, Math.round((r.left - a0) / UI.s))", ink)   # 획은 덩이 왼쪽 위 기준(정리본 절은 단의 왼쪽 끝)
        self.assertIn(".ink-content.side{display:grid; grid-template-columns:820px 820px;", css)
        self.assertIn("async function loginTry(id, pw, pw2)", ink)
        self.assertIn("even: t.even !== false", ink)                  # 기본은 고른 굵기(직선과 같은 선)
        self.assertIn("if (UI.tool.even) return 0.5;", ink)
        # 보이는 지우개 원과 실제 지우는 범위가 같은 값 — 크기를 바꿔도(엔진 2: 지름 6~44) 둘이 함께 바뀐다
        self.assertIn("const eraseR = () => UI.tool.eraseD / 2;", ink)
        self.assertIn("const ctx = liveCtx(), R = eraseR();", ink)
        self.assertIn("const R = eraseR(), hlOnly = UI.tool.hlOnly, from = UI.erasePrev || p;", ink)

    def test_engine_two_writes_without_measuring_and_draws_once_per_segment(self):
        # 필기 엔진 2(2026-11-23 vNext Phase 2) — 「느리다」의 원인 둘: 점마다 getBoundingClientRect(강제 배치 계산) ·
        # 마디마다 최대 96 번 stroke. 미리보기에서 120 점짜리 획으로 세어 보니 재기 1074 → 3 회, 덧층 전체 지우기 120 → 2 회.
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        body = lambda name: ink[ink.index(f"  function {name}("):ink.index("\n  }\n", ink.index(f"  function {name}("))]
        self.assertNotIn("getBoundingClientRect", body("pt"))                  # 좌표는 자리 값(UI.rc)으로만
        self.assertNotIn("getBoundingClientRect", body("liveCtx"))
        self.assertNotIn("getBoundingClientRect", body("tipRect"))
        self.assertIn("if (UI.rc && eng2()) return UI.rc;", body("measure"))   # 한 번 재면 다시 재지 않는다(이전 엔진은 매번)
        self.assertIn('if (!(e.pointerType === "pen" && Date.now() - UI.lastPen < RC_KEEP)) UI.rc = null;', ink)   # 획을 시작할 때 잰다(이어 쓰는 중이면 그대로)
        self.assertIn('UI.scroll.addEventListener("scroll", () => { UI.rc = null;', ink)   # 스크롤 · 배치가 바뀌면 버린다
        self.assertIn("if (eng2() && UI.tip) ctx.clearRect(UI.tip[0], UI.tip[1],", ink)     # 덧층은 앞에 그린 네모만 지운다
        # 한 마디에 그리기 한 번 — 볼펜은 곡선 하나, 만년필은 띠 한 번 채우기. 다시 그릴 때도 획 하나에 한 번.
        piece = body("inkPiece")
        self.assertIn("ctx.quadraticCurveTo(cx, cy, bx, by); ctx.stroke();", piece)
        self.assertIn("else if (shapes) fillShapes(ctx, shapes);", piece)
        self.assertIn("if (st.even) { ctx.lineWidth = ws[0]; hlPath(ctx, p, dx, dy); }", ink)
        self.assertIn("if (!st._sh || st._shStep !== step) { st._sh = ribbon(strokeSamples(p, ws, step, 0, 0)); st._shStep = step; }", ink)
        self.assertIn("ctx.save(); ctx.translate(dx, dy); fillShapes(ctx, st._sh); ctx.restore();", ink)
        self.assertEqual(body("fillShapes").count("ctx.fill()"), 1)
        # 떨림 보정 · 예측 점 · 뗀 자리로 끝 맞추기
        self.assertIn("const EURO = [4, 0.06, 10];", ink)
        self.assertIn("euroStep(a.f, ev.clientX, ev.clientY, ev.timeStamp || 0)", ink)
        self.assertIn('typeof e.getPredictedEvents === "function"', ink)
        self.assertIn('if (a.f && e.type === "pointerup") {', ink)
        # 형광펜 — 따로 된 층에서 곱하기로 섞는다(덧칠해도 아래 글자가 검다) · 자동 수평 직선 · 형광펜만 지우기
        self.assertIn(".ink-hl{position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; mix-blend-mode:multiply}", css)
        self.assertIn(".ink-live.mul{mix-blend-mode:multiply}", css)
        self.assertIn("strokeGrid(UI.TL, UI.SW, UI.sheetH, eng2(), org)", ink)
        self.assertIn("UI.grid?.get(t.key, t.hl)", body("paintTile"))
        self.assertNotIn("Object.keys(UI.rt)", body("paintTile"))
        self.assertIn("if (a.st.t && UI.tool.hlStraight && eng2()) {", ink)
        self.assertIn("(hlOnly && !st.t)) return;", ink)
        # 이전 엔진 스위치 — 기기에서 새 엔진이 이상하면 되돌린다. 저장 형식은 같다(획에 엔진 표시를 남기지 않는다).
        self.assertIn("engine: t.engine === 1 ? 1 : 2 };", ink)
        self.assertIn('<button data-a="engine" data-v="1"', ink)
        self.assertIn("else piece(ctx, ax, ay, cx, cy, bx, by, wa, wb);", piece)       # 이전 엔진의 그리기가 남아 있다
        self.assertIn("UI.rec.doc.s[sid] = { c: st.c, w: st.w, t: st.t, b: a.b, d: pack(a.pts) };", ink)
        self.assertIn(".ink-ov.eng1 .ink-hl{display:none}", css)

    def test_dock_redo_gestures_laser_and_cornell_margin(self):
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        for k in ("ball", "fountain", "laser"):
            self.assertIn(f'<button data-a="tool" data-k="{k}"', ink)
        self.assertIn("const NQUICK = 6;", ink)                                  # 빠른 색 6칸
        self.assertIn('<input type="color" data-in="custom"', ink)               # 직접 고른 색
        self.assertIn('data-a="wslot"', ink)                                     # 굵기 3칸 + 슬라이더
        self.assertIn('<input type="range" data-in="width"', ink)
        self.assertIn("const ERASE_SIZES = [8, 16, 30], ERASE_MIN = 6, ERASE_MAX = 44;", ink)
        self.assertIn('<input type="range" data-in="erase"', ink)
        # 다시실행 — 되돌리기와 같은 걸음(histApply)을 서로 주고받는다. 새로 쓰면 다시실행 더미를 비운다.
        self.assertIn("function undo() { histMove(UI.undo, UI.redo); }", ink)
        self.assertIn("function redo() { histMove(UI.redo, UI.undo); }", ink)
        self.assertIn("UI.redo = [];                                                 // 새로 쓰면 다시실행 더미는 비운다", ink)
        self.assertIn("if (o.add === op.was) o.add = inv.add;", ink)             # 지웠다 되살린 획의 id 가 바뀌어도 더미가 따라간다
        self.assertIn("!p.zoom && p.moved < 10) { ensureTiles(); undo();", ink)   # 두 손가락 톡
        self.assertIn("if (e.touches.length === 3 && !palm) {", ink)             # 세 손가락 톡 = 다시실행
        # 레이저 — 저장하지 않는다(획 더미 · 문서에 들어가지 않는다)
        self.assertIn("const LASER_MS = 2500;", ink)
        laser = ink[ink.index("  function drawLaser("):ink.index("  function laserLoop(")]
        self.assertNotIn("doc.s", laser)
        self.assertNotIn("commitStroke", laser)
        # 코넬 여백 — 덩이 이름 "m". 다른 덩이의 자리 · 폭은 그대로(종이 폭만 352 늘어난다)
        self.assertIn("const MARGIN_W = 352;", ink)
        self.assertIn('data-b="m"', ink)
        self.assertIn("const SW = (side ? 2 * W + GAP : cols ? 2 * W : W) + mg;", ink)
        self.assertIn('if (b === "m") return !UI.geo.m;', ink)                   # 여백이 없는 종이에서는 여백 필기를 그리지 않는다
        self.assertIn(".ink-content.margin{padding-right:352px}", css)
        self.assertIn("width:352px;", css)

    @unittest.skipUnless(NODE, "node 없음")
    def test_closed_loop_becomes_a_circle_but_letters_and_lines_do_not(self):
        # 2026-11-23 「동그라미 표시가 원형으로 바뀌면 좋겠다」 — 동그라미를 그리고 멈추면 원 · 타원으로 다듬는다
        out = run_node(CORE % (
            "const ring=(rx,ry,wob)=>{const p=[];let tr=0,px,py;for(let i=0;i<=40;i++){const a=i/40*2*Math.PI*0.97;"
            "const x=100+(rx+(i%2?wob:-wob))*Math.cos(a),y=80+(ry+(i%2?-wob:wob))*Math.sin(a);if(i)tr+=Math.hypot(x-px,y-py);px=x;py=y;p.push(x,y,.5);}return [p,tr];};"
            "const c=ring(30,28,1.5),e=ring(60,25,1.5);"
            "const C=I.loopShape(c[0],c[1]),E=I.loopShape(e[0],e[1]);"
            "const rad=(P,cx,cy)=>{let lo=1e9,hi=0;for(let i=0;i<P.length;i+=3){const r=Math.hypot(P[i]-cx,P[i+1]-cy);lo=Math.min(lo,r);hi=Math.max(hi,r);}return [lo,hi];};"
            "out.circle=rad(C,100,80);out.closed=C[0]===C[C.length-3]&&C[1]===C[C.length-2];"
            "out.ellipse=rad(E,100,80).map(x=>Math.round(x));"
            "const line=[];for(let i=0;i<=20;i++)line.push(10+i*8,50+i,.5);out.line=I.loopShape(line,165);"
            "const sq=[];[[0,0],[60,0],[60,60],[0,60],[0,0]].forEach((q,k,l)=>{if(!k)return;for(let s=0;s<=10;s++)sq.push(l[k-1][0]+(q[0]-l[k-1][0])*s/10,l[k-1][1]+(q[1]-l[k-1][1])*s/10,.5);});"
            "out.square=I.loopShape(sq,240);out.tiny=I.loopShape(ring(4,4,0)[0],25)"))
        self.assertLess(out["circle"][1] - out["circle"][0], 1.0)             # 가로세로가 비슷하면 정원(중심이 조금 달라 1 안의 차이만 남는다)
        self.assertTrue(28 <= out["circle"][0] <= 32, out["circle"])
        self.assertTrue(out["closed"])                                        # 끝 점이 첫 점과 같다
        self.assertTrue(out["ellipse"][0] < 30 < 55 < out["ellipse"][1], out["ellipse"])   # 납작한 고리는 타원 그대로
        self.assertEqual((out["line"], out["square"], out["tiny"]), (None, None, None))    # 직선 · 네모 · 점은 원이 아니다

    @unittest.skipUnless(NODE, "node 없음")
    def test_stroke_ends_taper_but_short_strokes_lines_and_circles_keep_their_width(self):
        # 2026-11-23 「굵기 · 획 끝 모양이 부자연스럽다」 — 들머리 · 꼬리를 가늘게. 가운데는 그대로, 짧은 획은 덜, 직선(두 점) · 닫힌 고리는 그대로.
        out = run_node(CORE % (
            "const line=(n,step)=>{const p=[];for(let i=0;i<n;i++)p.push(i*step,0,.5);return p;};"
            "const long=line(41,2),ws=new Array(41).fill(2);const T=I.taperWs(long,ws);"
            "out.ends=[T[0],T[40]].map(x=>Math.round(x*100)/100);out.mid=T[20];out.mono=T.slice(0,5).every((x,i,l)=>!i||x>=l[i-1]);"
            "const short=line(4,1),S=I.taperWs(short,[2,2,2,2]);out.short=S.map(x=>Math.round(x*100)/100);"
            "out.two=I.taperWs([0,0,.5,50,0,.5],[2,2]);"
            "const ring=[];for(let i=0;i<=24;i++){const a=i/24*2*Math.PI;ring.push(Math.round(Math.cos(a)*2000)/100,Math.round(Math.sin(a)*2000)/100,.5);}"
            "out.ring=I.taperWs(ring,new Array(25).fill(2)).every(x=>x===2)"))
        self.assertEqual(out["ends"], [1.1, 1.1])                    # 양 끝은 0.55배
        self.assertEqual(out["mid"], 2)                              # 가운데는 그대로
        self.assertTrue(out["mono"])                                 # 들머리에서 차츰 굵어진다
        self.assertEqual(out["short"][0], 1.1)
        self.assertEqual(out["short"][1], 2)                         # 길이 3 인 획은 0.9 구간에서만 가늘다 — 통째로 가늘어지지 않는다
        self.assertEqual(out["two"], [2, 2])                         # 두 점짜리 직선
        self.assertTrue(out["ring"])                                 # 닫힌 고리(원으로 다듬은 것)

    def test_old_handwriting_keeps_the_old_note_layout(self):
        # 판형 12(2026-11-23 vNext Phase 3) — 정리본의 요약 · 혼동 · 시험 쟁점 모양이 바뀌었다. 옛 모양 위에 그은 밑줄 · 동그라미는
        # 새 모양에서 글자와 어긋나므로, 그때 쓴 필기가 있는 정리본은 옛 모양으로 그리고 사용자가 고를 때만 바꾼다.
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        learn = (DOCS / "learn.js").read_text(encoding="utf-8")
        self.assertIn("st.form = UI.rec && UI.rec.doc.r !== 2 && countStrokes(UI.rec.doc) ? 1 : 2;", ink)
        self.assertIn('if (UI.st && UI.st.kind === "concept" && UI.st.form === 2 && UI.rec.doc.r !== 2) UI.rec.doc.r = 2;', ink)   # 새 모양 위의 첫 획
        self.assertIn('data-note-act="form2"', ink)
        self.assertIn("r: o.r === 2 ? 2 : 0,", ink)                               # 저장 문서에 판형을 남긴다(없으면 옛 모양)
        self.assertIn("r: a.r === 2 || b.r === 2 ? 2 : 0 };", ink)                # 기기끼리 합칠 때는 바꾼 쪽이 이긴다
        self.assertIn("const f2 = !(opts && opts.form === 1) && Array.isArray(c.slots);", learn)   # 떠 둔 옛 사본(slots 없음)도 옛 모양
        # 종이 안에서 누르는 것 — 같은 질환 · 기초 뿌리 서랍 · 구술 체크의 답 · 암기 가림막
        tappable = ink[ink.index("const TAPPABLE ="):ink.index(";", ink.index("const TAPPABLE ="))]
        for sel in ("a[data-goto]", "a[data-root]", "[data-tape]", "CLOZE_SEL"):
            self.assertIn(sel, tappable, sel)
        # 가림막이 가리는 칸은 스크립트와 스타일이 같은 목록을 쓴다(한쪽만 바꾸면 가려졌는데 안 눌리거나, 눌리는데 안 가려진다)
        sel = re.search(r'const CLOZE_SEL = "(.*?)";', ink).group(1)
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        self.assertIn(f".ink-content.cloze .ink-cn :is({sel}):not(.cz-open){{background:var(--cloze) !important;", css)
        self.assertIn("function openDrawer(id)", ink)
        self.assertIn("Number.isInteger(r.c.order)", (DOCS / "bookshelf.js").read_text(encoding="utf-8"))
        self.assertIn('add({ kind: "view", what: "read", objective: cid });', learn)                # 정독 확인 = 열람 기록(복습 상태 계산에는 안 들어간다)
        self.assertIn("readCount, markRead, wrongCases, quizOptions };", learn)

    @unittest.skipUnless(NODE, "node 없음")
    def test_note_layout_mark_survives_merge(self):
        out = run_node(CORE % (
            "const a={v:1,ph:900,s:{x:{d:[1,1,1]}},g:{},u:'2026-01-01',r:2},b={v:1,ph:900,s:{y:{d:[1,1,1]}},g:{},u:'2026-02-01'};"
            "out.m=[I.mergeDocs(a,b).r,I.mergeDocs(b,a).r,I.mergeDocs(b,b).r,I.normDoc({r:1}).r,I.emptyDoc().r];"
            "out.same=[I.sameDoc(I.normDoc(a),I.normDoc(Object.assign({},a,{r:0}))),I.sameDoc(I.normDoc(a),I.normDoc(a))]"))
        self.assertEqual(out["m"], [2, 2, 0, 0, 0])
        self.assertEqual(out["same"], [False, True])                             # 판형만 바뀌어도 다른 문서 — 올려야 한다

    def test_function_keeps_main_untouched(self):
        fn = (ROOT / "functions" / "api" / "ink.js").read_text(encoding="utf-8")
        self.assertIn('env.INK_BRANCH || "ink-data"', fn)
        self.assertIn('const SKIP = "[CF-Pages-Skip] ";', fn)
        self.assertNotIn('"main"', fn)


class Fixes1123(unittest.TestCase):
    """2026-11-23 아이패드에서 써 본 뒤의 여섯 가지 — 도구줄이 시계에 가림 · 형광펜 조절 · 직선/원 · 확대 버벅임 · 퀴즈 · 도식의 이 사례."""

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.learn = (DOCS / "learn.js").read_text(encoding="utf-8")
        self.css = (DOCS / "style.css").read_text(encoding="utf-8")

    def test_toolbar_sits_below_the_status_bar(self):
        css = self.css
        self.assertIn(":root{--safe-top:calc(env(safe-area-inset-top) + min(4px, calc(env(safe-area-inset-top) * 0.6)))}", css)
        self.assertEqual(css.count("env(safe-area-inset-top)"), 2)            # 정의 한 곳에서만 쓴다 — 나머지는 var(--safe-top)
        self.assertIn("padding:calc(6px + var(--safe-top)) 10px 6px; background:var(--card)", css)   # 도구줄 바탕이 시계 밑까지

    def test_highlighter_has_its_own_colours_and_widths_on_the_bar(self):
        ink = self.ink
        self.assertIn('t.kind === "hl" ? { c: t.hlColor, w: t.hlW, t: 1 }', ink)             # 굵기가 16 고정이 아니다
        self.assertIn('data-a="hlslot"', ink)
        self.assertIn('data-in="hlwidth"', ink)
        self.assertIn('else if (a === "hlslot") { t.hlSel = Number(b.getAttribute("data-i")); t.hlW = t.hlSlots[t.hlSel]; t.kind = "hl"; }', ink)
        bar = ink[ink.index("function paintBar()"):ink.index("function onBar(e)")]
        self.assertIn("if (hl) {", bar)                                       # 형광펜일 때 막대의 색 · 굵기 칸이 형광펜 것으로 바뀐다
        self.assertIn('<button data-a="hlc" data-c="${c}" class="ink-dot${c === t.hlColor ? " on" : ""}"', bar)

    def test_line_button_is_on_the_dock_and_loops_become_circles(self):
        ink = self.ink
        dock = ink[ink.index('<span class="ink-dock" role="toolbar"'):ink.index('<span class="ink-quick">')]
        self.assertIn('data-a="line"', dock)                                  # 「보기」 안에 숨어 있지 않다
        self.assertEqual(ink.count('data-a="line"'), 1)
        self.assertIn("function loopShape(pts, travel)", ink)
        self.assertIn("if (a.shape) return commitStroke(a, true);", ink)
        self.assertIn("const loop = loopShape(a.pts, a.travel);", ink)

    def test_pinch_locks_native_scroll_and_two_finger_pan_does_not_relayout(self):
        ink, css = self.ink, self.css
        self.assertIn('sc.classList.add("pinching");', ink)
        self.assertEqual(ink.count('sc.classList.remove("pinching")'), 1)     # 끝내는 곳은 unpinch 하나다
        self.assertIn(".ink-scroll.pinching{overflow:hidden}", css)
        self.assertIn(".ink-scroll.pinching .ink-fit{will-change:transform}", css)
        self.assertIn("if (!p.zoom) {", ink)                                  # 넘기기만 했으면 종이를 다시 짜지 않는다
        self.assertIn("sc.scrollLeft -= dx; sc.scrollTop -= dy;", ink)        # 넘기는 동안 그 자리에서 바로 옮긴다
        self.assertIn("p.raf = requestAnimationFrame(", ink)                  # 화면 한 장에 한 번만 옮긴다

    def test_oral_check_is_a_four_choice_quiz_with_a_fixed_order(self):
        learn, ink = self.learn, self.ink
        self.assertIn("function quizOptions(c, i)", learn)
        self.assertIn("if (f2 && c.checks.length >= 2) return quizHtml(c);", learn)
        qz = learn[learn.index("function quizOptions"):learn.index("function checksHtml")]
        # 2026-11-30 — 같은 정리본의 다른 답은 보기로 쓰지 않는다(질문마다 보기 묶음이 같아 지우기로 풀렸다). 함정 보기 d 가 먼저
        self.assertIn("c.checks.forEach((k) => { seen[String(k.a)] = 1; });", qz)
        self.assertNotIn("own.push", qz)
        self.assertLess(qz.index("c.checks[i].d"), qz.index("Object.keys(CONCEPTS)"))
        self.assertNotIn("Math.random", learn[learn.index("function quizOptions"):learn.index("function checksHtml")])   # 보기 순서는 정해져 있다
        self.assertIn('const CHECKS_KEY = "30초 구술 체크 — 소리 내어 답해 보고 ";', learn)       # 옛 절 이름 — 전에 쓴 필기가 남는다
        self.assertIn('const bk = el.getAttribute("data-bk");', ink)
        self.assertIn('add({ kind: "check", objective: c.id, idx: ij[0], result: ok ? "ok" : "miss", phase: phaseFor(c.id) });', learn)
        tappable = ink[ink.index("const TAPPABLE ="):ink.index(";", ink.index("const TAPPABLE ="))]
        for sel in (".qz-opt", "[data-case]"):
            self.assertIn(sel, tappable, sel)

    def test_diagram_marks_my_wrong_case_and_dims_the_rest(self):
        learn, css = self.learn, self.css
        self.assertIn("function wrongCases(cid)", learn)
        self.assertIn('<div class="cn-dia" data-bk="임상 판단 도식">', learn)      # 제목 줄에 칩이 들어가도 절 이름은 그대로
        self.assertIn("const dim = has && !st && !split", learn)
        self.assertIn(".d-node.off,.t-off,.d-edge.off,.d-lab.off{opacity:.42}", learn)      # 확대 창(zoomCss)
        self.assertIn(".dia-svg .d-node.off,.dia-svg .t-off,.dia-svg .d-edge.off,.dia-svg .d-lab.off{opacity:.42}", css)
        self.assertIn("--d-on-soft:#d6e6fb", css)
        self.assertIn("--d-on-soft:#1f3f66", css)

    def test_basic_science_shelf_is_on_the_menu_bar(self):
        # 2026-11-23 사용자 「위쪽에 기초의학 학습서가 안 보인다」 — 메뉴 줄 「🧬 기초의학」 = 같은 서가를 학문별 책 일곱 권으로
        ink = self.ink
        for page in ("index.html", "papers.html", "ailab.html", "atlas3d.html", "whatsnew.html", "search.html"):
            self.assertIn('<a href="index.html?view=basic" id="navBasic">기초의학</a>', (DOCS / page).read_text(encoding="utf-8"), page)
        self.assertIn('if (view === "basic") showShelf("basic", true);', ink)
        self.assertIn('nb.addEventListener("click", (e) => { e.preventDefault(); showShelf("basic"); });', ink)
        self.assertIn("disciplines:BASIC_BOOKS", ink)
        import yaml
        cfg = yaml.safe_load((ROOT / "pipelines" / "books_config.yaml").read_text(encoding="utf-8"))
        self.assertEqual(json.loads(re.search(r"const DISC = (\{.*?\});", ink).group(1)), cfg["disciplines"])     # 학문 → 책은 PDF 학습서와 같게

    def test_palm_does_not_scroll_or_zoom_when_a_pencil_is_in_use(self):
        # 2026-11-23 「손이 닿으면 확대해 둔 것이 갑자기 축소된다」 — 펜 모드: 넘기기 · 확대는 두 손가락으로만, 손바닥으로 보이면 버리고 되돌린다
        ink = self.ink
        self.assertIn("const penMode = () => UI.tool.palm && UI.tool.pencil && !UI.tool.finger;", ink)
        self.assertIn('UI.layer.style.touchAction = t.finger || penMode() ? "none" : "pan-x pan-y";', ink)      # 한 손가락 · 손바닥으로는 넘기지 않는다
        self.assertIn("palm: t.palm !== false,", ink)                                                           # 기본 켬
        self.assertIn("UI.tool.pencil = true; saveTool(); paintBar();", ink)                                    # 펜슬을 처음 쓰면 펜 모드
        self.assertIn('data-a="palm"', ink)
        self.assertIn("const PAIR_MS = 350, PALM_AFTER_PEN = 900, PALM_JUMP = 1.35, PALM_HOP = 90, ZOOM_DEAD = 0.12, PAN_SLOP = 6, PAN_UNDO = [120, 700];", ink)
        self.assertNotIn("radiusX", ink)                                                                        # 접촉 넓이로는 가르지 않는다(기기마다 값이 다르다)
        self.assertIn("if (penMode() && e.changedTouches.length < 2 && Date.now() - first > PAIR_MS) return;", ink)   # 얹어 둔 손바닥 + 다른 접촉
        self.assertIn("sc.scrollLeft = gz.sl; sc.scrollTop = gz.st;", ink)                                      # 버릴 때 넘긴 것도 되돌린다
        self.assertEqual(ink.count("sc.scrollLeft = gz.sl; sc.scrollTop = gz.st;"), 3)                          # 셋째 접촉 · 튐 · 펜을 댐
        self.assertIn("if (!gz.zoom && Math.abs(m.d / gz.d0 - 1) > ZOOM_DEAD) {", ink)                          # 넘기다가 배율이 조금씩 바뀌지 않는다
        self.assertIn("if (penMode() && (UI.act || Date.now() - UI.lastPen < 1200)) return;", ink)              # 쓰는 중 · 쓴 직후의 톡은 손바닥

    def test_one_finger_scrolls_when_not_writing_and_pen_down_reverts_it(self):
        # 2026-11-23 2차 「위아래 드래그가 아예 안 된다 — 필기를 안 하는 동안에는 넘기고 확대할 수 있어야」
        ink = self.ink
        self.assertIn("if (e.touches.length === 1 && !gz && penMode() && !palm && UI.layer.contains(e.target)) {", ink)   # 펜을 쓰지 않을 때의 한 손가락
        self.assertIn("if (Math.hypot(c.clientX - one.x0, c.clientY - one.y0) < PAN_SLOP) return;", ink)                  # 얹은 손의 잔떨림으로는 안 움직인다
        self.assertIn("if (one) { sc.scrollLeft = one.sl; sc.scrollTop = one.st; one = null; }", ink)                     # 펜을 대면 넘긴 것을 되돌린다
        self.assertIn('if (e.pointerType === "pen" && UI.dropGesture) UI.dropGesture(); else if (UI.stopGlide) UI.stopGlide();', ink)
        self.assertIn("lastPan && Date.now() - lastPan.t < PAN_UNDO[1] && lastPan.moved < PAN_UNDO[0]", ink)              # 펜을 대기 직전의 작은 넘김도

    def test_pen_tip_follows_the_raw_position_and_points_are_spaced_in_screen_pixels(self):
        ink = self.ink
        self.assertIn("a.tip = a.f && !a.erase && !a.line && !a.shape ? pt(e) : null;", ink)          # 덧층의 펜 끝은 거르지 않은 지금 자리
        self.assertIn("if (a.tip) ctx.lineTo(a.tip[0], a.tip[1]);", ink)
        self.assertIn("gap: Math.max(0.12, PT_GAP / measure().s),", ink)                              # 점 간격은 화면 px 기준
        self.assertIn("if (d < a.gap) return;", ink)
        self.assertNotIn("if (d < 0.35) return;", ink)
        self.assertIn("const penW = (w, p) => w * (0.6 + 0.6964 * Math.pow(Math.max(0, p), 0.8));", ink)   # 0.6 ~ 1.3배 · 힘 0.5 는 1배
        self.assertAlmostEqual(0.6 + 0.6964 * 0.5 ** 0.8, 1.0, places=3)
        self.assertIn("commitStroke(a, !!a.tp);", ink)                                                # 꼬리는 펜을 뗀 뒤 다시 그려 가늘어진다
        self.assertIn('data-a="taper"', ink)
        self.assertIn("taper: t.taper !== false,", ink)


@unittest.skipUnless(NODE, "node 없음")
class GoodNotesCore(unittest.TestCase):
    """필기 v52(2026-12-01 굿노트급 업그레이드) — 순수 함수 검증."""

    def test_pen_pressure_ergonomic_curve_and_velocity_thinning(self):
        out = run_node(CORE % (
            "out.light=I.penPressure(0.08,null,0,true);"
            "out.heavy=I.penPressure(0.62,null,0,true);"
            "out.slow=I.penPressure(0.31,null,0,true);"
            "out.fast=I.penPressure(0.31,null,2.0,true);"
            "out.smooth=I.penPressure(0.62,0.2,0,false)"))
        self.assertTrue(0.12 < out["light"] < 0.32)
        self.assertGreater(out["heavy"], 0.9)
        self.assertLess(out["fast"], out["slow"])
        self.assertAlmostEqual(out["smooth"], 0.2 * 0.35 + 0.96 * 0.65, places=2)

    def test_split_stroke_by_circle_slices_lines_and_curves_cleanly(self):
        out = run_node(CORE % (
            "out.miss=I.splitStrokeByCircle([0,0,.5, 100,0,.5],50,50,10);"
            "out.cut=I.splitStrokeByCircle([0,0,.5, 100,0,.5],50,0,10);"
            "out.all=I.splitStrokeByCircle([0,0,.5, 10,0,.5],5,0,20);"
            "out.dotHit=I.splitStrokeByCircle([5,5,.5],6,5,5);"
            "out.dotMiss=I.splitStrokeByCircle([5,5,.5],50,50,5)"))
        self.assertIsNone(out["miss"])
        self.assertEqual(out["cut"], [[0, 0, 0.5, 40, 0, 0.5], [60, 0, 0.5, 100, 0, 0.5]])
        self.assertEqual(out["all"], [])
        self.assertEqual(out["dotHit"], [])
        self.assertIsNone(out["dotMiss"])

    def test_lasso_selects_enclosed_strokes_and_transforms_coords(self):
        out = run_node(CORE % (
            "const poly=[0,0, 100,0, 100,100, 0,100];"
            "const items=["
            "  {id:'a',pts:[20,20,.5, 80,80,.5],ox:0,oy:0,x0:20,y0:20,x1:80,y1:80},"
            "  {id:'b',pts:[120,20,.5, 150,80,.5],ox:0,oy:0,x0:120,y0:20,x1:150,y1:80},"
            "  {id:'c',pts:[0,0,.5, 10,10,.5],ox:50,oy:50,x0:0,y0:0,x1:10,y1:10}];"
            "out.hits=I.strokesInLasso(items,poly);"
            "out.xf=I.transformPts([10,10,.5, 20,30,.7],5,-2,2,2,10,10)"))
        self.assertEqual(out["hits"], ["a", "c"])
        self.assertEqual(out["xf"], [15, 8, 0.5, 35, 48, 0.7])

    def test_scribble_detects_back_and_forth_only_not_letters_or_lines(self):
        out = run_node(CORE % (
            "const mk=(arr)=>{const p=[];let tr=0;for(let i=0;i<arr.length;i++){"
            "if(i){const ax=arr[i-1][0],ay=arr[i-1][1],bx=arr[i][0],by=arr[i][1];"
            "for(let s=1;s<=5;s++){const x=ax+(bx-ax)*s/5,y=ay+(by-ay)*s/5;"
            "tr+=Math.hypot(x-p[p.length-3],y-p[p.length-2]);p.push(x,y,.5);}}else p.push(arr[0][0],arr[0][1],.5);}return [p,tr];};"
            "const sc=mk([[10,10],[55,12],[12,16],[56,19],[10,23],[54,25]]);"
            "const ln=mk([[0,0],[100,0]]);"
            "const rr=mk([[0,0],[30,0],[30,12],[0,12],[0,24],[30,24]]);"
            "const sq=mk([[0,0],[40,0],[40,40],[0,40],[0,0]]);"
            "const cir=[];let ctr=0;for(let i=0;i<=24;i++){const a=i/24*2*Math.PI,x=50+20*Math.cos(a),y=50+20*Math.sin(a);"
            "if(i)ctr+=Math.hypot(x-cir[cir.length-3],y-cir[cir.length-2]);cir.push(x,y,.5);}"
            "out.scribble=I.isScribble(sc[0],sc[1]);"
            "out.line=I.isScribble(ln[0],ln[1]);"
            "out.rieul=I.isScribble(rr[0],rr[1]);"
            "out.square=I.isScribble(sq[0],sq[1]);"
            "out.circle=I.isScribble(cir,ctr)"))
        self.assertTrue(out["scribble"])
        self.assertFalse(out["line"])
        self.assertFalse(out["rieul"])
        self.assertFalse(out["square"])
        self.assertFalse(out["circle"])

    def test_v57_scribble_rejects_korean_cursive_rieul_and_short_zigzags(self):
        out = run_node(CORE % (
            "const mk=(arr)=>{const p=[];let tr=0;for(let i=0;i<arr.length;i++){"
            "if(i){const ax=arr[i-1][0],ay=arr[i-1][1],bx=arr[i][0],by=arr[i][1];"
            "for(let s=1;s<=5;s++){const x=ax+(bx-ax)*s/5,y=ay+(by-ay)*s/5;"
            "tr+=Math.hypot(x-p[p.length-3],y-p[p.length-2]);p.push(x,y,.5);}}else p.push(arr[0][0],arr[0][1],.5);}return [p,tr];};"
            "const cr=mk([[0,0],[20,1],[3,7],[21,8],[2,14],[20,15]]);"
            "const bcr=mk([[0,0],[40,2],[6,14],[42,16],[4,28],[40,30]]);"
            "const z3=mk([[10,10],[55,12],[12,16],[56,19],[10,23]]);"
            "const ok=mk([[10,10],[55,12],[12,16],[56,19],[10,23],[54,25]]);"
            "out.cr=I.isScribble(cr[0],cr[1]);out.bcr=I.isScribble(bcr[0],bcr[1]);"
            "out.z3=I.isScribble(z3[0],z3[1]);out.ok=I.isScribble(ok[0],ok[1])"))
        self.assertFalse(out["cr"])
        self.assertFalse(out["bcr"])
        self.assertFalse(out["z3"])
        self.assertTrue(out["ok"])

    def test_v57_smooth_stroke_preserves_endpoints_and_corners_while_removing_jitter(self):
        out = run_node(CORE % (
            "const bar=[];for(let i=0;i<=16;i++) bar.push(i*2, i===0||i===16?0:(i%2?1.2:-1.2), 0.6);"
            "const s0=I.smoothStroke(bar,0),s1=I.smoothStroke(bar,1),s2=I.smoothStroke(bar,2);"
            "const peak=(p)=>{let m=0;for(let i=1;i<p.length/3-1;i++)m=Math.max(m,Math.abs(p[i*3+1]));return m;};"
            "const cnr=[0,0,.5, 4,0,.5, 8,0,.5, 12,0,.5, 16,0,.5, 16,4,.5, 16,8,.5, 16,12,.5, 16,16,.5];"
            "const c1=I.smoothStroke(cnr,1),c2=I.smoothStroke(cnr,2);"
            "out.s0Same=JSON.stringify(s0)===JSON.stringify(bar);"
            "out.end1=[s1[0],s1[1],s1[s1.length-3],s1[s1.length-2]];"
            "out.end2=[s2[0],s2[1],s2[s2.length-3],s2[s2.length-2]];"
            "out.p0=peak(bar);out.p1=peak(s1);out.p2=peak(s2);"
            "out.corner1=[c1[12],c1[13]];out.corner2=[c2[12],c2[13]]"))
        self.assertTrue(out["s0Same"])
        self.assertEqual(out["end1"], [0, 0, 32, 0])
        self.assertEqual(out["end2"], [0, 0, 32, 0])
        self.assertLess(out["p1"], out["p0"] * 0.2)
        self.assertLess(out["p2"], out["p0"] * 0.2)
        self.assertLess(abs(out["corner1"][0] - 16) + abs(out["corner1"][1] - 0), 0.1)
        self.assertLess(abs(out["corner2"][0] - 16) + abs(out["corner2"][1] - 0), 0.1)

    def test_detect_shape_recognizes_circle_rect_triangle_and_arrow(self):
        out = run_node(CORE % (
            "const poly=(vs)=>{const p=[];let tr=0;for(let i=0;i<vs.length;i++){"
            "if(i){const ax=vs[i-1][0],ay=vs[i-1][1],bx=vs[i][0],by=vs[i][1];"
            "for(let s=1;s<=8;s++){const x=ax+(bx-ax)*s/8,y=ay+(by-ay)*s/8;"
            "tr+=Math.hypot(x-p[p.length-3],y-p[p.length-2]);p.push(x,y,.5);}}else p.push(vs[0][0],vs[0][1],.5);}return [p,tr];};"
            "const sq=poly([[10,10],[70,10],[70,50],[10,50],[10,10]]);"
            "const sqMid=poly([[40,10],[70,10],[70,50],[10,50],[10,10],[40,10]]);"
            "const tri=poly([[50,10],[90,70],[10,70],[50,10]]);"
            "const arr=poly([[10,50],[90,50],[76,38]]);"
            "const rr=poly([[0,0],[30,0],[30,12],[0,12],[0,24],[30,24]]);"
            "out.rect=I.detectShape(sq[0],sq[1]);"
            "out.rectMid=I.detectShape(sqMid[0],sqMid[1]);"
            "out.tri=I.detectShape(tri[0],tri[1]);"
            "out.arrow=I.detectShape(arr[0],arr[1]);"
            "out.rieul=I.detectShape(rr[0],rr[1])"))
        self.assertEqual(out["rect"]["kind"], "rect")
        self.assertEqual(len(out["rect"]["pts"]), 15)
        self.assertEqual(out["rectMid"]["kind"], "rect")
        self.assertEqual(out["tri"]["kind"], "tri")
        self.assertEqual(len(out["tri"]["pts"]), 12)
        self.assertEqual(out["arrow"]["kind"], "arrow")
        self.assertEqual(len(out["arrow"]["pts"]), 15)
        self.assertIsNone(out["rieul"])

    def test_batch_undo_and_redo_are_atomic_and_sync_safe(self):
        out = run_node(CORE % (
            "const doc={s:{s2:{d:[1]},s3:{d:[2]}},g:{s1:'T0'}};let n=0;const id=()=>'n'+(++n);"
            "const undoOp={batch:[{put:{d:[0]},was:'s1'},{add:'s2'},{add:'s3'}]};"
            "const redoOp=I.histApply(doc,undoOp,id,'T1');"
            "out.afterUndo={s:Object.keys(doc.s).sort(),g:Object.keys(doc.g).sort()};"
            "const undoOp2=I.histApply(doc,redoOp,id,'T2');"
            "out.afterRedo={s:Object.keys(doc.s).sort(),g:Object.keys(doc.g).sort(),len:undoOp2.batch.length}"))
        self.assertEqual(out["afterUndo"], {"s": ["n1"], "g": ["s1", "s2", "s3"]})
        self.assertEqual(out["afterRedo"], {"s": ["n2", "n3"], "g": ["n1", "s1", "s2", "s3"], "len": 3})

    def test_pen_filter_low_lag_on_korean_corner_and_safe_timestamps(self):
        out = run_node(CORE % (
            "const E=I.EURO_PEN,dt=1000/240;let f=I.euroNew(E[0],E[1],E[2]),t=0,maxLag=0,miss=1e9;"
            "I.euroStep(f,0,0,0);"
            "for(let i=1;i<=22;i++){t+=dt;const x=i<=11?14*i/11:14,y=i<=11?0:14*(i-11)/11;"
            "const p=I.euroStep(f,x,y,t);maxLag=Math.max(maxLag,Math.hypot(x-p[0],y-p[1]));miss=Math.min(miss,Math.hypot(p[0]-14,p[1]));}"
            "out.maxLag=maxLag;out.miss=miss;"
            "f=I.euroNew(E[0],E[1],E[2]);I.euroStep(f,10,10,1000);"
            "const badT=I.euroStep(f,20,10,0);const nextT=I.euroStep(f,25,10,1004);"
            "out.badT=badT;out.nextT=nextT;out.afterT=f.t"))
        self.assertLess(out["maxLag"], 0.7)
        self.assertLess(out["miss"], 0.5)
        self.assertGreater(out["badT"][0], 12)
        self.assertGreater(out["nextT"][0], out["badT"][0])
        self.assertEqual(out["afterT"], 1004)

    def test_prediction_and_snap_end_prevent_pulling_and_smudging(self):
        out = run_node(CORE % (
            "const pts=[0,0,.5, 10,0,.5];"
            "out.aligned=I.pickPrediction(pts,[12,0],[20,0],0,0,3.5);"
            "out.bent=I.pickPrediction(pts,[12,0],[12,10],0,0,3.5);"
            "out.snapOk=I.shouldSnapEnd(pts,[0.4,0.42],12.5,0.2,3.5,0.5);"
            "out.snapFar=I.shouldSnapEnd(pts,[0.4,0.42],18,0,3.5,0.5);"
            "out.snapLowP=I.shouldSnapEnd(pts,[0.4,0.05],12.5,0,3.5,0.5);"
            "out.snapTurn=I.shouldSnapEnd(pts,[0.4,0.42],10,2.5,3.5,0.5)"))
        self.assertEqual([round(v, 2) for v in out["aligned"]], [15.5, 0.0])
        self.assertIsNone(out["bent"])
        self.assertTrue(out["snapOk"])
        self.assertFalse(out["snapFar"])
        self.assertFalse(out["snapLowP"])
        self.assertFalse(out["snapTurn"])

    def test_split_stroke_by_capsule_cuts_fast_drag_without_per_step_gaps(self):
        out = run_node(CORE % (
            "out.hit=I.splitStrokeByCapsule([50,0,.5, 50,100,.5],0,40,100,60,8);"
            "out.miss=I.splitStrokeByCapsule([50,0,.5, 50,100,.5],0,-20,100,-20,8);"
            "out.tap=I.splitStrokeByCapsule([0,0,.5, 100,0,.5],50,0,50,0,10)"))
        self.assertEqual(len(out["hit"]), 2)
        self.assertLess(out["hit"][0][-2], 46)
        self.assertGreater(out["hit"][1][1], 54)
        self.assertIsNone(out["miss"])
        self.assertEqual(out["tap"], [[0, 0, 0.5, 40, 0, 0.5], [60, 0, 0.5, 100, 0, 0.5]])

    def test_v54_euro_pen_subquarter_pixel_lag(self):
        out = run_node(CORE % (
            "const E=I.EURO_PEN,dt=1000/240;let f=I.euroNew(E[0],E[1],E[2]),t=0,maxLag=0,miss=1e9;"
            "I.euroStep(f,0,0,0);"
            "for(let i=1;i<=22;i++){t+=dt;const x=i<=11?14*i/11:14,y=i<=11?0:14*(i-11)/11;"
            "const p=I.euroStep(f,x,y,t);maxLag=Math.max(maxLag,Math.hypot(x-p[0],y-p[1]));miss=Math.min(miss,Math.hypot(p[0]-14,p[1]));}"
            "out.maxLag=maxLag;out.miss=miss"))
        self.assertLess(out["maxLag"], 0.35)
        self.assertLess(out["miss"], 0.25)

    def test_predicted_chain_curves_and_stops_on_corners_or_liftoff(self):
        out = run_node(CORE % (
            "const pts=[0,0,.5, 10,0,.5];"
            "out.arc=I.pickPredictedChain(pts,[15,0],[[20,1],[25,3.5],[30,7]],0,0,16,0.12,0.4);"
            "out.clamped=I.pickPredictedChain(pts,[15,0],[[25,0],[35,0],[45,0]],0,0,12,0.12,0.4);"
            "out.corner=I.pickPredictedChain(pts,[15,0],[[20,0],[20,10]],0,0,16,0.12,0.4);"
            "out.liftoff=I.pickPredictedChain(pts,[15,0],[[20,0],[25,0]],0,0,16,0.12,0.08)"))
        self.assertEqual(len(out["arc"]), 3)
        self.assertEqual(len(out["clamped"]), 2)
        self.assertEqual([round(v, 2) for v in out["clamped"][-1]], [27.0, 0.0])
        self.assertEqual(out["corner"], [[20, 0]])
        self.assertEqual(out["liftoff"], [])

    def test_v55_predicted_chain_supports_4_points_26px_and_low_minpress(self):
        out = run_node(CORE % (
            "const pts=[0,0,.5, 10,0,.5];"
            "out.four=I.pickPredictedChain(pts,[15,0],[[20,0],[26,1],[32,3],[38,6]],0,0,I.PRED_CHAIN_MAX,0.04,0.06);"
            "out.lift=I.pickPredictedChain(pts,[15,0],[[20,0],[26,1]],0,0,I.PRED_CHAIN_MAX,0.04,0.02)"))
        self.assertEqual(len(out["four"]), 4)
        self.assertGreater(out["four"][-1][0], 35)
        self.assertEqual(out["lift"], [])


class GoodNotesV52(unittest.TestCase):
    """필기 v52(2026-12-01) — 활성 층 · O(1) 찍기 · 올가미 · 읽기 모드 · 부분 지우개 · 종이 템플릿 연결."""

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.css = (DOCS / "style.css").read_text(encoding="utf-8")

    def test_active_layer_stamps_strokes_without_repainting_tiles(self):
        ink, css = self.ink, self.css
        body = lambda name: ink[ink.index(f"  function {name}("):ink.index("\n  }\n", ink.index(f"  function {name}("))]
        self.assertIn('<canvas class="ink-active"></canvas>', ink)
        self.assertIn(".ink-active, .ink-live{", css)
        self.assertNotIn("getBoundingClientRect", body("activeCtx"))
        self.assertIn("const ctx = activeCtx();", body("inkPiece"))
        self.assertIn("else if (eng2()) stampStroke(rt);", body("commitStroke"))
        self.assertIn("lastPan = null; UI.rc = null;\n    };", ink)

    def test_goodnotes_tools_paper_templates_and_shortcuts_wired(self):
        ink, css = self.ink, self.css
        for attr in ('data-k="lasso"', 'data-k="hand"', 'data-a="emode"', 'data-a="scribble"', 'data-a="paper"', 'data-a="zreset"'):
            self.assertIn(attr, ink, attr)
        self.assertIn('class="ink-selbar"', ink)
        self.assertIn('eraseMode: t.eraseMode === "stroke" ? "stroke" : "part"', ink)
        self.assertIn("scribble: t.scribble !== false,", ink)
        self.assertIn('paper: ["ruled", "grid", "dot", "blank"].indexOf(t.paper) >= 0 ? t.paper : "ruled"', ink)
        for cls in (".ink-content.paper-grid", ".ink-content.paper-dot", ".ink-content.paper-blank", ".ink-selbar"):
            self.assertIn(cls, css, cls)


class GoodNotesV53(unittest.TestCase):
    """필기 v53(2026-12-01) — 애플 펜슬 저지연 필터 · 끝점 스냅 가드 · 무지연 캡슐 지우개 연결."""

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")

    def test_v53_pen_responsiveness_and_zero_reflow_eraser_wired(self):
        ink = self.ink
        body = lambda name: ink[ink.index(f"  function {name}("):ink.index("\n  }\n", ink.index(f"  function {name}("))]
        for fn in ("EURO_PEN", "pickPrediction", "shouldSnapEnd", "splitStrokeByCapsule", "scheduleErasePaint"):
            self.assertIn(fn, ink, fn)
        erase_b = body("eraseAt")
        paint_b = body("paintStaleTiles")
        self.assertIn("splitStrokeByCapsule(", erase_b)
        self.assertIn("scheduleErasePaint()", erase_b)
        self.assertNotIn("ensureTiles", erase_b)
        self.assertNotIn("getBoundingClientRect", erase_b)
        self.assertNotIn("getBoundingClientRect", paint_b)


class GoodNotesV54(unittest.TestCase):
    """필기 v54(2026-12-01) — 배치 1회 드로잉 · clip 제거 · 곡선 하드웨어 예측 · destination-out 즉시 지우개."""

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")

    def test_v54_batched_active_draw_no_clip_and_punch_erase(self):
        ink = self.ink
        body = lambda name: ink[ink.index(f"  function {name}("):ink.index("\n  }\n", ink.index(f"  function {name}("))]
        for fn in ("drawActiveBatch", "pickPredictedChain", "punchErase"):
            self.assertIn(fn, ink, fn)
        self.assertNotIn("ctx.clip(", body("activeCtx"))
        self.assertNotIn("ctx.clip(", body("liveCtx"))
        self.assertIn('"destination-out"', body("punchErase"))


class GoodNotesV55(unittest.TestCase):
    """필기 v55(2026-12-01) — 원좌표 직결 · 프레임 0 점 출력 · 서브픽셀 보정 · 26px 4점 예측 · 지연 진단 HUD."""

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")

    def test_v55_raw_direct_dot_subpixel_and_perf_hud_wired(self):
        ink = self.ink
        body = lambda name: ink[ink.index(f"  function {name}("):ink.index("\n  }\n", ink.index(f"  function {name}("))]
        for token in (
            "const PT_GAP = 0.55, TIP_AHEAD_MS = 22, TIP_AHEAD_MAX = 7, PRED_MAX = 3.5, PRED_CHAIN_MAX = 26,",
            "rawPen: t.rawPen !== false,",
            "perf: !!t.perf,",
            'data-a="rawpen"',
            'data-a="perf"',
            "a.raw || !a.f || a.line ? pt(ev)",
            "drawActiveDot(",
            "out.length < 4",
        ):
            self.assertIn(token, ink, token)
        self.assertGreaterEqual(ink.count("drawActiveDot("), 2)
        for fn in ("activeCtx", "liveCtx"):
            self.assertIn("m.dx * m.s", body(fn))
            self.assertIn("m.dy * m.s", body(fn))
        self.assertIn('el.querySelector(".ink-bar")', ink)


class GoodNotesV56(unittest.TestCase):
    """필기 v56(2026-12-01) — 원좌표 직결 끝점 보존(hookTrim · pointerup 스냅 제외) · 저속 예측 차단 · 상태 줄 무리플로 배지."""

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.css = (DOCS / "style.css").read_text(encoding="utf-8")

    def test_v56_exact_endpoints_gated_prediction_and_floating_status(self):
        ink, css = self.ink, self.css
        for token in (
            "UI.tool.even && !a.raw && !a.st.t && eng2() ? hookTrim(",
            'if (a.f && e.type === "pointerup") { if (!a.raw) {',
            "v > 180 && a.travel > 4 / s ? Math.min(PRED_CHAIN_MAX, (v - 160) * 0.016) / s : 0",
            "predLim, 0.14, lastP",
        ):
            self.assertIn(token, ink, token)
        self.assertNotIn("Math.max(5.5,", ink)
        self.assertIn("position:absolute; right:10px; top:calc(100% + 4px)", css)
        self.assertIn(".ink-st:empty{display:none}", css)


class GoodNotesV57(unittest.TestCase):
    """필기 v57(2026-12-01) — 쓱쓱 지우기 한글 오작동 차단 · 선 매끄럽게(원본/보통/부드럽게) · 균일 굵기 선택."""

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")

    def test_v57_scribble_hardening_smoothing_and_width_controls_wired(self):
        ink = self.ink
        for token in (
            "smoothStroke(",
            "smooth: t.smooth === 0 || t.smooth === 2 ? t.smooth : 1,",
            'data-a="smooth"',
            'data-a="taper" data-v="0"',
            'data-a="taper" data-v="1"',
            "return rev >= 4;",
            "hitLegs.size >= 2",
        ):
            self.assertIn(token, ink, token)


class GenomicsNotes(unittest.TestCase):
    """유전체학 창의 글 위에 필기(2026-12-09) — 엔진은 그대로, 종이만 그 화면이 그린다(공급자). node 없이 도는 글자 시험."""

    GX_ID = r"/^genomics-(ch|p)\d{2}$/"

    def setUp(self):
        self.ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.fn = (ROOT / "functions" / "api" / "ink.js").read_text(encoding="utf-8")
        self.html = (DOCS / "genomics.html").read_text(encoding="utf-8")
        self.glue = (DOCS / "genomics-ink.js").read_text(encoding="utf-8")
        self.app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        self.sw = (DOCS / "sw.js").read_text(encoding="utf-8")

    def test_server_allows_genomics_and_only_chapter_or_thread_ids(self):
        fn = self.fn
        self.assertIn('"meta", "genomics", "structbio"])', fn)                          # 허용 목록(2026-12-11 구조화학 추가)
        self.assertIn("const DOC_ID_RE = { genomics: " + self.GX_ID + ", structbio: ", fn)   # id 꼴
        self.assertIn("export function validTarget(exam, id) { return EXAMS.has(exam) && idOk(exam, id); }", fn)   # 올릴 때
        self.assertIn('if (!idOk(exam, id)) return json({ error: "id 형식" }, 400);', fn)                            # 받을 때
        self.assertIn("kmle|usmle|imaging|variant|concept|genomics|structbio", fn)      # 오류 글
        self.assertIn("function dirPath(exam) { return `state/ink_sync/${exam}`; }", fn)   # ink-data:state/ink_sync/genomics/<id>.json
        # 세 곳(서버 · 엔진 · 잇는 파일)의 id 꼴이 같다 — 그 꼴이 엉뚱한 id 를 거절하는지는 여기서 직접 본다
        self.assertIn("re: " + self.GX_ID + ",", self.ink)
        self.assertIn("ID_RE = " + self.GX_ID + ";", self.glue)
        rx = re.compile(self.GX_ID.strip("/"))
        for good in ("genomics-ch01", "genomics-ch18", "genomics-p01"):
            self.assertTrue(rx.match(good), good)
        for bad in ("genomics-ch4", "genomics-ch004", "genomics-x01", "kmle-2026-1859", "cn.a.b", "genomics-ch04/../x", "genomics-ch04.json", ""):
            self.assertFalse(rx.match(bad), bad)

    def test_genomics_page_loads_the_engine_after_its_app_with_the_cache_version(self):
        html = self.html
        ver = re.search(r'const VERSION = "medkos-v(\d+)"', self.sw).group(1)
        tags = [f'<script src="genomics-app.js?v={ver}"></script>', f'<script src="synckey.js?v={ver}"></script>',
                f'<script src="ink.js?v={ver}" data-ink-host="genomics"></script>', f'<script src="genomics-ink.js?v={ver}"></script>',
                f'<script src="pwa.js?v={ver}"></script>']
        at = [html.find(t) for t in tags]
        self.assertNotIn(-1, at, tags[at.index(-1)] if -1 in at else "")
        self.assertEqual(at, sorted(at))                                                # 글 → 키 → 엔진 → 잇는 파일 → pwa
        for name in ("genomics-ink.js", "ink.js", "synckey.js", "style.css"):           # 오프라인에서도 열리게
            self.assertIn(f'"./{name}"', self.sw, name)
        self.assertIn('<link rel="stylesheet" href="style.css?v=', html)                # 필기장 CSS 는 style.css 에 있다

    def test_genomics_page_never_opens_the_login_screen_by_itself(self):
        ink = self.ink
        self.assertIn('const HOST = (document.currentScript && document.currentScript.getAttribute("data-ink-host")) || "";', ink)
        gate = ink[ink.index("function gateIfNeeded() {"):ink.index("function logout() {")]
        self.assertTrue(gate.split("\n")[1].strip().startswith("if (HOST) return;"), gate[:200])       # 곁 화면에서는 문을 세우지 않는다
        btns = ink[ink.index("function addButtons() {"):ink.index("  addButtons();\n  gateIfNeeded();")]
        self.assertTrue(btns.split("\n")[1].strip().startswith("if (HOST) return;"), btns[:200])       # 메뉴 줄도 건드리지 않는다(서가는 앱에만 있다)
        self.assertIn('const view = HOST ? "" : new URLSearchParams(location.search).get("view");', ink)
        self.assertNotIn("openLogin", self.glue)                                        # 잇는 파일도 로그인 창을 부르지 않는다
        self.assertNotIn("gateIfNeeded", self.glue)
        self.assertIn('<button data-a="key"', ink)                                      # 로그인은 필기장 안의 기존 길로

    def test_note_button_contract_between_the_page_and_the_glue(self):
        app, glue = self.app, self.glue
        self.assertIn('class="gx-ink-b" data-ink="', app)                               # 장 · 스레드 머리의 단추(처음에는 숨김)
        self.assertIn("hidden>✍ 이 글에 필기</button>", app)
        self.assertIn('document.dispatchEvent(new CustomEvent("gx:render"))', app)      # 화면을 다시 그릴 때마다
        self.assertIn("window.GENOMICS_APP = { paper: paper, title: titleOf, has:", app)
        self.assertIn('data-bk="', app)                                                 # 덩이 이름표 — 필기가 붙는 자리
        self.assertIn('document.addEventListener("gx:render"', glue)
        self.assertIn('document.addEventListener("medkos:ink", paint);', glue)          # 필기장이 닫히면 획 수를 다시 적는다
        self.assertIn('"button.gx-ink-b[data-ink]"', glue)
        self.assertIn("b.hidden = false;", glue)
        self.assertIn('"✍ 필기 " + n + "획"', glue)
        self.assertIn('b.classList.toggle("has"', glue)
        self.assertIn("INK.open(EXAM, id)", glue)
        self.assertIn("INK.sources[EXAM] = {", glue)
        self.assertIn('new CustomEvent("medkos:ink")', self.ink)
        # 앱의 「필기 모음」 은 유전체학 번들이 없어 종이를 못 연다 → 그 화면으로 가는 링크, 그쪽은 ?ink=1 이면 바로 연다
        self.assertIn('href: (id) => "genomics.html?ink=1#" + id', self.ink)
        self.assertIn('if (q.get("ink") === "1") {', glue)

    def test_engine_treats_the_text_like_a_note_but_takes_no_snapshot(self):
        ink = self.ink
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        self.assertIn("const docSrc = (exam, id) => (DOCS[exam] && DOCS[exam].re.test(String(id)) && SOURCES[exam]) || null;", ink)
        self.assertIn('const isC = exam === "concept" || !!src;', ink)                  # 덩이 · 코넬 여백 · 저장은 정리본의 길
        self.assertIn("live: isC && !src ? liveConcept(id) : null", ink)                # 판을 뜨지 않는다 — ensureSnap 은 live 가 없으면 아무것도 안 한다
        self.assertIn("if (!st || !rec || st.kind !== \"concept\" || st.old || rec.doc.n || !st.live || !countStrokes(rec.doc)) return false;", ink)
        self.assertIn("if (st.src) return docInto(st);", ink)
        self.assertIn("ok = st.src.paper(box, st.id) !== false;", ink)
        self.assertIn('let k = "g:" + (bk != null && bk !== "" ? bk : "x" + i);', ink)  # 덩이 이름 = 글이 단 이름표
        self.assertIn('const canCols = st.kind === "concept" && !st.src && cw >= 700;', ink)   # 긴 글은 한 단
        self.assertIn('if (isC && UI.st.src) { UI.el.querySelector("[data-a=cloze]").hidden = true; rb.hidden = true; }', ink)
        self.assertIn("if (DOCS[exam] && !src) return;", ink)                           # 공급자가 없는 화면에서는 열지 않는다
        # 서버가 아직 옛 판(400)이면 그 종류만 기기에 두고, 다른 필기의 동기화는 막지 않는다
        self.assertIn("if (r.status === 400 && DOCS[exam]) { NET.old[exam] = Date.now(); return null; }", ink)
        self.assertIn("if (NET.available === false || serverOld(rec.exam)) return \"local\";", ink)
        # 종이 안에 스스로 스크롤하는 상자를 두지 않는다(Safari 가 종이를 흐리게 굳힌다)
        self.assertIn(".ink-doc .gx-fig-box{overflow:visible !important}", css)
        self.assertIn(".ink-doc table{display:table !important; overflow:visible !important; max-width:100%}", css)

    @unittest.skipUnless(NODE, "node 없음")
    def test_glue_script_parses(self):
        r = subprocess.run([NODE, "--check", str(DOCS / "genomics-ink.js")], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr[-400:])


if __name__ == "__main__":
    unittest.main(verbosity=1)
