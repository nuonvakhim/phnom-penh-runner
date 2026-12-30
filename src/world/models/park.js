import { beam, box, cylinder, place, sphere, tapered, wheel } from '../../utils/geometry.js';
import { person, shadeTree } from './props.js';

const TRUNK = 0x7d5c3c;
const LEAF = 0x3f9e4d;
const LEAF_LIGHT = 0x63bb57;
const LEAF_DARK = 0x2f8445;
const GRASS = 0x7cc060;
const GRASS_DARK = 0x68ad52;
const STONE = 0xe9e4d6;
const STONE_SHADE = 0xcfc8b6;
const GOLD = 0xf4b72f;
const BAMBOO = 0xc79a4b;
const WICKER = 0xc08a4c;
const WICKER_DARK = 0x94683a;
const METAL = 0x9aa3ad;
const DARK = 0x2a2d35;
const GLASS = 0x47606e;
const WHITE = 0xfaf6ec;
const RED = 0xd8323c;
const IRON = 0x2f4a4f;

export const LOTUS = 0xf27fae;
export const LOTUS_PALE = 0xffd3e2;
export const MARIGOLD = 0xffa51f;
export const JASMINE = 0xfffdf2;

/*
 * Models for the park and hill of Wat Phnom. Obstacles are centred on the origin
 * and match the sizes in OBSTACLES; buildings and stands face +X. The stupa,
 * nagas and lions belong to a sacred place, so they are scenery only.
 */

/** Lotus bud on its stem. */
const lotus = (color, [x, y, z], height) => [
  cylinder(LEAF, [0.02, 0.02, height], [x, y + height / 2, z], 4),
  sphere(color, 0.1, [x, y + height, z], [0.85, 1.35, 0.85], 6),
];

/** Round basket full of lotus flowers. */
const lotusBasket = (color, x, z) => [
  cylinder(WICKER, [0.44, 0.34, 0.42], [x, 0.21, z], 10),
  cylinder(WICKER_DARK, [0.46, 0.46, 0.06], [x, 0.4, z], 10),
  cylinder(LEAF_DARK, [0.4, 0.4, 0.05], [x, 0.44, z], 8),
  ...[[0, 0], [0.22, 0.12], [-0.2, 0.16], [0.16, -0.2], [-0.18, -0.16]].flatMap(([dx, dz], i) =>
    lotus(i % 2 ? LOTUS_PALE : color, [x + dx, 0.44, z + dz], i ? 0.28 : 0.38),
  ),
];

/** Baskets of a lotus seller; low enough to jump over. */
export const lotusBaskets = (color) => [
  ...lotusBasket(color, -0.5, 0),
  ...lotusBasket(color === LOTUS ? LOTUS_PALE : LOTUS, 0.5, 0),
];

/** Jasmine garlands between bamboo poles, high enough to slide under. */
export function garlandArch(color) {
  const parts = [
    ...[-1.03, 1.03].map((x) => cylinder(BAMBOO, [0.06, 0.07, 2.5], [x, 1.25, 0], 8)),
    box(BAMBOO, [2.06, 0.09, 0.09], [0, 2.4, 0]),
    box(LEAF, [2, 0.16, 0.14], [0, 2.28, 0]),
  ];
  for (let i = 0; i < 9; i += 1) {
    const x = -0.84 + i * 0.21;
    const bottom = i % 2 ? 1.22 : 1.36;
    parts.push(
      box(JASMINE, [0.12, 2.2 - bottom, 0.12], [x, (2.2 + bottom) / 2, 0]),
      box(color, [0.17, 0.16, 0.17], [x, bottom + 0.08, 0]),
      box(color, [0.15, 0.12, 0.15], [x, bottom + 0.5, 0]),
    );
  }
  return parts;
}

