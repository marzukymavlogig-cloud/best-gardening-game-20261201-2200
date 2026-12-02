// Sunny Acres — A Season of Growing.
// Everything on screen, drawn in canvas code: grass and beds, crops at
// five growth stages, the gardener with the watering can in hand, weeds and
// aphids, the well and seed stall, the season calendar, the seed and harvest
// inventory, the shop, and the title / pause / summary screens.

import {
  VIEW_W, VIEW_H, HUD_H, BAR_H, CROPS, CROP_ORDER, SEASON_DAYS,
  HARVEST_GOAL, WATER_MAX, WELL, STALL, BED_W, BED_H,
} from './config.js';
import { cropStage, plotCenter } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawSeedIcon(ctx, type, x, y, s) {
  // A tiny seed packet: coloured square, sprout, and the crop's fruit dot.
  const c = CROPS[type];
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, x, y, s, s, 4);
  ctx.fill();
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = c.leaf;
  ctx.beginPath();
  ctx.ellipse(x + s * 0.32, y + s * 0.38, s * 0.1, s * 0.2, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.62, y + s * 0.38, s * 0.1, s * 0.2, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.fruit;
  circle(ctx, x + s * 0.5, y + s * 0.68, s * 0.16);
}

function drawCrop(ctx, plot) {
  const crop = plot.crop;
  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h / 2;
  const stage = cropStage(crop);
  const c = CROPS[crop.type];
  if (stage === 0) {
    // Seeds: three little dots in the soil.
    ctx.fillStyle = '#8d6e63';
    circle(ctx, cx - 14, cy + 6, 3.5);
    circle(ctx, cx, cy + 10, 3.5);
    circle(ctx, cx + 14, cy + 6, 3.5);
    return;
  }
  // Stems and leaves grow with the stage.
  const h = stage === 1 ? 14 : stage === 2 ? 26 : stage === 3 ? 36 : 42;
  ctx.strokeStyle = c.stem;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 16);
  ctx.lineTo(cx, cy + 16 - h);
  ctx.stroke();
  ctx.fillStyle = c.leaf;
  const leafR = stage === 1 ? 7 : stage === 2 ? 11 : 15;
  ctx.beginPath();
  ctx.ellipse(cx - 12, cy + 14 - h * 0.55, leafR, leafR * 0.55, -0.6, 0, Math.PI * 2);
  ctx.ellipse(cx + 12, cy + 14 - h * 0.55, leafR, leafR * 0.55, 0.6, 0, Math.PI * 2);
  ctx.fill();
  if (stage === 1) return;
  if (stage === 2) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12 - h, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Mature and ready: the crop's fruit, bigger and brighter when ready.
  const fruitR = crop.type === 'pumpkin' ? (stage === 4 ? 20 : 14)
    : crop.type === 'sunflower' ? (stage === 4 ? 17 : 12)
    : (stage === 4 ? 11 : 8);
  const topY = cy + 14 - h;
  if (crop.type === 'sunflower') {
    ctx.fillStyle = '#ffd43b';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * fruitR, topY + Math.sin(a) * fruitR, 6, 3, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7048e8';
    circle(ctx, cx, topY, fruitR * 0.55);
  } else if (crop.type === 'carrot') {
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 8, topY - 4);
    ctx.lineTo(cx + 8, topY - 4);
    ctx.lineTo(cx, topY + 16);
    ctx.closePath();
    ctx.fill();
  } else if (crop.type === 'strawberry') {
    ctx.fillStyle = c.fruit;
    circle(ctx, cx - 8, topY + 2, 6);
    circle(ctx, cx + 8, topY + 2, 6);
    circle(ctx, cx, topY - 6, 6);
  } else {
    ctx.fillStyle = c.fruit;
    circle(ctx, cx, topY, fruitR);
    if (stage === 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      circle(ctx, cx - fruitR * 0.35, topY - fruitR * 0.35, fruitR * 0.25);
    }
  }
  if (stage === 4) {
    // Ready crops glow gold so the player can spot them at a glance.
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (crop.pest) {
    // Aphids: three black dots crawling on the leaves.
    ctx.fillStyle = '#212529';
    circle(ctx, cx - 16, topY + 6, 3);
    circle(ctx, cx - 8, topY + 12, 3);
    circle(ctx, cx + 14, topY + 8, 3);
  }
}

