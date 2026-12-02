// Sunny Acres — A Season of Growing.
// Tuning constants for the whole garden: one place to balance crop times,
// prices, water, weeds, pests and the season calendar. All numbers are in
// canvas pixels / seconds / coins.

export const VIEW_W = 1280;
export const VIEW_H = 860;
export const HUD_H = 64;
export const BAR_H = 160; // bottom inventory bar height

export const GARDENER_RADIUS = 16;
export const GARDENER_SPEED = 210;
export const INTERACT_RADIUS = 110;

// A day lasts 18 real seconds; a season is 8 days (about 2.5 minutes).
export const DAY_SECONDS = 18;
export const SEASON_DAYS = 8;
export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const HARVEST_GOAL = 10; // crops to harvest to meet the season goal

export const WATER_MAX = 100;
export const WATER_PER_WATERING = 8;
export const WATERED_GROWTH_MULT = 3; // watered plots grow 3x faster
export const PEST_GROWTH_MULT = 0.25; // aphids nearly stop growth

export const WEED_EVERY_S = 14; // a weed sprouts about this often
export const PEST_EVERY_S = 22; // aphids visit about this often

// Crops: seed cost, sale price, full growth time (seconds, unwatered),
// and the colours each growth stage draws with.
export const CROPS = {
  tomato: {
    name: 'Tomato', seed: 3, sell: 6, growTime: 24,
    leaf: '#2f9e44', fruit: '#e03131', stem: '#2b8a3e',
  },
  carrot: {
    name: 'Carrot', seed: 2, sell: 4, growTime: 16,
    leaf: '#40c057', fruit: '#fd7e14', stem: '#2b8a3e',
  },
  pumpkin: {
    name: 'Pumpkin', seed: 6, sell: 12, growTime: 36,
    leaf: '#2f9e44', fruit: '#f76707', stem: '#2b8a3e',
  },
  sunflower: {
    name: 'Sunflower', seed: 3, sell: 5, growTime: 20,
    leaf: '#2f9e44', fruit: '#fab005', stem: '#2b8a3e',
  },
  strawberry: {
    name: 'Strawberry', seed: 4, sell: 8, growTime: 28,
    leaf: '#2f9e44', fruit: '#f06595', stem: '#2b8a3e',
  },
};
export const CROP_ORDER = ['tomato', 'carrot', 'pumpkin', 'sunflower', 'strawberry'];
export const CROP_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'];

// Garden layout: 6 beds, 3 plots each, in a 3x2 grid.
export const BED_W = 340;
export const BED_H = 120;
export const PLOT_W = 96;
export const PLOT_H = 96;
export const BED_ORIGINS = [
  { x: 60, y: 100 }, { x: 470, y: 100 }, { x: 880, y: 100 },
  { x: 60, y: 320 }, { x: 470, y: 320 }, { x: 880, y: 320 },
];

export const WELL = { x: 170, y: 580, r: 52 }; // refill the watering can here
export const STALL = { x: 1060, y: 580, w: 170, h: 96 }; // seed shop stall
export const SPAWN = { x: 640, y: 600 };
