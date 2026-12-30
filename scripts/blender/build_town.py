"""Bake both qualities of the Repolis collection. The site needs no build.

blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_town.py
"""
import argparse
from importlib import import_module
from pathlib import Path
import sys
import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from atelier_mesh import Paint, shade

# Each authoring module has a separate prefix and local coordinate system.
GROUPS = ('people', 'scholars', 'animals', 'cottages', 'houses', 'landmarks', 'celestial',
          'streets', 'market', 'taxi', 'venise', 'light', 'arbor', 'regatta')


def export(out, groups, compact):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    count = 0
    for category in groups:
        paint = Paint(compact)
        module = import_module('town_' + category)
        module.build(paint)
        parts = paint.meshes()
        collection = bpy.data.collections.new(category.capitalize())
        scene.collection.children.link(collection)
        for name, obj in parts.items():
            assert name == obj.name and obj.location.length < .00001, name
            assert obj.data.loop_triangles and obj.data.color_attributes.active_color, name
            collection.objects.link(obj)
            scene.collection.objects.unlink(obj)
            # Adjacent pieces within a rigid part cast contact shadows on
            # each other, never on a different asset sharing the origin.
            if getattr(module, 'AO', 0):
                shade([obj], module.AO)
        tris = sum(len(o.data.loop_triangles) for o in parts.values())
        count += tris
        print('GROUP', category, len(parts), tris, flush=True)
    path = out / ('village-small.glb' if compact else 'village.glb')
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format='GLB', export_yup=True,
        export_materials='NONE', export_vertex_color='ACTIVE',
        export_active_vertex_color_when_no_material=True,
        export_meshopt_compression_enable=True, export_animations=False)
    print('TOTAL', path.name, count, 'triangles', path.stat().st_size, 'bytes', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=HERE.parents[1]/'assets/town')
    parser.add_argument('--groups', choices=GROUPS, nargs='+', default=GROUPS)
    opts = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    opts.out.mkdir(parents=True, exist_ok=True)
    for small in (True,False):
        export(opts.out, opts.groups, small)