function drawPlot(ctx, plot, time) {
  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h / 2;
  // Soil: darker and richer when watered.
  ctx.fillStyle = plot.crop && plot.crop.watered ? '#5c3d24' : '#7a5230';
  roundRect(ctx, plot.x, plot.y, plot.w, plot.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(plot.x + 8, plot.y + (plot.h / 4) * i);
    ctx.lineTo(plot.x + plot.w - 8, plot.y + (plot.h / 4) * i);
    ctx.stroke();
  }
  if (plot.weed) {
    // A weed: spiky dark-green tuft.
    ctx.strokeStyle = '#2b8a3e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 14);
      ctx.quadraticCurveTo(cx + i * 7, cy - 4, cx + i * 11, cy - 16);
      ctx.stroke();
    }
  }
  if (plot.crop) drawCrop(ctx, plot);
  if (plot.waterTimer > 0) {
    // Watering droplets falling on the plot.
    ctx.fillStyle = 'rgba(116,192,252,0.9)';
    for (let i = 0; i < 6; i++) {
      const dx = ((i * 37 + time * 220) % 80) - 40;
      const dy = ((i * 53 + time * 260) % 70) - 60;
      circle(ctx, cx + dx, cy + dy, 3);
    }
  }
  if (plot.sparkle > 0) {
    ctx.fillStyle = `rgba(255,212,59,${plot.sparkle})`;
    circle(ctx, cx - 20, cy - 20, 4);
    circle(ctx, cx + 18, cy - 24, 3);
    circle(ctx, cx + 24, cy + 16, 4);
  }
}

