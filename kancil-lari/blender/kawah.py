# Stage 4: kawah gunung berapi. Model berakhiran _api digambar tanpa bayangan supaya tampak menyala.
import math, random
from mathutils import Vector
from lowpoly import Model, mix, rgb
from umum import JALUR, baris, kerucut

BATU, BATU2, BATU3 = "#4d3d4b", "#8a6f7f", "#352a36"
API = ("#ff5a1c", "#ff8a24", "#ffc23a", "#ffe98a")


def karang(p, n, c):
    return mix(BATU, BATU2, n.z * .8 + .15)


def retakan(seed, isi, dasar=.12):
    """Pilih sebagian muka batu sebagai retakan menyala. Pemilihannya tetap untuk seed yang sama."""
    def nyala(c):
        x = math.sin(c.x * 91.7 + c.y * 47.3 + c.z * 71.1 + seed) * 4375.5
        return x - math.floor(x) < isi and c.z > dasar
    return (lambda p, n, c: None if nyala(c) else karang(p, n, c)), (lambda p, n, c: rgb(API[(0, 1, 1, 2)[int(abs(c.x * 7 + c.z * 5)) % 4]]) if nyala(c) else None)


# ---------- Rintangan ----------
N = 11
random.seed(5)
DALAM = [(math.cos(i * 6.2832 / N) * random.uniform(.88, 1.02), math.sin(i * 6.2832 / N) * random.uniform(1.0, 1.18)) for i in range(N)]
m = Model("retak", vary=.08)
for i in range(N):
    (x0, y0), (x1, y1) = DALAM[i], DALAM[(i + 1) % N]
    k = lambda x, y, f, z: (x * f, y * f, z)
    m.face([k(x0, y0, .96, .02), k(x1, y1, .96, .02), k(x1, y1, 1.07, .13), k(x0, y0, 1.07, .13)], BATU3, both=True)
    m.face([k(x0, y0, 1.07, .13), k(x1, y1, 1.07, .13), k(x1, y1, 1.2, .01), k(x0, y0, 1.2, .01)], BATU2, (0, 0, -5))
for a, r in ((.6, .17), (2.5, .2), (4.4, .15), (5.6, .19)):
    m.ico((math.cos(a) * 1.06, math.sin(a) * 1.18, .06), r, karang, 1, .15)
m.done()
m = Model("retak_api", vary=.05)
for i in range(N):
    (x0, y0), (x1, y1) = DALAM[i], DALAM[(i + 1) % N]
    m.face([(x0, y0, .05), (x1, y1, .05), (x1 * .62, y1 * .62, .05), (x0 * .62, y0 * .62, .05)], API[i % 2], (0, 0, -5))
    m.face([(x0 * .62, y0 * .62, .05), (x1 * .62, y1 * .62, .05), (0, 0, .07)], API[2 + i % 2], (0, 0, -5))
for x, y, r in ((-.4, .3, .13), (.3, -.45, .16), (.45, .4, .1), (-.2, -.5, .09)):
    m.ico((x, y, .07), (r, r, r * .7), API[3])
m.done()

m = Model("lengkung", ao=1.2, vary=.07)
for s in (-1, 1):
    m.tube([(s * 1.2, 0, -.05), (s * 1.12, .02, .8), (s * 1.16, 0, 1.6), (s * 1.02, 0, 2.3)], [.36, .27, .3, .36], karang, 6)
    m.ico((s * 1.24, -.3, .16), (.3, .26, .24), karang, 1, .15)
m.tube([(-1.25, 0, 2.0), (-.4, .04, 1.98), (.45, -.03, 1.96), (1.25, 0, 2.02)], [.44, .5, .47, .45], karang, 7, twist=.3)
for x, z, r in ((-.72, 1.33, .13), (-.2, 1.28, .16), (.32, 1.3, .15), (.78, 1.36, .12)):
    m.tube([(x, 0, z + .42), (x, 0, z)], [r * 1.5, .01], karang, 5)
m.done()
m = Model("lengkung_api", vary=.04)
for x, z in ((-.9, 2.25), (-.45, 2.1), (0, 2.2), (.45, 2.08), (.9, 2.2)):
    m.box((x, -.47, z - .18), (.46, .09, .1), API[1], (0, .5 if int(x * 9) % 2 else -.45, 0))
for x, z in ((-.2, 1.27), (.32, 1.29), (-.72, 1.32)):
    m.ico((x, 0, z), (.06, .06, .09), API[2])
