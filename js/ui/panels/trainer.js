// Fretboard Trainer panel — mic + Pitchy pitch detection
import { PitchEngine }           from '../../logic/pitch.js';
import { Progress }              from '../../logic/progress.js';
import { kSharp }                from '../../data/music.js';
import { playCorrect } from '../../logic/audio.js';

// Standard tuning pitch class (0=C) for each open string, low→high
const OPEN_PC    = [4, 9, 2, 7, 11, 4];
const STR_NAMES  = ['6 – low E', '5 – A', '4 – D', '3 – G', '2 – B', '1 – high e'];

function _fretPositions(notePc) {
  const out = [];
  OPEN_PC.forEach((openPc, s) => {
    for (let f = 0; f <= 12; f++) {
      if ((openPc + f) % 12 === notePc) out.push({ string: s, fret: f });
    }
  });
  return out;
}

let _mode = 'findNote';
let _targetNote = null;
let _targetPos  = null;
let _active = false;
let _micEnabled = false;
let _score = { correct: 0, total: 0 };
let _speedTimer = null, _speedCorrect = 0;
let _waitingForRelease = false;
let _feedbackTimeout = null;
let _hintTimeout = null;
let _lastWrongNote = null;
let _ringing = null;         // the note just matched, while the string still sounds
let _targetMissed = false;   // the first answer to each target is the one that counts
let _wrongFrames = 0;        // a wrong note must last a moment, so pick noise is not an answer

