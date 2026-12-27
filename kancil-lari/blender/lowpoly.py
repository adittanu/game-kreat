# Alat bantu membuat model low-poly: muka datar, warna per sudut, tanpa tekstur.
# Sumbu Blender: +Y = arah lari, +Z = atas. Setelah ekspor: -Z = arah lari, +Y = atas.
import math, random
import bpy
from mathutils import Vector, Euler

MAT = bpy.data.materials.new("warna")
STAT = []


def rgb(h):
    return h if isinstance(h, tuple) else tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    t = max(0, min(1, t))
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def daun(a, b):
    return lambda p, n, c: mix(a, b, n.z * .55 + .45)


class Model:
    """Kumpulan muka datar. Fungsi warna menerima (titik, arah muka, tengah muka); hasil None berarti muka dilewati."""

    def __init__(self, name, origin=(0, 0, 0), ao=None, vary=.05, seed=None):
        random.seed(seed or name)      # bentuk tiap model tetap sama walaupun model lain berubah
        self.name, self.o, self.ao, self.vary = name, Vector(origin), ao, vary
        self.v, self.f, self.c = [], [], []

    def face(self, pts, col, center=None, both=False):
        pts = [Vector(p) for p in pts]
        n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
        mid = sum(pts, Vector()) / len(pts)
        if center is not None and n.dot(mid - Vector(center)) < 0:
            pts.reverse()
            n = -n
        if n.length:
            n.normalize()
        k = 1 + random.uniform(-self.vary, self.vary)
        for flip in ((False, True) if both else (False,)):
            ps = list(reversed(pts)) if flip else pts
            cs = [col(p, n, mid) if callable(col) else rgb(col) for p in ps]
            if cs[0] is None:
                return
            i = len(self.v)
            self.v += ps
            self.f.append(tuple(range(i, i + len(ps))))
            for p, c in zip(ps, cs):
                s = k * (.62 + .38 * max(0, min(1, p.z / self.ao)) if self.ao else 1)
                self.c.append(tuple(min(1, x * s) for x in c))

    def box(self, c, size, col, rot=(0, 0, 0), top=1):
        R, c, (hx, hy, hz) = Euler(rot).to_matrix(), Vector(c), (x / 2 for x in size)
        P = [R @ Vector((x * hx * (top if z > 0 else 1), y * hy * (top if z > 0 else 1), z * hz)) + c
             for z in (-1, 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for f in ((0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            self.face([P[i] for i in f], col, c)

    def ico(self, c, r, col, sub=1, jit=0, rot=(0, 0, 0), flat=None):
        t = (1 + 5 ** .5) / 2
        vs = [Vector(p).normalized() for p in [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t),
              (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]]
        fs = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
              (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
        for _ in range(sub - 1):
            seen, new = {}, []

            def m(a, b):
                k = (min(a, b), max(a, b))
                if k not in seen:
                    seen[k] = len(vs)
                    vs.append((vs[a] + vs[b]).normalized())
                return seen[k]
            for a, b, d in fs:
                x, y, z = m(a, b), m(b, d), m(d, a)
                new += [(a, x, z), (b, y, x), (d, z, y), (x, y, z)]
            fs = new
        r = (r, r, r) if isinstance(r, (int, float)) else r
        R = Euler(rot).to_matrix()
        c = Vector(c)
        ps = []
        for p in vs:
            q = Vector(a * b for a, b in zip(p, r)) * (1 + random.uniform(-jit, jit))
            q = R @ q + c
            if flat is not None:
                q.z = max(q.z, flat)
            ps.append(q)
        for f in fs:
            self.face([ps[i] for i in f], col, c)

    def tube(self, pts, rad, col, n=6, cap=None, twist=0):
        pts = [Vector(p) for p in pts]
        d = (pts[-1] - pts[0]).normalized()
        ref = Vector((1, 0, 0)) if abs(d.x) < .8 else Vector((0, 1, 0))
        rings = []
        for i, p in enumerate(pts):
            a = pts[max(0, i - 1)]
            b = pts[min(len(pts) - 1, i + 1)]
            t = (b - a).normalized()
            u = (ref - t * ref.dot(t)).normalized()
            w = t.cross(u)
            rings.append([p + (u * math.cos(k) + w * math.sin(k)) * rad[i]
                          for k in (2 * math.pi * j / n + twist for j in range(n))])
        for i in range(len(pts) - 1):
            mid = (pts[i] + pts[i + 1]) / 2
            for j in range(n):
                q = [rings[i][j], rings[i][(j + 1) % n], rings[i + 1][(j + 1) % n], rings[i + 1][j]]
                cc = col[j % len(col)] if isinstance(col, list) else col
                self.face(q, cc, mid)
        for i, k in ((0, 1), (-1, -2)):
            if rad[i] > .001:
                self.face(rings[i], cap or (col[0] if isinstance(col, list) else col), pts[k])

    def loop(self, pts, r, col, n=4):
        """Pipa tertutup, misalnya bibir jaring."""
        pts = [Vector(p) for p in pts]
        c, k = sum(pts, Vector()) / len(pts), len(pts)
        up = (pts[1] - pts[0]).cross(pts[2] - pts[1]).normalized()
        rings = []
        for p in pts:
            u = (p - c).normalized()
            rings.append([p + (u * math.cos(a) + up * math.sin(a)) * r for a in (2 * math.pi * j / n for j in range(n))])
        for i in range(k):
            mid = (pts[i] + pts[(i + 1) % k]) / 2
            for j in range(n):
                self.face([rings[i][j], rings[i][(j + 1) % n], rings[(i + 1) % k][(j + 1) % n], rings[(i + 1) % k][j]], col, mid)

    def leaf(self, base, ang, length, width, up, droop, col, seg=4, fold=.25, tip=None):
        base = Vector(base)
        dx, dy = math.cos(ang), math.sin(ang)
        side = Vector((-dy, dx, 0))
        rows = []
        for i in range(seg + 1):
            t = i / seg
            p = base + Vector((dx, dy, 0)) * length * t * (1 - .15 * t) + Vector((0, 0, up * t - droop * t * t))
            w = width * math.sin(math.pi * min(1, .12 + t * .88)) * (1 if t < 1 else 0)
            rows.append((p, p + side * w + Vector((0, 0, -w * fold)), p - side * w + Vector((0, 0, -w * fold))))
        for i in range(seg):
            c0 = col if tip is None else (lambda p, n, m, i=i: mix(col, tip, (i + .5) / seg))
            a, b = rows[i], rows[i + 1]
            for s in (1, 2):
                q = [a[0], a[s], b[s], b[0]] if i < seg - 1 else [a[0], a[s], b[0]]
                self.face(q, c0, both=True)

    def grid(self, XS, YS, tinggi, warna, geser=None):
        """Permukaan tanah sepanjang YS[-1] meter yang ujungnya menyambung ke awalnya sendiri."""
        rows = [[(x + (geser(x) if geser else 0), tinggi(x)) for x in XS] for _ in YS[:-1]]
        rows.append(rows[0])
        for j in range(len(YS) - 1):
            a, b, y0, y1 = rows[j], rows[j + 1], YS[j], YS[j + 1]
            for i in range(len(XS) - 1):
                q = [Vector((a[i][0], y0, a[i][1])), Vector((a[i + 1][0], y0, a[i + 1][1])),
                     Vector((b[i + 1][0], y1, b[i + 1][1])), Vector((b[i][0], y1, b[i][1]))]
                c = warna((XS[i] + XS[i + 1]) / 2, j)
                if c is None:
                    continue
                for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                    self.face(t, c, (q[0].x, y0, -50))

    def done(self):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata([tuple(p - self.o) for p in self.v], [], self.f)
        me.materials.append(MAT)
        ca = me.color_attributes.new("Col", 'BYTE_COLOR', 'CORNER')
        ca.data.foreach_set("color_srgb", [x for c in self.c for x in (*c, 1)])
        me.color_attributes.active_color = ca
        ob = bpy.data.objects.new(self.name, me)
        ob.location = self.o
        bpy.context.scene.collection.objects.link(ob)
        STAT.append((self.name, sum(len(f) - 2 for f in self.f)))
        return ob
