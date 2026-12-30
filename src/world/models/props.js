import { beam, box, capsule, cylinder, place, sphere, tapered } from '../../utils/geometry.js';

const TRUNK = 0x9a7248;
const LEAF = 0x3f9e4d;
const LEAF_LIGHT = 0x63bb57;
const IRON = 0x2f4a4f;
const WOOD = 0x9c6236;
const WHITE = 0xfaf6ec;
const RED = 0xd8323c;
const BLUE = 0x1f49a8;
const SKIN = 0xc98a5b;

/*
 * Street furniture and plants. Each function returns parts standing on y = 0
 * around the origin; position them with place().
 */

/** Coconut palm; its top leans `reach` metres towards +X. */
export function palm(height = 6.5, reach = 0.72) {
  const parts = [];
  let bottom = [0, 0, 0];
  for (let i = 1; i <= 4; i += 1) {
    const top = [(reach / 16) * i * i, (height * i) / 4, 0];
    parts.push(beam(i % 2 ? TRUNK : 0x8b6540, bottom, top, 0.3 - i * 0.03));
    bottom = top;
  }
  for (let i = 0; i < 9; i += 1) {
    const color = i % 2 ? LEAF : LEAF_LIGHT;
    const frond = [
      tapered(color, [1.3, 0.05, 0.5], [0.6, 0, 0], [1, 0.3]).rotateZ(0.3),
      tapered(color, [1.4, 0.05, 0.46], [0.6, 0, 0], [1, 0.3]).rotateZ(-0.5).translate(1.15, 0.38, 0),
    ];
    parts.push(...place(frond, bottom, (i / 9) * Math.PI * 2));
  }
  for (const [x, z] of [[0.2, 0.1], [-0.12, 0.18], [0, -0.2]]) {
    parts.push(sphere(0x7a8f35, 0.14, [bottom[0] + x, bottom[1] - 0.15, z], [1, 1, 1], 8));
  }
  return parts;
}

export const shadeTree = () => [
  cylinder(TRUNK, [0.16, 0.24, 2.6], [0, 1.3, 0], 8),
  sphere(LEAF, 1.5, [0, 3.7, 0], [1, 0.8, 1], 10),
  sphere(LEAF_LIGHT, 1.05, [0.7, 4.3, 0.5], [1, 0.8, 1], 10),
  sphere(0x37904a, 1.05, [-0.7, 3.4, -0.6], [1, 0.8, 1], 10),
];

export const pottedPlant = () => [
  tapered(0xc2683d, [0.42, 0.42, 0.42], [0, 0.21, 0], [1.25, 1.25]),
  sphere(LEAF, 0.36, [0, 0.72, 0], [1, 1.1, 1], 8),
  sphere(0xf062a0, 0.13, [0.2, 0.92, 0.18], [1, 1, 1], 6), // Bougainvillea.
  sphere(0xf062a0, 0.13, [-0.18, 0.82, 0.22], [1, 1, 1], 6),
];

/** Double street lamp in the French style of the quay. */
export const lampPost = () => [
  cylinder(IRON, [0.14, 0.2, 0.5], [0, 0.25, 0], 8),
  cylinder(IRON, [0.05, 0.08, 4], [0, 2.4, 0], 8),
  box(IRON, [1.3, 0.07, 0.07], [0, 4.3, 0]),
  ...[-0.6, 0.6].flatMap((x) => [
    sphere(0xfff2c4, 0.2, [x, 4.1, 0], [1, 1, 1], 8),
    cylinder(IRON, [0.06, 0.18, 0.12], [x, 4.32, 0], 8),
  ]),
];

/** Flag of Cambodia: Angkor Wat in white on blue, red and blue. */
export const cambodianFlag = () => [
  cylinder(0xd9dde2, [0.04, 0.06, 6], [0, 3, 0], 8),
  sphere(0xffc531, 0.1, [0, 6.05, 0], [1, 1, 1], 8),
  box(BLUE, [1.7, 0.28, 0.04], [0.88, 5.7, 0]),
  box(RED, [1.7, 0.56, 0.04], [0.88, 5.28, 0]),
  box(BLUE, [1.7, 0.28, 0.04], [0.88, 4.86, 0]),
  box(WHITE, [0.76, 0.09, 0.06], [0.88, 5.1, 0]),
  ...[[0.62, 0.22], [0.88, 0.32], [1.14, 0.22]].map(([x, height]) =>
    tapered(WHITE, [0.17, height, 0.06], [x, 5.14 + height / 2, 0], [0.25, 1]),
  ),
];

