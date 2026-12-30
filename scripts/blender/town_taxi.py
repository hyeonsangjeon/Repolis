"""Gitber's brass-trimmed taxi. Forward is +X, wheels rotate around local Z."""
from math import cos, sin, pi, tau

from atelier_mesh import rgb

INK, BLACK, TYRE = 0x1C2535, 0x191623, 0x363346
TEAL, LEATHER = 0x11505B, 0x97432C
BRONZE, GOLD, SUN = 0xB56523, 0xF6AD37, 0xFFE294
HONEY, YELLOW, BUTTER = 0xD36B11, 0xFFBA13, 0xFFE257
IVORY, WHITE, CHERRY = 0xFFEEC4, 0xFFFCEC, 0xE22C3C
SIDES = (-1, 1)


def shell(p, sections, cap=True):
    """Rounded horizontal sections with individually painted belt lines."""
    corners = 2 if p.compact else 4
    n = 4 * (corners+1)
    pts, faces, colors = [], [], []
    for color, y, back, nose, width, curve in sections:
        for k in range(4):
            x = nose-curve if k in (0, 3) else back+curve
            z = (width-curve) * (1 if k < 2 else -1)
            for i in range(corners+1):
                a = (k+i/corners)*pi/2
                pts.append((x+curve*cos(a), y, z+curve*sin(a)))
                colors.append(rgb(color))
    for base in range(0, len(pts)-n, n):
        for i in range(n):
            a, b = base+i, base+(i+1)%n
            faces.append((a,a+n,b+n,b))
    if cap:
        faces.extend([tuple(range(n)), tuple(reversed(range(len(pts)-n,len(pts))))])
    p._add(IVORY,pts,faces,True)
    p.colors[-len(pts):] = colors


def inlay(p, color, x, y, z, w, h):
    p.face(color, [(x+i*w/2,y+j*h/2,z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]])


def roundel(p, color, x, y, z, r):
    n = 10 if p.compact else 16
    p.face(color, [(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z) for i in range(n)])


def star(p, x, y, z, r):
    pts = [(x-size*sin(i*pi/4),y+size*cos(i*pi/4),z)
           for i in range(8) for size in [r*(.39 if i%2 else 1)]]
    for j, v in enumerate(pts):
        p.face(WHITE if j%2 else SUN, [pts[j-1],v,(x,y,z+.027)])


def wheel(p):
    p.part('X_Wheel')
    n = 12 if p.compact else 20
    # Roll the shoulder out into a whitewall and a sunburst hubcap.
    rows = [(BLACK,.331,-.151),(TYRE,.415,-.098),(TYRE,.42,.074),
            (BLACK,.39,.135),(BLACK,.344,.15),(IVORY,.339,.153),(WHITE,.279,.159),
            (INK,.269,.162),(GOLD,.229,.165),(SUN,.207,.176),(TEAL,.189,.18),
            (TEAL,.051,.19)]
    if p.compact:
        rows = [rows[i] for i in [0,1,2,4,5,6,8,10,11]]
    pts, faces, colors = [], [], []
    for j,(color,r,z) in enumerate(rows):
        for i in range(n):
            pts.append((r*cos(i*tau/n),r*sin(i*tau/n),z))
            colors.append(rgb(color))
            if j:
                a,b = j*n+i,j*n+(i+1)%n
                faces.append((a-n,b-n,b,a))
    faces.append(tuple(reversed(range(n))))
    p._add(IVORY,pts,faces,True)
    p.colors[-len(pts):] = colors
    if not p.compact:
        for i in range(6):
            a = i*tau/6
            p.face(GOLD, [(r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),.195)
                          for r,w in [(.09,-.023),(.177,-.016),(.177,.016),(.09,.023)]])
    p.oval(GOLD, 0, 0, .193, .113, .113, .04, n=10, rings=5)
    star(p,0,0,.226,.084)


