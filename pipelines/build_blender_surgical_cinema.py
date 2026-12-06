"""build_blender_surgical_cinema.py — Blender 4.5 LTS(3.6 호환) Cycles OPTIX GPU 수술 3D 시네마 렌더러.

실제 MedKOS 3D 아틀라스 해부 메쉬(o3d-upper-limb / o3d-gluteal-thigh / zanat-spine)를
수술실 실제 자세(앙와위 팔받침대·측와위·복와위)와 관절 굴곡(팔꿈치 24°→104°→70°),
멸균 구멍포(fenestrated drape) 아래 빈틈없이 닫힌 피부의 순차 다층 절개(피부→피하지방→근막→근육),
주요 신경·혈관 견인 보호(혈관루프·궁둥구멍근 보호막), 내고정/인공관절 치환/감압,
그리고 층별 봉합·스테이플·핀 보호캡/부목 마무리까지 Cycles GPU(OPTIX/CUDA)로 렌더링한다.
또한 각 프레임 카메라 투영(world_to_camera_view + scene.ray_cast)으로 2D 추적 좌표 JSON을 추출한다.

사용 예:
  blender.exe --background --python pipelines/build_blender_surgical_cinema.py -- --case all --preview-only
  (기준 버전 Blender 4.5 LTS: Principled v2 · AgX · GPU OIDN · random-walk skin SSS. 3.6 에서도 v1 이름으로 돈다)
  blender.exe --background --python pipelines/build_blender_surgical_cinema.py -- --case femoral_neck
"""
from __future__ import annotations

import argparse
import base64
import json
import math
import os
import shutil
import struct
import subprocess
import sys
from pathlib import Path
from typing import Callable

import bpy
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "docs" / "assets" / "atlas3d" / "models"
OUT_DIR = ROOT / "docs" / "assets" / "atlas3d" / "blender"
DEFAULT_SCRATCH = Path(
    r"C:\Users\user\.gemini\antigravity\brain\2628951a-1224-4798-a60c-d43d4a643ad7\scratch\cinema_frames"
)

FPS = 24
FRAME_END = 432  # native 18.0 s @ 24 fps (Stage 1 incision -> Stage 2-4 exposure/repair -> Stage 5 closure)
TIMELINE_AUTH = 144  # choreography is authored on a 1..144 grid and mapped onto 1..FRAME_END by _kf()
SCALE = 0.01     # 100 mm -> 1.0 Blender m
RES_X = 1920
RES_Y = 1080
SAMPLES = 32
CRF = 20
EXPOSURE_AGX = -0.75  # AgX (4.x) maps mid-tones brighter than Filmic MHC; tuned on the f300 previews
AGX_LOOK = "AgX - Punchy"  # keeps tissue/drape saturation that base AgX washes out

# Every rendered frame is projected; the stored web track is then thinned to the fewest
# keyframes whose linear interpolation stays within TRACK_TOL_PX of every frame.
TRACK_FRAMES = list(range(1, FRAME_END + 1))
TRACK_TOL_PX = 0.25

POSTER_AUTH_FRAME = {
    "supracondylar": 106,
    "supracondylar_open": 100,
    "femoral_neck": 100,
    "lumbar_disc": 84,
}


def _kf(fr: int) -> int:
    if fr <= 1:
        return 1
    if fr >= TIMELINE_AUTH:
        return FRAME_END
    return max(1, min(FRAME_END, round(1 + (fr - 1) * (FRAME_END - 1) / (TIMELINE_AUTH - 1))))


def srgb_to_lin(c: float) -> float:
    return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92


def hex_lin(h: str, a: float = 1.0) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    return (
        srgb_to_lin(int(h[0:2], 16) / 255.0),
        srgb_to_lin(int(h[2:4], 16) / 255.0),
        srgb_to_lin(int(h[4:6], 16) / 255.0),
        a,
    )


def clamp01(v: float) -> float:
    return max(0.0, min(1.0, float(v)))


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    d = edge1 - edge0
    if abs(d) < 1e-6:
        return 0.0
    t = clamp01((x - edge0) / d)
    return t * t * (3.0 - 2.0 * t)


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--case", choices=("supracondylar", "supracondylar_open", "femoral_neck", "lumbar_disc", "all"), default="all")
    ap.add_argument("--frames-dir", type=Path, default=DEFAULT_SCRATCH)
    ap.add_argument("--preview-only", action="store_true")
    ap.add_argument("--preview-frame", type=int, default=300)
    ap.add_argument("--res-x", type=int, default=0)
    ap.add_argument("--res-y", type=int, default=0)
    ap.add_argument("--samples", type=int, default=0)
    ap.add_argument("--no-encode", action="store_true")
    ap.add_argument("--tracks-only", action="store_true")
    ap.add_argument("--encode-only", action="store_true")
    ap.add_argument("--fps", type=int, default=0)
    ap.add_argument("--frames", type=int, default=0)
    ap.add_argument("--crf", type=int, default=0)
    ap.add_argument("--sss", choices=("auto", "burley", "randomwalk"), default="burley",
                    help="4.x SSS: burley (default) | auto = random-walk skin on skin/fat/muscle | randomwalk")
    ap.add_argument("--exposure", type=float, default=None, help="AgX exposure override (4.x)")
    ap.add_argument("--denoiser", choices=("auto", "optix"), default="auto")
    return ap.parse_args(argv)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = FRAME_END


