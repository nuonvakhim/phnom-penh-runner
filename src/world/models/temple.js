import { beam, box, cylinder, place, sphere, tapered, wheel } from '../../utils/geometry.js';

const STONE = 0xcdb594;
const STONE_LIGHT = 0xe0ccab;
const STONE_SHADE = 0xa98f6f;
const STONE_DARK = 0x5b4a3d;
const LATERITE = 0xa9694a;
const MOSS = 0x8f9f5c;
const BARK = 0xe6e0d4;
const BARK_SHADE = 0xc3bbad;
const TRUNK = 0x75604b;
const LEAF = 0x3f8f49;
const LEAF_LIGHT = 0x6fae52;
const LEAF_DARK = 0x2f7542;
const WOOD = 0x8a5a38;
const WOOD_DARK = 0x5f3d28;
const STRAW = 0xeadfae;
const STRAW_SHADE = 0xcdbb7c;
const ROPE = 0xf0e4c4;
const LOTUS = 0xf27fae;
const YELLOW = 0xffcf3a;
const RED = 0xd8323c;
const WHITE = 0xfaf6ec;

/*
 * Models for the temples of Angkor: simplified placeholders, not accurate
 * models. Obstacles are centred on the origin and match the sizes in OBSTACLES;
 * buildings face +X. Towers, gates and nagas belong to a sacred place, so they
 * are scenery only.
 */

/** Red and white safety ribbon across the road; marks what Dara has to pass. */
const ribbon = (width, y, z, height = 0.13) => {
  const count = Math.round(width / 0.2);
  return Array.from({ length: count }, (_, i) =>
    box(i % 2 ? WHITE : RED, [width / count, height, 0.05], [(i + 0.5) * (width / count) - width / 2, y, z]),
  );
};

/** Sandstone blocks that fell from a wall; low enough to jump over. */
export const fallenStones = () => [
  box(STONE, [0.95, 0.56, 0.76], [-0.47, 0.28, 0]),
  box(STONE_LIGHT, [0.7, 0.24, 0.03], [-0.47, 0.22, 0.385]), // Carved panel.
  box(STONE_SHADE, [0.82, 0.46, 0.66], [0.54, 0.23, 0.02]),
  box(MOSS, [0.6, 0.05, 0.5], [0.56, 0.48, 0]),
  box(STONE_LIGHT, [0.72, 0.3, 0.56], [-0.14, 0.7, -0.04]),
  box(MOSS, [0.4, 0.04, 0.4], [-0.24, 0.86, -0.06]),
  ...ribbon(1.84, 0.5, 0.41),
];

/** Roots of a giant tree across the road, high enough to slide under. */
export function rootArch() {
  const parts = [];
  for (const side of [-1, 1]) {
    [0, 0.09, -0.06, 0.05].forEach((z, i) => {
      parts.push(box(i % 2 ? BARK_SHADE : BARK, [0.17, 0.62, 0.26], [side * 1.04, 0.31 + i * 0.6, z]));
    });
  }
  parts.push(
    beam(BARK, [-1.04, 2.2, 0], [-0.3, 2.34, 0.02], 0.3),
    beam(BARK, [-0.34, 2.34, 0.02], [0.4, 2.3, -0.02], 0.32),
    beam(BARK, [0.36, 2.3, -0.02], [1.04, 2.16, 0], 0.3),
    beam(BARK_SHADE, [-1, 1.95, 0.05], [0.1, 1.62, 0], 0.17),
    beam(BARK_SHADE, [0.06, 1.62, 0], [1, 1.9, -0.05], 0.17),
  );
  for (let i = 0; i < 8; i += 1) {
    const x = -0.8 + i * 0.23;
    const bottom = i % 2 ? 1.36 : 1.5;
    parts.push(tapered(BARK, [0.09, 2.2 - bottom, 0.09], [0, 0, 0], [2, 2]).translate(x, (2.2 + bottom) / 2, 0));
  }
  for (const [x, y] of [[-0.7, 2.36], [0.02, 2.4], [0.66, 2.34]]) {
    parts.push(sphere(LEAF_LIGHT, 0.17, [x, y, 0.02], [1.5, 0.6, 0.9], 6));
  }
  parts.push(...ribbon(1.9, 1.29, 0.06, 0.17));
  return parts;
}

