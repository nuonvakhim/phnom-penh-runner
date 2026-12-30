import { Game } from './core/Game.js';

try {
  const game = new Game(document.querySelector('#game'), document.querySelector('#ui'));
  game.start();

  // Console access while developing; removed from production builds.
  if (import.meta.env.DEV) window.__game = game;
} catch (error) {
  console.error(error);
  const message = document.querySelector('#fatal-error');
  message.textContent =
    'Phnom Penh Runner could not start. Please check that WebGL is enabled in your browser.';
  message.hidden = false;
}
