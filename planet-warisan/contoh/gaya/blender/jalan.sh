# Membuat tokoh.glb dari awal: bash jalan.sh <blender> <folder hasil> [ukuran]. Pembakarannya dibagi tiga dan jalan bersamaan.
B=$1; H=$2; U=${3:-1024}; D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$H"; p() { "$@" < /dev/null 2>&1 | grep -E '^\[|detik|Error|error:|Traceback|line [0-9]' | grep -v CUEW; }
p taskset -c 5,6,9,10,11 "$B" -b --factory-startup -P "$D/buat.py" -- "$H" $U | grep -v ' -> '; for k in "warna 5" "arah 6" "teduh 9,10,11"; do set -- $k; p taskset -c $2 "$B" -b "$H/bentuk.blend" -P "$D/bakar.py" -- "$H" $U $1 & done; wait
p taskset -c 9,10,11 "$B" -b "$H/bentuk.blend" -P "$D/bakar.py" -- "$H" $U jadi
