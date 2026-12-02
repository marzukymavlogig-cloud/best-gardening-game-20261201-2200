// Sunny Acres — A Season of Growing. Bootstrap, game loop and state machine.
// One frame: read input, update the world (gardener, crops, calendar), then
// draw. Title / playing / paused / shop / summary are the only screens;
// R restarts, P pauses, M mutes, B opens the seed shop.

import { VIEW_W, VIEW_H, CROP_ORDER, CROP_KEYS, DAY_SECONDS } from './config.js';
import { makeWorld, cropStage } from './world.js';
import { update, interact, buySeed, handleClick, showMessage } from './update.js';
import { makeAudio, ensureAudio, sfxError } from './audio.js';
import { makeInput, endFrame } from './input.js';
import { drawWorld } from './render.js';
import { applyScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = makeAudio();
const input = makeInput(canvas);

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) ? seedParam : 20261201;

let world = makeWorld(seed);

function restart() {
  world = makeWorld(seed);
  world.screen = 'playing';
  showMessage(world, 'A fresh season begins — good luck!');
}

function handleInput() {
  if (input.pressed.has('Enter') && world.screen === 'title') {
    ensureAudio(audio);
    world.screen = 'playing';
  }
  if (input.click && world.screen === 'title') {
    ensureAudio(audio);
    world.screen = 'playing';
  }
  if (input.pressed.has('KeyR') && (world.screen === 'summary' || world.screen === 'paused')) {
    restart();
  }
  if (input.pressed.has('KeyR') && world.screen === 'playing') {
    restart();
  }
  if (input.pressed.has('KeyP')) {
    if (world.screen === 'playing') world.screen = 'paused';
    else if (world.screen === 'paused') world.screen = 'playing';
  }
  if (input.pressed.has('KeyM')) {
    audio.muted = !audio.muted;
    showMessage(world, audio.muted ? 'Sound off' : 'Sound on');
  }
  if (input.pressed.has('KeyB')) {
    if (world.screen === 'playing') {
      world.shopOpen = true;
      world.screen = 'shop';
    } else if (world.screen === 'shop') {
      world.shopOpen = false;
      world.screen = 'playing';
    }
  }
  if (input.pressed.has('Escape') && world.screen === 'shop') {
    world.shopOpen = false;
    world.screen = 'playing';
  }
  // Seed selection (1-5): while the shop is open it buys, otherwise it selects.
  for (let i = 0; i < CROP_KEYS.length; i++) {
    if (input.pressed.has(CROP_KEYS[i])) {
      if (world.screen === 'shop') buySeed(world, audio, CROP_ORDER[i]);
      else if (world.screen === 'playing') {
        world.selectedCrop = CROP_ORDER[i];
        showMessage(world, `${CROP_ORDER[i]} seeds selected`);
      }
    }
  }
  if (world.screen === 'playing') {
    if (input.pressed.has('KeyE')) interact(world, audio);
    if (input.click) handleClick(world, audio, input.click);
  } else if (world.screen === 'shop' && input.click) {
    // Click a shop row to buy that seed.
    const { x, y } = input.click;
    const shopX = (VIEW_W - 560) / 2;
    const shopY = (VIEW_H - 420) / 2;
    if (x > shopX + 24 && x < shopX + 560 - 24) {
      for (let i = 0; i < CROP_ORDER.length; i++) {
        const ry = shopY + 88 + i * 56;
        if (y > ry && y < ry + 48) buySeed(world, audio, CROP_ORDER[i]);
      }
    }
  }
  statusEl.textContent = `${world.season} Day ${world.day}. Coins ${world.coins}. Harvested ${world.harvested}. ${world.message}`;
}

// ?scene=garden|water|shop|summary jumps straight into a composed live frame.
const scene = params.get('scene');
if (scene) applyScene(world, scene);

// Tiny test hook for the play-test harness: read state, start, warp the
// gardener, force a plot ready, set the day, or reset. It never plays the
// game by itself.
window.__garden = {
  world: () => world,
  start: () => {
    ensureAudio(audio);
    world.screen = 'playing';
  },
  warp: (x, y) => {
    world.gardener.x = x;
    world.gardener.y = y;
    world.gardener.moveTarget = null;
  },
  interact: () => interact(world, audio),
  buy: (type) => buySeed(world, audio, type),
  setDayTime: (t) => { world.dayTime = t; },
  setDay: (d) => { world.day = d; world.dayTime = 0; },
  forceReady: (bed, index) => {
    const plot = world.plots[bed * 3 + index];
    if (plot.crop) plot.crop.progress = 1;
  },
  plantAt: (bed, index, type) => {
    const plot = world.plots[bed * 3 + index];
    plot.crop = { type, progress: 0, watered: false, pest: false };
    plot.weed = false;
  },
  reset: () => {
    world = makeWorld(seed);
    world.screen = 'playing';
  },
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleInput();
  update(world, dt, input, audio);
  drawWorld(ctx, world);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
