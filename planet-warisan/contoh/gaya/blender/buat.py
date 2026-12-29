# Tokoh pemain yang dibentuk di Blender, untuk percobaan gaya. Jalankan:
#   blender -b --factory-startup -P buat.py -- <folder hasil> [ukuran tekstur]     (tambahkan `bentuk` untuk melewati penataan gambarnya)
# Sesudah itu bakar.py memindahkan rinciannya ke gambar. Hasil akhirnya tokoh.glb: enam bagian dengan titik putar di sendinya, satu gambar warna, satu gambar arah permukaan, dan satu gambar kasar halusnya.
# Ukuran dan letaknya memakai hitungan game: y ke atas, z ke depan, telapak di y = 0. Tiap benda dibuat dua kali, yaitu rinci dan ringan. Yang rinci dibakar ke gambar, yang ringan masuk game.
import bpy, bmesh, sys, os, time, math
import numpy as np
from math import pi, sin, cos, sqrt, hypot
ARG = sys.argv[sys.argv.index('--') + 1:]; HASIL = ARG[0]; UK = int(ARG[1]) if len(ARG) > 1 else 1024; MULAI = time.time(); TAU = 2 * pi; SISI = (-1, 1)
catat = lambda *a: print(f'[{time.time() - MULAI:5.1f}]', *a, flush=True)
SENDI = dict(badan=(0, 0, 0), kaki0=(-.18, .62, 0), kaki1=(.18, .62, 0), tangan0=(-.27, .95, 0), tangan1=(.27, .95, 0), kepala=(0, 1.1, 0))
POSE = [((-.55, .98, .1), (-.72, 1.3, .24), (.1, -.2, -1), .12), ((.5, .74, .05), (.63, .55, .2), (.85, .2, -.35), .6)]
def warna(h): v = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
W = {k: warna(v) for k, v in dict(kulit='#e0a06a', gelap='#c0713f', pipi='#ee6f58', bibir='#b8553f', rongga='#6b1420', rambut='#2e1c1a', rambut2='#5a3829', kaus='#f6f0e2', merah='#dc4430', celana='#3a5479', celana2='#5f7ca3', sandal='#2c93d2', sandal2='#c4e8f7', hijau='#1f7060', kuning='#f2dca6', bambu='#eec56c', bambu2='#d9a94e', bambu3='#f7dd98', tepi='#a8752f', putih='#ffffff', gigi='#fffaf0', lidah='#ef6d77', mata='#0e080c', mata2='#8a4e26').items()}
halus = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); campur = lambda a, b, k: a + (b - a) * k
A3 = lambda *a: np.array(a, float); satu = lambda v: v / max(1e-9, np.linalg.norm(v)); lapis = lambda a, b, k: a + (b - a) * np.asarray(k)[..., None]

# ---------- bentuk dasar: tiap bentuk = (titik Nx3, daftar muka) ----------
def putaran(rx=0, ry=0, rz=0): cx, sx, cy, sy, cz, sz = cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz); return A3([1, 0, 0], [0, cx, -sx], [0, sx, cx]) @ A3([cy, 0, sy], [0, 1, 0], [-sy, 0, cy]) @ A3([cz, -sz, 0], [sz, cz, 0], [0, 0, 1])
def letak(T=()): x, y, z, rx, ry, rz, s = (list(T) + [0, 0, 0, 0, 0, 0, 1][len(T):]); M = np.eye(4); M[:3, :3] = putaran(rx, ry, rz) @ np.diag(s if np.ndim(s) else (s, s, s)); M[:3, 3] = (x, y, z); return M
def di(T, b): M = T if isinstance(T, np.ndarray) else letak(T); return (b[0] @ M[:3, :3].T + M[:3, 3], b[1])
def gabung(*B): P, F, n = [], [], 0; [(P.append(p), F.extend(tuple(i + k for i in f) for k in (sum(len(x) for x in P[:-1]),) for f in f_)) for p, f_ in B]; return np.concatenate(P), F
def jaring(cincin, tutup=(False, False)):
    R, N = len(cincin), len(cincin[0]); P = np.concatenate(cincin); F = [(j * N + i, (j + 1) * N + i, (j + 1) * N + (i + 1) % N, j * N + (i + 1) % N) for j in range(R - 1) for i in range(N)]
    if tutup[0]: F.append(tuple(range(N)))
    if tutup[1]: F.append(tuple((R - 1) * N + i for i in range(N))[::-1])
    return P, F
