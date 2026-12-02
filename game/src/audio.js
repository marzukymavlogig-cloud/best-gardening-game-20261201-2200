// Sunny Acres — A Season of Growing.
// All sound is synthesised with WebAudio: no audio files, no network.
// A short tone helper plus one small function per game sound.

export function makeAudio() {
  return { ctx: null, muted: false };
}

export function ensureAudio(audio) {
  if (!audio.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
    } catch {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
}

function tone(audio, freq, dur, type, vol, when = 0, slideTo = null) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(audio.ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(audio, dur, vol, when = 0, freq = 1200) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const len = Math.max(1, Math.floor(audio.ctx.sampleRate * dur));
  const buf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.ctx.createBufferSource();
  src.buffer = buf;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const gain = audio.ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(audio.ctx.destination);
  src.start(t0);
}

export function sfxPlant(audio) { tone(audio, 520, 0.12, 'sine', 0.12, 0, 780); }
export function sfxWater(audio) { noise(audio, 0.35, 0.10, 0, 900); tone(audio, 300, 0.3, 'sine', 0.05, 0, 180); }
export function sfxHarvest(audio) { tone(audio, 660, 0.1, 'triangle', 0.14); tone(audio, 880, 0.12, 'triangle', 0.14, 0.09); tone(audio, 1320, 0.16, 'triangle', 0.12, 0.18); }
export function sfxCoin(audio) { tone(audio, 988, 0.09, 'square', 0.05); tone(audio, 1319, 0.14, 'square', 0.05, 0.08); }
export function sfxWeed(audio) { noise(audio, 0.18, 0.12, 0, 500); tone(audio, 220, 0.15, 'sawtooth', 0.05, 0, 110); }
export function sfxPest(audio) { tone(audio, 1400, 0.08, 'square', 0.06, 0, 700); tone(audio, 1400, 0.08, 'square', 0.06, 0.1, 700); }
export function sfxError(audio) { tone(audio, 160, 0.18, 'sawtooth', 0.08, 0, 120); }
export function sfxDay(audio) { tone(audio, 523, 0.15, 'sine', 0.10); tone(audio, 784, 0.2, 'sine', 0.10, 0.12); }
export function sfxWin(audio) {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(audio, f, 0.25, 'triangle', 0.13, i * 0.13));
}
export function sfxStep(audio) { noise(audio, 0.05, 0.03, 0, 400); }
export function sfxBuy(audio) { tone(audio, 784, 0.08, 'triangle', 0.1); tone(audio, 1047, 0.12, 'triangle', 0.1, 0.07); }
