"""Travelers and townsfolk, in the local Three coordinates of each joint."""

from math import cos, sin, pi, sqrt

# These are the swatches used by the wardrobe in traveler.js.
HAT, COAT, SCARF, TAIL, SKIN = 0xF04B2D, 0x107F81, 0xF94725, 0xC62E26, 0xFFC294
HAIR, CURL, INK, SEA = 0x432531, 0x62312B, 0x22192A, 0x123F51
BARK, LEATHER, HONEY, EDGE = 0x582D2C, 0x8A4026, 0xC56B30, 0xEF9643
BRASS, GOLD, BUTTER, CREAM = 0xD98225, 0xFFBF41, 0xFFE390, 0xFFF3D2
PLUME, TAILS = (.647, .383, .343), (-.46, 1.72, -.13)
SIDES = (-1, 1)


def star(p, x, y, z, r, yaw=0, tint=BUTTER):
    # Four kite-shaped faces meet at a raised enamel point.
    def tip(i):
        a = i*pi/4
        q = r*(.31 if i%2 else 1)
        return x+q*cos(a)*cos(yaw), y+q*sin(a), z-q*cos(a)*sin(yaw)
    for i in range(0, 8, 2):
        p.face(tint, [(x, y, z), tip(i-1), tip(i), tip(i+1)])


def compass(p, x, y, z, r, yaw):
    dx, dz = sin(yaw), cos(yaw)
    p.line(GOLD, r, (x-.05*dx, y, z-.05*dz), (x, y, z), n=16)
    p.line(SEA, r*.814, (x, y, z), (x+.014*dx, y, z+.014*dz), n=16)
    star(p, x+.019*dx, y, z+.019*dz, r*.715, yaw)


def face(p, small=False):
    p.part('P_SmallFace' if small else 'P_Face')
    p.oval(SKIN, 0, 0, 0, .665, .64, .625,
           n=16 if small else 24, rings=10 if small else 15)
    p.oval(0xEB8861, 0, -.108, .611, .047, .036, .033, n=8, rings=4)
    for s in SIDES:
        p.oval(SKIN, .648*s, -.069, .046, .109, .134, .104, n=8, rings=5)
        p.oval(0xE98565, .681*s, -.077, .122, .053, .072, .028, n=7, rings=4)
    expression(p, 'SmallEyes' if small else 'Eyes', small)


def expression(p, name, small=True):
    p.part('P_'+name)
    gentle, curious = name == 'Gentle', name == 'Curious'
    for s in SIDES:
        x = .245*s
        p.oval(INK, x, -.021, .575, .078, .089 if gentle else .115,
               .052, n=10, rings=5, yaw=.31*s)
        p.oval(0xFFFFFF, x-.019, .009, .619+s*.005, .028, .03, .012, n=7, rings=4)
        p.oval(0x67312D, x, .168 if curious and s>0 else .133, .562,
               .079, .022, .025, -.218*s if gentle else -.087*s,
               n=8, rings=4, yaw=.36*s)
        if not small:
            p.oval(0x955236, x, -.092, .612, .038, .019, .009, n=7, rings=3, yaw=.31*s)
            p.oval(CREAM, x+.026, -.034, .624-s*.007, .012, .012, .009, n=6, rings=3)

        # Curved paint rather than protruding cheeks.
        def cheek(t):
            a, b = s*.392+.096*cos(t), -.162+.05*sin(t)
            return a, b, .625*sqrt(1-(a/.665)**2-(b/.64)**2)+.005
        for j in range(12):
            p.face(0xF98976, [(.392*s, -.162, .488), cheek(j*pi/6), cheek((j+1)*pi/6)])
        if not small:
            p.oval(0xFFCC9A, s*.392-.036, -.154, .492+s*.026,
                   .026, .009, .006, n=6, rings=3, yaw=.61*s)
    if curious:
        p.oval(0x833831, 0, -.211, .592, .045, .042, .018, n=9, rings=4, pitch=.293)
    elif gentle:
        p.face(0x833831, [(-.108, -.176, .602), (-.068, -.236, .586), (0, -.264, .578),
                          (.068, -.236, .586), (.108, -.176, .602)])
        p.face(0xFF866C, [(-.056, -.237, .591), (0, -.257, .585),
                          (.056, -.237, .591), (0, -.216, .598)])
    else:
        p.tube(0x833831, .017, [(-.108, -.181, .593), (-.062, -.219, .59),
                               (0, -.234, .586), (.064, -.216, .59), (.108, -.181, .593)], n=5)


