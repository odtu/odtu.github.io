// Shapes and materials shared by the 3D models. Outer radius of a motor is about 0.8.
import * as THREE from '../three.module.min.js';
export { THREE };

export const metal = (color, roughness, metalness = 1) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

// Round plate with a centre hole and extra holes [x, y, radius]
export function plate(outer, inner, depth, holes = []) {
  const s = new THREE.Shape().absarc(0, 0, outer, 0, Math.PI * 2);
  const hole = (x, y, r) => s.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true));
  if (inner) { hole(0, 0, inner); }
  holes.forEach(h => hole(...h));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 96 });
  g.translate(0, 0, -depth / 2);
  return g;
}
export const ringOfHoles = (n, r, size) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2 + .3; return [Math.cos(a) * r, Math.sin(a) * r, size];
});
// Ring of n magnets; skew slants them, colours alternate
export function magnetRing(n, inner, outer, z, materials, skew = 0) {
  const g = new THREE.Group(), half = Math.PI / n * .86, s = new THREE.Shape();
  s.absarc(0, 0, outer, -half + skew, half + skew).absarc(0, 0, inner, half * .92 - skew, -half * .92 - skew, true);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2, curveSegments: 12 });
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, materials[i % 2]); m.rotation.z = i / n * Math.PI * 2; m.position.z = z - .022; g.add(m);
  }
  return g;
}
export function rod(r, length, material, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, length, 48), material); m.rotation.x = Math.PI / 2; m.position.z = z; return m;
}
