import { COIN, OBSTACLES, PLAYER_BODY } from '../config/constants.js';
import { laneX } from '../utils/lanes.js';

const LONGEST_OBSTACLE = Math.max(...Object.values(OBSTACLES).map(({ length }) => length));

const bodyTop = (movement) =>
  movement.y + (movement.isSliding ? PLAYER_BODY.slidingHeight : PLAYER_BODY.standingHeight);

/**
 * Box checks between Dara and the course. Everything is axis-aligned and only
 * the nearest few objects matter, so a physics engine is not needed.
 * Both lists must be in track order, which allows stopping early.
 */
export const CollisionSystem = {
  /** Returns the obstacle Dara is touching, or null. */
  findObstacleHit(movement, obstacles) {
    const { halfWidth, halfLength } = PLAYER_BODY;
    const top = bodyTop(movement);

    for (const obstacle of obstacles) {
      const ahead = obstacle.at - movement.distance;
      if (ahead > LONGEST_OBSTACLE / 2 + halfLength) break;

      const size = OBSTACLES[obstacle.type];
      if (
        Math.abs(ahead) < size.length / 2 + halfLength &&
        Math.abs(laneX(obstacle.lane) - movement.x) < size.width / 2 + halfWidth &&
        movement.y < size.top &&
        top > size.bottom
      ) {
        return obstacle;
      }
    }
    return null;
  },

  /** Calls `onTouch(coin)` for each uncollected coin Dara is touching. */
  forEachCoinTouched(movement, coins, onTouch) {
    const reachZ = PLAYER_BODY.halfLength + COIN.reach;
    const reachX = PLAYER_BODY.halfWidth + COIN.reach;
    const top = bodyTop(movement);

    for (const coin of coins) {
      const ahead = coin.at - movement.distance;
      if (ahead > reachZ) break;
      if (
        !coin.isCollected &&
        ahead > -reachZ &&
        Math.abs(laneX(coin.lane) - movement.x) < reachX &&
        coin.y + COIN.reach > movement.y &&
        coin.y - COIN.reach < top
      ) {
        onTouch(coin);
      }
    }
  },
};
