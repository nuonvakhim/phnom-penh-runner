/**
 * Shared world conventions (1 unit = 1 metre):
 *   +X = right, +Y = up, -Z = the direction Dara runs.
 */
export const LANE_COUNT = 3;
export const LANE_WIDTH = 2.5;
export const ROAD_WIDTH = LANE_COUNT * LANE_WIDTH;

export const COLORS = {
  sky: 0x3fa9ea,
  /** Also the fog colour, so the distance melts into the sky. */
  horizon: 0xcfeefa,
  ground: 0x8ccf6b,
  road: 0x4b5160,
  kerb: 0xf3ead6,
  sidewalk: 0xe3bf94,
  sidewalkJoint: 0xcda77c,
  quay: 0xe9d3b4,
  quayJoint: 0xd2b995,
  water: 0x3fa6c6,
  waterLight: 0x8fd6e6,
  farBank: 0x7dbb68,
  farTrees: 0x5aa35c,
  laneMark: 0xffffff,
  skin: 0xc98a5b,
  hair: 0x1d1a1a,
  shoes: 0xf4f4f4,
  krama: 0xd8323c,
  coin: 0xffc21a,
  coinCenter: 0xffe27a,
};

export const DIFFICULTY = {
  /** Running speed in metres per second. */
  startSpeed: 11,
  maxSpeed: 24,
  /** Speed gained each second; top speed comes after about 110 seconds. */
  acceleration: 0.12,
};

export const SCORE = { perMetre: 1, perCoin: 10 };

/** Countdown after a pause: number of steps, and seconds for each. */
export const RESUME = { steps: 3, stepTime: 0.6 };

/** After a crash: how often each run may go on, and the seconds of clear road ahead. */
export const CONTINUE = { perRun: 1, clearTime: 1.5 };

export const MOVEMENT = {
  laneChangeDuration: 0.2,
  jumpHeight: 1.7,
  jumpDuration: 0.62,
  slideDuration: 0.7,
  /** Downward speed when sliding in mid-air. */
  fastFallSpeed: 16,
  /** A jump pressed this long before landing still counts. */
  jumpBuffer: 0.15,
};

export const WORLD = {
  segmentLength: 30,
  /** Beyond the fog, so nothing is ever seen appearing. */
  visibleAhead: 135,
  /** Behind the camera, even when portrait screens move it back. */
  keepBehind: 20,
};

/**
 * Obstacle sizes in metres. `action` is how to pass it in its own lane:
 * 'jump', 'slide', or 'block' when the only way is another lane. Each
 * environment lists the types it uses, and needs at least one of each action.
 */
export const OBSTACLES = {
  barrier: { action: 'jump', width: 2, length: 0.35, bottom: 0, top: 0.82 },
  motorbike: { action: 'jump', width: 0.8, length: 1.9, bottom: 0, top: 1 },
  banner: { action: 'slide', width: 2.2, length: 0.2, bottom: 1.2, top: 2.5 },
  tukTuk: { action: 'block', width: 1.7, length: 3.2, bottom: 0, top: 2.1 },
  foodCart: { action: 'block', width: 1.7, length: 2, bottom: 0, top: 2.3 },
  // Central Market.
  fruitCrates: { action: 'jump', width: 1.9, length: 0.75, bottom: 0, top: 0.9 },
  clothesRail: { action: 'slide', width: 2.2, length: 0.2, bottom: 1.2, top: 2.5 },
  marketStall: { action: 'block', width: 1.9, length: 1.9, bottom: 0, top: 2.3 },
  cyclo: { action: 'block', width: 1.2, length: 2.6, bottom: 0, top: 1.95 },
  // Wat Phnom.
  lotusBaskets: { action: 'jump', width: 1.9, length: 0.9, bottom: 0, top: 0.95 },
  garlandArch: { action: 'slide', width: 2.2, length: 0.2, bottom: 1.2, top: 2.5 },
  tourVan: { action: 'block', width: 1.85, length: 3.45, bottom: 0, top: 2.1 },
  flowerCart: { action: 'block', width: 1.7, length: 1.9, bottom: 0, top: 2.2 },
  // Koh Pich.
  trafficCones: { action: 'jump', width: 1.9, length: 0.5, bottom: 0, top: 0.85 },
  heightBar: { action: 'slide', width: 2.2, length: 0.25, bottom: 1.2, top: 2.5 },
  suv: { action: 'block', width: 1.85, length: 3.45, bottom: 0, top: 1.95 },
  planter: { action: 'block', width: 1.6, length: 1.6, bottom: 0, top: 2.35 },
  // Angkor Wat.
  fallenStones: { action: 'jump', width: 1.9, length: 0.8, bottom: 0, top: 0.88 },
  rootArch: { action: 'slide', width: 2.25, length: 0.35, bottom: 1.2, top: 2.5 },
  oxCart: { action: 'block', width: 1.7, length: 2.8, bottom: 0, top: 2.1 },
  stoneStack: { action: 'block', width: 1.6, length: 1.6, bottom: 0, top: 2.15 },
  // Koh Rong.
  driftwood: { action: 'jump', width: 1.9, length: 0.6, bottom: 0, top: 0.8 },
  sandcastle: { action: 'jump', width: 1.5, length: 1.2, bottom: 0, top: 0.95 },
  fishingNet: { action: 'slide', width: 2.2, length: 0.2, bottom: 1.2, top: 2.5 },
  surfRack: { action: 'block', width: 1.85, length: 1, bottom: 0, top: 2.3 },
  beachBoat: { action: 'block', width: 1.65, length: 3.35, bottom: 0, top: 2.03 },
};

