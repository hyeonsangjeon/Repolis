"""Petite Venise. Hinged floral spans, a pair of gilded rails and quay furniture."""
from math import pi, tau, cos, sin

AO = .064
INK, JADE, TEAL, AQUA = 0x173546, 0x146365, 0x208887, 0x77CEBF
GOLD, BUTTER, CREAM, COPPER = 0xFFB542, 0xFFDE84, 0xFFF0D3, 0xC57932
WALNUT, OAK, PINE = 0x653B31, 0xAC5935, 0x275944
LEAF, ROSE, RED, PETAL = 0x73A94C, 0xFF8C96, 0xD7314C, 0xFFBAC7
SIDES = (-1, 1)


def medallion(p, c, x, y, z, r, points=10):
    p.face(c, [(x+r*cos(tau*i/points), y+r*sin(tau*i/points), z) for i in range(points)])


def star(p, x, y, z, r, c=BUTTER):
    ring = [(x+r*k*cos(i*pi/4), y+r*k*sin(i*pi/4), z)
            for i in range(8) for k in [.33 if i%2 else 1]]
    for a, b in zip(ring, ring[1:]+ring[:1]):
        p.face(c, [a, b, (x, y, z+.34*r)])


def compass(p, y, z, r):
    """Marquetry set flush into a horizontal deck."""
    n = 16 if p.compact else 24
    for i in range(n):
        def point(j, k, h):
            return (r*k*cos(tau*j/n), y+h, z-r*k*sin(tau*j/n))
        p.face(GOLD, [point(i,1,0), point(i+1,1,0),
                      point(i+1,.89,0), point(i,.89,0)])
        p.face(TEAL if i%2 else JADE, [(0,y,z), point(i,.89,0), point(i+1,.89,0)])
    for i in range(8):
        a = i*pi/4
        k = .54 if i%2 else .861
        for s in SIDES:
            b = a+s*pi/8
            pts = [(0,y+.006,z), (r*k*cos(a),y+.006,z-r*k*sin(a)),
                   (.22*r*cos(b),y+.006,z-.22*r*sin(b))]
            p.face(CREAM if s < 0 else GOLD, pts if s > 0 else pts[::-1])


def gunwale(p):
    # The same starboard rail turns 180 degrees for port. The local origin
    # is the old trim centre (.68, .30, 0), with .13 left below the lamp.
    p.part('V_Gunwale', (0, 0, 0))
    # Each station gives the outside half-breadth and the sprung sheer.
    stations = [(0, .852, .051), (1.21, .852, .064), (1.51, .829, .08),
                (1.765, .696, .09), (1.942, .532, .106),
                (2.068, .312, .119), (2.153, 0, .121)]
    profile = [(-.156, -.239), (-.136, -.009), (-.141, .008),
               (-.033, .008), (.021, -.022), (.021, -.071),
               (.054, -.093), (.054, -.141), (.037, -.163), (.013, -.261)]
    colors = [WALNUT, OAK, CREAM, GOLD, JADE, TEAL, INK, GOLD, OAK]
    rows = []
    for z, r, h in [(z*-1,r,h) for z,r,h in stations[:0:-1]]+stations:
        f = min(1, r/.525)
        rows.append([(r+dx*f-.68, h+dy, z) for dx, dy in profile])
    for a, b in zip(rows, rows[1:]):
        for i, col in enumerate(colors):
            poly = list(dict.fromkeys([a[i], b[i], b[i+1], a[i+1]]))
            p.face(col, poly)
    for s in SIDES:
        # Fitted end seats support the bow lamp and close the sheer.
        end = [(-.68,.014,1.507*s), (-.023,.014,1.507*s),
               (-.135,.014,1.773*s), (-.357,.014,1.955*s), (-.68,.014,2.049*s)]
        p.face(OAK, end[::-1] if s>0 else end)
        p.box(COPPER, -.36, -.018, 1.513*s, .634, .059, .046)
        p.box(GOLD, -.378, .02, 1.791*s, .116, .009, .116, yaw=pi/4)
        x = .082
        p.box(COPPER, x, .064, s*.892, .119, .033, .116, yaw=pi/4)
        p.post(BUTTER, x, .089, s*.892, .041, .027, n=7)
        if not p.compact:
            p.post(WALNUT, .068, .069, 1.308*s, .039, .059, n=8)
            p.box(GOLD, .068, .098, 1.308*s, .072, .032, .231, bevel=.01)
    # Thin battens leave the original dark cockpit and centre bench visible.
    for i in range(3):
        x = -.582+.196*i
        p.box(0x884934 if i==1 else 0xA26037, x, .088, 0, .188, .013, 2.347)
    p.box(GOLD, -.102, .096, 0, .022, .008, 2.314)
    for s in SIDES:
        p.box(GOLD, -.386, .096, s*1.145, .587, .008, .025)
        if not p.compact:
            for i in range(3):
                p.post(BUTTER, -.241+.073*i, .098, s*1.031, .021, .01, n=7)
    p.wall(pi/2)
    for i in range(-2,3):
        if i%2:
            medallion(p, GOLD, i*.44, -.055, .23, .035, 7)
        else:
            star(p, i*.44, -.055, .23, .074)
    p.wall()


