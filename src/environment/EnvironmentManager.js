import { BufferGeometry, MathUtils, Mesh } from 'three';
import { WORLD } from '../config/constants.js';
import { ENVIRONMENTS, ENVIRONMENT_TIMING } from './EnvironmentConfig.js';
import { EnvironmentLoader } from './EnvironmentLoader.js';
import Riverside from './environments/Riverside.js';

/** Far below the street: drawn, so the graphics card receives it, but never seen. */
const OUT_OF_SIGHT = -1000;

/**
 * Decides where each environment begins, and keeps only the needed ones loaded.
 *
 * The street is a list of zones. A new zone is added when the first street
 * segment past an environment's start is laid out, far ahead in the fog, so Dara
 * simply runs into it. If the environment is not ready by then, the current
 * one goes on and the next segment tries again.
 */
export class EnvironmentManager {
  /**
   * @param transition blends light and sky, see EnvironmentTransition
   * @param onEnter called with an environment's config when Dara reaches it
   * @param onLoad, onUnload called when its music should be prepared or freed
   */
  constructor(
    { material, transition, onEnter = () => {}, onLoad = () => {}, onUnload = () => {} },
    { environments = ENVIRONMENTS, timing = ENVIRONMENT_TIMING, loader = new EnvironmentLoader() } = {},
  ) {
    this.environments = environments.filter(({ isBuilt }) => isBuilt);
    this.timing = timing;
    this.loader = loader;
    this.transition = transition;
    this.onEnter = onEnter;
    this.onLoad = onLoad;
    this.onUnload = onUnload;

    // Every run starts in the first environment, so it always stays loaded.
    const [first] = this.environments;
    this.home = loader.loadNow(first, Riverside);
    onLoad(first);

    this.empty = new BufferGeometry();
    /** Shows each new model for one frame, which uploads it before it is needed. */
    this.object = new Mesh(this.empty, material);
    this.object.name = 'Environment upload';
    this.object.position.y = OUT_OF_SIGHT;
    this.object.frustumCulled = false;
    this.object.visible = false;

    this.reset();
  }

  /** Back to the first environment. Others are freed by the next update(). */
  reset() {
    /** In track order: `{ assets, from }`. */
    this.zones = [{ assets: this.home, from: 0 }];
    /** Assets of the next environment while it loads or waits for its start. */
    this.upcoming = null;
    this.attempts = 0;
    this.retryAt = 0;
    this.entered = null;
  }

  /** The zone Dara is in. */
  get active() {
    return this.entered;
  }

  /** The zone at a track position; the last one also covers everything beyond. */
  zoneAt(at) {
    return this.zones.findLast(({ from }) => from <= at) ?? this.zones[0];
  }

  /**
   * Returns the zone for a new street segment. Call it for each segment in
   * track order; this is the moment when a new environment can begin.
   */
  claimSegment(start) {
    const { upcoming } = this;
    // A segment belongs to the environment that covers most of it.
    const middle = start + WORLD.segmentLength / 2;
    if (upcoming?.status === 'ready' && middle >= upcoming.entry.from) {
      const isOnTime = middle - WORLD.segmentLength < upcoming.entry.from;
      this.zones.push({ assets: upcoming, from: isOnTime ? upcoming.entry.from : start });
      this.upcoming = null;
    }
    return this.zones.at(-1);
  }

  update(distance) {
    while (this.zones.length > 1 && distance > this.zones[1].from + this.timing.unloadBehind) {
      this.zones.shift();
    }
    this.#prepareNext(distance);
    this.#uploadNext();
    this.#enter(distance);
    this.#blend(distance);
    this.#unloadUnused();
  }

  #prepareNext(distance) {
    const { loadAhead, retryAfter, maxAttempts } = this.timing;
    const due = this.environments.findLast(({ from }) => from - loadAhead <= distance);
    if (!due || due.from <= this.zones.at(-1).assets.entry.from) return;

    if (this.upcoming?.entry !== due) this.attempts = 0; // Dara outran a slow download.
    else if (this.upcoming.status !== 'failed') return;
    else if (this.attempts >= maxAttempts || distance < this.retryAt) return;

    this.attempts += 1;
    this.retryAt = distance + retryAfter;
    if (this.upcoming) this.#unload(this.upcoming);
    this.upcoming = this.loader.load(due);
    this.onLoad(due);
  }

  /** One model per frame, so no frame has much extra to do. */
  #uploadNext() {
    const { upcoming } = this;
    const geometry = upcoming?.uploads.shift();
    this.object.geometry = geometry ?? this.empty;
    this.object.visible = Boolean(geometry);
    if (!geometry && upcoming?.isComplete && upcoming.status === 'loading') upcoming.status = 'ready';
  }

  #enter(distance) {
    const zone = this.zoneAt(distance);
    if (zone === this.entered) return;
    this.entered = zone;
    this.onEnter(zone.assets.entry, { isStart: zone.from === 0 });
  }

  #blend(distance) {
    const { blendBefore, blendAfter } = this.timing;
    const next = Math.max(0, this.zones.findLastIndex(({ from }) => from - blendBefore <= distance));
    const { assets, from } = this.zones[next];
    const previous = this.zones[next - 1]?.assets ?? assets;
    const progress =
      previous === assets
        ? 1
        : MathUtils.smoothstep(distance, from - blendBefore, from + blendAfter);
    this.transition.show(previous, assets, progress);
  }

  #unloadUnused() {
    for (const assets of [...this.loader.loaded.keys()]) {
      const isUsed =
        assets === this.home ||
        assets === this.upcoming ||
        this.zones.some((zone) => zone.assets === assets);
      if (!isUsed) this.#unload(assets);
    }
  }

  #unload(assets) {
    this.loader.unload(assets);
    this.onUnload(assets.entry);
  }

  dispose() {
    this.loader.dispose();
    this.empty.dispose();
  }
}
