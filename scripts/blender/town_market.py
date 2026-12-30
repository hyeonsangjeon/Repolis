"""Florist's cart, cooper and orchard wares for the lanes."""
from math import cos, sin, tau, pi
from town_celestial import star

AO=.14
HONEY, OAK, DARK=0xD77D36,0xA74D27,0x572F26
FIR, TEAL, LEAF=0x12453F,0x157E73,0x5BA458
PEACH, GOLD, SUN=0xFFDFAC,0xF7AB37,0xFFE18C
INK, BERRY, MELON=0x303846,0xC53239,0xF97449


def cart(p):
    p.part('M_Cart')
    p.box(DARK,0,.603,0,1.615,.371,.929,bevel=.067)
    for s in [-1,1]:
        for y,col in [(.567,FIR),(.747,TEAL)]:
            p.box(col,0,y,.466*s,1.584,.168,.068)
        p.box(HONEY,0,.871,.467*s,1.686,.099,.112)
        p.box(GOLD,0,.449,.467*s,1.632,.053,.084)
        p.box(OAK,1.133,.715,.311*s,1.113,.106,.096,roll=.197)
        p.box(HONEY,1.557,.798,.311*s,.286,.124,.114,roll=.197)
        p.box(DARK,.673,.256,.315*s,.136,.512,.098)
        p.box(TEAL,.796*s,.681,0,.074,.366,.896)
        p.box(GOLD,.798*s,.862,0,.097,.061,.947)
        for j in [-1,1]:
            p.box(GOLD,.721*s,.692,.51*j,.079,.482,.034)
        p.wall(0 if s==1 else pi)
        x=-.422*s
        p.ring(DARK,x,.45,.571,.39,.067,n=15,sides=5)
        if not p.compact:
            p.ring(HONEY,x,.45,.62,.366,.036,n=15,sides=4)
        for i in range(4):
            p.box(OAK,x,.45,.576,.041,.734,.044,roll=pi*i/4)
        p.coin(GOLD,x,.45,.595,.122,.192,n=9)
        p.coin(FIR,x,.45,.699,.082,.037,n=8)
        p.coin(PEACH,.369*s,.663,.514,.159,.055,n=9)
        star(p,.369*s,.663,.547,.135,BERRY,5)
        p.wall()
    # Deep green rests beneath the game's seeded flower colours.
    p.oval(FIR,0,.939,0,.791,.177,.469,n=10,rings=4)
    for i in range(6 if p.compact else 11):
        a=tau*i/(6 if p.compact else 11)
        p.oval(TEAL if i%3==0 else LEAF,.657*cos(a),.952,.426*sin(a),
               .169,.108,.158,roll=.698*cos(a),n=6,rings=3)


def planter(p):
    p.part('M_Crock')
    p.loft(0xCF5831,[(0,.016,0,.209,.209),(0,.076,0,.304,.304),
                     (0,.241,0,.364,.364),(0,.376,0,.314,.314)],10)
    p.post(GOLD,0,.118,0,.335,.026,n=10)
    p.post(FIR,0,.283,0,.369,.121,n=10)
    p.post(PEACH,0,.399,0,.366,.067,n=10)
    p.post(DARK,0,.441,0,.329,.058,n=10)
    for i in range(5):
        p.wall(i*tau/5)
        p.box(GOLD,0,.28,.363,.076,.076,.035,roll=pi/4)

    p.part('M_Cask')
    p.loft(OAK,[(0,0,0,.303,.303),(0,.422,0,.383,.383),(0,.844,0,.309,.309)],12)
    for i in range(8 if p.compact else 12):
        a=tau*i/(8 if p.compact else 12)
        p.wall(a)
        for y,r in [(.242,.345),(.649,.347)]:
            p.box(HONEY if i%3 else 0xBF612F,0,y,r,.173,.431,.031,pitch=.164 if y<.5 else -.164)
    for y,r in [(.099,.357),(.634,.388),(.819,.351)]:
        p.post(INK,0,y,0,r,.078,n=12)
    p.post(HONEY,0,.858,0,.324,.038,n=12)
    p.wall()
    p.coin(GOLD,0,.419,.372,.124,.071,n=8)
    star(p,0,.419,.419,.091)

    p.part('M_Apples')
    p.box(DARK,0,.244,0,.516,.44,.514)
    for i in range(4):
        p.wall(i*pi/2)
        for k in range(3):
            p.box(HONEY if k!=1 else OAK,0,.08+k*.169,.271,.582,.149,.045)
        p.box(PEACH,.26,.249,.291,.063,.499,.057)
        p.box(FIR,0,.301,.291,.314,.193,.041)
        star(p,0,.301,.318,.084)
    p.wall()
    for i in range(7):
        a=i*tau/7
        x,y,z=.177*cos(a),.508+.03*(i%3),.17*sin(a)
        p.oval([BERRY,GOLD,MELON][i%3],x,y,z,.109,.094,.104,n=7,rings=4)
        if not p.compact or i%2==1:
            p.oval(LEAF,x+.019,y+.086,z,.061,.03,.037,roll=.606,n=5,rings=3)
    p.oval(BERRY,0,.624,0,.103,.104,.103,n=7,rings=4)


def well(p):
    p.part('M_Well')
    # Roof silhouette and internal lining keep the live circular water visible.
    for r,y,col in [(1,.066,0xE3B676),(.939,.54,0xAF7046),(.968,.971,0xF2DAA0)]:
        p.ring(col,0,y,0,r,.09,n=18,sides=5,pitch=pi/2)
    for i in range(12):
        p.wall(i*tau/12)
        p.box(PEACH if i%2 else 0xDFB181,0,.51,.886,.472,.878,.135,bevel=.024)
        p.box(TEAL,0,.498,.962,.155,.155,.044,roll=pi/4)
    p.wall()
    for s in [-1,1]:
        p.box(DARK,s*.806,1.778,0,.164,1.696,.173)
        for y in [1.14,2.31]:
            p.box(GOLD,s*.806,y,0,.232,.079,.222)
        p.box(OAK,s*.659,2.238,0,.101,.673,.119,roll=s*.488)
        p.box(FIR,s*.589,2.824,0,1.434,.207,1.899,roll=-s*.523)
        for i in range(3):
            p.box(TEAL if i%2 else 0x279087,s*(.245+i*.39),3.139-i*.224,0,.528,.097,1.882,roll=-s*.523)
        p.box(HONEY,s*.589,2.844,.965,1.449,.124,.084,roll=-s*.523)
        p.box(TEAL,s*1.214,2.477,0,.186,.169,2.006)
    p.box(GOLD,0,3.237,0,.168,.18,1.981)
    p.coin(DARK,0,3.069,1,.272,.087,n=12)
    star(p,0,3.069,1.061,.221)
    p.line(OAK,.067,(-1.046,2.23,0),(1.046,2.23,0))
    p.line(PEACH,.026,(0,2.23,0),(0,1.49,0))
    p.post(HONEY,0,1.449,0,.209,.361,.138,n=9)
    p.post(INK,0,1.613,0,.236,.054,n=9)
    p.ring(GOLD,0,1.635,0,.186,.025,n=9,arc=pi,sides=4)
    p.post(DARK,0,1.636,0,.198,.017,n=9)


def build(p):
    cart(p)
    planter(p)
    well(p)
