# Bếp Trên Mây · Kitchen Assassin

Stylized 3D co-op cooking arcade game built with TypeScript, Vite, React 19, Three.js, and React Three Fiber.

## Features

- **3D Tabletop Overworld** with an animated food truck travelling across 3 themed stages:
  - `1-1` **Mỏ Núi Lửa** — suspended island on iron chains above glowing lava rivers
  - `1-2` **Bếp Khinh Khí Cầu** — braided wicker gondola drifting over golden-hour clouds
  - `1-5` **Tàu Cướp Biển** — wooden pirate ship deck sailing across turquoise waves
- **6 Playable Chibi Chefs** (Chestnut Owl, Silver Raccoon, Curls Chef, Ginger Cat, Beard Chef, and Wheelchair Braids Chef) supporting both **1P Chef-Switching** and **2P Local Co-op**.
- **Full Co-op Kitchen Loop**: ingredient bins, chopping boards, sizzling stoves with burn/fire hazards & red fire extinguisher foam spray, rotating 4-pad central wooden turntable, plate assembly, dirty plate returns & sink washing, order queue with `TIP x1–x4` streak multiplier, 1–3 star progression saved locally, and Web Audio arcade SFX.

## Controls

| Action | 1P Solo (2 Chefs) | 2P Local Co-op (P1 / P2) |
|---|---|---|
| Move | `WASD` or `↑ ↓ ← →` | `WASD` / `↑ ↓ ← →` |
| Pick up / Drop / Plate / Serve | `E` or `Space` | `E` / `Enter` or `.` |
| Chop / Wash / Spray Extinguisher | Hold `F` | Hold `F` / Hold `/` or `RCtrl` |
| Dash | `Q` or `Shift` | `Left Shift` / `Right Shift` |
| Switch Chef | `Tab` | — |
| Pause / Help | `Esc` or `P` | `Esc` or `P` |

## Development

Requires Node.js 22+ and `pnpm`.

```bash
pnpm install
pnpm dev
```

- `pnpm dev` — Start Vite dev server on port `5173`
- `pnpm build` — Type-check and build production assets to `dist/`
- `pnpm typecheck` — Run TypeScript project reference checks
- `pnpm lint` — Lint with ESLint
- `pnpm test` — Run unit tests with Vitest