/** Wooden ox cart piled with rice straw, seen from behind. */
export function oxCart(cloth = RED) {
  const parts = [
    box(WOOD, [1.24, 0.12, 2.3], [0, 0.78, 0.15]),
    ...[-0.6, 0.6].flatMap((x) => [
      box(WOOD_DARK, [0.08, 0.5, 2.3], [x, 1.05, 0.15]),
      ...[-0.85, 0.15, 1.15].map((z) => box(WOOD, [0.1, 0.72, 0.1], [x, 1.1, z])),
      beam(WOOD_DARK, [x * 0.7, 0.72, -0.9], [x * 0.3, 0.95, -1.42], 0.1), // Shafts.
    ]),
    box(cloth, [1.26, 0.26, 0.06], [0, 0.95, 1.32]),
    box(WHITE, [1.26, 0.06, 0.07], [0, 0.95, 1.32]),
    tapered(STRAW, [1.2, 0.95, 2.1], [0, 1.3, 0.15], [0.85, 0.9]),
    sphere(STRAW, 0.62, [0, 1.72, 0.15], [0.95, 0.62, 1.5], 9),
    ...[-0.5, 0.25, 0.9].map((z) => box(STRAW_SHADE, [1.13, 0.07, 0.08], [0, 1.72, z])),
  ];
  for (const x of [-0.79, 0.79]) {
    parts.push(
      wheel(WOOD_DARK, 0.64, 0.1, [x, 0.64, 0.2]),
      wheel(STRAW_SHADE, 0.52, 0.11, [x, 0.64, 0.2]),
      wheel(WOOD_DARK, 0.15, 0.14, [x, 0.64, 0.2]),
      ...[0, 1, 2].map((i) =>
        box(WOOD_DARK, [0.13, 1.1, 0.08], [0, 0, 0]).rotateX((i * Math.PI) / 3).translate(x, 0.64, 0.2),
      ),
    );
  }
  return parts;
}

/** Stones waiting to be put back in a temple wall, stacked on timber. */
export function stoneStack() {
  const parts = [];
  const layers = [[STONE, STONE_SHADE], [STONE_LIGHT, STONE], [STONE_SHADE, STONE_LIGHT]];
  layers.forEach((colors, layer) => {
    const y = layer * 0.72;
    const size = 1.56 - layer * 0.1;
    parts.push(...[-0.5, 0.5].map((z) => box(WOOD_DARK, [1.6 - layer * 0.1, 0.12, 0.16], [0, y + 0.06, z])));
    colors.forEach((color, i) => {
      const offset = (i - 0.5) * (size / 2 + 0.02);
      const isAcross = layer % 2 === 1;
      parts.push(
        box(
          color,
          isAcross ? [size, 0.58, size / 2 - 0.02] : [size / 2 - 0.02, 0.58, size],
          isAcross ? [0, y + 0.41, offset] : [offset, y + 0.41, 0],
        ),
      );
    });
  });
  return [
    ...parts,
    box(MOSS, [0.7, 0.05, 0.9], [-0.25, 2.15, 0.1]),
    ...ribbon(1.56, 1.04, 0.78, 0.17),
    ...ribbon(1.56, 1.76, 0.74, 0.17),
  ];
}

const SANDSTONE = { stone: STONE, light: STONE_LIGHT, shade: STONE_SHADE, dark: STONE_DARK };

