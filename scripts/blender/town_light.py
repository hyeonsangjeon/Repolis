"""Jewel lights clipped to the striped canopies on the market square."""
from math import cos, pi, sin

from town_celestial import GOLD, SUN, BRONZE, TEAL, PEACH, star

AO=.055


def build(p):
    p.part('D_Festoon')
    path = []
    for i in range(11):
        t = i/10
        x = (t-.5)*2.46
        y = .081 - .188*sin(t*pi)
        path.append((x, y, 0))
        if not i%2:
            p.post(BRONZE, x, y-.056, 0, .038, .099, n=5)
            p.post(TEAL, x, y-.109, 0, .072, .06, n=6)
            p.oval(PEACH if i%4 else SUN,x,y-.191,0,.079,.099,.079,n=7,rings=4)
        elif i==5:
            p.post(GOLD, x, y-.11, 0, .018, .22, n=4)
            star(p,x,y-.277,0,.149,SUN,5)
    p.tube(0x714024,.018,path,n=4)
