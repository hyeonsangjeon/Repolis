"""Build named, pivoted Blender meshes in Repolis units (+Y up, +Z forward)."""
from math import cos, sin, pi, tau
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import bpy

UP = Vector((0, 1, 0))
FRONT = Vector((0, 0, 1))


def blender(v):
    return Vector((v[0], -v[2], v[1]))


def rotation(roll, pitch, yaw):
    return (Matrix.Rotation(yaw, 3, 'Y') @ Matrix.Rotation(pitch, 3, 'X')
            @ Matrix.Rotation(roll, 3, 'Z'))


def rgb(c):
    return tuple(((v / 255 + .055) / 1.055) ** 2.4 if v > 10 else v / 3294.6
                 for v in ((c >> 16) & 255, (c >> 8) & 255, c & 255))


class Paint:
    def __init__(self, compact):
        self.batches = {}
        self.compact = compact
        self.wall()

    def part(self, name, pivot=(0, 0, 0)):
        self.name = name
        self.wall()
        self.pivot, self.verts, self.faces, self.smooth, self.colors = self.batches.setdefault(
            name, (Vector(pivot), [], [], [], []))
        assert self.pivot == Vector(pivot), name

    def wall(self, yaw=0):
        self.rot = Matrix.Rotation(yaw, 3, 'Y')

    def _add(self, c, pts, faces, smooth=False):
        base = len(self.verts)
        color = rgb(c)
        for p in pts:
            self.verts.append(blender(self.rot @ Vector(p) - self.pivot))
            self.colors.append(color)
        for f in faces:
            self.faces.append(tuple(i + base for i in f))
            self.smooth.append(smooth)

    def face(self, c, points):
        self._add(c, points, [range(len(points))])

    def box(self, c, x, y, z, w, h, d, roll=0, pitch=0, yaw=0, bevel=0):
        mat = rotation(roll, pitch, yaw)
        center = Vector((x, y, z))
        size = [w*.5, h*.5, d*.5]
        b = min(bevel, min(size)*.85)
        if self.compact and (b < .025 or max(size) < .23):
            b = 0
        # Each corner has a vertex on each adjacent plane when chamfered.
        pts, faces = [], []
        for i in range(8):
            for a in range(3 if b else 1):
                p = Vector([(v - (0 if k == a else b)) * (1 if i & (1 << k) else -1)
                            for k, v in enumerate(size)])
                pts.append(center + mat @ p)

        def polygon(idx, outward):
            normal = (pts[idx[1]]-pts[idx[0]]).cross(pts[idx[2]]-pts[idx[0]])
            faces.append(idx if normal.dot(mat @ Vector(outward)) >= 0 else idx[::-1])
        for a in range(3):
            bit, u, v = 1 << a, 1 << ((a+1)%3), 1 << ((a+2)%3)
            for i in [0, bit]:
                ids = [i, i+u, i+u+v, i+v]
                polygon([3*j+a for j in ids] if b else ids,
                        [(1 if i else -1) if k == a else 0 for k in range(3)])
            if b:
                for i in [0, u, v, u+v]:
                    r, s = 3*i+(a+1)%3, 3*i+(a+2)%3
                    polygon([r, s, s+bit*3, r+bit*3],
                            [0 if k == a else 1 if i & (1 << k) else -1 for k in range(3)])
        if b:
            for i in range(8):
                polygon([3*i, 3*i+1, 3*i+2], [1 if i & (1 << k) else -1 for k in range(3)])
        self._add(c, pts, faces)

    def _n(self, n):
        return max(4, round(n*.7)) if self.compact and n > 4 else n

    def loft(self, c, rows, n=12):
        n = self._n(n)
        pts = [(x+rx*cos(j*tau/n), y, z+rz*sin(j*tau/n))
               for x, y, z, rx, rz in rows for j in range(n)]
        faces = [list(range(n)), list(reversed(range(len(pts)-n, len(pts))))]
        for i in range(0, len(pts)-n, n):
            for j in range(n):
                u, v = i+j, i+(j+1)%n
                faces.append((u, u+n, v+n, v))
        self._add(c, pts, faces, True)

    def oval(self, c, x, y, z, rx, ry, rz, roll=0, n=10, rings=6, pitch=0, yaw=0):
        n, m = self._n(n), max(3, round(rings*.73)) if self.compact else rings
        mat, center = rotation(roll, pitch, yaw), Vector((x, y, z))
        pts, faces = [center - mat @ (UP*ry)], []
        for i in range(1, m):
            a = i*pi/m
            for j in range(n):
                t = tau*j/n
                pts.append(center + mat @ Vector((rx*cos(t)*sin(a), -ry*cos(a), rz*sin(t)*sin(a))))
                u, v = 1+(i-1)*n+j, 1+(i-1)*n+(j+1)%n
                if i == 1:
                    faces.append((0, u, v))
                else:
                    faces.append((u-n, u, v, v-n))
                if i == m-1:
                    faces.append((u, (m-1)*n+1, v))
        pts.append(center + mat @ (UP*ry))
        self._add(c, pts, faces, True)

    def _path(self, c, points, n, radii, closed=False, caps=False):
        pts, faces, axis = [], [], None
        count = len(points)
        for i, pos in enumerate(points):
            d = (points[(i+1)%count] if closed or i < count-1 else pos) - (
                points[i-1] if closed or i > 0 else pos)
            d.normalize()
            if axis is None:
                axis = FRONT if abs(d.z) < .93 else UP
            u = d.cross(axis).normalized()
            axis = u.cross(d).normalized()
            for j in range(n):
                a = j*tau/n
                pts.append(pos + radii[i]*(cos(a)*axis + sin(a)*u))
                if i or closed:
                    p, q, k = i*n+j, i*n+(j+1)%n, n*count
                    faces.append(((p-n)%k, (q-n)%k, q, p))
        self._add(c, pts, faces, True)
        if caps and not closed:
            self.face(c, pts[:n][::-1])
            self.face(c, pts[-n:])

    def line(self, c, r, a, b, n=6, r2=None, caps=True):
        self._path(c, [Vector(a), Vector(b)], self._n(n), [r, r if r2 is None else r2], caps=caps)

    def post(self, c, x, y, z, r, h, base=None, n=10):
        self.line(c, base if base is not None else r, (x, y-h/2, z), (x, y+h/2, z), n, r)

    def coin(self, c, x, y, z, r, d, n=12):
        self.line(c, r, (x, y, z-d/2), (x, y, z+d/2), n)

    def tube(self, c, r, points, n=6, closed=False):
        self._path(c, list(map(Vector, points)), self._n(n), [r]*len(points), closed, not closed)

    def ring(self, c, x, y, z, r, t, n=16, arc=tau, start=0, sides=5, pitch=0, yaw=0):
        n = self._n(n)
        mat = rotation(0, pitch, yaw)
        loop = abs(arc-tau) < 1e-5
        points = [Vector((x,y,z)) + mat @ Vector((r*cos(a), r*sin(a), 0))
                  for i in range(n if loop else n+1) for a in [start+i*arc/n]]
        self.tube(c, t, points, sides, loop)

    def meshes(self):
        parts = {}
        for name, (pivot, verts, faces, smooth, colors) in self.batches.items():
            mesh = bpy.data.meshes.new(name)
            mesh.from_pydata(verts, [], faces)
            mesh.validate()
            mesh.polygons.foreach_set('use_smooth', smooth)
            mesh.update()
            obj = bpy.data.objects.new(name, mesh)
            obj.location = blender(pivot)
            bpy.context.collection.objects.link(obj)
            parts[name] = obj
            attr = mesh.color_attributes.new(name='Paint', type='BYTE_COLOR', domain='POINT')
            attr.data.foreach_set('color', [v for rgb_ in colors for v in (*rgb_, 1)])
            mesh.color_attributes.active_color = attr
        return parts