/** Temple tower shaped like a lotus bud. `width` is its widest side. */
export function prasat(width, height, { stone, light, shade, dark } = SANDSTONE) {
  // Crossing blocks give the stepped corners of Khmer towers.
  const layer = (color, size, from, thickness, top = 1) =>
    [[1, 0.62], [0.62, 1], [0.84, 0.84]].map(([x, z]) =>
      tapered(color, [size * x, thickness, size * z], [0, from + thickness / 2, 0], [top, top]),
    );
  const body = height * 0.27;
  const parts = [
    ...layer(shade, width * 1.08, 0, body * 0.16),
    ...layer(stone, width * 0.95, 0, body),
    ...[0, 1, 2, 3].map((side) =>
      box(dark, [0.05, body * 0.62, width * 0.24], [width * 0.48, body * 0.47, 0]).rotateY((side * Math.PI) / 2),
    ),
  ];
  // Eight storeys that swell a little and then close in one curve.
  const storeys = 8;
  const sizeAt = (i) => width * (1 - 0.74 * (i / storeys) ** 2.1);
  let y = body;
  for (let i = 0; i < storeys; i += 1) {
    const size = sizeAt(i);
    const rise = height * (0.112 - i * 0.0088);
    parts.push(
      ...layer(light, size * 1.02, y, rise * 0.2),
      ...layer(i % 2 ? stone : shade, size * 0.97, y + rise * 0.18, rise * 0.84, sizeAt(i + 1) / size),
    );
    // Pointed stones on every storey hide the steps.
    for (let side = 0; side < 4; side += 1) {
      const quarter = (side * Math.PI) / 2;
      const stud = (reach, wide) =>
        tapered(stone, [size * 0.1, rise * 0.85, size * wide], [size * reach, y + rise * 0.6, 0], [0.3, 0.2]);
      parts.push(stud(0.47, 0.26).rotateY(quarter), stud(0.54, 0.14).rotateY(quarter + Math.PI / 4));
    }
    y += rise;
  }
  parts.push(
    cylinder(light, [width * 0.15, width * 0.13, height * 0.03], [0, y + height * 0.015, 0], 8),
    cylinder(stone, [0.01, width * 0.12, height * 0.07], [0, y + height * 0.06, 0], 8),
  );
  return parts;
}

/** Curved stone roof along Z with a row of finials, on top of height `y`. */
function vault(width, length, y) {
  const parts = [
    box(STONE_LIGHT, [width + 0.4, 0.22, length + 0.2], [0, y + 0.11, 0]),
    tapered(STONE_SHADE, [width + 0.1, 0.8, length], [0, y + 0.6, 0], [0.8, 1]),
    tapered(STONE, [width * 0.8, 0.7, length], [0, y + 1.33, 0], [0.4, 1]),
  ];
  const count = Math.round(length / 1.2);
  for (let i = 0; i < count; i += 1) {
    const z = (i + 0.5) * (length / count) - length / 2;
    parts.push(tapered(STONE_LIGHT, [0.2, 0.42, 0.3], [0, y + 1.86, z], [0.2, 0.2]));
  }
  return parts;
}

/** Long gallery with square columns and a shaded back wall, along Z. */
export function gallery(length) {
  const parts = [
    box(LATERITE, [5.4, 0.5, length + 1.2], [-1.6, 0.25, 0]),
    box(STONE_SHADE, [4.9, 0.5, length + 0.6], [-1.6, 0.75, 0]),
    box(STONE_DARK, [0.3, 2.9, length], [-2.4, 2.4, 0]),
    box(STONE_SHADE, [1.2, 2.9, length], [-3.2, 2.4, 0]),
    ...place(vault(4, length, 3.7), [-1.5, 0, 0]),
  ];
  const columns = Math.round(length / 1.8);
  for (let i = 0; i <= columns; i += 1) {
    const z = i * ((length - 0.5) / columns) - (length - 0.5) / 2;
    parts.push(box(i % 3 ? STONE : STONE_LIGHT, [0.42, 2.8, 0.42], [0.2, 2.35, z]));
  }
  // Steps in the middle.
  for (let i = 0; i < 4; i += 1) {
    parts.push(box(i % 2 ? STONE : STONE_LIGHT, [0.45, 1 - i * 0.24, 3], [1.1 + i * 0.4, 0.5 - i * 0.12, 0]));
  }
  return parts;
}

/** Small stone hall with a porch, like the libraries beside the causeway. */
export function library() {
  const parts = [
    box(LATERITE, [6.4, 0.7, 12], [-3, 0.35, 0]),
    box(STONE_SHADE, [5.6, 0.6, 11.2], [-3, 1, 0]),
    box(STONE, [4, 3, 9.4], [-3, 2.8, 0]),
    ...place(vault(4, 9.6, 4.3), [-3, 0, 0]),
    // Porch towards the road.
    box(STONE_LIGHT, [2, 0.3, 3.4], [-0.4, 4, 0]),
    tapered(STONE_SHADE, [2.2, 1.1, 3.2], [-0.4, 4.7, 0], [1, 0.1]),
    ...[-1.3, 1.3].map((z) => box(STONE_LIGHT, [0.45, 2.6, 0.45], [0.3, 2.6, z])),
    box(STONE_DARK, [0.1, 2.2, 1.3], [-0.98, 2.4, 0]),
    ...[-3.4, 3.4].map((z) => box(STONE_DARK, [0.1, 1.4, 1.4], [-0.98, 2.9, z])),
  ];
  for (const z of [-3.4, 3.4]) {
    for (const dz of [-0.4, 0, 0.4]) parts.push(cylinder(STONE_LIGHT, [0.09, 0.09, 1.4], [-0.9, 2.9, z + dz], 6));
  }
  for (let i = 0; i < 5; i += 1) {
    parts.push(box(i % 2 ? STONE : STONE_SHADE, [0.4, 1.3 - i * 0.26, 2.6], [0.6 + i * 0.36, 0.65 - i * 0.13, 0]));
  }
  return parts;
}

