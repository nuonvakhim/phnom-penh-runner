import { DEFAULT_LOOK, ITEMS } from '../config/catalog.js';
import { GRAPHICS_OPTIONS } from '../config/constants.js';

const KEY = 'phnom-penh-runner:save';
const VERSION = 1;

const FREE_ITEMS = ITEMS.filter(({ price }) => price === 0).map(({ id }) => id);

const count = (value) => (Number.isSafeInteger(value) && value > 0 ? value : 0);

/** Reads any stored value into a valid save, dropping whatever makes no sense. */
function sanitize(raw) {
  const data = raw !== null && typeof raw === 'object' ? raw : {};
  const stored = Array.isArray(data.owned) ? data.owned : [];
  const owned = ITEMS.map(({ id }) => id).filter(
    (id) => FREE_ITEMS.includes(id) || stored.includes(id),
  );
  const worn = (type) =>
    ITEMS.some((item) => item.type === type && item.id === data[type] && owned.includes(item.id))
      ? data[type]
      : DEFAULT_LOOK[type].id;

  const settings = data.settings ?? {};

  return {
    version: VERSION,
    coins: count(data.coins),
    bestScore: count(data.bestScore),
    bestDistance: count(data.bestDistance),
    owned,
    character: worn('character'),
    krama: worn('krama'),
    settings: {
      isMuted: settings.isMuted === true,
      hasMusic: settings.hasMusic !== false,
      graphics: GRAPHICS_OPTIONS.includes(settings.graphics) ? settings.graphics : 'auto',
    },
  };
}

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null; // Blocked by privacy settings.
  }
}

/** Keeps progress in LocalStorage. Without storage the game works, but forgets. */
export class SaveManager {
  constructor(storage = browserStorage()) {
    this.storage = storage;
  }

  load() {
    try {
      return sanitize(JSON.parse(this.storage.getItem(KEY)));
    } catch {
      return sanitize(null); // No storage, or a damaged save.
    }
  }

  /** Returns whether the data was stored. */
  save(data) {
    try {
      this.storage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch {
      return false; // No storage, or it is full.
    }
  }
}
