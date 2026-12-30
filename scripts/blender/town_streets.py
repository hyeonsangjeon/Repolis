"""The orchard, public seating, street lanterns and shared step-through cycles."""

from math import cos, sin, pi, tau
from atelier_mesh import rgb


INK, PINE, JADE, SEA = 0x193042, 0x144847, 0x16716A, 0x19AAA0
BARK, OAK, MAPLE, COPPER = 0x5F3028, 0x99502D, 0xDB8448, 0xB6572E
GOLD, HONEY, CREAM = 0xF5A438, 0xFFD673, 0xFFF0BC
WINE, RED, ROSE, LEAF = 0x912737, 0xE43B34, 0xFF7287, 0x388243
SIDES = (-1, 1)


def paint(p, points, faces, tints):
    """An indexed organic surface with colors running through each ring."""
    start = len(p.colors)
    p._add(tints[0], points, faces, True)
    p.colors[start:] = [rgb(c) for c in tints]


def sprig(p, x, y, z, a, w, h, root, tip, hanging=False):
    dx, dz = cos(a)*w, sin(a)*w
    paint(p, [(x,y,z), (x+dx*.48-dz*.33,y+h*.74,z+dz*.33+dx*.33),
              (x+dx,y+h,z+dz), (x+dx*.62+dz*.26,y+h*.41,z+dz*.62-dx*.26)],
          [(0,2,1),(0,3,2)] if hanging else [(0,1,2),(0,2,3)], [root, tip, tip, root])


