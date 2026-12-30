"""Cloisonné skiff fittings. The lock stays at the origin through each stroke."""
from math import sin, cos, tau

BRASS, HONEY, WHITE = 0xFFBF39, 0xFFDD71, 0xFFF0CE
JADE, BLUE, CEDAR = 0x009C89, 0x164564, 0xB26239


def regatta(p):
    p.part('V_Paddle')
    # One continuous tapered oar with wrapped grip, ferrule and gold toe.
    profile = [(-1.19, .066, .066, BRASS), (-1.09, .059, .059, WHITE),
               (-.45, .057, .057, BLUE), (-.16, .063, .063, BRASS),
               (-.12, .078, .078, BLUE), (.12, .078, .078, BRASS),
               (.18, .055, .055, CEDAR), (1.03, .051, .051, BRASS),
               (1.12, .059, .05, JADE), (1.33, .215, .05, JADE),
               (1.73, .239, .046, WHITE), (1.81, .242, .042, JADE),
               (1.89, .226, .04, BRASS), (1.98, .149, .034, BRASS)]
    n = 4 if p.compact else 6
    rings = [[(x, cos(i*tau/n)*y, sin(i*tau/n)*z) for i in range(n)]
             for x, y, z, _ in profile]
    p.face(BRASS, rings[0][::-1])
    for a, b, (_, _, _, c) in zip(rings, rings[1:], profile):
        for j in range(n):
            p.face(c, [a[j-1], a[j], b[j], b[j-1]])
    p.face(HONEY, rings[-1])
    for side in [-1, 1]:
        points = [(1.28, 0), (1.418, -.061), (1.475, -.168), (1.526, -.061),
                  (1.684, 0), (1.526, .061), (1.475, .168), (1.418, .061)]
        for k, (x, y) in enumerate(points):
            prev = points[k-1]
            p.face(HONEY if k%2 else BRASS, [(1.475, 0, .067*side),
                   (*prev, .051*side), (x, y, .051*side)][::side])

    p.part('V_Rosette')
    n = 16 if p.compact else 20
    for j in range(n):
        def point(k, radius, depth):
            return (radius*cos(k*tau/n), radius*sin(k*tau/n), depth)
        p.face(BLUE, [(0, 0, .045), point(j, .277, .02), point(j+1, .277, .02)])
        p.face(BRASS if j%2 else HONEY, [point(j, .277, .02), point(j, .315, 0),
               point(j+1, .315, 0), point(j+1, .277, .02)])
    for j in range(8):
        def ray(k, r, z):
            return (cos(k*tau/8)*r, sin(k*tau/8)*r, z)
        a, b = ray(j, .045, .081), ray(j, .23 if j%2 else .26, .054)
        c, d = ray(j-.45, .148, .062), ray(j+.45, .148, .062)
        p.face(WHITE, [a, c, b])
        p.face(HONEY, [a, b, d])
    p.coin(BRASS, 0, 0, .063, .083, .071, n=10)
    p.coin(JADE, 0, 0, .104, .053, .018, n=8)


build = regatta
