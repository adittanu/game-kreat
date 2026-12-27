# Tokoh yang bisa dimainkan dan Pak Tani. Tiap bagian tubuh dipisah supaya bisa digerakkan di game.
# Awalan nama: k = Kancil, o = Oyen, a = Jago, d = Komo, t = Pak Tani.
import math, random
from mathutils import Vector
from lowpoly import Model, mix, rgb

HITAM, PUTIH = "#17100d", "#ffffff"

# ---------- Kancil ----------
BULU, PUNGGUNG, KRIM, GELAP = "#c9793a", "#8f4a20", "#fbe6c2", "#3a2016"


def bulu(p, n, m):
    if n.z < -.35:
        return rgb(KRIM)
    return mix(BULU, PUNGGUNG, (n.z - .1) * 1.1)


m = Model("k_badan", (0, 0, .62), vary=.03)
m.ico((0, -.2, .84), (.31, .36, .31), bulu, 2)
m.ico((0, .2, .86), (.27, .36, .28), bulu, 2)
m.tube([(0, .3, .9), (0, .5, 1.24)], [.2, .14], lambda p, n, c: rgb(KRIM) if n.y > .45 else rgb(BULU), 7)
m.done()

m = Model("k_kepala", (0, .46, 1.2), vary=.03)
m.ico((0, .58, 1.42), (.25, .29, .23), lambda p, n, c: rgb(KRIM) if n.z < -.45 else mix(BULU, PUNGGUNG, n.z * .8), 2)
m.tube([(0, .74, 1.38), (0, 1.0, 1.31)], [.155, .085], lambda p, n, c: rgb(KRIM) if n.z < -.2 else rgb(BULU), 7)
m.ico((0, 1.01, 1.34), (.06, .045, .05), GELAP)
for s in (-1, 1):
    m.ico((s * .205, .72, 1.47), (.06, .075, .085), HITAM)
    m.ico((s * .232, .754, 1.502), .025, PUTIH)
    m.tube([(s * .15, .5, 1.58), (s * .27, .46, 1.76), (s * .33, .44, 1.9)], [.07, .1, .012], PUNGGUNG, 5)
    m.tube([(s * .165, .535, 1.61), (s * .275, .515, 1.76), (s * .325, .47, 1.86)], [.04, .062, .008], "#f0a98c", 4)
m.done()

for name, x, y in (("k_dki", -.15, .33), ("k_dka", .15, .33), ("k_bki", -.17, -.3), ("k_bka", .17, -.3)):
    m = Model(name, (x, y, .72), vary=.03)
    k = 0 if y > 0 else -.07
    m.tube([(x, y, .78), (x, y + k, .42), (x, y, .1)], [.115, .062, .045], BULU, 5)
    m.tube([(x, y, .11), (x, y + .03, 0)], [.055, .065], GELAP, 5)
    m.done()

m = Model("k_ekor", (0, -.5, .98), vary=.03)
m.tube([(0, -.48, .96), (0, -.64, 1.08), (0, -.72, 1.24)], [.05, .1, .01], lambda p, n, c: rgb(PUTIH) if n.y < 0 else rgb(PUNGGUNG), 5)
m.done()

m = Model("k_syal", (0, .34, 1.08), vary=.04)
m.tube([(0, .33, 1.0), (0, .4, 1.13)], [.235, .2], "#e8332c", 8)
for s in (-1, 1):
    m.leaf((s * .05, .2, 1.14), -math.pi / 2 + s * .35, .5, .1, .12, .2, "#e8332c", 3, .1, "#b81f22")
m.done()

m = Model("k_bakul", (0, -.16, 1.08), vary=.09)
m.tube([(0, -.16, 1.05), (0, -.17, 1.2), (0, -.18, 1.36)], [.2, .25, .28], ["#e6b566", "#cf9646"], 10, cap="#6b4320")
for x, y, a in ((-.1, -.2, -.25), (.1, -.13, .2), (.02, -.28, .05)):
    m.tube([(x, y, 1.2), (x + a * .5, y, 1.5), (x + a * .7, y, 1.6)], [.075, .07, .02], ["#5fae2e", "#a5d94f"], 6)
m.done()

# ---------- Oyen, kucing oranye ----------
OREN, LORENG, SUSU = "#f58f2e", "#cc5a17", "#fff3df"


def oren(p, n, c):
    if n.z < -.3:
        return rgb(SUSU)
    return rgb(LORENG) if math.sin(c.y * 19 + 1) > .35 and n.z > -.05 else rgb(OREN)


m = Model("o_badan", (0, 0, .56), vary=.03)
m.ico((0, -.22, .74), (.31, .4, .3), oren, 2)
m.ico((0, .2, .76), (.28, .36, .29), oren, 2)
m.ico((0, .42, .78), (.19, .16, .2), SUSU, 1)
m.done()

