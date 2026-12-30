/**
 * Volume of each sound, from 0 to 1. Sounds are generated in code; to use a
 * recording instead, put it in public/audio and add its address, for example
 * `coin: { volume: 0.4, file: '/audio/coin.mp3' }`.
 */
export const SOUNDS = {
  click: { volume: 0.4 },
  jump: { volume: 0.32 },
  slide: { volume: 0.35 },
  lane: { volume: 0.16 },
  coin: { volume: 0.34 },
  crash: { volume: 0.7 },
  buy: { volume: 0.5 },
  best: { volume: 0.55 },
  tick: { volume: 0.4 },
};

/** One tune for each environment. Recordings work in the same way as above. */
export const MUSIC = {
  riverside: { volume: 0.42 },
  centralMarket: { volume: 0.4 },
  watPhnom: { volume: 0.42 },
  kohPich: { volume: 0.38 },
  angkor: { volume: 0.44 },
  kohRong: { volume: 0.4 },
};

/** Milliseconds for one tune to fade into the next. */
export const MUSIC_FADE = 1800;

/** Music volume on the menu and results, compared with during a run. */
export const QUIET_MUSIC = 0.55;

/** Coins collected in quick succession rise in pitch. */
export const COIN_STREAK = { maxGap: 0.6, pitchStep: 0.045, maxPitch: 1.55 };
