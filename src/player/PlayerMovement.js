import { DIFFICULTY, LANE_COUNT, MOVEMENT } from '../config/constants.js';
import { laneX, MIDDLE_LANE } from '../utils/lanes.js';

// Derive the jump arc from the two values that matter for level design.
const GRAVITY = (8 * MOVEMENT.jumpHeight) / MOVEMENT.jumpDuration ** 2;
const JUMP_VELOCITY = (4 * MOVEMENT.jumpHeight) / MOVEMENT.jumpDuration;

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/**
 * Movement rules only: no Three.js, input or animation.
 * Results do not depend on the frame rate.
 */
export class PlayerMovement {
  constructor() {
    /** Called with 'lane', 'jump' or 'slide' when a move really starts. */
    this.onMove = () => {};
    this.reset();
  }

  reset() {
    this.speed = DIFFICULTY.startSpeed;
    /** Metres run so far. The world scrolls by this; Dara stays near z = 0. */
    this.distance = 0;

    this.lane = MIDDLE_LANE; // 0 is the left lane.
    this.x = 0;
    this.velocityX = 0;
    this.laneStartX = 0;
    this.laneTime = MOVEMENT.laneChangeDuration;

    this.y = 0;
    this.velocityY = 0;
    this.isGrounded = true;
    this.jumpBuffer = 0;

    this.slideTime = 0;
    this.slideOnLanding = false;
    this.isCrashed = false;
  }

  get isSliding() {
    return this.slideTime > 0;
  }

  get targetX() {
    return laneX(this.lane);
  }

  moveLeft() {
    this.#changeLane(-1);
  }

  moveRight() {
    this.#changeLane(1);
  }

  #changeLane(direction) {
    const lane = this.lane + direction;
    if (lane < 0 || lane >= LANE_COUNT) return;
    this.lane = lane;
    // Start from the current position, so quick double taps stay smooth.
    this.laneStartX = this.x;
    this.laneTime = 0;
    this.onMove('lane');
  }

  /** Jumps now, or right after landing if pressed slightly too early. */
  jump() {
    if (!this.isGrounded) {
      this.jumpBuffer = MOVEMENT.jumpBuffer;
      this.slideOnLanding = false;
      return;
    }
    this.slideTime = 0;
    this.jumpBuffer = 0;
    this.isGrounded = false;
    this.velocityY = JUMP_VELOCITY;
    this.onMove('jump');
  }

  /** Slides now, or dives to the ground and slides when in the air. */
  slide() {
    if (!this.isGrounded) {
      this.velocityY = Math.min(this.velocityY, -MOVEMENT.fastFallSpeed);
      this.slideOnLanding = true;
      this.jumpBuffer = 0;
      return;
    }
    this.slideTime = MOVEMENT.slideDuration;
    this.onMove('slide');
  }

  /** Waits at the start, for the menu. */
  stand() {
    this.speed = 0;
  }

  get isStanding() {
    return this.speed === 0 && !this.isCrashed;
  }

  /** Stops running. Only falling to the ground continues, until recover() or reset(). */
  crash() {
    this.isCrashed = true;
    this.speed = 0;
    this.velocityX = 0;
    this.velocityY = Math.min(this.velocityY, 0);
    this.slideTime = 0;
    this.slideOnLanding = false;
    this.jumpBuffer = 0;
  }

  /** Gets up after a crash, on the ground and at the same place. */
  recover() {
    this.isCrashed = false;
    this.speed = DIFFICULTY.startSpeed; // Jogs on the spot until the run goes on.
    this.y = 0;
    this.velocityY = 0;
    this.isGrounded = true;
  }

  update(delta) {
    if (delta <= 0) return;
    if (this.isCrashed) {
      if (!this.isGrounded) this.#updateJump(delta);
      return;
    }
    this.distance += this.speed * delta;
    this.#updateLane(delta);
    this.slideTime = Math.max(0, this.slideTime - delta);
    if (!this.isGrounded) this.#updateJump(delta);
  }

  #updateLane(delta) {
    const previousX = this.x;
    this.laneTime = Math.min(this.laneTime + delta, MOVEMENT.laneChangeDuration);
    const progress = easeOutCubic(this.laneTime / MOVEMENT.laneChangeDuration);
    this.x = this.laneStartX + (this.targetX - this.laneStartX) * progress;
    this.velocityX = (this.x - previousX) / delta;
  }

  #updateJump(delta) {
    this.y += this.velocityY * delta - 0.5 * GRAVITY * delta * delta;
    this.velocityY -= GRAVITY * delta;
    this.jumpBuffer = Math.max(0, this.jumpBuffer - delta);
    if (this.y <= 0) this.#land();
  }

  #land() {
    this.y = 0;
    this.velocityY = 0;
    this.isGrounded = true;

    if (this.slideOnLanding) {
      this.slideOnLanding = false;
      this.slide();
    } else if (this.jumpBuffer > 0) {
      this.jump();
    }
  }
}
