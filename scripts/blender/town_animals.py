"""Town animals. Each batch is local to its existing Three.js joint, Y up, +Z forward."""
from math import cos, sin, pi, sqrt, tau
from atelier_mesh import rgb
from mathutils import Vector

SIDES = (-1, 1)
INK, CREAM, PEACH, BRASS = 0x281B2A, 0xFFE6AF, 0xFF9075, 0xFFBF44
GINGER, CINNAMON, MILK, RED = 0xFFAA42, 0xC75826, 0xFFEFD0, 0xF62B27


def spot(p, c, x, y, z, w, h, yaw=0, n=8):
    """Thin painted marks on the face or the tip of a paw."""
    p.face(c, [(x+w*cos(t)*cos(yaw), y+h*sin(t), z-w*cos(t)*sin(yaw))
               for i in range(n) for t in (i*tau/n,)])


def eyes(p, name, x, y, z, w, yaw):
    # Eyelids remain on the face beneath the separate pair of open eyes.
    for s in SIDES:
        p.tube(INK, .17*w, [(s*(x+i*w*.81), y+w*(.14-.35*i*i),
                              z+w*(.13-i*sin(yaw)*.78)) for i in (-1,-.5,0,.5,1)], 4)
    p.part('A_'+name)
    for s in SIDES:
        p.oval(INK, s*x, y, z, w, w*1.245, w*.603, n=12, rings=7, yaw=s*yaw)
        spot(p, 0xFFFFFF, s*x-.26*w, y+.366*w, z+w*(.593+.064*s), .324*w, .33*w, s*yaw)
        spot(p, 0xFFD080, s*x+.26*w, y-.35*w, z+w*(.595-.064*s), .148*w, .151*w, s*yaw, 6)


def tabby_stripe(p, offset, radius, start, end, roll=0):
    # The same ellipsoid as the head, with tapered marks over the crown.
    steps = 6 if roll else 12
    def point(i, side):
        t = i/steps
        a = start+(end-start)*t
        x = offset+side*radius*sin(t*pi)**.48
        r = sqrt(1-x*x)
        y = r*cos(a)
        return (.414*(x*cos(roll)-y*sin(roll)), .319*(y*cos(roll)+x*sin(roll)), .336*r*sin(a))
    for i in range(steps):
        a, b = point(i, -1), point(i, 1)
        c, d = point(i+1, -1), point(i+1, 1)
        if i:
            p.face(CINNAMON, (a, c, b))
        if i+1 < steps:
            p.face(CINNAMON, (b, c, d))


