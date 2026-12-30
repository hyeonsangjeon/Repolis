"""Landmark carvings in local town units. +Z faces the visitor, +Y points up."""
from math import cos, sin, pi, tau

INK, WALNUT, OAK = 0x282139, 0x58302C, 0xA35533
COPPER, GOLD, SUN = 0xCB723B, 0xFFBD4E, 0xFFE68F
PAGE, IVORY, EDGE = 0xFFEFCC, 0xFFF8E5, 0xDEA55D
NIGHT, PINE, SEA, MINT = 0x152D48, 0x104D51, 0x157D79, 0x6DDEB8
WINE, RED, SKY = 0x8C283E, 0xEA4340, 0x88E3F9
SIDES = (-1, 1)


def star(p, x, y, z, radius, color=SUN, rays=4):
    points = [(x-r*sin(i*pi/rays), y+r*cos(i*pi/rays), z)
              for i in range(2*rays) for r in [radius*(.38 if i%2 else 1)]]
    for i, v in enumerate(points):
        p.face(color, [points[i-1], v, (x,y,z+.32*radius)])
        p.face(GOLD, [v, points[i-1], (x,y,z-.32*radius)])


def book(p):
    """Raised, leather-bound folio on the Library ridge, with a ribbon on the fore-edge."""
    p.part('L_Folio')
    p.post(PINE, 0, -.065, 0, 1.102, .58, 1.61, 8 if p.compact else 14)
    p.post(GOLD, 0, .26, 0, 1.24, .208, 1.32, 8 if p.compact else 14)
    p.line(WINE, .351, (0,.13,.52), (0,3.95,-.386), 9)
    # Each leaf rolls out from the spine. Cut faces along all four edges
    # keep the book solid from the rear and from overhead.
    steps = 4 if p.compact else 8
    for s in SIDES:
        def page(u, v, depth=0):
            curl = sin(pi*u)
            return (s*5.23*u, .25+3.63*v+1.166*u+.482*curl,
                    .567-.913*v+.638*curl+depth)
        def quad(color, a, b, c, d):
            pts = [a,b,c,d]
            if s < 0:
                pts.reverse()
            p.face(color, pts)
        for j in range(steps):
            a, b = j/steps, (j+1)/steps
            quad(PAGE, page(a,0), page(b,0), page(b,1), page(a,1))
            quad(PINE, page(a,1,-.67), page(b,1,-.67), page(b,0,-.67), page(a,0,-.67))
            for v in (0, 1):
                layers = [(0,-.67,EDGE)] if p.compact else [
                    (0,-.32,IVORY),(-.32,-.405,EDGE),(-.405,-.51,PAGE),(-.51,-.67,PINE)]
                for near,far,col in layers:
                    x, y = (a,b) if v else (b,a)
                    quad(col, page(x,v,near), page(y,v,near), page(y,v,far), page(x,v,far))
            if j==steps-1:
                quad(EDGE, page(b,0), page(b,0,-.67), page(b,1,-.67), page(b,1))
            for line in range(0,5,2 if p.compact else 1):
                low = .18+.136*line
                left = max(a, .133)
                right = min(b, .579 if line==4 else .815 if line==0 else .903)
                if right>left:
                    quad(WINE if line==4 else OAK, page(left,low,.053), page(right,low,.053),
                         page(right,low+.034,.053), page(left,low+.034,.053))
        for v in (0, 1):
            p.tube(GOLD, .114, [page(i/steps,v,-.609) for i in range(steps+1)], 5)
        p.line(GOLD, .117, page(1,0,-.61), page(1,1,-.61), 5)
        p.tube(GOLD, .184, [(s*x,y,.12+.427*y) for x,y in [
            (.45,.066),(1.334,.226),(2.046,.661),(2.498,1.127),(2.936,1.301)]],6)
        if not p.compact:
            p.tube(PINE, .105, [(s*x,y,.21+.427*y) for x,y in [
                (.61,-.067),(1.626,.139),(2.337,.681),(2.842,1.093),(3.299,1.133)]],5)
        # The raised pages carry an eight-point gold seal.
        star(p, *page(.802,.77,.092), .391, GOLD)
        if not p.compact:
            p.oval(WINE, s*.404, .433, .743, .217, .685, .132, -s*.334, n=8, rings=4)
    p.box(RED, 0, 1.889, .188, .342, 4.28, .197, pitch=-.242)
    p.coin(GOLD, 0, .656, .759, .484, .238, 14)
    p.coin(WINE, 0, .656, .898, .372, .094, 14)
    star(p, 0, .656, .987, .32)
    p.post(COPPER, 0, 4.423, -.481, .113, 1.308, .178, 7)
    star(p, 0, 5.039, -.46, .832)