def load_scene_bundle(scene_id: str) -> tuple[dict, tuple[float, ...], tuple[int, ...], list[float], dict[str, dict]]:
    raw = (MODELS_DIR / f"{scene_id}.js").read_text(encoding="utf-8")
    data = json.loads(raw[raw.index("={") + 1: raw.rindex("}") + 1])
    pos_bytes = base64.b64decode(data["pos"])
    pos = struct.unpack("<" + str(len(pos_bytes) // 2) + "h", pos_bytes)
    idx_bytes = base64.b64decode(data["idx"])
    fmt = "I" if data.get("idx32") else "H"
    idx = struct.unpack("<" + str(len(idx_bytes) // (4 if fmt == "I" else 2)) + fmt, idx_bytes)
    by_id = {p["id"]: p for p in data["parts"]}
    return data, pos, idx, data["scale"], by_id


def extract_bmesh_xform(
    part: dict,
    pos: tuple[float, ...],
    idx: tuple[int, ...],
    sc: list[float],
    to_world_fn: Callable[[float, float, float], Vector],
    keep_vert_fn: Callable[[float, float, float], bool] | None = None,
) -> bmesh.types.BMesh:
    """Extract part geometry from JSON bundle and map vertices using caller-defined clinical posture transform."""
    v0, nv, i0, ni = part["r"]
    raw = [
        (
            pos[3 * (v0 + k)] * sc[0],
            pos[3 * (v0 + k) + 1] * sc[1],
            pos[3 * (v0 + k) + 2] * sc[2],
        )
        for k in range(nv)
    ]
    bm = bmesh.new()
    vmap: dict[int, bmesh.types.BMVert] = {}
    for t in range(ni // 3):
        a, b, c = idx[i0 + 3 * t], idx[i0 + 3 * t + 1], idx[i0 + 3 * t + 2]
        if a >= nv or b >= nv or c >= nv:
            continue
        if keep_vert_fn is not None:
            if not (keep_vert_fn(*raw[a]) or keep_vert_fn(*raw[b]) or keep_vert_fn(*raw[c])):
                continue
        tri = []
        for vi in (a, b, c):
            if vi not in vmap:
                vmap[vi] = bm.verts.new(to_world_fn(*raw[vi]))
            tri.append(vmap[vi])
        if len({tri[0], tri[1], tri[2]}) == 3:
            try:
                bm.faces.new(tri)
            except ValueError:
                pass
    if len(bm.verts):
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0008)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def create_obj_from_bm(name: str, bm: bmesh.types.BMesh, mats: list[bpy.types.Material], smooth: bool = True) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    for m in mats:
        mesh.materials.append(m)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def part_vertices_around_window(
    obj: bpy.types.Object,
    center: Vector,
    part_dir: Vector,
    radius: float,
    max_shift: float,
    soft_margin: float = 0.14,
    one_sided: bool = False,
) -> None:
    """Smoothly split or retract muscle/tissue vertices away from an operative window."""
    mesh = obj.data
    pdir = part_dir.normalized()
    for v in mesh.vertices:
        dvec = v.co - center
        dist = dvec.length
        if dist < radius + soft_margin:
            w = smoothstep(radius + soft_margin, radius * 0.15, dist)
            side = 1.0 if (one_sided or dvec.dot(pdir) >= 0) else -1.0
            v.co += pdir * (side * max_shift * w)
            v.co.z -= 0.04 * w
    mesh.update()


def tuck_all_below(
    objs: list[bpy.types.Object],
    cx: float,
    cy: float,
    drape_hx: float,
    drape_hy: float,
    z_inner_max: float,
    z_outer_max: float,
) -> None:
    """Keep all sub-dermal anatomical structures cleanly beneath intact skin inside the window and beneath the drape outside."""
    for obj in objs:
        if obj is None or obj.type != "MESH":
            continue
        m = obj.data
        changed = False
        for v in m.vertices:
            in_win = abs(v.co.x - cx) <= drape_hx + 0.06 and abs(v.co.y - cy) <= drape_hy + 0.06
            cap_z = z_inner_max if in_win else z_outer_max
            if v.co.z > cap_z:
                # Softly compress top dome so contours stay natural without poking above closed skin/drape
                v.co.z = cap_z - 0.02 + 0.12 * min(0.15, v.co.z - cap_z)
                changed = True
        if changed:
            m.update()


def key_xform(
    obj: bpy.types.Object,
    frame: int,
    loc: tuple[float, float, float] | None = None,
    rot: tuple[float, float, float] | None = None,
    scale: tuple[float, float, float] | None = None,
) -> None:
    fr = _kf(frame)
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert(data_path="location", frame=fr)
    if rot is not None:
        obj.rotation_euler = rot
        obj.keyframe_insert(data_path="rotation_euler", frame=fr)
    if scale is not None:
        obj.scale = scale
        obj.keyframe_insert(data_path="scale", frame=fr)


def key_shape(obj: bpy.types.Object, pairs: list[tuple[int, float]], key_name: str = "Open") -> None:
    sk = obj.data.shape_keys.key_blocks[key_name]
    for fr, val in pairs:
        sk.value = val
        sk.keyframe_insert(data_path="value", frame=_kf(fr))


def add_open_shapekey(obj: bpy.types.Object, shift_fn: Callable[[Vector], Vector], key_name: str = "Open") -> None:
    """Attach a Basis->Open vertex displacement shape key to an extracted anatomical mesh."""
    mesh = obj.data
    if not mesh.shape_keys:
        obj.shape_key_add(name="Basis", from_mix=False)
    sk = obj.shape_key_add(name=key_name, from_mix=False)
    basis = mesh.shape_keys.key_blocks["Basis"].data
    for vi in range(len(mesh.vertices)):
        base_co = basis[vi].co
        sk.data[vi].co = base_co + shift_fn(base_co)


# ──────────────────────────────────────────────────────────────────────
# Procedural Medical Studio Material Library (Cycles Nodes)
# ──────────────────────────────────────────────────────────────────────
# Principled BSDF v2 (Blender 4.0+) renamed most layer inputs. The library below is written
# with the v1 names; _inp() resolves them on either version so nothing is silently dropped.
BSDF_V2 = bpy.app.version >= (4, 0, 0)
_BSDF_V2_NAMES = {
    "Subsurface": "Subsurface Weight",
    "Specular": "Specular IOR Level",
    "Clearcoat": "Coat Weight",
    "Clearcoat Roughness": "Coat Roughness",
    "Clearcoat Normal": "Coat Normal",
    "Sheen": "Sheen Weight",
    "Emission": "Emission Color",
    "Transmission": "Transmission Weight",
}
# v2 sheen is a microfiber layer with a white tint (v1 tinted toward the base colour at 0.5):
# the same weight reads roughly twice as strong on tissue, so halve it there (cloth keeps it).
SHEEN_V2_SCALE = 0.5
# SSS method. Default Burley: on the 4 GB GTX 1650 Ti, v2 random-walk skin cost ~2.5x render
# time and showed seams where the drape skin shell is split into pieces. "auto" (random-walk
# skin on skin/fat/muscle) / "randomwalk" are kept for a stronger GPU (e.g. RTX 50-series).
SSS_MODE = "burley"
DENOISER = "auto"  # auto: GPU OIDN on 4.1+, OptiX on 3.x
OIDN_QUALITY = "BALANCED"


def _inp(bsdf, name: str):
    if name in bsdf.inputs:
        return bsdf.inputs[name]
    alt = _BSDF_V2_NAMES.get(name)
    if alt and alt in bsdf.inputs:
        return bsdf.inputs[alt]
    return None


def _set_bsdf(bsdf, name: str, val) -> None:
    sock = _inp(bsdf, name)
    if sock is not None:
        sock.default_value = val


def _sheen(bsdf, w: float, cloth: bool = False) -> None:
    _set_bsdf(bsdf, "Sheen", w if (cloth or not BSDF_V2) else w * SHEEN_V2_SCALE)


def _new_mat(name: str):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    return m, nt, nt.nodes["Principled BSDF"]


def _obj_coord(nt, scale=(1.0, 1.0, 1.0)):
    """Object-space coordinate (1.0 unit = 100 mm) optionally scaled."""
    tc = nt.nodes.new("ShaderNodeTexCoord")
    if scale == (1.0, 1.0, 1.0):
        return tc.outputs["Object"]
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    return mp.outputs["Vector"]


def _fiber_coord(nt, across: float, along: float):
    """Anisotropic coordinate aligned to the object's principal (fibre) axis.

    ``assign_fiber_axes`` stores each object's PCA long axis as the custom
    property ``fiber_axis``; the Attribute node (OBJECT) reads it per object so one
    shared material shows fibres running along every muscle/nerve/vessel. Without
    the property the axis is (0,0,0) and this falls back to isotropic ``across`` scale.
    v = P*across - A*dot(P, A)*(across - along)
    """
    tc = nt.nodes.new("ShaderNodeTexCoord")
    at = nt.nodes.new("ShaderNodeAttribute")
    at.attribute_type = "OBJECT"
    at.attribute_name = "fiber_axis"
    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    nt.links.new(tc.outputs["Object"], dot.inputs[0])
    nt.links.new(at.outputs["Vector"], dot.inputs[1])
    ax_s = nt.nodes.new("ShaderNodeVectorMath")
    ax_s.operation = "SCALE"
    nt.links.new(at.outputs["Vector"], ax_s.inputs[0])
    k = nt.nodes.new("ShaderNodeMath")
    k.operation = "MULTIPLY"
    k.inputs[1].default_value = across - along
    nt.links.new(dot.outputs["Value"], k.inputs[0])
    nt.links.new(k.outputs[0], ax_s.inputs["Scale"])
    p_s = nt.nodes.new("ShaderNodeVectorMath")
    p_s.operation = "SCALE"
    p_s.inputs["Scale"].default_value = across
    nt.links.new(tc.outputs["Object"], p_s.inputs[0])
    sub = nt.nodes.new("ShaderNodeVectorMath")
    sub.operation = "SUBTRACT"
    nt.links.new(p_s.outputs["Vector"], sub.inputs[0])
    nt.links.new(ax_s.outputs["Vector"], sub.inputs[1])
    return sub.outputs["Vector"]


def _noise(nt, vec, scale: float, detail: float = 4.0, rough: float = 0.55, distortion: float = 0.0):
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    if "Distortion" in n.inputs:
        n.inputs["Distortion"].default_value = distortion
    nt.links.new(vec, n.inputs["Vector"])
    return n.outputs["Fac"]


def _ramp(nt, fac, stops):
    r = nt.nodes.new("ShaderNodeValToRGB")
    els = r.color_ramp.elements
    while len(els) < len(stops):
        els.new(0.5)
    for el, (pos, hx) in zip(els, stops):
        el.position = pos
        el.color = hex_lin(hx)
    nt.links.new(fac, r.inputs["Fac"])
    return r.outputs["Color"]


def _map_range(nt, fac, lo: float, hi: float, from_lo: float = 0.0, from_hi: float = 1.0):
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = from_lo
    mr.inputs["From Max"].default_value = from_hi
    mr.inputs["To Min"].default_value = lo
    mr.inputs["To Max"].default_value = hi
    nt.links.new(fac, mr.inputs["Value"])
    return mr.outputs["Result"]


def _bump_chain(nt, bsdf, layers):
    """Stack several (height, strength, distance) bumps; last feeds BSDF and clearcoat normals."""
    prev = None
    for height, strength, dist in layers:
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = strength
        b.inputs["Distance"].default_value = dist
        nt.links.new(height, b.inputs["Height"])
        if prev is not None:
            nt.links.new(prev, b.inputs["Normal"])
        prev = b.outputs["Normal"]
    if prev is not None:
        nt.links.new(prev, bsdf.inputs["Normal"])
    return prev


def _sss(bsdf, radius_mm: tuple[float, float, float], color=None, nt=None, method: str = "BURLEY") -> None:
    """Real-scale subsurface scattering; ``radius_mm`` is the mean free path per RGB channel.

    v1 (3.x): effective radius = Subsurface * Subsurface Radius (scene units, 1 mm = SCALE);
              the scattered albedo is Subsurface Color, so it is fed the same colour as Base Color.
    v2 (4.x): effective radius = Subsurface Radius * Subsurface Scale; albedo is Base Color.
    ``method="SKIN"`` asks for v2 random-walk skin (falls back to Burley on v1 / --sss burley).
    """
    _set_bsdf(bsdf, "Subsurface", 1.0)
    if BSDF_V2:
        _set_bsdf(bsdf, "Subsurface Radius", tuple(radius_mm))
        _set_bsdf(bsdf, "Subsurface Scale", SCALE)
    else:
        _set_bsdf(bsdf, "Subsurface Radius", tuple(r * SCALE for r in radius_mm))
        if color is not None:
            if isinstance(color, str):
                _set_bsdf(bsdf, "Subsurface Color", hex_lin(color))
            elif nt is not None:
                nt.links.new(color, bsdf.inputs["Subsurface Color"])
    want = "BURLEY"
    if BSDF_V2 and (SSS_MODE == "randomwalk" or (SSS_MODE == "auto" and method == "SKIN")):
        want = "RANDOM_WALK_SKIN"
    if hasattr(bsdf, "subsurface_method"):
        try:
            bsdf.subsurface_method = want
        except TypeError:
            bsdf.subsurface_method = "BURLEY"


def _wet(nt, bsdf, coat: float, coat_rough: float, patch_vec=None, patch_scale: float = 9.0, coat_normal=None) -> None:
    """Wet tissue film: clearcoat with patchy thickness (pooled irrigation vs drier rims)."""
    _set_bsdf(bsdf, "Specular", 0.5)
    _set_bsdf(bsdf, "Clearcoat Roughness", coat_rough)
    if patch_vec is None:
        _set_bsdf(bsdf, "Clearcoat", coat)
    else:
        f = _noise(nt, patch_vec, patch_scale, detail=2.0, rough=0.5)
        nt.links.new(_map_range(nt, f, coat * 0.55, min(1.0, coat * 1.15), 0.35, 0.68), _inp(bsdf, "Clearcoat"))
    if coat_normal is not None and _inp(bsdf, "Clearcoat Normal") is not None:
        # Fluid film smooths micro-relief: feed only the coarse bump to the coat.
        nt.links.new(coat_normal, _inp(bsdf, "Clearcoat Normal"))
    if BSDF_V2:
        _set_bsdf(bsdf, "Coat IOR", 1.33)  # water film, not lacquer (v2 default 1.5)


BLOOD_FRESH = "#7c0a12"   # oxygenated ooze
BLOOD_DARK = "#3a0207"    # pooled / clotting blood in recesses
USE_CREVICE_AO = False    # Cycles AO node: blood in folds. Off: on the GTX 1650 Ti it cost ~10x render time


def _blood(nt, base_col, vec, cover: float, scale: float = 6.0, streak=None):
    """Blood film over tissue, as in real operative footage (the strongest realism cue).

    ``cover`` ~ fraction of the surface stained. Patches come from low-frequency noise (optionally
    an anisotropic ``streak`` coordinate for smears along a direction); with USE_CREVICE_AO the
    stain also collects in concavities (Ambient Occlusion, 4 mm reach). Returns (colour, mask) so
    the caller can make stained areas glossier.
    """
    n = _noise(nt, streak if streak is not None else vec, scale, detail=3.0, rough=0.62, distortion=0.4)
    t = 0.64 - 0.26 * cover
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = t
    mr.inputs["From Max"].default_value = t + 0.07
    nt.links.new(n, mr.inputs["Value"])
    mask = mr.outputs["Result"]
    if USE_CREVICE_AO:
        ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
        ao.samples = 4
        ao.inputs["Distance"].default_value = 4.0 * SCALE
        inv = nt.nodes.new("ShaderNodeMath")
        inv.operation = "SUBTRACT"
        inv.inputs[0].default_value = 1.0
        nt.links.new(ao.outputs["AO"], inv.inputs[1])
        crev = _map_range(nt, inv.outputs[0], 0.0, 1.0, 0.15, 0.55)
        mx = nt.nodes.new("ShaderNodeMath")
        mx.operation = "MAXIMUM"
        nt.links.new(mask, mx.inputs[0])
        nt.links.new(crev, mx.inputs[1])
        mask = mx.outputs[0]
    shade = _ramp(nt, _noise(nt, vec, scale * 3.0, detail=2.0), [(0.35, BLOOD_DARK), (0.70, BLOOD_FRESH)])
    mix = nt.nodes.new("ShaderNodeMixRGB")
    nt.links.new(mask, mix.inputs["Fac"])
    nt.links.new(base_col, mix.inputs["Color1"])
    nt.links.new(shade, mix.inputs["Color2"])
    return mix.outputs["Color"], mask


def build_cinema_materials() -> dict[str, bpy.types.Material]:
    """Physically scaled wet-tissue PBR library (1 unit = 100 mm, SSS radii in mm)."""
    mats: dict[str, bpy.types.Material] = {}

    # 1. Prepped skin: povidone-iodine stain over pinkish dermis, pores, real-scale SSS.
    m, nt, bsdf = _new_mat("Skin_Prepped")
    p = _obj_coord(nt)
    pores = _noise(nt, p, 180.0, detail=6.0, rough=0.7)
    mottle = _noise(nt, p, 7.0, detail=3.0, rough=0.5)
    base = _ramp(nt, pores, [(0.25, "#c48262"), (0.75, "#d99c7c")])
    iodine = _ramp(nt, mottle, [(0.30, "#c98a52"), (0.72, "#9c5424")])  # povidone-iodine prep: even orange-brown
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.blend_type = "MULTIPLY"
    mix.inputs["Fac"].default_value = 0.85
    nt.links.new(base, mix.inputs["Color1"])
    nt.links.new(iodine, mix.inputs["Color2"])
    nt.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
    _sss(bsdf, (1.6, 0.62, 0.34), mix.outputs["Color"], nt, method="SKIN")
    _bump_chain(nt, bsdf, [(pores, 0.10, 0.002), (_noise(nt, p, 40.0, 3.0), 0.06, 0.004)])
    _set_bsdf(bsdf, "Roughness", 0.46)
    _wet(nt, bsdf, 0.22, 0.18, p, 4.0)
    mats["skin"] = m

    # Fresh dermal cut edge: glistening, capillary ooze.
    m, nt, bsdf = _new_mat("Dermis_Edge")
    p = _obj_coord(nt)
    ooze = _noise(nt, p, 55.0, 4.0)
    col = _ramp(nt, ooze, [(0.35, "#7a1622"), (0.65, "#b24a4e")])
    col, _ = _blood(nt, col, p, 0.55, 30.0)
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (1.0, 0.35, 0.2), col, nt, method="SKIN")
    _bump_chain(nt, bsdf, [(ooze, 0.12, 0.002)])
    _set_bsdf(bsdf, "Roughness", 0.30)
    _wet(nt, bsdf, 0.85, 0.05)
    mats["dermis_edge"] = m

    # 2. Translucent anatomical cutaway skin shell (percutaneous CRPP arm view).
    m, nt, bsdf = _new_mat("Skin_Cutaway")
    _set_bsdf(bsdf, "Base Color", hex_lin("#f2c7a5"))
    _set_bsdf(bsdf, "Roughness", 0.35)
    _set_bsdf(bsdf, "Alpha", 0.15)
    _set_bsdf(bsdf, "IOR", 1.38)
    _set_bsdf(bsdf, "Clearcoat", 0.25)
    mats["skin_glass"] = m

    # 3. Subcutaneous fat: lobules separated by pink fibrous septa with capillaries.
    m, nt, bsdf = _new_mat("Fat_Lobules")
    p = _obj_coord(nt)
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 48.0
    vor.inputs["Randomness"].default_value = 0.9
    nt.links.new(p, vor.inputs["Vector"])
    edge = nt.nodes.new("ShaderNodeTexVoronoi")
    edge.feature = "DISTANCE_TO_EDGE"
    edge.inputs["Scale"].default_value = 48.0
    edge.inputs["Randomness"].default_value = 0.9
    nt.links.new(p, edge.inputs["Vector"])
    lob = _ramp(nt, vor.outputs["Distance"], [(0.10, "#f5c93a"), (0.80, "#d9961c")])
    sept_mask = _map_range(nt, edge.outputs["Distance"], 1.0, 0.0, 0.0, 0.06)
    sept = nt.nodes.new("ShaderNodeMixRGB")
    nt.links.new(sept_mask, sept.inputs["Fac"])
    nt.links.new(lob, sept.inputs["Color1"])
    sept.inputs["Color2"].default_value = hex_lin("#d98a80")
    fat_col, _ = _blood(nt, sept.outputs["Color"], p, 0.28, 9.0)
    nt.links.new(fat_col, bsdf.inputs["Base Color"])
    _sss(bsdf, (2.2, 1.4, 0.7), fat_col, nt, method="SKIN")
    dome = _map_range(nt, vor.outputs["Distance"], 1.0, 0.0, 0.0, 0.6)
    coarse = _bump_chain(nt, bsdf, [(dome, 0.45, 0.010)])
    _set_bsdf(bsdf, "Roughness", 0.24)
    _wet(nt, bsdf, 0.85, 0.05, p, 6.0, coat_normal=coarse)
    mats["fat"] = m

    # 4. Deep fascia: pearly, aligned collagen sheen, thin and slightly translucent.
    m, nt, bsdf = _new_mat("Fascia_Fibrous")
    fv = _fiber_coord(nt, 140.0, 6.0)
    fib = _noise(nt, fv, 1.0, detail=5.0, rough=0.6)
    col = _ramp(nt, fib, [(0.3, "#e3d9cf"), (0.7, "#f7f1ea")])
    col, _ = _blood(nt, col, _obj_coord(nt), 0.12, 7.0)
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (0.6, 0.45, 0.35), col, nt)
    _bump_chain(nt, bsdf, [(fib, 0.18, 0.002)])
    _set_bsdf(bsdf, "Roughness", 0.32)
    _sheen(bsdf, 0.35)
    _set_bsdf(bsdf, "Anisotropic", 0.35)
    _wet(nt, bsdf, 0.75, 0.06)
    mats["fascia"] = m

    # 4b. Spinal dura mater: pale blue-grey glistening sac with fine epidural vessels, so the thecal
    # sac reads as its own structure next to the cream nerve root and the ivory bone.
    m, nt, bsdf = _new_mat("Dura_Mater")
    fv = _fiber_coord(nt, 90.0, 4.0)
    fib = _noise(nt, fv, 1.0, detail=4.0, rough=0.55)
    col = _ramp(nt, fib, [(0.3, "#aab8c6"), (0.72, "#d8e1e9")])
    ves = _map_range(nt, _noise(nt, _fiber_coord(nt, 300.0, 2.0), 1.0, detail=2.0), 0.0, 0.55, 0.63, 0.70)
    vm = nt.nodes.new("ShaderNodeMixRGB")
    nt.links.new(ves, vm.inputs["Fac"])
    nt.links.new(col, vm.inputs["Color1"])
    vm.inputs["Color2"].default_value = hex_lin("#a8323a")
    col = vm.outputs["Color"]
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (0.9, 0.7, 0.6), col, nt, method="BURLEY")
    _bump_chain(nt, bsdf, [(fib, 0.10, 0.0015)])
    _set_bsdf(bsdf, "Roughness", 0.28)
    _sheen(bsdf, 0.2)
    _wet(nt, bsdf, 0.9, 0.05)
    mats["dura"] = m

    m, nt, bsdf = _new_mat("Capsule_Fibrous")
    fv = _fiber_coord(nt, 110.0, 8.0)
    fib = _noise(nt, fv, 1.0, detail=4.0)
    col = _ramp(nt, fib, [(0.3, "#cdbfa8"), (0.7, "#e2d5c0")])
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (0.7, 0.5, 0.4), col, nt)
    _bump_chain(nt, bsdf, [(fib, 0.16, 0.002)])
    _set_bsdf(bsdf, "Roughness", 0.36)
    _wet(nt, bsdf, 0.6, 0.08)
    mats["capsule"] = m

    # 5. Skeletal muscle: fascicles along the muscle axis, perimysium streaks, wet film.
    for key, c_dark, c_light, alpha_val in (
        # Beefy dark red as in operative footage (lighter values read pink under the lamp + AgX).
        ("muscle_a", "#4c0a10", "#8c1e28", 1.0),
        ("muscle_b", "#5a0e14", "#9a2630", 1.0),
        ("muscle_c", "#40080d", "#781820", 1.0),
        ("muscle_ghost", "#7d171c", "#b52d35", 0.52),
    ):
        m, nt, bsdf = _new_mat(f"Muscle_{key}")
        fv = _fiber_coord(nt, 170.0, 5.0)
        fibers = _noise(nt, fv, 1.0, detail=6.0, rough=0.62)
        fasc_v = _fiber_coord(nt, 38.0, 2.0)
        fasc = _noise(nt, fasc_v, 1.0, detail=2.0, rough=0.5)
        col = _ramp(nt, fibers, [(0.28, c_dark), (0.74, c_light)])
        peri = nt.nodes.new("ShaderNodeMixRGB")
        nt.links.new(_map_range(nt, fasc, 0.0, 0.16, 0.64, 0.70), peri.inputs["Fac"])
        nt.links.new(col, peri.inputs["Color1"])
        peri.inputs["Color2"].default_value = hex_lin("#c98a86")
        mcol, _ = _blood(nt, peri.outputs["Color"], _obj_coord(nt), 0.20, 8.0)
        nt.links.new(mcol, bsdf.inputs["Base Color"])
        _sss(bsdf, (0.9, 0.22, 0.12), mcol, nt, method="SKIN")
        coarse = _bump_chain(nt, bsdf, [(fasc, 0.20, 0.006), (fibers, 0.22, 0.0015)])
        _set_bsdf(bsdf, "Roughness", 0.34)
        _sheen(bsdf, 0.2)
        _set_bsdf(bsdf, "Anisotropic", 0.25)
        _wet(nt, bsdf, 0.9, 0.05, _obj_coord(nt), 7.0)
        if alpha_val < 0.99:
            _set_bsdf(bsdf, "Alpha", alpha_val)
        mats[key] = m

    # 6. Cortical bone with Haversian pitting and a pink periosteal film; red marrow.
    m, nt, bsdf = _new_mat("Bone_Cortex_Cinema")
    p = _obj_coord(nt)
    pits = nt.nodes.new("ShaderNodeTexVoronoi")
    pits.inputs["Scale"].default_value = 260.0
    nt.links.new(p, pits.inputs["Vector"])
    stain = _noise(nt, p, 9.0, detail=3.0)
    col = _ramp(nt, stain, [(0.35, "#b49a6e"), (0.55, "#c8b086"), (0.78, "#a67a62")])  # ivory, not paper white
    dots = nt.nodes.new("ShaderNodeTexVoronoi")
    dots.inputs["Scale"].default_value = 120.0
    nt.links.new(p, dots.inputs["Vector"])
    bleed = _map_range(nt, dots.outputs["Distance"], 0.75, 0.0, 0.0, 0.07)  # punctate bleeding points
    bp = nt.nodes.new("ShaderNodeMixRGB")
    nt.links.new(bleed, bp.inputs["Fac"])
    nt.links.new(col, bp.inputs["Color1"])
    bp.inputs["Color2"].default_value = hex_lin(BLOOD_FRESH)
    col, _ = _blood(nt, bp.outputs["Color"], p, 0.08, 7.0)
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (0.8, 0.55, 0.40), col, nt, method="BURLEY")
    _bump_chain(nt, bsdf, [(_noise(nt, p, 28.0, 5.0), 0.12, 0.004), (pits.outputs["Distance"], 0.10, 0.001)])
    _set_bsdf(bsdf, "Roughness", 0.42)
    _wet(nt, bsdf, 0.35, 0.12, p, 5.0)
    mats["bone"] = m

    m, nt, bsdf = _new_mat("Bone_Marrow_Cinema")
    p = _obj_coord(nt)
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 85.0
    nt.links.new(p, vor.inputs["Vector"])
    col = _ramp(nt, vor.outputs["Distance"], [(0.05, "#4a060b"), (0.6, "#8e1a22"), (0.95, "#c9876a")])
    nt.links.new(col, bsdf.inputs["Base Color"])
    _bump_chain(nt, bsdf, [(vor.outputs["Distance"], 0.5, 0.004)])
    _set_bsdf(bsdf, "Roughness", 0.4)
    _wet(nt, bsdf, 0.9, 0.04)
    mats["marrow"] = m

    # Hyaline cartilage / endplate: bluish-white, glassy, translucent.
    m, nt, bsdf = _new_mat("Hyaline_Cartilage")
    p = _obj_coord(nt)
    col = _ramp(nt, _noise(nt, p, 14.0, 3.0), [(0.3, "#d5e1e8"), (0.7, "#eef3f4")])
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (1.2, 1.0, 1.1), col, nt)
    _set_bsdf(bsdf, "Roughness", 0.18)
    _wet(nt, bsdf, 0.95, 0.03)
    mats["cartilage"] = m

    # 7. Vessels and nerves: wet adventitia, longitudinal vasa / fascicles, faint id-glow kept low.
    for name, c_dark, c_light, emit_hex, emit_s, sss_mm in (
        # Real colours (artery = pink-red wall, vein = dark violet-blue, nerve = cream-white cord
        # with vasa nervorum), kept just distinct enough to tell apart while studying.
        ("artery", "#8a1620", "#c8434a", "#7f0610", 0.0, (1.0, 0.3, 0.2)),
        ("vein", "#221a4a", "#45397a", "#0b246b", 0.0, (0.8, 0.4, 0.6)),
        ("nerve", "#d6c492", "#f3ead0", "#d97706", 0.0, (1.0, 0.8, 0.5)),
        ("nerve_risk", "#dcc68c", "#f6eccf", "#0284c7", 0.03, (1.0, 0.8, 0.5)),
    ):
        m, nt, bsdf = _new_mat(f"NV_{name}")
        is_nerve = name.startswith("nerve")
        fv = _fiber_coord(nt, 240.0 if is_nerve else 120.0, 3.0)
        lon = _noise(nt, fv, 1.0, detail=4.0, rough=0.55)
        col = _ramp(nt, lon, [(0.3, c_dark), (0.72, c_light)])
        if is_nerve:  # vasa nervorum: fine longitudinal red capillaries on the epineurium
            vasa = _map_range(nt, _noise(nt, _fiber_coord(nt, 420.0, 2.0), 1.0, detail=2.0), 0.0, 0.55, 0.62, 0.70)
            vm = nt.nodes.new("ShaderNodeMixRGB")
            nt.links.new(vasa, vm.inputs["Fac"])
            nt.links.new(col, vm.inputs["Color1"])
            vm.inputs["Color2"].default_value = hex_lin("#b23a3a")
            col = vm.outputs["Color"]
        nt.links.new(col, bsdf.inputs["Base Color"])
        _sss(bsdf, sss_mm, col, nt, method="BURLEY")
        _bump_chain(nt, bsdf, [(lon, 0.16 if is_nerve else 0.08, 0.0015)])
        _set_bsdf(bsdf, "Roughness", 0.30 if is_nerve else 0.22)
        _sheen(bsdf, 0.25 if is_nerve else 0.0)
        _wet(nt, bsdf, 0.95, 0.04)
        _set_bsdf(bsdf, "Emission", hex_lin(emit_hex))
        _set_bsdf(bsdf, "Emission Strength", emit_s)
        mats[name] = m

    # 8. Non-woven surgical drape & adhesive fenestration cuff.
    m, nt, bsdf = _new_mat("Drape_Woven")
    p = _obj_coord(nt)
    weave = _noise(nt, p, 220.0, detail=2.0)
    wav = nt.nodes.new("ShaderNodeTexWave")
    wav.inputs["Scale"].default_value = 3.0
    wav.inputs["Distortion"].default_value = 4.0
    nt.links.new(p, wav.inputs["Vector"])
    _bump_chain(nt, bsdf, [(wav.outputs["Fac"], 0.08, 0.02), (weave, 0.16, 0.0015)])
    col = _ramp(nt, weave, [(0.3, "#0c5865"), (0.7, "#11707f")])
    nt.links.new(col, bsdf.inputs["Base Color"])
    _set_bsdf(bsdf, "Roughness", 0.9)
    _sheen(bsdf, 0.6, cloth=True)
    _set_bsdf(bsdf, "Specular", 0.3)
    mats["drape"] = m

    m, nt, bsdf = _new_mat("Drape_Adhesive_Seal")
    _set_bsdf(bsdf, "Base Color", hex_lin("#0a4a55"))
    _set_bsdf(bsdf, "Roughness", 0.22)
    _set_bsdf(bsdf, "Clearcoat", 0.7)
    _set_bsdf(bsdf, "Clearcoat Roughness", 0.06)
    mats["drape_seal"] = m

    # 9. Instruments, sutures, staples, endplates & splints.
    for k, hx, rgh, met in (
        ("or_table", "#141d29", 0.55, 0.05),
        ("gauze", "#f1f5f9", 0.92, 0.0),
        ("steel", "#d4dbe3", 0.13, 1.0),       # polished CoCr head / stainless instruments
        ("staple_steel", "#dde3ea", 0.16, 1.0),
        ("titanium", "#b9c2cc", 0.30, 1.0),    # bead-blasted titanium
        ("vloop_blue", "#0ea5e9", 0.24, 0.0),
        ("vloop_gold", "#facc15", 0.24, 0.0),
        ("suture_nylon", "#1d4ed8", 0.28, 0.0),
        ("flavum", "#d4b23c", 0.42, 0.0),
        ("annular_tear", "#6e1b24", 0.42, 0.0),
        ("annular_cleft", "#3d0d14", 0.38, 0.0),
        ("hematoma", "#4a0610", 0.10, 0.0),
        ("endplate", "#d6e3ea", 0.20, 0.0),
        ("splint_wrap", "#dbeafe", 0.68, 0.0),
    ):
        m, nt, bsdf = _new_mat(f"Mat_{k}")
        _set_bsdf(bsdf, "Base Color", hex_lin(hx))
        _set_bsdf(bsdf, "Roughness", rgh)
        _set_bsdf(bsdf, "Metallic", met)
        if met > 0.5:
            # Brushed / bead-blasted surgical metal: anisotropic streaks, no mirror finish.
            fv = _obj_coord(nt, (2.0, 2.0, 260.0))
            brush = _noise(nt, fv, 1.0, detail=3.0)
            nt.links.new(_map_range(nt, brush, rgh * 0.9, rgh * 1.1), bsdf.inputs["Roughness"])
        if k == "gauze":  # laparotomy sponge soaked in patches: dark centres, pink wicked rims
            gp = _obj_coord(nt)
            gcol, gmask = _blood(nt, _ramp(nt, _noise(nt, gp, 300.0, 2.0), [(0.4, "#e9edf0"), (0.6, "#f8fafb")]), gp, 0.40, 5.0)
            nt.links.new(gcol, bsdf.inputs["Base Color"])
        if k == "endplate":
            _sss(bsdf, (1.2, 1.0, 1.1), hx)
            _wet(nt, bsdf, 0.9, 0.04)
        elif k in ("annular_tear", "annular_cleft", "flavum"):
            _sss(bsdf, (0.6, 0.3, 0.2), hx, method="BURLEY")
            _wet(nt, bsdf, 0.6, 0.08)
        elif k == "hematoma":
            _wet(nt, bsdf, 1.0, 0.02)
        if k == "splint_wrap":
            _set_bsdf(bsdf, "Alpha", 0.68)
        if k in ("vloop_blue", "vloop_gold"):
            _set_bsdf(bsdf, "Clearcoat", 0.8)
            _set_bsdf(bsdf, "Clearcoat Roughness", 0.05)
            _set_bsdf(bsdf, "Emission", hex_lin(hx))
            _set_bsdf(bsdf, "Emission Strength", 0.10)
        mats[k] = m

    # Annulus fibrosus: concentric lamellae with alternating collagen sheen.
    m, nt, bsdf = _new_mat("Mat_disc")
    p = _obj_coord(nt)
    wav = nt.nodes.new("ShaderNodeTexWave")
    wav.wave_type = "RINGS"
    wav.inputs["Scale"].default_value = 34.0
    wav.inputs["Distortion"].default_value = 2.4
    nt.links.new(p, wav.inputs["Vector"])
    col = _ramp(nt, wav.outputs["Fac"], [(0.3, "#c7d0d8"), (0.7, "#e3e8ec")])
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (0.9, 0.8, 0.8), col, nt, method="BURLEY")
    _bump_chain(nt, bsdf, [(wav.outputs["Fac"], 0.16, 0.003)])
    _set_bsdf(bsdf, "Roughness", 0.28)
    _set_bsdf(bsdf, "Anisotropic", 0.3)
    _wet(nt, bsdf, 0.7, 0.06)
    mats["disc"] = m

    # Extruded nucleus pulposus: hydrated pearly pink-ivory gel.
    m, nt, bsdf = _new_mat("Mat_hernia")
    p = _obj_coord(nt)
    n = _noise(nt, p, 28.0, 4.0)
    col = _ramp(nt, n, [(0.28, "#b64652"), (0.72, "#ead1ce")])
    nt.links.new(col, bsdf.inputs["Base Color"])
    _sss(bsdf, (1.5, 1.0, 0.9), col, nt)
    _bump_chain(nt, bsdf, [(n, 0.22, 0.003)])
    _set_bsdf(bsdf, "Roughness", 0.2)
    _wet(nt, bsdf, 0.95, 0.03)
    mats["hernia"] = m

    return mats


FIBER_MAT_PREFIXES = ("Muscle_", "Fascia_", "Capsule_", "NV_")


def assign_fiber_axes() -> int:
    """Store each fibrous mesh's PCA long axis (object space) as ``fiber_axis`` for _fiber_coord."""
    import numpy as np

    n_set = 0
    for obj in bpy.data.objects:
        if obj.type != "MESH" or not obj.data.materials:
            continue
        if not any(mt and mt.name.startswith(FIBER_MAT_PREFIXES) for mt in obj.data.materials):
            continue
        nv = len(obj.data.vertices)
        if nv < 8:
            continue
        co = np.empty(nv * 3, dtype=np.float64)
        obj.data.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)
        co -= co.mean(axis=0)
        w, v = np.linalg.eigh(co.T @ co)
        ax = v[:, int(np.argmax(w))]
        obj["fiber_axis"] = [float(ax[0]), float(ax[1]), float(ax[2])]
        n_set += 1
    return n_set


