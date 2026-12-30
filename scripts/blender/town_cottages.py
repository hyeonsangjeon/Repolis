"""Starlight Row. Enamel roof badges, carved wood and nine doorstep still lifes."""
from math import cos, sin, pi, tau

AO = .08
GOLD, HONEY, IVORY = 0xFFCA58, 0xE59244, 0xFFF0CB
OAK, WALNUT, INK, GREEN = 0xB76839, 0x693722, 0x253846, 0x236453
RED, ROSE, LEAF, BLUE = 0xCD3D54, 0xFF8C82, 0x80B449, 0x68ADDE
SIDES = (-1, 1)


def cut(p, c, xy, z, thickness=0):
    """Saw out a silhouette in the XY plane, facing the promenade."""
    edges = list(zip(xy, xy[1:] + xy[:1]))
    if sum(x*v-y*u for (x, y), (u, v) in edges) < 0:
        xy = xy[::-1]
    p.face(c, [(x, y, z) for x, y in xy])
    if thickness:
        p.face(c, [(x, y, z-thickness) for x, y in reversed(xy)])
        for (x, y), (u, v) in zip(xy, xy[1:] + xy[:1]):
            p.face(c, [(x, y, z), (x, y, z-thickness),
                       (u, v, z-thickness), (u, v, z)])


def disc(p, c, x, y, z, r, n=10):
    n = p._n(n)
    cut(p, c, [(x+r*cos(i*tau/n), y+r*sin(i*tau/n)) for i in range(n)], z)


def sparkle(p, x, y, z, r, c=IVORY):
    cut(p, c, [(x+cos(i*pi/4)*r*(.35 if i%2 else .81),
                y+sin(i*pi/4)*r*(.35 if i%2 else 1)) for i in range(8)], z)