m.done()

batu, api = retakan(2.0, .2)
for akhir, w in (("", batu), ("_api", api)):
    m = Model("bongkah" + akhir, vary=.05, seed="bongkah")
    m.ico((0, .05, .98), (.98, .82, 1.3), w, 2, .11, (0, 0, .3), 0)
    if not akhir:
        m.ico((-.76, -.5, .2), (.38, .34, .32), karang, 1, .12, (0, 0, 1), 0)
        m.ico((.74, -.46, .18), (.34, .3, .28), karang, 1, .12, (0, 0, 2), 0)
    m.done()

batu, api = retakan(7.0, .45, -9)
for akhir, w in (("", batu), ("_api", api)):
    m = Model("guling" + akhir, (0, 0, 1), vary=.05, seed="guling")
    m.ico((0, 0, 1), .99, w, 2, .07)
    m.done()

# ---------- Pemandangan ----------
m = Model("tiang", ao=1.5, vary=.07)
for x, y, h, r in ((0, 0, 3.4, .62), (.95, .35, 2.4, .55), (-.9, .3, 2.7, .56), (.42, -.85, 1.5, .5), (-.55, -.8, 1.1, .48), (.1, .95, 4.3, .56)):
    m.tube([(x, y, -.2), (x, y, h)], [r, r * .94], [BATU, "#5e4a5b"], 6, cap=BATU2, twist=.2)
m.done()

m = Model("pohon_mati", ao=1.5, vary=.07)
K = "#3a2c34"
m.tube([(0, 0, 0), (.08, 0, 1.2), (-.05, .05, 2.5), (.2, 0, 3.7)], [.3, .19, .14, .03], K, 5)
for z, a, l, u in ((1.5, .3, 1.3, .9), (2.0, 2.9, 1.2, .8), (2.5, 4.7, .9, .8), (2.9, .9, .8, .7), (1.1, 3.6, .7, .4)):
    p, q = (0, 0, z), (math.cos(a) * l * .6, math.sin(a) * l * .6, z + u * .45)
    e = (math.cos(a + .3) * l, math.sin(a + .3) * l, z + u)
    m.tube([p, q, e], [.09, .06, .012], K, 4)
m.done()

LUAR = [4.8, 5.3, 7.6, 8.4, 11, 16, 25]
XS = [-x for x in reversed(LUAR)] + JALUR + LUAR


def tinggi(x):
    e = abs(x)
    if e < 3:
        return 0
    if e < 4:
        return random.uniform(-.02, .05)
    return {4.8: random.uniform(.1, .3), 5.3: -.5, 7.6: -.5, 8.4: random.uniform(.2, .6), 11: random.uniform(.2, .9), 16: random.uniform(.6, 1.8), 25: random.uniform(1.5, 3.4)}[e]


def warna(x, j):
    e = abs(x)
    if 1.03 < e < 1.27:
        return "#4a3745"
    if e < 3.8:
        return "#7c6573" if e < 2.6 else "#6d5765"
    return "#5a4655" if e < 5 else BATU3 if e < 8.1 else ("#5a4655", "#4d3b49")[j % 2]


m = Model("jalan_kawah", vary=.055)
m.grid(XS, baris(8), tinggi, warna, lambda x: random.uniform(-.25, .25) if 3 < abs(x) < 5 else random.uniform(-.05, .05) if abs(x) in (1.27, 1.03) else 0)
m.done()

m = Model("lava", vary=.05)
for s in (-1, 1):
    X = [s * v for v in (4.9, 5.6, 6.4, 7.2, 8.1)]
    m.grid(X if s > 0 else X[::-1], baris(8), lambda x: 0, lambda x, j: random.choice((API[0], API[0], API[1], API[1], API[2], "#8f2616")))
m.done()

LELEH = {1: 0, 2: .15, 5: .1, 6: 0, 9: .2, 10: 0}


def berapi(p, n, c, i, j):
    s = n.dot(Vector((-.6, -.5, .6)))
    if i >= 3 or (j in LELEH and i >= 1 + (j % 3 == 0)):
        return mix(API[0], API[2], (c.z - 12) / 34)
    return mix(mix("#4a2c3f", "#7a4350", s), "#a8483a", .5 - p.z / 50)


m = kerucut("berapi", [(46, 0), (33, 9), (21, 22), (12.5, 36), (9, 39), (7.5, 34)], berapi, 14, .07, 0)
m.done()
