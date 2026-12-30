import { box, cylinder, place, sphere, tapered } from '../../utils/geometry.js';

const DARK = 0x3b3440;
const GLASS = 0x5b7f95;
const GOLD = 0xf4b72f;
const TILE = 0xe2772e;
const TILE_EDGE = 0x2f8f5b;
const CREAM = 0xfff1cf;
const STEEL = 0xc7d0d6;

/*
 * Buildings face +X (the road), with the front wall at x = 0 and their width
 * centred on z = 0.
 */

/** Narrow shophouse with a shop below and shuttered balconies above. */
export function shophouse({ floors, wall, trim = CREAM, shutter, awning, sign, roof = 'flat' }) {
  const width = 5.7;
  const depth = 7;
  const floorHeight = 3;
  const height = floors * floorHeight;

  const parts = [
    box(wall, [depth, height, width], [-depth / 2, height / 2, 0]),
    box(DARK, [0.1, 2.3, width - 1.1], [0.01, 1.15, 0]),
    box(sign, [0.16, 0.55, width - 0.7], [0.08, 2.78, 0]),
    box(trim, [0.18, 0.1, width - 0.5], [0.09, 3.08, 0]),
    box(awning, [1.6, 0.07, width - 0.5], [0, 0, 0]).rotateZ(-0.32).translate(0.76, 2.2, 0),
    box(trim, [0.24, height, 0.24], [0.02, height / 2, -width / 2 + 0.12]),
    box(trim, [0.24, height, 0.24], [0.02, height / 2, width / 2 - 0.12]),
    box(trim, [depth + 0.4, 0.26, width + 0.08], [-depth / 2 + 0.1, height, 0]),
  ];
  // Goods in the shop front.
  for (const [z, color] of [[-1.5, 0xf2c14e], [-0.5, 0x6ec1b8], [0.6, 0xe86a58], [1.5, 0xf5f0e1]]) {
    parts.push(box(color, [0.3, 0.8, 0.7], [0.12, 0.4, z]));
  }

  for (let floor = 1; floor < floors; floor += 1) {
    const y = floor * floorHeight;
    parts.push(
      box(trim, [0.95, 0.14, width - 0.5], [0.47, y + 0.12, 0]),
      box(trim, [0.07, 0.08, width - 0.5], [0.9, y + 1, 0]),
    );
    for (let z = -2.4; z <= 2.41; z += 0.6) {
      parts.push(box(trim, [0.06, 0.85, 0.07], [0.9, y + 0.6, z]));
    }
    for (const z of [-1.35, 1.35]) {
      parts.push(
        box(GLASS, [0.06, 1.8, 0.75], [0.02, y + 1.2, z]),
        box(shutter, [0.1, 1.85, 0.4], [0.05, y + 1.2, z - 0.58]),
        box(shutter, [0.1, 1.85, 0.4], [0.05, y + 1.2, z + 0.58]),
        box(trim, [0.16, 0.12, 1.7], [0.06, y + 2.2, z]),
      );
    }
  }

  if (roof === 'tile') {
    parts.push(tapered(0xc9583a, [depth + 0.7, 1.7, width + 0.05], [-depth / 2, height + 0.95, 0], [0.25, 1]));
  } else {
    parts.push(
      box(trim, [0.12, 0.7, width], [0.1, height + 0.45, 0]),
      cylinder(STEEL, [0.55, 0.55, 1.2], [-1.6, height + 1, 1.2], 12), // Water tank.
      box(0x8d96a0, [1.2, 0.9, 1.4], [-2, height + 0.55, -1.3]),
    );
  }
  return parts;
}

