// Axial-flux motor with flat windings, after the lab's published drawing (images/techpic/zamazingo1.png).
// Proportions are approximate.
import { THREE, metal, plate, ringOfHoles, magnetRing, rod } from './kit.js';

// One layer of flat conductors: straight in the middle, slanted at both ends
function conductors(n, side, z, material) {
  const at = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  const path = [[.83, .2], [.68, .06], [.46, -.06], [.31, -.34]], w = .0095;
  const left = path.map(([r, a]) => at(r, side * a + w / r)), right = path.map(([r, a]) => at(r, side * a - w / r)).reverse();
  const s = new THREE.Shape([...left, ...right].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1 });
  const mesh = new THREE.InstancedMesh(geo, material, n), turn = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { mesh.setMatrixAt(i, turn.makeRotationZ(i / n * Math.PI * 2).setPosition(0, 0, z)); }
  mesh.frustumCulled = false;
  return mesh;
}
export default function () {
  const steel = metal(0x8b9097, .38), alu = metal(0xc4c9d1, .3), copper = metal(0xe0a05a, .3);
  const poles = [metal(0xb3322b, .45, .3), metal(0x5563ad, .45, .3)];
  const [yoke, mags, stator, rotor2] = Array.from({ length: 4 }, () => new THREE.Group());
  yoke.add(new THREE.Mesh(plate(.86, .07, .06, ringOfHoles(6, .3, .05)), steel), rod(.068, .34, alu, .14));
  mags.add(magnetRing(12, .48, .78, 0, poles, .09));
  stator.add(conductors(84, 1, .004, copper), conductors(84, -1, -.046, copper));
  rotor2.add(magnetRing(12, .48, .78, .055, poles, .09), new THREE.Mesh(plate(.86, .07, .06, ringOfHoles(6, .3, .05)), steel), rod(.068, .34, alu, -.2));
  return {
    parts: [yoke, mags, stator, rotor2],
    closed: [.145, .085, 0, -.14],
    open: [1.45, .75, 0, -1],
    radius: [.86, .78, .83, .86],
    main: 2
  };
}
