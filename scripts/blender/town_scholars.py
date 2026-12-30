"""Four travelling scholars. Brims follow the head, tools follow the wrist."""
from math import sin, cos, pi, tau

AO = .065
GOLD, BUTTER, INK = 0xFFC359, 0xFFF0AE, 0x28203E
LEATHER, MAHOGANY, PAGE = 0xA44C30, 0x612931, 0xFFF3D6
STAR, BLUE, NAVY = 0xB7ECFF, 0x5959B3, 0x282B69
MINT, SEA, SKY = 0x63FFD5, 0x106466, 0x1DA6AE


def stud(p, x, y, z, r, c=GOLD):
    p.oval(c, x, y, z, r, r, r*.77, n=7, rings=4)


def star(p, x, y, z, r, c=BUTTER):
    points = [(x-sin(i*pi/4)*r*s, y+cos(i*pi/4)*r*s, z)
              for i in range(8) for s in [.38 if i%2 else 1]]
    for i in range(8):
        p.face(c, [points[i],points[(i+1)%8],(x,y,z+r*.32)])


def toque(p, cap, ribbon):
    p.loft(cap, [(0,.328,-.07,.723,.737),(-.04,.40,-.07,.81,.806),
                 (-.116,.65,-.076,.72,.699),(-.141,.811,-.05,.42,.43),
                 (-.128,.866,-.04,.12,.139)], n=17)
    p.post(ribbon,0,.393,-.049,.803,.097,.757,n=19)
    stud(p,-.133,.887,-.031,.076,ribbon)


def vega(p):
    p.part('S_Vega')
    # A swept, softly bent night-sky hat with a hanging north star.
    p.loft(NAVY,[(0,.283,-.068,.688,.68),(0,.314,-.064,.988,.941),
                 (0,.383,-.064,.966,.922),(0,.402,-.069,.761,.753)],n=21)
    p.loft(GOLD,[(0,.333,-.064,.999,.953),(0,.354,-.064,.994,.95)],n=21)
    p.loft(BLUE,[(0,.375,-.064,.767,.75),(0,.58,-.066,.696,.665),
                 (-.05,.81,-.085,.536,.526),(-.13,1.06,-.08,.328,.347),
                 (-.265,1.23,-.075,.214,.211),(-.45,1.307,-.07,.14,.123),
                 (-.67,1.27,-.025,.059,.065)],n=18)
    p.loft(NAVY,[(0,.426,-.064,.76,.74),(0,.601,-.066,.703,.663)],n=19)
    p.loft(GOLD,[(0,.585,-.066,.713,.682),(0,.612,-.066,.705,.666)],n=19)
    for s in (-1,1):
        p.ring(0x543333,.245*s,-.014,.647,.174,.019,n=22,sides=5)
        p.line(0x543333,.016,(s*.413,-.014,.647),(s*.674,.019,.137),5)
        stud(p,s*.428,.014,.648,.025)
    p.box(GOLD,0,.014,.659,.137,.029,.032)
    p.coin(GOLD,0,.525,.685,.151,.052,12)
    p.coin(NAVY,0,.525,.721,.12,.042,12)
    star(p,0,.525,.749,.103)
    for x,y,z,r in [(-.28,.835,.409,.069),(.184,.723,.49,.04),
                    (-.077,1.033,.292,.037),(.056,.907,.364,.071)]:
        star(p,x,y,z,r,STAR)
    p.line(GOLD,.014,(-.663,1.27,-.025),(-.677,1.039,.026))
    star(p,-.68,.967,.055,.139)
    p.part('S_Tablet')
    p.box(NAVY,0,0,0,.49,.596,.102,bevel=.041)
    p.box(GOLD,0,0,.04,.441,.545,.037,bevel=.017)
    for s in (-1,1):
        p.box(GOLD,.218*s,.267,.004,.075,.06,.106)
    star(p,0,0,-.052,.102)
    p.part('S_Screen')
    p.box(0x254997,0,0,.018,.393,.485,.023)
    pts=[(-.135,-.074,.043),(-.078,.09,.043),(.035,.022,.043),(.121,.145,.043)]
    for a,b in zip(pts,pts[1:]):
        p.line(STAR,.009,a,b,4)
    for x,y,z in pts:
        star(p,x,y,z,.035)
    for i in range(2):
        p.box(STAR,-.052*i,-.142-.048*i,.039,.278-.108*i,.014,.009)