def wing(p, x):
    """Rolled metal mudguard. The narrow dark return shades the tyre."""
    n = 8 if p.compact else 12
    arc = [(i*pi/n) for i in range(n+1)]
    profile = [(BRONZE,.475,.671),(YELLOW,.55,.831),(BUTTER,.545,1.02),
               (YELLOW,.523,1.089),(HONEY,.47,1.097),(INK,.455,1.083),
               (BLACK,.451,.721)]
    if p.compact:
        profile = profile[:1]+profile[2:5]+profile[-1:]
    pts, faces, colors = [], [], []
    for k,(color,r,z) in enumerate(profile):
        for i,a in enumerate(arc):
            pts.append((x+r*cos(a),.42+r*sin(a),z))
            colors.append(rgb(color))
            if k and i:
                v = len(pts)-1
                faces.append((v-n-2,v-n-1,v,v-1))
    p._add(IVORY,pts,faces,True)
    p.colors[-len(pts):] = colors


def trim(p, color, x, y, z, w, h, d, bevel):
    p.box(color,x,y,z,w,h,d,bevel=0 if p.compact else bevel)


def body(p):
    p.part('X_Cab')
    shell(p, [(INK,.283,-1.57,1.53,.69,.26),
              (HONEY,.405,-1.689,1.688,.791,.28),
              (YELLOW,.642,-1.715,1.724,.845,.257),
              (YELLOW,1.016,-1.673,1.691,.849,.289),
              (BUTTER,1.158,-1.508,1.637,.802,.286),
              (YELLOW,1.221,-1.293,1.309,.7,.285),
              (BUTTER,1.244,-1.22,.921,.651,.221)])
    shell(p, [(HONEY,1.109,-1.366,1.042,.854,.181),
              (YELLOW,1.191,-1.342,.979,.858,.164),
              (SUN,1.245,-1.327,.959,.861,.163),
              (INK,1.274,-1.313,.939,.844,.146)])
    shell(p, [(TEAL,1.865,-1.221,.796,.788,.215),
              (TEAL,1.922,-1.289,.873,.853,.225),
              (GOLD,1.952,-1.294,.873,.856,.23),
              (IVORY,1.996,-1.268,.866,.846,.235),
              (WHITE,2.067,-1.144,.754,.719,.254),
              (IVORY,2.113,-.921,.571,.508,.199)])
    # The two localized TAXI labels are live meshes on z=+/-0.29.
    trim(p,TEAL,-.15,2.114,0,1.104,.095,.603,bevel=.044)
    if not p.compact:
        p.box(GOLD,-.15,2.314,0,1.03,.445,.54,bevel=.077)
    p.box(IVORY,-.15,2.329,0,1.005,.404,.566,bevel=.059)
    p.part('X_Glass')
    shell(p, [(0x285374,1.261,-1.302,.916,.819,.149),
              (0x5088A4,1.583,-1.235,.794,.773,.147),
              (0x224266,1.906,-1.163,.672,.727,.142)],False)
    for side in SIDES:
        # Both doors open under a pillared, softly bevelled canopy.
        p.part('X_Cab')
        p.wall(0 if side==1 else pi)
        for x in (-1.05,1.05):
            wing(p,x)
        trim(p,TEAL,0,.394,.893,1.172,.138,.362,bevel=.049)
        inlay(p,GOLD,0,.414,1.079,1.125,.034)
        inlay(p,HONEY,side*-.096,.738,.857,.023,.56)
        for x in (-.189,.399):
            inlay(p,TEAL,x*side,.931,.86,.18,.049)
            inlay(p,SUN,x*side,.95,.868,.186,.025)
        roundel(p,TEAL,.164*side,.723,.86,.162)
        roundel(p,GOLD,.164*side,.723,.866,.134)
        star(p,.164*side,.723,.874,.116)
        # An inlaid two-row checker ribbon along the doors.
        inlay(p,INK,-.135*side,1.109,.869,2.162,.165)
        for i in range(20):
            x = side*(i*.108-1.161)
            inlay(p,IVORY,x,1.109+(.04 if i%2 else -.04),.88,.108,.081)
        for x0,x1,width in [(-1.209,-1.075,.088),(-.12,-.141,.046),(.812,.571,.075)]:
            a,b = (x0*side,1.236,.799),(x1*side,1.91,.713)
            p.line(YELLOW,width,a,b,6,caps=False)
            if not p.compact:
                p.line(SUN,.013,(a[0],a[1],a[2]+width),(b[0],b[1],b[2]+width),5,caps=False)
        # Brass mirror on a bent arm under the front pillar.
        p.line(BRONZE,.037,(side*.718,1.279,.768),(side*.611,1.425,1.012))
        p.oval(TEAL,side*.61,1.464,1.004,.058,.092,.126,n=10,rings=5)
        if not p.compact:
            p.oval(SUN,side*.616,1.486,1.004,.061,.039,.119,n=8,rings=4)
        p.part('X_Glass')
        p.wall(0 if side==1 else pi)
        for x in (-.824,.086):
            ribbons = [(0,.102),( .168,.04)] if not p.compact else [(0,.101)]
            for shift,w in ribbons:
                u=x+shift
                pts = [(u*side,1.303,.818),((u+w)*side,1.303,.818),
                       ((u+w+.191)*side,1.825,.744),((u+.191)*side,1.825,.744)]
                p.face(0xA8DBDE if shift else 0x80B8CA,pts if side==1 else pts[::-1])
        p.oval(0xA8E5EB,side*.577,1.465,1.005,.033,.066,.097,n=8,rings=4)


