"""세션 마이그레이션·삭제 전파·백업 검증 — 브라우저 없이 고정 입력 사용."""
import shutil
import subprocess
import unittest
from pathlib import Path


def core(name):
    js = (Path(__file__).resolve().parents[1] / "docs" / (name + ".js")).read_text(encoding="utf-8")
    return js.split("/* <" + name + "-core>")[1].split("/* </" + name + "-core> */")[0].split("\n",1)[1]


class Sessions(unittest.TestCase):
    def test_migration_backup(self):
        if not shutil.which("node"):
            self.skipTest("node 없음")
        subprocess.run(["node","-e",core("sessions")+"""
const a=require('assert').strict, at='2026-02-03', legacy={exam:'kmle',ids:['a'],pos:0,answers:[0]};
const sessions=migrateProgress(legacy,{},at);
a.equal(migrateProgress(legacy,sessions,at),sessions);
for (let k of ['usmle','imaging']) sessions[k]={at,value:{...legacy,exam:k}};
sessions.constellation_bridge={at,value:{...legacy,bridge:'basic',bridgeSignature:['a']}};
sessions.clinical_sim={at,value:{selected:1,steps:[]}};
sessions.reading={at,value:{type:'paper',id:'p',scroll:300}};
const b={v:2,sessions,research_gaps:{},subscriptions:['AI'],paper_reading:{}};
a.deepEqual(validateBackup({...b,medkos_sync_key:'forbidden'}),b);
a.throws(()=>validateBackup({...b,subscriptions:'bad'}));
a.throws(()=>validateBackup({...b,paper_reading:{p:{progress:101}}}));
sessions.reading.value.scroll=-1;
a.throws(()=>validateBackup(b));
"""],check=True)

    def test_merge(self):
        if not shutil.which("node"):
            self.skipTest("node 없음")
        subprocess.run(["node","-e",core("tracks-sync")+"""
const a=require('assert').strict, row={at:'2026-02-01',value:{id:'a'}};
const A={portable:{'sessions/kmle':row,'sessions/reading':row}},
 B={portable:{'sessions/kmle':{at:'2026-02-02',value:null},'sessions/usmle':row}};
const m=mergeTracks(A,B);
a.deepEqual(m,mergeTracks(B,A)); a.deepEqual(m,mergeTracks(A,m));
a.equal(m.portable['sessions/kmle'].value,null); a.equal(Object.keys(m.portable).length,3);
a.equal(countItems(m),3);
"""],check=True)

    def test_restore_asks_first(self):
        """복구는 한 번 묻고 한다 · 실습 메모는 파일 백업에만 싣는다(2026-12-18)."""
        js = (Path(__file__).resolve().parents[1] / "docs" / "sessions.js").read_text(encoding="utf-8")
        click = js[js.index('el("restoreBackup").onclick'):js.index('document.addEventListener("medkos:tracks-sync"')]
        self.assertLess(click.index("confirm("), click.index("restore(pending)"), "확인한 뒤에만 바꾼다")
        self.assertIn("if (!pending) return;", click)
        self.assertIn("JSON.stringify(exportBackup())", js, "내려받는 백업에는 실습 메모가 들어간다")
        sync = js[js.index("  function portable() {"):js.index("  function restore(b) {")]
        self.assertNotIn("clerkship", sync, "동기화 경로는 메모를 내보내지 않는다")
        restore = js[js.index("  function restore(b) {"):js.index("  let stopReading;")]
        self.assertIn("{...notes(),...b.clerkship_notes}", restore, "백업에 없는 기간의 메모는 지우지 않는다")

    def test_backup_notes(self):
        if not shutil.which("node"):
            self.skipTest("node 없음")
        subprocess.run(["node","-e",core("sessions")+"""
const a=require('assert').strict, at='2026-02-03';
const b={v:2,sessions:{reading:{at,value:{type:'paper',id:'p',scroll:3}},kmle:{at,value:null}},research_gaps:{},subscriptions:['AI'],paper_reading:{}};
a.deepEqual(validateBackup({...b,clerkship_notes:{}}),b);                       // 빈 메모는 싣지 않는다
const noted={...b,clerkship_notes:{'Cardiology|2026-01-02':'회진 메모',f1:'둘째'}};
a.deepEqual(validateBackup(noted),noted);
a.throws(()=>validateBackup({...b,clerkship_notes:['x']}));
a.throws(()=>validateBackup({...b,clerkship_notes:{f1:3}}));
a.equal(backupSummary(b),'세션 1 · 구독 1 · 연구 공백 0 · 논문 읽기 0');
a.equal(backupSummary(noted),'세션 1 · 구독 1 · 연구 공백 0 · 논문 읽기 0 · 실습 메모 2');
"""],check=True)


if __name__ == "__main__":
    unittest.main()
