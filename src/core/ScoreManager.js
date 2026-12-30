import { SCORE } from '../config/constants.js';

/** Distance, coins and score of the current run. */
export class ScoreManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.distance = 0;
    this.coins = 0;
  }

  /** Whole metres and coins only, so the score always matches the display. */
  get score() {
    return Math.floor(this.distance) * SCORE.perMetre + this.coins * SCORE.perCoin;
  }

  setDistance(distance) {
    this.distance = distance;
  }

  addCoin() {
    this.coins += 1;
  }
}
