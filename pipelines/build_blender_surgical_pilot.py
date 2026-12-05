"""build_blender_surgical_pilot.py — Blender 3.6+ 헤드리스 수술 3D 파일럿 생성기.

실제 MedKOS 해부 메쉬(docs/assets/atlas3d/models/o3d-upper-limb.js)에서 위팔뼈·노뼈·자뼈·
위팔동맥·정중신경·요골신경을 직접 불러와 소아 위팔뼈 과상부 골절(CRPP) 수술 장면을 구축하고,
다음 두 결과물을 한 번에 결정적으로 생성한다:
  - 방향 A: docs/assets/atlas3d/blender/supracondylar-crpp.glb (실시간 Shape Key · 애니메이션 .glb)
  - 방향 B: 렌더링 프레임 PNG + docs/assets/atlas3d/blender/supracondylar-crpp-poster.png
           (이후 ffmpeg 로 docs/assets/atlas3d/blender/supracondylar-crpp.mp4 인코딩)

실행 예:
  blender.exe --background --python pipelines/build_blender_surgical_pilot.py -- ^
      --frames-dir "<scratch>/blender_frames"
"""
from __future__ import annotations

import argparse
import base64
import json
import math
import shutil
import struct
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
SRC_SCENE = ROOT / "docs" / "assets" / "atlas3d" / "models" / "o3d-upper-limb.js"
OUT_DIR = ROOT / "docs" / "assets" / "atlas3d" / "blender"
OUT_GLB = OUT_DIR / "supracondylar-crpp.glb"
OUT_POSTER = OUT_DIR / "supracondylar-crpp-poster.png"

FPS = 24
FRAME_END = 216
SCALE = 0.01  # 100 mm = 1.0 Blender unit


def srgb_to_lin(c: float) -> float:
    return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92


def hex_lin(h: str, a: float = 1.0) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b), a)


def lerp_rgba(c1, c2, t: float):
    t = max(0.0, min(1.0, t))
    return tuple(c1[i] + (c2[i] - c1[i]) * t for i in range(4))


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames-dir", type=Path, default=None)
    ap.add_argument("--skip-render", action="store_true")
    return ap.parse_args(argv)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = FRAME_END


