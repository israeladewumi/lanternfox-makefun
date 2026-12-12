# LANTERNFOX: wrong turns pay

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/israeladewumi/lanternfox-makefun/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/israeladewumi/lanternfox-makefun/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

Entered in [Make the best maze game](https://make.fun/bounty/best-maze-game-20261212-1200) on make.fun.

A storybook hedge-maze game where dead ends are not wasted steps: every dead
end banks **Glow**, and 3 Glow burns a shortcut straight through a hedge.
The clock never stops, so every detour is a priced decision.

- **24 levels in 3 gardens** — Dawn Hedge, Twilight Orchard, Midnight Conservatory
- **72 medals** — Swift, Surefoot and Lantern on every level
- **4 route-changing tools** — Hedge Shears, Firefly Scout, Compass Thread, Brass Key
- **3 modes** — Campaign, Sprint, Endless Hedge
- A parchment map that inks in cell by cell as the fox explores, a golden
  gate always pointed to by compass, and every run timed and step-counted
  with the score arithmetic printed on the HUD.

## Play

Serve the `game/` folder with any static file server and open `index.html`
in a desktop browser. No network requests, no build step, no libraries.

- WASD / arrow keys walk; click a lit corridor to auto-walk the known path
- `1` Hedge Shears, `2` Firefly Scout, `3` Compass Thread, `4` Brass Key
- `R` restart, `M` garden map, `Enter` next level

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` via
`buildDossier` from `vendor/makefun-game.ts`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built for the make.fun "Make the best maze game" bounty.