/** Visitors' van seen from behind; faces -Z. */
export const tourVan = (color) => [
  ...[-1.1, 1.1].flatMap((z) =>
    [-0.82, 0.82].flatMap((x) => [
      wheel(DARK, 0.34, 0.22, [x, 0.34, z]),
      wheel(METAL, 0.18, 0.24, [x, 0.34, z]),
    ]),
  ),
  box(WHITE, [1.8, 0.72, 3.4], [0, 0.72, 0]),
  box(color, [1.84, 0.2, 3.42], [0, 0.82, 0]), // Stripe.
  tapered(WHITE, [1.8, 0.96, 3.3], [0, 1.55, 0.05], [0.9, 0.92]),
  box(GLASS, [1.34, 0.5, 0.06], [0, 1.5, 1.66]), // Back window.
  ...[-0.95, 0, 0.95].flatMap((z) =>
    [-0.87, 0.87].map((x) => box(GLASS, [0.06, 0.46, 0.76], [x, 1.5, z])),
  ),
  ...[-0.74, 0.74].flatMap((x) => [
    box(RED, [0.18, 0.34, 0.05], [x, 1.02, 1.71]),
    box(MARIGOLD, [0.18, 0.1, 0.05], [x, 0.78, 1.72]),
  ]),
  box(DARK, [1.8, 0.14, 0.14], [0, 0.42, 1.7]), // Bumper.
  box(WHITE, [0.44, 0.17, 0.04], [0, 0.6, 1.72]), // Number plate.
  box(color, [1.3, 0.08, 2.4], [0, 2.06, 0]), // Roof.
];

/** Push cart piled with cut flowers. */
export function flowerCart(color, parasol) {
  const parts = [
    ...[-0.72, 0.72].flatMap((x) => [
      wheel(DARK, 0.42, 0.08, [x, 0.42, 0.15]),
      wheel(WICKER, 0.34, 0.1, [x, 0.42, 0.15]),
    ]),
    box(WICKER_DARK, [1.3, 0.3, 1.8], [0, 0.66, 0]),
    box(color, [1.34, 0.12, 1.84], [0, 0.76, 0]),
    ...[-0.5, 0.5].map((x) => box(WICKER_DARK, [0.06, 0.06, 0.4], [x, 0.78, -0.8])),
    box(LEAF_DARK, [1.2, 0.14, 1.7], [0, 0.88, 0]),
    box(LEAF_DARK, [1.2, 0.3, 0.8], [0, 1.02, -0.42]), // The back row stands higher.
    cylinder(METAL, [0.03, 0.03, 1.3], [0, 1.5, -0.1], 6),
    cylinder(parasol, [0.05, 0.85, 0.34], [0, 2.02, -0.1], 8),
  ];
  const flowers = [LOTUS, MARIGOLD, JASMINE, RED];
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const y = row < 2 ? 1.24 : 1.02;
      const bunch = flowers[(row + column) % flowers.length];
      parts.push(sphere(bunch, 0.17, [-0.45 + column * 0.3, y, -0.62 + row * 0.42], [1, 0.8, 1], 5));
    }
  }
  return parts;
}

/** Broad old park tree with roots that spread over the ground. */
export const oldTree = () => [
  cylinder(TRUNK, [0.34, 0.55, 4.6], [0, 2.3, 0], 8),
  ...[0, 1.3, 2.5, 3.8, 5].map((turn) =>
    tapered(TRUNK, [1.3, 0.8, 0.22], [0.5, 0.35, 0], [0.3, 0.6]).rotateY(turn),
  ),
  beam(TRUNK, [0, 3.6, 0], [1.6, 5.6, 0.7], 0.28),
  beam(TRUNK, [0, 3.6, 0], [-1.5, 5.4, -0.8], 0.28),
  sphere(LEAF, 2.7, [0, 6.9, 0], [1.1, 0.72, 1.1], 10),
  sphere(LEAF_LIGHT, 2, [1.7, 7.2, 1.1], [1, 0.7, 1], 10),
  sphere(LEAF_DARK, 2.1, [-1.7, 6.6, -1.2], [1, 0.7, 1], 10),
  sphere(LEAF_LIGHT, 1.5, [-0.7, 8.1, 0.9], [1, 0.7, 1], 8),
];

/** Mass of trees that closes the view, along Z. */
export function treeLine(length) {
  const parts = [];
  const colors = [LEAF, LEAF_DARK, LEAF_LIGHT];
  const count = Math.round(length / 4.5);
  for (let i = 0; i < count; i += 1) {
    const z = (i + 0.5) * (length / count) - length / 2;
    const radius = 2.8 + ((i * 7) % 3) * 0.4;
    parts.push(
      sphere(colors[i % 3], radius, [(i % 2) * 1.6, 3.4 + (i % 3) * 0.5, z], [1, 1.15, 1], 8),
      cylinder(TRUNK, [0.25, 0.3, 2.4], [(i % 2) * 1.6, 1.2, z], 6),
    );
  }
  return parts;
}