# ──────────────────────────────────────────────────────────────────────
# Studio Environment & Surgical Fixtures
# ──────────────────────────────────────────────────────────────────────
def setup_or_studio(scene: bpy.types.Scene, focus_pt: tuple[float, float, float]) -> tuple[bpy.types.Object, bpy.types.Object]:
    world = bpy.data.worlds.new("OR_Suite_HDRI")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes["Background"]
    # Study first: a dim slate room (not black) so shadowed structures and the limb silhouette
    # stay readable; the lamp pool still draws the eye to the field.
    bg.inputs["Color"].default_value = hex_lin("#2b3a4a")
    bg.inputs["Strength"].default_value = 0.55
    # What the camera sees behind the patient: a soft mid-grey OR wall instead of a black void,
    # so silhouettes in the cutaway views read clearly (lighting still comes from the dim room).
    wall = nt.nodes.new("ShaderNodeBackground")
    wall.inputs["Color"].default_value = hex_lin("#6d7f90")
    wall.inputs["Strength"].default_value = 1.0
    lp = nt.nodes.new("ShaderNodeLightPath")
    wmix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], wmix.inputs["Fac"])
    nt.links.new(bg.outputs["Background"], wmix.inputs[1])
    nt.links.new(wall.outputs["Background"], wmix.inputs[2])
    nt.links.new(wmix.outputs["Shader"], nt.nodes["World Output"].inputs["Surface"])

    def add_area(name: str, loc, energy: float, size: float, hx: str, spread_deg: float = 180.0):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.shape = "DISK"
        ld.color = hex_lin(hx)[:3]
        if hasattr(ld, "spread"):
            # Surgical lamp heads are multi-LED disks with a collimated beam: a bright,
            # shadow-softened field falling off toward the drape edge.
            ld.spread = math.radians(spread_deg)
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        bpy.context.collection.objects.link(lo)
        tr = lo.constraints.new("TRACK_TO")
        tr.target = target
        tr.track_axis = "TRACK_NEGATIVE_Z"
        tr.up_axis = "UP_Y"
        return lo

    target = bpy.data.objects.new("OR_Target", None)
    target.location = focus_pt
    bpy.context.collection.objects.link(target)

    # Two-head surgical lamp (~4300 K main, ~5000 K satellite) + low ambient OR fill + cool rim.
    # Real OR footage: a bright, near-shadowless pool on the wound that falls off toward the drapes.
    # For study the falloff is gentle and the fill/rim strong enough that no structure sinks into
    # black (shadow side of a limb, deep recesses, the cutaway views).
    add_area("OR_Dome_Main", (focus_pt[0] - 0.55, focus_pt[1] - 0.85, focus_pt[2] + 2.40), 105.0, 1.10, "#fff0dc", 52.0)
    add_area("OR_Dome_Sat", (focus_pt[0] + 0.75, focus_pt[1] - 0.65, focus_pt[2] + 2.10), 55.0, 1.00, "#f6f8ff", 56.0)
    add_area("OR_Fill", (focus_pt[0] - 1.90, focus_pt[1] - 1.25, focus_pt[2] + 0.70), 48.0, 2.40, "#e6eefa")
    add_area("OR_Rim", (focus_pt[0] + 0.25, focus_pt[1] + 1.85, focus_pt[2] + 1.15), 42.0, 1.40, "#d6ecf7")

    cam_d = bpy.data.cameras.new("OR_Cam")
    cam_d.lens = 46.0
    cam_d.clip_start = 0.04
    cam_d.clip_end = 60.0
    cam_d.dof.use_dof = True
    cam_d.dof.focus_object = target
    cam_d.dof.aperture_fstop = 5.6
    cam = bpy.data.objects.new("OR_Cam", cam_d)
    bpy.context.collection.objects.link(cam)
    tr = cam.constraints.new("TRACK_TO")
    tr.target = target
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"
    scene.camera = cam
    return cam, target


def build_or_backdrop(center: tuple[float, float, float], z_floor: float, size_xy: tuple[float, float], mats: dict) -> None:
    """Create dark padded OR table beneath the horizontal patient and sterile teal drape framing the surgical field."""
    cx, cy, _ = center
    sx, sy = size_xy
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((cx, cy, z_floor - 0.09)) @ Matrix.Diagonal((sx, sy, 0.14, 1.0)))
    create_obj_from_bm("OR_Table_Pad", bm, [mats["or_table"]], smooth=False)

    dr_bm = bmesh.new()
    bmesh.ops.create_cube(dr_bm, size=1.0, matrix=Matrix.Translation((cx, cy, z_floor - 0.015)) @ Matrix.Diagonal((sx * 0.92, sy * 0.88, 0.025, 1.0)))
    create_obj_from_bm("OR_Sterile_Sheet", dr_bm, [mats["drape"]], smooth=False)


def build_kwire_obj(name: str, mats: dict, radius_scale: float = 1.0) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, segments=14,
        radius1=0.011 * radius_scale, radius2=0.010 * radius_scale, depth=0.88,
        matrix=Matrix.Translation((0.0, 0.0, 0.44)),
    )
    bmesh.ops.create_cone(
        bm, cap_ends=True, segments=14,
        radius1=0.010 * radius_scale, radius2=0.001 * radius_scale, depth=0.065,
        matrix=Matrix.Translation((0.0, 0.0, 0.91)),
    )
    return create_obj_from_bm(name, bm, [mats["steel"]])


def build_retractor_blade(name: str, sign_y: float, mats: dict, width: float = 0.24, depth: float = 0.20) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0.0, sign_y * 0.46, 0.16)) @ Matrix.Diagonal((0.16, 0.82, 0.026, 1.0)))
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0.0, sign_y * 0.06, 0.06)) @ Matrix.Diagonal((width, 0.036, depth, 1.0)))
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0.0, sign_y * 0.02, -0.04)) @ Matrix.Diagonal((width, 0.09, 0.024, 1.0)))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.005, segments=2, affect="EDGES")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return create_obj_from_bm(name, bm, [mats["steel"]])


def build_fenestrated_drape(
    name: str,
    center: tuple[float, float, float],
    hx: float,
    hy: float,
    z_top: float,
    mats: dict,
    outer: float = 4.6,
    corner_r: float = 0.20,
) -> bpy.types.Object:
    """Build a continuous sterile woven drape with a smooth rounded-rectangle fenestration sealed onto prepped skin."""
    cx, cy, _ = center
    cr = min(corner_r, hx * 0.45, hy * 0.45)
    ix = hx - cr
    iy = hy - cr

    # Uniform angular sampling on rounded-rectangle perimeter
    pts2d: list[tuple[float, float]] = []
    n_ang = 72
    for k in range(n_ang):
        th = (2.0 * math.pi * k) / n_ang
        dx, dy = math.cos(th), math.sin(th)
        # Ray intersection with axis box |x|<=hx or |y|<=hy -> smooth Minkowski p=4 oval-rect keeps corner silky smooth
        p = 6.0
        denom = (abs(dx / hx) ** p + abs(dy / hy) ** p) ** (1.0 / p)
        pts2d.append((dx / max(1e-6, denom), dy / max(1e-6, denom)))

    bm = bmesh.new()
    # 5 concentric rings: underside -> inner seal lip -> inner crest -> outer shoulder -> far skirt
    ring_specs = [
        (1.00, z_top - 0.030, False),
        (1.00, z_top - 0.006, True),
        (1.045, z_top + 0.016, False),
        (1.48, z_top + 0.012, False),
        (0.0, z_top - 0.08, False),  # 0.0 triggers square outer projection to +/- outer
    ]
    rings = []
    for r_scale, z_val, _ in ring_specs:
        ring_v = []
        for px, py in pts2d:
            if r_scale > 0.0:
                wx = cx + px * r_scale
                wy = cy + py * r_scale
            else:
                m_box = max(abs(px), abs(py))
                wx = cx + (px / max(1e-5, m_box)) * outer
                wy = cy + (py / max(1e-5, m_box)) * outer
            ring_v.append(bm.verts.new((wx, wy, z_val)))
        rings.append(ring_v)

    for ri in range(len(rings) - 1):
        mat_idx = 1 if ri == 0 else 0  # adhesive seal cuff at innermost chamfer
        for k in range(n_ang):
            nk = (k + 1) % n_ang
            f = bm.faces.new((rings[ri][k], rings[ri][nk], rings[ri + 1][nk], rings[ri + 1][k]))
            f.material_index = mat_idx

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return create_obj_from_bm(name, bm, [mats["drape"], mats["drape_seal"]], smooth=True)


def build_continuous_incision_sheet(
    name: str,
    center: Vector,
    outer_x: float,
    outer_y: float,
    inc_hx: float,
    z_base: float,
    thick: float,
    open_shift_y: float,
    mat_top: bpy.types.Material,
    mat_edge: bpy.types.Material | None = None,
    y_inc_fn: Callable[[float], float] | None = None,
    n_x: int = 44,
    n_y: int = 18,
) -> bpy.types.Object:
    """Continuous multi-layer tissue sheet sealed completely under the drape border.

    Basis (open_k=0.0): completely closed intact surface across the entire operative field (0.000 gap).
    Open  (open_k=1.0): retracts strictly along y_inc_fn(x) inside |x|<=inc_hx while perimeter stays pinned under drape.
    """
    if y_inc_fn is None:
        y_inc_fn = lambda sx: 0.0
    if mat_edge is None:
        mat_edge = mat_top

    bm = bmesh.new()
    v_meta: list[tuple[int, float, float, bool]] = []

    def pt_fn(side: int, u: float, v: float, is_top: bool, open_k: float) -> Vector:
        sx = (u * 2.0 - 1.0) * outer_x
        yc = y_inc_fn(sx)
        span_y = max(0.25, outer_y - side * yc)
        if abs(sx) < inc_hx:
            phase = clamp01((sx + inc_hx) / (2.0 * inc_hx))
            env_x = math.sin(phase * math.pi) ** 1.35
        else:
            env_x = 0.0
        env_y = (1.0 - v) ** 1.65  # strictly 0 at v=1 so perimeter stays 100% locked under the drape!
        y_open = open_k * open_shift_y * env_x * env_y
        y_off = yc + side * (v * span_y + y_open)
        # Subtle gentle anatomical body crown at midline tapering flat under drape border (NEVER dipping below drape!)
        z_crown = 0.012 * (1.0 - 0.65 * v * v) * (1.0 - 0.35 * (abs(sx) / outer_x) ** 2)
        z_lip = (open_k * 0.026 * env_x * ((1.0 - v) ** 2.2)) if is_top else 0.0
        zz = z_base + z_crown + (thick * 0.5 if is_top else -thick * 0.5) + z_lip
        return Vector((center.x + sx, center.y + y_off, zz))

    use_two_mats = mat_edge != mat_top
    for side in (-1, 1):
        top_g = [[None] * (n_y + 1) for _ in range(n_x + 1)]
        bot_g = [[None] * (n_y + 1) for _ in range(n_x + 1)]
        wall_t = []
        wall_b = []
        for ix in range(n_x + 1):
            u = ix / n_x
            for iy in range(n_y + 1):
                v = iy / n_y
                vt = bm.verts.new(pt_fn(side, u, v, True, 0.0))
                vb = bm.verts.new(pt_fn(side, u, v, False, 0.0))
                v_meta.append((side, u, v, True, False))
                v_meta.append((side, u, v, False, False))
                top_g[ix][iy] = vt
                bot_g[ix][iy] = vb
            # Separate vertices for the inner cut wall (v=0) so top surface normals stay pure +Z across closed seam!
            wt = bm.verts.new(pt_fn(side, u, 0.0, True, 0.0) + Vector((0.0, side * 0.0004, -0.002)))
            wb = bm.verts.new(pt_fn(side, u, 0.0, False, 0.0) + Vector((0.0, side * 0.0004, 0.0)))
            v_meta.append((side, u, 0.0, True, True))
            v_meta.append((side, u, 0.0, False, True))
            wall_t.append(wt)
            wall_b.append(wb)
        for ix in range(n_x):
            for iy in range(n_y):
                a, b, c, d = top_g[ix][iy], top_g[ix + 1][iy], top_g[ix + 1][iy + 1], top_g[ix][iy + 1]
                ia, ib, ic, id_ = bot_g[ix][iy], bot_g[ix + 1][iy], bot_g[ix + 1][iy + 1], bot_g[ix][iy + 1]
                if side > 0:
                    ft = bm.faces.new((a, b, c, d))
                    fb = bm.faces.new((ia, id_, ic, ib))
                else:
                    ft = bm.faces.new((a, d, c, b))
                    fb = bm.faces.new((ia, ib, ic, id_))
                ft.material_index = 0
                fb.material_index = 0
        for ix in range(n_x):
            t0, t1 = wall_t[ix], wall_t[ix + 1]
            b0, b1 = wall_b[ix], wall_b[ix + 1]
            fe = bm.faces.new((t0, b0, b1, t1) if side > 0 else (t0, t1, b1, b0))
            fe.material_index = 1 if use_two_mats else 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = create_obj_from_bm(name, bm, [mat_top, mat_edge] if use_two_mats else [mat_top], smooth=True)
    obj.shape_key_add(name="Basis", from_mix=False)
    sk = obj.shape_key_add(name="Open", from_mix=False)
    for vi, meta in enumerate(v_meta):
        side, u, v, is_top, _is_wall = meta
        sk.data[vi].co = pt_fn(side, u, v, is_top, 1.0)
    return obj