def make_material(
    name: str,
    color_hex: str,
    *,
    roughness: float = 0.45,
    metallic: float = 0.0,
    use_vcol: bool = False,
    clearcoat: float = 0.0,
    subsurface: float = 0.0,
    emission_hex: str | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if use_vcol:
        vc = nt.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Color"
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = hex_lin(color_hex)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Clearcoat" in bsdf.inputs:
        bsdf.inputs["Clearcoat"].default_value = clearcoat
    if "Clearcoat Roughness" in bsdf.inputs:
        bsdf.inputs["Clearcoat Roughness"].default_value = 0.16
    if "Subsurface" in bsdf.inputs and subsurface > 0:
        bsdf.inputs["Subsurface"].default_value = subsurface
    if emission_hex and "Emission" in bsdf.inputs:
        bsdf.inputs["Emission"].default_value = hex_lin(emission_hex)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def load_o3d_upper_limb() -> tuple[dict, tuple[float, ...], tuple[int, ...], list[float]]:
    raw = SRC_SCENE.read_text(encoding="utf-8")
    data = json.loads(raw[raw.index("={") + 1: raw.rindex("}") + 1])
    pos_bytes = base64.b64decode(data["pos"])
    pos = struct.unpack("<" + str(len(pos_bytes) // 2) + "h", pos_bytes)
    idx_bytes = base64.b64decode(data["idx"])
    if data.get("idx32"):
        idx = struct.unpack("<" + str(len(idx_bytes) // 4) + "I", idx_bytes)
    else:
        idx = struct.unpack("<" + str(len(idx_bytes) // 2) + "H", idx_bytes)
    return data, pos, idx, data["scale"]


def extract_part_bmesh(
    part: dict,
    pos: tuple[float, ...],
    idx: tuple[int, ...],
    sc: list[float],
    center: tuple[float, float, float],
    y_clip: float = 115.0,
) -> bmesh.types.BMesh:
    v0, nv, i0, ni = part["r"]
    cx, cy, cz = center
    raw_verts = []
    for k in range(nv):
        tx = pos[3 * (v0 + k)] * sc[0]
        ty = pos[3 * (v0 + k) + 1] * sc[1]
        tz = pos[3 * (v0 + k) + 2] * sc[2]
        raw_verts.append((tx, ty, tz))

    bm = bmesh.new()
    vmap: dict[int, bmesh.types.BMVert] = {}
    for t in range(ni // 3):
        a = idx[i0 + 3 * t]
        b = idx[i0 + 3 * t + 1]
        c = idx[i0 + 3 * t + 2]
        if a >= nv or b >= nv or c >= nv:
            continue
        ya, yb, yc = raw_verts[a][1], raw_verts[b][1], raw_verts[c][1]
        if abs(ya - cy) > y_clip and abs(yb - cy) > y_clip and abs(yc - cy) > y_clip:
            continue
        verts = []
        for vi in (a, b, c):
            if vi not in vmap:
                tx, ty, tz = raw_verts[vi]
                bx = (tx - cx) * SCALE
                by = -(tz - cz) * SCALE
                bz = (ty - cy) * SCALE
                vmap[vi] = bm.verts.new((bx, by, bz))
            verts.append(vmap[vi])
        if len({verts[0], verts[1], verts[2]}) == 3:
            try:
                bm.faces.new(verts)
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def paint_mesh_vcol(mesh: bpy.types.Mesh, color_fn) -> None:
    if "Color" in mesh.color_attributes:
        attr = mesh.color_attributes["Color"]
    else:
        attr = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    verts = mesh.vertices
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            v = verts[mesh.loops[li].vertex_index]
            attr.data[li].color = color_fn(v.co, poly.material_index)


def create_mesh_object(name: str, bm: bmesh.types.BMesh, mats: list[bpy.types.Material]) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    for m in mats:
        mesh.materials.append(m)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def build_fractured_humerus(
    part: dict,
    pos: tuple[float, ...],
    idx: tuple[int, ...],
    sc: list[float],
    center: tuple[float, float, float],
    mat_bone: bpy.types.Material,
    mat_marrow: bpy.types.Material,
) -> tuple[bpy.types.Object, bpy.types.Object]:
    out = []
    ivory = hex_lin("#efe2c6")
    coral_edge = hex_lin("#e04b20")
    marrow_c = hex_lin("#8c1720")

    for name, keep_upper in (("Humerus_Proximal", True), ("Humerus_Distal", False)):
        bm = extract_part_bmesh(part, pos, idx, sc, center, y_clip=120.0)
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        res = bmesh.ops.bisect_plane(
            bm,
            geom=geom,
            plane_co=(0.0, 0.0, 0.0),
            plane_no=(0.06, -0.08, 0.995),
            clear_inner=keep_upper,
            clear_outer=not keep_upper,
        )
        cut_edges = [g for g in res.get("geom_cut", []) if isinstance(g, bmesh.types.BMEdge)]
        if cut_edges:
            try:
                filled = bmesh.ops.triangle_fill(bm, edges=cut_edges, use_beauty=True)
                for f in filled.get("faces", []):
                    f.material_index = 1
            except Exception:
                pass
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        obj = create_mesh_object(name, bm, [mat_bone, mat_marrow])
        paint_mesh_vcol(
            obj.data,
            lambda co, mi: marrow_c
            if mi == 1
            else lerp_rgba(ivory, coral_edge, max(0.0, 1.0 - abs(co.z) / 0.14) ** 1.4 * 0.72),
        )
        out.append(obj)
    return out[0], out[1]


def make_layered_shell(
    name: str,
    *,
    r_outer: float,
    thick: float,
    z_min: float,
    z_max: float,
    half_inc: float,
    open_ang: float,
    curl_out: float,
    base_hex: str,
    edge_hex: str,
    roughness: float,
    clearcoat: float = 0.0,
    subsurface: float = 0.0,
    bump_amp: float = 0.0,
    bump_freq: float = 28.0,
    seed: float = 0.0,
    static_open: float = 0.0,
    n_ang: int = 32,
    n_z: int = 44,
) -> bpy.types.Object:
    """해부학적 곡면 3D 연부조직 층(좌·우 절개 플랩 + 두께 벽면 + Shape Key Open)."""
    max_ang = 2.05  # ~117 deg each side around -Y surgical face
    r_inner = r_outer - thick

    def surf_pt(side: int, u: float, v: float, is_outer: bool, open_k: float) -> Vector:
        z = z_min + v * (z_max - z_min)
        ang0 = side * (0.004 + u * (max_ang - 0.004))
        env = math.cos(min(1.0, abs(z) / half_inc) * math.pi * 0.5) ** 1.35 if abs(z) < half_inc else 0.0
        ang_fall = (1.0 - u) ** 1.45
        ang = ang0 + side * open_ang * open_k * env * ang_fall
        r = r_outer if is_outer else r_inner
        r += curl_out * open_k * env * ((1.0 - u) ** 2.3)
        if bump_amp > 0.0:
            if seed > 5.0:
                n1 = math.sin(ang * bump_freq * 1.4 + seed) * 0.65 + math.cos(z * bump_freq * 0.45 + ang * 8.0) * 0.35
            else:
                n1 = math.sin(ang * bump_freq + seed) * math.cos(z * bump_freq * 1.15 - seed) + 0.45 * math.sin(
                    (ang * 1.8 - z * 2.1) * bump_freq * 0.7
                )
            r += bump_amp * n1 * (1.0 if is_outer else 0.35)
        x = r * math.sin(ang)
        y = -r * math.cos(ang)
        return Vector((x, y, z))

    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    v_meta: list[tuple[int, float, float, bool]] = []

    for side in (-1, 1):
        out_grid = [[None] * (n_z + 1) for _ in range(n_ang + 1)]
        in_grid = [[None] * (n_z + 1) for _ in range(n_ang + 1)]
        for iu in range(n_ang + 1):
            u = iu / n_ang
            for iv in range(n_z + 1):
                v = iv / n_z
                vo = bm.verts.new(surf_pt(side, u, v, True, static_open))
                v_meta.append((side, u, v, True))
                vi = bm.verts.new(surf_pt(side, u, v, False, static_open))
                v_meta.append((side, u, v, False))
                out_grid[iu][iv] = vo
                in_grid[iu][iv] = vi

        for iu in range(n_ang):
            for iv in range(n_z):
                a, b, c, d = out_grid[iu][iv], out_grid[iu + 1][iv], out_grid[iu + 1][iv + 1], out_grid[iu][iv + 1]
                ia, ib, ic, id_ = in_grid[iu][iv], in_grid[iu + 1][iv], in_grid[iu + 1][iv + 1], in_grid[iu][iv + 1]
                if side > 0:
                    bm.faces.new((a, b, c, d))
                    bm.faces.new((ia, id_, ic, ib))
                else:
                    bm.faces.new((a, d, c, b))
                    bm.faces.new((ia, ib, ic, id_))
        for iv in range(n_z):
            o0, o1 = out_grid[0][iv], out_grid[0][iv + 1]
            i0, i1 = in_grid[0][iv], in_grid[0][iv + 1]
            if side > 0:
                bm.faces.new((o0, o1, i1, i0))
            else:
                bm.faces.new((o0, i0, i1, o1))
            eo0, eo1 = out_grid[n_ang][iv], out_grid[n_ang][iv + 1]
            ei0, ei1 = in_grid[n_ang][iv], in_grid[n_ang][iv + 1]
            if side > 0:
                bm.faces.new((eo0, ei0, ei1, eo1))
            else:
                bm.faces.new((eo0, eo1, ei1, ei0))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    for p in mesh.polygons:
        p.use_smooth = True

    mat = make_material(
        name + "_Mat",
        base_hex,
        roughness=roughness,
        use_vcol=True,
        clearcoat=clearcoat,
        subsurface=subsurface,
    )
    mesh.materials.append(mat)

    base_c = hex_lin(base_hex)
    edge_c = hex_lin(edge_hex)
    attr = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vidx = mesh.loops[li].vertex_index
            side, u, v, is_outer = v_meta[vidx]
            z = z_min + v * (z_max - z_min)
            env = math.cos(min(1.0, abs(z) / half_inc) * math.pi * 0.5) if abs(z) < half_inc else 0.0
            lip = max(0.0, 1.0 - u / 0.16) * env
            shade = 0.0 if is_outer else 0.25
            w = min(1.0, lip * 0.85 + shade * 0.45)
            tex = 0.055 * math.sin(u * 42.0 + v * 36.0 + seed)
            c = lerp_rgba(base_c, edge_c, w)
            attr.data[li].color = (
                max(0.0, min(1.0, c[0] + tex)),
                max(0.0, min(1.0, c[1] + tex * 0.8)),
                max(0.0, min(1.0, c[2] + tex * 0.6)),
                1.0,
            )

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)

    if static_open == 0.0:
        obj.shape_key_add(name="Basis", from_mix=False)
        sk = obj.shape_key_add(name="Open", from_mix=False)
        for vidx, (side, u, v, is_outer) in enumerate(v_meta):
            sk.data[vidx].co = surf_pt(side, u, v, is_outer, 1.0)
    return obj


def key_shape(obj: bpy.types.Object, kf_list: list[tuple[int, float]]) -> None:
    sk = obj.data.shape_keys.key_blocks["Open"]
    for fr, val in kf_list:
        sk.value = val
        sk.keyframe_insert(data_path="value", frame=fr)


def key_xform(
    obj: bpy.types.Object,
    frame: int,
    loc: tuple[float, float, float] | None = None,
    rot: tuple[float, float, float] | None = None,
    scale: tuple[float, float, float] | None = None,
) -> None:
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert(data_path="location", frame=frame)
    if rot is not None:
        obj.rotation_euler = rot
        obj.keyframe_insert(data_path="rotation_euler", frame=frame)
    if scale is not None:
        obj.scale = scale
        obj.keyframe_insert(data_path="scale", frame=frame)


def build_scalpel(mat_steel: bpy.types.Material, mat_blade: bpy.types.Material) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0.0, -0.34, 0.0)) @ Matrix.Diagonal((0.018, 0.42, 0.042, 1.0)))
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0.0, -0.10, -0.005)) @ Matrix.Diagonal((0.010, 0.12, 0.022, 1.0)))
    for f in bm.faces:
        f.material_index = 0
    b_bm = bmesh.new()
    bmesh.ops.create_cone(
        b_bm,
        cap_ends=True,
        segments=8,
        radius1=0.002,
        radius2=0.018,
        depth=0.11,
        matrix=Matrix.Translation((0.0, -0.045, 0.0)) @ Matrix.Rotation(math.pi * 0.5, 4, "X") @ Matrix.Diagonal((0.28, 1.0, 1.0, 1.0)),
    )
    for f in b_bm.faces:
        f.material_index = 1
    mesh = bpy.data.meshes.new("Scalpel")
    bm.to_mesh(mesh)
    bm.free()
    b_mesh = bpy.data.meshes.new("Scalpel_Blade_Tmp")
    b_bm.to_mesh(b_mesh)
    b_bm.free()

    bm_all = bmesh.new()
    bm_all.from_mesh(mesh)
    bm_all.from_mesh(b_mesh)
    bm_all.to_mesh(mesh)
    bm_all.free()
    bpy.data.meshes.remove(b_mesh)
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.materials.append(mat_steel)
    mesh.materials.append(mat_blade)
    obj = bpy.data.objects.new("Scalpel", mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def build_retractor(name: str, side: int, mat_steel: bpy.types.Material) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_cube(
        bm,
        size=1.0,
        matrix=Matrix.Translation((0.0, 0.09, 0.0)) @ Matrix.Diagonal((0.016, 0.22, 0.24, 1.0)),
    )
    bmesh.ops.create_cube(
        bm,
        size=1.0,
        matrix=Matrix.Translation((-side * 0.028, 0.19, 0.0)) @ Matrix.Diagonal((0.060, 0.018, 0.24, 1.0)),
    )
    bmesh.ops.create_cube(
        bm,
        size=1.0,
        matrix=Matrix.Translation((side * 0.24, -0.05, 0.0))
        @ Matrix.Rotation(-side * 0.22, 4, "Z")
        @ Matrix.Diagonal((0.46, 0.020, 0.11, 1.0)),
    )
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.004, segments=2, affect="EDGES")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return create_mesh_object(name, bm, [mat_steel])


def build_kwire(name: str, mat_steel: bpy.types.Material, mat_cap: bpy.types.Material) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        segments=14,
        radius1=0.012,
        radius2=0.011,
        depth=0.76,
        matrix=Matrix.Translation((0.0, 0.0, 0.38)),
    )
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        segments=14,
        radius1=0.011,
        radius2=0.001,
        depth=0.07,
        matrix=Matrix.Translation((0.0, 0.0, 0.795)),
    )
    for f in bm.faces:
        f.material_index = 0
    cap_bm = bmesh.new()
    bmesh.ops.create_cone(
        cap_bm,
        cap_ends=True,
        segments=16,
        radius1=0.024,
        radius2=0.020,
        depth=0.055,
        matrix=Matrix.Translation((0.0, 0.0, -0.025)),
    )
    for f in cap_bm.faces:
        f.material_index = 1

    mesh = bpy.data.meshes.new(name)
    m_tmp = bpy.data.meshes.new(name + "_cap")
    bm.to_mesh(mesh)
    bm.free()
    cap_bm.to_mesh(m_tmp)
    cap_bm.free()
    bm_all = bmesh.new()
    bm_all.from_mesh(mesh)
    bm_all.from_mesh(m_tmp)
    bm_all.to_mesh(mesh)
    bm_all.free()
    bpy.data.meshes.remove(m_tmp)
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.materials.append(mat_steel)
    mesh.materials.append(mat_cap)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def build_vessel_loop(name: str, pts: list[tuple[float, float, float]], mat: bpy.types.Material) -> bpy.types.Object:
    curve = bpy.data.curves.new(name + "_Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.0085
    curve.bevel_resolution = 4
    sp = curve.splines.new("NURBS")
    sp.points.add(len(pts) - 1)
    for i, (x, y, z) in enumerate(pts):
        sp.points[i].co = (x, y, z, 1.0)
    sp.use_endpoint_u = True
    c_obj = bpy.data.objects.new(name + "_Tmp", curve)
    bpy.context.collection.objects.link(c_obj)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    eval_obj = c_obj.evaluated_get(deps)
    mesh = bpy.data.meshes.new_from_object(eval_obj)
    mesh.name = name
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.materials.append(mat)
    bpy.data.objects.remove(c_obj, do_unlink=True)
    bpy.data.curves.remove(curve, do_unlink=True)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def build_incision_marker(r_surf: float, mat: bpy.types.Material) -> bpy.types.Object:
    bm = bmesh.new()
    for i in range(-4, 5):
        z = i * 0.088
        bmesh.ops.create_cube(
            bm,
            size=1.0,
            matrix=Matrix.Translation((0.0, -(r_surf + 0.006), z)) @ Matrix.Diagonal((0.011, 0.006, 0.052, 1.0)),
        )
    return create_mesh_object("Incision_Marker", bm, [mat])


def build_hematoma(mat: bpy.types.Material) -> bpy.types.Object:
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.145)
    for v in bm.verts:
        nx, ny, nz = v.co.x, v.co.y, v.co.z
        w = 1.0 + 0.24 * math.sin(nx * 24.0 + ny * 18.0) * math.cos(nz * 22.0)
        v.co.x *= 1.25 * w
        v.co.y *= 0.85 * w
        v.co.z *= 0.55 * w
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return create_mesh_object("Hematoma", bm, [mat])


