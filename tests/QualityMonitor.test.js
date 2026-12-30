import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUALITY_LEVELS } from '../src/config/constants.js';
import { QualityMonitor } from '../src/core/QualityMonitor.js';

const LOWEST = QUALITY_LEVELS.length - 1;

/** Runs for a while on a device whose frame rate depends on the level. */
function play(monitor, seconds, fpsAtLevel) {
  let time = 0;
  while (time < seconds) {
    const delta = 1 / fpsAtLevel(monitor.level);
    monitor.sample(delta);
    time += delta;
  }
  return monitor.level;
}

test('fast devices keep the best graphics', () => {
  for (const fps of [50, 60, 120]) assert.equal(play(new QualityMonitor(), 60, () => fps), 0);
});

test('slow devices step down only as far as needed', () => {
  assert.equal(play(new QualityMonitor(), 60, (level) => [35, 58, 60][level]), 1);
  assert.equal(play(new QualityMonitor(), 60, (level) => [20, 30, 44][level]), LOWEST);
});

test('a 30 FPS screen limit does not cost graphics for nothing', () => {
  const monitor = new QualityMonitor();
  assert.equal(play(monitor, 60, () => 30), 0);
  assert.ok(monitor.isFinished);
});

test('one hitch does not change anything', () => {
  const monitor = new QualityMonitor();
  play(monitor, 2, () => 60);
  monitor.sample(0.3);
  assert.equal(play(monitor, 5, () => 60), 0);
});
