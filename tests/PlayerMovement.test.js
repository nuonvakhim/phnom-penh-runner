import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIFFICULTY, LANE_WIDTH, MOVEMENT } from '../src/config/constants.js';
import { PlayerMovement } from '../src/player/PlayerMovement.js';

const FRAME = 1 / 60;

function run(movement, seconds, step = FRAME, onStep = () => {}) {
  for (let i = 0; i < Math.round(seconds / step); i += 1) {
    movement.update(step);
    onStep();
  }
}

const near = (actual, expected, tolerance = 1e-6) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not near ${expected}`);

test('runs forward at its speed', () => {
  const m = new PlayerMovement();
  run(m, 2);
  near(m.distance, DIFFICULTY.startSpeed * 2);
});

test('changes lane smoothly and arrives exactly', () => {
  const m = new PlayerMovement();
  m.moveLeft();
  let previous = m.x;
  run(m, MOVEMENT.laneChangeDuration + FRAME, FRAME, () => {
    assert.ok(m.x <= previous && m.x >= -LANE_WIDTH);
    previous = m.x;
  });
  near(m.x, -LANE_WIDTH);
  assert.equal(m.velocityX, 0);
});

test('cannot leave the road', () => {
  const m = new PlayerMovement();
  for (let i = 0; i < 5; i += 1) m.moveRight();
  run(m, 1);
  near(m.x, LANE_WIDTH);
  m.moveLeft(); // One press must be enough to come back.
  run(m, 1);
  near(m.x, 0);
});

test('a quick reversal never makes the position jump', () => {
  const m = new PlayerMovement();
  m.moveLeft();
  run(m, 0.05);
  const before = m.x;
  m.moveRight();
  assert.equal(m.x, before);
  run(m, 1);
  near(m.x, 0);
});

test('jump reaches its height and duration at any frame rate', () => {
  for (const fps of [30, 60, 144]) {
    const m = new PlayerMovement();
    const step = 1 / fps;
    let peak = 0;
    let time = 0;
    m.jump();
    while (!m.isGrounded) {
      m.update(step);
      peak = Math.max(peak, m.y);
      time += step;
    }
    near(peak, MOVEMENT.jumpHeight, 0.03);
    near(time, MOVEMENT.jumpDuration, step + 1e-9);
    assert.equal(m.y, 0);
  }
});

test('no double jump, but a press just before landing is remembered', () => {
  const m = new PlayerMovement();
  m.jump();
  run(m, 0.1);
  const velocity = m.velocityY;
  m.jump();
  assert.equal(m.velocityY, velocity);
  run(m, 1);
  assert.ok(m.isGrounded, 'an early press must expire');

  m.jump();
  run(m, MOVEMENT.jumpDuration - 0.08);
  m.jump();
  run(m, 0.15);
  assert.ok(!m.isGrounded, 'a late press must jump again');
});

test('slide ends by itself and a jump cancels it', () => {
  const m = new PlayerMovement();
  m.slide();
  run(m, MOVEMENT.slideDuration - 0.05);
  assert.ok(m.isSliding);
  run(m, 0.1);
  assert.ok(!m.isSliding);

  m.slide();
  m.jump();
  assert.ok(!m.isSliding && !m.isGrounded);
});

test('slide in the air dives down, then slides', () => {
  const m = new PlayerMovement();
  m.jump();
  run(m, MOVEMENT.jumpDuration / 2);
  m.slide();
  run(m, 0.15);
  assert.ok(m.isGrounded && m.isSliding);
});

test('lane changes work while jumping', () => {
  const m = new PlayerMovement();
  m.jump();
  m.moveRight();
  run(m, MOVEMENT.laneChangeDuration + FRAME);
  near(m.x, LANE_WIDTH);
  assert.ok(!m.isGrounded);
});

test('a crash stops the run, but Dara still falls to the ground', () => {
  const m = new PlayerMovement();
  m.jump();
  m.moveRight();
  run(m, 0.1);
  m.crash();
  const { distance, x } = m;
  run(m, 1);
  assert.deepEqual([m.distance, m.x, m.y], [distance, x, 0]);
  m.reset();
  assert.deepEqual([m.distance, m.x, m.lane, m.isCrashed], [0, 0, 1, false]);
});
