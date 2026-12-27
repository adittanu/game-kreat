# Stage 1: kebun Pak Tani.
import math, random
from lowpoly import Model, mix, rgb
from umum import JALUR, baris, geser_tepi

KAYU, KAYU2, BAMBU, BAMBU2 = "#a8703d", "#8a5a34", "#d8b95a", "#a98a35"

# ---------- Rintangan ----------
m = Model("karung", ao=.5, vary=.05)
for x, y, r in ((-.66, .02, .05), (.02, -.03, -.06), (.69, .03, .08)):
    m.ico((x, y, .26), (.36, .44, .27), "#ead6ab", 2, .05, (0, 0, r), 0)
    m.tube([(x - .22, y - .41, .3), (x + .22, y - .41, .3)], [.035, .035], "#d8433a", 4)
m.ico((-.3, 0, .56), (.34, .38, .2), "#dcc391", 1, .06)
m.tube([(-.3, .36, .56), (-.3, .52, .6)], [.07, .11], "#cdb27e", 5)
m.done()

m = Model("jemuran", vary=.05)
for s in (-1, 1):
    m.tube([(s * 1.12, 0, 0), (s * 1.1, 0, 1.3), (s * 1.12, 0, 2.62)], [.075, .07, .06], [BAMBU, BAMBU, BAMBU2], 6)
    m.tube([(s * 1.12, -.28, 2.42), (s * 1.12, .28, 2.42)], [.045, .045], BAMBU2, 5)
m.tube([(-1.12, 0, 2.42), (0, 0, 2.36), (1.12, 0, 2.42)], [.03, .03, .03], "#fff4dd", 4)


def y(x, z):
    return .06 * math.sin(x * 7 + z * 3)


def kain(x0, x1, z0, z1, nx, nz, warna):
    P = lambda i, j: (x0 + (x1 - x0) * i / nx, y(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz), z0 + (z1 - z0) * j / nz)
    for i in range(nx):
        for j in range(nz):
            m.face([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], warna(i, j), both=True)


kain(-1.0, -.3, 1.3, 2.4, 5, 6, lambda i, j: "#8b2f6b" if (i + j) % 2 else "#f3c64e")
kain(-.2, .38, 1.42, 2.38, 3, 5, lambda i, j: "#ffffff" if j % 2 else "#e23b31")
for s in (-1, 1):
    m.face([(.09 + s * .29, 0, 2.38), (.09 + s * .29, 0, 2.02), (.09 + s * .46, .03, 1.98), (.09 + s * .44, .02, 2.24)], "#e23b31", both=True)
kain(.56, 1.02, 1.92, 2.4, 2, 2, lambda i, j: "#2f78cc")
kain(.56, .77, 1.34, 1.94, 1, 3, lambda i, j: "#2f78cc")
kain(.81, 1.02, 1.34, 1.94, 1, 3, lambda i, j: "#2567b5")
m.done()

m = Model("jerami", ao=1.3, vary=.06)
m.tube([(0, 0, 0), (0, 0, .4), (0, 0, 1.3), (0, 0, 2.0), (.03, 0, 2.4)], [.94, 1.0, .78, .42, .08], ["#eec25a", "#dcab42", "#f5d57c"], 9)
for i in range(16):
    a = i * 1.9
    z = .25 + (i * .137) % 1 * 1.5
    r = .98 - max(0, z - .4) * .32
    m.leaf((math.cos(a) * r * .92, math.sin(a) * r * .92, z), a, .34, .05, .12, .2, "#f9e29a", 2)
m.tube([(0, 0, 2.2), (.05, 0, 2.85)], [.05, .04], KAYU2, 5)
m.done()

m = Model("orangan", vary=.05)
KOTAK = lambda p, n, c: rgb("#c8372f") if (int((c.z + 9) * 5.5) + int(math.atan2(c.y, c.x) * 1.92 + 9)) % 2 else rgb("#f2e6cf")
m.tube([(0, 0, 0), (0, 0, 1.2)], [.075, .07], KAYU2, 5)
m.tube([(0, 0, .72), (0, 0, 1.05), (0, 0, 1.4), (0, 0, 1.6)], [.46, .4, .36, .2], KOTAK, 8)
for i in range(9):
    a = i * .7
    m.leaf((math.cos(a) * .36, math.sin(a) * .36, .8), a, .22, .06, -.25, .1, "#f0c95e", 2)