def ends(p):
    for s in SIDES:
        front=s==1
        p.part('X_Cab')
        p.wall(s*pi/2)
        # Radiator and trim bend around the wide, friendly nose.
        z=1.766
        trim(p,TEAL,0,.494,z,1.844,.135,.126,bevel=.054)
        inlay(p,SUN,0,.524,z+.067,1.801,.041)
        for k in SIDES:
            p.box(BRONZE,k*.433,.493,z+.065,.091,.219,.071)
            x=.577*k
            p.line(GOLD,.174,(x,.858,1.541),(x,.858,1.757),14,r2=.184,caps=False)
            roundel(p,GOLD,x,.858,1.757,.185)
            roundel(p,TEAL,x,.858,1.766,.154)
            if not p.compact:
                p.ring(SUN,x,.858,1.775,.15,.015,12,sides=4)
        if front:
            p.box(GOLD,0,.866,1.711,.642,.601,.166,bevel=.079)
            trim(p,INK,0,.857,1.778,.575,.549,.087,bevel=.041)
            for i in range(-3,4):
                inlay(p,SUN,.071*i,.868,1.826,.027,.465-.011*i*i)
            roundel(p,TEAL,0,1.076,1.835,.092)
            star(p,0,1.076,1.846,.076)
            p.line(GOLD,.029,(0,1.203,1.459),(0,1.24,.899),6)
            p.line(TEAL,.023,(0,1.252,.932),(0,1.899,.684),6)
        else:
            # A little leather travelling case strapped onto the luggage rack.
            p.box(LEATHER,0,.873,1.705,.777,.512,.248,bevel=.065)
            inlay(p,BRONZE,0,.924,1.832,.746,.038)
            for k in SIDES:
                trim(p,INK,.251*k,.871,1.78,.083,.537,.13,bevel=.027)
                inlay(p,GOLD,.251*k,.915,1.856,.09,.102)
            if not p.compact:
                p.tube(LEATHER,.021,[(-.117,1.11,1.734),(-.09,1.194,1.734),
                                     (.09,1.194,1.734),(.117,1.11,1.734)],5)
        p.part('X_Glass')
        p.wall(s*pi/2)
        for k in SIDES:
            x=.577*k
            p.oval(0xFFE89C if front else CHERRY,x,.858,1.769,.137,.137,.069,n=12,rings=5)
            if p.compact:
                roundel(p,WHITE if front else 0xFF9462,x-.027,.891,1.844,.079)
            else:
                p.oval(WHITE if front else 0xFF9462,x-.027,.891,1.818,.079,.079,.033,n=8,rings=4)
            a,b=(.911,.709) if front else (1.298,1.182)
            x=.249*k
            p.face(0x87BED7,[(x,1.299,a),(x+.084,1.299,a),
                             (x+.257,1.834,b),(x+.173,1.834,b)])
    p.wall()


def build(p):
    body(p)
    ends(p)
    wheel(p)