def bola(r, n=24, bentuk=None): a = np.arange(n) / n * TAU; C = [np.stack([np.cos(a) * sin(t), np.full(n, cos(t)), np.sin(a) * sin(t)], 1) * r for t in np.linspace(.02, pi - .02, max(5, int(n * .6)))]; P, F = jaring(C, (True, True)); return (bentuk(P) if bentuk else P), F
def putar(garis, n=48): a = np.arange(n) / n * TAU; return jaring([np.stack([np.sin(a) * max(x, 1e-4), np.full(n, y), np.cos(a) * max(x, 1e-4)], 1) for x, y in garis])
def cincin(R, r, n=48, k=10, lilit=None): b = np.arange(k) / k * TAU; C = [(lambda rr: np.stack([np.sin(a) * (R + np.cos(b) * rr), np.sin(b) * rr, np.cos(a) * (R + np.cos(b) * rr)], 1))(r * (1 if lilit is None else lilit(a, b))) for a in np.arange(n) / n * TAU]; P, F = jaring(C); m = (n - 1) * k; return P, F + [(m + i, i, (i + 1) % k, m + (i + 1) % k) for i in range(k)]
def kurva(T, m, tertutup=False):
    T = np.array(T, float); n = len(T); U = np.linspace(0, n if tertutup else n - 1, 400, endpoint=not tertutup); H = []
    for u in U: i = min(int(u), n - 1 if tertutup else n - 2); t = u - i; g = (lambda k: T[k % n]) if tertutup else (lambda k: T[k] if 0 <= k < n else (2 * T[0] - T[1] if k < 0 else 2 * T[-1] - T[-2])); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2); H.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    H = np.array(H); X = np.vstack([H, H[:1]]) if tertutup else H; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; q = np.linspace(0, s[-1], m + (1 if tertutup else 0))[:m]; P = np.stack([np.interp(q, s, X[:, k]) for k in range(3)], 1); D = np.roll(P, -1, 0) - np.roll(P, 1, 0) if tertutup else np.gradient(P, axis=0); return P, D / np.linalg.norm(D, axis=1)[:, None]
def pipa(titik, tebal, n=16, m=16, pipih=1, arah=(0, 0, 1), tertutup=False, alur=None, bulat=5, ujung=1):
    P, D = kurva(titik, m, tertutup); th = np.arange(n) / n * TAU; C = []; X = arah if callable(arah) else (lambda t: arah); r = lambda t: float(np.interp(t * (len(tebal) - 1), range(len(tebal)), tebal))
    def ring(p, d, t, R): a = A3(*X(t)); a = satu(a - d * a.dot(d)); b = np.cross(d, a); k = R * (1 if alur is None else alur(th, t)); return p + np.outer(np.cos(th) * k, b) + np.outer(np.sin(th) * k * pipih, a)
    e = min(1, pipih + .35)
    if not tertutup: C += [ring(P[0] - D[0] * cos(s) * r(0) * e, D[0], 0, max(3e-4, sin(s) * r(0))) for s in np.linspace(0, pi / 2, bulat + 1)[:-1]]
    C += [ring(P[i], D[i], i / (m if tertutup else m - 1), max(3e-4, r(i / (m if tertutup else m - 1)))) for i in range(m)]
    if not tertutup: C += [ring(P[-1] + D[-1] * cos(s) * r(1) * e * ujung, D[-1], 1, max(3e-4, sin(s) * r(1))) for s in np.linspace(pi / 2, 0, bulat + 1)[1:]]
    V_, F = jaring(C, (not tertutup, not tertutup)); k = (len(C) - 1) * n; return V_, F + ([(k + i, i, (i + 1) % n, k + (i + 1) % n) for i in range(n)] if tertutup else [])
def lempeng(tepi, tebal, bulat, ruas=4): T = np.array(tepi, float); c = T.mean(0); L = np.linalg.norm(T - c, axis=1); C = [np.stack([(c + (T - c) * ((L - bulat * (1 - cos(s))) / L)[:, None])[:, 0], np.full(len(T), y + sin(s) * bulat * (1 if y else -1) * (1 if y else 1)), (c + (T - c) * ((L - bulat * (1 - cos(s))) / L)[:, None])[:, 1]], 1) for y, S in ((0, np.linspace(pi / 2, 0, ruas)), (tebal, np.linspace(0, pi / 2, ruas))) for s in S]; return jaring(C, (True, True))

# ---------- objek Blender ----------
KE = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); DARI = lambda p: np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)
def objek(nama, b, arahkan=True):
    me = bpy.data.meshes.new(nama); me.from_pydata(KE(b[0]).tolist(), [], b[1]); me.validate(); o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o)
    if arahkan: x = bmesh.new(); x.from_mesh(me); bmesh.ops.recalc_face_normals(x, faces=x.faces); x.to_mesh(me); x.free()
    me.shade_smooth(); return o
def ubah(o, *M):
    for jenis, isi in M: m = o.modifiers.new(jenis, jenis); [setattr(m, k, v) for k, v in isi.items()]
    baru = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = baru; baru.shade_smooth(); return o
