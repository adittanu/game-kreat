# Model yang dipakai di lebih dari satu stage: koin, garis finis, tanaman, gunung jauh, dan awan.
import math, random
from mathutils import Vector
from lowpoly import Model, daun, mix, rgb

# ---------- Koin ----------
m = Model("koin", vary=.02)
m.tube([(0, -.055, 0), (0, .055, 0)], [.38, .38], "#c97a0e", 14, cap="#ffcf33")
m.tube([(0, -.075, 0), (0, .075, 0)], [.26, .26], "#e59a16", 14, cap="#ffe88a")
m.tube([(0, -.092, 0), (0, .092, 0)], [.13, .13], "#d98a12", 4, cap="#fff8d2")
m.done()

# ---------- Garis finis ----------
BATA, BATA2, KREM = "#cc6243", "#ad4a31", "#f5e2b4"
m = Model("gapura", ao=1.5, vary=.05)
for s in (-1, 1):
    x = s * 4.45
    for z0, z1, w, c in ((0, .45, 1.6, KREM), (.45, 2.4, 1.15, BATA), (2.4, 2.65, 1.45, KREM), (2.65, 4.3, 1.0, BATA2),
                         (4.3, 4.55, 1.35, KREM), (4.55, 5.1, .85, BATA), (5.1, 5.28, 1.05, KREM), (5.28, 5.9, .55, BATA2)):
        m.box((x, 0, (z0 + z1) / 2), (w, w * .85, z1 - z0), c, top=.96)
    m.box((x, -.52, 1.45), (.5, .1, 1.1), KREM)
    m.box((x, .52, 1.45), (.5, .1, 1.1), KREM)
    m.tube([(x, 0, 5.85), (x, 0, 7.1)], [.045, .035], "#d8b95a", 4)
    m.face([(x, 0, 7.05), (x + .95, 0, 7.0), (x + .95, 0, 6.72), (x, 0, 6.76)], "#e0322b", both=True)
    m.face([(x, 0, 6.76), (x + .95, 0, 6.72), (x + .95, 0, 6.42), (x, 0, 6.47)], "#ffffff", both=True)
K, B = 12, 2


def kain(i, j):
    t = i / K * 2 - 1
    return Vector((t * 3.95, .06 * math.sin(i * 1.3), 4.62 - j * .58 - .34 * (1 - t * t)))


for i in range(K):
    for j in range(B):
        m.face([kain(i, j), kain(i + 1, j), kain(i + 1, j + 1), kain(i, j + 1)], "#ffffff" if (i + j) % 2 else "#1c2320", both=True)
m.tube([kain(i, 0) for i in range(0, K + 1, 2)], [.06] * 7, "#e0322b", 5)
m.tube([kain(i, 2) for i in range(0, K + 1, 2)], [.05] * 7, "#e0322b", 5)
m.done()

m = Model("umbul", ao=1, vary=.05)
m.tube([(0, 0, 0), (0, 0, 2.6), (.12, 0, 4.0), (.5, 0, 4.7)], [.055, .05, .035, .015], "#d8b95a", 5)
for i in range(7):
    z0, z1 = 4.1 - i * .42, 4.1 - (i + 1) * .42
    w0, w1 = .62 - i * .06, .62 - (i + 1) * .06
    y = lambda k: .07 * math.sin(k * 1.4)
    m.face([(.1, 0, z0), (.1 + w0, y(i), z0 - .05), (.1 + w1, y(i + 1), z1 - .05), (.1, 0, z1)],
           ("#e0322b", "#fffaf0", "#f6b52e")[i % 3], both=True)
m.done()

# ---------- Tanaman ----------
m = Model("pohon", ao=3.2, vary=.05)
m.tube([(0, 0, 0), (0, 0, .7), (.15, 0, 3.2), (0, .1, 5.2)], [.62, .34, .26, .2], "#8d6b4a", 7)
for a in range(4):
    t = a * 1.57 + .5
    m.tube([(math.cos(t) * .2, math.sin(t) * .2, 1.2), (math.cos(t) * 1.0, math.sin(t) * 1.0, 0)], [.16, .1], "#7d5d3e", 4)
m.ico((0, 0, 5.9), (2.1, 2.0, 1.25), daun("#1f6b3c", "#58ab3f"), 2, .09)
m.ico((-1.1, .5, 5.0), (1.35, 1.3, .85), daun("#1b6038", "#4b9d3c"), 1, .1)
m.ico((1.2, -.4, 5.2), (1.3, 1.25, .8), daun("#1b6038", "#4b9d3c"), 1, .1)
m.ico((.2, .2, 7.0), (1.25, 1.2, .85), daun("#2f7f3f", "#86c645"), 1, .08)
m.done()

m = Model("kelapa", ao=2.5, vary=.05)
P = [(0, 0, 0), (.12, 0, 1.4), (.4, 0, 2.9), (.85, 0, 4.4), (1.35, 0, 5.6)]
m.tube(P, [.3, .2, .17, .15, .13], ["#b08c62", "#9a7750"], 6)
for i in range(9):
    m.leaf((1.35, 0, 5.6), i * .698, 2.5 + .3 * (i % 2), .36, 1.0 - .5 * (i % 2), 1.9, "#3f9440", 4, .55, "#9ace4a")
