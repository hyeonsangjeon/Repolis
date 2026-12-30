"""The Solar Archive. Flexible bough clusters, glass tassels and a spring.

Local +Y is up. The city binds the three pieces to the moving branch system
and the fixed stone island separately. The crown paint stores a value ramp
plus two pigment masks (leaf edge, gold), interpreted by the season palette.
"""
from math import sin, cos, tau
from town_streets import paint, sprig, bloom


def rosette(p, x, y, z, r, phase):
    # A swaying tassel of round scallops. Fold the rim back under itself so
    # someone directly beneath the tree sees a spray of little painted leaves.
    n = 10 if p.compact else 16
    points = [(x,y+r*.61,z), (x,y-.29*r,z)]
    tints = [0xFF0000,0x5C0000]
    faces = []
    for j in range(n):
        a = phase + j*tau/n
        h = .045*sin(j*1.76)
        for rise, reach, color in (
            (.415,.63,0xF43A00 if j%2 else 0xD70000),
            ((.09 if j%2 else -.028),(.91 if j%2 else 1.05),0xBE6300 if j%2 else 0x9D3700),
            ((-.06 if j%2 else -.215),(.76 if j%2 else .89),0x850800 if j%2 else 0x730000)
        ):
            d = r*reach*(1+.088*sin(3*a))
            points.append((x+d*cos(a), y+r*(rise+h), z+d*sin(a)))
            tints.append(color)
        u, v = 2+3*j, 2+3*((j+1)%n)
        faces.extend([(0,v,u), (u,v,v+1,u+1), (u+1,v+1,v+2,u+2), (1,u+2,v+2)])
    paint(p, points, faces, tints)
    for j in range(0,n,2):
        a = phase + j*tau/n
        u,v,w = points[2+j*3+1]
        for t in (-1,1):
            sprig(p,u-r*.107*cos(a),v+.035,w-r*.107*sin(a),a+t*.377,
                  r*(.32+t*.075), -r*(.19+.11*sin(j+phase)), 0x9C2100,
                  0xFF66FB if j%3==0 and t<0 else 0xE1BD00)
        if not p.compact:
            sprig(p,x+.65*r*cos(a),y+.366*r,z+.65*r*sin(a),a+.15,
                  r*.316,r*.14,0xDE9700,0xFEC800)


def bough(p):
    p.part('W_Crown')
    rosette(p,0,.27,0,.91,.45)
    for j in range(3 if p.compact else 4):
        a = j*tau/(3 if p.compact else 4)
        rosette(p,.744*cos(a),-.04+.09*sin(4.7*j),.74*sin(a),.637+.078*cos(5*j),a)
    if not p.compact:
        rosette(p,.077,.537,-.247,.713,1.278)
    # Little blossom-stars across the top of each mass, readable from the hill.
    for j in range(4 if p.compact else 8):
        a = j*2.399
        h = (.776 if p.compact else .909) if j%2 else .31
        r = .35 if j%2 else .93
        x,z = r*cos(a),r*sin(a)
        tips = [(x,h,z)]
        for t in range(10):
            b=a+tau*t/10
            d=.092 if t%2 else .201
            # Turn each little star out towards its own horizon.
            u,v = d*cos(b),d*sin(b)
            tips.append((x+u*sin(a)-.47*v*cos(a),h+v*.86+.03,
                         z-u*cos(a)-.47*v*sin(a)))
        paint(p,tips,[(0,i%10+1,i) for i in range(1,11)], [0xFF26FF]+[0xFFD27B]*10)


def pendant(p):
    p.part('W_Drop')
    p.post(0xDB8431,0,-.43,0,.015,.86,n=4)
    p.loft(0xFFBD3A,[(0,-.89,0,.137,.137),(0,-.75,0,.031,.031)],n=6)
    p.loft(0xFFEF95,[(0,-1.34,0,.011,.011),(0,-1.051,0,.144,.144),
                    (0,-.894,0,.103,.103)],n=6)
    for s in (-1,1):
        sprig(p,0,-.751,0,s*1.57,.227,.118,0x158473,0xA7EED1)
    if not p.compact:
        p.post(0xFFFCDC,0,-.47,0,.04,.092,n=5)
        p.post(0xFFC227,0,-.357,0,.055,.092,n=5)


def root_spring(p):
    p.part('W_Spring')
    # A stone runnel in the narrow belt between the roots and memorial bed.
    n = 28 if p.compact else 48
    pts,colors,faces=[],[],[]
    for j in range(n):
        a=tau*j/n
        x,z=cos(a),sin(a)*.697
        k=j*7
        nxt=(j+1)%n*7
        for i,(radius,height,tone) in enumerate((
           (2.27,-.118,0x627736),(3.24,-.04,0x88A650),(3.55,-.029,0x62A375),
           (3.616,-.063,0x246865),(4.22,-.063,0x61D9CE),(4.35,.018,0xD9A056),
           (4.64,-.065,0x759341)
        )):
            r=radius+.109*sin(5*a)
            pts.append((x*r,height,z*r))
            colors.append(tone)
            if i: faces.append((k+i-1,nxt+i-1,nxt+i,k+i))
        if j%2==0:
            r=4.316+.109*sin(5*a)
            p.oval(0xD9BB88 if j%3 else 0xAAC69B,x*r,-.023,z*r,.306,.142,.256,n=6,rings=3)
        if j%3==1:
            r=3.278+.109*sin(5*a)
            sprig(p,x*r,.073,z*r,a+.483,.387,.357,0x134737,0xB5D964)
            sprig(p,x*r,.073,z*r,a-.93,.38,.268,0x1E6735,0x9CCF42)
            bloom(p,x*r,.17,z*r,.145,0xFFCC67 if j%2 else 0xFFF2A9,a,.49)
    paint(p,pts,faces,colors)


def build(p):
    bough(p)
    pendant(p)
    root_spring(p)
