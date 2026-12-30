import { COLORS, WORLD } from '../../config/constants.js';
import { box, cylinder, place, tapered } from '../../utils/geometry.js';
import { pavilion, temple, templeWall } from '../../world/models/buildings.js';
import { on, terrace } from '../../world/models/layout.js';
import { foodCart, motorbike, obstacleModels } from '../../world/models/obstacles.js';
import {
  bench,
  cafeTable,
  cambodianFlag,
  festivalFlag,
  lampPost,
  palm,
  person,
  pottedPlant,
  powerLines,
  riverBoat,
  shadeTree,
} from '../../world/models/props.js';
import { HORIZON, KERB, pavingJoints, road, slab } from '../../world/models/street.js';

/*
 * Phnom Penh Riverside: shophouses and a temple on the left, the palm-lined
 * quay and the Tonle Sap on the right. All models are stylised placeholders.
 */
const LENGTH = WORLD.segmentLength;
const PAVEMENT_END = 8.3; // City side; buildings start here.
const QUAY_END = 10.8; // River side; the water starts here.
const FAR_BANK = 80;
const WATER_Y = -1.6;
const RAILING_X = 10.5;

const YELLOW = 0xf7cf6b;
const PINK = 0xf2a79b;
const TEAL = 0x86cdbf;
const CREAM = 0xf6e6c4;
const SKY = 0x9cc9ea;
const CORAL = 0xee8a63;

function street() {
  const parts = [
    ...road(),
    slab(COLORS.ground, -HORIZON, -PAVEMENT_END, 0.1, 0.1),
    slab(COLORS.sidewalk, -PAVEMENT_END, -KERB, 0.2, 0.2),
    slab(COLORS.quay, KERB, QUAY_END, 0.2, 2.2),
    slab(COLORS.water, QUAY_END, FAR_BANK, WATER_Y, 0.1),
    slab(COLORS.farBank, FAR_BANK, HORIZON, -0.8, 1),
    ...pavingJoints(COLORS.sidewalkJoint, -PAVEMENT_END),
    ...pavingJoints(COLORS.quayJoint, QUAY_END),
  ];
  // Light catching the water, and bushes along the far bank.
  for (let i = 0; i < 14; i += 1) {
    const x = 14 + ((i * 17) % 60);
    parts.push(box(COLORS.waterLight, [2 + (i % 3), 0.02, 0.18], [x, WATER_Y, -1 - i * 2.1]));
  }
  for (let i = 0; i < 6; i += 1) {
    parts.push(box(COLORS.farTrees, [5, 2 + (i % 3), 4.2], [FAR_BANK + 4, 0.2 + (i % 3) / 2, -2.5 - i * 5]));
  }
  return parts;
}

/** Hazy towers across the river. Too far away to ever get closer. */
function backdrop() {
  const haze = 0xb4dbeb;
  const hazeLight = 0xc3e4f0;
  const z = -124;
  const tower = (color, x, width, height) => box(color, [width, height, 2], [x, height / 2 - 2, z]);
  return [
    tower(hazeLight, 22, 5, 9),
    tower(haze, 30, 4, 13),
    tower(hazeLight, 37, 6, 8),
    // Tower with a curved top, like Vattanac Capital.
    tower(haze, 46, 5, 20),
    tapered(haze, [5, 5, 2], [46, 20.5, z], [0.35, 1]),
    tower(hazeLight, 55, 7, 11),
    tower(haze, 64, 4, 15),
    cylinder(hazeLight, [0.1, 3, 10], [14, 3, z], 8), // Stupa.
  ];
}

const HOUSES = {
  yellow: { floors: 3, wall: YELLOW, shutter: 0x2f7f6f, awning: 0xd8323c, sign: 0x1f49a8 },
  pink: { floors: 4, wall: PINK, shutter: 0x7c4a3a, awning: 0x2f8f5b, sign: 0xffc531 },
  teal: { floors: 3, wall: TEAL, shutter: 0xf5f0e1, awning: 0xf08a24, sign: 0xd8323c, roof: 'tile' },
  cream: { floors: 4, wall: CREAM, trim: 0xffffff, shutter: 0x3f77b5, awning: 0x1f49a8, sign: 0x2f8f5b },
  blue: { floors: 3, wall: SKY, trim: 0xffffff, shutter: 0x24507d, awning: 0xffc531, sign: 0xd8323c },
  coral: { floors: 2, wall: CORAL, shutter: 0x2f7f6f, awning: 0xf5f0e1, sign: 0x24705a, roof: 'tile' },
};
const { yellow, pink, teal, cream, blue, coral } = HOUSES;

