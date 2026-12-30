import { beam, box, cylinder, place, ring, sphere, tapered, wheel } from '../../utils/geometry.js';
import { palm } from './props.js';

const WOOD = 0xb98a5a;
const WOOD_DARK = 0x7d5838;
const WOOD_PALE = 0xe2cfae;
const THATCH = 0xd9b56c;
const THATCH_DARK = 0xb8934f;
const ROPE = 0xf4ead2;
const WHITE = 0xffffff;
const RED = 0xe8404a;
const ORANGE = 0xff8a2b;
const YELLOW = 0xffd23f;
const BLUE = 0x2a7fd4;
const TEAL = 0x23b5ad;
const PINK = 0xff7fa8;
const SAND = 0xf6dfa8;
const SAND_DARK = 0xe0c285;
const ROCK = 0x9aa1a0;
const ROCK_LIGHT = 0xb9bfbb;
const GLASS = 0x3d6f86;
const DARK = 0x2a2d35;
const SKIN = 0xc98a5b;

/*
 * Models for the beach of Koh Rong: simplified placeholders. Obstacles are
 * centred on the origin and match the sizes in OBSTACLES; buildings face +X.
 */

/** Log washed up by the sea; low enough to jump over. */
export const driftwood = () => [
  beam(WOOD_PALE, [-0.94, 0.26, 0.06], [0.1, 0.3, -0.04], 0.46),
  beam(WOOD_PALE, [0.02, 0.3, -0.04], [0.94, 0.22, 0.08], 0.38),
  beam(WOOD, [-0.4, 0.42, 0], [-0.66, 0.72, 0.1], 0.13), // Broken branches.
  beam(WOOD, [0.3, 0.4, 0], [0.52, 0.7, -0.08], 0.11),
  box(WOOD_DARK, [0.03, 0.26, 0.26], [-0.94, 0.26, 0.06]),
  // A red rope and a float are caught on it, so it is easy to see.
  ...[-0.2, -0.1, 0].map((x) => box(RED, [0.06, 0.5, 0.52], [x, 0.29, 0])),
  sphere(ORANGE, 0.16, [0.2, 0.16, 0.26], [1, 1, 0.8], 8),
];

/** Sandcastle with flags; low enough to jump over. */
export function sandcastle() {
  const parts = [
    box(SAND_DARK, [1.5, 0.14, 1.2], [0, 0.07, 0]),
    box(SAND, [1.05, 0.34, 0.8], [0, 0.3, 0]),
    cylinder(SAND, [0.2, 0.25, 0.7], [0, 0.45, 0], 10),
    box(DARK, [0.2, 0.24, 0.03], [0, 0.24, 0.41]), // Gate.
  ];
  for (const x of [-0.52, 0.52]) {
    for (const z of [-0.38, 0.38]) {
      parts.push(
        cylinder(SAND, [0.15, 0.2, 0.56], [x, 0.36, z], 8),
        cylinder(SAND_DARK, [0.19, 0.17, 0.1], [x, 0.66, z], 8),
      );
    }
  }
  return [
    ...parts,
    ...[[-0.52, RED], [0.52, BLUE]].flatMap(([x, color]) => [
      box(WHITE, [0.03, 0.3, 0.03], [x, 0.8, 0.38]),
      box(color, [0.2, 0.12, 0.03], [x + 0.1, 0.89, 0.38]),
    ]),
  ];
}

/** Fishing net drying between two poles, high enough to slide under. */
export function fishingNet(color) {
  const parts = [
    ...[-1.03, 1.03].flatMap((x) => [
      cylinder(WOOD, [0.06, 0.07, 2.5], [x, 1.25, 0], 8),
      cylinder(color, [0.08, 0.08, 0.3], [x, 2.1, 0], 8),
    ]),
    box(WOOD, [2.06, 0.08, 0.08], [0, 2.4, 0]),
  ];
  for (let i = 0; i <= 9; i += 1) {
    const x = -0.9 + i * 0.2;
    parts.push(box(ROPE, [0.035, 1.02, 0.03], [x, 1.86, 0]));
  }
  for (let i = 0; i < 5; i += 1) parts.push(box(ROPE, [1.9, 0.035, 0.03], [0, 1.44 + i * 0.2, 0]));
  // Floats along the lower edge show where Dara must stay under.
  for (let i = 0; i < 8; i += 1) {
    parts.push(sphere(i % 2 ? WHITE : color, 0.12, [-0.84 + i * 0.24, 1.33, 0], [1, 1, 0.8], 7));
  }
  return parts;
}

/** Upright surfboard with a stripe, its tail on the ground. */
const surfboard = (color, stripe, height = 2.1) => [
  sphere(color, height / 2, [0, height / 2, 0], [0.25, 1, 0.05], 12),
  box(stripe, [0.07, height * 0.84, 0.12], [0, height / 2, 0]),
];

