"""Render the home link from the existing BodyParts3D heart scene, without external assets.

blender -b -t 4 -P pipelines/render_atlas_heart.py -- [output.webp] [resolution] [samples]
BodyParts3D © The Database Center for Life Science, CC BY-SA 2.1 JP.
This illustration uses cut planes on the great vessels to frame the heart.
"""
from pathlib import Path
import base64
import json
import struct
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

ASSETS = Path(__file__).resolve().parents[1] / "docs/assets/atlas3d"
PALETTE = {
    "wall": ((.66, .215, .147), (.94, .52, .36), .36),
    "artery": ((.52, .043, .02), (.91, .19, .077), .31),
    "vein": ((.025, .11, .24), (.17, .39, .62), .28),
    "muscle": ((.48, .10, .08), (.78, .30, .22), .4),
}


def tissue(name):
    a, b, rough = PALETTE[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    bs = nodes.get("Principled BSDF")
    bs.inputs["Roughness"].default_value = rough
    coord = nodes.new("ShaderNodeTexCoord")
    grain = nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = .95
    grain.inputs["Detail"].default_value = 3
    link(coord.outputs["Object"], grain.inputs["Vector"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .24
    bump.inputs["Distance"].default_value = .065
    link(grain.outputs["Fac"], bump.inputs["Height"])
    link(bump.outputs["Normal"], bs.inputs["Normal"])
    cloud = nodes.new("ShaderNodeTexNoise")
    cloud.inputs["Scale"].default_value = .095
    cloud.inputs["Detail"].default_value = 4
    link(coord.outputs["Object"], cloud.inputs["Vector"])
    mix = nodes.new("ShaderNodeMixRGB")
    mix.inputs[1].default_value = (*a, 1)
    mix.inputs[2].default_value = (*b, 1)
    link(cloud.outputs["Fac"], mix.inputs[0])
    link(mix.outputs[0], bs.inputs["Base Color"])
    return mat


def build(scene):
    source = (ASSETS / "models/heart.js").read_text(encoding="utf-8")
    data = json.loads(source.split('["heart"]=', 1)[1].strip().rstrip(";"))
    assert data["unit"] == "mm"
    coords = [tuple(v*s for v,s in zip(xyz, data["scale"]))
              for xyz in struct.iter_unpack("<hhh", base64.b64decode(data["pos"]))]
    faces = list(struct.iter_unpack("<III" if data["idx32"] else "<HHH", base64.b64decode(data["idx"])))
    materials = {key: tissue(key) for key in PALETTE}
    for part in data["parts"]:
        name = part["id"]
        if part.get("vis", 1) == 0 or name in {"left-brachiocephalic-vein", "right-brachiocephalic-vein"}:
            continue
        start, count, offset, size = part["r"]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(coords[start:start+count], [], faces[offset//3:(offset+size)//3])
        mesh.update()
        bm = bmesh.new()
        bm.from_mesh(mesh)
        for y, sign in [(96,1), (8 if name == "descending-thoracic-aorta" else -64,-1)]:
            bmesh.ops.bisect_plane(bm, geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
                                   plane_co=(0,y,0), plane_no=(0,sign,0), clear_outer=True)
        if not bm.faces:
            bm.free()
            continue
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        scene.collection.objects.link(obj)
        for p in mesh.polygons:
            p.use_smooth = True
        mesh.materials.append(materials.get(part["cls"], materials["wall"]))
        obj.modifiers.new("Surface", "SUBSURF").render_levels = 1


def render(out, size, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 4
    scene.cycles.use_denoising = False
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG" if out.suffix == ".png" else "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 93
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    build(scene)
    target = Vector((12, 13, 6))
    def aim(obj):
        obj.rotation_euler = (target - obj.location).to_track_quat("-Z","Y").to_euler()
    bpy.ops.object.camera_add(location=(58,95,470))
    scene.camera = bpy.context.object
    scene.camera.data.type = "ORTHO"
    scene.camera.data.ortho_scale = 195
    scene.camera.data.clip_end = 1400
    back = (scene.camera.location - target).normalized()
    right = Vector((0,1,0)).cross(back).normalized()
    scene.camera.rotation_euler = Matrix([right, back.cross(right), back]).transposed().to_euler()
    for location, power, radius, color in [
        ((-105,170,248),1350000,164,(1,.91,.83)),
        ((274,45,85),650000,144,(.76,.92,1)),
        ((140,186,-162),1750000,130,(1,.89,.74)),
        ((-116,-98,-62),480000,130,(.42,.85,1)),
    ]:
        bpy.ops.object.light_add(type="AREA", location=location)
        light = bpy.context.object
        light.data.energy = power
        light.data.color = color
        light.data.shape = "DISK"
        light.data.size = radius
        aim(light)
    scene.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    opts = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    render(Path(opts[0]).resolve() if opts else ASSETS / "heart-study.webp",
           int(opts[1]) if len(opts)>1 else 800, int(opts[2]) if len(opts)>2 else 80)