def bridge(p):
    # The origin is the lifting hinge. The span lies entirely on its own
    # side of the centre seam so the mirrored leaves can open independently.
    p.part('V_Parquet', (0, 0, 0))
    compass(p, .117, -1.576, .436)
    for s in SIDES:
        x = s*.827
        p.box(JADE, x, .112, -1.575, .188, .019, 3.14)
        for u in SIDES:
            p.box(GOLD, x+u*.086, .125, -1.575, .024, .014, 3.14)
        for i in range(5):
            z = -.314-.63*i
            p.box(CREAM if i%2 else GOLD, x, .126, z, .083, .012, .083, yaw=pi/4)
            if not p.compact:
                p.post(WALNUT, s*.633, .112, z, .024, .012, n=6)
        p.box(INK, s*1.07, .315, -1.574, .123, .54, .109)
        p.post(GOLD, s*1.07, .625, -1.574, .106, .092, n=6)
        p.loft(BUTTER, [(s*1.07,y,-1.574,r,r) for y,r in
                        [(.658,.023),(.756,.101),(.902,.009)]], n=6)
        # Golden half-rosettes along the handrail's inside edge.
        for z in (-.789, -2.362):
            p.box(JADE, s*.967, .487, z, .079, .231, 1.271)
            p.box(GOLD, s*.922, .583, z, .021, .048, 1.274)
            p.box(GOLD, s*.922, .39, z, .021, .044, 1.274)
            for j in range(-1,2):
                p.box(CREAM, s*.923, .488, z+.389*j, .024, .086, .086, pitch=pi/4)

    p.part('V_Newel', (0, 0, 0))
    # Cast iron, warm brass and a fretted shade. The glowing glass itself
    # is the game's original overbright material inside this cage.
    p.box(INK, 0, .859, 0, .394, .201, .379, bevel=.035)
    p.box(GOLD, 0, .988, 0, .331, .09, .33)
    p.post(JADE, 0, 1.296, 0, .113, .573, .157, n=8)
    p.post(COPPER, 0, 1.497, 0, .144, .096, .132, n=8)
    p.post(GOLD, 0, 1.578, 0, .211, .094, .147, n=8)
    p.post(INK, 0, 1.692, 0, .261, .137, .169, n=8)
    p.post(GOLD, 0, 1.757, 0, .258, .051, n=8)
    for j in range(6):
        a = j*tau/6
        p.box(INK, .233*cos(a), 2.039, .233*sin(a), .046, .557, .046, yaw=-a)
    p.post(INK, 0, 2.323, 0, .343, .086, .323, n=8)
    p.post(GOLD, 0, 2.372, 0, .346, .043, n=8)
    p.loft(JADE, [(0,y,0,r,r) for y,r in [(2.394,.347),(2.517,.198),
            (2.659,.115),(2.706,.111)]], n=8)
    p.loft(GOLD, [(0,y,0,r,r) for y,r in [(2.681,.052),(2.82,.121),(2.989,.009)]], n=6)
    if not p.compact:
        for j in range(4):
            p.wall(j*pi/2)
            star(p, 0, 1.348, .138, .093)
        p.wall()
        p.post(GOLD, 0, 1.108, 0, .164, .065, n=8)