/** Boards for rent in a wooden rack. */
export const surfRack = () => [
  ...[-0.86, 0.86].flatMap((x) => [
    box(WOOD_DARK, [0.12, 1.6, 0.12], [x, 0.8, -0.2]),
    beam(WOOD_DARK, [x, 1.2, -0.2], [x, 0.06, 0.42], 0.1),
    box(WOOD_DARK, [0.12, 0.12, 1], [x, 0.06, 0]),
  ]),
  box(WOOD, [1.86, 0.12, 0.12], [0, 1.45, -0.08]),
  box(WOOD, [1.86, 0.12, 0.3], [0, 0.18, 0.1]),
  ...[[TEAL, WHITE], [YELLOW, RED], [PINK, WHITE], [WHITE, BLUE]].flatMap(([color, stripe], i) =>
    place(surfboard(color, stripe, 2.05 - (i % 2) * 0.14), [-0.63 + i * 0.42, 0.24, 0.1]),
  ),
];

/** Small boat on the beach with a sun roof, seen from behind. */
export const beachBoat = (color) => [
  ...[-1, 0.9].map((z) => wheel(WOOD_DARK, 0.13, 1.5, [0, 0.13, z])), // Log rollers.
  tapered(color, [1.1, 0.62, 2.9], [0, 0.57, 0.05], [1.42, 1.12]),
  box(WHITE, [1.62, 0.12, 3.24], [0, 0.9, 0.05]),
  box(WOOD, [1.36, 0.06, 2.9], [0, 0.97, 0.05]),
  tapered(color, [1.2, 0.5, 0.4], [0, 1.1, -1.42], [0.5, 0.4]), // Bow.
  ...[-0.66, 0.66].flatMap((x) => [-0.8, 1.1].map((z) => box(WHITE, [0.07, 1.06, 0.07], [x, 1.45, z]))),
  ...[-2, -1, 0, 1, 2].map((i) => box(i % 2 ? WHITE : color, [0.32, 0.1, 2.3], [i * 0.32, 1.98, 0.15])),
  // Outboard motor and a crate.
  box(DARK, [0.34, 0.42, 0.24], [0, 1.18, 1.6]),
  box(DARK, [0.12, 0.7, 0.12], [0, 0.72, 1.64]),
  box(ORANGE, [0.5, 0.32, 0.5], [-0.3, 1.14, 0.6]),
];

/** Four-sided roof of palm leaves with a frayed edge; `y` is its lower edge. */
const thatch = (width, length, y, height) => [
  tapered(THATCH_DARK, [width, height * 0.5, length], [0, y + height * 0.25, 0], [0.62, 0.78]),
  tapered(THATCH, [width * 0.74, height * 0.6, length * 0.86], [0, y + height * 0.66, 0], [0.1, 0.55]),
  box(THATCH, [width * 1.02, 0.12, length * 1.01], [0, y + 0.02, 0]),
];

/** Wooden bungalow on short stilts with a veranda. */
export function bungalow(wall = WOOD, door = TEAL) {
  const parts = [
    box(WOOD_DARK, [6.2, 0.2, 6], [-2.4, 1, 0]),
    box(wall, [4, 2.5, 5.4], [-3.2, 2.3, 0]),
    ...place(thatch(7.4, 7.4, 3.5, 2.7), [-2.5, 0, 0]),
    box(door, [0.08, 1.9, 1], [-1.18, 2.05, 0]),
    ...[-1.8, 1.8].flatMap((z) => [
      box(GLASS, [0.08, 1, 1], [-1.18, 2.4, z]),
      box(WHITE, [0.12, 0.1, 1.2], [-1.16, 1.85, z]),
    ]),
    ...[-2.8, 2.8].map((z) => box(WOOD_DARK, [0.16, 2.5, 0.16], [0.5, 2.3, z])),
    ...[-1.8, 1.8].map((z) => box(ROPE, [0.07, 0.07, 1.9], [0.56, 1.75, z])),
    ...[0, 1, 2].map((i) => box(WOOD, [0.4, 0.12, 1.4], [0.9 + i * 0.36, 0.78 - i * 0.3, 0])),
  ];
  for (const x of [-4.8, -2.2, 0.4]) {
    for (const z of [-2.6, 2.6]) parts.push(box(WOOD_DARK, [0.2, 1, 0.2], [x, 0.5, z]));
  }
  return parts;
}

