import { buildModels, describe } from './buildEnvironment.js';
import { environmentModules } from './environments/index.js';

/**
 * Downloads and builds one environment away from the main thread. Merging a
 * street side takes long enough to make a phone drop frames.
 */
self.onmessage = async ({ data: { id, skip } }) => {
  try {
    const { default: definition } = await environmentModules[id]();
    self.postMessage({ description: describe(definition) });

    for (const { slot, geometry } of buildModels(definition, skip)) {
      geometry.computeBoundingSphere();
      const { center, radius } = geometry.boundingSphere;
      const attributes = Object.entries(geometry.attributes).map(([name, attribute]) => ({
        name,
        array: attribute.array,
        itemSize: attribute.itemSize,
      }));
      const index = geometry.index.array;
      self.postMessage(
        { slot, attributes, index, sphere: [center.toArray(), radius] },
        [index.buffer, ...attributes.map(({ array }) => array.buffer)],
      );
    }
    self.postMessage({ isDone: true });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