def crest(p):
    # The copper scrolls straddle the roof peak. All three styles use the
    # same saddle and the same socket for the coloured enamel and inlay.
    p.part('C_Crown', (0, 0, 0))
    p.post(WALNUT, 0, -.2, -.05, .12, .6, .17, n=8)
    p.coin(WALNUT, 0, 0, 0, .457, .195, 20)
    p.coin(GOLD, 0, 0, .104, .422, .044, 20)
    disc(p, HONEY, 0, 0, .127, .382, 20)
    for s in SIDES:
        leaf = [(.26, -.07), (.49, -.048), (.704, .077), (.866, .24),
                (.81, -.027), (.681, -.183), (.542, -.24), (.35, -.237)]
        cut(p, HONEY, [(s*x, y) for x, y in leaf], .03, .095)
        cut(p, GOLD, [(s*x, y) for x, y in leaf], .04)
        cut(p, IVORY, [(s*.392, -.128), (s*.574, -.118), (s*.832, .184),
                      (s*.62, .008)], .044)
        cut(p, GOLD, [(s*.31, -.23), (s*.54, -.238), (s*.69, -.204),
                      (s*.56, -.352), (s*.393, -.369)], .006, .07)
    if not p.compact:
        p.coin(HONEY, 0, 0, -.107, .389, .026, 20)
        p.wall(pi)
        sparkle(p, 0, 0, .121, .278)
        p.wall()
        for i in range(12):
            disc(p, IVORY, .394*cos(i*pi/6), .394*sin(i*pi/6), .132, .02, 5)
    p.part('C_Enamel', (0, 0, 0))
    disc(p, 0xFFFFFF, 0, 0, .13, .358, 20)

    # Small, legible signs, laid out in a common .35-radius medallion.
    p.part('C_rin', (0, 0, 0))
    for s in SIDES:
        cut(p, GOLD, [(0, -.19), (s*.25, -.134), (s*.25, .13), (0, .079)], .14)
        cut(p, IVORY, [(0, -.153), (s*.111, -.092), (s*.216, -.09),
                       (s*.216, .181), (s*.10, .167), (0, .114)], .154)
        for i in range(2):
            p.box(HONEY, s*.118, .074-i*.081, .16, .135, .022, .01, s*.23)
    cut(p, RED, [(.015, .124), (.071, .153), (.071, -.213),
                  (.044, -.173), (.015, -.213)], .17)
    p.part('C_sol', (0, 0, 0))
    for s in SIDES:
        cut(p, BLUE if s < 0 else 0xB7E9FB, [(0, -.262), (s*.209, .053),
             (s*.113, .214), (0, .214)], .14)
        cut(p, IVORY if s < 0 else 0x7C97D8, [(0, -.262), (s*.082, .053),
            (0, .212)], .151)
    p.box(IVORY, 0, .055, .162, .408, .02, .014)
    sparkle(p, -.189, .168, .18, .098, GOLD)
    p.part('C_jun', (0, 0, 0))
    for i in range(4):
        p.box(IVORY, 0, 0, .145, .604, .044, .02, i*pi/4)
    p.ring(GOLD, 0, 0, .17, .208, .035, 16, sides=4)
    p.coin(HONEY, 0, 0, .166, .085, .055, 8)
    disc(p, GOLD, 0, 0, .196, .051, 8)
    p.part('C_nari', (0, 0, 0))
    for i in range(6):
        a = i*pi/3
        disc(p, IVORY if i%2 else 0xFFD9CD, .153*cos(a), .153*sin(a), .153, .114)
    p.coin(HONEY, 0, 0, .17, .129, .046, 12)
    disc(p, GOLD, 0, 0, .195, .095)
    p.part('C_tae', (0, 0, 0))
    for s in SIDES:
        p.box(GOLD, .226*s, 0, .157, .036, .405, .037)
    for i, c in enumerate((ROSE, GOLD, IVORY)):
        y = (i-1)*.135
        p.box(HONEY, 0, y, .15, .47, .026, .022)
        for j in range(3):
            disc(p, c, -.146+j*.10+(.094 if j>=i+1 else 0), y, .179, .051)
    p.part('C_mira', (0, 0, 0))
    disc(p, IVORY, -.035, .015, .141, .229, 16)
    for i, c in enumerate((RED, HONEY, GREEN, BLUE)):
        a = .87+i*.978
        disc(p, c, -.036+.15*cos(a), .015+.15*sin(a), .158, .055)
    p.box(OAK, .13, -.052, .179, .548, .059, .043, 1.033)
    cut(p, RED, [(.189, .1), (.279, .081), (.289, .19), (.263, .217)], .212)
    p.part('C_kai', (0, 0, 0))
    p.ring(GOLD, 0, 0, .156, .229, .023, 16, sides=4)
    for s in SIDES:
        cut(p, IVORY if s < 0 else 0xFF725C,
            [(.109, -.055), (s*.145, s*.275), (-.109, .055)], .18)
    disc(p, GOLD, 0, 0, .19, .044, 8)
    p.part('C_noa', (0, 0, 0))
    moon = [(.045, .261), (-.116, .229), (-.227, .129), (-.262, -.014),
            (-.221, -.144), (-.087, -.245), (.042, -.257), (.184, -.179),
            (.25, -.056), (.122, -.116), (-.019, -.088), (-.102, .033), (-.087, .166)]
    cut(p, GOLD, moon, .151)
    sparkle(p, .137, .105, .159, .136)
    p.part('C_auri', (0, 0, 0))
    p.box(GOLD, 0, 0, .15, .04, .437, .026)
    p.box(IVORY, 0, .102, .15, .46, .042, .03)
    p.box(GOLD, 0, -.192, .15, .219, .049, .03)
    for s in SIDES:
        p.box(GOLD, s*.183, .005, .151, .022, .209, .017)
        cut(p, IVORY, [(s*.081, -.073), (s*.278, -.073), (s*.22, -.14),
                       (s*.133, -.14)], .17)
    sparkle(p, 0, .183, .176, .098, GOLD)
    p.part('C_star', (0, 0, 0))
    sparkle(p, 0, 0, .167, .294, GOLD)
    sparkle(p, 0, 0, .176, .171)


