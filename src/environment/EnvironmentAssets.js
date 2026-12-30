import { Color } from 'three';
import { OBSTACLES } from '../config/constants.js';

/** Colours are blended often, so they are converted once. */
const toAtmosphere = (values) =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => {
      const isNumber = name.startsWith('fog') || name.endsWith('Intensity');
      return [name, isNumber ? value : new Color(value)];
    }),
  );

/** Everything one environment needs in memory. Filled by EnvironmentLoader. */
export class EnvironmentAssets {
  constructor(entry) {
    /** The environment's line in EnvironmentConfig. */
    this.entry = entry;
    /** 'loading', 'ready' or 'failed'. */
    this.status = 'loading';
    /** True once every model has arrived from the worker. */
    this.isComplete = false;
    /** Models the graphics card has not seen yet. */
    this.uploads = [];

    this.street = null;
    this.backdrop = null;
    /** `recent` helps to avoid showing the same models again too soon. */
    this.sides = {
      left: { geometries: [], recent: [] },
      right: { geometries: [], recent: [] },
    };
    this.landmark = null;
    /** Colour variants of each obstacle type; may be shared between environments. */
    this.obstacles = {};
    /** Obstacle types grouped by how to pass them. */
    this.typesByAction = { jump: [], slide: [], block: [] };
  }

  setDescription({ atmosphere, landmark, obstacleTypes }) {
    this.atmosphere = toAtmosphere(atmosphere);
    this.landmark = landmark ? { ...landmark, geometry: null } : null;
    for (const type of obstacleTypes) this.typesByAction[OBSTACLES[type].action].push(type);
  }

  /** Stores a model that belongs to this environment only. */
  addOwn(slot, geometry) {
    if (slot in this.sides) this.sides[slot].geometries.push(geometry);
    else if (slot === 'landmark') this.landmark.geometry = geometry;
    else this[slot] = geometry; // Street or backdrop.
  }

  get ownGeometries() {
    const { street, backdrop, sides, landmark } = this;
    return [
      street,
      backdrop,
      landmark?.geometry,
      ...sides.left.geometries,
      ...sides.right.geometries,
    ].filter(Boolean);
  }

  get allGeometries() {
    return [...this.ownGeometries, ...Object.values(this.obstacles).flat()];
  }
}
