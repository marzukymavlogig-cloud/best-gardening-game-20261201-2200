// Sunny Acres — A Season of Growing.
// World state: the gardener, 6 beds x 3 plots, seeds, harvest basket, coins,
// the season calendar, weeds, pests and the watering can. No logic here —
// update.js moves it, render.js draws it.

import {
  BED_ORIGINS, BED_W, BED_H, PLOT_W, PLOT_H, SPAWN, WATER_MAX,
  CROP_ORDER, SEASON_DAYS, SEASONS,
} from './config.js';
import { makeRng } from './random.js';

export function makePlot(bed, index, x, y) {
  return {
    bed, index, x, y, w: PLOT_W, h: PLOT_H,
    crop: null, // { type, progress 0..1, watered, pest }
    weed: false,
    waterTimer: 0, // seconds of watering glow left
    sparkle: 0, // harvest sparkle timer
  };
}

export function makeWorld(seed = 20261201) {
  const rng = makeRng(seed);
  const plots = [];
  BED_ORIGINS.forEach((origin, bed) => {
    for (let i = 0; i < 3; i++) {
      const x = origin.x + 14 + i * (PLOT_W + 14);
      const y = origin.y + 12;
      plots.push(makePlot(bed, i, x, y));
    }
  });
  return {
    seed,
    rng,
    time: 0,
    screen: 'title', // title | playing | paused | shop | summary
    prevScreen: 'playing',
    seasonIndex: 0,
    season: SEASONS[0],
    day: 1, // 1..SEASON_DAYS
    dayTime: 0, // seconds into the current day
    gardener: {
      x: SPAWN.x, y: SPAWN.y, dir: 1, moving: false,
      moveTarget: null, stepTimer: 0, watering: 0,
    },
    plots,
    selectedCrop: 'tomato',
    seeds: { tomato: 3, carrot: 2, pumpkin: 1, sunflower: 2, strawberry: 1 },
    basket: { tomato: 0, carrot: 0, pumpkin: 0, sunflower: 0, strawberry: 0 },
    coins: 12,
    water: WATER_MAX,
    harvested: 0,
    planted: 0,
    wateredCount: 0,
    weedsCleared: 0,
    pestsShooed: 0,
    coinsEarned: 0,
    weedTimer: 8,
    pestTimer: 16,
    shopOpen: false,
    message: '',
    messageTimer: 0,
    summary: null, // { stars, metGoal } once the season ends
    stats: { time: 0 },
  };
}

export function plotCenter(plot) {
  return { x: plot.x + plot.w / 2, y: plot.y + plot.h / 2 };
}

export function nearestPlot(world, x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const plot of world.plots) {
    const c = plotCenter(plot);
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < bestD) { best = plot; bestD = d; }
  }
  return best;
}

export function cropStage(crop) {
  // 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready to harvest.
  if (!crop) return -1;
  if (crop.progress >= 1) return 4;
  if (crop.progress >= 0.72) return 3;
  if (crop.progress >= 0.42) return 2;
  if (crop.progress >= 0.14) return 1;
  return 0;
}

export function starsFor(world) {
  if (world.harvested >= 14) return 3;
  if (world.harvested >= 10) return 2;
  if (world.harvested >= 5) return 1;
  return 0;
}