export function initTrainer() {
  const pane = document.getElementById('panel-trainer');
  pane.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">FRETBOARD TRAINER</div>
      <div class="panel-subtitle">Play the target note on the indicated string</div>
    </div>

    <div id="trainer-mic-prompt" style="text-align:center;padding:32px 0">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="1.5" style="display:block;margin:0 auto 16px">
        <rect x="9" y="2" width="6" height="11" rx="3"/>
        <path d="M5 10a7 7 0 0 0 14 0M12 19v3M8 22h8"/>
      </svg>
      <p style="color:var(--muted);margin-bottom:20px">Microphone access required.<br>Play single notes — monophonic detection only.</p>
      <button class="btn primary" id="trainer-enable-mic">Enable microphone</button>
    </div>

    <div id="trainer-ui" style="display:none">
      <div style="display:flex;gap:8px;margin-bottom:24px">
        <button class="btn trainer-mode-btn active" data-mode="findNote">Find note</button>
        <button class="btn trainer-mode-btn" data-mode="speedRound">Speed round ⚡</button>
      </div>

      <!-- Target card -->
      <div class="card" style="padding:24px;margin-bottom:16px">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <div class="label-sm" style="margin-bottom:6px">TARGET NOTE</div>
            <div id="trainer-target" style="font-family:var(--font-display);font-size:80px;color:var(--amber);line-height:1">–</div>
            <div id="trainer-string-label" style="margin-top:10px;font-size:14px;color:var(--cream);font-weight:500"></div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <button class="btn" id="trainer-hint-btn" style="margin-bottom:8px">Show hint</button>
            <div id="trainer-hint" style="font-size:13px;color:var(--amber);min-height:20px;font-weight:600"></div>
          </div>
        </div>
      </div>

      <!-- Detection card -->
      <div class="card" style="margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <span class="label-sm">DETECTED</span>
          <span id="trainer-clarity" style="font-size:11px;color:var(--muted)"></span>
        </div>
        <div style="display:flex;align-items:center;gap:16px">
          <div id="trainer-detected" style="font-family:var(--font-display);font-size:52px;color:var(--cream);min-width:64px">–</div>
          <div style="flex:1">
            <div id="trainer-feedback" style="font-size:26px;text-align:center;font-weight:600"></div>
            <div style="position:relative;height:6px;background:var(--border);border-radius:3px;margin-top:10px">
              <div id="trainer-cents-needle" style="position:absolute;top:-3px;width:12px;height:12px;background:var(--amber);border-radius:50%;transform:translateX(-50%);left:50%;transition:left .1s"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted);margin-top:3px"><span>−50¢</span><span>0</span><span>+50¢</span></div>
          </div>
        </div>
      </div>

      <!-- Score row -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div style="display:flex;gap:24px">
          <div><div class="label-sm">SESSION</div><div id="trainer-session-score" style="font-family:var(--font-display);font-size:24px;color:var(--amber)">0/0</div></div>
          <div><div class="label-sm">ALL-TIME</div><div id="trainer-alltime" style="font-family:var(--font-display);font-size:24px;color:var(--cream)">–%</div></div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn" id="trainer-reset-btn">↺ Reset</button>
          <button class="btn" id="trainer-next-btn">Next →</button>
        </div>
      </div>

      <!-- Speed round panel -->
      <div id="trainer-speed-overlay" style="display:none" class="card">
        <div class="label-sm" style="margin-bottom:8px">SPEED ROUND — 30 seconds</div>
        <div id="trainer-speed-status" style="font-size:13px;color:var(--muted)">Press Start to begin</div>
        <div style="margin-top:12px;display:flex;gap:8px;align-items:center">
          <button class="btn primary" id="trainer-speed-start">Start</button>
          <div style="font-family:var(--font-display);font-size:28px;color:var(--amber);margin-left:auto" id="trainer-speed-timer">30</div>
        </div>
      </div>
    </div>`;

  document.getElementById('trainer-enable-mic').addEventListener('click', _enableMic);

  document.querySelectorAll('.trainer-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _cancelSpeedRound();
      _mode = btn.dataset.mode;
      document.querySelectorAll('.trainer-mode-btn').forEach(b => {
        b.style.borderColor = '';
        b.style.background = '';
        b.style.color = '';
      });
      btn.style.borderColor = 'var(--amber)';
      btn.style.background = 'var(--amber-dim)';
      btn.style.color = 'var(--amber)';
      document.getElementById('trainer-speed-overlay').style.display =
        _mode === 'speedRound' ? '' : 'none';
      _pickTarget();
    });
  });
  // Init first button active style
  const firstBtn = document.querySelector('.trainer-mode-btn.active');
  if (firstBtn) {
    firstBtn.style.borderColor = 'var(--amber)';
    firstBtn.style.background  = 'var(--amber-dim)';
    firstBtn.style.color       = 'var(--amber)';
  }

  document.getElementById('trainer-next-btn').addEventListener('click', _pickTarget);
  document.getElementById('trainer-reset-btn').addEventListener('click', _resetSession);
  document.getElementById('trainer-speed-start')?.addEventListener('click', _startSpeedRound);
  document.getElementById('trainer-hint-btn')?.addEventListener('click', _showHint);

  _updateAlltimeDisplay();
}

function _showHint() {
  if (!_targetPos) return;
  const el = document.getElementById('trainer-hint');
  if (el) el.textContent = `→ Fret ${_targetPos.fret === 0 ? '0 (open)' : _targetPos.fret}`;
}

async function _enableMic() {
  const result = await PitchEngine.start();
  if (result.cancelled) return;
  if (!result.ok) { alert(`Mic error: ${result.error}`); return; }

  document.getElementById('trainer-mic-prompt').style.display = 'none';
  document.getElementById('trainer-ui').style.display = '';
  _active = true;
  _micEnabled = true;
  _pickTarget();

  PitchEngine.on('pitch', e => {
    if (!_active) return;
    if (e.note !== _ringing) _ringing = null;
    const detectedEl = document.getElementById('trainer-detected');
    const feedbackEl = document.getElementById('trainer-feedback');
    const needle     = document.getElementById('trainer-cents-needle');
    const clarityEl  = document.getElementById('trainer-clarity');

    if (e.note) {
      detectedEl.textContent = e.note;
      detectedEl.style.color = 'var(--cream)';
      clarityEl.textContent  = `Clarity ${Math.round((e.clarity ?? 0) * 100)}%`;
      needle.style.left = `${Math.max(5, Math.min(95, 50 + (e.cents ?? 0)))}%`;

      if (_targetNote && !_waitingForRelease) {
        if (e.note === _targetNote) {
          _lastWrongNote = null;
          _onMatch();
        } else if (_ringing === null && ++_wrongFrames >= 4 && e.note !== _lastWrongNote) {
          _lastWrongNote = e.note;
          if (!_targetMissed) {
            _targetMissed = true;
            _score.total++;
            Progress.recordTrainer(false);
            _updateSessionDisplay();
            _updateAlltimeDisplay();
          }
          feedbackEl.textContent = `✗  ${e.note}`;
          feedbackEl.style.color = 'var(--red)';
          _showHint();
          clearTimeout(_feedbackTimeout);
          _feedbackTimeout = setTimeout(() => { feedbackEl.textContent = ''; }, 1500);
        }
      }
    } else {
      detectedEl.textContent = '–';
      detectedEl.style.color = 'var(--muted)';
      clarityEl.textContent  = '';
      needle.style.left = '50%';
    }
  });
}

function _onMatch() {
  _waitingForRelease = true;
  _ringing = _targetNote;
  if (!_targetMissed) {
    _score.correct++;
    _score.total++;
    Progress.recordTrainer(true);
  }
  clearTimeout(_hintTimeout);
  _updateSessionDisplay();
  _updateAlltimeDisplay();
  playCorrect();

  const feedbackEl = document.getElementById('trainer-feedback');
  feedbackEl.textContent = '✓';
  feedbackEl.style.color = 'var(--green)';
  if (_mode === 'speedRound') _speedCorrect++;

  clearTimeout(_feedbackTimeout);
  _feedbackTimeout = setTimeout(() => {
    _waitingForRelease = false;
    if (_mode !== 'speedRound' || _speedTimer) _pickTarget();
    feedbackEl.textContent = '';
  }, 700);
}

function _pickTarget() {
  clearTimeout(_hintTimeout);
  _lastWrongNote = null;
  _targetMissed = false;
  _wrongFrames = 0;
  const noteIndex = Math.floor(Math.random() * 12);
  _targetNote = kSharp[noteIndex];
  const positions = _fretPositions(noteIndex);
  _targetPos = positions[Math.floor(Math.random() * positions.length)];

  const targetEl   = document.getElementById('trainer-target');
  const stringLbl  = document.getElementById('trainer-string-label');
  const hintEl     = document.getElementById('trainer-hint');
  const detectedEl = document.getElementById('trainer-detected');
  const feedbackEl = document.getElementById('trainer-feedback');

  if (targetEl)  targetEl.textContent  = _targetNote;
  if (stringLbl) stringLbl.textContent = `on String ${STR_NAMES[_targetPos.string]}`;
  if (hintEl)    hintEl.textContent    = '';
  if (detectedEl) detectedEl.textContent = '–';
  if (feedbackEl) feedbackEl.textContent = '';

  // Auto-reveal fret hint after 8 seconds
  _hintTimeout = setTimeout(_showHint, 8000);
}

// Drop a running round and put its panel back to the start
function _cancelSpeedRound() {
  if (!_speedTimer) return;
  clearInterval(_speedTimer); _speedTimer = null;
  document.getElementById('trainer-speed-timer').textContent  = '30';
  document.getElementById('trainer-speed-status').textContent = 'Press Start to begin';
}

function _startSpeedRound() {
  clearInterval(_speedTimer);
  _speedCorrect = 0;
  let remaining = 30;
  document.getElementById('trainer-speed-timer').textContent = '30';
  document.getElementById('trainer-speed-status').textContent = 'Go! Play the notes as fast as you can.';
  _pickTarget();

  _speedTimer = setInterval(() => {
    remaining--;
    document.getElementById('trainer-speed-timer').textContent = remaining;
    if (remaining <= 0) {
      clearInterval(_speedTimer);
      _speedTimer = null;
      document.getElementById('trainer-speed-status').textContent =
        `Done! ${_speedCorrect} notes in 30 seconds.`;
      _targetNote = null;
    }
  }, 1000);
}

function _updateSessionDisplay() {
  const el = document.getElementById('trainer-session-score');
  if (el) el.textContent = `${_score.correct}/${_score.total}`;
}

function _updateAlltimeDisplay() {
  const s = Progress.trainerScore();
  const el = document.getElementById('trainer-alltime');
  if (el) el.textContent = s.total ? `${s.accuracy}%` : '–%';
}

function _resetSession() {
  clearInterval(_speedTimer); _speedTimer = null;
  clearTimeout(_feedbackTimeout); _feedbackTimeout = null;
  clearTimeout(_hintTimeout);    _hintTimeout = null;
  _score = { correct: 0, total: 0 };
  _speedCorrect = 0;
  _waitingForRelease = false;
  _lastWrongNote = null;
  _updateSessionDisplay();

  // Reset speed round UI
  const overlay = document.getElementById('trainer-speed-overlay');
  if (overlay && overlay.style.display !== 'none') {
    document.getElementById('trainer-speed-timer').textContent  = '30';
    document.getElementById('trainer-speed-status').textContent = 'Press Start to begin';
  }

  _pickTarget();
}

export function pauseTrainer() {
  _active = false;
  PitchEngine.stop();
  _cancelSpeedRound();
  clearTimeout(_feedbackTimeout); _feedbackTimeout = null;
  // The cleared timeout would have moved on from a note that was just matched
  if (_waitingForRelease) { _waitingForRelease = false; _pickTarget(); }
  clearTimeout(_hintTimeout);    _hintTimeout = null;
}

export function resumeTrainer() {
  if (_micEnabled) PitchEngine.start().then(r => { if (r.ok) _active = true; });
}