m = Model("o_kepala", (0, .4, .98), vary=.03)


def muka(p, n, c):
    if c.z < 1.17 and c.y > .55:
        return rgb(SUSU)
    return rgb(LORENG) if n.z > .35 and math.sin(c.x * 30 + 1.57) > .25 else rgb(OREN)


m.ico((0, .56, 1.24), (.37, .31, .31), muka, 2)
for s in (-1, 1):
    m.ico((s * .08, .845, 1.13), (.11, .08, .08), SUSU)
    m.tube([(s * .23, .52, 1.42), (s * .3, .5, 1.75)], [.15, .004], OREN, 4, twist=.785)
    m.tube([(s * .235, .575, 1.44), (s * .295, .54, 1.67)], [.09, .004], "#ff9f9f", 4, twist=.785)
    m.ico((s * .165, .825, 1.28), (.08, .045, .095), "#d9f06a")
    m.ico((s * .16, .862, 1.28), (.036, .02, .082), HITAM)
    m.ico((s * .135, .88, 1.32), .018, PUTIH)
m.ico((0, .925, 1.17), (.045, .03, .032), "#e8607a")
m.done()

for name, x, y in (("o_dki", -.16, .33), ("o_dka", .16, .33), ("o_bki", -.18, -.36), ("o_bka", .18, -.36)):
    m = Model(name, (x, y, .64), vary=.03)
    k = 0 if y > 0 else -.05
    m.tube([(x, y, .7), (x, y + k, .38), (x, y, .1)], [.13, .085, .07], [OREN, OREN, LORENG], 6)
    m.ico((x, y + .03, .075), (.095, .125, .075), SUSU)
    m.done()

m = Model("o_ekor", (0, -.56, .84), vary=.03)
P = [(0, -.54, .82), (0, -.72, .98), (0, -.82, 1.2), (0, -.8, 1.42), (0, -.68, 1.6), (0, -.55, 1.66)]
R = [.075, .08, .08, .08, .075, .02]
for i in range(5):
    m.tube(P[i:i + 2], R[i:i + 2], OREN if i % 2 == 0 else LORENG, 6)
m.done()

m = Model("o_syal", (0, .4, .98), vary=.03)
m.tube([(0, .36, .94), (0, .43, 1.02)], [.25, .24], "#2f86e0", 8)
m.ico((0, .67, .92), .07, "#ffd23e")
m.done()

# ---------- Jago, ayam jantan ----------
EMAS, JAMBUL, PARUH, KAKI = "#f6b33c", "#e6332c", "#ffcf3f", "#f0a92c"

m = Model("a_badan", (0, 0, .66), vary=.04)
m.ico((0, -.08, .92), (.33, .46, .34), lambda p, n, c: mix("#9c2f1c", "#d9552b", n.z * .6 + .5) if c.y < .12 else mix("#1f4d57", "#2f7f78", n.z + .4), 2)
m.tube([(0, .12, 1.02), (0, .3, 1.3)], [.27, .17], [EMAS, "#e8962a"], 8)
m.done()

m = Model("a_kepala", (0, .27, 1.24), vary=.03)
m.tube([(0, .24, 1.2), (0, .36, 1.52)], [.185, .13], [EMAS, "#ffca5e"], 8)
m.ico((0, .4, 1.62), (.18, .2, .18), "#e8462f", 2)
m.tube([(0, .56, 1.62), (0, .84, 1.55)], [.085, .004], PARUH, 6)
for i, (y, z, r) in enumerate(((.54, 1.83, .075), (.42, 1.9, .1), (.29, 1.88, .09), (.18, 1.8, .07))):
    m.ico((0, y, z), (.045, r, r * 1.25), JAMBUL)
for s in (-1, 1):
    m.ico((s * .055, .6, 1.46), (.045, .05, .1), JAMBUL)
    m.ico((s * .15, .5, 1.67), (.04, .06, .065), PUTIH)
    m.ico((s * .178, .52, 1.67), (.022, .032, .038), HITAM)
m.done()

m = Model("a_ekor", (0, -.42, 1.02), vary=.05)
for i, (a, l, u, c) in enumerate(((-.75, .75, .95, "#1f6b6a"), (.75, .75, .95, "#1f6b6a"), (-.4, .95, 1.25, "#2f9a84"), (.4, .95, 1.25, "#2f9a84"),
                                 (0, 1.05, 1.5, "#23406b"), (-.2, .8, 1.5, "#e8962a"), (.2, .8, 1.5, "#e8962a"))):
    m.leaf((a * .1, -.38, 1.0), -math.pi / 2 + a, l, .13, u, .95, c, 4, .2)
