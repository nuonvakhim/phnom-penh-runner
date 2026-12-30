import { Group, Mesh } from 'three';
import { OBSTACLES, WORLD } from '../config/constants.js';
import { ObjectPool } from '../core/ObjectPool.js';
import { laneX } from '../utils/lanes.js';
import { buildModel, obstacleModels } from './models/obstacles.js';

/** Shows planned obstacles using pooled meshes that share geometry and material. */
export class ObstacleManager {
  constructor(material) {
    this.object = new Group();
    this.object.name = 'Obstacles';
    /** Obstacles on the road, nearest first: `{ type, lane, at, mesh }`. */
    this.active = [];

    this.material = material;
    /** Colour variants of each type. */
    this.created = 0;
    this.geometries = {};
    this.pools = {};
    for (const type of Object.keys(OBSTACLES)) {
      this.geometries[type] = obstacleModels[type].map(buildModel);
      this.pools[type] = new ObjectPool(() => this.#createObstacle(type));
    }
  }

  /** Each pooled obstacle keeps its variant; variants are handed out in turn. */
  #createObstacle(type) {
    const variants = this.geometries[type];
    this.created += 1;
    const mesh = new Mesh(variants[this.created % variants.length], this.material);
    mesh.name = type;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.object.add(mesh);
    return { type, lane: 0, at: 0, mesh };
  }

  spawnRow({ at, obstacles }) {
    for (const { type, lane } of obstacles) {
      const obstacle = this.pools[type].acquire();
      obstacle.lane = lane;
      obstacle.at = at;
      obstacle.mesh.position.set(laneX(lane), 0, -at);
      obstacle.mesh.visible = true;
      this.active.push(obstacle);
    }
  }

  /** Returns obstacles that are behind the camera to their pools. */
  update(distance) {
    while (this.active.length > 0 && this.active[0].at < distance - WORLD.keepBehind) {
      this.#recycle(this.active.shift());
    }
  }

  #recycle(obstacle) {
    obstacle.mesh.visible = false;
    this.pools[obstacle.type].release(obstacle);
  }

  reset() {
    for (const obstacle of this.active) this.#recycle(obstacle);
    this.active.length = 0;
  }

  get allGeometries() {
    return Object.values(this.geometries).flat();
  }

  dispose() {
    for (const geometry of this.allGeometries) geometry.dispose();
  }
}
