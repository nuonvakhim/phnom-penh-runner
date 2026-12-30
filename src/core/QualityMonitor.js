import { AUTO_QUALITY, QUALITY_LEVELS } from '../config/constants.js';

const LOWEST = QUALITY_LEVELS.length - 1;

/**
 * Chooses the graphics level from measured frame times. Rules only.
 *
 * Steps down while the game runs too slowly. If even the lowest level brings
 * no real gain, graphics are not the cause (for example, battery saving limits
 * the screen to 30 FPS), so it returns to the best level and stays there.
 */
export class QualityMonitor {
  constructor() {
    /** Index in QUALITY_LEVELS; 0 is the best. */
    this.level = 0;
    this.isFinished = false;
    this.firstAverage = null;
    this.restart();
  }

  /** Forgets current measurements, for example after a pause. */
  restart() {
    this.elapsed = -AUTO_QUALITY.settleTime;
    this.frames = 0;
  }

  /** Adds one frame, in seconds. Returns true when the level changed. */
  sample(delta) {
    if (this.isFinished) return false;
    this.elapsed += delta;
    if (this.elapsed <= 0) return false; // Ignore the unsteady first moments.
    this.frames += 1;
    if (this.elapsed < AUTO_QUALITY.sampleTime) return false;

    const average = this.elapsed / this.frames;
    this.restart();
    if (average <= 1 / AUTO_QUALITY.minFps) return false;

    this.firstAverage ??= average;
    if (this.level < LOWEST) {
      this.level += 1;
      return true;
    }
    this.isFinished = true;
    if (average < this.firstAverage * AUTO_QUALITY.usefulGain) return false;
    this.level = 0;
    return true;
  }
}
