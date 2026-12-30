"""An editable winter keepsake, assembled from the playable town's own parts.

blender -b --factory-startup --python-exit-code 1 -P scripts/blender/portrait.py -- --out /tmp/portrait --render

The optional render sits beside the .blend. No web or game exports are needed.
"""
from argparse import ArgumentParser
from math import pi, sin, cos, tau
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Quaternion

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from atelier_mesh import Paint, blender, rgb
import town_people as people
import town_scholars
import town_animals
import town_streets

ORIGIN = (0, 0, 0)
SNOW, BRASS, TEAL = 0xDAEEFF, 0xEBA755, 0x11515C


def rotation(pitch=0, yaw=0, roll=0):
    """THREE.Euler in XYZ order, with the game's +Z facing Blender -Y."""
    return (Quaternion((1,0,0), pitch) @ Quaternion((0,0,1), yaw)
            @ Quaternion((0,-1,0), roll))


def surface(name, glow=0, roughness=.62, metallic=0):
    material = bpy.data.materials.new(name)
    tree = material.node_tree
    color = tree.nodes.new('ShaderNodeVertexColor')
    color.layer_name = 'Paint'
    bsdf = tree.nodes.get('Principled BSDF')
    color.location = (bsdf.location.x-220, bsdf.location.y)
    tree.links.new(color.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    if glow:
        tree.links.new(color.outputs['Color'], bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = glow
    return material


def stage_parts(p):
    """An elliptical music-box plinth with a soft snow lip and enamel inlay."""
    def turn(c, profile):
        p.loft(c, [(0,h,0,r,r*.65) for h,r in profile], n=120)

    p.part('Turned brass')
    turn(BRASS, [(-.837,4.73),(-.806,4.86),(-.764,4.9),(-.72,4.9),(-.668,4.82)])
    turn(BRASS, [(-.405,4.87),(-.365,4.949),(-.297,4.96),(-.256,4.89)])
    for i in range(60):
        a = i*tau/60
        r = .064 if i%3==0 else .025
        x, z = 4.866*sin(a), 4.866*.65*cos(a)
        if i%3==0:
            people.star(p,x,-.548,z,r*1.32,a,0xFFCC6D)
        else:
            p.oval(BRASS,x,-.548,z,r,r,r,n=8,rings=4)
    p.part('Music box')
    turn(TEAL, [(-.776,4.7),(-.729,4.841),(-.68,4.861),(-.397,4.861),(-.29,4.8)])
    p.part('First snow')
    turn(SNOW, [(-.33,4.8),(-.314,4.986),(-.274,5.105),(-.208,5.141),
                (-.141,5.108),(-.075,5.02),(-.016,4.85),(0,4.61),(0,4.1)])
    rng = Random(27)
    for _ in range(68):
        a = rng.uniform(0,tau)
        r = rng.uniform(.065,.42)
        p.oval(SNOW,4.77*sin(a),-.086,3.03*cos(a),r,r*.46,r*.78,n=16,rings=8)
    for _ in range(110):
        x, z = rng.uniform(-4.5,4.5), rng.uniform(-2.75,2.97)
        if x*x+z*z*2.38<21:
            r = rng.uniform(.012,.068)
            p.oval(SNOW,x,.002,z,r,r*.54,r,n=9,rings=5)
    p.part('Snowball')
    p.oval(SNOW,0,0,0,.178,.178,.178,n=20,rings=12)
    p.part('Lamp glass')
    p.loft(0xFFB752,[(0,2.992,0,.23,.23),(0,3.626,0,.295,.295)],n=6)
    p.part('Snow cap')
    p.loft(SNOW,[(0,y,0,r,r) for y,r in
                  [(3.765,.30),(3.771,.348),(3.821,.322),(3.918,.136),(3.962,.073)]])
    p.part('Bench snow')
    p.oval(SNOW,0,1.219,-.352,1.123,.058,.096,n=30,rings=8)
    p.oval(SNOW,.05,.59,.002,.91,.039,.304,n=30,rings=8)
    p.part('Footprints')
    for i in range(6):
        x,z = .28-i*.31,1.99+.083*i+.083*(-1)**i
        p.oval(0x96ACCF,x,.003,z,.071,.008,.058,n=12,rings=6)
        for j in (-1,0,1):
            p.oval(0x96ACCF,x+.086-.026*abs(j),.003,z+.063*j,.022,.008,.024,n=8,rings=4)
    p.part('Powder on evergreens')
    for i,w in enumerate((.726,.704,.563,.371)):
        x,y = .013*i*i,1.68+i*.792
        p.loft(SNOW,[(x,y+h,0,w*r,w*r) for h,r in
                    [(.018,.65),(.075,.847),(.202,.771),(.91,.202),(1.099,.056)]],n=10)
    p.part('Wire')
    def festoon(t):
        return (5.026*t,3.74+.761*t*t,-.81-1.08*(1-t*t))
    p.tube(0x2D4651,.014,[festoon(i/32) for i in range(-32,33)])
    p.part('Little suns')
    for i in range(-9,10):
        x,y,z = festoon(i/10)
        p.oval(0xFFAE35,x,y-.056,z,.054,.079,.054,n=10,rings=6)


def landscape_parts(p):
    """Distant hills and snowfall. Keep the space in front of faces clear."""
    rng = Random(42)
    p.part('Blue hour')
    # Bands interpolate in linear light across the painted cyclorama.
    for j,(y,c) in enumerate([(-20,0x8BA1CE),(-3,0x988DBF),(.8,0x266899),
                              (4,0x182254),(9,0x0F1F46),(20,0x091532)]):
        p.verts.extend([blender((x,y,-17)) for x in (-35,35)])
        p.colors.extend([rgb(c)]*2)
        if j:
            p.faces.append((j*2-2,j*2-1,j*2+1,j*2))
            p.smooth.append(True)
    p.part('Valley')
    for s in (-1,1):
        p.oval(0x536E9E,8*s,-3.68,-10.7,8.7,4.94,3.8,n=40,rings=24)
        p.oval(0x6F8AB2,7.9*s,-2.95,-5.7,6.1,3.147,3.65,n=48,rings=32)
    p.oval(0x415E83,0,-4.7,-1,24,3.765,25,n=96,rings=48)
    p.part('Snow flurries')
    for _ in range(245):
        x,y,z = rng.uniform(-8,8),rng.uniform(-1.6,5.6),rng.uniform(-11,-3)
        r = .012+.041*rng.random()**2
        p.oval(0xD4F3FF,x,y,z,r,r,r,n=7,rings=4)
    for _ in range(30):
        x,y,z = rng.uniform(-5,5),rng.uniform(.05,5),rng.uniform(3,7)
        if abs(x)<3.8 and .43<y<3.96:
            continue
        r = rng.uniform(.012,.032)
        p.oval(0xEFFAFF,x,y,z,r,r,r,n=7,rings=4)
    p.part('Starlit path')
    for _ in range(55):
        x, z = rng.uniform(-8,8), rng.uniform(-12,-7)
        r = rng.uniform(.036,.099)
        tint,y = rng.choice((0xFF8730,0xFFE58F)),rng.uniform(.2,1.88)
        if .64<x<1.39 and y>1.26:
            continue
        p.oval(tint,x,y,z,r,r,r,n=8,rings=4)


class Portrait:
    def __init__(self, scene):
        self.scene = scene
        self.paint = surface('Carved and painted',.031)
        self.ink = surface('Ink and eye lights',.16,.55)
        self.powder = surface('Powder snow',0,.94)
        self.gold = surface('Brushed brass',.09,.353,.52)
        self.glow = surface('Lantern light',6)
        self.sky = surface('Dusk',.84,.97)
        self.parts = Paint(False)
        for build in (people.build,town_scholars.build,town_animals.cat,
                      town_streets.build,stage_parts,landscape_parts):
            build(self.parts)
        self.cache = {}

    def layer(self, name):
        self.collection = bpy.data.collections.new(name)
        self.scene.collection.children.link(self.collection)

    def add(self, name, data=None, pos=ORIGIN, angles=ORIGIN, scale=1, parent=None):
        obj = bpy.data.objects.new(name,data)
        self.collection.objects.link(obj)
        obj.parent = parent
        obj.location = blender(pos)
        obj.rotation_mode = 'QUATERNION'
        obj.rotation_quaternion = rotation(*angles)
        obj.scale = (scale,)*3
        if not data:
            obj.empty_display_size = .24
        return obj

    def mesh(self, part, name=None, pos=ORIGIN, angles=ORIGIN, scale=1, parent=None,
             material=None, palette=None):
        material = material or self.paint
        key = (part,material,tuple((palette or {}).items()))
        if key not in self.cache:
            p = Paint(False)
            pivot,verts,faces,smooth,colors = self.parts.batches[part]
            if palette:
                colors = [palette.get(c,c) for c in colors]
            p.batches[part] = pivot,verts,faces,smooth,colors
            template = p.meshes()[part]
            data = self.cache[key] = template.data
            data.materials.append(material)
            bpy.data.objects.remove(template,do_unlink=True)
        return self.add(name or part,self.cache[key],pos,angles,scale,parent)

    def actor(self, name, pos, yaw, face, left, right, stride=0):
        """Use the game rig and wardrobe from traveler.js and town-scholars.js."""
        self.layer(name)
        hero,driver = name=='Traveler',name=='Polaris'
        small = not (hero or driver)
        scale = .82 if small else .87 if driver else 1
        cast = {
            'Rin': (0xE8A57A,0x62C07A,0xA8E6B6,'rin'),
            'Nari': (0xFABC8F,0xF6B45C,0xFFD79A,'nari'),
            'Vega': (people.SKIN,0x39387F,0x8988EF,'BareHair'),
            'Polaris': (0xF6BB87,0x21654D,people.SCARF,'Polaris'),
            'Traveler': (people.SKIN,people.COAT,people.SCARF,'Hat')
        }
        skin,coat,scarf,hat = cast[name]
        palette = {rgb(people.SKIN):rgb(skin),rgb(people.COAT):rgb(coat),
                   rgb(people.SCARF):rgb(scarf)}
        if small:
            palette[rgb(people.HAT)] = rgb(coat)
        root = self.add(name,pos=pos,angles=(0,yaw,0),scale=scale)

        def joint(part,label,position=ORIGIN,angles=ORIGIN,parent=root,ink=False):
            return self.mesh('P_'+part,name+' · '+label,position,angles,parent=parent,
                             material=self.ink if ink else self.paint,palette=palette)

        head = joint('SmallFace' if small else 'Face','Head',
                     (0,2/scale if small else 2.34,0),face)
        expression = 'Gentle' if name=='Nari' else 'SmallEyes' if small else 'Eyes'
        joint(expression,'Expression',parent=head,ink=True)
        joint(hat,'Hair and hat',parent=head)
        joint('Coat' if hero else 'DriverCoat' if driver else 'TownCoat','Coat')
        for s,arm,label in [(-1,left,'L'),(1,right,'R')]:
            sleeve = joint('Sleeve' if hero else 'TownSleeve','Arm '+label,
                           (s*.521,1.63,0),arm)
            if name=='Rin' and s==1:
                self.mesh('Snowball','Rin · Snowball',(0,-.74,.253),parent=sleeve,
                          material=self.powder)
            joint('Boot' if hero else 'TownBoot','Leg '+label,(s*.22,.925,0),
                  (stride if s==1 else 0,s*.08,s*.057))
        if hero:
            joint('Pack','Satchel')
            joint('Plume','Feathers',people.PLUME,(.02,.11,.05),head)
            joint('Tails','Scarf ends',people.TAILS,(-.04,.15,-.086))
        if name=='Vega':
            self.mesh('S_Vega','Vega · Crown',parent=head)
            for prop,y,z,material in [('Tablet',1.18,.3,self.paint),('Screen',1.2,.36,self.ink)]:
                self.mesh('S_'+prop,'Vega · '+prop,(.5/scale,y/scale,z/scale),(-.5,0,.1),
                          1/scale,root,material)

    def cast(self):
        self.actor('Traveler',(-.084,-.035,.99),-.16,(-.068,.26,.068),
                   (-.398,.03,-.51),(-.46,-.13,2.332),-.51)
        self.actor('Rin',(-1.973,-.03,.16),.205,(-.08,.02,-.113),
                   (-.34,0,-.19),(-1.475,0,.194))
        self.actor('Nari',(1.964,-.03,.17),-.296,(-.097,-.063,.129),
                   (-1.31,-.11,.357),(-.54,.19,.46))
        self.actor('Polaris',(-3.594,-.03,-.433),.336,(-.076,-.104,-.09),
                   (-.22,pi,2.23),(-.54,-.21,.39))
        self.actor('Vega',(3.87,-.03,-.614),-.385,(-.089,.201,.054),
                   (-.226,-.24,-.18),(-.45,0,.082))
        self.layer('Scarf cat')
        cat = self.add('Ginger',pos=(.911,0,1.823),angles=(0,-.24,0))
        self.mesh('A_CatBody','Ginger · Scarf',parent=cat)
        self.mesh('A_CatPaws','Ginger · Socks',parent=cat)
        face = self.mesh('A_CatFace','Ginger · Head',(0,.91,.07),(-.237,.06,.111),parent=cat)
        self.mesh('A_CatEars','Ginger · Ears',(0,.18,0),(.081,0,0),parent=face)
        self.mesh('A_CatEyes','Ginger · Eyes',parent=face,material=self.ink)
        self.mesh('A_CatTail','Ginger · Tail',(.127,.158,-.268),(0,-.177,.051),parent=cat)

    def garden(self):
        self.layer('Snow stage')
        for part,m in [('Music box',self.paint),('Turned brass',self.gold),
                       ('First snow',self.powder)]:
            self.mesh(part,material=m).scale.x = 1.079
        self.mesh('Little suns',material=self.glow)
        self.mesh('Wire')
        self.mesh('Footprints',material=self.powder)
        bench = self.mesh('T_Bench','Garden bench',(-2.73,0,-1.69),(0,.304,0))
        self.mesh('Bench snow',parent=bench,material=self.powder)
        for s in (-1,1):
            lamp = self.mesh('T_Lamp','Street lamp',(s*5.026,-.025,-.81),scale=1.116)
            self.mesh('Lamp glass',parent=lamp,material=self.glow)
            self.mesh('Snow cap',parent=lamp,material=self.powder)
            light = bpy.data.lights.new('Honey light','POINT')
            light.color,light.energy,light.shadow_soft_size = (1,.407,.124),59,.51
            self.add('Honey light',light,(0,3.29,0),parent=lamp)
        self.layer('Winter garden')
        for x,z,h in [(-6.748,-4.7,1.45),(-5.53,-5.7,.493),(-3.98,-5.26,.448),
                      (3.458,-5.4,.568),(6.902,-4.61,1.313),(5.43,-5.65,.516)]:
            tree = self.mesh('T_Cypress','Cypress',(x,-.67,z),(0,x,0),h)
            self.mesh('Powder on evergreens',parent=tree,material=self.powder)
        for part,m in [('Blue hour',self.sky),('Valley',self.paint),('Snow flurries',self.sky),
                       ('Starlit path',self.glow)]:
            obj = self.mesh(part,material=m)
            if m in (self.sky,self.glow):
                obj.visible_shadow = False
                obj.visible_diffuse = False

    def studio(self):
        self.layer('Camera and lights')
        self.scene.world = bpy.data.worlds.new('Winter twilight')
        self.scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.108,.132,.261,1)
        for name,pos,tint,power,width in [
            ('Cream softbox',(-4.9,6.35,5.93),(1,.72,.46),1130,4.6),
            ('Sky bounce',(4.5,4.9,6.6),(.547,.714,1),544,6.6),
            ('Gold rim',(3.6,4.85,-4),(1,.474,.187),1720,3.9),
            ('Moon rim',(-4.77,5.62,-3.2),(.42,.74,1),780,3.5)]:
            light = bpy.data.lights.new(name,'AREA')
            light.shape,light.size,light.energy,light.color='DISK',width,power,tint
            obj = self.add(name,light,pos)
            obj.rotation_quaternion = (blender((0,1.46,0))-obj.location).to_track_quat('-Z','Y')
        lens = bpy.data.cameras.new('Portrait lens')
        lens.lens = 69
        camera = self.scene.camera = self.add('Winter portrait',lens,(0,5.75,21.72))
        camera.rotation_quaternion = (blender((0,1.56,0))-camera.location).to_track_quat('-Z','Y')
        lens.dof.use_dof = True
        lens.dof.focus_object = self.add('Focus on the cast',pos=(0,2,.765))
        lens.dof.aperture_fstop = .177
        lens.dof.aperture_blades = 9


def build(opts):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = 'First snow'
    photo = Portrait(scene)
    photo.cast()
    photo.garden()
    photo.studio()
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = opts.samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.render.resolution_x = opts.width
    scene.render.resolution_y = round(opts.width*5/8)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view = area.spaces.active
            view.region_3d.view_perspective = 'CAMERA'
            view.region_3d.view_camera_zoom = 16
            view.shading.color_type = 'VERTEX'
            view.overlay.show_overlays = False
    out = opts.out.resolve()
    out.parent.mkdir(exist_ok=True,parents=True)
    scene.render.filepath = '//'+out.name+'.png'
    bpy.ops.wm.save_as_mainfile(filepath=str(out)+'.blend',compress=True)
    if opts.render:
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,required=True,help='Output path without extension')
    parser.add_argument('--render',action='store_true')
    parser.add_argument('--width',type=int,default=1920)
    parser.add_argument('--samples',type=int,default=24)
    build(parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []))