def cat(p):
    p.part('A_CatBody')
    p.oval(GINGER, 0, .32, -.065, .263, .31, .294, n=14, rings=8)
    p.oval(MILK, 0, .335, .105, .211, .245, .152, n=12)
    for s in SIDES:
        p.oval(GINGER, .209*s, .187, -.109, .148, .184, .196, n=10)
        p.oval(MILK, .255*s, .063, .043, .111, .063, .121, n=9, rings=5)
        for i in range(2):
            p.oval(CINNAMON, s*(.342-.006*i), .209+.047*i, -.133, .016, .019,
                   .107-.021*i, n=7, rings=3, pitch=-.227*s)
    # Rolled wool collar, a folded bow, tucked tails and a brass jingle bell.
    p.oval(0xB71726, 0, .543, .014, .326, .093, .31, .1, n=16, rings=5)
    p.oval(RED, 0, .572, .019, .34, .097, .321, -.095, n=16, rings=5)
    p.oval(0xBC1725, .29, .387, -.112, .08, .26, .069, .634, n=8, rings=5)
    p.oval(RED, .344, .417, .094, .078, .207, .055, .596, n=9)
    for i in range(2):
        p.oval(0xFFCB7D, .404+.016*i, .334-.027*i, .093, .069, .009, .052, .596, n=8, rings=4)
    p.oval(0xFF4939, .286, .529, .144, .103, .091, .119, n=10)
    p.ring(0xAB4521, 0, .509, .314, .039, .012, 9, sides=4)
    p.oval(BRASS, 0, .45, .301, .073, .072, .07, n=11)
    p.oval(0xE5891D, 0, .447, .301, .076, .012, .073, n=9, rings=4)
    spot(p, 0x7C3820, 0, .435, .376, .014, .014)
    spot(p, 0xFFF2B5, -.025, .477, .369, .013, .011)
    p.part('A_CatPaws')
    for s in SIDES:
        p.oval(GINGER, .115*s, .302, .143, .094, .222, .106, -s*.066)
        p.oval(MILK, .107*s, .109, .177, .089, .108, .101, n=9, rings=5)
        p.oval(MILK, .107*s, .067, .221, .098, .067, .104)
        for i in (-1, 0, 1):
            p.oval(MILK, .107*s+i*.046, .043, .294-.014*abs(i), .039, .043, .051,
                   n=7, rings=4)
    p.part('A_CatEars')
    for s in SIDES:
        p.loft(GINGER, [(s*x, y, 0, w, h) for x,y,w,h in
                        [(.244,-.056,.155,.112), (.273,.079,.139,.092),
                         (.322,.235,.061,.047), (.338,.274,.019,.018)]], 10)
        p.loft(0xFF897A, [(s*x, y, z, w, h) for x,y,z,w,h in
                           [(.259,.032,.081,.092,.041), (.294,.108,.077,.081,.034),
                            (.335,.225,.043,.014,.012)]], 8)
    p.part('A_CatFace')
    p.oval(GINGER, 0, 0, 0, .409, .313, .33, n=24, rings=14)
    p.oval(MILK, 0, -.125, .206, .257, .166, .132, n=16, rings=7)
    tabby_stripe(p, 0, .111, -1.44, 1.268)
    for s in SIDES:
        tabby_stripe(p, .246*s, .081, -1.19, 1.094)
        tabby_stripe(p, 0, .072, -.73, .74, -s*pi/2)
        tabby_stripe(p, -.21*s, .058, -.7, .617, -s*pi/2)
        p.oval(MILK, s*.064, -.084, .304, .091, .072, .052, n=11)
        p.oval(PEACH, s*.235, -.071, .262, .059, .028, .02, n=8, rings=4, yaw=s*.55)
        for j in SIDES:
            p.tube(0x75382A, .006, [(s*.298,-.107+j*.027,.218), (s*.406,-.108+j*.042,.193),
                                     (s*.493,-.109+j*.065,.151)], 4)
            spot(p, 0xB36740, s*(.093+.014*j), -.075+.014*j, .356-.006*j, .006, .006, s*.38, 5)
        p.tube(INK, .008, [(0,-.087,.355), (s*.032,-.111,.355),
                            (s*.065,-.104,.354), (s*.077,-.094,.353)], 4)
    p.oval(0xA23B3E, 0, -.065, .35, .038, .027, .02, n=9, rings=5)
    spot(p, 0xFFB6A4, -.009, -.058, .37, .009, .006)
    eyes(p, 'CatEyes', .161, .012, .311, .064, .337)
    p.part('A_CatYawn')
    p.oval(0x561E2D, 0, 0, 0, .083, .093, .019)
    p.oval(0xFF8493, 0, -.044, .012, .055, .031, .011)
    p.part('A_CatTail')
    curve = [(0,0,0), (.143,-.036,.004), (.244,-.05,.016), (.343,-.043,.052),
             (.437,-.021,.101), (.506,.046,.133), (.544,.143,.149), (.551,.229,.146),
             (.522,.312,.145), (.473,.351,.161), (.403,.362,.178)]
    # Paint the actual rings of fur. A second cylinder cuts through the bend.
    start = len(p.colors)
    p.tube(GINGER, .079, curve, 11)
    n = p._n(11)
    for i in (2, 3, 6, 7, 9, 10):
        p.colors[start+i*n:start+(i+1)*n] = [rgb(MILK if i >= 9 else CINNAMON)]*n
    p.oval(MILK, .439, .356, .171, .112, .083, .084, -.13, n=10, rings=5)


# Cream, cinnamon and slate, in the order of CHOW_COATS.
COATS = [
    (0xFFE4AF, 0xDB995B, 0xFFF6DD, 0xBD683E, 0xCE3444),
    (0xEE9146, 0xAA4D24, 0xFFD195, 0x84422A, 0x1C9290),
    (0x514961, 0x302C42, 0xB3A1A1, 0x2B2336, 0xFFAC28),
]