def library(p):
    book(p)
    p.part('L_Arcade')
    # Repeated between the existing columns, leaving the pendants clear.
    p.ring(PINE, 0, 0, 0, 1.919, .167, 12, arc=pi, sides=5)
    p.ring(GOLD, 0, 0, .136, 1.866, .066, 12, arc=pi, sides=4)
    p.box(COPPER, 0, 1.838, .099, .47, .639, .358, pi/4)
    star(p, 0, 1.867, .332, .261)
    p.part('L_Lintel')
    # This tooling is behind the localized sign. It remains visible if the
    # nameplate budget hides the letters while approaching from the square.
    p.box(PINE, 0, 17.035, 28.226, 14.534, 3.235, .238)
    p.ring(COPPER, 0, 17.035, 28.376, 1.193, .126, 14)
    star(p, 0, 17.035, 28.357, .958)
    for s in SIDES:
        for j in ([1] if p.compact else range(3)):
            p.box(GOLD if j==1 else SEA, 4.311*s, 16.515+j*.52, 28.384, 4.369-j%2, .106, .103)
    # A sunburst medallion nested in the old fanlight.
    p.coin(PINE, 0, 19.955, 28.232, 1.289, .448, 16)
    p.ring(GOLD, 0, 19.955, 28.429, 1.237, .136, 18)
    star(p, 0, 19.955, 28.6, 1.137, SUN, 8)
    p.coin(COPPER, 0, 19.955, 28.912, .296, .158, 10)


def feather(p):
    """A swept kingfisher quill. Notches and folds sit on the same curved shaft."""
    def point(t, u=0):
        bend = sin(pi*t)
        return (.133+2.042*t-.388*bend-.696*u, 4.477+2.84*t+.245*bend+.72*u,
                2.033-1.484*t+.14*bend-abs(u)*.234)
    p.tube(GOLD, .059, [point(i/9) for i in range(10)], 7)
    rows = 5 if p.compact else 11
    for s in SIDES:
        for j in range(rows):
            t = .174+.826*j/rows
            high = .174+.826*(j+1)/rows
            reach = .131*(1-t)
            low = t+reach
            end = high+.131*(1-high)
            w = sin(pi*(j+.55)/rows)**.684*(.413 if s>0 else .331)
            a, b = point(t), point(high)
            c, d = point(end, s*w), point(low+.013, s*w*.947)
            col = (0x2EAFAC,0x1B888D,0x38B4A5)[j%3] if s>0 else (0x205374,0x21758A)[j%2]
            if s<0:
                a,b,c,d = b,a,d,c
            p.face(col, [a,b,c])
            p.face(col, [a,c,d])
            p.face(PINE, [a,d,c])
            p.face(PINE, [a,c,b])
            if not p.compact and j%3==1:
                p.line(SUN, .018, a, d, 4)


