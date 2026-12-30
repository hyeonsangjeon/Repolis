"""Rémi, the canal mechanic. Positions in town units, facing +Z, Y up."""

from math import cos, pi, sin, sqrt


HAIR, CHESTNUT, CURL = 0x4B2429, 0x713228, 0x914528
SKIN, PEACH, BLUSH = 0xFFCB96, 0xF59065, 0xFF8871
INK, LEATHER, SADDLE, EDGE = 0x221C30, 0x622E26, 0xAC5029, 0xE78A41
BRASS, GOLD, IVORY, CREAM = 0xE68928, 0xFFCA4F, 0xFFE4AA, 0xFFF4D7
NAVY, DENIM, WASH, THREAD = 0x193353, 0x275987, 0x4586A8, 0xFFCC83
BAY, TEAL, MINT = 0x085658, 0x11947D, 0x56DCAC
WINE, RED, POPPY = 0x9E1B35, 0xE42C39, 0xFF5150
H = 1.982
PIVOT = (0, H, 0)


def face(p, mood):
    """The town displays one expression at a time, on the same head pivot."""
    p.part(mood, PIVOT)
    glad, focused, curious = mood == 'Glad', mood == 'Focused', mood == 'Curious'
    for s in (-1, 1):
        x = .201*s
        y = .066 if focused else .134 if curious and s == 1 else .099
        p.oval(CHESTNUT, x, H+y, .472, .075, .022, .024,
               s*(.32 if focused else -.17), n=9, rings=4, yaw=s*.32)
        if mood == 'Blink' or glad:
            p.tube(INK, .018, [(x+t*.069, H-.036+(.053 if glad else -.011)*(1-t*t),
                                .504-t*s*.021) for t in (-1, -.55, 0, .55, 1)], n=6)
        else:
            # Dark cocoa eyes with one large window reflection and a pinprick.
            h = .063 if focused else .106 if curious else .091
            p.oval(INK, x, H-.023, .489, .073, h, .051, n=11, rings=6, yaw=s*.245)
            if not p.compact:
                p.oval(0x9E5832, x-.002, H-.023-h*.655, .524,
                       .034, .013, .009, n=7, rings=3)
            p.oval(0xFFFFFF, x-.019, H-.023+h*.34, .537+s*.004,
                   .024, .024, .011, n=8, rings=4)
            if not p.compact:
                p.oval(IVORY, x+.024, H-.036, .538-s*.005, .01, .01, .008, n=6, rings=3)
    lip = 0x843229
    if glad:
        p.oval(lip, 0, H-.215, .489, .101, .064, .022, n=12, rings=5, pitch=.35)
        p.oval(POPPY, 0, H-.241, .501, .064, .028, .013, n=9, rings=4, pitch=.35)
    elif curious:
        p.oval(lip, .006, H-.21, .49, .042, .051, .019, n=10, rings=5, pitch=.38)
    elif focused:
        p.oval(lip, .03, H-.211, .488, .068, .016, .019, .134, n=9, rings=4)
    else:
        p.tube(lip, .015, [(i*.03, H-.215+i*i*.0045, .492+i*i*.001)
                           for i in range(-3, 4)], n=6)


def cheek(p, s):
    # Paint lies flush against the cheek, following the curve of the face.
    def point(x, y, depth):
        z = .53*sqrt(1-(x/.575)**2-(y/.544)**2)
        return (x, H+y, z+depth)
    cx, cy = .343*s, -.139
    center = point(cx, cy, .009)
    edge = [point(cx+.092*cos(i*pi/6), cy+.049*sin(i*pi/6), .003) for i in range(12)]
    for i, v in enumerate(edge):
        p.face(BLUSH, (center, edge[i-1], v))
    for x, y, r in ((.303, -.132, .013), (.349, -.153, .011), (.379, -.117, .014)):
        p.face(0xB55333, [point(s*x+r*cos(j*pi/3), y+r*sin(j*pi/3), .011) for j in range(6)])


