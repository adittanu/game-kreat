# Stage 3: pantai saat matahari hampir terbenam. Jalurnya jembatan papan di atas pasir, lautnya di kanan.
import math, random
from mathutils import Vector
from lowpoly import Model, mix, rgb

BAMBU, BAMBU2 = "#d8b95a", "#a98a35"

# ---------- Rintangan ----------
KEP, KEP2 = "#ff5a36", "#d63a22"
m = Model("kepiting", ao=.3, vary=.05)
m.ico((0, 0, .36), (.54, .36, .25), lambda p, n, c: rgb("#ffe0bd") if n.z < -.3 else mix(KEP, KEP2, .3 - n.z), 2)
for s in (-1, 1):
    m.tube([(s * .15, -.18, .5), (s * .18, -.24, .74)], [.04, .035], KEP2, 5)
    m.ico((s * .18, -.25, .79), .09, "#ffffff")
    m.ico((s * .18, -.325, .8), .045, "#17100d")
    m.tube([(s * .42, -.1, .36), (s * .74, -.26, .42), (s * .84, -.44, .56)], [.09, .075, .08], KEP, 5)
    m.ico((s * .84, -.5, .64), (.17, .15, .16), KEP)
    m.tube([(s * .92, -.54, .72), (s * .9, -.6, .98)], [.09, .005], KEP2, 5)
    m.tube([(s * .74, -.54, .72), (s * .8, -.6, .94)], [.07, .005], KEP2, 5)
    for i in range(3):
        y = -.02 + i * .16
        m.tube([(s * .4, y, .32), (s * .78, y + .08, .36), (s * .92, y + .12, .0)], [.055, .045, .012], KEP2, 4)
m.done()

m = Model("tong", (0, 0, .46), vary=.05)
m.tube([(-.95, 0, .46), (-.5, 0, .46), (0, 0, .46), (.5, 0, .46), (.95, 0, .46)], [.36, .44, .46, .44, .36], ["#b5713c", "#a4632f", "#c27e46"], 12, cap="#d99a5c")
for x, r in ((-.86, .4), (-.45, .465), (.45, .465), (.86, .4)):
    m.tube([(x - .05, 0, .46), (x + .05, 0, .46)], [r, r], "#4c5260", 12)
for s in (-1, 1):
    m.box((s * .952, 0, .46), (.02, .1, .5), "#8a5a34")
m.done()

m = Model("jaring", vary=.05)
for s in (-1, 1):
    m.tube([(s * 1.12, 0, 0), (s * 1.1, 0, 1.3), (s * 1.12, 0, 2.66)], [.085, .08, .07], ["#8c5f42", "#7a5038"], 6)
m.tube([(-1.16, 0, 2.46), (0, 0, 2.38), (1.16, 0, 2.46)], [.05, .05, .05], "#8c5f42", 5)
BIRU = "#1f8f9c"
for i in range(-5, 12):
    for s in (-1, 1):
        a0, a1 = -1.05 + i * .2, -1.05 + i * .2 + 1.0
        z0, z1 = 1.4, 2.4
        if a0 < -1.05:
            z0, a0 = z0 + (-1.05 - a0), -1.05
        if a1 > 1.05:
            z1, a1 = z1 - (a1 - 1.05), 1.05
        if a1 - a0 < .05:
            continue
        w = .022
        m.face([(s * (a0 - w), .02 * s, z0), (s * (a0 + w), .02 * s, z0), (s * (a1 + w), .02 * s, z1), (s * (a1 - w), .02 * s, z1)], BIRU, both=True)
m.tube([(-1.08, 0, 1.38), (0, .04, 1.32), (1.08, 0, 1.38)], [.05, .06, .05], BIRU, 5)
for i in range(5):
    x = -.88 + i * .44
    m.ico((x, 0, 2.42), (.13, .13, .13), "#ff7a35" if i % 2 else "#fff3df")
    m.ico((x, 0, 1.36), (.085, .085, .085), "#ff7a35")