def studio(p):
    p.part('L_Palette')
    # Kiln-fired enamel title crest above the live board.
    p.box(PINE, 0, 4.487, 1.717, 1.4, .74, .583, bevel=0 if p.compact else .089)
    if not p.compact:
        p.coin(WALNUT, 0, 4.631, 1.956, .882, .297, 16)
    p.coin(GOLD, 0, 4.631, 2.126, .848, .093, 18)
    p.coin(PINE, 0, 4.631, 2.192, .765, .072, 18)
    p.oval(PAGE, -.051, 4.63, 2.281, .573, .415, .082, .412, n=19, rings=7)
    p.oval(PINE, .071, 4.482, 2.351, .137, .106, .042, .294, n=11, rings=5)
    for i,col in enumerate([RED, 0xF6A512, SEA, 0x3882D9, 0x914693]):
        a = i*.775-.593
        x,y = -.059-.392*cos(a), 4.656+.272*sin(a)
        p.oval(col, x,y,2.347,.086,.094,.063,a,n=8,rings=5)
        if not p.compact:
            p.oval(IVORY, x-.024,y+.025,2.404,.022,.022,.013,n=5,rings=3)
    p.line(OAK,.053,(-.165,4.058,2.44),(.505,4.942,2.432),8,.077)
    p.line(GOLD,.086,(.423,4.836,2.437),(.574,5.044,2.432),8,.103)
    p.oval(RED,.637,5.146,2.432,.098,.194,.088,-.604,n=9,rings=5)
    feather(p)
    # A curve of coloured glazes ends in a gold star at the ridge.
    stream = [(-2.427,4.171,2.016),(-2.075,4.47,1.763),(-1.609,4.683,1.53),
              (-1.063,4.829,1.31),(-.848,5.132,.972),(-.931,5.46,.741),
              (-.738,5.781,.41),(-.412,5.965,.197),(0,6.021,.035)]
    p.tube(SEA,.105,stream,7)
    if not p.compact:
        p.tube(GOLD,.041,[(x,y+.058,z+.096) for x,y,z in stream],5)
    for j,c in [(1,RED),(3,SUN),(5,SKY),(7,RED)]:
        x,y,z=stream[j]
        star(p,x,y+.081,z+.128,.163,c)
    star(p,0,6.136,.173,.374)
    if p.compact:
        return
    p.part('L_Tassel')
    p.post(PINE, 0, 0, 0, .131, .361, .24, 8)
    p.post(GOLD, 0, -.201, 0, .239, .08, .17, 8)
    p.post(WINE, 0, -.35, 0, .08, .309, .131, 8)
    p.post(RED, 0, -.516, 0, .108, .253, .173, 8)
    p.post(GOLD, 0, -.459, 0, .139, .042, .15, 8)
    star(p, 0, -.178, .209, .133)


