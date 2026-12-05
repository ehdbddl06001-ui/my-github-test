"""Enrich regional Z-Anatomy 3D models with missing arteries, veins, nerves, ligaments,
regional lymph nodes, and Couinaud liver segments from zanat-whole-body.js.

Keeps each target scene's world `offset` fixed so existing camera views, clip planes,
and relative marker/lesion offsets stay invariant, and safely re-quantizes `pos` (Int16)
and updates `scale`/`bbox` whenever added structures widen any axis.

Also updates `docs/atlas3d-data.js` (`n` and `names` per scene) and normalizes
misclassified vena cava meshes (`cls: "vein"`) plus initial visibility (`vis: 0` on
imported lymph nodes and Couinaud liver segments so normal views stay uncluttered).

Usage:
  python pipelines/enrich_atlas3d_structures.py --selftest
  python pipelines/enrich_atlas3d_structures.py [--dry-run]
  python pipelines/enrich_atlas3d_structures.py --check
"""

from __future__ import annotations

import argparse
import base64
import json
import pathlib
import struct
import sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "docs" / "assets" / "atlas3d" / "models"
DATA_JS = ROOT / "docs" / "atlas3d-data.js"
SOURCE_SCENE = "zanat-whole-body"

TARGET_CLASSES = frozenset({"artery", "vein", "nerve", "ligament", "lymph"})

# Essential structures forced into regional scenes even if just outside the default bbox
FORCE_INCLUDE: dict[str, tuple[str, ...]] = {
    "zanat-abdomen": (
        # Couinaud liver segments I-VIII (vis: 0)
        "posterior-segment-of-liver-i",
        "left-posterior-lateral-segment-of-liver-ii",
        "left-anterior-lateral-segment-of-liver-iii",
        "left-medial-segment-of-liver-iv",
        "anterior-medial-segment-of-liver-v",
        "anterior-lateral-segment-of-liver-vi",
        "posterior-lateral-segment-of-liver-vii",
        "posterior-medial-segment-of-liver-viii",
        # Hepatic / renal / retroperitoneal vessels & organs
        "hepatic-veins",
        "hepatic-portal-vein",
        "left-renal-vein",
        "right-renal-vein",
        "left-renal-artery",
        "right-renal-artery",
        "intrarenal-arteries-of-left-kidney",
        "intrarenal-arteries-of-right-kidney",
        "intrarenal-veins-of-left-kidney",
        "intrarenal-veins-of-right-kidney",
        "left-renal-pelvis",
        "right-renal-pelvis",
        "left-suprarenal-gland",
        "right-suprarenal-gland",
        "left-ureter",
        "right-ureter",
        "inferior-vena-cava-abdominal-part",
        "splenic-artery",
        "splenic-vein",
        "superior-mesenteric-vein",
        "inferior-mesenteric-artery",
        "right-colic-artery",
        "middle-colic-artery",
        "left-colic-artery",
        "ileocolic-artery",
        # Abdominal & retroperitoneal lymph nodes
        "coeliac-nodes",
        "cystic-node",
        "pre-aortic-nodes",
        "lateral-aortic-nodes",
        "retro-aortic-nodes",
        "intermediate-lumbar-nodes",
        "precaval-nodes",
        "retrocaval-nodes",
        "lateral-caval-nodes",
        "right-colic-nodes",
        "middle-colic-nodes",
        "left-colic-nodes",
        "ileocolic-nodes",
        "paracolic-superior-mesenteric-nodes",
        "central-superior-mesenteric-nodes",
        "juxta-intestinal-mesenteric-nodes",
        "precaecal-nodes",
        "retrocaecal-nodes",
        "sigmoid-nodes",
        "appendicular-nodes",
        "inferior-diaphragmatic-nodes",
        "superior-pancreatic-nodes",
        "inferior-pancreatic-nodes",
        "superior-pancreaticoduodenal-nodes",
        "right-gastric-nodes",
        "right-gastro-omental-nodes",
        "splenic-nodes",
        "retropyloric-nodes",
        "subpyloric-nodes",
        "suprapyloric-node",
    ),
    "zanat-thorax": (
        "intrapulmonary-nodes",
        "inferior-tracheobronchial-nodes",
        "superior-tracheobronchial-nodes",
        "paratracheal-thoracic-nodes",
        "left-pretracheal-nodes",
        "right-pretracheal-nodes",
        "subaortic-nodes",
        "node-of-ligamentum-arteriosum",
        "node-of-arch-of-azygos-vein",
        "juxta-oesophageal-nodes",
        "brachiocephalic-nodes",
        "left-supraclavicular-nodes",
        "right-supraclavicular-nodes",
        "lateral-pericardial-nodes",
        "prepericardial-nodes",
        "superior-diaphragmatic-nodes",
        "left-intercostal-nodes",
        "right-intercostal-nodes",
        "inferior-vena-cava-thoracic-part",
        "superior-vena-cava",
    ),
    "zanat-shoulder-chest": (
        "right-mammary-region",
        "right-anterior-axillary-nodes",
        "right-lateral-axillary-nodes",
        "right-posterior-axillary-nodes",
        "right-central-axillary-nodes",
        "right-apical-axillary-nodes",
        "right-interpectoral-nodes",
        "right-infraclavicular-nodes",
        "right-parasternal-nodes",
        "right-supraclavicular-nodes",
    ),
    "zanat-pelvis": (
        "pararectal-nodes",
        "sigmoid-nodes",
        "intermediate-common-iliac-nodes",
        "lateral-common-iliac-nodes",
        "medial-common-iliac-nodes",
        "right-intermediate-external-iliac-nodes",
        "right-medial-external-iliac-nodes",
        "right-obturator-nodes",
        "right-lateral-sacral-nodes",
        "right-lateral-vesical-nodes",
        "prevesical-nodes",
        "postvesical-nodes",
        "prevertebral-nodes",
    ),
}

