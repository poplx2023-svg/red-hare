# Red Hare · Three Kingdoms

**[Play in English](https://poplx2023-svg.github.io/red-hare/#en) · [Watch 8 seconds of gameplay](https://poplx2023-svg.github.io/red-hare/ride.mp4) · [Download one HTML file](https://github.com/poplx2023-svg/red-hare/raw/refs/heads/play/docs/index.html) · [中文](README.md)**

[![Lü Bu and Red Hare kicking up spray at the ford](media/river.jpg)](https://poplx2023-svg.github.io/red-hare/#en)

Ride as Lü Bu across the Central Plains. The browser builds the horse, armour, armies, villages and river from code. It synthesizes the hoofbeats, wind and clashes of steel as you play. The 1.52 MB file includes Three.js and runs offline.

## Two ways to start

Open the game on a desktop with WebGL 2, a keyboard and a mouse. Try Chrome with hardware acceleration. Press **L** to switch between Chinese and English. Sound starts with the first input.

- **A quiet crossing.** Press **Y**, then hold **Shift + W**. Listen for the change as the hooves hit the water. Press **Z** for a different view, **O** to take a photo, **R** to try again and **Y** to return to the campaign. Finish any active battle, escort or trial before entering.
- **A charge at Tiger Gate.** From a new campaign, gallop straight down the road. Trigger Fury with **U** as the fight begins. Hold **J** to chain strikes. Once through the line, lock on with **R** and hold **W** to turn for another pass.

After the first battle, follow the gold marker to Xuchang. Use **E** to enter and meet Cao Cao. Or follow a road to Xinye or Jianye, recruit companions and try holding a city under your own banner.

| Explore the market | Lead a siege |
| --- | --- |
| ![Merchants at work in the city](media/market.jpg) | ![An assault on the south gate](media/siege.jpg) |

| Action | Keys |
| --- | --- |
| Move, gallop or sprint, jump on horseback | WASD, Shift, X |
| Look around, zoom | Mouse or arrows, wheel |
| Mount, dismount or call Red Hare | F |
| Strike, guard, dodge | Left mouse or J, right mouse or K, Space |
| Choose a guard direction | A, neutral or D. Tap K just before impact to parry |
| Switch weapon, track, draw and shoot | Q, R, hold and release J |
| Charge, rally, hold | 1, 2, 3 |
| Interact, talk, warband, map | E, T, Tab, M |
| Save outside battle, pause and settings, help | G, P, H |

Saves live in your browser. The hosted and downloaded games may have separate save storage. Touch controls are not implemented.

## How we made it

The project creator reports using **GPT-6.3 throughout development**, working in Codex. The creator set the constraints and judged the results. The real test came when we ran the code in a browser. The first gallop looked fine in stills, but a hoof could slide while bearing weight. We compared consecutive frames in world coordinates and used the last contact point to correct the leg pose. A jump had a different problem. The hind feet were landing first.

[![Successive poses from a jump over a training rail](media/jump.jpg)](MAKING-OF.md)

Our [landing test](tests/jumps.js) now checks four starting speeds, four stride phases and five locations. The first forehoof has to arrive before the hind pair in all 80 cases. We also found a false alarm in combat. A test stopped on the last frame of a three-hit combo. Extending the capture from 112 to 122 frames revealed the next strike.

- [Horse and rider](src/06-horse-rider.js) generates articulated meshes and solves the leg poses. [Movement and combat](src/10-movement-combat.js) checks the moving blade against bodies and gates.
- [River](src/04-river-bridges.js) records impacts in world space, so a ripple can drift downstream long after the hoof has left. [Sound](src/14-sound.js) uses Web Audio noise, filters and oscillators.
- [Soldiers](src/08-soldiers.js) share components and a texture atlas. [Lighting](src/18-lighting.js) can compute terrain horizons with WebGPU or fall back to the CPU. WebGL 2 draws the scene.
- The [in-depth development notes in Chinese](MAKING-OF.md) cover shader errors, test mistakes and remaining visual limits. Expect some shimmering in fine grass, repeated scenery, weapon clipping and an abrupt dismount camera change.

### Rebuild

Use Python 3.9+ from the repository root. The packer uses the standard library. Open `docs/index.html` directly after building.

```sh
python3 tools/pack.py
python3 tools/pack.py --check
```

[Tests and performance](QA.md) · [Third-party notices](NOTICE.md) · [Report a problem](https://github.com/poplx2023-svg/red-hare/issues/new)

If you enjoyed the ride, star the project to help others find it.
