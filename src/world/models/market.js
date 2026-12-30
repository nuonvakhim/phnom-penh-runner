import { beam, box, cylinder, place, sphere, tapered, wheel } from '../../utils/geometry.js';

const WOOD = 0xb98a55;
const WOOD_DARK = 0x8a5f38;
const METAL = 0x9aa3ad;
const DARK = 0x2a2d35;
const WHITE = 0xfaf6ec;
const RED = 0xd8323c;
const OCHRE = 0xf2c25a;
const CREAM = 0xfff0cb;
const LOUVRE = 0x7a5a38;

export const ORANGE = 0xff8a1f;
export const LIME = 0x7cc243;
export const MANGO = 0xffc531;
export const DRAGON_FRUIT = 0xe5407f;

/*
 * Market models. Obstacles are centred on the origin and match the sizes in
 * OBSTACLES; stalls and buildings face +X, like the other buildings.
 */

/** Open crate with a pile of fruit: a mound with a few round ones, to stay light. */
function crate(fruit, [width, height, length], [x, y, z]) {
  const parts = [
    box(WOOD, [width, height, length], [x, y + height / 2, z]),
    box(WOOD_DARK, [width + 0.03, 0.05, length + 0.03], [x, y + height * 0.35, z]),
    box(WOOD_DARK, [width + 0.03, 0.05, length + 0.03], [x, y + height * 0.8, z]),
    tapered(fruit, [width - 0.06, 0.1, length - 0.06], [x, y + height + 0.03, z], [0.8, 0.8]),
  ];
  for (const [dx, dz] of [[-0.24, 0.24], [0.24, 0.2], [-0.2, -0.24], [0.22, -0.22]]) {
    parts.push(sphere(fruit, 0.14, [x + dx * width, y + height + 0.02, z + dz * length], [1, 0.7, 1], 5));
  }
  return parts;
}

/** Fruit crates that fell into the road; low enough to jump over. */
export const fruitCrates = (left, right, top) => [
  ...crate(left, [0.9, 0.38, 0.72], [-0.48, 0, 0]),
  ...crate(right, [0.9, 0.38, 0.72], [0.48, 0, 0]),
  ...crate(top, [0.8, 0.34, 0.6], [0.05, 0.46, 0]),
];

/** Rail of shirts for sale, high enough to slide under. */
export const clothesRail = (colors) => [
  ...[-1.03, 1.03].flatMap((x) => [
    cylinder(METAL, [0.05, 0.05, 2.5], [x, 1.25, 0], 8),
    box(DARK, [0.14, 0.06, 0.2], [x, 0.03, 0]),
  ]),
  box(METAL, [2.06, 0.06, 0.06], [0, 2.4, 0]),
  ...colors.flatMap((color, i) => {
    const x = -0.8 + i * 0.4;
    return [
      box(color, [0.3, 0.86, 0.12], [x, 1.7, 0]),
      box(color, [0.39, 0.24, 0.11], [x, 2.02, 0]), // Sleeves.
      box(WHITE, [0.1, 0.05, 0.13], [x, 2.12, 0]), // Collar.
      box(DARK, [0.03, 0.26, 0.03], [x, 2.27, 0]), // Hanger.
    ];
  }),
];

/** Striped cloth roof on four poles. */
function awning(color, width, length, height) {
  const stripes = 6;
  const stripe = width / stripes;
  return [
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z) =>
        box(METAL, [0.06, height, 0.06], [x * (width / 2 - 0.08), height / 2, z * (length / 2 - 0.08)]),
      ),
    ),
    ...Array.from({ length: stripes }, (_, i) => {
      const x = -width / 2 + stripe * (i + 0.5);
      const shade = i % 2 ? WHITE : color;
      return [
        box(shade, [stripe, 0.08, length], [x, height, 0]),
        box(shade, [stripe, 0.24, 0.05], [x, height - 0.14, length / 2 - 0.02]),
        box(shade, [stripe, 0.24, 0.05], [x, height - 0.14, -length / 2 + 0.02]),
      ];
    }).flat(),
  ];
}

/** Stall with a striped roof, seen from its front at +Z. */
export const marketStall = (color, goods) => [
  ...awning(color, 1.9, 1.9, 2.26),
  box(WOOD, [1.6, 0.74, 1.3], [0, 0.37, -0.1]),
  box(color, [1.62, 0.2, 1.32], [0, 0.6, -0.1]),
  ...goods.flatMap((fruit, i) => crate(fruit, [0.46, 0.22, 0.95], [-0.52 + i * 0.52, 0.74, 0])),
];

