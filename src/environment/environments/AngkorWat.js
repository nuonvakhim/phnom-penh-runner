import { WORLD } from '../../config/constants.js';
import { box, cylinder, place, sphere } from '../../utils/geometry.js';
import { on, onRight } from '../../world/models/layout.js';
import { motorbike, obstacleModels } from '../../world/models/obstacles.js';
import { treeLine } from '../../world/models/park.js';
import { bench, person, riverBoat, shadeTree } from '../../world/models/props.js';
import { HORIZON, KERB, pavingJoints, road, slab } from '../../world/models/street.js';
import {
  fallenStones,
  gallery,
  library,
  lotusPatch,
  nagaRailing,
  ox,
  oxCart,
  prasat,
  rootArch,
  rootTemple,
  skyBalloon,
  stiltHouse,
  stoneStack,
  sugarPalm,
  templeGate,
} from '../../world/models/temple.js';

/*
 * Angkor Wat at sunrise. The road is the causeway: the towers stand straight
 * ahead, the moat is on the left and the temple grounds are on the right. All
 * models are stylised placeholders. Nothing sacred is used as an obstacle.
 */
const LENGTH = WORLD.segmentLength;
const MIDDLE = -LENGTH / 2;
const PAVEMENT_END = 8.3;
const RAILING_X = -7.9;
const WATER_Y = -0.6;
const FAR_BANK_X = -44;
const JUNGLE_X = 33;

const RED = 0xd8323c;
const BLUE = 0x2f8fd0;
const WHITE = 0xfaf6ec;
const TEAL = 0x2fa58c;
const SAFFRON = 0xf08a24;

function street() {
  const stone = 0xd8c3a0;
  const joint = 0xb89f7c;
  const wall = 0xa9694a;
  const water = 0x86b3b0;
  const glint = 0xffe6b8;
  const grass = 0xa3bd62;
  const earth = 0xcfae7e;
  return [
    ...road({ surface: 0x6e5d52, kerb: 0xc7ae8b, mark: 0xffeccb }),
    slab(stone, -PAVEMENT_END, -KERB, 0.2, 0.2),
    slab(wall, -PAVEMENT_END - 0.7, -PAVEMENT_END, 0.12, 1.4),
    slab(wall, -PAVEMENT_END - 1.4, -PAVEMENT_END - 0.7, -0.25, 1),
    slab(water, FAR_BANK_X, -PAVEMENT_END - 1.4, WATER_Y, 0.1),
    slab(grass, -HORIZON, FAR_BANK_X, 0.1, 1.4),
    slab(stone, KERB, PAVEMENT_END, 0.2, 0.2),
    // Thick, so it also works next to a river.
    slab(earth, PAVEMENT_END, 11.5, 0.1, 2.4),
    slab(grass, 11.5, HORIZON, 0.1, 2.4),
    ...pavingJoints(joint, -PAVEMENT_END),
    ...pavingJoints(joint, PAVEMENT_END),
    // Sunlight on small waves.
    ...[[-12.5, -4, 1.6], [-17, -9.5, 3], [-24, -14, 4], [-14, -19, 2], [-20, -24, 3.4], [-31, -27.5, 5]].map(
      ([x, z, width]) => box(glint, [width, 0.02, 0.16], [x, WATER_Y + 0.02, z]),
    ),
  ];
}