/** Fan of seven heads at the end of a naga railing; faces +Z. */
const nagaHood = () => [
  beam(STONE, [0, 0.7, -0.5], [0, 1.15, 0.1], 0.36),
  ...[-3, -2, -1, 0, 1, 2, 3].map((i) =>
    tapered(i % 2 ? STONE : STONE_LIGHT, [0.24, 1.15 - Math.abs(i) * 0.12, 0.2], [0, 0.5, 0], [0.7, 0.5])
      .rotateZ(-i * 0.24)
      .translate(i * 0.09, 1.05, 0.14),
  ),
];

/** Naga railing on stone feet along Z; its hood is at the +Z or -Z end, or absent. */
export function nagaRailing(length, hood = 0) {
  const parts = [
    box(STONE, [0.34, 0.3, length], [0, 0.7, 0]),
    box(STONE_LIGHT, [0.2, 0.08, length], [0, 0.88, 0]),
  ];
  const count = Math.max(1, Math.round(length / 2));
  for (let i = 0; i < count; i += 1) {
    const z = (i + 0.5) * (length / count) - length / 2;
    parts.push(box(STONE_SHADE, [0.44, 0.56, 0.5], [0, 0.28, z]));
  }
  if (hood) parts.push(...place(nagaHood(), [0, 0, hood * (length / 2)], hood > 0 ? 0 : Math.PI));
  return parts;
}

/**
 * Temple gate across the whole road. The opening is 9.4 m wide and closes in
 * steps above 6 m, like Khmer arches, so the camera passes under it. A tower
 * stands over the road and one over each pier; walls run on to both sides.
 */
export function templeGate() {
  const parts = [];
  for (const side of [-1, 1]) {
    parts.push(
      box(LATERITE, [3.8, 1.6, 6], [side * 6.6, -0.1, 0]),
      box(STONE_SHADE, [3.6, 0.5, 5.6], [side * 6.5, 0.9, 0]),
      box(STONE, [3.4, 7.6, 4.8], [side * 6.4, 4.8, 0]),
      ...[-1, 1].flatMap((face) => [
        box(STONE_LIGHT, [1.7, 4.4, 0.16], [side * 6.4, 3.6, face * 2.44]),
        box(STONE_DARK, [1.05, 3.5, 0.2], [side * 6.4, 3.1, face * 2.48]),
        tapered(STONE_LIGHT, [2.4, 1.3, 0.24], [side * 6.4, 6.4, face * 2.46], [0.1, 1]),
      ]),
      // Each course reaches further over the road.
      box(STONE_SHADE, [1.3, 0.9, 4.7], [side * 4.25, 6.75, 0]),
      box(STONE, [2.3, 0.9, 4.7], [side * 3.75, 7.6, 0]),
      box(STONE_SHADE, [3.6, 0.8, 4.7], [side * 3.1, 8.4, 0]),
      ...place(prasat(3.6, 7.5), [side * 6.5, 8.9, 0]),
      // Walls.
      box(LATERITE, [7.6, 1.6, 4], [side * 12, -0.1, 0]),
      box(STONE_SHADE, [7.4, 3.4, 2.6], [side * 12, 2.2, 0]),
      ...[-2, 0, 2].map((dx) => box(STONE_DARK, [0.8, 1.5, 2.7], [side * 12 + dx, 2.2, 0])),
      ...place(vault(3, 7.4, 3.8), [side * 12, 0, 0], Math.PI / 2),
    );
  }
  return [
    ...parts,
    box(STONE_LIGHT, [16.8, 0.4, 5.2], [0, 8.95, 0]),
    ...place(prasat(5, 10.5), [0, 9.1, 0]),
  ];
}

