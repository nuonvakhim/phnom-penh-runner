import { CONTINUE, RENDER, RESUME } from '../config/constants.js';
import { CollisionSystem } from './CollisionSystem.js';
import { speedAt } from './difficulty.js';
import { ScoreManager } from './ScoreManager.js';

/**
 * Rules of the game: menu, run, pause, crash, continue and restart.
 *
 * States: 'menu', 'running', 'paused', 'countdown' (after a pause or a continue),
 * 'gameOver'.
 */
export class GameManager {
  constructor({ player, world, camera, ui, audio, progress, onSettings }) {
    this.player = player;
    this.world = world;
    this.camera = camera;
    this.ui = ui;
    this.audio = audio;
    this.progress = progress;
    this.onSettings = onSettings;
    this.score = new ScoreManager();
    this.countdown = 0;
    /** True during the countdown after a crash, while Dara gets up. */
    this.isRecovering = false;

    player.movement.onMove = (move) => audio.play(move);
    ui.connect(progress, {
      press: () => audio.play('click'),
      changeSettings: (changes) => this.changeSettings(changes),
      start: () => this.start(),
      pause: () => this.pause(),
      resume: () => this.resume(),
      continue: () => this.continueRun(),
      menu: () => this.showMenu(),
      wear: (item) => this.#changeLook(progress.wear(item)),
      buy: (item) => this.#buy(item),
      preview: (item) => this.#preview(item),
      browse: (isOpen) => camera.setMode(isOpen ? 'browse' : 'menu'),
    });
    onSettings(progress.settings);
    this.showMenu();
  }

  /** True while the picture must stand still. */
  get isFrozen() {
    return this.state === 'paused' || (this.state === 'countdown' && !this.isRecovering);
  }

  /** True after a crash, if this run may still go on. */
  get canContinue() {
    return this.state === 'gameOver' && this.continuesLeft > 0;
  }

  /** Returns whether the action was used. */
  handleAction(action) {
    if (action === 'mute') {
      return this.changeSettings({ isMuted: !this.progress.settings.isMuted });
    }
    if (action === 'pause') {
      if (this.state === 'menu') return this.ui.goBack();
      if (this.state === 'paused') return this.ui.goBack() || this.resume();
      return this.pause();
    }
    if (action === 'confirm') {
      return this.state === 'gameOver' && (this.continueRun() || this.start());
    }
    if (this.state !== 'running') return false;
    this.player.handleAction(action);
    return true;
  }

  changeSettings(changes) {
    this.progress.changeSettings(changes);
    this.onSettings(this.progress.settings);
    this.ui.refresh();
    return true;
  }

  showMenu() {
    this.#leaveRun();
    this.player.movement.stand();
    this.state = 'menu';
    this.camera.setMode('menu');
    this.audio.setMusic('quiet');
    this.ui.showMenu();
    return true;
  }

  /** Starts a new run from the menu, the pause menu or the results. */
  start() {
    if (this.state === 'running' || this.state === 'countdown') return false;
    this.#leaveRun();
    this.state = 'running';
    this.camera.setMode('run');
    this.audio.setMusic('full');
    this.ui.showRun(this.score);
    return true;
  }

  pause() {
    if (this.state !== 'running' && this.state !== 'countdown') return false;
    this.state = 'paused';
    this.audio.setMusic('off');
    this.ui.showPause();
    return true;
  }

  /** Counts down first, so nobody resumes straight into a tuk-tuk. */
  resume() {
    if (this.state !== 'paused') return false;
    this.isRecovering = false;
    this.#startCountdown();
    return true;
  }

  /** Goes on after a crash with the same score, on a clear piece of road. */
  continueRun() {
    if (!this.canContinue) return false;
    this.continuesLeft -= 1;
    const { movement } = this.player;
    movement.recover();
    const clearRoad = speedAt(movement.distance) * CONTINUE.clearTime;
    this.world.obstacles.removeBefore(movement.distance + clearRoad);
    this.isRecovering = true;
    this.#startCountdown();
    return true;
  }

  #startCountdown() {
    this.state = 'countdown';
    this.countdown = RESUME.steps * RESUME.stepTime;
    this.ui.showRun(this.score);
    this.#showCountdown(RESUME.steps);
  }

  endRun() {
    const isNewBest = this.#bank();
    this.state = 'gameOver';
    this.audio.play('crash');
    if (isNewBest) this.audio.play('best');
    this.audio.setMusic('quiet');
    this.player.movement.crash();
    this.ui.showGameOver(this.score, isNewBest, this.canContinue);
  }

  /** Saves the run so far. After a continue, only the new coins are added. */
  #bank() {
    const { score, distance, coins } = this.score;
    const isNewBest = this.progress.recordRun({ score, distance, coins: coins - this.bankedCoins });
    this.bankedCoins = coins;
    return isNewBest;
  }

  /** Banks a run that was given up, then puts everything back at the start. */
  #leaveRun() {
    if (this.state === 'paused') this.#bank();
    this.bankedCoins = 0;
    this.continuesLeft = CONTINUE.perRun;
    this.isRecovering = false;
    this.score.reset();
    this.player.reset();
    this.player.setLook(this.progress.look);
    this.world.reset();
  }

  #buy(item) {
    const isBought = this.progress.buy(item);
    if (isBought) this.audio.play('buy');
    this.#changeLook(isBought);
  }

  #changeLook(isAllowed) {
    if (!isAllowed) return;
    this.player.setLook(this.progress.look);
    this.ui.refresh();
  }

  /** Shows an item on the character without wearing it; null ends the preview. */
  #preview(item) {
    const { look } = this.progress;
    this.player.setLook(item ? { ...look, [item.type]: item } : look);
  }

  update(delta) {
    if (this.state === 'paused') return;
    if (this.state === 'countdown') {
      this.#updateCountdown(delta);
      return;
    }

    // Small steps stop fast runs or slow frames from skipping through obstacles.
    const steps = Math.ceil(delta / RENDER.maxStep);
    for (let i = 0; i < steps; i += 1) this.#step(delta / steps);

    this.world.update(this.player.movement.distance, delta);
    if (this.state === 'running') this.ui.updateScore(this.score);
  }

  #updateCountdown(delta) {
    this.countdown -= delta;
    if (this.countdown <= 0) {
      this.state = 'running';
      this.isRecovering = false;
      this.audio.setMusic('full');
    }
    this.#showCountdown(Math.max(0, Math.ceil(this.countdown / RESUME.stepTime)));
  }

  #showCountdown(number) {
    if (number > 0 && number !== this.shownCountdown) this.audio.play('tick');
    this.shownCountdown = number;
    this.ui.showCountdown(number);
  }

  #step(delta) {
    const { movement } = this.player;
    if (this.state !== 'running') {
      movement.update(delta); // Lets the player fall to the ground after a crash.
      return;
    }

    movement.speed = speedAt(movement.distance);
    movement.update(delta);
    this.score.setDistance(movement.distance);
    CollisionSystem.forEachCoinTouched(movement, this.world.coins.active, this.#collectCoin);
    if (CollisionSystem.findObstacleHit(movement, this.world.obstacles.active)) this.endRun();
  }

  #collectCoin = (coin) => {
    this.world.coins.collect(coin);
    this.score.addCoin();
    this.audio.play('coin');
  };
}
