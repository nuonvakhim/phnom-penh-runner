import { INPUT } from '../config/constants.js';

// Physical key codes, so controls also work with a Khmer keyboard layout.
const KEY_ACTIONS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Escape: 'pause',
  KeyM: 'mute',
};

/**
 * Turns key presses and swipes into 'left', 'right', 'jump', 'slide',
 * 'confirm', 'pause' and 'mute'. `onAction` returns whether it used the action.
 */
export class InputController {
  constructor(element, onAction) {
    this.element = element;
    this.onAction = onAction;
    /** Fingers on the screen that have not swiped yet, by pointer id. */
    this.swipes = new Map();

    window.addEventListener('keydown', this.#onKeyDown);
    element.addEventListener('pointerdown', this.#onPointerDown);
    element.addEventListener('pointermove', this.#onPointerMove);
    element.addEventListener('pointerup', this.#onPointerEnd);
    element.addEventListener('pointercancel', this.#onPointerEnd);
  }

  #onKeyDown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return; // Browser shortcuts.
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    // A focused button keeps its own Enter and Space keys.
    const pressesButton = event.code === 'Space' || action === 'confirm';
    if (pressesButton && event.target.closest?.('button')) return;
    if (event.repeat || this.onAction(action)) event.preventDefault();
  };

  #onPointerDown = (event) => {
    if (event.pointerType === 'mouse') return;
    this.swipes.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };

  /** Acts as soon as the finger has moved far enough, without waiting for release. */
  #onPointerMove = (event) => {
    const start = this.swipes.get(event.pointerId);
    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < INPUT.swipeDistance) return;

    this.swipes.delete(event.pointerId); // One action per swipe.
    if (Math.abs(dx) > Math.abs(dy)) {
      this.onAction(dx < 0 ? 'left' : 'right');
    } else {
      this.onAction(dy < 0 ? 'jump' : 'slide');
    }
  };

  #onPointerEnd = (event) => {
    this.swipes.delete(event.pointerId);
  };

  dispose() {
    window.removeEventListener('keydown', this.#onKeyDown);
    this.element.removeEventListener('pointerdown', this.#onPointerDown);
    this.element.removeEventListener('pointermove', this.#onPointerMove);
    this.element.removeEventListener('pointerup', this.#onPointerEnd);
    this.element.removeEventListener('pointercancel', this.#onPointerEnd);
    this.swipes.clear();
  }
}
