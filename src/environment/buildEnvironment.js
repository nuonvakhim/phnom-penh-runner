import { mergeParts } from '../utils/geometry.js';

/**
 * Builds the models of an environment one by one, each as `{ slot, geometry }`.
 * `skip` lists obstacle types that are already loaded. Needs no browser, so it
 * runs in a worker, on the main thread and in tests.
 */
export function* buildModels({ street, backdrop, left, right, landmark, obstacles }, skip = []) {
  const build = (slot, create) => ({ slot, geometry: mergeParts(create()) });

  yield build('street', street);
  yield build('backdrop', backdrop);
  for (const create of left) yield build('left', create);
  for (const create of right) yield build('right', create);
  if (landmark) yield build('landmark', landmark.create);
  for (const [type, variants] of Object.entries(obstacles)) {
    if (skip.includes(type)) continue;
    for (const create of variants) yield build(type, create);
  }
}

/** The part of an environment that is plain data and can be sent from a worker. */
export const describe = ({ atmosphere, landmark, obstacles }) => ({
  atmosphere,
  landmark: landmark && {
    side: landmark.side,
    first: landmark.first,
    every: landmark.every,
    approach: landmark.approach,
    facing: landmark.facing,
  },
  obstacleTypes: Object.keys(obstacles),
});