def birds(p):
    for young in [False, True]:
        p.part('V_Duckling' if young else 'V_Mallard', (0, 0, 0))
        down = 0xFFCC48 if young else CREAM
        feather = 0xFFE280 if young else 0x4A7787
        head = 0xFFD754 if young else 0x168068
        p.oval(down, 0, .164, -.042, .323, .236, .437, n=12, rings=7)
        p.oval(0xFFAC34 if young else OAK, 0, .22, .143, .292, .211, .265, n=9, rings=5)
        p.oval(CREAM, 0, .349, .159, .192, .09, .193, n=9, rings=4)
        p.oval(head, 0, .523, .184, .271, .266, .267, n=13, rings=7)
        p.oval(0xFF8028, 0, .455, .443, .155, .061, .137, n=8, rings=5)
        p.oval(0xE46720, 0, .419, .437, .129, .047, .108, n=8, rings=4)
        p.oval(head if not young else down, 0, .214, -.391, .123, .116, .207,
               n=8, rings=4, pitch=.491)
        for s in SIDES:
            p.oval(feather, s*.264, .186, -.071, .109, .145, .296, n=9, rings=5, pitch=.199)
            p.oval(0x2E1A25, s*.15, .543, .388, .046, .062, .05, n=8, rings=4)
            p.oval(0xFFFFFF, s*.139, .565, .431, .018, .021, .014, n=6, rings=3)
            p.oval(0xFFA272 if young else 0xEC9866, s*.208, .462, .343,
                   .052, .023, .025, n=6, rings=4, yaw=s*.746)
            if not p.compact:
                p.oval(CREAM if young else AQUA, s*.354, .186, -.076, .016, .034, .144,
                       n=6, rings=4, pitch=.189)
        if young:
            for s in SIDES:
                p.oval(0xFFB327, .033*s, .776, .167, .046, .11, .061,
                       roll=-s*.527, pitch=-.312, n=6, rings=4)
        else:
            p.post(INK, 0, .741, .136, .252, .059, n=12)
            p.loft(CREAM, [(0, y, .136, r, r) for y, r in
                   [(.769,.186),(.828,.256),(.895,.219),(.917,.096)]], n=12)
            p.coin(GOLD, 0, .793, .381, .055, .028, 8)


def rosette(p, x, y, z, r, tint):
    # Folded petals against the slope of a window box, not a billboard.
    for i in range(5):
        a = tau*i/5
        def petal(k, b, relief):
            u, v = r*k*cos(a+b), r*k*sin(a+b)
            return (x+u, y+.793*v+.59*relief, z-.59*v+.793*relief)
        l, m, n = petal(.76,-.561,0), petal(1.04,0,.016), petal(.76,.561,0)
        c = petal(.078,0,.034)
        p.face(tint, [l,m,n,c])
        p.face(tint, [n,m,l,petal(.018,0,-.039)])
    medallion(p, BUTTER, x, y+.036, z+.063, r*.341, 7)


