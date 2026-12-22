// PCB motor, after the lab's published exploded drawing (images/techpic/pcb3.png). Proportions are approximate.
import { THREE, metal, plate, ringOfHoles, magnetRing, rod } from './kit.js';

export default function ({ image, anisotropy }) {
  const steel = metal(0x4a4d52, .42), alu = metal(0xc4c9d1, .3), magnets = [metal(0xa9adb3, .22), metal(0x85898f, .26)];
  const [cover, core, mags, stator, rotor2] = Array.from({ length: 5 }, () => new THREE.Group());

  const hub = new THREE.Mesh(plate(.13, .07, .2), alu); hub.position.z = .12;
  cover.add(new THREE.Mesh(plate(.5, .07, .04, [...ringOfHoles(6, .36, .026), ...ringOfHoles(4, .2, .02)]), alu), hub);
  core.add(new THREE.Mesh(plate(.83, .4, .06), steel));
  mags.add(magnetRing(16, .47, .8, 0, magnets));
  rotor2.add(magnetRing(16, .47, .8, .05, magnets), new THREE.Mesh(plate(.83, .1, .06, ringOfHoles(6, .36, .026)), steel), rod(.068, .34, alu, -.2));

  // The stator shows the picture of the real board; stacked copies give it its thickness
  const map = new THREE.TextureLoader().load(image);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = anisotropy;
  const board = new THREE.PlaneGeometry(2, 2 * 831 / 852), layers = 9;
  for (let i = 0; i < layers; i++) {
    const face = i === 0 || i === layers - 1;
    const m = new THREE.Mesh(board, new THREE.MeshStandardMaterial({
      map, alphaTest: .5, side: THREE.DoubleSide, roughness: .42, metalness: face ? .35 : .1, color: face ? 0xffffff : 0x30307a }));
    m.position.z = (i / (layers - 1) - .5) * .032; stator.add(m);
  }
  return {
    parts: [cover, core, mags, stator, rotor2],
    closed: [.17, .115, .055, 0, -.105],     // position of each part along the shaft
    open: [1.75, 1.2, .62, 0, -.85],
    radius: [.5, .83, .8, .8, .83],          // where the label touches the part
    main: 3                                  // the part that stays, seen from the front, at the end
  };
}