def roof(p):
    # Rolled ridge pieces along the seams of the hip and hex roofs. They
    # follow starlight-row's existing shingle UV profile without covering it.
    for name, x0, x1, height in [('Hip', 2.92, .74, 2.16), ('Hex', 2.43, 0, 2.47)]:
        p.part('C_'+name, (0, 0, 0))
        for s in SIDES:
            for t in SIDES:
                points = [(s*(x1+(x0-x1)*k), height*u+.012, t*2.55*k)
                          for u, k in [(0, 1), (.13, .86), (.45, .57), (.75, .32), (1, 0)]]
                p.tube(0xFFFFFF, .067, points, n=6)
            if name == 'Hex':
                p.tube(0xFFFFFF, .067, [(s*3.19*k, height*u+.012, 0)
                       for u, k in [(0, 1), (.13, .86), (.45, .57), (.75, .32), (1, 0)]], n=6)

    # Fretted bargeboard and curved braces under the tall gables.
    p.part('C_Gable', (0, 0, 0))
    for s in SIDES:
        rail = [(.82, 1.351), (1.052, 1.177), (1.536, .914),
                (1.838, .823), (1.845, .667), (1.507, .79), (1.088, .956), (.82, .967)]
        cut(p, OAK, [(s*x, y) for x, y in rail], .071, .107)
        for x, y in [(.885, .762), (1.75, .231)]:
            p.box(WALNUT, s*x, y, .074, .237, .237, .095, pi/4)
            p.box(GOLD, s*x, y, .129, .147, .147, .027, pi/4)
        # Swept hardwood/brass tips project past the eave.
        shape = [(2.155,.456), (2.85,.086), (3.016,.079), (3.106,.143),
                 (3.141,.286), (3.231,.174), (3.24,.011), (3.099,-.131),
                 (2.871,-.138), (2.522,-.029)]
        cut(p, WALNUT, [(s*x, y) for x, y in shape], .109, .258)
        cut(p, HONEY, [(s*x, y) for x, y in [(2.47, .214), (2.97, -.018),
            (3.102, .001), (3.192, .143), (3.16, -.008), (3.019, -.082), (2.897, -.071)]], .114)
        disc(p, GOLD, s*2.926, -.012, .119, .065, 8)
        if not p.compact:
            p.box(HONEY, s*2.895, -.263, -.027, .046, .269, .048)
            p.loft(GOLD, [(s*2.895, y, -.027, r, r) for y, r in
                    [(-.546, .006), (-.376, .094), (-.282, .014)]], n=6)
    # A terracotta flue with a rolled lip and a clear opening above the snow.
    if not p.compact:
        p.part('C_Flue', (0, 0, 0))
        p.box(OAK, 0, -.14, 0, .646, .116, .642, bevel=.029)
        p.box(HONEY, 0, -.063, 0, .705, .066, .707)
        for s in SIDES:
            x = s*.156
            p.loft(0xCC6744, [(x, y, 0, r, r) for y, r in
                   [(.075,.147), (.264,.105), (.383,.114), (.466,.144)]], n=9)
            p.post(WALNUT, x, .476, 0, .146, .071, n=9)
            p.post(0xE28A51, x, .525, 0, .165, .055, n=9)
            p.post(INK, x, .549, 0, .116, .021, n=9)
            p.post(HONEY, x, .224, 0, .128, .049, n=9)

    p.part('C_Oculus', (0, 0, 0))
    p.ring(HONEY, 0, 0, 0, .507, .046, 20, sides=5)
    for s in SIDES:
        # Gilded knuckle on each end of the round window's axle.
        cut(p, WALNUT, [(s*.435, .141), (s*.702, 0), (s*.435, -.141)], .04, .122)
        disc(p, GOLD, s*.544, 0, .049, .064, 8)
    p.box(GOLD, 0, .53, .031, .193, .193, .086, pi/4)
    if not p.compact:
        p.box(IVORY, 0, .53, .078, .101, .101, .018, pi/4)
        for s in SIDES:
            for t in SIDES:
                disc(p, GOLD, s*.356, t*.356, .051, .041, 8)


