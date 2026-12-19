#!/usr/bin/env python3
"""test_structbio.py — 「🧬 구조화학 · 분자 3D 랩」 회귀 시험.

보는 것(고정 픽스처 — 실제 content/ · docs/assets/ 를 훑지 않는다):
  1. 구조 파일 읽기: mmCIF · PDB 에서 Cα · 서열 · 리간드 · 2차 구조, PAE 32×32 줄이기, pLDDT 통계, 부위 번호 맞추기.
  2. 받아 오기 안전장치: --fixture 로 오프라인 수집, **실패해도 기존 캐시를 덮지 않는다**, 전부 실패하면 exit 1.
  3. 들이기 결정론: 같은 입력 → 같은 카드 · 캐시. RFdiffusion 엔 pLDDT 를 적지 않는다. 지표를 손으로 못 적게.
  4. 계약: 카드의 지표 ↔ 캐시 대조 · 빠진 절 · confidence high · 없는 정리본 id · 등록부에 없는 PDB · 가짜 문헌 줄.
  5. 화면 배선: theme.js → style.css 순서 · sw.js VERSION/SHELL/DATA_RE · 모든 화면의 탭 · 색 값 금지 · 필기 허용 목록 · publish/워크플로.
  6. tracks-sync.js 의 structbio 영역 병합(교환 · 멱등 · 결합)과 3D 엔진의 순수 계산(node).
node 가 없으면(PC) JS 실행 시험은 건너뛰고 Actions(tests.yml)에서 돈다.
"""
from __future__ import annotations

import copy
import json
import re
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DOCS = ROOT / "docs"
sys.path.insert(0, str(HERE))

import export_structbio_web as E  # noqa: E402
import fetch_structbio as F  # noqa: E402
import ingest_structbio_run as I  # noqa: E402

COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(")
UI_FILES = ("structbio.css", "structbio-3d.js", "structbio-app.js", "structbio-ink.js")
NAV_PAGES = ("index.html", "papers.html", "search.html", "whatsnew.html", "ailab.html", "research.html",
             "ailab-basics.html", "atlas3d.html", "genomics.html", "constellation.html", "structbio.html")

# ───────── 고정 픽스처 ─────────
# 세 잔기짜리 장난감 PDB. 좌표는 손으로 고른 값이다(실제 단백질이 아니다 — 읽기 규칙만 본다).
PDB_TEXT = """\
HEADER    TEST
ATOM      1  N   GLY A   1       0.000   0.000   0.000  1.00 90.00           N
ATOM      2  CA  GLY A   1       1.000   0.000   0.000  1.00 90.00           C
ATOM      3  C   GLY A   1       2.000   0.000   0.000  1.00 90.00           C
ATOM      4  CA  ALA A   2       4.800   0.600   0.000  1.00 70.00           C
ATOM      5  CA  THR A   3       8.600   1.200   0.000  1.00 40.00           C
ATOM      6  CA  GLY B   1      30.000   0.000   0.000  1.00 20.00           C
HETATM    7  C1  STI A 401       5.000   3.000   0.000  1.00 30.00           C
HETATM    8  O   HOH A 501      99.000  99.000  99.000  1.00 10.00           O
END
"""

CIF_TEXT = """\
data_TEST
loop_
_struct_conf.conf_type_id
_struct_conf.beg_auth_asym_id
_struct_conf.beg_auth_seq_id
_struct_conf.end_auth_asym_id
_struct_conf.end_auth_seq_id
HELX_RH_AL_P A 1 A 2
STRN A 3 A 3
loop_
_atom_site.group_PDB
_atom_site.label_atom_id
_atom_site.label_comp_id
_atom_site.label_asym_id
_atom_site.auth_asym_id
_atom_site.auth_seq_id
_atom_site.type_symbol
_atom_site.B_iso_or_equiv
_atom_site.Cartn_x
_atom_site.Cartn_y
_atom_site.Cartn_z
ATOM CA GLY A A 1 C 92.00 0.000 0.000 0.000
ATOM CA ALA A A 2 C 71.00 3.800 0.000 0.000
ATOM CA THR A A 3 C 40.00 7.600 0.000 0.000
HETATM C1 STI A A 401 C 30.00 4.000 2.000 0.000
"""


def cache(key: str, **kw):
    """캐시 한 벌 — load_assets 가 보는 칸만 채운다."""
    n = kw.pop("n", 3)
    b = {"key": key, "source": "afdb", "name": "장난감 단백질", "n": n, "seq": "GAT"[:n] or "G" * n,
         "ca": [[float(i) * 3.8, 0.0, 0.0] for i in range(n)], "ss": "HHC"[:n] or "C" * n,
         "plddt": [92.0, 71.0, 40.0][:n], "meanPlddt": round(sum([92.0, 71.0, 40.0][:n]) / n, 2),
         "res": list(range(1, n + 1)), "sites": [], "ligands": [], "structures": [], "pdb": [], "diffs": [],
         "fetchedAt": "2026-12-11"}
    b.update(kw)
    return b


def write_assets(folder: Path, *bundles):
    folder.mkdir(parents=True, exist_ok=True)
    for b in bundles:
        (folder / f"{b['key']}.json").write_text(json.dumps(b, ensure_ascii=False), encoding="utf-8")
    return E.load_assets(folder)


TARGET = {"key": "toy", "name": "장난감", "gene": "TOY", "uniprot": "P00001", "pdb_ids": ["1ABC", "2ABC"],
          "structures": [], "ligand_names": {}, "sites": [], "concepts": []}

MOD_BODY = """
## 한눈에

장난감 모듈이다. 구조를 하나 띄워 본다.

::view toy

## 수학·기하 직관

두 잔기 사이 거리는 늘 3.8 Å 쯤이다.

::lab rama

## 아키텍처·원리

되풀이해 고친다.

## 판독·검증 체크

pLDDT 가 70 아래면 모양으로 읽지 않는다.

## 의학·약리학 연결

약이 붙는 자리를 본다.

## 스스로 묻기

### 질문 1

pLDDT 가 높은데 PAE 가 큰 경우는 무엇인가.

**답**: 조각마다는 확실하고 조각끼리의 배치는 모른다는 뜻이다.

### 질문 2

MSA 가 얕으면 무엇이 흔들리는가.

**답**: 공진화 신호가 얇아 접촉 예측의 바탕이 약해진다.

### 질문 3

예측 구조로 말할 수 없는 것은.

**답**: 리간드 · 이온이 붙은 상태, 그리고 변이의 임상 영향.

## 문헌

1. Jumper J, et al. Highly accurate protein structure prediction with AlphaFold. Nature 2021. PMID 34265844.
2. Kyte J, Doolittle RF. A simple method for displaying the hydropathic character of a protein. J Mol Biol 1982. PMID 7108955.
"""

CASE_BODY = """
## 임상·약리 맥락

장난감 케이스다.

## 구조적 기전

| 구조 | 잔기 | 거리 |
|---|---|---|
| 1ABC | T3 | 4.0 Å |

## 변이·결합 포켓 해석

주머니가 좁아진다.

## AlphaFold·실험 구조 한계

예측엔 리간드가 없다.

## 문헌

1. Jumper J, et al. Nature 2021. PMID 34265844.
2. Kyte J, Doolittle RF. J Mol Biol 1982. PMID 7108955.
"""

RUN_BODY = """
## 실행 설정

ColabFold 로 돌렸다.

## 실측 지표

평균 pLDDT 67.67.

## 구조 관찰

앞쪽이 확실하고 뒤쪽이 흐리다.

## 스레드

### Claude · 2026-12-11

낮은 구간이 꼬리에 몰려 있다.
"""


def mod_meta(**kw):
    m = {"id": "sb-mod-01", "type": "structbio", "kind": "module", "stage": 1, "stage_name": "기하",
         "topic": "Structural Biology", "subtopic": "장난감 모듈", "status": "full",
         "math_lenses": ["geometry"], "labs": ["rama"], "minutes": 20, "date": "2026-12-11",
         "updated": "2026-12-11", "confidence": "medium", "source": "장난감", "tags": ["structbio"]}
    m.update(kw)
    return m


def case_meta(**kw):
    m = {"id": "sb-case-01", "type": "structbio", "kind": "case", "topic": "Structural Biology",
         "subtopic": "장난감 케이스", "target_key": "toy", "gene": "TOY", "uniprot": "P00001",
         "mutations": ["T3I"], "drugs": ["imatinib"], "pdb_ids": ["1ABC"], "concepts": [],
         "date": "2026-12-11", "updated": "2026-12-11", "confidence": "medium", "source": "장난감", "tags": ["structbio"]}
    m.update(kw)
    return m


def run_meta(**kw):
    m = {"id": "sb-run-2026-0001", "type": "structbio", "kind": "run", "topic": "Structural Biology",
         "subtopic": "장난감 실행", "tool": "colabfold", "target": "장난감", "seq_len": 3,
         "mean_plddt": 67.67, "ptm": None, "iptm": None, "date": "2026-12-11", "updated": "2026-12-11",
         "confidence": "low", "source": "내 실행", "tags": ["structbio"]}
    m.update(kw)
    return m


def full_docs():
    """6단계를 다 채운 모듈 묶음 + 케이스 + 실행 로그."""
    docs = []
    for s in range(1, 7):
        docs.append((mod_meta(id=f"sb-mod-0{s}", stage=s, stage_name=E.STAGE_NAME[s],
                              status="full" if s == 1 else "outline",
                              labs=["rama"] if s == 1 else []), MOD_BODY, f"sb-mod-0{s}.md"))
    docs.append((case_meta(), CASE_BODY, "sb-case-01.md"))
    return docs


def build(docs, assets=None, targets=None, concepts=None, known=None):
    return E.build(assets=assets if assets is not None else {"toy": None}, targets=targets or [TARGET],
                   docs=docs, concepts=concepts if concepts is not None else set(),
                   known=known if known is not None else set(), today="2026-12-11")


class Parsing(unittest.TestCase):
    def test_pdb_reading(self):
        tr = F.parse_pdb(PDB_TEXT, "A", ("STI",))
        self.assertEqual(tr["seq"], "GAT")
        self.assertEqual(tr["nums"], [1, 2, 3], "사슬 A 만 · Cα 만 · 번호 순")
        self.assertEqual(len(tr["ca"]), 3)
        self.assertAlmostEqual(tr["ca"][1][0], 4.8, places=3)
        self.assertEqual(sorted(tr["ligands"]), ["STI"], "물(HOH)은 리간드가 아니다")
        self.assertEqual(len(tr["ligands"]["STI"]), 1)
        self.assertEqual(tr["b"], [90.0, 70.0, 40.0], "B 칸을 그대로 읽는다(pLDDT 로 쓰일 값)")
        self.assertEqual(tr["ssSource"], "ca-geometry", "PDB 에 HELIX · SHEET 기록이 없으면 기하로 어림한다")

    def test_cif_reading_and_secondary_structure(self):
        tr = F.parse_cif(CIF_TEXT, "A", ("STI",))
        self.assertEqual(tr["seq"], "GAT")
        self.assertEqual(tr["ss"], "HHE", "_struct_conf 의 나선 · 가닥을 쓴다")
        self.assertEqual(tr["ssSource"], "file")
        self.assertEqual(sorted(tr["ligands"]), ["STI"])
        self.assertEqual(tr["b"], [92.0, 71.0, 40.0])
        same = F.parse_structure(CIF_TEXT, "x.cif", "A", ("STI",))
        self.assertEqual(same["seq"], tr["seq"])
        self.assertEqual(F.parse_structure(PDB_TEXT, "x.pdb", "A")["seq"], "GAT", "확장자로 형식을 가린다")

    def test_ss_from_ca_is_same_length_and_only_known_letters(self):
        ca = [[i * 3.8, 0.0, 0.0] for i in range(12)]
        ss = F.ss_from_ca(ca)
        self.assertEqual(len(ss), 12)
        self.assertEqual(set(ss) - set("HEC"), set())

    def test_pae_downsample_keeps_size_squared_and_range(self):
        mat = [[abs(i - j) * 0.5 for j in range(64)] for i in range(64)]
        g = F.downsample_pae(mat, 32)
        self.assertEqual(g["size"], 32)
        self.assertEqual(g["n"], 64)
        self.assertEqual(len(g["values"]), 32 * 32)
        self.assertLess(g["values"][0], g["values"][31], "대각선에서 멀어지면 커진다")
        self.assertGreaterEqual(g["max"], max(g["values"]))
        self.assertLess(g["mean"], g["max"])
        small = F.downsample_pae([[1.0, 2.0], [2.0, 1.0]], 32)
        self.assertEqual(small["size"], 2, "잔기보다 잘게 쪼개지 않는다")
        self.assertEqual(len(small["values"]), 4)

    def test_pae_reader_accepts_both_shapes(self):
        flat, mx = F.parse_pae([{"predicted_aligned_error": [[0.0, 1.0], [1.0, 0.0]], "max_predicted_aligned_error": 31.75}])
        self.assertEqual(flat, [[0.0, 1.0], [1.0, 0.0]])
        self.assertEqual(mx, 31.75)
        direct, _ = F.parse_pae({"pae": [[0.0, 2.0], [2.0, 0.0]]})
        self.assertEqual(direct[0][1], 2.0)
        with self.assertRaises(F.FetchError):
            F.parse_pae({"nothing": 1})      # 없으면 빈 값으로 넘기지 않고 멈춘다

    def test_plddt_stats_bands(self):
        st = F.plddt_stats([95.0, 80.0, 60.0, 10.0])
        self.assertAlmostEqual(st["meanPlddt"], 61.25, places=2)
        self.assertEqual(st["plddtFrac"], {"vh": 0.25, "h": 0.25, "l": 0.25, "vl": 0.25})

    def test_site_letters_are_checked_against_the_sequence(self):
        seq = "MGATTGA"
        ok = F.check_sites([{"res": 3, "aa": "A", "kind": "active", "label": "장난감 부위"}], seq, "toy")
        self.assertEqual(ok[0]["res"], 3)
        with self.assertRaises(F.FetchError):
            F.check_sites([{"res": 3, "aa": "W", "kind": "active", "label": "틀린 글자"}], seq, "toy")
        with self.assertRaises(F.FetchError):
            F.check_sites([{"res": 99, "aa": "A", "kind": "active", "label": "밖"}], seq, "toy")
        with self.assertRaises(F.FetchError):
            F.check_sites([{"res": 3, "aa": "A", "kind": "장난", "label": "모르는 종류"}], seq, "toy")

    def test_offset_moves_experimental_numbers_onto_uniprot(self):
        ref = "MGATTGAKLV"
        off, ident = F.infer_offset([41, 42, 43], "ATT", ref)
        self.assertEqual(off, -38, "41번이 UniProt 3번이면 덧셈값은 −38")
        self.assertEqual(ident, 1.0)
        self.assertLess(F.infer_offset([1, 2, 3], "WWW", ref)[1], 0.5, "안 겹치면 낮은 일치율로 알린다")

    def test_bundle_has_no_runaway_size(self):
        tr = F.parse_pdb(PDB_TEXT, "A", ("STI",))
        b = F.make_bundle("toy", tr, plddt=[90.0, 70.0, 40.0],
                          pae=[[0.0, 1.0, 2.0], [1.0, 0.0, 1.0], [2.0, 1.0, 0.0]],
                          extra={"source": "afdb", "fetchedAt": "2026-12-11"})
        self.assertEqual(b["key"], "toy")
        self.assertEqual(b["n"], 3)
        self.assertEqual(b["meanPlddt"], 66.67)
        self.assertEqual(b["plddt"], [90, 70, 40])
        self.assertEqual(b["paeGrid"]["size"], 3)
        self.assertLess(len(json.dumps(b, ensure_ascii=False).encode()), F.MAX_BYTES,
                        "한 캐시 파일은 40 KB 미만이어야 한다(화면이 그때그때 받는다)")
        self.assertTrue(all(len(q) == 3 for q in b["ca"]))
        self.assertAlmostEqual(sum(p[0] for p in b["ca"]), 0.0, places=1, msg="무게중심이 원점")
        no = F.make_bundle("toy", tr, plddt=None, pae=None, extra={})
        self.assertIsNone(no["meanPlddt"])
        self.assertIsNone(no["plddt"])
        self.assertIsNone(no["paeGrid"], "없는 지표는 null — 지어내지 않는다")


class Fetching(unittest.TestCase):
    """오프라인 픽스처(--fixture)로 수집 길을 그대로 지난다. 네트워크를 쓰지 않는다."""

    SEQ = "GAT"

    def _fixture(self, tmp: Path, *, uniprot="P00001", pdb="1ABC", broken=False):
        (tmp / "afdb").mkdir(parents=True, exist_ok=True)
        (tmp / "rcsb").mkdir(parents=True, exist_ok=True)
        if broken:
            return
        (tmp / "afdb" / f"{uniprot}.json").write_text(json.dumps([{
            "entryId": f"AF-{uniprot}-F1", "uniprotAccession": uniprot, "uniprotDescription": "장난감 단백질",
            "organismScientificName": "Homo sapiens", "latestVersion": 6, "modelCreatedDate": "2024-06-01",
            "globalMetricValue": 67.67, "sequence": self.SEQ, "gene": "TOY",
            "cifUrl": "https://alphafold.ebi.ac.uk/files/model.cif",
            "paeDocUrl": "https://alphafold.ebi.ac.uk/files/pae.json",
        }]), encoding="utf-8")
        (tmp / "afdb" / "model.cif").write_text(CIF_TEXT, encoding="utf-8")
        (tmp / "afdb" / "pae.json").write_text(json.dumps(
            [{"predicted_aligned_error": [[0.0, 1.0, 2.0], [1.0, 0.0, 1.0], [2.0, 1.0, 0.0]],
              "max_predicted_aligned_error": 31.75}]), encoding="utf-8")
        (tmp / "rcsb" / f"{pdb}.json").write_text(json.dumps(
            {"rcsb_id": pdb, "struct": {"title": "장난감 실험 구조"},
             "exptl": [{"method": "X-RAY DIFFRACTION"}],
             "rcsb_entry_info": {"resolution_combined": [2.1]},
             "rcsb_accession_info": {"initial_release_date": "2005-01-01T00:00:00Z"}}), encoding="utf-8")
        (tmp / "rcsb" / f"{pdb}.cif").write_text(CIF_TEXT, encoding="utf-8")

    def _targets(self, tmp: Path, pdb="1ABC"):
        y = tmp / "targets.yaml"
        y.write_text(
            "targets:\n"
            "  toy:\n"
            "    name: 장난감\n"
            "    gene: TOY\n"
            "    uniprot: P00001\n"
            f"    pdb_ids: [{pdb}]\n"
            "    ligand_names:\n"
            "      STI: imatinib(이매티닙)\n"
            "    structures:\n"
            f"      - pdb: {pdb}\n"
            "        chain: A\n"
            "        ligands: [STI]\n"
            "        label: 장난감 실험 구조\n"
            "    sites:\n"
            "      - res: 3\n"
            "        aa: T\n"
            "        kind: active\n"
            "        label: 장난감 활성 부위\n", encoding="utf-8")
        return y

    def _cli(self, tmp: Path, out: Path, *extra):
        cmd = [sys.executable, str(HERE / "fetch_structbio.py"), "--fixture", str(tmp),
               "--targets", str(self._targets(tmp)), "--out", str(out), "--date", "2026-12-11", *extra]
        env = {"PYTHONIOENCODING": "utf-8", "PYTHONUTF8": "1"}
        import os
        e = dict(os.environ)
        e.update(env)
        return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", env=e)

    def test_offline_fixture_writes_cache(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            tmp = Path(d)
            self._fixture(tmp)
            out = tmp / "out"
            r = self._cli(tmp, out)
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            self.assertEqual({p.stem for p in out.glob("*.json")}, {"toy", "toy-1abc"})
            b = json.loads((out / "toy.json").read_text(encoding="utf-8"))
            self.assertEqual(b["n"], 3)
            self.assertEqual(b["meanPlddt"], 67.67)
            self.assertEqual(b["source"], "afdb")
            self.assertEqual(b["version"], 6)
            self.assertEqual([s["pdb"] for s in b["structures"]], ["1ABC"])
            self.assertEqual(b["sites"][0]["res"], 3)
            self.assertEqual(b["paeGrid"]["size"], 3)
            exp = json.loads((out / "toy-1abc.json").read_text(encoding="utf-8"))
            self.assertEqual(exp["source"], "rcsb")
            self.assertEqual(exp["resolution"], 2.1)
            self.assertEqual(exp["method"], "X-RAY DIFFRACTION")
            self.assertIsNone(exp["plddt"], "실험 구조엔 pLDDT 가 없다")
            self.assertEqual(exp["ligands"][0]["name"], "imatinib(이매티닙)")
            got, errs = E.load_assets(out)
            self.assertEqual(errs, [], f"받아 온 캐시가 제 계약을 깬다: {errs}")
            self.assertEqual(set(got), {"toy", "toy-1abc"})

    def test_failure_keeps_the_old_cache(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            tmp = Path(d)
            out = tmp / "out"
            out.mkdir()
            old = cache("toy", label="지난주에 받은 것")
            (out / "toy.json").write_text(json.dumps(old, ensure_ascii=False), encoding="utf-8")
            self._fixture(tmp, broken=True)        # 받을 수 없는 상태
            r = self._cli(tmp, out)
            self.assertEqual(r.returncode, 1, "전부 실패하면 exit 1 — 「바뀐 것 없음」으로 위장하지 않는다")
            self.assertIn("::warning::", r.stdout)
            kept = json.loads((out / "toy.json").read_text(encoding="utf-8"))
            self.assertEqual(kept["label"], "지난주에 받은 것", "실패했는데 기존 캐시를 덮었다")

    def test_dry_run_writes_nothing(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            tmp = Path(d)
            self._fixture(tmp)
            out = tmp / "out"
            r = self._cli(tmp, out, "--dry-run")
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            self.assertFalse(list(out.glob("*.json")) if out.exists() else [], "--dry-run 은 파일을 쓰지 않는다")

    def test_registry_mistakes_fail_the_target_not_the_file(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            tmp = Path(d)
            self._fixture(tmp)
            y = self._targets(tmp)
            y.write_text(y.read_text(encoding="utf-8").replace("aa: T", "aa: W"), encoding="utf-8")   # 틀린 잔기 글자
            out = tmp / "out"
            cmd = [sys.executable, str(HERE / "fetch_structbio.py"), "--fixture", str(tmp), "--targets", str(y),
                   "--out", str(out), "--date", "2026-12-11"]
            import os
            e = dict(os.environ)
            e.update({"PYTHONIOENCODING": "utf-8", "PYTHONUTF8": "1"})
            r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", env=e)
            self.assertEqual(r.returncode, 1)
            self.assertFalse(list(out.glob("*.json")) if out.exists() else [], "틀린 등록부로 캐시를 쓰지 않는다")

    def test_unchanged_structure_is_not_rewritten(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "toy.json"
            p.write_text(json.dumps(cache("toy", fetchedAt="2026-12-04"), ensure_ascii=False), encoding="utf-8")
            self.assertTrue(F.same_but_date(p, cache("toy", fetchedAt="2026-12-11")),
                            "날짜만 다르면 같은 것으로 본다(빈 커밋 방지)")
            self.assertFalse(F.same_but_date(p, cache("toy", fetchedAt="2026-12-11", meanPlddt=80.0)))


class Ingesting(unittest.TestCase):
    SCORES = {"plddt": [92.0, 71.0, 40.0], "ptm": 0.81,
              "pae": [[0.0, 1.0, 2.0], [1.0, 0.0, 1.0], [2.0, 1.0, 0.0]]}

    def _build(self, **kw):
        args = dict(run_id="sb-run-2026-0001", tool="colabfold", target="장난감 단백질",
                    structure_name="toy.pdb", structure_text=PDB_TEXT, scores=self.SCORES,
                    scores_name="toy_scores.json", date="2026-12-11", chain="A")
        args.update(kw)
        return I.build(**args)

    def test_card_and_cache_are_deterministic(self):
        b1, c1 = self._build()
        b2, c2 = self._build()
        self.assertEqual(json.dumps(b1, ensure_ascii=False, sort_keys=True),
                         json.dumps(b2, ensure_ascii=False, sort_keys=True))
        self.assertEqual(c1, c2, "같은 입력이면 카드도 글자까지 같아야 한다")

    def test_metrics_come_from_the_file(self):
        b, card = self._build()
        self.assertEqual(b["key"], "run-sb-run-2026-0001")
        self.assertEqual(b["n"], 3)
        self.assertEqual(b["meanPlddt"], 67.67)
        self.assertEqual(b["ptm"], 0.81)
        self.assertEqual(b["source"], "run")
        self.assertIn("mean_plddt: 67.67", card)
        self.assertIn("seq_len: 3", card)
        self.assertIn("ptm: 0.81", card)
        self.assertNotIn("confidence: high", card)
        self.assertNotIn("review_status: reviewed", card)
        for sec in E.RUN_SECTIONS:
            self.assertIn(f"## {sec}", card)

    def test_card_passes_the_contract_with_its_own_cache(self):
        import tempfile
        b, card = self._build()
        meta, body = E.parse_front(card, "sb-run-2026-0001.md", [])
        self.assertTrue(meta, "스크립트가 쓴 카드의 frontmatter 를 읽지 못한다")
        with tempfile.TemporaryDirectory() as d:
            assets, errs = write_assets(Path(d), cache("toy"), b)
            self.assertEqual(errs, [], errs)
            _, errs = E.build(docs=full_docs() + [(meta, body, "sb-run-2026-0001.md")], targets=[TARGET],
                              assets=assets, concepts=set(), known=set(), today="2026-12-11")
            self.assertEqual(errs, [], f"스크립트가 쓴 카드가 제 검사를 통과하지 못한다: {errs}")

    def test_rfdiffusion_gets_no_plddt(self):
        b, card = self._build(tool="rfdiffusion", scores=None, scores_name="")
        self.assertIsNone(b.get("plddt"), "설계 뼈대의 B-factor 칸은 pLDDT 가 아니다")
        self.assertIsNone(b.get("meanPlddt"))
        self.assertIn("mean_plddt: null", card)
        self.assertIn("rfdiffusion", card)

    def test_pae_of_wrong_size_is_dropped_not_guessed(self):
        b, card = self._build(scores={"plddt": [92.0, 71.0, 40.0], "ptm": 0.81},
                              pae_obj={"pae": [[0.0, 1.0], [1.0, 0.0]]}, pae_name="pae.json")
        self.assertIsNone(b.get("paeGrid"), "사슬 길이와 다른 PAE 는 버린다")

    def test_low_segments_are_read_from_values(self):
        segs = I.low_segments([95.0, 94.0, 40.0, 38.0, 39.0, 41.0, 39.0, 93.0], cut=50.0, min_len=5)
        self.assertEqual(segs, [(3, 7)], "50 이하가 다섯 잔기 넘게 이어지는 구간만")
        self.assertEqual(I.low_segments([95.0, 94.0, 10.0, 10.0], cut=50.0, min_len=5), [], "짧은 토막은 세지 않는다")

    def test_next_run_id_counts_the_folder(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            runs = Path(d)
            self.assertEqual(I.next_run_id(2026, runs), "sb-run-2026-0001")
            (runs / "sb-run-2026-0001.md").write_text("id: sb-run-2026-0001\n", encoding="utf-8")
            (runs / "sb-run-2026-0007.md").write_text("id: sb-run-2026-0007\n", encoding="utf-8")
            self.assertEqual(I.next_run_id(2026, runs), "sb-run-2026-0008")
            self.assertEqual(I.next_run_id(2027, runs), "sb-run-2027-0001")


class Contract(unittest.TestCase):
    """카드 ↔ 캐시 계약. 넘긴 픽스처만 본다(실제 content/ 를 읽지 않는다)."""

    def setUp(self):
        import tempfile
        self._tmp = tempfile.TemporaryDirectory()
        self.folder = Path(self._tmp.name)
        self.assets, errs = write_assets(self.folder, cache("toy"))
        self.assertEqual(errs, [], errs)

    def tearDown(self):
        self._tmp.cleanup()

    def _errs(self, docs=None, **kw):
        kw.setdefault("assets", self.assets)
        _, errs = E.build(docs=docs if docs is not None else full_docs(), targets=kw.pop("targets", [TARGET]),
                          assets=kw.pop("assets"), concepts=kw.pop("concepts", set()),
                          known=kw.pop("known", set()), today="2026-12-11")
        return errs

    def test_good_fixture_passes(self):
        data, errs = E.build(docs=full_docs(), targets=[TARGET], assets=self.assets, concepts=set(), known=set(), today="2026-12-11")
        self.assertEqual(errs, [], errs)
        self.assertEqual(data["stats"]["modules"], 6)
        self.assertEqual(data["stats"]["full"], 1)
        self.assertEqual(data["stats"]["cases"], 1)
        self.assertEqual([m["stage"] for m in data["modules"]], [1, 2, 3, 4, 5, 6])
        self.assertEqual(data["modules"][0]["views"], ["toy"])
        self.assertEqual(data["modules"][0]["asks"], 3)
        self.assertEqual(data["generated"], "2026-12-11")
        self.assertEqual(data["lenses"], list(E.LENSES))

    def test_missing_stage_is_an_error(self):
        docs = [d for d in full_docs() if d[0].get("stage") != 4]
        errs = self._errs(docs)
        self.assertTrue(any("4단계" in e for e in errs), errs)

    def test_missing_section_is_an_error(self):
        body = MOD_BODY.replace("## 판독·검증 체크", "## 판독 체크")
        docs = full_docs()
        docs[0] = (mod_meta(), body, "sb-mod-01.md")
        self.assertTrue(any("본문 절 누락" in e for e in self._errs(docs)))

    def test_model_may_not_claim_high_confidence(self):
        docs = full_docs()
        docs[0] = (mod_meta(confidence="high"), MOD_BODY, "sb-mod-01.md")
        self.assertTrue(any("confidence" in e for e in self._errs(docs)))
        docs[0] = (mod_meta(review_status="reviewed"), MOD_BODY, "sb-mod-01.md")
        self.assertTrue(any("review" in e.lower() for e in self._errs(docs)))

    def test_full_needs_three_asks_and_two_refs(self):
        thin = MOD_BODY.split("### 질문 2")[0] + "\n## 문헌\n\n1. Jumper J, et al. Nature 2021. PMID 34265844.\n"
        docs = full_docs()
        docs[0] = (mod_meta(), thin, "sb-mod-01.md")
        errs = self._errs(docs)
        self.assertTrue(any("스스로 묻기" in e for e in errs), errs)
        self.assertTrue(any("문헌" in e for e in errs), errs)

    def test_reference_line_needs_a_real_id(self):
        body = MOD_BODY.replace("PMID 7108955.", "믿어 달라.")
        docs = full_docs()
        docs[0] = (mod_meta(), body, "sb-mod-01.md")
        self.assertTrue(any("PMID" in e for e in self._errs(docs)))

    def test_stage_and_lens_names_are_fixed(self):
        docs = full_docs()
        docs[0] = (mod_meta(stage=2), MOD_BODY, "sb-mod-01.md")
        self.assertTrue(any("stage" in e for e in self._errs(docs)))
        docs[0] = (mod_meta(math_lenses=["beauty"]), MOD_BODY, "sb-mod-01.md")
        self.assertTrue(any("math_lenses" in e for e in self._errs(docs)))
        docs[0] = (mod_meta(labs=["wobble"]), MOD_BODY, "sb-mod-01.md")
        self.assertTrue(any("labs" in e for e in self._errs(docs)))

    def test_view_and_lab_must_exist(self):
        docs = full_docs()
        docs[0] = (mod_meta(), MOD_BODY.replace("::view toy", "::view nosuch"), "sb-mod-01.md")
        self.assertTrue(any("nosuch" in e for e in self._errs(docs)))
        docs[0] = (mod_meta(), MOD_BODY.replace("::lab rama", "::lab magic"), "sb-mod-01.md")
        self.assertTrue(any("magic" in e for e in self._errs(docs)))

    def _compare(self, line: str, assets):
        docs = full_docs()
        docs[0] = (mod_meta(), MOD_BODY + "\n" + line + "\n", "sb-mod-01.md")
        return E.build(docs=docs, targets=[TARGET], assets=assets, concepts=set(), known=set(), today="2026-12-11")

    def test_compare_needs_two_structures_that_can_be_superposed(self):
        """::compare — 번호가 같은 잔기로 겹칠 수 있는 쌍만 통과한다(2026-12-12)."""
        exp = dict(source="rcsb", target="toy", plddt=None, meanPlddt=None)
        assets, errs = write_assets(self.folder, cache("toy"), cache("toy-x", **exp),
                                    cache("toy-far", res=[11, 12, 13], **exp),
                                    cache("toy-two", res=[3, 4, 5], **exp),
                                    cache("other-x", **dict(exp, target="other")))
        self.assertEqual(errs, [], errs)
        self.assertEqual(assets["toy"]["spans"], [[1, 3]])
        self.assertEqual(assets["toy-far"]["spans"], [[11, 13]])
        data, errs = self._compare("::compare toy toy-x\n::compare toy toy-x", assets)
        self.assertEqual(errs, [], errs)
        self.assertEqual(data["modules"][0]["compares"], [["toy", "toy-x"]], "같은 쌍은 한 번만")
        self.assertEqual(data["modules"][1]["compares"], [])
        for line, need in (("::compare toy nosuch", "nosuch.json 이 없다"),          # 없는 열쇠
                           ("::compare toy toy-far", "0개뿐"),                        # 겹치는 잔기 0개
                           ("::compare toy toy-two", "1개뿐"),                        # 점 3개가 안 된다
                           ("::compare toy other-x", "표적이 다르다"),
                           ("::compare toy toy", "같은 구조끼리"),
                           ("::compare toy", "꼴이어야 한다"),
                           ("::compare toy toy-x toy-far", "꼴이어야 한다")):
            _, errs = self._compare(line, assets)
            self.assertTrue(any(need in e for e in errs), f"{line} → {errs}")

    def test_residue_spans(self):
        self.assertEqual(E.res_spans([1, 2, 3, 7, 8, 10]), [[1, 3], [7, 8], [10, 10]])
        self.assertEqual(E.res_spans([]), [])
        _, errs = write_assets(self.folder / "dup", cache("toy", res=[1, 1, 2]))
        self.assertTrue(any("res(잔기 번호)" in e for e in errs), errs)

    def test_case_pdb_must_be_in_the_registry(self):
        docs = full_docs()
        docs[-1] = (case_meta(pdb_ids=["9ZZZ"]), CASE_BODY, "sb-case-01.md")
        self.assertTrue(any("9ZZZ" in e for e in self._errs(docs)))
        docs[-1] = (case_meta(target_key="ghost"), CASE_BODY, "sb-case-01.md")
        self.assertTrue(any("ghost" in e for e in self._errs(docs)))

    def test_concepts_must_exist_in_the_repo(self):
        docs = full_docs()
        docs[-1] = (case_meta(concepts=["cn.ghost.nothing.here"]), CASE_BODY, "sb-case-01.md")
        self.assertTrue(any("cn.ghost" in e for e in self._errs(docs)))
        ok = self._errs(docs, concepts={"cn.ghost.nothing.here"})
        self.assertEqual(ok, [], ok)

    def test_genomics_links_use_only_known_chapters_and_threads(self):
        docs = full_docs()
        docs[0][0]["genomics_links"] = ["genomics-ch01", "genomics-ch01"]
        docs[-1][0]["genomics_links"] = ["genomics-p04"]
        known = {"genomics-ch01", "genomics-p04", "sb-case-01"}
        data, errs = E.build(self.assets, [TARGET], docs, set(), known)
        self.assertFalse(errs)
        self.assertEqual(data["modules"][0]["genomicsLinks"], ["genomics-ch01"])
        self.assertEqual(data["cases"][0]["genomicsLinks"], ["genomics-p04"])
        for bad in ("genomics-p04", ["genomics-p99"], ["sb-case-01"]):
            docs[-1][0]["genomics_links"] = bad
            self.assertTrue(any("genomics_links" in e for e in self._errs(docs, known=known)))

    def test_pdb_reference_must_match_both_identifiers_in_cache(self):
        # 캐시와 서지 연결만 검사한다. 고정 문헌을 장난감 표적의 메타데이터로 사용한다.
        self.assets["toy"]["pdb"] = [{"id": "1ABC", "pmid": "26522274", "doi": "10.1016/j.jsb.2015.10.018"}]
        line = "3. RCSB PDB 1ABC. 대표 문헌 PMID 26522274 · doi:10.1016/j.jsb.2015.10.018"
        for row, expected in [(line, ""), (line.replace("1ABC", "2ABC"), "2ABC"),
                              (line.replace("26522274", "7108955"), "pmid"),
                              (line.replace("10.1016/j.jsb.2015.10.018", "10.1038/nsmb1235"), "doi")]:
            docs = full_docs()
            docs[-1] = (case_meta(), CASE_BODY + row, "sb-case-01.md")
            errors = self._errs(docs)
            self.assertEqual(len(errors), int(bool(expected)), errors)
            if expected:
                self.assertIn(expected, errors[0])

    def test_run_metrics_must_match_the_cache(self):
        assets, _ = write_assets(self.folder, cache("toy"), cache("run-sb-run-2026-0001"))
        docs = full_docs() + [(run_meta(), RUN_BODY, "sb-run-2026-0001.md")]
        errs = self._errs(docs, assets=assets)
        self.assertEqual(errs, [], errs)
        bad = full_docs() + [(run_meta(mean_plddt=95.0), RUN_BODY, "sb-run-2026-0001.md")]
        errs = self._errs(bad, assets=assets)
        self.assertTrue(any("mean_plddt" in e and "캐시" in e for e in errs), errs)
        missing = full_docs() + [(run_meta(), RUN_BODY, "sb-run-2026-0001.md")]
        errs = self._errs(missing, assets=self.assets)
        self.assertTrue(any("구조 캐시" in e for e in errs), errs)

    def test_cache_self_consistency(self):
        _, errs = write_assets(self.folder / "a", cache("toy", n=3, seq="GA"))
        self.assertTrue(any("길이" in e for e in errs), errs)
        _, errs = write_assets(self.folder / "b", cache("toy", plddt=[92.0, 71.0, 400.0]))
        self.assertTrue(any("pLDDT" in e for e in errs), errs)
        _, errs = write_assets(self.folder / "c", cache("toy", meanPlddt=10.0))
        self.assertTrue(any("meanPlddt" in e for e in errs), errs)
        _, errs = write_assets(self.folder / "d", cache("toy", ca=[[0, 0, 0], [1, 1, 1], [2, 2, "x"]]))
        self.assertTrue(any("수가 아닌" in e for e in errs), errs)
        _, errs = write_assets(self.folder / "e", cache("toy", paeGrid={"size": 3, "n": 3, "max": 31.75, "mean": 1.0, "values": [0, 1]}))
        self.assertTrue(any("PAE" in e for e in errs), errs)

    def test_mutation_site_letter_must_be_declared_in_diffs(self):
        # 변이 구조는 그 자리의 글자가 등록부(UniProt)와 다르다 — diffs 에 적혀 있을 때만 정상이다.
        site = [{"res": 3, "aa": "T", "kind": "mutation", "label": "T3I"}]
        _, errs = write_assets(self.folder / "f", cache("toy", seq="GAI", sites=site))
        self.assertTrue(any("T3" in e for e in errs), errs)
        _, errs = write_assets(self.folder / "g", cache("toy", seq="GAI", sites=site, diffs=["T3I"]))
        self.assertEqual(errs, [], errs)

    def test_optional_channel_cache_and_sequence_lock(self):
        t = dict(TARGET, key="kcnh2", uniprot="Q12809", cache_optional=True)
        for key, expected in (("kcnh2", False), ("toy", True)):
            errors = self._errs(docs=[], assets={}, targets=[dict(t, key=key)])
            self.assertEqual(any("구조 캐시" in e for e in errors), expected)
        feat = dict(type="Transmembrane", location={k: dict(modifier="EXACT", value=v)
                                                   for k, v in [("start",1),("end",2)]})
        ref = dict(primaryAccession="Q12809", genes=[dict(geneName=dict(value="KCNH2"))],
                   sequence=dict(value="GA"), features=[feat])
        self.assertEqual(F.channel_annotations(ref,"KCNH2","Q12809","GA")[0][0]["end"], 2)
        with self.assertRaises(F.FetchError):
            F.channel_annotations(ref,"KCNH2","Q12809","AA")

    def test_channel_structures_prefer_coverage_over_id_order(self):
        """알파벳순 앞 2개를 고르던 때는 조각 구조가 잡혔다(KCNH2 → 1BYW N말단 도메인 · 1UJL 펩타이드)."""
        seq = "G" * 100
        def xref(pid, chains, method="X-ray", res="-"):
            return dict(database="PDB", id=pid, properties=[dict(key="Method", value=method),
                        dict(key="Resolution", value=res), dict(key="Chains", value=chains)])
        ref = dict(primaryAccession="Q12809", genes=[dict(geneName=dict(value="KCNH2"))], sequence=dict(value=seq),
                   features=[], uniProtKBCrossReferences=[
                       xref("1AAA", "A=1-20", res="1.50 A"), xref("1BBB", "A=30-40", method="NMR"),
                       xref("5ZZZ", "A/B/C/D=1-95", method="EM", res="3.80 A"),
                       xref("6YYY", "A=1-60, B=41-95", method="EM", res="3.10 A"),
                       xref("7XXX", "A=1-95", method="EM"), dict(database="PDB", id="bad id"),
                       dict(database="AlphaFoldDB", id="Q12809")])
        self.assertEqual(F.channel_annotations(ref, "KCNH2", "Q12809", seq)[1], ["6YYY", "5ZZZ"])
        self.assertEqual(F.pdb_rank(xref("9AAA", "A=90-250"), 100), (-11, 1, 0.0))   # 서열 밖 범위는 세지 않는다
        self.assertEqual(F.pdb_rank(dict(id="9BBB"), 100), (0, 1, 0.0))              # 범위가 없으면 맨 뒤
        ref["uniProtKBCrossReferences"] = [xref("2BBB", "A=1-9"), xref("1CCC", "A=1-9")]
        self.assertEqual(F.channel_annotations(ref, "KCNH2", "Q12809", seq)[1], ["1CCC", "2BBB"])  # 같으면 ID 순

    def test_target_without_cache_is_reported(self):
        errs = self._errs(assets={})
        self.assertTrue(any("구조 캐시" in e and "toy" in e for e in errs), errs)

    def test_bundle_carries_no_coordinates(self):
        data, _ = E.build(docs=full_docs(), targets=[TARGET], assets=self.assets, concepts=set(), known=set(), today="2026-12-11")
        s = json.dumps(data, ensure_ascii=False)
        self.assertNotIn('"ca"', s, "좌표는 번들이 아니라 캐시에서 그때그때 받는다")
        self.assertNotIn('"plddt"', s)
        self.assertIn('"meanPlddt"', s)


class Wiring(unittest.TestCase):
    def test_page_loads_theme_before_style_and_versions_match(self):
        html = (DOCS / "structbio.html").read_text(encoding="utf-8")
        self.assertLess(html.index("theme.js"), html.index("style.css"), "theme.js 가 style.css 보다 앞이어야 한다(깜빡임)")
        ver = re.search(r'const VERSION = "medkos-v(\d+)"', (DOCS / "sw.js").read_text(encoding="utf-8")).group(1)
        found = set(re.findall(r"\?v=(\d+)", html))
        self.assertEqual(found, {ver}, f"?v= 가 sw.js VERSION({ver})과 다르다: {sorted(found)}")
        order = [html.index(x) for x in ("structbio.js", "synckey.js", "tracks-sync.js", "structbio-3d.js",
                                         "structbio-app.js", 'ink.js?v=', "structbio-ink.js", "pwa.js")]
        self.assertEqual(order, sorted(order), "읽는 순서가 어긋났다")
        self.assertIn('data-ink-host="structbio"', html)
        self.assertIn('id="sbRoot"', html)

    def test_service_worker_lists_the_page_and_streams_the_bundle(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        for f in ("./structbio.html", "./structbio.css", "./structbio-3d.js", "./structbio-app.js", "./structbio-ink.js"):
            self.assertIn(f, sw, f"sw.js SHELL 에 {f} 가 없다")
        self.assertNotIn("./structbio.js", sw, "데이터 번들은 SHELL 이 아니라 DATA_RE(네트워크 먼저)로 다룬다")
        m = re.search(r"const DATA_RE = /(.+?)/;", sw)
        self.assertTrue(re.search(m.group(1), "/medkos/docs/structbio.js"), "DATA_RE 가 structbio.js 를 잡지 못한다")

    def test_nav_tab_on_every_page_right_after_genomics(self):
        for name in NAV_PAGES:
            html = (DOCS / name).read_text(encoding="utf-8")
            self.assertIn('href="structbio.html"', html, f"{name} 에 구조화학 탭이 없다")
            tabs = re.findall(r'<a href="([^"]+)"[^>]*>', html[html.index("<nav"):html.index("</nav>")])
            self.assertIn("structbio.html", tabs, name)
            self.assertEqual(tabs[tabs.index("structbio.html") - 1], "genomics.html",
                             f"{name}: 구조화학 탭은 유전체학 바로 뒤여야 한다")

    def test_no_literal_colors_in_ui_files(self):
        tokens = set(re.findall(r"--[a-z0-9-]+", (DOCS / "style.css").read_text(encoding="utf-8")))
        for name in UI_FILES:
            src = (DOCS / name).read_text(encoding="utf-8")
            body = re.sub(r"/\*.*?\*/", "", src, flags=re.S)
            body = "\n".join(l for l in body.splitlines() if not l.strip().startswith("//"))
            hits = [h for h in COLOR.findall(body)]
            self.assertEqual(hits, [], f"{name}: 색 값을 직접 적었다 — style.css 변수만 쓴다 ({hits[:4]})")
            for v in set(re.findall(r"var\((--[a-z0-9-]+)", src)):
                self.assertIn(v, tokens, f"{name}: style.css 에 없는 변수 {v}")

    def test_new_color_tokens_live_only_in_the_token_blocks(self):
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        for tok in ("--sb-pl-vh", "--sb-pl-h", "--sb-pl-l", "--sb-pl-vl", "--sb-ss-helix", "--sb-ss-sheet",
                    "--sb-ss-loop", "--sb-hydro-lo", "--sb-hydro-hi", "--sb-site", "--sb-site-mut", "--sb-ligand", "--sb-mark",
                    "--sb-shade", "--sb-light"):
            self.assertIn(tok + ":", css, f"style.css 에 {tok} 가 없다")
            self.assertEqual(css.count(tok + ":"), 2, f"{tok} 는 밝은 · 어두운 두 블록에 하나씩이어야 한다")
        light = css[css.index(":root, .ink-sheet{"):css.index('html[data-theme="dark"]{')]
        dark = css[css.index('html[data-theme="dark"]{'):]
        dark = dark[:dark.index("}")]
        self.assertIn("--sb-pl-vh:", light)
        self.assertIn("--sb-pl-vh:", dark)

    def test_ribbon_viewer_is_wired(self):
        """리본 그림(2026-12-12): 뷰어가 면으로 칠하고, 낮은 신뢰 구간을 숨기는 단추가 화면에 이어져 있다."""
        v3d = (DOCS / "structbio-3d.js").read_text(encoding="utf-8")
        app = (DOCS / "structbio-app.js").read_text(encoding="utf-8")
        core = v3d[v3d.index("/* <sb3d-core>"):v3d.index("/* </sb3d-core> */")]
        for fn in ("function ribbon(", "function chainPieces(", "function qMat("):
            self.assertIn(fn, core, f"{fn} 는 node 에서 시험하는 순수 계산 구역에 있어야 한다")
        self.assertIn("ribbon: ribbon", v3d, "_core 로 내보내야 시험 · 화면이 같은 함수를 쓴다")
        self.assertIn("setLow: setLow, low: low", v3d)
        self.assertIn("ctx.fill()", v3d, "띠는 선이 아니라 면으로 칠한다")
        # 예전 방식(조각마다 투명도) 은 둥근 이음매가 두 번 칠해져 얼룩이 졌다 — 되돌아오지 않게 막는다
        self.assertNotIn("ctx.globalAlpha = 1 - 0.55 * t", v3d)
        self.assertIn("var(--sb-shade)", v3d)
        self.assertIn("var(--sb-light)", v3d)
        self.assertIn('id="sbLow"', app)
        self.assertIn("aria-pressed", app)
        self.assertIn("#sbLow", app, "숨김 단추가 눌림 처리에 등록돼 있어야 한다")
        self.assertIn("view.setLow(", app)
        self.assertIn("lowBtn()", app)

    def test_compare_and_new_labs_are_wired(self):
        """겹쳐 보기(Kabsch–Horn) · ::lab tri · ::lab diff (2026-12-12)."""
        self.assertIn("tri", E.LABS)
        self.assertIn("diff", E.LABS)
        v3d = (DOCS / "structbio-3d.js").read_text(encoding="utf-8")
        app = (DOCS / "structbio-app.js").read_text(encoding="utf-8")
        core = v3d[v3d.index("/* <sb3d-core>"):v3d.index("/* </sb3d-core> */")]
        for fn in ("function matchResidues(", "function jacobiEig(", "function kabschAlign(", "function applyFit(",
                   "function diffBand(", "function diffStats("):
            self.assertIn(fn, core, f"{fn} 는 node 에서 시험하는 순수 계산 구역에 있어야 한다")
        for name in ("matchResidues", "kabschAlign", "diffBand", "diffStats"):
            self.assertIn(f"{name}: {name}", v3d, "_core 로 내보내야 시험 · 화면이 같은 함수를 쓴다")
        for need in ('if (kind === "tri") return triHtml();', 'if (kind === "diff") return diffHtml();',
                     "compareBox(", 'data-cmp="', "C.matchResidues(", "C.kabschAlign(", 'id="sbCmpSwap"', 'id="sbCmpEnd"',
                     "[3D 겹쳐 보기 "):
            self.assertIn(need, app)
        css = (DOCS / "style.css").read_text(encoding="utf-8")
        for i in range(4):
            tok = f"--sb-diff-{i}"
            self.assertEqual(css.count(tok + ":"), 2, f"{tok} 는 밝은 · 어두운 두 블록에 하나씩이어야 한다")
            self.assertIn(f"var({tok})", v3d)
        skill = (ROOT / ".claude" / "skills" / "structbio" / "SKILL.md").read_text(encoding="utf-8")
        for need in ("::compare", "::lab tri", "::lab diff"):
            self.assertIn(need, skill, f"SKILL.md 에 {need} 가 없다")

    def test_ink_allow_lists_are_in_step(self):
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        self.assertIn("structbio:", ink)
        self.assertIn('structbio.html?ink=1#', ink)
        srv = (ROOT / "functions" / "api" / "ink.js").read_text(encoding="utf-8")
        self.assertIn('"structbio"', srv, "서버의 EXAMS 에 structbio 가 없다")
        self.assertIn("structbio: /^sb-(mod|case)-", srv, "서버의 DOC_ID_RE 에 id 꼴이 없다")
        side = (DOCS / "structbio-ink.js").read_text(encoding="utf-8")
        self.assertIn('EXAM = "structbio"', side)
        self.assertIn("STRUCTBIO_APP", side)
        app = (DOCS / "structbio-app.js").read_text(encoding="utf-8")
        for fn in ("paper:", "title:", "has:", "ids:"):
            self.assertIn(fn, app, f"structbio-app.js 가 필기 공급자에 {fn} 를 내주지 않는다")
        self.assertIn('data-bk="', app, "필기 종이의 덩이 이름표(data-bk)가 없다")

    def test_sync_domain_is_wired(self):
        src = (DOCS / "tracks-sync.js").read_text(encoding="utf-8")
        self.assertIn('structbio: "medkos_structbio"', src)
        self.assertIn("structbio: { read: {}, marks: {}, notes: {}, notesT: {}", src)
        self.assertIn("st.structbio.notes[k]", src)
        app = (DOCS / "structbio-app.js").read_text(encoding="utf-8")
        self.assertIn('SYNC.touch("structbio"', app)
        self.assertIn("out.structbio.meta = mergeMeta(", src, "홈 화면이 읽는 요약도 기기 사이에서 합쳐야 한다")
        self.assertIn("function syncMeta(p)", app)

    def test_home_shortcut_reads_only_the_summary(self):
        home = (DOCS / "app.js").read_text(encoding="utf-8")
        self.assertIn('localStorage.getItem("medkos_structbio")', home, "홈 바로가기 칸이 없다")
        self.assertIn("🧬 구조화학 랩", home)
        self.assertIn("structbio.html#bench", home)
        self.assertNotIn("structbio.js", home, "홈에서 90 KB 번들을 받으면 안 된다 — 요약만 읽는다")
        self.assertNotIn('"./structbio.js"', (DOCS / "index.html").read_text(encoding="utf-8"))

    def test_publish_and_workflows(self):
        pub = (ROOT / "pipelines" / "publish.py").read_text(encoding="utf-8")
        self.assertIn("export_structbio_web.py", pub)
        self.assertLess(pub.index("export_structbio_web.py"), pub.index("export_constellation_web.py"),
                        "성좌 번들보다 먼저 돌아야 한다(성좌가 구조 카드를 읽는다)")
        tests = (ROOT / ".github" / "workflows" / "tests.yml").read_text(encoding="utf-8")
        self.assertIn("test_structbio.py", tests)
        wf = (ROOT / ".github" / "workflows" / "structbio-sync.yml").read_text(encoding="utf-8")
        for need in ("cron:", "workflow_dispatch", "fetch_structbio.py", "export_structbio_web.py --check",
                     "export_constellation_web.py", "indexer.py --check", "test_structbio.py",
                     "docs/assets/structbio", "RCLONE_CONF_BASE64"):
            self.assertIn(need, wf, f"structbio-sync.yml 에 {need} 가 없다")
        self.assertIn("StructBio sync (weekly)", (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8"))
        self.assertIn("name: StructBio sync (weekly)", wf)

    def test_skill_rules_and_docs(self):
        skill = (ROOT / ".claude" / "skills" / "structbio" / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("name: structbio", skill)
        for need in ("fetch_structbio.py", "ingest_structbio_run.py", "export_structbio_web.py --check",
                     "targets.yaml", "confidence"):
            self.assertIn(need, skill, f"SKILL.md 에 {need} 가 없다")
        claude = (ROOT / "CLAUDE.md").read_text(encoding="utf-8")
        self.assertIn("/structbio", claude)
        self.assertIn("structbio-sync.yml", claude)
        self.assertIn("content/structbio/", claude)
        topics = (ROOT / "pipelines" / "scrape_papers.py").read_text(encoding="utf-8")
        self.assertIn('"Structural Biology"', topics)
        self.assertIn("AlphaFold", topics)

    def test_notebooks_are_valid_and_listed(self):
        for name in ("structbio_colabfold.ipynb", "structbio_rfdiffusion_intro.ipynb"):
            p = ROOT / "notebooks" / name
            nb = json.loads(p.read_text(encoding="utf-8"))
            self.assertEqual(nb["nbformat"], 4, name)
            self.assertIn("cells", nb)
            self.assertTrue(nb["cells"], name)
            self.assertIn(name, (ROOT / "notebooks" / "README.md").read_text(encoding="utf-8"))
            text = json.dumps(nb, ensure_ascii=False)
            self.assertIn("MyDrive/MedKOS/structbio", text, f"{name}: Drive 자리를 알려 주지 않는다")
            self.assertIn("ingest_structbio_run.py", text, f"{name}: 들이는 명령이 없다")

    def test_constellation_reads_structbio(self):
        src = (ROOT / "pipelines" / "export_constellation_web.py").read_text(encoding="utf-8")
        self.assertIn("structbio", src, "지식 성좌가 구조 카드를 읽지 않는다")
        self.assertIn("sb-", src)


class JsCores(unittest.TestCase):
    def _node(self, script: str) -> dict:
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        r = subprocess.run([node, "-"], input=script, capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        return json.loads(r.stdout)

    def test_shared_view_speed_and_zoom_anchor(self):
        src = (DOCS / "studio-motion.js").read_text(encoding="utf-8")
        out = self._node("""
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
function Option(name,value){this.value=value}
""" + src + """
const C=MEDKOS_VIEW_CONTROLS, values=[], select={add:o=>values.push(o.value)};
C.bind(select);
const normal=select.value, angles=[],wheel=[];
for(const mode of values){
  select.value=mode; select.onchange();
  angles.push(C.current().rotate*100);
  wheel.push(C.wheel({deltaY:-100}));
}
const cam={zoom:1,pan:[8,7]};
C.zoomAt(cam,C.wheel({deltaY:-3,deltaMode:1}),20,25);
const dx=(cam.pan[0]-20)/cam.zoom,dy=(cam.pan[1]-25)/cam.zoom;
C.zoomAt(cam,C.wheel({deltaY:96}),20,25);
const restored={zoom:cam.zoom,x:cam.pan[0],y:cam.pan[1]};
C.zoomAt(cam,500,0,0); const max=cam.zoom;
C.zoomAt(cam,0.0001,0,0);
console.log(JSON.stringify({normal,angles,wheel,dx,dy,restored,max,min:cam.zoom,
 saved:storage.get("medkos_view_speed"),bounded:C.wheel({deltaY:-1,deltaMode:2})===C.wheel({deltaY:-1e5})}));
""")
        self.assertEqual((out["normal"], out["saved"]), ("normal", "fast"))
        self.assertTrue(out["angles"][0] < out["angles"][1] < out["angles"][2])
        self.assertAlmostEqual(out["angles"][1], 1.4)
        self.assertTrue(1 < out["wheel"][0] < out["wheel"][1] < out["wheel"][2])
        self.assertAlmostEqual(out["dx"], -12)
        self.assertAlmostEqual(out["dy"], -18)
        for k, v in dict(zoom=1, x=8, y=7).items():
            self.assertAlmostEqual(out["restored"][k], v)
        self.assertEqual([out["bounded"], out["max"], out["min"]], [True, 8, 0.4])

    def test_studio_before_optional_tools(self):
        for page, stage, extras in [
            ("atlas3d", "atlas", ["imagingTwin"]),
            ("structbio", "sbRoot", ["variantLab"]),
            ("constellation", "czCanvas", ["evidenceDesk", "blankMap", "czBridgeLab"])
        ]:
            html = (DOCS / (page + ".html")).read_text(encoding="utf-8")
            for extra in extras:
                self.assertLess(html.index(f'id="{stage}"'), html.index(f'id="{extra}"'))
            if page != "constellation":
                self.assertLess(html.index("studio-motion.js?"), html.index(page + "-app.js?"))
            else:
                self.assertIn('id="czResearchPanel" hidden', html)

    def test_channel_pins(self):
        pins = self.run_core("""
const model={seq:'AG',source:'afdb',plddt:[48,81],domains:[{domain:'pore',start:2,end:2}]};
const v={gene:'KCNH2',hgvs_p:'p.Gly2Ser',l1_scores:{tool:'AlphaMissense',score:.5,ci_low:.3,ci_high:.7}};
console.log(JSON.stringify(variantPins(model,v.gene,[v,{...v,hgvs_p:'p.A2G'},
  {...v,l1_scores:{...v.l1_scores,ci_high:.1}}, {...v,hgvs_p:'p.Gly7Ser'}])));
""")
        self.assertEqual(len(pins), 1)
        self.assertIn("pore · AlphaMissense 0.5 (CI 0.3–0.7) · pLDDT 81", pins[0]["label"])

    def run_core(self, script):
        src = (DOCS / "structbio-3d.js").read_text(encoding="utf-8")
        core = src[src.index("/* <sb3d-core>"):src.index("/* </sb3d-core> */")]
        return self._node(core + "\nconst pdb=" + json.dumps(PDB_TEXT) + ", cif=" + json.dumps(CIF_TEXT) + ";\n" + script)

    def test_contact_counts_bins_and_neighbors(self):
        self.run_core(r"""
const assert = require("node:assert/strict");
const ca = [0,3,8,20].map(x=>[x,0,0]), res = [5,6,11,12];
const grid = contactMatrix(ca, undefined, 2);
assert.equal(grid.size, 2);
assert.equal(grid.contactCount, 3);
assert.deepEqual(grid.bins, [[0,1],[2,3]]);
const [a,b,c,d] = grid.cells;
assert.equal(a.pairs,1); assert.equal(a.contacts,1);
assert.equal(d.contacts,0); assert.equal(d.distance,12);
assert.equal(b.value,0.5); assert.equal(b.distance,5);
assert.deepEqual([b.i,b.j,c.i,c.j], [1,2,2,1]);
assert.equal(contactMatrix(ca, 7.99, 4).contactCount, 2);
assert.deepEqual(neighbors8A(ca, res, 0).map(n=>[n.res,n.longRange,n.distance]), [[6,false,3],[11,true,8]]);
assert.equal(neighbors8A(ca, res, 0, 7.99).length,1);
assert.deepEqual(contactMatrix([],8,40).cells, []);
assert.equal(contactMatrix([[0,0,0]]).contactCount,0);
console.log("{}");
""")

    def test_delta_grid_matches_by_residue_and_preserves_sign(self):
        self.run_core(r"""
const assert = require("node:assert/strict");
const model = (res,x) => ({res,ca:x.map(v=>[v,0,0])});
const a = model([1,3,4,9],[0,2,7,12]), b = model([2,3,4,8,9],[200,10,17,300,19]);
const g = diffContactMatrix(a.ca,b.ca,matchResidues(a,b),3);
assert.deepEqual(g.binOf,[-1,0,1,-1,2]);
assert.deepEqual([g.cells[1].i,g.cells[1].j,g.cells[1].reference,g.cells[1].distance],[1,2,5,7]);
assert.equal(g.cells[1].delta,2); assert.equal(g.cells[3].delta,2); assert.equal(g.cells[5].delta,-3);
assert.equal(diffContactMatrix(b.ca,a.ca,matchResidues(b,a),1).cells[0].delta,3);
const moved = {res:a.res, ca:a.ca.map(p=>[3,4-p[0],7])};
assert(diffContactMatrix(a.ca,moved.ca,matchResidues(a,moved),2).cells.every(c=>c.delta===0));
console.log("{}");
""")

    def test_mutation_profile_is_physical_only(self):
        self.run_core(r"""
const assert = require("node:assert/strict");
const t = mutationProfile("T","I",5,3.21);
assert.deepEqual([t.deltaVolume,t.deltaHydro,t.deltaCharge,t.neighborCount,t.ligandDist],[50.6,5.2,0,5,3.21]);
assert.match(t.hbondChange,/공여 소실.*수용 소실/);
assert.equal(mutationProfile("E","V").deltaCharge,1);
assert.equal(mutationProfile("C","S").ligandDist,null);
assert.match(mutationProfile("C","S").structuralNotes.join(" "),/시스테인 소실/);
assert.match(mutationProfile("G","P").structuralNotes.join(" "),/프롤린.*글리신/);
assert.equal(mutationProfile("X","G"),null);
assert.equal(Object.keys(KD).length,20);
for (const a of Object.keys(KD)) for (const b of Object.keys(KD)) {
  const f = mutationProfile(a,b), r = mutationProfile(b,a);
  for (const k of ["deltaVolume","deltaHydro","deltaCharge"]) assert.equal(f[k]+r[k],0);
}
console.log("{}");
""")

    def test_live_traces_match_pipeline(self):
        data = self.run_core(r"""
const result = [parsePdbLite(pdb, 'A'), parsePdbLite(pdb,'B'), parseCifLite(cif,'A')];
try { parseCifLite(cif,'B'); } catch (e) { result.push('missing'); }
console.log(JSON.stringify(result));
""")
        self.assertEqual(data.pop(), "missing")
        for got, expected in zip(data, [F.parse_pdb(PDB_TEXT, "A", ("STI",)), F.parse_pdb(PDB_TEXT, "B"),
                                        F.parse_cif(CIF_TEXT, "A", ("STI",))], strict=True):
            for field in ("chain", "seq", "ca", "ss", "ssSource", "b"):
                self.assertEqual(got[field], expected[field], field)
            self.assertEqual(got["res"], expected["nums"])
            self.assertEqual({l["comp"]: l["atoms"] for l in got["ligands"]}, expected["ligands"])

    def test_cif_insertions_models_and_reference(self):
        result = self.run_core(r"""
const rows = cif.replace("_atom_site.Cartn_z", "_atom_site.Cartn_z\n_atom_site.pdbx_PDB_ins_code\n_atom_site.pdbx_PDB_model_num")
  .replace(/^(ATOM|HETATM).+$/gm, line => line + " . 1")
  .replace("ATOM CA ALA A A 2", "ATOM CA ALA A A 1").replace("3.800 0.000 0.000 . 1", "3.800 0.000 0.000 A 1")
  .replace("0.000 . 1\nHETATM", "0.000 . 2\nHETATM");
const model = parseCifLite(rows + [
  "_struct_ref.id 1", "_struct_ref.db_name UNP", "_struct_ref.pdbx_db_accession P04637",
  "_struct_ref_seq.ref_id 1", "_struct_ref_seq.pdbx_strand_id 'A,B'"
].join("\n"));
console.log(JSON.stringify([model.seq,model.res,model.insertions,model.uniprot]));
""")
        self.assertEqual(result, ["GA", [1, 1], ["", "A"], "P04637"])

    def test_measure_and_pocket(self):
        out = self.run_core("""
const {ca,ligands} = parsePdbLite(pdb);
console.log(JSON.stringify([measurePair(ca,0,1).distance,measurePair(ca,0,"ligand",ligands),
  pocketIndices(ca,ligands,5), pocketIndices(ca,ligands,4.999), pocketIndices(ca,[]), measurePair(ca,1,"ligand",[])]));
""")
        self.assertAlmostEqual(out[0], (3.8**2 + 0.6**2)**0.5)
        self.assertEqual(out[1]["distance"], 5)
        self.assertEqual(out[1]["comp"], "STI")
        self.assertEqual(out[2:], [[0, 1, 2], [1, 2], [], None])

    def test_dihedral_rotation_keeps_bonds(self):
        poses = self.run_core("""
console.log(JSON.stringify([dipeptide(-60,-45),dipeptide(60,-45),dipeptide(60,90),dipeptide(0,0)]));
""")
        a, b, c, close = [p["points"] for p in poses]
        self.assertEqual(a[:3], b[:3])
        self.assertNotEqual(a[3], b[3])
        self.assertEqual(b[:4], c[:4])
        self.assertNotEqual(b[4], c[4])
        self.assertLess(poses[3]["closest"]["distance"], 3)
        for points in (a, b, c, close):
            for p, q, length in zip(points[:-1], points[1:], [1.33, 1.46, 1.525, 1.33], strict=True):
                self.assertAlmostEqual(sum((x-y)**2 for x, y in zip(p, q)), length**2)

    def test_live_pae_preserves_orientation_and_checks_length(self):
        out = self.run_core("""
const rows = [[0,1],[3,0]], g = paeGrid([{predicted_aligned_error:rows}],2);
let rejected = false;
try { paeGrid(rows,3); } catch (e) { rejected = true; }
console.log(JSON.stringify([g,rejected]));
""")
        self.assertEqual(out, [F.downsample_pae([[0, 1], [3, 0]]), True])

    def test_viewer_pure_math(self):
        src = (DOCS / "structbio-3d.js").read_text(encoding="utf-8")
        core = src[src.index("/* <sb3d-core>"):src.index("/* </sb3d-core> */")]
        out = self._node(core + r"""
const ca = [[0,0,0],[3.8,0,0],[7.6,0,0],[11.4,0,0],[40,0,0]];
const cam = { q: qNorm([0,0,0,1]), c: [0,0,0], dist: 300, f: 520, zoom: 1, pan: [0,0] };
const p = project([0,0,0], cam, 800, 600);
const behind = project([0,0,-600], cam, 800, 600);   // 카메라는 −z 쪽에 있다
const q = qNorm(qMul(qAxis([0,1,0], Math.PI/2), [0,0,0,1]));
const path = smoothPath(ca, 4);
const picks = [{x:10,y:10,d:300,r:4},{x:50,y:50,d:200,r:4}];
console.log(JSON.stringify({
  center: { x: p.x, y: p.y },
  behind: behind,
  spun: qRot(q, [0,0,1]).map(v => Math.round(v*1000)/1000),
  d01: Math.round(dist(ca[0], ca[1])*100)/100,
  bbox: bbox(ca).r,
  splineMid: spline(ca[0], ca[1], ca[2], ca[3], 0.5).map(v => Math.round(v*100)/100),
  pathLen: path.length,
  pathBreak: path.filter(s => s.i === 3).length,
  bands: [95,80,60,10,null].map(plddtBand),
  kd: [hydro("I"), hydro("R"), hydro("X")],
  kdWin: hydroWindow("IIIIRRRR", 3).map(v => Math.round(v*100)/100),
  hit: nearest(picks, 49, 51, 2),
  miss: nearest(picks, 400, 400, 2),
  idx: idxOfRes([10,11,12], 11),
  near: minDistTo(ca, 1, [[3.8, 2.0, 0.0]])
}));
""")
        self.assertEqual(out["center"], {"x": 400, "y": 300}, "회전 없는 카메라에서 원점은 화면 가운데")
        self.assertIsNone(out["behind"], "카메라 뒤의 점은 그리지 않는다")
        self.assertEqual(out["spun"], [1, 0, 0], "y 축 90° 회전으로 z → x")
        self.assertEqual(out["d01"], 3.8)
        self.assertEqual(out["bands"], [0, 1, 2, 3, -1])
        self.assertEqual(out["kd"][:2], [4.5, -4.5])
        self.assertIsNone(out["kd"][2], "아미노산이 아닌 글자엔 값을 주지 않는다")
        self.assertEqual(out["splineMid"], [5.7, 0, 0], "곧은 사슬이면 스플라인도 곧다")
        self.assertEqual(out["pathBreak"], 1, "사슬이 끊긴 자리(40 Å)는 꿰지 않는다")
        self.assertEqual(out["hit"], 1)
        self.assertEqual(out["miss"], -1)
        self.assertEqual(out["idx"], 1)
        self.assertEqual(out["near"], 2.0)
        self.assertGreater(out["kdWin"][0], out["kdWin"][-1], "소수성 구간이 친수성 구간보다 높다")

    def test_ribbon_geometry(self):
        """Cα 만으로 만든 띠: 나선은 원통에 감긴 테이프, 가닥은 한쪽으로 누운 화살표, 고리는 관."""
        src = (DOCS / "structbio-3d.js").read_text(encoding="utf-8")
        core = src[src.index("/* <sb3d-core>"):src.index("/* </sb3d-core> */")]
        out = self._node(core + r"""
const dot3 = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
// 이상적인 α-나선: 반지름 2.3 Å · 잔기당 100° · 1.5 Å 오름
const helix = []; for (let k = 0; k < 14; k++) { const a = k * 100 * Math.PI / 180; helix.push([2.3*Math.cos(a), 2.3*Math.sin(a), 1.5*k]); }
const hs = ribbon(helix, "H".repeat(14), 4);
const mid = hs.filter(s => s.i >= 4 && s.i <= 9);
// 지그재그 가닥(xy 평면) — 앞뒤 한 잔기는 고리
const strand = []; for (let k = 0; k < 9; k++) strand.push([3.3*k, k % 2 ? 0.9 : -0.9, 0]);
const es = ribbon(strand, "CEEEEEEEC", 4);
const em = es.filter(s => s.i >= 2 && s.i <= 5);
const dups = []; for (let k = 0; k + 1 < es.length; k++) if (dist(es[k].p, es[k+1].p) < 1e-9) dups.push([+es[k].hw.toFixed(2), +es[k+1].hw.toFixed(2)]);
const gap = [[0,0,0],[3.8,0,0],[7.6,0,0],[40,0,0],[43.8,0,0],[47.6,0,0]];
const gs = ribbon(gap, "CCCCCC", 4, [0,0,0,0,1,0]);
const q = qNorm([0.3,-0.5,0.2,0.7]), M = qMat(q), v = [1.5,-2,0.7], r1 = qRot(q, v);
const r2 = [M[0]*v[0]+M[1]*v[1]+M[2]*v[2], M[3]*v[0]+M[4]*v[1]+M[5]*v[2], M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
console.log(JSON.stringify({
  helixCount: hs.length,
  helixHw: [...new Set(mid.map(s => +s.hw.toFixed(3)))],
  helixAxialN: Math.max(...mid.map(s => Math.abs(s.n[2]))),
  helixOrtho: Math.max(...mid.map(s => Math.abs(dot3(s.n, s.sd)))),
  helixOuter: mid.every(s => s.o * dot3(s.n, [s.p[0], s.p[1], 0]) > 0),
  helixO: [...new Set(hs.map(s => s.o))],
  cuts: hs.filter(s => s.cut).length, lastCut: hs[hs.length-1].cut,
  strandSide: [...new Set(em.map(s => Math.abs(s.sd[2]) > 0.95 ? Math.sign(s.sd[2]) : 0))],
  strandFlat: Math.max(...em.map(s => Math.abs(s.p[1]))),
  strandMaxHw: Math.max(...es.map(s => s.hw)), head: RB.head, shaft: RB.sheet,
  tipHw: Math.min(...es.filter(s => s.i === 7).map(s => s.hw)),
  strandO: [...new Set(es.map(s => s.o))],
  dups: dups,
  loopHw: [...new Set(ribbon(strand, "CCCCCCCCC", 4).map(s => s.hw))],
  pieces: chainPieces(gap), piecesHide: chainPieces(gap, [0,1,0,0,0,0]),
  hideI: [...new Set(gs.map(s => s.i))], hideCuts: gs.filter(s => s.cut).length,
  qMatErr: Math.max(...r1.map((x, k) => Math.abs(x - r2[k]))),
  empty: ribbon([], "", 4).length, single: ribbon([[0,0,0]], "C", 4).length
}));
""")
        self.assertEqual(out["helixCount"], 13 * 4 + 1, "잔기 사이마다 4 토막 + 마지막 단면")
        self.assertEqual(out["helixHw"], [1.5], "나선 한가운데는 반폭이 일정하다")
        self.assertLess(out["helixAxialN"], 0.15, "나선 띠의 면은 바깥(반지름 방향)을 본다 — 축 방향 성분이 거의 없다")
        self.assertLess(out["helixOrtho"], 1e-6, "면의 법선은 띠 방향과 수직이다")
        self.assertTrue(out["helixOuter"], "o 는 법선이 나선 바깥을 보는지를 맞게 알려 준다")
        self.assertEqual(out["helixO"], [1])
        self.assertEqual(out["cuts"], 1)
        self.assertTrue(out["lastCut"], "사슬의 마지막 단면 뒤로는 잇지 않는다")
        self.assertEqual(len(out["strandSide"]), 1, "가닥의 띠 방향이 잔기마다 뒤집히지 않는다")
        self.assertIn(out["strandSide"][0], (1, -1), "지그재그 평면에 수직으로 눕는다")
        self.assertLess(out["strandFlat"], 0.2, "가닥은 지그재그(±0.9 Å)를 펴서 그린다")
        self.assertEqual(out["strandMaxHw"], out["head"], "화살촉 밑변이 가장 넓다")
        self.assertEqual(out["tipHw"], 0, "화살촉 끝은 한 점이다")
        self.assertEqual(out["dups"], [[out["shaft"], out["head"]]], "밑변에는 같은 자리에 몸통 · 촉 너비 단면이 둘")
        self.assertEqual(out["strandO"], [0], "가닥에는 안팎이 없다")
        self.assertEqual(out["loopHw"], [0], "고리는 너비 0 — 가는 관으로 그린다")
        self.assertEqual(out["pieces"], [[0, 2], [3, 5]], "40 Å 떨어진 자리에서 끊는다")
        self.assertEqual(out["piecesHide"], [[0, 0], [2, 2], [3, 5]], "숨긴 잔기에서도 끊는다")
        self.assertEqual(out["hideI"], [0, 1, 2], "숨긴 잔기와 홀로 남은 잔기는 그리지 않는다")
        self.assertEqual(out["hideCuts"], 1)
        self.assertLess(out["qMatErr"], 1e-9, "qMat 은 qRot 과 같은 회전이다")
        self.assertEqual([out["empty"], out["single"]], [0, 0])

    def test_superposition_math(self):
        """Kabsch–Horn 정렬: 임의의 회전 + 이동을 되찾고, 거울상으로 뒤집어 맞추지 않으며, 번호가 같은 잔기끼리만 짝짓는다."""
        src = (DOCS / "structbio-3d.js").read_text(encoding="utf-8")
        core = src[src.index("/* <sb3d-core>"):src.index("/* </sb3d-core> */")]
        out = self._node(core + r"""
function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
var R = rng(20261212), pts = [], i, k;
for (i = 0; i < 40; i++) pts.push([R() * 40 - 20, R() * 40 - 20, R() * 40 - 20]);
var worstRes = 0, worstRms = 0, worstBack = 0, worstQ = 0;
for (k = 0; k < 25; k++) {
  var q = qNorm([R() - 0.5, R() - 0.5, R() - 0.5, R() - 0.5]), t = [R() * 100 - 50, R() * 100 - 50, R() * 100 - 50];
  if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
  var ref = pts.map(function (p) { var v = qRot(q, p); return [v[0] + t[0], v[1] + t[1], v[2] + t[2]]; });
  var fit = kabschAlign(ref, pts);
  worstRms = Math.max(worstRms, fit.rmsd);
  fit.perRes.forEach(function (d) { worstRes = Math.max(worstRes, d); });
  for (i = 0; i < 4; i++) worstQ = Math.max(worstQ, Math.abs(fit.q[i] - q[i]));
  for (i = 0; i < 3; i++) worstQ = Math.max(worstQ, Math.abs(fit.t[i] - t[i]));
  pts.forEach(function (p, j) { worstBack = Math.max(worstBack, dist(applyFit(fit, p), ref[j])); });
}
var mirror = pts.map(function (p) { return [-p[0], p[1], p[2]]; }), mf = kabschAlign(pts, mirror), m = qMat(mf.q);
var det = m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
var bent = pts.map(function (p) { return p.slice(); });
bent[7] = [bent[7][0] + 6, bent[7][1], bent[7][2]];
var bf = kabschAlign(pts, bent), st = diffStats(bf.perRes, 3);
var A = { ca: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0]], res: [10, 11, 13, 14] };
var B = { ca: [[9, 9, 9], [0, 0, 0], [1, 0, 0], [3, 0, 0], [4, 0, 0]], res: [9, 10, 11, 14, 15] };
var e4 = jacobiEig([[2, 1, 0, 0], [1, 2, 0, 0], [0, 0, 3, 0], [0, 0, 0, -1]]).val.slice().sort(function (x, y) { return x - y; });
console.log(JSON.stringify({
  worstRes: worstRes, worstRms: worstRms, worstBack: worstBack, worstQ: worstQ,
  det: det, qlen: Math.sqrt(mf.q[0] * mf.q[0] + mf.q[1] * mf.q[1] + mf.q[2] * mf.q[2] + mf.q[3] * mf.q[3]), mirrorRmsd: mf.rmsd,
  top: st.top[0], topDev: st.max, others: bf.perRes.filter(function (d, j) { return j !== 7 && d > 1.5; }).length,
  match: matchResidues(A, B), noRes: matchResidues({ ca: [[0, 0, 0], [1, 1, 1]] }, { ca: [[0, 0, 0]] }),
  none: matchResidues(A, { ca: [[0, 0, 0]], res: [99] }).res.length,
  empty: kabschAlign([], []), eig: e4.map(function (x) { return Math.round(x * 1e9) / 1e9; }),
  bands: [0.5, 1.0, 2.49, 2.5, 5.0, 5.01, null].map(diffBand),
  stats: diffStats([0.2, 3.0, 0.4, 9.0], 2), statsEmpty: diffStats([], 5)
}));
""")
        self.assertLess(out["worstRes"], 1e-4, "잔기별 복원 오차(Å)")
        self.assertLess(out["worstRms"], 1e-4)
        self.assertLess(out["worstBack"], 1e-4, "applyFit 로 옮긴 점이 기준에 닿는다")
        self.assertLess(out["worstQ"], 1e-6, "회전 사원수 · 이동 벡터를 그대로 되찾는다")
        self.assertAlmostEqual(out["det"], 1.0, places=9, msg="거울상이 들어와도 회전은 순수 회전(det = +1)")
        self.assertAlmostEqual(out["qlen"], 1.0, places=12)
        self.assertGreater(out["mirrorRmsd"], 1.0, "거울상은 겹쳐지지 않는다 — RMSD 가 0 으로 떨어지면 뒤집어 맞춘 것이다")
        self.assertEqual(out["top"], 7, "혼자 움직인 잔기가 편차 1 위")
        self.assertGreater(out["topDev"], 4.0)
        self.assertEqual(out["others"], 0, "나머지 잔기는 제자리")
        self.assertEqual(out["match"], {"res": [10, 11, 14], "ia": [0, 1, 3], "ib": [1, 2, 3]}, "번호가 같은 잔기만 — 빠진 13 · 15 는 건너뛴다")
        self.assertEqual(out["noRes"], {"res": [1], "ia": [0], "ib": [0]}, "res 가 없으면 1 부터 센다")
        self.assertEqual(out["none"], 0)
        self.assertEqual(out["empty"]["n"], 0)
        self.assertIsNone(out["empty"]["rmsd"])
        self.assertEqual(out["eig"], [-1, 1, 3, 3])
        self.assertEqual(out["bands"], [0, 1, 1, 2, 2, 3, -1], "< 1 · 1–2.5 · 2.5–5 · > 5 Å")
        self.assertEqual(out["stats"], {"n": 4, "median": 1.7, "max": 9.0, "top": [3, 1]})
        self.assertEqual(out["statsEmpty"], {"n": 0, "median": None, "max": None, "top": []})

    def test_tracks_sync_structbio_domain(self):
        src = (DOCS / "tracks-sync.js").read_text(encoding="utf-8")
        core = src[src.index("/* <tracks-sync-core>"):src.index("/* </tracks-sync-core> */")]
        out = self._node(
            "if (typeof globalThis.crypto === 'undefined') { globalThis.crypto = require('crypto').webcrypto; }\n" + core + r"""
(async () => {
  const A = { v: 1, u: "2026-12-11T03:00:00Z",
    structbio: { read: { "sb-mod-01": "2026-12-10" }, marks: { "sb-case-01": "2026-12-10" },
      notes: { "sb-mod-01": "처음 적은 메모", "sb-mod-02": "빈 메모는 사라진다" },
      notesT: { "sb-mod-01": "2026-12-11T01:00:00Z", "sb-mod-02": "2026-12-11T01:00:00Z" }, last: "sb-mod-01" } };
  A.structbio.notes["sb-mod-02"] = "   ";
  const B = { v: 1, u: "2026-12-11T06:00:00Z",
    structbio: { read: { "sb-mod-01": "2026-12-11", "sb-mod-03": "2026-12-11" }, marks: {},
      notes: { "sb-mod-01": "다른 기기에서 고친 메모" },
      notesT: { "sb-mod-01": "2026-12-11T05:00:00Z" }, last: "sb-mod-03" } };
  const OLD = { v: 1, u: "2026-12-01T00:00:00Z", ideas: { c9: "구조화학이 없던 때의 상태" }, ideasT: { c9: "2026-12-01T00:00:00Z" } };
  const ab = mergeTracks(A, B), ba = mergeTracks(B, A);
  const env = await seal(ab, "k"), back = await unseal(env, "k");
  console.log(JSON.stringify({
    commute: sameState(ab, ba), idempotent: sameState(mergeTracks(ab, ab), ab), absorb: sameState(mergeTracks(ab, A), ab),
    assoc: sameState(mergeTracks(mergeTracks(A, B), OLD), mergeTracks(A, mergeTracks(B, OLD))),
    read: ab.structbio.read, marks: ab.structbio.marks, note: ab.structbio.notes["sb-mod-01"],
    noteIds: Object.keys(ab.structbio.notes).sort(), last: ab.structbio.last,
    oldOk: sameState(mergeTracks(OLD, {}), OLD), oldHasDomain: JSON.stringify(normState(OLD).structbio),
    count: countItems(ab) - countItems(Object.assign({}, ab, { structbio: undefined })),
    roundtrip: sameState(back, ab), leak: JSON.stringify(env).indexOf("고친 메모") >= 0
  }));
})();
""")
        self.assertTrue(out["commute"] and out["idempotent"] and out["absorb"] and out["assoc"])
        self.assertEqual(out["read"], {"sb-mod-01": "2026-12-11", "sb-mod-03": "2026-12-11"}, "읽음은 늦은 날짜로 합친다")
        self.assertEqual(out["marks"], {"sb-case-01": "2026-12-10"})
        self.assertEqual(out["note"], "다른 기기에서 고친 메모", "메모는 늦게 적은 쪽")
        self.assertEqual(out["noteIds"], ["sb-mod-01"], "빈 메모는 남지 않는다")
        self.assertEqual(out["last"], "sb-mod-03")
        self.assertTrue(out["oldOk"], "구조화학이 없던 옛 상태와 100 % 호환")
        self.assertEqual(json.loads(out["oldHasDomain"]),
                         {"read": {}, "marks": {}, "notes": {}, "notesT": {}, "last": "", "meta": None})
        self.assertEqual(out["count"], 3, "읽음 2 + 메모 1")
        self.assertTrue(out["roundtrip"])
        self.assertFalse(out["leak"], "암호문에 글이 새어 나온다")


if __name__ == "__main__":
    unittest.main(verbosity=2)