def clock(p):
    """The Chronopolis tower is also a small brass orrery."""
    p.part('L_Orrery')
    p.loft(PINE,[(0,-.184,0,1.209,1.209),(0,.078,0,.894,.894),
                 (0,.495,0,.542,.542),(0,.703,0,.61,.61)],16)
    p.post(GOLD,0,.284,0,.799,.142,.873,16)
    p.post(COPPER,0,.721,0,.717,.187,.717,16)
    y=3.026
    p.ring(GOLD,0,y,0,2.374,.122,26 if p.compact else 32)
    if not p.compact:
        p.ring(COPPER,0,y,0,2.095,.066,28,pitch=1.133,yaw=-.378)
    p.ring(SEA,0,y,0,2.208,.09,24 if p.compact else 32,pitch=-.879,yaw=1.151)
    p.line(GOLD,.075,(-1.181,y-2.284,0),(1.181,y+2.284,0))
    # Solar disk suspended on the axis, with a faceted glint on each ray.
    star(p,0,y,0,1.133,GOLD,12)
    if not p.compact:
        p.oval(COPPER,0,y,0,.745,.745,.646,n=14,rings=8)
    p.oval(GOLD,0,y,.193,.691,.689,.593,n=12,rings=6)
    star(p,0,y,.749,.494)
    for a,c,r in [(2.173,SKY,.273),(.339,RED,.296),(4.664,MINT,.348),(5.862,SUN,.219)]:
        p.oval(c,sin(a)*2.373,y+cos(a)*2.373,0,r,r,r,n=9,rings=5)
    star(p,1.201,y+2.357,0,.485)
    p.part('L_DomeRib')
    # Quarter ellipse, repeated on the dome centered behind the tower.
    p.tube(GOLD,.063,[(0,2.312*sin(a),3.803*cos(a)) for i in range(9)
                      for a in [-.282+1.734*i/8]],5)
    p.part('L_Dial')
    if not p.compact:
        p.ring(GOLD,0,0,0,2.766,.095,36)
        p.ring(COPPER,0,0,.238,2.527,.051,36)
    for i in range(12):
        a=tau*(i+.5)/12
        x,y=sin(a),cos(a)
        if not p.compact:
            p.box(GOLD,2.622*x,2.622*y,.191,.163,.163,.157,pi/4-a)
        p.face(0x35727B,[(1.16*x,1.16*y,.542),(.608*sin(a-.161),.608*cos(a-.161),.542),
                         (.332*x,.332*y,.542),(.608*sin(a+.161),.608*cos(a+.161),.542)])
    if p.compact:
        return
    p.part('L_WingCrest')
    p.box(WALNUT,0,0,0,1.823,.437,.643,bevel=.059)
    p.post(COPPER,0,.176,0,.472,.303,.611,10)
    p.coin(PINE,0,.688,0,.756,.354,18)
    p.ring(GOLD,0,.688,.147,.703,.082,18)
    for s in SIDES:
        p.line(SEA,.106,(.645*s,.569,0),(1.899*s,-.198,0),6,.197)
        p.line(GOLD,.087,(.663*s,.726,0),(1.903*s,-.033,0),6,.102)
        p.box(PAGE,.223*s,.692,.205,.443,.578,.081,s*.11)
    p.box(RED,0,.642,.253,.084,.656,.063)
    star(p,0,1.528,0,.214)


def bead(p, color, x,y,z,r):
    p.oval(color,x,y,z,r,r,r*.72,n=7,rings=4)