/** City side of the street, on the left. */
const cityChunks = [
  () => [
    ...terrace([yellow, cream, coral, pink, teal]),
    ...on(foodCart(0x2fa58c, 0xe23b3b), -5.6, -8),
    ...on(person(0xf08a24, true), -6.6, -8.6),
    ...on(motorbike(0x2f6fd0), -5.2, -17, 0.5),
    ...on(motorbike(0xd8323c), -5.2, -18.3, 0.5),
    ...on(pottedPlant(), -6.4, -25),
  ],
  () => [
    ...terrace([blue, pink, yellow, teal, cream]),
    ...on(cafeTable(0x2f8f5b), -5.8, -5),
    ...on(cafeTable(0xd8323c), -5.8, -8.4),
    ...on(person(0xffffff), -6.7, -6.7, 1.2),
    ...on(pottedPlant(), -5, -14.5),
    ...on(pottedPlant(), -5, -16),
    ...on(motorbike(0xf2f2f2), -5.2, -26, 0.5),
  ],
  () => [
    ...terrace([coral, null, cream, yellow, blue]),
    ...on(shadeTree(), -9.5, -9, 0, 1.25),
    ...on(cafeTable(0xf08a24), -7.4, -8),
    ...on(foodCart(0xe2574c, 0x2f8fd0), -5.6, -20),
    ...on(person(0x8f5fc4, true), -6.6, -20.4),
    ...on(pottedPlant(), -5, -27),
  ],
  () => [
    ...on(temple(), -11.5, -15),
    ...on(templeWall(9), -8.4, -5),
    ...on(templeWall(9), -8.4, -25),
    ...on(festivalFlag(0xffc531), -6.2, -11),
    ...on(festivalFlag(0xd8323c), -6.2, -19),
    ...on(palm(5.5), -10, -2.5, 2),
    ...on(palm(6), -10, -27.5, 1),
    ...on(person(0xf08a24), -7.2, -14),
    ...on(person(0xf08a24), -7.2, -15),
  ],
  () => [
    ...terrace([teal, null, null, null, pink]),
    ...on(shadeTree(), -11, -9, 0, 1.3),
    ...on(shadeTree(), -11.5, -16, 1.5, 1.45),
    ...on(shadeTree(), -11, -22, 3, 1.2),
    ...on(foodCart(0xe2574c, 0xffc531), -7, -9.5),
    ...on(foodCart(0x2fa58c, 0xd8323c), -7, -14.5),
    ...on(foodCart(0xf08a24, 0x2f8fd0), -7, -19.5),
    ...on(person(0x2f6fd0, true), -8.2, -10, 0.6),
    ...on(person(0xd8323c, true), -8.2, -15, 0.6),
    ...on(person(0xffffff), -5.4, -15.6, 2),
  ],
];

/** Railing and lamps shared by every stretch of the promenade. */
function promenade() {
  const parts = [
    box(0xf5f0e1, [0.12, 0.1, LENGTH], [RAILING_X, 1.15, -LENGTH / 2]),
    box(0xf5f0e1, [0.07, 0.07, LENGTH], [RAILING_X, 0.75, -LENGTH / 2]),
    ...on(lampPost(), 9.6, -7.5),
    ...on(lampPost(), 9.6, -22.5),
  ];
  for (let z = 1.5; z < LENGTH; z += 3) {
    parts.push(box(0xf5f0e1, [0.2, 1, 0.2], [RAILING_X, 0.7, -z]));
  }
  return parts;
}

const boat = (color, x, z, turn = 0) => place(riverBoat(color), [x, WATER_Y, z], turn);

/** River side of the street, on the right. */
const riverChunks = [
  () => [
    ...promenade(),
    ...on(palm(6.5), 6.4, -4, 0.4),
    ...on(palm(7.2), 6.4, -15, 2.2),
    ...on(palm(6.2), 6.4, -26, 4),
    ...on(bench(), 8.4, -10),
    ...on(bench(), 8.4, -20),
    ...boat(0x2f8fd0, 22, -14, 0.15),
  ],
  () => [
    ...promenade(),
    ...[-3, -9, -15, -21, -27].flatMap((z) => on(cambodianFlag(), 6, z)),
    ...on(person(0x2fa58c), 8.6, -12, 1.5),
    ...on(person(0xf062a0), 8.6, -12.8, 1.5),
    ...boat(0xd8323c, 34, -20, -0.1),
  ],
  () => [
    ...promenade(),
    ...on(pavilion(), 7.6, -15),
    ...on(palm(6.8), 6.4, -4, 1.4),
    ...on(palm(6.4), 6.4, -26, 3),
    ...on(festivalFlag(0xd8323c), 5.6, -10.5),
    ...on(festivalFlag(0x1f49a8), 5.6, -19.5),
  ],
  () => [
    ...promenade(),
    ...on(shadeTree(), 7, -5, 0, 1.15),
    ...on(palm(7), 6.4, -18, 5),
    ...on(foodCart(0xf08a24, 0xffc531), 7.4, -11.5),
    ...on(person(0xffffff, true), 8.6, -11.5, 1.6),
    ...on(shadeTree(), 7, -25.5, 2, 1.1),
    ...boat(0xffc531, 18, -9, 0.05),
    ...boat(0x2f8f5b, 42, -24, 0.3),
  ],
];

const { barrier, motorbike: motorbikes, banner, tukTuk, foodCart: foodCarts } = obstacleModels;

export default {
  atmosphere: {
    skyTop: COLORS.sky,
    horizon: COLORS.horizon,
    cloud: 0xffffff,
    sun: 0xfff0d0,
    sunIntensity: 2.6,
    fillSky: 0xdff3ff,
    fillGround: 0xb59a6a,
    fillIntensity: 1.6,
    fogNear: 45,
    fogFar: 130,
  },
  street,
  backdrop,
  left: cityChunks.map((create) => () => [...create(), ...powerLines(-7.6, LENGTH)]),
  right: riverChunks,
  obstacles: { barrier, motorbike: motorbikes, banner, tukTuk, foodCart: foodCarts },
};