SCENE_CONFIG: dict[str, dict[str, object]] = {
    "zanat-abdomen": {
        "sides": ("R", "L", None),
        "exclude_terms": ("coronary-artery", "coronary-sinus", "cardiac", "pericardi", "pulmonary", "tracheobronchial", "bronchial", "aortic-arch", "popliteal", "tibial", "fibular"),
    },
    "zanat-thorax": {
        "sides": ("R", "L", None),
        "exclude_terms": ("coeliac", "renal", "mesenteric", "colic", "ileocolic", "pancreatic", "splenic", "appendic", "suprarenal", "testicular", "ovarian", "inguinal"),
    },
    "zanat-shoulder-chest": {
        "sides": ("R", None),
        "exclude_terms": ("cardiac", "coronary", "pulmonary", "pericardi", "tracheobronchial", "oesophag", "aortic-arch"),
    },
    "zanat-spine": {
        "sides": ("R", None),
        "spine_keywords": (
            "spinal", "vertebr", "radicular", "basivertebr", "epidural", "dura", "cauda",
            "sympathetic", "intercost", "lumbar", "sacr", "iliolumbar", "ligament",
            "costovertebr", "costotransvers", "radiate", "supraspin", "interspin",
            "flava", "nuchal", "tectorial", "alar", "cruciate", "longitudinal",
            "sacrospin", "sacrotuber", "prevertebral", "atlanto", "odontoid", "suboccipital",
        ),
        "exclude_terms": (
            "inguinal", "patellar", "collateral-ligament", "cruciate-ligament-of",
            "anterior-cruciate", "posterior-cruciate", "coraco", "acromioclavicular",
            "sternoclavicular", "vocal", "thyrohyoid", "stylohyoid", "sphenomandibular",
            "suspensory-ligament", "ovarian", "broad-ligament", "round-ligament",
            "periodontal", "talofibular", "calcaneofibular", "deltoid", "plantar",
        ),
    },
    "zanat-upper-limb": {
        "sides": ("R",),
        "exclude_terms": ("thoracic", "pectoral", "subclavian", "supraclavicular", "carotid", "jugular", "vertebral"),
    },
    "zanat-pelvis": {
        "sides": ("R", None),
        "exclude_terms": ("popliteal", "tibial", "fibular", "sural", "saphenous", "genicular", "patellar", "cruciate-ligament", "menisc"),
    },
    "zanat-neck": {
        "sides": ("R", None),
        "exclude_terms": ("cerebral", "cerebellar", "meningeal", "choroid", "ophthalmic", "retinal", "auricular", "tympanic", "cochlear", "brachial", "axillary", "subscapular", "pectoral", "thoracodorsal"),
    },
    "zanat-gluteal": {
        "sides": ("R", None),
        "exclude_terms": ("vesical", "prostat", "testicular", "deferens", "penile", "scrotal", "umbilical", "mesenteric"),
    },
}

