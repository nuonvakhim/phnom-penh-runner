import { COIN, COURSE, LANE_COUNT, MOVEMENT, OBSTACLES } from '../config/constants.js';
import { difficultyAt, speedAt } from '../core/difficulty.js';

const ALL_TYPES = { jump: [], slide: [], block: [] };
for (const [type, { action }] of Object.entries(OBSTACLES)) ALL_TYPES[action].push(type);

/**
 * Decides which obstacles and coins come next. Rules only, no Three.js.
 *
 * Fairness rules:
 *  - Every row has at least one lane that can be run, jumped or slid through.
 *  - Rows are spaced by time, not metres, so there is always time to land and
 *    reach any lane, however fast the game becomes.
 *  - No lane stays empty for long, so standing still is never a winning plan.
 *  - Coins always mark a safe way through their row.
 */
export class CoursePlanner {
  /** `typesAt(at)` returns the obstacle types of that place, grouped by action. */
  constructor(random = Math.random, typesAt = () => ALL_TYPES) {
    this.random = random;
    this.typesAt = typesAt;
    this.reset();
  }

  reset() {
    /** Track position of the next row, in metres from the start. */
    this.nextRowAt = COURSE.firstRowAt;
    this.freeStreaks = new Array(LANE_COUNT).fill(0);
  }

  /** Returns the next row: `{ at, obstacles: [{ type, lane }], coins: [{ lane, at, y }] }`. */
  planRow() {
    const actions = this.freeStreaks.map((streak) =>
      this.#pickAction(streak < COURSE.maxFreeStreak),
    );

    if (actions.every((action) => action === 'block')) {
      actions[this.#randomIndex(LANE_COUNT)] = this.random() < 0.5 ? 'jump' : 'slide';
    } else if (actions.every((action) => action === 'free')) {
      actions[this.#randomIndex(LANE_COUNT)] = 'block';
    }

    const row = { at: this.nextRowAt, obstacles: [], coins: this.#planCoins(actions) };
    const typesByAction = this.typesAt(row.at);
    actions.forEach((action, lane) => {
      if (action === 'free') {
        this.freeStreaks[lane] += 1;
        return;
      }
      this.freeStreaks[lane] = 0;
      const types = typesByAction[action];
      row.obstacles.push({ type: types[this.#randomIndex(types.length)], lane });
    });

    this.nextRowAt += this.#pickGap(row.at);
    return row;
  }

  /** Metres to the row after `at`. The time between rows shrinks with difficulty. */
  #pickGap(at) {
    const difficulty = difficultyAt(at);
    const [min, max] = COURSE.startInterval.map(
      (start, i) => start + (COURSE.endInterval[i] - start) * difficulty,
    );
    const seconds = min + this.random() * (max - min);
    // Use the speed at the far end, because Dara keeps accelerating on the way.
    return seconds * speedAt(at + seconds * speedAt(at));
  }

  /** A line of coins through one passable lane, or an arc over a jump. */
  #planCoins(actions) {
    if (this.random() >= COIN.chance) return [];
    const passable = actions.flatMap((action, lane) => (action === 'block' ? [] : [lane]));
    const lane = passable[this.#randomIndex(passable.length)];
    const at = this.nextRowAt;

    if (actions[lane] === 'jump') {
      const { jumpHeight, jumpDuration } = MOVEMENT;
      const halfJump = (speedAt(at) * jumpDuration) / 2;
      // Follow the real jump curve at the height of Dara's chest.
      return [-0.8, -0.4, 0, 0.4, 0.8].map((t) => ({
        lane,
        at: at + t * halfJump,
        y: 0.8 + jumpHeight * (1 - t * t),
      }));
    }

    const isSlide = actions[lane] === 'slide';
    const count = isSlide ? 5 : 7;
    return Array.from({ length: count }, (_, i) => ({
      lane,
      at: at + (i - (count - 1) / 2) * COIN.spacing,
      y: isSlide ? 0.5 : 0.9,
    }));
  }

  #pickAction(allowFree) {
    const entries = Object.entries(COURSE.weights).filter(
      ([action]) => allowFree || action !== 'free',
    );
    let roll = this.random() * entries.reduce((sum, [, weight]) => sum + weight, 0);
    for (const [action, weight] of entries) {
      roll -= weight;
      if (roll < 0) return action;
    }
    return entries.at(-1)[0];
  }

  #randomIndex(length) {
    return Math.floor(this.random() * length);
  }
}
