---
name: kitchen-assassin-art-direction
description: Visual identity, 3D scene conventions, character roster, and verified dev commands for Kitchen Assassin (3D co-op cooking arcade game). Use when building 3D scenes, props, characters, HUD overlays, or generating concept/asset prompts for this repository.
---
# Kitchen Assassin Art Direction & Dev Reference

## Core Visual Identity

- **Style**: Playful, family-friendly 3D co-op cooking arcade game with a handcrafted miniature toybox aesthetic, chunky rounded geometry, generous bevels, soft corners, and high gameplay silhouette readability from a high top-down camera.
- **Signature motif**: Small polished brass sunrise emblem on cabinet pulls, chef toques, and vehicle badges.
- **Color palette**:
  - Floor tiles: pale honey-maple wood (`#eed19d` / `#dfb87d`)
  - Cabinets: turquoise teal (`#1d9a9e`)
  - Countertops: creamy ivory (`#fbf4e4`)
  - Hardware / accents: polished brass (`#d4a441`), mint turntable arrows (`#7ae3c7`)
  - Food & UI accents: vibrant tomato red, fresh lettuce green, golden cheese yellow, clean white chef uniforms, cobalt HUD ribbons.
- **Materials & lighting**: Stylized PBR (matte vinyl, soft sculpted clay, subtle hand-painted wood grain, satin steel, glossy highlights on food); warm overhead directional key light, subtle cool turquoise/blue fill, crisp contact shadows, soft ambient occlusion.
- **Avoid**: Photorealism, gritty/dirty textures, individual human fingers, excessive bloom/smoke/motion blur, blocked walking paths, tilted 3D HUD.

## Camera & Level Layout Conventions

- **Gameplay camera**: Fixed high three-quarter near-orthographic camera (~60° downward, slight ~12° yaw) keeping the entire playable island in sharp focus with top-left room for order tickets and lower corners clear for score/timer HUD.
- **Kitchen grid**: `10 × 10` tile grid (`src/game/kitchenGrid.ts`), perimeter workstations, central circular 4-pad wooden turntable spanning `2 × 2` tiles flush with counter height, and at least a continuous 2-tile walkable lane around it.
- **Standard workstation flow**: Rear ingredient bins (bun, lettuce, tomato, cheese, patty), upper-left cutting boards, upper-right twin gas ranges, lower-left sink + plate rack, right-edge serving conveyor, plus fire extinguisher access.
- **Planned level themes**: Volcanic mine suspended on chains, hot-air balloon wicker gondola, pirate ship deck, plus an S-road tabletop overworld level-select map.

## Chef Roster (6 Playable Characters)

Proportional guide: chibi 2 head-heights tall (excluding hat), capsule torso, short rounded limbs, mitten hands, three-lobed puffy white toque with brass sunrise pin, white apron with rounded pocket, distinct scarf + matching floor selection ring:

1. Chestnut owl — cyan scarf
2. Silver raccoon — red scarf
3. Human chef (warm brown skin, springy curls) — lime scarf
4. Ginger cat — amber scarf
5. Stocky older human chef (olive skin, auburn beard) — plum scarf
6. Human chef (deep brown skin, twist braids, teal manual wheelchair) — coral scarf

## Verified Project Commands

```bash
CI=true pnpm install --frozen-lockfile
pnpm dev        # Vite dev server on port 5173
pnpm typecheck  # tsc -b --noEmit
pnpm lint       # eslint .
pnpm test       # vitest run
pnpm build      # tsc -b && vite build
```