/** Open bar with a counter, stools and lanterns. */
export function beachBar() {
  const parts = [
    box(WOOD, [4.6, 0.14, 8], [-1.8, 0.07, 0]),
    ...place(thatch(6.4, 9.6, 3.1, 2.5), [-1.8, 0, 0]),
    box(WOOD_DARK, [0.6, 1.1, 6], [0, 0.65, 0]),
    box(WOOD_PALE, [0.9, 0.1, 6.3], [0, 1.24, 0]),
    box(WOOD_DARK, [0.3, 2.9, 7], [-3.8, 1.5, 0]),
    ...[1.2, 1.9].map((y) => box(WOOD_PALE, [0.4, 0.07, 5.6], [-3.5, y, 0])), // Shelves.
    box(TEAL, [0.1, 0.8, 3.6], [1.4, 3.1, 0]), // Sign.
    ...[-1.2, -0.4, 0.4, 1.2].map((z) => sphere(z < 0 ? YELLOW : WHITE, 0.2, [1.46, 3.1, z], [0.3, 1, 1], 7)),
  ];
  for (const x of [-3.8, 0.4]) {
    for (const z of [-3.7, 3.7]) parts.push(box(WOOD_DARK, [0.18, 3.1, 0.18], [x, 1.6, z]));
  }
  for (let i = 0; i < 9; i += 1) {
    const color = [RED, YELLOW, TEAL, WHITE][i % 4];
    parts.push(box(color, [0.14, 0.32, 0.14], [-3.5, 1.4 + (i % 2) * 0.7, -2.4 + i * 0.6])); // Bottles.
  }
  for (const z of [-2.4, -0.8, 0.8, 2.4]) {
    parts.push(cylinder(WOOD_DARK, [0.05, 0.16, 0.7], [0.95, 0.45, z], 6), cylinder(RED, [0.22, 0.22, 0.1], [0.95, 0.83, z], 8));
  }
  return parts;
}

/** Hammock between two posts, along Z. */
export function hammock(color) {
  const parts = [-1.9, 1.9].map((z) => cylinder(WOOD_DARK, [0.08, 0.1, 1.9], [0, 0.95, z], 6));
  const heights = [1.6, 1.1, 0.8, 0.7, 0.8, 1.1, 1.6];
  for (let i = 0; i < 6; i += 1) {
    const z = -1.8 + i * 0.6;
    const isRope = i === 0 || i === 5;
    parts.push(
      ...(isRope ? [0] : [-0.28, 0, 0.28]).map((x) =>
        beam(isRope ? ROPE : x ? color : WHITE, [x, heights[i], z], [x, heights[i + 1], z + 0.6], isRope ? 0.06 : 0.26),
      ),
    );
  }
  return parts;
}

/** Two sunbeds under a parasol, facing +X. */
export const sunbeds = (color) => [
  ...[-0.8, 0.8].flatMap((z) => [
    box(WOOD, [1.5, 0.1, 0.66], [0.1, 0.34, z]),
    beam(WOOD, [-0.6, 0.36, z], [-1.15, 0.86, z], 0.12),
    box(WHITE, [1.4, 0.1, 0.58], [0.12, 0.42, z]),
    box(color, [0.4, 0.12, 0.58], [0.5, 0.43, z]),
    ...[-0.5, 0.7].map((x) => box(WOOD_DARK, [0.08, 0.3, 0.5], [x, 0.15, z])),
  ]),
  cylinder(WHITE, [0.04, 0.04, 2.5], [-0.3, 1.25, 0], 6),
  cylinder(color, [0.04, 1.5, 0.55], [-0.3, 2.5, 0], 8),
  cylinder(WHITE, [0.55, 0.96, 0.2], [-0.3, 2.56, 0], 8),
];

/** Wooden long-tail boat with ribbons on its high bow; the bow points to -Z. */
export const longTail = (color) => [
  tapered(WOOD_DARK, [1, 0.75, 6.6], [0, 0.12, 0], [1.5, 1.06]),
  box(color, [1.62, 0.14, 7], [0, 0.5, 0]),
  beam(WOOD_DARK, [0, 0.4, -3.4], [0, 1.9, -4.6], 0.4),
  ...[RED, YELLOW, TEAL].map((ribbon, i) => box(ribbon, [0.46, 0.13, 0.46], [0, 1.24 + i * 0.16, -4.08 - i * 0.12])),
  ...[-1.6, 1.2].flatMap((z) => [-0.62, 0.62].map((x) => box(WHITE, [0.07, 1.2, 0.07], [x, 1.1, z]))),
  box(color, [1.6, 0.1, 3.4], [0, 1.74, -0.2]),
  box(DARK, [0.4, 0.4, 0.6], [0, 0.95, 2.9]),
  beam(DARK, [0, 0.9, 3.1], [0, -0.3, 5.2], 0.08),
];

/** Rounded granite rocks at the water's edge. */
export const rocks = () => [
  sphere(ROCK, 1.5, [0, 0.3, 0], [1.1, 0.8, 1], 8),
  sphere(ROCK_LIGHT, 1.1, [1.3, 0.2, 1.4], [1, 0.8, 1.2], 7),
  sphere(ROCK_LIGHT, 0.8, [-1, 0.1, 1.6], [1, 0.7, 1], 7),
  sphere(ROCK, 0.7, [1.2, 0.1, -1.4], [1.2, 0.7, 1], 7),
];

