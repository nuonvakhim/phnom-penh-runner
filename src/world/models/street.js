import { COLORS, LANE_COUNT, LANE_WIDTH, ROAD_WIDTH, WORLD } from '../../config/constants.js';
import { box } from '../../utils/geometry.js';

/*
 * Pieces of ground for one road segment, from z = 0 to -WORLD.segmentLength.
 * Every environment uses the same lanes and marks; only the colours can differ.
 */
const DASH_LENGTH = 2;
const DASH_SPACING = 5; // Must divide WORLD.segmentLength to repeat seamlessly.
const OVERLAP = 0.04; // Hides hairline gaps between segments.

const EDGE = ROAD_WIDTH / 2;
/** Outer side of the kerb; pavements start here. */
export const KERB = EDGE + 0.25;
/** The ground reaches this far to both sides. */
export const HORIZON = 130;

/** Full-length slab between two x positions, with its top at `top`. */
export const slab = (color, from, to, top, thickness) =>
  box(
    color,
    [to - from, thickness, WORLD.segmentLength + OVERLAP],
    [(from + to) / 2, top - thickness / 2, -WORLD.segmentLength / 2],
  );

/** Road surface, kerbs and lane marks. */
export function road({ surface = COLORS.road, kerb = COLORS.kerb, mark = COLORS.laneMark } = {}) {
  const parts = [
    slab(surface, -EDGE, EDGE, 0, 0.1),
    slab(kerb, -KERB, -EDGE, 0.22, 0.22),
    slab(kerb, EDGE, KERB, 0.22, 0.22),
  ];
  for (let divider = 1; divider < LANE_COUNT; divider += 1) {
    const x = -EDGE + divider * LANE_WIDTH;
    for (let z = DASH_SPACING / 2; z < WORLD.segmentLength; z += DASH_SPACING) {
      parts.push(box(mark, [0.14, 0.02, DASH_LENGTH], [x, 0.01, -z]));
    }
  }
  return parts;
}

/** Joints across a pavement ending at `end`; they show speed at the sides of the view. */
export function pavingJoints(color, end) {
  const parts = [];
  const width = Math.abs(end) - EDGE - 0.5;
  const x = (Math.sign(end) * (Math.abs(end) + EDGE)) / 2;
  for (let z = 1.25; z < WORLD.segmentLength; z += 2.5) {
    parts.push(box(color, [width, 0.02, 0.08], [x, 0.2, -z]));
  }
  return parts;
}