export const festivalFlag = (color) => [
  cylinder(0xd9dde2, [0.03, 0.05, 4.6], [0, 2.3, 0], 6),
  box(color, [0.6, 1.9, 0.04], [0.33, 3.55, 0]),
  tapered(0xffc531, [0.6, 0.12, 0.05], [0.33, 4.5, 0], [1, 1]),
];

/** Bench facing +X, towards the river. */
export const bench = () => [
  box(WOOD, [0.5, 0.08, 1.8], [0, 0.48, 0]),
  box(WOOD, [0.07, 0.42, 1.8], [-0.26, 0.8, 0]),
  ...[-0.7, 0.7].map((z) => box(IRON, [0.45, 0.45, 0.08], [0, 0.23, z])),
];

export const person = (shirt, hat = false) => [
  ...[-0.11, 0.11].map((x) => box(0x37415c, [0.16, 0.7, 0.18], [x, 0.35, 0])),
  capsule(shirt, 0.21, 0.36, [0, 0.98, 0]),
  ...[-0.27, 0.27].map((x) => capsule(SKIN, 0.06, 0.4, [x, 0.98, 0])),
  sphere(SKIN, 0.19, [0, 1.5, 0], [1, 1, 1], 10),
  hat
    ? cylinder(0xe8cf8c, [0.02, 0.36, 0.22], [0, 1.68, 0], 10)
    : sphere(0x1d1a1a, 0.2, [0, 1.56, 0.02], [1, 0.8, 1], 10),
];

const stool = (color, x, z) => tapered(color, [0.36, 0.42, 0.36], [x, 0.21, z], [0.75, 0.75]);

/** Pavement café: low table, plastic stools and a parasol. */
export const cafeTable = (parasol) => [
  box(0xdfe5ea, [0.7, 0.06, 0.7], [0, 0.62, 0]),
  box(0x9aa3ad, [0.1, 0.6, 0.1], [0, 0.3, 0]),
  cylinder(0x9aa3ad, [0.03, 0.03, 2.3], [0, 1.15, 0], 6),
  cylinder(parasol, [0.05, 1.15, 0.45], [0, 2.3, 0], 8),
  stool(RED, 0, 0.75),
  stool(BLUE, 0, -0.75),
  stool(RED, -0.7, 0.1),
];

/** Wooden Tonle Sap boat with a rounded roof; the bow points to -Z. */
export const riverBoat = (color) => [
  tapered(WOOD, [1.5, 0.8, 7.5], [0, 0.25, 0], [1.4, 1.15]),
  box(color, [2.12, 0.14, 8.6], [0, 0.66, 0]),
  tapered(color, [1, 0.8, 1.4], [0, 1, -4.1], [0.4, 0.3]),
  ...[-2, 0, 2].flatMap((z) => [-0.85, 0.85].map((x) => box(WHITE, [0.08, 1.3, 0.08], [x, 1.3, z]))),
  tapered(WHITE, [2.1, 0.28, 5], [0, 2.05, 0], [0.7, 0.95]),
];

/**
 * Power poles with the tangle of cables that hangs over every Phnom Penh
 * street. The cables are lowest at both ends of the chunk, so chunks join up.
 */
export function powerLines(x, length) {
  const parts = [];
  const span = length / 2;
  const sag = 0.7;
  const height = (z) => 6.6 - sag * Math.cos((z / span) * Math.PI) ** 2;

  for (const z of [-span / 2, -span * 1.5]) {
    parts.push(cylinder(0xa9a59b, [0.11, 0.16, 7.4], [x, 3.7, z], 8));
    parts.push(box(0x7d6a55, [1.4, 0.12, 0.12], [x, 6.7, z]));
    parts.push(box(0x6f7780, [0.4, 0.7, 0.4], [x + 0.25, 5.4, z]));
  }
  const steps = 16;
  [-0.6, -0.2, 0.25, 0.6].forEach((offset, wire) => {
    for (let i = 0; i < steps; i += 1) {
      const from = (-i / steps) * length;
      const to = (-(i + 1) / steps) * length;
      const drop = wire * 0.16;
      parts.push(
        beam(0x30343c, [x + offset, height(from) - drop, from], [x + offset, height(to) - drop, to], 0.035),
      );
    }
  });
  return parts;
}
