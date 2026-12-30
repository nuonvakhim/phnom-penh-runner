import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OBSTACLES, ROAD_WIDTH, WORLD } from '../src/config/constants.js';
import { buildModel, obstacleModels } from '../src/world/models/obstacles.js';
import { sceneryModels } from '../src/world/models/scenery.js';

const bounds = (geometry) => {
  geometry.computeBoundingBox();
  return geometry.boundingBox;
};

test('obstacle models match their collision sizes', () => {
  assert.deepEqual(Object.keys(obstacleModels).sort(), Object.keys(OBSTACLES).sort());
  for (const [type, { width, length, top }] of Object.entries(OBSTACLES)) {
    for (const create of obstacleModels[type]) {
      const { min, max } = bounds(buildModel(create));
      const sizes = { width: max.x - min.x, length: max.z - min.z, top: max.y };
      for (const [name, expected] of Object.entries({ width, length, top })) {
        const message = `${type} ${name}: model ${sizes[name].toFixed(2)}, rule ${expected}`;
        assert.ok(Math.abs(sizes[name] - expected) <= 0.12, message);
      }
      assert.ok(min.y > -0.02, `${type} sinks into the road`);
    }
  }
});

test('scenery stays inside its segment and never blocks the road', () => {
  for (const [side, models] of Object.entries(sceneryModels)) {
    models.forEach((create, index) => {
      const name = `${side} ${index}`;
      const geometry = create();
      const { min, max } = bounds(geometry);
      assert.ok(max.z <= 2.5 && min.z >= -WORLD.segmentLength - 2.5, `${name} is too long`);

      const { position } = geometry.attributes;
      for (let i = 0; i < position.count; i += 1) {
        const isOverRoad = Math.abs(position.getX(i)) < ROAD_WIDTH / 2 + 0.25;
        assert.ok(!isOverRoad || position.getY(i) > 5, `${name} reaches over the road`);
      }
    });
  }
});
