import { place } from '../../utils/geometry.js';
import { shophouse } from './buildings.js';

/** Height of every pavement. */
export const PAVEMENT_Y = 0.2;
/** Front walls of the buildings on the left. */
export const BUILDING_X = -8.3;

/** Places a model on the pavement. */
export const on = (parts, x, z, turn = 0, scale = 1) => place(parts, [x, PAVEMENT_Y, z], turn, scale);

/** Places a model on the right-hand side, facing the road. */
export const onRight = (parts, x, z) => on(parts, x, z, Math.PI);

/** Five shophouses side by side; `null` leaves a gap. */
export const terrace = (houses) =>
  houses.flatMap((house, i) => (house ? on(shophouse(house), BUILDING_X, -3 - i * 6) : []));
