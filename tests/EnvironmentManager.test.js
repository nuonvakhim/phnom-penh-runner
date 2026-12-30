import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MeshLambertMaterial } from 'three';
import { WORLD } from '../src/config/constants.js';
import { buildModels, describe } from '../src/environment/buildEnvironment.js';
import { ENVIRONMENTS, ENVIRONMENT_TIMING } from '../src/environment/EnvironmentConfig.js';
import { EnvironmentLoader } from '../src/environment/EnvironmentLoader.js';
import { EnvironmentManager } from '../src/environment/EnvironmentManager.js';
import { environmentModules } from '../src/environment/environments/index.js';
import { WorldGenerator } from '../src/world/WorldGenerator.js';

const definitions = {};
for (const [id, load] of Object.entries(environmentModules)) definitions[id] = (await load()).default;
const market = definitions.centralMarket;
const BUILT = ENVIRONMENTS.filter(({ isBuilt }) => isBuilt);
const BORDER = ENVIRONMENTS[1].from;
const STEP = 0.4; // Metres per frame at top speed.

/** The real world and models; only the worker and the light are stand-ins. */
function setup({ build, environments = ENVIRONMENTS } = {}) {
  const events = [];
  const blends = [];
  const models = new Set();
  const disposed = new Set();
  const watch = (geometry) => {
    models.add(geometry);
    geometry.addEventListener('dispose', () => disposed.add(geometry));
  };
  const loads = [];
  const direct = (id, skip, onMessage) => {
    onMessage({ description: describe(definitions[id]) });
    for (const model of buildModels(definitions[id], skip)) {
      watch(model.geometry);
      onMessage(model);
    }
    onMessage({ isDone: true });
    return () => {};
  };
  const loader = new EnvironmentLoader((id, skip, onMessage) => {
    loads.push({ id, skip });
    return (build ?? direct)(id, skip, onMessage, direct);
  });
  const manager = new EnvironmentManager(
    {
      material: new MeshLambertMaterial(),
      transition: { show: (from, to, progress) => blends.push([from.entry.id, to.entry.id, progress]) },
      onEnter: ({ id }, { isStart }) => events.push(`enter ${id}${isStart ? ' at start' : ''}`),
      onLoad: ({ id }) => events.push(`load ${id}`),
      onUnload: ({ id }) => events.push(`unload ${id}`),
    },
    { environments, loader },
  );
  const world = new WorldGenerator(manager, new MeshLambertMaterial());
  world.reset();

  let distance = 0;
  const runTo = (end, onFrame = () => {}) => {
    while (distance < end) {
      distance += STEP;
      world.update(distance, 1 / 60);
      onFrame(distance);
    }
  };
  const restart = () => {
    distance = 0;
    world.reset();
  };
  const alive = () => [...models].filter((geometry) => !disposed.has(geometry)).length;
  return { manager, world, loader, loads, events, blends, disposed, models, alive, runTo, restart };
}

/** Which environment a street segment shows. */
const shownBy = (manager, { street }) =>
  manager.zones.find(({ assets }) => assets.street === street.geometry)?.assets.entry.id;

test('the list is in order, long enough to load each place, and matches the modules', () => {
  ENVIRONMENTS.forEach(({ from }, i) => {
    if (i === 0) assert.equal(from, 0);
    else assert.ok(from - ENVIRONMENTS[i - 1].from > ENVIRONMENT_TIMING.loadAhead);
  });
  assert.deepEqual(BUILT.slice(1).map(({ id }) => id), Object.keys(environmentModules));
  const { blendAfter, unloadBehind } = ENVIRONMENT_TIMING;
  assert.ok(unloadBehind > blendAfter);
  assert.ok(unloadBehind > WORLD.keepBehind + WORLD.segmentLength);
});

test('Central Market begins at its distance, one step at a time', () => {
  const { manager, events, runTo } = setup();
  const loadAt = BORDER - ENVIRONMENT_TIMING.loadAhead;
  runTo(loadAt - 1);
  assert.deepEqual(events, ['load riverside', 'enter riverside at start']);
  runTo(loadAt + 1);
  assert.equal(events.at(-1), 'load centralMarket');
  runTo(BORDER - 0.5);
  assert.equal(manager.active.assets.entry.id, 'riverside');
  runTo(BORDER + 0.5);
  assert.equal(manager.active.assets.entry.id, 'centralMarket');
  runTo(ENVIRONMENTS[2].from - 1);
  assert.equal(events.filter((event) => event === 'enter centralMarket').length, 1);
});