def hair(p, base, light, style=0, small=False):
    # Offset the fringe, curl direction and length independently.
    sweep = -1 if style in (1, 3, 5, 8) else 1
    long = style in (2, 5, 8)
    n = 8 if small else 11
    rings = 5 if small else 6
    p.oval(base, 0, .098, -.152, .739, .622, .636, n=12 if small else 16, rings=8)
    for s in SIDES:
        p.oval(base, .585*s, .128, .184, .125, .285, .212, -.22*s, n=n, rings=rings)
        p.oval(base, .514*s, -.114, -.336, .194, .365 if long else .268,
               .193, -.39*s, n=n, rings=rings)
        if not small:
            p.oval(light, .592*s, .083, .321, .067, .183, .112, -.27*s, n=9, rings=5)
    for i in (-1, 0, 1):
        p.oval(light if i == 1 else base, .319*i, -.118, -.607+.092*abs(i),
               .234, (.372 if long else .302)-.027*i, .215, .359*sweep-.326*i,
               n=n, rings=rings)
    for x, y, z, rx, roll, tint in [
            (-.288, .356, .478, .333, .53, base),
            (.344, .322, .444, .264, -.598, base),
            (.024, .35, .535, .266, .623, light)]:
        p.oval(tint, x*sweep, y, z, rx, .139, .156, roll*sweep, n=n, rings=rings)
    if not small:
        p.oval(0x884432, .004, .335, .689, .092, .016, .011, .553, n=8, rings=4)


def beret(p, tint, small=False):
    # Asymmetrical felt with a rolled under-band and a short wool stalk.
    n = 14 if small else 20
    p.loft(BARK, [(0, .279, -.053, .66, .64), (0, .319, -.053, .747, .699),
                  (0, .411, -.053, .725, .672)], n=n)
    crown = [(-.012, .337, -.052, .735, .685), (-.036, .376, -.055, .802, .754),
             (-.052, .458, -.056, .847, .801), (-.067, .566, -.06, .819, .789),
             (-.08, .679, -.062, .689, .65), (-.107, .752, -.063, .469, .422),
             (-.112, .79, -.063, .119, .125)]
    p.loft(tint, crown, n=n)
    p.oval(BARK, -.112, .806, -.063, .078, .056, .072, n=9, rings=5)
    if not small:
        # Seams converge at the top button, aligned to the wool's own rings.
        sides = 14 if p.compact else n
        for i in (-1, 1):
            a = (round(sides*.75)+i*round(sides*.137))*2*pi/sides
            p.tube(0xD53F2C, .011, [(x+rx*cos(a), y, z+rz*sin(a))
                                     for x, y, z, rx, rz in crown[1:]], n=4)
        compass(p, .487, .443, .606, .12, .736)
        p.oval(GOLD, *PLUME, .081, .092, .07, n=8, rings=5)


def feather(p, origin):
    x, y, z = origin
    # Two laminated vanes with contrasting spines, rooted at the brass pin.
    for dx, dy, length, ang, color in (
            (.143, .208, .295, -.576, 0xEDA22D), (.078, .284, .315, -.26, BUTTER)):
        p.oval(color, x+dx, y+dy, z, .078, length, .046, ang, n=9, rings=5, yaw=.31)
        p.line(0xAE5426, .012, (x, y, z+.036), (x+1.71*dx, y+1.68*dy, z+.036),
               n=5, r2=.004)
    p.oval(CREAM, x+.104, y+.416, z+.033, .023, .087, .014, -.255, n=7, rings=4)