/** Clipped hedge with a row of flowers in front, along Z. */
export function hedge(length, flower) {
  const parts = [
    box(LEAF_DARK, [0.7, 0.75, length], [0, 0.37, 0]),
    box(LEAF, [0.6, 0.1, length - 0.1], [0, 0.78, 0]),
  ];
  const count = Math.floor(length / 0.8);
  for (let i = 0; i < count; i += 1) {
    const z = (i + 0.5) * (length / count) - length / 2;
    parts.push(sphere(flower, 0.2, [0.5, 0.16, z], [1, 0.8, 1], 5));
  }
  return parts;
}

/** Garden wall with iron rails between white posts, along Z. */
export function gardenFence(length) {
  const parts = [
    box(STONE, [0.3, 0.5, length], [0, 0.25, 0]),
    box(IRON, [0.05, 0.06, length], [0, 0.85, 0]),
    box(IRON, [0.05, 0.06, length], [0, 1.25, 0]),
  ];
  const count = Math.round(length / 3);
  for (let i = 0; i <= count; i += 1) {
    const z = i * (length / count) - length / 2;
    parts.push(
      box(STONE, [0.42, 1.5, 0.42], [0, 0.75, z]),
      tapered(STONE, [0.54, 0.24, 0.54], [0, 1.6, z], [0.3, 0.3]),
    );
  }
  return parts;
}

/** Shuttered window on a wall facing +X. */
const shutters = (color, trim, x, y, z) => [
  box(GLASS, [0.06, 1.7, 0.7], [x + 0.02, y, z]),
  box(color, [0.1, 1.75, 0.4], [x + 0.05, y, z - 0.55]),
  box(color, [0.1, 1.75, 0.4], [x + 0.05, y, z + 0.55]),
  box(trim, [0.18, 0.12, 1.7], [x + 0.06, y + 1, z]),
];

/**
 * Two-storey colonial house with a columned veranda and a hipped tile roof.
 * `width` runs along Z; the veranda reaches 1.8 m in front of the wall.
 */
export function villa({ wall, shutter, roof = 0xc9583a, width = 12 }) {
  const parts = [
    box(STONE, [9.9, 0.5, width + 0.4], [-3.1, 0.25, 0]),
    box(wall, [8, 7, width], [-4, 3.7, 0]),
    box(WHITE, [2, 0.24, width], [0.9, 3.9, 0]), // Balcony floor.
    box(WHITE, [0.08, 0.1, width], [1.8, 4.85, 0]),
    box(WHITE, [10, 0.3, width + 0.3], [-3.1, 7.2, 0]),
    tapered(roof, [10.8, 2.5, width + 1.2], [-3.1, 8.55, 0], [0.25, 0.55]),
    box(0x6d4436, [0.1, 2.5, 1.5], [0.02, 1.75, 0]), // Door.
  ];
  const bays = Math.round(width / 3);
  for (let i = 0; i <= bays; i += 1) {
    const z = i * ((width - 0.4) / bays) - (width - 0.4) / 2;
    parts.push(box(WHITE, [0.3, 6.6, 0.3], [1.7, 3.8, z]));
  }
  for (let i = 0; i < bays; i += 1) {
    const z = (i - (bays - 1) / 2) * (width / bays);
    parts.push(...shutters(shutter, WHITE, 0, 5.4, z));
    if (Math.abs(z) > 1.2) parts.push(...shutters(shutter, WHITE, 0, 2, z));
    for (const dz of [-0.9, -0.3, 0.3, 0.9]) {
      parts.push(box(WHITE, [0.06, 0.8, 0.07], [1.8, 4.42, z + dz]));
    }
  }
  return parts;
}

/** Guardian lion on a plinth, sitting and facing +X. */
const lion = () => [
  box(STONE_SHADE, [1.3, 0.7, 0.9], [0, 0.35, 0]),
  tapered(WHITE, [0.95, 0.9, 0.62], [-0.05, 1.12, 0], [0.5, 0.85]),
  sphere(WHITE, 0.33, [0.22, 1.75, 0], [1, 1, 1], 8),
  sphere(GOLD, 0.38, [0.06, 1.74, 0], [0.6, 1.05, 1.05], 8), // Mane.
  box(WHITE, [0.2, 0.16, 0.26], [0.5, 1.68, 0]),
  ...[-0.2, 0.2].map((z) => box(WHITE, [0.16, 0.75, 0.16], [0.36, 1.05, z])),
];

