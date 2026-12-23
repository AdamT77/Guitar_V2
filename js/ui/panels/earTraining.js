// Ear Training panel — Web Audio API tone synthesis
import { Progress } from '../../logic/progress.js';
import { kIntervalNames } from '../../data/music.js';

const MODES = ['interval', 'quality', 'degree'];
const QUALITIES = ['major','minor','dim','aug','dom7'];
const QUALITY_LABELS = { major:'Major', minor:'Minor', dim:'Diminished', aug:'Augmented', dom7:'Dominant 7' };
const DEGREES = ['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const INTERVALS_BASIC = ['m2','M2','m3','M3','P4','Tritone','P5','m6','M6','m7','M7','Octave'];

let _mode = 'interval';
let _answer = null;
let _answered = false;
let _choices = [];
let _difficulty = 'easy';
let _ctx = null;
let _nextTimer = null;

export function initEarTraining() {
  const pane = document.getElementById('panel-earTraining');
  pane.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">EAR TRAINING</div>
      <div class="panel-subtitle">Train your ear to recognise intervals, chords, and scale degrees</div>
    </div>
    <div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
      ${MODES.map(m => `<button class="btn ear-mode-btn ${m===_mode?'active':''}" data-mode="${m}">${_modeLabel(m)}</button>`).join('')}
    </div>
    <div style="display:flex;gap:8px;margin-bottom:24px">
      <select id="ear-difficulty">
        <option value="easy">Easy (limited set)</option>
        <option value="hard">Hard (full range)</option>
      </select>
    </div>
    <div class="card" id="ear-question-card" style="text-align:center;padding:32px;margin-bottom:20px">
      <button class="btn primary" id="ear-play-btn" style="margin-bottom:24px">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
        Play
      </button>
      <div id="ear-choices" class="wrap" style="justify-content:center;gap:10px;flex-wrap:wrap"></div>
      <div id="ear-feedback" style="margin-top:20px;font-size:18px;min-height:24px"></div>
    </div>
    <div style="display:flex;gap:24px">
      <div><div class="label-sm">SESSION</div><div id="ear-session" style="font-family:var(--font-display);font-size:24px;color:var(--amber)">0/0</div></div>
      <div><div class="label-sm">ALL-TIME ACCURACY</div><div id="ear-alltime" style="font-family:var(--font-display);font-size:24px;color:var(--cream)">–%</div></div>
    </div>`;

  document.querySelectorAll('.ear-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _mode = btn.dataset.mode;
      document.querySelectorAll('.ear-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      _nextQuestion();
    });
  });

  document.getElementById('ear-difficulty').addEventListener('change', e => {
    _difficulty = e.target.value;
    _nextQuestion();
  });

  document.getElementById('ear-play-btn').addEventListener('click', _playQuestion);

  _updateAlltimeDisplay();
  _nextQuestion();
}

function _modeLabel(m) {
  return { interval:'Intervals', quality:'Chord quality', degree:'Scale degree' }[m];
}

let _sessionCorrect = 0, _sessionTotal = 0;
let _rootHz = 261.63; // C4

function _nextQuestion() {
  clearTimeout(_nextTimer);
  _answered = false;
  document.getElementById('ear-feedback').textContent = '';
  document.getElementById('ear-feedback').style.color = '';

  if (_mode === 'interval') {
    const pool = _difficulty === 'easy'
      ? ['m3','M3','P4','P5','M6','Octave']
      : INTERVALS_BASIC;
    _answer = pool[Math.floor(Math.random() * pool.length)];
    _choices = _shuffle([...(pool.length <= 6 ? pool : _pickChoices(pool, _answer, 5))]);
  } else if (_mode === 'quality') {
    const pool = _difficulty === 'easy' ? ['major','minor','dom7'] : QUALITIES;
    _answer = pool[Math.floor(Math.random() * pool.length)];
    _choices = _shuffle([...pool]);
  } else {
    const pool = _difficulty === 'easy' ? ['1','2','3','4','5','6','7'] : DEGREES;
    _answer = pool[Math.floor(Math.random() * pool.length)];
    _choices = _shuffle([...pool]);
  }

  // Randomise root
  _rootHz = 220 * Math.pow(2, Math.floor(Math.random() * 12) / 12); // A3–A3+11 semitones

  _renderChoices();
  // Stay silent at page load and after the user has left this panel.
  if (document.getElementById('panel-earTraining').offsetParent) _playQuestion();
}

function _renderChoices() {
  const el = document.getElementById('ear-choices');
  const labels = _mode === 'quality' ? QUALITY_LABELS : {};
  el.innerHTML = _choices.map(c => `
    <button class="btn ear-choice" data-choice="${c}" style="min-width:90px">${labels[c] ?? c}</button>
  `).join('');
  el.querySelectorAll('.ear-choice').forEach(btn => {
    btn.addEventListener('click', () => _checkAnswer(btn.dataset.choice));
  });
}

function _checkAnswer(choice) {
  if (_answered) return;
  _answered = true;
  _sessionTotal++;

  const correct = choice === _answer;
  if (correct) _sessionCorrect++;
  Progress.recordEar(correct);

  const fb = document.getElementById('ear-feedback');
  const labels = _mode === 'quality' ? QUALITY_LABELS : {};
  fb.textContent = correct ? `✓ Correct — ${labels[_answer] ?? _answer}` : `✗ It was ${labels[_answer] ?? _answer}`;
  fb.style.color = correct ? 'var(--green)' : 'var(--red)';

  // Highlight buttons
  document.querySelectorAll('.ear-choice').forEach(btn => {
    if (btn.dataset.choice === _answer) btn.style.borderColor = 'var(--green)';
    else if (btn.dataset.choice === choice && !correct) btn.style.borderColor = 'var(--red)';
    btn.disabled = true;
  });

  document.getElementById('ear-session').textContent = `${_sessionCorrect}/${_sessionTotal}`;
  _updateAlltimeDisplay();

  _nextTimer = setTimeout(_nextQuestion, 1500);
}

function _playQuestion() {
  if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();

  const play = (freq, when, dur = 0.6) => {
    const osc = _ctx.createOscillator();
    const gain = _ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(0.25, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(gain); gain.connect(_ctx.destination);
    osc.start(when); osc.stop(when + dur);
  };

  const now = _ctx.currentTime + 0.05;

  if (_mode === 'interval') {
    const semis = INTERVALS_BASIC.indexOf(_answer) + 1; // the list starts at m2, one semitone
    const hi = _rootHz * Math.pow(2, semis / 12);
    play(_rootHz, now);
    play(hi, now + 0.7);
    // Also play together after
    play(_rootHz, now + 1.5);
    play(hi, now + 1.5);
  } else if (_mode === 'quality') {
    const intervals = {
      major:[0,4,7], minor:[0,3,7], dim:[0,3,6], aug:[0,4,8],
      dom7:[0,4,7,10],
    }[_answer] ?? [0,4,7];
    intervals.forEach((s, i) => {
      const freq = _rootHz * Math.pow(2, s / 12);
      play(freq, now + i * 0.1);
    });
    // Replay as chord
    setTimeout(() => {
      const t = _ctx.currentTime + 0.05;
      intervals.forEach(s => play(_rootHz * Math.pow(2, s / 12), t));
    }, 1200);
  } else {
    // Scale degree: play tonic, then the degree
    const degSemis = DEGREES.indexOf(_answer);
    play(_rootHz, now);
    play(_rootHz, now + 0.3);
    play(_rootHz, now + 0.6);
    play(_rootHz * Math.pow(2, degSemis / 12), now + 1.0);
  }
}

function _updateAlltimeDisplay() {
  const s = Progress.earScore();
  const el = document.getElementById('ear-alltime');
  if (el) el.textContent = s.total ? `${s.accuracy}%` : '–%';
}

function _shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function _pickChoices(pool, answer, n) {
  const others = pool.filter(x => x !== answer);
  _shuffle(others);
  return [answer, ...others.slice(0, n)];
}
