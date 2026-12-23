// Pitch detection — wraps Pitchy (ESM import from CDN)
// Fires CustomEvents on _emitter: 'pitch' {note, cents, hz, clarity}
// No DOM references — caller handles UI

import { kSharp } from '../data/music.js';

// Loaded when the microphone is first used, so the app still opens without the CDN
let PitchDetector = null;

const _emitter = new EventTarget();
let _stream = null;
let _ctx = null;
let _analyser = null;
let _rafId = null;
let _detector = null;
let _active = false;
let _request = 0; // stop() cancels a start() that is still waiting for permission

// Stability filter: require 2 consecutive frames of same MIDI note.
// Filters voice/transient sounds — guitar notes are very stable.
let _stableMidi = -1;
let _stableCount = 0;

const A4 = 440;

function hzToNote(hz) {
  if (hz <= 0) return null;
  const semitones = 12 * Math.log2(hz / A4);
  const midi = Math.round(semitones) + 69;
  const noteIndex = ((midi % 12) + 12) % 12;
  const cents = Math.round((semitones - Math.round(semitones)) * 100);
  return { note: kSharp[noteIndex], midi, cents, hz };
}

function _tick() {
  if (!_active || !_analyser || !_detector) return;
  const buf = new Float32Array(_analyser.fftSize);
  _analyser.getFloatTimeDomainData(buf);
  const [hz, clarity] = _detector.findPitch(buf, _ctx.sampleRate);

  // Guitar range: low C2 of Drop C (65 Hz) to ~24th fret high e (1318 Hz).
  // Clarity 0.92+ filters most voice/breath (guitar plucks typically score 0.94+).
  if (clarity > 0.92 && hz > 60 && hz < 1350) {
    const info = hzToNote(hz);
    if (info) {
      if (info.midi === _stableMidi) {
        _stableCount++;
      } else {
        _stableMidi = info.midi;
        _stableCount = 1;
      }
      if (_stableCount >= 2) {
        _emitter.dispatchEvent(Object.assign(new CustomEvent('pitch'), { ...info, clarity }));
      }
      _rafId = requestAnimationFrame(_tick);
      return;
    }
  }

  _stableMidi = -1;
  _stableCount = 0;
  _emitter.dispatchEvent(Object.assign(new CustomEvent('pitch'), { note: null, cents: 0, hz: 0, clarity: 0 }));
  _rafId = requestAnimationFrame(_tick);
}

export const PitchEngine = {
  on(ev, fn)  { _emitter.addEventListener(ev, fn); },
  off(ev, fn) { _emitter.removeEventListener(ev, fn); },

  async start() {
    if (_active) return { ok: true };
    const request = ++_request;

    try {
      PitchDetector ??= (await import('https://cdn.jsdelivr.net/npm/pitchy@4/+esm')).PitchDetector;
    } catch {
      return { ok: false, error: 'Pitch detection could not load. Check your connection, then try again.' };
    }
    if (request !== _request) return { ok: false, cancelled: true };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (request !== _request) {
        stream.getTracks().forEach(t => t.stop());
        return { ok: false, cancelled: true };
      }
      _stream = stream;
    } catch {
      return { ok: false, error: 'Microphone permission denied' };
    }

    _ctx = new (window.AudioContext || window.webkitAudioContext)();
    _analyser = _ctx.createAnalyser();
    _analyser.fftSize = 2048;
    _ctx.createMediaStreamSource(_stream).connect(_analyser);

    _detector = PitchDetector.forFloat32Array(_analyser.fftSize);
    _active = true;
    _tick();
    return { ok: true };
  },

  stop() {
    _request++;
    _active = false;
    cancelAnimationFrame(_rafId);
    _stream?.getTracks().forEach(t => t.stop());
    _ctx?.close();
    _stream = _ctx = _analyser = _detector = null;
    _stableMidi = -1;
    _stableCount = 0;
  },

  get active() { return _active; },
};
