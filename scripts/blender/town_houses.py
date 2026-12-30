"""Architectural ceramics cast into the existing house trim batch.
Local XY is the plane of a shopfront, positive Z faces the street.
"""
from math import sin, cos, pi

WOOD, DARK, EDGE = 0x80412D, 0x4D2B2B, 0xB85F3B
SUN, BRASS, IVORY = 0xFFE38B, 0xF3AC43, 0xFFF0CE
MOSS, PINE, BLUE = 0x45897D, 0x164148, 0x70B7A6
AO = .11


def tile(p, col, x, y, z, width, height):
    w, h = width/2, height/2
    p.face(col, [(x-w, y-h, z), (x+w, y-h, z), (x+w, y+h, z), (x-w, y+h, z)])


def cut(p, col, x, y, z, w, h):
    p.face(col, [(x-w, y, z), (x, y-h, z), (x+w, y, z), (x, y+h, z)])


def lantern(p):
    # Copper roofs and milky panes. Origin at the tip of each sign wing.
    p.part('H_Pendant')
    p.box(DARK, 0, .23, -.135, .083, .09, .38)
    p.loft(BRASS, [(0, .07, 0, .274, .222), (0, .249, 0, .079, .072)], 6)
    p.loft(IVORY, [(0, -.318, 0, .134, .121), (0, .064, 0, .235, .19)], 6)
    p.loft(PINE, [(0, -.445, 0, .039, .033), (0, -.305, 0, .194, .16)], 6)
    if not p.compact:
        p.post(PINE, 0, .062, 0, .259, .054, n=6)
        p.post(SUN, 0, -.44, 0, .067, .09, n=5)
        for s in (-1, 1):
            p.line(PINE, .022, (s*.116, .052, .159), (s*.069, -.321, .099), n=4, caps=False)


def board(p):
    # A stepped, gilded frame fitted *behind* the variable text canvas.
    p.part('H_Enamel')
    for c, w, h, z, d in [(DARK,3.39,1.24,-.165,.28), (BRASS,3.31,1.18,-.047,.052),
                            (PINE,3.21,1.109,-.023,.026)]:
        p.box(c, 0, 0, z, w, h, d, bevel=.096 if c==DARK and not p.compact else 0)
    for s in (-1,1):
        x=1.828*s
        p.box(PINE, x, .072, -.14, .371, .465, .23, roll=pi/4)
        cut(p, BRASS, x, .067, -.009, .202, .196)
        cut(p, SUN, x, .067, .002, .09, .116)
        if not p.compact:
            p.box(WOOD,s*1.469,.585,-.168,.304,.138,.286)
            tile(p, SUN, s*1.469,.591,-.019,.225,.048)
    p.part('H_Filigree')
    # Three broad, forged, curling leaves above each sign end.
    for s in (-1,1):
        for i in range(3):
            x=s*(1.058+.223*i)
            base=(x, .58, -.137)
            tip=(x+s*.195, .858-i*.078, -.097)
            p.face(BRASS,[base, (x+.163,.683,-.021),tip, (x-.069,.68,-.021)] if s>0
                   else [base, (x+.069,.68,-.021),tip, (x-.163,.683,-.021)])


def casement(p):
    p.part('H_Fanlight')
    # A shell-shaped ceramic window hood. Shadowed hem, gold ribs, sky facets.
    n=6 if p.compact else 10
    edge=[]
    for i in range(n+1):
        t=pi*i/n
        edge.append((.761*cos(t),.365*sin(t),.018+.137*sin(t)))
    for i in range(n):
        a,b=edge[i:i+2]
        p.face(MOSS if i%2 else BLUE,[(0,0,.214),a,b])
        p.face(PINE,[a,(a[0]*1.06,a[1]+.072,a[2]),(b[0]*1.06,b[1]+.072,b[2]),b])
        if i%2:
            p.face(SUN,[(0,0,.218),a,(a[0]-.04,a[1]+.01,a[2]+.005)])
    p.box(DARK,0,-.052,.08,1.59,.115,.285)
    tile(p, BRASS,0,-.049,.231,1.59,.036)
    cut(p, SUN, 0, .018,.24,.088,.139)
    p.part('H_Loggia')
    p.box(WOOD,0,-.061,.255,1.906,.152,.661)
    tile(p, BRASS,0,-.051,.593,1.907,.063)
    p.box(PINE,0,.457,.548,1.867,.087,.091)
    for s in (-1,1):
        p.box(PINE,.878*s,.46,.277,.095,.096,.57)
        p.box(PINE,.878*s,.233,.542,.077,.472,.085)
        cut(p, BRASS,.877*s,.475,.611,.083,.127)
    for i in range(-2,3):
        x=i*.29
        tile(p, PINE,x,.224,.568,.068,.436)
        cut(p, BRASS,x,.224,.584,.133,.203)
        cut(p, PINE,x,.224,.59,.079,.122)


def parapet(p):
    # A cornice for penthouses. The open middle keeps the category crest free.
    p.part('H_Parapet')
    p.box(WOOD,0,-.095,0,4,.204,.206)
    tile(p,IVORY,0,-.028,.113,4,.053)
    for s in (-1,1):
        p.box(PINE,s*1.411,.365,0,1.34,.098,.121)
        for i in range(5):
            x=s*(.832+i*.292)
            tile(p, DARK,x,.177,.04,.069,.405)
            cut(p,BRASS,x,.183,.054,.115,.157)
        p.box(PINE,s*2,.235,0,.154,.646,.146)
        cut(p,SUN,s*2,.538,.089,.126,.158)


def build(p):
    board(p)
    lantern(p)
    casement(p)
    parapet(p)
    joinery(p)


def joinery(p):
    # Small half-timbered gallery infill and hand-painted Cotswold medallion.
    p.part('H_Lace')
    for s in (-1,1):
        for i in range(3):
            x=s*(.176+.32*i)
            tile(p, IVORY,x,0,.037,.268,.322)
            cut(p, WOOD,x,0,.054,.143,.193)
            cut(p, SUN if i==1 else MOSS,x,0,.073,.081,.126)
        p.box(DARK,0,s*.233,.022,2,.083,.116)
    p.part('H_Arc')
    for s in (-1,1):
        p.box(WOOD,s*.35,.114,.019,.76,.112,.13,roll=-s*.359)
        tile(p,IVORY,s*.52,.021,.114,.15,.062)
    p.box(PINE,0,.224,.117,.325,.325,.109,roll=pi/4)
    cut(p,BRASS,0,.224,.183,.17,.17)
    cut(p,IVORY,0,.224,.189,.079,.082)
    p.part('H_Awning')
    for i in range(7):
        x=(i-3)*.272
        cloth=(0xCA4635 if i%2==0 else 0xFFF3CA)
        p.face(cloth,[(x-.136,-.138,.47),(x+.136,-.138,.47),(x+.136,.119,.017),(x-.136,.119,.017)])
        p.face(cloth,[(x-.136,-.137,.47),(x-.127,-.237,.47),(x,-.298,.47),
                      (x+.127,-.237,.47),(x+.136,-.137,.47)])
    tile(p,BRASS,0,-.139,.482,1.91,.032)