m.done()

for name, s in (("a_ski", -1), ("a_ska", 1)):
    m = Model(name, (s * .27, .06, 1.06), vary=.04)
    m.ico((s * .33, -.1, .95), (.08, .34, .22), lambda p, n, c: rgb("#1f6b6a") if c.y < -.24 else rgb("#c2451f"), 2)
    m.done()

for name, x in (("a_bki", -.15), ("a_bka", .15)):
    m = Model(name, (x, -.02, .72), vary=.03)
    m.tube([(x, -.02, .78), (x, -.03, .52)], [.12, .07], "#b03a20", 6)
    m.tube([(x, -.03, .54), (x, -.05, .3), (x, 0, .05)], [.045, .04, .04], KAKI, 5)
    for a in (-.45, 0, .45):
        m.tube([(x, 0, .045), (x + math.sin(a) * .2, math.cos(a) * .2, .03)], [.04, .012], KAKI, 4)
    m.tube([(x, 0, .05), (x, -.12, .03)], [.035, .01], KAKI, 4)
    m.done()

# ---------- Komo, komodo ----------
SISIK, SISIK2, PERUT = "#86a552", "#5b7a38", "#ecdfa0"


def sisik(p, n, c):
    if n.z < -.3:
        return rgb(PERUT)
    return mix(SISIK, SISIK2, 1 if math.sin(c.y * 13) * math.cos(c.x * 9) > .28 else .1)


m = Model("d_badan", (0, 0, .46), vary=.05)
m.ico((0, -.28, .54), (.33, .48, .27), sisik, 2)
m.ico((0, .2, .58), (.3, .42, .27), sisik, 2)
m.tube([(0, .42, .62), (0, .72, .92)], [.21, .165], lambda p, n, c: rgb(PERUT) if n.z < -.2 else rgb(SISIK), 7)
for i in range(6):
    y = -.62 + i * .2
    z = .78 + .04 * math.sin(i * 1.1)
    m.tube([(0, y, z - .06), (0, y - .05, z + .13)], [.075, .004], "#f0a63a", 4)
m.done()

m = Model("d_kepala", (0, .68, .9), vary=.04)
m.ico((0, .86, 1.06), (.24, .28, .19), lambda p, n, c: rgb(PERUT) if n.z < -.35 else mix(SISIK, SISIK2, n.z - .3), 2)
m.tube([(0, 1.0, 1.02), (0, 1.32, .97)], [.18, .11], lambda p, n, c: rgb(PERUT) if n.z < -.3 else rgb(SISIK), 7)
m.tube([(0, 1.3, .93), (0, 1.5, .88)], [.03, .024], "#ff5d7d", 4)
for s in (-1, 1):
    m.ico((s * .16, .94, 1.2), (.075, .085, .085), "#ffe45c")
    m.ico((s * .2, .975, 1.21), (.035, .045, .055), HITAM)
    m.ico((s * .055, 1.4, 1.02), .022, SISIK2)
    m.tube([(0, 1.49, .88), (s * .06, 1.6, .86)], [.022, .004], "#ff5d7d", 4)
m.tube([(0, .7, 1.04), (0, .8, 1.13)], [.215, .225], "#e8332c", 8)
for s in (-1, 1):
    m.leaf((s * .05, .62, 1.14), -math.pi / 2 + s * .5, .38, .08, .12, .2, "#e8332c", 2, .1)
m.done()

for name, x, y in (("d_dki", -.24, .32), ("d_dka", .24, .32), ("d_bki", -.26, -.42), ("d_bka", .26, -.42)):
    s = 1 if x > 0 else -1
    m = Model(name, (x, y, .52), vary=.04)
    m.tube([(x * .8, y, .54), (x + s * .15, y - .02, .34), (x + s * .12, y + .04, .07)], [.13, .1, .08], SISIK, 6)
    m.ico((x + s * .13, y + .1, .05), (.1, .16, .05), SISIK2)
    m.done()

m = Model("d_ekor", (0, -.68, .52), vary=.05)
P = [(0, -.62, .52), (0, -.92, .5), (0, -1.2, .5), (0, -1.46, .58), (0, -1.62, .74), (0, -1.66, .9)]
R = [.22, .18, .14, .1, .06, .01]
for i in range(5):
    m.tube(P[i:i + 2], R[i:i + 2], (lambda p, n, c, i=i: rgb(PERUT) if n.z < -.5 else rgb(SISIK if i % 2 == 0 else SISIK2)), 7)
m.done()

# ---------- Pak Tani ----------
KULIT, BAJU, BAJU2, CELANA = "#b8744a", "#2f78cc", "#2567b5", "#4b5570"


