import {
  BackSide,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
} from 'three';
import { mergeParts, sphere } from '../utils/geometry.js';

const RADIUS = 140; // Inside the camera's far limit on every screen shape.

const cloud = (x, y, z, size) =>
  [[0, 0, 1], [-1.1, -0.15, 0.7], [1.1, -0.1, 0.75], [0.4, 0.35, 0.7]].map(([dx, dy, scale]) =>
    sphere(dy < -0.12 ? 0xeaf6fc : 0xffffff, size * scale, [x + dx * size, y + dy * size, z], [1.3, 0.55, 0.6], 10),
  );

const createCloudGeometry = () =>
  mergeParts([
    ...cloud(-52, 44, -108, 7),
    ...cloud(-8, 58, -112, 6),
    ...cloud(34, 40, -112, 8),
    ...cloud(74, 54, -90, 7),
    ...cloud(4, 88, -90, 8),
  ]);

/** Static backdrop: never moves with the road and ignores fog. */
export class Sky {
  constructor() {
    this.object = new Group();
    this.object.name = 'Sky';

    this.dome = new Mesh(
      new SphereGeometry(RADIUS, 24, 32),
      new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false, depthWrite: false }),
    );
    this.dome.renderOrder = -1; // Everything else is drawn over it.
    const { position } = this.dome.geometry.attributes;
    this.dome.geometry.setAttribute(
      'color',
      new Float32BufferAttribute(new Float32Array(position.count * 3), 3),
    );

    this.clouds = new Mesh(
      createCloudGeometry(),
      new MeshBasicMaterial({ vertexColors: true, fog: false }),
    );

    // Always see-through, because changing that later makes the graphics card
    // compile a new shader in the middle of a run.
    this.empty = new BufferGeometry();
    this.backdrops = [0, 1].map(
      () =>
        new Mesh(
          this.empty,
          new MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true }),
        ),
    );
    this.object.add(this.dome, this.clouds, ...this.backdrops);
    this.color = new Color();
  }

  /** The dome fades from the fog colour at the horizon to the sky colour above. */
  setAtmosphere({ skyTop, horizon, cloud: cloudColor }) {
    const { position, color: colors } = this.dome.geometry.attributes;
    for (let i = 0; i < position.count; i += 1) {
      // Stay plain near the horizon, so buildings fade away without an outline.
      const height = MathUtils.smoothstep(position.getY(i) / RADIUS, 0.06, 0.6);
      this.color.lerpColors(horizon, skyTop, height).toArray(colors.array, i * 3);
    }
    colors.needsUpdate = true;
    this.clouds.material.color.copy(cloudColor);
  }

  /** Far-away skylines; `progress` fades from the first to the second. */
  setBackdrops(from, to, progress) {
    [[from, 1 - progress], [to, progress]].forEach(([geometry, opacity], i) => {
      const mesh = this.backdrops[i];
      mesh.visible = opacity > 0;
      // A hidden mesh must not keep an unloaded skyline in memory.
      mesh.geometry = mesh.visible ? geometry : this.empty;
      mesh.material.opacity = opacity;
    });
  }

  dispose() {
    this.empty.dispose();
    for (const mesh of [this.dome, this.clouds]) mesh.geometry.dispose();
    for (const mesh of [this.dome, this.clouds, ...this.backdrops]) mesh.material.dispose();
  }
}
