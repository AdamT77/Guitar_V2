// Metronome — Web Audio API, EventTarget-based streams, no DOM
// Fires CustomEvents: 'beat' {beat, accent} and 'state' {playing}

const _emitter = new EventTarget();

let _ctx = null;
let _bpm = 120;
let _beatsPerBar = 4;
let _playing = false;
let _current = 0;
let _nextBeatTime = 0;
let _scheduleId = null;

const LOOK_AHEAD = 0.1;   // seconds to schedule ahead
const SCHEDULE_INTERVAL = 25; // ms polling interval

function getCtx() {
  if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
  return _ctx;
}

function _buildClick(freq, amp, durationMs = 60) {
  const ctx = getCtx();
  const sr = ctx.sampleRate;
  const n = Math.round(sr * durationMs / 1000);
  const buf = ctx.createBuffer(1, n, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    data[i] = amp * Math.exp(-t * 80) * Math.sin(2 * Math.PI * freq * t);
  }
  return buf;
}

let _accentBuf = null, _normalBuf = null;
function _ensureBuffers() {
  if (!_accentBuf) _accentBuf = _buildClick(1500, 0.5);
  if (!_normalBuf) _normalBuf = _buildClick(900,  0.28);
}

function _scheduleClick(when, accent) {
  const ctx = getCtx();
  const src = ctx.createBufferSource();
  src.buffer = accent ? _accentBuf : _normalBuf;
  src.connect(ctx.destination);
  src.start(when);
}

function _scheduler() {
  if (!_playing) return;
  const ctx = getCtx();
  while (_nextBeatTime < ctx.currentTime + LOOK_AHEAD) {
    const beat = _current;
    const accent = beat === 0;
    _scheduleClick(_nextBeatTime, accent);

    // Fire event slightly before the beat so UI can react in time
    const delay = Math.max(0, (_nextBeatTime - ctx.currentTime) * 1000 - 10);
    setTimeout(() => {
      _emitter.dispatchEvent(Object.assign(new CustomEvent('beat'), { beat, accent }));
    }, delay);

    _current = (_current + 1) % _beatsPerBar;
    _nextBeatTime += 60 / _bpm;
  }
  _scheduleId = setTimeout(_scheduler, SCHEDULE_INTERVAL);
}

export const Metronome = {
  get bpm()         { return _bpm; },
  get beatsPerBar() { return _beatsPerBar; },
  get isPlaying()   { return _playing; },

  on(event, fn)  { _emitter.addEventListener(event, fn); },
  off(event, fn) { _emitter.removeEventListener(event, fn); },

  start() {
    if (_playing) return;
    const ctx = getCtx();
    if (ctx.state === 'suspended') ctx.resume();
    _ensureBuffers();
    _playing = true;
    _current = 0;
    _nextBeatTime = ctx.currentTime + 0.05;
    _emitter.dispatchEvent(Object.assign(new CustomEvent('state'), { playing: true }));
    _scheduler();
  },

  stop() {
    if (!_playing) return;
    _playing = false;
    clearTimeout(_scheduleId);
    _emitter.dispatchEvent(Object.assign(new CustomEvent('state'), { playing: false }));
  },

  toggle() { _playing ? this.stop() : this.start(); },

  // The scheduler reads _bpm for every beat, so a running metronome follows the new tempo
  setBpm(v) {
    _bpm = Math.min(240, Math.max(40, v | 0));
    _emitter.dispatchEvent(Object.assign(new CustomEvent('bpm'), { bpm: _bpm }));
    return _bpm;
  },

  setBeatsPerBar(n) {
    _beatsPerBar = n;
    _current = 0;
  },
};
