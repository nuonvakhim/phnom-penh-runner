# Environment assets

What each place needs, and what it uses today. Every model in the game is a
**stylised placeholder** built in code from simple shapes. None is an accurate
model of a real building.

## Requirements for every environment

| Asset | Requirement |
| --- | --- |
| Street sides | At least 3 for the left and 3 for the right, each 30 m long (z = 0 to -30, at most 2.5 m over either end) |
| Free space | Nothing below 5 m within 4 m of the road's centre |
| Landmark (optional) | One street side with the famous building, up to about 40 m from the road |
| Ground | 30 m of ground on both sides; lanes and road marks are shared by all places, but their colours can differ |
| Skyline | Low, hazy shapes about 124 m ahead |
| Obstacles | At least one to jump over, one to slide under and one to avoid. Sizes go in `OBSTACLES` and must match the model within 12 cm |
| Music | A loop of 25 seconds or more, in `src/audio/synth.js` or as a file |
| Atmosphere | Sky, horizon, cloud, sun and fill-light colours, and fog distances |

**Budget:** up to about 15,000 triangles for each street side and 1,300 for each
obstacle. Colours are stored in the vertices and all models share one material,
so there are no textures.

**Replacing a placeholder with a real model:** use glTF (`.glb`) with metres as
units, +Y up, the front facing +X, and the origin on the ground at the middle of
the front wall. The loader does not read `.glb` files yet. Adding that needs
Three.js' GLTFLoader (MIT, already installed). Check that each model's licence
allows use in a public game.

## Phnom Penh Riverside (built)

- **Placeholders in use:** shophouses, a temple with a tiered roof, river
  promenade, palms, pavilion, Cambodian flags, wooden boats, power lines.
- **Obstacles:** barrier, motorbike (jump); krama banner (slide); tuk-tuk, food
  cart (avoid).
- **Better with real assets:** Royal Palace buildings, Preah Sisowath Quay street
  furniture, Tonle Sap boats, a recorded tune.

## Central Market (built)

- **Placeholders in use:** gold shops, long ochre market wings with ventilation
  slots, a stepped dome with a lantern and a clock, stalls, clothes rails, cyclos,
  pennants over the street.
- **Obstacles:** fruit crates, motorbike (jump); clothes rail (slide); market
  stall, cyclo (avoid).
- **Better with real assets:** the Art Deco dome and its four wings, jewellery
  counters, shop signs in Khmer.

## Wat Phnom (built)

- **Placeholders in use:** the hill with a white stupa, grand staircase, naga
  railings and lions, a flower clock, old trees, colonial villas, offering stands,
  a balloon seller and macaques.
- **Obstacles:** lotus baskets, motorbike (jump); jasmine garland (slide); tour
  van, flower cart (avoid). The stupa, nagas and lions are sacred, so they are
  scenery only.
- **Left out for now:** the temple hall (vihara) beside the stupa.
- **Better with real assets:** the stupa, the naga staircase and its lions, the
  flower clock, the villas around the park.

## Koh Pich (built)

- **Placeholders in use:** a triumphal arch across the road, glass towers with neon
  signs, European-style terraces, a wedding hall with a gold dome, a fountain plaza,
  palms with light strings, the bridge and skyline in the distance.
- **Obstacles:** traffic cones, motorbike (jump); height barrier (slide); SUV, tree
  planter (avoid).
- **Mood:** dusk with lit windows, modern beat.
- **Better with real assets:** the arch, the wedding halls and theatre, the terraces,
  the bridge to the island, shop signs in Khmer.

## Angkor Wat, Siem Reap (built)

- **Placeholders in use:** the five towers straight ahead with the sun behind them,
  a temple gate over the road, the moat with naga railings and lotus, a stone
  gallery, a library, a ruin held by tree roots, sugar palms, houses on stilts,
  the visitors' balloon. The road stands for the causeway.
- **Obstacles:** fallen stones, motorbike (jump); tree roots (slide); ox cart,
  stacked stones (avoid). This is a sacred site: towers, gates and nagas are scenery
  only, and there are no religious statues.
- **Mood:** golden sunrise, slow flute and gong.
- **Left out for now:** the carved reliefs, the faces of the Bayon.
- **Better with real assets:** the temple and its towers, the gate, the naga
  railings, the tree roots of Ta Prohm, a recording of traditional music.

## Koh Rong (built)

- **Placeholders in use:** a wooden pier with a hut and long-tail boats, palms that
  lean over the road with lanterns between them, bungalows, a beach bar, hammocks,
  sunbeds, a volleyball net, a swing in the sea, rocks, islands and sails in the
  distance.
- **Obstacles:** driftwood, sandcastle (jump); fishing net (slide); surfboard rack,
  boat (avoid).
- **Mood:** bright midday sun, holiday tune with strummed chords.
- **Better with real assets:** the pier, long-tail boats, bungalows, palms, moving
  water, sounds of the sea.
