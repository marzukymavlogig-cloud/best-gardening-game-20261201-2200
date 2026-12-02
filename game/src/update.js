// Sunny Acres — A Season of Growing.
// The rules: movement, planting, watering, harvesting, weeds, pests, the
// well, the seed shop, and the day/season calendar. Every action the player
// takes runs through interact() or the shop, and every change lands in the
// world's counters so the summary screen can score the season.

import {
  CROPS, CROP_ORDER, DAY_SECONDS, SEASON_DAYS, SEASONS, HARVEST_GOAL,
  GARDENER_SPEED, GARDENER_RADIUS, INTERACT_RADIUS, WATER_MAX,
  WATER_PER_WATERING, WATERED_GROWTH_MULT, PEST_GROWTH_MULT,
  WEED_EVERY_S, PEST_EVERY_S, WELL, STALL, VIEW_W, VIEW_H, HUD_H, BAR_H,
} from './config.js';
import { cropStage, nearestPlot, plotCenter, starsFor } from './world.js';
import { pick } from './random.js';
import {
  sfxPlant, sfxWater, sfxHarvest, sfxCoin, sfxWeed, sfxPest,
  sfxError, sfxDay, sfxWin, sfxStep, sfxBuy,
} from './audio.js';

export function showMessage(world, text) {
  world.message = text;
  world.messageTimer = 3;
}

function nearWell(g) {
  return Math.hypot(g.x - WELL.x, g.y - WELL.y) < WELL.r + 40;
}

function nearStall(g) {
  return g.x > STALL.x - 30 && g.x < STALL.x + STALL.w + 30
    && g.y > STALL.y - 30 && g.y < STALL.y + STALL.h + 30;
}

// One context action on the nearest plot (or the well / stall): weed, pest,
// plant, water, harvest — in that priority order.
export function interact(world, audio) {
  const g = world.gardener;
  if (nearWell(g)) {
    if (world.water >= WATER_MAX) {
      showMessage(world, 'Can is already full');
      sfxError(audio);
      return;
    }
    world.water = WATER_MAX;
    showMessage(world, 'Can refilled at the well');
    sfxWater(audio);
    return;
  }
  if (nearStall(g)) {
    world.shopOpen = true;
    world.screen = 'shop';
    return;
  }
  const plot = nearestPlot(world, g.x, g.y, INTERACT_RADIUS);
  if (!plot) {
    showMessage(world, 'Walk closer to a bed to tend it');
    return;
  }
  if (plot.weed) {
    plot.weed = false;
    world.weedsCleared += 1;
    showMessage(world, 'Weed pulled — the bed breathes again');
    sfxWeed(audio);
    return;
  }
  if (plot.crop && plot.crop.pest) {
    plot.crop.pest = false;
    world.pestsShooed += 1;
    showMessage(world, 'Aphids shooed away!');
    sfxPest(audio);
    return;
  }
  if (!plot.crop) {
    const type = world.selectedCrop;
    if (world.seeds[type] <= 0) {
      showMessage(world, `No ${CROPS[type].name} seeds — buy more at the shop (B)`);
      sfxError(audio);
      return;
    }
    world.seeds[type] -= 1;
    plot.crop = { type, progress: 0, watered: false, pest: false };
    world.planted += 1;
    showMessage(world, `${CROPS[type].name} seed planted`);
    sfxPlant(audio);
    return;
  }
  const stage = cropStage(plot.crop);
  if (stage === 4) {
    const type = plot.crop.type;
    world.basket[type] += 1;
    world.harvested += 1;
    const earned = CROPS[type].sell;
    world.coins += earned;
    world.coinsEarned += earned;
    plot.crop = null;
    plot.sparkle = 0.8;
    showMessage(world, `${CROPS[type].name} harvested — sold for ${earned} coins`);
    sfxHarvest(audio);
    sfxCoin(audio);
    return;
  }
  if (!plot.crop.watered) {
    if (world.water < WATER_PER_WATERING) {
      showMessage(world, 'Can is empty — refill at the well, left side');
      sfxError(audio);
      return;
    }
    world.water -= WATER_PER_WATERING;
    plot.crop.watered = true;
    plot.waterTimer = 0.9;
    g.watering = 0.7;
    world.wateredCount += 1;
    showMessage(world, 'Watered — it will grow much faster now');
    sfxWater(audio);
    return;
  }
  showMessage(world, 'Already watered — give it a little sun');
}

export function buySeed(world, audio, type) {
  const cost = CROPS[type].seed;
  if (world.coins < cost) {
    showMessage(world, `Not enough coins for ${CROPS[type].name} seeds (${cost})`);
    sfxError(audio);
    return false;
  }
  world.coins -= cost;
  world.seeds[type] += 1;
  showMessage(world, `Bought 1 ${CROPS[type].name} seed for ${cost} coins`);
  sfxBuy(audio);
  return true;
}

function endSeason(world, audio) {
  const stars = starsFor(world);
  world.summary = { stars, metGoal: world.harvested >= HARVEST_GOAL };
  world.screen = 'summary';
  sfxWin(audio);
}

function advanceDay(world, audio) {
  world.day += 1;
  world.dayTime = 0;
  if (world.day > SEASON_DAYS) {
    endSeason(world, audio);
    return;
  }
  // Overnight, watered plots dry out a little: half of them stay watered.
  for (const plot of world.plots) {
    if (plot.crop && plot.crop.watered && world.rng() < 0.5) plot.crop.watered = false;
  }
  showMessage(world, `Day ${world.day} of ${SEASON_DAYS} — ${world.season}`);
  sfxDay(audio);
}

