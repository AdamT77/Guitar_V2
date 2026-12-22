// Chord Practice panel — mic detects notes against a target chord.
// Two modes: Practice (self-paced) and Speed Round (60 s timed).
import { PitchEngine }              from '../../logic/pitch.js';
import { getVoicing }               from '../../data/chords.js';
import { drawChord }                from '../draw.js';
import { chordNotes, pcIndex }      from '../../data/music.js';
import { playHz, playCorrect } from '../../logic/audio.js';

// ── Chord pool ────────────────────────────────────────────────────────
const POOL = [
  { root:'C',  type:'maj',  label:'C major'  },
  { root:'D',  type:'maj',  label:'D major'  },
  { root:'E',  type:'maj',  label:'E major'  },
  { root:'G',  type:'maj',  label:'G major'  },
  { root:'A',  type:'maj',  label:'A major'  },
  { root:'A',  type:'min',  label:'A minor'  },
  { root:'E',  type:'min',  label:'E minor'  },
  { root:'D',  type:'min',  label:'D minor'  },
  { root:'G',  type:'7',    label:'G7'       },
  { root:'C',  type:'7',    label:'C7'       },
  { root:'E',  type:'7',    label:'E7'       },
  { root:'A',  type:'7',    label:'A7'       },
  { root:'D',  type:'7',    label:'D7'       },
  { root:'C',  type:'maj7', label:'Cmaj7'    },
  { root:'G',  type:'maj7', label:'Gmaj7'    },
  { root:'A',  type:'maj7', label:'Amaj7'    },
  { root:'A',  type:'min7', label:'Am7'      },
  { root:'E',  type:'min7', label:'Em7'      },
  { root:'D',  type:'min7', label:'Dm7'      },
];

// ── State ─────────────────────────────────────────────────────────────
let _mode       = 'practice'; // 'practice' | 'speed'
let _current    = null;
let _required   = [];
let _detected   = new Set();
let _listening  = false;
let _listenTimer = null;
let _barTimer   = null;
let _used       = new Set();

// Practice mode stats
let _streak = 0, _total = 0;

// Speed round state
let _speedScore    = 0;
let _speedBest     = 0;
let _speedRemaining = 0;
let _speedTick     = null;
let _speedRunning  = false;

const LISTEN_PRACTICE = 4;   // seconds per chord in practice
const LISTEN_SPEED    = 2;   // seconds per chord in speed round
const SPEED_TOTAL     = 60;  // total seconds for speed round