LIVER_SEGMENT_IDS = frozenset({
    "posterior-segment-of-liver-i",
    "left-posterior-lateral-segment-of-liver-ii",
    "left-anterior-lateral-segment-of-liver-iii",
    "left-medial-segment-of-liver-iv",
    "anterior-medial-segment-of-liver-v",
    "anterior-lateral-segment-of-liver-vi",
    "posterior-lateral-segment-of-liver-vii",
    "posterior-medial-segment-of-liver-viii",
})


def load_bp3d(path: pathlib.Path) -> tuple[str, dict, str]:
    txt = path.read_text(encoding="utf-8")
    marker = txt.index("window.BP3D[")
    start = txt.index("={", marker) + 1
    end = txt.rindex("}") + 1
    return txt[:start], json.loads(txt[start:end]), txt[end:]


def dump_bp3d(path: pathlib.Path, prefix: str, data: dict, suffix: str) -> None:
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    path.write_text(f"{prefix}{payload}{suffix}", encoding="utf-8")


def load_atlas3d_data(path: pathlib.Path = DATA_JS) -> tuple[str, dict, str]:
    txt = path.read_text(encoding="utf-8")
    start = txt.index("={") + 1
    end = txt.rindex("}") + 1
    return txt[:start], json.loads(txt[start:end]), txt[end:]


def dump_atlas3d_data(prefix: str, data: dict, suffix: str, path: pathlib.Path = DATA_JS) -> None:
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    path.write_text(f"{prefix}{payload}{suffix}", encoding="utf-8")


def decode_positions(data: dict) -> list[tuple[float, float, float]]:
    """Decode scene `pos` Int16 buffer into world-space (mm) xyz tuples."""
    raw = base64.b64decode(data["pos"])
    n_verts = len(raw) // 6
    vals = struct.unpack_from(f"<{3 * n_verts}h", raw, 0)
    sc = data["scale"]
    off = data["offset"]
    return [
        (vals[3 * i] * sc[0] + off[0], vals[3 * i + 1] * sc[1] + off[1], vals[3 * i + 2] * sc[2] + off[2])
        for i in range(n_verts)
    ]


def decode_indices(data: dict) -> list[int]:
    raw = base64.b64decode(data["idx"])
    if data.get("idx32"):
        n = len(raw) // 4
        return list(struct.unpack_from(f"<{n}I", raw, 0))
    n = len(raw) // 2
    return list(struct.unpack_from(f"<{n}H", raw, 0))


def encode_positions_re_quantized(
    world_verts: list[tuple[float, float, float]],
    offset: list[float],
    min_scale: list[float],
) -> tuple[str, list[float], list[float]]:
    """Encode world vertices into `pos` base64 (Int16) around fixed `offset`,
    growing `scale` only when local coords exceed Int16 range of `min_scale`.
    """
    max_abs = [0.0, 0.0, 0.0]
    locals_xyz: list[tuple[float, float, float]] = []
    ox, oy, oz = offset
    for wx, wy, wz in world_verts:
        lx, ly, lz = wx - ox, wy - oy, wz - oz
        locals_xyz.append((lx, ly, lz))
        ax, ay, az = abs(lx), abs(ly), abs(lz)
        if ax > max_abs[0]:
            max_abs[0] = ax
        if ay > max_abs[1]:
            max_abs[1] = ay
        if az > max_abs[2]:
            max_abs[2] = az

    new_scale = [
        max(float(min_scale[k]), max_abs[k] / 32766.0 if max_abs[k] > 0 else 1e-4)
        for k in range(3)
    ]
    half_box = [new_scale[k] * 32767.0 for k in range(3)]
    new_bbox = [-half_box[0], -half_box[1], -half_box[2], half_box[0], half_box[1], half_box[2]]

    packed_ints: list[int] = []
    sx, sy, sz = new_scale
    for lx, ly, lz in locals_xyz:
        qx = max(-32767, min(32767, int(round(lx / sx))))
        qy = max(-32767, min(32767, int(round(ly / sy))))
        qz = max(-32767, min(32767, int(round(lz / sz))))
        packed_ints.extend((qx, qy, qz))

    raw = struct.pack(f"<{len(packed_ints)}h", *packed_ints)
    return base64.b64encode(raw).decode("ascii"), new_scale, new_bbox


def encode_indices(indices: list[int], idx32: bool) -> str:
    fmt = f"<{len(indices)}{'I' if idx32 else 'H'}"
    return base64.b64encode(struct.pack(fmt, *indices)).decode("ascii")


