"""test_medgemma_sft.py — build_medgemma_sft.py 고정 픽스처 단위 테스트.

AGENTS.md 원칙에 따라 실제 content/ 를 스캔하지 않고 임시 디렉터리의 합성 픽스처만 사용한다.
"""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipelines"))

import build_medgemma_sft as bms  # noqa: E402


def _write(path: Path, content: str | bytes) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(content, bytes):
        path.write_bytes(content)
    else:
        path.write_text(content, encoding="utf-8")
    return path


class TestMedgemmaSFT(unittest.TestCase):
    def test_license_gate_allow_and_deny(self) -> None:
        allowed_cases = [
            "Creative Commons Attribution 4.0 International",
            "Creative Commons Attribution 3.0 Unported",
            "CC BY",
            "CC0 1.0 Universal",
            "CC0",
            "Open Data Commons Attribution License v1.0",
            "NIH Clinical Center — unrestricted use with attribution (FAQ_CHESTXRAY.pdf Q04)",
            "NLM Data License Agreement (NIH-NLM-ThinBloodSmearsPf) — commercial and non-commercial use",
        ]
        for lic in allowed_cases:
            ok, reason = bms.classify_image_license(lic)
            self.assertTrue(ok, f"Expected allow for {lic!r}, got ({ok}, {reason})")

        denied_cases = [
            "",
            None,
            "CC BY-NC 4.0",
            "Creative Commons Attribution-NonCommercial 4.0",
            "CC BY-ND 4.0",
            "All rights reserved",
            "Custom proprietary license",
            "SCIN Data Use License",
        ]
        for lic in denied_cases:
            ok, reason = bms.classify_image_license(lic, allow_scin=False)
            self.assertFalse(ok, f"Expected deny for {lic!r}, got ({ok}, {reason})")

        ok_scin, reason_scin = bms.classify_image_license("SCIN Data Use License", allow_scin=True)
        self.assertTrue(ok_scin)
        self.assertEqual(reason_scin, "scin_explicitly_allowed")

    def test_html_cleaning_preserves_clinical_values(self) -> None:
        raw = (
            "<b>QTc≈0.50 s</b> 이고 T파가 낮다.<br>"
            "<table><thead><tr><th>항목</th><th>기준</th></tr></thead>"
            "<tbody><tr><td>SV1+RV5</td><td>&ge;3.5 mV</td></tr></tbody></table>"
        )
        cleaned = bms.clean_html_to_text(raw)
        self.assertIn("QTc≈0.50 s", cleaned)
        self.assertIn("≥3.5 mV", cleaned)
        self.assertIn("SV1+RV5", cleaned)
        self.assertNotIn("<b>", cleaned)
        self.assertNotIn("<table>", cleaned)
        self.assertNotIn("&ge;", cleaned)

    def test_vitals_labs_and_synthetic_figure_anti_leakage(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            # 합성 심전도 스펙만 있는 KMLE 문항 (rhythm 누설 위험 → 기본 제외)
            _write(
                root / "content/kmle/2026/kmle-2026-0001.md",
                """---
id: kmle-2026-0001
type: kmle
topic: Cardiology
subtopic: VT
confidence: high
date: 2026-01-01
stem: "심전도 그림을 보고 답하시오."
choices: ["A. 심실빈맥", "B. 심방세동", "C. 정상", "D. 방실차단", "E. 조기박동"]
answer: "A"
answer_separated: true
figure:
  type: ecg
  rhythm: vtach
  rate: 182
---
## 정답 및 해설
> 정답: A
- **정답근거**: 넓은 QRS 빈맥이다.
""",
            )
            # vitals + labs 가 있는 정상 텍스트 문항
            _write(
                root / "content/kmle/2026/kmle-2026-0002.md",
                """---
id: kmle-2026-0002
type: kmle
topic: Cardiology
subtopic: Tamponade
confidence: high
date: 2026-01-02
stem: "저혈압으로 내원한 환자다."
vitals:
  - {name: "혈압", value: "84/62 mmHg"}
  - {name: "맥박", value: "120회/분"}
labs:
  - {name: "K+", value: "4.1 mEq/L"}
choices: ["A. 심낭천자", "B. 경과관찰", "C. 이뇨제", "D. 베타차단제", "E. 항생제"]
answer: "A"
answer_separated: true
---
## 정답 및 해설
> 정답: A
- **정답근거**: 심장눌림증에서는 응급 심낭천자가 우선이다.
""",
            )
            from collections import Counter
            stats = Counter()
            audit = {"allow_scin": False, "allowed_count": 0, "by_license": Counter(), "excluded": [], "missing_files": []}
            recs = bms.build_imaging_and_text_mcq(
                repo_root=root,
                image_path_mode="repo_relative",
                allow_scin=False,
                skip_synthetic_figures=True,
                license_audit=audit,
                stats=stats,
            )
            self.assertEqual(stats["skipped_synthetic_fig_kmle"], 1)
            self.assertEqual(len(recs), 1)
            self.assertEqual(recs[0]["id"], "kmle-2026-0002")
            user_txt = recs[0]["messages"][1]["content"][0]["text"]
            self.assertIn("[활력징후]", user_txt)
            self.assertIn("84/62 mmHg", user_txt)
            self.assertIn("[검사소견]", user_txt)
            self.assertIn("4.1 mEq/L", user_txt)
            self.assertNotIn("vtach", user_txt)

    def test_grouped_split_zero_overlap(self) -> None:
        recs = []
        for g in range(10):
            for i in range(3):
                recs.append({
                    "id": f"q-{g}-{i}",
                    "task": "text_mcq",
                    "group_key": f"cardiology::topic_{g}",
                })
        train, val = bms.split_grouped(recs, val_ratio=0.2, seed=42)
        tg = {r["group_key"] for r in train}
        vg = {r["group_key"] for r in val}
        self.assertEqual(len(tg & vg), 0)
        self.assertGreater(len(train), 0)
        self.assertGreater(len(val), 0)
        self.assertEqual(len(train) + len(val), len(recs))

    def test_concept_rag_and_abstain_generation(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            _write(root / "docs/assets/figures/test_ecg.png", b"\x89PNG\r\n\x1a\n")
            _write(
                root / "content/concepts/cardiology/cn.cardio.pericarditis.md",
                """---
id: cn.cardio.pericarditis
type: concept
topic: Cardiology
title: "급성 심낭염 — NSAID + 콜히친"
condition: "급성 심낭염"
objective_kind: "치료"
summary:
  - "결론: 1차 치료는 고용량 NSAID + 콜히친이다."
criteria:
  - name: "1차 치료"
    statement: "NSAID와 콜히친을 병용한다."
    exceptions: "신부전이나 소화성 궤양에서는 NSAID를 피한다."
pitfalls:
  - contrast: "스테로이드 vs NSAID"
    point: "초기 치료에서 스테로이드는 재발률을 높여 NSAID가 우선이다."
    exception: "NSAID 금기 또는 자가면역 원인일 때 고려한다."
figures:
  - id: f1
    file: docs/assets/figures/test_ecg.png
    kind: ecg
    license: "CC BY"
    shows: "광범위한 오목 ST 상승과 PR 하강"
    look_for: ["II·aVF·V5-V6 오목 ST 상승", "aVR PR 상승"]
---
""",
            )
            _write(
                root / "content/concepts/allergy/cn.allergy.anaphylaxis.md",
                """---
id: cn.allergy.anaphylaxis
type: concept
topic: Allergy
title: "아나필락시스 — 근육주사 에피네프린"
condition: "아나필락시스"
objective_kind: "치료"
summary:
  - "결론: 첫 약은 에피네프린 근육주사다."
criteria:
  - name: "첫 치료"
    statement: "눕히고 에피네프린 0.3-0.5 mg 근육주사."
---
""",
            )
            from collections import Counter
            stats = Counter()
            audit = {"allow_scin": False, "allowed_count": 0, "by_license": Counter(), "excluded": [], "missing_files": []}
            recs, replay = bms.build_concept_tasks(
                repo_root=root,
                image_path_mode="repo_relative",
                allow_scin=False,
                include_concept_figures=True,
                abstain_ratio=0.5,
                seed=7,
                license_audit=audit,
                stats=stats,
            )
            self.assertEqual(len(replay), 2)
            rag_pos = [r for r in recs if r["task"] == "rag_grounded"]
            rag_abs = [r for r in recs if r["task"] == "rag_abstain"]
            cfigs = [r for r in recs if r["task"] == "concept_figure_vqa"]
            self.assertGreaterEqual(len(rag_pos), 2)
            peri_pos = [r for r in rag_pos if r["gold_answer"] == "cn.cardio.pericarditis"]
            self.assertGreaterEqual(len(peri_pos), 1)
            self.assertIn("[cn.cardio.pericarditis]", peri_pos[0]["messages"][2]["content"][0]["text"])
            self.assertIn("신부전", peri_pos[0]["messages"][2]["content"][0]["text"])
            self.assertGreaterEqual(len(rag_abs), 1)
            self.assertEqual(rag_abs[0]["gold_answer"], "ABSTAIN")
            self.assertIn("정보가 없습니다", rag_abs[0]["messages"][2]["content"][0]["text"])
            self.assertEqual(len(cfigs), 1)
            self.assertEqual(cfigs[0]["modality"], "ECG")

    def test_harrison_parser_and_privacy_guard(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            hdir = root / "private_harrison"
            _write(
                hdir / "H22_270.txt",
                """===== [H22 p.100] =====
Acute pericarditis is defined as inflammation of the pericardial sac. First-line therapy includes NSAIDs plus colchicine.
===== [H22 p.101] =====
Glucocorticoids should be avoided as initial therapy because they increase recurrence risk.
===== [H22 p.102] =====
Recurrent pericarditis occurs in up to 30% of patients without colchicine.
===== [H22 p.103] =====
Pericardiocentesis is recommended for cardiac tamponade with hemodynamic instability.
""",
            )
            # content/ 내부 출력은 반드시 거부
            with self.assertRaises(ValueError):
                bms._assert_safe_harrison_out_dir(root, root / "content" / "leaked")
            with self.assertRaises(ValueError):
                bms._assert_safe_harrison_out_dir(root, root / "docs" / "leaked")

            out_dir = root / "build" / "out"
            out_dir.mkdir(parents=True)
            from collections import Counter
            stats = Counter()
            info = bms.build_harrison_outputs(
                harrison_dir=hdir,
                out_dir=out_dir,
                pages_per_chunk=3,
                replay_texts=[{"id": "replay::c1", "text": "한국어 개념 리플레이", "source": "medkos_concept"}],
                replay_ratio=0.5,
                seed=1,
                harrison_qa_jsonl=None,
                stats=stats,
            )
            self.assertEqual(info["chunks"], 2)  # p.100-102 + p.103
            self.assertEqual(info["replay_added"], 1)
            self.assertEqual(info["cpt_mixed_total"], 3)
            self.assertTrue((out_dir / "harrison_cpt.jsonl").exists())
            self.assertTrue((out_dir / "harrison_cpt_with_replay.jsonl").exists())
            self.assertTrue((out_dir / "harrison_rag_sft.jsonl").exists())

    def test_end_to_end_cli_on_fixtures(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            out_dir = root / "build" / "sft"
            _write(root / "docs/assets/imaging/img1.png", b"\x89PNG\r\n\x1a\n")
            _write(root / "docs/assets/imaging/scin1.png", b"\x89PNG\r\n\x1a\n")
            _write(
                root / "content/imaging/2026/imaging-2026-0001.md",
                """---
id: imaging-2026-0001
type: imaging
style: kmle_style
topic: "순환기"
subtopic: "QT 연장"
modality: ECG
confidence: high
date: 2026-09-13
stem: "심전도 소견은?"
choices: ["A. 정상", "B. QT 연장", "C. 고칼륨", "D. LVH", "E. AF"]
answer: "B"
answer_separated: true
authoring_key: "LQT"
figure:
  type: image
  src: assets/imaging/img1.png
  caption: "12유도 심전도 (PTB-XL, CC BY 4.0)"
attribution:
  dataset: "PTB-XL"
  license: "Creative Commons Attribution 4.0 International"
---
## 정답 및 해설
> 정답: B
- **정답 핵심**: <b>QTc≈0.50 s</b> 연장.
""",
            )
            _write(
                root / "content/imaging/2026/imaging-2026-0002.md",
                """---
id: imaging-2026-0002
type: imaging
style: kmle_style
topic: "피부"
subtopic: "발진"
modality: CLINICAL_PHOTO
confidence: high
date: 2026-09-14
stem: "피부 사진 소견은?"
choices: ["A. 습진", "B. 건선", "C. 백선", "D. 두드러기", "E. 대상포진"]
answer: "A"
answer_separated: true
figure:
  type: image
  src: assets/imaging/scin1.png
  caption: "피부 사진 (SCIN)"
attribution:
  dataset: "SCIN"
  license: "SCIN Data Use License"
---
## 정답 및 해설
> 정답: A
- **정답 핵심**: 습진.
""",
            )
            _write(
                root / "content/usmle/usmle-2026-0001.md",
                """---
id: usmle-2026-0001
type: usmle
topic: Cardiology
subtopic: Heart Failure
step: "Step 1"
exam_subject: Pharmacology
confidence: high
date: 2026-07-02
stem: "A 58-year-old man starts sacubitril/valsartan."
choices: ["A. Stop drug", "B. Neprilysin inhibition raises BNP", "C. Escape", "D. Assay", "E. Antibody"]
answer: "B"
answer_separated: true
---
## 정답 및 해설
> 정답: B
- **정답근거**: BNP는 neprilysin 기질이라 상승하지만 NT-proBNP는 감소한다.
""",
            )
            rc = bms.main(["--repo-root", str(root), "--out-dir", str(out_dir)])
            self.assertEqual(rc, 0)

            lic_audit = json.loads((out_dir / "license_audit.json").read_text(encoding="utf-8"))
            self.assertEqual(lic_audit["allowed_count"], 1)
            self.assertEqual(lic_audit["excluded_count"], 1)
            self.assertEqual(lic_audit["excluded"][0]["reason"], "scin_restricted")

            report = json.loads((out_dir / "build_report.json").read_text(encoding="utf-8"))
            self.assertEqual(report["total_records"], 2)
            self.assertEqual(report["group_overlap_count"], 0)
            for fname in ("train.jsonl", "val.jsonl", "eval_benchmark.jsonl"):
                self.assertTrue((out_dir / fname).exists())


if __name__ == "__main__":
    unittest.main(verbosity=2)
