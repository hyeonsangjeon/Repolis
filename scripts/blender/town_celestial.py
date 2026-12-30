"""The stargazers' astrolabe and the World Tree's brass seed lanterns."""
from math import sin, cos, pi, tau

AO=.105
SEA, NAVY, INK=0x285471,0x19365C,0x152338
AQUA, LATTE, PAPER=0x57B5B3,0xE9BA80,0xFFF0CF
BRONZE, GOLD, SUN, PEACH=0xA45A2C,0xEEA23A,0xFFE38C,0xFFE8B2
GLASS, MILK, SKY=0x4D6BBD,0xFFFFDF,0x8BF9FB
BARK, TEAL, MINT=0x7F3A24,0x126361,0x66CBA2


def star(p,x,y,z,r,col=SUN,sides=4):
    pts=[]
    for i in range(sides*2):
        s=r*(.41 if i%2 else 1)
        a=i*pi/sides
        pts.append((x-s*sin(a)*(.75 if sides==4 else 1),y+s*cos(a),z))
    for i,q in enumerate(pts):
        p.face(col if i%2 else GOLD,[q,pts[(i+1)%len(pts)],(x,y,z+r*.289)])


def dial(p):
    # One continuous brass instrument with lapis inlays and a crown star.
    z=-3.04
    p.part('O_Dial')
    for s in [-1,1]:
        x=s*4.05
        p.post(NAVY,x,2.651,z,.38,1.518,.499,8)
        p.post(GOLD,x,3.36,z,.492,.184,n=8)
        p.post(BRONZE,x,2.024,z,.491,.216,.591,8)
        p.box(SEA,x,3.071,z,.776,.902,.52)
        star(p,x,2.697,z+.46,.316)
    for c,r,t in [(NAVY,4.12,.34),(GOLD,4.458,.084),(GOLD,3.805,.088)]:
        p.ring(c,0,3.38,z,r,t,32,pi,sides=6)
    p.ring(GOLD,0,3.38,z,3.295,.051,28,pi,sides=4)
    n=24 if p.compact else 48
    for i in range(1,n):
        a=i*pi/n
        x=4.12*cos(a)
        y=3.38+4.12*sin(a)
        if i%(n//6)==0:
            p.coin(GOLD,x,y,z,.277,.8,n=8)
            p.coin(AQUA,x,y,z+.409,.197,.039,n=8)
            star(p,x,y,z+.438,.207)
        else:
            p.box(SUN if i%2==0 else LATTE,x,y,z+.339,.061,.16 if i%2 else .32,.043,roll=a-pi/2)
    for i in range(1,12,2):
        a=i*pi/12
        p.line(GOLD,.035,(cos(a)*3.86,3.38+sin(a)*3.86,z),(cos(a)*3.25,3.38+sin(a)*3.25,z),n=4)
        star(p,cos(a)*3.31,3.38+sin(a)*3.31,z+.062,.264,PAPER)
    p.coin(BRONZE,0,7.625,z,.735,.738,16)
    p.coin(GOLD,0,7.625,z+.376,.657,.069,16)
    p.coin(INK,0,7.625,z+.418,.562,.044,16)
    star(p,0,7.625,z+.444,.786,MILK)
    for s in [-1,1]:
        for i in range(3):
            x=.72+i*.29
            p.face(GOLD,[(s*x,7.675,z+.16),(s*(x+s*.31),7.71,z+.16),(s*(x+.169),8.252-i*.208,z+.16)])
    # A two-colour band and star lapels follow the original stair rise.
    p.post(SEA,0,.81,0,6.889,.183,6.986,48)
    p.post(GOLD,0,.94,0,6.811,.077,6.846,48)
    p.post(NAVY,0,1.69,0,5.58,.335,5.65,48)
    p.post(GOLD,0,1.87,0,5.583,.055,n=48)
    for j in range(4):
        y,z=.4*(j+1),8.5-j*.85
        p.box(NAVY,0,y+.022,z,2.534,.048,1.008)
        p.box(SEA,0,y-.177,z+.516,2.533,.392,.041)
        p.box(GOLD,0,y,z+.542,2.539,.066,.039)
        for s in [-1,1]:
            p.box(GOLD,s*1.179,y+.052,z,.068,.013,.991)
            p.box(GOLD,s*1.179,y-.166,z+.542,.068,.371,.019)
        star(p,0,y-.18,z+.546,.143,MILK)
    for s in [-1,1]:
        x=s*2.423
        p.post(NAVY,x,1.19,6.705,.195,1.527,.278,8)
        for y in [1.17,1.894,2.62]:
            p.post(GOLD,x,y,6.705,.356,.121,n=8)
        p.post(PEACH,x,2.218,6.705,.336,.687,.253,6)
        p.post(TEAL,x,2.856,6.705,.057,.441,.477,8)
        star(p,x,3.123,6.705,.315)
        for i in range(6):
            a=i*tau/6
            p.line(INK,.024,(x+.283*sin(a),1.941,6.705+.283*cos(a)),
                   (x+.334*sin(a),2.583,6.705+.334*cos(a)),n=4,caps=False)


def scope(p):
    p.part('O_Alidade')
    for y,r,h,c in [(.136,.977,.248,NAVY),(.284,.862,.075,GOLD),(.553,.756,.458,SEA),
                    (.84,.781,.128,GOLD),(1.068,.668,.341,NAVY),(1.285,.72,.117,GOLD)]:
        p.post(c,0,y,0,r,h,n=12)
    for i in range(8):
        p.wall(i*tau/8)
        star(p,0,.578,.759,.204)
    p.wall()
    for s in [-1,1]:
        p.box(BRONZE,s*.68,1.475,0,.164,.596,.525,bevel=.063)
        p.line(GOLD,.359,(s*.54,1.46,0),(s*.814,1.46,0),n=12)
        p.line(SEA,.207,(s*.815,1.46,0),(s*.875,1.46,0),n=10)
    p.part('O_Scope')
    for y,r,h,c in [(0,.497,4.54,NAVY),(-2.413,.223,.578,INK),(-2.669,.255,.127,BRONZE),
                    (-2.213,.541,.205,GOLD),(-1.836,.543,.556,SEA),(-1.537,.568,.133,GOLD),
                    (-.24,.541,.297,BRONZE),(-.149,.546,.055,GOLD),(.836,.536,.113,GOLD),
                    (1.686,.576,1.45,SEA),(1.186,.603,.135,GOLD),(2.126,.612,.247,BRONZE),
                    (2.297,.667,.183,GOLD),(2.394,.609,.041,INK)]:
        p.post(c,0,y,0,r,h,n=16)
    for i in range(8):
        p.wall(tau*i/8)
        star(p,0,1.657,.576,.243 if i%2 else .358,MILK)
        if not p.compact:
            p.box(GOLD,0,-.942,.493,.031,.891,.025)
            p.oval(GOLD,0,-1.839,.548,.053,.053,.053,n=5,rings=3)
    p.wall()
    # Piggyback finder and objective highlights.
    for y in (.106,.787):
        p.box(GOLD,0,y,.594,.131,.126,.343)
        p.post(GOLD,0,y,.798,.174,.109,n=8)
    p.post(NAVY,0,.435,.798,.139,.916,n=8)
    p.post(SKY,0,.901,.798,.121,.039,n=8)
    p.post(GLASS,0,2.416,0,.55,.043,n=16)
    p.post(SKY,0,2.442,0,.395,.017,n=16)
    p.post(MILK,-.134,2.457,.183,.118,.02,n=10)


def grove(p):
    # The open seed lantern is echoed at eight points round the old tree.
    # All planting stays within the original 11.6 unit solid island.
    p.part('O_Seeds')
    for i in range(8):
        p.wall(i*tau/8+.26)
        z=9.35
        p.post(TEAL,0,1.17,z,.331,.737,.522,n=8)
        p.post(GOLD,0,1.594,z,.419,.152,n=8)
        p.post(BARK,0,1.981,z,.163,.825,.258,n=8)
        p.post(BRONZE,0,2.34,z,.431,.144,.209,n=8)
        p.post(SUN,0,2.428,z,.484,.096,n=8)
        # Bud with layered laurel wings; light follows the same rigid stem.
        p.loft(PEACH,[(0,2.438,z,.206,.207),(0,2.785,z,.385,.324),
                      (0,3.053,z,.292,.266),(0,3.482,z,.021,.028)],n=9)
        for s in [-1,1]:
            p.tube(GOLD,.064,[(s*.337,2.433,z),(s*.529,2.644,z),
                              (s*.64,3.118,z),(s*.373,3.622,z),(0,3.914,z)],n=5)
            p.oval(MINT if i%2 else AQUA,s*.413,2.51,z+.049,.137,.403,.144,-s*.863,n=6,rings=4)
        star(p,0,3.904,z,.246,MILK)
        star(p,0,2.778,z+.323,.173,MILK)
        if not p.compact:
            p.oval(TEAL,0,2.496,z+.342,.098,.265,.114,n=7,rings=4)
        # Wild amanitas, not on the footpath.
        for j in range(1 if p.compact else 3):
            x=[1.057,-1.159,1.521][j]
            h=[.683,.454,.367][j]
            d=z+[.041,-.23,-.48][j]
            p.post(LATTE,x,1.074+h*.5,d,.13*h,h,.229*h,n=6)
            p.loft(0xC3452C if j==0 else 0xE48434,[(x,1.08+h*.738,d,.531*h,.52*h),
                   (x,1.08+h*1.11,d,.38*h,.385*h),(x,1.08+h*1.244,d,.173*h,.184*h)],7)
            if j==0 and not p.compact:
                for a in [.013,1.22,-1.87]:
                    p.oval(PAPER,x+.283*sin(a),1.732,d+.272*cos(a),.067,.062,.072,n=5,rings=3)
    p.wall()


def build(p):
    dial(p)
    scope(p)
    grove(p)