/** Dara's collision box, slightly smaller than the model to feel forgiving. */
export const PLAYER_BODY = {
  halfWidth: 0.3,
  halfLength: 0.25,
  standingHeight: 1.7,
  slidingHeight: 0.9,
};

export const COIN = {
  radius: 0.36,
  /** Collecting distance around the coin's centre; larger than it looks. */
  reach: 0.5,
  /** Share of obstacle rows that have coins showing a safe way through. */
  chance: 0.7,
  /** Metres between coins in a straight line. */
  spacing: 1.8,
};

export const COURSE = {
  /** Clear road at the start, in metres. */
  firstRowAt: 45,
  /** Shortest and longest time between rows, in seconds, from start to top speed. */
  startInterval: [1.4, 2],
  endInterval: [1.05, 1.4],
  /** Rows in a row that one lane may stay empty. */
  maxFreeStreak: 2,
  /** How often each kind of lane appears in a row. */
  weights: { free: 0.34, jump: 0.2, slide: 0.16, block: 0.3 },
};

export const ANIMATION = {
  /** Metres covered by one full run cycle (two steps) at the start speed. */
  strideLength: 4.4,
  /** How quickly poses blend; higher is snappier. */
  blendRate: 18,
};

export const INPUT = {
  /** Finger travel in CSS pixels that counts as a swipe. */
  swipeDistance: 24,
};

/**
 * Graphics levels, best first. Above 2x, extra pixels cost a lot on phones and
 * are hard to see. `shadowMap` is [width, height], or null for no shadows.
 */
export const QUALITY_LEVELS = [
  { name: 'high', maxPixelRatio: 2, shadowMap: [2048, 1024] },
  { name: 'medium', maxPixelRatio: 1.5, shadowMap: [1024, 512] },
  { name: 'low', maxPixelRatio: 1, shadowMap: null },
];

/** Choices in Settings: 'auto', or the name of a level. */
export const GRAPHICS_OPTIONS = ['auto', 'high', 'low'];

export const AUTO_QUALITY = {
  /** Below this average, graphics are reduced. */
  minFps: 48,
  /** Seconds to ignore after a change or start, then seconds to measure. */
  settleTime: 1,
  sampleTime: 2,
  /** The lowest level must cut frame time to this share to be worth keeping. */
  usefulGain: 0.9,
};

export const RENDER = {
  /** Longest simulation step in seconds, so a stall never causes a jump. */
  maxDelta: 0.1,
  /** Longest step between collision checks, in seconds. */
  maxStep: 1 / 60,
};

export const CAMERA = {
  position: { x: 0, y: 4.2, z: 7 },
  lookAt: { x: 0, y: 1.2, z: -6 },
  /** Vertical FOV on landscape screens, in degrees. */
  baseFov: 55,
  /** Widest vertical FOV on tall screens; beyond this the camera moves back. */
  maxFov: 68,
  /** Visible width beside the player, relative to the road width. */
  roadMargin: 1.08,
  /** Share of Dara's sideways and jump movement that the camera follows. */
  followX: 0.6,
  followY: 0.25,
  followRate: 10,
  /** Screens at least this wide get the menu beside the character (also in main.css). */
  wideAspect: 6 / 5,
  menuWide: { position: { x: -1.15, y: 1.5, z: 3.9 }, lookAt: { x: -1.05, y: 1.05, z: 0 } },
  menuTall: { position: { x: 0, y: 1.5, z: 4.1 }, lookAt: { x: 0, y: 0.6, z: 0 } },
  /** Above the character and shop panels, which cover the lower half of tall screens. */
  browseTall: { position: { x: 0, y: 1.5, z: 4.4 }, lookAt: { x: 0, y: -0.5, z: 0 } },
  /** How quickly the camera moves between the menu and running views. */
  menuRate: 4.5,
  near: 0.1,
  far: 160,
};