test('the street stays whole and every segment belongs to one place', () => {
  const { manager, world, runTo } = setup();
  runTo(BORDER + 400, (distance) => {
    const { segments } = world.road;
    for (let i = 1; i < segments.length; i += 1) {
      assert.equal(segments[i].start - segments[i - 1].start, WORLD.segmentLength, 'gap or duplicate');
    }
    assert.ok(segments[0].start <= distance - 7, 'street missing behind the camera');
    assert.ok(segments.at(-1).start + WORLD.segmentLength >= distance + WORLD.visibleAhead);
    for (const segment of segments) {
      const isMarket = segment.start + WORLD.segmentLength / 2 >= BORDER;
      assert.equal(shownBy(manager, segment), isMarket ? 'centralMarket' : 'riverside');
    }
  });
});

test('obstacles belong to the place they stand in, and freed models are never kept', () => {
  const { manager, world, disposed, runTo, restart } = setup();
  const seen = { riverside: new Set(), centralMarket: new Set() };
  const check = () => {
    for (const { at, type } of world.obstacles.active) {
      const { assets } = manager.zoneAt(at);
      assert.ok(type in assets.obstacles, `${type} at ${at}`);
      assert.equal(assets.entry.id, at >= BORDER ? 'centralMarket' : 'riverside');
      seen[assets.entry.id].add(type);
    }
    // Hidden meshes count too: they would keep the model in memory.
    world.object.traverse(({ geometry }) => {
      assert.ok(!geometry || !disposed.has(geometry), 'a freed model is still in use');
    });
  };
  runTo(ENVIRONMENTS[2].from - WORLD.visibleAhead - 60, check);
  assert.deepEqual([...seen.centralMarket].sort(), Object.keys(market.obstacles).sort());
  assert.equal(seen.riverside.size, 5);
  restart();
  check();
});

test('the landmark is announced by an open stretch and never by chance', () => {
  const { manager, world, runTo } = setup();
  const { landmark, right } = definitions.watPhnom;
  const { from } = BUILT.find(({ id }) => id === 'watPhnom');
  let landmarks = 0;
  runTo(from + 900, () => {
    const { segments } = world.road;
    segments.forEach(({ sides }, i) => {
      const assets = manager.zones.find((zone) => zone.assets.entry.id === 'watPhnom')?.assets;
      if (!assets || i === 0 || sides[1].geometry !== assets.landmark.geometry) return;
      landmarks += 1;
      const { geometries } = assets.sides.right;
      assert.equal(geometries.length, right.length);
      const before = (steps) => geometries.indexOf(segments[i - steps]?.sides[1].geometry);
      assert.equal(before(1), landmark.approach);
      if (i > 1) assert.notEqual(before(2), landmark.approach, 'shown twice in a row');
    });
  });
  assert.ok(landmarks > 0);
});

test('a long run visits every place at its distance and frees the ones behind', () => {
  const { manager, world, loader, events, disposed, runTo, restart } = setup();
  const entered = {};
  const seen = {};
  const end = BUILT.at(-1).from + 1500;
  runTo(end, (distance) => {
    const { id } = manager.active.assets.entry;
    entered[id] ??= distance;
    assert.ok(loader.loaded.size <= 3, 'at most the first, the current and the next place');

    const { segments } = world.road;
    segments.forEach((segment, i) => {
      if (i > 0) assert.equal(segment.start - segments[i - 1].start, WORLD.segmentLength);
      const expected = BUILT.findLast(({ from }) => segment.start + WORLD.segmentLength / 2 >= from);
      assert.equal(shownBy(manager, segment), (expected ?? BUILT[0]).id);
    });
    for (const { at, type } of world.obstacles.active) {
      const place = BUILT.findLast(({ from }) => at >= from).id;
      assert.equal(manager.zoneAt(at).assets.entry.id, place);
      (seen[place] ??= new Set()).add(type);
    }
    world.object.traverse(({ geometry }) => assert.ok(!geometry || !disposed.has(geometry)));
  });

  for (const { id, from } of BUILT) {
    assert.ok(entered[id] >= from && entered[id] < from + 2 * STEP, `${id} began at ${entered[id]}`);
    if (id in definitions) {
      assert.deepEqual([...seen[id]].sort(), Object.keys(definitions[id].obstacles).sort());
    }
  }
  assert.deepEqual(
    events.filter((event) => event.startsWith('unload')),
    BUILT.slice(1, -1).map(({ id }) => `unload ${id}`),
  );
  restart();
  assert.equal(loader.loaded.size, 1);
  assert.equal(manager.active.assets, manager.home);
});

