# Sunny Acres — A Season of Growing

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/marzukymavlogig-cloud/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/marzukymavlogig-cloud/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An original gardening game built for the [make.fun bounty "Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200). Tend six garden beds through an 8-day season: plant five crops (tomato, carrot, pumpkin, sunflower, strawberry), water them with the can you carry, pull weeds, shoo aphids, refill at the well, buy seeds at the shop, and harvest a full basket before the season ends. Your harvest is scored with a 1–3 star rating.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

- **WASD / arrows** — move the gardener (or click anywhere to walk there)
- **E** — plant / water / harvest the nearest bed, pull a weed, shoo aphids, refill at the well
- **1–5** — choose seeds (tomato, carrot, pumpkin, sunflower, strawberry)
- **B** — seed shop (click a row or press 1–5 to buy)
- **P** — pause · **R** — restart the season · **M** — mute

Watered crops grow three times faster; aphids nearly stop growth until shooed; weeds block empty plots. Each day lasts 18 seconds and the season runs 8 days — harvest 10 crops to meet the goal.

## Tech

Vanilla JavaScript + canvas, no libraries, no network requests, all art drawn in code and all sounds synthesised with WebAudio. Static files under `game/`; `main.ts` hands the game in with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