def scarf_ends(p, origin):
    x, y, z = origin
    # Two overlapping streamers with woven stripes, anchored behind the knot.
    for a, length, depth, color in ((-.886, .666, -.12, SCARF), (-.487, .514, -.065, TAIL)):
        def ribbon(c, offset, size, w, d):
            p.box(c, x+sin(a)*offset, y-cos(a)*offset, z+depth, w, size, d,
                  a, bevel=.037 if size>.2 else 0)
        ribbon(color, length*.44, length, .214, .106)
        for t in (.701, .819):
            ribbon(CREAM, length*t, .025, .217, .109)


def satchel(p):
    p.part('P_Pack')
    p.box(BARK, 0, 1.275, -.462, .834, .787, .399, bevel=.103)
    p.box(HONEY, 0, 1.242, -.515, .811, .692, .387, bevel=.091)
    p.box(LEATHER, 0, 1.379, -.549, .855, .421, .387, bevel=.089)
    p.box(EDGE, 0, 1.419, -.572, .849, .401, .375, bevel=.083)
    p.box(LEATHER, 0, 1.134, -.715, .136, .324, .065, bevel=.027)
    for s in SIDES:
        p.box(LEATHER, .42*s, 1.182, -.485, .173, .381, .265, bevel=.047)
        p.box(EDGE, .42*s, 1.314, -.49, .192, .145, .294, bevel=.045)
        p.coin(GOLD, .439*s, 1.26, -.638, .034, .026, n=9)
        # Wheat ears stitched beside the enamel compass.
        p.line(BUTTER, .009, (s*.167, 1.271, -.761), (s*.324, 1.444, -.761), n=4)
        for i in range(3):
            x, y = s*(.198+.041*i), 1.306+.047*i
            for dx, dy in ((.078*s, .015), (.008*s, .075)):
                p.face(CREAM, [(x, y, -.764), (x+dx*.5+dy*.237, y+dy*.5-dx*.237, -.764),
                               (x+dx, y+dy, -.764), (x+dx*.5-dy*.237, y+dy*.5+dx*.237, -.764)][::-1])
        if not p.compact:
            for i in range(4):
                p.box(BUTTER, s*(.118+.054*i), .962, -.702, .035, .012, .018)
    compass(p, 0, 1.302, -.781, .164, pi)
    p.coin(GOLD, 0, 1.045, -.75, .029, .021, n=8)
    p.line(0xFFE2AD, .114, (-.508, 1.665, -.517), (.508, 1.665, -.517), n=12)
    for s in SIDES:
        p.line(LEATHER, .125, (.238*s, 1.665, -.517), (.318*s, 1.665, -.517), n=12)
        p.box(GOLD, .278*s, 1.665, -.641, .081, .048, .026, bevel=.01)
        p.line(LEATHER, .076, (.506*s, 1.665, -.517), (.514*s, 1.665, -.517), n=10)
        p.line(BUTTER, .046, (.514*s, 1.665, -.517), (.523*s, 1.665, -.517), n=9)


