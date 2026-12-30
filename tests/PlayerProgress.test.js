import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHARACTERS, ITEMS, KRAMAS } from '../src/config/catalog.js';
import { PlayerProgress } from '../src/progress/PlayerProgress.js';
import { SaveManager } from '../src/progress/SaveManager.js';

const KEY = 'phnom-penh-runner:save';

function memoryStorage(initial) {
  const values = new Map(initial === undefined ? [] : [[KEY, initial]]);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

const open = (storage) => new PlayerProgress(new SaveManager(storage));
const [dara, sophea] = CHARACTERS;

test('a new player owns only the free items', () => {
  const progress = open(memoryStorage());
  assert.deepEqual([progress.coins, progress.bestScore], [0, 0]);
  assert.deepEqual(progress.look, { character: dara, krama: KRAMAS[0] });
  assert.deepEqual(ITEMS.filter((item) => progress.owns(item)), [dara, KRAMAS[0]]);
});

test('progress survives reopening the game', () => {
  const storage = memoryStorage();
  const progress = open(storage);
  assert.equal(progress.recordRun({ score: 900, distance: 700.9, coins: 200 }), true);
  assert.equal(progress.recordRun({ score: 300, distance: 200, coins: 5 }), false);
  assert.equal(progress.buy(sophea), true);

  const reopened = open(storage);
  assert.equal(reopened.coins, 205 - sophea.price);
  assert.equal(reopened.bestScore, 900);
  assert.equal(reopened.data.bestDistance, 700);
  assert.equal(reopened.look.character, sophea);
});

test('buying needs enough coins and works once', () => {
  const progress = open(memoryStorage());
  progress.recordRun({ score: 1, distance: 1, coins: sophea.price - 1 });
  assert.equal(progress.buy(sophea), false);
  assert.equal(progress.wear(sophea), false);
  progress.recordRun({ score: 1, distance: 1, coins: 1 });
  assert.equal(progress.buy(sophea), true);
  assert.equal(progress.coins, 0);
  assert.equal(progress.buy(sophea), false);
});

test('damaged or strange saves never break the game', () => {
  const damaged = [
    '{broken',
    'null',
    '42',
    '[]',
    '{"coins":-5,"bestScore":"x","owned":"all","character":"nobody","krama":7}',
    '{"coins":1e999,"owned":["sophea-typo",null],"character":"malis"}',
  ];
  for (const text of damaged) {
    const progress = open(memoryStorage(text));
    assert.deepEqual([progress.coins, progress.bestScore], [0, 0], text);
    assert.deepEqual(progress.look, { character: dara, krama: KRAMAS[0] }, text);
  }
});

test('the game works without storage', () => {
  const full = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  for (const storage of [null, full]) {
    const progress = open(storage);
    progress.recordRun({ score: 10, distance: 10, coins: 10 });
    assert.equal(progress.coins, 10);
  }
});

test('catalog ids are unique', () => {
  assert.equal(new Set(ITEMS.map(({ id }) => id)).size, ITEMS.length);
});
