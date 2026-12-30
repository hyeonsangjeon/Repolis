"""Rebuild Rémi's two game assets and, optionally, the editable studio scene.

blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_remi.py -- --scene /tmp/Remi.blend
"""
import sys
from pathlib import Path
from argparse import ArgumentParser
from math import sin, pi
import bpy
from mathutils import Vector, Quaternion

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from atelier_mesh import Paint, shade, blender
import remi_bicycle as bike
import remi_house
import remi_character

EXPRESSION = {'Eyes','Glad','Focused','Curious','Blink'}
SITE = {'Workshop','Honey','Snow','Bicycle','ClockMinute','ClockHour'}
START = blender((1.18, 0, 5.07))
FACING = 2.06
FPS = 24
FRAMES = 132


def yaw(a):
    return Quaternion((0,0,1), a)


def pitch(a):
    return Quaternion((1,0,0), a)


def roll(a):
    return Quaternion((0,-1,0), a)


def smooth(n):
    t = max(0, min(n, 1))
    return t*t*(3-2*t)


def repair(parts):
    """Key the repair in actor space, solving the hand back from the axle."""
    origin = blender((bike.X, bike.Y, bike.Z))
    axle = origin + yaw(bike.YAW) @ blender(bike.AXLE)
    socket = yaw(-FACING) @ (axle - START)
    grip = blender((0, .346, 0))
    glove = blender((0, -.643, .029))
    hip = blender((0, .76, 0))
    shoulder = blender((.448, 1.402, 0))
    carry = yaw(-1.34) @ roll(-.94)
    bench = shoulder + glove - carry @ grip
    for frame in range(FRAMES+1):
        # Ease into a stoop, take three short strokes, then lift off.
        t = frame / FPS
        weight = smooth((t-.38)/.89)*smooth((5.42-t)/.9)
        beat = (max(0,min(1,(t-1.27)/3.25))*3) % 1
        turn = smooth(beat/.68)-smooth((beat-.74)/.26)
        lean = pitch(weight*(.392+.071*turn))
        dip = blender((.025,-.068,0))*weight
        def body(point):
            return hip + dip + lean @ (point-hip)

        def key(name, pos, rot):
            part = parts[name]
            part.rotation_mode = 'QUATERNION'
            part.rotation_quaternion = rot
            part.location = pos
            for prop in ['location','rotation_quaternion']:
                part.keyframe_insert(data_path=prop,frame=frame+1)

        tool = carry.slerp(yaw(bike.YAW-FACING) @ roll(-.053+.42*turn), weight)
        hub = bench.lerp(socket,weight) + blender((.21,.08,.016))*sin(pi*weight)
        hand = hub + tool @ grip
        arm = hand - body(shoulder)
        # Small shoulder shifts keep the mitten wrapped around the same grip.
        aim = glove.rotation_difference(arm)
        reach = hand - aim @ glove
        key('ArmR',reach,aim)
        key('Wrench',hub,tool)
        key('ArmL',body(blender((-.448,1.402,0))),pitch(-.12-.479*weight) @ roll(-.153))
        key('Coat',body(Vector()),lean)
        key('Head',body(blender((0,1.982,0))),lean @ yaw(.29*weight) @ pitch(.233*weight))
        if 1.27 <= t <= 4.52:
            assert (START+yaw(FACING) @ hub-axle).length < .0001
            assert (reach+aim @ glove-hand).length < .0001


