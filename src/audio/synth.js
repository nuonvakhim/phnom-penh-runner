/*
 * Generates every sound as plain numbers: no files, browser or audio context
 * needed. Runs in a worker (see synthWorker.js).
 */
export const SAMPLE_RATE = 22050;

const TAU = Math.PI * 2;
const seconds = (length) => new Float32Array(Math.round(length * SAMPLE_RATE));
const midiToHz = (note) => 440 * 2 ** ((note - 69) / 12);

/** Repeatable noise, so sounds are the same on every visit. */
function createNoise(seed = 1) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    return state / 2147483648;
  };
}

/** Adds `voice(t)` to the buffer. Tails wrap to the start, so loops are seamless. */
function add(buffer, start, length, voice) {
  const first = Math.round(start * SAMPLE_RATE);
  const count = Math.round(length * SAMPLE_RATE);
  const fade = Math.min(200, count);
  for (let i = 0; i < count; i += 1) {
    const end = Math.min(1, (count - i) / fade); // Never stop with a click.
    buffer[(first + i) % buffer.length] += voice(i / SAMPLE_RATE) * end;
  }
}

/** Wooden bar struck with a mallet, like a roneat (Khmer xylophone). */
function mallet(buffer, start, note, volume, length = 0.7) {
  const w = TAU * midiToHz(note);
  add(buffer, start, length, (t) => {
    const attack = Math.min(1, t / 0.002);
    return (
      volume *
      attack *
      (Math.sin(w * t) * Math.exp(-6 * t) +
        0.3 * Math.sin(w * 3.93 * t) * Math.exp(-20 * t) +
        0.1 * Math.sin(w * 2.01 * t) * Math.exp(-9 * t))
    );
  });
}

function bass(buffer, start, note, volume, length) {
  const w = TAU * midiToHz(note);
  add(buffer, start, length, (t) => {
    const attack = Math.min(1, t / 0.008);
    return volume * attack * Math.exp(-2.6 * t) * (Math.sin(w * t) + 0.35 * Math.sin(2 * w * t));
  });
}

/** Hand drum: a tone that drops quickly. */
function drum(buffer, start, volume, high = 150, low = 70) {
  let phase = 0;
  add(buffer, start, 0.28, (t) => {
    phase += (TAU * (low + (high - low) * Math.exp(-28 * t))) / SAMPLE_RATE;
    return volume * Math.sin(phase) * Math.exp(-13 * t);
  });
}

function shaker(buffer, start, volume, noise) {
  let previous = 0;
  add(buffer, start, 0.07, (t) => {
    const value = noise();
    const bright = value - previous;
    previous = value;
    return volume * bright * Math.exp(-55 * t);
  });
}

/** Tone that glides from one pitch to another. */
function glide(buffer, start, length, from, to, volume) {
  let phase = 0;
  add(buffer, start, length, (t) => {
    const progress = t / length;
    phase += (TAU * (from + (to - from) * progress)) / SAMPLE_RATE;
    return volume * Math.min(1, t / 0.008) * (1 - progress) * (Math.sin(phase) + 0.2 * Math.sin(3 * phase));
  });
}

/** Rush of air: noise through a gliding low-pass filter. */
function whoosh(buffer, start, length, from, to, volume, noise) {
  let low = 0;
  let lower = 0;
  add(buffer, start, length, (t) => {
    const progress = t / length;
    const cutoff = from + (to - from) * progress;
    const amount = 1 - Math.exp((-TAU * cutoff) / SAMPLE_RATE);
    low += amount * (noise() - low);
    lower += amount * 0.25 * (low - lower);
    return volume * Math.sin(Math.PI * progress ** 0.6) * (low - lower);
  });
}