def titik(o): p = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', p); return DARI(p.reshape(-1, 3))
def geser(o, p): o.data.vertices.foreach_set('co', KE(p).ravel()); o.data.update()
def cat(o, c): c = np.broadcast_to(c, (len(o.data.vertices), 3)); a = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].ravel()); return o
BAHAN = {}
def bahan(nama, kasar=.6, bintik=0, skala=60, daging=0):
    if nama in BAHAN: return BAHAN[nama]
    m = bpy.data.materials.new(nama); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'warna'; L.new(a.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = kasar; m['daging'] = daging
    if bintik: t, b = N.new('ShaderNodeTexNoise'), N.new('ShaderNodeBump'); t.inputs['Scale'].default_value = skala; t.inputs['Detail'].default_value = 3; b.inputs['Strength'].default_value = bintik; b.inputs['Distance'].default_value = .01; c = N.new('ShaderNodeTexCoord'); L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'], b.inputs['Height']); L.new(b.outputs['Normal'], p.inputs['Normal'])
    BAHAN[nama] = m; return m
BENDA = []  # (bagian, rinci, ringan, bobot gambar)
def daftar(bagian, nama, tinggi, rendah, mat, bobot=1): tinggi.data.materials.clear(); tinggi.data.materials.append(mat); tinggi.name = nama + '_T'; rendah.name = nama + '_R'; BENDA.append((bagian, tinggi, rendah, bobot))
def salin(o, segitiga): x = o.copy(); x.data = o.data.copy(); bpy.context.scene.collection.objects.link(x); n = sum(len(p.vertices) - 2 for p in o.data.polygons); return ubah(x, ('DECIMATE', dict(ratio=min(1, segitiga / n))))
def lebur(nama, b, kotak, mulus=6): return ubah(objek(nama, b), ('REMESH', dict(mode='VOXEL', voxel_size=kotak)), ('SMOOTH', dict(factor=.5, iterations=mulus)))

# ---------- kepala ----------
E = (.605, .526, .56); KEPALA = letak((0, 1.52, 0, 0, 0, 0, 1.16))
def penuh(v): y = v[:, 1]; k = halus(-y, .02, .3) * (1 - halus(-y, .34, .52)); v = v.copy(); v[:, 0] *= 1 + .035 * k; v[:, 2] *= 1 + .02 * k; v[:, 1] = np.where(y < -.4, -.4 + (y + .4) * .8, y); return v
def dimuka(a, y, luar=0): s = sqrt(max(0, 1 - (y / E[1]) ** 2)); p = penuh(A3([sin(a) * E[0] * s, y, cos(a) * E[2] * s]))[0]; n = satu(p / A3(*E) ** 2); return p + n * luar, n
def tempel(a, y, luar=0): p, n = dimuka(a, y, luar); X = satu(np.cross((0, 1, 0), n)); M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = X, np.cross(n, X), n, p; return M
def buat_muka():
    K = [bola(1, 72, lambda P: penuh(P * E))]
    for s in SISI: K.append(di((s * .605, -.05, -.02, 0, s * -.35, 0, (.5, 1.12, .82)), bola(.115, 28)))
    K.append(di(tempel(0, -.075, -.014), di((0, 0, 0, 0, 0, 0, (1.2, .85, .85)), bola(.054, 20)))); o = lebur('muka', gabung(*K), .0084, 7); p = titik(o); M = np.linalg.inv(tempel(0, -.2, 0)); q = p @ M[:3, :3].T + M[:3, 3]
    # Mulut: rongga yang benar-benar masuk ke dalam, dengan bibir yang membulat.
    x = q[:, 0] / .138; ling = np.sqrt(np.clip(1 - x * x, 0, 1)); atas, bawah = .046 - .034 * (1 - x * x), .046 - .165 * ling ** 1.1; dalam = np.where(np.abs(x) < 1, np.minimum(atas - q[:, 1], q[:, 1] - bawah), -.05 * (np.abs(x) - 1) * 3 - np.abs(q[:, 1] - .046)); dalam = np.where(q[:, 2] > -.12, dalam, -1); n = tempel(0, -.2)[:3, 2]
    p = p - np.outer(halus(dalam, -.006, .03) * .1, n) + np.outer(np.exp(-((dalam + .014) / .011) ** 2) * .008, n); pipi = np.zeros(len(p))
    for s in SISI:
        c, m = dimuka(s * .66, -.16); d = np.linalg.norm(p - c, axis=1); pipi = np.maximum(pipi, 1 - halus(d, .02, .18)); p = p + np.outer(np.exp(-(d / .12) ** 2) * .017, m); m, nn = dimuka(s * .385, .01); d = np.linalg.norm((p - m) / (1, 1.45, 1), axis=1); p = p - np.outer(np.exp(-(d / .1) ** 4) * .012, nn)
    kuping = np.maximum.reduce([1 - halus(np.linalg.norm((p - (s * .665, -.05, .01)) / (1.1, 1.25, 1), axis=1), .03, .075) for s in SISI]); p[:, 0] -= np.sign(p[:, 0]) * kuping * .022; hid = 1 - halus(np.linalg.norm(p - dimuka(0, -.075, .02)[0], axis=1), .02, .08)
    c = lapis(np.broadcast_to(W['kulit'], p.shape), W['pipi'], pipi * .72); c = lapis(c, W['pipi'], hid * .42); c = lapis(c, W['gelap'], kuping * .9); c = lapis(c, W['bibir'], np.exp(-((dalam + .012) / .008) ** 2) * .7); c = lapis(c, W['rongga'], halus(dalam, -.005, .001))
    geser(o, p @ KEPALA[:3, :3].T + KEPALA[:3, 3]); cat(o, c); v = o.vertex_groups.new(name='mulut'); [v.add([int(i)], 1, 'REPLACE') for i in np.nonzero(np.abs(dalam) < .05)[0]]; ubah(o, ('SMOOTH', dict(factor=.5, iterations=5, vertex_group='mulut'))); r = salin(o, 3400); daftar('kepala', 'muka', o, r, bahan('kulit', .48, daging=.18), 1.7)
def di_kepala(b): return di(KEPALA, b)
def pasangan(bagian, nama, fn, mat, warnai, bobot=1, arahkan=True):
    """fn(rinci) dipanggil dua kali. warnai: warna, atau fungsi letak titik ke warna."""
    B = fn(True); t = objek(nama, B, arahkan); cat(t, warnai(titik(t)) if callable(warnai) else warnai); daftar(bagian, nama, t, objek(nama, fn(False), arahkan), mat, bobot)
def buat_isi_muka():
    for s in SISI:
        M = tempel(s * .385, .01, -.004); pusat = (KEPALA @ M)
        def catmata(p, pusat=pusat): y = (p - pusat[:3, 3]) @ pusat[:3, 1] / 1.16 ** 2 / .148; x = (p - pusat[:3, 3]) @ pusat[:3, 0] / 1.16 ** 2 / .1; c = lapis(np.broadcast_to(W['mata'], p.shape), W['mata2'], halus(-y, .05, .95)); return lapis(c, W['mata'], 1 - halus(np.hypot(x * 1.1, y + .05), .42, .56))
        pasangan('kepala', f'mata{s}', lambda T: di_kepala(di(M, di((0, 0, 0, 0, 0, 0, (.1, .15, .046)), bola(1, 56 if T else 22)))), bahan('mata', .06), catmata, 1.3)
        pasangan('kepala', f'pantul{s}', lambda T: di_kepala(di(M, gabung(di((.028, .066, .038, 0, 0, 0, (1, 1.1, .4)), bola(.036, 24 if T else 12)), di((-.032, -.064, .038, 0, 0, 0, (1, 1, .4)), bola(.016, 16 if T else 9))))), bahan('pantul', .25), W['putih'], .5)
        pasangan('kepala', f'alis{s}', lambda T: di_kepala(pipa([dimuka(s * a, y, .008)[0] for a, y in ((.19, .205), (.36, .25), (.57, .205))], (.012, .027, .02, .006), 14 if T else 7, 30 if T else 9, .6, (0, 0, 1), alur=(lambda th, t: 1 + .1 * np.sin(th * 5 + t * 25)) if T else None)), bahan('rambut', .58), W['rambut'], .7)
    M = tempel(0, -.2, -.03); pasangan('kepala', 'gigi', lambda T: di_kepala(di(M, di((0, -.004, 0), pipa([(x, .042 - .034 * (1 - (x / .125) ** 2) - .012, .004 - x * x * 1.6) for x in np.linspace(-.118, .118, 7)], (.012, .024, .026, .024, .012), 14 if T else 8, 40 if T else 9, .5, (0, 0, 1))))), bahan('gigi', .2), W['gigi'], .8)
    pasangan('kepala', 'lidah', lambda T: di_kepala(di(M, di((0, -.086, -.012, .3, 0, 0, (1.12, .55, .6)), bola(.062, 30 if T else 14)))), bahan('lidah', .3), W['lidah'], .6)
def buat_rambut():
    tepi = lambda a: (lambda b: campur(campur(campur(.27, -.13, halus(b, .82, 1.02)), .12, halus(b, 1.2, 1.42)), -.33, halus(b, 1.72, 2.1)))(abs(a)); acak = np.random.default_rng(5); L = []
    def helai(a, y, a2, y2, r, naik=.07): L.append((a, y, a2, y2, r, naik)); [L.append((a + k * r * .8, y - .01, a2 + k * r * (.75 + acak.random() * .5) + (a2 - a) * .12, y2 + .02 + acak.random() * .045, r * .5, naik + .014)) for k in SISI]
    for h in ((-.7, .36, -.86, .1, .1), (-.34, .4, -.58, .12, .12), (.02, .41, -.24, .145, .125, .085), (.3, .4, .16, .2, .1), (.42, .4, .6, .13, .125, .08), (.74, .36, .93, .08, .1)): helai(*h)
    for s in SISI: helai(s * 1.05, .12, s * 1.08, -.2, .075, .05); helai(s * 1.75, -.02, s * 1.8, -.32, .1, .06)
    for i in range(8): a = 2.05 + i / 7 * (TAU - 4.1); helai(a, -.08, a + (i - 3.5) * .03, -.42 - (i % 2) * .04, .115, .06)
    def isi(T):
        n, m = (96, 26) if T else (36, 8); C = []
        for v in np.linspace(0, 1, m): C.append(np.array([(lambda pn: pn[0] - pn[1] * (.01 if v > .96 else 0))(dimuka(a, campur(.5255, tepi(a), v ** .8), .055 if v < .96 else 0)) for a in (np.arange(n) / n * 2 - 1) * pi]))
        B = [jaring(C)]
        for a, y, a2, y2, r, naik in L: P = [dimuka(campur(a, a2, t), campur(y, y2, t), campur(.035, naik, sin(t * pi * .8)))[0] for t in (0, .4, .75, 1)]; B.append(pipa(P, (r * .72, r, r * .64, .005), 26 if T else 10, 26 if T else 8, .44, dimuka((a + a2) / 2, (y + y2) / 2)[1], alur=(lambda th, t: 1 + .055 * np.cos(th * 9 + t * 2) * (1 - t * .6)) if T else None, bulat=4 if T else 1))
        return di_kepala(gabung(*B))
    pasangan('kepala', 'rambut', isi, bahan('rambut', .58), lambda p: lapis(np.broadcast_to(W['rambut'], p.shape), W['rambut2'], halus(1.9 - p[:, 1], 0, .75) * .4), .8)
def buat_caping():
    T0 = KEPALA @ letak((0, .42, -.188, -.34, 0, 0, .84)); y = lambda r: .4 - .46 * r - .09 * r * r; nR, nC = 44, 12; acak = np.random.default_rng(8)
    def anyam(sisi):  # Bilah bambu yang benar-benar naik turun bergantian.
        B, C = [], []; h, dasar = .009, (0 if sisi > 0 else -.034); J = np.linspace(.05, 1.03, nC + 1)
        for i in range(nR):
            R = np.linspace(.05, 1.03, 90); g = np.interp(R, J, range(nC + 1)); u = np.cos(pi * (g - .5 + i % 2 + .5)) * h * sisi; a0 = i / nR * TAU; P = []
            for r, z in zip(R, u): lebar = TAU / nR * .47; P.append([(sin(a0 + k * lebar) * r, y(r) + dasar + z - sisi * abs(k) ** 3 * .004, cos(a0 + k * lebar) * r) for k in (-1, -.8, 0, .8, 1)])
            P = np.array(P).reshape(-1, 3); F = [(j * 5 + k, j * 5 + k + 1, j * 5 + k + 6, j * 5 + k + 5) for j in range(89) for k in range(4)]; B.append((P, F)); C.append(np.broadcast_to(lapis(W['bambu'], W['bambu2'], A3(acak.random()))[0], P.shape))
        for j in range(nC):
            A = np.arange(nR * 8) / (nR * 8) * TAU; r0 = (J[j] + J[j + 1]) / 2; l = (J[1] - J[0]) * .46; z = np.array([-(1 if (int(round(a / TAU * nR)) + j) % 2 else -1) * cos((a / TAU * nR - round(a / TAU * nR)) * pi) * h * sisi for a in A]); n = len(A)
            P = np.array([(sin(a) * (r0 + k * l), y(r0 + k * l) + dasar + zz - sisi * abs(k) ** 3 * .004, cos(a) * (r0 + k * l)) for a, zz in zip(A, z) for k in (-1, -.8, 0, .8, 1)]); F = [(i * 5 + k, i * 5 + k + 1, ((i + 1) % n) * 5 + k + 1, ((i + 1) % n) * 5 + k) for i in range(n) for k in range(4)]; B.append((P, F)); C.append(np.broadcast_to(lapis(W['bambu'], W['bambu3'], A3(acak.random()))[0], P.shape))
        P, F = gabung(*B); q = P[np.array([f[:3] for f in F])]; N = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])[:, 1]; return (P, [f if n * sisi > 0 else f[::-1] for f, n in zip(F, N)]), np.concatenate(C)
    (a, ca), (b, cb) = anyam(1), anyam(-1); lapisan = putar([(r, y(r) - .017) for r in np.linspace(.04, 1.03, 30)], 120); t = objek('anyaman', di(T0, gabung(a, b, lapisan)), False); cat(t, np.r_[ca, cb * A3(.86, .72, .6), np.tile(W['tepi'] * .55, (len(lapisan[0]), 1))]); G = [(.03 + i / 7 * 1.0, y(.03 + i / 7)) for i in range(8)]
    daftar('kepala', 'anyaman', t, objek('anyaman', di(T0, putar(G[::-1] + [(r, v - .034) for r, v in G], 34))), bahan('bambu', .5), 1.15)
    lilit = lambda a, b: 1 + .13 * np.cos(b + a * 46)
    def tepian(T): B = [di((0, y(1.035) - .014, 0), cincin(1.035, .034, 300 if T else 38, 18 if T else 6, lilit if T else None)), di((0, .4, 0, 0, 0, 0, (1, .8, 1)), bola(.058, 26 if T else 10)), di((0, .452, 0), bola(.03, 20 if T else 8))]; return di(T0, gabung(*B))
    pucuk = (T0 @ A3(0, .455, 0, 1))[:3]; pasangan('kepala', 'tepi', tepian, bahan('bambu2', .45), lambda p: lapis(np.broadcast_to(W['tepi'], p.shape), W['merah'], np.linalg.norm(p - pucuk, axis=1) < .029), .8)
