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

/** Bright electronic pluck. */
function pluck(buffer, start, note, volume, length = 0.45) {
  const w = TAU * midiToHz(note);
  add(buffer, start, length, (t) => {
    const attack = Math.min(1, t / 0.004);
    const bright = Math.exp(-9 * t);
    const wave = Math.sin(w * t) + 0.5 * bright * Math.sin(2 * w * t) + 0.33 * bright * Math.sin(3 * w * t);
    return volume * attack * Math.exp(-4.5 * t) * wave;
  });
}

/** Soft bamboo flute, like a khloy: breathes in slowly and trembles a little. */
function flute(buffer, start, note, volume, length = 0.8) {
  const w = TAU * midiToHz(note);
  add(buffer, start, length, (t) => {
    const envelope = Math.min(1, t / 0.06, (length - t) / 0.3);
    const phase = w * t + 0.12 * Math.sin(TAU * 5 * t) * Math.min(1, t / 0.3);
    return volume * envelope * (Math.sin(phase) + 0.22 * Math.sin(2 * phase) + 0.08 * Math.sin(3 * phase));
  });
}

/** Large bronze gong that rings for a long time. */
function gong(buffer, start, volume) {
  add(buffer, start, 3.5, (t) => {
    const low = Math.sin(TAU * 98 * t) * Math.exp(-1.1 * t);
    const high = 0.4 * Math.sin(TAU * 163 * t) * Math.exp(-2 * t) + 0.25 * Math.sin(TAU * 271 * t) * Math.exp(-3.5 * t);
    return volume * Math.min(1, t / 0.02) * (low + high);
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

/** Small hand cymbals, like the chhing that keeps time in Khmer music. */
function cymbal(buffer, start, volume) {
  add(buffer, start, 0.32, (t) => {
    const ring = Math.sin(TAU * 2637 * t) + 0.6 * Math.sin(TAU * 3951 * t) + 0.4 * Math.sin(TAU * 5920 * t);
    return volume * Math.min(1, t / 0.001) * ring * Math.exp(-14 * t);
  });
}

/*
 * Background music: original 16-bar tunes on five-note scales, which are
 * common in Khmer music. Each letter is an eighth note; '.' is a rest. There is
 * one bass note for each bar. `drums` are the steps of the low drum in a bar.
 */
const TUNES = {
  /** Relaxed and bright. */
  riverside: {
    tempo: 126,
    notes: { c: 72, d: 74, e: 76, g: 79, a: 81, C: 84, D: 86, E: 88 },
    melody: [
      'g.age.g. a.gedc..', 'e.gae.d. c.dea...', 'g.age.g. C.agede.', 'd.ede.g. c.......',
      'C.CaC.D. E.DCa.g.', 'a.aga.C. a.ged...', 'C.CaC.D. E.DCa.C.', 'D.CaC.a. g.a.....',
    ],
    bass: [48, 45, 48, 45, 48, 43, 43, 48, 45, 41, 41, 43, 45, 41, 43, 43],
    drums: [0, 3, 4],
  },
  /** Faster, in a minor mood, with cymbals: the bustle of the market. */
  centralMarket: {
    tempo: 142,
    notes: { a: 69, c: 72, d: 74, e: 76, g: 79, A: 81, C: 84, D: 86 },
    melody: [
      'a.ceg.e. dcd.a.c.', 'c.deg.A. ged.e...', 'a.ceg.e. A.gedcd.', 'e.dcd.c. a.....cd',
      'A.AgA.C. DCAge.g.', 'g.geg.A. CAg.e...', 'A.AgA.C. DCA.C.D.', 'C.Age.d. c.a.....',
    ],
    bass: [45, 45, 48, 43, 45, 48, 43, 45, 41, 41, 43, 48, 41, 43, 45, 45],
    drums: [0, 2, 3, 5],
    hasCymbals: true,
  },
  /** Slow and calm, with room between the notes: morning at the temple hill. */
  watPhnom: {
    tempo: 104,
    notes: { f: 65, g: 67, a: 69, c: 72, d: 74, F: 77, G: 79, A: 81 },
    melody: [
      'c...d.c. a...g...', 'a.c.d... c.......', 'c...d.F. d...c...', 'a.g.a... g.......',
      'F...G.F. d...c...', 'd.F.G... F.......', 'A...G.F. d.c.a...', 'g.a.c.a. f.......',
    ],
    bass: [41, 41, 46, 41, 41, 46, 48, 48, 46, 41, 46, 41, 41, 46, 48, 41],
    drums: [0],
    hasCymbals: true,
  },
  /** City lights: a steady dance beat with an electronic lead. */
  kohPich: {
    tempo: 118,
    notes: { a: 69, c: 72, d: 74, e: 76, g: 79, A: 81, C: 84, D: 86, E: 88 },
    melody: [
      'a..c..e. d.c.a...', 'a..c..e. g.e.d...', 'a..c..e. A.g.e...', 'd..e..g. e.......',
      'A..g..e. A.C.A...', 'g..e..d. e.g.e...', 'A..C..D. E.D.C.A.', 'g..e..d. a.......',
    ],
    bass: [45, 41, 45, 48, 45, 41, 43, 45, 41, 45, 48, 43, 41, 43, 48, 45],
    drums: [0, 2, 4, 6],
    lead: pluck,
  },
  /** Slow and ceremonial, with a flute and a gong: sunrise at the temple. */
  angkor: {
    tempo: 88,
    notes: { d: 62, e: 64, g: 67, a: 69, b: 71, D: 74, E: 76, G: 79 },
    melody: [
      'd...e.g. a.......', 'b.a.g.e. g.......', 'a...b.D. b.a.g...', 'e.g.a.g. d.......',
      'D...E.D. b...a...', 'b.D.E... D.......', 'G...E.D. b.a.b...', 'a.g.e.g. d.......',
    ],
    bass: [38, 45, 43, 43, 38, 43, 40, 38, 43, 45, 43, 38, 43, 40, 45, 38],
    drums: [0, 4],
    hasCymbals: true,
    hasGong: true,
    lead: flute,
  },
  /** Holiday mood: a happy tune with strummed chords off the beat. */
  kohRong: {
    tempo: 112,
    notes: { g: 67, a: 69, c: 72, d: 74, e: 76, G: 79, A: 81, C: 84 },
    melody: [
      'e.Ge.dc. d.e.c...', 'e.Ge.dc. a.c.g...', 'c.de.G.A G.e.d...', 'e.dc.a.g c.......',
      'A.CA.G.e G.A.G...', 'e.Ge.d.c d.e.d...', 'A.CA.G.e G.e.c...', 'd.ec.a.g c.......',
    ],
    bass: [48, 43, 48, 41, 48, 43, 41, 48, 41, 48, 48, 43, 41, 48, 43, 48],
    drums: [0, 3, 6],
    hasStrums: true,
  },
};

function music({
  tempo,
  notes,
  melody,
  bass: bassNotes,
  drums,
  hasCymbals = false,
  hasGong = false,
  hasStrums = false,
  lead = mallet,
}) {
  const eighth = 60 / tempo / 2;
  const bar = eighth * 8;
  const buffer = seconds(bar * bassNotes.length);
  const noise = createNoise(11);

  melody.join(' ').split(' ').forEach((pattern, barIndex) => {
    [...pattern.slice(0, 8)].forEach((letter, step) => {
      if (letter === '.') return;
      const start = barIndex * bar + step * eighth;
      const accent = step % 4 === 0 ? 0.34 : 0.26;
      lead(buffer, start, notes[letter], accent, 0.8);
      lead(buffer, start, notes[letter] - 12, accent * 0.45, 0.8); // Played in octaves.
    });
  });

  bassNotes.forEach((note, barIndex) => {
    const start = barIndex * bar;
    bass(buffer, start, note, 0.42, eighth * 3);
    bass(buffer, start + eighth * 3, note, 0.3, eighth * 2);
    bass(buffer, start + eighth * 6, note + 7, 0.3, eighth * 2);
    for (const step of drums) drum(buffer, start + step * eighth, step === 0 ? 0.4 : 0.26);
    drum(buffer, start + 6 * eighth, 0.24, 240, 150);
    for (let step = 0; step < 8; step += 1) {
      shaker(buffer, start + step * eighth, step % 2 ? 0.1 : 0.05, noise);
    }
    if (hasGong && barIndex % 4 === 0) gong(buffer, start, 0.3);
    if (hasStrums) {
      for (const step of [2, 6]) {
        // Open chord, one string after the other like a ukulele.
        [24, 31, 36].forEach((up, string) => pluck(buffer, start + step * eighth + string * 0.014, note + up, 0.13, 0.22));
      }
    }
    if (hasCymbals) for (const step of [2, 6]) cymbal(buffer, start + step * eighth, 0.05);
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

export const EFFECT_NAMES = Object.keys(EFFECTS);
export const TUNE_NAMES = Object.keys(TUNES);

/** Returns the samples of an effect or a tune, between -1 and 1. */
export const renderSound = (name) =>
  normalize(name in TUNES ? music(TUNES[name]) : EFFECTS[name]());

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