// ── Init ──────────────────────────────────────────────────────────────
export function initChordPractice() {
  const pane = document.getElementById('panel-chordPractice');
  pane.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">CHORD PRACTICE</div>
      <div class="panel-subtitle">Play the chord shown — mic checks which notes you hit</div>
    </div>

    <!-- Mode toggle -->
    <div style="display:flex;gap:6px;margin-bottom:24px">
      <button class="btn active" id="cp-tab-practice">Practice</button>
      <button class="btn" id="cp-tab-speed">Speed Round</button>
    </div>

    <!-- Speed round header (hidden in practice mode) -->
    <div id="cp-speed-header" style="display:none;margin-bottom:18px">
      <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
        <div>
          <div class="label-sm" style="margin-bottom:2px">TIME LEFT</div>
          <div id="cp-speed-time" style="font-family:var(--font-display);font-size:36px;color:var(--amber)">60</div>
        </div>
        <div>
          <div class="label-sm" style="margin-bottom:2px">SCORE</div>
          <div id="cp-speed-score" style="font-family:var(--font-display);font-size:36px;color:var(--cream)">0</div>
        </div>
        <div style="flex:1;min-width:120px">
          <div class="label-sm" style="margin-bottom:2px">BEST</div>
          <div id="cp-speed-best" style="font-family:var(--font-display);font-size:36px;color:var(--muted)">0</div>
        </div>
      </div>
      <!-- 60s game progress bar -->
      <div style="height:4px;background:var(--border);border-radius:2px;margin-top:14px;overflow:hidden">
        <div id="cp-game-bar" style="height:100%;width:100%;background:var(--amber);border-radius:2px;transition:width 1s linear"></div>
      </div>
    </div>

    <!-- Main layout -->
    <div style="display:flex;gap:28px;align-items:flex-start;flex-wrap:wrap">

      <!-- Chord diagram -->
      <div style="flex:0 0 auto;text-align:center">
        <div id="cp-name" style="font-family:var(--font-display);font-size:32px;color:var(--amber);letter-spacing:.05em;margin-bottom:12px"></div>
        <canvas id="cp-canvas" width="160" height="200" style="display:block;margin:0 auto"></canvas>
        <button class="btn" id="cp-hear-btn" style="margin-top:14px;width:160px">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
          Hear it
        </button>
      </div>

      <!-- Detection + controls -->
      <div style="flex:1;min-width:200px">

        <div class="label-sm" style="margin-bottom:10px">NOTES TO PLAY</div>
        <div id="cp-note-pills" class="wrap" style="gap:10px;margin-bottom:22px"></div>

        <div id="cp-result" style="font-size:20px;font-family:var(--font-display);letter-spacing:.04em;min-height:30px;margin-bottom:14px"></div>

        <!-- Detection countdown bar -->
        <div id="cp-bar" style="height:4px;background:var(--border);border-radius:2px;margin-bottom:20px;overflow:hidden">
          <div id="cp-bar-fill" style="height:100%;width:0%;background:var(--amber);border-radius:2px;transition:width .1s linear"></div>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn accent" id="cp-listen-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3M8 22h8"/></svg>
            Start listening
          </button>
          <button class="btn" id="cp-next-btn">Next chord →</button>
        </div>

        <!-- Speed round start/stop (hidden in practice) -->
        <div id="cp-speed-controls" style="display:none;margin-top:12px">
          <button class="btn accent" id="cp-speed-start" style="min-width:160px">Start Speed Round</button>
        </div>

        <div id="cp-stats" style="margin-top:18px;font-size:13px;color:var(--muted)"></div>
        <button class="btn" id="cp-reset-btn" style="margin-top:12px">↺ Reset</button>
      </div>
    </div>`;

  document.getElementById('cp-hear-btn').addEventListener('click',   _playChord);
  document.getElementById('cp-listen-btn').addEventListener('click', _toggleListen);
  document.getElementById('cp-next-btn').addEventListener('click',   () => { _stopListen(); _nextChord(); });
  document.getElementById('cp-reset-btn').addEventListener('click',  _reset);
  document.getElementById('cp-tab-practice').addEventListener('click', () => _setMode('practice'));
  document.getElementById('cp-tab-speed').addEventListener('click',    () => _setMode('speed'));
  document.getElementById('cp-speed-start').addEventListener('click',  _toggleSpeedRound);

  PitchEngine.on('pitch', _onPitch);

  _nextChord();
  _statsEl().textContent = _statsText();
}

// ── Mode switch ───────────────────────────────────────────────────────
function _setMode(m) {
  if (_mode === m) return;
  _stopListen();
  _stopSpeedRound();
  _mode = m;

  document.getElementById('cp-tab-practice').classList.toggle('active', m === 'practice');
  document.getElementById('cp-tab-speed').classList.toggle('active',    m === 'speed');
  document.getElementById('cp-speed-header').style.display   = m === 'speed' ? '' : 'none';
  document.getElementById('cp-speed-controls').style.display = m === 'speed' ? '' : 'none';
  document.getElementById('cp-listen-btn').style.display     = m === 'practice' ? '' : 'none';
  document.getElementById('cp-next-btn').style.display       = m === 'practice' ? '' : 'none';

  if (m === 'speed') {
    _speedScore = 0;
    _speedRemaining = SPEED_TOTAL;
    _updateSpeedUI();
    _setResult('Press Start to begin');
    document.getElementById('cp-game-bar').style.width = '100%';
  }

  _nextChord();
  _statsEl().textContent = _statsText();
}

// ── Chord lifecycle ───────────────────────────────────────────────────
function _nextChord() {
  const available = POOL.filter(c => !_used.has(c.label));
  if (!available.length) _used.clear();
  const pool2 = available.length ? available : POOL;
  _current = pool2[Math.floor(Math.random() * pool2.length)];
  _used.add(_current.label);

  const notes = chordNotes(_current.root, _current.type);
  _required = notes.map(n => pcIndex(n));
  _detected = new Set();

  _renderChord();
  _renderPills();
  _setResult('');
  _setBarFill(0);
}

function _renderChord() {
  document.getElementById('cp-name').textContent = _current.label;
  const voicing = getVoicing(_current.root, _current.type);
  const canvas  = document.getElementById('cp-canvas');
  if (canvas) drawChord(canvas.getContext('2d'), voicing, { w: 160, h: 200 });
}

function _renderPills() {
  const notes = chordNotes(_current.root, _current.type);
  const pills = document.getElementById('cp-note-pills');
  if (!pills) return;
  pills.innerHTML = notes.map((n, i) => {
    const pc  = _required[i];
    const hit = _detected.has(pc);
    return `<div class="pill" style="min-width:44px;text-align:center;font-size:15px;transition:all .2s;${hit ? 'border-color:var(--amber);color:var(--amber);background:var(--amber-dim)' : ''}">
      ${hit ? '✓ ' : ''}${n}
    </div>`;
  }).join('');
}

// ── Audio ─────────────────────────────────────────────────────────────
function _playChord() {
  const voicing = getVoicing(_current.root, _current.type);
  const OPEN_MIDI = [40, 45, 50, 55, 59, 64];
  voicing.frets.forEach((f, si) => {
    if (f < 0) return;
    const hz = 440 * Math.pow(2, (OPEN_MIDI[si] + f - 69) / 12);
    playHz(hz, { delay: si * 0.055, dur: 2.2, vol: 0.28 });
  });
}

// ── Listening (practice mode) ─────────────────────────────────────────
function _toggleListen() {
  _listening ? _stopListen() : _startListen();
}

async function _startListen(secs) {
  const listenSecs = secs ?? (_mode === 'speed' ? LISTEN_SPEED : LISTEN_PRACTICE);
  const btn = document.getElementById('cp-listen-btn');

  _detected = new Set();
  _renderPills();
  _setResult('');
  _setBarFill(0);

  const res = await PitchEngine.start();
  if (res.cancelled) return false;
  if (!res.ok) { _setResult('⚠ ' + res.error); return false; }

  _listening = true;
  if (btn) { btn.textContent = '⏹ Stop'; btn.style.borderColor = 'var(--amber)'; }

  const start = Date.now();
  _barTimer = setInterval(() => {
    const pct = Math.min(100, ((Date.now() - start) / (listenSecs * 1000)) * 100);
    _setBarFill(pct);
  }, 80);

  _listenTimer = setTimeout(() => {
    _stopListen();
    _showResult();
  }, listenSecs * 1000);
  return true;
}

function _stopListen() {
  if (!_listening) return;
  _listening = false;
  clearTimeout(_listenTimer);
  clearInterval(_barTimer);
  _listenTimer = null;
  _barTimer    = null;
  const btn = document.getElementById('cp-listen-btn');
  if (btn) { btn.textContent = 'Start listening'; btn.style.borderColor = ''; }
  _setBarFill(0);
}

function _onPitch(e) {
  if (!_listening || e.note == null) return;
  const pc = ((e.midi % 12) + 12) % 12;
  if (!_required.includes(pc) || _detected.has(pc)) return;

  _detected.add(pc);
  _renderPills();

  if (_detected.size === _required.length) {
    clearTimeout(_listenTimer);
    clearInterval(_barTimer);
    _listenTimer = null;
    _barTimer    = null;
    _stopListen();
    _setBarFill(100);
    _showResult();
  }
}

// ── Result ────────────────────────────────────────────────────────────
function _showResult() {
  const missing = _required.filter(pc => !_detected.has(pc));
  const correct = missing.length === 0;

  if (correct) {
    playCorrect();
  }

  if (_mode === 'speed') {
    if (correct) _speedScore++;
    _updateSpeedUI();
    _setResult(correct ? '✓' : '✗');
    // Auto-advance after brief flash if round still running
    if (_speedRunning && _speedRemaining > 0) {
      setTimeout(() => {
        if (!_speedRunning || _speedRemaining <= 0) return;
        _nextChord();
        _startListen(LISTEN_SPEED);
      }, 350);
    }
    return;
  }

  // Practice mode
  _total++;
  if (correct) {
    _streak++;
    _setResult('✓  Perfect!');
  } else {
    _streak = 0;
    const noteNames = chordNotes(_current.root, _current.type);
    const missingNames = missing.map(pc => {
      const idx = _required.indexOf(pc);
      return idx >= 0 ? noteNames[idx] : '?';
    });
    _setResult(`Missing: ${missingNames.join('  ')}`);
  }
  _statsEl().textContent = _statsText();
}

// ── Speed Round ───────────────────────────────────────────────────────
function _toggleSpeedRound() {
  _speedRunning ? _stopSpeedRound() : _startSpeedRound();
}

async function _startSpeedRound() {
  _speedRunning   = true;
  _speedScore     = 0;
  _speedRemaining = SPEED_TOTAL;
  _updateSpeedUI();

  const startBtn = document.getElementById('cp-speed-start');
  if (startBtn) startBtn.textContent = 'Stop round';

  document.getElementById('cp-game-bar').style.transition = 'width 1s linear';
  document.getElementById('cp-game-bar').style.width = '100%';

  // Start the clock only once the microphone is listening
  _nextChord();
  if (!(await _startListen(LISTEN_SPEED)) || !_speedRunning) { _stopSpeedRound(); return; }

  // Tick every second
  _speedTick = setInterval(() => {
    _speedRemaining--;
    _updateSpeedUI();
    const pct = (_speedRemaining / SPEED_TOTAL) * 100;
    document.getElementById('cp-game-bar').style.width = pct + '%';

    if (_speedRemaining <= 0) {
      _stopListen();
      _stopSpeedRound();
      _showSpeedEnd();
    }
  }, 1000);
}

function _stopSpeedRound() {
  if (!_speedRunning) return;
  _speedRunning = false;
  clearInterval(_speedTick);
  _speedTick = null;
  _stopListen();

  const startBtn = document.getElementById('cp-speed-start');
  if (startBtn) startBtn.textContent = 'Start Speed Round';
  document.getElementById('cp-game-bar').style.width = '100%';
}

function _showSpeedEnd() {
  if (_speedScore > _speedBest) _speedBest = _speedScore;
  _updateSpeedUI();

  const startBtn = document.getElementById('cp-speed-start');
  if (startBtn) startBtn.textContent = 'Start Speed Round';

  _setResult(_speedScore >= 10
    ? `${_speedScore} chords! Excellent!`
    : _speedScore >= 5
      ? `${_speedScore} chords! Keep it up!`
      : `${_speedScore} chord${_speedScore === 1 ? '' : 's'} — keep practicing!`
  );
  _setBarFill(0);
  _statsEl().textContent = `Best: ${_speedBest} chords in ${SPEED_TOTAL}s`;
}

function _updateSpeedUI() {
  const timeEl  = document.getElementById('cp-speed-time');
  const scoreEl = document.getElementById('cp-speed-score');
  const bestEl  = document.getElementById('cp-speed-best');
  if (timeEl)  timeEl.textContent  = _speedRemaining;
  if (scoreEl) scoreEl.textContent = _speedScore;
  if (bestEl)  bestEl.textContent  = _speedBest;
}

// ── Helpers ───────────────────────────────────────────────────────────
function _setResult(text) {
  const el = document.getElementById('cp-result');
  if (el) el.textContent = text;
}

function _setBarFill(pct) {
  const el = document.getElementById('cp-bar-fill');
  if (el) el.style.width = pct + '%';
}

function _statsEl() {
  return document.getElementById('cp-stats') ?? { textContent: '' };
}

function _statsText() {
  if (_mode === 'speed') return _speedBest ? `Best: ${_speedBest} chords in ${SPEED_TOTAL}s` : '';
  if (!_total) return 'Play a chord to begin';
  return `Streak: ${_streak}  ·  Completed: ${_total}`;
}

function _reset() {
  _stopListen();
  _stopSpeedRound();
  _streak = 0;
  _total  = 0;
  _speedScore    = 0;
  _speedBest     = 0;
  _speedRemaining = SPEED_TOTAL;
  _used.clear();
  _updateSpeedUI();
  document.getElementById('cp-game-bar').style.width = '100%';
  _nextChord();
  _setResult('');
  _statsEl().textContent = _statsText();
}

export function pauseChordPractice() {
  _stopListen();
  _stopSpeedRound();
  PitchEngine.stop();
}
