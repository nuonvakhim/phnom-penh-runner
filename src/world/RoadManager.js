import { Group, Mesh } from 'three';
import { COLORS, LANE_COUNT, LANE_WIDTH, ROAD_WIDTH, WORLD } from '../config/constants.js';
import { box, mergeParts } from '../utils/geometry.js';

const DASH_LENGTH = 2;
const DASH_SPACING = 5; // Must divide WORLD.segmentLength to repeat seamlessly.
const OVERLAP = 0.04; // Hides hairline gaps between segments.

const EDGE = ROAD_WIDTH / 2;
const KERB = EDGE + 0.25;
const PAVEMENT_END = 8.3; // City side; buildings start here.
const QUAY_END = 10.8; // River side; the water starts here.
const FAR_BANK = 80;
const HORIZON = 130;

/** One stretch of street as a single geometry, running from z = 0 towards -Z. */
function createSegmentGeometry() {
  const length = WORLD.segmentLength + OVERLAP;
  const centerZ = -WORLD.segmentLength / 2;
  /** Full-length slab between two x positions, with its top at `top`. */
  const slab = (color, from, to, top, thickness) =>
    box(color, [to - from, thickness, length], [(from + to) / 2, top - thickness / 2, centerZ]);

  const parts = [
    slab(COLORS.ground, -HORIZON, -PAVEMENT_END, 0.1, 0.1),
    slab(COLORS.sidewalk, -PAVEMENT_END, -KERB, 0.2, 0.2),
    slab(COLORS.road, -EDGE, EDGE, 0, 0.1),
    slab(COLORS.quay, KERB, QUAY_END, 0.2, 2.2),
    slab(COLORS.water, QUAY_END, FAR_BANK, -1.6, 0.1),
    slab(COLORS.farBank, FAR_BANK, HORIZON, -0.8, 1),
    slab(COLORS.kerb, -KERB, -EDGE, 0.22, 0.22),
    slab(COLORS.kerb, EDGE, KERB, 0.22, 0.22),
  ];
  for (let divider = 1; divider < LANE_COUNT; divider += 1) {
    const x = -EDGE + divider * LANE_WIDTH;
    for (let z = DASH_SPACING / 2; z < WORLD.segmentLength; z += DASH_SPACING) {
      parts.push(box(COLORS.laneMark, [0.14, 0.02, DASH_LENGTH], [x, 0.01, -z]));
    }
  }
  // Paving joints show speed at the sides of the view.
  for (let z = 1.25; z < WORLD.segmentLength; z += 2.5) {
    const left = (PAVEMENT_END + EDGE) / 2;
    const right = (QUAY_END + EDGE) / 2;
    parts.push(
      box(COLORS.sidewalkJoint, [PAVEMENT_END - EDGE - 0.5, 0.02, 0.08], [-left, 0.2, -z]),
      box(COLORS.quayJoint, [QUAY_END - EDGE - 0.5, 0.02, 0.08], [right, 0.2, -z]),
    );
  }
  // Light catching the water, and bushes along the far bank.
  for (let i = 0; i < 14; i += 1) {
    const x = 14 + ((i * 17) % 60);
    parts.push(box(COLORS.waterLight, [2 + (i % 3), 0.02, 0.18], [x, -1.6, -1 - i * 2.1]));
  }
  for (let i = 0; i < 6; i += 1) {
    parts.push(box(COLORS.farTrees, [5, 2 + (i % 3), 4.2], [FAR_BANK + 4, 0.2 + (i % 3) / 2, -2.5 - i * 5]));
  }
  return mergeParts(parts);
}

/** Endless street: segments left behind are moved to the front. */
export class RoadManager {
  constructor(material, scenery) {
    this.object = new Group();
    this.object.name = 'Road';
    this.geometry = createSegmentGeometry();
    this.scenery = scenery;

    const { segmentLength, visibleAhead, keepBehind } = WORLD;
    const count = Math.ceil((visibleAhead + keepBehind) / segmentLength) + 1;
    /** In track order. `start` is where the segment begins, in metres. */
    this.segments = Array.from({ length: count }, () => {
      const group = new Group();
      const street = new Mesh(this.geometry, material);
      street.receiveShadow = true;
      const sides = scenery.createMeshes();
      group.add(street, ...sides);
      this.object.add(group);
      return { group, sides, start: 0 };
    });
    this.reset();
  }

  /** Lays the segments out from just behind the starting line. */
  reset() {
    this.segments.forEach((segment, index) => {
      this.#place(segment, (index - 1) * WORLD.segmentLength);
    });
  }

  #place(segment, start) {
    segment.start = start;
    segment.group.position.z = -start;
    this.scenery.dress(segment.sides);
  }

  update(distance) {
    const { segmentLength, keepBehind } = WORLD;
    while (this.segments[0].start + segmentLength < distance - keepBehind) {
      const segment = this.segments.shift();
      this.#place(segment, this.segments.at(-1).start + segmentLength);
      this.segments.push(segment);
    }
  }

  dispose() {
    this.geometry.dispose();
  }
}
