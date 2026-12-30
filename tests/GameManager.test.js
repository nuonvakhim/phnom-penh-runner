import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHARACTERS } from '../src/config/catalog.js';
import { CONTINUE, DIFFICULTY, RESUME, SCORE } from '../src/config/constants.js';
import { speedAt } from '../src/core/difficulty.js';
import { GameManager } from '../src/core/GameManager.js';
import { PlayerMovement } from '../src/player/PlayerMovement.js';
import { PlayerProgress } from '../src/progress/PlayerProgress.js';
import { SaveManager } from '../src/progress/SaveManager.js';

/** The real rules with stand-ins for everything that needs a screen. */
function setup({ obstacles = [], coins = [], isStarted = true } = {}) {
  const calls = [];
  const record = (name) => (...args) => {
    calls.push([name, ...args.filter((arg) => typeof arg !== 'object')].join(' '));
  };
  const movement = new PlayerMovement();
  const player = {
    movement,
    handleAction: record('player'),
    reset: () => movement.reset(),
    setLook: (look) => (player.look = look),
  };
  const world = {
    obstacles: {
      active: obstacles,
      removeBefore(at) {
        while (obstacles[0]?.at < at) obstacles.shift();
      },
    },
    coins: { active: coins, collect: (coin) => (coin.isCollected = true) },
    update() {},
    reset: record('world reset'),
  };
  const ui = {
    connect: (progress, handlers) => (ui.handlers = handlers),
    showMenu: record('menu'),
    showRun: record('run'),
    showPause: record('pause'),
    showCountdown: record('countdown'),
    showGameOver: record('game over'),
    goBack: () => false,
    refresh: record('refresh'),
    updateScore() {},
  };
  const storage = new Map();
  const progress = new PlayerProgress(
    new SaveManager({
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    }),
  );
  const camera = { setMode: record('camera') };
  const heard = [];
  const audio = {
    play: (name) => heard.push(name),
    setMusic: (mode) => heard.push(`music ${mode}`),
  };
  const applied = [];
  const onSettings = (settings) => applied.push(settings);
  const manager = new GameManager({ player, world, camera, ui, audio, progress, onSettings });
  if (isStarted) {
    manager.start();
    calls.length = 0;
    heard.length = 0;
  }
  return { manager, movement, calls, heard, applied, ui, player, progress };
}

const run = (manager, seconds, step = 1 / 60) => {
  for (let i = 0; i < Math.round(seconds / step); i += 1) manager.update(step);
};

test('speed rises steadily to its limit', () => {
  const { manager, movement } = setup();
  run(manager, 10);
  assert.ok(Math.abs(movement.speed - (DIFFICULTY.startSpeed + 10 * DIFFICULTY.acceleration)) < 0.01);
  run(manager, 200);
  assert.equal(movement.speed, DIFFICULTY.maxSpeed);
  assert.equal(speedAt(1e9), DIFFICULTY.maxSpeed);
});

test('score counts metres and coins', () => {
  const coins = [5, 6, 7].map((at) => ({ lane: 1, at, y: 0.9, isCollected: false }));
  coins.push({ lane: 0, at: 8, y: 0.9, isCollected: false }); // Another lane.
  const { manager } = setup({ coins });
  run(manager, 2);
  assert.equal(manager.score.coins, 3);
  const metres = Math.floor(manager.score.distance);
  assert.equal(manager.score.score, metres * SCORE.perMetre + 3 * SCORE.perCoin);
});

test('hitting an obstacle ends the run once and freezes the score', () => {
  const { manager, calls } = setup({ obstacles: [{ type: 'tukTuk', lane: 1, at: 20 }] });
  run(manager, 3);
  assert.equal(manager.state, 'gameOver');
  assert.deepEqual(calls, ['game over true true']);
  assert.ok(manager.score.distance > 17.5 && manager.score.distance < 19);
  manager.handleAction('left');
  assert.deepEqual(calls, ['game over true true'], 'controls are off after a crash');
});

