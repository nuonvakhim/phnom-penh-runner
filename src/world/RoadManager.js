import { Group, Mesh } from 'three';
import { WORLD } from '../config/constants.js';

/**
 * Endless street: segments left behind are moved to the front, where they take
 * on the look of the environment that begins or continues there.
 */
export class RoadManager {
  constructor(material, scenery, environments) {
    this.object = new Group();
    this.object.name = 'Road';
    this.scenery = scenery;
    this.environments = environments;

    const { segmentLength, visibleAhead, keepBehind } = WORLD;
    const count = Math.ceil((visibleAhead + keepBehind) / segmentLength) + 1;
    /** In track order. `start` is where the segment begins, in metres. */
    this.segments = Array.from({ length: count }, () => {
      const group = new Group();
      const street = new Mesh(undefined, material);
      street.receiveShadow = true;
      const sides = scenery.createMeshes();
      group.add(street, ...sides);
      this.object.add(group);
      return { group, street, sides, start: 0 };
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
    const { assets, from } = this.environments.claimSegment(start);
    segment.street.geometry = assets.street;
    this.scenery.dress(segment.sides, assets, Math.round((start - from) / WORLD.segmentLength));
  }

  update(distance) {
    const { segmentLength, keepBehind } = WORLD;
    while (this.segments[0].start + segmentLength < distance - keepBehind) {
      const segment = this.segments.shift();
      this.#place(segment, this.segments.at(-1).start + segmentLength);
      this.segments.push(segment);
    }
  }
}