function spawnWeed(world) {
  const empty = world.plots.filter((p) => !p.crop && !p.weed);
  if (empty.length === 0) return;
  pick(world.rng, empty).weed = true;
}

function spawnPest(world) {
  const growing = world.plots.filter((p) => p.crop && cropStage(p.crop) < 4 && !p.crop.pest);
  if (growing.length === 0) return;
  pick(world.rng, growing).crop.pest = true;
  showMessage(world, 'Aphids on a crop! Walk over and press E to shoo them');
}

function moveGardener(world, dt, input) {
  const g = world.gardener;
  let dx = 0;
  let dy = 0;
  if (input.held.has('KeyA') || input.held.has('ArrowLeft')) dx -= 1;
  if (input.held.has('KeyD') || input.held.has('ArrowRight')) dx += 1;
  if (input.held.has('KeyW') || input.held.has('ArrowUp')) dy -= 1;
  if (input.held.has('KeyS') || input.held.has('ArrowDown')) dy += 1;
  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    g.x += (dx / len) * GARDENER_SPEED * dt;
    g.y += (dy / len) * GARDENER_SPEED * dt;
    g.dir = dx !== 0 ? Math.sign(dx) : g.dir;
    g.moving = true;
    g.moveTarget = null;
  } else if (g.moveTarget) {
    const d = Math.hypot(g.moveTarget.x - g.x, g.moveTarget.y - g.y);
    if (d < 6) {
      g.moveTarget = null;
      g.moving = false;
    } else {
      g.x += ((g.moveTarget.x - g.x) / d) * GARDENER_SPEED * dt;
      g.y += ((g.moveTarget.y - g.y) / d) * GARDENER_SPEED * dt;
      g.dir = g.moveTarget.x - g.x !== 0 ? Math.sign(g.moveTarget.x - g.x) : g.dir;
      g.moving = true;
    }
  } else {
    g.moving = false;
  }
  g.x = Math.max(24, Math.min(VIEW_W - 24, g.x));
  g.y = Math.max(HUD_H + 24, Math.min(VIEW_H - BAR_H - 24, g.y));
  if (g.moving) {
    g.stepTimer += dt;
    if (g.stepTimer > 0.3) {
      g.stepTimer = 0;
      return true; // stepped
    }
  }
  return false;
}

export function update(world, dt, input, audio) {
  world.time += dt;
  if (world.screen !== 'playing') return;
  world.stats.time += dt;

  // The calendar: days pass, then the season ends in a summary.
  world.dayTime += dt;
  if (world.dayTime >= DAY_SECONDS) advanceDay(world, audio);
  if (world.screen !== 'playing') return;

  // Crops grow; watered ones sprint, pest-ridden ones crawl.
  for (const plot of world.plots) {
    if (plot.waterTimer > 0) plot.waterTimer -= dt;
    if (plot.sparkle > 0) plot.sparkle -= dt;
    const crop = plot.crop;
    if (!crop || crop.progress >= 1) continue;
    let rate = 1 / CROPS[crop.type].growTime;
    if (crop.watered) rate *= WATERED_GROWTH_MULT;
    if (crop.pest) rate *= PEST_GROWTH_MULT;
    crop.progress = Math.min(1, crop.progress + rate * dt);
  }

  // Weeds and aphids visit on their own timers.
  world.weedTimer -= dt;
  if (world.weedTimer <= 0) {
    world.weedTimer = WEED_EVERY_S * (0.7 + world.rng() * 0.6);
    spawnWeed(world);
  }
  world.pestTimer -= dt;
  if (world.pestTimer <= 0) {
    world.pestTimer = PEST_EVERY_S * (0.7 + world.rng() * 0.6);
    spawnPest(world);
  }

  if (world.gardener.watering > 0) world.gardener.watering -= dt;
  if (moveGardener(world, dt, input)) sfxStep(audio);
  if (world.messageTimer > 0) world.messageTimer -= dt;
}

// Click handling while playing: the shop button, a seed slot, a plot, or a
// walk-to spot. Returns true when the click was used by the HUD.
export function handleClick(world, audio, click) {
  if (!click) return false;
  const { x, y } = click;
  // SHOP button in the HUD.
  if (x > 1080 && x < 1260 && y > 12 && y < 52) {
    world.shopOpen = true;
    world.screen = 'shop';
    return true;
  }
  // Seed slots in the bottom bar select a crop (keys 1-5 do the same).
  if (y > VIEW_H - BAR_H + 40 && y < VIEW_H - 40) {
    for (let i = 0; i < CROP_ORDER.length; i++) {
      const sx = 20 + i * 150;
      if (x > sx && x < sx + 140) {
        world.selectedCrop = CROP_ORDER[i];
        showMessage(world, `${CROPS[CROP_ORDER[i]].name} seeds selected`);
        return true;
      }
    }
  }
  // Clicking a plot walks to it and tends it when close enough.
  const plot = nearestPlot(world, x, y, 70);
  if (plot) {
    const c = plotCenter(plot);
    world.gardener.moveTarget = { x: c.x, y: c.y + 60 };
    const g = world.gardener;
    if (Math.hypot(c.x - g.x, c.y - g.y) < INTERACT_RADIUS) interact(world, audio);
    return true;
  }
  // Anywhere else in the garden: walk there.
  if (y > HUD_H && y < VIEW_H - BAR_H) {
    world.gardener.moveTarget = { x, y };
    return true;
  }
  return false;
}
