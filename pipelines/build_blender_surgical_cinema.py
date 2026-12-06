"""build_blender_surgical_cinema.py — Blender 3.6+ Cycles OPTIX GPU 수술 3D 시네마 렌더러.

실제 MedKOS 3D 아틀라스 해부 메쉬(o3d-upper-limb / o3d-gluteal-thigh / zanat-spine)를
수술실 실제 자세(앙와위 팔받침대·측와위·복와위)와 관절 굴곡(팔꿈치 25°→105°→50°, 고관절 35° 굴곡)에 맞춰
배치하고, 다층 조직·근육·신경·혈관·기구 애니메이션을 Cycles GPU(OPTIX/CUDA)로 렌더링한다.
또한 각 프레임 카메라 투영(world_to_camera_view)으로 주변 근육·신경·혈관의 2D 추적 좌표 JSON을 추출한다.

사용 예:
  blender.exe --background --python pipelines/build_blender_surgical_cinema.py -- --case all --preview-only
  blender.exe --background --python pipelines/build_blender_surgical_cinema.py -- --case supracondylar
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

FPS = 15
FRAME_END = 75   # 5.0s @ 15fps
TIMELINE_AUTH = 144
SCALE = 0.01     # 100 mm -> 1.0 Blender m
RES_X = 1920
RES_Y = 1080
SAMPLES = 8

TRACK_FRAMES = [1, 11, 21, 32, 43, 54, 65, 75]


def _kf(fr: int) -> int:
    return 1 if fr <= 1 else max(1, min(FRAME_END, round(fr * FRAME_END / TIMELINE_AUTH)))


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
    ap.add_argument("--preview-frame", type=int, default=124)
    ap.add_argument("--res-x", type=int, default=0)
    ap.add_argument("--res-y", type=int, default=0)
    ap.add_argument("--samples", type=int, default=0)
    ap.add_argument("--no-encode", action="store_true")
    ap.add_argument("--tracks-only", action="store_true")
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
            v.co.z -= 0.04 * w  # slight posterior compression under retractor
    mesh.update()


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


def key_shape(obj: bpy.types.Object, pairs: list[tuple[int, float]]) -> None:
    sk = obj.data.shape_keys.key_blocks["Open"]
    for fr, val in pairs:
        sk.value = val
        sk.keyframe_insert(data_path="value", frame=_kf(fr))


def add_open_shapekey(obj: bpy.types.Object, shift_fn: Callable[[Vector], Vector]) -> None:
    """Attach a Basis->Open vertex displacement shape key to an extracted anatomical mesh."""
    mesh = obj.data
    obj.shape_key_add(name="Basis", from_mix=False)
    sk = obj.shape_key_add(name="Open", from_mix=False)
    for vi, v in enumerate(mesh.vertices):
        sk.data[vi].co = v.co + shift_fn(v.co)


# ──────────────────────────────────────────────────────────────────────
# Procedural Medical Studio Material Library (Cycles Nodes)
# ──────────────────────────────────────────────────────────────────────
def _set_bsdf(bsdf, name: str, val) -> None:
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = val


def build_cinema_materials() -> dict[str, bpy.types.Material]:
    mats: dict[str, bpy.types.Material] = {}

    # 1. Prepped surgical skin (Betadine amber glow + dermal micro-pores)
    m = bpy.data.materials.new("Skin_Prepped")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 95.0
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.65
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.14
    bump.inputs["Distance"].default_value = 0.004
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[0].color = hex_lin("#d98b5f")
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = hex_lin("#e8a878")
    nt.links.new(tex.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _set_bsdf(bsdf, "Subsurface", 0.22)
    _set_bsdf(bsdf, "Subsurface Color", hex_lin("#d94c38"))
    _set_bsdf(bsdf, "Roughness", 0.44)
    _set_bsdf(bsdf, "Clearcoat", 0.18)
    mats["skin"] = m

    # 2. Translucent anatomical cutaway skin shell (for percutaneous CRPP arm view)
    m = bpy.data.materials.new("Skin_Cutaway")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    _set_bsdf(bsdf, "Base Color", hex_lin("#f2c7a5"))
    _set_bsdf(bsdf, "Roughness", 0.35)
    _set_bsdf(bsdf, "Alpha", 0.16)
    _set_bsdf(bsdf, "IOR", 1.38)
    mats["skin_glass"] = m

    # 3. Subcutaneous adipose lobules (Voronoi F1 bumpy yellow fat + wet gleam)
    m = bpy.data.materials.new("Fat_Lobules")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 62.0
    vor.inputs["Randomness"].default_value = 0.85
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.42
    bump.inputs["Distance"].default_value = 0.008
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.15
    ramp.color_ramp.elements[0].color = hex_lin("#ecc93d")
    ramp.color_ramp.elements[1].position = 0.78
    ramp.color_ramp.elements[1].color = hex_lin("#fae06b")
    nt.links.new(tex.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], ramp.inputs["Fac"])
    nt.links.new(vor.outputs["Distance"], bump.inputs["Height"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _set_bsdf(bsdf, "Subsurface", 0.30)
    _set_bsdf(bsdf, "Subsurface Color", hex_lin("#f59e0b"))
    _set_bsdf(bsdf, "Roughness", 0.22)
    _set_bsdf(bsdf, "Clearcoat", 0.75)
    mats["fat"] = m

    # 4. Fibrous fascia sheet
    m = bpy.data.materials.new("Fascia_Fibrous")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexCoord")
    wav = nt.nodes.new("ShaderNodeTexWave")
    wav.inputs["Scale"].default_value = 18.0
    wav.inputs["Distortion"].default_value = 3.2
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.004
    nt.links.new(tex.outputs["Object"], wav.inputs["Vector"])
    nt.links.new(wav.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _set_bsdf(bsdf, "Base Color", hex_lin("#f0e6da"))
    _set_bsdf(bsdf, "Roughness", 0.30)
    _set_bsdf(bsdf, "Clearcoat", 0.45)
    mats["fascia"] = m

    # 5. Deep Striated Muscle variants (3 rich burgundy-crimson shades for separating neighboring muscles)
    for key, c_dark, c_light, alpha_val in (
        ("muscle_a", "#6e1116", "#a8242b", 1.0),
        ("muscle_b", "#801820", "#be3239", 1.0),
        ("muscle_c", "#5b0e14", "#921f28", 1.0),
        ("muscle_ghost", "#7d171c", "#b52d35", 0.52),
    ):
        m = bpy.data.materials.new(f"Muscle_{key}")
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        tex = nt.nodes.new("ShaderNodeTexCoord")
        wav = nt.nodes.new("ShaderNodeTexWave")
        wav.wave_type = "BANDS"
        wav.bands_direction = "Z"
        wav.inputs["Scale"].default_value = 34.0
        wav.inputs["Distortion"].default_value = 5.5
        wav.inputs["Detail"].default_value = 4.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.32
        bump.inputs["Distance"].default_value = 0.005
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.22
        ramp.color_ramp.elements[0].color = hex_lin(c_dark)
        ramp.color_ramp.elements[1].position = 0.78
        ramp.color_ramp.elements[1].color = hex_lin(c_light)
        nt.links.new(tex.outputs["Object"], wav.inputs["Vector"])
        nt.links.new(wav.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(wav.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
        _set_bsdf(bsdf, "Subsurface", 0.16)
        _set_bsdf(bsdf, "Subsurface Color", hex_lin("#dc2626"))
        _set_bsdf(bsdf, "Roughness", 0.26)
        _set_bsdf(bsdf, "Clearcoat", 0.72)
        if alpha_val < 0.99:
            _set_bsdf(bsdf, "Alpha", alpha_val)
        mats[key] = m

    # 6. Cortical bone & trabecular bone marrow
    m = bpy.data.materials.new("Bone_Cortex_Cinema")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 26.0
    noise.inputs["Detail"].default_value = 6.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.16
    bump.inputs["Distance"].default_value = 0.004
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.2
    ramp.color_ramp.elements[0].color = hex_lin("#dfd0b2")
    ramp.color_ramp.elements[1].position = 0.8
    ramp.color_ramp.elements[1].color = hex_lin("#f5ecd9")
    nt.links.new(tex.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _set_bsdf(bsdf, "Subsurface", 0.08)
    _set_bsdf(bsdf, "Roughness", 0.36)
    _set_bsdf(bsdf, "Clearcoat", 0.20)
    mats["bone"] = m

    m = bpy.data.materials.new("Bone_Marrow_Cinema")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 85.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.55
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = hex_lin("#4a060b")
    ramp.color_ramp.elements[1].color = hex_lin("#9e1922")
    nt.links.new(tex.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], ramp.inputs["Fac"])
    nt.links.new(vor.outputs["Distance"], bump.inputs["Height"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _set_bsdf(bsdf, "Roughness", 0.45)
    _set_bsdf(bsdf, "Clearcoat", 0.65)
    mats["marrow"] = m

    # 7. Rich Artery, Vein & Golden Fascicular Nerve
    for name, c_hex, emit_hex, emit_s, rgh, cc in (
        ("artery", "#c40d1a", "#7f0610", 0.08, 0.16, 0.92),
        ("vein", "#123ba6", "#0b246b", 0.08, 0.18, 0.88),
        ("nerve", "#f5be0b", "#d97706", 0.14, 0.24, 0.55),
        ("nerve_risk", "#fbbf24", "#0284c7", 0.16, 0.24, 0.55),
    ):
        m = bpy.data.materials.new(f"NV_{name}")
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        _set_bsdf(bsdf, "Base Color", hex_lin(c_hex))
        _set_bsdf(bsdf, "Roughness", rgh)
        _set_bsdf(bsdf, "Clearcoat", cc)
        _set_bsdf(bsdf, "Emission", hex_lin(emit_hex))
        _set_bsdf(bsdf, "Emission Strength", emit_s)
        mats[name] = m

    # 8. Woven surgical drape, OR table pad, sterile gauze, stainless steel & titanium prosthesis
    m = bpy.data.materials.new("Drape_Woven")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexCoord")
    wav = nt.nodes.new("ShaderNodeTexWave")
    wav.inputs["Scale"].default_value = 95.0
    wav.inputs["Distortion"].default_value = 0.6
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.18
    nt.links.new(tex.outputs["Object"], wav.inputs["Vector"])
    nt.links.new(wav.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _set_bsdf(bsdf, "Base Color", hex_lin("#0e6270"))
    _set_bsdf(bsdf, "Roughness", 0.88)
    _set_bsdf(bsdf, "Sheen", 0.45)
    mats["drape"] = m

    for k, hx, rgh, met in (
        ("or_table", "#141d29", 0.55, 0.05),
        ("gauze", "#f1f5f9", 0.92, 0.0),
        ("steel", "#dce6f2", 0.16, 0.98),
        ("titanium", "#c8d4e3", 0.12, 0.99),
        ("vloop_blue", "#0ea5e9", 0.24, 0.0),
        ("vloop_gold", "#facc15", 0.24, 0.0),
        ("flavum", "#d4b23c", 0.42, 0.0),
        ("annular_tear", "#6e1b24", 0.42, 0.0),
        ("annular_cleft", "#3d0d14", 0.38, 0.0),
        ("hematoma", "#5b0711", 0.14, 0.0),
    ):
        m = bpy.data.materials.new(f"Mat_{k}")
        m.use_nodes = True
        bsdf = m.node_tree.nodes["Principled BSDF"]
        _set_bsdf(bsdf, "Base Color", hex_lin(hx))
        _set_bsdf(bsdf, "Roughness", rgh)
        _set_bsdf(bsdf, "Metallic", met)
        if k in ("hematoma", "annular_tear", "annular_cleft"):
            _set_bsdf(bsdf, "Clearcoat", 0.45 if k != "hematoma" else 0.65)
        if k in ("vloop_blue", "vloop_gold"):
            _set_bsdf(bsdf, "Emission", hex_lin(hx))
            _set_bsdf(bsdf, "Emission Strength", 0.16)
        mats[k] = m

    # Fibrous lamellar Annulus Fibrosus (intervertebral disc)
    dm = bpy.data.materials.new("Mat_disc")
    dm.use_nodes = True
    dnt = dm.node_tree
    dbsdf = dnt.nodes["Principled BSDF"]
    dtex = dnt.nodes.new("ShaderNodeTexCoord")
    dwav = dnt.nodes.new("ShaderNodeTexWave")
    dwav.wave_type = "RINGS"
    dwav.inputs["Scale"].default_value = 34.0
    dwav.inputs["Distortion"].default_value = 2.4
    dbump = dnt.nodes.new("ShaderNodeBump")
    dbump.inputs["Strength"].default_value = 0.16
    dnt.links.new(dtex.outputs["Object"], dwav.inputs["Vector"])
    dnt.links.new(dwav.outputs["Fac"], dbump.inputs["Height"])
    dnt.links.new(dbump.outputs["Normal"], dbsdf.inputs["Normal"])
    _set_bsdf(dbsdf, "Base Color", hex_lin("#cfd7df"))
    _set_bsdf(dbsdf, "Roughness", 0.28)
    _set_bsdf(dbsdf, "Clearcoat", 0.58)
    _set_bsdf(dbsdf, "Subsurface", 0.12)
    mats["disc"] = dm

    # Realistic hydrated pearly pinkish-ivory fibro-gelatinous extruded nucleus pulposus
    hm = bpy.data.materials.new("Mat_hernia")
    hm.use_nodes = True
    hnt = hm.node_tree
    hbsdf = hnt.nodes["Principled BSDF"]
    htex = hnt.nodes.new("ShaderNodeTexCoord")
    hnoise = hnt.nodes.new("ShaderNodeTexNoise")
    hnoise.inputs["Scale"].default_value = 28.0
    hnoise.inputs["Detail"].default_value = 4.0
    hramp = hnt.nodes.new("ShaderNodeValToRGB")
    hramp.color_ramp.elements[0].position = 0.28
    hramp.color_ramp.elements[0].color = hex_lin("#b64652")
    hramp.color_ramp.elements[1].position = 0.72
    hramp.color_ramp.elements[1].color = hex_lin("#ead1ce")
    hbump = hnt.nodes.new("ShaderNodeBump")
    hbump.inputs["Strength"].default_value = 0.22
    hnt.links.new(htex.outputs["Object"], hnoise.inputs["Vector"])
    hnt.links.new(hnoise.outputs["Fac"], hramp.inputs["Fac"])
    hnt.links.new(hramp.outputs["Color"], hbsdf.inputs["Base Color"])
    hnt.links.new(hnoise.outputs["Fac"], hbump.inputs["Height"])
    hnt.links.new(hbump.outputs["Normal"], hbsdf.inputs["Normal"])
    _set_bsdf(hbsdf, "Roughness", 0.20)
    _set_bsdf(hbsdf, "Clearcoat", 0.78)
    _set_bsdf(hbsdf, "Subsurface", 0.30)
    mats["hernia"] = hm

    return mats


# ──────────────────────────────────────────────────────────────────────
# Studio Environment & Surgical Fixtures
# ──────────────────────────────────────────────────────────────────────
def setup_or_studio(scene: bpy.types.Scene, focus_pt: tuple[float, float, float]) -> tuple[bpy.types.Object, bpy.types.Object]:
    world = bpy.data.worlds.new("OR_Suite_HDRI")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes["Background"]
    bg.inputs["Color"].default_value = hex_lin("#0b1523")
    bg.inputs["Strength"].default_value = 0.48

    def add_area(name: str, loc, energy: float, size: float, hx: str):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.shape = "DISK"
        ld.color = hex_lin(hx)[:3]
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

    # Twin shadowless overhead OR dome lamps + cool room fill + crisp edge rim
    add_area("OR_Dome_Main", (focus_pt[0] - 0.55, focus_pt[1] - 0.85, focus_pt[2] + 2.40), 170.0, 1.35, "#fffaf2")
    add_area("OR_Dome_Sat", (focus_pt[0] + 0.75, focus_pt[1] - 0.65, focus_pt[2] + 2.10), 95.0, 1.15, "#f0f9ff")
    add_area("OR_Fill", (focus_pt[0] - 1.90, focus_pt[1] - 1.25, focus_pt[2] + 0.70), 58.0, 1.80, "#dbeafe")
    add_area("OR_Rim", (focus_pt[0] + 0.25, focus_pt[1] + 1.85, focus_pt[2] + 1.15), 76.0, 1.10, "#bae6fd")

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


def build_surgical_drape_window(
    name: str,
    center: tuple[float, float, float],
    hx: float,
    hy: float,
    z_top: float,
    mats: dict,
    border: float = 0.65,
) -> bpy.types.Object:
    """Create a sculpted sterile OR drape frame with an open central surgical window."""
    cx, cy, _ = center
    bm = bmesh.new()
    rects = [
        (cx - (hx + border * 0.5), cy, border, hy * 2 + border * 2),
        (cx + (hx + border * 0.5), cy, border, hy * 2 + border * 2),
        (cx, cy - (hy + border * 0.5), hx * 2, border),
        (cx, cy + (hy + border * 0.5), hx * 2, border),
    ]
    for rx, ry, w, d in rects:
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((rx, ry, z_top)) @ Matrix.Diagonal((w, d, 0.028, 1.0)))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.006, segments=2, affect="EDGES")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return create_obj_from_bm(name, bm, [mats["drape"]])


def build_layered_flap_shell(
    name: str,
    center: Vector,
    semi_x: float,
    semi_y: float,
    z_base: float,
    thick: float,
    open_shift_y: float,
    mat: bpy.types.Material,
    n_x: int = 24,
    n_y: int = 12,
) -> bpy.types.Object:
    """Flat-curved horizontal tissue flap with a Basis->Open Shape Key retracting smoothly along Y."""
    bm = bmesh.new()
    v_meta = []

    def pt_fn(side: int, u: float, v: float, is_top: bool, open_k: float) -> Vector:
        sx = (u * 2.0 - 1.0) * semi_x
        env = math.cos(clamp01(abs(sx) / semi_x) * math.pi * 0.5)
        y_off = side * (v * semi_y + open_k * open_shift_y * (0.25 + 0.75 * env) * (1.0 - 0.55 * v))
        arch = -0.22 * (v * semi_y) ** 2
        z_lift = (open_k * 0.04 * (1.0 - v) * env) if is_top else 0.0
        zz = z_base + arch + (thick * 0.5 if is_top else -thick * 0.5) + z_lift
        return Vector((center.x + sx, center.y + y_off, zz))

    for side in (-1, 1):
        top_g = [[None] * (n_y + 1) for _ in range(n_x + 1)]
        bot_g = [[None] * (n_y + 1) for _ in range(n_x + 1)]
        for ix in range(n_x + 1):
            u = ix / n_x
            for iy in range(n_y + 1):
                v = iy / n_y
                vt = bm.verts.new(pt_fn(side, u, v, True, 0.0))
                vb = bm.verts.new(pt_fn(side, u, v, False, 0.0))
                v_meta.append((side, u, v, True))
                v_meta.append((side, u, v, False))
                top_g[ix][iy] = vt
                bot_g[ix][iy] = vb
        for ix in range(n_x):
            for iy in range(n_y):
                a, b, c, d = top_g[ix][iy], top_g[ix + 1][iy], top_g[ix + 1][iy + 1], top_g[ix][iy + 1]
                ia, ib, ic, id_ = bot_g[ix][iy], bot_g[ix + 1][iy], bot_g[ix + 1][iy + 1], bot_g[ix][iy + 1]
                if side > 0:
                    bm.faces.new((a, b, c, d))
                    bm.faces.new((ia, id_, ic, ib))
                else:
                    bm.faces.new((a, d, c, b))
                    bm.faces.new((ia, ib, ic, id_))
        for ix in range(n_x):
            t0, t1 = top_g[ix][0], top_g[ix + 1][0]
            b0, b1 = bot_g[ix][0], bot_g[ix + 1][0]
            bm.faces.new((t0, b0, b1, t1) if side > 0 else (t0, t1, b1, b0))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = create_obj_from_bm(name, bm, [mat], smooth=True)
    obj.shape_key_add(name="Basis", from_mix=False)
    sk = obj.shape_key_add(name="Open", from_mix=False)
    for vi, meta in enumerate(v_meta):
        sk.data[vi].co = pt_fn(*meta, 1.0)
    return obj


# ──────────────────────────────────────────────────────────────────────
# Case 1: Pediatric Supracondylar Humeral Fracture — Supine Armboard Flexed CRPP
# ──────────────────────────────────────────────────────────────────────
def build_case_supracondylar(mats: dict) -> tuple[Path, Path, list[dict]]:
    clear_scene()
    mats = build_cinema_materials()
    data, pos, idx, sc, by_id = load_scene_bundle("o3d-upper-limb")

    # Right elbow center ~ (-64, -36, -34) mm
    hum = by_id["humerus"]
    v0, nv, _, _ = hum["r"]
    pts = [(pos[3 * (v0 + k)] * sc[0], pos[3 * (v0 + k) + 1] * sc[1], pos[3 * (v0 + k) + 2] * sc[2]) for k in range(nv)]
    sl = [p for p in pts if -50.0 <= p[1] <= -16.0]
    cx = sum(p[0] for p in sl) / len(sl)
    cy = sum(p[1] for p in sl) / len(sl)
    cz = sum(p[2] for p in sl) / len(sl)

    # Supine Armboard RIGHT ARM (+1 det):
    # +dy (shoulder/proximal) -> -X, +dx (medial) -> +Y, +dz (anterior) -> +Z UP
    # Therefore lateral (radius side) is -Y (facing the C-arm/surgeon camera!).
    def to_supine(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, (x - cx) * SCALE, (z - cz) * SCALE))

    def keep_elbow(x: float, y: float, z: float) -> bool:
        return -165.0 <= (y - cy) <= 170.0

    # Humerus bisect at supracondylar waist (-0.16, above olecranon fossa so cut caps cleanly)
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

    # True elbow flexion pivot located at the capitellum/trochlea joint center
    dist_pivot = bpy.data.objects.new("Distal_Hum_Pivot", None)
    dist_pivot.location = (0.0, 0.0, 0.0)
    bpy.context.collection.objects.link(dist_pivot)
    hum_dist.parent = dist_pivot

    flex_pivot = bpy.data.objects.new("Elbow_Flex_Pivot", None)
    flex_pivot.location = (0.20, 0.0, -0.02)
    bpy.context.collection.objects.link(flex_pivot)
    flex_pivot.parent = dist_pivot

    # Radius & Ulna + forearm vessels/nerves below elbow joint parented to Elbow_Flex_Pivot -> genuine 24° -> 104° -> 52° flexion!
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

    # Proximal muscles, brachial artery, and nerves (distal ends trimmed cleanly around elbow so they don't float when forearm flexes!)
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

    # Retract brachialis slightly so the distal humerus lateral & anterior fracture site stays crystal clear
    if "brachialis-muscle" in arm_objs:
        part_vertices_around_window(
            arm_objs["brachialis-muscle"],
            center=Vector((-0.14, -0.18, 0.14)),
            part_dir=Vector((0.0, 0.25, 1.0)),
            radius=0.38,
            max_shift=0.14,
        )

    # Sterile drape collar cuff proximally (no overlapping cutaway cones occluding the bone!)
    cuff_bm = bmesh.new()
    bmesh.ops.create_cone(
        cuff_bm, cap_ends=True, segments=32, radius1=0.52, radius2=0.56, depth=0.38,
        matrix=Matrix.Translation((-1.62, -0.02, 0.04)) @ Matrix.Rotation(math.pi * 0.5, 4, "Y"),
    )
    create_obj_from_bm("Proximal_Drape_Cuff", cuff_bm, [mats["drape"]])

    # Supine armboard & sterile drape underneath the elbow (-Z = posterior resting on armboard)
    build_or_backdrop((-0.1, 0.0, 0.0), z_floor=-0.56, size_xy=(5.6, 3.6), mats=mats)

    # Hematoma at fracture gap
    hem_bm = bmesh.new()
    bmesh.ops.create_icosphere(hem_bm, subdivisions=2, radius=0.09)
    hem = create_obj_from_bm("Fracture_Hematoma", hem_bm, [mats["hematoma"]])
    hem.location = (-0.12, -0.04, -0.02)

    # Animation:
    # Stage 1 (1..36): Gartland III extension displacement + mild 24° flexion
    # Stage 2 (36..72): Manual closed reduction + 104° hyperflexion locking distal fragment
    # Stage 3 (72..114): Two percutaneous divergent LATERAL K-wires advance from lateral condyle (-Y) into medial cortex (+Y) while elbow held flexed!
    # Stage 4 (114..144): Gentle extension to 52° verifying stable alignment & untouched nerves/vessels
    key_xform(dist_pivot, 1, loc=(-0.09, 0.02, -0.14), rot=(0.06, -0.34, 0.05))
    key_xform(dist_pivot, 34, loc=(-0.09, 0.02, -0.14), rot=(0.06, -0.34, 0.05))
    key_xform(dist_pivot, 64, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))
    key_xform(dist_pivot, 144, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))

    key_xform(hem, 1, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 34, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 66, scale=(0.35, 0.35, 0.35))
    key_xform(hem, 144, scale=(0.35, 0.35, 0.35))

    # Genuine elbow flexion around +Y axis (0, -rad, 0)
    key_xform(flex_pivot, 1, rot=(0.0, -math.radians(24), 0.0))
    key_xform(flex_pivot, 32, rot=(0.0, -math.radians(28), 0.0))
    key_xform(flex_pivot, 68, rot=(0.0, -math.radians(104), 0.0))
    key_xform(flex_pivot, 114, rot=(0.0, -math.radians(104), 0.0))
    key_xform(flex_pivot, 144, rot=(0.0, -math.radians(52), 0.0))

    # Two Divergent Lateral-Entry K-Wires parented to Distal_Hum_Pivot
    kw_specs = [
        ("KWire_Lat_Proximal", Vector((-0.68, 0.72, 0.12)).normalized(), Vector((0.02, -0.25, -0.02))),
        ("KWire_Lat_Distal", Vector((-0.44, 0.88, -0.14)).normalized(), Vector((0.09, -0.23, 0.07))),
    ]
    for kname, kdir, entry_pt in kw_specs:
        kw = build_kwire_obj(kname, mats)
        kw.parent = dist_pivot
        krot = Vector((0.0, 0.0, 1.0)).rotation_difference(kdir).to_euler()
        staged = entry_pt - kdir * 0.92
        engaged = entry_pt - kdir * 0.24
        key_xform(kw, 1, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 68, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 74, loc=tuple(staged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 110, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 144, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))

    cam, _ = setup_or_studio(bpy.context.scene, (-0.14, -0.02, 0.56))
    cam.data.lens = 35.0
    # Pull back cleanly so 104 deg hyperflexed forearm + distal humerus + K-wires + all NV structures fit inside viewport
    key_xform(cam, 1, loc=(-0.48, -4.15, 1.48))
    key_xform(cam, 68, loc=(-0.42, -4.02, 1.44))
    key_xform(cam, 144, loc=(-0.45, -4.08, 1.40))

    # Tracked peri-lesional structures (raycasted visibly against actual rendered meshes)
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
        {"id": "ulnar_n", "en": "Ulnar nerve (Avoid medial!)", "ko": "자신경", "cls": "nerve", "part": "ulnar-nerve", "risk": True, "appear": [0.42, 1.0],
         "obj_names": ["Ulnar_Nerve"], "hint_pt": Vector((-0.12, 0.34, -0.14)),
         "pt_fn": lambda f: Vector((-0.12, 0.34, -0.14))},
        {"id": "humerus_fx", "en": "Supracondylar humerus fracture", "ko": "과상부 골절 · 교차 정복", "cls": "bone", "part": "humerus", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Humerus_Dist", "Humerus_Prox"], "hint_pt": Vector((0.02, -0.22, -0.02)), "hint_w": 6.5,
         "pt_fn": lambda f: dist_pivot.matrix_world @ Vector((0.08, -0.16, 0.02))},
    ]
    return OUT_DIR / "supracondylar-crpp.mp4", OUT_DIR / "supracondylar-crpp-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Case 1B: Pediatric Supracondylar Fracture — Anterior/Anterolateral Layered ORIF View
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

    # Same supine armboard frame: -X=proximal shoulder, +X=forearm, +Y=medial, -Y=lateral, +Z=anterior UP
    def to_supine(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, (x - cx) * SCALE, (z - cz) * SCALE))

    def keep_elbow(x: float, y: float, z: float) -> bool:
        return -155.0 <= (y - cy) <= 165.0

    def keep_wide(x: float, y: float, z: float) -> bool:
        return -245.0 <= (y - cy) <= 245.0

    # Humerus split above olecranon fossa with red marrow cap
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
            o.parent = flex_pivot
            if pid == "common-tendon-of-biceps-brachii":
                add_open_shapekey(
                    o,
                    lambda co: Vector((
                        0.0,
                        max(0.0, 0.36 - co.y) * smoothstep(0.95, 0.12, abs(co.x)),
                        0.0,
                    )),
                )
                key_shape(o, [(1, 0.0), (20, 0.06), (66, 1.0), (144, 1.0)])
        else:
            bm.free()

    # Keep all anterior muscles cleanly tucked below the unopened skin/fat/fascia at Frame 1
    def tuck_under_flaps(obj: bpy.types.Object) -> None:
        m = obj.data
        for v in m.vertices:
            if abs(v.co.x + 0.14) < 0.94 and abs(v.co.y) < 0.56 and v.co.z > 0.32:
                v.co.z = 0.32 + 0.12 * (v.co.z - 0.32)
        m.update()

    # Cleanly bisect Brachialis along Y = 0 so Med (+Y) and Lat (-Y) halves part without bridging quads!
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
                tuck_under_flaps(o)
                arm_objs[bname] = o
                sgn = 1.0 if keep_med else -1.0
                add_open_shapekey(
                    o,
                    lambda co, s=sgn: Vector((
                        0.0,
                        s * 0.38 * smoothstep(0.95, 0.14, abs(co.x + 0.10)),
                        -0.08 * smoothstep(0.95, 0.14, abs(co.x + 0.10)),
                    )),
                )
                key_shape(o, [(1, 0.0), (22, 0.05), (66, 1.0), (144, 1.0)])
            else:
                bm.free()

    # Remaining anterior muscles & continuous neurovascular bundle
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
            o = create_obj_from_bm(oname, bm, [mat])
            tuck_under_flaps(o)
            arm_objs[pid] = o
        else:
            bm.free()

    # Keep triceps slightly recessed behind posterior humerus margin so white cortex stands out cleanly
    for tpid in ("medial-head-of-triceps-brachii", "lateral-head-of-triceps-brachii"):
        if tpid in arm_objs:
            m = arm_objs[tpid].data
            for v in m.vertices:
                v.co.z = min(v.co.z, -0.11)
            m.update()

    # Retract biceps & pronator medially (+Y), brachioradialis laterally (-Y), and tuck superficial veins with flaps
    for mpid, shift_y, z_off in (
        ("long-head-of-biceps-brachii", 0.36, -0.04),
        ("short-head-of-biceps-brachii", 0.36, -0.04),
        ("humeral-head-of-pronator-teres", 0.30, -0.04),
        ("brachioradialis-muscle", -0.36, -0.04),
        ("arm-superficial-vein-basilic-vein", 0.38, 0.08),
        ("arm-superficial-vein-cephalic-vein", -0.38, 0.08),
    ):
        if mpid in arm_objs:
            o = arm_objs[mpid]
            add_open_shapekey(
                o,
                lambda co, sy=shift_y, zo=z_off: Vector((
                    0.0,
                    sy * smoothstep(1.05, 0.22, abs(co.x + 0.05)),
                    zo * smoothstep(1.05, 0.22, abs(co.x + 0.05)),
                )),
            )
            key_shape(o, [(1, 0.0), (14, 0.06), (60, 1.0), (144, 1.0)])

    # Seamless continuous vascular retraction (Brachial Artery + Radial/Ulnar bifurcation + Median Nerve) via Blue Vessel Loop!
    def _nv_shift(co: Vector) -> Vector:
        w = smoothstep(1.08, 0.24, abs(co.x - 0.02))
        return Vector((0.0, 0.16 * w, 0.06 * w))

    nv_samples = []
    for nvpid in ("brachial-artery", "radial-artery", "ulnar-artery", "median-nerve"):
        if nvpid in arm_objs:
            o = arm_objs[nvpid]
            if nvpid in ("brachial-artery", "median-nerve"):
                for v in o.data.vertices:
                    if -0.26 <= v.co.x <= 0.04:
                        nv_samples.append(v.co.copy())
            add_open_shapekey(o, _nv_shift)
            key_shape(o, [(1, 0.0), (40, 0.0), (76, 1.0), (144, 1.0)])

    # Procedural blue silicone vessel loop cradling the Brachial Artery + Median Nerve bundle visibly inside corridor
    nv_c = sum(nv_samples, Vector((0, 0, 0))) / max(1, len(nv_samples)) if nv_samples else Vector((-0.12, 0.08, 0.18))
    vl_curve = bpy.data.curves.new("VesselLoop_Curve", "CURVE")
    vl_curve.dimensions = "3D"
    vl_curve.bevel_depth = 0.016
    vl_curve.bevel_resolution = 4
    vl_curve.extrude = 0.008
    sp = vl_curve.splines.new("NURBS")
    pts_vl = [
        (nv_c.x - 0.02, nv_c.y + 0.44, 0.48, 1.0),
        (nv_c.x - 0.03, nv_c.y + 0.14, nv_c.z + 0.10, 1.0),
        (nv_c.x - 0.02, nv_c.y - 0.05, nv_c.z - 0.04, 1.0),
        (nv_c.x + 0.02, nv_c.y + 0.04, nv_c.z - 0.05, 1.0),
        (nv_c.x + 0.03, nv_c.y + 0.16, nv_c.z + 0.09, 1.0),
        (nv_c.x + 0.02, nv_c.y + 0.44, 0.48, 1.0),
    ]
    sp.points.add(len(pts_vl) - 1)
    for idx_p, pt in enumerate(pts_vl):
        sp.points[idx_p].co = pt
    sp.use_endpoint_u = True
    vloop = bpy.data.objects.new("Vessel_Loop_NV", vl_curve)
    vloop.data.materials.append(mats["vloop_blue"])
    bpy.context.collection.objects.link(vloop)
    vl_w = smoothstep(1.08, 0.24, abs(nv_c.x - 0.02))
    key_xform(vloop, 1, loc=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
    key_xform(vloop, 38, loc=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
    key_xform(vloop, 44, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(vloop, 76, loc=(0.0, 0.16 * vl_w, 0.06 * vl_w), scale=(1.0, 1.0, 1.0))
    key_xform(vloop, 144, loc=(0.0, 0.16 * vl_w, 0.06 * vl_w), scale=(1.0, 1.0, 1.0))

    # Fracture hematoma cleared cleanly upon direct visualization
    hem_bm = bmesh.new()
    bmesh.ops.create_icosphere(hem_bm, subdivisions=2, radius=0.095)
    hem = create_obj_from_bm("Open_Fracture_Hematoma", hem_bm, [mats["hematoma"]])
    hem.location = (-0.16, -0.02, 0.02)
    key_xform(hem, 1, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 56, scale=(1.0, 1.0, 1.0))
    key_xform(hem, 82, scale=(0.001, 0.001, 0.001))
    key_xform(hem, 144, scale=(0.001, 0.001, 0.001))

    # 3 Layered Tissue Flaps (Skin -> Subcutaneous Fat -> Brachial Fascia) centered cleanly on distal humerus
    skin_flap = build_layered_flap_shell("Open_Skin_Flap", Vector((-0.14, 0.0, 0.54)), 0.78, 0.36, 0.54, 0.042, 0.44, mats["skin"])
    fat_flap = build_layered_flap_shell("Open_Fat_Flap", Vector((-0.14, 0.0, 0.48)), 0.74, 0.33, 0.48, 0.036, 0.40, mats["fat"])
    fasc_flap = build_layered_flap_shell("Open_Fascia_Flap", Vector((-0.14, 0.0, 0.42)), 0.70, 0.30, 0.42, 0.024, 0.36, mats["fascia"])
    key_shape(skin_flap, [(1, 0.04), (10, 0.12), (42, 0.98), (144, 1.0)])
    key_shape(fat_flap, [(1, 0.04), (14, 0.08), (52, 0.96), (144, 1.0)])
    key_shape(fasc_flap, [(1, 0.04), (20, 0.08), (60, 0.96), (144, 1.0)])

    # Twin self-retaining stainless retractors holding multi-layer surgical corridor open visibly
    for rname, sgn in (("Open_Retractor_Med", 1), ("Open_Retractor_Lat", -1)):
        ret = build_retractor_blade(rname, sgn, mats, width=0.30, depth=0.22)
        key_xform(ret, 1, loc=(-0.14, sgn * 0.14, 0.58), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 20, loc=(-0.14, sgn * 0.16, 0.50), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 60, loc=(-0.14, sgn * 0.48, 0.40), rot=(-sgn * 0.22, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 144, loc=(-0.14, sgn * 0.48, 0.40), rot=(-sgn * 0.22, 0.0, 0.0), scale=(1.0, 1.0, 1.0))

    # Displacement -> Direct-Vision Reduction -> Lateral Divergent K-wires (both gleaming clearly!)
    key_xform(dist_pivot, 1, loc=(-0.09, -0.02, -0.10), rot=(0.04, -0.26, 0.04))
    key_xform(dist_pivot, 64, loc=(-0.09, -0.02, -0.10), rot=(0.04, -0.26, 0.04))
    key_xform(dist_pivot, 94, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))
    key_xform(dist_pivot, 144, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))

    key_xform(flex_pivot, 1, rot=(0.0, -math.radians(16), 0.0))
    key_xform(flex_pivot, 64, rot=(0.0, -math.radians(28), 0.0))
    key_xform(flex_pivot, 144, rot=(0.0, -math.radians(22), 0.0))

    for kname, kdir, entry_pt in (
        ("Open_KWire_Prox", Vector((-0.66, 0.74, -0.04)).normalized(), Vector((0.00, -0.24, 0.08))),
        ("Open_KWire_Dist", Vector((-0.36, 0.92, -0.06)).normalized(), Vector((0.08, -0.21, 0.09))),
    ):
        kw = build_kwire_obj(kname, mats, radius_scale=1.55)
        kw.parent = dist_pivot
        krot = Vector((0.0, 0.0, 1.0)).rotation_difference(kdir).to_euler()
        staged = entry_pt - kdir * 0.88
        engaged = entry_pt - kdir * 0.24
        key_xform(kw, 1, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 94, loc=tuple(staged), rot=tuple(krot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 100, loc=tuple(staged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 134, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 144, loc=tuple(engaged), rot=tuple(krot), scale=(1.0, 1.0, 1.0))

    # Deep posterior floor bed + wide OR drape framing full layered incision cleanly without stray edge artifacts
    bed_bm = bmesh.new()
    bmesh.ops.create_cube(bed_bm, size=1.0, matrix=Matrix.Translation((-0.14, 0.0, -0.44)) @ Matrix.Diagonal((3.6, 2.4, 0.12, 1.0)))
    create_obj_from_bm("Open_Elbow_Floor", bed_bm, [mats["muscle_c"]])
    build_or_backdrop((-0.14, 0.0, 0.0), z_floor=-0.62, size_xy=(6.6, 4.6), mats=mats)
    build_surgical_drape_window("Open_Elbow_Drape", (-0.14, 0.0, 0.56), 0.86, 0.58, 0.56, mats, border=2.10)

    cam, _ = setup_or_studio(bpy.context.scene, (-0.14, 0.02, 0.04))
    cam.data.lens = 34.0
    key_xform(cam, 1, loc=(-0.14, -0.82, 2.82))
    key_xform(cam, 76, loc=(-0.14, -0.74, 2.66))
    key_xform(cam, 144, loc=(-0.14, -0.78, 2.72))

    track_specs = [
        {"id": "brachialis", "en": "Brachialis (Retracted)", "ko": "위팔근 · 견인", "cls": "muscle", "part": "brachialis-muscle", "risk": False, "appear": [0.18, 1.0],
         "obj_names": ["Open_Brachialis_Lat", "Open_Brachialis_Med"], "hint_pt": Vector((-0.34, -0.34, 0.14)),
         "pt_fn": lambda f: Vector((-0.34, -0.42, 0.14))},
        {"id": "biceps", "en": "Biceps brachii & tendon", "ko": "위팔두갈래근 · 힘줄", "cls": "muscle", "part": "common-tendon-of-biceps-brachii", "risk": False, "appear": [0.14, 1.0],
         "obj_names": ["Open_Biceps_Long", "Open_Biceps_Short"], "hint_pt": Vector((-0.44, 0.24, 0.16)),
         "pt_fn": lambda f: Vector((-0.44, 0.36, 0.22))},
        {"id": "brachioradialis", "en": "Brachioradialis", "ko": "위팔노근", "cls": "muscle", "part": "brachioradialis-muscle", "risk": False, "appear": [0.14, 1.0],
         "obj_names": ["Open_Brachioradialis"], "hint_pt": Vector((0.18, -0.26, 0.14)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((0.36, -0.40, 0.16))},
        {"id": "brachial_a", "en": "Brachial artery (Vessel loop)", "ko": "위팔동맥 · ⚠ 루프 견인", "cls": "artery", "part": "brachial-artery", "risk": True, "appear": [0.22, 1.0],
         "obj_names": ["Open_Brachial_Artery"], "hint_pt": Vector((nv_c.x - 0.04, nv_c.y + 0.14, nv_c.z + 0.05)),
         "pt_fn": lambda f: Vector((nv_c.x - 0.04, nv_c.y + 0.16 * vl_w * smoothstep(_kf(40), _kf(76), f), nv_c.z + 0.06 * vl_w))},
        {"id": "median_n", "en": "Median nerve (Protected)", "ko": "정중신경 · ⚠ 루프 보호", "cls": "nerve", "part": "median-nerve", "risk": True, "appear": [0.24, 1.0],
         "obj_names": ["Open_Median_Nerve"], "hint_pt": Vector((nv_c.x + 0.05, nv_c.y + 0.14, nv_c.z + 0.06)),
         "pt_fn": lambda f: Vector((nv_c.x + 0.05, nv_c.y + 0.04 + 0.16 * vl_w * smoothstep(_kf(40), _kf(76), f), nv_c.z + 0.07 * vl_w))},
        {"id": "radial_n", "en": "Radial nerve (Lateral)", "ko": "노신경 · 가쪽 주의", "cls": "nerve", "part": "radial-nerve", "risk": True, "appear": [0.30, 1.0],
         "obj_names": ["Open_Radial_Nerve"], "hint_pt": Vector((-0.24, -0.28, 0.02)),
         "pt_fn": lambda f: Vector((-0.24, -0.28, 0.02))},
        {"id": "humerus_fx", "en": "Distal humerus fracture (ORIF)", "ko": "원위 상완골 골절 정복", "cls": "bone", "part": "humerus", "risk": False, "appear": [0.34, 1.0],
         "obj_names": ["Humerus_Open_Dist", "Humerus_Open_Prox"], "hint_pt": Vector((-0.14, -0.02, 0.06)),
         "pt_fn": lambda f: dist_pivot.matrix_world @ Vector((-0.14, -0.02, 0.06))},
    ]
    return OUT_DIR / "supracondylar-orif-open.mp4", OUT_DIR / "supracondylar-orif-open-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Case 2: Displaced Femoral Neck Fracture — Lateral Decubitus Hemiarthroplasty
# ──────────────────────────────────────────────────────────────────────
def build_case_femoral_neck(mats: dict) -> tuple[Path, Path, list[dict]]:
    clear_scene()
    mats = build_cinema_materials()
    data, pos, idx, sc, by_id = load_scene_bundle("o3d-gluteal-thigh")

    # Right hip around femoral head/neck: femur max y ~ 140, hip acetabulum ~ (-22, 108, -12)
    # Center near lateral trochanteric/neck field: (-55, 102, -22) mm
    cx, cy, cz = -54.0, 102.0, -22.0

    # LEFT LATERAL DECUBITUS with RIGHT hip facing UP (+Z):
    # +dy (pelvis) -> -X, +dz (anterior) -> +Y, -dx (lateral) -> +Z UP (det = +1!)
    def to_lateral(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, (z - cz) * SCALE, -(x - cx) * SCALE))

    def keep_hip(x: float, y: float, z: float) -> bool:
        return -155.0 <= (y - cy) <= 145.0 and -95.0 <= (z - cz) <= 95.0

    # Cut femur at subcapital neck to separate resectable Femoral_Head from Femoral_Shaft
    fem = by_id["femur"]
    fem_objs = []
    for oname, keep_head in (("Femur_Shaft", False), ("Femoral_Head_Frag", True)):
        bm = extract_bmesh_xform(fem, pos, idx, sc, to_lateral, keep_hip)
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        # Neck axis goes medially (-Z) and slightly proximally (-X) toward acetabulum (~(-0.18, 0.06, -0.35))
        res = bmesh.ops.bisect_plane(
            bm, geom=geom, plane_co=(-0.10, 0.05, -0.22), plane_no=(-0.48, 0.05, -0.87),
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

    # Acetabulum / Pelvis
    hip_bm = extract_bmesh_xform(by_id["hip-bone"], pos, idx, sc, to_lateral, keep_hip)
    create_obj_from_bm("Hip_Bone_Acetabulum", hip_bm, [mats["bone"]])

    # Surrounding hip muscles, sciatic nerve & circumflex vessels
    hip_objs = {}
    for pid, oname, mat in (
        ("gluteus-maximus-muscle", "Gluteus_Maximus", mats["muscle_a"]),
        ("gluteus-medius-muscle", "Gluteus_Medius", mats["muscle_b"]),
        ("gluteus-minimus-muscle", "Gluteus_Minimus", mats["muscle_ghost"]),
        ("piriformis-muscle", "Piriformis", mats["muscle_b"]),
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

    # Open a true Moore posterolateral surgical window (-0.28..+0.26 in Y completely unobstructed!):
    # - Gluteus maximus retracted posteriorly/inferiorly (-Y <= -0.34)
    # - Gluteus medius & minimus retracted anteriorly/superiorly (+Y >= +0.32)
    # - Sciatic nerve smoothly preserved & gently elevated along posterior corridor margin (no flat clipping)
    if "gluteus-maximus-muscle" in hip_objs:
        g_mesh = hip_objs["gluteus-maximus-muscle"].data
        for v in g_mesh.vertices:
            if abs(v.co.x) < 1.15 and v.co.y > -0.38:
                wx = smoothstep(1.15, 0.20, abs(v.co.x))
                v.co.y = v.co.y * (1.0 - wx) + (-0.42 - 0.14 * max(0.0, v.co.y)) * wx
                v.co.z -= 0.12 * wx
        g_mesh.update()
    for gpid in ("gluteus-medius-muscle", "gluteus-minimus-muscle"):
        if gpid in hip_objs:
            gm = hip_objs[gpid].data
            for v in gm.vertices:
                if abs(v.co.x + 0.05) < 1.05 and v.co.y < 0.36:
                    wx = smoothstep(1.05, 0.15, abs(v.co.x + 0.05))
                    v.co.y = v.co.y * (1.0 - wx) + 0.36 * wx
                    v.co.z -= 0.08 * wx
            gm.update()
    if "sciatic-nerve" in hip_objs:
        sn_m = hip_objs["sciatic-nerve"].data
        for v in sn_m.vertices:
            wx = smoothstep(1.15, 0.15, abs(v.co.x))
            v.co.z += 0.24 * wx
            v.co.y = v.co.y * (1.0 - 0.5 * wx) + (-0.24) * (0.5 * wx)
        sn_m.update()

    # Retract Piriformis posteriorly in Stage 2..4 to protect Sciatic nerve & expose hip capsule
    piri = hip_objs.get("piriformis-muscle")
    if piri:
        key_xform(piri, 1, loc=(0.0, 0.0, 0.0))
        key_xform(piri, 36, loc=(0.0, 0.0, 0.0))
        key_xform(piri, 66, loc=(-0.10, -0.22, 0.06), rot=(0.25, 0.0, -0.22))
        key_xform(piri, 144, loc=(-0.10, -0.22, 0.06), rot=(0.25, 0.0, -0.22))

    # Flex/orient femoral shaft clearly in open wound with proximal cut end ready for prosthetic stem!
    key_xform(fem_shaft, 1, loc=(0.05, 0.02, 0.08), rot=(-0.18, -0.10, 0.14))
    key_xform(fem_shaft, 66, loc=(0.05, 0.02, 0.08), rot=(-0.18, -0.10, 0.14))
    key_xform(fem_shaft, 118, loc=(0.0, 0.0, 0.06), rot=(0.0, 0.0, 0.0))
    key_xform(fem_shaft, 144, loc=(0.0, 0.0, 0.06), rot=(0.0, 0.0, 0.0))

    # Fractured femoral head: displaced -> extracted out & away in Stage 3
    key_xform(fem_head, 1, loc=(0.04, 0.04, 0.05), rot=(0.15, -0.20, 0.10), scale=(1.0, 1.0, 1.0))
    key_xform(fem_head, 68, loc=(0.04, 0.04, 0.05), rot=(0.15, -0.20, 0.10), scale=(1.0, 1.0, 1.0))
    key_xform(fem_head, 92, loc=(0.08, -0.35, 0.65), rot=(0.45, 0.30, 0.20), scale=(1.0, 1.0, 1.0))
    key_xform(fem_head, 100, loc=(0.08, -0.35, 0.72), scale=(0.001, 0.001, 0.001))
    key_xform(fem_head, 144, loc=(0.08, -0.35, 0.72), scale=(0.001, 0.001, 0.001))

    # Brushed-titanium Bipolar Hemiarthroplasty Stem + Modular Spherical Head visible cleanly inside femoral canal & acetabulum!
    pros_bm = bmesh.new()
    bmesh.ops.create_cone(
        pros_bm, cap_ends=True, segments=18, radius1=0.044, radius2=0.074, depth=0.68,
        matrix=Matrix.Translation((0.36, -0.02, 0.16)) @ Matrix.Rotation(-math.pi * 0.45, 4, "Y"),
    )
    bmesh.ops.create_cone(
        pros_bm, cap_ends=True, segments=18, radius1=0.048, radius2=0.040, depth=0.34,
        matrix=Matrix.Translation((0.02, 0.04, 0.06)) @ Matrix.Rotation(math.pi * 0.66, 4, "Y"),
    )
    bmesh.ops.create_uvsphere(
        pros_bm, u_segments=28, v_segments=18, radius=0.21,
        matrix=Matrix.Translation((-0.14, 0.06, -0.04)),
    )
    pros = create_obj_from_bm("Bipolar_Hemiarthroplasty", pros_bm, [mats["titanium"]])
    key_xform(pros, 1, loc=(0.20, -0.06, 0.52), scale=(0.001, 0.001, 0.001))
    key_xform(pros, 88, loc=(0.20, -0.06, 0.52), scale=(0.001, 0.001, 0.001))
    key_xform(pros, 94, loc=(0.16, -0.04, 0.36), scale=(1.0, 1.0, 1.0))
    key_xform(pros, 122, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(pros, 144, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))

    # Sterile drape & retracted layered skin/subcut flaps sitting low around the open posterolateral field (+Z)
    skin_flap = build_layered_flap_shell("Hip_Skin_Flap", Vector((0.02, -0.06, 0.34)), 0.78, 0.24, 0.34, 0.036, 0.42, mats["skin"])
    fat_flap = build_layered_flap_shell("Hip_Fat_Flap", Vector((0.02, -0.06, 0.30)), 0.74, 0.22, 0.30, 0.030, 0.39, mats["fat"])
    for fl in (skin_flap, fat_flap):
        key_shape(fl, [(1, 0.10), (12, 0.16), (42, 0.96), (144, 1.0)])

    for rname, sgn in (("Hip_Retractor_Ant", 1), ("Hip_Retractor_Post", -1)):
        ret = build_retractor_blade(rname, sgn, mats, width=0.28, depth=0.20)
        key_xform(ret, 1, loc=(0.02, -0.06 + sgn * 0.14, 0.44), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 22, loc=(0.02, -0.06 + sgn * 0.16, 0.38), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 52, loc=(0.02, -0.06 + sgn * 0.48, 0.24), rot=(-sgn * 0.24, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 144, loc=(0.02, -0.06 + sgn * 0.48, 0.24), rot=(-sgn * 0.24, 0.0, 0.0), scale=(1.0, 1.0, 1.0))

    # Deep deep-muscle wound floor bed so no black gaps show under retracted deep rotators
    bed_bm = bmesh.new()
    bmesh.ops.create_cube(bed_bm, size=1.0, matrix=Matrix.Translation((0.0, -0.04, -0.42)) @ Matrix.Diagonal((2.8, 1.8, 0.12, 1.0)))
    create_obj_from_bm("Hip_Deep_Tissue_Bed", bed_bm, [mats["muscle_c"]])

    build_or_backdrop((0.0, 0.0, 0.0), z_floor=-0.88, size_xy=(5.2, 3.6), mats=mats)
    build_surgical_drape_window("Hip_Drape", (0.02, -0.06, 0.36), 0.86, 0.56, 0.36, mats, border=0.95)

    cam, _ = setup_or_studio(bpy.context.scene, (-0.04, -0.06, 0.06))
    cam.data.lens = 42.0
    # True surgeon's overhead-posterolateral view into Lateral Decubitus hip!
    key_xform(cam, 1, loc=(-0.14, -1.05, 2.55))
    key_xform(cam, 72, loc=(-0.08, -0.92, 2.40))
    key_xform(cam, 144, loc=(-0.10, -0.98, 2.46))

    track_specs = [
        {"id": "glut_max", "en": "Gluteus maximus", "ko": "큰볼기근", "cls": "muscle", "part": "gluteus-maximus-muscle", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Gluteus_Maximus"], "hint_pt": Vector((0.36, -0.34, 0.10)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((0.12, -0.32, 0.16))},
        {"id": "glut_med", "en": "Gluteus medius", "ko": "중간볼기근", "cls": "muscle", "part": "gluteus-medius-muscle", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Gluteus_Medius"], "hint_pt": Vector((-0.34, 0.06, 0.14)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((-0.34, 0.06, 0.28))},
        {"id": "piriformis", "en": "Piriformis muscle", "ko": "궁둥구멍근", "cls": "muscle", "part": "piriformis-muscle", "risk": False, "appear": [0.22, 1.0],
         "obj_names": ["Piriformis"], "hint_pt": Vector((-0.18, -0.14, 0.10)), "hint_w": 5.0,
         "pt_fn": lambda f: Vector((-0.32, -0.36, 0.06))},
        {"id": "sciatic_n", "en": "Sciatic nerve (Posterior protect!)", "ko": "궁둥신경 · ⚠ 후방 주의", "cls": "nerve", "part": "sciatic-nerve", "risk": True, "appear": [0.18, 1.0],
         "obj_names": ["Sciatic_Nerve"], "hint_pt": Vector((0.36, -0.32, -0.16)),
         "pt_fn": lambda f: Vector((0.36, -0.32, -0.16))},
        {"id": "mfca", "en": "Medial circumflex femoral a.", "ko": "안쪽넙다리휘돌이동맥 (AVN 위험)", "cls": "artery", "part": "medial-circumflex-femoral-artery", "risk": True, "appear": [0.25, 1.0],
         "obj_names": ["MFCA_Artery"], "hint_pt": Vector((0.18, 0.16, 0.02)),
         "pt_fn": lambda f: Vector((0.18, 0.16, 0.02))},
        {"id": "femur", "en": "Femur / Bipolar prosthesis", "ko": "대퇴경부 · 인공관절 주대", "cls": "bone", "part": "femur", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Bipolar_Hemiarthroplasty", "Femur_Shaft"], "hint_pt": Vector((0.18, 0.02, 0.06)), "hint_w": 4.5,
         "pt_fn": lambda f: Vector((0.30, 0.02, 0.18))},
        {"id": "acetab", "en": "Hip bone / Acetabulum", "ko": "볼기뼈 · 비구", "cls": "bone", "part": "hip-bone", "risk": False, "appear": [0.35, 1.0],
         "obj_names": ["Hip_Bone_Acetabulum"], "hint_pt": Vector((-0.24, 0.08, -0.22)),
         "pt_fn": lambda f: Vector((-0.24, 0.08, -0.22))},
    ]
    return OUT_DIR / "femoral-neck-hemiarthroplasty.mp4", OUT_DIR / "femoral-neck-hemiarthroplasty-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Case 3: Lumbar Disc Herniation (L4–L5 / L5–S1) — Prone Posterior Microdiscectomy
# ──────────────────────────────────────────────────────────────────────
def build_case_lumbar_disc(mats: dict) -> tuple[Path, Path, list[dict]]:
    clear_scene()
    mats = build_cinema_materials()
    data, pos, idx, sc, by_id = load_scene_bundle("zanat-spine")

    # Midline posterior L4-L5 / L5-S1 operative center (~ 21.3, -225.0, 0.0) mm
    cx, cy, cz = 21.3, -225.0, 0.0

    # PRONE POSITION (+1 det):
    # +dy (cranial L4) -> -X, -dy (caudal sacrum) -> +X, -dz (posterior spine) -> +Z UP, -dx (right side!) -> +Y!
    def to_prone(x: float, y: float, z: float) -> Vector:
        return Vector((-(y - cy) * SCALE, -(x - cx) * SCALE, -(z - cz) * SCALE))

    def keep_lumbar(x: float, y: float, z: float) -> bool:
        return -110.0 <= (y - cy) <= 95.0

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
    spine_objs = {}
    for pid, oname, mat in spine_parts:
        if pid not in by_id:
            continue
        bm = extract_bmesh_xform(by_id[pid], pos, idx, sc, to_prone, keep_lumbar)
        if len(bm.faces):
            spine_objs[pid] = create_obj_from_bm(oname, bm, [mat])
        else:
            bm.free()

    # Subperiosteally retract Right Erector Spinae firmly upward (+Y >= 0.42) so midline canal, dura, nerve root, and hernia sit completely open!
    if "right-erector-spinae-muscle" in spine_objs:
        er_mesh = spine_objs["right-erector-spinae-muscle"].data
        for v in er_mesh.vertices:
            if abs(v.co.x - 0.12) < 0.95 and v.co.y < 0.56:
                w = smoothstep(0.95, 0.25, abs(v.co.x - 0.12))
                v.co.y = max(v.co.y, 0.10) + 0.36 * w
                v.co.z -= 0.06 * w
        er_mesh.update()

    # Create a clean posterior hemilaminotomy surgical window in Vertebra L5 so microscope sees down into canal & L5-S1 disc!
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

    # Procedural Ligamentum Flavum spanning L5–S1 interlaminar window (incised/resected in Stage 2)
    lf_bm = bmesh.new()
    bmesh.ops.create_cube(
        lf_bm, size=1.0,
        matrix=Matrix.Translation((0.18, 0.09, 0.16)) @ Matrix.Diagonal((0.24, 0.22, 0.035, 1.0)),
    )
    lf = create_obj_from_bm("Ligamentum_Flavum", lf_bm, [mats["flavum"]])
    key_xform(lf, 1, scale=(1.0, 1.0, 1.0))
    key_xform(lf, 38, scale=(1.0, 1.0, 1.0))
    key_xform(lf, 68, loc=(0.18, 0.22, 0.26), scale=(0.05, 0.05, 0.05))
    key_xform(lf, 144, loc=(0.18, 0.22, 0.26), scale=(0.001, 0.001, 0.001))

    # Sculpt realistic posterolateral Annulus Fibrosus bulge & tear bed on real Disc_L5_S1 mesh (midline PLL restrains midline!)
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

    # Elongated crescentic crimson-brown Annular Tear Rim + recessed dark oval cleft flush inside the L5-S1 fissure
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

    # Anatomically realistic Non-Spherical Bilobed Extruded Nucleus Pulposus (narrow torn-annulus neck -> flattened asymmetric extruded mass)
    hern_bm = bmesh.new()
    bmesh.ops.create_icosphere(hern_bm, subdivisions=3, radius=1.0)
    for v in hern_bm.verts:
        ux, uy, uz = v.co.x, v.co.y, v.co.z
        s = clamp01((uz + 1.0) * 0.5)
        ang = math.atan2(uy, ux)
        # Narrow pinched isthmus at tear exit (s~0.18..0.38), smooth asymmetric bilobed cap above (s~0.55..0.95)
        neck_pinch = 1.0 - 0.58 * math.exp(-(((s - 0.26) / 0.14) ** 2))
        lobe = 1.0 + 0.14 * math.sin(2.0 * ang + 0.6) + 0.07 * math.cos(3.0 * ang + 1.1) + 0.06 * math.cos(4.0 * s)
        r_prof = (0.044 * (1.0 - s) + 0.116 * math.sin(math.pow(max(0.05, s), 0.72) * math.pi)) * neck_pinch * lobe
        v.co.x = ux * r_prof * 1.20 + (s * s) * 0.024
        v.co.y = uy * r_prof * 0.94 + (s * s) * 0.014
        v.co.z = -0.012 + s * 0.145
    bmesh.ops.recalc_face_normals(hern_bm, faces=hern_bm.faces)
    hernia = create_obj_from_bm("Herniated_Disc_Fragment", hern_bm, [mats["hernia"]])
    key_xform(hernia, 1, loc=tuple(tear_pt), rot=(0.06, -0.05, 0.22), scale=(1.0, 1.0, 1.0))
    key_xform(hernia, 102, loc=tuple(tear_pt), rot=(0.06, -0.05, 0.22), scale=(1.0, 1.0, 1.0))
    key_xform(hernia, 128, loc=(tear_pt.x + 0.02, tear_pt.y + 0.09, tear_pt.z + 0.28), rot=(0.24, -0.18, 0.35), scale=(0.86, 0.86, 0.86))
    key_xform(hernia, 138, loc=(tear_pt.x + 0.04, tear_pt.y + 0.15, tear_pt.z + 0.48), rot=(0.30, -0.22, 0.42), scale=(0.001, 0.001, 0.001))
    key_xform(hernia, 144, loc=(tear_pt.x + 0.04, tear_pt.y + 0.15, tear_pt.z + 0.48), rot=(0.30, -0.22, 0.42), scale=(0.001, 0.001, 0.001))

    # Multi-ring traversing Nerve Root segment gently retracted medially (-Y) away from herniated disc in Stage 3..4!
    root_bm = bmesh.new()
    n_rings, n_segs = 11, 16
    r_grid = []
    rot_m = Matrix.Rotation(math.pi * 0.5, 4, "Y") @ Matrix.Rotation(0.28, 4, "X")
    for ir in range(n_rings):
        u_r = ir / (n_rings - 1)
        z_local = (u_r - 0.5) * 0.68
        rad_r = 0.038 * (1.0 - u_r) + 0.030 * u_r
        ring = []
        for iseg in range(n_segs):
            th_r = (2.0 * math.pi * iseg) / n_segs
            p_r = rot_m @ Vector((math.cos(th_r) * rad_r, math.sin(th_r) * rad_r, z_local))
            ring.append(root_bm.verts.new(p_r))
        r_grid.append(ring)
    for ir in range(n_rings - 1):
        for iseg in range(n_segs):
            nis = (iseg + 1) % n_segs
            root_bm.faces.new((r_grid[ir][iseg], r_grid[ir][nis], r_grid[ir + 1][nis], r_grid[ir + 1][iseg]))
    root_bm.faces.new(r_grid[0][::-1])
    root_bm.faces.new(r_grid[-1])
    bmesh.ops.recalc_face_normals(root_bm, faces=root_bm.faces)
    root_seg = create_obj_from_bm("Traversing_Nerve_Root_Segment", root_bm, [mats["nerve_risk"]])
    key_xform(root_seg, 1, loc=(tear_pt.x - 0.03, tear_pt.y - 0.02, tear_pt.z + 0.095))
    key_xform(root_seg, 72, loc=(tear_pt.x - 0.03, tear_pt.y - 0.02, tear_pt.z + 0.095))
    key_xform(root_seg, 98, loc=(0.14, -0.06, 0.06), rot=(0.0, 0.0, -0.14))
    key_xform(root_seg, 136, loc=(0.14, -0.01, 0.05), rot=(0.0, 0.0, -0.08))
    key_xform(root_seg, 144, loc=(0.14, -0.01, 0.05), rot=(0.0, 0.0, -0.08))

    # Fine micro nerve root retractor (shifted slightly cranial so herniation crater stays unobstructed)
    mret_bm = bmesh.new()
    bmesh.ops.create_cube(mret_bm, size=1.0, matrix=Matrix.Translation((0.0, -0.35, 0.36)) @ Matrix.Diagonal((0.024, 0.72, 0.020, 1.0)))
    bmesh.ops.create_cube(mret_bm, size=1.0, matrix=Matrix.Translation((0.0, -0.01, 0.16)) @ Matrix.Diagonal((0.038, 0.016, 0.42, 1.0)))
    mret = create_obj_from_bm("Micro_Root_Retractor", mret_bm, [mats["steel"]])
    key_xform(mret, 1, loc=(0.08, 0.08, 0.45), scale=(0.001, 0.001, 0.001))
    key_xform(mret, 72, loc=(0.08, 0.08, 0.25), scale=(1.0, 1.0, 1.0))
    key_xform(mret, 98, loc=(0.08, -0.06, 0.04), scale=(1.0, 1.0, 1.0))
    key_xform(mret, 144, loc=(0.08, -0.03, 0.04), scale=(1.0, 1.0, 1.0))

    # Taylor/Caspar wound retractors holding lumbar skin/fat/paraspinal flaps open around canal (y=0.06 center)
    for rname, sgn in (("Lumbar_Retractor_R", 1), ("Lumbar_Retractor_L", -1)):
        ret = build_retractor_blade(rname, sgn, mats, width=0.26, depth=0.22)
        key_xform(ret, 1, loc=(0.12, 0.08 + sgn * 0.12, 0.42), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 18, loc=(0.12, 0.08 + sgn * 0.14, 0.36), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 44, loc=(0.12, 0.08 + sgn * 0.44, 0.28), rot=(-sgn * 0.18, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 144, loc=(0.12, 0.08 + sgn * 0.44, 0.28), rot=(-sgn * 0.18, 0.0, 0.0), scale=(1.0, 1.0, 1.0))

    skin_flap = build_layered_flap_shell("Lumbar_Skin_Flap", Vector((0.12, 0.08, 0.46)), 0.72, 0.30, 0.46, 0.04, 0.36, mats["skin"])
    fat_flap = build_layered_flap_shell("Lumbar_Fat_Flap", Vector((0.12, 0.08, 0.42)), 0.68, 0.27, 0.42, 0.035, 0.32, mats["fat"])
    for fl in (skin_flap, fat_flap):
        key_shape(fl, [(1, 0.10), (12, 0.16), (40, 0.96), (144, 1.0)])

    # Deep lumbar soft-tissue canal floor behind vertebrae so no dark empty hole appears
    l_bed = bmesh.new()
    bmesh.ops.create_cube(l_bed, size=1.0, matrix=Matrix.Translation((0.12, 0.0, -0.45)) @ Matrix.Diagonal((2.8, 2.2, 0.12, 1.0)))
    create_obj_from_bm("Lumbar_Floor_Bed", l_bed, [mats["muscle_c"]])

    build_or_backdrop((0.1, 0.0, 0.0), z_floor=-0.68, size_xy=(4.8, 3.2), mats=mats)
    build_surgical_drape_window("Lumbar_Drape", (0.12, 0.08, 0.44), 0.80, 0.52, 0.44, mats, border=0.95)

    cam, _ = setup_or_studio(bpy.context.scene, (0.14, 0.10, 0.06))
    cam.data.lens = 40.0
    # Pure -Y offset overhead microscope view -> zero gimbal twist (-X=L4 cranial left, +X=Sacrum right, +Y=Lateral muscle up)!
    key_xform(cam, 1, loc=(0.14, -0.68, 2.30))
    key_xform(cam, 72, loc=(0.14, -0.58, 2.16))
    key_xform(cam, 144, loc=(0.14, -0.62, 2.22))

    track_specs = [
        {"id": "erector", "en": "Erector spinae muscle", "ko": "척주세움근", "cls": "muscle", "part": "right-erector-spinae-muscle", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Right_Erector_Spinae"], "hint_pt": Vector((-0.14, 0.36, 0.22)), "hint_w": 5.5,
         "pt_fn": lambda f: Vector((0.02, 0.46, 0.24))},
        {"id": "lamina_l5", "en": "Vertebra L5 (Lamina)", "ko": "제5요추 후궁", "cls": "bone", "part": "vertebra-l5", "risk": False, "appear": [0.0, 1.0],
         "obj_names": ["Vert_L5"], "hint_pt": Vector((0.02, 0.06, 0.24)),
         "pt_fn": lambda f: Vector((0.02, 0.06, 0.24))},
        {"id": "dura", "en": "Spinal dura / Cauda equina", "ko": "척수경막 · 말총", "cls": "nerve", "part": "cauda-equina", "risk": True, "appear": [0.22, 1.0],
         "obj_names": ["Cauda_Equina", "Spinal_Dura"], "hint_pt": Vector((0.16, -0.02, 0.08)),
         "pt_fn": lambda f: Vector((0.16, -0.02, 0.08))},
        {"id": "nerve_root", "en": "L5 / S1 Nerve root", "ko": "요추 신경근 · ⚠ 견인 감압", "cls": "nerve", "part": "right-posterior-root-of-spinal-nerve", "risk": True, "appear": [0.28, 1.0],
         "obj_names": ["Traversing_Nerve_Root_Segment", "Spinal_Nerve_Root"], "hint_pt": root_seg.matrix_world @ Vector((0.0, 0.0, 0.0)),
         "pt_fn": lambda f: root_seg.matrix_world @ Vector((0.0, 0.0, 0.0))},
        {"id": "hernia", "en": "Herniated disc (L5–S1)", "ko": "탈출 수핵 조각", "cls": "bone", "part": "intervertebral-disc-l5-s1", "risk": False, "appear": [0.22, 0.90], "ref_u": 0.56,
         "obj_names": ["Herniated_Disc_Fragment"], "hint_pt": tear_pt,
         "pt_fn": lambda f, tp=tear_pt: Vector((tp.x, tp.y, tp.z + 0.04))},
        {"id": "lumbar_a", "en": "Lumbar vessels", "ko": "요추 분절 동·정맥", "cls": "artery", "part": "right-lumbar-arteries", "risk": True, "appear": [0.25, 1.0],
         "obj_names": ["Lumbar_Arteries"], "hint_pt": Vector((-0.38, 0.24, -0.04)),
         "pt_fn": lambda f: Vector((-0.38, 0.24, -0.04))},
    ]
    return OUT_DIR / "lumbar-microdiscectomy.mp4", OUT_DIR / "lumbar-microdiscectomy-poster.png", track_specs


# ──────────────────────────────────────────────────────────────────────
# Cycles OPTIX GPU Render + Camera Tracking Export + FFMPEG Encode
# ──────────────────────────────────────────────────────────────────────
def configure_cycles_gpu(scene: bpy.types.Scene, is_preview: bool = False) -> str:
    scene.view_settings.view_transform = "Filmic"
    scene.view_settings.look = "Medium High Contrast"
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
    for backend, denoiser in (("OPTIX", "OPTIX"), ("CUDA", "OPENIMAGEDENOISE")):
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
                scene.cycles.adaptive_threshold = 0.05
                scene.cycles.use_denoising = True
                scene.cycles.denoiser = denoiser
                if hasattr(scene.cycles, "denoising_input_passes"):
                    scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
                scene.cycles.max_bounces = 3
                scene.cycles.diffuse_bounces = 1
                scene.cycles.glossy_bounces = 2
                scene.cycles.transmission_bounces = 1
                scene.cycles.transparent_max_bounces = 2
                scene.cycles.caustics_reflective = False
                scene.cycles.caustics_refractive = False
                print(f"[cinema] Cycles GPU ready: {backend} ({gpus[0].name}), {SAMPLES} spp + {denoiser} ({RES_X}x{RES_Y})")
                return backend
        except Exception as exc:
            print(f"[cinema] {backend} unavailable: {exc}")

    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 24
    scene.eevee.use_gtao = True
    print("[cinema] Falling back to BLENDER_EEVEE")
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

        best_vis = None  # (score, oname, pidx, px, py)
        best_wide = None
        best_near = None  # fallback nearest to hint_pt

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

    for fr in TRACK_FRAMES:
        scene.frame_set(fr)
        bpy.context.view_layer.update()
        deps = bpy.context.evaluated_depsgraph_get()
        t_norm = round((fr - 1) / max(1, FRAME_END - 1), 3)
        for idx_s, sp in enumerate(track_specs):
            anch = anchors[idx_s]
            pt = None
            if anch is not None:
                oname, pidx = anch
                obj = bpy.data.objects.get(oname)
                if obj is not None:
                    eobj = obj.evaluated_get(deps)
                    emesh = eobj.to_mesh()
                    try:
                        if pidx < len(emesh.polygons):
                            pt = eobj.matrix_world @ emesh.polygons[pidx].center
                    finally:
                        eobj.to_mesh_clear()
            if pt is None:
                pt = sp["pt_fn"](fr)
            co = world_to_camera_view(scene, cam, pt)
            px = round(max(4.0, min(96.0, float(co.x) * 100.0)), 1)
            py = round(max(6.0, min(94.0, (1.0 - float(co.y)) * 100.0)), 1)
            out[idx_s]["track"].append([t_norm, px, py])
    return out


def find_ffmpeg() -> str:
    ff = shutil.which("ffmpeg")
    if ff:
        return ff
    winget = Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft" / "WinGet" / "Links" / "ffmpeg.exe"
    if winget.exists():
        return str(winget)
    raise RuntimeError("ffmpeg not found on PATH or WinGet Links")


def run_case(name: str, builder, args: argparse.Namespace) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    args.frames_dir.mkdir(parents=True, exist_ok=True)
    mp4_path, poster_path, track_specs = builder({})
    scene = bpy.context.scene
    if args.tracks_only:
        scene.render.resolution_x = RES_X
        scene.render.resolution_y = RES_Y
        scene.render.resolution_percentage = 100
    else:
        configure_cycles_gpu(scene, is_preview=args.preview_only)

    tracks = extract_camera_tracks(scene, track_specs)
    tracks_path = args.frames_dir / f"{name}_tracks.json"
    tracks_path.write_text(json.dumps(tracks, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[cinema] wrote tracks ({len(tracks)} labels): {tracks_path}")

    if args.tracks_only:
        return

    if args.preview_only:
        pv_path = args.frames_dir / f"preview_{name}.png"
        scene.frame_set(args.preview_frame)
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

    ff = find_ffmpeg()
    poster_src = case_frames / f"frame_{_kf(112 if name == 'lumbar_disc' else 132):04d}.jpg"
    if not poster_src.exists():
        poster_src = case_frames / f"frame_{FRAME_END:04d}.jpg"
    if poster_src.exists():
        subprocess.run([ff, "-y", "-i", str(poster_src), str(poster_path)], check=True)
        print(f"[cinema] poster saved: {poster_path}")

    if not args.no_encode:
        cmd = [
            ff, "-y",
            "-framerate", str(FPS),
            "-i", str(case_frames / "frame_%04d.jpg"),
            "-c:v", "libx264",
            "-profile:v", "high",
            "-level", "4.1",
            "-pix_fmt", "yuv420p",
            "-crf", "18",
            "-preset", "slow",
            "-movflags", "+faststart",
            str(mp4_path),
        ]
        subprocess.run(cmd, check=True)
        sz = mp4_path.stat().st_size
        print(f"[cinema] encoded MP4: {mp4_path} ({sz / 1024:.1f} KB)")


CASES = {
    "supracondylar": build_case_supracondylar,
    "supracondylar_open": build_case_supracondylar_open,
    "femoral_neck": build_case_femoral_neck,
    "lumbar_disc": build_case_lumbar_disc,
}


def main() -> None:
    global RES_X, RES_Y, SAMPLES
    args = parse_args()
    if args.res_x > 0:
        RES_X = args.res_x
    if args.res_y > 0:
        RES_Y = args.res_y
    if args.samples > 0:
        SAMPLES = args.samples
    targets = list(CASES.keys()) if args.case == "all" else [args.case]
    for name in targets:
        run_case(name, CASES[name], args)


if __name__ == "__main__":
    main()
