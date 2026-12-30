// Kaca helm toples. Terpisah dari isi.js karena bening, sedangkan semua bentuk lain digabung jadi satu bahan yang tidak tembus pandang.
import * as THREE from 'three';
let bentuk = null, bahan = null;
/** Memasang atau melepas kacanya di kepala, menurut yang dipakai P. kepala: bagian kepala dari rakitOrang(), titik nolnya di leher. */
export function pasangKaca(kepala, P) {
  const lama = kepala.getObjectByName('kaca'), perlu = P?.kepala?.[0] === 'toples'; if (!!lama === perlu) return; if (lama) { kepala.remove(lama); return; }
  bentuk ??= new THREE.LatheGeometry([[0.68, -0.5], [0.75, -0.4], [0.8, -0.26], [0.828, -0.08], [0.832, 0.12], [0.82, 0.32], [0.78, 0.48], [0.7, 0.61], [0.57, 0.7]].map(([x, y]) => new THREE.Vector2(x, y)), 36);
  // Bening di tengah, makin putih ke pinggir, lalu ditutup garis tinta tipis seperti benda lainnya. Kilat miringnya selalu di kiri atas layar, dan sisi belakangnya sedikit berembun, supaya dari belakang tidak kelihatan seperti toples berisi hitam.
  bahan ??= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN, vP; varying float vB; void main() { vB = smoothstep(0.1, -0.6, normal.z); vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vP = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 vN, vP; varying float vB; void main() { float h = abs(dot(normalize(vN), normalize(-vP))), tepi = pow(1.0 - h, 2.2), tinta = 1.0 - smoothstep(0.17, 0.23, h), k = dot(normalize(vN) * sign(dot(normalize(vN), normalize(-vP))), vec3(-0.76, 0.65, 0.0)), kilat = smoothstep(0.34, 0.37, k) * (1.0 - smoothstep(0.53, 0.56, k)) + smoothstep(0.62, 0.64, k) * (1.0 - smoothstep(0.7, 0.72, k)); gl_FragColor = vec4(mix(mix(vec3(0.72, 0.93, 1.0), vec3(1.0), kilat), vec3(0.13, 0.08, 0.2), tinta), mix(min(0.9, 0.1 + vB * 0.3 + tepi * 0.6 + kilat * 0.38), 0.92, tinta)); }' });
  const o = new THREE.Mesh(bentuk, bahan); o.name = 'kaca'; o.position.set(0, 0.4, 0); o.scale.setScalar(1.16); o.castShadow = o.receiveShadow = false; o.renderOrder = 4; kepala.add(o);
}
