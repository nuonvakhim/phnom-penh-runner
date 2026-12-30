import { WORLD } from '../../config/constants.js';
import { box, cylinder, tapered } from '../../utils/geometry.js';
import { on, terrace } from '../../world/models/layout.js';
import {
  clothesRail,
  cyclo,
  DRAGON_FRUIT,
  flowerBuckets,
  fruitCrates,
  LIME,
  MANGO,
  marketHall,
  marketStall,
  marketWing,
  ORANGE,
  parasolStall,
  pennants,
} from '../../world/models/market.js';
import { foodCart, motorbike, obstacleModels } from '../../world/models/obstacles.js';
import {
  cafeTable,
  festivalFlag,
  person,
  pottedPlant,
  powerLines,
  shadeTree,
} from '../../world/models/props.js';
import { HORIZON, KERB, pavingJoints, road, slab } from '../../world/models/street.js';

/*
 * Central Market (Phsar Thom Thmei): gold shops on the left, the ochre market
 * halls on the right, stalls everywhere. All models are stylised placeholders.
 */
const LENGTH = WORLD.segmentLength;
const MIDDLE = -LENGTH / 2;
const PAVEMENT_END = 8.3;
const HALL_X = 9.4;

const RED = 0xd8323c;
const BLUE = 0x2f8fd0;
const GREEN = 0x2fa58c;
const PURPLE = 0x8f5fc4;
const WHITE = 0xfaf6ec;
const GOLD = 0xffc531;

function street() {
  const tile = 0xdcc6a0;
  const joint = 0xc2a981;
  const plaza = 0xd3b98c;
  return [
    ...road(),
    slab(plaza, -HORIZON, -PAVEMENT_END, 0.1, 0.1),
    slab(tile, -PAVEMENT_END, -KERB, 0.2, 0.2),
    slab(tile, KERB, PAVEMENT_END, 0.2, 0.2),
    // Thick, because its front is the wall where the river ends.
    slab(plaza, PAVEMENT_END, HORIZON, 0.1, 2.4),
    ...pavingJoints(joint, -PAVEMENT_END),
    ...pavingJoints(joint, PAVEMENT_END),
  ];
}

/** Hazy city on both sides. Too far away to ever get closer. */
function backdrop() {
  const haze = 0xeedcbd;
  const hazeLight = 0xf6e6cb;
  const z = -124;
  const tower = (color, x, width, height) => box(color, [width, height, 2], [x, height / 2 - 2, z]);
  return [
    tower(hazeLight, -62, 9, 13),
    tower(haze, -50, 6, 19),
    tower(hazeLight, -40, 8, 11),
    tower(haze, -29, 5, 15),
    tower(hazeLight, -19, 7, 9),
    tower(hazeLight, 17, 6, 10),
    tower(haze, 26, 5, 17),
    tower(hazeLight, 35, 8, 12),
    tower(haze, 47, 5, 22),
    tapered(haze, [5, 5, 2], [47, 22.5, z], [0.35, 1]),
    tower(hazeLight, 57, 8, 14),
    cylinder(haze, [0.1, 2, 12], [-8, 4, z], 8),
  ];
}

const HOUSES = {
  ochre: { floors: 4, wall: 0xf0c66e, shutter: 0x8a5a34, awning: RED, sign: GOLD },
  white: { floors: 5, wall: 0xf6efe0, trim: 0xe3cfa4, shutter: 0x3f77b5, awning: GREEN, sign: RED },
  peach: { floors: 3, wall: 0xf3b184, shutter: 0x2f7f6f, awning: GOLD, sign: 0x1f49a8, roof: 'tile' },
  mint: { floors: 4, wall: 0xb9d8b8, shutter: 0xf5f0e1, awning: ORANGE, sign: GOLD },
  rose: { floors: 3, wall: 0xe79b93, shutter: 0x6d4436, awning: 0x1f49a8, sign: GOLD, roof: 'tile' },
};
const { ochre, white, peach, mint, rose } = HOUSES;

