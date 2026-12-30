import { beam, box, cylinder, glow, place, sphere, tapered, wheel } from '../../utils/geometry.js';
import { palm } from './props.js';

const STONE = 0xf1e6d4;
const STONE_SHADE = 0xd9cbb6;
const GOLD = 0xf7c14d;
const WHITE = 0xfaf6ec;
const DARK = 0x2a2d3a;
const METAL = 0x9aa3b5;
const GLASS_DARK = 0x39476b;
const LEAF = 0x3f8f52;
const LEAF_LIGHT = 0x5fae62;
const RED = 0xe23b44;
const ORANGE = 0xff7a2a;

/** Colours of light. */
export const WARM = 0xffd68a;
export const PINK = 0xff6fb5;
export const CYAN = 0x6fe3ff;
export const VIOLET = 0xb48cff;

/*
 * Models for the evening city of Koh Pich. Obstacles are centred on the origin
 * and match the sizes in OBSTACLES; buildings face +X.
 */

/** Repeatable choice of which windows are lit. */
const isLit = (a, b) => (a * 7 + b * 13 + a * b * 3) % 5 < 3;

/** Bright near the ground and normal above, like a floodlit front. */
const floodlight = (parts, height = 6, strength = 1.9) =>
  glow(parts, (y) => 1 + (strength - 1) * Math.max(0, 1 - y / height));

/** Row of road cones with a lit bar; low enough to jump over. */
export const trafficCones = () => [
  ...[-0.76, 0, 0.76].flatMap((x) => [
    box(DARK, [0.42, 0.05, 0.42], [x, 0.03, 0]),
    ...glow(
      [
        cylinder(ORANGE, [0.05, 0.17, 0.72], [x, 0.4, 0], 10),
        cylinder(WHITE, [0.09, 0.13, 0.17], [x, 0.45, 0], 10),
      ],
      () => 1.5,
    ),
    ...glow([sphere(WARM, 0.08, [x, 0.78, 0], [1, 1, 1], 6)]),
  ]),
  ...glow([box(RED, [1.6, 0.09, 0.05], [0, 0.6, 0])], () => 1.6),
];

/** Height limit of a car park, with lights; high enough to slide under. */
export function heightBar(color) {
  const parts = [
    ...[-1.03, 1.03].flatMap((x) => [
      box(METAL, [0.12, 2.5, 0.12], [x, 1.25, 0]),
      box(DARK, [0.14, 0.4, 0.24], [x, 0.2, 0]),
    ]),
    box(DARK, [2.06, 0.62, 0.12], [0, 2.1, 0]),
    ...glow([
      box(color, [1.9, 0.06, 0.16], [0, 2.36, 0]),
      box(color, [1.9, 0.06, 0.16], [0, 1.84, 0]),
      ...[-0.6, 0, 0.6].map((x) => tapered(WHITE, [0.3, 0.26, 0.16], [x, 2.1, 0], [0.05, 1])),
    ]),
  ];
  for (let i = 0; i < 10; i += 1) {
    const shade = i % 2 ? WHITE : RED;
    parts.push(...glow([box(shade, [0.2, 0.2, 0.14], [-0.9 + i * 0.2, 1.31, 0])], () => 1.5));
  }
  parts.push(...[-0.7, 0.7].map((x) => box(METAL, [0.04, 0.4, 0.04], [x, 1.6, 0]))); // Chains.
  return parts;
}

/** Large car seen from behind with its lights on; faces -Z. */
export const suv = (color) => [
  ...[-1.05, 1.05].flatMap((z) =>
    [-0.8, 0.8].flatMap((x) => [
      wheel(DARK, 0.38, 0.24, [x, 0.38, z]),
      wheel(METAL, 0.22, 0.26, [x, 0.38, z]),
    ]),
  ),
  box(color, [1.8, 0.7, 3.35], [0, 0.78, 0]),
  box(DARK, [1.84, 0.16, 3.4], [0, 0.44, 0]),
  tapered(color, [1.72, 0.74, 2.5], [0, 1.5, 0.35], [0.84, 0.84]),
  box(GLASS_DARK, [1.3, 0.42, 0.08], [0, 1.52, 1.52]),
  ...[-0.4, 0.5].flatMap((z) => [-0.8, 0.8].map((x) => box(GLASS_DARK, [0.06, 0.4, 0.78], [x, 1.5, z]))),
  ...[-0.62, 0.62].map((x) => box(METAL, [0.06, 0.07, 1.9], [x, 1.91, 0.35])), // Roof rails.
  ...glow([
    ...[-0.72, 0.72].map((x) => box(RED, [0.28, 0.2, 0.06], [x, 1, 1.69])),
    box(RED, [1.2, 0.05, 0.05], [0, 1.02, 1.69]),
    box(WHITE, [0.46, 0.15, 0.05], [0, 0.72, 1.69]), // Number plate.
  ], () => 1.9),
];

