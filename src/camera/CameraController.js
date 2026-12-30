import { MathUtils, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { CAMERA, ROAD_WIDTH } from '../config/constants.js';

/** Owns the camera: framing on each screen shape, the menu view, and following. */
export class CameraController {
  constructor() {
    const { position, lookAt, baseFov, near, far } = CAMERA;

    this.basePosition = new Vector3(position.x, position.y, position.z);
    /** Running position for this screen shape, with Dara in the middle lane. */
    this.restPosition = this.basePosition.clone();
    this.followOffset = new Vector3();

    this.camera = new PerspectiveCamera(baseFov, 1, near, far);
    this.camera.position.copy(this.basePosition);
    this.camera.lookAt(lookAt.x, lookAt.y, lookAt.z);

    this.runRotation = this.camera.quaternion.clone();
    this.viewDirection = this.camera.getWorldDirection(new Vector3());
    // Depth of the player's feet (the world origin) as seen by the camera.
    this.playerDepth = -this.basePosition.dot(this.viewDirection);

    this.mode = 'menu';
    /** 1 shows the menu view, 0 the running view. */
    this.menuBlend = 1;
    this.menuPosition = new Vector3();
    this.menuRotation = new Quaternion();
    this.menuViews = {
      menu: { position: new Vector3(), rotation: new Quaternion() },
      browse: { position: new Vector3(), rotation: new Quaternion() },
    };
  }

  /**
   * 'menu' is a close view of the character, 'browse' keeps it clear of the
   * character and shop panels, and 'run' is the view for playing.
   */
  setMode(mode) {
    this.mode = mode;
  }

  /**
   * Fits the whole road beside Dara, seen from the middle lane, on any screen.
   * Three.js FOV is vertical, so tall screens would crop the outer lanes:
   * widen the view first, then move back if that is not enough.
   */
  resize(width, height) {
    const aspect = width / height;
    const halfWidth = (ROAD_WIDTH / 2) * CAMERA.roadMargin;

    const requiredFov = MathUtils.radToDeg(
      2 * Math.atan(halfWidth / (this.playerDepth * aspect)),
    );
    const fov = MathUtils.clamp(requiredFov, CAMERA.baseFov, CAMERA.maxFov);

    const requiredDepth = halfWidth / (Math.tan(MathUtils.degToRad(fov) / 2) * aspect);
    const pullBack = Math.max(0, requiredDepth - this.playerDepth);

    this.restPosition
      .copy(this.basePosition)
      .addScaledVector(this.viewDirection, -pullBack);
    this.camera.aspect = aspect;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();

    this.#frameMenu(aspect);
    this.#apply();
  }

  /** Puts the character beside the menu on wide screens and above it on tall ones. */
  #frameMenu(aspect) {
    const isWide = aspect >= CAMERA.wideAspect;
    const settings = {
      menu: isWide ? CAMERA.menuWide : CAMERA.menuTall,
      browse: isWide ? CAMERA.menuWide : CAMERA.browseTall,
    };
    for (const [name, { position, lookAt }] of Object.entries(settings)) {
      const view = this.menuViews[name];
      this.camera.position.set(position.x, position.y, position.z);
      this.camera.lookAt(lookAt.x, lookAt.y, lookAt.z);
      view.position.copy(this.camera.position);
      view.rotation.copy(this.camera.quaternion);
    }
    this.#moveMenuView(1);
  }

  /** Moves the menu view towards the current mode's view; 1 goes all the way. */
  #moveMenuView(amount) {
    const view = this.menuViews[this.mode] ?? this.menuViews.menu;
    this.menuPosition.lerp(view.position, amount);
    this.menuRotation.slerp(view.rotation, amount);
  }

  /** Follows only part of the movement, so lane changes and jumps stay readable. */
  update(delta, target) {
    const { followX, followY, followRate, menuRate } = CAMERA;
    const offset = this.followOffset;
    offset.x = MathUtils.damp(offset.x, target.x * followX, followRate, delta);
    offset.y = MathUtils.damp(offset.y, target.y * followY, followRate, delta);

    this.menuBlend = MathUtils.damp(this.menuBlend, this.mode === 'run' ? 0 : 1, menuRate, delta);
    this.#moveMenuView(1 - Math.exp(-menuRate * 2 * delta));
    if (this.menuBlend < 0.001) this.menuBlend = 0;
    this.#apply();
  }

  #apply() {
    this.camera.position
      .addVectors(this.restPosition, this.followOffset)
      .lerp(this.menuPosition, this.menuBlend);
    this.camera.quaternion.slerpQuaternions(this.runRotation, this.menuRotation, this.menuBlend);
  }
}
