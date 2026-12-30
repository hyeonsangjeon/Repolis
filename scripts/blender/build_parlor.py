"""A bookbinder's winter garden. blender -b --factory-startup -P scripts/blender/build_parlor.py"""
from math import cos, sin, pi, tau
from pathlib import Path
import sys
import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from atelier_mesh import Paint, shade

amber, gilt, foil = 0xc48648, 0xf4bc57, 0xffe1a0
oak, walnut, mahogany = 0x9c542e, 0x48232a, 0x6e3423
blue, teal, jade = 0x224851, 0x13817b, 0x4daba2
leaf = [0x245958, 0x298166, 0x62aa66, 0xa4bd5a]
petals = [0xf46750, 0xffca61, 0xffece4, 0xd53b54]


def flower(p, x, y, z, r, j):
    for i in range(5):
        a = (i+.18*j)*tau/5
        p.oval(petals[j % 4], x+cos(a)*r*.58, y+sin(a)*r*.58, z,
               r*.52, r*.36, r*.25, roll=a, n=5, rings=3)
    p.coin(gilt, x, y, z+r*.26, r*.32, r*.21, 7)


def ivy(p, x, y, z, length, side):
    n = round(length*(4 if p.compact else 6))
    pts = [(x+.106*sin(i*.87)*side, y-length*i/n, z+.064*sin(i*.6)) for i in range(n+1)]
    p.tube(0x609255, .019, pts, 4)
    for i, (u, v, w) in enumerate(pts):
        sign = (-1)**i
        a = sign*(.8+.2*sin(i))
        p.oval(leaf[i % 4], u+.078*sign, v-.061, w+.035, .087, .186, .063, roll=a, n=5, rings=3)
        if i == 1 or (not p.compact and i % 7 == 4):
            flower(p, u, v, w+.144, .138, i)


def swag(p, side):
    # Fabric is lofted over a gathered, scalloped edge. The tails sit in
    # front of the straight jamb and leave the whole valley visible.
    z = -9.82
    colors = [0x771934, 0xa52943, 0xdd4948, 0xb9233e]
    for i in range(6):
        x = (i-2.5)/5
        p.loft(colors[i % 4], [
            (side*(4.17+x*.95), 2.15+.12*sin(i*2), z, .163, .116),
            (side*(4.36+x*.68), 3.34, z+.044, .116, .086),
            (side*(4.39+x*.46), 4.23, z+.031, .084, .068),
            (side*(3.85+x*1.19), 5.91, z+.18, .2, .15),
            (side*(3.16+x*1.87), 7.6, z, .27, .172)], 7)
    p.box(gilt, side*4.39, 4.23, z+.124, .65, .136, .053, bevel=.022)
    p.coin(amber, side*4.39, 4.23, z+.18, .184, .084)
    flower(p, side*4.39, 4.23, z+.221, .148, 2)
    for k in range(2):
        line = [(side*(4.38-.21*k-.91*t/12+.14*sin(.38*t)), 4.18+.256*t, z+.175+.14*sin(.24*t)) for t in range(13)]
        p.tube(gilt if k else amber, .025, line)
    for k in [-1, 1]:
        u = side*(4.39+k*.114)
        p.post(foil, u, 3.975, z+.217, .024, .46)
        p.post(gilt, u, 3.68, z+.217, .038, .258, .096)
    ivy(p, side*5.11, 6.79, -9.89, 2.2, side)


def rosette(p, x, y, z, r):
    p.coin(walnut, x, y, z, r*1.06, .082, 24)
    p.coin(blue, x, y, z+.07, r, .075, 24)
    p.ring(gilt, x, y, z+.1, r*.96, r*.066, 24)
    p.ring(amber, x, y, z+.101, r*.61, r*.026, 20)
    for i in range(8):
        a = i*tau/8
        length = .88 if i % 2 else .68
        def corner(t, d):
            return x+d*r*cos(t), y+d*r*sin(t), z+.13
        tip = corner(a, length)
        mid = x, y, z+.199
        p.face(foil, [mid, corner(a-.39, .234), tip])
        p.face(amber, [mid, tip, corner(a+.39, .234)])
    p.coin(jade, x, y, z+.206, r*.185, .08, 8)