const EFFECTS = {
  click() {
    const buffer = seconds(0.18);
    mallet(buffer, 0, 79, 1, 0.18);
    return buffer;
  },
  jump() {
    const buffer = seconds(0.22);
    glide(buffer, 0, 0.22, 300, 720, 1);
    return buffer;
  },
  slide() {
    const buffer = seconds(0.42);
    whoosh(buffer, 0, 0.42, 3800, 500, 1, createNoise(3));
    return buffer;
  },
  lane() {
    const buffer = seconds(0.16);
    whoosh(buffer, 0, 0.16, 1200, 3200, 1, createNoise(5));
    return buffer;
  },
  coin() {
    const buffer = seconds(0.4);
    mallet(buffer, 0, 83, 0.7, 0.2);
    mallet(buffer, 0.06, 88, 1, 0.34);
    return buffer;
  },
  crash() {
    const buffer = seconds(0.7);
    drum(buffer, 0, 1.2, 190, 48);
    whoosh(buffer, 0, 0.5, 5200, 200, 1.1, createNoise(7));
    [55, 51, 46].forEach((note, i) => mallet(buffer, 0.14 + i * 0.12, note, 0.45, 0.3));
    return buffer;
  },
  buy() {
    const buffer = seconds(0.75);
    [72, 76, 79, 84].forEach((note, i) => mallet(buffer, i * 0.07, note, 0.8, 0.5));
    return buffer;
  },
  best() {
    const buffer = seconds(1.5);
    [67, 72, 76, 79, 76, 79, 84].forEach((note, i) => mallet(buffer, i * 0.11, note, 0.8, 0.7));
    [72, 76, 84].forEach((note) => mallet(buffer, 0.78, note, 0.5, 0.7));
    return buffer;
  },
  tick() {
    const buffer = seconds(0.2);
    mallet(buffer, 0, 72, 1, 0.2);
    return buffer;
  },
};

/*
 * Background music: an original 16-bar tune on a five-note scale, which is
 * common in Khmer music. Each letter is an eighth note; '.' is a rest.
 */
const TEMPO = 126;
const NOTES = { c: 72, d: 74, e: 76, g: 79, a: 81, C: 84, D: 86, E: 88 };
const MELODY = [
  'g.age.g. a.gedc..', 'e.gae.d. c.dea...', 'g.age.g. C.agede.', 'd.ede.g. c.......',
  'C.CaC.D. E.DCa.g.', 'a.aga.C. a.ged...', 'C.CaC.D. E.DCa.C.', 'D.CaC.a. g.a.....',
];
/** One bass note for each bar. */
const BASS = [48, 45, 48, 45, 48, 43, 43, 48, 45, 41, 41, 43, 45, 41, 43, 43];

function music() {
  const eighth = 60 / TEMPO / 2;
  const bar = eighth * 8;
  const buffer = seconds(bar * BASS.length);
  const noise = createNoise(11);

  MELODY.join(' ').split(' ').forEach((pattern, barIndex) => {
    [...pattern.slice(0, 8)].forEach((letter, step) => {
      if (letter === '.') return;
      const start = barIndex * bar + step * eighth;
      const accent = step % 4 === 0 ? 0.34 : 0.26;
      mallet(buffer, start, NOTES[letter], accent, 0.8);
      mallet(buffer, start, NOTES[letter] - 12, accent * 0.45, 0.8); // Played in octaves.
    });
  });

  BASS.forEach((note, barIndex) => {
    const start = barIndex * bar;
    bass(buffer, start, note, 0.42, eighth * 3);
    bass(buffer, start + eighth * 3, note, 0.3, eighth * 2);
    bass(buffer, start + eighth * 6, note + 7, 0.3, eighth * 2);
    for (const step of [0, 3, 4]) drum(buffer, start + step * eighth, step === 0 ? 0.4 : 0.26);
    drum(buffer, start + 6 * eighth, 0.24, 240, 150);
    for (let step = 0; step < 8; step += 1) {
      shaker(buffer, start + step * eighth, step % 2 ? 0.1 : 0.05, noise);
    }
  });
  return buffer;
}

/** Raises or lowers the whole sound so its loudest point is just below the limit. */
function normalize(buffer) {
  let peak = 0;
  for (const value of buffer) peak = Math.max(peak, Math.abs(value));
  const gain = peak > 0 ? 0.92 / peak : 0;
  for (let i = 0; i < buffer.length; i += 1) buffer[i] *= gain;
  return buffer;
}

export const SOUND_NAMES = [...Object.keys(EFFECTS), 'music'];

/** Returns the samples of a sound, between -1 and 1. */
export const renderSound = (name) => normalize(name === 'music' ? music() : EFFECTS[name]());

/** Wraps samples as a mono 16-bit WAV file. */
export function encodeWav(samples) {
  const bytes = samples.length * 2;
  const file = new ArrayBuffer(44 + bytes);
  const view = new DataView(file);
  const text = (offset, value) => {
    [...value].forEach((letter, i) => view.setUint8(offset + i, letter.charCodeAt(0)));
  };
  text(0, 'RIFF');
  view.setUint32(4, 36 + bytes, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // Uncompressed.
  view.setUint16(22, 1, true); // Mono.
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, bytes, true);
  samples.forEach((value, i) => view.setInt16(44 + i * 2, Math.round(value * 32767), true));
  return file;
}
