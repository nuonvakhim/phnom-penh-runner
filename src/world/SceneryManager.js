import { Mesh } from 'three';
import { sceneryModels } from './models/scenery.js';

/** Dresses road segments with a city side and a river side. */
export class SceneryManager {
  constructor(material, random) {
    this.material = material;
    this.random = random;
    this.sides = Object.values(sceneryModels).map((models) => ({
      geometries: models.map((create) => create()),
      recent: [],
    }));
  }

  /** One mesh per side; recycling a segment only swaps their geometry. */
  createMeshes() {
    return this.sides.map(({ geometries }) => {
      const mesh = new Mesh(geometries[0], this.material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false; // Never moves inside its segment.
      return mesh;
    });
  }

  /** Picks new scenery, avoiding the last two choices so repeats are not obvious. */
  dress(meshes) {
    this.sides.forEach(({ geometries, recent }, side) => {
      const options = geometries.filter((geometry) => !recent.includes(geometry));
      const choice = options[Math.floor(this.random() * options.length)];
      recent.push(choice);
      if (recent.length > 2) recent.shift();
      meshes[side].geometry = choice;
    });
  }

  get allGeometries() {
    return this.sides.flatMap(({ geometries }) => geometries);
  }

  dispose() {
    for (const geometry of this.allGeometries) geometry.dispose();
  }
}
