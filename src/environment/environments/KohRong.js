import { WORLD } from '../../config/constants.js';
import { box, place, sphere, tapered } from '../../utils/geometry.js';
import {
  beachBar,
  beachBoat,
  bungalow,
  driftwood,
  fishingNet,
  hammock,
  kayak,
  longTail,
  palmGate,
  pier,
  rocks,
  sandcastle,
  seaSwing,
  sunbeds,
  surfRack,
  swimmer,
  volleyball,
} from '../../world/models/beach.js';
import { on, onRight } from '../../world/models/layout.js';
import { treeLine } from '../../world/models/park.js';
import { cafeTable, cambodianFlag, palm, person } from '../../world/models/props.js';
import { HORIZON, KERB, road, slab } from '../../world/models/street.js';

/*
 * Koh Rong at midday: a boardwalk along the beach, with bungalows and jungle on
 * the left and the turquoise sea on the right. All models are stylised
 * placeholders.
 */
const LENGTH = WORLD.segmentLength;
const MIDDLE = -LENGTH / 2;
const SHORE_X = 12.2; // Close enough to see the water on narrow phones.
const SEA_Y = -0.45;
const JUNGLE_X = -24;

const RED = 0xe8404a;
const BLUE = 0x2a7fd4;
const TEAL = 0x23b5ad;
const YELLOW = 0xffd23f;
const ORANGE = 0xff8a2b;
const PINK = 0xff7fa8;
const WHITE = 0xffffff;

function street() {
  const sand = 0xfbe8c0;
  const sandDark = 0xf0d7a4;
  const wetSand = 0xdcc08c;
  const grass = 0x86c65c;
  const foam = 0xffffff;
  const parts = [
    ...road({ surface: 0x7c7f86, kerb: 0xd9b98a, mark: 0xffffff }),
    // Thick, so the ground also closes a step up from the water before it.
    slab(grass, -HORIZON, -19, 0.12, 2.4),
    slab(sand, -19, -KERB, 0.2, 2.4),
    slab(sand, KERB, 10.2, 0.2, 2.4),
    slab(sandDark, 10.2, 11.3, 0, 2.2),
    slab(wetSand, 11.3, SHORE_X, -0.22, 2),
    slab(foam, SHORE_X, SHORE_X + 0.7, SEA_Y + 0.05, 0.3),
    slab(0x7fe9dc, SHORE_X + 0.7, 19, SEA_Y, 0.3),
    slab(0x3fd0d2, 19, 34, SEA_Y, 0.3),
    slab(0x1fa3cc, 34, HORIZON, SEA_Y, 0.3),
    // Small waves.
    ...[[16, -3, 4], [23, -8, 7], [17, -13.5, 4], [29, -18, 8], [18.5, -23, 6], [25, -27.5, 5]].map(
      ([x, z, width]) => box(foam, [width, 0.02, 0.18], [x, SEA_Y + 0.02, z]),
    ),
    // Ripples in the sand, which show speed at the sides of the view.
    ...[2, 7, 12, 17, 22, 27].flatMap((z, i) => [
      box(sandDark, [2.6, 0.02, 0.3], [-6.2 - (i % 2) * 1.2, 0.2, -z]),
      box(sandDark, [2.6, 0.02, 0.3], [6.4 + (i % 2) * 1.6, 0.2, -z - 1.5]),
    ]),
  ];
  // Gaps between the planks of the boardwalk.
  for (let z = 0.75; z < LENGTH; z += 1.5) parts.push(box(0x676a72, [7.4, 0.01, 0.06], [0, 0.004, -z]));
  return parts;
}