/** Stone planter with a clipped tree and a ring of light. */
export const planter = (light) => [
  tapered(STONE_SHADE, [1.36, 0.7, 1.36], [0, 0.35, 0], [1.17, 1.17]),
  box(STONE, [1.6, 0.1, 1.6], [0, 0.74, 0]),
  ...glow([box(light, [1.5, 0.07, 1.5], [0, 0.66, 0])]),
  cylinder(0x7d5c3c, [0.08, 0.1, 0.7], [0, 1.1, 0], 6),
  sphere(LEAF, 0.62, [0, 1.74, 0], [1, 1, 1], 10),
  sphere(LEAF_LIGHT, 0.4, [0.2, 1.92, 0.2], [1, 1, 1], 8),
  ...glow([[0.5, 1.6, 0.3], [-0.4, 1.5, 0.42], [0.1, 1.95, 0.55], [-0.2, 2.2, 0.25], [0.45, 2, -0.2]].map(
    ([x, y, z]) => sphere(WARM, 0.05, [x, y, z], [1, 1, 1], 5),
  )),
];

/** Slim street lamp with a bright head on both sides. */
export const cityLamp = () => [
  cylinder(DARK, [0.07, 0.12, 5], [0, 2.5, 0], 8),
  box(DARK, [1.9, 0.08, 0.12], [0, 5, 0]),
  ...glow([-0.75, 0.75].map((x) => box(WARM, [0.5, 0.07, 0.22], [x, 4.93, 0]))),
];

/** Palm with rings of light around the trunk. */
export const litPalm = (height, light = WARM) => [
  ...palm(height),
  ...glow([0.5, 1, 1.5, 2, 2.5, 3].map((y) => cylinder(light, [0.21, 0.21, 0.07], [0.02 * y, y, 0], 8))),
];

/** Glass tower on a shop podium. Windows are only on the sides players see. */
export function glassTower({ width, depth, height, frame, glass, neon }) {
  const podium = 4;
  const parts = [
    box(frame, [depth + 1.4, podium, width + 1.4], [-depth / 2 + 0.2, podium / 2, 0]),
    box(glass, [depth, height, width], [-depth / 2, podium + height / 2, 0]),
    box(frame, [depth + 0.4, 0.5, width + 0.4], [-depth / 2, podium + height, 0]),
    box(frame, [depth * 0.5, 2, width * 0.5], [-depth / 2, podium + height + 1.2, 0]),
    ...[-1, 1].map((side) =>
      box(frame, [0.4, height, 0.4], [0, podium + height / 2, (side * width) / 2]),
    ),
  ];
  const lit = [
    box(WARM, [0.1, 2.2, width - 0.6], [0.92, 1.5, 0]), // Shop windows.
    box(neon, [0.16, 0.3, width + 0.8], [0.95, 3.4, 0]),
    box(neon, [0.12, 0.26, width + 0.5], [0.2, podium + height, 0]),
    box(neon, [depth + 0.5, 0.26, 0.12], [-depth / 2, podium + height, width / 2 + 0.2]),
  ];
  for (let z = -width / 2 + 1; z < width / 2; z += 2.4) {
    parts.push(box(frame, [0.14, 2.3, 0.18], [0.96, 1.5, z]));
  }

  const floors = Math.floor(height / 2.6);
  const columns = Math.floor(width / 1.9);
  const rows = Math.floor(depth / 1.9);
  for (let floor = 0; floor < floors; floor += 1) {
    const y = podium + 1.5 + floor * 2.6;
    parts.push(box(frame, [0.12, 0.16, width], [0.04, y + 1.1, 0]));
    for (let i = 0; i < columns; i += 1) {
      const z = (i - (columns - 1) / 2) * 1.9;
      if (isLit(floor, i)) lit.push(box(WARM, [0.08, 1.4, 1.2], [0.03, y, z]));
    }
    for (let i = 0; i < rows; i += 1) {
      const x = -depth / 2 + (i - (rows - 1) / 2) * 1.9;
      if (isLit(floor + 2, i)) lit.push(box(WARM, [1.2, 1.4, 0.08], [x, y, width / 2 + 0.03]));
    }
  }
  return [...parts, ...glow(lit, () => 2)];
}