/** Ruined wall held by the roots of a giant tree. */
export function rootTemple() {
  const parts = [
    box(LATERITE, [5, 0.5, 20], [-2.2, 0.25, 0]),
    box(STONE_SHADE, [2.6, 3.6, 7], [-2.4, 2.2, -5.5]),
    box(STONE_SHADE, [2.6, 4.4, 6], [-2.4, 2.6, 2]),
    box(STONE, [2.6, 2.4, 4], [-2.4, 1.6, 7.4]),
    box(STONE_LIGHT, [3, 0.35, 7.2], [-2.4, 4.1, -5.5]),
    box(MOSS, [2.4, 0.14, 5], [-2.3, 4.32, -6]),
    box(MOSS, [2.2, 0.12, 2.6], [-2.4, 2.84, 7.6]),
    // Doorway.
    box(STONE_LIGHT, [0.5, 3.2, 2.4], [-1, 1.9, -6]),
    box(STONE_DARK, [0.54, 2.5, 1.3], [-0.98, 1.6, -6]),
    tapered(STONE_LIGHT, [0.5, 1, 2.8], [-1, 4, -6], [1, 0.1]),
    // The tree grows on top of the wall.
    cylinder(BARK, [0.75, 1.15, 7.5], [-2.4, 8, 2], 9),
    beam(BARK, [-2.4, 10.5, 2], [-0.6, 14, 4.2], 0.55),
    beam(BARK_SHADE, [-2.4, 10.5, 2], [-3.8, 14, -0.6], 0.55),
    sphere(LEAF, 3.6, [-2.4, 14.6, 2], [1.1, 0.62, 1.2], 11),
    sphere(LEAF_LIGHT, 2.4, [-0.6, 15.4, 4.6], [1.1, 0.65, 1.1], 10),
    sphere(LEAF_DARK, 2.6, [-3.6, 14, -1.4], [1.1, 0.65, 1.1], 10),
  ];
  // Roots pour over the front of the wall and spread on the ground.
  [-2.6, -1.7, -0.9, -0.1, 0.8, 1.7, 2.7].forEach((spread, i) => {
    const color = i % 2 ? BARK_SHADE : BARK;
    const z = 2 + spread;
    const thickness = 0.5 - Math.abs(spread) * 0.07;
    parts.push(
      beam(color, [-2.1, 6.4, 2 + spread * 0.2], [-0.85, 4.5, 2 + spread * 0.6], thickness),
      beam(color, [-0.88, 4.6, 2 + spread * 0.6], [-0.75, 1.4, z], thickness),
      beam(color, [-0.78, 1.5, z], [0.7 + (i % 3) * 0.4, 0.1, z + spread * 0.35], thickness * 0.85),
    );
  });
  for (const [x, z, size, turn] of [[1.2, -2.6, 0.9, 0.4], [0.9, 7.2, 0.8, 1.1], [1.6, 8.6, 0.6, 0.2], [1.4, -8.8, 0.7, 0.8]]) {
    parts.push(...place([box(STONE, [size, size * 0.6, size * 1.2], [0, size * 0.3, 0])], [x, 0, z], turn));
  }
  return parts;
}

/** Tall sugar palm with a round crown, the tree of the Cambodian countryside. */
export function sugarPalm(height = 9) {
  const parts = [
    cylinder(TRUNK, [0.17, 0.3, height], [0, height / 2, 0], 7),
    sphere(LEAF_DARK, 1.05, [0, height + 0.3, 0], [1, 1, 1], 8),
    cylinder(0xa58a55, [0.6, 0.25, 0.7], [0, height - 0.8, 0], 7), // Dry leaves.
  ];
  // Stiff fan leaves in every direction: [angle above the horizon, leaves].
  [[-0.75, 7], [-0.15, 9], [0.45, 8], [1.05, 5]].forEach(([tilt, count], ring) => {
    for (let i = 0; i < count; i += 1) {
      const fan = box(ring % 2 ? LEAF_LIGHT : LEAF, [1.15, 0.06, 0.3], [1.2, 0, 0]);
      const { position } = fan.attributes;
      for (let v = 0; v < position.count; v += 1) {
        if (position.getX(v) > 1.5) position.setZ(v, position.getZ(v) * 3.4); // Wide outer end.
      }
      parts.push(
        fan
          .rotateZ(tilt)
          .rotateY((i / count) * Math.PI * 2 + ring * 0.4)
          .translate(0, height + 0.3, 0),
      );
    }
  });
  return parts;
}