/** Green islands around the bay, and sails. Too far away to ever get closer. */
function backdrop() {
  const z = -124;
  const near = 0x6fbf8e;
  const far = 0xa3d9c6;
  const parts = [
    // The headland that the beach runs to.
    sphere(near, 24, [-46, -4, z], [1.5, 1, 0.1], 18),
    sphere(near, 15, [-14, -3, z + 1], [1.6, 0.8, 0.1], 16),
    sphere(far, 16, [-2, -3, z - 3], [1.5, 1, 0.1], 16),
    sphere(far, 10, [34, -3, z - 2], [2, 0.9, 0.1], 14),
    sphere(near, 6, [56, -2, z], [1.9, 1, 0.1], 12),
    box(0xf6e6c0, [30, 0.9, 0.4], [-13, 0.4, z + 3]), // Far beach.
  ];
  for (const [x, height] of [[-22, 9], [-16, 12], [-9, 10], [-4, 8], [54, 7], [58, 8]]) {
    const top = x < 0 ? height + 2 : height;
    parts.push(
      box(0x7a9c7f, [0.4, top, 0.3], [x, top / 2, z + 3]),
      sphere(0x5cab7c, 1.9, [x, top, z + 3], [1.2, 0.5, 0.1], 8),
    );
  }
  for (const [x, size, color] of [[20, 1.2, 0xffffff], [27, 0.8, 0xffe9e0], [44, 1, 0xffffff]]) {
    parts.push(
      tapered(color, [4 * size, 8 * size, 0.2], [x, 4.6 * size, z + 4], [0.05, 1]),
      box(0x8a6a52, [5 * size, 0.8, 0.3], [x, 0.3, z + 4]),
    );
  }
  return parts;
}

const inSea = (parts, x, z, turn = 0) => place(parts, [x, SEA_Y, z], turn);
const jungle = () => on(treeLine(LENGTH), JUNGLE_X, MIDDLE);

/** Bungalows, the beach bar and jungle on the left. */
const village = [
  () => [
    ...jungle(),
    ...on(bungalow(), -10.4, -7),
    ...on(bungalow(0xc9e0d2, RED), -10.8, -22),
    ...on(palm(7.4), -8, -14),
    ...on(palm(6.4), -14, -15.5, 2),
    ...on(hammock(ORANGE), -6.6, -14.8),
    ...on(palm(6), -7.4, -28.4, 1),
    ...on(person(TEAL), -7.2, -20, 0.6),
  ],
  () => [
    ...jungle(),
    ...on(beachBar(), -9.4, -12),
    ...on(cafeTable(YELLOW), -6.4, -20.5),
    ...on(cafeTable(TEAL), -6.4, -24),
    ...on(palm(7.6), -9, -26, 2.5),
    ...on(palm(6.6), -7.6, -3, 0.6),
    ...on(person(PINK), -7.4, -10, 3),
    ...on(person(WHITE), -7.4, -13.4, 2.8),
    ...on(person(BLUE), -11.4, -12, 0),
  ],
  // Boats and boards for rent.
  () => [
    ...jungle(),
    ...on(bungalow(0xf0d9a8, BLUE), -11.4, -15),
    ...on(surfRack(), -6.6, -5, 0.5),
    ...[TEAL, RED, YELLOW].flatMap((color, i) => on(kayak(color), -6 - i * 1, -10.4, 0.2)),
    ...on(palm(7), -9.4, -7.6, 1),
    ...on(palm(8), -8.4, -23, 0.4),
    ...on(palm(6.2), -12.6, -26, 2),
    ...on(hammock(PINK), -6.4, -26.4),
    ...on(cambodianFlag(), -6, -17),
    ...on(person(ORANGE, true), -7, -7.8, 0.4),
  ],
  // Fishermen's corner under the palms.
  () => [
    ...jungle(),
    ...[[-8, -3, 7], [-11, -8, 8], [-8.6, -14, 6.4], [-12.4, -18, 7.6], [-8, -25, 7.2]].flatMap(([x, z, height], i) =>
      on(palm(height), x, z, i * 1.3),
    ),
    ...on(fishingNet(ORANGE), -7, -9.4, 0.9),
    ...on(fishingNet(TEAL), -8.2, -20, 1.2),
    ...on(beachBoat(TEAL), -10.6, -13, 0.5),
    ...on(rocks(), -14, -24),
    ...on(person(WHITE, true), -6.2, -12, 1.2),
    ...on(person(BLUE, true), -6.4, -18.4, 1),
  ],
];

