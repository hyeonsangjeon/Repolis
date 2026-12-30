"""Rémi's workshop. Measurements are local to its canal-side plot, Y up."""
from math import atan2, cos, hypot, pi, sin, tau

INK, WOOD, OAK = 0x39212A, 0x62322C, 0x90462D
COPPER, GOLD, LIGHT = 0xD57B38, 0xFFB548, 0xFFE69B
BAY, TEAL, JADE = 0x103E49, 0x116463, 0x209180
PARCHMENT, CREAM, PLASTER = 0xFFD18B, 0xFFF0C6, 0xF7B476
RED, CHERRY, PINK = 0xE33937, 0xA72235, 0xFF6953
AMBER, HONEY, LEMON = 0xFFAC4B, 0xFFD578, 0xFFEBAC
SIDES = (-1, 1)


def inlay(p, c, x, y, z, w, h, d, roll=0, yaw=0, bevel=0):
    """On compact, keep only the exposed face of a shallow detail."""
    if not p.compact:
        p.box(c, x, y, z, w, h, d, roll=roll, yaw=yaw, bevel=bevel)
        return
    face = []
    for u, v in [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]:
        t = u*cos(roll)-v*sin(roll)
        face.append((x+t*cos(yaw)+d/2*sin(yaw), y+u*sin(roll)+v*cos(roll),
                     z-t*sin(yaw)+d/2*cos(yaw)))
    p.face(c, face)


def button(p, c, x, y, z, r, d, n=12):
    if p.compact:
        count = max(4, round(n*.7))
        p.face(c, [(x+r*cos(i*tau/count), y+r*sin(i*tau/count), z+d/2) for i in range(count)])
    else:
        p.coin(c, x, y, z, r, d, n)


def beam(p, color, a, b, z, h, depth, overlap=0):
    x, y = a
    u, v = b
    p.box(color, (u+x)/2, (v+y)/2, z, hypot(u-x, v-y)+overlap, h, depth, atan2(v-y, u-x))


def gear(p, x, y, z, radius, color, teeth=10):
    """Three open spokes, cut teeth, a faceted brass axle."""
    r = radius
    p.ring(color, x, y, z, .717*r, .134*r, n=teeth*2, sides=4)
    for j in range(teeth):
        a = tau*j/teeth
        inlay(p, color, x+.88*r*sin(a), y+.88*r*cos(a), z, 2.49*r/teeth, .244*r, .225*r, -a)
    for j in range(3):
        inlay(p, color, x, y, z-.011, .136*r, 1.36*r, .135*r, j*pi/3)
    p.coin(COPPER, x, y, z, .285*r, .387*r, 8)
    button(p, WOOD, x, y, z+.212*r, .16*r, .09*r, 6)


