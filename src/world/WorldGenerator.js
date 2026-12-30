import { Group, Mesh } from 'three';
import { WORLD } from '../config/constants.js';
import { CoinManager } from './CoinManager.js';
import { CoursePlanner } from './CoursePlanner.js';
import { ObstacleManager } from './ObstacleManager.js';
import { RoadManager } from './RoadManager.js';
import { SceneryManager } from './SceneryManager.js';

/**
 * Builds the world ahead of Dara and recycles it behind.
 *
 * Everything in `track` sits at z = -(metres from the start) and only that
 * group moves, so Dara stays near the origin, where rendering is precise.
 */
export class WorldGenerator {
  constructor(environments, material, random = Math.random) {
    this.object = new Group();
    this.object.name = 'World';
    this.track = new Group();
    this.track.name = 'Track';

    this.environments = environments;
    this.material = material;
    this.planner = new CoursePlanner(random, (at) => environments.zoneAt(at).assets.typesByAction);
    this.road = new RoadManager(material, new SceneryManager(material, random), environments);
    this.obstacles = new ObstacleManager(material);
    this.coins = new CoinManager();
    this.track.add(this.road.object, this.obstacles.object);
    this.object.add(this.track, this.coins.object, environments.object);
  }

  update(distance, delta) {
    // The order matters: the street decides where a new environment begins, and
    // only then may obstacles be planned there.
    this.environments.update(distance);
    this.track.position.z = distance;
    this.road.update(distance);
    this.obstacles.update(distance);
    while (this.planner.nextRowAt < distance + WORLD.visibleAhead) {
      const row = this.planner.planRow();
      this.obstacles.spawnRow(row, this.environments.zoneAt(row.at).assets.obstacles);
      this.coins.spawn(row.coins);
    }
    this.coins.update(distance, delta);
  }

  /**
   * Everything that may appear in the first environment. Drawing it once sends
   * all models to the graphics card before the run, not during it.
   */
  createWarmUpObject() {
    const group = new Group();
    for (const geometry of this.environments.home.allGeometries) {
      const mesh = new Mesh(geometry, this.material);
      mesh.frustumCulled = false;
      group.add(mesh);
    }
    return group;
  }

  /** Back to the starting line with a new random course. */
  reset() {
    this.environments.reset();
    this.planner.reset();
    this.road.reset();
    this.obstacles.reset();
    this.coins.reset();
    this.update(0, 0);
  }

  dispose() {
    this.obstacles.dispose();
    this.coins.dispose();
  }
}
