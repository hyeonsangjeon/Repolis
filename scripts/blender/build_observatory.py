"""Two hinged verdigris shells and Vega's brass-bound astronomical library.
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_observatory.py
"""
from pathlib import Path
from math import cos, sin, pi
import sys
import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from atelier_mesh import Paint, shade

BLUE, DARK, SEA, MINT = 0x245B67, 0x122942, 0x218386, 0x5AB4A9
BRASS, GOLD, IVORY, GLASS = 0xB0622E, 0xF1B755, 0xFFF1CA, 0xFFDA8D
WOOD, RED, OAK = 0x632F23, 0xB64932, 0xA76036
p = Paint(True)


def aster(x, y, z, r):
    contour = [(x + cos(i*pi/4)*r*(.26 if i%2 else .76),
                y + sin(i*pi/4)*r*(.26 if i%2 else 1), z) for i in range(8)]
    for i in range(8):
        p.face(GLASS if i%2 else GOLD, [contour[i], contour[(i+1)%8], (x, y, z+.08)])


def wing(s):
    # Ribbed, double-faced copper shutters with an open meridian slit.
    p.part('East' if s > 0 else 'West', (s*5.28, 5, 0))
    cols, rings = 6, 14

    def point(i, j, extra=0):
        a, b = .19+1.28*i/cols, pi*j/rings
        r = 5.34+extra
        return s*r*cos(a), 5+.89*r*sin(a)*sin(b), r*sin(a)*cos(b)
    for i in range(cols):
        for j in range(rings):
            out = [point(i,j), point(i,j+1), point(i+1,j+1), point(i+1,j)]
            p.face([SEA, BLUE, 0x227478, 0x298786][(i+3*j)%4], out[::s])
            inner = [point(i,j,-.07),point(i,j+1,-.07),point(i+1,j+1,-.07),point(i+1,j,-.07)]
            p.face([DARK, BLUE][i%2], inner[::-s])
        for j in (0,rings):
            p.line(BRASS,.097,point(i,j),point(i+1,j))
    for i in [0,2,4,6]:
        p.tube(GOLD if i==cols else BRASS,.108 if i==cols else .064,
               [point(i,j,.02) for j in range(rings+1)])
    for j in range(0,rings+1,2):
        p.tube(GOLD if j in (0,rings) else MINT,.052,[point(i,j,.04) for i in range(cols+1)])
    for j in range(1,rings,2):
        p.oval(GLASS,*point(cols,j,.065),.108,.122,.118,n=6,rings=4)
    p.line(BRASS,.48,(s*5.24,5,0),(s*5.62,5,0),n=12)
    p.line(GOLD,.31,(s*5.62,5,0),(s*5.72,5,0),n=12)


def cabinet(s):
    x,z=s*2.47,-1.96
    p.box(WOOD,x,2.91,z,2,2,.55)
    for i in range(4):
        p.box(OAK,x,1.98+.64*i,z+.32,2.09,.104,.24)
        p.box(BRASS,x,2+.64*i,z+.46,2.16,.05,.06)
    for j in range(3):
        for i in range(8):
            col = [MINT,RED,SEA,GOLD,DARK,0xCA7356,0x6888A2,0x9B3530][(i+3*j+s)%8]
            h=.39+.04*((2*i+j)%4)
            bx=x+(i-3.5)*.205
            p.box(col,bx,2.04+j*.64+h/2,z+.31,.185,h,.21)
            p.box(IVORY,bx,2.15+j*.64,z+.42,.149,.038,.03)
    p.box(DARK,x,3.98,z,2.32,.14,.8)
    p.post(BRASS,x,4.18,z,.06,.38)
    p.post(GLASS,x,4.5,z,.18,.5,base=.24,n=8)
    p.post(GOLD,x,4.78,z,.035,.2,base=.25,n=8)
    aster(x,4.94,z,.16)


def deck():
    p.part('Library')
    for s in (-1,1):
        cabinet(s)
        for z in (-.98,.98):
            x=s*4.99
            p.post(BLUE,x,3.48,z,.186,3.16)
            for y in [2.16,4.74]:
                p.post(BRASS,x,y,z,.259,.38)
                p.post(GOLD,x,y+.14,z,.3,.085)
            p.line(BRASS,.12,(x,4.23,z),(s*5.28,5,0))
        p.line(DARK,.21,(s*5.15,5,-1.42),(s*5.15,5,1.42))
        # A pair of pendant lamps picked out by the existing night-glass pass.
        p.post(BRASS,s*3.04,4.64,4.24,.035,.64)
        p.post(GLASS,s*3.04,4.04,4.24,.20,.54,base=.29,n=6)
        p.post(GOLD,s*3.04,4.39,4.24,.04,.21,base=.31,n=6)
        p.post(BRASS,s*3.04,3.69,4.24,.31,.2,base=.035,n=6)
        # The back of the old meridian arch faces the valley during a show.
        p.coin(SEA,s*2.42,6.70,-3.57,.22,.12)
        p.coin(GLASS,s*2.42,6.70,-3.65,.132,.07)
    p.coin(DARK,0,7.625,-3.44,.61,.18)
    p.coin(GOLD,0,7.625,-3.53,.52,.07)
    p.coin(BLUE,0,7.625,-3.59,.42,.09)
    p.wall(pi)
    aster(0,7.625,3.645,.38)
    p.wall()
    for z in (-.11,.11):
        p.ring(BRASS,0,4.87+z,0,5.38,.13,n=44,pitch=pi/2)
    p.ring(GOLD,0,4.89,0,5.47,.084,n=44,pitch=pi/2)
    for i in range(28):
        a=i*pi/14
        p.post(GOLD,5.4*sin(a),4.89,5.4*cos(a),.11,.4,n=5)
    # Firebox to the left of the guest's view, clear of the moving telescope.
    x,z=-3.66,.97
    p.box(DARK,x,2.45,z,1.54,1.16,.84)
    p.box(GOLD,x,2.49,z+.41,1.22,.77,.11)
    p.box(WOOD,x,2.49,z+.49,1.1,.63,.09)
    for i in range(5):
        p.post(GLASS if i%2 else 0xF48631,x+(i-2)*.17,2.43,z+.56,.015,.37+(.22 if i==2 else 0),base=.14,n=5)
    for y in (2,3.04):
        p.box(BRASS,x,y,z,1.76,.19,1.04)
    p.post(DARK,x,3.55,z,.205,1.13)
    p.post(GOLD,x,4.09,z,.285,.14)


bpy.ops.wm.read_factory_settings(use_empty=True)
deck()
for s in (-1,1):
    wing(s)
parts=p.meshes()
shade(list(parts.values()),.14)
path=HERE.parents[1]/'assets/observatory/dome.glb'
bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,export_materials='NONE',
                          export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,
                          export_meshopt_compression_enable=True,export_animations=False)
print(sum(len(o.data.loop_triangles) for o in parts.values()),'triangles',path.stat().st_size,'bytes')
