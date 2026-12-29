# Memindahkan rincian bentuk ke gambar, lalu menyimpannya jadi tokoh.glb. Tiga bagian pertama boleh dijalankan bersamaan, `jadi` sesudahnya.
#   blender -b <folder hasil>/bentuk.blend -P bakar.py -- <folder hasil> <ukuran> <warna|arah|teduh|jadi> [nama berkas glb]
import bpy, sys, os, time
import numpy as np
ARG = sys.argv[sys.argv.index('--') + 1:]; HASIL, UK, KERJA = ARG[0], int(ARG[1]), ARG[2]; MULAI = time.time(); A = bpy.context.scene; berkas = lambda n: os.path.join(HASIL, n)
SENDI = dict(badan=(0, 0, 0), kaki0=(-.18, .62, 0), kaki1=(.18, .62, 0), tangan0=(-.27, .95, 0), tangan1=(.27, .95, 0), kepala=(0, 1.1, 0)); R_ = [o for o in bpy.data.objects if o.name.endswith('_R')]; T_ = {o.name[:-2]: o for o in bpy.data.objects if o.name.endswith('_T')}
JARAK = dict(rambut=.007, alas=.006, tali=.008, ekor=.012)  # Yang berdempetan dibakar dari dekat, supaya tidak tertukar dengan tetangganya.
def gambar(nama, data=True): g = bpy.data.images.new(nama, UK, UK, alpha=False, float_buffer=data); g.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return g
def bakar(jenis, nama, sampel, semua=False, **o):
    A.render.engine = 'CYCLES'; A.cycles.samples = sampel; A.cycles.use_denoising = False; A.render.threads_mode = 'FIXED'; A.render.threads = len(os.sched_getaffinity(0)); g = gambar(nama); m = bpy.data.materials.new('target'); m.use_nodes = True; n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = g; m.node_tree.nodes.active = n
    for x in bpy.data.objects: x.hide_render = not (semua and x.name.endswith('_T')); x.select_set(False)
    for i, r in enumerate(R_):
        t = T_[r.name[:-2]]; r.data.materials.clear(); r.data.materials.append(m); r.hide_render = t.hide_render = False; r.select_set(True); t.select_set(True); bpy.context.view_layer.objects.active = r; bpy.ops.object.bake(type=jenis, use_selected_to_active=True, cage_extrusion=JARAK.get(r.name.rstrip('_R').rstrip('01'), .02), max_ray_distance=.05, margin=6, use_clear=i == 0, **o); r.select_set(False); t.select_set(False); r.hide_render = True; t.hide_render = not semua
    q = np.empty(UK * UK * 4, np.float32); g.pixels.foreach_get(q); np.save(berkas(nama + '.npy'), q.reshape(UK, UK, 4)[..., :3]); print(f'{nama} {time.time() - MULAI:.1f} detik', flush=True)
if KERJA == 'warna': bakar('DIFFUSE', 'warna', 1, pass_filter={'COLOR'}); bakar('ROUGHNESS', 'kasar', 1)
if KERJA == 'arah': bakar('NORMAL', 'arah', 4)
if KERJA == 'teduh': A.world.light_settings.distance = .55; bakar('AO', 'teduh', 40, True)
if KERJA == 'jadi':
    w, k, n, t = (np.load(berkas(f + '.npy')) for f in ('warna', 'kasar', 'arah', 'teduh')); t = t[..., :1]; q = np.pad(t[..., 0], 1, 'edge'); t = (sum(q[1 + a:UK + 1 + a, 1 + b:UK + 1 + b] * (4 - 2 * abs(a) - 2 * abs(b) + abs(a * b)) for a in (-1, 0, 1) for b in (-1, 0, 1)) / 16)[..., None]
    # Sela yang teduh dibuat hangat, bukan abu-abu, seperti cahaya yang menembus kulit.
    t = np.clip(t * 1.12, 0, 1) ** 1.15; w = np.clip(w * (np.array([.46, .24, .26]) * (1 - t) + t), 0, 1); w = np.where(w <= .0031308, w * 12.92, 1.055 * w ** (1 / 2.4) - .055)
    def simpan(nama, x, data): g = gambar(nama, False); g.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; g.pixels.foreach_set(np.concatenate([x, np.ones((UK, UK, 1))], 2).astype(np.float32).ravel()); g.filepath_raw = berkas(nama + '.png'); g.file_format = 'PNG'; g.save(); g.pack(); return g
    m = bpy.data.materials.new('tokoh'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']; p.inputs['Metallic'].default_value = 0; a, b, c = (N.new('ShaderNodeTexImage') for _ in range(3)); a.image, b.image, c.image = simpan('gWarna', w, False), simpan('gKasar', np.concatenate([np.ones_like(k[..., :1]), k[..., :1], np.zeros_like(k[..., :1])], 2), True), simpan('gArah', n, True)
    s, nm = N.new('ShaderNodeSeparateColor'), N.new('ShaderNodeNormalMap'); L.new(a.outputs[0], p.inputs['Base Color']); L.new(b.outputs[0], s.inputs[0]); L.new(s.outputs[1], p.inputs['Roughness']); L.new(c.outputs[0], nm.inputs['Color']); L.new(nm.outputs[0], p.inputs['Normal']); jadi = []
    for bagian, (x, y, z) in SENDI.items():
        X = [o for o in bpy.data.objects if o.name.endswith('_R') and o['bagian'] == bagian]
        for o in bpy.data.objects: o.select_set(o in X)
        bpy.context.view_layer.objects.active = X[0]; bpy.ops.object.join(); o = X[0]; o.name = bagian; o.data.materials.clear(); o.data.materials.append(m); [setattr(f, 'material_index', 0) for f in o.data.polygons]; o.data.transform(__import__('mathutils').Matrix.Translation((-x, z, -y))); o.location = (x, -z, y); jadi.append(o)
    for o in bpy.data.objects: o.select_set(o in jadi)
    nama = berkas(ARG[3] if len(ARG) > 3 else 'tokoh.glb'); bpy.ops.export_scene.gltf(filepath=nama, use_selection=True, export_image_format='WEBP', export_image_quality=88, export_yup=True, export_animations=False, export_vertex_color='NONE'); print('segitiga', sum(len(f.vertices) - 2 for o in jadi for f in o.data.polygons), 'ukuran', os.path.getsize(nama), f'{time.time() - MULAI:.1f} detik')