for x, z, c in ((-.45, 1.82, "#ffd23e"), (.5, 1.98, "#ff6f91")):      # bintang laut yang tersangkut
    for k in range(5):
        a = k * 1.257 + .3
        m.tube([(x, -.06, z), (x + math.cos(a) * .2, -.06, z + math.sin(a) * .2)], [.075, .015], c, 4)
m.done()

m = Model("selancar", ao=.6, vary=.03)
for x, miring, h, a, b in ((-.66, -.1, 1.22, "#ff4f7b", "#fff3df"), (.02, .03, 1.32, "#ffd23e", "#ff7a35"), (.68, .1, 1.18, "#2fc0c9", "#fff3df")):
    def papan(p, n, c, a=a, b=b, h=h):
        t = c.z / (h * 2)
        return rgb(b) if .42 < t < .5 or .54 < t < .58 or t > .86 else rgb(a)
    m.ico((x, 0, h - .06), (.32, .1, h), papan, 3, 0, (0, miring, 0), 0)
m.ico((0, 0, 0), (1.05, .34, .16), "#f7dfa6", 1, .1, flat=0)
m.done()

m = Model("peti", ao=.8, vary=.05)
KY, KY2, IKAN = "#c98d52", "#a26c3a", "#8fd0dc"
for x, y, z, r in ((-.52, 0, .32, .04), (.52, .03, .32, -.05), (-.46, .02, .97, -.06), (.5, 0, .97, .05), (.02, 0, 1.62, .12)):
    m.box((x, y, z), (.94, .86, .62), KY, (0, 0, r))
    for dz in (-.17, .1):
        m.box((x, y - .44, z + dz), (.98, .05, .12), KY2, (0, 0, r))
for x, a in ((-.2, .4), (.12, -.3), (.3, .9)):
    m.ico((x, -.1, 2.02), (.28, .11, .11), lambda p, n, c: mix("#5a9fb5", "#e9f7f5", .6 - n.z), 1, 0, (0, -.35, a))
    m.box((x - math.cos(a) * .3, -.1 - math.sin(a) * .3, 1.93), (.16, .04, .2), IKAN, (0, .3, a))
m.done()

# ---------- Pemandangan ----------
m = Model("payung", ao=.5, vary=.03)
m.tube([(0, 0, 0), (.16, 0, 2.7)], [.05, .045], "#fff3df", 5)
for i in range(10):
    a, b = i * .6283, (i + 1) * .6283
    P = lambda r, z, t: (.16 + math.cos(t) * r, math.sin(t) * r, z)
    c = "#ff5a5f" if i % 2 else "#fff8ea"
    m.face([P(1.6, 2.1, a), P(1.6, 2.1, b), P(.9, 2.55, b), P(.9, 2.55, a)], c, both=True)
    m.face([P(.9, 2.55, a), P(.9, 2.55, b), (.16, 0, 2.75)], c, both=True)
m.box((1.0, -.2, .05), (.85, 1.9, .04), "#2fb5c4")
m.box((1.0, -.2, .056), (.3, 1.9, .04), "#fff3df")
m.ico((-.75, .5, .26), .26, lambda p, n, c: rgb(("#ff7a35", "#fff8ea", "#ffd23e")[int((math.atan2(c.y - .5, c.x + .75) + 3.2) * .95) % 3]), 2)
m.done()

m = Model("perahu", vary=.04)
S = [(-2.3, .03, .75, 1.15), (-1.5, .4, .2, .72), (-.4, .56, .05, .62), (.7, .55, .05, .62), (1.7, .38, .22, .74), (2.5, .03, .8, 1.25)]
for (y0, w0, b0, t0), (y1, w1, b1, t1) in zip(S, S[1:]):
    for s in (-1, 1):
        m.face([(s * w0, y0, t0), (s * w1, y1, t1), (s * w1 * .9, y1, t1 - .2), (s * w0 * .9, y0, t0 - .2)], "#e23b31", both=True)
        m.face([(s * w0 * .9, y0, t0 - .2), (s * w1 * .9, y1, t1 - .2), (0, y1, b1), (0, y0, b0)], "#fff8ea", both=True)
