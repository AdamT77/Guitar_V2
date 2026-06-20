// Shared Web Audio utilities — Karplus-Strong plucked string synthesis
// Improved: pink noise seed, frequency-dependent decay, guitar bus chain, per-note jitter
import { pcIndex } from '../data/music.js';

let _ctx = null;
const _cache = new Map(); // midi → AudioBuffer
let _bus = null; // shared guitar bus

function _getCtx() {
  if (!_ctx || _ctx.state === 'closed') {
    _ctx = new (window.AudioContext || window.webkitAudioContext)();
    _cache.clear(); // clear cache when context is recreated
    _bus = null;    // force bus rebuild
  }
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

// Guitar bus: BiquadFilter chain → DynamicsCompressor → destination
// Created once, reused across all note playback.
function _getBus(ctx) {
  if (_bus) return _bus;

  // High-pass: roll off rumble below 60 Hz
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 60;
  hp.Q.value = 0.7;

  // Body peak: woody warmth at 250 Hz +4 dB
  const body = ctx.createBiquadFilter();
  body.type = 'peaking';
  body.frequency.value = 250;
  body.gain.value = 4;
  body.Q.value = 1.5;

  // Presence: articulation at 2500 Hz +3 dB
  const presence = ctx.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 2500;
  presence.gain.value = 3;
  presence.Q.value = 2;

  // High shelf: tame sizzle above 8 kHz -5 dB
  const hs = ctx.createBiquadFilter();
  hs.type = 'highshelf';
  hs.frequency.value = 8000;
  hs.gain.value = -5;

  // Compressor: glue the string together, duck transients gently
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.ratio.value = 3;
  comp.knee.value = 10;
  comp.attack.value = 0.001;
  comp.release.value = 0.3;

  // Chain: hp → body → presence → hs → comp → out
  hp.connect(body);
  body.connect(presence);
  presence.connect(hs);
  hs.connect(comp);
  comp.connect(ctx.destination);

  _bus = hp; // entry point
  return _bus;
}

// Paul Kellet's 7-generator pink noise approximation.
// Returns a Float32Array of length `n` with pink noise samples.
function _pinkNoise(n) {
  const out = new Float32Array(n);
  let b0=0, b1=0, b2=0, b3=0, b4=0, b5=0, b6=0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    b3 = 0.86650 * b3 + w * 0.3104856;
    b4 = 0.55000 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.0168980;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return out;
}

// Karplus-Strong with pink noise seed and frequency-dependent decay.
function _ksBuffer(ctx, midi) {
  if (_cache.has(midi)) return _cache.get(midi);

  const freq = 440 * Math.pow(2, (midi - 69) / 12);
  const sr   = ctx.sampleRate;

  // Ring buffer length = one period
  const N = Math.max(2, Math.round(sr / freq));

  // Frequency-dependent sustain target
  const Ts = Math.max(1.8, 6.5 * Math.pow(110 / freq, 0.45));
  // Each ring slot is visited freq times/second; need `freq * Ts` visits to decay by e^-6.908 ≈ -60 dB
  const decay = Math.exp(-6.908 / (freq * Ts));

  // Pre-render enough audio to cover the sustain (+0.5 s headroom)
  const total = Math.min((sr * (Ts + 0.5)) | 0, sr * 8);

  // Seed with pink noise (more realistic guitar pluck texture)
  const ring = _pinkNoise(N);

  const out = new Float32Array(total);
  let p = 0;
  for (let i = 0; i < total; i++) {
    const nxt = (p + 1) % N;
    out[i]  = ring[p];
    ring[p] = decay * 0.5 * (ring[p] + ring[nxt]); // KS averaging filter
    p = nxt;
  }

  const buf = ctx.createBuffer(1, total, sr);
  buf.copyToChannel(out, 0);
  _cache.set(midi, buf);
  return buf;
}

// Play a single frequency with natural guitar pluck decay.
export function playHz(hz, { delay = 0, dur = 3.0, vol = 0.32 } = {}) {
  const ctx  = _getCtx();
  const bus  = _getBus(ctx);
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  const buf  = _ksBuffer(ctx, midi);

  // Per-note volume jitter ±10% to break identical-every-time feel
  const jitter = 0.9 + Math.random() * 0.2;

  const src  = ctx.createBufferSource();
  src.buffer = buf;

  const gain = ctx.createGain();
  const t0   = ctx.currentTime + delay;
  const tEnd = t0 + Math.min(dur, buf.duration - 0.01);
  const fade = Math.min(0.06, dur * 0.12);

  gain.gain.setValueAtTime(vol * jitter, t0);
  gain.gain.setValueAtTime(vol * jitter, tEnd - fade);
  gain.gain.linearRampToValueAtTime(0, tEnd);

  src.connect(gain);
  gain.connect(bus);
  src.start(t0);
  src.stop(tEnd + 0.01);
}

// Standard tuning MIDI for open strings, low E → high e
const OPEN_MIDI = [40, 45, 50, 55, 59, 64];

// Hz for a given string index (0 = low E) and fret number
export function fretHz(stringIdx, fret) {
  return 440 * Math.pow(2, (OPEN_MIDI[stringIdx] + fret - 69) / 12);
}

// Arpeggiate note names (pitch classes) starting from low guitar range,
// stacking each note above the previous so the chord ascends naturally.
export function playChordNotes(noteNames, { strum = true, dur = 2.2 } = {}) {
  let lastMidi = 40; // low E baseline
  const step = strum ? 0.055 : 0;
  noteNames.forEach((name, i) => {
    const pc = pcIndex(name);
    let midi = 40 + ((pc - 4 + 12) % 12); // anchor at E2 (pc 4)
    while (midi < lastMidi) midi += 12;
    lastMidi = midi;
    playHz(440 * Math.pow(2, (midi - 69) / 12), { delay: i * step, dur, vol: 0.28 });
  });
}

// ── Feedback sounds ───────────────────────────────────────────────────

// Pleasant bell "ding" — correct answer / in-tune confirmation
export function playCorrect() {
  const ctx = _getCtx();
  const t = ctx.currentTime;
  [[1047, 0.28], [1319, 0.14]].forEach(([freq, vol], i) => {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t + i * 0.012);
    gain.gain.linearRampToValueAtTime(vol, t + i * 0.012 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t + i * 0.012);
    osc.stop(t + 0.9);
  });
}

// Descending sawtooth buzz — wrong answer
export function playWrong() {
  const ctx = _getCtx();
  const t = ctx.currentTime;
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(280, t);
  osc.frequency.exponentialRampToValueAtTime(140, t + 0.34);
  gain.gain.setValueAtTime(0.18, t);
  gain.gain.setValueAtTime(0.18, t + 0.31);
  gain.gain.linearRampToValueAtTime(0, t + 0.38);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.4);
}

// Parse "Dm", "G7", "Bdim", "Cmaj7" → { root, type } matching kChordIntervals keys
export function parseChord(name) {
  const ROOTS = ['C#','Db','D#','Eb','F#','Gb','G#','Ab','A#','Bb','C','D','E','F','G','A','B'];
  const TYPE_MAP = {
    '':'maj','m':'min','maj7':'maj7','m7':'min7','7':'7',
    'dim':'dim','aug':'aug','sus2':'sus2','sus4':'sus4',
    '9':'9','add9':'add9','6':'6','m6':'m6',
  };
  for (const r of ROOTS) {
    if (name.startsWith(r)) {
      return { root: r, type: TYPE_MAP[name.slice(r.length)] ?? 'maj' };
    }
  }
  return null;
}
