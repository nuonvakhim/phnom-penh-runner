import { WORLD } from '../../config/constants.js';
import { box, cylinder, sphere } from '../../utils/geometry.js';
import { on, onRight, terrace } from '../../world/models/layout.js';
import { motorbike, obstacleModels } from '../../world/models/obstacles.js';
import {
  balloonSeller,
  flowerCart,
  flowerClock,
  gardenFence,
  garlandArch,
  hedge,
  JASMINE,
  LOTUS,
  LOTUS_PALE,
  lotusBaskets,
  MARIGOLD,
  monkey,
  offeringStand,
  oldTree,
  templeHill,
  tourVan,
  treeLine,
  villa,
} from '../../world/models/park.js';
import {
  bench,
  cafeTable,
  cambodianFlag,
  lampPost,
  person,
  pottedPlant,
  shadeTree,
} from '../../world/models/props.js';
import { HORIZON, KERB, pavingJoints, road, slab } from '../../world/models/street.js';

/*
 * Wat Phnom: colonial villas in gardens on the left, the park around the temple
 * hill on the right. All models are stylised placeholders.
 */
const LENGTH = WORLD.segmentLength;
const MIDDLE = -LENGTH / 2;
const PAVEMENT_END = 8.3;
const VILLA_X = -12;
const TREES_X = 27;

const RED = 0xd8323c;
const BLUE = 0x2f8fd0;
const GREEN = 0x2fa58c;
const WHITE = 0xfaf6ec;
const ORANGE = 0xf08a24;

function street() {
  const stone = 0xd9d5c6;
  const joint = 0xbdb8a6;
  const lawn = 0x86c866;
  const lawnDark = 0x78bb5a;
  return [
    ...road(),
    slab(lawn, -HORIZON, -PAVEMENT_END, 0.1, 0.1),
    slab(stone, -PAVEMENT_END, -KERB, 0.2, 0.2),
    slab(stone, KERB, PAVEMENT_END, 0.2, 0.2),
    // Thick, so it also works next to a river.
    slab(lawn, PAVEMENT_END, HORIZON, 0.1, 2.4),
    ...pavingJoints(joint, -PAVEMENT_END),
    ...pavingJoints(joint, PAVEMENT_END),
    // Mown stripes, which show speed on the grass.
    ...[-3.75, -11.25, -18.75, -26.25].map((z) => box(lawnDark, [16, 0.02, 3.75], [18, 0.1, z])),
  ];
}

/** Hazy tree tops and a few towers. Too far away to ever get closer. */
function backdrop() {
  const haze = 0xc3e2cf;
  const hazeLight = 0xd2ebda;
  const z = -124;
  const parts = [
    box(hazeLight, [6, 15, 2], [-34, 5.5, z]),
    box(haze, [5, 20, 2], [-24, 8, z]),
    box(hazeLight, [7, 11, 2], [36, 3.5, z]),
    box(hazeLight, [5, 17, 2], [58, 6.5, z]),
    cylinder(hazeLight, [0.1, 3, 11], [22, 4, z], 8),
  ];
  for (let i = 0; i < 13; i += 1) {
    const x = -66 + i * 11;
    parts.push(sphere(i % 2 ? haze : hazeLight, 7, [x, -1 + (i % 3), z + 1], [1, 0.8, 0.2], 10));
  }
  return parts;
}

/** Colonial quarter on the left. */
const villas = [
  () => [
    ...on(villa({ wall: 0xf4cf73, shutter: 0x2f7f5f, width: 13 }), VILLA_X, MIDDLE),
    ...on(gardenFence(10), -8.7, -6),
    ...on(gardenFence(10), -8.7, -24),
    ...on(oldTree(), -12.5, -3.5, 1),
    ...on(shadeTree(), -11.5, -26.5, 2, 1.2),
    ...on(lampPost(), -5, -9, Math.PI / 2),
    ...on(pottedPlant(), -8, -12),
    ...on(pottedPlant(), -8, -18),
    ...on(obstacleModels.tukTuk[0](), -6.2, -24, 0.1),
    ...on(person(WHITE), -7.5, -21, 0.6),
  ],
  () => [
    ...on(villa({ wall: 0xf6ead2, shutter: 0x3f77b5, roof: 0xb9603f, width: 24 }), VILLA_X, MIDDLE),
    ...on(hedge(11, MARIGOLD), -8.9, -7),
    ...on(hedge(11, LOTUS), -8.9, -23),
    ...on(cambodianFlag(), -7.6, -12.6),
    ...on(cambodianFlag(), -7.6, -17.4),
    ...on(lampPost(), -5, -4, Math.PI / 2),
    ...on(lampPost(), -5, -26, Math.PI / 2),
    ...on(person(BLUE), -6.8, -14.4, 0.5),
    ...on(person(LOTUS), -6.8, -15.3, 0.9),
  ],
  () => [
    ...terrace([
      { floors: 3, wall: 0xf4cf73, shutter: 0x2f7f5f, awning: RED, sign: 0x24705a, roof: 'tile' },
      null,
      null,
      { floors: 2, wall: 0xf0b9a0, shutter: 0xf5f0e1, awning: 0x2f8f5b, sign: 0x1f49a8, roof: 'tile' },
      { floors: 3, wall: 0xf6ead2, shutter: 0x7c4a3a, awning: ORANGE, sign: RED, roof: 'tile' },
    ]),
    ...on(oldTree(), -12.5, -12, 0.5),
    ...on(treeLine(12), -21, -12),
    ...on(cafeTable(GREEN), -7.6, -9.5),
    ...on(cafeTable(WHITE), -7.6, -13.5),
    ...on(person(ORANGE), -8.8, -11.5, 1.2),
    ...on(motorbike(BLUE), -5.2, -20, 0.5),
    ...on(motorbike(RED), -5.2, -21.3, 0.5),
    ...on(motorbike(0xf2f2f2), -5.2, -22.6, 0.5),
  ],
  () => [
    ...on(villa({ wall: 0xeebfa4, shutter: 0xf5f0e1, roof: 0xa9503c, width: 12 }), VILLA_X, -10),
    ...on(gardenFence(16), -8.7, -10),
    ...on(oldTree(), -12, -22.5, 2.4),
    ...on(shadeTree(), -15, -28, 1, 1.3),
    ...on(offeringStand(MARIGOLD), -6.8, -21),
    ...on(person(RED, true), -7.9, -21.4, 1.3),
    ...on(offeringStand(LOTUS), -6.8, -25),
    ...on(person(WHITE, true), -7.9, -25.3, 1.3),
    ...on(lampPost(), -5, -15, Math.PI / 2),
    ...on(pottedPlant(), -5, -4),
  ],
];

