# Stage 2: hutan.
import math, random
from lowpoly import Model, mix, rgb
from umum import JALUR, baris, geser_tepi

m = Model("batang", ao=.5, vary=.06)
m.tube([(-1.02, 0, .36), (-.4, .03, .38), (.4, -.02, .37), (1.02, 0, .36)], [.37, .35, .36, .38], "#8a5a34", 9, cap="#f0c98a")
for s in (-1, 1):
    m.tube([(s * 1.021, 0, .36), (s * 1.03, 0, .36)], [.2, .2], "#d9a25f", 9)
m.tube([(.45, 0, .6), (.62, -.05, .98)], [.09, .05], "#7a4d2b", 5, cap="#f0c98a")
m.ico((-.35, 0, .69), (.42, .27, .09), "#6fae3a", 1, .1)
m.leaf((.62, -.05, .96), 2.4, .4, .13, .1, .1, "#7cc142", 2)
m.leaf((.62, -.05, .96), .4, .35, .12, .15, .1, "#93d04d", 2)
m.done()

HB, HB2 = "#4f8f4a", "#2f6b45"


def kulit(p, n, c):
    return rgb("#e6dd9a") if n.z < -.2 else mix(HB, HB2, n.z)


m = Model("buaya", ao=.35, vary=.06)
m.tube([(0, -.5, .24), (0, 0, .28), (0, .6, .26), (.1, 1.1, .17), (.34, 1.6, .1)], [.3, .42, .34, .17, .02], kulit, 8, twist=.39)
m.tube([(0, -.42, .16), (0, -.9, .13), (0, -1.42, .12)], [.3, .23, .15], lambda p, n, c: rgb("#f08a7d") if n.z > .5 else kulit(p, n, c), 6)
for y, w in ((-.2, .15), (.1, .17), (.4, .15), (.7, .12), (1.0, .08)):
    z = .66 - abs(y - .05) * .25
    for s in (-1, 1):
        m.tube([(s * w, y, z - .12), (s * w, y + .05, z + .08)], [.08, .004], HB2, 4)
for x, y in ((-.42, -.2), (.42, -.2), (-.4, .55), (.4, .55)):
    s = 1 if x > 0 else -1
    m.tube([(x * .8, y, .22), (x + s * .2, y - .08, .05)], [.12, .09], HB, 5)
    m.ico((x + s * .22, y - .15, .05), (.13, .15, .05), HB2)
m.done()

m = Model("buaya_rahang", (0, -.45, .34), vary=.05)
m.tube([(0, -.42, .36), (0, -.9, .33), (0, -1.42, .28)], [.31, .22, .15], lambda p, n, c: rgb("#f08a7d") if n.z < -.5 else mix(HB, HB2, n.z), 6)
for s in (-1, 1):
    m.ico((s * .19, -.55, .64), .12, HB)
    m.ico((s * .2, -.63, .67), .085, "#ffe04a")
    m.ico((s * .2, -.7, .68), (.025, .03, .06), "#17100d")
    m.ico((s * .07, -1.38, .43), .045, HB2)
    for i in range(4):
        y = -.8 - i * .18
        w = .2 - i * .025
        m.tube([(s * w, y, .24), (s * w, y, .1)], [.045, .003], "#fffbe8", 4)
m.done()

m = Model("gerbang", vary=.06)
BB, BB2 = "#d8b95a", "#a98a35"
for s in (-1, 1):
    m.tube([(s * 1.02, 0, 0), (s * 1.02, 0, .85), (s * 1.02, 0, 1.7), (s * 1.02, 0, 2.55)], [.1, .09, .085, .08], [BB, BB, BB2], 6)
    for z in (.85, 1.7):
        m.tube([(s * 1.02, 0, z - .04), (s * 1.02, 0, z + .04)], [.115, .115], BB2, 6)
for z in (1.42, 1.86, 2.3):
    m.tube([(-1.15, -.08, z), (1.15, -.08, z + .03)], [.085, .08], [BB2, BB, BB], 6)
for i in range(7):
    x = -.87 + i * .29
    m.tube([(x, 0, 1.3), (x + .05, 0, 2.42)], [.05, .05], [BB, BB2], 5)
for i in range(11):
    m.leaf((random.uniform(-1, 1), -.14, random.uniform(1.5, 2.5)), -math.pi / 2 + random.uniform(-1, 1), .34, .17, .05, .2,
           random.choice(("#5cab35", "#7cc142", "#3f8f33")), 2)
m.done()


def lumut(p, n, c):
    return rgb("#7dbb45") if n.z > .5 and c.z > .9 else mix("#8b8f94", "#b9b6a8", n.z * .5 + .4)


m = Model("batu", ao=1.3, vary=.06)
m.ico((0, .05, 1.0), (.98, .8, 1.35), lumut, 2, .1, (0, 0, .4), 0)
m.ico((-.7, -.5, .25), (.42, .36, .36), lumut, 1, .12, (0, 0, 1), 0)
m.ico((.72, -.45, .2), (.34, .3, .3), lumut, 1, .12, (0, 0, 2), 0)
m.done()

m = Model("tunggul", ao=1.4, vary=.07)
m.tube([(0, 0, 0), (0, 0, .5), (.03, 0, 1.6), (0, 0, 2.35)], [.92, .66, .58, .62], ["#7d5231", "#946339"], 9, cap="#f0c98a")
for a in range(5):
    t = a * 1.257 + .3
    m.tube([(math.cos(t) * .55, math.sin(t) * .5, .55), (math.cos(t) * 1.05, math.sin(t) * .8, 0)], [.2, .12], "#7d5231", 5)
for x, z, r in ((-.35, 1.15, .24), (.2, .85, .2), (.02, 1.55, .17)):
    m.ico((x, -.66, z), (r, r * .8, r * .42), "#ef5a3c")
    m.tube([(x, -.5, z - .12), (x, -.66, z)], [.05, .06], "#fff0d8", 5)
m.leaf((.2, 0, 2.35), .5, .7, .2, .5, .3, "#7cc142", 3)
m.leaf((.1, 0, 2.35), 2.5, .6, .18, .55, .3, "#93d04d", 3)
m.done()

m = Model("jamur", ao=.4, vary=.05)
for x, y, h, r in ((0, 0, .85, .5), (.55, .2, .5, .32), (-.42, -.25, .38, .26)):
    m.tube([(x, y, 0), (x, y, h)], [r * .32, r * .24], "#fff0d8", 6)
    m.tube([(x, y, h - .05), (x, y, h + r * .35), (x, y, h + r * .62)], [r, r * .72, r * .2], "#ef4d3c", 8, cap="#ffe3c2")
    for a in (.4, 2.4, 4.4):
        m.ico((x + math.cos(a) * r * .72, y + math.sin(a) * r * .72, h + r * .3), r * .13, "#fff8ea")
m.done()

LUAR = [4.6, 6, 8, 11, 16, 24]
XS = [-x for x in reversed(LUAR)] + JALUR + LUAR


def tinggi(x):
    e = abs(x)
    return 0 if e < 3 else random.uniform(-.02, .04) if e < 4 else random.uniform(.08, .2) if e < 7 else random.uniform(.1, .6)


def warna(x, j):
    e = abs(x)
    return "#a9512f" if 1.03 < e < 1.27 else "#d2744a" if e < 2.6 else "#c4663f" if e < 3.8 else "#8abf45" if e < 4.8 else "#68a63f" if e < 9 else "#4f9040"


m = Model("jalan_hutan", vary=.045)
m.grid(XS, baris(8), tinggi, warna, geser_tepi)
m.done()