def porch(p):
    p.part('C_Door', (0, 0, 0))
    p.ring(OAK, 0, 2.009, .093, .548, .062, n=12, arc=pi, sides=5)
    cut(p, HONEY, [(-.112,2.657), (.112,2.657), (.067,2.47), (-.067,2.47)], .182, .115)
    sparkle(p, 0, 2.571, .185, .072, IVORY)
    for s in SIDES:
        p.box(HONEY, s*.526, 1.934, .068, .212, .105, .223)
        p.box(OAK, s*.526, .425, .081, .19, .339, .205)
        p.box(HONEY, s*.526, .618, .081, .208, .072, .22)
        if not p.compact:
            p.box(OAK, s*.526, 1.866, .051, .171, .092, .203)
            for i in range(2):
                p.box(0xFFE8B9, s*.242, .469+.335*i, .112, .222, .018, .01)
    # Tucked below the lantern, safely to the left of the porch seat.
    p.box(RED, -2.027, 1.145, .081, .518, .399, .211, bevel=.019)
    p.box(WALNUT, -2.027, 1.347, .092, .595, .065, .261, pitch=.192)
    p.box(HONEY, -2.027, 1.315, .216, .595, .044, .066)
    cut(p, IVORY, [(-2.193,1.041), (-1.86,1.041), (-1.86,1.228), (-2.193,1.228)], .193)
    cut(p, HONEY, [(-2.193,1.228), (-1.86,1.228), (-2.027,1.073)], .197)
    cut(p, IVORY, [(-2.193,1.23), (-1.86,1.23), (-2.027,1.112)], .201)
    disc(p, RED, -2.027, 1.119, .206, .039, 8)
    if not p.compact:
        p.box(WALNUT, -2.027, 1.265, .193, .395, .045, .037)
        for i in range(7):
            x = -1.605+.055*i+.046*(i%2)
            y = 1.646-.085*i
            cut(p, GREEN if i%2 else LEAF, [(x, y+.142), (x+.119, y-.026),
                (x+.021, y-.151), (x-.094, y-.053)], .084+i*.008)
        for i in range(3):
            disc(p, ROSE if i%2 else RED, -1.532+.062*i, 1.309-.057*(i%2), .165, .061, 7)

    # Keep the same seat regardless of the deeper hexagonal cottage.
    p.part('C_Apron', (0, 0, 0))
    cut(p, OAK, [(-1.62,.48), (-.877,.48), (-.877,.18), (-1.011,.274),
         (-1.106,.372), (-1.394,.372), (-1.49,.279), (-1.62,.18)], 1.267, .081)
    for s in SIDES:
        disc(p, GOLD, -1.25+s*.297, .378, 1.27, .041, 6)

    p.part('C_Lamp', (0, 0, 0))
    # The box-shaped light belongs to the game's lamp batch.
    p.post(GREEN, 0, .301, 0, .044, .176, .233, n=8)
    p.post(HONEY, 0, .361, 0, .066, .061, n=6)
    p.post(GREEN, 0, -.275, 0, .137, .112, .021, n=6)
    for s in SIDES:
        p.box(INK, s*.104, 0, .103, .033, .363, .036)
    if not p.compact:
        for s in SIDES:
            p.box(INK, s*.104, 0, -.103, .033, .363, .036)
        p.box(HONEY, 0, .094, .116, .231, .026, .036)
        sparkle(p, 0, 0, .139, .084, HONEY)
        p.tube(INK, .024, [(0,.348,0), (0,.487,0), (0,.512,-.214)], n=5)

    # A window hood, corbels and hanging leaf spray fitted around the
    # side panes. Neither the glass nor the shutters are painted over.
    p.part('C_Bay', (0, 0, 0))
    for s in SIDES:
        cut(p, WALNUT, [(s*.819, 1.072), (s*.563, 1.072),
            (s*.563, .965), (s*.698, .854), (s*.819, .825)], .185, .174)
        cut(p, WALNUT, [(s*.723, 2.72), (s*1.089, 2.719), (s*1.229, 2.474),
            (s*1.078, 2.571), (s*.852, 2.644)], .212, .204)
        p.box(HONEY, s*.71, .971, .193, .101, .101, .025, pi/4)
    p.box(OAK, 0, 2.78, .202, 2.162, .112, .347, pitch=.221)
    p.box(HONEY, 0, 2.729, .36, 2.211, .073, .074)
    if not p.compact:
        for s in SIDES:
            for i in range(4):
                x, y = s*(1.057+.087*(i%2)), 2.61-.137*i
                cut(p, GREEN if i%2 else LEAF, [(x, y+.12), (x+.104, y-.026),
                    (x-.011, y-.177), (x-.085, y-.05)], .209+.011*i)
            disc(p, RED, 1.082*s, 2.358, .265, .077, 7)
            p.box(GOLD, .926*s, 1.542, .131, .101, .101, .047, pi/4)