def coat(p, jacket, scarf, role='hero'):
    hero = role == 'hero'
    n = 16 if hero else 11
    if not hero:
        p.post(SKIN, 0, 1.887, 0, .199, .359, n=9)
    p.loft(jacket, [(0, .813, 0, .435, .332), (0, .866, 0, .493, .401),
                    (0, .962, 0, .5, .406), (0, 1.402, 0, .441, .352),
                    (0, 1.563, 0, .453, .36), (0, 1.729, 0, .335, .268),
                    (0, 1.84, 0, .192, .158)], n=n)
    p.loft(SEA, [(0, .869, 0, .502, .408), (0, .936, 0, .511, .417)], n=n)
    p.box(SEA, 0, 1.243, .371, .084, .602, .045, pitch=-.114)
    for y in (1.028, 1.242, 1.456):
        p.coin(GOLD, 0, y, .555-y*.12, .046, .036, n=9)
    if hero:
        for s in SIDES:
            p.tube(LEATHER, .058, [(.334*s, 1.089, .232), (.326*s, 1.412, .279),
                                   (.341*s, 1.678, .166), (.323*s, 1.732, -.205),
                                   (.319*s, 1.439, -.521)], n=7)
            p.box(GOLD, .319*s, 1.342, .308, .126, .097, .056, bevel=.019)
            p.box(LEATHER, .319*s, 1.342, .338, .072, .046, .016)
            p.box(SEA, .276*s, 1.07, .316, .218, .06, .041, .271*s, yaw=.458*s, bevel=.013)
    elif role == 'driver':
        compass(p, .236, 1.385, .365, .128, .45)
    p.oval(scarf, 0, 1.78, .064, .541, .178, .497, .14, n=n, rings=7)
    p.oval(scarf, 0, 1.728, .077, .545, .138, .508, -.11, n=n, rings=7)
    p.oval(scarf, -.441, 1.68, .216, .178, .151, .169, -.358, n=9, rings=5)
    if hero:
        p.oval(scarf, -.413, 1.727, -.118, .164, .122, .179, n=9, rings=5)
        p.coin(GOLD, -.44, 1.662, .372, .065, .026, n=8)


def limbs(p, small=False):
    n = 9 if small else 12
    p.part('P_TownSleeve' if small else 'P_Sleeve')
    p.loft(COAT, [(0, -.581, 0, .165, .168), (0, -.49, 0, .182, .183),
                  (0, -.134, 0, .186, .185), (0, .016, 0, .143, .143),
                  (0, .077, 0, .062, .062)], n=n)
    p.loft(CREAM, [(0, -.632, 0, .176, .176), (0, -.514, 0, .199, .199)], n=n)
    if not small:
        p.loft(BRASS, [(0, -.571, 0, .193, .193), (0, -.545, 0, .199, .199)], n=n)
    p.oval(SKIN, 0, -.683, .026, .143, .165, .148, n=n, rings=5)
    p.oval(SKIN, 0, -.641, .144, .079, .096, .076, n=7, rings=4)
    p.part('P_TownBoot' if small else 'P_Boot')
    p.loft(0x1A3047, [(0, -.497, 0, .169, .169), (0, -.341, .015, .199, .201),
                      (0, -.164, 0, .213, .213), (0, .119, 0, .205, .199)], n=n)
    p.loft(LEATHER, [(0, -.742, 0, .173, .173), (0, -.44, 0, .207, .207)], n=n)
    p.loft(CREAM, [(0, -.472, 0, .219, .219), (0, -.391, 0, .212, .212)], n=n)
    p.oval(0xAE512B, 0, -.716, .098, .219, .167, .323, n=n, rings=6)
    p.loft(0x392632, [(0, -.897, .098, .198, .302), (0, -.882, .098, .226, .336),
                     (0, -.802, .098, .224, .335)], n=n)
    if not small:
        p.loft(0xE39954, [(0, -.806, .098, .226, .337),
                         (0, -.777, .098, .224, .335)], n=n)
        p.loft(BARK, [(0, -.549, 0, .212, .212), (0, -.482, 0, .216, .216)], n=n)
        p.box(GOLD, 0, -.511, .21, .126, .071, .03, bevel=.014)
        p.box(BARK, 0, -.511, .227, .072, .03, .014)


def traveler(p):
    face(p)
    limbs(p)
    satchel(p)
    for still in (False, True):
        p.part('P_StillHat' if still else 'P_Hat')
        hair(p, HAIR, CURL)
        beret(p, HAT)
        if not still:
            p.part('P_Plume')
        feather(p, PLUME if still else (0, 0, 0))
        p.part('P_StillCoat' if still else 'P_Coat')
        coat(p, COAT, SCARF)
        if not still:
            p.part('P_Tails')
        scarf_ends(p, TAILS if still else (0, 0, 0))