def chow(p, index):
    fur, ruff, bib, ears, bow = COATS[index]
    prefix = 'A_Dog'+str(index)
    p.part(prefix+'Body')
    p.oval(ruff, 0, .52, -.063, .504, .39, .66, n=9, rings=5)
    p.oval(fur, 0, .61, -.09, .52, .432, .648, n=11, rings=6)
    for s in SIDES:
        p.oval(fur, .319*s, .46, -.314, .214, .26, .274, n=9, rings=5)
        p.oval(ruff, .335*s, .54, .278, .222, .25, .215, -.27*s, n=8, rings=5)
    for side in SIDES:
        # The walk cycle lifts diagonal paws as one rigid pair.
        p.part(prefix+('PawL' if side == 1 else 'PawR'))
        for s in SIDES:
            x, z = s*.28, side*s*.4
            p.oval(fur, x, -.158, z, .154, .205, .159, n=8, rings=4)
            p.oval(bib, x, -.307, z+.035, .172, .112, .205, n=9, rings=4)
            for toe in SIDES:
                p.oval(bib, x+.072*toe, -.337, z+.177, .081, .073, .079, n=6, rings=3)
    p.part(prefix+'Tail')
    # A returning hook, held just clear of the spine as the plume wags.
    curve = [(0,0,-.061), (-.036,.151,-.126), (.021,.294,-.086),
             (.119,.353,.034), (.226,.312,.164), (.265,.224,.218)]
    p.tube(fur, .142, curve, 11)
    p.oval(ruff, -.025, .134, -.109, .139, .203, .161, n=8, rings=5)
    p.oval(bib, .252, .212, .222, .145, .142, .171, -.287, n=9, rings=5)
    p.oval(bib, .329, .253, .237, .101, .076, .115, .481, n=7, rings=3)
    p.part(prefix+'Head')
    p.oval(ruff, 0, -.04, -.067, .572, .533, .416, n=14, rings=7)
    # Small waves in the mane keep a soft scalloped silhouette in profile.
    for j in range(12):
        t = tau*j/12
        p.oval(bib if sin(t)<-.4 else fur, .453*cos(t), .418*sin(t)-.041,
               .054+.064*cos(3*t), .175, .169, .218, t, n=7, rings=4)
    p.oval(fur, 0, .038, .096, .472, .443, .372, n=18, rings=9)
    for s in SIDES:
        p.loft(ears, [(s*x,y,.031,w,w*.87) for x,y,w in
                      [(.278,.283,.146), (.307,.434,.139), (.352,.575,.074), (.362,.607,.021)]], 9)
        p.oval(0xFF9B8B, s*.334, .453, .126, .073, .101, .044, -.285*s, n=8, rings=4)
        p.oval(fur, .307*s, -.112, .26, .199, .167, .136, -.113*s, n=10, rings=5)
        p.oval(bib, .087*s, -.113, .413, .146, .127, .108, n=12)
        p.oval(bib, .188*s, .179, .415, .075, .036, .035, -.14*s, n=8, rings=4)
        p.oval(bow, .128*s, -.399, .309, .142, .093, .076, .235*s, n=10, rings=5)
        p.oval(bow, .097*s, -.481, .289, .067, .114, .048, s*.579, n=7, rings=4)
    p.oval(BRASS, 0, -.412, .36, .077, .083, .046, n=8, rings=5)
    spot(p, 0xFFEEAD, -.019, -.391, .406, .026, .022)


def chow_face(p):
    p.part('A_DogFace')
    for s in SIDES:
        p.oval(PEACH, .291*s, -.074, .393, .062, .027, .02, n=7, rings=4, yaw=.5*s)
        p.tube(INK, .012, [(0,-.096,.529), (.03*s,-.151,.528),
                           (.082*s,-.17,.519), (.142*s,-.147,.511)], 4)
        for i in SIDES:
            spot(p, 0x9A623D, (.125+.018*i)*s, -.109-.011*i, .521-.004*i, .008, .008, s*.281, 5)
    p.oval(INK, 0, -.068, .507, .095, .065, .055, n=10)
    spot(p, 0xAE746A, -.022, -.047, .562, .032, .014)
    p.oval(0x6E528A, 0, -.203, .476, .073, .099, .042, n=9, rings=5)
    p.oval(0xB593CD, 0, -.23, .492, .062, .063, .033, n=9, rings=5)
    spot(p, 0x765384, 0, -.211, .527, .006, .031)
    eyes(p, 'DogEyes', .192, .037, .438, .065, .39)