def doorstep(p):
    # Rin's circulating library. Leaning books and foil spine labels.
    p.part('C_Library', (0, 0, 0))
    p.box(WALNUT, .102, .801, -.128, 1.154, 1.307, .167)
    for s in SIDES:
        x = .102+.537*s
        p.box(OAK, x, .854, .028, .088, 1.342, .337)
        p.box(WALNUT, x, .182, .026, .144, .267, .383)
        p.box(HONEY, x, .324, .026, .148, .051, .389)
    p.box(GREEN, .102, 1.491, -.012, 1.314, .112, .553, bevel=.021)
    p.box(HONEY, .102, 1.468, .271, 1.343, .044, .075)
    colors = (RED, GOLD, IVORY, GREEN, ROSE, BLUE, 0x8B4364)
    for row in range(2):
        y = .442+row*.514
        p.box(OAK, .102, y, .051, 1.213, .091, .382)
        p.box(HONEY, .102, y, .254, 1.229, .042, .052)
        for i in range(7):
            x = -.303+.129*i+.062*(i==6)
            h = .274+.058*((i+row)%3)
            roll = -.22 if i==6 else 0
            p.box(colors[(i+row*3)%7], x, y+.046+h*.5, .091, .115, h, .241, roll)
            if not p.compact:
                for offset in (-h/2+.053, h/2-.061):
                    p.box(GOLD, x-sin(roll)*offset, y+.046+h*.5+cos(roll)*offset,
                          .216, .085, .019, .014, roll)
    p.box(WALNUT, .1, .315, .104, 1.06, .18, .181)
    p.box(GOLD, .1, .313, .213, .214, .079, .053)

    p.part('C_Pots', (0, 0, 0))
    for i, (c, h) in enumerate([(IVORY, 1.105), (ROSE, 1.369), (GOLD, 1.016)]):
        x = -.251+i*.407
        p.post(0xC76040, x, .36, 0, .166, .573, .11, n=9)
        p.post(0xED9259, x, .62, 0, .191, .102, .187, n=9)
        p.post(WALNUT, x, .673, 0, .159, .024, n=9)
        p.post(GREEN, x, (.641+h)/2, 0, .021, h-.641, n=5)
        for s in SIDES:
            p.oval(LEAF if s < 0 else GREEN, x+s*.107, h-.203, .037,
                   .079, .159, .051, -s*.792, n=6, rings=3)
        for j in range(5):
            a = j*tau/5
            xx, yy = x+.122*cos(a), h+.122*sin(a)
            if p.compact:
                disc(p, c, xx, yy, .077, .102, 8)
            else:
                p.oval(c, xx, yy, .077, .123, .098, .078, a, n=6, rings=4)
        p.coin(OAK if i==2 else GOLD, x, h, .109, .089, .106, n=8)
        if not p.compact:
            sparkle(p, x, .429, .165, .086, IVORY)
            p.post(HONEY, x, .246, 0, .144, .037, n=9)

    p.part('C_Scope', (0, 0, 0))
    for i in range(3):
        a = i*tau/3-pi/2
        p.line(WALNUT, .041, (.37*cos(a), .056, .209*sin(a)), (0, .995, 0), n=6, r2=.057)
    p.coin(INK, 0, 1.007, 0, .144, .24, n=9)
    p.coin(HONEY, 0, 1.007, .128, .091, .05, n=9)
    def lens(c, start, end, r, rim=None):
        f = lambda t:(.866*t, 1.141+.5*t, 0)
        p.line(c, r, f(start), f(end), n=11, r2=rim)
    lens(HONEY, -.331, .315, .083, .145)
    lens(GOLD, -.206, .185, .115, .144)
    lens(INK, -.484, -.326, .058, .074)
    lens(INK, .303, .437, .174)
    lens(GOLD, .42, .471, .193)
    lens(0x68D9E9, .464, .483, .141)


