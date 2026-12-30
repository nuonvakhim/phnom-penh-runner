import { MathUtils } from 'three';

/**
 * Blends the light, fog and sky of two environments. It follows the distance
 * run, not a clock, so pausing and slow devices never disturb it.
 */
export class EnvironmentTransition {
  constructor({ scene, lighting, sky }) {
    this.scene = scene;
    this.lighting = lighting;
    this.sky = sky;
    /** The blended values, reused for every change. */
    this.current = null;
    this.shown = {};
  }

  /** `progress` runs from 0 (only `from`) to 1 (only `to`). */
  show(from, to, progress) {
    const { shown } = this;
    if (shown.from === from && shown.to === to && shown.progress === progress) return;
    this.shown = { from, to, progress };

    const atmosphere = this.#blend(from.atmosphere, to.atmosphere, progress);
    this.scene.background.copy(atmosphere.horizon);
    this.scene.fog.color.copy(atmosphere.horizon);
    this.scene.fog.near = atmosphere.fogNear;
    this.scene.fog.far = atmosphere.fogFar;
    this.lighting.setAtmosphere(atmosphere);
    this.sky.setAtmosphere(atmosphere);
    this.sky.setBackdrops(from.backdrop, to.backdrop, progress);
  }

  #blend(from, to, progress) {
    this.current ??= Object.fromEntries(
      Object.entries(from).map(([name, value]) => [name, value.isColor ? value.clone() : value]),
    );
    for (const name of Object.keys(from)) {
      if (from[name].isColor) this.current[name].lerpColors(from[name], to[name], progress);
      else this.current[name] = MathUtils.lerp(from[name], to[name], progress);
    }
    return this.current;
  }
}