/** The five towers in front of the rising sun. Too far away to ever get closer. */
function backdrop() {
  const z = -124;
  const near = { stone: 0xb98a68, light: 0xcb9c76, shade: 0xa87a5e, dark: 0x8a6252 };
  const far = { stone: 0xcf9f78, light: 0xdcae84, shade: 0xc4946f, dark: 0xb08264 };
  const haze = 0xc6bb7c;
  const hazeLight = 0xdccb8e;
  const parts = [
    cylinder(0xfff3c4, [13, 13, 0.1], [0, 0, 0], 40).rotateX(Math.PI / 2).translate(9, 20, z - 5),
    ...place(prasat(8.6, 33, near), [0, 1, z]),
    ...[-10, 10].flatMap((x) => place(prasat(6.4, 23, far), [x, 1, z - 2])),
    ...[-19, 19].flatMap((x) => place(prasat(6.6, 21, near), [x, 1, z + 1])),
    // Galleries around the towers.
    box(near.shade, [46, 6, 2], [0, 2, z + 2]),
    box(near.light, [47, 0.5, 2.2], [0, 5.2, z + 2]),
    box(near.stone, [70, 3.4, 2], [0, 0.7, z + 4]),
    box(near.light, [71, 0.45, 2.2], [0, 2.5, z + 4]),
  ];
  for (let x = -33; x <= 33; x += 3) parts.push(box(near.dark, [1, 1.4, 0.2], [x, 0.9, z + 5.1]));
  for (const x of [-68, -58, -48, -39, 39, 48, 58, 68]) {
    parts.push(sphere(Math.abs(x) % 4 ? haze : hazeLight, 7, [x, 0, z + 5], [1, 0.9, 0.2], 10));
  }
  for (const [x, height] of [[-43, 13], [-37, 10], [36, 12], [44, 14], [54, 11]]) {
    parts.push(
      box(haze, [0.5, height, 0.4], [x, height / 2 - 1, z + 5]),
      sphere(haze, 2, [x, height, z + 5], [1, 0.9, 0.2], 9),
    );
  }
  return parts;
}

const onWater = (parts, x, z, turn = 0) => place(parts, [x, WATER_Y, z], turn);
const farBank = () => on(treeLine(LENGTH), FAR_BANK_X - 3, MIDDLE);

/** Moat with naga railings on the left. */
const moat = [
  // Stairs to the water. Also stands across from the gate, which fills the gap.
  () => [
    ...on(nagaRailing(9.6, -1), RAILING_X, -5),
    ...on(nagaRailing(9.6, 1), RAILING_X, -25),
    ...farBank(),
    ...onWater(lotusPatch(16), -16, -5),
    ...onWater(lotusPatch(12), -14, -25),
    ...on(sugarPalm(10), FAR_BANK_X + 5, -8),
    ...on(sugarPalm(8.5), FAR_BANK_X + 4, -20),
  ],
  // An old tower on an island.
  () => [
    ...on(nagaRailing(LENGTH), RAILING_X, MIDDLE),
    ...farBank(),
    ...onWater(
      [
        cylinder(0x9db55c, [6.4, 7.2, 0.9], [0, 0.3, 0], 14),
        box(0xa9694a, [7, 0.6, 7], [0, 1, 0]),
        ...place(prasat(4.6, 11), [0, 1.2, 0]),
        ...place(sugarPalm(9), [-1.5, 0.6, 5]),
        ...place(shadeTree(), [-3.5, 0.6, -5], 1, 1.1),
      ],
      -23,
      MIDDLE,
    ),
    ...onWater(lotusPatch(10), -13, -26),
    ...on(person(SAFFRON), -6.4, -8.4, 0.4), // Monks.
    ...on(person(SAFFRON), -6.4, -9.4, 0.4),
  ],
  // Boats, and palms along the railing.
  () => [
    ...on(nagaRailing(LENGTH), RAILING_X, MIDDLE),
    ...farBank(),
    ...onWater(riverBoat(0x8a5a38), -17, -10, 0.25),
    ...onWater(riverBoat(TEAL), -22, -21, -0.2),
    ...onWater(lotusPatch(14), -12.6, -18),
    ...on(sugarPalm(9.5), -6.6, -4),
    ...on(sugarPalm(8.5), -6.6, -19),
    ...on(person(WHITE), -6.6, -13, 2.6),
    ...on(person(BLUE), -6.6, -13.9, 2.9),
  ],
  // The visitors' balloon.
  () => [
    ...on(nagaRailing(LENGTH), RAILING_X, MIDDLE),
    ...farBank(),
    ...onWater(skyBalloon(), -26, -17),
    ...onWater(lotusPatch(18), -14.5, -9),
    ...on(motorbike(BLUE), -5.5, -22, 0.5),
    ...on(motorbike(WHITE), -5.5, -23.3, 0.5),
    ...on(person(TEAL), -6.7, -6, 0.5),
  ],
];