def tools(p):
    # Arrow boards and the sunset on Mira's easel are legible even on
    # compact screens. The more delicate models use the larger library.
    p.part('C_Wayfinder', (0, 0, 0))
    p.box(WALNUT, 0, .795, 0, .124, 1.496, .129)
    p.post(OAK, 0, .166, 0, .182, .241, .207, n=7)
    p.post(HONEY, 0, 1.393, 0, .109, .074, n=7)
    p.loft(GOLD, [(0, 1.39, 0, .026, .026), (0, 1.516, 0, .122, .122),
                  (0, 1.667, 0, .013, .013)], n=6)
    for s in SIDES:
        y = 1.035+.152*s
        cut(p, GREEN if s>0 else RED, [(-s*.336, y-.119), (s*.277, y-.119),
            (s*.496, y), (s*.277, y+.119), (-s*.336, y+.119)], .145, .096)
        sparkle(p, .004, y, .155, .103)
        for x in (-.213, .218):
            disc(p, GOLD, x, y, .16, .025, 6)
    p.part('C_Easel', (0, 0, 0))
    for s in SIDES:
        p.box(OAK, s*.203, .805, 0, .073, 1.542, .079, s*.208)
    p.line(WALNUT, .048, (0, 1.429, 0), (0, .053, -.354), n=5)
    p.box(WALNUT, 0, 1.144, .087, .873, .731, .111)
    p.box(GOLD, 0, 1.154, .144, .815, .667, .023)
    p.box(0xFF9F76, 0, 1.154, .161, .769, .623, .031)
    disc(p, IVORY, .14, 1.281, .181, .128, 16)
    cut(p, 0x756AB0, [(-.38, .855), (-.38, 1.117), (-.119, 1.327),
          (.074, 1.092), (.248, 1.268), (.38, 1.08), (.38, .855)], .185)
    cut(p, IVORY, [(-.239, 1.229), (-.119, 1.327), (-.021, 1.202),
          (-.088, 1.238), (-.133, 1.19), (-.152, 1.236)], .191)
    cut(p, BLUE, [(-.38, .855), (-.38, 1.021), (.38, 1.021), (.38, .855)], .193)
    for s in SIDES:
        cut(p, GREEN, [(s*.371, .855), (s*.371, 1.108), (s*.068, .855)], .2)
    p.box(OAK, 0, .787, .105, .965, .077, .29)
    if p.compact:
        return

    p.part('C_Specimen', (0, 0, 0))
    p.post(INK, 0, .862, 0, .209, .129, .252, n=10)
    p.post(GOLD, 0, .944, 0, .235, .045, .204, n=10)
    p.loft(BLUE, [(0, .964, 0, .068, .064), (0, 1.275, 0, .244, .195),
                  (0, 1.455, 0, .122, .121)], n=6)
    p.ring(HONEY, 0, 1.213, 0, .312, .021, 16, sides=4, pitch=.948)
    sparkle(p, -.13, 1.313, .21, .115)
    sparkle(p, .249, 1.406, .116, .092, GOLD)

    p.part('C_Toolbox', (0, 0, 0))
    p.box(RED, 0, .934, 0, .712, .266, .356, bevel=.042)
    p.box(INK, 0, 1.063, 0, .741, .057, .38, bevel=.014)
    p.box(GOLD, 0, .995, .188, .099, .122, .036)
    p.tube(WALNUT, .029, [(-.135, 1.088, 0), (-.135, 1.204, 0),
                          (.135, 1.204, 0), (.135, 1.088, 0)], n=5)
    p.ring(GREEN, 0, 1.356, -.31, .259, .052, 16, sides=5)
    for i in range(4):
        p.box(OAK, 0, 1.356, -.307, .739, .043, .054, i*pi/4)
    p.coin(GOLD, 0, 1.356, -.279, .081, .066, 9)

    p.part('C_Scales', (0, 0, 0))
    p.post(INK, 0, .848, 0, .154, .097, .201, n=10)
    p.post(HONEY, 0, 1.156, 0, .034, .61, .054, n=8)
    p.box(GOLD, 0, 1.433, 0, .822, .066, .073)
    p.box(GOLD, 0, 1.539, 0, .126, .126, .116, pi/4)
    for s in SIDES:
        x = s*.312
        p.post(HONEY, x, 1.079, 0, .159, .076, .088, n=10)
        p.post(GOLD, x, 1.121, 0, .169, .042, n=10)
        for t in SIDES:
            p.line(WALNUT, .012, (x, 1.413, 0), (x+t*.14, 1.115, 0), n=4)
    p.part('C_Abacus', (0, 0, 0))
    p.box(WALNUT, 0, 1.138, 0, .899, .697, .123, bevel=.027)
    p.box(INK, 0, 1.132, .061, .779, .549, .024)
    for i, c in enumerate((RED, IVORY, ROSE)):
        y = .972+.171*i
        p.box(GOLD, 0, y, .101, .788, .024, .032)
        for j in range(4):
            x = -.292+.146*j+(.146 if j>i else 0)
            p.oval(c, x, y, .132, .063, .079, .07, n=6, rings=4)


def build(p):
    crest(p)
    roof(p)
    porch(p)
    doorstep(p)
    tools(p)