for a in (0, 2.1, 4.2):
    m.ico((1.35 + .22 * math.cos(a), .22 * math.sin(a), 5.42), .17, "#8a5a2c")
m.done()

m = Model("pisang", ao=1.5, vary=.05)
m.tube([(0, 0, 0), (0, 0, 1.0), (.05, 0, 1.9)], [.22, .17, .12], ["#9db85a", "#86a34a"], 6)
for i in range(7):
    m.leaf((.05, 0, 1.85), i * .9, 1.75, .36, 1.35 - .12 * i, 1.35, "#4ba33d", 4, .3, "#b2dc55")
m.tube([(.1, -.1, 1.8), (.3, -.4, 1.75), (.36, -.5, 1.3)], [.06, .13, .16], "#f2cf3c", 6)
m.ico((.37, -.52, 1.12), (.09, .09, .17), "#8c2f55")
m.done()

m = Model("semak", ao=.8, vary=.05)
m.ico((0, 0, .42), (.85, .75, .6), daun("#2a7a3d", "#74b941"), 1, .1, flat=0)
m.ico((.65, .2, .3), (.55, .5, .45), daun("#2a7a3d", "#8dcb4a"), 1, .1, flat=0)
for i in range(6):
    t = i * 1.05
    m.ico((math.cos(t) * .6, math.sin(t) * .55, .72), .085, "#ff5d73")
m.done()

m = Model("pakis", vary=.06)
for i in range(7):
    m.leaf((0, 0, .05), i * .9, .95, .15, .8, .75, "#3d9a3f", 3, .3, "#a8db52")
m.done()

m = Model("rumput", vary=.06)
for i in range(5):
    t = i * 1.257
    m.face([(math.cos(t) * .1 - .05, math.sin(t) * .1, 0), (math.cos(t) * .1 + .05, math.sin(t) * .1, 0),
            (math.cos(t) * .26, math.sin(t) * .26, .42 + .1 * (i % 2))], "#8fce46", both=True)
m.done()

m = Model("gubuk", ao=1.2, vary=.06)
for x in (-1.1, 1.1):
    for y in (-.9, .9):
        m.tube([(x, y, 0), (x, y, 2.3)], [.09, .08], "#a07a45", 5)
m.tube([(0, -1.15, .85), (0, 1.15, .85)], [1.0, 1.0], "#c79a55", 4, twist=.785)
A, B = 1.75, 1.5
top = [(0, -.8, 3.5), (0, .8, 3.5)]
E = [(-A, -B, 2.05), (A, -B, 2.05), (A, B, 2.05), (-A, B, 2.05)]
for f in ([E[0], E[1], top[0]], [E[1], E[2], top[1], top[0]], [E[2], E[3], top[1]], [E[3], E[0], top[0], top[1]], E):
    m.face(f, "#d9a441", (0, 0, 2.6))
m.done()

# ---------- Latar jauh, bayangannya sudah menyatu di warna ----------


def lereng(p, n, c):
    s = n.dot(Vector((-.6, -.5, .6)))
    return mix(mix("#4f8f93", "#8fc4a8", s), "#f3e2b3", .55 - p.z / 60)


def kerucut(name, R, warna, S=14, jit=.09, puncak=.7):
    m = Model(name, vary=.015)
    rr = [[(r * (1 + random.uniform(-jit, jit))) for _ in range(S)] for r, _ in R]
    for i in range(len(R) - 1):
        for j in range(S):
            def pt(i, j):
                t = 2 * math.pi * (j % S) / S
                return Vector((rr[i][j % S] * math.cos(t), rr[i][j % S] * math.sin(t), R[i][1] + (0 if i < len(R) - 1 else (j % 3) * puncak)))
            m.face([pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)], (lambda p, n, c, i=i, j=j: warna(p, n, c, i, j)), (0, 0, R[i][1]))
    return m


kerucut("gunung", [(34, 0), (24, 7), (14, 17), (7, 27), (4.2, 32)], lambda p, n, c, i, j: lereng(p, n, c)).done()

m = Model("awan", vary=.01)
for x, z, r in ((0, 0, 3), (3, -.4, 2.3), (-3, -.5, 2.1), (5.2, -.9, 1.4), (-5, -1, 1.3)):
    m.ico((x, 0, z), (r * 1.2, r * .7, r * .75), lambda p, n, c: mix("#bfe0cf", "#ffffff", n.z * .6 + .55), 2, .04, flat=-1.2)
m.done()


# ---------- Bentuk jalan ----------
JALUR = [-3.7, -2.4, -1.27, -1.03, 0, 1.03, 1.27, 2.4, 3.7]


def geser_tepi(x):
    e = abs(x)
    return random.uniform(-.22, .22) if 3 < e < 5 else random.uniform(-.05, .05) if e in (1.27, 1.03) else 0


def baris(n, panjang=12):
    return [i * panjang / n for i in range(n + 1)]