/** Lotus leaves and flowers on the water, around the origin. */
export function lotusPatch(count = 12) {
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const angle = i * 2.4; // Golden angle: even, but never in rows.
    const distance = 0.9 * Math.sqrt(i);
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance * 1.5;
    parts.push(cylinder(i % 3 ? LEAF_LIGHT : LEAF, [0.5, 0.42, 0.06], [x, 0.04, z], 8));
    if (i % 3 === 0) {
      parts.push(
        cylinder(LEAF, [0.03, 0.03, 0.4], [x + 0.2, 0.22, z], 4),
        sphere(LOTUS, 0.19, [x + 0.2, 0.48, z], [0.9, 1.25, 0.9], 6),
      );
    }
  }
  return parts;
}

/** Yellow balloon on a cable that lifts visitors above the trees. */
export const skyBalloon = () => [
  cylinder(LEAF_LIGHT, [4, 4.6, 0.8], [0, 0.1, 0], 12),
  beam(WOOD_DARK, [0, 0.4, 0], [0, 11, 0], 0.1),
  cylinder(WOOD, [1.3, 1.1, 0.9], [0, 11.3, 0], 10),
  ...[0, 1, 2, 3].map((i) =>
    beam(ROPE, [Math.cos(i * 1.57), 11.7, Math.sin(i * 1.57)], [Math.cos(i * 1.57) * 2.4, 14.6, Math.sin(i * 1.57) * 2.4], 0.07),
  ),
  sphere(YELLOW, 4.4, [0, 17.6, 0], [1, 1.04, 1], 18),
  cylinder(RED, [4.38, 4.38, 0.9], [0, 17.6, 0], 18),
];

/** Wooden country house on stilts; stairs lead down to the road side. */
export function stiltHouse(wall = 0xb98755) {
  const parts = [
    box(WOOD_DARK, [5.4, 0.2, 7.4], [-3, 2.4, 0]),
    box(wall, [4.2, 2.4, 6.8], [-3.4, 3.7, 0]),
    tapered(0xb5533c, [6.6, 2.2, 8.4], [-3, 5.9, 0], [0.08, 0.8]),
    box(WOOD_DARK, [0.08, 1.8, 1], [-1.28, 3.4, -1.6]),
    ...[0.4, 2.2].map((z) => box(0x3f6f8a, [0.08, 1.1, 1], [-1.28, 3.8, z])),
    ...[-3.4, -1.1, 1.2, 3.4].map((z) => box(WOOD, [0.1, 0.8, 0.1], [-0.4, 2.9, z])),
    box(WOOD, [0.1, 0.1, 5], [-0.4, 3.3, 1]),
  ];
  for (const x of [-5.2, -2.8, -0.5]) {
    for (const z of [-3.2, 0, 3.2]) parts.push(box(WOOD, [0.24, 2.4, 0.24], [x, 1.2, z]));
  }
  for (let i = 0; i < 6; i += 1) parts.push(box(WOOD, [0.4, 0.1, 1.1], [1.6 - i * 0.36, 0.2 + i * 0.42, -2.6]));
  return parts;
}

/** White ox, standing and facing +X. */
export const ox = () => [
  box(0xe9e0d0, [1.5, 0.72, 0.62], [0, 1.05, 0]),
  sphere(0xe9e0d0, 0.3, [0.5, 1.45, 0], [1, 0.8, 0.8], 7), // Hump.
  box(0xe9e0d0, [0.5, 0.4, 0.36], [1, 1.3, 0]),
  box(0xc9b9a5, [0.2, 0.26, 0.3], [1.3, 1.22, 0]),
  ...[-0.5, 0.55].flatMap((x) => [-0.2, 0.2].map((z) => box(0xd6cab6, [0.17, 0.75, 0.17], [x, 0.37, z]))),
  ...[-1, 1].flatMap((side) => [
    beam(WOOD_DARK, [1, 1.48, side * 0.14], [1.02, 1.85, side * 0.26], 0.07),
    box(0xd6cab6, [0.1, 0.12, 0.22], [0.88, 1.36, side * 0.28]),
  ]),
  beam(0xc9b9a5, [-0.75, 1.3, 0], [-0.86, 0.6, 0], 0.07),
];