function drawGardener(ctx, world) {
  const g = world.gardener;
  const bob = g.moving ? Math.sin(world.time * 12) * 2 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y + 16, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green overalls, straw hat.
  ctx.fillStyle = '#2f9e44';
  roundRect(ctx, g.x - 11, g.y - 6 + bob, 22, 22, 7);
  ctx.fill();
  ctx.fillStyle = '#ffd8a8';
  circle(ctx, g.x, g.y - 14 + bob, 10);
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y - 20 + bob, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  circle(ctx, g.x, g.y - 22 + bob, 8);
  // The watering can, always in hand on the side the gardener faces.
  const canX = g.x + g.dir * 20;
  const canY = g.y + 2 + bob;
  ctx.fillStyle = '#74c0fc';
  roundRect(ctx, canX - 9, canY - 8, 18, 14, 4);
  ctx.fill();
  ctx.strokeStyle = '#1971c2';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(canX + g.dir * 9, canY - 4);
  ctx.lineTo(canX + g.dir * 20, canY + 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(canX - g.dir * 9, canY - 4);
  ctx.quadraticCurveTo(canX - g.dir * 16, canY - 8, canX - g.dir * 14, canY + 2);
  ctx.stroke();
  // Water arc while watering.
  if (g.watering > 0) {
    ctx.fillStyle = 'rgba(116,192,252,0.9)';
    for (let i = 0; i < 7; i++) {
      const t = (world.time * 3 + i * 0.13) % 1;
      circle(ctx, canX + g.dir * (22 + t * 34), canY + 8 + t * t * 26, 3);
    }
  }
  // Interaction hint ring.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(g.x, g.y, 24, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWell(ctx) {
  ctx.fillStyle = '#868e96';
  roundRect(ctx, WELL.x - 52, WELL.y - 40, 104, 80, 10);
  ctx.fill();
  ctx.fillStyle = '#1971c2';
  circle(ctx, WELL.x, WELL.y, 30);
  ctx.fillStyle = '#74c0fc';
  circle(ctx, WELL.x, WELL.y, 22);
  ctx.strokeStyle = '#5c3d24';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(WELL.x - 40, WELL.y - 38);
  ctx.lineTo(WELL.x - 40, WELL.y - 62);
  ctx.lineTo(WELL.x + 40, WELL.y - 62);
  ctx.lineTo(WELL.x + 40, WELL.y - 38);
  ctx.stroke();
  ctx.fillStyle = '#e03131';
  ctx.beginPath();
  ctx.moveTo(WELL.x - 46, WELL.y - 62);
  ctx.lineTo(WELL.x + 46, WELL.y - 62);
  ctx.lineTo(WELL.x, WELL.y - 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL — refill can (E)', WELL.x, WELL.y + 58);
}

function drawStall(ctx) {
  ctx.fillStyle = '#8d6e63';
  roundRect(ctx, STALL.x, STALL.y, STALL.w, STALL.h, 10);
  ctx.fill();
  ctx.fillStyle = '#e03131';
  ctx.beginPath();
  ctx.moveTo(STALL.x - 8, STALL.y);
  ctx.lineTo(STALL.x + STALL.w + 8, STALL.y);
  ctx.lineTo(STALL.x + STALL.w - 14, STALL.y - 26);
  ctx.lineTo(STALL.x + 14, STALL.y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEED SHOP', STALL.x + STALL.w / 2, STALL.y + 34);
  ctx.font = '12px sans-serif';
  ctx.fillText('press B or E here', STALL.x + STALL.w / 2, STALL.y + 56);
  ctx.fillText('seeds from 2 coins', STALL.x + STALL.w / 2, STALL.y + 76);
}

function drawCalendar(ctx, world) {
  // Top HUD: season, day, a day-progress sun, the goal, coins, harvest.
  ctx.fillStyle = '#2b3a2e';
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`☀ ${world.season} — Day ${world.day} / ${SEASON_DAYS}`, 16, 28);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#d3f9d8';
  ctx.fillText(`Goal: harvest ${HARVEST_GOAL} crops this season`, 16, 50);
  // Day progress bar with a travelling sun.
  const barX = 330;
  const barW = 300;
  ctx.fillStyle = '#495057';
  roundRect(ctx, barX, 18, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffd43b';
  roundRect(ctx, barX, 18, barW * (world.dayTime / 18), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffd43b';
  circle(ctx, barX + barW * (world.dayTime / 18), 25, 9);
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText('day progress', barX, 50);
  // Harvest + coins.
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#ffd43b';
  ctx.fillText(`◉ ${world.coins} coins`, 1060, 28);
  ctx.fillStyle = '#fff';
  ctx.fillText(`🧺 Harvested ${world.harvested} / ${HARVEST_GOAL}`, 1060, 50);
  // SHOP button.
  ctx.fillStyle = '#e8590c';
  roundRect(ctx, 1080, 12, 180, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHOP (B)', 1170, 38);
}

function drawInventory(ctx, world) {
  const y0 = VIEW_H - BAR_H;
  ctx.fillStyle = '#2b3a2e';
  ctx.fillRect(0, y0, VIEW_W, BAR_H);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SEED POUCH — press 1–5 or click to choose', 20, y0 + 26);
  ctx.fillText('HARVEST BASKET', 800, y0 + 26);
  // Seed slots.
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const type = CROP_ORDER[i];
    const x = 20 + i * 150;
    const y = y0 + 36;
    const selected = world.selectedCrop === type;
    ctx.fillStyle = selected ? '#ffd43b' : '#495057';
    roundRect(ctx, x, y, 140, 96, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawSeedIcon(ctx, type, x + 12, y + 10, 34);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(CROPS[type].name, x + 54, y + 26);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#d3f9d8';
    ctx.fillText(`owned: ${world.seeds[type]}`, x + 54, y + 46);
    ctx.fillStyle = '#ffd43b';
    ctx.fillText(`seed ${CROPS[type].seed}c · sells ${CROPS[type].sell}c`, x + 12, y + 78);
  }
  // Harvest basket: produce counts + water gauge.
  let bx = 800;
  for (const type of CROP_ORDER) {
    drawSeedIcon(ctx, type, bx, y0 + 44, 30);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`×${world.basket[type]}`, bx + 15, y0 + 96);
    bx += 62;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Water in can: ${Math.round(world.water)} / ${WATER_MAX}`, 800, y0 + 128);
  ctx.fillStyle = '#495057';
  roundRect(ctx, 960, y0 + 116, 160, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#74c0fc';
  roundRect(ctx, 960, y0 + 116, 160 * (world.water / WATER_MAX), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#adb5bd';
  ctx.fillText('WASD/arrows move · E plant/water/harvest · P pause · R restart · M mute', 20, VIEW_H - 14);
}

function drawShop(ctx, world) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 560;
  const h = 420;
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.fillStyle = '#2b3a2e';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('🌱 Seed Shop', VIEW_W / 2, y + 40);
  ctx.font = '15px sans-serif';
  ctx.fillText(`You have ${world.coins} coins — click a row or press 1–5 to buy`, VIEW_W / 2, y + 66);
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const type = CROP_ORDER[i];
    const ry = y + 88 + i * 56;
    ctx.fillStyle = i % 2 === 0 ? '#f1f3f5' : '#e9ecef';
    roundRect(ctx, x + 24, ry, w - 48, 48, 8);
    ctx.fill();
    drawSeedIcon(ctx, type, x + 36, ry + 8, 32);
    ctx.fillStyle = '#212529';
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(CROPS[type].name, x + 84, ry + 22);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#495057';
    ctx.fillText(`grows ${CROPS[type].growTime}s · sells for ${CROPS[type].sell} coins`, x + 84, ry + 40);
    ctx.fillStyle = '#e8590c';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${CROPS[type].seed} coins  [${i + 1}]`, x + w - 40, ry + 30);
  }
  ctx.fillStyle = '#495057';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('B or Esc to close — seeds go straight into your pouch', VIEW_W / 2, y + h - 18);
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20,40,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('🌻 Sunny Acres 🌻', VIEW_W / 2, 240);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('A Season of Growing', VIEW_W / 2, 290);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#d3f9d8';
  ctx.fillText('Plant seeds, water them, chase off aphids, pull weeds,', VIEW_W / 2, 350);
  ctx.fillText('and harvest a full basket before the season ends.', VIEW_W / 2, 378);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('WASD / arrows — move    E — plant · water · harvest', VIEW_W / 2, 440);
  ctx.fillText('1–5 — choose seeds    B — seed shop    P — pause', VIEW_W / 2, 468);
  ctx.fillText('Refill your can at the well · goal: 10 crops in 8 days', VIEW_W / 2, 496);
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Press Enter or click to start', VIEW_W / 2, 570);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('Paused', VIEW_W / 2, 400);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P to keep gardening', VIEW_W / 2, 440);
}

function drawSummary(ctx, world) {
  const s = world.summary;
  ctx.fillStyle = 'rgba(20,40,20,0.8)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(s.metGoal ? '🎉 Season Complete!' : '🍂 Season Over', VIEW_W / 2, 220);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('★'.repeat(s.stars) + '☆'.repeat(3 - s.stars), VIEW_W / 2, 290);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#d3f9d8';
  const lines = [
    `Crops harvested: ${world.harvested} (goal ${HARVEST_GOAL})`,
    `Seeds planted: ${world.planted} · Plots watered: ${world.wateredCount}`,
    `Weeds pulled: ${world.weedsCleared} · Aphids shooed: ${world.pestsShooed}`,
    `Coins earned this season: ${world.coinsEarned} · Coins in pocket: ${world.coins}`,
    `Season time: ${Math.round(world.stats.time)}s`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 350 + i * 34));
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Press R to play a new season', VIEW_W / 2, 580);
}

export function drawWorld(ctx, world) {
  // Grass with a soft checker and flower dots.
  ctx.fillStyle = '#69b578';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  const tile = 64;
  for (let y = HUD_H; y < VIEW_H - BAR_H; y += tile) {
    for (let x = 0; x < VIEW_W; x += tile) {
      if (((x + y) / tile) % 2 === 0) ctx.fillRect(x, y, tile, tile);
    }
  }
  // Garden paths between the beds.
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(0, 232, VIEW_W, 26);
  ctx.fillRect(0, 452, VIEW_W, 26);
  // Beds.
  for (let bed = 0; bed < 6; bed++) {
    const origin = { x: [60, 470, 880][bed % 3], y: bed < 3 ? 100 : 320 };
    ctx.fillStyle = '#8d6e63';
    roundRect(ctx, origin.x, origin.y, BED_W, BED_H, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`BED ${bed + 1}`, origin.x + 10, origin.y - 6);
  }
  for (const plot of world.plots) drawPlot(ctx, plot, world.time);
  drawWell(ctx);
  drawStall(ctx);
  drawGardener(ctx, world);

  // Day/night tint: golden at noon, dusky at day's end.
  const frac = world.dayTime / 18;
  if (frac > 0.75) {
    ctx.fillStyle = `rgba(30,30,80,${(frac - 0.75) * 1.2})`;
    ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H - BAR_H);
  } else if (frac < 0.12) {
    ctx.fillStyle = `rgba(255,214,100,${0.10 * (1 - frac / 0.12)})`;
    ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H - BAR_H);
  }

  drawCalendar(ctx, world);
  drawInventory(ctx, world);

  // Toast message: centred in the clear strip just above the inventory bar,
  // so it never covers a bed label.
  if (world.messageTimer > 0 && world.message) {
    ctx.font = 'bold 16px sans-serif';
    const w = ctx.measureText(world.message).width + 28;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    roundRect(ctx, (VIEW_W - w) / 2, VIEW_H - BAR_H - 38, w, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW_W / 2, VIEW_H - BAR_H - 16);
  }

  if (world.screen === 'title') drawTitle(ctx);
  else if (world.screen === 'paused') drawPaused(ctx);
  else if (world.screen === 'shop') drawShop(ctx, world);
  else if (world.screen === 'summary') drawSummary(ctx, world);
}
