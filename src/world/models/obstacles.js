import { beam, box, cylinder, mergeParts, sphere, tapered, wheel } from '../../utils/geometry.js';

const RED = 0xd8323c;
const WHITE = 0xfaf6ec;
const DARK = 0x2a2d35;
const METAL = 0x9aa3ad;
const GOLD = 0xffc531;
const BAMBOO = 0xc79a4b;
const LIGHT = 0xffe9a8;

/** Striped roadworks barrier with warning lamps. */
const barrier = () => [
  ...[-0.8, 0.8].flatMap((x) => [
    box(METAL, [0.12, 0.72, 0.12], [x, 0.36, 0]),
    box(METAL, [0.14, 0.08, 0.35], [x, 0.04, 0]),
    sphere(0xff9d1e, 0.07, [x, 0.75, 0], [1, 1, 1], 8),
  ]),
  ...[-0.8, -0.4, 0, 0.4, 0.8].map((x, i) =>
    box(i % 2 ? WHITE : RED, [0.4, 0.34, 0.14], [x, 0.53, 0]),
  ),
];

/** Small scooter, the most common sight on the quay. Faces -Z. */
export const motorbike = (color) => [
  ...[-0.62, 0.62].flatMap((z) => [
    wheel(DARK, 0.3, 0.13, [0, 0.3, z]),
    wheel(METAL, 0.14, 0.15, [0, 0.3, z]),
  ]),
  tapered(color, [0.36, 0.34, 0.95], [0, 0.52, 0.32], [0.8, 0.85]), // Tail body.
  box(DARK, [0.32, 0.1, 0.8], [0, 0.72, 0.28]), // Seat.
  box(color, [0.3, 0.1, 0.5], [0, 0.3, -0.2]), // Footboard.
  tapered(color, [0.4, 0.62, 0.16], [0, 0.6, -0.48], [0.7, 1]), // Front shield.
  box(DARK, [0.8, 0.06, 0.06], [0, 0.93, -0.48]), // Handlebar.
  sphere(LIGHT, 0.09, [0, 0.86, -0.56], [1, 1, 1], 8),
  box(RED, [0.2, 0.09, 0.05], [0, 0.58, 0.8]),
  box(WHITE, [0.2, 0.12, 0.03], [0, 0.44, 0.83]),
  box(METAL, [0.08, 0.08, 0.5], [0.2, 0.28, 0.6]), // Exhaust.
];

/** Cloth banner in a krama check, hung between bamboo poles. */
function banner() {
  const parts = [
    ...[-1.03, 1.03].map((x) => cylinder(BAMBOO, [0.06, 0.07, 2.5], [x, 1.25, 0], 8)),
    box(RED, [2.06, 1.06, 0.08], [0, 1.77, 0]),
    box(GOLD, [2.06, 0.08, 0.12], [0, 1.24, 0]),
    box(GOLD, [2.06, 0.08, 0.12], [0, 2.3, 0]),
  ];
  for (let row = 0; row < 4; row += 1) {
    for (let column = row % 2; column < 8; column += 2) {
      parts.push(box(WHITE, [0.25, 0.245, 0.1], [-0.875 + column * 0.25, 1.4 + row * 0.245, 0]));
    }
  }
  return parts;
}

/** Three-wheeled tuk-tuk seen from behind; faces -Z. */
const tukTuk = (color, roof) => [
  ...[[-0.74, 0.95], [0.74, 0.95], [0, -1.2]].flatMap(([x, z]) => [
    wheel(DARK, 0.34, 0.18, [x, 0.34, z]),
    wheel(METAL, 0.17, 0.2, [x, 0.34, z]),
  ]),
  box(DARK, [1.4, 0.12, 2.7], [0, 0.42, 0.1]),
  tapered(color, [1.56, 0.72, 0.7], [0, 0.82, 1.2], [0.94, 0.9]), // Back.
  box(color, [0.1, 0.4, 1.5], [-0.7, 0.66, 0.2]),
  box(color, [0.1, 0.4, 1.5], [0.7, 0.66, 0.2]),
  tapered(color, [1.3, 0.8, 0.9], [0, 0.8, -1.12], [0.75, 0.45]), // Nose.
  box(0x7a3b2e, [1.3, 0.5, 0.16], [0, 1.22, 0.75]), // Seat back.
  box(0x7a3b2e, [1.3, 0.16, 0.6], [0, 0.95, 0.4]),
  ...[-0.68, 0.68].flatMap((x) => [
    beam(METAL, [x, 1.1, 1.4], [x, 1.92, 1.35], 0.07),
    beam(METAL, [x, 1, -0.9], [x, 1.92, -0.7], 0.07),
    box(RED, [0.2, 0.12, 0.05], [x * 0.85, 0.92, 1.56]),
    box(LIGHT, [0.2, 0.07, 0.05], [x * 0.85, 0.8, 1.56]),
  ]),
  box(WHITE, [0.42, 0.16, 0.04], [0, 0.72, 1.57]), // Number plate.
  box(DARK, [1.5, 0.1, 0.12], [0, 0.5, 1.52]),
  tapered(roof, [1.7, 0.16, 2.6], [0, 1.98, 0.25], [0.86, 0.92]),
  box(GOLD, [1.7, 0.07, 2.62], [0, 1.88, 0.25]),
];

/** Street-food cart under a parasol. */
export const foodCart = (color, parasol) => [
  ...[-0.62, 0.62].map((x) => wheel(DARK, 0.3, 0.1, [x, 0.3, 0.5])),
  box(METAL, [0.08, 0.5, 0.08], [0, 0.25, -0.7]),
  box(color, [1.3, 0.6, 1.8], [0, 0.72, 0]),
  box(WHITE, [1.32, 0.12, 1.82], [0, 0.78, 0]),
  box(0xb98a55, [1.45, 0.07, 1.95], [0, 1.05, 0]),
  box(0xbfe6ee, [0.95, 0.42, 0.6], [0, 1.28, -0.45]), // Glass case.
  box(METAL, [1, 0.05, 0.65], [0, 1.5, -0.45]),
  cylinder(METAL, [0.2, 0.17, 0.26], [-0.32, 1.21, 0.4]),
  cylinder(METAL, [0.2, 0.17, 0.26], [0.18, 1.21, 0.55]),
  ...[[-0.2, 0xff8a1f], [0, 0x7cc243], [0.2, 0xffd23f]].map(([x, fruit]) =>
    sphere(fruit, 0.1, [x + 0.25, 1.17, 0.12], [1, 1, 1], 8),
  ),
  cylinder(METAL, [0.03, 0.03, 1.2], [0, 1.6, 0], 6),
  cylinder(parasol, [0.04, 0.85, 0.36], [0, 2.08, 0], 8),
  cylinder(WHITE, [0.85, 0.85, 0.06], [0, 1.88, 0], 8),
];

/** Colour variants for each obstacle type, matching the sizes in OBSTACLES. */
export const obstacleModels = {
  barrier: [barrier],
  motorbike: [RED, 0x2f6fd0, 0xf2f2f2].map((color) => () => motorbike(color)),
  banner: [banner],
  tukTuk: [
    [0x1fa37a, GOLD],
    [0x2f5fc4, 0xe23b3b],
    [0xf08a24, 0x24705a],
  ].map((colors) => () => tukTuk(...colors)),
  foodCart: [
    [0xe2574c, 0x2f8fd0],
    [0x2fa58c, 0xe23b3b],
  ].map((colors) => () => foodCart(...colors)),
};

export const buildModel = (createParts) => mergeParts(createParts());
