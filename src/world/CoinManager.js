import { InstancedMesh, Matrix4, MeshLambertMaterial } from 'three';
import { COIN, COLORS, WORLD } from '../config/constants.js';
import { cylinder, mergeParts } from '../utils/geometry.js';
import { laneX } from '../utils/lanes.js';

const MAX_VISIBLE = 160;
const SPIN_SPEED = 3.5;
const COLLECT_TIME = 0.25;

/** Draws every coin with one instanced mesh, so they all cost one draw call. */
export class CoinManager {
  constructor() {
    const { radius } = COIN;
    this.geometry = mergeParts([
      cylinder(COLORS.coin, [radius, radius, 0.1], [0, 0, 0], 18),
      cylinder(COLORS.coinCenter, [radius * 0.68, radius * 0.68, 0.14], [0, 0, 0], 18),
    ]).rotateX(Math.PI / 2);
    this.material = new MeshLambertMaterial({
      vertexColors: true,
      emissive: COLORS.coin,
      emissiveIntensity: 0.35,
    });
    this.object = new InstancedMesh(this.geometry, this.material, MAX_VISIBLE);
    this.object.name = 'Coins';
    this.object.castShadow = true;
    this.object.frustumCulled = false; // Instances spread along the whole road.
    this.object.count = 0;

    /** Coins in track order: `{ lane, at, y, isCollected, collectTime }`. */
    this.active = [];
    this.elapsed = 0;
    this.matrix = new Matrix4();
  }

  spawn(coins) {
    for (const { lane, at, y } of coins) {
      this.active.push({ lane, at, y, isCollected: false, collectTime: 0 });
    }
  }

  /** Removes the coin after a short pop animation. */
  collect(coin) {
    coin.isCollected = true;
  }

  update(distance, delta) {
    this.elapsed += delta;
    let kept = 0;
    for (const coin of this.active) {
      if (coin.isCollected) coin.collectTime += delta;
      if (coin.at < distance - WORLD.keepBehind || coin.collectTime >= COLLECT_TIME) continue;
      this.active[kept] = coin;
      kept += 1;
    }
    this.active.length = kept;
    this.#draw(distance);
  }

  /** Positions are relative to Dara, which keeps them exact on long runs. */
  #draw(distance) {
    const count = Math.min(this.active.length, MAX_VISIBLE);
    for (let i = 0; i < count; i += 1) {
      const coin = this.active[i];
      const pop = coin.collectTime / COLLECT_TIME;
      const scale = 1 - pop * pop;
      this.matrix
        .makeRotationY(this.elapsed * SPIN_SPEED + coin.at * 0.25)
        .multiplyScalar(scale)
        .setPosition(laneX(coin.lane), coin.y + pop * 1.4, distance - coin.at);
      this.matrix.elements[15] = 1; // multiplyScalar also scales this one.
      this.object.setMatrixAt(i, this.matrix);
    }
    this.object.count = count;
    this.object.instanceMatrix.needsUpdate = true;
  }

  reset() {
    this.active.length = 0;
  }

  dispose() {
    this.object.dispose();
    this.geometry.dispose();
    this.material.dispose();
  }
}