def council(p, role, skin, hair):
    """Original role silhouettes. Bodies, outfits and tools remain live scene joints."""
    p.part('L_'+role)
    doc,chair = role=='Olddoc', role=='Kronos'
    p.oval(skin, 0,0,0,.656,.644,.604,n=18,rings=11)
    p.oval(hair, 0,.035,-.173,.691,.675,.567,n=10 if p.compact else 13,rings=7)
    for s in SIDES:
        p.oval(skin, .633*s,-.032,0,.108,.156,.103,n=7,rings=4)
        p.oval(hair, .572*s,.144,.158,.111,.288,.171,.148*s,n=7,rings=4)
        p.oval(0xFE8D72, .354*s,-.117,.49,.116,.061,.061,yaw=.362*s,n=8,rings=4)
        if not chair:
            p.oval(INK, .223*s,.036,.568,.08,.113,.055,yaw=.272*s,n=10,rings=6)
            bead(p, IVORY, .223*s-.019,.078,.617+.004*s,.031)
            if not p.compact:
                bead(p,SUN,.223*s+.023,.016,.621-.005*s,.012)
            if not p.compact or doc:
                p.oval(hair if not doc else OAK,.223*s,.231,.535,.101,.027,.032,
                       s*(.15 if doc else -.13),n=7,rings=4,yaw=s*.196)
    p.oval(0xF28D69,0,-.093,.589,.053,.037,.038,n=8,rings=4)
    p.tube(WALNUT,.018,[(j*.055,-.211+j*j*.012,.583-.005*j*j)
                        for j in range(-2,3)],5)
    if doc:
        p.oval(hair,0,.421,-.122,.699,.389,.639,n=13,rings=7)
        p.oval(0xFFF7E6,-.146,.509,.292,.553,.213,.28,.21,n=12,rings=6)
        p.oval(hair,.425,.373,.253,.248,.178,.251,-.583,n=10,rings=5)
        for s in SIDES:
            p.ring(INK,.232*s,.047,.645,.196,.024,18,sides=5)
            p.line(INK,.023,(s*.416,.072,.646),(s*.648,.064,.082),5)
            bead(p,GOLD,.431*s,.068,.645,.035)
            p.oval(0xE9DAC0,s*.092,-.145,.618,.112,.048,.046,-s*.209,n=8,rings=5)
        p.box(INK,0,.047,.647,.098,.04,.043)
    elif role=='Livewire':
        p.oval(hair,0,.398,-.076,.718,.392,.717,n=13,rings=7)
        for i in range(-2,3):
            p.oval(hair if i%2 else 0x502E2A,i*.208,.437+.048*sin(i*2),
                   .481-.031*i*i,.155,.218,.176,-.526,n=8,rings=5)
        p.ring(INK,0,.057,-.037,.766,.078,16,arc=pi,sides=6)
        for s in SIDES:
            p.line(INK,.238,(s*.599,.025,-.008),(s*.81,.025,-.008),10)
            p.line(SEA,.198,(s*.795,.025,-.008),(s*.866,.025,-.008),10)
            p.line(MINT,.101,(s*.855,.025,-.008),(s*.897,.025,-.008),8)
            p.oval(0xA9E346 if s>0 else 0x6DC34E,s*.131,.862,.154,.192,.077,.097,
                   .507*s,n=9,rings=4)
    elif role=='Hearsay':
        p.oval(0x3467A5,0,.447,-.079,.717,.443,.691,n=15,rings=7)
        p.post(0x6097CF,0,.347,-.036,.735,.21,.718,16)
        for j in range(16 if p.compact else 20):
            a=j*tau/(16 if p.compact else 20)
            if p.compact:
                p.face(0x99C5EE,[(r*sin(a+t),y,r*cos(a+t)-.036) for t,y,r in
                                 [(-.04,.272,.734),(.04,.272,.734),(.04,.423,.749),(-.04,.423,.749)]])
            else:
                p.line(0x99C5EE,.026,(.72*sin(a),.272,.72*cos(a)-.036),
                       (.735*sin(a),.423,.735*cos(a)-.036),4)
        bead(p,IVORY,.043,.901,-.139,.175)
        p.coin(PINE,.253,.347,.665,.118,.09,10)
        star(p,.253,.347,.708,.094)
        for s in SIDES:
            p.oval(hair,.584*s,-.243,-.112,.158,.231,.275,n=8,rings=5)
            if not p.compact:
                p.oval(hair,.552*s,-.369,-.221,.167,.213,.226,n=8,rings=5)
    else:
        p.box(INK,0,.051,.57,.887,.249,.153,bevel=.053)
        for s in SIDES:
            p.box(SKY,.219*s,.044,.659,.105,.048,.034)
            p.line(COPPER,.038,(s*.414,.097,.593),(s*.621,.073,.071),5)
        p.oval(GOLD,0,.411,-.039,.769,.439,.759,n=16,rings=8)
        if not p.compact:
            p.oval(COPPER,0,.279,.471,.721,.078,.478,n=13,rings=5)
        p.oval(GOLD,0,.308,.471,.716,.071,.469,n=13,rings=5)
        p.coin(NIGHT,0,.547,.689,.181,.099,14)
        p.ring(SUN,0,.547,.746,.164,.021,14,sides=4)
        for s in SIDES:
            p.box(PAGE,0,.547,.751,.031,.254,.035,s*.635)
            p.box(GOLD,0,.547+s*.102,.755,.185,.025,.039)


def build(p):
    library(p)
    studio(p)
    clock(p)
    council(p,'Olddoc',0xFFCF99,0xD6CBB6)
    council(p,'Livewire',0xF9B87F,0x332529)
    council(p,'Hearsay',0xFFCA93,0x653023)
    council(p,'Kronos',0xE5A267,0x503D33)
