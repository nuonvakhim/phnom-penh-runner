import { Howl, Howler } from 'howler';
import { COIN_STREAK, MUSIC, MUSIC_FADE, QUIET_MUSIC, SOUNDS } from '../config/audio.js';

const createHowl = (src, { volume }, options) =>
  new Howl({ src: [src], format: src.startsWith('blob:') ? ['wav'] : undefined, volume, ...options });

/**
 * Plays sounds and music with Howler. If audio is not available, every call is
 * harmless and the game stays silent.
 */
export class AudioManager {
  constructor() {
    this.sounds = {};
    /** Wanted tunes by name; null until the sound exists. */
    this.music = new Map();
    /** Tunes that are fading out. */
    this.fading = new Set();
    this.workers = new Set();
    /** Tune of the current environment. */
    this.track = null;
    this.isUnlocked = false;
    this.isHidden = false;
    this.settings = { isMuted: false, hasMusic: true };
    /** 'off', 'quiet' or 'full'. */
    this.musicMode = 'off';
    this.coinPitch = 1;
    this.lastCoinTime = -Infinity;
  }

  /**
   * Browsers allow sound only after a tap, click or key press, so nothing is
   * created before the first one. Call this from that event.
   */
  unlock() {
    if (this.isUnlocked) return;
    this.isUnlocked = true;
    // Phones only allow an audio context made during the player's gesture. Howler
    // makes its final one together with the first Howl, so create that one now;
    // the real sounds arrive later.
    new Howl({ src: ['data:audio/wav;base64,'], preload: false });
    this.applySettings(this.settings);

    this.#create(SOUNDS, Object.keys(SOUNDS), this.#addSound);
    this.#create(MUSIC, [...this.music.keys()], this.#addMusic);
  }

  /** Calls `add(name, address, onSettled)` for each sound, from its file or generated. */
  #create(config, names, add) {
    const generated = names.filter((name) => !config[name].file);
    for (const name of names) if (config[name].file) add(name, config[name].file);
    if (generated.length === 0) return;

    const worker = new Worker(new URL('./synthWorker.js', import.meta.url), { type: 'module' });
    this.workers.add(worker);
    let remaining = generated.length;
    worker.onmessage = ({ data: { name, file } }) => {
      const url = URL.createObjectURL(new Blob([file], { type: 'audio/wav' }));
      add(name, url, () => URL.revokeObjectURL(url));
      remaining -= 1;
      if (remaining > 0) return;
      worker.terminate();
      this.workers.delete(worker);
    };
    worker.postMessage(generated);
  }

  #addSound = (name, src, onSettled = () => {}) => {
    this.sounds[name] = createHowl(src, SOUNDS[name], { onload: onSettled, onloaderror: onSettled });
  };

  #addMusic = (name, src, onSettled = () => {}) => {
    // No longer wanted, or asked for twice.
    if (this.music.get(name) !== null) return onSettled();
    const howl = createHowl(src, MUSIC[name], {
      loop: true,
      onload: () => {
        onSettled();
        this.#updateMusic();
      },
      onloaderror: onSettled,
      onfade: () => this.#finishFade(name, howl),
    });
    this.music.set(name, howl);
  };

  /** Prepares a tune, so it is ready when setTrack() needs it. */
  loadMusic(name) {
    if (this.music.has(name)) return;
    this.music.set(name, null);
    if (this.isUnlocked) this.#create(MUSIC, [name], this.#addMusic);
  }

  /** Frees a tune, after its fade if it is still being heard. */
  unloadMusic(name) {
    const howl = this.music.get(name);
    this.music.delete(name);
    if (howl && !this.fading.has(howl)) howl.unload();
  }

  /** Fades to the tune of another environment, as soon as that tune is ready. */
  setTrack(name) {
    if (name === this.track) return;
    this.track = name;
    this.#updateMusic();
  }

  play(name) {
    const sound = this.sounds[name];
    if (sound?.state() !== 'loaded' || this.settings.isMuted || this.isHidden) return;
    if (name === 'coin') sound.rate(this.#nextCoinPitch());
    sound.play();
  }

  #nextCoinPitch() {
    const now = performance.now() / 1000;
    const isStreak = now - this.lastCoinTime < COIN_STREAK.maxGap;
    this.lastCoinTime = now;
    this.coinPitch = isStreak
      ? Math.min(this.coinPitch + COIN_STREAK.pitchStep, COIN_STREAK.maxPitch)
      : 1;
    return this.coinPitch;
  }

  setMusic(mode) {
    this.musicMode = mode;
    this.#updateMusic();
  }

  /** Silences the game while its tab is hidden. */
  setHidden(isHidden) {
    this.isHidden = isHidden;
    this.#updateMusic();
  }

  applySettings({ isMuted, hasMusic }) {
    this.settings = { isMuted, hasMusic };
    if (!this.isUnlocked) return;
    Howler.mute(isMuted);
    this.#updateMusic();
  }

  #updateMusic() {
    const { isMuted, hasMusic } = this.settings;
    const current = this.music.get(this.track);
    const others = [...this.music.values(), ...this.fading].filter((howl) => howl && howl !== current);

    if (this.musicMode === 'off' || !hasMusic || isMuted || this.isHidden) {
      current?.pause();
      for (const howl of others) howl.stop();
      return;
    }
    if (current?.state() !== 'loaded') return; // The previous tune plays until then.

    const isChange = others.some((howl) => howl.playing());
    for (const howl of others) this.#fadeOut(howl);

    const volume = MUSIC[this.track].volume * (this.musicMode === 'quiet' ? QUIET_MUSIC : 1);
    current.volume(volume);
    if (current.playing()) return;
    current.play(); // Continues where it was paused.
    if (isChange) current.fade(0, volume, MUSIC_FADE);
  }

  #fadeOut(howl) {
    if (!howl.playing() || this.fading.has(howl)) return;
    this.fading.add(howl);
    howl.fade(howl.volume(), 0, MUSIC_FADE);
  }

  /** Runs when a fade ends or is interrupted. */
  #finishFade(name, howl) {
    if (!this.fading.delete(howl)) return; // It was fading in.
    if (this.music.get(name) !== howl) howl.unload();
    else if (name !== this.track) howl.stop();
  }

  dispose() {
    for (const worker of this.workers) worker.terminate();
    for (const howl of [...Object.values(this.sounds), ...this.music.values(), ...this.fading]) {
      howl?.unload();
    }
    this.sounds = {};
    this.music.clear();
    this.fading.clear();
  }
}
