import { Mesh } from 'three';

const SIDES = ['left', 'right'];

/** Dresses both sides of a road segment with models of its environment. */
export class SceneryManager {
  constructor(material, random) {
    this.material = material;
    this.random = random;
  }

  /** One mesh per side; recycling a segment only swaps their geometry. */
  createMeshes() {
    return SIDES.map(() => {
      const mesh = new Mesh(undefined, this.material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false; // Never moves inside its segment.
      return mesh;
    });
  }

  /** `index` counts segments from the start of the environment. */
  dress(meshes, { sides, landmark }, index) {
    SIDES.forEach((side, i) => {
      meshes[i].geometry = landmark
        ? this.#pickAround(landmark, side, sides[side], index)
        : this.#pick(sides[side]);
    });
  }

  /**
   * Shows the landmark at its fixed places. `approach` is the model that must
   * stand before it, so nothing hides it; it is not shown twice in a row.
   * `facing` is the model across the road, for a landmark that needs room there.
   */
  #pickAround({ geometry, side: landmarkSide, first, every, approach, facing }, name, side, index) {
    const isLandmarkAt = (i) => i >= first && (i - first) % every === 0;
    if (name !== landmarkSide) {
      return (isLandmarkAt(index) && side.geometries[facing]) || this.#pick(side);
    }
    const leadIn = side.geometries[approach];
    if (isLandmarkAt(index)) return geometry;
    if (leadIn && isLandmarkAt(index + 1)) return leadIn;
    return this.#pick(side, isLandmarkAt(index + 2) ? leadIn : null);
  }

  /** Avoids the last two choices, so repeats are not obvious. */
  #pick({ geometries, recent }, excluded = null) {
    const allowed = geometries.filter((geometry) => geometry !== excluded);
    const fresh = allowed.filter((geometry) => !recent.includes(geometry));
    const options = fresh.length > 0 ? fresh : allowed;
    const choice = options[Math.floor(this.random() * options.length)];
    recent.push(choice);
    if (recent.length > 2) recent.shift();
    return choice;
  }
}
