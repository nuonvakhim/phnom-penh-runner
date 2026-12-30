import { ITEMS } from '../config/catalog.js';

const findItem = (id) => ITEMS.find((item) => item.id === id);

/** Coins, best results, owned items and settings. Every change is saved at once. */
export class PlayerProgress {
  constructor(saveManager) {
    this.saveManager = saveManager;
    this.data = saveManager.load();
  }

  get coins() {
    return this.data.coins;
  }

  get bestScore() {
    return this.data.bestScore;
  }

  /** What the player is wearing: `{ character, krama }`. */
  get look() {
    return { character: findItem(this.data.character), krama: findItem(this.data.krama) };
  }

  /** `{ isMuted, hasMusic, graphics }` */
  get settings() {
    return this.data.settings;
  }

  changeSettings(changes) {
    this.data.settings = { ...this.data.settings, ...changes };
    this.#save();
  }

  owns(item) {
    return this.data.owned.includes(item.id);
  }

  isWearing(item) {
    return this.data[item.type] === item.id;
  }

  wear(item) {
    if (!this.owns(item)) return false;
    this.data[item.type] = item.id;
    this.#save();
    return true;
  }

  /** Buys and puts on an item. Returns false if owned already or too expensive. */
  buy(item) {
    if (this.owns(item) || this.data.coins < item.price) return false;
    this.data.coins -= item.price;
    this.data.owned.push(item.id);
    return this.wear(item);
  }

  /** Adds the coins of a run and keeps the best results. Returns whether it set a new best score. */
  recordRun({ score, distance, coins }) {
    const isNewBest = score > this.data.bestScore;
    this.data.coins += coins;
    this.data.bestScore = Math.max(this.data.bestScore, score);
    this.data.bestDistance = Math.max(this.data.bestDistance, Math.floor(distance));
    this.#save();
    return isNewBest;
  }

  #save() {
    this.saveManager.save(this.data);
  }
}
