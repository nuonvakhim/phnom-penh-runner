import { WORLD } from '../../config/constants.js';
import { beam, box, place } from '../../utils/geometry.js';
import {
  cityLamp,
  CYAN,
  fountain,
  glassTower,
  heightBar,
  litPalm,
  PINK,
  planter,
  suv,
  townhouses,
  trafficCones,
  triumphalArch,
  VIOLET,
  WARM,
  weddingHall,
} from '../../world/models/city.js';
import { on, onRight } from '../../world/models/layout.js';
import { motorbike, obstacleModels } from '../../world/models/obstacles.js';
import { hedge } from '../../world/models/park.js';
import { bench, cafeTable, cambodianFlag, person } from '../../world/models/props.js';
import { HORIZON, KERB, pavingJoints, road, slab } from '../../world/models/street.js';

/*
 * Koh Pich (Diamond Island) in the evening: glass towers and European-style
 * terraces on the left, where their shadows fall away from the road, and the
 * wedding hall and plazas on the right. All models are stylised placeholders.
 */
const LENGTH = WORLD.segmentLength;
const MIDDLE = -LENGTH / 2;
const PAVEMENT_END = 8.3;

const BLUE = 0x3f6fd0;
const RED = 0xe23b44;
const WHITE = 0xfaf6ec;
const TEAL = 0x2fa58c;
const SILVER = 0xc7cedb;

function street() {
  const stone = 0xcfc8cf;
  const joint = 0xaaa3b0;
  const plaza = 0xb4acb8;
  const lawn = 0x6fae62;
  return [
    ...road(),
    slab(plaza, -HORIZON, -PAVEMENT_END, 0.1, 0.1),
    slab(stone, -PAVEMENT_END, -KERB, 0.2, 0.2),
    slab(stone, KERB, PAVEMENT_END, 0.2, 0.2),
    // Thick, so it also works next to a river.
    slab(plaza, PAVEMENT_END, 28, 0.1, 2.4),
    slab(lawn, 28, HORIZON, 0.1, 2.4),
    ...pavingJoints(joint, -PAVEMENT_END),
    ...pavingJoints(joint, PAVEMENT_END),
  ];
}

/** Evening skyline with lit windows, and the bridge to the island. */
function backdrop() {
  const near = 0x8a6a96;
  const far = 0xb48399;
  const z = -124;
  const parts = [];
  const towers = [
    [-64, 9, 16], [-53, 6, 24], [-44, 8, 14], [-33, 6, 20], [-24, 7, 13],
    [15, 6, 14], [23, 5, 22], [31, 7, 15], [40, 5, 28], [48, 8, 17], [58, 6, 23], [67, 8, 13],
  ];
  towers.forEach(([x, width, height], i) => {
    parts.push(box(i % 2 ? near : far, [width, height, 2], [x, height / 2 - 2, z]));
    for (let y = 2; y < height - 4; y += 2.2) {
      for (let column = 0; column < Math.floor(width / 1.7); column += 1) {
        if ((i * 5 + column * 3 + Math.round(y)) % 4 > 1) continue;
        parts.push(box(0xffdc9c, [0.7, 0.8, 0.1], [x - width / 2 + 1.1 + column * 1.7, y, z + 1.1]));
      }
    }
  });
  for (const x of [-14, -4]) {
    parts.push(box(far, [0.7, 13, 1], [x, 4, z]));
    for (const dx of [-7, -4.5, 4.5, 7]) parts.push(beam(far, [x, 10, z], [x + dx, 0.6, z], 0.18));
  }
  parts.push(box(far, [36, 0.7, 1], [-9, 0.4, z]));
  return parts;
}

const HOUSES = {
  cream: { wall: 0xf3e2c4, roof: 0x56607e, awning: RED },
  rose: { wall: 0xeeb9ac, roof: 0x4f5876, awning: TEAL },
  blue: { wall: 0xb9cde6, roof: 0x5d5a78, awning: 0xf7c14d },
  mint: { wall: 0xc3dfcc, roof: 0x56607e, awning: BLUE },
};
const { cream, rose, blue, mint } = HOUSES;

const TOWERS = {
  azure: { width: 11, depth: 9, height: 26, frame: SILVER, glass: 0x4a6ea6, neon: CYAN },
  plum: { width: 10, depth: 9, height: 19, frame: 0xd8cbd6, glass: 0x5d5488, neon: PINK },
  jade: { width: 12, depth: 9, height: 22, frame: 0xd9d3c4, glass: 0x3f7a84, neon: WARM },
};

