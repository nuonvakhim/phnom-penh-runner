import { CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three';
import { DEFAULT_LOOK } from '../config/catalog.js';
import { beam, box, capsule, cylinder, mergeParts, ring, sphere, tapered } from '../utils/geometry.js';
import { PlayerAnimation } from './PlayerAnimation.js';
import { PlayerMovement } from './PlayerMovement.js';

const WHITE = 0xfaf6ec;
const GOLD = 0xf4b72f;

/** End of the checked krama scarf, hanging down the back. */
function kramaTail(color) {
  const parts = [box(color, [0.26, 0.42, 0.05], [0.06, 1.1, 0.29])];
  for (let row = 0; row < 4; row += 1) {
    for (let column = row % 2; column < 3; column += 2) {
      parts.push(box(WHITE, [0.085, 0.1, 0.07], [-0.025 + column * 0.085, 0.95 + row * 0.105, 0.29]));
    }
  }
  return parts;
}

/** Short bars along a curve that follows the round face. */
function smile() {
  const point = (t) => {
    const x = t * 0.1;
    const y = -0.14 + t * t * 0.045;
    return [x, 1.57 + y, -Math.sqrt(0.29 ** 2 - x * x - y * y) - 0.004];
  };
  return [-1, -0.5, 0, 0.5].map((t) => beam(0x7a2f26, point(t), point(t + 0.5), 0.024));
}

const HEADWEAR = {
  tuft: ({ hair }) => [tapered(hair, [0.3, 0.14, 0.2], [0, 1.84, -0.12], [0.5, 0.4])],
  ponytail: ({ hair }) => [
    ring(0xd8323c, 0.07, 0.03, [0, 1.76, 0.33]),
    sphere(hair, 0.12, [0, 1.74, 0.42], [1, 1, 1], 10),
    beam(hair, [0, 1.72, 0.44], [0, 1.4, 0.52], 0.15),
  ],
  cap: () => [
    sphere(0xd8323c, 0.325, [0, 1.68, 0.02], [1, 0.75, 1], 16),
    box(0xd8323c, [0.36, 0.04, 0.26], [0, 1.72, -0.38]),
    box(WHITE, [0.14, 0.1, 0.03], [0, 1.8, -0.28]),
  ],
  crown: () => [
    cylinder(GOLD, [0.27, 0.31, 0.1], [0, 1.79, 0.02], 14),
    cylinder(GOLD, [0.02, 0.2, 0.36], [0, 2, 0.02], 10),
    ...[-0.2, 0.2].map((x) => cylinder(GOLD, [0.01, 0.07, 0.22], [x, 1.92, 0.02], 8)),
    sphere(0xd8323c, 0.045, [0, 1.8, -0.29], [1, 1, 1], 8),
  ],
};

/** Each entry is one moving piece, modelled around its own pivot. */
const PIECES = {
  body: ({ colors, hasSkirt }) => [
    hasSkirt
      ? cylinder(colors.shorts, [0.255, 0.37, 0.4], [0, 0.65, 0], 14)
      : cylinder(colors.shorts, [0.255, 0.27, 0.28], [0, 0.7, 0], 14),
    cylinder(WHITE, [0.265, 0.265, 0.05], [0, 0.84, 0], 14),
  ],
  upperBody: ({ colors, headwear }, krama) => [
    capsule(colors.shirt, 0.26, 0.22, [0, 1.06, 0]),
    ring(krama.color, 0.2, 0.085, [0, 1.31, 0]),
    ...kramaTail(krama.color),
    sphere(colors.skin, 0.29, [0, 1.57, 0], [1, 1, 1], 20),
    ...[-0.29, 0.29].map((x) => sphere(colors.skin, 0.07, [x, 1.55, 0], [0.7, 1, 1], 8)),
    ...[-0.1, 0.1].map((x) => sphere(0x1d1a1a, 0.04, [x, 1.58, -0.27], [1, 1.3, 0.5], 8)),
    ...smile(),
    sphere(colors.hair, 0.31, [0, 1.63, 0.05], [1, 0.86, 1], 18),
    ...HEADWEAR[headwear](colors),
  ],
  arm: ({ colors }) => [
    capsule(colors.shirt, 0.105, 0.1, [0, -0.08, 0]),
    capsule(colors.skin, 0.075, 0.36, [0, -0.26, 0]),
    sphere(colors.skin, 0.095, [0, -0.5, 0], [1, 1, 1], 10),
  ],
  leg: ({ colors, hasSkirt }) => [
    capsule(hasSkirt ? colors.legs : colors.shorts, hasSkirt ? 0.1 : 0.125, 0.12, [0, -0.08, 0]),
    capsule(colors.legs, 0.09, 0.36, [0, -0.3, 0]),
    box(WHITE, [0.17, 0.08, 0.18], [0, -0.48, 0]),
    box(colors.shoes, [0.19, 0.11, 0.34], [0, -0.575, -0.05]),
    box(0xd8323c, [0.2, 0.03, 0.35], [0, -0.63, -0.05]),
  ],
};

/**
 * The running character, about 1.8 m tall. The origin is at the feet and the
 * character faces -Z.
 *
 * Joins three sides: PlayerMovement decides where the character is,
 * PlayerAnimation decides the pose, and this class owns the meshes.
 */
export class Player {
  constructor() {
    this.object = new Group();
    this.object.name = 'Player';

    this.material = new MeshLambertMaterial({ vertexColors: true });
    this.geometries = {};
    this.meshes = [];
    this.movement = new PlayerMovement();
    this.animation = new PlayerAnimation(this.#build());
    this.setLook(DEFAULT_LOOK);

    this.blob = new Mesh(
      new CircleGeometry(0.42, 20).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ color: 0x0b1622, transparent: true, opacity: 0.35 }),
    );
    this.blob.visible = false;
    this.object.add(this.blob);
  }

  /** Simple round shadow for when real shadows are off, so jumps stay readable. */
  setBlobShadow(isVisible) {
    this.blob.visible = isVisible;
  }

  #piece(name, x = 0, y = 0) {
    const mesh = new Mesh(undefined, this.material);
    mesh.name = name;
    mesh.position.set(x, y, 0);
    mesh.castShadow = true;
    this.meshes.push(mesh);
    return mesh;
  }

  /** Limbs hang from shoulder and hip pivots so that they can swing. */
  #build() {
    const body = this.#piece('body');
    const upperBody = this.#piece('upperBody');
    const parts = { body, upperBody };
    for (const [side, sign] of [['left', -1], ['right', 1]]) {
      const arm = this.#piece('arm', sign * 0.33, 1.24);
      arm.rotation.z = sign * 0.14;
      upperBody.add(arm);
      parts[`${side}Arm`] = arm;

      const leg = this.#piece('leg', sign * 0.13, 0.66);
      body.add(leg);
      parts[`${side}Leg`] = leg;
    }
    body.add(upperBody);
    this.object.add(body);
    return parts;
  }

  /** Changes character and scarf; see config/catalog.js. */
  setLook({ character, krama }) {
    if (character === this.look?.character && krama === this.look?.krama) return;
    this.look = { character, krama };
    this.#disposeGeometries();
    for (const [name, createParts] of Object.entries(PIECES)) {
      this.geometries[name] = mergeParts(createParts(character, krama));
    }
    for (const mesh of this.meshes) mesh.geometry = this.geometries[mesh.name];
  }

  #disposeGeometries() {
    for (const geometry of Object.values(this.geometries)) geometry.dispose();
  }

  handleAction(action) {
    switch (action) {
      case 'left':
        this.movement.moveLeft();
        break;
      case 'right':
        this.movement.moveRight();
        break;
      case 'jump':
        this.movement.jump();
        break;
      case 'slide':
        this.movement.slide();
        break;
    }
  }

  reset() {
    this.movement.reset();
    this.animation.reset();
  }

  /** Shows the current movement state. GameManager advances the movement itself. */
  update(delta) {
    this.object.position.set(this.movement.x, this.movement.y, 0);
    this.blob.position.y = 0.03 - this.movement.y; // Stays on the road.
    this.animation.update(delta, this.movement);
  }

  dispose() {
    this.#disposeGeometries();
    this.material.dispose();
    this.blob.geometry.dispose();
    this.blob.material.dispose();
  }
}