test('slow frames at top speed cannot skip through a thin obstacle', () => {
  for (let offset = 0; offset < 2.4; offset += 0.1) {
    const obstacles = [{ type: 'barrier', lane: 1, at: 5010 + offset }];
    const { manager, movement } = setup({ obstacles });
    movement.distance = 5000;
    run(manager, 1, 0.1);
    assert.equal(manager.state, 'gameOver');
  }
});

test('starts in the menu, where nothing moves', () => {
  const { manager, movement, calls } = setup({ isStarted: false });
  assert.deepEqual(calls, ['world reset', 'camera menu', 'menu']);
  run(manager, 2);
  assert.deepEqual([manager.state, movement.distance], ['menu', 0]);
  assert.equal(manager.handleAction('left'), false);
});

test('pausing freezes the run and resuming counts down first', () => {
  const { manager, movement, calls } = setup();
  run(manager, 1);
  const { distance } = movement;
  manager.handleAction('pause');
  assert.equal(manager.handleAction('left'), false);
  run(manager, 5);
  assert.equal(movement.distance, distance);

  manager.handleAction('pause');
  assert.equal(manager.state, 'countdown');
  run(manager, RESUME.steps * RESUME.stepTime - 0.1);
  assert.equal(movement.distance, distance);
  run(manager, 0.3);
  assert.equal(manager.state, 'running');
  assert.ok(movement.distance > distance);
  assert.equal(calls.at(-1), 'countdown 0');
});

test('pausing during the countdown works, and pausing elsewhere does nothing', () => {
  const { manager } = setup();
  manager.pause();
  manager.resume();
  assert.equal(manager.pause(), true);
  assert.equal(manager.state, 'paused');
  manager.showMenu();
  assert.equal(manager.pause(), false);
  assert.equal(manager.state, 'menu');
});

test('restarting works only after a crash or a pause', () => {
  const { manager, movement, calls } = setup();
  assert.equal(manager.start(), false);
  run(manager, 1);
  manager.endRun();
  calls.length = 0;
  manager.start();
  assert.equal(manager.state, 'running');
  assert.deepEqual([movement.distance, manager.score.score], [0, 0]);
  assert.deepEqual(calls, ['world reset', 'camera run', 'run']);
});

test('coins are banked exactly once, after a crash or when giving up', () => {
  const coins = () => [{ lane: 1, at: 5, y: 0.9, isCollected: false }];
  for (const leave of ['start', 'showMenu']) {
    const { manager, progress } = setup({ coins: coins() });
    run(manager, 1);
    manager.pause();
    assert.equal(progress.coins, 0);
    manager[leave]();
    assert.equal(progress.coins, 1);
  }
  const { manager, progress } = setup({ coins: coins() });
  run(manager, 1);
  manager.endRun();
  manager.showMenu();
  assert.equal(progress.coins, 1);
  assert.ok(progress.bestScore > 0);
});

test('a run goes on once after a crash, at the same place with the same score', () => {
  const obstacles = [20, 21, 30, 90, 200].map((at) => ({ type: 'tukTuk', lane: 1, at }));
  const coins = [5, 6].map((at) => ({ lane: 1, at, y: 0.9, isCollected: false }));
  const { manager, movement, calls } = setup({ obstacles, coins });
  assert.equal(manager.continueRun(), false, 'not without a crash');
  run(manager, 3);
  const { distance } = movement;
  const { score } = manager.score;
  calls.length = 0;

  assert.equal(manager.handleAction('confirm'), true);
  assert.deepEqual([manager.state, manager.isFrozen, movement.isCrashed], ['countdown', false, false]);
  assert.deepEqual(calls, ['run', 'countdown 3'], 'the world is not built again');
  assert.equal(manager.handleAction('left'), false);
  run(manager, RESUME.steps * RESUME.stepTime - 0.1);
  assert.deepEqual([movement.distance, manager.score.score], [distance, score]);
  assert.ok(obstacles[0].at >= distance + movement.speed * CONTINUE.clearTime);

  run(manager, 0.2 + CONTINUE.clearTime);
  assert.equal(manager.state, 'running');
  assert.ok(manager.score.score > score);

  run(manager, 10);
  assert.equal(manager.state, 'gameOver');
  assert.equal(calls.at(-1), 'game over true false');
  assert.equal(manager.continueRun(), false, 'only once');
  manager.handleAction('confirm');
  assert.deepEqual([manager.state, movement.distance], ['running', 0]);
  manager.endRun();
  assert.equal(manager.canContinue, true, 'every run has its own continue');
});

