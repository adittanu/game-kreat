# Membuat semua model Kancil Lari lalu mengekspornya ke models.glb dan src/models.js.
# Jalankan: npm run models   (atau: blender -b --factory-startup -P blender/models.py -- <folder proyek>)
import base64, os, sys
import bpy

OUT = sys.argv[-1]
sys.path.insert(0, os.path.join(OUT, "blender"))
sys.dont_write_bytecode = True
bpy.ops.wm.read_factory_settings(use_empty=True)

import tokoh, umum, kebun, hutan, pantai, kawah  # noqa: E401,F401  tiap berkas membuat modelnya saat dimuat
from lowpoly import STAT

glb = os.path.join(OUT, "blender/models.glb")
# Arah muka tidak ikut disimpan karena game menghitungnya sendiri. Berkasnya jadi sepertiga lebih kecil.
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False,
                          export_normals=False, export_texcoords=False, export_animations=False, export_yup=True)
raw = open(glb, "rb").read()
with open(os.path.join(OUT, "src/models.js"), "w") as f:
    f.write("// Dibuat otomatis oleh blender/models.py. Isinya models.glb dalam base64.\nexport const MODELS = '" + base64.b64encode(raw).decode() + "';\n")
print("HASIL", len(raw) // 1024, "KB", dict(STAT))
