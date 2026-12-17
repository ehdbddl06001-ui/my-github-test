"""세션 마이그레이션·삭제 전파·백업 검증 — 브라우저 없이 고정 입력 사용."""
import subprocess
import unittest
from pathlib import Path


def core(name):
    js = (Path(__file__).resolve().parents[1] / "docs" / (name + ".js")).read_text(encoding="utf-8")
    return js.split("/* <" + name + "-core>")[1].split("/* </" + name + "-core> */")[0].split("\n",1)[1]


class Sessions(unittest.TestCase):
    def test_migration_backup(self):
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
        subprocess.run(["node","-e",core("tracks-sync")+"""
const a=require('assert').strict, row={at:'2026-02-01',value:{id:'a'}};
const A={portable:{'sessions/kmle':row,'sessions/reading':row}},
 B={portable:{'sessions/kmle':{at:'2026-02-02',value:null},'sessions/usmle':row}};
const m=mergeTracks(A,B);
a.deepEqual(m,mergeTracks(B,A)); a.deepEqual(m,mergeTracks(A,m));
a.equal(m.portable['sessions/kmle'].value,null); a.equal(Object.keys(m.portable).length,3);
a.equal(countItems(m),3);
"""],check=True)


if __name__ == "__main__":
    unittest.main()
