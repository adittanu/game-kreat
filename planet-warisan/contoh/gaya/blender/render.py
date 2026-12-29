# Memotret tokohnya dengan Cycles, mesin render Blender. Ini batas atas mutu gambarnya, bukan yang tampil di game: satu gambar butuh beberapa detik.
#   blender -b <folder hasil>/bentuk.blend -P render.py -- <hasil.png> [badan|muka|belakang] [lebar] [tinggi] [sampel] [putar]
import bpy, sys, os, math
from mathutils import Vector
ARG = sys.argv[sys.argv.index('--') + 1:]; HASIL = ARG[0]; BIDIK = ARG[1] if len(ARG) > 1 else 'badan'; L, T, N = (int(ARG[i]) if len(ARG) > i else v for i, v in ((2, 650), (3, 900), (4, 48))); PUTAR = float(ARG[5]) if len(ARG) > 5 else .42
A = bpy.context.scene; K = lambda x, y, z: Vector((x, -z, y)); lin = lambda h: tuple(((lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))) + (1,)
A.render.engine = 'CYCLES'; A.cycles.samples = N; A.cycles.use_denoising = True; A.cycles.denoiser = 'OPENIMAGEDENOISE'; A.render.threads_mode = 'FIXED'; A.render.threads = len(os.sched_getaffinity(0)); A.render.resolution_x, A.render.resolution_y, A.render.resolution_percentage = L, T, 100; A.view_settings.view_transform = 'Standard'; A.view_settings.exposure = 0
poros = bpy.data.objects.new('poros', None); A.collection.objects.link(poros)
for o in list(A.objects):
    if o.name.endswith('_R'): o.hide_render = True
    elif o.name.endswith('_T'): o.parent = poros
poros.rotation_euler[2] = PUTAR
for m in bpy.data.materials:
    if m.get('daging'): p = m.node_tree.nodes['Principled BSDF']; p.inputs['Subsurface Weight'].default_value = .35; p.inputs['Subsurface Radius'].default_value = (.12, .045, .025); p.inputs['Subsurface Scale'].default_value = .5
    if m.name in ('kaus', 'kain', 'celana'): p = m.node_tree.nodes['Principled BSDF']; p.inputs['Sheen Weight'].default_value = .35
def rumput():
    import random; r = random.Random(3); J = 26; P, F, C = [], [], []; dib = lambda x, z: -J + math.sqrt(J * J - x * x - z * z)
    for _ in range(26000):
        x, z = r.uniform(-4.5, 4.5), r.uniform(-9, 3.2); y = dib(x, z); a = r.uniform(0, 6.28); t = r.uniform(.05, .11) * (1 + .5 * math.sin(x * 3) * math.sin(z * 2.3)); w = .012; dx, dz = math.sin(a), math.cos(a); m = r.uniform(.02, .06); n = len(P); mx, mz = r.uniform(-1, 1) * m, r.uniform(-1, 1) * m
        for k, h in ((-1, 0), (1, 0), (1, .55), (-1, .55), (0, 1)): e = w * (1 if h == 0 else .75 if h < 1 else 0); P.append(K(x + dx * k * e + mx * h * h, y + t * h, z + dz * k * e + mz * h * h)); C.append((.10 + .14 * h, .30 + .30 * h, .035 + .03 * h, 1))
        F += [(n, n + 1, n + 2, n + 3), (n + 3, n + 2, n + 4)]
    me = bpy.data.meshes.new('rumput'); me.from_pydata(P, [], F); me.shade_smooth(); a = me.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); [setattr(a.data[i], 'color', c) for i, c in enumerate(C)]; o = bpy.data.objects.new('rumput', me); A.collection.objects.link(o)
    m = bpy.data.materials.new('rumput'); m.use_nodes = True; N_, L_ = m.node_tree.nodes, m.node_tree.links; p = N_['Principled BSDF']; v = N_.new('ShaderNodeVertexColor'); v.layer_name = 'warna'; L_.new(v.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .7; me.materials.append(m)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=200, ring_count=120, radius=J, location=K(0, -J, 0)); b = bpy.context.object; b.data.shade_smooth(); m = bpy.data.materials.new('tanah'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.13, .34, .045, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; b.data.materials.append(m)
rumput()
def lampu(jenis, letak, kuat, warna, **o): d = bpy.data.lights.new(jenis, jenis); d.energy = kuat; d.color = lin(warna)[:3]; [setattr(d, k, v) for k, v in o.items()]; x = bpy.data.objects.new(jenis, d); A.collection.objects.link(x); x.location = K(*letak); x.rotation_euler = (K(0, 1.1, 0) - x.location).to_track_quat('-Z', 'Y').to_euler()
lampu('SUN', (-2.9, 6.2, 6.2), 3.3, '#ffe9c8', angle=.12); lampu('AREA', (3.6, 3.4, -4.2), 260, '#a9d4ff', size=3)
w = A.world or bpy.data.worlds.new('dunia'); A.world = w; w.use_nodes = True; N_, L_ = w.node_tree.nodes, w.node_tree.links; bg = N_['Background']; g, r, c = N_.new('ShaderNodeTexCoord'), N_.new('ShaderNodeValToRGB'), N_.new('ShaderNodeSeparateXYZ'); L_.new(g.outputs['Generated'], c.inputs[0]); L_.new(c.outputs['Z'], r.inputs[0]); L_.new(r.outputs[0], bg.inputs[0]); r.color_ramp.elements[0].color = lin('#d8f1ff'); r.color_ramp.elements[1].color = lin('#62b3ee'); r.color_ramp.elements[1].position = .45; bg.inputs[1].default_value = .85
kx, ky, kz, ty = dict(badan=(.12, 1.75, 6.6, 1.13), muka=(0, 1.75, 4.1, 1.52), belakang=(.12, 1.75, -6.6, 1.13))[BIDIK]; k = max(1, .62 / (L / T)); d = bpy.data.cameras.new('kamera'); d.sensor_fit = 'VERTICAL'; d.angle = math.radians(26); o = bpy.data.objects.new('kamera', d); A.collection.objects.link(o); A.camera = o; o.location = K(kx * k, ty + (ky - ty) * k, kz * k); o.rotation_euler = (K(0, ty, 0) - o.location).to_track_quat('-Z', 'Y').to_euler()
A.render.filepath = HASIL; A.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
