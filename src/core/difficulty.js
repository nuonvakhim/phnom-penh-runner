import { DIFFICULTY } from '../config/constants.js';

const { startSpeed, maxSpeed, acceleration } = DIFFICULTY;

/**
 * Running speed after a distance, under steady acceleration (v² = v₀² + 2as).
 * Using distance, not time, lets the course be planned for the speed Dara
 * will have on arrival.
 */
export function speedAt(distance) {
  return Math.min(maxSpeed, Math.sqrt(startSpeed ** 2 + 2 * acceleration * distance));
}

/** 0 at the start of a run, rising to 1 at top speed. */
export function difficultyAt(distance) {
  return (speedAt(distance) - startSpeed) / (maxSpeed - startSpeed);
}