def build(compact, out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = 1, FRAMES+1
    scene.render.fps = FPS
    paint = Paint(compact)
    remi_character.build(paint)
    remi_house.build(paint)
    bike.build(paint)
    parts = paint.meshes()
    shade([o for name,o in parts.items() if name not in SITE|EXPRESSION|{'Wrench'}],.122)
    shade([parts['Workshop']],.31)
    shade([parts['Bicycle']],.1)
    for name in EXPRESSION:
        parts[name].parent = parts['Head']
        parts[name].location = (0,0,0)
    parts['Bicycle'].location = blender((bike.X,bike.Y,bike.Z))
    parts['Bicycle'].rotation_euler.z = bike.YAW
    repair(parts)
    scene.frame_set(1)
    for o in parts.values():
        print('PART',o.name,len(o.data.loop_triangles))
    path = out / ('canal-small.glb' if compact else 'canal.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,
        export_materials='NONE', export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,
        export_meshopt_compression_enable=True,export_animations=True,export_animation_mode='SCENE',export_force_sampling=True,
        export_frame_range=True,export_frame_step=2, export_optimize_animation_size=True)
    return parts


def studio_lights(scene):
    """A reusable winter portrait. These objects never enter either GLB."""
    def enamel(name, rgb):
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*rgb,1)
        mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (*rgb,1)
        return mat

    def face(point, target):
        return (Vector(target)-Vector(point)).to_track_quat('-Z','Y').to_euler()

    bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-.008))
    snow = bpy.context.object
    snow.name = 'Snowbank'
    snow.data.materials.append(enamel('Powder snow',(.63,.77,.95)))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0,-2.941,3.27), rotation=(pi/2,0,0))
    board = bpy.context.object
    board.name = 'Enamel plaque'
    board.scale = (3.97,.551,1)
    board.data.materials.append(enamel('Midnight teal',(.016,.085,.103)))
    bpy.ops.object.text_add(location=(0,-2.952,3.27), rotation=(pi/2,0,0))
    text = bpy.context.object.data
    text.body = 'RÉMI   ·   ATELIER'
    text.align_x = text.align_y = 'CENTER'
    text.size, text.extrude, text.bevel_depth = .405,.008,.004
    text.materials.append(enamel('Buttercream',(1,.83,.49)))
    scene.world = bpy.data.worlds.new('Blue hour')
    scene.world.color = (.47,.58,.79)
    scene.world.node_tree.nodes.get('Background').inputs['Color'].default_value = (.48,.64,.97,1)
    for name,point,color,size,power in [
        ('Soft sun',(-5,-7,11),(1,.8,.59),6,1450),
        ('Apricot rim',(4,3,10),(1,.72,.43),4,950),
        ('Skylight',(6,-6,6),(.72,.86,1),5,380)
    ]:
        bpy.ops.object.light_add(type='AREA',location=point,rotation=face(point,(0,-2,2)))
        lamp = bpy.context.object
        lamp.name, lamp.data.energy, lamp.data.size, lamp.data.color = name,power,size,color
    point = (11.8,-17.6,7.3)
    bpy.ops.object.camera_add(location=point,rotation=face(point,(.35,-1.6,3.05)))
    scene.camera = bpy.context.object
    scene.camera.name = 'Canal portrait'
    scene.camera.data.lens = 54
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.resolution_x,scene.render.resolution_y = 1200,1000
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = 'AgX'
    bpy.ops.object.select_all(action='DESELECT')


def save_scene(parts, path):
    scene = bpy.context.scene
    # Reassemble at the real work mark for editing and contact inspection.
    actor = bpy.data.objects.new('Rémi', None)
    bpy.context.collection.objects.link(actor)
    actor.location = START
    actor.rotation_euler.z = FACING
    paint = bpy.data.materials.new('Hand-painted enamel')
    nodes = paint.node_tree.nodes
    paint.node_tree.links.new(nodes.new('ShaderNodeVertexColor').outputs['Color'],
                              nodes.get('Principled BSDF').inputs['Base Color'])
    glass = paint.copy()
    glass.name = 'Lanterns and honey glass'
    glow = glass.node_tree.nodes.get('Principled BSDF')
    glow.inputs['Emission Strength'].default_value = .75
    glass.node_tree.links.new(glow.inputs['Base Color'].links[0].from_socket,glow.inputs['Emission Color'])
    for name, obj in parts.items():
        if name not in SITE|EXPRESSION:
            obj.parent = actor
        if name in EXPRESSION and name != 'Eyes':
            obj.hide_set(True)
            obj.hide_render = True
        obj.data.materials.append(glass if name == 'Honey' else paint)
    parts['ClockMinute'].rotation_euler.y = pi/3
    parts['ClockHour'].rotation_euler.y = -11*pi/36
    studio_lights(scene)
    scene.frame_set(48)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space = area.spaces.active
                space.shading.color_type = 'VERTEX'
                space.overlay.show_overlays = False
                space.region_3d.view_location = (0,-1.5,3.3)
                space.region_3d.view_distance = 13
                space.region_3d.view_rotation = (Vector((4,-14,3))).to_track_quat('Z','Y')
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)


if __name__ == '__main__':
    opts = ArgumentParser()
    opts.add_argument('--out',type=Path,default=HERE.parents[1]/'assets/remi')
    opts.add_argument('--scene',type=Path)
    args = opts.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    args.out.mkdir(parents=True,exist_ok=True)
    build(True,args.out)
    studio = build(False,args.out)
    if args.scene:
        save_scene(studio,args.scene)