def quay(p):
    p.part('V_Blossoms', (0, 0, 0))
    for i, c in enumerate([CREAM, RED, ROSE, GOLD, 0xBF99EF]):
        x = (i-2)*.242
        rosette(p,x,.716+.085*(i%2),.213,.193 if i%2 else .157,c)
        if not p.compact:
            p.oval(PINE, x-.071, .661, .219, .058,.117,.05,.772,n=5,rings=3)
    # A carved overdoor sign. Three different raised inlays fit its painted
    # centre. The shop windows, fabric, silhouettes and snow stay live.
    p.part('V_Sign', (0, 0, 0))
    p.box(WALNUT, 0, 0, -.045, 1.091,.562,.258,bevel=.057)
    p.box(GOLD, 0, 0, .083, 1.042,.516,.052,bevel=.031)
    p.box(JADE, 0, 0, .109, .978,.445,.034,bevel=.017)
    for s in SIDES:
        star(p,.387*s,0,.131,.084)
        p.box(OAK,.56*s,0,-.018,.097,.273,.16)
    p.part('V_Bread', (0, 0, 0))
    p.oval(0xE58431,0,.039,.159,.256,.111,.102,n=9,rings=5)
    for s in SIDES:
        p.oval(GOLD,s*.153,.019,.179,.089,.131,.09,-s*.817,n=7,rings=4)
        p.oval(0xE58431,s*.215,-.063,.181,.049,.107,.059,s*.446,n=7,rings=4)
    p.oval(BUTTER, 0,.057,.195,.087,.121,.089,n=7,rings=4)
    p.part('V_Coffee', (0, 0, 0))
    p.ring(CREAM,.156,.027,.197,.079,.022,10,sides=4)
    p.post(CREAM,-.034,-.021,.214,.151,.154,.097,n=9)
    p.post(BUTTER,-.034,-.108,.214,.212,.044,.167,n=9)
    p.post(WALNUT,-.034,.056,.214,.122,.013,n=9)
    for s in SIDES:
        p.box(CREAM,-.034+s*.052,.14,.217,.024,.089,.036,.213)
    p.part('V_Florist', (0, 0, 0))
    for j in range(6):
        a = j*tau/6
        medallion(p, CREAM if j%2 else PETAL, .12*cos(a), .12*sin(a), .147,.083,8)
    p.coin(GOLD,0,0,.167,.094,.073,8)

    # Three warm loaves on a slatted rack and two strawberry tartlets.
    p.part('V_Bakery', (0, 0, 0))
    p.box(WALNUT,0,.061,0,2.113,.105,.283)
    p.box(GOLD,0,.123,.126,2.108,.05,.05)
    for j in range(-1,2):
        x = j*.297
        p.oval(0xDB8035,x,.34,.033,.136,.347,.116,-.209,n=7,rings=4)
        for i in range(3):
            p.box(BUTTER,x+.023*i,.326+.105*i,.144-.012*i,.142,.031,.012,.411)
    for s in SIDES:
        x = .776*s
        p.post(COPPER,x,.204,.02,.194,.18,.141,n=7)
        p.post(CREAM,x,.318,.02,.149,.097,.206,n=7)
        p.oval(RED,x,.419,.021,.094,.096,.089,n=6,rings=4)