/** Terraced house in a European style, with a steep slate roof. */
function townhouse({ wall, roof, awning }, index) {
  const width = 5.9;
  const depth = 7;
  const floor = 3.1;
  const height = floor * 3;
  const parts = [
    box(wall, [depth, height, width], [-depth / 2, height / 2, 0]),
    box(WHITE, [depth + 0.4, 0.26, width], [-depth / 2 + 0.1, height, 0]),
    box(WHITE, [0.2, 0.18, width], [0.08, floor + 0.05, 0]),
    tapered(roof, [depth, 2.4, width], [-depth / 2, height + 1.3, 0], [0.55, 1]),
    box(awning, [1.2, 0.08, width - 1.2], [0, 0, 0]).rotateZ(-0.3).translate(0.6, 2.55, 0),
    ...[-1, 1].map((side) => box(WHITE, [0.22, height, 0.26], [0.03, height / 2, side * (width / 2 - 0.13)])),
  ];
  const lit = [box(WARM, [0.1, 1.9, width - 1.4], [0.02, 1.15, 0])];
  for (const z of [-1.7, 0, 1.7]) {
    for (const level of [1, 2]) {
      const y = level * floor + 1.6;
      const target = isLit(index * 3 + level, Math.round(z)) ? lit : parts;
      target.push(box(target === lit ? WARM : GLASS_DARK, [0.08, 1.75, 0.85], [0.02, y, z]));
      parts.push(
        box(WHITE, [0.16, 0.12, 1.2], [0.05, y + 0.96, z]),
        box(DARK, [0.3, 0.45, 1.15], [0.14, y - 0.75, z]), // Iron balcony.
      );
    }
    parts.push(box(WHITE, [0.9, 1.2, 1.1], [-0.75, height + 0.9, z]));
    lit.push(box(WARM, [0.06, 0.8, 0.66], [-0.28, height + 0.9, z]));
  }
  return [...parts, ...glow(lit, () => 1.9)];
}

/** Five terraced houses side by side, along Z from 0 to -30; \`null\` leaves a gap. */
export const townhouses = (houses) =>
  houses.flatMap((house, i) => (house ? place(townhouse(house, i), [0, 0, -3 - i * 6]) : []));

/** Wedding and concert hall with a golden dome, about 22 m wide. */
export function weddingHall() {
  const front = [
    box(WHITE, [9, 7, 21], [-6, 4, 0]),
    box(STONE_SHADE, [12, 0.6, 22.6], [-5, 0.3, 0]),
    box(STONE, [11.6, 0.5, 22], [-5.2, 7.7, 0]),
    tapered(STONE, [3.4, 2.4, 11], [-1.3, 9.1, 0], [1, 0.05]),
    cylinder(WHITE, [3.6, 3.8, 1.8], [-6.5, 8.8, 0], 16),
  ];
  for (let i = 0; i < 8; i += 1) {
    const z = -9.8 + i * 2.8;
    front.push(cylinder(STONE, [0.36, 0.44, 6.8], [0, 4, z], 10), box(GOLD, [1, 0.35, 1], [0, 7.3, z]));
  }
  const lit = [
    box(WARM, [0.1, 4.4, 2.6], [-1.44, 2.9, 0]),
    box(PINK, [0.14, 0.2, 21.6], [0.7, 7.7, 0]),
    box(PINK, [0.14, 0.2, 21.6], [0.7, 0.62, 0]),
    // Heart above the entrance.
    ...[-0.42, 0.42].map((z) => sphere(PINK, 0.6, [0.5, 9.1, z], [0.25, 1, 1], 10)),
    tapered(PINK, [0.24, 1.1, 1.9], [0, 0, 0], [1, 0.05]).rotateX(Math.PI).translate(0.5, 8.4, 0),
  ];
  for (const z of [-8.4, -5.6, 5.6, 8.4]) lit.push(box(VIOLET, [0.1, 4, 1.5], [-1.44, 3.2, z]));
  return [
    ...floodlight(front, 8),
    ...glow([sphere(GOLD, 3.7, [-6.5, 9.7, 0], [1, 0.85, 1], 16)], () => 1.5),
    cylinder(GOLD, [0.03, 0.3, 2.4], [-6.5, 13.8, 0], 8),
    box(RED, [6, 0.06, 2.6], [3.4, 0.03, 0]), // Red carpet.
    ...glow(lit, () => 2),
  ];
}

