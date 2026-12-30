import {
  BackSide,
  Color,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
} from 'three';
import { COLORS } from '../config/constants.js';
import { box, cylinder, mergeParts, sphere, tapered } from '../utils/geometry.js';

const RADIUS = 140; // Inside the camera's far limit on every screen shape.

/** Dome that fades from the fog colour at the horizon to deep blue above. */
function createDomeGeometry() {
  const geometry = new SphereGeometry(RADIUS, 24, 32);
  const { position } = geometry.attributes;
  const horizon = new Color(COLORS.horizon);
  const top = new Color(COLORS.sky);
  const color = new Color();
  const colors = [];
  for (let i = 0; i < position.count; i += 1) {
    // Stay plain near the horizon, so buildings fade away without an outline.
    const height = MathUtils.smoothstep(position.getY(i) / RADIUS, 0.06, 0.6);
    color.lerpColors(horizon, top, height);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

const cloud = (x, y, z, size) =>
  [[0, 0, 1], [-1.1, -0.15, 0.7], [1.1, -0.1, 0.75], [0.4, 0.35, 0.7]].map(([dx, dy, scale]) =>
    sphere(dy < -0.12 ? 0xeaf6fc : 0xffffff, size * scale, [x + dx * size, y + dy * size, z], [1.3, 0.55, 0.6], 10),
  );

/** Hazy towers across the river, and clouds. Too far away to ever get closer. */
function createBackdropGeometry() {
  const haze = 0xb4dbeb;
  const hazeLight = 0xc3e4f0;
  const z = -124;
  const tower = (color, x, width, height) => box(color, [width, height, 2], [x, height / 2 - 2, z]);
  return mergeParts([
    tower(hazeLight, 22, 5, 9),
    tower(haze, 30, 4, 13),
    tower(hazeLight, 37, 6, 8),
    // Tower with a curved top, like Vattanac Capital.
    tower(haze, 46, 5, 20),
    tapered(haze, [5, 5, 2], [46, 20.5, z], [0.35, 1]),
    tower(hazeLight, 55, 7, 11),
    tower(haze, 64, 4, 15),
    cylinder(hazeLight, [0.1, 3, 10], [14, 3, z], 8), // Stupa.
    ...cloud(-52, 44, -108, 7),
    ...cloud(-8, 58, -112, 6),
    ...cloud(34, 40, -112, 8),
    ...cloud(74, 54, -90, 7),
    ...cloud(4, 88, -90, 8),
  ]);
}

/** Static backdrop: never moves with the road and ignores fog. */
export class Sky {
  constructor() {
    this.object = new Group();
    this.object.name = 'Sky';

    this.dome = new Mesh(
      createDomeGeometry(),
      new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false, depthWrite: false }),
    );
    this.dome.renderOrder = -1; // Everything else is drawn over it.

    this.backdrop = new Mesh(
      createBackdropGeometry(),
      new MeshBasicMaterial({ vertexColors: true, fog: false }),
    );
    this.object.add(this.dome, this.backdrop);
  }

  dispose() {
    for (const mesh of [this.dome, this.backdrop]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
}