def shade(objects, radius):
    """Bake soft cavity shadows into paint. Collection members share one BVH."""
    verts, faces = [], []
    for obj in objects:
        mesh = obj.data
        base = len(verts)
        verts.extend(v.co+obj.location for v in mesh.vertices)
        faces.extend([base+i for i in f.vertices] for f in mesh.polygons)
    bvh = BVHTree.FromPolygons(verts, faces)
    rays = [Vector((cos(i*2.4)*.84, sin(i*2.4)*.84, .54)) for i in range(7)] + [Vector((0,0,1))]
    for obj in objects:
        mesh = obj.data
        attr = mesh.color_attributes.active_color
        for v in mesh.vertices:
            n = v.normal
            if not n.length_squared:
                continue
            p = v.co + obj.location + .003*n
            rot = n.to_track_quat('Z', 'Y')
            hits = [bvh.ray_cast(p, rot @ ray, radius)[3] for ray in rays]
            shade = sum(1-d/radius for d in hits if d is not None)/len(rays)
            # Soft bounced peach below the eaves, a cool rim on upward-facing surfaces.
            a = attr.data[v.index]
            r, g, b, _ = a.color
            light = 1 + .09*n.z
            a.color = (r*light*(1-.44*shade), g*light*(1-.59*shade), b*(light+.05*n.z)*(1-.53*shade), 1)