# ---------- badan ----------
jari = lambda y: .42 - (y - .46) * .2 + .022 * sin((y - .46) / .6 * pi)
def lipat(p, kuat=1):  # Lipatan kaus: makin ke bawah makin longgar, dan tertarik ke arah selempang.
    a = np.arctan2(p[:, 0], p[:, 2]); y = p[:, 1]; k = (1 - halus(y, .5, .86)) * (np.sin(a * 7 + np.sin(a * 2 + 1) * 1.4) * .011 + np.sin(a * 13 + 2 + y * 6) * .004) + halus(y, .72, .95) * np.sin(a * 5 + y * 22) * .006; g = .765 + np.cos(a - pi / 2) * .285; k += np.exp(-((y - g - .1) / .05) ** 2) * np.sin(a * 16 + y * 30) * .005; r = np.hypot(p[:, 0], p[:, 2]); f = 1 + kuat * k / np.maximum(r, .1) * (r > .25); q = p.copy(); q[:, 0] *= f; q[:, 2] *= f; return q
def garis_merah(p): y = p[:, 1]; return lapis(np.broadcast_to(W['kaus'], p.shape), W['merah'], ((y > .555) & (y < .645)) | ((y > .785) & (y < .875)) | (y > 1.05))
def buat_badan():
    def kaus(T): Y = np.linspace(.462, 1.02, 124 if T else 9); G = [(.35, .47), (.392, .452), (.408, .446)] + [(jari(v), v) for v in Y] + [(.27, 1.05)] + [(.185 + .03 * cos(s), 1.068 + .03 * sin(s)) for s in np.linspace(-.6, pi, 10 if T else 4)]; P, F = di((0, 0, 0, 0, 0, 0, (1, 1, .94)), putar(G, 200 if T else 28)); return lipat(P), F
    pasangan('badan', 'kaus', kaus, bahan('kaus', .92, .25, 45), garis_merah, 1.15)
    pasangan('badan', 'leher', lambda T: pipa([(0, .95, 0), (0, 1.05, 0), (0, 1.16, 0)], (.135, .13, .125), 30 if T else 12, 8 if T else 3), bahan('kulit'), W['kulit'] * .9, .4)
    pasangan('badan', 'celana', lambda T: di((0, 0, 0, 0, 0, 0, (1, 1, .94)), putar([(.05, .42), (.2, .405), (.36, .42), (.385, .45), (.39, .5), (.36, .56)], 90 if T else 20)), bahan('celana', .85, .3, 50), W['celana'], .5)
    def P(t): a = t * TAU; x = cos(a); y = .765 + x * .285; r = jari(y) + .034 + (.02 if x > .8 else 0); return (x * r * (.86 + .14 * (1 - x) if x > 0 else 1), y, sin(a) * r * .95)
    n1, m1 = 72, 420; tenun = lambda b, u: lapis(lapis(np.broadcast_to(W['hijau'], (len(b), 3)), W['kuning'], (np.abs((b * 7 + .5) % 1 - .5) < .085) | (np.abs((u + .5) % 1 - .5) < .09)), W['merah'], np.abs((u + .22) % 1 - .5) < .03)
    kerut = lambda th, t: 1 + .05 * np.sin(th * 4 + t * 9) + .03 * np.sin(th * 9 - t * 31)
    pasangan('badan', 'kain', lambda T: pipa([P(i / 28) for i in range(28)], (.09, .09), n1 if T else 9, m1 if T else 40, .36, lambda t: (P(t)[0], 0, P(t)[2]), True, kerut), bahan('kain', .9, .2, 70), lambda p: tenun(np.tile(np.arange(n1) / n1, m1), np.repeat(np.arange(m1) / m1 * 15, n1)), 1.1)
    M = letak((-.42, .52, .2, 0, -.9, .1)); n2, m2 = 40, 60; ekor = [(-.05, .27, 0), (.06, .32, 1)]
    for x, l, i in ekor: pasangan('badan', f'ekor{i}', lambda T: di(M, pipa([(0, -.02, .012 + i * .012), (x, -l * .5, .055 + i * .01), (x * 1.6, -l, .035)], (.04, .078, .095), n2 if T else 9, m2 if T else 7, .2, (0, 0, 1), alur=lambda th, t: 1 + .1 * np.sin(th * 6 + 1) * min(1, t * 2), bulat=5 if T else 1)), bahan('kain'), lambda p: tenun(np.tile(np.arange(n2) / n2, m2 + 10), np.repeat(np.r_[np.zeros(5), np.linspace(0, 1, m2), np.ones(5)] * l * 6.5 + .3, n2)), .9)
    simpul = lambda T: di(M, gabung(di((0, 0, .01, 0, 0, .5, (1.05, .8, .72)), bola(.088, 44 if T else 12, (lambda q: q * (1 + .05 * np.sin(np.arctan2(q[:, 1], q[:, 0]) * 6 + q[:, 2:3].ravel() * 40))[:, None]) if T else None)), di((0, 0, .03, .3, 0, -.6), pipa([(-.07, .03, 0), (0, .01, .055), (.07, -.03, 0)], (.03, .045, .03), 24 if T else 8, 24 if T else 6, .6))))
    pasangan('badan', 'simpul', simpul, bahan('kain'), lambda p: lapis(np.broadcast_to(W['hijau'], p.shape), W['kuning'], np.abs((p[:, 0] * 14 + p[:, 1] * 9) % 1 - .5) < .1), .8)
