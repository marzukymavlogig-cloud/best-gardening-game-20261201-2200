// Deterministic scene presets for screenshots (?scene=garden|water|shop|summary).
// Each one arranges the live game — beds with crops at several stages, the
// gardener with the watering can, the seed and harvest inventory, and the
// season calendar — into a frame that shows the garden at its best, then the
// normal loop keeps running from there. Nothing here is a mock render.

import { CROP_ORDER } from './config.js';

function setPlot(world, bed, index, type, progress, watered) {
  const plot = world.plots[bed * 3 + index];
  plot.crop = { type, progress, watered: !!watered, pest: false };
  plot.weed = false;
}

export function applyScene(world, name) {
  world.screen = 'playing';
  world.messageTimer = 3;
  if (name === 'garden') {
    // Cover: every growth stage on show, a weed, an aphid, full inventory.
    world.day = 3;
    world.dayTime = 6;
    world.coins = 34;
    world.harvested = 4;
    world.seeds = { tomato: 3, carrot: 4, pumpkin: 2, sunflower: 3, strawberry: 2 };
    world.basket = { tomato: 2, carrot: 1, pumpkin: 0, sunflower: 1, strawberry: 0 };
    setPlot(world, 0, 0, 'tomato', 0.05, true); // seed
    setPlot(world, 0, 1, 'carrot', 0.3, true); // sprout
    setPlot(world, 0, 2, 'pumpkin', 0.55, true); // growing
    setPlot(world, 1, 0, 'sunflower', 0.85, true); // mature
    setPlot(world, 1, 1, 'tomato', 1, true); // ready
    setPlot(world, 1, 2, 'strawberry', 0.6, false); // growing, dry
    setPlot(world, 2, 0, 'carrot', 1, true); // ready
    setPlot(world, 2, 1, 'sunflower', 0.2, true); // sprout
    setPlot(world, 2, 2, 'pumpkin', 1, true); // ready, big
    world.plots[3 * 3 + 0].weed = true;
    setPlot(world, 3, 1, 'strawberry', 0.8, true);
    world.plots[3 * 3 + 1].crop.pest = true; // aphids
    setPlot(world, 4, 0, 'tomato', 0.45, true);
    setPlot(world, 5, 2, 'carrot', 0.75, true);
    world.gardener.x = 640;
    world.gardener.y = 270;
    world.gardener.dir = 1;
    world.gardener.watering = 0.7;
    world.message = 'Spring, Day 3 — the garden is coming alive';
  } else if (name === 'water') {
    // Watering in progress beside the well, droplets on the soil.
    world.day = 2;
    world.dayTime = 9;
    world.coins = 18;
    world.harvested = 1;
    setPlot(world, 0, 0, 'tomato', 0.4, true);
    setPlot(world, 0, 1, 'tomato', 0.4, true);
    setPlot(world, 0, 2, 'carrot', 0.6, true);
    setPlot(world, 1, 0, 'sunflower', 0.9, true);
    setPlot(world, 1, 1, 'pumpkin', 0.5, false);
    setPlot(world, 3, 0, 'strawberry', 1, true);
    world.plots[0].waterTimer = 0.9;
    world.plots[1].waterTimer = 0.9;
    world.gardener.x = 300;
    world.gardener.y = 250;
    world.gardener.dir = 1;
    world.gardener.watering = 0.7;
    world.water = 68;
    world.message = 'Watered — growth is three times faster';
  } else if (name === 'shop') {
    // The seed shop open over a busy garden.
    world.day = 4;
    world.dayTime = 4;
    world.coins = 41;
    world.harvested = 6;
    world.basket = { tomato: 3, carrot: 2, pumpkin: 1, sunflower: 0, strawberry: 0 };
    setPlot(world, 0, 0, 'tomato', 1, true);
    setPlot(world, 0, 1, 'carrot', 0.7, true);
    setPlot(world, 1, 0, 'sunflower', 0.35, true);
    setPlot(world, 2, 2, 'pumpkin', 0.85, true);
    world.gardener.x = 1060;
    world.gardener.y = 500;
    world.shopOpen = true;
    world.screen = 'shop';
    world.message = 'Seed Shop — stock up for the season';
  } else if (name === 'summary') {
    // Season-end summary with three stars.
    world.day = 8;
    world.dayTime = 17.5;
    world.harvested = 15;
    world.planted = 17;
    world.wateredCount = 22;
    world.weedsCleared = 5;
    world.pestsShooed = 3;
    world.coinsEarned = 96;
    world.coins = 58;
    world.basket = { tomato: 6, carrot: 4, pumpkin: 2, sunflower: 2, strawberry: 1 };
    setPlot(world, 0, 0, 'tomato', 1, true);
    setPlot(world, 0, 1, 'carrot', 1, true);
    setPlot(world, 1, 0, 'sunflower', 1, true);
    world.stats.time = 143;
    world.summary = { stars: 3, metGoal: true };
    world.screen = 'summary';
  }
}