def orient_z_to(vec: Vector) -> Euler:
    q = Vector((0.0, 0.0, 1.0)).rotation_difference(vec.normalized())
    return q.to_euler()


def build_scene() -> None:
    clear_scene()
    data, pos, idx, sc = load_o3d_upper_limb()
    parts_by_id = {p["id"]: p for p in data["parts"]}

    hum = parts_by_id["humerus"]
    v0, nv, _, _ = hum["r"]
    sl = []
    for k in range(nv):
        tx = pos[3 * (v0 + k)] * sc[0]
        ty = pos[3 * (v0 + k) + 1] * sc[1]
        tz = pos[3 * (v0 + k) + 2] * sc[2]
        if -26.0 <= ty <= -4.0:
            sl.append((tx, ty, tz))
    cx = sum(p[0] for p in sl) / len(sl)
    cy = sum(p[1] for p in sl) / len(sl)
    cz = sum(p[2] for p in sl) / len(sl)
    center = (cx, cy, cz)
    print(f"[pilot] fracture center mm = ({cx:.1f}, {cy:.1f}, {cz:.1f}), samples={len(sl)}")

    mat_bone = make_material("Bone_Cortex", "#efe2c6", roughness=0.48, use_vcol=True, subsurface=0.06)
    mat_marrow = make_material("Bone_Marrow", "#8c1720", roughness=0.76, use_vcol=True)
    mat_forearm = make_material("Bone_Forearm", "#e6d8ba", roughness=0.52, subsurface=0.05)
    mat_artery = make_material("Brachial_Artery_Mat", "#d61a26", roughness=0.22, clearcoat=0.45)
    mat_nerve = make_material("Nerve_Mat", "#f2d87a", roughness=0.28, clearcoat=0.22)
    mat_hematoma = make_material("Hematoma_Mat", "#5b0711", roughness=0.14, clearcoat=0.75)
    mat_steel = make_material("Surgical_Steel", "#e6eef8", roughness=0.18, metallic=0.72, clearcoat=0.35)
    mat_blade = make_material("Scalpel_Blade", "#f1f5f9", roughness=0.12, metallic=0.80, clearcoat=0.40)
    mat_cap = make_material("KWire_Cap", "#10b981", roughness=0.26, metallic=0.35, emission_hex="#059669", emission_strength=0.45)
    mat_vloop_a = make_material("VesselLoop_Blue", "#0ea5e9", roughness=0.28, emission_hex="#0284c7", emission_strength=0.30)
    mat_vloop_n = make_material("VesselLoop_Gold", "#facc15", roughness=0.28, emission_hex="#ca8a04", emission_strength=0.30)
    mat_marker = make_material("Skin_Marker", "#7c3aed", roughness=0.60, emission_hex="#6d28d9", emission_strength=0.35)

    # 1. 실제 해부학 뼈 · 혈관 · 신경 배치
    hum_prox, hum_dist = build_fractured_humerus(hum, pos, idx, sc, center, mat_bone, mat_marrow)
    dist_pivot = bpy.data.objects.new("Distal_Pivot", None)
    bpy.context.collection.objects.link(dist_pivot)
    hum_dist.parent = dist_pivot

    for pid, obj_name, mat in (
        ("radius", "Radius_Prox", mat_forearm),
        ("ulna", "Ulna_Prox", mat_forearm),
    ):
        if pid in parts_by_id:
            bm = extract_part_bmesh(parts_by_id[pid], pos, idx, sc, center, y_clip=114.0)
            if len(bm.faces):
                o = create_mesh_object(obj_name, bm, [mat])
                o.parent = dist_pivot
            else:
                bm.free()

    nv_centers = {}
    for pid, obj_name, mat in (
        ("brachial-artery", "Brachial_Artery", mat_artery),
        ("median-nerve", "Median_Nerve", mat_nerve),
        ("radial-nerve", "Radial_Nerve", mat_nerve),
    ):
        if pid in parts_by_id:
            bm = extract_part_bmesh(parts_by_id[pid], pos, idx, sc, center, y_clip=112.0)
            if len(bm.faces):
                near = [v.co.copy() for v in bm.verts if abs(v.co.z) < 0.25]
                if near:
                    nv_centers[pid] = sum(near, Vector()) / len(near)
                create_mesh_object(obj_name, bm, [mat])
            else:
                bm.free()

    hematoma = build_hematoma(mat_hematoma)
    hematoma.location = (0.01, -0.02, 0.0)

    key_xform(dist_pivot, 1, loc=(0.04, 0.13, 0.025), rot=(-0.30, 0.06, 0.07))
    key_xform(dist_pivot, 144, loc=(0.04, 0.13, 0.025), rot=(-0.30, 0.06, 0.07))
    key_xform(dist_pivot, 176, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))
    key_xform(dist_pivot, FRAME_END, loc=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0))

    key_xform(hematoma, 1, scale=(1.0, 1.0, 1.0))
    key_xform(hematoma, 144, scale=(1.0, 1.0, 1.0))
    key_xform(hematoma, 178, scale=(0.38, 0.38, 0.38))
    key_xform(hematoma, FRAME_END, scale=(0.38, 0.38, 0.38))

    # 2. 4개 동심 연부조직 층 + 멸균 수술포 (신경·혈관 최대 반경 0.40 밖으로 충분한 간극 확보)
    make_layered_shell(
        "Surgical_Drape",
        r_outer=0.578,
        thick=0.012,
        z_min=-0.74,
        z_max=0.74,
        half_inc=0.58,
        open_ang=0.88,
        curl_out=0.015,
        base_hex="#0d6c75",
        edge_hex="#084c54",
        roughness=0.86,
        static_open=1.0,
        n_ang=28,
        n_z=36,
    )
    skin = make_layered_shell(
        "Skin_Layer",
        r_outer=0.542,
        thick=0.026,
        z_min=-0.68,
        z_max=0.68,
        half_inc=0.45,
        open_ang=0.72,
        curl_out=0.036,
        base_hex="#dfa887",
        edge_hex="#a63c35",
        roughness=0.56,
        subsurface=0.14,
        bump_amp=0.0025,
        bump_freq=34.0,
        seed=1.1,
    )
    fat = make_layered_shell(
        "Subcut_Fat",
        r_outer=0.508,
        thick=0.034,
        z_min=-0.65,
        z_max=0.65,
        half_inc=0.43,
        open_ang=0.62,
        curl_out=0.028,
        base_hex="#f3bf36",
        edge_hex="#c96b18",
        roughness=0.26,
        clearcoat=0.42,
        bump_amp=0.0085,
        bump_freq=28.0,
        seed=2.4,
    )
    fascia = make_layered_shell(
        "Deep_Fascia",
        r_outer=0.468,
        thick=0.015,
        z_min=-0.63,
        z_max=0.63,
        half_inc=0.41,
        open_ang=0.54,
        curl_out=0.020,
        base_hex="#e6edf5",
        edge_hex="#b6c6d9",
        roughness=0.22,
        clearcoat=0.35,
        bump_amp=0.002,
        bump_freq=24.0,
        seed=4.1,
    )
    muscle = make_layered_shell(
        "Muscle_Layer",
        r_outer=0.445,
        thick=0.032,
        z_min=-0.61,
        z_max=0.61,
        half_inc=0.39,
        open_ang=0.48,
        curl_out=0.018,
        base_hex="#821822",
        edge_hex="#4f0910",
        roughness=0.26,
        clearcoat=0.52,
        bump_amp=0.007,
        bump_freq=22.0,
        seed=7.5,
    )

    key_shape(skin, [(1, 0.0), (16, 0.0), (58, 1.0), (FRAME_END, 1.0)])
    key_shape(fat, [(1, 0.0), (46, 0.0), (92, 1.0), (FRAME_END, 1.0)])
    key_shape(fascia, [(1, 0.0), (56, 0.0), (102, 1.0), (FRAME_END, 1.0)])
    key_shape(muscle, [(1, 0.0), (66, 0.0), (118, 1.0), (FRAME_END, 1.0)])

    marker = build_incision_marker(0.542, mat_marker)
    key_xform(marker, 1, scale=(1.0, 1.0, 1.0))
    key_xform(marker, 24, scale=(1.0, 1.0, 1.0))
    key_xform(marker, 44, scale=(0.001, 0.001, 0.001))
    key_xform(marker, FRAME_END, scale=(0.001, 0.001, 0.001))

    # 3. 수술 기구 애니메이션
    scalpel = build_scalpel(mat_steel, mat_blade)
    key_xform(scalpel, 1, loc=(0.0, -0.70, 0.44), rot=(0.25, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, 12, loc=(0.0, -0.59, 0.42), rot=(0.35, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 18, loc=(0.0, -0.538, 0.40), rot=(0.42, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 56, loc=(0.0, -0.538, -0.40), rot=(0.42, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 64, loc=(0.16, -0.82, -0.46), rot=(0.20, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    key_xform(scalpel, 70, loc=(0.20, -0.90, -0.48), rot=(0.20, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
    key_xform(scalpel, FRAME_END, loc=(0.20, -0.90, -0.48), scale=(0.001, 0.001, 0.001))

    for rname, sgn in (("Retractor_L", -1), ("Retractor_R", 1)):
        ret = build_retractor(rname, sgn, mat_steel)
        key_xform(ret, 1, loc=(sgn * 0.06, -0.70, 0.0), rot=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 56, loc=(sgn * 0.07, -0.60, 0.0), rot=(0.0, 0.0, 0.0), scale=(0.001, 0.001, 0.001))
        key_xform(ret, 66, loc=(sgn * 0.10, -0.535, 0.0), rot=(0.0, 0.0, -sgn * 0.12), scale=(1.0, 1.0, 1.0))
        key_xform(ret, 122, loc=(sgn * 0.34, -0.435, 0.0), rot=(0.0, 0.0, -sgn * 0.36), scale=(1.0, 1.0, 1.0))
        key_xform(ret, FRAME_END, loc=(sgn * 0.34, -0.435, 0.0), rot=(0.0, 0.0, -sgn * 0.36), scale=(1.0, 1.0, 1.0))

    a_c = nv_centers.get("brachial-artery", Vector((0.15, -0.22, 0.05)))
    n_c = nv_centers.get("radial-nerve", Vector((-0.14, -0.20, -0.02)))
    vloop_a = build_vessel_loop(
        "Vessel_Loop_Artery",
        [
            (a_c.x + 0.16, -0.46, a_c.z + 0.24),
            (a_c.x + 0.05, a_c.y - 0.03, a_c.z + 0.05),
            (a_c.x - 0.02, a_c.y + 0.05, a_c.z),
            (a_c.x + 0.05, a_c.y - 0.03, a_c.z - 0.05),
            (a_c.x + 0.16, -0.46, a_c.z - 0.24),
        ],
        mat_vloop_a,
    )
    vloop_n = build_vessel_loop(
        "Vessel_Loop_Nerve",
        [
            (n_c.x - 0.16, -0.46, n_c.z + 0.24),
            (n_c.x - 0.05, n_c.y - 0.03, n_c.z + 0.04),
            (n_c.x + 0.02, n_c.y + 0.05, n_c.z),
            (n_c.x - 0.05, n_c.y - 0.03, n_c.z - 0.04),
            (n_c.x - 0.16, -0.46, n_c.z - 0.24),
        ],
        mat_vloop_n,
    )
    for vl in (vloop_a, vloop_n):
        key_xform(vl, 1, scale=(0.001, 0.001, 0.001))
        key_xform(vl, 104, scale=(0.001, 0.001, 0.001))
        key_xform(vl, 118, scale=(1.0, 1.0, 1.0))
        key_xform(vl, FRAME_END, scale=(1.0, 1.0, 1.0))

    kw_specs = [
        ("KWire_Lateral", Vector((0.52, -0.10, 0.85)).normalized(), Vector((-0.21, -0.05, -0.34))),
        ("KWire_Medial", Vector((-0.52, -0.08, 0.85)).normalized(), Vector((0.21, -0.05, -0.34))),
    ]
    for kw_name, kw_dir, target_entry in kw_specs:
        kw = build_kwire(kw_name, mat_steel, mat_cap)
        kw_rot = orient_z_to(kw_dir)
        staged = target_entry - kw_dir * 0.58
        key_xform(kw, 1, loc=tuple(staged), rot=tuple(kw_rot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 168, loc=tuple(staged), rot=tuple(kw_rot), scale=(0.001, 0.001, 0.001))
        key_xform(kw, 174, loc=tuple(staged), rot=tuple(kw_rot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, 206, loc=tuple(target_entry), rot=tuple(kw_rot), scale=(1.0, 1.0, 1.0))
        key_xform(kw, FRAME_END, loc=tuple(target_entry), rot=tuple(kw_rot), scale=(1.0, 1.0, 1.0))


def export_glb() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_texcoords=True,
        export_normals=True,
        export_colors=True,
        export_materials="EXPORT",
        export_morph=True,
        export_morph_normal=True,
        export_morph_tangent=False,
        export_animations=True,
        export_animation_mode="SCENE",
        export_frame_range=True,
        export_force_sampling=True,
        export_lights=False,
        export_cameras=False,
    )
    sz = OUT_GLB.stat().st_size
    print(f"[pilot] exported GLB: {OUT_GLB} ({sz / 1024:.1f} KB)")
    if sz > 5 * 1024 * 1024:
        raise RuntimeError(f"GLB exceeds 5 MB limit: {sz}")


def setup_studio_and_render(frames_dir: Path) -> None:
    frames_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene

    world = bpy.data.worlds.new("Surgical_World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = hex_lin("#0b1320")
        bg.inputs["Strength"].default_value = 0.55

    def add_area(name, loc, rot, energy, size, color_hex):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_lin(color_hex)[:3]
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = rot
        bpy.context.collection.objects.link(lo)

    add_area("OR_Lamp_Key", (0.55, -2.30, 1.40), (1.02, 0.0, 0.25), 145.0, 1.4, "#fff7ec")
    add_area("OR_Lamp_Front", (-0.10, -2.55, 0.05), (1.55, 0.0, 0.0), 75.0, 1.8, "#ffffff")
    add_area("OR_Fill_Cool", (-1.85, -1.45, 0.45), (1.35, 0.0, -0.95), 54.0, 1.6, "#dbeafe")
    add_area("OR_Rim", (0.15, 1.55, 0.95), (-1.10, 0.0, 3.05), 68.0, 1.2, "#bae6fd")

    target = bpy.data.objects.new("Cam_Target", None)
    target.location = (0.0, -0.08, 0.0)
    bpy.context.collection.objects.link(target)

    cam_d = bpy.data.cameras.new("OR_Cam")
    cam_d.lens = 42.0
    cam_d.clip_start = 0.05
    cam_d.clip_end = 50.0
    cam_d.dof.use_dof = True
    cam_d.dof.focus_object = target
    cam_d.dof.aperture_fstop = 4.5
    cam = bpy.data.objects.new("OR_Cam", cam_d)
    bpy.context.collection.objects.link(cam)
    tr = cam.constraints.new(type="TRACK_TO")
    tr.target = target
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"
    scene.camera = cam

    key_xform(cam, 1, loc=(-0.50, -2.35, 0.30))
    key_xform(cam, 80, loc=(-0.20, -2.08, 0.22))
    key_xform(cam, 150, loc=(0.24, -2.00, 0.16))
    key_xform(cam, FRAME_END, loc=(0.40, -2.18, 0.24))

    scene.view_settings.view_transform = "Filmic"
    scene.view_settings.look = "Medium High Contrast"
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    try:
        scene.render.engine = "BLENDER_EEVEE"
        scene.eevee.taa_render_samples = 24
        scene.eevee.use_gtao = True
        scene.eevee.gtao_distance = 0.25
        scene.eevee.use_bloom = True
        scene.eevee.bloom_intensity = 0.035
        scene.eevee.use_soft_shadows = True
        scene.render.resolution_x = 960
        scene.render.resolution_y = 540
        scene.render.filepath = str(frames_dir / "frame_")
        scene.frame_set(198)
        bpy.ops.render.render(write_still=False)
        print("[pilot] BLENDER_EEVEE available — rendering 216 frames at 960x540...")
        bpy.ops.render.render(animation=True)
    except Exception as exc:
        print(f"[pilot] EEVEE unavailable ({exc}); falling back to CYCLES CPU denoised...")
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = 16
        scene.cycles.use_denoising = True
        scene.render.resolution_x = 768
        scene.render.resolution_y = 432
        scene.frame_step = 2
        scene.render.filepath = str(frames_dir / "frame_")
        bpy.ops.render.render(animation=True)

    poster_candidates = [frames_dir / f"frame_{n:04d}.png" for n in (206, 205, 198, 196, 180)]
    chosen = next((p for p in poster_candidates if p.exists()), None)
    if not chosen:
        pngs = sorted(frames_dir.glob("frame_*.png"))
        chosen = pngs[-1] if pngs else None
    if not chosen:
        raise RuntimeError(f"No rendered PNG frames found in {frames_dir}")
    shutil.copy2(chosen, OUT_POSTER)
    print(f"[pilot] poster saved: {OUT_POSTER} (from {chosen.name})")


def main() -> None:
    args = parse_args()
    build_scene()
    export_glb()
    if not args.skip_render and args.frames_dir is not None:
        setup_studio_and_render(args.frames_dir)


if __name__ == "__main__":
    main()
