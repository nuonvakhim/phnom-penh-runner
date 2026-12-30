import { BufferGeometry, Group, Mesh } from 'three';
import { WORLD } from '../config/constants.js';
import { ObjectPool } from '../core/ObjectPool.js';
import { laneX } from '../utils/lanes.js';

/** Shows planned obstacles using pooled meshes that share geometry and material. */
export class ObstacleManager {
  constructor(material) {
    this.object = new Group();
    this.object.name = 'Obstacles';
    /** Obstacles on the road, nearest first: `{ type, lane, at, mesh }`. */
    this.active = [];

    this.material = material;
    /** Held by unused meshes, so they never keep an unloaded environment in memory. */
    this.empty = new BufferGeometry();
    this.pool = new ObjectPool(() => this.#createObstacle());
    this.spawned = 0;
  }

  #createObstacle() {
    const mesh = new Mesh(this.empty, this.material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.object.add(mesh);
    return { type: null, lane: 0, at: 0, mesh };
  }

  /** `models` holds the colour variants of each type; they are used in turn. */
  spawnRow({ at, obstacles }, models) {
    for (const { type, lane } of obstacles) {
      const variants = models[type];
      this.spawned += 1;
      const obstacle = this.pool.acquire();
      obstacle.type = type;
      obstacle.lane = lane;
      obstacle.at = at;
      obstacle.mesh.name = type;
      obstacle.mesh.geometry = variants[this.spawned % variants.length];
      obstacle.mesh.position.set(laneX(lane), 0, -at);
      obstacle.mesh.visible = true;
      this.active.push(obstacle);
    }
  }

  /** Returns obstacles that are behind the camera to the pool. */
  update(distance) {
    this.removeBefore(distance - WORLD.keepBehind);
  }

  /** Removes every obstacle nearer than `at`, in metres from the start. */
  removeBefore(at) {
    while (this.active.length > 0 && this.active[0].at < at) {
      this.#recycle(this.active.shift());
    }
  }

  #recycle(obstacle) {
    obstacle.mesh.visible = false;
    obstacle.mesh.geometry = this.empty;
    this.pool.release(obstacle);
  }

  reset() {
    for (const obstacle of this.active) this.#recycle(obstacle);
    this.active.length = 0;
  }

  dispose() {
    this.empty.dispose();
  }
}