/** Beach volleyball court across X, with its ball in the air. */
export const volleyball = () => [
  ...[-2, 2].map((x) => box(BLUE, [0.12, 2.5, 0.12], [x, 1.25, 0])),
  ...[0, 1, 2, 3].map((i) => box(i % 3 ? ROPE : YELLOW, [4, i % 3 ? 0.03 : 0.08, 0.03], [0, 1.6 + i * 0.27, 0])),
  ...Array.from({ length: 11 }, (_, i) => box(ROPE, [0.03, 0.82, 0.03], [-1.8 + i * 0.36, 2, 0])),
  ...[-2.2, 2.2].map((x) => box(YELLOW, [0.08, 0.02, 9], [x, 0.01, 0])),
  sphere(YELLOW, 0.16, [0.4, 3.1, 1.1], [1, 1, 1], 9),
];

/** Rope swing standing in the shallow sea; sways along Z. */
export const seaSwing = () => [
  ...[-1.6, 1.6].map((z) => cylinder(WOOD, [0.1, 0.13, 4.2], [0, 1.9, z], 7)),
  cylinder(WOOD, [0.09, 0.09, 3.8], [0, 0, 0], 7).rotateX(Math.PI / 2).translate(0, 3.8, 0),
  ...[-0.4, 0.4].map((z) => box(ROPE, [0.04, 2.7, 0.04], [0, 2.4, z])),
  box(WOOD_DARK, [0.3, 0.07, 1], [0, 1.05, 0]),
];

/** Someone enjoying the water, with or without a swimming ring. */
export const swimmer = (color, hasRing = false) => [
  sphere(SKIN, 0.19, [0, 0.36, 0], [1, 1, 1], 8),
  sphere(0x1d1a1a, 0.2, [-0.02, 0.42, 0], [1, 0.8, 1], 8),
  sphere(hasRing ? SKIN : color, 0.24, [0, 0.02, 0], [0.9, 0.8, 1.1], 7),
  ...(hasRing ? [ring(color, 0.42, 0.13, [0, 0.06, 0])] : []),
  ...[-0.34, 0.34].map((z) => beam(SKIN, [0, 0.1, z * 0.6], [0.2, 0.22, z * 1.4], 0.09)),
];

/** Pointed kayak lying on the sand, along Z. */
export const kayak = (color) => [
  sphere(color, 1.6, [0, 0.24, 0], [0.22, 0.15, 1], 10),
  box(DARK, [0.4, 0.06, 0.8], [0, 0.46, 0]),
];

/** Wooden pier into the sea along +X, with a hut at its end. */
export function pier(length) {
  const parts = [];
  for (let x = 0; x < length; x += 1) {
    parts.push(box((x * 7) % 3 ? WOOD : WOOD_PALE, [0.94, 0.12, 3], [x + 0.5, 1, 0]));
  }
  for (let x = 0; x <= length; x += 3) {
    for (const z of [-1.4, 1.4]) parts.push(cylinder(WOOD_DARK, [0.13, 0.15, 3.2], [x, 0.2, z], 6));
  }
  for (const z of [-1.4, 1.4]) parts.push(box(ROPE, [length, 0.06, 0.06], [length / 2, 1.7, z]));
  return [
    ...parts,
    box(WOOD, [6, 0.14, 7], [length + 2, 1, 0]),
    ...place(thatch(6.6, 7.6, 3.6, 2.6), [length + 2, 0, 0]),
    ...[-0.6, 4.6].flatMap((x) => [-3.1, 3.1].map((z) => box(WOOD_DARK, [0.2, 5, 0.2], [length + x, 1.2, z]))),
  ];
}

/**
 * Two tall palms that lean over the road from both sides, with lanterns on a
 * rope between them. Everything over the road stays above 6 m.
 */
export function palmGate() {
  const parts = [
    ...place(palm(9.6, 4.4), [-6.4, 0, 0]),
    ...place(palm(9, 4), [6.4, 0, -1.4], Math.PI),
  ];
  const points = Array.from({ length: 9 }, (_, i) => {
    const t = i / 4 - 1; // From -1 to 1 across the road.
    return [t * 4.4, 6.35 + 0.75 * t * t, -0.7 - t * 0.6];
  });
  for (let i = 0; i < 8; i += 1) parts.push(beam(ROPE, points[i], points[i + 1], 0.05));
  points.slice(1, 8).forEach(([x, y, z], i) => {
    parts.push(sphere([RED, YELLOW, WHITE, TEAL][i % 4], 0.26, [x, y - 0.3, z], [1, 1.15, 1], 8));
  });
  return parts;
}