def build_unbroken_preincision_skin(
    name: str,
    center: Vector,
    outer_x: float,
    outer_y: float,
    z_base: float,
    thick: float,
    mat: bpy.types.Material,
    end_auth: int = 3,
) -> bpy.types.Object:
    """Single seamless intact skin dome shown at Frame 1 before scalpel contact (eliminates closed-seam shading)."""
    bm = bmesh.new()
    nx, ny = 24, 16
    top_g = [[None] * (ny + 1) for _ in range(nx + 1)]
    for ix in range(nx + 1):
        sx = ((ix / nx) * 2.0 - 1.0) * outer_x
        for iy in range(ny + 1):
            v = ((iy / ny) * 2.0 - 1.0)
            sy = v * outer_y
            z_crown = 0.012 * (1.0 - 0.65 * v * v) * (1.0 - 0.35 * (abs(sx) / outer_x) ** 2)
            top_g[ix][iy] = bm.verts.new((center.x + sx, center.y + sy, z_base + z_crown + thick * 0.5 + 0.0005))
    for ix in range(nx):
        for iy in range(ny):
            bm.faces.new((top_g[ix][iy], top_g[ix + 1][iy], top_g[ix + 1][iy + 1], top_g[ix][iy + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = create_obj_from_bm(name, bm, [mat], smooth=True)
    key_xform(obj, 1, scale=(1.0, 1.0, 1.0))
    key_xform(obj, max(2, end_auth - 1), scale=(1.0, 1.0, 1.0))
    key_xform(obj, end_auth, scale=(0.001, 0.001, 0.001))
    key_xform(obj, TIMELINE_AUTH, scale=(0.001, 0.001, 0.001))
    return obj


def build_scalpel_obj(name: str, mats: dict) -> bpy.types.Object:
    """Surgical #15 scalpel with tip at local origin (0,0,0) and handle angled upward along -X/+Z."""
    bm = bmesh.new()
    # Flat handle extending toward (-0.55, 0, +0.42)
    rot_m = Matrix.Rotation(math.radians(-38.0), 4, "Y")
    bmesh.ops.create_cube(
        bm, size=1.0,
        matrix=rot_m @ Matrix.Translation((0.0, 0.0, 0.34)) @ Matrix.Diagonal((0.052, 0.016, 0.56, 1.0)),
    )
    bmesh.ops.create_cone(
        bm, cap_ends=True, segments=6, radius1=0.002, radius2=0.024, depth=0.14,
        matrix=rot_m @ Matrix.Translation((0.0, 0.0, 0.07)) @ Matrix.Diagonal((1.4, 0.25, 1.0, 1.0)),
    )
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return create_obj_from_bm(name, bm, [mats["steel"]])


def build_incision_scar_line(
    name: str,
    center: Vector,
    y_inc_fn: Callable[[float], float],
    inc_hx: float,
    z_surf: float,
    mats: dict,
) -> bpy.types.Object:
    """Fine crimson dermal incision line visible as scalpel scores skin and again as closed seam under sutures."""
    bm = bmesh.new()
    n_seg = 28
    prev_t = prev_b = None
    for i in range(n_seg + 1):
        u = i / n_seg
        sx = (u * 2.0 - 1.0) * (inc_hx * 0.92)
        yc = y_inc_fn(sx)
        taper = math.sin(u * math.pi) ** 0.5
        hw = 0.006 * taper
        v1 = bm.verts.new((center.x + sx, center.y + yc - hw, z_surf))
        v2 = bm.verts.new((center.x + sx, center.y + yc + hw, z_surf))
        if prev_t is not None:
            bm.faces.new((prev_t, v1, v2, prev_b))
        prev_t, prev_b = v1, v2
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return create_obj_from_bm(name, bm, [mats["dermis_edge"]], smooth=True)


def build_closure_stitches(
    prefix: str,
    center: Vector,
    y_inc_fn: Callable[[float], float],
    inc_hx: float,
    z_surf: float,
    mats: dict,
    style: str = "suture",
    count: int = 9,
    start_auth: int = 126,
    end_auth: int = 141,
) -> list[bpy.types.Object]:
    """Sequential interrupted nylon sutures or metallic skin staples closing the skin incision in Stage 5."""
    created: list[bpy.types.Object] = []
    span = inc_hx * 0.84
    mat = mats["staple_steel"] if style == "staple" else mats["suture_nylon"]

    for i in range(count):
        u = i / max(1, count - 1)
        sx = -span + 2.0 * span * u
        yc = y_inc_fn(sx)
        bm = bmesh.new()
        if style == "staple":
            # Metallic U-bar across seam + side legs entering skin
            hw = 0.030
            bmesh.ops.create_cube(
                bm, size=1.0,
                matrix=Matrix.Translation((0.0, 0.0, 0.011)) @ Matrix.Diagonal((0.010, hw * 2.0, 0.009, 1.0)),
            )
            for sgn in (-1, 1):
                bmesh.ops.create_cube(
                    bm, size=1.0,
                    matrix=Matrix.Translation((0.0, sgn * hw, 0.002)) @ Matrix.Diagonal((0.010, 0.009, 0.018, 1.0)),
                )
        else:
            # Fine arched dark-blue interrupted suture loop + small central knot bead
            hw = 0.042
            for sgn in (-1, 1):
                rot_a = sgn * 0.28
                bmesh.ops.create_cone(
                    bm, cap_ends=True, segments=8, radius1=0.0045, radius2=0.0045, depth=hw * 1.15,
                    matrix=Matrix.Translation((0.0, sgn * hw * 0.48, 0.007)) @ Matrix.Rotation(math.pi * 0.5 - rot_a, 4, "X"),
                )
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.0075, matrix=Matrix.Translation((0.0, 0.0, 0.014)))

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        st_obj = create_obj_from_bm(f"{prefix}_{i + 1:02d}", bm, [mat], smooth=True)
        loc = (center.x + sx, center.y + yc, z_surf)
        # Tangent orientation along incision curve
        dy = y_inc_fn(sx + 0.02) - y_inc_fn(sx - 0.02)
        ang_z = math.atan2(dy, 0.04)
        rot = (0.0, 0.0, ang_z)

        t_appear = start_auth + round((end_auth - start_auth) * u)
        key_xform(st_obj, 1, loc=loc, rot=rot, scale=(0.001, 0.001, 0.001))
        key_xform(st_obj, max(2, t_appear - 2), loc=loc, rot=rot, scale=(0.001, 0.001, 0.001))
        key_xform(st_obj, min(TIMELINE_AUTH - 1, t_appear + 2), loc=loc, rot=rot, scale=(1.0, 1.0, 1.0))
        key_xform(st_obj, TIMELINE_AUTH, loc=loc, rot=rot, scale=(1.0, 1.0, 1.0))
        created.append(st_obj)
    return created


# ──────────────────────────────────────────────────────────────────────
# Case 1A: Pediatric Supracondylar Humeral Fracture — Supine Armboard Flexed CRPP
# ──────────────────────────────────────────────────────────────────────
def build_case_supracondylar(mats: dict) -> tuple[Path, Path, list[dict]]:
    clear_scene()
    mats = build_cinema_materials()
    data, pos, idx, sc, by_id = load_scene_bundle("o3d-upper-limb")

    hum = by_id["humerus"]
    v0, nv, _, _ = hum["r"]
    pts = [(pos[3 * (v0 + k)] * sc[0], pos[3 * (v0 + k) + 1] * sc[1], pos[3 * (v0 + k) + 2] * sc[2]) for k in range(nv)]
    sl = [p for p in pts if -50.0 <= p[1] <= -16.0]
    cx = sum(p[0] for p in sl) / len(sl)
    cy = sum(p[1] for p in sl) / len(sl)
    cz = sum(p[2] for p in sl) / len(sl)

    def to_supine(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, (x - cx) * SCALE, (z - cz) * SCALE))

    def keep_elbow(x: float, y: float, z: float) -> bool:
        return -165.0 <= (y - cy) <= 170.0

    hum_objs = []
    for oname, keep_prox in (("Humerus_Prox", True), ("Humerus_Dist", False)):
        bm = extract_bmesh_xform(hum, pos, idx, sc, to_supine, keep_elbow)
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        res = bmesh.ops.bisect_plane(
            bm, geom=geom, plane_co=(-0.16, 0.0, 0.0), plane_no=(-0.99, 0.04, 0.10),
            clear_inner=not keep_prox, clear_outer=keep_prox,
        )
        cuts = [g for g in res.get("geom_cut", []) if isinstance(g, bmesh.types.BMEdge)]
        if cuts:
            try:
                filled = bmesh.ops.triangle_fill(bm, edges=cuts, use_beauty=True)
                for f in filled.get("faces", []):
                    f.material_index = 1
            except Exception:
                pass
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        hum_objs.append(create_obj_from_bm(oname, bm, [mats["bone"], mats["marrow"]]))

    hum_prox, hum_dist = hum_objs

    dist_pivot = bpy.data.objects.new("Distal_Hum_Pivot", None)
    dist_pivot.location = (0.0, 0.0, 0.0)
    bpy.context.collection.objects.link(dist_pivot)
    hum_dist.parent = dist_pivot

    flex_pivot = bpy.data.objects.new("Elbow_Flex_Pivot", None)
    flex_pivot.location = (0.20, 0.0, -0.02)
    bpy.context.collection.objects.link(flex_pivot)
    flex_pivot.parent = dist_pivot

    def to_flex_local(x: float, y: float, z: float) -> Vector:
        return to_supine(x, y, z) - flex_pivot.location

    def keep_forearm(x: float, y: float, z: float) -> bool:
        return -155.0 <= (y - cy) <= 10.0

    def keep_arm_prox(x: float, y: float, z: float) -> bool:
        return -12.0 <= (y - cy) <= 170.0

    forearm_objs = {}
    for pid, oname, mat, clip_fn in (
        ("radius", "Radius", mats["bone"], keep_elbow),
        ("ulna", "Ulna", mats["bone"], keep_elbow),
        ("common-tendon-of-biceps-brachii", "Biceps_Tendon", mats["fascia"], keep_forearm),
        ("radial-artery", "Radial_Artery", mats["artery"], keep_forearm),
        ("ulnar-artery", "Ulnar_Artery", mats["artery"], keep_forearm),
    ):
        bm = extract_bmesh_xform(by_id[pid], pos, idx, sc, to_flex_local, clip_fn)
        if len(bm.faces):
            o = create_obj_from_bm(oname, bm, [mat])
            o.parent = flex_pivot
            forearm_objs[pid] = o
        else:
            bm.free()

    arm_objs = {}
    for pid, oname, mat, clip_fn in (
        ("brachialis-muscle", "Brachialis_Muscle", mats["muscle_a"], keep_elbow),
        ("long-head-of-biceps-brachii", "Biceps_Long", mats["muscle_ghost"], keep_elbow),
        ("short-head-of-biceps-brachii", "Biceps_Short", mats["muscle_ghost"], keep_elbow),
        ("medial-head-of-triceps-brachii", "Triceps_Medial", mats["muscle_c"], keep_elbow),
        ("lateral-head-of-triceps-brachii", "Triceps_Lateral", mats["muscle_b"], keep_elbow),
        ("brachial-artery", "Brachial_Artery", mats["artery"], keep_arm_prox),
        ("median-nerve", "Median_Nerve", mats["nerve"], keep_arm_prox),
        ("radial-nerve", "Radial_Nerve", mats["nerve"], keep_arm_prox),
        ("ulnar-nerve", "Ulnar_Nerve", mats["nerve_risk"], keep_arm_prox),
        ("arm-superficial-vein-basilic-vein", "Basilic_Vein", mats["vein"], keep_arm_prox),
        ("arm-superficial-vein-cephalic-vein", "Cephalic_Vein", mats["vein"], keep_arm_prox),
    ):
        if pid not in by_id:
            continue
        bm = extract_bmesh_xform(by_id[pid], pos, idx, sc, to_supine, clip_fn)
        if len(bm.faces):
            o = create_obj_from_bm(oname, bm, [mat])
            arm_objs[pid] = o
        else:
            bm.free()

    if "brachialis-muscle" in arm_objs:
        part_vertices_around_window(
            arm_objs["brachialis-muscle"],
            center=Vector((-0.14, -0.18, 0.14)),
            part_dir=Vector((0.0, 0.25, 1.0)),
            radius=0.38,
            max_shift=0.14,
        )

    cuff_bm = bmesh.new()
    bmesh.ops.create_cone(
        cuff_bm, cap_ends=True, segments=32, radius1=0.52, radius2=0.56, depth=0.38,
        matrix=Matrix.Translation((-1.62, -0.02, 0.04)) @ Matrix.Rotation(math.pi * 0.5, 4, "Y"),
    )
    create_obj_from_bm("Proximal_Drape_Cuff", cuff_bm, [mats["drape"]])

    build_or_backdrop((-0.1, 0.0, 0.0), z_floor=-0.56, size_xy=(5.6, 3.6), mats=mats)

    hem_bm = bmesh.new()
    bmesh.ops.create_icosphere(hem_bm, subdivisions=2, radius=0.09)
    hem = create_obj_from_bm("Fracture_Hematoma", hem_bm, [mats["hematoma"]])
    hem.location = (-0.12, -0.04, -0.02)

    # Timeline (auth 1..144 -> 90 frames, poster @ 106):
    # Stage 1 (1..32): Gartland III extension displacement (24 deg)
    # Stage 2 (32..62): Manual closed reduction + 104 deg hyperflexion locking distal fragment
    # Stage 3 (62..100): Twin divergent lateral K-wires advance across columns
    # Stage 4 (100..118): Gentle extension to 70 deg verifying stability
    # Stage 5 (114..144): Jurgan pin protector caps + translucent posterior long-arm splint!
    key_xform(dist_pivot, 1, loc=(-0.09, 0.02, -0.14), rot=(0.06, -0.34, 0.05))
    key_xform(dist_pivot, 32, loc=(-0.09, 0.02, -0.14), rot=(0.06, -0.34, 0.05))
    key_xform(dist_pivot, 58, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))
    key_xform(dist_pivot, 144, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))

    key_xform(hem, 1, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 32, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 60, scale=(0.35, 0.35, 0.35))
    key_xform(hem, 144, scale=(0.35, 0.35, 0.35))

    key_xform(flex_pivot, 1, rot=(0.0, -math.radians(24), 0.0))
    key_xform(flex_pivot, 30, rot=(0.0, -math.radians(28), 0.0))
    key_xform(flex_pivot, 62, rot=(0.0, -math.radians(104), 0.0))
    key_xform(flex_pivot, 100, rot=(0.0, -math.radians(104), 0.0))
    key_xform(flex_pivot, 120, rot=(0.0, -math.radians(70), 0.0))
    key_xform(flex_pivot, 144, rot=(0.0, -math.radians(70), 0.0))

    kw_specs = [
        ("KWire_Lat_Proximal", Vector((-0.68, 0.72, 0.12)).normalized(), Vector((0.02, -0.25, -0.02))),
        ("KWire_Lat_Distal", Vector((-0.44, 0.88, -0.14)).normalized(), Vector((0.09, -0.23, 0.07))),
    ]
    for idx_k, (kname, kdir, entry_pt) in enumerate(kw_specs):
        kw = build_kwire_obj(kname, mats)
        kw.parent = dist_pivot
        krot = Vector((0.0, 0.0, 1.0)).rotation_difference(kdir).to_euler()
        staged = entry_pt - kdir * 0.92
        engaged = entry_pt - kdir * 0.24
        key_xform(kw, 1, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 62, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 68, loc=tuple(staged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 98, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 144, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))

        # Jurgan Pin Protector Ball clipped onto external end of each K-wire in Stage 5!
        cap_bm = bmesh.new()
        bmesh.ops.create_uvsphere(cap_bm, u_segments=16, v_segments=12, radius=0.040)
        cap = create_obj_from_bm(f"Pin_Cap_{idx_k + 1}", cap_bm, [mats["vloop_blue"]])
        cap.parent = dist_pivot
        cap_loc = tuple(engaged)
        key_xform(cap, 1, loc=cap_loc, scale=(0.001, 0.001, 0.001))
        key_xform(cap, 114, loc=cap_loc, scale=(0.001, 0.001, 0.001))
        key_xform(cap, 124, loc=cap_loc, scale=(1.0, 1.0, 1.0))
        key_xform(cap, 144, loc=cap_loc, scale=(1.0, 1.0, 1.0))

    # Smooth continuous molded fiberglass U-trough posterior long-arm splint (zero cube stair-steps!)
    sp_bm = bmesh.new()
    n_arc = 28
    n_prof = 11
    ang_elbow = math.radians(70.0)
    elbow_r = 0.24
    spl_center = Vector((0.18, 0.0, -0.32 + elbow_r))

    def _spl_frame(u: float) -> tuple[Vector, Vector]:
        if u < 0.42:
            s = u / 0.42
            p = Vector((-1.10 * (1.0 - s) + 0.14 * s, 0.0, -0.32))
            t = Vector((1.0, 0.0, 0.0))
        elif u < 0.58:
            s = (u - 0.42) / 0.16
            a = -math.pi * 0.5 + s * ang_elbow
            p = spl_center + Vector((math.cos(a) * elbow_r, 0.0, math.sin(a) * elbow_r))
            t = Vector((-math.sin(a), 0.0, math.cos(a))).normalized()
        else:
            s = (u - 0.58) / 0.42
            a_end = -math.pi * 0.5 + ang_elbow
            p0 = spl_center + Vector((math.cos(a_end) * elbow_r, 0.0, math.sin(a_end) * elbow_r))
            t = Vector((math.cos(ang_elbow), 0.0, math.sin(ang_elbow))).normalized()
            p = p0 + t * (s * 1.05)
        n_up = Vector((-t.z, 0.0, t.x)).normalized()
        return p, n_up

    outer_grid, inner_grid = [], []
    thick_spl = 0.042
    for ia in range(n_arc + 1):
        u = ia / n_arc
        p_c, n_up = _spl_frame(u)
        o_row, i_row = [], []
        for ip in range(n_prof + 1):
            phi = ((ip / n_prof) * 2.0 - 1.0) * (math.pi * 0.42)
            # Shallow concave posterior cradle wrapping +/- Y edges gently upward (+n_up)
            off_y = math.sin(phi) * 0.30
            off_up = (1.0 - math.cos(phi)) * 0.16
            in_p = p_c + Vector((0.0, off_y, 0.0)) + n_up * off_up
            out_p = in_p - Vector((0.0, math.sin(phi) * 0.012, 0.0)) - n_up * thick_spl
            i_row.append(sp_bm.verts.new(in_p))
            o_row.append(sp_bm.verts.new(out_p))
        inner_grid.append(i_row)
        outer_grid.append(o_row)

    for ia in range(n_arc):
        for ip in range(n_prof):
            sp_bm.faces.new((inner_grid[ia][ip], inner_grid[ia + 1][ip], inner_grid[ia + 1][ip + 1], inner_grid[ia][ip + 1]))
            sp_bm.faces.new((outer_grid[ia][ip], outer_grid[ia][ip + 1], outer_grid[ia + 1][ip + 1], outer_grid[ia + 1][ip]))
        sp_bm.faces.new((inner_grid[ia][0], outer_grid[ia][0], outer_grid[ia + 1][0], inner_grid[ia + 1][0]))
        sp_bm.faces.new((inner_grid[ia][n_prof], inner_grid[ia + 1][n_prof], outer_grid[ia + 1][n_prof], outer_grid[ia][n_prof]))
    for ip in range(n_prof):
        sp_bm.faces.new((inner_grid[0][ip], inner_grid[0][ip + 1], outer_grid[0][ip + 1], outer_grid[0][ip]))
        sp_bm.faces.new((inner_grid[n_arc][ip], outer_grid[n_arc][ip], outer_grid[n_arc][ip + 1], inner_grid[n_arc][ip + 1]))
    bmesh.ops.recalc_face_normals(sp_bm, faces=sp_bm.faces)
    splint = create_obj_from_bm("Posterior_Elbow_Splint", sp_bm, [mats["splint_wrap"]], smooth=True)
    key_xform(splint, 1, loc=(0.0, 0.0, -0.80), scale=(0.001, 0.001, 0.001))
    key_xform(splint, 120, loc=(0.0, 0.0, -0.18), scale=(0.001, 0.001, 0.001))
    key_xform(splint, 134, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(splint, 144, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))

    cam, _ = setup_or_studio(bpy.context.scene, (-0.14, -0.02, 0.56))
    cam.data.lens = 35.0
    key_xform(cam, 1, loc=(-0.48, -4.15, 1.48))
    key_xform(cam, 62, loc=(-0.42, -4.02, 1.44))
    key_xform(cam, 144, loc=(-0.45, -4.08, 1.40))

    track_specs = [
        {"id": "brachialis", "en": "Brachialis muscle", "ko": "위팔근", "cls": "muscle", "part": "brachialis-muscle", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Brachialis_Muscle"], "hint_pt": Vector((-0.55, -0.08, 0.16)),
         "pt_fn": lambda f: Vector((-0.55, -0.08, 0.16))},
        {"id": "biceps", "en": "Biceps brachii & tendon", "ko": "위팔두갈래근 · 힘줄", "cls": "muscle", "part": "common-tendon-of-biceps-brachii", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Biceps_Long", "Biceps_Short", "Biceps_Tendon"], "hint_pt": Vector((-0.42, 0.08, 0.40)),
         "pt_fn": lambda f: Vector((-0.42, 0.08, 0.40))},
        {"id": "brachial_a", "en": "Brachial artery", "ko": "위팔동맥", "cls": "artery", "part": "brachial-artery", "risk": True, "appear": [0.0, 1.0],
         "obj_names": ["Brachial_Artery", "Radial_Artery", "Ulnar_Artery"], "hint_pt": Vector((-0.24, 0.18, 0.14)),
         "pt_fn": lambda f: Vector((-0.24, 0.18, 0.14))},
        {"id": "median_n", "en": "Median nerve", "ko": "정중신경", "cls": "nerve", "part": "median-nerve", "risk": True, "appear": [0.0, 1.0],
         "obj_names": ["Median_Nerve"], "hint_pt": Vector((-0.18, 0.16, 0.24)),
         "pt_fn": lambda f: Vector((-0.18, 0.16, 0.24))},
        {"id": "radial_n", "en": "Radial nerve", "ko": "노신경", "cls": "nerve", "part": "radial-nerve", "risk": True, "appear": [0.0, 1.0],
         "obj_names": ["Radial_Nerve"], "hint_pt": Vector((-0.34, -0.22, -0.02)),
         "pt_fn": lambda f: Vector((-0.34, -0.22, -0.02))},
        {"id": "ulnar_n", "en": "Ulnar nerve (Avoid medial!)", "ko": "자신경", "cls": "nerve", "part": "ulnar-nerve", "risk": True, "appear": [0.38, 1.0],
         "obj_names": ["Ulnar_Nerve"], "hint_pt": Vector((-0.12, 0.34, -0.14)),
         "pt_fn": lambda f: Vector((-0.12, 0.34, -0.14))},
        {"id": "humerus_fx", "en": "Supracondylar humerus fracture", "ko": "과상부 골절 · 정복 고정", "cls": "bone", "part": "humerus", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Humerus_Dist", "Humerus_Prox"], "hint_pt": Vector((0.02, -0.22, -0.02)), "hint_w": 6.5,
         "pt_fn": lambda f: dist_pivot.matrix_world @ Vector((0.08, -0.16, 0.02))},
    ]
    return OUT_DIR / "supracondylar-crpp.mp4", OUT_DIR / "supracondylar-crpp-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Case 1B: Pediatric Supracondylar Fracture — Anterior Henry Layered ORIF View