/** Naga railing down a staircase, ending in a raised hood with its heads. */
function naga(from, to) {
  const [x, y, z] = to;
  return [
    beam(STONE, from, to, 0.42),
    beam(GOLD, [from[0], from[1] + 0.24, from[2]], [x, y + 0.24, z], 0.1),
    beam(STONE, to, [x + 0.7, y + 1, z], 0.42),
    // Five heads spread like a fan, seen from the street.
    ...[-0.5, -0.25, 0, 0.25, 0.5].map((dz, i) =>
      tapered(i % 2 ? GOLD : STONE, [0.22, 0.95 - Math.abs(dz) * 0.5, 0.26], [0, 0, 0], [0.6, 0.35])
        .rotateX(dz * 0.9)
        .translate(x + 0.75, y + 1.3 - Math.abs(dz) * 0.35, z + dz * 0.95),
    ),
  ];
}

/** White bell-shaped stupa with a ringed spire. */
function stupa() {
  const parts = [
    cylinder(STONE_SHADE, [4.1, 4.3, 0.7], [0, 0.35, 0], 8),
    cylinder(STONE, [3.6, 3.8, 0.8], [0, 1.1, 0], 8),
    cylinder(STONE_SHADE, [3.1, 3.3, 0.7], [0, 1.85, 0], 16),
    cylinder(STONE, [2.5, 2.9, 0.7], [0, 2.55, 0], 16),
    cylinder(STONE, [1.75, 2.45, 2.1], [0, 3.9, 0], 16),
    sphere(STONE, 1.75, [0, 4.95, 0], [1, 0.6, 1], 16),
    box(STONE_SHADE, [1.5, 0.7, 1.5], [0, 6.2, 0]),
    box(STONE, [1.8, 0.16, 1.8], [0, 6.6, 0]),
  ];
  for (let i = 0; i < 6; i += 1) {
    const radius = 0.78 - i * 0.11;
    parts.push(cylinder(i % 2 ? STONE_SHADE : STONE, [radius * 0.9, radius, 0.44], [0, 6.9 + i * 0.44, 0], 10));
  }
  parts.push(cylinder(GOLD, [0.02, 0.2, 2.4], [0, 10.6, 0], 8));
  return parts;
}

/**
 * The hill with its grand staircase and the stupa on top. A simplified
 * placeholder, not an accurate model: slim and close to the street, so that
 * narrow phone screens show it too. The stairs face +X and end at x = 0.
 */
export function templeHill() {
  const center = -11.8;
  const top = 7.5;
  const parts = place(
    [
      cylinder(GRASS_DARK, [8.8, 10.8, 2.5], [0, 1.25, 0], 20),
      cylinder(GRASS, [6.7, 8.8, 2.5], [0, 3.75, 0], 20),
      cylinder(GRASS_DARK, [4.8, 6.7, 2.5], [0, 6.25, 0], 20),
      cylinder(STONE, [5.1, 5.1, 0.3], [0, top, 0], 20),
      ...place(stupa(), [0, top + 0.1, 0], 0, 1.1),
      ...[[1.9, 8.2], [2.8, 9.4], [-1.9, 8.2], [-2.8, 9.4]].flatMap(
        ([angle, radius], tree) =>
          place(
            shadeTree(),
            [Math.cos(angle) * radius, radius < 9 ? 3 : 1.6, Math.sin(angle) * radius],
            tree,
            0.8,
          ),
      ),
    ],
    [center, 0, 0],
  );

  const steps = 14;
  const run = 6 / steps;
  const rise = (top + 0.1) / steps;
  for (let step = 0; step < steps; step += 1) {
    const height = rise * (step + 1);
    const color = step % 2 ? STONE : STONE_SHADE;
    parts.push(box(color, [run + 0.02, height, 4], [-1 - run * (step + 0.5), height / 2, 0]));
  }
  for (const z of [-2.3, 2.3]) {
    parts.push(
      ...naga([-7, top + 0.5, z], [-1.2, 0.7, z]),
      ...place(lion(), [0.2, 0, z * 1.75]),
    );
  }
  return parts;
}