for s in (-1, 1):
    m.tube([(s * .2, 0, 1.45), (s * .85, 0, 1.4)], [.17, .15], KOTAK, 6)
    for a in (-.5, 0, .5):
        m.tube([(s * .84, 0, 1.4), (s * 1.12, a * .3, 1.4 + a * .22)], [.05, .008], "#f0c95e", 4)
m.ico((0, 0, 1.84), (.29, .27, .28), "#f3dcab", 2)
for s in (-1, 1):
    m.ico((s * .11, -.245, 1.9), (.05, .03, .055), "#2b211c")
    m.box((s * .07, -.262, 1.725), (.09, .02, .03), "#2b211c", (0, s * .5, 0))
m.ico((0, -.28, 1.82), (.04, .04, .035), "#e6763a")
m.tube([(0, 0, 2.0), (0, .02, 2.2), (0, .05, 2.44)], [.62, .32, .02], ["#d9a94a", "#c9963a"], 10, cap="#94692c")
m.done()

m = Model("gerobak", ao=1, vary=.06)
m.box((0, 0, .92), (1.45, 1.35, .5), KAYU, top=1.12)
for z in (.84, 1.02):
    m.box((0, -.72, z), (1.56, .05, .09), KAYU2)
for s in (-1, 1):
    m.tube([(s * .82, -.05, .52), (s * .97, -.05, .52)], [.52, .52], "#6f4526", 12, cap="#c08a52")
    m.tube([(s * .8, -.05, .52), (s * 1.02, -.05, .52)], [.13, .13], "#5a3820", 8)
    m.tube([(s * .52, -.6, .8), (s * .52, -1.35, .42)], [.05, .045], KAYU2, 5)
for x, yy, z, r, c in ((-.45, -.3, 1.32, .33, "#8fd05a"), (.4, -.35, 1.32, .34, "#f08a2c"), (0, .25, 1.36, .36, "#f08a2c"), (-.5, .35, 1.3, .3, "#e8452f"),
                       (.52, .3, 1.3, .32, "#8fd05a"), (0, -.12, 1.68, .31, "#8fd05a"), (-.1, -.45, 1.4, .24, "#e8452f")):
    m.ico((x, yy, z), (r, r, r * .85), c, 1, .04)
    m.ico((x, yy, z + r * .82), .05, "#4f8a34")
m.done()

# ---------- Kebun di tepi jalan ----------
m = Model("kol", vary=.05)
for yy in (-1.15, 0, 1.15):
    x = random.uniform(-.12, .12)
    m.tube([(x, yy, 0), (x, yy, .2)], [.14, .46], ["#5aa548", "#74bd52"], 7, cap="#8fd05a")
    m.ico((x, yy, .3), (.27, .27, .22), "#b9e67c", 1, .06)
m.done()

m = Model("timunan", vary=.06)
for yy in (-1.5, .2):
    for s in (-1, 1):
        m.tube([(s * .5, yy, 0), (-s * .08, yy, 1.75)], [.035, .03], BAMBU, 3)
m.tube([(0, -1.7, 1.6), (0, 1.7, 1.6)], [.035, .035], BAMBU, 3)
for i in range(15):
    s = 1 if i % 2 else -1
    yy = -1.55 + i * .22
    z = random.uniform(.45, 1.45)
    x = s * (.5 - z * .3)
    w = random.uniform(.26, .36)
    m.face([(x, yy - w, z), (x + s * .1, yy, z - w * .9), (x, yy + w, z), (x - s * .1, yy, z + w * .8)], random.choice(("#58ad3f", "#7cc64b", "#469a3a")), both=True)
for i in range(4):
    s = 1 if i % 2 else -1
    yy = -1.2 + i * .8
    m.tube([(s * .36, yy, 1.02), (s * .4, yy, .8), (s * .38, yy, .52)], [.02, .085, .03], ["#4f9f2c", "#b9e35c"], 4)