def head(p):
    p.part('Head', PIVOT)
    p.oval(SKIN, 0, H, 0, .575, .544, .53, n=24, rings=16)
    p.oval(PEACH, 0, H-.111, .519, .047, .034, .033, n=10, rings=5)
    if not p.compact:
        p.oval(IVORY, -.009, H-.097, .547, .018, .008, .005, n=6, rings=3)
    # A little extra volume at the temples covers the coarser mobile facets.
    p.oval(HAIR, 0, H+.076, -.132, .629 if p.compact else .611, .523, .539, n=16, rings=9)
    for s in (-1, 1):
        p.oval(SKIN, s*.555, H-.031, .018, .105, .132, .113, n=10)
        p.oval(PEACH, s*.586, H-.035, .103, .052, .079, .035, n=9, rings=5)
        cheek(p, s)

        # Short curled sideburns nest against the ears. Graduated locks at
        # the nape keep the mechanic recognisable when walking away.
        p.oval(CHESTNUT, .511*s, H+.156, .163, .113, .24, .169, -.21*s)
        if not p.compact:
            p.oval(CURL, .539*s, H+.079, .271, .043, .102, .061, -.28*s, n=8, rings=5)
        p.oval(CHESTNUT, .47*s, H-.092, -.294, .148, .243, .162, -.46*s)
        p.oval(CURL, .36*s, H-.111, -.445, .164, .21, .154, -.58*s)
        p.oval(CHESTNUT, .144*s, H-.112, -.54, .2, .226, .145, -.4*s)
    # Three swept bangs under the visor, deliberately off centre.
    for x, y, z, w, roll, color in (
        (.333, .233, .356, .212, -.65, CHESTNUT),
        (-.274, .247, .38, .246, .63, CHESTNUT),
        (.012, .269, .458, .225, .581, CURL),
    ):
        p.oval(color, x, H+y, z, w, .108, .135, roll, n=12)
    if not p.compact:
        p.oval(0xC56A36, -.023, H+.246, .587, .072, .014, .012, .54, n=7, rings=3)


def cap(p):
    # Soft newsboy crown with a pinched lower seam and an off-centre button.
    crown = [(0, H+.251, -.047, .55, .515),
             (0, H+.327, -.048, .645, .564),
             (.012, H+.441, -.054, .688, .596),
             (.024, H+.549, -.067, .67, .584),
             (.036, H+.639, -.074, .599, .521),
             (.049, H+.726, -.077, .438, .39),
             (.056, H+.773, -.079, .205, .184),
             (.056, H+.781, -.08, .054, .056)]
    # Keep crown and strap vertices aligned at both detail levels. Using
    # different segment counts lets the cap corners poke through the leather.
    segments = 20
    p.loft(TEAL, crown[1:-1] if p.compact else crown, n=segments)
    if not p.compact:
        for i in range(6):
            a = (i+.5)*pi/3
            p.tube(0x37BB96, .009, [(x+rx*sin(a), y, z+rz*cos(a))
                                     for x, y, z, rx, rz in crown[3:]], n=4)
    p.oval(BAY, .056, H+.775, -.08, .077, .054, .071, n=10, rings=4)
    p.oval(MINT, .056, H+.8, -.08, .058, .033, .058, n=10, rings=4)
    p.oval(BAY, 0, H+.341, .369, .583, .065, .365, n=18, rings=5)
    if not p.compact:
        p.oval(MINT, 0, H+.359, .373, .582, .054, .363, n=18, rings=5)
    p.oval(TEAL, 0, H+.382, .372, .576, .048, .355, n=18, rings=5)

    # The goggles have a continuous strap, including the back of the cap.
    p.loft(LEATHER, [(.012, H+.426, -.054, .704, .612),
                     (.019, H+.505, -.062, .697, .605),
                     (.024, H+.55, -.067, .686, .6)], n=segments)
    p.box(BRASS, .02, H+.492, -.664, .206, .154, .053, bevel=.019)
    p.box(SADDLE, .027, H+.49, -.689, .13, .083, .018)
    p.box(GOLD, .074, H+.49, -.701, .078, .021, .015)
    p.box(GOLD, 0, H+.562, .589, .164, .068, .076, bevel=.019)
    for s in (-1, 1):
        x, y = .226*s, H+.564
        p.line(SADDLE, .075, (.33*s, y-.019, .481), (.513*s, y-.078, .32), n=7)
        p.oval(BRASS, .498*s, y-.064, .369, .045, .065, .04, n=8, rings=4)
        p.coin(LEATHER, x, y, .517, .216, .236, n=18)
        if not p.compact:
            p.coin(BRASS, x, y, .601, .218, .072, n=18)
        p.ring(GOLD, x, y, .643, .181, .035, n=20, sides=6)
        p.face(0x123857, [(x+.161*cos(i*pi/9), y+.161*sin(i*pi/9), .651) for i in range(18)])
        p.oval(0x117C9C, x, y, .651, .14, .14, .048, n=14, rings=6)
        p.oval(0x37C9C8, x+.018, y-.041, .682, .109, .081, .017, .329, n=10, rings=4)
        p.oval(0xEAFFF9, x-.048, y+.042, .696, .029, .081, .011, -.662, n=9, rings=4)
        p.oval(CREAM, x+.062, y-.029, .701, .022, .022, .008, n=7, rings=3)
        if not p.compact:
            p.ring(IVORY, x, y, .675, .181, .006, n=6, arc=.98, start=1.65, sides=4)