test('a crash in the air continues on the ground', () => {
  const { manager, movement } = setup();
  movement.jump();
  run(manager, 0.2);
  manager.endRun();
  manager.continueRun();
  assert.deepEqual([movement.y, movement.isGrounded], [0, true]);
  run(manager, RESUME.steps * RESUME.stepTime + 0.1);
  movement.jump();
  assert.equal(movement.isGrounded, false);
});

test('coins count once when a run is continued', () => {
  const coin = (at) => ({ lane: 1, at, y: 0.9, isCollected: false });
  for (const finish of ['crash', 'give up']) {
    const { manager, progress } = setup({ coins: [coin(5), coin(6), coin(25)] });
    run(manager, 1);
    manager.endRun();
    assert.equal(progress.coins, 2, 'saved at once, in case the page is closed');
    manager.continueRun();
    run(manager, RESUME.steps * RESUME.stepTime + 2);
    if (finish === 'crash') manager.endRun();
    else manager.pause();
    manager.showMenu();
    assert.equal(progress.coins, 3);
    assert.ok(progress.data.bestDistance > 25);
  }
});

test('pausing while getting up works like any other pause', () => {
  const { manager, movement } = setup();
  run(manager, 1);
  manager.endRun();
  manager.continueRun();
  assert.equal(manager.pause(), true);
  assert.equal(manager.isFrozen, true);
  manager.resume();
  assert.equal(manager.isFrozen, true);
  const { distance } = movement;
  run(manager, RESUME.steps * RESUME.stepTime + 0.5);
  assert.equal(manager.state, 'running');
  assert.ok(movement.distance > distance);
});

test('previewing an item does not wear it', () => {
  const { manager, ui, player, progress } = setup();
  manager.showMenu();
  const sophea = CHARACTERS[1];
  ui.handlers.preview(sophea);
  assert.equal(player.look.character, sophea);
  ui.handlers.buy(sophea); // Not enough coins.
  assert.equal(progress.owns(sophea), false);
  manager.start();
  assert.equal(player.look.character, CHARACTERS[0]);
});

test('sounds follow what really happens', () => {
  const coins = [5, 6].map((at) => ({ lane: 1, at, y: 0.9, isCollected: false }));
  const { manager, movement, heard } = setup({ coins });
  movement.jump();
  movement.jump(); // Too early to count.
  run(manager, 0.2);
  assert.deepEqual(heard, ['jump']);
  run(manager, 0.7);
  assert.deepEqual(heard, ['jump', 'coin', 'coin']);
  heard.length = 0;
  manager.pause();
  manager.resume();
  run(manager, RESUME.steps * RESUME.stepTime + 0.05);
  assert.deepEqual(heard, ['music off', 'tick', 'tick', 'tick', 'music full']);
  heard.length = 0;
  manager.endRun();
  assert.deepEqual(heard, ['crash', 'best', 'music quiet']);
});

test('mute works in every state and is remembered', () => {
  const { manager, applied, progress } = setup();
  assert.equal(applied.length, 1, 'saved settings apply at the start');
  manager.handleAction('mute');
  assert.equal(applied.at(-1).isMuted, true);
  manager.pause();
  manager.handleAction('mute');
  assert.equal(progress.settings.isMuted, false);
  assert.equal(manager.state, 'paused');
});