def part_world_bbox(world_verts: list[tuple[float, float, float]], r: list[int]) -> tuple[float, float, float, float, float, float]:
    sl = world_verts[r[0] : r[0] + r[1]]
    xs = [v[0] for v in sl]
    ys = [v[1] for v in sl]
    zs = [v[2] for v in sl]
    return (min(xs), min(ys), min(zs), max(xs), max(ys), max(zs))


def scene_world_bbox(data: dict) -> tuple[float, float, float, float, float, float]:
    sc, off = data["scale"], data["offset"]
    hx, hy, hz = 32767.0 * sc[0], 32767.0 * sc[1], 32767.0 * sc[2]
    return (off[0] - hx, off[1] - hy, off[2] - hz, off[0] + hx, off[1] + hy, off[2] + hz)


def normalize_part_metadata(p: dict, from_source: bool = False) -> dict:
    """Fix known upstream class quirks (vena cava mislabeled artery) and default vis."""
    out = dict(p)
    pid = out["id"]
    if "vena-cava" in pid:
        out["cls"] = "vein"
    if from_source and (out.get("cls") == "lymph" or pid in LIVER_SEGMENT_IDS):
        out["vis"] = 0
    return out


def should_include_part(
    scene_id: str,
    part: dict,
    pb: tuple[float, float, float, float, float, float],
    wbbox: tuple[float, float, float, float, float, float],
    target_data: dict,
    force_set: frozenset[str],
) -> bool:
    pid = part["id"]
    if pid in force_set:
        return True
    norm_cls = "vein" if "vena-cava" in pid else part.get("cls")
    if norm_cls not in TARGET_CLASSES:
        return False

    cfg = SCENE_CONFIG[scene_id]
    if part.get("side") not in cfg["sides"]:
        return False
    for bad in cfg.get("exclude_terms", ()):
        if bad in pid:
            return False

    cx = 0.5 * (pb[0] + pb[3])
    cy = 0.5 * (pb[1] + pb[4])
    cz = 0.5 * (pb[2] + pb[5])

    clip = target_data.get("clip")
    if clip and clip.get("axis") == "x" and clip.get("keep") == "neg":
        local_cx = cx - target_data["offset"][0]
        if local_cx > float(clip["value"]):
            return False

    if not (wbbox[0] <= cx <= wbbox[3] and wbbox[1] <= cy <= wbbox[4] and wbbox[2] <= cz <= wbbox[5]):
        return False

    if scene_id == "zanat-spine":
        kws = cfg.get("spine_keywords", ())
        in_posterior_zone = cz <= (target_data["offset"][2] + 5.0)
        has_kw = any(k in pid for k in kws)
        if not (has_kw or in_posterior_zone):
            return False

    return True


def enrich_scene(
    scene_id: str,
    target_data: dict,
    wb_data: dict,
    wb_world: list[tuple[float, float, float]],
    wb_idx: list[int],
    wb_bboxes: list[tuple[float, float, float, float, float, float]],
) -> tuple[dict, Counter, bool]:
    existing_ids = {p["id"] for p in target_data["parts"]}
    force_set = frozenset(FORCE_INCLUDE.get(scene_id, ()))
    wbbox = scene_world_bbox(target_data)

    added_counter: Counter = Counter()
    changed = False

    new_parts: list[dict] = []
    for p in target_data["parts"]:
        np = normalize_part_metadata(p, from_source=False)
        if np != p:
            changed = True
        new_parts.append(np)

    to_add: list[dict] = []
    for p, pb in zip(wb_data["parts"], wb_bboxes):
        if p["id"] in existing_ids:
            continue
        if should_include_part(scene_id, p, pb, wbbox, target_data, force_set):
            to_add.append(p)

    if not to_add and not changed:
        return target_data, added_counter, False

    if not to_add:
        updated = dict(target_data)
        updated["parts"] = new_parts
        return updated, added_counter, True

    target_world = decode_positions(target_data)
    target_idx = decode_indices(target_data)

    v_cursor = len(target_world)
    i_cursor = len(target_idx)
    max_local_verts = max((p["r"][1] for p in new_parts), default=0)

    for src_p in to_add:
        r0, vcnt, i0, icnt = src_p["r"]
        target_world.extend(wb_world[r0 : r0 + vcnt])
        target_idx.extend(wb_idx[i0 : i0 + icnt])
        np = normalize_part_metadata(src_p, from_source=True)
        np["r"] = [v_cursor, vcnt, i_cursor, icnt]
        new_parts.append(np)
        v_cursor += vcnt
        i_cursor += icnt
        if vcnt > max_local_verts:
            max_local_verts = vcnt
        added_counter[np["cls"]] += 1

    need_idx32 = bool(target_data.get("idx32")) or max_local_verts > 65535
    pos_b64, new_scale, new_bbox = encode_positions_re_quantized(
        target_world, target_data["offset"], target_data["scale"]
    )
    idx_b64 = encode_indices(target_idx, need_idx32)

    updated = dict(target_data)
    updated["parts"] = new_parts
    updated["scale"] = new_scale
    updated["bbox"] = new_bbox
    updated["idx32"] = need_idx32
    updated["pos"] = pos_b64
    updated["idx"] = idx_b64
    return updated, added_counter, True