def squirrel(p, name, fur, dark):
    prefix = 'A_'+name
    p.part(prefix+'Body')
    p.oval(fur, 0, .362, -.004, .302, .375, .282, n=12)
    p.oval(CREAM, 0, .328, .171, .227, .303, .163, n=11, rings=7)
    for s in SIDES:
        p.oval(fur, s*.226, .19, -.029, .151, .21, .218, n=9, rings=5)
        p.oval(dark, s*.222, .072, .088, .12, .085, .224, n=8, rings=4)
    p.part(prefix+'Face')
    p.oval(fur, 0, .083, .013, .385, .344, .325, n=16, rings=8)
    p.oval(CREAM, 0, -.055, .211, .304, .165, .168, n=11, rings=5)
    for s in SIDES:
        p.oval(dark, s*.237, .349, .023, .119, .168, .087, -s*.294, n=8, rings=4)
        p.oval(PEACH, s*.237, .358, .091, .072, .103, .043, -s*.294, n=7, rings=4)
        p.oval(CREAM, s*.237, -.027, .191, .136, .14, .131, n=8, rings=5)
        p.oval(PEACH, s*.243, -.019, .314, .066, .032, .021, n=6, rings=3)
        p.oval(CREAM, s*.148, .33, .161, .048, .068, .156, .163*s, pitch=-.56, n=7, rings=4)
        p.oval(dark, s*.154, .214, .279, .06, .017, .022, s*.17, yaw=s*.368, n=7, rings=3)
        p.tube(0x743819, .011, [(0,-.044,.383), (s*.049,-.067,.381), (s*.081,-.055,.376)], 4)
        spot(p, 0xFFF5D9, s*.022, -.083, .381, .018, .02, n=5)
    p.oval(INK, 0, -.001, .382, .061, .041, .036, n=8, rings=4)
    spot(p, 0xC48A66, -.014, .012, .419, .014, .008)
    eyes(p, name+'Eyes', .154, .106, .309, .06, .349)
    p.part(prefix+'Paws')
    for s in SIDES:
        p.oval(fur, .184*s, -.021, .163, .083, .094, .17, .24*s, pitch=.119, n=7, rings=4)
        p.oval(CREAM, .126*s, -.022, .299, .073, .071, .085, n=7, rings=4)
    p.oval(0xF3AC49, 0, -.001, .306, .104, .125, .103, n=9, rings=5)
    p.oval(0x743819, 0, .071, .306, .12, .064, .119, n=9, rings=5)
    p.post(0x582514, -.01, .146, .306, .018, .086, n=5)
    p.oval(0x75A241, .056, .144, .306, .073, .035, .042, .31, n=7, rings=3)
    p.part(prefix+'Tail')
    # A single uninterrupted plush curl. The two ribbons run along the
    # outside of the curve even where the tip rolls back towards the ears.
    curl = [(.029,-.166,.106), (.104,-.308,.145), (.193,-.425,.171),
            (.34,-.531,.207), (.505,-.572,.229), (.64,-.539,.216),
            (.743,-.463,.193), (.779,-.369,.148), (.753,-.288,.104), (.715,-.261,.044)]
    p._path(fur, [Vector((0,y,z)) for y,z,r in curl], 12 if not p.compact else 10,
            [r for y,z,r in curl], caps=True)
    for s in SIDES:
        p.tube(CREAM, .064, [(s*r*.895, y, z) for y,z,r in curl[1:-1]], 7)
        p.tube(dark, .036, [(s*(r*.895+.048), y, z) for y,z,r in curl[1:-1]], 6)
    p.oval(fur, 0, .735, -.274, .113, .105, .089, n=7, rings=4)


def songbird(p, name, coat, bib, flight):
    prefix = 'A_'+name
    p.part(prefix+'Body')
    p.oval(coat, 0, .264, -.027, .205, .199, .248, n=10)
    p.oval(bib, 0, .239, .086, .167, .166, .18, n=9, rings=5)
    p.oval(coat, 0, .448, .11, .211, .194, .202, n=12)
    p.line(BRASS, .073, (0,.425,.293), (0,.41,.457), 6, .009)
    for s in SIDES:
        p.oval(flight, s*.049, .265, -.304, .081, .049, .223, pitch=.327, yaw=-s*.142, n=7, rings=3)
        p.oval(0xD48232, s*.064, .075, .06, .035, .066, .082, n=6, rings=3)
        p.oval(coat, s*.024, .624, .076, .034, .076+.019*s, .042, .39, pitch=-.69, n=6, rings=3)
        spot(p, PEACH, s*.135, .438, .273, .034, .016, s*.59)
        # Curved closed lids made from a narrow folded strip.
        for j in (-1, 0):
            def lid(i, h):
                return (s*.119+i*.033, .49-i*i*.011+h, .282-s*i*.019)
            p.face(INK, [lid(j,0), lid(j+1,0), lid(j+1,.009), lid(j,.009)])
    p.part(prefix+'Eyes')
    for s in SIDES:
        p.oval(INK, s*.119, .489, .277, .036, .041, .024, yaw=s*.59, n=8, rings=4)
        spot(p, 0xFFFFFF, s*.119-.007, .502, .302+.005*s, .011, .012, s*.59, 6)
    p.part(prefix+'Wing')
    # The runtime mirrors this wing at the other shoulder.
    p.oval(flight, .171, 0, -.109, .191, .06, .109, yaw=.346, n=8, rings=4)
    p.oval(bib, .214, .039, -.12, .065, .027, .104, yaw=.346, n=6, rings=3)
    if not p.compact:
        for j in range(2):
            p.oval(coat, .269, .017, -.191-.048*j, .11, .03, .035, yaw=.4, n=7, rings=3)


def build(p):
    cat(p)
    for i in range(len(COATS)):
        chow(p, i)
    chow_face(p)
    squirrel(p, 'Red', 0xC35D22, 0x662911)
    squirrel(p, 'Maple', 0xEB882C, 0x923914)
    songbird(p, 'Sky', 0x3AA6B9, CREAM, 0x185477)
    songbird(p, 'Gold', 0xFFC334, 0xFFEBAF, 0xB1672C)
