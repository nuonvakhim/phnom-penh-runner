import assert from 'node:assert/strict';
import { test } from 'node:test';
import { encodeWav, renderSound, SAMPLE_RATE, SOUND_NAMES } from '../src/audio/synth.js';
import { SOUNDS } from '../src/config/audio.js';

test('every configured sound can be generated', () => {
  assert.deepEqual([...SOUND_NAMES].sort(), Object.keys(SOUNDS).sort());
});

test('sounds are audible, never distort and end without a click', () => {
  for (const name of SOUND_NAMES) {
    const samples = renderSound(name);
    let peak = 0;
    let energy = 0;
    for (const value of samples) {
      assert.ok(Number.isFinite(value), name);
      peak = Math.max(peak, Math.abs(value));
      energy += value * value;
    }
    assert.ok(peak > 0.9 && peak <= 1, `${name} peak ${peak}`);
    assert.ok(Math.sqrt(energy / samples.length) > 0.03, `${name} is too quiet`);
    if (name !== 'music') assert.ok(Math.abs(samples.at(-1)) < 0.02, `${name} ends abruptly`);
  }
});

test('the music loops without a jump', () => {
  const samples = renderSound('music');
  let largestStep = 0;
  for (let i = 1; i < samples.length; i += 1) {
    largestStep = Math.max(largestStep, Math.abs(samples[i] - samples[i - 1]));
  }
  assert.ok(Math.abs(samples[0] - samples.at(-1)) <= largestStep);
  assert.ok(samples.length / SAMPLE_RATE > 25);
});

test('WAV files have a correct header', () => {
  const view = new DataView(encodeWav(new Float32Array([0, 1, -1])));
  const text = (offset) => String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(offset + i)));
  assert.deepEqual([text(0), text(8), text(36)], ['RIFF', 'WAVE', 'data']);
  assert.equal(view.getUint32(24, true), SAMPLE_RATE);
  assert.equal(view.getUint32(40, true), 6);
  assert.deepEqual([44, 46, 48].map((i) => view.getInt16(i, true)), [0, 32767, -32767]);
});