def painter(p):
    p.part('V_Beret', (0, 0, 0))
    p.loft(JADE, [(.04*t, y, 0, r, r*.946) for t,y,r in
                [(0,1.457,.344),(.2,1.517,.421),(1,1.58,.46),
                 (2,1.705,.412),(2.3,1.755,.222),(2.5,1.767,.044)]], n=15)
    p.post(0x164F56, 0, 1.498, 0, .427,.066,.369,n=15)
    p.post(GOLD,.093,1.773,0,.054,.086,.041,n=8)
    p.coin(COPPER,.238,1.589,.39,.097,.077,n=11)
    p.coin(GOLD,.238,1.589,.433,.084,.023,n=11)
    star(p,.238,1.589,.453,.071,CREAM)
    p.tube(WALNUT,.015,[(.212,1.59,.386),(.351,1.841,.243),(.445,1.989,.143)],n=5)
    for j in range(6):
        p.oval(CREAM if j>1 else ROSE, .276+.035*j,1.708+.055*j,.319-.032*j,
               .056,.129,.023,roll=-.69,pitch=-.491,n=6,rings=4)
    p.part('V_Canvas', (0, 0, 0))
    # A miniature of the actual riverfront reflected between the brush marks.
    for i in range(3):
        x = -.3+.258*i
        h = .343 if i==1 else .205
        y = .981+h
        color = (0xFA8D72, BUTTER, CREAM)[i]
        p.box(color,x,.981+h/2,.225,.224,h,.014)
        p.face(color,[(x-.112,y,.229),(x+.112,y,.229),(x,y+.13,.229)])
        for s in SIDES:
            p.box(WALNUT,x+s*.061,y+.061,.239,.204,.025,.012,-s*.836)
            p.box(TEAL,x+s*.052,y-.073,.238,.052,.067,.008)
            p.box(BUTTER,x+s*.052,y-.067,.244,.026,.041,.008)
            p.box(color,x+.041*s,.952,.234,.108,.016,.006)
            if i==1:
                p.box(TEAL,x+s*.052,y-.18,.238,.052,.067,.008)
        p.box(RED,x,.999,.243,.21,.049,.012)
        p.box(color,x-.022,.912,.231,.154,.021,.005)
        p.box(CREAM,x+.021,.851,.231,.131,.014,.006)
    p.box(INK,.263,.901,.249,.239,.048,.019)
    p.face(CREAM,[(.211,.94,.254),(.341,.94,.254),(.218,1.067,.254)])
    p.box(RED,.21,1.006,.256,.013,.197,.012)
    star(p,.388,1.206,.244,.044)


def chocolat(p):
    # The cups sit directly under the two existing wisps of steam.
    p.part('V_Bistro', (0, 0, 0))
    for s in SIDES:
        x = .304*s
        p.post(JADE, x, 1.011, .018, .149,.038,.126,n=10)
        p.post(GOLD, x, 1.035, .018, .132,.018,n=10)
        p.post(CREAM,x,1.105,.018,.106,.142,.073,n=10)
        p.post(WALNUT,x,1.174,.018,.086,.011,n=10)
        p.ring(CREAM,x+.097*s,1.112,.018,.048,.019,10,sides=4)
    p.post(CREAM,.044,1.051,.213,.148,.048,.112,n=10)
    p.post(OAK,.044,1.126,.213,.112,.108,n=9)
    p.post(CREAM,.044,1.198,.213,.103,.061,.119,n=9)
    p.oval(RED,.044,1.263,.213,.067,.082,.065,n=8,rings=4)
    p.post(LEAF,.044,1.33,.213,.046,.019,.059,n=5)