def coat(p):
    p.part('Coat')
    p.loft(CREAM, [(0, .955, 0, .384, .314), (0, 1.167, 0, .411, .308),
                  (0, 1.315, 0, .408, .288), (0, 1.402, 0, .371, .255),
                  (0, 1.497, 0, .245, .19), (0, 1.584, 0, .152, .146)], n=16)
    p.loft(DENIM, [(0, .668, 0, .287, .201), (0, .75, 0, .389, .301),
                   (0, .848, 0, .435, .345), (0, .998, 0, .423, .331),
                   (0, 1.052, 0, .411, .325)], n=16)

    # Broad shoulder tapes cross on the back where the player follows Rémi.
    for s in (-1, 1):
        p.box(DENIM, .235*s, 1.367, .203, .105, .318, .061, -.245*s, -.74, bevel=.016)
        p.box(DENIM, .267*s, 1.437, .006, .105, .087, .263, -.25*s, bevel=.021)
        p.box(DENIM, .229*s, 1.389, -.177, .113, .29, .084, -.57*s, .61, bevel=.018)
        p.line(DENIM, .06, (.197*s, 1.339, -.244), (-.182*s, .986, -.295), n=8)
    p.box(DENIM, 0, 1.182, .245, .526, .358, .144, bevel=.043)
    p.box(WASH, 0, 1.326, .311, .465, .028, .022, bevel=.01)
    for s in (-1, 1):
        if not p.compact:
            p.coin(LEATHER, .203*s, 1.292, .318, .048, .019)
        p.coin(GOLD, .203*s, 1.297, .328, .041, .019)
        p.box(IVORY, .203*s, 1.302, .338, .034, .009, .007, .57)

    # Patch pocket with ivory topstitching and a little maker's tab.
    p.box(NAVY, 0, 1.137, .321, .315, .187, .038, bevel=.018)
    p.box(WASH, 0, 1.149, .33, .306, .168, .039, bevel=.019)
    p.box(0x74B8C7, 0, 1.217, .348, .307, .037, .019, bevel=.008)
    if not p.compact:
        for i in range(-3, 4):
            p.box(THREAD, .038*i, 1.094, .351, .024, .009, .007)
        for s in (-1, 1):
            for i in range(2):
                p.box(THREAD, .131*s, 1.123+i*.043, .351, .009, .026, .007)
    p.box(CREAM, .027, 1.161, .354, .128, .049, .011)
    p.box(RED, .076, 1.161, .36, .023, .049, .008)

    # Wraps and knot tuck under the chin. A striped tail trails behind.
    p.oval(WINE, 0, 1.484, 0, .348, .113, .327, -.07, n=14)
    p.oval(RED, 0, 1.524, 0, .359, .101, .347, .063, n=14)
    p.oval(POPPY, -.271, 1.482, -.135, .116, .097, .114, -.362, n=8, rings=5)
    for dx, ang, length, y in ((-.413, .68, .373, 1.372), (-.408, -.133, .29, 1.513)):
        p.box(RED, dx, y, -.255, length, .122, .064, ang, bevel=.024)
        for f in (.227, .363):
            p.box(IVORY, dx-length*f*cos(ang), y-length*f*sin(ang), -.255,
                  .021, .123, .065, ang)

    p.loft(LEATHER, [(0, .829, 0, .443, .353), (0, .966, 0, .44, .35)], n=18)
    p.loft(SADDLE, [(0, .871, 0, .446, .356), (0, .947, 0, .443, .353)], n=18)
    p.box(GOLD, 0, .9, .354, .177, .133, .051, bevel=.019)
    p.box(LEATHER, 0, .9, .382, .108, .067, .016)
    p.box(BRASS, -.031, .9, .394, .076, .019, .013)
    for s in (-1, 1):
        p.box(EDGE, .209*s, .904, .311, .057, .158, .053, yaw=.43*s, bevel=.011)
        if not p.compact:
            p.coin(GOLD, .209*s, .924, .342, .016, .009, n=7)

    # Rear saddlebag, rolled flap, snap and two tools peeking out of it.
    p.box(LEATHER, -.292, .885, -.264, .37, .364, .251, bevel=.046)
    p.box(SADDLE, -.292, .906, -.297, .372, .324, .212, bevel=.037)
    p.box(EDGE, -.292, .982, -.37, .397, .172, .11, bevel=.032)
    p.box(LEATHER, -.292, .914, -.425, .082, .145, .028, bevel=.012)
    p.oval(GOLD, -.292, .892, -.443, .029, .029, .017, n=8, rings=4)
    p.line(GOLD, .026, (-.374, .991, -.295), (-.501, 1.291, -.313))
    p.oval(RED, -.503, 1.298, -.313, .061, .122, .059, .382, n=8, rings=5)
    p.line(0xADB9CC, .03, (-.301, 1.032, -.302), (-.328, 1.261, -.346))
    p.ring(0xDEECE9, -.332, 1.283, -.352, .058, .022, n=10, sides=4)


