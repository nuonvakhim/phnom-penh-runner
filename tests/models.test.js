import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OBSTACLES, ROAD_WIDTH, WORLD } from '../src/config/constants.js';
import { buildModels, describe } from '../src/environment/buildEnvironment.js';
import { environmentModules } from '../src/environment/environments/index.js';
import Riverside from '../src/environment/environments/Riverside.js';

const definitions = { riverside: Riverside };
for (const [id, load] of Object.entries(environmentModules)) definitions[id] = (await load()).default;

const models = Object.entries(definitions).flatMap(([id, definition]) =>
  [...buildModels(definition)].map(({ slot, geometry }) => {
    geometry.computeBoundingBox();
    return { name: `${id} ${slot}`, slot, geometry, ...geometry.boundingBox };
  }),
);

test('obstacle models match their collision sizes', () => {
  const used = new Set(Object.values(definitions).flatMap(({ obstacles }) => Object.keys(obstacles)));
  assert.deepEqual([...used].sort(), Object.keys(OBSTACLES).sort());

  for (const { name, slot, min, max } of models.filter(({ slot }) => slot in OBSTACLES)) {
    const { width, length, top } = OBSTACLES[slot];
    const sizes = { width: max.x - min.x, length: max.z - min.z, top: max.y };
    for (const [size, expected] of Object.entries({ width, length, top })) {
      const message = `${name} ${size}: model ${sizes[size].toFixed(2)}, rule ${expected}`;
      assert.ok(Math.abs(sizes[size] - expected) <= 0.12, message);
    }
    assert.ok(min.y > -0.02, `${name} sinks into the road`);
  }
});

test('models under a banner or rail stay above the sliding height', () => {
  const sliding = models.filter(({ slot }) => OBSTACLES[slot]?.action === 'slide');
  assert.ok(sliding.length >= 2);
  for (const { name, slot, geometry } of sliding) {
    const { position } = geometry.attributes;
    for (let i = 0; i < position.count; i += 1) {
      const isPole = Math.abs(position.getX(i)) > 0.95;
      assert.ok(isPole || position.getY(i) >= OBSTACLES[slot].bottom - 0.01, `${name} hangs too low`);
    }
  }
});

test('scenery stays inside its segment and never blocks the road', () => {
  for (const { name, slot, geometry, min, max } of models) {
    if (!['left', 'right', 'landmark'].includes(slot)) continue;
    assert.ok(max.z <= 2.5 && min.z >= -WORLD.segmentLength - 2.5, `${name} is too long`);

    const { position } = geometry.attributes;
    for (let i = 0; i < position.count; i += 1) {
      const isOverRoad = Math.abs(position.getX(i)) < ROAD_WIDTH / 2 + 0.25;
      assert.ok(!isOverRoad || position.getY(i) > 5, `${name} reaches over the road`);
    }
  }
});

test('every environment is complete', () => {
  const atmosphere = Object.keys(Riverside.atmosphere).sort();
  for (const [id, definition] of Object.entries(definitions)) {
    assert.deepEqual(Object.keys(definition.atmosphere).sort(), atmosphere, id);
    // Repeats are avoided by leaving out the last two choices.
    assert.ok(definition.left.length > 2 && definition.right.length > 2, id);
    const { landmark } = definition;
    if (landmark?.approach !== undefined) assert.ok(landmark.approach in definition[landmark.side], id);
    if (landmark?.facing !== undefined) {
      const otherSide = landmark.side === 'left' ? 'right' : 'left';
      assert.ok(landmark.facing in definition[otherSide], id);
    }
    const actions = describe(definition).obstacleTypes.map((type) => OBSTACLES[type].action);
    assert.deepEqual([...new Set(actions)].sort(), ['block', 'jump', 'slide'], id);
  }
});