/** Tiered roof with gold gable and horn-like finials; the ridge runs along X. */
function tieredRoof(depth, width, y, tiers) {
  const parts = [];
  for (let tier = 0; tier < tiers; tier += 1) {
    const scale = 1 - tier * 0.2;
    const w = width * scale;
    const d = depth * (1 + (tiers - 1 - tier) * 0.1);
    const h = w * 0.42;
    const base = y + tier * width * 0.13;
    parts.push(
      tapered(TILE_EDGE, [d, h, w], [0, base + h / 2, 0], [1, 0]),
      tapered(TILE, [d - 0.5, h, w - 0.1], [0, base + h / 2 + 0.09, 0], [1, 0]),
      tapered(GOLD, [d + 0.12, h * 0.74, w * 0.74], [0, base + h * 0.37, 0], [1, 0]),
    );
    for (const end of [-1, 1]) {
      const horn = tapered(GOLD, [0.16, 1.3, 0.16], [0, 0.65, 0], [0.1, 0.1]).rotateZ(-end * 0.3);
      parts.push(horn.translate((end * d) / 2, base + h - 0.1, 0));
    }
  }
  return parts;
}

/** Golden stacked spire, as on the Royal Palace. */
const spire = (y) => [
  tapered(GOLD, [2.2, 1.2, 2.2], [0, y + 0.6, 0], [0.7, 0.7]),
  tapered(GOLD, [1.6, 1.2, 1.6], [0, y + 1.6, 0], [0.65, 0.65]),
  cylinder(GOLD, [0.02, 0.5, 3.4], [0, y + 3.8, 0], 8),
];

/** Khmer temple hall, about 15 m wide, on a stepped platform. */
export function temple() {
  const parts = [
    box(0xe9dcc0, [13, 0.6, 16], [-6, 0.3, 0]),
    box(CREAM, [12, 0.6, 14.4], [-6, 0.9, 0]),
    box(CREAM, [9, 4, 10], [-6, 3.2, 0]),
    box(GOLD, [9.1, 0.3, 10.1], [-6, 4.9, 0]),
  ];
  for (let z = -6; z <= 6; z += 2) {
    parts.push(
      cylinder(CREAM, [0.24, 0.28, 4], [-0.6, 3.2, z], 10),
      box(GOLD, [0.7, 0.3, 0.7], [-0.6, 5.1, z]),
    );
  }
  for (const z of [-3, 3]) parts.push(box(0x8e3b2f, [0.1, 2.4, 1.2], [-1.46, 2.5, z]));
  parts.push(box(GOLD, [0.12, 3, 1.9], [-1.46, 2.7, 0]), box(0x8e3b2f, [0.16, 2.7, 1.5], [-1.46, 2.55, 0]));
  parts.push(...place([...tieredRoof(11, 13.4, 5.2, 3), ...spire(12)], [-6, 0, 0]));
  return parts;
}

/** Low palace-style wall with leaf-shaped crenellations, along Z. */
export function templeWall(length) {
  const parts = [
    box(0xf7d774, [0.4, 1.3, length], [0, 0.65, 0]),
    box(CREAM, [0.55, 0.14, length], [0, 1.35, 0]),
  ];
  const count = Math.floor(length / 0.9);
  for (let i = 0; i < count; i += 1) {
    const z = -length / 2 + (i + 0.5) * (length / count);
    parts.push(tapered(CREAM, [0.2, 0.55, 0.5], [0, 1.68, z], [1, 0.15]));
  }
  return parts;
}

/** Small open pavilion for the promenade. */
export const pavilion = () => [
  box(0xe9dcc0, [3.6, 0.3, 4.4], [0, 0.15, 0]),
  ...[-1.4, 1.4].flatMap((x) => [-1.8, 1.8].map((z) => cylinder(CREAM, [0.13, 0.16, 2.6], [x, 1.6, z], 8))),
  sphere(GOLD, 0.35, [0, 0.95, 0], [1, 1.2, 1], 10), // Shrine.
  box(CREAM, [0.9, 0.4, 0.9], [0, 0.5, 0]),
  ...place(tieredRoof(3.8, 4.6, 2.85, 2), [0, 0, 0], Math.PI / 2),
];