def clock(p):
    y = 4.796
    # Dark recess, fluted brass bezel, blue enamel chapter ring and opal glass.
    for color, z, r, d in [(WOOD, 2.687, 1.068, .245), (COPPER, 2.823, 1.016, .113),
                           (BAY, 2.909, .953, .105), (GOLD, 2.956, .755, .056)]:
        p.coin(color, 0, y, z, r, d, 36)
    p.ring(GOLD, 0, y, 2.883, .959, .047, 36)
    p.ring(LIGHT, 0, y, 2.976, .74, .024, 36, sides=4)
    p.part('Honey')
    button(p, HONEY, 0, y, 2.985, .719, .024, 36)
    button(p, LEMON, 0, y, 3.0, .63, .016, 36)
    # Inlaid sunburst under the two moving hands.
    for i in range(12):
        a = i*tau/12
        p.face(HONEY, [(r*sin(b), y+r*cos(b), 3.011) for r, b in
                       ((.138, a), (.309, a+.142), (.564 if i%3 == 0 else .42, a), (.309, a-.142))])
    p.part('Workshop')
    for i in range(12):
        a = i*tau/12
        if i % 3:
            inlay(p, CREAM, .837*sin(a), y+.837*cos(a), 2.981, .053, .112, .047, -a)
        else:
            inlay(p, GOLD, .837*sin(a), y+.837*cos(a), 2.981, .108, .108, .047, pi/4)
        b = a+pi/12
        button(p, LIGHT, .84*sin(b), y+.84*cos(b), 2.969, .023, .033, 5)
    for name, z, length, width, color in [('ClockHour', 3.037, .501, .132, WOOD),
                                          ('ClockMinute', 3.086, .636, .093, BAY)]:
        p.part(name, (0, y, 3.06))
        p.box(color, 0, y+length*.394, z, width*.81, length, .045)
        p.box(color, 0, y+length*.847, z, width*1.13, width*1.13, .052, pi/4)
        p.box(GOLD, 0, y+length*.847, z+.029, width*.49, width*.49, .018, pi/4)
    p.part('Workshop')
    p.coin(COPPER, 0, y, 3.084, .121, .148)
    p.oval(GOLD, 0, y, 3.153, .106, .106, .045, n=10, rings=4)
    gear(p, -1.055, 4.108, 2.937, .426, GOLD)
    gear(p, 1.026, 4.136, 2.933, .371, COPPER)
    for s in SIDES:
        gear(p, s*2.499, 3.327, 2.735, .307, GOLD, 8)
        p.box(WOOD, s*1.531, 4.274, 2.581, .171, 1.593, .175)
        beam(p, OAK, (s*1.5, 3.56), (s*2.281, 4.393), 2.572, .132, .163)
        p.coin(GOLD, s*1.53, 3.74, 2.719, .057, .065, 7)


def height(x):
    return 6.65-1.108*x+.0665*x*x