def sarung(p, n, c):
    return rgb("#a83246") if (int((c.z - .7) * 5.2) + int((math.atan2(c.y, c.x) + math.pi) * 1.28)) % 2 else rgb("#f0dcae")


m = Model("t_badan", (0, 0, .98), vary=.03)
m.tube([(0, 0, .78), (0, 0, .98), (0, 0, 1.18)], [.38, .36, .32], sarung, 8)
m.tube([(0, 0, 1.15), (0, .02, 1.45), (0, .01, 1.72), (0, 0, 1.86)], [.32, .37, .36, .15], [BAJU, BAJU2], 10)
m.ico((0, .13, 1.34), (.31, .28, .27), BAJU, 2)
for i in range(3):
    m.ico((0, .395 - abs(i - 1) * .035, 1.2 + i * .15), .025, "#f7efe0")
m.done()

m = Model("t_kepala", (0, .02, 1.86), vary=.03)
m.tube([(0, 0, 1.8), (0, .03, 1.98)], [.12, .12], KULIT, 6)
m.ico((0, .05, 2.12), (.26, .27, .28), KULIT, 2)
m.ico((0, .35, 2.09), (.07, .09, .065), "#cf8a5c")
m.ico((0, .3, 1.94), (.085, .04, .055), "#7a1f1f")
for s in (-1, 1):
    m.ico((s * .26, .03, 2.1), (.045, .06, .08), KULIT)
    m.ico((s * .105, .275, 2.18), (.07, .045, .07), PUTIH)
    m.ico((s * .095, .318, 2.175), .03, HITAM)
    m.box((s * .115, .315, 2.275), (.17, .05, .05), "#2b211c", (0, -s * .5, 0))
    m.ico((s * .1, .335, 2.005), (.12, .05, .045), "#2b211c", rot=(0, s * .4, 0))
m.tube([(0, .02, 2.3), (0, -.03, 2.48), (0, -.08, 2.7)], [.68, .36, .02], ["#f0cd78", "#dfb354"], 12, cap="#a27a33")
m.done()

for name, x in (("t_kki", -.18), ("t_kka", .18)):
    m = Model(name, (x, 0, .98), vary=.03)
    m.tube([(x, 0, 1.0), (x, .02, .72), (x, 0, .5)], [.19, .175, .17], CELANA, 6)
    m.tube([(x, 0, .52), (x, -.03, .3), (x, 0, .1)], [.1, .1, .07], KULIT, 6)
    m.ico((x, .08, .1), (.1, .19, .07), KULIT)
    m.box((x, .08, .03), (.22, .42, .06), "#e8a13a")
    m.done()

m = Model("t_lki", (-.36, 0, 1.72), vary=.03)
m.tube([(-.32, 0, 1.73), (-.52, -.04, 1.5)], [.15, .14], BAJU, 6)
m.tube([(-.5, -.04, 1.53), (-.56, .02, 1.36), (-.48, .28, 1.36)], [.08, .08, .065], KULIT, 6)
m.ico((-.47, .33, 1.37), .1, KULIT)
m.done()

m = Model("t_lka", (.36, 0, 1.72), vary=.03)
m.tube([(.32, 0, 1.73), (.56, .03, 1.84)], [.15, .14], BAJU, 6)
m.tube([(.53, .03, 1.83), (.64, .1, 1.98), (.64, .26, 2.2)], [.08, .08, .065], KULIT, 6)
m.ico((.64, .28, 2.25), .1, KULIT)
m.done()

# Jaring serok. Sumbu putarnya di genggaman.
H = Vector((.64, .28, 2.25))
u = Vector((0, .26, .966)).normalized()
b = Vector((0, -.966, .26)).normalized()
X = Vector((1, 0, 0))
C, RJ, NJ = H + u * 1.72, .52, 10
m = Model("t_jaring", H, vary=.03)
m.tube([H - u * .4, H + u * (1.72 - RJ)], [.04, .035], "#d8a94e", 6)


def keliling(r, dalam):
    return [C + b * dalam + (X * math.cos(a) + u * math.sin(a)) * r for a in (2 * math.pi * i / NJ for i in range(NJ))]


m.loop(keliling(RJ, 0), .035, "#e8493a", 5)
A, B, D = keliling(RJ, 0), keliling(RJ * .88, .36), keliling(RJ * .52, .7)
m.loop(B, .013, "#f7f9f4", 3)
m.loop(D, .013, "#f7f9f4", 3)
for i in range(NJ):
    m.tube([A[i], B[i], D[i], C + b * .86], [.013, .013, .013, .013], "#f7f9f4", 3)
m.done()