def part_name_tuple(p: dict) -> list[str]:
    entry = [p.get("ko") or "", p["en"], p["id"]]
    if p.get("sid"):
        entry.append(p["sid"])
    return entry


def check_scene_integrity(scene_id: str, data: dict) -> list[str]:
    errs: list[str] = []
    pos_raw = base64.b64decode(data["pos"])
    idx_raw = base64.b64decode(data["idx"])
    if len(pos_raw) % 6 != 0:
        errs.append(f"{scene_id}: pos byte length {len(pos_raw)} not divisible by 6")
        return errs
    n_verts = len(pos_raw) // 6
    idx_stride = 4 if data.get("idx32") else 2
    if len(idx_raw) % idx_stride != 0:
        errs.append(f"{scene_id}: idx byte length {len(idx_raw)} not aligned to stride {idx_stride}")
        return errs
    n_idx = len(idx_raw) // idx_stride
    idx_arr = decode_indices(data)

    seen_ids: set[str] = set()
    for p in data["parts"]:
        pid = p["id"]
        if pid in seen_ids:
            errs.append(f"{scene_id}: duplicate part id {pid}")
        seen_ids.add(pid)
        r0, vcnt, i0, icnt = p["r"]
        if r0 < 0 or vcnt <= 0 or r0 + vcnt > n_verts:
            errs.append(f"{scene_id}/{pid}: vertex range [{r0}, {r0}+{vcnt}] out of bounds (n_verts={n_verts})")
        if i0 < 0 or icnt <= 0 or i0 + icnt > n_idx:
            errs.append(f"{scene_id}/{pid}: index range [{i0}, {i0}+{icnt}] out of bounds (n_idx={n_idx})")
        elif idx_arr:
            local_slice = idx_arr[i0 : i0 + icnt]
            if min(local_slice) < 0 or max(local_slice) >= vcnt:
                errs.append(f"{scene_id}/{pid}: local vertex index out of [0, {vcnt})")

    for req_id in FORCE_INCLUDE.get(scene_id, ()):
        if req_id not in seen_ids:
            errs.append(f"{scene_id}: missing required part {req_id}")
        elif "vena-cava" in req_id:
            part = next(p for p in data["parts"] if p["id"] == req_id)
            if part.get("cls") != "vein":
                errs.append(f"{scene_id}: {req_id} cls={part.get('cls')}, expected vein")

    return errs


def run_check() -> int:
    _, data_js, _ = load_atlas3d_data()
    by_scene = {s["id"]: s for s in data_js["scenes"]}
    errors: list[str] = []
    for sid in SCENE_CONFIG:
        path = MODELS_DIR / f"{sid}.js"
        if not path.is_file():
            errors.append(f"missing model file: {path}")
            continue
        _, d, _ = load_bp3d(path)
        errors.extend(check_scene_integrity(sid, d))
        meta = by_scene.get(sid)
        if not meta:
            errors.append(f"atlas3d-data.js missing scene {sid}")
            continue
        if meta.get("n") != len(d["parts"]):
            errors.append(f"{sid}: atlas3d-data.js n={meta.get('n')} != parts={len(d['parts'])}")
        if len(meta.get("names", [])) != len(d["parts"]):
            errors.append(f"{sid}: atlas3d-data.js len(names)={len(meta.get('names', []))} != parts={len(d['parts'])}")
    if errors:
        for e in errors:
            print("ERROR:", e, file=sys.stderr)
        return 1
    print(f"OK: {len(SCENE_CONFIG)} enriched regional scenes + atlas3d-data.js verified cleanly")
    return 0