def limbs(p, s):
    side = 'R' if s > 0 else 'L'
    x = s*.448
    p.part('Arm'+side, (x, 1.402, 0))
    p.oval(CREAM, x, 1.258, 0, .177, .263, .166, n=10)
    p.post(SKIN, x, .952, 0, .12, .225, .111)
    p.loft(CREAM, [(x, 1.016, 0, .144, .143), (x, 1.042, 0, .171, .171),
                   (x, 1.111, 0, .174, .174), (x, 1.137, 0, .16, .16)])
    p.post(0xEAB773, x, 1.068, 0, .175, .019, .175, n=12)
    p.post(LEATHER, x, .86, 0, .144, .117, .146)
    p.post(EDGE, x, .909, 0, .148, .027, .148)
    p.oval(SADDLE, x, .759, .029, .144, .142, .147, n=10)
    p.oval(EDGE, x-.069*s, .79, .138, .074, .084, .072, .316*s, n=9, rings=5)
    if not p.compact:
        p.oval(GOLD, x+.141*s, .854, .018, .015, .025, .025, n=7, rings=4)
    x = s*.194
    p.part('Boot'+side, (x, .756, 0))
    p.loft(DENIM, [(x, .36, 0, .141, .149), (x, .51, .012, .174, .166),
                   (x, .704, 0, .181, .172), (x, .819, 0, .159, .163)])
    p.post(WASH, x, .413, 0, .18, .103, .171, n=12)
    if not p.compact:
        p.post(0x80BDD1, x, .452, 0, .182, .017, .182, n=12)
    p.post(LEATHER, x, .268, 0, .164, .202, .151, n=12)
    p.post(SADDLE, x, .334, 0, .174, .043, .172, n=12)
    p.loft(INK, [(x, .002, .064, .174, .252), (x, .022, .064, .199, .286),
                 (x, .067, .064, .201, .288), (x, .091, .064, .193, .28)], n=14)
    p.oval(0xC2602D, x, .149, .067, .193, .147, .281, n=12)
    for i in (0, 1):
        p.box(THREAD, x, .282-i*.028, .198+i*.046, .121, .024, .032, pitch=.53)


def build(p):
    head(p)
    cap(p)
    for mood in ('Eyes', 'Blink', 'Glad', 'Focused', 'Curious'):
        face(p, mood)
    coat(p)
    limbs(p, -1)
    limbs(p, 1)