/** Three-wheeled bicycle taxi, with the passenger seat in front; faces -Z. */
export const cyclo = (color, canopy) => [
  ...[[-0.52, -0.6], [0.52, -0.6], [0, 0.92]].flatMap(([x, z]) => [
    wheel(DARK, 0.37, 0.08, [x, 0.37, z]),
    wheel(METAL, 0.29, 0.1, [x, 0.37, z]),
    wheel(DARK, 0.06, 0.14, [x, 0.37, z]),
  ]),
  box(color, [0.84, 0.12, 0.8], [0, 0.6, -0.62]),
  box(RED, [0.8, 0.12, 0.7], [0, 0.72, -0.62]), // Seat.
  box(color, [0.88, 0.75, 0.1], [0, 1.02, -0.2]), // Back rest.
  box(RED, [0.74, 0.55, 0.06], [0, 1.02, -0.28]),
  ...[-0.42, 0.42].flatMap((x) => [
    box(color, [0.08, 0.3, 0.75], [x, 0.86, -0.6]),
    beam(METAL, [x, 1.3, -0.2], [x, 1.84, -0.3], 0.05),
  ]),
  box(METAL, [0.7, 0.06, 0.3], [0, 0.36, -1.12]), // Foot rest.
  tapered(canopy, [1.05, 0.16, 1.15], [0, 1.87, -0.62], [0.85, 0.85]),
  beam(METAL, [0, 0.55, -0.2], [0, 0.42, 0.92], 0.07),
  beam(METAL, [0, 0.45, 0.45], [0, 1.02, 0.55], 0.07),
  box(DARK, [0.24, 0.09, 0.34], [0, 1.06, 0.58]), // Saddle.
  box(METAL, [0.7, 0.05, 0.05], [0, 1.18, -0.08]), // Handlebar.
  box(WHITE, [0.3, 0.14, 0.03], [0, 0.62, 1.28]),
  beam(DARK, [0, 0.7, 0.92], [0, 0.62, 1.28], 0.04),
];

/** Umbrella stall for the pavement. */
export const parasolStall = (parasol, goods) => [
  cylinder(METAL, [0.04, 0.04, 2.4], [0, 1.2, 0], 6),
  cylinder(parasol, [0.05, 1.35, 0.5], [0, 2.5, 0], 8),
  cylinder(WHITE, [1.35, 1.35, 0.06], [0, 2.24, 0], 8),
  ...goods.flatMap((fruit, i) => crate(fruit, [0.7, 0.34, 0.7], [0.35, 0, -0.8 + i * 0.8])),
  ...goods.flatMap((fruit, i) => crate(fruit, [0.7, 0.62, 0.7], [-0.4, 0, -0.8 + i * 0.8])),
];

/** Buckets of cut flowers. */
export const flowerBuckets = () =>
  [[-0.5, 0xf062a0], [0, 0xffc531], [0.5, 0xfaf6ec]].flatMap(([z, color]) => [
    cylinder(0x4f8fc4, [0.2, 0.15, 0.4], [0, 0.2, z], 8),
    sphere(0x3f9e4d, 0.22, [0, 0.5, z], [1, 0.9, 1], 5),
    ...[[-0.1, 0.1], [0.12, 0], [-0.02, -0.12]].map(([dx, dz]) =>
      sphere(color, 0.13, [dx, 0.66, z + dz], [1, 1, 1], 5),
    ),
  ]);

/** Coloured pennants across the street, high above every jump. */
export function pennants(from, to, z, height) {
  const colors = [RED, MANGO, 0x2f8fd0, WHITE, 0x2fa58c];
  const parts = [];
  const steps = 12;
  const point = (i) => {
    const t = i / steps;
    return [from + (to - from) * t, height - Math.sin(Math.PI * t) * 0.8, z];
  };
  for (let i = 0; i < steps; i += 1) {
    const start = point(i);
    const end = point(i + 1);
    parts.push(beam(0x5b5149, start, end, 0.03));
    // A box with its lower end narrowed to a point.
    const flag = tapered(colors[i % colors.length], [0.62, 0.6, 0.03], [0, 0, 0], [0.05, 1]).rotateZ(Math.PI);
    parts.push(flag.translate((start[0] + end[0]) / 2, (start[1] + end[1]) / 2 - 0.32, z));
  }
  return parts;
}

/** Row of dark ventilation slots with a cream frame, on a wall facing +X. */
function louvres(x, y, height, length, spacing) {
  const parts = [];
  const count = Math.floor(length / spacing);
  for (let i = 0; i < count; i += 1) {
    const z = (i - (count - 1) / 2) * spacing;
    parts.push(box(LOUVRE, [0.1, height, spacing * 0.5], [x + 0.02, y, z]));
  }
  parts.push(box(CREAM, [0.24, 0.14, length], [x + 0.04, y + height / 2 + 0.1, 0]));
  return parts;
}