for y in (-.7, .9):
    m.tube([(-1.5, y, .3), (-.6, y, .72), (.6, y, .72), (1.5, y, .3)], [.05] * 4, "#d8b95a", 4)
for s in (-1, 1):
    m.tube([(s * 1.5, -1.5, .25), (s * 1.5, 1.6, .25)], [.09, .08], "#2f86e0", 5)
m.tube([(0, .4, .4), (0, .4, 3.7)], [.06, .04], "#a26c3a", 5)
for i in range(5):
    f0, f1 = i / 5, (i + 1) / 5
    A = lambda f: Vector((.03, .45, 3.6)).lerp(Vector((.03, .45, 1.0)), f)
    B = lambda f: Vector((.03, .45, 3.6)).lerp(Vector((.5, -1.7, 1.1)), f)
    m.face([A(f0), B(f0), B(f1), A(f1)] if i else [A(0), B(f1), A(f1)], ("#ff7a35", "#fff3df")[i % 2], both=True)
m.done()

# ---------- Jembatan papan dan pasir ----------
m = Model("jalan_pantai", vary=.05)
PX = [-3.55, -2.4, -1.22, -1.08, 0, 1.08, 1.22, 2.4, 3.55]
YS = [v for i in range(12) for v in (i, i + .93)] + [12]


def papan(x, j):
    if j % 2:
        return "#5e4436"
    return "#8a614a" if 1.08 < abs(x) < 1.22 else ("#b98c6c", "#ad7f60", "#c29878")[(j // 2) % 3]


m.grid(PX, YS, lambda x: 0, papan)
for s in (-1, 1):
    m.face([(s * 3.55, 0, 0), (s * 3.55, 12, 0), (s * 3.6, 12, -.3), (s * 3.6, 0, -.3)], "#6d4f3d", (0, 6, -.2))
    for i in range(4):
        m.tube([(s * 3.62, i * 3 + 1.5, -.4), (s * 3.62, i * 3 + 1.5, .34)], [.13, .12], "#7d5b46", 6, cap="#d6ad86")
KIRI = [-26, -18, -12, -8, -5.5, -3.5]
KANAN = [3.5, 4.3, 5.2, 6.3, 8, 11, 16]


def pasir(x):
    if x > 0:
        return {3.5: -.14, 4.3: -.13, 5.2: -.22, 6.3: -.5, 8: -1, 11: -1.8, 16: -3}[x] + (random.uniform(-.03, .03) if x < 6 else 0)
    return {-3.5: -.14, -5.5: -.05, -8: .2, -12: .55, -18: 1.1, -26: 1.7}[x] + random.uniform(-.06, .06) * min(3, -x / 4)


def warna(x, j):
    if x > 0:
        return "#fbe3b0" if x < 4.2 else "#e9c388" if x < 5.7 else "#c79b68"
    return "#fbe3b0" if x > -10 else "#d9cf82" if x > -15 else "#9fc061"


m.grid(KIRI, [0, 2, 4, 6, 8, 10, 12], pasir, warna)
m.grid(KANAN, [0, 2, 4, 6, 8, 10, 12], pasir, warna)
m.done()

LX = [4.7, 6, 8, 11, 15, 21, 30, 44, 65, 95]
m = Model("laut", vary=.05)
m.grid(LX, [0, 2.4, 4.8, 7.2, 9.6, 12], lambda x: random.uniform(-.1, .12) if 6 < x < 60 else 0,
       lambda x, j: mix(mix("#a8efe0", "#2fb3bf", (x - 5) / 9), "#1f7fa6", (x - 14) / 40))
m.done()

m = Model("buih", vary=.02)
N = 12
A = [(8.0 + random.uniform(-.2, .2), 8.62 + random.uniform(-.12, .3)) for _ in range(N)]
A.append(A[0])
for i in range(N):
    (a0, b0), (a1, b1) = A[i], A[i + 1]
    m.face([(a0, i, 0), (b0, i, 0), (b1, i + 1, 0), (a1, i + 1, 0)], "#ffffff", (8, i, -9))
m.done()