m.done()

m = Model("jagung", vary=.06)
for i, yy in enumerate((-1.3, -.45, .4, 1.25)):
    x, h = random.uniform(-.2, .2), random.uniform(1.7, 2.1)
    m.tube([(x, yy, 0), (x, yy, h)], [.05, .025], "#8fb84a", 3)
    for k in range(5):
        a, z = k * 2.4 + i, .35 + k * .3
        dx, dy = math.cos(a), math.sin(a)
        m.face([(x, yy, z), (x + dx * .3 - dy * .07, yy + dy * .3 + dx * .07, z + .34), (x + dx * .66, yy + dy * .66, z + .1), (x + dx * .3 + dy * .07, yy + dy * .3 - dx * .07, z + .3)],
               random.choice(("#6fb845", "#8acb52")), both=True)
    m.tube([(x + .06, yy - .05, h * .55), (x + .13, yy - .1, h * .55 + .32)], [.07, .02], "#ffd34a", 5)
    m.tube([(x, yy, h - .02), (x, yy, h + .28)], [.05, .005], "#e8c86a", 3)
m.done()

m = Model("pagar", ao=.4, vary=.06)
for yy in (-1.7, 0):
    m.tube([(0, yy, 0), (0, yy, 1.0)], [.06, .055], BAMBU2, 5)
for z in (.45, .8):
    m.tube([(.02, -1.75, z), (.02, 1.7, z + .02)], [.045, .045], BAMBU, 4)
m.done()

m = Model("kerbau", ao=1, vary=.05)
AB, AB2 = "#7b7480", "#5f5966"
m.ico((0, -.1, 1.0), (.58, 1.05, .56), lambda p, n, c: mix(AB2, AB, n.z * .5 + .6), 2, .04)
for x, yy in ((-.33, .5), (.33, .5), (-.33, -.7), (.33, -.7)):
    m.tube([(x, yy, .8), (x, yy, .12)], [.17, .11], AB2, 5)
    m.tube([(x, yy, .13), (x, yy, 0)], [.12, .13], "#3c3742", 5)
m.ico((0, 1.12, 1.18), (.28, .42, .3), AB, 2)
m.ico((0, 1.45, 1.05), (.21, .17, .17), "#a79fab")
for s in (-1, 1):
    m.tube([(s * .2, 1.0, 1.38), (s * .55, .92, 1.44), (s * .72, .8, 1.7)], [.09, .065, .01], "#efe3cc", 5)
    m.ico((s * .24, 1.32, 1.26), (.045, .05, .05), "#17100d")
    m.ico((s * .42, 1.0, 1.22), (.17, .06, .09), AB2)
m.tube([(0, -1.08, 1.15), (0, -1.25, .85), (0, -1.22, .5)], [.05, .035, .07], AB2, 4)
m.done()

# ---------- Jalan ----------
PETAK = [4.6, 5.6, 7.0, 7.7, 9.1, 9.8, 11.2, 11.9, 13.3, 15, 19, 26]
XS = [-x for x in reversed(PETAK)] + JALUR + PETAK


def tinggi(x):
    e = abs(x)
    if e < 3:
        return 0
    if e < 4:
        return random.uniform(-.02, .04)
    if e < 5:
        return random.uniform(.06, .12)
    if e < 13.5:
        return (.2 if e in (5.6, 7.0, 7.7, 9.1, 9.8, 11.2, 11.9, 13.3) else .1) + random.uniform(-.03, .03)
    return random.uniform(.1, .45)


def warna(x, j):
    e = abs(x)
    if 1.03 < e < 1.27:
        return "#96603a"
    if e < 3.8:
        return "#bf8450" if e < 2.6 else "#b0763f"
    if e < 5.1:
        return "#a4cf55"
    if e < 13.3:
        return "#9a6b40" if any(a < e < b for a, b in ((5.6, 7.0), (7.7, 9.1), (9.8, 11.2), (11.9, 13.3))) else "#7d5433"
    return "#93c44e" if e < 17 else "#7eb348"


m = Model("jalan_kebun", vary=.045)
m.grid(XS, baris(6), tinggi, warna, geser_tepi)
m.done()
