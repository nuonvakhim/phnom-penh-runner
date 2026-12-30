import { CHARACTERS, KRAMAS } from '../config/catalog.js';
import { GRAPHICS_OPTIONS } from '../config/constants.js';
import { ItemGrid } from './ItemGrid.js';

const numbers = new Intl.NumberFormat('en-US');
const format = (value) => numbers.format(value);

/**
 * Shows screens and reports button presses. No game rules live here.
 *
 * In index.html, `data-screen` marks a screen, `data-action` a button,
 * `data-value` a text to fill in, and `data-focus` what gets keyboard focus.
 */
export class UIManager {
  constructor(root) {
    this.root = root;
    this.screen = null;
    this.screens = new Map(
      [...root.querySelectorAll('[data-screen]')].map((element) => [element.dataset.screen, element]),
    );
    this.values = new Map();
    for (const element of root.querySelectorAll('[data-value]')) {
      const { value } = element.dataset;
      this.values.set(value, [...(this.values.get(value) ?? []), element]);
    }
    this.written = new Map();
    /** Screen that Back returns to. */
    this.parent = 'menu';
    this.newBest = root.querySelector('[data-ui="new-best"]');
    this.continueButton = root.querySelector('[data-action="continue"]');
    this.runAgain = root.querySelector('[data-ui="run-again"]');
    this.place = root.querySelector('[data-ui="place"]');
    this.place.addEventListener('animationend', () => this.hidePlace());
    root.addEventListener('click', this.#onClick);
  }

  /** Called once by GameManager with the player's progress and its handlers. */
  connect(progress, handlers) {
    this.progress = progress;
    this.handlers = handlers;
    const change = (createChanges) => () =>
      handlers.changeSettings(createChanges(this.progress.settings));
    this.actions = {
      settings: () => this.#openSettings(),
      mute: change(({ isMuted }) => ({ isMuted: !isMuted })),
      music: change(({ hasMusic }) => ({ hasMusic: !hasMusic })),
      start: handlers.start,
      pause: handlers.pause,
      resume: handlers.resume,
      continue: handlers.continue,
      menu: handlers.menu,
      characters: () => this.#browse('characters'),
      shop: () => this.#browse('shop'),
      back: () => this.goBack(),
    };
    for (const option of GRAPHICS_OPTIONS) {
      this.actions[`graphics-${option}`] = change(() => ({ graphics: option }));
    }

    const grid = (name, items, describe, onUse) =>
      new ItemGrid(this.root.querySelector(`[data-ui="${name}"]`), {
        items,
        describe,
        onUse,
        onPreview: handlers.preview,
      });
    this.grids = [
      grid('wear-characters', CHARACTERS, this.#describeWear, handlers.wear),
      grid('wear-kramas', KRAMAS, this.#describeWear, handlers.wear),
      grid('buy-characters', CHARACTERS.filter(({ price }) => price > 0), this.#describeBuy, handlers.buy),
      grid('buy-kramas', KRAMAS.filter(({ price }) => price > 0), this.#describeBuy, handlers.buy),
    ];
    this.root.hidden = false;
  }

  #describeWear = (item) => {
    const isActive = this.progress.isWearing(item);
    if (isActive) return { label: 'Selected', isDisabled: true, isActive };
    if (this.progress.owns(item)) return { label: 'Select', isDisabled: false, isActive };
    return { label: 'In the shop', isDisabled: true, isActive };
  };

  #describeBuy = (item) => {
    if (this.progress.owns(item)) return { label: 'Owned', isDisabled: true, isActive: false };
    const missing = item.price - this.progress.coins;
    if (missing > 0) return { label: `${format(missing)} more coins`, isDisabled: true, isActive: false };
    return { label: `Buy for ${format(item.price)}`, isDisabled: false, isActive: false };
  };

  #onClick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    this.handlers.press();
    if (button.dataset.action) this.actions[button.dataset.action]?.();
    if (this.screen === 'hud') button.blur(); // Space must jump, not press it again.
  };

  /** Writes only texts that changed, because touching the page is slow. */
  #write(name, value) {
    if (this.written.get(name) === value) return;
    this.written.set(name, value);
    const text = typeof value === 'number' ? format(value) : value;
    for (const element of this.values.get(name)) element.textContent = text;
  }

  #show(name) {
    this.screen = name;
    for (const [key, element] of this.screens) element.hidden = key !== name;
    this.#write('countdown', '');
    this.refresh();

    const focus = this.screens.get(name).querySelector('[data-focus]');
    if (focus) focus.focus({ preventScroll: true });
    else document.activeElement?.blur(); // Space must jump, not press a button.
  }

  /** Updates everything that depends on saved progress. */
  refresh() {
    this.#write('wallet', this.progress.coins);
    this.#write('best-score', this.progress.bestScore);
    for (const grid of this.grids) grid.refresh();
    this.#showSettings(this.progress.settings);
  }

  #showSettings({ isMuted, hasMusic, graphics }) {
    this.#setPressed('mute', isMuted);
    this.#setPressed('music', hasMusic);
    for (const option of GRAPHICS_OPTIONS) {
      this.#setPressed(`graphics-${option}`, option === graphics);
    }
    this.#write('sound-state', isMuted ? 'Off' : 'On');
    this.#write('music-state', hasMusic ? 'On' : 'Off');
  }

  #setPressed(action, isPressed) {
    for (const button of this.root.querySelectorAll(`[data-action="${action}"]`)) {
      button.setAttribute('aria-pressed', String(isPressed));
    }
  }

  /** Opens from the main menu or the pause menu, and goes back there. */
  #openSettings() {
    this.parent = this.screen;
    this.#show('settings');
  }

  #browse(name) {
    this.parent = 'menu';
    this.#show(name);
    this.handlers.browse(true);
  }

  /** Leaves the character, shop or settings screen. Returns false on other screens. */
  goBack() {
    if (!['characters', 'shop', 'settings'].includes(this.screen)) return false;
    if (this.screen !== 'settings') {
      this.handlers.preview(null);
      this.handlers.browse(false);
    }
    this.#show(this.parent);
    return true;
  }

  showMenu() {
    this.#show('menu');
  }

  showRun(score) {
    this.updateScore(score);
    this.#show('hud');
  }

  updateScore(score) {
    this.#write('score', score.score);
    this.#write('distance', Math.floor(score.distance));
    this.#write('coins', score.coins);
  }

  /** Shows the name of a new place for a few seconds; the length is in main.css. */
  announcePlace({ name, khmerName }) {
    this.#write('place', name);
    this.#write('place-khmer', khmerName);
    this.place.hidden = false;
  }

  hidePlace() {
    this.place.hidden = true;
  }

  showPause() {
    this.#show('pause');
  }

  /** Shows a number in the middle of the screen; 0 removes it. */
  showCountdown(number) {
    this.#write('countdown', number > 0 ? String(number) : '');
  }

  /** The most important button is red: Continue while that is possible. */
  showGameOver(score, isNewBest, canContinue) {
    this.updateScore(score);
    this.newBest.hidden = !isNewBest;
    this.#write('over-title', canContinue ? 'You crashed!' : 'Game over');
    this.continueButton.hidden = !canContinue;
    this.runAgain.classList.toggle('primary', !canContinue);
    this.#show('game-over');
  }

  dispose() {
    this.root.removeEventListener('click', this.#onClick);
    this.root.hidden = true;
  }
}
