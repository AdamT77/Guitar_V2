// Practice tab UI
import { kRoutines } from '../data/routines.js';
import { Progress } from '../logic/progress.js';
import { Metronome } from '../logic/metronome.js';

let _routineId = 'beginner';
let _step = -1;
let _running = false;
let _elapsed = 0;
let _sessionSeconds = 0;
let _timerInterval = null;

export function initPractice() {
  const pane = document.getElementById('practice-pane');
  pane.innerHTML = `
    <div class="practice-top">
      <div>
        <div class="practice-title">PRACTICE</div>
        <div style="font-size:13px;color:var(--muted)">Structured daily routines with built-in timers</div>
      </div>
      <select id="routine-select" style="margin-left:auto">
        ${kRoutines.map(r => `<option value="${r.id}">${r.label} (${r.duration} min)</option>`).join('')}
      </select>
    </div>
    <div id="routine-steps"></div>
    <div class="session-controls">
      <button class="btn primary" id="session-start-btn">Start session</button>
      <button class="btn" id="session-skip-btn" style="display:none">Skip step →</button>
      <div class="streak-badge">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--amber)"><path d="M12 2C8 2 6 6 6 9c0 2.5 1 4.5 2 6-.5-1-1-2-1-3 0-2 2-4 2-4s-.5 2 1 4c.5.7 1 1.3 1 2 0 1-.5 2-1 3 1-1 2.5-2 3-4 .5 2 2 3 2 5 0 1-.5 2-1 3 2-1.5 4-4 4-7 0-4-4-6-4-6s.5 2 0 4c-.3 1-1 2-1 3C14 13 12 11 12 8c0 3-2 4-2 7 0 2 1 3.5 2 5-1-1-2-3-2-5C7 12 4 10 4 7 4 4 8 2 12 2z"/></svg>
        <span class="streak-num" id="streak-num">${Progress.streak().count}</span>
        <span>day streak</span>
      </div>
    </div>`;

  document.getElementById('routine-select').addEventListener('change', e => {
    _routineId = e.target.value;
    _stopSession();
    _renderSteps();
  });

  document.getElementById('session-start-btn').addEventListener('click', _toggleSession);
  document.getElementById('session-skip-btn').addEventListener('click', _nextStep);

  _renderSteps();
}

function _routine() { return kRoutines.find(r => r.id === _routineId); }

function _renderSteps() {
  const routine = _routine();
  const container = document.getElementById('routine-steps');
  container.innerHTML = routine.steps.map((s, i) => `
    <div class="routine-step ${i === _step ? 'active-step' : (i < _step ? 'done-step' : '')}" id="step-${i}">
      <div class="step-num">${i + 1}</div>
      <div class="step-body">
        <div class="step-name">${s.name}</div>
        <div class="step-desc">${s.desc}</div>
        ${s.bpm ? `<div style="font-size:11px;color:var(--amber);margin-top:4px">🥁 ${s.bpm} BPM</div>` : ''}
      </div>
      <div class="step-timer" id="step-timer-${i}">${_fmtTime(s.seconds)}</div>
    </div>`).join('');
}

function _toggleSession() {
  if (_running) { _stopSession(); return; }
  _startSession();
}

function _startSession() {
  _running = true;
  _step = 0;
  _elapsed = 0;
  _sessionSeconds = 0;
  document.getElementById('session-start-btn').textContent = 'Stop session';
  document.getElementById('session-start-btn').classList.remove('primary');
  document.getElementById('session-skip-btn').style.display = '';
  _activateStep(0);
}

function _activateStep(idx) {
  _step = idx;
  _elapsed = 0;
  const routine = _routine();
  if (idx >= routine.steps.length) { _finishSession(); return; }

  const step = routine.steps[idx];
  _renderSteps();

  // Set metronome BPM if step specifies one
  if (step.bpm) Metronome.setBpm(step.bpm);

  _timerInterval = setInterval(() => {
    _elapsed++;
    const remaining = step.seconds - _elapsed;
    const timerEl = document.getElementById(`step-timer-${idx}`);
    if (timerEl) timerEl.textContent = _fmtTime(Math.max(0, remaining));
    if (remaining <= 0) _nextStep();
  }, 1000);
}

function _nextStep() {
  clearInterval(_timerInterval);
  _sessionSeconds += _elapsed;
  Metronome.stop();
  if (_step < _routine().steps.length - 1) {
    _activateStep(_step + 1);
  } else {
    _finishSession();
  }
}

function _stopSession() {
  clearInterval(_timerInterval);
  _running = false;
  _step = -1;
  Metronome.stop();
  document.getElementById('session-start-btn').textContent = 'Start session';
  document.getElementById('session-start-btn').classList.add('primary');
  document.getElementById('session-skip-btn').style.display = 'none';
  _renderSteps();
}

function _finishSession() {
  clearInterval(_timerInterval);
  _running = false;
  Metronome.stop();
  const minutes = Math.round(_sessionSeconds / 60);
  Progress.addPracticeMinutes(minutes);
  document.getElementById('streak-num').textContent = Progress.streak().count;
  document.getElementById('session-start-btn').textContent = 'Start session';
  document.getElementById('session-start-btn').classList.add('primary');
  document.getElementById('session-skip-btn').style.display = 'none';
  _step = -1;
  _renderSteps();
  // Brief celebration
  document.getElementById('session-start-btn').textContent = '✓ Session complete!';
  setTimeout(() => { if (!_running) document.getElementById('session-start-btn').textContent = 'Start session'; }, 3000);
}

function _fmtTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2,'0')}`;
}