/** Beach and sea on the right; low, so the road stays in the sun. */
const beach = [
  () => [
    ...onRight(sunbeds(RED), 8.8, -5),
    ...onRight(sunbeds(YELLOW), 8.8, -11),
    ...onRight(sunbeds(TEAL), 8.8, -17),
    ...on(palm(6.4), 7, -24, 0.2),
    ...inSea(swimmer(PINK, true), 17.2, -9),
    ...inSea(swimmer(BLUE), 15.7, -13, 2),
    ...inSea(longTail(BLUE), 28.2, -20, 0.5),
    ...on(person(RED), 9.6, -22, -0.8),
  ],
  // Long-tail boats at the shore.
  () => [
    ...inSea(longTail(RED), 14.8, -7, -1.1),
    ...inSea(longTail(TEAL), 15.6, -14, -1.25),
    ...inSea(longTail(YELLOW), 15, -21.5, -1),
    ...on(sandcastle(), 9, -10, 0.4),
    ...on(person(YELLOW), 10.2, -10.6, 2.6),
    ...on(person(PINK), 9.4, -8.8, 1.4),
    ...on(palm(7), 6.8, -2.6, 0.1),
    ...on(palm(6), 7.4, -27.6, 0.4),
  ],
  () => [
    ...on(volleyball(), 8, -12),
    ...on(person(RED), 7.4, -9.4, 1.6),
    ...on(person(BLUE), 9, -9.8, 1.6),
    ...on(person(WHITE), 8, -15, -1.6),
    ...on(palm(6.8), 6.8, -22, 0.2),
    ...onRight(sunbeds(ORANGE), 8.8, -26),
    ...inSea(swimmer(YELLOW, true), 16.2, -20, 1),
    ...inSea(swimmer(RED, true), 17.6, -21.5, 2),
    ...inSea(longTail(WHITE), 34.2, -8, 0.2),
  ],
  // Rocks and the swing in the sea.
  () => [
    ...inSea(rocks(), 13.8, -24),
    ...inSea(rocks(), 21.2, -27, 2),
    ...inSea(seaSwing(), 16.2, -11),
    ...inSea(swimmer(TEAL), 17.8, -14.6, 1),
    ...on(palm(7.2), 7, -6, 0.1),
    ...on(palm(6), 8.2, -8.4, 0.5),
    ...on(kayak(ORANGE), 8, -17, 0.5),
    ...on(kayak(TEAL), 9.2, -16.4, 0.5),
    ...on(person(PINK), 9, -20, -0.5),
  ],
];

export default {
  atmosphere: {
    skyTop: 0x1f97ea,
    horizon: 0xd8f5fb,
    cloud: 0xffffff,
    sun: 0xfffaea,
    sunIntensity: 2.6,
    fillSky: 0xe6fbff,
    fillGround: 0xd9c79a,
    fillIntensity: 1.7,
    fogNear: 54,
    fogFar: 130,
  },
  street,
  backdrop,
  left: village,
  right: beach,
  landmark: {
    side: 'right',
    first: 3,
    every: 16,
    create: () => [
      ...on(palmGate(), 0, -9),
      ...place(pier(20), [8.4, -0.5, -19]),
      ...inSea(longTail(RED), 18.2, -15, -1.45),
      ...inSea(longTail(TEAL), 26.2, -23.6, -1.6),
      ...inSea(longTail(YELLOW), 17.2, -24, -1.4),
      ...on(cambodianFlag(), 7.4, -16.2),
      ...on(person(WHITE), 7.4, -19, -0.2),
      ...place(person(ORANGE), [13.5, 0.55, -18.6], 0.4),
      ...place(person(PINK), [20, 0.55, -19.4], 3),
    ],
  },
  obstacles: {
    driftwood: [driftwood],
    sandcastle: [sandcastle],
    fishingNet: [ORANGE, TEAL].map((color) => () => fishingNet(color)),
    surfRack: [surfRack],
    beachBoat: [BLUE, RED].map((color) => () => beachBoat(color)),
  },
};
