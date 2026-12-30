import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';
import { buildModels, describe } from './buildEnvironment.js';
import { EnvironmentAssets } from './EnvironmentAssets.js';

function toGeometry({ attributes, index, sphere: [center, radius] }) {
  const geometry = new BufferGeometry();
  for (const { name, array, itemSize } of attributes) {
    geometry.setAttribute(name, new BufferAttribute(array, itemSize));
  }
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.boundingSphere = new Sphere(new Vector3(...center), radius);
  return geometry;
}

/**
 * Builds an environment in a worker. Calls `onMessage` with a description, then
 * with each model, then with `isDone`; or with `error`. Returns a cancel function.
 */
function buildInWorker(id, skip, onMessage) {
  const worker = new Worker(new URL('./environmentWorker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.isDone || data.error) worker.terminate();
    onMessage(data.slot ? { slot: data.slot, geometry: toGeometry(data) } : data);
  };
  worker.onerror = (event) => {
    event.preventDefault(); // Handled: the game goes on in the current place.
    worker.terminate();
    onMessage({ error: event.message || 'The environment could not be downloaded' });
  };
  worker.postMessage({ id, skip });
  return () => worker.terminate();
}

/**
 * Loads environments and frees them again. Obstacle models used by several
 * environments are loaded once and freed after their last user.
 */
export class EnvironmentLoader {
  constructor(build = buildInWorker) {
    this.build = build;
    /** Every environment in memory, with the function that stops its loading. */
    this.loaded = new Map();
    /** Obstacle type → `{ geometries, users }`. */
    this.shared = new Map();
  }

  /** Builds everything at once. Only for the first place, before the game appears. */
  loadNow(entry, definition) {
    const assets = new EnvironmentAssets(entry);
    this.loaded.set(assets, () => {});
    this.#begin(assets, describe(definition));
    for (const model of buildModels(definition)) this.#add(assets, model);
    assets.uploads.length = 0; // The game uploads these behind its first frame.
    assets.isComplete = true;
    assets.status = 'ready';
    return assets;
  }

  /** Starts loading in the background; watch `status` of the returned assets. */
  load(entry) {
    const assets = new EnvironmentAssets(entry);
    this.loaded.set(assets, () => {});
    const cancel = this.build(entry.id, [...this.shared.keys()], (message) => {
      if (!this.loaded.has(assets)) {
        message.geometry?.dispose(); // Arrived after it was cancelled.
      } else if (message.error) {
        console.warn(`Could not load ${entry.name}: ${message.error}`);
        assets.status = 'failed';
      } else if (message.description) this.#begin(assets, message.description);
      else if (message.isDone) assets.isComplete = true;
      else this.#add(assets, message);
    });
    if (this.loaded.has(assets)) this.loaded.set(assets, cancel);
    return assets;
  }

  /** Registers the environment as a user of its obstacle types. */
  #begin(assets, description) {
    assets.setDescription(description);
    for (const type of description.obstacleTypes) {
      const shared = this.shared.get(type) ?? { geometries: [], users: 0 };
      shared.users += 1;
      this.shared.set(type, shared);
      assets.obstacles[type] = shared.geometries;
    }
  }

  #add(assets, { slot, geometry }) {
    if (slot in assets.obstacles) assets.obstacles[slot].push(geometry);
    else assets.addOwn(slot, geometry);
    assets.uploads.push(geometry);
  }

  /** Nothing on screen may use the environment any more. */
  unload(assets) {
    this.loaded.get(assets)();
    this.loaded.delete(assets);
    for (const geometry of assets.ownGeometries) geometry.dispose();
    for (const type of Object.keys(assets.obstacles)) {
      const shared = this.shared.get(type);
      shared.users -= 1;
      if (shared.users > 0) continue;
      for (const geometry of shared.geometries) geometry.dispose();
      this.shared.delete(type);
    }
  }

  dispose() {
    for (const assets of [...this.loaded.keys()]) this.unload(assets);
  }
}
