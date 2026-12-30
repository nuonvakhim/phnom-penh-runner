import { Howl, Howler } from 'howler';
import { COIN_STREAK, QUIET_MUSIC, SOUNDS } from '../config/audio.js';

/**
 * Plays sounds and music with Howler. If audio is not available, every call is
 * harmless and the game stays silent.
 */
export class AudioManager {
  constructor() {
    this.sounds = {};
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

    const generated = [];
    for (const [name, { file }] of Object.entries(SOUNDS)) {
      if (file) this.#addSound(name, file);
      else generated.push(name);
    }
    if (generated.length > 0) this.#generate(generated);
  }

  #generate(names) {
    this.worker = new Worker(new URL('./synthWorker.js', import.meta.url), { type: 'module' });
    let remaining = names.length;
    this.worker.onmessage = ({ data: { name, file } }) => {
      const url = URL.createObjectURL(new Blob([file], { type: 'audio/wav' }));
      this.#addSound(name, url, () => URL.revokeObjectURL(url));
      remaining -= 1;
      if (remaining === 0) this.worker.terminate();
    };
    this.worker.postMessage(names);
  }

  #addSound(name, src, onSettled = () => {}) {
    const isMusic = name === 'music';
    this.sounds[name] = new Howl({
      src: [src],
      format: src.startsWith('blob:') ? ['wav'] : undefined,
      volume: SOUNDS[name].volume,
      loop: isMusic,
      onload: () => {
        onSettled();
        if (isMusic) this.#updateMusic();
      },
      onloaderror: onSettled,
    });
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
    const { music } = this.sounds;
    if (music?.state() !== 'loaded') return;

    const { isMuted, hasMusic } = this.settings;
    if (this.musicMode === 'off' || !hasMusic || isMuted || this.isHidden) {
      music.pause();
      return;
    }
    music.volume(SOUNDS.music.volume * (this.musicMode === 'quiet' ? QUIET_MUSIC : 1));
    if (!music.playing()) music.play(); // Continues where it was paused.
  }

  dispose() {
    this.worker?.terminate();
    for (const sound of Object.values(this.sounds)) sound.unload();
    this.sounds = {};
  }
}