def roof(p):
    # The verge bows out at the eaves. Slates have a thin top, a raised
    # scalloped lip and a darker cut edge under each overlapping course.
    rows, columns = (7, 10) if p.compact else (10, 14)
    run = 3.56/rows
    slates = [0x13636F, 0x1F7775, 0x237E80, 0x176675, 0x2B8279, 0x247477]
    for s in SIDES:
        for i in range(rows):
            a, b = i*run, (i+1)*run
            ha, hb = height(a), height(b)
            beam(p, BAY, (s*a, ha-.069), (s*b, hb-.069), 0, .136, 5.91, .022)
            for z in (-2.962, 2.962):
                for color, dy, h, depth in [(WOOD, -.1, .31, .166), (CREAM, .039, .118, .204),
                                             (TEAL, .076, .047, .24)]:
                    beam(p, color, (s*a, ha+dy), (s*b, hb+dy), z, h, depth, .019)
            for j in range(columns+i%2):
                u = -2.905+(j-.5*(i%2))*5.81/columns
                lo, hi = max(-2.905, u)+.006, min(2.905, u+5.81/columns)-.006
                radius = (hi-lo)*.5
                color = slates[(i*13+j*11+s*2+j*j//5) % len(slates)]
                def tile(d, z):
                    return (s*(a+run*d), ha+(hb-ha)*d+.011+.078*d, z)
                lip = [tile(.899, hi), tile(1.109, hi-.33*radius), tile(1.18, hi-radius),
                       tile(1.109, lo+.33*radius), tile(.899, lo)]
                if p.compact:
                    lip = lip[::2]
                points = [tile(-.04, lo), tile(-.04, hi)] + lip
                if s < 0:
                    points.reverse()
                    lip.reverse()
                p.face(color, points)
                for (x, y, z), (u, v, w) in zip(lip, lip[1:]):
                    p.face(BAY, [(u, v, w), (x, y, z), (x, y-.098, z), (u, v-.098, w)])
        p.box(TEAL, 3.493*s, 3.462, 0, .243, .25, 6.058, bevel=.044)
        p.box(GOLD, 3.538*s, 3.5, 0, .189, .057, 6.097)
        for j in range(-4, 5, 2 if p.compact else 1):
            p.box(OAK, s*3.305, 3.321, j*.684, .493, .145, .134, -.325*s)
            p.box(COPPER, s*3.495, 3.454, j*.684, .293, .25, .079)
    for j in range(-7, 8):
        p.coin(TEAL if j % 2 else BAY, 0, 6.677, j*.402, .156, .401, 10)
        if j % 2 == 0:
            p.coin(GOLD, 0, 6.677, j*.402, .174, .069, 10)
    for z in (3.064, -3.064):
        p.coin(COPPER, 0, 6.656, z, .188, .134, 10)
        p.coin(GOLD, 0, 6.656, z*1.024, .12, .024, 10)
    # A cut swallowtail, its two folds and brass finial.
    p.post(WOOD, 0, 7.092, 2.714, .05, .891, n=7)
    p.post(GOLD, 0, 7.604, 2.714, .027, .186, .116, 7)
    p.oval(GOLD, 0, 7.505, 2.714, .101, .102, .101, n=7, rings=4)
    p.box(RED, .24, 7.218, 2.714, .424, .28, .048)
    for s in SIDES:
        p.box(RED, .503, 7.218+s*.086, 2.691, .286, .132, .044, s*.24)
        p.box(LIGHT, .249, 7.218, 2.714+s*.027, .116, .116, .016, pi/4)
    chimney(p)
    p.part('Snow')
    p.coin(0xF3FAFF, 0, 6.753, 0, .166, 5.986, 10)
    for s in SIDES:
        # Snow settles in overlapping drifts, with a few tufts curling over the gutter.
        for j in range(-4, 5):
            f = sin(2.16*j+s)
            x = 3.398+.065*f
            p.oval(0xF3FAFF, x*s, height(x)+.069, .626*j, .39-.071*f,
                   .143+.023*cos(3.4*j+s), .463 if abs(j)==4 else .609,
                   -.599*s, n=8, rings=4)
        for j in (-3, 0, 3):
            p.oval(0xFAFDFF, 3.566*s, 3.602, .63*j+.175*s, .184, .103, .33,
                   -.55*s, n=5, rings=3)
    p.box(0xFFFDF7, 2.23, 7.19, -1.45, 1.059, .13, 1.046, bevel=.043)
    p.part('Workshop')


def chimney(p):
    x, z = 2.23, -1.45
    p.box(0x87412F, x, 5.763, z, .745, 2.568, .748)
    rows = 5 if p.compact else 9
    course = 2.061/rows
    for row in range(rows):
        y = 4.89+(row+.5)*course
        for s in SIDES:
            for k in SIDES:
                color = (0xAF5238, 0xE48250, 0xC35E40, 0xD76B43)[(row*5+s+(k+1)//2) % 4]
                if row%2:
                    p.box(color, x+s*.202, y, z+k*.199, .389, course-.018, .399)
                else:
                    p.box(color, x+k*.199, y, z+s*.202, .399, course-.018, .389)
    p.box(OAK, x, 6.964, z, .947, .147, .945, bevel=.032)
    p.box(COPPER, x, 7.104, z, 1.042, .147, 1.042, bevel=.035)
    for t in (2.021, 2.439):
        p.post(BAY, t, 7.298, z, .151, .303, .185, n=8)
        p.post(GOLD, t, 7.431, z, .195, .07, n=8)
        p.post(INK, t, 7.47, z, .139, .015, n=8)


def side_window(p, x, z, yaw):
    # Shutters on strap hinges and stepped oak sills.
    p.box(WOOD, x, 1.866, z+.045, 1.403, 1.914, .145)
    inlay(p, CREAM, x, 1.887, z+.108, 1.267, 1.78, .081)
    p.part('Honey')
    p.wall(yaw)
    inlay(p, AMBER, x, 1.858, z+.146, 1.149, 1.657, .037)
    inlay(p, HONEY, x, 1.984, z+.163, 1.143, 1.363, .018)
    inlay(p, LEMON, x, 2.485, z+.177, 1.146, .357, .012)
    p.part('Workshop')
    p.wall(yaw)
    for s in SIDES:
        p.box(BAY, x+.614*s, 1.855, z+.168, .086, 1.792, .105)
        p.box(TEAL, x+.852*s, 1.866, z+.102, .339, 1.843, .135)
        inlay(p, JADE, x+.854*s, 1.868, z+.178, .224, 1.654, .031)
        inlay(p, BAY, x+.853*s, 1.863, z+.196, .025, 1.632, .013)
        for h in (1.224, 2.476):
            inlay(p, OAK, x+.838*s, h, z+.202, .393, .099, .057)
            button(p, GOLD, x+.734*s, h, z+.241, .032, .029, 6)
    inlay(p, WOOD, x, 1.881, z+.202, .07, 1.747, .072)
    for h in (1.598, 2.298):
        inlay(p, OAK, x, h, z+.2, 1.193, .068, .067)
    p.box(OAK, x, .927, z+.207, 1.532, .167, .371)
    p.box(COPPER, x, 2.824, z+.143, 1.598, .116, .323)


def window_box(p, x):
    p.box(BAY, x, .955, 2.898, 1.504, .311, .492, bevel=.059)
    p.box(GOLD, x, 1.079, 2.898, 1.534, .046, .512)
    inlay(p, JADE, x, .948, 3.143, 1.347, .125, .031)
    for s in SIDES:
        p.box(WOOD, x+.489*s, .728, 2.698, .16, .212, .582, pitch=-.44)
        inlay(p, LIGHT, x+.55*s, .948, 3.172, .073, .073, .028, pi/4)
    for j in range(7):
        u = x+(j-3)*.199
        y = 1.218+.079*sin(7.34*j+x)
        a = .3*cos(8*j)
        p.oval(0x265B3B if j%2 else 0x65A63D, u, y-.043, 3.014, .162, .143, .159,
               a, n=5, rings=3)
        p.oval(0x9DC447 if j%2 else 0x34864B, u+.048, y+.029, 3.11, .079, .16, .084,
               .78 if j%2 else -.73, n=4, rings=3)
        # Folded petals seen from both street level and the overhead camera.
        color = (PINK, CREAM, 0xFF9925, RED, 0xAE83F7, PINK, CREAM)[j]
        for i in range(5):
            b = i*tau/5+a
            petal = [(u+r*cos(b+angle), y+.089+r*sin(b+angle),
                      3.162-.4*r*sin(b+angle)+rise)
                     for angle, r, rise in [(0, .012, .0), (-.55, .087, .009),
                                            (0, .122, .035), (.55, .087, .009)]]
            p.face(color, petal[:3])
            p.face(color, [petal[0], *petal[2:]])
        p.oval(GOLD, u, y+.089, 3.181, .046, .047, .042, n=5, rings=3)


def bay_window(p, x):
    # Three glazed facets. Angled returns reveal the depth of the window on approach.
    p.box(WOOD, x, 1.864, 2.536, 1.816, 1.91, .176)
    p.box(OAK, x, 1.869, 2.666, 1.229, 1.825, .4)
    p.part('Honey')
    for s in (-1, 0, 1):
        yaw = s*.85
        w = .438 if s else 1.067
        u, v = x+.694*s, 2.734 if s else 2.892
        for color, y, h, shift in [(HONEY, 1.937, 1.668, 0), (AMBER, 1.314, .371, .016),
                                    (LEMON, 2.472, .528, .021)]:
            inlay(p, color, u+sin(yaw)*shift, y, v+cos(yaw)*shift, w, h, .024, yaw=yaw)
    p.part('Workshop')
    for s in SIDES:
        p.box(BAY, x+.847*s, 1.889, 2.568, .115, 1.822, .129)
        p.box(TEAL, x+.531*s, 1.88, 2.926, .113, 1.884, .117)
        inlay(p, CREAM, x+.531*s, 1.894, 2.984, .039, 1.753, .017)
        for y in (1.521, 2.209):
            inlay(p, WOOD, x+.716*s, y, 2.759, .454, .062, .084, yaw=s*.85)
        inlay(p, CREAM, x+.262*s, 2.433, 2.937, .037, .341, .022, -.58)
    for y in (1.521, 2.209):
        p.box(WOOD, x, y, 2.955, 1.071, .067, .08)
    p.box(OAK, x, 1.904, 2.952, .066, 1.76, .089)
    window_box(p, x)
    # Rounded striped canvas projects over the lights without covering the fascia.
    for j in range(-3, 4):
        u = x+j*.262
        color = RED if (j % 2) else CREAM
        p.box(color, u, 2.803, 2.949, .262, .073, .829, pitch=.324)
        p.box(color, u, 2.584, 3.33, .262, .19, .073, pitch=.107)
        if p.compact:
            p.face(color, [(u+d, 2.501+h, 3.357) for d, h in
                           [(-.131, 0), (-.081, -.073), (0, -.096), (.081, -.073), (.131, 0)]])
        else:
            p.oval(color, u, 2.501, 3.32, .131, .096, .039, n=8, rings=4)
    p.box(CHERRY, x, 2.683, 3.24, 1.795, .071, .069)


def lantern(p, x):
    z = 3.169
    p.box(BAY, x, 2.553, 2.907, .092, .103, .749)
    p.line(TEAL, .038, (x, 2.323, 2.597), (x, 2.555, 3.028))
    p.post(GOLD, x, 2.409, z, .028, .239, n=6)
    p.post(BAY, x, 2.312, z, .053, .151, .233, 6)
    p.post(GOLD, x, 2.239, z, .24, .043, n=6)
    p.part('Honey')
    p.post(LEMON, x, 2.029, z, .188, .413, .133, 6)
    p.part('Workshop')
    for i in range(6):
        a = i*tau/6
        p.line(WOOD, .018, (x+.133*sin(a), 1.824, z+.133*cos(a)),
               (x+.188*sin(a), 2.241, z+.188*cos(a)), 4, caps=False)
    p.post(BAY, x, 1.789, z, .168, .102, .089, 6)
    p.post(GOLD, x, 1.705, z, .086, .147, .013, 6)


def entrance(p):
    # Fanlight set in a round arch, raised panels, letter slot and handle.
    for color, w, z, d in [(WOOD, 1.78, 2.544, .2), (BAY, 1.542, 2.657, .11),
                            (TEAL, 1.423, 2.727, .061)]:
        p.box(color, 0, 1.23, z, w, 1.866, d)
        p.coin(color, 0, 2.139, z, .5*w, d, 28)
    p.ring(GOLD, 0, 2.14, 2.717, .753, .033, 20, arc=pi)
    p.coin(BAY, 0, 2.167, 2.761, .612, .073, 24)
    p.part('Honey')
    button(p, HONEY, 0, 2.173, 2.808, .536, .064, 24)
    inlay(p, AMBER, 0, 1.937, 2.812, 1.055, .487, .069)
    p.part('Workshop')
    for i in range(5):
        a = i*pi/4
        beam(p, BAY, (0, 2.171), (.56*cos(a), 2.171+.56*sin(a)), 2.851, .045, .06)
    p.coin(GOLD, 0, 2.171, 2.878, .101, .044)
    for s in SIDES:
        inlay(p, BAY, .172*s, 1.925, 2.859, .046, .489, .064)
        p.box(BAY, .564*s, 1.90, 2.791, .074, .613, .107)
        p.box(BAY, .278*s, .908, 2.777, .489, .649, .069, bevel=.026)
        inlay(p, JADE, .278*s, .908, 2.813, .374, .52, .06, bevel=.026)
        p.box(WOOD, .961*s, 1.683, 2.558, .212, 2.742, .236, bevel=.044)
        for y in (.568, 2.761):
            p.box(OAK, .961*s, y, 2.568, .27, .274, .311)
            p.box(GOLD, .961*s, y+.127, 2.568, .276, .051, .318)
        bay_window(p, 2.026*s)
        lantern(p, .978*s)
    p.box(BAY, 0, 1.637, 2.838, 1.199, .092, .106)
    p.box(GOLD, 0, 1.419, 2.804, .472, .122, .071, bevel=.026)
    p.box(WOOD, 0, 1.417, 2.845, .356, .036, .014)
    p.coin(WOOD, .526, 1.255, 2.821, .118, .08)
    p.oval(GOLD, .526, 1.255, 2.888, .092, .092, .088, n=8, rings=5)
    p.box(0x90563B, 0, .148, 2.863, 2.036, .297, .693, bevel=.056)
    p.box(0xF3BF82, 0, .277, 2.873, 2.119, .071, .688, bevel=.024)
    p.box(0xD29256, 0, .078, 3.31, 2.215, .159, .359, bevel=.046)
    # Keep 0, 3.27, 2.941 clear for the localized enamel lettering.
    p.box(BAY, 0, 3.27, 2.751, 4.226, .717, .278, bevel=.069)
    p.box(GOLD, 0, 3.27, 2.787, 4.097, .639, .268, bevel=.04)


def rear(p):
    p.wall(pi)
    for x in (-2.038, 0, 2.038):
        side_window(p, x, 2.465, pi)
    for s in SIDES:
        p.box(WOOD, 1.312*s, 4.37, 2.575, .139, 1.759, .142)
        beam(p, OAK, (s*1.34, 3.553), (s*2.33, 4.394), 2.567, .132, .147)
    p.box(OAK, 0, 5.664, 2.571, .152, 1.472, .141)
    p.part('Honey')
    p.wall(pi)
    button(p, HONEY, 0, 4.657, 2.669, .682, .079, 24)
    p.part('Workshop')
    p.wall(pi)
    p.ring(BAY, 0, 4.657, 2.717, .702, .107, 24)
    p.ring(GOLD, 0, 4.657, 2.791, .658, .027, 24, sides=4)
    for j in range(4):
        p.box(WOOD, 0, 4.657, 2.73, .062, 1.328, .069, j*pi/4)
    p.coin(COPPER, 0, 4.657, 2.788, .165, .074, 10)
    p.wall()


def shell(p):
    p.box(WOOD, 0, .151, 0, 6.51, .304, 5.14, bevel=.045)
    p.box(0xCF9164, 0, .334, 0, 6.48, .169, 5.116, bevel=.036)
    p.box(PLASTER, 0, 1.94, 0, 6.3, 3.08, 4.93)
    p.box(WOOD, 0, 3.405, 0, 6.615, .284, 5.221)
    p.box(GOLD, 0, 3.423, 0, 6.631, .067, 5.239)
    for s in SIDES:
        for t in SIDES:
            x, z = 3.106*s, 2.437*t
            p.box(OAK, x, 1.919, z, .26, 3.25, .262, bevel=.036)
            p.box(BAY, x, .676, z, .311, .663, .334)
            p.box(GOLD, x, .96, z, .323, .066, .345)
            p.box(WOOD, x, 3.067, z, .331, .396, .34)
            p.box(COPPER, x, 2.883, z, .354, .079, .36)
    # Lock each clapboard's edge just under the bowed roofline.
    for yaw in (0, pi):
        p.wall(yaw)
        for j in range(10):
            a, b = 3.56*j/10, 3.56*(j+1)/10
            edges = [(-b, height(b)-.082, 2.509), (b, height(b)-.082, 2.509),
                     (a, height(a)-.082, 2.509)]
            if j:
                edges.append((-a, height(a)-.082, 2.509))
            p.face(PARCHMENT if j % 2 else 0xF8C17F, edges)
    for s in SIDES:
        p.wall(s*pi/2)
        p.box(OAK, 0, 1.926, 3.153, .155, 2.954, .192)
        for x in (-1.162, 1.162):
            side_window(p, x, 3.15, s*pi/2)
        p.wall()


def build(p):
    p.part('Workshop')
    shell(p)
    rear(p)
    roof(p)
    clock(p)
    entrance(p)
