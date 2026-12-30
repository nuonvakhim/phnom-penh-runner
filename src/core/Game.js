import {
  Color,
  Fog,
  MeshLambertMaterial,
  PCFShadowMap,
  Scene,
  Timer,
  WebGLRenderer,
} from 'three';
import { CameraController } from '../camera/CameraController.js';
import { AudioManager } from '../audio/AudioManager.js';
import { QUALITY_LEVELS, RENDER } from '../config/constants.js';
import { EnvironmentManager } from '../environment/EnvironmentManager.js';
import { EnvironmentTransition } from '../environment/EnvironmentTransition.js';
import { InputController } from '../input/InputController.js';
import { Player } from '../player/Player.js';
import { PlayerProgress } from '../progress/PlayerProgress.js';
import { SaveManager } from '../progress/SaveManager.js';
import { UIManager } from '../ui/UIManager.js';
import { Lighting } from '../world/Lighting.js';
import { Sky } from '../world/Sky.js';
import { WorldGenerator } from '../world/WorldGenerator.js';
import { GameManager } from './GameManager.js';
import { QualityMonitor } from './QualityMonitor.js';

/** Browsers allow sound after any of these. */
const UNLOCK_EVENTS = ['pointerup', 'touchend', 'keydown'];

/** Composition root: owns the renderer, the scene and the main loop. */
export class Game {
  constructor(container, uiRoot) {
    this.container = container;

    this.renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    container.append(this.renderer.domElement);

    this.scene = new Scene();
    this.scene.background = new Color(); // Set by the environment, like the fog.
    this.scene.fog = new Fog(0xffffff);

    this.cameraController = new CameraController();
    this.lighting = new Lighting();
    this.sky = new Sky();
    this.audio = new AudioManager();
    this.ui = new UIManager(uiRoot);

    /** Shared by every model built from coloured parts. */
    this.material = new MeshLambertMaterial({ vertexColors: true });
    this.environments = new EnvironmentManager({
      material: this.material,
      transition: new EnvironmentTransition(this),
      onLoad: ({ music }) => this.audio.loadMusic(music),
      onUnload: ({ music }) => this.audio.unloadMusic(music),
      onEnter: this.#enterEnvironment,
    });
    this.world = new WorldGenerator(this.environments, this.material);
    this.player = new Player();
    this.scene.add(
      this.sky.object,
      this.lighting.object,
      this.world.object,
      this.player.object,
    );

    this.quality = new QualityMonitor();
    this.manager = new GameManager({
      player: this.player,
      world: this.world,
      camera: this.cameraController,
      ui: this.ui,
      audio: this.audio,
      onSettings: this.#applySettings,
      progress: new PlayerProgress(new SaveManager()),
    });
    this.input = new InputController(container, (action) => this.manager.handleAction(action));

    document.addEventListener('visibilitychange', this.#onVisibilityChange);
    for (const type of UNLOCK_EVENTS) window.addEventListener(type, this.#unlockAudio, true);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.#onContextRestored);

    // Connecting to the document stops hidden-tab time from counting as a frame.
    this.timer = new Timer();
    this.timer.connect(document);

    // The observer catches layout changes; the window event also catches
    // pixel-ratio changes, such as zooming or moving to another monitor.
    this.resizeObserver = new ResizeObserver(this.#resize);
    this.resizeObserver.observe(container);
    window.addEventListener('resize', this.#resize);
    this.#resize();
    this.#warmUp();
  }

  #enterEnvironment = (environment, { isStart }) => {
    this.audio.setTrack(environment.music);
    if (isStart) this.ui.hidePlace();
    else this.ui.announcePlace(environment);
  };

  /** Uploads all models once, hidden behind the first real frame. */
  #warmUp() {
    const models = this.world.createWarmUpObject();
    this.scene.add(models);
    this.render();
    this.scene.remove(models);
    this.render();
  }

  start() {
    this.timer.reset();
    this.renderer.setAnimationLoop(this.#tick);
  }

  stop() {
    this.renderer.setAnimationLoop(null);
  }

  #tick = (timestamp) => {
    this.timer.update(timestamp);
    const delta = this.timer.getDelta();
    this.update(Math.min(delta, RENDER.maxDelta));
    // A paused picture stays on screen by itself, which saves battery.
    if (this.manager.isFrozen) this.quality.restart();
    else this.render();
    if (this.manager.state === 'running') this.#checkSpeed(delta);
  };

  /** With automatic graphics, reduces quality on devices that cannot keep up. */
  #checkSpeed(delta) {
    if (this.graphics === 'auto' && this.quality.sample(delta)) this.#applyQuality();
  }

  /** Called at the start and whenever the player changes a setting. */
  #applySettings = (settings) => {
    this.audio.applySettings(settings);
    if (settings.graphics === this.graphics) return;
    this.graphics = settings.graphics;
    this.quality = new QualityMonitor();
    this.#applyQuality();
  };

  #applyQuality() {
    const level =
      QUALITY_LEVELS.find(({ name }) => name === this.graphics) ??
      QUALITY_LEVELS[this.quality.level];
    this.maxPixelRatio = level.maxPixelRatio;
    this.lighting.setQuality(level);
    this.player.setBlobShadow(level.shadowMap === null);
    this.#resize();
    this.render();
  }

  #unlockAudio = () => {
    for (const type of UNLOCK_EVENTS) window.removeEventListener(type, this.#unlockAudio, true);
    this.audio.unlock();
  };

  #onContextRestored = () => this.render();

  /** Leaving the tab or app pauses the run and silences the music. */
  #onVisibilityChange = () => {
    this.audio.setHidden(document.hidden);
    if (document.hidden) this.manager.pause();
  };

  update(delta) {
    this.manager.update(delta);
    if (this.manager.isFrozen) return;
    this.player.update(delta);
    this.cameraController.update(delta, this.player.object.position);
  }

  render() {
    this.renderer.render(this.scene, this.cameraController.camera);
  }

  #resize = () => {
    const { clientWidth: width, clientHeight: height } = this.container;
    if (width === 0 || height === 0) return;

    const pixelRatio = Math.min(window.devicePixelRatio, this.maxPixelRatio);
    if (
      width === this.width &&
      height === this.height &&
      pixelRatio === this.renderer.getPixelRatio()
    ) {
      return;
    }

    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    this.cameraController.resize(width, height);
    this.render(); // Resizing clears the canvas, so redraw now to avoid a flash.
  };

  dispose() {
    this.stop();
    this.resizeObserver.disconnect();
    window.removeEventListener('resize', this.#resize);
    document.removeEventListener('visibilitychange', this.#onVisibilityChange);
    for (const type of UNLOCK_EVENTS) window.removeEventListener(type, this.#unlockAudio, true);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.#onContextRestored);
    this.audio.dispose();
    this.timer.dispose();
    this.input.dispose();
    this.ui.dispose();
    this.player.dispose();
    this.world.dispose();
    this.environments.dispose();
    this.material.dispose();
    this.lighting.dispose();
    this.sky.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