def bloom(p, x, y, z, radius, color, azimuth=0, tilt=.6):
    # A cupped five-petal flower facing up and slightly out towards the path.
    dx, dz = cos(azimuth), sin(azimuth)
    n = 10 if p.compact else 15
    points, faces, tints = [(x,y,z)], [], [GOLD]
    for i in range(n):
        a = i*tau/n
        r = radius*(.61 if i%(n//5) == 0 else 1)
        u, v = cos(a)*r, sin(a)*r
        points.append((x+dz*u-dx*v*sin(tilt), y+v*cos(tilt)+r*.12,
                       z-dx*u-dz*v*sin(tilt)))
        faces.append((0,1+i,1+(i+1)%n))
        tints.append(color)
    paint(p, points, faces, tints)


def tuft(p, center, w, h, tones, n, phase, spire=False):
    """Curl the lobes around the crown. A single folded shell, with a dark
    undercut and a broad scalloped lip to catch snow and sunlight."""
    x, y, z = center
    points = [(x,y-h,z), (x-.094*w,y+h,z)]
    faces, tints = [], [tones[0], tones[-1]]
    # The lip and return use the same fold, avoiding intersecting surfaces.
    for j in range(n):
        a = tau*j/n+phase
        t, q = sin(3.2*j+phase), cos(1.76*j+phase)
        scallop = cos(j*3.23)
        fold = .15*scallop + .077*q
        level = (-.38 if spire else -.094)+fold
        rings = (
            (-.737+.051*q, .928 if spire else .732, tones[1]),
            (level-.065, .778 if spire else .87, tones[2]),
            (level-.127, .926 if spire else 1.07, tones[1+(scallop>0)]),
            (level+.113, .867 if spire else 1.015, tones[3+(scallop>.26)]),
            (.483 if spire else .65, .433 if spire else .744, tones[3+(t>-.1)])
        )
        u,v = 2+5*j, 2+5*((j+1)%n)
        for i, (dy,r,color) in enumerate(rings):
            b = a+.147+.058*max(i-2,0)
            d = w*r*(1+.087*t)
            points.append((x+d*cos(b),y+h*dy,z+.971*d*sin(b)))
            tints.append(color)
            if i: faces.append((u+i-1,u+i,v+i,v+i-1))
        faces.extend([(0,u,v), (u+4,1,v+4)])
        if j%2==0:
            sprig(p,*points[u+2],a+.285,w*.227,-h*.173,tones[1],tones[3],hanging=True)
    paint(p, points, faces, tints)
    return points[4::5]


def tree(p, season, tones):
    p.part('T_'+season)
    spire, olive = season=='Cypress', season=='Olive'
    radius = .153 if spire else .213 if olive else .258
    fork = .77 if spire else 1.25 if olive else 1.78
    p.loft(0x814730 if season=='Winter' else BARK, [(0,0,0,radius*1.33,radius*1.41), (-.035,.31,0,radius,radius),
                  (.063,fork*.69,.03,radius*.816,radius*.791),
                  (-.044,fork+.509,-.02,radius*.43,radius*.43)], n=9)
    if spire:
        for i in range(4):
            w = (.784,.743,.633,.421)[i]
            tuft(p, (.013*i*i,1.68+i*.792,0), w, 1.075, tones, 6 if p.compact else 9,
                 i*.519, True)
        return
    for j in range(5):
        a = tau*j/5
        p.line(OAK, radius*.67, (.06,fork*.55,0),
               (cos(a)*radius*3.66, fork+.393+.204*(j%3), sin(a)*radius*3.66),
               r2=.053, n=6, caps=False)
        p.line(BARK, radius*.57, (0,.339,0),
               (cos(a)*radius*2.48,.008,sin(a)*radius*2.48), n=5, r2=.036, caps=False)
    for i in range(6):
        a, top = i*tau/5, i==5
        reach = 0 if top else .715 if olive else 1.012
        y = fork+((1.044 if olive else 1.63) if top else .386+.236*(i%3))
        w = (.908 if olive else 1.319) if top else (.703 if olive else .905)+.065*sin(i*4.63)
        h = (.653 if olive else 1.118) if top else (.489 if olive else .81)
        rim = tuft(p, (reach*cos(a),y,reach*sin(a)), w, h, tones, 6 if p.compact else 9, a)
        for j, (x,t,z) in enumerate(rim):
            b = a+j*tau/len(rim)+.147
            if season=='Citrus' and (j in (0,len(rim)-1) or j==1 and not p.compact):
                start = len(p.colors)
                p.oval(0xFF9326 if j else 0xFFBC29, x,t-.084,z,.121,.132,.126,
                       n=6 if p.compact else 7, rings=3)
                half = (len(p.colors)-start)//2
                p.colors[start:start+half] = [rgb(0xF36812)]*half
                p.colors[-1] = rgb(HONEY)
            elif season in ('Olive','Winter') and j==1:
                sprig(p,x,t,z,b-.53,.237,.108,0x194938,0x77BB58,hanging=True)
                sprig(p,x,t,z,b+.37,.249,.098,0x27594C,0x9FCD54,hanging=True)
                for q in range(1 if p.compact else 2):
                    p.oval(0xC22332 if q else 0xFA5629, x+.12*q,t-.097-.063*q,z,
                           .105,.117,.113,n=5,rings=3)
            elif season=='Blossom':
                bloom(p,x+.028*cos(b),t,z+.028*sin(b),.188,
                      (0xFFF0EC,0xFF93B0,0xFFF9E2)[j%3],b,.48)
                if not p.compact:
                    bloom(p,x-.114*sin(b),t+.155,z+.114*cos(b),.119,0xFFEAE3,b,.75)


def trees(p):
    for season, tones in {
        'Citrus': (0x194738,0x267046,0x489B4D,0x7DB945,0xBCD94E),
        'Olive': (0x1A4D47,0x346E53,0x589769,0x92B969,0xCADF8A),
        'Cypress': (0x103841,0x175344,0x217454,0x4A9564,0x96BE62),
        'Blossom': (0x942F55,0xD94A7D,0xFF83AC,0xFFB0BC,0xFFE4DF),
        'Autumn': (0x87342C,0xBB4D2D,0xDD652A,0xF8922B,0xFFD65A),
        'Winter': (0x184456,0x296967,0x47978D,0x7AB7A3,0xBCE1CD)
    }.items():
        tree(p, season, tones)
    p.part('T_Meadow')
    count = 3 if p.compact else 6
    for i in range(count):
        a = i*2.39
        x, z = .743*cos(a), .408*sin(a)
        for j in range(5):
            sprig(p,x,0,z,a+tau*j/5,.248,.158+.118*sin(j*1.7),0x176751,0xAAC653)
        bloom(p,x,.161,z,.147,(CREAM,HONEY,ROSE)[i%3],a,.535)


def finial(p, x, y, z, r):
    p.loft(HONEY, [(x,y-r*1.54,z,.023,.023), (x,y,z,r,r),
                   (x,y+r*1.62,z,.011,.011)], n=7)


def furniture(p):
    p.part('T_Bench')
    for i in range(3):
        p.box((MAPLE, COPPER, OAK)[i], 0,.52,.22-i*.225, 2.12,.12,.205, bevel=.024)
        p.box((COPPER, MAPLE, 0xE78C4A)[i], 0,.77+i*.19,-.295-i*.028,
              2.12,.162,.104, pitch=-.14, bevel=.021)
    p.box(GOLD,0,1.205,-.352,2.16,.023,.114)
    for s in SIDES:
        x = s*.828
        p.box(PINE,x,.87,-.284,.116,.717,.136,pitch=-.14)
        p.box(PINE,x,.414,0,.144,.101,.669)
        for d in SIDES:
            p.line(INK,.047,(x,.047,d*.261),(x,.417,.178*d),n=6,r2=.067)
            p.box(JADE,x,.036,d*.263,.172,.072,.162)
        # A bent cast-iron arm with one brass nose and two domed fasteners.
        p.tube(JADE,.045,[(x,1.036,-.32),(x,.814,-.188),(x,.81,.17),
                           (x,.749,.263),(x,.64,.271),(x,.516,.22)],n=6)
        p.oval(HONEY,x,.806,.172,.061,.061,.071,n=7,rings=4)
        for y,z in ((.774,-.201),(1.15,-.252)):
            p.coin(GOLD,x,y,z,.039,.044,n=7)
    p.part('T_Lamp')
    p.post(INK,0,.106,0,.284,.209,.365,n=9)
    p.post(JADE,0,.339,0,.176,.324,.263,n=9)
    p.post(GOLD,0,.516,0,.168,.072,.201,n=9)
    p.post(PINE,0,1.655,0,.071,2.27,.131,n=8)
    p.post(GOLD,0,2.661,0,.117,.092,.116,n=8)
    p.post(JADE,0,2.847,0,.272,.241,.087,n=8)
    p.post(GOLD,0,2.969,0,.295,.081,.273,n=8)
    # Leave the six live glass panes and warm halo at y=3.3.
    for i in range(6):
        a=i*tau/6
        p.line(INK,.028,(.252*sin(a),2.983,.252*cos(a)),(.324*sin(a),3.637,.324*cos(a)),
               n=5,caps=False)
    p.post(GOLD,0,3.641,0,.375,.081,.368,n=9)
    p.post(JADE,0,3.79,0,.106,.25,.429,n=9)
    p.post(PINE,0,3.923,0,.083,.081,.131,n=8)
    finial(p,0,4.081,0,.118)
    for s in SIDES:
        p.tube(JADE,.026,[(0,2.468,0),(.247*s,2.635,0),(.313*s,2.761,0),
                          (.284*s,2.856,0),(.217*s,2.884,0)],n=5)
    p.part('T_Postbox')
    p.post(INK,0,.107,0,.34,.211,.398,n=12)
    p.post(PINE,0,.287,0,.31,.179,.354,n=12)
    p.post(RED,0,1.032,0,.306,1.391,.315,n=12)
    p.post(GOLD,0,.39,0,.329,.061,.343,n=12)
    p.post(GOLD,0,1.734,0,.392,.089,.329,n=12)
    p.loft(RED, [(0,1.769,0,.406,.406),(0,1.848,0,.403,.403),
                 (0,1.957,0,.243,.243),(0,1.982,0,.097,.097)], n=14)
    finial(p,0,2.023,0,.07)
    p.box(WINE,0,1.427,.283,.484,.252,.149,bevel=.023)
    p.box(GOLD,0,1.423,.353,.434,.133,.034,bevel=.011)
    p.box(INK,0,1.42,.371,.377,.078,.017)
    p.box(RED,0,1.557,.318,.543,.071,.195,bevel=.022)
    p.box(WINE,0,1.017,.245,.441,.384,.172,bevel=.03)
    p.box(CREAM,0,1.017,.331,.404,.269,.025,bevel=.011)
    for s in SIDES:
        p.box(MAPLE,.093*s,1.061,.346,.224,.019,.013,.626*s)
        p.coin(GOLD,.157*s,.673,.273,.028,.039,n=7)
    p.coin(WINE,0,1.006,.358,.061,.021,n=10)
    p.coin(GOLD,0,1.006,.373,.027,.013,n=7)
    p.box(WINE,0,.671,.314,.163,.099,.027)
    p.coin(GOLD,0,.674,.337,.034,.024,n=7)


def column(p):
    # A single carved quarter repeated four times around the garden deck.
    p.part('T_Column')
    x=2.18
    p.box(OAK,x,1.822,x,.279,3.133,.279,bevel=.023)
    p.box(MAPLE,x,1.826,x,.091,2.012,.302)
    p.box(MAPLE,x,1.826,x,.302,2.012,.091)
    for y,d,h,c in ((.286,.537,.318,0xCE9568),(.53,.471,.214,BARK),(.762,.403,.274,JADE),
                    (.939,.441,.083,GOLD),(2.709,.358,.097,GOLD),(2.85,.396,.187,JADE),
                    (3.182,.544,.143,MAPLE)):
        p.box(c,x,y,x,d,h,d)
    p.box(OAK,x-.376,2.876,x,.165,1.073,.193,.842)
    p.box(OAK,x,2.876,x-.376,.19,1.073,.162,pitch=-.842)
    u,v=1.36,2.125
    p.post(BARK,u,2.947,v,.028,.48,n=6)
    p.post(JADE,u,2.686,v,.06,.209,.264,n=8)
    p.post(GOLD,u,2.586,v,.225,.046,n=8)
    p.post(0xFFDE89,u,2.396,v,.181,.35,.155,n=8)
    p.post(JADE,u,2.191,v,.202,.106,.12,n=8)
    finial(p,u,2.074,v,.077)
    u,v=1.739,2.54
    p.post(COPPER,u,.439,v,.419,.575,.299,n=9)
    p.post(MAPLE,u,.724,v,.454,.124,.444,n=9)
    p.post(GOLD,u,.617,v,.413,.036,.405,n=9)
    for i in range(6):
        a=i*tau/6
        dx,dz=cos(a),sin(a)
        p.oval(LEAF if i%2 else JADE, u+dx*.353,.826,v+dz*.353,
               .214,.17,.187, n=6,rings=3)
        bloom(p,u+dx*.52,.975+.025*sin(5*i),v+dz*.52,.167,
              (RED,HONEY,CREAM,ROSE)[i%4], a,.623)
    p.oval(LEAF,u,.891,v,.352,.184,.352,n=8,rings=4)
    bloom(p,u,1.094,v,.204,CREAM,pi/2,1.21)


def wheel(p):
    # The orange reflectors turn about the same axle as the tire.
    p.part('T_Wheel')
    p.ring(INK,0,0,0,.447,.049,n=24,sides=6,yaw=pi/2)
    p.ring(CREAM,0,0,0,.402,.021,n=24,sides=4,yaw=pi/2)
    p.line(GOLD,.073,(-.128,0,0),(.128,0,0),n=8)
    for i in range(5 if p.compact else 7):
        a=i*pi/(5 if p.compact else 7)
        y,z=.417*cos(a),.417*sin(a)
        p.line(0xC6DFE2,.011,(0,y,z),(0,-y,-z),n=4,caps=False)
    for s in SIDES:
        p.box(HONEY,0,.331*s,0,.066,.081,.046,bevel=.014)
    p.part('T_Crank')
    p.line(INK,.051,(-.18,0,0),(.18,0,0),n=8)
    for s in SIDES:
        p.post(GOLD,.179*s,.075*s,0,.031,.15,n=6)
        p.box(INK,.319*s,.15*s,0,.331,.086,.114,bevel=.019)
        p.box(GOLD,.319*s,.15*s,.058,.217,.037,.016)


def frame(p):
    p.part('T_Bike')
    hub=(0,.735,.24)
    for z in (-.675,.985):
        p.ring(SEA,0,.495,z,.55,.041,n=11,arc=1.94,start=.61,yaw=pi/2)
    for s in SIDES:
        p.line(SEA,.039,(s*.098,.495,-.675),(s*.078,1.047,.047),n=6)
        p.line(JADE,.043,(s*.104,.495,-.675),(s*.093,.735,.24),n=6)
        p.line(SEA,.046,(s*.109,.495,.985),(s*.053,1.156,.781),n=6)
        p.line(INK,.023,(s*.123,.495,-.675),(s*.178,1.124,-.922),n=5)
    p.line(SEA,.064,hub,(0,1.162,.004),n=7)
    p.tube(SEA,.064,[hub,(0,.821,.479),(0,1.251,.762)],n=7)
    p.line(PINE,.061,(0,1.112,.797),(0,1.668,.69),n=7)
    p.line(CREAM,.032,(0,.93,.459),(0,1.292,.701),n=6)
    p.line(GOLD,.072,(.121,.495,-.675),(.121,.735,.24),n=7)
    p.line(JADE,.148,(.093,.735,.24),(.151,.735,.24),n=11)
    p.oval(OAK,0,1.169,.002,.283,.092,.257,n=10,rings=5)
    p.oval(COPPER,0,1.19,.129,.158,.066,.17,n=8,rings=5)
    p.box(OAK,0,1.119,-.786,.391,.066,.635,bevel=.027)
    p.box(GOLD,0,1.101,-1.117,.276,.108,.043)
    p.coin(RED,0,1.103,-1.153,.066,.044,n=8)
    for s in SIDES:
        p.line(GOLD,.041,(0,1.654,.694),(.418*s,1.735,.62))
        p.line(OAK,.066,(.394*s,1.735,.62),(.642*s,1.735,.62),n=8)
        p.line(GOLD,.068,(.632*s,1.735,.62),(.657*s,1.735,.62),n=8)
    p.oval(GOLD,-.316,1.786,.665,.078,.066,.078,n=7,rings=4)
    p.line(INK,.027,(0,1.233,.769),(0,1.18,1.384))
    p.coin(GOLD,0,1.181,1.403,.124,.183)
    p.coin(CREAM,0,1.181,1.509,.098,.036)
    # Bell, wicker hamper and flowers clear the grips of both moving hands.
    p.loft(MAPLE,[(0,1.236,1.147,.284,.26),(0,1.609,1.147,.363,.319)],n=12)
    for y,r in ((1.27,.303),(1.433,.339),(1.592,.381)):
        p.loft(OAK if y==1.433 else HONEY,
               [(0,y-.023,1.147,r,r*.91),(0,y+.023,1.147,r+.005,r*.91+.005)],n=12)
    for s in SIDES:
        p.oval(RED,.083*s,1.43,1.469,.107,.069,.051,-.393*s,n=7,rings=4)
    p.coin(GOLD,0,1.424,1.516,.052,.046,n=7)
    for i in range(6):
        a=i*tau/6
        p.oval(LEAF if i%2 else JADE,.253*cos(a),1.639,1.147+.235*sin(a),
               .137,.14,.158,n=6,rings=3)
        bloom(p,.345*cos(a),1.779+.018*sin(i*5),1.147+.329*sin(a),.121,
              (ROSE,CREAM,HONEY,RED)[i%4],a,.683)
    p.oval(LEAF,0,1.653,1.147,.239,.192,.191,n=7,rings=4)
    bloom(p,0,1.863,1.148,.176,CREAM,pi/2,1.185)


def build(p):
    trees(p)
    furniture(p)
    column(p)
    wheel(p)
    frame(p)