def gallery(p):
    p.part('WinterGarden')
    for side in [-1, 1]:
        swag(p, side)
        # Oak returns and corner blocks at the data panels.
        for z in [-4.88, 3.88]:
            for y in [1.48, 6.5]:
                p.box(gilt, side*7.59, y, z, .16, .16, .16, roll=.78)
            p.box(mahogany, side*7.68, 4, z, .17, 5.65, .13)
            p.box(amber, side*7.58, 4, z, .035, 5.63, .034)
        for k in range(9):
            z = -4.52+1.007*k
            p.box(amber, side*7.72, 6.92, z, .213, .25, .32, bevel=.052)
        # An ochre border inlaid flush into the floor beside the runner.
        for i in range(13):
            z = i*1.18-7.08
            p.box(amber, side*2.32, .025, z, .096, .012, .096, yaw=.785)
        # Each basket is suspended entirely above the furniture footprint.
        x, y, z = side*6.49, 4.35, -5.31
        for dx in [-.327, .327]:
            p.line(amber, .022, (x+dx, y, z), (x, y+2.47, z), 4)
        p.post(blue, x, y-.22, z, .46, .503, .283)
        for j in range(3):
            p.post(gilt if j!=1 else teal, x, y-.19*j, z, .483-.048*j, .066)
        for j in range(9 if p.compact else 16):
            a=j*2.4
            p.oval(leaf[j % 4], x+.34*cos(a), y+.131, z+.36*sin(a),
                   .134, .29, .111, roll=-cos(a)*.8, n=6, rings=4)
        ivy(p, x-.26*side, y+.156, z+.448, 1.36, side)
        for i in range(3):
            flower(p, x+.226*side*i, y+.26+.134*(i%2), z+.275, .163, i+1)
        # A stepped limestone arch at the opposite end of the room.
        for i in range(10):
            x = side*(1.73+.012*(i%2))
            p.box(0xb96d44 if i%3 else 0xd2935b, x, i*.441+.213, 10.49, .27, .422, .29, bevel=.025)
            if i in (0, 8):
                p.box(gilt, x, i*.441+.3, 10.49, .37, .087, .39)
        # Walnut shelves below the counter, with a different spine on every volume.
        for j in range(8):
            x = side*(3.61+j*.195)
            h = .29+.114*(.5+.5*sin(j*5))
            p.box([teal, mahogany, amber, blue, 0xad3544][j%5], x, .37+h*.5, -8.26, .172, h, .17)
            if not p.compact:
                p.box(foil, x, .42, -8.162, .128, .028, .015)
    # Crown of the picture window with a pendant compass and glass drops.
    for side in [-1, 1]:
        for j in range(2):
            line = []
            for i in range(19):
                t = i/18
                line.append((side*t*3.38, 7.23-.47*t-(.43+.24*j)*sin(t*pi), -9.61+j*.02))
            p.tube(gilt, .019, line, 4)
            if not j:
                continue
            for i in range(3, 17, 3):
                x, y, z = line[i]
                p.post(amber, x, y-.13, z, .016, .26)
                p.oval([jade, foil, gilt][i//3%3], x, y-.31, z, .082, .152, .083, n=5, rings=3)
    rosette(p, 0, 6.83, -9.53, .46)
    # Miniature watchmaker's orrery, to the left of the central mullion.
    x, z = -.96, -10.25
    p.post(walnut, x, 2.22, z, .38, .132, .42)
    p.post(gilt, x, 2.306, z, .35, .045)
    p.post(amber, x, 2.44, z, .054, .281, .129)
    p.oval(teal, x, 2.965, z, .392, .392, .392, n=12)
    p.ring(gilt, x, 2.965, z, .467, .035, 24, yaw=.45)
    p.ring(foil, x, 2.965, z, .413, .016, 20, pitch=1.2)
    # Each repository gets its own color of enamel and silk.
    p.part('HouseEnamel')
    for side in [-1,1]:
        for z in [-4.92,3.92]:
            p.box(0xfff9de, side*7.55, 4, z, .07, 4.51, .099)
        p.post(0xfff4de, side*6.49, 4.12, -5.31, .443, .129)
        p.box(0xfff4de, side*4.39, 4.235, -9.659, .655, .066, .032)
    p.coin(0xffffea, 0, 6.83, -9.251, .077, .03, 8)


def export(compact):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p = Paint(compact)
    gallery(p)
    objs = list(p.meshes().values())
    shade(objs, .2)
    target = HERE.parents[1]/'assets'/'town'/('parlor-small.glb' if compact else 'parlor.glb')
    bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_yup=True,
        export_materials='NONE', export_vertex_color='ACTIVE',
        export_active_vertex_color_when_no_material=True,
        export_meshopt_compression_enable=True, export_animations=False)
    print('Parlor', target.name, sum(len(o.data.loop_triangles) for o in objs), target.stat().st_size)


for quality in (True, False):
    export(quality)