/** Clock made of flower beds on a grassy bank, tilted towards +X. */
export function flowerClock() {
  const clock = [
    cylinder(STONE, [3.3, 3.3, 0.3], [0, 0, 0], 24),
    cylinder(RED, [3.05, 3.05, 0.36], [0, 0, 0], 24),
    cylinder(MARIGOLD, [2.5, 2.5, 0.42], [0, 0, 0], 24),
    cylinder(GRASS, [2, 2, 0.48], [0, 0, 0], 24),
    box(WHITE, [1.7, 0.08, 0.16], [-0.75, 0.3, 0]), // Minute hand, pointing up.
    box(WHITE, [0.2, 0.08, 1.15], [0, 0.3, 0.5]),
    cylinder(WHITE, [0.2, 0.2, 0.12], [0, 0.32, 0], 10),
  ];
  for (let hour = 0; hour < 12; hour += 1) {
    const mark = box(WHITE, [hour % 3 ? 0.3 : 0.5, 0.1, 0.16], [2.75, 0.2, 0]);
    clock.push(mark.rotateY((hour / 12) * Math.PI * 2));
  }
  return [
    sphere(GRASS_DARK, 7, [-5.4, -0.6, 0], [0.95, 0.72, 1.25], 16),
    ...clock.map((part) => part.rotateZ(-0.85).translate(-1.1, 2.9, 0)),
  ];
}

/** Table with lotus, incense and coconuts for visitors to the temple. */
export const offeringStand = (parasol) => [
  box(WICKER_DARK, [0.9, 0.62, 2], [0, 0.31, 0]),
  box(RED, [0.94, 0.16, 2.04], [0, 0.6, 0]),
  ...[-0.7, -0.2].flatMap((z) => [
    cylinder(METAL, [0.16, 0.13, 0.3], [0.1, 0.83, z], 8),
    ...lotus(LOTUS, [0.1, 0.95, z], 0.3),
    ...lotus(LOTUS_PALE, [0.18, 0.95, z + 0.1], 0.24),
    ...lotus(LOTUS_PALE, [0.02, 0.95, z - 0.1], 0.24),
  ]),
  ...[0.3, 0.6].map((z) => sphere(LEAF_LIGHT, 0.17, [0.15, 0.82, z], [1, 1, 1], 6)), // Coconuts.
  box(GOLD, [0.24, 0.24, 0.24], [0, 0.8, 0.88]),
  ...[-0.05, 0, 0.05].map((z) => box(RED, [0.02, 0.4, 0.02], [0, 1.05, 0.88 + z])), // Incense.
  cylinder(METAL, [0.03, 0.03, 2.3], [-0.35, 1.15, 0], 6),
  cylinder(parasol, [0.05, 1.3, 0.45], [-0.35, 2.4, 0], 8),
];

export const balloonSeller = () => [
  ...person(0x2f8fd0, true),
  beam(METAL, [0.3, 0.9, 0], [0.3, 2.3, 0], 0.03),
  ...[
    [RED, 0, 2.6, 0], [MARIGOLD, 0.3, 2.85, 0.1], [0x2f8fd0, -0.28, 2.9, 0.05],
    [LOTUS, 0.05, 3.15, -0.15], [LEAF_LIGHT, 0.1, 2.85, 0.35], [WHITE, -0.05, 2.8, -0.35],
  ].map(([color, x, y, z]) => sphere(color, 0.24, [0.3 + x, y, z], [1, 1.2, 1], 7)),
];

/** One of the macaques that live around the hill; sits facing +X. */
export const monkey = () => [
  sphere(0x8f7a62, 0.2, [0, 0.22, 0], [0.9, 1.2, 0.9], 7),
  sphere(0x8f7a62, 0.14, [0.08, 0.54, 0], [1, 1, 1], 7),
  sphere(0xd9b293, 0.09, [0.17, 0.53, 0], [0.7, 1, 1], 6),
  ...[-0.12, 0.12].map((z) => sphere(0xd9b293, 0.045, [0.06, 0.6, z], [1, 1, 1], 5)),
  beam(0x7a6650, [-0.15, 0.08, 0], [-0.5, 0.3, 0.12], 0.05),
];
