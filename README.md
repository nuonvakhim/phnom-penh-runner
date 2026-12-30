# Phnom Penh Runner

A browser-based 3D endless runner set on the Phnom Penh riverside, built with
JavaScript, Three.js and Vite.

**Version:** 1.0.0. See [Tested on](#tested-on) before a public release.

## Run

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # development server at http://localhost:5173
npm test         # unit tests for the game rules, models, audio and saving
npm run build    # production build in dist/
npm run preview  # serve the production build
```

To test on a phone on the same Wi-Fi, run `npm run dev -- --host` and open the
Network address it prints.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move left | Left arrow / A | Swipe left |
| Move right | Right arrow / D | Swipe right |
| Jump | Up arrow / W / Space | Swipe up |
| Slide | Down arrow / S | Swipe down |
| Pause / resume | Escape | Tap the pause button |
| Run again | Enter | Tap the button |
| Mute | M | Tap the speaker button |

Sliding in mid-air dives to the ground. Jumping cancels a slide.

## Obstacles

| Obstacle | How to pass |
| --- | --- |
| Striped barrier, motorbike | Jump, or change lane |
| Banner | Slide, or change lane |
| Tuk-tuk, food cart | Change lane |

## Scoring

Each metre is worth 1 point and each coin 10. Speed rises from 11 to 24 m/s over
about 110 seconds, and obstacle rows get closer together. Coins always mark a
safe way through.

## Saving

Coins, best score and owned items are kept in the browser's LocalStorage under
`phnom-penh-runner:save`. Characters, scarves and prices are in
`src/config/catalog.js`.

## Sound

All sounds and the music are generated in code when the game opens, so there is
nothing to download. To use recordings, see `src/config/audio.js`.

## Graphics levels

Automatic by default: if the game runs below 48 FPS, it lowers the resolution
and shadows. Players can also choose High or Low in Settings. The levels are in
`QUALITY_LEVELS` in `src/config/constants.js`.

## Deploy

```bash
npm ci
npm test
npm run build
```

Upload everything inside `dist/` to any static web host. There is no server code,
database or secret configuration. All addresses are relative, so the game works
at the root of a domain or in any folder.

- **Serve it over HTTP(S).** Opening `dist/index.html` as a file does not work.
- **Caching:** files in `assets/` have a unique name for every version and can be
  cached for a year. Do not cache `index.html` for long, or players keep the old
  version.
- **Licences:** keep `third-party-licenses.txt`; the Three.js and Howler licences
  require it.
- **Saved games** belong to the web address. Moving to another domain starts
  every player from zero.

## Tested on

| Browser | Result |
| --- | --- |
| Chrome, Edge and Firefox on Windows | Everything, including sound |
| WebKit test build on Windows (Safari's engine) | Everything except sound, which that build does not support |
| Real iPhone, iPad, Mac Safari or Android phone | **Not tested yet** |

On an iPhone, the silent switch may also mute the game.

## Structure

| Path | Purpose |
| --- | --- |
| `src/main.js` | Entry point and start-up error message |
| `src/config/constants.js` | Lane sizes, colours, movement, camera and render settings |
| `src/config/catalog.js` | Characters, scarves and prices |
| `src/core/Game.js` | Renderer, scene, main loop, resizing, clean-up |
| `src/core/GameManager.js` | Rules of the game: menu, run, pause, crash, restart |
| `src/core/CollisionSystem.js` | Obstacle and coin collision checks |
| `src/core/QualityMonitor.js` | Chooses the graphics level from frame times |
| `src/core/ScoreManager.js` | Distance, coins and score |
| `src/core/difficulty.js` | Speed and difficulty by distance |
| `src/audio/AudioManager.js` | Plays sounds and music with Howler |
| `src/audio/synth.js` | Generates every sound (runs in `synthWorker.js`) |
| `src/progress/PlayerProgress.js` | Coins, best scores, owned items and settings |
| `src/progress/SaveManager.js` | Reads and writes LocalStorage safely |
| `src/ui/UIManager.js` | Shows screens and reports button presses |
| `src/ui/ItemGrid.js` | Item cards for the character and shop screens |
| `src/input/InputController.js` | Keyboard and swipe input |
| `src/camera/CameraController.js` | Responsive framing, menu view and following |
| `src/player/Player.js` | Character: looks, meshes, movement and animation together |
| `src/player/PlayerMovement.js` | Movement rules (no Three.js) |
| `src/player/PlayerAnimation.js` | Run, jump and slide poses |
| `src/core/ObjectPool.js` | Reuses objects during play |
| `src/world/WorldGenerator.js` | Creates the world ahead and recycles it behind |
| `src/world/RoadManager.js` | Endless street made of recycled segments |
| `src/world/CoursePlanner.js` | Decides which obstacles and coins come next, fairly (no Three.js) |
| `src/world/ObstacleManager.js` | Pooled obstacle meshes |
| `src/world/CoinManager.js` | All coins in one instanced mesh |
| `src/world/SceneryManager.js` | Dresses each road segment with a city side and a river side |
| `src/world/Sky.js` | Sky, clouds and hazy skyline |
| `src/world/models/` | Low-poly models built in code: obstacles, props, buildings, street sides |
| `src/utils/lanes.js` | Lane positions |
| `src/utils/geometry.js` | Low-poly building blocks that share one material |
| `src/world/Lighting.js` | Sun, shadows and sky light |
| `tests/` | Unit tests, run with Node's built-in test runner |

World axes: +X is right, +Y is up, and Dara runs towards -Z. One unit is one metre.
