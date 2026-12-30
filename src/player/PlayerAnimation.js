import { MathUtils } from 'three';
import { ANIMATION, DIFFICULTY } from '../config/constants.js';

/**
 * Poses Dara from the movement state. Run, jump, slide and crash poses are blended
 * by weight, so every transition is smooth without keyframes.
 *
 * Positive X rotation swings a limb forward, and tips the body backward.
 */
export class PlayerAnimation {
  constructor(parts) {
    this.parts = parts;
    /** 1 while waiting in the menu, facing the camera. Turns smoothly on start. */
    this.idle = 1;
    this.time = 0;
    this.reset();
  }

  reset() {
    this.phase = 0;
    this.crash = 0;
    this.air = 0;
    this.slide = 0;
    this.lean = 0;
  }

  update(delta, movement) {
    const { blendRate, strideLength } = ANIMATION;
    this.air = MathUtils.damp(this.air, movement.isGrounded ? 0 : 1, blendRate, delta);
    this.slide = MathUtils.damp(this.slide, movement.isSliding ? 1 : 0, blendRate, delta);
    this.lean = MathUtils.damp(this.lean, movement.velocityX, blendRate, delta);

    this.crash = MathUtils.damp(this.crash, movement.isCrashed ? 1 : 0, blendRate * 0.6, delta);

    this.idle = MathUtils.damp(this.idle, movement.isStanding ? 1 : 0, blendRate * 0.4, delta);
    this.time += delta;

    const crash = this.crash;
    const slide = this.slide * (1 - crash);
    const air = this.air * (1 - slide) * (1 - crash);
    const upright = 1 - crash - slide - air;
    const idle = this.idle * upright;
    const run = upright - idle;

    // Faster running uses longer strides as well as quicker ones, as people do.
    const stride = strideLength * (movement.speed / DIFFICULTY.startSpeed) ** 0.6;
    if (movement.speed > 0) this.phase += ((movement.speed * delta) / stride) * Math.PI * 2;
    const swing = Math.sin(this.phase);

    const { body, upperBody, leftArm, rightArm, leftLeg, rightLeg } = this.parts;

    leftLeg.rotation.x = run * swing * 0.95 + air * 1.0 + slide * 0.15 + crash * 0.5;
    rightLeg.rotation.x = run * -swing * 0.95 + air * -0.7 + slide * -0.05 + crash * 0.2;
    leftArm.rotation.x = run * -swing * 1.1 + air * -0.6 + slide * -0.5 + crash * 2.6;
    rightArm.rotation.x = run * swing * 1.1 + air * 2.3 + slide * 0.9 + crash * 2.2 + idle * 2.9;
    // Friendly wave in the menu.
    rightArm.rotation.z = 0.14 + idle * (0.25 + Math.sin(this.time * 7) * 0.22);

    upperBody.rotation.y = run * swing * 0.16;
    upperBody.position.y = idle * Math.sin(this.time * 2.6) * 0.012;

    body.position.y = run * Math.abs(swing) * 0.09 + slide * 0.1 + crash * 0.24;
    body.position.z = slide * -0.8 + crash * 0.2;
    body.rotation.x = run * -0.14 + air * -0.08 + slide * 1.25 + crash * 1.5;
    body.rotation.y = this.lean * -0.012 + this.idle * Math.PI;
    body.rotation.z = this.lean * -0.012 * (1 - slide);
  }
}