def buat_kaki(i):
    s = SISI[i]; x = s * .18; b = f'kaki{i}'; G = [(.09, .36), (.168, .345), (.18, .336), (.193, .345), (.19, .37), (.184, .45), (.172, .54), (.1, .6)]
    def kerut(P, T): a = np.arctan2(P[:, 0], P[:, 2]); f = 1 + (.03 * np.sin(a * 5 + i) + .015 * np.sin(a * 11)) * (1 - halus(P[:, 1], .36, .56)); Q = P.copy(); Q[:, 0] *= f; Q[:, 2] *= f; return Q
    def pendek(T): P, F = putar(np.array(kurva([(a, y, 0) for a, y in G], 60)[0])[:, :2] if T else G, 90 if T else 15); return di((x, 0, 0, 0, 0, 0, (1, 1, 1.06)), (kerut(P, T), F))
    pasangan(b, f'pendek{i}', pendek, bahan('celana'), lambda p: lapis(np.broadcast_to(W['celana'], p.shape), W['celana2'], np.abs(p[:, 1] - .372) < .006), .6); K = letak((x, 0, 0, 0, s * .12, 0))
    B = [pipa([(x, .42, 0), (x, .27, .006), (x, .12, -.012)], (.108, .1, .084), 24, 14), di(K, di((0, .112, .045, -.08, 0, 0, (.8, .5, 1.42)), bola(.13, 32))), di(K, di((s * -.05, .088, .218, 0, 0, 0, (1, .85, 1.1)), bola(.046, 18)))] + [di(K, di((s * (.01 + j * .043), .082, z), bola(.03, 16))) for j, z in enumerate((.22, .205, .182))]
    o = lebur(f'betis{i}', gabung(*B), .0085, 3); p = titik(o); cat(o, lapis(np.broadcast_to(W['kulit'], p.shape), W['pipi'], (1 - halus(p[:, 1], .07, .12)) * halus(p[:, 2], .17, .26) * .3)); daftar(b, f'betis{i}', o, salin(o, 620), bahan('kulit'), .8)
    def tapak(k, n): T = []; P = [((-.095, -.17), (-.11, -.02), (-.15, .12), (-.125, .2)), ((-.125, .2), (-.09, .3), (.09, .3), (.125, .2)), ((.125, .2), (.15, .12), (.11, -.02), (.095, -.17)), ((.095, -.17), (.07, -.235), (-.07, -.235), (-.095, -.17))]; [T.append([k * sum(w * q[d] for w, q in zip(((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3), S)) for d in (0, 1)]) for S in P for t in np.arange(n) / n]; return T
    alas = lambda T: di(K, gabung(di((0, .014, 0), lempeng(tapak(1.07, 24 if T else 7), .022, .012, 6 if T else 2)), di((0, .04, 0), lempeng(tapak(1.0, 24 if T else 7), .01, .01, 6 if T else 2)))); pasangan(b, f'alas{i}', alas, bahan('sandal', .55, .15, 80), lambda p: lapis(np.broadcast_to(W['sandal'], p.shape), W['sandal2'], p[:, 1] > .038), .7)
    tali = lambda T: di(K, gabung(*[pipa([(s * -.018, .07, .2), (s * -.018 + k * .03, .172, .12), (k * .1, .128, .01), (k * .112, .05, -.03)], (.014, .023, .022, .017), 16 if T else 6, 30 if T else 8, .8) for k in SISI])); pasangan(b, f'tali{i}', tali, bahan('karet', .4), W['putih'] * .95, .6)
def buat_tangan(i):
    s = SISI[i]; siku, ujung, punggung, tekuk = POSE[i]; B0 = A3(s * .25, .96, 0); Kk, U = A3(*siku), A3(*ujung); t = Kk - B0; akhir = B0 + t * .8; b = f'tangan{i}'; D = satu(U - Kk); N = A3(*punggung); N = satu(N - D * N.dot(D)); X = np.cross(D, N); M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = X, D, N, U
    B = [pipa([B0 + t * .5, Kk, U - D * .02], (.09, .088, .072), 26, 24), di(M, di((0, .045, 0, 0, 0, 0, (1.04, 1, .64)), bola(.1, 30)))]
    for j in range(4): x = (j - 1.5) * .051; p = .108 - abs(j - 1.6) * .014; z = -tekuk; B.append(di(M, pipa([(x * .9, .07, 0), (x * 1.18, .1 + p * .55, z * .03), (x * 1.32, .1 + p * (1 - tekuk * .45), z * .1)], (.031, .032, .029), 16, 12)))
    j = -s * (np.sign(X[0]) or 1) * (-1 if i else 1); B.append(di(M, pipa([(j * .05, .015, -.01), (j * .125, .06, -.03), (j * .152, .118, -.04 - tekuk * .04)], (.04, .036, .029), 16, 12)))
    o = lebur(f'lengan{i}', gabung(*B), .0072, 3); p = titik(o); q = (p - U) @ D; cat(o, lapis(np.broadcast_to(W['kulit'], p.shape), W['pipi'], halus(q, .13, .22) * .28)); daftar(b, f'lengan{i}', o, salin(o, 1050), bahan('kulit'), .95); a = satu(t)
    def lengan(T):
        n, m = (64, 40) if T else (12, 6); P, F = pipa([(s * .16, .965, 0), B0, akhir], (.122, .138, .152), n, m, bulat=6 if T else 2, ujung=-.12); P = P + np.outer(np.sin(np.arctan2(P[:, 2], P[:, 1] - .9) * 5 + (P @ a) * 25) * .006 * halus((P - B0) @ a, -.04, .1), (0, 1, 0)); R = np.eye(4); u = satu(np.cross(a, (0, 0, 1))); R[:3, 0], R[:3, 1], R[:3, 2], R[:3, 3] = u, a, np.cross(u, a), akhir; return gabung((P, F), di(R, cincin(.142, .022, 60 if T else 14, 14 if T else 5)))
    pasangan(b, f'lengankaus{i}', lengan, bahan('kaus'), lambda p: lapis(np.broadcast_to(W['kaus'], p.shape), W['merah'], np.abs((p - akhir) @ a) < .024), .8)

bpy.ops.wm.read_factory_settings(use_empty=True); A = bpy.context.scene; A.render.engine = 'CYCLES'; A.cycles.device = 'CPU'; A.render.threads_mode = 'FIXED'; A.render.threads = len(os.sched_getaffinity(0))
if not A.world: A.world = bpy.data.worlds.new('dunia')
buat_muka(); catat('muka'); buat_isi_muka(); buat_rambut(); catat('rambut'); buat_caping(); catat('caping'); buat_badan(); catat('badan'); [f(i) for i in (0, 1) for f in (buat_kaki, buat_tangan)]; catat('kaki dan tangan')
hitung = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons); catat('segitiga rinci', sum(hitung(t) for _, t, _, _ in BENDA), 'ringan', sum(hitung(r) for _, _, r, _ in BENDA)); [catat('  ', r.name, hitung(t), '->', hitung(r)) for _, t, r, _ in BENDA]
def buka_gambar():
    for o in bpy.data.objects: o.select_set(False)
    for _, _, r, bobot in BENDA:
        r.select_set(True); bpy.context.view_layer.objects.active = r; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT'); r.select_set(False)
        u = r.data.uv_layers.active.data; q = np.empty(len(u) * 2); u.foreach_get('uv', q); q = q.reshape(-1, 2); luas = sum(p.area for p in r.data.polygons); isi = 0
        for p in r.data.polygons: k = q[list(p.loop_indices)]; isi += abs(np.dot(k[:, 0], np.roll(k[:, 1], 1)) - np.dot(k[:, 1], np.roll(k[:, 0], 1))) / 2
        u.foreach_set('uv', (q * sqrt(luas / max(isi, 1e-9)) * bobot * .2).ravel())
    for _, _, r, _ in BENDA: r.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=3 / UK); bpy.ops.object.mode_set(mode='OBJECT')
if 'bentuk' not in ARG: buka_gambar(); catat('gambar ditata')
for b, t, r, _ in BENDA: t['bagian'] = r['bagian'] = b
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HASIL, 'bentuk.blend'))