/** Long low wing of the market: tall doorways and a raised, ventilated roof. */
export function marketWing(length) {
  const doors = Math.floor(length / 3.6);
  const parts = [
    box(OCHRE, [8, 4.2, length], [-4, 2.1, 0]),
    box(CREAM, [8.4, 0.3, length + 0.3], [-4, 4.3, 0]),
    box(CREAM, [0.2, 0.5, length], [0.02, 0.25, 0]),
    box(OCHRE, [5, 1.7, length - 0.8], [-4.4, 5.2, 0]),
    ...louvres(-1.9, 5.2, 0.9, length - 1, 0.9),
    box(CREAM, [5.4, 0.24, length - 0.4], [-4.4, 6.12, 0]),
    tapered(0xe0a94a, [5, 0.8, length - 0.8], [-4.4, 6.6, 0], [0.45, 0.96]),
  ];
  for (let i = 0; i < doors; i += 1) {
    const z = (i - (doors - 1) / 2) * 3.6;
    parts.push(
      box(0x4a3b30, [0.1, 2.9, 1.9], [0.02, 1.45, z]),
      box(CREAM, [0.26, 3.2, 0.24], [0.04, 1.6, z - 1.1]),
      box(CREAM, [0.26, 3.2, 0.24], [0.04, 1.6, z + 1.1]),
      box(CREAM, [0.4, 0.26, 2.7], [0.1, 3.2, z]),
      box(LOUVRE, [0.1, 0.4, 1.7], [0.03, 3.68, z]),
    );
  }
  return parts;
}

/**
 * Stepped dome with a lantern, after the idea of the Art Deco market hall. A
 * simplified placeholder, not an accurate model. Centred on the origin.
 */
export function marketDome() {
  const sides = 24;
  const tiers = [[10.6, 2.3], [9.2, 2.2], [7.7, 2.1], [6, 1.9], [4.1, 1.6]];
  const parts = [
    cylinder(OCHRE, [11.4, 11.4, 5.4], [0, 2.7, 0], sides),
    cylinder(CREAM, [11.8, 11.8, 0.35], [0, 5.5, 0], sides),
  ];
  let y = 5.6;
  for (const [radius, height] of tiers) {
    parts.push(
      cylinder(OCHRE, [radius * 0.93, radius, height], [0, y + height / 2, 0], sides),
      cylinder(CREAM, [radius * 0.97, radius * 0.97, 0.24], [0, y + height, 0], sides),
    );
    const slots = Math.round(radius * 2.6);
    for (let i = 0; i < slots; i += 1) {
      const slot = box(LOUVRE, [0.2, height * 0.5, 0.85], [radius * 0.965, y + height * 0.45, 0]);
      parts.push(slot.rotateY((i / slots) * Math.PI * 2));
    }
    y += height;
  }
  parts.push(
    sphere(CREAM, 3.6, [0, y, 0], [1, 0.45, 1], 16),
    cylinder(OCHRE, [1.1, 1.3, 1.6], [0, y + 2.1, 0], 12),
    cylinder(CREAM, [1.4, 1.4, 0.2], [0, y + 2.9, 0], 12),
    cylinder(OCHRE, [0.03, 0.7, 2.6], [0, y + 4.2, 0], 8),
  );
  return parts;
}

/** The dome behind an entrance wing that faces the street at +X. */
export function marketHall() {
  const clock = [
    cylinder(WHITE, [0.95, 0.95, 0.14], [0, 0, 0], 20),
    cylinder(DARK, [1.08, 1.08, 0.1], [0, 0, 0], 20),
  ].map((part) => part.rotateZ(-Math.PI / 2).translate(0.12, 6.6, 0));
  return [
    ...place(marketDome(), [-15.5, 0, 0]),
    box(OCHRE, [6, 5.6, 9], [-3, 2.8, 0]),
    box(CREAM, [6.3, 0.3, 9.3], [-3, 5.7, 0]),
    box(OCHRE, [5, 2.2, 5.4], [-2.5, 6.7, 0]),
    box(CREAM, [5.3, 0.3, 5.7], [-2.5, 7.9, 0]),
    ...clock,
    box(DARK, [0.05, 0.62, 0.09], [0.22, 6.86, 0]),
    box(DARK, [0.05, 0.09, 0.46], [0.22, 6.6, 0.2]),
    ...[-2.9, 0, 2.9].flatMap((z) => [
      box(0x4a3b30, [0.1, 3.8, 1.9], [0.02, 1.9, z]),
      box(CREAM, [0.36, 4.2, 0.3], [0.08, 2.1, z - 1.2]),
      box(CREAM, [0.36, 4.2, 0.3], [0.08, 2.1, z + 1.2]),
      box(CREAM, [0.5, 0.3, 2.8], [0.12, 4.2, z]),
      box(LOUVRE, [0.1, 0.5, 1.7], [0.03, 4.75, z]),
    ]),
  ];
}