test('light and sky blend smoothly around the border', () => {
  const { blends, runTo } = setup();
  runTo(BORDER - ENVIRONMENT_TIMING.blendBefore - 5);
  assert.ok(blends.every(([from, to]) => from === 'riverside' && to === 'riverside'));
  blends.length = 0;
  runTo(BORDER + ENVIRONMENT_TIMING.unloadBehind + 5);
  let last = 0;
  for (const [, to, progress] of blends.filter(([, to]) => to === 'centralMarket')) {
    assert.ok(progress >= last && progress - last < 0.02, `${to} jumped from ${last} to ${progress}`);
    last = progress;
  }
  assert.equal(last, 1);
  assert.deepEqual(blends.at(-1), ['centralMarket', 'centralMarket', 1]);
});

test('models are uploaded one per frame', () => {
  const { manager, runTo } = setup();
  let uploads = 0;
  runTo(BORDER - 300, () => {
    if (manager.object.visible) uploads += 1;
  });
  assert.equal(manager.upcoming.status, 'ready');
  assert.equal(uploads, manager.upcoming.allGeometries.length - 3, 'motorbikes were loaded already');
  assert.equal(manager.object.visible, false);
});

test('repeated runs free everything they loaded', () => {
  const { loader, manager, loads, events, alive, disposed, runTo, restart } = setup();
  const home = manager.home.allGeometries;
  for (let run = 0; run < 12; run += 1) {
    // Give up while loading, just before, just after and long after the border.
    runTo(BORDER + [-599, -590, -100, 5, 60, 350][run % 6]);
    assert.ok(loader.loaded.size <= 2, 'at most the first, and one other place');
    restart();
    assert.equal(loader.loaded.size, 1);
    assert.equal(alive(), 0, `run ${run} left models behind`);
    assert.equal(loader.shared.size, 5);
  }
  assert.equal(loads.length, 12);
  assert.deepEqual(loads[0].skip.includes('motorbike'), true, 'shared models are reused');
  assert.equal(events.filter((event) => event === 'unload centralMarket').length, 12);
  assert.ok(home.every((geometry) => !disposed.has(geometry)));
});

test('a slow download delays the next place instead of stopping the run', () => {
  let finish;
  const { manager, events, world, runTo } = setup({
    build: (id, skip, onMessage, direct) => {
      finish = () => direct(id, skip, onMessage);
      return () => {};
    },
  });
  runTo(BORDER + 300);
  assert.equal(manager.active.assets.entry.id, 'riverside');
  finish();
  runTo(BORDER + 700);
  assert.equal(events.at(-1), 'enter centralMarket');
  const [zone] = manager.zones;
  assert.ok(zone.from > BORDER + 300 && zone.from % WORLD.segmentLength === 0);
  assert.ok(world.obstacles.active.every(({ type }) => type in market.obstacles));
});

test('failed downloads are tried three times, then the current place goes on', () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    const { manager, loads, runTo, restart } = setup({
      build: (id, skip, onMessage) => {
        onMessage({ error: 'offline' });
        return () => {};
      },
    });
    runTo(ENVIRONMENTS[2].from - ENVIRONMENT_TIMING.loadAhead - 1);
    assert.equal(loads.length, ENVIRONMENT_TIMING.maxAttempts);
    assert.equal(manager.active.assets.entry.id, 'riverside');
    restart();
    runTo(BORDER);
    assert.ok(loads.length > ENVIRONMENT_TIMING.maxAttempts, 'a new run tries again');
  } finally {
    console.warn = warn;
  }
});

test('models that arrive after a restart are thrown away', () => {
  let send;
  let isCancelled = false;
  const { loader, alive, runTo, restart } = setup({
    build: (id, skip, onMessage, direct) => {
      send = () => direct(id, skip, onMessage);
      return () => (isCancelled = true);
    },
  });
  runTo(BORDER - 500);
  restart();
  assert.ok(isCancelled);
  send();
  assert.equal(alive(), 0);
  assert.equal(loader.loaded.size, 1);
});

test('distances are configurable', () => {
  const environments = ENVIRONMENTS.map((entry, i) => ({ ...entry, from: i * 900 }));
  const { manager, runTo } = setup({ environments });
  runTo(899);
  assert.equal(manager.active.assets.entry.id, 'riverside');
  runTo(901);
  assert.equal(manager.active.assets.entry.id, 'centralMarket');
  runTo(8000); // Places that are not built yet are skipped.
  assert.equal(manager.active.assets.entry.id, BUILT.at(-1).id);
});

test('dispose frees the first place too', () => {
  const { manager, world, loader } = setup();
  let freed = 0;
  const models = manager.home.allGeometries;
  for (const geometry of models) geometry.addEventListener('dispose', () => (freed += 1));
  world.dispose();
  manager.dispose();
  assert.deepEqual([freed, loader.loaded.size, loader.shared.size], [models.length, 0, 0]);
});