def rigel(p):
    p.part('S_Rigel')
    # Turquoise sailor's hood with a stitched compass rose at the crown.
    toque(p,SEA,SKY)
    for s in (-1,1):
        p.oval(SEA,.685*s,.05,-.066,.131,.386,.328,-s*.088,n=10,rings=6)
        p.oval(GOLD,.681*s,.001,.238,.063,.084,.045,n=8,rings=4)
    p.coin(GOLD,0,.526,.694,.158,.064,12)
    p.coin(INK,0,.526,.732,.127,.038,12)
    star(p,0,.526,.756,.121,MINT)
    p.part('S_Chart')
    p.box(PAGE,0,0,0,.512,.506,.039)
    for s in (-1,1):
        p.line(LEATHER,.055,(-.314,.242*s,0),(.314,.242*s,0))
        p.line(GOLD,.036,(-.334,.242*s,0),(.334,.242*s,0))
    p.tube(SEA,.019,[(-.163,-.129,.036),(.014,-.043,.036),(-.011,.095,.036),(.151,.129,.036)])
    stud(p,-.163,-.129,.056,.031,MAHOGANY)
    star(p,.149,.128,.059,.065,0xE84E34)


def mira(p):
    p.part('S_Mira')
    toque(p,0x9D4466,0x662F56)
    for s in (-1,1):
        for i in range(3):
            p.oval(0x603A40,s*(.541+i*.04),-.047-i*.201,-.19,.154,.212,.208,
                   s*.18,n=8,rings=5)
        stud(p,s*.616,-.622,-.164,.079)
    for i in range(5):
        a=i*tau/5
        stud(p,.445+.095*cos(a),.523+.095*sin(a),.595,.073,PAGE)
    stud(p,.445,.523,.65,.083)
    p.part('S_Folio')
    p.box(PAGE,0,0,0,.413,.532,.124,bevel=.02)
    for s in (-1,1):
        p.box(0x873853,0,0,.068*s,.472,.584,.034,bevel=.016)
    p.box(LEATHER,-.218,0,0,.064,.58,.165,bevel=.023)
    p.box(GOLD,.032,.002,.097,.275,.411,.019)
    p.box(0x82394F,.032,.002,.109,.247,.383,.016)
    p.box(0xCB3864,.076,-.283,0,.047,.156,.024)
    star(p,.032,.027,.13,.1)


def lyra(p):
    p.part('S_Lyra')
    toque(p,0xD85F28,MAHOGANY)
    # Double amber lenses, a brass hinge and a rolled-up maker's visor.
    for s in (-1,1):
        p.coin(MAHOGANY,s*.227,.472,.664,.212,.147)
        p.coin(GOLD,s*.227,.472,.748,.188,.049)
        p.coin(0x276070,s*.227,.472,.789,.143,.049)
        p.oval(STAR,s*.227-.043,.53,.825,.031,.063,.018,-.81,n=6,rings=4)
    p.box(GOLD,0,.493,.738,.129,.06,.034)
    p.part('S_Hammer')
    p.post(LEATHER,0,0,0,.055,.772,.073,9)
    p.post(GOLD,0,-.351,0,.076,.073,.081,9)
    p.box(0x513848,0,.279,0,.488,.191,.209,bevel=.048)
    for s in (-1,1):
        p.box(GOLD,.219*s,.279,0,.112,.22,.231,bevel=.036)
    stud(p,0,.289,.122,.059)


def build(p):
    for fn in (vega,rigel,mira,lyra):
        fn(p)