def fishing(p):
    p.part('V_Lamp', (0, 0, 0))
    p.post(WALNUT,0,.449,0,.168,.916,.181,n=9)
    for i in range(4):
        p.post(COPPER if i%2 else GOLD,0,.346+.065*i,0,.204,.068,n=9)
    p.post(GOLD,0,.828,0,.249,.082,n=10)
    p.post(JADE,0,.918,0,.307,.123,.233,n=8)
    p.post(BUTTER,0,1.307,0,.321,.689,.267,n=8)
    for i in range(8):
        a = i*pi/4
        p.line(JADE,.023,(.269*cos(a),.956,.269*sin(a)),
               (.327*cos(a),1.657,.327*sin(a)),n=5)
    p.post(GOLD,0,1.654,0,.42,.063,.388,n=8)
    p.loft(JADE,[(0,y,0,r,r) for y,r in [(1.673,.414),(1.804,.262),
              (1.939,.103),(1.994,.099)]],n=8)
    p.loft(GOLD,[(0,y,0,r,r) for y,r in [(1.977,.064),(2.124,.131),(2.296,.009)]],n=6)
    if not p.compact:
        for i in range(4):
            p.wall(pi/8+i*pi/2)
            star(p,0,1.352,.286,.097,COPPER)
        p.wall()

    p.part('V_Creel', (0, 0, 0))
    # Narrow wicker hoops taper toward a dark open top.
    for i in range(8):
        r = .316+.072*sin(i*.437)
        p.post(0xF6AC53 if i%2 else 0xC56731,0,.072+i*.067,0,r,.068,n=14)
    for i in range(10):
        a = i*tau/10
        p.tube(OAK,.019,[(r*sin(a),y,r*cos(a)) for r,y in
               [(.319,.054),(.382,.246),(.384,.398),(.334,.585)]],n=5)
    p.post(JADE,0,.588,0,.348,.088,.343,n=14)
    p.post(GOLD,0,.636,0,.321,.034,n=14)
    p.post(WALNUT,0,.649,0,.272,.015,n=14)
    p.ring(OAK,0,.614,0,.326,.03,n=14,arc=pi)
    for s in SIDES:
        p.line(GOLD,.063,(s*.324,.592,0),(s*.378,.592,0),n=8)
    p.coin(GOLD,0,.326,.389,.212,.063,n=12)
    p.coin(JADE,0,.326,.421,.181,.025,n=12)
    p.oval(GOLD,-.027,.332,.449,.103,.071,.023,n=8,rings=4)
    p.face(CREAM,[(.039,.336,.461),(.127,.274,.461),(.127,.398,.461)])
    medallion(p,INK,-.071,.351,.477,.014,6)
    # Spare float and line beside the basket. The actual bite cue stays
    # a separate, moving mesh on the game's original line.
    for i in range(2 if p.compact else 3):
        p.ring(CREAM,.467,.041+.056*i,.288,.242,.032,n=14,pitch=pi/2)
    p.oval(RED,.462,.173,.288,.13,.16,.13,n=9,rings=5)
    p.post(CREAM,.462,.159,.288,.133,.056,n=9)
    p.post(GOLD,.462,.338,.288,.029,.082,n=6)

    p.part('V_Cork', (0, 0, 0))
    p.oval(RED,0,.135,0,.181,.248,.181,n=13,rings=8)
    p.post(CREAM,0,.13,0,.188,.104,n=13)
    p.post(GOLD,0,.245,0,.172,.043,n=13)
    p.post(INK,0,.43,0,.03,.246,n=7)
    p.loft(GOLD,[(0,y,0,r,r) for y,r in [(.463,.017),(.56,.109),(.725,.006)]],n=8)

    p.part('V_Rod', (0, 0, 0))
    # Local +Z is the cast. Keep the guide at z=2.32 and the grip at 0.
    p.line(WALNUT,.058,(0,0,-.349),(0,0,.261),n=9,r2=.051)
    p.line(JADE,.047,(0,0,.238),(0,0,2.33),n=9,r2=.013)
    for z in [-.327,-.163,.129,.258,.779,1.256,1.784,2.264]:
        r = .069 if z < .3 else .059-.016*z
        p.coin(GOLD,0,0,z,r,.048,8)
        p.coin(RED,0,0,z+.039,r,.026,8)
    for s in SIDES:
        p.line(GOLD,.144,(.047*s,-.111,.211),(.082*s,-.111,.211),n=11)
        p.line(JADE,.11,(.08*s,-.111,.211),(.096*s,-.111,.211),n=11)
        p.line(CREAM,.041,(.091*s,-.111,.211),(.127*s,-.111,.211),n=8)
    p.line(RED,.086,(-.052,-.111,.211),(.052,-.111,.211),n=9)
    p.ring(GOLD,0,-.039,2.32,.047,.014,10,yaw=pi/2)
    if not p.compact:
        for z in (.78,1.256,1.784):
            p.ring(GOLD,0,-.05,z,.036,.012,9,yaw=pi/2)
        p.line(COPPER,.024,(.12,-.111,.211),(.12,-.229,.268),n=6)
        p.line(INK,.034,(.116,-.229,.268),(.213,-.229,.268),n=7)


def build(p):
    gunwale(p)
    bridge(p)
    birds(p)
    quay(p)
    painter(p)
    chocolat(p)
    fishing(p)