/** Faces the road from the right-hand side. */
const onRight = (parts, x, z) => on(parts, x, z, Math.PI);

/** Shops on the left. */
const shops = [
  () => [
    ...terrace([ochre, white, rose, mint, ochre]),
    ...on(parasolStall(RED, [ORANGE, LIME, MANGO]), -6.2, -5),
    ...on(person(BLUE, true), -7.4, -5.5, 1.2),
    ...on(parasolStall(BLUE, [DRAGON_FRUIT, MANGO, LIME]), -6.2, -12.5),
    ...on(person(WHITE, true), -7.4, -12, 1.2),
    ...on(flowerBuckets(), -5.2, -18),
    ...on(flowerBuckets(), -5.2, -20.2),
    ...on(person(0xf062a0, true), -6.3, -19, 1.4),
    ...on(motorbike(RED), -5.2, -26, 0.5),
    ...on(motorbike(0xf2f2f2), -5.2, -27.3, 0.5),
  ],
  () => [
    ...terrace([mint, peach, white, ochre, rose]),
    ...on(clothesRail([RED, WHITE, BLUE, GOLD, GREEN]), -6.4, -4.5, 0.5),
    ...on(clothesRail([PURPLE, GOLD, WHITE, RED, BLUE]), -6.4, -7.5, 0.5),
    ...on(person(PURPLE), -7.3, -6, 1.2),
    ...on(cafeTable(GREEN), -5.9, -14),
    ...on(cafeTable(ORANGE), -5.9, -17.4),
    ...on(foodCart(0xe2574c, GOLD), -5.6, -24),
    ...on(person(ORANGE, true), -6.7, -24.5),
  ],
  () => [
    ...terrace([white, ochre, mint, rose, peach]),
    ...on(cyclo(GREEN, 0x24705a), -5.5, -4),
    ...on(cyclo(0x2f5fc4, WHITE), -5.5, -7.4),
    ...on(person(WHITE, true), -6.8, -5.6, 0.8),
    ...on(pottedPlant(), -5, -13),
    ...on(pottedPlant(), -5, -14.4),
    ...on(parasolStall(GOLD, [LIME, ORANGE, DRAGON_FRUIT]), -6.2, -20),
    ...on(person(GREEN, true), -7.4, -20.4, 1.2),
    ...on(motorbike(BLUE), -5.2, -27, 0.5),
  ],
  () => [
    ...terrace([rose, mint, ochre, peach, white]),
    ...on(parasolStall(GREEN, [MANGO, MANGO, LIME]), -6.2, -7),
    ...on(person(RED, true), -7.4, -7.5, 1.2),
    ...on(clothesRail([GOLD, RED, GREEN, WHITE, PURPLE]), -6.4, -14.5, 0.5),
    ...on(flowerBuckets(), -5.2, -18.5),
    ...on(motorbike(0xf2f2f2), -5.2, -23, 0.5),
    ...on(motorbike(RED), -5.2, -24.3, 0.5),
    ...on(motorbike(BLUE), -5.2, -25.6, 0.5),
  ],
];

const stall = (color, goods, z) => onRight(marketStall(color, goods).map(faceRoad), 6.4, z);
/** Stalls are built facing +Z; this turns them to +X like everything else. */
const faceRoad = (part) => part.rotateY(Math.PI / 2);