const jungle = (x = JUNGLE_X) => on(treeLine(LENGTH), x, MIDDLE);

/** Temple grounds on the right. Buildings stand back to keep the road sunny. */
const grounds = [
  () => [
    ...onRight(gallery(23), 13.4, MIDDLE),
    ...on(prasat(4.6, 12), 21, -6),
    ...on(prasat(4.6, 12), 21, -24),
    ...jungle(),
    ...on(person(RED), 9.4, -13.6, -1.2),
    ...on(person(WHITE, true), 9.4, -14.6, -1.4),
    ...on(person(BLUE), 7, -20.5, 2.4),
    ...on(sugarPalm(9), 10, -1.6),
  ],
  () => [
    ...onRight(rootTemple(), 12.6, MIDDLE),
    ...jungle(24),
    ...on(shadeTree(), 18, -3, 1, 1.5),
    ...on(shadeTree(), 18.5, -27, 2, 1.7),
    ...on(person(TEAL), 8, -11, -0.3),
    ...on(person(WHITE), 8.4, -12, -0.1),
    ...on(bench(), 7.4, -22, Math.PI),
  ],
  () => [
    ...onRight(library(), 13, -14),
    ...jungle(),
    ...on(sugarPalm(10), 9.6, -3),
    ...on(sugarPalm(8.4), 11.4, -5),
    ...on(sugarPalm(9.4), 10, -25.4),
    ...on(sugarPalm(11), 21, -26),
    ...on(sugarPalm(10), 23, -4),
    ...on(person(SAFFRON), 8.2, -12, 1.6), // Monk.
    ...on(person(RED), 7, -18, -1),
    ...on(person(BLUE, true), 7, -19, -1.4),
  ],
  // Village beside the temple.
  () => [
    ...onRight(stiltHouse(), 13.4, -8),
    ...onRight(stiltHouse(0xa8c0a0), 14.4, -22),
    ...jungle(),
    ...on(sugarPalm(9.4), 11, -15),
    ...on(sugarPalm(10.4), 22, -14),
    ...on(ox(), 9.6, -13.2, 2),
    ...on(ox(), 10, -16.4, 2.6),
    ...on(obstacleModels.tukTuk[0](), 6.4, -26, 0.1),
    ...on(person(WHITE, true), 8.6, -19, -1.2),
    ...on(shadeTree(), 20, -1.5, 1, 1.3),
  ],
];

const { motorbike: motorbikes } = obstacleModels;

export default {
  atmosphere: {
    skyTop: 0x6aa9dc,
    horizon: 0xffe0a6,
    cloud: 0xffeed6,
    sun: 0xffe0a4,
    sunIntensity: 2.4,
    fillSky: 0xffeccf,
    fillGround: 0xa89468,
    fillIntensity: 1.6,
    fogNear: 46,
    fogFar: 128,
  },
  street,
  backdrop,
  left: moat,
  right: grounds,
  landmark: {
    side: 'right',
    first: 3,
    every: 16,
    facing: 0,
    create: () => [
      ...on(templeGate(), 0, MIDDLE),
      ...jungle(),
      ...on(sugarPalm(9.6), 10, -5),
      ...on(sugarPalm(8.6), 12, -7),
      ...on(sugarPalm(9.6), 10, -25),
      ...on(person(RED), 7.2, -8, -0.6),
      ...on(person(WHITE), 7.2, -9, -0.9),
    ],
  },
  obstacles: {
    fallenStones: [fallenStones],
    motorbike: motorbikes,
    rootArch: [rootArch],
    oxCart: [RED, BLUE].map((cloth) => () => oxCart(cloth)),
    stoneStack: [stoneStack],
  },
};