# ID, base, highlights, hair shape. The pinned emblem stays with the resident
# even when the town gives them a different house or a temporary job.
RESIDENTS = (
    ('sol', 0x382942, 0x604154, 0), ('jun', 0x55322A, 0x804534, 1),
    ('nari', 0x844229, 0xAB582F, 2), ('tae', 0x312039, 0x563758, 3),
    ('rin', 0x6D3226, 0x95452F, 4), ('mira', 0x563C43, 0x81514D, 5),
    ('kai', 0x693424, 0x934931, 6), ('noa', 0x37293A, 0x56405C, 7),
    ('auri', 0x372331, 0x5B3541, 8),
)


def glasses(p):
    for s in SIDES:
        p.ring(BARK, s*.248, -.018, .605, .167, .019, n=12, sides=4, yaw=.386*s)
        p.line(BARK, .018, (.394*s, .006, .54), (.611*s, .055, .27), n=5)
    p.tube(BRASS, .019, [(-.102, -.021, .66), (0, .01, .675), (.102, -.021, .66)], n=5)


def straw(p, who):
    p.loft(0xE6A055, [(0, .316, -.063, .884, .94), (0, .356, -.061, .984, 1.046),
                     (0, .392, -.066, .912, .952)], n=18)
    p.loft(0xFFDD8D, [(0, .362, -.06, .991, 1.056), (0, .402, -.063, .939, .983),
                     (0, .444, -.067, .752, .806), (0, .718, -.063, .62, .67),
                     (0, .769, -.061, .472, .503)], n=18)
    p.loft(HAT, [(0, .438, -.067, .766, .822), (0, .587, -.065, .696, .746)], n=18)
    if who == 'nari':
        for i in range(6):
            a = i*pi/3
            p.oval(CREAM, -.351+.099*cos(a), .549+.098*sin(a), .662+.043*cos(a),
                   .083, .059, .034, a, n=7, rings=4, yaw=-.44)
        p.oval(BRASS, -.351, .549, .698, .066, .067, .034, n=8, rings=4)
        p.oval(0x389453, -.506, .465, .565, .151, .06, .033, .415, n=7, rings=4, yaw=-.6)
    elif who == 'mira':
        # A sunset brooch, with a pair of overlapping clouds.
        p.coin(0xFB7846, .191, .567, .716, .13, .041, n=12)
        for i in range(3):
            p.oval(CREAM, .131*i+.019, .497, .756, .123, .068+.034*(i%2), .041,
                   n=8, rings=4)
    else:
        # A miniature gilt ledger with a mint clasp.
        p.box(SEA, -.218, .557, .712, .234, .247, .069, .173, yaw=-.293, bevel=.031)
        p.box(BUTTER, -.294, .546, .731, .029, .241, .036, .173, yaw=-.293)
        p.box(SCARF, -.142, .551, .781, .116, .063, .035, .173, yaw=-.293)
        p.coin(GOLD, -.177, .546, .803, .026, .014, n=8)


def bun(p, who, base, light):
    p.oval(base, 0, .314, -.062, .721, .385, .698, n=12)
    p.oval(HAT, -.382, .588, -.156, .313, .118, .295, .335, n=10, rings=5)
    p.oval(base, -.424, .708, -.175, .263, .238, .256, .335, n=11)
    p.oval(light, -.534, .73, -.013, .114, .139, .079, .488, n=8, rings=5)
    if who == 'rin':
        glasses(p)
        p.line(BRASS, .021, (-.38, .512, .07), (-.793, .861, .108))
        p.oval(CREAM, -.676, .784, .131, .079, .224, .047, .829, n=8, rings=5)
        p.line(BRASS, .011, (-.573, .673, .173), (-.775, .863, .173), n=4)
    elif who == 'tae':
        p.coin(SEA, -.403, .587, .273, .134, .096, n=12)
        p.tube(0x98FFD5, .024, [(-.476, .591, .33), (-.419, .54, .331),
                                (-.336, .654, .33)], n=5)
        p.line(GOLD, .038, (-.63, .479, .103), (-.215, .909, .085))
        p.line(CREAM, .038, (-.215, .909, .085), (-.146, .978, .082), r2=.004)
    else:
        p.tube(HAT, .029, [(-.548, .511, .174), (-.623, .643, .182),
                          (-.762, .724, .2)], n=5)
        star(p, -.759, .745, .244, .153)
        star(p, -.604, .593, .232, .067, tint=CREAM)
        star(p, -.48, .546, .235, .047)