# ──────────────────────────────────────────────────────────────────────
def build_case_supracondylar_open(mats: dict) -> tuple[Path, Path, list[dict]]:
    clear_scene()
    mats = build_cinema_materials()
    data, pos, idx, sc, by_id = load_scene_bundle("o3d-upper-limb")

    hum = by_id["humerus"]
    v0, nv, _, _ = hum["r"]
    pts = [(pos[3 * (v0 + k)] * sc[0], pos[3 * (v0 + k) + 1] * sc[1], pos[3 * (v0 + k) + 2] * sc[2]) for k in range(nv)]
    sl = [p for p in pts if -50.0 <= p[1] <= -16.0]
    cx = sum(p[0] for p in sl) / len(sl)
    cy = sum(p[1] for p in sl) / len(sl)
    cz = sum(p[2] for p in sl) / len(sl)

    def to_supine(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, (x - cx) * SCALE, (z - cz) * SCALE))

    def keep_elbow(x: float, y: float, z: float) -> bool:
        return -155.0 <= (y - cy) <= 165.0

    def keep_wide(x: float, y: float, z: float) -> bool:
        return -245.0 <= (y - cy) <= 245.0

    field_c = Vector((-0.14, 0.0, 0.0))
    drape_hx, drape_hy = 0.88, 0.56
    inc_hx = 0.66
    y_inc = lambda sx: 0.042 * math.sin(math.pi * sx / inc_hx) if abs(sx) < inc_hx else 0.0

    # Humerus split above olecranon fossa with marrow cap
    hum_objs = []
    for oname, keep_prox in (("Humerus_Open_Prox", True), ("Humerus_Open_Dist", False)):
        bm = extract_bmesh_xform(hum, pos, idx, sc, to_supine, keep_elbow)
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        res = bmesh.ops.bisect_plane(
            bm, geom=geom, plane_co=(-0.16, 0.0, 0.0), plane_no=(-0.99, 0.04, 0.10),
            clear_inner=not keep_prox, clear_outer=keep_prox,
        )
        cuts = [g for g in res.get("geom_cut", []) if isinstance(g, bmesh.types.BMEdge)]
        if cuts:
            try:
                filled = bmesh.ops.triangle_fill(bm, edges=cuts, use_beauty=True)
                for f in filled.get("faces", []):
                    f.material_index = 1
            except Exception:
                pass
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        hum_objs.append(create_obj_from_bm(oname, bm, [mats["bone"], mats["marrow"]]))

    hum_prox, hum_dist = hum_objs
    dist_pivot = bpy.data.objects.new("Open_Dist_Pivot", None)
    dist_pivot.location = (0.0, 0.0, 0.0)
    bpy.context.collection.objects.link(dist_pivot)
    hum_dist.parent = dist_pivot

    flex_pivot = bpy.data.objects.new("Open_Flex_Pivot", None)
    flex_pivot.location = (0.20, 0.0, -0.02)
    bpy.context.collection.objects.link(flex_pivot)
    flex_pivot.parent = dist_pivot

    def to_flex_local(x: float, y: float, z: float) -> Vector:
        return to_supine(x, y, z) - flex_pivot.location

    def keep_arm_elbow(x: float, y: float, z: float) -> bool:
        return -52.0 <= (y - cy) <= 165.0

    flex_children = []
    for pid, oname, mat, clip_fn in (
        ("radius", "Open_Radius", mats["bone"], keep_arm_elbow),
        ("ulna", "Open_Ulna", mats["bone"], keep_arm_elbow),
        ("common-tendon-of-biceps-brachii", "Open_Biceps_Tendon", mats["fascia"], keep_wide),
    ):
        if pid not in by_id:
            continue
        bm = extract_bmesh_xform(by_id[pid], pos, idx, sc, to_flex_local, clip_fn)
        if len(bm.faces):
            o = create_obj_from_bm(oname, bm, [mat])
            tuck_all_below([o], field_c.x - 0.20, 0.0, drape_hx, drape_hy, 0.39, 0.44)
            o.parent = flex_pivot
            flex_children.append(o)
            if pid == "common-tendon-of-biceps-brachii":
                add_open_shapekey(
                    o,
                    lambda co: Vector((0.0, max(0.0, 0.34 - co.y) * smoothstep(0.90, 0.12, abs(co.x)), -0.03)),
                )
                key_shape(o, [(1, 0.0), (22, 0.0), (48, 1.0), (112, 1.0), (126, 0.0), (144, 0.0)])
        else:
            bm.free()

    arm_objs = {}
    if "brachialis-muscle" in by_id:
        for bname, keep_med in (("Open_Brachialis_Med", True), ("Open_Brachialis_Lat", False)):
            bm = extract_bmesh_xform(by_id["brachialis-muscle"], pos, idx, sc, to_supine, keep_wide)
            geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
            bmesh.ops.bisect_plane(
                bm, geom=geom, plane_co=(0.0, 0.0, 0.0), plane_no=(0.0, 1.0, 0.0),
                clear_inner=not keep_med, clear_outer=keep_med,
            )
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            if len(bm.faces):
                o = create_obj_from_bm(bname, bm, [mats["muscle_a"]])
                arm_objs[bname] = o
            else:
                bm.free()

    arm_specs = (
        ("long-head-of-biceps-brachii", "Open_Biceps_Long", mats["muscle_b"], keep_wide),
        ("short-head-of-biceps-brachii", "Open_Biceps_Short", mats["muscle_b"], keep_wide),
        ("brachioradialis-muscle", "Open_Brachioradialis", mats["muscle_b"], keep_wide),
        ("humeral-head-of-pronator-teres", "Open_Pronator_Teres", mats["muscle_c"], keep_wide),
        ("medial-head-of-triceps-brachii", "Open_Triceps_Med", mats["muscle_c"], keep_wide),
        ("lateral-head-of-triceps-brachii", "Open_Triceps_Lat", mats["muscle_c"], keep_wide),
        ("brachial-artery", "Open_Brachial_Artery", mats["artery"], keep_wide),
        ("radial-artery", "Open_Radial_Artery", mats["artery"], keep_wide),
        ("ulnar-artery", "Open_Ulnar_Artery", mats["artery"], keep_wide),
        ("median-nerve", "Open_Median_Nerve", mats["nerve"], keep_wide),
        ("radial-nerve", "Open_Radial_Nerve", mats["nerve_risk"], keep_wide),
        ("ulnar-nerve", "Open_Ulnar_Nerve", mats["nerve_risk"], keep_wide),
        ("arm-superficial-vein-basilic-vein", "Open_Basilic_Vein", mats["vein"], keep_wide),
        ("arm-superficial-vein-cephalic-vein", "Open_Cephalic_Vein", mats["vein"], keep_wide),
    )
    for pid, oname, mat, clip_fn in arm_specs:
        if pid not in by_id:
            continue
        bm = extract_bmesh_xform(by_id[pid], pos, idx, sc, to_supine, clip_fn)
        if len(bm.faces):
            arm_objs[pid] = create_obj_from_bm(oname, bm, [mat])
        else:
            bm.free()

    for tpid in ("medial-head-of-triceps-brachii", "lateral-head-of-triceps-brachii"):
        if tpid in arm_objs:
            m = arm_objs[tpid].data
            for v in m.vertices:
                v.co.z = min(v.co.z, -0.11)
            m.update()

    # Keep ALL deep anatomical meshes well below fascia (0.47), skin (0.57), and drape (0.60)!
    tuck_all_below(list(arm_objs.values()) + [hum_prox, hum_dist], field_c.x, field_c.y, drape_hx, drape_hy, z_inner_max=0.40, z_outer_max=0.49)

    for bname, sgn in (("Open_Brachialis_Med", 1.0), ("Open_Brachialis_Lat", -1.0)):
        if bname in arm_objs:
            o = arm_objs[bname]
            add_open_shapekey(
                o,
                lambda co, s=sgn: Vector((
                    0.0,
                    s * 0.38 * smoothstep(0.92, 0.14, abs(co.x + 0.10)),
                    -0.08 * smoothstep(0.92, 0.14, abs(co.x + 0.10)),
                )),
            )
            key_shape(o, [(1, 0.0), (22, 0.0), (48, 1.0), (112, 1.0), (126, 0.0), (144, 0.0)])

    for mpid, shift_y, z_off in (
        ("long-head-of-biceps-brachii", 0.34, -0.05),
        ("short-head-of-biceps-brachii", 0.34, -0.05),
        ("humeral-head-of-pronator-teres", 0.28, -0.05),
        ("brachioradialis-muscle", -0.16, -0.03),
        ("radial-nerve", 0.08, 0.07),
        ("arm-superficial-vein-basilic-vein", 0.36, -0.02),
        ("arm-superficial-vein-cephalic-vein", -0.34, -0.02),
    ):
        if mpid in arm_objs:
            o = arm_objs[mpid]
            w_rad = 0.65 if mpid == "radial-nerve" else 0.95
            add_open_shapekey(
                o,
                lambda co, sy=shift_y, zo=z_off, wr=w_rad: Vector((
                    0.0,
                    sy * smoothstep(wr, 0.18, abs(co.x + 0.14)),
                    zo * smoothstep(wr, 0.18, abs(co.x + 0.14)),
                )),
            )
            key_shape(o, [(1, 0.0), (18, 0.0), (44, 1.0), (114, 1.0), (128, 0.0), (144, 0.0)])

    # Neurovascular bundle retracted gently medially via blue silicone vessel loop
    def _nv_shift(co: Vector) -> Vector:
        w = smoothstep(0.95, 0.22, abs(co.x - 0.02))
        return Vector((0.0, 0.16 * w, 0.04 * w))

    nv_samples = []
    for nvpid in ("brachial-artery", "radial-artery", "ulnar-artery", "median-nerve"):
        if nvpid in arm_objs:
            o = arm_objs[nvpid]
            if nvpid in ("brachial-artery", "median-nerve"):
                for v in o.data.vertices:
                    if -0.26 <= v.co.x <= 0.04:
                        nv_samples.append(v.co.copy())
            add_open_shapekey(o, _nv_shift)
            key_shape(o, [(1, 0.0), (34, 0.0), (54, 1.0), (110, 1.0), (122, 0.0), (144, 0.0)])

    nv_c = sum(nv_samples, Vector((0, 0, 0))) / max(1, len(nv_samples)) if nv_samples else Vector((-0.12, 0.08, 0.18))
    vl_curve = bpy.data.curves.new("VesselLoop_Curve", "CURVE")
    vl_curve.dimensions = "3D"
    vl_curve.bevel_depth = 0.015
    vl_curve.bevel_resolution = 4
    vl_curve.extrude = 0.007
    sp = vl_curve.splines.new("NURBS")
    pts_vl = [
        (nv_c.x - 0.02, nv_c.y + 0.42, 0.42, 1.0),
        (nv_c.x - 0.03, nv_c.y + 0.14, nv_c.z + 0.09, 1.0),
        (nv_c.x - 0.02, nv_c.y - 0.05, nv_c.z - 0.04, 1.0),
        (nv_c.x + 0.02, nv_c.y + 0.04, nv_c.z - 0.05, 1.0),
        (nv_c.x + 0.03, nv_c.y + 0.16, nv_c.z + 0.08, 1.0),
        (nv_c.x + 0.02, nv_c.y + 0.42, 0.42, 1.0),
    ]
    sp.points.add(len(pts_vl) - 1)
    for idx_p, pt in enumerate(pts_vl):
        sp.points[idx_p].co = pt
    sp.use_endpoint_u = True
    vloop = bpy.data.objects.new("Vessel_Loop_NV", vl_curve)
    vloop.data.materials.append(mats["vloop_blue"])
    bpy.context.collection.objects.link(vloop)
    vl_w = smoothstep(0.95, 0.22, abs(nv_c.x - 0.02))
    key_xform(vloop, 1, loc=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
    key_xform(vloop, 30, loc=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
    key_xform(vloop, 36, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(vloop, 54, loc=(0.0, 0.16 * vl_w, 0.04 * vl_w), scale=(1.0, 1.0, 1.0))
    key_xform(vloop, 108, loc=(0.0, 0.16 * vl_w, 0.04 * vl_w), scale=(1.0, 1.0, 1.0))
    key_xform(vloop, 118, loc=(0.0, 0.0, 0.35), scale=(0.001, 0.001, 0.001))
    key_xform(vloop, 144, loc=(0.0, 0.0, 0.35), scale=(0.001, 0.001, 0.001))

    hem_bm = bmesh.new()
    bmesh.ops.create_icosphere(hem_bm, subdivisions=2, radius=0.095)
    hem = create_obj_from_bm("Open_Fracture_Hematoma", hem_bm, [mats["hematoma"]])
    hem.location = (-0.16, -0.02, 0.02)
    key_xform(hem, 1, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 48, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 66, scale=(0.001, 0.001, 0.001))
    key_xform(hem, 144, scale=(0.001, 0.001, 0.001))

    build_unbroken_preincision_skin("Open_Skin_Intact_Pre", Vector((field_c.x, field_c.y, 0.0)), 1.42, 1.08, 0.57, 0.030, mats["skin"], end_auth=4)

    # Continuous drape-sealed layered Skin -> Subcutaneous Fat -> Deep Fascia (0.000 gap @ Frame 1!)
    skin_sheet = build_continuous_incision_sheet(
        "Open_Skin_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.42, outer_y=1.08, inc_hx=inc_hx, z_base=0.57, thick=0.030, open_shift_y=0.45,
        mat_top=mats["skin"], mat_edge=mats["dermis_edge"], y_inc_fn=y_inc,
    )
    fat_sheet = build_continuous_incision_sheet(
        "Open_Fat_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.40, outer_y=1.06, inc_hx=inc_hx * 0.96, z_base=0.52, thick=0.028, open_shift_y=0.42,
        mat_top=mats["fat"], y_inc_fn=y_inc,
    )
    fasc_sheet = build_continuous_incision_sheet(
        "Open_Fascia_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.38, outer_y=1.04, inc_hx=inc_hx * 0.92, z_base=0.47, thick=0.022, open_shift_y=0.39,
        mat_top=mats["fascia"], y_inc_fn=y_inc,
    )
    key_shape(skin_sheet, [(1, 0.0), (10, 0.02), (34, 1.0), (118, 1.0), (132, 0.015), (144, 0.015)])
    key_shape(fat_sheet, [(1, 0.0), (14, 0.01), (38, 0.98), (116, 0.98), (128, 0.0), (144, 0.0)])
    key_shape(fasc_sheet, [(1, 0.0), (18, 0.0), (42, 0.96), (112, 0.96), (124, 0.0), (144, 0.0)])

    # Scalpel scoring lazy-S cubital incision during Stage 1 (auth 2..16)
    scalpel = build_scalpel_obj("Open_Scalpel", mats)
    key_xform(scalpel, 1, loc=(field_c.x - inc_hx, y_inc(-inc_hx), 0.72), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, 3, loc=(field_c.x - inc_hx * 0.88, y_inc(-inc_hx * 0.88), 0.585), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 8, loc=(field_c.x, y_inc(0.0), 0.585), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 13, loc=(field_c.x + inc_hx * 0.88, y_inc(inc_hx * 0.88), 0.585), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 18, loc=(field_c.x + inc_hx, y_inc(inc_hx), 0.82), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, 144, loc=(field_c.x + inc_hx, y_inc(inc_hx), 0.82), scale=(0.001, 0.001, 0.001))

    scar = build_incision_scar_line("Open_Incision_Line", field_c, y_inc, inc_hx, 0.598, mats)
    key_xform(scar, 1, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 6, scale=(0.55, 1.0, 1.0))
    key_xform(scar, 13, scale=(1.0, 1.0, 1.0))
    key_xform(scar, 20, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 128, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 133, scale=(1.0, 1.0, 1.0))
    key_xform(scar, 144, scale=(1.0, 1.0, 1.0))

    # Stage 5 Closure: 9 interrupted nylon sutures closing the lazy-S wound
    build_closure_stitches(
        "Open_Suture", field_c, y_inc, inc_hx, 0.596, mats,
        style="suture", count=9, start_auth=122, end_auth=136,
    )

    for rname, sgn in (("Open_Retractor_Med", 1), ("Open_Retractor_Lat", -1)):
        ret = build_retractor_blade(rname, sgn, mats, width=0.28, depth=0.20)
        key_xform(ret, 1, loc=(field_c.x, sgn * 0.14, 0.76), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 22, loc=(field_c.x, sgn * 0.16, 0.62), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 46, loc=(field_c.x, sgn * 0.42, 0.59), rot=(-sgn * 0.06, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 108, loc=(field_c.x, sgn * 0.42, 0.59), rot=(-sgn * 0.06, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 120, loc=(field_c.x, sgn * 0.18, 0.78), rot=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 144, loc=(field_c.x, sgn * 0.18, 0.78), scale=(0.001, 0.001, 0.001))

    key_xform(dist_pivot, 1, loc=(-0.09, -0.02, -0.08), rot=(0.04, -0.24, 0.04))
    key_xform(dist_pivot, 52, loc=(-0.09, -0.02, -0.08), rot=(0.04, -0.24, 0.04))
    key_xform(dist_pivot, 78, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))
    key_xform(dist_pivot, 144, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))

    key_xform(flex_pivot, 1, rot=(0.0, -math.radians(16), 0.0))
    key_xform(flex_pivot, 52, rot=(0.0, -math.radians(26), 0.0))
    key_xform(flex_pivot, 144, rot=(0.0, -math.radians(22), 0.0))

    for kname, kdir, entry_pt in (
        ("Open_KWire_Prox", Vector((-0.66, 0.74, -0.04)).normalized(), Vector((0.00, -0.24, 0.08))),
        ("Open_KWire_Dist", Vector((-0.36, 0.92, -0.06)).normalized(), Vector((0.08, -0.21, 0.09))),
    ):
        kw = build_kwire_obj(kname, mats, radius_scale=1.50)
        kw.parent = dist_pivot
        krot = Vector((0.0, 0.0, 1.0)).rotation_difference(kdir).to_euler()
        staged = entry_pt - kdir * 0.88
        engaged = entry_pt - kdir * 0.24
        key_xform(kw, 1, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 78, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 84, loc=tuple(staged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 104, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 144, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))

    bed_bm = bmesh.new()
    bmesh.ops.create_cube(bed_bm, size=1.0, matrix=Matrix.Translation((field_c.x, 0.0, -0.44)) @ Matrix.Diagonal((3.8, 2.8, 0.12, 1.0)))
    create_obj_from_bm("Open_Elbow_Floor", bed_bm, [mats["muscle_c"]])
    build_or_backdrop((field_c.x, 0.0, 0.0), z_floor=-0.62, size_xy=(6.8, 4.8), mats=mats)
    build_fenestrated_drape("Open_Elbow_Drape", (field_c.x, field_c.y, 0.0), drape_hx, drape_hy, z_top=0.60, mats=mats, outer=4.6)

    cam, _ = setup_or_studio(bpy.context.scene, (-0.14, 0.02, 0.06))
    cam.data.lens = 35.0
    key_xform(cam, 1, loc=(-0.14, -0.78, 2.86))
    key_xform(cam, 62, loc=(-0.14, -0.72, 2.72))
    key_xform(cam, 144, loc=(-0.14, -0.76, 2.82))

    track_specs = [
        {"id": "brachialis", "en": "Brachialis (Retracted)", "ko": "위팔근 · 견인", "cls": "muscle", "part": "brachialis-muscle", "risk": False, "appear": [0.22, 0.80], "ref_u": 0.68,
         "obj_names": ["Open_Brachialis_Lat", "Open_Brachialis_Med"], "hint_pt": Vector((-0.34, -0.34, 0.14)),
         "pt_fn": lambda f: Vector((-0.34, -0.42, 0.14))},
        {"id": "biceps", "en": "Biceps brachii & tendon", "ko": "위팔두갈래근 · 힘줄", "cls": "muscle", "part": "common-tendon-of-biceps-brachii", "risk": False, "appear": [0.20, 0.80], "ref_u": 0.68,
         "obj_names": ["Open_Biceps_Long", "Open_Biceps_Short"], "hint_pt": Vector((-0.44, 0.24, 0.16)),
         "pt_fn": lambda f: Vector((-0.44, 0.36, 0.22))},
        {"id": "brachioradialis", "en": "Brachioradialis", "ko": "위팔노근", "cls": "muscle", "part": "brachioradialis-muscle", "risk": False, "appear": [0.20, 0.80], "ref_u": 0.68,
         "obj_names": ["Open_Brachioradialis"], "hint_pt": Vector((-0.34, -0.22, 0.18)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((-0.34, -0.22, 0.18))},
        {"id": "brachial_a", "en": "Brachial artery (Vessel loop)", "ko": "위팔동맥 · ⚠ 루프 견인", "cls": "artery", "part": "brachial-artery", "risk": True, "appear": [0.24, 0.78], "ref_u": 0.68,
         "obj_names": ["Open_Brachial_Artery"], "hint_pt": Vector((nv_c.x - 0.04, nv_c.y + 0.14, nv_c.z + 0.05)),
         "pt_fn": lambda f: Vector((nv_c.x - 0.04, nv_c.y + 0.16 * vl_w * smoothstep(_kf(34), _kf(54), f), nv_c.z + 0.04 * vl_w))},
        {"id": "median_n", "en": "Median nerve (Protected)", "ko": "정중신경 · ⚠ 루프 보호", "cls": "nerve", "part": "median-nerve", "risk": True, "appear": [0.25, 0.78], "ref_u": 0.68,
         "obj_names": ["Open_Median_Nerve"], "hint_pt": Vector((nv_c.x + 0.05, nv_c.y + 0.14, nv_c.z + 0.06)),
         "pt_fn": lambda f: Vector((nv_c.x + 0.05, nv_c.y + 0.04 + 0.16 * vl_w * smoothstep(_kf(34), _kf(54), f), nv_c.z + 0.05 * vl_w))},
        {"id": "radial_n", "en": "Radial nerve (Lateral)", "ko": "노신경 · 가쪽 주의", "cls": "nerve", "part": "radial-nerve", "risk": True, "appear": [0.28, 0.78], "ref_u": 0.68,
         "obj_names": ["Open_Radial_Nerve"], "hint_pt": Vector((-0.24, -0.28, 0.02)),
         "pt_fn": lambda f: Vector((-0.24, -0.28, 0.02))},
        {"id": "humerus_fx", "en": "Distal humerus fracture (ORIF)", "ko": "원위 상완골 골절 정복", "cls": "bone", "part": "humerus", "risk": False, "appear": [0.32, 0.78], "ref_u": 0.68,
         "obj_names": ["Humerus_Open_Dist", "Humerus_Open_Prox"], "hint_pt": Vector((-0.14, -0.02, 0.06)),
         "pt_fn": lambda f: dist_pivot.matrix_world @ Vector((-0.14, -0.02, 0.06))},
    ]
    return OUT_DIR / "supracondylar-orif-open.mp4", OUT_DIR / "supracondylar-orif-open-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Case 2: Displaced Femoral Neck Fracture — Lateral Decubitus Moore Posterior Hemiarthroplasty
# ──────────────────────────────────────────────────────────────────────
def build_case_femoral_neck(mats: dict) -> tuple[Path, Path, list[dict]]:
    clear_scene()
    mats = build_cinema_materials()
    data, pos, idx, sc, by_id = load_scene_bundle("o3d-gluteal-thigh")

    cx, cy, cz = -54.0, 102.0, -22.0

    def to_lateral(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, (z - cz) * SCALE, -(x - cx) * SCALE))

    def keep_hip(x: float, y: float, z: float) -> bool:
        return -155.0 <= (y - cy) <= 145.0 and -95.0 <= (z - cz) <= 95.0

    field_c = Vector((0.04, 0.04, 0.0))
    drape_hx, drape_hy = 0.90, 0.56
    inc_hx = 0.72
    # Curved Moore hockey-stick posterior hip incision curving posteriorly over greater trochanter -> down femur shaft
    y_inc = lambda sx: -0.095 * (clamp01((-sx + 0.16) / (inc_hx + 0.16)) ** 1.55)

    # Subcapital neck osteotomy plane separating femoral head (-0.21, 0.19, -0.30) from calcar (+0.02, 0.12, +0.08)
    fem = by_id["femur"]
    fem_objs = []
    for oname, keep_head in (("Femur_Shaft", False), ("Femoral_Head_Frag", True)):
        bm = extract_bmesh_xform(fem, pos, idx, sc, to_lateral, keep_hip)
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        res = bmesh.ops.bisect_plane(
            bm, geom=geom, plane_co=(-0.10, 0.14, -0.10), plane_no=(-0.51, 0.15, -0.84),
            clear_inner=not keep_head, clear_outer=keep_head,
        )
        cuts = [g for g in res.get("geom_cut", []) if isinstance(g, bmesh.types.BMEdge)]
        if cuts:
            try:
                filled = bmesh.ops.triangle_fill(bm, edges=cuts, use_beauty=True)
                for f in filled.get("faces", []):
                    f.material_index = 1
            except Exception:
                pass
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        fem_objs.append(create_obj_from_bm(oname, bm, [mats["bone"], mats["marrow"]]))

    fem_shaft, fem_head = fem_objs

    hip_bm = extract_bmesh_xform(by_id["hip-bone"], pos, idx, sc, to_lateral, keep_hip)
    hip_bone = create_obj_from_bm("Hip_Bone_Acetabulum", hip_bm, [mats["bone"]])

    hip_objs: dict[str, bpy.types.Object] = {}
    for pid, oname, mat in (
        ("gluteus-maximus-muscle", "Gluteus_Maximus", mats["muscle_a"]),
        ("gluteus-medius-muscle", "Gluteus_Medius", mats["muscle_b"]),
        ("gluteus-minimus-muscle", "Gluteus_Minimus", mats["muscle_ghost"]),
        ("piriformis-muscle", "Piriformis", mats["muscle_b"]),
        ("superior-gemellus-muscle", "Superior_Gemellus", mats["muscle_b"]),
        ("inferior-gemellus-muscle", "Inferior_Gemellus", mats["muscle_c"]),
        ("quadratus-femoris-muscle", "Quadratus_Femoris", mats["muscle_c"]),
        ("sciatic-nerve", "Sciatic_Nerve", mats["nerve_risk"]),
        ("medial-circumflex-femoral-artery", "MFCA_Artery", mats["artery"]),
        ("medial-circumflex-femoral-vein", "MFCA_Vein", mats["vein"]),
    ):
        if pid not in by_id:
            continue
        bm = extract_bmesh_xform(by_id[pid], pos, idx, sc, to_lateral, keep_hip)
        if len(bm.faces):
            hip_objs[pid] = create_obj_from_bm(oname, bm, [mat])
        else:
            bm.free()

    # Cleanly bisect Hip Joint Capsule along Y=0.14 into anterior & posterior leaves (zero bridging-quad slab!)
    if "hip-joint-capsule" in by_id:
        for cname, keep_ant in (("Posterior_Hip_Capsule_Ant", True), ("Posterior_Hip_Capsule_Post", False)):
            bm = extract_bmesh_xform(by_id["hip-joint-capsule"], pos, idx, sc, to_lateral, keep_hip)
            geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
            bmesh.ops.bisect_plane(
                bm, geom=geom, plane_co=(0.0, 0.14, 0.0), plane_no=(0.0, 1.0, 0.0),
                clear_inner=not keep_ant, clear_outer=keep_ant,
            )
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            if len(bm.faces):
                hip_objs[cname] = create_obj_from_bm(cname, bm, [mats["capsule"]])
            else:
                bm.free()

    # Tuck ALL hip bones, muscles, capsule & NV cleanly beneath intact skin (0.41) & drape (0.50)!
    tuck_all_below(
        list(hip_objs.values()) + [fem_shaft, fem_head, hip_bone],
        field_c.x, field_c.y, drape_hx, drape_hy, z_inner_max=0.41, z_outer_max=0.49,
    )

    # Dynamic Muscle Retraction (Moore Posterior Approach):
    # - Gluteus maximus retracts posteriorly (-Y) only AFTER skin/fascia open, and closes back in Stage 5!
    if "gluteus-maximus-muscle" in hip_objs:
        gm_x = hip_objs["gluteus-maximus-muscle"]
        add_open_shapekey(
            gm_x,
            lambda co: Vector((
                0.0,
                (-0.46 - 0.14 * max(0.0, co.y) - co.y) * smoothstep(1.05, 0.18, abs(co.x)) if co.y > -0.38 else 0.0,
                -0.10 * smoothstep(1.05, 0.18, abs(co.x)),
            )),
        )
        key_shape(gm_x, [(1, 0.0), (16, 0.0), (42, 1.0), (114, 1.0), (128, 0.0), (144, 0.0)])

    # - Gluteus medius & minimus retract anteriorly/superiorly (+Y <= +0.52, kept below drape!)
    for gpid in ("gluteus-medius-muscle", "gluteus-minimus-muscle"):
        if gpid in hip_objs:
            go = hip_objs[gpid]
            add_open_shapekey(
                go,
                lambda co: Vector((
                    0.0,
                    max(0.0, 0.44 - co.y) * smoothstep(1.02, 0.15, abs(co.x + 0.05)),
                    -0.08 * smoothstep(1.02, 0.15, abs(co.x + 0.05)),
                )),
            )
            key_shape(go, [(1, 0.0), (16, 0.0), (42, 1.0), (114, 1.0), (128, 0.0), (144, 0.0)])

    # - Sciatic nerve kept safely posterior (Y ~ -0.24) & visibly elevated along posterior Moore margin
    if "sciatic-nerve" in hip_objs:
        sn = hip_objs["sciatic-nerve"]
        add_open_shapekey(
            sn,
            lambda co: Vector((
                0.0,
                (-0.24 - co.y) * smoothstep(1.08, 0.15, abs(co.x)),
                0.16 * smoothstep(1.08, 0.15, abs(co.x)),
            )),
        )
        key_shape(sn, [(1, 0.0), (24, 0.0), (46, 1.0), (112, 1.0), (124, 0.0), (144, 0.0)])

    # - Piriformis reflects smoothly posteriorly (-Y) to expose neck; Gemelli retract deeply out of socket view
    if "piriformis-muscle" in hip_objs:
        po = hip_objs["piriformis-muscle"]
        add_open_shapekey(
            po,
            lambda co: Vector((
                -0.06 * smoothstep(0.65, 0.0, co.z),
                -0.28 * smoothstep(0.45, -0.25, co.y),
                -0.16 - 0.14 * smoothstep(-0.30, 0.0, co.x),
            )),
        )
        key_shape(po, [(1, 0.0), (26, 0.0), (48, 1.0), (110, 1.0), (124, 0.0), (144, 0.0)])

    for rpid in ("superior-gemellus-muscle", "inferior-gemellus-muscle"):
        ro = hip_objs.get(rpid)
        if ro:
            add_open_shapekey(
                ro,
                lambda co: Vector((-0.04, -0.34, -0.28)),
            )
            key_shape(ro, [(1, 0.0), (26, 0.0), (48, 1.0), (110, 1.0), (124, 0.0), (144, 0.0)])

    # - Bisected anterior & posterior hip capsule leaves part cleanly +/-Y, then repair in Stage 5
    for cname, sgn_c in (("Posterior_Hip_Capsule_Ant", 1.0), ("Posterior_Hip_Capsule_Post", -1.0)):
        c_obj = hip_objs.get(cname)
        if c_obj:
            add_open_shapekey(
                c_obj,
                lambda co, sc=sgn_c: Vector((
                    0.0,
                    sc * 0.26 * smoothstep(0.65, 0.05, abs(co.x + 0.04)),
                    -0.10 * smoothstep(0.65, 0.05, abs(co.x + 0.04)),
                )),
            )
            key_shape(c_obj, [(1, 0.0), (32, 0.0), (50, 1.0), (110, 1.0), (124, 0.0), (144, 0.0)])

    # - CRITICAL REALISM FIX: Mobilize & retract MFCA Artery & Vein COMPLETELY CLEAR of the femoral neck,
    #   acetabulum & medullary canal corridor BEFORE head extraction and stem insertion!
    #   Wait: during auth 26..48, a vascular loop cradles MFCA safely anterior (+Y >= 0.34, Z <= 0.12),
    #   leaving >= 0.12 Blender units of clearance from Bipolar_Hemiarthroplasty!
    def _mfca_retract(co: Vector) -> Vector:
        w = smoothstep(0.95, 0.10, abs(co.x - 0.18))
        target_y = max(co.y + 0.22, 0.35)
        dy = (target_y - co.y) * w
        dx = 0.06 * w if co.x < 0.10 else 0.0
        target_z = min(co.z, 0.12)
        dz = (target_z - co.z) * w
        return Vector((dx, dy, dz))

    mfca_rep_pts = []
    for vpid in ("medial-circumflex-femoral-artery", "medial-circumflex-femoral-vein"):
        vo = hip_objs.get(vpid)
        if not vo:
            continue
        if vpid == "medial-circumflex-femoral-artery":
            for v in vo.data.vertices:
                if 0.02 <= v.co.x <= 0.34:
                    mfca_rep_pts.append(v.co + _mfca_retract(v.co))
        add_open_shapekey(vo, _mfca_retract)
        key_shape(vo, [(1, 0.0), (26, 0.0), (48, 1.0), (108, 1.0), (122, 0.0), (144, 0.0)])

    # Visible sterile blue silicone vascular protector loop cradling mobilized MFCA safely forward!
    mc = sum(mfca_rep_pts, Vector((0, 0, 0))) / max(1, len(mfca_rep_pts)) if mfca_rep_pts else Vector((0.20, 0.36, 0.06))
    m_curve = bpy.data.curves.new("MFCA_VLoop_Curve", "CURVE")
    m_curve.dimensions = "3D"
    m_curve.bevel_depth = 0.013
    m_curve.bevel_resolution = 4
    m_curve.extrude = 0.006
    msp = m_curve.splines.new("NURBS")
    pts_m = [
        (mc.x - 0.02, mc.y + 0.24, 0.44, 1.0),
        (mc.x - 0.02, mc.y + 0.06, mc.z + 0.08, 1.0),
        (mc.x - 0.01, mc.y - 0.06, mc.z - 0.04, 1.0),
        (mc.x + 0.02, mc.y + 0.01, mc.z - 0.04, 1.0),
        (mc.x + 0.02, mc.y + 0.08, mc.z + 0.08, 1.0),
        (mc.x + 0.02, mc.y + 0.24, 0.44, 1.0),
    ]
    msp.points.add(len(pts_m) - 1)
    for idx_m, pt in enumerate(pts_m):
        msp.points[idx_m].co = pt
    msp.use_endpoint_u = True
    mfca_vloop = bpy.data.objects.new("Hip_MFCA_VLoop", m_curve)
    mfca_vloop.data.materials.append(mats["vloop_blue"])
    bpy.context.collection.objects.link(mfca_vloop)
    key_xform(mfca_vloop, 1, loc=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
    key_xform(mfca_vloop, 24, loc=(0.0, -0.10, 0.15), scale=(0.001, 0.001, 0.001))
    key_xform(mfca_vloop, 30, loc=(0.0, -0.10, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(mfca_vloop, 48, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(mfca_vloop, 108, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(mfca_vloop, 118, loc=(0.0, 0.0, 0.35), scale=(0.001, 0.001, 0.001))
    key_xform(mfca_vloop, 144, loc=(0.0, 0.0, 0.35), scale=(0.001, 0.001, 0.001))

    # Three transosseous non-absorbable Piriformis/Rotator repair stay sutures appearing at auth 114..124
    for rs_i, ry in enumerate((-0.02, 0.04, 0.10)):
        rs_bm = bmesh.new()
        bmesh.ops.create_cone(
            rs_bm, cap_ends=True, segments=8, radius1=0.005, radius2=0.005, depth=0.14,
            matrix=Matrix.Rotation(math.pi * 0.5, 4, "X"),
        )
        rs_obj = create_obj_from_bm(f"Rotator_Repair_Suture_{rs_i + 1}", rs_bm, [mats["suture_nylon"]])
        rs_loc = (-0.08, ry, 0.18)
        key_xform(rs_obj, 1, loc=rs_loc, scale=(0.001, 0.001, 0.001))
        key_xform(rs_obj, 114, loc=rs_loc, scale=(0.001, 0.001, 0.001))
        key_xform(rs_obj, 122, loc=rs_loc, scale=(1.0, 1.0, 1.0))
        key_xform(rs_obj, 130, loc=rs_loc, scale=(0.001, 0.001, 0.001))
        key_xform(rs_obj, 144, loc=rs_loc, scale=(0.001, 0.001, 0.001))

    # Femoral shaft stays aligned with canal while fractured head is extracted
    key_xform(fem_shaft, 1, loc=(0.03, 0.0, 0.03), rot=(-0.10, -0.06, 0.06))
    key_xform(fem_shaft, 54, loc=(0.03, 0.0, 0.03), rot=(-0.10, -0.06, 0.06))
    key_xform(fem_shaft, 92, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))
    key_xform(fem_shaft, 144, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))

    key_xform(fem_head, 1, loc=(0.03, 0.02, 0.04), rot=(0.12, -0.18, 0.08), scale=(1.0, 1.0, 1.0))
    key_xform(fem_head, 52, loc=(0.03, 0.02, 0.04), rot=(0.12, -0.18, 0.08), scale=(1.0, 1.0, 1.0))
    key_xform(fem_head, 70, loc=(0.06, -0.26, 0.56), rot=(0.45, 0.30, 0.20), scale=(1.0, 1.0, 1.0))
    key_xform(fem_head, 76, loc=(0.06, -0.26, 0.68), scale=(0.001, 0.001, 0.001))
    key_xform(fem_head, 144, loc=(0.06, -0.26, 0.68), scale=(0.001, 0.001, 0.001))

    # Coaxial Brushed-Titanium Bipolar Hemiarthroplasty aligned strictly with measured Femur_Shaft canal!
    p_distal = Vector((0.64, 0.11, 0.06))
    p_calcar = Vector((0.02, 0.12, 0.08))
    p_head = Vector((-0.18, 0.14, -0.16))
    stem_vec = p_distal - p_calcar
    neck_vec = p_head - p_calcar

    def _cyl_matrix(a: Vector, b: Vector) -> Matrix:
        mid = (a + b) * 0.5
        d = (b - a).normalized()
        q = Vector((0.0, 0.0, 1.0)).rotation_difference(d).to_matrix().to_4x4()
        return Matrix.Translation(mid) @ q

    pros_bm = bmesh.new()
    # Tapered femoral stem (p_calcar -> p_distal)
    bmesh.ops.create_cone(
        pros_bm, cap_ends=True, segments=20, radius1=0.066, radius2=0.036, depth=stem_vec.length,
        matrix=_cyl_matrix(p_calcar, p_distal),
    )
    # Calcar collar shoulder
    bmesh.ops.create_cone(
        pros_bm, cap_ends=True, segments=20, radius1=0.082, radius2=0.072, depth=0.032,
        matrix=_cyl_matrix(p_calcar, p_calcar + stem_vec.normalized() * 0.032),
    )
    # Modular prosthetic neck (p_calcar -> p_head)
    bmesh.ops.create_cone(
        pros_bm, cap_ends=True, segments=20, radius1=0.046, radius2=0.036, depth=neck_vec.length,
        matrix=_cyl_matrix(p_calcar, p_head),
    )
    # Gleaming spherical bipolar cup head seated inside acetabulum
    bmesh.ops.create_uvsphere(
        pros_bm, u_segments=28, v_segments=18, radius=0.19,
        matrix=Matrix.Translation(p_head),
    )
    bmesh.ops.recalc_face_normals(pros_bm, faces=pros_bm.faces)
    pros = create_obj_from_bm("Bipolar_Hemiarthroplasty", pros_bm, [mats["titanium"]])
    key_xform(pros, 1, loc=(0.24, -0.02, 0.42), scale=(0.001, 0.001, 0.001))
    key_xform(pros, 72, loc=(0.24, -0.02, 0.42), scale=(0.001, 0.001, 0.001))
    key_xform(pros, 78, loc=(0.18, -0.02, 0.28), rot=(0.0, -0.08, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(pros, 98, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(pros, 144, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))

    # Automated Geometry Clearance Audit at seated pose (auth 98): ensure ZERO vessel/nerve clipping!
    bpy.context.scene.frame_set(_kf(98))
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    pe = pros.evaluated_get(deps)
    pm = pe.to_mesh()
    p_verts = [pe.matrix_world @ v.co for v in pm.vertices]
    pe.to_mesh_clear()
    for nv_name in ("MFCA_Artery", "MFCA_Vein", "Sciatic_Nerve"):
        nvo = bpy.data.objects.get(nv_name)
        if not nvo or not p_verts:
            continue
        ne = nvo.evaluated_get(deps)
        nm = ne.to_mesh()
        nv_verts = [ne.matrix_world @ v.co for v in nm.vertices]
        ne.to_mesh_clear()
        if nv_verts:
            min_d = min((a - b).length for a in nv_verts[::3] for b in p_verts[::4])
            print(f"[clearance] femoral_neck {nv_name} <-> Bipolar_Hemiarthroplasty min_dist = {min_d:.4f}")
            assert min_d >= 0.06, f"Vessel/nerve clipping detected on {nv_name}: {min_d:.4f} < 0.06!"

    build_unbroken_preincision_skin("Hip_Skin_Intact_Pre", Vector((field_c.x, field_c.y, 0.0)), 1.46, 1.08, 0.57, 0.030, mats["skin"], end_auth=4)

    # Continuous drape-sealed layered Skin -> Subcutaneous Fat -> Fascia Lata (0.000 gap @ Frame 1!)
    skin_sheet = build_continuous_incision_sheet(
        "Hip_Skin_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.46, outer_y=1.08, inc_hx=inc_hx, z_base=0.57, thick=0.030, open_shift_y=0.44,
        mat_top=mats["skin"], mat_edge=mats["dermis_edge"], y_inc_fn=y_inc,
    )
    fat_sheet = build_continuous_incision_sheet(
        "Hip_Fat_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.44, outer_y=1.06, inc_hx=inc_hx * 0.96, z_base=0.52, thick=0.028, open_shift_y=0.41,
        mat_top=mats["fat"], y_inc_fn=y_inc,
    )
    fasc_sheet = build_continuous_incision_sheet(
        "Hip_Fascia_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.42, outer_y=1.04, inc_hx=inc_hx * 0.92, z_base=0.47, thick=0.022, open_shift_y=0.38,
        mat_top=mats["fascia"], y_inc_fn=y_inc,
    )
    key_shape(skin_sheet, [(1, 0.0), (10, 0.02), (34, 1.0), (118, 1.0), (132, 0.015), (144, 0.015)])
    key_shape(fat_sheet, [(1, 0.0), (14, 0.01), (38, 0.98), (116, 0.98), (128, 0.0), (144, 0.0)])
    key_shape(fasc_sheet, [(1, 0.0), (18, 0.0), (42, 0.96), (112, 0.96), (124, 0.0), (144, 0.0)])

    scalpel = build_scalpel_obj("Hip_Scalpel", mats)
    key_xform(scalpel, 1, loc=(field_c.x - inc_hx, field_c.y + y_inc(-inc_hx), 0.72), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, 3, loc=(field_c.x - inc_hx * 0.88, field_c.y + y_inc(-inc_hx * 0.88), 0.585), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 8, loc=(field_c.x, field_c.y + y_inc(0.0), 0.585), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 13, loc=(field_c.x + inc_hx * 0.88, field_c.y + y_inc(inc_hx * 0.88), 0.585), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 18, loc=(field_c.x + inc_hx, field_c.y + y_inc(inc_hx), 0.82), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, 144, loc=(field_c.x + inc_hx, field_c.y + y_inc(inc_hx), 0.82), scale=(0.001, 0.001, 0.001))

    scar = build_incision_scar_line("Hip_Incision_Line", field_c, y_inc, inc_hx, 0.598, mats)
    key_xform(scar, 1, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 6, scale=(0.55, 1.0, 1.0))
    key_xform(scar, 13, scale=(1.0, 1.0, 1.0))
    key_xform(scar, 20, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 128, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 133, scale=(1.0, 1.0, 1.0))
    key_xform(scar, 144, scale=(1.0, 1.0, 1.0))

    # Keep Gluteus maximus partially visible along lower posterior border while opening wide corridor
    if "gluteus-maximus-muscle" in hip_objs:
        # update earlier shift target so posterior muscle belly stays exposed inside (-0.28..-0.36)
        sk_gmx = hip_objs["gluteus-maximus-muscle"].data.shape_keys.key_blocks["Open"]
        basis_gmx = hip_objs["gluteus-maximus-muscle"].data.shape_keys.key_blocks["Basis"].data
        for vi in range(len(basis_gmx)):
            co = basis_gmx[vi].co
            if co.y > -0.34:
                wx = smoothstep(1.05, 0.18, abs(co.x))
                sk_gmx.data[vi].co = Vector((co.x, co.y * (1.0 - wx) + (-0.34 - 0.12 * max(0.0, co.y)) * wx, co.z - 0.10 * wx))

    # Stage 5 Closure: 10 surgical skin staples closing curved Moore hip incision
    build_closure_stitches(
        "Hip_Staple", field_c, y_inc, inc_hx, 0.596, mats,
        style="staple", count=10, start_auth=124, end_auth=138,
    )

    for rname, sgn in (("Hip_Retractor_Ant", 1), ("Hip_Retractor_Post", -1)):
        ret = build_retractor_blade(rname, sgn, mats, width=0.28, depth=0.20)
        key_xform(ret, 1, loc=(field_c.x, field_c.y + sgn * 0.14, 0.76), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 22, loc=(field_c.x, field_c.y + sgn * 0.16, 0.62), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 46, loc=(field_c.x, field_c.y + sgn * 0.42, 0.59), rot=(-sgn * 0.06, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 108, loc=(field_c.x, field_c.y + sgn * 0.42, 0.59), rot=(-sgn * 0.06, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 120, loc=(field_c.x, field_c.y + sgn * 0.18, 0.78), rot=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 144, loc=(field_c.x, field_c.y + sgn * 0.18, 0.78), scale=(0.001, 0.001, 0.001))

    bed_bm = bmesh.new()
    bmesh.ops.create_cube(bed_bm, size=1.0, matrix=Matrix.Translation((0.0, -0.04, -0.44)) @ Matrix.Diagonal((3.2, 2.2, 0.12, 1.0)))
    create_obj_from_bm("Hip_Deep_Tissue_Bed", bed_bm, [mats["muscle_c"]])

    build_or_backdrop((field_c.x, field_c.y, 0.0), z_floor=-0.88, size_xy=(6.6, 4.6), mats=mats)
    build_fenestrated_drape("Hip_Drape", (field_c.x, field_c.y, 0.0), drape_hx, drape_hy, z_top=0.60, mats=mats, outer=4.6)

    cam, _ = setup_or_studio(bpy.context.scene, (0.04, 0.02, 0.08))
    cam.data.lens = 40.0
    key_xform(cam, 1, loc=(-0.10, -0.96, 2.68))
    key_xform(cam, 62, loc=(-0.06, -0.88, 2.52))
    key_xform(cam, 144, loc=(-0.08, -0.94, 2.62))

    track_specs = [
        {"id": "glut_max", "en": "Gluteus maximus", "ko": "큰볼기근", "cls": "muscle", "part": "gluteus-maximus-muscle", "risk": False, "appear": [0.20, 0.78], "ref_u": 0.68,
         "obj_names": ["Gluteus_Maximus"], "hint_pt": Vector((-0.10, -0.26, 0.12)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((-0.10, -0.26, 0.14))},
        {"id": "glut_med", "en": "Gluteus medius", "ko": "중간볼기근", "cls": "muscle", "part": "gluteus-medius-muscle", "risk": False, "appear": [0.20, 0.78], "ref_u": 0.68,
         "obj_names": ["Gluteus_Medius"], "hint_pt": Vector((-0.34, 0.16, 0.14)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((-0.34, 0.16, 0.24))},
        {"id": "piriformis", "en": "Piriformis (Reflect/Repair)", "ko": "궁둥구멍근 · 신경 보호·복원", "cls": "muscle", "part": "piriformis-muscle", "risk": False, "appear": [0.24, 0.78], "ref_u": 0.68,
         "obj_names": ["Piriformis"], "hint_pt": Vector((-0.24, -0.22, 0.10)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((-0.28, -0.28, 0.08))},
        {"id": "sciatic_n", "en": "Sciatic nerve (Protected)", "ko": "궁둥신경 · ⚠ 후방 보호", "cls": "nerve", "part": "sciatic-nerve", "risk": True, "appear": [0.24, 0.78], "ref_u": 0.68,
         "obj_names": ["Sciatic_Nerve"], "hint_pt": Vector((0.30, -0.24, -0.02)),
         "pt_fn": lambda f: Vector((0.30, -0.24, -0.02))},
        {"id": "mfca", "en": "MFCA (Vessel loop clear)", "ko": "안쪽넙다리휘돌이동맥 · ⚠ 루프 견인", "cls": "artery", "part": "medial-circumflex-femoral-artery", "risk": True, "appear": [0.24, 0.78], "ref_u": 0.68,
         "obj_names": ["MFCA_Artery"], "hint_pt": mc,
         "pt_fn": lambda f, p=mc: p},
        {"id": "femur", "en": "Femur / Bipolar prosthesis", "ko": "대퇴골수강 · 인공관절 주대", "cls": "bone", "part": "femur", "risk": False, "appear": [0.54, 0.80], "ref_u": 0.69,
         "obj_names": ["Bipolar_Hemiarthroplasty", "Femur_Shaft"], "hint_pt": Vector((0.18, 0.12, 0.08)), "hint_w": 4.5,
         "pt_fn": lambda f: Vector((0.28, 0.12, 0.08))},
        {"id": "acetab", "en": "Hip bone / Acetabulum", "ko": "볼기뼈 · 비구", "cls": "bone", "part": "hip-bone", "risk": False, "appear": [0.34, 0.78], "ref_u": 0.68,
         "obj_names": ["Hip_Bone_Acetabulum"], "hint_pt": Vector((-0.24, 0.08, -0.18)),
         "pt_fn": lambda f: Vector((-0.24, 0.08, -0.18))},
    ]
    return OUT_DIR / "femoral-neck-hemiarthroplasty.mp4", OUT_DIR / "femoral-neck-hemiarthroplasty-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Case 3: Lumbar Disc Herniation (L4–L5 / L5–S1) — Prone Posterior Microdiscectomy
# ──────────────────────────────────────────────────────────────────────
def catmull_rom_path(ctrl: list[Vector], per_span: int) -> list[Vector]:
    """Centripetal-free uniform Catmull-Rom through ``ctrl`` (ends clamped), ``per_span`` samples per span."""
    pts = [ctrl[0]] + list(ctrl) + [ctrl[-1]]
    out: list[Vector] = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for k in range(per_span):
            t = k / per_span
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2.0 * p1) + (-p0 + p2) * t + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2 + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3))
    out.append(ctrl[-1].copy())
    return out


def tube_along_path(path: list[Vector], radii: list[float], n_segs: int = 16) -> tuple[bmesh.types.BMesh, list[tuple[list[int], Vector]]]:
    """Closed tube following ``path`` with parallel-transport frames (no twist). Returns the bmesh and,
    per ring, (vertex indices, centreline point) so callers can build per-ring shape keys."""
    bm = bmesh.new()
    rings: list[list[bmesh.types.BMVert]] = []
    info: list[tuple[list[int], Vector]] = []
    tan0 = (path[1] - path[0]).normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(tan0.z) < 0.9 else Vector((0.0, 1.0, 0.0))
    nrm = tan0.cross(ref).normalized()
    prev_t = tan0
    vi = 0
    for i, c in enumerate(path):
        t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        ax = prev_t.cross(t)
        if ax.length > 1e-6:
            ang = math.acos(max(-1.0, min(1.0, prev_t.dot(t))))
            nrm = (Matrix.Rotation(ang, 3, ax.normalized()) @ nrm).normalized()
        prev_t = t
        bin_ = t.cross(nrm).normalized()
        ring = []
        for s_ in range(n_segs):
            th = 2.0 * math.pi * s_ / n_segs
            ring.append(bm.verts.new(c + (nrm * math.cos(th) + bin_ * math.sin(th)) * radii[i]))
        rings.append(ring)
        info.append((list(range(vi, vi + n_segs)), c.copy()))
        vi += n_segs
    for a, b in zip(rings[:-1], rings[1:]):
        for s_ in range(n_segs):
            n_ = (s_ + 1) % n_segs
            bm.faces.new((a[s_], a[n_], b[n_], b[s_]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm, info


def build_case_lumbar_disc(mats: dict) -> tuple[Path, Path, list[dict]]:
    clear_scene()
    mats = build_cinema_materials()
    data, pos, idx, sc, by_id = load_scene_bundle("zanat-spine")

    cx, cy, cz = 21.3, -225.0, 0.0

    def to_prone(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, -(x - cx) * SCALE, -(z - cz) * SCALE))

    def keep_lumbar(x: float, y: float, z: float) -> bool:
        return -110.0 <= (y - cy) <= 95.0

    field_c = Vector((0.14, 0.08, 0.0))
    drape_hx, drape_hy = 0.84, 0.56
    inc_hx = 0.68
    y_inc = lambda sx: 0.0

    spine_parts = [
        ("vertebra-l4", "Vert_L4", mats["bone"]),
        ("vertebra-l5", "Vert_L5", mats["bone"]),
        ("sacrum", "Sacrum", mats["bone"]),
        ("intervertebral-disc-l4-l5", "Disc_L4_L5", mats["disc"]),
        ("intervertebral-disc-l5-s1", "Disc_L5_S1", mats["disc"]),
        ("right-erector-spinae-muscle", "Right_Erector_Spinae", mats["muscle_a"]),
        ("spinal-dura", "Spinal_Dura", mats["fascia"]),
        ("cauda-equina", "Cauda_Equina", mats["nerve"]),
        ("right-posterior-root-of-spinal-nerve", "Spinal_Nerve_Root", mats["nerve_risk"]),
        ("right-lumbar-arteries", "Lumbar_Arteries", mats["artery"]),
        ("right-lumbar-veins", "Lumbar_Veins", mats["vein"]),
    ]
    spine_objs: dict[str, bpy.types.Object] = {}
    for pid, oname, mat in spine_parts:
        if pid not in by_id:
            continue
        bm = extract_bmesh_xform(by_id[pid], pos, idx, sc, to_prone, keep_lumbar)
        if len(bm.faces):
            spine_objs[pid] = create_obj_from_bm(oname, bm, [mat])
        else:
            bm.free()

    # Keep ALL spine bones, muscles & vessels safely below fascia/skin/drape (0.44 inner / 0.52 outer) -> ZERO stray upper-right muscle!
    tuck_all_below(list(spine_objs.values()), field_c.x, field_c.y, drape_hx, drape_hy, z_inner_max=0.44, z_outer_max=0.52)

    # Dynamic subperiosteal retraction of Right Erector Spinae & visible cranial lumbar artery branch
    if "right-erector-spinae-muscle" in spine_objs:
        er_obj = spine_objs["right-erector-spinae-muscle"]
        add_open_shapekey(
            er_obj,
            lambda co: Vector((
                0.0,
                max(0.0, 0.34 - co.y) * smoothstep(0.95, 0.20, abs(co.x - 0.14)) if co.y < 0.44 else 0.0,
                -0.06 * smoothstep(0.95, 0.20, abs(co.x - 0.14)),
            )),
        )
        key_shape(er_obj, [(1, 0.0), (18, 0.0), (42, 1.0), (112, 1.0), (126, 0.0), (144, 0.0)])

    if "right-lumbar-arteries" in spine_objs:
        la_obj = spine_objs["right-lumbar-arteries"]
        add_open_shapekey(
            la_obj,
            lambda co: Vector((
                0.0,
                0.0,
                0.14 * smoothstep(0.55, 0.10, abs(co.x + 0.45)),
            )),
        )
        key_shape(la_obj, [(1, 0.0), (18, 0.0), (42, 1.0), (112, 1.0), (126, 0.0), (144, 0.0)])

    # Hemilaminotomy surgical window in Vertebra L5
    if "vertebra-l5" in spine_objs:
        bm_l5 = bmesh.new()
        bm_l5.from_mesh(spine_objs["vertebra-l5"].data)
        to_del = [
            f for f in bm_l5.faces
            if (-0.08 <= f.calc_center_median().x <= 0.44 and -0.06 <= f.calc_center_median().y <= 0.38 and f.calc_center_median().z >= -0.04)
        ]
        if to_del:
            bmesh.ops.delete(bm_l5, geom=to_del, context="FACES")
            bm_l5.to_mesh(spine_objs["vertebra-l5"].data)
            spine_objs["vertebra-l5"].data.update()
        bm_l5.free()

    # Ligamentum Flavum incised & resected in Stage 2
    lf_bm = bmesh.new()
    bmesh.ops.create_cube(
        lf_bm, size=1.0,
        matrix=Matrix.Translation((0.18, 0.09, 0.16)) @ Matrix.Diagonal((0.24, 0.22, 0.035, 1.0)),
    )
    lf = create_obj_from_bm("Ligamentum_Flavum", lf_bm, [mats["flavum"]])
    key_xform(lf, 1, scale=(1.0, 1.0, 1.0))
    key_xform(lf, 30, scale=(1.0, 1.0, 1.0))
    key_xform(lf, 50, loc=(0.18, 0.22, 0.26), scale=(0.05, 0.05, 0.05))
    key_xform(lf, 58, loc=(0.18, 0.22, 0.26), scale=(0.001, 0.001, 0.001))
    key_xform(lf, 144, loc=(0.18, 0.22, 0.26), scale=(0.001, 0.001, 0.001))

    # Sculpt realistic posterolateral Annulus Fibrosus bulge & cranial/caudal Hyaline Cartilaginous Endplates
    tear_pt = Vector((0.22, 0.14, -0.04))
    disc_l5s1 = spine_objs.get("intervertebral-disc-l5-s1")
    if disc_l5s1:
        dm = disc_l5s1.data
        post_pts = [
            v.co.copy() for v in dm.vertices
            if 0.12 <= v.co.x <= 0.30 and 0.06 <= v.co.y <= 0.24
        ]
        if post_pts:
            post_pts.sort(key=lambda p: p.z, reverse=True)
            top_k = post_pts[:max(4, len(post_pts) // 6)]
            avg_p = sum(top_k, Vector((0, 0, 0))) / len(top_k)
            tear_pt = Vector((max(0.16, min(0.24, avg_p.x)), max(0.11, min(0.18, avg_p.y)), avg_p.z))
        for v in dm.vertices:
            dx = (v.co.x - tear_pt.x) / 0.19
            dy = (v.co.y - tear_pt.y) / 0.17
            r2 = dx * dx + dy * dy
            if r2 < 1.8 and v.co.z >= tear_pt.z - 0.38:
                bell = math.exp(-r2 * 1.35)
                pll_restraint = 1.0 - 0.60 * math.exp(-((v.co.y / 0.05) ** 2))
                cleft = -0.036 * math.exp(-r2 * 6.0)
                v.co.z += (0.125 * bell * pll_restraint) + cleft
                v.co.y += 0.032 * bell * (1.0 if v.co.y >= tear_pt.y else -0.4)
        dm.update()
        apex_pts = [
            v.co.copy() for v in dm.vertices
            if (v.co.x - tear_pt.x) ** 2 + (v.co.y - tear_pt.y) ** 2 < 0.012
        ]
        if apex_pts:
            tear_pt = Vector((tear_pt.x, tear_pt.y, max(p.z for p in apex_pts)))
        else:
            tear_pt = Vector((tear_pt.x, tear_pt.y, tear_pt.z + 0.095))

        # Cranial (L5) and Caudal (S1) Hyaline Cartilaginous Endplate Rims hugging Disc_L5_S1
        ep_bm = bmesh.new()
        xs_d = [v.co.x for v in dm.vertices]
        ys_d = [v.co.y for v in dm.vertices]
        zs_d = [v.co.z for v in dm.vertices]
        zc_d = sum(zs_d) / max(1, len(zs_d))
        for x_off in (-0.11, +0.11):
            bmesh.ops.create_cone(
                ep_bm, cap_ends=True, segments=28, radius1=0.22, radius2=0.21, depth=0.024,
                matrix=Matrix.Translation((sum(xs_d) / len(xs_d) + x_off, 0.0, zc_d - 0.03))
                @ Matrix.Rotation(math.pi * 0.5, 4, "Y")
                @ Matrix.Rotation(math.radians(-18.0), 4, "X")
                @ Matrix.Diagonal((0.92, 1.08, 1.0, 1.0)),
            )
        bmesh.ops.recalc_face_normals(ep_bm, faces=ep_bm.faces)
        create_obj_from_bm("Disc_L5S1_Endplates", ep_bm, [mats["endplate"]], smooth=True)

    # Crescentic Annular Tear Rim + dark cleft
    tear_bm = bmesh.new()
    segs_t, rings_t = 32, 10
    r_maj, r_min, tube_r = 0.056, 0.022, 0.010
    grid_t = []
    for i in range(segs_t):
        th = (2.0 * math.pi * i) / segs_t
        jag = 1.0 + 0.05 * math.sin(3.0 * th) + 0.04 * math.cos(5.0 * th + 0.6)
        cx_t = math.cos(th) * r_maj * jag
        cy_t = math.sin(th) * r_min * jag
        rad_dir = Vector((math.cos(th), math.sin(th), 0.0)).normalized()
        ring = []
        for j in range(rings_t):
            ph = (2.0 * math.pi * j) / rings_t
            p_t = Vector((cx_t, cy_t, 0.0)) + rad_dir * (math.cos(ph) * tube_r) + Vector((0.0, 0.0, math.sin(ph) * tube_r * 0.72))
            ring.append(tear_bm.verts.new(p_t))
        grid_t.append(ring)
    for i in range(segs_t):
        ni = (i + 1) % segs_t
        for j in range(rings_t):
            nj = (j + 1) % rings_t
            tear_bm.faces.new((grid_t[i][j], grid_t[ni][j], grid_t[ni][nj], grid_t[i][nj]))
    bmesh.ops.recalc_face_normals(tear_bm, faces=tear_bm.faces)
    ann_tear = create_obj_from_bm("Annular_Tear_Rim", tear_bm, [mats["annular_tear"]])
    ann_tear.location = (tear_pt.x, tear_pt.y, tear_pt.z + 0.008)
    ann_tear.rotation_euler = (0.08, -0.06, 0.22)

    cleft_bm = bmesh.new()
    bmesh.ops.create_circle(cleft_bm, cap_ends=True, segments=28, radius=1.0)
    for v in cleft_bm.verts:
        ang_c = math.atan2(v.co.y, v.co.x)
        jc = 1.0 + 0.05 * math.sin(3.0 * ang_c) + 0.04 * math.cos(5.0 * ang_c + 0.6)
        v.co.x *= 0.052 * jc
        v.co.y *= 0.019 * jc
    bmesh.ops.recalc_face_normals(cleft_bm, faces=cleft_bm.faces)
    ann_cleft = create_obj_from_bm("Annular_Cleft_Core", cleft_bm, [mats["annular_cleft"]])
    ann_cleft.location = (tear_pt.x, tear_pt.y, tear_pt.z + 0.004)
    ann_cleft.rotation_euler = (0.08, -0.06, 0.22)

    # Bilobed Extruded Nucleus Pulposus extracted in Stage 4 (auth 86..106)
    hern_bm = bmesh.new()
    bmesh.ops.create_icosphere(hern_bm, subdivisions=3, radius=1.0)
    for v in hern_bm.verts:
        ux, uy, uz = v.co.x, v.co.y, v.co.z
        s = clamp01((uz + 1.0) * 0.5)
        ang = math.atan2(uy, ux)
        neck_pinch = 1.0 - 0.58 * math.exp(-(((s - 0.26) / 0.14) ** 2))
        lobe = 1.0 + 0.14 * math.sin(2.0 * ang + 0.6) + 0.07 * math.cos(3.0 * ang + 1.1) + 0.06 * math.cos(4.0 * s)
        r_prof = (0.044 * (1.0 - s) + 0.116 * math.sin(math.pow(max(0.05, s), 0.72) * math.pi)) * neck_pinch * lobe
        v.co.x = ux * r_prof * 1.20 + (s * s) * 0.024
        v.co.y = uy * r_prof * 0.94 + (s * s) * 0.014
        v.co.z = -0.012 + s * 0.145
    bmesh.ops.recalc_face_normals(hern_bm, faces=hern_bm.faces)
    hernia = create_obj_from_bm("Herniated_Disc_Fragment", hern_bm, [mats["hernia"]])
    key_xform(hernia, 1, loc=tuple(tear_pt), rot=(0.06, -0.05, 0.22), scale=(1.0, 1.0, 1.0))
    key_xform(hernia, 86, loc=tuple(tear_pt), rot=(0.06, -0.05, 0.22), scale=(1.0, 1.0, 1.0))
    key_xform(hernia, 102, loc=(tear_pt.x + 0.02, tear_pt.y + 0.09, tear_pt.z + 0.26), rot=(0.24, -0.18, 0.35), scale=(0.86, 0.86, 0.86))
    key_xform(hernia, 108, loc=(tear_pt.x + 0.04, tear_pt.y + 0.14, tear_pt.z + 0.42), rot=(0.30, -0.22, 0.42), scale=(0.001, 0.001, 0.001))
    key_xform(hernia, 144, loc=(tear_pt.x + 0.04, tear_pt.y + 0.14, tear_pt.z + 0.42), rot=(0.30, -0.22, 0.42), scale=(0.001, 0.001, 0.001))

    # Traversing S1 nerve root — ONE continuous sleeve, not a cut-off rod: it leaves the thecal sac
    # under the intact cranial lamina edge (medial), tents over the herniation, and runs caudolaterally
    # into the S1 foramen under the sacrum. Both ends stay buried under bone so nothing ends in mid-air.
    # The root retractor pulls only the middle medially (shape key "Retract"); after the fragment is
    # out the root settles into the decompressed bed ("Settle"). Ends never move.
    # Thecal (dural) sac fills the canal medial to the root — without it the root hung over an
    # empty 2 cm-deep canal. Flattened oval tube, both ends buried under L5 / sacral lamina.
    sac_ctrl = [Vector((-0.62, -0.03, -0.10)), Vector((-0.30, -0.03, -0.08)), Vector((-0.05, -0.03, -0.07)),
                Vector((0.12, -0.03, -0.03)), Vector((0.30, -0.03, -0.03)), Vector((0.55, -0.03, -0.12))]
    sac_path = catmull_rom_path(sac_ctrl, 14)
    sac_r = [0.10 if q.x < 0.25 else max(0.07, 0.10 - (q.x - 0.25) * 0.10) for q in sac_path]
    sac_bm, sac_rings = tube_along_path(sac_path, sac_r, n_segs=28)
    sac = create_obj_from_bm("Thecal_Sac", sac_bm, [mats["dura"]])
    for ring_vi, ctr in sac_rings:
        for vi in ring_vi:
            co = sac.data.vertices[vi].co
            co.z = ctr.z + (co.z - ctr.z) * 0.70
    sac.data.update()
    add_open_shapekey(sac, lambda co: Vector((0.0, -0.03 * math.exp(-(((co.x - 0.10) / 0.20) ** 2)), 0.0)), key_name="Retract")
    key_shape(sac, [(1, 0.0), (52, 0.0), (74, 1.0), (106, 1.0), (118, 0.0), (144, 0.0)], key_name="Retract")

    root_ctrl = [
        Vector((-0.16, -0.02, -0.09)),                       # deep inside the sac
        Vector((-0.05, 0.03, -0.06)),
        Vector((0.03, 0.07, 0.00)),                          # dural root sleeve leaves the lateral sac wall
        Vector((0.10, 0.095, 0.09)),
        Vector((0.17, 0.12, 0.155)),                         # tented over the herniation apex
        Vector((0.25, 0.15, 0.10)),
        Vector((0.40, 0.20, -0.04)),                         # under the S1 lamina edge
        Vector((0.56, 0.25, -0.12)),                         # into the S1 foramen
    ]
    root_path = catmull_rom_path(root_ctrl, 18)
    # Flared dural root sleeve where it branches off the sac, tapering to the root proper.
    root_r = [0.034 - 0.005 * (i / (len(root_path) - 1)) + 0.022 * smoothstep(0.07, -0.04, q.x) for i, q in enumerate(root_path)]
    root_bm, root_rings = tube_along_path(root_path, root_r, n_segs=18)
    root_seg = create_obj_from_bm("Traversing_Nerve_Root_Segment", root_bm, [mats["nerve_risk"]])

    RET_X, RET_W, RET_DY, RET_DZ = 0.12, 0.17, -0.085, -0.035
    SET_X, SET_W, SET_DY, SET_DZ = 0.20, 0.17, -0.020, -0.090
    bell = lambda x, c, w: math.exp(-(((x - c) / w) ** 2))
    root_seg.shape_key_add(name="Basis", from_mix=False)
    for kname, (c, w, dy, dz) in (("Retract", (RET_X, RET_W, RET_DY, RET_DZ)), ("Settle", (SET_X, SET_W, SET_DY, SET_DZ))):
        sk = root_seg.shape_key_add(name=kname, from_mix=False)
        for ring_vi, ctr in root_rings:
            b = bell(ctr.x, c, w)
            d = Vector((0.0, dy * b, dz * b))
            for vi in ring_vi:
                sk.data[vi].co = root_seg.data.vertices[vi].co + d
    key_shape(root_seg, [(1, 0.0), (52, 0.0), (74, 1.0), (106, 1.0), (118, 0.0), (144, 0.0)], key_name="Retract")
    key_shape(root_seg, [(1, 0.0), (104, 0.0), (118, 1.0), (144, 1.0)], key_name="Settle")

    def root_at(x: float, retract: float = 0.0) -> Vector:
        p = min(root_path, key=lambda q: abs(q.x - x)).copy()
        b = bell(p.x, RET_X, RET_W)
        return p + Vector((0.0, RET_DY * b * retract, RET_DZ * b * retract))

    # Root retractor blade sits on the LATERAL side of the root and pulls it medially; it never cuts through.
    r_rest, r_held = root_at(0.08), root_at(0.08, 1.0)
    mret_bm = bmesh.new()
    bmesh.ops.create_cube(mret_bm, size=1.0, matrix=Matrix.Translation((0.0, -0.35, 0.36)) @ Matrix.Diagonal((0.024, 0.72, 0.020, 1.0)))
    bmesh.ops.create_cube(mret_bm, size=1.0, matrix=Matrix.Translation((0.0, -0.01, 0.16)) @ Matrix.Diagonal((0.038, 0.016, 0.42, 1.0)))
    mret = create_obj_from_bm("Micro_Root_Retractor", mret_bm, [mats["steel"]])
    lat = 0.036 + 0.008 + 0.012 + 0.01   # root radius + half blade + gap, blade centre is local y -0.01
    key_xform(mret, 1, loc=(0.08, r_rest.y + lat, 0.70), scale=(0.001, 0.001, 0.001))
    key_xform(mret, 50, loc=(0.08, r_rest.y + lat, 0.40), scale=(0.001, 0.001, 0.001))
    key_xform(mret, 56, loc=(0.08, r_rest.y + lat, r_rest.z - 0.03), scale=(1.0, 1.0, 1.0))
    key_xform(mret, 74, loc=(0.08, r_held.y + lat, r_held.z - 0.03), scale=(1.0, 1.0, 1.0))
    key_xform(mret, 106, loc=(0.08, r_held.y + lat, r_held.z - 0.03), scale=(1.0, 1.0, 1.0))
    key_xform(mret, 114, loc=(0.08, r_held.y + lat + 0.04, 0.56), scale=(0.001, 0.001, 0.001))
    key_xform(mret, 144, loc=(0.08, r_held.y + lat + 0.04, 0.56), scale=(0.001, 0.001, 0.001))
    root_hint = root_at(tear_pt.x, 1.0)

    build_unbroken_preincision_skin("Lumbar_Skin_Intact_Pre", Vector((field_c.x, field_c.y, 0.0)), 1.38, 1.06, 0.61, 0.030, mats["skin"], end_auth=4)

    # Continuous drape-sealed lumbar layers (0.000 gap @ Frame 1!)
    skin_sheet = build_continuous_incision_sheet(
        "Lumbar_Skin_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.38, outer_y=1.06, inc_hx=inc_hx, z_base=0.61, thick=0.030, open_shift_y=0.42,
        mat_top=mats["skin"], mat_edge=mats["dermis_edge"], y_inc_fn=y_inc,
    )
    fat_sheet = build_continuous_incision_sheet(
        "Lumbar_Fat_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.36, outer_y=1.04, inc_hx=inc_hx * 0.96, z_base=0.56, thick=0.028, open_shift_y=0.39,
        mat_top=mats["fat"], y_inc_fn=y_inc,
    )
    fasc_sheet = build_continuous_incision_sheet(
        "Lumbar_Fascia_Sheet", Vector((field_c.x, field_c.y, 0.0)),
        outer_x=1.34, outer_y=1.02, inc_hx=inc_hx * 0.92, z_base=0.51, thick=0.022, open_shift_y=0.36,
        mat_top=mats["fascia"], y_inc_fn=y_inc,
    )
    key_shape(skin_sheet, [(1, 0.0), (10, 0.02), (32, 1.0), (118, 1.0), (132, 0.015), (144, 0.015)])
    key_shape(fat_sheet, [(1, 0.0), (14, 0.01), (36, 0.98), (116, 0.98), (128, 0.0), (144, 0.0)])
    key_shape(fasc_sheet, [(1, 0.0), (18, 0.0), (40, 0.96), (112, 0.96), (124, 0.0), (144, 0.0)])

    scalpel = build_scalpel_obj("Lumbar_Scalpel", mats)
    key_xform(scalpel, 1, loc=(field_c.x - inc_hx, field_c.y, 0.76), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, 3, loc=(field_c.x - inc_hx * 0.88, field_c.y, 0.625), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 13, loc=(field_c.x + inc_hx * 0.88, field_c.y, 0.625), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 18, loc=(field_c.x + inc_hx, field_c.y, 0.86), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, 144, loc=(field_c.x + inc_hx, field_c.y, 0.86), scale=(0.001, 0.001, 0.001))

    scar = build_incision_scar_line("Lumbar_Incision_Line", field_c, y_inc, inc_hx, 0.638, mats)
    key_xform(scar, 1, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 6, scale=(0.55, 1.0, 1.0))
    key_xform(scar, 13, scale=(1.0, 1.0, 1.0))
    key_xform(scar, 20, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 128, scale=(0.001, 0.001, 0.001))
    key_xform(scar, 133, scale=(1.0, 1.0, 1.0))
    key_xform(scar, 144, scale=(1.0, 1.0, 1.0))

    # Stage 5 Closure: 8 interrupted nylon sutures closing midline lumbar wound
    build_closure_stitches(
        "Lumbar_Suture", field_c, y_inc, inc_hx, 0.636, mats,
        style="suture", count=8, start_auth=122, end_auth=136,
    )

    for rname, sgn in (("Lumbar_Retractor_R", 1), ("Lumbar_Retractor_L", -1)):
        ret = build_retractor_blade(rname, sgn, mats, width=0.26, depth=0.22)
        key_xform(ret, 1, loc=(field_c.x, field_c.y + sgn * 0.12, 0.78), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 18, loc=(field_c.x, field_c.y + sgn * 0.14, 0.65), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 42, loc=(field_c.x, field_c.y + sgn * 0.41, 0.63), rot=(-sgn * 0.06, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 108, loc=(field_c.x, field_c.y + sgn * 0.41, 0.63), rot=(-sgn * 0.06, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 120, loc=(field_c.x, field_c.y + sgn * 0.16, 0.80), rot=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 144, loc=(field_c.x, field_c.y + sgn * 0.16, 0.80), scale=(0.001, 0.001, 0.001))

    l_bed = bmesh.new()
    bmesh.ops.create_cube(l_bed, size=1.0, matrix=Matrix.Translation((field_c.x, 0.0, -0.45)) @ Matrix.Diagonal((2.8, 2.2, 0.12, 1.0)))
    create_obj_from_bm("Lumbar_Floor_Bed", l_bed, [mats["muscle_c"]])

    build_or_backdrop((field_c.x, field_c.y, 0.0), z_floor=-0.68, size_xy=(6.0, 4.2), mats=mats)
    build_fenestrated_drape("Lumbar_Drape", (field_c.x, field_c.y, 0.0), drape_hx, drape_hy, z_top=0.64, mats=mats, outer=4.4)

    cam, _ = setup_or_studio(bpy.context.scene, (0.14, 0.08, 0.06))
    cam.data.lens = 38.0
    key_xform(cam, 1, loc=(0.14, -0.68, 2.52))
    key_xform(cam, 62, loc=(0.14, -0.58, 2.34))
    key_xform(cam, 144, loc=(0.14, -0.64, 2.46))

    track_specs = [
        {"id": "erector", "en": "Erector spinae muscle", "ko": "척주세움근", "cls": "muscle", "part": "right-erector-spinae-muscle", "risk": False, "appear": [0.20, 0.78], "ref_u": 0.58,
         "obj_names": ["Right_Erector_Spinae"], "hint_pt": Vector((-0.12, 0.34, 0.20)), "hint_w": 5.5,
         "pt_fn": lambda f: Vector((0.02, 0.42, 0.22))},
        {"id": "lamina_l5", "en": "Vertebra L5 (Lamina)", "ko": "제5요추 후궁", "cls": "bone", "part": "vertebra-l5", "risk": False, "appear": [0.20, 0.78], "ref_u": 0.58,
         "obj_names": ["Vert_L5"], "hint_pt": Vector((0.02, 0.06, 0.22)),
         "pt_fn": lambda f: Vector((0.02, 0.06, 0.22))},
        {"id": "dura", "en": "Spinal dura / Cauda equina", "ko": "척수경막 · 말총", "cls": "nerve", "part": "cauda-equina", "risk": True, "appear": [0.22, 0.78], "ref_u": 0.58,
         "obj_names": ["Thecal_Sac", "Cauda_Equina", "Spinal_Dura"], "hint_pt": Vector((0.16, -0.02, 0.08)),
         "pt_fn": lambda f: Vector((0.16, -0.02, 0.08))},
        {"id": "nerve_root", "en": "L5 / S1 Nerve root", "ko": "요추 신경근 · ⚠ 견인 감압", "cls": "nerve", "part": "right-posterior-root-of-spinal-nerve", "risk": True, "appear": [0.28, 0.78], "ref_u": 0.58,
         "obj_names": ["Traversing_Nerve_Root_Segment", "Spinal_Nerve_Root"], "hint_pt": root_hint, "hint_w": 5.0,
         "pt_fn": lambda f, p=root_hint: p},
        {"id": "hernia", "en": "Herniated disc (L5–S1)", "ko": "탈출 수핵 조각", "cls": "bone", "part": "intervertebral-disc-l5-s1", "risk": False, "appear": [0.24, 0.66], "ref_u": 0.54,
         "obj_names": ["Herniated_Disc_Fragment"], "hint_pt": tear_pt,
         "pt_fn": lambda f, tp=tear_pt: Vector((tp.x, tp.y, tp.z + 0.04))},
        {"id": "lumbar_a", "en": "Lumbar vessels", "ko": "요추 분절 동·정맥", "cls": "artery", "part": "right-lumbar-arteries", "risk": True, "appear": [0.24, 0.78], "ref_u": 0.58,
         "obj_names": ["Lumbar_Arteries"], "hint_pt": Vector((-0.38, 0.24, -0.04)),
         "pt_fn": lambda f: Vector((-0.38, 0.24, -0.04))},
    ]
    return OUT_DIR / "lumbar-microdiscectomy.mp4", OUT_DIR / "lumbar-microdiscectomy-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Cycles OPTIX GPU Render + Camera Tracking Export + FFMPEG Encode
# ──────────────────────────────────────────────────────────────────────
def configure_cycles_gpu(scene: bpy.types.Scene, is_preview: bool = False) -> str:
    # 4.x: AgX rolls the surgical-lamp hot spots off smoothly and desaturates them instead of
    # skewing hue (Filmic pushed wet highlights toward cyan/yellow); 3.x keeps Filmic.
    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = AGX_LOOK
        scene.view_settings.exposure = EXPOSURE_AGX
    except TypeError:
        scene.view_settings.view_transform = "Filmic"
        scene.view_settings.look = "Medium High Contrast"
        scene.view_settings.exposure = -0.45
    if is_preview:
        scene.render.image_settings.file_format = "PNG"
        scene.render.image_settings.color_mode = "RGB"
        scene.render.image_settings.compression = 15
    else:
        scene.render.image_settings.file_format = "JPEG"
        scene.render.image_settings.color_mode = "RGB"
        scene.render.image_settings.quality = 97
    scene.render.resolution_x = RES_X
    scene.render.resolution_y = RES_Y
    scene.render.resolution_percentage = 100
    scene.render.use_persistent_data = True

    prefs = bpy.context.preferences.addons["cycles"].preferences
    # 4.1+: OpenImageDenoise runs on the GPU and keeps fine tissue texture better than the
    # OptiX denoiser at final quality, so prefer it there; 3.x keeps OptiX denoising.
    oidn_gpu = hasattr(scene.cycles, "denoising_use_gpu") and DENOISER != "optix"
    for backend, denoiser in (("OPTIX", "OPENIMAGEDENOISE" if oidn_gpu else "OPTIX"), ("CUDA", "OPENIMAGEDENOISE")):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == backend]
            if gpus:
                for d in prefs.devices:
                    d.use = (d.type == backend)
                scene.render.engine = "CYCLES"
                scene.cycles.device = "GPU"
                scene.cycles.samples = SAMPLES
                scene.cycles.use_adaptive_sampling = True
                scene.cycles.adaptive_threshold = 0.02
                scene.cycles.adaptive_min_samples = max(8, SAMPLES // 4)
                scene.cycles.use_denoising = True
                scene.cycles.denoiser = denoiser
                if hasattr(scene.cycles, "denoising_input_passes"):
                    scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
                if hasattr(scene.cycles, "denoising_prefilter"):
                    scene.cycles.denoising_prefilter = "ACCURATE"
                if denoiser == "OPENIMAGEDENOISE" and oidn_gpu:
                    scene.cycles.denoising_use_gpu = True
                    if hasattr(scene.cycles, "denoising_quality"):
                        scene.cycles.denoising_quality = OIDN_QUALITY
                if hasattr(scene.cycles, "use_light_tree"):
                    scene.cycles.use_light_tree = True
                # Fixed seed: identical noise pattern frame to frame -> no denoiser shimmer.
                scene.cycles.use_animated_seed = False
                scene.cycles.sample_clamp_indirect = 4.0
                scene.cycles.max_bounces = 4
                scene.cycles.diffuse_bounces = 2
                scene.cycles.glossy_bounces = 2
                scene.cycles.transmission_bounces = 2
                scene.cycles.transparent_max_bounces = 4
                scene.cycles.caustics_reflective = False
                scene.cycles.caustics_refractive = False
                print(f"[cinema] Cycles GPU ready: {backend} ({gpus[0].name}), {SAMPLES} spp + {denoiser} ({RES_X}x{RES_Y})")
                return backend
        except Exception as exc:
            print(f"[cinema] {backend} unavailable: {exc}")

    try:
        scene.render.engine = "BLENDER_EEVEE_NEXT"  # 4.2-4.x
    except TypeError:
        scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 24
    if hasattr(scene.eevee, "use_gtao"):
        scene.eevee.use_gtao = True
    print(f"[cinema] Falling back to {scene.render.engine}")
    return "EEVEE"


def extract_camera_tracks(scene: bpy.types.Scene, track_specs: list[dict]) -> list[dict]:
    cam = scene.camera
    out = []
    picked_2d: list[tuple[float, float]] = []
    anchors: list[tuple[str, int] | None] = []

    for sp in track_specs:
        out.append({
            "id": sp["id"],
            "en": sp["en"],
            "ko": sp["ko"],
            "cls": sp["cls"],
            "part": sp["part"],
            "risk": bool(sp["risk"]),
            "appear": [round(float(sp["appear"][0]), 2), round(float(sp["appear"][1]), 2)],
            "track": [],
        })
        obj_names = [n for n in (sp.get("obj_names") or []) if bpy.data.objects.get(n)]
        target_set = set(obj_names)
        if not obj_names:
            anchors.append(None)
            print(f"[track] {sp['id']}: NO_OBJ_FALLBACK")
            continue

        a0, a1 = float(sp["appear"][0]), float(sp["appear"][1])
        ref_u = float(sp["ref_u"]) if sp.get("ref_u") is not None else (
            min(0.88, max(a0 + 0.14, 0.72)) if a1 >= 0.98 else (a0 + a1) * 0.5
        )
        ref_fr = max(1, min(FRAME_END, round(1 + (FRAME_END - 1) * ref_u)))
        scene.frame_set(ref_fr)
        bpy.context.view_layer.update()
        deps = bpy.context.evaluated_depsgraph_get()
        cam_loc = cam.matrix_world.translation.copy()
        hint_pt = sp.get("hint_pt")

        best_vis = None
        best_wide = None
        best_near = None

        for oname in obj_names:
            obj = bpy.data.objects[oname]
            eobj = obj.evaluated_get(deps)
            if min(eobj.scale) < 0.05:
                continue
            emesh = eobj.to_mesh()
            try:
                polys = emesh.polygons
                n_polys = len(polys)
                if n_polys == 0:
                    continue
                stride = max(1, n_polys // 5000)
                mw = eobj.matrix_world
                mw3 = mw.to_3x3()
                for pidx in range(0, n_polys, stride):
                    poly = polys[pidx]
                    wpt = mw @ poly.center
                    to_cam = cam_loc - wpt
                    d_cam = to_cam.length
                    if d_cam < 1e-4:
                        continue
                    wnorm = (mw3 @ poly.normal).normalized()
                    facing = wnorm.dot(to_cam / d_cam)
                    co = world_to_camera_view(scene, cam, wpt)
                    px = float(co.x) * 100.0
                    py = (1.0 - float(co.y)) * 100.0

                    if co.z > 0 and 6.0 <= px <= 94.0 and 6.0 <= py <= 86.0:
                        nd = (wpt - hint_pt).length if hint_pt is not None else 0.0
                        if best_near is None or nd < best_near[0]:
                            best_near = (nd, oname, pidx, px, py)

                    if facing < 0.01 or co.z <= 0 or not (7.0 <= px <= 93.0 and 7.0 <= py <= 82.0):
                        continue

                    ray_dir = (wpt - cam_loc) / d_cam
                    hit, hloc, _, _, hobj, _ = scene.ray_cast(deps, cam_loc, ray_dir)
                    if not (hit and hobj and hobj.name in target_set and (hloc - wpt).length <= 0.08):
                        continue

                    score = facing * 2.0
                    if hint_pt is not None:
                        score -= float(sp.get("hint_w", 2.0)) * (wpt - hint_pt).length
                    score -= 0.012 * abs(px - 50.0) + 0.012 * abs(py - 44.0)
                    for ox, oy in picked_2d:
                        d2 = math.hypot(px - ox, py - oy)
                        if d2 < 7.5:
                            score -= 3.5 * (7.5 - d2) / 7.5
                    cand = (score, oname, pidx, px, py)
                    if best_wide is None or score > best_wide[0]:
                        best_wide = cand
                    if 10.0 <= px <= 90.0 and 8.0 <= py <= 75.5:
                        if best_vis is None or score > best_vis[0]:
                            best_vis = cand
            finally:
                eobj.to_mesh_clear()

        chosen = best_vis or best_wide
        if chosen is not None:
            _, oname, pidx, px, py = chosen
            anchors.append((oname, pidx))
            picked_2d.append((px, py))
            print(f"[track] {sp['id']}: VISIBLE on {oname}[{pidx}] @ u={ref_u:.2f} -> ({px:.1f}%, {py:.1f}%)")
        elif best_near is not None:
            _, oname, pidx, px, py = best_near
            anchors.append((oname, pidx))
            picked_2d.append((px, py))
            print(f"[track] {sp['id']}: OCCLUDED_FALLBACK on {oname}[{pidx}] @ u={ref_u:.2f} -> ({px:.1f}%, {py:.1f}%)")
        else:
            anchors.append(None)
            print(f"[track] {sp['id']}: PT_FN_FALLBACK")

    raw: list[list[tuple[float, float, float]]] = [[] for _ in track_specs]
    for fr in TRACK_FRAMES:
        scene.frame_set(fr)
        bpy.context.view_layer.update()
        deps = bpy.context.evaluated_depsgraph_get()
        # Presented-frame time: the web overlay reads video.currentTime / duration, and frame
        # ``fr`` is on screen for t in [(fr-1)/FPS, fr/FPS) -> u = (fr-1)/FRAME_END.
        u = (fr - 1) / FRAME_END
        by_obj: dict[str, list[int]] = {}
        for idx_s, anch in enumerate(anchors):
            if anch is not None:
                by_obj.setdefault(anch[0], []).append(idx_s)
        pts: dict[int, Vector] = {}
        for oname, idxs in by_obj.items():
            obj = bpy.data.objects.get(oname)
            if obj is None:
                continue
            eobj = obj.evaluated_get(deps)
            emesh = eobj.to_mesh()
            try:
                for idx_s in idxs:
                    pidx = anchors[idx_s][1]
                    if pidx < len(emesh.polygons):
                        pts[idx_s] = eobj.matrix_world @ emesh.polygons[pidx].center
            finally:
                eobj.to_mesh_clear()
        for idx_s, sp in enumerate(track_specs):
            pt = pts.get(idx_s)
            if pt is None:
                pt = sp["pt_fn"](fr)
            co = world_to_camera_view(scene, cam, pt)
            px = max(4.0, min(96.0, float(co.x) * 100.0))
            py = max(6.0, min(94.0, (1.0 - float(co.y)) * 100.0))
            raw[idx_s].append((u, px, py))

    for idx_s, samples in enumerate(raw):
        kept = simplify_track(samples, TRACK_TOL_PX)
        trk = [[round(t, 4), round(x, 2), round(y, 2)] for t, x, y in kept]
        err = track_max_error_px(trk, samples)
        out[idx_s]["track"] = trk
        out[idx_s]["track_check"] = {"frames": len(samples), "keys": len(trk), "max_err_px": round(err, 3)}
        print(f"[track] {out[idx_s]['id']}: {len(samples)} frames -> {len(trk)} keys, max err {err:.3f}px")
    return out


def _err_px(ax: float, ay: float, bx: float, by: float) -> float:
    return math.hypot((ax - bx) * RES_X / 100.0, (ay - by) * RES_Y / 100.0)


def simplify_track(samples: list[tuple[float, float, float]], tol_px: float) -> list[tuple[float, float, float]]:
    """Ramer-Douglas-Peucker over time: keep the fewest samples whose linear interpolation
    stays within ``tol_px`` (output-resolution pixels) of every rendered frame."""
    n = len(samples)
    if n <= 2:
        return list(samples)
    keep = [False] * n
    keep[0] = keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        i, j = stack.pop()
        t0, x0, y0 = samples[i]
        t1, x1, y1 = samples[j]
        span = max(1e-9, t1 - t0)
        worst, wk = -1.0, -1
        for k in range(i + 1, j):
            tk, xk, yk = samples[k]
            f = (tk - t0) / span
            e = _err_px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, xk, yk)
            if e > worst:
                worst, wk = e, k
        if worst > tol_px and wk > 0:
            keep[wk] = True
            stack.append((i, wk))
            stack.append((wk, j))
    return [smp for smp, kp in zip(samples, keep) if kp]


def interp_track(track: list[list[float]], u: float) -> tuple[float, float]:
    """Same piecewise-linear lookup as interpTrackPoint() in docs/atlas3d-app.js."""
    if len(track) == 1 or u <= track[0][0]:
        return track[0][1], track[0][2]
    if u >= track[-1][0]:
        return track[-1][1], track[-1][2]
    for a, b in zip(track, track[1:]):
        if u <= b[0]:
            f = (u - a[0]) / max(1e-5, b[0] - a[0])
            return a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f
    return track[-1][1], track[-1][2]


def track_max_error_px(track: list[list[float]], samples: list[tuple[float, float, float]]) -> float:
    """Worst pixel distance, over every rendered frame, between the stored (rounded) web track
    and the exact per-frame 3D projection."""
    worst = 0.0
    for u, x, y in samples:
        ix, iy = interp_track(track, round(u, 4))
        worst = max(worst, _err_px(ix, iy, x, y))
    return worst


def find_ffmpeg() -> str:
    ff = shutil.which("ffmpeg")
    if ff:
        return ff
    winget = Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft" / "WinGet" / "Links" / "ffmpeg.exe"
    if winget.exists():
        return str(winget)
    raise RuntimeError("ffmpeg not found on PATH or WinGet Links")


CASE_SLUGS = {
    "supracondylar": "supracondylar-crpp",
    "supracondylar_open": "supracondylar-orif-open",
    "femoral_neck": "femoral-neck-hemiarthroplasty",
    "lumbar_disc": "lumbar-microdiscectomy",
}


def encode_case_media(
    name: str,
    case_frames: Path,
    mp4_path: Path,
    poster_path: Path,
    encode_mp4: bool = True,
) -> None:
    ff = find_ffmpeg()
    p_fr = _kf(POSTER_AUTH_FRAME.get(name, 100))
    poster_src = case_frames / f"frame_{p_fr:04d}.jpg"
    if not poster_src.exists():
        poster_src = case_frames / f"frame_{FRAME_END:04d}.jpg"
    if poster_src.exists():
        subprocess.run([ff, "-y", "-i", str(poster_src), str(poster_path)], check=True)
        print(f"[cinema] poster saved (@ frame {p_fr}, u={(p_fr - 1) / FRAME_END:.4f}): {poster_path}")

    if encode_mp4:
        gop = max(1, FPS // 2)
        cmd = [
            ff, "-y",
            "-framerate", str(FPS),
            "-i", str(case_frames / "frame_%04d.jpg"),
            "-c:v", "libx264",
            "-profile:v", "high",
            "-level", "4.1",
            "-pix_fmt", "yuv420p",
            "-g", str(gop),
            "-keyint_min", str(gop),
            "-sc_threshold", "0",
            "-bf", "2",
            "-tune", "fastdecode",
            "-crf", str(CRF),
            "-preset", "slow",
            "-movflags", "+faststart",
            str(mp4_path),
        ]
        subprocess.run(cmd, check=True)
        sz = mp4_path.stat().st_size
        print(f"[cinema] encoded MP4 ({FPS}fps, g={gop}): {mp4_path} ({sz / 1024:.1f} KB)")


def run_case(name: str, builder, args: argparse.Namespace) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    args.frames_dir.mkdir(parents=True, exist_ok=True)
    if args.encode_only:
        slug = CASE_SLUGS[name]
        case_frames = args.frames_dir / name
        if not (case_frames / "frame_0001.jpg").exists():
            raise FileNotFoundError(f"missing rendered frames under {case_frames}")
        encode_case_media(
            name,
            case_frames,
            OUT_DIR / f"{slug}.mp4",
            OUT_DIR / f"{slug}-poster.png",
            encode_mp4=not args.no_encode,
        )
        return
    mp4_path, poster_path, track_specs = builder({})
    scene = bpy.context.scene
    print(f"[cinema] fibre axes set on {assign_fiber_axes()} tissue meshes")
    if args.tracks_only:
        scene.render.resolution_x = RES_X
        scene.render.resolution_y = RES_Y
        scene.render.resolution_percentage = 100
    else:
        configure_cycles_gpu(scene, is_preview=args.preview_only)

    tracks = extract_camera_tracks(scene, track_specs)
    worst = max((t["track_check"]["max_err_px"] for t in tracks), default=0.0)
    if worst > 1.0:
        raise RuntimeError(f"{name}: web track deviates {worst:.2f}px (> 1px) from the 3D projection")
    p_fr = _kf(POSTER_AUTH_FRAME.get(name, 100))
    bundle = {
        "case": name,
        "video": f"assets/atlas3d/blender/{CASE_SLUGS[name]}.mp4",
        "fps": FPS,
        "frames": FRAME_END,
        "duration": round(FRAME_END / FPS, 3),
        "poster_frame": p_fr,
        "poster_t": round((p_fr - 1) / FRAME_END, 4),
        "res": [RES_X, RES_Y],
        "max_err_px": worst,
        "annotations": tracks,
    }
    tracks_path = args.frames_dir / f"{name}_tracks.json"
    tracks_path.write_text(json.dumps(bundle, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"[cinema] wrote tracks ({len(tracks)} labels, worst {worst:.3f}px): {tracks_path}")

    if args.tracks_only:
        return

    if args.preview_only:
        fr = max(1, min(FRAME_END, args.preview_frame))
        pv_path = args.frames_dir / f"preview_{name}_f{fr:02d}.png"
        scene.frame_set(fr)
        scene.render.filepath = str(pv_path)
        bpy.ops.render.render(write_still=True)
        print(f"[cinema] preview saved: {pv_path}")
        return

    case_frames = args.frames_dir / name
    if case_frames.exists():
        shutil.rmtree(case_frames)
    case_frames.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(case_frames / "frame_")
    print(f"[cinema] rendering {name}: {FRAME_END} frames @ {RES_X}x{RES_Y}...")
    bpy.ops.render.render(animation=True)

    encode_case_media(name, case_frames, mp4_path, poster_path, encode_mp4=not args.no_encode)


CASES = {
    "supracondylar": build_case_supracondylar,
    "supracondylar_open": build_case_supracondylar_open,
    "femoral_neck": build_case_femoral_neck,
    "lumbar_disc": build_case_lumbar_disc,
}


def main() -> None:
    global RES_X, RES_Y, SAMPLES, FPS, FRAME_END, TRACK_FRAMES, CRF, SSS_MODE, EXPOSURE_AGX, DENOISER
    args = parse_args()
    SSS_MODE = args.sss
    DENOISER = args.denoiser
    if args.exposure is not None:
        EXPOSURE_AGX = args.exposure
    print(f"[cinema] Blender {bpy.app.version_string}, Principled {'v2' if BSDF_V2 else 'v1'}, SSS mode {SSS_MODE}")
    if args.crf > 0:
        CRF = args.crf
    if args.res_x > 0:
        RES_X = args.res_x
    if args.res_y > 0:
        RES_Y = args.res_y
    if args.samples > 0:
        SAMPLES = args.samples
    if args.fps > 0:
        FPS = args.fps
    if args.frames > 0:
        FRAME_END = args.frames
    if args.fps > 0 or args.frames > 0:
        TRACK_FRAMES = list(range(1, FRAME_END + 1))
    targets = list(CASES.keys()) if args.case == "all" else [args.case]
    for name in targets:
        run_case(name, CASES[name], args)


if __name__ == "__main__":
    main()
