"""A step-through bicycle with a leather tool roll and a wicker market basket."""
from math import cos, pi, sin, tau

MINT, JADE, TEAL = 0x5FEABB, 0x1FA48B, 0x0B4959
GOLD, CREAM, INK = 0xFFB53C, 0xFFF0C9, 0x231B36
LEATHER, EDGE, STRAW = 0x743221, 0xD47135, 0xF2A34C
STEEL, SHEEN = 0x72829C, 0xC7E5E7
X, Y, Z, YAW = 2.35, .016, 3.85, .32
AXLE = (-.76, .47, .216)


def build(p):
    p.part('Bicycle')
    for sign in (-1, 1):
        x = .76*sign
        p.ring(INK, x, .47, 0, .408, .061, n=26, sides=6)
        p.ring(CREAM, x, .47, 0, .378, .026, n=26)
        p.ring(JADE, x, .47, 0, .51, .038, 16, pi*.79, pi*.105)
        p.ring(MINT, x, .47, 0, .527, .027, 16, pi*.79, pi*.105)
        for j in range(6 if p.compact else 9):
            a = pi*j / (6 if p.compact else 9)
            dx, dy = .382*cos(a), .382*sin(a)
            p.line(SHEEN, .009, (x-dx,.47-dy,0), (x+dx,.47+dy,0), 4, caps=False)
        for side in (-1, 1):
            p.line(JADE, .037, (x,.47,.078*side), (x-.294*sign,1.055,.032*side))
        p.coin(TEAL, x,.47,0,.098,.21)
        p.coin(GOLD, x,.47,.108,.071,.073)
        if sign < 0:
            p.coin(STEEL, x,.47,.173,.059,.106,6)
            p.coin(GOLD, *AXLE,.04,.033,6)
    # Two sweeping enamel frame rails and a brass chain guard.
    p.tube(MINT,.055,[(-.76,.47,.084),(-.11,.453,.084),(.14,.495,.062),(.277,.619,.036),(.471,1,0)],8)
    p.tube(MINT,.032,[(-.195,.763,.021),(.034,.675,.021),(.186,.676,.021),(.294,.76,.021),(.46,1.06,.021)])
    p.line(JADE,.054,(-.089,.448,.025),(-.323,1.155,0),9)
    p.line(MINT,.061,(.76,.47,.083),(.421,1.183,0),9)
    p.line(GOLD,.065,(.48,1.045,0),(.45,1.106,0))
    p.tube(TEAL,.024,[(.323,1.38,.24),(.585,1.26,.217),(.626,1.06,.131),(.535,.815,.104)])
    p.tube(TEAL,.039,[(.443,1.11,0),(.398,1.285,0),(.498,1.411,0)])
    p.tube(GOLD,.03,[(.238,1.466,-.317),(.408,1.466,-.301),(.513,1.413,-.137),
                     (.513,1.413,.137),(.408,1.466,.301),(.238,1.466,.317)])
    for sign in (-1,1):
        p.line(LEATHER,.05,(.216,1.466,.317*sign),(.393,1.466,.305*sign),8)
    p.oval(GOLD,.401,1.519,.219,.075,.067,.075,n=8,rings=4)
    p.oval(LEATHER,-.31,1.148,0,.238,.086,.178,-.087)
    p.oval(EDGE,-.31,1.193,0,.207,.052,.159,-.087,n=8,rings=4)
    p.ring(TEAL,-.089,.45,.14,.132,.033,n=13)
    p.coin(GOLD,-.089,.45,.14,.057,.106)
    p.line(TEAL,.024,(-.089,.45,.195),(.027,.292,.195))
    p.box(EDGE,.032,.288,.213,.134,.05,.149)
    p.line(LEATHER,.019,(-.76,.534,.121),(-.098,.59,.121),caps=False)
    p.line(LEATHER,.019,(-.76,.391,.121),(-.098,.307,.121),caps=False)
    # Luggage rack, tied pannier and little ruby reflector.
    p.box(TEAL,-.815,1.014,0,.627,.053,.362,bevel=.023)
    p.box(LEATHER,-.82,1.144,0,.494,.268,.332,bevel=.06)
    p.box(EDGE,-.82,1.203,0,.51,.161,.354,bevel=.05)
    for x in (-.97,-.67):
        p.box(LEATHER,x,1.17,0,.055,.291,.384,bevel=.017)
        p.box(GOLD,x,1.141,.198,.068,.058,.012)
    p.oval(0xF82F34,-1.131,1.016,.013,.046,.056,.066,n=7,rings=4)
    # Handwoven basket and ranunculus bouquet.
    p.post(LEATHER,.848,1.188,0,.293,.35,.19,12)
    for i in range(5):
        p.post(EDGE if i%2 else STRAW,.848,1.033+i*.082,0,.203+i*.026,.049,.198+i*.026,12)
    for i in range(10):
        a=i*tau/10
        p.line(STRAW,.012,(.848+.19*cos(a),1.026,.19*sin(a)),(.848+.296*cos(a),1.37,.296*sin(a)),4,caps=False)
    for i,c in enumerate([0xF3284B,0xFFDA4B,CREAM,0xFF6372,0xE92957]):
        x,z=.848+.204*cos(i*tau/5),.201*sin(i*tau/5)
        y=1.435+i%2*.103
        p.oval(0x389956,x,1.389,z,.11,.176,.093,cos(i*3),n=6,rings=3)
        p.oval(c,x,y,z,.095,.112,.099,n=8,rings=4)
        p.oval(GOLD,x,y+.039,z+.081,.045,.05,.037,n=6,rings=3)
    p.line(GOLD,.109,(.918,.909,0),(1.035,.909,0),10)
    p.oval(CREAM,1.049,.909,0,.041,.091,.091,n=8,rings=4)
    # Open spanner points away from the pommel. Origin is the bolt socket.
    p.part('Wrench')
    p.ring(STEEL,0,0,0,.102,.047,n=14,arc=1.51*pi,start=-.255*pi,sides=6)
    p.ring(SHEEN,0,0,.018,.103,.037,n=14,arc=1.51*pi,start=-.255*pi,sides=5)
    p.box(SHEEN,0,.309,0,.103,.451,.078,bevel=.026)
    p.box(TEAL,0,.346,0,.116,.245,.087,bevel=.025)
    for y in (.219,.461):
        p.box(GOLD,0,y,0,.119,.042,.091,bevel=.014)
    p.ring(SHEEN,0,.563,0,.075,.034,n=10)