def beret_pin(p, who):
    if who == 'sol':
        # A blue glass experiment flask.
        p.line(SEA, .13, (.171, .403, .723), (.171, .567, .723), n=9, r2=.046)
        p.line(0x5CDEEC, .11, (.171, .416, .752), (.171, .481, .753), n=9, r2=.079)
        p.post(CREAM, .171, .592, .723, .05, .096, n=9)
        p.oval(CREAM, .148, .464, .848, .023, .024, .01, n=6, rings=3)
    elif who == 'jun':
        p.coin(SEA, .185, .495, .724, .124, .062)
        for i in range(4):
            p.box(BRASS, .185, .495, .764, .057, .292, .043, i*pi/4)
        p.coin(GOLD, .185, .495, .784, .112, .016)
        p.coin(BARK, .185, .495, .795, .054, .016, n=6)
    else:
        p.coin(SEA, .192, .496, .72, .137, .056)
        p.box(GOLD, .177, .496, .762, .164, .051, .024)
        p.face(GOLD, [(.207, .409, .777), (.3, .496, .777), (.207, .583, .777)])


def townsfolk(p):
    face(p, small=True)
    expression(p, 'Gentle')
    expression(p, 'Curious')
    limbs(p, small=True)
    p.part('P_TownCoat')
    coat(p, COAT, SCARF, 'town')
    p.part('P_BareHair')
    hair(p, HAIR, CURL, small=True)
    for who, base, light, style in RESIDENTS:
        p.part('P_'+who)
        hair(p, base, light, style, small=True)
        if who in ('nari', 'mira', 'auri'):
            straw(p, who)
        elif who in ('tae', 'rin', 'noa'):
            bun(p, who, base, light)
        else:
            beret(p, HAT, small=True)
            beret_pin(p, who)


def polaris(p):
    p.part('P_Polaris')
    hair(p, 0x42282C, 0x6F3A2B, 1, small=True)
    pine = 0x163A32
    p.loft(pine, [(0, .263, -.05, .686, .681), (0, .301, -.05, .741, .741),
                  (0, .478, -.05, .736, .726)], n=18)
    p.loft(0xFFBC32, [(0, .437, -.05, .771, .77), (0, .502, -.05, .842, .845),
                      (0, .603, -.048, .813, .809), (0, .692, -.047, .708, .704),
                      (0, .744, -.054, .411, .414), (0, .76, -.06, .128, .127)], n=18)
    p.oval(pine, 0, .311, .558, .648, .067, .399, n=16, rings=5)
    p.oval(GOLD, 0, .333, .566, .644, .052, .394, n=16, rings=5)
    p.oval(pine, 0, .349, .56, .633, .049, .387, n=16, rings=5)
    p.loft(BUTTER, [(0, .373, -.05, .754, .754), (0, .407, -.05, .753, .753)], n=18)
    for s in SIDES:
        p.oval(BRASS, .629*s, .385, .361, .057, .061, .061, n=8, rings=4)
    compass(p, 0, .555, .83, .152, 0)
    p.part('P_DriverCoat')
    coat(p, 0x21654D, 0xFFCF66, 'driver')
    for s in SIDES:
        p.box(GOLD, .314*s, 1.617, .149, .145, .044, .209, -.562*s, bevel=.019)


def build(p):
    traveler(p)
    townsfolk(p)
    polaris(p)
