import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  COURSE,
  LANE_COUNT,
  MOVEMENT,
  OBSTACLES,
} from '../src/config/constants.js';
import { CollisionSystem } from '../src/core/CollisionSystem.js';
import { speedAt } from '../src/core/difficulty.js';
import { PlayerMovement } from '../src/player/PlayerMovement.js';
import { CoursePlanner } from '../src/world/CoursePlanner.js';

/** Repeatable random numbers (mulberry32), so a failure can be reproduced. */
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const planRows = (seed, count) => {
  const planner = new CoursePlanner(seeded(seed));
  return Array.from({ length: count }, () => planner.planRow());
};

const actionIn = (row, lane) => {
  const obstacle = row.obstacles.find((o) => o.lane === lane);
  return obstacle ? OBSTACLES[obstacle.type].action : 'free';
};

const lanes = Array.from({ length: LANE_COUNT }, (_, lane) => lane);

test('every row has an obstacle and a way through', () => {
  for (const row of planRows(1, 20000)) {
    assert.ok(row.obstacles.length > 0);
    assert.ok(lanes.some((lane) => actionIn(row, lane) !== 'block'));
  }
});

test('no lane stays empty for too long', () => {
  const streaks = lanes.map(() => 0);
  for (const row of planRows(2, 20000)) {
    for (const lane of lanes) {
      streaks[lane] = actionIn(row, lane) === 'free' ? streaks[lane] + 1 : 0;
      assert.ok(streaks[lane] <= COURSE.maxFreeStreak);
    }
  }
});

test('rows get closer in time, but never closer than the limit', () => {
  const { startInterval, endInterval } = COURSE;
  const rows = planRows(3, 5000);
  const seconds = rows.slice(1).map((row, i) => (row.at - rows[i].at) / speedAt(row.at));
  assert.equal(rows[0].at, COURSE.firstRowAt);
  assert.ok(Math.min(...seconds) >= endInterval[0] - 0.01);
  assert.ok(Math.max(...seconds) <= startInterval[1] + 0.01);
  assert.ok(seconds[0] > startInterval[0] - 0.05);
  assert.ok(Math.max(...seconds.slice(1000)) <= endInterval[1] + 0.01);
});

test('every obstacle type is used', () => {
  const used = new Set(planRows(4, 500).flatMap((row) => row.obstacles.map((o) => o.type)));
  assert.deepEqual([...used].sort(), Object.keys(OBSTACLES).sort());
});

/**
 * A bot plays a whole run with the real movement, speed and collision rules.
 * It only reacts after clearing the previous row.
 */
function play(seed, rowCount, chooseLane) {
  const REACTION = 0.2;
  const longest = Math.max(...Object.values(OBSTACLES).map((o) => o.length));
  const movement = new PlayerMovement();
  const totals = { free: 0, jump: 0, slide: 0, coins: 0, collected: 0 };
  let clearedAt = 0;

  for (const row of planRows(seed, rowCount)) {
    const passable = lanes.filter((lane) => actionIn(row, lane) !== 'block');
    const target = chooseLane(row, passable, movement.lane);
    const action = actionIn(row, target);
    const obstacles = row.obstacles.map((o) => ({ ...o, at: row.at }));
    const coins = row.coins.map((coin) => ({ ...coin, isCollected: false }));
    totals[action] += 1;
    totals.coins += coins.length;
    let acted = false;

    const lastCoin = coins.at(-1)?.at ?? 0;
    const end = Math.max(row.at + longest / 2 + 0.3, lastCoin + 0.3);
    while (movement.distance < end) {
      if (movement.distance > clearedAt + REACTION * movement.speed) {
        while (movement.lane < target) movement.moveRight();
        while (movement.lane > target) movement.moveLeft();
      }
      const lead = (action === 'jump' ? MOVEMENT.jumpDuration / 2 : 0.25) * movement.speed;
      if (!acted && action !== 'free' && row.at - movement.distance <= lead) {
        assert.ok(movement.isGrounded, 'must have landed in time to act again');
        movement[action]();
        acted = true;
      }
      movement.speed = speedAt(movement.distance);
      movement.update(1 / 60);

      const hit = CollisionSystem.findObstacleHit(movement, obstacles);
      assert.ok(!hit, `hit ${hit?.type} at ${row.at.toFixed(1)} m, seed ${seed}`);
      CollisionSystem.forEachCoinTouched(movement, coins, (coin) => {
        coin.isCollected = true;
        totals.collected += 1;
      });
    }
    clearedAt = movement.distance;
  }
  return totals;
}

const furthest = (row, passable, from) =>
  passable.reduce((best, lane) => (Math.abs(lane - from) > Math.abs(best - from) ? lane : best));

test('a bot taking the hardest route never hits anything', () => {
  // Many short runs cover the start and acceleration; one long run, top speed.
  for (let seed = 0; seed < 40; seed += 1) play(seed, 120, furthest);
  const totals = play(1000, 2000, furthest);
  assert.ok(totals.jump > 100 && totals.slide > 100 && totals.free > 100);
});

test('following the coins is safe and collects every one', () => {
  const followCoins = (row, passable, from) => row.coins[0]?.lane ?? furthest(row, passable, from);
  for (let seed = 0; seed < 20; seed += 1) {
    const totals = play(seed, 200, followCoins);
    assert.ok(totals.coins > 500);
    assert.equal(totals.collected, totals.coins);
  }
});
