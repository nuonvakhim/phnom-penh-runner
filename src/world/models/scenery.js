import { WORLD } from '../../config/constants.js';
import { box, mergeParts, place } from '../../utils/geometry.js';
import { pavilion, shophouse, temple, templeWall } from './buildings.js';
import { foodCart, motorbike } from './obstacles.js';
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
} from './props.js';

/*
 * Ready-made street sides. Each fills one road segment, from z = 0 to
 * z = -WORLD.segmentLength, and becomes a single geometry.
 */
const LENGTH = WORLD.segmentLength;
const PAVEMENT_Y = 0.2;
const BUILDING_X = -8.3;
const WATER_Y = -1.6;
const RAILING_X = 10.5;

const YELLOW = 0xf7cf6b;
const PINK = 0xf2a79b;
const TEAL = 0x86cdbf;
const CREAM = 0xf6e6c4;
const SKY = 0x9cc9ea;
const CORAL = 0xee8a63;

const on = (parts, x, z, turn = 0, scale = 1) => place(parts, [x, PAVEMENT_Y, z], turn, scale);

/** Five shophouses side by side; `null` leaves a gap. */
const terrace = (houses) =>
  houses.flatMap((house, i) => (house ? on(shophouse(house), BUILDING_X, -3 - i * 6) : []));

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

export const sceneryModels = {
  city: cityChunks.map((create) => () =>
    mergeParts([...create(), ...powerLines(-7.6, LENGTH)]),
  ),
  river: riverChunks.map((create) => () => mergeParts(create())),
};