/** Towers and terraces on the left. */
const cityBlocks = [
  // Also stands across from the arch, so its pavement is free in the middle.
  () => [
    ...on(townhouses([cream, rose, blue, cream, mint]), -9.4, 0),
    ...on(cafeTable(RED), -6.6, -3.4),
    ...on(cafeTable(TEAL), -6.6, -6.8),
    ...on(person(WHITE), -7.8, -5, 1.1),
    ...on(cityLamp(), -5, -9.4),
    ...on(cityLamp(), -5, -21),
    ...on(motorbike(BLUE), -5.4, -24, 0.5),
    ...on(motorbike(RED), -5.4, -25.3, 0.5),
  ],
  () => [
    ...on(glassTower(TOWERS.azure), -10.6, -7.5),
    ...on(glassTower(TOWERS.plum), -10.6, -22),
    ...on(litPalm(5.6), -6.4, -3, 1),
    ...on(litPalm(6), -6.4, -14.8, 2),
    ...on(litPalm(5.6), -6.4, -27, 3),
    ...on(cityLamp(), -5, -9),
    ...on(person(PINK), -7, -20, 0.6),
    ...on(person(BLUE), -7, -20.9, 0.9),
  ],
  () => [
    ...on(glassTower(TOWERS.jade), -10.6, -8),
    ...on(townhouses([null, null, null, mint, blue]), -9.4, 0),
    ...on(planter(CYAN), -6.4, -4),
    ...on(planter(CYAN), -6.4, -11),
    ...on(suv(WHITE), -6.4, -17.4),
    ...on(person(TEAL), -7.6, -14, 0.8),
    ...on(cityLamp(), -5, -14.4),
    ...on(cafeTable(BLUE), -6.6, -23),
    ...on(cafeTable(RED), -6.6, -26.4),
  ],
  () => [
    ...on(townhouses([blue, mint, null, rose, cream]), -9.4, 0),
    ...on(litPalm(6.4, PINK), -10.6, -13.4, 1),
    ...on(litPalm(6, CYAN), -11.4, -16.8, 3),
    ...on(bench(), -8, -15),
    ...on(person(WHITE), -7, -14.4, 0.7),
    ...on(cityLamp(), -5, -6),
    ...on(cityLamp(), -5, -24),
    ...on(motorbike(0xf2f2f2), -5.4, -10, 0.5),
  ],
];

const cityLamps = [
  () => on(cityLamp(), 5, -5),
  () => on(cityLamp(), 5, -25),
];

/** Halls and plazas on the right; low enough to keep the road in the light. */
const plazas = [
  () => [
    ...onRight(weddingHall(), 14, MIDDLE),
    ...cityLamps.flatMap((create) => create()),
    ...on(litPalm(5.4, PINK), 6.6, -9, 1),
    ...on(litPalm(5.4, PINK), 6.6, -21, 2),
    // Bride, groom and a guest.
    ...on(person(WHITE), 7.6, -14.6, -1.2),
    ...on(person(0x2a2d3a), 7.6, -15.4, -1.2),
    ...on(person(PINK), 6.4, -17, -0.6),
  ],
  () => [
    ...on(fountain(CYAN), 14, MIDDLE),
    ...on(litPalm(6, VIOLET), 9.6, -4, 1),
    ...on(litPalm(6.4, VIOLET), 19, -6, 2),
    ...on(litPalm(6.4, VIOLET), 19, -24, 3),
    ...on(litPalm(6, VIOLET), 9.6, -26, 4),
    ...onRight(hedge(7, PINK), 8.7, -5.5),
    ...onRight(hedge(7, PINK), 8.7, -24.5),
    ...on(bench(), 7.4, -11, Math.PI),
    ...on(bench(), 7.4, -19, Math.PI),
    ...on(person(BLUE), 8.4, -14.4, -1.2),
    ...on(person(RED), 8.4, -15.3, -1.4),
    ...onRight(glassTower({ ...TOWERS.jade, height: 10 }), 30, -8),
    ...onRight(glassTower({ ...TOWERS.plum, height: 13 }), 30, -22),
    ...on(cityLamp(), 5, -8),
  ],
  () => [
    ...place(townhouses([mint, cream, null, blue, rose]), [12, 0.2, -LENGTH], Math.PI),
    ...on(litPalm(6, CYAN), 13, -15, 1),
    ...onRight(hedge(9, 0xffc531), 9, -6),
    ...onRight(hedge(9, 0xffc531), 9, -24),
    ...on(suv(BLUE), 6.5, -20, 0),
    ...on(suv(SILVER), 6.5, -25, 0),
    ...on(person(TEAL), 7.4, -13, -1),
    ...on(person(PINK), 7.4, -9, -1.6),
    ...cityLamps.flatMap((create) => create()),
  ],
];

const { motorbike: motorbikes } = obstacleModels;

export default {
  atmosphere: {
    skyTop: 0x2c3f8f,
    horizon: 0xf7b08c,
    cloud: 0xffb8b0,
    sun: 0xffc29a,
    sunIntensity: 1.7,
    fillSky: 0xb9b4f0,
    fillGround: 0x9a7f94,
    fillIntensity: 1.7,
    fogNear: 50,
    fogFar: 130,
  },
  street,
  backdrop,
  left: cityBlocks,
  right: plazas,
  landmark: {
    side: 'right',
    first: 3,
    every: 16,
    facing: 0,
    create: () => [
      ...on(triumphalArch(), 0, MIDDLE),
      ...onRight(hedge(9, PINK), 10.4, -6),
      ...onRight(hedge(9, PINK), 10.4, -24),
      ...on(cambodianFlag(), 7, -7),
      ...on(cambodianFlag(), 7, -23),
      ...on(litPalm(6), 12.5, -9, 1),
      ...on(litPalm(6), 12.5, -21, 2),
      ...on(planter(WARM), 6.4, -10),
      ...on(planter(WARM), 6.4, -20),
      ...on(person(BLUE), 7.4, -5, -0.8),
      ...onRight(glassTower({ ...TOWERS.azure, height: 12 }), 26, MIDDLE),
    ],
  },
  obstacles: {
    trafficCones: [trafficCones],
    motorbike: motorbikes,
    heightBar: [CYAN, PINK].map((color) => () => heightBar(color)),
    suv: [WHITE, BLUE, 0x9b2f3a].map((color) => () => suv(color)),
    planter: [WARM, VIOLET].map((light) => () => planter(light)),
  },
};