def run_selftest() -> int:
    # Build two minimal scenes sharing world coords where an added part expands Y beyond original scale
    off_src = [0.0, 100.0, 0.0]
    sc_src = [0.01, 0.01, 0.01]
    # Part A: already in target; Part B: wider Y=260 -> local Y=260-100=160; target scale=0.002 -> 32767*0.002=65.5 -> MUST grow!
    wb_pts = [(0.0, 100.0, 0.0), (5.0, 105.0, 0.0), (0.0, 105.0, 5.0), (0.0, 260.0, 0.0), (5.0, 265.0, 0.0), (0.0, 265.0, 5.0)]
    wb_pos, wb_sc, wb_bb = encode_positions_re_quantized(wb_pts, off_src, sc_src)
    wb_idx = encode_indices([0, 1, 2, 0, 1, 2], False)
    wb = {
        "scale": wb_sc,
        "offset": off_src,
        "bbox": wb_bb,
        "idx32": False,
        "parts": [
            {"id": "left-kidney", "en": "Left kidney", "ko": "왼콩팥", "cls": "organ", "side": "L", "r": [0, 3, 0, 3]},
            {"id": "inferior-vena-cava-abdominal-part", "en": "IVC", "ko": "아래대정맥", "cls": "artery", "side": None, "r": [3, 3, 3, 3]},
        ],
        "pos": wb_pos,
        "idx": wb_idx,
    }
    tgt_pts = wb_pts[:3]
    tgt_pos, tgt_sc, tgt_bb = encode_positions_re_quantized(tgt_pts, off_src, [0.002, 0.002, 0.002])
    tgt = {
        "id": "zanat-abdomen",
        "scale": tgt_sc,
        "offset": off_src,
        "bbox": tgt_bb,
        "idx32": False,
        "parts": [{"id": "left-kidney", "en": "Left kidney", "ko": "왼콩팥", "cls": "organ", "side": "L", "r": [0, 3, 0, 3]}],
        "pos": tgt_pos,
        "idx": encode_indices([0, 1, 2], False),
    }
    wb_world = decode_positions(wb)
    wb_i = decode_indices(wb)
    wb_bbs = [part_world_bbox(wb_world, p["r"]) for p in wb["parts"]]
    out, counts, ch = enrich_scene("zanat-abdomen", tgt, wb, wb_world, wb_i, wb_bbs)
    assert ch and len(out["parts"]) == 2
    assert counts["vein"] == 1
    assert out["parts"][1]["cls"] == "vein", "IVC must normalize to vein"
    out_world = decode_positions(out)
    assert abs(out_world[3][1] - 260.0) < 0.02, f"expanded Y must survive re-quantization cleanly, got {out_world[3]}"
    # Running again must be idempotent
    out2, counts2, ch2 = enrich_scene("zanat-abdomen", out, wb, wb_world, wb_i, wb_bbs)
    assert not ch2 and sum(counts2.values()) == 0
    print("OK: enrich_atlas3d_structures selftest passed")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    if args.selftest:
        return run_selftest()
    if args.check:
        return run_check()

    wb_path = MODELS_DIR / f"{SOURCE_SCENE}.js"
    _, wb_data, _ = load_bp3d(wb_path)
    wb_world = decode_positions(wb_data)
    wb_idx = decode_indices(wb_data)
    wb_bboxes = [part_world_bbox(wb_world, p["r"]) for p in wb_data["parts"]]

    d_prefix, data_js, d_suffix = load_atlas3d_data()
    by_scene = {s["id"]: s for s in data_js["scenes"]}
    any_data_changed = False

    for sid in SCENE_CONFIG:
        path = MODELS_DIR / f"{sid}.js"
        prefix, tgt_data, suffix = load_bp3d(path)
        before_n = len(tgt_data["parts"])
        updated, counts, changed = enrich_scene(sid, tgt_data, wb_data, wb_world, wb_idx, wb_bboxes)
        errs = check_scene_integrity(sid, updated)
        if errs:
            for e in errs:
                print("ERROR:", e, file=sys.stderr)
            return 1
        after_n = len(updated["parts"])
        print(f"{sid}: {before_n} -> {after_n} parts (added {dict(counts)})")
        if changed and not args.dry_run:
            dump_bp3d(path, prefix, updated, suffix)
        meta = by_scene.get(sid)
        if meta is not None:
            new_names = [part_name_tuple(p) for p in updated["parts"]]
            if meta.get("n") != after_n or meta.get("names") != new_names:
                meta["n"] = after_n
                meta["names"] = new_names
                any_data_changed = True

    if any_data_changed and not args.dry_run:
        dump_atlas3d_data(d_prefix, data_js, d_suffix)
        print(f"Updated {DATA_JS}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