/** Market halls and their open-air stalls on the right. */
const halls = [
  () => [
    ...onRight(marketWing(26), HALL_X, MIDDLE),
    ...stall(RED, [ORANGE, LIME, MANGO], -5),
    ...stall(BLUE, [MANGO, DRAGON_FRUIT, LIME], -8),
    ...on(person(ORANGE, true), 7.9, -6.5, -1.2),
    ...stall(GREEN, [LIME, LIME, ORANGE], -16),
    ...stall(ORANGE, [DRAGON_FRUIT, MANGO, ORANGE], -19),
    ...on(person(WHITE, true), 7.9, -17.6, -1.2),
    ...on(pottedPlant(), 5, -25.5),
  ],
  () => [
    ...onRight(marketWing(26), HALL_X, MIDDLE),
    ...on(parasolStall(GOLD, [ORANGE, DRAGON_FRUIT, LIME]), 6.4, -6, Math.PI),
    ...on(parasolStall(RED, [LIME, MANGO, ORANGE]), 6.4, -11.5, Math.PI),
    ...on(person(BLUE, true), 7.8, -9, -1.4),
    ...on(flowerBuckets(), 5.2, -17),
    ...on(flowerBuckets(), 5.2, -19),
    ...on(person(0xf062a0, true), 6.3, -18, -1.4),
    ...on(cyclo(RED, GOLD), 5.6, -25),
  ],
  () => [
    ...onRight(marketWing(29), 19, MIDDLE), // Closes the view behind the trees.
    ...on(shadeTree(), 11, -4, 0, 1.3),
    ...on(shadeTree(), 13, -14, 1.5, 1.5),
    ...on(shadeTree(), 11, -25, 3, 1.3),
    ...stall(PURPLE, [MANGO, LIME, DRAGON_FRUIT], -8),
    ...stall(GOLD, [ORANGE, ORANGE, LIME], -11),
    ...on(person(GREEN, true), 7.9, -9.5, -1.2),
    ...on(clothesRail([WHITE, RED, GOLD, BLUE, WHITE]), 6.6, -17.5, -0.5),
    ...on(clothesRail([GREEN, WHITE, PURPLE, RED, GOLD]), 6.6, -20.5, -0.5),
    ...on(person(WHITE), 7.6, -19, -1.2),
    ...on(festivalFlag(RED), 5.4, -1.5),
    ...on(festivalFlag(GOLD), 5.4, -28.5),
  ],
];

const { motorbike: motorbikes } = obstacleModels;

export default {
  atmosphere: {
    skyTop: 0x2f97e8,
    horizon: 0xfff0d6,
    cloud: 0xfff3dd,
    sun: 0xffe9c4,
    sunIntensity: 2.8,
    fillSky: 0xf6f3ee,
    fillGround: 0xb99a72,
    fillIntensity: 1.65,
    fogNear: 40,
    fogFar: 128,
  },
  street,
  backdrop,
  left: shops.map((create) => () => [
    ...create(),
    ...powerLines(-7.6, LENGTH),
    ...pennants(-7.6, 8.6, -7.5, 7.4),
    ...pennants(-7.6, 8.6, -22.5, 7.4),
  ]),
  right: halls,
  landmark: {
    side: 'right',
    /** Shown on this segment of the environment, then once every so many. */
    first: 3,
    every: 16,
    create: () => [
      ...onRight(marketHall(), HALL_X + 1.6, MIDDLE),
      ...on(festivalFlag(RED), 5.4, -4),
      ...on(festivalFlag(GOLD), 5.4, -7.5),
      ...on(festivalFlag(GOLD), 5.4, -22.5),
      ...on(festivalFlag(RED), 5.4, -26),
      ...on(pottedPlant(), 8, -9.6),
      ...on(pottedPlant(), 8, -20.4),
      ...on(person(BLUE), 7, -13.5, -1),
      ...on(person(0xf062a0), 7, -14.3, -1.3),
    ],
  },
  obstacles: {
    fruitCrates: [
      [ORANGE, LIME, MANGO],
      [DRAGON_FRUIT, MANGO, LIME],
    ].map((fruit) => () => fruitCrates(...fruit)),
    motorbike: motorbikes,
    clothesRail: [
      [RED, WHITE, BLUE, GOLD, GREEN],
      [GOLD, PURPLE, WHITE, RED, BLUE],
    ].map((colors) => () => clothesRail(colors)),
    marketStall: [
      [RED, [ORANGE, LIME, MANGO]],
      [BLUE, [MANGO, DRAGON_FRUIT, LIME]],
    ].map((options) => () => marketStall(...options)),
    cyclo: [
      [GREEN, GOLD],
      [0x2f5fc4, RED],
    ].map((colors) => () => cyclo(...colors)),
  },
};
