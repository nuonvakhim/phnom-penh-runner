import {
  BoxGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/*
 * Low-poly building blocks. Every part stores its colour in the vertices, so a
 * whole model can be merged into one geometry and drawn with one material.
 * Positions are [x, y, z] of the part's centre; box sizes are [x, y, z].
 */

function paint(geometry, hex) {
  const { r, g, b } = new Color(hex);
  const { count } = geometry.attributes.position;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) colors.set([r, g, b], i * 3);
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.deleteAttribute('uv'); // No textures are used.
  return geometry;
}

export const box = (color, size, position) =>
  paint(new BoxGeometry(...size).translate(...position), color);

/** Box whose top is scaled by [x, z]: [0, 1] is a gable roof, [0, 0] a pyramid. */
export function tapered(color, size, position, [topX, topZ]) {
  const geometry = new BoxGeometry(...size);
  const { position: points } = geometry.attributes;
  for (let i = 0; i < points.count; i += 1) {
    if (points.getY(i) > 0) points.setXYZ(i, points.getX(i) * topX, points.getY(i), points.getZ(i) * topZ);
  }
  geometry.computeVertexNormals();
  return paint(geometry.translate(...position), color);
}

/** Upright cylinder; size is [top radius, bottom radius, height]. */
export const cylinder = (color, size, position, sides = 10) =>
  paint(new CylinderGeometry(...size, sides).translate(...position), color);

/** Wheel that rolls along Z. */
export const wheel = (color, radius, width, position) =>
  paint(
    new CylinderGeometry(radius, radius, width, 14).rotateZ(Math.PI / 2).translate(...position),
    color,
  );

export const sphere = (color, radius, position, scale = [1, 1, 1], detail = 12) =>
  paint(
    new SphereGeometry(radius, detail, Math.ceil(detail * 0.7)).scale(...scale).translate(...position),
    color,
  );

/** Upright capsule; `length` is the straight part between the round ends. */
export const capsule = (color, radius, length, position) =>
  paint(new CapsuleGeometry(radius, length, 4, 12).translate(...position), color);

/** Horizontal ring. */
export const ring = (color, radius, thickness, position) =>
  paint(new TorusGeometry(radius, thickness, 8, 18).rotateX(Math.PI / 2).translate(...position), color);

const Z_AXIS = new Vector3(0, 0, 1);

/** Thin square bar between two points. */
export function beam(color, from, to, thickness) {
  const start = new Vector3(...from);
  const direction = new Vector3(...to).sub(start);
  const length = direction.length();
  const middle = start.addScaledVector(direction, 0.5);
  const turn = new Quaternion().setFromUnitVectors(Z_AXIS, direction.normalize());
  const geometry = new BoxGeometry(thickness, thickness, length).applyQuaternion(turn);
  return paint(geometry.translate(middle.x, middle.y, middle.z), color);
}

/** Moves a list of parts together: scaled, then turned, then placed. */
export function place(parts, [x, y, z], turn = 0, scale = 1) {
  for (const part of parts) part.scale(scale, scale, scale).rotateY(turn).translate(x, y, z);
  return parts;
}

/**
 * Makes parts look lit from inside: colours brighter than white stay bright in
 * weak evening light. `strengthAt(y)` can vary it with height, for floodlights.
 */
export function glow(parts, strengthAt = () => 2.4) {
  for (const { attributes: { position, color } } of parts) {
    for (let i = 0; i < color.count; i += 1) {
      const strength = strengthAt(position.getY(i));
      color.setXYZ(i, color.getX(i) * strength, color.getY(i) * strength, color.getZ(i) * strength);
    }
  }
  return parts;
}

/** Joins parts into one geometry, which costs a single draw call. */
export function mergeParts(parts) {
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return merged;
}