/** Park on the right. */
const parkSides = [
  () => [
    ...on(treeLine(LENGTH), TREES_X, MIDDLE),
    ...on(oldTree(), 11.5, -5, 0.4),
    ...on(oldTree(), 14, -18, 2.2),
    ...on(oldTree(), 11, -27, 4),
    ...onRight(hedge(12, LOTUS), 9, -14),
    ...on(bench(), 7.6, -8, Math.PI),
    ...on(bench(), 7.6, -20, Math.PI),
    ...on(person(GREEN), 7.2, -8.4, -1.4),
    ...on(lampPost(), 5, -3, Math.PI / 2),
    ...on(lampPost(), 5, -24, Math.PI / 2),
    ...on(monkey(), 7, -14, 2.6),
    ...on(monkey(), 7.3, -14.8, 3.6),
  ],
  () => [
    ...on(treeLine(LENGTH), TREES_X, MIDDLE),
    ...onRight(flowerClock(), 11, MIDDLE),
    ...onRight(hedge(7, MARIGOLD), 9, -4.5),
    ...onRight(hedge(7, MARIGOLD), 9, -25.5),
    ...on(shadeTree(), 14, -4, 1, 0.9),
    ...on(shadeTree(), 14, -26.5, 2, 0.9),
    ...on(balloonSeller(), 6.4, -21.5, 1.6),
    ...on(person(ORANGE), 7, -12, -1.4),
    ...on(person(LOTUS), 7, -13, -1.6),
    ...on(lampPost(), 5, -8, Math.PI / 2),
  ],
  () => [
    ...on(treeLine(LENGTH), TREES_X, MIDDLE),
    ...on(oldTree(), 13, -12, 3),
    ...on(shadeTree(), 11, -22, 1, 1.4),
    ...on(shadeTree(), 16, -26, 2, 1.6),
    ...onRight(offeringStand(RED), 6.9, -5),
    ...on(person(WHITE, true), 8, -5.4, -1.3),
    ...onRight(offeringStand(LOTUS), 6.9, -9),
    ...on(person(LOTUS, true), 8, -9.4, -1.3),
    ...onRight(hedge(12, LOTUS), 9, -22),
    ...on(obstacleModels.tukTuk[1](), 6.3, -17.5, -0.1),
    ...on(monkey(), 7.4, -23, 3),
    ...on(lampPost(), 5, -27, Math.PI / 2),
  ],
];

const { motorbike: motorbikes } = obstacleModels;

export default {
  atmosphere: {
    skyTop: 0x3da6ea,
    horizon: 0xe8f6ec,
    cloud: 0xffffff,
    sun: 0xfff4d6,
    sunIntensity: 2.5,
    fillSky: 0xe8f8f0,
    fillGround: 0x94ad72,
    fillIntensity: 1.75,
    fogNear: 48,
    fogFar: 129,
  },
  street,
  backdrop,
  left: villas,
  right: parkSides,
  landmark: {
    side: 'right',
    first: 3,
    every: 16,
    /** The flower clock leads up to it, because it has no tall trees. */
    approach: 1,
    create: () => [
      ...onRight(templeHill(), 9.6, MIDDLE),
      ...on(treeLine(LENGTH), TREES_X + 7, MIDDLE),
      ...onRight(hedge(7, LOTUS), 8.9, -4.6),
      ...onRight(hedge(7, LOTUS), 8.9, -25.4),
      ...on(monkey(), 8, -9.4, 2.8),
      ...on(person(0xf08a24), 7.2, -13.6, 1.8), // Monks.
      ...on(person(0xf08a24), 7.2, -14.5, 1.4),
      ...on(person(BLUE), 7, -17, 1.6),
    ],
  },
  obstacles: {
    lotusBaskets: [LOTUS, LOTUS_PALE].map((color) => () => lotusBaskets(color)),
    motorbike: motorbikes,
    garlandArch: [LOTUS, MARIGOLD].map((color) => () => garlandArch(color)),
    tourVan: [GREEN, BLUE].map((color) => () => tourVan(color)),
    flowerCart: [
      [RED, JASMINE],
      [GREEN, LOTUS],
    ].map((colors) => () => flowerCart(...colors)),
  },
};