/** Round fountain with lit jets, about 8 m wide. */
export function fountain(light = CYAN) {
  const jets = [cylinder(WHITE, [0.05, 0.3, 4.2], [0, 3.1, 0], 8)];
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    const [x, z] = [Math.cos(angle), Math.sin(angle)];
    jets.push(
      beam(light, [x * 3, 0.6, z * 3], [x * 2.2, 2.3, z * 2.2], 0.12),
      beam(light, [x * 2.2, 2.3, z * 2.2], [x * 1.2, 1.5, z * 1.2], 0.1),
    );
  }
  return [
    cylinder(STONE, [4, 4.1, 0.6], [0, 0.3, 0], 24),
    cylinder(STONE_SHADE, [1.2, 1.5, 1.3], [0, 0.9, 0], 12),
    ...glow([cylinder(light, [3.7, 3.7, 0.08], [0, 0.6, 0], 24)], () => 1.3),
    ...glow(jets, () => 1.9),
  ];
}

/**
 * Triumphal arch across the whole street, after the idea of the one on the
 * island. A simplified placeholder, not an accurate model. It is centred on the
 * road: the opening is 8.8 m wide and nowhere lower than 6 m above the lanes.
 */
export function triumphalArch() {
  const inner = 4.4;
  const outer = 8.2;
  const spring = 6;
  const top = 12.4;
  const depth = 4.6;
  const parts = [];
  for (const side of [-1, 1]) {
    const x = (side * (inner + outer)) / 2;
    parts.push(
      box(STONE, [outer - inner, top, depth], [x, top / 2, 0]),
      box(STONE_SHADE, [outer - inner + 0.3, 0.9, depth + 0.4], [x + side * 0.15, 0.45, 0]),
      box(STONE_SHADE, [outer - inner + 0.3, 0.4, depth + 0.4], [x + side * 0.15, spring, 0]),
      // Sculpture panels.
      box(STONE_SHADE, [2.3, 3.2, depth + 0.3], [x, 3.4, 0]),
      tapered(STONE, [1.5, 2.6, depth + 0.6], [x, 3.3, 0], [0.5, 1]),
      box(STONE_SHADE, [2.6, 1.6, depth + 0.2], [x, 9.2, 0]),
    );
  }
  // Wall above the opening, following the curve, and a smooth ring under it.
  const slices = 16;
  const width = (inner * 2) / slices;
  for (let i = 0; i < slices; i += 1) {
    const x = -inner + width * (i + 0.5);
    const edge = Math.max(0, Math.abs(x) - width / 2);
    const bottom = spring + Math.sqrt(inner ** 2 - edge ** 2);
    parts.push(box(STONE, [width, top - bottom + 0.02, depth], [x, (top + bottom) / 2, 0]));
  }
  const ring = [];
  for (let i = 0; i < slices; i += 1) {
    const angle = ((i + 0.5) / slices) * Math.PI;
    const stone = box(i % 2 ? STONE_SHADE : STONE, [0.5, 0.92, depth + 0.24], [0, 0, 0]);
    ring.push(
      stone.rotateZ(angle).translate(Math.cos(angle) * (inner + 0.2), spring + Math.sin(angle) * (inner + 0.2), 0),
    );
  }
  parts.push(
    ...ring,
    box(STONE_SHADE, [outer * 2 + 0.8, 0.45, depth + 0.8], [0, top + 0.2, 0]),
    box(STONE, [outer * 2, 2.2, depth], [0, top + 1.5, 0]),
    box(STONE_SHADE, [outer * 2 + 0.5, 0.35, depth + 0.5], [0, top + 2.7, 0]),
  );
  for (let i = 0; i < 9; i += 1) {
    parts.push(box(GOLD, [0.8, 0.8, depth + 0.16], [-7.2 + i * 1.8, top + 1.5, 0]));
  }
  const lights = [box(WARM, [outer * 2 + 0.6, 0.12, depth + 0.7], [0, top + 0.5, 0])];
  for (const x of [-outer + 0.4, -inner - 0.4, inner + 0.4, outer - 0.4]) {
    lights.push(box(WARM, [0.3, 0.12, 0.3], [x, 0.1, depth / 2 + 0.6]));
  }
  return [...floodlight(parts, 13, 1.75), ...glow(lights)];
}
